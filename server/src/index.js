// 생화학 노트 서버(Cloudflare Worker). 사이트 파일과 /api를 한 주소에서 낸다.
// - 로그인 상태는 HttpOnly · Secure · __Host- 쿠키로만 둔다. 화면의 자바스크립트는 토큰을 볼 수 없다.
// - /api는 같은 주소에서 온 요청만 받는다(Sec-Fetch-Site, 쓰기 요청은 Origin까지 확인). CORS 머리말은 내지 않는다.
// - ultimate-rsp를 비롯한 다른 서비스와 코드 · 열쇠 · 계정 · 저장소를 같이 쓰지 않는다.
// 입구는 worker.js(여기에 Durable Object를 붙인다). 이 파일은 Cloudflare 없이 시험할 수 있게 따로 둔다.

import { PROVIDERS, enabledProviders } from "./auth.js";
import { Fail, json, redirect, parseCookies, setCookie, clearCookie, readJson, safeEqual } from "./util.js";
import { secureAsset } from "./headers.js";
import { MAX_RECORD, PENDING_MS, TICKET_MS, SESSION_MS } from "./store.js";

export const C_SESSION = "__Host-bn_s";
export const C_LOGIN = "__Host-bn_login";
export const C_SIGNUP = "__Host-bn_signup";
const APP = "biochemistry-notes";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      try {
        return await api(request, env, url);
      } catch (e) {
        if (e instanceof Fail) return json({ error: e.code }, e.status);
        console.error("api", e && e.stack ? e.stack : e);
        return json({ error: "server" }, 500);
      }
    }
    return secureAsset(request, env);
  },
};

/** DO 부르기: 실패는 Fail로 다시 던진다 */
function db(env) {
  const stub = env.NOTES.get(env.NOTES.idFromName("main"), { locationHint: "apac" });
  return async (method, ...args) => {
    const r = await stub.call(method, args);
    if (r && r.fail) throw new Fail(r.fail, r.status);
    return r ? r.ok : null;
  };
}

const NAV = /^\/api\/auth\/([a-z]+)\/(start|callback)$/;

async function api(req, env, url) {
  const path = url.pathname;
  const method = req.method;
  const site = req.headers.get("Sec-Fetch-Site");
  const nav = NAV.exec(path);
  const hook = path === "/api/auth/kakao/unlink";

  // 같은 주소에서 온 요청만 (로그인 창에 다녀오는 두 주소와 카카오 웹훅은 따로 확인)
  if (!nav && !hook) {
    if (site && site !== "same-origin") throw new Fail("cross_site", 403);
    if (method !== "GET" && method !== "HEAD" && req.headers.get("Origin") !== url.origin) throw new Fail("bad_origin", 403);
  }
  const call = db(env);
  const cookies = parseCookies(req.headers.get("Cookie"));

  if (path === "/api/hello" && method === "GET") return json({ app: APP, v: 1, providers: enabledProviders(env, url) });

  if (nav && method === "GET") return nav[2] === "start" ? loginStart(req, env, url, nav[1], site, call) : loginCallback(env, url, nav[1], cookies, call);
  if (hook) return kakaoHook(req, env, url, call);

  // ---- 가입 ----
  if (path === "/api/auth/signup" && method === "GET") {
    const t = await call("ticketInfo", cookies[C_SIGNUP] || "");
    return json(t ? { pending: true, provider: t.provider, until: t.until } : { pending: false });
  }
  if (path === "/api/auth/signup" && method === "POST") {
    const b = await readJson(req);
    const r = await call("signup", cookies[C_SIGNUP] || "", { agree: b.agree === true, age14: b.age14 === true, name: b.name });
    return json({ account: r.account }, 200, [setCookie(C_SESSION, r.token, { maxAge: SESSION_MS / 1000 }), clearCookie(C_SIGNUP)]);
  }
  if (path === "/api/auth/signup/cancel" && method === "POST") {
    await call("dropTicket", cookies[C_SIGNUP] || "");
    return json({ ok: true }, 200, [clearCookie(C_SIGNUP)]);
  }

  // ---- 여기부터는 로그인한 사람만 ----
  const token = cookies[C_SESSION] || "";
  const me = token ? await call("session", token) : null;
  if (path === "/api/logout" && method === "POST") {
    if (token) await call("dropSession", token);
    return json({ ok: true }, 200, [clearCookie(C_SESSION)]);
  }
  // 로그인 전에 묻는 /api/me는 오류 대신 빈 답(콘솔에 401이 쌓이지 않게)
  if (path === "/api/me" && method === "GET") return json({ account: me ? await call("account", me) : null }, 200, !me && token ? [clearCookie(C_SESSION)] : []);
  if (!me) return json({ error: "no_login" }, 401, token ? [clearCookie(C_SESSION)] : []);

  if (path === "/api/me/name" && method === "POST") {
    const b = await readJson(req);
    return json({ account: await call("setName", me, b.name) });
  }
  if (path === "/api/record" && method === "GET") {
    const r = await call("getRecord", me);
    return json({ rev: r.rev, updated: r.updated, data: JSON.parse(r.data) });
  }
  if (path === "/api/record" && method === "PUT") {
    const b = await readJson(req, MAX_RECORD + 1024);
    if (!b.data || typeof b.data !== "object" || Array.isArray(b.data)) throw new Fail("bad_data");
    const r = await call("putRecord", me, Number(b.base) || 0, JSON.stringify(b.data));
    if (r.conflict) return json({ error: "conflict", rev: r.rev, updated: r.updated, data: JSON.parse(r.data) }, 409);
    return json({ rev: r.rev, updated: r.updated });
  }
  if (path === "/api/account/delete" && method === "POST") {
    const b = await readJson(req);
    if (b.confirm !== "delete") throw new Fail("need_confirm");
    const r = await call("deleteAccount", me);
    let kakaoUnlink = "";
    if (r.kakao.length) {
      const done = await Promise.all(r.kakao.map((id) => PROVIDERS.kakao.unlink({ env, userId: id, fetch })));
      kakaoUnlink = done.every(Boolean) ? "server" : "manual";
    }
    return json({ ok: true, kakaoUnlink }, 200, [clearCookie(C_SESSION)]);
  }
  throw new Fail("not_found", 404);
}

async function loginStart(req, env, url, provider, site, call) {
  const p = PROVIDERS[provider];
  if (!p || !p.enabled(env, url)) throw new Fail("no_provider", 404);
  // 다른 사이트가 로그인을 시작시키지 못하게(주소창 · 즐겨찾기는 none)
  if (site && site !== "same-origin" && site !== "none") throw new Fail("cross_site", 403);
  const ip = req.headers.get("CF-Connecting-IP") || "";
  const s = await call("startLogin", provider, ip);
  const to = await p.authorizeUrl({ env, url, redirect: `${url.origin}/api/auth/${provider}/callback`, state: s.state, nonce: s.nonce, verifier: s.verifier });
  return redirect(to, [setCookie(C_LOGIN, s.bind, { maxAge: PENDING_MS / 1000, sameSite: "Lax" })]);
}

async function loginCallback(env, url, provider, cookies, call) {
  const p = PROVIDERS[provider];
  const back = (q) => `${url.origin}/?login=${q}#dashboard`;
  const clear = clearCookie(C_LOGIN, "Lax");
  if (!p || !p.enabled(env, url)) return redirect(back("failed"), [clear]);
  const q = url.searchParams;
  if (q.get("error")) return redirect(back(/denied|cancel/i.test(q.get("error")) ? "cancel" : "failed"), [clear]);
  try {
    const pend = await call("takePending", provider, q.get("state") || "", cookies[C_LOGIN] || "");
    const code = q.get("code") || "";
    if (!code || code.length > 2048) throw new Fail("bad_login");
    const { sub } = await p.exchange({ env, code, redirect: `${url.origin}/api/auth/${provider}/callback`, verifier: pend.verifier, nonce: pend.nonce, fetch });
    const r = await call("finishLogin", provider, sub);
    if (r.token) return redirect(back("ok"), [clear, setCookie(C_SESSION, r.token, { maxAge: SESSION_MS / 1000 })]);
    return redirect(`${url.origin}/#signup`, [clear, setCookie(C_SIGNUP, r.ticket, { maxAge: TICKET_MS / 1000 })]);
  } catch (e) {
    if (!(e instanceof Fail)) console.error("login", e && e.stack ? e.stack : e);
    return redirect(back("failed"), [clear]);
  }
}

/** 카카오 연결 해제 웹훅: 카카오가 대표 어드민 키를 Authorization에 실어 보낸다 */
async function kakaoHook(req, env, url, call) {
  if (!env.KAKAO_ADMIN_KEY) throw new Fail("not_found", 404);
  if (!safeEqual(req.headers.get("Authorization") || "", `KakaoAK ${env.KAKAO_ADMIN_KEY}`)) throw new Fail("bad_key", 401);
  let params = url.searchParams;
  if (req.method === "POST") params = new URLSearchParams(await req.text());
  if (params.get("app_id") && env.KAKAO_APP_ID && params.get("app_id") !== String(env.KAKAO_APP_ID)) throw new Fail("bad_app", 400);
  await call("kakaoUnlinked", params.get("user_id") || "");
  return new Response("OK", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}

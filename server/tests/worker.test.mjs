import test from "node:test";
import assert from "node:assert/strict";
import worker, { C_SESSION, C_LOGIN, C_SIGNUP } from "../src/index.js";
import { fakeEnv, req, cookiesOf } from "./helpers.mjs";

const O = "http://localhost:8787";
const go = (env, r) => worker.fetch(r, env);

/** 시험용 제공자로 끝까지: start → callback → (가입) → 세션 쿠키 */
async function loginAs(env, as = "alice", { name = "", site = "same-origin" } = {}) {
  const s = await go(env, req(`${O}/api/auth/test/start?as=${as}`, { site }));
  assert.equal(s.status, 302);
  const bind = cookiesOf(s)[C_LOGIN];
  assert.match(bind.raw, /HttpOnly/); assert.match(bind.raw, /Secure/); assert.match(bind.raw, /SameSite=Lax/);
  const cb = await go(env, req(s.headers.get("Location"), { site: "cross-site", cookie: `${C_LOGIN}=${bind.value}` }));
  assert.equal(cb.status, 302);
  let c = cookiesOf(cb);
  if (c[C_SIGNUP]) {
    assert.equal(cb.headers.get("Location"), `${O}/#signup`);
    const t = c[C_SIGNUP].value;
    const info = await (await go(env, req(`${O}/api/auth/signup`, { cookie: `${C_SIGNUP}=${t}` }))).json();
    assert.equal(info.pending, true);
    const su = await go(env, req(`${O}/api/auth/signup`, { method: "POST", cookie: `${C_SIGNUP}=${t}`, body: { agree: true, age14: true, name } }));
    assert.equal(su.status, 200);
    c = cookiesOf(su);
  } else {
    assert.equal(cb.headers.get("Location"), `${O}/?login=ok#dashboard`);
  }
  const sess = c[C_SESSION];
  assert.match(sess.raw, /HttpOnly/); assert.match(sess.raw, /SameSite=Strict/); assert.match(sess.raw, /Path=\//);
  return `${C_SESSION}=${sess.value}`;
}

test("hello: 켜진 제공자만 (열쇠 없으면 꺼짐, test는 localhost + TEST_LOGIN만)", async () => {
  let { env } = fakeEnv();
  let r = await (await go(env, req(`${O}/api/hello`))).json();
  assert.deepEqual(r, { app: "biochemistry-notes", v: 1, providers: [] });
  ({ env } = fakeEnv({ GOOGLE_CLIENT_ID: "g", GOOGLE_CLIENT_SECRET: "s", KAKAO_REST_KEY: "k", TEST_LOGIN: "1" }));
  r = await (await go(env, req(`${O}/api/hello`))).json();
  assert.deepEqual(r.providers, ["google", "kakao", "test"]);
  r = await (await go(env, req(`https://biochemistry-notes.example.workers.dev/api/hello`))).json();
  assert.deepEqual(r.providers, ["google", "kakao"]); // 배포된 주소에서는 test가 절대 켜지지 않음
});

test("다른 사이트에서 온 요청은 막는다 (Sec-Fetch-Site · Origin)", async () => {
  const { env } = fakeEnv({ TEST_LOGIN: "1" });
  const cookie = await loginAs(env);
  assert.equal((await go(env, req(`${O}/api/record`, { cookie, site: "same-site" }))).status, 403);
  assert.equal((await go(env, req(`${O}/api/record`, { cookie, site: "cross-site" }))).status, 403);
  assert.equal((await go(env, req(`${O}/api/record`, { method: "PUT", cookie, body: { base: 0, data: {} }, origin: "https://archi142857.github.io" }))).status, 403);
  assert.equal((await go(env, req(`${O}/api/account/delete`, { method: "POST", cookie, body: { confirm: "delete" }, origin: "null" }))).status, 403);
  assert.equal((await go(env, req(`${O}/api/auth/test/start`, { site: "cross-site" }))).status, 403);
  // API 답에는 CORS 머리말이 없다
  const ok = await go(env, req(`${O}/api/me`, { cookie }));
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("Access-Control-Allow-Origin"), null);
  assert.equal(ok.headers.get("Cache-Control"), "no-store");
});

test("남의 로그인 대기에 끼어들 수 없다 (bind 쿠키가 없거나 다르면 실패)", async () => {
  const { env } = fakeEnv({ TEST_LOGIN: "1" });
  const s = await go(env, req(`${O}/api/auth/test/start?as=bob`));
  const loc = s.headers.get("Location");
  const r1 = await go(env, req(loc, { site: "cross-site" }));
  assert.equal(r1.headers.get("Location"), `${O}/?login=failed#dashboard`);
  const s2 = await go(env, req(`${O}/api/auth/test/start?as=bob`));
  const r2 = await go(env, req(s2.headers.get("Location"), { site: "cross-site", cookie: `${C_LOGIN}=fakebindvalue` }));
  assert.equal(r2.headers.get("Location"), `${O}/?login=failed#dashboard`);
  const r3 = await go(env, req(`${O}/api/auth/test/callback?error=access_denied`, { site: "cross-site" }));
  assert.equal(r3.headers.get("Location"), `${O}/?login=cancel#dashboard`);
});

test("가입 → 기록 올리기 · 받기 · 판 충돌 → 로그아웃", async () => {
  const { env } = fakeEnv({ TEST_LOGIN: "1" });
  const cookie = await loginAs(env, "carol", { name: "캐롤" });
  const me = await (await go(env, req(`${O}/api/me`, { cookie }))).json();
  assert.equal(me.account.name, "캐롤");
  assert.deepEqual(me.account.providers, ["test"]);
  let r = await (await go(env, req(`${O}/api/record`, { cookie }))).json();
  assert.deepEqual(r, { rev: 0, updated: 0, data: {} });
  r = await go(env, req(`${O}/api/record`, { method: "PUT", cookie, body: { base: 0, data: { cards: { a: "done" } } } }));
  assert.equal((await r.json()).rev, 1);
  r = await go(env, req(`${O}/api/record`, { method: "PUT", cookie, body: { base: 0, data: { cards: { a: "again" } } } }));
  assert.equal(r.status, 409);
  const c = await r.json();
  assert.deepEqual([c.rev, c.data], [1, { cards: { a: "done" } }]);
  r = await go(env, req(`${O}/api/me/name`, { method: "POST", cookie, body: { name: "새 이름" } }));
  assert.equal((await r.json()).account.name, "새 이름");
  r = await go(env, req(`${O}/api/logout`, { method: "POST", cookie, body: {} }));
  assert.match(cookiesOf(r)[C_SESSION].raw, /Max-Age=0/);
  assert.equal((await (await go(env, req(`${O}/api/me`, { cookie }))).json()).account, null);
  assert.equal((await go(env, req(`${O}/api/record`, { cookie }))).status, 401);
  // 같은 사람이 다시 로그인하면 가입 없이 같은 계정, 기록 그대로
  const cookie2 = await loginAs(env, "carol");
  r = await (await go(env, req(`${O}/api/record`, { cookie: cookie2 }))).json();
  assert.deepEqual(r.data, { cards: { a: "done" } });
});

test("가입은 두 칸 모두 동의해야, 그만두면 표를 지운다", async () => {
  const { env } = fakeEnv({ TEST_LOGIN: "1" });
  const s = await go(env, req(`${O}/api/auth/test/start?as=dave`));
  const cb = await go(env, req(s.headers.get("Location"), { site: "cross-site", cookie: `${C_LOGIN}=${cookiesOf(s)[C_LOGIN].value}` }));
  const t = cookiesOf(cb)[C_SIGNUP].value;
  const bad = await go(env, req(`${O}/api/auth/signup`, { method: "POST", cookie: `${C_SIGNUP}=${t}`, body: { agree: true } }));
  assert.equal(bad.status, 400);
  // 체크를 빠뜨려도 표는 남아서 다시 할 수 있고, 그만두면 지워진다
  let info = await (await go(env, req(`${O}/api/auth/signup`, { cookie: `${C_SIGNUP}=${t}` }))).json();
  assert.equal(info.pending, true);
  const cancel = await go(env, req(`${O}/api/auth/signup/cancel`, { method: "POST", cookie: `${C_SIGNUP}=${t}`, body: {} }));
  assert.match(cookiesOf(cancel)[C_SIGNUP].raw, /Max-Age=0/);
  info = await (await go(env, req(`${O}/api/auth/signup`, { cookie: `${C_SIGNUP}=${t}` }))).json();
  assert.equal(info.pending, false);
});

test("계정 지우기: 확인 글자가 있어야, 지우면 세션도 끝", async () => {
  const { env } = fakeEnv({ TEST_LOGIN: "1" });
  const cookie = await loginAs(env, "erin");
  assert.equal((await go(env, req(`${O}/api/account/delete`, { method: "POST", cookie, body: {} }))).status, 400);
  const r = await go(env, req(`${O}/api/account/delete`, { method: "POST", cookie, body: { confirm: "delete" } }));
  assert.deepEqual(await r.json(), { ok: true, kakaoUnlink: "" });
  assert.equal((await (await go(env, req(`${O}/api/me`, { cookie }))).json()).account, null);
  assert.equal((await go(env, req(`${O}/api/record`, { cookie }))).status, 401);
});

test("구글: openid만, PKCE · nonce, ID 토큰의 aud · nonce를 확인", async () => {
  const { env } = fakeEnv({ GOOGLE_CLIENT_ID: "cid", GOOGLE_CLIENT_SECRET: "sec" });
  const s = await go(env, req(`${O}/api/auth/google/start`));
  const loc = new URL(s.headers.get("Location"));
  assert.equal(loc.origin + loc.pathname, "https://accounts.google.com/o/oauth2/v2/auth");
  assert.equal(loc.searchParams.get("scope"), "openid");
  assert.equal(loc.searchParams.get("code_challenge_method"), "S256");
  assert.equal(loc.searchParams.get("redirect_uri"), `${O}/api/auth/google/callback`);
  const nonce = loc.searchParams.get("nonce"), state = loc.searchParams.get("state");
  const jwt = (c) => `x.${Buffer.from(JSON.stringify(c)).toString("base64url")}.y`;
  const realFetch = globalThis.fetch;
  let sent = null;
  globalThis.fetch = async (url, init) => { sent = { url, body: new URLSearchParams(init.body) }; return new Response(JSON.stringify({ id_token: jwt({ iss: "https://accounts.google.com", aud: "cid", sub: "g-777", nonce, exp: Date.now() / 1000 + 300 }) })); };
  try {
    const cb = await go(env, req(`${O}/api/auth/google/callback?state=${state}&code=abc`, { site: "cross-site", cookie: `${C_LOGIN}=${cookiesOf(s)[C_LOGIN].value}` }));
    assert.equal(cb.headers.get("Location"), `${O}/#signup`);
    assert.ok(sent.body.get("code_verifier") && sent.body.get("client_secret") === "sec");
    // nonce가 다른 토큰은 받지 않는다
    const s2 = await go(env, req(`${O}/api/auth/google/start`));
    const st2 = new URL(s2.headers.get("Location")).searchParams.get("state");
    globalThis.fetch = async () => new Response(JSON.stringify({ id_token: jwt({ iss: "https://accounts.google.com", aud: "cid", sub: "g-777", nonce: "남의 것", exp: Date.now() / 1000 + 300 }) }));
    const cb2 = await go(env, req(`${O}/api/auth/google/callback?state=${st2}&code=abc`, { site: "cross-site", cookie: `${C_LOGIN}=${cookiesOf(s2)[C_LOGIN].value}` }));
    assert.equal(cb2.headers.get("Location"), `${O}/?login=failed#dashboard`);
  } finally { globalThis.fetch = realFetch; }
});

test("카카오: 회원번호만 읽고, 계정을 지우면 어드민 키로 연결 끊기", async () => {
  const { env } = fakeEnv({ KAKAO_REST_KEY: "rk", KAKAO_ADMIN_KEY: "ak" });
  const s = await go(env, req(`${O}/api/auth/kakao/start`));
  const state = new URL(s.headers.get("Location")).searchParams.get("state");
  const realFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    calls.push([String(url), init.headers && (init.headers.Authorization || "")]);
    if (String(url).includes("/oauth/token")) return new Response(JSON.stringify({ access_token: "at" }));
    if (String(url).includes("/v2/user/me")) return new Response(JSON.stringify({ id: 31415 }));
    if (String(url).includes("/v1/user/unlink")) return new Response(JSON.stringify({ id: 31415 }));
    return new Response("no", { status: 404 });
  };
  try {
    const cb = await go(env, req(`${O}/api/auth/kakao/callback?state=${state}&code=c1`, { site: "cross-site", cookie: `${C_LOGIN}=${cookiesOf(s)[C_LOGIN].value}` }));
    const t = cookiesOf(cb)[C_SIGNUP].value;
    const su = await go(env, req(`${O}/api/auth/signup`, { method: "POST", cookie: `${C_SIGNUP}=${t}`, body: { agree: true, age14: true } }));
    const cookie = `${C_SESSION}=${cookiesOf(su)[C_SESSION].value}`;
    const del = await (await go(env, req(`${O}/api/account/delete`, { method: "POST", cookie, body: { confirm: "delete" } }))).json();
    assert.equal(del.kakaoUnlink, "server");
    assert.ok(calls.some(([u, a]) => u.includes("/v1/user/unlink") && a === "KakaoAK ak"));
  } finally { globalThis.fetch = realFetch; }
});

test("카카오 웹훅은 어드민 키가 맞아야", async () => {
  const { env } = fakeEnv({ KAKAO_REST_KEY: "rk", KAKAO_ADMIN_KEY: "ak" });
  const bad = await go(env, new Request(`${O}/api/auth/kakao/unlink?user_id=1`, { headers: { Authorization: "KakaoAK nope" } }));
  assert.equal(bad.status, 401);
  const ok = await go(env, new Request(`${O}/api/auth/kakao/unlink?user_id=1&referrer_type=UNLINK_FROM_APPS`, { headers: { Authorization: "KakaoAK ak" } }));
  assert.equal(ok.status, 200);
});

test("사이트 파일: CSP에 페이지 안 스크립트 해시, 보안 머리말", async () => {
  const { env } = fakeEnv();
  const r = await go(env, new Request(`${O}/`));
  const csp = r.headers.get("Content-Security-Policy");
  assert.match(csp, /script-src 'self' 'sha256-[A-Za-z0-9+/]+=*'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.equal(r.headers.get("X-Content-Type-Options"), "nosniff");
  const body = await r.text();
  assert.match(body, /<p>hi<\/p>/);
  assert.match(body, /<meta name="bn-api" content="1">/);
});

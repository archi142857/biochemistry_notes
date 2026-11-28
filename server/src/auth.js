// 로그인 제공자: 구글 · 카카오(+ 로컬 시험용 test). 제공자마다 '확인된 회원번호(sub)'만 얻는다.
// 흐름: start(이 서버) → 제공자 로그인 창 → callback(이 서버)에서 인가 코드를 토큰으로 바꾸고 회원번호를 읽는다.
// - 구글: scope는 openid만(이메일 · 이름 · 사진을 받지 않음). PKCE(S256)와 OIDC nonce를 쓴다.
//   ID 토큰은 구글 토큰 주소에서 TLS로 직접 받은 것이라 서명 대신 iss · aud · exp · nonce를 확인한다(OIDC Core 3.1.3.7).
// - 카카오: 동의 항목 없이 사용자 정보(/v2/user/me)에서 회원번호만 읽는다.
// 열쇠(GOOGLE_CLIENT_ID 등)는 Worker secrets에만 있다. 없는 제공자는 꺼져 있다.

import { Fail, pkceChallenge } from "./util.js";

const GOOGLE_ISS = new Set(["https://accounts.google.com", "accounts.google.com"]);

function decodeJwt(token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new Fail("bad_login");
  try {
    const t = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(t + "=".repeat((4 - (t.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new Fail("bad_login");
  }
}
async function postForm(f, url, body) {
  const res = await f(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8", Accept: "application/json" }, body: new URLSearchParams(body).toString() });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok || !data) throw new Fail("bad_login");
  return data;
}
const isLocal = (url) => ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);

export const PROVIDERS = {
  google: {
    enabled: (env) => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    async authorizeUrl({ env, redirect, state, nonce, verifier }) {
      const q = new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID, redirect_uri: redirect, response_type: "code", scope: "openid",
        state, nonce, code_challenge: await pkceChallenge(verifier), code_challenge_method: "S256", prompt: "select_account",
      });
      return "https://accounts.google.com/o/oauth2/v2/auth?" + q;
    },
    async exchange({ env, code, redirect, verifier, nonce, fetch: f, now = Date.now() }) {
      const tok = await postForm(f, "https://oauth2.googleapis.com/token", {
        code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: redirect, grant_type: "authorization_code", code_verifier: verifier,
      });
      const c = decodeJwt(tok.id_token);
      const aud = Array.isArray(c.aud) ? c.aud : [c.aud];
      if (!GOOGLE_ISS.has(c.iss) || !aud.includes(env.GOOGLE_CLIENT_ID) || (aud.length > 1 && c.azp !== env.GOOGLE_CLIENT_ID)) throw new Fail("bad_login");
      if (!(Number(c.exp) * 1000 > now - 60_000) || c.nonce !== nonce || typeof c.sub !== "string" || !c.sub) throw new Fail("bad_login");
      return { sub: c.sub };
    },
  },
  kakao: {
    enabled: (env) => !!env.KAKAO_REST_KEY,
    async authorizeUrl({ env, redirect, state }) {
      const q = new URLSearchParams({ client_id: env.KAKAO_REST_KEY, redirect_uri: redirect, response_type: "code", state });
      return "https://kauth.kakao.com/oauth/authorize?" + q;
    },
    async exchange({ env, code, redirect, fetch: f }) {
      const body = { grant_type: "authorization_code", client_id: env.KAKAO_REST_KEY, redirect_uri: redirect, code };
      if (env.KAKAO_CLIENT_SECRET) body.client_secret = env.KAKAO_CLIENT_SECRET;
      const tok = await postForm(f, "https://kauth.kakao.com/oauth/token", body);
      if (typeof tok.access_token !== "string") throw new Fail("bad_login");
      const res = await f("https://kapi.kakao.com/v2/user/me", { headers: { Authorization: `Bearer ${tok.access_token}`, Accept: "application/json" } });
      let me = null;
      try {
        me = await res.json();
      } catch {
        me = null;
      }
      const id = me && (typeof me.id === "number" || typeof me.id === "string") ? String(me.id) : "";
      if (!res.ok || !/^\d{1,20}$/.test(id)) throw new Fail("bad_login");
      return { sub: id };
    },
    /** 서비스에서 계정을 지울 때 카카오 연결 끊기(어드민 키) */
    async unlink({ env, userId, fetch: f }) {
      if (!env.KAKAO_ADMIN_KEY || !userId) return false;
      const res = await f("https://kapi.kakao.com/v1/user/unlink", {
        method: "POST",
        headers: { Authorization: `KakaoAK ${env.KAKAO_ADMIN_KEY}`, "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
        body: new URLSearchParams({ target_id_type: "user_id", target_id: String(userId) }).toString(),
      }).catch(() => null);
      return !!(res && res.ok);
    },
  },
  // 로컬 시험 전용: TEST_LOGIN=1 이고 localhost일 때만. 제공자 창 없이 ?as=이름 으로 바로 돌아온다
  test: {
    enabled: (env, url) => env.TEST_LOGIN === "1" && !!url && isLocal(url),
    async authorizeUrl({ redirect, state, url }) {
      const as = /^[a-z0-9]{1,20}$/.test(url.searchParams.get("as") || "") ? url.searchParams.get("as") : "tester";
      return `${redirect}?${new URLSearchParams({ state, code: "t-" + as })}`;
    },
    async exchange({ code }) {
      if (!/^t-[a-z0-9]{1,20}$/.test(String(code || ""))) throw new Fail("bad_login");
      return { sub: code.slice(2) };
    },
  },
};

export function enabledProviders(env, url) {
  return Object.keys(PROVIDERS).filter((p) => PROVIDERS[p].enabled(env, url));
}

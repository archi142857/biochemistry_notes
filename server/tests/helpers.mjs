// 시험용: node:sqlite로 Durable Object의 sql을 흉내 내고, Worker의 env를 만든다.
import { DatabaseSync } from "node:sqlite";
import { NotesStore } from "../src/store.js";

export function memSql() {
  const db = new DatabaseSync(":memory:");
  return {
    exec(q, ...args) {
      const rows = db.prepare(q).all(...args).map((r) => ({ ...r }));
      return { toArray: () => rows };
    },
  };
}

/** NOTES 바인딩 흉내: get(id).call(method, args) → store */
export function fakeEnv(extra = {}, clock = { t: Date.now() }) {
  const store = new NotesStore(memSql(), () => clock.t);
  const stub = {
    async call(method, args) {
      try {
        return { ok: await store[method](...args) };
      } catch (e) {
        if (e && e.code) return { fail: e.code, status: e.status || 400 };
        throw e;
      }
    },
  };
  const env = {
    NOTES: { idFromName: () => "main", get: () => stub },
    ASSETS: { fetch: async (req) => new Response('<!doctype html><head><script type="importmap">{"imports":{}}</script></head><p>hi</p>', { headers: { "Content-Type": "text/html; charset=utf-8" } }) },
    ...extra,
  };
  return { env, store, clock };
}

/** 같은 주소에서 보낸 요청처럼 */
export function req(url, { method = "GET", body, cookie, site = "same-origin", origin } = {}) {
  const u = new URL(url);
  const h = new Headers();
  if (site) h.set("Sec-Fetch-Site", site);
  if (method !== "GET" && method !== "HEAD") h.set("Origin", origin ?? u.origin);
  if (cookie) h.set("Cookie", cookie);
  if (body !== undefined) h.set("Content-Type", "application/json");
  return new Request(u, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
}

/** Set-Cookie 들에서 이름=값 */
export function cookiesOf(res) {
  const out = {};
  for (const c of res.headers.getSetCookie()) {
    const [nv] = c.split(";");
    const i = nv.indexOf("=");
    out[nv.slice(0, i)] = { value: nv.slice(i + 1), raw: c };
  }
  return out;
}

// 계정 · 로그인 · 세션 · 공부 기록을 SQLite 하나에 둔다.
// Durable Object(notes-do.js)가 ctx.storage.sql로 쓰고, 시험은 node:sqlite로 같은 코드를 돌린다.
// - 제공자 회원번호는 그대로 두지 않고 HMAC 한 값만 둔다. 열쇠는 처음에 무작위로 만들어 meta에만 둔다.
// - 카카오 회원번호는 연결 끊기 API를 부르려고 AES-GCM으로 봉인해 둔다(열쇠도 meta에만).
// - 세션 · 가입 표 · 로그인 대기 값은 SHA-256만 둔다(쿠키에 든 원래 값은 서버에 남지 않는다).
// - 공부 기록은 화면이 보낸 JSON 글을 통째로 맡는다(서버는 내용을 읽지 않는다).

import { randomId, sha256, hmac, seal, unseal, safeEqual, Fail, cleanName } from "./util.js";

// 개인정보 처리방침 버전과 시행 시각(privacy.html의 시행일과 같게). 가입할 때 그때 시행 중인 버전을 동의 기록으로 적는다
export const POLICIES = [
  ["2026-11-29", 0],
  ["2026-12-07", Date.UTC(2026, 11, 6, 15)], // 2026-12-07 00:00 KST
];
export const policyAt = (t) => POLICIES.filter(([, from]) => t >= from).pop()[0];
const MIN = 60_000;
const DAY = 86_400_000;
export const SESSION_MS = 60 * DAY; // 마지막으로 쓴 뒤 60일
export const PENDING_MS = 10 * MIN; // 로그인 창에 다녀오는 시간
export const TICKET_MS = 15 * MIN; // 가입 화면을 마칠 시간
export const MAX_RECORD = 1_500_000; // 기록 JSON 바이트(SQLite 한 줄은 2MB까지)
export const PROVIDER_RE = /^(google|kakao|test)$/;

export class NotesStore {
  constructor(sql, now = () => Date.now()) {
    this.sql = sql;
    this.now = now;
    this.hits = new Map();
    for (const q of [
      "CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)",
      "CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, policy TEXT NOT NULL, agreed INTEGER NOT NULL)",
      "CREATE TABLE IF NOT EXISTS logins (provider TEXT NOT NULL, sub TEXT NOT NULL, account TEXT NOT NULL, sealed TEXT, created INTEGER NOT NULL, PRIMARY KEY (provider, sub))",
      "CREATE INDEX IF NOT EXISTS logins_account ON logins (account)",
      "CREATE TABLE IF NOT EXISTS sessions (h TEXT PRIMARY KEY, account TEXT NOT NULL, created INTEGER NOT NULL, seen INTEGER NOT NULL, expires INTEGER NOT NULL)",
      "CREATE INDEX IF NOT EXISTS sessions_account ON sessions (account)",
      "CREATE TABLE IF NOT EXISTS pending (h TEXT PRIMARY KEY, bind TEXT NOT NULL, provider TEXT NOT NULL, verifier TEXT NOT NULL, nonce TEXT NOT NULL, created INTEGER NOT NULL)",
      "CREATE TABLE IF NOT EXISTS tickets (h TEXT PRIMARY KEY, provider TEXT NOT NULL, sub TEXT NOT NULL, sealed TEXT, created INTEGER NOT NULL)",
      "CREATE TABLE IF NOT EXISTS records (account TEXT PRIMARY KEY, rev INTEGER NOT NULL, updated INTEGER NOT NULL, data TEXT NOT NULL)",
    ]) this.sql.exec(q);
  }

  rows(q, ...a) {
    return this.sql.exec(q, ...a).toArray();
  }
  one(q, ...a) {
    return this.rows(q, ...a)[0] || null;
  }
  /** 쓰임마다 따로 만드는 무작위 열쇠(처음 한 번 만들고 meta에만 둔다) */
  key(name) {
    const r = this.one("SELECT v FROM meta WHERE k = ?", name);
    if (r) return r.v;
    const v = randomId(32);
    this.sql.exec("INSERT INTO meta (k, v) VALUES (?, ?)", name, v);
    return v;
  }
  subHash(provider, sub) {
    return hmac(this.key("id"), `${provider}:${sub}`);
  }
  /** 같은 곳에서 너무 자주 오면 막는다(메모리에만, 객체가 다시 뜨면 비워짐) */
  limit(key, n, ms) {
    const t = this.now();
    const a = (this.hits.get(key) || []).filter((x) => t - x < ms);
    if (a.length >= n) throw new Fail("slow_down", 429);
    a.push(t);
    this.hits.set(key, a);
    if (this.hits.size > 5000) this.hits.clear();
  }
  sweep() {
    const t = this.now();
    this.sql.exec("DELETE FROM pending WHERE created < ?", t - PENDING_MS);
    this.sql.exec("DELETE FROM tickets WHERE created < ?", t - TICKET_MS);
    this.sql.exec("DELETE FROM sessions WHERE expires < ?", t);
  }

  // ---- 로그인 창에 다녀오기 ----
  /** 시작: state(제공자에게 감) · bind(이 브라우저 쿠키) · verifier(PKCE) · nonce(OIDC) */
  async startLogin(provider, ipKey = "") {
    if (!PROVIDER_RE.test(provider)) throw new Fail("no_provider", 404);
    if (ipKey) this.limit("start:" + ipKey, 20, 10 * MIN);
    this.sweep();
    const state = randomId(24), bind = randomId(24), verifier = randomId(48), nonce = randomId(24);
    this.sql.exec("INSERT INTO pending (h, bind, provider, verifier, nonce, created) VALUES (?, ?, ?, ?, ?, ?)", await sha256(state), await sha256(bind), provider, verifier, nonce, this.now());
    return { state, bind, verifier, nonce };
  }
  /** 돌아옴: state로 찾고 지운다. 이 브라우저(bind) · 제공자 · 시간이 맞아야 한다 */
  async takePending(provider, state, bind) {
    if (typeof state !== "string" || typeof bind !== "string" || !state || !bind) throw new Fail("bad_state");
    const h = await sha256(state);
    const r = this.one("SELECT * FROM pending WHERE h = ?", h);
    this.sql.exec("DELETE FROM pending WHERE h = ?", h);
    if (!r || r.provider !== provider || this.now() - r.created > PENDING_MS || !safeEqual(r.bind, await sha256(bind))) throw new Fail("bad_state");
    return { verifier: r.verifier, nonce: r.nonce };
  }
  /** 제공자가 확인해 준 회원번호로: 있는 계정이면 세션, 처음이면 가입 표 */
  async finishLogin(provider, sub) {
    if (!PROVIDER_RE.test(provider) || typeof sub !== "string" || !sub || sub.length > 255) throw new Fail("bad_login");
    const sh = await this.subHash(provider, sub);
    const login = this.one("SELECT account FROM logins WHERE provider = ? AND sub = ?", provider, sh);
    if (login && this.one("SELECT id FROM accounts WHERE id = ?", login.account)) {
      if (provider === "kakao") this.sql.exec("UPDATE logins SET sealed = ? WHERE provider = ? AND sub = ?", await seal(this.key("seal"), sub), provider, sh);
      return { token: await this.newSession(login.account), account: this.account(login.account) };
    }
    const ticket = randomId(32);
    const sealed = provider === "kakao" ? await seal(this.key("seal"), sub) : null;
    this.sql.exec("INSERT INTO tickets (h, provider, sub, sealed, created) VALUES (?, ?, ?, ?, ?)", await sha256(ticket), provider, sh, sealed, this.now());
    return { ticket };
  }

  // ---- 가입 ----
  async ticketInfo(ticket) {
    if (typeof ticket !== "string" || !ticket) return null;
    const r = this.one("SELECT provider, created FROM tickets WHERE h = ?", await sha256(ticket));
    if (!r || this.now() - r.created > TICKET_MS) return null;
    return { provider: r.provider, until: r.created + TICKET_MS };
  }
  async signup(ticket, { agree, age14, name } = {}) {
    if (agree !== true || age14 !== true) throw new Fail("need_agree");
    if (typeof ticket !== "string" || !ticket) throw new Fail("expired", 410);
    const h = await sha256(ticket);
    const r = this.one("SELECT * FROM tickets WHERE h = ?", h);
    this.sql.exec("DELETE FROM tickets WHERE h = ?", h);
    if (!r || this.now() - r.created > TICKET_MS) throw new Fail("expired", 410);
    const had = this.one("SELECT account FROM logins WHERE provider = ? AND sub = ?", r.provider, r.sub);
    let id = had && this.one("SELECT id FROM accounts WHERE id = ?", had.account) ? had.account : null;
    if (!id) {
      id = randomId(16);
      this.sql.exec("INSERT INTO accounts (id, name, created, policy, agreed) VALUES (?, ?, ?, ?, ?)", id, cleanName(name), this.now(), policyAt(this.now()), this.now());
      this.sql.exec("INSERT OR REPLACE INTO logins (provider, sub, account, sealed, created) VALUES (?, ?, ?, ?, ?)", r.provider, r.sub, id, r.sealed, this.now());
    }
    return { token: await this.newSession(id), account: this.account(id) };
  }
  async dropTicket(ticket) {
    if (typeof ticket === "string" && ticket) this.sql.exec("DELETE FROM tickets WHERE h = ?", await sha256(ticket));
  }

  // ---- 세션 ----
  async newSession(account) {
    const token = randomId(32);
    const t = this.now();
    this.sql.exec("INSERT INTO sessions (h, account, created, seen, expires) VALUES (?, ?, ?, ?, ?)", await sha256(token), account, t, t, t + SESSION_MS);
    return token;
  }
  /** 세션 → 계정 id. 하루에 한 번 만료를 뒤로 민다 */
  async session(token) {
    if (typeof token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
    const h = await sha256(token);
    const r = this.one("SELECT account, seen, expires FROM sessions WHERE h = ?", h);
    const t = this.now();
    if (!r) return null;
    if (r.expires < t) {
      this.sql.exec("DELETE FROM sessions WHERE h = ?", h);
      return null;
    }
    if (t - r.seen > DAY) this.sql.exec("UPDATE sessions SET seen = ?, expires = ? WHERE h = ?", t, t + SESSION_MS, h);
    return this.one("SELECT id FROM accounts WHERE id = ?", r.account) ? r.account : null;
  }
  async dropSession(token) {
    if (typeof token === "string" && token) this.sql.exec("DELETE FROM sessions WHERE h = ?", await sha256(token));
  }

  // ---- 계정 ----
  account(id) {
    const a = this.one("SELECT id, name, created FROM accounts WHERE id = ?", id);
    if (!a) return null;
    const providers = this.rows("SELECT provider FROM logins WHERE account = ? ORDER BY created", id).map((r) => r.provider);
    return { id: a.id, name: a.name, created: a.created, providers };
  }
  setName(id, name) {
    this.sql.exec("UPDATE accounts SET name = ? WHERE id = ?", cleanName(name), id);
    return this.account(id);
  }
  /** 계정과 그 기록 · 세션 · 로그인을 모두 지운다. 카카오 연결 끊기에 쓸 회원번호를 돌려준다 */
  async deleteAccount(id) {
    const kakao = [];
    for (const r of this.rows("SELECT provider, sealed FROM logins WHERE account = ?", id)) {
      if (r.provider === "kakao") kakao.push(r.sealed ? await unseal(this.key("seal"), r.sealed).catch(() => null) : null);
    }
    this.sql.exec("DELETE FROM records WHERE account = ?", id);
    this.sql.exec("DELETE FROM sessions WHERE account = ?", id);
    this.sql.exec("DELETE FROM logins WHERE account = ?", id);
    this.sql.exec("DELETE FROM accounts WHERE id = ?", id);
    return { kakao };
  }
  /** 카카오 쪽에서 연결을 끊었을 때(웹훅): 그 로그인을 떼고, 남은 로그인이 없으면 계정을 지운다 */
  async kakaoUnlinked(userId) {
    if (!/^\d{1,20}$/.test(String(userId || ""))) throw new Fail("bad_user");
    const sh = await this.subHash("kakao", String(userId));
    const r = this.one("SELECT account FROM logins WHERE provider = 'kakao' AND sub = ?", sh);
    if (!r) return { found: false };
    this.sql.exec("DELETE FROM logins WHERE provider = 'kakao' AND sub = ?", sh);
    const left = this.one("SELECT COUNT(*) AS n FROM logins WHERE account = ?", r.account).n;
    if (!left) await this.deleteAccount(r.account);
    return { found: true, deleted: !left };
  }

  // ---- 공부 기록 ----
  getRecord(id) {
    const r = this.one("SELECT rev, updated, data FROM records WHERE account = ?", id);
    return r ? { rev: r.rev, updated: r.updated, data: r.data } : { rev: 0, updated: 0, data: "{}" };
  }
  /** base가 지금 판과 같을 때만 쓴다(다른 기기가 먼저 썼으면 conflict와 서버 것을 돌려준다) */
  putRecord(id, base, data) {
    if (typeof data !== "string" || new TextEncoder().encode(data).length > MAX_RECORD) throw new Fail("too_big", 413);
    this.limit("put:" + id, 120, MIN);
    const cur = this.getRecord(id);
    if (Number(base) !== cur.rev) return { conflict: true, ...cur };
    const rev = cur.rev + 1, t = this.now();
    this.sql.exec("INSERT INTO records (account, rev, updated, data) VALUES (?, ?, ?, ?) ON CONFLICT(account) DO UPDATE SET rev = excluded.rev, updated = excluded.updated, data = excluded.data", id, rev, t, data);
    return { rev, updated: t };
  }
}

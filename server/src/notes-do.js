// 계정 · 기록을 맡는 Durable Object(하나, SQLite). 규칙은 store.js에 있고 여기서는 이어 주기만 한다.
// Worker는 정해 둔 이름의 메서드만 부를 수 있다.

import { DurableObject } from "cloudflare:workers";
import { NotesStore } from "./store.js";

const METHODS = new Set([
  "startLogin", "takePending", "finishLogin", "ticketInfo", "signup", "dropTicket",
  "session", "dropSession", "account", "setName", "deleteAccount", "kakaoUnlinked", "getRecord", "putRecord",
]);

export class Notes extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.store = new NotesStore(ctx.storage.sql);
  }
  async call(method, args = []) {
    if (!METHODS.has(method)) throw new Error("no_method");
    try {
      return { ok: await this.store[method](...args) };
    } catch (e) {
      if (e && e.code) return { fail: e.code, status: e.status || 400 };
      throw e;
    }
  }
}

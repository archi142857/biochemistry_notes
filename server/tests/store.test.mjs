import test from "node:test";
import assert from "node:assert/strict";
import { NotesStore, PENDING_MS, TICKET_MS, SESSION_MS } from "../src/store.js";
import { memSql } from "./helpers.mjs";

const mk = () => { const clock = { t: 1_800_000_000_000 }; return { s: new NotesStore(memSql(), () => clock.t), clock }; };

test("로그인 대기: 같은 브라우저(bind) · 제공자 · 10분 안에만, 한 번만", async () => {
  const { s, clock } = mk();
  const a = await s.startLogin("google");
  await assert.rejects(s.takePending("google", a.state, "남의-bind"), { code: "bad_state" });
  const b = await s.startLogin("google");
  await assert.rejects(s.takePending("kakao", b.state, b.bind), { code: "bad_state" });
  const c = await s.startLogin("google");
  const p = await s.takePending("google", c.state, c.bind);
  assert.equal(p.verifier, c.verifier);
  await assert.rejects(s.takePending("google", c.state, c.bind), { code: "bad_state" }); // 두 번은 안 됨
  const d = await s.startLogin("kakao");
  clock.t += PENDING_MS + 1;
  await assert.rejects(s.takePending("kakao", d.state, d.bind), { code: "bad_state" });
});

test("처음 로그인 → 가입 표 → 동의해야 계정, 다음부터는 바로 세션", async () => {
  const { s, clock } = mk();
  const r = await s.finishLogin("google", "1234");
  assert.ok(r.ticket && !r.token);
  assert.deepEqual(await s.ticketInfo(r.ticket), { provider: "google", until: clock.t + TICKET_MS });
  await assert.rejects(s.signup(r.ticket, { agree: true, age14: false }), { code: "need_agree" });
  const r2 = await s.finishLogin("google", "1234");
  const u = await s.signup(r2.ticket, { agree: true, age14: true, name: "  영표​  " });
  assert.equal(u.account.name, "영표");
  assert.deepEqual(u.account.providers, ["google"]);
  assert.equal(await s.session(u.token), u.account.id);
  const again = await s.finishLogin("google", "1234");
  assert.ok(again.token && again.account.id === u.account.id);
  // 회원번호는 그대로 두지 않는다
  const raw = s.rows("SELECT sub FROM logins");
  assert.ok(raw.every((x) => x.sub !== "1234" && x.sub.length > 20));
});

test("가입 표는 15분, 한 번만", async () => {
  const { s, clock } = mk();
  const r = await s.finishLogin("kakao", "777");
  clock.t += TICKET_MS + 1;
  await assert.rejects(s.signup(r.ticket, { agree: true, age14: true }), { code: "expired" });
  const r2 = await s.finishLogin("kakao", "777");
  await s.signup(r2.ticket, { agree: true, age14: true });
  await assert.rejects(s.signup(r2.ticket, { agree: true, age14: true }), { code: "expired" });
});

test("세션: 해시만 두고, 60일 지나면 끝, 쓰면 뒤로 밀림", async () => {
  const { s, clock } = mk();
  const t = await s.finishLogin("google", "g1");
  const u = await s.signup(t.ticket, { agree: true, age14: true });
  assert.ok(s.rows("SELECT h FROM sessions").every((x) => x.h !== u.token));
  clock.t += SESSION_MS - 1000;
  assert.equal(await s.session(u.token), u.account.id); // 쓰면 다시 60일
  clock.t += SESSION_MS - 1000;
  assert.equal(await s.session(u.token), u.account.id);
  clock.t += SESSION_MS + 1;
  assert.equal(await s.session(u.token), null);
  assert.equal(await s.session("짧은값"), null);
});

test("기록: 판(rev)이 맞을 때만 쓰고, 아니면 서버 것을 돌려준다", async () => {
  const { s } = mk();
  const t = await s.finishLogin("google", "g2");
  const { account } = await s.signup(t.ticket, { agree: true, age14: true });
  assert.deepEqual(s.getRecord(account.id), { rev: 0, updated: 0, data: "{}" });
  const w1 = s.putRecord(account.id, 0, '{"a":1}');
  assert.equal(w1.rev, 1);
  const c = s.putRecord(account.id, 0, '{"a":2}');
  assert.equal(c.conflict, true);
  assert.equal(c.data, '{"a":1}');
  assert.equal(s.putRecord(account.id, 1, '{"a":3}').rev, 2);
  assert.throws(() => s.putRecord(account.id, 2, "가".repeat(600_000)), { code: "too_big" }); // 1.8MB
});

test("계정 지우기: 기록 · 세션 · 로그인 모두, 카카오 번호는 연결 끊기용으로 돌려줌", async () => {
  const { s } = mk();
  const t = await s.finishLogin("kakao", "4242");
  const u = await s.signup(t.ticket, { agree: true, age14: true });
  s.putRecord(u.account.id, 0, '{"x":1}');
  const r = await s.deleteAccount(u.account.id);
  assert.deepEqual(r.kakao, ["4242"]);
  assert.equal(await s.session(u.token), null);
  assert.equal(s.rows("SELECT * FROM records").length + s.rows("SELECT * FROM logins").length + s.rows("SELECT * FROM accounts").length, 0);
});

test("카카오 웹훅: 마지막 로그인을 떼면 계정도 지운다", async () => {
  const { s } = mk();
  const t = await s.finishLogin("kakao", "9001");
  const u = await s.signup(t.ticket, { agree: true, age14: true });
  assert.deepEqual(await s.kakaoUnlinked("9001"), { found: true, deleted: true });
  assert.equal(s.account(u.account.id), null);
  assert.deepEqual(await s.kakaoUnlinked("9001"), { found: false });
  await assert.rejects(s.kakaoUnlinked("abc"), { code: "bad_user" });
});

test("로그인 시작은 한 곳에서 10분에 20번까지", async () => {
  const { s } = mk();
  for (let i = 0; i < 20; i++) await s.startLogin("google", "ip1");
  await assert.rejects(s.startLogin("google", "ip1"), { code: "slow_down" });
  await s.startLogin("google", "ip2");
});

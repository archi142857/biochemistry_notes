// 화면의 기록 합치기(js/merge.js): 두 기기에서 따로 공부한 것을 잃지 않는지
import test from "node:test";
import assert from "node:assert/strict";
import { mergeState, sameState } from "../../js/merge.js";

test("카드: 나중에 누른 쪽, 지운 것(음수 시각)도 따라간다", () => {
  const a = { cards: { x: "done", y: "again" }, cardT: { x: 10, y: 50, z: -60 } };
  const b = { cards: { x: "half", y: "done", z: "done" }, cardT: { x: 20, y: 40, z: 30 } };
  const m = mergeState(a, b);
  assert.deepEqual(m.cards, { x: "half", y: "again" });
  assert.equal(m.cardT.z, -60);
});

test("빈칸 · 그림 · 숫자: t가 큰 쪽, 한쪽에만 있으면 그대로", () => {
  const a = { cloze: { c1: { ok: 1, last: 1, t: 5 } }, figs: { f: { n: 3, t: 9 } }, qs: { num: { k: { last: 0, t: 3 } } } };
  const b = { cloze: { c1: { ok: 0, no: 1, last: 0, t: 7 }, c2: { last: 1, t: 1 } }, qs: { num: { k: { last: 1, t: 4 } }, name: { n: { last: 1, t: 2 } } } };
  const m = mergeState(a, b);
  assert.equal(m.cloze.c1.t, 7);
  assert.ok(m.cloze.c2 && m.figs.f);
  assert.equal(m.qs.num.k.last, 1);
  assert.ok(m.qs.name.n);
});

test("끝냄 · 별표: 시각이 큰 쪽(끈 것도)", () => {
  const m = mergeState({ plan: { b1: 100, b2: -300 }, stars: { s: 5 } }, { plan: { b1: -200, b2: 250, b3: 7 }, stars: { s: -6 } });
  assert.deepEqual(m.plan, { b1: -200, b2: -300, b3: 7 });
  assert.equal(m.stars.s, -6);
});

test("시각 없는 칸(메모 · 답안 · 설정)은 mt로, 지운 것도", () => {
  const a = { memos: { d1: "a 메모" }, drafts: {}, prefs: { theme: "dark" }, mt: { "memos:d1": 10, "drafts:e1": 30, "prefs:theme": 5 } };
  const b = { memos: { d1: "b 메모" }, drafts: { e1: "옛 답안" }, prefs: { theme: "light", planCfg: { start: "x" } }, mt: { "memos:d1": 20, "drafts:e1": 10, "prefs:theme": 9, "prefs:planCfg": 3 } };
  const m = mergeState(a, b);
  assert.equal(m.memos.d1, "b 메모");
  assert.equal(m.drafts.e1, undefined); // a에서 더 나중에 지웠다
  assert.equal(m.prefs.theme, "light");
  assert.deepEqual(m.prefs.planCfg, { start: "x" });
});

test("모의고사 기록은 시각으로 합치고 12개까지, 횟수는 큰 쪽", () => {
  const ex = (t) => ({ t, ids: [], score: t });
  const m = mergeState({ exams: [ex(5), ex(3)], cardBad: { a: 1 }, days: { "2026-11-29": 4 } }, { exams: [ex(5), ex(9), ...Array.from({ length: 12 }, (_, i) => ex(100 + i))], cardBad: { a: 3 }, days: { "2026-11-29": 2, "2026-11-28": 7 } });
  assert.equal(m.exams.length, 12);
  assert.equal(m.exams[0].t, 111);
  assert.equal(m.cardBad.a, 3);
  assert.deepEqual(m.days, { "2026-11-29": 4, "2026-11-28": 7 });
});

test("합친 것을 다시 합쳐도 같다(서버 ↔ 기기 왕복에서 늘거나 줄지 않음)", () => {
  const a = { cards: { x: "done" }, cardT: { x: 3 }, memos: { d: "m" }, mt: { "memos:d": 2 }, plan: { p: 1 }, exams: [{ t: 1, score: 50 }] };
  const b = { cards: { y: "again" }, cardT: { y: 4 }, cloze: { c: { t: 1, last: 1 } }, exams: [{ t: 2, score: 70 }] };
  const m = mergeState(a, b);
  assert.ok(sameState(mergeState(m, b), m));
  assert.ok(sameState(mergeState(b, m), m) || sameState(mergeState(m, a), m));
});

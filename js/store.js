/* 기록은 이 브라우저의 localStorage에만 저장된다 */
const KEY = 'biochemistry-v1';
const blank = () => ({ cards: {}, cardT: {}, cardBad: {}, cloze: {}, figs: {}, essays: {}, esSet: {}, drafts: {}, exams: [], prefs: {}, qs: {}, daily: {}, plan: {}, stars: {}, memos: {} });
let S = blank();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) S = Object.assign(blank(), JSON.parse(raw));
} catch (e) { /* 저장소를 못 쓰는 환경: 메모리로만 */ }

let timer = 0;
function save() {
  clearTimeout(timer);
  timer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 120);
}
const subs = new Set();
function emit() { subs.forEach((f) => f()); }

/* 결과 하나를 세는 꼴: { ok(한 번에 맞음), half(힌트 보고 맞음), no(두 번 다 틀림), last(1 · 0.5 · 0), t } */
function tally(o, r) {
  o = o || { ok: 0, half: 0, no: 0 };
  if (r === 1) o.ok++; else if (r === 0.5) o.half = (o.half || 0) + 1; else o.no++;
  o.last = r; o.t = Date.now();
  return o;
}
/* 처음 틀려서 ✗로 적어 둔 것을, 힌트 뒤 맞히면 △로 바꾼다 */
function lift(o) {
  if (!o || o.last !== 0) return o;
  if (o.no > 0) o.no--;
  o.half = (o.half || 0) + 1; o.last = 0.5; o.t = Date.now();
  return o;
}

export const store = {
  on(f) { subs.add(f); return () => subs.delete(f); },
  // 카드: 'done'(○ 외움) | 'half'(△ 헷갈림) | 'again'(✗ 다시) | undefined
  card(id) { return S.cards[id]; },
  cardT(id) { return S.cardT[id] || 0; },
  // cardBad: 다시 · 헷갈림을 누른 횟수 (두 번 이상이면 약점).
  // 방금(20분 안) 다시 ↔ 헷갈림으로 바꾼 것은 한 번으로 센다.
  setCard(id, v) {
    if (v) {
      const prev = S.cards[id], fresh = Date.now() - (S.cardT[id] || 0) < 20 * 60 * 1000;
      if (v !== 'done' && !((prev === 'again' || prev === 'half') && fresh)) S.cardBad[id] = (S.cardBad[id] || 0) + 1;
      S.cards[id] = v; S.cardT[id] = Date.now();
    } else { delete S.cards[id]; delete S.cardT[id]; }
    save(); emit();
  },
  cardBad(id) { return S.cardBad[id] || 0; },
  // 빈칸 · 표
  cloze(id) { return S.cloze[id]; },
  setCloze(id, r) { S.cloze[id] = tally(S.cloze[id], r === true ? 1 : r === false ? 0 : r); save(); emit(); },
  liftCloze(id) { lift(S.cloze[id]); save(); emit(); },
  fixCloze(id) {
    const o = S.cloze[id]; if (!o) return;
    if (o.last === 0 && o.no > 0) o.no--;
    else if (o.last === 0.5 && o.half > 0) o.half--;
    if (o.last !== 1) o.ok++;
    o.last = 1; save(); emit();
  },
  // 그림: { n, ok, half, miss: [[번호, 답]], t }
  fig(id) { return S.figs[id]; },
  // bad: 처음 채점에서 틀린 칸이 있었던 횟수 (두 번 이상이면 약점)
  setFig(id, res, firstMiss = false) { const prev = S.figs[id]; S.figs[id] = Object.assign({ t: Date.now(), bad: ((prev && prev.bad) || 0) + (firstMiss ? 1 : 0) }, res); save(); emit(); },
  // 숫자 · 이름 짧은 문제: kind 'num' | 'name'
  q(kind, key) { return (S.qs[kind] || {})[key]; },
  setQ(kind, key, r) { S.qs[kind] = S.qs[kind] || {}; S.qs[kind][key] = tally(S.qs[kind][key], r); save(); emit(); },
  qAll(kind) { return S.qs[kind] || {}; },
  liftQ(kind, key) { lift((S.qs[kind] || {})[key]); save(); emit(); },
  // 오늘의 숫자 · 이름 묶음 (하루 동안 같은 문제)
  daily(d) { return S.daily[d]; },
  setDaily(d, v) { S.daily[d] = Object.assign(S.daily[d] || {}, v); save(); },
  // 계획: 조각 · 매일 할 것 끝냄 표시 (‘11/28#0’ 꼴)
  planDone(k) { return !!S.plan[k]; },
  setPlanDone(k, v) { if (v) S.plan[k] = Date.now(); else delete S.plan[k]; save(); emit(); },
  // 별표 · 메모
  star(id) { return !!S.stars[id]; },
  toggleStar(id) { if (S.stars[id]) delete S.stars[id]; else S.stars[id] = Date.now(); save(); emit(); return !!S.stars[id]; },
  stars() { return Object.keys(S.stars); },
  memo(d) { return S.memos[d] || ''; },
  setMemo(d, v) { if (v) S.memos[d] = v; else delete S.memos[d]; save(); },
  memos() { return S.memos; },
  // 서술: 체크한 채점 포인트 번호 · 그림 · 예 · 왜 세트
  essay(id) { return S.essays[id] || []; },
  setEssay(id, arr) { S.essays[id] = arr; save(); emit(); },
  esSet(id) { return S.esSet[id] || []; },
  setEsSet(id, arr) { S.esSet[id] = arr; save(); emit(); },
  draft(id) { return S.drafts[id] || ''; },
  setDraft(id, v) { if (v) S.drafts[id] = v; else delete S.drafts[id]; save(); },
  exams() { return S.exams; },
  addExam(r) { S.exams.unshift(r); S.exams = S.exams.slice(0, 12); save(); emit(); },
  pref(k, d) { return k in S.prefs ? S.prefs[k] : d; },
  setPref(k, v) { S.prefs[k] = v; save(); },
  reset() { S = blank(); save(); emit(); },
  dump() { return JSON.stringify(S); },
  load(json) { S = Object.assign(blank(), JSON.parse(json)); save(); emit(); },
};

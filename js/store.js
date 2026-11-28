/* 기록은 이 브라우저의 localStorage에 저장된다. 로그인하면 sync.js가 계정에도 올린다(merge.js로 합침).
   합치려고 남기는 시각: cardT · cloze.t · figs.t · qs.t는 원래 있고, 지운 것은 음수 시각(plan · stars · cardT),
   시각이 없는 칸(essays · esSet · drafts · memos · prefs)은 mt['칸:열쇠']에 바꾼 시각을 둔다. days는 날마다 푼 횟수 */
const KEY = 'biochemistry-v1';
const blank = () => ({ cards: {}, cardT: {}, cardBad: {}, cloze: {}, figs: {}, essays: {}, esSet: {}, drafts: {}, exams: [], prefs: {}, qs: {}, daily: {}, plan: {}, stars: {}, memos: {}, days: {}, mt: {} });
let S = blank();
try {
  const raw = localStorage.getItem(KEY);
  if (raw) S = Object.assign(blank(), JSON.parse(raw));
} catch (e) { /* 저장소를 못 쓰는 환경: 메모리로만 */ }

let timer = 0;
const saves = new Set();
const write = () => { timer = 0; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
function save() {
  clearTimeout(timer);
  timer = setTimeout(write, 120);
  saves.forEach((f) => f());
}
/* 창을 닫거나 다른 주소로 갈 때(로그인 창 포함) 아직 안 쓴 기록을 바로 쓴다 */
if (typeof addEventListener === 'function') addEventListener('pagehide', () => { if (timer) { clearTimeout(timer); write(); } });
const subs = new Set();
function emit() { subs.forEach((f) => f()); }
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (t = new Date()) => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
/* 오늘 푼 횟수 하나 더 (대시보드 활동 칸) */
function bump() { const k = dayKey(); S.days[k] = (S.days[k] || 0) + 1; }
/* 시각이 없는 칸을 바꾼 시각 */
const stampMt = (field, key) => { S.mt[field + ':' + key] = Date.now(); };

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
  cardT(id) { return Math.max(0, S.cardT[id] || 0); },
  // cardBad: 다시 · 헷갈림을 누른 횟수 (두 번 이상이면 약점).
  // 방금(20분 안) 다시 ↔ 헷갈림으로 바꾼 것은 한 번으로 센다.
  setCard(id, v) {
    if (v) {
      const prev = S.cards[id], fresh = Date.now() - (S.cardT[id] || 0) < 20 * 60 * 1000;
      if (v !== 'done' && !((prev === 'again' || prev === 'half') && fresh)) S.cardBad[id] = (S.cardBad[id] || 0) + 1;
      S.cards[id] = v; S.cardT[id] = Date.now(); bump();
    } else { delete S.cards[id]; S.cardT[id] = -Date.now(); }
    save(); emit();
  },
  cardBad(id) { return S.cardBad[id] || 0; },
  // 빈칸 · 표
  cloze(id) { return S.cloze[id]; },
  setCloze(id, r) { S.cloze[id] = tally(S.cloze[id], r === true ? 1 : r === false ? 0 : r); bump(); save(); emit(); },
  liftCloze(id) { lift(S.cloze[id]); save(); emit(); },
  fixCloze(id) {
    const o = S.cloze[id]; if (!o) return;
    if (o.last === 0 && o.no > 0) o.no--;
    else if (o.last === 0.5 && o.half > 0) o.half--;
    if (o.last !== 1) o.ok++;
    o.last = 1; o.t = Date.now(); save(); emit();
  },
  // 그림: { n, ok, half, miss: [[번호, 답]], t }
  fig(id) { return S.figs[id]; },
  // bad: 처음 채점에서 틀린 칸이 있었던 횟수 (두 번 이상이면 약점)
  setFig(id, res, firstMiss = false) { const prev = S.figs[id]; S.figs[id] = Object.assign({ t: Date.now(), bad: ((prev && prev.bad) || 0) + (firstMiss ? 1 : 0) }, res); bump(); save(); emit(); },
  // 숫자 · 이름 짧은 문제: kind 'num' | 'name'
  q(kind, key) { return (S.qs[kind] || {})[key]; },
  setQ(kind, key, r) { S.qs[kind] = S.qs[kind] || {}; S.qs[kind][key] = tally(S.qs[kind][key], r); bump(); save(); emit(); },
  qAll(kind) { return S.qs[kind] || {}; },
  liftQ(kind, key) { lift((S.qs[kind] || {})[key]); save(); emit(); },
  // 오늘의 숫자 · 이름 묶음 (하루 동안 같은 문제)
  daily(d) { return S.daily[d]; },
  setDaily(d, v) { S.daily[d] = Object.assign(S.daily[d] || {}, v); save(); },
  // 계획: 조각 · 매일 할 것 끝냄 표시 (‘11/28#0’ 꼴)
  planDone(k) { return S.plan[k] > 0; },
  setPlanDone(k, v) { S.plan[k] = v ? Date.now() : -Date.now(); if (v) bump(); save(); emit(); },
  // 별표 · 메모
  star(id) { return S.stars[id] > 0; },
  toggleStar(id) { S.stars[id] = S.stars[id] > 0 ? -Date.now() : Date.now(); save(); emit(); return S.stars[id] > 0; },
  stars() { return Object.keys(S.stars).filter((k) => S.stars[k] > 0); },
  memo(d) { return S.memos[d] || ''; },
  setMemo(d, v) { if (v) S.memos[d] = v; else delete S.memos[d]; stampMt('memos', d); save(); },
  memos() { return S.memos; },
  // 서술: 체크한 채점 포인트 번호 · 그림 · 예 · 왜 세트
  essay(id) { return S.essays[id] || []; },
  setEssay(id, arr) { S.essays[id] = arr; stampMt('essays', id); bump(); save(); emit(); },
  esSet(id) { return S.esSet[id] || []; },
  setEsSet(id, arr) { S.esSet[id] = arr; stampMt('esSet', id); save(); emit(); },
  draft(id) { return S.drafts[id] || ''; },
  setDraft(id, v) { if (v) S.drafts[id] = v; else delete S.drafts[id]; stampMt('drafts', id); save(); },
  exams() { return S.exams; },
  addExam(r) { S.exams.unshift(r); S.exams = S.exams.slice(0, 12); bump(); save(); emit(); },
  pref(k, d) { return k in S.prefs ? S.prefs[k] : d; },
  setPref(k, v) { S.prefs[k] = v; stampMt('prefs', k); save(); },
  // 대시보드: 날마다 푼 횟수, 끝냄 표시 전부
  days() { return S.days; },
  planAll() { return S.plan; },
  reset() { S = blank(); save(); emit(); },
  dump() { return JSON.stringify(S); },
  load(json) { S = Object.assign(blank(), JSON.parse(json)); save(); emit(); },
  // 동기화: 지금 기록 통째로 · 합친 기록으로 바꾸기 · 바뀔 때마다 알림(그리기와 상관없이)
  state() { return S; },
  replace(next) { S = Object.assign(blank(), next); save(); emit(); },
  onSave(f) { saves.add(f); return () => saves.delete(f); },
};

/* 기록은 이 브라우저의 localStorage에만 저장된다 */
const KEY = 'biochemistry-v1';
const blank = () => ({ cards: {}, cloze: {}, figs: {}, essays: {}, drafts: {}, exams: [], prefs: {} });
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

export const store = {
  on(f) { subs.add(f); return () => subs.delete(f); },
  // 카드: 'done' | 'again' | undefined
  card(id) { return S.cards[id]; },
  setCard(id, v) { if (v) S.cards[id] = v; else delete S.cards[id]; save(); emit(); },
  // 빈칸: { ok, no, last(1/0), t }
  cloze(id) { return S.cloze[id]; },
  setCloze(id, right) {
    const o = S.cloze[id] || { ok: 0, no: 0 };
    if (right) o.ok++; else o.no++;
    o.last = right ? 1 : 0; o.t = Date.now();
    S.cloze[id] = o; save(); emit();
  },
  fixCloze(id) {
    const o = S.cloze[id]; if (!o) return;
    if (o.last === 0 && o.no > 0) { o.no--; o.ok++; }
    o.last = 1; save(); emit();
  },
  // 그림: { n, ok, miss: [[번호, 답]], t }
  fig(id) { return S.figs[id]; },
  setFig(id, res) { S.figs[id] = Object.assign({ t: Date.now() }, res); save(); emit(); },
  // 서술: 체크한 채점 포인트 번호
  essay(id) { return S.essays[id] || []; },
  setEssay(id, arr) { S.essays[id] = arr; save(); emit(); },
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

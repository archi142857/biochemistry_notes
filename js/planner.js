/* 내 계획: 기간과 범위를 정하면 날마다 할 조각을 만든다.
   설정은 이 브라우저에만(store prefs 'planCfg'). 시험 범위를 미리 나눠 두지 않고, 고른 절이 곧 범위다.
   cfg = { name, start, end, at, min, sel: ['19:s-19-4a', …], mocks } */
import { store } from './store.js';
import { CHAPTERS, CH, ESSAYS, FIGMETA } from './data.js';
import { hash } from './util.js';

/* ───────── 날짜 ───────── */
const pad = (n) => String(n).padStart(2, '0');
export const ymd = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
export const toDate = (d) => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd); };
export const addDays = (d, n) => { const x = toDate(d); x.setDate(x.getDate() + n); return ymd(x); };
export const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);
const isDay = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d);

/* ───────── 절과 범위 ───────── */
export const secKey = (n, anchor) => `${n}:${anchor}`;
export const ALL_SECS = CHAPTERS.flatMap((c) => c.sections.map((s, i) => ({ key: secKey(c.n, s.anchor), n: c.n, s, o: i })));
const SEC_BY = new Map(ALL_SECS.map((x) => [x.key, x]));
const ORDER = new Map(ALL_SECS.map((x, i) => [x.key, i]));
export const secByKey = (k) => SEC_BY.get(k);
/* 그림이 붙은 절 (그림 → 절 키들) */
const FIG_SEC = new Map();
ALL_SECS.forEach((x) => (x.s.figs || []).forEach((f) => { if (!FIG_SEC.has(f)) FIG_SEC.set(f, []); FIG_SEC.get(f).push(x.key); }));
/* 처음 고를 때 빼 두는 절: 수업 전이라 내용이 없는 곳 */
export const defaultSel = () => ALL_SECS.filter((x) => !x.s.after).map((x) => x.key);

/* 이름이 바뀐 절: 예전 계획에 남은 키를 새 키로 읽는다 */
const RENAMED = { '28:s-28-3': '28:s-28-3a' };
/* 계획을 만든 뒤 수업을 듣고 더하거나 채운 절은, 그 장을 고른 계획이면 범위에 넣는다.
   계획에 taught(만들 때 배운 절)가 없으면 v4.12까지 배운 절(28장은 아래 여섯 절)을 기준으로 본다 */
const OLD28 = new Set(['28:s-28-0', '28:s-28-1a', '28:s-28-1b', '28:s-28-1c', '28:s-28-2', '28:s-28-3a']);
const oldTaught = (k) => !k.startsWith('28:') || OLD28.has(k);
export const taughtKeys = () => ALL_SECS.filter((x) => !x.s.after).map((x) => x.key);

export function planCfg() {
  const c = store.pref('planCfg', null);
  if (!c || !isDay(c.start) || !isDay(c.end) || c.end < c.start || !Array.isArray(c.sel)) return null;
  const fix = (k) => RENAMED[k] || k;
  const sel = [...new Set(c.sel.map(fix))].filter((k) => SEC_BY.has(k));
  const was = Array.isArray(c.taught) ? new Set(c.taught.map(fix)) : null;
  const chs = new Set(sel.map((k) => SEC_BY.get(k).n));
  const has = new Set(sel);
  ALL_SECS.forEach((x) => { if (!x.s.after && chs.has(x.n) && !has.has(x.key) && !(was ? was.has(x.key) : oldTaught(x.key))) sel.push(x.key); });
  return sel.length ? { ...c, sel } : null;
}
export const hasPlan = () => !!planCfg();
const selSet = () => { const c = planCfg(); return c ? new Set(c.sel) : null; };

export function scopeSecs() { const s = selSet(); return s ? ALL_SECS.filter((x) => s.has(x.key)) : ALL_SECS; }
export function scopeChs() { return [...new Set(scopeSecs().map((x) => x.n))]; }
export const scopeLabel = () => (hasPlan() ? '내 범위' : '전 범위');
export function secIn(n, anchor) { const s = selSet(); return !s || s.has(secKey(n, anchor)); }
export function figIn(f) { const s = selSet(); if (!s) return true; const ks = FIG_SEC.get(f.id); return ks ? ks.some((k) => s.has(k)) : scopeChs().includes(f.ch); }
export function essayIn(e) { if (!hasPlan()) return true; if (e.fig && FIG_SEC.has(e.fig)) return figIn({ id: e.fig, ch: e.ch }); return scopeChs().includes(e.ch); }

/* 보기 고르기: 'all' 전체 · 'plan' 내 범위 · 장 번호 */
const pick = (sel, ch, inPlan) => sel === 'all' || sel == null ? true : sel === 'plan' ? inPlan() : String(ch) === String(sel);
export const selCard = (c, sel) => pick(sel, c.ch, () => secIn(c.ch, c.anchor));
export const selTable = (t, sel) => pick(sel, t.ch, () => secIn(t.ch, t.anchor));
export const selFig = (f, sel) => pick(sel, f.ch, () => figIn(f));
export const selEssay = (e, sel) => pick(sel, e.ch, () => essayIn(e));
export const selCh = (n, sel) => pick(sel, n, () => scopeChs().includes(n));

/* 범위를 짧게: '15–20, 24, 28장' */
export function chRanges(chs) {
  const ns = [...new Set(chs)].sort((a, b) => a - b);
  const out = []; let i = 0;
  while (i < ns.length) {
    let j = i;
    while (j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j++;
    out.push(j - i >= 2 ? `${ns[i]}–${ns[j]}` : ns.slice(i, j + 1).join(', '));
    i = j + 1;
  }
  return out.join(', ') + '장';
}

/* ───────── 계획 만들기 ───────── */
const weight = (s) => 1 + 0.3 * (s.cards || []).length + 0.7 * (s.figs || []).length + (s.table ? 0.5 : 0);
/* 순서를 지키며 k묶음으로 (모두 1개 이상), 가장 무거운 날이 가장 가볍게 */
function partition(W, k) {
  const n = W.length;
  if (n <= k) return W.map((_, i) => [i]);
  const pre = [0]; W.forEach((w) => pre.push(pre[pre.length - 1] + w));
  const best = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(Infinity));
  const cut = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(0));
  best[0][0] = 0;
  for (let j = 1; j <= k; j++) {
    for (let i = j; i <= n - (k - j); i++) {
      for (let m = j - 1; m < i; m++) {
        const v = Math.max(best[j - 1][m], pre[i] - pre[m]);
        if (v < best[j][i]) { best[j][i] = v; cut[j][i] = m; }
      }
    }
  }
  const groups = []; let i = n;
  for (let j = k; j >= 1; j--) { const m = cut[j][i]; groups.unshift(Array.from({ length: i - m }, (_, t) => m + t)); i = m; }
  return groups;
}
/* 하루 안에서: 같은 장끼리, 3절 · 무게 7까지 한 조각 */
function dayBlocks(list) {
  const out = []; let cur = null;
  for (const x of list) {
    const w = weight(x.s);
    if (!cur || cur.n !== x.n || cur.secs.length >= 3 || cur.w + w > 7) { cur = { n: x.n, secs: [], w: 0 }; out.push(cur); }
    cur.secs.push(x); cur.w += w;
  }
  return out.map((b) => {
    const top = b.secs.some((x) => x.s.cards.some((c) => c.st === 3));
    return { t: b.secs.map((x) => x.s.title).join(' · ') + (top ? ' ★★★' : ''), go: b.secs.map((x) => `ch${x.n}:${x.s.anchor}`), secs: b.secs.map((x) => x.key), figs: [...new Set(b.secs.flatMap((x) => x.s.figs || []))], es: [], ch: b.n };
  });
}

function build(c) {
  const days = [];
  for (let d = c.start; d <= c.end && days.length < 200; d = addDays(d, 1)) days.push(d);
  const secs = c.sel.map((k) => SEC_BY.get(k)).filter(Boolean).sort((a, b) => ORDER.get(a.key) - ORDER.get(b.key));
  const chs = [...new Set(secs.map((x) => x.n))];
  const inSel = new Set(secs.map((x) => x.key));
  const figOk = (f) => { const ks = FIG_SEC.get(f.id); return ks ? ks.some((k) => inSel.has(k)) : chs.includes(f.ch); };
  const esOk = (e) => (e.fig && FIG_SEC.has(e.fig) ? figOk({ id: e.fig, ch: e.ch }) : chs.includes(e.ch));
  const topFigs = FIGMETA.filter((f) => f.st === 3 && figOk(f)).map((f) => f.id);
  const topEs = ESSAYS.filter((e) => e.st === 3 && esOk(e)).map((e) => e.id);
  const E = days[days.length - 1];
  const exam = { d: E, at: c.at || '', ko: (c.name || '').trim() || '시험', min: +c.min || 0 };
  const map = new Map(days.map((d) => [d, { d, blocks: [], note: '' }]));
  const day = (d) => map.get(d);
  const pre = new Map(), post = new Map();
  const add = (m, d, b) => { if (!m.has(d)) m.set(d, []); m.get(d).push(b); };

  /* 정해진 날: 시험 날 · 전날 · 3일 전(미니 모의고사) */
  /* 모의고사: 전날 실전은 4일 이상, 3일 전 미니는 8일 이상일 때 */
  const useMocks = c.mocks !== false && days.length >= 4;
  const dPrev = days.length >= 2 ? days[days.length - 2] : null;
  const dMini = useMocks && days.length >= 8 ? days[days.length - 4] : null;
  const mocks = [];
  const fullN = Math.min(6, Math.max(3, chs.length * 2)), fullMin = exam.min || 75;
  if (dMini) {
    mocks.push({ d: dMini, ko: '미니 모의고사', n: 3, min: 45, note: '3문항 · 45분 · 손으로 쓰고 채점' });
    add(post, dMini, { kind: 'review', t: '숫자 한 장과 답안 규칙 다시 보기', go: ['numbers', 'rules'] });
    add(post, dMini, { kind: 'mock', mock: mocks.length - 1, t: '미니 모의고사: 3문항 · 45분 → 채점', go: ['exam'] });
    day(dMini).note = '모의고사';
  }
  if (dPrev) {
    if (useMocks) {
      mocks.push({ d: dPrev, ko: '실전 모의고사', n: fullN, min: fullMin, note: `${fullN}문항 · ${fullMin}분 · 채점 뒤 약점 정리` });
      add(post, dPrev, { kind: 'mock', mock: mocks.length - 1, t: `실전 모의고사: ${fullN}문항 · ${fullMin}분, 손으로`, go: ['exam'] });
      add(post, dPrev, { kind: 'review', t: '채점하고 약점 정리', go: ['review'] });
    } else add(post, dPrev, { kind: 'review', t: '약점 다시: 두 번 이상 막힌 것', go: ['review:weak'] });
    add(post, dPrev, { kind: 'eve', t: '시험 직전 한 장 만들기 (인쇄해 두기)', go: ['eve'] });
    day(dPrev).note = '시험 전날';
  }
  add(post, E, { kind: 'eve', t: '아침: 시험 직전 한 장 — 틀린 곳 → 숫자 → ★★★ 그림', go: ['eve'], figs: topFigs.slice(0, 5) });
  add(post, E, { kind: 'exam', t: [exam.at, exam.ko, exam.min ? `(${exam.min}분)` : ''].filter(Boolean).join(' '), go: [] });
  day(E).note = '시험 날';

  /* 나머지 날: 앞쪽은 새로 공부, 끝쪽은 처음부터 복습 */
  const fixed = new Set([E, dPrev, dMini].filter(Boolean));
  const free = days.filter((d) => !fixed.has(d));
  const nRev = free.length >= 10 ? Math.max(2, Math.round(free.length * 0.22)) : free.length >= 5 ? 1 : 0;
  let studyDays = free.slice(0, free.length - nRev);
  let revDays = free.slice(free.length - nRev);
  if (!studyDays.length) studyDays = [days[0]];
  if (secs.length < studyDays.length) { revDays = [...studyDays.slice(secs.length), ...revDays]; studyDays = studyDays.slice(0, secs.length); }

  const groups = partition(secs.map((x) => weight(x.s)), studyDays.length);
  const study = [];
  groups.forEach((g, i) => dayBlocks(g.map((j) => secs[j])).forEach((b) => { study.push(b); add(pre, studyDays[i], b); }));
  /* 서술: 그림이 같은 조각에, 아니면 그 장의 마지막 조각에 */
  ESSAYS.filter(esOk).forEach((e) => {
    const b = (e.fig && study.find((x) => x.figs.includes(e.fig))) || [...study].reverse().find((x) => x.ch === e.ch);
    if (b && !b.es.includes(e.id)) b.es.push(e.id);
  });

  /* 복습: 장마다 한 조각(처음부터) → 약점 · ★★★ 그림 · ★★★ 서술. 날이 남으면 한 번 더 */
  if (revDays.length) {
    /* 복습 날이 모자라면 장 몇 개를 한 조각으로 (하루 5조각 안팎) */
    const cap = Math.max(2, revDays.length * 5 - 3);
    const chGroups = chs.length <= cap ? chs.map((n) => [n])
      : partition(chs.map((n) => secs.filter((x) => x.n === n).length), cap).map((g) => g.map((i) => chs[i]));
    const round = (r) => chGroups.map((g) => ({
      kind: 'review',
      t: `${r > 1 ? `${r}회차 ` : ''}처음부터 복습: ${g.length > 1 ? chRanges(g) : `${g[0]}장 ${CH.get(g[0]).ko}`} — 빈칸과 카드`,
      go: g.map((n) => `ch${n}-cloze`), secs: secs.filter((x) => g.includes(x.n)).map((x) => x.key), ch: g[0], r,
    }));
    const tail = [
      { kind: 'review', t: '약점 다시: 두 번 이상 막힌 것', go: ['review:weak'] },
      { kind: 'review', t: '★★★ 그림 백지로 그려 보기', go: ['figs'], figs: topFigs },
      { kind: 'review', t: '★★★ 서술: 시간 재고 손으로', go: ['essays'], es: topEs.slice(0, 4) },
    ];
    let queue = [...round(1)];
    for (let r = 2; queue.length + tail.length < revDays.length * 2 && r <= 4; r++) queue.push(...round(r));
    const lastDay = revDays[revDays.length - 1];
    const body = revDays.length > 1 ? revDays.slice(0, -1) : revDays;
    let qi = 0;
    body.forEach((d, i) => { const take = Math.ceil((queue.length - qi) / (body.length - i)); for (let t = 0; t < take && qi < queue.length; t++) add(pre, d, queue[qi++]); });
    while (qi < queue.length) add(pre, lastDay, queue[qi++]);
    tail.forEach((b) => add(pre, lastDay, b));
  }

  days.forEach((d) => { day(d).blocks = [...(pre.get(d) || []), ...(post.get(d) || [])]; });
  const list = days.map((d) => day(d));
  list.forEach((x) => x.blocks.forEach((b) => { b.id = blockId(b, x.d); }));
  return { cfg: c, days: list, mocks, exam, chs, secs: secs.map((x) => x.key) };
}

/* 끝냄 표시 열쇠: 같은 절 · 같은 일이면 계획을 다시 만들어도 같은 열쇠 (모의고사 · 직전 · 시험은 날짜로) */
function blockId(b, d) {
  const fixedDay = ['mock', 'eve', 'exam'].includes(b.kind) || !(b.secs && b.secs.length);
  return 'b:' + hash([b.kind || 'study', (b.secs || []).join(','), (b.go || []).join(','), b.r || '', fixedDay ? d : ''].join('|'));
}

let memo = { key: '', plan: null };
export function plan() {
  const c = planCfg();
  if (!c) return null;
  const key = JSON.stringify(c);
  if (memo.key !== key) memo = { key, plan: build(c) };
  return memo.plan;
}
export const planDays = () => plan()?.days || [];
export const planMocks = () => plan()?.mocks || [];
export const planExam = () => plan()?.exam || null;

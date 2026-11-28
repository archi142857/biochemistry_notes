/* 공부 방식: 오늘 날짜와 계획, 숫자 · 이름 묶음, 10분 복습, 힌트, 약어, 약점, 범위 전체 점검 */
import { store } from './store.js';
import { CARDS, CARD, CH, TABLES, FIGMETA, NUMBERS, ESSAY } from './data.js';
import { ABBR } from './data/plan.js';
import { hash, seeded, shuffle, splitAns } from './util.js';
import { ymd, daysBetween, planDays, planExam, scopeChs, scopeSecs, secIn } from './planner.js';

export { ymd, daysBetween };

/* 오늘 (주소에 ?today=2026-12-01 을 붙이면 그 날로 미리 보기) */
export function todayStr() {
  const q = new URLSearchParams(location.search).get('today');
  return q && /^\d{4}-\d\d-\d\d$/.test(q) ? q : ymd(new Date());
}
/* 기록이 오늘 것인지 (기록 시각은 실제 시계) */
export const isToday = (t) => !!t && ymd(new Date(t)) === ymd(new Date());

const WD = ['일', '월', '화', '수', '목', '금', '토'];
const toD = (d) => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd); };
export function dayLabel(d, short = false) { const x = toD(d); return short ? `${x.getMonth() + 1}/${x.getDate()}` : `${x.getMonth() + 1}/${x.getDate()} (${WD[x.getDay()]})`; }
/* 시험 날까지 남은 날 (계획이 없으면 null) */
export const daysLeft = (from = todayStr()) => { const x = planExam(); return x ? daysBetween(from, x.d) : null; };
export const dLabel = (n) => (n == null ? 'Plan' : n > 0 ? `D-${n}` : n === 0 ? 'D-DAY' : '끝');

export const planDay = (d) => planDays().find((p) => p.d === d) || null;
export const clampDay = (d) => { const ds = planDays(); if (!ds.length) return null; return d < ds[0].d ? ds[0].d : d > ds[ds.length - 1].d ? ds[ds.length - 1].d : d; };
export const blockKey = (b) => b.id;
export const routineKey = (d, k) => `${d}#${k}`;
export const blockDone = (b) => store.planDone(b.id);
const checkable = (b) => !['class', 'exam'].includes(b.kind);

/* 조각의 주소 → 절 · 카드 */
function secOf(g) {
  const m = /^ch(\d+):(s-[\w-]+)$/.exec(g);
  if (!m) return null;
  const c = CH.get(+m[1]);
  return c ? c.sections.find((x) => x.anchor === m[2]) || null : null;
}
export function blockCards(b) {
  if (b.secs && b.secs.length) { const set = new Set(b.secs); return CARDS.filter((c) => set.has(`${c.ch}:${c.anchor}`)); }
  if (b.ch) return CARDS.filter((c) => c.ch === b.ch);
  const secs = (b.go || []).map(secOf).filter(Boolean);
  return secs.flatMap((s) => s.cards);
}
const GO_LABEL = { essays: '서술', figs: '그림', numbers: '숫자 한 장', rules: '답안 규칙', exam: '모의고사', eve: '시험 직전 한 장', review: '오답노트', 'review:weak': '두 번 이상 막힌 것', recall: '자기 전 리콜' };
export function goLinks(b) {
  return (b.go || []).map((g) => {
    const s = secOf(g);
    if (s) return { href: '#' + g, label: `${s.k} ${s.title}` };
    let m;
    if ((m = /^ch(\d+)-cloze$/.exec(g))) return { href: '#' + g, label: `${m[1]}장 빈칸` };
    if ((m = /^ch(\d+)$/.exec(g))) return { href: '#' + g, label: `${m[1]}장` };
    return { href: '#' + g, label: GO_LABEL[g] || g };
  });
}

/* 지난 날의 끝내지 못한 조각: 범위는 그대로, 문제 수만 줄여서 */
export function lagging(d) {
  const out = [];
  for (const day of planDays()) {
    if (day.d >= d) break;
    day.blocks.forEach((b, i) => {
      if (!checkable(b) || b.kind === 'mock' || b.kind === 'eve' || blockDone(b)) return;
      const top = blockCards(b).filter((c) => c.st === 3 && store.card(c.id) !== 'done');
      out.push({ d: day.d, i, b, top, es: (b.es || [])[0] });
    });
  }
  return out;
}
export function dayProgress(d) {
  const day = planDay(d);
  if (!day) return { done: 0, n: 0 };
  const list = day.blocks.filter(checkable);
  return { done: list.filter(blockDone).length, n: list.length };
}

/* 숫자 · 이름 짧은 문제 */
export const NUMS = NUMBERS.map((x) => ({ key: 'n' + hash(x[0] + '|' + x[1]), ch: x[0], q: x[1], a: x[2], unit: x[3] }));
const NUM_BY = new Map(NUMS.map((x) => [x.key, x]));
export const numByKey = (k) => NUM_BY.get(k);
let NAMES = null;
const isNumeric = (s) => /^[+−-]?[\d.,]+$/.test(String(s).trim());
export function nameItems() {
  if (NAMES) return NAMES;
  NAMES = [];
  for (const c of CARDS) {
    c.a.split('\n').forEach((line, li) => {
      let ti = -1;
      line.replace(/\[\[([^\]]+?)\]\]/g, (all, raw) => {
        ti++;
        const { show, alts } = splitAns(raw);
        if (isNumeric(show) || show.replace(/[^A-Za-z가-힣]/g, '').length < 3) return all;
        NAMES.push({ key: `${c.id}:${li}:${ti}`, card: c, line, ti, a: alts, ch: c.ch });
        return all;
      });
    });
  }
  return NAMES;
}
let NAME_BY = null;
export const nameByKey = (k) => { if (!NAME_BY) NAME_BY = new Map(nameItems().map((x) => [x.key, x])); return NAME_BY.get(k); };

/* 그날까지 계획에서 지나온 절 · 장. 아직 안 본 절의 숫자 · 이름은 매일 묶음에 내지 않는다.
   계획이 없거나 끝났으면 범위 전부 */
export function reached(d) {
  const ds = planDays();
  if (!ds.length || d > ds[ds.length - 1].d) return { secs: new Set(scopeSecs().map((x) => x.key)), chs: new Set(scopeChs()) };
  const secs = new Set(), chs = new Set();
  for (const day of ds) {
    if (day.d > d) break;
    day.blocks.forEach((b) => (b.secs || []).forEach((k) => { secs.add(k); chs.add(+k.split(':')[0]); }));
  }
  return { secs, chs };
}

/* 오늘의 8개: 틀린 것 → 헷갈린 것 → 안 푼 것 → 맞힌 것 (같은 날은 같은 묶음) */
export function dailySet(d, kind, n = 8) {
  const have = store.daily(d)?.[kind];
  if (have && have.length) return have;
  const { secs, chs } = reached(d);
  const tried = (x) => !!store.q(kind, x.key);
  const inScope = new Set(scopeChs());
  const all = kind === 'num' ? NUMS.filter((x) => inScope.has(x.ch)) : nameItems().filter((x) => secIn(x.ch, x.card.anchor));
  let pool = kind === 'num' ? all.filter((x) => chs.has(x.ch) || tried(x)) : all.filter((x) => secs.has(x.ch + ':' + x.card.anchor) || tried(x));
  if (!pool.length) pool = all;
  const pri = (x) => {
    const r = store.q(kind, x.key);
    if (r) return r.last === 0 ? 0 : r.last === 0.5 ? 1 : 5;
    if (kind === 'name') { const s = store.card(x.card.id); const cz = store.cloze(x.card.id); if (s === 'again' || s === 'half' || (cz && cz.last < 1)) return 2; return x.card.st === 3 ? 3 : 4; }
    return 3;
  };
  const picked = shuffle(pool, seeded(parseInt(hash(d + kind), 36))).sort((a, b) => pri(a) - pri(b)).slice(0, n).map((x) => x.key);
  store.setDaily(d, { [kind]: picked });
  return picked;
}

/* 하루 끝 10분 복습: 오늘 조각의 카드 + 오늘 만진 카드에서 10장 */
export function tenMinIds(d) {
  const pool = new Set();
  (planDay(d)?.blocks || []).forEach((b) => blockCards(b).forEach((c) => pool.add(c.id)));
  CARDS.forEach((c) => { if (isToday(store.cardT(c.id)) || isToday(store.cloze(c.id)?.t)) pool.add(c.id); });
  if (!pool.size) CARDS.filter((c) => secIn(c.ch, c.anchor) && c.st === 3).forEach((c) => pool.add(c.id));
  const rank = (c) => {
    const s = store.card(c.id), cz = store.cloze(c.id);
    if (s === 'again') return 0;
    if (s === 'half' || (cz && cz.last < 1)) return 1;
    if (s !== 'done') return c.st === 3 ? 2 : 3;
    return 4;
  };
  return shuffle([...pool].map((id) => CARD.get(id)), seeded(parseInt(hash(d + 'ten'), 36))).sort((a, b) => rank(a) - rank(b)).slice(0, 10).map((c) => c.id);
}

/* 틀린 것 · 헷갈린 것 (onlyToday: 오늘 기록만) */
export function todayMisses(onlyToday = true) {
  const when = (t) => !onlyToday || isToday(t);
  const cards = CARDS.filter((c) => ['again', 'half'].includes(store.card(c.id)) && when(store.cardT(c.id)));
  const cloze = CARDS.filter((c) => { const r = store.cloze(c.id); return r && r.last < 1 && when(r.t); });
  const tables = TABLES.filter((t) => { const r = store.cloze(t.id); return r && r.last < 1 && when(r.t); });
  const figs = FIGMETA.filter((f) => { const r = store.fig(f.id); return r && (r.miss?.length || r.half) && when(r.t); });
  const q = (kind) => Object.entries(store.qAll(kind)).filter(([, r]) => r.last < 1 && when(r.t)).map(([k, r]) => ({ key: k, r }));
  return { cards, cloze, tables, figs, num: q('num').filter((x) => numByKey(x.key)), name: q('name').filter((x) => nameByKey(x.key)) };
}

/* 두 번 이상 막힌 것 (처음에 틀리거나 힌트를 보고서야 맞힌 횟수) */
export function weakItems() {
  const bad = (r) => (r ? (r.no || 0) + (r.half || 0) : 0);
  const out = [];
  CARDS.forEach((c) => { const n = Math.max(bad(store.cloze(c.id)), store.cardBad(c.id)); if (n >= 2) out.push({ kind: 'card', id: c.id, card: c, n }); });
  TABLES.forEach((t) => { const n = bad(store.cloze(t.id)); if (n >= 2) out.push({ kind: 'table', id: t.id, table: t, n }); });
  FIGMETA.forEach((f) => { const r = store.fig(f.id); if (r && (r.bad || 0) >= 2) out.push({ kind: 'fig', id: f.id, fig: f, n: r.bad, r }); });
  Object.entries(store.qAll('num')).forEach(([k, r]) => { const x = numByKey(k); if (x && bad(r) >= 2) out.push({ kind: 'num', id: k, num: x, n: bad(r) }); });
  Object.entries(store.qAll('name')).forEach(([k, r]) => { const x = nameByKey(k); if (x && bad(r) >= 2) out.push({ kind: 'name', id: k, name: x, n: bad(r) }); });
  return out.sort((a, b) => b.n - a.n);
}

/* 범위 전체 점검: 절마다 카드 상태 (복습할 때 푼 것만 다시 보지 않고 꼭 알아야 할 것 전부) */
export function coverage(chs = scopeChs()) {
  return chs.map((n) => {
    const c = CH.get(n);
    const rows = c.sections.filter((s) => s.cards.length && secIn(n, s.anchor)).map((s) => {
      const cs = s.cards;
      const st = (v) => cs.filter((x) => store.card(x.id) === v).length;
      const seen = (x) => store.card(x.id) || store.cloze(x.id);
      return { s, n: cs.length, top: cs.filter((x) => x.st === 3).length, done: st('done'), half: st('half'), again: st('again'), none: cs.filter((x) => !seen(x)).length, top3: cs.filter((x) => x.st === 3 && store.card(x.id) !== 'done').length, left: cs.filter((x) => store.card(x.id) !== 'done').sort((x, y) => y.st - x.st).map((x) => x.id) };
    });
    return { c, rows };
  });
}

/* 힌트: 정답을 보여 주지 않고 한 번 더 쓰게 */
export function hintFor(ans) {
  const s = String(ans).trim();
  const compact = s.replace(/\s/g, '');
  if (/^[+−-]?\d+(\.\d+)?$/.test(compact)) {
    const neg = /^[−-]/.test(compact);
    const dec = (compact.split('.')[1] || '').length;
    const ints = compact.replace(/^[+−-]/, '').split('.')[0].length;
    return `숫자 · ${neg ? '음수' : '양수'} · ${dec ? `소수 ${dec}자리` : `${ints}자리`}`;
  }
  const words = s.split(/\s+/).map((w) => { const ch = [...w]; return ch.length <= 1 ? w : ch[0] + '…'; });
  return `${words.join(' ')} · ${[...compact].length}자`;
}

/* 약어: 글에 약어가 있는데 full name이 한 번도 없으면 알려 줌 */
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ABBR_RE = ABBR.map(([ab, full]) => [ab, full, new RegExp(`(^|[^A-Za-z0-9])${reEsc(ab)}(?![A-Za-z0-9])`)]);
export function abbrIssues(text) {
  const t = String(text || '');
  if (!t.trim()) return [];
  const low = t.toLowerCase().replace(/alpha-/g, 'α-');
  const seen = new Set(); const out = [];
  for (const [ab, full, re] of ABBR_RE) {
    if (re.test(t) && !low.includes(full.toLowerCase()) && !seen.has(full + ab)) { seen.add(full + ab); out.push([ab, full]); }
  }
  return out;
}

export const essayOf = (id) => ESSAY.get(id);

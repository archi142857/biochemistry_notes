/* 두 기기의 기록을 합친다. 항목마다 더 나중에 바꾼 쪽을 고른다(시각이 같으면 a = 이 기기).
   store.js가 남기는 시각을 쓴다: cardT · cloze.t · figs.t · qs.t, 지운 표시는 음수 시각(cardT · plan · stars),
   시각이 없는 칸은 mt['칸:열쇠']. 서버는 내용을 보지 않고 통째로 맡아 두기만 한다. */

const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const keysOf = (...xs) => [...new Set(xs.flatMap((x) => Object.keys(obj(x))))];
const abs = (t) => Math.abs(Number(t) || 0);

/* { 열쇠: { …, t } } : t가 큰 쪽 */
function byT(a, b) {
  const A = obj(a), B = obj(b), out = {};
  for (const k of keysOf(A, B)) {
    const x = A[k], y = B[k];
    out[k] = x && y ? ((Number(y.t) || 0) > (Number(x.t) || 0) ? y : x) : x || y;
  }
  return out;
}
/* { 열쇠: ±시각 } : 절댓값(바꾼 시각)이 큰 쪽, 음수는 지운 것 */
function bySigned(a, b) {
  const A = obj(a), B = obj(b), out = {};
  for (const k of keysOf(A, B)) {
    if (!(k in A)) out[k] = B[k];
    else if (!(k in B)) out[k] = A[k];
    else out[k] = abs(B[k]) > abs(A[k]) ? B[k] : A[k];
  }
  return out;
}
/* { 열쇠: 수 } : 큰 쪽 */
function byMax(a, b) {
  const A = obj(a), B = obj(b), out = {};
  for (const k of keysOf(A, B)) out[k] = Math.max(Number(A[k]) || 0, Number(B[k]) || 0);
  return out;
}

export function mergeState(a, b) {
  const A = obj(a), B = obj(b);
  const out = { ...B, ...A };

  /* 카드: cardT가 큰 쪽의 표시(음수 시각이면 지운 것) */
  const cardT = bySigned(A.cardT, B.cardT), cards = {};
  const aC = obj(A.cards), bC = obj(B.cards);
  for (const id of keysOf(aC, bC, cardT)) {
    const ta = abs(obj(A.cardT)[id]), tb = abs(obj(B.cardT)[id]);
    const v = tb > ta ? bC[id] : ta > tb ? aC[id] : aC[id] ?? bC[id];
    if (v !== undefined && !(cardT[id] < 0)) cards[id] = v;
  }
  out.cards = cards; out.cardT = cardT;
  out.cardBad = byMax(A.cardBad, B.cardBad);
  out.days = byMax(A.days, B.days);

  out.cloze = byT(A.cloze, B.cloze);
  out.figs = byT(A.figs, B.figs);
  const qs = {};
  for (const kind of keysOf(A.qs, B.qs)) qs[kind] = byT(obj(A.qs)[kind], obj(B.qs)[kind]);
  out.qs = qs;

  out.plan = bySigned(A.plan, B.plan);
  out.stars = bySigned(A.stars, B.stars);

  /* 시각이 없는 칸: mt가 큰 쪽(값이 없으면 지운 것) */
  const mt = byMax(A.mt, B.mt);
  for (const f of ['essays', 'esSet', 'drafts', 'memos', 'prefs']) {
    const fa = obj(A[f]), fb = obj(B[f]), o = {};
    const ks = new Set([...keysOf(fa, fb), ...Object.keys(mt).filter((k) => k.startsWith(f + ':')).map((k) => k.slice(f.length + 1))]);
    for (const k of ks) {
      const ta = Number(obj(A.mt)[f + ':' + k]) || 0, tb = Number(obj(B.mt)[f + ':' + k]) || 0;
      const v = tb > ta ? fb[k] : ta > tb ? fa[k] : (k in fa ? fa[k] : fb[k]);
      if (v !== undefined) o[k] = v;
    }
    out[f] = o;
  }
  out.mt = mt;

  /* 그날의 숫자 · 이름 묶음: 이 기기 것 먼저 */
  out.daily = { ...obj(B.daily), ...obj(A.daily) };
  /* 모의고사 기록: 시각으로 합치고 최근 12개 */
  const seen = new Set(), ex = [];
  for (const e of [...(Array.isArray(A.exams) ? A.exams : []), ...(Array.isArray(B.exams) ? B.exams : [])]) {
    if (!e || typeof e !== 'object' || seen.has(e.t)) continue;
    seen.add(e.t); ex.push(e);
  }
  out.exams = ex.sort((x, y) => (y.t || 0) - (x.t || 0)).slice(0, 12);
  return out;
}

/* 같은 내용인지 (열쇠 순서와 상관없이) */
export function sameState(a, b) {
  const norm = (x) => {
    if (Array.isArray(x)) return x.map(norm);
    if (x && typeof x === 'object') return Object.keys(x).sort().reduce((o, k) => { o[k] = norm(x[k]); return o; }, {});
    return x;
  };
  return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
}

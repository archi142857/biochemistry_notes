/* 20장 단계별 그림: 슬라이드 8의 그림을 따라 그리고, 단계마다 설명을 붙였다 */
import { def, measure, bendPts } from './core.js';

const lab = (g, x, y, s, o = {}) => g.T(x, y, s, { b: true, ...o });

/* 한 줄 반응. 각 항목의 자리 {x0, x1, cx}를 돌려준다 ('+'는 null) */
const seq = (g, y, parts, x0 = 48, o = {}) => {
  const wrap = (fn) => (o.cmp ? g.CMP(fn) : fn());
  let x = x0;
  const pos = [];
  for (const it of parts) {
    if (it === '+') { g.T(x + 9, y, '+', { b: true }); x += 22; pos.push(null); continue; }
    if (it.arrow !== undefined) {
      const L = it.len || 120;
      g.A(x + 4, y - 5, x + L - 6, y - 5);
      if (it.arrow) (it.blank ? g.L : g.T)(x + L / 2, y - 16, it.arrow, { s: 's', b: true, c: 'pen', alts: it.alts || [] });
      if (it.under) wrap(() => g.T(x + L / 2, y + 14, it.under, { s: 's', c: it.uc || 'mute', b: !!it.ub }));
      pos.push({ x0: x, x1: x + L, cx: x + L / 2 });
      x += L;
      continue;
    }
    const w = measure(it.t, 13, true);
    (it.blank ? g.L : g.T)(x + 6, y, it.t, { a: 's', b: true, c: it.col, alts: it.alts || [] });
    if (it.c) wrap(() => g.T(x + 6 + w / 2, y + 19, it.c, { s: 's', c: 'mute', mono: true }));
    pos.push({ x0: x + 6, x1: x + 6 + w, cx: x + 6 + w / 2 });
    x += w + 14;
  }
  pos.end = x;
  return pos;
};
/* 위 줄의 산물이 아래 줄의 반응물로: 점선 연결 */
const link = (g, xa, ya, xb, yb) => g.P(`M${xa.toFixed(1)} ${ya} C${xa.toFixed(1)} ${(ya + yb) / 2} ${xb.toFixed(1)} ${(ya + yb) / 2} ${xb.toFixed(1)} ${yb}`, { c: 's-mute s-dash', m: 'mute' });
/* 세로 화살표 옆으로 들어갔다 나오는 보조 반응 (슬라이드의 휘어진 화살표) */
const side = (g, x, y, inn, out, c = 'pen', o = {}) => {
  g.P(`M${x + 64} ${y + 20} Q${x + 6} ${y + 16} ${x + 6} ${y} Q${x + 6} ${y - 16} ${x + 64} ${y - 20}`, { c: c === 'ok' ? 's-ok' : 's-pen', m: c === 'ok' ? 'ok' : 'pen' });
  const t = () => { g.T(x + 72, y + 25, inn, { a: 's', s: 's', b: true, c }); g.T(x + 72, y - 15, out, { a: 's', s: 's', b: true, c: 'mute' }); };
  if (o.cmp) g.CMP(t); else t();
};
/* side의 곡선을 따라가는 길: 아래 반(들어옴)과 위 반(나감) */
const sidePts = (x, y) => [[[x + 64, y + 20], [x + 20, y + 13], [x + 6, y]], [[x + 20, y - 13], [x + 64, y - 20]]];

/* ───── 정확한 도형과 배우 (20.1f calvindetail, 20.3 ppp, pppmodes) ─────
   길: 선분 L, 2차 곡선 Q, 3차 곡선 C, 타원 호 E를 이어 SVG 길(d)과 촘촘한 점(pts)을 함께 만든다.
   배우에게는 그 점을 그대로 줘서 그린 선 위를 가게 한다 */
const f1 = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const rad = (d) => (d * Math.PI) / 180;
const path = (p) => {
  const pts = [p];
  let d = `M${f1(p)}`;
  const last = () => pts[pts.length - 1];
  const api = {
    L(q) { const a = last(), n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 5)); for (let i = 1; i <= n; i++) pts.push([a[0] + ((q[0] - a[0]) * i) / n, a[1] + ((q[1] - a[1]) * i) / n]); d += `L${f1(q)}`; return api; },
    C(c1, c2, q) {
      const a = last(), n = Math.max(3, Math.ceil((Math.hypot(c1[0] - a[0], c1[1] - a[1]) + Math.hypot(c2[0] - c1[0], c2[1] - c1[1]) + Math.hypot(q[0] - c2[0], q[1] - c2[1])) / 5));
      for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; pts.push([v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * q[0], v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * q[1]]); }
      d += `C${f1(c1)} ${f1(c2)} ${f1(q)}`; return api;
    },
    /* 2차 곡선은 같은 모양의 3차 곡선으로 */
    Q(c, q) { const a = last(); return api.C([a[0] + ((c[0] - a[0]) * 2) / 3, a[1] + ((c[1] - a[1]) * 2) / 3], [q[0] + ((c[0] - q[0]) * 2) / 3, q[1] + ((c[1] - q[1]) * 2) / 3], q); },
    E(e, a0, a1) {
      const n = Math.max(3, Math.ceil((rad(Math.abs(a1 - a0)) * Math.max(e[2], e[3])) / 5));
      for (let i = 1; i <= n; i++) { const t = rad(a0 + ((a1 - a0) * i) / n); pts.push([e[0] + e[2] * Math.cos(t), e[1] + e[3] * Math.sin(t)]); }
      d += `A${e[2]} ${e[3]} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${f1(last())}`; return api;
    },
    pts: () => pts, d: () => d, end: () => last(),
  };
  return api;
};
const lenOf = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
const near = (pts, p) => { let b = 0, bd = 1e9; pts.forEach((q, i) => { const dd = Math.hypot(q[0] - p[0], q[1] - p[1]); if (dd < bd) { bd = dd; b = i; } }); return b; };
const from = (pts, p, skip = 6) => pts.slice(Math.min(pts.length - 1, near(pts, p) + skip));   // p에서 가까운 점 조금 뒤부터
const stopAt = (pts, x) => { let b = 0; pts.forEach((q, i) => { if (Math.abs(q[0] - x) < Math.abs(pts[b][0] - x)) b = i; }); return pts.slice(0, b + 1); };   // 꼭짓점 앞 x에서 멈춘다
/* aldolase: 반응물 둘이 와서 한가운데에서 만나 산물로 */
const fork = (xl, xr, ys, m) => {
  const h = ys - m[1];
  return [path([xl, ys]).C([xl, ys - h * 0.55], [m[0], m[1] + h * 0.45], m), path([xr, ys]).C([xr, ys - h * 0.55], [m[0], m[1] + h * 0.45], m)];
};
/* transketolase, transaldolase: 반응물 쪽 두 팔(→ 꼭짓점)과 산물 쪽 두 화살표(꼭짓점 →)가 꼭짓점에서 맞닿는다.
   yb는 반응물 줄, yp는 산물 줄. 위로도 아래로도 쓴다 */
const bridge = (xl, xr, yb, ap, yp) => {
  const w = (ap[0] - xl) * 0.45;
  const L = path([xl, yb]).C([xl, yb - (yb - ap[1]) * 0.6], [ap[0] - w, ap[1]], ap);
  const Rr = path([xr, yb]).C([xr, yb - (yb - ap[1]) * 0.6], [ap[0] + w, ap[1]], ap);
  const UL = path(ap).C([ap[0] - w, ap[1]], [xl, yp + (ap[1] - yp) * 0.6], [xl, yp]);
  const UR = path(ap).C([ap[0] + w, ap[1]], [xr, yp + (ap[1] - yp) * 0.6], [xr, yp]);
  return { L, R: Rr, UL, UR, low: () => path([xl, yb]).C([xl, yb - (yb - ap[1]) * 0.6], [ap[0] - w, ap[1]], ap).C([ap[0] + w, ap[1]], [xr, yb - (yb - ap[1]) * 0.6], [xr, yb]) };
};
/* 그리기와 배우: 배우는 지금 자리를 기억하고, 움직임은 길이에 맞춘 시간(o.v 빠르기, 기본 V) 또는 o.d초 */
const stage = (g, V = 340) => {
  const draw = (pb, c = 'ink', mark = true) => g.P(pb.d(), mark ? { c: `s-${c}`, m: c } : { c: `s-${c}` });
  const actor = (kind, p, o) => { const h = g.ACT(kind, p[0], p[1], o); h.p = p; return h; };
  const mv = (h, pts, at, o = {}) => {
    const d = o.d ?? Math.max(o.min ?? 0.5, +(lenOf([h.p, ...pts]) / (o.v ?? V)).toFixed(2));
    h.go(pts, { at, d, curve: !!o.curve, lin: !!o.lin, as: o.as, out: o.out });
    h.p = pts[pts.length - 1];
    return +(at + d).toFixed(2);
  };
  return { draw, actor, mv };
};

/* ───────── 20.0 NADH vs NADPH, light · dark reaction ───────── */
def('nadph', 'NADH vs NADPH: 2′-phosphate 하나 차이', 940, 500, (g) => {
  const y = 150;
  const ring = (x, yy, n, a0, r, c) => { const p = Array.from({ length: n }, (_, i) => g.pt(x, yy, a0 + (i * 360) / n, r).map((v) => v.toFixed(1)).join(' ')); g.P(`M${p.join(' L')} Z`, { c }); };
  g.S(1, () => {
    ring(90, y, 6, 30, 28, 's-pen f-pen'); g.T(90, y + 5, 'N', { b: true, c: 'pen' }); g.L(90, y - 46, 'nicotinamide', { b: true, s: 's', c: 'pen', alts: ['nicotinamide ring'] });
    g.P(`M118 ${y} H152`, { c: 's-ink' }); ring(178, y, 5, -90, 26, 's-ink f-sheet'); g.T(178, y + 5, 'ribose', { s: 's' });
    g.P(`M204 ${y} H240`, { c: 's-ink' }); g.C(262, y, 20, { c: 's-ink f-lsoft' }); g.T(262, y + 5, 'P', { b: true });
    g.P(`M282 ${y} H302`, { c: 's-ink' }); g.C(324, y, 20, { c: 's-ink f-lsoft' }); g.T(324, y + 5, 'P', { b: true });
    g.P(`M344 ${y} H378`, { c: 's-ink' }); ring(404, y, 5, -90, 26, 's-ink f-sheet'); g.T(404, y + 5, 'ribose', { s: 's' });
    g.P(`M430 ${y} H464`, { c: 's-ink' }); ring(494, y, 6, 30, 28, 's-ink f-sheet'); ring(546, y, 6, 30, 28, 's-ink f-sheet'); g.L(520, y - 46, 'adenine', { b: true, s: 's' });
    g.T(90, y + 54, '전자(H⁻)를 받는 곳', { s: 's', c: 'pen', b: true }); lab(g, 330, 56, 'NAD⁺와 NADH의 기본 꼴', { s: 'l' }); g.N(1, 40, 70);
  }, { hl: [30, 36, 580, 194] });
  g.S(2, () => {
    g.P(`M404 ${y + 26} V${y + 62}`, { c: 's-red' }); g.C(404, y + 84, 22, { c: 's-red f-red' }); g.T(404, y + 89, 'P', { b: true, c: 'red' });
    g.L(436, y + 90, '2′-phosphate', { b: true, c: 'red', a: 's', alts: ["2'-phosphate", '2′ phosphate', 'phosphate'] }); g.T(436, y + 110, 'NADPH에만 있음 → 효소가 둘을 구별', { s: 's', a: 's' }); g.N(2, 360, y + 84);
  }, { hl: [340, y + 52, 330, 76] });
  const lane = (yy, a, mid, b, pen) => {
    g.R(30, yy - 26, 280, 52, { r: 14, c: 's-ink f-paper' }); g.T(170, yy + 5, a, { b: true, s: 's' });
    g.A(312, yy, 372, yy, { c: pen ? 's-pen' : 's-ink', m: pen ? 'pen' : 'ink' });
    g.C(416, yy, 40, { c: pen ? 's-pen f-pen' : 's-ink f-lsoft' }); g.T(416, yy + 6, mid, { b: true, s: 'l', c: pen ? 'pen' : '' });
    g.A(458, yy, 518, yy, { c: pen ? 's-pen' : 's-ink', m: pen ? 'pen' : 'ink' });
    g.R(520, yy - 26, 400, 52, { r: 14, c: 's-ink f-paper' }); g.T(720, yy + 5, b, { b: true, s: 's' });
  };
  g.S(3, () => { lane(330, 'citric acid cycle 등 (분해)', 'NADH', 'respiratory chain에서 산화 → ATP (에너지)'); g.N(3, 22, 296); }, { hl: [14, 290, 920, 80] });
  g.S(4, () => { lane(430, 'light reaction, pentose phosphate pathway', 'NADPH', '생합성의 환원제: Calvin cycle, fatty acid 합성', true); g.N(4, 22, 396); }, { hl: [14, 390, 920, 80] });
  g.S(5, () => {
    g.R(620, 60, 300, 150, { r: 16, c: 's-ink f-lsoft' });
    lab(g, 770, 90, 'light + dark reaction'); g.T(770, 116, 'light reaction: 빛 → ATP + NADPH', { s: 's' }); g.T(770, 140, 'dark reaction (Calvin cycle):', { s: 's' }); g.T(770, 162, 'ATP와 NADPH로 CO₂ → hexose', { s: 's', b: true }); g.T(770, 190, '→ 빛 에너지를 carbon fuel로', { s: 's', c: 'ok', b: true }); g.N(5, 900, 60);
  }, { hl: [610, 48, 320, 170] });
}, 'NADH와 NADPH는 2′ 자리의 phosphate 하나 차이지만 하는 일이 달라요. “NADH는 에너지, NADPH는 생합성.”', {
  src: '슬라이드 8 p.2',
  steps: [
    ['공통 뼈대', '[[nicotinamide]] – ribose – P – P – ribose – [[adenine]]. 전자(H⁻)를 받고 주는 곳은 nicotinamide예요.'],
    ['NADPH: 2′-phosphate', 'NADPH는 adenine 쪽 ribose의 **2′ 자리에 phosphate가 하나 더** 붙어 있어요([[2′-phosphate]]). 이 표지로 효소가 NADH와 NADPH를 구별해요. 슬라이드는 “2′-hydroxyl”이라고 썼지만, 답안에는 “2′ 위치에 phosphate 하나 더”로 써요.'],
    ['NADH = 에너지', 'NADH는 citric acid cycle 같은 분해 과정에서 생겨요. respiratory chain에서 산화되며 ATP를 만들어요.'],
    ['NADPH = 생합성', 'NADPH는 light reaction과 pentose phosphate pathway에서 생겨요. Calvin cycle이나 fatty acid 합성 같은 **생합성의 환원제**로 쓰여요.'],
    ['Light + dark reaction', 'light reaction이 빛으로 ATP와 NADPH를 만들어요. dark reaction(Calvin cycle)이 그 둘로 CO₂의 탄소를 hexose까지 환원해요. 그렇게 빛 에너지가 carbon fuel이 돼요.'],
  ],
});

/* ───────── 20.1a Calvin cycle 3단계 (Figure 20.1) ───────── */
def('calvin3', 'Calvin cycle 3단계 (Figure 20.1)', 960, 660, (g) => {
  const cx = 480, cy = 330, R = 215;
  const at = (a, r = R) => g.pt(cx, cy, a, r).map((v) => +v.toFixed(1));
  const node = (a, t) => g.CMP(() => { const [x, y] = at(a); g.C(x, y, 30, { c: 's-ink f-lime' }); g.T(x, y + 6, t, { disp: true, s: 'l' }); });
  g.C(cx, cy, R, { c: 's-mute s-thin s-dash f-none' });
  g.T(cx, cy - 6, 'Calvin cycle', { disp: true, s: 'xl' }); g.T(cx, cy + 20, 'chloroplast stroma', { s: 's', c: 'mute' });
  /* 배우: 회로를 도는 탄소 뼈대(C5에서 출발), C6가 쪼개질 때 생기는 둘째 C3, 그리고 들어오는 CO₂, ATP, NADPH.
     모양은 반응이 일어나는 자리에서 바뀐다: C5 + CO₂는 C5 자리에서 C6, C6는 3-phosphoglycerate 자리에 와서 C3 둘로 */
  const arcPts = (a0, a1) => { const out = []; for (let j = 1; j <= 10; j++) out.push(at(a0 + ((a1 - a0) * j) / 10)); return out; };
  const C = (t) => ({ t, c: 'lime', r: 24, big: true });
  const c = g.ACT(C('C5'), ...at(-62), { early: true });
  const c2 = g.ACT(C('C3'), ...at(4), { hide: true });
  const co2 = g.ACT('co2', 830, 150);
  const atp2 = [g.ACT('atp', 834, 392), g.ACT('atp', 834, 416)];
  const nadph = [g.ACT('nadph', 650, 612), g.ACT('nadph', 650, 636)];
  const atp7 = g.ACT('atp', 528, 44);
  g.S(1, () => { node(-62, 'C5'); g.L(586, 92, 'ribulose 1,5-bisphosphate', { b: true, alts: ['RuBP'] }); g.N(1, 700, 132); }, { hl: [488, 70, 196, 106], keep: true });
  g.S(2, () => {
    g.ARC(cx, cy, R, -51, -11);
    g.A(792, 160, 676, 214, { c: 's-ink' }); g.T(800, 158, 'CO₂', { a: 's', b: true, s: 'l' }); g.T(800, 178, '(C1)', { a: 's', s: 's', c: 'mute' });
    g.L(610, 250, 'rubisco', { b: true, c: 'pen', alts: ['ribulose 1,5-bisphosphate carboxylase/oxygenase'] });
    g.T(738, 236, 'STAGE 1', { a: 's', s: 's', b: true, c: 'mute' }); g.L(738, 256, 'fixation', { a: 's', b: true });
    g.T(738, 278, '불안정한 C6 → 곧 C3 × 2', { a: 's', s: 's', c: 'mute' });
    node(0, '2×C3'); g.L(735, 336, '3-phosphoglycerate', { a: 's', b: true }); g.N(2, 912, 214);
    /* CO₂가 C5 자리에서 붙어 C6. 불안정한 C6가 3-phosphoglycerate 자리까지 와서 C3 두 분자로 쪼개진다 */
    co2.go([[700, 196], at(-56)], { at: 0, d: 1.0, curve: true, out: true });
    c.as(C('C6'), { at: 1.0, pop: true });
    c.go(arcPts(-62, 4), { at: 1.5, d: 1.4 });
    c.as(C('C3'), { at: 2.95, pop: true }); c2.show({ at: 2.95 });
    c.go([at(-4)], { at: 3.05, d: 0.45 }); c2.go([at(12)], { at: 3.05, d: 0.45 });
  }, { hl: [580, 136, 352, 228], keep: true });
  g.S(3, () => {
    g.ARC(cx, cy, R, 11, 39);
    g.A(792, 404, 688, 419, { c: 's-pen', m: 'pen' }); g.T(800, 409, '2 ATP', { a: 's', b: true, c: 'pen' });
    g.T(802, 450, 'STAGE 2', { a: 's', s: 's', b: true, c: 'mute' }); g.L(802, 470, 'reduction', { a: 's', b: true });
    node(50, '2×C3'); g.L(656, 530, '1,3-bisphosphoglycerate', { a: 's', b: true, alts: ['1,3-BPG'] }); g.N(3, 912, 404);
    /* C3 둘이 ATP 하나씩을 받아(인산화) 1,3-bisphosphoglycerate로 */
    atp2.forEach((x, i) => x.go([[700, 418 + 10 * i]], { at: 0.2 * i, d: 0.9, out: true }));
    c.go(arcPts(-4, 44), { at: 0.9, d: 1.4 }); c2.go(arcPts(12, 60), { at: 1.0, d: 1.4 });
  }, { hl: [586, 380, 350, 164], keep: true });
  g.S(4, () => {
    g.ARC(cx, cy, R, 61, 94);
    g.A(602, 610, 536, 553, { c: 's-pen', m: 'pen' }); g.T(608, 624, '2 NADPH', { a: 's', b: true, c: 'pen' });
    node(105, '2×C3'); g.L(424, 597, 'glyceraldehyde 3-phosphate', { b: true, alts: ['GAP'] }); g.N(4, 700, 640);
    /* NADPH 둘로 환원돼 glyceraldehyde 3-phosphate로 */
    nadph.forEach((x, i) => x.go([[548, 566 + 10 * i]], { at: 0.2 * i, d: 0.9, out: true }));
    c.go(arcPts(44, 98), { at: 0.9, d: 1.4 }); c2.go(arcPts(60, 114), { at: 1.0, d: 1.4 });
  }, { hl: [322, 498, 504, 156], keep: true });
  g.S(5, () => {
    g.ARC(cx, cy, R, 116, 169);
    node(180, 'C6'); g.L(226, 336, 'fructose 6-phosphate', { a: 'e', b: true });
    g.A(250, 364, 200, 418, { c: 's-ok', m: 'ok' }); g.T(196, 436, 'hexose로 (일부)', { a: 'e', b: true, c: 'ok' }); g.T(196, 456, 'sucrose, starch', { a: 'e', s: 's', c: 'mute' }); g.N(5, 56, 296);
    /* C3 둘이 fructose 6-phosphate 자리에 함께 와서 C6 하나가 된다. hexose로 나가는 몫은 화살표로만(새 C6를 만들지 않는다) */
    c.go(arcPts(98, 172), { at: 0, d: 1.5 }); c2.go(arcPts(114, 188), { at: 0.05, d: 1.5 });
    c2.go([at(180)], { at: 1.6, d: 0.3, out: true }); c.go([at(180)], { at: 1.6, d: 0.3 });
    c.as(C('C6'), { at: 1.95, pop: true });
  }, { hl: [74, 292, 246, 180], keep: true });
  g.S(6, () => {
    g.ARC(cx, cy, R, 191, 232, { c: 's-ink s-dash' }); g.T(342, 252, '???', { b: true, s: 'l', c: 'red' });
    g.T(256, 180, 'STAGE 3', { a: 'e', s: 's', b: true, c: 'mute' }); g.L(256, 200, 'regeneration', { a: 'e', b: true });
    node(-118, 'C5'); g.L(376, 92, 'ribulose 5-phosphate', { b: true }); g.N(6, 140, 236);
    /* ???: C6와 C3로 C5를 다시 만든다(어떻게는 20.1e). C5 자리에 닿아서 C5가 된다 */
    c.go(arcPts(180, 242), { at: 0.2, d: 1.8 });
    c.as(C('C5'), { at: 2.05, pop: true });
  }, { hl: [140, 70, 320, 196], keep: true });
  g.S(7, () => {
    g.ARC(cx, cy, R, -107, -73);
    g.A(480, 64, 480, 106, { c: 's-pen', m: 'pen' }); g.T(480, 56, 'ATP', { b: true, c: 'pen' });
    g.T(cx, 384, 'CO₂ 1개당 ATP 3, NADPH 2', { s: 's', b: true, c: 'pen' }); g.N(7, 430, 52);
    /* ATP로 인산을 하나 더 → 처음의 ribulose 1,5-bisphosphate */
    atp7.go([[482, 108]], { at: 0, d: 0.8, out: true });
    c.go(arcPts(242, 298), { at: 0.6, d: 1.4 });
  }, { hl: [444, 34, 220, 96], keep: true });
  g.MARK(7, 376, 366, 208, 28);
  g.S(8, () => {
    g.R(30, 520, 270, 110, { r: 16, c: 's-ink f-paper' });
    lab(g, 165, 548, '이 그림만 그리면 부족'); g.T(165, 574, '??? = C6 + C3 → C5 (재생)', { s: 's', b: true, c: 'red' }); g.T(165, 598, '+ 2바퀴 계산 (hexose 1개)', { s: 's', b: true }); g.T(165, 618, '→ 20.1e, 20.1f', { s: 's', c: 'mute' }); g.N(8, 286, 534);
  }, { hl: [22, 512, 286, 126], keep: true });
}, 'Figure 20.1을 따라 그렸어요. 슬라이드의 ???(재생)를 채우는 것이 이 장의 핵심이에요.', {
  src: '슬라이드 8 p.3 · Figure 20.1',
  steps: [
    ['CO₂ acceptor: C5', '회로의 출발점은 [[ribulose 1,5-bisphosphate]](C5)예요. 여기에 CO₂가 붙어요.'],
    ['Stage 1: fixation', '[[rubisco]]가 CO₂(C1)를 C5에 붙여요. 생긴 C6는 불안정해서 곧 [[3-phosphoglycerate]] **두 분자**(2 × C3)로 쪼개져요. 두 C3는 같은 물질이에요.'],
    ['Stage 2: reduction (ATP)', '3-phosphoglycerate 2개가 **ATP 2개**로 인산화돼 [[1,3-bisphosphoglycerate]]가 돼요.'],
    ['Stage 2: reduction (NADPH)', '**NADPH 2개**로 환원돼 [[glyceraldehyde 3-phosphate]](2 × C3)가 돼요. light reaction의 ATP와 NADPH가 여기서 쓰여요.'],
    ['C3 → hexose', 'C3 둘이 모여 [[fructose 6-phosphate]](C6)가 돼요. 일부만 hexose(sucrose, starch)로 나가고, 나머지는 회로를 다시 돌리는 데 써요.'],
    ['Stage 3: regeneration (???)', '슬라이드의 **???** 자리예요. C6와 C3로 [[ribulose 5-phosphate]](C5)를 다시 만들어요. 탄소를 옮겨 붙이는 효소는 transketolase와 aldolase예요(20.1e). 한 바퀴만 보면 고정한 탄소 1개가 남고, 이것이 산물 몫이에요. 그래서 CO₂ 6개가 고정돼야 hexose 1개가 생겨요(20.1f).'],
    ['ATP → ribulose 1,5-bisphosphate', 'ribulose 5-phosphate에 **ATP**로 인산을 하나 더 붙이면 처음의 ribulose 1,5-bisphosphate. CO₂ 1개당 **ATP 3개와 NADPH 2개**가 들어요.'],
    ['답안에서는', '3단계 그림만 그리면 부족하다고 했어요. ???를 C6 + C3 → C5로 풀어 쓰고, hexose 1개 = 2바퀴 계산(20.1f)까지 붙이세요.'],
  ],
});

/* ───────── 20.1b Rubisco 메커니즘 (Figure 20.3) ───────── */
def('rubisco', 'Rubisco: CO₂를 붙이는 메커니즘 (Figure 20.3)', 1000, 540, (g) => {
  /* 배우: 탄소 뼈대 하나(ribulose 1,5-bisphosphate, C5)가 반응을 따라 이름을 바꿔 가고, CO₂와 H₂O가 들어와 붙는다.
     1단계(active site 칸)와 6단계(oxygenase 칸)는 따로 그린 칸이라 제 뼈대가 따로 있다. 칸을 건너가지 않는다 */
  const K = (t, c = 'lime') => ({ t, c, r: 20, big: true });
  const sk1 = g.ACT(K('C5'), 296, 314, { hide: true });
  const sk = g.ACT(K('C5'), 140, 54, { hide: true });
  const sk2 = g.ACT(K('C3'), 648, 270, { hide: true });
  const hp = g.ACT('h', 282, 112, { hide: true });
  const co2 = g.ACT('co2', 504, 136);
  const w = g.ACT('w', 790, 164);
  const ox = g.ACT(K('C5', 'red'), 82, 428, { hide: true });
  const o2 = g.ACT('o2', 152, 428, { hide: true });
  const oxA = g.ACT(K('C3'), 318, 428, { hide: true });
  g.S(1, () => {
    g.R(30, 150, 480, 200, { r: 16, c: 's-ink f-paper' }); lab(g, 270, 176, 'rubisco active site');
    const mx = 180, my = 250;
    [[mx, my - 62, 'Glu'], [mx - 96, my - 30, 'Asp'], [mx + 92, my - 40, 'H₂O']].forEach(([x, y, t]) => { g.P(`M${mx} ${my} L${x} ${y + 8}`, { c: 's-ink s-thin' }); g.T(x, y + 4, t, { s: 's', b: true }); });
    g.P(`M${mx} ${my} L${mx - 64} ${my + 46}`, { c: 's-ink s-thin' }); g.P(`M${mx} ${my} L${mx + 112} ${my + 30}`, { c: 's-ink s-thin' });
    g.C(mx, my, 26, { c: 's-ink f-lsoft' }); g.L(mx, my + 5, 'Mg²⁺', { b: true, alts: ['Mg2+', 'Mg'] });
    g.L(mx - 70, my + 66, 'carbamate', { b: true }); g.T(mx - 70, my + 86, 'Lys + CO₂ → Lys–NH–COO⁻', { s: 's', c: 'mute' });
    g.T(mx + 118, my + 36, 'ribulose 1,5-bisphosphate', { a: 's', s: 's', b: true }); g.T(mx + 118, my + 54, '(C2와 C3의 O가 Mg²⁺에)', { a: 's', s: 's', c: 'mute' });
    g.N(1, 48, 168);
    /* ribulose 1,5-bisphosphate가 active site의 Mg²⁺에 붙는다 */
    sk1.show({ at: 0.2 }); sk1.go([[232, 278]], { at: 0.5, d: 0.9 });
    g.POP('ex', 180, 250, { at: 1.4, hold: 1.0, pulse: true });
  }, { hl: [24, 144, 492, 212], keep: true });
  g.S(2, () => {
    g.L(140, 96, 'ribulose 1,5-bisphosphate', { b: true, alts: ['RuBP'] }); g.T(140, 116, '(C5)', { s: 's', c: 'mute' });
    g.A(238, 92, 326, 92); g.T(282, 80, '− H⁺', { s: 's', b: true });
    g.L(388, 96, 'enediolate', { b: true }); g.T(388, 116, '중간체', { s: 's', c: 'mute' }); g.N(2, 28, 92);
    /* H⁺가 하나 떨어지며 enediolate로 */
    sk.show({ at: 0.1 }); sk.go([[388, 54]], { at: 1.2, d: 1.0 });
    hp.show({ at: 1.5 }); hp.go([[282, 140]], { at: 1.6, d: 0.6, out: true });
  }, { hl: [44, 64, 390, 66], keep: true });
  g.S(3, () => {
    g.A(436, 92, 572, 92, { c: 's-pen', m: 'pen' }); g.T(504, 80, '+ CO₂ (C2에)', { s: 's', b: true, c: 'pen' });
    g.L(722, 88, '2-carboxy-3-keto-\narabinitol 1,5-bisphosphate', { b: true, alts: ['2-carboxy-3-ketoarabinitol 1,5-bisphosphate'] }); g.T(722, 122, '(C6, 불안정)', { s: 's', c: 'mute' }); g.N(3, 842, 80);
    /* CO₂가 C2에 붙어 C6 */
    co2.go([[420, 64]], { at: 0, d: 0.8, out: true });
    sk.go([[612, 66]], { at: 0.85, d: 1.2, as: K('C6') });
  }, { hl: [432, 56, 428, 80], keep: true });
  g.S(4, () => {
    g.A(722, 134, 722, 190); g.T(734, 166, '+ H₂O', { a: 's', s: 's', b: true });
    g.L(722, 214, 'hydrated intermediate', { b: true }); g.N(4, 620, 164);
    /* H₂O가 붙는다 */
    sk.go([[624, 208]], { at: 0, d: 1.0 });
    w.go([[644, 196]], { at: 0.6, d: 0.8, out: true });
  }, { hl: [636, 130, 176, 100], keep: true });
  g.S(5, () => {
    g.A(722, 226, 722, 280); g.T(734, 256, 'C2–C3 사이가 끊어짐', { a: 's', s: 's' });
    g.L(696, 304, '3-phosphoglycerate', { b: true }); g.T(770, 304, '× 2', { a: 's', b: true }); g.T(722, 326, '(같은 물질 두 분자)', { s: 's', c: 'mute' });
    g.R(840, 144, 146, 92, { r: 14, c: 's-ink f-lsoft' }); g.T(913, 170, 'ΔG°′', { b: true }); g.L(913, 196, '−51.9 kJ/mol', { b: true, alts: ['-51.9', '−51.9'] }); g.T(913, 220, '크게 내리막', { s: 's', c: 'mute' });
    g.N(5, 604, 304);
    /* C6 그대로 내려와서, 그 자리에서 C2–C3 사이가 끊어져 3-phosphoglycerate 두 분자 */
    sk.go([[648, 270]], { at: 0, d: 0.8 });
    sk.as(K('C3'), { at: 0.9, pop: true }); sk2.show({ at: 0.9 });
    sk.go([[624, 270]], { at: 1.0, d: 0.5 }); sk2.go([[672, 270]], { at: 1.0, d: 0.5 });
  }, { hl: [592, 136, 400, 202], keep: true });
  g.S(6, () => {
    g.R(30, 384, 940, 132, { r: 16, c: 's-red f-red', dd: false });
    g.T(50, 404, 'oxygenase (catalytic imperfection): Mg²⁺가 가끔 CO₂ 대신 O₂와 반응', { a: 's', b: true, c: 'red' });
    seq(g, 458, [{ t: 'enediolate' }, '+', { t: 'O₂', col: 'red' }, { arrow: '', len: 56 }, { t: 'hydroperoxide intermediate', blank: true }, { arrow: '+ H₂O', len: 80 }, { t: '3-phosphoglycerate' }, '+', { t: 'phosphoglycolate', c: 'C2', blank: true, col: 'red' }], 44);
    g.T(50, 500, '→ phosphoglycolate는 photorespiration으로 (20.1c)', { a: 's', s: 's', c: 'mute' }); g.N(6, 948, 410);
    /* 가끔은 CO₂ 대신 O₂가 붙어 3-phosphoglycerate(C3)와 phosphoglycolate(C2) */
    ox.show({ at: 0 }); o2.show({ at: 0.2 }); o2.go([[100, 428]], { at: 0.6, d: 0.7, out: true });
    ox.go([[318, 424]], { at: 1.4, d: 1.0 }); ox.go([[746, 424]], { at: 2.6, d: 1.2, as: K('C2', 'red') });
    oxA.show({ at: 2.6 }); oxA.go([[584, 424]], { at: 2.65, d: 1.0 });
  }, { hl: [22, 376, 956, 148], keep: true });
}, '반응성이 없는 CO₂를 붙일 수 있는 것은 active site의 Mg²⁺와 carbamate 덕분이에요. 반응은 크게 내리막(exergonic)이에요.', {
  src: '슬라이드 8 p.3–4 · Figure 20.3',
  steps: [
    ['Active site: Mg²⁺ + carbamate', 'rubisco가 일하려면 active site에 [[Mg²⁺]]와 [[carbamate]]가 있어야 해요. carbamate는 Lys에 CO₂가 붙은 것이에요. carbamate, Asp, Glu가 Mg²⁺를 붙잡고, ribulose 1,5-bisphosphate가 그 Mg²⁺에 붙어요.'],
    ['H⁺ 하나 빠짐 → enediolate', 'ribulose 1,5-bisphosphate에서 H⁺ 하나가 빠져 [[enediolate]] 중간체가 돼요.'],
    ['CO₂가 C2에', 'CO₂가 **C2**에 붙어 [[2-carboxy-3-keto-arabinitol 1,5-bisphosphate]](C6)가 돼요. 불안정해요.'],
    ['+ H₂O', '물이 더해져 [[hydrated intermediate]]가 돼요.'],
    ['둘로 끊어짐 → 3-phosphoglycerate × 2', 'C2–C3 사이가 끊어져 [[3-phosphoglycerate]] **두 분자**. ΔG°′ = **−51.9 kJ/mol**로 크게 내리막이에요.'],
    ['Oxygenase: CO₂ 대신 O₂', '가끔 O₂가 대신 붙어요(catalytic imperfection). 그러면 [[hydroperoxide intermediate]]를 거쳐 3-phosphoglycerate 하나와 [[phosphoglycolate]](C2) 하나가 생겨요. 이 C2가 photorespiration으로 가요.'],
  ],
});

/* ───────── 20.1c Photorespiration (Figure 20.6) ───────── */
def('photoresp', 'Photorespiration: oxygenase에서 serine과 glutamine까지 (Figure 20.6)', 1060, 690, (g) => {
  g.R(30, 40, 1000, 260, { r: 18, c: 's-ink f-lsoft' }); g.T(50, 64, 'CHLOROPLAST', { a: 's', b: true, c: 'mute' });
  g.R(30, 324, 560, 276, { r: 18, c: 's-ink f-paper' }); g.T(50, 348, 'PEROXISOME', { a: 's', b: true, c: 'mute' });
  g.R(614, 324, 416, 276, { r: 18, c: 's-ink f-paper' }); g.T(634, 348, 'MITOCHONDRION', { a: 's', b: true, c: 'mute' });
  const X = 330;
  /* 배우: 탄소 뼈대(C5 → C2 → … → serine), Calvin cycle로 돌아가는 C3, 들어오는 O₂, H₂O, NH₃, ATP와 나오는 Pᵢ, H₂O₂, CO₂, NH₄⁺, glutamate.
     첫 RuBP가 1~4단계에서 glycine까지 가고, 5단계에서 두 번째 RuBP가 같은 길을 처음부터 다시 거쳐 두 번째 glycine이 된다.
     두 번째 길의 배우(이름 끝 2)는 5단계에서 처음 쓰여서 그때 제자리에 나타난다. 두 번째 RuBP는 첫 C3가 떠난 자리와 겹쳐서 5단계 시작에 직접 보인다 */
  const K = (t, c = 'lime') => ({ t, c, r: 17, big: true });
  const sk = g.ACT(K('C5'), X, 120), sk2 = g.ACT(K('C5'), X, 120, { hide: true });
  const c3 = g.ACT(K('C3'), X, 132, { hide: true }), c3b = g.ACT(K('C3'), X, 132, { hide: true });
  const o2a = g.ACT('o2', 444, 112), o2b = g.ACT('o2', X - 92, 420), o2c = g.ACT('o2', 444, 112), o2d = g.ACT('o2', X - 92, 420);
  const w = g.ACT('w', X + 76, 236), w2 = g.ACT('w', X + 76, 236);
  const pi = g.ACT('pi', X, 262, { hide: true }), pi2 = g.ACT('pi', X, 262, { hide: true });
  const h2o2 = g.ACT({ t: 'H₂O₂', c: 'red', pill: true }, X, 450, { hide: true }), h2o2b = g.ACT({ t: 'H₂O₂', c: 'red', pill: true }, X, 450, { hide: true });
  const nh3 = g.ACT({ t: 'NH₃', c: 'pen' }, 520, 540), nh3b = g.ACT({ t: 'NH₃', c: 'pen' }, 520, 540);
  const co2 = g.ACT('co2', 830, 488, { hide: true });
  const nh4 = g.ACT({ t: 'NH₄⁺', c: 'red', pill: true }, 806, 504, { hide: true });
  const glu = g.ACT({ t: 'Glu', c: 'ok' }, 836, 236);
  const atp = g.ACT('atp', 964, 181);
  g.S(1, () => {
    g.L(X, 96, 'ribulose 1,5-bisphosphate', { b: true });
    g.A(X, 108, X, 176, { c: 's-red', m: 'red' });
    g.A(412, 118, X + 8, 134, { c: 's-red', m: 'red' }); g.L(418, 122, 'O₂', { a: 's', b: true, c: 'red', alts: ['O2'] }); g.T(418, 142, 'rubisco (oxygenase)', { a: 's', s: 's', c: 'mute' });
    g.A(X - 8, 142, 236, 142); g.T(228, 147, '3-phosphoglycerate', { a: 'e', b: true });
    g.P('M110 128 V92 H232', { c: 's-ink', m: 'ink' }); g.T(170, 84, 'Calvin cycle로', { s: 's', c: 'mute' });
    g.L(X, 198, 'phosphoglycolate', { b: true }); g.T(X + 66, 198, '(C2)', { a: 's', s: 's', c: 'mute' }); g.N(1, 62, 116);
    /* rubisco가 CO₂ 대신 O₂를 붙인다 → C3(Calvin cycle로)와 C2(phosphoglycolate) */
    o2a.go([[X + 12, 132]], { at: 0.2, d: 0.9, out: true });
    c3.show({ at: 1.2 }); c3.go([[252, 142], [252, 112], [150, 112]], { at: 1.3, d: 1.6, curve: true });
    sk.go([[X, 164]], { at: 1.3, d: 0.9, as: K('C2') });
  }, { hl: [84, 66, 470, 148], keep: true });
  g.S(2, () => {
    g.A(X, 212, X, 372); g.T(X + 12, 250, '+ H₂O', { a: 's', s: 's' }); g.T(X + 12, 270, '− Pᵢ', { a: 's', s: 's' });
    g.L(X, 392, 'glycolate', { b: true }); g.N(2, 296, 256);
    /* peroxisome으로: H₂O가 들어오고 Pᵢ가 떨어져 glycolate */
    sk.go([[X - 6, 262]], { at: 0, d: 0.9 });
    w.go([[X + 8, 260]], { at: 0.6, d: 0.6, out: true });
    pi.show({ at: 1.2 }); pi.go([[X + 70, 280]], { at: 1.25, d: 0.6, out: true });
    sk.go([[X, 358]], { at: 1.3, d: 0.9 });
  }, { hl: [272, 212, 196, 196], keep: true });
  g.S(3, () => {
    g.A(X, 404, X, 474); g.T(X - 12, 432, '+ O₂', { a: 'e', s: 's' }); g.T(X - 12, 452, '→ H₂O₂', { a: 'e', s: 's' });
    g.L(X, 496, 'glyoxylate', { b: true }); g.N(3, 226, 470);
    /* O₂가 쓰여 H₂O₂가 나오고 glyoxylate */
    o2b.go([[X, 436]], { at: 0.1, d: 0.7, out: true });
    sk.go([[X + 6, 436]], { at: 0.2, d: 0.6 });
    h2o2.show({ at: 0.9 }); h2o2.go([[254, 448]], { at: 0.95, d: 0.6, out: true });
    sk.go([[X + 6, 462]], { at: 1.0, d: 0.5 });
  }, { hl: [210, 402, 232, 112], keep: true });
  g.S(4, () => {
    g.A(X + 44, 492, 682, 492); g.T(520, 480, '+ 아미노기 (NH₃)', { s: 's', b: true });
    g.L(700, 497, 'glycine', { a: 's', b: true }); g.N(4, 520, 518);
    /* 아미노기를 받아 glycine, mitochondrion으로 */
    nh3.go([[470, 494]], { at: 0, d: 0.8, out: true });
    sk.go([[470, 474], [652, 474]], { at: 0.6, d: 1.3 });
  }, { hl: [362, 460, 420, 54], keep: true });
  g.S(5, () => {
    g.T(694, 497, '2', { a: 'e', b: true }); g.N(5, 480, 90);
    sk2.show({ at: 0 });
    /* 두 번째 RuBP가 같은 길을 처음부터: oxygenase(O₂), H₂O와 Pᵢ, O₂와 H₂O₂, 아미노기를 차례로 거쳐 두 번째 glycine이 첫 glycine 옆에 온다 */
    o2c.go([[X + 12, 132]], { at: 0.2, d: 0.8, out: true });
    c3b.show({ at: 1.0 }); c3b.go([[252, 142], [252, 112], [188, 112]], { at: 1.1, d: 1.2, curve: true });
    sk2.go([[X, 164]], { at: 1.1, d: 0.6, as: K('C2') });
    sk2.go([[X - 6, 262]], { at: 1.9, d: 0.7 });
    w2.go([[X + 8, 260]], { at: 2.2, d: 0.5, out: true });
    pi2.show({ at: 2.7 }); pi2.go([[X + 70, 280]], { at: 2.75, d: 0.5, out: true });
    sk2.go([[X, 358]], { at: 2.8, d: 0.7 });
    o2d.go([[X, 436]], { at: 3.3, d: 0.6, out: true });
    sk2.go([[X + 6, 436]], { at: 3.6, d: 0.4 });
    h2o2b.show({ at: 4.0 }); h2o2b.go([[254, 448]], { at: 4.05, d: 0.5, out: true });
    sk2.go([[X + 6, 462]], { at: 4.1, d: 0.3 });
    nh3b.go([[470, 494]], { at: 4.3, d: 0.6, out: true });
    sk2.go([[400, 470], [470, 510], [652, 510]], { at: 4.5, d: 1.2 });
  }, { hl: [240, 66, 546, 476], keep: true });
  g.S(6, () => {
    g.A(766, 492, 896, 492); g.A(826, 488, 856, 456, { c: 's-ink' }); g.T(862, 452, 'CO₂', { a: 's', s: 's', b: true });
    g.L(940, 497, 'serine', { b: true }); g.T(826, 534, 'glycine 2 → serine + CO₂ + NH₄⁺', { s: 's', c: 'mute' }); g.N(6, 990, 560);
    /* glycine 2개(C2 + C2)가 반응 자리에 함께 와서 serine(C3) + CO₂ + NH₄⁺: 고정한 탄소 하나를 CO₂로 잃는다 */
    sk.go([[826, 476]], { at: 0, d: 1.0 }); sk2.go([[826, 500]], { at: 0.05, d: 1.0 });
    sk2.hide({ at: 1.15 }); sk.as(K('C3'), { at: 1.15, pop: true });
    co2.show({ at: 1.2 }); co2.go([[900, 448]], { at: 1.25, d: 0.7, out: true });
    nh4.show({ at: 1.3 });
    sk.go([[940, 462]], { at: 1.4, d: 0.8 });
  }, { hl: [680, 438, 340, 112], keep: true });
  g.S(7, () => {
    g.P('M800 478 V202 Q800 178 862 178', { c: 's-red', m: 'red' }); g.T(812, 400, 'NH₄⁺', { a: 's', b: true, c: 'red' });
    g.L(880, 258, 'glutamate', { b: true }); g.A(880, 242, 880, 114); g.L(880, 98, 'glutamine', { b: true });
    side(g, 880, 160, 'ATP', 'ADP', 'ok', { cmp: true }); g.T(866, 138, 'glutamine synthetase', { a: 'e', s: 's', c: 'mute' }); g.N(7, 776, 440);
    /* NH₄⁺는 chloroplast로 돌아가 ATP를 써서 glutamate → glutamine */
    nh4.go([[800, 300], [800, 206], [830, 182]], { at: 0, d: 1.4, curve: true });
    glu.go([[860, 196]], { at: 0.3, d: 0.8 });
    const [lo, hi] = sidePts(880, 160);
    atp.go(lo, { at: 1.0, d: 0.7, curve: true }); atp.go([...hi, [964, 142]], { at: 1.75, d: 0.7, curve: true, as: 'adp', out: true });
    nh4.hide({ at: 1.5 });
    glu.as({ t: 'Gln', c: 'ok' }, { at: 1.8, pop: true }); glu.go([[830, 98]], { at: 1.9, d: 0.9 });
  }, { hl: [750, 70, 274, 406], keep: true });
  g.S(8, () => {
    g.R(30, 616, 1000, 64, { r: 14, c: 's-ink f-sheet' });
    g.T(530, 640, '정상 경로가 아니라 rubisco가 O₂를 잘못 붙여 생긴 일 (catalytic imperfection), 고정한 탄소 일부를 CO₂로 잃음', { s: 's', b: true });
    g.T(530, 662, 'chloroplast에서 일부 아미노산(glycine, serine, glutamine)이 만들어짐 → 24장과 연결, 동물세포에는 없음', { s: 's', c: 'pen', b: true }); g.N(8, 1000, 648);
  }, { hl: [22, 608, 1016, 80], keep: true });
}, 'Figure 20.6을 따라 세 구획(chloroplast, peroxisome, mitochondrion)으로 그렸어요. 20장(Calvin cycle)과 24장(아미노산 생합성)을 잇는 문제로 예고된 경로예요.', {
  src: '슬라이드 8 p.4 · Figure 20.6',
  steps: [
    ['Rubisco + O₂', 'chloroplast에서 rubisco가 CO₂ 대신 **O₂**를 붙이면 ribulose 1,5-bisphosphate에서 3-phosphoglycerate와 [[phosphoglycolate]](C2)가 생겨요. 3-phosphoglycerate는 Calvin cycle로 가요.'],
    ['→ Glycolate', 'phosphoglycolate에 H₂O가 들어오고 Pᵢ가 떨어지면 [[glycolate]]가 돼요. glycolate는 peroxisome으로 가요.'],
    ['Peroxisome: → glyoxylate', 'glycolate가 O₂로 산화돼 [[glyoxylate]]가 되고 H₂O₂가 나와요.'],
    ['+ 아미노기 → glycine', 'glyoxylate에 아미노기(NH₃)가 붙어 [[glycine]]이 돼요. glycine은 mitochondrion으로 가요.'],
    ['한 번 더: 두 번째 glycine', 'serine 하나를 만들려면 glycine이 2개 필요해요. 그래서 RuBP 하나가 더 같은 길을 처음부터 거쳐요. rubisco의 oxygenase 반응이 한 번 더 일어나고, phosphoglycolate, glycolate, glyoxylate를 지나 두 번째 glycine이 돼요.'],
    ['Mitochondrion: 2 glycine → serine', 'glycine 2개(C2 + C2)에서 [[serine]](C3) 하나와 **CO₂**, **NH₄⁺**가 나와요. 여기서 고정했던 탄소 일부를 CO₂로 잃어요.'],
    ['NH₄⁺ → glutamine', 'NH₄⁺는 chloroplast로 돌아와 [[glutamate]] + NH₄⁺ + ATP → [[glutamine]] 반응에 쓰여요. 효소는 [[glutamine synthetase]]예요(24장).'],
    ['정리: 왜 시험에 나오나', '정상 경로가 아니라 O₂가 잘못 들어가 생긴 일이지만, 이 길로 **chloroplast에서 일부 아미노산이 만들어져요**. Calvin cycle(20장)과 아미노산 생합성(24장)을 이어서 써야 해요. 동물세포에는 없어요.'],
  ],
});

/* ───────── 20.1d Hexose monophosphate pool (Figure 20.8) ───────── */
def('hexpool', 'Hexose 만들기: hexose monophosphate pool (Figure 20.8)', 960, 660, (g) => {
  const X = 220;
  /* 배우: 아래에서 올라가는 C3 두 개(이름표 바로 위에 선다), 들어오는 ATP와 NADPH, 나오는 ADP, NADP⁺, Pᵢ */
  const K = (t) => ({ t, c: 'lime', r: 15, big: true });
  const c1 = g.ACT(K('C3'), X - 15, 588, { early: true }), c2 = g.ACT(K('C3'), X + 15, 588, { early: true });
  const atp = [g.ACT('atp', X + 88, 584), g.ACT('atp', X + 126, 584)];
  const nadph = [g.ACT('nadph', X + 96, 488), g.ACT('nadph', X + 146, 488)];
  const pi = g.ACT('pi', X + 8, 282, { hide: true });
  const node = (y, n, t, alts) => { g.T(X - 120, y + 5, n, { b: true, s: 'l', a: 'e' }); g.L(X, y + 5, t, { b: true, alts: alts || [] }); };
  g.S(1, () => { node(610, '2', '3-phosphoglycerate'); g.T(X, 636, '(fixation에서 온 C3)', { s: 's', c: 'mute' }); g.N(1, 40, 610); }, { hl: [30, 582, 380, 68], keep: true });
  g.S(2, () => {
    g.A(X, 592, X, 532); side(g, X, 562, 'ATP', 'ADP', 'ok', { cmp: true }); g.T(X + 150, 566, 'phosphoglycerate kinase', { a: 's', s: 's', c: 'mute' });
    node(514, '2', '1,3-bisphosphoglycerate', ['1,3-BPG']); g.N(2, 40, 514);
    /* ATP 2개로 인산화 */
    const [lo, hi] = sidePts(X, 562);
    atp.forEach((x, i) => { x.go(lo, { at: 0.2 + 0.6 * i, d: 0.6, curve: true }); x.go([...hi, [X + 88 + 38 * i, 544]], { at: 0.85 + 0.6 * i, d: 0.6, curve: true, as: 'adp', out: true }); });
    c1.go([[X - 15, 492]], { at: 1.0, d: 1.0 }); c2.go([[X + 15, 492]], { at: 1.1, d: 1.0 });
  }, { hl: [30, 486, 520, 112], keep: true });
  g.S(3, () => {
    g.A(X, 496, X, 436); side(g, X, 466, 'NADPH', 'NADP⁺', 'pen', { cmp: true }); g.T(X + 150, 470, 'glyceraldehyde 3-phosphate dehydrogenase', { a: 's', s: 's', c: 'pen', b: true });
    node(418, '2', 'glyceraldehyde 3-phosphate', ['GAP']); g.N(3, 40, 418);
    /* NADPH 2개로 환원 */
    const [lo, hi] = sidePts(X, 466);
    nadph.forEach((x, i) => { x.go(lo, { at: 0.2 + 0.6 * i, d: 0.6, curve: true }); x.go([...hi, [X + 94 + 50 * i, 446]], { at: 0.85 + 0.6 * i, d: 0.6, curve: true, as: 'nadp', out: true }); });
    c1.go([[X - 15, 396]], { at: 1.0, d: 1.0 }); c2.go([[X + 15, 396]], { at: 1.1, d: 1.0 });
  }, { hl: [30, 390, 660, 112], keep: true });
  g.S(4, () => {
    g.A(X + 120, 418, X + 176, 418, { c: 's-ink', m: 'ink', m0: 'ink' }); g.L(X + 190, 423, 'dihydroxyacetone phosphate', { b: true, a: 's', alts: ['DHAP'] });
    g.A(X, 400, X, 344); g.T(X + 14, 376, 'aldolase', { s: 's', c: 'mute', a: 's' });
    node(324, '1', 'fructose 1,6-bisphosphate'); g.N(4, 40, 324);
    /* 하나는 dihydroxyacetone phosphate로 바뀌었다가, aldolase가 둘을 이어 C6 */
    c2.go([[X + 290, 394]], { at: 0.1, d: 1.0 });
    c2.go([[X + 15, 380], [X + 6, 304]], { at: 1.5, d: 1.1, curve: true });
    c1.go([[X - 6, 302]], { at: 1.5, d: 1.1 });
    c2.hide({ at: 2.65 }); c1.as(K('C6'), { at: 2.65, pop: true }); c1.go([[X, 302]], { at: 2.7, d: 0.2 });
  }, { hl: [30, 296, 640, 140], keep: true });
  g.S(5, () => {
    g.A(X, 306, X, 250); g.T(X + 14, 282, '− Pᵢ', { s: 's', a: 's', c: 'mute' });
    g.R(X - 140, 40, 280, 196, { r: 16, c: 's-ink s-dash f-lsoft' }); g.T(X, 64, 'hexose monophosphate pool', { b: true });
    g.L(X, 214, 'fructose 6-phosphate', { b: true }); g.L(X, 154, 'glucose 6-phosphate', { b: true }); g.L(X, 98, 'glucose 1-phosphate', { b: true });
    g.A(X, 196, X, 170, { c: 's-ink', m: 'ink', m0: 'ink' }); g.A(X, 138, X, 114, { c: 's-ink', m: 'ink', m0: 'ink' }); g.N(5, X - 160, 140);
    /* Pᵢ가 떨어져 fructose 6-phosphate. pool 안에서 glucose 6-phosphate, glucose 1-phosphate와 오간다 */
    pi.show({ at: 0.3 }); pi.go([[X + 70, 270]], { at: 0.35, d: 0.6, out: true });
    c1.go([[X - 92, 214]], { at: 0.4, d: 1.0 });
    c1.go([[X - 92, 154], [X - 92, 98], [X - 92, 154], [X - 92, 214]], { at: 1.6, d: 0.7, hop: 0.35 });
  }, { hl: [X - 172, 30, 344, 276], keep: true });
  const x0 = 560;
  g.S(6, () => {
    g.R(x0, 40, 370, 260, { r: 16, c: 's-ink f-paper' }); lab(g, x0 + 185, 68, 'gluconeogenesis와 거의 같은 길');
    [['환원제', 'NADPH', 'NADH'], ['시작물질', 'CO₂ + H₂O (빛)', 'lactate, amino acid, glycerol'], ['CO₂ 고정', 'rubisco', '없음'], ['장소', 'stroma', 'cytoplasm']].forEach(([a, b, c], i) => {
      const yy = 104 + i * 48; g.T(x0 + 20, yy, a, { a: 's', s: 's', b: true, c: 'mute' }); g.T(x0 + 110, yy, 'Calvin: ' + b, { a: 's', s: 's', b: true, c: 'pen' }); g.T(x0 + 110, yy + 18, 'gluconeogenesis: ' + c, { a: 's', s: 's' });
    });
    g.N(6, x0 + 352, 40);
  }, { hl: [x0 - 10, 30, 390, 280], keep: true });
}, 'Figure 20.8을 따라 아래에서 위로 그렸어요. 같은 효소인데 엽록체의 glyceraldehyde 3-phosphate dehydrogenase는 NADPH를 써요.', {
  src: '슬라이드 8 p.4–5 · Figure 20.8',
  steps: [
    ['3-phosphoglycerate 2개', 'fixation에서 CO₂ 하나당 [[3-phosphoglycerate]] 2개가 생겨요.'],
    ['ATP → 1,3-bisphosphoglycerate', 'phosphoglycerate kinase가 ATP로 인산을 붙여 [[1,3-bisphosphoglycerate]]를 만들어요.'],
    ['NADPH → glyceraldehyde 3-phosphate', '[[glyceraldehyde 3-phosphate dehydrogenase]]가 **NADPH**로 환원해 glyceraldehyde 3-phosphate를 만들어요. 엽록체의 이 효소는 NADH가 아니라 NADPH를 써요.'],
    ['→ Fructose 1,6-bisphosphate', 'glyceraldehyde 3-phosphate 하나는 [[dihydroxyacetone phosphate]]로 바뀌어요. aldolase가 둘을 붙여 [[fructose 1,6-bisphosphate]](C6)를 만들어요.'],
    ['Hexose monophosphate pool', '인산 하나가 떨어지면 fructose 6-phosphate가 돼요. 이것이 glucose 6-phosphate, glucose 1-phosphate와 서로 바뀌며 섞인 것이 [[hexose monophosphate pool]]이에요.'],
    ['Gluconeogenesis와 비교', '3-phosphoglycerate 위쪽 길은 gluconeogenesis와 거의 같아요. 다른 점은 넷이에요. ① NADPH vs NADH ② 시작물질: CO₂ + H₂O와 빛 vs noncarbohydrate precursor ③ rubisco는 Calvin cycle에만 ④ stroma vs cytoplasm.'],
  ],
});

/* ───────── 20.1e C6 + C3 → C5 (슬라이드 p.5–6 · Figure 20.10) ───────── */
def('regen', 'C6 + C3 → C5: ribulose 1,5-bisphosphate 재생 (Figure 20.10)', 1080, 666, (g) => {
  const ys = [80, 180, 282, 378, 458, 548];
  const row = (k, y, parts, hl, fx) => { let p; g.S(k, () => { g.T(22, y, '①②③④⑤'[k - 1], { b: true }); p = seq(g, y, parts); if (fx) fx(p); }, { hl, keep: true }); return p; };
  /* 배우: 분자마다 탄소 수를 단 동그라미. 이름 바로 위에 선다. transketolase는 탄소 2개, aldolase는 탄소 3개를 옮긴다.
     줄마다 반응이 하나라 동그라미는 줄을 건너가지 않는다. 점선이 앞 줄의 산물을 다음 줄의 반응물과 이어 준다. 줄은 쌓이므로 keep */
  const K = (t, c = 'lime') => ({ t, c, r: 14, big: true });
  const top = (p, i, y) => [p[i].cx, y - 30];
  const here = (t, x, y) => { const a = g.ACT(K(t), x, y, { hide: true }); a.show({ at: 0.1 }); return a; };
  const r1 = row(1, ys[0], [{ t: 'fructose 6-phosphate', c: 'C6' }, '+', { t: 'glyceraldehyde 3-phosphate', c: 'C3' }, { arrow: 'transketolase', blank: true, under: '탄소 2개', uc: 'pen', ub: true }, { t: 'erythrose 4-phosphate', c: 'C4', blank: true }, '+', { t: 'xylulose 5-phosphate', c: 'C5', blank: true }], [8, ys[0] - 36, 1064, 66], (p) => {
    const A = g.ACT(K('C6'), ...top(p, 0, ys[0])), B = g.ACT(K('C3'), ...top(p, 2, ys[0]));
    const f = g.ACT(K('C2', 'pen'), ...top(p, 0, ys[0]), { hide: true });
    f.show({ at: 0.4 }); f.go([[p[3].cx, ys[0] - 46], top(p, 2, ys[0])], { at: 0.6, d: 1.2, curve: true, out: true });
    A.as(K('C4'), { at: 0.55 }); B.as(K('C5'), { at: 1.8 });
    A.go([top(p, 4, ys[0])], { at: 2.0, d: 1.2 }); B.go([top(p, 6, ys[0])], { at: 2.1, d: 1.0 });
  });
  let r2;
  g.S(2, () => {
    g.T(22, ys[1], '②', { b: true });
    r2 = seq(g, ys[1], [{ t: 'erythrose 4-phosphate', c: 'C4' }, '+', { t: 'dihydroxyacetone phosphate', c: 'C3' }, { arrow: 'aldolase', blank: true, len: 100, under: '탄소 3개', uc: 'pen', ub: true }, { t: 'sedoheptulose 1,7-bisphosphate', c: 'C7', blank: true }, { arrow: '− Pᵢ', len: 60 }, { t: 'sedoheptulose 7-phosphate', c: 'C7' }]);
    link(g, r1[4].cx, ys[0] + 28, r2[0].cx, ys[1] - 24);
    /* erythrose 4-phosphate(C4)에 aldolase가 dihydroxyacetone phosphate(C3)를 붙여 C7, Pᵢ가 떨어져 sedoheptulose 7-phosphate */
    const A = here('C4', ...top(r2, 0, ys[1])), D = here('C3', ...top(r2, 2, ys[1]));
    const pi = g.ACT('pi', ...top(r2, 5, ys[1]), { hide: true });
    D.go([[r2[3].cx, ys[1] - 46], [top(r2, 4, ys[1])[0] + 8, ys[1] - 30]], { at: 0.6, d: 1.2, curve: true });
    A.go([[top(r2, 4, ys[1])[0] - 8, ys[1] - 30]], { at: 0.65, d: 1.1 });
    D.hide({ at: 1.85 }); A.as(K('C7'), { at: 1.85, pop: true }); A.go([top(r2, 4, ys[1])], { at: 1.9, d: 0.08 });
    pi.show({ at: 2.0 }); pi.go([[r2[5].cx, ys[1] + 30]], { at: 2.05, d: 0.6 });
    A.go([top(r2, 6, ys[1])], { at: 2.0, d: 1.0 });
  }, { hl: [8, ys[1] - 36, 1064, 66], keep: true });
  g.S(3, () => {
    g.T(22, ys[2], '③', { b: true });
    const r3 = seq(g, ys[2], [{ t: 'sedoheptulose 7-phosphate', c: 'C7' }, '+', { t: 'glyceraldehyde 3-phosphate', c: 'C3' }, { arrow: 'transketolase', under: '탄소 2개', uc: 'pen', ub: true }, { t: 'ribose 5-phosphate', c: 'C5', blank: true }, '+', { t: 'xylulose 5-phosphate', c: 'C5' }]);
    link(g, r2[6].cx, ys[1] + 28, r3[0].cx, ys[2] - 24);
    /* sedoheptulose 7-phosphate(C7)가 또 하나의 glyceraldehyde 3-phosphate(C3)에 transketolase로 탄소 2개를 준다 → C5 둘 */
    const A = here('C7', ...top(r3, 0, ys[2])), Bx = here('C3', ...top(r3, 2, ys[2]));
    const f = g.ACT(K('C2', 'pen'), ...top(r3, 0, ys[2]), { hide: true });
    f.show({ at: 0.7 }); f.go([[r3[3].cx, ys[2] - 46], top(r3, 2, ys[2])], { at: 0.8, d: 1.2, curve: true, out: true });
    A.as(K('C5'), { at: 0.75 }); Bx.as(K('C5'), { at: 2.0 });
    A.go([top(r3, 4, ys[2])], { at: 2.2, d: 1.2 }); Bx.go([top(r3, 6, ys[2])], { at: 2.3, d: 1.0 });
  }, { hl: [8, ys[2] - 36, 1064, 66], keep: true });
  g.S(4, () => {
    g.T(22, ys[3], '④', { b: true });
    const p4 = seq(g, ys[3], [{ t: 'ribose 5-phosphate', c: 'C5' }, { arrow: 'phosphopentose isomerase', blank: true, len: 200 }, { t: 'ribulose 5-phosphate', c: 'C5', blank: true }]);
    const q4 = seq(g, ys[4], [{ t: 'xylulose 5-phosphate × 2', c: 'C5' }, { arrow: 'phosphopentose epimerase', blank: true, len: 200 }, { t: 'ribulose 5-phosphate × 2', c: 'C5' }]);
    /* ribose 5-phosphate는 isomerase로, xylulose 5-phosphate 둘은 epimerase로 모두 ribulose 5-phosphate */
    const R = here('C5', ...top(p4, 0, ys[3])), X1 = here('C5', q4[0].cx - 16, ys[4] - 30), X2 = here('C5', q4[0].cx + 16, ys[4] - 30);
    R.go([top(p4, 2, ys[3])], { at: 0.6, d: 1.2 });
    X1.go([[q4[2].cx - 16, ys[4] - 30]], { at: 0.9, d: 1.2 }); X2.go([[q4[2].cx + 16, ys[4] - 30]], { at: 0.95, d: 1.2 });
  }, { hl: [8, ys[3] - 36, 1064, 150], keep: true });

  g.P('M40 494 H1040', { c: 's-mute s-dash', dd: false });
  g.S(5, () => {
    g.T(22, ys[5], '⑤', { b: true });
    const p5 = seq(g, ys[5], [{ t: 'ribulose 5-phosphate × 3' }, '+', { t: '3 ATP', blank: true, alts: ['3', 'ATP', 'ATP 3'] }, { arrow: 'phosphoribulose kinase', len: 170 }, { t: 'ribulose 1,5-bisphosphate × 3', blank: true, alts: ['ribulose 1,5-bisphosphate', '3 ribulose 1,5-bisphosphate'] }, '+', { t: '3 ADP' }]);
    /* ribulose 5-phosphate 셋이 ATP 하나씩을 받아 ribulose 1,5-bisphosphate 셋 */
    const ru = [0, 1, 2].map((i) => here('C5', p5[0].cx - 34 + 34 * i, ys[5] - 30));
    const at3 = [0, 1, 2].map((i) => g.ACT('atp', p5[2].cx - 38 + 38 * i, ys[5] - 34, { hide: true }));
    const ad3 = [0, 1, 2].map((i) => g.ACT('adp', p5[3].cx, ys[5] - 34, { hide: true }));
    ru.forEach((x, i) => x.go([[p5[4].cx - 34 + 34 * i, ys[5] - 30]], { at: 2.0 + 0.1 * i, d: 1.2 }));
    at3.forEach((x, i) => { x.show({ at: 0.3 }); x.go([[p5[3].cx, ys[5] - 34]], { at: 1.3 + 0.15 * i, d: 0.7, out: true }); });
    ad3.forEach((x, i) => { x.show({ at: 2.1 + 0.15 * i }); x.go([[p5[6].cx - 38 + 38 * i, ys[5] - 34]], { at: 2.15 + 0.15 * i, d: 1.1 }); });
  }, { hl: [8, ys[5] - 36, 1064, 60], keep: true });
  g.S(6, () => {
    g.R(24, 588, 1032, 66, { r: 14, c: 's-ink f-paper' });
    g.T(540, 614, 'fructose 6-phosphate + 2 glyceraldehyde 3-phosphate + dihydroxyacetone phosphate + 3 ATP → 3 ribulose 1,5-bisphosphate + 3 ADP', { s: 's', b: true });
    g.T(540, 638, '탄소 6 + 3 + 3 + 3 = 15 = 5 × 3, transketolase = 탄소 2개 (ketose → aldose), aldolase = 탄소 3개 (dihydroxyacetone phosphate를 붙임)', { s: 's', b: true, c: 'pen' }); g.N(6, 40, 588);
  }, { hl: [16, 580, 1048, 82] });
}, '탄소를 세면 6 + 3 + 3 + 3 = 15 = 5 × 3이에요. 점선은 앞 줄의 산물이 다음 줄의 반응물로 쓰이는 자리예요.', {
  src: '슬라이드 8 p.5–6 · Figure 20.10',
  steps: [
    ['① Transketolase: C6 + C3 → C4 + C5', '[[transketolase]]가 fructose 6-phosphate(C6)의 탄소 **2개**를 glyceraldehyde 3-phosphate(C3)로 옮겨요. 그러면 [[erythrose 4-phosphate]](C4)와 [[xylulose 5-phosphate]](C5)가 생겨요.'],
    ['② Aldolase: C4 + C3 → C7', '①의 erythrose 4-phosphate에 [[aldolase]]가 dihydroxyacetone phosphate(탄소 **3개**)를 붙여요. 그러면 [[sedoheptulose 1,7-bisphosphate]](C7)가 돼요. phosphatase가 인산 하나를 떼면 sedoheptulose 7-phosphate가 돼요.'],
    ['③ Transketolase: C7 + C3 → C5 + C5', 'sedoheptulose 7-phosphate(C7)의 탄소 2개를 또 하나의 glyceraldehyde 3-phosphate(C3)로 옮겨요. 그러면 [[ribose 5-phosphate]]와 xylulose 5-phosphate가 생겨요. 이제 C5가 3개예요.'],
    ['④ 이성질화 → ribulose 5-phosphate', '아직 acceptor가 아니에요. ribose 5-phosphate는 [[phosphopentose isomerase]]로, xylulose 5-phosphate 2개는 [[phosphopentose epimerase]]로 바뀌어요. 셋 다 [[ribulose 5-phosphate]]가 돼요.'],
    ['⑤ + ATP → ribulose 1,5-bisphosphate', 'phosphoribulose kinase가 **ATP 3개**로 ribulose 5-phosphate 3개에 인산을 붙여요. 그러면 [[ribulose 1,5-bisphosphate]] 3개가 되어 다시 CO₂를 받을 수 있어요.'],
    ['전체식과 탄소 세기', 'fructose 6-phosphate + 2 glyceraldehyde 3-phosphate + dihydroxyacetone phosphate + 3 ATP → 3 ribulose 1,5-bisphosphate + 3 ADP. 탄소 6 + 3 + 3 + 3 = 15 = 5 × 3. transketolase는 2개, aldolase는 3개를 옮겨요. ②에서 떨어진 Pᵢ 하나는 슬라이드 식에서 빠져 있어요.'],
  ],
});

/* ───────── 20.1f Calvin cycle 한 바퀴 계산 (Figure 20.11을 숫자로 간추림) ───────── */
def('calvinfull', 'Calvin cycle 한 바퀴: ribulose 1,5-bisphosphate 3분자 기준', 980, 700, (g) => {
  const cx = 490, cy = 300, R = 190;
  const P = (a) => g.pt(cx, cy, a, R).map((v) => +v.toFixed(1));
  const node = (a, n, alts) => g.CMP(() => { const [x, y] = P(a); g.C(x, y, 30, { c: 's-ink f-lime' }); g.L(x, y + 7, n, { b: true, s: 'xl', alts }); });
  /* 배우: 분자 하나하나. 셀 수 있게 작은 동그라미로: C5 셋 → (CO₂ 셋) → C3 여섯 → (ATP 6, NADPH 6) → C3 여섯 → 다섯은 재생(ATP 3) → C5 셋, 하나는 남음 */
  const M = (t) => ({ t, c: 'lime', r: 11 });
  const cl = (a, i, n) => { const [x, y] = P(a), cols = Math.min(3, n), rows = Math.ceil(n / cols); return [x + ((i % cols) - (cols - 1) / 2) * 25, y + (Math.floor(i / cols) - (rows - 1) / 2) * 25]; };
  const arcP = (a0, a1) => { const out = []; for (let j = 1; j < 8; j++) out.push(P(a0 + ((a1 - a0) * j) / 8)); return out; };
  const r = [0, 1, 2].map((i) => g.ACT(M('C5'), ...cl(-90, i, 3)));
  const n = [0, 1, 2].map((i) => g.ACT(M('C3'), ...cl(0, i, 6), { hide: true }));
  const six = () => [r[0], r[1], r[2], n[0], n[1], n[2]];
  const co2 = [0, 1, 2].map((i) => g.ACT('co2', 712 + 26 * i, 140));
  const atp = [0, 1, 2, 3, 4, 5].map((i) => g.ACT('atp', 780 + 36 * (i % 3), 516 + 22 * Math.floor(i / 3)));
  const nadph = [0, 1, 2, 3, 4, 5].map((i) => g.ACT('nadph', 780 + 52 * (i % 3), 562 + 22 * Math.floor(i / 3)));
  const atp3 = [0, 1, 2].map((i) => g.ACT('atp', 150 + 36 * i, 136));
  const extra = g.ACT(M('C3'), 160, 560, { hide: true });
  const cnum = (x, y, s, a = 's') => g.T(x, y, s, { a, s: 's', b: true, mono: true, c: 'pen' });
  g.C(cx, cy, R, { c: 's-mute s-thin s-dash f-none' });
  g.S(1, () => { node(-90, '3', ['3개']); g.T(490, 62, 'ribulose 1,5-bisphosphate (C5)', { b: true }); cnum(530, 106, '= 15 C'); g.N(1, 380, 110); }, { hl: [360, 40, 270, 108], keep: true });
  g.S(2, () => {
    g.ARC(cx, cy, R, -78, -12); g.A(700, 120, 630, 168); g.L(708, 116, '3 CO₂', { a: 's', b: true, alts: ['3', '3CO2'] });
    node(0, '6', ['6개']); g.T(726, 305, '3-phosphoglycerate (C3)', { a: 's', b: true }); cnum(726, 327, '= 18 C (15 + 3)'); g.N(2, 830, 160);
    /* CO₂ 셋이 C5 셋에 하나씩 붙어 C6 셋. C6가 3-phosphoglycerate 자리에 와서 하나가 C3 둘로 쪼개진다 → C3 여섯 */
    co2.forEach((x, i) => x.go([[620, 170], cl(-90, i, 3)], { at: 0.2 * i, d: 1.0, curve: true, out: true }));
    r.forEach((x, i) => x.as(M('C6'), { at: 1.0 + 0.2 * i, pop: true }));
    r.forEach((x, i) => x.go([...arcP(-80, -10), cl(0, i, 6)], { at: 1.5 + 0.32 * i, d: 1.6, curve: true }));
    r.forEach((x, i) => x.as(M('C3'), { at: 3.15 + 0.32 * i, pop: true }));
    n.forEach((x, i) => { x.show({ at: 3.15 + 0.32 * i }); x.go([cl(0, 3 + i, 6)], { at: 3.25 + 0.32 * i, d: 0.4 }); });
  }, { hl: [600, 94, 370, 250], keep: true });
  g.S(3, () => {
    g.ARC(cx, cy, R, 12, 78); g.A(770, 470, 636, 438, { c: 's-pen', m: 'pen' }); g.L(778, 466, '6 ATP', { a: 's', b: true, c: 'pen', alts: ['6'] }); g.L(778, 490, '6 NADPH', { a: 's', b: true, c: 'pen', alts: ['6'] });
    node(90, '6', ['6개']); g.T(490, 548, 'glyceraldehyde 3-phosphate (C3)', { b: true }); cnum(490, 570, '= 18 C', 'm'); g.N(3, 870, 470);
    /* ATP 여섯과 NADPH 여섯이 들어와 glyceraldehyde 3-phosphate 여섯 */
    atp.forEach((x, i) => x.go([[650, 446]], { at: 0.12 * i, d: 0.9, out: true }));
    nadph.forEach((x, i) => x.go([[650, 452]], { at: 0.5 + 0.12 * i, d: 0.9, out: true }));
    six().forEach((x, i) => x.go([...arcP(10, 80), cl(90, i, 6)], { at: 1.4 + 0.08 * i, d: 1.6, curve: true }));
  }, { hl: [380, 344, 520, 236], keep: true });
  g.S(4, () => {
    g.ARC(cx, cy, R, 102, 168); node(180, '5', ['5개']); g.T(254, 300, 'glyceraldehyde 3-phosphate', { a: 'e', b: true }); g.T(254, 320, '(재생에 씀)', { a: 'e', s: 's', c: 'mute' }); cnum(254, 342, '= 15 C', 'e');
    g.ARC(cx, cy, R, 192, 258); g.T(396, 210, 'C6 + C3 → C5', { s: 's', b: true, c: 'mute' });
    g.A(230, 112, 340, 162, { c: 's-pen', m: 'pen' }); g.L(222, 108, '3 ATP', { a: 'e', b: true, c: 'pen', alts: ['3'] }); g.N(4, 60, 300);
    /* 다섯은 재생으로: C3 다섯(탄소 15)이 C5 셋(탄소 15)이 되고, ATP 셋으로 ribulose 1,5-bisphosphate 셋. 하나(n[2])는 남는다 */
    const five = [r[0], r[1], r[2], n[0], n[1]];
    five.forEach((x, i) => x.go([...arcP(100, 170), cl(180, i, 5)], { at: 0.08 * i, d: 1.5, curve: true }));
    [n[0], n[1]].forEach((x, i) => x.go([cl(180, 1 + i, 5)], { at: 1.8, d: 0.6, out: true }));
    r.forEach((x) => x.as(M('C5'), { at: 2.42, pop: true }));
    r.forEach((x, i) => x.go([...arcP(190, 260), cl(-90, i, 3)], { at: 2.5 + 0.1 * i, d: 1.6, curve: true }));
    atp3.forEach((x, i) => x.go([cl(-90, i, 3)], { at: 3.4 + 0.15 * i, d: 0.8, out: true }));
  }, { hl: [40, 84, 400, 276], keep: true });
  g.S(5, () => {
    g.MARK(5, 400, 250, 182, 52);
    g.A(352, 438, 250, 500, { c: 's-ok', m: 'ok' }); g.L(60, 522, '1', { a: 's', b: true, s: 'l', c: 'ok' }); g.T(80, 522, 'glyceraldehyde 3-phosphate가 남음', { a: 's', b: true, c: 'ok' }); cnum(80, 544, '= 3 C (18 − 15)');
    g.T(490, 268, 'triose phosphate 1개가 남는다', { s: 's', b: true }); g.T(490, 290, '한 바퀴: CO₂ 3, ATP 9, NADPH 6', { s: 's', b: true, c: 'pen' }); g.N(5, 40, 560);
    /* 남은 glyceraldehyde 3-phosphate 하나가 회로 밖으로 */
    n[2].go([[312, 462], [254, 488]], { at: 0.2, d: 1.4, curve: true });
  }, { hl: [28, 424, 344, 150], keep: true });
  g.S(6, () => {
    g.MARK(6, 436, 300, 108, 62);
    g.L(490, 326, '2바퀴', { b: true, s: 'l', alts: ['2', '두 바퀴', '2 바퀴'] }); g.T(490, 350, '돌아야 hexose 1개', { s: 's' });
    g.R(40, 600, 900, 84, { r: 16, c: 's-ink f-lsoft' });
    g.T(490, 628, 'hexose 1개 = 2바퀴 (CO₂ 6, ATP 18, NADPH 12)', { b: true });
    g.T(490, 658, '6 CO₂ + 18 ATP + 12 NADPH + 12 H₂O → C₆H₁₂O₆ + 18 ADP + 18 Pᵢ + 12 NADP⁺ + 6 H⁺', { s: 's', b: true, c: 'pen' }); g.N(6, 60, 600);
    /* 한 바퀴를 더 돌면 하나가 더 남고, 둘이 모여 hexose 하나 */
    extra.show({ at: 0.4 }); extra.go([[214, 520]], { at: 0.5, d: 0.8 });
    extra.go([[208, 540]], { at: 1.5, d: 0.6 }); n[2].go([[196, 552]], { at: 1.5, d: 0.6 });
    extra.hide({ at: 2.15 }); n[2].as({ t: 'C6', c: 'lime', r: 15 }, { at: 2.15, pop: true }); n[2].go([[202, 546]], { at: 2.2, d: 0.2 });
  }, { hl: [32, 592, 916, 100], keep: true });
}, 'Figure 20.11의 복잡한 화살표를 숫자로 간추렸어요. 노드 옆 탄소 수(15 → 18 → 18 → 15 + 3)를 따라가 보세요.', {
  src: '슬라이드 8 p.7 · Figure 20.11',
  steps: [
    ['출발: C5 3개', '[[ribulose 1,5-bisphosphate]] 3분자로 시작해요. 탄소 5 × 3 = **15개**.'],
    ['+ 3 CO₂ → 3-phosphoglycerate 6개', 'CO₂ 3개가 C5 3개에 하나씩 붙어 C6 3개가 되고, 곧 둘로 쪼개져 3-phosphoglycerate **6개**가 돼요. 탄소 15 + 3 = **18개**.'],
    ['6 ATP + 6 NADPH → glyceraldehyde 3-phosphate 6개', '환원에 **ATP 6개와 NADPH 6개**가 들어요. glyceraldehyde 3-phosphate가 6개 생기고, 탄소는 그대로 18개예요.'],
    ['5개로 재생 (+ 3 ATP)', '6개 중 **5개**(탄소 15)로 C6 + C3 → C5 재생을 거쳐 ribulose 1,5-bisphosphate 3개를 다시 만들어요. 여기서 **ATP 3**이 더 들어요.'],
    ['1개가 남는다', 'glyceraldehyde 3-phosphate(triose phosphate) **1개**(탄소 3)가 남아요. 한 바퀴에 CO₂ 3, ATP 9, NADPH 6이 들어가 triose phosphate 1개가 나와요.'],
    ['2바퀴 = hexose 1개', '남은 C3 둘을 합쳐야 hexose가 되니까 **2바퀴**가 필요해요. 6 CO₂ + 18 ATP + 12 NADPH + 12 H₂O → C₆H₁₂O₆ + 18 ADP + 18 Pᵢ + 12 NADP⁺ + 6 H⁺.'],
  ],
});

/* ───────── 20.1f Calvin cycle 자세한 그림 (Figure 20.11 Detailed overview, 수업에서 탄소 수를 적은 슬라이드) ─────────
   슬라이드처럼 한 바퀴 도는 원(2026-12-05 사용자: ‘강의에서 줬던 그 원형 경로대로 움직이게’).
   오른쪽 원을 따라 내려가며 고정과 환원. 오른쪽 아래 glyceraldehyde 3-phosphate 여섯 중 하나는 밖으로 나가고, 다섯은 그 자리에서 기다리다가
   쓰이는 단계에서 아래 원을 따라 재생 자리로 간다(‘미리 가있지 말고 실제로 사용될 때 그 위치로’).
   같은 날 다시: ‘모양 좀 다듬어봐. 지금 너무 삐뚤빼뚤하잖아’, ‘ATP도 3ATP 이런식으로 하지 말고 ATP 하나씩 와서 반응하도록’, ‘물은 왜 안 움직임’,
   ‘일부 반응에서 움직임이 너무 빨라’, ‘효소도 표시해주셈’.
   - 선은 모두 타원 호, 선분, 좌우가 같은 3차 곡선으로 그리고, 배우에게 그 선을 촘촘히 찍은 점을 그대로 준다(그린 선 위를 간다).
   - 큰 타원 하나가 오른쪽 줄의 화살표와 아래 다발의 바깥 선이다. 다발은 그 안쪽으로 8씩 줄인 타원 넷이고, 안쪽 것부터 차례로 갈라진다.
   - 가운데 그물은 줄을 맞춘다: 반응물 둘의 한가운데 위에 산물(aldolase), 반응물 바로 위에 산물(transketolase).
   - ATP, NADPH, CO₂, 물, Pᵢ, ADP, NADP⁺는 한 분자씩 효소 자리로 와서 반응하고 떠난다. 효소 이름은 반응마다 적는다. */
def('calvindetail', 'Calvin cycle 자세한 그림: 분자마다 탄소 수 (Figure 20.11)', 1000, 985, (g) => {
  const M = (x, y, name, cnt, o = {}) => {
    (o.blank ? g.L : g.T)(x, y, name, { b: true, c: o.col, alts: o.alts || [] });
    if (cnt) (o.cb ? g.L : g.T)(x, y + (name.includes('\n') ? 32 : 21), cnt, { s: 's', b: true, mono: true, c: o.cc || 'pen', alts: o.calts || [] });
  };
  const OR = { col: 'half', cc: 'half' };
  const en = (x, y, s, a = 'm') => g.T(x, y, s, { a, s: 's', c: 'mute' });   // 효소 이름
  const R = rad;
  const V = 340;
  const { draw, actor, mv } = stage(g, V);

  /* ───── 자리 ───── */
  /* 슬라이드의 큰 원. 오른쪽 줄의 화살표와 아래 다발의 맨 바깥 선이 이 위에 있다 */
  const CX = 455, CY = 478, RX = 365, RY = 426;
  const ell = (k = 0) => [CX, CY, RX - 8 * k, RY - 8 * k];
  const on = (a, k = 0) => { const e = ell(k); return [e[0] + e[2] * Math.cos(R(a)), e[1] + e[3] * Math.sin(R(a))]; };
  const aY = (y, k = 0, left = false) => { const e = ell(k), s = (Math.asin((y - e[1]) / e[3]) * 180) / Math.PI; return left ? 180 - s : s; };
  const tanAt = (a, k = 0) => { const e = ell(k), t = [-e[2] * Math.sin(R(a)), e[3] * Math.cos(R(a))], L = Math.hypot(...t); return [t[0] / L, t[1] / L]; };   // 각이 커지는 쪽
  const E0 = ell(0);
  /* 가운데 그물: 높이(아래에서 위로 L7 → L0)와 열 */
  const L0 = 58, L1 = 156, L2 = 286, L3 = 390, L4 = 498, L5 = 622, L6 = 714, L7 = 810;
  const XA = 115, XB = 180, XS = 250, XC = 320, XF = 480, XD4 = 395, XG4 = 565, XR5 = 440;
  /* 배우가 멈추는 자리: 이름 위(다음 화살표가 시작하는 곳). 한 줄 이름은 26, 두 줄은 34 위 */
  const sF6 = [XF, L5 - 26], sE4 = [XC, L4 - 34], sX2 = [XF, L4 - 34], sS7 = [XS, L2 - 34], sR5 = [XA, L1 - 34], sX1 = [XS, L1 - 34];
  const topF = (i) => [402 + 26 * i, 104];   // ribulose 5-phosphate 셋
  const topR = (i) => [566 + 26 * i, 132];   // ribulose 1,5-bisphosphate 셋: kinase 자리 바로 아래, 이름 왼쪽 위
  const pga = (i) => [657 + (i % 3) * 26, 326 + Math.floor(i / 3) * 24];
  const POOL = [[712, 750], [738, 750], [764, 750], [738, 774], [764, 774], [790, 774]];   // A, B, Cc, D, E, 밖으로 나갈 것
  /* 반응 자리(효소) */
  const RXN = on(-32.5), SP = on(-6.4), SN = on(17.5), SK = on(-66);
  const SF = [XF, 676], SB = [XS, 351];   // fructose 1,6-bisphosphatase, sedoheptulose 1,7-bisphosphatase
  const M4 = [XF, 764], M6 = [XS, 438], A5 = [400, 566], A7 = [182.5, 228];   // aldolase가 합치는 곳, transketolase 꼭짓점

  /* ───── 길 ───── */
  const pRub = path(on(aY(196))).E(E0, aY(196), aY(312));
  const pPGK = path(on(aY(366))).E(E0, aY(366), aY(496));
  const pGAPDH = path(on(aY(549))).E(E0, aY(549), aY(662));
  const pKin = path(on(-80.86)).E(E0, -80.86, -53);
  const pCO2 = path([864, 226]).C([826, 224], [792, 234], [771, 246]);
  const pH2O = path([864, 280]).C([826, 282], [792, 266], [771, 254]);
  /* 옆 고리: 내려가는 화살표 오른쪽에서 ATP와 NADPH가 들어오고 ADP, NADP⁺와 Pᵢ가 나간다 */
  const sideIn = (s, inn, out) => {
    const x = s[0] - 6, y = s[1];
    g.P(`M${x + 66} ${y - 20} Q${x + 6} ${y - 16} ${x + 6} ${y} Q${x + 6} ${y + 16} ${x + 66} ${y + 20}`, { c: 's-pen', m: 'pen' });
    g.CMP(() => { g.T(x + 74, y - 15, inn, { a: 's', s: 's', b: true, c: 'pen' }); g.T(x + 74, y + 25, out, { a: 's', s: 's', b: true, c: 'mute' }); });
  };
  const sideI = (s) => [[s[0] + 60, s[1] - 20], [s[0] + 15, s[1] - 13], s];
  const sideO = (s, far = 74) => [[s[0] + 15, s[1] + 13], [s[0] + 60, s[1] + 20], [s[0] + far, s[1] + 21]];
  /* 올라가는 화살표 오른쪽: H₂O가 들어오고 Pᵢ가 나간다 */
  const hyd = (s) => {
    const [x, y] = s;
    g.P(`M${x + 42} ${y + 13} Q${x + 5} ${y + 11} ${x + 5} ${y} Q${x + 5} ${y - 11} ${x + 42} ${y - 13}`, { c: 's-ink', m: 'ink' });
    g.T(x + 48, y + 17, 'H₂O', { a: 's', s: 's', b: true }); g.T(x + 48, y - 9, 'Pᵢ', { a: 's', s: 's', b: true });
  };
  const hydI = (s) => [[s[0] + 30, s[1] + 13], [s[0] + 9, s[1] + 8], s];
  const hydO = (s) => [[s[0] + 9, s[1] - 8], [s[0] + 30, s[1] - 13], [s[0] + 44, s[1] - 13]];
  /* 위 원의 3 ATP 고리: 큰 원 위 SK에서 바깥(법선)으로 열린 고리 */
  const kn = (() => { const a = R(-66), v = [Math.cos(a) / RX, Math.sin(a) / RY], L = Math.hypot(...v); return [v[0] / L, v[1] / L]; })();
  const kt = tanAt(-66);
  const KP = (a, b) => [SK[0] + kn[0] * a + kt[0] * b, SK[1] + kn[1] * a + kt[1] * b];
  /* 아래 다발: 안쪽부터 4 GAP4, 3 DHAP4, 2 GAP5, 1 DHAP6, 0 GAP7. 이름 아래(y 730)에서 함께 나간다 */
  const bundle = (k) => path(on(aY(730, k), k));
  const B4 = (() => { const a1 = 52, p = on(a1, 4), t = tanAt(a1, 4); return bundle(4).E(ell(4), aY(730, 4), a1).C([p[0] + t[0] * 15, p[1] + t[1] * 15], [638, 806], [624, 806]); })();
  /* k선을 따라가다 원호 모서리(반지름 r0 안팎)로 꺾여 x에서 곧게 위로, 숫자 글 바로 아래 yTop까지.
     위로 올라갈 길이가 모자라면 더 가서 작은 반지름으로 꺾는다(곧게 서는 끝이 yTop보다 위로 가지 않게) */
  const lift = (k, X, yTop, r0 = 60) => {
    const a0 = aY(730, k);
    let a1 = a0, p = on(a0, k), t = tanAt(a0, k), th = 0, r = 0, yE = p[1];
    for (let a = a0 + 1; a < 200; a += 0.25) {
      const pp = on(a, k), tt = tanAt(a, k);
      if (pp[0] <= X + 1) break;
      const t2 = Math.atan2(-tt[0], -tt[1]), r2 = (pp[0] - X) / (1 - Math.cos(t2)), y2 = pp[1] - r2 * Math.sin(t2);
      a1 = a; p = pp; t = tt; th = t2; r = r2; yE = y2;
      if (r <= r0 && yE >= yTop) break;
    }
    const h = (4 / 3) * Math.tan(th / 4) * r;
    const pb = bundle(k).E(ell(k), a0, a1).C([p[0] + t[0] * h, p[1] + t[1] * h], [X, yE + h], [X, yE]);
    return yE - yTop > 3 ? pb.L([X, yTop]) : pb;
  };
  const B3 = lift(3, XD4, L7 + 44), B2 = lift(2, XC, L5 + 44), B1 = lift(1, XB, L4 + 44);
  const B0 = bundle(0).E(E0, aY(730), aY(330, 0, true));
  const BOUT = path(on(aY(730, -1), -1)).C([758, 770], [790, 798], [836, 800]);
  const [F4L, F4R] = fork(XD4, XG4, L7 - 22, M4), [F6L, F6R] = fork(XB, XC, L4 - 34, M6);
  const BR5 = bridge(XC, XF, L5 - 26, A5, L4 + 42), BR7 = bridge(XA, XS, L2 - 34, A7, L1 + 46);
  /* 위 왼쪽: ribose 5-phosphate와 xylulose 5-phosphate 둘이 ribulose 5-phosphate로 */
  const pIso = path(sR5).C([XA, 70], [190, 52], [361, 55]);
  const pEpi = path(sX1).C([XS, 94], [326, 82], [396, 76]);
  const pEpi2 = path(sX2).L([XF, 66]);

  /* ───── 배우: 분자 하나하나를 탄소 수로 ───── */
  const T = (t, c = 'lime', r = 11) => ({ t, c, r });
  const t = [0, 1, 2, 3, 4, 5].map((i) => (i < 3 ? actor(T('C5'), topR(2 - i)) : actor(T('C3'), RXN, { hide: true })));   // 오른쪽 것부터 떠난다
  const [A, B, Cc, D, E] = t;
  const hid = (kind, p) => actor(kind, p, { hide: true });
  const co2 = [0, 1, 2].map(() => hid('co2', [860, 226])), wR = [0, 1, 2].map(() => hid('w', [860, 280]));   // 화살표가 시작하는 곳, 이름표 바로 왼쪽에서 나타난다
  const atp = [0, 1, 2, 3, 4, 5].map(() => hid('atp', [SP[0] + 78, SP[1] - 21])), nad = [0, 1, 2, 3, 4, 5].map(() => hid('nadph', [SN[0] + 80, SN[1] - 21]));
  const piN = [0, 1, 2, 3, 4, 5].map(() => hid('pi', SN)), atp3 = [0, 1, 2].map(() => hid('atp', KP(64, -22)));
  const wF = hid('w', hydI(SF)[0]), piF = hid('pi', SF), wS = hid('w', hydI(SB)[0]), piS = hid('pi', SB);
  const fr5 = hid(T('C2', 'lime', 10), [A5[0] + 22, A5[1] + 3]), fr7 = hid(T('C2', 'lime', 10), [A7[0] + 22, A7[1] + 3]);

  /* 1. 고정: C5 하나에 CO₂ 하나, 물 하나. 세 번 */
  g.S(1, () => {
    M(699, 161, 'ribulose 1,5-bisphosphate', '3 × C5 = 15 C');
    draw(pRub); draw(pCO2, 'pen'); draw(pH2O, 'pen');
    g.L(896, 226, '3 CO₂', { b: true, c: 'pen', alts: ['3', '3CO2', '3 CO2'] }); g.T(896, 248, '3 × C1', { s: 's', b: true, mono: true, c: 'pen' });
    g.T(896, 284, '3 H₂O', { b: true, c: 'pen' });
    en(802, 302, 'rubisco', 's');
    M(798, 332, '3-phosphoglycerate', '6 × C3 = 18 C', { blank: true }); g.N(1, 690, 254);
    const arcIn = path(on(aY(214))).E(E0, aY(214), -32.5).pts();
    for (let i = 0; i < 3; i++) {
      const c5 = t[i], T0 = 0.4 + 2.1 * i;
      const tA = mv(c5, [[c5.p[0] - 16, 152], [594, 182], [650, 208], ...arcIn], T0, { curve: true, v: 300 });
      co2[i].show({ at: tA - 1.05 }); mv(co2[i], pCO2.pts(), tA - 0.95, { d: 0.95 }); co2[i].hide({ at: tA + 0.02 });
      c5.as(T('C6'), { at: tA + 0.1, pop: true });
      wR[i].show({ at: tA + 0.25 }); const tW = mv(wR[i], pH2O.pts(), tA + 0.35, { d: 0.9 }); wR[i].hide({ at: tW + 0.02 });
      c5.as(T('C3'), { at: tW + 0.15, pop: true }); t[3 + i].show({ at: tW + 0.15 });
      mv(c5, [[748, 272], [722, 300], pga(i)], tW + 0.4, { curve: true, v: 260 });
      mv(t[3 + i], [[756, 280], [744, 316], [728, 350], pga(3 + i)], tW + 0.55, { curve: true, v: 260 });
    }
  }, { hl: [552, 120, 378, 246], keep: true });
  /* 2. 환원: C3 하나에 ATP 하나(phosphoglycerate kinase), 이어서 NADPH 하나(glyceraldehyde 3-phosphate dehydrogenase). 여섯 번 */
  g.S(2, () => {
    draw(pPGK); sideIn(SP, '6 ATP', '6 ADP'); en(846, 478, 'phosphoglycerate kinase', 's');
    M(819, 515, '1,3-bisphosphoglycerate', '6 × C3', { blank: true });
    draw(pGAPDH); sideIn(SN, '6 NADPH', '6 NADP⁺ + 6 Pᵢ'); en(836, 657, 'glyceraldehyde 3-phosphate\ndehydrogenase', 's');
    M(773, 688, 'glyceraldehyde\n3-phosphate', '6 × C3 = 18 C', { blank: true }); g.N(2, 735, 440);
    [5, 2, 4, 1, 3, 0].forEach((j, n) => {
      const x = t[j], s0 = 0.4 + 0.9 * n;
      const a1 = mv(x, [[740, 384], [796, 412], SP], s0, { d: 0.9, curve: true });
      atp[n].show({ at: a1 - 0.85 }); mv(atp[n], sideI(SP), a1 - 0.8, { d: 0.8, curve: true });
      mv(atp[n], sideO(SP), a1 + 0.12, { d: 0.75, curve: true, as: 'adp', out: true });
      const a2 = mv(x, [[796, 456], [742, 484], [716, 516], [734, 556], [782, 590], SN], a1 + 0.35, { d: 1.1, curve: true });
      nad[n].show({ at: a2 - 0.85 }); mv(nad[n], sideI(SN), a2 - 0.8, { d: 0.8, curve: true });
      mv(nad[n], sideO(SN, 84), a2 + 0.12, { d: 0.75, curve: true, as: 'nadp', out: true });
      piN[n].show({ at: a2 + 0.4 }); mv(piN[n], sideO(SN), a2 + 0.45, { d: 0.7, curve: true, out: true });
      mv(x, [[742, 640], [706, 690], [710, 726], [POOL[j][0] - 28, POOL[j][1]], POOL[j]], a2 + 0.35, { d: 1.4, curve: true });
    });
  }, { hl: [700, 362, 290, 368], keep: true });
  /* 3. 하나는 밖으로, 다섯은 이 자리에서 기다린다 */
  g.S(3, () => {
    draw(BOUT, 'ok');
    M(884, 824, 'dihydroxyacetone phosphate', '1 × C3 → 밖으로', { blank: true, col: 'ok', cc: 'ok' });
    g.T(884, 866, '두 바퀴에서 나온 둘을 합치면 hexose', { s: 's', c: 'mute' });
    g.T(884, 886, '나머지 다섯(5 × C3 = 15 C)은 재생으로', { s: 's', b: true, c: 'half' }); g.N(3, 950, 790);
    const o = BOUT.pts(), out = o.slice(near(o, [782, 780]), near(o, [823, 799]) + 1);
    mv(t[5], out, 0.3, { v: 200, as: T('C3', 'ok') });
    [A, B, Cc, D, E].forEach((x, j) => x.as(T('C3', 'half'), { at: 1.5 + 0.15 * j, pop: true }));
  }, { hl: [760, 728, 230, 170], keep: true });
  /* 4. 재생 ①: C3 + C3 → C6 (aldolase), 물 하나가 들어가고 Pᵢ 하나가 나가 fructose 6-phosphate */
  g.S(4, () => {
    draw(B4, 'half'); draw(B3, 'half');
    M(XD4, L7, 'dihydroxyacetone\nphosphate', 'C3', OR); M(XG4, L7, 'glyceraldehyde\n3-phosphate', 'C3', OR);
    en(628, 720, 'triose phosphate\nisomerase');
    draw(F4L, 'ink', false); draw(F4R, 'ink', false); draw(path(M4).L([XF, 744])); en(490, 752, 'aldolase', 's');
    M(XF, L6, 'fructose 1,6-bisphosphate', 'C6', { blank: true, cb: true, calts: ['6'] });
    draw(path([XF, 700]).L([XF, 652])); hyd(SF); en(464, 676, 'fructose\n1,6-bisphosphatase', 'e');
    M(XF, L5, 'fructose 6-phosphate', 'C6', { blank: true, cb: true, calts: ['6'] }); g.N(4, 360, 744);
    /* triose phosphate isomerase로 하나가 dihydroxyacetone phosphate가 되고, 둘이 아래 원을 따라 와서 aldolase로 C6 */
    const pB = [...from(B3.pts(), POOL[1]), [XD4, 830], ...F4L.pts()];
    const pA = [...from(B4.pts(), POOL[0], 3), [606, 790], ...F4R.pts()];
    const dB = +(lenOf([POOL[1], ...pB]) / V).toFixed(2), dA = +(lenOf([POOL[0], ...pA]) / V).toFixed(2);
    mv(B, pB, 0.7, { d: dB }); mv(A, pA, 0.7 + dB - dA, { d: dA });
    const tm = 0.7 + dB + 0.15;
    B.hide({ at: tm }); A.as(T('C6'), { at: tm, pop: true });
    const tF = mv(A, [[XF, 744], [XF, 700], SF], tm + 0.45, { d: 1.0 });
    wF.show({ at: tF - 0.8 }); mv(wF, hydI(SF), tF - 0.75, { d: 0.75, curve: true }); wF.hide({ at: tF + 0.02 });
    piF.show({ at: tF + 0.25 }); mv(piF, hydO(SF), tF + 0.3, { d: 0.8, curve: true, out: true });
    mv(A, [[XF, 652], sF6], tF + 0.6, { d: 1.0 });
  }, { hl: [330, 598, 350, 256], keep: true });
  /* 5. 재생 ②: C6 + C3 → C4 + C5 (transketolase, 탄소 2개) */
  g.S(5, () => {
    draw(B2, 'half');
    M(XC, L5, 'glyceraldehyde\n3-phosphate', 'C3', OR);
    draw(BR5.low(), 'ink', false); draw(BR5.UL); draw(BR5.UR);
    en(400, 594, 'transketolase');
    M(XC, L4, 'erythrose\n4-phosphate', 'C4', { blank: true, cb: true, calts: ['4'] });
    M(XF, L4, 'xylulose\n5-phosphate', 'C5', { blank: true, cb: true, calts: ['5'] }); g.N(5, 400, 510);
    /* transketolase: fructose 6-phosphate의 탄소 2개(C2)가 glyceraldehyde 3-phosphate로. C6 → C4, C3 → C5 */
    const pC = [...from(B2.pts(), POOL[2]), [XC, 640], ...stopAt(BR5.L.pts(), A5[0] - 22)];
    const tC = mv(Cc, pC, 0.4);
    mv(A, stopAt(BR5.R.pts(), A5[0] + 22), tC - 1.0, { d: 1.0 });
    const tx = tC + 0.35;
    fr5.p = A.p; fr5.show({ at: tx }); A.as(T('C4'), { at: tx });
    mv(fr5, [Cc.p], tx + 0.15, { d: 1.0 }); fr5.hide({ at: tx + 1.2 }); Cc.as(T('C5'), { at: tx + 1.2, pop: true });
    mv(A, [A5, ...BR5.UL.pts().slice(1), [XC, 470], sE4], tx + 1.6, { d: 1.4 });
    mv(Cc, [A5, ...BR5.UR.pts().slice(1), [XF, 470], sX2], tx + 2.1, { d: 1.4 });
  }, { hl: [262, 466, 294, 165], keep: true });
  /* 6. 재생 ③: C4 + C3 → C7 (aldolase, 탄소 3개), 물 하나가 들어가고 Pᵢ 하나가 나가 sedoheptulose 7-phosphate */
  g.S(6, () => {
    draw(B1, 'half');
    M(XB, L4, 'dihydroxyacetone\nphosphate', 'C3', OR);
    draw(F6L, 'ink', false); draw(F6R, 'ink', false); draw(path(M6).L([XS, 418])); en(238, 424, 'aldolase', 'e');
    M(XS, L3, 'sedoheptulose 1,7-bisphosphate', 'C7', { blank: true, cb: true, calts: ['7'] });
    draw(path([XS, 376]).L([XS, 327])); hyd(SB); en(234, 351, 'sedoheptulose\n1,7-bisphosphatase', 'e');
    M(XS, L2, 'sedoheptulose\n7-phosphate', 'C7', { blank: true, cb: true, calts: ['7'] }); g.N(6, 150, 432);
    /* triose phosphate isomerase로 dihydroxyacetone phosphate가 되어 온다. aldolase: C4 + C3 → C7 */
    const pD = [...from(B1.pts(), POOL[3]), [XB, 500], ...F6L.pts()];
    const dD = +(lenOf([POOL[3], ...pD]) / V).toFixed(2);
    mv(D, pD, 0.7, { d: dD });
    mv(A, F6R.pts(), 0.7 + dD - 0.9, { d: 0.9 });
    const tm = 0.7 + dD + 0.15;
    D.hide({ at: tm }); A.as(T('C7'), { at: tm, pop: true });
    const tS = mv(A, [[XS, 418], [XS, 376], SB], tm + 0.45, { d: 1.0 });
    wS.show({ at: tS - 0.8 }); mv(wS, hydI(SB), tS - 0.75, { d: 0.75, curve: true }); wS.hide({ at: tS + 0.02 });
    piS.show({ at: tS + 0.25 }); mv(piS, hydO(SB), tS + 0.3, { d: 0.8, curve: true, out: true });
    mv(A, [[XS, 327], sS7], tS + 0.6, { d: 1.0 });
  }, { hl: [116, 254, 248, 288], keep: true });
  /* 7. 재생 ④: C7 + C3 → C5 + C5 (transketolase) */
  g.S(7, () => {
    draw(B0, 'half');
    M(XA, L2, 'glyceraldehyde\n3-phosphate', 'C3', OR);
    draw(BR7.low(), 'ink', false); draw(BR7.UL); draw(BR7.UR);
    en(182, 254, 'transketolase');
    M(XA, L1, 'ribose\n5-phosphate', 'C5', { blank: true, cb: true, calts: ['5'] });
    M(XS, L1, 'xylulose\n5-phosphate', 'C5'); g.N(7, 182, 160);
    /* transketolase: sedoheptulose 7-phosphate의 탄소 2개가 glyceraldehyde 3-phosphate로. C7 → C5, C3 → C5 */
    const pE = [...from(B0.pts(), POOL[4]), [XA, 300], ...stopAt(BR7.L.pts(), A7[0] - 22)];
    const tE = mv(E, pE, 0.4, { v: 380 });
    mv(A, stopAt(BR7.R.pts(), A7[0] + 22), tE - 1.0, { d: 1.0 });
    const tx = tE + 0.35;
    fr7.p = A.p; fr7.show({ at: tx }); A.as(T('C5'), { at: tx });
    mv(fr7, [E.p], tx + 0.15, { d: 1.0 }); fr7.hide({ at: tx + 1.2 }); E.as(T('C5'), { at: tx + 1.2, pop: true });
    mv(A, [A7, ...BR7.UL.pts().slice(1), [XA, 160], sR5], tx + 1.6, { d: 1.4 });
    mv(E, [A7, ...BR7.UR.pts().slice(1), [XS, 160], sX1], tx + 2.1, { d: 1.4 });
  }, { hl: [58, 124, 246, 204], keep: true });
  g.MARK(8, 470, 200, 172, 96);
  /* 8. C5 셋 → ribulose 5-phosphate 셋 → ATP 하나씩(phosphoribulose kinase) → ribulose 1,5-bisphosphate 셋 */
  g.S(8, () => {
    draw(pIso); en(230, 36, 'phosphopentose isomerase');
    draw(pEpi); en(300, 134, 'phosphopentose\nepimerase', 's');
    draw(pEpi2); en(488, 282, 'phosphopentose epimerase', 's');
    M(XR5, L0, 'ribulose 5-phosphate', '3 × C5', { blank: true, cb: true, calts: ['3C5', '3 C5', 'C5'] });
    draw(pKin);
    g.P(`M${f1(KP(54, -20))}Q${f1(KP(0, -16))} ${f1(SK)}Q${f1(KP(0, 16))} ${f1(KP(54, 20))}`, { c: 's-pen', m: 'pen' });
    g.CMP(() => {
      g.L(KP(54, -20)[0] - 4, KP(54, -20)[1] + 4, '3 ATP', { a: 'e', s: 's', b: true, c: 'pen', alts: ['3', '3ATP', '3 ATP → 3 ADP'] });
      g.T(KP(54, 20)[0] + 4, KP(54, 20)[1] + 4, '3 ADP', { a: 's', s: 's', b: true, c: 'mute' });
    });
    en(690, 84, 'phosphoribulose kinase', 's'); g.N(8, 540, 30);
    /* 셋이 ribulose 5-phosphate로 모이고, 하나씩 ATP 하나를 받아 ribulose 1,5-bisphosphate가 되어 위 원을 따라 처음 자리로 */
    const g1 = mv(A, [...pIso.pts().slice(1), [392, 84], topF(0)], 0.3, { v: 260 });
    mv(E, [...pEpi.pts().slice(1), topF(1)], 0.5, { v: 260 });
    mv(Cc, [...pEpi2.pts().slice(1, -12), topF(2)], 0.4, { v: 260 });
    const kIn = path(on(-78.5)).E(E0, -78.5, -66).pts();
    [[Cc, 2, 0], [E, 1, 1], [A, 0, 2]].forEach(([x, i, j]) => {
      const s0 = g1 + 0.5 + 1.6 * j;
      const tK = mv(x, [[496, 92], [524, 70], ...kIn], s0, { d: 1.1, curve: true });
      atp3[j].show({ at: tK - 0.85 }); mv(atp3[j], [KP(54, -20), KP(14, -13), SK], tK - 0.8, { d: 0.8, curve: true });
      mv(atp3[j], [KP(14, 13), KP(54, 20), KP(66, 22)], tK + 0.15, { d: 0.75, curve: true, as: 'adp', out: true });
      mv(x, [[SK[0] - 2, 104], topR(j)], tK + 0.4, { d: 0.9, curve: true });
    });
  }, { hl: [158, 14, 672, 182], keep: true });
  /* 9. 전체식 */
  g.S(9, () => {
    g.R(24, 920, 952, 48, { r: 14, c: 's-ink f-lsoft' });
    g.T(500, 941, '6 CO₂ + 18 ATP + 12 NADPH + 12 H₂O → C₆H₁₂O₆ + 18 ADP + 18 Pᵢ + 12 NADP⁺ + 6 H⁺', { s: 's', b: true, c: 'pen' });
    g.T(500, 959, '위 그림은 한 바퀴(CO₂ 3, ATP 9, NADPH 6 → triose phosphate 1). hexose 하나는 두 바퀴', { s: 's', b: true }); g.N(9, 40, 920);
  }, { hl: [16, 914, 968, 60], keep: true });
}, '수업 슬라이드(Figure 20.11)처럼 한 바퀴 도는 원으로 그리고, 분자마다 탄소 수를 적었어요. 오른쪽 원을 따라 내려가며 고정과 환원이에요. 주황 C3는 재생에 쓰일 triose phosphate 다섯 개예요. 쓰이는 단계가 되면 아래 원을 따라 그 자리로 가고, 재생은 가운데를 아래에서 위로 올라가요.', {
  src: '슬라이드 8 p.7 · Figure 20.11 (Detailed overview)',
  steps: [
    ['고정: 3 × C5 + 3 CO₂ → 6 × C3', '[[rubisco]]가 [[ribulose 1,5-bisphosphate]] 3분자(탄소 15)에 CO₂를 하나씩 붙여요. 생긴 C6에 물이 하나 들어가면 둘로 쪼개져 [[3-phosphoglycerate]] **6개**(탄소 18)가 돼요.'],
    ['환원: 6 ATP, 6 NADPH', '3-phosphoglycerate 하나마다 ATP가 하나씩 와요. phosphoglycerate kinase가 인산을 붙여 [[1,3-bisphosphoglycerate]]가 돼요. 이어서 glyceraldehyde 3-phosphate dehydrogenase가 NADPH 하나로 환원해 [[glyceraldehyde 3-phosphate]]가 되고, Pᵢ 하나가 떨어져요. 여섯 개 모두 이렇게 되고, 탄소는 그대로 18개예요.'],
    ['하나는 밖으로, 다섯은 재생으로', 'triose phosphate **1개**(탄소 3)가 회로 밖으로 나가요. 슬라이드는 이것을 dihydroxyacetone phosphate로 그렸어요. 나머지 **5개**(탄소 15)는 ribulose 1,5-bisphosphate 3개로 돌아가요. 이 다섯은 여기서 기다렸다가, 쓰이는 단계가 되면 아래 원을 따라 재생 자리로 가요.'],
    ['재생 ①: C3 + C3 → C6', '기다리던 C3 둘이 아래 원을 따라 와요. 그중 하나는 triose phosphate isomerase로 dihydroxyacetone phosphate가 된 것이에요. [[aldolase]]가 glyceraldehyde 3-phosphate와 dihydroxyacetone phosphate를 붙여 [[fructose 1,6-bisphosphate]](C6)를 만들어요. fructose 1,6-bisphosphatase가 물 하나로 인산을 떼면 [[fructose 6-phosphate]](C6)가 돼요.'],
    ['재생 ②: C6 + C3 → C4 + C5', 'glyceraldehyde 3-phosphate 하나가 아래 원을 따라 와요. [[transketolase]]가 fructose 6-phosphate의 탄소 **2개**를 glyceraldehyde 3-phosphate로 옮겨요. 그러면 C4인 [[erythrose 4-phosphate]]와 C5인 [[xylulose 5-phosphate]]가 생겨요.'],
    ['재생 ③: C4 + C3 → C7', 'dihydroxyacetone phosphate 하나가 아래 원을 따라 와요. [[aldolase]]가 erythrose 4-phosphate에 dihydroxyacetone phosphate의 탄소 **3개**를 붙여 [[sedoheptulose 1,7-bisphosphate]](C7)를 만들어요. sedoheptulose 1,7-bisphosphatase가 물 하나로 인산을 떼면 [[sedoheptulose 7-phosphate]](C7)가 돼요.'],
    ['재생 ④: C7 + C3 → C5 + C5', '마지막 glyceraldehyde 3-phosphate가 원을 따라 가장 멀리 와요. transketolase가 sedoheptulose 7-phosphate의 탄소 2개를 glyceraldehyde 3-phosphate로 옮겨요. 그러면 [[ribose 5-phosphate]]와 xylulose 5-phosphate가 생겨요. 둘 다 C5예요.'],
    ['C5 셋 → ribulose 1,5-bisphosphate 셋', 'ribose 5-phosphate는 [[phosphopentose isomerase]]로, xylulose 5-phosphate 2개는 [[phosphopentose epimerase]]로 바뀌어요. 그러면 [[ribulose 5-phosphate]]가 3개(3 × C5) 생겨요. [[phosphoribulose kinase]]가 하나에 ATP 하나씩 써서 ribulose 1,5-bisphosphate로 되돌려요. 셋이 위 원을 따라 처음 자리로 돌아가요.'],
    ['전체식: 두 바퀴 = hexose', '한 바퀴에 CO₂ 3, ATP 9(6 + 3), NADPH 6이 들어 triose phosphate 1개가 나와요. 물은 한 바퀴에 5개(rubisco 3, bisphosphatase 2)가 들어가요. 두 바퀴의 10개에 hexose를 만들 때의 2개를 더하면 전체식의 12개예요. 두 바퀴: 6 CO₂ + 18 ATP + 12 NADPH + 12 H₂O → C₆H₁₂O₆ + 18 ADP + 18 Pᵢ + 12 NADP⁺ + 6 H⁺.'],
  ],
});

/* ───────── 20.1f Sucrose 합성 (Figure 20.12) ───────── */
def('sucrose', 'Sucrose 합성: triose phosphate → sucrose (Figure 20.12)', 940, 420, (g) => {
  g.R(30, 60, 220, 250, { r: 22, c: 's-ink f-lsoft' }); g.T(140, 88, 'chloroplast', { b: true, c: 'mute' });
  g.T(140, 156, 'Calvin cycle', { b: true }); g.T(140, 178, '(stroma)', { s: 's', c: 'mute' }); g.T(140, 268, 'starch로 저장 (감자)', { s: 's', c: 'mute' });
  g.T(620, 50, 'cytoplasm', { b: true, c: 'mute' });
  /* 배우: Calvin cycle에서 남은 triose phosphate 둘(C3 + C3)이 fructose 6-phosphate(C6)가 되고, UDP-glucose의 glucose(C6)와 붙어 sucrose(C12) */
  const K = (t, r = 16, c = 'lime') => ({ t, c, r, big: true });
  const ta = g.ACT(K('C3'), 96, 216), tb = g.ACT(K('C3'), 184, 216);
  const glc = g.ACT(K('C6', 18, 'half'), 578, 130, { hide: true });
  const udp = g.ACT({ t: 'UDP', c: 'ink', pill: true }, 620, 130, { hide: true });
  const pi = g.ACT('pi', 470, 300, { hide: true });
  g.S(1, () => {
    g.A(252, 160, 340, 160, { c: 's-ink' }); g.T(296, 146, 'triose phosphate', { s: 's', b: true }); g.L(420, 165, 'fructose 6-phosphate', { b: true }); g.N(1, 296, 196);
    /* triose phosphate 둘이 chloroplast 밖으로 나와 하나로(C6) */
    const lane = [[244, 168], [330, 168], [420, 130]];
    ta.go(lane, { at: 0, d: 1.4, curve: true });
    tb.go(lane, { at: 0.5, d: 1.4, curve: true });
    tb.hide({ at: 1.95 }); ta.as(K('C6', 18), { at: 1.95 });
  }, { hl: [244, 122, 258, 72], keep: true });
  g.S(2, () => {
    g.T(506, 165, '+', { b: true }); g.L(580, 165, 'UDP-glucose', { b: true });
    g.A(500, 186, 500, 250, { c: 's-ink' }); g.L(512, 222, 'sucrose 6-phosphate synthase', { b: true, s: 's', c: 'pen', a: 's', alts: ['sucrose-6-phosphate synthase'] });
    g.L(480, 280, 'sucrose 6-phosphate', { b: true }); g.T(560, 280, '+ UDP', { b: true, a: 's' }); g.N(2, 660, 150);
    /* UDP-glucose가 와서 glucose를 넘기고 UDP만 떨어진다: C6 + C6 → C12 */
    glc.show({ at: 0.1 }); udp.show({ at: 0.2 });
    glc.go([[456, 130]], { at: 0.6, d: 0.8 }); udp.go([[497, 130]], { at: 0.6, d: 0.8 });
    glc.hide({ at: 1.5 }); ta.as(K('C12', 21), { at: 1.5 });
    ta.go([[466, 160], [496, 198], [494, 228], [480, 240]], { at: 1.7, d: 1.1, curve: true });
    udp.go([[560, 178], [578, 254]], { at: 1.7, d: 1.1, curve: true, out: true });
  }, { hl: [340, 130, 380, 170], keep: true });
  g.S(3, () => {
    g.A(480, 296, 480, 340, { c: 's-ink' }); g.T(492, 322, '− Pᵢ', { s: 's', a: 's' }); g.L(480, 362, 'sucrose', { b: true, s: 'l' }); g.T(480, 386, '사탕수수와 사탕무에 저장', { s: 's', c: 'mute' }); g.N(3, 580, 350);
    /* 인산이 떨어져 sucrose */
    ta.go([[470, 300]], { at: 0.1, d: 0.6 });
    pi.show({ at: 0.75 }); pi.go([[530, 318]], { at: 0.85, d: 0.6, out: true });
    ta.go([[408, 350]], { at: 0.9, d: 0.7 });
  }, { hl: [380, 290, 220, 110], keep: true });
}, 'Figure 20.12를 따라 그렸어요. sucrose는 cytoplasm에서, starch는 chloroplast에서 만들어요.', {
  src: '슬라이드 8 p.7 · Figure 20.12',
  steps: [
    ['Triose phosphate → fructose 6-phosphate', 'Calvin cycle에서 남은 triose phosphate가 chloroplast 밖(cytoplasm)으로 나와 [[fructose 6-phosphate]]가 돼요.'],
    ['+ UDP-glucose → sucrose 6-phosphate', '[[sucrose 6-phosphate synthase]]가 fructose 6-phosphate와 [[UDP-glucose]]를 붙여 sucrose 6-phosphate와 UDP를 만들어요.'],
    ['→ Sucrose', '인산이 떨어져 [[sucrose]]. 사탕수수는 sucrose로, 감자는 chloroplast의 starch로 저장해요.'],
  ],
});

/* ───────── 20.2 C4 pathway (슬라이드 p.8) ───────── */
def('c4', 'C4 pathway: mesophyll에서 bundle-sheath로 CO₂ 나르기', 1040, 590, (g) => {
  g.T(56, 62, 'air', { b: true, c: 'mute' });
  g.R(120, 40, 410, 340, { r: 36, c: 's-ink f-paper' }); g.T(325, 66, 'mesophyll cell', { b: true, c: 'mute' });
  g.R(560, 40, 450, 340, { r: 36, c: 's-ink f-paper' }); g.T(785, 66, 'bundle-sheath cell', { b: true, c: 'mute' });
  g.E(330, 252, 178, 92, { c: 's-mute s-thin f-lsoft' }); g.E(796, 244, 184, 104, { c: 's-mute s-thin f-lsoft' });
  /* 배우: 공기의 CO₂, mesophyll의 phosphoenolpyruvate(C3), ATP. C4 산이 CO₂를 bundle-sheath로 날라 놓고 C3로 돌아온다 */
  const K = (t) => ({ t, c: 'lime', r: 16, big: true });
  const co2 = g.ACT('co2', 52, 142);
  const sk = g.ACT(K('C3'), 240, 300);
  const co2b = g.ACT('co2', 642, 214, { hide: true });
  const atp = g.ACT('atp', 420, 250, { hide: true });
  g.S(1, () => {
    g.C(900, 196, 50, { c: 's-ink f-lime' }); g.L(900, 192, 'Calvin cycle', { b: true, s: 's' }); g.T(900, 210, '(rubisco)', { s: 's', c: 'mute' }); g.N(1, 984, 118);
  }, { hl: [556, 36, 458, 348], keep: true });
  g.S(2, () => {
    g.CMP(() => { g.T(60, 146, 'CO₂', { b: true }); g.T(170, 146, 'CO₂', { b: true, c: 'pen' }); }); g.A(80, 142, 146, 142);
    g.A(192, 142, 234, 176, { c: 's-pen', m: 'pen', bend: -16 });
    g.L(240, 330, 'phosphoenolpyruvate', { b: true, alts: ['PEP'] }); g.T(240, 350, '(C3)', { s: 's', c: 'mute' });
    g.A(240, 312, 240, 128);
    g.L(240, 112, 'oxaloacetate', { b: true }); g.T(300, 112, '(C4)', { a: 's', s: 's', c: 'mute' });
    g.A(334, 108, 396, 108); g.L(424, 112, 'malate', { b: true }); g.N(2, 150, 98);
    /* 공기의 CO₂가 들어와 phosphoenolpyruvate(C3)에 붙어 oxaloacetate(C4) → malate(C4) */
    co2.go([[176, 142]].concat(bendPts([192, 142], [234, 176], -16)), { at: 0, d: 1.4, curve: true });
    sk.go([[240, 200]], { at: 0.5, d: 0.9 });
    co2.go([[240, 200]], { at: 1.5, d: 0.3, out: true });
    sk.as(K('C4'), { at: 1.8 });
    sk.go([[240, 84]], { at: 1.9, d: 0.8 });
    sk.go([[424, 82]], { at: 3.0, d: 1.0 });
  }, { hl: [44, 86, 420, 280], keep: true });
  g.S(3, () => {
    g.A(452, 108, 612, 108); g.T(642, 112, 'malate', { b: true }); g.N(3, 545, 140);
    /* malate가 bundle-sheath cell로 */
    sk.go([[642, 82]], { at: 0.1, d: 1.4 });
  }, { hl: [446, 78, 226, 50], keep: true });
  g.S(4, () => {
    g.A(642, 126, 642, 312); g.L(642, 330, 'pyruvate', { b: true }); g.T(678, 330, '(C3)', { a: 's', s: 's', c: 'mute' });
    g.A(650, 214, 766, 236, { c: 's-pen', m: 'pen', bend: 16 }); g.CMP(() => g.T(790, 242, 'CO₂', { b: true, c: 'pen' })); g.A(810, 232, 852, 214, { c: 's-pen', m: 'pen' });
    g.T(790, 300, 'rubisco 둘레 CO₂ ↑', { s: 's', b: true, c: 'ok' }); g.N(4, 690, 168);
    /* CO₂를 떼어 내 rubisco 둘레에 모으고, 남은 C3(pyruvate)는 아래로 */
    sk.go([[642, 214]], { at: 0.1, d: 0.9 });
    co2b.show({ at: 1.0 }); sk.as(K('C3'), { at: 1.0 });
    co2b.go(bendPts([650, 214], [766, 236], 16).slice(1).concat([[852, 214], [880, 228]]), { at: 1.1, d: 1.6, curve: true });
    sk.go([[642, 296]], { at: 1.2, d: 0.8 });
  }, { hl: [600, 120, 380, 230], keep: true });
  g.S(5, () => {
    g.A(610, 326, 472, 326); g.T(442, 330, 'pyruvate', { b: true });
    g.A(410, 326, 318, 326); g.P('M392 296 Q362 342 330 296', { c: 's-pen', m: 'pen' });
    g.T(398, 286, 'ATP + Pᵢ', { s: 's', b: true, c: 'pen' }); g.T(338, 286, 'AMP + PPᵢ', { s: 's', b: true }); g.N(5, 545, 300);
    /* pyruvate가 mesophyll로 돌아가 ATP를 써서 phosphoenolpyruvate로(ATP는 AMP까지) */
    sk.go([[452, 300]], { at: 0, d: 1.2 });
    atp.show({ at: 0.4 });
    atp.go([[392, 296], [377, 312], [362, 318]], { at: 0.9, d: 0.6, curve: true });
    sk.go([[364, 312]], { at: 1.2, d: 0.4 });
    atp.as({ t: 'AMP', c: 'ink', pill: true }, { at: 1.7 });
    atp.go([[346, 312], [330, 296], [296, 258]], { at: 1.8, d: 0.8, curve: true, out: true });
    sk.go([[240, 300]], { at: 2.0, d: 1.0 });
  }, { hl: [309, 266, 301, 80], keep: true });
  g.S(6, () => {
    g.R(40, 404, 960, 170, { r: 16, c: 's-ink f-sheet' });
    g.T(520, 434, 'CO₂ 1개 운반: CO₂ (mesophyll) + ATP + 2 H₂O → CO₂ (bundle-sheath) + AMP + 2 Pᵢ + 2 H⁺', { s: 's', b: true });
    const t = 'hexose 1개 = CO₂ 6개 → ATP 18 + 6 =';
    g.T(520, 474, t, { a: 'e', b: true }); g.L(530, 474, '24', { a: 's', b: true, s: 'l' }); g.T(566, 474, '(교수 기준)', { a: 's', s: 's', b: true, c: 'pen' });
    g.T(520, 510, '슬라이드 식: 6 CO₂ + 30 ATP + 12 NADPH + 24 H₂O → C₆H₁₂O₆ + 30 ADP + 30 Pᵢ + 12 NADP⁺ + 18 H⁺', { s: 's', c: 'mute' });
    g.T(520, 534, '(ATP → AMP를 ATP 2개분으로 센 값 → 답안은 교수 기준 24)', { s: 's', c: 'mute' }); g.N(6, 62, 420);
  }, { hl: [32, 396, 976, 186], keep: true });
}, '슬라이드 p.8 그림을 따라 그렸어요. 이것을 빼고 Calvin cycle을 쓰면 10점 만점에 6.7점이라고 했어요. 총 ATP는 교수 기준 24로 써요.', {
  src: '슬라이드 8 p.8',
  steps: [
    ['Calvin cycle은 안쪽 세포에', 'Calvin cycle(rubisco)은 안쪽 [[bundle-sheath cell]]에서 돌아요. 바깥 mesophyll cell이 CO₂를 붙잡아 안으로 날라요. 그래서 rubisco 둘레의 CO₂가 진해지고(concentrating), 열대 식물의 광합성이 빨라져요.'],
    ['Mesophyll: CO₂ + C3 → C4', '공기의 CO₂가 [[phosphoenolpyruvate]](C3)에 붙어 [[oxaloacetate]](C4)가 되고, 곧 [[malate]](C4)가 돼요. 그래서 “C4” pathway예요.'],
    ['Malate → bundle-sheath', 'malate가 세포 사이 채널을 지나 bundle-sheath cell로 가요.'],
    ['CO₂를 풀어 Calvin cycle로', 'malate에서 **CO₂**가 떨어져 [[pyruvate]](C3)가 돼요. 풀려난 CO₂가 바로 옆 Calvin cycle로 들어가요. 그래서 O₂와의 경쟁에서 CO₂가 유리해져요.'],
    ['Pyruvate → phosphoenolpyruvate (ATP)', 'pyruvate는 mesophyll로 돌아와 **ATP + Pᵢ → AMP + PPᵢ**를 쓰며 phosphoenolpyruvate로 되살아나요. 이제 다음 CO₂를 받을 수 있어요.'],
    ['값: CO₂ 1개 = ATP 1개', 'CO₂(mesophyll) + ATP + 2 H₂O → CO₂(bundle-sheath) + AMP + 2 Pᵢ + 2 H⁺. hexose 1개 = CO₂ 6개 → ATP **18 + 6 = 24**(교수 기준). 슬라이드 식 30은 ATP → AMP를 2개분으로 센 값이에요.'],
  ],
});

/* ───────── 20.3 Pentose phosphate pathway (Figure 20.18) ───────── */
def('ppp', 'Pentose phosphate pathway: Calvin cycle의 역방향 (Figure 20.18)', 1000, 975, (g) => {
  const { draw, actor, mv } = stage(g, 300);
  const M = (x, y, name, cnt, o = {}) => {
    (o.blank ? g.L : g.T)(x, y, name, { b: true, alts: o.alts || [] });
    if (cnt) g.T(x, y + 21, cnt, { s: 's', b: true, mono: true, c: 'pen' });
  };
  const en = (x, y, s, a = 'm', o = {}) => g.T(x, y, s, { a, s: 's', c: 'mute', ...o });   // 효소 이름
  const T = (t, c = 'lime', r = 11) => ({ t, c, r });
  /* 슬라이드 Figure 20.18의 세 부분을 한 길로 잇는다. Phase 1(part 1)은 ribulose 5-phosphate로 곧게 내려오고,
     part 3는 part 2의 마지막 줄(fructose 6-phosphate, erythrose 4-phosphate, xylulose 5-phosphate)에서 이어진다 */
  const XL = 230, XM = 470, XR = 760;
  const YG = 58, YR = 352, Y1 = 486, Y2 = 632, Y3 = 778, Y4 = 924;
  const S1 = [XM, 140], S2 = [XM, 216], S3 = [XM, 292];   // glucose 6-phosphate dehydrogenase, lactonase, 6-phosphogluconate dehydrogenase
  const under = (x, y) => [x, y + 42];   // 이름 아래: 다음 화살표가 시작하는 곳에서 기다린다
  const head = (x, y) => [x, y - 26];    // 이름 위: 들어오는 화살표 끝
  const down = (x, y) => path(head(x, y)).L(under(x, y)).pts().slice(1);   // 화살표 끝에서 이름을 지나 아래로

  /* ───── 길 ───── */
  const pMain = path([XM, 90]).L(head(XM, YR));
  const main = pMain.pts();
  const seg = (y0, y1) => main.filter((p) => p[1] > y0 + 0.1 && p[1] <= y1 + 0.1);
  /* 옆 고리: 내려가는 화살표 오른쪽에서 NADP⁺가 들어오고 NADPH가 나간다(슬라이드의 휘어진 화살표) */
  const arc = (s) => ({ i: path([s[0] + 60, s[1] - 20]).Q([s[0], s[1] - 16], s), o: path(s).Q([s[0], s[1] + 16], [s[0] + 60, s[1] + 20]) });
  const drawArc = (s) => draw(path([s[0] + 60, s[1] - 20]).Q([s[0], s[1] - 16], s).Q([s[0], s[1] + 16], [s[0] + 60, s[1] + 20]), 'pen');
  const A1 = arc(S1), A3 = arc(S3);
  const W2 = path([S2[0] + 44, S2[1] - 14]).Q([S2[0], S2[1] - 12], S2);   // lactonase로 들어오는 물
  const RL = [XM - 50, YR + 42], RC = [XM, YR + 42], RR = [XM + 50, YR + 42];
  const pIso = path([RL[0], YR + 34]).C([RL[0] - 70, YR + 36], [XL, YR + 66], head(XL, Y1));
  const pEpi = path([XM, YR + 34]).L(head(XM, Y1));
  const pLong = path([RR[0], YR + 34]).C([600, 470], [XR, 560], head(XR, Y3));
  const BR1 = bridge(XL, XM, Y1 + 34, [350, 565], Y2 - 26), BR2 = bridge(XL, XM, Y2 + 34, [350, 711], Y3 - 26), BR3 = bridge(XM, XR, Y3 + 34, [615, 857], Y4 - 26);
  const drawBridge = (b) => { draw(b.low(), 'ink', false); draw(b.UL); draw(b.UR); };
  const half = (b) => b.R.pts().slice(0, Math.round(b.R.pts().length / 2) + 1);   // 주는 쪽은 팔 가운데에서 기다린다

  /* ───── 배우: 분자 하나하나를 탄소 수로 ───── */
  const g6 = [0, 1, 2].map((i) => actor(T('C6'), [XM + 26 - 26 * i, 30]));   // 오른쪽 것부터 떠난다
  const hid = (kind, p) => actor(kind, p, { hide: true });
  const nad1 = [0, 1, 2].map(() => hid('nadp', [S1[0] + 74, S1[1] - 21])), nad3 = [0, 1, 2].map(() => hid('nadp', [S3[0] + 74, S3[1] - 21]));
  const w2 = [0, 1, 2].map(() => hid('w', W2.pts()[0])), co2 = [0, 1, 2].map(() => hid('co2', S3));
  const slot = (s, i) => [XM + 236 - 52 * i, s[1] + 20];   // 생긴 NADPH가 쌓이는 자리. 먼 자리부터
  const stop = (b) => half(b)[half(b).length - 1];
  const frag = [hid(T('C2', 'lime', 10), stop(BR1)), hid(T('C3', 'lime', 10), stop(BR2)), hid(T('C2', 'lime', 10), stop(BR3))];   // 주는 쪽에서 떨어져 나오는 조각
  /* transketolase와 transaldolase: 받는 쪽은 꼭짓점까지, 주는 쪽은 팔 가운데까지 와서 조각을 넘긴다.
     받는 쪽이 먼저 산물 화살표로 떠나고, 주는 쪽은 그 뒤 꼭짓점을 지나 제 산물 화살표로 */
  const transfer = (b, acc, don, fr, t0, cAcc, cDon, accTo, donTo) => {
    const pa = from(b.L.pts(), acc.p, 1), pd = from(half(b), don.p, 1);
    const tA = mv(acc, pa, t0, { d: 1.3 });
    mv(don, pd, tA - 0.9, { d: 0.9 });
    const tx = tA + 0.35;
    fr.p = don.p; fr.show({ at: tx }); don.as(T(cDon), { at: tx });
    mv(fr, [acc.p], tx + 0.15, { d: 1.0 }); fr.hide({ at: tx + 1.2 }); acc.as(T(cAcc), { at: tx + 1.2, pop: true });
    const t1 = mv(acc, accTo, tx + 1.6, { d: 1.4 });
    const t2 = mv(don, [...from(b.R.pts(), don.p, 1), ...donTo], tx + 2.3, { d: 1.7 });
    return Math.max(t1, t2);
  };

  /* 1. Phase 1: glucose 6-phosphate 하나에 NADP⁺ 둘, 물 하나. 세 번 */
  g.S(1, () => {
    g.T(30, 40, 'Phase 1 (oxidative)', { a: 's', b: true, c: 'pen' });
    g.T(30, 64, 'glucose 6-phosphate 하나마다', { a: 's', s: 's', c: 'mute' });
    M(XM, YG, 'glucose 6-phosphate', '3 × C6 = 18 C', { blank: true });
    g.L(30, 88, '2 NADP⁺ → 2 NADPH', { a: 's', s: 's', b: true, c: 'pen', alts: ['2 NADPH', 'NADPH'] });
    g.T(30, 110, '+ CO₂', { a: 's', s: 's', b: true, c: 'red' });
    draw(pMain); drawArc(S1); drawArc(S3); draw(W2, 'ink', false);
    g.T(W2.pts()[0][0] + 16, S2[1] - 10, 'H₂O', { a: 's', s: 's', b: true });
    en(XM - 30, S1[1] + 4, 'glucose 6-phosphate\ndehydrogenase', 'e'); en(XM - 30, S2[1] + 4, 'lactonase', 'e'); en(XM - 30, S3[1] + 4, '6-phosphogluconate\ndehydrogenase', 'e');
    g.T(XM - 16, 182, '6-phosphoglucono-δ-lactone', { a: 'e', s: 's' }); g.T(XM - 16, 258, '6-phosphogluconate', { a: 'e', s: 's' });
    M(XM, YR, 'ribulose 5-phosphate', '3 × C5 = 15 C', { blank: true }); g.N(1, 400, 22);
    const rest = [RR, RL, RC];
    g6.forEach((c, i) => {
      const s0 = 0.4 + 1.5 * i;
      const a1 = mv(c, [...path(c.p).C([c.p[0], 58], [XM, 64], [XM, 90]).pts().slice(1), ...seg(90, S1[1])], s0, { d: 1.1 });
      nad1[i].show({ at: a1 - 0.85 }); mv(nad1[i], A1.i.pts(), a1 - 0.8, { d: 0.8 });
      mv(nad1[i], [...A1.o.pts().slice(1), slot(S1, i)], a1 + 0.15, { v: 200, min: 0.8, as: 'nadph' });
      const a2 = mv(c, seg(S1[1], S2[1]), a1 + 0.45, { d: 0.8 });
      w2[i].show({ at: a2 - 0.8 }); mv(w2[i], W2.pts().slice(1), a2 - 0.75, { d: 0.75 }); w2[i].hide({ at: a2 + 0.1 });
      const a3 = mv(c, seg(S2[1], S3[1]), a2 + 0.4, { d: 0.8 });
      nad3[i].show({ at: a3 - 0.85 }); mv(nad3[i], A3.i.pts(), a3 - 0.8, { d: 0.8 });
      mv(nad3[i], [...A3.o.pts().slice(1), slot(S3, i)], a3 + 0.15, { v: 200, min: 0.8, as: 'nadph' });
      co2[i].show({ at: a3 + 0.5 }); mv(co2[i], [...A3.o.pts().slice(1), [S3[0] + 76, S3[1] + 21]], a3 + 0.55, { d: 0.8, out: true });
      c.as(T('C5'), { at: a3 + 0.5, pop: true });
      const r = rest[i];
      mv(c, [...seg(S3[1], YR - 26), ...path(head(XM, YR)).C([XM, YR], [r[0], r[1] - 30], r).pts().slice(1)], a3 + 0.9, { d: 1.3 });
    });
  }, { hl: [290, 10, 450, 402], keep: true });
  g.MARK(1, 18, 18, 176, 104);
  /* 2. ribulose 5-phosphate → ribose 5-phosphate(isomerase), xylulose 5-phosphate(epimerase). 셋째는 쓰일 때까지 기다린다 */
  g.S(2, () => {
    g.T(30, 446, 'Phase 2 (nonoxidative)', { a: 's', b: true, c: 'ok' });
    draw(pIso); draw(pEpi);
    en(285, 380, 'phosphopentose isomerase'); en(XM - 10, 446, 'phosphopentose epimerase', 'e');
    M(XL, Y1, 'ribose 5-phosphate', 'C5', { blank: true }); M(XM, Y1, 'xylulose 5-phosphate', 'C5', { blank: true }); g.N(2, 130, 470);
    const [c0, c1, c2] = g6;
    mv(c1, [...pIso.pts().slice(1), ...down(XL, Y1)], 0.4, { v: 220 });
    mv(c2, [...pEpi.pts().slice(1), ...down(XM, Y1)], 0.9, { d: 1.2 });
    c0.as(T('C5', 'half'), { at: 1.6, pop: true });
  }, { hl: [20, 359, 526, 188], keep: true });
  /* 3. transketolase: C5 + C5 → C3 + C7. xylulose 5-phosphate의 탄소 2개가 ribose 5-phosphate로 */
  g.S(3, () => {
    drawBridge(BR1);
    g.L(350, 599, 'transketolase', { s: 's', b: true, c: 'pen' });
    M(XL, Y2, 'glyceraldehyde 3-phosphate', 'C3'); M(XM, Y2, 'sedoheptulose 7-phosphate', 'C7', { blank: true }); g.N(3, 112, 600);
    const [, c1, c2] = g6;
    transfer(BR1, c1, c2, frag[0], 0.4, 'C7', 'C3', [...BR1.UR.pts().slice(1), ...down(XM, Y2)], [...BR1.UL.pts().slice(1), ...down(XL, Y2)]);
  }, { hl: [133, 513, 432, 179], keep: true });
  /* 4. transaldolase: C7 + C3 → C4 + C6. sedoheptulose 7-phosphate의 탄소 3개가 glyceraldehyde 3-phosphate로 */
  g.S(4, () => {
    drawBridge(BR2);
    g.L(350, 745, 'transaldolase', { s: 's', b: true, c: 'pen' });
    M(XL, Y3, 'fructose 6-phosphate', 'C6'); M(XM, Y3, 'erythrose 4-phosphate', 'C4', { blank: true }); g.N(4, 130, 762);
    const [, c1, c2] = g6;
    transfer(BR2, c2, c1, frag[1], 0.4, 'C6', 'C4', BR2.UL.pts().slice(1), [...BR2.UR.pts().slice(1), ...down(XM, Y3)]);
  }, { hl: [150, 659, 402, 179], keep: true });
  /* 5. 기다리던 ribulose 5-phosphate가 xylulose 5-phosphate로 내려오고, transketolase: C5 + C4 → C3 + C6 */
  g.S(5, () => {
    draw(pLong); en(668, 516, 'phosphopentose epimerase', 's');
    M(XR, Y3, 'xylulose 5-phosphate', 'C5');
    drawBridge(BR3);
    g.T(615, 891, 'transketolase', { s: 's', b: true, c: 'pen' });
    M(XM, Y4, 'fructose 6-phosphate', 'C6'); M(XR, Y4, 'glyceraldehyde 3-phosphate', 'C3'); g.N(5, 880, 762);
    const [c0, c1] = g6;
    const tX = mv(c0, [...pLong.pts().slice(1), ...down(XR, Y3)], 0.4, { v: 280, as: T('C5') });
    transfer(BR3, c1, c0, frag[2], tX - 0.2, 'C6', 'C3', BR3.UL.pts().slice(1), BR3.UR.pts().slice(1));
  }, { hl: [394, 758, 463, 197], keep: true });
  g.MARK(5, 500, 380, 120, 86); g.MARK(5, 560, 466, 270, 292);
  /* 6. 정리: 3 C5 → 2 C6 + C3, glycolysis로 */
  g.S(6, () => {
    g.R(20, 826, 360, 136, { r: 14, c: 's-ink f-paper' });
    lab(g, 200, 852, '정리'); g.T(200, 878, '3 C5 → 2 C6 + C3 → glycolysis로', { s: 's', b: true });
    g.T(200, 902, 'transketolase: 탄소 2개', { s: 's', c: 'pen', b: true }); g.T(200, 922, 'transaldolase: 탄소 3개', { s: 's', c: 'pen', b: true });
    g.T(200, 946, 'Calvin cycle 재생 단계를 거꾸로', { s: 's', c: 'mute' }); g.N(6, 32, 826);
    const [c0, c1, c2] = g6;
    [c2, c1, c0].forEach((c, j) => c.as(T(j === 0 ? 'C6' : j === 1 ? 'C6' : 'C3', 'ok'), { at: 0.4 + 0.2 * j, pop: true }));
  }, { hl: [12, 818, 376, 152] });
}, 'Figure 20.18의 세 부분을 한 길로 이어 그리고, 분자마다 탄소 수를 적었어요. 위쪽은 산화하는 Phase 1, 아래쪽은 탄소를 옮기는 Phase 2예요. 슬라이드는 Phase 1을 화살표 하나로 그렸지만, 여기서는 교과서대로 효소 셋으로 나눴어요. 주황 C5는 쓰일 때까지 기다리는 ribulose 5-phosphate예요.', {
  src: '슬라이드 8 p.8 · Figure 20.18',
  steps: [
    ['Phase 1: 산화 → NADPH', '[[glucose 6-phosphate]](C6) 하나가 효소 셋을 차례로 지나요. glucose 6-phosphate dehydrogenase가 NADP⁺ 하나를 **NADPH**로 바꾸고, lactonase가 물 하나로 고리를 열어요. 6-phosphogluconate dehydrogenase도 NADP⁺ 하나를 NADPH로 바꾸고 CO₂ 하나를 떼어 [[ribulose 5-phosphate]](C5)를 만들어요. Phase 2에 들어갈 C5 3개를 만들려고 이것이 세 번 일어나요.'],
    ['Ribose 5-phosphate와 xylulose 5-phosphate', 'ribulose 5-phosphate 하나는 phosphopentose isomerase로 [[ribose 5-phosphate]](nucleotide 재료)가 돼요. 하나는 phosphopentose epimerase로 [[xylulose 5-phosphate]]가 돼요. 남은 하나는 5단계에서 쓰일 때까지 여기서 기다려요.'],
    ['Transketolase: C5 + C5 → C3 + C7', '[[transketolase]]가 xylulose 5-phosphate의 탄소 **2개**를 ribose 5-phosphate로 옮겨요. 그러면 C3인 glyceraldehyde 3-phosphate와 C7인 [[sedoheptulose 7-phosphate]]가 생겨요.'],
    ['Transaldolase: C7 + C3 → C6 + C4', '[[transaldolase]]가 sedoheptulose 7-phosphate의 탄소 **3개**를 glyceraldehyde 3-phosphate로 옮겨요. 그러면 C6인 fructose 6-phosphate와 C4인 [[erythrose 4-phosphate]]가 생겨요. Calvin cycle의 aldolase와는 다른 효소예요.'],
    ['Transketolase: C5 + C4 → C6 + C3', '기다리던 ribulose 5-phosphate가 phosphopentose epimerase로 xylulose 5-phosphate가 되어 내려와요. 다시 transketolase가 그 탄소 2개를 erythrose 4-phosphate로 옮겨요. 그러면 C6인 fructose 6-phosphate와 C3인 glyceraldehyde 3-phosphate가 생겨요.'],
    ['정리: Calvin cycle의 역방향', '정리하면 3 C5 → 2 C6 + C3예요. fructose 6-phosphate와 glyceraldehyde 3-phosphate로 glycolysis와 이어져요. Calvin cycle(C6 + C3 → C5)을 거꾸로 돌린 셈이에요. 산물은 생합성에 쓰는 NADPH와 ribose 5-phosphate예요. glucose 6-phosphate 셋으로 계산한 전체식은 3 glucose 6-phosphate + 6 NADP⁺ + 3 H₂O → 2 fructose 6-phosphate + glyceraldehyde 3-phosphate + 6 NADPH + 6 H⁺ + 3 CO₂예요.'],
  ],
});

/* ───────── 20.3 PPP와 glycolysis: 4가지 mode (Figure 20.23) ───────── */
def('pppmodes', 'Pentose phosphate pathway와 glycolysis: 4가지 mode (Figure 20.23)', 1000, 900, (g) => {
  const { draw, actor, mv } = stage(g, 240);
  const NM = (p, s) => g.T(p[0], p[1] + 4, s, { s: 's', b: true });   // 두 줄 이름, p가 가운데
  const box = (p, s, alts) => {
    const w = Math.max(...s.split('\n').map((l) => measure(l, 11.5, true))) + 22, h = s.includes('\n') ? 40 : 26;
    g.R(p[0] - w / 2, p[1] - h / 2, w, h, { r: 9, c: 's-ink f-lime' }); g.L(p[0], p[1] + 4, s, { s: 's', b: true, alts });
  };
  const en = (p, s, a = 'm') => g.T(p[0], p[1], s, { a, s: 's', c: 'mute' });   // 효소 이름
  const cm = (p, s, c, a = 'm') => g.CMP(() => g.T(p[0], p[1], s, { a, s: 's', b: true, c }));   // 배우가 대신 서는 글
  const panel = (O, h, k, note) => {
    g.R(O[0], O[1], 470, h, { r: 16, c: 's-ink f-paper' }); g.R(O[0] + 14, O[1] + 12, 70, 24, { r: 8, c: 's-ink f-sheet' });
    g.T(O[0] + 49, O[1] + 29, 'Mode ' + k, { s: 's', b: true }); g.T(O[0] + 98, O[1] + 29, note, { a: 's', s: 's', c: 'mute' });
  };
  const at = (O) => (x, y) => [O[0] + x, O[1] + y];
  const seg = (p, q) => path(p).L(q);
  /* 산화 화살표(glucose 6-phosphate → ribulose 5-phosphate): 슬라이드처럼 위에서 NADP⁺가 들어와 NADPH로 나가고, 아래로 CO₂가 나간다 */
  const oxid = (A, B, xc) => {
    const y = A[1], J = [xc, y];
    const o = {
      J, main: seg(A, B),
      inn: path([xc - 34, y - 28]).C([xc - 34, y - 10], [xc - 18, y], J),
      out: path(J).C([xc + 18, y], [xc + 34, y - 10], [xc + 34, y - 28]),
      co: path(J).C([xc + 12, y], [xc + 22, y + 6], [xc + 22, y + 20]),
      draw() {
        draw(o.main); draw(path([xc - 34, y - 28]).C([xc - 34, y - 10], [xc - 18, y], J).C([xc + 18, y], [xc + 34, y - 10], [xc + 34, y - 28]), 'pen'); draw(o.co, 'red');
        cm([xc - 34, y - 36], '2 NADP⁺', 'pen'); cm([xc + 34, y - 36], '2 NADPH', 'pen'); cm([xc + 28, y + 26], 'CO₂', 'red', 's');
      },
      /* NADPH가 쌓이는 자리: 나가는 화살표 위, 먼 자리부터 */
      slots: (n) => { const one = n <= 3, out = []; for (let c = (one ? n : Math.ceil(n / 2)) - 1; c >= 0; c--) (one ? [0] : [1, 0]).forEach((r) => out.push([xc + 34 + 50 * c, y - 50 - 22 * r])); return out; },
    };
    return o;
  };
  /* 점 하나가 산화 화살표를 지날 때: NADP⁺ 둘이 하나씩 와서 NADPH가 되어 쌓이고, CO₂ 하나가 나간다. 점이 떠나는 시각 */
  const pass = (o, tA, nads, slots, co2) => {
    nads.forEach((n, j) => {
      const t = tA + 0.9 * j;
      n.show({ at: t - 0.85 }); mv(n, o.inn.pts().slice(1), t - 0.8, { d: 0.8 });
      mv(n, [...o.out.pts().slice(1), slots[j]], t + 0.15, { d: 0.9, as: 'nadph' });
    });
    co2.show({ at: tA + 1.45 }); mv(co2, o.co.pts().slice(1), tA + 1.5, { d: 0.5, out: true });   // 둘째 NADPH가 비켜 준 뒤
    return tA + 1.7;
  };
  const dot = { t: '', c: 'lime', r: 6 };
  const hid = (kind, p) => actor(kind, p, { hide: true });
  /* 화살표를 차례로: 앞 화살표 끝에서 다음 화살표 처음으로 건너가(이름 위를 잠깐 지나) 그 선을 따라간다. 화살표 끝마다 잠깐 멈춘다 */
  const go = (d, t, ...pbs) => { for (const pb of pbs) t = mv(d, Array.isArray(pb) ? pb : pb.pts(), t, { min: 0.35 }) + 0.15; return +(t - 0.15).toFixed(2); };

  /* 1. Mode 1: glycolysis의 fructose 6-phosphate와 glyceraldehyde 3-phosphate를 거꾸로 돌려 ribose 5-phosphate */
  const O1 = [20, 20], a = at(O1);
  g.S(1, () => {
    panel(O1, 340, 1, 'ribose 5-phosphate만');
    const XA = 165, Y = [66, 140, 214, 292];
    NM(a(XA, Y[0]), 'glucose\n6-phosphate'); NM(a(XA, Y[1]), 'fructose\n6-phosphate'); NM(a(XA, Y[2]), 'fructose\n1,6-bisphosphate');
    NM(a(78, Y[3]), 'dihydroxyacetone\nphosphate'); NM(a(252, Y[3]), 'glyceraldehyde\n3-phosphate');
    box(a(392, Y[1]), 'ribose\n5-phosphate', ['R5P']);
    const gf = seg(a(XA, Y[0] + 18), a(XA, Y[1] - 18)), ff = seg(a(XA, Y[1] + 18), a(XA, Y[2] - 18));
    const stem = seg(a(XA, Y[2] + 18), a(XA, Y[2] + 36));
    const armL = path(a(XA, Y[2] + 36)).C(a(XA, Y[2] + 56), a(XA - 10, Y[3] - 7), a(136, Y[3] - 7));
    const armR = path(a(XA, Y[2] + 36)).C(a(XA, Y[2] + 56), a(XA + 12, Y[3] - 7), a(200, Y[3] - 7));
    const tpi = seg(a(124, Y[3] + 7), a(212, Y[3] + 7));
    const toR = seg(a(210, Y[1]), a(342, Y[1]));
    const up = path(a(280, Y[3] - 18)).L(a(280, Y[1] + 20)).C(a(280, Y[1] + 9), a(289, Y[1]), a(300, Y[1])).L(a(318, Y[1]));
    draw(gf); draw(ff); draw(stem, 'ink', false); draw(armL); draw(armR); draw(tpi); draw(toR); draw(up);
    en(a(XA - 8, 107), 'phosphoglucose isomerase', 'e'); en(a(XA - 8, 181), 'phosphofructokinase', 'e'); en(a(XA + 8, Y[2] + 34), 'aldolase', 's');
    en(a(168, Y[3] + 32), 'triose phosphate isomerase'); en(a(270, 119), 'transketolase,\ntransaldolase');
    g.N(1, O1[0] + 450, O1[1] + 20);
    /* 셋 다 glucose 6-phosphate에서 나온다. 하나는 fructose 6-phosphate에서 바로, 하나는 aldolase에서 둘로 나뉘어 glyceraldehyde 3-phosphate로 */
    const d1 = hid(dot, a(XA, Y[0] + 18)), d2 = hid(dot, a(XA, Y[0] + 18)), d3 = hid(dot, a(XA, Y[2] + 36));
    const rest = [a(407, 108), a(392, 108), a(377, 108)];
    d1.show({ at: 0.4 }); go(d1, 0.45, gf, toR, [rest[0]]);
    d2.show({ at: 1.2 }); const tS = go(d2, 1.25, gf, ff, stem);
    d3.show({ at: tS + 0.15 });
    const tG = go(d2, tS + 0.3, armR); go(d2, tG + 0.3, up, [a(342, Y[1]), rest[1]]);
    const tD = go(d3, tS + 0.3, armL, tpi); go(d3, Math.max(tD + 0.3, tG + 2.3), up, [a(342, Y[1]), rest[2]]);
  }, { hl: [12, 12, 486, 356], keep: true });

  /* 2. Mode 2: oxidative phase만 */
  const O2 = [510, 20], b = at(O2);
  g.S(2, () => {
    panel(O2, 340, 2, 'NADPH + ribose 5-phosphate');
    const Y0 = 118, XR = 372;
    NM(b(90, Y0), 'glucose\n6-phosphate'); NM(b(XR, Y0), 'ribulose\n5-phosphate');
    const ox = oxid(b(135, Y0), b(327, Y0), b(231, 0)[0]);
    ox.draw(); en(b(178, Y0 + 26), 'oxidative phase');
    const iso = seg(b(XR, Y0 + 18), b(XR, 178));
    draw(iso); en(b(XR + 8, 162), 'phosphopentose\nisomerase', 's');
    box(b(XR, 204), 'ribose\n5-phosphate', ['R5P']);
    en(b(235, 300), 'oxidative phase만 쓰는 기본형');
    g.N(2, O2[0] + 450, O2[1] + 20);
    const d = hid(dot, ox.main.pts()[0]);
    const nads = [0, 1].map(() => hid('nadp', [ox.J[0] - 34, Y0 + O2[1] - 36])), co2 = hid('co2', ox.J);
    d.show({ at: 0.3 });
    const tA = mv(d, from(ox.main.pts(), d.p, 1).filter((q) => q[0] <= ox.J[0] + 0.1), 0.35, { d: 0.9 });
    const tL = pass(ox, tA, nads, ox.slots(2), co2);
    go(d, tL, from(ox.main.pts(), ox.J, 1), iso);
  }, { hl: [502, 12, 486, 356], keep: true });

  /* Mode 3, 4의 공통 자리 */
  const XA = 150, XD = 62, XG = 235, XR = 395, Y = [118, 195, 268, 340, 418];
  const common = (c) => {
    NM(c(XA, Y[0]), 'glucose\n6-phosphate'); NM(c(XR, Y[0]), 'ribulose\n5-phosphate'); NM(c(XR, Y[1]), 'ribose\n5-phosphate'); NM(c(XA, Y[1]), 'fructose\n6-phosphate');
    NM(c(XA, Y[2]), 'fructose\n1,6-bisphosphate'); NM(c(XD, Y[3]), 'dihydroxyacetone\nphosphate'); NM(c(XG, Y[3]), 'glyceraldehyde\n3-phosphate');
    const ox = oxid(c(195, Y[0]), c(350, Y[0]), c(272, 0)[0]);
    const iso = seg(c(XR, Y[0] + 18), c(XR, Y[1] - 18)), toF = seg(c(350, Y[1]), c(195, Y[1])), toG = seg(c(383, Y[1] + 19), c(262, Y[3] - 18));
    ox.draw(); draw(iso); draw(toF); draw(toG);
    en(c(226, Y[0] + 26), 'oxidative phase'); en(c(387, Y[0] + 50), 'phosphopentose\nisomerase', 'e'); en(c(272, Y[1] + 17), 'transketolase, transaldolase');
    return { ox, iso, toF, toG };
  };

  /* 3. Mode 3: 다시 glucose 6-phosphate로 돌려 또 산화 */
  const O3 = [20, 376], c3 = at(O3);
  g.S(3, () => {
    panel(O3, 446, 3, 'NADPH만 (계속 돌림)');
    const { ox, iso, toF, toG } = common(c3);
    const tpi = seg(c3(193, Y[3] + 8), c3(97, Y[3] + 8));
    const mL = path(c3(120, Y[3] - 6)).C(c3(140, Y[3] - 6), c3(XA, Y[3] - 14), c3(XA, Y[3] - 34)), mR = path(c3(184, Y[3] - 6)).C(c3(164, Y[3] - 6), c3(XA, Y[3] - 14), c3(XA, Y[3] - 34));
    const stem = seg(c3(XA, Y[3] - 34), c3(XA, Y[2] + 18)), fbp = seg(c3(XA, Y[2] - 18), c3(XA, Y[1] + 18)), pgi = seg(c3(XA, Y[1] - 18), c3(XA, Y[0] + 18));
    draw(tpi); draw(mL, 'ink', false); draw(mR, 'ink', false); draw(stem); draw(fbp); draw(pgi);
    en(c3(XA + 8, Y[3] - 40), 'aldolase', 's'); en(c3(XA - 8, Y[1] + 41), 'fructose\n1,6-bisphosphatase', 'e'); en(c3(XA - 8, Y[0] + 41), 'phosphoglucose\nisomerase', 'e');
    en(c3(145, Y[3] + 28), 'triose phosphate isomerase'); en(c3(235, 428), 'glucose 6-phosphate를 다시 만들어 또 산화하면 결국 CO₂');
    g.N(3, O3[0] + 450, O3[1] + 20);
    /* 셋이 산화 화살표를 지난다. 먼저 지난 둘은 glyceraldehyde 3-phosphate로 가서 하나가 dihydroxyacetone phosphate가 된 뒤
       aldolase에서 다시 하나(fructose 1,6-bisphosphate)가 된다. 마지막 하나는 fructose 6-phosphate로 */
    const ds = [0, 1, 2].map(() => hid(dot, ox.main.pts()[0]));
    const nads = [0, 1, 2, 3, 4, 5].map(() => hid('nadp', [ox.J[0] - 34, ox.J[1] - 36])), co2 = [0, 1, 2].map(() => hid('co2', ox.J)), slots = ox.slots(6);
    const toJ = ox.main.pts().filter((q) => q[0] <= ox.J[0] + 0.1), afterJ = from(ox.main.pts(), ox.J, 1);
    const tL = ds.map((d, i) => { d.show({ at: 0.3 + 2.1 * i }); const tA = mv(d, toJ.slice(1), 0.35 + 2.1 * i, { d: 0.9 }); return pass(ox, tA, nads.slice(2 * i, 2 * i + 2), slots.slice(2 * i, 2 * i + 2), co2[i]); });
    const [dA, dB, dC] = ds;
    const back = [c3(176, Y[0] + 25), c3(162, Y[0] + 25)];   // glucose 6-phosphate로 돌아와 앉는 자리. 먼 자리부터
    const tA = go(dA, tL[0], afterJ, iso, toG, tpi);
    const tB = go(dB, tL[1], afterJ, iso, toG);
    go(dC, tL[2], afterJ, iso, toF, pgi, [back[0]]);
    const tM = Math.max(tA, tB) + 0.3;
    const eA = mv(dA, mL.pts(), tM, { d: 0.9 }), eB = mv(dB, mR.pts(), tM, { d: 0.9 });
    dA.hide({ at: Math.max(eA, eB) + 0.1 });
    go(dB, Math.max(eA, eB) + 0.35, stem, fbp, pgi, [back[1]]);
  }, { hl: [12, 368, 486, 462], keep: true });

  /* 4. Mode 4: glycolysis로 pyruvate까지, ATP도 */
  const O4 = [510, 376], c4 = at(O4);
  g.S(4, () => {
    panel(O4, 446, 4, 'NADPH + ATP');
    const { ox, iso, toF, toG } = common(c4);
    const pfk = seg(c4(XA, Y[1] + 18), c4(XA, Y[2] - 18)), stem = seg(c4(XA, Y[2] + 18), c4(XA, Y[3] - 34));
    const aL = path(c4(XA, Y[3] - 34)).C(c4(XA, Y[3] - 14), c4(140, Y[3] - 6), c4(120, Y[3] - 6)), aR = path(c4(XA, Y[3] - 34)).C(c4(XA, Y[3] - 14), c4(164, Y[3] - 6), c4(184, Y[3] - 6));
    const tpi = seg(c4(97, Y[3] + 8), c4(193, Y[3] + 8)), py = seg(c4(XG, Y[3] + 18), c4(XG, Y[4] - 16));
    const atpB = path(c4(XG, Y[3] + 30)).C(c4(XG, Y[3] + 42), c4(XG + 8, Y[3] + 48), c4(XG + 27, Y[3] + 48));
    draw(pfk); draw(stem, 'ink', false); draw(aL); draw(aR); draw(tpi); draw(py); draw(atpB, 'ok');
    cm(c4(XG + 33, Y[3] + 52), '2 ATP', 'ok', 's');
    box(c4(XG, Y[4]), 'pyruvate', ['pyruvic acid']);
    en(c4(XA - 8, Y[1] + 41), 'phosphofructokinase', 'e'); en(c4(XA + 8, Y[3] - 40), 'aldolase', 's'); en(c4(145, Y[3] + 28), 'triose phosphate isomerase'); en(c4(XG - 8, Y[3] + 46), 'glycolysis', 'e');
    g.N(4, O4[0] + 450, O4[1] + 20);
    /* 둘이 산화 화살표를 지난다. 하나는 fructose 6-phosphate로 가서 aldolase에서 둘로 나뉘고, 하나는 바로 glyceraldehyde 3-phosphate로.
       glyceraldehyde 3-phosphate가 pyruvate로 갈 때마다 ATP 둘 */
    const ds = [0, 1].map(() => hid(dot, ox.main.pts()[0])), d1b = hid(dot, stem.end());
    const nads = [0, 1, 2, 3].map(() => hid('nadp', [ox.J[0] - 34, ox.J[1] - 36])), co2 = [0, 1].map(() => hid('co2', ox.J)), slots = ox.slots(4);
    const atps = [0, 1, 2, 3, 4, 5].map(() => hid('atp', atpB.pts()[0]));
    const aSlots = [[114, -10], [114, 12], [76, -10], [76, 12], [38, -10], [38, 12]].map(([dx, dy]) => [atpB.end()[0] + dx, atpB.end()[1] + dy]);
    const toJ = ox.main.pts().filter((q) => q[0] <= ox.J[0] + 0.1), afterJ = from(ox.main.pts(), ox.J, 1);
    const tL = ds.map((d, i) => { d.show({ at: 0.3 + 2.1 * i }); const tA = mv(d, toJ.slice(1), 0.35 + 2.1 * i, { d: 0.9 }); return pass(ox, tA, nads.slice(2 * i, 2 * i + 2), slots.slice(2 * i, 2 * i + 2), co2[i]); });
    const [d1, d2] = ds;
    const rest = [c4(158, Y[4]), c4(172, Y[4]), c4(186, Y[4])];
    let nA = 0, tNext = 0;
    /* pyruvate로: ATP 갈림길에서 멈추면 ATP 둘이 하나씩 나간다. 다음 점은 앞 점이 갈림길을 비운 뒤 온다 */
    const toPy = (d, t, k) => {
      const pp = py.pts(), iJ = near(pp, atpB.pts()[0]);
      const tJ = mv(d, pp.slice(0, iJ + 1), Math.max(t, tNext - 0.5), { d: 0.5 });
      for (let j = 0; j < 2; j++, nA++) { const a1 = atps[nA]; a1.show({ at: tJ + 0.15 + 0.45 * j }); mv(a1, [...atpB.pts().slice(1), aSlots[nA]], tJ + 0.2 + 0.45 * j, { d: 0.8 }); }
      tNext = tJ + 1.4;
      return go(d, tJ + 1.05, pp.slice(iJ + 1), [rest[k]]);
    };
    const t1 = go(d1, tL[0], afterJ, iso, toF, pfk, stem);
    d1b.show({ at: t1 + 0.15 });
    const g1 = go(d1, t1 + 0.3, aR), g1b = go(d1b, t1 + 0.3, aL, tpi);
    const g2 = go(d2, tL[1], afterJ, iso, toG);
    [[d1, g1], [d2, g2], [d1b, g1b]].sort((p, q) => p[1] - q[1]).forEach(([d, t], k) => toPy(d, t + 0.3, k));
  }, { hl: [502, 368, 486, 462], keep: true });

  /* 5. 공통 */
  g.S(5, () => {
    g.R(20, 838, 960, 46, { r: 14, c: 's-ink f-lsoft' });
    g.T(500, 866, '공통: fructose 6-phosphate와 glyceraldehyde 3-phosphate가 PPP와 glycolysis를 잇는 문 → 필요한 것에 따라 “왔다리 갔다리”', { s: 's', b: true });
    g.N(5, 40, 838);
  }, { hl: [12, 830, 976, 62] });
}, 'Figure 20.23을 따라 네 칸으로 그렸어요. 단계별에서 작은 동그라미는 탄소가 가는 길이에요. 산화 화살표를 지날 때마다 NADP⁺ 둘이 하나씩 NADPH가 되고 CO₂ 하나가 나가요. 수업에서는 “PPP와 glycolysis가 서로 이어져 왔다 갔다 할 수 있다”는 예시로 짧게 다뤘어요.', {
  src: '슬라이드 8 p.9 · Figure 20.23',
  steps: [
    ['Mode 1: ribose 5-phosphate만', 'ribose 5-phosphate가 NADPH보다 훨씬 많이 필요할 때예요(교과서). oxidative phase는 쓰지 않아요. glycolysis로 만든 fructose 6-phosphate와 glyceraldehyde 3-phosphate를 transketolase와 transaldolase가 거꾸로 돌려 [[ribose 5-phosphate]]를 만들어요. fructose 1,6-bisphosphate는 aldolase에서 둘로 나뉘어요. dihydroxyacetone phosphate는 triose phosphate isomerase로 glyceraldehyde 3-phosphate가 돼요.'],
    ['Mode 2: NADPH + ribose 5-phosphate', 'ribose 5-phosphate와 NADPH가 비슷하게 필요할 때예요(교과서). glucose 6-phosphate가 oxidative phase를 지나며 NADP⁺ 둘을 하나씩 **NADPH**로 바꾸고 CO₂ 하나를 내요. 그러면 ribulose 5-phosphate가 되고, phosphopentose isomerase로 ribose 5-phosphate가 돼요.'],
    ['Mode 3: NADPH만', 'NADPH가 훨씬 많이 필요할 때예요(교과서). ribose 5-phosphate를 transketolase와 transaldolase로 fructose 6-phosphate와 glyceraldehyde 3-phosphate로 돌려요. glyceraldehyde 3-phosphate 둘 중 하나가 dihydroxyacetone phosphate가 되면 aldolase가 둘을 다시 붙여요. 그 뒤 gluconeogenesis 쪽으로 [[glucose 6-phosphate]]를 다시 만들어 또 산화해요. 지날 때마다 NADPH가 2개씩 쌓이고, 탄소는 결국 CO₂로 나가요.'],
    ['Mode 4: NADPH + ATP', 'NADPH와 ATP가 둘 다 필요할 때예요(교과서). ribose 5-phosphate를 fructose 6-phosphate와 glyceraldehyde 3-phosphate로 돌려 glycolysis로 보내요. glyceraldehyde 3-phosphate 하나가 [[pyruvate]]로 갈 때마다 ATP가 2개씩 생겨요.'],
    ['공통: 이어지는 문', 'fructose 6-phosphate와 glyceraldehyde 3-phosphate가 PPP와 glycolysis를 잇는 문이에요. 수업에서는 “왔다리 갔다리 전환이 가능”하다고 했어요. glucose 6-phosphate dehydrogenase의 조절(20.4–20.5)은 거의 다루지 않았어요.'],
  ],
});

/* ───────── 20.4 광합성 전체 잇기 ───────── */
def('map20', '“Photosynthesis를 설명하라”: 전체 지도', 980, 600, (g) => {
  const box = (x, y, w, h, t, sub, fill = 'f-paper', alts = []) => { g.R(x, y, w, h, { r: 16, c: 's-ink ' + fill }); g.L(x + w / 2, y + 28, t, { b: true, s: 'l', alts }); (sub || []).forEach((s, i) => g.T(x + w / 2, y + 54 + i * 21, s, { s: 's', c: i === 0 ? '' : 'mute', b: i === 0 })); };
  g.S(1, () => { box(30, 40, 290, 130, 'chloroplast', ['6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', 'thylakoid (빛), stroma (CO₂)', '막 셋, 공간 셋'], 'f-lsoft'); g.N(1, 30, 40); }, { hl: [20, 30, 310, 150] });
  g.S(2, () => { box(30, 220, 290, 150, 'light reaction', ['Z scheme: H₂O → NADP⁺', 'photon 8 → O₂ 1, NADPH 2, ATP 3', '+ cyclic (ATP만)']); g.A(175, 172, 175, 218, { c: 's-ink' }); g.N(2, 30, 220); }, { hl: [20, 210, 310, 170] });
  g.S(3, () => {
    box(380, 220, 300, 150, 'Calvin cycle', ['fixation → reduction → regeneration', 'C6 + C3 → C5 (transketolase, aldolase)', '2바퀴 → hexose 1, ATP 18, NADPH 12']);
    g.A(322, 270, 378, 270, { c: 's-pen', m: 'pen' }); g.T(350, 258, 'ATP', { s: 's', b: true, c: 'ok' }); g.T(350, 292, 'NADPH', { s: 's', b: true, c: 'pen' }); g.N(3, 380, 220);
  }, { hl: [370, 210, 320, 170] });
  g.S(4, () => { box(380, 40, 300, 130, 'C4 pathway', ['mesophyll → bundle-sheath로 CO₂', 'CO₂ 1개 운반 = ATP 1', '총 ATP 18 + 6 = 24 (교수 기준)']); g.A(530, 172, 530, 218, { c: 's-ink' }); g.N(4, 380, 40); }, { hl: [370, 30, 320, 150] });
  g.S(5, () => { box(730, 220, 230, 150, 'pentose phosphate', ['Calvin cycle의 역방향', 'glucose → CO₂ + NADPH', 'transketolase, transaldolase'], 'f-paper', ['pentose phosphate pathway', 'PPP']); g.A(682, 296, 728, 296, { c: 's-ink', m: 'ink', m0: 'ink' }); g.N(5, 730, 220); }, { hl: [720, 210, 250, 170] });
  g.S(6, () => { box(380, 420, 300, 130, 'photorespiration', ['여유가 있으면 +α', 'rubisco + O₂ → phosphoglycolate', '→ glycine → serine → 아미노산']); g.A(530, 372, 530, 418, { c: 's-red', m: 'red' }); g.N(6, 380, 420); }, { hl: [370, 410, 320, 150] });
  g.S(7, () => { g.R(730, 420, 230, 130, { r: 16, c: 's-ink f-lime' }); lab(g, 845, 452, '시간이 모자라면'); g.T(845, 480, '그림 + 숫자로 뼈대 먼저', { s: 's', b: true }); g.T(845, 504, '1 → 2 → 3 다음 4, 5, 6', { s: 's' }); g.T(845, 528, '그림 + 예 + 왜를 한 세트로', { s: 's', c: 'pen', b: true }); g.N(7, 960, 420); }, { hl: [720, 410, 250, 150] });
}, '수업에서 “Photosynthesis를 설명하라” 한 문장으로 낼 수도 있다고 한 문제의 뼈대예요.', {
  src: '수업 11/11 · 슬라이드 8 p.2–8',
  steps: [
    ['Chloroplast와 전체 식', '먼저 chloroplast 그림(막 셋, 공간 셋)과 전체 식 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂를 써요.'],
    ['Light reaction', 'thylakoid membrane의 Z scheme은 물의 전자를 NADP⁺까지 보내요. photon 8개로 O₂ 1, NADPH 2, ATP 3이 생겨요. cyclic flow는 ATP만 만들어요.'],
    ['Calvin cycle', 'stroma에서 ATP와 NADPH로 fixation, reduction, regeneration이 차례로 일어나요. C6 + C3 → C5 재생과 2바퀴 계산(ATP 18, NADPH 12)까지 써요.'],
    ['C4 pathway', '열대 식물은 mesophyll에서 CO₂를 C4 산으로 잡아 bundle-sheath로 날라요. CO₂ 1개에 ATP 1개가 더 들어 hexose 하나에 모두 ATP 24개예요(교수 기준).'],
    ['Pentose phosphate pathway', 'Calvin cycle의 역방향이에요. glucose를 산화해 CO₂와 NADPH를 내고, transketolase와 transaldolase로 탄소를 거꾸로 옮겨요.'],
    ['+ Photorespiration', '여유가 있으면 rubisco의 oxygenase 반응에서 phosphoglycolate → glycine → serine → 아미노산으로 이어 써요(24장과 연결).'],
    ['쓰는 순서', '시간이 모자라니 그림과 숫자로 뼈대(①→②→③)를 먼저 세우고 ④ ⑤ ⑥을 붙여요. 서술은 그림, 예, 왜를 한 세트로 써요.'],
  ],
});

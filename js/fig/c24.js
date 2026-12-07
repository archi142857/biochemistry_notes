/* 24장 단계별 그림: 슬라이드 9의 그림을 따라 그리고, 단계마다 설명을 붙였다 */
import { def, measure, bendPts, path, near, stage } from './core.js';

const lab = (g, x, y, s, o = {}) => g.T(x, y, s, { b: true, ...o });
/* 억제(⊣): 곧은 선 끝에 가로막대 */
const inh = (g, x1, y1, x2, y2) => {
  g.P(`M${x1} ${y1}L${x2} ${y2}`, { c: 's-red' });
  const a = Math.atan2(y2 - y1, x2 - x1), s = 9;
  g.P(`M${(x2 - Math.sin(a) * s).toFixed(1)} ${(y2 + Math.cos(a) * s).toFixed(1)}L${(x2 + Math.sin(a) * s).toFixed(1)} ${(y2 - Math.cos(a) * s).toFixed(1)}`, { c: 's-red' });
};
/* 억제(⊣): 휜 선 */
const inhq = (g, x1, y1, qx, qy, x2, y2) => {
  g.P(`M${x1} ${y1}Q${qx} ${qy} ${x2} ${y2}`, { c: 's-red' });
  const a = Math.atan2(y2 - qy, x2 - qx), s = 9;
  g.P(`M${(x2 - Math.sin(a) * s).toFixed(1)} ${(y2 + Math.cos(a) * s).toFixed(1)}L${(x2 + Math.sin(a) * s).toFixed(1)} ${(y2 - Math.cos(a) * s).toFixed(1)}`, { c: 's-red' });
};
/* 한 줄 반응 */
const seq = (g, y, parts, x0 = 48) => {
  let x = x0;
  for (const it of parts) {
    if (it === '+') { g.T(x + 9, y, '+', { b: true }); x += 22; continue; }
    if (it.arrow !== undefined) {
      const L = it.len || 120;
      g.A(x + 4, y - 5, x + L - 6, y - 5);
      if (it.arrow) (it.blank ? g.L : g.T)(x + L / 2, y - 16, it.arrow, { s: 's', b: true, c: 'pen', alts: it.alts || [] });
      if (it.under) g.T(x + L / 2, y + 14, it.under, { s: 's', c: 'mute' });
      x += L;
      continue;
    }
    const w = measure(it.t, 13, true);
    (it.blank ? g.L : g.T)(x + 6, y, it.t, { a: 's', b: true, c: it.col, alts: it.alts || [] });
    if (it.c) g.T(x + 6 + w / 2, y + 19, it.c, { s: 's', c: 'mute', mono: true });
    x += w + 14;
  }
  return x;
};
/* 이름 상자 */
const nbox = (g, x, y, s, o = {}) => { const w = measure(s, o.size === 's' ? 11.5 : 13, true) + 24; g.R(x - w / 2, y - 20, w, 30, { r: 10, c: 's-ink ' + (o.fill || 'f-lsoft') }); (o.blank ? g.L : g.T)(x, y, s, { b: true, s: o.size || 'm', c: o.col, alts: o.alts || [] }); return w; };

/* ───────── 24.0 세 가지 문제 ───────── */
def('problems24', '아미노산 합성의 세 가지 문제', 980, 400, (g) => {
  const card = (x, t) => { g.R(x, 40, 290, 250, { r: 18, c: 's-ink f-paper' }); lab(g, x + 145, 70, t, { s: 'l' }); };
  g.S(1, () => {
    card(20, '질소를 얻기');
    g.T(60, 144, 'N₂', { b: true, s: 'l' }); g.A(84, 140, 124, 140); g.T(150, 144, 'NH₃', { b: true, s: 'l' }); g.A(176, 140, 216, 140); g.T(260, 144, 'glutamate', { b: true });
    g.T(60, 164, 'N≡N', { s: 's', c: 'mute', mono: true });
    g.L(165, 204, 'nitrogen fixation', { b: true, c: 'pen' }); g.T(165, 228, '미생물만 N₂를 NH₃로', { s: 's' }); g.T(165, 250, 'NH₃가 모든 아미노산의 질소원', { s: 's' }); g.T(165, 274, '→ 24.1', { s: 's', c: 'mute' }); g.N(1, 34, 54);
  }, { hl: [12, 32, 306, 266] });
  g.S(2, () => {
    card(345, '탄소 뼈대 받기');
    g.T(490, 112, 'glycolysis, citric acid cycle,', { s: 's', b: true }); g.T(490, 130, 'pentose phosphate pathway', { s: 's', b: true }); g.A(490, 140, 490, 170);
    g.L(490, 204, 'carbon backbone', { b: true, c: 'pen', alts: ['탄소 뼈대', '탄소 골격'] }); g.T(490, 228, '당 분해 중간물질이 뼈대', { s: 's' }); g.T(490, 250, '그래서 당 대사와 강하게 연결', { s: 's' }); g.T(490, 274, '→ 24.2', { s: 's', c: 'mute' }); g.N(2, 359, 54);
  }, { hl: [337, 32, 306, 266] });
  g.S(3, () => {
    card(670, '조절하기');
    const xs = [712, 772, 832, 920];
    ['A', 'B', 'C', 'Z'].forEach((t, i) => g.T(xs[i], 148, t, { b: true, s: 'l' }));
    g.A(726, 143, 760, 143); g.A(786, 143, 820, 143); g.A(846, 143, 906, 143); g.T(876, 136, '…', { s: 's' });
    g.P('M920 128 V104 H743 V134', { c: 's-red' }); g.P('M734 134 H752', { c: 's-red' });
    g.L(815, 204, 'feedback inhibition', { b: true, c: 'pen' }); g.T(815, 228, '최종 산물이 많으면', { s: 's' }); g.T(815, 250, '앞쪽 효소를 끔', { s: 's' }); g.T(815, 274, '→ 24.3', { s: 's', c: 'mute' }); g.N(3, 684, 54);
  }, { hl: [662, 32, 306, 266] });
  g.S(4, () => {
    g.R(20, 318, 940, 66, { r: 14, c: 's-ink f-lsoft' });
    g.T(490, 344, '아미노산은 질소(NH₃ → glutamate)와 당 대사의 탄소 뼈대로 만들고, 양은 feedback inhibition으로 맞춤', { s: 's', b: true });
    g.T(490, 368, '예전 시험: 뒤의 경로만 보고 이 셋을 못 쓴 학생이 많았음 (1111)', { s: 's', b: true, c: 'red' }); g.N(4, 40, 318);
  }, { hl: [12, 310, 956, 82] });
}, '24장의 서론(슬라이드 p.2)이에요. 경로를 쓰기 전에 이 세 문제를 먼저 써요.', {
  src: '슬라이드 9 p.1–2',
  steps: [
    ['질소', 'N₂는 반응성이 거의 없어요. 미생물만 N₂를 NH₃로 환원할 수 있고([[nitrogen fixation]]), 이 NH₃가 모든 아미노산의 질소원이에요.'],
    ['탄소 뼈대', '탄소 뼈대는 glycolysis, citric acid cycle, pentose phosphate pathway의 중간물질에서 와요([[carbon backbone]]). 그래서 아미노산 합성은 당 분해와 강하게 연결돼요.'],
    ['조절', '최종 산물(아미노산)이 많으면 경로 앞쪽 효소를 억제해요. 이것이 [[feedback inhibition]]이에요. 그래서 필요한 만큼만 만들어요.'],
    ['답안에서는', '“아미노산 합성”을 물으면 이 세 문제부터 써요. 예전 시험에서 뒤의 경로만 공부하고 이것을 못 쓴 학생이 많았다고 했어요.'],
  ],
});

/* ───────── 24.1a Nitrogenase complex (Figure 24.1) ───────── */
def('nitrogenase', 'Nitrogenase complex: N₂를 NH₃로 (Figure 24.1)', 980, 560, (g) => {
  /* 배우: ferredoxin의 전자 8개, N₂, 나오는 NH₃ 둘과 H₂, ATP 16개를 세는 ADP 알약, O₂ */
  const ring = (i) => [+(150 + 54 * Math.cos((i * Math.PI) / 4 - Math.PI / 2)).toFixed(1), +(220 + 54 * Math.sin((i * Math.PI) / 4 - Math.PI / 2)).toFixed(1)];
  const box = (i) => [320 + 20 * (i % 4), 284 + 22 * Math.floor(i / 4)];
  const e = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => g.ACT('e', ...ring(i), { hide: true }));
  const n2 = g.ACT({ t: 'N₂', c: 'ink', r: 11 }, 756, 170, { hide: true });
  const nh3 = g.ACT({ t: 'NH₃', c: 'pen', r: 12 }, 620, 280, { hide: true });
  const h2 = g.ACT({ t: 'H₂', c: 'ink', r: 10 }, 628, 302, { hide: true });
  const adp = g.ACT({ t: '2 ADP + 2 Pᵢ', cls: 'madp', pill: true }, 512, 127, { hide: true });
  const o2 = g.ACT('o2', 682, 140, { hide: true });
  const curve = [[392, 136], [412, 165], [433, 175], [454, 165], [474, 136]];
  g.S(1, () => {
    g.T(40, 46, 'N₂: 삼중결합 940 kJ/mol → 반응성이 거의 없음, 그래도 N₂ → NH₃는 thermodynamically favorable', { a: 's', s: 's', b: true });
    g.T(40, 70, '공업: N₂ + 3 H₂ ⇌ 2 NH₃ (Fe 촉매, 500 °C, 300 atm), 생물: 미생물만 (Rhizobium, diazotrophic)', { a: 's', s: 's', c: 'mute' }); g.N(1, 952, 56);
  }, { hl: [26, 24, 944, 60], keep: true });
  g.S(2, () => { g.C(150, 220, 42, { c: 's-ink f-lime' }); g.L(150, 225, 'ferredoxin', { s: 's', b: true, alts: ['Fd', 'reduced ferredoxin'] }); }, { keep: true });
  g.S(2, () => {
    g.T(150, 298, '× 8 (하나에 e⁻ 1개)', { s: 's', b: true, c: 'pen' });
    g.T(150, 318, '환원형 (광합성이나', { s: 's', c: 'mute' }); g.T(150, 336, 'oxidative phosphorylation에서)', { s: 's', c: 'mute' });
    g.A(194, 230, 282, 270, { c: 's-pen', m: 'pen' }); g.L(236, 226, '8 e⁻', { s: 's', b: true, c: 'pen', alts: ['8', '8e-', '8 e-'] }); g.N(2, 64, 172);
    /* 환원된 ferredoxin 8분자가 전자를 하나씩, 모두 8개 내놓는다(동그라미 하나가 8분자를 대신한다) */
    e.forEach((x, i) => x.show({ at: 0.2 + 0.12 * i }));
  }, { hl: [44, 160, 252, 186], keep: true });
  g.S(3, () => {
    g.P('M430 180 H380 A100 90 0 0 0 380 360 H430 Z', { c: 's-ink f-sheet' });
    g.L(366, 236, 'reductase', { b: true }); g.T(366, 256, '(Fe protein)', { s: 's', c: 'mute' });
  }, { keep: true });
  g.S(3, () => {
    g.P('M392 136 Q433 214 474 136', { c: 's-red', m: 'red' }); g.T(388, 130, 'ATP', { a: 'e', s: 's', b: true, c: 'red' });
    g.L(433, 104, '16 ATP', { s: 's', b: true, c: 'red', alts: ['16'] }); g.N(3, 304, 140);
    g.CMP(() => g.T(478, 130, 'ADP + Pᵢ', { a: 's', s: 's', b: true, c: 'mute' }));
    /* 전자가 하나씩 reductase로. 하나 옮길 때마다 ATP 2개가 ADP + Pᵢ가 된다(모두 16) */
    e.forEach((x, i) => x.go([[230, 246], [282, 270], box(i)], { at: 0.2 + 0.45 * i, d: 0.8, curve: true }));
    g.GO('atp', curve, { at: 0.5, d: 0.5, n: 8, gap: 0.45, curve: true, hold: 0 });
    for (let i = 0; i < 8; i++) { const t = 1.0 + 0.45 * i, lb = `${2 * (i + 1)} ADP + ${2 * (i + 1)} Pᵢ`; if (i === 0) adp.show({ at: t }); else adp.as({ t: lb, cls: 'madp', pill: true }, { at: t }); }
  }, { hl: [272, 86, 300, 284], keep: true });
  g.S(4, () => {
    g.P('M436 180 H560 A110 90 0 0 1 560 360 H436 Z', { c: 's-ink f-lsoft' });
    g.L(540, 236, 'nitrogenase', { b: true }); g.T(540, 256, '(MoFe protein)', { s: 's', c: 'mute' });
  }, { keep: true });
  g.S(4, () => {
    g.A(330, 304, 622, 304, { c: 's-pen', m: 'pen' }); g.CMP(() => g.E1(486, 304));
    g.T(748, 204, 'N₂', { a: 's', b: true, s: 'l' }); g.A(742, 210, 666, 242);
    g.A(666, 334, 742, 362); g.L(752, 376, '2 NH₃', { a: 's', b: true, s: 'l', alts: ['2NH3', 'NH3', '2 NH3', 'ammonia'] }); g.T(806, 376, '+', { a: 's', b: true }); g.L(824, 376, 'H₂', { a: 's', b: true, s: 'l', alts: ['H2'] });
    g.N(4, 620, 392);
    /* N₂가 nitrogenase에 붙고, 전자 8개가 차례로 들어가 2 NH₃ + H₂가 되어 나온다 */
    n2.show({ at: 0 }); n2.go([[742, 210], [666, 242], [620, 280]], { at: 0.2, d: 1.0, curve: true });
    e.forEach((x, i) => x.go([[340, 304], [590, 304], [612, 288]], { at: 1.2 + 0.32 * i, d: 0.9, out: true }));
    const t8 = 1.2 + 0.32 * 7 + 0.95;
    n2.as({ t: 'NH₃', c: 'pen', r: 12 }, { at: t8 }); nh3.show({ at: t8 }); h2.show({ at: t8 + 0.1 });
    const out = (x, end, at) => x.go([[666, 334], [742, 356], end], { at, d: 1.0, curve: true });
    out(n2, [786, 344], t8 + 0.3); out(nh3, [760, 344], t8 + 0.6); out(h2, [832, 344], t8 + 0.9);
  }, { hl: [430, 170, 456, 230], keep: true });
  g.S(5, () => {
    g.T(706, 112, 'O₂', { a: 'e', b: true, s: 'l', c: 'red' }); inh(g, 700, 120, 634, 178);
    g.T(716, 110, 'O₂에 매우 민감 (inactivation)', { a: 's', s: 's', b: true, c: 'red' });
    g.T(716, 130, 'O₂가 전자를 가로채면 N₂가 NH₃가 못 됨 (수업)', { a: 's', s: 's', c: 'mute' });
    g.T(716, 150, '→ O₂가 적은 뿌리혹 속에서 고정', { a: 's', s: 's', c: 'mute' }); g.N(5, 952, 112);
    /* O₂가 다가와 전자를 가로챈다 */
    o2.show({ at: 0.1 }); o2.go([[656, 160]], { at: 0.3, d: 0.8 });
    g.GO('e', [[600, 270], [636, 196], [650, 168]], { at: 1.2, d: 0.7, curve: true, hold: 0, n: 2, gap: 0.5 });
    o2.go([[690, 136]], { at: 2.6, d: 0.6, out: true });
  }, { hl: [612, 88, 358, 92], keep: true });
  g.S(6, () => {
    g.R(40, 420, 900, 124, { r: 16, c: 's-ink f-paper' });
    g.T(490, 448, '원리: N₂ + 6 e⁻ + 6 H⁺ → 2 NH₃ (6전자 반응)', { s: 's', c: 'mute', b: true });
    g.T(490, 474, '실제: N₂ + 8 e⁻ + 8 H⁺ + 16 ATP → 2 NH₃ + H₂ + 16 ADP + 16 Pᵢ', { b: true });
    g.T(490, 500, '→ N₂ 1 mol에 ferredoxin 8, ATP 16 (H₂가 최소 1 mol 함께 생김)', { s: 's', b: true, c: 'pen' });
    g.T(490, 526, 'ATP의 역할: activation barrier를 낮춰 kinetically feasible하게 (favorable하게 만드는 게 아님)', { s: 's' }); g.N(6, 62, 420);
  }, { hl: [32, 412, 916, 140] });
}, 'Figure 24.1을 따라 reductase와 nitrogenase를 붙여 그렸어요. N₂ 1 mol을 NH₃ 2분자로 바꾸는 데 드는 ferredoxin과 ATP 수를 세어 보세요(1111 예상 문제).', {
  src: '슬라이드 9 p.2–3 · Figure 24.1',
  steps: [
    ['N₂는 단단하다', 'N₂의 삼중결합은 **940 kJ/mol**이라 반응성이 거의 없어요. 그래도 N₂ → NH₃ 자체는 favorable해요. 공업은 Fe 촉매와 500 °C, 300 atm을 쓰고, 생물에서는 미생물만 해요(Rhizobium, diazotrophic).'],
    ['환원된 ferredoxin → 전자 8개', '전자는 환원된 [[ferredoxin]]이 줘요. ferredoxin은 광합성과 oxidative phosphorylation에서 만들어져요. 높은 환원력(high-potential)의 전자가 **8개** 필요하고, ferredoxin 하나가 전자 하나를 나르니 8분자가 들어요.'],
    ['Reductase: ATP와 짝지어 전자 전달', '[[reductase]](Fe protein)가 전자를 nitrogenase로 넘겨요. 이 전달이 **ATP 가수분해**와 짝지어져 있어서 전체 **ATP 16개**가 들어요.'],
    ['Nitrogenase: N₂ → 2 NH₃ + H₂', '[[nitrogenase]](MoFe protein)가 받은 전자로 N₂를 환원해 **2 NH₃**. 실제로는 H₂가 최소 1 mol 함께 생겨요.'],
    ['O₂에 매우 민감', 'nitrogenase complex는 O₂에 쉽게 망가져요(inactivation). 수업: O₂가 전자를 가로채면 N₂가 NH₃가 되지 못함 → O₂가 적은 뿌리혹 속에서 고정해요.'],
    ['식과 숫자', '원리상은 N₂ + 6 e⁻ + 6 H⁺ → 2 NH₃예요. 실제로는 **N₂ + 8 e⁻ + 8 H⁺ + 16 ATP → 2 NH₃ + H₂ + 16 ADP + 16 Pᵢ**예요. ATP는 activation barrier를 낮춰 kinetically feasible하게 할 뿐이에요. 반응을 favorable하게 만드는 게 아니에요.'],
  ],
});

/* ───────── 24.1b NH₄⁺ 동화: 효소 3개 (슬라이드 p.4–5) ───────── */
def('glnenz', 'NH₄⁺ 동화: 효소 3개', 1000, 814, (g) => {
  /* 슬라이드 p.4의 두 그림(glutamate dehydrogenase, glutamine synthetase)과 p.5의 glutamate synthase 식.
     길이 둘이라 칸도 둘로 나눈다. 위 칸 길 1은 glutamate dehydrogenase 한 단계로 끝나고, 그 glutamate는 아래 칸으로 가지 않는다.
     아래 칸 길 2는 NH₄⁺가 부족할 때 도는 고리다. 가운데 줄은 오른쪽에서 왼쪽, 아랫줄은 다시 오른쪽으로 가고,
     오른쪽 끝에서 glutamate 하나가 위로 돌아와 glutamine synthetase로 들어간다.
     배우: 탄소 뼈대(C5)와 거기 붙는 질소(N), 인산(P). 왼쪽 위가 α 자리, 오른쪽 위가 곁사슬 끝 자리 */
  const V = 170;
  const { draw, actor, mv } = stage(g, V);
  const y1 = 112, y2 = 362, y3 = 582, xL = 180, xM = 500, xR = 840, xQ = 210, xA = 300, xE = 950, R = 30, K = 0.5523 * R;
  const Q = [xQ, 472], xW = 460;   // 고리 왼쪽 꺾이는 곳의 glutamine. xA는 아랫줄로 들어오는 α-ketoglutarate, xW는 glutamine이 N을 넘기려고 기다리는 곳, xE는 돌아가는 길
  /* 짧은 구조식: 주사슬 조각을 왼쪽부터 잇고, 조각 첫 글자(C) 위에 곁가지를 단다. a는 줄 전체의 기준 */
  const fw = (t) => measure(t, 11.5);
  const formula = (x, y, segs, a = 'm') => {
    const W = segs.reduce((s, q) => s + fw(q[0]), 0);
    let cx = a === 'm' ? x - W / 2 : a === 'e' ? x - W : x;
    for (const [t, c, up] of segs) {
      g.T(cx, y, t, { a: 's', s: 's', c });
      if (up) {
        const mx = cx + fw(t[0]) / 2;
        g.P(up[2] ? `M${(mx - 2).toFixed(1)} ${y - 10}V${y - 18}M${(mx + 2).toFixed(1)} ${y - 10}V${y - 18}` : `M${mx.toFixed(1)} ${y - 10}V${y - 18}`, { c: 's-thin' });
        g.T(mx - fw(up[0][0]) / 2, y - 22, up[0], { a: 's', s: 's', c: up[1] });
      }
      cx += fw(t);
    }
  };
  const AKG = [['⁻OOC–'], ['C', undefined, ['O', 'red', true]], ['–CH₂–CH₂–COO⁻']];
  const IMI = [['⁻OOC–'], ['C', undefined, ['NH₂⁺', 'pen', true]], ['–CH₂–CH₂–COO⁻']];
  const GLU = [['⁻OOC–'], ['C', undefined, ['NH₃⁺', 'pen']], ['H–CH₂–CH₂–COO⁻']];
  const ACP = [['⁻OOC–'], ['C', undefined, ['NH₃⁺', 'pen']], ['H–CH₂–CH₂–'], ['C', undefined, ['O', undefined, true]], ['–O–PO₃²⁻', 'half']];
  const GLN = [['⁻OOC–'], ['C', undefined, ['NH₃⁺', 'pen']], ['H–CH₂–CH₂–'], ['C', undefined, ['O', undefined, true]], ['–NH₂', 'pen']];
  /* 줄 위의 자리: 이름은 선 아래, 구조식은 그 아래 */
  const station = (x, y, name, f, o = {}) => { (o.blank ? g.L : g.T)(x, y + 32, name, { s: 's', b: true, alts: o.alts || [] }); formula(x, y + 72, f); };
  /* 화살표 위 고리: 들어오는 쪽에서 내려와 닿고 나가는 쪽으로 올라간다(슬라이드의 휘어진 화살표). dir 1은 오른쪽으로, -1은 왼쪽으로 가는 줄 */
  const arc = (s, dir) => ({
    i: path([s[0] - 34 * dir, s[1] - 28]).C([s[0] - 34 * dir, s[1] - 10], [s[0] - 18 * dir, s[1]], s),
    o: path(s).C([s[0] + 18 * dir, s[1]], [s[0] + 34 * dir, s[1] - 10], [s[0] + 34 * dir, s[1] - 28]),
    all: () => path([s[0] - 34 * dir, s[1] - 28]).C([s[0] - 34 * dir, s[1] - 10], [s[0] - 18 * dir, s[1]], s).C([s[0] + 18 * dir, s[1]], [s[0] + 34 * dir, s[1] - 10], [s[0] + 34 * dir, s[1] - 28]),
  });
  const cm = (p, s, c) => g.CMP(() => g.T(p[0], p[1], s, { s: 's', b: true, c }));
  /* 효소: 번호, 이름(빈칸), 한 줄 설명 */
  const head = (x, y, k, enz, note) => { g.N(k, x - 20, y - 4); g.L(x, y, enz, { a: 's', s: 's', b: true, c: 'pen' }); g.T(x, y + 18, note, { a: 's', s: 's', c: 'mute' }); };
  /* 길마다 칸 하나: 테두리와 왼쪽 위 이름표 */
  const panel = (y, h, tag, note) => {
    g.R(12, y, 976, h, { r: 16, c: 's-mute f-none', dd: false });
    g.R(24, y + 12, 52, 24, { r: 12, c: 's-ink f-lime', dd: false }); g.T(50, y + 28.5, tag, { s: 's', b: true });
    if (note) g.T(88, y + 29, note, { a: 's', s: 's', b: true });
  };
  /* 양쪽으로 가는 반응(⇌): 위 선은 오른쪽으로, 아래 선은 왼쪽으로 가는 반쪽 화살표. 슬라이드의 glutamate dehydrogenase가 이렇다 */
  const ey = 3.5;
  const eq = (x0, x1, y) => g.P(`M${x0} ${y - ey}H${x1}l-9 -6M${x1} ${y + ey}H${x0}l9 6`, { c: 's-ink' });

  /* ───── 길 ───── */
  const S1 = [370, y1], S2 = [650, y1], S3 = [670, y2], S4 = [330, y2], S5 = [530, y3];
  const A1 = path([262, y1]).L([xM - 22, y1]);   // 길 1은 ⇌ 두 선(eq) 가운데로 배우가 간다
  const A2 = path([xM + 22, y1]).L([xR - 22, y1]);
  const B1 = path([xR - 22, y2]).L([xM + 22, y2]);
  const B2 = path([xM - 22, y2]).L([xQ + R, y2]).C([xQ + R - K, y2], [xQ, y2 + R - K], [xQ, y2 + R]).L([xQ, Q[1] - 24]);
  const C1 = path([xQ, Q[1] + 24]).L([xQ, y3 - R]).C([xQ, y3 - R + K], [xQ + R - K, y3], [xQ + R, y3]).L([xR - 58, y3]);
  const RET = path([xR + 56, y3]).L([xE - R, y3]).C([xE - R + K, y3], [xE, y3 - R + K], [xE, y3 - R]).L([xE, y2 + R]).C([xE, y2 + R - K], [xE - R + K, y2], [xE - R, y2]).L([xR + 26, y2]);
  const W1 = path([S1[0], y1 - ey]).C([S1[0] + 18, y1 - ey], [S1[0] + 34, y1 - 12], [S1[0] + 34, y1 - 28]);   // 물이 빠져나가는 곳. 길 1의 고리는 ⇌의 위 선에 닿는다
  const N2 = arc([S2[0], y1 - ey], 1), P3 = arc(S3, -1), N4 = arc(S4, -1), N5 = arc(S5, 1);
  const seg = (pb, p0, p1) => { const pts = pb.pts(); return pts.slice(near(pts, p0) + 1, near(pts, p1) + 1); };   // 길의 p0 다음부터 p1까지
  const line = (p, q) => path(p).L(q).pts().slice(1);

  /* ───── 배우 ───── */
  const C5 = { t: 'C5', c: 'lime', r: 12 }, C5g = { t: 'C5', c: 'ok', r: 12 }, NB = { t: 'N', c: 'pen', r: 8 }, PB = { t: 'P', c: 'half', r: 8 };
  const NH4 = { t: 'NH₄⁺', c: 'pen', pill: true }, NH3 = { t: 'NH₃', c: 'pen', pill: true };
  const OFF = { a: [-15, -19], s: [15, -19] };   // 뼈대 바로 위에 붙는다
  const hid = (k, p) => actor(k, p, { hide: true });
  const mol = (p, o) => ({ c: actor(C5, p, o), b: {} });
  /* 분자째 옮기기: 붙은 것은 뼈대와 같은 길을 같은 시간에 */
  const mgo = (m, pts, at, o = {}) => {
    const t = mv(m.c, pts, at, o), d = +(t - at).toFixed(2);
    for (const [k, h] of Object.entries(m.b)) mv(h, pts.map((q) => [q[0] + OFF[k][0], q[1] + OFF[k][1]]), at, { d });
    return t;
  };
  const posOf = (m, k) => [m.c.p[0] + OFF[k][0], m.c.p[1] + OFF[k][1]];
  /* 고리로 들어와 반응하고 바뀌어 나간다(NADPH → NADP⁺, ATP → ADP). 도착 시각 tA에 맞춘다 */
  const cof = (k, a, tA, as, to) => {
    const h = hid(k, [a.i.pts()[0][0], a.i.pts()[0][1] - 9]);
    h.show({ at: tA - 0.95 }); mv(h, [...a.i.pts(), ...(to ? [to] : [])], tA - 0.9, { d: 0.9 });
    mv(h, [...(to ? [a.i.end()] : []), ...a.o.pts().slice(1), [a.o.end()[0], a.o.end()[1] - 10]], tA + 0.35, { d: 0.9, as, out: true });
    return h;
  };

  const akg = mol([xL, y1]), nh4 = actor(NH4, [236, y1]);   // 길 1
  const glu = { c: actor(C5g, [xR, y2]), b: {} }; glu.b.a = actor(NB, posOf(glu, 'a'));   // 길 2: 고리를 돌아온 glutamate
  const akg2 = mol([xA, y3], { hide: true }), akg3 = mol([xA, y3], { hide: true });

  /* 1. 길 1, glutamate dehydrogenase: α-ketoglutarate의 C=O에 NH₄⁺가 붙고 물이 빠진 뒤(C=N), NADPH가 환원. 여기서 끝난다 */
  g.S(1, () => {
    panel(12, 222, '길 1');
    head(116, 40, 1, 'glutamate dehydrogenase', 'reductive amination, 한 단계');
    station(xL, y1, 'α-ketoglutarate', AKG); g.CMP(() => g.T(207, y1 + 4, '+', { b: true })); cm([236, y1 + 4], 'NH₄⁺', 'pen');
    eq(262, xM - 22, y1); draw(W1, 'red'); cm([S1[0] + 40, y1 - 34], 'H₂O', 'red');
    station(xM, y1, 'imine', IMI);
    eq(xM + 22, xR - 22, y1); draw(N2.all(), 'pen'); cm([S2[0] - 34, y1 - 36], 'NADPH + H⁺', 'pen'); cm([S2[0] + 40, y1 - 36], 'NADP⁺', 'pen');
    station(xR, y1, 'glutamate', GLU); g.T(xR + 26, y1 + 4, 'glutamate 완성', { a: 's', s: 's', b: true, c: 'mute' });
    const t1 = mgo(akg, [...line(akg.c.p, [262, y1]), ...seg(A1, [262, y1], S1)], 0.4, { d: 1.4 });
    mv(nh4, [[S1[0] - 40, y1], posOf({ c: { p: S1 } }, 'a')], 0.4, { d: 1.4 });
    nh4.as(NB, { at: t1 + 0.1 }); akg.b.a = nh4;
    const w = hid('w', S1); w.show({ at: t1 + 0.45 }); mv(w, [...W1.pts().slice(1), [S1[0] + 34, y1 - 40]], t1 + 0.5, { d: 0.9, out: true });
    const t2 = mgo(akg, seg(A1, S1, A1.end()).concat([[xM, y1]]), t1 + 1.5);
    const t3 = mgo(akg, [...line([xM, y1], [xM + 22, y1]), ...seg(A2, [xM + 22, y1], S2)], t2 + 0.5);
    cof('nadph', N2, t3, 'nadp');
    akg.c.as(C5g, { at: t3 + 0.35 });
    mgo(akg, [...seg(A2, S2, A2.end()), [xR, y1]], t3 + 1.0);
  }, { hl: [12, 12, 976, 222], hr: 16, keep: true });

  /* 2. 길 2, glutamine synthetase: 고리를 돌아온 glutamate의 곁사슬 끝에 ATP의 인산이 붙어 acyl-phosphate가 되고, NH₃가 들어와 그 자리를 바꾼다.
     돌아오는 길은 4단계에서 그리고, 여기서는 점선으로 자리만 보인다 */
  g.S(2, () => {
    panel(250, 432, '길 2', 'NH₄⁺가 부족할 때 ②와 ③을 이어 도는 고리');
    head(54, 310, 2, 'glutamine synthetase', 'ATP로 자리를 잡고 NH₃와 바꿈');
    g.P(RET.d(), { c: 's-mute s-dash', m: 'mute' }); g.T(900, y2 - 36, '④에서 돌아온 것', { s: 's', c: 'mute' });
    /* glutamine이 필요하면 길 1의 glutamate에도 NH₄⁺를 하나 더 붙인다. 고리에 드는 길이 아니라 점선. 돌아오는 배우의 질소 구슬을 비켜 조금 오른쪽으로 */
    g.P(`M${xR + 6} 198V${y2 - 20}`, { c: 's-mute s-dash', m: 'mute' }); g.T(xR - 4, 216, 'glutamine이 필요하면 glutamine synthetase로', { a: 'e', s: 's', c: 'mute', nd: true });
    station(xR, y2, 'glutamate', GLU);
    draw(B1); draw(P3.all(), 'ok'); cm([S3[0] + 34, y2 - 36], 'ATP', 'ok'); cm([S3[0] - 34, y2 - 36], 'ADP', 'ok');
    station(xM, y2, 'acyl-phosphate', ACP, { blank: true });
    draw(B2); draw(N4.all(), 'pen'); cm([S4[0] + 34, y2 - 36], 'NH₃', 'pen'); cm([S4[0] - 34, y2 - 36], 'Pᵢ', 'mute');
    g.T(Q[0] + 34, Q[1] - 8, 'glutamine', { a: 's', s: 's', b: true }); formula(Q[0] + 34, Q[1] + 32, GLN, 's');
    const t1 = mgo(glu, [...line([xR, y2], B1.pts()[0]), ...seg(B1, B1.pts()[0], S3)], 0.4);
    cof('atp', P3, t1, 'adp');
    const pb = hid(PB, posOf(glu, 's')); pb.show({ at: t1 + 0.35 }); glu.b.s = pb;
    const t2 = mgo(glu, [...seg(B1, S3, B1.end()), [xM, y2]], t1 + 1.1);
    const t3 = mgo(glu, [...line([xM, y2], [xM - 22, y2]), ...seg(B2, [xM - 22, y2], S4)], t2 + 0.5);
    const nh3 = hid(NH3, [N4.i.pts()[0][0], N4.i.pts()[0][1] - 9]);
    nh3.show({ at: t3 - 0.95 }); mv(nh3, [...N4.i.pts().slice(0, -3), posOf(glu, 's')], t3 - 0.9, { d: 0.9 });
    delete glu.b.s; pb.as('pi', { at: t3 + 0.3 }); mv(pb, [S4, ...N4.o.pts().slice(1), [N4.o.end()[0], N4.o.end()[1] - 10]], t3 + 0.35, { d: 1.0, out: true });
    nh3.as(NB, { at: t3 + 0.45 }); glu.b.s = nh3;
    mgo(glu, [...seg(B2, S4, B2.end()), Q], t3 + 1.3);
  }, { hl: [18, 256, 964, 260], keep: true });

  /* 3. 길 2, glutamate synthase: glutamine 곁사슬의 N이 α-ketoglutarate로 넘어가고 NADPH가 환원 → glutamate 2개 */
  g.S(3, () => {
    head(54, 540, 3, 'glutamate synthase', '대부분의 원핵생물');
    draw(C1); station(xA, y3, '+ α-ketoglutarate', AKG); draw(N5.all(), 'pen'); cm([S5[0] - 34, y3 - 36], 'NADPH + H⁺', 'pen'); cm([S5[0] + 40, y3 - 36], 'NADP⁺', 'pen');
    station(xR, y3, '2 glutamate', GLU);
    akg2.c.show({ at: 0.1 });
    mgo(akg2, line([xA, y3], S5), 0.4, { d: 1.4 });
    const tq = mgo(glu, [...line(Q, C1.pts()[0]), ...seg(C1, C1.pts()[0], [xW, y3])], 0.7, { d: 2.3 });
    const nb = glu.b.s; delete glu.b.s;
    mv(nb, [posOf(akg2, 'a')], tq + 0.4, { d: 0.9 }); akg2.b.a = nb;
    const tR = tq + 1.3 + 0.9;
    cof('nadph', N5, tR, 'nadp');
    akg2.c.as(C5g, { at: tR + 0.35 });
    mgo(akg2, line(S5, [xR, y3]), tR + 1.0, { d: 1.9 }); mgo(glu, line([xW, y3], [xR - 34, y3]), tR + 1.0, { d: 1.9 });
  }, { hl: [18, 446, 964, 230], keep: true });

  /* 4. 길 2, 하나는 다시 ②로: glutamate 2개 중 하나가 오른쪽 길로 돌아가 glutamine synthetase와 glutamate synthase를 다시 지난다 */
  g.S(4, () => {
    draw(RET); g.N(4, 836, 460);   // 글은 돌아가는 배우의 질소 구슬이 지나는 자리(xE - 23)보다 왼쪽에
    g.T(xE - 28, 474, '하나는 다시\nglutamine\nsynthetase로', { a: 'e', s: 's', c: 'mute', nd: true });
    g.T(xE - 28, 526, '한 바퀴에\nNH₄⁺ 1개로\nglutamate 1개', { a: 'e', s: 's', b: true });
    const m = akg2, F = 320;
    const t0 = mgo(m, [...line(m.c.p, RET.pts()[0]), ...RET.pts().slice(1), [xR, y2]], 0.4, { v: F });
    const t1 = mgo(m, [...line([xR, y2], B1.pts()[0]), ...seg(B1, B1.pts()[0], S3)], t0 + 0.3, { v: F });
    cof('atp', P3, t1, 'adp');
    const pb = hid(PB, posOf(m, 's')); pb.show({ at: t1 + 0.35 }); m.b.s = pb;
    const t3 = mgo(m, [...seg(B1, S3, B1.end()), ...line(B1.end(), [xM - 22, y2]), ...seg(B2, [xM - 22, y2], S4)], t1 + 0.9, { v: F });
    const nh3 = hid(NH3, [N4.i.pts()[0][0], N4.i.pts()[0][1] - 9]);
    nh3.show({ at: t3 - 0.95 }); mv(nh3, [...N4.i.pts().slice(0, -3), posOf(m, 's')], t3 - 0.9, { d: 0.9 });
    delete m.b.s; pb.as('pi', { at: t3 + 0.3 }); mv(pb, [S4, ...N4.o.pts().slice(1), [N4.o.end()[0], N4.o.end()[1] - 10]], t3 + 0.35, { d: 1.0, out: true });
    nh3.as(NB, { at: t3 + 0.45 }); m.b.s = nh3;
    const tq0 = t3 + 1.05;
    akg3.c.show({ at: tq0 }); mgo(akg3, line([xA, y3], S5), tq0 + 0.3, { d: 1.3 });
    const tq = mgo(m, [...seg(B2, S4, B2.end()), ...line(B2.end(), C1.pts()[0]), ...seg(C1, C1.pts()[0], [xW, y3])], tq0 + 0.6, { v: F });
    const nb = m.b.s; delete m.b.s;
    mv(nb, [posOf(akg3, 'a')], tq + 0.3, { d: 0.8 }); akg3.b.a = nb;
    const tR = tq + 1.1 + 0.9;
    cof('nadph', N5, tR, 'nadp');
    akg3.c.as(C5g, { at: tR + 0.35 });
    mgo(glu, line([xR - 34, y3], [xR + 34, y3]), tR + 0.1, { d: 0.7 });   // 앞 바퀴의 glutamate가 오른쪽으로 비켜 앉아야 새로 오는 둘이 그 위를 지나지 않는다
    mgo(akg3, line(S5, [xR, y3]), tR + 0.9, { d: 1.4 }); mgo(m, line([xW, y3], [xR - 34, y3]), tR + 0.9, { d: 1.4 });
  }, { hl: [752, 300, 230, 376], keep: true });

  /* 5. 정리 */
  g.S(5, () => {
    g.R(24, 704, 952, 96, { r: 14, c: 's-ink f-lsoft' });
    g.T(500, 731, 'glutamate와 glutamine은 NH₄⁺를 처음 받는 acceptor이자 다른 아미노산에 아미노기를 주는 donor', { s: 's', b: true });
    g.T(500, 756, '② + ③의 합: NH₄⁺ + α-ketoglutarate + NADPH + ATP → glutamate + NADP⁺ + ADP + Pᵢ', { s: 's', b: true });
    g.T(500, 781, '“glutamate 생합성을 설명하라”는 두 길 다. 길 1만 쓰면 반점 (1116)', { s: 's', b: true, c: 'red' }); g.N(5, 40, 704);
  }, { hl: [16, 696, 968, 112] });
}, '슬라이드 p.4의 두 그림과 p.5의 식을 두 길로 나눠 그렸어요. 길 1은 ① 한 단계로 glutamate를 만들어요. glutamine이 필요하면 그 glutamate는 점선을 따라 ②로 가요. 길 2는 NH₄⁺가 부족할 때 ②와 ③을 이어 도는 고리예요. 고리에서 ②에 들어가는 glutamate는 한 바퀴 돌아온 거예요. 큰 동그라미는 탄소 뼈대 다섯 개, 파란 N은 붙은 질소, 주황 P는 잠깐 붙는 인산이에요. 연두는 α-ketoglutarate, 초록은 아미노산이고, 구조식에서 바뀌는 자리에 색을 칠했어요.', {
  src: '슬라이드 9 p.4–5',
  steps: [
    ['길 1: glutamate dehydrogenase', 'α-ketoglutarate(citric acid cycle)의 C=O 자리에 NH₄⁺가 붙고 물 하나가 빠져 C=N이 생겨요. 이어서 NADPH가 그 이중결합을 환원하면 glutamate예요. 효소는 [[glutamate dehydrogenase]] 하나이고, 이것을 reductive amination이라고 해요. 양쪽으로 갈 수 있는 반응이라 슬라이드처럼 ⇌로 그렸어요. glutamate는 이 한 단계로 완성돼요.'],
    ['길 2: glutamine synthetase', '길 2는 NH₄⁺가 부족할 때 도는 고리예요. 고리에서 여기 들어가는 glutamate는 ④에서 돌아온 거예요. [[glutamine synthetase]]가 glutamate 곁사슬 끝에 두 번째 NH₄⁺를 넣어요. 먼저 ATP의 인산이 곁사슬 carboxyl에 붙어 [[acyl-phosphate]] 중간체가 돼요. 그 자리에 NH₃가 들어오고 Pᵢ가 빠지면 glutamine이에요. 수업에서는 인산이 “자리를 잡아 준다”고 했어요. 위에서 내려오는 점선은 glutamine이 필요할 때 길 1의 glutamate가 이 효소로 오는 길이에요.'],
    ['길 2: glutamate synthase', '대부분의 원핵생물에는 [[glutamate synthase]]도 있어요. glutamine이 곁사슬의 N을 α-ketoglutarate에 넘기고, NADPH가 환원해요. 그러면 N을 하나씩 가진 **glutamate 2개**가 돼요.'],
    ['길 2: 하나는 다시 ②로', 'glutamate 2개 중 하나는 glutamine synthetase로 돌아가 고리를 한 번 더 돌아요. NH₄⁺와 ATP로 glutamine이 되고, α-ketoglutarate와 NADPH를 만나 glutamate 둘로 나와요. 그래서 한 바퀴에 NH₄⁺ 1개로 glutamate가 1개 늘어요. 합치면 NH₄⁺ + α-ketoglutarate + NADPH + ATP → glutamate + NADP⁺ + ADP + Pᵢ예요.'],
    ['정리: 길 1과 길 2', 'glutamate와 glutamine은 NH₄⁺를 처음 받는 acceptor예요. 동시에 다른 아미노산에 아미노기를 주는 donor예요. glutamine synthetase는 두 길에서 하는 일이 달라요. 길 1 쪽에서는 glutamine을 만드는 효소이고, glutamine이 목적지예요. 길 2에서는 NH₄⁺를 붙잡는 첫 단계이고, glutamine은 glutamate로 가는 중간이에요. “glutamate 생합성”을 물으면 길 1과 길 2를 둘 다 써야 해요. glutamate dehydrogenase 하나만 쓰면 반점이에요.'],
  ],
});

/* ───────── 24.2a 탄소 뼈대 6 family (슬라이드 p.5) ───────── */
def('families', '탄소 뼈대 6 family (빨간 이름 = essential)', 1080, 620, (g) => {
  const E = (x, y, t, ess, o = {}) => (o.box ? nbox(g, x, y, t, { size: 's', fill: 'f-sheet', col: ess ? 'red' : undefined }) : g.T(x, y, t, { s: 's', b: true, c: ess ? 'red' : undefined }));
  const panel = (x, y, src) => { g.R(x, y, 340, 262, { r: 16, c: 's-ink f-paper' }); g.T(x + 16, y + 24, src, { a: 's', s: 's', b: true, c: 'mute' }); };
  const down = (x1, y1, x2, y2) => { g.A(x1, y1, x2, y2); return [[x1, y1], [x2, y2]]; };
  /* 배우: 탄소 뼈대가 가는 길(작은 동그라미). 화살표 앞 끝에서 나와 끝까지 가고, 다음 화살표로 이어서, 아미노산에 닿으면 사라진다. 아미노산마다 하나씩 */
  const dot = { t: '', c: 'lime', r: 6 }, V = 240;
  const trace = (segs, t0) => {
    const a = g.ACT(dot, ...segs[0][0], { hide: true }); let t = t0;
    segs.forEach(([p, q], i) => { const last = i === segs.length - 1, d = +(Math.hypot(q[0] - p[0], q[1] - p[1]) / V).toFixed(2); a.go([p], { at: t, d: 0.01 }); a.show({ at: t + 0.02 }); a.go([q], { at: t + 0.08, d, out: true, lin: true }); t += 0.08 + d + 0.22; });
  };
  const fan = (trunk, legs, t0 = 0.3, gap = 0.35) => legs.forEach((l, i) => trace([...trunk, ...l], t0 + gap * i));
  g.S(1, () => {
    panel(20, 20, 'citric acid cycle');
    nbox(g, 190, 74, 'oxaloacetate', { blank: true }); const a = down(190, 86, 190, 110);
    E(190, 134, 'aspartate', false, { box: true });
    const b = [[64, 'asparagine', false], [150, 'methionine', true], [240, 'threonine', true], [322, 'lysine', true]].map(([x, t, e]) => { const r = down(190, 146, x, 192); E(x, 210, t, e, { box: t === 'threonine' }); return r; });
    const c = down(240, 222, 240, 248); E(240, 266, 'isoleucine', true); g.N(1, 334, 44);
    fan([a], [[], [b[0]], [b[1]], [b[2]], [b[3]], [b[2], c]]);
  }, { hl: [12, 12, 356, 278], keep: true });
  g.S(2, () => {
    panel(370, 20, 'glycolysis');
    nbox(g, 540, 74, 'pyruvate', { blank: true });
    const b = [[456, 'alanine', false], [540, 'valine', true], [624, 'leucine', true]].map(([x, t, e]) => { const r = down(540, 86, x, 150); E(x, 170, t, e); return r; });
    g.N(2, 684, 44);
    fan([], b.map((r) => [r]));
  }, { hl: [362, 12, 356, 278], keep: true });
  g.S(3, () => {
    panel(720, 20, 'pentose phosphate pathway');
    nbox(g, 890, 74, 'ribose 5-phosphate', { blank: true }); const a = down(890, 86, 890, 150); E(890, 170, 'histidine', true); g.N(3, 1034, 44);
    fan([a], [[]]);
  }, { hl: [712, 12, 356, 278], keep: true });
  g.S(4, () => {
    panel(20, 300, 'glycolysis + pentose phosphate pathway');
    g.R(92, 340, 196, 56, { r: 10, c: 's-ink f-lsoft' }); g.L(190, 362, 'phosphoenolpyruvate', { b: true, alts: ['PEP'] }); g.L(190, 384, '+ erythrose 4-phosphate', { b: true, alts: ['erythrose 4-phosphate'] });
    const b = [[96, 'phenylalanine', true, true], [206, 'tyrosine', false], [300, 'tryptophan', true]].map(([x, t, e, bx]) => { const r = down(190, 398, x, 444); E(x, 464, t, e, { box: bx }); return r; });
    const c = down(96, 476, 96, 506); E(96, 524, 'tyrosine', false); g.T(150, 524, '(사람)', { a: 's', s: 's', c: 'mute' }); g.N(4, 334, 324);
    fan([], [[b[0]], [b[1]], [b[2]], [b[0], c]]);
  }, { hl: [12, 292, 356, 278], keep: true });
  g.S(5, () => {
    panel(370, 300, 'citric acid cycle');
    nbox(g, 540, 354, 'α-ketoglutarate', { blank: true, alts: ['alpha-ketoglutarate'] }); const a = down(540, 366, 540, 390);
    E(540, 414, 'glutamate', false, { box: true });
    const b = [[456, 'glutamine'], [540, 'proline'], [624, 'arginine']].map(([x, t]) => { const r = down(540, 426, x, 476); E(x, 494, t, false); return r; });
    g.T(624, 514, '(예외: 단계 많음)', { s: 's', c: 'mute' }); g.N(5, 684, 324);
    fan([a], [[], ...b.map((r) => [r])]);
  }, { hl: [362, 292, 356, 278], keep: true });
  g.S(6, () => {
    panel(720, 300, 'glycolysis');
    nbox(g, 890, 354, '3-phosphoglycerate', { blank: true }); const a = down(890, 366, 890, 390);
    E(890, 414, 'serine', false, { box: true });
    const b = [[830, 'cysteine'], [950, 'glycine']].map(([x, t]) => { const r = down(890, 426, x, 476); E(x, 494, t, false); return r; }); g.N(6, 1034, 324);
    fan([a], [[], ...b.map((r) => [r])]);
  }, { hl: [712, 292, 356, 278], keep: true });
  g.S(7, () => {
    g.R(20, 576, 1040, 36, { r: 12, c: 's-ink f-lsoft' });
    g.T(540, 599, 'essential 9개는 빨간 이름이고 먹어야 해요. nonessential 11개는 반응이 짧아요(arginine만 예외). E. coli는 20개를 모두 만들어요.', { s: 's', b: true });
  }, { hl: [12, 568, 1056, 52] });
}, '슬라이드 p.5의 family 그림을 따라 그렸어요. 위 회색 글씨가 그 뼈대가 나오는 경로예요.', {
  src: '슬라이드 9 p.5–6',
  steps: [
    ['Oxaloacetate family', 'citric acid cycle의 [[oxaloacetate]]가 aspartate가 되고, aspartate에서 asparagine, methionine, threonine, lysine이 나와요. threonine에서 isoleucine이 나와요.'],
    ['Pyruvate family', 'glycolysis의 [[pyruvate]]에서 alanine, valine, leucine이 나와요.'],
    ['Ribose 5-phosphate family', 'pentose phosphate pathway의 [[ribose 5-phosphate]]에서 histidine이 나와요.'],
    ['Phosphoenolpyruvate + erythrose 4-phosphate', 'glycolysis의 [[phosphoenolpyruvate]]와 pentose phosphate pathway의 [[erythrose 4-phosphate]]가 재료예요. 여기서 방향족인 phenylalanine, tyrosine, tryptophan이 나와요. 사람은 tyrosine을 phenylalanine에서 만들어요.'],
    ['α-Ketoglutarate family', 'citric acid cycle의 [[α-ketoglutarate]]가 glutamate가 되고, glutamate에서 glutamine, proline, arginine이 나와요. arginine은 nonessential인데 단계가 많은 예외예요.'],
    ['3-Phosphoglycerate family', 'glycolysis의 [[3-phosphoglycerate]]가 serine이 되고, serine에서 cysteine과 glycine이 나와요.'],
    ['Essential vs nonessential', '사람은 nonessential 11개만 만들고 **essential 9개**(빨간 이름)는 먹어야 해요. essential은 histidine, isoleucine, leucine, lysine, methionine, phenylalanine, threonine, tryptophan, valine이에요.'],
  ],
});

/* ───────── 24.2b Transamination과 asparagine (슬라이드 p.6) ───────── */
def('transam', 'Transamination과 asparagine', 980, 470, (g) => {
  /* 배우: 아미노기(NH₂)와 탄소 뼈대. 칸마다 그림이 쌓이므로 keep */
  const P = (t, c = 'lime') => ({ t, c, pill: true }), NH2 = P('NH₂', 'pen');
  const am = [96, 146, 196].map((y) => g.ACT(NH2, 196, y - 30, { hide: true }));
  g.S(1, () => {
    lab(g, 186, 46, 'α-ketoacid + 아미노기 → 아미노산', { s: 's' });
    [[96, 'α-ketoglutarate', 'glutamate'], [146, 'oxaloacetate', 'aspartate'], [196, 'pyruvate', 'alanine']].forEach(([y, a, b]) => { g.T(40, y, a, { a: 's', b: true }); g.A(166, y - 5, 226, y - 5); g.L(236, y, b, { a: 's', b: true }); });
    g.T(186, 230, '아미노기 하나만 붙이면 한 단계', { s: 's', c: 'mute' }); g.N(1, 330, 46);
    /* 아미노기 하나가 화살표에 내려앉아 아미노산으로 들어간다 */
    am.forEach((x, i) => { const y = [96, 146, 196][i]; x.show({ at: 0.2 + 0.7 * i }); x.go([[196, y - 16], [226, y - 12]], { at: 0.35 + 0.7 * i, d: 0.6, curve: true, out: true }); });
  }, { hl: [26, 26, 324, 216], keep: true });
  const pair = (x1, x2, top, prod, alts, ab) => {
    g.T(x1, 78, 'glutamate', { b: true }); g.A(x1, 90, x1, 188); g.T(x1, 208, 'α-ketoglutarate', { b: true });
    g.T(x2, 78, top, { b: true }); g.A(x2, 90, x2, 188); g.L(x2, 208, prod, { b: true, alts });
    g.A(x1 + 8, 140, x2 - 8, 140, { c: 's-pen', m: 'pen', bend: -24 }); g.CMP(() => g.T((x1 + x2) / 2, 118, 'NH₂', { s: 's', b: true, c: 'pen' }));
    g.T((x1 + x2) / 2, 164, 'transaminase (PLP)', { s: 's', c: 'mute' });
    g.T((x1 + x2) / 2, 240, `${top} + glutamate ⇌ ${prod} + α-ketoglutarate`, { s: 's' });
    /* glutamate가 아미노기를 넘기고 α-ketoglutarate로, α-ketoacid는 받아서 아미노산으로 */
    const [ta, tb] = ab, d = g.ACT(P('Glu', 'ok'), x1, 104, { hide: true }), k = g.ACT(P(ta), x2, 104, { hide: true }), n = g.ACT(NH2, x1, 140, { hide: true });
    d.show({ at: 0.1 }); k.show({ at: 0.2 });
    d.go([[x1, 140]], { at: 0.5, d: 0.7 }); k.go([[x2, 140]], { at: 0.5, d: 0.7 });
    n.show({ at: 1.25 }); d.as(P('α-KG'), { at: 1.25 });
    n.go(bendPts([x1 + 8, 140], [x2 - 8, 140], -24).slice(1), { at: 1.35, d: 1.0, out: true }); k.as(P(tb, 'ok'), { at: 2.4 });
    d.go([[x1, 176]], { at: 2.5, d: 0.6, out: true }); k.go([[x2, 176]], { at: 2.5, d: 0.6 });
    return k;
  };
  g.S(2, () => { pair(430, 590, 'oxaloacetate', 'aspartate', undefined, ['OAA', 'Asp']); g.N(2, 652, 46); }, { hl: [362, 46, 306, 208], keep: true });
  g.S(3, () => { pair(730, 890, 'pyruvate', 'alanine', undefined, ['Pyr', 'Ala']); g.N(3, 958, 46); }, { hl: [668, 46, 306, 208], keep: true });
  g.P('M30 266 H950', { c: 's-mute s-dash', dd: false });
  g.S(4, () => {
    lab(g, 40, 300, 'asparagine: 새 NH₄⁺를 넣을 때는 ATP로 먼저 자리를 잡는다', { a: 's', s: 's' });
    seq(g, 354, [{ t: 'aspartate' }, { arrow: 'ATP → PPᵢ', len: 130 }, { t: 'acyl-adenylate intermediate', blank: true, alts: ['acyl-adenylate', 'adenylated intermediate'] }, { arrow: 'NH₄⁺ → AMP', len: 140 }, { t: 'asparagine', blank: true }], 34);
    g.T(40, 400, 'aspartate + NH₄⁺ + ATP → asparagine + AMP + PPᵢ + H⁺', { a: 's', s: 's', b: true }); g.N(4, 680, 300);
    /* 이 줄의 aspartate가 ATP로 AMP를 달고(PPᵢ는 떨어짐), NH₄⁺가 그 자리에 들어가 asparagine(AMP는 떨어짐). 칸을 건너오지 않는다 */
    const atp = g.ACT('atp', 179, 372, { hide: true }), ppi = g.ACT(P('PPᵢ', 'ink'), 179, 316, { hide: true });
    const nh4 = g.ACT(P('NH₄⁺', 'pen'), 522, 372, { hide: true }), amp = g.ACT(P('AMP', 'ink'), 522, 316, { hide: true });
    const asp = g.ACT(P('Asp', 'ok'), 70, 316, { hide: true }); asp.show({ at: 0.2 });
    atp.show({ at: 1.2 }); atp.go([[179, 316]], { at: 1.6, d: 0.6, out: true });
    asp.go([[179, 316]], { at: 1.6, d: 0.6 }); asp.as(P('Asp~AMP', 'ok'), { at: 2.25 }); ppi.show({ at: 2.25 }); ppi.go([[179, 372]], { at: 2.35, d: 0.5, out: true });
    asp.go([[336, 316]], { at: 2.6, d: 0.7 });
    nh4.show({ at: 3.0 }); nh4.go([[522, 316]], { at: 3.5, d: 0.5, out: true });
    asp.go([[522, 316]], { at: 3.4, d: 0.6 }); asp.as(P('Asn', 'ok'), { at: 4.05 }); amp.show({ at: 4.05 }); amp.go([[522, 372]], { at: 4.15, d: 0.5, out: true });
    asp.go([[632, 316]], { at: 4.3, d: 0.5 });
  }, { hl: [26, 280, 676, 136], keep: true });
  g.S(5, () => {
    g.R(720, 286, 240, 168, { r: 16, c: 's-ink f-lsoft' });
    lab(g, 840, 314, 'ATP로 자리 잡기');
    g.T(840, 342, 'glutamine: acyl-phosphate', { s: 's', b: true }); g.T(840, 362, '(ATP → ADP + Pᵢ)', { s: 's', c: 'mute' });
    g.T(840, 392, 'asparagine: acyl-adenylate', { s: 's', b: true }); g.T(840, 412, '(ATP → AMP + PPᵢ)', { s: 's', c: 'mute' });
    g.T(840, 438, '그 자리에 NH₃가 들어감', { s: 's', c: 'pen', b: true }); g.N(5, 948, 300);
  }, { hl: [712, 278, 256, 184] });
}, '슬라이드 p.6을 그림으로 옮겼어요. 화살표 두 개가 맞물린 모양이 transamination이에요: glutamate가 주고 α-ketoacid가 받아요.', {
  src: '슬라이드 9 p.6',
  steps: [
    ['α-Ketoacid → 아미노산', 'α-ketoglutarate, oxaloacetate, pyruvate는 아미노기 하나만 붙이면 한 단계에 [[glutamate]], [[aspartate]], [[alanine]]이 돼요. α-ketoglutarate는 NH₄⁺를 직접 받을 수도 있어요(reductive amination).'],
    ['Transamination: oxaloacetate → aspartate', 'glutamate의 아미노기를 oxaloacetate로 옮기면 aspartate가 되고, glutamate는 α-ketoglutarate로 돌아가요. 효소는 **pyridoxal phosphate(PLP)-dependent transaminase**예요.'],
    ['Transamination: pyruvate → alanine', '같은 방식으로 pyruvate와 glutamate가 alanine과 α-ketoglutarate가 돼요(pyruvate + glutamate ⇌ alanine + α-ketoglutarate). 대부분의 아미노산 합성에 transamination이 필요해요.'],
    ['Asparagine: acyl-adenylate', 'ATP로 aspartate의 곁사슬에 AMP를 붙이고 PPᵢ를 내보내 [[acyl-adenylate intermediate]]를 만들어요. NH₄⁺가 들어오고 AMP가 나가면 [[asparagine]]이 돼요.'],
    ['ATP로 자리 잡기', '새 아미노기를 넣을 때는 ATP로 먼저 자리를 잡아요. glutamine은 acyl-phosphate를 거치며 ATP가 ADP가 돼요. asparagine은 acyl-adenylate를 거치며 ATP가 AMP와 PPᵢ로 나뉘어요.'],
  ],
});

/* ───────── 24.2c Glutamate → proline과 arginine (슬라이드 p.7) ───────── */
def('glufam', 'Glutamate에서 proline과 arginine으로', 1060, 530, (g) => {
  /* 슬라이드 p.7의 두 그림. 윗줄은 α-ketoglutarate에서 glutamic γ-semialdehyde까지 뼈대 둘이 줄지어 가고, 거기서 갈라진다.
     왼쪽 아래로 가는 하나는 고리를 닫아 proline, 아래로 가는 하나는 아미노기를 하나 더 받아 ornithine이 되고 urea cycle을 돈다.
     urea cycle은 슬라이드처럼 시계 방향이고 ornithine을 맨 위에 둔다. ornithine에서 citrulline까지가 mitochondrial matrix다.
     배우: 탄소 뼈대(C5, cycle에서는 C6, C10)와 거기 붙는 질소(N), 인산(P). 연두는 아미노기가 없는 것, 초록은 아미노산.
     자리(●)는 선 위에 있고 이름은 그 아래에 둔다. 윗줄의 자리에는 둘이 나란히(가운데 ±28) 선다 */
  const V = 150;
  const { draw, actor, mv } = stage(g, V);
  const A = 96, X0 = 100, X1 = 312, X2 = 520, X3 = 760, PY = 236, X4 = 440, X5 = 160, D = 28;
  const cx = 788, cy = 370, R = 110, CR = [cx, cy, R, R];
  const rd = (a) => (a * Math.PI) / 180;
  const f1x = (v) => +v.toFixed(1);
  const on = (a, r = R) => [f1x(cx + r * Math.cos(rd(a))), f1x(cy + r * Math.sin(rd(a)))];
  const add = (p, ...vs) => vs.reduce((q, [v, k]) => [f1x(q[0] + v[0] * k), f1x(q[1] + v[1] * k)], p);
  /* 화살표에 닿는 휘어진 화살표(슬라이드의 ATP → ADP 같은 것). t는 화살표가 가는 쪽, n은 휘어진 화살표가 있는 쪽 */
  const swoosh = (s, t, n, a = 34, h = 28) => {
    const i0 = add(s, [t, -a], [n, h]), o1 = add(s, [t, a], [n, h]);
    const ib = () => path(i0).C(add(s, [t, -a], [n, 10]), add(s, [t, -18]), s);
    return { s, n, i0, o1, i: ib(), o: path(s).C(add(s, [t, 18]), add(s, [t, a], [n, 10]), o1), all: () => ib().C(add(s, [t, 18]), add(s, [t, a], [n, 10]), o1) };
  };
  /* 휘어진 화살표 끝의 이름(전체와 빈칸에서만). n 쪽으로 조금 떨어뜨린다 */
  const cm = (sw, end, s, c, o = {}) => {
    const q = add(end === 'i' ? sw.i0 : sw.o1, [sw.n, 10]), n = sw.n;
    const a = Math.abs(n[0]) > Math.abs(n[1]) ? (n[0] > 0 ? 's' : 'e') : 'm';
    const y = a === 'm' ? (n[1] < 0 ? q[1] - 1 : q[1] + 10) : q[1] + 4;
    g.CMP(() => g.T(q[0], y, s, { a, s: 's', b: true, c, ...o }));
  };
  const seg = (pb, p0, p1) => { const pts = pb.pts(); return pts.slice(near(pts, p0) + 1, near(pts, p1) + 1); };   // 길의 p0 다음부터 p1까지
  const line = (p, q) => path(p).L(q).pts().slice(1);
  const ring = (a0, a1) => path(on(a0)).E(CR, a0, a1);   // cycle 위를 a0에서 a1까지(시계 방향)

  /* ───── 길 ───── */
  const RT = [1, 0], LT = [-1, 0], UP = [0, -1];
  const A1 = path([X0 + 44, A]).L([X1 - 44, A]), S1 = [206, A];
  const A2 = path([X1 + 44, A]).L([X2 - 44, A]), S2 = [416, A];
  const A3 = path([X2 + 44, A]).L([X3 - 44, A]), S3 = [640, A];
  const N1 = swoosh(S1, RT, UP), P2 = swoosh(S2, RT, UP), N3 = swoosh(S3, RT, UP, 40);
  /* proline 쪽: 왼쪽 아래로 고리를 닫고(− H₂O), 왼쪽으로 NADPH 환원 */
  const d0 = [X3 - D - 10, A + 18], d1 = [X4 + 22, PY - 12];
  const DG = path(d0).L(d1), dl = Math.hypot(d1[0] - d0[0], d1[1] - d0[1]), dt = [(d1[0] - d0[0]) / dl, (d1[1] - d0[1]) / dl];
  const S6 = [f1x((d0[0] + d1[0]) / 2), f1x((d0[1] + d1[1]) / 2)], W6 = swoosh(S6, dt, [dt[1], -dt[0]]);
  const PR = path([X4 - 30, PY]).L([X5 + 30, PY]), S7 = [300, PY], N7 = swoosh(S7, LT, UP);
  /* arginine 쪽: 아래로 transamination(glutamate → α-ketoglutarate), 그리고 cycle */
  const VT = path([cx, A + 20]).L([cx, cy - R - 18]), S8 = [cx, f1x((A + 20 + cy - R - 18) / 2)], T8 = swoosh(S8, [0, 1], [1, 0]);
  const tg = (a) => [-Math.sin(rd(a)), Math.cos(rd(a))], nr = (a) => [Math.cos(rd(a)), Math.sin(rd(a))];
  const at4 = (a) => swoosh(on(a), tg(a), nr(a));
  const CPs = at4(-20), ASs = at4(45), FUs = at4(135), URs = at4(225);

  /* ───── 배우 ───── */
  const C5 = { t: 'C5', c: 'lime', r: 12 }, C5g = { t: 'C5', c: 'ok', r: 12 }, C6 = { t: 'C6', c: 'ok', r: 12 }, C10 = { t: 'C10', c: 'ok', r: 12 };
  const NB = { t: 'N', c: 'pen', r: 8 }, PB = { t: 'P', c: 'half', r: 8 };
  const OFF = { a: [-15, -19], s: [15, -19], r: [0, -21] };   // α 자리, 곁사슬 끝, 고리를 닫은 N
  const hid = (k, p) => actor(k, p, { hide: true });
  const mol = (p, o) => ({ c: actor(C5, p, o), b: {} });
  const mgo = (m, pts, at, o = {}) => {
    const t = mv(m.c, pts, at, o), d = +(t - at).toFixed(2);
    for (const [k, h] of Object.entries(m.b)) mv(h, pts.map((q) => [q[0] + OFF[k][0], q[1] + OFF[k][1]]), at, { d });
    return t;
  };
  const posOf = (m, k) => [m.c.p[0] + OFF[k][0], m.c.p[1] + OFF[k][1]];
  /* 휘어진 화살표로 들어와 tA에 닿는다. as가 있으면 바뀌어 나가는 쪽으로 나가고, 없으면 그 자리에 남는다 */
  const cof = (k, sw, tA, as) => {
    const h = hid(k, add(sw.i0, [sw.n, 9]));
    h.show({ at: tA - 0.95 }); mv(h, sw.i.pts(), tA - 0.9, { d: 0.9 });
    if (as) mv(h, [...sw.o.pts().slice(1), add(sw.o1, [sw.n, 10])], tA + 0.35, { d: 0.9, as, out: true });
    return h;
  };
  /* 반응 자리에서 생겨 나가는 쪽으로만 나간다(H₂O, Pᵢ, fumarate, urea) */
  const leave = (k, sw, t0, ext = 10) => { const h = hid(k, sw.s); h.show({ at: t0 }); mv(h, [...sw.o.pts().slice(1), add(sw.o1, [sw.n, ext])], t0 + 0.05, { d: 1.0, out: true }); return h; };

  const s1 = mol([X0 + D, A]), s2 = mol([X0 - D, A]);   // 앞이 s1(나중에 ornithine), 뒤가 s2(나중에 proline)
  /* 둘을 같은 시간에 윗줄의 x1, x2로 */
  const move2 = (x1, x2, at) => {
    const d = Math.max(0.5, +(Math.max(Math.abs(x1 - s1.c.p[0]), Math.abs(x2 - s2.c.p[0])) / V).toFixed(2));
    mgo(s1, line(s1.c.p, [x1, A]), at, { d }); return mgo(s2, line(s2.c.p, [x2, A]), at, { d });
  };
  /* 윗줄 한 칸: 앞의 것이 반응 자리 S에서 반응할 때 뒤의 것은 G만큼 뒤에서 기다린다(들어오는 휘어진 화살표와 부딪지 않게).
     뒤의 것이 반응할 때는 앞의 것이 G만큼 앞에 있다(나가는 화살표와 부딪지 않게). 끝나면 둘이 다음 자리로 */
  const G = 96;
  const pass = (S, xNext, react, at) => {
    let t = move2(S[0], S[0] - G, at); react(s1, t);
    t = move2(S[0] + G, S[0], t + 0.8); react(s2, t);
    return move2(xNext + D, xNext - D, t + 0.8);
  };

  /* 1. α-ketoglutarate에 아미노기가 붙어 glutamate (탄소는 그대로 5) */
  g.S(1, () => {
    g.T(X0, A + 30, 'α-ketoglutarate', { b: true });
    draw(A1); draw(N1.i, 'pen'); cm(N1, 'i', '+ 아미노기', 'pen');
    g.T(S1[0], A + 54, 'glutamate dehydrogenase', { s: 's', c: 'mute' }); g.T(S1[0], A + 68, '또는 transamination', { s: 's', c: 'mute' });
    g.L(X1, A + 30, 'glutamate', { b: true }); g.N(1, X1 - 58, A + 26);
    pass(S1, X1, (m, tA) => {
      const nh = cof({ t: 'NH₂', c: 'pen', pill: true }, N1, tA);
      nh.as(NB, { at: tA + 0.1 }); mv(nh, [posOf(m, 'a')], tA + 0.15, { d: 0.35 }); m.b.a = nh;
      m.c.as(C5g, { at: tA + 0.35 });
    }, 0.4);
  }, { hl: [26, 44, 336, 132], keep: true });

  /* 2. ATP로 곁사슬 끝에 인산을 붙여 acyl-phosphate, NADPH로 환원하면서 Pᵢ가 나가 glutamic γ-semialdehyde. 여기가 갈림길 */
  g.S(2, () => {
    draw(A2); draw(P2.all(), 'ok'); cm(P2, 'i', 'ATP', 'ok'); cm(P2, 'o', 'ADP', 'ok');
    g.T(X2, A + 30, 'acyl-phosphate', { s: 's', b: true });
    draw(A3); draw(N3.all(), 'pen'); cm(N3, 'i', 'NADPH + H⁺', 'pen'); cm(N3, 'o', 'NADP⁺ + Pᵢ', 'pen');
    g.N(2, X3 + D + 34, A); g.L(X3 + D + 54, A + 4, 'glutamic γ-semialdehyde', { a: 's', b: true, alts: ['glutamic gamma-semialdehyde', 'glutamate semialdehyde'] });
    const t = pass(S2, X2, (m, tA) => {
      cof('atp', P2, tA, 'adp');
      const pb = hid(PB, posOf(m, 's')); pb.show({ at: tA + 0.35 }); m.b.s = pb;
    }, 0.4);
    pass(S3, X3, (m, tA) => {
      cof('nadph', N3, tA, 'nadp');
      const pb = m.b.s; delete m.b.s; pb.as('pi', { at: tA + 0.4 }); mv(pb, [S3, ...N3.o.pts().slice(1), add(N3.o1, [UP, 10])], tA + 0.95, { d: 0.9, out: true });   // NADP⁺가 앞서 간 뒤 같은 길로
    }, t + 0.5);
  }, { hl: [340, 44, 712, 92], keep: true });

  /* 3. 뒤의 것(s2)은 물이 빠지며 곁사슬 끝과 α 자리의 N이 이어져 고리가 닫히고(Δ1-pyrroline 5-carboxylate), NADPH로 환원돼 proline */
  g.S(3, () => {
    draw(DG); draw(W6.o, 'red'); cm(W6, 'o', 'H₂O', 'red');
    g.L(X4, PY + 30, 'Δ1-pyrroline 5-carboxylate', { b: true, alts: ['D1-pyrroline 5-carboxylate', 'pyrroline 5-carboxylate', 'pyrroline-5-carboxylate'] });
    draw(PR); draw(N7.all(), 'pen'); cm(N7, 'i', 'NADPH + H⁺', 'pen'); cm(N7, 'o', 'NADP⁺', 'pen');
    g.L(X5, PY + 32, 'proline', { b: true, s: 'l' }); g.N(3, X5 - 54, PY + 27);
    const t1 = mgo(s2, [...line(s2.c.p, d0), ...seg(DG, d0, S6)], 0.4);
    leave('w', W6, t1 + 0.2);
    const nb = s2.b.a; delete s2.b.a; mv(nb, [posOf(s2, 'r')], t1 + 0.35, { d: 0.5 }); s2.b.r = nb;
    const t2 = mgo(s2, [...seg(DG, S6, d1), [X4, PY]], t1 + 1.2);
    const t3 = mgo(s2, [...line([X4, PY], [X4 - 30, PY]), ...seg(PR, [X4 - 30, PY], S7)], t2 + 0.5);
    cof('nadph', N7, t3, 'nadp');
    mgo(s2, [...seg(PR, S7, PR.end()), [X5, PY]], t3 + 1.0);
  }, { hl: [86, 178, 554, 102], keep: true });

  /* 4. 앞의 것(s1)은 glutamate에게서 아미노기를 하나 더 받아(transamination) ornithine. 곁사슬 끝에 N이 붙는다 */
  g.S(4, () => { g.L(cx, cy - R + 36, 'ornithine', { b: true }); }, { keep: true });   // cycle 안쪽, 자리 바로 아래: 바깥은 들어오는 화살표와 urea 자리, 배우의 질소 구슬이 지나는 길
  g.S(4, () => {
    draw(VT); draw(T8.all(), 'pen'); cm(T8, 'i', 'glutamate', 'pen', { nd: true }); cm(T8, 'o', 'α-ketoglutarate', 'pen');
    g.T(cx - 28, S8[1] + 4, 'transamination', { a: 'e', s: 's', b: true });
    g.N(4, cx, cy - R + 58);
    const t1 = mgo(s1, line(s1.c.p, S8), 0.4);
    cof({ t: 'Glu', c: 'ok', pill: true }, T8, t1, { t: 'α-KG', c: 'lime', pill: true });
    const nb = hid(NB, posOf(s1, 's')); nb.show({ at: t1 + 0.35 }); s1.b.s = nb;
    mgo(s1, line(S8, on(-90)), t1 + 1.35);   // α-ketoglutarate가 나간 뒤에
  }, { hl: [660, 104, 268, 230], keep: true });

  /* 5. urea cycle을 시계 방향으로: + carbamoyl phosphate(C1) → citrulline(C6), + aspartate(C4) → argininosuccinate(C10), − fumarate(C4) → arginine(C6) */
  g.S(5, () => {
    g.R(cx + 42, cy - R + 20, 1052 - cx - 42, R + 36, { r: 18, c: 'f-paper', dd: false });   // ornithine에서 citrulline까지. 테두리 없이 칠만 해서 cycle의 화살표와 엇갈리는 선이 없다. aspartate는 바깥(cytoplasm)에서 들어온다
    g.T(1044, cy + 46, 'mitochondrial matrix', { a: 'e', s: 's', c: 'mute' }); g.T(1044, cy + 78, 'cytoplasm', { a: 'e', s: 's', c: 'mute' });
    draw(ring(-78, -12)); g.L(cx + R + 32, cy + 4, 'citrulline', { a: 's', b: true });   // 이름은 지나가는 배우의 질소 구슬보다 바깥에
    draw(ring(12, 78)); g.L(cx, cy + R + 26, 'argininosuccinate', { b: true });
    draw(ring(102, 168)); g.L(cx - R - 30, cy + 5, 'arginine', { a: 'e', b: true, s: 'l' }); g.N(5, cx - R - 118, cy);
  }, { keep: true });
  g.S(5, () => {
    draw(CPs.i, 'ink'); g.L(CPs.i0[0] + 12, CPs.i0[1] + 20, 'carbamoyl phosphate', { a: 's', s: 's', b: true });   // 들어오는 C1이 나타나는 자리보다 아래
    g.T(CPs.i0[0] + 72, CPs.i0[1] + 40, 'CO₂ + NH₄⁺에서', { s: 's', c: 'mute' });   // 이름 가운데 아래. 빈칸 상자보다 아래, 지나가는 질소 구슬보다 오른쪽
    draw(ASs.i, 'ink'); cm(ASs, 'i', '+ aspartate', 'ink');
    draw(FUs.o, 'ink'); cm(FUs, 'o', '− fumarate', 'ink');
    let t = mgo(s1, ring(-90, -20).pts().slice(1), 0.4);
    const cp = cof({ t: 'C1', c: 'lime', r: 10 }, CPs, t); cp.hide({ at: t + 0.3 }); s1.c.as(C6, { at: t + 0.3 });
    t = mgo(s1, ring(-20, 0).pts().slice(1), t + 0.8);
    t = mgo(s1, ring(0, 45).pts().slice(1), t + 0.6);
    const as = cof({ t: 'C4', c: 'ok', r: 12 }, ASs, t); as.hide({ at: t + 0.3 }); s1.c.as(C10, { at: t + 0.3 });
    t = mgo(s1, ring(45, 90).pts().slice(1), t + 0.8);
    t = mgo(s1, ring(90, 135).pts().slice(1), t + 0.6);
    leave({ t: 'C4', c: 'lime', r: 12 }, FUs, t + 0.2); s1.c.as(C6, { at: t + 0.2 });
    mgo(s1, ring(135, 180).pts().slice(1), t + 1.0);
  }, { hl: [546, 276, 508, 254], keep: true });

  /* 6. arginine에 물이 들어가 urea(C1)가 빠지면 다시 ornithine(C5). 이 고리가 urea cycle */
  g.S(6, () => {
    draw(ring(192, 258)); draw(URs.all(), 'ink'); cm(URs, 'i', 'H₂O', 'ink');
    const q = add(URs.o1, [URs.n, 22]); g.L(q[0], q[1] - 1, 'urea', { s: 's', b: true });   // 나가는 urea가 멈추는 자리(o1 + 10n)보다 바깥
    g.L(cx - 22, cy + 34, 'urea cycle', { b: true }); g.N(6, cx - 76, cy + 30);
    g.T(cx - R - 30, cy + 32, 'nonessential인데', { a: 'e', s: 's', b: true, c: 'red' });
    g.T(cx - R - 30, cy + 50, '단계가 많은 예외', { a: 'e', s: 's', b: true, c: 'red' });
    const t = mgo(s1, ring(180, 225).pts().slice(1), 0.4);
    cof('w', URs, t).hide({ at: t + 0.3 }); leave({ t: 'urea', c: 'ink', pill: true }, URs, t + 0.35, 0);   // 이름(urea)과 겹치지 않게 화살표 끝에서 사라진다 s1.c.as(C5g, { at: t + 0.35 });
    mgo(s1, ring(225, 270).pts().slice(1), t + 1.1);
  }, { hl: [544, 210, 278, 226] });
}, '작년 기말 8번 문제예요. α-ketoglutarate부터 써야 해요. 뼈대 둘이 같이 가다가 ②에서 두 갈래로 갈라져요. ③은 고리를 닫는 쪽이고, ④부터 ⑥은 아미노기를 하나 더 받아 한 바퀴 도는 쪽이에요. 공의 C5, C6, C10은 탄소 수, 파란 N은 붙은 질소, 주황 P는 잠깐 붙는 인산이에요.', {
  src: '슬라이드 9 p.7',
  steps: [
    ['α-Ketoglutarate → glutamate', 'citric acid cycle의 α-ketoglutarate에 아미노기가 붙어 [[glutamate]]가 돼요. glutamate dehydrogenase나 transamination으로 붙어요. α-ketoglutarate부터 물으면 여기부터 써요.'],
    ['→ Glutamic γ-semialdehyde', 'ATP로 곁사슬을 acyl-phosphate로 만든 뒤 NADPH로 환원하면, Pᵢ가 나가고 [[glutamic γ-semialdehyde]]가 돼요. 여기가 갈림길이에요.'],
    ['Proline 쪽: 고리 닫기', '물이 빠지며 α 자리의 N이 곁사슬 끝과 이어져 고리가 닫혀요. 이것이 [[Δ1-pyrroline 5-carboxylate]]이고, NADPH로 환원되면 [[proline]]이 돼요.'],
    ['Arginine 쪽: ornithine', 'glutamic γ-semialdehyde가 transamination으로 아미노기를 하나 더 받아 [[ornithine]]이 돼요. 아미노기는 glutamate가 주고, glutamate는 α-ketoglutarate가 돼요.'],
    ['Urea cycle → arginine', 'ornithine에 [[carbamoyl phosphate]]가 붙어 [[citrulline]]이 돼요(mitochondrial matrix). aspartate가 더해져 [[argininosuccinate]]가 되고, fumarate가 빠지면 [[arginine]]이 돼요.'],
    ['Urea가 빠지고 다시 ornithine', 'arginine에 물이 들어가 urea가 빠지면 다시 ornithine이 돼요. 이 고리가 [[urea cycle]]이에요. arginine은 nonessential인데 단계가 많은 예외예요. “시험 문제는 예외가 나와.”'],
  ],
});

/* ───────── 24.2d 3-Phosphoglycerate → serine → glycine · cysteine (슬라이드 p.7, p.10) ───────── */
def('serine3pg', '3-Phosphoglycerate → serine → glycine과 cysteine', 980, 490, (g) => {
  const X = 150;
  const side = (y, a, b) => { g.T(X + 16, y - 6, a, { a: 's', s: 's', b: true }); g.T(X + 16, y + 12, b, { a: 's', s: 's', c: 'mute' }); };
  /* 배우: serine이 되는 탄소 뼈대(C3)와 단계마다 곁에서 바뀌는 것(NAD⁺ → NADH, glutamate → α-ketoglutarate, H₂O → Pᵢ).
     곁의 것은 화살표 왼쪽 빈자리에서 와서 뼈대에 닿아 바뀌고, 왼쪽으로 빠져나가 사라진다(오른쪽 글을 가리지 않게). 4단계에서 serine이 하나 더 생겨 glycine과 cysteine으로 갈라 간다 */
  const K = (t, c = 'lime') => ({ t, c, r: 11 }), P = (t, o = {}) => ({ t, pill: true, c: 'ink', ...o });
  const sk = g.ACT(K('C3'), X, 104, { hide: true }), sk2 = g.ACT(K('C3'), X, 324, { hide: true });
  const nad = g.ACT(P('NAD⁺', { cls: 'mnadp' }), 92, 118), glu = g.ACT(P('Glu', { c: 'ok' }), 92, 206), nh2 = g.ACT(P('NH₂', { c: 'pen' }), 112, 228, { hide: true });
  const w = g.ACT('w', 92, 300), pi = g.ACT('pi', X, 316, { hide: true });
  const thf = g.ACT(P('THF', { c: 'pen' }), 300, 276), hcy = g.ACT(K('C4', 'half'), 230, 392), w5 = g.ACT('w', 545, 404);
  const akb = g.ACT(K('C4'), 560, 438, { hide: true }), nh4 = g.ACT(P('NH₄⁺', { c: 'pen' }), 560, 438, { hide: true });
  g.S(1, () => {
    g.L(X, 60, '3-phosphoglycerate', { b: true }); g.T(X, 80, '(glycolysis, C3)', { s: 's', c: 'mute' });
    g.A(X, 92, X, 150); side(124, 'oxidation', 'NAD⁺ → NADH');
    g.L(X, 172, '3-phosphohydroxypyruvate', { b: true }); g.N(1, 30, 60);
    /* NAD⁺가 전자를 받아 NADH, 뼈대는 산화 */
    sk.show({ at: 0.1 }); sk.go([[X, 140]], { at: 0.4, d: 0.8 }); nad.go([[120, 138]], { at: 0.7, d: 0.5 });
    nad.as(P('NADH', { cls: 'mnad' }), { at: 1.25 }); nad.go([[88, 116]], { at: 1.4, d: 0.5, out: true });
  }, { hl: [26, 36, 330, 150], keep: true });
  g.S(2, () => {
    g.A(X, 184, X, 242); side(216, 'transamination', 'glutamate → α-ketoglutarate'); g.L(X, 264, '3-phosphoserine', { b: true }); g.N(2, 30, 264);
    /* glutamate의 아미노기가 넘어온다 */
    sk.go([[X, 196], [X, 232]], { at: 0.2, d: 0.9 }); glu.go([[112, 228]], { at: 0.4, d: 0.5 });
    nh2.show({ at: 1.0 }); glu.as(P('α-KG', { c: 'lime' }), { at: 1.0 });
    nh2.go([[X - 10, 232]], { at: 1.05, d: 0.4, out: true }); glu.go([[86, 206]], { at: 1.45, d: 0.5, out: true });
  }, { hl: [26, 180, 330, 98], keep: true });
  g.S(3, () => {
    g.A(X, 276, X, 334); side(308, 'hydrolysis', 'H₂O → Pᵢ'); g.L(X, 358, 'serine', { b: true, s: 'l' }); g.T(X, 378, '(C3)', { s: 's', c: 'mute' }); g.N(3, 30, 358);
    /* 물이 들어가 인산이 떨어진다 → serine */
    sk.go([[X, 288], [X, 316]], { at: 0.2, d: 0.8 }); w.go([[X - 14, 316]], { at: 0.6, d: 0.45, out: true });
    pi.show({ at: 1.1 }); pi.go([[98, 332]], { at: 1.2, d: 0.5, out: true }); sk.go([[X, 324]], { at: 1.45, d: 0.3 });
  }, { hl: [26, 272, 330, 116], keep: true });
  g.S(4, () => {
    g.A(196, 348, 420, 300); g.CMP(() => g.T(300, 306, '+ THF', { s: 's', b: true, c: 'pen' }));
    g.L(476, 300, 'glycine', { b: true, s: 'l' }); g.T(512, 300, '(C2)', { a: 's', s: 's', c: 'mute' });
    g.T(430, 324, '+ N⁵,N¹⁰-methylene-THF', { a: 's', s: 's', b: true, c: 'pen' }); g.T(430, 344, 'one-carbon (methylene)은 THF로 → 24.2e', { a: 's', s: 's', c: 'mute' }); g.N(4, 640, 296);
    /* serine 하나가 탄소 하나(methylene)를 THF에 주고 glycine(C2). 다른 serine 하나는 5단계에서 cysteine으로 */
    sk2.show({ at: 0.6 });
    sk.go([[210, 344], [300, 326]], { at: 0.3, d: 0.8 }); thf.go([[300, 304]], { at: 0.6, d: 0.5 });
    sk.as(K('C2'), { at: 1.2 }); thf.as(P('CH₂-THF', { c: 'pen' }), { at: 1.2 });
    sk.go([[420, 300], [476, 270]], { at: 1.35, d: 0.8, curve: true }); thf.go([[400, 300], [606, 321]], { at: 1.45, d: 1.0, curve: true, out: true });
  }, { hl: [228, 270, 432, 86], keep: true });
  g.S(5, () => {
    g.A(196, 366, 380, 432); g.T(262, 420, '+ homocysteine', { a: 'e', s: 's', b: true });
    g.L(300, 456, 'cystathionine β-synthase', { s: 's', b: true, c: 'pen', alts: ['cystathionine b-synthase', 'cystathionine beta-synthase'] });
    g.L(446, 442, 'cystathionine', { b: true }); g.A(500, 438, 590, 438); g.T(545, 426, '+ H₂O', { s: 's' });
    g.L(640, 442, 'cysteine', { b: true, s: 'l' }); g.T(640, 464, '+ α-ketobutyrate + NH₄⁺', { s: 's', c: 'mute' }); g.N(5, 720, 442);
    /* serine(C3) + homocysteine(C4, 황을 가짐) → cystathionine(C7) → + H₂O → cysteine(C3, 황) + α-ketobutyrate(C4) + NH₄⁺ */
    sk2.go([[186, 338], [206, 372], [300, 408]], { at: 0.2, d: 0.8 }); hcy.go([[300, 408]], { at: 0.5, d: 0.5, out: true });
    sk2.as(K('C7'), { at: 1.05 }); sk2.go([[380, 432], [446, 414]], { at: 1.15, d: 0.7, curve: true });
    sk2.go([[500, 438], [545, 438]], { at: 2.0, d: 0.6 }); w5.go([[545, 438]], { at: 2.2, d: 0.4, out: true });
    sk2.as(K('C3'), { at: 2.65 }); akb.show({ at: 2.65 }); nh4.show({ at: 2.75 });
    sk2.go([[600, 438], [640, 412]], { at: 2.75, d: 0.5 }); akb.go([[752, 436]], { at: 2.9, d: 0.7, out: true }); nh4.go([[798, 436]], { at: 3.0, d: 0.7, out: true });
  }, { hl: [170, 384, 576, 96], keep: true });
  g.S(6, () => {
    g.R(720, 40, 240, 210, { r: 16, c: 's-ink f-paper' });
    lab(g, 840, 68, 'cysteine은 두 조각');
    g.T(840, 96, '뼈대: serine', { s: 's', b: true }); g.T(840, 118, '황(S): homocysteine', { s: 's', b: true });
    g.T(840, 140, '(methionine →', { s: 's', c: 'mute' }); g.T(840, 158, 'activated methyl cycle, 24.2f)', { s: 's', c: 'mute' });
    g.T(840, 190, '“시작물질은 세린,', { s: 's', c: 'pen' }); g.T(840, 210, '끝나는 물질은 시스테인” (1118)', { s: 's', c: 'pen' }); g.N(6, 948, 40);
  }, { hl: [712, 32, 256, 226] });
}, '슬라이드 p.7의 serine 합성 그림에 p.10의 cysteine 반응을 이어 그렸어요. serine → cysteine은 한 단계가 아니에요.', {
  src: '슬라이드 9 p.7 · p.10',
  steps: [
    ['Oxidation', 'glycolysis의 [[3-phosphoglycerate]]가 NAD⁺로 산화돼 [[3-phosphohydroxypyruvate]]가 돼요.'],
    ['Transamination', 'glutamate의 아미노기를 받아 [[3-phosphoserine]]이 돼요. glutamate는 α-ketoglutarate가 돼요.'],
    ['Hydrolysis', '물이 들어가 인산이 떨어지면 [[serine]]이 돼요. 정리하면 산화, transamination, 가수분해의 3단계예요.'],
    ['Serine → glycine', 'serine이 THF에 탄소 하나를 주고 [[glycine]](C2)이 돼요. 이 탄소가 methylene으로 붙어 THF는 **N⁵,N¹⁰-methylene-THF**가 돼요. 다른 serine 하나는 5단계에서 cysteine이 돼요.'],
    ['Serine → cysteine', 'homocysteine과 serine이 붙어 [[cystathionine]]이 돼요([[cystathionine β-synthase]]). 물이 들어가면 [[cysteine]], α-ketobutyrate, NH₄⁺가 나와요.'],
    ['Cysteine은 두 조각', 'cysteine의 뼈대는 serine이 주고, 황은 homocysteine이 줘요(activated methyl cycle, 24.2f). “시작물질은 serine, 끝은 cysteine” 같은 문제를 좋아한다고 했어요.'],
  ],
});

/* ───────── 24.2e Tetrahydrofolate (슬라이드 p.8 · Table 24.2) ───────── */
def('thf', 'Tetrahydrofolate: one-carbon 운반체 (Table 24.2)', 1000, 540, (g) => {
  /* 위는 THF의 세 부분과 one-carbon이 붙는 N5, N10. 아래는 Table 24.2를 산화 상태의 사다리로 그린다.
     위 칸일수록 환원, 아래 칸일수록 산화. 칸마다 왼쪽에 산화 상태, 카드에 모양(식), 이름, THF에 붙은 꼴.
     서로 바뀌는 화살표는 슬라이드 p.8 아래 그림대로: methylene → methyl(NADPH), methylene ⇅ methenyl(NADP⁺, NADPH),
     formyl ⇌ methenyl(H₂O), methenyl ⇌ formimino(NH₃). 들어오는 길: serine → glycine(methylene), formate + ATP(formyl) */
  const BX = 24, BW = 952, BH = 92, CW = 168, CH = 66;
  const Y1 = 196, Y2 = 300, Y3 = 404, Y4 = 496;   // 칸 가운데
  const XC = 590, XL = 330, XR = 850;            // 카드 가운데: 가운데 줄과 가장 산화 칸의 왼쪽, 오른쪽
  /* 칸: 옅은 바탕, 왼쪽에 번호와 산화 상태 두 줄. 바탕은 그 단계의 칠보다 먼저(아래에) 그려야 칠이 보여서 따로 묶는다 */
  const bg = (cy, o = {}) => g.R(BX, cy - (o.h || BH) / 2, BW, o.h || BH, { r: 14, c: o.c || 'f-paper', dd: false });
  const band = (cy, k, a, b) => { g.N(k, 44, cy); g.T(64, cy - 2, a, { a: 's', b: true }); g.T(64, cy + 16, b, { a: 's', s: 's', c: 'mute' }); };
  g.S(3, () => bg(Y1)); g.S(4, () => bg(Y2)); g.S(5, () => bg(Y3)); g.S(7, () => bg(Y4, { h: 60, c: 's-mute s-dash f-sheet' }));
  /* 카드: 위에 모양(식), 가운데 이름(빈칸), 아래 THF에 붙은 꼴 */
  const card = (cx, cy, f, name, form, alts) => {
    g.R(cx - CW / 2, cy - CH / 2, CW, CH, { r: 12, c: 's-ink f-sheet', dd: false });
    g.T(cx, cy - 11, f, { b: true, s: 'l' }); g.L(cx, cy + 8, name, { b: true, alts: alts || [] }); g.T(cx, cy + 25, form, { s: 's' });
  };
  /* 양쪽으로 가는 반응(⇌), 가로: 위 선은 오른쪽으로, 아래 선은 왼쪽으로 */
  const eqh = (x0, x1, y) => g.P(`M${x0} ${y - 4}H${x1}l-8 -5M${x1} ${y + 4}H${x0}l8 5`, { c: 's-ink' });
  /* 휘어진 화살표(슬라이드처럼 들어오는 것과 나가는 것). s에 닿고 t는 화살표가 가는 쪽, n은 휘어진 쪽 */
  const swoosh = (s, t, n, a = 30, h = 26) => {
    const P = (dt, dn) => [s[0] + t[0] * dt + n[0] * dn, s[1] + t[1] * dt + n[1] * dn].map((v) => +v.toFixed(1));
    const [i0, i1, i2, o1, o2, o3] = [P(-a, h), P(-a, 9), P(-16, 0), P(16, 0), P(a, 9), P(a, h)];
    g.P(`M${i0}C${i1} ${i2} ${s}C${o1} ${o2} ${o3}`, { c: 's-ink', m: 'ink' });
    return { i0, o3 };
  };

  /* 1. 세 부분 */
  g.S(1, () => {
    g.R(40, 26, 220, 52, { r: 14, c: 's-ink f-lsoft' }); g.L(150, 57, 'pteridine', { b: true });
    g.R(300, 26, 220, 52, { r: 14, c: 's-ink f-sheet' }); g.L(410, 57, 'p-aminobenzoate', { b: true, alts: ['para-aminobenzoate'] });
    g.R(560, 26, 160, 52, { r: 14, c: 's-ink f-sheet' }); g.L(640, 57, 'glutamate', { b: true });
    g.P('M260 52 H300', { c: 's-ink' }); g.P('M520 52 H560', { c: 's-ink' }); g.N(1, 746, 52);
  }, { hl: [30, 18, 700, 68] });

  /* 2. one-carbon이 붙는 자리: N5는 pteridine 안, N10은 pteridine과 p-aminobenzoate 사이 */
  g.S(2, () => {
    g.A(232, 102, 232, 84, { c: 's-pen', m: 'pen' }); g.L(232, 120, 'N5', { b: true, alts: ['N-5'] });
    g.A(280, 102, 280, 58, { c: 's-pen', m: 'pen' }); g.L(282, 120, 'N10', { b: true, alts: ['N-10'] });
    g.T(314, 120, 'one-carbon이 N5나 N10, 또는 둘 다에 붙음', { a: 's', s: 's', b: true, c: 'pen' }); g.N(2, 204, 116);
  }, { hl: [190, 82, 368, 50] });

  /* 3. 가장 환원: methyl */
  g.S(3, () => {
    band(Y1, 3, '가장 환원', 'methanol 수준');
    card(XC, Y1, '−CH₃', 'methyl', 'N5-methyl-THF');
  }, { hl: [BX, Y1 - BH / 2, BW, BH] });

  /* 4. 중간: methylene. serine이 glycine이 될 때 THF가 그 탄소 하나를 받는다 */
  g.S(4, () => {
    band(Y2, 4, '중간', 'formaldehyde 수준');
    card(XC, Y2, '−CH₂−', 'methylene', 'N5,N10-methylene-THF');
    g.A(800, Y2, XC + CW / 2 + 4, Y2); g.T(806, Y2 + 4, 'THF', { a: 's', s: 's', b: true });
    const w = swoosh([760, Y2], [-1, 0], [0, -1]);
    g.T(w.i0[0], w.i0[1] - 7, 'serine', { s: 's', b: true }); g.T(w.o3[0], w.o3[1] - 7, 'glycine', { s: 's', b: true });
  }, { hl: [BX, Y2 - BH / 2, BW, BH] });

  /* 5. 가장 산화: formyl, methenyl, formimino. formate는 ATP를 써서 formyl로 들어온다 */
  g.S(5, () => {
    band(Y3, 5, '가장 산화', 'formic acid 수준');
    card(XL, Y3, '−CHO', 'formyl', 'N10-formyl-THF');
    card(XR, Y3, '−CH=NH', 'formimino', 'N5-formimino-THF');
    card(XC, Y3, '−CH=', 'methenyl', 'N5,N10-methenyl-THF');
    g.T(XL, Y2 - 30, 'THF', { s: 's', b: true }); g.A(XL, Y2 - 22, XL, Y3 - CH / 2 - 4);
    const w = swoosh([XL, Y2 + 6], [0, 1], [1, 0]);
    g.T(w.i0[0] + 8, w.i0[1] + 4, 'formate + ATP', { a: 's', s: 's', b: true }); g.T(w.o3[0] + 8, w.o3[1] + 4, 'ADP + Pᵢ', { a: 's', s: 's', b: true });
  }, { hl: [BX, Y3 - BH / 2, BW, BH] });

  /* 6. 서로 바뀜(슬라이드 p.8 아래 그림) */
  g.S(6, () => {
    const top1 = Y1 + CH / 2 + 3, bot2 = Y2 - CH / 2 - 3, top2 = Y2 + CH / 2 + 3, bot3 = Y3 - CH / 2 - 3;
    g.A(XC, bot2, XC, top1, { c: 's-pen', m: 'pen' }); g.T(XC + 14, (top1 + bot2) / 2 + 4, 'NADPH로 환원', { a: 's', s: 's', b: true, c: 'pen' });
    g.A(XC - 14, top2, XC - 14, bot3); g.T(XC - 26, (top2 + bot3) / 2 + 4, 'NADP⁺로 산화', { a: 'e', s: 's', b: true });
    g.A(XC + 14, bot3, XC + 14, top2, { c: 's-pen', m: 'pen' }); g.T(XC + 26, (top2 + bot3) / 2 + 4, 'NADPH로 환원', { a: 's', s: 's', b: true, c: 'pen' });
    g.N(6, XC + 132, (top2 + bot3) / 2);
    eqh(XL + CW / 2 + 8, XC - CW / 2 - 8, Y3); g.T((XL + XC) / 2, Y3 - 12, 'H₂O', { s: 's', b: true });
    eqh(XC + CW / 2 + 8, XR - CW / 2 - 8, Y3); g.T((XC + XR) / 2, Y3 - 12, 'NH₃', { s: 's', b: true });
    g.MARK(6, XL + CW / 2 + 2, Y3 - 30, XC - XL - CW - 4, 48); g.MARK(6, XC + CW / 2 + 2, Y3 - 30, XR - XC - CW - 4, 48);
  }, { hl: [XC - 120, Y1 + CH / 2 - 1, 230, Y3 - Y1 - CH - 4] });

  /* 7. 완전 산화된 CO₂는 biotin이 나른다. THF의 methyl은 넘기는 힘이 약해 메틸화는 S-adenosylmethionine이 맡는다 */
  g.S(7, () => {
    band(Y4, 7, '완전 산화', 'CO₂');
    g.T(250, Y4 + 5, 'CO₂를 나르는 것은 THF가 아니라', { a: 's' }); g.L(250 + measure('CO₂를 나르는 것은 THF가 아니라', 13) + 2, Y4 + 5, 'biotin', { a: 's', b: true });
    g.T(960, Y4 + 5, '“이름을 꼭 외워야 돼요” (1118)', { a: 'e', s: 's', b: true, c: 'red' });
    g.T(XC + CW / 2 + 22, Y1 - 8, 'methyl을 넘기는 힘이 약해서', { a: 's', s: 's' });
    g.T(XC + CW / 2 + 22, Y1 + 12, '메틸화는 S-adenosylmethionine이 맡음 (24.2f)', { a: 's', s: 's', b: true, c: 'pen' });
    g.MARK(7, XC + CW / 2 + 10, Y1 - 28, 300, 52);
  }, { hl: [BX - 6, Y4 - 36, BW + 12, 72] });
}, '슬라이드 p.8의 구조와 Table 24.2를 산화 상태의 사다리로 그렸어요. 위 칸일수록 환원, 아래 칸일수록 산화예요. 이름 다섯 개를 칸(methanol, formaldehyde, formic acid 수준)으로 묶어 외우면 쉬워요.', {
  src: '슬라이드 9 p.8 · Table 24.2',
  steps: [
    ['세 부분', 'tetrahydrofolate는 [[pteridine]], [[p-aminobenzoate]], [[glutamate]]의 세 부분이에요.'],
    ['N5와 N10', 'one-carbon은 [[N5]]나 [[N10]](또는 둘 다)에 붙어요.'],
    ['가장 환원: methyl', 'methanol 수준인 **−CH₃**는 [[methyl]]이고, THF에 붙으면 N⁵-methyl-THF예요.'],
    ['중간: methylene', 'formaldehyde 수준인 **−CH₂−**는 [[methylene]]이고, THF에 붙으면 N⁵,N¹⁰-methylene-THF예요. serine이 glycine이 될 때 생겨요.'],
    ['가장 산화: formyl, formimino, methenyl', 'formic acid 수준은 셋이에요. **−CHO**는 [[formyl]], **−CH=NH**는 [[formimino]], **−CH=**는 [[methenyl]]이에요. formate는 ATP를 써서 N¹⁰-formyl-THF로 들어와요.'],
    ['서로 바뀜', 'one-carbon끼리는 서로 바뀌어요. methylene을 NADPH로 환원하면 methyl이 되고, NADP⁺로 산화하면 methenyl이 돼요. formyl과 formimino는 methenyl을 거쳐 서로 바뀌어요(formyl ⇌ methenyl ⇌ formimino).'],
    ['CO₂와 SAM', '완전히 산화된 CO₂는 THF가 아니라 [[biotin]]이 날라요. THF의 methyl은 넘기는 힘이 약해서 대부분의 메틸화는 S-adenosylmethionine이 맡아요(24.2f).'],
  ],
});

/* ───────── 24.2f Serine → THF → activated methyl cycle → cysteine (슬라이드 p.8–10) ───────── */
def('methyl', 'Serine → THF → activated methyl cycle → cysteine', 1080, 560, (g) => {
  /* 가운데 고리는 슬라이드 p.10의 “Activated Methyl Cycle”을 그 자리 그대로 둔다: 위 S-adenosylmethionine, 오른쪽 S-adenosylhomocysteine,
     아래 homocysteine, 왼쪽 methionine. 시계 방향으로 돌고, 반응마다 슬라이드처럼 휘어진 화살표로 들어오고 나가는 것을 단다
     (왼쪽 위 ATP, 오른쪽 위 acceptor, 오른쪽 아래 H₂O, 왼쪽 아래 N5-methyl-THF).
     왼쪽 줄은 슬라이드 p.8 아래 그림의 THF 길(serine → glycine, NADPH)이다. 그 끝의 N5-methyl-THF가 아래로 돌아 왼쪽 아래 반응으로 들어간다.
     아래는 슬라이드 p.10 아래의 cysteine 길: homocysteine + serine → cystathionine → cysteine.
     배우: one-carbon을 싣는 THF(파랑), 고리를 도는 homocysteine(초록), 그 위에 실린 CH₃(빨강). CH₃는 고리 안쪽에 붙어 따라간다 */
  const V = 150;
  const { draw, actor, mv } = stage(g, V);
  const f1x = (v) => +v.toFixed(1);
  const rd = (a) => (a * Math.PI) / 180;
  const add = (p, ...vs) => vs.reduce((q, [v, k]) => [f1x(q[0] + v[0] * k), f1x(q[1] + v[1] * k)], p);
  const unit = ([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; };
  const wd = (s, size = 13) => measure(s, size, true);
  const DN = [0, 1], RT = [1, 0], LT = [-1, 0], UP = [0, -1];

  /* ───── 자리 ───── */
  const cx = 676, cy = 248, rx = 170, ry = 124, EL = [cx, cy, rx, ry], ELi = [cx, cy, rx - 50, ry - 26];   // ELi: CH₃가 붙어 가는 안쪽 길(알약끼리 닿지 않게)
  const on = (a) => [f1x(cx + rx * Math.cos(rd(a))), f1x(cy + ry * Math.sin(rd(a)))];
  const onIn = (a) => [f1x(cx + ELi[2] * Math.cos(rd(a))), f1x(cy + ELi[3] * Math.sin(rd(a)))];
  const tg = (a) => unit([-rx * Math.sin(rd(a)), ry * Math.cos(rd(a))]);   // 시계 방향
  const nr = (a) => unit([ry * Math.cos(rd(a)), rx * Math.sin(rd(a))]);    // 바깥
  const ring = (a0, a1) => path(on(a0)).E(EL, a0, a1);
  const ringIn = (a0, a1) => path(onIn(a0)).E(ELi, a0, a1);
  const MET = on(180), SAMp = on(270), SAHp = on(0), HCY = on(90);
  /* 화살표에 닿는 휘어진 화살표(슬라이드의 ATP, H₂O 같은 것). t는 화살표가 가는 쪽, n은 휘어진 화살표가 있는 쪽 */
  const swoosh = (s, t, n, a = 34, h = 28) => {
    const i0 = add(s, [t, -a], [n, h]), o1 = add(s, [t, a], [n, h]);
    const ib = () => path(i0).C(add(s, [t, -a], [n, 10]), add(s, [t, -18]), s);
    const ob = (p) => p.C(add(s, [t, 18]), add(s, [t, a], [n, 10]), o1);
    return { s, t, n, i0, o1, i: ib(), o: ob(path(s)), all: () => ob(ib()), ob };
  };
  const at4 = (a) => swoosh(on(a), tg(a), nr(a));
  const SW3 = at4(135), SW4 = at4(225), SW5 = at4(315), SW6 = at4(45);
  /* THF 줄(왼쪽). 배우가 서는 자리는 선 위, 이름은 그 왼쪽 */
  const XT = 250, Y1 = 86, Y2 = 212, Y3 = 338, YB = 418, XH = 508, XN = XT - 36;
  const C1 = path([XT, Y1 + 16]).L([XT, Y2 - 16]), W1 = swoosh([XT, (Y1 + Y2) / 2], DN, RT);
  const C2 = path([XT, Y2 + 16]).L([XT, Y3 - 16]), W2 = swoosh([XT, (Y2 + Y3) / 2], DN, RT);
  /* N5-methyl-THF는 아래로 돌아 왼쪽 아래 반응(homocysteine → methionine)으로 들어간다. 끝에서 고리와 같은 쪽으로 닿는다 */
  const hook = () => path([XT, Y3 + 16]).L([XT, YB - 24]).E([XT + 24, YB - 24, 24, 24], 180, 90).L([XH, YB]).C([XH + 40, YB], add(SW3.s, [SW3.t, -40]), SW3.s);
  /* cysteine 길(아래) */
  const YR = 514, CTH = [cx, YR], CYS = [904, YR];
  const VB = path([cx, HCY[1] + 18]).L([cx, YR - 16]), W7 = swoosh([cx, 446], DN, LT, 34, 30);
  const HB = path([cx + 24, YR]).L([CYS[0] - 24, YR]), W8 = swoosh([(cx + CYS[0]) / 2, YR], RT, UP);
  /* 휘어진 화살표 끝의 이름: 그 자리에 배우가 서므로 ‘전체’와 ‘빈칸’에서만 */
  const cmT = (x, y, s, o = {}) => g.CMP(() => g.T(x, y, s, { s: 's', b: true, ...o }));
  const cmL = (x, y, s, o = {}) => g.CMP(() => g.L(x, y, s, { s: 's', b: true, ...o }));

  /* ───── 배우 ───── */
  const P = (t, c = 'ink') => ({ t, c, pill: true });
  const hid = (k, p) => actor(k, p, { hide: true });
  /* 반응 자리에 먼저 온 것이 멈추면(arr) 휘어진 화살표 끝에 나타나 들어온다. arr + RX에 닿는다 */
  const RX = 1.0;
  const cof = (k, sw, arr) => { const h = hid(k, add(sw.i0, [sw.n, 9])); h.show({ at: arr }); mv(h, sw.i.pts(), arr + 0.1, { d: RX - 0.1 }); return h; };
  /* 반응 자리에서 나가는 쪽으로 나가며 사라진다 */
  const out = (h, sw, at) => mv(h, [...sw.o.pts().slice(1), add(sw.o1, [sw.n, 10])], at, { d: 0.9, out: true });
  const leave = (k, sw, t0) => { const h = hid(k, sw.s); h.show({ at: t0 }); out(h, sw, t0 + 0.05); return h; };
  const thf = actor(P('THF', 'pen'), [XT, Y1]);
  const hcy = hid(P('Hcy', 'ok'), HCY);
  const me = hid(P('CH₃', 'red'), SW3.s);
  /* homocysteine(과 거기 실린 CH₃)이 고리를 a0에서 a1까지 */
  const ride = (a0, a1, at, withMe = true) => {
    const t = mv(hcy, ring(a0, a1).pts().slice(1), at);
    if (withMe) mv(me, ringIn(a0, a1).pts().slice(1), at, { d: +(t - at).toFixed(2) });
    return t;
  };

  /* 고리 자리(단계별에서만 보이는 점선)와 가운데 이름 */
  g.LIVE(() => g.E(cx, cy, rx, ry, { c: 's-mute s-thin s-dash f-none', dd: false }));
  g.L(cx, cy + 4, 'activated methyl cycle', { b: true });

  /* 1. serine의 one-carbon이 THF로: serine → glycine, THF → N5,N10-methylene-THF */
  g.S(1, () => {
    g.T(XN, Y1 + 4, 'THF', { a: 'e', b: true });
    draw(C1); draw(W1.all());
    cmT(W1.i0[0] + 12, W1.i0[1] + 4, 'serine', { a: 's' }); cmL(W1.o1[0] + 16, W1.o1[1] + 4, 'glycine', { a: 's' });
    g.L(XN, Y2 + 4, 'N5,N10-methylene-THF', { a: 'e', b: true, alts: ['N5,N10-methylenetetrahydrofolate', 'methylene-THF', 'methylenetetrahydrofolate'] });
    g.N(1, XN - wd('N5,N10-methylene-THF') - 22, Y2);
    const arr = mv(thf, [W1.s], 0.4), tA = arr + RX;
    const sr = cof(P('Ser', 'ok'), W1, arr);
    thf.as(P('CH₂-THF', 'pen'), { at: tA + 0.35 }); sr.as(P('Gly', 'ok'), { at: tA + 0.35 }); out(sr, W1, tA + 0.7);
    mv(thf, [[XT, Y2]], tA + 1.7);
  }, { hl: [40, 66, 300, 162], keep: true });

  /* 2. NADPH로 환원: N5,N10-methylene-THF → N5-methyl-THF */
  g.S(2, () => {
    draw(C2); draw(W2.all(), 'pen');
    cmL(W2.i0[0] + 16, W2.i0[1] + 4, 'NADPH', { a: 's', c: 'pen' }); cmT(W2.i0[0] + 23 + wd('NADPH', 11.5), W2.i0[1] + 4, '+ H⁺', { a: 's', c: 'pen' });   // + H⁺는 빈칸 상자 밖에
    cmT(W2.o1[0] + 12, W2.o1[1] + 4, 'NADP⁺', { a: 's', c: 'pen' });
    g.L(XN, Y3 + 4, 'N5-methyl-THF', { a: 'e', b: true, alts: ['N5-methyltetrahydrofolate', 'methyl-THF'] });
    g.N(2, XN - wd('N5-methyl-THF') - 22, Y3);
    const arr = mv(thf, [W2.s], 0.4), tA = arr + RX;
    const nd = cof('nadph', W2, arr);
    thf.as(P('CH₃-THF', 'pen'), { at: tA + 0.35 }); nd.as('nadp', { at: tA + 0.35 }); out(nd, W2, tA + 0.7);
    mv(thf, [[XT, Y3]], tA + 1.7);
  }, { hl: [40, 232, 300, 122], keep: true });

  /* 3. N5-methyl-THF가 CH₃를 homocysteine에 주면 methionine과 THF. 슬라이드에 설명이 없는 연결점 */
  g.S(3, () => {
    draw(SW3.ob(hook()), 'pen'); g.T(446, YB - 18, 'CH₃를 줌', { s: 's', b: true, c: 'pen' });
    cmT(SW3.o1[0] - 10, SW3.o1[1] + 4, 'THF', { a: 'e', c: 'pen' });
    draw(ring(102, 168));
    g.L(cx, HCY[1] - 26, 'homocysteine', { b: true });
    g.L(MET[0] - 24, MET[1] + 4, 'methionine', { a: 'e', b: true });
    g.N(3, MET[0] - 24 - wd('methionine') - 22, MET[1]);
    hcy.show({ at: 0.2 });
    ride(90, 135, 0.4, false);
    const tA = mv(thf, hook().pts(), 0.4, { v: 210 });
    me.show({ at: tA + 0.35 }); thf.as(P('THF', 'pen'), { at: tA + 0.35 });
    mv(me, [onIn(135)], tA + 0.4, { d: 0.5 }); hcy.as(P('Met', 'ok'), { at: tA + 0.9 });
    out(thf, SW3, tA + 1.0);
    ride(135, 180, tA + 2.0);
  }, { hl: [388, 222, 372, 212], keep: true });

  /* 4. ATP의 adenosyl이 methionine의 황에 붙어 S-adenosylmethionine. 인산 셋은 PPᵢ와 Pᵢ로 떨어진다 */
  const SW_ = wd('S-adenosylmethionine') + 32, SX = cx - SW_ / 2, SY = SAMp[1] - 62;
  g.S(4, () => g.R(SX, SY, SW_, 38, { r: 12, c: 's-ink f-paper', dd: false }), { keep: true });   // 슬라이드의 상자. 칠보다 먼저
  g.S(4, () => {
    draw(ring(192, 258)); draw(SW4.all(), 'ok');
    cmL(SW4.i0[0] - 16, SW4.i0[1] + 4, 'ATP', { a: 'e', c: 'ok' }); cmT(SW4.o1[0] - 8, SW4.o1[1] - 6, 'PPᵢ + Pᵢ', { a: 'e', c: 'ok' });
    g.L(cx, SY + 25, 'S-adenosylmethionine', { b: true, alts: ['SAM'] });
    g.T(cx, SAMp[1] + 66, 'S⁺가 옆의 CH₃를 활성화', { s: 's', b: true, c: 'pen' });   // 붙어 가는 CH₃(안쪽 길)보다 아래
    g.N(4, SX - 20, SY + 19);
    const arr = ride(180, 225, 0.4), tA = arr + RX;
    const ap = cof('atp', SW4, arr);
    hcy.as(P('SAM', 'ok'), { at: tA + 0.35 }); ap.as({ t: 'PPᵢ', cls: 'mpi', pill: true }, { at: tA + 0.35 }); out(ap, SW4, tA + 0.7);
    leave('pi', SW4, tA + 1.2);
    ride(225, 270, tA + 2.2);
  }, { hl: [456, 56, 324, 146], keep: true });

  /* 5. S-adenosylmethionine이 CH₃를 acceptor에 주고 S-adenosylhomocysteine */
  g.S(5, () => {
    draw(ring(282, 348)); draw(SW5.all());
    cmT(SW5.i0[0] + 8, SW5.i0[1] - 6, 'acceptor (R−H)', { a: 's' }); cmT(SW5.o1[0] + 10, SW5.o1[1] + 4, 'R−CH₃ + H⁺', { a: 's', c: 'red' });
    g.T(SW5.o1[0] + 10, SW5.o1[1] + 26, '메틸화', { a: 's', s: 's', c: 'mute' });   // 나가는 R−CH₃보다 아래
    g.L(SAHp[0] + 24, SAHp[1] + 4, 'S-adenosylhomocysteine', { a: 's', b: true, alts: ['SAH'] });
    g.N(5, SAHp[0] + 24 + wd('S-adenosylhomocysteine') + 22, SAHp[1]);
    const arr = ride(270, 315, 0.4), tA = arr + RX;
    const rh = cof(P('R−H'), SW5, arr);
    mv(me, [SW5.s], tA + 0.3, { d: 0.5 });   // CH₃가 acceptor로 옮겨 간다
    me.hide({ at: tA + 0.85 }); rh.as(P('R−CH₃', 'red'), { at: tA + 0.85 }); hcy.as(P('SAH', 'ok'), { at: tA + 0.85 });
    out(rh, SW5, tA + 1.2);
    leave('h', SW5, tA + 1.8);
    ride(315, 360, tA + 2.8, false);
  }, { hl: [760, 86, 312, 182], keep: true });

  /* 6. 물이 들어가 adenosine이 떨어지면 homocysteine. 3단계로 돌아가 고리가 돈다 */
  g.S(6, () => {
    draw(ring(12, 78)); draw(SW6.all(), 'red');
    cmT(SW6.i0[0] + 10, SW6.i0[1] + 4, 'H₂O', { a: 's', c: 'red' }); cmT(SW6.o1[0] + 6, SW6.o1[1] + 20, 'adenosine', { c: 'red' });
    g.N(6, cx, HCY[1] - 54);
    const arr = ride(0, 45, 0.4, false), tA = arr + RX;
    const w = cof('w', SW6, arr);
    w.hide({ at: tA + 0.35 }); hcy.as(P('Hcy', 'ok'), { at: tA + 0.35 });
    leave(P('adenosine'), SW6, tA + 0.4);
    ride(45, 90, tA + 1.5, false);
  }, { hl: [616, 268, 300, 136], keep: true });

  /* 7. homocysteine 일부는 serine과 붙어 cystathionine(물이 빠짐). 물이 들어가 쪼개지면 cysteine, α-ketobutyrate, NH₄⁺ */
  g.S(7, () => {
    draw(VB); draw(W7.all());
    cmT(W7.i0[0] - 10, W7.i0[1] + 4, 'serine', { a: 'e' }); cmT(W7.o1[0] - 10, W7.o1[1] + 4, 'H₂O', { a: 'e' });
    g.L(cx + 22, W7.s[1] + 4, 'cystathionine β-synthase', { a: 's', s: 's', b: true, c: 'pen', alts: ['cystathionine b-synthase', 'cystathionine beta-synthase'] });
    g.L(CTH[0] - 24, CTH[1] + 4, 'cystathionine', { a: 'e', b: true });
    draw(HB); draw(W8.all());
    cmT(W8.i0[0] - 8, W8.i0[1] + 4, 'H₂O', { a: 'e' }); cmT(W8.o1[0] + 8, W8.o1[1] + 4, 'NH₄⁺ + α-ketobutyrate', { a: 's' });
    g.L(CYS[0] + 24, CYS[1] + 4, 'cysteine', { a: 's', b: true });
    g.N(7, CYS[0] + 24 + wd('cysteine') + 22, CYS[1]);
    const arr = mv(hcy, [W7.s], 0.4), tA = arr + RX;
    const sr = cof(P('Ser', 'ok'), W7, arr);
    sr.hide({ at: tA + 0.35 }); hcy.as(P('Cth', 'ok'), { at: tA + 0.35 });
    leave('w', W7, tA + 0.4);
    const t = mv(hcy, [CTH], tA + 1.5);
    const arr2 = mv(hcy, [[cx + 24, YR], W8.s], t + 0.6), tB = arr2 + RX;
    const w = cof('w', W8, arr2);
    w.hide({ at: tB + 0.35 }); hcy.as(P('Cys', 'ok'), { at: tB + 0.35 });
    leave(P('NH₄⁺', 'pen'), W8, tB + 0.4);
    leave(P('α-KB', 'lime'), W8, tB + 1.0);
    mv(hcy, [[CYS[0] - 24, YR], CYS], tB + 2.0);
  }, { hl: [536, 398, 520, 158] });
}, '가운데 고리는 슬라이드 p.10의 “Activated Methyl Cycle”이고, 왼쪽 줄은 p.8의 THF 길이에요. 둘을 잇는 ③은 슬라이드에 설명이 없어서 직접 이어 써야 해요(작년 기말 9번). 단계별에서 빨간 CH₃는 serine에서 온 탄소이고, THF와 methionine을 거쳐 acceptor로 가요.', {
  src: '슬라이드 9 p.8–10',
  steps: [
    ['Serine + THF → glycine', 'serine의 one-carbon이 THF로 넘어가 glycine과 [[N5,N10-methylene-THF]]가 돼요.'],
    ['NADPH → N5-methyl-THF', 'NADPH로 환원되면 [[N5-methyl-THF]]가 돼요. one-carbon이 가장 환원된 methyl이 됐어요.'],
    ['CH₃ → homocysteine → methionine', 'N5-methyl-THF가 CH₃를 [[homocysteine]]에 주면 [[methionine]]과 THF가 돼요. 여기가 THF와 methyl cycle을 잇는 곳이에요. 슬라이드에는 설명이 없어요.'],
    ['Methionine + ATP → SAM', 'ATP의 adenosyl이 methionine의 황에 붙어 [[S-adenosylmethionine]]이 돼요. phosphate 3개는 PPᵢ와 Pᵢ로 떨어져요. 황의 양전하가 옆 CH₃를 활성화해요. 그래서 N5-methyl-THF보다 훨씬 reactive한 **진짜 methyl donor**가 돼요.'],
    ['CH₃ → acceptor', 'SAM이 CH₃를 acceptor(R−H)에 주면 [[S-adenosylhomocysteine]]이 돼요. acceptor는 R−CH₃가 되고 H⁺가 나와요.'],
    ['SAH → homocysteine', '물이 들어가 adenosine이 떨어지면 homocysteine이 돼요. 3단계로 돌아가 다시 methionine이 되면서 고리가 돌아요(activated methyl cycle).'],
    ['Homocysteine + serine → cysteine', 'homocysteine 일부는 serine과 붙어 [[cystathionine]]이 돼요([[cystathionine β-synthase]]). 이때 물이 하나 빠져요. 물이 다시 들어가 쪼개지면 [[cysteine]], α-ketobutyrate, NH₄⁺가 나와요.'],
  ],
});

/* ───────── 24.2g Shikimate → chorismate → Phe · Tyr (슬라이드 p.12 · Figure 24.14) ───────── */
def('shikimate', 'Shikimate → chorismate → phenylalanine과 tyrosine', 1060, 530, (g) => {
  /* 배우: 탄소 수를 단 뼈대. C3 + C4 → C7 → (+ C3) C10 → (− CO₂) C9. 인산은 네 번 떨어진다(DAHP, 3-dehydroquinate, EPSP, chorismate).
     tyrosine 쪽은 같은 길로 만든 chorismate 하나가 더 와서 prephenate를 거친다. 아미노기는 glutamate가 주고 α-ketoglutarate가 된다 */
  const K = (t, c = 'lime') => ({ t, c, r: 12 }), P = (t, o = {}) => ({ t, pill: true, c: 'ink', ...o });
  const sk = g.ACT(K('C3'), 150, 100), e4 = g.ACT(K('C4'), 282, 100);
  const pi0 = g.ACT('pi', 215, 104, { hide: true }), pq = g.ACT('pi', 215, 182, { hide: true }), wq = g.ACT('w', 215, 237, { hide: true });
  const atp = g.ACT('atp', 388, 226, { hide: true }), pep = g.ACT(K('C3'), 548, 96, { hide: true });
  const pi1 = g.ACT('pi', 580, 88, { hide: true }), pi2 = g.ACT('pi', 600, 156, { hide: true });
  const co2a = g.ACT('co2', 508, 330, { hide: true }), glu1 = g.ACT(P('Glu', { c: 'pen' }), 300, 416, { hide: true }), nh2a = g.ACT(P('NH₂', { c: 'pen' }), 300, 416, { hide: true });
  const sk2 = g.ACT(K('C10'), 540, 190, { hide: true }), co2b = g.ACT('co2', 693, 330, { hide: true });
  const glu2 = g.ACT(P('Glu', { c: 'pen' }), 668, 418, { hide: true }), nh2b = g.ACT(P('NH₂', { c: 'pen' }), 668, 418, { hide: true });
  const AKG = P('α-KG', { c: 'pen' });
  g.S(1, () => {
    g.L(118, 54, 'phosphoenolpyruvate', { b: true, alts: ['PEP'] }); g.T(215, 54, '+', { b: true }); g.L(318, 54, 'erythrose 4-phosphate', { b: true });
    g.T(118, 74, 'glycolysis, C3', { s: 's', c: 'mute' }); g.T(318, 74, 'pentose phosphate pathway, C4', { s: 's', c: 'mute' });
    g.A(215, 86, 215, 116); g.T(296, 105, '− Pᵢ', { a: 's', s: 's' });
    g.L(215, 140, '3-deoxy-arabino-heptulosonate 7-phosphate', { b: true, alts: ['DAHP', '3-deoxyarabinoheptulosonate 7-phosphate'] }); g.T(215, 158, '(C7)', { s: 's', c: 'mute' }); g.N(1, 28, 140);
    /* C3 + C4가 만난 자리에서 C7이 되고 PEP의 인산이 떨어진다 */
    sk.go([[215, 104]], { at: 0.3, d: 0.8 }); e4.go([[215, 104]], { at: 0.4, d: 0.7, out: true }); sk.as(K('C7'), { at: 1.2 });
    pi0.show({ at: 1.2 }); pi0.go([[280, 101]], { at: 1.3, d: 0.5, out: true });
  }, { hl: [14, 30, 420, 140], keep: true });
  g.S(2, () => {
    g.A(215, 168, 215, 196); g.T(258, 186, '− Pᵢ', { a: 's', s: 's' }); g.T(215, 214, '3-dehydroquinate', { s: 's' });
    g.A(215, 224, 215, 250); g.T(262, 241, '− H₂O', { a: 's', s: 's' }); g.T(215, 268, '3-dehydroshikimate', { s: 's' });
    g.A(215, 278, 215, 306); g.T(227, 294, 'NADPH', { a: 's', s: 's', c: 'pen', b: true });
    g.L(215, 330, 'shikimate', { b: true, s: 'l' }); g.T(215, 350, '(C7)', { s: 's', c: 'mute' }); g.N(2, 100, 330);
    /* 화살표마다 멈추며: 인산이 떨어지고(고리가 닫힘), 물이 빠지고, NADPH로 환원 */
    sk.go([[215, 182], [215, 237], [210, 292], [158, 326]], { at: 0.2, d: 0.55, hop: 0.3 });
    pq.show({ at: 0.8 }); pq.go([[244, 182]], { at: 0.85, d: 0.45, out: true });
    wq.show({ at: 1.65 }); wq.go([[247, 238]], { at: 1.7, d: 0.45, out: true });
  }, { hl: [86, 168, 260, 196], keep: true });
  g.S(3, () => {
    g.MARK(3, 296, 146, 172, 194);
    g.A(276, 326, 520, 58, { bend: -70 }); g.T(410, 200, '+ ATP', { a: 's', s: 's', b: true, c: 'pen' });
    g.T(600, 60, 'shikimate 3-phosphate', { b: true }); g.N(3, 452, 254);
    /* 가는 길 중간에서 ATP가 인산을 주고 ADP로 돌아간다 */
    atp.show({ at: 0.2 }); sk.go([[226, 330]], { at: 0.2, d: 0.4 });
    const arc = bendPts([276, 326], [520, 58], -70), h = Math.ceil(arc.length / 2);
    sk.go(arc.slice(1, h), { at: 0.7, d: 0.9, curve: true }); atp.go([arc[h - 1]], { at: 1.1, d: 0.5 });
    atp.as('adp', { at: 1.65 }); atp.go([[388, 226]], { at: 1.75, d: 0.6, out: true });
    sk.go([...arc.slice(h, -1), [506, 70]], { at: 1.7, d: 0.9, curve: true });
  }, { hl: [404, 36, 290, 110], keep: true });
  g.S(4, () => {
    g.A(600, 72, 600, 104); g.T(612, 90, '+ phosphoenolpyruvate (− Pᵢ)', { a: 's', s: 's', b: true });
    g.L(600, 128, '5-enolpyruvylshikimate 3-phosphate', { b: true });
    g.A(600, 140, 600, 172); g.T(612, 156, '− Pᵢ', { a: 's', s: 's' });
    g.L(600, 196, 'chorismate', { b: true, s: 'l' }); g.T(600, 216, '(C10)', { s: 's', c: 'mute' }); g.N(4, 836, 128);
    /* phosphoenolpyruvate(C3)가 붙어 C10, 그 자리에서 PEP의 인산이 떨어진다. 둘째 화살표 위에서 3번 인산이 떨어져 chorismate */
    pep.show({ at: 0.2 }); sk.go([[580, 88]], { at: 0.3, d: 0.6 }); pep.go([[580, 88]], { at: 0.6, d: 0.4, out: true });
    sk.as(K('C10'), { at: 1.05 }); pi1.show({ at: 1.05 }); pi1.go([[598, 70], [690, 64], [792, 84]], { at: 1.15, d: 0.9, curve: true, out: true });
    sk.go([[470, 104], [470, 124]], { at: 1.3, d: 0.6, curve: true });
    sk.go([[500, 150], [600, 156]], { at: 2.1, d: 0.6, curve: true });
    pi2.show({ at: 2.75 }); pi2.go([[648, 152]], { at: 2.85, d: 0.5, out: true }); sk.go([[540, 190]], { at: 2.9, d: 0.5 });
  }, { hl: [470, 70, 350, 156], keep: true });
  g.S(5, () => {
    g.A(664, 192, 820, 192); g.T(828, 196, 'anthranilate → … → tryptophan', { a: 's', s: 's', b: true, c: 'mute' });
    g.A(600, 228, 600, 262); g.L(600, 286, 'prephenate', { b: true }); g.N(5, 690, 286);
    sk.go([[560, 236], [546, 282]], { at: 0.2, d: 0.8, curve: true });
  }, { hl: [560, 176, 490, 124], keep: true });
  g.S(6, () => {
    g.A(570, 298, 446, 360); g.T(500, 318, '− CO₂ − OH⁻', { a: 'e', s: 's' });
    g.L(420, 386, 'phenylpyruvate', { b: true });
    g.A(420, 398, 420, 432); g.T(430, 416, 'transamination', { a: 's', s: 's' });
    g.L(420, 456, 'phenylalanine', { b: true, s: 'l' }); g.N(6, 290, 456);
    /* CO₂가 빠져 C9. glutamate가 아미노기를 주고 α-ketoglutarate가 되면 phenylalanine */
    sk.go([[540, 320], [508, 330]], { at: 0.2, d: 0.7, curve: true }); sk.as(K('C9'), { at: 0.95 }); co2a.show({ at: 0.95 }); co2a.go([[500, 292], [440, 292], [410, 314]], { at: 1.05, d: 0.7, curve: true, out: true });
    sk.go([[446, 360], [346, 382]], { at: 1.1, d: 0.8, curve: true });
    glu1.show({ at: 1.8 }); sk.go([[364, 408], [420, 412]], { at: 2.0, d: 0.5, curve: true });
    nh2a.show({ at: 2.3 }); glu1.as(AKG, { at: 2.3 }); nh2a.go([[420, 412]], { at: 2.35, d: 0.35, out: true }); glu1.go([[300, 444]], { at: 2.75, d: 0.5, out: true });
    sk.go([[346, 452]], { at: 2.8, d: 0.6 });
  }, { hl: [270, 296, 316, 180], keep: true });
  g.S(7, () => {
    g.A(630, 298, 756, 360); g.T(704, 318, '− CO₂ (NAD⁺로 산화)', { a: 's', s: 's' });
    g.L(790, 386, 'p-hydroxyphenylpyruvate', { b: true, alts: ['4-hydroxyphenylpyruvate'] });
    g.A(790, 398, 790, 432); g.T(800, 416, 'transamination', { a: 's', s: 's' });
    g.L(790, 456, 'tyrosine', { b: true, s: 'l' });
    g.T(605, 504, '두 산물의 차이: para 위치 OH 하나', { s: 's', b: true, c: 'red' }); g.N(7, 890, 456);
    /* 같은 길로 만든 chorismate 하나가 더 와서 prephenate가 되고, NAD⁺로 산화되며 CO₂가 빠져 C9. 아미노기를 받아 tyrosine */
    sk2.show({ at: 0.1 }); sk2.go([[560, 236], [546, 282]], { at: 0.2, d: 0.8, curve: true });
    sk2.go([[600, 308], [650, 308], [693, 330]], { at: 1.1, d: 0.7, curve: true }); sk2.as(K('C9'), { at: 1.85 }); co2b.show({ at: 1.85 }); co2b.go([[712, 292], [800, 292], [826, 314]], { at: 1.95, d: 0.7, curve: true, out: true });
    sk2.go([[756, 360], [724, 350], [690, 366], [680, 382]], { at: 2.0, d: 0.8, curve: true });
    glu2.show({ at: 2.7 }); sk2.go([[700, 410], [790, 412]], { at: 2.9, d: 0.5, curve: true });
    nh2b.show({ at: 3.2 }); glu2.as(AKG, { at: 3.2 }); nh2b.go([[790, 412]], { at: 3.25, d: 0.35, out: true }); glu2.go([[668, 446]], { at: 3.65, d: 0.5, out: true });
    sk2.go([[732, 452]], { at: 3.7, d: 0.6 });
  }, { hl: [520, 296, 400, 222] });
}, 'glycolysis와 pentose phosphate pathway의 중간물질에서 시작해요(슬라이드 p.12, Figure 24.14). 구조식은 시험에 안 나오지만 이름과 흐름은 정확히.', {
  src: '슬라이드 9 p.11–12 · Figure 24.14',
  steps: [
    ['PEP + erythrose 4-phosphate', 'glycolysis의 [[phosphoenolpyruvate]](C3)와 pentose phosphate pathway의 [[erythrose 4-phosphate]](C4)가 합쳐져 3-deoxy-arabino-heptulosonate 7-phosphate(C7)가 돼요. PEP의 인산은 떨어져요.'],
    ['DAHP → shikimate', '인산이 떨어지며 고리가 닫혀 3-dehydroquinate가 돼요. 물이 빠지면 3-dehydroshikimate, NADPH로 환원되면 [[shikimate]](C7)이 돼요.'],
    ['+ ATP → shikimate 3-phosphate', 'ATP가 인산을 주고 ADP가 돼요. shikimate에 인산이 붙어 shikimate 3-phosphate가 돼요.'],
    ['+ PEP → chorismate', 'phosphoenolpyruvate를 **하나 더** 받아 [[5-enolpyruvylshikimate 3-phosphate]]가 돼요. 이때도 PEP의 인산이 떨어져요. 3번 자리의 인산까지 빠지면 [[chorismate]](C10)가 돼요. chorismate는 방향족 세 아미노산의 공통 중간물질이에요.'],
    ['Chorismate → prephenate', 'phenylalanine과 tyrosine 쪽은 [[prephenate]]로, tryptophan 쪽은 anthranilate로 갈라져요(24.2h).'],
    ['Prephenate → phenylalanine', 'prephenate에서 CO₂와 OH⁻가 빠지면 [[phenylpyruvate]]가 돼요. glutamate가 아미노기를 주고 α-ketoglutarate가 되면서(transamination) [[phenylalanine]]이 돼요.'],
    ['Prephenate → tyrosine', '다른 prephenate 하나는 NAD⁺로 산화되며 CO₂가 빠져요. OH가 남은 [[p-hydroxyphenylpyruvate]]가 돼요. transamination으로 [[tyrosine]]이 돼요. 둘의 차이는 para 위치의 OH 하나예요.'],
  ],
});

/* ───────── 24.2h Tryptophan (슬라이드 p.13) ───────── */
def('trp', 'Tryptophan 생합성: chorismate에서 시작', 1000, 560, (g) => {
  const X = 300;
  g.T(X, 54, 'chorismate', { b: true, s: 'l' });
  /* 배우: 탄소 수를 단 뼈대 C10 → C7 → C12 → C12 → C11 → C8 → C11. 들어오는 것은 오른쪽에서 오고, 나가는 것은 왼쪽으로 빠져나가 사라진다. 지나온 단계는 남는다(keep) */
  const K = (t, c = 'lime') => ({ t, c, r: 12 }), P = (t, o = {}) => ({ t, pill: true, c: 'ink', ...o });
  const sk = g.ACT(K('C10'), X, 22);
  const rest = (y) => [X, y + 30], mid = (y) => [X, y + 22];
  const join = (a, y, at) => { a.show({ at }); a.go([mid(y)], { at: at + 0.15, d: 0.6, out: true }); };
  const leave = (a, y, x, at) => { a.show({ at }); a.go([[x, y]], { at: at + 0.1, d: 0.7, out: true }); };
  const step = (k, y, fn, hl) => g.S(k, () => { fn(); g.N(k, 40, y + 37); }, { hl, keep: true });
  step(1, 66, () => {
    g.A(X, 66, X, 104); g.T(X + 16, 84, '+', { a: 's', b: true }); g.L(X + 30, 84, 'glutamine', { a: 's', s: 's', b: true, c: 'pen' }); g.T(X + 100, 84, '(아미노기를 주고 glutamate로), pyruvate가 나감', { a: 's', s: 's', c: 'mute' }); g.L(X, 129, 'anthranilate', { b: true, s: 'l' });
    /* glutamine이 아미노기를 주고 glutamate가 된다. 아미노기가 바로 들어오고 pyruvate(C3)가 나간다: C10 → C7 */
    const gln = g.ACT(P('Gln', { c: 'pen' }), 362, 106, { hide: true }), nh2 = g.ACT(P('NH₂', { c: 'pen' }), 362, 106, { hide: true });
    gln.show({ at: 0.2 }); sk.go([mid(66)], { at: 0.2, d: 0.6 });
    nh2.show({ at: 0.6 }); gln.as(P('Glu', { c: 'pen' }), { at: 0.6 }); nh2.go([mid(66)], { at: 0.65, d: 0.55, out: true }); gln.go([[392, 112]], { at: 1.3, d: 0.5, out: true });
    sk.as(K('C7'), { at: 1.3 }); leave(g.ACT(K('C3'), ...mid(66), { hide: true }), 84, 230, 1.3); sk.go([rest(66)], { at: 1.45, d: 0.3 });
  }, [60, 62, 680, 80]);
  step(2, 141, () => {
    g.A(X, 141, X, 179); g.T(X + 16, 160, '+', { a: 's', b: true }); g.L(X + 30, 160, '5-phosphoribosyl-1-pyrophosphate', { a: 's', s: 's', b: true, c: 'pen', alts: ['PRPP'] }); g.T(X + 250, 160, '− PPᵢ', { a: 's', s: 's', c: 'mute' }); g.T(X, 204, 'N-(5′-phosphoribosyl)anthranilate', { b: true });
    /* PRPP의 ribose phosphate(C5)가 붙고 PPᵢ가 나간다: C7 → C12 */
    sk.go([mid(141)], { at: 0.2, d: 0.6 }); join(g.ACT(K('C5'), 420, 180, { hide: true }), 141, 0.5);
    sk.as(K('C12'), { at: 1.3 }); leave(g.ACT(P('PPᵢ'), ...mid(141), { hide: true }), 156, 600, 1.3); sk.go([rest(141)], { at: 1.45, d: 0.3 });
  }, [60, 138, 600, 78]);
  step(3, 216, () => {
    g.A(X, 216, X, 254); g.T(X + 16, 235, '재배열 (리보스 고리가 열림)', { a: 's', s: 's' }); g.T(X, 279, '1-(o-carboxyphenylamino)-1-deoxyribulose 5-phosphate', { b: true });
    sk.go([mid(216), rest(216)], { at: 0.2, d: 1.0 });
  }, [60, 214, 600, 78]);
  step(4, 291, () => {
    g.A(X, 291, X, 329); g.T(X + 16, 310, '− CO₂ − OH⁻ (오각형 고리를 새로 닫음)', { a: 's', s: 's' }); g.L(X, 354, 'indole-3-glycerol phosphate', { b: true });
    /* CO₂와 OH⁻가 빠지며 고리가 닫힌다(슬라이드 그림대로 OH⁻): C12 → C11 */
    sk.go([mid(291)], { at: 0.2, d: 0.6 }); sk.as(K('C11'), { at: 0.9 });
    leave(g.ACT('co2', ...mid(291), { hide: true }), 310, 236, 0.9); leave(g.ACT(P('OH⁻'), ...mid(291), { hide: true }), 310, 204, 1.1); sk.go([rest(291)], { at: 1.3, d: 0.3 });
  }, [60, 289, 600, 78]);
  step(5, 366, () => {
    g.A(X, 366, X, 404); g.T(X + 16, 385, '− glyceraldehyde 3-phosphate', { a: 's', s: 's' }); g.L(X, 429, 'indole', { b: true, s: 'l' });
    /* glyceraldehyde 3-phosphate(C3)가 떨어져 indole(C8) */
    sk.go([mid(366)], { at: 0.2, d: 0.6 }); sk.as(K('C8'), { at: 0.9 }); leave(g.ACT(K('C3'), ...mid(366), { hide: true }), 385, 236, 0.9); sk.go([rest(366)], { at: 1.1, d: 0.3 });
  }, [60, 364, 600, 78]);
  step(6, 441, () => {
    g.A(X, 441, X, 479); g.T(X + 16, 460, '+', { a: 's', b: true }); g.L(X + 30, 460, 'serine', { a: 's', s: 's', b: true, c: 'pen' }); g.T(X + 80, 460, '(통째로, − H₂O)', { a: 's', s: 's', c: 'mute' }); g.L(X, 504, 'tryptophan', { b: true, s: 'l' });
    /* serine(C3)이 통째로 들어오고 물이 빠진다: C8 → C11 */
    sk.go([mid(441)], { at: 0.2, d: 0.6 }); join(g.ACT(K('C3', 'ok'), 420, 482, { hide: true }), 441, 0.5);
    sk.as(K('C11'), { at: 1.3 }); leave(g.ACT('w', ...mid(441), { hide: true }), 460, 236, 1.3); sk.go([rest(441)], { at: 1.45, d: 0.3 });
  }, [60, 439, 600, 80]);
  g.S(7, () => {
    g.R(660, 230, 310, 200, { r: 18, c: 's-ink f-paper' });
    g.T(815, 260, '특이점 3가지', { b: true });
    g.T(680, 296, '1. chorismate에 아미노기가 바로', { a: 's', s: 's' }); g.T(680, 316, '   (Phe와 Tyr는 마지막에 transamination)', { a: 's', s: 's', c: 'mute' });
    g.T(680, 350, '2. 고리를 풀었다가 다시 만듦', { a: 's', s: 's' });
    g.T(680, 384, '3. 마지막에 아미노산 하나가 통째로', { a: 's', s: 's' }); g.N(7, 958, 230);
  }, { hl: [652, 222, 326, 216] });
}, '“기말고사 좀 어렵게 한번 내볼까?” 하며 예고한 경로예요(슬라이드 p.13). 단계가 많으니 순서대로 외워 두세요.', {
  src: '슬라이드 9 p.13',
  steps: [
    ['+ Glutamine → anthranilate', 'chorismate에 [[glutamine]]의 아미노기가 바로 들어가 [[anthranilate]]가 돼요. glutamate와 pyruvate가 나가요.'],
    ['+ PRPP', '[[5-phosphoribosyl-1-pyrophosphate]](PRPP)의 ribose phosphate가 붙어 N-(5′-phosphoribosyl)anthranilate가 돼요. PPᵢ가 나가요.'],
    ['재배열: 리보스 고리가 열림', '리보스 고리가 열리며 1-(o-carboxyphenylamino)-1-deoxyribulose 5-phosphate가 돼요.'],
    ['고리를 새로 닫음', 'CO₂와 OH⁻가 빠지며 오각형 고리가 닫혀 [[indole-3-glycerol phosphate]]가 돼요.'],
    ['− Glyceraldehyde 3-phosphate → indole', 'glyceraldehyde 3-phosphate가 떨어져 [[indole]]이 돼요.'],
    ['+ Serine → tryptophan', 'indole에 [[serine]]이 통째로 들어와(물이 빠짐) [[tryptophan]]이 돼요.'],
    ['특이점 3가지', '① chorismate에 아미노기가 바로 붙어요. Phe와 Tyr는 transamination을 마지막에 해요. ② 고리를 풀었다가 다시 만들어요. ③ 마지막에 serine이 통째로 들어와요. 아미노기를 주는 것은 glutamine이에요.'],
  ],
});

/* ───────── 24.3 Feedback inhibition과 branched pathway (슬라이드 p.13–15) ───────── */
def('branched', 'Feedback inhibition과 branched pathway 조절', 1080, 660, (g) => {
  /* 배우: 흘러가는 물질(작은 동그라미)과 억제자(빨강), 활성자(초록). 칸마다 그림이므로 keep */
  const dot = { t: '', c: 'lime', r: 7 }, R = (t) => ({ t, c: 'red', pill: true }), Gn = (t) => ({ t, c: 'ok', pill: true });
  const flux = [0, 1, 2, 3, 4].map(() => g.ACT(dot, 40, 93, { hide: true }));
  const zi = g.ACT({ t: 'Z', c: 'red', r: 9 }, 900, 76, { hide: true });
  g.S(1, () => {
    const xs = [80, 230, 380, 530, 680, 900];
    ['A', 'B', 'C', 'D', 'E', 'Z'].forEach((t, i) => g.T(xs[i], 98, t, { b: true, s: 'l' }));
    for (let i = 0; i < 5; i++) g.A(xs[i] + 16, 93, xs[i + 1] - 16, 93);
    g.P('M900 76 V46 H155 V84', { c: 's-red' }); g.P('M146 84 H164', { c: 's-red' });
    g.T(528, 38, 'inhibited by Z = feedback inhibition', { s: 's', b: true, c: 'red' });
    g.T(155, 124, 'committed step (비가역)', { s: 's', b: true, c: 'pen' }); g.T(640, 124, 'Z 농도가 일정하게 유지됨', { s: 's', c: 'mute' }); g.N(1, 1030, 93);
    /* A에서 Z까지 흘러 Z가 쌓이면, Z가 첫 효소(A → B)를 막아 다음 것은 A에서 멈춘다 */
    flux.slice(0, 4).forEach((x, i) => { x.show({ at: 0.2 + 0.6 * i }); x.go([[984 - 18 * i, 93]], { at: 0.3 + 0.6 * i, d: 2.4, lin: true }); });
    zi.show({ at: 4.2 }); zi.go([[900, 46], [155, 46], [155, 72]], { at: 4.3, d: 1.6, lin: true });
    flux[4].show({ at: 5.6 }); flux[4].go([[118, 93]], { at: 5.7, d: 0.6 });
  }, { hl: [36, 20, 1012, 116], keep: true });
  g.P('M360 158 V640', { c: 's-mute s-dash', dd: false }); g.P('M720 158 V640', { c: 's-mute s-dash', dd: false });
  g.S(2, () => {
    g.T(185, 176, 'feedback inhibition and activation', { s: 's', b: true });
    g.T(110, 226, 'threonine', { b: true }); g.A(110, 238, 110, 298); g.L(122, 270, 'threonine deaminase', { a: 's', s: 's', b: true, c: 'pen' });
    g.T(110, 318, 'α-ketobutyrate', { s: 's', b: true }); g.A(110, 328, 110, 388); g.L(110, 410, 'isoleucine', { b: true });
    g.T(280, 226, 'pyruvate', { b: true }); g.A(280, 238, 280, 388); g.L(280, 410, 'valine', { b: true }); g.T(280, 430, '(leucine도)', { s: 's' });
    inh(g, 62, 400, 62, 272); g.T(56, 340, '억제', { a: 'e', s: 's', b: true, c: 'red' });
    g.A(252, 396, 134, 280, { c: 's-ok', m: 'ok', bend: 26 }); g.T(232, 312, '활성화', { a: 's', s: 's', b: true, c: 'ok' });
    g.T(185, 480, '표적 효소 하나를 한 산물은 끄고', { s: 's', c: 'mute' }); g.T(185, 500, '다른 산물은 켜서 균형', { s: 's', c: 'mute' }); g.N(2, 30, 176);
    /* isoleucine은 threonine deaminase를 끄고, valine은 켠다 */
    const ile = g.ACT(R('Ile'), 62, 400, { hide: true }), val = g.ACT(Gn('Val'), 252, 396, { hide: true });
    ile.show({ at: 0.3 }); ile.go([[62, 290]], { at: 0.5, d: 1.1 });
    val.show({ at: 1.4 }); val.go(bendPts([252, 396], [134, 280], 26).slice(1, -1).concat([[140, 290]]), { at: 1.6, d: 1.3, curve: true });
  }, { hl: [16, 160, 340, 352], keep: true });
  g.S(3, () => {
    g.T(545, 176, 'enzyme multiplicity', { s: 's', b: true });
    g.T(392, 268, 'A', { b: true, s: 'l' });
    g.A(406, 258, 520, 258, { bend: -22 }); g.T(436, 236, 'enzyme 1', { s: 's', b: true });
    g.A(406, 270, 520, 270, { bend: 22 }); g.T(436, 302, 'enzyme 2', { s: 's', b: true });
    g.T(536, 270, 'B', { b: true, s: 'l' });
    g.A(552, 256, 650, 214); g.T(666, 214, 'X', { b: true, s: 'l' });
    g.A(552, 278, 650, 320); g.T(666, 326, 'Y', { b: true, s: 'l' });
    inhq(g, 672, 198, 610, 166, 502, 248); inhq(g, 672, 336, 610, 368, 502, 282);
    g.T(545, 360, 'committed step을 효소 2개 이상이, 산물마다 다른 효소를 억제', { s: 's', c: 'mute' }); g.N(3, 386, 176);
    /* X는 enzyme 1, Y는 enzyme 2만 막는다 */
    const X = g.ACT({ t: 'X', c: 'red', r: 9 }, 692, 200, { hide: true }), Y = g.ACT({ t: 'Y', c: 'red', r: 9 }, 692, 332, { hide: true });
    X.show({ at: 0.2 }); X.go([[672, 198], [638, 189], [598, 194], [553, 214], [522, 236]], { at: 0.4, d: 1.3, curve: true });
    Y.show({ at: 1.0 }); Y.go([[672, 336], [638, 345], [598, 340], [553, 320], [522, 294]], { at: 1.2, d: 1.3, curve: true });
  }, { hl: [372, 160, 340, 214], keep: true });
  g.S(4, () => {
    g.T(545, 404, 'aspartate', { b: true }); g.A(545, 414, 545, 432);
    g.R(445, 436, 200, 62, { r: 12, c: 's-ink f-lsoft' }); g.L(545, 456, 'aspartokinase', { b: true });
    [[478, 'threonine'], [545, 'methionine'], [612, 'lysine']].forEach(([x, t], i) => { g.R(x - 31, 466, 62, 26, { r: 6, c: 's-ink f-sheet' }); g.CMP(() => g.T(x, 484, t, { s: 's' })); void i; });
    g.T(545, 516, 'catalytic domain 3개 (효소 하나, 수업 기준)', { s: 's', c: 'mute' });
    g.A(545, 526, 545, 546); g.T(545, 562, 'aspartyl phosphate', { s: 's', b: true });
    g.A(530, 570, 456, 602); g.A(545, 570, 545, 602); g.A(560, 570, 634, 602);
    g.T(440, 620, 'threonine', { s: 's', b: true }); g.T(545, 620, 'methionine', { s: 's', b: true }); g.T(650, 620, 'lysine', { s: 's', b: true });
    g.T(545, 642, '산물마다 자기 도메인을 일부씩 억제', { s: 's', b: true, c: 'red' }); g.N(4, 386, 404);
    /* 산물 셋이 각자 자기 도메인에 들어가 앉는다 */
    [[440, 478, 'threonine'], [545, 545, 'methionine'], [650, 612, 'lysine']].forEach(([x0, x1, t], i) => { const a = g.ACT({ t, c: 'red', pill: true }, x0, 602, { hide: true }); a.show({ at: 0.3 + 0.6 * i }); a.go([[x0, 590], [x1 + (x1 - 545) * 0.4, 540], [x1, 479]], { at: 0.45 + 0.6 * i, d: 1.2, curve: true }); });
  }, { hl: [372, 384, 340, 270], keep: true });
  g.S(5, () => {
    g.T(900, 176, 'cumulative feedback inhibition', { s: 's', b: true });
    g.R(820, 210, 160, 44, { r: 12, c: 's-ink f-lsoft' }); g.L(900, 237, 'glutamine synthetase', { s: 's', b: true });
    g.T(900, 278, 'glutamine의 amide N로 만드는 산물', { s: 's', c: 'mute' });
    ['tryptophan', 'histidine', 'carbamoyl phosphate', 'glucosamine 6-phosphate', 'CTP', 'AMP'].forEach((t, i) => { g.T(790, 314 + i * 26, '⊣', { a: 'e', b: true, c: 'red' }); g.T(798, 314 + i * 26, t, { a: 's', s: 's' }); });
    g.T(900, 492, '각자 일부씩 줄이고', { s: 's', b: true, c: 'red' }); g.T(900, 512, '모두 붙어야 완전히 off', { s: 's', b: true, c: 'red' }); g.N(5, 1050, 176);
    /* 여섯이 하나씩 붙을 때마다 조금씩 더 꺼진다 */
    for (let i = 0; i < 6; i++) { const a = g.ACT({ t: '', c: 'red', r: 7 }, 774, 309 + 26 * i, { hide: true }); a.show({ at: 0.2 + 0.4 * i }); a.go([[830 + 16 * i, 300], [850 + 20 * i, 260]], { at: 0.35 + 0.4 * i, d: 0.9, curve: true }); }
  }, { hl: [730, 160, 340, 364], keep: true });
}, 'feedback inhibition은 비가역 반응(committed step)에서만 가능해요. aspartokinase는 교과서와 달리 수업 기준(한 효소, 도메인 3개)으로 써요.', {
  src: '슬라이드 9 p.13–15',
  steps: [
    ['Feedback inhibition: 기본형', '최종 산물 Z가 첫 반응 A → B의 효소를 억제해요. 이 반응은 **비가역**(committed step)이라 조절 자리가 돼요. 그래서 Z 농도가 일정하게 유지돼요.'],
    ['Inhibition and activation', '갈라지는 경로를 조절하는 세 방법 중 첫째예요. [[threonine deaminase]]를 [[isoleucine]]은 억제하고 [[valine]]은 활성화해요. 그래서 isoleucine이 많으면 valine 쪽으로, valine이 많으면 isoleucine 쪽으로 흘러 두 산물의 균형이 맞아요.'],
    ['Enzyme multiplicity', '둘째: committed step을 효소 2개 이상이 맡고, 산물 X는 enzyme 1, Y는 enzyme 2를 억제해요. 한 산물이 많아도 다른 산물은 계속 만들어져요.'],
    ['Aspartokinase: 한 효소, 도메인 3개', 'aspartate 인산화([[aspartokinase]])는 threonine, methionine, lysine으로 가는 committed step이에요. 수업 기준으로는 효소 하나에 catalytic domain이 3개 있고, 산물마다 자기 도메인을 일부씩 억제해요. enzyme multiplicity와 공통점, 차이점을 묻는다고 했어요.'],
    ['Cumulative feedback inhibition', '셋째, 세균의 [[glutamine synthetase]]는 glutamine의 amide N로 만드는 산물 여섯이 **각자 일부씩** 억제해요. 다른 억제자가 붙어 있어도 활성을 더 줄이고, 모두 붙어야 완전히 꺼져요.'],
  ],
});

/* ───────── 24.4 아미노산에서 만들어지는 생체분자 (슬라이드 p.15–16) ───────── */
def('derived24', '아미노산에서 만들어지는 생체분자', 1000, 500, (g) => {
  g.S(1, () => {
    lab(g, 40, 46, 'porphyrin (heme): succinyl CoA + glycine에서', { a: 's', s: 's' });
    seq(g, 100, [{ t: 'succinyl CoA', blank: true }, '+', { t: 'glycine', blank: true }, { arrow: '− CoA, − CO₂', len: 120 }, { t: 'δ-aminolevulinate', blank: true, alts: ['delta-aminolevulinate', 'aminolevulinate', 'ALA'] }, { arrow: '× 2', len: 70 }, { t: 'porphobilinogen' }, { arrow: '× 4 → …', len: 96 }, { t: 'heme', col: 'red' }], 34);
    g.T(860, 122, '(Fe가 든 porphyrin)', { s: 's', c: 'mute' }); g.N(1, 970, 46);
    /* 분자 수를 센다: δ-aminolevulinate 8개 → 둘씩 porphobilinogen 4개 → 넷이 모인 고리에 Fe²⁺가 들어가 heme 1개 */
    const ala = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => g.ACT({ t: '', c: 'lime', r: 6 }, 380 + 16 * (i % 4), 122 + 16 * Math.floor(i / 4), { hide: true }));
    const pb = (j) => [584 + 16 * j, 122];
    ala.forEach((x, i) => x.show({ at: 0.2 + 0.1 * i }));
    ala.forEach((x, i) => { const j = Math.floor(i / 2), lead = i % 2 === 0; x.go([[490, 116], pb(j)], { at: 1.2 + 0.25 * j + (lead ? 0 : 0.08), d: 0.9, curve: true, out: !lead }); if (lead) x.as({ t: '', c: 'lime', r: 7 }, { at: 2.4 + 0.25 * j }); });
    [0, 2, 4, 6].forEach((i, j) => ala[i].go([[690, 116], [795, 140]], { at: 3.6 + 0.2 * j, d: 1.0, curve: true, out: j > 0 }));
    const fe = g.ACT({ t: 'Fe²⁺', c: 'red', pill: true }, 862, 142, { hide: true });
    fe.show({ at: 4.4 }); fe.go([[795, 140]], { at: 4.9, d: 0.4, out: true });
    ala[0].as({ t: 'heme', c: 'red', pill: true }, { at: 5.35 });
  }, { hl: [24, 24, 956, 124], keep: true });
  const pairRow = (x, y, aa, out, sub, alts) => { nbox(g, x + 70, y, aa, { fill: 'f-lime' }); g.A(x + 150, y - 5, x + 196, y - 5); g.L(x + 206, y, out, { a: 's', b: true, alts }); if (sub) g.T(x + 206, y + 20, sub, { a: 's', s: 's', c: 'mute' }); };
  g.S(2, () => {
    pairRow(30, 200, 'serine', 'sphingosine', 'sphingolipid 합성의 중간체');
    pairRow(30, 290, 'histidine', 'histamine', 'potent vasodilator (혈관확장제)'); g.N(2, 30, 160);
  }, { hl: [22, 166, 450, 162], keep: true });
  g.S(3, () => {
    pairRow(500, 200, 'tyrosine', 'thyroxine, epinephrine, melanin', 'hormone, pigment', ['thyroxine', 'epinephrine', 'melanin']);
    pairRow(500, 290, 'tryptophan', 'serotonin, nicotinamide', 'neurotransmitter, NAD⁺의 nicotinamide ring', ['serotonin', 'nicotinamide']); g.N(3, 500, 160);
  }, { hl: [492, 166, 500, 162], keep: true });
  g.S(4, () => {
    g.R(30, 370, 940, 104, { r: 16, c: 's-ink f-paper' });
    g.T(500, 400, 'purine과 pyrimidine (nucleotide의 염기)도 대부분 아미노산에서', { b: true });
    g.T(500, 428, '아미노산은 단백질 말고도 많은 생체분자의 재료라서 대표 짝만 외워 두기', { s: 's' });
    g.T(500, 452, 'histamine은 슬라이드 문장(potent vasodilator)만 쓰기', { s: 's', c: 'mute' }); g.N(4, 50, 370);
  }, { hl: [22, 362, 956, 120] });
}, '슬라이드 p.15–16(Figure 24.20 포함)을 짝 지도로 옮겼어요. 구조식 대신 “무엇에서 무엇이”만 정확히.', {
  src: '슬라이드 9 p.15–16 · Figure 24.20',
  steps: [
    ['Heme: succinyl CoA + glycine', '[[succinyl CoA]]와 [[glycine]]이 만나 [[δ-aminolevulinate]]가 돼요. 이것 두 개가 모여 porphobilinogen이 되고, porphobilinogen 네 개가 모여 여러 단계를 거쳐 heme(porphyrin + Fe)이 돼요.'],
    ['Serine과 histidine', 'serine에서 [[sphingosine]]이 나와요. sphingolipid 합성의 중간체예요. histidine에서는 [[histamine]](potent vasodilator)이 나와요.'],
    ['Tyrosine과 tryptophan', 'tyrosine에서 thyroxine과 epinephrine(hormone), melanin(pigment)이 나와요. tryptophan에서는 serotonin(neurotransmitter)과 NAD⁺의 nicotinamide ring이 나와요.'],
    ['Purine과 pyrimidine', 'nucleotide의 purine과 pyrimidine도 대부분 아미노산에서 와요. 대표 짝만 외워 두면 돼요.'],
  ],
});

/* 19장 단계별 그림: 슬라이드 6 · 7의 그림을 따라 그리고, 단계마다 설명을 붙였다.
   S(k, ...) 묶음은 k단계부터 보인다. N(k, x, y)는 그림 위 단계 번호. */
import { def, bendPts } from './core.js';

const hex = (g, cx, cy, r, c = 's-ink f-sheet') => {
  const p = [0, 1, 2, 3, 4, 5].map((i) => g.pt(cx, cy, i * 60, r).map((v) => v.toFixed(1)).join(' '));
  g.P(`M${p.join(' L')} Z`, { c });
};
const pair = (g, x, y, r, c = 's-ink f-lime') => { g.C(x - r * 0.92, y, r, { c }); g.C(x + r * 0.92, y, r, { c }); };
const lab = (g, x, y, s, o = {}) => g.T(x, y, s, { b: true, ...o });

/* ───────── 19.0 광합성 한눈에 (Figure 19.1) ───────── */
def('overview19', '광합성 한눈에: 빛 → NADPH와 ATP → 당', 940, 560, (g) => {
  g.T(40, 238, 'stroma', { a: 's', b: true, c: 'mute', s: 'l' });
  g.T(40, 336, 'thylakoid lumen', { a: 's', b: true, c: 'mute', s: 'l' });
  g.MEM(30, 252, 880, 56); g.T(906, 330, 'thylakoid membrane', { a: 'e', s: 's', c: 'mute' });
  g.R(230, 236, 230, 88, { r: 44 }); g.L(345, 285, 'photosystem', { b: true, s: 'l', alts: ['photosystem II', 'PS II', '광계'] });
  g.R(624, 246, 44, 68, { r: 10 }); g.E(646, 210, 50, 38, { c: 's-ink f-sheet' }); g.L(704, 236, 'ATP synthase', { b: true, s: 's', a: 's', alts: ['CF1-CF0', 'CF0-CF1'] });
  /* 배우: 물, NADP⁺, stroma의 H⁺ 5개, ADP, CO₂, 그리고 따라갈 전자 */
  const w = g.ACT('w', 296, 514);
  const o2 = g.ACT('o2', 372, 336, { hide: true });
  const e = g.ACT('e', 352, 452, { hide: true });
  const nadp = g.ACT('nadp', 292, 132);
  const LH = [[180, 392], [200, 392], [220, 392], [190, 413], [210, 413]];
  const hs = [[214, 196], [238, 188], [262, 196], [286, 188], [310, 196]].map(([x, y]) => g.ACT('h', x, y));
  const adp = g.ACT('adp', 590, 140);
  const co2 = g.ACT('co2', 930, 200);
  const sugar = g.ACT({ t: '당', c: 'ok' }, 847, 188, { hide: true });
  g.S(1, () => {
    g.WAVE(150, 64, 262, 236, { amp: 6 }); lab(g, 138, 52, '빛', { s: 'xl' }); g.N(1, 168, 150);
    /* 움직임: 빛이 photosystem에 닿는다 */
    g.GO('ph', [[150, 64], [262, 236]], { at: 0, d: 0.7, n: 2, gap: 0.6, hold: 0 });
    g.POP('ex', 300, 280, { at: 0.7, hold: 1.2, pulse: true });
  }, { hl: [110, 28, 190, 222] });
  g.S(2, () => {
    lab(g, 296, 492, 'H₂O', { s: 'l' }); lab(g, 418, 492, 'O₂', { s: 'l' }); g.A(320, 478, 400, 478, { bend: -24 });
    g.A(358, 462, 358, 330, { c: 's-pen', m: 'pen' }); lab(g, 376, 410, 'e⁻', { c: 'pen', s: 'l', a: 's' }); g.N(2, 470, 470);
    /* 움직임: 물이 photosystem으로 가서 전자를 내주고 O₂가 나온다 */
    w.go([[330, 336]], { at: 0, d: 0.8, out: true });
    e.go([[352, 334]], { at: 0.8, d: 0.8, in: true });
    o2.go([[432, 516]], { at: 1.0, d: 0.8, in: true });
  }, { hl: [270, 330, 220, 190] });
  g.S(3, () => {
    g.A(358, 234, 358, 118, { c: 's-pen', m: 'pen' });
    lab(g, 292, 104, 'NADP⁺', { s: 'l' }); lab(g, 436, 104, 'NADPH', { s: 'l', c: 'pen' }); g.A(318, 92, 404, 92, { bend: -22 });
    g.N(3, 500, 96);
    /* 움직임: 전자가 막을 건너 stroma 쪽 NADP⁺로 → NADPH */
    e.go([[358, 236], [358, 130]], { at: 0, d: 0.9, out: true });
    nadp.go([[352, 128]], { at: 0.2, d: 0.6 });
    nadp.go([[436, 130]], { at: 1.2, d: 0.6, as: 'nadph' });
  }, { hl: [250, 56, 240, 180] });
  g.S(4, () => {
    g.A(290, 130, 290, 420, { c: 's-red', m: 'red' }); lab(g, 272, 122, 'H⁺', { c: 'red', s: 'l', a: 'e' });
    g.CMP(() => [[196, 380], [236, 404], [170, 414], [214, 436], [252, 376]].forEach(([x, y]) => g.T(x, y, 'H⁺', { b: true, c: 'red' })));
    g.T(40, 470, 'H⁺가 lumen에 쌓임 → proton gradient', { a: 's', b: true, c: 'red' }); g.N(4, 230, 140);
    /* 움직임: stroma의 H⁺가 lumen으로 들어가 쌓인다 */
    hs.forEach((h, i) => h.go([[290, 230], [290, 330], LH[i]], { at: 0.25 * i, d: 1.1, curve: true }));
  }, { hl: [30, 116, 290, 370] });
  g.S(5, () => {
    g.A(646, 462, 646, 160, { c: 's-red', m: 'red' }); lab(g, 664, 462, 'H⁺', { c: 'red', s: 'l', a: 's' });
    lab(g, 590, 112, 'ADP + Pᵢ', { s: 'l' }); lab(g, 712, 112, 'ATP', { s: 'l', c: 'ok' }); g.A(618, 100, 694, 100, { bend: -22 }); g.N(5, 600, 380);
    /* 움직임: H⁺가 ATP synthase를 지나 stroma로 나오면 ADP + Pᵢ → ATP */
    [hs[4], hs[1], hs[0]].forEach((h, i) => h.go([[420, 470], [646, 400], [646, 290], [646, 220], [690 + 20 * i, 176]], { at: 0.25 * i, d: 1.4, curve: true }));
    adp.go([[628, 186]], { at: 0.4, d: 0.6 });
    adp.go([[712, 140]], { at: 1.9, d: 0.6, as: 'atp' });
  }, { hl: [548, 68, 210, 390] });
  g.S(6, () => {
    g.R(772, 40, 150, 120, { r: 16, c: 's-ink f-lsoft' });
    lab(g, 847, 74, 'Calvin cycle', { s: 'l' }); g.T(847, 98, 'dark reaction', { s: 's', c: 'mute' }); g.T(847, 124, 'CO₂ → 당', { b: true }); g.T(847, 146, '(stroma)', { s: 's', c: 'mute' });
    g.A(476, 82, 768, 66, { c: 's-pen', m: 'pen', bend: -30 }); g.A(732, 104, 768, 110, { c: 's-ok', m: 'ok' });
    g.R(540, 488, 380, 58, { r: 14, c: 's-ink f-paper' });
    lab(g, 730, 512, 'CO₂ + H₂O → (CH₂O)ₙ + O₂', { s: 'l' }); g.T(730, 534, 'oxidative phosphorylation을 거꾸로 돌리는 셈', { s: 's', c: 'mute' }); g.N(6, 556, 488);
    /* 움직임: NADPH와 ATP가 Calvin cycle로, CO₂가 들어가 당이 된다 */
    nadp.go(bendPts([436, 130], [790, 100], -40).slice(1), { at: 0, d: 1.3, out: true });
    adp.go([[780, 120]], { at: 0.3, d: 0.9, out: true });
    co2.go([[880, 150]], { at: 0.5, d: 0.8, out: true });
    sugar.show({ at: 1.6 });
  }, { hl: [454, 30, 476, 150] });
}, 'Figure 19.1을 따라 그렸어요. 빛 → 물의 전자 → NADPH, 그동안 쌓인 H⁺ → ATP, 둘 다 Calvin cycle로.', {
  src: '슬라이드 6 p.2 · Figure 19.1',
  steps: [
    ['빛을 받는다', 'thylakoid membrane에 박힌 [[photosystem]](엽록소 묶음)이 빛 에너지를 받아요.'],
    ['물에서 전자를 꺼낸다', '[[H₂O → O₂]]: 물이 전자를 내주고 O₂가 나와요. 광합성의 O₂는 CO₂가 아니라 **물**에서 와요.'],
    ['NADP⁺ → NADPH', '전자는 막을 건너 stroma 쪽의 NADP⁺를 [[NADPH]]로 환원해요. 이것이 환원력(reducing power)이에요.'],
    ['H⁺가 lumen에 쌓인다', '전자가 흐르는 동안 H⁺가 stroma에서 [[thylakoid lumen]]으로 들어가 쌓여요 → proton gradient.'],
    ['ATP synthase로 ATP', 'H⁺가 [[ATP synthase]]를 지나 stroma로 돌아 나오면서 ADP + Pᵢ → ATP. ATP도 stroma 쪽에 생겨요.'],
    ['NADPH와 ATP → Calvin cycle', 'NADPH와 ATP는 stroma의 [[Calvin cycle]](dark reaction)에서 CO₂를 당으로 바꾸는 데 쓰여요. 전체 식 CO₂ + H₂O → (CH₂O)ₙ + O₂는 oxidative phosphorylation의 반대 방향이에요.'],
  ],
});

/* ───────── 19.2a Chlorophyll 구조와 charge separation (Figure 19.5 · 19.6 · 19.7 · 19.8) ───────── */
def('chlsep', 'Chlorophyll과 charge separation', 960, 560, (g) => {
  const cx = 200, cy = 220, R = 88;
  const pent = (x, y, r, rot, c) => { const p = [0, 1, 2, 3, 4].map((i) => g.pt(x, y, rot + i * 72, r).map((v) => v.toFixed(1)).join(' ')); g.P(`M${p.join(' L')} Z`, { c }); };
  /* 고리 넷: 위 · 오른쪽 · 아래 · 왼쪽 (N이 가운데 Mg를 향함) */
  const rings = [[cx, cy - R, 90], [cx + R, cy, 180], [cx, cy + R, 270], [cx - R, cy, 0]];
  g.S(1, () => {
    g.R(cx - R, cy - R, 2 * R, 2 * R, { r: R * 0.7, c: 's-mute f-none' });
    rings.forEach(([x, y, a]) => pent(x, y, 30, a, 's-ink f-sheet'));
    rings.forEach(([x, y]) => { const ix = cx + (x - cx) * 0.66, iy = cy + (y - cy) * 0.66; g.A(ix, iy, cx + (x - cx) * 0.24, cy + (y - cy) * 0.24, { m: false, c: 's-thin' }); g.T(ix + (x === cx ? 13 : 0), iy + (y === cy ? -7 : 5), 'N', { b: true, s: 's' }); });
    g.C(cx, cy, 21, { c: 's-ink f-lime' }); g.L(cx, cy + 5, 'Mg²⁺', { b: true, alts: ['Mg', 'magnesium', 'Mg2+'] });
    g.L(cx, 62, 'tetrapyrrole', { b: true, alts: ['substituted tetrapyrrole'] }); g.T(cx, 82, 'pyrrole 고리 4개 + 가운데 Mg²⁺', { s: 's', c: 'mute' }); g.N(1, 48, 80);
  }, { keep: true, hl: [70, 74, 262, 262] });
  g.S(2, () => {
    pent(cx - R, cy, 30, 0, 's-red f-red'); g.T(cx - R, cy - 44, '환원된 pyrrole', { s: 's', b: true, c: 'red' });
    pent(cx + 50, cy + R + 22, 22, 300, 's-pen f-pen'); g.T(cx + 82, cy + R + 32, '5탄소 고리', { s: 's', b: true, c: 'pen', a: 's' });
    let d = `M${cx - R} ${cy + 30}`; let x = cx - R, y = cy + 150;
    d += ` L${x} ${y}`;
    for (let i = 0; i < 11; i++) { x += 22; y += i % 2 ? -13 : 13; d += ` L${x} ${y}`; }
    g.P(d, { c: 's-ok' }); g.L(cx + 40, cy + 200, 'phytol 꼬리', { b: true, c: 'ok', alts: ['phytol', 'phytol chain'] });
    g.T(cx + 40, cy + 222, '꼬리는 막에 박혀요 · heme은 가운데 Fe', { s: 's', c: 'mute' }); g.N(2, 48, 330);
  }, { keep: true, hl: [70, 160, 330, 300] });
  /* 흡수 스펙트럼 */
  const ox = 500, oy = 200, W = 240, H = 120;
  g.S(3, () => {
    g.A(ox, oy, ox, oy - H, { c: 's-mute', m: 'mute' }); g.A(ox, oy, ox + W + 10, oy, { c: 's-mute', m: 'mute' });
    [400, 500, 600, 700].forEach((nm) => g.T(ox + ((nm - 400) / 300) * W, oy + 16, String(nm), { s: 's', c: 'mute' }));
    g.T(ox + W / 2, oy + 34, '파장 (nm)', { s: 's', c: 'mute' });
    const yv = (nm) => { const a = Math.exp(-(((nm - 430) / 18) ** 2)) + Math.exp(-(((nm - 662) / 12) ** 2)) * 0.7 + 0.04; return oy - a * (H - 14); };
    let d = ''; for (let nm = 400; nm <= 700; nm += 5) d += `${d ? ' L' : 'M'}${(ox + ((nm - 400) / 300) * W).toFixed(1)} ${yv(nm).toFixed(1)}`;
    g.P(d, { c: 's-ok' });
    g.T(ox + 34, oy - H + 2, '파랑', { s: 's', b: true, c: 'pen' }); g.T(ox + W - 26, oy - 94, '빨강', { s: 's', b: true, c: 'red' }); g.T(ox + 128, oy - 28, '초록은 거의 안 흡수', { s: 's', c: 'mute' });
    g.T(ox + W / 2, 54, 'chlorophyll의 흡수', { b: true }); g.N(3, ox - 30, 62);
  }, { keep: true, hl: [ox - 48, 34, W + 74, H + 80] });
  /* 에너지 준위 */
  const lv = (x, y, w = 52) => g.P(`M${x} ${y} h${w}`, { c: 's-ink' });
  const el = (x, y, up) => g.A(x, up ? y + 12 : y - 12, x, up ? y - 12 : y + 12, { c: 's-pen', m: 'pen' });
  const gx = 470, hi = 318, lo = 400;
  /* 배우: 4단계에서 들뜨고 5단계에서 떨어지는 전자, 6단계에서 acceptor로 넘어가는 전자 */
  const e4 = g.ACT('e', gx + 160, lo, { hide: true });
  g.S(4, () => {
    lv(gx, hi); lv(gx, lo); el(gx + 20, lo, true); el(gx + 32, lo, false); g.T(gx + 26, lo + 30, 'ground state', { s: 's', b: true });
    g.A(gx + 62, 360, gx + 108, 360, { c: 's-ink' }); g.T(gx + 85, 350, '빛', { b: true });
    lv(gx + 120, hi); lv(gx + 120, lo); el(gx + 146, hi, true); el(gx + 146, lo, false); g.T(gx + 146, lo + 30, 'excited state', { s: 's', b: true });
    g.N(4, gx - 22, 286);
    /* 움직임: 빛을 받으면 전자 하나가 낮은 준위에서 높은 준위로 */
    g.GO('ph', [[gx + 40, 372], [gx + 108, 372]], { at: 0, d: 0.6, hold: 0 });
    e4.show({ at: 0.3 }); e4.go([[gx + 160, hi]], { at: 0.7, d: 0.6 });
  }, { keep: true, hl: [gx - 40, 270, 250, 180] });
  g.S(5, () => {
    g.P(`M${gx + 186} ${hi + 4} q 14 20 0 40 q -14 20 0 40`, { c: 's-red' }); g.T(gx + 150, lo + 56, '대부분은 그냥 떨어지며 열로', { s: 's', b: true, c: 'red' }); g.N(5, gx + 214, 300);
    /* 움직임: 들뜬 전자가 그냥 제자리로 떨어지고 에너지는 열로 */
    e4.go([[gx + 186, hi + 4], [gx + 196, hi + 24], [gx + 186, hi + 44], [gx + 176, hi + 64], [gx + 186, lo]], { at: 0.3, d: 1.1, curve: true });
    g.GO({ t: '열', c: 'red' }, [[gx + 210, 370], [gx + 236, 330]], { at: 0.9, d: 0.9, pop: true, hold: 0.3 });
  }, { hl: [gx + 90, 290, 160, 190], until: 5 });
  const dx = 770, ax = 860, dhi = 318, ahi = 344;
  const e6 = g.ACT('e', dx + 24, dhi, { hide: true });
  const dplus = g.ACT({ t: 'D⁺', c: 'red' }, dx + 23, dhi - 34, { hide: true });
  const aminus = g.ACT({ t: 'A⁻', c: 'pen' }, ax + 23, ahi - 34, { hide: true });
  g.S(6, () => {
    lv(dx, dhi, 46); lv(dx, lo, 46); el(dx + 24, dhi, true); el(dx + 18, lo, true); el(dx + 30, lo, false); g.T(dx + 23, lo + 30, 'D* (donor)', { s: 's', b: true });
    lv(ax, ahi, 46); lv(ax, lo + 10, 46); el(ax + 18, lo + 10, true); el(ax + 30, lo + 10, false); g.T(ax + 23, lo + 40, 'A (acceptor)', { s: 's', b: true });
    g.A(dx + 40, dhi - 6, ax + 8, ahi - 6, { c: 's-pen', m: 'pen', bend: -12 }); g.T(dx + 72, 290, '전자 전달', { s: 's', b: true, c: 'pen' });
    g.R(dx - 34, 470, 210, 56, { r: 12, c: 's-ink f-paper' }); lab(g, dx + 71, 494, 'D⁺ · A⁻ (charge separation)', { s: 's' }); g.T(dx + 71, 514, '일어나는 곳 = reaction center', { s: 's', c: 'mute' });
    g.N(6, dx - 20, 286);
    /* 움직임: reaction center에서는 들뜬 전자가 옆의 acceptor로 넘어가 D⁺와 A⁻가 남는다 */
    e6.show({ at: 0 }); e6.go(bendPts([dx + 24, dhi], [ax + 36, ahi], -12).slice(1), { at: 0.4, d: 1.0 });
    dplus.show({ at: 1.3 }); aminus.show({ at: 1.4 });
  }, { keep: true, hl: [dx - 44, 262, 230, 274] });
}, '왼쪽은 chlorophyll(Figure 19.5)을 단순하게, 오른쪽은 빛 흡수와 charge separation(Figure 19.6–19.8)을 에너지 준위로 그렸어요.', {
  src: '슬라이드 6 p.3–4 · Figure 19.5–19.8',
  steps: [
    ['Tetrapyrrole + Mg²⁺', 'chlorophyll은 pyrrole 고리 4개가 이어진 substituted [[tetrapyrrole]]이에요. 가운데 N 4개가 [[Mg²⁺]]에 결합해요.'],
    ['heme과 다른 점', 'heme(가운데 Fe)과 다른 점은 셋이에요. **pyrrole 고리 하나가 환원**돼 있고, **5탄소 고리**가 하나 더 붙어 있고, 긴 [[phytol]] 꼬리가 막에 박혀요.'],
    ['가시광선을 강하게 흡수', '파랑(약 430 nm)과 빨강(약 660 nm)을 강하게 흡수해요. 그래서 빛 에너지를 잡는 열쇠가 돼요.'],
    ['들뜬 상태', '빛을 받으면 전자가 낮은 준위(ground state)에서 높은 준위(excited state)로 올라가요.'],
    ['보통은 열로 사라진다', '빛을 흡수하는 대부분의 분자는 전자가 그냥 제자리로 떨어지며 에너지가 열이 돼요.'],
    ['Charge separation', '하지만 reaction center에서는 들뜬 전자가 바로 옆 acceptor로 넘어가요 → [[D⁺ · A⁻]]. 전하가 갈라진 이곳이 [[reaction center]]이고, A⁻의 전자는 다른 분자를 환원할 수 있는 환원력이에요.'],
  ],
});

/* ───────── 19.2b 세균 reaction center의 전자 7단계 (Figure 19.10) ───────── */
def('bact7', '세균 reaction center: 전자 7단계', 1000, 600, (g) => {
  const PW = 190, PH = 150;
  const POS = [[30, 50], [270, 50], [510, 50], [750, 50], [750, 340], [510, 340], [270, 340], [30, 340]];
  const panel = (k, st) => {
    const [px, py] = POS[k];
    g.R(px, py, PW, PH, { r: 8, c: 's-ink f-paper' });
    hex(g, px + 36, py + 30, 16, st.qb ? 's-ink f-ink' : 's-ink f-sheet'); hex(g, px + 154, py + 30, 16, st.qa ? 's-ink f-ink' : 's-ink f-sheet');
    g.T(px + 62, py + 35, st.qh2 ? '' : st.qb === 2 ? 'QB²⁻' : st.qb ? 'QB⁻' : 'QB', { s: 's', b: true, a: 's' }); g.T(px + 128, py + 35, st.qa ? 'QA⁻' : 'QA', { s: 's', b: true, a: 'e' });
    g.C(px + 40, py + 76, 14, { c: 's-ink f-sheet' }); g.C(px + 150, py + 76, 14, { c: st.bph ? 's-ink f-ink' : 's-ink f-sheet' });
    g.T(px + 126, py + 80, st.bph ? 'BPh⁻' : 'BPh', { s: 's', b: true, a: 'e' });
    g.E(px + 58, py + 112, 7, 13, { c: 's-ink f-sheet' }); g.E(px + 132, py + 112, 7, 13, { c: 's-ink f-sheet' });
    pair(g, px + 95, py + 122, 13, st.p ? 's-ink f-ink' : 's-ink f-lime');
    g.T(px + 95, py + 98, st.p === 1 ? 'P960*' : st.p === 2 ? 'P960⁺' : 'P960', { s: 's', b: true });
    g.R(px + 76, py + PH + 10, 38, 34, { r: 9, c: 's-ink f-sheet' }); g.C(px + 95, py + PH + 27, 9, { c: st.cyt === 0 ? 's-ink f-sheet' : 's-ink f-pen' });
    if (st.qh2) { hex(g, px + 36, py + 30, 16, 's-ink f-ink'); g.T(px + 36, py + 34, 'QH₂', { s: 's', b: true, c: 'paper' }); }
  };
  const step = (k, x1, y1, x2, y2, t) => { g.A(x1, y1, x2, y2, { c: 's-ink' }); g.N(k, (x1 + x2) / 2, (y1 + y2) / 2 - (y1 === y2 ? 18 : 0)); if (t) g.T((x1 + x2) / 2, y1 + 22, t, { s: 's', b: true, c: 'mute' }); };
  const e = (x1, y1, x2, y2, o = {}) => g.A(x1, y1, x2, y2, { c: o.dash ? 's-pen s-dash' : 's-pen', m: 'pen', bend: o.bend });
  /* 0: 처음 */
  panel(0, { cyt: 1 });
  g.WAVE(196, 252, 130, 178, { amp: 4, per: 11 }); g.T(206, 262, '빛', { b: true, a: 's' });
  g.T(100, 224, 'cytochrome c₂\n(환원형)', { s: 's', c: 'mute', a: 'e' });
  g.T(48, 40, 'special pair = P960 (bacteriochlorophyll b 둘)', { s: 's', c: 'mute', a: 's' });
  g.S(1, () => {
    step(1, 224, 120, 266, 120, '흡수'); panel(1, { p: 1, cyt: 1 }); e(372, 166, 412, 132); g.T(410, 160, '빠름', { s: 's', c: 'pen', a: 's' });
    /* 움직임: 빛이 P960에 닿아 들뜬다 */
    g.GO('ph', [[300, 236], [354, 182]], { at: 0, d: 0.6, hold: 0 }); g.POP('ex', 365, 172, { at: 0.6, hold: 1.2, pulse: true });
  }, { hl: [222, 40, 248, 220] });
  g.S(2, () => {
    step(2, 464, 120, 506, 120, '전하 분리'); panel(2, { p: 2, bph: 1, cyt: 1 });
    /* 움직임: 들뜬 전자가 BPh로 → P960⁺와 BPh⁻ */
    g.GO('e', [[605, 166], [660, 126]], { at: 0.3, d: 0.5, pre: 0.4, hold: 1.2 });
  }, { hl: [462, 40, 248, 220] });
  g.S(3, () => {
    step(3, 704, 120, 746, 120); panel(3, { p: 2, bph: 1, cyt: 1 });
    e(902, 111, 904, 96); g.T(916, 104, '빠름', { s: 's', c: 'pen', a: 's' });
    e(888, 134, 868, 158, { dash: true }); g.T(892, 162, '느림', { s: 's', c: 'mute', a: 's' });
    e(845, 196, 845, 176); g.T(860, 214, '빠름', { s: 's', c: 'pen', a: 's' });
    /* 움직임: BPh⁻ → QA는 빠르고, 그사이 cytochrome c₂가 P960⁺에 전자를 준다 */
    g.GO('e', [[900, 126], [904, 82]], { at: 0.3, d: 0.4, pre: 0.4, hold: 1.0 });
    g.GO('e', [[845, 226], [845, 178]], { at: 0.9, d: 0.6, pre: 0.3, hold: 0.8 });
  }, { hl: [702, 40, 270, 220] });
  g.S(4, () => { step(4, 845, 262, 845, 330); panel(4, { qa: 1, cyt: 0 }); g.T(845, 548, 'cytochrome c₂ (산화형)', { s: 's', c: 'mute' }); }, { hl: [740, 250, 232, 310] });
  g.S(5, () => {
    step(5, 746, 410, 704, 410); panel(5, { qb: 1 });
    e(648, 380, 562, 380); g.A(560, 320, 548, 362, { c: 's-red', m: 'red' }); g.T(566, 320, 'H⁺', { s: 's', b: true, c: 'red', a: 's' });
    /* 움직임: QA⁻ → QB, cytoplasm의 H⁺ 하나 */
    g.GO('e', [[664, 370], [548, 370]], { at: 0.2, d: 0.8, pre: 0.4, hold: 0.8 });
    g.GO('h', [[566, 306], [550, 360]], { at: 0.9, d: 0.6, hold: 0.6 });
  }, { hl: [500, 300, 248, 240] });
  g.S(6, () => {
    step(6, 506, 410, 464, 410); panel(6, { qb: 2 });
    g.WAVE(404, 536, 372, 472, { amp: 4, per: 11 }); g.T(410, 548, '빛 2', { s: 's', b: true, a: 's' });
    e(372, 456, 412, 428); e(420, 404, 424, 376); e(398, 370, 318, 370); g.A(320, 310, 308, 352, { c: 's-red', m: 'red' }); g.T(326, 310, 'H⁺', { s: 's', b: true, c: 'red', a: 's' });
    e(365, 528, 365, 504);
    /* 움직임: 두 번째 빛 → 같은 길로 전자가 하나 더 QB로, H⁺ 하나 더, cytochrome c₂가 다시 P960⁺를 채운다 */
    g.GO('ph', [[404, 536], [372, 472]], { at: 0, d: 0.5, hold: 0 });
    g.GO('e', [[365, 462], [420, 416], [424, 370], [306, 370]], { at: 0.5, d: 0.45, hop: 0.2, hold: 0.6 });
    g.GO('h', [[326, 296], [310, 350]], { at: 2.0, d: 0.6, hold: 0.6 });
    g.GO('e', [[365, 530], [365, 470]], { at: 1.2, d: 0.6, pre: 0.2, hold: 0.3 });
  }, { hl: [262, 300, 248, 260] });
  g.S(7, () => {
    step(7, 266, 410, 224, 410); panel(7, { qh2: 1 });
    g.R(36, 262, 112, 40, { r: 8, c: 's-ink f-lsoft' }); g.T(92, 287, 'quinone pool', { s: 's', b: true });
    g.A(66, 354, 66, 306, { c: 's-ink' });
    g.T(130, 580, 'photon 2개 → QH₂ 1개', { b: true, c: 'pen' });
    /* 움직임: QH₂가 quinone pool로 떠나고 새 Q가 들어온다 */
    g.GO('qh2', [[66, 370], [66, 330], [92, 284]], { at: 0.2, d: 1.0, curve: true, hold: 0.4 });
    g.GO('q', [[140, 282], [100, 330], [66, 370]], { at: 1.6, d: 1.0, curve: true, hold: 0.5 });
  }, { hl: [26, 254, 236, 340] });
}, 'Figure 19.10을 따라 그렸어요. 진하게 칠한 것이 전자를 가진(또는 잃은) 상태예요.', {
  src: '슬라이드 6 p.5 · Figure 19.10',
  steps: [
    ['흡수: P960 → P960*', '빛이 special pair [[P960]]을 들뜨게 해요. P960은 bacteriochlorophyll b 두 개로 되어 있고, 960 nm까지 흡수해요.'],
    ['Charge separation', '들뜬 전자가 아주 빨리 옆의 [[bacteriopheophytin]](BPh)으로 넘어가요. BPh는 Mg 자리에 H⁺ 2개가 들어 있어요. 이렇게 P960⁺와 BPh⁻가 생겨요.'],
    ['BPh⁻ → QA, cytochrome c₂ → P960⁺', '전자는 단단히 붙은 quinone [[QA]]로 빠르게 가요. BPh⁻에서 P960⁺로 되돌아가는 길은 **느려서** 거의 안 일어나요. 그사이 [[cytochrome c₂]]가 P960⁺에 전자를 줘요.'],
    ['원래대로', 'P960은 다시 중성이 되고, 전자는 QA⁻에 있어요. cytochrome c₂는 산화형이 됐어요.'],
    ['QA⁻ → QB', '전자가 [[QB]]로 옮겨 가고, cytoplasm에서 H⁺를 받아요.'],
    ['빛 한 번 더', '두 번째 photon으로 같은 길(P960 → BPh → QA → QB)을 한 번 더 지나요. QB가 전자 둘과 H⁺ 둘을 받아요.'],
    ['QH₂ → quinone pool', 'QB가 [[QH₂]]가 되어 막 속 quinone pool로 떠나고, 빈자리에 새 Q가 들어와요. **photon 2개 = QH₂ 1개.** 이 QH₂는 cytochrome bc₁으로 가서 cyclic flow를 이어요.'],
  ],
});

/* ───────── 19.3a 식물: photosystem 둘을 잇는다 (Figure 19.12) ───────── */
def('twops', '식물: photosystem 둘을 잇는 전자 길', 940, 540, (g) => {
  g.T(40, 238, 'stroma', { a: 's', b: true, c: 'mute', s: 'l' }); g.T(40, 336, 'thylakoid lumen', { a: 's', b: true, c: 'mute', s: 'l' });
  g.MEM(30, 250, 880, 60);
  g.R(190, 236, 150, 88, { r: 40, c: 's-ink f-dark' }); g.T(265, 226, 'PS II', { b: true, s: 'l' });
  g.P('M440 310 L440 262 Q440 216 476 210 L520 210 Q556 216 556 262 L556 310 Z', { c: 's-ink f-sheet' }); g.L(498, 246, 'cytochrome bf', { b: true, s: 's', alts: ['cytochrome b6f', 'bf'] });
  g.R(610, 236, 150, 88, { r: 40, c: 's-ink f-sheet' }); g.T(685, 226, 'PS I', { b: true, s: 'l' });
  /* 배우: lumen의 물, 따라갈 전자 하나, 막 속 plastoquinone, stroma의 H⁺ 2개, NADP⁺ */
  const w = g.ACT('w', 214, 520);
  const o2 = g.ACT('o2', 282, 330, { hide: true });
  const e = g.ACT('e', 260, 456, { hide: true });
  const q = g.ACT('q', 300, 268);
  const hs = [g.ACT('h', 462, 128), g.ACT('h', 486, 122)];
  const nadp = g.ACT('nadp', 668, 88);
  g.S(1, () => {
    g.WAVE(150, 74, 236, 236, { amp: 6 }); g.T(150, 60, '빛 (λ < 680 nm)', { b: true }); g.T(266, 288, 'P680', { b: true, c: 'paper' }); g.N(1, 110, 150);
    g.GO('ph', [[150, 74], [236, 236]], { at: 0, d: 0.7, hold: 0 }); g.POP('ex', 265, 282, { at: 0.7, hold: 1.2, pulse: true });
  }, { hl: [86, 40, 270, 290] });
  g.S(2, () => {
    lab(g, 214, 498, 'H₂O', { s: 'l' }); lab(g, 322, 498, 'O₂', { s: 'l' }); g.A(236, 484, 304, 484, { bend: -22 });
    g.A(266, 466, 266, 330, { c: 's-pen', m: 'pen' }); lab(g, 284, 424, 'e⁻', { c: 'pen', s: 'l', a: 's' }); g.N(2, 170, 440);
    /* 움직임: 물이 PS II로 → 전자는 PS II로, O₂는 lumen으로 */
    w.go([[252, 330]], { at: 0, d: 0.8, out: true });
    e.go([[262, 300]], { at: 0.8, d: 0.8, in: true });
    o2.go([[336, 520]], { at: 0.9, d: 0.8, in: true });
  }, { hl: [150, 330, 240, 200] });
  g.S(3, () => {
    g.P('M300 268 L420 268', { c: 's-pen' }); g.A(420, 268, 444, 268, { c: 's-pen', m: 'pen' });
    g.L(370, 292, 'plastoquinone', { s: 's', b: true, c: 'pen', alts: ['QH2', 'plastoquinol', 'Q'] });
    g.A(470, 150, 470, 200, { c: 's-red', m: 'red' }); g.A(470, 316, 470, 410, { c: 's-red', m: 'red' }); g.T(488, 150, 'H⁺', { b: true, c: 'red', a: 's' }); g.T(456, 404, 'H⁺ (lumen)', { b: true, c: 'red', a: 'e' });
    g.T(430, 434, '여기서 H⁺ 펌핑 → ATP', { s: 's', b: true, c: 'red', a: 'e' }); g.N(3, 404, 200);
    /* 움직임: plastoquinone이 전자를 cytochrome bf로 나르고, cytochrome bf는 stroma의 H⁺를 lumen으로 */
    e.go([[300, 268]], { at: 0, d: 0.5, out: true });
    q.go([[434, 268]], { at: 0.5, d: 1.0, as: 'qh2' });
    hs.forEach((h, i) => h.go([[470, 214], [470, 316], [470 + 20 * i, 414]], { at: 1.1 + 0.25 * i, d: 1.1, curve: true }));
    e.go([[498, 262]], { at: 1.5, d: 0.05, in: true });
    q.go([[316, 276]], { at: 1.6, d: 1.0, as: 'q' });
  }, { hl: [296, 132, 300, 330] });
  g.S(4, () => {
    g.A(530, 312, 552, 350, { c: 's-pen', m: 'pen' }); g.C(568, 362, 16, { c: 's-ink f-lime' }); g.L(568, 402, 'plastocyanin', { s: 's', b: true, alts: ['Pc'] });
    g.A(584, 352, 632, 316, { c: 's-pen', m: 'pen' }); g.N(4, 620, 404);
    /* 움직임: cytochrome bf → plastocyanin → PS I */
    e.go([[530, 304], [568, 362], [640, 300]], { at: 0.1, d: 0.6, hop: 0.4 });
  }, { hl: [500, 300, 170, 120] });
  g.S(5, () => {
    g.WAVE(540, 74, 646, 236, { amp: 6 }); g.T(556, 60, '빛 (λ < 700 nm)', { b: true }); g.T(685, 288, 'P700', { b: true }); g.N(5, 590, 150);
    g.GO('ph', [[540, 74], [646, 236]], { at: 0, d: 0.7, hold: 0 }); g.POP('ex', 685, 282, { at: 0.7, hold: 1.2, pulse: true });
  }, { hl: [500, 40, 270, 290] });
  g.S(6, () => {
    g.A(710, 236, 710, 206, { c: 's-pen', m: 'pen' }); g.C(710, 188, 16, { c: 's-ink f-lime' }); g.L(736, 192, 'ferredoxin', { s: 's', b: true, a: 's', alts: ['Fd'] });
    g.A(710, 170, 710, 146, { c: 's-pen', m: 'pen' }); g.R(686, 104, 48, 40, { r: 18, c: 's-ink f-sheet' }); g.L(746, 128, 'ferredoxin-NADP⁺ reductase', { s: 's', b: true, a: 's', alts: ['FNR', 'ferredoxin-NADP+ reductase'] });
    lab(g, 660, 56, 'NADP⁺'); lab(g, 768, 56, 'NADPH', { c: 'pen' }); g.A(682, 66, 744, 66, { bend: -20 }); g.A(710, 102, 710, 76, { c: 's-pen', m: 'pen' }); g.N(6, 860, 64);
    /* 움직임: PS I → ferredoxin → FNR → NADP⁺ → NADPH (cyclic 아님) */
    e.go([[710, 238], [710, 188], [710, 124], [690, 92]], { at: 0.1, d: 0.5, hop: 0.3, out: true });
    nadp.go([[800, 88]], { at: 2.4, d: 0.7, as: 'nadph' });
  }, { hl: [620, 30, 312, 210] });
}, 'Figure 19.12를 따라 그렸어요. 물에서 나온 전자가 PS II → cytochrome bf → PS I을 지나 NADP⁺에서 끝나요(cyclic 아님).', {
  src: '슬라이드 6 p.6 · Figure 19.12',
  steps: [
    ['PS II가 빛을 받는다', '[[PS II]]의 reaction center [[P680]]이 680 nm 이하의 빛을 받아 전자를 들어 올려요.'],
    ['물 → O₂', 'PS II는 전자를 잃은 자리를 **물 2분자**의 전자로 채우고 O₂를 내놓아요. 그래서 oxygenic photosynthesis라고 해요.'],
    ['Plastoquinone → cytochrome bf', '전자는 막 속을 움직이는 [[plastoquinone]](QH₂)에 실려 [[cytochrome bf]]로 가요. 여기서 H⁺가 lumen으로 펌핑돼 proton gradient(→ ATP)가 생겨요.'],
    ['Plastocyanin → PS I', 'lumen 쪽의 작은 단백질 [[plastocyanin]]이 전자를 PS I으로 날라요.'],
    ['PS I이 빛을 한 번 더', '[[PS I]]의 [[P700]]이 700 nm 이하의 빛으로 전자를 한 번 더 들어 올려요.'],
    ['Ferredoxin → NADPH', '[[ferredoxin]]을 거쳐 [[ferredoxin-NADP⁺ reductase]]가 NADP⁺를 NADPH로 만들어요. 정리: 식물은 photosystem 둘 + 물 → NADP⁺(비순환), 세균은 photosystem 하나 + cyclic.'],
  ],
});

/* ───────── 19.3b Photosystem II (슬라이드 PS II 그림) ───────── */
def('ps2', 'Photosystem II: 물에서 plastoquinone으로', 900, 580, (g) => {
  g.T(40, 62, 'stroma', { a: 's', b: true, c: 'mute', s: 'l' }); g.T(40, 520, 'thylakoid lumen', { a: 's', b: true, c: 'mute', s: 'l' });
  g.R(150, 96, 620, 340, { r: 6, c: 's-ink f-lsoft' }); g.P('M150 110 H770 M150 422 H770', { c: 's-mute' });
  g.R(300, 104, 300, 324, { r: 18, c: 's-ink f-sheet' }); g.T(620, 128, 'PS II (D1 · D2)', { a: 's', b: true });
  pair(g, 450, 360, 20); g.L(380, 366, 'P680', { b: true, s: 'l', a: 'e', alts: ['special pair'] });
  g.C(540, 276, 18, { c: 's-ink f-sheet' }); g.L(568, 282, 'pheophytin', { b: true, a: 's', alts: ['Ph'] });
  hex(g, 540, 170, 24); g.L(574, 176, 'QA', { b: true, s: 'l', a: 's', alts: ['plastoquinone QA'] });
  hex(g, 380, 170, 24); g.L(380, 136, 'QB', { b: true, s: 'l', alts: ['exchangeable plastoquinone'] });
  g.P('M400 428 A50 44 0 0 0 500 428', { c: 's-ink f-lsoft' }); g.L(450, 456, 'Mn center', { b: true, alts: ['Mn4', 'manganese center', 'Mn4Ca'] });
  /* 배우: 따라갈 전자 둘(첫째는 P680에, 둘째는 Mn center에서 옴), QB 자리의 Q, pool의 새 Q, stroma의 H⁺ 2개, lumen 쪽 물 2분자 */
  const e1 = g.ACT('e', 450, 352);
  const e2 = g.ACT('e', 450, 432, { hide: true });
  const qb = g.ACT('q', 380, 170);
  const qn = g.ACT('q', 170, 118);
  const hs = [g.ACT('h', 440, 44), g.ACT('h', 464, 38)];
  const w = [g.ACT('w', 392, 544), g.ACT('w', 418, 544)];
  const o2 = g.ACT('o2', 470, 446, { hide: true });
  const hl = [0, 1, 2, 3].map(() => g.ACT('h', 480, 444, { hide: true }));
  g.S(1, () => {
    g.WAVE(250, 36, 428, 342, { amp: 6 }); g.T(264, 40, '빛 680 nm (두 번째에도 같은 길)', { b: true, a: 's' }); g.N(1, 262, 120);
    /* 움직임: 680 nm 빛이 P680에 닿아 들뜬다 */
    g.GO('ph', [[250, 36], [428, 342]], { at: 0, d: 0.8, hold: 0 });
    g.POP('ex', 450, 360, { at: 0.8, hold: 1.4, pulse: true });
  }, { hl: [224, 22, 236, 340] });
  g.S(1, () => { g.T(496, 382, 'P680*', { b: true, c: 'pen', a: 's' }); }, { until: 1 });
  g.S(2, () => {
    g.A(468, 346, 524, 288, { c: 's-pen', m: 'pen' }); g.N(2, 506, 340);
    /* 움직임: 들뜬 전자가 pheophytin으로 넘어가고 P680⁺가 남는다 */
    e1.go([[538, 278]], { at: 0.3, d: 0.6 });
    g.POP({ t: '+', c: 'red', r: 9 }, 470, 338, { at: 0.8, hold: 1.2 });
  }, { hl: [400, 250, 180, 130] });
  g.S(2, () => { g.T(496, 382, 'P680⁺', { b: true, c: 'red', a: 's' }); }, { until: 4 });
  g.S(3, () => {
    g.A(540, 256, 540, 198, { c: 's-pen', m: 'pen' }); g.N(3, 516, 224);
    /* 움직임: pheophytin → QA */
    e1.go([[540, 172]], { at: 0.3, d: 0.7 });
  }, { hl: [510, 140, 120, 156] });
  g.S(4, () => {
    g.A(514, 170, 406, 170, { c: 's-pen', m: 'pen' }); g.N(4, 460, 150);
    /* 움직임: QA → QB(QB⁻) */
    e1.go([[395, 155]], { at: 0.3, d: 0.9 });
  }, { hl: [350, 136, 200, 92] });
  g.S(4, () => { g.T(380, 214, 'QB⁻', { b: true, c: 'pen' }); }, { until: 5 });
  g.S(5, () => {
    g.A(450, 418, 450, 384, { c: 's-pen', m: 'pen' }); g.CMP(() => { lab(g, 408, 548, '2H₂O', { s: 'l' }); lab(g, 510, 548, 'O₂ + 4H⁺', { s: 'l', c: 'red' }); }); g.A(436, 534, 486, 534, { bend: -18 }); g.T(462, 404, 'e⁻', { b: true, c: 'pen', a: 's' }); g.N(5, 560, 430);
    /* 움직임: Mn center가 전자 하나씩 4번 P680⁺를 채우고, 네 번 모이면 물 2분자 → O₂와 lumen H⁺ 4개 */
    e2.go([[450, 352]], { at: 0.1, d: 0.6, in: true });
    g.GO('e', [[450, 432], [450, 376]], { at: 0.85, d: 0.45, pre: 0.1, n: 3, gap: 0.55, hold: 0 });
    w.forEach((x, i) => x.go([[432 + 18 * i, 452]], { at: 2.4 + 0.15 * i, d: 0.7, out: true }));
    o2.go([[500, 544]], { at: 3.15, d: 0.7, in: true });
    hl.forEach((h, i) => h.go([[526 + 20 * i, 544]], { at: 3.2 + 0.1 * i, d: 0.7, in: true }));
  }, { hl: [380, 380, 210, 196] });
  g.S(6, () => {
    g.A(452, 70, 402, 150, { c: 's-red', m: 'red' }); g.T(462, 70, '2H⁺ (stroma)', { b: true, c: 'red', a: 's' });
    g.CMP(() => { hex(g, 380, 170, 24, 's-ink f-ink'); g.T(380, 175, 'QH₂', { b: true, s: 's', c: 'paper' }); }); g.N(6, 568, 62);
    /* 움직임: 두 번째 빛 → 전자가 같은 길로 QB에 하나 더, stroma의 H⁺ 2개 → QH₂ */
    g.GO('ph', [[250, 36], [428, 342]], { at: 0, d: 0.6, hold: 0 });
    e2.go([[540, 276], [540, 172], [395, 185]], { at: 0.6, d: 0.45, hop: 0.15 });
    hs.forEach((h, i) => h.go([[404 - 6 * i, 148]], { at: 1.5 + 0.25 * i, d: 0.6, out: true }));
    e1.hide({ at: 2.3 }); e2.hide({ at: 2.3 });
    qb.as('qh2', { at: 2.35, pop: true });
  }, { hl: [350, 40, 250, 170] });
  g.S(7, () => {
    g.CMP(() => { hex(g, 220, 170, 22, 's-ink f-ink'); g.T(220, 175, 'QH₂', { b: true, s: 's', c: 'paper' }); }); g.A(352, 186, 246, 186, { c: 's-ink' });
    g.L(220, 226, 'plastoquinone pool', { b: true, s: 's', alts: ['Q pool'] }); g.T(220, 246, '→ cytochrome bf', { s: 's', c: 'mute' });
    g.R(620, 470, 260, 82, { r: 14, c: 's-ink f-paper' }); lab(g, 750, 498, '2Q + 2H₂O → O₂ + 2QH₂'); g.T(750, 522, 'photon 4개 · PS II는 pump가 아님', { s: 's', c: 'mute' }); g.N(7, 206, 130);
    /* QH₂가 떠나 plastoquinone pool로, 빈 QB 자리에 새 Q가 들어온다 */
    qb.go([[222, 170]], { at: 0.1, d: 1.0 });
    qn.go([[260, 132], [380, 168]], { at: 1.3, d: 1.0, curve: true });
  }, { hl: [160, 130, 160, 130] });
}, '슬라이드의 PS II 그림을 따라 그렸어요. P680 → pheophytin → QA → QB, 빈자리는 Mn center가 물의 전자로 채워요.', {
  src: '슬라이드 6 p.7',
  steps: [
    ['빛 680 nm → P680*', 'D1과 D2에 붙은 chlorophyll a special pair [[P680]]이 680 nm 빛을 받아 들떠요.'],
    ['P680* → pheophytin', '들뜬 전자가 아주 빨리 [[pheophytin]]으로 넘어가요. P680⁺와 pheophytin⁻가 생기는 charge separation이에요.'],
    ['pheophytin → QA', '전자는 단단히 붙은 plastoquinone 자리 [[QA]]로 가요.'],
    ['QA → QB', '이어서 움직일 수 있는(exchangeable) plastoquinone 자리 [[QB]]로 가요 → QB⁻.'],
    ['Mn center가 P680⁺를 채운다', 'P680⁺는 아주 센 산화제라 [[Mn center]]에서 전자를 빼앗아 되돌아와요. Mn center는 물에서 전자를 꺼내고, 네 번 모이면 2H₂O → O₂ + 4H⁺(lumen).'],
    ['한 번 더 → QH₂', '두 번째 photon으로 전자가 하나 더 QB로 가요. stroma에서 H⁺ 2개를 받으면 [[QH₂]](plastoquinol)가 돼요. photon 2개가 QH₂ 하나에 저장돼요.'],
    ['QH₂ → plastoquinone pool', 'QH₂는 떠나서 [[plastoquinone pool]]을 지나 cytochrome bf로 가고, 빈 QB 자리에 새 Q가 들어와요. 전체: 2Q + 2H₂O → O₂ + 2QH₂ (photon 4개). PS II는 H⁺를 펌핑하지 않아요.'],
  ],
});

/* ───────── 19.4a Cytochrome bf (슬라이드의 PS II · cytochrome bf 그림) ───────── */
def('bf', 'Cytochrome bf: QH₂ → plastocyanin, lumen에 H⁺ 4개', 940, 540, (g) => {
  g.T(40, 112, 'stroma (pH 높음)', { a: 's', b: true, c: 'mute', s: 'l' }); g.T(40, 446, 'thylakoid lumen (pH 낮음)', { a: 's', b: true, c: 'mute', s: 'l' });
  g.MEM(30, 200, 880, 90);
  g.R(80, 184, 150, 122, { r: 30, c: 's-ink f-dark' }); g.T(155, 250, 'PS II', { b: true, s: 'l', c: 'paper' });
  g.R(440, 178, 160, 134, { r: 26 }); g.L(520, 248, 'cytochrome bf', { b: true, alts: ['cytochrome b6f', 'bf'] });
  /* 배우(단계가 바뀌어도 이어지는 화합물). 처음: lumen에 물 2분자, stroma에 H⁺ 6개(QH₂용 4, Q cycle용 2), 막 속 Q 2개, plastocyanin 2개 */
  const w = [g.ACT('w', 92, 402), g.ACT('w', 120, 410)];
  const hs = [[126, 66], [150, 58], [174, 66], [198, 58]].map(([x, y]) => g.ACT('h', x, y));
  const hq = [g.ACT('h', 552, 66), g.ACT('h', 576, 58)];
  const q = [g.ACT('q', 268, 230), g.ACT('q', 236, 262)];
  const pc = [g.ACT('pc', 634, 362), g.ACT('pc', 664, 372)];
  const o2 = g.ACT('o2', 160, 304, { hide: true });
  const hl = [0, 1, 2, 3].map(() => g.ACT('h', 178, 304, { hide: true }));
  const h3 = [0, 1].map(() => g.ACT('h', 490, 300, { hide: true }));
  const h4 = [0, 1].map(() => g.ACT('h', 540, 300, { hide: true }));
  const e = [0, 1].map(() => g.ACT('e', 548, 290, { hide: true }));
  g.S(1, () => {
    lab(g, 96, 376, '2H₂O', { s: 'l' }); lab(g, 210, 376, 'O₂ + 4H⁺', { s: 'l', c: 'red' }); g.A(120, 362, 176, 362, { bend: -18 });
    g.A(150, 110, 150, 178, { c: 's-red', m: 'red' }); g.T(166, 118, '4H⁺', { b: true, c: 'red', a: 's' });
    g.CMP(() => { hex(g, 268, 230, 15); g.T(268, 235, 'Q', { b: true, s: 's' }); hex(g, 336, 230, 17, 's-ink f-ink'); g.T(336, 235, 'QH₂', { b: true, s: 's', c: 'paper' }); });
    g.A(286, 230, 316, 230, { c: 's-ink' });
    g.T(302, 270, '2Q → 2QH₂', { b: true, s: 's' }); g.N(1, 70, 160);
    /* 빛 → 물 2분자가 PS II로 → O₂와 H⁺ 4개는 lumen에 남고, 전자 4개와 stroma의 H⁺ 4개는 Q 2개로 → QH₂ 2개 */
    g.GO('ph', [[26, 150], [118, 214]], { at: 0, d: 0.5, n: 2, gap: 0.45, dy: 14, hold: 0 });
    g.POP('ex', 128, 222, { at: 0.45, hold: 0.9 });
    w[0].go([[140, 300]], { at: 0.5, d: 0.8, out: true }); w[1].go([[160, 302]], { at: 0.68, d: 0.8, out: true });
    o2.go([[214, 414]], { at: 1.45, d: 0.75, in: true });
    hl.forEach((h, i) => h.go([[246 + 20 * i, 412]], { at: 1.55 + 0.1 * i, d: 0.75, in: true }));
    g.GO('e', [[150, 292], [196, 262], [256, 236]], { at: 1.5, d: 0.85, pre: 0, n: 4, gap: 0.16, curve: true, hold: 0 });
    hs.forEach((h, i) => h.go([[150, 96], [150, 186], [222, 214], [256, 226]], { at: 1.7 + 0.14 * i, d: 1.05, curve: true, out: true }));
    q[0].go([[336, 230]], { at: 3.15, d: 0.6, as: 'qh2' });
    q[1].go([[374, 262]], { at: 3.45, d: 0.7, as: 'qh2' });
  }, { hl: [60, 96, 320, 300] });
  g.S(2, () => {
    g.A(356, 248, 436, 248, { c: 's-pen', m: 'pen' }); g.T(396, 238, 'QH₂', { b: true, s: 's', c: 'pen' }); g.N(2, 396, 214);
    /* QH₂ 하나는 막 속을 지나 cytochrome bf로 들어가고, 다른 하나는 바로 뒤에서 기다린다 */
    q[0].go([[362, 256], [392, 236], [424, 258], [456, 242]], { at: 0.1, d: 1.7, curve: true });
    q[1].go([[396, 252], [410, 266]], { at: 0.8, d: 1.2, curve: true });
  }, { hl: [346, 200, 100, 70] });
  g.S(3, () => {
    g.A(490, 312, 490, 404, { c: 's-red', m: 'red' }); g.T(476, 404, '2H⁺', { b: true, c: 'red', a: 'e' });
    g.A(560, 312, 612, 350, { c: 's-pen', m: 'pen' }); g.CMP(() => { g.C(634, 362, 15, { c: 's-ink f-lime' }); g.C(664, 372, 15, { c: 's-ink f-lime' }); });
    g.L(650, 410, 'plastocyanin', { b: true, s: 's', alts: ['Pc'] }); g.T(650, 430, '2 Pc(Cu²⁺) → 2 Pc(Cu⁺)', { s: 's', c: 'pen' }); g.N(3, 430, 360);
    /* QH₂ → Q: H⁺ 2개는 lumen에, 전자 2개는 plastocyanin 하나씩에. Q는 막 속 pool로 돌아간다 */
    h3.forEach((h, i) => h.go([[496 + 22 * i, 418]], { at: 0.95 + 0.18 * i, d: 0.75, in: true }));
    e[0].go([[586, 326], [622, 350]], { at: 1.0, d: 0.75, in: true, curve: true });
    e[1].go([[600, 318], [676, 360]], { at: 1.35, d: 0.8, in: true, curve: true });
    g.POP('ex', 634, 362, { at: 1.75, d: 0.25, hold: 0.7, pulse: true });
    g.POP('ex', 664, 372, { at: 2.15, d: 0.25, hold: 0.7, pulse: true });
    q[0].go([[410, 226], [346, 222]], { at: 1.0, d: 1.3, curve: true, as: 'q' });
  }, { hl: [418, 300, 300, 150] });
  g.S(4, () => {
    g.A(560, 96, 560, 172, { c: 's-red', m: 'red' }); g.T(576, 104, '2H⁺ (stroma에서 퍼 올림)', { b: true, c: 'red', a: 's' });
    g.A(540, 312, 540, 404, { c: 's-red', m: 'red' }); g.T(554, 404, '2H⁺', { b: true, c: 'red', a: 's' });
    g.T(520, 160, 'Q cycle', { b: true, s: 's', c: 'mute', a: 'e' }); g.N(4, 620, 150);
    /* stroma의 H⁺ 2개가 들어오고, 전자 하나가 cytochrome bf 안을 한 바퀴 돌고(Q cycle), H⁺ 2개가 lumen으로 */
    hq.forEach((h, i) => h.go([[554 + 14 * i, 100], [554 + 14 * i, 190]], { at: 0.2 * i, d: 0.8, out: true }));
    const ring = []; for (let i = 0; i <= 12; i++) { const a2 = -Math.PI / 2 + (i / 12) * Math.PI * 2; ring.push([520 + 60 * Math.cos(a2), 245 + 46 * Math.sin(a2)]); }
    g.GO('e', ring, { at: 0.75, d: 1.3, lin: true, curve: true, hold: 0 });
    h4.forEach((h, i) => h.go([[548 + 22 * i, 432]], { at: 1.85 + 0.18 * i, d: 0.75, in: true }));
  }, { hl: [500, 84, 260, 330] });
  g.S(5, () => {
    g.A(684, 360, 790, 300, { c: 's-pen', m: 'pen' }); lab(g, 850, 300, '→ PS I', { s: 'l', h: true });
    g.R(540, 462, 380, 64, { r: 14, c: 's-ink f-paper' });
    lab(g, 730, 488, 'QH₂ + 2Pc(Cu²⁺) → Q + 2Pc(Cu⁺) + 2H⁺', { s: 's' }); g.T(730, 510, '+ Q cycle 2H⁺ → QH₂ 하나당 lumen H⁺ 4개', { s: 's', c: 'red', b: true }); g.N(5, 556, 462);
    /* 전자를 실은 plastocyanin 둘이 PS I 쪽으로 가서 전자를 넘긴다 */
    [[772, 318], [800, 304]].forEach(([x, y], i) => {
      pc[i].go([[720, 336 + 10 * i], [x, y]], { at: 0.2 + 0.5 * i, d: 1.4, curve: true });
      const dx = i ? 12 : -12; e[i].go([[720 + dx, 324 + 10 * i], [x + dx, y - 12]], { at: 0.2 + 0.5 * i, d: 1.4, curve: true, out: true });
    });
  }, { hl: [670, 270, 230, 110] });
}, '슬라이드의 PS II와 cytochrome bf 그림을 따라 그렸어요. H⁺를 펌핑하는 것은 cytochrome bf 하나뿐이에요.', {
  src: '슬라이드 6 p.8 · 7 p.4',
  steps: [
    ['PS II: 물 → O₂, Q → QH₂', 'PS II가 물 2분자에서 전자 4개를 꺼내고, O₂와 H⁺ 4개를 **lumen**에 내놓아요. 전자 4개와 stroma의 H⁺ 4개로 2Q를 2QH₂로 만들어요.'],
    ['QH₂가 막 속을 지나간다', '환원된 plastoquinone(QH₂, plastoquinol)이 막 안을 움직여 [[cytochrome bf]]로 가요.'],
    ['QH₂ → Q, 전자 → plastocyanin', 'cytochrome bf가 QH₂를 Q로 산화하며 H⁺ 2개를 **lumen**에 내놓아요. 전자 2개로는 [[plastocyanin]] 2개를 환원해요(Cu²⁺ → Cu⁺).'],
    ['Q cycle: H⁺ 2개를 더 펌핑', 'cytochrome bf는 Complex III와 닮아서 Q cycle로 stroma의 H⁺ 2개를 lumen으로 더 퍼 올려요. 그래서 QH₂ 하나당 lumen H⁺가 **4개**예요.'],
    ['Plastocyanin → PS I', '환원된 plastocyanin이 전자를 PS I으로 날라요. proton gradient를 만드는 pump는 cytochrome bf 하나뿐이에요. 전체 식: QH₂ + 2Pc(Cu²⁺) → Q + 2Pc(Cu⁺) + 2H⁺(lumen).'],
  ],
});

/* ───────── 19.4b PS I과 ferredoxin-NADP⁺ reductase (슬라이드 PS I · FNR 그림) ───────── */
def('ps1fnr', 'PS I과 ferredoxin-NADP⁺ reductase', 980, 600, (g) => {
  g.T(40, 140, 'stroma', { a: 's', b: true, c: 'mute', s: 'l' }); g.T(40, 560, 'thylakoid lumen', { a: 's', b: true, c: 'mute', s: 'l' });
  g.R(70, 150, 360, 300, { r: 6, c: 's-ink f-lsoft' }); g.P('M70 164 H430 M70 436 H430', { c: 's-mute' });
  g.R(150, 158, 200, 284, { r: 18 }); g.T(400, 176, 'PS I', { b: true, s: 'l', a: 'e' });
  pair(g, 250, 404, 17); g.L(196, 410, 'P700', { b: true, a: 'e' });
  g.C(250, 334, 15); g.L(276, 339, 'chlorophyll (A0)', { b: true, s: 's', a: 's', alts: ['A0', 'chlorophyll'] });
  hex(g, 250, 276, 16); g.L(276, 281, 'quinone (A1)', { b: true, s: 's', a: 's', alts: ['A1', 'quinone', 'phylloquinone'] });
  [226, 200, 174].forEach((y) => g.R(239, y - 11, 22, 22, { r: 3, c: 's-ink f-dark' })); g.L(276, 205, '4Fe-4S', { b: true, s: 's', a: 's', alts: ['Fe-S', 'iron-sulfur cluster'] });
  g.CMP(() => { g.E(250, 112, 48, 24, { c: 's-ink f-lime' }); g.L(250, 117, 'ferredoxin', { b: true, s: 's', alts: ['Fd'] }); });
  g.CMP(() => { g.C(250, 492, 24, { c: 's-ink f-lime' }); g.L(282, 497, 'plastocyanin', { b: true, s: 's', a: 's', alts: ['Pc'] }); });
  /* FNR */
  const bx = (x, y, t, sub) => { g.R(x - 52, y - 26, 104, 52, { r: 20 }); g.T(x, y + (sub ? -2 : 5), t, { b: true, s: 'l' }); if (sub) g.T(x, y + 16, sub, { s: 's', c: 'mute' }); };
  g.T(720, 176, 'ferredoxin-NADP⁺ reductase (FAD 보조인자)', { b: true });
  bx(560, 280, 'FAD'); bx(720, 280, 'FADH·', 'semiquinone'); bx(880, 280, 'FADH₂');
  /* 배우: 전자를 실은 plastocyanin(cytochrome bf에서 옴), ferredoxin, 두 번째로 올 ferredoxin, stroma의 H⁺ 2개, NADP⁺ */
  const pc = g.ACT('pc', 40, 520);
  const e1 = g.ACT('e', 32, 506);
  const fd1 = g.ACT('fd', 250, 112);
  const fd2 = g.ACT('fd', 470, 58, { hide: true });
  const e2 = g.ACT('e', 462, 46, { hide: true });
  const h1 = g.ACT('h', 690, 150), h2 = g.ACT('h', 850, 150);
  const nadp = g.ACT('nadp', 640, 468);
  g.S(1, () => {
    g.A(250, 466, 250, 426, { c: 's-pen', m: 'pen' }); g.T(214, 476, 'Cu⁺ → Cu²⁺', { s: 's', c: 'pen', a: 'e' }); g.N(1, 400, 470);
    /* 전자를 실은 plastocyanin이 와서 전자를 P700에 준다 */
    pc.go([[140, 510], [226, 494]], { at: 0, d: 1.0, curve: true });
    e1.go([[132, 496], [218, 480]], { at: 0, d: 1.0, curve: true });
    e1.go([[250, 452], [250, 412]], { at: 1.15, d: 0.8, curve: true });
  }, { hl: [190, 410, 140, 110] });
  g.S(2, () => {
    g.WAVE(80, 290, 226, 396, { amp: 5 }); g.T(84, 278, '빛 700 nm', { b: true, a: 's' }); g.T(296, 412, 'P700*', { b: true, c: 'pen', a: 's' }); g.N(2, 120, 360);
    /* 빛이 P700에 닿아 들뜬다 */
    g.GO('ph', [[80, 290], [116, 322], [154, 340], [190, 368], [222, 394]], { at: 0, d: 0.8, curve: true, hold: 0 });
    g.POP('ex', 250, 404, { at: 0.8, hold: 1.4, pulse: true });
  }, { hl: [72, 260, 200, 160] });
  g.S(3, () => {
    g.A(250, 386, 250, 352, { c: 's-pen', m: 'pen' }); g.A(250, 318, 250, 294, { c: 's-pen', m: 'pen' }); g.N(3, 224, 312);
    /* 전자가 P700*에서 A0을 거쳐 A1으로 한 칸씩 */
    e1.go([[250, 334], [250, 276]], { at: 0.1, d: 0.55, hop: 0.35 });
  }, { hl: [200, 250, 240, 140] });
  g.S(4, () => {
    g.A(250, 258, 250, 240, { c: 's-pen', m: 'pen' }); g.N(4, 222, 200);
    /* A1 → 4Fe-4S 셋을 차례로 */
    e1.go([[250, 226], [250, 200], [250, 174]], { at: 0.1, d: 0.4, hop: 0.25 });
  }, { hl: [200, 150, 160, 110] });
  g.S(5, () => {
    g.A(250, 160, 250, 140, { c: 's-pen', m: 'pen' }); g.T(312, 112, 'Fd(ox) → Fd(red)', { s: 's', c: 'pen', a: 's' });
    g.R(60, 30, 380, 50, { r: 12, c: 's-ink f-paper' }); g.T(250, 52, 'Pc → Fd: ΔG°′ = +79.1 kJ/mol (오르막)', { s: 's', b: true }); g.T(250, 70, '700 nm photon 171 kJ/mol이 밀어 올림', { s: 's', c: 'mute' }); g.N(5, 330, 140);
    /* 마지막 Fe-S에서 stroma 쪽 ferredoxin으로. Fd가 환원된다 */
    e1.go([[264, 100]], { at: 0.1, d: 0.6 });
    g.POP('ex', 250, 112, { at: 0.75, hold: 1.2, pulse: true });
  }, { hl: [190, 84, 220, 70] });
  g.S(6, () => {
    g.A(614, 280, 666, 280, { c: 's-ink' }); g.T(640, 222, 'Fd(red) → Fd(ox)', { s: 's', c: 'pen' }); g.T(640, 244, '+ H⁺', { s: 's', b: true, c: 'red' }); g.A(640, 252, 640, 274, { c: 's-pen', m: 'pen' }); g.N(6, 640, 316);
    /* 환원된 ferredoxin이 FNR로 와서 전자 하나를 주고, stroma의 H⁺ 하나와 함께 FAD → FADH· */
    fd1.go([[420, 128], [596, 196]], { at: 0, d: 1.1, curve: true });
    e1.go([[432, 124], [608, 184]], { at: 0, d: 1.1, curve: true });
    e1.go([[636, 236], [640, 272]], { at: 1.2, d: 0.55, curve: true, out: true });
    h1.go([[676, 236], [652, 274]], { at: 1.25, d: 0.6, curve: true, out: true });
    g.POP('ex', 720, 280, { at: 1.95, hold: 1.0, pulse: true });
    fd1.go([[520, 150], [470, 120]], { at: 2.0, d: 1.0, curve: true });
  }, { hl: [596, 200, 90, 130] });
  g.S(7, () => {
    g.A(774, 280, 826, 280, { c: 's-ink' }); g.T(800, 222, 'Fd(red) → Fd(ox)', { s: 's', c: 'pen' }); g.T(800, 244, '+ H⁺', { s: 's', b: true, c: 'red' }); g.A(800, 252, 800, 274, { c: 's-pen', m: 'pen' }); g.N(7, 800, 316);
    /* 두 번째 환원된 ferredoxin이 와서 전자 하나를 더 주고, H⁺ 하나와 함께 FADH· → FADH₂ */
    fd2.go([[620, 96], [756, 196]], { at: 0, d: 1.2, curve: true, in: true });
    e2.go([[612, 84], [768, 184]], { at: 0, d: 1.2, curve: true, in: true });
    e2.go([[796, 236], [800, 272]], { at: 1.3, d: 0.55, curve: true, out: true });
    h2.go([[836, 236], [812, 274]], { at: 1.35, d: 0.6, curve: true, out: true });
    g.POP('ex', 880, 280, { at: 2.05, hold: 1.0, pulse: true });
    fd2.go([[700, 140], [640, 110]], { at: 2.1, d: 1.0, curve: true });
  }, { hl: [756, 200, 90, 130] });
  g.S(8, () => {
    g.P('M880 306 V400 H560 V320', { c: 's-ink', m: 'ink' }); g.A(560, 340, 560, 308, { c: 's-ink' });
    lab(g, 640, 452, 'NADP⁺', { s: 'l' }); lab(g, 796, 452, 'NADPH + H⁺', { s: 'l', c: 'pen' }); g.A(668, 430, 744, 430, { bend: -14 });
    g.R(560, 480, 340, 56, { r: 14, c: 's-ink f-paper' }); g.T(730, 504, 'ferredoxin 2개 → NADPH 1개', { b: true }); g.T(730, 524, 'PS I은 NADPH만 (proton gradient와 무관)', { s: 's', c: 'mute' }); g.N(8, 920, 396);
    /* FADH₂의 전자 둘이 NADP⁺로 가서 NADPH가 되고, FAD는 처음으로 돌아간다 */
    g.GO('e', [[880, 306], [880, 400], [700, 400], [652, 452]], { at: 0.1, d: 1.2, n: 2, gap: 0.2, dx: -8, hold: 0 });
    nadp.go([[790, 468]], { at: 1.6, d: 0.9, as: 'nadph' });
    g.POP('ex', 560, 280, { at: 1.6, hold: 1.0, pulse: true });
  }, { hl: [540, 300, 410, 150] });
}, '슬라이드의 PS I 그림(아래에서 위로)과 ferredoxin-NADP⁺ reductase 그림을 따라 그렸어요.', {
  src: '슬라이드 6 p.9–10',
  steps: [
    ['Plastocyanin → P700⁺', 'lumen 쪽의 [[plastocyanin]](Cu⁺)이 전자를 PS I의 [[P700]]에 줘요 (Cu⁺ → Cu²⁺).'],
    ['빛 700 nm → P700*', 'P700이 700 nm 빛을 받아 들떠요. P700*는 아주 센 환원제예요.'],
    ['A0 → A1', '전자는 chlorophyll [[A0]]을 지나 quinone [[A1]]으로 가요.'],
    ['4Fe-4S 셋', '이어서 [[4Fe-4S]] cluster 세 개를 차례로 지나요.'],
    ['→ Ferredoxin', 'stroma 쪽의 [[ferredoxin]]이 환원돼요. Pc(+0.37 V)에서 Fd(−0.45 V)로 가는 길은 ΔG°′ = **+79.1 kJ/mol**인 오르막이에요. 700 nm photon(171 kJ/mol)이 이 오르막을 밀어 올려요.'],
    ['FNR ①: FAD → FADH·', '[[ferredoxin-NADP⁺ reductase]]의 FAD가 환원된 ferredoxin 하나에서 전자를 받고, H⁺도 하나 받아요. 그러면 semiquinone([[FADH·]])이 돼요.'],
    ['FNR ②: FADH· → FADH₂', 'ferredoxin 하나가 더 전자를 주고 H⁺를 받아 [[FADH₂]]가 돼요.'],
    ['FADH₂ → NADPH', 'FADH₂가 NADP⁺를 NADPH로 환원하고 FAD로 돌아가요. **ferredoxin 2개 = NADPH 1개.** PS I은 NADPH를 만들 뿐 H⁺를 펌핑하지 않아요.'],
  ],
});

/* ───────── 19.4c Z scheme (Figure 19.23) ───────── */
def('zscheme', 'Z scheme: 빛 두 번으로 물에서 NADP⁺까지', 1000, 650, (g) => {
  const Y = (E) => 60 + ((E + 1.45) / 2.55) * 540;
  g.A(100, 610, 100, 44, { c: 's-ink', m: false });
  [-1.0, -0.5, 0, 0.5, 1.0].forEach((E) => { g.P(`M100 ${Y(E)} h12`, { c: 's-ink' }); g.T(90, Y(E) + 5, E === 0 ? '0' : (E > 0 ? '' : '−') + Math.abs(E).toFixed(1), { s: 's', b: true, a: 'e' }); });
  for (let E = -1.4; E <= 1.05; E += 0.1) g.P(`M100 ${Y(E).toFixed(1)} h6`, { c: 's-thin' });
  g.T(44, 330, 'Reduction potential (V)', { b: true, rot: -90 }); g.T(116, 40, '위: 전자를 잘 줌 (E°′ 음수)', { s: 's', c: 'mute', a: 's' }); g.T(116, 640, '아래: 전자를 잘 받음 (E°′ 양수)', { s: 's', c: 'mute', a: 's' });
  g.T(380, 64, 'Photosystem II', { b: true, s: 'xl' }); g.T(800, 50, 'Photosystem I', { b: true, s: 'xl' });
  /* 흐린 Z: 어디로 가는지 미리 보이기 */
  g.add(`<path class="ghost s-ink" d="M140 ${Y(0.85)} L270 ${Y(1.0)} L300 ${Y(-0.8)} L360 ${Y(-0.75)} L364 ${Y(-0.2)} L440 ${Y(0.05)} L540 ${Y(0.37)} L620 ${Y(0.48)} L640 ${Y(-1.32)} L710 ${Y(-1.2)} L716 ${Y(-0.45)} L820 ${Y(-0.42)}" style="stroke-dasharray:4 6"/>`);
  const up = (x, y1, y2, t, side = -1) => { g.add(`<path d="M${x - 7} ${y1} L${x - 7} ${y2 + 22} L${x - 15} ${y2 + 22} L${x} ${y2} L${x + 15} ${y2 + 22} L${x + 7} ${y2 + 22} L${x + 7} ${y1} Z" class="s-ink f-rule"/>`); g.T(x + side * 22, (y1 + y2) / 2 + 40, t, { b: true, s: 'l', a: side < 0 ? 'e' : 's' }); };
  const ep = (d) => g.P(d, { c: 's-pen' });
  /* 이 그림은 단계마다 에너지 그림(Z) 자체가 쌓이므로 지난 단계를 남긴다(keep). 움직이는 것은 전자 하나 */
  /* 배우: 우리가 따라갈 전자(처음엔 P680에), 물 2분자, 그리고 나중에 생길 것들 */
  const e1 = g.ACT('e', 300, Y(1.0));
  const e2 = g.ACT('e', 226, Y(0.98), { hide: true });
  const w = [g.ACT('w', 62, Y(0.66)), g.ACT('w', 62, Y(0.66) + 26)];
  const o2 = g.ACT('o2', 238, 468, { hide: true });
  const hw = [0, 1, 2, 3].map(() => g.ACT('h', 210, Y(0.76), { hide: true }));
  const hb = [0, 1].map(() => g.ACT('h', 420, 412, { hide: true }));
  const nadph = g.ACT('nadph', 930, Y(-0.42) + 30, { hide: true });
  g.S(1, () => {
    up(300, Y(1.0) - 4, Y(-0.78), 'Photon 1'); g.L(270, Y(1.0) + 24, 'P680', { b: true, s: 'l' }); g.T(296, Y(-0.85) - 6, 'P680*', { b: true, s: 'l', a: 'e' }); g.N(1, 336, Y(0.3));
    /* 움직임: 빛을 받은 P680의 전자가 오르막을 단숨에 올라 P680*가 된다 */
    g.GO('ph', [[150, Y(0.35)], [286, Y(0.92)]], { at: 0, d: 0.6, hold: 0 });
    g.POP('ex', 300, Y(1.0), { at: 0.55, hold: 0.4 });
    e1.go([[312, Y(-0.85)]], { at: 0.75, d: 0.9 });
  }, { keep: true, hl: [200, Y(-0.95), 150, Y(1.08) - Y(-0.95)] });
  g.S(2, () => {
    ep(`M300 ${Y(-0.85)} Q350 ${Y(-0.88)} 356 ${Y(-0.7)} L356 ${Y(-0.08)}`);
    g.L(376, Y(-0.65) + 5, 'Ph', { b: true, s: 'l', a: 's', alts: ['pheophytin'] }); g.L(376, Y(-0.42) + 5, 'QA', { b: true, s: 'l', a: 's' }); g.L(376, Y(-0.2) + 5, 'QB', { b: true, s: 'l', a: 's' });
    g.N(2, 430, Y(-0.6));
    /* 움직임: 내리막을 한 칸씩: Ph → QA → QB */
    e1.go([[356, Y(-0.65)], [356, Y(-0.42)], [356, Y(-0.2)]], { at: 0.1, d: 0.5, hop: 0.35 });
  }, { keep: true, hl: [330, Y(-0.95), 130, Y(0) - Y(-0.95)] });
  g.S(3, () => {
    ep(`M356 ${Y(-0.08)} Q356 ${Y(0.04)} 386 ${Y(0.04)}`);
    g.R(386, Y(-0.08), 128, 54, { r: 6 }); g.L(450, Y(-0.08) + 23, 'Cytochrome', { b: true, alts: ['cytochrome bf', 'cytochrome bf complex'] }); g.T(450, Y(-0.08) + 43, 'bf complex', { b: true });
    g.A(420, Y(0.13), 420, Y(0.3), { c: 's-red', m: 'red' }); g.T(420, Y(0.38), 'H⁺ 펌핑 → ATP', { s: 's', b: true, c: 'red' }); g.N(3, 540, Y(-0.12));
    /* 움직임: QB에서 cytochrome bf로 내려가고, 여기서만 H⁺가 펌핑된다 */
    e1.go([[356, Y(0.0)], [394, Y(0.04) + 14], [470, 398], [504, 391]], { at: 0.1, d: 1.0, curve: true });
    hb.forEach((h, i) => h.go([[384 + 20 * i, 421]], { at: 0.9 + 0.3 * i, d: 0.7, in: true }));
  }, { keep: true, hl: [356, Y(-0.16), 200, Y(0.44) - Y(-0.16)] });
  g.S(4, () => {
    ep(`M490 ${Y(0.12)} Q510 ${Y(0.3)} 540 ${Y(0.37)} L616 ${Y(0.47)}`);
    g.L(540, Y(0.37) + 26, 'Pc', { b: true, s: 'l', alts: ['plastocyanin'] }); g.L(652, Y(0.5) + 18, 'P700', { b: true, s: 'l', a: 's' }); g.N(4, 500, Y(0.6));
    /* 움직임: cytochrome bf → Pc → P700 */
    e1.go([[490, Y(0.12)], [540, Y(0.37)], [616, Y(0.47)]], { at: 0.1, d: 0.6, hop: 0.4 });
  }, { keep: true, hl: [480, Y(0.2), 230, Y(0.66) - Y(0.2)] });
  g.S(5, () => {
    up(630, Y(0.46), Y(-1.3), 'Photon 2', 1); g.T(626, Y(-1.36) - 6, 'P700*', { b: true, s: 'l', a: 'e' }); g.N(5, 586, Y(-0.9));
    /* 움직임: 두 번째 빛 → P700의 전자가 다시 오르막을 올라 P700* */
    g.GO('ph', [[500, Y(0.82)], [616, Y(0.52)]], { at: 0, d: 0.6, hold: 0 });
    g.POP('ex', 630, Y(0.47), { at: 0.55, hold: 0.4 });
    e1.go([[630, Y(0.47)], [630, Y(-1.36) + 14], [640, Y(-1.36) + 2]], { at: 0.75, d: 1.0 });
  }, { keep: true, hl: [540, Y(-1.45), 190, Y(0.5) - Y(-1.45)] });
  g.S(6, () => {
    ep(`M636 ${Y(-1.36)} Q700 ${Y(-1.38)} 706 ${Y(-1.2)} L710 ${Y(-0.48)} Q712 ${Y(-0.42)} 732 ${Y(-0.42)}`);
    g.L(726, Y(-1.18) + 5, 'A0', { b: true, s: 'l', a: 's' }); g.L(726, Y(-1.0) + 5, 'A1', { b: true, s: 'l', a: 's' });
    g.L(726, Y(-0.8) + 5, '4Fe-4S', { b: true, s: 'l', a: 's', alts: ['Fe-S'] }); g.L(698, Y(-0.5) + 5, 'Fd', { b: true, s: 'l', a: 'e', alts: ['ferredoxin'] });
    g.R(732, Y(-0.56), 128, 56, { r: 6, c: 's-ink f-dark' }); g.L(796, Y(-0.56) + 23, 'Fd-NADP⁺', { b: true, c: 'paper', alts: ['ferredoxin-NADP+ reductase', 'FNR', 'ferredoxin-NADP⁺ reductase'] }); g.T(796, Y(-0.56) + 43, 'reductase', { b: true, c: 'paper' });
    g.A(860, Y(-0.42), 900, Y(-0.42), { c: 's-pen', m: 'pen' }); g.L(908, Y(-0.42) + 5, 'NADPH', { b: true, s: 'l', a: 's' }); g.N(6, 820, Y(-1.1));
    /* 움직임: 다시 내리막: A0 → A1 → 4Fe-4S → Fd → FNR → NADP⁺ */
    e1.go([[704, Y(-1.18)], [706, Y(-1.0)], [708, Y(-0.8)], [710, Y(-0.5)], [796, Y(-0.38)], [896, Y(-0.42)]], { at: 0.1, d: 0.45, hop: 0.28, out: true });
    nadph.show({ at: 3.7 });
  }, { keep: true, hl: [660, Y(-1.42), 330, Y(-0.3) - Y(-1.42)] });
  g.S(7, () => {
    g.L(130, Y(0.8) + 5, 'H₂O', { b: true, s: 'l', a: 'e', alts: ['H2O', '물'] });
    g.R(150, Y(0.76), 88, 56, { r: 6, c: 's-ink f-dark' }); g.L(194, Y(0.76) + 23, 'Mn', { b: true, c: 'paper', alts: ['Mn center', 'manganese center'] }); g.T(194, Y(0.76) + 43, 'center', { b: true, c: 'paper' });
    ep(`M134 ${Y(0.8)} L150 ${Y(0.8)}`); ep(`M238 ${Y(0.98)} L262 ${Y(1.0)}`);
    g.T(118, Y(1.0) + 30, '2H₂O → O₂ + 4H⁺', { s: 's', b: true, c: 'red', a: 's' }); g.N(7, 194, Y(0.62));
    /* 움직임: 물 2분자가 Mn center로 → 전자 4개가 하나씩 P680⁺를 채우고, O₂와 H⁺ 4개가 나온다 */
    w.forEach((x, i) => x.go([[124, Y(0.78)], [168, Y(0.88)]], { at: 0.2 * i, d: 0.8, curve: true, out: true }));
    e2.go([[272, Y(1.0)]], { at: 1.0, d: 0.6, in: true });
    o2.show({ at: 1.3 });
    hw.forEach((h, i) => h.go([[222 + 20 * i, Y(0.6)]], { at: 1.4 + 0.12 * i, d: 0.6, in: true }));
  }, { keep: true, hl: [60, Y(0.6), 220, Y(1.12) - Y(0.6)] });
  g.S(8, () => {
    g.R(660, Y(0.68), 320, 100, { r: 14, c: 's-ink f-paper' });
    g.T(820, Y(0.68) + 26, '오르막 2번 = 빛 (Photon 1 · 2)', { b: true }); g.T(820, Y(0.68) + 50, '내리막 = 저절로 흐르는 전자 전달', { b: true, c: 'pen' });
    g.T(820, Y(0.68) + 74, 'pump는 cytochrome bf 하나 · cyclic 아님', { s: 's', b: true, c: 'red' }); g.N(8, 676, Y(0.68));
    /* 움직임: 전자 하나가 물에서 NADPH까지 Z를 한 번에 지난다. 오르막 두 번은 빛 */
    const path = [[172, Y(0.86)], [272, Y(1.0)], [300, Y(-0.85)], [356, Y(-0.65)], [356, Y(-0.2)], [452, Y(0.06)], [540, Y(0.37)], [624, Y(0.47)], [632, Y(-1.36)], [706, Y(-1.18)], [710, Y(-0.5)], [796, Y(-0.38)], [896, Y(-0.42)]];
    g.GO('e', path, { at: 0.2, d: 0.42, hop: 0.16, pre: 0.3, hold: 0.6 });
    g.GO('ph', [[150, Y(0.35)], [286, Y(0.92)]], { at: 0.3, d: 0.45, hold: 0 });
    g.GO('ph', [[500, Y(0.82)], [616, Y(0.52)]], { at: 3.75, d: 0.45, hold: 0 });
  }, { keep: true });
  g.MARK(8, 280, Y(-0.8), 40, Y(1.0) - Y(-0.8)); g.MARK(8, 610, Y(-1.32), 40, Y(0.47) - Y(-1.32));
}, 'Figure 19.23을 따라 그렸어요. 위로 갈수록 전자를 잘 주는(E°′ 음수) 쪽이에요.', {
  src: '슬라이드 7 p.1 · Figure 19.23',
  steps: [
    ['Photon 1: P680 → P680*', '[[P680]]은 전자를 가장 잘 받는 자리(+1.0 V 근처)에 있어요. 빛을 받으면 전자를 아주 잘 주는 P680*(−0.8 V 근처)가 돼요. **오르막은 빛만 올릴 수 있어요.**'],
    ['Ph → QA → QB', '전자는 내리막을 따라 pheophytin([[Ph]]) → [[QA]] → [[QB]]로 저절로 내려가요.'],
    ['Cytochrome bf complex', 'QB에서 나온 QH₂가 [[cytochrome bf complex]]로 가요. 이 단계에서 H⁺가 펌핑돼 proton gradient(→ ATP)가 생겨요. pump는 여기 하나뿐.'],
    ['Pc → P700', '[[plastocyanin]](Pc)이 전자를 PS I의 [[P700]]으로 날라요.'],
    ['Photon 2: P700 → P700*', '두 번째 빛으로 P700이 P700*(−1.3 V 근처)이 돼요. 가장 센 환원제예요.'],
    ['A0 → A1 → 4Fe-4S → Fd → NADPH', '다시 내리막이에요. [[A0]] → [[A1]] → [[4Fe-4S]] → [[ferredoxin]](Fd) → [[Fd-NADP⁺ reductase]]를 거쳐 NADP⁺가 NADPH로 환원돼요.'],
    ['H₂O → Mn center → P680', '전자를 잃은 P680⁺는 아주 센 산화제예요. [[Mn center]]를 통해 **물**에서 전자를 빼앗아요: 2H₂O → O₂ + 4H⁺(lumen). 그래서 Z의 시작은 물이에요.'],
    ['정리: Z 모양', '오르막 두 번(빛) + 내리막 세 번(저절로) = Z. 물에서 나온 전자가 NADP⁺에서 끝나는 비순환 흐름이고, H⁺ pump는 cytochrome bf 하나예요.'],
  ],
});

/* ───────── 19.6 Resonance energy transfer와 antenna ───────── */
def('resonance', 'Accessory pigment: resonance energy transfer로 reaction center에 모으기', 960, 520, (g) => {
  const box = (x, y) => g.R(x, y, 116, 150, { r: 6, c: 's-ink f-paper' });
  const lv = (x, y) => g.P(`M${x} ${y} h30`, { c: 's-ink' });
  const el = (x, y, up = true) => g.A(x, up ? y + 11 : y - 11, x, up ? y - 11 : y + 11, { c: 's-pen', m: 'pen' });
  const two = (x, y, a, b) => { // 색소 둘: a, b = 'g'(ground) | 'e'(excited)
    [[x + 14, a], [x + 72, b]].forEach(([xx, st]) => { lv(xx, y + 40); lv(xx, y + 110); if (st === 'e') { el(xx + 12, y + 40, true); el(xx + 18, y + 110, false); } else { el(xx + 12, y + 110, true); el(xx + 18, y + 110, false); } });
  };
  const X = [40, 196, 352, 508], Yb = 70;
  g.T(116, 52, '색소 1 · 색소 2', { s: 's', c: 'mute' });
  box(X[0], Yb); two(X[0], Yb, 'g', 'g');
  g.S(1, () => {
    g.WAVE(20, 230, 66, 190, { amp: 4, per: 10 }); g.T(24, 250, '빛', { b: true, a: 's' }); g.A(158, 145, 192, 145, { c: 's-ink' }); g.N(1, 175, 120); box(X[1], Yb); two(X[1], Yb, 'e', 'g');
    /* 움직임: 빛을 받은 색소 1의 전자가 위 준위로 */
    g.GO('ph', [[20, 230], [62, 194]], { at: 0, d: 0.5, hold: 0 });
    g.GO('e', [[X[1] + 27, Yb + 110], [X[1] + 27, Yb + 40]], { at: 0.5, d: 0.6, pre: 0.3, hold: 1.0 });
  }, { keep: true, hl: [10, 60, 316, 210] });
  g.S(2, () => {
    g.A(314, 145, 348, 145, { c: 's-ink' }); g.N(2, 331, 120); box(X[2], Yb); two(X[2], Yb, 'g', 'g'); g.P(`M${X[2] + 28} ${Yb + 46} q 10 30 0 60`, { c: 's-red', m: 'red' }); g.T(X[2] + 58, Yb + 176, '떨어지며 에너지를 냄', { s: 's', b: true, c: 'red' });
    /* 움직임: 색소 1의 전자가 떨어지며 에너지를 낸다 */
    g.GO('e', [[X[2] + 27, Yb + 40], [X[2] + 36, Yb + 70], [X[2] + 27, Yb + 108]], { at: 0.3, d: 0.8, curve: true, pre: 0.4, hold: 0.8 });
  }, { keep: true, hl: [320, 60, 160, 210] });
  g.S(3, () => {
    g.A(470, 145, 504, 145, { c: 's-ink' }); g.N(3, 487, 120); box(X[3], Yb); two(X[3], Yb, 'g', 'e');
    g.A(X[2] + 44, Yb + 76, X[2] + 84, Yb + 76, { c: 's-red', m: 'red', bend: -10 }); g.T(X[3] + 58, Yb + 176, '옆 색소의 전자가 들뜸', { s: 's', b: true, c: 'pen' });
    g.T(330, 300, '= resonance energy transfer (전자가 아니라 에너지가 건너감)', { b: true });
    /* 움직임: 전자가 아니라 에너지(빛나는 점)가 옆 색소로 건너가 색소 2의 전자를 올린다 */
    g.GO({ t: '', c: 'lime', r: 8 }, bendPts([X[2] + 44, Yb + 76], [X[2] + 84, Yb + 76], -10), { at: 0.2, d: 0.7, hold: 0 });
    g.GO('e', [[X[3] + 85, Yb + 110], [X[3] + 85, Yb + 40]], { at: 1.0, d: 0.6, pre: 0.2, hold: 1.0 });
  }, { keep: true, hl: [476, 60, 160, 260] });
  /* antenna grid */
  const gx = 680, gy = 50, cs = 34;
  /* 배우: 안테나를 건너 가운데로 모이는 에너지 둘 */
  const en1 = g.ACT({ t: '', c: 'lime', r: 8 }, gx + 17, gy + 17, { hide: true });
  const en2 = g.ACT({ t: '', c: 'lime', r: 8 }, gx + 6.5 * cs, gy + 6.5 * cs, { hide: true });
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) g.R(gx + i * cs, gy + j * cs, cs - 3, cs - 3, { r: 4, c: (i + j) % 2 ? 's-ink f-ok' : 's-ink f-sheet' });
  g.R(gx + 3 * cs - 6, gy + 3 * cs - 6, cs + 9, cs + 9, { r: 6, c: 's-ink f-lime' }); g.T(gx + 3.5 * cs, gy + 7 * cs + 20, 'reaction center (가운데)', { b: true, s: 's' });
  g.S(4, () => {
    g.WAVE(gx - 30, gy - 30, gx + 14, gy + 14, { amp: 4, per: 10 });
    g.P(`M${gx + 17} ${gy + 17} H${gx + 51} V${gy + 51} H${gx + 85} V${gy + 85} H${gx + 112}`, { c: 's-red', m: 'red' });
    g.P(`M${gx + 6.5 * cs} ${gy + 6.5 * cs} H${gx + 5.5 * cs} V${gy + 4.5 * cs} H${gx + 4.4 * cs}`, { c: 's-red', m: 'red' });
    g.T(gx + 120, gy + 7 * cs + 42, '여러 번 건너 가운데로 모임 (funnel)', { s: 's', b: true, c: 'red' }); g.N(4, gx - 18, gy + 4 * cs);
    /* 움직임: 안테나 색소 사이를 에너지가 여러 번 건너 가운데 reaction center로 모인다 */
    g.GO('ph', [[gx - 30, gy - 30], [gx + 12, gy + 12]], { at: 0, d: 0.4, hold: 0 });
    en1.show({ at: 0.4 }); en1.go([[gx + 51, gy + 17], [gx + 51, gy + 51], [gx + 85, gy + 51], [gx + 85, gy + 85], [gx + 3.5 * cs - 8, gy + 3.5 * cs - 8]], { at: 0.5, d: 0.22, hop: 0.12 });
    en2.show({ at: 1.2 }); en2.go([[gx + 5.5 * cs, gy + 6.5 * cs], [gx + 5.5 * cs, gy + 4.5 * cs], [gx + 3.5 * cs + 8, gy + 3.5 * cs + 8]], { at: 1.3, d: 0.25, hop: 0.12 });
    g.POP('ex', gx + 3.5 * cs, gy + 3.5 * cs, { at: 2.1, hold: 0.9, pulse: true });
  }, { keep: true, hl: [gx - 40, gy - 40, 7 * cs + 60, 7 * cs + 100] });
  /* chlorophyll a · b, carotenoid */
  g.S(5, () => {
    const ox = 60, oy = 470, W = 300, H = 110;
    g.A(ox, oy, ox, oy - H, { c: 's-mute', m: 'mute' }); g.A(ox, oy, ox + W + 10, oy, { c: 's-mute', m: 'mute' });
    const curve = (p1, p2, w1, w2, k2) => { let d = ''; for (let nm = 400; nm <= 700; nm += 5) { const a = Math.exp(-(((nm - p1) / w1) ** 2)) + k2 * Math.exp(-(((nm - p2) / w2) ** 2)) + 0.03; d += `${d ? ' L' : 'M'}${(ox + ((nm - 400) / 300) * W).toFixed(1)} ${(oy - a * (H - 12)).toFixed(1)}`; } return d; };
    g.P(curve(430, 662, 16, 11, 0.7), { c: 's-ok' }); g.P(curve(455, 642, 14, 10, 0.45), { c: 's-pen s-dash' });
    g.T(ox + 70, oy - H + 4, 'a', { b: true, c: 'ok' }); g.T(ox + 108, oy - H + 10, 'b', { b: true, c: 'pen' });
    [400, 500, 600, 700].forEach((nm) => g.T(ox + ((nm - 400) / 300) * W, oy + 16, String(nm), { s: 's', c: 'mute' }));
    g.T(ox + W + 40, oy - 70, 'chlorophyll b: 흡수 파장이 조금 달라 더 넓은 빛을 씀', { s: 's', b: true, a: 's' });
    g.T(ox + W + 40, oy - 44, 'carotenoid (lycopene · β-carotene): 빛을 더 모으고 빛 손상을 막음,', { s: 's', a: 's' });
    g.T(ox + W + 40, oy - 24, '가을에 chlorophyll이 분해돼도 남아 단풍 색', { s: 's', a: 's', c: 'mute' }); g.N(5, ox - 20, oy - H);
  }, { keep: true, hl: [36, 340, 900, 160] });
}, '슬라이드 7 p.6 그림을 따라 그렸어요. 왼쪽 네 칸은 에너지 준위, 오른쪽은 안테나 색소 배열이에요.', {
  src: '슬라이드 7 p.6–7',
  steps: [
    ['(A) 빛이 색소를 들뜨게', '빛이 안테나의 accessory pigment(엽록소 등) 전자를 높은 준위로 올려요.'],
    ['(B) 떨어지며 에너지를 냄', '들뜬 전자가 제자리로 떨어지면서 흡수했던 에너지를 내놓아요.'],
    ['(C) 옆 색소가 받는다', '그 에너지를 바로 옆 색소의 전자가 받아 들떠요. 전자가 옮겨 가는 게 아니라 **에너지만 건너가요** = [[resonance energy transfer]].'],
    ['Reaction center로 모인다', '이렇게 여러 번 건너 에너지가 가운데 [[reaction center]]로 모여요(funnel). accessory chlorophyll이 많을수록 빛을 더 많이 모아요.'],
    ['Chlorophyll b와 carotenoid', '[[chlorophyll b]]는 chlorophyll a와 흡수 파장이 조금 달라서 더 넓은 범위의 빛을 쓰게 해요. [[carotenoid]](lycopene, β-carotene)는 빛을 더 모으고 빛 손상을 막아요. 가을에 chlorophyll이 분해돼도 carotenoid는 남아요.'],
  ],
});

/* ───────── 19.6 Thylakoid 위 배치와 herbicide (Figure 19.31) ───────── */
def('arrange', 'Thylakoid 위 배치와 herbicide', 960, 470, (g) => {
  /* 겹친 막(grana) 셋 + 양 끝의 안 겹친 막(stroma lamellae) */
  const mem = (y, x1, x2) => { g.P(`M${x1} ${y} H${x2}`, { c: 's-ink' }); g.P(`M${x1} ${y + 16} H${x2}`, { c: 's-ink' }); };
  const ys = [120, 170, 220];
  ys.forEach((y) => mem(y, 300, 660));
  g.P('M300 120 C250 120 230 90 150 90 H40 M300 136 C256 136 236 106 150 106 H40', { c: 's-ink' });
  g.P('M660 236 C710 236 730 266 810 266 H920 M660 220 C704 220 724 250 810 250 H920', { c: 's-ink' });
  g.T(480, 76, '겹친 부분 (grana)', { b: true, c: 'mute' }); g.T(130, 44, '안 겹친 부분 (stroma lamellae)', { b: true, c: 'mute' }); g.T(860, 326, '안 겹친 부분', { b: true, c: 'mute' });
  const ps2 = (x, y) => g.E(x, y, 9, 11, { c: 's-ink f-dark' });
  const ps1 = (x, y) => g.C(x, y, 8, { c: 's-ink f-ink' });
  const bf = (x, y) => g.E(x, y, 8, 10, { c: 's-ink f-sheet' });
  const atp = (x, y, up = true) => { g.P(`M${x} ${y} V${up ? y - 14 : y + 14}`, { c: 's-ink' }); g.C(x, up ? y - 22 : y + 22, 8, { c: 's-ink f-lime' }); };
  g.S(1, () => { [330, 380, 430, 480, 530, 580, 630].forEach((x, i) => ys.forEach((y, j) => { if ((i + j) % 2 === 0) ps2(x, y + 8); })); g.N(1, 680, 160); }, { keep: true, hl: [300, 104, 360, 140] });
  g.S(2, () => {
    [70, 130, 210].forEach((x) => ps1(x, 98)); [840, 900].forEach((x) => ps1(x, 258));
    atp(100, 90); atp(180, 90); atp(870, 266, false);
    [330, 430, 530, 630].forEach((x) => { ps1(x, 128); }); atp(380, 120); atp(580, 120);
    g.N(2, 60, 150);
  }, { keep: true, hl: [30, 50, 280, 80] });
  g.S(3, () => { [355, 455, 555].forEach((x) => bf(x, 178)); [100, 160].forEach((x) => bf(x, 98)); bf(870, 258); g.N(3, 480, 260); }, { keep: true, hl: [300, 160, 360, 40] });
  g.MARK(2, 800, 236, 140, 80); g.MARK(2, 300, 90, 360, 50);
  /* 범례 */
  const lx = 60, ly = 360;
  const herb = g.ACT({ t: 'diuron', c: 'red', pill: true }, 700, 436, { hide: true });
  ps2(lx, ly); g.T(lx + 16, ly + 5, 'Photosystem II', { a: 's', s: 's', b: true });
  ps1(lx + 160, ly); g.T(lx + 176, ly + 5, 'Photosystem I', { a: 's', s: 's', b: true });
  bf(lx, ly + 40); g.T(lx + 16, ly + 45, 'cytochrome bf', { a: 's', s: 's', b: true });
  atp(lx + 160, ly + 54); g.T(lx + 176, ly + 37, 'ATP synthase', { a: 's', s: 's', b: true });
  g.S(4, () => {
    g.R(560, 330, 370, 120, { r: 14, c: 's-ink f-paper' });
    hex(g, 610, 380, 22); g.T(610, 385, 'QB', { b: true }); g.P('M590 360 L630 400 M630 360 L590 400', { c: 's-red' });
    g.T(650, 362, 'herbicide: diuron · atrazine', { b: true, a: 's', c: 'red' }); g.T(650, 386, 'PS II의 QB 자리에 붙어 QH₂가 못 생김', { s: 's', a: 's' }); g.T(650, 408, '→ 전자 흐름이 멈춰 잡초가 죽음', { s: 's', a: 's', c: 'mute' }); g.N(4, 576, 344);
    /* 움직임: herbicide가 QB 자리에 붙고, QA에서 온 전자는 갈 곳이 없어 되돌아간다 */
    herb.show({ at: 0 }); herb.go([[640, 420], [612, 404]], { at: 0.2, d: 0.9, curve: true });
    g.GO('e', [[574, 432], [596, 404], [576, 432]], { at: 1.1, d: 0.45, hop: 0.3, hold: 0.3 });
  }, { keep: true, hl: [550, 320, 390, 140] });
}, 'Figure 19.31을 따라 그렸어요. 겹친 부분에는 PS II, stroma를 마주한 부분에는 PS I과 ATP synthase가 많아요.', {
  src: '슬라이드 7 p.7 · Figure 19.31',
  steps: [
    ['겹친 부분: PS II', '막이 겹친 [[grana]]에는 [[Photosystem II]]가 몰려 있어요.'],
    ['안 겹친 부분: PS I과 ATP synthase', 'stroma를 직접 마주하는 부분(stroma lamellae, 바깥면)에는 [[Photosystem I]]과 [[ATP synthase]]가 있어요. NADP⁺와 ADP가 있는 stroma 쪽이어야 NADPH와 ATP를 만들 수 있으니까요.'],
    ['Cytochrome bf는 양쪽에', '[[cytochrome bf]]는 겹친 곳과 안 겹친 곳 모두에 있어 두 photosystem을 이어요.'],
    ['Herbicide', '제초제 [[diuron]]과 [[atrazine]]은 PS II의 QB 자리에 붙어 QH₂가 생기지 못하게 해요. 전자 흐름이 멈춰 잡초가 죽어요.'],
  ],
});

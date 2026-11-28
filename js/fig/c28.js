/* 28장 단계별 그림: 슬라이드 10의 그림을 따라 그리고, 단계마다 설명을 붙였다 (11/25 수업 범위 p.1–8) */
import { def, measure } from './core.js';

const lab = (g, x, y, s, o = {}) => g.T(x, y, s, { b: true, ...o });
const along = (x1, y1, x2, y2, u, off = 0) => { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); return [x1 + dx * u - (dy / L) * off, y1 + dy * u + (dx / L) * off]; };
const seg = (g, x1, y1, x2, y2, u0, u1, off, o) => { const [a, b] = along(x1, y1, x2, y2, u0, off), [c, d] = along(x1, y1, x2, y2, u1, off); g.P(`M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}`, o); return [a, b, c, d]; };
const lead = (g, x1, y1, x2, y2) => g.P(`M${x1.toFixed ? x1.toFixed(1) : x1} ${y1.toFixed ? y1.toFixed(1) : y1}L${x2} ${y2}`, { c: 's-mute', dd: false });
const rungs = (g, x0, x1, y0, y1, step = 22) => { let r = ''; for (let x = x0; x < x1; x += step) r += `M${x} ${y0}V${y1}`; g.P(r, { c: 's-thin', dd: false }); };
const PRM = '<style>.fx .s-red.prm{stroke-width:5}</style>';

/* ───────── 28.0 정확도 3단계 (슬라이드 p.2 · Figure 28.1) ───────── */
def('accuracy28', '왜 double helix인가: 복제 정확도 3단계', 980, 490, (g) => {
  const duplex = (x, y, w, newTop, newBot) => { g.P(`M${x} ${y} H${x + w}`, { c: newTop ? 's-pen' : 's-ink' }); g.P(`M${x} ${y + 18} H${x + w}`, { c: newBot ? 's-pen' : 's-ink' }); rungs(g, x + 10, x + w, y + 3, y + 15, 14); };
  g.S(1, () => {
    lab(g, 185, 48, '한 가닥씩 물려받기 (Figure 28.1)', { s: 's' });
    duplex(110, 80, 150, false, false); g.T(185, 122, 'original parent molecule', { s: 's', c: 'mute' });
    g.A(160, 130, 112, 172); g.A(210, 130, 258, 172);
    duplex(40, 182, 130, false, true); duplex(200, 182, 130, true, false);
    g.T(185, 228, 'daughter molecules', { s: 's', c: 'mute' });
    g.P('M50 254 H74', { c: 's-ink' }); g.T(80, 258, '원래 가닥 (template)', { a: 's', s: 's' }); g.P('M206 254 H230', { c: 's-pen' }); g.T(236, 258, '새 가닥', { a: 's', s: 's', c: 'pen', b: true }); g.N(1, 30, 48);
  }, { hl: [18, 28, 334, 244] });
  const base = 420, U = 24;
  g.A(392, base, 392, 150, { c: 's-mute', m: 'mute' }); g.T(400, 156, '정확도 (오류가 적을수록 위로, log 눈금)', { a: 's', s: 's', c: 'mute' });
  g.P(`M392 ${base} H950`, { c: 's-ink' });
  const gy = base - 9.5 * U;
  g.P(`M400 ${gy} H950`, { c: 's-red s-dash', dd: false }); g.T(420, gy - 8, '목표: 사람 genome 3 × 10⁹ bp에 오류 1개 미만', { a: 's', s: 's', b: true, c: 'red' });
  const bar = (k, x, n, fill, rate, name, sub, blank, alts) => g.S(k, () => {
    g.R(x, base - n * U, 120, n * U, { r: 6, c: 's-ink ' + fill });
    g.T(x + 60, base - n * U - 10, rate, { s: 's', b: true });
    (blank ? g.L : g.T)(x + 60, base + 22, name, { s: 's', b: true, alts: alts || [] }); g.T(x + 60, base + 40, sub, { s: 's', c: 'mute' }); g.N(k, x + 108, base - n * U + 16);
  }, { hl: [x - 14, base - n * U - 30, 148, n * U + 80] });
  bar(2, 430, 4, 'f-sheet', '1 / 10³–10⁴', 'template', '를 따라 합성', true);
  bar(3, 610, 7, 'f-lsoft', '1 / 10⁶–10⁷', 'proofreading', '(합성 중)', true);
  bar(4, 790, 10, 'f-lime', '1 / 10⁹–10¹⁰', 'mismatch repair', '(합성 뒤 · postreplication)', true, ['postreplication mismatch repair']);
  g.S(5, () => {
    g.R(18, 296, 334, 176, { r: 16, c: 's-ink f-paper' });
    lab(g, 185, 324, 'DNA가 double helix인 이유');
    g.T(185, 352, '한 가닥 = 정보', { s: 's', b: true }); g.T(185, 374, '다른 가닥 = 확인 기준 + 새 가닥의 틀', { s: 's', b: true });
    g.T(185, 398, '→ 오류율 최소 · 꼬임은 보호', { s: 's', c: 'pen', b: true });
    g.T(185, 428, 'RNA virus (single strand): repair 불가', { s: 's', c: 'mute' }); g.T(185, 448, '→ 돌연변이가 빨라 백신을 매년', { s: 's', c: 'mute' }); g.N(5, 340, 296);
  }, { hl: [10, 288, 350, 192] });
}, '슬라이드 p.2의 숫자를 막대로 옮겼습니다(log 눈금). 세 단계를 다 거쳐야 genome 크기(3 × 10⁹ bp)를 넘는 정확도가 나와요.', {
  src: '슬라이드 10 p.2 · Figure 28.1',
  steps: [
    ['한 가닥씩 물려받기', '복제된 두 분자는 원래 가닥 하나 + 새 가닥 하나씩을 가져요(Figure 28.1). 원래 가닥이 새 가닥의 틀이에요.'],
    ['Template를 따라 합성', '[[template]]와 염기쌍을 맞춰 합성하는 것만으로 10³–10⁴ 염기에 오류 1개 수준.'],
    ['Proofreading (합성 중)', '합성하면서 틀린 염기를 바로 잘라내는 [[proofreading]]으로 10⁶–10⁷에 1개.'],
    ['Mismatch repair (합성 뒤)', '복제가 끝난 뒤 [[mismatch repair]]로 10⁹–10¹⁰에 1개 → 사람 genome 3 × 10⁹ bp를 거의 틀림없이 복사할 수 있어요.'],
    ['왜 double helix인가', '한 가닥은 정보, 다른 가닥은 맞는지 확인하는 기준이자 새 가닥의 틀 → 오류율이 최소. 꼬임은 보호 역할도 해요. RNA virus는 single strand라 repair를 못 해 돌연변이가 빨라요(백신을 매년).'],
  ],
});

/* ───────── 28.1a Deoxyribose 5′ · 3′ (슬라이드 p.3) ───────── */
def('deoxyribose', 'Deoxyribose 탄소 번호와 5′ · 3′ end', 1020, 480, (g) => {
  g.S(1, () => {
    g.P('M230 140 L316 202 L283 303 L177 303 L144 202 Z', { c: 's-ink f-lsoft' });
    g.C(230, 140, 14, { c: 's-ink f-sheet' }); g.T(230, 145, 'O', { b: true });
    g.L(332, 206, '1′', { a: 's', b: true, alts: ['1', "1'"] });
    g.L(296, 334, '2′', { a: 's', b: true, alts: ['2', "2'"] });
    g.L(164, 334, '3′', { a: 'e', b: true, alts: ['3', "3'"] });
    g.L(126, 206, '4′', { a: 'e', b: true, alts: ['4', "4'"] });
    g.ARC(230, 236, 40, -50, 196, { c: 's-pen', m: 'pen' });
    g.T(230, 426, 'O에서 시작해 시계 방향으로 1′ · 2′ · 3′ · 4′', { s: 's', b: true }); g.N(1, 50, 240);
  }, { hl: [36, 112, 390, 330] });
  g.S(2, () => {
    g.P('M144 202 L98 138', { c: 's-ink' }); g.L(86, 136, '5′', { a: 'e', b: true, alts: ['5', "5'"] });
    g.P('M98 138 L98 84', { c: 's-ink' }); g.C(98, 70, 15, { c: 's-ink f-sheet' }); g.T(98, 75, 'P', { b: true }); g.L(124, 74, 'phosphate', { a: 's', s: 's', b: true });
    g.P('M316 202 L380 176', { c: 's-ink' }); g.T(388, 180, 'base (A · T · G · C)', { a: 's', s: 's', b: true });
    g.P('M177 303 L156 352', { c: 's-ink' }); g.L(150, 372, 'OH', { b: true, alts: ['hydroxyl', '3′-OH', "3'-OH"] });
    g.P('M283 303 L298 352', { c: 's-ink' }); g.T(306, 372, 'H (deoxy: OH가 없음)', { a: 's', s: 's', c: 'mute' });
    g.T(230, 450, '고리 밖 탄소가 5′ · 1′에 base · 3′에 OH · 2′는 H', { s: 's', b: true, c: 'pen' }); g.N(2, 40, 70);
  }, { hl: [26, 50, 500, 410] });
  const sug = (cx, cy) => { const p = [-90, -18, 54, 126, 198].map((a) => g.pt(cx, cy, a, 30)); g.P(`M${p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L')} Z`, { c: 's-ink f-lsoft' }); return p; };
  let s2;
  g.S(3, () => {
    const s1 = sug(690, 130); s2 = sug(690, 290);
    g.P(`M${s1[4][0].toFixed(1)} ${s1[4][1].toFixed(1)} L646 92 L628 70`, { c: 's-ink' }); g.C(620, 62, 14, { c: 's-ink f-sheet' }); g.T(620, 67, 'P', { b: true });
    g.L(598, 66, '5′ end', { a: 'e', s: 's', b: true, alts: ["5' end", '5′'] });
    g.P(`M${s1[3][0].toFixed(1)} ${s1[3][1].toFixed(1)} L652 196`, { c: 's-ink' }); g.C(644, 210, 14, { c: 's-ink f-sheet' }); g.T(644, 215, 'P', { b: true });
    g.P(`M640 224 L646 252 L${s2[4][0].toFixed(1)} ${s2[4][1].toFixed(1)}`, { c: 's-ink' });
    g.L(620, 214, 'phosphodiester bond', { a: 'e', s: 's', b: true });
    g.P(`M${s2[3][0].toFixed(1)} ${s2[3][1].toFixed(1)} L652 352`, { c: 's-ink' }); g.T(650, 372, 'OH', { b: true });
    g.L(626, 372, '3′ end', { a: 'e', s: 's', b: true, alts: ["3' end", '3′'] });
    [s1, s2].forEach((s) => { g.P(`M${s[1][0].toFixed(1)} ${s[1][1].toFixed(1)} L770 ${(s[1][1] - 10).toFixed(1)}`, { c: 's-ink' }); g.T(778, s[1][1] - 6, 'base', { a: 's', s: 's' }); });
    g.N(3, 830, 130);
  }, { hl: [500, 44, 330, 346] });
  g.S(4, () => {
    g.A(850, 376, 676, 370, { c: 's-pen', m: 'pen' }); g.T(858, 380, 'dNTP', { a: 's', b: true, c: 'pen' }); g.T(858, 398, '(α-phosphate를 3′-OH가 공격)', { a: 's', s: 's', c: 'mute' });
    g.A(760, 388, 816, 430, { c: 's-red', m: 'red' }); g.L(824, 436, 'pyrophosphate', { a: 's', s: 's', b: true, c: 'red', alts: ['PPi'] });
    g.A(990, 70, 990, 352, { c: 's-ok', m: 'ok' }); g.T(982, 210, '합성', { a: 'e', s: 's', b: true, c: 'ok' }); g.N(4, 960, 440);
  }, { hl: [660, 56, 350, 400] });
  g.S(5, () => {
    g.R(160, 8, 420, 36, { r: 12, c: 's-ink f-lime' });
    g.T(370, 32, '5′ → 3′은 ΔG < 0 (favorable) · 3′ → 5′은 unfavorable', { s: 's', b: true }); g.N(5, 148, 8);
  }, { hl: [152, 2, 436, 50] });
}, '번호는 고리의 O에서 시작합니다. 두 끝의 이름이 왜 그렇게 붙었는지, 왜 5′ → 3′로만 가는지(ΔG) 함께 설명할 수 있어야 합니다(1125).', {
  src: '슬라이드 10 p.3',
  steps: [
    ['고리의 탄소 번호', 'deoxyribose 고리의 O에서 시작해 **시계 방향**으로 1′ · 2′ · 3′ · 4′.'],
    ['5′ 탄소와 곁가지', '고리 밖 탄소가 [[5′]]이고 여기에 phosphate가 붙어요. 1′에는 base, 3′에는 [[OH]], 2′는 OH가 없는 H(그래서 deoxy).'],
    ['가닥: 5′ end와 3′ end', '첫 nucleotide의 5′ 탄소에 phosphate → [[5′ end]], 마지막 nucleotide의 3′ 탄소에 OH → [[3′ end]]. 3′-OH와 다음 nucleotide의 5′-phosphate 사이가 [[phosphodiester bond]]. 이름은 끝의 탄소 번호에서 왔어요.'],
    ['dNTP가 3′ 끝에 붙는다', '자라는 사슬의 3′-OH가 들어오는 dNTP의 α-phosphate를 공격 → [[pyrophosphate]]가 떨어지며 phosphodiester bond. 그래서 합성은 5′ → 3′.'],
    ['왜 5′ → 3′만?', '5′ → 3′ 방향은 ΔG < 0(favorable), 3′ → 5′은 unfavorable. 시험에서 “왜 그쪽 방향밖에 못 가?”라고 물으면 ΔG로 설명해요.'],
  ],
});

/* ───────── 28.1b Template · primer · primase (슬라이드 p.3) ───────── */
def('primer28', 'Template · primer · primase: DNA 합성을 시작하려면', 980, 450, (g) => {
  g.add(PRM);
  const X0 = 70, X1 = 640;
  const tmpl = (y) => { g.P(`M${X0} ${y} H${X1}`, { c: 's-ink' }); g.T(X0 - 8, y + 5, '3′', { a: 'e', s: 's', b: true }); g.T(X1 + 8, y + 5, '5′', { a: 's', s: 's', b: true }); };
  const prim = (y) => { g.P(`M${X0 + 4} ${y} H${X0 + 110}`, { c: 's-red prm', dd: false }); g.T(X0 - 8, y + 5, '5′', { a: 'e', s: 's', b: true, c: 'red' }); };
  g.S(1, () => { tmpl(70); g.L(355, 56, 'DNA template', { b: true }); g.N(1, 30, 40); }, { hl: [20, 30, 660, 56] });
  g.S(2, () => {
    g.A(355, 88, 355, 136); g.L(368, 116, 'primase', { a: 's', b: true, c: 'pen' });
    tmpl(166); prim(186); g.T(X0 + 118, 191, '3′', { a: 's', s: 's', b: true, c: 'red' }); g.L(X0 + 57, 212, 'RNA primer', { b: true, s: 's', c: 'red' });
    g.T(470, 116, 'RNA 합성은 primer 없이 시작 가능', { a: 's', s: 's', c: 'mute' }); g.N(2, 30, 176);
  }, { hl: [20, 90, 660, 136] });
  g.S(3, () => {
    g.A(355, 228, 355, 276); g.L(368, 256, 'DNA polymerase', { a: 's', b: true, c: 'pen' });
    tmpl(306); prim(326); g.A(X0 + 114, 326, X1 - 6, 326, { c: 's-pen', m: 'pen' }); g.T(X1 + 8, 331, '3′', { a: 's', s: 's', b: true, c: 'pen' });
    g.T(400, 350, 'newly synthesized DNA (5′ → 3′, template와 반대 방향)', { s: 's', b: true, c: 'pen' }); g.N(3, 30, 316);
  }, { hl: [20, 232, 680, 132] });
  g.S(4, () => {
    g.R(690, 30, 270, 330, { r: 16, c: 's-ink f-paper' });
    lab(g, 825, 58, '끝에서 일어나는 일');
    g.T(825, 88, '… — sugar — 3′-OH', { s: 's', b: true });
    g.T(825, 110, '+', { b: true });
    g.T(825, 132, 'dNTP (P · P · P)', { s: 's', b: true, c: 'pen' }); g.T(825, 150, 'α · β · γ phosphate', { s: 's', c: 'mute' });
    g.A(825, 162, 825, 196);
    g.T(825, 218, 'phosphodiester bond', { s: 's', b: true }); g.T(825, 238, '+ PPᵢ', { s: 's', b: true, c: 'red' });
    g.T(825, 272, 'dNTP는 사슬의 3′ end에만', { s: 's', b: true, c: 'pen' }); g.T(825, 292, '하나씩 붙는다', { s: 's', b: true, c: 'pen' });
    g.T(825, 324, '→ primer의 3′-OH가 꼭 필요', { s: 's', c: 'red', b: true }); g.N(4, 948, 30);
  }, { hl: [682, 22, 286, 346] });
  g.S(5, () => {
    g.R(20, 384, 940, 54, { r: 14, c: 's-ink f-lsoft' });
    g.T(490, 406, 'DNA polymerase = template + 3′-OH가 있는 primer가 있어야만 시작 · primase(RNA polymerase 기능)가 RNA primer를 먼저 깔아 줌', { s: 's', b: true });
    g.T(490, 426, 'RNA primer는 나중에 Pol I이 지우고 DNA로 바꿈 (28.3)', { s: 's', c: 'mute' });
  }, { hl: [12, 376, 956, 70] });
}, '슬라이드 p.3의 그림(DNA template → primase → DNA polymerase)을 세 줄로 따라 그렸습니다. 빨강 = RNA primer, 파랑 = 새 DNA.', {
  src: '슬라이드 10 p.3',
  steps: [
    ['Template', '한 가닥으로 떨어진 [[DNA template]](3′ → 5′). 이것만으로는 DNA polymerase가 시작하지 못해요.'],
    ['Primase → RNA primer', '[[primase]]가 짧은 [[RNA primer]]를 template에 맞춰 깔아요. RNA 합성은 primer 없이도 시작할 수 있어서 가능해요.'],
    ['DNA polymerase가 이어서', '[[DNA polymerase]]가 primer의 3′ 끝에서부터 dNTP를 이어 붙여 새 DNA를 5′ → 3′로 만들어요(template와 반대 방향).'],
    ['끝에서 일어나는 일', '사슬의 3′-OH가 dNTP의 α-phosphate를 공격 → phosphodiester bond + PPᵢ. dNTP는 3′ end에만 붙으므로 **3′-OH가 있는 primer가 꼭 필요**해요.'],
    ['정리', 'DNA polymerase에는 template + 3′-OH primer가 필요하고, primase가 RNA primer로 시작을 열어 줘요. RNA primer는 나중에 Pol I이 지우고 DNA로 바꿔요(28.3).'],
  ],
});

/* ───────── 28.1c Leading · lagging · ligase (Figure 28.9 · 28.10) ───────── */
def('okazaki', 'Leading strand · lagging strand · DNA ligase (Figure 28.9 · 28.10)', 980, 550, (g) => {
  const F = [340, 196];
  const TT = [F[0], F[1] - 10, 930, 52], BB = [F[0], F[1] + 10, 930, 340];
  g.P(`M40 ${F[1] - 10} H${F[0]}`, { c: 's-ink' }); g.P(`M40 ${F[1] + 10} H${F[0]}`, { c: 's-ink' }); rungs(g, 52, F[0] - 10, F[1] - 8, F[1] + 8);
  g.P(`M${TT[0]} ${TT[1]} L${TT[2]} ${TT[3]}`, { c: 's-ink' }); g.P(`M${BB[0]} ${BB[1]} L${BB[2]} ${BB[3]}`, { c: 's-ink' });
  g.T(30, 190, '5′', { a: 'e', s: 's', b: true }); g.T(30, 212, '3′', { a: 'e', s: 's', b: true }); g.T(940, 56, '3′', { a: 's', s: 's', b: true }); g.T(940, 344, '5′', { a: 's', s: 's', b: true });
  g.S(1, () => {
    g.L(190, 172, 'parental DNA', { b: true });
    g.T(F[0] + 6, F[1] + 54, 'replication fork', { a: 'e', b: true }); g.A(F[0] - 20, F[1] + 72, F[0] - 120, F[1] + 72, { c: 's-ok', m: 'ok' }); g.T(F[0] - 128, F[1] + 76, 'fork가 이쪽으로', { a: 'e', s: 's', b: true, c: 'ok' });
    g.N(1, 60, 140);
  }, { hl: [24, 150, 360, 140] });
  g.S(2, () => {
    seg(g, ...TT, 0.92, 0.10, 18, { c: 's-pen', m: 'pen' });
    const [x, y] = along(...TT, 0.92, 18); g.T(x + 6, y + 14, '5′', { a: 's', s: 's', b: true, c: 'pen' });
    g.L(650, 164, 'leading strand', { b: true }); g.T(650, 182, '(fork 쪽으로 이어서)', { s: 's', c: 'mute' }); g.N(2, 560, 200);
  }, { hl: [350, 44, 600, 152] });
  g.S(3, () => {
    [[0.66, 0.88, '1'], [0.38, 0.60, '2'], [0.10, 0.32, '3']].forEach(([u0, u1, n]) => {
      seg(g, ...BB, u0, u1, -18, { c: 's-pen', m: 'pen' });
      const [x, y] = along(...BB, (u0 + u1) / 2, -38); g.T(x, y + 4, n, { s: 's', b: true, mono: true, c: 'pen' });
    });
    { const [x, y] = along(...BB, 0.66, -18); g.T(x + 2, y - 18, '5′', { a: 's', s: 's', b: true, c: 'pen' }); }
    { const [x, y] = along(...BB, 0.88, -18); g.T(x + 6, y - 8, '3′', { a: 's', s: 's', b: true, c: 'pen' }); }
    g.L(560, 312, 'lagging strand', { b: true }); g.T(560, 330, '(조각조각)', { s: 's', c: 'mute' });
    { const [x, y] = along(...BB, 0.49, -18); lead(g, x, y - 6, 760, 236); } g.L(760, 228, 'Okazaki fragment', { b: true, s: 's' }); g.N(3, 450, 316);
  }, { hl: [340, 200, 610, 150] });
  g.S(4, () => {
    { const [x, y] = along(...BB, 0.63, -18); g.C(x, y, 8, { c: 's-ink f-lime' }); }
    g.R(30, 386, 560, 150, { r: 16, c: 's-ink f-paper' });
    g.P('M70 432 H250', { c: 's-pen' }); g.T(70, 452, 'fragment 2', { a: 's', s: 's', c: 'mute' }); g.T(256, 437, '3′-OH', { a: 's', s: 's', b: true });
    g.P('M380 432 H550', { c: 's-pen' }); g.T(550, 452, 'fragment 1', { a: 'e', s: 's', c: 'mute' }); g.T(374, 437, '5′-P', { a: 'e', s: 's', b: true });
    g.C(318, 422, 9, { c: 's-ink f-lime' }); g.L(318, 408, 'DNA ligase', { s: 's', b: true, alts: ['ligase'] });
    g.T(310, 482, '3′-OH + 5′-phosphoryl → phosphodiester bond', { s: 's', b: true });
    g.T(310, 504, '진핵생물 · archaea: ATP → AMP + PPᵢ', { s: 's' }); g.T(310, 524, '세균: NAD⁺ → AMP + NMN (nicotinamide mononucleotide)', { s: 's' }); g.N(4, 576, 386);
  }, { hl: [22, 378, 576, 166] });
  g.S(5, () => {
    g.R(610, 386, 350, 150, { r: 16, c: 's-ink f-lsoft' });
    lab(g, 785, 412, '정리');
    g.T(785, 438, '새 가닥은 언제나 5′ → 3′ (화살표 끝이 3′)', { s: 's', b: true });
    g.T(785, 462, 'leading: fork 쪽으로 연속 · lagging: 반대쪽으로 조각', { s: 's' });
    g.T(785, 488, '조각 1 → 2 → 3: 오른쪽부터 fork 쪽으로', { s: 's', b: true, c: 'pen' }); g.T(785, 506, '(나중 조각일수록 fork에 가까움)', { s: 's', c: 'mute' });
    g.T(785, 526, '틈은 DNA ligase가 (primer 교체는 28.3)', { s: 's', c: 'mute' }); g.N(5, 946, 386);
  }, { hl: [602, 378, 366, 166] });
}, '슬라이드의 Figure 28.9를 방향 그대로(fork가 왼쪽으로 진행) 따라 그렸고, 아래에 Figure 28.10의 ligase 반응을 붙였습니다. 28.3의 fork 그림은 p.8 그림처럼 fork가 오른쪽으로 가요.', {
  src: '슬라이드 10 p.4 · Figure 28.9 · 28.10',
  steps: [
    ['Replication fork', '두 가닥이 갈라지는 곳이 [[replication fork]]이고, 갈라진 두 parental strand가 **모두** template예요. 슬라이드 그림처럼 fork가 왼쪽으로 나아가요.'],
    ['Leading strand: 이어서', '위 가닥은 5′ → 3′ 방향이 곧 fork 쪽이라 한 번에 이어서 만들어요 = [[leading strand]].'],
    ['Lagging strand: 조각으로', '아래 가닥은 fork 쪽으로 가려면 3′ → 5′로 만들어야 해서 불가능 → fork가 열릴 때마다 짧은 [[Okazaki fragment]]를 fork 반대쪽(왼쪽 → 오른쪽)으로 5′ → 3′로 만들어요. 조각은 **오른쪽(1, 먼저)부터 fork 쪽(3, 나중)으로** 생겨요 = [[lagging strand]].'],
    ['DNA ligase가 잇는다', '조각 사이 틈에서 한 조각의 3′-OH와 옆 조각의 5′-phosphoryl을 [[DNA ligase]]가 phosphodiester bond로 이어요. 에너지: 진핵생물 · archaea는 ATP → AMP + PPᵢ, 세균은 NAD⁺ → AMP + NMN.'],
    ['정리', '새 가닥은 언제나 5′ → 3′. leading은 fork 쪽으로 연속, lagging은 fork 반대쪽으로 조각을 만든 뒤 ligase가 이어요. 각 조각의 RNA primer를 지우는 일(Pol I)은 28.3에서.'],
  ],
});

/* ───────── 28.2 Topoisomerase I · II (슬라이드 p.5–6 · Figure 28.17) ───────── */
def('topo', 'Topoisomerase I vs II', 980, 560, (g) => {
  const eight = (cx, cy) => { // 꼬인 고리 (plectoneme)
    const N = 48, A = 20, top = [], bot = [];
    for (let i = 0; i <= N; i++) { const u = i / N, x = cx - 90 + 180 * u, w = Math.cos(u * Math.PI * 3) * A; top.push([x, cy + w]); bot.push([x, cy - w]); }
    const f = (pts) => pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
    g.P(`M${f(top)} C${cx + 110} ${cy} ${cx + 110} ${cy} ${bot[N][0].toFixed(1)} ${bot[N][1].toFixed(1)} L${f([...bot].reverse())} C${cx - 110} ${cy} ${cx - 110} ${cy} ${top[0][0].toFixed(1)} ${top[0][1].toFixed(1)}`, { c: 's-ink' });
  };
  g.S(1, () => {
    g.R(24, 20, 932, 58, { r: 14, c: 's-ink f-lsoft' });
    g.T(490, 44, '자연 DNA는 대부분 negatively supercoiled → 복제하려면 꼬임을 풀어야 함', { s: 's', b: true });
    g.T(490, 66, '공통 3단계: 끊기 (cleavage) → 그 틈으로 꼬임 풀기 (relaxing) → 다시 잇기 (resealing) · 꼬인 목걸이를 끊고, 풀고, 다시 붙이기', { s: 's' }); g.N(1, 40, 20);
  }, { hl: [16, 12, 948, 74] });
  g.P('M490 98 V540', { c: 's-mute s-dash', dd: false });
  g.S(2, () => {
    g.T(245, 120, 'Type I (Topo I)', { b: true, s: 'l' });
    eight(140, 196); g.T(140, 266, 'supercoiled', { s: 's', c: 'mute' });
    g.A(250, 196, 320, 196); g.C(400, 196, 52, { c: 's-ink f-none' }); g.T(400, 266, 'relaxed', { s: 's', c: 'mute' });
    g.T(60, 302, '끊는 가닥', { a: 's', s: 's', c: 'mute' }); g.L(150, 302, '한 가닥', { a: 's', b: true, alts: ['1', 'one', '한 가닥만', '하나'] });
    g.T(60, 328, '에너지', { a: 's', s: 's', c: 'mute' }); g.L(150, 328, '불필요', { a: 's', b: true, alts: ['필요 없음', '없음', '필요없음'] }); g.T(214, 328, '(relaxation은 favorable)', { a: 's', s: 's', c: 'mute' }); g.N(2, 40, 120);
  }, { hl: [24, 100, 456, 240] });
  g.S(3, () => {
    lab(g, 245, 366, 'Topo I의 메커니즘 (Figure 28.17)', { s: 's' });
    const box = (x, t1, t2, draw) => { g.R(x, 380, 102, 96, { r: 12, c: 's-ink f-paper' }); draw(x); g.T(x + 51, 494, t1, { s: 's', b: true }); if (t2) g.T(x + 51, 512, t2, { s: 's', c: 'mute' }); };
    const two = (x, gap) => { if (gap) { g.P(`M${x + 12} 414 H${x + 44}`, { c: 's-ink' }); g.P(`M${x + 58} 414 H${x + 90}`, { c: 's-ink' }); } else g.P(`M${x + 12} 414 H${x + 90}`, { c: 's-ink' }); g.P(`M${x + 12} 440 H${x + 90}`, { c: 's-ink' }); };
    box(30, 'cavity에 결합', '', (x) => { g.E(x + 51, 427, 40, 30, { c: 's-mute f-lsoft' }); two(x, false); });
    box(140, 'Tyr 723이 공격', '한 가닥 절단', (x) => { two(x, true); g.L(x + 51, 400, 'Tyr 723', { s: 's', b: true, c: 'red', alts: ['tyrosine 723', '723'] }); g.T(x + 51, 460, '5′-OH 생김', { s: 's', c: 'mute' }); });
    box(250, '회전', '남은 가닥 주위로', (x) => { two(x, true); g.ARC(x + 51, 440, 18, 200, 520, { c: 's-pen', m: 'pen' }); });
    box(360, '다시 연결', 'supercoil이 풀림', (x) => { two(x, false); g.T(x + 51, 400, '✓', { b: true, c: 'ok' }); });
    g.N(3, 470, 366);
  }, { hl: [22, 348, 458, 182] });
  g.S(4, () => {
    g.T(735, 120, 'Type II (Topo II)', { b: true, s: 'l' });
    g.C(590, 196, 52, { c: 's-ink f-none' }); g.T(590, 266, 'relaxed', { s: 's', c: 'mute' });
    g.A(656, 196, 726, 196); g.L(691, 182, 'ATP', { b: true });
    eight(836, 196); g.T(836, 266, 'supercoiled', { s: 's', c: 'mute' });
    g.T(540, 302, '끊는 가닥', { a: 's', s: 's', c: 'mute' }); g.L(630, 302, '두 가닥', { a: 's', b: true, alts: ['2', 'both', '두 가닥 모두', '둘 다'] });
    g.T(540, 328, '하는 일', { a: 's', s: 's', c: 'mute' }); g.L(630, 328, 'negative supercoil 도입', { a: 's', b: true, alts: ['negative supercoil', 'negative supercoil을 도입', 'negative supercoiling'] });
    g.T(540, 354, '에너지', { a: 's', s: 's', c: 'mute' }); g.T(630, 354, 'ATP 가수분해와 짝지음', { a: 's', s: 's', b: true });
    g.T(735, 392, '꼬인 분자는 torsionally stressed →', { s: 's' }); g.T(735, 412, '3 kb plasmid에 supercoil 하나 더 ≈ 30 kJ/mol', { s: 's', b: true });
    g.N(4, 950, 120);
  }, { hl: [500, 100, 460, 324] });
}, '자연 DNA는 대부분 negatively supercoiled라 복제하려면 꼬임을 풀어야 합니다. 왼쪽 아래는 Figure 28.17(Topo I의 4단계)을 간추린 것이에요.', {
  src: '슬라이드 10 p.5–6 · Figure 28.17',
  steps: [
    ['꼬임을 풀어야 복제', '자연 DNA는 대부분 negatively supercoiled라서 복제하려면 꼬임을 없애야 해요. topoisomerase는 **끊기 → 풀기 → 다시 잇기** 세 단계(꼬인 목걸이 비유).'],
    ['Type I: 한 가닥, 에너지 불필요', 'Topo I은 **한 가닥**만 끊어 supercoiled DNA를 relax해요. relaxation은 thermodynamically favorable이라 에너지가 필요 없어요.'],
    ['Topo I의 메커니즘', 'DNA가 Topo I의 cavity에 들어가면 [[Tyr 723]]의 OH가 한 가닥 backbone의 phosphoryl을 공격 → 끊기며 free 5′-OH → 끊긴 가닥이 남은 가닥 주위로 **회전** → 다시 연결 → supercoil이 풀려요.'],
    ['Type II: 두 가닥, ATP', 'Topo II는 **두 가닥**을 모두 끊고 ATP 가수분해와 짝지어 negative supercoil을 도입해요. 꼬인 분자는 torsionally stressed라 3 kb plasmid에 supercoil 하나를 더 넣는 데 약 30 kJ/mol이 들어요.'],
  ],
});

/* ───────── 28.3 Replication fork (슬라이드 p.7–8) ───────── */
def('fork', 'Replication fork: 일하는 효소들', 1100, 590, (g) => {
  g.add(PRM);
  const T0 = [40, 60], B0 = [40, 480], F = [700, 270];
  g.P('M700 260 H1080', { c: 's-ink' }); g.P('M700 280 H1080', { c: 's-ink' }); rungs(g, 726, 1070, 262, 278);
  g.T(1088, 262, '5′', { a: 'e', s: 's', b: true }); g.T(1088, 298, '3′', { a: 'e', s: 's', b: true });
  g.P(`M${T0[0]} ${T0[1]} L${F[0]} ${F[1] - 10}`, { c: 's-ink' }); g.P(`M${B0[0]} ${B0[1]} L${F[0]} ${F[1] + 10}`, { c: 's-ink' });
  g.T(30, 64, '3′', { a: 'e', s: 's', b: true }); g.T(30, 484, '5′', { a: 'e', s: 's', b: true });
  const TT = [T0[0], T0[1], F[0], F[1] - 10], BB = [B0[0], B0[1], F[0], F[1] + 10];
  const t = (u, off) => along(...TT, u, off), bb = (u, off) => along(...BB, u, off);
  const name = (sx, sy, x, label, alts = []) => { lead(g, sx, sy, x, 512); g.L(x, 528, label, { s: 's', b: true, alts }); };
  g.T(1080, 574, '새 가닥은 언제나 5′ → 3′ (파란 화살표 끝이 3′) · 빨강 = RNA primer', { a: 'e', s: 's', c: 'pen' });
  g.S(1, () => { g.R(920, 240, 72, 60, { r: 14, c: 's-ink f-lsoft' }); lead(g, 956, 240, 956, 214); g.L(956, 204, 'topoisomerase', { s: 's', b: true, alts: ['Topo I', 'Topo II', 'topoisomerase I · II'] }); g.N(1, 1040, 204); }, { hl: [880, 180, 200, 130] });
  g.S(2, () => {
    for (let i = 0; i < 6; i++) { const [x, y] = g.pt(F[0] + 4, F[1], i * 60, 24); g.C(x, y, 8.5, { c: 's-ink f-lime' }); }
    lead(g, 716, 246, 760, 198); g.L(770, 190, 'helicase', { a: 's', b: true }); g.T(770, 170, 'subunit 6개 고리', { a: 's', s: 's', c: 'mute' }); g.N(2, 880, 160);
  }, { hl: [660, 150, 240, 160] });
  g.S(3, () => {
    [0.955, 0.975, 0.995].forEach((u) => { const [x, y] = bb(u, 0); g.C(x, y, 4.5, { c: 's-ink f-sheet' }); });
    const [sx, sy] = bb(0.975, 6); name(sx, sy, 960, 'SSB', ['single-strand binding protein', 'ssDNA binding protein']); g.N(3, 1010, 528);
  }, { hl: [640, 270, 360, 270] });
  g.S(4, () => {
    seg(g, ...TT, 0.04, 0.86, 18, { c: 's-pen', m: 'pen' });
    const [l0x, l0y] = t(0.04, 18); g.T(l0x - 8, l0y + 4, '5′', { a: 'e', s: 's', b: true, c: 'pen' });
    const [px, py] = t(0.905, 18); g.E(px, py, 24, 15, { c: 's-ink f-lime' }); lead(g, px - 4, py - 15, 590, 200); g.L(590, 190, 'Pol III', { s: 's', b: true, alts: ['DNA polymerase III', 'DNA pol III'] });
    g.L(300, 196, 'leading strand', { b: true }); g.N(4, 226, 192);
  }, { hl: [30, 50, 680, 200] });
  g.S(5, () => {
    const frag = (u0, u1) => seg(g, ...BB, u1, u0, -18, { c: 's-pen', m: 'pen' });
    const primer = (u0, u1) => seg(g, ...BB, u0, u1, -18, { c: 's-red prm', dd: false });
    frag(0.04, 0.27); const [f0x, f0y] = bb(0.04, -18); g.T(f0x - 8, f0y + 2, '3′', { a: 'e', s: 's', b: true, c: 'pen' });
    frag(0.30, 0.52); primer(0.52, 0.565);
    frag(0.605, 0.80); primer(0.80, 0.845);
    primer(0.885, 0.92);
    { const [x, y] = bb(0.70, -18); name(x, y + 4, 440, 'Okazaki fragment'); }
    { const [x, y] = bb(0.822, -18); name(x, y + 4, 590, 'RNA primer', ['primer']); }
    { const [x, y] = bb(0.866, -18); g.E(x, y, 17, 11, { c: 's-ink f-lime' }); name(x, y + 11, 720, 'Pol III', ['DNA polymerase III', 'DNA pol III']); }
    { const [x, y] = bb(0.94, -12); g.R(x - 10, y - 9, 20, 16, { r: 5, c: 's-ink f-lsoft' }); name(x, y + 8, 840, 'primase'); }
    g.L(140, 404, 'lagging strand', { b: true }); g.N(5, 62, 400);
  }, { hl: [30, 270, 880, 280] });
  g.S(6, () => {
    { const [x, y] = bb(0.285, -18); g.C(x, y, 7, { c: 's-ink f-lime' }); name(x, y + 8, 150, 'DNA ligase', ['ligase']); }
    { const [x, y] = bb(0.585, -18); g.E(x, y, 19, 12, { c: 's-ink f-lsoft' }); name(x, y + 12, 300, 'Pol I', ['DNA polymerase I', 'DNA pol I']); }
    g.N(6, 60, 528);
  }, { hl: [30, 330, 420, 220] });
}, '슬라이드 p.7–8의 그림을 따라 그렸습니다. 11/25 수업은 3단계(leading strand)까지였고, lagging strand 쪽(4단계)은 11/30 수업에서 이어집니다.', {
  src: '슬라이드 10 p.7–8',
  steps: [
    ['Topoisomerase: 앞쪽 꼬임 풀기', 'fork 앞쪽에서 [[topoisomerase]](Topo I · II)가 supercoil을 없애요.'],
    ['Helicase: 두 가닥을 연다', '[[helicase]](subunit 6개 고리)가 dsDNA를 ssDNA로 풀어 replication fork를 만들어요.'],
    ['SSB: 드러난 가닥 지키기', '[[SSB]](single-strand binding protein)가 드러난 single strand(특히 lagging strand 쪽)에 붙어 nuclease로부터 보호하고, polymerase가 오면 떨어져요.'],
    ['Leading strand: Pol III가 이어서', '[[Pol III]]가 leading strand를 5′ → 3′로 fork를 따라 연속 합성해요.'],
    ['Lagging strand: primer → Okazaki fragment', '[[primase]]가 RNA primer를 깔면 Pol III가 거기서 [[Okazaki fragment]]를 fork 반대쪽으로 만들어요. (자세한 순서는 11/30 수업에서 이어서)'],
    ['Pol I · DNA ligase: 마무리', '[[Pol I]]이 RNA primer를 지우고 그 자리를 DNA로 채우면, [[DNA ligase]]가 조각 사이를 이어요. (Pol II는 repair 담당)'],
  ],
});

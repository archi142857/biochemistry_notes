/* 28장 단계별 그림: 슬라이드 10의 그림을 따라 그리고, 단계마다 설명을 붙였다 (p.1–10 + 11/30 수업의 분자생물학 보충 p.11–21, color 슬라이드) */
import { def, measure } from './core.js';

const lab = (g, x, y, s, o = {}) => g.T(x, y, s, { b: true, ...o });
const along = (x1, y1, x2, y2, u, off = 0) => { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); return [x1 + dx * u - (dy / L) * off, y1 + dy * u + (dx / L) * off]; };
const seg = (g, x1, y1, x2, y2, u0, u1, off, o) => { const [a, b] = along(x1, y1, x2, y2, u0, off), [c, d] = along(x1, y1, x2, y2, u1, off); g.P(`M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}`, o); return [a, b, c, d]; };
const lead = (g, x1, y1, x2, y2) => g.P(`M${x1.toFixed ? x1.toFixed(1) : x1} ${y1.toFixed ? y1.toFixed(1) : y1}L${x2} ${y2}`, { c: 's-mute', dd: false });
const rungs = (g, x0, x1, y0, y1, step = 22) => { let r = ''; for (let x = x0; x < x1; x += step) r += `M${x} ${y0}V${y1}`; g.P(r, { c: 's-thin', dd: false }); };
const PRM = '<style>.fx .s-red.prm{stroke-width:5}</style>';
/* 새 가닥 구슬(nucleotide 하나씩): (x1,y1)→(x2,y2) 길의 u0에서 u1까지 gap 간격. 붙는 순서 = 합성 방향(5′ → 3′). rna면 빨강(primer) */
const beads = (g, x1, y1, x2, y2, u0, u1, off, o = {}) => {
  const L = Math.hypot(x2 - x1, y2 - y1) * Math.abs(u1 - u0), n = Math.max(2, Math.round(L / (o.gap || 14)) + 1), out = [];
  for (let i = 0; i < n; i++) { const [x, y] = along(x1, y1, x2, y2, u0 + ((u1 - u0) * i) / (n - 1), off); out.push(g.ACT({ t: '', cls: o.rna ? 'mbead mbr' : 'mbead', r: 4.5 }, +x.toFixed(1), +y.toFixed(1), { hide: true })); }
  return out;
};
const grow = (bs, at, dt = 0.07) => { bs.forEach((b, i) => b.show({ at: at + dt * i })); return at + dt * bs.length; };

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
  bar(4, 790, 10, 'f-lime', '1 / 10⁹–10¹⁰', 'mismatch repair', '(합성 뒤, postreplication)', true, ['postreplication mismatch repair']);
  g.S(5, () => {
    g.R(18, 296, 334, 176, { r: 16, c: 's-ink f-paper' });
    lab(g, 185, 324, 'DNA가 double helix인 이유');
    g.T(185, 352, '한 가닥 = 정보', { s: 's', b: true }); g.T(185, 374, '다른 가닥 = 확인 기준 + 새 가닥의 틀', { s: 's', b: true });
    g.T(185, 398, '→ 오류율 최소, 꼬임은 보호', { s: 's', c: 'pen', b: true });
    g.T(185, 428, 'RNA virus (single strand): repair 불가', { s: 's', c: 'mute' }); g.T(185, 448, '→ 돌연변이가 빨라 백신을 매년', { s: 's', c: 'mute' }); g.N(5, 340, 296);
  }, { hl: [10, 288, 350, 192] });
}, '슬라이드 p.2의 숫자를 막대로 옮겼어요(log 눈금). 세 단계를 다 거쳐야 genome 크기(3 × 10⁹ bp)를 넘는 정확도가 나와요.', {
  src: '슬라이드 10 p.2 · Figure 28.1',
  steps: [
    ['한 가닥씩 물려받기', '복제된 두 분자는 원래 가닥 하나와 새 가닥 하나씩을 가져요(Figure 28.1). 원래 가닥이 새 가닥의 틀이에요.'],
    ['Template를 따라 합성', '[[template]]와 염기쌍을 맞춰 합성하는 것만으로는 10³–10⁴ 염기에 오류가 1개쯤 생겨요.'],
    ['Proofreading (합성 중)', '합성하면서 틀린 염기를 바로 잘라내는 [[proofreading]]까지 하면 10⁶–10⁷에 1개로 줄어요.'],
    ['Mismatch repair (합성 뒤)', '복제가 끝난 뒤 [[mismatch repair]]까지 거치면 10⁹–10¹⁰에 1개만 틀려요. 그래서 사람 genome 3 × 10⁹ bp를 거의 틀림없이 복사할 수 있어요.'],
    ['왜 double helix인가', '한 가닥은 정보이고, 다른 가닥은 맞는지 확인하는 기준이자 새 가닥의 틀이라 오류율이 최소예요. 꼬임은 보호 역할도 해요. RNA virus는 single strand라 repair를 못 해 돌연변이가 빨라요(백신을 매년).'],
  ],
});

/* ───────── 28.1a Deoxyribose 5′ · 3′ (슬라이드 p.3) ───────── */
def('deoxyribose', 'Deoxyribose 탄소 번호와 5′ end, 3′ end', 1020, 480, (g) => {
  g.S(1, () => {
    g.P('M230 140 L316 202 L283 303 L177 303 L144 202 Z', { c: 's-ink f-lsoft' });
    g.C(230, 140, 14, { c: 's-ink f-sheet' }); g.T(230, 145, 'O', { b: true });
    g.L(332, 206, '1′', { a: 's', b: true, alts: ['1', "1'"] });
    g.L(296, 334, '2′', { a: 's', b: true, alts: ['2', "2'"] });
    g.L(164, 334, '3′', { a: 'e', b: true, alts: ['3', "3'"] });
    g.L(126, 206, '4′', { a: 'e', b: true, alts: ['4', "4'"] });
    g.ARC(230, 236, 40, -50, 196, { c: 's-pen', m: 'pen' });
    g.T(230, 426, 'O에서 시작해 시계 방향으로 1′, 2′, 3′, 4′', { s: 's', b: true }); g.N(1, 50, 240);
  }, { hl: [36, 112, 390, 330] });
  g.S(2, () => {
    g.P('M144 202 L98 138', { c: 's-ink' }); g.L(86, 136, '5′', { a: 'e', b: true, alts: ['5', "5'"] });
    g.P('M98 138 L98 84', { c: 's-ink' }); g.C(98, 70, 15, { c: 's-ink f-sheet' }); g.T(98, 75, 'P', { b: true }); g.L(124, 74, 'phosphate', { a: 's', s: 's', b: true });
    g.P('M316 202 L380 176', { c: 's-ink' }); g.T(388, 180, 'base (A, T, G, C)', { a: 's', s: 's', b: true });
    g.P('M177 303 L156 352', { c: 's-ink' }); g.L(150, 372, 'OH', { b: true, alts: ['hydroxyl', '3′-OH', "3'-OH"] });
    g.P('M283 303 L298 352', { c: 's-ink' }); g.T(306, 372, 'H (deoxy: OH가 없음)', { a: 's', s: 's', c: 'mute' });
    g.T(230, 450, '고리 밖 탄소가 5′, 1′에 base, 3′에 OH, 2′는 H', { s: 's', b: true, c: 'pen' }); g.N(2, 40, 70);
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
    g.T(370, 32, '5′ → 3′은 ΔG < 0 (favorable), 3′ → 5′은 unfavorable', { s: 's', b: true }); g.N(5, 148, 8);
  }, { hl: [152, 2, 436, 50] });
}, '번호는 고리의 O에서 시작해요. 두 끝의 이름이 왜 그렇게 붙었는지, 왜 5′ → 3′로만 가는지(ΔG) 함께 설명할 수 있어야 해요(1125).', {
  src: '슬라이드 10 p.3',
  steps: [
    ['고리의 탄소 번호', 'deoxyribose 고리의 O에서 시작해 **시계 방향**으로 1′, 2′, 3′, 4′ 번호를 매겨요.'],
    ['5′ 탄소와 곁가지', '고리 밖 탄소가 [[5′]]이고 여기에 phosphate가 붙어요. 1′에는 base, 3′에는 [[OH]]가 있고, 2′에는 OH 대신 H가 있어요(그래서 deoxy).'],
    ['가닥: 5′ end와 3′ end', '첫 nucleotide의 5′ 탄소에 phosphate가 있는 쪽이 [[5′ end]]예요. 마지막 nucleotide의 3′ 탄소에 OH가 있는 쪽이 [[3′ end]]예요. 3′-OH와 다음 nucleotide의 5′-phosphate 사이가 [[phosphodiester bond]]예요. 이름은 끝의 탄소 번호에서 왔어요.'],
    ['dNTP가 3′ 끝에 붙는다', '자라는 사슬의 3′-OH가 들어오는 dNTP의 α-phosphate를 공격해요. [[pyrophosphate]]가 떨어지며 phosphodiester bond가 생겨요. 그래서 합성은 5′ → 3′ 방향이에요.'],
    ['왜 5′ → 3′만?', '5′ → 3′ 방향은 ΔG < 0이라 favorable이고, 3′ → 5′은 unfavorable이에요. 시험에서 “왜 그쪽 방향밖에 못 가?”라고 물으면 ΔG로 설명해요.'],
  ],
});

/* ───────── 28.1b Template · primer · primase (슬라이드 p.3) ───────── */
def('primer28', 'Template, primer, primase: DNA 합성을 시작하려면', 980, 450, (g) => {
  g.add(PRM);
  const X0 = 70, X1 = 640;
  const tmpl = (y) => { g.P(`M${X0} ${y} H${X1}`, { c: 's-ink' }); g.T(X0 - 8, y + 5, '3′', { a: 'e', s: 's', b: true }); g.T(X1 + 8, y + 5, '5′', { a: 's', s: 's', b: true }); };
  /* primer 선은 ‘전체’와 ‘빈칸’에서만(단계별에서는 구슬이 대신한다) */
  const prim = (y) => { g.CMP(() => g.P(`M${X0 + 4} ${y} H${X0 + 110}`, { c: 's-red prm', dd: false })); g.T(X0 - 8, y + 5, '5′', { a: 'e', s: 's', b: true, c: 'red' }); };
  /* 배우: nucleotide 구슬. primase가 RNA 구슬(빨강)을 깔고, DNA polymerase가 그 3′ 끝에서 DNA 구슬(파랑)을 하나씩 붙인다 */
  g.S(1, () => { tmpl(70); g.L(355, 56, 'DNA template', { b: true }); g.N(1, 30, 40); }, { hl: [20, 30, 660, 56], keep: true });
  g.S(2, () => {
    g.A(355, 88, 355, 136); g.L(368, 116, 'primase', { a: 's', b: true, c: 'pen' });
    tmpl(166); prim(186); g.T(X0 + 118, 191, '3′', { a: 's', s: 's', b: true, c: 'red' }); g.L(X0 + 57, 212, 'RNA primer', { b: true, s: 's', c: 'red' });
    g.T(470, 116, 'RNA 합성은 primer 없이 시작 가능', { a: 's', s: 's', c: 'mute' }); g.N(2, 30, 176);
    grow(beads(g, X0 + 8, 186, X0 + 108, 186, 0, 1, 0, { rna: true }), 0.4, 0.14);
  }, { hl: [20, 90, 660, 136], keep: true });
  g.S(3, () => {
    g.A(355, 228, 355, 276); g.L(368, 256, 'DNA polymerase', { a: 's', b: true, c: 'pen' });
    tmpl(306); prim(326); g.CMP(() => g.A(X0 + 114, 326, X1 - 6, 326, { c: 's-pen', m: 'pen' })); g.T(X1 + 8, 331, '3′', { a: 's', s: 's', b: true, c: 'pen' });
    g.T(400, 350, 'newly synthesized DNA (5′ → 3′, template와 반대 방향)', { s: 's', b: true, c: 'pen' }); g.N(3, 30, 316);
    beads(g, X0 + 8, 326, X0 + 108, 326, 0, 1, 0, { rna: true }).forEach((b) => b.show({ at: 0.1 }));
    grow(beads(g, X0 + 122, 326, X1 - 8, 326, 0, 1, 0), 0.5, 0.09);
  }, { hl: [20, 232, 680, 132], keep: true });
  g.S(4, () => {
    g.R(690, 30, 270, 330, { r: 16, c: 's-ink f-paper' });
    lab(g, 825, 58, '끝에서 일어나는 일');
    g.T(825, 88, '… — sugar — 3′-OH', { s: 's', b: true });
    g.T(825, 110, '+', { b: true });
    g.T(825, 132, 'dNTP (P–P–P)', { s: 's', b: true, c: 'pen' }); g.T(825, 150, 'α, β, γ phosphate', { s: 's', c: 'mute' });
    g.A(825, 162, 825, 196);
    g.T(825, 218, 'phosphodiester bond', { s: 's', b: true }); g.T(825, 238, '+ PPᵢ', { s: 's', b: true, c: 'red' });
    g.T(825, 272, 'dNTP는 사슬의 3′ end에만', { s: 's', b: true, c: 'pen' }); g.T(825, 292, '하나씩 붙는다', { s: 's', b: true, c: 'pen' });
    g.T(825, 324, '→ primer의 3′-OH가 꼭 필요', { s: 's', c: 'red', b: true }); g.N(4, 948, 30);
  }, { hl: [682, 22, 286, 346] });
  g.S(5, () => {
    g.R(20, 384, 940, 54, { r: 14, c: 's-ink f-lsoft' });
    g.T(490, 406, 'DNA polymerase는 template와 3′-OH가 있는 primer가 있어야만 시작, primase(RNA polymerase 기능)가 RNA primer를 먼저 깔아 줌', { s: 's', b: true });
    g.T(490, 426, 'RNA primer는 나중에 Pol I이 지우고 DNA로 바꿈 (28.3a)', { s: 's', c: 'mute' });
  }, { hl: [12, 376, 956, 70] });
}, '슬라이드 p.3의 그림(DNA template → primase → DNA polymerase)을 세 줄로 따라 그렸어요. 빨강 = RNA primer, 파랑 = 새 DNA.', {
  src: '슬라이드 10 p.3',
  steps: [
    ['Template', '한 가닥으로 떨어진 [[DNA template]]예요(3′ → 5′). 이것만으로는 DNA polymerase가 시작하지 못해요.'],
    ['Primase → RNA primer', '[[primase]]가 짧은 [[RNA primer]]를 template에 맞춰 깔아요. RNA 합성은 primer 없이도 시작할 수 있어서 가능해요.'],
    ['DNA polymerase가 이어서', '[[DNA polymerase]]가 primer의 3′ 끝에서부터 dNTP를 이어 붙여 새 DNA를 5′ → 3′로 만들어요(template와 반대 방향).'],
    ['끝에서 일어나는 일', '사슬의 3′-OH가 dNTP의 α-phosphate를 공격하면 phosphodiester bond가 생기고 PPᵢ가 떨어져요. dNTP는 3′ end에만 붙으므로 **3′-OH가 있는 primer가 꼭 필요**해요.'],
    ['정리', 'DNA polymerase에는 template와 3′-OH primer가 필요해요. primase가 RNA primer로 시작을 열어요. RNA primer는 나중에 Pol I이 지우고 DNA로 바꿔요(28.3a).'],
  ],
});

/* ───────── 28.1c Leading · lagging · ligase (Figure 28.9 · 28.10) ───────── */
def('okazaki', 'Leading strand, lagging strand, DNA ligase (Figure 28.9, 28.10)', 980, 550, (g) => {
  const F = [340, 196];
  const TT = [F[0], F[1] - 10, 930, 52], BB = [F[0], F[1] + 10, 930, 340];
  g.P(`M40 ${F[1] - 10} H${F[0]}`, { c: 's-ink' }); g.P(`M40 ${F[1] + 10} H${F[0]}`, { c: 's-ink' }); rungs(g, 52, F[0] - 10, F[1] - 8, F[1] + 8);
  g.P(`M${TT[0]} ${TT[1]} L${TT[2]} ${TT[3]}`, { c: 's-ink' }); g.P(`M${BB[0]} ${BB[1]} L${BB[2]} ${BB[3]}`, { c: 's-ink' });
  g.T(30, 190, '5′', { a: 'e', s: 's', b: true }); g.T(30, 212, '3′', { a: 'e', s: 's', b: true }); g.T(940, 56, '3′', { a: 's', s: 's', b: true }); g.T(940, 344, '5′', { a: 's', s: 's', b: true });
  g.S(1, () => {
    g.L(190, 172, 'parental DNA', { b: true });
    g.T(F[0] + 6, F[1] + 54, 'replication fork', { a: 'e', b: true }); g.A(F[0] - 20, F[1] + 72, F[0] - 120, F[1] + 72, { c: 's-ok', m: 'ok' }); g.T(F[0] - 128, F[1] + 76, 'fork가 이쪽으로', { a: 'e', s: 's', b: true, c: 'ok' });
    g.N(1, 60, 140);
  }, { hl: [24, 150, 360, 140], keep: true });
  /* 배우: 새 가닥의 nucleotide 구슬. leading은 fork 쪽으로 한 번에, lagging은 조각 1 → 2 → 3이 fork 반대쪽으로 자란다 */
  g.S(2, () => {
    g.CMP(() => seg(g, ...TT, 0.92, 0.10, 18, { c: 's-pen', m: 'pen' }));
    grow(beads(g, ...TT, 0.92, 0.10, 18), 0.3, 0.06);
    const [x, y] = along(...TT, 0.92, 18); g.T(x + 6, y + 14, '5′', { a: 's', s: 's', b: true, c: 'pen' });
    g.L(650, 164, 'leading strand', { b: true }); g.T(650, 182, '(fork 쪽으로 이어서)', { s: 's', c: 'mute' }); g.N(2, 560, 200);
  }, { hl: [350, 44, 600, 152], keep: true });
  g.S(3, () => {
    let t = 0.3;
    [[0.66, 0.88, '1'], [0.38, 0.60, '2'], [0.10, 0.32, '3']].forEach(([u0, u1, n]) => {
      g.CMP(() => seg(g, ...BB, u0, u1, -18, { c: 's-pen', m: 'pen' }));
      t = grow(beads(g, ...BB, u0, u1, -18), t, 0.08) + 0.5;
      const [x, y] = along(...BB, (u0 + u1) / 2, -38); g.T(x, y + 4, n, { s: 's', b: true, mono: true, c: 'pen' });
    });
    { const [x, y] = along(...BB, 0.66, -18); g.T(x + 2, y - 18, '5′', { a: 's', s: 's', b: true, c: 'pen' }); }
    { const [x, y] = along(...BB, 0.88, -18); g.T(x + 6, y - 8, '3′', { a: 's', s: 's', b: true, c: 'pen' }); }
    g.L(560, 312, 'lagging strand', { b: true }); g.T(560, 330, '(조각조각)', { s: 's', c: 'mute' });
    { const [x, y] = along(...BB, 0.49, -18); lead(g, x, y - 6, 760, 236); } g.L(760, 228, 'Okazaki fragment', { b: true, s: 's' }); g.N(3, 450, 316);
  }, { hl: [340, 200, 610, 150], keep: true });
  g.S(4, () => {
    /* ligase가 조각 2의 3′-OH와 조각 1의 5′-phosphoryl을 잇는다: 반짝임이 끝나면 틈이 phosphodiester bond로 닫힌다 */
    { const [x, y] = along(...BB, 0.63, -18); g.C(x, y, 8, { c: 's-ink f-lime' }); g.POP('ex', x, y, { at: 0.4, d: 0.3, hold: 0.8, pulse: true }); g.ACT({ t: '', d: 'M-13.3 -3 L13.3 3', cls: 'mspin' }, +x.toFixed(1), +y.toFixed(1), { hide: true }).show({ at: 1.2 }); }
    g.R(30, 386, 560, 150, { r: 16, c: 's-ink f-paper' });
    g.P('M70 432 H250', { c: 's-pen' }); g.T(70, 452, 'fragment 2', { a: 's', s: 's', c: 'mute' }); g.T(256, 437, '3′-OH', { a: 's', s: 's', b: true });
    g.P('M380 432 H550', { c: 's-pen' }); g.T(550, 452, 'fragment 1', { a: 'e', s: 's', c: 'mute' }); g.T(374, 437, '5′-P', { a: 'e', s: 's', b: true });
    g.C(318, 422, 9, { c: 's-ink f-lime' }); g.L(318, 408, 'DNA ligase', { s: 's', b: true, alts: ['ligase'] });
    g.T(310, 482, '3′-OH + 5′-phosphoryl → phosphodiester bond', { s: 's', b: true });
    g.T(310, 504, '진핵생물과 archaea: ATP → AMP + PPᵢ', { s: 's' }); g.T(310, 524, '세균: NAD⁺ → AMP + NMN (nicotinamide mononucleotide)', { s: 's' }); g.N(4, 576, 386);
  }, { hl: [22, 378, 576, 166] });
  g.S(5, () => {
    g.R(610, 386, 350, 150, { r: 16, c: 's-ink f-lsoft' });
    lab(g, 785, 412, '정리');
    g.T(785, 438, '새 가닥은 언제나 5′ → 3′ (화살표 끝이 3′)', { s: 's', b: true });
    g.T(785, 462, 'leading은 fork 쪽으로 연속, lagging은 반대쪽으로 조각', { s: 's' });
    g.T(785, 488, '조각 1 → 2 → 3: 오른쪽부터 fork 쪽으로', { s: 's', b: true, c: 'pen' }); g.T(785, 506, '(나중 조각일수록 fork에 가까움)', { s: 's', c: 'mute' });
    g.T(785, 526, '틈은 DNA ligase가 (primer 교체는 28.3a)', { s: 's', c: 'mute' }); g.N(5, 946, 386);
  }, { hl: [602, 378, 366, 166] });
}, '슬라이드의 Figure 28.9를 방향 그대로(fork가 왼쪽으로 진행) 따라 그렸고, 아래에 Figure 28.10의 ligase 반응을 붙였어요. 28.3a의 fork 그림은 p.8 그림처럼 fork가 오른쪽으로 가요.', {
  src: '슬라이드 10 p.4 · Figure 28.9 · 28.10',
  steps: [
    ['Replication fork', '두 가닥이 갈라지는 곳이 [[replication fork]]예요. 갈라진 두 parental strand가 **모두** template예요. 슬라이드 그림처럼 fork가 왼쪽으로 나아가요.'],
    ['Leading strand: 이어서', '위 가닥은 5′ → 3′ 방향이 곧 fork 쪽이라 한 번에 이어서 만들어요. 이것이 [[leading strand]]예요.'],
    ['Lagging strand: 조각으로', '아래 가닥을 fork 쪽으로 만들려면 3′ → 5′로 가야 해서 안 돼요. 그래서 fork가 열릴 때마다 짧은 [[Okazaki fragment]]를 fork 반대쪽(왼쪽 → 오른쪽)으로 5′ → 3′로 만들어요. 먼저 생긴 조각 1이 오른쪽에 있고, **나중 조각일수록 fork 쪽**에 생겨요. 이 가닥이 [[lagging strand]]예요.'],
    ['DNA ligase가 잇는다', '조각 사이 틈에서 [[DNA ligase]]가 한 조각의 3′-OH와 옆 조각의 5′-phosphoryl을 phosphodiester bond로 이어요. 진핵생물과 archaea는 ATP를 AMP + PPᵢ로, 세균은 NAD⁺를 AMP + NMN으로 쪼개 에너지를 얻어요.'],
    ['정리', '새 가닥은 언제나 5′ → 3′로 자라요. leading은 fork 쪽으로 연속으로 만들고, lagging은 fork 반대쪽으로 조각을 만든 뒤 ligase가 이어요. 각 조각의 RNA primer를 지우는 일(Pol I)은 28.3a에서 다뤄요.'],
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
    g.T(490, 66, '공통 3단계: 끊기 (cleavage) → 그 틈으로 꼬임 풀기 (relaxing) → 다시 잇기 (resealing). 꼬인 목걸이를 끊고, 풀고, 다시 붙이기', { s: 's' }); g.N(1, 40, 20);
  }, { hl: [16, 12, 948, 74], keep: true });
  g.P('M490 98 V540', { c: 's-mute s-dash', dd: false });
  g.S(2, () => {
    g.T(245, 120, 'Type I (Topo I)', { b: true, s: 'l' });
    eight(140, 196); g.T(140, 266, 'supercoiled', { s: 's', c: 'mute' });
    g.A(250, 196, 320, 196); g.C(400, 196, 52, { c: 's-ink f-none' }); g.T(400, 266, 'relaxed', { s: 's', c: 'mute' });
    g.T(60, 302, '끊는 가닥', { a: 's', s: 's', c: 'mute' }); g.L(150, 302, '한 가닥', { a: 's', b: true, alts: ['1', 'one', '한 가닥만', '하나'] });
    g.T(60, 328, '에너지', { a: 's', s: 's', c: 'mute' }); g.L(150, 328, '불필요', { a: 's', b: true, alts: ['필요 없음', '없음', '필요없음'] }); g.T(214, 328, '(relaxation은 favorable)', { a: 's', s: 's', c: 'mute' }); g.N(2, 40, 120);
    /* 한 가닥을 끊어 풀면 고리가 된다. ATP는 들어오지 않는다 */
    g.POP('ex', 140, 196, { at: 0.3, d: 0.3, hold: 0.7, pulse: true }); g.POP('ex', 400, 196, { at: 1.2, d: 0.3, hold: 0.9, pulse: true });
  }, { hl: [24, 100, 456, 240], keep: true });
  g.S(3, () => {
    lab(g, 245, 366, 'Topo I의 메커니즘 (Figure 28.17)', { s: 's' });
    const box = (x, t1, t2, draw) => { g.R(x, 380, 102, 96, { r: 12, c: 's-ink f-paper' }); draw(x); g.T(x + 51, 494, t1, { s: 's', b: true }); if (t2) g.T(x + 51, 512, t2, { s: 's', c: 'mute' }); };
    const two = (x, gap) => { if (gap) { g.P(`M${x + 12} 414 H${x + 44}`, { c: 's-ink' }); g.P(`M${x + 58} 414 H${x + 90}`, { c: 's-ink' }); } else g.P(`M${x + 12} 414 H${x + 90}`, { c: 's-ink' }); g.P(`M${x + 12} 440 H${x + 90}`, { c: 's-ink' }); };
    box(30, 'cavity에 결합', '', (x) => { g.E(x + 51, 427, 40, 30, { c: 's-mute f-lsoft' }); two(x, false); });
    box(140, 'Tyr 723이 공격', '한 가닥 절단', (x) => { two(x, true); g.L(x + 51, 400, 'Tyr 723', { s: 's', b: true, c: 'red', alts: ['tyrosine 723', '723'] }); g.T(x + 51, 460, '5′-OH 생김', { s: 's', c: 'mute' }); });
    box(250, '회전', '남은 가닥 주위로', (x) => { two(x, true); g.SPIN(x + 51, 440, 1.8, () => g.ARC(x + 51, 440, 18, 200, 520, { c: 's-pen', m: 'pen' })); });
    box(360, '다시 연결', 'supercoil이 풀림', (x) => { two(x, false); g.T(x + 51, 400, '✓', { b: true, c: 'ok' }); });
    /* 네 칸을 차례로: 결합 → 끊기 → 회전 → 다시 잇기 */
    [[81, 427, 0.2], [191, 414, 0.8], [301, 440, 1.4], [411, 414, 2.0]].forEach(([x, y, at]) => g.POP('ex', x, y, { at, d: 0.3, hold: 0.5, pulse: true }));
    g.N(3, 470, 366);
  }, { hl: [22, 348, 458, 182], keep: true });
  g.S(4, () => {
    g.T(735, 120, 'Type II (Topo II)', { b: true, s: 'l' });
    g.C(590, 196, 52, { c: 's-ink f-none' }); g.T(590, 266, 'relaxed', { s: 's', c: 'mute' });
    g.A(656, 196, 726, 196); g.L(691, 182, 'ATP', { b: true });
    eight(836, 196); g.T(836, 266, 'supercoiled', { s: 's', c: 'mute' });
    g.T(540, 302, '끊는 가닥', { a: 's', s: 's', c: 'mute' }); g.L(630, 302, '두 가닥', { a: 's', b: true, alts: ['2', 'both', '두 가닥 모두', '둘 다'] });
    g.T(540, 328, '하는 일', { a: 's', s: 's', c: 'mute' }); g.L(630, 328, 'negative supercoil 도입', { a: 's', b: true, alts: ['negative supercoil', 'negative supercoil을 도입', 'negative supercoiling'] });
    g.T(540, 354, '에너지', { a: 's', s: 's', c: 'mute' }); g.T(630, 354, 'ATP 가수분해와 짝지음', { a: 's', s: 's', b: true });
    g.T(735, 392, '꼬인 분자는 torsionally stressed →', { s: 's' }); g.T(735, 412, '3 kb plasmid에 supercoil 하나 더 ≈ 30 kJ/mol', { s: 's', b: true });
    /* ATP가 들어와 ADP로 나가는 동안 negative supercoil이 들어간다 */
    const atp = g.ACT('atp', 691, 238, { hide: true }); atp.go([[691, 209]], { at: 0.3, d: 0.6, in: true }); atp.go([[691, 238]], { at: 1.2, d: 0.6, as: 'adp' });
    g.POP('ex', 836, 196, { at: 1.4, d: 0.3, hold: 0.9, pulse: true });
    g.N(4, 950, 120);
  }, { hl: [500, 100, 460, 324], keep: true });
}, '자연 DNA는 대부분 negatively supercoiled라 복제하려면 꼬임을 풀어야 해요. 왼쪽 아래는 Figure 28.17(Topo I의 4단계)을 간추린 것이에요.', {
  src: '슬라이드 10 p.5–6 · Figure 28.17',
  steps: [
    ['꼬임을 풀어야 복제', '자연 DNA는 대부분 negatively supercoiled라서 복제하려면 꼬임을 없애야 해요. topoisomerase는 **끊기 → 풀기 → 다시 잇기** 세 단계로 일해요(꼬인 목걸이 비유).'],
    ['Type I: 한 가닥, 에너지 불필요', 'Topo I은 **한 가닥**만 끊어 supercoiled DNA를 relax해요. relaxation은 thermodynamically favorable이라 에너지가 필요 없어요.'],
    ['Topo I의 메커니즘', 'DNA가 Topo I의 cavity에 들어가면 [[Tyr 723]]의 OH가 한 가닥 backbone의 phosphoryl을 공격해요. 가닥이 끊기며 free 5′-OH가 생겨요. 끊긴 가닥이 남은 가닥 주위로 **회전**한 뒤 다시 연결되면 supercoil이 풀려요.'],
    ['Type II: 두 가닥, ATP', 'Topo II는 **두 가닥**을 모두 끊고, ATP 가수분해와 짝지어 negative supercoil을 도입해요. 꼬인 분자는 torsionally stressed예요. 그래서 3 kb plasmid에 supercoil 하나를 더 넣는 데 약 30 kJ/mol이 들어요.'],
  ],
});

/* ───────── 28.3a Replication fork (슬라이드 p.7–8 · 보충 p.14) ───────── */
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
  g.T(1080, 574, '새 가닥은 언제나 5′ → 3′ (파란 화살표 끝이 3′), 빨강 = RNA primer', { a: 'e', s: 's', c: 'pen' });
  /* 움직임: 효소는 배우로 남고, 새 가닥은 구슬로 자란다(자라는 쪽이 3′). 정지 그림은 ‘전체’와 ‘빈칸’에서만 */
  const POL3 = { t: '', cls: 'menz', ell: [24, 15] }, POL3L = { t: '', cls: 'menz', ell: [17, 11] }, POL1 = { t: '', cls: 'menz msoft', ell: [19, 12] };
  const DNA = { t: '', cls: 'mbead', r: 4.5 };
  const at = (pq, u, off) => pq(u, off).map((v) => +v.toFixed(1));
  let pB = [];
  g.S(1, () => {
    g.R(920, 240, 72, 60, { r: 14, c: 's-ink f-lsoft' }); lead(g, 956, 240, 956, 214); g.L(956, 204, 'topoisomerase', { s: 's', b: true, alts: ['Topo I', 'Topo II', 'topoisomerase I · II'] }); g.N(1, 1040, 204);
    g.POP('ex', 956, 270, { at: 0.3, d: 0.3, hold: 1.0, pulse: true });
  }, { hl: [880, 180, 200, 130], keep: true });
  g.S(2, () => {
    /* 고리가 돌며 두 가닥을 연다 */
    g.SPIN(F[0] + 4, F[1], 2.4, () => { for (let i = 0; i < 6; i++) { const [x, y] = g.pt(F[0] + 4, F[1], i * 60, 24); g.C(x, y, 8.5, { c: 's-ink f-lime' }); } });
    g.POP('ex', F[0] + 4, F[1], { at: 0.2, d: 0.3, hold: 1.6, pulse: true });
    lead(g, 716, 246, 760, 198); g.L(770, 190, 'helicase', { a: 's', b: true }); g.T(770, 170, 'subunit 6개 고리', { a: 's', s: 's', c: 'mute' }); g.N(2, 880, 160);
  }, { hl: [660, 150, 240, 160], keep: true });
  g.S(3, () => {
    g.CMP(() => [0.955, 0.975, 0.995].forEach((u) => { const [x, y] = bb(u, 0); g.C(x, y, 4.5, { c: 's-ink f-sheet' }); }));
    /* 드러난 가닥에 SSB가 하나씩 내려앉는다 */
    [0.955, 0.975, 0.995].forEach((u, i) => g.ACT({ t: '', cls: 'menz mwhite', r: 4.5 }, ...at(bb, u, 26), { hide: true }).go([at(bb, u, 0)], { at: 0.3 + 0.25 * i, d: 0.6, in: true }));
    const [sx, sy] = bb(0.975, 6); name(sx, sy, 960, 'SSB', ['single-strand binding protein', 'ssDNA binding protein']); g.N(3, 1010, 528);
  }, { hl: [640, 270, 360, 270], keep: true });
  g.S(4, () => {
    g.CMP(() => seg(g, ...TT, 0.04, 0.86, 18, { c: 's-pen', m: 'pen' }));
    const [l0x, l0y] = t(0.04, 18); g.T(l0x - 8, l0y + 4, '5′', { a: 'e', s: 's', b: true, c: 'pen' });
    const [px, py] = t(0.905, 18); g.CMP(() => g.E(px, py, 24, 15, { c: 's-ink f-lime' })); lead(g, px - 4, py - 15, 590, 200); g.L(590, 190, 'Pol III', { s: 's', b: true, alts: ['DNA polymerase III', 'DNA pol III'] });
    /* Pol III가 fork 쪽으로 가며 leading strand를 쉬지 않고 잇는다 */
    const lead4 = beads(g, ...TT, 0.04, 0.86, 18); grow(lead4, 0.3, 2.5 / (lead4.length - 1));
    g.ACT(POL3, ...at(t, 0.085, 18), { hide: true }).go([at(t, 0.905, 18)], { at: 0.3, d: 2.5, lin: true, in: true });
    g.L(300, 196, 'leading strand', { b: true }); g.N(4, 226, 192);
  }, { hl: [30, 50, 680, 200], keep: true });
  g.S(5, () => {
    const frag = (u0, u1) => seg(g, ...BB, u1, u0, -18, { c: 's-pen', m: 'pen' });
    const primer = (u0, u1) => seg(g, ...BB, u0, u1, -18, { c: 's-red prm', dd: false });
    g.CMP(() => { frag(0.04, 0.27); frag(0.30, 0.52); primer(0.52, 0.565); frag(0.605, 0.80); primer(0.80, 0.845); primer(0.885, 0.92); });
    const [f0x, f0y] = bb(0.04, -18); g.T(f0x - 8, f0y + 2, '3′', { a: 'e', s: 's', b: true, c: 'pen' });
    { const [x, y] = bb(0.70, -18); name(x, y + 4, 440, 'Okazaki fragment'); }
    { const [x, y] = bb(0.822, -18); name(x, y + 4, 590, 'RNA primer', ['primer']); }
    { const [x, y] = bb(0.866, -18); g.CMP(() => g.E(x, y, 17, 11, { c: 's-ink f-lime' })); name(x, y + 11, 720, 'Pol III', ['DNA polymerase III', 'DNA pol III']); }
    { const [x, y] = bb(0.94, -12); g.CMP(() => g.R(x - 10, y - 9, 20, 16, { r: 5, c: 's-ink f-lsoft' })); name(x, y + 8, 840, 'primase'); }
    /* 맨 왼쪽 조각은 앞서 끝난 것. primase가 fork를 따라가며 primer를 깔고(자기 자리에서만 RNA 구슬이 생긴다),
       primer마다 Pol III가 와서 fork 반대쪽으로 Okazaki fragment를 만들고, 다음 primer로 건너간다 */
    const rna = { rna: true }, gp = (u0, u1, o) => beads(g, ...BB, u0, u1, -18, o);
    grow(gp(0.27, 0.04), 0.1, 0.02);
    const pm = g.ACT({ t: '', cls: 'menz msoft', box: [20, 16, 5] }, ...at(bb, 0.585, -12), { hide: true }); pm.show({ at: 0.15 });
    pB = gp(0.565, 0.52, rna); grow(pB, 0.32, 0.05);
    const p3 = g.ACT(POL3L, ...at(bb, 0.52, -18), { hide: true });
    p3.go([at(bb, 0.30, -18)], { at: 0.5, d: 0.6, lin: true, in: true }); { const b = gp(0.50, 0.30); grow(b, 0.555, 0.6 / b.length); }
    pm.go([at(bb, 0.865, -12)], { at: 0.62, d: 0.45 }); grow(gp(0.845, 0.80, rna), 1.12, 0.05);
    p3.go([at(bb, 0.55, -70), at(bb, 0.80, -18)], { at: 1.15, d: 0.5, curve: true });
    p3.go([at(bb, 0.605, -18)], { at: 1.7, d: 0.55, lin: true }); { const b = gp(0.78, 0.605); grow(b, 1.755, 0.55 / b.length); }
    pm.go([at(bb, 0.94, -12)], { at: 1.4, d: 0.45 });
    grow(gp(0.92, 0.885, rna), 2.45, 0.08);
    p3.go([at(bb, 0.76, -70), at(bb, 0.866, -18)], { at: 2.75, d: 0.6, curve: true });
    g.L(140, 404, 'lagging strand', { b: true }); g.N(5, 62, 400);
  }, { hl: [30, 270, 880, 280], keep: true });
  g.S(6, () => {
    { const [x, y] = bb(0.285, -18); g.CMP(() => g.C(x, y, 7, { c: 's-ink f-lime' })); name(x, y + 8, 150, 'DNA ligase', ['ligase']);
      g.ACT({ t: '', cls: 'menz', r: 7 }, +x.toFixed(1), +y.toFixed(1), { hide: true }).show({ at: 0.2 }); g.POP('ex', x, y, { at: 0.45, d: 0.3, hold: 0.7, pulse: true }); }
    { const [x, y] = bb(0.585, -18); g.CMP(() => g.E(x, y, 19, 12, { c: 's-ink f-lsoft' })); name(x, y + 12, 300, 'Pol I', ['DNA polymerase I', 'DNA pol I']);
      g.ACT(POL1, +x.toFixed(1), +y.toFixed(1), { hide: true }).show({ at: 1.0 });
      /* dNTP가 들어와 gap을 채우고, primer의 RNA는 떨려 나간다 */
      g.GO(DNA, [at(bb, 0.64, -64), [x, y]], { at: 1.3, d: 0.6, n: 2, gap: 0.3, hold: 0 });
      g.GO({ t: '', cls: 'mbead mbr', r: 4.5 }, [at(bb, 0.565, -18), at(bb, 0.52, -62)], { at: 2.0, d: 0.7, pre: 0, hold: 0.1 }); pB[0].as(DNA, { at: 2.0 }); }
    g.N(6, 60, 528);
  }, { hl: [30, 330, 420, 220], keep: true });
}, '슬라이드 p.7–8의 그림을 따라 그렸어요. lagging strand 쪽 순서(primase → Pol III → Pol I → DNA ligase)는 11/30 수업에서 마무리했어요.', {
  src: '슬라이드 10 p.7–8',
  steps: [
    ['Topoisomerase: 앞쪽 꼬임 풀기', 'fork 앞쪽에서 [[topoisomerase]](Topo I, II)가 supercoil을 없애요.'],
    ['Helicase: 두 가닥을 연다', '[[helicase]](subunit 6개 고리)가 dsDNA를 ssDNA로 풀어 replication fork를 만들어요.'],
    ['SSB: 드러난 가닥 지키기', '[[SSB]](single-strand binding protein)가 드러난 single strand, 특히 lagging strand 쪽에 붙어 nuclease로부터 보호해요. polymerase가 오면 떨어져요.'],
    ['Leading strand: Pol III가 이어서', '[[Pol III]]가 leading strand를 5′ → 3′로 fork를 따라 연속 합성해요.'],
    ['Lagging strand: primer → Okazaki fragment', '[[primase]]가 RNA primer를 깔면 Pol III가 거기서 [[Okazaki fragment]]를 fork 반대쪽으로 만들어요.'],
    ['Pol I과 DNA ligase: 마무리', '[[Pol I]]이 RNA primer를 지우고 그 자리를 DNA로 채워요. 하지만 마지막 결합은 만들지 못해요. 남은 nick을 [[DNA ligase]]가 이어요. Pol II는 repair를 맡아요.'],
  ],
});

/* ───────────── 11/30 수업: 분자생물학 보충 p.11–21, color 슬라이드 ───────────── */
const arcD = (g, cx, cy, r, a0, a1) => { const [x0, y0] = g.pt(cx, cy, a0, r), [x1, y1] = g.pt(cx, cy, a1, r); const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 1 : 0; return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${large} ${sweep} ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
const ring = (g, cx, cy, r, c = 's-ink') => g.C(cx, cy, r, { c: c + ' f-none' });

/* ───────── 28.1d Theta vs rolling circle (보충 p.12–13) ─────────
   2026-12-07 사용자: ‘Theta replication vs rolling circle replication 여기 연속적인 애니메이션으로 보여줘. 나 이해가 안됨’.
   손으로 그린 θ(‘이거 참고’): 원래 원은 두 줄, bubble은 위, fork 둘에 동그라미. 원을 따라가는 위 딸은 왼쪽 fork(3′)부터 가운데(5′)까지 실선,
   가운데부터 오른쪽 fork까지 점선. 안쪽으로 처지는 bar 딸은 가운데(5′)부터 오른쪽 fork(3′)까지 실선, 왼쪽 fork부터 가운데까지 점선.
   ‘RCR도 마찬가지로 수정해줘’(슬라이드에 빨강 옛 (+), 파랑 새 (+), 회색 (−)): fork를 맨 아래에 두고 원이 시계 반대 방향으로 돈다.
   단계별로 움직일 때는 장면 하나에서 이어서 본다(g.LIVE). 1–2단계는 theta, 3–4단계는 rolling circle, 5단계는 정리와 표.
   가닥은 g.MP로 그린다. 원호를 3차 곡선 몇 개로 그려서 단계 안에서 숫자의 개수가 늘 같다.
   ‘전체’와 ‘빈칸’은 같은 도형 함수로 그린 정지 그림(CMP)이다. */
const PI = Math.PI;
const XY = (p) => `${(+p[0]).toFixed(1)} ${(+p[1]).toFixed(1)}`;
const cpt = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const mix = (a, b, u) => a + (b - a) * u;
const mix2 = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
const c01 = (u) => Math.max(0, Math.min(1, u));
const sm = (u) => { u = c01(u); return u * u * (3 - 2 * u); };
const DEG = PI / 180;
/* 원호 a0 → a1(라디안)을 k개의 3차 곡선으로. 'C…'만 돌려준다 */
const arcC = (c, r, a0, a1, k) => {
  let d = '';
  const da = (a1 - a0) / k, kk = (4 / 3) * Math.tan(da / 4) * r;
  for (let i = 0; i < k; i++) {
    const b0 = a0 + da * i, b1 = b0 + da, p0 = cpt(c, r, b0), p1 = cpt(c, r, b1);
    d += `C${XY([p0[0] - Math.sin(b0) * kk, p0[1] + Math.cos(b0) * kk])} ${XY([p1[0] + Math.sin(b1) * kk, p1[1] - Math.cos(b1) * kk])} ${XY(p1)}`;
  }
  return d;
};
const lineC = (p, q) => `C${XY(mix2(p, q, 1 / 3))} ${XY(mix2(p, q, 2 / 3))} ${XY(q)}`;
/* 매개변수 곡선 P(u)의 u0 → u1을 k개의 3차 곡선으로(Hermite) */
const curveC = (P, u0, u1, k) => {
  let d = '';
  const e = 1e-4 * (Math.abs(u1 - u0) || 1);
  const D = (u) => { const a = P(u - e), b = P(u + e); return [(b[0] - a[0]) / (2 * e), (b[1] - a[1]) / (2 * e)]; };
  for (let i = 0; i < k; i++) {
    const v0 = u0 + ((u1 - u0) * i) / k, v1 = u0 + ((u1 - u0) * (i + 1)) / k, hh = (v1 - v0) / 3;
    const p0 = P(v0), p1 = P(v1), d0 = D(v0), d1 = D(v1);
    d += `C${XY([p0[0] + d0[0] * hh, p0[1] + d0[1] * hh])} ${XY([p1[0] - d1[0] * hh, p1[1] - d1[1] * hh])} ${XY(p1)}`;
  }
  return d;
};
/* MP의 칸: 움직이는 구간 [t0, t1, 초당 칸]마다 고르게, 나머지는 0과 T만. v = t/T */
const tsOf = (T, spans) => {
  const s = new Set([0, T]);
  for (const [a, b, n] of spans) { const m = Math.max(1, Math.ceil((b - a) * n)); for (let i = 0; i <= m; i++) s.add(+(a + ((b - a) * i) / m).toFixed(4)); }
  return [...s].filter((t) => t >= 0 && t <= T).sort((x, y) => x - y).map((t) => t / T);
};

/* theta의 bar: 두 fork(FL, FR, 같은 높이)와 가운데 Pm(x는 가운데, 높이 yPm)을 지나는 원호. t = 0이 FL, 1이 FR.
   N은 bubble 쪽(위 딸 쪽)을 향하는 단위 법선, arc(t0, t1, off, k)는 N으로 off만큼 옮긴 호 */
const barOf = (FL, FR, yPm) => {
  const c2 = (FR[0] - FL[0]) / 2, s = yPm - FL[1], xm = (FL[0] + FR[0]) / 2;
  if (Math.abs(s) < 1e-6) {
    const P = (t) => [FL[0] + 2 * c2 * t, FL[1]];
    return { L: 2 * c2, P, N: () => [0, -1], arc: (t0, t1, off, k) => { let d = ''; for (let i = 0; i < k; i++) { const a = P(t0 + ((t1 - t0) * i) / k), b = P(t0 + ((t1 - t0) * (i + 1)) / k); d += lineC([a[0], a[1] - off], [b[0], b[1] - off]); } return d; } };
  }
  const r = (c2 * c2 + s * s) / (2 * s), th = 4 * Math.atan2(s, c2), O = [xm, yPm - r], ar = Math.abs(r), base = r > 0 ? PI / 2 : -PI / 2, sg = Math.sign(th);
  const ang = (t) => base + th / 2 - th * t;
  return { L: Math.abs(th) * ar, P: (t) => cpt(O, ar, ang(t)), N: (t) => [-sg * Math.cos(ang(t)), -sg * Math.sin(ang(t))], arc: (t0, t1, off, k) => arcC(O, ar - sg * off, ang(t0), ang(t1), k) };
};
/* 다 만든 뒤의 bar 딸: 원 c, 반지름 r. h = 180°의 bar와 같은 매개변수(아래 → 왼쪽 → 위 → 오른쪽 → 아래) */
const loopOf = (c, r) => {
  const ang = (t) => -1.5 * PI + 2 * PI * t;
  return { L: 2 * PI * r, P: (t) => cpt(c, r, ang(t)), N: (t) => [Math.cos(ang(t)), Math.sin(ang(t))], arc: (t0, t1, off, k) => arcC(c, r + off, ang(t0), ang(t1), k) };
};
/* theta 한 순간의 가닥. q = { c, R, w, h(라디안) }: 원 c(반지름 R은 두 가닥의 가운데, 간격 2w), fork는 맨 위에서 반각 h만큼 양쪽.
   bar는 h ≤ 90°이면 가운데가 R cos²h만큼 위에서 처지고, 그 뒤로는 원의 가운데를 지난다. 다 만든 뒤 나뉘는 중이면 q = { w, c1, R1, c2, R2 }.
   새 가닥은 fork 앞에서 가운데 선으로 모여(lam = 1) 두 딸의 새 가닥끼리 엇갈리지 않는다. 끝은 fork에서 ge만큼 떨어져 화살촉이 보인다.
   O, I: 원래 가닥(바깥, 안쪽에서 bar로). l1, g1: 위 딸의 새 가닥(왼쪽 fork로 leading, 오른쪽 fork로 lagging). l2, g2: bar 딸(오른쪽으로 leading, 왼쪽으로 lagging).
   n1, n2: 이은 뒤의 새 가닥(원) */
const thetaAt = (q) => {
  const w = q.w, ge = q.ge ?? 12, xa = 3, lam = q.lam ?? 1;
  let cA, RA, aL, aR, B, Cc;
  if (q.c1) { cA = q.c1; RA = q.R1; aL = -1.5 * PI; aR = 0.5 * PI; B = loopOf(q.c2, q.R2); Cc = [q.c2, q.R2 - w, 0.5 * PI, 0.5 * PI]; }
  else {
    cA = q.c; RA = q.R; aL = -PI / 2 - q.h; aR = -PI / 2 + q.h;
    B = barOf(cpt(cA, RA, aL), cpt(cA, RA, aR), q.h <= PI / 2 ? cA[1] - RA * Math.cos(q.h) ** 2 : cA[1]);
    Cc = [cA, RA - w, aR, aL + 2 * PI];
  }
  const x0A = RA * (q.c1 ? PI : q.h), x0B = B.L / 2;
  /* fork에서 위 딸과 bar가 벌어지는 각. 좁을수록 새 가닥이 길게 모인다 */
  const tA = [-Math.sin(aL), Math.cos(aL)], p0 = B.P(0), p1 = B.P(1e-4), lb = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const beta = lb > 1e-9 ? Math.acos(Math.max(-1, Math.min(1, (tA[0] * (p1[0] - p0[0]) + tA[1] * (p1[1] - p0[1])) / lb))) : PI / 2;
  const xb = Math.max(xa + 8, Math.min(90, (1.3 * w) / Math.max(1e-3, Math.sin(beta / 2))));
  const tap = (x) => 1 - lam * (1 - sm((x - xa) / (xb - xa)));
  const onA = (aF, dir) => (x) => cpt(cA, RA - w * tap(x), aF + (dir * x) / RA);
  const onB = (toR) => (x) => { const t = tB(toR)(x), p = B.P(t), n = B.N(t), d = w * tap(x); return [p[0] + n[0] * d, p[1] + n[1] * d]; };
  /* 새 가닥 하나: origin 쪽(x0)부터 fork 앞 ge까지. 모이기 전은 정확한 원호 2칸, 모이는 끝은 2칸 */
  const zero = (p) => lineC(p, p) + lineC(p, p);
  const piece = (P, arc, x0) => { x0 = Math.max(x0, ge); const xs = Math.max(ge, Math.min(x0, xb)), p0 = P(x0); return `M${XY(p0)}` + (x0 > xb ? arc(x0, xs) : zero(p0)) + curveC(P, xs, ge, 2); };
  const tB = (toR) => (x) => (B.L > 1e-9 ? (toR ? 1 - x / B.L : x / B.L) : 0.5);
  const arcA = (aF, dir) => (x0, x1) => arcC(cA, RA - w, aF + (dir * x0) / RA, aF + (dir * x1) / RA, 2);
  const arcB = (toR) => (x0, x1) => B.arc(tB(toR)(x0), tB(toR)(x1), w, 2);
  const side = (t, off) => { const p = B.P(t), n = B.N(t); return [p[0] + n[0] * off, p[1] + n[1] * off]; };
  const C0 = cpt(Cc[0], Cc[1], Cc[2]), C1 = cpt(Cc[0], Cc[1], Cc[3]);
  return {
    O: `M${XY(cpt(cA, RA + w, -PI / 2))}` + arcC(cA, RA + w, -PI / 2, 1.5 * PI, 3),
    I: `M${XY(side(0, -w))}` + B.arc(0, 1, -w, 3) + lineC(side(1, -w), C0) + arcC(Cc[0], Cc[1], Cc[2], Cc[3], 3) + lineC(C1, side(0, -w)),
    l1: piece(onA(aL, 1), arcA(aL, 1), x0A), g1: piece(onA(aR, -1), arcA(aR, -1), x0A), l2: piece(onB(true), arcB(true), x0B), g2: piece(onB(false), arcB(false), x0B),
    n1: `M${XY(cpt(cA, RA - w, -PI / 2))}` + arcC(cA, RA - w, -PI / 2, 1.5 * PI, 3),
    n2: `M${XY(side(0, w))}` + B.arc(0, 1, w, 3),
    FL: cpt(cA, RA, aL), FR: cpt(cA, RA, aR), mid: B.P(0.5),
  };
};

/* rolling circle: 원 c, 반지름 r(두 가닥의 가운데), 간격 2w. fork는 맨 아래, 원이 시계 반대 방향으로 phi만큼 돈다.
   (+) strand는 바깥(r + w), (−) strand는 안(r − w). 밀려난 옛 (+)는 아래(G)에서 오른쪽으로 꼬리가 된다.
   꼬리는 G에서 오른쪽으로 나가 아래로 조금 휘었다가(r1, r2, al) 곧게 간다. 꼬리의 길이 = 굴러간 바깥 원의 길이 */
const rcOf = (c, r, w, sc = 1) => {
  const ro = r + w, G = [c[0], c[1] + ro], r1 = 30 * sc, r2 = 60 * sc, al = 35 * DEG, s1 = r1 * al, s2 = s1 + r2 * al;
  const c1 = [G[0], G[1] + r1], P1 = cpt(c1, r1, -PI / 2 + al), c2 = [P1[0] + r2 * Math.sin(al), P1[1] - r2 * Math.cos(al)], P2 = [c2[0], c2[1] + r2];
  const tail = (s) => (s <= s1 ? cpt(c1, r1, -PI / 2 + s / r1) : s <= s2 ? cpt(c2, r2, PI / 2 + al - (s - s1) / r2) : [P2[0] + s - s2, P2[1]]);
  return { c, r, w, ro, G, r1, r2, al, s1, s2, c1, c2, P2, tail, F: cpt(c, r, PI / 2) };
};
/* 옛 (+): 꼬리 끝(5′)에서 G까지, 그리고 원을 따라 시계 방향으로 3′ 끝까지. 명령은 늘 M + C 7개 */
const rcRed = (q, phi) => {
  const L = q.ro * phi, tip = q.tail(L);
  return `M${XY(tip)}` + lineC(tip, L > q.s2 ? q.P2 : tip)
    + (L > q.s1 ? arcC(q.c2, q.r2, PI / 2 + q.al - (Math.min(L, q.s2) - q.s1) / q.r2, PI / 2 + q.al, 1) : lineC(tip, tip))
    + arcC(q.c1, q.r1, -PI / 2 + Math.min(L, q.s1) / q.r1, -PI / 2, 1)
    + arcC(q.c, q.ro, PI / 2, 2.5 * PI - phi, 4);
};
/* 새 (+): 옛 (+)의 3′ 끝에 이어 붙어 원과 같이 돈 만큼. 자라는 3′ 끝은 fork 앞 ge에서 멈춘다 */
const rcBlue = (q, phi, ge = 12) => { const ae = PI / 2 - ge / q.ro, as = Math.min(ae, PI / 2 - phi); return `M${XY(cpt(q.c, q.ro, as))}` + arcC(q.c, q.ro, as, ae, 4); };
const rcRing = (c, r) => `M${XY(cpt(c, r, PI / 2))}` + arcC(c, r, PI / 2, 2.5 * PI, 4);
/* 잘라 낸 옛 (+)를 말아 원으로: e = 0이면 꼬리(한 바퀴 길이), 1이면 가운데가 cc인 반지름 ro의 원. 양 끝(5′, 3′)이 맨 위에서 만난다.
   앞의 30%는 꼬리를 곧게 펴며 오른쪽으로 밀어 왼쪽 원에서 떼고, 뒤의 70%에 만다.
   곡선을 나누는 자리도 꼬리의 나눔(곧은 데, 휜 데 둘, 원 넷)에서 고른 나눔으로 바꿔 명령 수가 rcRed와 같다 */
const rcCurl = (q, cc, e) => {
  const L = q.ro * 2 * PI, e1 = sm(e / 0.3), e2 = sm((e - 0.3) / 0.7), kap = (2 * PI * e2) / L;
  const M0 = q.tail(L / 2), Ms = [M0[0] + 130 * e1, M0[1]], M = mix2(Ms, [cc[0], cc[1] + q.ro], e2), bl = sm(e1 / 0.6), lay = sm((e1 - 0.6) / 0.4);
  const P = (s) => { const t = q.tail(Math.max(0, Math.min(L, s))), sg = s - L / 2, a = kap * sg; const p = kap < 1e-9 ? [M[0] + sg, M[1]] : [M[0] + Math.sin(a) / kap, M[1] - (1 - Math.cos(a)) / kap]; return mix2([t[0] + 130 * e1, t[1]], p, bl); };
  const B0 = [L, q.s2, q.s1, 0, 0, 0, 0, 0], Bs = B0.map((b, i) => mix(b, (L * (7 - i)) / 7, lay));
  let d = `M${XY(P(L))}`;
  for (let i = 0; i < 7; i++) d += curveC(P, Bs[i], Bs[i + 1], 1);
  return d;
};

const TOKF = { t: '', cls: 'menz', r: 9 };
def('thetarcr', 'Theta replication vs rolling circle replication', 1000, 620, (g) => {
  /* ───── 정지 그림: 단계마다 하나씩. 5단계의 장면에서도 같은 함수로 그린다(빈칸이 아닌 T) ───── */
  const strands = (p) => {
    g.P(p.O, { c: 's-ink' }); g.P(p.I, { c: 's-ink' });
    g.P(p.l1, { c: 's-pen', m: 'pen' }); g.P(p.g1, { c: 's-pen s-dash', dd: false });
    g.P(p.l2, { c: 's-pen', m: 'pen' }); g.P(p.g2, { c: 's-pen s-dash', dd: false });
  };
  const fdot = (p, r = 6) => g.C(+p[0].toFixed(1), +p[1].toFixed(1), r, { c: 's-ink f-lime', dd: false });
  const pic = (k, Lf) => {
    if (k === 1) {
      g.P('M500 64 V330', { c: 's-mute s-dash', dd: false });
      lab(g, 250, 52, 'theta replication');
      const c = [95, 178], p = thetaAt({ c, R: 44, w: 4, h: 44 * DEG, ge: 7 });
      strands(p); fdot(p.FL); fdot(p.FR);
      g.P(`M${c[0]} ${c[1] - 50}V${c[1] - 60}`, { c: 's-ink' }); g.T(c[0], c[1] - 66, 'origin', { s: 's', b: true });
      Lf(c[0], c[1] + 74, 'replication bubble', { s: 's', b: true, alts: ['bubble'] });
      g.T(c[0], c[1] + 92, 'fork 2개가 양쪽으로', { s: 's', c: 'mute' });
    } else if (k === 2) {
      g.A(146, 178, 190, 178);
      const c = [262, 178], p = thetaAt({ c, R: 62, w: 4, h: 78 * DEG, ge: 9 });
      strands(p); fdot(p.FL); fdot(p.FR);
      /* 손그림처럼 실선(leading)의 두 끝에 5′, 3′ */
      g.T(c[0], c[1] - 40, '5′', { s: 's', b: true, c: 'pen' }); g.T(c[0] - 28, c[1] - 20, '3′', { s: 's', b: true, c: 'pen' });
      g.T(c[0], c[1] - 18, '5′', { s: 's', b: true, c: 'pen' }); g.T(c[0] + 36, c[1] - 26, '3′', { s: 's', b: true, c: 'pen' });
      g.T(c[0], c[1] - 76, 'θ 모양', { s: 's', b: true });
      Lf(c[0], c[1] + 84, 'bidirectional', { s: 's', b: true, c: 'ok', alts: ['양방향'] });
      g.T(c[0], c[1] + 102, '실선 leading, 점선 lagging', { s: 's', c: 'mute' });
      g.A(338, 178, 378, 178);
      const d = thetaAt({ w: 4, c1: [424, 122], R1: 30, c2: [424, 232], R2: 30, lam: 0 });
      g.P(d.O, { c: 's-ink' }); g.P(d.n1, { c: 's-pen' }); g.P(d.n2, { c: 's-pen' }); g.P(d.I, { c: 's-ink' });
      g.T(424, 286, '같은 DNA 2개', { s: 's', b: true });
      g.T(334, 320, 'ColE1 plasmid는 theta인데 한 방향', { s: 's', c: 'mute' });
    } else if (k === 3) {
      lab(g, 750, 52, 'rolling circle replication (RCR)');
      const a = rcOf([572, 168], 38, 4, 0.6);
      g.P(rcRed(a, 0), { c: 's-red' }); g.C(572, 168, 34, { c: 's-gray f-none' });
      g.P(`M${a.G[0] - 4} ${a.G[1] - 7}L${a.G[0] + 4} ${a.G[1] + 7}`, { c: 's-red', dd: false });
      g.T(a.G[0] + 8, a.G[1] + 15, '3′', { a: 's', s: 's', b: true }); g.T(a.G[0] - 8, a.G[1] + 15, '5′', { a: 'e', s: 's', b: true });
      g.T(608, 128, '(+)', { a: 's', s: 's', b: true, c: 'red' }); g.T(572, 172, '(−)', { s: 's', b: true, c: 'mute' });
      Lf(572, 250, 'nick', { s: 's', b: true, c: 'red' });
      g.A(622, 168, 650, 168);
      const b = rcOf([706, 156], 38, 4, 0.6), phi = 165 * DEG;
      g.P(rcRed(b, phi), { c: 's-red' }); g.P(rcBlue(b, phi, 9), { c: 's-pen', m: 'pen' }); g.C(706, 156, 34, { c: 's-gray f-none' }); fdot(b.F);
      g.T(706, 160, '(−)', { s: 's', b: true, c: 'mute' });
      const tip = b.tail(b.ro * phi); g.T(tip[0] - 2, tip[1] + 16, '5′', { a: 'e', s: 's', b: true });
      g.T(756, 192, '밀려난 옛 (+)', { a: 's', s: 's', c: 'red' });
      Lf(724, 240, '3′ 끝에서 새 (+) strand', { s: 's', b: true, c: 'pen', alts: ['3′ 끝', '새 (+) strand', '(+) strand'] });
      g.T(724, 258, '(−) strand가 template, 원이 구름', { s: 's', c: 'mute' });
    } else if (k === 4) {
      g.A(842, 176, 866, 176);
      const c2 = [906, 120], c1 = [906, 228];
      g.P(rcRing(c2, 32), { c: 's-red' }); g.P(rcRing(c2, 24), { c: 's-pen' });
      g.P(rcRing(c1, 32), { c: 's-pen' }); g.P(rcRing(c1, 24), { c: 's-gray' });
      Lf(906, 286, 'DNA 2 copy', { s: 's', b: true, alts: ['2 copy', '2개', 'DNA 2개'] });
      g.T(906, 304, 'nuclease가 잘라 원으로', { s: 's', c: 'mute' });
    }
  };
  const NB = [[1, 30, 52], [2, 470, 52], [3, 530, 92], [4, 978, 168]];
  const HL = [[20, 70, 152, 230], [178, 70, 312, 262], [512, 70, 318, 206], [834, 70, 152, 252]];
  for (let k = 1; k <= 4; k++) g.S(k, () => g.CMP(() => { pic(k, (...a) => g.L(...a)); g.N(...NB[k - 1]); }), { hl: HL[k - 1], hlLive: null, keep: true });

  /* ───── 장면 1: theta (1–2단계) ───── */
  const TC = [330, 322], TR = 140, TW = 5, H1 = 32 * DEG;
  const tokG = (f, o) => g.MG(f, () => g.C(0, 0, 9, { c: 's-ink f-lime', dd: false }), o);
  const swatch = (y, cls, m) => g.P(`M600 ${y}H640`, { c: cls, dd: false, ...(m ? { m } : {}) });
  g.S(1, () => g.LIVE(() => {
    lab(g, 40, 58, 'theta replication', { a: 's', s: 'l' });
    g.P('M600 118H640M600 128H640', { c: 's-ink', dd: false }); g.T(652, 127, '원래 가닥 2개', { a: 's', s: 's' });
    swatch(160, 's-pen', 'pen'); g.T(652, 164, '새 가닥, leading strand', { a: 's', s: 's' });
    swatch(196, 's-pen s-dash'); g.T(652, 200, '새 가닥, lagging strand (Okazaki fragment)', { a: 's', s: 's' });
    g.C(620, 232, 9, { c: 's-ink f-lime', dd: false }); g.T(652, 236, 'replication fork', { a: 's', s: 's' });
    g.T(600, 270, '화살촉 = 새 가닥의 3′ 끝, 자라는 쪽', { a: 's', s: 's', c: 'mute' });
  }), { keep: true, until: 2, hlLive: null });
  /* 1단계: origin에서 두 가닥이 벌어져 bubble. fork 둘이 양쪽으로 가고, 벌어진 두 가닥에서 새 가닥이 자란다 */
  {
    const T = 2.6, ts = tsOf(T, [[0.3, 2.1, 12]]);
    const st = (v) => thetaAt({ c: TC, R: TR, w: TW, h: H1 * sm((v * T - 0.3) / 1.8) });
    const hOf = (v) => (H1 * sm((v * T - 0.3) / 1.8)) / DEG;
    const o = { at: 0, d: T, lin: true, ts };
    const on = { ...o, op: (v) => c01((hOf(v) - 20) / 6) };
    g.S(1, () => g.LIVE(() => {
      g.P(thetaAt({ c: TC, R: TR, w: TW, h: 0 }).O, { c: 's-ink' });
      g.MP((v) => st(v).I, { ...o, c: 's-ink' });
      g.MP((v) => st(v).l1, { ...on, c: 's-pen', m: 'pen' }); g.MP((v) => st(v).g1, { ...on, c: 's-pen s-dash' });
      g.MP((v) => st(v).l2, { ...on, c: 's-pen', m: 'pen' }); g.MP((v) => st(v).g2, { ...on, c: 's-pen s-dash' });
      const top = cpt(TC, TR + TW, -PI / 2);
      g.P(`M${top[0]} ${top[1] - 4}V${top[1] - 16}`, { c: 's-ink' }); g.T(top[0], top[1] - 22, 'origin', { s: 's', b: true });
      const tk = { ...o, op: (v) => c01((v * T - 0.3) / 0.2) };
      tokG((v) => st(v).FL, tk); tokG((v) => st(v).FR, tk);
      g.MG(() => [418, 190], () => g.T(0, 0, 'replication bubble', { a: 's', s: 's', b: true }), { ...o, ts: tsOf(T, [[1.8, 2.2, 10]]), op: (v) => c01((v * T - 1.8) / 0.4) });
      g.MG(() => [600, 318], () => { g.T(0, 0, 'origin에서 두 가닥이 벌어져 bubble', { a: 's', s: 's', b: true }); g.T(0, 20, 'bubble의 양쪽 끝이 fork 2개', { a: 's', s: 's', c: 'mute' }); }, { ...o, ts: tsOf(T, [[1.0, 1.4, 10]]), op: (v) => c01((v * T - 1.0) / 0.4) });
    }), { hlLive: null });
  }
  /* 2단계: fork 둘이 반대 방향으로 원을 돌아 맨 아래에서 만난다(θ) → 두 딸이 나뉜다 → 점선(Okazaki fragment)을 이어 같은 DNA 2개 */
  {
    const T = 6.2, TF = 3.4, TS0 = 3.75, TS = 1.25, TL = 5.15;
    const easeF = (u) => { u = c01(u); const a = 0.3; return u < a ? (u * u) / (2 * a * (1 - a / 2)) : (u - a / 2) / (1 - a / 2); };
    const D1 = [330, 205], D2 = [330, 440], RF = 88;
    const st = (v) => {
      const t = v * T;
      if (t <= TF) return thetaAt({ c: TC, R: TR, w: TW, h: H1 + (PI - H1) * easeF(t / TF) });
      const p = sm((t - TS0) / TS);
      return thetaAt({ w: TW, c1: mix2(TC, D1, p), R1: mix(TR, RF, p), c2: mix2([TC[0], TC[1] + TR / 2], D2, p), R2: mix(TR / 2, RF, p), lam: 1 - p });
    };
    const move = [[0, TF, 12], [TS0, TS0 + TS, 12]];
    const o = { at: 0, d: T, lin: true, ts: tsOf(T, [...move, [TL, TL + 0.35, 10]]) };
    const fadeOut = (v) => 1 - c01((v * T - TL) / 0.35), fadeIn = (v) => c01((v * T - TL) / 0.35);
    const hOf = (v) => (v * T <= TF ? (H1 + (PI - H1) * easeF((v * T) / TF)) / DEG : 180);
    g.S(2, () => g.LIVE(() => {
      g.MP((v) => st(v).O, { ...o, ts: tsOf(T, [[TS0, TS0 + TS, 12]]), c: 's-ink' });
      g.MP((v) => st(v).I, { ...o, c: 's-ink' });
      g.MP((v) => st(v).l1, { ...o, op: fadeOut, c: 's-pen', m: 'pen' }); g.MP((v) => st(v).g1, { ...o, op: fadeOut, c: 's-pen s-dash' });
      g.MP((v) => st(v).l2, { ...o, op: fadeOut, c: 's-pen', m: 'pen' }); g.MP((v) => st(v).g2, { ...o, op: fadeOut, c: 's-pen s-dash' });
      const end = st(1);
      g.MP(() => end.n1, { ...o, ts: [0, TL / T, (TL + 0.35) / T, 1], op: fadeIn, c: 's-pen' });
      g.MP(() => end.n2, { ...o, ts: [0, TL / T, (TL + 0.35) / T, 1], op: fadeIn, c: 's-pen' });
      /* fork: 원을 따라 반대 방향으로. 만나면 사라진다 */
      const tk = { ...o, ts: tsOf(T, [[0, TF + 0.25, 12]]), op: (v) => 1 - c01((v * T - TF) / 0.2) };
      tokG((v) => st(Math.min(v, TF / T)).FL, tk); tokG((v) => st(Math.min(v, TF / T)).FR, tk);
      /* fork 앞의 화살표: 두 fork가 가는 방향 */
      const arrow = (sgn) => (v) => { const h = hOf(Math.min(v, TF / T)) * DEG, a0 = -PI / 2 + sgn * (h + 0.07), a1 = a0 + sgn * 0.42; return `M${XY(cpt(TC, TR + 24, a0))}` + arcC(TC, TR + 24, a0, a1, 1); };
      const ao = { ...o, ts: tsOf(T, [[0, TF, 12]]), op: (v) => c01((v * T) / 0.3) * (1 - c01((v * T - (TF - 0.9)) / 0.4)), c: 's-ok', m: 'ok' };
      g.MP(arrow(-1), ao); g.MP(arrow(1), ao);
      const top = cpt(TC, TR + TW, -PI / 2);
      g.MG(() => [top[0], top[1] - 22], () => { g.P('M0 18V6', { c: 's-ink' }); g.T(0, 0, 'origin', { s: 's', b: true }); }, { ...o, ts: [0, 0.4 / T, 0.8 / T, 1], op: (v) => 1 - c01((v * T - 0.4) / 0.4) });
      g.MG(() => [418, 190], () => g.T(0, 0, 'replication bubble', { a: 's', s: 's', b: true }), { ...o, ts: [0, 0.4 / T, 1], op: (v) => 1 - c01(v * T / 0.4) });
      g.MG(() => [330, 268], () => g.T(0, 0, 'θ 모양', { b: true }), { ...o, ts: [0, 1.4 / T, 1.9 / T, TF / T, (TF + 0.3) / T, 1], op: (v) => c01((v * T - 1.4) / 0.5) * (1 - c01((v * T - TF) / 0.3)) });
      g.MG(() => [600, 318], () => { g.T(0, 0, '두 fork가 반대 방향으로: bidirectional', { a: 's', s: 's', b: true, c: 'ok' }); g.T(0, 20, 'fork마다 leading 1개, lagging 1개', { a: 's', s: 's', c: 'mute' }); g.T(0, 40, '그래서 Okazaki fragment 부분이 2곳', { a: 's', s: 's', c: 'mute' }); }, { ...o, ts: [0, 0.2 / T, 0.6 / T, 1], op: (v) => c01((v * T - 0.2) / 0.4) });
      g.MG(() => [600, 400], () => { g.T(0, 0, '두 fork가 만나면 같은 DNA 2개', { a: 's', s: 's', b: true }); g.T(0, 20, '하나마다 옛 가닥 1개와 새 가닥 1개', { a: 's', s: 's', c: 'mute' }); }, { ...o, ts: [0, TS0 / T, (TS0 + 0.4) / T, 1], op: (v) => c01((v * T - TS0) / 0.4) });
      g.MG(() => [600, 462], () => g.T(0, 0, 'ColE1 plasmid는 theta인데 한 방향 (unidirectional)', { a: 's', s: 's', c: 'mute' }), { ...o, ts: [0, (TL + 0.3) / T, (TL + 0.7) / T, 1], op: (v) => c01((v * T - TL - 0.3) / 0.4) });
      g.MG(() => [440, 326], () => g.T(0, 0, '같은 DNA 2개', { a: 's', b: true }), { ...o, ts: [0, (TL + 0.3) / T, (TL + 0.7) / T, 1], op: (v) => c01((v * T - TL - 0.3) / 0.4) });
    }), { hlLive: null });
    g.S(2, () => {
      g.POP('ex', TC[0], TC[1] + TR, { at: TF, d: 0.3, hold: 0.5, pulse: true });
      g.POP('ex', D1[0], D1[1] + RF, { at: TL, d: 0.3, hold: 0.5, pulse: true }); g.POP('ex', D2[0], D2[1] + RF, { at: TL, d: 0.3, hold: 0.5, pulse: true });
    }, { hlLive: null });
  }

  /* ───── 장면 2: rolling circle (3–4단계) ───── */
  const RC = [220, 250], R3 = rcOf(RC, 80, 5), PH3 = 330 * DEG, CC2 = [820, 250];
  const pol = g.ACT(TOKF, ...R3.F, { hide: true }), pol2 = g.ACT(TOKF, CC2[0], CC2[1] + 80, { hide: true });
  g.S(3, () => g.LIVE(() => {
    lab(g, 40, 58, 'rolling circle replication (RCR)', { a: 's', s: 'l' });
    g.P(rcRing(RC, 75), { c: 's-gray' });
    g.T(RC[0], 247, '(−) strand', { s: 's', b: true, c: 'mute' }); g.T(RC[0], 265, '= template', { s: 's', c: 'mute' });
    g.T(126, 196, '(+) strand', { a: 'e', s: 's', b: true });
    const y = 588;
    g.P(`M40 ${y - 4}H76`, { c: 's-red', dd: false }); g.T(86, y, '옛 (+) strand', { a: 's', s: 's' });
    g.P(`M250 ${y - 4}H286`, { c: 's-pen', dd: false }); g.T(296, y, '새 strand', { a: 's', s: 's' });
    g.P(`M420 ${y - 4}H456`, { c: 's-gray', dd: false }); g.T(466, y, '옛 (−) strand', { a: 's', s: 's' });
    g.C(618, y - 4, 9, { c: 's-ink f-lime', dd: false }); g.T(636, y, 'replication fork, 화살촉은 자라는 3′ 끝', { a: 's', s: 's' });
  }), { keep: true, until: 4, hlLive: null });
  /* 3단계: (+)에 nick → fork(라임)가 nick의 3′ 끝을 늘이며 원이 돈다 → 옛 (+)가 꼬리로 밀려 나온다 */
  {
    const T = 4.9, R0 = 1.2, RD = 3.4;
    const phi = (v) => PH3 * sm((v * T - R0) / RD);
    const o = { at: 0, d: T, lin: true, ts: tsOf(T, [[R0, R0 + RD, 12]]) };
    const G = R3.G;
    g.S(3, () => g.LIVE(() => {
      g.MP((v) => rcRed(R3, phi(v)), { ...o, c: 's-red' });
      g.MP((v) => rcBlue(R3, phi(v)), { ...o, op: (v) => c01((phi(v) / DEG - 12) / 6), c: 's-pen', m: 'pen' });
      /* 원이 도는 방향 */
      g.MP((v) => { const a0 = -50 * DEG - phi(v), a1 = a0 - 70 * DEG; return `M${XY(cpt(RC, 52, a0))}` + arcC(RC, 52, a0, a1, 2); }, { ...o, ts: tsOf(T, [[0.9, 1.2, 10], [R0, R0 + RD, 12]]), op: (v) => c01((v * T - 0.9) / 0.3), c: 's-mute', m: 'mute' });
      g.MG(() => [G[0], G[1]], () => g.P('M-4 -8L4 8', { c: 's-red', dd: false }), { ...o, ts: [0, 0.2 / T, 0.4 / T, 0.85 / T, 1 / T, 1], op: (v) => c01((v * T - 0.2) / 0.2) * (1 - c01((v * T - 0.85) / 0.15)) });
      g.MG(() => [G[0], G[1] + 38], () => g.T(0, 0, 'nick', { s: 's', b: true, c: 'red' }), { ...o, ts: [0, 0.2 / T, 0.4 / T, 0.8 / T, 1 / T, 1], op: (v) => c01((v * T - 0.2) / 0.2) * (1 - c01((v * T - 0.8) / 0.2)) });
      g.MG(() => [G[0] + 44, G[1] + 5], () => g.T(0, 0, '3′', { a: 's', s: 's', b: true }), { ...o, ts: [0, 0.3 / T, 0.5 / T, 1], op: (v) => c01((v * T - 0.3) / 0.2) });
      const five = (v) => { const tip = R3.tail(R3.ro * phi(v)); return mix2([G[0] - 50, G[1] + 5], [tip[0] + 8, tip[1] + 22], sm(phi(v) / (30 * DEG))); };
      g.MG(five, () => g.T(0, 0, '5′', { s: 's', b: true }), { ...o, ts: tsOf(T, [[0.3, 0.5, 10], [R0, R0 + RD, 12]]), op: (v) => c01((v * T - 0.3) / 0.2) });
      g.MG(() => [318, 250], () => g.T(0, 0, '새 (+) strand', { a: 's', s: 's', b: true, c: 'pen' }), { ...o, op: (v) => c01((phi(v) / DEG - 100) / 30) });
      g.MG(() => [440, 338], () => g.T(0, 0, '옛 (+) strand가 꼬리로 밀려 나와요', { a: 's', s: 's', b: true, c: 'red' }), { ...o, op: (v) => c01((phi(v) / DEG - 250) / 30) });
      g.MG(() => [RC[0], 148], () => g.T(0, 0, '원이 한 방향으로 돌아요', { s: 's', c: 'mute' }), { ...o, op: (v) => c01((v * T - 1.2) / 0.4) });
    }), { hlLive: null });
    g.S(3, () => {
      g.POP('ex', G[0], G[1], { at: 0.2, d: 0.3, hold: 0.5, pulse: true });
      pol.show({ at: 0.9 });
    }, { hlLive: null });
  }
  /* 4단계: 한 바퀴를 채우면 nuclease가 잘라 → 원에 남은 새 (+)를 잇고 → 잘린 옛 (+)를 말아 원으로 이어 → 그 위에 새 (−) 한 조각 */
  {
    const T = 6.8, TC0 = 0.75, TJ = 1.05, CU = 1.35, CD = 2.0, TG = 3.45, M0 = 3.85, MD = 2.0, TE = 5.95;
    const phi = (v) => mix(PH3, 2 * PI, sm((v * T) / 0.6));
    const curl = (v) => sm((v * T - CU) / CD);
    const o = { at: 0, d: T, lin: true };
    const G = R3.G;
    const gap = 0.32, sweep = 2 * PI - gap, grow = (v) => sweep * sm((v * T - M0) / MD);
    const minus = (v) => { const a = PI / 2 - grow(v), ae = Math.min(PI / 2, a + 12 / 75); return `M${XY(cpt(CC2, 75, PI / 2))}` + arcC(CC2, 75, PI / 2, ae, 4); };
    g.S(4, () => g.LIVE(() => {
      g.MP((v) => (v * T < CU ? rcRed(R3, phi(v)) : rcCurl(R3, CC2, curl(v))), { ...o, ts: tsOf(T, [[0, 0.6, 12], [CU, CU + CD, 12]]), c: 's-red' });
      g.MP((v) => rcBlue(R3, phi(v)), { ...o, ts: tsOf(T, [[0, 0.6, 12], [TJ, TJ + 0.3, 10]]), op: (v) => 1 - c01((v * T - TJ) / 0.3), c: 's-pen', m: 'pen' });
      g.MP(() => rcRing(RC, R3.ro), { ...o, ts: [0, TJ / T, (TJ + 0.3) / T, 1], op: (v) => c01((v * T - TJ) / 0.3), c: 's-pen' });
      g.MP((v) => { const a0 = -50 * DEG - phi(v), a1 = a0 - 70 * DEG; return `M${XY(cpt(RC, 52, a0))}` + arcC(RC, 52, a0, a1, 2); }, { ...o, ts: tsOf(T, [[0, 0.9, 12]]), op: (v) => 1 - c01((v * T - 0.6) / 0.3), c: 's-mute', m: 'mute' });
      g.MP(minus, { ...o, ts: tsOf(T, [[M0, M0 + MD, 12], [TE, TE + 0.3, 10]]), op: (v) => c01((grow(v) - 0.2) / 0.12) * (1 - c01((v * T - TE) / 0.3)), c: 's-pen', m: 'pen' });
      g.MP(() => rcRing(CC2, 75), { ...o, ts: [0, TE / T, (TE + 0.3) / T, 1], op: (v) => c01((v * T - TE) / 0.3), c: 's-pen' });
      const lab4 = (x, y, fn, t0, t1 = T + 1) => g.MG(() => [x, y], fn, { ...o, ts: [0, t0 / T, Math.min(1, (t0 + 0.3) / T), ...(t1 < T ? [t1 / T, Math.min(1, (t1 + 0.3) / T)] : []), 1].filter((a, i, s) => i === 0 || a > s[i - 1]), op: (v) => c01((v * T - t0) / 0.3) * (1 - c01((v * T - t1) / 0.3)) });
      lab4(G[0], G[1] + 38, () => g.T(0, 0, 'nuclease가 잘라요', { s: 's', b: true, c: 'red' }), TC0, 2.2);
      lab4(CC2[0], CC2[1] - R3.ro - 16, () => g.T(0, 0, '원으로 이어요', { s: 's', b: true }), TG);
      lab4(CC2[0], CC2[1] - 2, () => { g.T(0, 0, '새 (−) strand', { s: 's', b: true, c: 'pen' }); g.T(0, 18, 'Okazaki fragment 1개', { s: 's', c: 'mute' }); }, M0);
      lab4(RC[0], G[1] + 38, () => g.T(0, 0, '옛 (−) + 새 (+)', { s: 's', b: true }), TE + 0.2);
      lab4(CC2[0], G[1] + 38, () => g.T(0, 0, '옛 (+) + 새 (−)', { s: 's', b: true }), TE + 0.2);
      lab4(520, CC2[1] + 4, () => g.T(0, 0, 'DNA 2 copy', { b: true }), TE + 0.2);
    }), { hlLive: null });
    g.S(4, () => {
      g.POP('ex', G[0], G[1], { at: TC0, d: 0.3, hold: 0.4, pulse: true });
      pol.hide({ at: 0.95 });
      g.POP('ex', G[0], G[1], { at: TJ + 0.1, d: 0.3, hold: 0.4, pulse: true });
      g.POP('ex', CC2[0], CC2[1] - R3.ro, { at: TG, d: 0.3, hold: 0.4, pulse: true });
      pol2.show({ at: M0 - 0.2 });
      const pts = []; for (let i = 1; i <= 60; i++) pts.push(cpt(CC2, 80, PI / 2 - (sweep * i) / 60).map((x) => +x.toFixed(1)));
      pol2.go(pts, { at: M0, d: MD });
      pol2.hide({ at: TE });
      g.POP('ex', ...cpt(CC2, 80, PI / 2 - sweep / 2 - PI).map((x) => +x.toFixed(1)), { at: TE, d: 0.3, hold: 0.4, pulse: true });
    }, { hlLive: null });
  }

  /* ───── 5단계: 정리 그림(위)과 비교 표 ───── */
  g.S(5, () => g.LIVE(() => { for (let k = 1; k <= 4; k++) pic(k, (...a) => g.T(...a)); }), { hlLive: null });
  g.S(5, () => {
    g.R(20, 350, 960, 256, { r: 16, c: 's-ink f-paper' });
    const X = [150, 450, 790], rows = [
      ['방향', 'bidirectional (fork 2개)', 'unidirectional (nick 한 곳)'],
      ['Okazaki fragment', '2곳 (fork마다)', '1개'],
      ['속도', '느림 (양쪽을 풀며)', '빠름 (돌리기만 하면 계속)'],
      ['정확도', '높음 (옆에 늘 template)', '낮음 (single strand로 나와 수리 불가)'],
      ['쓰임', 'chromosome', 'plasmid'],
    ];
    g.T(X[1], 380, 'theta', { b: true }); g.T(X[2], 380, 'rolling circle', { b: true });
    g.P('M40 392 H960', { c: 's-mute', dd: false });
    rows.forEach(([k, a, b], i) => {
      const y = 420 + i * 36;
      g.T(X[0], y, k, { s: 's', b: true, c: 'mute' });
      if (i === 2) { g.L(X[1], y, '느림', { s: 's', b: true, alts: ['느리다'] }); g.T(X[1] + 30, y, '(양쪽을 풀며)', { a: 's', s: 's' }); g.L(X[2] - 74, y, '빠름', { s: 's', b: true, alts: ['빠르다'] }); g.T(X[2] - 44, y, '(돌리기만 하면 계속)', { a: 's', s: 's' }); }
      else if (i === 4) { g.L(X[1], y, 'chromosome', { s: 's', b: true, alts: ['chromosomal DNA', 'genomic DNA'] }); g.L(X[2], y, 'plasmid', { s: 's', b: true }); }
      else { g.T(X[1], y, a, { s: 's' }); g.T(X[2], y, b, { s: 's' }); }
    });
    g.CMP(() => g.N(5, 966, 350));
  }, { hl: [12, 342, 976, 272], keep: true });
}, '왼쪽은 보충 p.12의 theta, 오른쪽은 p.13의 rolling circle이에요. theta는 검정이 원래 가닥, 파랑이 새 가닥이고 실선은 leading, 점선은 lagging strand예요. rolling circle은 빨강이 옛 (+) strand, 회색이 (−) strand예요. 라임 동그라미는 replication fork예요.', {
  src: '슬라이드 10 보충 p.12–13',
  steps: [
    ['Theta: bubble과 fork 2개', 'origin에서 두 가닥이 벌어져 [[replication bubble]]이 생겨요. bubble의 양쪽 끝이 모두 replication fork예요. 벌어진 두 가닥에서 곧바로 새 가닥을 만들기 시작해요.'],
    ['θ 모양, bidirectional', '두 fork가 반대 방향으로 원을 따라 벌어져요(**bidirectional**). 복제 중인 DNA가 θ처럼 보여요. fork마다 실선인 leading strand와 점선인 lagging strand가 하나씩 있어요. 그래서 Okazaki fragment 부분이 2곳이에요. 두 fork가 반대편에서 만나면 같은 DNA 2개로 나뉘어요. ColE1 plasmid는 theta인데 한 방향으로만 복제해요.'],
    ['RCR: nick에서 굴리며 합성', '(+) strand에 [[nick]]을 내요. nick의 3′ 끝에서 (−) strand를 template로 새 (+) strand를 만들어요. 원이 한 방향으로 구르며 옛 (+) strand가 꼬리처럼 밀려 나와요(**unidirectional**).'],
    ['잘라 원으로, DNA 2 copy', '한 바퀴를 돌면 특정 nuclease가 밀려난 (+) strand를 잘라요. 잘린 (+) strand는 원으로 이어지고, 이것을 template로 (−) strand를 만들어요. 이 (−) strand는 Okazaki fragment 1개예요. 원에 남은 쪽도 옛 (−) strand와 새 (+) strand로 된 DNA라서 DNA가 2 copy가 돼요.'],
    ['비교', 'RCR은 **빠르지만** single strand로 나와 틀려도 고치지 못해요. theta는 양쪽을 풀며 만들어 **느리지만** 옆에 늘 template가 있어 정확해요. 그래서 chromosome은 theta, plasmid는 RCR이에요(1130).'],
  ],
});

/* ───────── 28.3b Pol I의 두 exonuclease (보충 p.14–15) ───────── */
def('pol1', 'Pol I의 두 exonuclease: proofreading과 RNA primer 제거', 1000, 700, (g) => {
  g.add(PRM);
  const TPL = 'CGCTACGTAA', NEW = 'GCGATGCATT';
  const W = 22;
  /* late: 이 번호부터의 새 염기는 단계별에서 구슬로 하나씩 붙는다(글은 ‘전체’와 ‘빈칸’에서만) */
  const row = (x0, y, n, bad, late = n) => {
    TPL.split('').forEach((b, i) => { g.T(x0 + i * W, y + 34, b, { s: 's', b: true, mono: true }); });
    g.P(`M${x0 - 12} ${y + 44}H${x0 + 10 * W - 8}`, { c: 's-ink', dd: false });
    for (let i = 0; i < n; i++) { const t = () => { g.T(x0 + i * W, y + 6, NEW[i], { s: 's', b: true, mono: true, c: 'pen' }); g.T(x0 + i * W, y + 20, '•', { s: 's', c: 'mute' }); }; if (i >= late) g.CMP(t); else t(); }
    g.P(`M${x0 - 12} ${y - 6}H${x0 + (n - 1) * W + 8}`, { c: 's-pen', dd: false });
    if (bad) { g.CMP(() => g.T(x0 + n * W + 4, y - 10, 'A', { s: 's', b: true, mono: true, c: 'red' })); g.P(`M${x0 + (n - 1) * W + 8} ${y - 6}L${x0 + n * W - 2} ${y - 16}`, { c: 's-red', dd: false }); }
  };
  /* 배우: 잘못 붙은 A, 다시 이어 붙는 염기, 떨어져 나가는 primer 조각 */
  const NB = (t, c = 'pen') => ({ t, c, r: 8 });
  const bad = g.ACT(NB('A', 'red'), 176, 76, { hide: true });
  g.S(1, () => {
    lab(g, 250, 40, '3′ → 5′ exonuclease = proofreading', { s: 'l' });
    row(40, 86, 6, true); g.T(20, 82, '5′', { a: 'e', s: 's', b: true, c: 'pen' }); g.T(20, 132, '3′', { a: 'e', s: 's', b: true });
    g.T(150, 168, '(a) template G 맞은편에 C 대신 A가 붙음', { s: 's' });
    g.N(1, 30, 40);
    bad.show({ at: 0.4 });
  }, { hl: [12, 56, 300, 124], keep: true });
  g.S(2, () => {
    g.A(300, 110, 338, 110); g.T(319, 98, 'Pol I', { s: 's', b: true });
    row(360, 86, 6, false); g.T(482, 168, '(b) 멈추고 뒤로 돌아가 A를 잘라냄', { s: 's' });
    /* (b) 잘못 붙은 A를 잘라 낸다 → (c) 다시 5′ → 3′로 이어 붙인다 */
    const cut = g.ACT(NB('A', 'red'), 496, 76, { hide: true }); cut.show({ at: 0.2 }); cut.go([[512, 52], [560, 30]], { at: 0.6, d: 0.8, curve: true, out: true });
    [6, 7, 8, 9].forEach((i, j) => { const b = g.ACT(NB(NEW[i]), 680 + i * W, 88, { hide: true }); b.show({ at: 1.6 + 0.35 * j }); });
    g.A(500, 70, 452, 70, { c: 's-red', m: 'red' }); g.L(530, 64, '3′ → 5′', { a: 's', s: 's', b: true, c: 'red', alts: ["3' → 5'", '3′→5′', '3 to 5'] });
    g.A(620, 110, 658, 110); g.T(639, 98, 'Pol I', { s: 's', b: true });
    row(680, 86, 10, false, 6); g.T(790, 168, '(c) 다시 5′ → 3′로 합성을 이어감', { s: 's' });
    g.A(690, 58, 900, 58, { c: 's-pen', m: 'pen' }); g.T(910, 62, '5′ → 3′ 합성', { a: 's', s: 's', b: true, c: 'pen' });
    g.N(2, 980, 40);
  }, { hl: [300, 40, 690, 140], keep: true });
  /* 아래: nick translation */
  const Y = 260, X0 = 60, X1 = 600;
  const par = (y) => { g.P(`M${X0} ${y}H${X1}`, { c: 's-ink' }); g.T(X0 - 8, y + 5, '3′', { a: 'e', s: 's', b: true }); g.T(X1 + 8, y + 5, '5′', { a: 's', s: 's', b: true }); };
  g.S(3, () => {
    lab(g, 330, 222, '5′ → 3′ exonuclease = RNA primer를 밀어내며 교체', { s: 'l' });
    par(Y); g.P(`M${X0} ${Y + 22}H250`, { c: 's-pen' }); g.P(`M262 ${Y + 22}H330`, { c: 's-red prm', dd: false }); g.P(`M330 ${Y + 22}H${X1}`, { c: 's-pen' });
    g.T(X0 - 8, Y + 27, '5′', { a: 'e', s: 's', b: true, c: 'pen' });
    g.L(238, Y + 50, 'nick', { s: 's', b: true, c: 'red' }); g.L(330, Y + 50, 'RNA primer', { s: 's', b: true, c: 'red', alts: ['primer'] }); g.P(`M244 ${Y + 36}L254 ${Y + 28}`, { c: 's-red', dd: false });
    g.T(640, Y + 14, '(a) Okazaki fragment 사이의 nick 앞에 RNA primer', { a: 's', s: 's' });
    const Y2 = Y + 96; par(Y2);
    g.P(`M${X0} ${Y2 + 22}H286`, { c: 's-pen' }); g.CMP(() => g.P(`M300 ${Y2 + 22}H330`, { c: 's-red prm', dd: false })); g.P(`M330 ${Y2 + 22}H${X1}`, { c: 's-pen' });
    g.CMP(() => { g.E(286, Y2 + 12, 30, 22, { c: 's-ink f-lsoft' }); g.T(286, Y2 + 16, 'Pol I', { s: 's', b: true }); });
    g.CMP(() => [[250, Y2 + 50], [262, Y2 + 62], [276, Y2 + 54]].forEach(([x, y]) => g.R(x, y, 9, 9, { r: 2, c: 's-red f-red' })));
    /* 단계별: primer는 RNA 구슬 3개. Pol I이 한 칸 나아갈 때마다 앞의 RNA 하나를 5′ 쪽부터 떼어 내고 그 자리에 DNA 하나를 넣는다 */
    const pol = g.ACT({ t: 'Pol I', cls: 'menz msoft', d: 'M-30 0A30 22 0 1 0 30 0A30 22 0 1 0 -30 0Z' }, 286, Y2 + 12, { hide: true }); pol.show({ at: 0.05 });
    const rn = [304, 316, 328].map((x) => g.ACT({ t: '', cls: 'mbead mbr', r: 4.5 }, x, Y2 + 22, { hide: true }));
    rn.forEach((r) => r.show({ at: 0.05 }));
    [[254.5, Y2 + 54.5], [266.5, Y2 + 66.5], [280.5, Y2 + 58.5]].forEach(([x, y], i) => {
      const t0 = 0.5 + 0.75 * i;
      pol.go([[298 + 12 * i, Y2 + 12]], { at: t0, d: 0.35 });
      rn[i].go([[x, y]], { at: t0 + 0.4, d: 0.55, curve: true });
      g.ACT({ t: '', cls: 'mbead', r: 4.5 }, 304 + 12 * i, Y2 + 22, { hide: true }).show({ at: t0 + 0.5 });
    });
    /* 다 바꾸면 Pol I이 떨어져 나가고, 새 DNA와 다음 조각 사이에 nick이 남는다(4단계) */
    pol.go([[360, Y2 - 16]], { at: 2.7, d: 0.5, out: true });
    g.T(262, Y2 + 84, 'primer 조각을 하나씩 떼어 냄', { s: 's', c: 'red' });
    g.A(300, Y2 - 16, 360, Y2 - 16, { c: 's-pen', m: 'pen' });
    g.T(640, Y2 + 6, '(b, c) nick에 붙은 Pol I이 앞의 primer를', { a: 's', s: 's' }); g.T(640, Y2 + 24, '5′ → 3′로 떼어 내며 그 자리를 DNA로 채움', { a: 's', s: 's' });
    g.N(3, 30, 222);
  }, { hl: [12, 202, 950, 250], keep: true });
  g.S(4, () => {
    const Y3 = Y + 210; par(Y3);
    g.P(`M${X0} ${Y3 + 22}H329`, { c: 's-pen' }); g.P(`M331 ${Y3 + 22}H${X1}`, { c: 's-pen' });
    g.C(330, Y3 + 22, 8, { c: 's-ink f-lime' }); g.L(330, Y3 + 52, 'DNA ligase', { s: 's', b: true, alts: ['ligase'] }); g.POP('ex', 330, Y3 + 22, { at: 0.4, d: 0.3, hold: 0.8, pulse: true });
    g.T(640, Y3 + 14, '(d) Pol I은 마지막 결합을 못 만들어 nick이 남음', { a: 's', s: 's' }); g.T(640, Y3 + 32, '→ DNA ligase가 phosphodiester bond로 이음', { a: 's', s: 's', b: true });
    g.N(4, 30, Y3 + 10);
  }, { hl: [12, Y + 190, 950, 86], keep: true });
  g.S(5, () => {
    g.R(640, 556, 340, 80, { r: 14, c: 's-ink f-lsoft' });
    g.T(810, 580, 'Pol I = large fragment + small fragment', { s: 's', b: true });
    g.T(810, 602, 'Klenow (large): polymerase + 3′ → 5′', { s: 's' }); g.T(810, 622, 'small: 5′ → 3′ exonuclease (primer 제거)', { s: 's' });
    g.R(640, 644, 340, 50, { r: 14, c: 's-ink f-red' });
    g.T(810, 666, 'Pol II는 5′ → 3′ exonuclease가 없음', { s: 's', b: true }); g.T(810, 684, '→ proofreading만, primer 제거와 조각 잇기는 못 함', { s: 's' });
    g.N(5, 980, 556);
  }, { hl: [632, 548, 356, 150], on: 5 });
}, '위는 보충 p.14(proofreading), 아래는 p.15(primer 교체)의 그림을 따라 그렸어요. 파랑 = 새 DNA, 빨강 = RNA primer. 두 exonuclease는 방향만 반대예요.', {
  src: '슬라이드 10 보충 p.14–15',
  steps: [
    ['틀린 염기가 붙음', '합성은 5′ → 3′예요. template의 G 맞은편에는 C가 와야 하는데 A가 붙었어요.'],
    ['3′ → 5′ exonuclease: proofreading', 'Pol I이 멈추고 뒤로 돌아가(**3′ → 5′**) 방금 넣은 A를 잘라낸 뒤 다시 5′ → 3′로 합성을 이어요. 이것이 [[proofreading]]이고 fidelity를 높여요.'],
    ['5′ → 3′ exonuclease: primer 교체', 'Okazaki fragment 사이의 nick에 Pol I이 붙어요. 앞의 RNA primer를 **5′ → 3′**로 하나씩 떼어 내며 그 자리를 DNA로 채워요. nicked, damaged, mispaired strand도 같은 방식으로 바꿔요.'],
    ['마지막 nick은 DNA ligase', 'Pol I은 마지막 nucleotide를 넣어도 마지막 phosphodiester bond는 만들지 못해요. 남은 nick을 [[DNA ligase]]가 이어요.'],
    ['Klenow fragment와 Pol II', 'Pol I은 large fragment와 small fragment로 되어 있어요. large fragment(**Klenow fragment**)에는 polymerase와 3′ → 5′ proofreading이, small fragment에는 5′ → 3′ exonuclease가 있어요. Pol II는 5′ → 3′ exonuclease가 없어서 proofreading만 하고 primer는 못 지워요.'],
  ],
});

/* ───────── 28.3b Pol III subunit (보충 p.15–16 표) ───────── */
def('pol3sub', 'Pol III의 subunit: core, Pol III′, Pol III*, holoenzyme', 1000, 470, (g) => {
  const chip = (x, y, name, fn, o = {}) => { g.R(x, y, o.w || 92, 64, { r: 12, c: o.c || 's-ink f-sheet' }); (o.blank ? g.L : g.T)(x + (o.w || 92) / 2, y + 26, name, { b: true, s: 'l', alts: o.alts || [] }); g.T(x + (o.w || 92) / 2, y + 48, fn, { s: 's', c: 'mute' }); };
  g.S(1, () => {
    g.R(40, 96, 330, 168, { r: 18, c: 's-ink f-lsoft' }); lab(g, 60, 120, 'core', { a: 's' });
    chip(56, 140, 'α', 'polymerase', { blank: true, alts: ['alpha', 'a'] }); chip(156, 140, 'ε', '3′ → 5′ exo', { blank: true, alts: ['epsilon', 'e'] }); chip(256, 140, 'θ', '역할 불명확', { blank: true, alts: ['theta'] });
    g.T(205, 236, 'α 합성 + ε proofreading (+ θ가 ε를 돕는다고 하지만 증명 안 됨)', { s: 's' });
    g.N(1, 40, 84);
  }, { hl: [32, 76, 346, 196] });
  g.S(2, () => {
    g.R(26, 70, 470, 214, { r: 22, c: 's-ink f-none' }); lab(g, 382, 92, 'Pol III′', { a: 's' });
    chip(386, 140, 'τ', 'core를 dimer로', { blank: true, alts: ['tau'] });
    g.T(432, 230, 'γ complex와 연결', { s: 's', c: 'mute' });
    g.N(2, 496, 70);
  }, { hl: [380, 70, 122, 214] });
  g.S(3, () => {
    g.R(14, 48, 760, 252, { r: 26, c: 's-ink f-none' }); lab(g, 512, 72, 'Pol III*', { a: 's' });
    g.R(512, 96, 248, 198, { r: 16, c: 's-pen f-pen' }); g.L(636, 120, 'γ complex', { b: true, alts: ['gamma complex', 'γ 복합체'] });
    [['γ', 'ATP 결합'], ['δ', 'β에 결합'], ['δ′', 'γ, δ에'], ['χ', 'SSB에'], ['ψ', 'χ, γ에']].forEach(([n, f], i) => { const x = 524 + (i % 3) * 78, y = 134 + Math.floor(i / 3) * 70; g.R(x, y, 70, 58, { r: 10, c: 's-ink f-sheet' }); g.T(x + 35, y + 24, n, { b: true }); g.T(x + 35, y + 44, f, { s: 's', c: 'mute' }); });
    g.L(690, 280, 'DNA-dependent ATPase', { s: 's', b: true, c: 'pen' });
    g.N(3, 774, 48);
  }, { hl: [504, 40, 280, 268] });
  g.S(4, () => {
    g.R(4, 26, 990, 290, { r: 30, c: 's-ink f-none' }); lab(g, 800, 52, 'holoenzyme', { a: 's' });
    chip(800, 110, 'β', 'sliding clamp', { blank: true, alts: ['beta', 'b'], w: 140 });
    g.T(870, 210, '10개 전부 = holoenzyme', { s: 's', b: true }); g.T(870, 230, '보통 Pol III라고 하면 이것', { s: 's', c: 'mute' });
    g.N(4, 980, 26);
  }, { hl: [790, 30, 200, 220] });
  g.S(5, () => {
    g.R(14, 340, 972, 116, { r: 16, c: 's-ink f-paper' });
    g.T(500, 368, 'core (α, ε, θ) ⊂ Pol III′ (+ τ) ⊂ Pol III* (+ γ, δ, δ′, χ, ψ) ⊂ holoenzyme (+ β)', { s: 's', b: true });
    g.T(500, 394, 'core만 있으면 합성과 proofreading은 되지만, 나머지가 있어야 100% 활성으로 끊임없이 합성해요(1130).', { s: 's' });
    g.T(500, 418, 'γ complex는 ATP로 Pol III에 에너지를 주고, χ는 SSB에 붙어 single strand 쪽 합성을 도와요.', { s: 's' });
    g.T(500, 442, 'Pol I, Pol II와 달리 Pol III는 복제와 합성만 해요.', { s: 's', c: 'mute' });
  }, { hl: [6, 332, 988, 132] });
}, '보충 p.16의 subunit 표(Herendeen and Kelly, 1996)를 묶음 단위로 그렸어요. 안쪽부터 core, Pol III′, Pol III*, holoenzyme이에요.', {
  src: '슬라이드 10 보충 p.15–16',
  steps: [
    ['Core: α, ε, θ', '[[α]]는 DNA polymerase이고, [[ε]]는 3′ → 5′ exonuclease(proofreading)예요. [[θ]]는 ε를 돕는다고 하지만 역할이 아직 분명하지 않아요.'],
    ['Pol III′ = core + τ', '[[τ]]가 core를 dimer로 묶고 γ complex와 이어요.'],
    ['Pol III* = Pol III′ + γ complex', 'γ, δ, δ′, χ, ψ가 [[γ complex]]를 이뤄요. γ complex는 **DNA-dependent ATPase**로 ATP에서 합성에 쓸 에너지를 줘요.'],
    ['Holoenzyme = 10개 전부', 'sliding clamp인 [[β]]까지 subunit 10개가 모두 든 것이 holoenzyme이에요. 보통 Pol III라고 하면 holoenzyme이에요.'],
    ['정리', 'core만으로도 합성과 proofreading은 되지만, 나머지 subunit이 있어야 끊임없이 합성해요. Pol III는 Pol I, II와 달리 복제와 합성만 맡아요.'],
  ],
});

/* ───────── 28.3c Helicase 실험 (보충 p.16) ───────── */
def('helicasegel', 'Helicase(DnaB) 실험: substrate와 gel', 1000, 560, (g) => {
  const C = [130, 160], R = 62;
  const star = (x, y) => { g.C(x, y, 8, { c: 's-red f-red', dd: false }); g.T(x, y + 4, '*', { s: 's', b: true, c: 'red' }); };
  g.S(1, () => {
    lab(g, 130, 36, 'substrate');
    ring(g, ...C, R);
    g.P(arcD(g, ...C, R + 9, -132, -48), { c: 's-red' });
    const [sx, sy] = g.pt(...C, -48, R + 9); star(sx + 8, sy + 2);
    g.POP('ex', sx + 8, sy + 2, { at: 0.3, d: 0.3, hold: 0.8, pulse: true });
    g.L(C[0], C[1] - R - 30, '³²P 표지한 짧은 DNA', { s: 's', b: true, c: 'red', alts: ['³²P', '32P', 'P32'] });
    g.T(C[0], C[1] + R + 26, '긴 원형 DNA (표지 없음)', { s: 's', b: true });
    g.T(C[0], C[1] + R + 44, '일부가 상보적인 짧은 DNA를 붙여 둠', { s: 's', c: 'mute' });
    g.N(1, 30, 50);
  }, { hl: [20, 66, 230, 236], keep: true });
  g.S(2, () => {
    g.A(230, 160, 320, 160); g.L(275, 146, 'DnaB', { s: 's', b: true, alts: ['helicase'] }); g.CMP(() => g.T(275, 182, '+ ATP', { s: 's', b: true }));
    ring(g, 400, 170, 52);
    g.CMP(() => { g.P('M372 82 H452', { c: 's-red' }); star(460, 82); }); g.T(412, 66, '떨어져 나옴', { s: 's', c: 'red', b: true });
    /* ATP를 쓰는 동안 붙어 있던 짧은 DNA가 떨어져 나간다 */
    const atp = g.ACT('atp', 275, 182, { hide: true }); atp.show({ at: 0.1 }); atp.go([[330, 124]], { at: 0.3, d: 0.5 }); atp.go([[296, 216]], { at: 1.0, d: 0.6, as: 'adp' });
    const bar = g.ACT({ t: '', cls: 'mbar', box: [80, 3.5, 1.5] }, 400, 109, { hide: true }), st = g.ACT({ t: '', cls: 'mbead mbr', r: 8 }, 448, 109, { hide: true });
    bar.show({ at: 0.1 }); st.show({ at: 0.1 }); bar.go([[412, 82]], { at: 1.0, d: 0.9 }); st.go([[460, 82]], { at: 1.0, d: 0.9 });
    g.T(400, 252, 'DNA unwinding은 unfavorable', { s: 's' }); g.T(400, 270, '→ helicase는 ATP를 씀', { s: 's', b: true });
    g.N(2, 470, 50);
  }, { hl: [226, 40, 260, 244], keep: true });
  /* gel */
  const GX = 560, GY = 40, GW = 260, GH = 470, lane = (i) => GX + 70 + i * 120, BAND = { t: '', cls: 'mband', box: [60, 12, 4] };
  g.R(GX, GY, GW, GH, { r: 10, c: 's-ink f-sheet' });
  g.T(lane(0), GY + GH + 26, '1', { b: true }); g.T(lane(1), GY + GH + 26, '2', { b: true });
  [0, 1].forEach((i) => g.R(lane(i) - 30, GY + 10, 60, 10, { r: 3, c: 's-mute f-rule', dd: false }));
  g.A(GX - 18, GY + 30, GX - 18, GY + GH - 20, { c: 's-mute', m: 'mute' }); g.T(GX - 26, GY + GH / 2, '이동', { a: 'e', s: 's', c: 'mute' });
  g.S(3, () => {
    g.CMP(() => { g.R(lane(0) - 30, GY + 70, 60, 12, { r: 4, c: 's-ink f-ink', dd: false }); g.R(lane(0) - 30, GY + 118, 60, 12, { r: 4, c: 's-ink f-ink', dd: false }); });
    /* well에서 내려온다. 작고 조밀한 supercoiled가 더 멀리 */
    [GY + 76, GY + 124].forEach((y) => g.ACT(BAND, lane(0), GY + 15, { hide: true }).go([[lane(0), y]], { at: 0.3, d: 1.4, in: true }));
    g.P(`M${GX - 44} ${GY + 68}V${GY + 132}`, { c: 's-ink', dd: false }); g.T(GX - 52, GY + 104, 'Substrate', { a: 'e', s: 's', b: true });
    g.L(GX + GW + 14, GY + 78, 'released', { a: 's', s: 's', b: true, alts: ['풀린', 'relaxed'] }); g.T(GX + GW + 14, GY + 96, '(풀린 원: 걸려서 느림)', { a: 's', s: 's', c: 'mute' });
    g.L(GX + GW + 14, GY + 126, 'supercoiled', { a: 's', s: 's', b: true }); g.T(GX + GW + 14, GY + 144, '(작고 조밀: 더 멀리)', { a: 's', s: 's', c: 'mute' });
    g.T(lane(0), GY + GH + 46, 'DnaB, ATP 없음', { s: 's', c: 'mute' });
    g.N(3, GX + GW / 2, GY - 18);
  }, { hl: [GX - 120, GY + 56, 470, 100], keep: true });
  g.S(4, () => {
    g.CMP(() => g.R(lane(1) - 30, GY + 410, 60, 12, { r: 4, c: 's-ink f-ink', dd: false }));
    /* 짧은 DNA는 작아서 끝까지 내려간다 */
    g.ACT(BAND, lane(1), GY + 15, { hide: true }).go([[lane(1), GY + 416]], { at: 0.3, d: 1.6, in: true });
    g.L(GX + GW + 14, GY + 420, 'Product', { a: 's', s: 's', b: true, alts: ['product', '짧은 DNA'] }); g.T(GX + GW + 14, GY + 438, '(떨어져 나온 짧은 DNA)', { a: 's', s: 's', c: 'mute' });
    g.T(lane(1), GY + GH + 46, 'DnaB + ATP', { s: 's', b: true });
    g.T(GX + GW + 14, GY + 246, '긴 DNA는 표지가 없어', { a: 's', s: 's', b: true }); g.T(GX + GW + 14, GY + 264, 'X-ray film에 안 보여요', { a: 's', s: 's', b: true });
    g.N(4, lane(1) + 46, GY + 392);
  }, { hl: [GX + 120, GY + 230, 320, 230], keep: true });
  g.S(5, () => {
    g.R(20, 320, 470, 220, { r: 16, c: 's-ink f-lsoft' });
    lab(g, 255, 348, '결론과 대조군');
    g.T(255, 376, 'helicase(DnaB)가 ATP를 써서 두 가닥을 분리', { s: 's', b: true });
    g.T(255, 408, '실험을 설계하라면 lane을 넷으로 (+α, 슬라이드에 없음)', { s: 's', c: 'mute' });
    g.T(255, 432, 'substrate만, DnaB만, ATP만: 위쪽 band 2개', { s: 's' });
    g.T(255, 454, 'DnaB + ATP: 아래쪽 product band', { s: 's' });
    g.T(255, 486, '표지는 짧은 DNA에만 → 떨어지면 작은 band', { s: 's', b: true, c: 'red' });
    g.T(255, 510, 'band 위치로 붙어 있는지 떨어졌는지 구분', { s: 's', c: 'mute' });
    g.N(5, 476, 320);
  }, { hl: [12, 312, 486, 236], keep: true });
}, '보충 p.16의 그림과 gel을 따라 그렸어요. 빨강 = ³²P로 표지한 짧은 DNA. gel에는 표지된 DNA만 보여요.', {
  src: '슬라이드 10 보충 p.16',
  steps: [
    ['Substrate', '긴 원형 DNA에 일부가 상보적인 짧은 DNA를 붙여 두고, 짧은 DNA의 5′ 끝에만 [[³²P]]를 달아요.'],
    ['DnaB + ATP', 'helicase인 [[DnaB]]와 ATP를 넣으면 짧은 DNA가 떨어져 나와요. DNA unwinding은 unfavorable이라 helicase는 ATP를 써요.'],
    ['Lane 1: band 2개', 'DnaB와 ATP가 없으면 표지가 긴 DNA에 붙은 채라 위쪽에 band가 생겨요. 긴 원은 풀린 모양([[released]])과 [[supercoiled]] 모양이 있어서 band가 2개예요. supercoiled가 작고 조밀해서 더 멀리 가요.'],
    ['Lane 2: product만', 'DnaB와 ATP를 넣으면 떨어진 짧은 DNA만 아래쪽에 [[product]] band로 보여요. 긴 DNA는 표지가 없어 X-ray film에 나타나지 않아요.'],
    ['결론과 대조군', 'helicase가 ATP를 써서 두 가닥을 분리한다는 증거예요. 실험을 설계하라는 문제라면 DnaB만, ATP만 넣은 lane을 대조군으로 더해요. 둘 다 분리되지 않음을 보이면 좋아요. 이 대조군은 슬라이드에 없는 덧붙임이에요.'],
  ],
});

/* ───────── 28.4 Base excision repair (보충 p.18) ───────── */
def('ber', 'Base excision repair (a)–(f)', 1000, 650, (g) => {
  const X0 = 50, X1 = 520, K = 290, Y0 = 74, DY = 96;
  const dup = (y, o = {}) => {
    const top = o.top || [[X0, X1, 's-ink']];
    top.forEach(([a, b, c, cmp]) => { const d = () => g.P(`M${a} ${y}H${b}`, { c, dd: false }); if (cmp) g.CMP(d); else d(); });
    g.P(`M${X0} ${y + 26}H${X1}`, { c: 's-ink', dd: false });
    let r = '';
    for (let x = X0 + 12; x < X1; x += 20) if (Math.abs(x - K) > 6 || o.rung) r += `M${x} ${y + 4}V${y + 22}`;
    g.P(r, { c: 's-thin', dd: false });
  };
  const row = (k, i, title, desc, alts, draw) => g.S(k, () => {
    const y = Y0 + i * DY;
    g.T(24, y + 18, `(${'abcdef'[i]})`, { s: 's', b: true });
    draw(y);
    g.L(560, y + 8, title, { a: 's', s: 's', b: true, alts });
    g.T(560, y + 30, desc, { a: 's', s: 's' });
    g.N(k, 980, y + 4);
  }, { hl: [8, y0(i) - 18, 984, DY - 6], keep: true });
  const y0 = (i) => Y0 + i * DY;
  /* 배우: 줄마다 손상된 염기, 떼어 낸 당-인산, 새로 메우는 nucleotide 구슬, 밀려나는 조각 */
  const sq = (x, y, c = 'red') => g.ACT({ t: '', c, r: 6 }, x, y, { hide: true });
  g.T(X0 - 8, Y0 + 5, '5′', { a: 'e', s: 's', b: true }); g.T(X1 + 8, Y0 + 5, '3′', { a: 's', s: 's', b: true });
  g.T(X0 - 8, Y0 + 31, '3′', { a: 'e', s: 's', b: true }); g.T(X1 + 8, Y0 + 31, '5′', { a: 's', s: 's', b: true });
  row(1, 0, 'DNA glycosylase', '손상된 염기를 알아보고 이중나선 밖으로 뒤집어 냄 (base extrusion)', ['glycosylase'], (y) => {
    dup(y); g.P(`M${K} ${y}V${y - 18}`, { c: 's-red', dd: false }); g.CMP(() => g.R(K - 6, y - 28, 12, 12, { r: 3, c: 's-red f-red', dd: false }));
    g.T(K + 14, y - 18, '손상된 염기', { a: 's', s: 's', c: 'red', b: true });
    const b = sq(K, y + 13); b.show({ at: 0.2 }); b.go([[K, y - 6], [K, y - 22]], { at: 0.6, d: 0.8 });
  });
  row(2, 1, 'AP site', '염기만 떼어 냄 → 당과 phosphate가 남은 자리 (base removal)', ['AP 자리', 'apurinic site', 'apyrimidinic site'], (y) => {
    dup(y); g.R(K - 5, y + 6, 10, 14, { r: 3, c: 's-mute f-paper s-dash', dd: false });
    g.CMP(() => g.R(K + 120, y + 4, 12, 12, { r: 3, c: 's-red f-red', dd: false })); g.T(K + 110, y + 14, '+', { a: 'e', s: 's', b: true });
    const b = sq(K, y - 8); b.show({ at: 0.2 }); b.go([[K + 50, y - 14], [K + 126, y + 10]], { at: 0.6, d: 1.0, curve: true });
  });
  row(3, 2, 'AP endonuclease', 'AP site의 5′ 쪽에서 DNA를 자름', ['AP endonucleases'], (y) => {
    dup(y, { top: [[X0, K - 8, 's-ink'], [K - 2, X1, 's-ink']] }); g.R(K - 5, y + 6, 10, 14, { r: 3, c: 's-mute f-paper s-dash', dd: false });
    g.P(`M${K - 5} ${y - 10}V${y + 8}`, { c: 's-red', dd: false }); g.T(K - 8, y - 14, '5′ 쪽 절단', { a: 'e', s: 's', c: 'red', b: true });
    g.POP('ex', K - 5, y, { at: 0.4, d: 0.3, hold: 0.7, pulse: true });
  });
  row(4, 3, 'DNA phosphodiesterase', 'AP-deoxyribose phosphate를 치움 → nick', ['phosphodiesterase'], (y) => {
    dup(y, { top: [[X0, K - 8, 's-ink'], [K + 10, X1, 's-ink']] });
    g.CMP(() => g.R(K + 120, y - 2, 22, 12, { r: 3, c: 's-ink f-sheet', dd: false })); g.T(K + 110, y + 8, '+', { a: 'e', s: 's', b: true });
    const d = g.ACT({ t: 'dRP', c: 'ink', pill: true }, K, y, { hide: true }); d.show({ at: 0.2 }); d.go([[K + 60, y - 12], [K + 131, y + 4]], { at: 0.6, d: 1.0, curve: true });
  });
  row(5, 4, 'Pol I', 'nick에서 5′ → 3′로 앞을 분해하며 repair synthesis', ['DNA polymerase I', 'DNA pol I', 'polymerase I'], (y) => {
    dup(y, { rung: true, top: [[X0, K - 8, 's-ink'], [K - 8, K + 52, 's-pen', true], [K + 56, X1, 's-ink']] });
    g.A(K - 6, y - 12, K + 50, y - 12, { c: 's-pen', m: 'pen' });
    g.CMP(() => [[K + 64, y - 16], [K + 74, y - 22], [K + 84, y - 14]].forEach(([x, yy]) => g.R(x, yy, 7, 7, { r: 2, c: 's-mute f-rule', dd: false })));
    /* 새 nucleotide가 하나씩 붙고, 앞의 옛 가닥 조각이 밀려 떨어진다 */
    /* 단계별: nick 앞의 옛 nucleotide(회색) 3개가 처음부터 있고, 새 구슬이 하나씩 붙을 때마다 바로 앞의 옛 것이 떨어져 나간다 */
    const bs = []; for (let x = K - 4; x <= K + 48; x += 13) bs.push(g.ACT({ t: '', cls: 'mbead', r: 4.5 }, x, y, { hide: true }));
    bs.forEach((b, j) => b.show({ at: 0.3 + 0.3 * j }));
    const old = [K + 16, K + 30, K + 44].map((x) => g.ACT({ t: '', cls: 'mbead mbg', r: 4 }, x, y, { hide: true }));
    old.forEach((o) => o.show({ at: 0.05 }));
    [[K + 67.5, y - 12.5], [K + 77.5, y - 18.5], [K + 87.5, y - 10.5]].forEach(([x, yy], j) => old[j].go([[x, yy]], { at: 0.5 + 0.3 * j, d: 0.5, curve: true }));
    g.T(K + 54, y + 44, 'nick', { s: 's', c: 'red', b: true });
  });
  row(6, 5, 'DNA ligase', 'Pol I이 남긴 nick을 이음', ['ligase'], (y) => {
    dup(y, { rung: true, top: [[X0, K - 8, 's-ink'], [K - 8, K + 54, 's-pen'], [K + 54, X1, 's-ink']] });
    g.C(K + 54, y, 6, { c: 's-ink f-lime', dd: false }); g.POP('ex', K + 54, y, { at: 0.4, d: 0.3, hold: 0.8, pulse: true });
  });
}, '보충 p.18의 그림 (a)–(f)를 따라 그렸어요. 빨강 = 손상된 염기, 파랑 = 새로 메운 DNA. 위 가닥이 5′ → 3′예요.', {
  src: '슬라이드 10 보충 p.18',
  steps: [
    ['(a) DNA glycosylase: 찾기', '손상된 염기 하나를 [[DNA glycosylase]]가 알아보고 이중나선 밖으로 뒤집어 내요.'],
    ['(b) 염기 제거 → AP site', 'glycosylase가 염기만 떼어 내면, 당과 phosphate만 남은 [[AP site]]가 생겨요. AP는 apurinic 또는 apyrimidinic이에요.'],
    ['(c) AP endonuclease', '[[AP endonuclease]]가 AP site를 알아보고 그 **5′ 쪽**에서 DNA를 잘라요.'],
    ['(d) DNA phosphodiesterase', '[[DNA phosphodiesterase]]가 남은 AP-deoxyribose phosphate를 치워 nick이 생겨요.'],
    ['(e) Pol I: repair synthesis', '[[Pol I]]이 nick에서 5′ → 3′ 방향으로 앞의 DNA를 분해하며 새로 합성해요. 5′ → 3′ exonuclease가 있어서 할 수 있어요.'],
    ['(f) DNA ligase', 'Pol I이 남긴 nick을 [[DNA ligase]]가 이어요. 효소는 모두 5개예요.'],
  ],
});

/* ───────── 28.4 Nucleotide excision repair (보충 p.19) ───────── */
def('ner', 'Nucleotide excision repair (a)–(d)', 1000, 560, (g) => {
  const X0 = 50, X1 = 600, A = 170, B = 410, M = 290;
  const rungs2 = (y, skip) => { let r = ''; for (let x = X0 + 12; x < X1; x += 20) if (!skip || x < A || x > B) r += `M${x} ${y + 4}V${y + 22}`; g.P(r, { c: 's-thin', dd: false }); };
  const bump = (y, c = 's-red') => g.P(`M${M - 26} ${y}L${M} ${y - 22}L${M + 26} ${y}`, { c, dd: false });
  g.T(X0 - 8, 75, '5′', { a: 'e', s: 's', b: true }); g.T(X1 + 8, 75, '3′', { a: 's', s: 's', b: true });
  g.S(1, () => {
    const y = 70; g.T(24, y + 18, '(a)', { s: 's', b: true });
    g.P(`M${X0} ${y}H${M - 26}`, { c: 's-ink', dd: false }); bump(y); g.P(`M${M + 26} ${y}H${X1}`, { c: 's-ink', dd: false });
    g.P(`M${X0} ${y + 26}H${M - 26}L${M} ${y + 44}L${M + 26} ${y + 26}H${X1}`, { c: 's-ink', dd: false }); rungs2(y);
    g.T(M, y - 30, 'bulky 손상 (예: thymine dimer)', { s: 's', c: 'red', b: true });
    g.L(650, y + 8, 'UvrABC excinuclease', { a: 's', s: 's', b: true, alts: ['UvrABC', 'excinuclease'] });
    g.T(650, y + 30, '부피 큰 손상 염기의 양쪽을 자름', { a: 's', s: 's' });
    g.N(1, 980, 66);
    g.POP('ex', M, y - 8, { at: 0.3, d: 0.3, hold: 1.0, pulse: true });
  }, { hl: [8, 30, 984, 92], keep: true });
  g.S(2, () => {
    const y = 180; g.T(24, y + 18, '(b)', { s: 's', b: true });
    g.P(`M${X0} ${y}H${A - 3}`, { c: 's-ink', dd: false }); g.P(`M${A + 3} ${y}H${M - 26}`, { c: 's-ink', dd: false }); bump(y); g.P(`M${M + 26} ${y}H${B - 3}`, { c: 's-ink', dd: false }); g.P(`M${B + 3} ${y}H${X1}`, { c: 's-ink', dd: false });
    g.P(`M${X0} ${y + 26}H${X1}`, { c: 's-ink', dd: false }); rungs2(y);
    [A, B].forEach((x) => { g.P(`M${x} ${y - 14}V${y + 8}`, { c: 's-red', dd: false }); g.T(x, y - 20, 'nick', { s: 's', c: 'red', b: true }); });
    g.P(`M${A} ${y + 40}H${B}`, { c: 's-mute', dd: false, m0: 'mute', m: 'mute' }); g.L(M - 30, y + 58, '12', { a: 'e', s: 's', b: true, alts: ['12 bp', '12-bp', '12개'] }); g.T(M - 24, y + 58, '-bp oligonucleotide (pyrimidine이면 13)', { a: 's', s: 's' });
    g.T(650, y + 8, 'nick 2개', { a: 's', s: 's', b: true });
    g.T(650, y + 30, '12-bp oligonucleotide를 통째로 떼어 냄', { a: 's', s: 's' });
    g.N(2, 980, 176);
    /* 손상 양쪽을 자른다 */
    g.POP('ex', A, y, { at: 0.3, d: 0.3, hold: 0.7, pulse: true }); g.POP('ex', B, y, { at: 0.9, d: 0.3, hold: 0.7, pulse: true });
  }, { hl: [8, 140, 984, 120], keep: true });
  g.S(3, () => {
    const y = 300; g.T(24, y + 18, '(c)', { s: 's', b: true });
    g.P(`M${X0} ${y}H${A - 3}`, { c: 's-ink', dd: false }); g.P(`M${B + 3} ${y}H${X1}`, { c: 's-ink', dd: false });
    g.P(`M${A} ${y}H${B}`, { c: 's-mute s-dash', dd: false });
    g.P(`M${X0} ${y + 26}H${X1}`, { c: 's-ink', dd: false }); rungs2(y, true);
    g.CMP(() => { g.P(`M${A + 40} ${y + 60}H${M - 26}`, { c: 's-ink', dd: false }); bump(y + 60); g.P(`M${M + 26} ${y + 60}H${B - 40}`, { c: 's-ink', dd: false }); }); g.T(A + 30, y + 64, '+', { a: 'e', s: 's', b: true });
    /* 12개짜리 조각이 손상째로 떨어져 나간다 */
    const ol = g.ACT({ t: '12 nt + 손상', c: 'red', pill: true }, M, y, { hide: true }); ol.show({ at: 0.2 }); ol.go([[M, y + 60]], { at: 0.6, d: 0.9 });
    g.T(650, y + 8, '빈자리 (gap)', { a: 's', s: 's', b: true });
    g.T(650, y + 30, '반대쪽 가닥이 template로 남아 있음', { a: 's', s: 's' });
    g.N(3, 980, 296);
  }, { hl: [8, 266, 984, 110], keep: true });
  g.S(4, () => {
    const y = 420; g.T(24, y + 18, '(d)', { s: 's', b: true });
    g.P(`M${X0} ${y}H${A}`, { c: 's-ink', dd: false }); g.CMP(() => g.P(`M${A} ${y}H${B}`, { c: 's-pen', dd: false })); g.P(`M${B} ${y}H${X1}`, { c: 's-ink', dd: false });
    g.P(`M${X0} ${y + 26}H${X1}`, { c: 's-ink', dd: false }); rungs2(y);
    g.C(B, y, 6, { c: 's-ink f-lime', dd: false });
    /* Pol I이 5′ → 3′로 메우고, 마지막 nick은 ligase */
    /* 떼어 낸 만큼 12개를 메운다(염기쌍 자리마다 하나) */
    let t = 0.3; for (let x = A + 12; x < B; x += 20) { g.ACT({ t: '', cls: 'mbead', r: 4.5 }, x, y, { hide: true }).show({ at: t }); t += 0.15; }
    g.POP('ex', B, y, { at: t + 0.2, d: 0.3, hold: 0.8, pulse: true });
    g.L(650, y + 8, 'Pol I과 DNA ligase', { a: 's', s: 's', b: true, alts: ['Pol I, DNA ligase', 'DNA polymerase I과 DNA ligase', 'Pol I + DNA ligase', 'Pol I, ligase'] });
    g.T(650, y + 30, 'Pol I이 5′ → 3′로 메우고 ligase가 nick을 이음', { a: 's', s: 's' });
    g.N(4, 980, 416);
  }, { hl: [8, 390, 984, 70], keep: true });
  g.S(5, () => {
    g.R(20, 476, 960, 76, { r: 14, c: 's-ink f-lsoft' });
    g.T(500, 500, 'BER: 염기 하나, 효소 5개 / NER: 12개를 통째로, 효소가 적음 (UvrABC, Pol I, ligase)', { s: 's', b: true });
    g.T(500, 524, '손상이 하나면 NER은 비효율적이지만, 가까이에 여러 개면 한 번에 끝나요 (BER은 손상 3개면 3번)', { s: 's' });
    g.T(500, 544, '“NER is good for repair when multiple number of bases are damaged in the same site”', { s: 's', c: 'mute' });
  }, { hl: [12, 468, 976, 90] });
}, '보충 p.19의 그림 (a)–(d)를 따라 그렸어요. 빨강 = 부피 큰 손상, 파랑 = 새로 메운 DNA.', {
  src: '슬라이드 10 보충 p.19 · p.9',
  steps: [
    ['(a) UvrABC가 알아봄', '부피 큰(bulky) 손상이 이중나선을 뒤틀면 [[UvrABC excinuclease]]가 손상의 양쪽을 잘라요.'],
    ['(b) nick 2개, 12-bp', '두 군데 nick이 생기고, 그 사이 **12-bp oligonucleotide**가 통째로 떨어져 나가요. 손상된 것이 pyrimidine이면 13이에요.'],
    ['(c) 빈자리', '떼어 낸 자리는 빈자리(gap)이고, 반대쪽 가닥이 template로 남아 있어요.'],
    ['(d) Pol I과 DNA ligase', 'Pol I이 5′ → 3′로 빈자리를 메우고(repair synthesis), DNA ligase가 남은 nick을 이어요.'],
    ['BER과 비교', 'BER은 염기 하나를 효소 5개로, NER은 12개를 통째로 적은 효소로 고쳐요. 가까이에 손상이 여러 개면 NER이 한 번에 끝내 유리해요.'],
  ],
});

/* ───────── 28.5a Recombinase (Figure 28.43) ───────── */
def('recombinase', 'Recombinase(tyrosine)의 메커니즘', 1000, 330, (g) => {
  const Y = [96, 110, 170, 184], CL = ['s-red', 's-pen', 's-ok', 's-half'];
  const P0 = [130, 375, 620, 865], HW = 100;
  const Ys = (cx) => [[cx - 40, 70], [cx + 40, 70], [cx - 40, 212], [cx + 40, 212]].forEach(([x, y]) => { g.C(x, y, 11, { c: 's-ink f-lsoft', dd: false }); g.T(x, y + 4, 'Y', { s: 's', b: true }); });
  const line = (x1, x2, y, c) => g.P(`M${x1} ${y}H${x2}`, { c, dd: false });
  /* 교차: 왼쪽 위 → 가운데 → 오른쪽 아래. 색은 원래 가닥(가운데에서 끊고 이었으니 반쪽씩) */
  const cross = (cx, ya, yb, tl, bl, tr, br) => { const m = (ya + yb) / 2; g.P(`M${cx - 26} ${ya}Q${cx - 12} ${ya} ${cx} ${m}`, { c: tl, dd: false }); g.P(`M${cx} ${m}Q${cx + 12} ${yb} ${cx + 26} ${yb}`, { c: br, dd: false }); g.P(`M${cx - 26} ${yb}Q${cx - 12} ${yb} ${cx} ${m}`, { c: bl, dd: false }); g.P(`M${cx} ${m}Q${cx + 12} ${ya} ${cx + 26} ${ya}`, { c: tr, dd: false }); };
  /* 끊는 자리가 번쩍이고, 엇갈려 이은 가닥을 따라 점이 지나간다 */
  const cut = (cx, ys, at) => ys.forEach((y) => g.POP('ex', cx, y, { at, d: 0.3, hold: 0.6, pulse: true }));
  const run = (cx, ya, yb, ca, cb, at) => { const m = (ya + yb) / 2;
    g.GO({ t: '', c: ca, r: 5.5 }, [[cx - 80, ya], [cx - 26, ya], [cx, m], [cx + 26, yb], [cx + 80, yb]], { at, d: 1.3, curve: true, hold: 0.1 });
    g.GO({ t: '', c: cb, r: 5.5 }, [[cx - 80, yb], [cx - 26, yb], [cx, m], [cx + 26, ya], [cx + 80, ya]], { at: at + 0.15, d: 1.3, curve: true, hold: 0.1 }); };
  g.S(1, () => {
    const cx = P0[0];
    Y.forEach((y, i) => line(cx - HW, cx + HW, y, CL[i])); g.CMP(() => Ys(cx));
    /* subunit 넷이 두 duplex 둘레로 모여 synapse를 이룬다 */
    [[cx - 40, 70], [cx + 40, 70], [cx - 40, 212], [cx + 40, 212]].forEach(([x, y], i) => g.ACT({ t: 'Y', c: 'ink', r: 11, cls: 'mt-ink mty' }, x + (x < cx ? -48 : 48), y, { hide: true }).go([[x, y]], { at: 0.2 + 0.12 * i, d: 0.8, in: true }));
    g.T(cx, 250, 'recombination synapse', { s: 's', b: true });
    g.L(cx, 272, 'tyrosine', { s: 's', b: true, alts: ['Tyr', 'Y'] }); g.T(cx, 292, 'subunit 4개의 active site', { s: 's', c: 'mute' });
    g.N(1, 30, 40);
  }, { hl: [20, 40, 222, 266], keep: true });
  g.S(2, () => {
    const cx = P0[1];
    g.A(240, 140, 266, 140);
    line(cx - HW, cx + HW, Y[0], CL[0]); line(cx - HW, cx + HW, Y[3], CL[3]);
    line(cx - HW, cx - 26, Y[1], CL[1]); line(cx + 26, cx + HW, Y[1], CL[1]);
    line(cx - HW, cx - 26, Y[2], CL[2]); line(cx + 26, cx + HW, Y[2], CL[2]);
    cross(cx, Y[1], Y[2], CL[1], CL[2], CL[1], CL[2]); Ys(cx);
    cut(cx, [Y[1], Y[2]], 0.3); run(cx, Y[1], Y[2], 'pen', 'ok', 1.0);
    g.T(cx, 250, '안쪽 두 가닥을 끊고 엇갈려 이음', { s: 's', b: true });
    g.L(cx, 272, 'Holliday junction', { s: 's', b: true, alts: ['홀리데이 정션'] });
    g.N(2, 470, 40);
  }, { hl: [262, 40, 228, 266], keep: true });
  g.S(3, () => {
    const cx = P0[2];
    g.A(486, 140, 512, 140);
    line(cx - HW, cx - 18, Y[0], CL[0]); line(cx + 18, cx + HW, Y[0], CL[0]);
    line(cx - HW, cx - 18, Y[3], CL[3]); line(cx + 18, cx + HW, Y[3], CL[3]);
    g.P(`M${cx - 18} ${Y[0]}H${cx + 18}`, { c: CL[0] + ' s-dash', dd: false }); g.P(`M${cx - 18} ${Y[3]}H${cx + 18}`, { c: CL[3] + ' s-dash', dd: false });
    line(cx - HW, cx - 26, Y[1], CL[1]); line(cx + 26, cx + HW, Y[1], CL[1]);
    line(cx - HW, cx - 26, Y[2], CL[2]); line(cx + 26, cx + HW, Y[2], CL[2]);
    cross(cx, Y[1], Y[2], CL[1], CL[2], CL[1], CL[2]); Ys(cx);
    g.ARC(cx, 140, 34, 200, 340, { c: 's-mute', m: 'mute' });
    cut(cx, [Y[0], Y[3]], 0.6);
    g.L(cx, 250, 'isomerization', { s: 's', b: true });
    g.T(cx, 272, '이번에는 바깥 두 가닥을 끊을 차례', { s: 's', c: 'mute' });
    g.N(3, 716, 40);
  }, { hl: [508, 40, 226, 266], keep: true });
  g.S(4, () => {
    const cx = P0[3];
    g.A(732, 140, 758, 140);
    line(cx - HW, cx, Y[0], CL[0]); line(cx, cx + HW, Y[0], CL[3]);
    line(cx - HW, cx, Y[1], CL[1]); line(cx, cx + HW, Y[1], CL[2]);
    line(cx - HW, cx, Y[2], CL[2]); line(cx, cx + HW, Y[2], CL[1]);
    line(cx - HW, cx, Y[3], CL[3]); line(cx, cx + HW, Y[3], CL[0]);
    Ys(cx);
    cut(cx, [Y[0], Y[3]], 0.3); g.POP('ex', cx + 52, 140, { at: 1.1, d: 0.3, hold: 1.0, pulse: true });
    g.T(cx, 250, '바깥 두 가닥도 끊고 엇갈려 이음', { s: 's', b: true });
    g.T(cx, 272, '→ 오른쪽 부분이 서로 바뀜', { s: 's', b: true, c: 'pen' });
    g.N(4, 970, 40);
  }, { hl: [754, 40, 230, 266], keep: true });
}, 'Figure 28.43(슬라이드 p.10)을 간추렸어요. 위 duplex와 아래 duplex의 가닥을 네 색으로 나눴어요. Y는 recombinase subunit의 tyrosine이에요.', {
  src: '슬라이드 10 p.10 · Figure 28.43',
  steps: [
    ['Synapse: tyrosine 넷', '두 duplex가 recombinase subunit 4개 사이에 모여요. active site마다 [[tyrosine]]이 있어 Topo I처럼 한 가닥을 끊을 수 있어요.'],
    ['한 쌍을 끊고 엇갈려 이음', '안쪽 두 가닥을 끊고(cleavage) 원래 자리가 아니라 상대 duplex 쪽으로 엇갈려 이어요. 이렇게 이으면(bond formation) [[Holliday junction]]이 돼요.'],
    ['Isomerization', 'junction이 모양을 바꿔([[isomerization]]) 이번에는 바깥 두 가닥이 끊을 자리로 와요.'],
    ['나머지 한 쌍도 끊고 이음', '바깥 두 가닥도 끊어 엇갈려 이으면 두 duplex의 한쪽 부분이 서로 바뀐 recombination 산물이 돼요.'],
  ],
});

/* ───────── 28.5a Recombination 네 가지 (보충 p.19) ─────────
   2026-12-09 사용자: ‘Recombination의 네 가지 종류 얘도’, ‘연속적인 애니메이션 잘 보이게 부탁’.
   단계별로 움직일 때는 종류마다 큰 장면 하나(g.LIVE)에서 막대가 실제로 움직인다. ‘전체’, ‘빈칸’, 움직임 줄이기는 네 줄의 정지 그림(CMP).
   막대는 두 겹의 굵은 선(테두리 rt-o, 옅은 속 rt-i). 한 DNA는 길이 s를 따라 이어진 조각들이다(길이 620).
   1, 2: 자른 자리부터 옮겨 가는 조각은 왼쪽 끝이 먼저, 오른쪽 끝이 나중에 건너가서 두 조각이 X처럼 엇갈린다.
   3: 곧은 모습과 접힌 모습을 자리마다 섞어, 사이 구간이 위로 고리를 만들며 두 번째 반복이 첫 번째 위에 같은 방향으로 놓인다.
      X → 반복의 오른쪽 절반끼리 자리를 바꿔 고리가 닫히고, 떨어져 나가며 원이 된다.
   4: 오른쪽 끝부터 위로 말려(굽는 곳 sb가 오른쪽 끝에서 왼쪽으로) 두 반복이 같은 방향으로 위아래에 놓인다.
      X → 반복의 오른쪽 절반부터의 고리 쪽이 위아래로 뒤집힌다 → 다시 펴면 사이 구간(초록, 주황)과 그 화살표가 뒤집혀 있다.
      접힌 모습이 위아래로 대칭이라, 뒤집힌 DNA는 s 대신 620 − s로 같은 함수에 넣어 편다. */
const RTS = '<style>.fx .rt-o{fill:none;stroke-width:14;stroke-linecap:butt;stroke-linejoin:round}.fx .rt-i{fill:none;stroke-width:9;stroke-linecap:butt;stroke-linejoin:round}'
  + '.fx .rt-o.cr{stroke:var(--red)}.fx .rt-i.cr{stroke:var(--red-soft)}.fx .rt-o.cb{stroke:var(--pen)}.fx .rt-i.cb{stroke:var(--pen-soft)}'
  + '.fx .rt-o.cg{stroke:var(--ok)}.fx .rt-i.cg{stroke:var(--ok-soft)}.fx .rt-o.ch{stroke:var(--half)}.fx .rt-i.ch{stroke:var(--half-soft)}'
  + '.fx .rt-o.ck{stroke:var(--ink)}.fx .rt-i.ck{stroke:var(--sheet)}</style>';
def('recombtypes', 'Recombination의 네 가지 종류', 1000, 620, (g) => {
  g.add(RTS);
  /* ───── 정지 그림: 슬라이드처럼 네 줄 ───── */
  const bar = (x1, x2, y, c, h = 12) => g.R(x1, y - h / 2, x2 - x1, h, { r: 4, c: c + ' ' + ({ 's-red': 'f-red', 's-pen': 'f-pen', 's-ok': 'f-ok', 's-half': 'f-half' }[c] || 'f-sheet'), dd: false });
  const X = (x, y1, y2) => { g.P(`M${x - 14} ${y1}L${x + 14} ${y2}M${x + 14} ${y1}L${x - 14} ${y2}`, { c: 's-ink', dd: false }); };
  const rep = (x, y, dir) => g.A(dir > 0 ? x - 12 : x + 12, y - 14, dir > 0 ? x + 12 : x - 12, y - 14, { c: 's-ink', m: true });
  g.CMP(() => { g.T(18, 52, 'intermolecular (서로 다른 두 DNA)', { a: 's', s: 's', b: true, c: 'mute' }); g.T(18, 330, 'intramolecular (한 DNA 안)', { a: 's', s: 's', b: true, c: 'mute' }); });
  g.S(1, () => g.CMP(() => {
    const y = 96;
    bar(60, 300, y, 's-red'); bar(60, 300, y + 40, 's-pen'); X(180, y + 8, y + 32);
    g.A(320, y + 20, 370, y + 20);
    bar(390, 510, y, 's-red'); bar(390, 510, y + 40, 's-pen'); bar(510, 630, y, 's-pen'); bar(510, 630, y + 40, 's-red');
    g.L(660, y + 14, 'single crossover', { a: 's', s: 's', b: true });
    g.T(660, y + 34, 'X 하나 → 한쪽 끝이 바뀜', { a: 's', s: 's' });
    g.N(1, 980, y);
  }), { hl: [40, 70, 952, 92], hlLive: null, keep: true });
  g.S(2, () => g.CMP(() => {
    const y = 214;
    bar(60, 300, y, 's-red'); bar(60, 300, y + 40, 's-pen'); X(140, y + 8, y + 32); X(220, y + 8, y + 32);
    g.A(320, y + 20, 370, y + 20);
    bar(390, 470, y, 's-red'); bar(550, 630, y, 's-red'); bar(390, 470, y + 40, 's-pen'); bar(550, 630, y + 40, 's-pen');
    bar(470, 550, y, 's-pen'); bar(470, 550, y + 40, 's-red');
    g.L(660, y + 14, 'double crossover', { a: 's', s: 's', b: true });
    g.T(660, y + 34, 'X 둘 → 가운데만 바뀜', { a: 's', s: 's' });
    g.N(2, 980, y);
  }), { hl: [40, 188, 952, 92], hlLive: null, keep: true });
  g.S(3, () => g.CMP(() => {
    const y = 380;
    bar(60, 110, y, 's-ink'); bar(110, 150, y, 's-pen'); bar(150, 250, y, 's-ok'); bar(250, 290, y, 's-pen'); bar(290, 340, y, 's-ink');
    rep(130, y, 1); rep(270, y, 1); g.T(200, y + 26, '사이 구간', { s: 's', c: 'ok', b: true });
    g.A(352, y, 392, y);
    g.P(`M400 ${y - 9}H420`, { c: 's-ink', dd: false }); bar(420, 450, y - 9, 's-pen');
    g.P(`M450 ${y - 9}C500 ${y - 9} 500 ${y + 40} 435 ${y + 40}C396 ${y + 40} 396 ${y + 9} 420 ${y + 9}`, { c: 's-ok', dd: false });
    bar(420, 450, y + 9, 's-pen'); g.P(`M450 ${y + 9}H492`, { c: 's-ink', dd: false }); X(435, y - 3, y + 3);
    g.T(450, y + 62, '같은 방향 반복끼리 짝', { s: 's', c: 'mute' });
    g.A(500, y, 540, y);
    bar(550, 600, y - 10, 's-ink'); bar(600, 640, y - 10, 's-pen'); bar(640, 690, y - 10, 's-ink'); rep(620, y - 10, 1);
    g.T(586, y + 38, '+', { s: 's', b: true }); g.C(620, y + 34, 18, { c: 's-ok f-none' }); g.P(arcD(g, 620, y + 34, 18, -120, -60), { c: 's-pen', dd: false });
    g.L(720, y - 6, 'direct repeats', { a: 's', s: 's', b: true, alts: ['direct repeat'] });
    g.T(720, y + 14, '사이 구간이 고리로 빠져나옴', { a: 's', s: 's' }); g.T(720, y + 32, '→ 특정 유전자 제거', { a: 's', s: 's', b: true });
    g.N(3, 980, y - 16);
  }), { hl: [40, 344, 952, 110], hlLive: null, keep: true });
  g.S(4, () => g.CMP(() => {
    const y = 520;
    bar(60, 110, y, 's-ink'); bar(110, 150, y, 's-pen'); bar(150, 200, y, 's-ok'); bar(200, 250, y, 's-half'); bar(250, 290, y, 's-pen'); bar(290, 340, y, 's-ink');
    rep(130, y, 1); rep(270, y, -1); g.A(180, y + 20, 220, y + 20, { c: 's-ok', m: 'ok' });
    g.A(352, y, 392, y);
    g.P(`M400 ${y - 9}H420`, { c: 's-ink', dd: false }); bar(420, 450, y - 9, 's-pen');
    g.P(`M450 ${y - 9}C471 ${y - 9} 492 ${y - 4.5} 492 ${y}`, { c: 's-ok', dd: false }); g.P(`M492 ${y}C492 ${y + 4.5} 471 ${y + 9} 450 ${y + 9}`, { c: 's-half', dd: false });
    bar(420, 450, y + 9, 's-pen'); g.P(`M420 ${y + 9}H400`, { c: 's-ink', dd: false }); X(435, y - 3, y + 3);
    g.T(450, y + 40, '반대 방향 반복끼리 짝', { s: 's', c: 'mute' });
    g.A(500, y, 540, y);
    bar(550, 590, y, 's-ink'); bar(590, 620, y, 's-pen'); bar(620, 660, y, 's-half'); bar(660, 700, y, 's-ok'); bar(700, 730, y, 's-pen'); bar(730, 770, y, 's-ink');
    g.A(680, y + 20, 640, y + 20, { c: 's-ok', m: 'ok' });
    g.L(790, y - 6, 'inverted repeats', { a: 's', s: 's', b: true, alts: ['inverted repeat'] });
    g.T(790, y + 14, '사이 구간이 뒤집힘', { a: 's', s: 's' }); g.T(790, y + 32, '초록과 주황의 순서, 화살표가 바뀜', { a: 's', s: 's', c: 'mute' });
    g.N(4, 980, y - 16);
  }), { hl: [40, 476, 952, 100], hlLive: null, keep: true });

  /* ───── 장면: 단계별로 움직일 때 ───── */
  /* 움직임은 배우가 있는 그림에서만 돈다. 이 그림의 배우는 보이지 않는 자리표 하나 */
  g.ACT({ t: '', r: 1 }, -40, -40, { hide: true });
  const PAD = 1.6;
  const segD = (p, q, pad = 0) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, ux = (dx / L) * pad, uy = (dy / L) * pad; return `M${XY([p[0] + ux, p[1] + uy])}L${XY([q[0] - ux, q[1] - uy])}`; };
  const band = (p, q, col) => { g.P(segD(p, q), { c: `rt-o c${col}`, dd: false }); g.P(segD(p, q, PAD), { c: `rt-i c${col}`, dd: false }); };
  const bandMP = (f, col, o) => { g.MP((v) => { const [p, q] = f(v); return segD(p, q); }, { ...o, c: `rt-o c${col}` }); g.MP((v) => { const [p, q] = f(v); return segD(p, q, PAD); }, { ...o, c: `rt-i c${col}` }); };
  /* 굽는 막대: P(s)를 따라 [s0, s1]을 k칸. 속은 양 끝에서 PAD만큼 줄인다 */
  const curD = (P, s0, s1, k, pad = 0) => `M${XY(P(s0 + pad))}` + curveC(P, s0 + pad, s1 - pad, k);
  const chainMP = (Pv, s0, s1, k, col, o) => { g.MP((v) => curD(Pv(v), s0, s1, k), { ...o, c: `rt-o c${col}` }); g.MP((v) => curD(Pv(v), s0, s1, k, PAD), { ...o, c: `rt-i c${col}` }); };
  const head = (t1, t2) => { g.T(40, 52, t1, { a: 's', s: 'l', b: true }); g.T(40, 78, t2, { a: 's', s: 's', c: 'mute' }); };
  const opOf = (T, t0, t1, d = 0.3) => {
    const pts = [0, 1]; if (t0 != null) pts.push(t0 / T, (t0 + d) / T); if (t1 != null) pts.push(t1 / T, (t1 + d) / T);
    return { ts: [...new Set(pts.map((a) => +c01(a).toFixed(4)))].sort((a, b) => a - b), op: (v) => (t0 == null ? 1 : c01((v * T - t0) / d)) * (t1 == null ? 1 : 1 - c01((v * T - t1) / d)) };
  };
  const lbl = (T, xy, fn, t0, t1) => g.MG(() => xy, fn, { at: 0, d: T, lin: true, ...opOf(T, t0, t1) });
  const xMark = (x, y1, y2, w = 16) => g.P(`M${x - w} ${y1}L${x + w} ${y2}M${x + w} ${y1}L${x - w} ${y2}`, { c: 's-ink', dd: false });
  const pop = (pts, at) => pts.forEach(([x, y], i) => g.POP('ex', +(+x).toFixed(1), +(+y).toFixed(1), { at: at + 0.08 * i, d: 0.3, hold: 0.5, pulse: true }));
  const okBox = (x, y, w, h, t) => { g.R(x, y, w, h, { r: 10, c: 's-ok f-none' }); g.T(x + w / 2, y - 9, t, { s: 's', b: true, c: 'ok' }); };

  /* 1, 2: 서로 다른 두 DNA. 위 빨강, 아래 파랑 */
  const XA = 190, XB = 810, YT = 250, YB = 350;
  /* 옮겨 가는 조각 [x0, x1]: e가 0에서 1로 가는 동안 왼쪽 끝이 먼저, 오른쪽 끝이 나중에 건너간다 */
  const cross = (x0, x1, yf, yt, e) => [[x0, mix(yf, yt, sm(e / 0.6))], [x1, mix(yf, yt, sm((e - 0.4) / 0.6))]];
  {
    const T = 5.2, xc = 500, e0 = 1.6, e1 = 3.4, ex = (v) => c01((v * T - e0) / (e1 - e0));
    const o = { at: 0, d: T, lin: true, ts: tsOf(T, [[e0, e1, 16]]) };
    g.S(1, () => g.LIVE(() => {
      head('1. Single crossover', 'intermolecular, 곧 서로 다른 두 DNA 사이예요. 비슷한 부분에서 X가 하나 생겨요.');
      band([XA, YT], [xc, YT], 'r'); band([XA, YB], [xc, YB], 'b');
      bandMP((v) => cross(xc, XB, YT, YB, sm(ex(v))), 'r', o); bandMP((v) => cross(xc, XB, YB, YT, sm(ex(v))), 'b', o);
      lbl(T, [0, 0], () => { xMark(xc, YT + 12, YB - 12); g.T(xc + 26, (YT + YB) / 2 + 4, 'X = crossover', { a: 's', s: 's', b: true }); }, 0.3, e0);
      lbl(T, [0, 0], () => okBox(650, YT - 22, 176, YB - YT + 44, '끝이 서로 바뀜'), e1 + 0.3);
      lbl(T, [500, YB + 70], () => g.T(0, 0, 'X가 하나면 교차점 오른쪽의 끝이 서로 바뀌어요', { b: true }), e1 + 0.4);
      g.T(XA - 14, YT + 5, 'DNA 1', { a: 'e', s: 's', b: true, c: 'red' }); g.T(XA - 14, YB + 5, 'DNA 2', { a: 'e', s: 's', b: true, c: 'pen' });
    }), { hlLive: null });
    g.S(1, () => { pop([[xc, YT], [xc, YB]], 1.2); pop([[xc, YT], [xc, YB]], e1 + 0.05); }, { hlLive: null });
  }
  {
    const T = 5.4, xa = 400, xb = 600, e0 = 1.7, e1 = 3.5, ex = (v) => c01((v * T - e0) / (e1 - e0));
    const o = { at: 0, d: T, lin: true, ts: tsOf(T, [[e0, e1, 16]]) };
    g.S(2, () => g.LIVE(() => {
      head('2. Double crossover', 'intermolecular예요. X가 둘이면 두 X 사이의 조각끼리 자리를 바꿔요.');
      band([XA, YT], [xa, YT], 'r'); band([xb, YT], [XB, YT], 'r'); band([XA, YB], [xa, YB], 'b'); band([xb, YB], [XB, YB], 'b');
      bandMP((v) => cross(xa, xb, YT, YB, sm(ex(v))), 'r', o); bandMP((v) => cross(xa, xb, YB, YT, sm(ex(v))), 'b', o);
      lbl(T, [0, 0], () => { xMark(xa, YT + 12, YB - 12); xMark(xb, YT + 12, YB - 12); g.T(500, (YT + YB) / 2 + 4, 'X 둘', { s: 's', b: true }); }, 0.3, e0);
      lbl(T, [0, 0], () => okBox(xa - 16, YT - 22, xb - xa + 32, YB - YT + 44, '가운데만 바뀜'), e1 + 0.3);
      lbl(T, [500, YB + 70], () => g.T(0, 0, 'X가 둘이면 두 교차점 사이, 곧 가운데만 바뀌어요. 양쪽 끝은 그대로예요', { b: true }), e1 + 0.4);
      g.T(XA - 14, YT + 5, 'DNA 1', { a: 'e', s: 's', b: true, c: 'red' }); g.T(XA - 14, YB + 5, 'DNA 2', { a: 'e', s: 's', b: true, c: 'pen' });
    }), { hlLive: null });
    g.S(2, () => { pop([[xa, YT], [xa, YB], [xb, YT], [xb, YB]], 1.2); pop([[xa, YT], [xa, YB], [xb, YT], [xb, YB]], e1 + 0.05); }, { hlLive: null });
  }

  /* 3, 4: 한 DNA. 왼쪽 끝 X0부터 L 110, 반복 r1 70, 사이 구간 260, 반복 r2 70, R 110 */
  const X0 = 190, LEN = 620;
  const legend = (two) => {
    const y = 112;
    band([40, y - 4], [72, y - 4], 'b'); g.T(82, y, '반복 서열', { a: 's', s: 's' });
    band([170, y - 4], [202, y - 4], 'g'); if (two) band([202, y - 4], [234, y - 4], 'h'); g.T(two ? 244 : 212, y, '사이 구간', { a: 's', s: 's' });
    band([330, y - 4], [362, y - 4], 'k'); g.T(372, y, '양쪽의 DNA', { a: 's', s: 's' });
  };
  /* 3: direct repeats. 접히면 사이 구간이 위로 고리(오른쪽 반원 RA, 위로 곧게 70, 왼쪽 반원 RB)가 되고 r2가 r1의 DD 위에 놓인다 */
  {
    const T = 7.0, DY = 380, DD = 34, RA = (190 / PI + DD / 2) / 2, RB = (190 / PI - DD / 2) / 2, AX = X0 + 180, RC = 190 / (2 * PI);
    const CC = [X0 + 480, DY - 74], CR = 330 / (2 * PI);
    const straight = (s) => [X0 + s, DY];
    const loop = (m, y0, ra, rb) => {
      if (m <= PI * ra) { const th = -PI / 2 + m / ra; return [AX + ra * Math.cos(th), y0 - ra - ra * Math.sin(th)]; }
      if (m <= PI * ra + 70) return [AX - (m - PI * ra), y0 - 2 * ra];
      const th = PI / 2 + (m - PI * ra - 70) / rb; return [AX - 70 + rb * Math.cos(th), y0 - 2 * ra + rb - rb * Math.sin(th)];
    };
    const fold = (s) => (s <= 180 ? straight(s) : s <= 440 ? loop(s - 180, DY, RA, RB) : [X0 + 110 + (s - 440), DY - DD]);
    const circ = (sg) => { const a = -PI / 2 + (2 * PI * sg) / 330; return [CC[0] + CR * Math.cos(a), CC[1] - CR * Math.sin(a)]; };
    const t0 = 0.6, t1 = 2.4, x0 = 3.2, x1 = 4.2, c0 = 4.5, c1 = 6.0;
    /* 조각마다 자리 함수. 조각 안에서는 늘 같은 규칙이라 끝에서도 기울기가 맞다 */
    /* 접는 동안 오른쪽을 들어 올려 넘긴다. 곧은 모습과 고리의 윗부분은 방향이 반대라, 들지 않고 섞으면 중간에 뾰족해진다 */
    const bend = (s, e) => { const p = mix2(straight(s), fold(s), e); return [p[0], p[1] - 56 * Math.sin(PI * e) * sm((s - 180) / 260)]; };
    const pos = (name) => (v) => {
      const t = v * T, e = sm((t - t0) / (t1 - t0)), gx = sm((t - x0) / (x1 - x0)), h = sm((t - c0) / (c1 - c0));
      return (s) => {
        if (name === 'r1b') { if (t < c0) return [X0 + s, DY - DD * gx]; const sg = 35 + (s - 145); return mix2([X0 + 110 + sg, DY - DD], circ(sg), h); }
        if (name === 'M') { if (t < x0) return bend(s, e); if (t < c0) return mix2(fold(s), loop(s - 180, DY - DD, RC, RC), gx); return mix2(loop(s - 180, DY - DD, RC, RC), circ(70 + s - 180), h); }
        if (name === 'r2a') { if (t < c0) return bend(s, e); const sg = s - 440; return mix2([X0 + 110 + sg, DY - DD], circ(sg), h); }
        /* r2b, R: 접힌 뒤 내려와 r1a에 이어진다 */
        if (t < x0) return bend(s, e);
        const p = fold(s); return [p[0], mix(DY - DD, DY, gx)];
      };
    };
    const o = { at: 0, d: T, lin: true, ts: tsOf(T, [[t0, t1, 10], [x0, x1, 10], [c0, c1, 10]]) };
    const r2c = (v) => pos('r2a')(v)(475);
    g.S(3, () => g.LIVE(() => {
      head('3. Direct repeats', 'intramolecular, 곧 한 DNA 안이에요. 같은 방향으로 반복된 서열끼리 짝을 지어요.');
      legend(false);
      band(straight(0), straight(110), 'k'); band(straight(110), straight(145), 'b');
      chainMP(pos('r1b'), 145, 180, 2, 'b', o); chainMP(pos('M'), 180, 440, 9, 'g', o); chainMP(pos('r2a'), 440, 475, 2, 'b', o);
      chainMP(pos('r2b'), 475, 510, 1, 'b', o); chainMP(pos('R'), 510, LEN, 1, 'k', o);
      /* 반복의 방향: r1은 접히면 아래로 옮겨 적는다 */
      lbl(T, [X0 + 145, DY - 22], () => g.A(-12, 0, 12, 0, { c: 's-ink' }), null, t0);
      lbl(T, [X0 + 145, DY + 24], () => g.A(-12, 0, 12, 0, { c: 's-ink' }), t1, x0);
      g.MG((v) => { const p = r2c(v); return [p[0], p[1] - 22]; }, () => g.A(-12, 0, 12, 0, { c: 's-ink' }), { ...o, ...opOf(T, null, x0), ts: tsOf(T, [[t0, t1, 10], [x0, x0 + 0.3, 10]]) });
      lbl(T, [X0 + 310, DY - 46], () => g.T(0, 0, '같은 방향으로 반복된 서열 두 개', { s: 's', b: true }), 0.1, t0);
      lbl(T, [X0 + 310, DY + 32], () => g.T(0, 0, '사이 구간', { s: 's', b: true, c: 'ok' }), 0.1, t0);
      lbl(T, [0, 0], () => { xMark(X0 + 145, DY - 9, DY - DD + 9, 12); g.T(X0 + 210, DY - DD - 90, '고리를 만들며 두 반복이 같은 방향으로 겹쳐요', { a: 's', s: 's', b: true }); }, t1 + 0.1, x0 + 0.1);
      lbl(T, [0, 0], () => { g.T(X0 + 145, DY + 58, '반복이 하나만 남은 DNA', { s: 's', b: true }); g.T(CC[0] - 96, DY - 30, '+', { b: true }); g.T(CC[0], CC[1] + CR + 32, '사이 구간과 반복 하나가 원으로', { s: 's', b: true, c: 'ok' }); }, c1);
      lbl(T, [500, DY + 120], () => g.T(0, 0, '사이 구간이 원으로 빠져나와요. 특정 유전자를 genome에서 없앨 때 써요', { b: true }), c1 + 0.2);
    }), { hlLive: null });
    g.S(3, () => { pop([[X0 + 145, DY], [X0 + 145, DY - DD]], x0 - 0.25); pop([[X0 + 145, DY], [X0 + 145, DY - DD]], x1 + 0.05); }, { hlLive: null });
  }
  /* 4: inverted repeats. 굽는 곳 sb(반지름 RH의 반원)가 오른쪽 끝에서 SB1로 오면 r2가 r1의 2RH 위에 같은 x로 놓인다 */
  {
    const T = 7.8, IY = 420, RH = 30, SB1 = 180 + (260 - PI * RH) / 2, YM = IY - RH;
    const roll = (sb) => (s) => {
      if (s <= sb) return [X0 + s, IY];
      const m = s - sb;
      if (m <= PI * RH) { const th = -PI / 2 + m / RH; return [X0 + sb + RH * Math.cos(th), YM - RH * Math.sin(th)]; }
      return [X0 + sb - (m - PI * RH), IY - 2 * RH];
    };
    const t0 = 0.6, t1 = 2.6, f0 = 3.7, f1 = 4.9, u0 = 5.2, u1 = 7.0;
    /* rg: 뒤집히는 조각(r1의 오른쪽 절반부터 r2의 왼쪽 절반까지) */
    const pos = (rg) => (v) => {
      const t = v * T, e = sm((t - t0) / (t1 - t0)), f = sm((t - f0) / (f1 - f0)), un = sm((t - u0) / (u1 - u0));
      return (s) => {
        if (t < f0) return roll(mix(LEN + 1, SB1, e))(s);
        if (t < u0) { const p = roll(SB1)(s); return rg ? [p[0], YM + (p[1] - YM) * Math.cos(PI * f)] : p; }
        return roll(mix(SB1, LEN + 1, un))(rg ? LEN - s : s);
      };
    };
    const ts = tsOf(T, [[t0, t1, 11], [f0, f1, 10], [u0, u1, 11]]);
    const o = { at: 0, d: T, lin: true, ts };
    /* 가닥 옆 off만큼(왼쪽 +, 오른쪽 −) 떨어진 자리. 기울기는 그 조각의 함수로 */
    const side = (P, s, off) => { const a = P(s - 0.5), b = P(s + 0.5), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, p = P(s); return [p[0] + ((b[1] - a[1]) / L) * off, p[1] - ((b[0] - a[0]) / L) * off]; };
    g.S(4, () => g.LIVE(() => {
      head('4. Inverted repeats', 'intramolecular예요. 반대 방향으로 반복된 서열끼리 짝을 지어요.');
      legend(true);
      band([X0, IY], [X0 + 110, IY], 'k'); band([X0 + 110, IY], [X0 + 145, IY], 'b');
      chainMP(pos(true), 145, 180, 3, 'b', o); chainMP(pos(true), 180, 310, 5, 'g', o); chainMP(pos(true), 310, 440, 5, 'h', o); chainMP(pos(true), 440, 475, 3, 'b', o);
      chainMP(pos(false), 475, 510, 3, 'b', o); chainMP(pos(false), 510, LEN, 5, 'k', o);
      /* 사이 구간의 방향(초록 화살표): 처음에는 아래에서 오른쪽. 뒤집을 때는 고리와 같이 뒤집고, 편 뒤에는 아래에서 왼쪽 */
      const arr = (v) => {
        const t = v * T, f = sm((t - f0) / (f1 - f0));
        if (t < f0 || t >= u0) { const P = pos(true)(v); return (s) => side(P, s, t < f0 ? -20 : 20); }
        const P = roll(SB1); return (s) => { const q = side(P, s, -20); return [q[0], YM + (q[1] - YM) * Math.cos(PI * f)]; };
      };
      g.MP((v) => { const Q = arr(v); return `M${XY(Q(205))}` + curveC(Q, 205, 415, 8); }, { ...o, c: 's-ok', m: 'ok' });
      /* 반복의 방향: r1은 →, r2는 ←. 접히면 둘 다 안쪽에서 → */
      lbl(T, [X0 + 145, IY - 20], () => g.A(-12, 0, 12, 0, { c: 's-ink' }), null, f0 - 0.6);
      g.MP((v) => { const P = pos(false)(v), a = side(P, 475, 20), d = [P(475 - 0.5), P(475 + 0.5)], L = Math.hypot(d[1][0] - d[0][0], d[1][1] - d[0][1]) || 1, ux = ((d[1][0] - d[0][0]) / L) * 12, uy = ((d[1][1] - d[0][1]) / L) * 12;
        return `M${XY([a[0] + ux, a[1] + uy])}L${XY([a[0] - ux, a[1] - uy])}`; }, { ...o, ...opOf(T, null, f0 - 0.6), ts: tsOf(T, [[t0, t1, 11], [f0 - 0.6, f0 - 0.3, 10]]), c: 's-ink', m: 'ink' });
      lbl(T, [X0 + 310, IY - 50], () => g.T(0, 0, '반대 방향으로 반복된 서열 두 개', { s: 's', b: true }), 0.1, t0);
      lbl(T, [X0 + SB1 + 60, IY - 2 * RH - 34], () => g.T(0, 0, '접히면 두 반복이 같은 방향으로 위아래에 놓여요', { a: 's', s: 's', b: true }), t1 + 0.1, f0);
      lbl(T, [0, 0], () => xMark(X0 + 145, IY - 10, IY - 2 * RH + 10, 14), f0 - 0.5, f1 + 0.1);
      const rx = X0 + SB1 + RH + 26;
      lbl(T, [0, 0], () => { g.P(`M${rx} ${IY - 2 * RH - 14}C${rx + 26} ${IY - 2 * RH + 6} ${rx + 26} ${IY - 6} ${rx} ${IY + 14}`, { c: 's-ok', m: 'ok', dd: false }); g.T(rx + 34, YM + 4, '180° 뒤집힘', { a: 's', s: 's', b: true, c: 'ok' }); }, f0 - 0.1, f1 + 0.2);
      lbl(T, [0, 0], () => { g.A(X0 + 133, IY - 20, X0 + 157, IY - 20, { c: 's-ink' }); g.A(X0 + 487, IY - 20, X0 + 463, IY - 20, { c: 's-ink' }); }, u1);
      lbl(T, [500, IY + 80], () => g.T(0, 0, '사이 구간이 뒤집혀요. 초록과 주황의 순서, 초록 화살표의 방향이 바뀌었어요', { b: true }), u1 + 0.1);
    }), { hlLive: null });
    g.S(4, () => { pop([[X0 + 145, IY], [X0 + 145, IY - 2 * RH]], f0 - 0.2); pop([[X0 + 145, IY], [X0 + 145, IY - 2 * RH]], f1 + 0.05); }, { hlLive: null });
  }
}, '보충 p.19의 그림을 따라 그렸어요. 빨강과 파랑은 서로 다른 DNA, 파란 짧은 칸은 반복 서열, 초록과 주황은 사이 구간이에요. 단계별로 보면 종류마다 막대가 이어서 움직여요.', {
  src: '슬라이드 10 보충 p.19',
  steps: [
    ['Single crossover', 'intermolecular(서로 다른 두 DNA): 비슷한 부분에서 X가 **하나** 생기면 교차점을 지나 한쪽 끝이 서로 바뀌어요.'],
    ['Double crossover', 'X가 **둘**이면 두 교차점 사이, 곧 가운데만 서로 바뀌어요.'],
    ['Direct repeats', 'intramolecular(한 DNA 안): **같은 방향**으로 반복된 서열끼리 짝을 지어 crossover가 일어나요. 그러면 사이 구간이 고리로 빠져나와요. 특정 유전자를 genome에서 없앨 때 쓰여요.'],
    ['Inverted repeats', '**반대 방향**으로 반복된 서열끼리 짝을 지으면 사이 구간이 뒤집혀 방향이 바뀌어요.'],
  ],
});

/* ───────── 28.5b RecBCD pathway 7단계 (보충 p.20–21, color 슬라이드) ─────────
   2026-12-09 사용자: ‘RecBCD pathway와 Holliday junction 얘도 수정해줘’, ‘특히 1, 2, 3, 4 자르는 위치에 따라 달라지는 거 잘 보이게 해줘’.
   단계별로 움직일 때는 장면 하나에서 이어서 본다(g.LIVE). ‘전체’, ‘빈칸’, 움직임 줄이기는 같은 가닥 함수로 그린 7칸의 정지 그림(CMP)이다.
   파랑은 끊긴 DNA, 빨강은 상동 DNA. 줄은 위에서부터 a(파랑, 3′ ←), b(파랑, 5′ →), c(빨강, 5′ →), d(빨강, 3′ ←).
   u는 DNA를 따라 0(왼쪽 끝)에서 1(오른쪽 끝)이고, 두 DNA에서 같은 u는 같은 서열이다.
   I: RecBCD가 끊긴 자리(br)에서 들어와 Chi까지 두 가닥을 자르며 풀고, 그 뒤로는 a만 잘라 stop에서 멈춘다. b의 [stop, Chi]가 3′ tail.
   II: 빨간 DNA가 아래로 오고, tail이 c 줄로 내려가며 c 가닥이 위로 밀려 D-loop가 된다.
   III: tail과 d 사이에 염기쌍이 생기고 RecA가 떨어진다. 슬라이드 (c)처럼 여기서부터 a는 끝까지, b의 오른쪽은 u5부터 그린다.
   IV: D-loop의 오른쪽 끝(u5)에 nick. 잘린 c 가닥이 b 줄로 올라가 a와 짝을 짓고(strand exchange), 교차점이 x4로 간다. 두 3′ 끝은 Chi, gap은 [Chi, u5].
   V: gap을 메우고 이으면 Holliday junction. S1 = 파랑 [0, u5] + 빨강 [u5, 1](교차점에서 b → c), S2 = 빨강 [0, u5] + 파랑 [u5, 1](c → b).
   VI: RuvA, RuvB가 교차점을 x4에서 x6으로 옮긴다. 색이 바뀌는 u5는 그대로라서 [u5, x6]이 heteroduplex.
   VII: hjres처럼 junction의 복사본 둘이 내려가 RuvC가 왼쪽은 1, 2(교차하는 두 가닥), 오른쪽은 3, 4(바깥 두 가닥)를 자른다. */
const HJ = { us: 0.32, uj: 0.68, k: 0.044, ra: -40, rb: -24, rc: 24, rd: 40, gap: 12 };
/* Holliday junction 한 순간. q = { X0, W, cy, open, th, sep, us, uj, k, sy }: open은 교차점의 반쪽들이 제 줄로 돌아간 정도,
   th는 오른쪽 절반이 돈 각, sep은 두 DNA가 벌어진 정도, sy는 세로 배율. us, uj, k가 없으면 HJ의 것(hjres) */
const hjOf = (q) => {
  const { X0, W, cy } = q, open = q.open || 0, sep = q.sep || 0, cs = Math.cos(q.th || 0), us = q.us ?? HJ.us, uj = q.uj ?? HJ.uj, k = q.k ?? HJ.k, sy = q.sy || 1;
  const Y = (r, right) => { const rr = right ? r * cs : r; return cy + sy * (rr + (Math.abs(rr) > 0.5 ? Math.sign(rr) * HJ.gap * sep : 0)); };
  const P = (u, r, right) => [X0 + u * W, Y(r, right)];
  const S = (u, r0, r1) => r0 + (r1 - r0) * sm((u - uj + k) / (2 * k));
  const line = (u0, u1, r, right) => `M${XY(P(u0, r, right))}L${XY(P(u1, r, right))}`;
  /* 교차하는 가닥의 반쪽: 왼쪽은 [us, uj], 오른쪽은 [uj, 1]. 한가운데(uj)에서 두 가닥이 엇갈린다 */
  const half = (r0, r1, right) => {
    const home = right ? r1 : r0, f = (u) => P(u, mix(S(u, r0, r1), home, open), right);
    return right ? `M${XY(f(uj))}` + curveC(f, uj, uj + k, 2) + `L${XY(P(1, r1, true))}` : `M${XY(P(us, r0, false))}L${XY(P(uj - k, r0, false))}` + curveC(f, uj - k, uj, 2);
  };
  /* aL, dL은 오른쪽에서 왼쪽으로 그린다. 왼쪽 끝이 3′라서 화살촉이 그쪽에 온다 */
  return {
    aL: line(uj, 0, HJ.ra, false), aR: line(uj, 1, HJ.ra, true), dL: line(uj, 0, HJ.rd, false), dR: line(uj, 1, HJ.rd, true),
    bR: line(0, us, HJ.rb, false), cB: line(0, us, HJ.rc, false),
    xbL: half(HJ.rb, HJ.rc, false), xbR: half(HJ.rb, HJ.rc, true), xrL: half(HJ.rc, HJ.rb, false), xrR: half(HJ.rc, HJ.rb, true),
    X: P(uj, 0, false), A: P(uj, HJ.ra, false), D: P(uj, HJ.rd, false),
  };
};
/* hjres는 위 duplex 빨강, 아래 파랑. recbcd는 위가 파랑(끊긴 DNA), 아래가 빨강이고 HJM2는 3′ 끝의 화살촉 */
const HJC = { aL: 's-red', aR: 's-red', dL: 's-pen', dR: 's-pen', bR: 's-red', cB: 's-pen', xbL: 's-pen', xbR: 's-pen', xrL: 's-red', xrR: 's-red' };
const HJC2 = { aL: 's-pen', aR: 's-pen', dL: 's-red', dR: 's-red', bR: 's-pen', cB: 's-red', xbL: 's-red', xbR: 's-red', xrL: 's-pen', xrR: 's-pen' };
const HJM2 = { aL: 'pen', dL: 'red', xbR: 'red', xrR: 'pen' };

const RBQ = { ra: -40, rb: -24, rc: 24, rd: 40, k: 0.025, stop: 0.285, chi: 0.52, br: 0.69, br2: 0.715, u5: 0.555, x4: 0.4, x6: 0.75, drop: 12, top: -2, a0: 0.26, a1: 0.32, f0: 0.5 };
/* q = { X0, W, cy, sy }. 가닥의 높이 y(u)는 cy에서 잰다. sy는 세로 배율(장면은 크게) */
const rbAt = (q, y) => (u) => [q.X0 + u * q.W, q.cy + (q.sy || 1) * y(u)];
/* 가닥 한 조각 [u0, u1]. 휘는 곳 [b0, b1]만 곡선 n칸, 나머지는 곧은 선이라 숫자의 개수가 늘 같다 */
const rbSeg = (q, y, u0, u1, b0, b1, n = 3) => {
  const P = rbAt(q, y), c0 = Math.min(u1, Math.max(u0, b0)), c1 = Math.min(u1, Math.max(c0, b1));
  return `M${XY(P(u0))}L${XY(P(c0))}` + curveC(P, c0, c1, n) + `L${XY(P(u1))}`;
};
const rbLine = (q, r, u0, u1) => { const y = q.cy + (q.sy || 1) * r; return `M${XY([q.X0 + u0 * q.W, y])}L${XY([q.X0 + u1 * q.W, y])}`; };
/* 움직이는 3′ 끝의 화살촉만. 가닥과 따로 나타나고 사라진다 */
const rbTip = (q, y, u) => { const P = rbAt(q, y); return `M${XY(P(u - 0.004))}L${XY(P(u))}`; };
const swp = (u, x, k = RBQ.k) => sm((u - x + k) / (2 * k));
/* 파란 b 가닥: 왼쪽 끝(5′)부터. Xb에서 amp만큼 내려가 tail이 된다 */
const sbY = (Xb, amp) => (u) => RBQ.rb + amp * swp(u, Xb);
const sbPath = (q, Xb, amp, uE) => rbSeg(q, sbY(Xb, amp), 0, uE, Xb - RBQ.k, Xb + RBQ.k);
/* 빨간 c 가닥. s = { rT, a0, a1, fa, dA }: [a0, a1]에서 rT로 오르고, fa만큼 [f0, u5]에서 c 줄로 내려온다(D-loop). dA는 D-loop가 열린 정도 */
const rcY = (s) => (u) => RBQ.rc + (s.rT - RBQ.rc) * (s.dA ?? 1) * (sm((u - s.a0) / (s.a1 - s.a0)) - s.fa * sm((u - RBQ.f0) / (RBQ.u5 - RBQ.f0)));
const rcPath = (q, s, uE, whole) => { const P = rbAt(q, rcY(s)); return `M${XY(P(0))}L${XY(P(s.a0))}` + curveC(P, s.a0, s.a1, 3) + `L${XY(P(RBQ.f0))}` + curveC(P, RBQ.f0, uE, 2) + (whole ? `L${XY(P(1))}` : ''); };
const RC3 = { rT: RBQ.top, a0: RBQ.a0, a1: RBQ.a1, fa: 1 };
const RC4 = { rT: RBQ.rb, a0: RBQ.x4 - RBQ.k, a1: RBQ.x4 + RBQ.k, fa: 0 };
const rcMix = (e) => ({ rT: mix(RC3.rT, RC4.rT, e), a0: mix(RC3.a0, RC4.a0, e), a1: mix(RC3.a1, RC4.a1, e), fa: 1 - e });
/* Holliday junction이 된 뒤의 두 가닥(교차점 X) */
const s1Y = (X) => (u) => RBQ.rb + (RBQ.rc - RBQ.rb) * swp(u, X);
const s2Y = (X) => (u) => RBQ.rc + (RBQ.rb - RBQ.rc) * swp(u, X);
const recaU = (q) => { const n = Math.round((0.175 * q.W) / 17) + 1; return Array.from({ length: n }, (_, i) => 0.325 + (0.175 * i) / (n - 1)); };
const rungU = (q) => { const n = Math.round((0.17 * q.W) / 12) + 1; return Array.from({ length: n }, (_, i) => 0.33 + (0.17 * i) / (n - 1)); };
const rungD = (q, e = () => 1) => { const sy = q.sy || 1, y0 = +(q.cy + sy * RBQ.rc + 4).toFixed(1), len = sy * (RBQ.rd - RBQ.rc) - 8; return rungU(q).map((u, i) => `M${(q.X0 + u * q.W).toFixed(1)} ${y0}V${(y0 + len * e(i)).toFixed(1)}`).join(''); };

def('recbcd', 'RecBCD pathway 7단계와 Holliday junction', 1000, 900, (g) => {
  const { ra, rb, rc, rd, k: K, stop, chi, br, br2, u5, x4, x6, drop } = RBQ;
  g.add('<style>.fx .rb-pl{fill:var(--lime);stroke:var(--ink);stroke-width:1.4}.fx .t-lk{fill:var(--lime-ink)}</style>');
  const ink = (d, c, m) => g.P(d, { c, dd: false, ...(m ? { m } : {}) });
  const dot = (x, y) => g.C(+(+x).toFixed(1), +(+y).toFixed(1), 5.5, { c: 's-ink f-lime', dd: false });
  const pill = (t) => { const w = measure(t, 11.5, true) + 16; g.R(+(-w / 2).toFixed(1), -10, +w.toFixed(1), 20, { r: 10, c: 'rb-pl', dd: false }); g.T(0, 4, t, { s: 's', b: true, c: 'lk' }); };
  const ends = (q, red) => {
    const L = q.X0 - 10, R = q.X0 + q.W + 10;
    [[ra, '3′', '5′'], [rb, '5′', '3′'], ...(red ? [[rc, '5′', '3′'], [rd, '3′', '5′']] : [])].forEach(([r, l, rr]) => { g.T(L, q.cy + r + 4, l, { a: 'e', s: 's', b: true }); g.T(R, q.cy + r + 4, rr, { a: 's', s: 's', b: true }); });
  };
  /* Holliday junction: 위아래 바깥 가닥과 S1, S2 */
  const hj4 = (q, X) => {
    ink(rbLine(q, ra, 1, 0), 's-pen', 'pen'); ink(rbLine(q, rd, 1, 0), 's-red', 'red');
    ink(rbSeg(q, s1Y(X), 0, u5, X - K, X + K), 's-pen'); ink(rbSeg(q, s1Y(X), u5, 1, X - K, X + K), 's-red', 'red');
    ink(rbSeg(q, s2Y(X), 0, u5, X - K, X + K), 's-red'); ink(rbSeg(q, s2Y(X), u5, 1, X - K, X + K), 's-pen', 'pen');
  };

  /* ───── 정지 그림: 단계마다 한 칸, 그 단계가 끝난 모습 ───── */
  const PH = 122, top0 = (k) => 34 + (k - 1) * PH;
  const SIDE = [
    ['RecBCD', ['helicase로 Chi site까지 풀고', 'exonuclease, endonuclease로 3′ tail을 남김'], ['RecBCD protein']],
    ['RecA', ['3′ tail에 붙어 상대 duplex에 침입', 'strand invasion → D-loop'], ['RecA protein']],
    ['base pairing', ['homologous region을 찾아 염기쌍', '그 뒤 RecA가 떨어짐'], ['염기쌍', 'homologous pairing']],
    ['RecA와 SSB', ['D-loop 끝의 nick으로 strand exchange', '점선 = 아직 비어 있는 gap'], ['RecA, SSB', 'RecA + SSB', 'RecA SSB']],
    ['DNA ligase', ['남은 gap을 메우고 봉합', '→ 네 가닥이 엇갈린 Holliday junction'], ['ligase']],
    ['RuvA와 RuvB', ['옛 염기쌍을 끊으며 교차점을 옮김', 'RuvB는 ATP를 쓰는 ATPase'], ['RuvA, RuvB', 'RuvAB', 'RuvA + RuvB']],
    ['RuvC', ['1, 2를 자르면 noncrossover', '3, 4를 자르면 crossover'], ['Ruv C']],
  ];
  const side = (k, [name, desc, alts]) => { const y = top0(k) + 30; g.L(640, y, name, { a: 's', s: 's', b: true, alts }); g.T(640, y + 22, desc[0], { a: 's', s: 's' }); g.T(640, y + 42, desc[1], { a: 's', s: 's', c: 'mute' }); };
  const pic = (k, q, Lf) => {
    const x = (u) => +(q.X0 + u * q.W).toFixed(1), y = (r) => q.cy + r;
    if (k <= 2) { ink(rbLine(q, ra, stop, 0), 's-pen', 'pen'); ink(rbLine(q, ra, br2, 1), 's-pen'); ink(rbLine(q, rb, br2, 1), 's-pen', 'pen'); }
    if (k === 1) {
      ink(sbPath(q, stop, drop, chi), 's-pen', 'pen');
      recaU(q).forEach((u) => dot(x(u), y(rb + drop)));
      g.A(x(chi), y(16), x(chi), y(-4), { c: 's-red', m: 'red' }); g.T(x(chi), y(30), 'Chi', { s: 's', b: true, c: 'red' });
      g.T(x(chi) + 12, y(rb + drop + 4), '3′', { a: 's', s: 's', b: true, c: 'pen' });
      g.T(x((stop + chi) / 2) - 8, y(rb + drop + 26), '3′ tail, RecA가 덮음', { s: 's', b: true, c: 'pen' });
      g.P(`M${x((br + br2) / 2)} ${y(ra - 8)}V${y(rb + 8)}`, { c: 's-mute s-dash', dd: false }); g.T(x((br + br2) / 2), y(rb + 22), 'double-strand break', { s: 's', c: 'mute' });
      ends(q, false);
    } else if (k === 2) {
      ink(sbPath(q, stop, rc - rb, chi), 's-pen', 'pen');
      ink(rcPath(q, RC3, u5, true), 's-red', 'red'); ink(rbLine(q, rd, 1, 0), 's-red', 'red');
      recaU(q).forEach((u) => dot(x(u), y(rc)));
      Lf(x(0.41), y(RBQ.top - 10), 'D-loop', { s: 's', b: true, c: 'red', alts: ['displacement loop'] });
      ends(q, true);
    } else if (k === 3) {
      ink(rbLine(q, ra, 1, 0), 's-pen', 'pen'); ink(sbPath(q, stop, rc - rb, chi), 's-pen', 'pen'); ink(rbLine(q, rb, u5, 1), 's-pen', 'pen');
      ink(rcPath(q, RC3, u5, true), 's-red', 'red'); ink(rbLine(q, rd, 1, 0), 's-red', 'red');
      g.P(rungD(q), { c: 's-thin', dd: false });
      [[0.35, -18], [0.39, -26], [0.43, -16]].forEach(([u, r]) => dot(x(u), y(r)));
      g.T(x(0.36), y(rd + 18), '염기쌍이 생기면 RecA가 떨어짐', { s: 's', c: 'mute' });
      ends(q, true);
    } else if (k === 4) {
      ink(rbLine(q, ra, 1, 0), 's-pen', 'pen'); ink(rbLine(q, rd, 1, 0), 's-red', 'red');
      ink(sbPath(q, x4, rc - rb, chi), 's-pen', 'pen'); ink(rcPath(q, RC4, chi, false), 's-red', 'red');
      ink(rbLine(q, rb, u5, 1), 's-pen', 'pen'); ink(rbLine(q, rc, u5, 1), 's-red', 'red');
      g.P(rbLine(q, rb, chi + 0.012, u5 - 0.004) + rbLine(q, rc, chi + 0.012, u5 - 0.004), { c: 's-mute s-dash', dd: false });
      g.P(`M${x(u5)} ${y(rc - 7)}V${y(rc + 7)}`, { c: 's-red', dd: false });
      g.T(x(u5) + 6, y(rd + 18), 'nick: 아마 RecBCD', { a: 's', s: 's', b: true, c: 'red' });
      g.T(x(x4), y(rd + 18), 'strand exchange', { s: 's', b: true });
      ends(q, true);
    } else if (k === 5) {
      hj4(q, x4);
      Lf(x(x4), y(rd + 18), 'Holliday junction', { s: 's', b: true, alts: ['홀리데이 정션'] });
      ends(q, true);
    } else if (k === 6) {
      hj4(q, x6);
      g.A(x(x4), y(rd + 14), x(x6), y(rd + 14), { c: 's-ok', m: 'ok' }); g.T(x(x4) - 8, y(rd + 18), 'branch migration', { a: 'e', s: 's', b: true, c: 'ok' });
      g.T(x((u5 + x6) / 2 - 0.012), y(4), 'heteroduplex', { s: 's', c: 'mute' });
      ends(q, true);
    } else {
      /* 왼쪽 noncrossover, 오른쪽 crossover. 같은 junction을 다르게 자른 결과 */
      const qa = { X0: q.X0, W: 250, cy: q.cy, us: u5, uj: x6, k: 0.06, open: 1 }, qb = { ...qa, X0: q.X0 + 276, th: PI };
      [qa, qb].forEach((qq) => { const h = hjOf(qq); Object.keys(HJC2).forEach((key) => ink(h[key], HJC2[key], HJM2[key])); });
      g.T(q.X0 + 125, y(rd + 18), 'noncrossover: 가운데만 바뀜', { s: 's', b: true });
      g.T(q.X0 + 401, y(rd + 18), 'crossover: 양쪽 끝이 바뀜', { s: 's', b: true });
    }
  };
  for (let k = 1; k <= 7; k++) {
    g.S(k, () => g.CMP(() => {
      g.T(26, top0(k) + 56, ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][k - 1], { b: true, s: 'l', c: 'red' });
      pic(k, { X0: 64, W: 526, cy: top0(k) + 48 }, (...a) => g.L(...a));
      side(k, SIDE[k - 1]);
      g.N(k, 980, top0(k) + 10);
    }), { hl: [8, top0(k) - 10, 984, PH - 4], hlLive: null, keep: true });
  }

  /* ───── 장면: 단계별로 움직일 때. DNA는 가운데(Q, 세로 1.4배), VII의 두 결과는 아래 ───── */
  const Q = { X0: 80, W: 840, cy: 340, sy: 1.4 }, X = (u) => +(Q.X0 + u * Q.W).toFixed(1), Yc = (r) => +(Q.cy + Q.sy * r).toFixed(1);
  const head = (t1, t2) => { g.T(40, 60, t1, { a: 's', s: 'l', b: true }); g.T(40, 86, t2, { a: 's', s: 's', c: 'mute' }); };
  /* 나타나고(t0) 사라지는(t1) 투명도와 그 칸 */
  const opOf = (T, t0, t1, d = 0.3) => {
    const pts = [0, 1]; if (t0 != null) pts.push(t0 / T, (t0 + d) / T); if (t1 != null) pts.push(t1 / T, (t1 + d) / T);
    return { ts: [...new Set(pts.map((a) => +c01(a).toFixed(4)))].sort((a, b) => a - b), op: (v) => (t0 == null ? 1 : c01((v * T - t0) / d)) * (t1 == null ? 1 : 1 - c01((v * T - t1) / d)) };
  };
  const lbl = (T, xy, fn, t0, t1) => g.MG(() => xy, fn, { at: 0, d: T, lin: true, ...opOf(T, t0, t1) });
  /* 단조로운 f(t)가 target이 되는 t */
  const when = (f, target, ta, tb) => { let lo = ta, hi = tb; const up = f(tb) > f(ta); for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) < target === up) lo = m; else hi = m; } return (lo + hi) / 2; };
  const chiMark = () => { const y = Yc(rb + drop); g.A(X(chi), y + 30, X(chi), y + 9, { c: 's-red', m: 'red' }); g.T(X(chi), y + 44, 'Chi', { s: 's', b: true, c: 'red' }); };
  g.S(1, () => g.LIVE(() => {
    const y = 122;
    g.P(`M40 ${y - 4}H76`, { c: 's-pen', dd: false }); g.T(86, y, '끊긴 DNA', { a: 's', s: 's' });
    g.P(`M190 ${y - 4}H226`, { c: 's-red', dd: false }); g.T(236, y, '짝을 찾는 상동 DNA', { a: 's', s: 's' });
    dot(406, y - 4); g.T(420, y, 'RecA', { a: 's', s: 's' });
    g.P(`M500 ${y - 4}H536`, { c: 's-ink', m: 'ink', dd: false }); g.T(548, y, '화살촉 = 3′ 끝', { a: 's', s: 's' });
  }), { keep: true, hlLive: null });

  /* I: RecBCD가 끊긴 자리에서 Chi까지 두 가닥을 자르며 들어가고, Chi부터는 a만 잘라 stop까지. 지나간 b가 3′ tail이 되고 RecA가 붙는다 */
  {
    const T = 5.0, t0 = 0.5, t1 = 1.7, t2 = 2.2, t3 = 4.0, uB = (br + br2) / 2;
    const tok = (t) => (t < t2 ? mix(uB, chi, sm((t - t0) / (t1 - t0))) : mix(chi, stop, sm((t - t2) / (t3 - t2))));
    const st = (t) => { const u = tok(t), aft = u < chi - 1e-6; return { aE: Math.min(br, u), Xb: aft ? u : 0.2, amp: aft ? drop * sm((chi - u) / (3 * K)) : 0, uE: aft ? chi : Math.min(br, u) }; };
    const o = { at: 0, d: T, lin: true, ts: tsOf(T, [[t0, t1, 12], [t2, t3, 14]]) };
    g.S(1, () => g.LIVE(() => {
      head('I. RecBCD: 3′ tail을 남겨요', '끊긴 끝에서 들어와 두 가닥을 풀며 잘라 내요. Chi site부터는 3′ 끝이 있는 가닥은 남기고 다른 가닥만 잘라요.');
      ends(Q, false);
      g.MP((v) => rbLine(Q, ra, st(v * T).aE, 0), { ...o, c: 's-pen', m: 'pen' });
      g.MP((v) => { const s = st(v * T); return sbPath(Q, s.Xb, s.amp, s.uE); }, { ...o, c: 's-pen', m: 'pen' });
      ink(rbLine(Q, ra, br2, 1), 's-pen'); ink(rbLine(Q, rb, br2, 1), 's-pen', 'pen');
      recaU(Q).forEach((u) => {
        const tu = when(tok, u - 0.03, t2, t3);
        g.MG((v) => { const s = st(v * T); return [X(u), Yc(sbY(s.Xb, s.amp)(u))]; }, () => dot(0, 0), { ...o, ts: tsOf(T, [[t2, t3, 14], [tu, tu + 0.15, 20]]), op: (v) => c01((v * T - tu) / 0.15) });
      });
      chiMark();
      g.T(X(uB), Yc(ra) - 18, 'double-strand break', { s: 's', c: 'mute' });
      lbl(T, [X(chi) + 12, Yc(rb + drop) + 4], () => g.T(0, 0, '3′', { a: 's', s: 's', b: true, c: 'pen' }), 2.4);
      lbl(T, [X((stop + chi) / 2) - 10, Yc(rb + drop) + 30], () => g.T(0, 0, '3′ tail, RecA가 덮어요', { s: 's', b: true, c: 'pen' }), t3);
      g.MG((v) => [X(tok(v * T)), Yc((ra + rb) / 2)], () => pill('RecBCD'), { at: 0, d: T, lin: true, ts: tsOf(T, [[0, 0.3, 10], [t0, t1, 12], [t2, t3, 14], [t3, t3 + 0.3, 10]]), op: (v) => c01((v * T) / 0.3) * (1 - c01((v * T - t3) / 0.3)) });
    }), { hlLive: null });
    g.S(1, () => g.POP('ex', X(chi), Yc(rb), { at: t1, d: 0.3, hold: 0.5, pulse: true }), { hlLive: null });
  }
  /* II: 빨간 DNA가 아래에서 올라오고, tail이 c 줄로 내려가며 c 가닥이 밀려 올라간다(D-loop). tail은 빨간 가닥 밑으로 들어간다 */
  {
    const T = 3.8, tR = 0.9, i0 = 1.0, i1 = 2.4;
    const up = (t) => 90 * (1 - sm(t / tR)), inv = (t) => sm((t - i0) / (i1 - i0)), amp = (t) => mix(drop, rc - rb, inv(t));
    const o = { at: 0, d: T, lin: true, ts: tsOf(T, [[0, tR, 14], [i0, i1, 14]]) };
    const fin = (v) => c01((v * T) / 0.5);
    g.S(2, () => g.LIVE(() => {
      head('II. RecA: strand invasion', 'RecA가 덮은 3′ tail이 상동 DNA로 들어가 짝을 찾아요. 밀려난 빨간 가닥이 D-loop예요.');
      ends(Q, false);
      [[rc, '5′', '3′'], [rd, '3′', '5′']].forEach(([r, l, rr]) => {
        g.MG((v) => [Q.X0 - 10, Yc(r) + 4 + up(v * T)], () => g.T(0, 0, l, { a: 'e', s: 's', b: true }), { ...o, op: fin });
        g.MG((v) => [Q.X0 + Q.W + 10, Yc(r) + 4 + up(v * T)], () => g.T(0, 0, rr, { a: 's', s: 's', b: true }), { ...o, op: fin });
      });
      ink(rbLine(Q, ra, stop, 0), 's-pen', 'pen'); ink(rbLine(Q, ra, br2, 1), 's-pen'); ink(rbLine(Q, rb, br2, 1), 's-pen', 'pen');
      g.MP((v) => sbPath(Q, stop, amp(v * T), chi), { ...o, c: 's-pen', m: 'pen' });
      recaU(Q).forEach((u) => g.MG((v) => [X(u), Yc(sbY(stop, amp(v * T))(u))], () => dot(0, 0), o));
      g.MP((v) => { const t = v * T; return rcPath({ ...Q, cy: Q.cy + up(t) }, { ...RC3, dA: inv(t) }, u5, true); }, { ...o, c: 's-red', m: 'red', op: fin });
      g.MP((v) => rbLine({ ...Q, cy: Q.cy + up(v * T) }, rd, 1, 0), { ...o, c: 's-red', m: 'red', op: fin });
      lbl(T, [0, 0], chiMark, null, 0);
      lbl(T, [X(0.41), Yc(RBQ.top) - 12], () => g.T(0, 0, 'D-loop', { b: true, c: 'red' }), i1);
      lbl(T, [X(0.41), Yc(rd) + 28], () => g.T(0, 0, 'tail이 빨간 가닥 자리로 들어가요', { s: 's', c: 'mute' }), i0 + 0.3);
    }), { hlLive: null });
  }
  /* III: tail과 d 사이에 왼쪽부터 염기쌍이 생기고, 그 자리의 RecA가 차례로 떨어진다. 슬라이드처럼 a는 끝까지, b의 오른쪽은 u5부터 */
  {
    const T = 3.8, z0 = 0.2, z1 = 1.6, f0 = 2.2;
    const RU = rungU(Q), tr = (i) => z0 + ((z1 - z0) * i) / (RU.length - 1);
    const o = { at: 0, d: T, lin: true };
    g.S(3, () => g.LIVE(() => {
      head('III. Base pairing', 'tail이 homologous region에서 빨간 가닥과 염기쌍을 이루면 RecA가 떨어져요.');
      ends(Q, true);
      ink(rbLine(Q, ra, stop, 0), 's-pen', 'pen'); ink(rbLine(Q, ra, br2, 1), 's-pen'); ink(rbLine(Q, rb, br2, 1), 's-pen', 'pen');
      ink(sbPath(Q, stop, rc - rb, chi), 's-pen', 'pen');
      ink(rcPath(Q, RC3, u5, true), 's-red', 'red'); ink(rbLine(Q, rd, 1, 0), 's-red', 'red');
      g.MP((v) => rungD(Q, (i) => c01((v * T - tr(i)) / 0.15)), { ...o, ts: tsOf(T, [[z0, z1 + 0.15, 20]]), c: 's-thin' });
      g.MP(() => rbLine(Q, ra, stop, br2), { ...o, ...opOf(T, f0, null, 0.7), c: 's-pen' });
      g.MP(() => rbLine(Q, rb, u5, br2), { ...o, ...opOf(T, f0, null, 0.7), c: 's-pen' });
      recaU(Q).forEach((u) => {
        const tl = z0 + ((z1 - z0) * (u - 0.33)) / 0.17 + 0.2;
        g.MG((v) => { const e = sm((v * T - tl) / 0.9); return [X(u) - 30 * e, Yc(rc) - 130 * e]; }, () => dot(0, 0), { ...o, ts: tsOf(T, [[tl, tl + 0.9, 14]]), op: (v) => 1 - c01((v * T - tl - 0.45) / 0.45) });
      });
      lbl(T, [X(0.33) - 14, Yc(ra) - 16], () => g.T(0, 0, 'RecA가 떨어져요', { a: 'e', s: 's', b: true }), 0.7, 2.6);
      lbl(T, [X(0.415), Yc(rd) + 24], () => g.T(0, 0, '염기쌍', { s: 's', b: true }), 0.6);
      lbl(T, [X(0.74), Yc(ra) - 16], () => g.T(0, 0, '슬라이드처럼 여기서부터 파란 DNA의 위 가닥을 끝까지 그려요', { s: 's', c: 'mute' }), f0);
    }), { hlLive: null });
  }
  /* IV: D-loop의 오른쪽 끝에 nick. 잘린 c 가닥이 b 줄로 올라가 a와 짝을 짓고, 교차점이 x4로 옮겨 간다 */
  {
    const T = 4.2, tn = 0.3, m0 = 0.9, m1 = 2.7;
    const mo = (t) => sm((t - m0) / (m1 - m0)), rl = (t) => ({ s: rcMix(mo(t)), uE: mix(u5, chi, mo(t)) });
    const o = { at: 0, d: T, lin: true, ts: tsOf(T, [[m0, m1, 14]]) };
    g.S(4, () => g.LIVE(() => {
      head('IV. Nick과 strand exchange', 'D-loop의 끝에 nick이 생겨요. 잘린 빨간 가닥이 위의 파란 가닥과 짝을 지어요(RecA, SSB).');
      ends(Q, true);
      ink(rbLine(Q, ra, 1, 0), 's-pen', 'pen'); ink(rbLine(Q, rd, 1, 0), 's-red', 'red');
      ink(rbLine(Q, rb, u5, 1), 's-pen', 'pen'); ink(rbLine(Q, rc, u5, 1), 's-red', 'red');
      g.MP(() => rungD(Q), { ...o, ...opOf(T, null, 0.4), c: 's-thin' });
      g.MP((v) => sbPath(Q, mix(stop, x4, mo(v * T)), rc - rb, chi), { ...o, c: 's-pen', m: 'pen' });
      g.MP((v) => { const r = rl(v * T); return rcPath(Q, r.s, r.uE, false); }, { ...o, c: 's-red' });
      g.MP((v) => { const r = rl(v * T); return rbTip(Q, rcY(r.s), r.uE); }, { ...o, ts: tsOf(T, [[tn, tn + 0.3, 10], [m0, m1, 14]]), c: 's-red', m: 'red', op: (v) => c01((v * T - tn) / 0.3) });
      g.MP(() => rbLine(Q, rb, chi + 0.012, u5 - 0.004) + rbLine(Q, rc, chi + 0.012, u5 - 0.004), { ...o, ...opOf(T, m1), c: 's-mute s-dash' });
      lbl(T, [0, 0], () => { g.P(`M${X(u5)} ${Yc(rc) - 8}V${Yc(rc) + 8}`, { c: 's-red', dd: false }); g.T(X(u5) + 6, Yc(rd) + 24, 'nick: 아마 RecBCD', { a: 's', s: 's', b: true, c: 'red' }); }, tn);
      lbl(T, [X((chi + u5) / 2), Yc(0) + 4], () => g.T(0, 0, 'gap', { s: 's', c: 'mute' }), m1);
      lbl(T, [X(x4), Yc(rd) + 24], () => g.T(0, 0, 'strand exchange', { s: 's', b: true }), m1 - 0.4);
    }), { hlLive: null });
    g.S(4, () => g.POP('ex', X(u5), Yc(rc), { at: tn, d: 0.3, hold: 0.5, pulse: true }), { hlLive: null });
  }
  /* V: 두 gap을 메우고(각 3′ 끝이 u5까지 자람) 이으면 Holliday junction */
  {
    const T = 3.2, g0 = 0.3, g1 = 1.3, tl = 1.45;
    const uE = (t) => mix(chi, u5, sm((t - g0) / (g1 - g0)));
    const o = { at: 0, d: T, lin: true, ts: tsOf(T, [[g0, g1, 14]]) };
    const tip = { ...o, ts: tsOf(T, [[g0, g1, 14], [tl, tl + 0.25, 10]]), op: (v) => 1 - c01((v * T - tl) / 0.25) };
    g.S(5, () => g.LIVE(() => {
      head('V. DNA ligase: Holliday junction', '남은 gap을 메우고 DNA ligase가 이으면 네 가닥이 엇갈린 Holliday junction이 돼요.');
      ends(Q, true);
      ink(rbLine(Q, ra, 1, 0), 's-pen', 'pen'); ink(rbLine(Q, rd, 1, 0), 's-red', 'red');
      ink(rbSeg(Q, s1Y(x4), u5, 1, x4 - K, x4 + K), 's-red', 'red'); ink(rbSeg(Q, s2Y(x4), u5, 1, x4 - K, x4 + K), 's-pen', 'pen');
      g.MP((v) => rbSeg(Q, s1Y(x4), 0, uE(v * T), x4 - K, x4 + K), { ...o, c: 's-pen' });
      g.MP((v) => rbSeg(Q, s2Y(x4), 0, uE(v * T), x4 - K, x4 + K), { ...o, c: 's-red' });
      g.MP((v) => rbTip(Q, s1Y(x4), uE(v * T)), { ...tip, c: 's-pen', m: 'pen' });
      g.MP((v) => rbTip(Q, s2Y(x4), uE(v * T)), { ...tip, c: 's-red', m: 'red' });
      lbl(T, [X((chi + u5) / 2), Yc(0) + 4], () => g.T(0, 0, 'gap', { s: 's', c: 'mute' }), null, g0);
      lbl(T, [X(x4), Yc(rd) + 26], () => g.T(0, 0, 'Holliday junction', { b: true }), 1.8);
      lbl(T, [X(u5) + 6, Yc(rd) + 26], () => g.T(0, 0, '이은 자리', { a: 's', s: 's', c: 'mute' }), tl, 2.6);
    }), { hlLive: null });
    g.S(5, () => { g.POP('ex', X(u5), Yc(rb), { at: tl, d: 0.3, hold: 0.4, pulse: true }); g.POP('ex', X(u5), Yc(rc), { at: tl + 0.1, d: 0.3, hold: 0.4, pulse: true }); }, { hlLive: null });
  }
  /* VI: RuvA, RuvB가 교차점을 x4에서 x6으로. 색이 바뀌는 u5는 그대로라서 [u5, x6]이 heteroduplex가 된다 */
  {
    const T = 3.8, b0 = 0.6, b1 = 3.0;
    const Xt = (t) => mix(x4, x6, sm((t - b0) / (b1 - b0)));
    const o = { at: 0, d: T, lin: true, ts: tsOf(T, [[b0, b1, 16]]) };
    g.S(6, () => g.LIVE(() => {
      head('VI. RuvA와 RuvB: branch migration', '옛 염기쌍을 끊으며 교차점을 옮겨요. RuvB는 ATP를 쓰는 ATPase예요.');
      ends(Q, true);
      ink(rbLine(Q, ra, 1, 0), 's-pen', 'pen'); ink(rbLine(Q, rd, 1, 0), 's-red', 'red');
      [[s1Y, 0, u5, 's-pen'], [s1Y, u5, 1, 's-red', 'red'], [s2Y, 0, u5, 's-red'], [s2Y, u5, 1, 's-pen', 'pen']].forEach(([fy, u0, u1, c, m]) =>
        g.MP((v) => { const xx = Xt(v * T); return rbSeg(Q, fy(xx), u0, u1, xx - K, xx + K); }, { ...o, c, ...(m ? { m } : {}) }));
      g.MG((v) => [X(Xt(v * T)), Yc(ra) - 26], () => pill('RuvA, RuvB'), { ...o, ts: tsOf(T, [[0.2, 0.5, 10], [b0, b1, 16], [b1 + 0.2, b1 + 0.5, 10]]), op: (v) => c01((v * T - 0.2) / 0.3) * (1 - c01((v * T - b1 - 0.2) / 0.3)) });
      lbl(T, [0, 0], () => { g.A(X(x4), Yc(rd) + 22, X(x6), Yc(rd) + 22, { c: 's-ok', m: 'ok' }); g.T(X(x4) - 8, Yc(rd) + 26, 'branch migration', { a: 'e', s: 's', b: true, c: 'ok' }); }, b0);
      lbl(T, [0, 0], () => { const yb = Yc(ra) - 12; g.P(`M${X(u5)} ${yb + 4}V${yb}H${X(x6 - K)}V${yb + 4}`, { c: 's-mute', dd: false }); g.T((X(u5) + X(x6 - K)) / 2, yb - 6, 'heteroduplex', { s: 's', c: 'mute' }); }, b1 + 0.4);
    }), { hlLive: null });
  }
  /* VII: hjres처럼 junction의 복사본 둘이 내려간다. 왼쪽은 1, 2(교차하는 두 가닥)를 잘라 noncrossover,
     오른쪽은 3, 4(바깥 두 가닥)를 자르고 오른쪽 절반을 180° 돌려 이어 crossover */
  {
    const T = 7.4, B = 2.2, kp = K * Q.W, sy = Q.sy, gp = HJ.gap;
    const OA = { X0: 40, W: 430, cy: 650 }, OB = { X0: 510, W: 430, cy: 650 };
    const at = (O, m) => { const W = mix(Q.W, O.W, m); return { X0: mix(Q.X0, O.X0, m), W, cy: mix(Q.cy, O.cy, m), sy, us: u5, uj: x6, k: kp / W }; };
    const stA = (v) => { const t = v * T; return hjOf({ ...at(OA, sm(t / 0.9)), open: sm((t - 1.5) / 0.9), sep: sm((t - 2.6) / 0.6) }); };
    const stB = (v) => { const t = v * T - B; return hjOf({ ...at(OB, sm(t / 0.9)), th: PI * sm((t - 1.5) / 1.3), open: sm((t - 3.0) / 0.6), sep: sm((t - 3.8) / 0.6) }); };
    const draw = (st, ts) => Object.keys(HJC2).forEach((key) => g.MP((v) => st(v)[key], { at: 0, d: T, lin: true, ts, c: HJC2[key], ...(HJM2[key] ? { m: HJM2[key] } : {}) }));
    const TOP = { ...Q, us: u5, uj: x6, k: K }, hA = hjOf({ ...at(OA, 1), open: 1 }), hB = hjOf({ ...at(OB, 1), open: 1 });
    const endBox = (O) => { const x = O.X0 + (x6 + kp / O.W + 0.02) * O.W, h = sy * (rd + gp) + 12; return [x - 8, O.cy - h, O.X0 + O.W - x + 16, 2 * h]; };
    const rvA = g.ACT({ t: 'RuvC', c: 'lime', pill: true }, OA.X0 + (x6 - 0.13) * OA.W, OA.cy, { hide: true });
    const rvB = g.ACT({ t: 'RuvC', c: 'lime', pill: true }, OB.X0 + (x6 - 0.13) * OB.W, OB.cy, { hide: true });
    g.S(7, () => g.LIVE(() => {
      head('VII. RuvC: resolution', '어느 두 가닥을 자르느냐에 따라 결과가 갈려요. 1, 2를 자르면 noncrossover, 3, 4를 자르면 crossover예요.');
      ends(Q, true);
      const h = hjOf(TOP); Object.keys(HJC2).forEach((key) => ink(h[key], HJC2[key], HJM2[key]));
      const { X: Xp, A, D } = h;
      g.A(Xp[0] - 46, Xp[1], Xp[0] - 12, Xp[1], { c: 's-ink' }); g.T(Xp[0] - 52, Xp[1] + 5, '1', { a: 'e', b: true });
      g.A(Xp[0] + 46, Xp[1], Xp[0] + 12, Xp[1], { c: 's-ink' }); g.T(Xp[0] + 52, Xp[1] + 5, '2', { a: 's', b: true });
      g.A(A[0], A[1] - 28, A[0], A[1] - 6, { c: 's-ink' }); g.T(A[0], A[1] - 33, '3', { b: true });
      g.A(D[0], D[1] + 28, D[0], D[1] + 6, { c: 's-ink' }); g.T(D[0], D[1] + 44, '4', { b: true });
      g.T(X(0.25), Yc(ra) - 18, '1, 2 = 교차하는 안쪽 두 가닥, 3, 4 = 바깥 두 가닥', { s: 's', b: true });
      draw(stA, tsOf(T, [[0, 0.9, 12], [1.5, 2.4, 12], [2.6, 3.2, 12]]));
      draw(stB, tsOf(T, [[B, B + 0.9, 12], [B + 1.5, B + 2.8, 16], [B + 3.0, B + 3.6, 12], [B + 3.8, B + 4.4, 12]]));
      /* 왼쪽: 1, 2를 자른다 */
      const lab12 = { at: 0, d: T, lin: true, ...opOf(T, 1.0, 2.5, 0.25) };
      g.MG(() => [hA.X[0] - 16, hA.X[1] + 5], () => g.T(0, 0, '1', { a: 'e', s: 's', b: true }), lab12);
      g.MG(() => [hA.X[0] + 16, hA.X[1] + 5], () => g.T(0, 0, '2', { a: 's', s: 's', b: true }), lab12);
      lbl(T, [0, 0], () => { g.A(Xp[0] - 70, D[1] + 56, 250, OA.cy - 104, { c: 's-ink' }); g.T(400, D[1] + 92, '(a) 1, 2를 자르면', { a: 'e', s: 's', b: true }); }, 0.6);
      lbl(T, [0, 0], () => {
        const [bx, by, bw, bh] = endBox(OA); g.R(+bx.toFixed(1), +by.toFixed(1), +bw.toFixed(1), +bh.toFixed(1), { r: 8, c: 's-ok f-none' }); g.T(+(bx + bw / 2).toFixed(1), +(by - 8).toFixed(1), '끝은 그대로', { s: 's', b: true, c: 'ok' });
        const p0 = +(OA.X0 + u5 * OA.W).toFixed(1), p1 = +(OA.X0 + x6 * OA.W).toFixed(1), py = +(OA.cy + sy * (ra - gp) - 10).toFixed(1);
        g.P(`M${p0} ${py + 4}V${py}H${p1}V${py + 4}`, { c: 's-mute', dd: false }); g.T((p0 + p1) / 2, py - 6, 'patch', { s: 's', c: 'mute' });
        g.T(OA.X0 + OA.W / 2, OA.cy + 104, 'noncrossover', { b: true }); g.T(OA.X0 + OA.W / 2, OA.cy + 124, '양쪽 끝은 그대로, 가운데 patch만 바뀌어요', { s: 's' });
      }, 3.2);
      /* 오른쪽: 3, 4를 자르고 오른쪽 절반을 돌린다 */
      const lab34 = { at: 0, d: T, lin: true, ...opOf(T, B + 1.0, B + 3.6, 0.2) };
      g.MG(() => [hB.A[0], hB.A[1] - 12], () => g.T(0, 0, '3', { s: 's', b: true }), lab34);
      g.MG(() => [hB.D[0], hB.D[1] + 22], () => g.T(0, 0, '4', { s: 's', b: true }), lab34);
      const rx = OB.X0 + OB.W + 12;
      lbl(T, [0, 0], () => { g.P(`M${rx} ${OB.cy - 44}C${rx + 24} ${OB.cy - 20} ${rx + 24} ${OB.cy + 20} ${rx} ${OB.cy + 44}`, { c: 's-ok', m: 'ok', dd: false }); g.T(rx + 2, OB.cy - 54, '180°', { s: 's', b: true, c: 'ok' }); }, B + 1.3, B + 2.8);
      lbl(T, [0, 0], () => { g.A(Xp[0] + 60, D[1] + 56, 770, OB.cy - 104, { c: 's-ink' }); g.T(Xp[0] + 74, D[1] + 104, '(b) 3, 4를 자르면', { a: 's', s: 's', b: true }); }, B + 0.6);
      lbl(T, [0, 0], () => {
        const [bx, by, bw, bh] = endBox(OB); g.R(+bx.toFixed(1), +by.toFixed(1), +bw.toFixed(1), +bh.toFixed(1), { r: 8, c: 's-ok f-none' }); g.T(+(bx + bw / 2).toFixed(1), +(by - 8).toFixed(1), '끝이 바뀜', { s: 's', b: true, c: 'ok' });
        g.T(OB.X0 + OB.W / 2, OB.cy + 104, 'crossover', { b: true }); g.T(OB.X0 + OB.W / 2, OB.cy + 124, '바깥 가닥을 자르고 오른쪽을 180° 돌려 이어요. 양쪽 끝이 바뀌어요', { s: 's' });
      }, B + 4.4);
    }), { hlLive: null });
    g.S(7, () => {
      rvA.show({ at: 0.9 }); rvA.hide({ at: 2.3 });
      g.POP('ex', hA.X[0] - 8, hA.X[1], { at: 1.1, d: 0.3, hold: 0.5, pulse: true }); g.POP('ex', hA.X[0] + 8, hA.X[1], { at: 1.25, d: 0.3, hold: 0.5, pulse: true });
      rvB.show({ at: B + 0.9 }); rvB.hide({ at: B + 1.6 });
      g.POP('ex', hB.A[0], OB.cy + sy * ra, { at: B + 1.1, d: 0.3, hold: 0.5, pulse: true }); g.POP('ex', hB.D[0], OB.cy + sy * rd, { at: B + 1.25, d: 0.3, hold: 0.5, pulse: true });
      g.POP('ex', hB.A[0], OB.cy + sy * (ra - gp), { at: B + 4.4, d: 0.3, hold: 0.5, pulse: true }); g.POP('ex', hB.D[0], OB.cy + sy * (rd + gp), { at: B + 4.5, d: 0.3, hold: 0.5, pulse: true });
    }, { hlLive: null });
  }
}, '보충 p.20–21과 color 슬라이드의 Step I–VII를 따라 그렸어요. 파랑은 끊긴 DNA, 빨강은 짝을 찾는 상동 DNA, 노란 점은 RecA, 화살촉은 3′ 끝이에요. 단계별로 보면 장면 하나에서 이어서 움직이고, VII에서는 1, 2를 자를 때와 3, 4를 자를 때가 나란히 갈려요.', {
  src: '슬라이드 10 보충 p.20–21 · color 슬라이드',
  steps: [
    ['I. RecBCD: 3′ tail', '[[RecBCD]]가 double-stranded break에 붙어 helicase 활성으로 **Chi site**까지 풀어요. 그리고 exonuclease와 endonuclease 활성으로 single-stranded 3′-end tail을 남겨요. 슬라이드 그림에서 이 꼬리의 3′ 끝은 Chi 자리예요. Chi site(crossover hotspot instigator)는 5′-GCTGGTGG-3′이고, E. coli에서 약 5,000 bp마다 있어요.'],
    ['II. RecA: strand invasion', '[[RecA]]가 3′ tail에 붙어 상대 duplex에 밀어 넣어 homologous region을 찾아요. 밀려난 가닥이 [[D-loop]]예요.'],
    ['III. Base pairing', 'RecA가 침입한 가닥의 짝 찾기를 도와 homologous region에서 염기쌍이 생기면, RecA는 떨어져요. 슬라이드처럼 여기서부터는 파란 DNA의 위 가닥을 끝까지 이어 그려요.'],
    ['IV. Nick과 strand exchange', 'D-loop 끝에 nick이 생겨요. 이 nick은 아마 RecBCD가 내요. 잘린 빨간 가닥이 위의 파란 가닥과 짝을 짓고, RecA와 SSB가 이 strand exchange를 도와요. 두 3′ 끝 앞에는 아직 gap이 남아요.'],
    ['V. DNA ligase → Holliday junction', '남은 gap을 메우고 [[DNA ligase]]로 봉합하면 네 가닥이 엇갈린 [[Holliday junction]]이 돼요.'],
    ['VI. Branch migration', '[[RuvA와 RuvB]]가 옛 염기쌍을 끊으며 교차점을 옮겨요. 그림에서는 오른쪽으로 가고, 그만큼 heteroduplex 자리가 바뀌어요. RuvB는 ATP를 쓰는 ATPase예요.'],
    ['VII. RuvC: resolution', '[[RuvC]]가 junction을 잘라 풀어요. 교차하는 두 가닥(1, 2)을 자르면 noncrossover라서 가운데 patch만 바뀌어요. 바깥 두 가닥(3, 4)을 자르고 오른쪽을 180° 돌려 이으면 crossover라서 양쪽 끝이 바뀌어요. 이렇게 DNA를 섞어 환경에 적응하고 진화해요.'],
  ],
});

/* ───────── 28.5b Resolution과 synthetic Holliday junction (보충 p.21) ─────────
   2026-12-09 사용자: ‘특히 1, 2, 3, 4 자르는 위치에 따라 달라지는 거 잘 보이게 해줘’.
   위의 Holliday junction은 그대로 두고, 2단계에는 그 복사본이 왼쪽 아래로 내려가 RuvC가 1, 2(교차하는 두 가닥)를 자른다.
   끊긴 끝은 제 줄로 돌아가 이어진다(noncrossover). 3단계에는 또 하나가 오른쪽 아래로 내려가 3, 4(바깥 두 가닥)를 자른다.
   오른쪽 절반이 180° 돌고(세로로 납작해졌다가 뒤집힘) 교차하던 가닥이 펴지며 끊긴 바깥 가닥이 상대 가닥과 이어진다(crossover).
   가닥은 g.MP라서 ‘전체’와 ‘빈칸’에서는 끝난 모습, 곧 슬라이드처럼 위에 junction, 아래에 두 결과다. */
def('hjres', 'Holliday junction의 resolution과 synthetic Holliday junction', 1000, 640, (g) => {
  const L = (x1, x2, y, c) => { if (x2 > x1) g.P(`M${x1} ${y}H${x2}`, { c, dd: false }); };
  g.add('<style>.fx .s-halo{stroke:var(--half);stroke-width:11;stroke-opacity:.42;fill:none;stroke-linecap:round;stroke-linejoin:round}</style>');
  const TOP = { X0: 250, W: 500, cy: 100 }, OA = { X0: 40, W: 400, cy: 318 }, OB = { X0: 560, W: 400, cy: 318 };
  const fade = (T, t0, t1) => ({ ts: [0, t0 / T, Math.min(1, t1 / T), 1].filter((a, i, s) => i === 0 || a > s[i - 1]), op: (v) => c01((v * T - t0) / (t1 - t0)) });
  const drawHJ = (st, o) => Object.keys(HJC).forEach((key) => (o ? g.MP((v) => st(v)[key], { ...o, c: HJC[key] }) : g.P(st[key], { c: HJC[key], dd: false })));
  g.S(1, () => {
    /* 1, 2는 교차하는 안쪽 두 가닥, 3, 4는 바깥 두 가닥. 차례로 형광펜처럼 칠한다 */
    const T = 3.4, { X0, W, cy } = TOP, { uj, k } = HJ;
    const S = (u, r0, r1) => r0 + (r1 - r0) * sm((u - uj + k) / (2 * k));
    const inner = (r0, r1) => { const f = (u) => [X0 + u * W, cy + S(u, r0, r1)]; return `M${XY(f(0))}L${XY(f(uj - k))}` + curveC(f, uj - k, uj + k, 3) + `L${XY(f(1))}`; };
    const outer = (r) => `M${X0} ${cy + r}L${X0 + W} ${cy + r}`;
    const hl = (t0, t1) => ({ at: 0, d: T, lin: true, ts: tsOf(T, [[t0, t0 + 0.3, 10], [t1, t1 + 0.3, 10]]), op: (v) => c01((v * T - t0) / 0.3) * (1 - c01((v * T - t1) / 0.3)), c: 's-halo' });
    g.MP(() => inner(HJ.rb, HJ.rc), hl(0.3, 1.6)); g.MP(() => inner(HJ.rc, HJ.rb), hl(0.3, 1.6));
    g.MP(() => outer(HJ.ra), hl(1.8, 3.0)); g.MP(() => outer(HJ.rd), hl(1.8, 3.0));
    drawHJ(hjOf(TOP));
    const { X, A, D } = hjOf(TOP);
    g.A(X[0] - 46, X[1], X[0] - 12, X[1], { c: 's-ink' }); g.T(X[0] - 52, X[1] + 4, '1', { a: 'e', b: true });
    g.A(X[0] + 46, X[1], X[0] + 12, X[1], { c: 's-ink' }); g.T(X[0] + 52, X[1] + 4, '2', { a: 's', b: true });
    g.A(A[0], A[1] - 28, A[0], A[1] - 6, { c: 's-ink' }); g.T(A[0], A[1] - 33, '3', { b: true });
    g.A(D[0], D[1] + 28, D[0], D[1] + 6, { c: 's-ink' }); g.T(D[0], D[1] + 43, '4', { b: true });
    g.T(TOP.X0 - 16, TOP.cy + 4, 'Holliday junction', { a: 'e', s: 's', b: true });
    g.T(790, 92, '1, 2 = 교차하는 안쪽 두 가닥', { a: 's', s: 's' }); g.T(790, 114, '3, 4 = 바깥 두 가닥', { a: 's', s: 's' });
    g.N(1, 30, 36);
  }, { hl: [20, 14, 960, 176], keep: true });
  /* 결과 칸: 오른쪽 끝을 네모로 묶어 두 결과를 견준다 */
  const endBox = (O) => { const x = O.X0 + (HJ.uj + HJ.k + 0.02) * O.W; return [x - 8, O.cy + HJ.ra - HJ.gap - 12, O.X0 + O.W - x + 16, 2 * (HJ.rd + HJ.gap + 12)]; };
  const rv2 = g.ACT({ t: 'RuvC', c: 'lime', pill: true }, OA.X0 + (HJ.uj - 0.11) * OA.W, OA.cy, { hide: true });
  const rv3 = g.ACT({ t: 'RuvC', c: 'lime', pill: true }, OB.X0 + (HJ.uj - 0.11) * OB.W, OB.cy, { hide: true });
  g.S(2, () => {
    /* (a) 1, 2를 자름: 교차하던 두 가닥이 끊겨 제 줄로 돌아가 이어진다 → 오른쪽 끝은 그대로 */
    const T = 4.4, mv = (t) => sm(t / 0.9);
    const st = (v) => { const t = v * T, m = mv(t); return hjOf({ X0: mix(TOP.X0, OA.X0, m), W: mix(TOP.W, OA.W, m), cy: mix(TOP.cy, OA.cy, m), open: sm((t - 1.5) / 0.9), sep: sm((t - 2.6) / 0.6) }); };
    drawHJ(st, { at: 0, d: T, lin: true, ts: tsOf(T, [[0, 0.9, 12], [1.5, 2.4, 12], [2.6, 3.2, 12]]) });
    const X = hjOf(OA).X;
    const lab12 = { at: 0, d: T, lin: true, ts: [0, 1.0 / T, 1.3 / T, 2.5 / T, 2.7 / T, 1], op: (v) => c01((v * T - 1.0) / 0.3) * (1 - c01((v * T - 2.5) / 0.2)) };
    g.MG(() => [X[0] - 16, X[1] + 4], () => g.T(0, 0, '1', { a: 'e', s: 's', b: true }), lab12);
    g.MG(() => [X[0] + 16, X[1] + 4], () => g.T(0, 0, '2', { a: 's', s: 's', b: true }), lab12);
    g.MG(() => [0, 0], () => {
      g.A(436, 166, 368, 228, { c: 's-ink' }); g.T(372, 212, '(a) 1, 2를 자름', { a: 'e', s: 's', b: true });
    }, { at: 0, d: T, lin: true, ...fade(T, 0.8, 1.1) });
    g.MG(() => [0, 0], () => {
      g.T(OA.X0 + OA.W / 2, OA.cy + 5, '+', { b: true });
      const [bx, by, bw, bh] = endBox(OA); g.R(bx, by, bw, bh, { r: 8, c: 's-ok f-none' }); g.T(bx + bw / 2, by - 8, '끝은 그대로', { s: 's', b: true, c: 'ok' });
      const p0 = OA.X0 + HJ.us * OA.W, p1 = OA.X0 + HJ.uj * OA.W, py = OA.cy + HJ.ra - HJ.gap - 10;
      g.P(`M${p0} ${py + 4}V${py}H${p1}V${py + 4}`, { c: 's-mute', dd: false }); g.T((p0 + p1) / 2, py - 6, 'patch', { s: 's', c: 'mute' });
    }, { at: 0, d: T, lin: true, ...fade(T, 3.2, 3.6) });
    rv2.show({ at: 0.9 }); rv2.hide({ at: 2.3 });
    g.POP('ex', X[0] - 8, X[1], { at: 1.1, d: 0.3, hold: 0.5, pulse: true }); g.POP('ex', X[0] + 8, X[1], { at: 1.25, d: 0.3, hold: 0.5, pulse: true });
    g.L(240, 404, 'noncrossover', { s: 's', b: true, alts: ['non-crossover'] }); g.T(240, 421, '(heteroduplex 또는 patch)', { s: 's', c: 'mute' });
    g.T(240, 440, '양쪽 끝은 그대로, 가운데만 바뀜', { s: 's', b: true });
    g.N(2, 24, 222);
  }, { hl: [20, 194, 460, 256], keep: true });
  g.S(3, () => {
    /* (b) 3, 4를 자름: 바깥 두 가닥이 끊기고, 오른쪽 절반이 180° 돌아 교차하던 가닥이 펴진다 → 오른쪽 끝이 서로 바뀜 */
    const T = 5.4, mv = (t) => sm(t / 0.9);
    const st = (v) => { const t = v * T, m = mv(t); return hjOf({ X0: mix(TOP.X0, OB.X0, m), W: mix(TOP.W, OB.W, m), cy: mix(TOP.cy, OB.cy, m), th: PI * sm((t - 1.5) / 1.3), open: sm((t - 3.0) / 0.6), sep: sm((t - 3.8) / 0.6) }); };
    drawHJ(st, { at: 0, d: T, lin: true, ts: tsOf(T, [[0, 0.9, 12], [1.5, 2.8, 16], [3.0, 3.6, 12], [3.8, 4.4, 12]]) });
    const { X, A, D } = hjOf(OB);
    g.MG(() => [A[0], A[1] - 12], () => g.T(0, 0, '3', { s: 's', b: true }), { at: 0, d: T, lin: true, ts: [0, 1.0 / T, 1.3 / T, 3.6 / T, 3.8 / T, 1], op: (v) => c01((v * T - 1.0) / 0.3) * (1 - c01((v * T - 3.6) / 0.2)) });
    g.MG(() => [D[0], D[1] + 22], () => g.T(0, 0, '4', { s: 's', b: true }), { at: 0, d: T, lin: true, ts: [0, 1.0 / T, 1.3 / T, 3.6 / T, 3.8 / T, 1], op: (v) => c01((v * T - 1.0) / 0.3) * (1 - c01((v * T - 3.6) / 0.2)) });
    /* 오른쪽 절반이 도는 방향 */
    const rx = OB.X0 + OB.W + 10;
    g.MG(() => [0, 0], () => { g.P(`M${rx} ${OB.cy - 36}C${rx + 22} ${OB.cy - 16} ${rx + 22} ${OB.cy + 16} ${rx} ${OB.cy + 36}`, { c: 's-ok', m: 'ok', dd: false }); g.T(rx + 2, OB.cy - 46, '180°', { s: 's', b: true, c: 'ok' }); },
      { at: 0, d: T, lin: true, ts: [0, 1.3 / T, 1.5 / T, 2.8 / T, 3.0 / T, 1], op: (v) => c01((v * T - 1.3) / 0.2) * (1 - c01((v * T - 2.8) / 0.2)) });
    g.MG(() => [0, 0], () => {
      g.A(644, 166, 712, 228, { c: 's-ink' }); g.T(708, 212, '(b) 3, 4를 자름', { a: 's', s: 's', b: true });
    }, { at: 0, d: T, lin: true, ...fade(T, 0.8, 1.1) });
    g.MG(() => [0, 0], () => {
      g.T(OB.X0 + OB.W / 2, OB.cy + 5, '+', { b: true });
      const [bx, by, bw, bh] = endBox(OB); g.R(bx, by, bw, bh, { r: 8, c: 's-ok f-none' }); g.T(bx + bw / 2, by - 8, '끝이 바뀜', { s: 's', b: true, c: 'ok' });
      g.A(bx + bw - 14, OB.cy - 46, bx + bw - 14, OB.cy + 46, { c: 's-ok', m: 'ok', m0: 'ok' });
    }, { at: 0, d: T, lin: true, ...fade(T, 4.4, 4.8) });
    rv3.show({ at: 0.9 }); rv3.hide({ at: 1.6 });
    g.POP('ex', A[0], A[1], { at: 1.1, d: 0.3, hold: 0.5, pulse: true }); g.POP('ex', D[0], D[1], { at: 1.25, d: 0.3, hold: 0.5, pulse: true });
    g.POP('ex', A[0], A[1] - HJ.gap, { at: 4.4, d: 0.3, hold: 0.5, pulse: true }); g.POP('ex', D[0], D[1] + HJ.gap, { at: 4.5, d: 0.3, hold: 0.5, pulse: true });
    g.L(760, 404, 'crossover', { s: 's', b: true, alts: ['cross-over'] }); g.T(760, 421, '(splice)', { s: 's', c: 'mute' });
    g.T(760, 440, '바깥 가닥을 자르고 오른쪽을 180° 돌려 이음 → 양쪽 끝이 바뀜', { s: 's', b: true });
    g.N(3, 976, 222);
  }, { hl: [520, 194, 460, 256], keep: true });
  g.S(4, () => {
    const Y3 = 480;
    g.R(20, Y3 - 22, 960, 170, { r: 16, c: 's-ink f-paper' });
    lab(g, 200, Y3, 'synthetic Holliday junction', { s: 's' });
    const st = [['1', '3′', '5′', [['s-red', 1]]], ['2', '5′', '3′', [['s-red', 0.5], ['s-pen', 0.5]]], ['3', '5′', '3′', [['s-pen', 0.5], ['s-red', 0.5]]], ['4', '3′', '5′', [['s-pen', 1]]]];
    st.forEach(([n, l, r, segs], i) => { const y = Y3 + 24 + i * 30; g.T(48, y + 4, n, { s: 's', b: true }); g.T(66, y + 4, l, { s: 's', b: true }); let x = 80; segs.forEach(([c, f]) => { L(x, x + 240 * f, y, c); x += 240 * f; }); g.T(330, y + 4, r, { a: 's', s: 's', b: true }); });
    g.A(370, Y3 + 70, 430, Y3 + 70); g.L(400, Y3 + 56, 'anneal', { s: 's', b: true, alts: ['annealing'] });
    const x0 = 460, x1 = 940, xj = 700;
    const ta = Y3 + 44, tb = Y3 + 96, tm = (ta + tb) / 2;
    L(x0, x1, Y3 + 30, 's-red'); L(x0, xj - 16, ta, 's-red'); L(xj + 16, x1, ta, 's-red');
    L(x0, xj - 16, tb, 's-pen'); L(xj + 16, x1, tb, 's-pen'); L(x0, x1, Y3 + 110, 's-pen');
    g.P(`M${xj - 16} ${ta}Q${xj - 6} ${ta} ${xj} ${tm}`, { c: 's-red', dd: false }); g.P(`M${xj} ${tm}Q${xj + 6} ${tb} ${xj + 16} ${tb}`, { c: 's-pen', dd: false });
    g.P(`M${xj - 16} ${tb}Q${xj - 6} ${tb} ${xj} ${tm}`, { c: 's-pen', dd: false }); g.P(`M${xj} ${tm}Q${xj + 6} ${ta} ${xj + 16} ${ta}`, { c: 's-red', dd: false });
    g.T(700, Y3 + 140, '가닥 4개를 섞기만 해도 Holliday junction을 만들 수 있음', { s: 's', b: true });
    /* 가닥 번호가 오른쪽 junction에서 제 가닥의 왼쪽 끝으로 가 붙는다(입자만 있으면 그림이 움직이지 않으므로 배우로) */
    [[Y3 + 30, 0], [ta, -22], [tb, 0], [Y3 + 110, 0]].forEach(([ty, lift], i) => { const sy = Y3 + 24 + i * 30;
      const t = g.ACT({ t: String(i + 1), c: i < 1 ? 'red' : i > 2 ? 'pen' : 'ink', r: 8 }, 352, sy, { hide: true });
      t.go(lift ? [[384, sy + lift], [446, ty]] : [[446, ty]], { at: 0.3 + 0.25 * i, d: 0.9, curve: !!lift, in: true, out: true }); });
    g.POP('ex', xj, tm, { at: 2.0, d: 0.3, hold: 0.8, pulse: true });
    g.N(4, 966, Y3 - 22);
  }, { hl: [12, 452, 976, 182], keep: true });
}, '보충 p.21(color 슬라이드)의 두 그림을 따라 그렸어요. 빨강은 위 duplex, 파랑은 아래 duplex예요. 단계별로 보면 RuvC가 1, 2를 자를 때와 3, 4를 자를 때 결과가 어떻게 갈리는지 움직여 보여요. 초록 네모는 두 결과의 오른쪽 끝을 견주는 곳이에요.', {
  src: '슬라이드 10 보충 p.21 · color 슬라이드',
  steps: [
    ['자를 자리 넷', 'Holliday junction에서 RuvC가 자를 수 있는 곳은 두 쌍이에요. 교차하는 안쪽 두 가닥이 1, 2이고, 바깥 두 가닥이 3, 4예요.'],
    ['(a) 1, 2 → noncrossover', 'RuvC가 1, 2를 자르면 교차하던 두 가닥이 끊겨 각자 제 줄로 돌아가 이어져요. 그래서 양쪽 끝은 원래대로이고, 가운데 짧은 구간(heteroduplex, patch)만 바뀌어요. 이것이 [[noncrossover]]예요.'],
    ['(b) 3, 4 → crossover', 'RuvC가 3, 4를 자르면 바깥 두 가닥이 끊겨요. 오른쪽 절반을 180° 돌려 이으면 교차하던 가닥은 곧게 펴지고, 끊긴 바깥 가닥은 상대 DNA의 가닥과 이어져요. 그래서 양쪽 끝이 서로 바뀌어요. 이것이 [[crossover]](splice)예요. 어느 쪽이 될지는 상황에 따라 달라요.'],
    ['Synthetic Holliday junction', '두 가닥(2, 3)이 반씩 다른 서열인 DNA strand 4개를 섞어 [[anneal]]하면 Holliday junction을 인위적으로 만들 수 있어요.'],
  ],
});

/* ───────── 28.5c Gene conversion (보충 p.22–23 · color 슬라이드 p.3–4) ───────── */
def('geneconv', 'Gene conversion: mismatch repair가 없을 때와 Holliday junction', 1000, 840, (g) => {
  g.add('<style>.fx .gcs{stroke-width:6;stroke-linecap:butt}</style>');
  const B = 's-pen gcs', R = 's-red gcs';
  const bar = (x1, x2, y, c) => g.P(`M${x1} ${y}H${x2}`, { c, dd: false });
  /* 가닥이 y1에서 y2로 건너가는 곳(x 가운데, 폭 24) */
  const xo = (x, y1, y2, c, dir = 1) => g.P(`M${x - 12 * dir} ${y1}C${x} ${y1} ${x} ${y2} ${x + 12 * dir} ${y2}`, { c, dd: false });
  /* 움직임: 칸마다 제 조각(막대, 구슬, 고리). 칸을 건너가지 않는다 */
  const BAR = (c, w) => ({ t: '', cls: `mgc ${c}`, box: [w, 6, 0] });
  const here = (k, x, y) => { const a = g.ACT(k, x, y, { hide: true }); a.show({ at: 0.1 }); return a; };
  const cut = (x, y, at, hold = 0.6) => g.POP('ex', x, y, { at, d: 0.3, hold, pulse: true });
  /* ── 위: mismatch repair가 일할 때와 안 할 때 (p.22 위) ── */
  const duplex = (x, y, top, bot) => { top.forEach(([a, b, c]) => bar(x + a, x + b, y, c)); bot.forEach(([a, b, c]) => bar(x + a, x + b, y + 16, c)); };
  const ALL = (c) => [[0, 180, c]], MID = (o, i) => [[0, 60, o], [60, 120, i], [120, 180, o]];
  g.S(1, () => {
    lab(g, 60, 30, 'mismatch repair가 일하면', { a: 's', s: 's' });
    duplex(60, 70, ALL(B), MID(B, R)); g.T(150, 62, 'A', { b: true, s: 's' }); g.T(150, 102, 'a', { b: true, s: 's' });
    g.A(256, 78, 356, 78); g.T(306, 68, 'Mismatch repair', { s: 's', b: true });
    duplex(380, 70, ALL(B), [[0, 60, B], [120, 180, B]]); g.CMP(() => bar(440, 500, 86, B)); g.T(470, 62, 'A', { b: true, s: 's' }); g.T(470, 102, 'A', { b: true, s: 's' });
    g.A(578, 72, 680, 52); g.T(628, 50, 'Replication', { a: 'e', s: 's' });
    duplex(700, 38, ALL(B), ALL(B)); g.T(890, 50, 'A', { a: 's', b: true, s: 's' });
    duplex(700, 80, ALL(B), ALL(B)); g.T(890, 92, 'A', { a: 's', b: true, s: 's' });
    g.T(800, 124, '고쳐져서 gene conversion 없음', { s: 's', c: 'mute' }); g.N(1, 30, 30);
    /* 섞인 자리(빨강 a)가 고쳐져 파랑(A)이 된다 */
    const fix = here(BAR('mgcr', 60), 470, 86); cut(470, 86, 0.6); fix.as(BAR('mgcb', 60), { at: 0.95 });
  }, { hl: [18, 14, 964, 122], keep: true });
  g.S(2, () => {
    lab(g, 60, 160, 'mismatch repair가 일하지 않으면', { a: 's', s: 's' });
    duplex(60, 196, MID(R, B), ALL(R)); g.T(150, 188, 'A', { b: true, s: 's' }); g.T(150, 228, 'a', { b: true, s: 's' });
    g.A(256, 204, 356, 204); g.T(306, 194, 'No repair', { s: 's', b: true });
    duplex(380, 196, MID(R, B), ALL(R)); g.T(470, 188, 'A', { b: true, s: 's' }); g.T(470, 228, 'a', { b: true, s: 's' });
    g.A(578, 210, 680, 236); g.T(628, 238, 'Replication', { a: 'e', s: 's' });
    duplex(700, 172, MID(R, B), MID(R, B)); g.T(890, 184, 'A', { a: 's', b: true, s: 's' });
    duplex(700, 214, ALL(R), ALL(R)); g.T(890, 226, 'a', { a: 's', b: true, s: 's' });
    g.L(800, 160, 'gene conversion', { s: 's', b: true, c: 'ok', alts: ['gene conversion이 일어남'] }); g.N(2, 30, 160);
    /* 그대로 복제되어 한쪽은 A, 한쪽은 a */
    cut(790, 186, 0.4, 0.8); cut(790, 228, 0.9, 0.8);
  }, { hl: [18, 140, 964, 112], keep: true });
  g.P('M24 270 H976', { c: 's-mute s-dash', dd: false });
  /* ── 아래: Holliday junction으로 일어나는 gene conversion (p.22–23) ── */
  const Y = (y0) => [y0, y0 + 16, y0 + 36, y0 + 52];
  const side = (y0, roman, name, alts, rest) => { g.T(28, y0 + 30, roman, { b: true, c: 'red' }); g.L(560, y0 + 20, name, { a: 's', b: true, alts }); g.T(560, y0 + 42, rest, { a: 's', s: 's', c: 'mute' }); };
  g.S(3, () => {
    const [a, b, c, d] = Y(300);
    lab(g, 560, 298, '파랑 = A locus를 가진 DNA, 빨강 = a locus를 가진 DNA', { a: 's', s: 's' });
    g.P(`M262 288H350`, { c: 's-ink', m: true, m0: true }); g.T(306, 282, 'A/a locus', { s: 's', b: true });
    bar(60, 262, a, B); bar(350, 510, a, B); bar(60, 185, b, B);
    g.P(`M510 ${b}H352C338 ${b} 334 ${c} 320 ${c}H276`, { c: B, dd: false });
    g.P(`M60 ${c}H252C266 ${c} 268 ${b} 282 ${b}H318C332 ${b} 336 ${c} 350 ${c}H510`, { c: R, dd: false });
    bar(60, 510, d, R);
    g.L(560, 320, 'strand invasion 직후', { a: 's', b: true, alts: ['strand invasion'] }); g.T(560, 342, 'RecBCD, RecA로 파란 가닥의 3′ 끝이 빨간 DNA에 들어감', { a: 's', s: 's', c: 'mute' }); g.N(3, 28, 330);
    cut(300, (b + c) / 2, 0.4, 1.0);
  }, { hl: [18, 276, 964, 92], keep: true });
  g.S(4, () => {
    const [a, b, c, d] = Y(400);
    bar(60, 262, a, B); bar(350, 510, a, B); bar(60, 185, b, B);
    g.P(`M510 ${b}H352C338 ${b} 334 ${c} 320 ${c}H306`, { c: B, dd: false });
    g.P(`M60 ${c}H270C284 ${c} 286 ${b} 300 ${b}H318C332 ${b} 336 ${c} 350 ${c}H510`, { c: R, dd: false });
    bar(60, 510, d, R);
    side(400, 'I', 'resection', ['(a) resection'], '침입한 가닥이 일부 잘려 D-loop가 작아짐 → A locus가 없어짐');
    /* 침입한 파란 가닥의 끝(A locus)이 잘려 나간다 */
    const end = here(BAR('mgcb', 30), 291, c); cut(291, c, 0.6); end.hide({ at: 1.0 });
  }, { hl: [18, 384, 964, 84], keep: true });
  g.S(5, () => {
    const [a, b, c, d] = Y(500);
    bar(60, 262, a, B); g.CMP(() => g.P(`M264 ${a}H340`, { c: 's-red s-dash', m: 'red', dd: false })); bar(350, 510, a, B); bar(60, 185, b, B);
    g.P(`M510 ${b}H352C338 ${b} 334 ${c} 320 ${c}H300`, { c: B, dd: false }); g.CMP(() => g.P(`M296 ${c}H210`, { c: 's-red s-dash', m: 'red', dd: false }));
    g.P(`M60 ${c}H190C204 ${c} 206 ${b} 220 ${b}H318C332 ${b} 336 ${c} 350 ${c}H510`, { c: R, dd: false });
    bar(60, 510, d, R);
    side(500, 'II', 'DNA repair synthesis', ['repair synthesis', '(b) DNA repair synthesis'], 'template가 빨강뿐 → a만 복제 → 양쪽에 Holliday junction');
    /* 두 gap을 메우는 새 DNA는 빨간 template를 따라 자란다(빨강 = a) */
    const nb = (x1, x2, y, at) => { const n = Math.round(Math.abs(x2 - x1) / 14) + 1; for (let i = 0; i < n; i++) here({ t: '', cls: 'mbead mbr', r: 4.5 }, +(x1 + ((x2 - x1) * i) / (n - 1)).toFixed(1), y).show({ at: at + 0.12 * i }); };
    nb(268, 340, a, 0.4); nb(294, 214, c, 0.5);
  }, { hl: [18, 484, 964, 84], keep: true });
  g.S(6, () => {
    const [a, b, c, d] = Y(610);
    bar(60, 262, a, B); bar(262, 352, a, R); bar(352, 510, a, B);
    g.P(`M60 ${b}H100C112 ${b} 114 ${c} 126 ${c}H205`, { c: B, dd: false }); bar(205, 300, c, R); g.P(`M300 ${c}H436C448 ${c} 450 ${b} 462 ${b}H510`, { c: B, dd: false });
    g.P(`M60 ${c}H100C112 ${c} 114 ${b} 126 ${b}H436C448 ${b} 450 ${c} 462 ${c}H510`, { c: R, dd: false });
    bar(60, 510, d, R);
    side(610, 'III', 'branch migration', ['(c) branch migration'], 'Holliday junction 둘이 양쪽 바깥으로 옮겨 감');
    /* 교차점 둘이 반대 방향으로 벌어진다 */
    const my = (b + c) / 2;
    g.ACT({ t: '', ring: true, r: 18, cls: 'mring' }, 212, my, { hide: true }).go([[113, my]], { at: 0.3, d: 1.4, in: true });
    g.ACT({ t: '', ring: true, r: 18, cls: 'mring' }, 336, my, { hide: true }).go([[449, my]], { at: 0.3, d: 1.4, in: true });
  }, { hl: [18, 594, 964, 84], keep: true });
  g.S(7, () => {
    const [a, b, c, d] = Y(720);
    bar(60, 258, a, B); bar(258, 352, a, R); bar(352, 510, a, B);
    bar(60, 126, b, B); bar(126, 440, b, R); bar(440, 510, b, B);
    bar(60, 126, c, R); bar(126, 222, c, B); bar(222, 300, c, R); bar(300, 440, c, B); bar(440, 510, c, R);
    bar(60, 510, d, R);
    g.P(`M250 ${d + 18}H306`, { c: 's-ink', m: true, m0: true }); g.T(278, d + 34, 'a', { b: true, s: 's' });
    side(720, 'IV', 'noncrossover', ['(d) resolution (noncrossover)', 'noncrossover resolution', 'resolution'], '자르고 이어 풀면 네 가닥 모두 a locus만 남음 = gene conversion');
    /* 두 교차점을 자르고(noncrossover), 네 가닥의 locus가 모두 a(빨강)인 것을 비춘다 */
    cut(126, (b + c) / 2, 0.3); cut(440, (b + c) / 2, 0.55); cut(278, (a + d) / 2, 1.2, 1.0);
  }, { hl: [18, 704, 964, 116], keep: true });
}, '보충 p.22–23(color 슬라이드 p.3–4)의 그림을 따라 그렸어요. 파랑은 A, 빨강은 a를 가진 DNA예요. 시험에서는 색깔 펜으로 두 DNA를 나눠 그려요.', {
  src: '보충 p.22–23 · color 슬라이드 p.3–4',
  steps: [
    ['정의와 mismatch repair', 'gene conversion은 한 DNA 서열이 다른 서열로 바뀌는 거예요. 비슷하지만 같지 않은 두 서열이 만나면 일어날 수 있어요. mismatch repair가 일하면 섞인 자리(a)를 A로 고쳐서 gene conversion이 일어나지 않아요.'],
    ['Repair가 없으면 gene conversion', 'mismatch repair가 일하지 않으면 A와 a가 각각 template가 되어 복제돼요. 한쪽은 A, 한쪽은 a가 되어, a가 있던 DNA에 A가 들어와 섞인 것처럼 돼요. 그래서 gene conversion은 대개 mismatch repair 없이 일어나요.'],
    ['Strand invasion 직후', 'RecBCD와 RecA로 파란 DNA(A locus)의 3′ 끝이 빨간 DNA(a locus)에 들어간 직후부터 봐요. 여기까지는 Holliday junction의 앞 단계와 같아요.'],
    ['Step I: resection', '침입한 파란 가닥이 일부 잘려 나가(resection) D-loop가 일부 무너져요. 이때 [[A locus]]가 없어지고, 다음 단계에서 메울 gap이 생겨요.'],
    ['Step II: DNA repair synthesis', 'resection으로 생긴 gap과 반대 가닥의 gap을 메워요. template가 빨간 가닥뿐이라 [[a]] locus만 복제돼요. 그러면 양쪽에 Holliday junction이 하나씩 생겨요.'],
    ['Step III: branch migration', '두 Holliday junction이 양쪽 바깥으로 옮겨 가요(branch migration). 왼쪽 것은 왼쪽으로, 오른쪽 것은 오른쪽으로 가서 사이가 넓어져요.'],
    ['Step IV: noncrossover resolution', 'noncrossover로 풀면 네 가닥 모두 a locus만 남아요. A가 a로 바뀐 거예요. “파란색이 없이 전부 다 빨간색으로만 템플릿 DNA가 쓰인다는 거예요.”'],
  ],
});

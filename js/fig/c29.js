/* 29장 단계별 그림: 슬라이드 11의 그림을 따라 그리고, 단계마다 설명을 붙였다 (12/2 수업, p.1–6 위) */
import { def, measure } from './core.js';

/* 그 단계가 시작할 때 제자리에 나타나는 배우 */
const here = (g, k, x, y, at = 0.1) => { const a = g.ACT(k, x, y, { hide: true }); a.show({ at }); return a; };
const pop = (g, x, y, at, hold = 0.6) => g.POP('ex', x, y, { at, d: 0.3, hold, pulse: true });
const RNA = { t: '', cls: 'mbead mbok', r: 5.5 };
const BAD = { t: '', cls: 'mbead mbr', r: 5.5 };
const P = (t, c) => ({ t, c, pill: true });
const DASH = { c: 's-ink s-dash', dd: false };

/* ───────── 29.0 Central dogma (슬라이드 p.2) ───────── */
def('dogma29', 'Central dogma: DNA → RNA → protein', 980, 350, (g) => {
  const box = (x, name, c) => { g.R(x, 110, 220, 100, { r: 18, c: `s-ink ${c}` }); g.T(x + 110, 150, name, { b: true, s: 'xl' }); };
  box(60, 'DNA', 'f-pen'); box(380, 'RNA', 'f-ok'); box(700, 'protein', 'f-lsoft');
  /* 배우: DNA의 유전 정보는 제자리에 남고, 그 사본(mRNA)이 RNA 칸으로, mRNA를 읽어 만든 단백질이 protein 칸으로 간다 */
  const info = g.ACT(P('유전 정보', 'ink'), 170, 182, { hide: true });
  const mrna = g.ACT(P('mRNA', 'ok'), 170, 182, { hide: true });
  const prot = g.ACT(P('protein', 'lime'), 490, 182, { hide: true });
  g.S(1, () => {
    g.P('M130 214C130 276 210 276 210 218', { c: 's-ink', m: true, dd: false });
    g.T(170, 300, 'replication, repair, recombination', { s: 's', b: true }); g.T(170, 320, '(28장)', { s: 's', c: 'mute' }); g.N(1, 40, 110);
    info.show({ at: 0.3 }); pop(g, 170, 182, 0.6);
  }, { hl: [44, 96, 252, 236], keep: true });
  g.S(2, () => {
    g.A(286, 160, 374, 160); g.L(330, 146, 'transcription', { s: 's', b: true });
    g.T(490, 62, 'RNA polymerase', { b: true, c: 'pen' }); g.T(490, 86, 'initiation → elongation → termination', { s: 's', b: true });
    g.N(2, 616, 62);
    mrna.go([[330, 182], [490, 182]], { at: 0.3, d: 1.4, curve: true, in: true });
  }, { hl: [270, 40, 360, 180], keep: true });
  g.S(3, () => {
    [['mRNA', '유전 정보를 담은 template'], ['tRNA', 'amino acid를 ribosome으로'], ['rRNA', 'ribosome을 이룸']].forEach(([t, d], i) => {
      const y = 246 + 34 * i; g.R(392, y - 15, 64, 24, { r: 12, c: 's-ink f-ok' }); g.L(424, y + 2, t, { s: 's', b: true, alts: [{ mRNA: 'messenger RNA', tRNA: 'transfer RNA', rRNA: 'ribosomal RNA' }[t]] });
      g.T(466, y + 2, d, { a: 's', s: 's' });
    });
    g.N(3, 630, 246);
    [0, 1, 2].forEach((i) => pop(g, 424, 245 + 34 * i, 0.3 + 0.35 * i, 0.4));
  }, { hl: [376, 222, 276, 110], keep: true });
  g.S(4, () => {
    g.A(606, 160, 694, 160); g.L(650, 146, 'translation', { s: 's', b: true });
    g.T(810, 246, 'real function', { b: true }); g.T(810, 268, '기능은 단백질에서', { s: 's', c: 'mute' }); g.N(4, 936, 110);
    prot.go([[650, 182], [810, 182]], { at: 0.3, d: 1.4, curve: true, in: true });
  }, { hl: [610, 96, 326, 190] });
}, '슬라이드 p.2의 preface를 그림으로 옮겼어요. 용어는 영어(transcription, translation)로 써요.', {
  src: '슬라이드 11 p.2',
  steps: [
    ['DNA', 'DNA가 하는 일은 [[replication]], repair, recombination이에요. 28장에서 배운 세 가지예요.'],
    ['Transcription: DNA → RNA', 'gene expression을 위해 DNA의 정보를 RNA로 옮겨요([[transcription]]). DNA의 정보는 그대로 남아요. [[RNA polymerase]]가 initiation, elongation, termination을 모두 맡아요.'],
    ['RNA 세 종류', '[[mRNA]]는 유전 정보를 담은 translation의 template예요. tRNA는 amino acid를 ribosome으로 나르고, rRNA는 ribosome을 이뤄요.'],
    ['Translation: RNA → protein', 'RNA의 정보를 읽어 단백질을 만들어요([[translation]]). 진짜 기능(real function)은 단백질에서 나와요.'],
  ],
});

/* ───────── 29.1a 합성 반응: phosphodiester bond (슬라이드 p.2, Figure 29.2) ───────── */
def('rnarxn29', 'RNA 합성 반응: 3′-OH가 NTP의 α phosphate를 공격', 1000, 410, (g) => {
  const Y = 200, TY = 280;
  /* template DNA와 지금까지 만든 RNA */
  g.P(`M70 ${TY}H620`, { c: 's-red', dd: false });
  for (let x = 100; x <= 580; x += 60) g.C(x, TY, 10, { c: 's-red f-red' });
  g.T(52, TY + 4, '3′', { a: 'e', s: 's', b: true, c: 'red' }); g.T(640, TY + 4, '5′', { a: 's', s: 's', b: true, c: 'red' }); g.T(345, TY + 36, 'DNA (template)', { s: 's', b: true, c: 'red' });
  g.P(`M100 ${Y}H280`, { c: 's-ok', dd: false });
  [100, 160, 220, 280].forEach((x) => { g.P(`M${x} ${Y + 12}V${TY - 10}`, { c: 's-thin', dd: false }); g.C(x, Y, 12, { c: 's-ink f-ok' }); });
  g.T(80, Y + 4, '5′', { a: 'e', s: 's', b: true, c: 'ok' }); g.T(190, Y - 24, 'RNA', { s: 's', b: true, c: 'ok' });
  /* Mg²⁺ 두 개(active site) */
  [[300, Y + 46], [326, Y + 46]].forEach(([x, y]) => g.C(x, y, 7, { c: 's-ink f-lime' }));
  /* 배우: 들어오는 NTP = 염기와 ribose(N) + phosphate 셋(α, β, γ) */
  const N = g.ACT({ t: 'N', c: 'ok', r: 12 }, 590, 142, { hide: true });
  const al = g.ACT({ t: 'α', c: 'ink', r: 9 }, 562, 142, { hide: true }), be = g.ACT({ t: 'β', c: 'ink', r: 9 }, 562, 118, { hide: true }), ga = g.ACT({ t: 'γ', c: 'ink', r: 9 }, 562, 94, { hide: true });
  g.S(1, () => {
    g.L(262, Y - 24, '3′-OH', { s: 's', b: true, alts: ["3'-OH", '3′ OH', 'OH'] });
    g.A(110, Y - 46, 250, Y - 46, { c: 's-ok', m: 'ok' }); g.T(180, Y - 58, '5′ → 3′', { s: 's', b: true, c: 'ok' }); g.N(1, 40, Y - 46);
    pop(g, 290, Y - 6, 0.3, 0.8);
  }, { hl: [26, Y - 74, 290, 96] });
  g.S(2, () => {
    g.CMP(() => { g.C(340, Y, 12, { c: 's-ink f-ok' }); g.T(340, Y + 4, 'N', { s: 's', b: true, c: 'ok' }); [['α', Y - 22], ['β', Y - 48], ['γ', Y - 74]].forEach(([t, y]) => { g.C(314, y, 9, { c: 's-ink f-sheet' }); g.T(314, y + 4, t, { s: 's', b: true }); }); });
    g.T(560, 58, 'NTP', { b: true, c: 'ok' }); g.T(560, 76, '(ribonucleoside triphosphate)', { s: 's', c: 'mute' });
    g.T(356, Y - 86, 'α, β, γ = ribose에 가까운 것부터', { a: 's', s: 's', c: 'mute' }); g.N(2, 680, 58);
    /* NTP가 template의 다음 염기 자리로 들어온다 */
    [N, al, be, ga].forEach((a) => a.show({ at: 0.2 }));
    N.go([[340, Y]], { at: 0.5, d: 1.1 }); al.go([[314, Y - 22]], { at: 0.5, d: 1.1 }); be.go([[314, Y - 48]], { at: 0.5, d: 1.1 }); ga.go([[314, Y - 74]], { at: 0.5, d: 1.1 });
  }, { hl: [296, 42, 400, 180] });
  g.S(3, () => {
    g.CMP(() => g.P(`M290 ${Y - 10}Q294 ${Y - 22} 303 ${Y - 22}`, { c: 's-pen', m: 'pen', dd: false }));
    g.L(196, Y - 100, 'phosphodiester bond', { s: 's', b: true, alts: ['phosphodiester'] }); g.P(`M240 ${Y - 90}L304 ${Y - 6}`, { c: 's-thin', dd: false });
    g.T(420, Y - 40, '+ PPᵢ', { a: 's', b: true, c: 'red' }); g.T(420, Y - 20, '(pyrophosphate = β, γ)', { a: 's', s: 's', c: 'mute' }); g.N(3, 590, Y - 40);
    /* 3′-OH가 α를 공격해 이어지고, β와 γ는 하나로 모여 pyrophosphate로 떨어진다 */
    pop(g, 304, Y - 12, 0.3, 0.5);
    al.go([[310, Y]], { at: 0.8, d: 0.5 });
    be.go([[314, Y - 61]], { at: 0.8, d: 0.35 }); ga.go([[314, Y - 61]], { at: 0.8, d: 0.35, out: true });
    be.go([[396, Y - 44]], { at: 1.3, d: 0.8, as: P('PPᵢ', 'red') });
  }, { hl: [150, Y - 120, 470, 140], keep: true });
  g.S(4, () => {
    g.L(342, Y + 50, 'Mg²⁺', { a: 's', s: 's', b: true, alts: ['Mg2+', 'Mg'] }); g.T(372, Y + 50, '× 2', { a: 's', s: 's', b: true });
    g.T(60, Y + 154, 'active site의 Mg²⁺ 두 개가 반응을 도와요', { a: 's', s: 's' }); g.T(60, Y + 176, '이 반응은 thermodynamically favorable', { a: 's', s: 's', b: true, c: 'pen' }); g.N(4, 36, Y + 150);
    /* 떨어져 나간 PPᵢ는 이 단계부터 보이지 않는다 */
    be.hide({ at: 0.1 });
    pop(g, 300, Y + 46, 0.3, 0.5); pop(g, 326, Y + 46, 0.5, 0.5);
  }, { hl: [20, Y + 30, 420, 160], keep: true });
  g.S(5, () => {
    /* ribose 고리: 2′와 3′ 자리에 무엇이 붙었나 */
    const ribose = (cx, cy, two, name, bases) => {
      g.P(`M${cx} ${cy - 30}L${cx + 30} ${cy - 8}L${cx + 18} ${cy + 26}L${cx - 18} ${cy + 26}L${cx - 30} ${cy - 8}Z`, { c: 's-ink f-sheet', dd: false });
      g.T(cx, cy - 36, 'O', { s: 's', b: true }); g.T(cx + 11, cy + 18, '2′', { s: 's', c: 'mute' }); g.T(cx - 11, cy + 18, '3′', { s: 's', c: 'mute' });
      g.P(`M${cx + 18} ${cy + 26}L${cx + 24} ${cy + 48}M${cx - 18} ${cy + 26}L${cx - 24} ${cy + 48}`, { c: 's-ink', dd: false });
      g.T(cx - 26, cy + 64, 'OH', { s: 's', b: true });
      if (two === 'OH') g.L(cx + 26, cy + 64, 'OH', { s: 's', b: true, c: 'ok' }); else g.T(cx + 26, cy + 64, two, { s: 's', b: true, c: 'red' });
      g.T(cx, cy - 58, name, { b: true, c: two === 'OH' ? 'ok' : 'pen' }); g.T(cx, cy + 92, bases, { s: 's', c: 'mute' });
    };
    g.R(690, 70, 290, 300, { r: 18, c: 's-ink f-paper' });
    ribose(770, 180, 'OH', 'NTP (RNA)', 'A, U, G, C'); ribose(900, 180, 'H', 'dNTP (DNA)', 'A, T, G, C');
    g.T(835, 350, '차이는 2′ 탄소의 OH', { s: 's', b: true, c: 'red' }); g.N(5, 968, 70);
    pop(g, 796, 240, 0.3, 0.6); pop(g, 926, 240, 0.6, 0.6);
  }, { hl: [680, 60, 310, 320] });
}, '슬라이드 p.2의 반응을 줄여 그렸어요. 동그라미 N은 염기와 ribose, α, β, γ는 phosphate예요.', {
  src: '슬라이드 11 p.2 · Figure 29.2',
  steps: [
    ['RNA 사슬의 끝은 3′-OH', 'RNA는 template DNA를 따라 5′ → 3′로 자라요. 사슬의 마지막 nucleotide 끝에는 [[3′-OH]]가 있어요.'],
    ['NTP가 들어옴', 'template의 다음 염기와 짝이 맞는 NTP가 들어와요. phosphate 셋은 ribose에 가까운 것부터 α, β, γ예요.'],
    ['3′-OH가 α를 공격', '3′-OH가 [[α]] phosphoryl group을 공격해 phosphodiester bond가 생겨요. β와 γ는 [[pyrophosphate]](PPᵢ)로 떨어져요.'],
    ['Mg²⁺ 두 개', 'RNA polymerase의 active site에는 metal ion [[Mg²⁺]]가 두 개 있어 반응을 도와요. 이 반응은 thermodynamically favorable이에요.'],
    ['NTP vs dNTP', 'NTP는 ribose의 2′와 3′에 모두 OH가 있고, dNTP는 3′에만 있어요. “특히 2번 탄소에 빠져 있느냐 빠져 있지 않느냐가 중요해.”'],
  ],
});

/* ───────── 29.1b RNA polymerase와 transcription bubble (슬라이드 p.3, Table 29.1, Figure 29.3) ───────── */
def('bubble29', 'RNA polymerase와 transcription bubble', 1000, 470, (g) => {
  const T0 = 250, B0 = 282;
  /* RNA polymerase(뒤)와 DNA. bubble 안에서 두 가닥이 벌어진다 */
  g.R(366, 118, 300, 264, { r: 70, c: 's-ink f-lsoft' });
  g.P(`M40 ${T0}H420C446 ${T0} 452 196 480 196H560C588 196 594 ${T0} 620 ${T0}H960`, { c: 's-pen', dd: false });
  g.P(`M40 ${B0}H420C446 ${B0} 452 330 480 330H560C588 330 594 ${B0} 620 ${B0}H960`, { c: 's-red', dd: false });
  for (let x = 60; x < 420; x += 22) g.P(`M${x} ${T0 + 4}V${B0 - 4}`, { c: 's-thin', dd: false });
  for (let x = 632; x < 960; x += 22) g.P(`M${x} ${T0 + 4}V${B0 - 4}`, { c: 's-thin', dd: false });
  g.T(960, T0 - 10, 'coding strand', { a: 'e', s: 's', b: true, c: 'pen' }); g.T(960, B0 + 22, 'template strand', { a: 'e', s: 's', b: true, c: 'red' });
  g.C(568, 306, 7, { c: 's-ink f-lime' }); g.T(554, 290, 'Mg²⁺', { a: 'e', s: 's', b: true });
  /* subunit: 효소 덩어리 둘레의 이름 */
  [['α', 396, 150], ['α', 430, 132], ['β', 640, 150], ['β′', 640, 352], ['ω', 396, 352]].forEach(([t, x, y]) => { g.C(x, y, 15, { c: 's-ink f-sheet' }); g.T(x, y + 5, t, { b: true }); });
  /* 새 RNA가 놓이는 자리: active site(Mg²⁺ 옆)에서 template과 짝을 짓고, 위로 떨어져 나와 효소 밖으로 */
  const SLOT = [[556, 318], [538, 318], [520, 318], [502, 318], [486, 315], [474, 302], [468, 285], [466, 267], [467, 249], [470, 231], [475, 213], [481, 195], [488, 178]];
  g.S(1, () => {
    g.L(516, 104, 'RNA polymerase', { b: true }); g.T(516, 84, 'α2ββ′ω + σ', { b: true, c: 'pen' });
    g.R(250, 132, 70, 30, { r: 15, c: 's-pen f-pen' }); g.T(285, 152, 'σ', { b: true, c: 'pen' }); g.T(285, 182, '시작할 때 돕는 helper', { s: 's', c: 'mute' });
    g.N(1, 612, 84);
    [[396, 150], [430, 132], [640, 150], [640, 352], [396, 352]].forEach(([x, y], i) => pop(g, x, y, 0.2 + 0.2 * i, 0.3));
  }, { hl: [230, 60, 470, 330] });
  g.S(2, () => {
    g.P('M420 404H620', { c: 's-ink', m: true, m0: true, dd: false }); g.L(520, 426, '약 17 bp', { s: 's', b: true, alts: ['17 bp', '17'] });
    g.T(520, 450, 'transcription bubble', { s: 's', b: true }); g.N(2, 646, 426);
    pop(g, 520, 266, 0.3, 1.2);
  }, { hl: [400, 180, 270, 284] });
  g.S(3, () => {
    g.CMP(() => {
      g.P('M556 318H486C472 316 466 300 466 270C466 236 474 206 488 178', { c: 's-ok', dd: false });
      SLOT.slice(0, -1).forEach(([x, y]) => g.C(x, y, 5.5, { c: 's-ok f-ok' }));
      g.R(470, 169, 36, 18, { r: 9, c: 's-ok f-ok' }); g.T(488, 182, 'pppA', { s: 's', b: true, c: 'ok' }); g.T(464, 172, '5′', { a: 'e', s: 's', b: true, c: 'ok' });
    });
    g.T(420, 212, 'RNA (5′ → 3′)', { a: 'e', s: 's', b: true, c: 'ok' }); g.T(710, 412, 'template을 읽고 primer 없이 시작해요', { a: 's', s: 's' }); g.N(3, 690, 408);
    /* 5′ 끝(pppA)이 먼저 나오고, 새 nucleotide는 늘 active site에서 이어져 앞의 것을 밀어낸다 */
    const n = SLOT.length, t0 = 0.3, dt = 0.3, bs = [];
    for (let i = 0; i < n; i++) bs.push(g.ACT(i === 0 ? P('pppA', 'ok') : RNA, ...SLOT[0], { hide: true }));
    bs.forEach((b, i) => { b.show({ at: t0 + dt * i }); for (let k = i + 1; k < n; k++) b.go([SLOT[k - i]], { at: t0 + dt * k, d: dt * 0.8, lin: true }); });
  }, { hl: [430, 150, 160, 190] });
  g.S(4, () => {
    g.A(690, 112, 810, 112, { c: 's-pen', m: 'pen' }); g.T(750, 98, 'bubble이 합성을 따라 이동', { s: 's', b: true, c: 'pen' });
    g.T(750, 140, '앞은 풀리고 뒤는 다시 감겨요', { s: 's' }); g.N(4, 856, 98);
    pop(g, 640, 266, 0.3, 0.5); pop(g, 690, 266, 0.7, 0.5); pop(g, 400, 266, 1.1, 0.5);
  }, { hl: [600, 76, 290, 84] });
}, '슬라이드 p.3의 Figure 29.3을 줄여 그렸어요. 효소 덩어리 안에서 DNA가 약 17 bp 풀리고, 새 RNA는 template strand와 짝을 지어 만들어져요.', {
  src: '슬라이드 11 p.3 · Table 29.1 · Figure 29.3',
  steps: [
    ['RNA polymerase: α2ββ′ω + σ', 'E. coli RNA polymerase는 subunit 5개(α 둘, β, β′, ω)로 된 [[α2ββ′ω]]예요. σ는 늘 붙어 있지 않고 시작할 때 돕는 helper예요.'],
    ['Transcription bubble', 'RNA polymerase는 DNA를 약 [[17]] bp 풀어 transcription bubble을 만들어요. 그 안에서 template를 읽어요.'],
    ['RNA는 5′ → 3′로', 'RNA는 primer 없이 처음부터(de novo) 5′ → 3′로 자라요. 새 RNA의 5′ 끝에는 [[pppA]]나 pppG가 남아요. 5′ 끝에서 시작한다는 증거예요.'],
    ['Bubble은 움직인다', 'bubble은 합성을 따라 이동해요. 앞쪽 DNA는 풀리고, 지나간 뒤쪽은 다시 감겨요. gene이 있는 부분만 한 방향으로 만들어서 Okazaki fragment가 없어요.'],
  ],
});

/* ───────── 29.1d Template strand와 coding strand (슬라이드 p.4, Figure 29.4) ───────── */
def('template29', 'Template strand와 coding strand (Figure 29.4)', 1000, 280, (g) => {
  const UP_T = 'GCATACAACACACC', UP_C = 'CGTATGTTGTGTGG', DN_T = 'TTGCATCCCAGTGTAG', DN_C = 'AACGTAGGGTCACATC', RNAS = 'AACGUAGGGUCACAUC';
  const xu = (i) => 112 + 18 * i, xd = (i) => 112 + 18 * 14 + 12 + 18 * i;
  const YR = 72, YT = 136, YC = 166;
  const row = (y, up, dn, c) => { [...up].forEach((ch, i) => g.T(xu(i), y, ch, { mono: true, b: true, c })); [...dn].forEach((ch, i) => g.T(xd(i), y, ch, { mono: true, b: true, c })); g.T(xu(0) - 20, y, '…', { c }); g.T(xd(15) + 20, y, '…', { c }); };
  /* 오른쪽 이름표와 그 옆의 짧은 설명 */
  const name = (y, s, c, gloss, alts) => { (alts ? g.L : g.T)(700, y, s, { a: 's', b: true, c, alts }); g.T(710 + measure(s, 13, true), y, gloss, { a: 's', s: 's', c: 'mute' }); };
  row(YT, UP_T, DN_T, 'red'); row(YC, UP_C, DN_C, 'pen');
  g.T(xu(0) - 34, YT, '3′', { a: 'e', s: 's', b: true, c: 'red' }); g.T(xd(15) + 34, YT, '5′', { a: 's', s: 's', b: true, c: 'red' });
  g.T(xu(0) - 34, YC, '5′', { a: 'e', s: 's', b: true, c: 'pen' }); g.T(xd(15) + 34, YC, '3′', { a: 's', s: 's', b: true, c: 'pen' });
  const xs = (xu(13) + xd(0)) / 2;
  g.P(`M${xs} ${YR - 22}V${YC + 14}`, { c: 's-ink', dd: false }); g.T(xu(13), YC + 32, '−1', { s: 's', b: true }); g.T(xd(0), YC + 32, '+1', { s: 's', b: true }); g.T(xd(1) + 2, YC + 32, '+2', { s: 's', b: true });
  g.S(1, () => {
    name(YT + 4, 'template strand', 'red', 'antisense, (−)', ['template', 'antisense strand', '(−) strand']);
    name(YC + 4, 'coding strand', 'pen', 'sense, (+)', ['coding', 'sense strand', '(+) strand']);
    g.N(1, 40, YT);
  }, { hl: [60, YT - 20, 930, 70], keep: true });
  g.S(2, () => {
    g.CMP(() => [...RNAS].forEach((ch, i) => g.T(xd(i), YR, ch, { mono: true, b: true, c: 'ok' })));
    g.T(xd(15) + 34, YR, '3′', { a: 's', s: 's', b: true, c: 'ok' }); g.T(xd(0) - 26, YR, '5′', { a: 'e', s: 's', b: true, c: 'ok' });
    name(YR + 4, 'RNA transcript', 'ok', 'template과 complementary'); g.N(2, 40, YR);
    /* template을 읽으며 +1부터 하나씩 짝이 맞는 염기가 붙는다 */
    [...RNAS].forEach((ch, i) => here(g, { t: ch, cls: 'mlet', r: 9 }, xd(i), YR - 3.2, 0.3 + 0.12 * i));
  }, { hl: [60, YR - 26, 930, 46], keep: true });
  g.S(3, () => {
    g.T(500, 230, 'RNA는 coding strand와 서열이 같고, T 자리에 U', { b: true, c: 'pen' }); g.T(500, 254, '읽는 가닥은 template, 서열이 같은 가닥은 coding', { s: 's', c: 'mute' }); g.N(3, 40, 230);
    [4, 9, 14].forEach((i, k) => { pop(g, xd(i), YR - 4, 0.3 + 0.4 * k, 0.5); pop(g, xd(i), YC - 4, 0.45 + 0.4 * k, 0.5); });
  }, { hl: [60, 210, 930, 56] });
}, '슬라이드 p.4의 Figure 29.4 서열을 그대로 옮겼어요. 수업 색은 파랑 coding, 빨강 template, 초록 새 RNA예요.', {
  src: '슬라이드 11 p.4 · Figure 29.4',
  steps: [
    ['두 가닥', '유전 정보 서열을 가진 가닥이 [[coding strand]](sense, +)예요. 그 반대쪽이 template strand(antisense, −)예요.'],
    ['RNA는 template를 읽는다', 'RNA는 [[template strand]]에 complementary하게, +1부터 5′ → 3′로 만들어져요.'],
    ['RNA = coding strand', '그래서 RNA는 coding strand와 서열이 같고, T 자리에 [[U]]가 들어가요. “그렇게 생각하면 틀린다”: 유전 정보를 가진 가닥을 template로 쓰지 않아요.'],
  ],
});

/* ───────── 29.1e Elongation: translocation과 backtracking (슬라이드 p.4, Figure 29.5, 29.6, 29.8) ───────── */
def('elong29', 'RNA elongation: binding, addition, translocation, backtracking', 1000, 450, (g) => {
  const TY = 280, RY = 246, X = (i) => 100 + 40 * i, EX = 295, EY = 248;
  /* template DNA. 단계별에서는 RNA가 구슬(배우)이고, 효소와 active site(Mg²⁺)도 배우로 template을 따라 움직인다 */
  g.P(`M60 ${TY}H940`, { c: 's-red', dd: false });
  for (let i = 0; i <= 20; i++) g.P(`M${X(i)} ${TY}V${TY + 10}`, { c: 's-red', dd: false });
  g.T(960, TY + 4, 'DNA', { a: 's', s: 's', b: true, c: 'red' }); g.T(60, TY + 30, '3′', { s: 's', b: true, c: 'red' }); g.T(940, TY + 30, '5′', { s: 's', b: true, c: 'red' });
  g.P(`M${X(1)} ${TY + 40}H${X(8)}`, { c: 's-ink', m: true, m0: true, dd: false }); g.T((X(1) + X(8)) / 2, TY + 60, 'RNA-DNA hybrid', { s: 's', b: true });
  g.CMP(() => {
    g.R(EX - 175, EY - 48, 350, 96, { r: 40, c: 's-ink f-glass' });
    g.P(`M${X(0)} ${RY}H${X(8)}`, { c: 's-ok', dd: false }); for (let i = 0; i <= 8; i++) g.C(X(i), RY, 5.5, { c: 's-ok f-ok' });
    g.C(X(8) + 20, RY + 22, 7, { c: 's-ink f-lime' });
  });
  g.T(X(0) - 14, RY + 4, '5′', { a: 'e', s: 's', b: true, c: 'ok' }); g.T(X(0), RY - 24, 'RNA', { s: 's', b: true, c: 'ok' });
  g.T(EX, EY - 60, 'RNA polymerase', { s: 's', b: true, c: 'mute' });
  /* 배우: 효소, Mg²⁺(active site), RNA 구슬, 들어오는 NTP */
  const enz = g.ACT({ t: '', cls: 'menz mglass', box: [350, 96, 40] }, EX, EY, { early: true }), mg = g.ACT({ t: '', cls: 'menz', r: 7 }, X(8) + 20, RY + 22, { early: true });
  [0, 1, 2, 3, 4, 5, 6, 7, 8].forEach((i) => g.ACT(RNA, X(i), RY));
  const ntp = g.ACT(P('NTP', 'ok'), X(9), 100, { hide: true }), ppi = g.ACT(P('PPᵢ', 'red'), X(9), RY - 2, { hide: true });
  const bad = g.ACT(P('NTP', 'red'), X(10), 100, { hide: true }), w = g.ACT('w', X(8) + 70, 100, { hide: true });
  /* 오른쪽 목록: 단계마다 한 줄 */
  const item = (k, y, term, gloss) => { g.N(k, 604, y - 4); g.L(624, y, term, { a: 's', s: 's', b: true }); g.T(634 + measure(term, 11.5, true), y, gloss, { a: 's', s: 's', c: 'mute' }); };
  g.S(1, () => {
    item(1, 100, 'nucleotide binding', '새 NTP가 active site로');
    ntp.show({ at: 0.2 }); ntp.go([[X(9), RY]], { at: 0.5, d: 1.0 });
  }, { hl: [588, 82, 372, 28] });
  g.S(2, () => {
    item(2, 132, 'nucleotide addition', '이어 붙이고 PPᵢ를 떼어 냄');
    /* 이어 붙으면 NTP는 RNA 구슬이 되고, PPᵢ가 떨어져 나간다 */
    pop(g, X(8) + 20, RY, 0.3, 0.4); ntp.as(RNA, { at: 0.5 });
    ppi.show({ at: 0.5 }); ppi.go([[X(10) + 20, 150]], { at: 0.7, d: 0.9, out: true });
  }, { hl: [588, 114, 372, 28] });
  g.S(3, () => {
    item(3, 164, 'translocation', '한 칸 옮겨 다음 자리로');
    /* 효소가 template을 따라 한 칸 나아가, 방금 붙인 3′-OH가 active site로 온다 */
    enz.go([[EX + 40, EY]], { at: 0.4, d: 0.9 }); mg.go([[X(9) + 20, RY + 22]], { at: 0.4, d: 0.9 });
  }, { hl: [588, 146, 372, 28] });
  g.S(4, () => {
    item(4, 196, 'backtracking', '틀린 것이 붙으면 거꾸로 한 칸');
    /* 틀린 NTP(빨강)가 붙은 뒤, 효소가 거꾸로 돌아가 RNA의 3′ 끝이 active site 밖으로 밀려난다 */
    bad.show({ at: 0.2 }); bad.go([[X(10), RY]], { at: 0.4, d: 0.8 }); bad.as(BAD, { at: 1.25 }); pop(g, X(10), RY, 1.25, 0.4);
    enz.go([[EX, EY]], { at: 1.7, d: 0.9 }); mg.go([[X(8) + 20, RY + 22]], { at: 1.7, d: 0.9 });
    ntp.go([[X(9) - 2, RY - 14]], { at: 1.7, d: 0.9 }); bad.go([[X(9) + 10, RY - 32]], { at: 1.7, d: 0.9 });
  }, { hl: [588, 178, 372, 28] });
  g.S(5, () => {
    item(5, 228, 'hydrolysis', 'nucleotide 2개를 떼어 냄');
    /* 물이 들어와 phosphodiester bond를 끊으면, 틀린 것과 바로 앞의 것이 함께 떨어진다 */
    w.show({ at: 0.2 }); w.go([[X(8) + 20, RY - 30]], { at: 0.4, d: 0.8, out: true }); pop(g, X(8) + 20, RY - 8, 1.15, 0.4);
    ntp.go([[X(10) + 10, 120]], { at: 1.5, d: 1.0, out: true }); bad.go([[X(11) + 14, 110]], { at: 1.5, d: 1.0, out: true });
  }, { hl: [588, 210, 372, 28] });
  g.S(6, () => {
    g.R(560, 350, 400, 86, { r: 14, c: 's-ink f-paper' });
    g.T(760, 376, 'proofreading에서 떼는 nucleotide', { s: 's', b: true });
    g.T(760, 400, 'DNA polymerase: 틀린 것 1개', { s: 's' }); g.T(760, 422, 'RNA polymerase: 틀린 것 + 바로 앞 것 = 2개', { s: 's', b: true, c: 'red' }); g.N(6, 948, 350);
  }, { hl: [552, 342, 416, 102] });
}, '슬라이드 p.4의 Figure 29.5, 29.6, 29.8을 한 장면으로 이어 그렸어요. 효소가 template을 따라 나아가고(translocation), 틀리면 거꾸로 돌아가요(backtracking).', {
  src: '슬라이드 11 p.4 · Figure 29.5, 29.6, 29.8',
  steps: [
    ['Nucleotide binding', 'RNA polymerase의 metal(Mg²⁺) active site는 RNA 사슬 끝에 있어요. 새 NTP가 그 자리로 들어와요([[nucleotide binding]]).'],
    ['Nucleotide addition', 'NTP를 사슬 끝에 이어 붙이고 [[PPᵢ]]를 떼어 내요(nucleotide addition).'],
    ['Translocation', '다음 반응을 하려면 RNA-DNA hybrid가 한 칸 옮겨 가야 해요. 그래야 방금 붙인 NTP의 3′-OH가 active site로 와요([[translocation]]).'],
    ['Backtracking', '틀린 것이 붙으면 RNA-DNA hybrid가 거꾸로 움직여요([[backtracking]]). proofreading에 아주 중요해요.'],
    ['Hydrolysis: 2개를 뗌', 'metal ion이 옮겨 간 뒤 [[hydrolysis]]로 phosphodiester bond를 끊어 nucleotide 2개를 떼어 내요. 그 자리부터 다시 합성해요.'],
    ['DNA polymerase와 비교', 'DNA polymerase는 틀린 것 1개만 떼지만, RNA polymerase는 틀린 것과 바로 앞의 것까지 [[2]]개를 떼요. “이게 RNA 폴하고 DNA 폴 차이점이야.”'],
  ],
});

/* ───────── 29.1f Promoter (슬라이드 p.5) ───────── */
def('promoter29', 'Promoter: −35, −10, +1과 consensus sequence', 1000, 560, (g) => {
  const DY = 300, X35 = 284, X10 = 606, XS = 780, PX = (X35 + X10) / 2;
  /* DNA와 promoter의 두 motif */
  g.P(`M60 ${DY}H${X35 - 56}`, DASH); g.P(`M${X35 + 56} ${DY}H${X10 - 56}`, DASH); g.P(`M${X10 + 56} ${DY}H940`, DASH);
  g.R(X35 - 56, DY - 16, 112, 32, { r: 8, c: 's-ink f-sheet' }); g.R(X10 - 56, DY - 16, 112, 32, { r: 8, c: 's-ink f-sheet' });
  g.T(40, DY + 5, '5′', { a: 'e', s: 's', b: true }); g.T(960, DY + 5, '3′', { a: 's', s: 's', b: true });
  /* RNA polymerase = 도넛 반쪽. 발 둘이 −35와 −10을 잡는다. (cx, cy)는 아치 가운데 */
  const arch = (cx, cy) => `M${cx - 190} ${cy + 34}L${cx - 190} ${cy - 4}A190 140 0 0 1 ${cx + 190} ${cy - 4}L${cx + 190} ${cy + 34}L${cx + 134} ${cy + 34}L${cx + 134} ${cy - 2}A134 92 0 0 0 ${cx - 134} ${cy - 2}L${cx - 134} ${cy + 34}Z`;
  const CY = DY - 50;
  const pol = g.ACT({ t: '', cls: 'menz msoft', d: arch(0, 0) }, PX, CY - 80, { hide: true });
  const sig = g.ACT({ t: 'σ', cls: 'menz msig', box: [56, 24, 12], ty: 4 }, PX, CY - 88, { hide: true });
  g.S(1, () => {
    g.L(X35, DY + 6, 'TTGACA', { mono: true, b: true }); g.L(X10, DY + 6, 'TATAAT', { mono: true, b: true });
    g.L(X35, DY + 40, '−35', { b: true, alts: ['-35'] }); g.L(X10, DY + 40, '−10', { b: true, alts: ['-10'] });
    g.T(X35, DY + 60, '약 35 bp 앞', { s: 's', c: 'mute' }); g.T(X10, DY + 60, '약 10 bp 앞', { s: 's', c: 'mute' });
    g.P(`M${XS} ${DY}V${DY - 38}H${XS + 40}`, { c: 's-ink', m: true, dd: false }); g.L(XS, DY + 40, '+1', { b: true, alts: ['+ 1'] }); g.T(XS + 48, DY - 34, 'start site', { a: 's', s: 's', b: true });
    g.N(1, 40, 250);
    pop(g, X35, DY, 0.3, 0.5); pop(g, X10, DY, 0.6, 0.5); pop(g, XS, DY - 20, 0.9, 0.5);
  }, { hl: [60, 244, 900, 130], keep: true });
  g.S(2, () => {
    const SEQ = [['A', 'CGTATGTTGTGTGGA'], ['B', 'GCTATGGTTATTTCA'], ['C', 'GTTAACTAGTACGCA'], ['D', 'GTGATACTGAGCACA'], ['E', 'GTTTTCATGCCTCCA']];
    const cx = (i) => 300 + 20 * i, y0 = 412;
    g.T(cx(4.5), y0 - 24, '−10', { s: 's', b: true }); g.T(cx(14), y0 - 24, '+1', { s: 's', b: true });
    SEQ.forEach(([n, sq], r) => { g.T(cx(0) - 24, y0 + 22 * r, `(${n})`, { a: 'e', s: 's', b: true }); [...sq].forEach((ch, i) => { const box = i >= 2 && i <= 7; g.T(cx(i), y0 + 22 * r, ch, { mono: true, b: box, c: box ? 'pen' : 'mute' }); }); });
    g.P(`M${cx(0) - 10} ${y0 + 98}H${cx(14) + 10}`, { c: 's-thin', dd: false });
    [...'TATAAT'].forEach((ch, i) => g.T(cx(2 + i), y0 + 118, ch, { mono: true, b: true, c: 'red' }));
    g.L(640, y0 + 30, 'consensus sequence', { a: 's', b: true }); g.T(640, y0 + 52, '한두 염기씩 달라도 대부분 TATAAT', { a: 's', s: 's', c: 'mute' }); g.N(2, 40, y0);
    [0, 1, 2, 3, 4].forEach((r) => pop(g, cx(4.5), y0 + 22 * r - 4, 0.3 + 0.25 * r, 0.3)); pop(g, cx(4.5), y0 + 114, 1.6, 0.8);
  }, { hl: [230, 380, 700, 168] });
  g.S(3, () => {
    g.CMP(() => { g.P(arch(PX, CY), { c: 's-ink f-lsoft', dd: false }); g.R(PX - 28, CY - 20, 56, 24, { r: 12, c: 's-pen f-pen' }); g.T(PX, CY - 3, 'σ', { b: true, c: 'pen' }); });
    g.T(810, 150, 'RNA polymerase (도넛 반쪽)', { b: true }); g.T(810, 174, '결합 부위 두 개가 −35와 −10을 하나씩 잡아요', { s: 's', c: 'mute' }); g.N(3, 690, 120);
    /* σ가 붙은 RNA polymerase가 내려와 두 곳을 꽉 잡는다 */
    pol.go([[PX, CY]], { at: 0.3, d: 1.2, in: true }); sig.go([[PX, CY - 8]], { at: 0.3, d: 1.2, in: true });
    pop(g, X35, DY - 18, 1.7, 0.5); pop(g, X10, DY - 18, 1.9, 0.5);
  }, { hl: [250, 40, 700, 290], keep: true });
  g.S(4, () => {
    g.T(810, 376, 'transcription은 +1에서 시작', { b: true, c: 'pen' }); g.T(810, 398, '−10 쪽이 풀리고 −35는 이중나선 그대로', { s: 's', c: 'mute' }); g.N(4, 940, 250);
    /* −10 자리가 풀려 open complex가 되고(−35는 그대로), +1에서 합성이 시작된다 */
    pop(g, X10, DY, 0.3, 0.8); pop(g, XS, DY, 0.9, 1.0);
  }, { hl: [540, 244, 420, 170] });
}, '슬라이드 p.5의 promoter 그림과 (A)–(E) 비교를 옮겼어요. 수업의 “도넛 반쪽”을 RNA polymerase 모양으로 그렸어요.', {
  src: '슬라이드 11 p.5',
  steps: [
    ['Promoter의 세 자리', '+1은 RNA 첫 염기 자리(transcription start site)예요. 그 앞쪽(upstream)에 약 10 bp 앞 [[−10]] sequence(TATAAT), 약 35 bp 앞 −35 sequence([[TTGACA]])가 있어요.'],
    ['Consensus sequence', '여러 promoter의 −10을 비교하면 한두 염기씩 달라요. 그래도 대부분 TATAAT라서 [[consensus sequence]]라고 해요.'],
    ['두 곳을 잡는다', 'RNA polymerase(도넛 반쪽)의 결합 부위 두 개가 −35와 −10을 각각 잡아요. 한 곳만 알아보면 틀릴 수 있어서예요. 자리를 잡아 주는 것은 σ예요.'],
    ['+1에서 시작', '−35와 −10은 붙는 자리일 뿐이에요. RNA polymerase가 −10 자리를 풀어 open complex를 만들고, −35는 이중나선으로 남아요. 약 17 bp가 풀린 bubble에서 −10보다 약 10 bp 뒤인 [[+1]]부터 transcription이 시작돼요.'],
  ],
});

/* ───────── 29.1g σ factor (슬라이드 p.5–6, Figure 29.11) ───────── */
def('sigma29', 'σ factor마다 알아보는 promoter (Figure 29.11)', 1000, 440, (g) => {
  const X35 = 270, X10 = 520;
  const row = (y, s35, s10) => {
    g.P(`M60 ${y}H${X35 - 76}`, DASH); g.P(`M${X35 + 76} ${y}H${X10 - 56}`, DASH); g.P(`M${X10 + 56} ${y}H660`, DASH);
    g.R(X35 - 76, y - 15, 152, 30, { r: 8, c: 's-ink f-sheet' }); g.R(X10 - 56, y - 15, 112, 30, { r: 8, c: 's-ink f-sheet' });
    g.T(X35, y + 5, s35, { mono: true, b: true }); g.T(X10, y + 5, s10, { mono: true, b: true }); g.T(44, y + 5, '5′', { a: 'e', s: 's', b: true }); g.T(676, y + 5, '3′', { a: 's', s: 's', b: true });
  };
  g.T(X35, 74, '−35', { b: true }); g.T(X10, 74, '−10', { b: true });
  /* 줄마다 제 σ가 내려와 그 줄의 −35와 −10을 알아본다(다른 줄로 건너가지 않음) */
  const dock = (y, t) => {
    const cx = (X35 + X10) / 2, s = g.ACT({ t, cls: 'menz msig', box: [64, 24, 12], ty: 4 }, 80, y - 40, { hide: true });
    g.CMP(() => { g.R(cx - 32, y - 46, 64, 24, { r: 12, c: 's-pen f-pen' }); g.T(cx, y - 30, t, { s: 's', b: true }); });
    s.show({ at: 0.2 }); s.go([[cx, y - 34]], { at: 0.5, d: 1.0 }); pop(g, X35, y, 1.5, 0.4); pop(g, X10, y, 1.7, 0.4);
  };
  g.S(1, () => {
    row(120, 'TTGACA', 'TATAAT'); g.L(700, 116, 'standard promoter', { a: 's', b: true, alts: ['standard'] }); g.T(700, 138, 'σ70: general', { a: 's', s: 's', b: true, c: 'pen' }); g.N(1, 970, 100);
    dock(120, 'σ70');
  }, { hl: [30, 70, 940, 84], keep: true });
  g.S(2, () => {
    row(220, 'TNNCNCNCTTGAA', 'CCCATNT'); g.L(700, 216, 'heat-shock promoter', { a: 's', b: true, alts: ['heat shock promoter', 'heat-shock'] }); g.T(700, 238, 'σ32: heat shock gene', { a: 's', s: 's', b: true, c: 'pen' }); g.N(2, 970, 200);
    dock(220, 'σ32');
  }, { hl: [30, 170, 940, 84], keep: true });
  g.S(3, () => {
    row(320, 'CTGGGNA', 'TTGCA'); g.L(700, 316, 'nitrogen-starvation promoter', { a: 's', b: true, alts: ['nitrogen starvation promoter', 'nitrogen-starvation'] }); g.T(700, 338, '환경 조건에 맞춘 σ', { a: 's', s: 's', b: true, c: 'pen' }); g.N(3, 970, 300);
    dock(320, 'σ');
  }, { hl: [30, 270, 940, 84], keep: true });
  g.S(4, () => {
    g.R(60, 372, 880, 56, { r: 14, c: 's-ink f-lsoft' });
    g.T(500, 396, 'E. coli의 σ factor는 7가지. σ마다 알아보는 −10, −35 서열이 조금씩 달라요', { s: 's', b: true });
    g.T(500, 418, '그래서 필요할 때 그 gene만 발현돼요. σ가 없으면 붙는 효율이 떨어져 gene expression이 방해받아요', { s: 's' }); g.N(4, 78, 372);
  }, { hl: [52, 364, 896, 72] });
}, '슬라이드 p.6의 Figure 29.11을 옮겼어요. N은 아무 염기나 올 수 있는 자리예요.', {
  src: '슬라이드 11 p.5–6 · Figure 29.11',
  steps: [
    ['σ70: standard promoter', 'σ subunit은 −10, −35 sequence와 interaction해서 RNA polymerase가 promoter를 알아보고 붙게 해요. [[σ70]]은 general σ예요.'],
    ['σ32: heat-shock promoter', '[[σ32]]는 heat-shock gene의 promoter를 알아봐요. −35와 −10 서열이 standard와 달라요.'],
    ['환경에 맞춘 σ', '그 밖의 σ는 nitrogen starvation 같은 환경 조건에 맞춰 일해요. σ마다 알아보는 서열이 조금씩 달라요.'],
    ['정리', 'E. coli의 σ factor는 [[7]]가지예요. σ 덕분에 필요할 때 필요한 gene만 발현돼요. “그래서 시그마 팩터는 꼭 필요합니다.”'],
  ],
});

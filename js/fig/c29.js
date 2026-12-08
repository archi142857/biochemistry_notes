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

/* ═════════ 12/7 마지막 수업 (슬라이드 p.6 아래–19) ═════════
   단계별로 움직일 때는 장면 하나에서 이어서 본다(g.LIVE). 가닥과 RNA는 g.MP, 효소는 g.MG로 옮긴다(28장 RecBCD와 같은 꼴).
   ‘전체’와 ‘빈칸’은 같은 도형 함수로 그린 정지 그림(CMP)이다. */
const XY = (p) => `${(+p[0]).toFixed(1)} ${(+p[1]).toFixed(1)}`;
const mix = (a, b, u) => a + (b - a) * u;
const c01 = (u) => Math.max(0, Math.min(1, u));
const sm = (u) => { u = c01(u); return u * u * (3 - 2 * u); };
const ramp = (t, t0, t1) => sm((t - t0) / (t1 - t0));
/* MP의 칸: 움직이는 구간 [t0, t1, 초당 칸]마다 고르게, 나머지는 0과 T만. v = t/T */
const tsOf = (T, spans) => {
  const s = new Set([0, T]);
  for (const [a, b, n] of spans) { const m = Math.max(1, Math.ceil((b - a) * n)); for (let i = 0; i <= m; i++) s.add(+(a + ((b - a) * i) / m).toFixed(4)); }
  return [...s].filter((t) => t >= 0 && t <= T).sort((x, y) => x - y).map((t) => t / T);
};
/* t0에 나타나고 t1에 사라지는 투명도(초). ts에는 그 때만 더한다 */
const opOf = (T, t0, t1, d = 0.3) => {
  const pts = [0, 1]; if (t0 != null) pts.push(t0 / T, (t0 + d) / T); if (t1 != null) pts.push(t1 / T, (t1 + d) / T);
  return { ts: [...new Set(pts.map((a) => +c01(a).toFixed(4)))].sort((a, b) => a - b), op: (v) => (t0 == null ? 1 : c01((v * T - t0) / d)) * (t1 == null ? 1 : 1 - c01((v * T - t1) / d)) };
};
/* 매개변수 곡선 P(u)의 u0 → u1을 k개의 3차 곡선으로(Hermite). 'C…'만 돌려준다 */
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
/* 장면의 글: 그 단계의 T초 동안 t0에 나타나 t1에 사라진다 */
const lbl = (g, T, xy, fn, t0, t1) => g.MG(() => xy, fn, { at: 0, d: T, lin: true, ...opOf(T, t0, t1) });
const pops = (g, pts, at) => pts.forEach(([x, y], i) => g.POP('ex', +(+x).toFixed(1), +(+y).toFixed(1), { at: at + 0.08 * i, d: 0.3, hold: 0.5, pulse: true }));
const head29 = (g, t1, t2) => { g.T(40, 46, t1, { a: 's', s: 'l', b: true }); g.T(40, 70, t2, { a: 's', s: 's', c: 'mute' }); };
const GST = '<style>.fx .f-cglass{fill:var(--lime-soft);fill-opacity:.62}.fx .f-sglass{fill:var(--pen-soft);fill-opacity:.8}'
  + '.fx .ip-rung{fill:none;stroke:var(--ink-3);stroke-width:20;stroke-dasharray:2 8}.fx .ip-rung2{fill:none;stroke:var(--ink-3);stroke-width:11;stroke-dasharray:1.3 4.3}'
  + '.fx .tok.menz.mglass2 ellipse{fill:var(--lime-soft);fill-opacity:.55}.fx .tok.menz.mhex path{fill:var(--sheet)}.fx .ip-bead{fill:none;stroke:var(--ok);stroke-width:8;stroke-linecap:round;stroke-dasharray:0 10}.fx .ip-bead2{fill:none;stroke:var(--ok);stroke-width:5;stroke-linecap:round;stroke-dasharray:0 5.6}</style>';

/* ───────── 29.1i–29.1j Initiation 4단계와 σ의 재사용 (슬라이드 p.11 · p.12 · p.14) ─────────
   장면 좌표: DNA는 x 30–970, coding strand(위) y 372, template strand(아래) y 400. 1 bp = 10, +1은 x 470.
   bubble은 xa–xb에서 위아래로 h만큼 벌어지고, 짝지은 칸(rung)은 바깥 끝에서 ra, rb까지만 그린다(점선의 시작이 늘 제자리라 칸이 미끄러지지 않음).
   RNA는 구슬(점선 0 10). 3′ 끝 e에서 template를 따라 80, 그다음 반지름 30으로 돌아 위로 나간다(trk). 5′ 끝부터 그려서 구슬이 DNA에 대해 제자리에 있다. */
const IP = { X0: 30, X1: 970, T0: 372, B0: 400, YM: 386, H: 30, r: 22, YR: 420 };
const ipx = (p) => 460 + 10 * p;
const SGO = -240;   // holoenzyme에서 σ의 자리(core 가운데에서 x로)
const ipTrk = (e, s) => {
  if (s <= 80) return [e - s, IP.YR];
  const R = 30, s1 = s - 80;
  if (s1 <= (R * Math.PI) / 2) { const a = Math.PI / 2 + s1 / R; return [e - 80 + R * Math.cos(a), IP.YR - R + R * Math.sin(a)]; }
  return [e - 110, IP.YR - R - (s1 - (R * Math.PI) / 2)];
};
const ipStrand = (tf, y0, dir, xa, xb, h, X1 = IP.X1) => {
  const r = IP.r, yb = y0 + dir * h, p = (x, y) => XY(tf([x, y]));
  return `M${p(IP.X0, y0)}L${p(xa, y0)}C${p(xa + r, y0)} ${p(xa + r, yb)} ${p(xa + 2 * r, yb)}L${p(xb - 2 * r, yb)}C${p(xb - r, yb)} ${p(xb - r, y0)} ${p(xb, y0)}L${p(X1, y0)}`;
};
const ipRungL = (tf, ra) => `M${XY(tf([IP.X0, IP.YM]))}L${XY(tf([ra, IP.YM]))}`;
const ipRungR = (tf, rb, X1 = IP.X1) => `M${XY(tf([X1, IP.YM]))}L${XY(tf([rb, IP.YM]))}`;
/* RNA: kind 1은 +1에서 오른쪽으로 L만큼(처음 10개), kind 2는 3′ 끝 e에서 trk를 따라 L만큼 */
const ipRna1 = (tf, L) => `M${XY(tf([ipx(1), IP.YR]))}L${XY(tf([ipx(1) + L, IP.YR]))}`;
const ipRna2 = (tf, e, L) => `M${XY(tf(ipTrk(e, L)))}` + curveC((s) => tf(ipTrk(e, s)), L, 0, 14);
/* 효소: core는 가로 300 세로 150, σ는 가로 280 세로 64 */
const ipCore = (g, s = 1, t = 'core polymerase') => { g.R(-150 * s, -75 * s, 300 * s, 150 * s, { r: 62 * s, c: 's-ink f-cglass', dd: false }); if (t) g.T(62 * s, -56 * s, t, { s: 's', b: true }); };
const ipSig = (g, s = 1) => { g.R(-140 * s, -32 * s, 280 * s, 64 * s, { r: 28 * s, c: 's-pen f-sglass', dd: false }); g.T(-30 * s, 5, 'σ', { b: true, c: 'pen' }); };

def('init29', 'Transcription initiation 4단계와 σ의 재사용', 1000, 560, (g) => {
  g.add(GST);
  const id = (p) => p;
  /* ───── 정지 그림: 슬라이드 p.14처럼 네 줄, 오른쪽에 p.12의 σ 순환 ───── */
  const S0 = 0.5, ROW = [112, 224, 336, 448], LX = 512;
  const tfR = (y) => (p) => [4 + S0 * p[0], y + S0 * (p[1] - IP.YM)];
  const at = (tf, p) => tf(p);
  const rowDraw = (y, st) => {
    const tf = tfR(y);
    if (st.sg) { const q = at(tf, st.sg); g.add(`<g transform="translate(${XY(q).replace(' ', ' ')})">`); ipSig(g, S0); g.add('</g>'); }
    if (st.core) { const q = at(tf, st.core); g.add(`<g transform="translate(${XY(q)})">`); ipCore(g, S0, ''); g.add('</g>'); }
    g.P(ipRungL(tf, st.ra), { c: 'ip-rung2', dd: false }); g.P(ipRungR(tf, st.rb), { c: 'ip-rung2', dd: false });
    g.P(ipStrand(tf, IP.T0, -1, st.xa, st.xb, st.h), { c: 's-pen', dd: false }); g.P(ipStrand(tf, IP.B0, 1, st.xa, st.xb, st.h), { c: 's-red', dd: false });
    if (st.rna === 1) g.P(ipRna1(tf, st.L), { c: 'ip-bead2', dd: false });
    if (st.rna === 2) g.P(ipRna2(tf, st.e, st.L), { c: 'ip-bead2', dd: false });
    /* −35, −10, +1 */
    const [x35] = tf([ipx(-32.5), 0]), [x10] = tf([ipx(-9.5), 0]), [x1] = tf([ipx(1), 0]);
    g.T(x35, y + 30, '−35', { s: 's', b: true, c: 'mute' }); g.T(x10, y + 30, '−10', { s: 's', b: true, c: 'mute' }); g.T(x1 + 6, y + 30, '+1', { s: 's', b: true, c: 'mute' });
  };
  const free = { xa: 350, xb: 520, h: 0, ra: 435, rb: 435 };
  g.S(1, () => g.CMP(() => {
    rowDraw(ROW[0], { ...free, core: [460, IP.YM], sg: [460 + SGO, IP.YM] });
    g.L(LX, ROW[0] - 8, 'closed promoter complex', { a: 's', s: 's', b: true, alts: ['closed complex'] });
    g.T(LX, ROW[0] + 12, 'holoenzyme가 −35, −10에 붙음', { a: 's', s: 's' }); g.T(LX, ROW[0] + 28, 'DNA는 double helix 그대로', { a: 's', s: 's', c: 'mute' });
    g.N(1, LX - 2, ROW[0] - 32);
  }), { hl: [0, ROW[0] - 52, 706, 100], hlLive: null, keep: true });
  g.S(2, () => g.CMP(() => {
    rowDraw(ROW[1], { xa: 350, xb: 520, h: IP.H, ra: 350, rb: 520, core: [460, IP.YM], sg: [460 + SGO, IP.YM] });
    g.L(LX, ROW[1] - 8, 'open promoter complex', { a: 's', s: 's', b: true, alts: ['open complex'] });
    g.T(LX, ROW[1] + 12, '−10 box와 +1 사이가 풀림', { a: 's', s: 's' }); g.T(LX, ROW[1] + 28, '약 17 bp, transcription bubble', { a: 's', s: 's', c: 'mute' });
    g.N(2, LX - 2, ROW[1] - 32);
  }), { hl: [0, ROW[1] - 52, 706, 100], hlLive: null, keep: true });
  g.S(3, () => g.CMP(() => {
    rowDraw(ROW[2], { xa: 350, xb: 600, h: IP.H, ra: 350, rb: 600, core: [460, IP.YM], sg: [460 + SGO, IP.YM], rna: 1, L: 90 });
    g.L(LX, ROW[2] - 8, 'initial transcribing complex', { a: 's', s: 's', b: true });
    g.T(LX, ROW[2] + 12, '제자리에서 처음 10개까지 이음', { a: 's', s: 's' }); g.T(LX, ROW[2] + 28, 'holoenzyme와 σ는 그대로', { a: 's', s: 's', c: 'mute' });
    g.N(3, LX - 2, ROW[2] - 32);
  }), { hl: [0, ROW[2] - 52, 706, 100], hlLive: null, keep: true });
  g.S(4, () => g.CMP(() => {
    const e = 660;
    rowDraw(ROW[3], { xa: e - 120, xb: e + 40, h: IP.H, ra: e - 120, rb: e + 40, core: [e - 100, IP.YM], sg: [200, IP.YM - 62], rna: 2, e, L: 90 + (e - 560) });
    const tf = tfR(ROW[3]), [sx, sy] = tf([200, IP.YM - 62]);
    g.A(sx, ROW[3] - 4, sx, sy + 20, { c: 's-pen', m: 'pen' });
    g.T(sx + 80, sy + 5, 'σ 떨어짐', { a: 's', s: 's', b: true, c: 'pen' });
    const [ax] = tf([e + 70, 0]); g.A(ax, ROW[3] - 26, ax + 40, ROW[3] - 26, { c: 's-ink' });
    g.L(LX, ROW[3] - 8, 'promoter clearance', { a: 's', s: 's', b: true });
    g.T(LX, ROW[3] + 12, 'promoter를 떠나 elongation', { a: 's', s: 's' }); g.T(LX, ROW[3] + 28, '앞은 풀고 뒤는 다시 감음', { a: 's', s: 's', c: 'mute' });
    g.N(4, LX - 2, ROW[3] - 32);
  }), { hl: [0, ROW[3] - 54, 706, 102], hlLive: null, keep: true });
  /* σ 순환(p.12): 붙음 → core는 elongation, σ released → 새 core와 holoenzyme → 다른 promoter */
  g.S(5, () => g.CMP(() => {
    const cx = 850;
    g.R(712, 104, 276, 400, { r: 16, c: 's-ink f-paper' });
    g.T(cx, 128, 'σ의 재사용 (p.12)', { b: true });
    const mini = (x, y, sig, core, dash) => {
      if (core) g.R(x - 40, y - 20, 80, 40, { r: 17, c: dash ? 's-ink s-dash f-cglass' : 's-ink f-cglass', dd: false });
      if (sig) g.R(x - 74 + (core ? 0 : 34), y - 10, 66, 20, { r: 9, c: 's-pen f-sglass', dd: false });
    };
    /* 붙은 holoenzyme */
    g.P(`M736 176H964`, { c: 's-ink', dd: false }); mini(818, 176, true, true); g.T(744, 160, 'P', { b: true }); g.A(744, 166, 762, 166, { c: 's-ink' });
    g.A(850, 204, 850, 236);
    /* core는 앞으로, σ는 떨어짐 */
    g.P(`M736 262H964`, { c: 's-ink', dd: false }); mini(900, 262, false, true); g.A(944, 240, 972, 240, { c: 's-ink' });
    mini(800, 316, true, false); g.T(812, 344, 'σ factor released', { s: 's', b: true, c: 'pen' });
    g.A(856, 284, 822, 304, { c: 's-pen', m: 'pen' });
    /* 새 core와 만나 다시 holoenzyme */
    g.A(812, 352, 812, 380);
    mini(842, 414, true, true, true); g.T(892, 446, '새 core', { a: 'e', s: 's', c: 'mute' });
    g.L(850, 476, 'σ factor reused', { s: 's', b: true, alts: ['reused', 'σ reused', 'reuse'] });
    g.P('M774 414C740 414 740 222 748 192', { c: 's-ink', m: true, dd: false }); g.T(726, 300, '다른 gene으로', { s: 's', c: 'mute', rot: -90 });
    g.N(5, 972, 128);
  }), { hl: [704, 96, 292, 416], hlLive: null, keep: true });

  /* ───── 장면: 단계별로 움직일 때 ───── */
  g.ACT({ t: '', r: 1 }, -40, -40, { hide: true });
  const dnaLabels = () => {
    g.T(ipx(-32.5), 490, '−35', { s: 's', b: true }); g.T(ipx(-9.5), 490, '−10', { s: 's', b: true }); g.T(ipx(1), 490, '+1 (ts)', { s: 's', b: true });
    g.R(ipx(-35) - 5, IP.T0 - 8, 60, IP.B0 - IP.T0 + 16, { r: 8, c: 's-ink s-dash', dd: false }); g.R(ipx(-12) - 5, IP.T0 - 8, 60, IP.B0 - IP.T0 + 16, { r: 8, c: 's-ink s-dash', dd: false });
    g.P(`M${ipx(1)} ${IP.B0 + 44}V${IP.B0 + 74}`, { c: 's-ink', dd: false });
    g.T(18, IP.T0 + 4, '5′', { a: 'e', s: 's', b: true, c: 'pen' }); g.T(982, IP.T0 + 4, '3′', { a: 's', s: 's', b: true, c: 'pen' });
    g.T(18, IP.B0 + 4, '3′', { a: 'e', s: 's', b: true, c: 'red' }); g.T(982, IP.B0 + 4, '5′', { a: 's', s: 's', b: true, c: 'red' });
  };
  /* 한 단계의 DNA: st(t)가 { xa, xb, h, ra, rb }를 돌려준다. 움직이지 않으면 st는 그 값 */
  const dnaMP = (T, st, o) => {
    if (typeof st !== 'function') {
      g.P(ipRungL(id, st.ra), { c: 'ip-rung', dd: false }); g.P(ipRungR(id, st.rb), { c: 'ip-rung', dd: false });
      g.P(ipStrand(id, IP.T0, -1, st.xa, st.xb, st.h), { c: 's-pen', dd: false }); g.P(ipStrand(id, IP.B0, 1, st.xa, st.xb, st.h), { c: 's-red', dd: false });
      return;
    }
    g.MP((v) => ipRungL(id, st(v * T).ra), { ...o, c: 'ip-rung' }); g.MP((v) => ipRungR(id, st(v * T).rb), { ...o, c: 'ip-rung' });
    g.MP((v) => { const s = st(v * T); return ipStrand(id, IP.T0, -1, s.xa, s.xb, s.h); }, { ...o, c: 's-pen' });
    g.MP((v) => { const s = st(v * T); return ipStrand(id, IP.B0, 1, s.xa, s.xb, s.h); }, { ...o, c: 's-red' });
  };
  /* 움직이지 않는 효소는 그 자리에 그린다 */
  const put = (xy, fn) => { g.add(`<g transform="translate(${XY(xy)})">`); fn(); g.add('</g>'); };
  const coreMG = (T, f, o, t) => (Array.isArray(f) ? put(f, () => ipCore(g, 1, t)) : g.MG((v) => f(v * T), () => ipCore(g, 1, t), o));
  const sigMG = (T, f, o) => (Array.isArray(f) ? put(f, () => ipSig(g)) : g.MG((v) => f(v * T), () => ipSig(g), o));
  const capt = (T, t0, s1, s2) => lbl(g, T, [500, 528], () => { g.T(0, 0, s1, { b: true }); if (s2) g.T(0, 20, s2, { s: 's', c: 'mute' }); }, t0);
  /* 1. closed promoter complex: holoenzyme가 내려와 −35, −10에 붙는다 */
  {
    const T = 4.4, m = (t) => ramp(t, 0.4, 2.4), o = { at: 0, d: T, lin: true, ts: tsOf(T, [[0.4, 2.4, 10]]) };
    const P = (t) => { const u = m(t); return [mix(600, 460, u), mix(176, IP.YM, u) - 60 * Math.sin(Math.PI * u) * 0]; };
    g.S(1, () => g.LIVE(() => {
      head29(g, '1. Closed promoter complex', 'holoenzyme(core + σ)가 σ의 도움으로 promoter를 찾아 −35와 −10에 붙어요. DNA는 아직 풀리지 않았어요.');
      sigMG(T, (t) => { const p = P(t); return [p[0] + SGO, p[1]]; }, o); coreMG(T, P, o);
      dnaMP(T, free, o); dnaLabels();
      lbl(g, T, [0, 0], () => { g.T(600, 176 - 92, 'holoenzyme = core + σ', { s: 's', b: true, c: 'mute' }); }, 0, 0.6);
      capt(T, 2.7, 'closed promoter complex', 'σ가 −35와 −10을 알아보고 붙어요');
    }), { hlLive: null });
    g.S(1, () => pops(g, [[ipx(-32.5), IP.YM], [ipx(-9.5), IP.YM]], 2.45), { hlLive: null });
  }
  /* 2. open promoter complex: −10과 +1 사이가 풀린다 */
  {
    const T = 3.8, o = { at: 0, d: T, lin: true, ts: tsOf(T, [[0.4, 2.0, 10]]) };
    const st = (t) => { const u = ramp(t, 0.4, 2.0), w = ramp(t, 0.4, 1.0); return { xa: 350, xb: 520, h: IP.H * u, ra: mix(435, 350, w), rb: mix(435, 520, w) }; };
    g.S(2, () => g.LIVE(() => {
      head29(g, '2. Open promoter complex', 'holoenzyme가 −10 box와 +1 사이를 국소적으로 풀어요. helicase가 아니라 RNA polymerase 자체가 풀어요.');
      sigMG(T, [460 + SGO, IP.YM], o); coreMG(T, [460, IP.YM], o);
      dnaMP(T, st, o); dnaLabels();
      lbl(g, T, [0, 0], () => { g.P(`M350 ${IP.B0 + 64}V${IP.B0 + 70}H520V${IP.B0 + 64}`, { c: 's-ink', dd: false }); g.T(530, IP.B0 + 74, '약 17 bp', { a: 's', s: 's', b: true }); }, 2.0);
      lbl(g, T, [0, 0], () => g.T(ipx(-32.5), IP.T0 - 40, '−35는 그대로', { s: 's', b: true, c: 'mute' }), 2.2);
      capt(T, 2.1, 'open promoter complex', '약 17 bp가 풀린 transcription bubble이 생겨요');
    }), { hlLive: null });
    g.S(2, () => pops(g, [[435, IP.YM]], 0.5), { hlLive: null });
  }
  /* 3. initial transcribing complex: 제자리에서 처음 10개 */
  {
    const T = 4.6, t0 = 0.5, t1 = 3.5, o = { at: 0, d: T, lin: true, ts: tsOf(T, [[t0, t1, 10]]) };
    const Lt = (t) => 90 * c01((t - t0) / (t1 - t0));
    const st = (t) => { const xb = Math.max(520, ipx(1) + Lt(t) + 40); return { xa: 350, xb, h: IP.H, ra: 350, rb: xb }; };
    g.S(3, () => g.LIVE(() => {
      head29(g, '3. Initial transcribing complex', 'promoter에 머문 채 처음 10개까지 nucleotide를 이어요. 이때까지 holoenzyme와 σ는 움직이지 않아요.');
      sigMG(T, [460 + SGO, IP.YM], o); coreMG(T, [460, IP.YM], o);
      dnaMP(T, st, o); dnaLabels();
      g.MP((v) => ipRna1(id, Lt(v * T)), { ...o, c: 'ip-bead', op: (v) => (v * T >= t0 - 0.05 ? 1 : 0) });
      lbl(g, T, [0, 0], () => g.T(ipx(1) - 9, IP.YR + 4, '5′ pppA', { a: 'e', s: 's', b: true, c: 'ok' }), t0 + 0.2);
      capt(T, t1 + 0.1, 'initial transcribing complex', 'RNA 10개까지는 promoter에서 움직이지 않아요');
    }), { hlLive: null });
  }
  /* 4. promoter clearance: core가 떠나고 σ가 떨어진다 */
  const E0 = 560, E1 = 860, SIGP = [160, 236];
  {
    const T = 5.6, ta = 0.5, tb = 4.7, o = { at: 0, d: T, lin: true, ts: tsOf(T, [[ta, tb, 8]]) };
    const e = (t) => mix(E0, E1, c01((t - ta) / (tb - ta)));
    const st = (t) => { const x = e(t); return { xa: mix(350, x - 120, ramp(t, ta, ta + 1.0)), xb: x + 40, h: IP.H, ra: mix(350, x - 120, ramp(t, ta, ta + 1.0)), rb: x + 40 }; };
    const sg = (t) => { const u = ramp(t, 0.8, 2.2); return [mix(460 + SGO, SIGP[0], u), mix(IP.YM, SIGP[1], u)]; };
    g.S(4, () => g.LIVE(() => {
      head29(g, '4. Promoter clearance', 'RNA가 template와 안정한 hybrid를 이루면 promoter를 떠나 elongation으로 가요. 이때 σ가 떨어져요.');
      sigMG(T, sg, o); coreMG(T, (t) => [e(t) - 100, IP.YM], o);
      dnaMP(T, st, o); dnaLabels();
      g.MP((v) => ipRna2(id, e(v * T), 90 + e(v * T) - E0), { ...o, c: 'ip-bead' });
      g.MG((v) => { const t = v * T, p = ipTrk(e(t), 90 + e(t) - E0); return [p[0] - 10, p[1]]; }, () => g.T(0, 4, '5′', { a: 'e', s: 's', b: true, c: 'ok' }), o);
      g.MG((v) => [st(v * T).xa - 16, IP.T0 - 78], () => g.T(0, 0, '뒤는 다시 감김', { a: 'e', s: 's', b: true }), { ...o, op: (v) => c01((v * T - ta - 1.0) / 0.4) });
      g.MG((v) => [st(v * T).xb + 8, IP.T0 - 78], () => g.T(0, 0, '앞은 풀림', { a: 's', s: 's', b: true }), { ...o, op: (v) => c01((v * T - ta - 1.0) / 0.4) });
      lbl(g, T, [0, 0], () => g.T(SIGP[0] + 150, SIGP[1] + 5, 'σ 떨어짐', { a: 's', s: 's', b: true, c: 'pen' }), 2.3);
      capt(T, 1.2, 'promoter clearance', '앞은 풀고 뒤는 다시 감으며 bubble이 같이 움직여요');
    }), { hlLive: null });
  }
  /* 5. σ의 재사용: 새 core가 와서 σ와 holoenzyme가 된다 */
  {
    const T = 4.4, o = { at: 0, d: T, lin: true, ts: tsOf(T, [[1.0, 2.2, 10]]) };
    const NC = [470, 176];
    const sg = (t) => { const u = ramp(t, 1.0, 2.2); return [mix(SIGP[0], NC[0] + SGO, u), mix(SIGP[1], NC[1], u)]; };
    const st = { xa: E1 - 120, xb: E1 + 40, h: IP.H, ra: E1 - 120, rb: E1 + 40 };
    g.S(5, () => g.LIVE(() => {
      head29(g, '5. σ의 재사용', '떨어진 σ는 없어지지 않고 다른 core polymerase에 붙어요. 그 holoenzyme가 다른 gene을 transcription해요.');
      g.MG(() => NC, () => ipCore(g, 1, '새 core'), { ...o, ...opOf(T, 0.2, null, 0.5), ts: o.ts });
      sigMG(T, sg, o); coreMG(T, [E1 - 100, IP.YM], o);
      dnaMP(T, st, o); dnaLabels();
      g.P(ipRna2(id, E1, 90 + E1 - E0), { c: 'ip-bead', dd: false });
      g.T(ipTrk(E1, 90 + E1 - E0)[0] - 10, ipTrk(E1, 90 + E1 - E0)[1] + 4, '5′', { a: 'e', s: 's', b: true, c: 'ok' });
      lbl(g, T, [0, 0], () => { g.T(NC[0] + SGO, NC[1] + 54, 'σ factor reused', { s: 's', b: true, c: 'pen' }); g.T(NC[0] + SGO, NC[1] + 72, '다른 gene의 promoter로', { s: 's', c: 'mute' }); }, 2.4);
      capt(T, 2.6, 'σ는 initiation에만 쓰이고 다시 쓰여요', 'second-round transcription. 수업: σ는 “생각보다 만들기 어려워”');
    }), { hlLive: null });
    g.S(5, () => pops(g, [[NC[0] + SGO + 120, NC[1]]], 2.25), { hlLive: null });
  }
}, '슬라이드 p.14의 네 단계 그림과 p.12의 σ 순환을 같이 그렸어요. 파란 가닥은 coding strand, 빨간 가닥은 template strand, 초록 구슬은 새 RNA예요.', {
  src: '슬라이드 11 p.11 · p.12 · p.14 · 12/7 수업',
  steps: [
    ['Closed promoter complex', 'holoenzyme(core + σ)가 σ의 도움으로 promoter를 찾아 −35와 −10에 붙어요. DNA는 아직 double helix예요. 이 상태가 [[closed promoter complex]]예요.'],
    ['Open promoter complex', 'holoenzyme가 −10 box와 [[+1]] 사이를 국소적으로 풀어요. 약 [[17]] bp가 풀린 transcription bubble이 생겨요. −35는 double helix 그대로예요.'],
    ['Initial transcribing complex', 'promoter에 머문 채 처음 [[10]]개까지 nucleotide를 이어요. 이때까지 holoenzyme와 σ는 움직이지 않아요.'],
    ['Promoter clearance', 'RNA가 template와 안정한 hybrid를 이룰 만큼 길어지면 promoter를 떠나 elongation으로 가요. 이때 [[σ]]가 떨어져요. 앞은 풀고 뒤는 다시 감으며 움직여요.'],
    ['σ의 재사용', '떨어진 σ는 다른 core polymerase에 붙어 다른 gene의 transcription을 도와요. 이것이 σ의 [[reuse|재사용]]이에요. σ는 initiation에만 관여해요.'],
  ],
});

/* ───────── 29.1k Bubble이 생기는 곳을 찾는 실험: DMS와 S1 nuclease (슬라이드 p.13 · p.15) ─────────
   흐름은 슬라이드처럼 U자: 위는 화학(N1의 methylation), 가운데 줄은 polymerase → DMS → 떼기, 아래 줄은 S1 → 전기영동 → 해석.
   DNA 사다리는 15 bp(칸 15). 왼쪽 끝 위 가닥에 표지(★). A·T는 2, 5, 8, 12, 14번 자리. polymerase가 4–13번을 풀고, DMS는 그 안의 A(5번 위, 8번 아래, 12번 위)에 붙는다 */
const DM = { bp: 15, gap: 24 };
const dmX = (x0, i) => x0 + 10 + DM.bp * (i - 1);
/* 사다리: open은 [i0, i1, h] 묶음(풀린 칸과 벌어진 높이), base는 {i: ['A', 'T']} 글자. 글자가 있는 짝은 칸 대신 글자 */
const ladder = (g, x0, y, { open = [], base = {}, m = [], n = 15, star = true } = {}) => {
  const bump = (x) => { let b = 0; for (const [i0, i1, h] of open) { const a = dmX(x0, i0) - 9, c = dmX(x0, i1) + 9; if (x > a && x < c) { const u = Math.min(1, (x - a) / 10, (c - x) / 10); b = Math.max(b, h * sm(u)); } } return b; };
  const xs = []; for (let x = x0; x <= dmX(x0, n) + 10; x += 3) xs.push(x);
  const top = xs.map((x) => [x, y - DM.gap / 2 - bump(x)]), bot = xs.map((x) => [x, y + DM.gap / 2 + bump(x)]);
  const isOpen = (i) => open.some(([i0, i1]) => i >= i0 && i <= i1);
  for (let i = 1; i <= n; i++) {
    const x = dmX(x0, i), b = bump(x), yt = y - DM.gap / 2 - b, yb = y + DM.gap / 2 + b, o = isOpen(i);
    if (o) g.P(`M${x} ${yt.toFixed(1)}v6M${x} ${yb.toFixed(1)}v-6`, { c: 's-thin', dd: false });
    else if (!base[i]) g.P(`M${x} ${yt + 2}V${yb - 2}`, { c: 's-thin', dd: false });
    if (base[i]) {
      const [t, b2] = base[i];
      g.T(x, o ? yt + 17 : y - 1.5, t, { s: 's', b: true, c: m.includes(i + 't') ? 'pen' : '' });
      g.T(x, o ? yb - 7 : y + 10.5, b2, { s: 's', b: true, c: m.includes(i + 'b') ? 'pen' : '' });
      if (m.includes(i + 't')) g.T(x + 9, yt + 10, 'm', { s: 's', b: true, c: 'pen' });
      if (m.includes(i + 'b')) g.T(x + 9, yb - 1, 'm', { s: 's', b: true, c: 'pen' });
    }
  }
  g.P('M' + top.map((p) => XY(p)).join('L'), { c: 's-pen', dd: false }); g.P('M' + bot.map((p) => XY(p)).join('L'), { c: 's-red', dd: false });
  if (star) g.T(x0 - 4, y - DM.gap / 2 + 5, '★', { a: 'e', b: true, c: 'half' });
};
const DMB = { 2: ['A', 'T'], 5: ['A', 'T'], 8: ['T', 'A'], 12: ['A', 'T'], 14: ['T', 'A'] };
/* 고리 둘(purine A)이나 하나(pyrimidine T) */
const ring6 = (cx, cy, r) => { const p = []; for (let k = 0; k < 6; k++) { const a = (Math.PI / 3) * k; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return 'M' + p.map(XY).join('L') + 'Z'; };
const purine = (g, cx, cy, r) => {
  g.P(ring6(cx, cy, r), { c: 's-ink', dd: false });
  const a = [cx - r, cy], b = [cx - r / 2, cy - 0.866 * r], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], nx = -0.866, ny = -0.5;
  const q1 = [a[0] + nx * r * 0.62 - 4, a[1] + ny * r * 0.62 + 10], q2 = [m[0] + nx * r * 1.1, m[1] + ny * r * 1.1], q3 = [b[0] + nx * r * 0.62 - 6, b[1] + ny * r * 0.62 - 2];
  g.P(`M${XY(a)}L${XY(q1)}L${XY(q2)}L${XY(q3)}L${XY(b)}`, { c: 's-ink', dd: false });
  g.T(cx, cy + 5, 'A', { b: true });
};

def('dms29', 'Bubble이 생기는 곳을 찾는 실험: DMS와 S1 nuclease', 1000, 600, (g) => {
  g.add(GST);
  /* ───── 1. 화학: 풀린 A의 N1에 methyl기 ───── */
  const RA = 24, AX = 110, AY = 96, TX = 220;
  g.S(1, () => {
    purine(g, AX, AY, RA); g.P(ring6(TX, AY, RA), { c: 's-ink', dd: false }); g.T(TX, AY + 5, 'T', { b: true });
    g.P(`M${AX + RA + 4} ${AY}H${TX - RA - 4}`, { c: 's-ink s-dash', dd: false }); g.P(`M${AX + RA / 2 + 6} ${AY - 0.866 * RA - 6}L${TX - RA / 2 - 6} ${AY - 0.866 * RA - 6}`, { c: 's-ink s-dash', dd: false });
    g.C(AX + RA, AY, 4.5, { c: 's-red f-red', dd: false }); g.T(AX + RA - 2, AY + 20, 'N1', { a: 'e', s: 's', b: true, c: 'red' });
    g.T(165, 146, '수소 결합 2개', { s: 's', b: true });
    g.A(270, AY, 330, AY); g.T(300, AY - 10, 'Melt', { s: 's', b: true });
    purine(g, 396, AY, RA); g.C(396 + RA, AY, 4.5, { c: 's-red f-red', dd: false }); g.T(396 + RA - 2, AY + 20, 'N1', { a: 'e', s: 's', b: true, c: 'red' });
    g.T(396, 146, '풀리면 N1이 드러남', { s: 's' });
    g.A(450, AY, 520, AY, { c: 's-pen', m: 'pen' }); g.L(485, AY - 10, 'DMS', { s: 's', b: true, alts: ['dimethyl sulfate'] });
    purine(g, 586, AY, RA); g.C(586 + RA, AY, 4.5, { c: 's-red f-red', dd: false });
    g.CMP(() => { g.R(606, AY - 11, 40, 22, { r: 11, c: 's-pen f-pen', dd: false }); g.T(626, AY + 4, 'CH₃', { s: 's', b: true, c: 'pen' }); g.P(ring6(720, AY - 22, RA), { c: 's-ink', dd: false }); g.T(720, AY - 17, 'T', { b: true }); });
    g.T(700, 146, 'T와 다시 짝을 못 지음', { s: 's', b: true, c: 'red' }); g.CMP(() => g.T(680, AY + 8, '✗', { b: true, c: 'red', s: 'l' }));
    g.R(780, 52, 206, 96, { r: 12, c: 's-ink f-paper', dd: false });
    g.T(883, 76, 'A와 T: 수소 결합 2개', { s: 's', b: true }); g.T(883, 96, 'N1에 CH₃가 붙으면 짝이 막힘', { s: 's' }); g.T(883, 116, 'G와 C는 그대로 짝을 지음', { s: 's', c: 'mute' }); g.T(883, 136, '수업: “딱 봐도 시험 문제”', { s: 's', c: 'mute' });
    g.N(1, 40, 52);
    const ch = g.ACT({ t: 'CH₃', c: 'pen', pill: true }, 485, AY - 34, { hide: true }); ch.show({ at: 0.3 }); ch.go([[560, AY - 40], [626, AY]], { at: 0.6, d: 1.0, curve: true });
    const t = g.ACT({ d: ring6(0, 0, RA), t: 'T', ty: 5, cls: 'menz mhex' }, 660, AY, { hide: true }); t.show({ at: 0.2 }); t.go([[720, AY - 22]], { at: 1.7, d: 0.6 });
    pop(g, 610, AY, 1.6, 0.5); g.POP({ t: '✗', c: 'red' }, 680, AY + 2, { at: 2.3, hold: -1 });
  }, { hl: [26, 36, 966, 124], keep: true });

  /* ───── 2–4. polymerase를 붙여 풀고, DMS, 떼기 ───── */
  const RY = 240, P2 = 30, P3 = 344, P4 = 658;
  const bubble = [[4, 13, 22]];
  const plm = (x0, dash) => g.E(dmX(x0, 8.5), RY, 92, 46, { c: dash ? 's-ink s-dash' : 's-ink f-glass', dd: false });
  g.S(2, () => {
    g.T(P2 + 126, RY - 64, 'RNA polymerase를 붙임', { s: 's', b: true });
    g.CMP(() => plm(P2));
    ladder(g, P2, RY, { open: bubble, base: DMB });
    g.T(P2 + 126, RY + 62, 'promoter가 풀림 (bubble)', { s: 's', c: 'mute' });
    g.N(2, P2 + 6, RY - 64);
    const pol = g.ACT({ ell: [92, 46], cls: 'menz mglass2' }, dmX(P2, 8.5), RY - 120, { hide: true }); pol.show({ at: 0.2 }); pol.go([[dmX(P2, 8.5), RY]], { at: 0.4, d: 1.0 });
  }, { hl: [P2 - 20, RY - 84, 300, 168], keep: true });
  g.S(3, () => {
    g.A(P2 + 262, RY, P3 - 26, RY, { c: 's-pen', m: 'pen' }); g.T((P2 + 262 + P3 - 26) / 2, RY - 10, 'DMS', { s: 's', b: true, c: 'pen' });
    g.T(P3 + 126, RY - 64, 'DMS: 풀린 A에만 CH₃', { s: 's', b: true });
    plm(P3); g.CMP(() => ladder(g, P3, RY, { open: bubble, base: DMB, m: ['5t', '8b', '12t'] })); g.LIVE(() => ladder(g, P3, RY, { open: bubble, base: DMB }));
    g.T(P3 + 126, RY + 62, '짝지은 곳의 A에는 안 붙음', { s: 's', c: 'mute' });
    g.N(3, P3 + 6, RY - 64);
    [[5, -1], [8, 1], [12, -1]].forEach(([i, d], k) => {
      g.GO({ t: 'CH₃', c: 'pen', pill: true }, [[(P2 + 262 + P3 - 26) / 2, RY - 30], [dmX(P3, i) + 10, d < 0 ? RY - 28 : RY + 28]], { at: 0.3 + 0.35 * k, d: 0.8, bend: 30 });
      const yt = d < 0 ? RY - DM.gap / 2 - 22 + 4 : RY + DM.gap / 2 + 22 - 3; const mm = g.ACT({ t: 'm', c: 'pen', r: 7 }, dmX(P3, i) + 14, yt, { hide: true }); mm.show({ at: 1.1 + 0.35 * k });
    });
  }, { hl: [P3 - 20, RY - 84, 300, 168], keep: true });
  const small = [[5, 5, 10], [8, 8, 10], [12, 12, 10]];
  g.S(4, () => {
    g.A(P3 + 262, RY, P4 - 26, RY); g.T((P3 + 262 + P4 - 26) / 2, RY - 10, '떼기', { s: 's', b: true });
    g.T(P4 + 126, RY - 64, 'polymerase를 떼어 냄', { s: 's', b: true });
    plm(P4, true); ladder(g, P4, RY, { open: small, base: DMB, m: ['5t', '8b', '12t'] });
    g.T(P4 + 140, RY + 62, 'm 자리만 single strand로 남음', { s: 's', b: true, c: 'red' });
    g.N(4, P4 + 6, RY - 64);
    const pol = g.ACT({ ell: [92, 46], cls: 'menz mglass2' }, dmX(P4, 8.5), RY, { hide: true }); pol.show({ at: 0.2 }); pol.go([[dmX(P4, 8.5), RY - 130]], { at: 0.6, d: 1.0, out: true });
    pops(g, [[dmX(P4, 5), RY], [dmX(P4, 8), RY], [dmX(P4, 12), RY]], 1.6);
  }, { hl: [P4 - 20, RY - 84, 330, 168], keep: true });

  /* ───── 5. S1 nuclease가 single strand를 자름 → 표지된 조각 ───── */
  const FY = [386, 432, 478], FX = P4 + 20, LEN = [5, 8, 12];
  g.S(5, () => {
    g.A(P4 + 126, RY + 74, P4 + 126, 340); g.L(P4 + 140, 326, 'S1 nuclease', { a: 's', s: 's', b: true, alts: ['S1'] });
    g.T(P4 + 140, 344, 'single strand만 자름', { a: 's', s: 's', c: 'mute' });
    LEN.forEach((n, k) => {
      const y = FY[k];
      ladder(g, FX, y, { n, open: [[n, n, 6]], base: Object.fromEntries(Object.entries(DMB).filter(([i]) => +i <= n)), star: true });
      g.T(dmX(FX, n) + 18, y + 5, `${n}`, { a: 's', s: 's', b: true });
    });
    g.T(FX + 140, 522, '조각 길이 = ★에서 m 자리까지', { s: 's', b: true });
    g.N(5, P4 + 6, 326);
    [[5, -1], [8, 1], [12, -1]].forEach(([i], k) => g.POP({ t: '✂', c: 'red' }, dmX(P4, i), RY, { at: 0.3 + 0.3 * k, d: 0.3, hold: 0.6, pulse: true }));
  }, { hl: [P4 - 24, 304, 330, 230], keep: true });

  /* ───── 6. 전기영동: R⁺S⁺에만 −9 ~ +3 band ───── */
  const GX = 336, GY = 350, GW = 236, GH = 240, LX = [GX + 30, GX + 82, GX + 134, GX + 186];
  const BAND = (y) => GY + 82 + (y - 3) * -5.5;   // +3 → 82, −9 → 148
  g.S(6, () => {
    g.A(FX - 26, 432, GX + GW + 8, 432); g.T((FX - 26 + GX + GW + 8) / 2, 422, '전기영동', { s: 's', b: true });
    g.R(GX, GY, GW, GH, { r: 8, c: 's-ink f-sheet', dd: false });
    ['R⁺S⁻', 'R⁺S⁺', 'R⁻S⁺', 'R⁻S⁻'].forEach((t, i) => { g.T(LX[i], GY - 8, t, { s: 's', b: true }); g.R(LX[i] - 18, GY + 8, 36, 8, { r: 2, c: 's-ink', dd: false }); g.R(LX[i] - 18, GY + 26, 36, 9, { r: 3, c: 's-ink f-dark', dd: false }); });
    g.CMP(() => { g.R(LX[1] - 18, BAND(3) - 2, 36, BAND(-9) - BAND(3) + 6, { r: 4, c: 's-ink f-dark', dd: false }); });
    g.R(LX[1] - 26, BAND(3) - 8, 112, BAND(-9) - BAND(3) + 18, { r: 6, c: 's-red', dd: false });
    [['+3', 3], ['0', 0], ['−6', -6], ['−9', -9]].forEach(([t, y]) => g.T(LX[1] + 40, BAND(y) + 4, t, { a: 's', s: 's', b: true }));
    g.T(GX + GW / 2, GY + GH - 54, 'R = RNA polymerase, S = S1', { s: 's', c: 'mute' }); g.T(GX + GW / 2, GY + GH - 34, '맨 위 띠는 자르지 않은 DNA', { s: 's', c: 'mute' }); g.T(GX + GW / 2, GY + GH - 14, '위가 긴 조각, 아래가 짧은 조각', { s: 's', c: 'mute' });
    g.N(6, GX - 18, GY - 12);
    LEN.forEach((n, k) => {
      const f = g.ACT({ t: `★${n}`, c: 'half', pill: true }, dmX(FX, n) + 40, FY[k], { hide: true });
      const y = BAND(-9) + ((BAND(3) - BAND(-9)) * (n - 5)) / 7;
      f.show({ at: 0.2 + 0.2 * k }); f.go([[LX[1], GY + 20], [LX[1], y]], { at: 0.6 + 0.25 * k, d: 1.4, curve: true });
    });
  }, { hl: [GX - 30, GY - 30, GW + 46, GH + 40], keep: true });

  /* ───── 7. 해석 ───── */
  g.S(7, () => {
    g.R(30, 330, 290, 248, { r: 14, c: 's-ink f-paper', dd: false });
    g.T(175, 354, '해석', { b: true });
    g.T(175, 378, 'band가 −9에서 +3 사이', { s: 's', b: true }); g.T(175, 398, '→ 그곳이 풀린 곳, 12–13 bp', { s: 's' });
    g.T(175, 418, '17 bp보다 적어요', { s: 's', c: 'mute' });
    g.L(175, 444, 'extended −10 box', { s: 's', b: true, alts: ['extended -10 box', 'extended −10 element', 'extended -10 element'] }); g.T(175, 464, '까지 풀려 실제로는 −11부터, 약 17 bp', { s: 's' });
    /* 작은 지도 */
    const mx = (p) => 64 + (p + 14) * 12;
    g.P(`M${mx(-14)} 516H${mx(6)}`, { c: 's-ink', dd: false });
    [[-11, '−11'], [-9, '−9'], [1, '+1'], [3, '+3']].forEach(([p, t]) => { g.P(`M${mx(p)} 510V522`, { c: 's-ink', dd: false }); g.T(mx(p), 538, t, { s: 's', b: true }); });
    g.P(`M${mx(-9)} 500H${mx(3)}`, { c: 's-red', m: true, m0: true, dd: false }); g.T(mx(-3), 492, 'DMS 결과', { s: 's', b: true, c: 'red' });
    g.P(`M${mx(-11)} 552H${mx(6)}`, { c: 's-pen', m: true, m0: true, dd: false }); g.T(mx(-2.5), 568, '실제로 풀리는 곳 (약 17 bp)', { s: 's', b: true, c: 'pen' });
    g.N(7, 46, 330);
  }, { hl: [22, 322, 306, 264], keep: true });
}, '슬라이드 p.13의 그림을 따라 그렸어요. 파란 가닥과 빨간 가닥이 DNA의 두 가닥이고, ★는 한쪽 끝에 붙인 동위원소 표지예요.', {
  src: '슬라이드 11 p.13 · p.15 · 12/7 수업',
  steps: [
    ['원리: DMS와 N1', 'A와 T는 수소 결합 [[2]]개로 짝을 지어요. 풀린 A의 [[N1]]에 DMS가 methyl기를 붙이면 A는 T와 다시 짝을 짓지 못해요.'],
    ['RNA polymerase를 붙임', '끝에 표지(★)한 DNA에 RNA polymerase를 붙여요. polymerase가 promoter의 AT-rich 자리를 녹여 bubble을 만들어요.'],
    ['DMS 처리', 'DMS는 bubble 안에서 드러난 A에만 methyl기(m)를 붙여요. 짝지은 곳의 A에는 붙지 않아요.'],
    ['polymerase를 뗌', 'polymerase를 떼면 DNA가 다시 감기지만, m이 붙은 A 자리는 짝을 못 지어 single strand로 남아요.'],
    ['S1 nuclease', '[[S1 nuclease]]는 double strand는 못 자르고 single strand만 잘라요. 그래서 ★에서 m 자리까지 길이가 다른 조각이 생겨요.'],
    ['전기영동', '조각을 전기영동하면 R⁺S⁺, 곧 polymerase와 S1을 다 넣은 lane에만 band가 생겨요. band는 [[−9|-9]]에서 [[+3]] 사이예요.'],
    ['해석', '−9에서 +3이 풀린 곳이에요. 12–13 bp라서 17 bp보다 적어요. 실제로는 extended −10 box까지 풀려 −11부터 약 17 bp가 풀려요.'],
  ],
});

/* ───────── 29.1l β subunit가 핵심인 증거: rifampicin과 affinity labeling (슬라이드 p.14 · p.15) ─────────
   위는 실험 1(subunit을 나눠 바꿔 끼움), 아래는 실험 2(active site에 붙는 reagent I과 ³²P-UTP). 쓰지 않는 subunit은 흐려지며 사라진다 */
const SUB = [['β', -20, -14, 20], ['β′', 20, -16, 20], ['α', -24, 20, 14], ['α', 6, 24, 14], ['σ', 36, 12, 13]];
const cluster = (g, cx, cy, red = [], o = {}) => SUB.forEach(([t, dx, dy, r]) => {
  const rd = red.includes(t); g.C(cx + dx, cy + dy, r, { c: rd ? 's-red f-red' : 's-ink f-sheet', dd: false }); g.T(cx + dx, cy + dy + 4.5, t, { s: 's', b: true, c: rd ? 'red' : '' });
  if (o.ring) g.C(cx + 8, cy + 4, 58, { c: 's-ink s-dash', dd: false });
});
const pillAt = (g, x, y, t, c) => { const w = Math.max(18, measure(t, 10, true) + 12); g.R(x - w / 2, y - 9, w, 18, { r: 9, c: c === 'ink' ? 's-ink f-sheet' : `s-${c} f-${c}`, dd: false }); g.T(x, y + 3.6, t, { s: 's', b: true, c: c === 'ink' ? '' : c }); return w; };

def('beta29', 'β subunit가 핵심인 증거: rifampicin과 affinity labeling', 1000, 600, (g) => {
  /* ───── 실험 1 ───── */
  const CS = [104, 100], CR = [104, 226], HY = [610, 163];
  g.T(40, 44, '실험 1. subunit을 바꿔 끼우기 (rifampicin)', { a: 's', b: true });
  const tok = (t, red, r) => ({ t, c: red ? 'red' : 'ink', r });
  g.S(1, () => {
    g.CMP(() => { cluster(g, ...CS); cluster(g, ...CR, ['β', 'β′', 'α', 'σ']); });
    g.T(CS[0] + 8, CS[1] + 58, 'rifampicin-sensitive', { s: 's', b: true }); g.T(CR[0] + 8, CR[1] + 58, 'rifampicin-resistant', { s: 's', b: true, c: 'red' });
    g.T(CS[0] + 8, CS[1] + 74, 'rifampicin이면 죽음', { s: 's', c: 'mute' }); g.T(CR[0] + 8, CR[1] + 74, '그래도 살아남음', { s: 's', c: 'mute' });
    g.N(1, 40, 74);
  }, { hl: [30, 56, 172, 270], keep: true });
  /* 2. 나누기: sensitive에서 α, β′, σ를, resistant에서 β만 */
  const SX = { α1: [270, 100], α2: [306, 100], 'β′': [346, 100], σ: [384, 100], βR: [326, 226] };
  g.S(2, () => {
    g.A(176, CS[1], 240, CS[1]); g.T(208, CS[1] - 10, 'Separate', { s: 's', b: true }); g.A(176, CR[1], 240, CR[1]); g.T(208, CR[1] - 10, 'Separate', { s: 's', b: true });
    g.CMP(() => {
      [['α', SX.α1, 14], ['α', SX.α2, 14], ['β′', SX['β′'], 20], ['σ', SX.σ, 13]].forEach(([t, [x, y], r]) => { g.C(x, y, r, { c: 's-ink f-sheet', dd: false }); g.T(x, y + 4.5, t, { s: 's', b: true }); });
      g.C(...SX.βR, 20, { c: 's-red f-red', dd: false }); g.T(SX.βR[0], SX.βR[1] + 4.5, 'β', { s: 's', b: true, c: 'red' });
    });
    g.T(330, CS[1] + 42, 'α, β′, σ만 가져옴', { s: 's', c: 'mute' }); g.T(330, CR[1] + 42, 'β만 가져옴', { s: 's', b: true, c: 'red' });
    g.N(2, 252, 74);
  }, { hl: [168, 56, 252, 230], keep: true });
  /* 배우: 두 효소의 subunit */
  const A = {};
  SUB.forEach(([t, dx, dy, r]) => { A['S' + t + dx] = g.ACT(tok(t, false, r), CS[0] + dx, CS[1] + dy, { hide: true }); A['R' + t + dx] = g.ACT(tok(t, true, r), CR[0] + dx, CR[1] + dy, { hide: true }); });
  g.S(1, () => Object.values(A).forEach((a, i) => a.show({ at: 0.1 + 0.03 * i })), { hlLive: null, keep: true });
  g.S(2, () => {
    const keepS = { 'α-24': SX.α1, α6: SX.α2, 'β′20': SX['β′'], σ36: SX.σ };
    SUB.forEach(([t, dx, dy]) => {
      const sk = A['S' + t + dx], rk = A['R' + t + dx], to = keepS[t + dx];
      if (to) sk.go([to], { at: 0.4, d: 1.0 }); else sk.go([[CS[0] + dx + 10, CS[1] + dy + 24]], { at: 0.4, d: 0.8, out: true });
      if (t === 'β') rk.go([SX.βR], { at: 0.6, d: 1.0 }); else rk.go([[CR[0] + dx + 10, CR[1] + dy + 24]], { at: 0.6, d: 0.8, out: true });
    });
  }, { hlLive: null });
  /* 3. 다시 조합: 전체가 rifampicin-resistant */
  g.S(3, () => {
    g.P(`M424 ${CS[1]}H468V${CR[1]}H424`, { c: 's-ink', dd: false }); g.A(468, HY[1], 542, HY[1]); g.T(506, HY[1] - 10, 'Reconstitute', { s: 's', b: true });
    g.CMP(() => cluster(g, ...HY, ['β']));
    g.T(HY[0] + 8, HY[1] + 58, '+ rifampicin', { s: 's', b: true });
    g.T(HY[0] + 8, HY[1] + 76, '그래도 transcription이 됨', { s: 's' });
    g.L(HY[0] + 8, HY[1] - 62, 'rifampicin-resistant', { s: 's', b: true, alts: ['resistant'] });
    g.R(744, 60, 244, 226, { r: 14, c: 's-ink f-paper', dd: false });
    g.T(866, 86, '결론', { b: true });
    g.T(866, 110, 'β 하나만 resistant여도', { s: 's' }); g.T(866, 128, '전체가 resistant', { s: 's' });
    g.T(866, 154, '→ β가 sensitivity와', { s: 's', b: true, c: 'red' }); g.T(866, 172, 'resistance의 determinant', { s: 's', b: true, c: 'red' });
    g.T(866, 198, 'streptolydigin으로도 같은 결과', { s: 's' }); g.T(866, 216, 'streptolydigin은 elongation을 막음', { s: 's', c: 'mute' });
    g.T(866, 244, '수업: “제일 중요한 건', { s: 's', c: 'mute' }); g.T(866, 262, '바로 Beta”', { s: 's', c: 'mute' });
    g.N(3, 548, 74);
  }, { hl: [416, 56, 584, 232], keep: true });
  g.S(3, () => {
    const to = { 'α-24': [-24, 20], α6: [6, 24], 'β′20': [20, -16], σ36: [36, 12] };
    SUB.forEach(([t, dx, dy]) => { if (to[t + dx]) A['S' + t + dx].go([[HY[0] + dx, HY[1] + dy]], { at: 0.3, d: 1.2, curve: true }); });
    A['Rβ-20'].go([[HY[0] - 20, HY[1] - 14]], { at: 0.5, d: 1.2 });
    g.GO({ t: 'rif', c: 'half', pill: true }, [[HY[0] + 120, HY[1] - 40], [HY[0] + 50, HY[1] - 10]], { at: 1.9, d: 0.7 });
    pop(g, HY[0] - 20, HY[1] - 14, 2.6, 0.6);
  }, { hlLive: null });

  /* ───── 실험 2 ───── */
  const PY = 462, PX = 330, NH = [PX + 98, PY];
  g.T(40, 336, '실험 2. affinity labeling: active site는 어느 subunit에?', { a: 's', b: true });
  const AD = [544, PY];
  g.S(4, () => {
    g.E(PX, PY, 96, 54, { c: 's-ink f-glass', dd: false }); g.T(PX, PY - 64, 'RNA polymerase', { s: 's', b: true });
    [['α', PX - 60, PY + 8, 13], ['α', PX - 32, PY + 30, 13], ['β′', PX - 4, PY - 4, 18], ['σ', PX - 64, PY - 18, 12], ['β', PX + 52, PY + 8, 18]].forEach(([t, x, y, r]) => { g.C(x, y, r, { c: t === 'β' ? 's-red f-red' : 's-ink f-sheet', dd: false }); g.T(x, y + 4.5, t, { s: 's', b: true, c: t === 'β' ? 'red' : '' }); });
    g.T(NH[0] + 2, NH[1] + 4, 'NH', { a: 's', s: 's', b: true }); g.T(NH[0] + 2, NH[1] + 24, 'active site', { a: 's', s: 's', c: 'mute' });
    g.CMP(() => { pillAt(g, 130, 404, 'P', 'half'); pillAt(g, 154, 404, 'P', 'half'); pillAt(g, 178, 404, 'P', 'half'); pillAt(g, 210, 404, 'A', 'ink'); });
    g.T(170, 432, 'reagent I', { s: 's', b: true }); g.L(170, 452, 'ATP analog', { s: 's', b: true, alts: ['ATP 유사체', 'ATP'] }); g.T(170, 470, 'phosphate 셋', { s: 's', c: 'mute' });
    g.P(`M${NH[0] + 22} ${PY}H470`, { c: 's-ink', dd: false });
    g.CMP(() => pillAt(g, 500, PY, 'P–P–P–A', 'half'));
    g.T(474, PY - 22, 'amino group에 붙음', { s: 's', b: true });
    g.N(4, 40, 360);
    const r1 = g.ACT({ t: 'P–P–P–A', c: 'half', pill: true }, 170, 404, { hide: true }); r1.show({ at: 0.2 }); r1.go([[500, PY]], { at: 0.5, d: 1.2, curve: true });
  }, { hl: [30, 352, 560, 160], keep: true });
  g.S(5, () => {
    g.P(`M532 ${PY + 6}L546 ${PY + 18}`, { c: 's-ink', dd: false });
    g.CMP(() => pillAt(g, 570, PY + 26, '³²P–U', 'red'));
    g.T(AD[0] + 116, PY + 66, '3′-OH와 phosphodiester bond', { s: 's', b: true, c: 'red' });
    g.T(AD[0] + 116, PY + 84, 'active site에서만 일어남', { s: 's', c: 'mute' });
    g.T(650, 396, '³²P-UTP', { s: 's', b: true, c: 'red' });
    g.N(5, 552, 372);
    const u = g.ACT({ t: '³²P–U', c: 'red', pill: true }, 650, 416, { hide: true }); u.show({ at: 0.2 }); u.go([[570, PY + 26]], { at: 0.5, d: 1.0, curve: true });
    pop(g, 540, PY + 12, 1.6, 0.5);
  }, { hl: [538, 352, 214, 212], keep: true });
  /* 6. 전기영동: 단백질 염색에는 넷, ³²P에는 β만 */
  const GX = 756, GY = 364, LA = GX + 70, LB = GX + 170, BY = { 'β′': GY + 34, β: GY + 50, σ: GY + 94, α: GY + 148 };
  g.S(6, () => {
    g.R(GX + 30, GY, 190, 184, { r: 8, c: 's-ink f-sheet', dd: false });
    g.T(LA, GY - 8, '단백질 염색', { s: 's', b: true }); g.T(LB, GY - 8, '³²P 사진', { s: 's', b: true, c: 'red' });
    Object.entries(BY).forEach(([t, y]) => { g.R(LA - 30, y - 4, 60, 8, { r: 3, c: 's-ink f-dark', dd: false }); g.T(GX + 22, y + 4, t, { a: 'e', s: 's', b: true }); });
    g.CMP(() => g.R(LB - 30, BY.β - 5, 60, 10, { r: 3, c: 's-red f-red', dd: false }));
    g.T(GX + 125, GY + 206, 'β만 표지됨', { s: 's', b: true, c: 'red' });
    g.T(GX + 125, GY + 224, '→ active site는 β에 있거나 가까이', { s: 's' });
    g.N(6, GX + 6, GY - 22);
    const b = g.ACT({ box: [60, 10, 3], cls: 'mt-red' }, LB, BY.β, { hide: true }); b.show({ at: 0.6, pop: true, d: 0.4 });
    pop(g, LB, BY.β, 0.6, 0.8);
  }, { hl: [GX - 20, GY - 36, 254, 270], keep: true });
}, '슬라이드 p.14와 p.15의 두 실험을 옮겼어요. 빨간 것이 rifampicin-resistant 세균의 subunit이거나 ³²P 표지예요.', {
  src: '슬라이드 11 p.14 · p.15 · 12/7 수업',
  steps: [
    ['Rifampicin과 두 세균', 'rifampicin은 transcription [[initiation]]을 막는 항생제예요. 대부분 세균은 죽지만 버티는 resistant 세균이 있어요.'],
    ['Subunit 나누기', '두 세균의 RNA polymerase를 subunit으로 나눠요. sensitive에서는 α, β′, σ를, resistant에서는 β만 가져와요.'],
    ['다시 조합하기', '둘을 섞어 다시 조합하면 전체가 rifampicin-resistant가 돼요. 그래서 [[β|beta]]가 결정 인자예요. streptolydigin으로도 같은 결과가 나와요.'],
    ['Affinity reagent I', 'reagent I은 phosphate가 셋인 [[ATP]] 유사체예요. active site의 amino group에 붙어요.'],
    ['³²P-UTP', '³²P로 표지한 UTP가 reagent I의 3′-OH와 [[phosphodiester bond]]를 만들어요. 이 반응은 active site에서만 일어나요.'],
    ['전기영동: β만 표지', '전기영동하면 core subunit 가운데 β만 표지돼요. active site는 β에 있거나 β 가까이 있어요. 두 실험을 이으면 β가 transcription의 핵심이에요.'],
  ],
});

/* ───────── 29.1n Termination: hairpin-oligo(U)와 네 과정 (슬라이드 p.7 · p.19) ─────────
   장면은 init29와 같은 DNA(왼쪽 x 30–640)에서 core가 gene 끝에 다다른다. 오른쪽은 슬라이드 p.19의 hairpin 서열.
   RNA의 길(ttrk): 3′ 끝에서 80은 template와 hybrid(oligo(U)), 그다음 효소 밖으로 나와 210부터가 inverted repeat.
   f = 0이면 왼쪽 위로 곧게, f = 1이면 줄기 80, 고리 16π, 줄기 80의 hairpin. RNA는 칸 6의 꺾은선으로 그린다 */
const TX1 = 640, TE = 500;
const ttrk = (e, s, f) => {
  if (s <= 210) return ipTrk(e, s);
  const [x0, y0] = ipTrk(e, 210), d = s - 210, a = [x0 - 0.7071 * d, y0 - 0.7071 * d], yTop = y0 - 80, LP = 16 * Math.PI;
  let b;
  if (d <= 80) b = [x0, y0 - d];
  else if (d <= 80 + LP) { const th = Math.PI + (d - 80) / 16; b = [x0 + 16 + 16 * Math.cos(th), yTop + 16 * Math.sin(th)]; }
  else { const d3 = d - 80 - LP; b = d3 <= 80 ? [x0 + 32, yTop + d3] : [x0 + 32 + 0.7071 * (d3 - 80), y0 - 0.7071 * (d3 - 80)]; }
  return [mix(a[0], b[0], f), mix(a[1], b[1], f)];
};
const TSMAX = 470;
const ttrkD = (tf, e, f, smax = TSMAX, n = 64) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(tf(ttrk(e, smax * (1 - i / n), f))); return 'M' + pts.map(XY).join('L'); };
/* hairpin 줄기의 짝(f = 1일 때) */
const stemD = (tf, e) => { const [x0, y0] = ipTrk(e, 210); let d = ''; for (let k = 0; k < 8; k++) { const y = y0 - 5 - 10 * k; d += `M${XY(tf([x0 + 6, y]))}L${XY(tf([x0 + 26, y]))}`; } return d; };

def('term29', 'Termination: hairpin-oligo(U)와 네 과정', 1000, 540, (g) => {
  g.add(GST);
  const id = (p) => p;
  /* ───── 오른쪽: 슬라이드 p.19의 hairpin 서열 ───── */
  {
    const XL = 852, XR = 888, YB = 412, DY = 21, st = [['G', 'C'], ['C', 'G'], ['C', 'G'], ['G', 'C'], ['C', 'G'], ['C', 'G'], ['A', 'U'], ['G', 'C']];
    g.R(664, 92, 330, 428, { r: 16, c: 's-ink f-paper', dd: false });
    g.T(830, 116, 'Termination signal의 RNA (p.19)', { s: 's', b: true });
    st.forEach(([l, r], k) => { const y = YB - DY * k; g.T(XL, y, l, { s: 's', b: true, mono: true, c: 'pen' }); g.T(XR, y, r, { s: 's', b: true, mono: true, c: 'pen' }); g.T((XL + XR) / 2, y - 1, '·', { s: 's', b: true }); });
    const cy = YB - DY * 8 - 16, loop = ['U', 'U', 'C', 'G', 'G'];
    loop.forEach((t, k) => { const a = Math.PI * (1 + (k + 0.5) / 5), x = (XL + XR) / 2 + 26 * Math.cos(a), y = cy + 22 * Math.sin(a); g.T(x, y + 4, t, { s: 's', b: true, mono: true }); });
    '5′ U A A U C C C A C A'.split(' ').reverse().forEach((t, k) => g.T(XL - 18 - 15 * k, YB + 30, t, { s: 's', b: true, mono: true, c: k === 9 ? 'mute' : '' }));
    g.R(XR + 24, YB + 16, 64, 20, { r: 5, c: 's-ink f-lsoft', dd: false });
    ['A', 'U', 'U', 'U', 'U'].forEach((t, k) => g.T(XR + 12 + 15 * k, YB + 30, t, { s: 's', b: true, mono: true }));
    g.T(XR + 86, YB + 30, '3′', { a: 's', s: 's', b: true, c: 'mute' });
    g.P(`M${XL - 8} ${YB + 22}L${XL - 2} ${YB + 6}M${XR + 8} ${YB + 22}L${XR + 2} ${YB + 6}`, { c: 's-thin', dd: false });
  }
  g.S(2, () => {
    g.L(752, 216, 'GC-rich stem', { s: 's', b: true, alts: ['GC rich stem', 'stem', 'GC-rich'] });
    g.T(752, 236, 'G·C는 수소 결합 3개', { s: 's' }); g.T(752, 254, '끊기 어려움', { s: 's', c: 'mute' });
    g.T(900, 160, 'loop', { a: 's', s: 's', c: 'mute' });
    g.N(2, 686, 138);
  }, { hl: [670, 130, 316, 300], keep: true });
  g.S(3, () => {
    g.L(938, 482, 'oligo(U)', { s: 's', b: true, alts: ['oligo U', 'poly(U)', 'UUUU'] });
    g.T(830, 506, 'template의 A와 U·A, 수소 결합 2개라 약함', { s: 's' });
    g.N(3, 686, 482);
  }, { hl: [670, 420, 316, 98], keep: true });

  /* ───── 왼쪽 정지 그림: 2×2 칸(슬라이드 p.7의 네 과정) ───── */
  const S0 = 0.45, CELL = [[10, 236], [330, 236], [10, 470], [330, 470]];
  const tfC = (k) => (p) => [CELL[k][0] + S0 * p[0], CELL[k][1] + S0 * (p[1] - IP.YM)];
  const put = (q, fn) => { g.add(`<g transform="translate(${XY(q)})">`); fn(); g.add('</g>'); };
  const mark = (tf) => {
    const a = tf([80, IP.T0 - 14]), b = tf([290, IP.T0 - 14]), m = (a[0] + b[0]) / 2;
    g.A(a[0], a[1], m - 5, a[1], { c: 's-ok', m: 'ok' }); g.A(b[0], b[1], m + 5, b[1], { c: 's-ok', m: 'ok' });
    const c = tf([420, IP.B0 + 18]), d = tf([500, IP.B0 + 18]); g.P(`M${XY(c)}L${XY(d)}`, { c: 's-half', dd: false });
  };
  const cell = (k, st) => {
    const tf = tfC(k);
    if (st.core) put(tf(st.core), () => ipCore(g, S0, ''));
    g.P(ipRungL(tf, st.ra), { c: 'ip-rung2', dd: false }); g.P(ipRungR(tf, st.rb, TX1), { c: 'ip-rung2', dd: false });
    g.P(ipStrand(tf, IP.T0, -1, st.xa, st.xb, st.h, TX1), { c: 's-pen', dd: false }); g.P(ipStrand(tf, IP.B0, 1, st.xa, st.xb, st.h, TX1), { c: 's-red', dd: false });
    if (st.rna) { const o = st.off || [0, 0], tf2 = (p) => tf([p[0] + o[0], p[1] + o[1]]); g.P(ttrkD(tf2, TE, st.f, 430), { c: 'ip-bead2', dd: false }); if (st.f === 1) g.P(stemD(tf2, TE), { c: 's-thin', dd: false }); }
    mark(tf);
  };
  const B = { xa: TE - 120, xb: TE + 40, h: IP.H, ra: TE - 120, rb: TE + 40 }, SHUT = { xa: TE - 120, xb: TE + 40, h: 0, ra: TE - 40, rb: TE - 40 }, OFF = [-170, -80];
  const lab = (k, t1, t2, dx = 0) => { const [x, y] = CELL[k - 1]; g.T(x + 40, y - 136, t1, { a: 's', s: 's', b: true }); g.T(x + 40 + dx, y - 118, t2, { a: 's', s: 's', c: 'mute' }); g.N(k, x + 22, y - 140); };
  const HL = (k) => [CELL[k - 1][0] - 6, CELL[k - 1][1] - 160, 316, 222];
  g.S(1, () => g.CMP(() => { cell(0, { ...B, core: [TE - 100, IP.YM], rna: 1, f: 0 }); lab(1, 'terminator에 다다름', 'inverted repeat와 A를 읽음'); }), { hl: HL(1), hlLive: null, keep: true });
  g.S(2, () => g.CMP(() => { cell(1, { ...B, core: [TE - 100, IP.YM], rna: 1, f: 1 }); lab(2, '① bond 만들기가 멈춤', 'RNA에 hairpin이 생김'); }), { hl: HL(2), hlLive: null, keep: true });
  g.S(3, () => g.CMP(() => { cell(2, { ...B, core: [TE - 100, IP.YM], rna: 1, f: 1, off: [-170, -100] }); lab(3, '② RNA-DNA hybrid가 떨어짐', 'RNA가 template에서 풀려남', 110); }), { hl: HL(3), hlLive: null, keep: true });
  g.S(4, () => g.CMP(() => {
    cell(3, { ...SHUT }); const tf = tfC(3), q = tf([TE - 60, IP.YM - 150]); put(q, () => ipCore(g, S0, '')); const q0 = tf([TE - 100, IP.YM - 40]); g.A(q0[0], q0[1], q[0] - 8, q[1] + 28, { c: 's-ink' });
    lab(4, '③ DNA가 다시 감김', '④ polymerase가 떨어짐');
  }), { hl: HL(4), hlLive: null, keep: true });
  g.CMP(() => { g.T(20, 60, '새 RNA의 inverted repeat가 hairpin이 되고, 그 뒤 U들이 template의 A와 짝을 지어요. 초록 화살표가 inverted repeat, 주황 선이 A들이에요.', { a: 's', s: 's', c: 'mute' }); });

  /* ───── 장면 ───── */
  g.ACT({ t: '', r: 1 }, -40, -40, { hide: true });
  const dna = (st) => {
    g.P(ipRungL(id, st.ra), { c: 'ip-rung', dd: false }); g.P(ipRungR(id, st.rb, TX1), { c: 'ip-rung', dd: false });
    g.P(ipStrand(id, IP.T0, -1, st.xa, st.xb, st.h, TX1), { c: 's-pen', dd: false }); g.P(ipStrand(id, IP.B0, 1, st.xa, st.xb, st.h, TX1), { c: 's-red', dd: false });
  };
  const marks = () => {
    g.A(80, IP.B0 + 44, 178, IP.B0 + 44, { c: 's-ok', m: 'ok' }); g.A(290, IP.B0 + 44, 192, IP.B0 + 44, { c: 's-ok', m: 'ok' }); g.T(185, IP.B0 + 64, 'inverted repeat (GC-rich)', { s: 's', b: true, c: 'ok' });
    g.P(`M420 ${IP.B0 + 44}H500`, { c: 's-half', dd: false }); g.T(460, IP.B0 + 64, 'template의 A들', { s: 's', b: true, c: 'half' });
    g.T(18, IP.T0 + 4, '5′', { a: 'e', s: 's', b: true, c: 'pen' }); g.T(18, IP.B0 + 4, '3′', { a: 'e', s: 's', b: true, c: 'red' });
  };
  const capt = (T, t0, s1, s2) => lbl(g, T, [330, 512], () => { g.T(0, 0, s1, { b: true }); if (s2) g.T(0, 20, s2, { s: 's', c: 'mute' }); }, t0);
  const core = (xy) => put(xy, () => ipCore(g, 1));
  /* 1. terminator에 다다름: core가 조금 더 가서 gene 끝의 A들까지 */
  {
    const T = 3.4, t0 = 0.4, t1 = 2.0, o = { at: 0, d: T, lin: true, ts: tsOf(T, [[t0, t1, 8]]) };
    const e = (t) => mix(TE - 60, TE, c01((t - t0) / (t1 - t0)));
    g.S(1, () => g.LIVE(() => {
      head29(g, '1. Terminator에 다다름', 'gene 끝 가까이에 서로 상보적인 서열(inverted repeat)이 있고, 그 뒤 template에 A가 이어져요.');
      g.MG((v) => [e(v * T) - 100, IP.YM], () => ipCore(g, 1), o);
      g.MP((v) => { const x = e(v * T); return ipRungL(id, x - 120); }, { ...o, c: 'ip-rung' }); g.MP((v) => ipRungR(id, e(v * T) + 40, TX1), { ...o, c: 'ip-rung' });
      g.MP((v) => { const x = e(v * T); return ipStrand(id, IP.T0, -1, x - 120, x + 40, IP.H, TX1); }, { ...o, c: 's-pen' });
      g.MP((v) => { const x = e(v * T); return ipStrand(id, IP.B0, 1, x - 120, x + 40, IP.H, TX1); }, { ...o, c: 's-red' });
      g.MP((v) => { const x = e(v * T), L = TSMAX + (x - TE + 60), s0 = L - 10 * Math.ceil((L - TSMAX) / 10); return ttrkD(id, x, 0, s0); }, { ...o, c: 'ip-bead' });
      marks(); capt(T, t1, 'RNA polymerase가 gene 끝의 terminator를 읽어요', '새 RNA에 inverted repeat와 U들이 생겨요');
    }), { hlLive: null });
  }
  /* 2. hairpin: RNA가 접히고 polymerase가 멈춘다 */
  {
    const T = 3.6, t0 = 0.4, t1 = 2.2, o = { at: 0, d: T, lin: true, ts: tsOf(T, [[t0, t1, 8]]) };
    const f = (t) => ramp(t, t0, t1);
    g.S(2, () => g.LIVE(() => {
      head29(g, '2. Hairpin이 생겨 멈춤', '새 RNA의 inverted repeat가 자기들끼리 붙어 GC-rich hairpin이 돼요. RNA polymerase가 더 가지 못해요.');
      core([TE - 100, IP.YM]); dna(B);
      g.MP((v) => ttrkD(id, TE, f(v * T)), { ...o, c: 'ip-bead' });
      lbl(g, T, [0, 0], () => g.P(stemD(id, TE), { c: 's-thin', dd: false }), t1 - 0.1);
      lbl(g, T, [0, 0], () => { const [x0, y0] = ipTrk(TE, 210); g.T(x0 - 14, y0 - 46, 'hairpin', { a: 'e', s: 's', b: true, c: 'ok' }); }, t1);
      marks(); capt(T, t1 + 0.2, '① phosphodiester bond 만들기가 멈춰요', 'G·C는 수소 결합 3개라 hairpin을 끊기 어려워요');
    }), { hlLive: null });
    g.S(2, () => { const [x0, y0] = ipTrk(TE, 210); pops(g, [[x0 + 16, y0 - 40]], 2.3); }, { hlLive: null });
  }
  /* 3. hybrid가 떨어져 RNA가 풀려난다 */
  {
    const T = 3.4, t0 = 0.5, t1 = 2.1, o = { at: 0, d: T, lin: true, ts: tsOf(T, [[t0, t1, 10]]) };
    g.S(3, () => g.LIVE(() => {
      head29(g, '3. RNA-DNA hybrid가 떨어짐', 'oligo(U)는 template의 A와 U·A로 짝을 지어요. 수소 결합이 2개라 약해서 RNA가 풀려나요.');
      core([TE - 100, IP.YM]); dna(B);
      g.MG((v) => { const u = ramp(v * T, t0, t1); return [OFF[0] * u, OFF[1] * u]; }, () => { g.P(ttrkD(id, TE, 1), { c: 'ip-bead', dd: false }); g.P(stemD(id, TE), { c: 's-thin', dd: false }); }, o);
      marks(); capt(T, t1, '② RNA-DNA hybrid가 떨어져요', '새 RNA가 template에서 풀려나요');
    }), { hlLive: null });
  }
  /* 4. DNA가 다시 감기고 polymerase가 떨어진다 */
  {
    const T = 4.0, t0 = 0.4, t1 = 1.8, t2 = 2.0, t3 = 3.4, o = { at: 0, d: T, lin: true, ts: tsOf(T, [[t0, t1, 10], [t2, t3, 8]]) };
    const st = (t) => { const u = ramp(t, t0, t1); return { xa: TE - 120, xb: TE + 40, h: IP.H * (1 - u), ra: mix(TE - 120, TE - 40, u), rb: mix(TE + 40, TE - 40, u) }; };
    g.S(4, () => g.LIVE(() => {
      head29(g, '4. DNA가 감기고 polymerase가 떨어짐', '풀렸던 DNA가 다시 감기고, RNA polymerase가 DNA에서 떨어져요.');
      g.MG((v) => { const u = ramp(v * T, t2, t3); return [TE - 100 + 90 * u, IP.YM - 130 * u]; }, () => ipCore(g, 1), { ...o, op: (v) => 1 - 0.5 * ramp(v * T, t2, t3) });
      g.MP((v) => ipRungL(id, st(v * T).ra), { ...o, c: 'ip-rung' }); g.MP((v) => ipRungR(id, st(v * T).rb, TX1), { ...o, c: 'ip-rung' });
      g.MP((v) => { const s = st(v * T); return ipStrand(id, IP.T0, -1, s.xa, s.xb, s.h, TX1); }, { ...o, c: 's-pen' });
      g.MP((v) => { const s = st(v * T); return ipStrand(id, IP.B0, 1, s.xa, s.xb, s.h, TX1); }, { ...o, c: 's-red' });
      put(OFF, () => { g.P(ttrkD(id, TE, 1), { c: 'ip-bead', dd: false }); g.P(stemD(id, TE), { c: 's-thin', dd: false }); });
      marks(); capt(T, t1, '③ DNA가 다시 감기고 ④ polymerase가 떨어져요', '여기까지가 termination의 네 과정이에요');
    }), { hlLive: null });
  }
}, '슬라이드 p.19의 그림과 p.7의 네 과정을 같이 그렸어요. 녹음은 DNA처럼 설명했지만, 슬라이드대로 hairpin은 새로 합성된 RNA에 생겨요.', {
  src: '슬라이드 11 p.7 · p.19 · 12/7 수업',
  steps: [
    ['Terminator에 다다름', 'gene 끝 가까이에 서로 상보적인 서열, 곧 [[inverted repeat]]가 있어요. 그 뒤 template에는 A가 이어져서 새 RNA에 U들이 생겨요.'],
    ['Hairpin → bond 멈춤', '새 RNA의 inverted repeat가 자기들끼리 붙어 GC-rich [[hairpin]]이 돼요. RNA polymerase가 지나가지 못해 bond 만들기가 멈춰요. G·C는 수소 결합이 3개라 끊기 어려워요.'],
    ['Hybrid가 떨어짐', 'hairpin 뒤의 [[oligo(U)|oligo U|UUUU]]는 template의 A와 짝을 지어요. U·A는 수소 결합이 2개라 약해서 RNA-DNA hybrid가 떨어져요.'],
    ['DNA rewinding, polymerase 떨어짐', '풀렸던 DNA가 다시 감기고 RNA polymerase가 DNA에서 떨어져요. bond 멈춤, hybrid 분리, rewinding, polymerase 분리가 네 과정이에요.'],
  ],
});

/* ───────── 29.1n ρ protein (슬라이드 p.8 · p.19 아래) ─────────
   위는 ρ를 넣는 때와 RNA 크기, 아래는 ρ가 RNA를 따라 올라가는 장면. 아래 장면은 init29의 장면을 0.62배로 줄이고 위아래를 뒤집었다
   (template strand가 위, RNA는 아래로 나온다). ρ는 RNA의 5′ 쪽(s 380)에 붙어 3′ 쪽(s 215, 효소 바로 밖)으로 간다 */
const RS = 0.62, ROX = 20, ROY = 364, RE = 560, RL = 330;
const rtf = (p) => [ROX + RS * p[0], ROY - RS * (p[1] - IP.YM)];
const rnaPath = (tf, L = RL) => `M${XY(tf(ipTrk(RE, L)))}` + curveC((s) => tf(ipTrk(RE, s)), L, 0, 12);
const rho = (g) => { g.E(0, 0, 22, 11, { c: 's-half f-half', dd: false }); g.E(0, 6, 22, 11, { c: 's-half f-half', dd: false }); g.T(30, 8, 'ρ', { a: 's', b: true, c: 'half' }); };

def('rho29', 'ρ protein이 transcription을 끝내는 방법', 1000, 560, (g) => {
  g.add(GST);
  /* ───── 위: ρ site와 ρ를 넣는 때 ───── */
  const DY = 112, X5 = 150, XE = 520, RHO = [270, 320, 370], BY = [192, 220, 248, 276];
  const ends = [XE, RHO[0], RHO[1], RHO[2]], names = ['ρ 없음 → 23S', 'ρ를 시작할 때 → 10S', 'ρ를 30초 뒤 → 13S', 'ρ를 2분 뒤 → 17S'];
  g.S(1, () => {
    g.P(`M${X5 - 20} ${DY}H${XE + 40}`, { c: 's-ink', dd: false }); g.T(X5 - 30, DY + 4, 'DNA template', { a: 'e', s: 's', b: true });
    g.A(X5, DY - 34, X5, DY - 6); g.T(X5, DY - 40, 'Initiation', { s: 's', b: true });
    g.A(XE, DY - 34, XE, DY - 6); g.T(XE, DY - 40, 'ρ가 없을 때 끝나는 곳', { s: 's', b: true });
    RHO.forEach((x) => g.A(x, DY + 28, x, DY + 6, { c: 's-half', m: 'half' })); g.L(320, DY + 46, 'ρ sites', { s: 's', b: true, c: 'half', alts: ['ρ site', 'rho sites', 'rho site'] });
    g.T(X5 - 30, BY[0] + 4, 'RNA', { a: 'e', s: 's', b: true });
    g.CMP(() => g.P(`M${X5} ${BY[0]}H${XE}`, { c: 's-ok', dd: false }));
    g.T(X5 - 6, BY[0] + 4, '5′', { a: 'e', s: 's', b: true, c: 'ok' }); g.T(XE + 8, BY[0] + 4, '3′', { a: 's', s: 's', b: true, c: 'ok' });
    g.T(600, BY[0] + 4, names[0], { a: 's', s: 's', b: true });
    g.N(1, 40, 60);
  }, { hl: [30, 48, 740, 160], keep: true });
  g.S(2, () => {
    [1, 2, 3].forEach((k) => {
      g.CMP(() => g.P(`M${X5} ${BY[k]}H${ends[k]}`, { c: 's-ok', dd: false }));
      g.T(X5 - 6, BY[k] + 4, '5′', { a: 'e', s: 's', b: true, c: 'ok' }); g.T(ends[k] + 8, BY[k] + 4, '3′', { a: 's', s: 's', b: true, c: 'ok' });
      g.T(600, BY[k] + 4, names[k], { a: 's', s: 's', b: k === 1 });
    });
    g.R(760, 180, 228, 104, { r: 12, c: 's-ink f-paper', dd: false });
    g.T(874, 204, 'ρ site는 gene 중간에도 있음', { s: 's', b: true }); g.T(874, 224, '늦게 넣을수록 RNA가 길어요', { s: 's' });
    g.T(874, 248, '길이가 다른 mRNA가', { s: 's', c: 'mute' }); g.T(874, 266, '나올 수 있어요', { s: 's', c: 'mute' });
    g.N(2, 40, 220);
  }, { hl: [30, 172, 960, 120], keep: true });
  /* 2단계 장면: RNA가 자라다가 ρ site에서 멈춘다 */
  g.ACT({ t: '', r: 1 }, -40, -40, { hide: true });
  {
    const T = 3.6, o = { at: 0, d: T, lin: true, ts: tsOf(T, [[0.2, 3.2, 8]]) };
    g.S(1, () => g.LIVE(() => g.MP((v) => `M${X5} ${BY[0]}H${(mix(X5, XE, c01((v * T - 0.2) / 2.4))).toFixed(1)}`, { ...o, c: 's-ok' })), { hlLive: null });
    g.S(2, () => g.LIVE(() => {
      g.P(`M${X5} ${BY[0]}H${XE}`, { c: 's-ok', dd: false });
      [1, 2, 3].forEach((k) => g.MP((v) => `M${X5} ${BY[k]}H${(mix(X5, ends[k], c01((v * T - 0.3 - 0.5 * k) / 1.2))).toFixed(1)}`, { ...o, c: 's-ok' }));
    }), { hlLive: null });
    g.S(2, () => [1, 2, 3].forEach((k) => g.POP('ex', ends[k], BY[k], { at: 1.5 + 0.5 * k, d: 0.3, hold: 0.4, pulse: true })), { hlLive: null });
  }

  /* ───── 아래: ρ가 RNA를 따라 올라가 hybrid를 끊는다 ───── */
  const BUB = { xa: RE - 120, xb: RE + 40, h: IP.H, ra: RE - 120, rb: RE + 40 };
  const scene = () => {
    const c = rtf([RE - 100, IP.YM]);
    g.add(`<g transform="translate(${XY(c)}) scale(1 -1)">`); g.R(-150 * RS, -75 * RS, 300 * RS, 150 * RS, { r: 62 * RS, c: 's-ink f-cglass', dd: false }); g.add('</g>');
    g.T(c[0] + 120, c[1] - 52, 'RNA polymerase', { s: 's', b: true });
    g.P(ipRungL(rtf, BUB.ra), { c: 'ip-rung2', dd: false }); g.P(ipRungR(rtf, BUB.rb), { c: 'ip-rung2', dd: false });
    g.P(ipStrand(rtf, IP.T0, -1, BUB.xa, BUB.xb, BUB.h), { c: 's-pen', dd: false }); g.P(ipStrand(rtf, IP.B0, 1, BUB.xa, BUB.xb, BUB.h), { c: 's-red', dd: false });
    const l = rtf([IP.X0, 0])[0], r = rtf([IP.X1, 0])[0];
    g.T(l - 6, rtf([0, IP.B0])[1] + 4, '3′', { a: 'e', s: 's', b: true, c: 'red' }); g.T(r + 6, rtf([0, IP.B0])[1] + 4, '5′', { a: 's', s: 's', b: true, c: 'red' });
    g.T(l - 6, rtf([0, IP.T0])[1] + 4, '5′', { a: 'e', s: 's', b: true, c: 'pen' }); g.T(r + 6, rtf([0, IP.T0])[1] + 4, '3′', { a: 's', s: 's', b: true, c: 'pen' });
    g.CMP(() => rnaG());
  };
  const at = (s) => rtf(ipTrk(RE, s));
  const rnaG = () => { g.P(rnaPath(rtf), { c: 'ip-bead2', dd: false }); const p5 = rtf(ipTrk(RE, RL)); g.T(p5[0] - 10, p5[1] + 4, 'ppp 5′', { a: 'e', s: 's', b: true, c: 'ok' }); };
  const S1 = 305, S2 = 215;
  g.S(3, () => {
    scene();
    g.CMP(() => { const p = at(S1); g.add(`<g transform="translate(${XY(p)})" opacity=".45">`); rho(g); g.add('</g>'); });
    g.T(at(S1)[0] - 30, at(S1)[1] + 36, 'ρ가 새 RNA에 붙음', { a: 'e', s: 's', b: true });
    g.N(3, 40, 318);
  }, { hl: [12, 300, 644, 256], keep: true });
  g.S(4, () => {
    const a = at(S1 - 20), b = at(S2 + 22);
    g.A(a[0] - 50, a[1], b[0] - 50, b[1], { c: 's-half', m: 'half' });
    g.CMP(() => { const p = at(S2); g.add(`<g transform="translate(${XY(p)})">`); rho(g); g.add('</g>'); });
    g.T(at(S2)[0] - 60, (a[1] + b[1]) / 2 - 6, 'ATP + H₂O', { a: 'e', s: 's', b: true }); g.T(at(S2)[0] - 60, (a[1] + b[1]) / 2 + 12, '→ ADP + Pᵢ', { a: 'e', s: 's', b: true });
    g.R(640, 316, 348, 112, { r: 12, c: 's-ink f-paper', dd: false });
    g.L(814, 342, 'RNA-DNA helicase', { s: 's', b: true, alts: ['helicase'] });
    g.T(814, 362, 'ATP hydrolysis로 RNA를 따라', { s: 's' }); g.T(814, 380, 'RNA polymerase 쪽으로 올라감', { s: 's' });
    g.T(814, 404, '수업: “강제로 뜯어냅니다”', { s: 's', c: 'mute' });
    g.N(4, 652, 316);
  }, { hl: [12, 300, 978, 256], keep: true });
  g.S(5, () => {
    g.R(640, 440, 348, 96, { r: 12, c: 's-ink f-paper', dd: false });
    g.T(814, 464, 'ρ site에서 따라잡으면', { s: 's', b: true }); g.T(814, 484, 'RNA-DNA hybrid를 풀어', { s: 's' }); g.T(814, 504, 'RNA를 template에서 떼어 냄', { s: 's', b: true, c: 'red' });
    g.T(814, 526, 'hairpin 없이 끝내는 방법', { s: 's', c: 'mute' });
    g.N(5, 652, 440);
  }, { hl: [632, 432, 364, 112], keep: true });
  /* 장면(단계별): 3 ρ가 붙고, 4 올라가고, 5 RNA와 같이 떨어져 나간다 */
  {
    const T3 = 2.6, o3 = { at: 0, d: T3, lin: true, ts: [0, 1] };
    g.S(3, () => g.LIVE(() => { rnaG(); lbl(g, T3, at(S1), () => rho(g), 0.4); }), { hlLive: null });
    const T4 = 4.6, t0 = 0.4, t1 = 3.8, o4 = { at: 0, d: T4, lin: true, ts: tsOf(T4, [[t0, t1, 8]]) };
    g.S(4, () => g.LIVE(() => { rnaG(); g.MG((v) => at(mix(S1, S2, c01((v * T4 - t0) / (t1 - t0)))), () => rho(g), o4); }), { hlLive: null });
    g.S(4, () => [0, 1, 2].forEach((k) => { const p = at(mix(S1, S2, (k + 0.5) / 3)); g.GO({ t: 'ATP', c: 'lime', pill: true }, [[p[0] + 90, p[1] - 10], [p[0] + 16, p[1]]], { at: t0 + 1.1 * k, d: 0.5 }); g.GO({ t: 'ADP', c: 'half', pill: true }, [[p[0] + 16, p[1] + 8], [p[0] + 86, p[1] + 26]], { at: t0 + 1.1 * k + 0.55, d: 0.5 }); }), { hlLive: null });
    const T5 = 3.6, u0 = 0.5, u1 = 2.4, o5 = { at: 0, d: T5, lin: true, ts: tsOf(T5, [[u0, u1, 10]]) };
    g.S(5, () => g.LIVE(() => {
      g.MG((v) => { const u = ramp(v * T5, u0, u1); return [120 * u, 60 * u]; }, () => {
        rnaG(); const p = at(S2); g.add(`<g transform="translate(${XY(p)})">`); rho(g); g.add('</g>');
      }, o5);
      lbl(g, T5, [0, 0], () => { const p = at(S2); g.T(p[0] + 170, p[1] + 40, 'RNA가 풀려남', { a: 's', s: 's', b: true, c: 'ok' }); }, u1);
    }), { hlLive: null });
    g.S(5, () => pops(g, [rtf([RE - 40, IP.B0 + IP.H - 6])], 0.6), { hlLive: null });
  }
  /* 장면에서는 3–5단계의 RNA를 따로 그린다(5단계에서 떨어져 나가므로) */
}, '슬라이드 p.8과 p.19 아래의 그림을 옮겼어요. 아래 그림은 위아래를 뒤집어 template strand(빨강)가 위에 있고, 새 RNA는 아래로 나와요.', {
  src: '슬라이드 11 p.8 · p.19 · Figure 29.17 · 12/7 수업',
  steps: [
    ['ρ site', 'gene 안에는 ρ site가 몇 개 있어요. ρ가 없으면 RNA polymerase는 gene 끝까지 가서 [[23S]] RNA가 나와요.'],
    ['ρ를 넣는 때', 'ρ를 시작할 때 넣으면 [[10S]], 30초 뒤면 13S, 2분 뒤면 17S예요. 늦게 넣을수록 polymerase가 더 멀리 간 뒤에 잡혀서 RNA가 길어요.'],
    ['ρ가 RNA에 붙음', 'ρ protein은 새로 합성된 RNA의 5′ 쪽에 붙어요. RNA polymerase에서 나온 RNA를 붙잡는 거예요.'],
    ['ATP를 써서 따라 올라감', 'ρ는 RNA-DNA [[helicase]]예요. ATP hydrolysis로 RNA를 따라 RNA polymerase 쪽으로 올라가요.'],
    ['Hybrid를 끊음', 'ρ site에서 RNA polymerase를 따라잡으면 RNA-DNA hybrid를 풀어 RNA를 강제로 떼어 내요. 그래서 transcription이 끝나요.'],
  ],
});

/* ───────── 29.1h SDS-PAGE로 본 subunit (슬라이드 p.9 · Table 29.1) ─────────
   왼쪽은 gel의 그물에서 큰 것과 작은 것이 내려가는 빠르기, 오른쪽은 세 lane(holoenzyme, core, σ). band는 위의 well에서 내려온다 */
def('sds29', 'SDS-PAGE로 본 RNA polymerase의 subunit', 1000, 500, (g) => {
  /* 그물 */
  const MX0 = 60, MX1 = 300, MY0 = 104, MY1 = 404;
  g.T(180, 52, 'gel은 그물 구조', { b: true });
  for (let x = MX0; x <= MX1; x += 24) g.P(`M${x} ${MY0}V${MY1}`, { c: 's-thin', dd: false });
  for (let y = MY0; y <= MY1; y += 24) g.P(`M${MX0} ${y}H${MX1}`, { c: 's-thin', dd: false });
  g.T(MX0 - 10, MY0 + 4, '−', { a: 'e', b: true }); g.T(MX0 - 10, MY1 + 4, '+', { a: 'e', b: true }); g.A(MX1 + 18, MY0 + 10, MX1 + 18, MY1 - 10);
  g.S(1, () => {
    g.CMP(() => { g.C(120, 182, 16, { c: 's-ink f-dark', dd: false }); g.C(240, 352, 7, { c: 's-ink f-lsoft', dd: false }); });
    g.T(120, 224, '큰 것: 걸려서 천천히', { s: 's', b: true, h: true }); g.T(220, 384, '작은 것: 빨리', { s: 's', b: true, h: true });
    g.T(180, 76, '같은 시간 동안 간 거리', { s: 's', c: 'mute' });
    g.N(1, 40, 52);
    const big = g.ACT({ t: '', c: 'dark', r: 16 }, 120, MY0 - 6, { hide: true }), small = g.ACT({ t: '', c: 'lime', r: 7 }, 240, MY0 - 6, { hide: true });
    big.show({ at: 0.1 }); small.show({ at: 0.1 }); big.go([[120, 182]], { at: 0.4, d: 2.4, lin: true }); small.go([[240, 352]], { at: 0.4, d: 2.4, lin: true });
  }, { hl: [26, 34, 330, 396], keep: true });
  /* gel 세 lane */
  const GX = 420, GY = 96, GW = 400, GH = 330, LN = [[520, 'holoenzyme'], [640, 'core'], [760, 'σ만']];
  const BY = { 'β′': GY + 44, β: GY + 58, σ70: GY + 138, α: GY + 228 }, KD = { 'β′': '155', β: '151', σ70: '70', α: '37' };
  g.R(GX, GY, GW, GH, { r: 10, c: 's-ink f-sheet', dd: false });
  g.T(GX + GW / 2, GY - 30, '0.1% SDS gel', { b: true });
  LN.forEach(([x, t]) => { g.T(x, GY - 8, t, { s: 's', b: true }); g.R(x - 36, GY + 12, 72, 10, { r: 3, c: 's-ink', dd: false }); });
  const lanes = { 'β′': [0, 1], β: [0, 1], σ70: [0, 2], α: [0, 1] };
  const band = (k, step, t0) => {
    g.T(GX - 12, BY[k] + 4, k, { a: 'e', s: 's', b: true }); g.T(GX + GW + 10, BY[k] + 4, `${KD[k]} kd`, { a: 's', s: 's', b: true });
    g.CMP(() => lanes[k].forEach((i) => g.R(LN[i][0] - 34, BY[k] - 4, 68, 8, { r: 3, c: 's-ink f-dark', dd: false })));
    lanes[k].forEach((i, j) => { const b = g.ACT({ box: [68, 8, 3], cls: 'mt-dark' }, LN[i][0], GY + 17, { hide: true }); b.show({ at: t0 }); b.go([[LN[i][0], BY[k]]], { at: t0 + 0.2, d: 0.6 + (BY[k] - GY) / 160, lin: true }); });
  };
  g.S(2, () => { band('β′', 2, 0.2); band('β', 2, 0.2); g.T(GX + GW + 10, BY.β + 22, '거의 겹침', { a: 's', s: 's', c: 'mute' }); g.N(2, GX - 64, BY['β′'] - 8); }, { hl: [GX - 80, BY['β′'] - 24, GW + 156, 50], keep: true });
  g.S(3, () => { band('σ70', 3, 0.2); band('α', 3, 0.4); g.N(3, GX - 64, BY.σ70 - 8); }, { hl: [GX - 80, BY.σ70 - 22, GW + 156, BY.α - BY.σ70 + 40], keep: true });
  g.S(4, () => {
    g.P(`M${GX + 8} ${GY + GH - 26}H${GX + GW - 8}`, { c: 's-ink s-dash', dd: false });
    g.L(GX - 12, GY + GH - 22, 'ω', { a: 'e', s: 's', b: true, alts: ['omega', 'w'] }); g.T(GX + GW + 10, GY + GH - 22, '10 kd', { a: 's', s: 's', b: true });
    g.T(LN[2][0], GY + GH - 38, '너무 작아서 보이지 않음', { s: 's', b: true, c: 'red' });
    g.N(4, GX - 64, GY + GH - 30);
    const w = g.ACT({ t: '', c: 'ink', r: 4 }, LN[0][0], GY + 17, { hide: true }); w.show({ at: 0.2 }); w.go([[LN[0][0], GY + GH + 24]], { at: 0.3, d: 1.2, lin: true, out: true });
  }, { hl: [GX - 80, GY + GH - 48, GW + 156, 40], keep: true });
  g.S(5, () => {
    g.R(LN[1][0] - 50, GY + 2, 100, GH - 6, { r: 8, c: 's-red s-dash', dd: false });
    g.T(LN[1][0], GY + GH + 26, 'core에는 σ가 없음', { s: 's', b: true, c: 'red' });
    g.T(GX + GW / 2, GY + GH + 46, 'holoenzyme = core + σ, σ는 specificity factor', { s: 's', b: true });
    g.N(5, LN[1][0] + 96, GY + GH + 22);
  }, { hl: [GX - 4, GY - 4, GW + 8, GH + 64], keep: true });
}, '슬라이드 p.9의 SDS-PAGE를 줄여 그렸어요. lane의 구성은 core와 holoenzyme를 비교하려고 고른 거예요.', {
  src: '슬라이드 11 p.9 · Table 29.1 · 12/7 수업',
  steps: [
    ['크기로 나누기', 'SDS-PAGE는 단백질을 크기로 나눠요. gel은 그물 구조라서 큰 것은 구멍에 걸려 [[천천히|느리게]] 가고, 작은 것은 빨리 지나가요.'],
    ['β′와 β', '맨 위에 β′(155 kd)와 β(151 kd)가 있어요. 크기가 비슷해서 거의 겹쳐요.'],
    ['σ70과 α', '그 아래로 σ70(70 kd)이 있고, 가장 작은 α(37 kd)가 맨 아래에 있어요.'],
    ['ω', '[[ω|omega]]는 10 kd로 너무 작아서 gel에서 보이지 않아요. 그래서 band는 넷만 보여요.'],
    ['Core와 holoenzyme', 'core lane에는 σ가 없어요. core는 α2ββ′ω이고 σ가 붙어야 holoenzyme가 돼요. σ가 없으면 transcription activity가 아주 낮아요.'],
  ],
});

/* ───────── 29.1m Elongation: bubble 이동과 Hypothesis 1, 2 (슬라이드 p.13 · p.16) ─────────
   위는 init29와 같은 장면을 0.62배로 줄여 core가 bubble과 함께 가는 것, 아래 왼쪽은 Hypothesis 1(효소가 돌며 RNA가 감김), 오른쪽은 Hypothesis 2(앞은 풀고 뒤는 감음) */
const MS = 0.62, MOX = 20, MOY = 218, MSM = 300;
const mtf = (p) => [MOX + MS * p[0], MOY + MS * (p[1] - IP.YM)];
/* 구슬이 RNA에 붙어 있게 그리는 시작점: L보다 짧게 그릴 때도 10의 배수만큼 줄인다 */
const rnaFrom = (L, smax) => (L <= smax ? L : L - 10 * Math.ceil((L - smax) / 10));
const helix = (x0, x1, y, amp, ph, per = 60) => { const pts = []; for (let x = x0; x <= x1; x += 4) pts.push([x, y + amp * Math.sin(((x - x0) / per) * 2 * Math.PI + ph)]); return 'M' + pts.map(XY).join('L'); };

def('move29', 'Elongation: bubble 이동과 Hypothesis 1, 2', 1000, 560, (g) => {
  g.add(GST);
  const E0 = 420, E1 = 800, EC = 640;
  const scene = (e, L) => {
    const c = mtf([e - 100, IP.YM]);
    g.add(`<g transform="translate(${XY(c)})">`); ipCore(g, MS, ''); g.add('</g>');
    g.P(ipRungL(mtf, e - 120), { c: 'ip-rung2', dd: false }); g.P(ipRungR(mtf, e + 40), { c: 'ip-rung2', dd: false });
    g.P(ipStrand(mtf, IP.T0, -1, e - 120, e + 40, IP.H), { c: 's-pen', dd: false }); g.P(ipStrand(mtf, IP.B0, 1, e - 120, e + 40, IP.H), { c: 's-red', dd: false });
    g.P(ipRna2(mtf, e, rnaFrom(L, MSM)), { c: 'ip-bead2', dd: false });
  };
  const LBL = (e) => {
    const a = mtf([e - 120, IP.YM]), b = mtf([e + 40, IP.YM]);
    g.T(a[0] - 14, a[1] + 60, 'Rewinding', { a: 'e', s: 's', b: true }); g.T(b[0] + 14, b[1] + 60, 'Unwinding', { a: 's', s: 's', b: true });
    g.T(a[0] - 14, a[1] + 76, '뒤는 다시 감김', { a: 'e', s: 's', c: 'mute' }); g.T(b[0] + 14, b[1] + 76, '앞은 풀림', { a: 's', s: 's', c: 'mute' });
  };
  /* 1. 정지 그림 */
  g.S(1, () => {
    g.CMP(() => { scene(EC, 300); LBL(EC); const p = mtf([EC + 70, IP.YM - 90]), q = mtf([EC + 230, IP.YM - 90]); g.A(p[0], p[1], q[0], q[1]); g.T((p[0] + q[0]) / 2, p[1] - 10, 'Movement of polymerase', { s: 's', b: true }); });
    g.T(MOX + MS * IP.X0 - 4, mtf([0, IP.T0])[1] + 4, '5′', { a: 'e', s: 's', b: true, c: 'pen' }); g.T(MOX + MS * IP.X0 - 4, mtf([0, IP.B0])[1] + 4, '3′', { a: 'e', s: 's', b: true, c: 'red' });
    g.N(1, 30, 100);
  }, { hl: [10, 84, 640, 232], hlLive: null, keep: true });
  g.S(1, () => {
    g.R(668, 96, 320, 132, { r: 12, c: 's-ink f-paper', dd: false });
    g.T(828, 120, '약 17 bp의 bubble이 같이 이동', { s: 's', b: true }); g.T(828, 142, 'RNA polymerase가 앞은 풀고', { s: 's' }); g.T(828, 160, '뒤는 다시 감아요', { s: 's' });
    g.T(828, 184, 'termination signal까지 가요', { s: 's' }); g.T(828, 206, 'DNA 합성보다 느리게 움직여요', { s: 's', c: 'mute' });
  }, { keep: true });
  /* 1. 장면: core가 bubble과 함께 간다 */
  g.ACT({ t: '', r: 1 }, -40, -40, { hide: true });
  {
    const T = 5.6, t0 = 0.4, t1 = 5.0, o = { at: 0, d: T, lin: true, ts: tsOf(T, [[t0, t1, 7]]) };
    const e = (t) => mix(E0, E1, c01((t - t0) / (t1 - t0)));
    g.S(1, () => g.LIVE(() => {
      head29(g, '1. Bubble이 효소와 같이 움직임', 'RNA polymerase가 앞쪽 DNA를 계속 풀고 뒤쪽 DNA를 계속 다시 감으며 가요.');
      g.MG((v) => mtf([e(v * T) - 100, IP.YM]), () => ipCore(g, MS, ''), o);
      g.MP((v) => ipRungL(mtf, e(v * T) - 120), { ...o, c: 'ip-rung2' }); g.MP((v) => ipRungR(mtf, e(v * T) + 40), { ...o, c: 'ip-rung2' });
      g.MP((v) => { const x = e(v * T); return ipStrand(mtf, IP.T0, -1, x - 120, x + 40, IP.H); }, { ...o, c: 's-pen' });
      g.MP((v) => { const x = e(v * T); return ipStrand(mtf, IP.B0, 1, x - 120, x + 40, IP.H); }, { ...o, c: 's-red' });
      g.MP((v) => { const x = e(v * T); return ipRna2(mtf, x, rnaFrom(90 + x - 560 + 200, MSM)); }, { ...o, c: 'ip-bead2' });
      g.MG((v) => mtf([e(v * T) - 120, IP.YM]), () => { g.T(-14, 60, 'Rewinding', { a: 'e', s: 's', b: true }); g.T(-14, 76, '뒤는 다시 감김', { a: 'e', s: 's', c: 'mute' }); }, o);
      g.MG((v) => mtf([e(v * T) + 40, IP.YM]), () => { g.T(14, 60, 'Unwinding', { a: 's', s: 's', b: true }); g.T(14, 76, '앞은 풀림', { a: 's', s: 's', c: 'mute' }); }, o);
    }), { hlLive: null });
  }
  /* 2. Hypothesis 1 */
  const HY = 450;
  g.S(2, () => {
    g.R(20, 330, 470, 220, { r: 14, c: 's-ink f-paper', dd: false });
    g.T(40, 356, 'Hypothesis 1', { a: 's', b: true });
    g.P(helix(50, 470, HY, 10, 0), { c: 's-pen', dd: false }); g.P(helix(50, 470, HY, 10, Math.PI), { c: 's-red', dd: false });
    g.E(320, HY, 46, 34, { c: 's-ink f-glass', dd: false });
    g.P(helix(70, 290, HY, 22, 0.6, 46), { c: 's-ok', dd: false });
    g.T(180, HY + 52, '새 RNA가 DNA에 감겨 섞임', { s: 's', b: true, c: 'red' });
    g.T(255, 520, 'RNA polymerase 자체가 DNA를 따라 돌면서 풀어요', { s: 's' });
    g.T(374, HY - 34, '✗', { b: true, c: 'red', s: 'l' });
    g.N(2, 470, 330);
    g.SPIN(320, HY, 1.6, () => g.P(`M${320 - 56} ${HY - 10}A56 40 0 0 1 ${320 + 50} ${HY - 18}`, { c: 's-ink', m: true, dd: false }));
  }, { hl: [12, 322, 486, 236], keep: true });
  /* 3. Hypothesis 2 */
  g.S(3, () => {
    g.R(510, 330, 470, 220, { r: 14, c: 's-ink f-paper', dd: false });
    g.T(530, 356, 'Hypothesis 2', { a: 's', b: true });
    g.P(helix(540, 700, HY, 10, 0), { c: 's-pen', dd: false }); g.P(helix(540, 700, HY, 10, Math.PI), { c: 's-red', dd: false });
    g.P(helix(840, 960, HY, 10, 0), { c: 's-pen', dd: false }); g.P(helix(840, 960, HY, 10, Math.PI), { c: 's-red', dd: false });
    g.P(`M700 ${HY}C720 ${HY - 22} 820 ${HY - 22} 840 ${HY}`, { c: 's-pen', dd: false }); g.P(`M700 ${HY}C720 ${HY + 22} 820 ${HY + 22} 840 ${HY}`, { c: 's-red', dd: false });
    g.E(770, HY, 60, 36, { c: 's-ink f-glass', dd: false });
    g.P(`M756 ${HY - 14}C744 ${HY - 40} 730 ${HY - 56} 712 ${HY - 70}`, { c: 'ip-bead2', dd: false });
    g.A(830, HY - 56, 890, HY - 56); g.T(860, HY - 66, '이동', { s: 's', b: true });
    g.L(866, HY + 46, 'unwinding', { s: 's', b: true, alts: ['풀림'] }); g.L(680, HY + 46, 'rewinding', { a: 'e', s: 's', b: true, alts: ['다시 감김'] });
    g.T(700, HY - 72, 'RNA가 따로 나옴', { a: 'e', s: 's', b: true, c: 'ok' });
    g.T(702, 538, '대부분의 생명체는', { a: 'e', s: 's' }); g.L(748, 538, 'Hypothesis 2', { s: 's', b: true, alts: ['hypothesis 2', '2'] }); g.T(794, 538, '를 따라요', { a: 's', s: 's' });
    g.T(948, HY - 34, '✓', { b: true, c: 'ok', s: 'l' });
    g.N(3, 960, 330);
    g.SPIN(860, HY, 1.2, () => g.P(`M${860} ${HY - 24}A10 24 0 1 1 ${854} ${HY + 22}`, { c: 's-ink', m: true, dd: false }));
    g.SPIN(684, HY, -1.2, () => g.P(`M${684} ${HY - 24}A10 24 0 1 0 ${690} ${HY + 22}`, { c: 's-ink', m: true, dd: false }));
  }, { hl: [502, 322, 486, 236], keep: true });
}, '슬라이드 p.13과 p.16의 그림을 옮겼어요. 위는 효소가 앞으로 가며 bubble을 옮기는 모습이고, 아래는 bubble을 옮기는 두 가지 생각이에요.', {
  src: '슬라이드 11 p.13 · p.16 · 12/7 수업',
  steps: [
    ['Bubble이 같이 움직임', 'elongation은 첫 phosphodiester bond로 시작해요. RNA polymerase가 앞쪽은 풀고 뒤쪽은 다시 감으며 가서 약 [[17]] bp의 bubble이 같이 움직여요. bubble은 DNA 합성보다 느려요.'],
    ['Hypothesis 1', 'RNA polymerase 자체가 DNA를 따라 돌면서 푼다는 생각이에요. 그러면 새로 합성된 RNA가 DNA에 감겨 섞여요.'],
    ['Hypothesis 2', '앞쪽은 [[unwinding]], 뒤쪽은 [[rewinding]]을 해요. RNA가 DNA에 감기지 않고 따로 나와요. 대부분의 생명체는 Hypothesis 2를 따라요.'],
  ],
});

/* ───────── 29.1o rRNA operon과 UP element (슬라이드 p.8 · p.10) ─────────
   위는 rRNA gene의 promoter(UP element, −35, −10, +1), 아래는 operon → primary transcript → spacer를 잘라 낸 네 RNA */
def('rrna29', 'rRNA operon과 UP element, 전구체 RNA의 가공', 1000, 510, (g) => {
  /* 1. promoter */
  const PX = (p) => 560 + 7 * p, PY = 120;
  g.S(1, () => {
    g.P(`M${PX(-80)} ${PY}H${PX(40)}`, { c: 's-ink', dd: false });
    g.R(PX(-60), PY - 10, PX(-40) - PX(-60), 20, { r: 4, c: 's-ink f-dark', dd: false }); g.R(PX(-35), PY - 7, 42, 14, { r: 3, c: 's-ink f-sheet', dd: false }); g.R(PX(-12), PY - 7, 42, 14, { r: 3, c: 's-ink f-sheet', dd: false });
    g.L((PX(-60) + PX(-40)) / 2, PY - 22, 'UP element', { s: 's', b: true, alts: ['UP'] });
    g.T(PX(-60), PY + 28, '−60', { s: 's', b: true }); g.T(PX(-40), PY + 28, '−40', { s: 's', b: true }); g.T(PX(-32), PY - 16, '−35', { s: 's', b: true }); g.T(PX(-9), PY - 16, '−10', { s: 's', b: true });
    g.P(`M${PX(1)} ${PY}V${PY - 26}H${PX(1) + 30}`, { c: 's-ink', m: true, dd: false }); g.T(PX(1), PY + 28, '+1', { s: 's', b: true });
    g.P(`M${PX(-35)} ${PY + 40}V${PY + 46}H${PX(-7) + 6}V${PY + 40}`, { c: 's-ink', dd: false }); g.T((PX(-35) + PX(-7)) / 2, PY + 62, 'core promoter', { s: 's', c: 'mute' });
    g.P(`M${PX(-60)} ${PY + 74}V${PY + 80}H${PX(-7) + 6}V${PY + 74}`, { c: 's-pen', dd: false }); g.T((PX(-60) + PX(-7)) / 2, PY + 96, 'extended promoter', { s: 's', b: true, c: 'pen' });
    g.R(700, 60, 286, 112, { r: 12, c: 's-ink f-paper', dd: false });
    g.T(843, 84, 'rRNA gene의 promoter', { s: 's', b: true }); g.T(843, 104, 'UP element = additional promoter', { s: 's' }); g.T(843, 122, 'region, enhancer가 붙음', { s: 's' }); g.T(843, 146, '수업: “얘 때문에 강력한 거예요”', { s: 's', c: 'mute' });
    g.N(1, 40, 60);
    pop(g, (PX(-60) + PX(-40)) / 2, PY, 0.4, 0.6);
  }, { hl: [26, 40, 966, 150], keep: true });
  /* 2. operon */
  const OY = 270, SEG = [['P', 80, 110, 'pro'], ['', 110, 140, 'sp'], ['16S rRNA', 140, 330, 'r'], ['', 330, 370, 'sp'], ['tRNA', 370, 410, 't'], ['', 410, 450, 'sp'], ['23S rRNA', 450, 760, 'r'], ['', 760, 790, 'sp'], ['5S', 790, 840, 'r'], ['', 840, 870, 'sp']];
  const box = (x0, x1, y, kind, t, o = {}) => {
    const c = { r: 's-ink f-lsoft', t: 's-ink f-ok', sp: 's-ink f-half', pro: 's-ink f-dark' }[kind];
    g.R(x0, y - 13, x1 - x0, 26, { r: 4, c, dd: false }); if (t && kind !== 'pro') g.T((x0 + x1) / 2, y + 4, t, { s: 's', b: true });
  };
  g.S(2, () => {
    g.P(`M60 ${OY}H900`, { c: 's-ink', dd: false });
    SEG.forEach(([t, x0, x1, k]) => box(x0, x1, OY, k, t));
    g.T(95, OY + 32, 'promoter', { s: 's', b: true }); g.P(`M110 ${OY - 13}V${OY - 34}H134`, { c: 's-ink', m: true, dd: false });
    g.L(480, OY - 30, 'operon', { s: 's', b: true, alts: ['rRNA operon'] }); g.T(560, OY - 30, '= promoter 하나에 gene 여럿', { a: 's', s: 's' });
    g.T(920, OY + 4, 'DNA', { a: 's', s: 's', b: true, c: 'mute' });
    g.N(2, 40, OY - 26);
  }, { hl: [26, OY - 50, 966, 70], keep: true });
  /* 3. primary transcript */
  const TY = 340, RR = [];
  g.S(3, () => {
    g.CMP(() => SEG.slice(1).forEach(([t, x0, x1, k]) => box(x0, x1, TY, k, t)));
    g.T(870, TY - 22, 'primary transcript', { a: 'e', s: 's', b: true, c: 'ok' }); g.T(100, TY + 4, '5′', { a: 'e', s: 's', b: true, c: 'ok' });
    g.N(3, 40, TY - 6);
    SEG.slice(1).forEach(([t, x0, x1, k], i) => { const a = g.ACT({ box: [x1 - x0, 26, 4], t, cls: { r: 'mt-lime', t: 'mt-ok', sp: 'mt-half' }[k] }, (x0 + x1) / 2, TY, { hide: true }); a.show({ at: 0.3 + 0.25 * i }); RR.push([a, k, (x0 + x1) / 2]); });
  }, { hl: [26, TY - 33, 966, 55], keep: true });
  /* 4. spacer를 잘라 냄 */
  const FY = 420, FX = { '16S rRNA': 200, tRNA: 380, '23S rRNA': 600, '5S': 820 };
  g.S(4, () => {
    g.CMP(() => SEG.filter(([, , , k]) => k === 'r' || k === 't').forEach(([t, x0, x1, k]) => box(FX[t] - (x1 - x0) / 2, FX[t] + (x1 - x0) / 2, FY, k, t)));
    g.T(500, FY + 40, '주황 spacer를 잘라 내면 16S, 23S, 5S rRNA와 tRNA가 따로 돼요', { s: 's', b: true });
    g.T(500, FY + 62, 'operon이 여러 개이고 promoter가 강해서 total RNA의 50% 이상이 rRNA예요', { s: 's', c: 'mute' });
    g.N(4, 40, FY - 6);
    RR.forEach(([a, k, x], i) => { const t = SEG[i + 1][0]; if (k === 'sp') a.go([[x, TY + 30]], { at: 0.4, d: 0.6, out: true }); else a.go([[FX[t], FY]], { at: 1.0, d: 1.0 }); });
    SEG.forEach(([, x0, x1, k]) => { if (k === 'sp') g.POP({ t: '✂', c: 'red' }, (x0 + x1) / 2, TY - 22, { at: 0.2, d: 0.3, hold: 0.4, pulse: true }); });
  }, { hl: [26, FY - 24, 966, 96], keep: true });
}, '슬라이드 p.8의 Figure 29.20과 p.10의 UP element 그림을 같이 그렸어요. 연두는 rRNA, 초록은 tRNA, 주황은 spacer예요.', {
  src: '슬라이드 11 p.8 · p.10 · Figure 29.20 · 12/7 수업',
  steps: [
    ['UP element', 'rRNA gene의 promoter에는 −35, −10 앞에 [[UP element]](−40 ~ −60)가 더 있어요. additional promoter region이라서 발현을 아주 강하게 해요.'],
    ['rRNA operon', '16S, 23S, 5S rRNA gene이 promoter 하나에 같이 있어요. 이것이 rRNA [[operon]]이에요. 사이에 tRNA gene이 있기도 해요.'],
    ['Primary transcript', '한 번에 하나의 [[primary transcript]]로 만들어요. 그 안에 rRNA, tRNA와 spacer가 다 들어 있어요.'],
    ['Spacer를 잘라 냄', '[[spacer]]를 잘라 내면 16S, 23S, 5S rRNA와 tRNA가 따로 돼요. genome에는 이런 operon이 여러 개 있어서 rRNA가 전체 RNA의 50% 이상이에요.'],
  ],
});

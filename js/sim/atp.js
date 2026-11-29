/* 18.4b ATP synthase를 직접 돌려 보기
   위: matrix 쪽에서 본 F1(α3β3와 γ). γ를 잡고 돌리면 β 셋의 모양(열림)과 결합 세기가 각도를 따라 이어서 바뀐다.
   아래: 막을 옆에서 본 모습. c ring이 γ와 함께 돌고, a subunit의 반쪽 통로 두 개로 H⁺가 들어오고 나간다.

   모델(수업과 슬라이드 기준, 자세한 근거는 화면의 고증 메모):
   - γ의 세 면: 튀어나온 쪽 → T, 평평한 쪽 → L, 들어간 쪽 → O (슬라이드 p.5 그림, 10월 5일 수업)
   - γ가 반시계(matrix 쪽에서 볼 때)로 돌면 자리마다 L → T → O → L. 120°에 ATP 하나, 한 바퀴에 3개
   - 120°씩 끊기지 않고 부드럽게 돈다(10월 7일 수업)
   - c subunit n개(슬라이드 10–14). 한 칸(360°/n)에 H⁺ 하나. a 앞의 두 c subunit은 Asp⁻(슬라이드 p.7, Fig. 18.31)
   자리 상태는 u = (γ 튀어나온 쪽 각도 − 자리 각도)로 잰다: T 0°, O 120°, L 240° (360°마다 되풀이).
   u는 γ가 반시계로 돌 때 커진다. */
import { s, h, set, mod, clamp, lerp, rad, smooth, wrap, pt, P, arc, txt, dragRotate, dragX, loop, card, pane, button, toggle, seg, group, parts, sayer, REDUCED } from './kit.js';

const SITES = [270, 30, 150]; // β 자리(화면 각도, 반시계 +): 아래, 오른쪽 위, 왼쪽 위 (슬라이드 그림과 같은 배치)
const ALPHA = [90, 210, 330];
const WHERE = ['아래', '오른쪽 위', '왼쪽 위'];
const INIT = ['atp', 'adp', 'adp']; // 슬라이드 첫 그림: T(ATP ⇌ ADP + Pᵢ), L(ADP + Pᵢ), O(ADP + Pᵢ를 막 받음)
const OPEN = [[0, 0], [120, 1], [240, 0.45], [360, 0]]; // 열린 정도: T 닫힘, O 활짝, L 반쯤
const GRIP = [[0, 1], [120, 0.06], [240, 0.45], [360, 1]]; // 결합 세기(상대값): T 꽉, L 느슨, O 거의 없음
const SYN = 300; // L → T로 들어서며 ADP + Pᵢ → ATP (거꾸로 지나면 ATP → ADP + Pᵢ)
const EQ = 60; // 거꾸로 O에서 T로 들어서며 붙어 있던 ADP + Pᵢ도 ATP ⇌ ADP + Pᵢ 평형으로
const REL_F = 112; // 앞으로: O가 거의 다 열리며 ATP를 놓음
const REL_B = 128; // 거꾸로: L이 O로 열리며 ADP + Pᵢ를 놓음
const GATE_F = 172; // 앞으로: O가 L로 닫히려면 ADP + Pᵢ가 있어야 함
const GATE_B = 68; // 거꾸로: O가 T로 닫히려면 ATP가 있어야 함
const BIND_T = 0.45; // 열린 자리에서 새 분자가 들어올 때까지(초)
const CX = 200, CY = 198; // 위 그림 가운데
// 옆 그림: c ring 가운데 x, 반지름, 원근(위에서 조금 내려다봄), 윗면 y, 높이, a subunit 방향(앞 0°, 오른쪽 +)
const RX = 170, RR = 88, RY = 16, TOPY = 118, CH = 58, PSI_A = 50;
const IMS_H = [[34, 36], [74, 60], [112, 30], [152, 62], [120, 82], [52, 80], [252, 34], [290, 58], [330, 30], [366, 62], [304, 82], [344, 84], [182, 36], [256, 74]];
const MAT_H = [[332, 238], [364, 290], [338, 346], [370, 398]];

const curve = (u, A) => { u = mod(u, 360); for (let i = 1; i < A.length; i++) if (u <= A[i][0]) { const [u0, v0] = A[i - 1], [u1, v1] = A[i]; return lerp(v0, v1, smooth((u - u0) / (u1 - u0))); } return A[0][1]; };
const stateOf = (u) => { u = mod(u, 360); return u < 60 || u >= 300 ? 'T' : u < 180 ? 'O' : 'L'; };
const fl = (x, t) => Math.floor((x - t) / 360);
const cl = (x, t) => Math.ceil((x - t) / 360);
const crossUp = (a, b, t) => b > a && fl(b, t) > fl(a, t); // a < t + 360k ≤ b
const crossDown = (a, b, t) => b < a && cl(a, t) > cl(b, t); // b ≤ t + 360k < a
const toUp = (a, t) => mod(t - a, 360) || 360;
const toDown = (a, t) => mod(a - t, 360) || 360;

/* γ 바깥선의 반지름: 튀어나온 쪽(gt), 평평한 쪽(gt + 120°), 들어간 쪽(gt + 240°) */
function gR(a, gt) {
  const dp = wrap(a - gt), dr = wrap(a - gt - 240), df = wrap(a - gt - 120);
  let r = 31 + 19 * Math.exp(-(dp * dp) / 338) - 10 * Math.exp(-(dr * dr) / 578);
  if (Math.abs(df) < 27) r = Math.min(r, 27.6 / Math.cos(rad(df)));
  return r;
}
const gPath = (gt) => { let d = ''; for (let a = 0; a < 360; a += 4) d += (a ? 'L' : 'M') + P(pt(CX, CY, gR(a, gt), a)); return d + 'Z'; };
/* 꽃잎 모양 subunit: 안쪽 가장자리는 γ 바깥선을 따라가고(맞닿음), 바깥은 둥근 끝 */
function petal(phi, gt, rout) {
  const W = 26; let d = '';
  for (let a = phi - W; a <= phi + W + 1e-6; a += 2.6) d += (d ? 'L' : 'M') + P(pt(CX, CY, gR(a, gt) + 5, a));
  for (let a = phi + W; a >= phi - W - 1e-6; a -= 2.6) { const k = Math.abs(a - phi) / W; d += 'L' + P(pt(CX, CY, rout - 24 * k * k * k, a)); }
  return d + 'Z';
}
/* 결합 자리를 감싼 턱: 바깥쪽으로 벌어진다 */
function jaw(px, py, phi, o) {
  const gap = 96 * o;
  if (gap < 3) return `M${P([px + 29, py])}A29 29 0 1 0 ${P([px - 29, py])}A29 29 0 1 0 ${P([px + 29, py])}`;
  return arc(px, py, 29, phi + gap, phi + 360 - gap);
}
function pill(g, x, label, k, w) {
  const q = s('g', { class: 'pill p-' + k }, g);
  s('rect', { x: x - w / 2, y: -9, width: w, height: 18, rx: 9 }, q);
  s('text', { x, y: 4.2, 'text-anchor': 'middle' }, q, label);
}
function fillLig(g, kind) {
  g.textContent = '';
  if (kind === 'atp') pill(g, 0, 'ATP', 'atp', 36);
  else if (kind === 'adp') { pill(g, -11, 'ADP', 'adp', 32); pill(g, 16, 'Pᵢ', 'pi', 20); }
}
const NAME = { none: '빈 자리', adp: 'ADP + Pᵢ', atp: 'ATP' };
const HOLD = (a) => (a >= 0.75 ? '꽉 잡음' : a >= 0.3 ? '느슨하게 잡음' : '거의 안 잡음');

const NOTES = [
  '모양과 순서는 슬라이드 그림(Part II p.5, Stryer 7판 Fig. 18.27과 18.28) 그대로예요. 처음 모습도 슬라이드 첫 그림처럼 L은 ADP + Pᵢ, T는 ATP ⇌ ADP + Pᵢ, O는 ATP를 내보낸 뒤 받은 ADP + Pᵢ를 들고 있어요.',
  'γ의 세 면(튀어나온 쪽, 평평한 쪽, 들어간 쪽)이 마주한 β의 역할을 정한다는 설명은 10월 5일 수업이에요. 슬라이드 그림에서 튀어나온 쪽은 T를 향해요. 나머지 두 면은 그림 모양을 따라 평평한 쪽을 L, 들어간 쪽을 O에 맞췄어요.',
  '결정 구조에서는 γ의 볼록한 쪽이 비어 있는 열린 β(βE)를 향해요(Abrahams 1994, Czub와 Grubmüller 2014). 슬라이드 그림과 다르니 답안은 수업 기준으로 쓰세요.',
  '10월 7일 수업: 실제로는 120°씩 딱딱 끊기지 않고 부드럽게 돌아요. 그래서 모양과 결합 세기가 각도를 따라 이어서 바뀌게 했어요. ATP가 아주 적을 때 분자 하나를 보면 120°씩 걷는 모습도 보여요(Yasuda 1998).',
  'T에 붙은 채로는 ATP ⇌ ADP + Pᵢ가 거의 평형이에요(슬라이드 p.4의 H₂¹⁸O 실험, 한 자리 실험에서 평형상수 약 1). 꽉 잡는 자리의 ATP 결합상수는 약 10¹² M⁻¹로 재어졌어요(Grubmeyer, Cross, Penefsky 1982). 결합 세기 막대는 L, T, O의 차이를 보여 주는 상대값이에요.',
  'c ring과 γ는 한 rotor라 함께 돌아요. matrix 쪽에서 보면 반시계, intermembrane space 쪽에서 보면 시계 방향이에요. 슬라이드의 ‘γ 반시계’와 ‘c ring 시계 방향’(Fig. 18.31)은 보는 쪽이 달라서 생긴 차이예요.',
  'a subunit 앞의 두 c subunit은 aspartate에 H⁺가 없어 음전하예요. cytoplasm 쪽 통로로 들어온 H⁺가 하나를 중화해야 돌 수 있고, 거의 한 바퀴 돌아온 c subunit은 matrix 쪽 통로로 H⁺를 내보내요(슬라이드 p.7, Fig. 18.31).',
  'c subunit 수는 슬라이드 기준 10–14개예요. 효모와 대장균은 10개, 소의 mitochondria는 8개(Watt 2010), 시금치 엽록체는 14개(Seelert 2000)예요. 한 바퀴에 ATP가 3개라서 ATP 하나에 드는 H⁺는 c subunit 수의 3분의 1이에요.',
  '손으로 γ를 돌리는 것은 자석으로 γ를 돌려 ATP를 만든 실험(Itoh 2004)과 같아요. ‘ATP로 거꾸로’는 γ 회전 실험(Noji 1997, 슬라이드 p.6)의 방향이에요. 이 실험에서 γ는 막 쪽에서 볼 때 반시계, 곧 matrix 쪽에서 볼 때 시계 방향으로 돌았어요.',
  'oligomycin은 F0에 붙어 H⁺ 통로를 막고, DNP는 H⁺를 막 너머로 실어 날라 proton gradient를 없애요(18.6b 호흡 조절).',
];

const MSG = {
  start: 'γ를 잡고 돌려 보세요. 반시계로 돌리면 ATP를 만들고, 시계로 돌리면 ATP를 분해해요. 키보드로는 γ에 맞추고 화살표 키를 쓰세요.',
  syn: 'L이 T로 닫히며 ADP와 Pᵢ가 ATP가 됐어요. 효소에 붙은 채로는 ATP ⇌ ADP + Pᵢ가 거의 평형이에요.',
  rel: 'T가 O로 열리며 ATP가 떨어져 나갔어요. proton flow는 합성뿐 아니라 이 release도 해요.',
  bindADP: 'O 자리에 ADP와 Pᵢ가 들어왔어요. 더 돌리면 L로 닫혀요.',
  blockADP: 'O 자리가 비어 있어 닫히지 못해요. ADP와 Pᵢ가 없으면 γ가 멈추고 H⁺도 흐르지 않아요(호흡 조절).',
  oligo: 'oligomycin이 F0에 붙어 H⁺ 통로를 막았어요. c ring과 γ가 돌지 않아요.',
  dnp: 'DNP가 H⁺를 막 너머로 그냥 실어 날라 Δp가 없어졌어요. H⁺ 흐름이 없으니 γ도 돌지 않아요. 전자전달은 계속되고 에너지는 열로 나가요.',
  hyd: 'T가 L로 풀리며 ATP가 ADP와 Pᵢ로 나뉘었어요. 거꾸로 도는 방향이에요.',
  bindATP: 'O 자리에 ATP가 들어왔어요. 시계로 더 돌리면 T로 닫혀 분해돼요.',
  relADP: 'L이 O로 열리며 ADP와 Pᵢ가 떨어져 나갔어요.',
  pmf: 'H⁺가 intermembrane space에서 matrix로 흐르며 c ring을 돌려요. γ는 반시계로 돌아요.',
  atp: 'ATP를 분해하는 힘으로 γ가 시계로 돌고, c ring은 H⁺를 intermembrane space로 퍼내요. γ 회전 실험(슬라이드 p.6)이 이 방향이에요.',
  atpHigh: ' 세포에서는 Δp가 클 때 이 방향으로 잘 돌지 않아요.',
  dnpOn: 'DNP를 넣었어요. H⁺가 ATP synthase를 거치지 않고 막을 건너 Δp가 줄어요.',
  dnpOff: 'DNP를 뺐어요. 전자전달계가 H⁺를 다시 퍼내 Δp가 돌아와요.',
  oligoOff: 'oligomycin을 뺐어요. 다시 돌 수 있어요.',
  adpOff: 'ADP와 Pᵢ를 뺐어요. 지금 열린 O 자리가 비면 그다음부터는 닫히지 못해요.',
  adpOn: 'ADP와 Pᵢ를 넣었어요. 비어 있던 O 자리가 곧 받아요.',
  reset: '처음 모습으로 되돌렸어요.',
};

export function mount(root) {
  const ui = card(root, {
    title: 'ATP synthase를 직접 돌려 보기',
    lead: '위 그림의 γ를 잡고 돌려 보세요. γ의 어느 쪽을 마주하느냐에 따라 β 셋이 L, T, O로 바뀌고, 결합한 물질과 잡는 세기도 함께 바뀌어요. 아래 그림의 c ring은 같은 축으로 함께 돌며 H⁺를 하나씩 날라요.',
    notes: NOTES,
  });
  const st = { g: 0, n: 10, c: [...INIT], made: 0, hp: 0, mode: 'stop', adp: true, oligo: false, dnp: false, pmf: 1, dir: 1, wait: [0, 0, 0], goal: null, block: '', touched: false, leakT: 0 };
  const U = (i, g = st.g) => 270 + g - SITES[i];
  const say = sayer(ui.say);
  const fx = []; // 움직이는 것들: { el, t, dur, path(t) → [x, y], fade }
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };

  /* ───── 위: matrix 쪽에서 본 F1 ───── */
  const T = pane(ui.stage, 'matrix 쪽에서 본 F1', '0 38 400 358', 'matrix 쪽에서 본 F1: α3β3와 가운데 γ');
  const top = T.svg;
  const gA = s('g', {}, top), gB = s('g', {}, top), gL = s('g', {}, top), gTop = s('g', {}, top);
  const alphas = ALPHA.map((phi) => {
    const p = s('path', { class: 'atp-a pk', 'data-part': 'alpha' }, gA);
    const [x, y] = pt(CX, CY, 98, phi);
    s('text', { x, y: y + 5, 'text-anchor': 'middle', class: 't-l t-b', 'data-part': 'alpha' }, gA, 'α');
    s('text', { x: pt(CX, CY, 124, phi)[0], y: pt(CX, CY, 124, phi)[1] + 4, 'text-anchor': 'middle', class: 't-s t-mute', 'data-part': 'alpha' }, gA, 'ATP');
    return { phi, p };
  });
  const betas = SITES.map((phi, i) => {
    const p = s('path', { class: 'atp-b pk', 'data-part': 'beta' }, gB);
    const j = s('path', { class: 'atp-jaw', 'data-part': 'beta' }, gB);
    const lig = s('g', { class: 'atp-lig', 'data-part': 'beta' }, gL);
    const [sx, sy] = pt(CX, CY, 174, phi);
    const letter = s('text', { x: sx, y: sy + 9, 'text-anchor': 'middle', class: 'atp-st' }, gTop, '');
    return { phi, i, p, j, lig, letter, kind: null, inT: 1, state: '' };
  });
  // b2와 δ가 붙는 곳(바깥 기둥): 옆 그림의 a subunit 쪽
  s('circle', { cx: pt(CX, CY, 166, 196)[0], cy: pt(CX, CY, 166, 196)[1], r: 10, class: 'atp-dl pk', 'data-part': 'delta' }, gA);
  s('text', { x: pt(CX, CY, 166, 196)[0], y: pt(CX, CY, 166, 196)[1] + 4, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'delta' }, gA, 'δ');
  // γ: 잡고 돌리는 손잡이
  const grip = s('g', { class: 'atp-grip', tabindex: 0, role: 'slider', 'aria-label': 'γ 돌리기', 'aria-valuemin': 0, 'aria-valuemax': 359, 'data-part': 'gamma' }, top);
  s('circle', { cx: CX, cy: CY, r: 72, class: 'atp-hit' }, grip);
  const hint = s('circle', { cx: CX, cy: CY, r: 62, class: 'atp-hint' }, grip);
  s('circle', { cx: CX, cy: CY, r: 66, class: 'atp-focus' }, grip);
  const gam = s('path', { class: 'atp-gam pk' }, grip);
  s('text', { x: CX, y: CY + 6, 'text-anchor': 'middle', class: 'atp-gt' }, grip, 'γ');

  h('p', { class: 'atp-lgh' }, T.fig, 'β 세 자리: 상태, 붙은 것, 결합 세기');
  const legend = h('ol', { class: 'atp-legend', 'aria-label': 'β 세 자리' }, T.fig);
  const rows = SITES.map((_, i) => {
    const li = h('li', {}, legend);
    const k = h('b', { class: 'atp-k' }, li);
    h('span', { class: 'atp-wh' }, li, WHERE[i]);
    const ct = h('span', { class: 'atp-ct' }, li);
    const bar = h('span', { class: 'atp-bar', 'aria-hidden': 'true' }, li); const fill = h('i', {}, bar);
    const gw = h('span', { class: 'atp-gw' }, li);
    return { k, ct, fill, gw };
  });

  /* ───── 아래: 막을 옆에서 본 모습 ───── */
  const S = pane(ui.stage, '막을 옆에서 본 모습', '0 0 400 444', '막을 옆에서 본 ATP synthase: c ring, a subunit, γ, F1');
  const side = S.svg;
  s('text', { x: 12, y: 18, class: 't-s t-b t-mute' }, side, 'intermembrane space');
  s('text', { x: 12, y: 436, class: 't-s t-b t-mute' }, side, 'matrix');
  const imsH = IMS_H.map(([x, y]) => hpTok(side, x, y));
  MAT_H.forEach(([x, y]) => hpTok(side, x, y));
  const mem = s('g', { 'data-part': 'mem' }, side);
  s('rect', { x: 0, y: 96, width: 400, height: 100, rx: 0, class: 'mem' }, mem);
  let ticks = ''; for (let x = 6; x < 400; x += 14) ticks += `M${x} 100v32M${x} 192v-32`;
  s('path', { d: ticks, class: 'lipid' }, mem);
  s('text', { x: 12, y: 151, class: 't-l t-b t-halo' }, side, 'F0');
  s('path', { d: 'M56 262H44V404H56', class: 's-mute' }, side); s('text', { x: 12, y: 338, class: 't-l t-b' }, side, 'F1');
  // DNP(켜면 보임)
  const dnpG = s('g', { class: 'atp-dnp', 'data-part': 'dnp', visibility: 'hidden' }, side);
  s('path', { d: 'M66 84V212', class: 's-red s-dash' }, dnpG);
  const dt = s('g', { class: 'atp-tag' }, dnpG); s('rect', { x: 46, y: 137, width: 40, height: 19, rx: 9 }, dt); s('text', { x: 66, y: 151, 'text-anchor': 'middle' }, dt, 'DNP');
  // F1 (뒤 → 앞)
  const f1 = s('g', {}, side);
  [RX - 31, RX + 31].forEach((x) => s('ellipse', { cx: x, cy: 332, rx: 30, ry: 72, class: 'atp-lobe atp-back' }, f1));
  // γε stalk
  const stalk = s('g', { 'data-part': 'gamma' }, side);
  s('rect', { x: RX - 10, y: 172, width: 20, height: 128, rx: 6, class: 'atp-stalk pk' }, stalk);
  const stripe = s('rect', { x: RX - 2.5, y: 200, width: 5, height: 54, rx: 2.5, class: 'atp-stripe' }, stalk);
  s('ellipse', { cx: RX - 60, cy: 332, rx: 30, ry: 72, class: 'atp-lobe pk', 'data-part': 'alpha' }, side);
  const lobeB = s('ellipse', { cx: RX, cy: 334, rx: 31, ry: 74, class: 'atp-lobe pk', 'data-part': 'beta' }, side);
  s('ellipse', { cx: RX + 60, cy: 332, rx: 30, ry: 72, class: 'atp-lobe pk', 'data-part': 'alpha' }, side);
  s('text', { x: RX - 60, y: 338, 'text-anchor': 'middle', class: 't-l t-b', 'data-part': 'alpha' }, side, 'α');
  s('text', { x: RX + 60, y: 338, 'text-anchor': 'middle', class: 't-l t-b', 'data-part': 'alpha' }, side, 'α');
  s('text', { x: RX, y: 328, 'text-anchor': 'middle', class: 't-l t-b', 'data-part': 'beta' }, side, 'β');
  const lobeSt = s('text', { x: RX, y: 362, 'text-anchor': 'middle', class: 'atp-st atp-st-s', 'data-part': 'beta' }, side, '');
  // b2와 δ
  const b2 = s('g', { 'data-part': 'b2' }, side);
  s('path', { d: 'M260 200C290 212 298 230 298 254V398', class: 'atp-b2o pk' }, b2);
  s('path', { d: 'M260 200C290 212 298 230 298 254V398', class: 'atp-b2i' }, b2);
  s('text', { x: 310, y: 316, class: 't-m t-b', 'data-part': 'b2' }, side, 'b2');
  s('ellipse', { cx: 268, cy: 414, rx: 30, ry: 12, class: 'atp-dl pk', 'data-part': 'delta' }, side);
  s('text', { x: 268, y: 418, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'delta' }, side, 'δ');
  // c ring: 뒤 → 축 → 앞 → a subunit
  const ringG = s('g', { class: 'atp-ringg' }, side);
  s('rect', { x: 76, y: 88, width: 196, height: 116, class: 'atp-hit', 'data-part': 'cring' }, ringG);
  const backG = s('g', { 'data-part': 'cring' }, ringG);
  s('ellipse', { cx: RX, cy: TOPY, rx: RR, ry: RY, class: 'atp-rim', 'data-part': 'cring' }, ringG);
  const frontG = s('g', { 'data-part': 'cring' }, ringG);
  const aG = s('g', {}, ringG);
  s('rect', { x: 200, y: 90, width: 68, height: 112, rx: 16, class: 'atp-asub pk', 'data-part': 'asub' }, aG);
  s('text', { x: 276, y: 92, class: 't-m t-b', 'data-part': 'asub' }, side, 'a');
  const chIn = s('rect', { class: 'atp-ch', 'data-part': 'chin' }, aG);
  const chOut = s('rect', { class: 'atp-ch', 'data-part': 'chout' }, aG);
  const oligoG = s('g', { class: 'atp-tag', 'data-part': 'oligo', visibility: 'hidden' }, side);
  s('rect', { x: 92, y: 178, width: 96, height: 20, rx: 10 }, oligoG); s('text', { x: 140, y: 192, 'text-anchor': 'middle' }, oligoG, 'oligomycin');
  const eps = s('ellipse', { cx: RX, cy: 206, rx: 12, ry: 6.5, class: 'atp-eps pk', 'data-part': 'eps' }, side);
  const flyG = s('g', { class: 'atp-fly' }, side);

  let subs = [], step = 36, base = PSI_A - 18;
  function buildRing() {
    backG.textContent = ''; frontG.textContent = '';
    step = 360 / st.n; base = PSI_A - step / 2;
    subs = Array.from({ length: st.n }, (_, k) => {
      const g = s('g', { class: 'atp-csub' }, frontG);
      const r = s('rect', { class: 'atp-c pk' }, g);
      const a = s('circle', { r: 6, class: 'atp-asp' }, g);
      const t = s('text', { 'text-anchor': 'middle', class: 'atp-aspt' }, g, '');
      return { k, g, r, a, t, front: true };
    });
    const asp = (psi) => TOPY + RY * Math.cos(rad(psi)) + CH / 2;
    const xe = RX + RR * Math.sin(rad(PSI_A - step / 2)), xx = RX + RR * Math.sin(rad(PSI_A + step / 2));
    set(chIn, { x: xe - 5, y: 80, width: 10, height: asp(PSI_A - step / 2) - 80 - 7, rx: 5 });
    set(chOut, { x: xx - 5, y: asp(PSI_A + step / 2) + 7, width: 10, height: 214 - asp(PSI_A + step / 2) - 7, rx: 5 });
    st.chan = { xe, xx, ye: asp(PSI_A - step / 2), yx: asp(PSI_A + step / 2) };
  }
  function hpTok(parent, x, y) {
    const g = s('g', { class: 'hp', transform: `translate(${x} ${y})` }, parent);
    s('circle', { r: 8.5 }, g); s('text', { y: 3.4, 'text-anchor': 'middle' }, g, 'H⁺');
    return g;
  }

  /* ───── 조작 ───── */
  const modeSeg = seg(ui.ctl, [['stop', '멈춤'], ['pmf', '↺ H⁺ 흐름으로'], ['atp', '↻ ATP로 거꾸로']], 'stop', (v) => setMode(v), '돌리는 힘');
  const tADP = toggle(ui.ctl, 'ADP + Pᵢ', true, (v) => { st.adp = v; say(v ? MSG.adpOn : MSG.adpOff, true); if (v && st.block === 'adp') st.block = ''; kick(); });
  const tOli = toggle(ui.ctl, 'oligomycin', false, (v) => { st.oligo = v; set(oligoG, { visibility: v ? 'visible' : 'hidden' }); if (v) { st.block = 'oligo'; say(MSG.oligo, true); } else { st.block = ''; say(MSG.oligoOff, true); } kick(); });
  const tDNP = toggle(ui.ctl, 'DNP', false, (v) => { st.dnp = v; set(dnpG, { visibility: v ? 'visible' : 'hidden' }); st.dnpSaid = false; say(v ? MSG.dnpOn : MSG.dnpOff, true); kick(); });
  const cg = group(ui.ctl, 'c subunit');
  const cSeg = seg(cg, [[8, '8'], [10, '10'], [14, '14']], 10, (v) => { reset(v); say(`c subunit ${v}개: 한 바퀴에 H⁺ ${v}개와 ATP 3개, 곧 ATP 하나에 H⁺ ${(v / 3).toFixed(1)}개예요.`, true); }, 'c subunit 수');
  button(ui.ctl, '처음으로', () => { reset(st.n); tADP.set(true); tOli.set(false); tDNP.set(false); say(MSG.reset, true); });

  function setMode(v) {
    st.mode = v; modeSeg.set(v); st.goal = null; st.block = st.oligo ? 'oligo' : ''; st.dnpSaid = false;
    if (v === 'pmf') say(st.oligo ? MSG.oligo : MSG.pmf, true);
    if (v === 'atp') say(st.oligo ? MSG.oligo : MSG.atp + (st.pmf > 0.5 ? MSG.atpHigh : ''), true);
    touch(); kick();
  }
  function reset(n) {
    st.n = n; st.g = 0; st.c = [...INIT]; st.made = 0; st.hp = 0; st.wait = [0, 0, 0]; st.goal = null; st.block = ''; st.dir = 1;
    st.adp = true; st.oligo = false; st.dnp = false; st.pmf = 1; st.mode = 'stop'; modeSeg.set('stop'); cSeg.set(n);
    set(oligoG, { visibility: 'hidden' }); set(dnpG, { visibility: 'hidden' });
    fx.splice(0).forEach((f) => f.el.remove());
    betas.forEach((b) => { b.kind = null; b.inT = 1; });
    buildRing(); draw();
  }
  function touch() { if (!st.touched) { st.touched = true; hint.remove(); } }

  /* ───── 반응: 붙고, 만들고, 떨어지기 ───── */
  function ghost(i, kind) {
    const b = betas[i];
    const g = s('g', { class: 'atp-lig' }, gL); fillLig(g, kind);
    const o = curve(U(i), OPEN), [px, py] = pt(CX, CY, 100 + 8 * o, b.phi), [qx, qy] = pt(CX, CY, 188, b.phi);
    fx.push({ el: g, t: 0, dur: REDUCED ? 0.01 : 0.7, path: (t) => [lerp(px, qx, t), lerp(py, qy, t)], fade: true });
    kick();
  }
  function release(i, quiet) { const k = st.c[i]; if (k === 'none') return; ghost(i, k); st.c[i] = 'none'; st.wait[i] = 0; if (k === 'atp') { st.made += 1; quiet || tell('rel'); } else quiet || tell('relADP'); }
  function bind(i, kind) { st.c[i] = kind; betas[i].inT = REDUCED ? 1 : 0; st.wait[i] = 0; if (kind === 'atp') st.made -= 1; tell(kind === 'adp' ? 'bindADP' : 'bindATP'); kick(); }
  function tell(k) { if (st.mode === 'stop' || k.startsWith('block')) say(MSG[k]); }

  /* 막을 건너는 H⁺ 하나 */
  function flyH(x0, y0, x1, y1, dur = 0.55) {
    if (REDUCED || fx.length > 24) return;
    const el = hpTok(flyG, x0, y0);
    fx.push({ el, t: 0, dur, path: (t) => [lerp(x0, x1, t), lerp(y0, y1, t)], fade: true, tr: true });
    kick();
  }
  function ringEvents(g0, g1) {
    const upN = (g) => Math.floor((g - 0.2 * step) / step), relN = (g) => Math.floor((g - 0.8 * step) / step);
    const du = upN(g1) - upN(g0), dr = relN(g1) - relN(g0);
    const { xe, xx, ye, yx } = st.chan;
    for (let k = 0; k < Math.abs(du); k++) du > 0 ? flyH(xe, 60, xe, ye) : flyH(xe, ye, xe, 60);
    for (let k = 0; k < Math.abs(dr); k++) dr > 0 ? flyH(xx, yx, xx, 244) : flyH(xx, 244, xx, yx);
    st.hp += dr;
  }

  /* γ를 dg만큼 돌려 보기. 막히면 그 앞에서 멈추고, 실제로 돈 만큼 돌려준다 */
  function turn(dg) {
    if (!dg) return 0;
    if (st.oligo) { st.block = 'oligo'; return 0; }
    let done = 0, stopped = false;
    while (!stopped && Math.abs(dg - done) > 1e-6) {
      let stp = clamp(dg - done, -3, 3);
      const g0 = st.g;
      for (let i = 0; i < 3; i++) {
        const u0 = U(i, g0);
        if (stp > 0) {
          const d = toUp(u0, GATE_F);
          if (d <= stp) {
            if (st.c[i] === 'atp') release(i, true); // 거꾸로 돌다 받은 ATP는 먼저 내보냄
            if (st.c[i] !== 'adp') {
              if (st.adp) bind(i, 'adp');
              else { stp = Math.max(0, d - 0.02); stopped = true; if (st.block !== 'adp') { st.block = 'adp'; say(MSG.blockADP, true); } }
            }
          }
        } else {
          const d = toDown(u0, GATE_B);
          if (d <= -stp && st.c[i] === 'none') bind(i, 'atp');
        }
      }
      if (stp === 0) break;
      const g1 = g0 + stp;
      for (let i = 0; i < 3; i++) {
        const u0 = U(i, g0), u1 = U(i, g1), c = st.c[i];
        if (stp > 0) {
          if (crossUp(u0, u1, SYN) && c === 'adp') { st.c[i] = 'atp'; tell('syn'); }
          if (crossUp(u0, u1, REL_F) && st.c[i] === 'atp') release(i);
        } else {
          if (crossDown(u0, u1, SYN) && c === 'atp') { st.c[i] = 'adp'; tell('hyd'); }
          if (crossDown(u0, u1, EQ) && st.c[i] === 'adp') st.c[i] = 'atp';
          if (crossDown(u0, u1, REL_B) && st.c[i] === 'adp') release(i);
        }
      }
      ringEvents(g0, g1);
      if (Math.floor(g1 / 360) > Math.floor(g0 / 360)) say(`한 바퀴 돌았어요. ATP 3개를 만드는 동안 H⁺ ${st.n}개가 지나가서 ATP 하나에 H⁺ ${(st.n / 3).toFixed(1)}개예요.`);
      st.g = g1; done += stp; st.dir = Math.sign(stp);
    }
    if (!stopped && st.block === 'adp' && done) st.block = '';
    return done;
  }

  /* ───── 그리기 ───── */
  function draw() {
    const gt = 270 + st.g;
    set(gam, { d: gPath(gt) });
    alphas.forEach((a) => set(a.p, { d: petal(a.phi, gt, 146) }));
    betas.forEach((b, i) => {
      const u = U(i), o = curve(u, OPEN), sname = stateOf(u), grip = curve(u, GRIP);
      set(b.p, { d: petal(b.phi, gt, 142 + 12 * o) });
      if (b.state !== sname) { b.state = sname; b.p.setAttribute('class', `atp-b pk st-${sname}`); b.letter.setAttribute('class', `atp-st st-${sname}`); txt(b.letter, sname); rows[i].k.className = `atp-k st-${sname}`; txt(rows[i].k, sname); }
      const [px, py] = pt(CX, CY, 100 + 8 * o, b.phi);
      set(b.j, { d: jaw(px, py, b.phi, o) });
      if (b.kind !== st.c[i]) { b.kind = st.c[i]; fillLig(b.lig, b.kind); }
      let x = px, y = py;
      if (b.inT < 1) { const [qx, qy] = pt(CX, CY, 188, b.phi); const k = smooth(b.inT); x = lerp(qx, px, k); y = lerp(qy, py, k); }
      set(b.lig, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
      const k = st.c[i];
      txt(rows[i].ct, k === 'atp' && sname === 'T' ? 'ATP ⇌ ADP + Pᵢ' : NAME[k]);
      rows[i].fill.style.width = Math.round(grip * 100) + '%';
      txt(rows[i].gw, HOLD(grip));
    });
    const deg = Math.round(mod(st.g, 360)) % 360;
    set(grip, { 'aria-valuenow': deg, 'aria-valuetext': `${deg}°, ` + betas.map((b, i) => `${WHERE[i]} ${b.state}`).join(', ') });
    // 옆 그림
    const occ = [];
    subs.forEach((q) => {
      const psi = base + q.k * step - st.g, c = Math.cos(rad(psi)), x = RX + RR * Math.sin(rad(psi));
      const y0 = TOPY + RY * c, chord = 2 * RR * Math.sin(rad(step / 2)) * 0.84, w = Math.max(4, chord * (0.2 + 0.8 * Math.abs(c)));
      const front = c >= -0.02;
      set(q.r, { x: (x - w / 2).toFixed(1), y: y0.toFixed(1), width: w.toFixed(1), height: CH, rx: Math.min(8, w / 2).toFixed(1) });
      const neg = Math.abs(wrap(psi - PSI_A)) < 0.7 * step;
      set(q.a, { cx: x.toFixed(1), cy: (y0 + CH / 2).toFixed(1), r: front ? 6.4 : 4.2, class: 'atp-asp' + (neg ? '' : ' on') });
      set(q.t, { x: x.toFixed(1), y: (y0 + CH / 2 + 3.3).toFixed(1), class: 'atp-aspt' + (neg ? '' : ' on') });
      txt(q.t, front && Math.abs(c) > 0.35 ? (neg ? '−' : 'H') : '');
      if (front !== q.front || !q.g.parentNode) { q.front = front; (front ? frontG : backG).appendChild(q.g); q.g.classList.toggle('atp-back', !front); }
      occ.push([c, q]);
    });
    // 앞쪽끼리는 멀리 있는 것부터(겹침 순서)
    occ.filter(([c]) => c >= -0.02).sort((a, b) => a[0] - b[0]).forEach(([, q]) => frontG.appendChild(q.g));
    const pe = 150 - st.g, ce = Math.cos(rad(pe));
    set(eps, { cx: (RX + 17 * Math.sin(rad(pe))).toFixed(1), opacity: ce >= 0 ? 1 : 0.45 });
    const pp = -st.g, cp = Math.cos(rad(pp));
    set(stripe, { x: (RX + 7 * Math.sin(rad(pp)) - 2.5).toFixed(1), opacity: Math.max(0, cp).toFixed(2) });
    const s0 = betas[0].state;
    lobeB.setAttribute('class', `atp-lobe pk st-${s0}`); txt(lobeSt, s0); lobeSt.setAttribute('class', `atp-st atp-st-s st-${s0}`);
    const show = 5 + Math.round(9 * st.pmf);
    imsH.forEach((e, k) => { e.style.opacity = k < show ? '' : '0'; });
    // 숫자 줄
    const m = st.made >= 0 ? `만든 ATP ${st.made}` : `분해한 ATP ${-st.made}`;
    const hpx = st.hp >= 0 ? `matrix로 들어온 H⁺ ${st.hp}` : `퍼낸 H⁺ ${-st.hp}`;
    txt(ui.meta, `γ ${deg}° · ${m} · ${hpx} · H⁺/ATP ${(st.n / 3).toFixed(1)} · Δp ${Math.round(st.pmf * 100)}%`);
  }

  /* ───── 시간 ───── */
  lp = loop(root, (dt) => {
    let busy = false;
    const target = st.dnp ? 0 : 1;
    if (Math.abs(st.pmf - target) > 0.003) { st.pmf += (target - st.pmf) * (1 - Math.exp(-dt / (st.dnp ? 0.5 : 1.2))); busy = true; } else st.pmf = target;
    if (st.mode !== 'stop') {
      busy = true;
      if (st.oligo) { /* 멈춰 있음 */ }
      else if (st.mode === 'pmf') {
        if (st.pmf < 0.06) { if (!st.dnpSaid) { st.dnpSaid = true; say(MSG.dnp, true); } }
        else { const want = 110 * st.pmf * dt; turn(want); }
      } else {
        turn(-(40 + 60 * (1 - st.pmf)) * dt);
      }
    }
    if (st.goal !== null) {
      busy = true;
      const diff = st.goal - st.g;
      const stp = REDUCED ? diff : Math.sign(diff) * Math.min(Math.abs(diff), 260 * dt);
      const got = turn(stp);
      if (Math.abs(diff) < 0.01 || Math.abs(got) < Math.abs(stp) * 0.5) st.goal = null;
    }
    // 열린 자리에 새 분자가 들어오기
    for (let i = 0; i < 3; i++) {
      const u = mod(U(i), 360);
      const fwd = st.mode === 'pmf' || (st.mode === 'stop' && st.dir >= 0);
      const inWin = fwd ? u >= REL_F && u <= GATE_F : u >= GATE_B && u <= REL_B;
      const ok = fwd ? st.adp : true;
      if (st.c[i] === 'none' && inWin && ok) { busy = true; st.wait[i] += dt; if (st.wait[i] >= BIND_T) bind(i, fwd ? 'adp' : 'atp'); }
      else st.wait[i] = 0;
      if (betas[i].inT < 1) { busy = true; betas[i].inT = Math.min(1, betas[i].inT + dt / 0.5); }
    }
    // DNP로 새는 H⁺
    if (st.dnp && st.pmf > 0.08 && !REDUCED) { busy = true; st.leakT += dt; if (st.leakT > 0.35) { st.leakT = 0; flyH(66, 64, 66, 236, 0.7); } }
    for (let k = fx.length - 1; k >= 0; k--) {
      const f = fx[k]; f.t += dt / f.dur;
      const t = Math.min(1, f.t), [x, y] = f.path(smooth(t));
      f.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      if (f.fade) f.el.style.opacity = t > 0.6 ? String(1 - (t - 0.6) / 0.4) : '';
      if (f.t >= 1) { f.el.remove(); fx.splice(k, 1); }
    }
    if (fx.length) busy = true;
    draw();
    return busy;
  });

  /* ───── 손과 키보드 ───── */
  const offA = dragRotate(grip, { svg: top, cx: CX, cy: CY, onStart: () => { touch(); if (st.mode !== 'stop') setMode('stop'); st.goal = null; }, onDelta: (d) => { const got = turn(d); if (st.oligo && d) shake(); if (got || st.block) draw(); kick(); } });
  const offB = dragX(ringG, { svg: side, onStart: () => { touch(); if (st.mode !== 'stop') setMode('stop'); st.goal = null; }, onDelta: (dx) => { const d = (-dx / RR) * (180 / Math.PI); turn(d); if (st.oligo) shake(); draw(); kick(); } });
  let shook = 0;
  function shake() { const t = performance.now(); if (t - shook < 500) return; shook = t; say(MSG.oligo, true); grip.classList.remove('atp-shake'); void grip.getBoundingClientRect(); grip.classList.add('atp-shake'); }
  const key = (e) => {
    const k = e.key; let d = 0;
    if (k === 'ArrowRight' || k === 'ArrowUp') d = 10; else if (k === 'ArrowLeft' || k === 'ArrowDown') d = -10;
    else if (k === 'PageUp') d = 120; else if (k === 'PageDown') d = -120; else return;
    e.preventDefault(); touch(); if (st.mode !== 'stop') setMode('stop');
    if (st.oligo) { shake(); return; }
    st.goal = (st.goal ?? st.g) + d; kick();
  };
  grip.addEventListener('keydown', key);

  const pk = parts([top, side], ui.info, {
    gamma: ['γ (rotor)', '가운데 축이에요. 한쪽이 튀어나오고, 한쪽은 평평하고, 한쪽은 들어가 있어서 마주한 β를 T, L, O로 정해요. 위 그림에서 잡고 돌릴 수 있어요.'],
    eps: ['ε (rotor)', 'γ와 함께 central stalk를 이뤄 c ring에 붙어 있어요.'],
    cring: () => ['c ring (rotor, F0)', `c subunit ${st.n}개가 고리를 이뤄요. c subunit마다 aspartate 하나가 H⁺ 하나를 실어요. 옆으로 밀어서 돌릴 수 있어요.`],
    asub: ['a subunit (stator, F0)', '서로 이어지지 않은 반쪽 통로 두 개가 있어요. 앞에 선 두 c subunit의 aspartate는 H⁺가 없는 음전하(−) 상태예요.'],
    chin: ['cytoplasm 쪽 반쪽 통로', 'H⁺가 많은 intermembrane space에서 들어와 c subunit의 aspartate에 붙어요. 중화된 c subunit은 막 안쪽으로 돌아갈 수 있어요.'],
    chout: ['matrix 쪽 반쪽 통로', '거의 한 바퀴 돌아온 c subunit이 여기서 H⁺를 matrix로 내보내요.'],
    b2: ['b2 (stator)', 'a와 δ를 잇는 바깥 기둥이에요. α3β3가 γ를 따라 돌지 않게 붙잡아요.'],
    delta: ['δ (stator)', 'b2를 α3β3에 붙여요.'],
    alpha: ['α (stator)', '촉매 활성이 없고 β를 잡아 주는 틀이에요. 붙어 있는 ATP는 반응하지 않아요.'],
    beta: ['β (stator, 촉매)', 'ATP를 만드는 자리는 β에만 있어요. γ의 어느 쪽을 마주하느냐에 따라 L, T, O가 돼요.'],
    mem: ['inner mitochondrial membrane', 'H⁺가 그냥 지나가지 못해요. 그래서 H⁺는 ATP synthase를 거쳐야 matrix로 들어와요.'],
    dnp: ['DNP (uncoupler)', 'H⁺를 붙여 막을 건너가 내려놓아요. proton gradient가 없어져 ATP synthase가 돌지 않아요.'],
    oligo: ['oligomycin', 'F0에 붙어 H⁺가 지나가지 못하게 막아요. 그래서 c ring도 γ도 돌지 않아요.'],
  });

  buildRing();
  draw();
  say(MSG.start, true);
  return {
    destroy() { lp.stop(); offA(); offB(); grip.removeEventListener('keydown', key); void pk; },
    /* 시험(dev/interact.py)용 */
    _st: st, _turn: (d) => { const r = turn(d); draw(); kick(); return r; },
  };
}

/* 19.4c Z scheme: PS II와 PS I에 빛을 따로 비춰 물의 전자를 NADP⁺까지 보내 보기
   위: Z scheme(세로축 E°′). 전자(e⁻)가 어느 운반체에 있는지 보인다.
   아래: thylakoid membrane. 같은 전자가 막 안에서 움직이고, H⁺가 lumen에 쌓였다가 ATP synthase로 나간다.
   규칙(슬라이드 6 p.7–10, 7 p.1–5, 수업 기준):
   - PS II photon 하나 = 전자 하나. P680⁺는 Mn center에서 전자를 받아야 다시 빛을 쓴다. QA가 차 있으면 닫힌 reaction center
   - QB는 전자 2개 + stroma H⁺ 2개 → QH₂. diuron은 QB를 막는다
   - cytochrome bf: QH₂ 하나 → Pc 2개, lumen H⁺ 4개(내놓는 2 + 퍼 넣는 2)
   - PS I photon 하나 = 전자 하나. P700⁺는 Pc의 전자를 받아야 다시 빛을 쓴다
   - Fd 2개 → ferredoxin-NADP⁺ reductase → NADPH(stroma H⁺ 1). NADP⁺가 없으면 Fd의 전자가 bf로(cyclic)
   - H⁺ 4개당 ATP 1개(광합성, 수업). photon 8개 → O₂ 1, NADPH 2, lumen H⁺ 12, stroma H⁺ 10, ATP 3 */
import { s, h, set, lerp, txt, loop, card, pane, button, toggle, parts, sayer, tally, movers, token, scheduler, REDUCED } from './kit.js';

const X0 = 46;
const Y = (E) => 34 + ((E + 1.45) / 2.6) * 390;
// 위 그림(에너지) 자리
const Z = {
  H2O: [X0 + 2, Y(0.82)], Mn: [X0 + 38, Y(0.9)], P680: [X0 + 76, Y(1.0)], P680s: [X0 + 76, Y(-0.8)],
  Ph: [X0 + 118, Y(-0.62)], QA: [X0 + 118, Y(-0.4)], QB: [X0 + 118, Y(-0.18)], PQ: [X0 + 160, Y(0.0)],
  bf: [X0 + 200, Y(0.2)], Pc: [X0 + 242, Y(0.37)], P700: [X0 + 280, Y(0.48)], P700s: [X0 + 280, Y(-1.3)],
  A0: [X0 + 322, Y(-1.15)], A1: [X0 + 322, Y(-0.95)], FeS: [X0 + 322, Y(-0.72)], Fd: [X0 + 364, Y(-0.45)],
  FNR: [X0 + 396, Y(-0.38)], NADPH: [X0 + 428, Y(-0.3)],
};
// 아래 그림(막) 자리
const M = {
  H2O: [46, 252], Mn: [70, 214], P680: [82, 152], P680s: [82, 114], Ph: [94, 128], QA: [106, 118], QB: [118, 104],
  PQ: [164, 138], bf: [228, 138], Pc: [272, 208], P700: [314, 152], P700s: [314, 110], A0: [322, 102], A1: [330, 96], FeS: [338, 90],
  Fd: [358, 64], FNR: [400, 58], NADPH: [400, 24],
};
const S_H = [1, 0, 1, 0]; // S0→S1, S1→S2, S2→S3, S3→S4에서 lumen으로 나오는 H⁺ (S4→S0에서 2개 더)
const LUM = Array.from({ length: 24 }, (_, i) => [150 + (i % 12) * 23 + ((i / 12) | 0) * 11, 238 + ((i / 12) | 0) * 26]);

const NOTES = [
  'Z 모양, 운반체 순서, 대략의 E°′는 슬라이드 7 p.1(Figure 19.23)과 노트의 Z scheme 그림 값을 썼어요. E°′는 책과 논문마다 조금씩 달라요.',
  'Pc +0.37 V, Fd −0.45 V, ΔG°′ +79.1 kJ/mol, 700 nm photon 171 kJ/mol은 슬라이드 6 p.9 값이에요. 680 nm photon은 약 176 kJ/mol이에요(E = hc/λ).',
  'photon 8개 계산(O₂ 1, NADPH 2, lumen H⁺ 12, stroma H⁺ 10, ATP 3)과 cyclic(photon 4개 → H⁺ 8개 → ATP 2개)은 슬라이드 7 p.4–5 그대로예요. 광합성은 H⁺ 4개당 ATP 1개로 셌어요(수업).',
  'cytochrome bf는 QH₂ 하나에 lumen H⁺ 4개(QH₂에서 내놓는 2 + stroma에서 퍼 넣는 2)로 셌어요(슬라이드 6 p.8).',
  'cyclic은 슬라이드처럼 NADP⁺가 없을 때 ferredoxin의 전자가 cytochrome bf로 돌아가는 길로 그렸어요(슬라이드 7 p.4). bf에서 plastoquinone을 QH₂로 만들 때 stroma H⁺ 2개를 써요.',
  'Mn center에서 H⁺는 S0 → S1, S2 → S3에서 하나씩, S4 → S0에서 둘 나오게 했어요(수업 그림). 자세한 것은 19.3c Mn center 그림에 있어요.',
  'diuron과 atrazine은 QB 자리에 붙어 QH₂가 생기지 못하게 해요(슬라이드 7 p.7). 그러면 QA가 전자를 든 채 멈춰 PS II가 닫혀요.',
  'P680⁺와 P700⁺는 전자를 다시 받기 전에는 빛을 받아도 전자를 내지 못해요. 그래서 PS I은 PS II에서 plastocyanin으로 오는 전자가 있어야 계속 빛을 쓸 수 있어요(처음에는 plastocyanin 하나가 환원돼 있게 했어요).',
];
const MSG = {
  start: 'PS II와 PS I에 빛을 하나씩 비춰 보세요. 위 그림의 굵은 화살표(빛)를 눌러도 돼요. photon 하나가 전자 하나를 올려요.',
  psii: 'PS II: 680 nm photon이 P680의 전자를 들뜨게 했어요. 전자는 pheophytin을 거쳐 QA로 가고, P680⁺는 Mn center에서 전자를 다시 받아요.',
  closed: 'QA가 아직 전자를 들고 있어 넘길 곳이 없어요. 이 photon은 열과 형광으로 흩어져요(닫힌 reaction center).',
  diuron: 'diuron이 QB 자리를 막고 있어 QA의 전자가 나가지 못해요. PS II가 닫혀 물을 쪼개지 못하고 O₂도 나오지 않아요.',
  p680wait: 'P680⁺가 Mn center의 전자를 기다리는 중이에요.',
  qh2: 'QB가 전자 2개와 stroma의 H⁺ 2개를 받아 QH₂(plastoquinol)가 됐어요. QH₂는 막 안을 지나 cytochrome bf로 가요.',
  o2: 'Mn center가 전자 4개를 내주고 물 2분자에서 O₂ 하나를 만들었어요. H⁺ 4개는 lumen으로 나와요.',
  bf: 'cytochrome bf가 QH₂의 전자를 plastocyanin 2개에 넘기며 lumen에 H⁺ 2개를 내놓고, stroma의 H⁺ 2개를 더 퍼 넣었어요(모두 4개). 엽록체의 pump는 이것 하나예요.',
  psi: 'PS I: 700 nm photon이 P700의 전자를 A0, A1, Fe-S를 거쳐 ferredoxin까지 올렸어요. Pc(+0.37 V) → Fd(−0.45 V)는 ΔG°′ +79.1 kJ/mol이지만 photon이 171 kJ/mol을 줘요.',
  p700wait: 'P700⁺가 plastocyanin의 전자를 기다려요. PS I은 PS II에서 온 전자가 있어야 다시 빛을 쓸 수 있어요.',
  fdfull: 'ferredoxin이 모두 환원돼 전자를 받을 곳이 없어요. NADP⁺를 넣거나 cyclic으로 돌려야 해요.',
  nadph: 'ferredoxin 2개의 전자로 ferredoxin-NADP⁺ reductase가 NADP⁺ + H⁺ → NADPH를 만들었어요(stroma). PS I은 proton gradient에 관여하지 않아요.',
  cyc: 'NADP⁺가 없어 ferredoxin의 전자가 cytochrome bf로 돌아갔어요(cyclic). NADPH 없이 H⁺만 퍼 넣어 ATP를 만들어요.',
  atp: 'lumen의 H⁺ 4개가 ATP synthase를 지나 stroma로 나오며 ATP 1개를 만들었어요.',
  nadpOff: 'NADP⁺를 뺐어요. 이제 ferredoxin의 전자는 cytochrome bf로 돌아가요(cyclic).',
  nadpOn: 'NADP⁺를 넣었어요. ferredoxin의 전자는 다시 NADPH로 가요.',
  diuronOn: 'diuron을 넣었어요. QB 자리를 막아 QH₂가 생기지 못해요.',
  diuronOff: 'diuron을 뺐어요.',
  eight: 'photon 8개(PS II 4, PS I 4)를 차례로 비춰요.',
  eightDone: 'photon 8개: O₂ 1, NADPH 2, lumen H⁺ 12(물 4 + cytochrome bf 8), stroma H⁺ 10, ATP 3이에요. photon 약 2.7개에 ATP 1개예요(슬라이드 7 p.5).',
  cyc4: 'NADP⁺ 없이 PS I에만 photon 4개를 비춰요(cyclic).',
  cyc4Done: 'cyclic, photon 4개: lumen H⁺ 8 → ATP 2, NADPH와 O₂는 없어요. photon 2개에 ATP 1개라 non-cyclic(약 2.7개)보다 ATP를 많이 만들어요.',
  stall: '더 나아가지 못해요. diuron이나 NADP⁺를 확인해 보세요.',
  reset: '처음 모습으로 되돌렸어요.',
};

const VAR = {
  count: { title: 'photon 8개로 O₂ 1, NADPH 2, ATP 3 세어 보기', lead: '‘photon 8개 세기’를 누르면 PS II와 PS I에 빛을 4개씩 비춰 아래 숫자가 쌓여요. NADP⁺를 빼고 ‘cyclic photon 4개’를 누르면 ATP만 생기는 것도 비교할 수 있어요.' },
  two: { title: '두 photosystem을 이어 보기: PS II만, PS I만 비추면?', lead: 'PS II와 PS I에 빛을 하나씩 따로 비춰 보세요. PS I만 비추면 곧 P700⁺가 전자를 기다리며 멈추고, PS II만 비추면 QH₂와 plastocyanin까지만 쌓여요. 둘을 함께 비춰야 물에서 NADP⁺까지 이어져요.', pin: 'PS2' },
  ps2: { title: 'PS II: 빛 두 번에 QH₂ 하나', lead: 'PS II에 빛을 비춰 보세요. 전자가 P680 → pheophytin → QA → QB로 가고, 두 번 모이면 stroma의 H⁺ 2개와 함께 QH₂가 돼요. P680⁺는 Mn center에서 전자를 다시 받아요.', pin: 'P680' },
  bf: { title: 'cytochrome bf: QH₂ 하나에 lumen H⁺ 4개', lead: 'PS II에 빛을 두 번 비춰 QH₂를 만들어 보세요. cytochrome bf가 QH₂의 전자를 plastocyanin 2개에 넘기며 lumen에 H⁺를 4개(내놓는 2 + 퍼 넣는 2) 쌓아요.', pin: 'bf' },
  ps1: { title: 'PS I과 ferredoxin-NADP⁺ reductase: NADPH 만들기', lead: 'PS I에 빛을 비춰 보세요. 700 nm photon이 P700의 전자를 ferredoxin까지 올리고(Pc +0.37 V → Fd −0.45 V, ΔG°′ +79.1 kJ/mol을 photon 171 kJ/mol이 넘김), Fd 2개가 모이면 NADPH 하나가 생겨요.', pin: 'P700' },
};

export function mount(root, variant) {
  const vv = VAR[variant] || {};
  const ui = card(root, {
    title: vv.title || '빛 두 번으로 물에서 NADP⁺까지: Z scheme 돌려 보기',
    lead: vv.lead || 'PS II와 PS I에 빛을 따로 비춰 전자를 보내 보세요. 위 그림은 전자의 에너지(E°′), 아래 그림은 같은 전자가 thylakoid membrane에서 움직이는 자리예요. H⁺는 lumen에 쌓였다가 ATP synthase를 지나며 ATP를 만들어요.',
    notes: NOTES,
  });
  ui.stage.classList.add('zs-stage');
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  function init() {
    Object.assign(st, {
      S: 0, p680: 'red', qa: 0, qb: 0, pqRed: 0, pcRed: 1, pcOx: 3, p700: 'red', fdRed: 0, fdOx: 4,
      ph2: 0, ph1: 0, o2: 0, nadph: 0, lumW: 0, lumBf: 0, strQB: 0, strBf: 0, strFNR: 0, strCyc: 0, lumPend: 0, atp: 0,
      busy: {}, seq: null, idleT: 0, light: false, lightNext: 2,
    });
  }
  init();
  st.nadp = true; st.diuron = false;

  /* ───── 위: Z scheme ───── */
  const ZP = pane(ui.stage, 'Z scheme: 세로는 E°′ (위가 전자를 잘 주는 쪽)', '0 0 500 440', 'Z scheme: 운반체와 전자의 에너지');
  const zs = ZP.svg;
  // 세로축
  s('path', { d: `M36 ${Y(-1.45)}V${Y(1.1)}`, class: 's-ink' }, zs);
  [-1, -0.5, 0, 0.5, 1].forEach((E) => { s('path', { d: `M36 ${Y(E)}h-6`, class: 's-ink' }, zs); s('text', { x: 27, y: Y(E) + 4, 'text-anchor': 'end', class: 't-s t-mute' }, zs, (E > 0 ? '+' : E < 0 ? '−' : '') + Math.abs(E).toFixed(1)); });
  s('text', { x: 4, y: Y(-1.45) - 12, class: 't-s t-b' }, zs, 'E°′ (V)');
  // 흐린 Z와 cyclic 길
  const zline = (keys) => 'M' + keys.map((k) => `${Z[k][0].toFixed(1)} ${Z[k][1].toFixed(1)}`).join('L');
  s('path', { d: zline(['H2O', 'Mn', 'P680']), class: 'zs-line' }, zs);
  s('path', { d: zline(['P680s', 'Ph', 'QA', 'QB', 'PQ', 'bf', 'Pc', 'P700']), class: 'zs-line' }, zs);
  s('path', { d: zline(['P700s', 'A0', 'A1', 'FeS', 'Fd', 'FNR', 'NADPH']), class: 'zs-line' }, zs);
  const cycZ = s('path', { d: `M${Z.Fd[0]} ${Z.Fd[1]}C${Z.Fd[0] - 40} ${Y(0.3)} ${Z.bf[0] + 60} ${Y(0.5)} ${Z.bf[0] + 8} ${Z.bf[1] + 12}`, class: 'zs-cyc', visibility: 'hidden' }, zs);
  // 빛 화살표(누르면 빛)
  const beam = (key, top, label, who) => {
    const [x, y1] = Z[key], y2 = Z[top][1];
    const g = s('g', { class: 'zs-beam', role: 'button', tabindex: 0, 'aria-label': `${who}에 빛 비추기 (${label})`, 'data-fire': who }, zs);
    s('path', { d: `M${x - 7} ${y1 - 8}L${x - 7} ${y2 + 22}L${x - 15} ${y2 + 22}L${x} ${y2 + 4}L${x + 15} ${y2 + 22}L${x + 7} ${y2 + 22}L${x + 7} ${y1 - 8}Z`, class: 'zs-arrow' }, g);
    s('rect', { x: x - 18, y: y2, width: 36, height: y1 - y2, class: 'zs-hit' }, g);
    s('text', { x: x + 12, y: (y1 + y2) / 2 + 20, class: 't-s t-b zs-nm', transform: `rotate(-90 ${x + 12} ${(y1 + y2) / 2 + 20})`, 'text-anchor': 'middle' }, g, label);
    return g;
  };
  const beam2 = beam('P680', 'P680s', '680 nm', 'PS II');
  const beam1 = beam('P700', 'P700s', '700 nm', 'PS I');
  // 운반체 이름
  const nm = (k, label, dx = 8, dy = 4, part = k, anchor = 'start', cls = 't-s t-b') => s('text', { x: Z[k][0] + dx, y: Z[k][1] + dy, class: cls, 'text-anchor': anchor, 'data-part': part }, zs, label);
  const dot = (k, part = k) => s('circle', { cx: Z[k][0], cy: Z[k][1], r: 4.2, class: 'zs-node pk', 'data-part': part }, zs);
  ['Ph', 'QA', 'QB', 'PQ', 'Pc', 'A0', 'A1', 'FeS', 'Fd', 'NADPH'].forEach((k) => dot(k, ['A0', 'A1', 'FeS'].includes(k) ? 'A' : k));
  s('text', { x: Z.H2O[0] - 6, y: Z.H2O[1] + 22, class: 't-s t-b', 'data-part': 'H2O' }, zs, 'H₂O');
  s('rect', { x: Z.Mn[0] - 15, y: Z.Mn[1] - 11, width: 30, height: 22, rx: 6, class: 'zs-box pk', 'data-part': 'Mn' }, zs);
  s('text', { x: Z.Mn[0], y: Z.Mn[1] + 4, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'Mn' }, zs, 'Mn');
  const sTxt = s('text', { x: Z.Mn[0], y: Z.Mn[1] - 16, 'text-anchor': 'middle', class: 't-s t-b t-pen', 'data-part': 'Mn' }, zs, 'S0');
  const p680T = s('text', { x: Z.P680[0], y: Z.P680[1] + 20, 'text-anchor': 'middle', class: 't-m t-b', 'data-part': 'P680' }, zs, 'P680');
  s('text', { x: Z.P680s[0] - 10, y: Z.P680s[1] - 4, 'text-anchor': 'end', class: 't-s t-b t-mute', 'data-part': 'P680' }, zs, 'P680*');
  nm('Ph', 'Ph', 8, 4, 'Ph'); nm('QA', 'QA', 8, 4, 'QA'); const qbT = nm('QB', 'QB', 8, 4, 'QB');
  nm('PQ', 'PQ pool', -2, 20, 'PQ', 'middle');
  s('rect', { x: Z.bf[0] - 22, y: Z.bf[1] - 14, width: 44, height: 28, rx: 7, class: 'zs-box pk', 'data-part': 'bf' }, zs);
  s('text', { x: Z.bf[0], y: Z.bf[1] + 4, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'bf' }, zs, 'cyt bf');
  nm('Pc', 'Pc', -2, 20, 'Pc', 'middle');
  const p700T = s('text', { x: Z.P700[0], y: Z.P700[1] + 20, 'text-anchor': 'middle', class: 't-m t-b', 'data-part': 'P700' }, zs, 'P700');
  s('text', { x: Z.P700s[0] - 10, y: Z.P700s[1] - 4, 'text-anchor': 'end', class: 't-s t-b t-mute', 'data-part': 'P700' }, zs, 'P700*');
  nm('A0', 'A0', 8, 4, 'A'); nm('A1', 'A1', 8, 4, 'A'); nm('FeS', 'Fe-S', 8, 4, 'A'); nm('Fd', 'Fd', 2, -9, 'Fd', 'middle');
  s('rect', { x: Z.FNR[0] - 16, y: Z.FNR[1] - 11, width: 32, height: 22, rx: 6, class: 'zs-box pk', 'data-part': 'FNR' }, zs);
  s('text', { x: Z.FNR[0], y: Z.FNR[1] + 4, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'FNR' }, zs, 'FNR');
  s('text', { x: Z.NADPH[0], y: Z.NADPH[1] + 20, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'NADPH' }, zs, 'NADPH');
  const diuZ = s('g', { class: 'zs-tag', visibility: 'hidden', 'data-part': 'diuron' }, zs);
  s('rect', { x: Z.QB[0] + 28, y: Z.QB[1] - 10, width: 50, height: 19, rx: 9 }, diuZ); s('text', { x: Z.QB[0] + 53, y: Z.QB[1] + 4, 'text-anchor': 'middle' }, diuZ, 'diuron');
  // 운반체에 있는 전자(점)와 숫자
  const zDots = s('g', {}, zs);
  const zCnt = {
    PQ: s('text', { x: Z.PQ[0], y: Z.PQ[1] - 10, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, zs, ''),
    NADPH: s('text', { x: Z.NADPH[0], y: Z.NADPH[1] - 10, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, zs, ''),
  };
  s('text', { x: 490, y: Y(0.95), 'text-anchor': 'end', class: 't-s t-mute' }, zs, '오르막은 빛만, 내리막은 스스로');
  const zFly = s('g', {}, zs);

  /* ───── 아래: thylakoid membrane ───── */
  const MP = pane(ui.stage, 'thylakoid membrane에서 같은 전자와 H⁺', '0 0 500 300', 'thylakoid membrane: PS II, cytochrome bf, PS I, ATP synthase');
  const ms = MP.svg;
  s('rect', { x: 0, y: 0, width: 500, height: 96, class: 'zs-str', 'data-part': 'stroma' }, ms);
  s('rect', { x: 0, y: 176, width: 500, height: 124, class: 'zs-lum', 'data-part': 'lumen' }, ms);
  s('text', { x: 8, y: 16, class: 't-s t-b t-mute' }, ms, 'stroma');
  s('text', { x: 8, y: 292, class: 't-s t-b t-mute' }, ms, 'thylakoid lumen');
  const memG = s('g', { 'data-part': 'mem' }, ms);
  s('rect', { x: 0, y: 96, width: 500, height: 80, class: 'mem' }, memG);
  let tk = ''; for (let x = 6; x < 500; x += 14) tk += `M${x} 100v24M${x} 172v-24`;
  s('path', { d: tk, class: 'lipid' }, memG);
  const box = (x, y, w, hh, label, part, lx, ly) => { s('rect', { x, y, width: w, height: hh, rx: 16, class: 'zs-cx pk', 'data-part': part }, ms); s('text', { x: lx, y: ly, 'text-anchor': 'middle', class: 't-m t-b', 'data-part': part }, ms, label); };
  box(36, 86, 96, 100, 'PS II', 'PS2', 62, 176);
  box(198, 90, 60, 92, 'bf', 'bf', 228, 172);
  box(288, 86, 80, 100, 'PS I', 'PS1', 328, 176);
  s('rect', { x: 52, y: 202, width: 36, height: 24, rx: 7, class: 'zs-box pk', 'data-part': 'Mn' }, ms);
  s('text', { x: 70, y: 218, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'Mn' }, ms, 'Mn');
  s('text', { x: 20, y: 262, class: 't-s t-b', 'data-part': 'H2O' }, ms, '2H₂O');
  const p680M = s('text', { x: 82, y: 156, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'P680' }, ms, 'P680');
  const p700M = s('text', { x: 314, y: 156, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'P700' }, ms, 'P700');
  s('rect', { x: 380, y: 46, width: 40, height: 24, rx: 7, class: 'zs-box pk', 'data-part': 'FNR' }, ms);
  s('text', { x: 400, y: 62, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'FNR' }, ms, 'FNR');
  // ATP synthase(CF1이 stroma 쪽)
  const cf = s('g', { 'data-part': 'CF' }, ms);
  s('rect', { x: 440, y: 100, width: 40, height: 72, rx: 10, class: 'zs-cx pk' }, cf);
  s('rect', { x: 455, y: 78, width: 10, height: 24, rx: 4, class: 'zs-cx' }, cf);
  s('ellipse', { cx: 460, cy: 58, rx: 28, ry: 24, class: 'zs-cx pk' }, cf);
  s('text', { x: 460, y: 62, 'text-anchor': 'middle', class: 't-s t-b' }, cf, 'CF1');
  s('text', { x: 460, y: 140, 'text-anchor': 'middle', class: 't-s t-b' }, cf, 'CF0');
  const diuM = s('g', { class: 'zs-tag', visibility: 'hidden', 'data-part': 'diuron' }, ms);
  s('rect', { x: 104, y: 70, width: 50, height: 19, rx: 9 }, diuM); s('text', { x: 129, y: 84, 'text-anchor': 'middle' }, diuM, 'diuron');
  const cycM = s('path', { d: 'M356 64C330 40 262 44 238 112', class: 'zs-cyc', visibility: 'hidden' }, ms);
  const mDots = s('g', {}, ms);
  const lumG = s('g', {}, ms);
  const mCnt = {
    PQ: s('text', { x: 164, y: 126, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, ms, ''),
    NADPH: s('text', { x: 400, y: 40, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, ms, ''),
    ATP: s('text', { x: 460, y: 26, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, ms, ''),
    O2: s('text', { x: 108, y: 262, 'text-anchor': 'middle', class: 't-s t-b t-ok' }, ms, ''),
  };
  const mFly = s('g', {}, ms);

  const tl = tally(ui.root, [['ph2', 'PS II photon'], ['ph1', 'PS I photon'], ['o2', 'O₂'], ['nadph', 'NADPH'], ['lum', 'lumen H⁺'], ['str', 'stroma H⁺'], ['atp', 'ATP']]);
  ui.say.after(tl.el);

  /* ───── 조작 ───── */
  button(ui.ctl, 'PS II에 빛 (680 nm)', () => fire2(true), 'btn sm');
  button(ui.ctl, 'PS I에 빛 (700 nm)', () => fire1(true), 'btn sm');
  const tLight = toggle(ui.ctl, '빛 계속', false, (v) => { st.light = v; if (v) st.seq = null; kick(); });
  const tNADP = toggle(ui.ctl, 'NADP⁺', true, (v) => { st.nadp = v; say(v ? MSG.nadpOn : MSG.nadpOff, true); draw(); kick(); });
  const tDiu = toggle(ui.ctl, 'diuron', false, (v) => { st.diuron = v; say(v ? MSG.diuronOn : MSG.diuronOff, true); draw(); kick(); });
  button(ui.ctl, 'photon 8개 세기', () => { reset(); st.nadp = true; tNADP.set(true); st.diuron = false; tDiu.set(false); st.seq = { kind: 'eight', l2: 4, l1: 4, stuck: 0 }; say(MSG.eight, true); kick(); });
  button(ui.ctl, 'cyclic photon 4개', () => { reset(); st.nadp = false; tNADP.set(false); st.diuron = false; tDiu.set(false); st.seq = { kind: 'cyc', l2: 0, l1: 4, stuck: 0 }; say(MSG.cyc4, true); draw(); kick(); });
  button(ui.ctl, '처음으로', () => { reset(); st.nadp = true; tNADP.set(true); st.diuron = false; tDiu.set(false); say(MSG.reset, true); draw(); });

  function reset() { mv.clear(); zFly.textContent = ''; mFly.textContent = ''; const keep = { nadp: st.nadp, diuron: st.diuron }; init(); Object.assign(st, keep); st.light = false; tLight.set(false); draw(); }

  /* ───── 움직임 ───── */
  function trail(keys, o = {}) {
    const dur = (o.dur || 0.2) * (keys.length - 1);
    [[zFly, Z], [mFly, M]].forEach(([g, P], vi) => {
      const el = token(g, o.label || 'e⁻', o.cls || 'el', P[keys[0]][0], P[keys[0]][1], o.r || 7);
      const segs = keys.length - 1;
      const path = (t) => { const k = Math.min(segs - 1e-6, t * segs), i = Math.floor(k), f = k - i; const a = P[keys[i]], b = P[keys[i + 1]]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; };
      mv.add(el, path, dur, { delay: o.delay || 0, fade: o.fade, done: vi === 0 ? o.done : undefined });
    });
    kick();
  }
  function hp(from, to, n = 1, o = {}) {
    for (let k = 0; k < n; k++) mv.add(token(mFly, 'H⁺', 'hp', from[0], from[1], 8), [from[0] + k * 9, from[1]], [to[0] + k * 9, to[1]], o.dur || 0.6, { delay: (o.delay || 0) + k * 0.12, fade: o.fade !== false });
    kick();
  }
  function flash(g) { g.classList.remove('lit'); void g.getBoundingClientRect(); g.classList.add('lit'); }
  const lumSpot = () => LUM[Math.min(LUM.length - 1, st.lumPend)];

  /* PS II에 빛 */
  const can2 = () => st.p680 === 'red' && !st.qa && !st.busy.qa;
  function fire2(user) {
    flash(beam2);
    if (st.p680 !== 'red') { if (user) say(MSG.p680wait, true); return false; }
    if (st.qa || st.busy.qa) { if (user) say(st.diuron ? MSG.diuron : MSG.closed, true); return false; }
    st.p680 = 'ox'; st.busy.qa = true; st.ph2 += 1;
    trail(['P680', 'P680s', 'Ph', 'QA'], { dur: 0.22, done: () => { st.qa = 1; st.busy.qa = false; } });
    if (user) say(MSG.psii);
    draw();
    return true;
  }
  /* PS I에 빛 */
  const can1 = () => st.p700 === 'red' && st.fdOx > 0;
  function fire1(user) {
    flash(beam1);
    if (st.p700 !== 'red') { if (user) say(MSG.p700wait, true); return false; }
    if (st.fdOx <= 0) { if (user) say(MSG.fdfull, true); return false; }
    st.p700 = 'ox'; st.fdOx -= 1; st.ph1 += 1; st.busy.fd = (st.busy.fd || 0) + 1;
    trail(['P700', 'P700s', 'A0', 'A1', 'FeS', 'Fd'], { dur: 0.18, done: () => { st.fdRed += 1; st.busy.fd -= 1; } });
    if (user) say(MSG.psi);
    draw();
    return true;
  }
  const auto = () => !!st.seq || st.light;
  const quiet = (m) => { if (!auto()) say(m); };

  const sched = scheduler([
    { id: 'mn', gap: 0.15, when: () => st.p680 === 'ox' && st.S < 4 && !st.busy.mn && !st.busy.o2, run: () => {
      st.busy.mn = true;
      trail(['Mn', 'P680'], { dur: 0.3, done: () => {
        const n = S_H[st.S]; st.S += 1; st.p680 = 'red'; st.busy.mn = false;
        if (n) { hp(M.Mn, lumSpot(), n); st.lumW += n; st.lumPend += n; }
        draw();
      } });
    } },
    { id: 'o2', gap: 0.3, when: () => st.S === 4 && !st.busy.mn && !st.busy.o2, run: () => {
      st.busy.o2 = true;
      const o = token(mFly, 'O₂', 'o2', M.Mn[0], M.Mn[1], 10);
      mv.add(o, M.Mn, [108, 280], 0.9, { fade: true, done: () => { st.S = 0; st.o2 += 1; st.busy.o2 = false; draw(); } });
      hp(M.Mn, lumSpot(), 2, { delay: 0.2 }); st.lumW += 2; st.lumPend += 2;
      quiet(MSG.o2);
    } },
    { id: 'qaqb', gap: 0.12, when: () => st.qa === 1 && !st.diuron && st.qb < 2 && !st.busy.qb, run: () => {
      st.qa = 0; st.busy.qb = true;
      trail(['QA', 'QB'], { dur: 0.25, done: () => { st.qb += 1; st.busy.qb = false; draw(); } });
    } },
    { id: 'qh2', gap: 0.2, when: () => st.qb === 2 && !st.busy.qb, run: () => {
      st.qb = 0; st.busy.qb = true; st.strQB += 2;
      hp([112, 30], [116, 100], 2, { dur: 0.45 });
      trail(['QB', 'PQ'], { label: 'QH₂', cls: 'mol', r: 11, dur: 0.6, delay: 0.45, done: () => { st.pqRed += 1; st.busy.qb = false; draw(); } });
      quiet(MSG.qh2);
    } },
    { id: 'bf', gap: 0.25, when: () => st.pqRed > 0 && st.pcOx >= 2 && !st.busy.bf, run: () => {
      st.pqRed -= 1; st.pcOx -= 2; st.busy.bf = true;
      trail(['PQ', 'bf'], { label: 'QH₂', cls: 'mol', r: 11, dur: 0.6 });
      trail(['bf', 'Pc'], { dur: 0.45, delay: 0.6 });
      trail(['bf', 'Pc'], { dur: 0.45, delay: 0.8, done: () => { st.pcRed += 2; st.busy.bf = false; draw(); } });
      hp([216, 160], lumSpot(), 2, { delay: 0.6 });
      hp([238, 30], [Math.min(470, lumSpot()[0] + 20), lumSpot()[1]], 2, { delay: 0.7, dur: 0.8 });
      st.lumBf += 4; st.lumPend += 4; st.strBf += 2;
      quiet(MSG.bf);
    } },
    { id: 'pc', gap: 0.12, when: () => st.p700 === 'ox' && st.pcRed > 0 && !st.busy.pc, run: () => {
      st.pcRed -= 1; st.busy.pc = true;
      trail(['Pc', 'P700'], { dur: 0.4, done: () => { st.p700 = 'red'; st.pcOx += 1; st.busy.pc = false; draw(); } });
    } },
    { id: 'fnr', gap: 0.25, when: () => st.nadp && st.fdRed >= 2 && !st.busy.fnr, run: () => {
      st.fdRed -= 2; st.busy.fnr = true;
      trail(['Fd', 'FNR', 'NADPH'], { dur: 0.3 });
      trail(['Fd', 'FNR', 'NADPH'], { dur: 0.3, delay: 0.25, done: () => { st.nadph += 1; st.fdOx += 2; st.busy.fnr = false; draw(); } });
      hp([424, 12], [404, 50], 1, { delay: 0.3 }); st.strFNR += 1;
      quiet(MSG.nadph);
    } },
    { id: 'cyc', gap: 0.25, when: () => !st.nadp && st.fdRed >= 2 && !st.busy.cyc, run: () => {
      st.fdRed -= 2; st.busy.cyc = true;
      [[zFly, Z.Fd, [Z.bf[0] + 8, Z.bf[1] + 12]], [mFly, M.Fd, M.bf]].forEach(([g, a, b], vi) => {
        for (let k = 0; k < 2; k++) {
          const el = token(g, 'e⁻', 'el', a[0], a[1], 7);
          const c = vi === 0 ? [Z.Fd[0] - 40, Y(0.3)] : [300, 30];
          mv.add(el, (t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]], 0.8, { delay: k * 0.25, done: vi === 0 && k === 1 ? () => { st.pqRed += 1; st.fdOx += 2; st.busy.cyc = false; draw(); } : undefined });
        }
      });
      hp([214, 30], [220, 104], 2, { delay: 0.4 }); st.strCyc += 2;
      kick();
      quiet(MSG.cyc);
    } },
    { id: 'atp', gap: 0.2, when: () => st.lumPend >= 4 && !st.busy.atp, run: () => {
      st.lumPend -= 4; st.busy.atp = true;
      hp([452, 250], [452, 70], 4, { dur: 0.7 });
      const a = token(mFly, 'ATP', 'mol', 460, 58, 12);
      mv.add(a, [460, 58], [460, 30], 0.6, { delay: 0.9, fade: true, done: () => { st.atp += 1; st.busy.atp = false; draw(); } });
      quiet(MSG.atp);
    } },
    { id: 'seq', gap: 0.45, when: () => !!st.seq, run: () => {
      const q = st.seq;
      let shot = false;
      if (q.l2 > 0 && can2() && (q.l2 >= q.l1 || !can1())) { if (fire2(false)) { q.l2 -= 1; shot = true; } }
      else if (q.l1 > 0 && can1()) { if (fire1(false)) { q.l1 -= 1; shot = true; } }
      if (q.l1 === 0 && q.l2 === 0 && idle()) { st.seq = null; say(q.kind === 'eight' ? MSG.eightDone : MSG.cyc4Done, true); return; }
      if (!shot && idle()) { q.stuck += 1; if (q.stuck > 4) { st.seq = null; say(MSG.stall, true); } } else q.stuck = 0;
    } },
    { id: 'light', gap: 0.5, when: () => st.light, run: () => {
      if (st.lightNext === 2 ? can2() : can1()) st.lightNext === 2 ? fire2(false) : fire1(false);
      else if (st.lightNext === 2 ? can1() : can2()) st.lightNext === 2 ? fire1(false) : fire2(false);
      st.lightNext = st.lightNext === 2 ? 1 : 2;
    } },
  ]);
  function idle() {
    if (Object.values(st.busy).some(Boolean) || mv.size) return false;
    if (st.p680 !== 'red' || st.qa || st.qb || st.S === 4) return false;
    if (st.pqRed > 0 && st.pcOx >= 2) return false;
    if (st.p700 === 'ox' && st.pcRed > 0) return false;
    if (st.fdRed >= 2 || st.lumPend >= 4) return false;
    return true;
  }

  /* ───── 그리기 ───── */
  function dots(g, P, k, n, dx = 0, dy = 0) { for (let i = 0; i < n; i++) s('circle', { cx: P[k][0] + dx + i * 8 - (n - 1) * 4, cy: P[k][1] + dy, r: 3.6, class: 'zs-e' }, g); }
  function draw() {
    zDots.textContent = ''; mDots.textContent = '';
    if (st.p680 === 'red') { dots(zDots, Z, 'P680', 1); dots(mDots, M, 'P680', 1, 0, -12); }
    if (st.qa) { dots(zDots, Z, 'QA', 1); dots(mDots, M, 'QA', 1); }
    if (st.qb) { dots(zDots, Z, 'QB', st.qb); dots(mDots, M, 'QB', st.qb); }
    if (st.p700 === 'red') { dots(zDots, Z, 'P700', 1); dots(mDots, M, 'P700', 1, 0, -12); }
    dots(zDots, Z, 'Pc', Math.min(4, st.pcRed), 0, 10); dots(mDots, M, 'Pc', Math.min(4, st.pcRed));
    dots(zDots, Z, 'Fd', Math.min(4, st.fdRed), 0, 10); dots(mDots, M, 'Fd', Math.min(4, st.fdRed));
    txt(zCnt.PQ, st.pqRed ? `QH₂ ${st.pqRed}` : ''); txt(mCnt.PQ, st.pqRed ? `QH₂ ${st.pqRed}` : '');
    txt(zCnt.NADPH, st.nadph ? `${st.nadph}` : ''); txt(mCnt.NADPH, st.nadph ? `NADPH ${st.nadph}` : '');
    txt(mCnt.ATP, st.atp ? `ATP ${st.atp}` : ''); txt(mCnt.O2, st.o2 ? `O₂ ${st.o2}` : '');
    txt(sTxt, `S${st.S}`);
    const ox2 = st.p680 !== 'red', ox1 = st.p700 !== 'red';
    txt(p680T, ox2 ? 'P680⁺' : 'P680'); p680T.classList.toggle('t-red', ox2); txt(p680M, ox2 ? 'P680⁺' : 'P680'); p680M.classList.toggle('t-red', ox2);
    txt(p700T, ox1 ? 'P700⁺' : 'P700'); p700T.classList.toggle('t-red', ox1); txt(p700M, ox1 ? 'P700⁺' : 'P700'); p700M.classList.toggle('t-red', ox1);
    beam2.classList.toggle('ready', can2()); beam1.classList.toggle('ready', can1());
    qbT.classList.toggle('t-red', st.diuron);
    set(diuZ, { visibility: st.diuron ? 'visible' : 'hidden' }); set(diuM, { visibility: st.diuron ? 'visible' : 'hidden' });
    set(cycZ, { visibility: st.nadp ? 'hidden' : 'visible' }); set(cycM, { visibility: st.nadp ? 'hidden' : 'visible' });
    // lumen에 쌓인 H⁺
    while (lumG.childNodes.length > Math.min(LUM.length, st.lumPend)) lumG.lastChild.remove();
    while (lumG.childNodes.length < Math.min(LUM.length, st.lumPend)) { const i = lumG.childNodes.length; token(lumG, 'H⁺', 'hp', LUM[i][0], LUM[i][1], 8); }
    tl.set('ph2', st.ph2); tl.set('ph1', st.ph1); tl.set('o2', st.o2); tl.set('nadph', st.nadph); tl.set('atp', st.atp, 'H⁺ 4개당 1');
    tl.set('lum', st.lumW + st.lumBf, `물 ${st.lumW}, bf ${st.lumBf}`);
    const sn = [st.strQB && `QB ${st.strQB}`, st.strBf && `bf ${st.strBf}`, st.strFNR && `FNR ${st.strFNR}`, st.strCyc && `cyclic ${st.strCyc}`].filter(Boolean).join(', ');
    tl.set('str', st.strQB + st.strBf + st.strFNR + st.strCyc, sn);
    txt(ui.meta, `Mn S${st.S} · QA ${st.qa} · QB ${st.qb} · QH₂ ${st.pqRed} · 환원된 Pc ${st.pcRed} · 환원된 Fd ${st.fdRed} · lumen에 남은 H⁺ ${st.lumPend}`);
  }

  lp = loop(root, (dt) => {
    const b = mv.tick(dt), a = sched.tick(dt);
    draw();
    return a || b || !!st.seq || st.light;
  });

  /* 빛 화살표를 누르거나 Enter, Space */
  const onFire = (e) => { const g = e.target.closest('[data-fire]'); if (!g) return; if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); g.dataset.fire === 'PS II' ? fire2(true) : fire1(true); kick(); };
  zs.addEventListener('click', onFire); zs.addEventListener('keydown', onFire);

  const pk = parts([zs, ms], ui.info, {
    H2O: ['물 (전자 공급원)', '2H₂O → O₂ + 4H⁺ + 4e⁻. 전자는 Mn center를 거쳐 P680⁺로 가요.'],
    Mn: ['Mn center (Mn 4개 + Ca²⁺)', '전자를 하나씩 네 번 내주며 S0 → S4가 되고, 물 두 분자에서 O₂를 만들어요. H⁺는 lumen으로 나와요.'],
    P680: ['P680 (PS II special pair, chlorophyll a)', '680 nm 빛을 받아 들뜨면 전자를 pheophytin으로 넘겨요. 전자를 잃은 P680⁺는 아주 강한 산화제라(약 +1 V) 물에서 전자를 빼앗아요.'],
    Ph: ['pheophytin', 'Mg²⁺ 대신 H⁺ 2개를 가진 chlorophyll이에요. P680*의 전자를 받아 QA로 넘겨요(세균의 bacteriopheophytin에 해당).'],
    QA: ['QA (단단히 붙은 plastoquinone)', '전자를 하나씩 받아 QB로 넘겨요. QA가 차 있는 동안 PS II는 닫혀 있어요.'],
    QB: ['QB (움직이는 plastoquinone)', '전자 2개와 stroma의 H⁺ 2개를 받아 QH₂가 되어 떨어져 나가요. diuron과 atrazine이 여기에 붙어요.'],
    PQ: ['plastoquinone pool', 'QH₂가 막 안을 움직여 cytochrome bf로 가요. ubiquinone과 비슷해요.'],
    bf: ['cytochrome bf', 'QH₂의 전자를 plastocyanin에 넘기며 lumen에 H⁺ 2개를 내놓고, Complex III처럼 2개를 더 퍼 넣어요(QH₂ 하나에 4개). 엽록체에서 pump는 이것 하나예요.'],
    Pc: ['plastocyanin (구리 단백질)', 'lumen 쪽에서 전자를 하나씩 PS I로 날라요. Cu²⁺ ⇌ Cu⁺, E°′ +0.37 V. QH₂ 하나에 2개가 필요해요.'],
    P700: ['P700 (PS I special pair)', '700 nm 빛으로 다시 들떠 ferredoxin까지 전자를 올려요. Pc(+0.37 V) → Fd(−0.45 V)는 ΔG°′ +79.1 kJ/mol이지만 photon 하나가 171 kJ/mol을 줘요.'],
    A: ['A0, A1, Fe-S', 'A0(chlorophyll) → A1(quinone) → 4Fe-4S cluster 3개를 거쳐 ferredoxin으로 가요.'],
    Fd: ['ferredoxin (철 단백질)', '전자를 하나씩 받아 stroma 쪽에서 ferredoxin-NADP⁺ reductase로 넘겨요(E°′ −0.45 V). NADP⁺가 없으면 cytochrome bf로 돌아가요(cyclic).'],
    FNR: ['ferredoxin-NADP⁺ reductase', 'FAD를 가진 효소예요. Fd 2개의 전자로 FAD → FADH → FADH₂를 거쳐 NADP⁺ + H⁺ → NADPH를 만들어요(stroma).'],
    NADPH: ['NADPH', 'stroma에 생겨 ATP와 함께 Calvin cycle에서 써요.'],
    PS2: ['photosystem II', 'D1과 D2(세균의 L, M과 비슷)에 P680, pheophytin, QA, QB가 있어요. 물을 쪼개지만 pump는 아니에요.'],
    PS1: ['photosystem I', 'P700에서 ferredoxin까지 전자를 올려 NADPH를 만들어요. proton gradient에는 관여하지 않아요.'],
    CF: ['ATP synthase (CF1-CF0)', 'mitochondria의 것과 거의 같지만 뒤집혀 박혀 있어요. lumen의 H⁺가 stroma로 나오며 stroma에서 ATP를 만들어요(H⁺ 4개당 ATP 1개, 수업).'],
    mem: ['thylakoid membrane', '빛을 다루는 장치가 모두 여기에 있어요. H⁺가 그냥 지나가지 못해 lumen과 stroma의 차이가 유지돼요.'],
    lumen: ['thylakoid lumen', 'H⁺가 쌓이는 곳이에요(pumping in). mitochondria의 intermembrane space에 해당해요.'],
    stroma: ['stroma', 'ATP와 NADPH가 생기고 Calvin cycle이 도는 곳이에요. mitochondria의 matrix에 해당해요.'],
    diuron: ['diuron (제초제)', 'QB 자리에 붙어 QH₂가 생기지 못하게 해요. atrazine도 같은 자리에 붙어요.'],
  });

  draw();
  if (vv.pin) pk.show(vv.pin);
  say(MSG.start, true);
  return {
    destroy() { lp.stop(); zs.removeEventListener('click', onFire); zs.removeEventListener('keydown', onFire); },
    _st: st,
  };
}

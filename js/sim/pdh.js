/* 17.1 pyruvate dehydrogenase complex: lipoamide 팔을 E1 → E2 → E3로 옮기며 pyruvate 하나를 acetyl CoA로
   ① E1(pyruvate dehydrogenase, TPP): 탈카복실화(hydroxyethyl-TPP + CO₂) 뒤 산화해 lipoamide로 → acetyllipoamide
   ② E2(dihydrolipoyl transacetylase): acetyl을 CoA로 → acetyl CoA + dihydrolipoamide
   ③ E3(dihydrolipoyl dehydrogenase, FAD): dihydrolipoamide 재산화 → FADH₂ → NAD⁺ → NADH
   E1의 두 반응은 한 번 누를 때 같이 일어나게 했어요(수업도 E1 한 단계로 묶어요). */
import { s, txt, card, pane, button, toggle, sayer, tally } from './kit.js';

const STEP = [
  ['e1', 'E1(pyruvate dehydrogenase)의 TPP가 pyruvate의 carboxyl을 CO₂로 떼어 hydroxyethyl-TPP가 됐어요. 이것을 산화해 lipoamide 팔에 넘겼어요(acetyllipoamide). 팔을 E2로 옮겨 보세요.'],
  ['e2', 'E2(dihydrolipoyl transacetylase)가 acetyl을 CoA에 옮겨 acetyl CoA가 나왔어요. 팔은 환원된 dihydrolipoamide예요. E3로 옮겨 보세요.'],
  ['e3', 'E3(dihydrolipoyl dehydrogenase)의 FAD가 팔을 다시 산화했어요. FADH₂의 전자가 NAD⁺로 가서 NADH가 됐어요. 팔은 E1으로 돌아갈 준비가 됐어요.'],
];
const NOTES = [
  '효소 셋(E1 pyruvate dehydrogenase component, E2 dihydrolipoyl transacetylase, E3 dihydrolipoyl dehydrogenase)과 보조인자 다섯(TPP, lipoamide, CoA, FAD, NAD⁺)은 수업 카드 그대로예요. 슬라이드의 “Dehydrolipoyl”은 오타예요.',
  '수업의 네 단계 중 ① decarboxylation과 ② oxidation은 둘 다 E1이 해요. 그래서 E1을 한 번 누르면 두 단계가 함께 일어나요. 중간체 순서(함정): hydroxyethyl-TPP → acetyllipoamide → dihydrolipoamide.',
  'E2에 매인 긴 lipoamide 팔이 세 active site를 오가며 중간체를 넘겨요. E2 core를 E1(α2β2)과 E3(αβ)가 둘러싸요.',
  '조절(17.3): acetyl CoA는 E2를, NADH는 E3를 억제하고 ATP도 억제해요. allosteric 조절과 reversible phosphorylation으로 해요. 그림의 ‘인산화’는 교과서의 PDH kinase가 E1을 인산화해 끄는 모습이에요. 슬라이드는 reversible phosphorylation까지만 써요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'pyruvate dehydrogenase complex: lipoamide 팔 옮기기',
    lead: '효소(E1, E2, E3)를 차례로 눌러 lipoamide 팔을 옮기며 pyruvate를 acetyl CoA로 바꿔 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { i: 0, arm: 'e1', co2: 0, acoa: 0, nadh: 0, p: false, wrong: 0 };
  const A = pane(ui.stage, '효소 셋과 가운데 lipoamide 팔', '0 0 600 245', 'pyruvate dehydrogenase complex');
  const v = A.svg;
  const POS = { e1: [130, 150], e2: [300, 70], e3: [470, 150] };
  const NAME = { e1: ['E1', 'pyruvate dehydrogenase', 'TPP', ['pyruvate', 'dehydrogenase']], e2: ['E2', 'dihydrolipoyl transacetylase', 'lipoamide, CoA', ['dihydrolipoyl', 'transacetylase']], e3: ['E3', 'dihydrolipoyl dehydrogenase', 'FAD, NAD⁺', ['dihydrolipoyl', 'dehydrogenase']] };
  const enz = {};
  Object.entries(POS).forEach(([k, [x, y]]) => {
    const g = s('g', { class: 'pd-e', role: 'button', tabindex: 0, 'aria-label': `${NAME[k][0]} ${NAME[k][1]}` }, v);
    s('circle', { cx: x, cy: y, r: 60 }, g);
    s('text', { x, y: y - 22, 'text-anchor': 'middle', class: 't-m t-b' }, g, NAME[k][0]);
    s('text', { x, y: y - 3, 'text-anchor': 'middle', class: 't-s' }, g, NAME[k][3][0]);
    s('text', { x, y: y + 12, 'text-anchor': 'middle', class: 't-s' }, g, NAME[k][3][1]);
    s('text', { x, y: y + 32, 'text-anchor': 'middle', class: 't-s t-mute' }, g, NAME[k][2]);
    g.addEventListener('click', () => pick(k));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(k); } });
    enz[k] = g;
  });
  const hub = [300, 170];
  s('circle', { cx: hub[0], cy: hub[1], r: 8, class: 'pd-hub' }, v);
  const arm = s('path', { d: '', class: 'pd-arm' }, v);
  const knob = s('circle', { cx: 0, cy: 0, r: 7, class: 'pd-knob' }, v);
  const armT = s('text', { x: hub[0], y: hub[1] + 34, 'text-anchor': 'middle', class: 't-s t-b pd-armt' }, v, '');
  const pX = s('text', { x: 130, y: 232, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, '');
  const tl = tally(ui.root, [['co2', 'CO₂'], ['acoa', 'acetyl CoA'], ['nadh', 'NADH'], ['wrong', '순서 틀림']]);
  ui.say.after(tl.el);
  button(ui.ctl, '처음으로', () => { Object.assign(st, { i: 0, arm: 'e1', co2: 0, acoa: 0, nadh: 0, wrong: 0 }); say('pyruvate가 E1에 들어와 있어요.', true); draw(); }, 'btn ghost sm');
  toggle(ui.more, '인산화 (PDH kinase)', false, (x) => { st.p = x; say(x ? 'ATP가 많아 PDH kinase가 E1을 인산화했어요. E1이 꺼져 pyruvate를 받지 못해요.' : 'phosphatase가 인산을 떼어 E1이 다시 일해요.', true); draw(); });
  function pick(k) {
    const want = STEP[st.i % 3];
    if (st.p && k === 'e1' && st.i % 3 === 0) { say('E1이 인산화돼 꺼져 있어요. 더 해 보기에서 인산화를 꺼 주세요.', true); return; }
    if (k !== want[0]) { st.wrong += 1; say(`지금은 ${NAME[want[0]][0]}(${NAME[want[0]][1]}) 차례예요. ${st.i % 3 === 1 ? 'acetyl을 든 팔이 CoA가 있는 E2로 가야 해요.' : st.i % 3 === 2 ? '환원된 팔을 FAD가 있는 E3가 되살려야 해요.' : '먼저 E1이 pyruvate를 처리해요.'}`, true); draw(); return; }
    const j = st.i % 3;
    if (j === 0) st.co2 += 1; else if (j === 1) st.acoa += 1; else st.nadh += 1;
    st.arm = k; st.i += 1;
    say(want[1] + (j === 2 ? ` 한 바퀴: pyruvate + CoA + NAD⁺ → acetyl CoA + CO₂ + NADH.` : ''), true);
    draw();
  }
  function draw() {
    const [x, y] = POS[st.arm];
    const dx = hub[0] - x, dy = hub[1] - y, d = Math.hypot(dx, dy);
    const ex = x + dx / d * 60, ey = y + dy / d * 60;
    arm.setAttribute('d', `M${hub[0]} ${hub[1]}Q${((hub[0] + ex) / 2).toFixed(1)} ${(Math.max(hub[1], ey) + 18).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    knob.setAttribute('cx', ex.toFixed(1)); knob.setAttribute('cy', ey.toFixed(1));
    const j = st.i % 3;
    const load = j === 0 ? 'lipoamide' : j === 1 ? 'acetyllipoamide' : 'dihydrolipoamide';
    knob.setAttribute('class', 'pd-knob ' + ['ox', 'ac', 'red'][j]);
    txt(armT, `팔: ${load}`);
    txt(pX, st.p ? 'E1 인산화(꺼짐)' : '');
    Object.entries(enz).forEach(([k, g]) => { g.classList.toggle('next', k === STEP[st.i % 3][0]); g.classList.toggle('off', st.p && k === 'e1'); });
    tl.set('co2', st.co2); tl.set('acoa', st.acoa); tl.set('nadh', st.nadh); tl.set('wrong', st.wrong);
    txt(ui.meta, `단계 ${j + 1}/3 · 팔: ${load}`);
  }
  draw();
  say('pyruvate가 E1에 들어와 있어요. 첫 효소를 눌러 보세요.', true);
  return { destroy() {}, _st: st, _pick: pick };
}

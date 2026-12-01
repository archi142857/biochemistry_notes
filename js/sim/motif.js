/* 15.4 되풀이되는 모티프: 반응 6유형으로 나누기, 비타민과 coenzyme 짝짓기, 활성 운반체가 나르는 것
   반응 유형과 예는 수업 카드(6번 lyase가 최다 오답), 비타민 짝은 수업 카드 */
import { h, txt, card, seg, button, sayer, tally } from './kit.js';

const DECK = {
  rx: {
    name: '반응 6유형', opts: ['oxidation-reduction', 'ligation', 'isomerization', 'group transfer', 'hydrolytic', 'lyase (작용기 첨가, 제거)'],
    items: [
      ['succinate + FAD → fumarate + FADH₂', 0, '전자를 주고받아요(succinate dehydrogenase).'],
      ['pyruvate + CO₂ + ATP + H₂O → oxaloacetate + ADP + Pᵢ', 1, 'ATP를 분해한 에너지로 C–C 결합을 만들어요(pyruvate carboxylase).'],
      ['citrate → isocitrate', 2, 'OH를 3차에서 2차 위치로 옮겨요(aconitase).'],
      ['glucose + ATP → glucose 6-phosphate + ADP', 3, '인산기를 ATP에서 glucose로 옮겨요(hexokinase).'],
      ['peptide + H₂O → 작은 peptide 2개', 4, '물을 넣어 결합을 끊어요.'],
      ['fructose 1,6-bisphosphate → dihydroxyacetone phosphate + glyceraldehyde 3-phosphate', 5, '물이나 산화 없이 C–C를 끊어요(aldolase). lyase예요.'],
      ['2-phosphoglycerate → phosphoenolpyruvate + H₂O', 5, '물이 빠지며 C=C가 생겨요(enolase). lyase예요.'],
      ['malate + NAD⁺ → oxaloacetate + NADH + H⁺', 0, 'NAD⁺가 전자를 받아요(malate dehydrogenase).'],
      ['glucose 6-phosphate → fructose 6-phosphate', 2, 'aldose를 ketose로 바꾸는 이성질화예요(phosphoglucose isomerase).'],
      ['fumarate + H₂O → malate', 5, '이중결합에 물을 더해요(fumarase). lyase예요.'],
      ['glutamate + NH₄⁺ + ATP → glutamine + ADP + Pᵢ', 1, 'ATP를 써서 결합을 만들어요(glutamine synthetase).'],
      ['glucose 6-phosphate + H₂O → glucose + Pᵢ', 4, '물로 인산 에스터를 끊어요(glucose 6-phosphatase).'],
    ],
  },
  vit: {
    name: '비타민과 coenzyme', opts: ['thiamine pyrophosphate (TPP)', 'FAD, FMN', 'NAD⁺, NADP⁺', 'coenzyme A', 'pyridoxal phosphate (PLP)', 'coenzyme가 아님'],
    items: [
      ['B1 thiamine', 0, 'thiamine → thiamine pyrophosphate(TPP). pyruvate dehydrogenase의 E1이 써요.'],
      ['B2 riboflavin', 1, 'riboflavin → FAD, FMN.'],
      ['B3 niacin', 2, 'niacin → NAD⁺, NADP⁺.'],
      ['B5 pantothenate', 3, 'pantothenate → coenzyme A(acyl 운반체).'],
      ['B6 pyridoxine', 4, 'pyridoxine → pyridoxal phosphate(PLP). transamination에 써요.'],
      ['vitamin C', 5, '수업 카드: A, C, D, E, K는 coenzyme이 아니에요(교과서 표의 noncoenzyme vitamin).'],
      ['vitamin K', 5, '수업 카드: A, C, D, E, K는 coenzyme이 아니에요(교과서 표의 noncoenzyme vitamin).'],
    ],
  },
  car: {
    name: '활성 운반체', opts: ['phosphoryl', '전자 (ATP를 만드는 쪽)', '전자 (생합성)', 'acyl'],
    items: [
      ['ATP', 0, 'ATP는 phosphoryl기를 날라요.'],
      ['NADH', 1, 'NADH의 전자는 주로 respiratory chain으로 가 ATP를 만들어요.'],
      ['FADH₂', 1, 'FADH₂도 전자를 respiratory chain으로 보내요.'],
      ['NADPH', 2, 'NADPH는 환원적 생합성(예: fatty acid 합성)의 전자 공여체예요.'],
      ['acetyl CoA', 3, 'coenzyme A는 thioester로 acyl기를 날라요(가수분해 −31.4 kJ/mol).'],
    ],
  },
};
const ENZ = {
  name: '효소 이름 읽기', opts: ['kinase: ATP와 인산을 주고받음', 'dehydrogenase: 수소(전자) 제거', 'isomerase: 이성질화', 'mutase: 분자 안 위치 이동', 'phosphatase: 인산 제거(가수분해)', '옛 이름이라 외움'],
  items: [
    ['hexokinase', 0, 'glucose에 ATP의 인산을 붙여요. 앞말(hexo)이 기질이에요.'],
    ['phosphofructokinase', 0, 'fructose 6-phosphate에 ATP의 인산을 붙여요.'],
    ['pyruvate kinase', 0, '이름은 거꾸로 방향(pyruvate + ATP)에서 붙었어요. 실제로는 ATP를 만들어도 kinase예요.'],
    ['phosphoglycerate kinase', 0, '1,3-bisphosphoglycerate의 인산을 ADP에 넘겨 ATP를 만들어요. 그래도 kinase예요.'],
    ['glyceraldehyde 3-phosphate dehydrogenase', 1, '알데하이드에서 수소(전자)를 떼어 NAD⁺에 줘요.'],
    ['lactate dehydrogenase', 1, 'pyruvate와 lactate 사이에서 수소(전자)를 주고받아요.'],
    ['phosphoglucose isomerase', 2, 'glucose 6-phosphate(aldose)를 fructose 6-phosphate(ketose)로 바꿔요.'],
    ['triose phosphate isomerase', 2, 'dihydroxyacetone phosphate를 glyceraldehyde 3-phosphate로 바꿔요.'],
    ['phosphoglycerate mutase', 3, '인산을 C3에서 C2로 옮겨요.'],
    ['phosphoglucomutase', 3, 'glucose 1-phosphate의 인산을 C6로 옮겨요.'],
    ['glucose 6-phosphatase', 4, '물로 인산을 떼어 glucose를 만들어요(gluconeogenesis의 우회 효소).'],
    ['fructose 1,6-bisphosphatase', 4, '물로 C1의 인산을 떼어요(우회 효소).'],
    ['aldolase', 5, 'C–C를 끊는 lyase. 옛 이름이라 외워요(수업).'],
    ['enolase', 5, '물을 빼는 lyase. 옛 이름이라 외워요(수업).'],
  ],
};
const NOTES = [
  '반응 6유형과 예, 비타민과 coenzyme 짝, 활성 운반체는 수업 카드 그대로예요. 수업에서 6번(작용기 첨가와 제거, lyase)을 가장 많이 틀린다고 했어요. 예를 반응식까지 써요.',
  '카드는 섞여서 나와요. 틀린 카드는 맨 뒤에 다시 나와요.',
];

export function mount(root, variant) {
  const enz = variant === 'enz';
  if (enz) DECK.enz = ENZ;
  const ui = card(root, {
    title: enz ? '효소 이름 읽기: 이름만 보고 하는 일 맞히기' : '대사의 모티프: 반응 유형과 운반체 나누기',
    lead: enz ? '효소 이름만 보고 하는 일을 골라 보세요.' : '나온 카드가 어디에 속하는지 골라 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { deck: enz ? 'enz' : 'rx', q: [], right: 0, wrong: 0, miss: {} };
  const box = h('div', { class: 'mo-box' }, ui.stage);
  const qEl = h('div', { class: 'mo-q' }, box);
  const opts = h('div', { class: 'mo-opts' }, box);
  const tl = tally(ui.root, [['left', '남은 카드'], ['right', '맞힘'], ['wrong', '틀림'], ['lyase', '많이 틀린 것']]);
  ui.say.after(tl.el);
  if (!enz) seg(ui.ctl, Object.entries(DECK).filter(([k]) => k !== 'enz').map(([k, d]) => [k, d.name]), 'rx', (x) => { st.deck = x; start(); }, '묶음');
  button(ui.ctl, '다시 섞기', () => start(), 'btn ghost sm');
  function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  function start() { const d = DECK[st.deck]; st.q = shuffle(d.items.map((_, i) => i)); st.right = 0; st.wrong = 0; st.miss = {}; say(`${d.name}: 카드 ${d.items.length}장이에요.`, true); draw(); }
  function answer(k) {
    const d = DECK[st.deck], i = st.q[0], it = d.items[i];
    if (k === it[1]) { st.right += 1; st.q.shift(); say(`맞아요: ${d.opts[it[1]]}. ${it[2]}`, true); }
    else { st.wrong += 1; st.miss[d.opts[it[1]]] = (st.miss[d.opts[it[1]]] || 0) + 1; st.q.push(st.q.shift()); say(`${d.opts[it[1]]}예요. ${it[2]}`, true); }
    draw();
  }
  function draw() {
    const d = DECK[st.deck];
    opts.innerHTML = '';
    if (!st.q.length) { txt(qEl, `다 맞혔어요: ${st.right}장 중 처음에 틀린 것 ${st.wrong}번.`); }
    else {
      txt(qEl, d.items[st.q[0]][0]);
      d.opts.forEach((o, k) => { const b = h('button', { class: 'chip mo-o', type: 'button' }, opts, o); b.addEventListener('click', () => answer(k)); });
    }
    const top = Object.entries(st.miss).sort((a, b) => b[1] - a[1])[0];
    tl.set('left', st.q.length); tl.set('right', st.right); tl.set('wrong', st.wrong); tl.set('lyase', top ? `${top[1]}번` : '–', top ? top[0] : '');
    txt(ui.meta, `${d.name} · ${d.items.length}장`);
  }
  start();
  return { destroy() {}, _st: st, _answer: answer, _deck: () => DECK[st.deck] };
}

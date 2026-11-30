/* 20.1d Calvin cycle과 gluconeogenesis를 나란히: 줄을 누르면 두 길에서 그 단계까지 hexose 하나에 드는 것을 셈
   Calvin cycle(hexose 하나): 6 CO₂ + 6 ribulose 1,5-bisphosphate → 12 3-phosphoglycerate → (ATP 12) → (NADPH 12) 12 glyceraldehyde 3-phosphate
     → 10개는 재생(ATP 6) → 6 ribulose 1,5-bisphosphate, 2개 → fructose 1,6-bisphosphate → fructose 6-phosphate (합계 ATP 18, NADPH 12, 슬라이드 8 p.7)
   gluconeogenesis(glucose 하나): 2 pyruvate → (ATP 2, GTP 2) 2 phosphoenolpyruvate → 2 3-phosphoglycerate → (ATP 2) → (NADH 2) → glucose (16장) */
import { s, txt, loop, card, pane, button, toggle, sayer, tally, token, REDUCED } from './kit.js';

const ROWS = [
  { kind: 'diff', c: ['6 CO₂ + 6 ribulose 1,5-bisphosphate', 'rubisco'], g: ['2 pyruvate → 2 phosphoenolpyruvate', 'pyruvate carboxylase, PEP carboxykinase'], cc: {}, gc: { atp: 2, gtp: 2 },
    say: '시작이 달라요. Calvin cycle은 rubisco가 CO₂를 ribulose 1,5-bisphosphate에 붙여 탄소를 새로 고정해요. gluconeogenesis는 noncarbohydrate precursor(lactate, amino acid, glycerol)에서 시작해 pyruvate → oxaloacetate(ATP) → phosphoenolpyruvate(GTP)로 가고, 탄소를 새로 고정하지 않아요.' },
  { kind: 'meet', c: ['12 3-phosphoglycerate', 'C1 × 6 + C5 × 6 = C3 × 12'], g: ['2 3-phosphoglycerate', 'enolase, phosphoglycerate mutase'], cc: {}, gc: {},
    say: '여기서 두 길이 만나요. Calvin cycle은 hexose 하나를 위해 3-phosphoglycerate를 12개나 만들어요. CO₂(C1) 6개가 ribulose 1,5-bisphosphate(C5) 6개에 붙었기 때문이에요. gluconeogenesis는 2개면 돼요.' },
  { kind: 'same', c: ['12 1,3-bisphosphoglycerate', 'phosphoglycerate kinase, ATP 12'], g: ['2 1,3-bisphosphoglycerate', 'phosphoglycerate kinase, ATP 2'], cc: { atp: 12 }, gc: { atp: 2 },
    say: '같은 효소예요. phosphoglycerate kinase가 ATP로 인산화해요. 분자 수가 6배라 Calvin cycle은 ATP 12개, gluconeogenesis는 2개를 써요.' },
  { kind: 'cof', c: ['12 glyceraldehyde 3-phosphate', 'GAPDH, NADPH 12'], g: ['2 glyceraldehyde 3-phosphate', 'GAPDH, NADH 2'], cc: { nadph: 12 }, gc: { nadh: 2 },
    say: '같은 glyceraldehyde 3-phosphate dehydrogenase인데 엽록체 것은 NADPH를 써요(light reaction이 NADPH를 만들어요). gluconeogenesis는 NADH를 써요. 1102 수업: 효소 이름을 대면서 NADH가 아니라 NADPH라고 써요.' },
  { kind: 'same', c: ['2 triose phosphate 남김', '10개는 재생으로 (ATP 6)'], g: ['2 triose phosphate', 'triose phosphate isomerase'], cc: { atp: 6 }, gc: {},
    say: 'Calvin cycle만의 갈림길이에요. glyceraldehyde 3-phosphate 12개 중 10개(C3 × 10 = 30)는 ribulose 1,5-bisphosphate 6개(C5 × 6 = 30)로 되살리고(ATP 6), 2개만 hexose로 가요. 두 길 모두 triose phosphate isomerase가 하나를 dihydroxyacetone phosphate로 바꿔요.' },
  { kind: 'same', c: ['1 fructose 1,6-bisphosphate', 'aldolase'], g: ['1 fructose 1,6-bisphosphate', 'aldolase'], cc: {}, gc: {},
    say: '같아요: aldolase가 glyceraldehyde 3-phosphate와 dihydroxyacetone phosphate(C3 둘)를 붙여 C6를 만들어요.' },
  { kind: 'same', c: ['1 fructose 6-phosphate', 'fructose 1,6-bisphosphatase'], g: ['1 fructose 6-phosphate', 'fructose 1,6-bisphosphatase'], cc: {}, gc: {},
    say: '같아요: fructose 1,6-bisphosphatase가 phosphate를 떼어요. 엽록체의 이 효소는 빛이 있을 때 켜져요.' },
  { kind: 'diff', c: ['hexose monophosphate pool', '→ sucrose(cytoplasm), starch(stroma)'], g: ['1 glucose', 'glucose 6-phosphatase (간 → 혈액)'], cc: {}, gc: {},
    say: '끝이 달라요. Calvin cycle은 hexose monophosphate pool(fructose 6-phosphate ⇌ glucose 6-phosphate ⇌ glucose 1-phosphate)에서 sucrose와 starch를 만들고, 간의 gluconeogenesis는 glucose 6-phosphatase로 glucose를 혈액에 내보내요.' },
];
const NOTES = [
  '비교 항목은 1111 수업 그대로예요: NADPH, 시작물질, rubisco. 작년 기말 7번이 ‘Gluconeogenesis vs. calvin cycle 비교’였어요.',
  'hexose 하나의 비용: Calvin cycle은 CO₂ 6, ATP 18(phosphoglycerate kinase 12, 재생의 phosphoribulose kinase 6), NADPH 12(슬라이드 8 p.7). gluconeogenesis는 pyruvate 2에서 glucose 하나에 ATP 4, GTP 2, NADH 2(16장).',
  'Calvin cycle에 gluconeogenesis가 들어 있는 것이 아니라, 3-phosphoglycerate 위쪽 길이 비슷할 뿐이에요(20.1d 함정).',
  '장소: Calvin cycle은 chloroplast stroma, gluconeogenesis는 대부분 cytoplasm(pyruvate carboxylase는 mitochondria)이에요.',
];
const KEYS = { c: [['atp', 'ATP'], ['nadph', 'NADPH']], g: [['atp', 'ATP'], ['gtp', 'GTP'], ['nadh', 'NADH']] };

export function mount(root) {
  const ui = card(root, {
    title: 'Calvin cycle과 gluconeogenesis 나란히 보기',
    lead: '줄을 누르면 두 길이 그 단계까지 함께 흘러가고, hexose 하나를 만드는 데 거기까지 드는 것을 세요. 위로 누르면 되돌아가요. 노란 띠는 같은 효소가 일하는 단계예요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { pick: null, diff: false, pos: -1, to: -1 };

  const A = pane(ui.stage, '왼쪽은 chloroplast stroma, 오른쪽은 cytoplasm', '0 0 694 412', 'Calvin cycle과 gluconeogenesis');
  const v = A.svg;
  const CX = { c: 215, g: 525 }, W = 270;
  const Y = (i) => 84 + i * 44;
  s('text', { x: CX.c, y: 20, 'text-anchor': 'middle', class: 't-m t-b' }, v, 'Calvin cycle');
  s('text', { x: CX.g, y: 20, 'text-anchor': 'middle', class: 't-m t-b' }, v, 'gluconeogenesis');
  const costT = { c: s('text', { x: CX.c, y: 40, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, ''), g: s('text', { x: CX.g, y: 40, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, '') };
  const band = s('rect', { x: CX.c - W / 2 - 8, y: Y(2) - 22, width: CX.g - CX.c + W + 16, height: Y(6) - Y(2) + 44, rx: 12, class: 'gc-band' }, v);
  ['c', 'g'].forEach((k) => s('path', { d: `M${CX[k]} 50V${Y(ROWS.length - 1)}`, class: 'gc-ar' }, v));
  const rows = ROWS.map((r, i) => {
    const g = s('g', { class: 'gc-row ' + r.kind, tabindex: 0, role: 'button', 'aria-label': `${r.c[0]}, ${r.g[0]}까지 흘리기` }, v);
    s('rect', { x: CX.c - W / 2 - 6, y: Y(i) - 20, width: CX.g - CX.c + W + 12, height: 40, rx: 10, class: 'gc-hit' }, g);
    [['c', r.c], ['g', r.g]].forEach(([k, [name, enz]]) => {
      s('rect', { x: CX[k] - W / 2, y: Y(i) - 16, width: W, height: 32, rx: 12, class: 'gc-box' }, g);
      s('text', { x: CX[k], y: Y(i) - 2, 'text-anchor': 'middle', class: 't-s t-b' }, g, name);
      s('text', { x: CX[k], y: Y(i) + 11, 'text-anchor': 'middle', class: 't-s ' + (r.kind === 'cof' ? 't-red t-b' : 't-mute') }, g, enz);
    });
    g.addEventListener('click', () => pick(i));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); } });
    return g;
  });
  /* Calvin cycle의 재생 고리: triose phosphate 10개 → ribulose 1,5-bisphosphate 6개 */
  const loopG = s('g', { class: 'gc-loop' }, v);
  const LX = CX.c - W / 2;
  s('path', { d: `M${LX} ${Y(4)}H${LX - 34}V${Y(0)}H${LX - 4}`, class: 'gc-lp' }, loopG);
  s('path', { d: `M${LX - 12} ${Y(0) - 6}L${LX - 3} ${Y(0)}L${LX - 12} ${Y(0) + 6}`, class: 'gc-lp' }, loopG);
  s('text', { x: LX - 44, y: (Y(0) + Y(4)) / 2, 'text-anchor': 'middle', class: 't-s t-b', transform: `rotate(-90 ${LX - 44} ${(Y(0) + Y(4)) / 2})` }, loopG, '재생: C3 × 10 → C5 × 6, ATP 6');
  const tok = { c: token(v, 'C', 'gc-tok c', CX.c + W / 2 + 13, Y(-1)), g: token(v, 'G', 'gc-tok g', CX.g + W / 2 + 13, Y(-1)) };
  tok.c.style.display = 'none'; tok.g.style.display = 'none';

  const tl = tally(ui.root, [['co2', 'Calvin cycle CO₂'], ['catp', 'Calvin cycle ATP'], ['cnadph', 'Calvin cycle NADPH'], ['gatp', 'gluconeogenesis ATP + GTP'], ['gnadh', 'gluconeogenesis NADH']]);
  ui.say.after(tl.el);
  button(ui.ctl, '처음부터 끝까지 흘리기', () => { st.pos = -1; st.to = ROWS.length - 1; st.pick = null; say('두 길을 처음부터 끝까지 흘려요. 비용이 어디서 붙는지 보세요.', true); draw(); kick(); }, 'btn sm');
  button(ui.ctl, '처음으로', () => { st.pos = -1; st.to = -1; st.pick = null; say('처음으로 되돌렸어요.', true); draw(); }, 'btn ghost sm');
  toggle(ui.ctl, '다른 것만', false, (x) => { st.diff = x; if (x) say('같은 효소 단계를 흐리게 했어요. 다른 것은 시작(rubisco와 CO₂ vs precursor), GAPDH의 NADPH와 NADH, Calvin cycle의 재생, 끝(sucrose와 starch vs glucose)이에요.', true); draw(); });

  /* 줄 0..i까지의 비용 */
  function cost(k, i) {
    const o = { atp: 0, nadph: 0, gtp: 0, nadh: 0 };
    for (let j = 0; j <= i && j < ROWS.length; j++) Object.entries(ROWS[j][k + 'c']).forEach(([x, n]) => { o[x] += n; });
    return o;
  }
  function pick(i) { st.pick = i; st.to = i; say(ROWS[i].say, true); draw(); kick(); }
  function draw() {
    const at = Math.round(st.pos);
    rows.forEach((g, i) => { g.classList.toggle('on', st.pick === i); g.classList.toggle('dim', st.diff && ROWS[i].kind === 'same' && i !== 4); g.classList.toggle('past', i <= at); });
    band.classList.toggle('dim', st.diff);
    loopG.classList.toggle('on', at >= 4);
    const c = cost('c', at), g = cost('g', at);
    txt(costT.c, KEYS.c.map(([x, n]) => `${n} ${c[x]}`).join(', '));
    txt(costT.g, KEYS.g.map(([x, n]) => `${n} ${g[x]}`).join(', '));
    ['c', 'g'].forEach((k) => { tok[k].style.display = st.pos < -0.5 && st.to < 0 ? 'none' : ''; tok[k].setAttribute('transform', `translate(${(CX[k] + W / 2 + 13).toFixed(1)} ${Y(Math.max(-0.6, st.pos)).toFixed(1)})`); });
    const end = at >= ROWS.length - 1;
    tl.set('co2', at >= 0 ? 6 : 0, end ? 'hexose 하나에 6' : ''); tl.set('catp', c.atp, end ? '12 + 재생 6' : ''); tl.set('cnadph', c.nadph, end ? 'hexose 하나에 12' : '');
    tl.set('gatp', `${g.atp} + ${g.gtp}`, end ? 'pyruvate 2개에서' : ''); tl.set('gnadh', g.nadh, end ? 'glucose 하나에 2' : '');
    txt(ui.meta, at < 0 ? '줄을 눌러 그 단계까지 흘려 보세요' : `${at + 1}/${ROWS.length} 단계 · ${ROWS[at].c[0]} ↔ ${ROWS[at].g[0]}`);
  }
  lp = loop(root, (dt) => {
    if (Math.abs(st.to - st.pos) < 1e-3) { st.pos = st.to; draw(); return false; }
    const sp = REDUCED ? 100 : 3.2;
    st.pos += Math.sign(st.to - st.pos) * Math.min(Math.abs(st.to - st.pos), sp * dt);
    draw();
    return true;
  });
  draw();
  say('빨간 글씨 줄(glyceraldehyde 3-phosphate dehydrogenase)이나 아무 줄이나 눌러 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _cost: cost };
}

/* 16.3 gluconeogenesis: pyruvate에서 glucose까지 효소를 골라 올라가기. 비가역 세 단계는 거꾸로 못 가고 우회 효소 넷
   비용(glucose 하나): pyruvate carboxylase ATP 2, phosphoenolpyruvate carboxykinase GTP 2, phosphoglycerate kinase ATP 2, glyceraldehyde 3-phosphate dehydrogenase NADH 2
   ΔG°′: glycolysis −84, 단순 역반응 +84, gluconeogenesis −48 (수업) */
import { s, h, txt, card, pane, button, sayer, tally } from './kit.js';

const UP = [
  ['pyruvate', 'oxaloacetate', 'pyruvate carboxylase', { atp: 2 }, 'pyruvate carboxylase(mitochondria)가 CO₂와 ATP로 pyruvate를 oxaloacetate로 만들었어요(×2). acetyl CoA가 켜요.', 'pyruvate kinase'],
  ['oxaloacetate', 'phosphoenolpyruvate', 'phosphoenolpyruvate carboxykinase', { gtp: 2 }, 'phosphoenolpyruvate carboxykinase가 GTP로 인산을 붙이며 CO₂를 떼어 phosphoenolpyruvate가 됐어요(×2).'],
  ['phosphoenolpyruvate', '2-phosphoglycerate', 'enolase', {}, 'enolase는 가역이라 물을 더하는 쪽으로도 일해요.'],
  ['2-phosphoglycerate', '3-phosphoglycerate', 'phosphoglycerate mutase', {}, 'phosphoglycerate mutase가 인산을 C2에서 C3로 옮겼어요.'],
  ['3-phosphoglycerate', '1,3-bisphosphoglycerate', 'phosphoglycerate kinase', { atp: 2 }, 'phosphoglycerate kinase가 거꾸로 ATP를 써서 1,3-bisphosphoglycerate를 만들었어요(×2).'],
  ['1,3-bisphosphoglycerate', 'glyceraldehyde 3-phosphate', 'glyceraldehyde 3-phosphate dehydrogenase', { nadh: 2 }, 'glyceraldehyde 3-phosphate dehydrogenase가 거꾸로 NADH로 환원했어요(×2).'],
  ['glyceraldehyde 3-phosphate × 2', 'glyceraldehyde 3-phosphate + dihydroxyacetone phosphate', 'triose phosphate isomerase', {}, 'triose phosphate isomerase가 하나를 dihydroxyacetone phosphate로 바꿨어요.'],
  ['glyceraldehyde 3-phosphate + dihydroxyacetone phosphate', 'fructose 1,6-bisphosphate', 'aldolase', {}, 'aldolase가 C3 둘을 붙여 fructose 1,6-bisphosphate를 만들었어요.'],
  ['fructose 1,6-bisphosphate', 'fructose 6-phosphate', 'fructose 1,6-bisphosphatase', {}, 'fructose 1,6-bisphosphatase가 물로 C1의 인산을 뗐어요(Pᵢ). 조절점이에요.', 'phosphofructokinase'],
  ['fructose 6-phosphate', 'glucose 6-phosphate', 'phosphoglucose isomerase', {}, 'phosphoglucose isomerase는 가역이에요.'],
  ['glucose 6-phosphate', 'glucose', 'glucose 6-phosphatase', {}, 'glucose 6-phosphatase(간의 ER)가 물로 인산을 떼어 glucose가 혈액으로 나가요.', 'hexokinase'],
];
const POOL = ['pyruvate kinase', 'phosphofructokinase', 'hexokinase', 'pyruvate carboxylase', 'phosphoenolpyruvate carboxykinase', 'fructose 1,6-bisphosphatase', 'glucose 6-phosphatase', 'enolase', 'phosphoglycerate mutase', 'phosphoglycerate kinase', 'glyceraldehyde 3-phosphate dehydrogenase', 'triose phosphate isomerase', 'aldolase', 'phosphoglucose isomerase'];
const NOTES = [
  '우회 효소 넷과 비용은 수업 카드 그대로예요: 2 pyruvate + 4 ATP + 2 GTP + 2 NADH + 6 H₂O → glucose. ΔG°′은 glycolysis −84, 단순 역반응 +84(불가), gluconeogenesis −48 kJ/mol이에요.',
  '함정: 우회 효소에 kinase나 dehydrogenase를 쓰면 틀려요. 슬라이드의 “phosphoenolpyruvate carboxylase”는 오타예요. phosphoenolpyruvate carboxykinase로 써요. 수업: “역반응이 아니다”를 답의 첫 줄에.',
  '교과서: pyruvate carboxylase는 mitochondria에 있어요. 그래서 oxaloacetate는 malate로 바뀌어 세포질로 나와요. glucose 6-phosphatase는 간과 신장의 ER에 있어요. 그림은 이 이동을 줄였어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'gluconeogenesis: pyruvate에서 glucose까지 올라가기',
    lead: '다음 단계를 맡을 효소를 골라 pyruvate에서 glucose까지 올라가 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { i: 0, atp: 0, gtp: 0, nadh: 0, wrong: 0, blocked: 0 };
  const A = pane(ui.stage, '아래에서 위로 (glucose가 맨 위)', '0 0 440 420', 'gluconeogenesis 사다리');
  const v = A.svg;
  const rowsG = s('g', {}, v);
  const pal = h('div', { class: 'gl-pal' }, ui.stage);
  const tl = tally(ui.root, [['atp', 'ATP'], ['gtp', 'GTP'], ['nadh', 'NADH'], ['g', 'ΔG°′']]);
  ui.say.after(tl.el);
  button(ui.ctl, '처음으로', () => { Object.assign(st, { i: 0, atp: 0, gtp: 0, nadh: 0, wrong: 0, blocked: 0 }); say('pyruvate 2분자에서 다시 시작해요.', true); draw(); }, 'btn ghost sm');
  POOL.slice().sort(() => Math.random() - 0.5).forEach((e) => { const b = h('button', { class: 'chip gl-e', type: 'button' }, pal, e); b.addEventListener('click', () => pick(e)); });
  function pick(e) {
    if (st.i >= UP.length) { say('glucose까지 왔어요. 처음으로 되돌려 다시 해 보세요.', true); return; }
    const u = UP[st.i];
    if (e === u[2]) {
      Object.entries(u[3]).forEach(([k, n]) => { st[k] += n; });
      st.i += 1;
      say(u[4] + (st.i === UP.length ? ' glucose 하나에 ATP 4, GTP 2, NADH 2를 썼어요. 역반응(+84)이 아니라 −48 kJ/mol로 진행해요.' : ''), true);
    } else if (e === u[5]) {
      st.wrong += 1; st.blocked += 1;
      say(`${e}는 glycolysis에서 비가역 단계예요(ΔG가 크게 음수). 거꾸로 가지 못해요. 이 자리는 우회 효소가 맡아요.`, true);
    } else {
      st.wrong += 1;
      const j = UP.findIndex((x) => x[2] === e);
      say(j >= 0 ? `${e}는 ${UP[j][0]} → ${UP[j][1]} 단계예요. 지금은 ${u[0]}에서 올라가야 해요.` : `${e}는 glycolysis 방향의 효소예요. gluconeogenesis에서는 쓰지 않아요.`, true);
    }
    draw();
  }
  function draw() {
    rowsG.textContent = '';
    const names = [UP[0][0], ...UP.map((u) => u[1])];
    names.forEach((n, j) => {
      const y = 400 - j * 34, done = j <= st.i, cur = j === st.i;
      const g = s('g', { class: 'bp-r' + (done ? ' done' : '') + (cur ? ' cur' : '') }, rowsG);
      s('rect', { x: 20, y: y - 13, width: 400, height: 26, rx: 10 }, g);
      s('text', { x: 32, y: y + 4.5, class: 't-s t-b' }, g, n.length > 52 ? n.replace('glyceraldehyde 3-phosphate', 'G3P') : n);
      if (j > 0 && j <= st.i) s('text', { x: 408, y: y + 4.5, 'text-anchor': 'end', class: 't-s t-mute' }, g, UP[j - 1][2].replace('glyceraldehyde 3-phosphate dehydrogenase', 'GAPDH').replace('phosphoenolpyruvate carboxykinase', 'PEP carboxykinase'));
    });
    const g0 = st.i === UP.length ? '−48' : '–';
    tl.set('atp', st.atp, '끝나면 4'); tl.set('gtp', st.gtp, '끝나면 2'); tl.set('nadh', st.nadh, '끝나면 2'); tl.set('g', g0, '역반응이면 +84'); tl.set('wrong', st.blocked, '비가역 단계에서');
    txt(ui.meta, `${st.i}/11 · 지금: ${st.i < UP.length ? UP[st.i][0] : 'glucose'}`);
  }
  draw();
  say('pyruvate 2분자에서 시작해요. 첫 단계는 어느 효소일까요?', true);
  return { destroy() {}, _st: st, _pick: pick };
}

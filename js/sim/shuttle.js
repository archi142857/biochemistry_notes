/* 18.5 셔틀: 세포질 NADH의 전자를 matrix로 들여보내기, ATP-ADP translocase
   glycerol 3-phosphate shuttle: NADH + DHAP → NAD⁺ + G3P(세포질) / G3P + E-FAD → DHAP + E-FADH₂(안쪽 막) / E-FADH₂ + Q → QH₂ → Complex III (1.5 ATP)
   malate–aspartate shuttle: OAA + NADH → malate / malate–α-KG 교환 / malate + NAD⁺ → OAA + NADH(matrix, 2.5 ATP)
     / OAA + glutamate → aspartate + α-KG / glutamate–aspartate 교환 / aspartate + α-KG → OAA + glutamate(세포질)
   translocase: ATP⁴⁻(matrix) ↔ ADP³⁻(세포질), atractyloside와 bongkrekic acid가 막음 */
import { s, h, txt, loop, card, pane, seg, toggle, button, sayer, tally } from './kit.js';

const SH = {
  g3p: {
    name: 'glycerol 3-phosphate shuttle', atp: 1.5,
    init: { cyto: ['NADH', 'DHAP'], mem: ['E-FAD', 'Q'], mat: [] },
    steps: [
      { id: 'cg', label: 'glycerol 3-phosphate dehydrogenase (세포질)', at: [150, 92], in: { cyto: ['NADH', 'DHAP'] }, out: { cyto: ['NAD⁺', 'G3P'] }, say: '세포질의 glycerol 3-phosphate dehydrogenase가 NADH의 전자로 dihydroxyacetone phosphate를 glycerol 3-phosphate로 환원했어요.' },
      { id: 'mg', label: 'glycerol 3-phosphate dehydrogenase (막, FAD)', at: [330, 168], in: { cyto: ['G3P'], mem: ['E-FAD'] }, out: { cyto: ['DHAP'], mem: ['E-FADH₂'] }, say: '안쪽 막 바깥 면의 glycerol 3-phosphate dehydrogenase(FAD)가 glycerol 3-phosphate를 다시 dihydroxyacetone phosphate로 산화하며 전자를 FAD에 받았어요. 물질은 들어가지 않고 전자만 들어가요.' },
      { id: 'q', label: 'Q로 전자 넘기기', at: [500, 168], in: { mem: ['E-FADH₂', 'Q'] }, out: { mem: ['E-FAD', 'QH₂'] }, done: true, say: 'E-FADH₂가 Q를 QH₂로 환원했어요. 전자는 Complex I을 건너뛰고 Q → Complex III → IV로 가서 H⁺ 6개, ATP 1.5개예요.' },
    ],
  },
  mas: {
    name: 'malate–aspartate shuttle', atp: 2.5,
    init: { cyto: ['NADH', 'OAA', 'glutamate'], mem: [], mat: ['NAD⁺', 'α-KG', 'glutamate'] },
    steps: [
      { id: 'cm', label: 'malate dehydrogenase (세포질)', at: [120, 92], in: { cyto: ['NADH', 'OAA'] }, out: { cyto: ['NAD⁺', 'malate'] }, say: '세포질의 malate dehydrogenase가 NADH의 전자로 oxaloacetate를 malate로 환원했어요.' },
      { id: 'mk', label: 'malate–α-KG 수송체', at: [250, 160], in: { cyto: ['malate'], mat: ['α-KG'] }, out: { cyto: ['α-KG'], mat: ['malate'] }, say: 'malate–α-ketoglutarate 수송체가 malate를 matrix로, α-ketoglutarate를 세포질로 맞바꿨어요.' },
      { id: 'mm', label: 'malate dehydrogenase (matrix)', at: [200, 250], in: { mat: ['malate', 'NAD⁺'] }, out: { mat: ['OAA', 'NADH'] }, atp: true, say: 'matrix의 malate dehydrogenase가 malate를 oxaloacetate로 산화하며 NAD⁺를 NADH로 환원했어요. 이 NADH는 Complex I부터 들어가 ATP 2.5개예요.' },
      { id: 'ma', label: 'aspartate aminotransferase (matrix)', at: [440, 250], in: { mat: ['OAA', 'glutamate'] }, out: { mat: ['aspartate', 'α-KG'] }, say: 'oxaloacetate는 막을 건너지 못해요. matrix의 aminotransferase가 glutamate의 아미노기를 받아 aspartate로 바꿨어요(glutamate는 α-ketoglutarate가 됨).' },
      { id: 'ga', label: 'glutamate–aspartate 수송체', at: [430, 160], in: { mat: ['aspartate'], cyto: ['glutamate'] }, out: { mat: ['glutamate'], cyto: ['aspartate'] }, say: 'glutamate–aspartate 수송체가 aspartate를 세포질로, glutamate를 matrix로 맞바꿨어요.' },
      { id: 'ca', label: 'aspartate aminotransferase (세포질)', at: [430, 76], in: { cyto: ['aspartate', 'α-KG'] }, out: { cyto: ['OAA', 'glutamate'] }, done: true, say: '세포질의 aminotransferase가 aspartate를 다시 oxaloacetate로 바꿨어요. 한 바퀴: 세포질 NADH 하나의 전자가 matrix의 NAD⁺로 들어갔고, 나머지는 처음과 같아요.' },
    ],
  },
};
const NOTES = [
  '두 셔틀과 translocase는 슬라이드 Part II p.8–10 그대로예요. glycerol 3-phosphate shuttle은 근육과 뇌, malate–aspartate shuttle은 심장과 간에서 많이 써요. 셔틀 문제의 답에는 ATP 수(1.5, 2.5)까지 써요.',
  '모양을 쉽게 하려고 intermembrane space는 세포질과 같은 칸으로 그렸어요(바깥 막은 작은 분자가 잘 통과). mitochondria의 glycerol 3-phosphate dehydrogenase는 안쪽 막의 바깥 면에 있어 glycerol 3-phosphate가 matrix로 들어가지 않아요.',
  'ATP-ADP translocase는 ATP⁴⁻(matrix)와 ADP³⁻(세포질)를 맞바꿔요. 전하가 하나 차이 나서 막전위 에너지를 써요(그래서 ATP 하나에 H⁺ 1개분 비용, 18.6a). atractyloside와 bongkrekic acid가 막아요.',
];

export function mount(root) {
  const ui = card(root, {
    title: '셔틀: 세포질 NADH의 전자를 matrix로',
    lead: '안쪽 막은 NADH를 통과시키지 않아요. 효소와 수송체를 알맞은 순서로 눌러 전자를 들여보내 보세요. 두 셔틀의 ATP 수를 비교하고, translocase를 막으면 ATP가 세포질로 나가지 못하는 것도 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { sh: 'g3p', c: null, rounds: { g3p: 0, mas: 0 }, matAtp: 0, cytAtp: 0, blk: false, acc: 0 };
  const reset = () => { const d = SH[st.sh].init; st.c = { cyto: d.cyto.slice(), mem: d.mem.slice(), mat: d.mat.slice() }; st.next = 0; st.done = {}; };
  reset();

  const A = pane(ui.stage, '위: 세포질, 가운데: 안쪽 막, 아래: matrix', '0 0 640 330', '셔틀');
  const v = A.svg;
  s('rect', { x: 0, y: 128, width: 640, height: 64, class: 'ch-mem' }, v);
  s('path', { d: 'M0 132H640M0 188H640', class: 'ch-lip' }, v);
  s('text', { x: 12, y: 20, class: 't-s t-b t-mute' }, v, '세포질'); s('text', { x: 12, y: 322, class: 't-s t-b t-mute' }, v, 'matrix');
  const molG = { cyto: s('g', {}, v), mem: s('g', {}, v), mat: s('g', {}, v) };
  const stepG = s('g', {}, v);
  /* translocase */
  const trG = s('g', { class: 'sh-tr' }, v); s('rect', { x: 584, y: 136, width: 40, height: 48, rx: 10 }, trG); s('text', { x: 604, y: 120, 'text-anchor': 'middle', class: 't-s t-b' }, trG, 'translocase');
  const trX = s('path', { d: 'M592 148L616 172M616 148L592 172', class: 'ch-xx' }, v); trX.style.display = 'none';
  const atpIn = s('text', { x: 604, y: 236, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, ''), atpOut = s('text', { x: 604, y: 100, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, '');

  const tl = tally(ui.root, [['g', 'glycerol 3-phosphate shuttle'], ['m', 'malate–aspartate shuttle'], ['matatp', 'matrix ATP'], ['cytatp', '세포질로 나간 ATP']]);
  ui.say.after(tl.el);
  seg(ui.ctl, [['g3p', 'glycerol 3-phosphate shuttle (근육, 뇌)'], ['mas', 'malate–aspartate shuttle (간, 심장)']], 'g3p', (x) => { st.sh = x; reset(); say(`${SH[x].name}: 첫 단계부터 눌러 보세요.`, true); draw(); }, '셔틀');
  toggle(ui.ctl, 'atractyloside', false, (x) => { st.blk = x; trX.style.display = x ? '' : 'none'; say(x ? 'atractyloside가 ATP-ADP translocase를 막았어요. matrix에서 만든 ATP가 세포질로 나가지 못하고, ADP도 들어오지 못해요.' : 'atractyloside를 뺐어요. ATP⁴⁻가 나가고 ADP³⁻가 들어와요.', true); draw(); kick(); });
  button(ui.ctl, '처음으로', () => { reset(); say('이 셔틀을 처음 상태로 되돌렸어요.', true); draw(); }, 'btn ghost sm');

  function has(list, need) { const l = list.slice(); return need.every((m) => { const i = l.indexOf(m); if (i < 0) return false; l.splice(i, 1); return true; }); }
  function fire(k) {
    const sh = SH[st.sh], stp = sh.steps[k];
    const ok = Object.entries(stp.in).every(([c, need]) => has(st.c[c], need));
    if (!ok) {
      const miss = Object.entries(stp.in).map(([c, need]) => need.filter((m) => !st.c[c].includes(m)).map((m) => `${m}(${c === 'cyto' ? '세포질' : c === 'mat' ? 'matrix' : '막'})`)).flat();
      say(`${stp.label}: 아직 재료가 없어요. 필요한 것: ${miss.join(', ')}.${k !== st.next ? ` 지금 할 수 있는 것은 ${sh.steps[st.next].label}이에요.` : ''}`, true);
      return;
    }
    Object.entries(stp.in).forEach(([c, need]) => need.forEach((m) => { st.c[c].splice(st.c[c].indexOf(m), 1); }));
    Object.entries(stp.out).forEach(([c, add]) => add.forEach((m) => st.c[c].push(m)));
    let extra = '';
    if (stp.atp || (stp.done && st.sh === 'g3p')) { st.matAtp += sh.atp; extra = ` matrix에 ATP ${sh.atp}개.`; }
    if (stp.done) { st.rounds[st.sh] += 1; setTimeout(() => { reset(); draw(); }, 1400); }
    st.next = Math.min(sh.steps.length - 1, k + 1); st.done[stp.id] = true;
    say(stp.say + extra, true);
    draw(); kick();
  }
  function pill(g, x, y, m) {
    const w = Math.max(40, m.length * 7 + 14);
    const p = s('g', { class: 'sh-m ' + (/NADH|FADH₂|QH₂/.test(m) ? 'red' : '') }, g);
    s('rect', { x: x - w / 2, y: y - 11, width: w, height: 22, rx: 11 }, p); s('text', { x, y: y + 4, 'text-anchor': 'middle', class: 't-s t-b' }, p, m);
    return w;
  }
  function draw() {
    const sh = SH[st.sh];
    Object.values(molG).forEach((g) => { g.textContent = ''; });
    [['cyto', 40], ['mem', 160], ['mat', 290]].forEach(([c, y]) => { let x = c === 'mem' ? 70 : 60; st.c[c].forEach((m) => { const w = Math.max(40, m.length * 7 + 14); pill(molG[c], x + w / 2, c === 'cyto' ? 40 : c === 'mat' ? 292 : 160, m); x += w + 8; }); });
    stepG.textContent = '';
    sh.steps.forEach((stp, i) => {
      const g = s('g', { class: 'sh-st' + (st.done && st.done[stp.id] ? ' did' : ''), role: 'button', tabindex: 0, 'aria-label': stp.label }, stepG);
      const ko = (stp.label.match(/[가-힣]/g) || []).length;
      const w = Math.min(300, ko * 11.5 + (stp.label.length - ko) * 6.3 + 22);
      s('rect', { x: stp.at[0] - w / 2, y: stp.at[1] - 13, width: w, height: 26, rx: 8 }, g);
      s('text', { x: stp.at[0], y: stp.at[1] + 4, 'text-anchor': 'middle', class: 't-s t-b' }, g, stp.label);
      g.addEventListener('click', () => fire(i));
      g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fire(i); } });
    });
    txt(atpIn, st.matAtp > 0.01 ? `ATP ${st.matAtp.toFixed(1)}` : '');
    txt(atpOut, st.cytAtp > 0.01 ? `ATP ${st.cytAtp.toFixed(1)}` : '');
    tl.set('g', st.rounds.g3p, '한 번에 ATP 1.5'); tl.set('m', st.rounds.mas, '한 번에 ATP 2.5'); tl.set('matatp', st.matAtp.toFixed(1)); tl.set('cytatp', st.cytAtp.toFixed(1), st.blk ? 'translocase 막힘' : 'ATP⁴⁻ ↔ ADP³⁻');
    txt(ui.meta, `${sh.name} · 세포질 ${st.c.cyto.join(', ')} · matrix ${st.c.mat.join(', ') || '없음'}`);
  }
  lp = loop(root, (dt) => {
    if (st.blk || st.matAtp < 0.01) return false;
    const m = Math.min(st.matAtp, dt * 1.2); st.matAtp -= m; st.cytAtp += m;
    draw();
    return true;
  });
  draw();
  say('어느 효소가 먼저 일할지 생각하며 눌러 보세요. 순서가 틀리면 모자라는 것이 나와요.', true);
  return { destroy() { lp.stop(); }, _st: st, _fire: fire };
}

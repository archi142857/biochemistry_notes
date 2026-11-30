/* 19.1, 19.5b mitochondria와 chloroplast를 나란히: 막과 공간을 누르면 짝이 같이 칠해지고, H⁺가 어디로 펌핑되고 ATP가 어디서 생기는지 움직여 보기
   variant 'flow'(19.5b)는 H⁺ 흐름을 켠 채로 시작한다. 슬라이드 6 p.3, 7 p.3, 수업 1026, 1028 */
import { s, h, set, txt, loop, card, pane, button, toggle, parts, sayer, movers, token } from './kit.js';

/* 층: [키, 이름, y0, y1, 종류] */
const MITO = [
  ['cyto', 'cytoplasm', 150, 178, 'sp'], ['mOut', 'outer membrane', 178, 188, 'mem'], ['mIms', 'intermembrane space', 188, 232, 'sp'],
  ['mIn', 'inner membrane', 232, 276, 'mem'], ['mMat', 'matrix', 276, 372, 'sp'],
];
const CHL = [
  ['cyto2', 'cytoplasm', 150, 170, 'sp'], ['cOut', 'outer membrane', 170, 178, 'mem'], ['cIms', 'intermembrane space', 178, 196, 'sp'], ['cIn', 'inner membrane', 196, 204, 'mem'],
  ['cStr', 'stroma', 204, 266, 'sp'], ['cThy', 'thylakoid membrane', 266, 306, 'mem'], ['cLum', 'thylakoid lumen', 306, 372, 'sp'],
];
/* 짝(하는 일 기준) */
const PAIR = { mOut: 'cOut', cOut: 'mOut', mIn: 'cThy', cThy: 'mIn', mMat: 'cStr', cStr: 'mMat', mIms: 'cLum', cLum: 'mIms', cyto: 'cyto2', cyto2: 'cyto' };
const INFO = {
  cyto: ['cytoplasm', '세포질이에요.'], cyto2: ['cytoplasm', '세포질이에요.'],
  mOut: ['mitochondria outer membrane', '작은 분자와 이온이 잘 지나가요. chloroplast의 outer membrane과 같아요.'],
  mIms: ['mitochondria intermembrane space', '전자전달계가 H⁺를 퍼내는 곳이에요(pumping out). 하는 일로 보면 thylakoid lumen에 해당해요.'],
  mIn: ['mitochondria inner membrane', '거의 아무것도 그냥 지나가지 못해요. 전자전달계(Complex I, III, IV)와 ATP synthase가 있어요. 하는 일로 보면 thylakoid membrane에 해당해요.'],
  mMat: ['matrix', 'citric acid cycle이 돌고 ATP가 생기는 곳이에요. 하는 일로 보면 stroma에 해당해요.'],
  cOut: ['chloroplast outer membrane', '작은 분자와 이온이 잘 지나가요(투과성 높음).'],
  cIms: ['chloroplast intermembrane space', 'outer와 inner membrane 사이예요. proton gradient와는 관계없어요.'],
  cIn: ['chloroplast inner membrane', '대부분의 분자와 이온이 지나가지 못해요. 빛을 다루는 장치는 여기 없어요.'],
  cStr: ['stroma', '수용성 효소가 NADPH와 ATP로 CO₂를 당으로 바꿔요(Calvin cycle). ATP와 NADPH가 여기서 생겨요. matrix에 해당해요.'],
  cThy: ['thylakoid membrane', '빛을 모으는 단백질, reaction center, 전자전달계, ATP synthase가 모두 여기 있어요. 에너지를 바꾸는 곳이에요. 쌓인 것이 granum이에요.'],
  cLum: ['thylakoid lumen (thylakoid space)', 'cytochrome bf가 H⁺를 퍼 넣고 물이 쪼개지며 H⁺가 나오는 곳이에요(pumping in). intermembrane space에 해당해요.'],
};
const NOTES = [
  '막 셋(outer, inner, thylakoid)과 공간 셋(intermembrane space, stroma, thylakoid space), 각 막의 투과성은 슬라이드 6 p.3 그대로예요.',
  'H⁺는 mitochondria에서는 matrix에서 intermembrane space로(pumping out), chloroplast에서는 stroma에서 thylakoid lumen으로(pumping in) 가요. 그래서 엽록체 ATP synthase(CF1-CF0)는 뒤집혀 있어 CF1이 stroma 쪽에 있어요(슬라이드 7 p.3).',
  '엽록체에서 H⁺를 퍼 넣는 pump는 cytochrome bf 하나예요. PS II는 pump가 아니고, 물이 쪼개지며 H⁺가 lumen에 나올 뿐이에요(1026 수업: 교재 그림처럼 PS II가 H⁺를 들이는 화살표로 쓰면 감점).',
  'ATP 하나에 드는 H⁺는 mitochondria 약 3개, 광합성 4개로 셌어요(수업). 엽록체는 c subunit이 14개라 14/3 ≈ 4.7개라는 계산도 있어요.',
  '짝은 하는 일 기준이에요. 자리로만 보면 두 intermembrane space가 같은 자리지만, H⁺가 쌓이는 곳은 intermembrane space와 thylakoid lumen이에요.',
];

export function mount(root, variant) {
  const ui = card(root, {
    title: variant === 'flow' ? 'proton gradient가 만들어지고 쓰이는 곳: mitochondria와 chloroplast' : 'chloroplast의 막 셋, 공간 셋을 mitochondria와 나란히',
    lead: variant === 'flow'
      ? '두 그림에서 H⁺가 어디서 어디로 가는지 보세요. mitochondria는 matrix에서 밖으로 퍼내고, chloroplast는 stroma에서 lumen 안으로 퍼 넣어요. 막이나 공간을 누르면 다른 쪽의 짝이 같이 칠해져요.'
      : '막이나 공간을 누르면 이름과 하는 일이 나오고, 다른 쪽의 짝이 같이 칠해져요. ‘H⁺ 흐름’을 켜면 gradient가 어디에 생기는지 움직여요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { flow: variant === 'flow', pick: null, colors: variant !== 'flow', hm: 0, hc: 0, am: 0, ac: 0, t: 0 };
  const layerEls = {};

  function panel(title, layers, sketch, side) {
    const P = pane(ui.stage, title, '0 0 400 380', title);
    const sv = P.svg;
    sketch(sv);
    s('path', { d: side === 'm' ? 'M150 92L20 150M196 92L380 150' : 'M178 72L20 150M214 72L380 150', class: 'og-zoom' }, sv);
    layers.forEach(([k, label, y0, y1, kind]) => {
      const g = s('g', { 'data-part': k, class: 'og-layer' }, sv);
      const r = s('rect', { x: 20, y: y0, width: 360, height: y1 - y0, class: `og-${kind} og-${k} pk` }, g);
      if (y1 - y0 >= 16) s('text', { x: 28, y: (y0 + y1) / 2 + 4, class: 't-s t-b og-lt' }, g, label);
      else s('text', { x: 376, y: (y0 + y1) / 2 + 4, 'text-anchor': 'end', class: 't-s t-mute og-lt' }, g, label);
      (layerEls[k] = layerEls[k] || []).push(r);
    });
    return sv;
  }
  /* mitochondria */
  const mv1 = panel('mitochondria (막 2, 공간 2)', MITO, (sv) => {
    s('ellipse', { cx: 172, cy: 70, rx: 150, ry: 58, class: 'og-sk og-sk-out', 'data-part': 'mOut' }, sv);
    s('path', { d: 'M40 70C40 30 70 22 92 22H252C278 22 306 30 306 70C306 110 278 118 252 118H92C70 118 40 110 40 70Z', class: 'og-sk og-sk-in', 'data-part': 'mIn' }, sv);
    s('path', { d: 'M80 118V64M120 22V86M160 118V60M200 22V84M240 118V62M276 22V80', class: 'og-crista', 'data-part': 'mIn' }, sv);
    s('text', { x: 326, y: 30, 'text-anchor': 'end', class: 't-s t-mute' }, sv, 'cristae');
  }, 'm');
  /* chloroplast */
  const mv2 = panel('chloroplast (막 3, 공간 3)', CHL, (sv) => {
    s('ellipse', { cx: 200, cy: 70, rx: 170, ry: 60, class: 'og-sk og-sk-out', 'data-part': 'cOut' }, sv);
    s('ellipse', { cx: 200, cy: 70, rx: 160, ry: 51, class: 'og-sk og-sk-in2', 'data-part': 'cIn' }, sv);
    [90, 170, 250, 318].forEach((x, i) => { for (let k = 0; k < 4 + (i % 2); k++) s('rect', { x: x - 18, y: 52 + k * 9 - (i % 2) * 4, width: 36, height: 7, rx: 3.5, class: 'og-disc', 'data-part': 'cThy' }, sv); });
    s('path', { d: 'M108 70H152M188 66H232M268 70H300', class: 'og-lam', 'data-part': 'cThy' }, sv);
    s('text', { x: 82, y: 108, class: 't-s t-mute' }, sv, 'granum');
  }, 'c');
  // 막 안의 복합체
  const cx = (sv, x, y0, y1, label, part, cls = '') => { const g = s('g', { 'data-part': part }, sv); s('rect', { x: x - 18, y: y0, width: 36, height: y1 - y0, rx: 10, class: 'og-cx pk ' + cls }, g); s('text', { x, y: (y0 + y1) / 2 + 4, 'text-anchor': 'middle', class: 't-s t-b' }, g, label); return g; };
  cx(mv1, 172, 226, 282, 'I', 'c1'); cx(mv1, 224, 226, 282, 'III', 'c3'); cx(mv1, 276, 226, 282, 'IV', 'c4');
  // F0F1: F1이 matrix 쪽(아래)
  const fm = s('g', { 'data-part': 'fm' }, mv1); s('rect', { x: 323, y: 228, width: 34, height: 52, rx: 9, class: 'og-cx pk' }, fm); s('rect', { x: 335, y: 280, width: 10, height: 16, class: 'og-cx' }, fm); s('circle', { cx: 340, cy: 312, r: 20, class: 'og-cx og-f1 pk' }, fm); s('text', { x: 340, y: 316, 'text-anchor': 'middle', class: 't-s t-b' }, fm, 'F1');
  cx(mv2, 178, 260, 312, 'PS II', 'ps2'); cx(mv2, 234, 260, 312, 'bf', 'bf'); cx(mv2, 290, 260, 312, 'PS I', 'ps1');
  const fc = s('g', { 'data-part': 'fc' }, mv2); s('rect', { x: 323, y: 258, width: 34, height: 52, rx: 9, class: 'og-cx pk' }, fc); s('rect', { x: 335, y: 242, width: 10, height: 16, class: 'og-cx' }, fc); s('circle', { cx: 340, cy: 226, r: 20, class: 'og-cx og-f1 pk' }, fc); s('text', { x: 340, y: 230, 'text-anchor': 'middle', class: 't-s t-b' }, fc, 'CF1');
  s('text', { x: 152, y: 352, class: 't-s t-b' }, mv2, '2H₂O → O₂');
  const f1 = s('g', {}, mv1), f2 = s('g', {}, mv2);
  const cnt1 = s('text', { x: 28, y: 340, class: 't-s t-b t-pen' }, mv1, '');
  const cnt2 = s('text', { x: 28, y: 256, class: 't-s t-b t-pen' }, mv2, '');

  // 비교 줄
  const rows = [
    ['막', '2개', '3개 (outer, inner, thylakoid)', ['mOut', 'mIn'], ['cOut', 'cIn', 'cThy']],
    ['에너지를 바꾸는 막', 'inner membrane', 'thylakoid membrane', ['mIn'], ['cThy']],
    ['H⁺가 쌓이는 곳', 'intermembrane space (pumping out)', 'thylakoid lumen (pumping in)', ['mIms'], ['cLum']],
    ['pump', 'Complex I, III, IV', 'cytochrome bf 하나 (PS II, PS I은 pump 아님)', ['c1', 'c3', 'c4'], ['bf']],
    ['ATP가 생기는 곳', 'matrix (F1이 matrix 쪽)', 'stroma (CF1이 stroma 쪽, 뒤집힘)', ['mMat', 'fm'], ['cStr', 'fc']],
    ['ATP 하나에 H⁺', '약 3', '4 (수업)', [], []],
    ['에너지원', 'NADH, FADH₂ 산화', '빛', [], []],
  ];
  const tbl = h('table', { class: 'og-tb' }, ui.root);
  const th = h('tr', {}, h('thead', {}, tbl)); ['', 'mitochondria', 'chloroplast'].forEach((t) => h('th', {}, th, t));
  const tb = h('tbody', {}, tbl);
  rows.forEach(([k, a, b, pa, pb]) => { const tr = h('tr', { tabindex: 0 }, tb); h('th', {}, tr, k); h('td', {}, tr, a); h('td', {}, tr, b); tr.addEventListener('click', () => showRow(pa.concat(pb), k)); tr.addEventListener('keydown', (e) => { if (e.key === 'Enter') showRow(pa.concat(pb), k); }); });
  ui.say.after(tbl);

  toggle(ui.ctl, 'H⁺ 흐름', st.flow, (v) => { st.flow = v; if (v) say('mitochondria는 matrix의 H⁺를 intermembrane space로 퍼내고, chloroplast는 stroma의 H⁺를 lumen으로 퍼 넣어요. 둘 다 그 H⁺가 ATP synthase로 돌아오며 ATP를 만들어요.', true); kick(); });
  toggle(ui.ctl, '짝끼리 같은 색', st.colors, (v) => { st.colors = v; root.classList.toggle('og-colors', v); });
  root.classList.toggle('og-colors', st.colors);
  button(ui.ctl, '처음으로', () => { mv.clear(); f1.textContent = ''; f2.textContent = ''; Object.assign(st, { hm: 0, hc: 0, am: 0, ac: 0, pick: null }); mark([]); say('처음 모습으로 되돌렸어요.', true); draw(); });

  function mark(keys) {
    [mv1, mv2].forEach((sv) => sv.querySelectorAll('.og-hi').forEach((e) => e.classList.remove('og-hi')));
    keys.forEach((k) => { (layerEls[k] || []).forEach((r) => r.classList.add('og-hi')); [mv1, mv2].forEach((sv) => sv.querySelectorAll(`[data-part="${k}"] .pk, [data-part="${k}"].pk`).forEach((e) => e.classList.add('og-hi'))); });
  }
  function showRow(keys, k) { mark(keys); say(`${k}: 칠한 곳을 보세요.`, true); }
  parts([mv1, mv2], ui.info, Object.assign({}, INFO, {
    c1: ['Complex I', 'NADH의 전자로 H⁺ 4개를 matrix에서 intermembrane space로 퍼내요.'],
    c3: ['Complex III', 'QH₂의 전자로 H⁺를 퍼내요(Q cycle). 엽록체의 cytochrome bf와 같은 계열이에요.'],
    c4: ['Complex IV', 'O₂를 물로 환원하며 H⁺를 퍼내요.'],
    fm: ['ATP synthase (F0F1)', 'H⁺가 intermembrane space에서 matrix로 들어오며 matrix 쪽 F1에서 ATP를 만들어요.'],
    ps2: ['photosystem II', '물을 쪼개 H⁺를 lumen에 내놓지만 pump는 아니에요. QB가 QH₂가 될 때 쓰는 H⁺는 stroma에서 와요.'],
    bf: ['cytochrome bf', '엽록체의 유일한 pump예요. stroma의 H⁺를 lumen으로 퍼 넣어요(QH₂ 하나에 lumen H⁺ 4개).'],
    ps1: ['photosystem I', 'NADPH를 만들어요(stroma 쪽). proton gradient에는 관여하지 않아요.'],
    fc: ['ATP synthase (CF1-CF0)', '뒤집혀 있어 CF1이 stroma 쪽에 있어요. H⁺가 lumen에서 stroma로 나오며 stroma에서 ATP를 만들어요.'],
  }));
  [mv1, mv2].forEach((sv) => sv.addEventListener('click', (e) => {
    const p = e.target.closest('[data-part]'); if (!p) return;
    const k = p.dataset.part; const keys = [k]; if (PAIR[k]) keys.push(PAIR[k]);
    mark(keys); st.pick = k;
    if (PAIR[k] && INFO[PAIR[k]]) say(`${INFO[k][0]} ↔ ${INFO[PAIR[k]][0]}: 하는 일이 같은 짝이에요.`, true);
  }));

  let tm = 0, tc = 0, ta1 = 0, ta2 = 0;
  const up = (sv, g, x, y0, y1) => { const el = token(g, 'H⁺', 'hp', x, y0, 8); mv.add(el, [x, y0], [x + (Math.random() * 14 - 7), y1], 0.9, { fade: true }); };
  lp = loop(root, (dt) => {
    const b = mv.tick(dt);
    if (st.flow) {
      tm -= dt; tc -= dt; ta1 -= dt; ta2 -= dt;
      if (tm <= 0) { tm = 0.45; const x = [172, 224, 276][(Math.random() * 3) | 0]; up(mv1, f1, x, 330, 204); st.hm += 1; }
      if (tc <= 0) { tc = 0.6; up(mv2, f2, 234, 222, 344); st.hc += 1; if (Math.random() < 0.5) { up(mv2, f2, 178, 330, 344); } }
      if (ta1 <= 0) { ta1 = 1.4; up(mv1, f1, 340, 204, 300); st.am += 1; const a = token(f1, 'ATP', 'mol', 340, 312, 12); mv.add(a, [340, 312], [306, 352], 0.8, { fade: true }); }
      if (ta2 <= 0) { ta2 = 1.8; up(mv2, f2, 340, 344, 238); st.ac += 1; const a = token(f2, 'ATP', 'mol', 340, 226, 12); mv.add(a, [340, 226], [300, 216], 0.8, { fade: true }); }
    }
    draw();
    return b || st.flow;
  });
  function draw() {
    txt(cnt1, st.flow ? 'ATP는 여기(matrix)에서' : '');
    txt(cnt2, st.flow ? 'ATP와 NADPH는 여기(stroma)에서' : '');
  }
  draw();
  say(st.flow ? 'H⁺가 움직이는 방향을 보세요. 표의 줄을 누르면 그 내용이 그림에 칠해져요.' : '막이나 공간을 눌러 보세요. 표의 줄을 누르면 그 내용이 그림에 칠해져요.', true);
  return { destroy() { lp.stop(); }, _st: st };
}

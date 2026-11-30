/* 20.1 Calvin cycle 탄소 장부: 효소를 하나씩 눌러 CO₂를 고정하고, 환원하고, C6와 C3로 C5를 되살려 보기
   재생 순서(슬라이드 8 p.5–6, 1102·1111 수업): F6P + G3P —transketolase→ E4P + Xu5P / E4P + DHAP —aldolase→ SBP → S7P
   / S7P + G3P —transketolase→ R5P + Xu5P / R5P, Xu5P → Ru5P / Ru5P + ATP → RuBP
   한 바퀴(RuBP 3): CO₂ 3, ATP 9, NADPH 6 → triose phosphate 1 (슬라이드 8 p.7) */
import { s, h, lerp, txt, loop, card, pane, button, sayer, tally, movers, REDUCED } from './kit.js';

const MOL = {
  RuBP: ['ribulose 1,5-bisphosphate', 5], CO2: ['CO₂', 1], PG3: ['3-phosphoglycerate', 3], BPG: ['1,3-bisphosphoglycerate', 3],
  G3P: ['glyceraldehyde 3-phosphate', 3], DHAP: ['dihydroxyacetone phosphate', 3], FBP: ['fructose 1,6-bisphosphate', 6], F6P: ['fructose 6-phosphate', 6],
  E4P: ['erythrose 4-phosphate', 4], SBP: ['sedoheptulose 1,7-bisphosphate', 7], S7P: ['sedoheptulose 7-phosphate', 7],
  Xu5P: ['xylulose 5-phosphate', 5], R5P: ['ribose 5-phosphate', 5], Ru5P: ['ribulose 5-phosphate', 5], OUT: ['내보낸 triose phosphate', 3],
};
const SHORT = { RuBP: 'RuBP', CO2: 'CO₂', PG3: '3-PG', BPG: '1,3-BPG', G3P: 'G3P', DHAP: 'DHAP', FBP: 'FBP', F6P: 'F6P', E4P: 'E4P', SBP: 'SBP', S7P: 'S7P', Xu5P: 'Xu5P', R5P: 'R5P', Ru5P: 'Ru5P', OUT: '산물' };
/* 반응: 효소, 단계, 들어가는 것, 나오는 것, ATP, NADPH, 탄소 그림(이동 단위), 설명 */
const RX = [
  { k: 'rub', enz: 'rubisco', stage: 'fix', in: ['RuBP', 'CO2'], out: ['PG3', 'PG3'], move: 'co2', say: 'rubisco: CO₂가 ribulose 1,5-bisphosphate(C5)의 C2에 붙어 불안정한 C6가 되고, 곧 3-phosphoglycerate(C3) 둘로 쪼개져요. 5 + 1 = 3 + 3.' },
  { k: 'pgk', enz: 'phosphoglycerate kinase', stage: 'red', in: ['PG3'], out: ['BPG'], atp: 1, say: 'phosphoglycerate kinase: 3-phosphoglycerate에 ATP의 phosphate를 붙여 1,3-bisphosphoglycerate를 만들어요.' },
  { k: 'gap', enz: 'glyceraldehyde 3-phosphate dehydrogenase', stage: 'red', in: ['BPG'], out: ['G3P'], nadph: 1, say: 'glyceraldehyde 3-phosphate dehydrogenase: NADPH로 환원해 glyceraldehyde 3-phosphate를 만들어요. gluconeogenesis는 NADH를 쓰지만 엽록체는 NADPH를 써요.' },
  { k: 'out', enz: '내보내기 (sucrose, starch)', stage: 'red', in: ['G3P'], out: ['OUT'], say: 'triose phosphate 하나를 산물로 빼냈어요. 나머지 다섯으로 ribulose 1,5-bisphosphate를 되살려야 회로가 계속 돌아요.' },
  { k: 'tpi', enz: 'triose phosphate isomerase', stage: 'regen', in: ['G3P'], out: ['DHAP'], say: 'triose phosphate isomerase: glyceraldehyde 3-phosphate ⇌ dihydroxyacetone phosphate. aldolase가 붙일 C3(DHAP)를 만들어요.' },
  { k: 'ald1', enz: 'aldolase', stage: 'regen', in: ['G3P', 'DHAP'], out: ['FBP'], move: 'c3', say: 'aldolase: dihydroxyacetone phosphate(C3)를 glyceraldehyde 3-phosphate(C3)에 붙여 fructose 1,6-bisphosphate(C6)를 만들어요. 3 + 3 = 6.' },
  { k: 'fbp', enz: 'fructose 1,6-bisphosphatase', stage: 'regen', in: ['FBP'], out: ['F6P'], say: 'fructose 1,6-bisphosphatase: phosphate 하나를 떼어 fructose 6-phosphate가 돼요.' },
  { k: 'tk1', enz: 'transketolase', stage: 'regen', in: ['F6P', 'G3P'], out: ['E4P', 'Xu5P'], move: 'c2', say: 'transketolase: fructose 6-phosphate(C6)의 앞 탄소 2개를 glyceraldehyde 3-phosphate(C3)에 옮겨 xylulose 5-phosphate(C5)가 되고, 남은 C4가 erythrose 4-phosphate예요. 6 + 3 = 4 + 5.' },
  { k: 'ald2', enz: 'aldolase', stage: 'regen', in: ['E4P', 'DHAP'], out: ['SBP'], move: 'c3', say: 'aldolase: dihydroxyacetone phosphate(C3)를 erythrose 4-phosphate(C4)에 붙여 sedoheptulose 1,7-bisphosphate(C7)를 만들어요. 4 + 3 = 7.' },
  { k: 'sbp', enz: 'sedoheptulose 1,7-bisphosphatase', stage: 'regen', in: ['SBP'], out: ['S7P'], say: 'phosphatase가 phosphate 하나를 떼어 sedoheptulose 7-phosphate가 돼요.' },
  { k: 'tk2', enz: 'transketolase', stage: 'regen', in: ['S7P', 'G3P'], out: ['R5P', 'Xu5P'], move: 'c2', say: 'transketolase: sedoheptulose 7-phosphate(C7)의 앞 탄소 2개를 glyceraldehyde 3-phosphate(C3)에 옮겨 xylulose 5-phosphate(C5)가 되고, 남은 C5가 ribose 5-phosphate예요. 7 + 3 = 5 + 5.' },
  { k: 'iso', enz: 'phosphopentose isomerase', stage: 'regen', in: ['R5P'], out: ['Ru5P'], say: 'phosphopentose isomerase: ribose 5-phosphate → ribulose 5-phosphate.' },
  { k: 'epi', enz: 'phosphopentose epimerase', stage: 'regen', in: ['Xu5P'], out: ['Ru5P'], say: 'phosphopentose epimerase: xylulose 5-phosphate → ribulose 5-phosphate.' },
  { k: 'prk', enz: 'phosphoribulose kinase', stage: 'regen', in: ['Ru5P'], out: ['RuBP'], atp: 1, say: 'phosphoribulose kinase: ATP로 ribulose 5-phosphate에 phosphate를 하나 더 붙여 ribulose 1,5-bisphosphate가 돌아왔어요.' },
];
const TURN = ['rub', 'rub', 'rub', 'pgk', 'pgk', 'pgk', 'pgk', 'pgk', 'pgk', 'gap', 'gap', 'gap', 'gap', 'gap', 'gap', 'out', 'tpi', 'tpi', 'ald1', 'fbp', 'tk1', 'ald2', 'sbp', 'tk2', 'iso', 'epi', 'epi', 'prk', 'prk', 'prk'];
const STAGE = { fix: '① 고정', red: '② 환원', regen: '③ 재생' };
const NOTES = [
  '재생 다섯 단계(transketolase → aldolase → transketolase → isomerase, epimerase → kinase와 ATP)는 슬라이드 8 p.5–6과 1111 수업의 답안 순서 그대로예요. transketolase는 탄소 2개, aldolase는 탄소 3개를 옮겨요.',
  '한 바퀴(ribulose 1,5-bisphosphate 3분자) 계산: CO₂ 3, ATP 9(3-phosphoglycerate에 6, ribulose 5-phosphate에 3), NADPH 6 → triose phosphate 1 (슬라이드 8 p.7). hexose 하나는 두 바퀴를 돌아 남은 triose phosphate 둘을 합친 것이에요.',
  '재생 전체식: fructose 6-phosphate + 2 glyceraldehyde 3-phosphate + dihydroxyacetone phosphate + 3 ATP → 3 ribulose 1,5-bisphosphate. 탄소 6 + 3 + 3 + 3 = 15 = 5 × 3.',
  'fructose 6-phosphate는 aldolase(G3P + DHAP → fructose 1,6-bisphosphate)와 phosphatase로 만들어요. 이 부분은 gluconeogenesis와 같아요(20.1d).',
  '그림의 동그라미 하나가 탄소 하나예요. 옮겨 가는 탄소 묶음만 색을 칠했어요(transketolase 2개, aldolase 3개, rubisco의 CO₂ 1개).',
];

export function mount(root, variant) {
  const ui = card(root, {
    title: variant === 'count' ? 'Calvin cycle 한 바퀴 세기: CO₂ 3, ATP 9, NADPH 6' : 'Calvin cycle 탄소 장부: C6와 C3로 C5 되살리기',
    lead: (variant === 'count' ? '‘한 바퀴 자동으로’를 두 번 눌러 보세요. 한 바퀴마다 triose phosphate가 하나씩 남고, 둘을 합치면 hexose 하나예요. ' : '') + '효소 버튼을 눌러 반응을 하나씩 일으켜 보세요. 재료가 있어야 버튼이 눌려요. CO₂ 3개를 고정하고, 환원하고, triose phosphate 하나를 내보낸 뒤, 남은 다섯 개(C3 × 5 = 15)로 ribulose 1,5-bisphosphate 셋(C5 × 3 = 15)을 되살리면 한 바퀴예요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  const init = () => Object.assign(st, { n: Object.fromEntries(Object.keys(MOL).map((k) => [k, 0])), atp: 0, nadph: 0, co2: 0, auto: [], autoT: 0, turns: 0, last: null });
  init(); st.n.RuBP = 3; st.n.CO2 = 3;

  /* 반응 무대: 탄소 사슬 */
  const V = pane(ui.stage, '방금 일어난 반응 (동그라미 하나 = 탄소 하나)', '0 0 500 170', '방금 일어난 반응의 탄소');
  const sv = V.svg;
  const stageT = s('text', { x: 250, y: 22, 'text-anchor': 'middle', class: 't-m t-b' }, sv, '');
  const lane = s('g', {}, sv);
  s('text', { x: 250, y: 160, 'text-anchor': 'middle', class: 't-s t-mute' }, sv, '칠한 동그라미: 옮겨 가는 탄소 묶음');

  /* 재고: 분자별 개수 */
  const shelf = h('div', { class: 'cv-shelf' }, ui.stage);
  const cells = {};
  Object.keys(MOL).forEach((k) => {
    const d = h('div', { class: 'cv-m', title: MOL[k][0], 'data-k': k }, shelf);
    const b = h('b', {}, d, '0'); h('span', {}, d, SHORT[k]); h('small', {}, d, k === 'OUT' ? 'C3' : `C${MOL[k][1]}`);
    cells[k] = { d, b };
  });
  /* 효소 버튼: 단계별 */
  const groups = {};
  ['fix', 'red', 'regen'].forEach((g) => { const w = h('div', { class: 'cv-g' }, ui.ctl); h('span', { class: 'sim-grp-k' }, w, STAGE[g]); groups[g] = w; });
  const btns = {};
  RX.forEach((r) => {
    const lbl = `${r.enz}${r.k === 'tk1' ? ' (C6 + C3)' : r.k === 'tk2' ? ' (C7 + C3)' : r.k === 'ald1' ? ' (C3 + C3)' : r.k === 'ald2' ? ' (C4 + C3)' : ''}`;
    const b = button(groups[r.stage], lbl, () => fire(r, true), 'btn ghost sm cv-b');
    b.title = `${r.in.map((k) => SHORT[k]).join(' + ')} → ${r.out.map((k) => SHORT[k]).join(' + ')}${r.atp ? ' (ATP)' : ''}${r.nadph ? ' (NADPH)' : ''}`;
    btns[r.k] = b;
  });
  const row = h('div', { class: 'cv-g' }, ui.ctl);
  button(row, 'CO₂ 3개 더', () => { st.n.CO2 += 3; say('CO₂ 3개를 더 넣었어요.', true); draw(); }, 'btn ghost sm');
  button(row, '한 바퀴 자동으로', () => { st.auto = TURN.slice(); st.autoT = 0; if (st.n.CO2 < 3) st.n.CO2 += 3 - st.n.CO2; kick(); }, 'btn sm');
  button(row, '처음으로', () => { init(); st.n.RuBP = 3; st.n.CO2 = 3; lane.textContent = ''; txt(stageT, ''); say('처음 모습으로 되돌렸어요. ribulose 1,5-bisphosphate 3개와 CO₂ 3개가 있어요.', true); draw(); }, 'btn ghost sm');

  const tl = tally(ui.root, [['co2', 'CO₂ 고정'], ['atp', 'ATP'], ['nadph', 'NADPH'], ['out', '내보낸 triose'], ['rubp', 'RuBP'], ['c', '회로 안 탄소']]);
  ui.say.after(tl.el);

  const can = (r) => r.in.every((k) => st.n[k] >= r.in.filter((x) => x === k).length);
  function fire(r, user) {
    if (!can(r)) { if (user) say(`${r.enz}: 재료가 모자라요. 필요한 것: ${r.in.map((k) => MOL[k][0]).join(' + ')}${r.atp ? ' + ATP' : ''}${r.nadph ? ' + NADPH' : ''}.`, true); return false; }
    r.in.forEach((k) => { st.n[k] -= 1; }); r.out.forEach((k) => { st.n[k] += 1; });
    if (r.atp) st.atp += r.atp; if (r.nadph) st.nadph += r.nadph; if (r.k === 'rub') st.co2 += 1;
    st.last = r; show(r);
    const done = st.n.RuBP === 3 && st.co2 > 0 && st.co2 % 3 === 0 && ['PG3', 'BPG', 'G3P', 'DHAP', 'FBP', 'F6P', 'E4P', 'SBP', 'S7P', 'Xu5P', 'R5P', 'Ru5P'].every((k) => st.n[k] === 0) && r.k === 'prk';
    if (done) say(`한 바퀴 끝: CO₂ ${st.co2}개, ATP ${st.atp}개, NADPH ${st.nadph}개를 써서 triose phosphate ${st.n.OUT}개를 얻고 ribulose 1,5-bisphosphate 3개가 돌아왔어요.${st.n.OUT >= 2 ? ' 두 바퀴의 triose phosphate 둘을 합치면 hexose 하나예요.' : ''}`, true);
    else if (!RX.some(can) && st.n.RuBP < 3) say('더 할 수 있는 반응이 없어요. 탄소가 모자라 ribulose 1,5-bisphosphate를 셋 다 되살릴 수 없어요. 한 바퀴(CO₂ 3)에 triose phosphate는 하나만 내보낼 수 있어요.', true);
    else if (user || !st.auto.length) say(r.say);
    draw();
    return true;
  }
  /* 탄소 사슬 그리기 */
  function chain(g, x, y, n, colorFrom, colorTo, cls, label) {
    const els = [];
    for (let i = 0; i < n; i++) {
      const c = s('circle', { cx: x + i * 16, cy: y, r: 6.5, class: 'cv-c' + (i >= colorFrom && i < colorTo ? ' ' + cls : '') }, g);
      els.push(c);
    }
    s('text', { x: x + ((n - 1) * 16) / 2, y: y + 24, 'text-anchor': 'middle', class: 't-s t-b' }, g, label);
    return els;
  }
  function show(r) {
    lane.textContent = '';
    txt(stageT, `${STAGE[r.stage]}: ${r.enz}`);
    const ins = r.in.map((k) => [k, k === 'CO2' ? 1 : MOL[k][1]]), outs = r.out.map((k) => [k, k === 'OUT' ? 3 : MOL[k][1]]);
    const wIn = ins.reduce((a, [, n]) => a + n * 16 + 24, -24);
    let x = 220 - wIn;
    ins.forEach(([k, n], i) => { const [a, b] = moveRange(r, i, n, true); chain(lane, x, 80, n, a, b, r.move === 'c2' ? 'cv-c2' : r.move === 'c3' ? 'cv-c3' : 'cv-co2', SHORT[k]); x += n * 16 + 24; if (i < ins.length - 1) s('text', { x: x - 16, y: 85, 'text-anchor': 'middle', class: 't-m t-b' }, lane, '+'); });
    s('path', { d: 'M232 80H262', class: 's-ink' }, lane);
    s('path', { d: 'M256 74L264 80L256 86', class: 's-ink' }, lane);
    if (r.atp) s('text', { x: 247, y: 66, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, lane, 'ATP');
    if (r.nadph) s('text', { x: 247, y: 66, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, lane, 'NADPH');
    x = 280;
    outs.forEach(([k, n], i) => { const [a, b] = moveRange(r, i, n, false); const els = chain(lane, x, 80, n, a, b, r.move === 'c2' ? 'cv-c2' : r.move === 'c3' ? 'cv-c3' : 'cv-co2', SHORT[k]); if (!REDUCED && r.move) els.forEach((e, j) => { if (j >= a && j < b) { const ox = +e.getAttribute('cx'); e.setAttribute('cx', ox - 90); slide(e, ox - 90, ox); } }); x += n * 16 + 24; if (i < outs.length - 1) s('text', { x: x - 16, y: 85, 'text-anchor': 'middle', class: 't-m t-b' }, lane, '+'); });
    kick();
  }
  /* 옮겨 가는 탄소 묶음의 자리: [시작, 끝) */
  function moveRange(r, i, n, isIn) {
    if (r.move === 'co2') return isIn ? (i === 1 ? [0, 1] : [0, 0]) : (i === 0 ? [0, 1] : [0, 0]);
    if (r.move === 'c2') return isIn ? (i === 0 ? [0, 2] : [0, 0]) : (i === 1 ? [0, 2] : [0, 0]);
    if (r.move === 'c3') return isIn ? (i === 1 ? [0, 3] : [0, 0]) : [0, 3];
    return [0, 0];
  }
  const slides = [];
  function slide(e, x0, x1) { slides.push({ e, x0, x1, t: 0 }); }

  function draw() {
    Object.keys(MOL).forEach((k) => { txt(cells[k].b, st.n[k]); cells[k].d.classList.toggle('zero', st.n[k] === 0); });
    RX.forEach((r) => { const ok = can(r); btns[r.k].classList.toggle('no', !ok); btns[r.k].setAttribute('aria-disabled', String(!ok)); btns[r.k].classList.toggle('last', st.last === r); });
    const inC = Object.keys(MOL).filter((k) => k !== 'OUT' && k !== 'CO2').reduce((a, k) => a + st.n[k] * MOL[k][1], 0);
    tl.set('co2', st.co2); tl.set('atp', st.atp, '한 바퀴에 9'); tl.set('nadph', st.nadph, '한 바퀴에 6'); tl.set('out', st.n.OUT, 'C3'); tl.set('rubp', st.n.RuBP, 'C5 × ' + st.n.RuBP);
    tl.set('c', inC, `RuBP ${st.n.RuBP * 5}, 나머지 ${inC - st.n.RuBP * 5}`);
    const left = ['G3P', 'DHAP'].reduce((a, k) => a + st.n[k], 0);
    txt(ui.meta, `triose phosphate(G3P, DHAP) ${left}개 · 탄소 ${left * 3} · 재생에 쓸 것: C3 다섯 = 15 = C5 셋`);
  }
  lp = loop(root, (dt) => {
    const b = mv.tick(dt);
    let busy = b;
    for (let i = slides.length - 1; i >= 0; i--) { const q = slides[i]; q.t += dt / 0.45; const t = Math.min(1, q.t); q.e.setAttribute('cx', lerp(q.x0, q.x1, t * t * (3 - 2 * t)).toFixed(1)); if (t >= 1) slides.splice(i, 1); busy = true; }
    if (st.auto.length) {
      busy = true; st.autoT -= dt;
      if (st.autoT <= 0) { const k = st.auto.shift(); const r = RX.find((x) => x.k === k); st.autoT = REDUCED ? 0.05 : ['rub', 'pgk', 'gap', 'epi', 'prk', 'tpi'].includes(k) ? 0.35 : 0.9; if (!fire(r, false)) st.auto = []; }
    }
    return busy;
  });
  draw();
  say('rubisco부터 눌러 보세요. 재료가 있는 효소만 눌려요.', true);
  return { destroy() { lp.stop(); }, _st: st };
}

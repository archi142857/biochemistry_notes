/* 18.6a glucose 하나의 ATP: 셔틀, 옛 기준과 현재 기준, UCP-1로 새는 H⁺
   현재(수업): NADH 2.5, FADH₂ 1.5, 세포질 NADH는 glycerol 3-phosphate shuttle이면 1.5, malate–aspartate shuttle이면 2.5 → 30 또는 32
   옛 기준: NADH 3, FADH₂ 2, 세포질 NADH 2(또는 3) → 36(또는 38)
   one(18.1): 전자 2개의 에너지 장부. ΔG°′ = −2 × 96.48 × ΔE°′, H⁺ 10(6) × 21.8, ATP 2.5(1.5) × 30.5 */
import { s, h, txt, card, pane, seg, slider, toggle, sayer, tally } from './kit.js';

const NOTES = [
  '표와 계산은 수업 그대로예요(슬라이드 Part II p.11–13): NADH 1개는 H⁺ 10개(Complex I 4 + III 2 + IV 4) − ATP를 내보내는 데 1개 = 9개, H⁺ 3개에 ATP 1 → 3, pyruvate, Pᵢ, ADP 수송에 0.5 → 2.5. FADH₂는 H⁺ 6 → 2 − 0.5 = 1.5.',
  '세포질 NADH는 막을 그냥 건너지 못해요. 근육과 뇌의 glycerol 3-phosphate shuttle은 전자를 FAD로 넘겨 Complex I을 건너뛰어 1.5, 간과 심장의 malate–aspartate shuttle은 matrix의 NAD⁺로 넘겨 2.5예요(18.5). 그래서 glucose 하나에 30 또는 32예요.',
  '36(옛 값)은 수송 비용을 무시한 값이에요. 수업: 36이라고 쓰면 안 되고 표와 계산식을 함께 써요. 차이 6 = matrix NADH 8개 × 0.5 + FADH₂ 2개 × 0.5 + 세포질 NADH 2개 × 0.5.',
  'UCP-1(thermogenin)은 H⁺를 ATP synthase 대신 matrix로 되돌려 gradient 에너지를 열로 바꿔요(brown adipose tissue, 18.6b). 슬라이더는 퍼낸 H⁺ 가운데 새는 비율만큼 oxidative phosphorylation의 ATP가 줄어드는 모형이에요.',
];
const NOTES1 = [
  '수업 숫자: NADH + ½O₂ + H⁺ → H₂O + NAD⁺의 ΔG°′ = −220.1 kJ/mol(ΔE°′ 1.14 V), ATP 합성 +30.5 kJ/mol. 이론상 ATP 7개분이지만 실제로는 약 2.5개예요.',
  'FADH₂(E°′ −0.22 V)는 ½O₂(+0.82)까지 ΔE°′ 1.04 V라 ΔG°′ −200.7 kJ/mol이고, Complex I을 건너뛰어 H⁺ 6개, ATP 1.5개예요. H⁺ 하나의 에너지는 21.8 kJ/mol(37 °C, ΔpH 1.4, 0.14 V, 18.2)로 셌어요.',
  '교과서: 세포 안 농도에서는 ATP를 만드는 데 드는 ΔG가 표준값(+30.5)보다 커서 약 +50 kJ/mol이에요. 그 값으로 세면 효율이 더 높게 나와요. 나머지 에너지는 열이에요.',
];

export function mount(root, variant) {
  if (variant === 'one') return one(root);
  const ui = card(root, {
    title: 'glucose 하나에 ATP 몇 개: 30과 36',
    lead: '셔틀과 계산 기준을 바꿔 보세요. 표의 숫자와 합이 다시 계산돼요. UCP-1처럼 H⁺가 새면 oxidative phosphorylation의 ATP가 열로 바뀌어요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { std: 'now', sh: 'g3p', leak: 0 };
  const A = pane(ui.stage, '어디서 ATP가 오나 (막대 하나 = ATP 1)', '0 0 600 236', 'glucose 하나의 ATP');
  const v = A.svg;
  const rowsG = s('g', {}, v);
  const tbl = h('table', { class: 'yd-tb' }, ui.root); ui.stage.after(tbl);
  const tl = tally(ui.root, [['sub', 'substrate-level'], ['ox', 'oxidative phosphorylation'], ['tot', '합'], ['heat', '열로 간 몫']]);
  ui.say.after(tl.el);
  seg(ui.ctl, [['now', '현재 (NADH 2.5, FADH₂ 1.5)'], ['old', '옛 기준 (3, 2)']], 'now', (x) => { st.std = x; say(x === 'old' ? '옛 기준은 수송 비용을 무시해 NADH 3, FADH₂ 2로 셌어요. 36이라고 쓰면 안 돼요.' : '현재 기준: NADH 2.5, FADH₂ 1.5(수송 비용 포함).', true); draw(); }, '계산 기준');
  seg(ui.ctl, [['g3p', 'glycerol 3-phosphate shuttle (근육, 뇌)'], ['mas', 'malate–aspartate shuttle (간, 심장)']], 'g3p', (x) => { st.sh = x; say(x === 'mas' ? 'malate–aspartate shuttle: 세포질 NADH의 전자가 matrix의 NAD⁺로 가서 Complex I부터 들어가요. 세포질 NADH도 2.5예요.' : 'glycerol 3-phosphate shuttle: 전자가 FAD로 넘어가 Complex I을 건너뛰어요. 세포질 NADH는 1.5예요.', true); draw(); }, '셔틀');
  slider(ui.ctl, 'H⁺ 새는 비율 (UCP-1)', { min: 0, max: 100, step: 5, value: 0, fmt: (x) => `${x}%` }, (x) => { st.leak = x / 100; draw(); });

  function calc() {
    const old = st.std === 'old';
    const nadh = old ? 3 : 2.5, fad = old ? 2 : 1.5;
    const cyto = st.sh === 'g3p' ? fad : nadh;
    const keep = 1 - st.leak;
    const rows = [
      ['glycolysis', 2, [['세포질 NADH', 2, cyto]]],
      ['pyruvate → acetyl CoA', 0, [['NADH', 2, nadh]]],
      ['citric acid cycle', 2, [['NADH', 6, nadh], ['FADH₂', 2, fad]]],
    ];
    const sub = 4, oxFull = rows.reduce((a, r) => a + r[2].reduce((b, [, n, x]) => b + n * x, 0), 0);
    return { rows, sub, oxFull, ox: oxFull * keep, tot: sub + oxFull * keep, heat: oxFull * st.leak, nadh, fad, cyto };
  }
  const f = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(1));
  function draw() {
    const c = calc();
    rowsG.textContent = '';
    const X0 = 170, U = 11;
    let y = 40;
    c.rows.forEach(([name, sl, ox]) => {
      s('text', { x: 14, y: y + 4, class: 't-s t-b' }, rowsG, name);
      let x = X0;
      for (let i = 0; i < sl; i++) { s('rect', { x, y: y - 9, width: U - 2, height: 18, rx: 2, class: 'yd-s' }, rowsG); x += U; }
      ox.forEach(([, n, per]) => { const w = n * per; const kept = w * (1 - st.leak); s('rect', { x, y: y - 9, width: Math.max(0, kept * U - 2), height: 18, rx: 2, class: 'yd-o' }, rowsG); if (st.leak > 0) s('rect', { x: x + kept * U, y: y - 9, width: Math.max(0, (w - kept) * U - 2), height: 18, rx: 2, class: 'yd-h' }, rowsG); x += w * U; });
      s('text', { x: x + 8, y: y + 4, class: 't-s t-b' }, rowsG, f(sl + ox.reduce((a, [, n, per]) => a + n * per, 0) * (1 - st.leak)));
      y += 50;
    });
    s('path', { d: `M${X0} ${y - 22}H${X0 + 38 * U}`, class: 'yd-ax' }, rowsG);
    [0, 10, 20, 30, 38].forEach((n) => s('text', { x: X0 + n * U, y: y - 6, 'text-anchor': 'middle', class: 't-s t-mute' }, rowsG, String(n)));
    s('text', { x: 14, y: y + 30, class: 't-m t-b' }, rowsG, `합: ${f(c.tot)} ATP`);
    s('rect', { x: 200, y: y + 18, width: 14, height: 14, rx: 2, class: 'yd-s' }, rowsG); s('text', { x: 220, y: y + 30, class: 't-s' }, rowsG, 'substrate-level');
    s('rect', { x: 330, y: y + 18, width: 14, height: 14, rx: 2, class: 'yd-o' }, rowsG); s('text', { x: 350, y: y + 30, class: 't-s' }, rowsG, 'oxidative phosphorylation');
    if (st.leak > 0) { s('rect', { x: 510, y: y + 18, width: 14, height: 14, rx: 2, class: 'yd-h' }, rowsG); s('text', { x: 530, y: y + 30, class: 't-s' }, rowsG, '열'); }
    /* 표 */
    tbl.innerHTML = '';
    const hd = h('tr', {}, h('thead', {}, tbl)); ['경로', 'substrate-level', 'oxidative phosphorylation', '합'].forEach((x) => h('th', {}, hd, x));
    const tb = h('tbody', {}, tbl);
    c.rows.forEach(([name, sl, ox]) => { const tr = h('tr', {}, tb); h('td', {}, tr, name); h('td', {}, tr, sl ? `${sl} ATP${name === 'citric acid cycle' ? ' (GTP)' : ''}` : ''); h('td', {}, tr, ox.map(([n2, n, per]) => `${n} ${n2} × ${f(per)} = ${f(n * per)}`).join(', ')); h('td', {}, tr, f(sl + ox.reduce((a, [, n, per]) => a + n * per, 0))); });
    const tr = h('tr', { class: 'sum' }, tb); h('td', {}, tr, '합'); h('td', {}, tr, '4'); h('td', {}, tr, f(c.oxFull)); h('td', {}, tr, f(c.sub + c.oxFull));
    tl.set('sub', 4); tl.set('ox', f(c.ox), st.leak ? `새지 않으면 ${f(c.oxFull)}` : ''); tl.set('tot', f(c.tot), st.std === 'now' ? '수업: 30' : '옛 값: 36'); tl.set('heat', st.leak ? `${f(c.heat)} ATP분` : '0');
    txt(ui.meta, `${st.std === 'now' ? '현재 기준' : '옛 기준'} · ${st.sh === 'g3p' ? 'glycerol 3-phosphate shuttle' : 'malate–aspartate shuttle'} · 세포질 NADH ${f(c.cyto)} · 합 ${f(c.tot)}`);
  }
  draw();
  say('처음은 수업 기준(근육, glycerol 3-phosphate shuttle)이에요: 30 ATP.', true);
  return { destroy() {}, _st: st, _calc: calc };
}

function one(root) {
  const ui = card(root, {
    title: '전자 2개의 에너지 장부: −220.1에서 ATP 2.5개까지',
    lead: 'NADH와 FADH₂를 바꿔 보세요. O₂까지 전자 2개가 내려가며 내놓는 ΔG°′가 H⁺ gradient로, 다시 ATP로 옮겨지는 몫과 열로 흩어지는 몫이 막대로 나와요.',
    notes: NOTES1,
  });
  const say = sayer(ui.say);
  const st = { d: 'nadh', cell: false };
  const A = pane(ui.stage, '에너지 (kJ/mol)', '0 0 600 260', '에너지 장부');
  const v = A.svg;
  const X0 = 150, K = 1.6;
  const bars = [['dg', 'ΔG°′ (전자 2개 → O₂)'], ['hp', 'H⁺ gradient'], ['atp', 'ATP에 담긴 것']].map(([k, name], i) => {
    const y = 40 + i * 60;
    s('text', { x: 14, y: y + 4, class: 't-s t-b' }, v, name);
    const b = s('rect', { x: X0, y: y - 14, width: 0, height: 28, rx: 4, class: 'yd-b ' + k }, v);
    const t = s('text', { x: X0, y: y + 4, class: 't-s t-b' }, v, '');
    return { k, b, t };
  });
  const heatT = s('text', { x: 14, y: 246, class: 't-s t-b t-red' }, v, '');
  [0, 50, 100, 150, 200].forEach((x) => { s('path', { d: `M${X0 + x * K} 18V200`, class: 'rx-gl' }, v); s('text', { x: X0 + x * K, y: 214, 'text-anchor': 'middle', class: 't-s t-mute' }, v, String(x)); });
  const tl = tally(ui.root, [['de', 'ΔE°′ (V)'], ['dg', 'ΔG°′'], ['h', 'H⁺'], ['atp', 'ATP'], ['eff', '효율'], ['max', '이론상 ATP']]);
  ui.say.after(tl.el);
  seg(ui.ctl, [['nadh', 'NADH'], ['fad', 'FADH₂']], 'nadh', (x) => { st.d = x; say(x === 'fad' ? 'FADH₂의 전자는 Complex II로 들어와 Complex I을 건너뛰어요. H⁺ 6개, ATP 1.5개예요.' : 'NADH의 전자는 Complex I부터 들어가 H⁺ 10개, ATP 2.5개예요.', true); draw(); }, '전자를 주는 것');
  toggle(ui.ctl, '세포 안 ΔG(ATP) 약 +50', false, (x) => { st.cell = x; say(x ? '세포 안 농도에서는 ATP 하나를 만드는 데 약 50 kJ/mol이 들어 ATP에 담긴 에너지 몫이 커져요(교과서).' : '표준값 +30.5 kJ/mol로 세요.', true); draw(); });
  function calc() {
    const nadh = st.d === 'nadh';
    const e = nadh ? -0.32 : -0.22, de = 0.82 - e, dg = 2 * 96.48 * de;
    const nH = nadh ? 10 : 6, atp = nadh ? 2.5 : 1.5, ga = st.cell ? 50 : 30.5;
    return { de, dg, nH, hp: nH * 21.8, atp, ea: atp * ga, eff: (atp * ga) / dg, max: dg / ga };
  }
  function draw() {
    const c = calc();
    const val = { dg: c.dg, hp: c.hp, atp: c.ea };
    bars.forEach((b) => { const w = val[b.k] * K; b.b.setAttribute('width', w.toFixed(1)); b.t.setAttribute('x', (X0 + w + 8).toFixed(1)); txt(b.t, b.k === 'dg' ? `${c.dg.toFixed(1)}` : b.k === 'hp' ? `${c.nH} × 21.8 = ${c.hp.toFixed(0)}` : `${c.atp} × ${st.cell ? 50 : 30.5} = ${c.ea.toFixed(1)}`); });
    txt(heatT, `열로 흩어짐: ${(c.dg - c.ea).toFixed(0)} kJ/mol (${Math.round((1 - c.eff) * 100)}%)`);
    tl.set('de', c.de.toFixed(2)); tl.set('dg', `−${c.dg.toFixed(1)}`, 'kJ/mol'); tl.set('h', c.nH); tl.set('atp', c.atp); tl.set('eff', `${Math.round(c.eff * 100)}%`, 'ATP ÷ ΔG°′'); tl.set('max', c.max.toFixed(1), 'ΔG°′ ÷ ATP 하나');
    txt(ui.meta, `${st.d === 'nadh' ? 'NADH' : 'FADH₂'} → O₂ · ΔG°′ −${c.dg.toFixed(1)} kJ/mol · ATP ${c.atp} · 효율 ${Math.round(c.eff * 100)}%`);
  }
  draw();
  say('NADH의 전자 2개는 O₂까지 내려가며 약 220 kJ/mol을 내놓아요. 그중 ATP에 담기는 것은 얼마일까요?', true);
  return { destroy() {}, _st: st, _calc: calc };
}

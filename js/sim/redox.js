/* 18.2 환원전위 사다리와 H⁺ 하나의 자유에너지
   기본: 전자를 줄 짝(환원형)과 받을 짝(산화형)을 고르면 ΔE°′ = E°′(받는 쪽) − E°′(주는 쪽), ΔG°′ = −nFΔE°′ (n = 2, F = 96.48)
   hplus: ΔG = 2.303 RT ΔpH + ZFΔΨ (R = 8.32 × 10⁻³ kJ/(mol·K), Z = +1) → 37 °C, ΔpH 1.4, ΔΨ 0.14 V에서 21.8 kJ/mol */
import { s, h, txt, card, pane, button, slider, toggle, sayer, tally } from './kit.js';

const F = 96.48;
/* [산화형, 환원형, E°′, 짧은 이름] (수업 카드의 표) */
const CP = [
  ['ferredoxin(ox)', 'ferredoxin(red)', -0.43, 'ferredoxin'], ['2 H⁺', 'H₂', -0.42, 'H⁺/H₂'], ['NAD⁺', 'NADH', -0.32, 'NAD⁺/NADH'], ['NADP⁺', 'NADPH', -0.32, 'NADP⁺/NADPH'],
  ['FAD', 'FADH₂', -0.22, 'FAD/FADH₂'], ['pyruvate', 'lactate', -0.19, 'pyruvate/lactate'], ['fumarate', 'succinate', 0.03, 'fumarate/succinate'],
  ['ubiquinone', 'ubiquinol', 0.10, 'Q/QH₂'], ['cytochrome c(Fe³⁺)', 'cytochrome c(Fe²⁺)', 0.22, 'cytochrome c'], ['½O₂', 'H₂O', 0.82, '½O₂/H₂O'],
];
const NOTES_R = [
  'E°′ 값은 수업 카드의 표(슬라이드 Part I p.3–5)예요. 음수일수록 전자를 잘 주는 reductant, 양수일수록 잘 받는 oxidant예요. 그림은 위가 음수라 전자가 아래로 떨어지면 내리막(ΔG°′ < 0)이에요.',
  'ΔG°′ = −nFΔE°′, ΔE°′ = 받는 쪽 − 주는 쪽, n = 2(수업). cytochrome c는 전자를 하나씩만 받아 실제로는 두 분자가 필요하지만, 여기서는 전자 2개 기준으로 셌어요. F = 96.48 kJ mol⁻¹ V⁻¹.',
  '수업 예제 두 개를 버튼으로 넣었어요: pyruvate + NADH(−25.1 kJ/mol), ½O₂ + NADH(−220.1 kJ/mol). 반쪽 반응으로 나눠 더하는 방식도 수업과 같아요. NADH 산화 −2 × 96.48 × 0.32는 −61.75라 그림은 −61.7, 수업 카드는 −61.8로 반올림했어요.',
];
const NOTES_H = [
  '식과 숫자는 수업 그대로예요: ΔG = RT ln(c2/c1) + ZFΔV, R = 8.32 × 10⁻³ kJ/(mol·K), T = 310 K, ΔpH 1.4, ΔV = 0.14 V → 21.8 kJ/mol.',
  '함정: ln(c2/c1) = 2.303 × ΔpH예요. 슬라이드처럼 1.4를 그대로 넣으면 17.1이 나와요. ‘2.303을 빼먹기’를 켜면 그 값이 보여요.',
  '응용(수업 예고): H⁺ 5개, 37 °C → 5 × 21.8 / 30.5 ≈ 3.6 ATP분, 4 °C 개구리라면 첫 항만 작아져 20.9 kJ/mol → 약 3.4. 손실을 뺀 이론값이에요. ATP 하나에 H⁺ 1.4–1.5개분 에너지.',
];

export function mount(root, variant) {
  if (variant === 'hplus') return hplus(root);
  const ui = card(root, {
    title: '환원전위 사다리: 전자를 주고받으면 ΔG°′',
    lead: '전자를 줄 짝을 먼저 누르고 받을 짝을 눌러 보세요. 아래로 떨어지면(E°′가 커지면) 내리막이에요. ΔE°′와 ΔG°′ = −nFΔE°′가 반쪽 반응으로 나뉘어 계산돼요.',
    notes: NOTES_R,
  });
  const say = sayer(ui.say);
  const st = { d: null, a: null };
  const A = pane(ui.stage, 'E°′ (V): 위일수록 전자를 잘 줌', '0 0 600 450', '환원전위 사다리');
  const v = A.svg;
  const Y = (e) => 40 + ((e + 0.5) / 1.4) * 370;
  [-0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8].forEach((e) => { s('path', { d: `M64 ${Y(e)}H590`, class: 'rx-gl' }, v); s('text', { x: 56, y: Y(e) + 4, 'text-anchor': 'end', class: 't-s t-mute' }, v, (e > 0 ? '+' : e < 0 ? '−' : '') + Math.abs(e).toFixed(1)); });
  s('text', { x: 20, y: 20, class: 't-s t-b' }, v, 'reductant (전자를 잘 줌)');
  s('text', { x: 20, y: 444, class: 't-s t-b' }, v, 'oxidant (전자를 잘 받음)');
  const arrowG = s('g', {}, v);
  /* 같은 값이 겹치지 않게 두 줄로 */
  const COL = [0, 1, 0, 1, 0, 1, 0, 1, 0, 0];
  const rungs = CP.map(([ox, red, e, name], i) => {
    const x = COL[i] ? 380 : 110, y = Y(e);
    const g = s('g', { class: 'rx-r', role: 'button', tabindex: 0, 'aria-label': `${name} ${e} V` }, v);
    s('rect', { x, y: y - 12, width: 190, height: 24, rx: 12 }, g);
    s('text', { x: x + 12, y: y + 4.5, class: 't-s t-b' }, g, name);
    s('text', { x: x + 178, y: y + 4.5, 'text-anchor': 'end', class: 't-s t-mute' }, g, `${e > 0 ? '+' : e < 0 ? '−' : ''}${Math.abs(e).toFixed(2)}`);
    const go = () => pick(i);
    g.addEventListener('click', go);
    g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
    return { g, x, y };
  });
  const eqP = h('div', { class: 'rx-eq' }, ui.root); ui.stage.after(eqP);
  const tl = tally(ui.root, [['de', 'ΔE°′ (V)'], ['dg', 'ΔG°′ (kJ/mol)'], ['atp', 'ATP분 (÷ 30.5)'], ['dir', '방향']]);
  ui.say.after(tl.el);
  button(ui.ctl, '예제: pyruvate + NADH', () => { st.d = 2; st.a = 5; draw(true); }, 'btn ghost sm');
  button(ui.ctl, '예제: ½O₂ + NADH', () => { st.d = 2; st.a = 9; draw(true); }, 'btn ghost sm');
  button(ui.ctl, '처음으로', () => { st.d = null; st.a = null; draw(); say('전자를 줄 짝을 눌러 주세요.', true); }, 'btn ghost sm');

  function pick(i) {
    if (st.d === null || st.a !== null) { st.d = i; st.a = null; say(`${CP[i][1]}가 전자를 줘요(reductant, 자신은 산화돼 ${CP[i][0]}). 이제 전자를 받을 짝을 눌러 주세요.`, true); draw(); return; }
    if (i === st.d) { say('같은 짝이에요. 다른 짝을 눌러 주세요.', true); return; }
    st.a = i; draw(true);
  }
  const f2 = (x) => `${x < 0 ? '−' : x > 0 ? '+' : ''}${Math.abs(x).toFixed(1)}`;
  function draw(done) {
    rungs.forEach((r, i) => { r.g.classList.toggle('don', i === st.d); r.g.classList.toggle('acc', i === st.a); });
    arrowG.textContent = '';
    if (st.d === null || st.a === null) { txt(eqP, ''); tl.set('de', '–'); tl.set('dg', '–'); tl.set('atp', '–'); tl.set('dir', '–'); txt(ui.meta, st.d === null ? '주는 짝을 고르세요' : `주는 짝: ${CP[st.d][3]}`); return; }
    const D = CP[st.d], Aa = CP[st.a];
    const de = Aa[2] - D[2], dg = -2 * F * de;
    const r0 = rungs[st.d], r1 = rungs[st.a];
    const x0 = r0.x + 95, x1 = r1.x + 95, y0 = r0.y + (r1.y > r0.y ? 12 : -12), y1 = r1.y + (r1.y > r0.y ? -12 : 12);
    s('path', { d: `M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}`, class: 'rx-ar ' + (dg < 0 ? 'down' : 'up') }, arrowG);
    s('text', { x: (x0 + x1) / 2 + 10, y: (y0 + y1) / 2 + 4, class: 't-s t-b rx-lb ' + (dg < 0 ? 't-ok' : 't-red') }, arrowG, `2 e⁻, ΔG°′ ${f2(dg)}`);
    const half1 = -2 * F * Aa[2], half2 = -2 * F * -D[2];
    const sg = (x) => `${x < 0 ? '−' : x > 0 ? '+' : ''}${Math.abs(x).toFixed(2)}`;
    eqP.innerHTML = '';
    h('div', {}, eqP, `${D[1]} + ${Aa[0]} → ${D[0]} + ${Aa[1]}`);
    h('div', { class: 'rx-sub' }, eqP, `${Aa[0]} 환원(${sg(Aa[2])}): −2 × 96.48 × (${sg(Aa[2])}) = ${f2(half1)}`);
    h('div', { class: 'rx-sub' }, eqP, `${D[1]} 산화(${sg(-D[2])}): −2 × 96.48 × (${sg(-D[2])}) = ${f2(half2)}`);
    h('div', { class: 'rx-sub' }, eqP, `합: ${f2(dg)} kJ/mol`);
    h('div', { class: 'rx-sub' }, eqP, `reductant(전자를 줌, 자신은 산화됨): ${D[1]}, oxidant(전자를 받음, 자신은 환원됨): ${Aa[0]}`);
    tl.set('de', `${de > 0 ? '+' : de < 0 ? '−' : ''}${Math.abs(de).toFixed(2)}`, '받는 쪽 − 주는 쪽'); tl.set('dg', f2(dg), 'n = 2'); tl.set('atp', dg < 0 ? (-dg / 30.5).toFixed(1) : '0', '이론상 최대');
    tl.set('dir', dg < 0 ? '내리막' : dg > 0 ? '오르막' : '같음', dg < 0 ? '스스로 일어남' : '에너지가 필요');
    txt(ui.meta, `${D[3]} → ${Aa[3]} · ΔE°′ ${de.toFixed(2)} V · ΔG°′ ${f2(dg)} kJ/mol`);
    if (done) say(dg < 0 ? `내리막이에요. ${D[1]}의 전자가 ${Aa[0]}로 가면 ΔG°′ ${f2(dg)} kJ/mol이라 스스로 일어나요.${st.d === 2 && st.a === 9 ? ' 수업과 교과서는 반올림해서 −220.1로 써요. ATP(+30.5) 7개분이지만 실제로는 약 2.5개만 만들어요.' : ''}` : `오르막이에요. 전자를 E°′가 더 낮은 쪽으로 보내려면 에너지가 필요해요(ΔG°′ ${f2(dg)} kJ/mol). 광합성에서는 빛이 이 일을 해요.`, true);
  }
  draw();
  say('전자를 줄 짝을 눌러 주세요. 예: NAD⁺/NADH를 누른 뒤 ½O₂/H₂O.', true);
  return { destroy() {}, _st: st, _pick: pick, _dg: () => (st.d === null || st.a === null ? null : -2 * F * (CP[st.a][2] - CP[st.d][2])) };
}

function hplus(root) {
  const ui = card(root, {
    title: 'H⁺ 하나가 막을 건너는 자유에너지',
    lead: 'ΔpH와 막전위, 온도를 바꿔 보세요. H⁺ 하나의 ΔG가 농도 항(ΔpH)과 전기 항(ΔΨ)으로 나뉘어 계산되고, H⁺ 몇 개면 ATP 몇 개분인지 나와요.',
    notes: NOTES_H,
  });
  const say = sayer(ui.say);
  const st = { dph: 1.4, dv: 0.14, c: 37, n: 5, miss: false };
  const A = pane(ui.stage, '안쪽 막 양쪽 (위: 바깥, 아래: matrix)', '0 0 440 300', 'H⁺ 기울기');
  const v = A.svg;
  s('rect', { x: 0, y: 128, width: 440, height: 44, class: 'ch-mem' }, v);
  s('text', { x: 12, y: 20, class: 't-s t-b' }, v, '바깥: pH 낮음, + 전하'); s('text', { x: 12, y: 292, class: 't-s t-b' }, v, 'matrix: pH 높음, − 전하');
  const dotsOut = s('g', {}, v), dotsIn = s('g', {}, v), chg = s('g', {}, v);
  const hArr = s('path', { d: 'M400 40V260', class: 'rx-har' }, v); s('path', { d: 'M394 250L400 262L406 250', class: 'rx-har' }, v);
  s('text', { x: 392, y: 150, 'text-anchor': 'end', class: 't-s t-b t-red' }, v, 'H⁺');
  const B = pane(ui.stage, 'H⁺ 하나의 ΔG (kJ/mol)', '0 0 440 300', 'ΔG의 두 항');
  const b = B.svg;
  const bx = (x) => 40 + x * 14;
  [0, 5, 10, 15, 20, 25].forEach((x) => { s('path', { d: `M${bx(x)} 60V200`, class: 'rx-gl' }, b); s('text', { x: bx(x), y: 218, 'text-anchor': 'middle', class: 't-s t-mute' }, b, String(x)); });
  const barC = s('rect', { x: bx(0), y: 90, width: 0, height: 40, class: 'rx-bc' }, b), barE = s('rect', { x: bx(0), y: 90, width: 0, height: 40, class: 'rx-be' }, b);
  const tC = s('text', { x: bx(0), y: 84, class: 't-s t-b' }, b, ''), tE = s('text', { x: bx(0), y: 150, class: 't-s t-b' }, b, ''), tSum = s('text', { x: 40, y: 250, class: 't-m t-b' }, b, '');
  const tAtp = s('text', { x: 40, y: 274, class: 't-s t-b t-pen' }, b, '');
  const ratioT = s('text', { x: 40, y: 296, class: 't-s t-mute' }, b, '');
  const tl = tally(ui.root, [['c', '농도 항'], ['e', '전기 항'], ['g', 'H⁺ 하나'], ['atp', 'ATP분']]);
  ui.say.after(tl.el);
  slider(ui.ctl, 'ΔpH', { min: 0, max: 2, step: 0.1, value: 1.4, fmt: (x) => x.toFixed(1) }, (x) => { st.dph = x; draw(); });
  slider(ui.ctl, '막전위 ΔΨ (V)', { min: 0, max: 0.2, step: 0.01, value: 0.14, fmt: (x) => x.toFixed(2) }, (x) => { st.dv = x; draw(); });
  const sT = slider(ui.ctl, '온도 (°C)', { min: 0, max: 45, step: 1, value: 37, fmt: (x) => `${x}` }, (x) => { st.c = x; draw(); });
  const sN = slider(ui.ctl, 'H⁺ 수', { min: 1, max: 12, step: 1, value: 5, fmt: (x) => `${x}개` }, (x) => { st.n = x; draw(); });
  toggle(ui.ctl, '2.303을 빼먹기', false, (x) => { st.miss = x; say(x ? '슬라이드처럼 ln(c2/c1)에 1.4를 그대로 넣으면 농도 항이 작아져 17.1이 나와요. 틀린 계산이에요.' : 'ln(c2/c1) = 2.303 × ΔpH로 바르게 계산해요.', true); draw(); });
  button(ui.ctl, '4 °C 개구리', () => { st.c = 4; sT.set(4); st.n = 5; sN.set(5); draw(); say('4 °C(277 K)에서는 첫 항만 작아져요. H⁺ 5개 → 약 3.4 ATP분(37 °C는 3.6).', true); }, 'btn ghost sm');
  function calc() { const T = 273 + st.c; const cterm = (st.miss ? 1 : 2.303) * 8.32e-3 * T * st.dph; const eterm = F * st.dv; return { T, cterm, eterm, g: cterm + eterm }; }
  function draw() {
    const c = calc();
    dotsOut.textContent = ''; dotsIn.textContent = ''; chg.textContent = '';
    const nOut = Math.round(4 + 8 * st.dph), nIn = 4;
    for (let i = 0; i < nOut; i++) s('text', { x: 24 + ((i * 53) % 340), y: 48 + ((i * 29) % 70), class: 't-s t-b t-red' }, dotsOut, 'H⁺');
    for (let i = 0; i < nIn; i++) s('text', { x: 40 + i * 86, y: 220 + (i % 2) * 30, class: 't-s t-b t-red' }, dotsIn, 'H⁺');
    const q = Math.round(st.dv * 50);
    for (let i = 0; i < q; i++) { s('text', { x: 18 + i * 52, y: 122, class: 't-s t-b t-red' }, chg, '+'); s('text', { x: 18 + i * 52, y: 186, class: 't-s t-b t-pen' }, chg, '−'); }
    hArr.style.opacity = c.g > 0.5 ? '' : '.3';
    const wc = c.cterm * 14, we = c.eterm * 14;
    barC.setAttribute('width', wc.toFixed(1)); barE.setAttribute('x', (bx(0) + wc).toFixed(1)); barE.setAttribute('width', we.toFixed(1));
    txt(tC, `농도 항 2.303RTΔpH = ${c.cterm.toFixed(1)}${st.miss ? ' (2.303 빠짐)' : ''}`); txt(tE, `전기 항 FΔΨ = ${c.eterm.toFixed(1)}`);
    txt(tSum, `H⁺ 하나: ${c.g.toFixed(1)} kJ/mol (${c.T} K)`);
    txt(ratioT, `바깥 H⁺ 농도는 matrix의 10^${st.dph.toFixed(1)} = ${Math.pow(10, st.dph).toFixed(st.dph < 1 ? 1 : 0)}배`);
    txt(tAtp, `H⁺ ${st.n}개 × ${c.g.toFixed(1)} ÷ 30.5 = ATP ${((st.n * c.g) / 30.5).toFixed(1)}개분`);
    tl.set('c', c.cterm.toFixed(1)); tl.set('e', c.eterm.toFixed(1)); tl.set('g', c.g.toFixed(1), '37 °C, 1.4, 0.14 V: 21.8'); tl.set('atp', ((st.n * c.g) / 30.5).toFixed(1), `H⁺ ${st.n}개`);
    txt(ui.meta, `ΔpH ${st.dph.toFixed(1)} · ΔΨ ${st.dv.toFixed(2)} V · ${st.c} °C · H⁺ 하나 ${c.g.toFixed(1)} kJ/mol`);
  }
  draw();
  say('처음 값은 수업 예제(37 °C, ΔpH 1.4, 0.14 V)예요. 온도를 4 °C로 내려 보세요.', true);
  return { destroy() {}, _st: st, _calc: calc };
}

/* 20.3 pentose phosphate pathway: 세포의 수요(NADPH, ribose 5-phosphate, ATP)를 바꾸면 흐름이 네 mode의 합으로 정해진다(교과서 Figure 20.23)
   mode 1: 5 G6P + ATP → 6 R5P + ADP
   mode 2: G6P + 2 NADP⁺ + H₂O → R5P + 2 NADPH + 2 H⁺ + CO₂
   mode 3: G6P + 12 NADP⁺ + 7 H₂O → 6 CO₂ + 12 NADPH + 12 H⁺ + Pi
   mode 4: 3 G6P + 6 NADP⁺ + 5 NAD⁺ + 5 Pi + 8 ADP → 5 pyruvate + 3 CO₂ + 6 NADPH + 5 NADH + 8 ATP + 2 H₂O + 8 H⁺
   수요 NADPH N, ribose 5-phosphate R: N ≥ 2R이면 mode 2를 R만큼, 남는 NADPH는 mode 3(ATP가 필요하면 mode 4). N < 2R이면 mode 2를 N/2만큼, 남는 ribose 5-phosphate는 mode 1 */
import { s, h, txt, loop, card, pane, toggle, seg, slider, sayer, tally, REDUCED } from './kit.js';

const PRESET = {
  1: { n: 0, r: 6, atp: false },
  2: { n: 2, r: 1, atp: false },
  3: { n: 12, r: 0, atp: false },
  4: { n: 6, r: 0, atp: true },
};
const EQ = {
  1: '5 glucose 6-phosphate + ATP → 6 ribose 5-phosphate + ADP + H⁺',
  2: 'glucose 6-phosphate + 2 NADP⁺ + H₂O → ribose 5-phosphate + 2 NADPH + 2 H⁺ + CO₂',
  3: 'glucose 6-phosphate + 12 NADP⁺ + 7 H₂O → 6 CO₂ + 12 NADPH + 12 H⁺ + Pi',
  4: '3 glucose 6-phosphate + 6 NADP⁺ + 5 NAD⁺ + 5 Pi + 8 ADP → 5 pyruvate + 3 CO₂ + 6 NADPH + 5 NADH + 8 ATP + 2 H₂O + 8 H⁺',
};
const NOTES = [
  '네 mode와 식은 교과서(Stryer Figure 20.23)예요. 슬라이드 8 p.9의 네 가지 mode 그림과 같아요. mode 버튼을 누르면 수요가 그 mode의 식과 똑같이 맞춰져요.',
  '수요를 섞으면 흐름도 네 mode의 합이 돼요. NADPH가 ribose 5-phosphate의 두 배보다 더 필요하면 남는 만큼 glucose 6-phosphate를 끝까지 산화(mode 3)하거나, ATP도 필요하면 pyruvate로 보내요(mode 4). 반대로 ribose 5-phosphate가 더 필요하면 glycolysis 중간물질을 non-oxidative 단계로 거꾸로 돌려요(mode 1).',
  '조절: oxidative 단계의 첫 효소 glucose 6-phosphate dehydrogenase는 NADP⁺ 농도로 조절돼요. NADPH를 많이 쓰면 NADP⁺가 늘어 이 단계가 빨라져요. non-oxidative 단계(transketolase, transaldolase)는 가역 반응이라 기질 농도에 따라 방향이 정해져요(교과서).',
  'oxidative 단계: glucose 6-phosphate → (NADPH) 6-phosphoglucono-δ-lactone → 6-phosphogluconate → (NADPH, CO₂) ribulose 5-phosphate. transketolase는 탄소 2개, transaldolase는 탄소 3개를 옮겨요. transaldolase는 Calvin cycle의 aldolase와 다른 효소예요.',
  '탄소 장부: 들어간 glucose 6-phosphate의 탄소 = ribose 5-phosphate(C5) + CO₂ + pyruvate(C3). 그림의 화살표 굵기는 분자 흐름에 비례해요(NADP⁺, H₂O, Pi, ADP는 식에서 뺐어요).',
];

export function mount(root) {
  const ui = card(root, {
    title: 'pentose phosphate pathway: 수요에 따라 정해지는 흐름',
    lead: '세포가 원하는 NADPH와 ribose 5-phosphate의 양, ATP가 필요한지를 바꿔 보세요. 흐름이 네 mode의 합으로 자동으로 정해지고, 화살표 굵기와 전체식, 탄소 장부가 바뀌어요. 교과서의 네 mode는 ribose 5-phosphate만(1), 둘 다(2), NADPH만(3), NADPH와 ATP(4)가 필요할 때예요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { n: 2, r: 1, atp: false, m: [0, 0, 1, 0, 0], t: 0, off: {} };

  const A = pane(ui.stage, '흐름 (굵기 = 분자 흐름)', '0 0 640 310', 'pentose phosphate pathway의 흐름');
  const v = A.svg;
  const node = (x, y, t, cls = '') => { const g = s('g', { class: 'pp-n ' + cls }, v); const w = Math.max(80, t.length * 6.8 + 18); s('rect', { x: x - w / 2, y: y - 14, width: w, height: 28, rx: 14 }, g); s('text', { x, y: y + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, g, t); return w; };
  const P = { g6p: [110, 60], ru5p: [360, 60], r5p: [560, 60], nuc: [560, 150], f6p: [110, 190], g3p: [360, 190], pyr: [360, 280] };
  node(...P.g6p, 'glucose 6-phosphate', 'in'); node(...P.ru5p, 'ribulose 5-phosphate'); node(...P.r5p, 'ribose 5-phosphate', 'r5p');
  node(...P.f6p, 'fructose 6-phosphate'); node(...P.g3p, 'glyceraldehyde 3-phosphate'); node(...P.pyr, 'pyruvate', 'pyr'); node(...P.nuc, 'nucleotide 합성', 'soft');
  const arrows = {};
  /* d: 정방향 경로, tip: 끝 화살촉 위치와 각도. 흐름이 음수면 거꾸로 */
  const ar = (k, d, end, start, labels) => {
    const g = s('g', { class: 'pp-a', 'data-k': k }, v);
    s('path', { d, class: 'pp-ln' }, g); const fl = s('path', { d, class: 'pp-flow' }, g);
    const tipF = s('path', { d: 'M-7 -5L2 0L-7 5', class: 'pp-tip', transform: `translate(${end[0]} ${end[1]}) rotate(${end[2]})` }, g);
    const tipB = start ? s('path', { d: 'M-7 -5L2 0L-7 5', class: 'pp-tip', transform: `translate(${start[0]} ${start[1]}) rotate(${start[2]})` }, g) : null;
    labels.forEach(([x, y, t, a = 'middle']) => s('text', { x, y, 'text-anchor': a, class: 't-s t-b' }, g, t));
    arrows[k] = { g, fl, tipF, tipB, f: 0 };
  };
  ar('ox', 'M186 60H280', [281, 60, 0], null, [[233, 34, 'oxidative'], [233, 48, '2 NADPH, CO₂']]);
  ar('iso', 'M439 60H488', [489, 60, 0], null, [[463, 40, 'isomerase']]);
  ar('nonA', 'M330 76C300 130 240 172 190 184', [189, 184, 166], [331, 75, 300], []);
  ar('nonB', 'M360 76V174', [360, 175, 90], [360, 75, 270], [[372, 112, 'non-oxidative', 'start'], [372, 126, 'transketolase,', 'start'], [372, 140, 'transaldolase', 'start']]);
  ar('pgi', 'M110 76V174', [110, 175, 90], [110, 75, 270], [[122, 118, 'glycolysis ↓', 'start'], [122, 132, 'gluconeogenesis ↑', 'start']]);
  ar('ald', 'M189 190H261', [262, 190, 0], [188, 190, 180], [[225, 212, 'aldolase']]);
  ar('gly', 'M360 206V264', [360, 265, 90], null, [[372, 240, 'glycolysis: ATP, NADH', 'start']]);
  ar('use', 'M560 76V134', [560, 135, 90], null, []);

  const eq = h('p', { class: 'pp-eq' }, ui.root);
  const mix = h('div', { class: 'pp-mix', 'aria-hidden': 'true' }, ui.root);
  const segs = [1, 2, 3, 4].map((k) => h('span', { class: 'pp-m m' + k }, mix, `mode ${k}`));
  ui.stage.after(eq); eq.after(mix);

  const tl = tally(ui.root, [['g6p', 'glucose 6-phosphate'], ['nadph', 'NADPH'], ['r5p', 'ribose 5-phosphate'], ['atp', 'ATP'], ['co2', 'CO₂'], ['c', '탄소 장부']]);
  ui.say.after(tl.el);
  const segM = seg(ui.ctl, Object.keys(PRESET).map((k) => [+k, `mode ${k}`]), 2, (k) => { const p = PRESET[k]; st.n = p.n; st.r = p.r; st.atp = p.atp; sN.set(p.n); sR.set(p.r); tA.set(p.atp); solve(true); }, '교과서의 네 mode');
  const sN = slider(ui.ctl, 'NADPH 수요', { min: 0, max: 24, step: 1, value: st.n, fmt: (x) => `${x}` }, (x) => { st.n = x; solve(true); });
  const sR = slider(ui.ctl, 'ribose 5-phosphate 수요', { min: 0, max: 12, step: 1, value: st.r, fmt: (x) => `${x}` }, (x) => { st.r = x; solve(true); });
  const tA = toggle(ui.ctl, 'ATP도 필요', false, (x) => { st.atp = x; solve(true); });

  const f2 = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(2).replace(/0+$/, '').replace(/\.$/, ''));
  function solve(user) {
    const N = st.n, R = st.r;
    const m = [0, 0, 0, 0, 0];
    if (N >= 2 * R) { m[2] = R; const rem = N - 2 * R; if (st.atp) m[4] = rem / 6; else m[3] = rem / 12; } else { m[2] = N / 2; m[1] = (R - N / 2) / 6; }
    st.m = m;
    const g6p = 5 * m[1] + m[2] + m[3] + 3 * m[4];
    st.out = { g6p, nadph: 2 * m[2] + 12 * m[3] + 6 * m[4], r5p: 6 * m[1] + m[2], atp: -m[1] + 8 * m[4], co2: m[2] + 6 * m[3] + 3 * m[4], pyr: 5 * m[4], nadh: 5 * m[4] };
    /* 화살표 흐름(분자 수, 양수 = 정방향) */
    const F = { ox: m[2] + 6 * m[3] + 3 * m[4], iso: st.out.r5p, nonA: (4 * m[3] + 2 * m[4]) - 4 * m[1], nonB: (2 * m[3] + m[4]) - 2 * m[1], pgi: 5 * m[1] - 5 * m[3], ald: (m[1] + 2 * m[4]) - m[3], gly: 5 * m[4], use: st.out.r5p };
    Object.entries(F).forEach(([k, f]) => { arrows[k].f = f; });
    const pre = Object.entries(PRESET).find(([, p]) => p.n === N && p.r === R && p.atp === st.atp);
    segM.set(pre ? +pre[0] : null);
    if (user) say(explain(pre), true);
    draw(); kick();
  }
  function explain(pre) {
    const N = st.n, R = st.r, m = st.m;
    if (!N && !R) return '수요가 없으면 pentose phosphate pathway는 쉬어요. glucose 6-phosphate dehydrogenase는 NADP⁺가 쌓일 때 빨라져요.';
    if (pre) return { 1: 'NADPH는 넉넉하고 ribose 5-phosphate만 필요할 때예요. oxidative 단계를 건너뛰고, glycolysis 중간물질(fructose 6-phosphate, glyceraldehyde 3-phosphate)을 non-oxidative 단계로 거꾸로 돌려 ribose 5-phosphate를 만들어요.', 2: 'NADPH 2개에 ribose 5-phosphate 1개가 필요할 때예요. oxidative 단계만 돌면 딱 그만큼이 나와요.', 3: 'NADPH만 필요할 때예요. ribulose 5-phosphate를 non-oxidative 단계와 gluconeogenesis로 glucose 6-phosphate로 되돌려 다시 산화해요. glucose 6-phosphate 하나가 CO₂ 6개가 되고 NADPH 12개가 나와요.', 4: 'NADPH와 ATP가 모두 필요할 때예요. ribulose 5-phosphate를 fructose 6-phosphate와 glyceraldehyde 3-phosphate로 바꿔 glycolysis로 pyruvate까지 보내요.' }[pre[0]];
    if (N >= 2 * R) return `NADPH가 ribose 5-phosphate의 두 배보다 ${N - 2 * R}만큼 더 필요해요. mode 2로 ${R ? `ribose 5-phosphate ${R}개와 NADPH ${2 * R}개를 만들고, ` : ''}남는 NADPH는 ${st.atp ? `mode 4(× ${f2(m[4])})로 ATP와 함께` : `mode 3(× ${f2(m[3])})로 glucose 6-phosphate를 끝까지 산화해`} 채워요.`;
    return `ribose 5-phosphate가 NADPH의 절반보다 ${f2(R - N / 2)}만큼 더 필요해요. ${N ? `mode 2로 NADPH ${N}개와 ribose 5-phosphate ${f2(N / 2)}개를 만들고, ` : ''}남는 ribose 5-phosphate는 mode 1(× ${f2(m[1])})로 glycolysis 중간물질을 거꾸로 돌려 만들어요.${st.atp ? ' ATP는 이 경로가 아니라 glycolysis에서 얻어요.' : ''}`;
  }
  function draw() {
    const o = st.out, m = st.m;
    const fmax = Math.max(6, ...Object.values(arrows).map((a) => Math.abs(a.f)));
    Object.values(arrows).forEach((a) => {
      const on = Math.abs(a.f) > 1e-9;
      a.g.classList.toggle('on', on);
      a.fl.style.strokeWidth = on ? (2.5 + 5 * Math.abs(a.f) / fmax).toFixed(1) : '';
      a.tipF.style.display = !on || a.f > 0 ? '' : 'none';
      if (a.tipB) a.tipB.style.display = on && a.f < 0 ? '' : 'none';
    });
    const left = `${f2(o.g6p)} glucose 6-phosphate${o.atp < 0 ? ` + ${f2(-o.atp)} ATP` : ''}`;
    const right = [[o.r5p, 'ribose 5-phosphate'], [o.nadph, 'NADPH'], [o.co2, 'CO₂'], [o.pyr, 'pyruvate'], [o.nadh, 'NADH'], [o.atp > 0 ? o.atp : 0, 'ATP']].filter(([x]) => x > 1e-9).map(([x, n]) => `${f2(x)} ${n}`).join(' + ');
    const pre = Object.entries(PRESET).find(([, p]) => p.n === st.n && p.r === st.r && p.atp === st.atp);
    txt(eq, o.g6p ? (pre ? `mode ${pre[0]}: ${EQ[pre[0]]}` : `${left} → ${right}  (NADP⁺, H₂O, Pi, ADP는 생략)`) : '흐름 없음');
    const share = [5 * m[1], m[2], m[3], 3 * m[4]], tot = share.reduce((a, b) => a + b, 0) || 1;
    segs.forEach((e, i) => { const w = (share[i] / tot) * 100; e.style.flexGrow = String(w); e.style.display = w > 0.01 ? '' : 'none'; txt(e, w > 0.01 ? `mode ${i + 1} ${Math.round(w)}%` : ''); });
    const cin = 6 * o.g6p, cout = 5 * o.r5p + o.co2 + 3 * o.pyr;
    tl.set('g6p', f2(o.g6p), '씀'); tl.set('nadph', f2(o.nadph)); tl.set('r5p', f2(o.r5p)); tl.set('atp', o.atp > 0 ? `+${f2(o.atp)}` : f2(o.atp), o.atp < 0 ? '씀' : o.atp > 0 ? '만듦' : '');
    tl.set('co2', f2(o.co2)); tl.set('c', `${f2(cin)} = ${f2(cout)}`, '들어간 탄소 = 나온 탄소');
    txt(ui.meta, `수요 NADPH ${st.n}, ribose 5-phosphate ${st.r}${st.atp ? ', ATP' : ''} · glucose 6-phosphate 몫: ${share.map((x, i) => (x > 1e-9 ? `mode ${i + 1} ${Math.round((x / tot) * 100)}%` : '')).filter(Boolean).join(', ') || '없음'}`);
  }
  lp = loop(root, (dt) => {
    if (REDUCED) return false;
    st.t += dt;
    Object.values(arrows).forEach((a) => { if (Math.abs(a.f) > 1e-9) a.fl.style.strokeDashoffset = String(-st.t * 40 * Math.sign(a.f)); });
    return true;
  });
  solve(false);
  say('mode 버튼으로 교과서의 네 경우를 보거나, 슬라이더로 수요를 섞어 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _solve: solve };
}

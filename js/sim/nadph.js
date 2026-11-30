/* 20.0 light reaction과 dark reaction, NADH와 NADPH
   - 왼쪽: 빛을 켜면 thylakoid가 ATP와 NADPH를 만들고, stroma의 Calvin cycle이 CO₂ 하나에 ATP 3, NADPH 2를 써요. 빛을 끄면 곧 멈춰요(모형)
   - 오른쪽: 반응마다 NADH인지 NADPH인지 고르기 */
import { s, h, set, txt, loop, card, pane, button, toggle, sayer, tally } from './kit.js';

const Q = [
  ['respiratory chain에 전자를 줘 ATP를 만듦', 'NADH'], ['Calvin cycle에서 1,3-bisphosphoglycerate를 환원', 'NADPH'],
  ['light reaction 끝의 ferredoxin-NADP⁺ reductase에서 생김', 'NADPH'], ['citric acid cycle에서 생김', 'NADH'],
  ['fatty acid 합성의 reductant', 'NADPH'], ['pentose phosphate pathway의 oxidative 단계에서 생김', 'NADPH'],
  ['glycolysis의 glyceraldehyde 3-phosphate dehydrogenase에서 생김', 'NADH'], ['gluconeogenesis의 glyceraldehyde 3-phosphate dehydrogenase가 씀', 'NADH'],
];
const NOTES = [
  'light reaction(thylakoid)은 빛으로 ATP와 NADPH를 만들고, dark reaction(stroma의 Calvin cycle)은 그 둘로 CO₂를 hexose까지 환원해요(슬라이드 8 p.2). Calvin cycle은 빛을 직접 쓰지 않지만 ATP와 NADPH가 떨어지면 멈춰요.',
  '교과서: 빛이 있을 때만 rubisco와 fructose 1,6-bisphosphatase, sedoheptulose 1,7-bisphosphatase가 활성화돼요(stroma의 pH와 Mg²⁺ 상승, thioredoxin). 그래서 실제로도 낮에 돌아요. 그림은 ATP와 NADPH가 바닥나는 것만 보였어요(모형).',
  'NADH는 에너지(respiratory chain → ATP), NADPH는 생합성(Calvin cycle, fatty acid 합성)의 reductant로 정리했어요(수업). 구조: NADPH는 ribose의 2′ 위치에 phosphate가 하나 더 있어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'light reaction과 dark reaction, NADH와 NADPH',
    lead: '빛을 켜고 꺼 보세요. light reaction이 만든 ATP와 NADPH를 Calvin cycle이 써서 CO₂를 고정해요. 목록에서는 반응마다 NADH인지 NADPH인지 골라 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { light: true, atp: 4, nadph: 3, co2: 0, ans: {}, right: 0, t: 0 };

  const A = pane(ui.stage, 'thylakoid와 stroma', '0 0 440 300', 'light reaction과 Calvin cycle');
  const v = A.svg;
  const sun = s('g', { class: 'nd-sun' }, v); s('circle', { cx: 60, cy: 40, r: 20 }, sun); s('text', { x: 60, y: 45, 'text-anchor': 'middle', class: 't-s t-b' }, sun, '빛');
  const ray = s('path', { d: 'M72 58L88 84', class: 'nd-ray' }, v);
  const thy = s('g', { class: 'nd-thy' }, v); s('rect', { x: 20, y: 88, width: 150, height: 110, rx: 26 }, thy);
  s('text', { x: 95, y: 138, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'light reaction'); s('text', { x: 95, y: 154, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '(thylakoid)');
  const cal = s('g', { class: 'nd-cal' }, v); s('circle', { cx: 340, cy: 143, r: 62 }, cal);
  s('text', { x: 340, y: 136, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'Calvin cycle'); s('text', { x: 340, y: 152, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '(stroma)');
  const stopT = s('text', { x: 340, y: 172, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, '');
  s('path', { d: 'M172 122H270', class: 'nd-ar' }, v); s('path', { d: 'M262 116L272 122L262 128', class: 'nd-ar' }, v);
  s('path', { d: 'M270 166H172', class: 'nd-ar back' }, v); s('path', { d: 'M180 160L170 166L180 172', class: 'nd-ar back' }, v);
  s('text', { x: 222, y: 112, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, 'ATP, NADPH');
  s('text', { x: 222, y: 184, 'text-anchor': 'middle', class: 't-s t-mute' }, v, 'ADP, NADP⁺');
  s('text', { x: 340, y: 66, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'CO₂ ↓'); s('text', { x: 340, y: 226, 'text-anchor': 'middle', class: 't-s t-b' }, v, '↓ hexose');
  /* stroma에 남은 ATP와 NADPH (가로 막대, 최대 10) */
  s('text', { x: 20, y: 256, class: 't-s t-b' }, v, 'ATP'); s('text', { x: 20, y: 282, class: 't-s t-b' }, v, 'NADPH');
  s('rect', { x: 80, y: 245, width: 340, height: 14, rx: 4, class: 'nd-track' }, v); s('rect', { x: 80, y: 271, width: 340, height: 14, rx: 4, class: 'nd-track' }, v);
  const barA = s('rect', { x: 80, y: 245, width: 0, height: 14, rx: 4, class: 'nd-bar a' }, v); const barN = s('rect', { x: 80, y: 271, width: 0, height: 14, rx: 4, class: 'nd-bar n' }, v);

  const B = h('div', { class: 'nd-q' }, ui.stage);
  h('div', { class: 'pa-cap' }, B, 'NADH일까 NADPH일까');
  const qs = Q.map(([q, a], i) => {
    const row = h('div', { class: 'nd-row' }, B);
    h('span', { class: 'nd-txt' }, row, q);
    const bs = ['NADH', 'NADPH'].map((x) => button(row, x, () => answer(i, x), 'chip'));
    return { row, bs, a };
  });

  const tl = tally(ui.root, [['co2', '고정한 CO₂'], ['atp', 'ATP'], ['nadph', 'NADPH'], ['q', '맞힌 것']]);
  ui.say.after(tl.el);
  toggle(ui.ctl, '빛', true, (x) => { st.light = x; say(x ? '빛을 켰어요. thylakoid가 다시 ATP와 NADPH를 만들어요.' : '빛을 껐어요. Calvin cycle은 빛을 직접 쓰지 않지만, 남은 ATP와 NADPH를 다 쓰면 멈춰요.', true); kick(); });
  button(ui.ctl, '처음으로', () => { Object.assign(st, { atp: 4, nadph: 3, co2: 0, ans: {}, right: 0 }); qs.forEach((q) => { q.row.classList.remove('ok', 'no'); q.bs.forEach((b) => b.setAttribute('aria-pressed', 'false')); }); say('처음으로 되돌렸어요.', true); draw(); kick(); }, 'btn ghost sm');

  function answer(i, x) {
    const q = qs[i];
    if (st.ans[i]) return;
    st.ans[i] = x;
    const ok = x === q.a;
    if (ok) st.right += 1;
    q.row.classList.add(ok ? 'ok' : 'no');
    q.bs.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === x)));
    say(ok ? `맞아요: ${Q[i][0]} → ${q.a}.` : `${q.a}예요. ${q.a === 'NADPH' ? 'NADPH는 생합성의 reductant이고 light reaction과 pentose phosphate pathway에서 생겨요.' : 'NADH는 이화(glycolysis, citric acid cycle)에서 생겨 respiratory chain으로 가요.'}`, true);
    draw();
  }
  function step(dt) {
    if (st.light) { st.atp = Math.min(10, st.atp + 1.5 * dt); st.nadph = Math.min(10, st.nadph + 1.0 * dt); }
    const sat = (x) => x / (0.6 + x);
    const r = 0.5 * sat(st.atp) * sat(st.nadph);
    st.atp = Math.max(0, st.atp - 3 * r * dt); st.nadph = Math.max(0, st.nadph - 2 * r * dt); st.co2 += r * dt; st.r = r;
  }
  function draw() {
    set(barA, { width: (st.atp * 34).toFixed(1) }); set(barN, { width: (st.nadph * 34).toFixed(1) });
    sun.classList.toggle('off', !st.light); ray.style.opacity = st.light ? '' : '0';
    cal.classList.toggle('slow', (st.r || 0) < 0.05);
    txt(stopT, (st.r || 0) < 0.05 ? '멈춤' : '');
    tl.set('co2', st.co2.toFixed(1)); tl.set('atp', st.atp.toFixed(1)); tl.set('nadph', st.nadph.toFixed(1)); tl.set('q', `${st.right}/${Q.length}`);
    txt(ui.meta, `빛 ${st.light ? '켜짐' : '꺼짐'} · Calvin cycle 속도 ${(((st.r || 0) / 0.5) * 100).toFixed(0)}% · CO₂ 하나에 ATP 3, NADPH 2`);
  }
  lp = loop(root, (dt) => { step(dt); draw(); return st.light || (st.r || 0) > 0.002; });
  draw();
  say('빛을 꺼 보세요. Calvin cycle이 언제 멈추나요?', true);
  return { destroy() { lp.stop(); }, _st: st, _step: (sec) => { for (let i = 0; i < sec * 30; i++) step(1 / 30); draw(); } };
}

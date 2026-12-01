/* 16.4 Cori cycle: 근육은 glucose를 lactate로 바꿔 ATP 2를 얻고, 간은 lactate 2로 glucose를 다시 만들며 ~P 6을 쓴다(수업)
   모형(상대값): 근육 glycolysis 속도 g = 운동 강도, 혈액 lactate L은 2g만큼 들어오고 간이 0.5 L만큼 가져감 */
import { s, txt, loop, card, pane, slider, toggle, sayer, tally } from './kit.js';

const NOTES = [
  'Cori cycle은 수업 그림 그대로예요: 근육 glycolysis → lactate → 혈액 → 간 lactate → pyruvate → gluconeogenesis → glucose → 혈액 → 근육. 간은 ~P 6개를 쓰고 근육은 ~P 2개를 얻어요. 남는 glucose 6-phosphate는 glycogen으로 저장해요.',
  '한 바퀴(glucose 하나)마다 알짜로 ~P 4개를 써요. 근육은 산소가 모자랄 때 빨리 ATP를 얻고, 그 비용을 간이 치러요. 역할을 나누는 reciprocal regulation이에요. 간은 gluconeogenesis, 근육은 glycolysis를 맡아요.',
  '속도와 양의 숫자는 모양을 보이려고 정한 상대값이에요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'Cori cycle: 근육과 간이 역할을 나눈다',
    lead: '운동 강도를 올렸다 내려 보며 lactate와 ATP 장부가 어떻게 바뀌는지 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { p: 0.5, L: 0, mAtp: 0, lAtp: 0, cyc: 0, g: 0, u: 0, liver: true, t: 0 };
  const A = pane(ui.stage, '근육과 간 사이 (혈액)', '0 0 600 250', 'Cori cycle');
  const v = A.svg;
  const org = (x, name, l1, l2, cls) => { const g = s('g', { class: 'co-o ' + cls }, v); s('rect', { x, y: 40, width: 200, height: 150, rx: 20 }, g); s('text', { x: x + 100, y: 70, 'text-anchor': 'middle', class: 't-m t-b' }, g, name); s('text', { x: x + 100, y: 108, 'text-anchor': 'middle', class: 't-s t-b' }, g, l1); s('text', { x: x + 100, y: 128, 'text-anchor': 'middle', class: 't-s t-mute' }, g, l2); return g; };
  org(30, '근육', 'glycolysis', 'glucose → 2 lactate, ~P +2', 'm');
  const lv = org(370, '간', 'gluconeogenesis', '2 lactate → glucose, ~P −6', 'l');
  const glcA = s('path', { d: 'M370 80H230', class: 'co-a g' }, v); s('path', { d: 'M240 72L228 80L240 88', class: 'co-tip' }, v);
  const lacA = s('path', { d: 'M230 150H370', class: 'co-a l' }, v); s('path', { d: 'M360 142L372 150L360 158', class: 'co-tip' }, v);
  s('text', { x: 300, y: 70, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'glucose');
  s('text', { x: 300, y: 140, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'lactate × 2');
  s('rect', { x: 250, y: 200, width: 100, height: 14, rx: 4, class: 'nd-track' }, v);
  const lacBar = s('rect', { x: 250, y: 200, width: 0, height: 14, rx: 4, class: 'co-lac' }, v);
  s('text', { x: 300, y: 234, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '혈액 lactate');
  const tl = tally(ui.root, [['m', '근육이 얻은 ~P'], ['l', '간이 쓴 ~P'], ['net', '알짜'], ['c', '되돌아온 glucose']]);
  ui.say.after(tl.el);
  slider(ui.ctl, '운동 강도', { min: 0, max: 1, step: 0.05, value: 0.5, fmt: (x) => (x < 0.15 ? '쉼' : x > 0.7 ? '전력' : '보통') }, (x) => { st.p = x; say(x > 0.7 ? '전력으로 뛰면 근육이 glucose를 빨리 lactate로 바꿔 혈액 lactate가 쌓여요.' : x < 0.15 ? '쉬면 근육은 lactate를 적게 내고, 간이 쌓인 lactate를 glucose로 되돌려요.' : '보통 강도예요.', true); kick(); });
  toggle(ui.more, '간 gluconeogenesis', true, (x) => { st.liver = x; lv.classList.toggle('off', !x); say(x ? '간이 다시 lactate를 가져가요.' : '간이 lactate를 가져가지 않으면 혈액에 lactate가 계속 쌓여요(lactic acidosis 쪽으로).', true); kick(); });
  function step(dt) {
    st.g = st.p * 0.8;
    st.u = st.liver ? 0.5 * st.L : 0;
    st.L = Math.max(0, st.L + (2 * st.g - st.u) * dt);
    st.mAtp += 2 * st.g * dt; st.lAtp += 3 * st.u * dt; st.cyc += (st.u / 2) * dt; st.t += dt;
  }
  function draw() {
    glcA.style.strokeWidth = (1.5 + 10 * Math.min(1, st.u / 2)).toFixed(1);
    lacA.style.strokeWidth = (1.5 + 10 * Math.min(1, st.g)).toFixed(1);
    lacBar.setAttribute('width', (Math.min(1, st.L / 4) * 100).toFixed(1));
    tl.set('m', st.mAtp.toFixed(0)); tl.set('l', st.lAtp.toFixed(0)); tl.set('net', `−${Math.max(0, st.lAtp - st.mAtp).toFixed(0)}`, 'glucose 하나에 −4'); tl.set('c', st.cyc.toFixed(1));
    txt(ui.meta, `강도 ${st.p.toFixed(2)} · lactate ${st.L.toFixed(2)}`);
  }
  lp = loop(root, (dt) => { step(dt); draw(); return true; });
  draw();
  say('운동 강도를 바꿔 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _run: (sec) => { for (let i = 0; i < sec * 30; i++) step(1 / 30); draw(); return { L: st.L, m: st.mAtp, l: st.lAtp, c: st.cyc }; } };
}

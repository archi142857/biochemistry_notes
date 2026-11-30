/* 24.0 아미노산 합성의 세 문제: 질소(N₂ → NH₄⁺), 탄소 뼈대(당 분해 중간물질), 조절(feedback inhibition)
   세 해답을 켜고 끄면 세포의 NH₄⁺, 탄소 뼈대, 아미노산, ATP 만들기가 어떻게 되는지 본다(모형) */
import { s, set, txt, loop, card, pane, toggle, slider, sayer, tally, REDUCED } from './kit.js';

const NOTES = [
  '세 문제와 해답은 슬라이드 9 p.2 그대로예요: ① 질소를 쓸 수 있는 꼴로(미생물이 N₂를 NH₃로 환원, ammonia가 모든 아미노산의 질소원) ② 탄소 뼈대를 당 분해 중간물질에서(glycolysis, citric acid cycle, pentose phosphate pathway → 아미노산 합성은 당 분해와 강하게 연결) ③ 최종 산물의 농도로 경로를 조절(feedback inhibition).',
  '1111 수업: 예전에 이 문제를 냈는데 뒤의 경로만 공부해서 하나도 못 쓴 학생이 많았다고, 별표를 하라고 했어요.',
  '그림의 속도와 양은 모형이에요. feedback inhibition이 없으면 쓰지 않는 아미노산을 계속 만들어 탄소 뼈대가 바닥나고, 같은 중간물질로 ATP를 만드는 일(citric acid cycle)까지 줄어드는 것을 보이려고 만든 값이에요.',
];

export function mount(root) {
  const ui = card(root, {
    title: '아미노산을 만들려면 풀어야 할 세 문제',
    lead: '세 해답(질소 고정, 당 분해 중간물질, feedback inhibition)을 하나씩 꺼 보세요. 무엇이 모자라고 무엇이 쌓이는지 오른쪽에서 보여요. 단백질을 만드는 데 쓰는 양도 바꿔 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { fix: true, carb: true, fb: true, d: 0.4, n: 0.8, c: 1, aa: 0.8, atp: 1, syn: 0, use: 0 };

  const A = pane(ui.stage, '세 문제와 해답', '0 0 440 300', '아미노산 합성의 세 문제');
  const v = A.svg;
  const box = (x, y, w, t1, t2, cls) => { const g = s('g', { class: 'tr-b ' + cls }, v); s('rect', { x: x - w / 2, y: y - 20, width: w, height: 40, rx: 12 }, g); s('text', { x, y: y - 2, 'text-anchor': 'middle', class: 't-s t-b' }, g, t1); if (t2) s('text', { x, y: y + 12, 'text-anchor': 'middle', class: 't-s t-mute' }, g, t2); return g; };
  const n2 = box(84, 50, 136, 'N₂ (공기)', '삼중결합 940 kJ/mol', 'n');
  const nh = box(84, 140, 156, 'NH₄⁺', 'glutamate, glutamine으로', 'n');
  const glc = box(370, 50, 120, 'glucose', '', 'c');
  const mid = box(370, 140, 140, '당 분해 중간물질', 'glycolysis, CAC, PPP', 'c');
  const aa = box(220, 230, 150, '아미노산', '단백질과 다른 분자로', 'a');
  const L = (d, cls) => s('path', { d, class: 'tr-l ' + cls }, v);
  const fixL = L('M84 72V118', 'n'); const fixT = s('text', { x: 94, y: 100, class: 't-s t-b' }, v, 'nitrogenase (미생물)');
  const carL = L('M370 72V118', 'c'); s('text', { x: 360, y: 100, 'text-anchor': 'end', class: 't-s t-b' }, v, '분해');
  const nL = L('M110 160C140 200 160 214 168 216', 'n'); const cL = L('M330 162C300 200 282 214 274 216', 'c');
  s('text', { x: 120, y: 206, 'text-anchor': 'end', class: 't-s t-mute' }, v, '① 질소');
  s('text', { x: 326, y: 190, class: 't-s t-mute' }, v, '② 탄소 뼈대');
  const fbL = s('path', { d: 'M296 238C340 240 336 206 286 208M284 200V216', class: 'tr-fb' }, v); const fbT = s('text', { x: 336, y: 244, class: 't-s t-b t-red' }, v, '③ feedback');
  const atpT = s('text', { x: 370, y: 190, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, '');
  const msg = s('text', { x: 220, y: 290, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, '');

  const B = pane(ui.stage, '세포 안의 양', '0 0 440 300', '세포 안의 NH₄⁺, 탄소 뼈대, 아미노산, ATP');
  const bv = B.svg;
  const BARS = [['n', 'NH₄⁺', 'tr-n'], ['c', '탄소 뼈대', 'tr-c'], ['aa', '아미노산', 'tr-a'], ['atp', 'ATP 만들기', 'tr-p']];
  s('path', { d: 'M30 250H420', class: 's-thin' }, bv);
  const bar = {};
  BARS.forEach(([k, label, cls], i) => {
    const x = 60 + i * 96;
    bar[k] = { r: s('rect', { x, y: 250, width: 56, height: 0, rx: 6, class: 'tr-bar ' + cls }, bv), t: s('text', { x: x + 28, y: 244, 'text-anchor': 'middle', class: 't-s t-b' }, bv, '') };
    s('text', { x: x + 28, y: 270, 'text-anchor': 'middle', class: 't-s t-b' }, bv, label);
  });
  s('path', { d: 'M30 130H420', class: 'tr-ref' }, bv);
  s('text', { x: 420, y: 124, 'text-anchor': 'end', class: 't-s t-mute' }, bv, '보통');

  const tl = tally(ui.root, [['syn', '아미노산 합성 속도'], ['use', '단백질에 쓰는 속도'], ['aa', '아미노산 양']]);
  ui.say.after(tl.el);
  toggle(ui.ctl, '① 질소 고정 (N₂ → NH₄⁺)', st.fix, (on) => { st.fix = on; say(on ? '미생물의 nitrogenase가 N₂를 NH₄⁺로 바꿔요. NH₄⁺가 glutamate와 glutamine을 거쳐 모든 아미노산의 질소가 돼요.' : 'N₂를 NH₄⁺로 바꾸지 못하면 질소를 쓸 수 없어요. N₂는 삼중결합이 단단해 반응하지 않아요. 아미노산을 만들 수 없어요.', true); kick(); });
  toggle(ui.ctl, '② 당 분해 중간물질', st.carb, (on) => { st.carb = on; say(on ? 'glycolysis, citric acid cycle, pentose phosphate pathway의 중간물질이 탄소 뼈대가 돼요.' : '당 분해가 멈추면 탄소 뼈대가 없어 아미노산을 만들 수 없고, 같은 중간물질로 만드는 ATP도 줄어요. 아미노산 합성은 당 분해와 강하게 연결돼 있어요.', true); kick(); });
  toggle(ui.ctl, '③ feedback inhibition', st.fb, (on) => { st.fb = on; say(on ? '아미노산이 많아지면 경로 앞쪽 효소가 억제돼 필요한 만큼만 만들어요.' : 'feedback inhibition이 없으면 쓰지 않는 아미노산까지 계속 만들어요. 아미노산은 쌓이고 탄소 뼈대가 바닥나 ATP 만들기도 줄어요. 단백질에 쓰는 양을 줄여 보세요.', true); kick(); });
  slider(ui.ctl, '단백질에 쓰는 양', { min: 0.05, max: 0.8, step: 0.05, value: st.d, fmt: (x) => x.toFixed(2) }, (x) => { st.d = x; kick(); });

  function step(dt) {
    const supN = st.fix ? 0.6 : 0, supC = st.carb ? 1 : 0;
    const sat = (x, k) => x / (k + x);
    const syn = 0.9 * sat(st.n, 0.25) * sat(st.c, 0.25) * (st.fb ? 1 / (1 + Math.pow(st.aa / 1, 4)) : 1);
    const use = st.d * sat(st.aa, 0.15);
    const en = 0.5 * sat(st.c, 0.3);
    st.n += dt * (supN - syn - 0.1 * st.n);
    st.c += dt * (supC - 1.4 * syn - en - 0.05 * st.c);
    st.aa += dt * (syn - use);
    st.atp = en / 0.5 / sat(1, 0.3) * 1;
    ['n', 'c', 'aa'].forEach((k) => { st[k] = Math.max(0, Math.min(6, st[k])); });
    st.syn = syn; st.use = use;
  }
  function draw() {
    const H = 120;
    BARS.forEach(([k]) => { const val = st[k], hh = Math.min(220, val * H); set(bar[k].r, { y: (250 - hh).toFixed(1), height: hh.toFixed(1) }); set(bar[k].t, { y: (244 - hh).toFixed(1) }); txt(bar[k].t, val.toFixed(2)); });
    fixL.classList.toggle('off', !st.fix); fixT.style.opacity = st.fix ? '' : '0.35'; n2.classList.toggle('stuck', !st.fix);
    carL.classList.toggle('off', !st.carb); glc.classList.toggle('stuck', !st.carb);
    nL.classList.toggle('off', st.n < 0.05); cL.classList.toggle('off', st.c < 0.05);
    fbL.classList.toggle('off', !st.fb); fbT.style.opacity = st.fb ? '' : '0.35';
    nh.classList.toggle('low', st.n < 0.1); mid.classList.toggle('low', st.c < 0.15); aa.classList.toggle('high', st.aa > 2.5);
    txt(atpT, st.atp < 0.5 ? 'ATP 만들기가 줄어요' : '');
    const state = st.n < 0.05 ? '질소가 없음' : st.c < 0.08 ? '탄소 뼈대가 바닥남' : st.aa > 2.5 ? '아미노산이 쌓임' : st.aa < 0.2 ? '아미노산이 모자람' : '필요한 만큼';
    txt(msg, state === '필요한 만큼' ? '' : state);
    tl.set('syn', st.syn.toFixed(2)); tl.set('use', st.use.toFixed(2)); tl.set('aa', st.aa.toFixed(2), state);
    txt(ui.meta, `NH₄⁺ ${st.n.toFixed(2)} · 탄소 뼈대 ${st.c.toFixed(2)} · 아미노산 ${st.aa.toFixed(2)} · ATP 만들기 ${Math.round(st.atp * 100)}% (모형)`);
  }
  lp = loop(root, (dt) => { const n = 4; for (let i = 0; i < n; i++) step((dt / n) * 2); draw(); return true; });
  if (REDUCED) for (let i = 0; i < 400; i++) step(0.05);
  draw();
  say('세 해답이 모두 켜져 있어요. 하나씩 꺼 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _step: (sec) => { for (let i = 0; i < sec * 40; i++) step(0.05); draw(); } };
}

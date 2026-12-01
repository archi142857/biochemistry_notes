/* 15.2 ATP는 공용 화폐: phosphoryl-transfer potential 사다리에서 인산을 옮기기, 운동할 때 ATP 공급 순서
   가수분해 ΔG°′(kJ/mol, 수업): phosphoenolpyruvate −61.9, 1,3-bisphosphoglycerate −49.4, creatine phosphate −43.1, ATP −30.5,
   glucose 1-phosphate −20.9, glucose 6-phosphate −13.8, glycerol 3-phosphate −9.2
   인산 옮기기 ΔG°′ = ΔG(주는 쪽 가수분해) − ΔG(받는 쪽이 인산을 단 것의 가수분해)
   run: 운동 시간에 따른 ATP 공급(저장 ATP 수 초, creatine phosphate 약 10초, 무산소 glycolysis, 유산소 대사), 모형 */
import { s, txt, loop, card, pane, button, seg, sayer, tally } from './kit.js';

const PX = [
  ['phosphoenolpyruvate', 'pyruvate', -61.9], ['1,3-bisphosphoglycerate', '3-phosphoglycerate', -49.4], ['creatine phosphate', 'creatine', -43.1],
  ['ATP', 'ADP', -30.5], ['glucose 1-phosphate', 'glucose', -20.9], ['glucose 6-phosphate', 'glucose', -13.8], ['glycerol 3-phosphate', 'glycerol', -9.2],
];
const sg = (x) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x).toFixed(1)}`;
const NOTES = [
  '가수분해 ΔG°′ 값은 수업 그대로예요. ATP보다 위(더 음수)에 있는 phosphoenolpyruvate, 1,3-bisphosphoglycerate, creatine phosphate는 ADP에 인산을 넘겨 ATP를 만들 수 있어요. ATP는 아래의 glucose나 glycerol에 인산을 붙일 수 있어요.',
  '인산을 옮기는 반응의 ΔG°′ = (주는 쪽 가수분해) − (받는 쪽 인산 화합물의 가수분해). 예를 들어 phosphoenolpyruvate + ADP → pyruvate + ATP는 −61.9 − (−30.5) = −31.4예요(pyruvate kinase). glucose + ATP → glucose 6-phosphate + ADP는 −30.5 − (−13.8) = −16.7이에요(hexokinase).',
  '수업: 위의 세 화합물은 양이 적고 있는 곳이 한정돼 범용 운반체가 되지 못해요. phosphoenolpyruvate와 1,3-bisphosphoglycerate는 glycolysis 중간물질이고, creatine phosphate는 근육에 있어요. 이들은 ATP를 다시 채우는 데 쓰이고, 그 ATP가 쓰여요.',
];
const NOTES_RUN = [
  '그래프 순서는 수업 그대로예요: ① 저장 ATP(수 초) ② creatine phosphate가 ATP 재생(creatine kinase) ③ creatine phosphate 고갈 ④ anaerobic(glucose → lactate, 빠르지만 ATP 적음) ⑤ aerobic(느리지만 ATP 많음). 100 m 선수는 거의 무산소로 달려요.',
  '시간과 속도 숫자는 모양을 보이려고 정한 값이에요. 저장 ATP는 약 2초, creatine phosphate는 약 10초, 무산소 glycolysis는 1분 안팎이고, 유산소는 켜지는 데 1–2분이 걸려요. 강도를 낮추면 유산소만으로 버틸 수 있어요.',
  '근육통: lactate가 쌓였다가 운동 뒤 산소가 공급되면 lactate → pyruvate → 유산소 대사로 없어져요(수업 설명).',
];

export function mount(root, variant) {
  if (variant === 'run') return run(root);
  const ui = card(root, {
    title: 'phosphoryl-transfer potential: 인산을 어디로 옮길 수 있나',
    lead: '인산을 줄 화합물과 받을 쪽을 차례로 눌러 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { d: null, a: null };
  const A = pane(ui.stage, '가수분해 ΔG°′ (kJ/mol): 위일수록 인산을 잘 줌', '0 0 600 340', 'phosphoryl-transfer potential');
  const v = A.svg;
  const Y = (g) => 30 + ((g + 65) / 58) * 290;
  [-60, -50, -40, -30, -20, -10].forEach((g) => { s('path', { d: `M70 ${Y(g)}H590`, class: 'rx-gl' }, v); s('text', { x: 62, y: Y(g) + 4, 'text-anchor': 'end', class: 't-s t-mute' }, v, `−${-g}`); });
  const arrowG = s('g', {}, v);
  const rungs = PX.map(([p, q, g], i) => {
    const x = i % 2 ? 360 : 110, y = Y(g);
    const gg = s('g', { class: 'rx-r' + (p === 'ATP' ? ' atp' : ''), role: 'button', tabindex: 0, 'aria-label': `${p} ${g}` }, v);
    s('rect', { x, y: y - 12, width: 220, height: 24, rx: 12 }, gg);
    s('text', { x: x + 12, y: y + 4.5, class: 't-s t-b' }, gg, p);
    s('text', { x: x + 208, y: y + 4.5, 'text-anchor': 'end', class: 't-s t-mute' }, gg, `−${-g}`);
    const go = () => pick(i);
    gg.addEventListener('click', go);
    gg.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
    return { gg, x, y };
  });
  const tl = tally(ui.root, [['g', 'ΔG°′ (인산 옮기기)'], ['dir', '방향']]);
  ui.say.after(tl.el);
  button(ui.more, 'phosphoenolpyruvate → ADP', () => { st.d = 0; st.a = 3; draw(true); }, 'btn ghost sm');
  button(ui.more, 'creatine phosphate → ADP', () => { st.d = 2; st.a = 3; draw(true); }, 'btn ghost sm');
  button(ui.more, 'ATP → glucose', () => { st.d = 3; st.a = 5; draw(true); }, 'btn ghost sm');
  const ENZ = { '0-3': 'pyruvate kinase', '1-3': 'phosphoglycerate kinase', '2-3': 'creatine kinase', '3-5': 'hexokinase', '3-6': 'glycerol kinase' };
  function pick(i) {
    if (st.d === null || st.a !== null) { st.d = i; st.a = null; say(`${PX[i][0]}가 인산을 줘요. 받을 쪽(인산이 없는 형태: ${PX.filter((_, j) => j !== i).map((x) => x[1]).filter((x, j, a) => a.indexOf(x) === j).join(', ')})을 눌러 주세요.`, true); draw(); return; }
    if (i === st.d) { say('같은 화합물이에요. 다른 것을 눌러 주세요.', true); return; }
    st.a = i; draw(true);
  }
  function draw(done) {
    rungs.forEach((r, i) => { r.gg.classList.toggle('don', i === st.d); r.gg.classList.toggle('acc', i === st.a); });
    arrowG.textContent = '';
    if (st.d === null || st.a === null) { ['g', 'dir'].forEach((k) => tl.set(k, '–')); txt(ui.meta, st.d === null ? '인산을 줄 화합물을 고르세요' : `주는 쪽: ${PX[st.d][0]}`); return; }
    const D = PX[st.d], Aa = PX[st.a];
    const g = D[2] - Aa[2];
    const r0 = rungs[st.d], r1 = rungs[st.a];
    const x0 = r0.x + 110, x1 = r1.x + 110, y0 = r0.y + (r1.y > r0.y ? 12 : -12), y1 = r1.y + (r1.y > r0.y ? -12 : 12);
    s('path', { d: `M${x0} ${y0}C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}`, class: 'rx-ar ' + (g < 0 ? 'down' : 'up') }, arrowG);
    s('text', { x: (x0 + x1) / 2 + 10, y: (y0 + y1) / 2 + 4, class: 't-s t-b rx-lb ' + (g < 0 ? 't-ok' : 't-red') }, arrowG, `${g > 0 ? '+' : '−'}${Math.abs(g).toFixed(1)}`);
    const enz = ENZ[`${st.d}-${st.a}`] || ENZ[`${st.a}-${st.d}`] || '';
    tl.set('g', sg(g), `${sg(D[2])} − (${sg(Aa[2])})`); tl.set('dir', g < 0 ? '내리막' : '오르막', enz);
    txt(ui.meta, `${D[0]} + ${Aa[1]} → ${D[1]} + ${Aa[0]} · ΔG°′ ${sg(g)} kJ/mol`);
    if (done) say(g < 0 ? `${D[0]} + ${Aa[1]} → ${D[1]} + ${Aa[0]}: ΔG°′ ${sg(g)} kJ/mol로 유리해요.${enz ? ` 효소는 ${enz}예요.` : ''}` : `${D[0]}에서 ${Aa[1]}로 인산을 옮기면 ΔG°′ ${sg(g)}라 불리해요. 반대 방향으로 가요.${st.d === 3 && st.a < 3 ? ' ATP는 위의 화합물보다 phosphoryl-transfer potential이 낮아요.' : ''}`, true);
  }
  draw();
  say('인산을 줄 화합물을 눌러 주세요.', true);
  return { destroy() {}, _st: st, _g: () => (st.d === null || st.a === null ? null : PX[st.d][2] - PX[st.a][2]) };
}

function run(root) {
  const ui = card(root, {
    title: '운동할 때 ATP는 어디서 오나',
    lead: '‘달리기 시작’을 누르고 ATP를 채우는 곳이 바뀌는 순서를 보세요.',
    notes: NOTES_RUN,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  const init = () => Object.assign(st, { t: 0, atp: 1, cp: 1, lac: 0, aer: 0, run: false, hist: [], power: 'sprint', o2: true, stage: 0, tired: false });
  init();
  const A = pane(ui.stage, 'ATP를 채우는 속도 (상대값)', '0 0 600 300', '운동 중 ATP 공급');
  const g = A.svg;
  const X0 = 50, X1 = 580, Y0 = 250, Y1 = 30, TMAX = 180;
  const gx = (t) => X0 + (Math.min(t, TMAX) / TMAX) * (X1 - X0), gy = (r) => Y0 - Math.min(1.2, r) / 1.2 * (Y0 - Y1);
  [0, 30, 60, 90, 120, 150, 180].forEach((t) => s('text', { x: gx(t), y: Y0 + 18, 'text-anchor': 'middle', class: 't-s t-mute' }, g, `${t}초`));
  s('path', { d: `M${X0} ${Y0}H${X1}`, class: 'oe-gl' }, g);
  const need = s('path', { d: '', class: 'ph-need' }, g);
  const L = [['atp', '저장 ATP', 'ph-a'], ['cp', 'creatine phosphate', 'ph-c'], ['an', '무산소 (lactate)', 'ph-n'], ['ae', '유산소', 'ph-o']].map(([k, name, cls], i) => ({ k, p: s('polyline', { class: 'ph-l ' + cls, points: '' }, g), t: s('text', { x: X0 + i * 140, y: 292, class: 't-s t-b ' + cls + 't' }, g, '— ' + name) }));
  const tl = tally(ui.root, [['atp', '저장 ATP 남음'], ['cp', 'creatine phosphate 남음'], ['lac', 'lactate'], ['src', '주된 공급']]);
  ui.say.after(tl.el);
  button(ui.ctl, '달리기 시작', () => { init(); st.power = segP.v; st.o2 = segO.v; st.run = true; say('출발했어요.', true); kick(); }, 'btn sm');
  const segP = seg(ui.ctl, [['sprint', '전력 질주'], ['jog', '가볍게']], 'sprint', (x) => { segP.v = x; st.power = x; }, '강도'); segP.v = 'sprint';
  const segO = seg(ui.ctl, [[true, '산소 있음'], [false, '산소 없음']], true, (x) => { segO.v = x; st.o2 = x; }, '산소'); segO.v = true;
  function step(dt) {
    const demand = st.power === 'sprint' ? 1 : 0.35;
    st.aer = Math.min(st.o2 ? 0.45 : 0, st.aer + dt / 150);
    let left = Math.max(0, demand - st.aer);
    const atR = st.atp > 0 ? Math.min(left, 1) : 0; left -= atR;
    const cpR = st.cp > 0 ? Math.min(left, 1) : 0; left -= cpR;
    const anR = Math.min(left, 0.7 * Math.min(1, st.t / 6) * (st.lac < 1 ? 1 : 0.3)); left -= anR;
    st.atp = Math.max(0, st.atp - (atR * dt) / 2); st.cp = Math.max(0, st.cp - (cpR * dt) / 9); st.lac += (anR * dt) / 40;
    st.tired = left > 0.05;
    st.r = { atp: atR, cp: cpR, an: anR, ae: st.aer, demand };
    st.t += dt;
    if (Math.floor(st.t * 4) !== Math.floor((st.t - dt) * 4)) st.hist.push([st.t, atR, cpR, anR, st.aer]);
  }
  function draw() {
    L.forEach((l, i) => l.p.setAttribute('points', st.hist.map((q) => `${gx(q[0]).toFixed(1)},${gy(q[i + 1]).toFixed(1)}`).join(' ')));
    const d = st.power === 'sprint' ? 1 : 0.35;
    need.setAttribute('d', `M${X0} ${gy(d)}H${X1}`);
    const r = st.r || { atp: 0, cp: 0, an: 0, ae: 0 };
    const src = !st.run && !st.t ? '–' : st.tired ? '모자람(지침)' : [['저장 ATP', r.atp], ['creatine phosphate', r.cp], ['무산소', r.an], ['유산소', r.ae]].sort((a, b) => b[1] - a[1])[0][0];
    tl.set('t', `${Math.round(st.t)}초`); tl.set('atp', `${Math.round(st.atp * 100)}%`); tl.set('cp', `${Math.round(st.cp * 100)}%`); tl.set('lac', st.lac.toFixed(2), '쌓이면 근육통'); tl.set('src', src);
    txt(ui.meta, `${st.power === 'sprint' ? '전력 질주' : '가볍게'} · 산소 ${st.o2 ? '있음' : '없음'} · 점선은 필요한 ATP 속도`);
  }
  let shown = 0;
  lp = loop(root, (dt) => {
    if (!st.run) return false;
    const k = dt * 6; for (let i = 0; i < 6; i++) step(k / 6);
    draw();
    const msg = st.t > 2 && shown < 1 ? (shown = 1, '저장 ATP는 몇 초면 바닥나요. creatine phosphate가 ADP를 ATP로 되돌려요(creatine kinase).') : st.t > 12 && shown < 2 ? (shown = 2, 'creatine phosphate도 거의 다 썼어요. 이제 glucose → lactate(무산소)가 빠르게 채워요.') : st.t > 60 && shown < 3 ? (shown = 3, st.o2 ? '유산소 대사가 켜졌어요. 느리지만 ATP를 많이 만들어요. 전력 질주는 유산소만으로 채우지 못해 lactate가 쌓여요.' : '산소가 없어 유산소 대사가 켜지지 않아요. lactate만 쌓이고 곧 지쳐요.') : null;
    if (msg) say(msg, true);
    if (st.t >= TMAX) { st.run = false; shown = 0; say(st.power === 'jog' && st.o2 ? '가볍게 달리면 유산소만으로 ATP가 거의 채워져 오래 달릴 수 있어요.' : '3분이 지났어요. 강도나 산소를 바꿔 다시 달려 보세요.', true); return false; }
    return true;
  });
  draw();
  say('‘달리기 시작’을 눌러 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _run: (sec, power = 'sprint', o2 = true) => { init(); st.power = power; st.o2 = o2; while (st.t < sec) step(0.05); draw(); return { ...st.r, cp: st.cp, atp: st.atp, lac: st.lac, tired: st.tired }; } };
}

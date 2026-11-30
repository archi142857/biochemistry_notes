/* 20.1a Calvin cycle 3단계: 빛이나 CO₂를 끊고, 단계를 하나씩 막아 보기
   모형(상대 단위, 처음 = 1): ① v1 = 1.5 C·R/(0.5 + R)  ② v2 = 4 P/(1 + P)·f(ATP)·f(NADPH)  ③ v3 = 2 T/(0.6 + T)·f(ATP)
   dR = v3 − v1, dP = 2 v1 − v2, dT = v2 − 5/3 v3 − 내보내기, ATP와 NADPH는 빛으로 채우고 ②, ③이 씀
   맞춰 본 실험: 빛을 끄면 RuBP ↓, 3-PG ↑ (Bassham, Calvin 연구진 1956 light–dark transient), CO₂를 끊으면 RuBP ↑, 3-PG ↓ */
import { s, h, set, txt, loop, card, pane, button, toggle, sayer, tally, REDUCED } from './kit.js';

const BASE = [1, 1, 0.6, 0.75, 0.833];
const ST = [
  { k: 0, name: '① 고정', enz: 'rubisco', info: '① 고정 (rubisco): ribulose 1,5-bisphosphate(C5) + CO₂ → 불안정한 C6 → 3-phosphoglycerate(C3) 2개. ATP와 NADPH가 필요 없어요.', blk: '① 고정을 막았어요. CO₂를 끊은 것과 같아서, 남은 재료가 ribulose 1,5-bisphosphate로 모여요.' },
  { k: 1, name: '② 환원', enz: 'ATP, NADPH', info: '② 환원: 3-phosphoglycerate → (ATP) 1,3-bisphosphoglycerate → (NADPH) glyceraldehyde 3-phosphate. 3-phosphoglycerate 하나에 ATP 1, NADPH 1이 들어요.', blk: '② 환원을 막았어요. 3-phosphoglycerate가 쌓이고, triose phosphate가 없어 ③ 재생도 멈춰요.' },
  { k: 2, name: '③ 재생', enz: 'ATP', info: '③ 재생: triose phosphate 5개(C3 × 5 = 15)를 ribulose 1,5-bisphosphate 3개(C5 × 3 = 15)로 되살려요. ribulose 5-phosphate에 phosphate를 붙이는 데 ATP가 하나씩 들어요.', blk: '③ 재생을 막았어요. ribulose 1,5-bisphosphate가 새로 생기지 않으니 곧 ① 고정도 멈춰요. CO₂를 계속 고정하려면 재생이 있어야 해요.' },
];
const PRED = [
  { k: 'dark', q: '빛을 끄면?', a: 'rd', why: '빛이 없으면 ATP와 NADPH가 곧 바닥나 ② 환원과 ③ 재생이 멈춰요. ① 고정은 ATP가 필요 없어 남은 ribulose 1,5-bisphosphate를 다 쓸 때까지 돌아서 3-phosphoglycerate가 쌓여요.' },
  { k: 'co2', q: 'CO₂를 끊으면?', a: 'ru', why: 'CO₂가 없으면 ① 고정만 멈춰요. ② 환원과 ③ 재생은 빛으로 계속 돌아 남은 3-phosphoglycerate와 triose phosphate를 ribulose 1,5-bisphosphate로 바꿔요. Calvin 연구진은 이 결과로 CO₂를 받는 분자가 ribulose 1,5-bisphosphate임을 확인했어요.' },
];
const OPT = [['rd', 'RuBP 줄고 3-PG 늘어요'], ['ru', 'RuBP 늘고 3-PG 줄어요'], ['bd', '둘 다 줄어요']];
const NOTES = [
  '세 단계(고정, 환원, 재생)는 슬라이드 8 p.2–3의 그림이에요. 수업에서는 이 그림만 그리면 점수가 없다고 했어요(1111). 재생의 순서와 계산은 20.1e, 20.1f에서 해요.',
  '빛을 끄면 ribulose 1,5-bisphosphate가 줄고 3-phosphoglycerate가 느는 것은 Bassham과 Calvin 연구진의 light–dark transient 실험(1956, Scenedesmus) 결과예요. 어두워진 뒤에도 carboxylation이 약 30초 이어지고, 그 속도는 줄어드는 ribulose 1,5-bisphosphate 농도에 비례했다고 보고했어요. 실제로는 몇 분 뒤 3-phosphoglycerate도 다른 대사로 빠져 다시 줄어요(모형에는 없음).',
  'CO₂를 갑자기 줄이면 반대로 ribulose 1,5-bisphosphate가 쌓이고 3-phosphoglycerate가 줄어요. Calvin 연구진은 이것으로 CO₂를 받는 분자가 ribulose 1,5-bisphosphate임을 보였어요.',
  '모형의 숫자(속도 상수, Km, 시간)는 모양을 보이려고 정한 상대값이에요. 처음 정상 상태를 1로 놓았어요. 실제로는 빛이 rubisco와 fructose 1,6-bisphosphatase, sedoheptulose 1,7-bisphosphatase도 켜요(thioredoxin, stroma의 pH와 Mg²⁺). 모형은 ATP와 NADPH가 떨어지는 것만 넣었어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'Calvin cycle 3단계: 빛이나 CO₂를 끊어 보기',
    lead: '세 단계는 하나의 회로로 이어져 있어요. 빛이나 CO₂를 끊거나, 단계를 눌러 하나씩 막아 보세요. ribulose 1,5-bisphosphate(RuBP)와 3-phosphoglycerate(3-PG)의 양이 어떻게 바뀌는지 그래프에 그려져요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { x: BASE.slice(), light: true, co2: true, blk: [false, false, false], t: 0, hist: [], ev: [], dash: [0, 0, 0], pred: {}, sample: 0, v: [1, 2, 1, 1 / 3] };

  /* 회로 */
  ui.stage.classList.add('cs-two');
  const A = pane(ui.stage, '세 단계 (단계를 누르면 막거나 풀어요)', '0 0 440 320', 'Calvin cycle 세 단계');
  const v = A.svg;
  const C = [220, 170], RAD = 100;
  const at = (deg, r = RAD) => [C[0] + r * Math.cos((deg * Math.PI) / 180), C[1] + r * Math.sin((deg * Math.PI) / 180)];
  const arcD = (a0, a1, r = RAD) => { const [x0, y0] = at(a0, r), [x1, y1] = at(a1, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const SEG = [[-90 + 16, 30 - 16], [30 + 16, 150 - 16], [150 + 16, 270 - 16]];
  const LAB = [at(-30, RAD + 46), at(90, RAD + 34), at(210, RAD + 46)];
  const arcs = ST.map((x, i) => {
    const g = s('g', { class: 'cs-st', role: 'button', tabindex: 0, 'aria-label': `${x.name} 막기 또는 풀기` }, v);
    s('path', { d: arcD(...SEG[i]), class: 'cs-hit' }, g);
    const p = s('path', { d: arcD(...SEG[i]), class: 'cs-arc' }, g);
    const [ex, ey] = at(SEG[i][1]); const ang = SEG[i][1] + 90;
    const tip = s('path', { d: 'M-7 -5L2 0L-7 5', class: 'cs-tip', transform: `translate(${ex.toFixed(1)} ${ey.toFixed(1)}) rotate(${ang})` }, g);
    const t1 = s('text', { x: LAB[i][0], y: LAB[i][1] - 4, 'text-anchor': 'middle', class: 't-s t-b' }, g, x.name);
    const t2 = s('text', { x: LAB[i][0], y: LAB[i][1] + 12, 'text-anchor': 'middle', class: 't-s t-mute' }, g, x.enz);
    const go = () => blockStage(i);
    g.addEventListener('click', go);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    return { g, p, tip, t1, t2 };
  });
  /* 분자 웅덩이 */
  const NODE = [[at(-90), 'RuBP', 'C5'], [at(30), '3-PG', 'C3'], [at(150), 'triose P', 'C3']];
  const pools = NODE.map(([[x, y], name, c]) => {
    const g = s('g', { class: 'cs-pool' }, v);
    const ci = s('circle', { cx: x, cy: y, r: 20 }, g);
    s('text', { x, y: y - 1, 'text-anchor': 'middle', class: 't-s t-b' }, g, name);
    const n = s('text', { x, y: y + 13, 'text-anchor': 'middle', class: 't-s' }, g, '1.0');
    return { g, ci, n, c };
  });
  /* 들어오고 나가는 것 */
  const co2T = s('text', { x: 360, y: 52, 'text-anchor': 'middle', class: 't-s t-b cs-co2t' }, v, 'CO₂');
  const co2A = s('path', { d: 'M350 60L300 86', class: 'cs-in' }, v);
  ['① C5 + CO₂ → C6(불안정) → C3 × 2', '② C3 → C3 (ATP, NADPH로 환원)', '③ C3 × 5 → C5 × 3'].forEach((t, i) => s('text', { x: 220, y: 140 + i * 18, 'text-anchor': 'middle', class: 't-s t-mute' }, v, t));
  const outA = s('path', { d: 'M110 236L64 270', class: 'cs-out' }, v);
  s('text', { x: 58, y: 290, 'text-anchor': 'middle', class: 't-s t-mute' }, v, 'sucrose, starch');
  const sun = s('g', { class: 'cs-sun' }, v); s('circle', { cx: 400, cy: 284, r: 14 }, sun); s('text', { x: 400, y: 289, 'text-anchor': 'middle', class: 't-s t-b' }, sun, '빛');

  /* 그래프 */
  const B = pane(ui.stage, '양의 변화 (처음 = 1)', '0 0 440 320', 'RuBP와 3-PG의 시간 변화');
  const g = B.svg;
  const X0 = 44, X1 = 400, Y0 = 280, Y1 = 40, YMAX = 3.5, WIN = 30;
  const gy = (y) => Y0 - (Math.min(YMAX, y) / YMAX) * (Y0 - Y1);
  [0, 1, 2, 3].forEach((y) => { s('path', { d: `M${X0} ${gy(y)}H${X1}`, class: y === 1 ? 'cs-g1' : 'cs-gl' }, g); s('text', { x: X0 - 8, y: gy(y) + 4, 'text-anchor': 'end', class: 't-s t-mute' }, g, String(y)); });
  s('text', { x: (X0 + X1) / 2, y: 306, 'text-anchor': 'middle', class: 't-s t-mute' }, g, '시간 (모형, 최근 30초)');
  const evG = s('g', {}, g);
  const lines = [['cs-lr', 'RuBP'], ['cs-lp', '3-PG'], ['cs-lt', 'triose P']].map(([cls, name]) => ({ p: s('polyline', { class: 'cs-l ' + cls, points: '' }, g), t: s('text', { x: X1 + 4, y: 0, class: 't-s t-b ' + cls + 't' }, g, name) }));

  /* 예상해 보기 */
  const Q = h('div', { class: 'cs-q' }, ui.stage);
  h('div', { class: 'pa-cap' }, Q, '먼저 예상해 보기 (고르면 그대로 해 봐요)');
  const prow = PRED.map((p) => {
    const row = h('div', { class: 'cs-qr' }, Q);
    h('span', { class: 'cs-qq' }, row, p.q);
    const bs = OPT.map(([k, name]) => button(row, name, () => predict(p, k), 'chip'));
    return { p, row, bs };
  });

  const tl = tally(ui.root, [['r', 'RuBP'], ['p', '3-PG'], ['t', 'triose phosphate'], ['v', 'CO₂ 고정 속도'], ['a', 'ATP'], ['n', 'NADPH']]);
  ui.say.after(tl.el);
  const tLight = toggle(ui.ctl, '빛', true, (x) => { setLight(x, true); });
  const tCo2 = toggle(ui.ctl, 'CO₂', true, (x) => { setCo2(x, true); });
  button(ui.ctl, '처음으로', () => { reset(); say('처음 정상 상태로 되돌렸어요. 빛과 CO₂가 모두 있어요.', true); }, 'btn ghost sm');

  function mark(label) { st.ev.push({ t: st.t, label }); }
  function setLight(x, user) {
    if (st.light === x) return; st.light = x; tLight.set(x); mark(x ? '빛 켬' : '빛 끔');
    if (user) say(x ? '빛을 켰어요. ATP와 NADPH가 차면 ② 환원과 ③ 재생이 다시 돌아요.' : '빛을 껐어요. ATP와 NADPH가 줄어요. 어느 쪽이 쌓이는지 보세요.', true);
    draw(); kick();
  }
  function setCo2(x, user) {
    if (st.co2 === x) return; st.co2 = x; tCo2.set(x); mark(x ? 'CO₂ 넣음' : 'CO₂ 끊음');
    if (user) say(x ? 'CO₂를 다시 넣었어요. ① 고정이 ribulose 1,5-bisphosphate를 쓰기 시작해요.' : 'CO₂를 끊었어요. ① 고정만 멈춰요. 어느 쪽이 쌓이는지 보세요.', true);
    draw(); kick();
  }
  function blockStage(i) {
    st.blk[i] = !st.blk[i]; mark(`${ST[i].name} ${st.blk[i] ? '막음' : '풂'}`);
    say(st.blk[i] ? ST[i].blk : `${ST[i].name}을 다시 풀었어요. ${ST[i].info}`, true);
    draw(); kick();
  }
  function reset() {
    Object.assign(st, { x: BASE.slice(), light: true, co2: true, blk: [false, false, false], t: 0, hist: [], ev: [], sample: 0 });
    tLight.set(true); tCo2.set(true); evG.textContent = '';
    draw(); kick();
  }
  function predict(p, k) {
    reset();
    for (let i = 0; i < 90; i++) step(1 / 30);
    st.pred[p.k] = k;
    const row = prow.find((r) => r.p === p);
    row.bs.forEach((b, j) => b.setAttribute('aria-pressed', String(OPT[j][0] === k)));
    row.row.classList.remove('ok', 'no'); row.row.classList.add(k === p.a ? 'ok' : 'no');
    if (p.k === 'dark') setLight(false, false); else setCo2(false, false);
    const ans = OPT.find((o) => o[0] === p.a)[1];
    say(`${k === p.a ? '맞아요' : `답은 ‘${ans}’예요`}. ${p.why}`, true);
  }
  const f = (x, k) => x / (k + x);
  const NA = f(0.75, 0.3), NN = f(0.833, 0.3);
  function rates() {
    const [R, P, T, Am, N] = st.x;
    const v1 = st.blk[0] ? 0 : 1.5 * (st.co2 ? 1 : 0.02) * f(R, 0.5);
    const v2 = st.blk[1] ? 0 : (4 * f(P, 1) * f(Am, 0.3) * f(N, 0.3)) / (NA * NN);
    const v3 = st.blk[2] ? 0 : (2 * f(T, 0.6) * f(Am, 0.3)) / NA;
    return [v1, v2, v3, 0.5556 * T];
  }
  function step(dt) {
    const k = dt * 0.5;
    const [R, P, T, Am, N] = st.x;
    const [v1, v2, v3, vx] = rates();
    const L = st.light ? 1 : 0;
    st.x = [Math.max(0, R + (v3 - v1) * k), Math.max(0, P + (2 * v1 - v2) * k), Math.max(0, T + (v2 - (5 / 3) * v3 - vx) * k),
      Math.min(1, Math.max(0, Am + (L * 3 * (1 - Am) - 0.25 * (v2 + v3)) * k)), Math.min(1, Math.max(0, N + (L * 3 * (1 - N) - 0.25 * v2) * k))];
    st.v = [v1, v2, v3, vx];
    st.t += dt;
    st.sample += dt;
    if (st.sample >= 0.1) { st.sample = 0; st.hist.push([st.t, st.x[0] / BASE[0], st.x[1] / BASE[1], st.x[2] / BASE[2]]); while (st.hist.length && st.hist[0][0] < st.t - WIN - 1) st.hist.shift(); }
    if (!REDUCED) for (let i = 0; i < 3; i++) st.dash[i] = (st.dash[i] - [st.v[0], st.v[1] / 2, st.v[2]][i] * 40 * dt) % 1000;
  }
  function draw() {
    const [R, P, T, Am, N] = st.x;
    const rel = [R / BASE[0], P / BASE[1], T / BASE[2]];
    pools.forEach((q, i) => { set(q.ci, { r: (15 + 11 * Math.sqrt(Math.min(4, rel[i]))).toFixed(1) }); txt(q.n, rel[i].toFixed(2)); });
    const fl = [st.v[0], st.v[1] / 2, st.v[2]];
    arcs.forEach((a, i) => {
      const w = st.blk[i] ? 2 : 2 + 4 * Math.min(1.5, fl[i]);
      a.p.style.strokeWidth = w.toFixed(1); a.p.style.strokeDashoffset = REDUCED ? '' : st.dash[i].toFixed(1);
      a.g.classList.toggle('blk', st.blk[i]); a.g.classList.toggle('idle', !st.blk[i] && fl[i] < 0.05);
      txt(a.t2, st.blk[i] ? '막음' : ST[i].enz);
    });
    co2T.classList.toggle('off', !st.co2); co2A.classList.toggle('off', !st.co2);
    const atpLow = Am < 0.3;
    arcs.forEach((a, i) => { if (i) a.t2.classList.toggle('cs-low', atpLow && !st.blk[i]); });
    sun.classList.toggle('off', !st.light);
    outA.style.strokeWidth = (1.5 + 6 * Math.min(1, st.v[3])).toFixed(1);
    /* 그래프 */
    const t1 = Math.max(WIN, st.t), t0 = t1 - WIN;
    const gx = (t) => X0 + ((t - t0) / WIN) * (X1 - X0);
    const last = st.hist[st.hist.length - 1];
    const ys = lines.map((ln, i) => {
      const pts = st.hist.filter((q) => q[0] >= t0).map((q) => `${gx(q[0]).toFixed(1)},${gy(q[i + 1]).toFixed(1)}`);
      set(ln.p, { points: pts.join(' ') });
      return [i, last ? gy(last[i + 1]) + 4 : -20];
    });
    /* 이름표가 겹치지 않게 13px 간격, 바닥(축 이름) 위로 */
    ys.sort((a, b) => b[1] - a[1]);
    ys[0][1] = Math.min(ys[0][1], Y0 + 4);
    for (let j = 1; j < ys.length; j++) if (ys[j - 1][1] - ys[j][1] < 13) ys[j][1] = ys[j - 1][1] - 13;
    ys.forEach(([i, y]) => set(lines[i].t, { x: last ? gx(last[0]) + 5 : -99, y }));
    evG.textContent = '';
    st.ev.filter((e) => e.t >= t0).forEach((e, j) => { const x = gx(e.t); s('path', { d: `M${x.toFixed(1)} ${Y1 - 6}V${Y0}`, class: 'cs-ev' }, evG); s('text', { x: x + 3, y: Y1 - 10 + (j % 2) * 12, class: 't-s t-mute' }, evG, e.label); });
    tl.set('r', rel[0].toFixed(2), '처음 1'); tl.set('p', rel[1].toFixed(2), '처음 1'); tl.set('t', rel[2].toFixed(2), '처음 1');
    tl.set('v', `${Math.round(st.v[0] * 100)}%`, '처음 100%'); tl.set('a', `${Math.round((Am / BASE[3]) * 100)}%`, '빛이 채움'); tl.set('n', `${Math.round((N / BASE[4]) * 100)}%`, '빛이 채움');
    const b = st.blk.map((x, i) => (x ? ST[i].name : '')).filter(Boolean);
    txt(ui.meta, `빛 ${st.light ? '켜짐' : '꺼짐'} · CO₂ ${st.co2 ? '있음' : '없음'} · 막은 단계 ${b.length ? b.join(', ') : '없음'}`);
  }
  lp = loop(root, (dt) => { step(dt); draw(); return true; });
  draw();
  say('빛을 끄거나 CO₂를 끊기 전에 아래에서 먼저 예상해 보세요. 단계를 누르면 그 단계만 막을 수 있어요.', true);
  return { destroy() { lp.stop(); }, _st: st, _step: (sec) => { for (let i = 0; i < sec * 30; i++) step(1 / 30); draw(); }, _rel: () => st.x.slice(0, 3).map((x, i) => x / BASE[i]) };
}

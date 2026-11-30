/* 19.2b 세균 reaction center와 cyclic flow: 빛을 비춰 전자를 한 바퀴 돌리고 proton gradient 만들기
   전자: P960 →(약 3 ps) BPh →(약 200 ps) QA → QB. photon 2개와 cytoplasm H⁺ 2개 → QH₂ → Q pool
   → cytochrome bc1(H⁺를 막 바깥쪽으로) → cytochrome c2 → reaction center의 cytochrome subunit(C) → P960⁺ (cyclic)
   QA를 빼면 BPh⁻의 전자가 약 10 ns 뒤 P960⁺로 되돌아간다(재결합). 슬라이드 6 p.4–6 */
import { s, set, lerp, txt, loop, card, pane, button, toggle, parts, sayer, tally, movers, token, scheduler } from './kit.js';

const P = {
  P: [104, 138], Ps: [104, 120], BPh: [122, 170], QA: [146, 194], QB: [182, 198], Q: [236, 168],
  bc1: [316, 160], c2bc: [316, 92], c2C: [176, 90], C: [124, 92],
};
const OUT = Array.from({ length: 20 }, (_, i) => [214 + (i % 10) * 20, 30 + ((i / 10) | 0) * 26]);

const NOTES = [
  '전자 순서와 부품(P960, BPh, QA, QB, Q pool, cytochrome bc1, cytochrome c2, cytochrome subunit C)은 슬라이드 6 p.4–6(Figure 19.10, 19.11) 그대로예요.',
  '시간은 Rhodobacter sphaeroides에서 잰 값이에요. P960* → BPh 약 3 ps, BPh⁻ → QA 약 200 ps, QA가 없을 때 BPh⁻ → P960⁺ 재결합 약 10 ns예요. 정방향이 약 100배 빨라서 보통은 되돌아가지 않아요. 슬라이드의 질문 “BPh⁻ → P960⁺ 전달이 가능한가?”의 답이에요.',
  'QB는 cytoplasm에서 H⁺ 2개를 받고, cytochrome bc1은 H⁺를 막 바깥쪽으로 내보내요. 슬라이드 문장(p.6)은 “pumped out to the cytoplasm”이지만, 그림(Figure 19.11)처럼 받는 쪽과 내보내는 쪽이 달라야 gradient가 생겨요.',
  'cytochrome bc1은 Complex III처럼 QH₂ 하나에 H⁺ 4개를 막 바깥쪽으로 내보내게 했어요(Q cycle). 세균의 H⁺ 수와 ATP 수는 수업에서 다루지 않아서, ATP는 엽록체처럼 H⁺ 4개당 1개로 셌어요.',
  'antimycin A는 18장 Complex III의 억제제예요. 같은 계열인 cytochrome bc1도 막아서, 막히면 전자가 돌아오지 못해 cyclic flow가 멈추는 것을 보여 주려고 넣었어요.',
];
const MSG = {
  start: 'P960에 빛을 비춰 보세요. 전자가 BPh, QA, QB를 지나 QH₂가 되고, cytochrome bc1과 cytochrome c2를 거쳐 P960으로 돌아와요(cyclic).',
  photon: '빛을 받은 P960의 전자가 약 3 ps 만에 bacteriopheophytin으로, 약 200 ps 만에 QA로 넘어갔어요. 전자를 잃은 P960⁺는 cytochrome subunit의 전자로 다시 채워져요.',
  recomb: 'QA로 갈 수 없어 BPh⁻의 전자가 약 10 ns 뒤 P960⁺로 되돌아갔어요. 빛 에너지는 열로 흩어지고 남는 것이 없어요.',
  qh2: 'QB가 전자 2개와 cytoplasm의 H⁺ 2개를 받아 QH₂가 됐어요. photon 2개 = QH₂ 1개예요.',
  bc1: 'cytochrome bc1이 QH₂를 Q로 산화하며 H⁺를 막 바깥쪽으로 내보냈어요. 전자 2개는 cytochrome c2로 가요.',
  back: 'cytochrome c2가 전자를 reaction center의 cytochrome subunit(C)에 돌려줬어요. 전자가 한 바퀴 돌았어요(cyclic).',
  wait: 'P960⁺가 아직 전자를 받지 못해 빛을 써도 전자를 낼 수 없어요. cytochrome subunit(C)에 남은 전자가 없어요.',
  anti: 'antimycin A가 cytochrome bc1을 막았어요. QH₂가 쌓이고 전자가 P960으로 돌아오지 못해, 곧 빛을 받아도 쓰지 못해요.',
  antiOff: 'antimycin A를 뺐어요. 쌓인 QH₂가 다시 cytochrome bc1로 가요.',
  qaOff: 'QA를 뺐어요. 이제 BPh⁻의 전자가 갈 곳이 없어요.',
  qaOn: 'QA를 다시 넣었어요.',
  atp: '막 바깥쪽의 H⁺가 ATP synthase를 지나 cytoplasm으로 돌아오며 ATP를 만들었어요. 물을 쓰지 않으니 O₂도, 전자가 돌아오니 NADPH도 없어요.',
  reset: '처음 모습으로 되돌렸어요.',
};

export function mount(root) {
  const ui = card(root, {
    title: '세균 reaction center: 전자를 한 바퀴 돌려 proton gradient 만들기',
    lead: '빛을 비출 때마다 P960의 전자 하나가 QB까지 가요. photon 2개면 QH₂ 하나가 생기고, QH₂의 전자는 cytochrome bc1과 cytochrome c2를 거쳐 P960으로 돌아오며 H⁺를 막 바깥쪽에 쌓아요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { qaOut: false, anti: false };
  const init = () => Object.assign(st, { p: 'red', bph: 0, qa: 0, qb: 0, qRed: 0, c2Red: 1, c2Ox: 2, heme: 2, hPend: 0, ph: 0, qh2: 0, out: 0, cyt: 0, cyc: 0, rec: 0, atp: 0, busy: {}, light: false });
  init();

  const V = pane(ui.stage, '세균의 막 (Figure 19.11처럼)', '0 0 500 340', '세균 막: reaction center, Q pool, cytochrome bc1, cytochrome c2, ATP synthase');
  const sv = V.svg;
  s('rect', { x: 0, y: 0, width: 500, height: 112, class: 'zs-lum', 'data-part': 'out' }, sv);
  s('text', { x: 8, y: 16, class: 't-s t-b t-mute' }, sv, '막 바깥쪽 (periplasm)');
  s('text', { x: 8, y: 332, class: 't-s t-b t-mute' }, sv, 'cytoplasm');
  const mem = s('g', { 'data-part': 'mem' }, sv);
  s('rect', { x: 0, y: 112, width: 500, height: 110, class: 'mem' }, mem);
  let tk = ''; for (let x = 6; x < 500; x += 14) tk += `M${x} 116v32M${x} 218v-32`;
  s('path', { d: tk, class: 'lipid' }, mem);
  // reaction center
  s('rect', { x: 36, y: 104, width: 170, height: 126, rx: 20, class: 'zs-cx pk', 'data-part': 'rc' }, sv);
  s('rect', { x: 62, y: 72, width: 118, height: 36, rx: 12, class: 'br-c pk', 'data-part': 'C' }, sv);
  s('text', { x: 72, y: 66, class: 't-s t-b', 'data-part': 'C' }, sv, 'C (heme 4)');
  const hemes = [0, 1, 2, 3].map((i) => s('rect', { x: 76 + i * 24, y: 82, width: 16, height: 16, rx: 4, class: 'br-heme', 'data-part': 'C' }, sv));
  s('rect', { x: 52, y: 230, width: 138, height: 26, rx: 10, class: 'zs-box pk', 'data-part': 'H' }, sv);
  s('text', { x: 121, y: 248, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'H' }, sv, 'H subunit');
  s('text', { x: 52, y: 222, class: 't-s t-b t-mute', 'data-part': 'rc' }, sv, 'L, M');
  const pair = s('g', { 'data-part': 'P' }, sv);
  s('ellipse', { cx: P.P[0] - 7, cy: P.P[1], rx: 9, ry: 15, class: 'br-p' }, pair); s('ellipse', { cx: P.P[0] + 7, cy: P.P[1], rx: 9, ry: 15, class: 'br-p' }, pair);
  const pT = s('text', { x: P.P[0] - 22, y: P.P[1] + 4, 'text-anchor': 'end', class: 't-s t-b', 'data-part': 'P' }, sv, 'P960');
  const node = (k, label, part, dx = 12) => { s('circle', { cx: P[k][0], cy: P[k][1], r: 9, class: 'zs-node pk', 'data-part': part }, sv); return s('text', { x: P[k][0] + dx, y: P[k][1] + 4, class: 't-s t-b', 'data-part': part }, sv, label); };
  node('BPh', 'BPh', 'BPh', -40); const qaT = node('QA', 'QA', 'QA', -32); node('QB', 'QB', 'QB', 12);
  const qaX = s('path', { d: `M${P.QA[0] - 9} ${P.QA[1] - 9}l18 18M${P.QA[0] + 9} ${P.QA[1] - 9}l-18 18`, class: 's-red', visibility: 'hidden' }, sv);
  s('ellipse', { cx: P.Q[0], cy: P.Q[1], rx: 26, ry: 16, class: 'br-q pk', 'data-part': 'Q' }, sv);
  const qT = s('text', { x: P.Q[0], y: P.Q[1] + 4, 'text-anchor': 'middle', class: 't-s t-b', 'data-part': 'Q' }, sv, 'Q pool');
  s('rect', { x: 276, y: 106, width: 80, height: 122, rx: 18, class: 'zs-cx pk', 'data-part': 'bc1' }, sv);
  s('text', { x: 316, y: 170, 'text-anchor': 'middle', class: 't-m t-b', 'data-part': 'bc1' }, sv, 'bc1');
  const antiG = s('g', { class: 'zs-tag', visibility: 'hidden', 'data-part': 'anti' }, sv);
  s('rect', { x: 278, y: 194, width: 76, height: 19, rx: 9 }, antiG); s('text', { x: 316, y: 208, 'text-anchor': 'middle' }, antiG, 'antimycin A');
  const c2 = [[P.c2bc[0] - 26, P.c2bc[1] - 4], [P.c2bc[0] + 4, P.c2bc[1] - 16], [P.c2C[0] + 34, P.c2C[1] - 10]].map(([x, y]) => token(sv, 'c2', 'br-c2', x, y, 12));
  c2.forEach((e) => set(e, { 'data-part': 'c2' }));
  // ATP synthase(F1은 cytoplasm 쪽)
  const as = s('g', { 'data-part': 'atps' }, sv);
  s('rect', { x: 410, y: 116, width: 44, height: 100, rx: 12, class: 'zs-cx pk' }, as);
  s('rect', { x: 427, y: 214, width: 10, height: 24, rx: 4, class: 'zs-cx' }, as);
  s('ellipse', { cx: 432, cy: 262, rx: 30, ry: 26, class: 'zs-cx pk' }, as);
  s('text', { x: 432, y: 266, 'text-anchor': 'middle', class: 't-s t-b' }, as, 'F1');
  s('text', { x: 432, y: 170, 'text-anchor': 'middle', class: 't-s t-b' }, as, 'F0');
  const atpT = s('text', { x: 432, y: 312, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, sv, '');
  // 빛
  const beam = s('g', { class: 'zs-beam br-beam', role: 'button', tabindex: 0, 'aria-label': 'P960에 빛 비추기', 'data-fire': '1' }, sv);
  s('path', { d: 'M22 30l26 32h-14l26 36', class: 'br-bolt' }, beam);
  s('rect', { x: 10, y: 20, width: 70, height: 84, class: 'zs-hit' }, beam);
  s('text', { x: 18, y: 44, class: 't-s t-b' }, beam, '빛');
  const dotG = s('g', {}, sv), outG = s('g', {}, sv), fly = s('g', {}, sv);

  const tl = tally(ui.root, [['ph', 'photon'], ['qh2', 'QH₂'], ['cyc', '돌아온 전자'], ['out', '막 바깥 H⁺'], ['atp', 'ATP'], ['rec', '되돌아간 전자']]);
  ui.say.after(tl.el);

  button(ui.ctl, '빛 비추기', () => fire(true), 'btn sm');
  const tLight = toggle(ui.ctl, '빛 계속', false, (v) => { st.light = v; kick(); });
  toggle(ui.ctl, 'QA 빼기', false, (v) => { st.qaOut = v; say(v ? MSG.qaOff : MSG.qaOn, true); draw(); kick(); });
  toggle(ui.ctl, 'antimycin A', false, (v) => { st.anti = v; say(v ? MSG.anti : MSG.antiOff, true); draw(); kick(); });
  button(ui.ctl, '처음으로', () => { mv.clear(); fly.textContent = ''; const k = { qaOut: st.qaOut, anti: st.anti }; init(); Object.assign(st, k); tLight.set(false); say(MSG.reset, true); draw(); });

  const e1 = (pts, o = {}) => {
    const el = token(fly, o.label || 'e⁻', o.cls || 'el', pts[0][0], pts[0][1], o.r || 7);
    const segs = pts.length - 1;
    mv.add(el, (t) => { const k = Math.min(segs - 1e-6, t * segs), i = Math.floor(k), f = k - i; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; }, (o.dur || 0.25) * segs, { delay: o.delay || 0, fade: o.fade, done: o.done });
    kick();
  };
  const hp = (a, b, n = 1, o = {}) => { for (let k = 0; k < n; k++) mv.add(token(fly, 'H⁺', 'hp', a[0], a[1], 8), [a[0] + k * 10, a[1]], [b[0] + k * 10, b[1]], o.dur || 0.6, { delay: (o.delay || 0) + k * 0.12, fade: true }); kick(); };
  const auto = () => st.light;

  const can = () => st.p === 'red' && !st.busy.bph;
  function fire(user) {
    beam.classList.remove('lit'); void beam.getBoundingClientRect(); beam.classList.add('lit');
    if (st.p !== 'red' || st.busy.bph) { if (user) say(MSG.wait, true); return false; }
    st.p = 'ox'; st.busy.bph = true; st.ph += 1;
    const closed = st.qaOut || st.qa;
    if (closed) {
      e1([P.P, P.Ps, P.BPh], { dur: 0.25, done: () => {
        e1([P.BPh, P.P], { dur: 0.5, delay: 0.5, done: () => { st.p = 'red'; st.busy.bph = false; st.rec += 1; draw(); } });
      } });
      if (user || auto()) say(MSG.recomb);
    } else {
      e1([P.P, P.Ps, P.BPh, P.QA], { dur: 0.22, done: () => { st.qa = 1; st.busy.bph = false; draw(); } });
      if (user) say(MSG.photon);
    }
    draw();
    return true;
  }
  const sched = scheduler([
    { id: 'heme', gap: 0.15, when: () => st.p === 'ox' && st.heme > 0 && !st.busy.bph && !st.busy.heme, run: () => {
      st.heme -= 1; st.busy.heme = true;
      e1([[P.C[0] + 12, P.C[1]], P.P], { dur: 0.4, done: () => { st.p = 'red'; st.busy.heme = false; draw(); } });
    } },
    { id: 'qaqb', gap: 0.15, when: () => st.qa && st.qb < 2 && !st.busy.qb, run: () => {
      st.qa = 0; st.busy.qb = true;
      e1([P.QA, P.QB], { dur: 0.35, done: () => { st.qb += 1; st.busy.qb = false; draw(); } });
    } },
    { id: 'qh2', gap: 0.2, when: () => st.qb === 2 && !st.busy.qb, run: () => {
      st.qb = 0; st.busy.qb = true;
      hp([186, 300], [186, 206], 2, { dur: 0.5 });
      e1([P.QB, P.Q], { label: 'QH₂', cls: 'mol', r: 11, dur: 0.6, delay: 0.5, done: () => { st.qRed += 1; st.qh2 += 1; st.busy.qb = false; draw(); } });
      if (!auto()) say(MSG.qh2);
    } },
    { id: 'bc1', gap: 0.3, when: () => st.qRed > 0 && st.c2Ox >= 2 && !st.anti && !st.busy.bc1, run: () => {
      st.qRed -= 1; st.c2Ox -= 2; st.busy.bc1 = true;
      e1([P.Q, P.bc1], { label: 'QH₂', cls: 'mol', r: 11, dur: 0.6 });
      hp([300, 300], [300, 214], 2, { delay: 0.3, dur: 0.5 });
      const spot = OUT[Math.min(OUT.length - 1, st.hPend)];
      hp([304, 120], spot, 2, { delay: 0.6 }); hp([326, 260], [spot[0] + 20, spot[1]], 2, { delay: 0.8, dur: 0.9 });
      e1([P.bc1, P.c2bc], { dur: 0.4, delay: 0.7 });
      e1([P.bc1, P.c2bc], { dur: 0.4, delay: 0.9, done: () => { st.c2Red += 2; st.hPend += 4; st.out += 4; st.busy.bc1 = false; draw(); } });
      if (!auto()) say(MSG.bc1);
    } },
    { id: 'c2', gap: 0.25, when: () => st.c2Red > 0 && st.heme < 4 && !st.busy.c2, run: () => {
      st.c2Red -= 1; st.busy.c2 = true;
      e1([P.c2bc, P.c2C, [P.C[0] + 40, P.C[1]]], { label: 'c2', cls: 'br-c2', r: 12, dur: 0.45, done: () => { st.heme += 1; st.c2Ox += 1; st.cyc += 1; st.busy.c2 = false; draw(); } });
      if (!auto()) say(MSG.back);
    } },
    { id: 'atp', gap: 0.3, when: () => st.hPend >= 4 && !st.busy.atp, run: () => {
      st.hPend -= 4; st.busy.atp = true;
      hp([426, 60], [426, 250], 4, { dur: 0.7 });
      const a = token(fly, 'ATP', 'mol', 432, 262, 12);
      mv.add(a, [432, 262], [432, 300], 0.6, { delay: 0.9, fade: true, done: () => { st.atp += 1; st.busy.atp = false; draw(); } });
      if (!auto()) say(MSG.atp);
    } },
    { id: 'light', gap: 0.7, when: () => st.light, run: () => { if (can()) fire(false); } },
  ]);

  function draw() {
    dotG.textContent = '';
    const dot = (x, y) => s('circle', { cx: x, cy: y, r: 3.8, class: 'zs-e' }, dotG);
    if (st.p === 'red') dot(P.P[0], P.P[1]);
    if (st.qa) dot(P.QA[0], P.QA[1]);
    for (let i = 0; i < st.qb; i++) dot(P.QB[0] - 4 + i * 8, P.QB[1]);
    hemes.forEach((e, i) => e.classList.toggle('on', i < st.heme));
    txt(pT, st.p === 'red' ? 'P960' : 'P960⁺'); pT.classList.toggle('t-red', st.p !== 'red');
    pair.classList.toggle('ox', st.p !== 'red');
    txt(qT, st.qRed ? `QH₂ ${st.qRed}` : 'Q pool');
    set(qaX, { visibility: st.qaOut ? 'visible' : 'hidden' }); qaT.classList.toggle('t-red', st.qaOut);
    set(antiG, { visibility: st.anti ? 'visible' : 'hidden' });
    c2.forEach((e, i) => e.classList.toggle('on', i < st.c2Red));
    while (outG.childNodes.length > Math.min(OUT.length, st.hPend)) outG.lastChild.remove();
    while (outG.childNodes.length < Math.min(OUT.length, st.hPend)) { const i = outG.childNodes.length; token(outG, 'H⁺', 'hp', OUT[i][0], OUT[i][1], 8); }
    txt(atpT, st.atp ? `ATP ${st.atp}` : '');
    beam.classList.toggle('ready', can());
    tl.set('ph', st.ph); tl.set('qh2', st.qh2, 'photon 2개에 1'); tl.set('cyc', st.cyc, 'c2 → C → P960'); tl.set('out', st.out); tl.set('atp', st.atp, 'H⁺ 4개당 1로 셈'); tl.set('rec', st.rec, '열로 흩어짐');
    txt(ui.meta, `P960 ${st.p === 'red' ? '중성' : '⁺'} · QA ${st.qa} · QB ${st.qb} · QH₂ ${st.qRed} · 환원된 c2 ${st.c2Red} · 전자 있는 heme ${st.heme}/4 · 막 바깥에 남은 H⁺ ${st.hPend}`);
  }

  lp = loop(root, (dt) => { const b = mv.tick(dt), a = sched.tick(dt); draw(); return a || b || st.light; });
  const onFire = (e) => { if (!e.target.closest('[data-fire]')) return; if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); fire(true); kick(); };
  sv.addEventListener('click', onFire); sv.addEventListener('keydown', onFire);

  parts(sv, ui.info, {
    P: ['P960 (special pair)', 'bacteriochlorophyll b 두 개예요. 960 nm까지 빛을 받아 들뜨면 전자를 내놓고 P960⁺가 돼요.'],
    BPh: ['bacteriopheophytin (BPh)', 'Mg²⁺ 대신 H⁺ 2개를 가진 bacteriochlorophyll이에요. P960*의 전자를 약 3 ps 만에 받아요(charge separation).'],
    QA: ['QA (단단히 붙은 quinone)', 'BPh⁻의 전자를 약 200 ps 만에 받아요. 되돌아가는 길(약 10 ns)보다 훨씬 빨라 전자가 앞으로 가요.'],
    QB: ['QB (움직이는 quinone)', '전자 2개와 cytoplasm의 H⁺ 2개를 받아 QH₂가 되어 Q pool로 떠나요.'],
    Q: ['quinone pool', '막 안의 quinone들이에요. QH₂는 여기서 cytochrome bc1로 가요.'],
    bc1: ['cytochrome bc1', 'Complex III와 같은 역할이에요. QH₂를 Q로 산화하며 H⁺를 막 바깥쪽으로 내보내고, 전자는 cytochrome c2에 넘겨요.'],
    c2: ['cytochrome c2', '막 바깥쪽을 돌아다니며 bc1의 전자를 reaction center의 cytochrome subunit(C)으로 날라요. 진하게 칠한 것이 전자를 가진 것이에요.'],
    C: ['cytochrome subunit (C)', 'c-type heme 4개를 가진 subunit이에요. P960⁺에 전자를 채워 줘요. 칠한 칸이 전자를 가진 heme이에요.'],
    H: ['H subunit', '막관통 helix 하나를 가진 subunit이에요.'],
    rc: ['reaction center (L, M, H, C)', 'L과 M(막관통 helix 5개씩)이 P960, BPh, QA, QB를 잡고 있어요.'],
    atps: ['ATP synthase', '막 바깥쪽에 쌓인 H⁺가 cytoplasm으로 돌아오며 cytoplasm 쪽에서 ATP를 만들어요.'],
    mem: ['세균의 막', 'H⁺가 그냥 지나가지 못해 막 바깥쪽과 cytoplasm의 차이가 유지돼요.'],
    out: ['막 바깥쪽', 'cytochrome bc1이 내보낸 H⁺가 쌓이는 곳이에요.'],
    anti: ['antimycin A', 'Complex III와 cytochrome bc1을 막는 억제제예요(18장).'],
  });

  draw();
  say(MSG.start, true);
  return { destroy() { lp.stop(); sv.removeEventListener('click', onFire); sv.removeEventListener('keydown', onFire); }, _st: st };
}

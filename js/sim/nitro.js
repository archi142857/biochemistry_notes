/* 24.1a nitrogenase complex: 환원된 ferredoxin의 전자를 하나씩 보내 N₂를 NH₃로
   - 전자 하나: Fd → reductase(Fe protein, 4Fe-4S) → ATP 2개를 붙잡고 nitrogenase(MoFe protein)에 붙어 가수분해 → P-cluster → FeMo-cofactor
   - N₂ + 8 e⁻ + 8 H⁺ + 16 ATP → 2 NH₃ + H₂ + 16 ADP + 16 Pi (슬라이드 9 p.3)
   - 전자 4개가 모이면 N₂가 앉으며 H₂가 나간다(현재 모형). 8개째에 NH₃ 둘
   - ATP를 빼면 전자가 reductase에서 멈춘다: activation barrier만 높고 ΔG는 그대로(슬라이드 문장)
   - O₂를 넣으면 전자가 O₂로 새고, 세 번 새면 효소가 망가진다 */
import { s, set, txt, lerp, loop, card, pane, button, toggle, sayer, tally, movers, token, parts, REDUCED } from './kit.js';

const NOTES = [
  '반응식과 숫자는 슬라이드 9 p.2–3 그대로예요: 원리상 N₂ + 6 e⁻ + 6 H⁺ → 2 NH₃, 실제로는 H₂가 적어도 1 mol 함께 생겨 N₂ + 8 e⁻ + 8 H⁺ + 16 ATP → 2 NH₃ + H₂ + 16 ADP + 16 Pi. 전자 8개는 환원된 ferredoxin 8개(하나에 전자 하나)에서 와요.',
  'ATP의 역할은 슬라이드 문장대로 그렸어요: activation barrier를 낮춰 kinetically feasible하게 할 뿐 N₂ 환원을 favorable하게 만드는 것이 아니에요. 오른쪽 그림에서 ATP를 켜고 꺼도 처음과 끝의 높이(ΔG)는 그대로예요. 1111 녹음의 ‘unfavorable에서 favorable로’는 답안에 쓰지 않아요.',
  '교과서 이름: reductase = Fe protein(같은 사슬 둘, 가운데 4Fe-4S cluster, 사슬마다 ATP 하나), nitrogenase = MoFe protein(P-cluster 8Fe-7S, FeMo-cofactor MoFe₇S₉C와 homocitrate). 전자 하나를 넘길 때마다 Fe protein이 붙었다 떨어지며 ATP 2개를 가수분해해요.',
  'H₂가 나오는 때: 전자 4개가 모인 FeMo-cofactor에 N₂가 앉으면서 H₂가 빠져나간다는 것이 지금의 모형이에요(Lowe–Thorneley 모형, Hoffman 등 2014). 슬라이드에는 ‘적어도 H₂ 1 mol’까지만 있어요. NH₃ 둘이 나오는 순서는 아직 연구 중이라 그림에서는 8번째 전자 뒤에 함께 나오게 했어요.',
  'O₂: 수업(1116)에서는 O₂가 전자를 쉽게 받아 N₂와 전자를 두고 경쟁한다고 설명했어요(답안은 이 설명으로). 실제로는 O₂가 Fe–S cluster를 산화시켜 효소가 망가지기도 해요. 그림에서는 전자가 세 번 새면 망가지게 했어요(모형). 콩과 식물 뿌리혹은 leghemoglobin이 O₂를 붙잡아 자유 O₂를 낮게 둬요(교과서).',
];

const FD = Array.from({ length: 8 }, (_, i) => [36, 66 + i * 27]);
const CLU = [150, 206];                       // reductase의 4Fe-4S
const SITE = [[136, 124], [164, 124]];        // ATP 자리
const DOCK = 66;                              // 붙을 때 오른쪽으로
const PC = [298, 176], FEMO = [366, 176];

export function mount(root) {
  const ui = card(root, {
    title: 'nitrogenase complex: 전자 하나에 ATP 2개',
    lead: '환원된 ferredoxin을 누르거나 ‘전자 하나 보내기’를 눌러 전자를 하나씩 보내 보세요. N₂ 하나가 NH₃ 둘이 되려면 전자 몇 개와 ATP 몇 개가 드는지 세어 보고, ATP와 O₂를 바꿔 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { fd: 8, sent: 0, atp: 0, e: 0, nh3: 0, h2: 0, lost: 0, n2: false, redE: false, atpOn: true, o2: false, dead: false, phase: 'idle', queue: 0, curve: 1 };

  /* 왼쪽: 복합체 */
  const A = pane(ui.stage, 'ferredoxin → reductase → nitrogenase', '0 0 440 300', 'nitrogenase complex의 전자 흐름');
  const v = A.svg;
  s('text', { x: 36, y: 40, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'ferredoxin');
  s('text', { x: 36, y: 53, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '(환원)');
  const fdG = s('g', { 'data-part': 'fd' }, v);
  const fds = FD.map(([x, y], i) => {
    const g = s('g', { class: 'nf-fd on', 'data-i': i }, fdG);
    s('circle', { cx: x, cy: y, r: 11 }, g);
    s('text', { x, y: y + 3.5, 'text-anchor': 'middle', class: 't-s t-b' }, g, 'Fd');
    return g;
  });
  // ATP가 오는 곳
  s('text', { x: 150, y: 30, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, 'ATP');
  s('path', { d: 'M150 36V52', class: 's-mute s-dash' }, v);
  // reductase
  const red = s('g', { class: 'nf-red', 'data-part': 'red' }, v);
  s('path', { d: 'M150 112C122 104 104 126 106 162C108 196 124 214 150 214Z', class: 'nf-lobe pk' }, red);
  s('path', { d: 'M150 112C178 104 196 126 194 162C192 196 176 214 150 214Z', class: 'nf-lobe pk' }, red);
  const sites = SITE.map(([x, y]) => s('rect', { x: x - 9, y: y - 7, width: 18, height: 14, rx: 4, class: 'nf-site', 'data-part': 'atp' }, red));
  const fe4 = s('g', { 'data-part': 'fe4s' }, red);
  s('rect', { x: CLU[0] - 9, y: CLU[1] - 9, width: 18, height: 18, rx: 3, class: 'nf-clu pk' }, fe4);
  s('text', { x: CLU[0], y: CLU[1] + 22, 'text-anchor': 'middle', class: 't-s t-mute' }, fe4, '4Fe-4S');
  s('text', { x: 150, y: 162, 'text-anchor': 'middle', class: 't-s t-b' }, red, 'reductase');
  s('text', { x: 150, y: 176, 'text-anchor': 'middle', class: 't-s t-mute' }, red, '(Fe protein)');
  const redE = s('circle', { cx: CLU[0], cy: CLU[1], r: 5, class: 'nf-redE' }, red);
  // nitrogenase
  const mo = s('g', { class: 'nf-mo', 'data-part': 'mo' }, v);
  s('rect', { x: 262, y: 72, width: 164, height: 200, rx: 26, class: 'nf-body pk' }, mo);
  s('text', { x: 344, y: 96, 'text-anchor': 'middle', class: 't-s t-b' }, mo, 'nitrogenase');
  s('text', { x: 344, y: 110, 'text-anchor': 'middle', class: 't-s t-mute' }, mo, '(MoFe protein)');
  const pc = s('g', { 'data-part': 'pc' }, mo);
  s('rect', { x: PC[0] - 10, y: PC[1] - 10, width: 20, height: 20, rx: 3, class: 'nf-clu pk' }, pc);
  s('text', { x: PC[0], y: PC[1] + 26, 'text-anchor': 'middle', class: 't-s t-mute' }, pc, 'P-cluster');
  const fm = s('g', { 'data-part': 'femo' }, mo);
  const dots = Array.from({ length: 8 }, (_, i) => { const a = (90 - i * 45) * Math.PI / 180; return s('circle', { cx: FEMO[0] + 27 * Math.cos(a), cy: FEMO[1] - 27 * Math.sin(a), r: 4.2, class: 'nf-dot' }, fm); });
  s('circle', { cx: FEMO[0], cy: FEMO[1], r: 15, class: 'nf-femo pk' }, fm);
  s('text', { x: FEMO[0], y: FEMO[1] + 4, 'text-anchor': 'middle', class: 't-s t-b' }, fm, 'Mo');
  s('text', { x: FEMO[0], y: FEMO[1] + 46, 'text-anchor': 'middle', class: 't-s t-mute' }, fm, 'FeMo-cofactor');
  const subT = s('text', { x: FEMO[0] - 22, y: FEMO[1] + 62, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, mo, '');
  const subT2 = s('text', { x: FEMO[0] - 22, y: FEMO[1] + 76, 'text-anchor': 'middle', class: 't-s t-mute' }, mo, '');
  s('path', { d: `M${PC[0] + 12} ${PC[1]}H${FEMO[0] - 32}`, class: 's-mute s-dash' }, mo);
  // O₂
  const o2g = s('g', { class: 'nf-o2', 'data-part': 'o2' }, v);
  s('ellipse', { cx: 232, cy: 40, rx: 34, ry: 20, class: 'nf-cloud' }, o2g);
  s('text', { x: 232, y: 44, 'text-anchor': 'middle', class: 't-s t-b t-ok' }, o2g, 'O₂');
  const deadT = s('text', { x: 344, y: 132, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, '');
  const fly = s('g', {}, v);

  /* 오른쪽: 에너지 그림 */
  const B = pane(ui.stage, 'N₂ 환원의 에너지 (ATP를 켜고 꺼 보기)', '0 0 440 300', '반응 진행에 따른 자유 에너지');
  const ev = B.svg;
  s('path', { d: 'M44 24V270H428', class: 's-thin' }, ev);
  s('text', { x: 30, y: 150, 'text-anchor': 'middle', class: 't-s t-mute', transform: 'rotate(-90 30 150)' }, ev, '자유 에너지');
  s('text', { x: 236, y: 290, 'text-anchor': 'middle', class: 't-s t-mute' }, ev, '반응 진행');
  const YS = 132, YE = 200, PEAK = [40, 94], XP = 232;
  const curve = (yp) => `M56 ${YS}H140C178 ${YS} 196 ${yp} ${XP} ${yp}C268 ${yp} 286 ${YE} 324 ${YE}H420`;
  const ghost = s('path', { d: curve(PEAK[0]), class: 'nf-ghost' }, ev);
  const cur = s('path', { d: curve(PEAK[1]), class: 'nf-curve' }, ev);
  s('text', { x: 58, y: YS - 24, class: 't-s t-b' }, ev, 'N₂ + 8 H⁺ + 8 e⁻');
  s('text', { x: 58, y: YS - 10, class: 't-s t-mute' }, ev, '(ferredoxin에서)');
  s('text', { x: 420, y: YE + 20, 'text-anchor': 'end', class: 't-s t-b' }, ev, '2 NH₃ + H₂');
  s('path', { d: `M402 ${YS}V${YE - 6}`, class: 's-ok' }, ev);
  s('path', { d: `M397 ${YE - 12}L402 ${YE - 4}L407 ${YE - 12}`, class: 's-ok' }, ev);
  s('path', { d: `M324 ${YS}H412`, class: 's-mute s-dash' }, ev);
  s('text', { x: 420, y: YE + 38, 'text-anchor': 'end', class: 't-s t-b t-ok' }, ev, 'ΔG < 0 (favorable)');
  s('text', { x: 420, y: YE + 52, 'text-anchor': 'end', class: 't-s t-mute' }, ev, 'ATP를 켜고 꺼도 같음');
  const barA = s('path', { d: '', class: 's-red' }, ev);
  const barT = s('text', { x: XP - 7, y: YS + 18, 'text-anchor': 'end', class: 't-s t-b t-red' }, ev, 'activation barrier');
  const ghostT = s('text', { x: XP, y: 0, 'text-anchor': 'middle', class: 't-s t-mute' }, ev, '');

  const tl = tally(ui.root, [['fd', '쓴 ferredoxin'], ['atp', 'ATP'], ['e', '쌓인 전자'], ['nh3', 'NH₃'], ['h2', 'H₂'], ['lost', 'O₂로 샌 전자']]);
  ui.say.after(tl.el);

  button(ui.ctl, '전자 하나 보내기', () => send(true), 'btn sm');
  button(ui.ctl, '남은 ferredoxin 모두 보내기', () => { if (st.dead || st.phase === 'stuck' || st.fd <= 0) return send(true); if (st.phase === 'idle') { st.queue = st.fd - 1; send(false); } else st.queue = st.fd; }, 'btn sm');
  const tATP = toggle(ui.ctl, 'ATP', true, (on) => {
    st.atpOn = on;
    say(on ? 'ATP를 넣었어요. reductase가 ATP 2개를 붙잡고 가수분해하며 전자를 넘겨요. activation barrier가 낮아져요(kinetically feasible).' : 'ATP를 뺐어요. 처음과 끝의 높이(ΔG)는 그대로이고 넘어야 할 산(activation barrier)만 높아졌어요. N₂ → NH₃는 원래 favorable한 반응이에요.', true);
    if (on && st.redE && st.phase === 'stuck') { st.phase = 'idle'; go('atp'); }
    kick(); draw();
  });
  const tO2 = toggle(ui.ctl, 'O₂', false, (on) => { st.o2 = on; say(on ? 'O₂를 넣었어요. O₂는 전자를 아주 쉽게 받아요. 전자를 보내 보세요.' : 'O₂를 뺐어요.', true); draw(); });
  button(ui.ctl, '처음으로', () => {
    Object.assign(st, { fd: 8, sent: 0, atp: 0, e: 0, nh3: 0, h2: 0, lost: 0, n2: false, redE: false, dead: false, phase: 'idle', queue: 0 });
    mv.clear(); fly.textContent = ''; set(red, { transform: '' });
    say('처음 모습으로 되돌렸어요. 환원된 ferredoxin이 8개 있어요.', true); draw();
  });
  fds.forEach((g) => g.addEventListener('click', (e) => { if (g.classList.contains('on')) { e.stopPropagation(); send(true); } }));

  const pk = parts([v, ev], ui.info, {
    fd: ['ferredoxin', '광합성(PS I)이나 산화적 인산화로 환원된 Fe-S 단백질이에요. 전자를 하나씩 줘요. N₂ 하나에 8개가 들어요.'],
    red: ['reductase (Fe protein)', '같은 사슬 둘 사이에 4Fe-4S cluster가 있어요. ATP 2개를 붙잡으면 모양이 바뀌어 nitrogenase에 붙고, ATP를 가수분해하며 전자 하나를 넘긴 뒤 떨어져요.'],
    atp: ['ATP 자리', '사슬마다 하나씩, 전자 하나에 ATP 2개예요. 가수분해로 activation barrier를 낮춰요.'],
    fe4s: ['4Fe-4S cluster', 'ferredoxin에서 받은 전자를 잠깐 들고 있는 곳이에요.'],
    mo: ['nitrogenase (MoFe protein)', 'reductase가 준 전자로 N₂를 NH₃로 환원해요. 전자는 P-cluster를 거쳐 FeMo-cofactor로 가요.'],
    pc: ['P-cluster (8Fe-7S)', 'reductase에서 온 전자를 FeMo-cofactor로 건네줘요.'],
    femo: ['FeMo-cofactor', 'N₂가 붙어 환원되는 곳(MoFe₇S₉C와 homocitrate)이에요. 둘레의 점 8개가 지금까지 받은 전자예요.'],
    o2: ['O₂', '전자를 쉽게 받아 N₂와 전자를 두고 경쟁하고, Fe-S cluster를 산화시켜 효소를 망가뜨려요. 그래서 Rhizobium은 O₂가 적은 뿌리혹 안에서 일해요.'],
  });

  /* 한 전자의 단계 */
  const DUR = { fd: 0.4, atp: 0.3, dock: 0.25, xfer: 0.45, undock: 0.3, o2: 0.6 };
  let el = null, atps = [];
  function send(user) {
    if (st.dead) { say('효소가 망가졌어요. O₂를 빼고 ‘처음으로’를 눌러 새 효소로 해 보세요.', true); return; }
    if (st.phase === 'stuck') { say('reductase가 이미 전자 하나를 들고 멈춰 있어요. ATP가 있어야 nitrogenase로 넘길 수 있어요.', true); return; }
    if (st.phase !== 'idle') { if (user) st.queue = Math.min(st.queue + 1, st.fd); return; }
    if (st.fd <= 0) { say('환원된 ferredoxin을 다 썼어요. ‘처음으로’를 누르면 다시 8개예요.', true); st.queue = 0; return; }
    const i = fds.findIndex((g) => g.classList.contains('on'));
    fds[i].classList.remove('on');
    st.fd -= 1; st.sent += 1;
    el = token(fly, 'e⁻', 'el', FD[i][0], FD[i][1], 7.5);
    go('fd', FD[i]);
    draw();
  }
  function go(phase, from) {
    st.phase = phase;
    const off = st.phase === 'xfer' || st.phase === 'undock' ? DOCK : 0;
    if (phase === 'fd') mv.add(el, from, CLU, DUR.fd, { done: () => { el.remove(); el = null; st.redE = true; draw(); after('fd'); } });
    else if (phase === 'atp') {
      atps = SITE.map(([x, y], k) => { const t = token(fly, 'ATP', 'mol', 150, 36, 9); mv.add(t, [150, 36], [x, y], DUR.atp, { keep: true, delay: k * 0.06, done: k ? () => after('atp') : undefined }); return t; });
    } else if (phase === 'dock') {
      mv.add(red, (u) => [lerp(0, DOCK, u), 0], DUR.dock, { keep: true, done: () => after('dock') });
      atps.forEach((t, k) => mv.add(t, (u) => [SITE[k][0] + lerp(0, DOCK, u), SITE[k][1]], DUR.dock, { keep: true }));
    } else if (phase === 'xfer') {
      atps.forEach((t) => { const tx = t.querySelector('text'); tx.textContent = 'ADP'; t.classList.add('nf-adp'); });
      st.redE = false;
      el = token(fly, 'e⁻', 'el', CLU[0] + off, CLU[1], 7.5);
      const pts = [[CLU[0] + off, CLU[1]], PC, FEMO];
      mv.add(el, (u) => { const k = Math.min(1.999, u * 2), j = Math.floor(k), f = k - j; return [lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)]; }, DUR.xfer, { done: () => { el = null; after('xfer'); } });
    } else if (phase === 'undock') {
      mv.add(red, (u) => [lerp(DOCK, 0, u), 0], DUR.undock, { keep: true, done: () => after('undock') });
      atps.forEach((t, k) => mv.add(t, [SITE[k][0] + DOCK, SITE[k][1]], [150 + (k ? 40 : -40), 292], DUR.undock + 0.2, { fade: true }));
      atps = [];
    } else if (phase === 'o2') {
      mv.add(el, CLU, [232, 44], DUR.o2, { fade: true, done: () => { el = null; after('o2'); } });
    }
    kick();
  }
  function after(phase) {
    if (phase === 'fd') {
      if (st.o2) { st.redE = false; el = token(fly, 'e⁻', 'el', CLU[0], CLU[1], 7.5); go('o2'); draw(); return; }
      if (!st.atpOn) { st.phase = 'stuck'; st.queue = 0; say('ATP가 없어 reductase가 전자를 들고도 nitrogenase에 넘기지 못해요. 오른쪽 그림: ΔG는 그대로인데 넘어야 할 산(activation barrier)이 높아요. ATP를 켜 보세요.', true); draw(); return; }
      go('atp');
    } else if (phase === 'atp') go('dock');
    else if (phase === 'dock') go('xfer');
    else if (phase === 'xfer') {
      st.atp += 2; st.e += 1;
      let m = `전자 ${st.e}개째가 FeMo-cofactor에 왔어요. 지금까지 ATP ${st.atp}개를 가수분해했어요.`;
      if (st.e === 4) {
        st.n2 = true; st.h2 += 1;
        const t = token(fly, 'H₂', 'nf-h2', FEMO[0], FEMO[1], 10);
        mv.add(t, FEMO, [FEMO[0] + 40, 30], 0.9, { fade: true });
        m = 'N₂가 FeMo-cofactor에 앉으면서 전자 2개가 H₂로 빠져나갔어요. 그래서 원리상 6개가 아니라 실제로는 8개가 필요해요.';
      }
      if (st.e === 8) {
        st.nh3 += 2; st.e = 0; st.n2 = false;
        [-1, 1].forEach((d, k) => { const t = token(fly, 'NH₃', 'nf-nh3', FEMO[0], FEMO[1], 12); mv.add(t, FEMO, [FEMO[0] + 30 * d, 18], 0.9, { fade: true, delay: k * 0.15 }); });
        m = `N₂ 하나가 NH₃ 둘이 됐어요. ferredoxin 8개(전자 8개)와 ATP 16개를 썼고 H₂ 하나가 함께 나왔어요. N₂ + 8 e⁻ + 8 H⁺ + 16 ATP → 2 NH₃ + H₂.`;
      }
      say(m, st.e === 0 || st.e === 4 || st.queue === 0);
      go('undock');
    } else if (phase === 'undock') { st.phase = 'idle'; next(); }
    else if (phase === 'o2') {
      st.lost += 1; st.phase = 'idle';
      if (st.lost >= 3) { st.dead = true; st.queue = 0; say('O₂가 Fe-S cluster를 산화시켜 효소가 망가졌어요(비활성화). nitrogenase complex는 O₂에 아주 약해요. O₂를 빼고 ‘처음으로’를 눌러 보세요.', true); }
      else say(`전자가 N₂ 대신 O₂로 갔어요(O₂는 물이 돼요). N₂는 NH₃가 되지 못해요. 새어 나간 전자 ${st.lost}개.`, true);
      draw(); next();
    }
    draw();
  }
  function next() { if (st.queue > 0 && !st.dead) { st.queue -= 1; send(false); } }

  let yp = PEAK[1];
  function draw() {
    fds.forEach((g, i) => g.classList.toggle('on', i < st.fd));
    redE.style.display = st.redE && st.phase === 'stuck' ? '' : 'none';
    dots.forEach((d, i) => d.classList.toggle('on', i < st.e));
    txt(subT, st.n2 ? `N₂가 앉음, 전자 ${st.e}/8` : `전자 ${st.e}/8`);
    txt(subT2, st.n2 ? 'H₂ 하나는 이미 나감' : '전자 4개가 모이면 N₂가 앉아요');
    o2g.style.display = st.o2 ? '' : 'none';
    mo.classList.toggle('dead', st.dead); red.classList.toggle('dead', st.dead);
    txt(deadT, st.dead ? '망가짐(비활성화)' : '');
    tl.set('fd', st.sent, `전자 ${st.sent}`); tl.set('atp', st.atp, '전자 하나에 2'); tl.set('e', st.e, `FeMo-cofactor, ${st.e}/8`);
    tl.set('nh3', st.nh3); tl.set('h2', st.h2, 'N₂ 하나에 1'); tl.set('lost', st.lost, st.lost ? 'ATP 없이 샘' : '');
    txt(ui.meta, `보낸 전자 ${st.sent} · ATP ${st.atp} · N₂ 하나 = 전자 8 + ATP 16 → NH₃ 2 + H₂ 1`);
    const target = st.atpOn ? PEAK[1] : PEAK[0];
    if (REDUCED) yp = target;
    set(cur, { d: curve(yp) }); set(ghost, { d: curve(st.atpOn ? PEAK[0] : PEAK[1]) });
    set(barA, { d: `M${XP} ${YS}V${yp + 6}M${XP - 5} ${yp + 12}L${XP} ${yp + 4}L${XP + 5} ${yp + 12}` });
    const gy = st.atpOn ? PEAK[0] : PEAK[1];
    set(ghostT, { y: gy - 8 }); txt(ghostT, st.atpOn ? 'ATP 없으면' : 'ATP 있으면');
    pk.refresh();
  }
  lp = loop(root, (dt) => {
    const b = mv.tick(dt);
    const target = st.atpOn ? PEAK[1] : PEAK[0];
    let c = false;
    if (Math.abs(yp - target) > 0.3) { yp += (target - yp) * Math.min(1, dt * 9); c = true; draw(); }
    return b || c;
  });
  draw();
  say('‘전자 하나 보내기’를 누르거나 왼쪽 ferredoxin을 눌러 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st };
}

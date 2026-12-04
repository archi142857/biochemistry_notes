/* 19.3c Mn center: 섬광(photon)을 하나씩 주며 S0 → S4를 돌리고 O₂가 나오는 것 보기
   왼쪽: Mn₄Ca 덩어리(슬라이드 6 p.8, Figure 19.16). 섬광마다 P680⁺가 전자를 하나씩 가져가고, Mn 산화수와 물의 모양이 바뀐다.
   S0 →(e⁻, H⁺) S1 →(e⁻) S2 →(e⁻, H⁺) S3 →(e⁻) S4 →(H⁺, O–O 결합) → (H⁺, O₂ 방출, 물 2분자) → S0
   오른쪽: 엽록체 여러 개에 섬광을 주면 O₂가 네 번마다 많이 나온다(Joliot 1969, Kok 1970). 어둠에 두면 대부분 S1이라 세 번째가 가장 크다 */
import { s, h, set, lerp, smooth, txt, loop, card, pane, button, toggle, parts, sayer, tally, movers, token, REDUCED } from './kit.js';

/* 상태마다: 바깥 Mn 산화수와 리간드, cube Mn 셋(위, 오른쪽, 왼쪽 아래), Ca의 물 */
const ST = [
  { k: 'S0', out: 2, lig: 'H₂O', cube: [3, 4, 4], ca: 'H₂O' },
  { k: 'S1', out: 3, lig: 'OH', cube: [3, 4, 4], ca: 'H₂O' },
  { k: 'S2', out: 3, lig: 'OH', cube: [4, 4, 4], ca: 'H₂O' },
  { k: 'S3', out: 4, lig: '=O', cube: [4, 4, 4], ca: 'H₂O' },
  { k: 'S4', out: 5, lig: '=O', cube: [4, 4, 4], ca: 'H₂O', attack: true },
  { k: 'O–O', out: 3, lig: 'O–O', cube: [4, 4, 4], ca: 'OOH' },
];
const STEP = [ // 섬광으로 가는 넷(전자 하나씩)과 어둠에서 저절로 일어나는 둘
  { e: 1, h: 1, say: 'S0 → S1: P680⁺가 전자를 가져가고 H⁺ 하나가 lumen으로 나갔어요. 바깥 Mn²⁺–OH₂가 Mn³⁺–OH가 됐어요.' },
  { e: 1, h: 0, say: 'S1 → S2: 전자만 나갔어요. 이번에는 cube의 Mn³⁺가 Mn⁴⁺가 됐어요.' },
  { e: 1, h: 1, say: 'S2 → S3: 전자와 H⁺가 나가고 바깥 Mn이 Mn⁴⁺=O가 됐어요.' },
  { e: 1, h: 0, say: 'S3 → S4: 전자만 나가고 바깥 Mn이 Mn⁵⁺=O가 됐어요. 이제 Ca²⁺에 붙은 물의 O가 이 O를 공격해요.' },
  { e: 0, h: 1, say: 'S4 → O–O 결합: Ca²⁺ 쪽 물의 O가 Mn⁵⁺=O를 공격해 O–O 결합이 생기고 H⁺ 하나가 나갔어요. 바깥 Mn은 Mn³⁺로 돌아가요.' },
  { e: 0, h: 1, say: 'O₂가 떨어져 나가고 H⁺ 하나가 더 나갔어요. 물 2분자가 새로 붙어 S0로 돌아왔어요. 한 바퀴에 전자 4, H⁺ 4, O₂ 1이에요.' },
];
const SUP = { 2: '²⁺', 3: '³⁺', 4: '⁴⁺', 5: '⁵⁺' };
const ALPHA = 0.1, BETA = 0.05; // 놓침, 두 번 맞음(Kok 모델에서 흔히 쓰는 값)

const NOTES = [
  'Mn 산화수, 물이 붙은 자리, H⁺와 전자가 나가는 차례는 슬라이드 6 p.8(Stryer 7판 Figure 19.16) 그대로예요. S0에서 바깥 Mn은 Mn²⁺, cube는 Mn³⁺, Mn⁴⁺, Mn⁴⁺이고, S2에서 cube의 Mn³⁺가 Mn⁴⁺가 돼요.',
  'H⁺는 S0 → S1, S2 → S3, S4 → O–O, O₂ 방출에서 하나씩, 모두 4개예요. 전자는 섬광 네 번에 하나씩 나가요(P680⁺가 가져감). 섬광 하나가 PS II에 들어온 photon 하나예요.',
  'O–O 결합이 생길 때 바깥 Mn은 Mn⁵⁺에서 Mn³⁺로 가요. O₂가 나갈 때 Mn²⁺로 돌아가고, cube의 Mn 하나도 Mn³⁺로 돌아가요. 그래서 전자 4개가 모두 맞아요.',
  '오른쪽 그림은 수업 범위 밖이지만 S-state가 넷씩 돈다는 실험 증거예요(Joliot 1969, Kok 1970). 어둠에 두면 Mn center가 대부분 S1에 머물러 세 번째 섬광에서 O₂가 가장 많고, 그 뒤로 네 번마다 많아요. 섬광을 놓치거나(10%) 두 번 맞는(5%) 것 때문에 높낮이가 점점 무뎌져요.',
  'Mn 구조는 실제로는 더 복잡해요(Mn₄CaO₅). 수업 그림처럼 cube(Mn 3개, Ca²⁺, O 4개)와, O 하나로 cube에 붙은 바깥 Mn으로 그렸어요. cube의 꼭짓점에는 금속과 O가 번갈아 와서 금속마다 O 셋, O마다 금속 셋이 붙어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'Mn center: 섬광 넷에 O₂ 하나',
    lead: '섬광을 하나씩 줘서 O₂가 언제 나오는지 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { i: 0, busy: false, e: 0, h: 0, o2: 0, fl: 0, pop: [0.25, 0.75, 0, 0], bars: [], dark: true, auto: 0, oo: 0 };

  /* ───── 왼쪽: Mn₄Ca ───── */
  const A = pane(ui.stage, 'Mn₄Ca 덩어리 (Figure 19.16처럼)', '0 0 420 380', 'Mn center: Mn 네 개와 Ca²⁺');
  const sv = A.svg;
  s('rect', { x: 0, y: 0, width: 420, height: 40, class: 'zs-str' }, sv);
  s('text', { x: 10, y: 24, class: 't-s t-b t-mute' }, sv, 'P680⁺ 쪽(전자가 가는 곳)');
  s('rect', { x: 0, y: 330, width: 420, height: 50, class: 'zs-lum' }, sv);
  s('text', { x: 10, y: 370, class: 't-s t-b t-mute' }, sv, 'thylakoid lumen (H⁺, O₂)');
  /* Figure 19.16처럼 cube를 비스듬히 본다. 앞면(왼쪽 아래)은 o1, mt, o4, ml, 뒷면(오른쪽 위)은 Ca²⁺, o2, mr, o3.
     꼭짓점에 금속과 O가 번갈아 와서 금속(Mn 셋, Ca²⁺)마다 O 셋, O마다 금속 셋이 붙는다. 바깥 Mn은 앞면 왼쪽 위 O(o1)에 붙는다 */
  const C = { ca: [184, 156], o2: [274, 156], o3: [184, 240], mr: [274, 240], o1: [132, 214], mt: [222, 214], ml: [132, 298], o4: [222, 298], out: [60, 190] };
  const bond = (a, b, cls = 'mn-bond') => s('path', { d: `M${C[a][0]} ${C[a][1]}L${C[b][0]} ${C[b][1]}`, class: cls }, sv);
  // 뒷면, 앞뒤를 잇는 모서리, 바깥 Mn. 앞면 모서리는 맨 나중에, 뒷면 선을 끊고 지나가게 그린다
  [['ca', 'o2'], ['o2', 'mr'], ['mr', 'o3'], ['o3', 'ca'], ['o1', 'ca'], ['mt', 'o2'], ['ml', 'o3'], ['o4', 'mr'], ['out', 'o1']].forEach(([a, b]) => bond(a, b));
  [['o1', 'mt'], ['mt', 'o4'], ['o4', 'ml'], ['ml', 'o1']].forEach(([a, b]) => { bond(a, b, 'mn-gap'); bond(a, b); });
  const atom = (k, label, cls, part) => { const g = s('g', { 'data-part': part }, sv); s('circle', { cx: C[k][0], cy: C[k][1], r: k[0] === 'o' ? 11 : 19, class: cls + ' pk' }, g); const t = s('text', { x: C[k][0], y: C[k][1] + 4, 'text-anchor': 'middle', class: k[0] === 'o' ? 't-s t-b' : 't-s t-b' }, g, label); return t; };
  ['o1', 'o2', 'o3', 'o4'].forEach((k) => atom(k, 'O', 'mn-o', 'oxo'));
  atom('ca', 'Ca²⁺', 'mn-ca', 'ca');
  const tMt = atom('mt', 'Mn³⁺', 'mn-mn', 'cube'), tMr = atom('mr', 'Mn⁴⁺', 'mn-mn', 'cube'), tMl = atom('ml', 'Mn⁴⁺', 'mn-mn', 'cube');
  const outG = s('g', { 'data-part': 'out' }, sv);
  const outC = s('circle', { cx: C.out[0], cy: C.out[1], r: 21, class: 'mn-mn mn-outer pk' }, outG);
  const tOut = s('text', { x: C.out[0], y: C.out[1] + 4, 'text-anchor': 'middle', class: 't-s t-b' }, outG, 'Mn²⁺');
  // 바깥 Mn의 리간드와 Ca의 물
  const ligG = s('g', { 'data-part': 'lig' }, sv);
  const ligB = s('path', { class: 'mn-bond' }, ligG);
  const ligB2 = s('path', { class: 'mn-bond' }, ligG);
  const ligT = s('text', { 'text-anchor': 'middle', class: 't-m t-b' }, ligG, '');
  const caB = s('path', { class: 'mn-bond' }, ligG);
  const caT = s('text', { 'text-anchor': 'middle', class: 't-m t-b' }, ligG, '');
  const attack = s('path', { d: 'M150 84Q108 58 74 96', class: 'mn-attack' }, sv);
  const attackH = s('path', { d: 'M74 96L85 91L77.6 84.5Z', class: 'mn-attack-h' }, sv);
  const ooB = s('path', { class: 'mn-oo' }, sv);
  const sBig = s('text', { x: 400, y: 70, 'text-anchor': 'end', class: 'mn-big' }, sv, 'S0');
  // 시계: 작은 고리
  const ring = s('g', {}, sv);
  const rc = [358, 168], RR = 38;
  const nodes = ST.slice(0, 5).map((x, i) => { const a = 90 - i * 72; const p = [rc[0] + RR * Math.cos((a * Math.PI) / 180), rc[1] - RR * Math.sin((a * Math.PI) / 180)]; const g = s('g', { class: 'mn-node' }, ring); s('circle', { cx: p[0], cy: p[1], r: 13 }, g); s('text', { x: p[0], y: p[1] + 4, 'text-anchor': 'middle', class: 't-s t-b' }, g, x.k); return g; });
  const fly = s('g', {}, sv);

  /* ───── 오른쪽: 섬광 실험 ───── */
  const B = pane(ui.stage, '섬광마다 나오는 O₂ (엽록체 여러 개)', '0 0 420 260', '섬광 번호에 따른 O₂ 양 막대그래프');
  const bv = B.svg;
  s('path', { d: 'M40 20V200H410', class: 's-ink' }, bv);
  s('text', { x: 12, y: 18, class: 't-s t-b' }, bv, 'O₂');
  s('text', { x: 410, y: 236, 'text-anchor': 'end', class: 't-s t-b' }, bv, '섬광 번호');
  const barG = s('g', {}, bv);
  for (let i = 1; i <= 16; i++) s('text', { x: 40 + i * 22.5, y: 216, 'text-anchor': 'middle', class: 't-s t-mute' }, bv, String(i));
  const dist = s('g', {}, bv);
  const distT = s('text', { x: 40, y: 252, class: 't-s t-mute' }, bv, '');

  const tl = tally(ui.root, [['fl', '섬광'], ['e', '나간 전자'], ['h', 'lumen H⁺'], ['o2', 'O₂']]);
  ui.say.after(tl.el);

  button(ui.ctl, '섬광 하나', () => flash(true), 'btn sm');
  button(ui.ctl, '섬광 4번', () => { st.auto = 4; kick(); });
  toggle(ui.more, '어둠에 둔 엽록체(S1에서)', true, (v) => { st.dark = v; resetPop(); draw(); });
  button(ui.ctl, '처음으로', () => { mv.clear(); fly.textContent = ''; Object.assign(st, { i: 0, busy: false, e: 0, h: 0, o2: 0, fl: 0, auto: 0, oo: 0 }); resetPop(); say('처음 모습으로 되돌렸어요.', true); draw(); });
  function resetPop() { st.pop = st.dark ? [0.25, 0.75, 0, 0] : [1, 0, 0, 0]; st.bars = []; }

  /* 섬광 하나: 한 center는 한 단계, 여러 center는 Kok 모델로 */
  function flash(user) {
    if (st.busy) { if (user) say('아직 앞 단계가 끝나지 않았어요.', true); return false; }
    st.fl += 1;
    // 여러 center
    const p = st.pop, n = [0, 0, 0, 0]; let o2 = 0;
    for (let i = 0; i < 4; i++) {
      n[i] += ALPHA * p[i];
      const one = i + 1, two = i + 2;
      if (one >= 4) { o2 += (1 - ALPHA - BETA) * p[i]; n[one - 4] += (1 - ALPHA - BETA) * p[i]; } else n[one] += (1 - ALPHA - BETA) * p[i];
      if (two >= 4) { o2 += BETA * p[i]; n[two - 4] += BETA * p[i]; } else n[two] += BETA * p[i];
    }
    st.pop = n; st.bars.push(o2); if (st.bars.length > 16) st.bars.shift();
    // 한 center
    if (st.i >= 4) { draw(); return true; }
    step(st.i, user);
    return true;
  }
  function step(i, user) {
    const x = STEP[i];
    st.busy = true;
    if (x.e) { const el = token(fly, 'e⁻', 'el', C.out[0], C.out[1], 8); mv.add(el, [C.out[0] + 10, C.out[1] - 20], [110, 26], 0.6, { fade: true }); st.e += 1; }
    if (x.h) { // S0 → S1, S2 → S3은 바깥 Mn의 물에서, O–O 결합과 O₂ 방출 때는 Ca²⁺ 쪽 물에서 H⁺가 나간다
      const ca = i >= 4, from = ca ? (i === 4 ? [170, 98] : [154, 104]) : [C.out[0], C.out[1] + 20];
      const el = token(fly, 'H⁺', 'hp', from[0], from[1], 8); mv.add(el, from, [(ca ? 28 : 68) + (st.h % 2) * 20, 352], 0.7, { delay: 0.15, fade: true }); st.h += 1;
    }
    const next = i + 1;
    setTimeout(() => {
      st.i = next === 6 ? 0 : next;
      if (next === 6) { st.o2 += 1; const o = token(fly, 'O₂', 'o2', 116, 106, 12); mv.add(o, [116, 106], [92, 352], 0.9, { fade: true }); }
      st.busy = false;
      if (user || STEP[i].e === 0 || st.auto === 0) say(x.say);
      draw();
      if (st.i >= 4) setTimeout(() => step(st.i, false), REDUCED ? 30 : 700); // S4부터는 어둠에서 저절로
      kick();
    }, REDUCED ? 20 : 450);
    kick();
    draw();
  }

  function draw() {
    const x = ST[st.i];
    txt(sBig, x.k);
    txt(tOut, 'Mn' + SUP[x.out]);
    outC.classList.toggle('hot', x.out >= 4);
    [tMt, tMr, tMl].forEach((t, k) => txt(t, 'Mn' + SUP[x.cube[k]]));
    tMt.parentNode.querySelector('circle').classList.toggle('hot', st.i === 2);
    /* 바깥 Mn의 리간드와 Ca²⁺의 물. O–O 결합이 생기면(st.oo → 1) 두 O가 다가가 붙어
       바깥 Mn–O–O(H)–Ca²⁺–cube의 O로 닫힌 고리가 된다(Figure 19.16의 O–O 그림) */
    const k = smooth(st.oo);
    const lc = [lerp(58, 88, k), lerp(104, 113, k)]; // 바깥 Mn 쪽 O(글 가운데)
    const cc = [lerp(170, 150, k), lerp(89, 99, k)]; // Ca²⁺ 쪽 물(글 가운데)
    const co = [lerp(174, 144, k), lerp(89, 99, k)]; // 그 물의 O
    const seg = (a, ra, b, rb) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [a[0] + (dx / d) * ra, a[1] + (dy / d) * ra, b[0] - (dx / d) * rb, b[1] - (dy / d) * rb]; };
    const dbl = x.lig === '=O';
    const [a1, a2, a3, a4] = seg(C.out, 21, lc, 11);
    set(ligB, { d: `M${a1 - (dbl ? 3 : 0)} ${a2}L${a3 - (dbl ? 3 : 0)} ${a4}` });
    set(ligB2, { d: `M${a1 + 3} ${a2}L${a3 + 3} ${a4}`, visibility: dbl ? 'visible' : 'hidden' });
    txt(ligT, x.lig === 'H₂O' ? 'H₂O' : x.lig === 'OH' ? 'OH' : 'O'); set(ligT, { x: lc[0], y: lc[1] + 5 });
    const [b1, b2, b3, b4] = seg(C.ca, 19, co, 11);
    set(caB, { d: `M${b1} ${b2}L${b3} ${b4}` });
    txt(caT, x.ca === 'OOH' ? 'OH' : 'H₂O'); set(caT, { x: cc[0], y: cc[1] + 5 });
    set(attack, { visibility: x.attack ? 'visible' : 'hidden' }); set(attackH, { visibility: x.attack ? 'visible' : 'hidden' });
    const [p1, p2, p3, p4] = seg(lc, 9, co, 9);
    set(ooB, { d: `M${p1} ${p2}L${p3} ${p4}`, visibility: x.lig === 'O–O' ? 'visible' : 'hidden', opacity: k });
    nodes.forEach((g, i) => g.classList.toggle('on', i === Math.min(st.i, 4)));
    tl.set('fl', st.fl); tl.set('e', st.e, '섬광 하나에 하나'); tl.set('h', st.h); tl.set('o2', st.o2);
    // 막대
    barG.textContent = '';
    const top = 0.62;
    st.bars.forEach((v, i) => { const hh = Math.max(1, (v / top) * 170); s('rect', { x: 40 + (i + 1) * 22.5 - 8, y: 200 - hh, width: 16, height: hh, rx: 3, class: 'mn-bar' + (v > 0.35 ? ' big' : '') }, barG); });
    dist.textContent = '';
    s('text', { x: 244, y: 30, class: 't-s t-b t-mute' }, dist, '지금 S-state 나눔');
    st.pop.forEach((v, i) => { s('text', { x: 244, y: 50 + i * 15, class: 't-s t-mute' }, dist, 'S' + i); s('rect', { x: 266, y: 41 + i * 15, width: Math.max(1, v * 120), height: 10, rx: 2, class: 'mn-dist' }, dist); });
    txt(distT, st.dark ? '처음: S1 75%, S0 25% (어둠)' : '처음: 모두 S0');
    txt(ui.meta, `지금 ${x.k} · 바깥 Mn ${'Mn' + SUP[x.out]} · cube ${x.cube.map((c) => 'Mn' + SUP[c]).join(', ')}`);
  }

  lp = loop(root, (dt) => {
    const b = mv.tick(dt);
    if (st.auto > 0 && !st.busy && st.i < 4) { st.autoT = (st.autoT || 0) - dt; if (st.autoT <= 0) { st.autoT = REDUCED ? 0 : 0.9; if (flash(false)) st.auto -= 1; } }
    const want = ST[st.i].lig === 'O–O' ? 1 : 0; // 두 O가 다가가거나 다시 떨어진다
    st.oo = REDUCED ? want : want ? Math.min(1, st.oo + dt / 0.45) : Math.max(0, st.oo - dt / 0.45);
    draw();
    return b || st.busy || st.auto > 0 || st.oo !== want;
  });

  parts([sv], ui.info, {
    out: ['바깥 Mn', '물이 붙는 Mn이에요. 섬광마다 산화수가 올라가 S4에서 Mn⁵⁺=O가 돼요.'],
    cube: ['cube의 Mn', 'O로 이어진 육면체의 Mn 셋이에요. S1 → S2에서 하나(Mn³⁺)가 Mn⁴⁺가 돼요.'],
    ca: ['Ca²⁺', '물 하나를 잡고 있다가 S4에서 그 O가 바깥 Mn의 O를 공격해 O–O 결합을 만들어요.'],
    oxo: ['다리 O', 'Mn과 Ca²⁺를 잇는 산소예요. cube의 O는 금속 셋에 붙고, 바깥 Mn이 붙은 O는 넷에 붙어요.'],
    lig: ['물에서 온 O', '바깥 Mn과 Ca²⁺에 물이 하나씩 붙어 있어요. 두 물의 O가 이어져 O₂가 돼요.'],
  });
  resetPop();
  draw();
  say('‘섬광 하나’를 눌러 보세요. 섬광 하나가 PS II에 들어온 photon 하나예요.', true);
  return { destroy() { lp.stop(); }, _st: st };
}

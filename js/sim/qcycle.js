/* 18.3c Q cycle을 손으로: QH₂를 Qo에, Q를 Qi에 놓고 전자를 하나씩 Rieske 쪽과 heme b 쪽으로 보내기
   첫 전자는 Rieske(2Fe-2S) → cytochrome c1 → cytochrome c, 둘째 전자는 heme bL → bH → Qi의 Q (bifurcation)
   Qo에서 QH₂ 하나가 산화될 때 H⁺ 2개가 cytoplasm 쪽으로, Qi에서 Q•⁻가 QH₂가 될 때 matrix H⁺ 2개
   두 번 돌면: 2 QH₂ + Q + 2 cyt c(ox) + 2 H⁺(matrix) → 2 Q + QH₂ + 2 cyt c(red) + 4 H⁺(cytoplasm) */
import { s, txt, loop, card, pane, button, toggle, sayer, tally, movers, REDUCED } from './kit.js';

const NOTES = [
  'Q cycle 순서와 결과는 슬라이드 Part I p.7–9 그대로예요: 첫 QH₂가 Qo에 붙어 전자 하나는 Rieske → c1 → cytochrome c, 다른 하나는 heme bL → bH → Qi의 Q로 가서 semiquinone radical anion(Q•⁻)이 돼요. 두 번째 QH₂의 둘째 전자가 Q•⁻를 QH₂로 만들며 matrix H⁺ 2개를 써요.',
  '왜 두 갈래인가: Rieske와 cytochrome c1, c는 한 번에 전자 하나만 받아요. 첫 전자가 Rieske로 가면 Qo에 남은 semiquinone은 아주 강한 환원제라 둘째 전자를 낮은 전위의 heme bL로 밀어요(교과서). 그림은 이 순서를 지키게 했어요.',
  'antimycin A는 Qi 자리를 막아요. heme b에 전자가 쌓이면 Qo의 둘째 전자가 갈 곳이 없어 Qo도 멈춰요.',
  '수업: Qo는 cytoplasm 쪽(H⁺가 나가는 쪽), Qi는 matrix 쪽(H⁺를 받는 쪽). 시험 답안은 순반응식과 결과(QH₂ 1개 산화, cytochrome c 2개 환원, H⁺ 4개 방출)까지 써요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'Q cycle: 전자 두 개를 한 개씩 나눠 보내기',
    lead: 'Q pool의 QH₂를 눌러 Qo에, Q를 눌러 Qi에 놓아 보세요. 그다음 Rieske center와 heme bL을 눌러 Qo의 전자를 하나씩 보내요. 두 번 돌리면 순반응식이 나와요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  const init = () => Object.assign(st, { pool: { qh2: 2, q: 1 }, qo: null, qi: null, rs: 0, c1: 0, bl: 0, bh: 0, cyt: 0, hOut: 0, hIn: 0, oxQo: 0, redQi: 0, anti: false, busy: 0 });
  init();

  const A = pane(ui.stage, 'Complex III (위: cytoplasm 쪽, 아래: matrix)', '0 0 600 360', 'Q cycle');
  const v = A.svg;
  s('text', { x: 14, y: 20, class: 't-s t-mute' }, v, 'intermembrane space (cytoplasm 쪽)');
  s('text', { x: 14, y: 350, class: 't-s t-mute' }, v, 'matrix');
  s('rect', { x: 0, y: 124, width: 600, height: 116, class: 'ch-mem' }, v);
  s('path', { d: 'M0 128H600M0 236H600', class: 'ch-lip' }, v);
  s('rect', { x: 178, y: 66, width: 330, height: 208, rx: 34, class: 'qc-iii' }, v);
  s('text', { x: 490, y: 260, 'text-anchor': 'end', class: 't-s t-b t-mute' }, v, 'Complex III');
  /* Q pool */
  s('ellipse', { cx: 86, cy: 182, rx: 66, ry: 46, class: 'qc-pool' }, v);
  s('text', { x: 86, y: 146, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'Q pool');
  const poolG = s('g', {}, v);
  /* 자리 */
  const P = { qo: [250, 150], qi: [448, 214], rs: [272, 94], c1: [368, 90], cyt: [446, 44], bl: [316, 162], bh: [384, 196] };
  const site = (k, label, sub, right) => { const g = s('g', { class: 'qc-site' }, v); s('circle', { cx: P[k][0], cy: P[k][1], r: 24 }, g); const x = P[k][0] + (right ? 30 : -30), a = right ? 'start' : 'end'; s('text', { x, y: P[k][1] + 4, 'text-anchor': a, class: 't-s t-b' }, g, label); if (sub) s('text', { x, y: P[k][1] + 18, 'text-anchor': a, class: 't-s t-mute' }, g, sub); return g; };
  site('qo', 'Qo', 'cytoplasm 쪽'); const qiG = site('qi', 'Qi', 'matrix 쪽', true);
  const node = (k, label, cls, w = 60) => {
    const g = s('g', { class: 'qc-n ' + cls, role: 'button', tabindex: 0, 'aria-label': label }, v);
    s('rect', { x: P[k][0] - w / 2, y: P[k][1] - 14, width: w, height: 28, rx: 10 }, g);
    s('text', { x: P[k][0], y: P[k][1] + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, g, label);
    const e = s('circle', { cx: P[k][0] + w / 2 - 6, cy: P[k][1] - 12, r: 5, class: 'qc-e' }, g); e.style.display = 'none';
    return { g, e };
  };
  const N = { rs: node('rs', 'Rieske (2Fe-2S)', 'hi', 100), c1: node('c1', 'c1', 'hi', 52), bl: node('bl', 'heme bL', 'lo'), bh: node('bh', 'heme bH', 'lo') };
  const cytG = s('g', { class: 'qc-cyt' }, v); s('circle', { cx: P.cyt[0], cy: P.cyt[1], r: 20 }, cytG); const cytT = s('text', { x: P.cyt[0], y: P.cyt[1] + 4, 'text-anchor': 'middle', class: 't-s t-b' }, cytG, 'c (ox)');
  s('path', { d: 'M214 140V30', class: 'ch-hp' }, v); s('path', { d: 'M480 330V228', class: 'ch-hp' }, v);
  s('text', { x: 220, y: 34, class: 't-s t-b t-red' }, v, 'H⁺ 밖으로'); s('text', { x: 480, y: 344, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, 'H⁺ 안에서');
  const blk = s('g', { class: 'ch-x' }, v); s('path', { d: 'M436 202L460 226M460 202L436 226', class: 'ch-xx' }, blk); s('text', { x: 448, y: 256, 'text-anchor': 'middle', class: 't-s t-b t-red' }, blk, 'antimycin A'); blk.style.display = 'none';
  const qoT = s('g', {}, v), qiT = s('g', {}, v);
  const fly = s('g', {}, v);

  const tl = tally(ui.root, [['cyt', 'cyt c 환원'], ['hout', 'H⁺ 밖으로'], ['hin', 'matrix H⁺'], ['ox', 'Qo에서 산화한 QH₂'], ['red', 'Qi에서 만든 QH₂'], ['net', '알짜 QH₂ 산화']]);
  ui.say.after(tl.el);
  const tA = toggle(ui.ctl, 'antimycin A', false, (x) => { st.anti = x; blk.style.display = x ? '' : 'none'; say(x ? 'antimycin A가 Qi를 막았어요. heme b의 전자가 Q로 가지 못하고 쌓여요.' : 'antimycin A를 뺐어요.', true); flow(); draw(); });
  button(ui.ctl, 'QH₂ 하나 더', () => { st.pool.qh2 += 1; say('Q pool에 QH₂를 하나 더 넣었어요(Complex I이나 II에서 온 것).', true); draw(); }, 'btn ghost sm');
  button(ui.ctl, '처음으로', () => { init(); tA.set(false); blk.style.display = 'none'; fly.textContent = ''; say('처음으로 되돌렸어요. Q pool에 QH₂ 2개와 Q 1개가 있어요.', true); draw(); }, 'btn ghost sm');

  /* 날아가는 것들 */
  function e(from, to, done, delay = 0) { st.busy += 1; const g = s('g', { class: 'qc-fly' }, fly); s('circle', { r: 5, class: 'qc-e' }, g); mv.add(g, from, to, 0.45, { delay, done: () => { st.busy -= 1; done && done(); flow(); draw(); } }); kick(); }
  function hp(x0, y0, x1, y1, delay = 0) { const g = s('g', { class: 'ch-h' }, fly); s('text', { 'text-anchor': 'middle', y: 4, class: 't-s t-b' }, g, 'H⁺'); mv.add(g, [x0, y0], [x1, y1], 0.9, { delay, fade: true }); kick(); }
  const up = (p) => [p[0], p[1]];

  function pickPool(kind) {
    if (kind === 'qh2') {
      if (st.qo) { say('Qo에 이미 분자가 있어요. 먼저 그 전자를 보내 주세요.', true); return; }
      if (!st.pool.qh2) { say('Q pool에 QH₂가 없어요. ‘QH₂ 하나 더’를 눌러 주세요.', true); return; }
      st.pool.qh2 -= 1; st.qo = 'QH₂';
      say('QH₂가 cytoplasm 쪽의 Qo에 붙었어요. 전자 2개를 가지고 있어요. Rieske center를 눌러 첫 전자를 보내 보세요.', true);
    } else {
      if (st.qi) { say('Qi에 이미 분자가 있어요.', true); return; }
      if (!st.pool.q) { say('Q pool에 Q가 없어요. Qo에서 산화된 Q가 돌아오면 쓸 수 있어요.', true); return; }
      st.pool.q -= 1; st.qi = 'Q';
      say('Q가 matrix 쪽의 Qi에 붙었어요. heme bH에서 오는 전자를 받을 준비가 됐어요.', true);
      flow();
    }
    draw();
  }
  function toRieske() {
    if (!st.qo) { say('Qo가 비어 있어요. Q pool의 QH₂를 눌러 Qo에 먼저 놓아 주세요.', true); return; }
    if (st.qo === 'Q•⁻') { say('Rieske center와 cytochrome c는 전자를 하나씩만 받아요. 둘째 전자는 낮은 전위의 heme bL로 보내야 해요. 그래야 H⁺를 더 퍼내는 Q cycle이 돼요.', true); return; }
    if (st.rs) { say('Rieske center에 아직 전자가 있어요. cytochrome c1으로 넘어갈 때까지 기다려 주세요.', true); return; }
    st.qo = 'Q•⁻'; hp(214, 140, 214, 34);
    st.hOut += 1;
    e(up(P.qo), up(P.rs), () => { st.rs = 1; });
    say('첫 전자가 Rieske center(2Fe-2S)로 가고 H⁺ 하나가 cytoplasm 쪽으로 나갔어요. Qo에는 semiquinone이 남았어요. 이제 heme bL을 눌러 보세요.', true);
    draw();
  }
  function toBL() {
    if (!st.qo) { say('Qo가 비어 있어요. Q pool의 QH₂를 눌러 Qo에 먼저 놓아 주세요.', true); return; }
    if (st.qo === 'QH₂') { say('첫 전자는 높은 전위 쪽 Rieske center가 먼저 받아요. Qo에 남은 semiquinone이 그다음 전자를 heme bL로 밀어요.', true); return; }
    if (st.bl || st.toBl) { say(st.anti ? 'heme bL과 bH가 이미 환원돼 있어요. antimycin A가 Qi를 막아 heme b의 전자가 나가지 못해요. 그래서 Qo도 멈춰요.' : 'heme bL에 아직 전자가 있어요. bH로 넘어갈 때까지 기다려 주세요.', true); return; }
    st.qo = null; st.pool.q += 1; st.oxQo += 1; hp(214, 140, 214, 34);
    st.hOut += 1;
    st.toBl = true;
    e(up(P.qo), up(P.bl), () => { st.bl = 1; st.toBl = false; });
    say('둘째 전자가 heme bL로 가고 H⁺ 하나가 더 나갔어요. Qo의 QH₂가 Q가 되어 Q pool로 돌아갔어요.', true);
    draw();
  }
  /* 내리막은 스스로 이어 가기: Rieske → c1 → cyt c, bL → bH → Qi */
  function flow() {
    if (st.rs && !st.c1 && !st.busyRs) { st.rs = 0; st.busyRs = true; e(up(P.rs), up(P.c1), () => { st.c1 = 1; st.busyRs = false; }); }
    if (st.c1 && !st.busyC1) { st.c1 = 0; st.busyC1 = true; e(up(P.c1), up(P.cyt), () => { st.cyt += 1; st.busyC1 = false; cytG.classList.add('red'); txt(cytT, 'c (red)'); setTimeout(() => { cytG.classList.remove('red'); txt(cytT, 'c (ox)'); }, REDUCED ? 10 : 700); say(`cytochrome c가 전자를 받아 Complex IV로 떠났어요(${st.cyt}번째). 새 cytochrome c(산화형)가 붙었어요.`, true); }); }
    if (st.bl && !st.bh && !st.busyBl) { st.bl = 0; st.busyBl = true; e(up(P.bl), up(P.bh), () => { st.bh = 1; st.busyBl = false; }); }
    if (st.bh && !st.anti && (st.qi === 'Q' || st.qi === 'Q•⁻') && !st.busyBh) {
      st.bh = 0; st.busyBh = true;
      e(up(P.bh), up(P.qi), () => {
        st.busyBh = false;
        if (st.qi === 'Q') { st.qi = 'Q•⁻'; say('Qi의 Q가 전자 하나를 받아 semiquinone radical anion(Q•⁻)이 됐어요. 두 번째 QH₂를 Qo에 놓아 보세요.', true); }
        else { st.qi = null; st.pool.qh2 += 1; st.redQi += 1; st.hIn += 2; hp(480, 330, 480, 232); hp(490, 334, 490, 236, 0.2); say(done() ? '한 바퀴 끝: 2 QH₂ + Q + 2 cyt c(ox) + 2 H⁺(matrix) → 2 Q + QH₂ + 2 cyt c(red) + 4 H⁺(cytoplasm). 알짜로 QH₂ 1개를 산화해 cytochrome c 2개를 환원하고 H⁺ 4개를 내보냈어요.' : 'Q•⁻가 둘째 전자와 matrix H⁺ 2개를 받아 QH₂가 되어 Q pool로 돌아갔어요.', true); }
      });
    }
    if (st.bh && !st.qi && !st.anti) say('heme bH의 전자가 Qi에서 기다려요. Q pool의 Q를 눌러 Qi에 놓아 주세요.');
  }
  const done = () => st.cyt >= 2 && st.hOut >= 4 && st.hIn >= 2 && st.cyt % 2 === 0;
  /* 분자 모양 */
  function mol(g, x, y, label, cls, onClick) {
    const m = s('g', { class: 'qc-m ' + cls, transform: `translate(${x} ${y})` }, g);
    s('rect', { x: -22, y: -11, width: 44, height: 22, rx: 8 }, m); s('text', { y: 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, m, label);
    if (onClick) { m.setAttribute('role', 'button'); m.setAttribute('tabindex', '0'); m.addEventListener('click', onClick); m.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onClick(); } }); }
    return m;
  }
  function draw() {
    poolG.textContent = '';
    const items = [...Array(st.pool.qh2).fill('QH₂'), ...Array(st.pool.q).fill('Q')];
    items.forEach((k, i) => mol(poolG, 58 + (i % 2) * 56, 168 + Math.floor(i / 2) * 26, k, k === 'Q' ? 'ox' : 'red', () => pickPool(k === 'Q' ? 'q' : 'qh2')));
    qoT.textContent = ''; qiT.textContent = '';
    if (st.qo) mol(qoT, ...P.qo, st.qo, st.qo === 'QH₂' ? 'red' : 'sq');
    if (st.qi) mol(qiT, ...P.qi, st.qi, st.qi === 'Q' ? 'ox' : 'sq');
    Object.entries(N).forEach(([k, n]) => { n.e.style.display = st[k] ? '' : 'none'; });
    N.rs.g.classList.toggle('want', st.qo === 'QH₂' && !st.rs); N.bl.g.classList.toggle('want', st.qo === 'Q•⁻' && !st.bl);
    qiG.classList.toggle('blk', st.anti);
    tl.set('cyt', st.cyt, '한 바퀴에 2'); tl.set('hout', st.hOut, '한 바퀴에 4'); tl.set('hin', st.hIn, '한 바퀴에 2'); tl.set('ox', st.oxQo); tl.set('red', st.redQi); tl.set('net', st.oxQo - st.redQi, '한 바퀴에 1');
    txt(ui.meta, `Qo ${st.qo || '비어 있음'} · Qi ${st.qi || '비어 있음'} · Q pool QH₂ ${st.pool.qh2}, Q ${st.pool.q}`);
  }
  N.rs.g.addEventListener('click', toRieske); N.bl.g.addEventListener('click', toBL);
  [N.rs.g, N.bl.g].forEach((g, i) => g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); (i ? toBL : toRieske)(); } }));
  lp = loop(root, (dt) => mv.tick(dt));
  draw();
  say('Q pool의 QH₂를 눌러 Qo에 놓아 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _do: { pickPool, toRieske, toBL } };
}

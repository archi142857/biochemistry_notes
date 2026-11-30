/* 17.4 생합성 재료 창고와 보충(anaplerotic reaction)
   회로 안의 oxaloacetate(운반체)가 acetyl CoA를 하나씩 받아 돈다. 바깥 상자를 누르면 그 자리의 중간물질 하나가 생합성 재료로 빠져나감
   운반체가 줄면 acetyl CoA가 들어갈 자리가 모자라 쌓이고, 쌓인 acetyl CoA가 pyruvate carboxylase를 켜(16장: + acetyl CoA)
   pyruvate + CO₂ + ATP → oxaloacetate로 빈자리를 채운다. 더 해 보기: 에너지가 남으면 채운 oxaloacetate가 glucose 쪽으로
   속도(한 바퀴 4.5초, acetyl CoA 1.125초에 하나)는 운반체 4개일 때 맞아떨어지게 정한 그림용 값 */
import { s, txt, card, pane, button, toggle, sayer, tally, movers, loop, REDUCED, clamp } from './kit.js';

const CX = 300, CY = 182, R = 100;
const LAP = 4.5, FEED = LAP / 4;
const NODE = {
  cit: { name: 'citrate', deg: 0, prod: ['fatty acids,', 'sterols'], box: [300, 30] },
  akg: { name: 'α-ketoglutarate', deg: 90, prod: ['glutamate →', 'amino acids, purines'], box: [518, 182] },
  scoa: { name: 'succinyl CoA', deg: 180, prod: ['porphyrins →', 'heme, chlorophyll'], box: [300, 336] },
  oaa: { name: 'oxaloacetate', deg: 270, prod: ['aspartate → amino acids,', 'purines, pyrimidines'], box: [82, 182] },
};
const ENTRY = 315, REFILL = 225;
const NOTES = [
  '빠져나가는 재료는 수업 카드(17.4) 그대로예요: citrate → fatty acids, sterols / α-ketoglutarate → glutamate → 다른 amino acids, purines / succinyl CoA → porphyrins → heme, chlorophyll / oxaloacetate → aspartate → amino acids, purines, pyrimidines.',
  '보충 반응: pyruvate + CO₂ + ATP + H₂O → oxaloacetate + ADP + Pi + 2 H⁺ (pyruvate carboxylase). acetyl CoA가 pyruvate carboxylase를 켜는 것은 16장 gluconeogenesis 조절(+ acetyl CoA)과 같아요.',
  'energy charge가 높으면 채운 oxaloacetate는 glucose 쪽(gluconeogenesis)으로, 낮으면 회로 보충으로 가요. 더 해 보기의 ‘에너지 남음’이 앞의 경우예요.',
  '점 하나는 oxaloacetate 하나에서 시작한 탄소 뼈대 하나예요. 한 바퀴 시간과 acetyl CoA가 오는 간격은 운반체 4개일 때 맞아떨어지게 정한 그림용 숫자예요.',
];
const at = (r, deg) => { const a = (deg * Math.PI) / 180; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; };
const F = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
const gap = (a, b) => ((b - a) % 360 + 360) % 360; /* a에서 시계 방향으로 b까지 */

export function mount(root) {
  const ui = card(root, {
    title: '생합성 재료로 빠지는 중간물질과 oxaloacetate 보충',
    lead: '바깥 상자를 눌러 중간물질을 생합성 재료로 빼 가 보고, 회로가 왜 느려지는지, pyruvate carboxylase가 무엇을 채우는지 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { car: [], queue: 0, feed: 0, pc: true, rich: false, pcAcc: 0, refill: 0, drained: 0, glucose: 0, flags: {}, t: 0 };
  const A = pane(ui.stage, '회로(점 = oxaloacetate에서 시작한 탄소 뼈대)와 바깥으로 나가는 재료', '0 0 600 362', '생합성 재료와 보충', { center: true });
  const v = A.svg;
  s('circle', { cx: CX, cy: CY, r: R, class: 'an-ring' }, v);
  /* 시계 방향 화살 넷 */
  [[0, 90], [90, 180], [180, 270], [270, 360]].forEach(([a0, a1]) => {
    const p = at(R, a1 - 14), th = ((a1 - 14) * Math.PI) / 180, dx = Math.cos(th), dy = Math.sin(th), nx = -Math.sin(th), ny = Math.cos(th);
    const b = [p[0] - 9 * dx, p[1] - 9 * dy];
    s('path', { d: `M${F(p)}L${(b[0] + 5 * nx).toFixed(1)} ${(b[1] + 5 * ny).toFixed(1)}L${(b[0] - 5 * nx).toFixed(1)} ${(b[1] - 5 * ny).toFixed(1)}Z`, class: 'an-head' }, v);
  });
  /* 중간물질 이름(안쪽)과 생합성 상자(바깥) */
  const boxes = {};
  Object.entries(NODE).forEach(([k, n]) => {
    const p = at(R, n.deg), q = at(R - 18, n.deg);
    s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 5, class: 'an-node' }, v);
    const anchor = n.deg === 90 ? 'end' : n.deg === 270 ? 'start' : 'middle';
    s('text', { x: q[0].toFixed(1), y: (q[1] + (n.deg === 0 ? 8 : n.deg === 180 ? 0 : 4)).toFixed(1), 'text-anchor': anchor, class: 't-s t-b' }, v, n.name);
    const [bx, by] = n.box;
    const edge = at(R + 6, n.deg);
    const to = n.deg === 0 ? [bx, by + 22] : n.deg === 180 ? [bx, by - 22] : n.deg === 90 ? [bx - 80, by] : [bx + 80, by];
    s('path', { d: `M${F(edge)}L${F(to)}`, class: 'an-out' }, v);
    const g = s('g', { class: 'an-box', role: 'button', tabindex: 0, 'aria-label': `${n.name}를 ${n.prod.join(' ')} 재료로 빼 가기` }, v);
    s('rect', { x: bx - 80, y: by - 22, width: 160, height: 44, rx: 9 }, g);
    s('text', { x: bx, y: by - 4, 'text-anchor': 'middle', class: 't-s t-b' }, g, n.prod[0]);
    s('text', { x: bx, y: by + 11, 'text-anchor': 'middle', class: 't-s t-b' }, g, n.prod[1]);
    const cnt = s('text', { x: bx + 73, y: by - 9, 'text-anchor': 'end', class: 't-s t-b t-pen an-cnt' }, g, '');
    g.addEventListener('click', () => drain(k));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drain(k); } });
    boxes[k] = { g, cnt, n: 0 };
  });
  /* acetyl CoA 입구와 대기열 */
  const eA = at(170, ENTRY), eB = at(R + 8, ENTRY);
  s('path', { d: `M${F(eA)}L${F(eB)}`, class: 'an-in' }, v);
  s('text', { x: 92, y: 40, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, 'acetyl CoA');
  const qT = s('text', { x: 92, y: 98, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '');
  const qG = s('g', {}, v);
  /* pyruvate carboxylase 입구 */
  const rA = at(176, REFILL), rB = at(R + 8, REFILL);
  const pcG = s('g', { class: 'an-pc' }, v);
  s('path', { d: `M${F(rA)}L${F(rB)}`, class: 'an-in' }, pcG);
  s('text', { x: 92, y: 300, 'text-anchor': 'middle', class: 't-s t-b' }, pcG, 'pyruvate carboxylase');
  s('text', { x: 92, y: 315, 'text-anchor': 'middle', class: 't-s t-mute' }, pcG, 'pyruvate + CO₂ + ATP');
  const pcT = s('text', { x: 92, y: 330, 'text-anchor': 'middle', class: 't-s t-b' }, pcG, '');
  /* glucose 쪽 출구(에너지 남음) */
  const gluG = s('g', { class: 'an-glu' }, v);
  s('text', { x: 92, y: 236, 'text-anchor': 'middle', class: 't-s t-b t-ok' }, gluG, '→ glucose');
  const gluT = s('text', { x: 92, y: 251, 'text-anchor': 'middle', class: 't-s t-mute' }, gluG, '');
  /* 가운데 상태 */
  const midT = s('text', { x: CX, y: CY + 36, 'text-anchor': 'middle', class: 't-m t-b' }, v, '');
  const midS = s('text', { x: CX, y: CY + 54, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '');
  const carG = s('g', {}, v);

  const tl = tally(ui.root, [['car', 'oxaloacetate (회로 안)'], ['queue', 'acetyl CoA 대기'], ['refill', '채운 oxaloacetate'], ['drained', '재료로 나감']]);
  ui.say.after(tl.el);
  const pcTg = toggle(ui.ctl, 'pyruvate carboxylase', true, (x) => { st.pc = x; say(x ? 'pyruvate carboxylase가 다시 있어요. acetyl CoA가 쌓이면 켜져요.' : 'pyruvate carboxylase를 뺐어요. 이제 빠진 oxaloacetate를 채울 길이 없어요. 상자를 눌러 재료를 빼 가 보세요.', true); draw(); });
  button(ui.ctl, '처음으로', () => reset(), 'btn ghost sm');
  const richTg = toggle(ui.more, '에너지 남음 (채운 oxaloacetate → glucose)', false, (x) => {
    st.rich = x;
    say(x ? 'energy charge가 높아 회로가 느려졌어요. pyruvate carboxylase가 만든 oxaloacetate는 회로 대신 glucose 쪽(gluconeogenesis)으로 가요.' : 'energy charge가 낮아 채운 oxaloacetate가 다시 회로를 보충해요.', true);
    draw();
  });

  const mv = movers();
  let acc = 0;
  const lp = loop(v, (dt) => { tick(dt); mv.tick(dt); acc += dt; if (!REDUCED || acc >= 0.5) { acc = 0; draw(); } return true; });

  function reset() {
    mv.clear();
    Object.assign(st, { car: [10, 100, 190, 280].map((d) => ({ d, wait: false })), queue: 0, feed: 0, pcAcc: 0, refill: 0, drained: 0, glucose: 0, flags: {} });
    Object.values(boxes).forEach((b) => { b.n = 0; });
    say('회로 안에 oxaloacetate 4개가 돌며 acetyl CoA를 하나씩 받아요. 바깥 상자를 눌러 재료를 빼 가 보세요.', true);
    draw();
  }

  /* 시간 진행(dt 초) */
  function tick(dt) {
    st.t += dt;
    /* acetyl CoA가 밀려 있으면 citrate synthase가 조금 빨라짐(농도 효과) */
    const w = 360 / (LAP * (st.rich ? 2.5 : 1)) * (1 + 0.12 * Math.min(st.queue, 6));
    /* acetyl CoA가 일정하게 들어옴 */
    st.feed += dt;
    while (st.feed >= FEED) { st.feed -= FEED; st.queue = Math.min(st.queue + 1, 40); }
    /* 운반체: 입구를 지나려면 acetyl CoA 하나가 있어야 함 */
    st.car.forEach((c) => {
      if (c.wait) {
        if (st.queue > 0) { st.queue -= 1; c.wait = false; c.d = (ENTRY + 0.01) % 360; } else return;
      }
      const step = w * dt, g = gap(c.d, ENTRY);
      if (g > 0 && g <= step) {
        if (st.queue > 0) { st.queue -= 1; c.d = (c.d + step) % 360; } else { c.d = ENTRY; c.wait = true; }
      } else c.d = (c.d + step) % 360;
    });
    /* pyruvate carboxylase: acetyl CoA가 쌓일수록 세게 */
    if (st.pc) {
      const a = clamp((st.queue - 1) / 4, 0, 1);
      st.pcAcc += a * dt * 0.5;
      if (st.pcAcc >= 1) {
        st.pcAcc -= 1; st.refill += 1;
        const ghost = s('g', { class: 'an-car new' }, v); s('circle', { r: 7 }, ghost);
        if (st.rich) { st.glucose += 1; mv.add(ghost, rA, [92, 222], 0.9, { fade: true }); }
        else { st.car.push({ d: REFILL, wait: false }); mv.add(ghost, rA, rB, 0.6); }
        if (!st.flags.pc) { st.flags.pc = true; say(st.rich ? 'acetyl CoA가 쌓여 pyruvate carboxylase가 켜졌어요. 만든 oxaloacetate는 glucose 쪽으로 가요(energy charge 높음).' : 'acetyl CoA가 쌓이자 pyruvate carboxylase가 켜져 pyruvate + CO₂ + ATP로 oxaloacetate를 채웠어요(anaplerotic reaction).', true); }
      }
    } else st.pcAcc = 0;
    if (!st.car.length && st.queue >= 3 && !st.flags.stop) { st.flags.stop = true; say('oxaloacetate가 하나도 없어 acetyl CoA가 들어갈 자리가 없어요. 회로가 멈추고 acetyl CoA만 쌓여요.', true); }
    if (st.car.length) st.flags.stop = false;
  }

  function drain(k) {
    const n = NODE[k];
    if (!st.car.length) { say('회로에 남은 oxaloacetate가 없어 더 빼 갈 것이 없어요.', true); return; }
    /* 그 자리에 가장 가까운 운반체 */
    let bi = 0, bd = 999;
    st.car.forEach((c, i) => { const d = Math.min(gap(c.d, n.deg), gap(n.deg, c.d)); if (d < bd) { bd = d; bi = i; } });
    const c = st.car.splice(bi, 1)[0];
    st.drained += 1; boxes[k].n += 1;
    const ghost = s('g', { class: 'an-car' }, v); s('circle', { r: 7 }, ghost);
    mv.add(ghost, at(R, c.d), n.box, 0.7, { fade: true });
    st.flags.pc = false;
    say(`${n.name}를 ${n.prod.join(' ')} 재료로 빼 갔어요. 회로 안 oxaloacetate가 ${st.car.length}개로 줄었어요.`
      + (st.car.length === 0 ? ' 이제 acetyl CoA가 들어갈 자리가 없어요.' : st.pc ? ' acetyl CoA가 쌓이는지 보세요.' : ' pyruvate carboxylase가 없어 채울 수 없어요.'), true);
    draw();
  }

  function draw() {
    carG.innerHTML = '';
    let nw = 0;
    st.car.forEach((c) => { const d = c.wait ? ENTRY - 11 * nw++ : c.d; const p = at(R, d); const g = s('g', { class: 'an-car' + (c.wait ? ' wait' : ''), transform: `translate(${F(p)})` }, carG); s('circle', { r: 7 }, g); });
    qG.innerHTML = '';
    const shown = Math.min(st.queue, 12);
    for (let i = 0; i < shown; i++) s('circle', { cx: 52 + (i % 6) * 16, cy: 58 + Math.floor(i / 6) * 16, r: 6, class: 'an-q' }, qG);
    txt(qT, st.queue > 12 ? `대기 ${st.queue}개` : st.queue ? `대기 ${st.queue}개` : '대기 없음');
    const a = st.pc ? clamp((st.queue - 1) / 4, 0, 1) : 0;
    txt(pcT, !st.pc ? '없음' : a >= 0.75 ? '켜짐 (acetyl CoA 많음)' : a > 0 ? '조금 켜짐' : '꺼짐');
    pcT.setAttribute('class', 't-s t-b ' + (!st.pc ? 't-red' : a > 0 ? 't-ok' : 't-mute'));
    pcG.classList.toggle('off', !st.pc);
    gluG.classList.toggle('on', st.rich);
    txt(gluT, st.rich ? `glucose 쪽 ${st.glucose}개` : '');
    const n = st.car.length;
    txt(midT, n ? `oxaloacetate ${n}개가 도는 중` : '회로 멈춤');
    midT.setAttribute('class', 't-m t-b' + (n ? '' : ' t-red'));
    txt(midS, st.rich ? '에너지 남음: 천천히 돌아요' : n >= 4 ? 'acetyl CoA를 제때 받아요' : n ? 'acetyl CoA가 밀려요' : 'acetyl CoA가 들어갈 자리 없음');
    Object.values(boxes).forEach((b) => txt(b.cnt, b.n ? `${b.n}` : ''));
    tl.set('car', n); tl.set('queue', st.queue); tl.set('refill', st.refill); tl.set('drained', st.drained);
    txt(ui.meta, `운반체 ${n} · 대기 ${st.queue} · 보충 ${st.refill} · glucose ${st.glucose}`);
  }

  reset();
  return {
    destroy() { lp.stop(); mv.clear(); },
    _st: st, _drain: drain,
    _tick: (sec) => { for (let x = 0; x < sec; x += 0.05) tick(0.05); draw(); },
    _pc: (x) => { pcTg.set(x); st.pc = x; draw(); },
    _rich: (x) => { richTg.set(x); st.rich = x; draw(); },
  };
}

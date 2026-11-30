/* 18.3 호흡 사슬: NADH나 succinate를 넣고 저해제를 켜면 운반체의 환원 정도가 바뀐다(crossover)
   모형: 운반체마다 환원된 비율 r(0–1). 이웃 사이 전자 흐름 J = k · r(앞) · (1 − r(뒤)), 막힌 단계는 0
   H⁺: 전자 2개에 Complex I 4, III 2, IV 4 (슬라이드 Part II의 분배, 합 10. 교과서는 III 4, IV 2)
   저해제: rotenone, amytal(I → Q), antimycin A(III), cyanide, azide, CO(IV → O₂) */
import { s, txt, loop, card, pane, toggle, button, sayer, tally, movers, REDUCED } from './kit.js';

const K = 6, KN = 3, KS = 2;
const CAP = { I: 1, Q: 3, II: 1, III: 1, c: 0.6, IV: 1 };
const NAME = { I: 'Complex I', Q: 'Q pool', II: 'Complex II', III: 'Complex III', c: 'cytochrome c', IV: 'Complex IV' };
const NOTES = [
  '운반체의 환원 정도를 보고 순서를 정하는 방법은 Chance와 Williams(1950년대)가 분광법으로 썼어요. 저해제를 넣으면 막힌 곳 앞은 환원되고 뒤는 산화돼요(crossover). 그림의 막대가 그 환원 정도예요.',
  'H⁺ 수는 NADH 하나(전자 2개)에 Complex I 4, III 2, IV 4로 슬라이드 Part II의 분배를 따랐어요. 교과서는 III 4, IV 2로 세지만 합은 10으로 같아요. succinate의 전자는 Complex II(펌프 아님)로 들어와 I을 건너뛰어 6이에요.',
  '저해제 자리: rotenone과 amytal은 Complex I에서 Q로 가는 길, antimycin A는 Complex III, cyanide와 azide, CO는 Complex IV에서 O₂로 가는 길을 막아요(18.6b 표). 모형은 막힌 단계의 흐름만 0으로 했어요.',
  '속도 상수와 운반체 양(Q pool은 다른 운반체의 3배)은 모양을 보이려고 정한 값이에요. 실제 세포에서는 proton-motive force가 클수록 전자 흐름이 느려져요(18.6b의 respiratory control). 이 그림에서는 그 효과를 뺐어요.',
];

export function mount(root, variant) {
  const entry = variant === 'entry';
  const ui = card(root, {
    title: entry ? '전자가 들어오는 두 문: Complex I과 Complex II' : '호흡 사슬: 전자를 흘리고 저해제로 막아 보기',
    lead: entry
      ? 'NADH와 succinate를 하나씩 켜 보세요. NADH의 전자는 Complex I(FMN → Fe-S)에서 H⁺ 4개를 퍼내고 Q로 가고, succinate의 전자는 Complex II(FAD → Fe-S)에서 H⁺ 없이 Q로 가요. 전자 2개가 O₂까지 가는 동안 퍼낸 H⁺ 수를 비교해 보세요.'
      : 'NADH나 succinate를 켜면 전자가 흘러요. 저해제를 켜면 막힌 곳 앞의 운반체는 환원된 채로 쌓이고 뒤는 산화돼요(막대가 환원 정도). 어디가 막혔는지 막대로 맞혀 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { nadh: !entry, succ: entry, o2: true, rot: false, anti: false, cn: false, r: { I: 0, Q: 0, II: 0, III: 0, c: 0, IV: 0 }, j: {}, h: 0, o2used: 0, nadhUsed: 0, succUsed: 0, acc: {} };

  const A = pane(ui.stage, '안쪽 막 (위: intermembrane space, 아래: matrix)', '0 0 640 330', '호흡 사슬');
  const v = A.svg;
  s('text', { x: 14, y: 20, class: 't-s t-mute' }, v, 'intermembrane space (H⁺가 쌓이는 쪽)');
  s('text', { x: 14, y: 322, class: 't-s t-mute' }, v, 'matrix');
  s('rect', { x: 0, y: 112, width: 640, height: 84, class: 'ch-mem' }, v);
  s('path', { d: 'M0 116H640M0 192H640', class: 'ch-lip' }, v);
  /* H⁺ 길 */
  const HX = { I: 72, III: 362, IV: 560 };
  Object.values(HX).forEach((x) => s('path', { d: `M${x} 238V52`, class: 'ch-hp' }, v));
  const hfly = s('g', {}, v);
  const hT = {};
  [['I', 4], ['III', 2], ['IV', 4]].forEach(([k, n]) => { hT[k] = s('text', { x: HX[k], y: 44, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, `H⁺ ${n}`); });
  /* 운반체 */
  const BOX = { I: [50, 96, 100, 116], II: [172, 140, 72, 96], III: [340, 96, 80, 116], IV: [484, 96, 96, 116] };
  const SUB = { I: 'FMN, Fe-S', II: 'FAD, Fe-S', III: 'heme b, c1', IV: 'heme a, a3, Cu' };
  const car = {};
  Object.entries(BOX).forEach(([k, [x, y, w, hh]]) => {
    const g = s('g', { class: 'ch-cx' }, v);
    s('rect', { x, y, width: w, height: hh, rx: 16 }, g);
    s('text', { x: x + w / 2, y: y + 22, 'text-anchor': 'middle', class: 't-s t-b' }, g, NAME[k].replace('Complex ', ''));
    s('text', { x: x + w / 2, y: y + 38, 'text-anchor': 'middle', class: 't-s t-mute' }, g, SUB[k]);
    const bw = w - 24;
    s('rect', { x: x + 12, y: y + hh - 22, width: bw, height: 9, rx: 4, class: 'ch-mt' }, g);
    const bar = s('rect', { x: x + 12, y: y + hh - 22, width: 0, height: 9, rx: 4, class: 'ch-mb' }, g);
    const pc = s('text', { x: x + w / 2, y: y + hh - 28, 'text-anchor': 'middle', class: 't-s' }, g, '');
    car[k] = { g, bar, bw, pc };
  });
  /* Q pool과 cytochrome c */
  const qg = s('g', { class: 'ch-cx ch-q' }, v);
  s('ellipse', { cx: 290, cy: 146, rx: 38, ry: 22 }, qg);
  s('text', { x: 290, y: 142, 'text-anchor': 'middle', class: 't-s t-b' }, qg, 'Q');
  const qpc = s('text', { x: 290, y: 157, 'text-anchor': 'middle', class: 't-s' }, qg, '');
  s('rect', { x: 262, y: 172, width: 56, height: 8, rx: 4, class: 'ch-mt' }, qg);
  const qbar = s('rect', { x: 262, y: 172, width: 0, height: 8, rx: 4, class: 'ch-mb' }, qg);
  car.Q = { g: qg, bar: qbar, bw: 56, pc: qpc };
  const cg = s('g', { class: 'ch-cx ch-c' }, v);
  s('circle', { cx: 455, cy: 72, r: 22 }, cg);
  s('text', { x: 455, y: 76, 'text-anchor': 'middle', class: 't-s t-b' }, cg, 'cyt c');
  const cpc = s('text', { x: 455, y: 42, 'text-anchor': 'middle', class: 't-s' }, cg, '');
  s('rect', { x: 435, y: 98, width: 40, height: 7, rx: 3, class: 'ch-mt' }, cg);
  const cbar = s('rect', { x: 435, y: 98, width: 0, height: 7, rx: 3, class: 'ch-mb' }, cg);
  car.c = { g: cg, bar: cbar, bw: 40, pc: cpc };
  /* 기질과 O₂ */
  const subN = s('text', { x: 100, y: 266, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'NADH → NAD⁺');
  const subS = s('text', { x: 208, y: 288, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'succinate → fumarate');
  const o2T = s('text', { x: 540, y: 266, 'text-anchor': 'middle', class: 't-s t-b' }, v, '½O₂ + 2H⁺ → H₂O');
  s('path', { d: 'M100 252V214', class: 'ch-e' }, v); s('path', { d: 'M208 274V238', class: 'ch-e' }, v); s('path', { d: 'M532 214V250', class: 'ch-e' }, v);
  /* 막힌 곳 표시 */
  const BLK = { rot: [161, 124, 'rotenone', 161, 108], anti: [422, 88, 'antimycin A', 380, 230], cn: [532, 232, 'cyanide', 600, 236] };
  const blk = {};
  Object.entries(BLK).forEach(([k, [x, y, name, lx, ly]]) => {
    const g = s('g', { class: 'ch-x' }, v);
    s('path', { d: `M${x - 7} ${y - 7}L${x + 7} ${y + 7}M${x + 7} ${y - 7}L${x - 7} ${y + 7}`, class: 'ch-xx' }, g);
    s('text', { x: lx, y: ly, 'text-anchor': 'middle', class: 't-s t-b t-red' }, g, name);
    g.style.display = 'none';
    blk[k] = g;
  });
  const fly = s('g', {}, v);
  /* 전자가 지나가는 길: [흐름 이름, 시작, 끝] */
  const PATH = { jN: [[100, 252], [100, 196]], jIQ: [[150, 150], [252, 146]], jS: [[208, 274], [208, 214]], jIIQ: [[244, 166], [262, 158]], jQ3: [[328, 146], [348, 146]], jIIIc: [[410, 96], [434, 80]], jcIV: [[476, 80], [500, 96]], jO: [[532, 210], [532, 248]] };
  const spawnAcc = {};

  const tl = tally(ui.root, [['h', 'H⁺ / 전자 2개'], ['o2', 'O₂ 소비 속도'], ['nadh', 'NADH 산화'], ['succ', 'succinate 산화'], ['hs', '퍼낸 H⁺']]);
  ui.say.after(tl.el);
  const T = {};
  const gS = h2(ui.ctl, '전자를 주는 것');
  T.nadh = toggle(gS, 'NADH', st.nadh, (x) => set('nadh', x));
  T.succ = toggle(gS, 'succinate', st.succ, (x) => set('succ', x));
  T.o2 = toggle(gS, 'O₂', true, (x) => set('o2', x));
  const gI = h2(ui.ctl, '저해제');
  T.rot = toggle(gI, 'rotenone (I)', false, (x) => set('rot', x));
  T.anti = toggle(gI, 'antimycin A (III)', false, (x) => set('anti', x));
  T.cn = toggle(gI, 'cyanide (IV)', false, (x) => set('cn', x));
  button(ui.ctl, '처음으로', () => { Object.assign(st, { nadh: !entry, succ: entry, o2: true, rot: false, anti: false, cn: false, r: { I: 0, Q: 0, II: 0, III: 0, c: 0, IV: 0 }, h: 0, o2used: 0, nadhUsed: 0, succUsed: 0 }); Object.entries(T).forEach(([k, t]) => t.set(st[k])); say('처음으로 되돌렸어요.', true); draw(); kick(); }, 'btn ghost sm');

  function h2(parent, label) { const g = document.createElement('div'); g.className = 'sim-grp'; const k = document.createElement('span'); k.className = 'sim-grp-k'; k.textContent = label; g.appendChild(k); parent.appendChild(g); return g; }
  const SAY = {
    nadh: ['NADH를 넣었어요. 전자가 Complex I → Q → III → cytochrome c → IV → O₂로 흘러요.', 'NADH를 뺐어요.'],
    succ: ['succinate를 넣었어요. 전자가 Complex II를 거쳐 Q로 들어와요. Complex II는 H⁺를 퍼내지 않아요.', 'succinate를 뺐어요.'],
    o2: ['O₂를 다시 넣었어요.', 'O₂를 뺐어요. 마지막 전자 수용체가 없어 모든 운반체가 환원된 채로 멈춰요. 숨을 못 쉬면 H⁺를 퍼내지 못해 ATP synthase도 멈춰요(18.6b).'],
    rot: ['rotenone은 Complex I에서 Q로 가는 길을 막아요. Complex I은 환원된 채로 남고 Q부터 뒤는 산화돼요. succinate를 켜면 Complex II로 돌아 들어가 다시 흘러요(H⁺ 6).', 'rotenone을 뺐어요.'],
    anti: ['antimycin A는 Complex III를 막아요. Q pool과 Complex I, II는 환원되고 cytochrome c와 IV는 산화돼요. NADH도 succinate도 O₂까지 가지 못해요.', 'antimycin A를 뺐어요.'],
    cn: ['cyanide는 Complex IV에서 O₂로 가는 길을 막아요. 앞의 운반체가 모두 환원돼요. CO와 azide도 같은 자리예요.', 'cyanide를 뺐어요.'],
  };
  function set(k, x) { st[k] = x; T[k].set(x); blk[k] && (blk[k].style.display = x ? '' : 'none'); say(SAY[k][x ? 0 : 1], true); draw(); kick(); }
  function flux() {
    const r = st.r;
    return {
      jN: KN * (st.nadh ? 1 : 0) * (1 - r.I), jIQ: st.rot ? 0 : K * r.I * (1 - r.Q),
      jS: KS * (st.succ ? 1 : 0) * (1 - r.II), jIIQ: K * r.II * (1 - r.Q),
      jQ3: K * r.Q * (1 - r.III), jIIIc: st.anti ? 0 : K * r.III * (1 - r.c),
      jcIV: K * r.c * (1 - r.IV), jO: st.o2 && !st.cn ? K * r.IV : 0,
    };
  }
  function step(dt, quiet) {
    const j = flux(), r = st.r;
    const d = { I: j.jN - j.jIQ, Q: j.jIQ + j.jIIQ - j.jQ3, II: j.jS - j.jIIQ, III: j.jQ3 - j.jIIIc, c: j.jIIIc - j.jcIV, IV: j.jcIV - j.jO };
    Object.keys(r).forEach((k) => { r[k] = Math.min(1, Math.max(0, r[k] + (d[k] / CAP[k]) * dt)); });
    st.j = j;
    st.h += (2 * j.jIQ + j.jIIIc + 2 * j.jO) * dt; st.o2used += (j.jO / 4) * dt; st.nadhUsed += (j.jN / 2) * dt; st.succUsed += (j.jS / 2) * dt;
    if (!REDUCED && !quiet) Object.entries(PATH).forEach(([k, [a, b]]) => {
      spawnAcc[k] = (spawnAcc[k] || 0) + j[k] * dt * 2.2;
      while (spawnAcc[k] >= 1) {
        spawnAcc[k] -= 1;
        const e = s('g', { class: 'ch-dot' }, fly); s('circle', { r: 3.4 }, e);
        mv.add(e, a, b, 0.45);
      }
    });
    if (!REDUCED && !quiet) [['I', 2 * j.jIQ], ['III', j.jIIIc], ['IV', 2 * j.jO]].forEach(([k, f]) => {
      spawnAcc['h' + k] = (spawnAcc['h' + k] || 0) + f * dt * 0.9;
      while (spawnAcc['h' + k] >= 1) { spawnAcc['h' + k] -= 1; const e = s('g', { class: 'ch-h' }, hfly); s('text', { 'text-anchor': 'middle', y: 4, class: 't-s t-b' }, e, 'H⁺'); mv.add(e, [HX[k], 236], [HX[k], 56], 1.1, { fade: true }); }
    });
  }
  function draw() {
    const r = st.r, j = st.j.jO !== undefined ? st.j : flux();
    Object.entries(car).forEach(([k, c]) => {
      c.bar.setAttribute('width', (r[k] * c.bw).toFixed(1));
      txt(c.pc, `환원 ${Math.round(r[k] * 100)}%`);
      c.g.classList.toggle('red', r[k] > 0.8); c.g.classList.toggle('ox', r[k] < 0.05);
    });
    subN.classList.toggle('ch-off', !st.nadh); subS.classList.toggle('ch-off', !st.succ); o2T.classList.toggle('ch-off', !st.o2);
    const pumpI = 2 * j.jIQ, pumpIII = j.jIIIc, pumpIV = 2 * j.jO;
    [['I', pumpI], ['III', pumpIII], ['IV', pumpIV]].forEach(([k, f]) => hT[k].classList.toggle('ch-off', f < 0.02));
    const ratio = j.jO > 0.02 ? (pumpI + pumpIII + pumpIV) / (j.jO / 2) : null;
    tl.set('h', ratio === null ? '–' : ratio.toFixed(1), 'NADH 10, succinate 6');
    tl.set('o2', (j.jO / 4).toFixed(2), '처음 NADH만: 0.40'); tl.set('nadh', st.nadhUsed.toFixed(1)); tl.set('succ', st.succUsed.toFixed(1)); tl.set('hs', Math.round(st.h));
    /* crossover: 앞은 환원, 뒤는 산화인 첫 자리 */
    const order = ['I', 'Q', 'III', 'c', 'IV'];
    let cross = '';
    for (let i = 0; i < order.length - 1; i++) if (r[order[i]] > 0.85 && r[order[i + 1]] < 0.15) { cross = `환원과 산화가 갈리는 곳: ${NAME[order[i]]}(환원) → ${NAME[order[i + 1]]}(산화)`; break; }
    if (!cross && j.jO < 0.02 && r.IV > 0.85) cross = 'Complex IV까지 모두 환원됐어요. O₂로 가는 길이 막혔어요';
    txt(ui.meta, cross || `O₂ 소비 ${(j.jO / 4).toFixed(2)} · 펌핑 I ${pumpI.toFixed(1)}, III ${pumpIII.toFixed(1)}, IV ${pumpIV.toFixed(1)}`);
  }
  lp = loop(root, (dt) => { step(dt); mv.tick(dt); draw(); return true; });
  draw();
  say(entry ? 'succinate만 켜져 있어요. NADH로 바꿔 H⁺ 수를 비교해 보세요.' : '저해제를 하나 켜 보세요. 어느 운반체가 환원된 채로 남나요?', true);
  return {
    destroy() { lp.stop(); }, _st: st,
    _run: (sec) => { for (let i = 0; i < sec * 60; i++) step(1 / 60, true); draw(); const j = flux(); return { r: { ...st.r }, ratio: j.jO > 0.02 ? (2 * j.jIQ + j.jIIIc + 2 * j.jO) / (j.jO / 2) : null, o2: j.jO / 4 }; },
  };
}

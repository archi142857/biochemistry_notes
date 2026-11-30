/* 18.6b 산소 전극: mitochondria에 기질, ADP, 저해제, uncoupler를 넣으며 O₂ 소비 곡선 그리기
   모형(1 ml, nmol): 전자 흐름 J = 20 (1 − Δp) e⁻/s, O₂ 소비 J/4. H⁺ 펌핑은 전자 2개에 NADH 10, succinate 6
   ATP synthase V = 14 · ADP/(20 + ADP) · (Δp − 0.5)/0.5, ATP 하나에 H⁺ 4(수송 포함), 새는 H⁺ 5.3 Δp (DNP를 넣으면 +200 Δp)
   ADP를 넣으면 state 3(빠름), 다 쓰면 state 4(느림, 멈추지 않음) */
import { s, txt, loop, card, pane, button, sayer, tally } from './kit.js';

const ADDS = [
  ['mito', 'mitochondria', 'sub'], ['nadh', 'glutamate + malate', 'sub'], ['succ', 'succinate', 'sub'], ['adp', 'ADP 100 nmol', 'sub'],
  ['rot', 'rotenone', 'inh'], ['oligo', 'oligomycin', 'inh'], ['atr', 'atractyloside', 'inh'], ['dnp', 'DNP', 'inh'], ['cn', 'cyanide', 'inh'],
];
const SAY = {
  mito: 'mitochondria를 넣었어요. 기질이 없어 O₂를 거의 쓰지 않아요.',
  nadh: 'glutamate와 malate를 넣었어요. matrix에서 NADH가 생겨 Complex I로 전자가 들어가요. ADP가 없으니 H⁺가 쌓여 곧 느려져요(state 4).',
  succ: 'succinate를 넣었어요. 전자가 Complex II로 들어가요(전자 2개에 H⁺ 6).',
  adp: 'ADP를 넣었어요. ATP synthase가 H⁺를 들여보내 gradient가 줄면 전자 흐름이 빨라져요(state 3). ADP를 다 쓰면 다시 느려져요.',
  rot: 'rotenone: Complex I이 막혀 NADH의 전자가 들어가지 못해요. succinate는 Complex II로 돌아 들어가요.',
  oligo: 'oligomycin: ATP synthase(F0)가 막혀 ADP가 있어도 H⁺가 들어오지 못해요. gradient가 쌓여 O₂ 소비가 state 4로 떨어져요.',
  atr: 'atractyloside: ATP-ADP translocase가 막혀 ADP가 matrix로 들어가지 못해요. ATP synthase가 일할 ADP가 없어요.',
  dnp: 'DNP(uncoupler): H⁺를 막 너머로 실어 날라 gradient가 사라져요. ATP 없이 전자만 빨리 흘러 O₂를 많이 쓰고 에너지는 열이 돼요.',
  cn: 'cyanide: Complex IV가 막혀 O₂가 마지막 전자 수용체가 되지 못해요. O₂ 소비가 멈춰요. DNP를 넣어도 다시 흐르지 않아요.',
};
const NOTES = [
  '산소 전극(Clark electrode) 실험 그래프예요. 1111 수업: O₂ 소비 그래프를 주고 설명하라고 하면 설명할 수 있어야 해요. ADP를 넣으면 기울기가 급해지고(state 3), ADP가 다 ATP가 되면 다시 완만해져요(state 4). 멈추는 것이 아니라 느려지는 거예요.',
  '모형: 전자 흐름은 proton-motive force가 클수록 느려져요(J = 20 (1 − Δp)). H⁺는 전자 2개에 NADH 10, succinate 6, ATP 하나에 H⁺ 4(합성 3 + 수송 1)로 18.6a와 같게 놓았어요. 막은 조금 새요(basal leak). 그래서 P/O는 이론값(2.5, 1.5)보다 조금 작게 나와요.',
  'P/O: 넣은 ADP(nmol)를 state 3 동안 쓴 O 원자(nmol, O₂의 2배)로 나눈 값이에요. state 3 속도 ÷ state 4 속도가 respiratory control ratio(RCR)예요. 숫자(속도, 새는 정도, 시간)는 모양을 보이려고 정한 값이에요.',
  '저해제 자리(18.6b 표): rotenone은 Complex I, oligomycin은 ATP synthase의 F0, atractyloside는 ATP-ADP translocase, cyanide는 Complex IV. DNP는 uncoupler예요. 교과서 그림의 oligomycin 뒤 DNP처럼, uncoupler는 ATP synthase가 막혀 있어도 전자 흐름을 되살려요.',
];

export function mount(root) {
  const ui = card(root, {
    title: '산소 전극: ADP와 저해제를 넣으며 O₂ 소비 보기',
    lead: '실험 순서대로 넣어 보세요. mitochondria, 기질, ADP를 넣은 뒤 oligomycin, DNP, cyanide 같은 것을 넣으면 O₂ 곡선의 기울기가 바뀌어요. 같은 것을 다른 순서로 넣어 보며 왜 그런지 생각해 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  const init = () => Object.assign(st, { t: 0, o2: 240, adp: 0, atp: 0, dp: 0, J: 0, V: 0, on: {}, hist: [[0, 240]], ev: [], pulse: null, po: null, r3: null, r4: null, mode: '', run: false });
  init();

  const A = pane(ui.stage, 'O₂ 농도 (µM)', '0 0 640 300', '산소 전극 기록');
  const g = A.svg;
  const X0 = 52, X1 = 620, Y0 = 262, Y1 = 22, TMAX = 360;
  const gy = (o) => Y0 - (o / 250) * (Y0 - Y1);
  const gx = (t) => X0 + (Math.min(t, TMAX) / TMAX) * (X1 - X0);
  [0, 50, 100, 150, 200, 250].forEach((o) => { s('path', { d: `M${X0} ${gy(o)}H${X1}`, class: 'oe-gl' }, g); s('text', { x: X0 - 8, y: gy(o) + 4, 'text-anchor': 'end', class: 't-s t-mute' }, g, String(o)); });
  [0, 60, 120, 180, 240, 300, 360].forEach((t) => s('text', { x: gx(t), y: Y0 + 18, 'text-anchor': 'middle', class: 't-s t-mute' }, g, `${t / 60}분`));
  const evG = s('g', {}, g);
  const line = s('polyline', { class: 'oe-l', points: '' }, g);
  const dot = s('circle', { r: 4.5, class: 'oe-dot' }, g);
  const modeT = s('text', { x: X1, y: 16, 'text-anchor': 'end', class: 't-s t-b' }, g, '');

  const tl = tally(ui.root, [['rate', 'O₂ 소비 (µM/분)'], ['dp', 'proton-motive force'], ['adp', 'ADP (nmol)'], ['atp', '만든 ATP'], ['po', 'P/O'], ['rcr', 'RCR']]);
  ui.say.after(tl.el);
  const gSub = document.createElement('div'); gSub.className = 'sim-grp'; gSub.innerHTML = '<span class="sim-grp-k">넣기</span>'; ui.ctl.appendChild(gSub);
  const gInh = document.createElement('div'); gInh.className = 'sim-grp'; gInh.innerHTML = '<span class="sim-grp-k">저해제, uncoupler</span>'; ui.ctl.appendChild(gInh);
  const btn = {};
  ADDS.forEach(([k, name, grp]) => { btn[k] = button(grp === 'sub' ? gSub : gInh, name, () => add(k), 'btn ghost sm'); });
  button(ui.ctl, '처음으로', () => { init(); evG.textContent = ''; Object.values(btn).forEach((b) => b.setAttribute('aria-pressed', 'false')); say('처음으로 되돌렸어요. 공기로 포화된 buffer(O₂ 240 µM)만 있어요.', true); draw(); }, 'btn ghost sm');

  function add(k) {
    if (k !== 'mito' && !st.on.mito) { say('먼저 mitochondria를 넣어 주세요.', true); return; }
    if (k === 'adp') {
      st.adp += 100; st.pulse = { o2: st.o2, t: st.t, n: 100 };
    } else {
      if (st.on[k]) { say(`${ADDS.find((a) => a[0] === k)[1]}: 이미 넣었어요.`, true); return; }
      st.on[k] = true; btn[k].setAttribute('aria-pressed', 'true');
    }
    st.ev.push({ t: st.t, label: ADDS.find((a) => a[0] === k)[1].replace(' 100 nmol', '') });
    st.run = true;
    say(SAY[k], true);
    draw(); kick();
  }
  function step(dt) {
    const on = st.on;
    const subs = [on.nadh && !on.rot ? 'n' : null, on.succ ? 's' : null].filter(Boolean);
    const ok = on.mito && subs.length && st.o2 > 0 && !on.cn;
    const n = subs.length === 2 ? 4 : subs[0] === 'n' ? 5 : 3; /* 전자 하나에 H⁺ (NADH 10/2, succinate 6/2) */
    let J = ok ? 20 * Math.max(0, 1 - st.dp) * Math.min(1, st.o2 / 5) : 0;
    const V = on.mito && !on.oligo && !on.atr ? (14 * st.adp) / (20 + st.adp) * Math.max(0, st.dp - 0.5) / 0.5 : 0;
    const leak = (5.3 + (on.dnp ? 200 : 0)) * st.dp;
    st.dp = Math.max(0, Math.min(1, st.dp + ((n * J - 4 * V - leak) / 40) * dt));
    st.adp = Math.max(0, st.adp - V * dt); st.atp += V * dt;
    st.o2 = Math.max(0, st.o2 - (J / 4) * dt);
    st.J = J; st.V = V; st.t += dt;
    /* ADP 한 번이 끝나면 P/O */
    if (st.pulse && st.adp < 0.5) { const dO = 2 * (st.pulse.o2 - st.o2); st.po = dO > 0.5 ? st.pulse.n / dO : null; st.r3 = st.pulse.r3 || st.r3; st.pulse = null; }
    const rate = (J / 4) * 60;
    if (st.pulse && st.adp > 50) st.pulse.r3 = Math.max(st.pulse.r3 || 0, rate);
    if (!st.pulse && on.mito && subs.length && !on.dnp && !on.oligo && !on.atr && !on.cn && st.adp < 0.5 && st.dp > 0.9) st.r4 = rate;
  }
  function draw() {
    const pts = st.hist.map(([t, o]) => `${gx(t).toFixed(1)},${gy(o).toFixed(1)}`).join(' ');
    line.setAttribute('points', pts);
    dot.setAttribute('cx', gx(st.t).toFixed(1)); dot.setAttribute('cy', gy(st.o2).toFixed(1));
    evG.textContent = '';
    st.ev.forEach((e) => { const x = gx(e.t); s('path', { d: `M${x.toFixed(1)} ${Y1}V${Y0}`, class: 'oe-ev' }, evG); s('text', { x: x + 4, y: Y0 - 6, class: 't-s t-b oe-lb', transform: `rotate(-90 ${(x + 4).toFixed(1)} ${Y0 - 6})`, dy: '0.9em' }, evG, e.label); });
    const rate = (st.J / 4) * 60;
    const on = st.on;
    st.mode = !on.mito ? '' : st.o2 <= 0.5 ? 'O₂ 바닥' : on.cn ? '멈춤 (cyanide)' : !st.J ? '전자 없음' : on.dnp ? 'uncoupled (빠름, ATP 없음)' : st.V > 0.5 ? 'state 3 (ADP 있음)' : 'state 4 (느림)';
    txt(modeT, st.mode);
    tl.set('rate', rate.toFixed(0)); tl.set('dp', `${Math.round(st.dp * 100)}%`); tl.set('adp', Math.round(st.adp)); tl.set('atp', Math.round(st.atp));
    tl.set('po', st.po ? st.po.toFixed(1) : '–', 'NADH 2.5, succinate 1.5'); tl.set('rcr', st.r3 && st.r4 ? (st.r3 / st.r4).toFixed(1) : '–', 'state 3 ÷ state 4');
    txt(ui.meta, `${Math.floor(st.t / 60)}분 ${String(Math.floor(st.t % 60)).padStart(2, '0')}초 · O₂ ${st.o2.toFixed(0)} µM · ${st.mode || '빈 전극'}`);
  }
  let acc = 0;
  lp = loop(root, (dt) => {
    if (!st.run) return false;
    const sim = dt * 6;
    for (let i = 0; i < 6; i++) step(sim / 6);
    acc += sim;
    if (acc >= 1) { acc = 0; st.hist.push([st.t, st.o2]); }
    draw();
    if (st.t >= TMAX) { st.run = false; say('6분이 지나 기록을 멈췄어요. 처음으로 되돌려 다른 순서로 넣어 보세요.', true); return false; }
    return true;
  });
  draw();
  say('mitochondria부터 넣어 보세요.', true);
  return {
    destroy() { lp.stop(); }, _st: st, _add: add,
    _run: (sec) => { for (let i = 0; i < sec * 50; i++) { step(1 / 50); if (i % 50 === 0) st.hist.push([st.t, st.o2]); } draw(); return { rate: (st.J / 4) * 60, dp: st.dp, adp: st.adp, po: st.po, r3: st.r3, r4: st.r4, mode: st.mode }; },
  };
}

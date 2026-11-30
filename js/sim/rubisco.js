/* 20.1b, 20.1c, 20.2 rubisco: CO₂와 O₂가 같은 자리를 두고 겨룬다
   - 카복실화: RuBP + CO₂ → 3-PG 2 / 산소화: RuBP + O₂ → 3-PG + phosphoglycolate(C2) → glycolate → glyoxylate → glycine, glycine 2 → serine + CO₂ + NH₄⁺, NH₄⁺ + glutamate → glutamine
   - vc/vo = S × [CO₂]/[O₂]. S(특이도)와 CO₂ 녹는 양은 온도가 오르면 줄어 산소화가 늘어난다(대략의 모델)
   - C4: mesophyll의 PEP carboxylase가 CO₂를 malate로 붙잡아 bundle-sheath로 나르면 rubisco 주변 CO₂가 약 10배. CO₂ 하나에 ATP 1개 더(교수 기준, 교과서는 ATP → AMP라 2개분)
   - Mg²⁺와 carbamate가 없으면 rubisco가 일하지 않는다 */
import { s, h, set, txt, loop, card, pane, button, toggle, seg, slider, group, sayer, tally, movers, token, REDUCED } from './kit.js';

const NOTES = [
  'rubisco 반응(ΔG°′ −51.9 kJ/mol), Mg²⁺와 carbamate, C2에 CO₂가 붙는 것은 슬라이드 8 p.3이에요. 산소화에서 아미노산까지의 길(phosphoglycolate → glycolate → glyoxylate → glycine → serine, NH₄⁺ → glutamine)은 슬라이드 8 p.4와 1102 수업 그대로예요.',
  '산소화 비율은 vc/vo = S × [CO₂]/[O₂]로 셌어요. S는 25 °C에서 약 90(C3 식물 rubisco), 공기(CO₂ 400 ppm, O₂ 21%)에서 녹아 있는 CO₂ 약 8 μM, O₂ 약 250 μM으로 놓아 약 25%가 산소화예요. 온도가 오르면 S와 CO₂ 녹는 양이 더 빨리 줄어 산소화가 늘어요. 숫자는 대략의 모델이에요.',
  '광호흡은 phosphoglycolate 2개마다 CO₂ 1개와 NH₄⁺ 1개를 내요(glycine 2 → serine + CO₂ + NH₄⁺). 그래서 고정한 탄소 일부를 잃어요. NH₄⁺는 glutamine synthetase로 다시 붙잡아요.',
  'C4는 bundle-sheath cell의 CO₂를 약 10배로 높였다고 놓았어요. CO₂ 하나를 나르는 데 ATP 1개(교수 기준)라 hexose 하나에 ATP 18 + 6 = 24예요. 슬라이드와 교과서 식은 ATP → AMP를 2개분으로 세어 30이에요(1111 수업: 답안은 24).',
  '동물세포에는 없는 일이에요. 정상 경로가 아니라 O₂가 잘못 들어가서 생기는 일(catalytic imperfection)이에요.',
];

export function mount(root, variant) {
  const ui = card(root, {
    title: variant === 'c4' ? 'C4 pathway: CO₂를 모아 산소화 줄이기' : variant === 'pr' ? 'rubisco가 O₂를 붙이면: photorespiration에서 아미노산까지' : 'rubisco: CO₂와 O₂의 자리 다툼',
    lead: variant === 'c4'
      ? 'C3 잎과 C4 잎을 바꿔 가며 온도를 올려 보세요. C4는 mesophyll에서 CO₂를 malate로 붙잡아 bundle-sheath로 날라 rubisco 주변 CO₂를 높여요. 대신 CO₂ 하나에 ATP가 하나 더 들어요.'
      : '온도, CO₂, O₂를 바꾸고 ‘rubisco 반응’을 눌러 보세요. CO₂가 붙으면 3-phosphoglycerate 둘, O₂가 붙으면 3-phosphoglycerate 하나와 phosphoglycolate 하나가 생기고, phosphoglycolate는 glycine과 serine으로 이어져요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { T: 25, ppm: 400, o2: 21, leaf: variant === 'c4' ? 'c4' : 'c3', act: true, nc: 0, no: 0, gly: 0, ser: 0, co2l: 0, nh4: 0, gln: 0, atpC4: 0, burst: 0 };

  const conc = () => {
    const S = 90 * Math.exp(-0.035 * (st.T - 25));
    const C = st.ppm * 0.02 * Math.exp(-0.024 * (st.T - 25)) * (st.leaf === 'c4' ? 10 : 1);
    const O = st.o2 * 12 * Math.exp(-0.012 * (st.T - 25));
    const r = S * C / O;
    return { S, C, O, r, f: 1 / (1 + r) };
  };

  /* 왼쪽: 잎의 세포 */
  const L = pane(ui.stage, '잎의 세포와 rubisco 주변', '0 0 440 300', 'mesophyll cell과 bundle-sheath cell');
  const lv = L.svg;
  const meso = s('rect', { x: 16, y: 30, width: 408, height: 250, rx: 28, class: 'rb-cell' }, lv);
  const mesoT = s('text', { x: 30, y: 52, class: 't-s t-b' }, lv, 'mesophyll cell');
  const bs = s('rect', { x: 150, y: 96, width: 140, height: 140, rx: 24, class: 'rb-bs' }, lv);
  const bsT = s('text', { x: 220, y: 116, 'text-anchor': 'middle', class: 't-s t-b' }, lv, 'bundle-sheath cell');
  const ru = s('g', { class: 'rb-ru' }, lv);
  s('circle', { cx: 220, cy: 168, r: 30, class: 'rb-enz' }, ru); s('text', { x: 220, y: 172, 'text-anchor': 'middle', class: 't-s t-b' }, ru, 'rubisco');
  const off = s('text', { x: 220, y: 214, 'text-anchor': 'middle', class: 't-s t-b t-red' }, lv, '');
  const pepc = s('g', { class: 'rb-pepc' }, lv);
  s('rect', { x: 34, y: 150, width: 90, height: 36, rx: 10, class: 'rb-enz' }, pepc); s('text', { x: 79, y: 165, 'text-anchor': 'middle', class: 't-s t-b' }, pepc, 'PEP'); s('text', { x: 79, y: 179, 'text-anchor': 'middle', class: 't-s t-b' }, pepc, 'carboxylase');
  const shuttle = s('g', { class: 'rb-sh' }, lv);
  s('path', { d: 'M126 160H150', class: 's-ink' }, shuttle); s('text', { x: 138, y: 152, 'text-anchor': 'middle', class: 't-s t-b' }, shuttle, 'malate');
  s('path', { d: 'M150 182H126', class: 's-ink' }, shuttle); s('text', { x: 138, y: 198, 'text-anchor': 'middle', class: 't-s t-b' }, shuttle, 'pyruvate');
  s('text', { x: 79, y: 206, 'text-anchor': 'middle', class: 't-s t-pen' }, shuttle, '+ ATP → PEP');
  // 농도 막대
  const barC = s('rect', { x: 330, y: 0, width: 26, height: 0, rx: 4, class: 'rb-bc' }, lv);
  const barO = s('rect', { x: 372, y: 0, width: 26, height: 0, rx: 4, class: 'rb-bo' }, lv);
  s('text', { x: 343, y: 268, 'text-anchor': 'middle', class: 't-s t-b' }, lv, 'CO₂'); s('text', { x: 385, y: 268, 'text-anchor': 'middle', class: 't-s t-b' }, lv, 'O₂');
  const cT = s('text', { x: 343, y: 0, 'text-anchor': 'middle', class: 't-s t-mute' }, lv, ''); const oT = s('text', { x: 385, y: 0, 'text-anchor': 'middle', class: 't-s t-mute' }, lv, '');
  s('text', { x: 364, y: 72, 'text-anchor': 'middle', class: 't-s t-mute' }, lv, 'rubisco 주변');
  const lfly = s('g', {}, lv);

  /* 오른쪽: 두 갈래 */
  const R = pane(ui.stage, 'CO₂가 붙을 때와 O₂가 붙을 때', '0 0 440 300', '카복실화와 산소화의 산물');
  const rv = R.svg;
  const node = (x, y, label, cls = '', w = 116) => { const g = s('g', { class: 'rb-n ' + cls }, rv); s('rect', { x: x - w / 2, y: y - 13, width: w, height: 26, rx: 13 }, g); s('text', { x, y: y + 4, 'text-anchor': 'middle', class: 't-s t-b' }, g, label); return [x, y]; };
  const P = {
    rubp: node(220, 26, 'RuBP (C5)'),
    pg: node(90, 92, '3-PG × 2 (C3)', 'ok'), cal: node(90, 150, 'Calvin cycle', 'ok'),
    pgo: node(340, 92, '3-PG + phosphoglycolate', '', 168), glc: node(330, 138, 'glycolate (C2)'), glx: node(330, 184, 'glyoxylate'), gly: node(330, 230, 'glycine'),
    ser: node(170, 230, 'serine'), gln: node(150, 280, 'glutamine'),
  };
  const arr = (a, b, label, dx = 6) => { s('path', { d: `M${a[0]} ${a[1] + 14}L${b[0]} ${b[1] - 14}`, class: 'rb-arr' }, rv); if (label) s('text', { x: (a[0] + b[0]) / 2 + dx, y: (a[1] + b[1]) / 2 + 4, class: 't-s t-mute' }, rv, label); };
  arr(P.rubp, P.pg, '+ CO₂', -50); arr(P.pg, P.cal, '');
  arr(P.rubp, P.pgo, '+ O₂', 8); arr(P.pgo, P.glc, '− Pi'); arr(P.glc, P.glx, '+ O₂, − H₂O₂'); arr(P.glx, P.gly, '+ NH₂');
  s('path', { d: `M272 230H228`, class: 'rb-arr' }, rv); s('text', { x: 250, y: 222, 'text-anchor': 'middle', class: 't-s t-mute' }, rv, '× 2');
  s('text', { x: 170, y: 256, 'text-anchor': 'middle', class: 't-s t-b t-red' }, rv, '+ CO₂ + NH₄⁺');
  s('path', { d: 'M150 262V268', class: 'rb-arr' }, rv);
  const cnt = { pg: s('text', { x: 90, y: 120, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, rv, ''), gly: s('text', { x: 400, y: 234, class: 't-s t-b t-pen' }, rv, ''), ser: s('text', { x: 100, y: 234, 'text-anchor': 'end', class: 't-s t-b t-pen' }, rv, '') };
  const rfly = s('g', {}, rv);

  const tl = tally(ui.root, [['nc', 'CO₂를 붙임'], ['no', 'O₂를 붙임'], ['f', '산소화 비율'], ['net', '알짜 고정 CO₂'], ['lost', '광호흡으로 잃은 CO₂'], ['atp', 'hexose당 ATP']]);
  ui.say.after(tl.el);

  if (variant === 'c4' || variant === undefined) seg(group(ui.ctl, '잎'), [['c3', 'C3 잎'], ['c4', 'C4 잎']], st.leaf, (v) => { st.leaf = v; say(v === 'c4' ? 'C4 잎: PEP carboxylase가 O₂와 상관없이 CO₂(HCO₃⁻)를 붙잡아 bundle-sheath로 날라요. rubisco 주변 CO₂가 약 10배가 돼요.' : 'C3 잎: mesophyll cell의 rubisco가 공기 중 CO₂를 바로 받아요.', true); draw(); }, '잎 종류');
  slider(ui.ctl, '온도', { min: 10, max: 40, step: 1, value: st.T, fmt: (v) => `${v} °C` }, (v) => { st.T = v; draw(); });
  slider(ui.ctl, 'CO₂', { min: 150, max: 1200, step: 50, value: st.ppm, fmt: (v) => `${v} ppm` }, (v) => { st.ppm = v; draw(); });
  slider(ui.ctl, 'O₂', { min: 2, max: 40, step: 1, value: st.o2, fmt: (v) => `${v}%` }, (v) => { st.o2 = v; draw(); });
  toggle(ui.ctl, 'Mg²⁺와 carbamate', true, (v) => { st.act = v; say(v ? 'active site의 lysine에 CO₂가 붙어 carbamate가 되고 Mg²⁺가 자리를 잡아 rubisco가 일할 수 있어요.' : 'Mg²⁺와 carbamate가 없으면 rubisco가 CO₂(반응성이 없는 분자)를 붙잡지 못해 일하지 않아요.', true); draw(); });
  button(ui.ctl, 'rubisco 반응 1번', () => react(true), 'btn sm');
  button(ui.ctl, '100번', () => { st.burst = 100; kick(); }, 'btn sm');
  button(ui.ctl, '처음으로', () => { Object.assign(st, { nc: 0, no: 0, gly: 0, ser: 0, co2l: 0, nh4: 0, gln: 0, atpC4: 0, burst: 0 }); mv.clear(); lfly.textContent = ''; rfly.textContent = ''; say('숫자를 처음으로 되돌렸어요.', true); draw(); }, 'btn ghost sm');

  function react(user) {
    if (!st.act) { if (user) say('rubisco가 활성화되지 않아 아무것도 붙이지 못해요. Mg²⁺와 carbamate를 켜 보세요.', true); return; }
    const { f } = conc();
    const oxy = Math.random() < f;
    if (st.leaf === 'c4') st.atpC4 += oxy ? 0 : 1;
    if (!oxy) {
      st.nc += 1;
      if (!REDUCED && st.burst < 30) { const t = token(rfly, 'CO₂', 'rb-tc', 220, 26, 11); mv.add(t, [220, 26], [90, 92], 0.5, { fade: true }); if (st.leaf === 'c4') { const m = token(lfly, 'CO₂', 'rb-tc', 50, 120, 11); mv.add(m, [50, 120], [220, 168], 0.6, { fade: true }); } }
      if (user) say(`CO₂가 붙었어요: RuBP + CO₂ → 3-phosphoglycerate 둘(C5 + C1 = C3 + C3). 지금 조건에서 산소화는 ${Math.round(f * 100)}%예요.`);
    } else {
      st.no += 1; st.gly += 1;
      if (st.gly >= 2) { st.gly -= 2; st.ser += 1; st.co2l += 1; st.nh4 += 1; st.gln += 1; }
      if (!REDUCED && st.burst < 30) { const t = token(rfly, 'O₂', 'rb-to', 220, 26, 11); mv.add(t, (u) => { const pts = [[220, 26], [330, 92], [330, 138], [330, 184], [330, 230]]; const k = Math.min(3.999, u * 4), i = Math.floor(k), fr = k - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * fr, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * fr]; }, 1.2, { fade: true }); }
      if (user) say('O₂가 붙었어요: RuBP + O₂ → 3-phosphoglycerate + phosphoglycolate(C2). phosphoglycolate는 glycolate, glyoxylate를 거쳐 glycine이 되고, glycine 둘이 serine + CO₂ + NH₄⁺가 돼요. 고정한 탄소 일부를 잃어요.');
    }
    kick(); draw();
  }

  function draw() {
    const c = conc();
    const c4 = st.leaf === 'c4';
    meso.classList.toggle('c4', c4); bs.style.opacity = c4 ? '' : '0.18'; bsT.style.opacity = c4 ? '' : '0';
    pepc.style.display = c4 ? '' : 'none'; shuttle.style.display = c4 ? '' : 'none';
    txt(mesoT, c4 ? 'mesophyll cell (C4 잎)' : 'mesophyll cell (C3 잎, rubisco가 여기)');
    set(ru, { transform: c4 ? '' : 'translate(-40 0)' });
    txt(off, st.act ? '' : 'Mg²⁺, carbamate 없음: 쉬는 중');
    const hc = Math.min(190, (c.C / 90) * 190), ho = Math.min(190, (c.O / 400) * 190);
    set(barC, { y: 256 - hc, height: hc }); set(barO, { y: 256 - ho, height: ho });
    set(cT, { y: 250 - hc }); txt(cT, `${c.C.toFixed(0)} μM`); set(oT, { y: 250 - ho }); txt(oT, `${c.O.toFixed(0)} μM`);
    txt(cnt.pg, st.nc ? `× ${st.nc}` : ''); txt(cnt.gly, st.gly ? `${st.gly}` : ''); txt(cnt.ser, st.ser ? `serine ${st.ser}` : '');
    const tot = st.nc + st.no;
    tl.set('nc', st.nc); tl.set('no', st.no);
    tl.set('f', `${Math.round(c.f * 100)}%`, tot ? `실제 ${Math.round((st.no / tot) * 100)}%` : '지금 조건');
    tl.set('net', (st.nc - st.co2l).toString(), 'CO₂를 붙인 수 − 잃은 수');
    tl.set('lost', st.co2l, `NH₄⁺ ${st.nh4} → glutamine`);
    tl.set('atp', c4 ? 24 : 18, c4 ? '18 + 6 (교수 기준, 교과서 30)' : 'Calvin cycle만');
    txt(ui.meta, `${st.T} °C · 특이도 S ${c.S.toFixed(0)} · rubisco 주변 CO₂ ${c.C.toFixed(1)} μM, O₂ ${c.O.toFixed(0)} μM · vc/vo ${c.r.toFixed(1)}`);
  }
  lp = loop(root, (dt) => {
    const b = mv.tick(dt);
    if (st.burst > 0) { const n = Math.min(st.burst, REDUCED ? st.burst : Math.max(1, Math.round(dt * 60))); for (let i = 0; i < n; i++) react(false); st.burst -= n; if (st.burst === 0) { const tot = st.nc + st.no; say(`rubisco 반응 ${tot}번: CO₂ ${st.nc}, O₂ ${st.no}(${Math.round((st.no / Math.max(1, tot)) * 100)}%). 광호흡으로 CO₂ ${st.co2l}개를 다시 잃었어요.`, true); } return true; }
    return b;
  });
  draw();
  say(variant === 'c4' ? '온도를 35 °C 넘게 올리고 C3 잎과 C4 잎의 산소화 비율을 비교해 보세요.' : '온도를 올리거나 CO₂를 낮추면 O₂가 붙는 비율이 늘어나요. ‘100번’을 눌러 비교해 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _conc: conc };
}

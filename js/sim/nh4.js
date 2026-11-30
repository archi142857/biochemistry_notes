/* 24.1b NH₄⁺ 동화: glutamate dehydrogenase 한 길과 glutamine synthetase + glutamate synthase 두 단계 길
   - 직접 반응: 효소를 눌러 재료를 쓰고 산물을 얻는다(반응식 차이: ATP를 쓰는지, glutamate가 몇 개 늘어나는지)
   - NH₄⁺ 농도: 두 효소의 Km(GDH 약 1 mM, GS 약 0.1 mM)로 최대 속도에 대한 비율, 세포가 쓰는 길의 비율과 glutamate 하나에 드는 ATP */
import { s, h, set, txt, loop, card, pane, button, toggle, slider, sayer, tally, movers, token, REDUCED } from './kit.js';

const KM = { gdh: 1, gs: 0.1 };
const NEED = 0.5;  // 세포가 바라는 glutamate 만드는 속도(최대 속도 1에 대해, 모형)
const MOL = { NH4: 'NH₄⁺', AKG: 'α-ketoglutarate', NADPH: 'NADPH', ATP: 'ATP', GLU: 'glutamate', GLN: 'glutamine' };
const RX = {
  gdh: { name: 'glutamate dehydrogenase', in: { AKG: 1, NH4: 1, NADPH: 1 }, out: { GLU: 1 },
    say: 'glutamate dehydrogenase: NH₄⁺ + α-ketoglutarate + NADPH → glutamate. 한 단계의 reductive amination이고 ATP를 쓰지 않아요.' },
  gs: { name: 'glutamine synthetase', in: { GLU: 1, NH4: 1, ATP: 1 }, out: { GLN: 1 },
    say: 'glutamine synthetase: glutamate + NH₄⁺ + ATP → glutamine. ATP가 곁사슬 carboxyl을 인산화해 acyl-phosphate를 만들고, 그 자리에 NH₃가 들어가요.' },
  gogat: { name: 'glutamate synthase', in: { GLN: 1, AKG: 1, NADPH: 1 }, out: { GLU: 2 },
    say: 'glutamate synthase: glutamine + α-ketoglutarate + NADPH → glutamate 2개. glutamine의 amide N이 α-ketoglutarate로 옮겨 가요.' },
};
const NOTES = [
  '반응식은 슬라이드 9 p.4–5 그대로예요. 슬라이드 p.15의 ‘glutamine synthase’는 synthetase의 오타예요. 1116 수업: glutamate 생합성을 물으면 두 길을 다 써야 해요(하나만 쓰면 반점).',
  '두 길의 합: glutamine synthetase + glutamate synthase = NH₄⁺ + α-ketoglutarate + NADPH + ATP → glutamate + NADP⁺ + ADP + Pi. glutamate dehydrogenase와 같은 일을 하는데 ATP 하나를 더 써요. 대신 원핵생물은 NH₄⁺ 하나로 glutamate를 만들 수 있어요(슬라이드).',
  'Km: 교과서는 glutamate dehydrogenase의 NH₄⁺ Km이 높아(약 1 mM) NH₄⁺가 적으면 포화되지 않고, glutamine synthetase는 NH₄⁺를 아주 잘 붙잡는다고 써요(대장균 측정값 GS 0.2 mM 아래, GDH 1 mM 넘음). 그림은 GDH 1 mM, GS 0.1 mM로 놓았어요.',
  '세포가 쓰는 길의 비율은 모형이에요: 필요한 glutamate를 glutamate dehydrogenase로 먼저 만들고 모자라는 만큼 glutamine synthetase와 glutamate synthase로 채운다고 놓았어요. 대장균은 NH₄⁺가 많으면 glutamine synthetase를 adenylylation으로 덜 일하게 해요(교과서 24.3). glutamine 자체는 언제나 glutamine synthetase로만 만들어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'NH₄⁺를 붙잡는 두 길: 한 단계와 두 단계',
    lead: '효소를 눌러 재료로 glutamate를 만들어 보고, 두 길에서 쓰는 것을 비교해 보세요. 아래 슬라이더로 NH₄⁺를 줄이면 어느 효소가 일할 수 있는지가 바뀌어요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { n: {}, used: {}, net: 0, nh4: 1, auto: false, acc: { gdh: 0, gs: 0 }, made: { gdh: 0, gs: 0 } };
  const fill = () => { st.n = { NH4: 6, AKG: 6, NADPH: 6, ATP: 6, GLU: 1, GLN: 0 }; st.used = { NH4: 0, ATP: 0, NADPH: 0, AKG: 0 }; st.net = 0; };
  fill();

  /* 왼쪽: 세 효소 */
  const A = pane(ui.stage, '세 효소 (눌러서 반응)', '0 0 440 260', 'glutamate dehydrogenase, glutamine synthetase, glutamate synthase');
  const v = A.svg;
  const box = (x, y, label, k) => { const g = s('g', { class: 'nh-mol', 'data-k': k }, v); s('rect', { x: x - 52, y: y - 16, width: 104, height: 32, rx: 16 }, g); s('text', { x, y: y + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, g, label); return g; };
  box(66, 104, 'α-ketoglutarate', 'AKG'); box(226, 104, 'glutamate', 'GLU'); box(380, 104, 'glutamine', 'GLN');
  const enz = {};
  const arrowE = (k, d, lx, ly, name, cof, anchor = 'middle') => {
    const g = s('g', { class: 'nh-enz', 'data-rx': k, tabindex: 0, role: 'button', 'aria-label': name + ' 반응' }, v);
    s('path', { d, class: 'nh-arr' }, g);
    s('text', { x: lx, y: ly, 'text-anchor': anchor, class: 't-s t-b' }, g, name);
    s('text', { x: lx, y: ly + 14, 'text-anchor': anchor, class: 't-s t-pen' }, g, cof);
    g.addEventListener('click', () => fire(k, true));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(k, true); } });
    enz[k] = g; return g;
  };
  arrowE('gdh', 'M120 104H166M158 98L168 104L158 110', 146, 50, 'glutamate dehydrogenase', '+ NH₄⁺, NADPH');
  arrowE('gs', 'M280 104H322M314 98L324 104L314 110', 302, 50, 'glutamine synthetase', '+ NH₄⁺, ATP');
  arrowE('gogat', 'M380 122C380 200 250 206 236 128M230 138L236 126L244 136', 318, 206, 'glutamate synthase', '+ α-ketoglutarate, NADPH');
  s('text', { x: 236, y: 154, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, '× 2');
  // NH₄⁺ 농도에 따른 속도 막대
  const bars = {};
  [['gdh', 146], ['gs', 302]].forEach(([k, x]) => {
    s('rect', { x: x - 44, y: 72, width: 88, height: 7, rx: 3.5, class: 'nh-bg' }, v);
    bars[k] = { r: s('rect', { x: x - 44, y: 72, width: 0, height: 7, rx: 3.5, class: 'nh-bar ' + k }, v), t: s('text', { x: x + 50, y: 79, class: 't-s t-mute' }, v, '') };
  });
  s('text', { x: 18, y: 250, class: 't-s t-mute' }, v, '막대: 지금 NH₄⁺ 농도에서 낼 수 있는 속도(최대 속도에 대해)');
  const fly = s('g', {}, v);

  /* 오른쪽: NH₄⁺ 농도와 속도 */
  const B = pane(ui.stage, 'NH₄⁺ 농도와 두 효소의 속도', '0 0 440 260', 'NH₄⁺ 농도에 따른 glutamate dehydrogenase와 glutamine synthetase의 속도');
  const cv = B.svg;
  const X0 = 56, X1 = 420, Y0 = 210, Y1 = 30;
  const xOf = (mM) => X0 + ((Math.log10(mM) + 2) / 3) * (X1 - X0);
  const yOf = (f) => Y0 - f * (Y0 - Y1);
  s('path', { d: `M${X0} ${Y1 - 6}V${Y0}H${X1 + 6}`, class: 's-thin' }, cv);
  [0.01, 0.1, 1, 10].forEach((m) => { const x = xOf(m); s('path', { d: `M${x} ${Y0}V${Y0 + 5}`, class: 's-thin' }, cv); s('text', { x, y: Y0 + 18, 'text-anchor': 'middle', class: 't-s t-mute' }, cv, `${m} mM`); });
  [0, 0.5, 1].forEach((f) => { const y = yOf(f); s('text', { x: X0 - 6, y: y + 4, 'text-anchor': 'end', class: 't-s t-mute' }, cv, `${f * 100}%`); if (f) s('path', { d: `M${X0} ${y}H${X1}`, class: 'nh-grid' }, cv); });
  s('text', { x: (X0 + X1) / 2, y: 250, 'text-anchor': 'middle', class: 't-s t-mute' }, cv, 'NH₄⁺ 농도 (로그 눈금)');
  const curveD = (km) => { let d = ''; for (let i = 0; i <= 60; i++) { const m = 10 ** (-2 + (3 * i) / 60); d += (i ? 'L' : 'M') + xOf(m).toFixed(1) + ' ' + yOf(m / (km + m)).toFixed(1); } return d; };
  s('path', { d: curveD(KM.gs), class: 'nh-c gs' }, cv);
  s('path', { d: curveD(KM.gdh), class: 'nh-c gdh' }, cv);
  s('text', { x: 64, y: 56, class: 't-s t-b nh-tgs' }, cv, 'glutamine synthetase');
  s('text', { x: 64, y: 70, class: 't-s nh-tgs' }, cv, 'Km 약 0.1 mM');
  s('text', { x: 336, y: 158, class: 't-s t-b nh-tgdh' }, cv, 'glutamate');
  s('text', { x: 336, y: 172, class: 't-s t-b nh-tgdh' }, cv, 'dehydrogenase');
  s('text', { x: 336, y: 186, class: 't-s nh-tgdh' }, cv, 'Km 약 1 mM');
  const now = s('path', { d: '', class: 'nh-now' }, cv);
  const dots = { gdh: s('circle', { r: 5, class: 'nh-dot gdh' }, cv), gs: s('circle', { r: 5, class: 'nh-dot gs' }, cv) };

  /* 재고 */
  const shelf = h('div', { class: 'cv-shelf nh-shelf' });
  ui.stage.after(shelf);
  const cells = {};
  Object.keys(MOL).forEach((k) => { const d = h('div', { class: 'cv-m', 'data-k': k }, shelf); const b = h('b', {}, d, '0'); h('span', {}, d, MOL[k]); cells[k] = { d, b }; });

  const tl = tally(ui.root, [['net', '새로 생긴 glutamate'], ['nh4', '쓴 NH₄⁺'], ['atp', '쓴 ATP'], ['nadph', '쓴 NADPH'], ['per', 'glutamate 1개당 ATP'], ['path', 'GS, GOGAT 몫']]);
  ui.say.after(tl.el);

  Object.entries(RX).forEach(([k, r]) => button(ui.ctl, r.name, () => fire(k, true), 'btn sm'));
  button(ui.ctl, '재료 채우기', () => { ['NH4', 'AKG', 'NADPH', 'ATP'].forEach((k) => { st.n[k] = Math.max(st.n[k], 6); }); say('NH₄⁺, α-ketoglutarate, NADPH, ATP를 6개씩 채웠어요.', true); draw(); }, 'btn ghost sm');
  button(ui.ctl, '처음으로', () => { fill(); mv.clear(); fly.textContent = ''; say('처음 모습으로 되돌렸어요. glutamate는 1개예요.', true); draw(); }, 'btn ghost sm');
  const sl = slider(ui.ctl, 'NH₄⁺', { min: 0, max: 60, step: 1, value: 40, fmt: (i) => fmtM(toM(i)) }, (i) => { st.nh4 = toM(i); talkRate(); draw(); });
  toggle(ui.ctl, '세포에 맡기기', false, (on) => { st.auto = on; st.acc = { gdh: 0, gs: 0 }; if (on) say('세포가 지금 NH₄⁺ 농도에서 필요한 glutamate를 만들어요. 점이 흐르는 길을 보세요. 슬라이더로 NH₄⁺를 바꿔 보세요.', true); kick(); draw(); });
  function toM(i) { return 10 ** (-2 + i / 20); }
  function fmtM(m) { return m >= 1 ? `${m.toFixed(m >= 10 ? 0 : 1)} mM` : m >= 0.1 ? `${m.toFixed(2)} mM` : `${(m * 1000).toFixed(0)} μM`; }
  st.nh4 = toM(40);

  const rate = (k) => st.nh4 / (KM[k] + st.nh4);
  const split = () => {
    const g = Math.min(NEED, rate('gdh'));
    const q = Math.min(NEED - g, rate('gs'));
    const tot = g + q;
    return { g, q, tot, short: tot < NEED - 1e-6, atp: tot ? q / tot : 0 };
  };
  function talkRate() {
    const a = Math.round(rate('gdh') * 100), b = Math.round(rate('gs') * 100), p = split();
    let m = `NH₄⁺ ${fmtM(st.nh4)}: glutamate dehydrogenase는 최대 속도의 ${a}%, glutamine synthetase는 ${b}%를 낼 수 있어요.`;
    if (st.nh4 >= 1) m += ' NH₄⁺가 넉넉해 ATP를 쓰지 않는 glutamate dehydrogenase로 충분해요.';
    else if (p.short) m += ' NH₄⁺가 너무 적어 두 길을 다 써도 glutamate가 모자라요.';
    else m += ' NH₄⁺가 적으면 glutamate dehydrogenase가 NH₄⁺를 잘 붙잡지 못해, ATP를 더 쓰더라도 glutamine synthetase와 glutamate synthase로 만들어요.';
    say(m);
  }

  function fire(k, user) {
    const r = RX[k];
    const miss = Object.entries(r.in).filter(([m, n]) => st.n[m] < n).map(([m]) => MOL[m]);
    if (miss.length) {
      if (user) say(`${r.name}: 모자라는 것이 있어요(${miss.join(', ')}).${k === 'gs' && st.n.GLU < 1 ? ' glutamine synthetase는 NH₄⁺를 glutamate에 붙이므로 glutamate가 먼저 있어야 해요.' : ''}${k === 'gogat' && st.n.GLN < 1 ? ' glutamate synthase는 glutamine의 amide N을 쓰므로 glutamine synthetase가 먼저 일해야 해요.' : ''} ‘재료 채우기’를 눌러도 돼요.`, true);
      return false;
    }
    Object.entries(r.in).forEach(([m, n]) => { st.n[m] -= n; if (m in st.used) st.used[m] += n; });
    Object.entries(r.out).forEach(([m, n]) => { st.n[m] += n; });
    st.net += (r.out.GLU || 0) - (r.in.GLU || 0);
    if (user) {
      let m = r.say;
      if (k === 'gogat') m += ` 하나는 다시 glutamine synthetase에 쓰여요. 지금까지 glutamate가 ${st.net}개 늘었어요.`;
      if (k === 'gdh' && st.nh4 < 0.3) m += ` 다만 지금 NH₄⁺(${fmtM(st.nh4)})에서는 최대 속도의 ${Math.round(rate('gdh') * 100)}%밖에 못 내요.`;
      say(m, true);
      pulse(k);
    }
    draw();
    return true;
  }
  function pulse(k) { const g = enz[k]; g.classList.remove('hit'); void g.getBoundingClientRect(); g.classList.add('hit'); }
  /* 자동: 흐르는 점 */
  const PATH = {
    gdh: [[70, 104], [226, 104]],
    gs: [[226, 104], [380, 104]],
    gogat: [[380, 122], [380, 186], [300, 204], [244, 170], [236, 128]],
  };
  const along = (pts) => (u) => { const n = pts.length - 1, kf = Math.min(n - 0.001, u * n), i = Math.floor(kf), f = kf - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; };
  function spawn(k) {
    const t = token(fly, 'N', 'nh-n ' + k, ...PATH[k][0], 6.5);
    mv.add(t, along(PATH[k]), 1.1, { fade: true, done: k === 'gs' ? () => { const u = token(fly, 'N', 'nh-n gs', ...PATH.gogat[0], 6.5); mv.add(u, along(PATH.gogat), 1.2, { fade: true }); } : undefined });
  }

  function draw() {
    Object.keys(MOL).forEach((k) => { txt(cells[k].b, st.n[k]); cells[k].d.classList.toggle('zero', st.n[k] === 0); });
    ['gdh', 'gs'].forEach((k) => { const f = rate(k); set(bars[k].r, { width: (88 * f).toFixed(1) }); txt(bars[k].t, `${Math.round(f * 100)}%`); });
    Object.entries(RX).forEach(([k, r]) => enz[k].classList.toggle('no', !st.auto && Object.entries(r.in).some(([m, n]) => st.n[m] < n)));
    const x = xOf(st.nh4);
    set(now, { d: `M${x.toFixed(1)} ${Y1 - 6}V${Y0}` });
    set(dots.gdh, { cx: x.toFixed(1), cy: yOf(rate('gdh')).toFixed(1) }); set(dots.gs, { cx: x.toFixed(1), cy: yOf(rate('gs')).toFixed(1) });
    tl.set('net', st.net); tl.set('nh4', st.used.NH4); tl.set('atp', st.used.ATP); tl.set('nadph', st.used.NADPH);
    tl.set('per', st.net > 0 ? (st.used.ATP / st.net).toFixed(1) : '–', st.net > 0 ? `NH₄⁺ ${(st.used.NH4 / st.net).toFixed(1)}개당` : '');
    const p = split();
    tl.set('path', `${Math.round((p.q / Math.max(p.tot, 1e-9)) * 100)}%`, '세포가 쓰는 길');
    txt(ui.meta, `NH₄⁺ ${fmtM(st.nh4)} · GDH ${Math.round(rate('gdh') * 100)}%, GS ${Math.round(rate('gs') * 100)}% (최대 속도에 대해) · 세포가 쓰는 길: GDH ${Math.round((p.g / Math.max(p.tot, 1e-9)) * 100)}%, GS와 GOGAT ${Math.round((p.q / Math.max(p.tot, 1e-9)) * 100)}% · glutamate 하나에 ATP ${p.atp.toFixed(1)}${p.short ? ' · glutamate 모자람' : ''}`);
  }
  lp = loop(root, (dt) => {
    const b = mv.tick(dt);
    if (st.auto && !REDUCED) {
      const p = split();
      st.acc.gdh += dt * p.g * 5; st.acc.gs += dt * p.q * 5;
      ['gdh', 'gs'].forEach((k) => { while (st.acc[k] >= 1) { st.acc[k] -= 1; spawn(k); } });
      return true;
    }
    return b;
  });
  draw();
  say('glutamate dehydrogenase부터 눌러 보세요. 그다음 glutamine synthetase와 glutamate synthase를 차례로 눌러 두 길에서 쓰는 것을 비교해 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _split: split, _slider: sl };
}

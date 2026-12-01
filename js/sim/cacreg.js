/* 17.3 들어가는 문과 회로 안의 조절: 분자를 눌러 많게 만들고 세 조절점이 어떻게 바뀌는지 보기
   PDH: acetyl CoA(E2), NADH(E3), ATP가 억제 / ADP, NAD⁺가 촉진(수업 카드)
   isocitrate dehydrogenase: ADP, NAD⁺ 촉진 / ATP, NADH 억제
   α-ketoglutarate dehydrogenase: succinyl CoA, NADH, ATP 억제
   활성 숫자(보통 0.5, 촉진 ×1.8, 억제 ×0.35)는 방향만 보이려고 정한 그림용 값 */
import { s, txt, card, pane, button, sayer, loop, REDUCED, clamp } from './kit.js';

const MOL = [
  ['atp', 'ATP', 54, 76], ['adp', 'ADP', 146, 76], ['nadh', 'NADH', 238, 76], ['nad', 'NAD⁺', 330, 76],
  ['acoa', 'acetyl CoA', 430, 104], ['scoa', 'succinyl CoA', 542, 110],
];
const PAIR = { atp: 'adp', adp: 'atp', nadh: 'nad', nad: 'nadh' };
/* 효소: 이름 두 줄, 자리, 조절 인자(+ 촉진, − 억제). note: PDH 안에서 어느 효소를 누르는지 */
const ENZ = {
  pdh: { name: ['pyruvate dehydrogenase', 'complex (PDH)'], short: 'PDH', x: 100, y: 205, reg: { acoa: -1, nadh: -1, atp: -1, adp: 1, nad: 1 } },
  icdh: { name: ['isocitrate', 'dehydrogenase'], short: 'isocitrate dehydrogenase', x: 480, y: 205, reg: { adp: 1, nad: 1, atp: -1, nadh: -1 } },
  kgdh: { name: ['α-ketoglutarate', 'dehydrogenase'], short: 'α-ketoglutarate dehydrogenase', x: 340, y: 300, reg: { scoa: -1, nadh: -1, atp: -1 } },
};
const BASE = 0.5;
const NOTES = [
  '조절 인자는 수업 슬라이드(17.3)와 카드 그대로예요. PDH: acetyl CoA가 E2(transacetylase), NADH가 E3(dihydrolipoyl dehydrogenase)를 억제하고 ATP도 억제해요. ADP, NAD⁺, pyruvate가 많으면 활성이에요.',
  'isocitrate dehydrogenase는 ADP, NAD⁺로 촉진되고 ATP, NADH로 억제돼요. α-ketoglutarate dehydrogenase는 succinyl CoA, NADH, ATP로 억제돼요. 둘 다 고에너지 전자를 처음 만드는(CO₂가 나오는) 단계예요.',
  'PDH 조절은 allosteric 조절과 reversible phosphorylation 두 가지예요. 인산화는 17.1의 PDH 그림에서 켜 볼 수 있어요.',
  '활성 막대의 길이는 방향만 보이려고 정한 그림용 숫자예요. 보통은 절반, 촉진은 1.8배, 억제는 0.35배예요. 회로 속도는 두 조절점 활성을 함께 계산했어요.',
];
const josa = () => '가'; /* 여기 이름들은 모두 모음으로 끝나 ‘가’ */

export function mount(root) {
  const ui = card(root, {
    title: '세 조절점: PDH, isocitrate dehydrogenase, α-ketoglutarate dehydrogenase',
    lead: '위의 분자를 눌러 많게 만들고, 세 조절 효소 중 어디가 억제되거나 촉진되는지, 회로 속도가 어떻게 바뀌는지 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { hi: {}, t: 0 };
  const A = pane(ui.stage, '누를 수 있는 분자(위)와 회로, 조절 효소(아래)', '0 0 600 345', '조절 인자와 citric acid cycle');
  const v = A.svg;

  /* 길: 회로(시계 방향 둥근 사각형)와 PDH 입구 */
  const LOOP = [[200, 110], [480, 110], [480, 300], [200, 300]];
  const ENTRY = [[100, 300], [100, 80], [300, 80], [300, 110]];
  s('path', { d: 'M200 110H480V300H200Z', class: 'cr-loop' }, v);
  s('path', { d: 'M100 300V80H300V108', class: 'cr-entry' }, v);
  const head = (x, y, dir) => {
    const d = { r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1] }[dir];
    s('path', { d: `M${x} ${y}L${x - 9 * d[0] + 5 * d[1]} ${y - 9 * d[1] + 5 * d[0]}L${x - 9 * d[0] - 5 * d[1]} ${y - 9 * d[1] - 5 * d[0]}Z`, class: 'cr-head' }, v);
  };
  head(440, 110, 'r'); head(480, 150, 'd'); head(240, 300, 'l'); head(200, 150, 'u'); head(300, 110, 'd'); head(100, 150, 'u'); head(220, 80, 'r');
  const T = (x, y, t, cls = 't-s', anchor = 'middle') => s('text', { x, y, 'text-anchor': anchor, class: cls }, v, t);
  T(205, 100, 'oxaloacetate', 't-s t-b', 'start');
  T(200, 72, 'acetyl CoA', 't-s t-b');
  T(400, 100, 'citrate', 't-s t-b');
  T(488, 150, 'isocitrate', 't-s t-b', 'start');
  T(488, 286, 'α-ketoglutarate', 't-s t-b', 'start');
  T(192, 294, 'succinyl CoA', 't-s t-b', 'end');
  T(212, 236, 'succinate, fumarate,', 't-s t-mute', 'start');
  T(212, 250, 'L-malate', 't-s t-mute', 'start');
  T(100, 326, 'pyruvate', 't-s t-b');
  T(330, 170, '회로 속도', 't-s t-mute');
  const fluxT = T(330, 196, '', 't-l t-b');

  /* 흐르는 점(속도 = 활성) */
  const dotsL = [...Array(9)].map(() => s('circle', { r: 4.5, class: 'cr-dot' }, v));
  const dotsE = [...Array(4)].map(() => s('circle', { r: 4.5, class: 'cr-dot e' }, v));
  const along = (pts, len, d) => {
    let rest = ((d % len) + len) % len;
    for (let i = 0; i < pts.length - (pts === LOOP ? 0 : 1); i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (rest <= l) return [a[0] + (b[0] - a[0]) * rest / l, a[1] + (b[1] - a[1]) * rest / l];
      rest -= l;
    }
    return pts[pts.length - 1];
  };
  const LEN_L = 940, LEN_E = 450;

  /* 조절 효소 상자 */
  const box = {};
  Object.entries(ENZ).forEach(([k, e]) => {
    const g = s('g', { class: 'cr-enz' }, v);
    s('rect', { x: e.x - 76, y: e.y - 37, width: 152, height: 74, rx: 10 }, g);
    s('text', { x: e.x, y: e.y - 20, 'text-anchor': 'middle', class: 't-s t-b' }, g, e.name[0]);
    s('text', { x: e.x, y: e.y - 6, 'text-anchor': 'middle', class: 't-s t-b' }, g, e.name[1]);
    s('rect', { x: e.x - 62, y: e.y + 3, width: 84, height: 9, rx: 4.5, class: 'cr-bar0' }, g);
    const bar = s('rect', { x: e.x - 62, y: e.y + 3, width: 42, height: 9, rx: 4.5, class: 'cr-bar' }, g);
    const word = s('text', { x: e.x + 30, y: e.y + 12, 'text-anchor': 'start', class: 't-s t-b' }, g, '보통');
    const mods = s('text', { x: e.x, y: e.y + 28, 'text-anchor': 'middle', class: 't-s' }, g, '');
    box[k] = { g, bar, word, mods };
  });

  /* 누를 수 있는 분자 */
  const pill = {};
  MOL.forEach(([k, name, x, w]) => {
    const g = s('g', { class: 'cr-mol', role: 'button', tabindex: 0, 'aria-pressed': 'false', 'aria-label': `${name} 많게` }, v);
    s('rect', { x: x - w / 2, y: 14, width: w, height: 30, rx: 15 }, g);
    const t = s('text', { x, y: 34, 'text-anchor': 'middle', class: 't-s t-b' }, g, name);
    g.addEventListener('click', () => flip(k));
    g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); flip(k); } });
    pill[k] = { g, t, name };
  });
  const NAME = Object.fromEntries(MOL.map(([k, n]) => [k, n]));

  button(ui.ctl, '에너지 남음', () => preset(['atp', 'nadh'], 'ATP와 NADH가 많아요(energy charge 높음). 세 조절점이 모두 억제돼 회로와 PDH 입구가 거의 멈췄어요.'), 'btn ghost sm');
  button(ui.ctl, '에너지 부족', () => preset(['adp', 'nad'], 'ADP와 NAD⁺가 많아요(energy charge 낮음). PDH와 isocitrate dehydrogenase가 촉진돼 회로가 빨라졌어요.'), 'btn ghost sm');
  button(ui.ctl, '처음으로', () => { st.hi = {}; say('모든 분자가 보통이에요. 위의 분자를 하나 눌러 보세요.', true); draw(); }, 'btn ghost sm');

  function act(k) {
    let a = BASE;
    Object.entries(ENZ[k].reg).forEach(([m, sgn]) => { if (st.hi[m]) a *= sgn > 0 ? 1.8 : 0.35; });
    return clamp(a, 0.02, 1);
  }
  const word = (a) => (a / BASE > 1.3 ? '촉진' : a / BASE < 0.75 ? '억제' : '보통');
  const fluxR = () => Math.sqrt(act('icdh') * act('kgdh')) / BASE;
  const fluxWord = (r) => (r > 1.25 ? '빨라짐' : r >= 0.8 ? '보통' : r >= 0.4 ? '느려짐' : '거의 멈춤');

  function flip(k) {
    const on = !st.hi[k];
    st.hi[k] = on;
    if (on && PAIR[k]) st.hi[PAIR[k]] = false;
    if (!on) { say(`${NAME[k]}를 보통으로 돌렸어요.`, true); draw(); return; }
    const inh = [], up = [];
    Object.entries(ENZ).forEach(([e, d]) => { const r = d.reg[k]; if (r < 0) inh.push(d.short); else if (r > 0) up.push(d.short); });
    let m = `${NAME[k]}${josa()} 많아지자 `;
    if (inh.length) m += `${inh.join(', ')}${josa()} 억제되`;
    if (inh.length && up.length) m += '고 ';
    if (up.length) m += `${up.join(', ')}${josa()} 촉진되`;
    m += '었어요.';
    m = m.replace('되었어요', '됐어요');
    const tail = {
      acoa: ' PDH 안에서는 E2(transacetylase)를 억제해요. 회로 자체는 이미 있는 acetyl CoA를 그대로 받아요.',
      nadh: ' PDH 안에서는 E3(dihydrolipoyl dehydrogenase)를 억제해요.',
      scoa: ' 산물(succinyl CoA)이 자기를 만드는 효소를 억제하는 모양이에요.',
      atp: ' 에너지가 넉넉하니 연료를 덜 태워요.',
      adp: ' 에너지가 모자라니 연료를 더 태워요.',
      nad: ' 전자를 받을 NAD⁺가 많으니 산화가 빨라져요.',
    }[k];
    if (st.hi.atp && st.hi.nadh) m += ' ATP와 NADH가 함께 많아 energy charge가 높아요. 세 조절점이 모두 꺼졌어요.';
    else m += tail;
    say(m, true);
    Object.entries(ENZ).forEach(([e, d]) => { if (d.reg[k]) { const g = box[e].g; g.classList.remove('hit'); void g.getBBox(); g.classList.add('hit'); } });
    draw();
  }
  function preset(ks, msg) { st.hi = {}; ks.forEach((k) => { st.hi[k] = true; }); say(msg, true); draw(); }

  function draw() {
    Object.entries(ENZ).forEach(([k, e]) => {
      const a = act(k), b = box[k], w = word(a);
      b.bar.setAttribute('width', (84 * a).toFixed(1));
      txt(b.word, w);
      b.g.classList.toggle('up', w === '촉진'); b.g.classList.toggle('down', w === '억제');
      const neg = Object.keys(e.reg).filter((m) => st.hi[m] && e.reg[m] < 0).map((m) => NAME[m]);
      const pos = Object.keys(e.reg).filter((m) => st.hi[m] && e.reg[m] > 0).map((m) => NAME[m]);
      b.mods.innerHTML = '';
      if (!neg.length && !pos.length) { s('tspan', { class: 't-mute' }, b.mods, '조절 인자 보통'); }
      if (pos.length) s('tspan', { class: 't-ok t-b' }, b.mods, '+ ' + pos.join(', '));
      if (pos.length && neg.length) s('tspan', {}, b.mods, '  ');
      if (neg.length) s('tspan', { class: 't-red t-b' }, b.mods, '− ' + neg.join(', '));
    });
    MOL.forEach(([k]) => { pill[k].g.classList.toggle('on', !!st.hi[k]); pill[k].g.setAttribute('aria-pressed', String(!!st.hi[k])); txt(pill[k].t, pill[k].name + (st.hi[k] ? ' ↑' : '')); });
    const r = fluxR(), fw = fluxWord(r);
    txt(fluxT, fw);
    fluxT.setAttribute('class', 't-l t-b ' + (fw === '빨라짐' ? 't-ok' : fw === '보통' ? '' : 't-red'));
    txt(ui.meta, `PDH ${act('pdh').toFixed(2)} · isocitrate ${act('icdh').toFixed(2)} · α-KG ${act('kgdh').toFixed(2)} · 속도 ${r.toFixed(2)}`);
    place();
    lp.kick();
  }
  function place() {
    dotsL.forEach((c, i) => { const [x, y] = along(LOOP, LEN_L, st.t * 70 * fluxR() + i * LEN_L / dotsL.length); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); });
    dotsE.forEach((c, i) => {
      const d = (st.t * 70 * act('pdh') / BASE + i * LEN_E / dotsE.length) % LEN_E;
      const [x, y] = along(ENTRY, LEN_E, d); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1));
    });
  }
  const lp = loop(v, (dt) => { if (REDUCED) return false; st.t += dt; place(); return true; });

  draw();
  say('모든 분자가 보통이에요. 위의 분자를 하나 눌러 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _flip: flip, _act: act, _flux: () => fluxWord(fluxR()), _preset: (x) => (x === 'high' ? preset(['atp', 'nadh'], '') : preset(['adp', 'nad'], '')) };
}

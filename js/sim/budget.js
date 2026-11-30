/* 20.4 광합성 전체 잇기: glucose 몇 개를 만들려면 photon, H₂O, ATP, NADPH가 얼마나 드는지 한 번에 계산하고, 각 부분 그림으로 가기
   수업 기준: photon 8개(선형) → O₂ 1, NADPH 2, lumen H⁺ 12 → ATP 3 (H⁺ 4개에 ATP 1) / cyclic photon 4개 → H⁺ 8 → ATP 2
   Calvin cycle: CO₂ 하나에 ATP 3, NADPH 2 / C4는 CO₂ 하나에 ATP 1 더(수업) */
import { s, txt, card, pane, toggle, seg, slider, sayer, tally } from './kit.js';

const LINKS = [
  ['ch19:s-19-4c', 'Z scheme', 19.4], ['ch19:s-19-5c', 'photon 8개, cyclic', 19.5], ['ch19:s-19-3c', 'Mn center (O₂)', 19.3], ['ch19:s-19-5b', 'ATP synthase 비교', 19.5],
  ['ch20:s-20-1e', 'Calvin cycle 재생', 20.1], ['ch20:s-20-1f', '두 바퀴 계산', 20.1], ['ch20:s-20-2', 'C4 pathway', 20.2], ['ch20:s-20-1c', 'photorespiration', 20.1],
];
const NOTES = [
  '숫자는 수업 기준이에요: photon 8개로 O₂ 1, NADPH 2, lumen H⁺ 12, H⁺ 4개에 ATP 1이라 ATP 3(19.5c). Calvin cycle은 CO₂ 하나에 ATP 3, NADPH 2(hexose 하나에 18과 12), C4는 CO₂ 하나에 ATP 1 더(hexose 하나에 24). 슬라이드와 교과서 식은 C4의 ATP → AMP를 2개분으로 세어 30이에요(1111 수업: 답안은 24).',
  '교과서 기준(엽록체 c ring 14개)으로 바꾸면 H⁺ 14개에 ATP 3, 곧 H⁺ 4.67개에 ATP 1이라 선형 흐름만으로는 ATP가 모자라요. 모자라는 ATP를 cyclic photophosphorylation이 채운다고 놓고 photon을 더해요.',
  '전체식: 6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O. O₂의 산소는 모두 H₂O에서 와요.',
  '1111 수업: “Photosynthesis를 설명하라” 한 줄 문제가 나올 수 있어요. ‘각 부분 그림으로 가기’의 칸을 누르면 그 그림으로 가요.',
];

export function mount(root) {
  const ui = card(root, {
    title: '광합성 전체 계산: glucose를 만드는 데 드는 빛',
    lead: '만들 glucose 수와 잎의 종류를 바꿔 보세요. Calvin cycle이 원하는 ATP와 NADPH를 light reaction이 채우려면 photon이 몇 개 필요한지 계산돼요. ‘각 부분 그림으로 가기’의 칸을 누르면 그 부분의 그림으로 가요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { n: 1, c4: false, hpa: 4 };

  const A = pane(ui.stage, '빛에서 glucose까지', '0 0 440 330', '광합성 전체 흐름');
  const v = A.svg;
  const box = (x, y, w, t, cls) => { const g = s('g', { class: 'bg-b bg-' + cls }, v); s('rect', { x: x - w / 2, y: y - 16, width: w, height: 32, rx: 12 }, g); const tt = s('text', { x, y: y + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, g, t); return tt; };
  const tPh = box(110, 40, 180, '', 'ph'); const tCy = box(330, 40, 180, '', 'ph');
  s('path', { d: 'M110 56V88M330 56V88', class: 'bg-ar' }, v);
  box(110, 104, 180, '선형 (PS II → PS I)', 'lr'); box(330, 104, 180, 'cyclic (PS I만)', 'lr');
  const tO2 = s('text', { x: 20, y: 150, class: 't-s t-b t-ok' }, v, '');
  const tH2O = s('text', { x: 20, y: 166, class: 't-s t-b t-pen' }, v, '');
  s('path', { d: 'M110 120V176M330 120V176', class: 'bg-ar' }, v);
  const tAT = box(220, 194, 300, '', 'en');
  s('path', { d: 'M220 210V242', class: 'bg-ar' }, v);
  const tCal = box(220, 258, 300, '', 'cal');
  s('path', { d: 'M220 274V292', class: 'bg-ar' }, v);
  const tGl = box(220, 310, 220, '', 'gl');

  const B = pane(ui.stage, '각 부분 그림으로 가기', '0 0 440 330', '광합성 부분 그림 바로 가기');
  const bv = B.svg;
  LINKS.forEach(([route, name, n], i) => {
    const x = 20 + (i % 2) * 210, y = 24 + Math.floor(i / 2) * 74;
    const g = s('g', { class: 'bg-l', tabindex: 0, role: 'link', 'aria-label': `${name} (${n}) 그림으로 가기` }, bv);
    s('rect', { x, y, width: 196, height: 60, rx: 14 }, g);
    s('text', { x: x + 14, y: y + 26, class: 't-s t-b' }, g, name);
    s('text', { x: x + 14, y: y + 44, class: 't-s t-mute' }, g, `${route.split(':')[1].replace('s-', '').replace(/-/g, '.').replace(/^(\d+)\.(\d+)\.?/, '$1.$2')} →`);
    const goTo = () => { location.hash = route; };
    g.addEventListener('click', goTo);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(); } });
  });

  const tl = tally(ui.root, [['ph', 'photon'], ['o2', 'O₂'], ['h2o', '쓰는 H₂O'], ['atp', 'ATP'], ['nadph', 'NADPH'], ['co2', 'CO₂']]);
  ui.say.after(tl.el);
  slider(ui.ctl, 'glucose', { min: 1, max: 4, step: 1, value: 1, fmt: (x) => `${x}개` }, (x) => { st.n = x; draw(); });
  toggle(ui.ctl, 'C4 잎', false, (x) => { st.c4 = x; say(x ? 'C4: CO₂를 bundle-sheath로 나르는 데 CO₂ 하나에 ATP 1개가 더 들어요(수업 기준). 모자라는 ATP는 cyclic photophosphorylation이 채워요.' : 'C3 잎: Calvin cycle만 써요.', true); draw(); });
  seg(ui.ctl, [[4, 'H⁺ 4개에 ATP 1 (수업)'], [14 / 3, 'c ring 14 (교과서)']], st.hpa, (x) => { st.hpa = x; say(x === 4 ? '수업 기준: H⁺ 4개에 ATP 1이라 선형 흐름 photon 8개에 ATP 3이에요.' : '교과서 기준: 엽록체 ATP synthase의 c ring은 14개라 H⁺ 14개에 ATP 3이에요. 선형 흐름만으로는 ATP가 모자라 cyclic이 필요해요.', true); draw(); }, 'H⁺와 ATP');

  function calc() {
    const co2 = 6 * st.n, nadph = 12 * st.n, atp = (18 + (st.c4 ? 6 : 0)) * st.n;
    const linPh = nadph * 4;                 // NADPH 하나에 photon 4개(전자 2개 × photon 2개)
    const linH = linPh * 1.5;                // photon 8개에 lumen H⁺ 12
    const linAtp = linH / st.hpa;
    const need = Math.max(0, atp - linAtp);
    const cycPh = need > 1e-9 ? (need * st.hpa) / 2 : 0; // cyclic photon 하나에 H⁺ 2
    const o2 = linPh / 8, h2o = o2 * 2;
    return { co2, nadph, atp, linPh, linAtp, need, cycPh, o2, h2o, total: linPh + cycPh };
  }
  function draw() {
    const c = calc();
    const r = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(1));
    txt(tPh, `photon ${r(c.linPh)}`); txt(tCy, c.cycPh ? `photon ${r(c.cycPh)}` : 'photon 0');
    txt(tO2, `O₂ ${r(c.o2)} 나감`); txt(tH2O, `H₂O ${r(c.h2o)} 씀`);
    txt(tAT, `ATP ${r(c.linAtp + (c.need ? c.need : 0))} (선형 ${r(c.linAtp)}${c.need ? ` + cyclic ${r(c.need)}` : ''}), NADPH ${c.nadph}`);
    txt(tCal, `${st.c4 ? 'C4 + ' : ''}Calvin cycle: CO₂ ${c.co2} 고정, ATP ${c.atp}, NADPH ${c.nadph}`);
    txt(tGl, `glucose ${st.n}개 (C₆H₁₂O₆)`);
    tl.set('ph', r(c.total), c.cycPh ? `선형 ${r(c.linPh)} + cyclic ${r(c.cycPh)}` : '선형만');
    tl.set('o2', r(c.o2)); tl.set('h2o', r(c.h2o), '물이 전자를 줌'); tl.set('atp', c.atp, st.c4 ? 'Calvin 18 + C4 6, 하나에' : 'hexose 하나에 18'); tl.set('nadph', c.nadph); tl.set('co2', c.co2);
    txt(ui.meta, `${6 * st.n} CO₂ + ${12 * st.n} H₂O → ${st.n} C₆H₁₂O₆ + ${6 * st.n} O₂ + ${6 * st.n} H₂O · photon ${r(c.total)}개`);
  }
  draw();
  say('glucose 하나에 photon 48개(선형)가 들어요. C4 잎이나 교과서 기준으로 바꿔 보세요.', true);
  return { destroy() {}, _st: st, _calc: calc };
}

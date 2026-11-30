/* 19.0 빛을 화학 에너지로: 원자를 표지하고 빛을 비추면 표지가 어디로 가나
   원자를 따라가는 식(교과서): 6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O
   물의 O 12개 → O₂의 O 12개(light reaction), CO₂의 O 12개 → 당의 O 6개 + 새 물의 O 6개, CO₂의 C 6개 → 당의 C 6개(dark reaction) */
import { s, txt, card, pane, button, seg, sayer, tally } from './kit.js';

const NOTES = [
  '수업 카드: 6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂. CO₂는 탄소 공급원, H₂O는 전자 공급원이에요. light reaction은 thylakoid membrane에서 NADPH와 ATP를 만들고, dark reaction(Calvin cycle)은 stroma에서 그 둘로 CO₂를 당으로 바꿔요.',
  '원자를 따라가려면 물이 12개 들어가고 6개가 새로 생기는 식으로 써야 해요: 6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O. 수업 식은 양쪽의 물 6개를 지운 순반응식이에요.',
  '¹⁸O로 O₂가 물에서 온다는 것을 보인 실험(1941년 Ruben과 Kamen)을 단순하게 옮겼어요. 실제 실험에서는 물과 CO₂ 사이에 산소가 조금 섞이지만, 답은 “O₂는 물에서 온다”예요.',
  'cellular respiration(C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O)과 반대 방향이에요.',
];
const LB = {
  h2o: ['물의 O (H₂¹⁸O)', '물의 산소를 ¹⁸O로 표지했어요.'],
  co2o: ['CO₂의 O (C¹⁸O₂)', 'CO₂의 산소를 ¹⁸O로 표지했어요.'],
  co2c: ['CO₂의 C (¹⁴CO₂)', 'CO₂의 탄소를 ¹⁴C로 표지했어요.'],
};

export function mount(root) {
  const ui = card(root, {
    title: '광합성의 재료: O₂는 어디서, 당의 탄소는 어디서',
    lead: '표지할 원자를 고르고 ‘빛 비추기’를 눌러, 표지가 O₂와 당, 새로 생긴 물 중 어디로 가는지 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { label: 'h2o', done: false, o2: 0, sug: 0, wat: 0, sugC: 0 };
  const A = pane(ui.stage, '재료(왼쪽), chloroplast의 두 반응(가운데), 산물(오른쪽). 빨간 점이 표지한 원자', '0 0 600 290', '광합성 원자 추적');
  const v = A.svg;

  /* 상자 */
  const box = (x, y, w, h, t1, t2, cls) => {
    const g = s('g', { class: 'tr-box ' + (cls || '') }, v);
    s('rect', { x, y, width: w, height: h, rx: 12 }, g);
    s('text', { x: x + w / 2, y: y + 17, 'text-anchor': 'middle', class: 't-s t-b' }, g, t1);
    if (t2) s('text', { x: x + w / 2, y: y + 31, 'text-anchor': 'middle', class: 't-s t-mute' }, g, t2);
    return g;
  };
  const inCO2 = box(14, 30, 150, 96, '6 CO₂', '', 'in');
  const inH2O = box(14, 166, 150, 96, '12 H₂O', '', 'in');
  box(222, 30, 160, 84, 'dark reaction', 'Calvin cycle, stroma', 'rx');
  box(222, 178, 160, 84, 'light reaction', 'thylakoid membrane', 'rx');
  const outSug = box(436, 14, 150, 92, 'C₆H₁₂O₆ (당)', '', 'out');
  const outWat = box(436, 118, 150, 60, '6 H₂O (새로 생김)', '', 'out');
  const outO2 = box(436, 190, 150, 84, '6 O₂', '', 'out');
  /* 화살 */
  /* 화살: 선과 끝의 삼각형(끝점 [x, y], 바로 앞 점 [px, py]로 방향) */
  const ar = (d, [x, y], [px, py], cls = '') => {
    s('path', { d, class: 'tr-ar ' + cls }, v);
    const L = Math.hypot(x - px, y - py) || 1, ux = (x - px) / L, uy = (y - py) / L;
    const bx = x - 9 * ux, by = y - 9 * uy;
    s('path', { d: `M${x} ${y}L${(bx - 5 * uy).toFixed(1)} ${(by + 5 * ux).toFixed(1)}L${(bx + 5 * uy).toFixed(1)} ${(by - 5 * ux).toFixed(1)}Z`, class: 'tr-head ' + cls }, v);
  };
  ar('M164 78H220', [220, 78], [164, 78]); ar('M164 214H220', [220, 214], [164, 214]); ar('M382 60H434', [434, 60], [382, 60]);
  ar('M382 90C410 100 410 140 434 146', [434, 146], [410, 140]); ar('M382 222H434', [434, 222], [382, 222]);
  ar('M290 176V116', [290, 116], [290, 176], 'pen'); s('text', { x: 284, y: 152, 'text-anchor': 'end', class: 't-s t-b t-pen' }, v, 'NADPH, ATP');
  ar('M316 116V176', [316, 176], [316, 116], 'mute'); s('text', { x: 322, y: 152, 'text-anchor': 'start', class: 't-s t-mute' }, v, 'NADP⁺, ADP');
  /* 빛 */
  s('path', { d: 'M302 288l-8-8 8-6-8-8 8-6', class: 'tr-light' }, v);
  s('text', { x: 316, y: 284, 'text-anchor': 'start', class: 't-s t-b' }, v, '빛');
  const atoms = s('g', {}, v);

  const tl = tally(ui.root, [['o2', 'O₂ 속 표지'], ['sug', '당 속 표지'], ['wat', '새 물 속 표지']]);
  ui.say.after(tl.el);
  const sg = seg(ui.ctl, Object.entries(LB).map(([k, [n]]) => [k, n]), 'h2o', (k) => { st.label = k; st.done = false; say(`${LB[k][1]} ‘빛 비추기’를 눌러 보세요.`, true); draw(); }, '표지할 원자');
  const runB = button(ui.ctl, '빛 비추기', () => run(), 'btn sm');
  button(ui.ctl, '처음으로', () => { st.done = false; say(`${LB[st.label][1]} ‘빛 비추기’를 눌러 보세요.`, true); draw(); }, 'btn ghost sm');

  function run() {
    if (st.done) { say('이미 반응이 끝났어요. 다른 원자를 표지해 보세요.', true); return; }
    st.done = true;
    const L = st.label;
    st.o2 = L === 'h2o' ? 12 : 0;
    st.sug = L === 'co2o' ? 6 : 0;
    st.wat = L === 'co2o' ? 6 : 0;
    st.sugC = L === 'co2c' ? 6 : 0;
    say(L === 'h2o'
      ? '표지한 물의 산소가 O₂의 산소 12개에 모두 들어갔어요. 당과 새로 생긴 물에는 없어요. 물이 light reaction에서 쪼개지며 전자를 주고 O₂가 돼요(H₂O = 전자 공급원).'
      : L === 'co2o'
        ? 'CO₂의 산소는 O₂로 가지 않고, 당(6개)과 새로 생긴 물(6개)로 갔어요. CO₂는 dark reaction(Calvin cycle)에서 당의 재료가 돼요.'
        : 'CO₂의 탄소 6개가 모두 glucose로 갔어요(CO₂ = 탄소 공급원). 물에는 탄소가 없어요.', true);
    draw();
  }

  /* 점 그리기: O는 동그라미, C는 네모. hot이면 빨강 */
  const O = (x, y, hot, dim) => s('circle', { cx: x, cy: y, r: 4.6, class: 'tr-o' + (hot ? ' hot' : '') + (dim ? ' dim' : '') }, atoms);
  const C = (x, y, hot, dim) => s('rect', { x: x - 4.4, y: y - 4.4, width: 8.8, height: 8.8, rx: 1.6, class: 'tr-c' + (hot ? ' hot' : '') + (dim ? ' dim' : '') }, atoms);
  function draw() {
    atoms.innerHTML = '';
    const L = st.label, used = st.done;
    /* 재료: CO₂ 6개(O C O), H₂O 12개(O) */
    for (let i = 0; i < 6; i++) {
      const x = 40 + (i % 3) * 44, y = 64 + Math.floor(i / 3) * 30;
      O(x - 11, y, L === 'co2o', used); C(x, y, L === 'co2c', used); O(x + 11, y, L === 'co2o', used);
    }
    for (let i = 0; i < 12; i++) O(36 + (i % 6) * 21, 200 + Math.floor(i / 6) * 28, L === 'h2o', used);
    inCO2.classList.toggle('used', used); inH2O.classList.toggle('used', used);
    [outSug, outWat, outO2].forEach((b) => b.classList.toggle('on', used));
    if (used) {
      /* 당: C 6, O 6 */
      for (let i = 0; i < 6; i++) { C(456 + i * 22, 52, L === 'co2c'); O(456 + i * 22, 76, L === 'co2o'); }
      /* 새 물: O 6 */
      for (let i = 0; i < 6; i++) O(456 + i * 22, 158, L === 'co2o');
      /* O₂: 6쌍 */
      for (let i = 0; i < 6; i++) { const x = 456 + (i % 3) * 44, y = 226 + Math.floor(i / 3) * 26; O(x - 6, y, L === 'h2o'); O(x + 6, y, L === 'h2o'); }
    }
    tl.set('o2', used ? `${st.o2}/12` : '–', used ? 'O 원자' : ''); tl.set('sug', used ? (L === 'co2c' ? `${st.sugC}/6` : `${st.sug}/6`) : '–', used ? (L === 'co2c' ? 'C 원자' : 'O 원자') : ''); tl.set('wat', used ? `${st.wat}/6` : '–', used ? 'O 원자' : '');
    runB.disabled = false;
    txt(ui.meta, `${L} · ${used ? '반응 뒤' : '반응 전'} · O₂ ${st.o2} · 당 O ${st.sug} · 당 C ${st.sugC} · 물 ${st.wat}`);
  }
  draw();
  say(`${LB.h2o[1]} ‘빛 비추기’를 눌러 보세요.`, true);
  return { destroy() {}, _st: st, _run: (k) => { sg.set(k); st.label = k; st.done = false; run(); return { o2: st.o2, sug: st.sug, wat: st.wat, sugC: st.sugC }; } };
}

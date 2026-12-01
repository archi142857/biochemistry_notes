/* 15.3 탄소 연료의 산화: 덜 산화된 탄소일수록 완전 산화 에너지가 크다, 지방과 탄수화물, 산화 에너지를 ATP로 옮기는 법
   완전 산화 ΔG°′(kJ/mol, 수업): methane −820, methanol −703, formaldehyde −523, formic acid −285, CO₂ 0
   산화수: 탄소 하나에 H는 +1, O는 −2로 세어 합이 0(중성 분자)
   6단계와 7단계(교과서 표): glyceraldehyde 3-phosphate → 1,3-bisphosphoglycerate +6.3, 1,3-bisphosphoglycerate + ADP → 3-phosphoglycerate + ATP −18.8
   → 바로 산화하면 6.3 − 18.8 − 30.5 = −43.0 kJ/mol이 열로 */
import { s, txt, card, pane, seg, sayer, tally } from './kit.js';

const C1 = [
  ['methane', 'CH₄', -4, -820], ['methanol', 'CH₃OH', -2, -703], ['formaldehyde', 'HCHO', 0, -523],
  ['formic acid', 'HCOOH', 2, -285], ['carbon dioxide', 'CO₂', 4, 0],
];
const FUEL = { fat: ['palmitate (지방)', 'C₁₆H₃₂O₂', 16, 32, 2, 9], sugar: ['glucose (탄수화물)', 'C₆H₁₂O₆', 6, 12, 6, 4] };
const NOTES = [
  '완전 산화 에너지(−820, −703, −523, −285, 0 kJ/mol)는 수업 숫자예요. 탄소가 환원돼 있을수록(H가 많고 O가 적을수록) 산화될 여지가 많아 에너지가 커요.',
  '평균 산화수: 분자 전체의 산화수 합이 0이 되도록 H +1, O −2로 세어 탄소 수로 나눴어요. palmitate C₁₆H₃₂O₂는 −1.75, glucose C₆H₁₂O₆는 0이에요. 그래서 지방이 더 환원돼 있어요(9 kcal/g 대 4 kcal/g, 수업).',
  '산화 에너지를 ATP로(옛 기말 문제): glyceraldehyde 3-phosphate의 알데하이드를 그냥 산으로 산화하면 에너지는 열이 돼요. glyceraldehyde 3-phosphate dehydrogenase는 thioester 중간체로 산화와 인산화를 묶어 acyl phosphate(1,3-bisphosphoglycerate)에 에너지를 담아요. phosphoglycerate kinase가 그 인산을 ADP에 넘겨요. 6단계 +6.3, 7단계 −18.8 kJ/mol은 교과서 표 값이에요. 바로 산화하는 값(−43.0)은 이 둘과 ATP(−30.5)로 계산한 거예요.',
];

export function mount(root) {
  const ui = card(root, {
    title: '탄소 연료의 산화: 환원된 탄소일수록 에너지가 많다',
    lead: '탄소를 한 단계씩 산화해 보거나, 지방과 탄수화물을 비교하거나, 산화 에너지를 ATP로 옮기는 두 길을 바꿔 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { mode: 'c1', i: 0, fuel: 'fat', path: 'couple' };
  const A = pane(ui.stage, '', '0 0 600 300', '탄소의 산화');
  const v = A.svg;
  const cap = A.fig.querySelector('figcaption');
  const G = s('g', {}, v);
  const tl = tally(ui.root, [['a', ''], ['b', ''], ['c', '']]);
  ui.say.after(tl.el);
  const label = (k, t) => { const d = tl.el.querySelector(`[data-k="${k}"] span`); if (d) d.textContent = t; };
  seg(ui.ctl, [['c1', '탄소의 산화 단계'], ['fuel', '지방과 탄수화물'], ['atp', '산화 에너지를 ATP로']], 'c1', (x) => { st.mode = x; sub(); draw(); say(x === 'c1' ? '아래 버튼으로 탄소를 한 단계씩 산화해 보세요.' : x === 'fuel' ? '두 연료의 탄소 평균 산화수를 비교해 보세요.' : '두 길을 바꿔 보세요. 같은 산화인데 ATP로 가는 몫이 달라요.', true); }, '보기');
  const ctl2 = document.createElement('div'); ctl2.className = 'sim-grp'; ui.ctl.appendChild(ctl2);
  function sub() {
    ctl2.innerHTML = '';
    if (st.mode === 'c1') seg(ctl2, C1.map((c, i) => [i, c[0]]), st.i, (x) => { st.i = x; draw(); const c = C1[x]; say(`${c[0]}(${c[1]}): 탄소 산화수 ${c[2] > 0 ? '+' : c[2] < 0 ? '−' : ''}${Math.abs(c[2])}, 완전 산화하면 ${c[3] ? `−${Math.abs(c[3])}` : '0'} kJ/mol${x === 4 ? '. 이미 다 산화돼 더 얻을 것이 없어요.' : '.'}`, true); }, '화합물');
    else if (st.mode === 'fuel') seg(ctl2, [['fat', 'palmitate'], ['sugar', 'glucose']], st.fuel, (x) => { st.fuel = x; draw(); }, '연료');
    else seg(ctl2, [['direct', '바로 산화'], ['couple', 'thioester로 묶기']], st.path, (x) => { st.path = x; draw(); say(x === 'direct' ? '알데하이드를 바로 산으로 산화하면 −43 kJ/mol이 한꺼번에 나와 열로 흩어져요. ATP를 만들지 못해요.' : 'glyceraldehyde 3-phosphate dehydrogenase가 thioester로 유리한 산화와 불리한 acyl phosphate 형성을 묶어 1,3-bisphosphoglycerate에 에너지를 담아요. phosphoglycerate kinase가 그 에너지로 ATP를 만들어요.', true); }, '길');
  }
  function draw() {
    G.textContent = '';
    sub2();
  }
  function sub2() {
    if (st.mode === 'c1') {
      cap.textContent = '완전 산화 ΔG°′ (kJ/mol)';
      C1.forEach((c, i) => {
        const x = 40 + i * 112, on = i === st.i;
        const g = s('g', { class: 'ox-c' + (on ? ' on' : '') }, G);
        s('rect', { x, y: 30, width: 100, height: 64, rx: 12 }, g);
        s('text', { x: x + 50, y: 54, 'text-anchor': 'middle', class: 't-m t-b' }, g, c[1]);
        s('text', { x: x + 50, y: 74, 'text-anchor': 'middle', class: 't-s t-mute' }, g, c[0]);
        s('text', { x: x + 50, y: 88, 'text-anchor': 'middle', class: 't-s t-b' }, g, `산화수 ${c[2] > 0 ? '+' : ''}${c[2]}`);
        const h = (-c[3] / 820) * 160;
        s('rect', { x: x + 25, y: 110, width: 50, height: Math.max(1, h), rx: 4, class: 'ox-b' + (on ? ' on' : '') }, G);
        s('text', { x: x + 50, y: 110 + h + 16, 'text-anchor': 'middle', class: 't-s t-b' }, G, c[3] ? `−${Math.abs(c[3])}` : '0');
        if (i < 4) s('text', { x: x + 106, y: 66, 'text-anchor': 'middle', class: 't-s t-b t-red' }, G, '→');
      });
      s('text', { x: 300, y: 296, 'text-anchor': 'middle', class: 't-s t-mute' }, G, '→ 한 번에 전자 2개를 잃으며 산화(H를 잃거나 O를 얻음)');
      const c = C1[st.i];
      label('a', '산화수'); label('b', '완전 산화 ΔG°′'); label('c', '남은 산화 단계');
      tl.set('a', `${c[2] > 0 ? '+' : c[2] < 0 ? '−' : ''}${Math.abs(c[2])}`, ''); tl.set('b', c[3] ? `−${Math.abs(c[3])}` : '0', 'kJ/mol'); tl.set('c', (4 - c[2]) / 2, '전자 2개씩');
      txt(ui.meta, `${c[0]} (${c[1]}) · 산화수 ${c[2]} · ${c[3]} kJ/mol`);
    } else if (st.mode === 'fuel') {
      cap.textContent = '탄소 하나의 평균 산화수';
      Object.entries(FUEL).forEach(([k, f], j) => {
        const ox = -(f[3] * 1 - f[4] * 2) / f[2];
        const x = 60 + j * 280, on = k === st.fuel;
        const g = s('g', { class: 'ox-c' + (on ? ' on' : '') }, G);
        s('rect', { x, y: 30, width: 220, height: 90, rx: 14 }, g);
        s('text', { x: x + 110, y: 58, 'text-anchor': 'middle', class: 't-m t-b' }, g, f[1]);
        s('text', { x: x + 110, y: 80, 'text-anchor': 'middle', class: 't-s t-mute' }, g, f[0]);
        s('text', { x: x + 110, y: 104, 'text-anchor': 'middle', class: 't-s t-b' }, g, `(H ${f[3]} × (+1) + O ${f[4]} × (−2)) ÷ C ${f[2]} → ${ox > 0 ? '+' : ox < 0 ? '−' : ''}${Math.abs(ox).toFixed(2)}`);
        const hh = f[5] * 16;
        s('rect', { x: x + 80, y: 280 - hh, width: 60, height: hh, rx: 4, class: 'ox-b' + (on ? ' on' : '') }, G);
        s('text', { x: x + 110, y: 272 - hh, 'text-anchor': 'middle', class: 't-s t-b' }, G, `${f[5]} kcal/g`);
      });
      const f = FUEL[st.fuel], ox = -(f[3] - f[4] * 2) / f[2];
      label('a', '평균 산화수'); label('b', '열량'); label('c', 'O : C');
      tl.set('a', `${ox > 0 ? '+' : ox < 0 ? '−' : ''}${Math.abs(ox).toFixed(2)}`, ''); tl.set('b', `${f[5]}`, 'kcal/g'); tl.set('c', `${f[4]} : ${f[2]}`, '');
      txt(ui.meta, `${f[0]} ${f[1]} · 탄소 평균 산화수 ${ox.toFixed(2)} · ${f[5]} kcal/g`);
    } else {
      cap.textContent = 'glyceraldehyde 3-phosphate → 3-phosphoglycerate의 에너지 (kJ/mol)';
      const Y = (g) => 120 - g * 3.2;
      s('path', { d: `M40 ${Y(0)}H580`, class: 'cp-zero' }, G);
      s('text', { x: 46, y: Y(0) + 18, class: 't-s t-b' }, G, 'glyceraldehyde 3-phosphate');
      if (st.path === 'direct') {
        s('path', { d: `M60 ${Y(0)}C200 ${Y(0)} 260 ${Y(-43)} 400 ${Y(-43)}H560`, class: 'ox-p heat' }, G);
        s('text', { x: 560, y: Y(-43) - 8, 'text-anchor': 'end', class: 't-s t-b' }, G, '3-phosphoglycerate (−43.0)');
        s('text', { x: 300, y: Y(-25), 'text-anchor': 'middle', class: 't-s t-b t-red' }, G, '열로 흩어짐');
      } else {
        s('path', { d: `M60 ${Y(0)}C140 ${Y(0)} 160 ${Y(6.3)} 240 ${Y(6.3)}C320 ${Y(6.3)} 340 ${Y(-12.5)} 420 ${Y(-12.5)}H560`, class: 'ox-p' }, G);
        s('text', { x: 240, y: Y(6.3) - 10, 'text-anchor': 'middle', class: 't-s t-b' }, G, '1,3-bisphosphoglycerate (+6.3, acyl phosphate)');
        s('text', { x: 560, y: Y(-12.5) - 8, 'text-anchor': 'end', class: 't-s t-b' }, G, '3-phosphoglycerate + ATP (−12.5)');
        s('rect', { x: 430, y: Y(-12.5) + 6, width: 120, height: 30.5 * 3.2, rx: 4, class: 'ox-atp' }, G);
        s('text', { x: 490, y: Y(-12.5) + 60, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, G, 'ATP에 담김 30.5');
        s('text', { x: 150, y: Y(-20), 'text-anchor': 'middle', class: 't-s t-mute' }, G, '6단계: thioester → Pᵢ가 공격');
        s('text', { x: 330, y: Y(-20), 'text-anchor': 'middle', class: 't-s t-mute' }, G, '7단계: 인산을 ADP에');
      }
      const atp = st.path === 'couple' ? 1 : 0;
      label('a', 'ATP'); label('b', '열'); label('c', 'NADH');
      tl.set('a', atp, '알데하이드 하나에'); tl.set('b', atp ? '12.5' : '43.0', 'kJ/mol'); tl.set('c', 1, '6단계');
      txt(ui.meta, st.path === 'couple' ? '6단계 +6.3, 7단계 −18.8 · 합 −12.5 + ATP 하나' : '바로 산화 −43.0 · ATP 없음');
    }
  }
  sub(); draw();
  say('아래 버튼으로 탄소를 한 단계씩 산화해 보세요.', true);
  return { destroy() {}, _st: st };
}

/* 16.1d NAD⁺ 재생: 세포와 산소에 따라 pyruvate가 가는 길, 재생이 막히면 6단계에서 멈춘다
   모형: NAD⁺ + NADH = 1. glycolysis 속도 J = 1.2 · NAD⁺/(0.1 + NAD⁺) (glucose/s), NADH는 glucose 하나에 2
   재생: 산소가 있고 mitochondria가 있으면 respiratory chain, 없으면 근육과 적혈구는 lactate dehydrogenase, 효모는 pyruvate decarboxylase + alcohol dehydrogenase */
import { s, txt, loop, card, pane, seg, toggle, button, sayer, tally } from './kit.js';

const NOTES = [
  'NAD⁺ 재생 세 방법과 발효 반응식은 수업 카드 그대로예요: ① pyruvate + NADH + H⁺ → lactate + NAD⁺(lactate dehydrogenase) ② pyruvate → acetaldehyde + CO₂(pyruvate decarboxylase) → ethanol + NAD⁺(alcohol dehydrogenase) ③ 산소가 있으면 NADH의 전자를 respiratory chain으로.',
  'NAD⁺는 세포에 적게 있어요(모형은 합 1로 둠). 그래서 재생하지 않으면 6단계 glyceraldehyde 3-phosphate dehydrogenase가 멈춰요(redox balance). 발효는 NADH 순생성이 0이고 glucose 하나에 ATP 2개예요.',
  '적혈구는 mitochondria가 없어 산소가 있어도 lactate를 만들어요. glucose 하나의 ATP: 발효 2, 산소 호흡 약 30(18.6a). 같은 ATP를 얻으려면 발효는 glucose를 15배쯤 더 써요. 모형의 속도 숫자는 모양을 보이려고 정한 값이에요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'NAD⁺ 재생: pyruvate는 어디로 가나',
    lead: '세포와 산소를 바꾸고 재생을 막아 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  const init = () => Object.assign(st, { cell: st.cell || 'mus', o2: st.o2 !== undefined ? st.o2 : false, blk: st.blk || false, nad: 1, glc: 0, lac: 0, eth: 0, co2: 0, atp: 0, J: 0, t: 0 });
  init();
  const A = pane(ui.stage, 'glucose에서 pyruvate, 그리고 그다음', '0 0 600 300', 'NAD⁺ 재생');
  const v = A.svg;
  const box = (x, y, w, t, cls = '') => { const g = s('g', { class: 'nr-b ' + cls }, v); s('rect', { x: x - w / 2, y: y - 15, width: w, height: 30, rx: 12 }, g); s('text', { x, y: y + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, g, t); return g; };
  box(130, 40, 130, 'glucose'); const gap = box(130, 130, 250, 'glyceraldehyde 3-phosphate dehydrogenase', 'gap'); s('text', { x: 130, y: 104, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '6단계'); box(130, 220, 130, 'pyruvate');
  s('path', { d: 'M130 56V114M130 146V204', class: 'nr-ar' }, v);
  const R = {
    lac: [box(380, 140, 200, 'lactate (lactate dehydrogenase)', 'r'), 'M196 220C260 220 270 140 280 140'],
    eth: [box(380, 205, 230, 'acetaldehyde + CO₂ → ethanol', 'r'), 'M196 220C240 220 250 205 265 205'],
    mit: [box(380, 270, 230, 'mitochondria (respiratory chain)', 'r'), 'M196 226C240 236 250 270 265 270'],
  };
  const rPath = {};
  Object.entries(R).forEach(([k, [g, d]]) => { rPath[k] = s('path', { d, class: 'nr-rt' }, v); g.classList.add('off'); });
  /* NAD⁺ 고리 */
  const pool = s('rect', { x: 540, y: 40, width: 26, height: 200, rx: 6, class: 'nd-track' }, v);
  const nadBar = s('rect', { x: 540, y: 40, width: 26, height: 200, rx: 6, class: 'nr-nad' }, v);
  s('text', { x: 553, y: 32, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'NAD⁺'); s('text', { x: 553, y: 258, 'text-anchor': 'middle', class: 't-s t-b t-mute' }, v, 'NADH');
  const nadT = s('text', { x: 553, y: 278, 'text-anchor': 'middle', class: 't-s t-b' }, v, '');
  const flow = s('path', { d: 'M256 120C330 86 450 66 536 66', class: 'nr-flow' }, v);
  const stopT = s('text', { x: 130, y: 170, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, '');
  pool.style.pointerEvents = 'none';
  const tl = tally(ui.root, [['glc', 'glucose 씀'], ['atp', 'ATP'], ['per', 'glucose 하나에 ATP'], ['p', '산물']]);
  ui.say.after(tl.el);
  seg(ui.ctl, [['mus', '근육'], ['yeast', '효모'], ['rbc', '적혈구']], st.cell, (x) => { st.cell = x; reset(); say(x === 'rbc' ? '적혈구는 mitochondria가 없어요. 산소가 있어도 lactate로 NAD⁺를 되돌려요.' : x === 'yeast' ? '효모는 산소가 없으면 pyruvate를 acetaldehyde로 바꾼 뒤 ethanol로 환원하며 NAD⁺를 되돌려요.' : '근육은 산소가 없으면 lactate로, 있으면 respiratory chain으로 NAD⁺를 되돌려요.', true); }, '세포');
  const tO = toggle(ui.ctl, '산소', st.o2, (x) => { st.o2 = x; reset(); say(x ? '산소가 있어요. mitochondria가 있으면 NADH의 전자가 respiratory chain으로 가요.' : '산소가 없어요. 발효로 NAD⁺를 되돌려야 해요.', true); });
  const tB = toggle(ui.ctl, '재생 막기', false, (x) => { st.blk = x; reset(); say(x ? 'NAD⁺를 되돌리는 효소를 막았어요. NADH만 쌓여요.' : '재생을 다시 켰어요.', true); });
  button(ui.ctl, '처음으로', () => { reset(); say('처음으로 되돌렸어요.', true); }, 'btn ghost sm');
  function route() { if (st.o2 && st.cell !== 'rbc') return 'mit'; return st.cell === 'yeast' ? 'eth' : 'lac'; }
  function reset() { init(); draw(); kick(); }
  function step(dt) {
    const r = route();
    const J = (1.2 * st.nad) / (0.1 + st.nad);
    const nadh = 1 - st.nad;
    const regen = st.blk ? 0 : (r === 'mit' ? 30 : 20) * nadh;
    st.nad = Math.max(0, Math.min(1, st.nad + (regen - 2 * J) * dt * 0.5));
    st.J = J; st.glc += J * dt; st.t += dt;
    const pyr = 2 * J * dt;
    if (st.blk) st.atp += 2 * J * dt;
    else if (r === 'mit') { st.co2 += 3 * pyr; st.atp += 30 * J * dt; }
    else { st.atp += 2 * J * dt; if (r === 'lac') st.lac += pyr; else { st.eth += pyr; st.co2 += pyr; } }
  }
  function draw() {
    const r = route();
    Object.entries(R).forEach(([k, [g]]) => { const on = k === r; g.classList.toggle('off', !on); g.classList.toggle('blk', on && st.blk); rPath[k].classList.toggle('on', on && !st.blk); });
    const hh = st.nad * 200;
    nadBar.setAttribute('y', (240 - hh).toFixed(1)); nadBar.setAttribute('height', hh.toFixed(1));
    txt(nadT, `${Math.round(st.nad * 100)}%`);
    flow.style.strokeWidth = (1 + 6 * (st.J / 1.1)).toFixed(1);
    gap.classList.toggle('blk', st.J < 0.05);
    txt(stopT, st.J < 0.05 ? 'NAD⁺가 없어 멈춤' : '');
    const per = st.glc > 0.01 ? st.atp / st.glc : 0;
    tl.set('glc', st.glc.toFixed(1)); tl.set('atp', Math.round(st.atp)); tl.set('per', per ? per.toFixed(0) : '–', r === 'mit' ? '산소 호흡' : '발효');
    tl.set('p', st.blk ? '없음' : r === 'mit' ? 'CO₂' : r === 'lac' ? 'lactate' : 'ethanol', st.blk ? 'NADH만 쌓임' : r === 'mit' ? 'H₂O도' : r === 'eth' ? 'CO₂도' : '');
    txt(ui.meta, `${{ mus: '근육', yeast: '효모', rbc: '적혈구' }[st.cell]} · 산소 ${st.o2 ? '있음' : '없음'} · 재생 ${st.blk ? '막힘' : { mit: 'respiratory chain', lac: 'lactate dehydrogenase', eth: 'alcohol dehydrogenase' }[r]} · NAD⁺ ${Math.round(st.nad * 100)}%`);
  }
  lp = loop(root, (dt) => { if (st.t > 30) return false; step(dt); draw(); return true; });
  draw();
  say('근육에서 산소가 없을 때예요. 재생 막기를 켜 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _run: (sec) => { for (let i = 0; i < sec * 30; i++) step(1 / 30); draw(); return { nad: st.nad, J: st.J, per: st.atp / Math.max(1e-9, st.glc), r: route() }; } };
}

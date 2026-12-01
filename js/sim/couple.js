/* 15.1 짝지은 반응: 불리한 반응에 유리한 반응(또는 ATP 가수분해)을 짝지으면 ΔG°′가 더해지고, 농도를 바꾸면 실제 ΔG가 바뀐다
   ΔG = ΔG°′ + RT ln Q, 25 °C에서 RT ln 10 = 5.71 kJ/mol (Q가 10배마다)
   수업 예: A ⇌ B + C (+21)과 B ⇌ D (−34) → −13, A ⇌ B (+16.7)와 ATP(−30.5) → −13.8 */
import { s, txt, card, pane, seg, slider, sayer, tally } from './kit.js';

const RX = {
  abc: { name: 'A ⇌ B + C', g: 21, partner: { name: 'B ⇌ D', g: -34 }, sum: 'A ⇌ C + D' },
  ab: { name: 'A ⇌ B', g: 16.7, partner: null, sum: 'A + ATP + H₂O ⇌ B + ADP + Pᵢ' },
  g6p: { name: 'glucose + Pᵢ ⇌ glucose 6-phosphate + H₂O', g: 13.8, partner: null, sum: 'glucose + ATP ⇌ glucose 6-phosphate + ADP' },
};
const RT10 = 5.71;
const pw = (x) => (Math.abs(x) < 1e-9 ? '1' : `10^${x < 0 ? '−' : ''}${Math.abs(+x.toFixed(1))}`);
const sg = (x) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x).toFixed(1)}`;
const NOTES = [
  '수업 예제 그대로예요. A ⇌ B + C(+21)와 B ⇌ D(−34)를 짝지으면 A ⇌ C + D(−13)예요. A ⇌ B(+16.7)를 ATP 가수분해(−30.5)와 짝지으면 −13.8이에요. glucose의 인산화(+13.8)도 ATP와 짝지으면 hexokinase 반응(−16.7)이 돼요.',
  'ΔG°′는 표준 조건(1 M, pH 7)의 상수이고, 실제로 일어나는지는 그때 농도의 ΔG로 판단해요: ΔG = ΔG°′ + RT ln([생성물]/[반응물]). 25 °C에서 비율이 10배 바뀔 때마다 5.71 kJ/mol씩 달라져요.',
  '교과서: ATP 하나를 짝지으면 평형 비율이 표준 조건에서 약 10⁵배, 세포처럼 ATP/ADP 비를 높게 유지하면 약 10⁸배 커져요. 그래서 더 불리한 반응은 ATP를 여러 개 써요.',
];

export function mount(root) {
  const ui = card(root, {
    title: '짝지은 반응: ΔG°′를 더하고, 농도로 ΔG 바꾸기',
    lead: '짝을 붙이고 농도 비율을 바꾸며 ΔG의 부호를 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { rx: 'abc', atp: 0, partner: false, q: 0 };

  const A = pane(ui.stage, 'ΔG°′ 더하기 (kJ/mol)', '0 0 440 300', 'ΔG°′ 막대');
  const v = A.svg;
  const Z = 150, K = 2.6;
  s('path', { d: `M40 ${Z}H430`, class: 'cp-zero' }, v);
  s('text', { x: 36, y: Z + 4, 'text-anchor': 'end', class: 't-s t-mute' }, v, '0');
  s('text', { x: 36, y: 30, 'text-anchor': 'end', class: 't-s t-mute' }, v, '+');
  s('text', { x: 36, y: 280, 'text-anchor': 'end', class: 't-s t-mute' }, v, '−');
  const barsG = s('g', {}, v);

  const B = pane(ui.stage, '실제 ΔG와 농도 비율', '0 0 440 300', 'ΔG와 농도');
  const b = B.svg;
  const X0 = 50, X1 = 420, GY = (g) => 150 - g * 2.2;
  const QX = (lq) => X0 + ((lq + 6) / 12) * (X1 - X0);
  s('path', { d: `M${X0} ${GY(0)}H${X1}`, class: 'cp-zero' }, b);
  [-6, -4, -2, 0, 2, 4, 6].forEach((lq) => s('text', { x: QX(lq), y: 292, 'text-anchor': 'middle', class: 't-s t-mute' }, b, lq === 0 ? '1' : `10${lq < 0 ? '⁻' : ''}${'⁰¹²³⁴⁵⁶'[Math.abs(lq)]}`));
  s('text', { x: (X0 + X1) / 2, y: 276, 'text-anchor': 'middle', class: 't-s t-mute' }, b, '[생성물] / [반응물]');
  [-40, -20, 0, 20, 40].forEach((g) => s('text', { x: X0 - 6, y: GY(g) + 4, 'text-anchor': 'end', class: 't-s t-mute' }, b, String(g)));
  const line = s('path', { d: '', class: 'cp-l' }, b);
  const keqL = s('path', { d: '', class: 'cp-k' }, b), keqT = s('text', { x: 0, y: 0, class: 't-s t-b t-pen' }, b, '');
  const dot = s('circle', { r: 6, class: 'cp-dot' }, b);
  const fav = s('text', { x: X1, y: 24, 'text-anchor': 'end', class: 't-s t-b' }, b, '');

  const tl = tally(ui.root, [['g0', 'ΔG°′ (전체)'], ['g', 'ΔG (지금 농도)'], ['k', 'K′eq'], ['dir', '방향']]);
  ui.say.after(tl.el);
  seg(ui.ctl, [['abc', 'A ⇌ B + C (+21)'], ['ab', 'A ⇌ B (+16.7)'], ['g6p', 'glucose 인산화 (+13.8)']], 'abc', (x) => { st.rx = x; st.atp = 0; st.partner = false; segA.set(0); draw(true); }, '불리한 반응');
  const segA = seg(ui.ctl, [[0, '짝 없음'], [1, '짝 붙이기'], [2, 'ATP 2개']], 0, (x) => { st.atp = x; draw(true); }, '짝');
  slider(ui.ctl, '생성물 / 반응물', { min: -6, max: 6, step: 0.5, value: 0, fmt: pw }, (x) => { st.q = x; draw(false); });

  function parts() {
    const r = RX[st.rx];
    const list = [[r.name, r.g, 'un']];
    if (st.atp >= 1) list.push(r.partner && st.atp === 1 ? [r.partner.name, r.partner.g, 'fav'] : ['ATP + H₂O → ADP + Pᵢ', -30.5, 'atp']);
    if (st.atp === 2) list.push(['ATP + H₂O → ADP + Pᵢ', -30.5, 'atp']);
    return list;
  }
  function draw(user) {
    const r = RX[st.rx], ps = parts();
    const g0 = ps.reduce((a, [, g]) => a + g, 0);
    const g = g0 + RT10 * st.q;
    barsG.textContent = '';
    let x = 60;
    ps.forEach(([name, gv, cls]) => {
      const h = gv * K;
      s('rect', { x, y: gv > 0 ? Z - h : Z, width: 70, height: Math.abs(h), rx: 4, class: 'cp-b ' + cls }, barsG);
      s('text', { x: x + 35, y: gv > 0 ? Z - h - 6 : Z - gv * K + 16, 'text-anchor': 'middle', class: 't-s t-b' }, barsG, `${gv > 0 ? '+' : '−'}${Math.abs(gv)}`);
      s('text', { x: x + 35, y: gv > 0 ? Z + 16 : Z - 8, 'text-anchor': 'middle', class: 't-s t-mute' }, barsG, cls === 'un' ? '반응' : cls === 'atp' ? 'ATP' : '짝');
      x += 86;
    });
    s('text', { x: x - 6, y: Z + 4, class: 't-m t-b' }, barsG, '=');
    const hs = g0 * K;
    s('rect', { x: x + 14, y: g0 > 0 ? Z - hs : Z, width: 70, height: Math.abs(hs), rx: 4, class: 'cp-b sum ' + (g0 < 0 ? 'neg' : 'pos') }, barsG);
    s('text', { x: x + 49, y: g0 > 0 ? Z - hs - 6 : Z - hs + 16, 'text-anchor': 'middle', class: 't-s t-b' }, barsG, `${g0 > 0 ? '+' : g0 < 0 ? '−' : ''}${Math.abs(g0).toFixed(1)}`);
    s('text', { x: x + 49, y: g0 > 0 ? Z + 16 : Z - 8, 'text-anchor': 'middle', class: 't-s t-mute' }, barsG, '전체');
    /* ΔG와 농도 */
    line.setAttribute('d', `M${QX(-6)} ${GY(g0 - 6 * RT10)}L${QX(6)} ${GY(g0 + 6 * RT10)}`);
    const lk = -g0 / RT10;
    if (lk >= -6 && lk <= 6) { keqL.setAttribute('d', `M${QX(lk)} ${GY(0) - 50}V${GY(0) + 50}`); keqT.setAttribute('x', QX(lk) + 4); keqT.setAttribute('y', GY(0) - 36); txt(keqT, '평형'); } else { keqL.setAttribute('d', ''); txt(keqT, ''); }
    dot.setAttribute('cx', QX(st.q).toFixed(1)); dot.setAttribute('cy', Math.max(10, Math.min(260, GY(g))).toFixed(1));
    dot.classList.toggle('neg', g < 0);
    txt(fav, g < 0 ? '지금 농도에서 → 방향으로 감' : g > 0 ? '지금 농도에서 ← 방향으로 감' : '평형');
    const kp = -g0 / RT10;
    tl.set('g0', `${g0 > 0 ? '+' : g0 < 0 ? '−' : ''}${Math.abs(g0).toFixed(1)}`, 'kJ/mol, 표준 조건'); tl.set('g', sg(g), `비율 ${pw(st.q)}`);
    tl.set('k', pw(kp), '평형일 때 비율'); tl.set('dir', g < 0 ? '→' : g > 0 ? '←' : '=', g < 0 ? 'favorable' : g > 0 ? 'unfavorable' : '평형');
    const eq = ps.length > 1 ? (r.partner && st.atp === 1 ? r.sum : st.atp === 2 ? `${r.name} + 2 ATP + 2 H₂O ⇌ … + 2 ADP + 2 Pᵢ` : r.sum) : r.name;
    txt(ui.meta, `${eq} · ΔG°′ ${sg(g0)} · ΔG ${sg(g)} kJ/mol`);
    if (user) say(ps.length === 1 ? `${r.name}: ΔG°′ +${r.g}라 표준 조건에서는 불리해요. 짝을 붙이거나 생성물을 빨리 치우면(비율을 낮추면) 진행할 수 있어요.` : g0 < 0 ? `짝지은 전체 반응의 ΔG°′는 ${sg(g0)} kJ/mol이라 유리해요. 불리한 반응 + 유리한 반응 = 유리한 반응.` : `아직 ΔG°′가 양수예요(${sg(g0)}).`, true);
    else say(g < 0 && g0 > 0 ? `ΔG°′는 ${sg(g0)}이지만 생성물이 적어(비율 ${pw(st.q)}) ΔG가 ${sg(g)}예요. 실제로 일어나는지는 ΔG로 판단해요.` : g > 0 && g0 < 0 ? `ΔG°′는 ${sg(g0)}이지만 생성물이 너무 많이 쌓여(비율 ${pw(st.q)}) ΔG가 ${sg(g)}예요. 거꾸로 가요.` : `ΔG = ${sg(g0)} + 5.71 × (${sg(st.q).replace('.0', '')}) = ${sg(g)} kJ/mol.`, true);
  }
  draw(true);
  return { destroy() {}, _st: st, _g: () => { const g0 = parts().reduce((a, [, g]) => a + g, 0); return { g0, g: g0 + RT10 * st.q }; } };
}

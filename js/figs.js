/* 원래 그림(15–18장 · 19장 일부와 뒤쪽 장의 몇 장). 슬라이드 그림을 옮기지 않고 내용을 보고 새로 그렸다.
   단계별 그림(슬라이드 그림을 따라 그린 것)은 js/fig/ 아래 장마다. */
import { canvas, measure, badge, hp, def, FIGS, renderFig, bendPts } from './fig/core.js';
import './fig/c19.js';
import './fig/c20.js';
import './fig/c24.js';
import './fig/c28.js';
import './fig/c29.js';

export { FIGS, renderFig, canvas, measure };

/* ───────────────────────────────── 그림 정의 ───────────────────────────────── */

/* 1. Glycolysis 10단계 */
def('glycolysis', 'Glycolysis 10단계 지도', 900, 1000, (g) => {
  const X = 430, rows = [60, 150, 240, 330, 420, 510, 600, 690, 780, 870];
  const mets = ['glucose', 'glucose 6-phosphate', 'fructose 6-phosphate', 'fructose 1,6-bisphosphate', 'glyceraldehyde 3-phosphate',
    '1,3-bisphosphoglycerate', '3-phosphoglycerate', '2-phosphoglycerate', 'phosphoenolpyruvate', 'pyruvate'];
  const enz = ['hexokinase', 'phosphoglucose isomerase', 'phosphofructokinase', 'aldolase',
    'glyceraldehyde 3-phosphate dehydrogenase', 'phosphoglycerate kinase', 'phosphoglycerate mutase', 'enolase', 'pyruvate kinase'];
  const nums = ['①', '②', '③', '④', '⑥', '⑦', '⑧', '⑨', '⑩'];
  const irr = [0, 2, 8];
  // 단계 묶음
  g.P(`M60 44 H44 V438 H60`, { c: 's-mute' }).T(36, 240, 'Stage I · ATP 2개 투자', { s: 's', b: true, c: 'mute', rot: -90 });
  g.P(`M60 494 H44 V888 H60`, { c: 's-mute' }).T(36, 690, 'Stage II · ×2 · ATP 4 · NADH 2', { s: 's', b: true, c: 'mute', rot: -90 });
  g.R(608, 404, 64, 26, { r: 13, c: 's-ink f-lime', dd: false }).T(640, 422, '× 2', { b: true });
  mets.forEach((m, i) => {
    if (i === 4) g.L(X, rows[i] + 5, m, { b: true, alts: ['GAP'] });
    else g.L(X, rows[i] + 5, m, { b: true });
    if (i < 9) {
      const y1 = rows[i] + 16, y2 = rows[i + 1] - 16, ym = (y1 + y2) / 2;
      g.A(X, y1, X, y2, { c: 's-ink' });
      if (irr.includes(i)) g.add(`<path d="M${X} ${y1 + 2}V${y2 - 8}" style="stroke:var(--ink);stroke-width:5;stroke-linecap:round" />`);
      if (irr.includes(i)) g.C(X - 30, ym, 13, { c: 's-ink f-lime', dd: false });
      g.T(X - 30, ym + 5, nums[i], { s: 'm', b: true });
      if (enz[i]) g.L(X + 18, ym + 4, enz[i], { a: 's', s: 's', c: 'pen' });
    }
  });
  // 4 → dihydroxyacetone phosphate 갈래, 5단계
  g.A(X - 14, 346, 230, 406, { bend: -10 });
  g.L(205, 425, 'dihydroxyacetone phosphate', { b: true, alts: ['DHAP'] });
  g.A(310, 418, 336, 418, { m0: true });
  g.T(323, 404, '⑤', { b: true });
  g.L(222, 452, 'triose phosphate isomerase', { s: 's', c: 'pen' });
  // 에너지 표
  badge(g, 752, 108, '−1 ATP', 'red'); badge(g, 752, 288, '−1 ATP', 'red');
  badge(g, 752, 468, '+1 NADH (×2)', 'pen'); badge(g, 752, 558, '+1 ATP (×2)'); badge(g, 752, 828, '+1 ATP (×2)');
  g.T(752, 739, 'H₂O 빠짐', { s: 's', c: 'mute', a: 's' });
  g.C(616, 36, 9, { c: 's-ink f-lime', dd: false }).T(632, 40, '= 비가역 · 조절점', { s: 's', a: 's' });
  g.T(450, 945, 'glucose + 2 Pi + 2 ADP + 2 NAD⁺ → 2 pyruvate + 2 ATP + 2 NADH + 2 H⁺ + 2 H₂O', { s: 's', b: true });
  g.T(450, 970, '순수지: 2 ATP + 2 NADH (Stage I에서 2개 쓰고 Stage II에서 4개 얻음)', { s: 's', c: 'mute' });
}, '굵은 화살표(①③⑩)가 되돌릴 수 없는 조절점이에요. 4단계 뒤로는 모든 반응이 두 번씩 일어나요.');

/* 2. Fructose · galactose */
def('sugars', 'Fructose와 galactose가 glycolysis로 들어가는 길', 1100, 500, (g) => {
  const col = (x, t) => g.T(x, 26, t, { s: 's', b: true, c: 'mute' });
  col(170, '간: fructose 1-phosphate 경로'); col(490, '근육 · 지방조직'); col(800, 'galactose');
  // 간
  g.L(170, 70, 'fructose', { b: true });
  g.A(170, 82, 170, 134); g.L(184, 112, 'fructokinase', { a: 's', s: 's', c: 'pen' }); g.T(156, 112, 'ATP', { a: 'e', s: 's', c: 'red' });
  g.L(170, 156, 'fructose 1-phosphate', { b: true });
  g.A(150, 168, 100, 228); g.A(190, 168, 250, 228);
  g.L(232, 194, 'fructose 1-phosphate aldolase', { a: 's', s: 's', c: 'pen' });
  g.L(90, 250, 'dihydroxyacetone phosphate', { b: true, s: 's' });
  g.L(262, 250, 'glyceraldehyde', { b: true });
  g.A(262, 262, 262, 330); g.L(276, 298, 'triose kinase', { a: 's', s: 's', c: 'pen' }); g.T(248, 298, 'ATP', { a: 'e', s: 's', c: 'red' });
  g.A(90, 262, 210, 342, { bend: 20 }); g.T(70, 316, 'triose phosphate\nisomerase', { s: 's', c: 'mute' });
  g.T(262, 362, 'glyceraldehyde 3-phosphate', { b: true });
  g.A(262, 376, 262, 420, { c: 's-mute', m: 'mute' }); g.T(262, 440, 'glycolysis 6단계로', { s: 's', c: 'mute' });
  // 근육
  g.L(490, 70, 'fructose', { b: true });
  g.A(490, 82, 490, 134); g.L(504, 112, 'hexokinase', { a: 's', s: 's', c: 'pen' }); g.T(476, 112, 'ATP', { a: 'e', s: 's', c: 'red' });
  g.L(490, 156, 'fructose 6-phosphate', { b: true });
  g.A(490, 170, 490, 214, { c: 's-mute', m: 'mute' }); g.T(490, 236, 'glycolysis 3단계로', { s: 's', c: 'mute' });
  // galactose
  const X = 800;
  g.L(X, 70, 'galactose', { b: true });
  g.A(X, 82, X, 134); g.L(X + 14, 112, 'galactokinase', { a: 's', s: 's', c: 'pen' }); g.T(X - 14, 112, 'ATP', { a: 'e', s: 's', c: 'red' });
  g.L(X, 156, 'galactose 1-phosphate', { b: true });
  g.A(X, 170, X, 246);
  g.L(X + 14, 206, 'galactose 1-phosphate\nuridylyl transferase', { a: 's', s: 's', c: 'pen' });
  g.L(720, 196, 'UDP-glucose', { a: 'e', s: 's', c: 'mute' }); g.A(726, 192, X - 8, 204, { c: 's-mute', m: 'mute', bend: -6 });
  g.T(720, 244, 'UDP-galactose', { a: 'e', s: 's', c: 'mute' }); g.A(X - 8, 216, 726, 238, { c: 's-mute', m: 'mute', bend: -6 });
  g.L(X, 268, 'glucose 1-phosphate', { b: true });
  g.A(X, 280, X, 336); g.L(X + 14, 312, 'phosphoglucomutase', { a: 's', s: 's', c: 'pen' });
  g.L(X, 358, 'glucose 6-phosphate', { b: true });
  g.A(X, 372, X, 414, { c: 's-mute', m: 'mute' }); g.T(X, 434, 'glycolysis 2단계로', { s: 's', c: 'mute' });
  // 에피머화 고리 (UDP-glucose 재생)
  g.R(390, 296, 250, 136, { r: 16, c: 's-mute f-paper s-dash' });
  g.T(515, 322, 'UDP-galactose', { s: 's', b: true }); g.A(440, 334, 440, 392); g.T(515, 414, 'UDP-glucose', { s: 's', b: true });
  g.L(454, 368, 'UDP-galactose 4-epimerase', { a: 's', s: 's', c: 'pen' });
  g.A(660, 252, 632, 300, { c: 's-mute s-dash', m: 'mute' });
  g.T(515, 462, 'UDP-glucose를 되살려 transferase가 계속 돈다 (C4 OH 반전)', { s: 's', c: 'mute' });
  g.T(1000, 470, '※ ATP는 빨간 글자', { s: 's', c: 'red' });
}, '간은 fructose 1-phosphate 경로, 근육과 지방조직은 hexokinase로 fructose를 받아요. galactose는 UDP-glucose와 자리를 바꿔 glucose 1-phosphate가 돼요.');

/* 3. Cori cycle */
def('cori', 'Cori cycle', 860, 420, (g) => {
  g.R(30, 40, 280, 330, { r: 26, c: 's-ink f-sheet' }); g.T(170, 74, '근육', { s: 'l', b: true });
  g.R(550, 40, 280, 330, { r: 26, c: 's-ink f-sheet' }); g.T(690, 74, '간', { s: 'l', b: true });
  g.R(350, 40, 160, 330, { r: 18, c: 's-mute f-red' }); g.T(430, 74, '혈액', { s: 'l', b: true, c: 'red' });
  g.T(170, 120, 'glucose', { b: true }); g.A(170, 134, 170, 196); g.L(184, 168, 'glycolysis', { a: 's', c: 'pen', s: 's' });
  g.T(170, 218, 'pyruvate', { b: true }); g.A(170, 232, 170, 290);
  g.T(184, 266, 'lactate dehydrogenase', { a: 's', c: 'mute', s: 's' });
  g.L(170, 312, 'lactate', { b: true });
  g.L(170, 350, '~P 2개 생성', { s: 's', c: 'ok', b: true, alts: ['2'] });
  g.T(690, 120, 'glucose', { b: true }); g.A(690, 296, 690, 234); g.A(690, 202, 690, 134);
  g.T(690, 218, 'pyruvate', { b: true });
  g.L(704, 172, 'gluconeogenesis', { a: 's', c: 'pen', s: 's' });
  g.T(690, 312, 'lactate', { b: true });
  g.L(690, 350, '~P 6개 소비', { s: 's', c: 'red', b: true, alts: ['6'] });
  g.A(212, 312, 646, 312, { c: 's-ink' }); g.T(430, 302, 'lactate', { s: 's', b: true });
  g.A(646, 120, 212, 120, { c: 's-ink' }); g.T(430, 110, 'glucose', { s: 's', b: true });
  g.T(430, 400, '근육이 만든 lactate를 간이 glucose로 되돌려 보낸다', { s: 's', c: 'mute' });
}, '근육은 빠르게 ATP를 얻고, 간은 ATP를 더 써서 glucose를 되돌려 줘요. 두 경로가 한 세포에서 동시에 돌지 않게 역할을 나눈 것이에요.');

/* 4. Pyruvate dehydrogenase complex */
def('pdh', 'Pyruvate dehydrogenase complex: 효소 셋, 여섯 단계', 940, 560, (g) => {
  const E = [[180, 250, 'E1'], [470, 250, 'E2'], [760, 250, 'E3']];
  g.C(470, 250, 104, { c: 's-ink f-lsoft' });
  g.C(180, 250, 88, { c: 's-ink f-sheet' }); g.C(760, 250, 88, { c: 's-ink f-sheet' });
  E.forEach(([x, y, t]) => g.T(x, y - 42, t, { disp: true, s: 'xl' }));
  g.L(180, 248, 'TPP', { b: true, alts: ['thiamine pyrophosphate'] }); g.L(470, 248, 'lipoamide', { b: true, alts: ['lipoic acid'] }); g.L(760, 248, 'FAD', { b: true });
  g.L(180, 288, 'hydroxyethyl-TPP', { s: 's', c: 'pen' });
  g.L(470, 290, 'acetyllipoamide', { s: 's', c: 'pen' });
  g.L(470, 312, 'dihydrolipoamide', { s: 's', c: 'pen' });
  g.T(760, 288, 'FAD → FADH₂', { s: 's', c: 'pen' });
  // 입출력
  g.T(52, 104, 'pyruvate', { b: true, a: 's' }); g.A(92, 114, 128, 180);
  g.T(92, 150, '①', { b: true, a: 'e' });
  g.A(200, 164, 238, 104); g.T(246, 100, 'CO₂', { b: true, a: 's' });
  g.A(372, 222, 270, 222, { c: 's-pen', m: 'pen' }); g.T(321, 210, '② 팔이 E1로', { s: 's', c: 'pen' });
  g.A(270, 270, 372, 270, { c: 's-pen', m: 'pen' }); g.T(321, 290, '③ acetyl을 싣고', { s: 's', c: 'pen' });
  g.T(470, 102, 'CoA', { b: true }); g.A(470, 112, 470, 144);
  g.A(470, 356, 470, 402); g.T(470, 424, 'acetyl CoA', { b: true }); g.T(456, 384, '④', { b: true, a: 'e' });
  g.A(568, 222, 670, 222, { c: 's-pen', m: 'pen' }); g.T(619, 210, '⑤ 재산화', { s: 's', c: 'pen' });
  g.A(670, 270, 568, 270, { c: 's-pen', m: 'pen' }); g.T(619, 290, 'lipoamide 복귀', { s: 's', c: 'pen' });
  g.T(880, 150, 'NAD⁺', { b: true }); g.A(866, 160, 828, 192);
  g.A(828, 312, 866, 352); g.T(884, 374, 'NADH + H⁺', { b: true }); g.T(828, 352, '⑥', { b: true, a: 'e' });
  // 효소 이름
  g.T(40, 468, 'E1', { disp: true, a: 's', s: 'l' }); g.L(70, 468, 'pyruvate dehydrogenase component', { a: 's', s: 'm' });
  g.T(40, 496, 'E2', { disp: true, a: 's', s: 'l' }); g.L(70, 496, 'dihydrolipoyl transacetylase', { a: 's', s: 'm' });
  g.T(40, 524, 'E3', { disp: true, a: 's', s: 'l' }); g.L(70, 524, 'dihydrolipoyl dehydrogenase', { a: 's', s: 'm' });
  g.T(560, 468, 'E2가 가운데 core, E1(α2β2) · E3(αβ)가 둘러쌈', { a: 's', s: 's', c: 'mute' });
  g.T(560, 492, '긴 lipoamide 팔이 세 활성부위 사이를 오간다', { a: 's', s: 's', c: 'mute' });
  g.T(560, 524, 'pyruvate + CoA + NAD⁺ → acetyl CoA + CO₂ + NADH + H⁺', { a: 's', s: 's', b: true });
}, '보조인자 다섯: TPP, lipoic acid(lipoamide), FAD, NAD⁺, coenzyme A. 비가역 반응이라 citric acid cycle로 들어가는 문의 통제점이에요.');

/* 5. Citric acid cycle */
def('cac', 'Citric acid cycle: 탄소 수, 효소, 산물', 980, 800, (g) => {
  const cx = 490, cy = 420, R = 236;
  const nodes = [
    ['oxaloacetate', 'C4', -112.5], ['citrate', 'C6', -67.5], ['isocitrate', 'C6', -22.5], ['α-ketoglutarate', 'C5', 22.5],
    ['succinyl CoA', 'C4', 67.5], ['succinate', 'C4', 112.5], ['fumarate', 'C4', 157.5], ['L-malate', 'C4', 202.5],
  ];
  const enz = ['citrate synthase', 'aconitase', 'isocitrate dehydrogenase', 'α-ketoglutarate dehydrogenase complex', 'succinyl CoA synthetase', 'succinate dehydrogenase', 'fumarase', 'malate dehydrogenase'];
  const alts = [[], ['cis-aconitase'], [], ['α-ketoglutarate dehydrogenase', 'alpha-ketoglutarate dehydrogenase complex'], [], [], [], []];
  g.C(cx, cy, R, { c: 's-mute f-none', dd: false });
  for (let i = 0; i < 8; i++) g.ARC(cx, cy, R, nodes[i][2] + 7, nodes[(i + 1) % 8][2] + (i === 7 ? 360 : 0) - 7, { c: 's-ink' });
  nodes.forEach(([n, c, a], i) => {
    const [x, y] = g.pt(cx, cy, a, R);
    g.C(x, y, 9, { c: 's-ink f-lime', dd: false });
    const [lx, ly] = g.pt(cx, cy, a, R + 30);
    const an = Math.cos((a * Math.PI) / 180) > 0.3 ? 's' : Math.cos((a * Math.PI) / 180) < -0.3 ? 'e' : 'm';
    g.L(lx, ly + 2, n, { b: true, a: an, alts: i === 3 ? ['alpha-ketoglutarate'] : i === 7 ? ['malate'] : [] });
    g.T(lx, ly + 20, c, { s: 's', mono: true, c: 'mute', a: an });
  });
  enz.forEach((e, i) => {
    const a = (nodes[i][2] + nodes[(i + 1) % 8][2] + (i === 7 ? 360 : 0)) / 2;
    const [x, y] = g.pt(cx, cy, a, R - 34);
    const ca = Math.cos((a * Math.PI) / 180);
    const an = ca > 0.35 ? 'e' : ca < -0.35 ? 's' : 'm';
    g.T(...g.pt(cx, cy, a, R - 16), `${i + 1}`, { s: 's', mono: true, b: true });
    const lab = i === 3 ? 'α-ketoglutarate\ndehydrogenase complex' : e;
    g.L(x, y + 4, lab, { s: 's', c: 'pen', a: an, alts: alts[i] });
  });
  // 산물
  const out = (a, s, kind, r = R + 74) => { const [x, y] = g.pt(cx, cy, a, r); badge(g, x - measure(s, 11.5, true) / 2 - 8, y, s, kind); };
  g.T(cx, 62, 'acetyl CoA (C2)', { b: true }); g.A(cx, 74, cx, 168); g.T(cx + 12, 112, 'H₂O 들어감 · CoA 나감', { s: 's', c: 'mute', a: 's' });
  out(0, 'CO₂ · NADH', 'pen', R + 92); out(45, 'CO₂ · NADH', 'pen', R + 96); out(90, 'GTP (ATP)', 'ok', R + 78); out(135, 'FADH₂', 'pen', R + 96); out(180, 'H₂O 들어감', 'pen', R + 96); out(225, 'NADH', 'pen', R + 92);
  g.T(cx, cy - 18, 'citric acid cycle', { s: 'xl', b: true });
  g.T(cx, cy + 10, 'acetyl CoA 1개당', { s: 's', c: 'mute' });
  g.T(cx, cy + 32, 'CO₂ 2 · NADH 3 · FADH₂ 1 · GTP 1', { s: 'm', b: true });
  g.T(cx, cy + 54, '전자 8개 수확 · 물 2분자 소비', { s: 's', c: 'mute' });
}, '탄소는 3단계와 4단계에서 CO₂로 하나씩 나가요. NADH는 3, 4, 8단계에서 나오고, FADH₂는 6단계, GTP는 5단계에서 나와요.');

/* 6. Glyoxylate cycle */
def('glyoxylate', 'Glyoxylate cycle: 탈카복실화를 건너뛴다', 940, 640, (g) => {
  const cx = 400, cy = 330, R = 190;
  const N = { oaa: -120, cit: -60, iso: 0, gly: 90, mal: 180 };
  g.C(cx, cy, R, { c: 's-mute f-none', dd: false });
  g.ARC(cx, cy, R, -113, -67); g.ARC(cx, cy, R, -53, -8); g.ARC(cx, cy, R, 8, 82); g.ARC(cx, cy, R, 98, 172); g.ARC(cx, cy, R, 188, 233);
  const node = (a, name, o = {}) => { const [x, y] = g.pt(cx, cy, a, R); g.C(x, y, 9, { c: 's-ink f-lime', dd: false }); const [lx, ly] = g.pt(cx, cy, a, R + 34); return [lx, ly]; };
  let p = node(N.oaa); g.T(p[0] - 10, p[1], 'oxaloacetate (C4)', { b: true, a: 'e' });
  p = node(N.cit); g.T(p[0] + 10, p[1], 'citrate (C6)', { b: true, a: 's' });
  p = node(N.iso); g.T(p[0], p[1] + 4, 'isocitrate (C6)', { b: true, a: 's' });
  p = node(N.gly); g.L(p[0], p[1] + 6, 'glyoxylate', { b: true }); g.T(p[0], p[1] + 24, 'C2', { s: 's', mono: true, c: 'mute' });
  p = node(N.mal); g.L(p[0], p[1] + 4, 'malate', { b: true, a: 'e', alts: ['L-malate'] }); g.T(p[0], p[1] + 22, 'C4', { s: 's', mono: true, c: 'mute', a: 'e' });
  // 효소
  g.T(...g.pt(cx, cy, -90, R - 40), 'citrate synthase', { s: 's', c: 'mute' });
  g.T(...g.pt(cx, cy, -32, R - 44), 'aconitase', { s: 's', c: 'mute', a: 'e' });
  g.L(...g.pt(cx, cy, 30, R - 48), 'isocitrate lyase', { s: 'm', c: 'pen', b: true, a: 'e' });
  g.L(...g.pt(cx, cy, 150, R - 48), 'malate synthase', { s: 'm', c: 'pen', b: true, a: 's' });
  g.T(...g.pt(cx, cy, 210, R - 44), 'malate dehydrogenase', { s: 's', c: 'mute', a: 's' });
  // 들어오고 나가는 것
  g.T(cx, 82, 'acetyl CoA', { b: true }); g.A(cx, 94, cx, 134);
  const [ax, ay] = g.pt(cx, cy, 140, R + 92); g.L(ax - 6, ay + 8, 'acetyl CoA', { b: true, a: 'e' }); g.A(ax, ay - 6, ...g.pt(cx, cy, 140, R + 14));
  const [nx, ny] = g.pt(cx, cy, 214, R + 70); badge(g, nx - 70, ny, 'NADH', 'pen');
  const [sx, sy] = g.pt(cx, cy, 45, R); g.A(sx + 8, sy + 6, 700, 520, { bend: -20 });
  g.R(640, 524, 250, 66, { r: 16, c: 's-ink f-lime' }); g.L(765, 552, 'succinate', { b: true, s: 'l' }); g.T(765, 576, '→ glucose (생합성)', { s: 's', b: true });
  g.R(650, 150, 270, 112, { r: 14, c: 's-red f-red s-dash' });
  g.T(785, 180, 'citric acid cycle의', { s: 's', c: 'red' }); g.T(785, 200, 'isocitrate → α-ketoglutarate → succinyl CoA', { s: 's', c: 'red' });
  g.T(785, 222, '탈카복실화 2단계를 건너뜀', { s: 's', b: true, c: 'red' }); g.T(785, 244, '→ CO₂로 잃는 탄소 없음', { s: 's', b: true, c: 'red' });
  g.T(cx, cy - 6, 'glyoxylate cycle', { s: 'l', b: true }); g.T(cx, cy + 18, '식물 · 세균', { s: 's', c: 'mute' });
  g.T(470, 622, '2 acetyl CoA + NAD⁺ + 2 H₂O → succinate + 2 CoASH + NADH + H⁺', { s: 's', b: true });
}, 'acetyl CoA는 두 번 들어와요. isocitrate lyase와 malate synthase가 이 회로만의 효소예요.');

/* 7. Mitochondria */
def('mito', 'Mitochondria 구조', 960, 400, (g) => {
  g.P('M190 70 H600 C700 70 740 120 740 200 C740 280 700 330 600 330 H190 C100 330 60 280 60 200 C60 120 100 70 190 70 Z', { c: 's-ink f-sheet' });
  // 안쪽 막과 cristae
  const top = 96, bot = 304, xs = [170, 270, 370, 470, 570];
  let d = `M110 200 C110 140 140 ${top} 200 ${top}`;
  xs.forEach((x, i) => { if (x > 200) d += ` H${x - 12} V${top + 74} Q${x} ${top + 92} ${x + 12} ${top + 74} V${top}`; });
  d += ` H600 C660 ${top} 690 140 690 200 C690 260 660 ${bot} 600 ${bot}`;
  [520, 420, 320, 220].forEach((x) => { d += ` H${x + 12} V${bot - 74} Q${x} ${bot - 92} ${x - 12} ${bot - 74} V${bot}`; });
  d += ` H200 C140 ${bot} 110 260 110 200 Z`;
  g.P(d, { c: 's-ink f-lsoft' });
  g.L(400, 40, 'outer membrane', { b: true }); g.A(400, 50, 400, 68, { c: 's-mute', m: 'mute' });
  g.L(130, 370, 'inner membrane', { b: true }); g.A(150, 356, 172, 306, { c: 's-mute', m: 'mute' });
  g.L(670, 370, 'intermembrane space', { b: true }); g.A(660, 356, 642, 320, { c: 's-mute', m: 'mute' });
  g.L(300, 206, 'matrix', { b: true, s: 'l' }); g.T(300, 228, 'citric acid cycle', { s: 's', c: 'mute' });
  g.L(660, 34, 'cristae', { b: true }); g.A(650, 44, 584, 150, { c: 's-mute', m: 'mute' });
  g.T(770, 120, 'outer: 투과성 높음', { s: 's', a: 's', c: 'mute' });
  g.T(770, 270, 'inner: H⁺ 불투과', { s: 's', a: 's', c: 'mute' });
  g.T(770, 290, '주름(cristae)으로 표면적↑', { s: 's', a: 's', c: 'mute' });
  g.T(770, 310, '→ proton-motive force 효과↑', { s: 's', a: 's', c: 'mute' });
}, '전자전달계와 ATP synthase는 안쪽 막(inner membrane)에, citric acid cycle은 matrix에 있어요.');

/* 8. 전자전달계 */
def('etc', '전자전달계와 ATP synthase', 1100, 490, (g) => {
  g.T(40, 34, 'intermembrane space (cytoplasm 쪽)', { a: 's', s: 's', b: true, c: 'mute' });
  g.MEM(40, 170, 1020, 96);
  g.T(40, 330, 'matrix', { a: 's', s: 's', b: true, c: 'mute' });
  const box = (x, w, y, h, t, fill = 'f-sheet') => { g.R(x, y, w, h, { r: 16, c: 's-ink ' + fill }); g.T(x + w / 2, y + h / 2 + 14, t, { disp: true, s: 'xl' }); };
  box(110, 130, 136, 196, 'I'); box(280, 92, 206, 132, 'II'); box(470, 130, 136, 196, 'III'); box(720, 130, 136, 196, 'IV');
  g.E(410, 218, 30, 22, { c: 's-ink f-lime' }); g.L(410, 223, 'Q', { b: true, s: 'l', alts: ['ubiquinone', 'coenzyme Q'] });
  g.C(660, 116, 22, { c: 's-ink f-lime' }); g.L(660, 121, 'cyt c', { b: true, alts: ['cytochrome c'] });
  // ATP synthase
  g.R(930, 160, 70, 116, { r: 12, c: 's-ink f-sheet' }); g.R(956, 276, 18, 30, { r: 4, c: 's-ink f-sheet' }); g.E(965, 336, 64, 40, { c: 's-ink f-lsoft' });
  g.T(965, 222, 'V', { disp: true, s: 'xl' });
  g.A(965, 96, 965, 156, { c: 's-red', m: 'red' }); g.T(976, 112, 'H⁺', { s: 's', b: true, c: 'red', a: 's' });
  g.T(965, 334, 'ADP + Pi', { s: 's' }); g.T(965, 352, '→ ATP', { s: 's', b: true });
  // 반응
  g.T(150, 372, 'NADH → NAD⁺', { s: 's', b: true }); g.A(150, 356, 160, 334, { c: 's-pen', m: 'pen' });
  g.T(326, 372, 'succinate → fumarate', { s: 's', b: true }); g.T(326, 390, '(FADH₂)', { s: 's', c: 'mute' }); g.A(326, 356, 326, 340, { c: 's-pen', m: 'pen' });
  g.T(785, 372, '½O₂ + 2H⁺ → H₂O', { s: 's', b: true }); g.A(785, 334, 785, 356, { c: 's-pen', m: 'pen' });
  // 전자
  g.A(240, 222, 380, 220, { c: 's-pen s-dash', m: 'pen' }); g.A(372, 236, 384, 232, { c: 's-pen', m: 'pen' });
  g.A(340, 246, 388, 232, { c: 's-pen s-dash', m: 'pen', bend: -10 });
  g.A(440, 220, 470, 220, { c: 's-pen s-dash', m: 'pen' });
  g.A(600, 160, 640, 122, { c: 's-pen s-dash', m: 'pen' }); g.A(682, 122, 722, 160, { c: 's-pen s-dash', m: 'pen' });
  g.T(560, 470, 'e⁻ 경로 (파란 점선): NADH → I → Q → III → cytochrome c → IV → O₂ · succinate → II → Q', { s: 's', c: 'pen' });
  // 양성자
  hp(g, 150, 130, 4, 'up', { blank: true }); hp(g, 535, 130, 2, 'up', { blank: true }); hp(g, 800, 130, 4, 'up', { blank: true });
  g.T(300, 58, 'H⁺ 개수는 NADH 1개 기준 (슬라이드 Part II 분배)', { s: 's', c: 'red' });
  // 이름
  g.L(175, 418, 'NADH-Q oxidoreductase', { s: 's' }); g.L(326, 436, 'succinate-Q reductase', { s: 's' });
  g.L(535, 418, 'Q-cytochrome c oxidoreductase', { s: 's' }); g.L(785, 436, 'cytochrome c oxidase', { s: 's' }); g.T(965, 418, 'ATP synthase', { s: 's' });
}, 'Complex II는 H⁺를 퍼내지 않아요. FADH₂의 전자는 Complex I을 건너뛰어 H⁺ 6개(III 2 + IV 4)만 만들어요.');

/* 9. Q cycle */
def('qcycle', 'Q cycle: 전반과 후반', 1040, 560, (g) => {
  const panel = (x0, second) => {
    g.T(x0 + 250, 30, second ? '후반: 두 번째 QH₂' : '전반: 첫 QH₂', { s: 'l', b: true });
    g.T(x0 + 20, 70, 'cytoplasm 쪽', { a: 's', s: 's', c: 'mute', b: true });
    g.MEM(x0 + 10, 196, 480, 96);
    g.T(x0 + 20, 420, 'matrix', { a: 's', s: 's', c: 'mute', b: true });
    g.R(x0 + 150, 120, 300, 252, { r: 22, c: 's-ink f-none' }); g.T(x0 + 430, 362, 'Complex III', { a: 'e', s: 's', b: true });
    // Q pool
    g.E(x0 + 70, 222, 36, 20, { c: 's-ink f-lime' }); g.T(x0 + 70, 227, 'QH₂', { b: true });
    g.E(x0 + 70, 268, 36, 20, { c: 's-ink f-sheet' }); g.T(x0 + 70, 273, 'Q pool', { s: 's', b: true });
    g.A(x0 + 108, 222, x0 + 176, 222);
    // 자리
    g.C(x0 + 196, 222, 20, { c: 's-ink f-lsoft' }); g.C(x0 + 196, 268, 20, { c: 's-ink f-lsoft' });
    if (!second) { g.L(x0 + 196, 227, 'Qo', { b: true }); g.L(x0 + 196, 273, 'Qi', { b: true }); }
    else { g.T(x0 + 196, 227, 'Qo', { b: true }); g.T(x0 + 196, 273, 'Qi', { b: true }); }
    // H⁺ 밖으로
    g.A(x0 + 196, 198, x0 + 196, 92, { c: 's-red', m: 'red' }); g.T(x0 + 206, 96, '2H⁺', { a: 's', b: true, c: 'red' });
    // 전자 1
    g.R(x0 + 250, 136, 84, 32, { r: 12, c: 's-ink f-sheet' }); g.R(x0 + 350, 136, 84, 32, { r: 12, c: 's-ink f-sheet' });
    if (!second) { g.L(x0 + 292, 157, 'Rieske', { s: 's', b: true, alts: ['Rieske center', '2Fe-2S'] }); g.L(x0 + 392, 157, 'cyt c1', { s: 's', b: true, alts: ['cytochrome c1'] }); }
    else { g.T(x0 + 292, 157, 'Rieske', { s: 's', b: true }); g.T(x0 + 392, 157, 'cyt c1', { s: 's', b: true }); }
    g.A(x0 + 214, 212, x0 + 250, 160, { c: 's-pen', m: 'pen' }); g.A(x0 + 334, 152, x0 + 350, 152, { c: 's-pen', m: 'pen' });
    g.C(x0 + 452, 76, 24, { c: 's-ink f-lime' }); g.T(x0 + 452, 81, 'cyt c', { s: 's', b: true });
    g.A(x0 + 410, 136, x0 + 436, 98, { c: 's-pen', m: 'pen' });
    if (!second) g.L(x0 + 420, 72, '환원 → IV로', { s: 's', c: 'pen', a: 'e', alts: ['cytochrome c'] }); else g.T(x0 + 420, 72, '두 번째 cyt c', { s: 's', c: 'pen', a: 'e' });
    // 전자 2: heme bL → bH → Qi
    g.R(x0 + 270, 206, 70, 28, { r: 10, c: 's-ink f-pen' }); g.R(x0 + 270, 254, 70, 28, { r: 10, c: 's-ink f-pen' });
    if (!second) { g.L(x0 + 305, 225, 'heme bL', { s: 's', b: true, alts: ['bL'] }); g.L(x0 + 305, 273, 'heme bH', { s: 's', b: true, alts: ['bH'] }); }
    else { g.T(x0 + 305, 225, 'heme bL', { s: 's', b: true }); g.T(x0 + 305, 273, 'heme bH', { s: 's', b: true }); }
    g.A(x0 + 216, 226, x0 + 268, 222, { c: 's-pen s-dash', m: 'pen' }); g.A(x0 + 305, 236, x0 + 305, 252, { c: 's-pen s-dash', m: 'pen' });
    g.A(x0 + 268, 270, x0 + 218, 270, { c: 's-pen s-dash', m: 'pen' });
    // Qi 결과
    if (!second) {
      g.T(x0 + 196, 320, 'Q (Qi)', { s: 's' }); g.A(x0 + 196, 326, x0 + 196, 346, { c: 's-ink' });
      g.L(x0 + 196, 364, 'Q•⁻', { b: true, alts: ['semiquinone radical anion', 'Q-', 'semiquinone'] });
      g.T(x0 + 120, 392, 'semiquinone radical anion', { s: 's', c: 'mute' });
    } else {
      g.A(x0 + 250, 436, x0 + 214, 284, { c: 's-red', m: 'red' }); g.L(x0 + 258, 432, '2H⁺ (matrix)', { a: 's', b: true, c: 'red', alts: ['2 H+', '2H+', '2'] });
      g.T(x0 + 196, 320, 'Q•⁻ + 2H⁺', { s: 's', b: true }); g.A(x0 + 196, 326, x0 + 196, 346, { c: 's-ink' });
      g.L(x0 + 196, 364, 'QH₂', { b: true, alts: ['QH2'] }); g.A(x0 + 176, 360, x0 + 70, 290, { c: 's-ink', bend: 24 }); g.T(x0 + 96, 352, '→ Q pool', { s: 's', c: 'mute' });
    }
    g.A(x0 + 176, 252, x0 + 108, 266, { c: 's-mute s-dash', m: 'mute' }); g.T(x0 + 130, 256, 'Q', { s: 's', c: 'mute' });
  };
  panel(10, false); panel(530, true);
  g.T(520, 518, '2 QH₂ + Q + 2 cyt c(ox) + 2 H⁺(matrix) → 2 Q + QH₂ + 2 cyt c(red) + 4 H⁺(cytoplasm)', { b: true, s: 'm' });
  g.T(520, 542, '결과: QH₂ 1개 산화 · cytochrome c 2개 환원 · H⁺ 4개 방출 (matrix H⁺ 2개 흡수)', { s: 's', c: 'mute' });
}, '전자 하나는 Rieske → cytochrome c1 → cytochrome c로, 다른 하나는 heme bL → bH를 거쳐 Qi의 Q로 가요. Qo는 cytoplasm 쪽, Qi는 matrix 쪽이에요.');

/* 10. Complex IV */
def('complex4', 'Complex IV: 전자 경로와 O₂ 환원', 980, 470, (g) => {
  g.T(30, 40, 'cytoplasm 쪽', { a: 's', s: 's', b: true, c: 'mute' });
  g.MEM(20, 160, 420, 100); g.T(30, 372, 'matrix', { a: 's', s: 's', b: true, c: 'mute' });
  g.R(90, 120, 300, 220, { r: 24, c: 's-ink f-none' }); g.T(360, 330, 'IV', { disp: true, s: 'xl', a: 'e' });
  g.C(150, 70, 26, { c: 's-ink f-lime' }); g.T(150, 75, 'cyt c', { s: 's', b: true });
  const site = (x, y, t, alts) => { g.R(x - 44, y - 16, 88, 28, { r: 12, c: 's-ink f-sheet' }); g.L(x, y + 3, t, { s: 's', b: true, alts }); };
  site(150, 160, 'CuA/CuA', ['CuA']); site(230, 206, 'heme a', []); site(246, 262, 'heme a3', []); site(338, 262, 'CuB', []);
  g.A(150, 98, 150, 142, { c: 's-pen', m: 'pen' }); g.A(176, 168, 206, 190, { c: 's-pen', m: 'pen' }); g.A(240, 222, 248, 244, { c: 's-pen', m: 'pen' });
  g.R(196, 240, 194, 46, { r: 16, c: 's-ok f-none s-dash' }); g.L(334, 306, 'active center', { s: 's', c: 'ok', b: true });
  g.T(240, 382, 'O₂ + 4H⁺ → 2H₂O', { b: true }); g.A(260, 288, 252, 362, { c: 's-pen', m: 'pen' });
  hp(g, 400, 340, '', 'up', { len: 290, none: true }); g.L(408, 46, '4H⁺ 펌핑', { a: 's', b: true, c: 'red', alts: ['4', '4H+'] });
  g.T(230, 420, '4 cyt c(red) + 8 H⁺(matrix) + O₂ → 4 cyt c(ox) + 2 H₂O + 4 H⁺', { s: 's', b: true });
  g.T(230, 440, 'matrix H⁺ 8개: 4개는 물, 4개는 펌핑 · ΔG = −231.8 kJ/mol', { s: 's', c: 'mute' });
  // 메커니즘
  const cx = 720, cy = 236, R = 150;
  g.T(cx, 40, '메커니즘 4단계', { s: 'l', b: true });
  const st = [
    [-90, '① 환원', 'cyt c 2개 → Fe²⁺ · Cu⁺'],
    [0, '② O₂ 결합', 'Fe–O–O–Cu'],
    [90, '③ O–O 절단', 'cyt c 2개 + 2H⁺\n→ Fe–OH · Cu–OH'],
    [180, '④ 물 방출', '2H⁺ → 2H₂O\n→ 산화형으로'],
  ];
  [[-56, -17], [17, 56], [124, 163], [197, 236]].forEach(([a, b]) => g.ARC(cx, cy, R - 10, a, b, { c: 's-ink', m: 'ink' }));
  st.forEach(([a, t, s], i) => {
    const [x, y] = g.pt(cx, cy, a, R - 10);
    g.R(x - 74, y - 34, 148, 68, { r: 14, c: 's-ink f-sheet' });
    g.T(x, y - 12, t, { s: 's', b: true });
    if (i === 1) g.L(x, y + 14, 'peroxide 다리', { s: 's', c: 'pen', alts: ['peroxide'] }); else g.T(x, y + 14, s, { s: 's', c: 'pen' });
  });
  g.T(cx, cy + 4, 'heme a3–CuB', { s: 's', b: true });
}, 'cytochrome c → CuA/CuA → heme a → heme a3 → CuB → O₂. heme a3와 CuB가 붙어서 O₂를 환원하는 active center를 이뤄요.');

/* 11. Racker–Stoeckenius vesicle */
def('vesicle', 'Chemiosmotic hypothesis 입증: Racker & Stoeckenius', 940, 480, (g) => {
  const cx = 300, cy = 240;
  g.C(cx, cy, 172, { c: 's-ink f-lsoft' }); g.C(cx, cy, 148, { c: 's-ink f-sheet' });
  g.L(cx, 40, 'synthetic vesicle', { b: true });
  ['H⁺', 'H⁺', 'H⁺', 'H⁺', 'H⁺', 'H⁺'].forEach((h, i) => g.T(cx - 70 + (i % 3) * 70, cy - 30 + Math.floor(i / 3) * 70, h, { b: true, c: 'red', s: 'l' }));
  // bacteriorhodopsin (왼쪽)
  g.R(cx - 190, cy - 30, 60, 60, { r: 14, c: 's-ink f-lime' });
  g.L(110, 352, 'bacteriorhodopsin', { b: true }); g.T(110, 372, '(halobacteria)', { s: 's', c: 'mute' });
  g.P('M40 140 l22 26 h-14 l22 30', { c: 's-ink' }); g.T(46, 124, '빛', { b: true });
  g.A(cx - 210, cy, cx - 120, cy, { c: 's-red', m: 'red' }); g.T(cx - 214, cy - 12, 'H⁺', { b: true, c: 'red', a: 'e' });
  g.T(140, 300, '안으로 펌핑', { s: 's', c: 'red', b: true, h: true });
  // ATP synthase (오른쪽, 머리가 바깥)
  g.R(cx + 136, cy - 26, 50, 52, { r: 10, c: 's-ink f-sheet' }); g.R(cx + 186, cy - 8, 26, 16, { r: 3, c: 's-ink f-sheet' }); g.E(cx + 252, cy, 42, 52, { c: 's-ink f-lsoft' });
  g.A(cx + 92, cy, cx + 214, cy, { c: 's-red', m: 'red' }); g.T(cx + 150, cy + 50, 'H⁺가 빠져나오며', { s: 's', c: 'red', b: true, h: true });
  g.T(cx + 252, cy - 12, 'ADP + Pi', { s: 's' }); g.L(cx + 252, cy + 10, 'ATP', { b: true }); g.T(cx + 252, cy + 28, '(바깥에서)', { s: 's', c: 'mute' });
  g.L(cx + 304, cy - 66, 'ATP synthase', { b: true, a: 's' }); g.T(cx + 304, cy - 46, '(소 심장 mitochondria)', { s: 's', c: 'mute', a: 's' });
  // 결론
  g.R(630, 316, 290, 150, { r: 16, c: 's-ink f-paper' });
  g.T(775, 344, '결론', { b: true }); g.T(775, 368, '전자전달계 없이 proton gradient만으로', { s: 's' });
  g.T(775, 388, 'ATP가 생긴다 → 둘은 proton-motive force로만', { s: 's' }); g.T(775, 408, '이어진 별개 시스템', { s: 's', b: true });
  g.T(775, 434, '대조군: 빛 OFF, pump 빼기,', { s: 's', c: 'mute' }); g.T(775, 452, 'ATP synthase 빼기, uncoupler', { s: 's', c: 'mute' });
  g.T(760, 64, 'mitochondria와 방향이 반대', { s: 's', b: true, c: 'red' }); g.T(760, 84, '(H⁺는 안으로, ATP는 바깥에서)', { s: 's', c: 'red' });
}, '빛을 받은 bacteriorhodopsin이 H⁺를 vesicle 안으로 퍼 넣고, 그 H⁺가 ATP synthase로 빠져나가며 바깥에서 ATP를 만들어요.');

/* 12. ATP synthase 구조 */
def('atpsynthase', 'ATP synthase 구조와 H⁺가 지나는 길', 940, 600, (g) => {
  g.T(30, 40, 'cytoplasm 쪽 (intermembrane space)', { a: 's', s: 's', b: true, c: 'mute' });
  g.MEM(20, 120, 640, 110); g.T(30, 584, 'matrix', { a: 's', s: 's', b: true, c: 'mute' });
  // c ring
  for (let i = 0; i < 8; i++) g.R(170 + i * 30, 128, 24, 94, { r: 10, c: 's-ink f-lime' });
  g.L(290, 108, 'c ring', { b: true, alts: ['c subunit'] }); g.T(290, 88, 'c subunit 10–14개', { s: 's', c: 'mute' });
  g.ARC(128, 176, 15, -40, 250, { c: 's-pen', m: 'pen' }); g.T(128, 214, '회전', { s: 's', c: 'pen', b: true });
  // a subunit
  g.R(420, 116, 66, 120, { r: 14, c: 's-ink f-sheet' }); g.L(453, 182, 'a', { b: true, s: 'l', alts: ['a subunit'] });
  g.A(450, 58, 424, 150, { c: 's-red', m: 'red', bend: 10 }); g.T(460, 60, 'H⁺', { b: true, c: 'red', a: 's' });
  g.A(412, 196, 438, 266, { c: 's-red', m: 'red', bend: -14 }); g.T(446, 290, 'H⁺ → matrix', { s: 's', b: true, c: 'red', a: 's' });
  g.T(496, 150, 'half-channel (cytoplasm 쪽)', { s: 's', a: 's', c: 'red' }); g.T(496, 212, 'half-channel (matrix 쪽)', { s: 's', a: 's', c: 'red' });
  // central stalk
  g.R(278, 232, 22, 190, { r: 6, c: 's-ink f-pen' }); g.L(318, 330, 'γ', { b: true, s: 'xl', a: 's', alts: ['gamma'] });
  g.E(289, 246, 40, 12, { c: 's-ink f-pen' }); g.L(236, 266, 'ε', { b: true, s: 'l', a: 'e', alts: ['epsilon'] });
  // F1
  ['α', 'β', 'α', 'β', 'α'].forEach((t, i) => g.E(170 + i * 60, 440, 34, 74, { c: 's-ink ' + (t === 'β' ? 'f-lsoft' : 'f-sheet') }));
  g.T(170, 446, 'α', { b: true, s: 'xl' }); g.L(230, 446, 'β', { b: true, s: 'xl', alts: ['beta'] }); g.T(290, 446, 'α', { b: true, s: 'xl' }); g.T(350, 446, 'β', { b: true, s: 'xl' }); g.T(410, 446, 'α', { b: true, s: 'xl' });
  g.T(290, 536, 'α3β3 (촉매는 β만)', { s: 's', c: 'mute' });
  // 바깥 기둥
  g.R(520, 236, 18, 296, { r: 6, c: 's-ink f-sheet' }); g.L(548, 400, 'b2', { b: true, a: 's', alts: ['b'] });
  g.E(472, 540, 50, 18, { c: 's-ink f-sheet' }); g.L(472, 545, 'δ', { b: true, alts: ['delta'] });
  // F0 · F1 묶음
  g.P('M64 120 H26 V230 H64', { c: 's-mute' }); g.L(36, 178, 'F0', { b: true, s: 'l', a: 's' });
  g.P('M110 366 H26 V514 H110', { c: 's-mute' }); g.L(36, 438, 'F1', { b: true, s: 'l', a: 's' }); g.T(36, 460, 'matrix · 촉매', { s: 's', a: 's', c: 'mute' });
  g.T(36, 202, 'H⁺ 통로', { s: 's', c: 'mute', a: 's' });
  g.R(640, 300, 280, 180, { r: 16, c: 's-ink f-paper' });
  g.L(780, 330, 'rotor', { b: true }); g.T(780, 352, 'c ring + γ + ε (돈다)', { s: 's' });
  g.L(780, 396, 'stator', { b: true }); g.T(780, 418, 'α3β3 · δ · a · b2 (고정)', { s: 's' });
  g.T(780, 456, 'H⁺ 약 3개 → ATP 1개', { s: 's', b: true, c: 'red' });
}, 'H⁺는 a subunit의 이어지지 않은 반쪽 통로 두 개를 지나며 c ring을 돌려요. 함께 도는 γ가 β 셋의 모양을 차례로 바꿔요.');

/* 13. Binding change */
def('lto', 'Binding-change mechanism: L, T, O', 900, 440, (g) => {
  const cx = 250, cy = 230, R = 128;
  const sites = [[-90, 'L', 'loose', 'ADP + Pi 결합'], [30, 'T', 'tight', 'ATP 합성'], [150, 'O', 'open', 'ATP 방출']];
  g.C(cx, cy, R + 60, { c: 's-mute f-none s-dash', dd: false });
  sites.forEach(([a, k, en, s]) => {
    const [x, y] = g.pt(cx, cy, a, R);
    g.E(x, y, 72, 54, { c: 's-ink ' + (k === 'T' ? 'f-lime' : 'f-sheet') });
    g.L(x, y - 6, k, { disp: true, s: 'xl', alts: [en] });
    g.T(x, y + 16, en, { s: 's', c: 'mute' });
    g.T(x, y + 34, s, { s: 's', b: true, c: 'pen' });
  });
  // γ의 튀어나온 쪽은 T를 향한다(슬라이드 p.5 그림)
  { const [ax, ay] = g.pt(cx, cy, 30, 58), [bx, by] = g.pt(cx, cy, -3, 24), [ex, ey] = g.pt(cx, cy, 63, 24); g.P(`M${bx.toFixed(1)} ${by.toFixed(1)} L${ax.toFixed(1)} ${ay.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)} Z`, { c: 's-ink f-pen' }); }
  g.C(cx, cy, 28, { c: 's-ink f-pen' }); g.T(cx, cy + 7, 'γ', { b: true, s: 'xl' });
  g.ARC(cx, cy, R + 46, -20, -160, { c: 's-pen', m: 'pen' }); g.L(cx, cy - R - 64, 'γ 120° 반시계', { s: 's', c: 'pen', b: true, alts: ['120'] });
  const tx = 520;
  g.T(tx, 70, 'γ가 120°씩 돌 때마다 세 자리가 함께 바뀐다', { a: 's', s: 's', c: 'mute' });
  g.T(tx, 110, 'L → T', { a: 's', b: true, s: 'l' }); g.T(tx + 74, 110, 'ADP + Pi를 꽉 잡고 ATP로', { a: 's' });
  g.T(tx, 150, 'T → O', { a: 's', b: true, s: 'l' }); g.T(tx + 74, 150, 'ATP를 놓아 줌 (release)', { a: 's' });
  g.T(tx, 190, 'O → L', { a: 's', b: true, s: 'l' }); g.T(tx + 74, 190, '새 ADP + Pi가 들어옴', { a: 's' });
  g.R(tx - 10, 230, 350, 70, { r: 16, c: 's-ink f-lsoft' });
  g.T(tx + 165, 260, '한 바퀴 360° =', { b: true }); g.L(tx + 165, 284, 'ATP 3개', { b: true, s: 'l', alts: ['3'] });
  g.T(tx, 340, 'proton flow는 합성과 release를 둘 다 한다', { a: 's', s: 's', b: true, c: 'red' });
  g.T(tx, 362, '(H₂¹⁸O 실험: H⁺ 흐름 없이도 ATP는 생기지만 떠나지 않음)', { a: 's', s: 's', c: 'mute' });
  g.T(tx, 400, 'matrix 쪽에서 볼 때 γ는 반시계 방향', { a: 's', s: 's', c: 'mute' });
}, 'T 자리에서 ATP가 만들어지고, γ가 돌아 T가 O로 바뀌는 순간 ATP가 풀려나요.');

/* 14. Glycerol 3-phosphate shuttle */
def('g3pshuttle', 'Glycerol 3-phosphate shuttle', 940, 430, (g) => {
  g.T(30, 36, 'cytoplasm', { a: 's', s: 's', b: true, c: 'mute' });
  g.MEM(20, 236, 900, 70); g.T(30, 336, 'inner mitochondrial membrane', { a: 's', s: 's', c: 'mute' }); g.T(30, 410, 'matrix', { a: 's', s: 's', b: true, c: 'mute' });
  g.L(190, 110, 'dihydroxyacetone phosphate', { b: true });
  g.L(600, 110, 'glycerol 3-phosphate', { b: true });
  g.A(320, 100, 500, 100, { bend: -20 }); g.T(410, 62, 'NADH + H⁺ → NAD⁺', { s: 's', b: true, c: 'pen' }); g.T(410, 136, 'glycerol 3-phosphate dehydrogenase (세포질)', { s: 's', c: 'mute' });
  g.R(250, 206, 360, 58, { r: 16, c: 's-ink f-sheet' });
  g.T(430, 228, 'mitochondrial glycerol 3-phosphate dehydrogenase', { s: 's', c: 'mute' }); g.L(430, 252, 'E-FAD → E-FADH₂', { s: 's', b: true, alts: ['FAD', 'E-FAD'] });
  g.A(610, 124, 560, 204, { bend: -16 }); g.A(300, 204, 190, 124, { bend: -16 });
  g.E(690, 272, 34, 20, { c: 's-ink f-lime' }); g.L(690, 277, 'Q', { b: true, alts: ['ubiquinone'] });
  g.A(610, 254, 654, 266, { c: 's-pen', m: 'pen' });
  g.A(726, 272, 800, 272, { c: 's-pen', m: 'pen' }); g.T(840, 268, 'QH₂', { b: true }); g.T(840, 290, '→ Complex III', { s: 's' });
  g.R(600, 336, 320, 76, { r: 14, c: 's-ink f-paper' });
  g.T(760, 364, '전자만 들어가고 Complex I을 건너뜀', { s: 's', b: true });
  g.L(760, 392, '세포질 NADH 1개 → 1.5 ATP', { s: 's', c: 'red', b: true, alts: ['1.5'] });
}, '물질은 들어가지 않고 전자만 FAD로 넘어가요. 심장과 간은 malate–aspartate shuttle을 써서 2.5 ATP를 얻어요.');

/* 15. Respiratory control */
def('respcontrol', 'Respiratory control: ADP가 호흡을 켠다', 820, 430, (g) => {
  const ox = 90, oy = 360;
  g.A(ox, oy, 760, oy, { c: 's-ink' }); g.A(ox, oy, ox, 40, { c: 's-ink' });
  g.T(760, 388, '시간', { a: 'e', b: true }); g.L(ox + 12, 52, 'O₂ 소비량', { a: 's', b: true, alts: ['O2 소비량', '산소 소비량'] });
  g.P(`M${ox + 10} 330 L300 302 L470 112 L740 92`, { c: 's-ink', dd: false }).add(`<path d="M${ox + 10} 330 L300 302 L470 112 L740 92" style="fill:none;stroke:var(--ink);stroke-width:4;stroke-linecap:round;stroke-linejoin:round" />`);
  g.C(300, 302, 9, { c: 's-ink f-lime', dd: false }); g.A(300, 250, 300, 290, { c: 's-ink' }); g.L(300, 238, 'ADP 첨가', { b: true, alts: ['ADP'] });
  g.C(470, 112, 9, { c: 's-ink f-sheet', dd: false }); g.T(486, 140, 'ADP 소진 (모두 ATP로)', { a: 's', b: true });
  g.T(190, 300, '느림', { s: 's', c: 'mute' }); g.L(370, 190, '빠름', { s: 'm', b: true, c: 'red', alts: ['증가', '가파름'] }); g.T(620, 86, '다시 느려짐', { s: 's', c: 'mute' });
  g.R(510, 190, 290, 150, { r: 16, c: 's-ink f-paper' });
  g.T(655, 216, 'ADP↑ → ATP synthase로 H⁺ 유입', { s: 's' }); g.T(655, 238, '→ gradient 소모 → 전자전달계 가속', { s: 's' });
  g.T(655, 260, '→ O₂ 소비↑ · NAD⁺ · FAD 공급', { s: 's' }); g.T(655, 282, '→ citric acid cycle 가속', { s: 's' });
  g.T(655, 314, '속도는 ATP 수요(ADP)가 결정', { s: 's', b: true, c: 'red' });
}, 'ADP가 다 떨어지면 멈추는 것이 아니라 다시 느려져요. 전자 전달과 ATP 합성이 단단히 짝지어져 있다는 증거예요.');

/* 16. Chloroplast */
def('chloroplast', 'Chloroplast 구조와 mitochondria 비교', 1000, 470, (g) => {
  g.E(330, 230, 300, 176, { c: 's-ink f-sheet' }); g.E(330, 230, 280, 156, { c: 's-ink f-lsoft' });
  const stack = (x, y, n) => { for (let i = 0; i < n; i++) g.R(x - 34, y - n * 9 + i * 18, 68, 14, { r: 7, c: 's-ink f-ok' }); };
  stack(190, 230, 6); stack(330, 180, 5); stack(470, 250, 6); stack(330, 320, 3);
  g.P('M224 222 C260 200 280 190 296 186 M364 190 C400 200 420 230 436 246 M224 240 C260 270 280 300 296 318 M364 320 C400 300 420 280 436 262', { c: 's-ink' });
  g.S(1, () => { g.L(330, 34, 'outer membrane', { b: true }); g.A(330, 44, 330, 54, { c: 's-mute', m: 'mute' }); g.N(1, 240, 30); }, { hl: [220, 12, 220, 52] });
  g.S(2, () => { g.L(120, 420, 'inner membrane', { b: true }); g.A(130, 406, 150, 350, { c: 's-mute', m: 'mute' }); g.L(560, 430, 'intermembrane space', { b: true }); g.A(552, 416, 538, 390, { c: 's-mute', m: 'mute' }); g.N(2, 40, 420); }, { hl: [26, 340, 640, 110] });
  g.S(3, () => { g.L(250, 108, 'stroma', { b: true, s: 'l' }); g.T(250, 128, 'Calvin cycle 효소 (NADPH와 ATP로 CO₂를 당으로)', { s: 's', c: 'mute' }); g.N(3, 120, 104); }, { hl: [100, 86, 300, 52] });
  g.S(4, () => {
    g.L(560, 120, 'granum', { b: true, alts: ['grana'] }); g.A(532, 130, 500, 196, { c: 's-mute', m: 'mute' });
    g.L(80, 160, 'thylakoid membrane', { b: true, a: 's', alts: ['thylakoid'] }); g.A(150, 170, 160, 196, { c: 's-mute', m: 'mute' }); g.N(4, 54, 136);
  }, { hl: [40, 100, 560, 170] });
  g.S(5, () => { g.L(330, 382, 'thylakoid space (lumen)', { b: true, alts: ['thylakoid space', 'lumen', 'thylakoid lumen'] }); g.A(330, 368, 330, 336, { c: 's-mute', m: 'mute' }); g.N(5, 210, 380); }, { hl: [200, 330, 260, 70] });
  // 비교
  const x0 = 690;
  g.S(6, () => {
    g.T(x0 + 150, 40, 'H⁺ 펌핑 방향', { b: true, s: 'l' });
    const row = (y, a, m, b, t) => {
      g.T(x0, y - 56, t, { a: 's', b: true });
      g.T(x0 + 30, y + 5, a, { s: 's', a: 'm' }); g.MEM(x0 + 86, y - 22, 120, 44); g.T(x0 + 146, y + 46, m, { s: 's', c: 'mute' });
      g.T(x0 + 262, y + 5, b, { s: 's', a: 'm' });
      g.A(x0 + 76, y, x0 + 220, y, { c: 's-red', m: 'red' }); g.T(x0 + 146, y - 28, 'H⁺', { s: 's', b: true, c: 'red' });
    };
    row(130, 'matrix', 'inner membrane', 'intermembrane\nspace', 'mitochondria: 밖으로');
    row(290, 'stroma', 'thylakoid membrane', 'thylakoid\nspace', 'chloroplast: lumen 안으로');
    g.T(x0 + 150, 400, '막 2개 vs 3개, 에너지원 NADH와 FADH₂ vs 빛', { s: 's', b: true });
    g.T(x0 + 150, 422, 'thylakoid membrane ≈ inner membrane, stroma ≈ matrix', { s: 's', c: 'mute' }); g.N(6, x0 - 16, 40);
  }, { hl: [x0 - 30, 16, 330, 420] });
}, '막 셋(outer, inner, thylakoid)과 공간 셋(intermembrane space, stroma, thylakoid space). 빛을 다루는 장치는 모두 thylakoid membrane에 있어요.', {
  src: '슬라이드 6 p.3',
  steps: [
    ['Outer membrane', '바깥 막 [[outer membrane]]은 작은 분자와 이온이 잘 통과해요(투과성 높음).'],
    ['Inner membrane과 intermembrane space', '안쪽 막 [[inner membrane]]은 대부분의 분자를 통과시키지 않아요. 두 막 사이가 [[intermembrane space]]예요.'],
    ['Stroma', '안쪽을 채운 [[stroma]]에는 수용성 효소가 있어 NADPH와 ATP로 CO₂를 당으로 바꿔요(Calvin cycle).'],
    ['Thylakoid membrane과 granum', '세 번째 막 [[thylakoid membrane]]이 동전처럼 쌓인 것이 [[granum]](복수 grana)이에요. light-harvesting protein, reaction center, 전자전달계, ATP synthase가 모두 여기에 있어요.'],
    ['Thylakoid space (lumen)', 'thylakoid 안쪽 공간이 [[thylakoid space]](lumen)예요. 빛 반응 동안 H⁺가 여기에 쌓여요.'],
    ['Mitochondria와 비교', 'mitochondria는 H⁺를 matrix에서 intermembrane space(밖)로 보내요. chloroplast는 stroma에서 lumen(안)으로 보내요. thylakoid membrane은 inner membrane에, stroma는 matrix에 해당해요.'],
  ],
});

/* 17. 세균 reaction center */
def('bactrc', '세균 reaction center와 cyclic electron flow', 980, 480, (g) => {
  g.T(30, 36, '막 바깥쪽', { a: 's', s: 's', b: true, c: 'mute' });
  g.MEM(20, 170, 940, 110); g.T(30, 440, 'cytoplasm', { a: 's', s: 's', b: true, c: 'mute' });
  g.R(110, 96, 250, 260, { r: 24, c: 's-ink f-none' }); g.T(116, 380, 'reaction center (L, M, H, C)', { a: 's', s: 's', b: true });
  g.R(150, 66, 170, 44, { r: 14, c: 's-ink f-red' }); g.L(235, 94, 'C (cytochrome)', { s: 's', b: true, alts: ['C', 'cytochrome subunit'] });
  g.R(130, 300, 210, 40, { r: 12, c: 's-ink f-sheet' }); g.L(235, 325, 'H subunit', { s: 's', b: true, alts: ['H'] });
  const site = (x, y, t, alts, f = 'f-sheet') => { g.C(x, y, 24, { c: 's-ink ' + f }); g.L(x, y + 5, t, { s: 's', b: true, alts }); };
  site(190, 190, 'P960', ['special pair'], 'f-lime'); site(220, 244, 'BPh', ['bacteriopheophytin']); site(272, 268, 'QA', []); site(324, 252, 'QB', []);
  g.E(520, 226, 44, 24, { c: 's-ink f-lime' }); g.T(520, 231, 'Q pool', { s: 's', b: true });
  g.R(620, 140, 160, 170, { r: 20, c: 's-ink f-sheet' }); g.L(700, 226, 'cytochrome bc1', { b: true, alts: ['bc1'] });
  g.C(560, 70, 26, { c: 's-ink f-lime' }); g.L(560, 75, 'cyt c2', { s: 's', b: true, alts: ['cytochrome c2'] });
  /* 자리: P960의 전자는 P960 가장자리, C(cytochrome)의 전자 둘은 C 양 끝, QB에 오는 전자 둘은 QB 위 */
  const PE = [208, 172], CE = [[168, 88], [302, 88]], QBE = [[307, 235], [341, 235]];
  const OUT = [668, 688, 708, 728].map((x) => [x, 58]);
  /* 배우: P960의 전자, C의 전자 둘(P960⁺를 채우러 내려가고, 끝에 cytochrome c₂에서 되찾음), cytoplasm의 H⁺(QB에 2개, Q cycle에 2개),
     QB에서 생길 QH₂, QH₂가 cytochrome bc1에서 내놓을 H⁺ 2개와 전자 2개 */
  const e1 = g.ACT('e', ...PE, { early: true });
  const ec = CE.map((p) => g.ACT('e', ...p, { early: true }));
  const hc = [g.ACT('h', 324, 436), g.ACT('h', 346, 442)];
  const hq = [g.ACT('h', 700, 436), g.ACT('h', 722, 442)];
  const q = g.ACT('qh2', 324, 252, { hide: true });
  const hb = [0, 1].map(() => g.ACT('h', 640, 226, { hide: true }));
  const eb = [0, 1].map(() => g.ACT('e', 640, 226, { hide: true }));
  g.S(1, () => {
    g.P('M56 116 l20 24 h-12 l20 30', { c: 's-ink', m: 'ink' }); g.T(50, 104, '빛', { b: true });
    g.A(198, 212, 210, 222, { c: 's-pen', m: 'pen' }); g.A(240, 254, 250, 262, { c: 's-pen', m: 'pen' }); g.A(296, 262, 302, 258, { c: 's-pen', m: 'pen' });
    g.A(176, 112, 186, 162, { c: 's-pen', m: 'pen' });
    g.T(560, 360, 'photon 2개 → QH₂ 1개', { s: 's', b: true }); g.T(560, 380, 'P960 → BPh → QA → QB', { s: 's', c: 'pen' }); g.N(1, 80, 210);
    /* 움직임: 빛 하나 → P960의 전자가 BPh → QA → QB로, 비는 P960⁺는 C의 전자가 채운다. 한 번 더 */
    g.GO('ph', [[40, 100], [168, 184]], { at: 0, d: 0.5, n: 2, gap: 2.3, hold: 0 });
    e1.go([[220, 244], [272, 268], QBE[0]], { at: 0.5, d: 0.35, hop: 0.15 });
    g.POP({ t: '+', c: 'red', r: 9 }, 168, 166, { at: 0.7, hold: 0.6 });
    ec[0].go([[176, 130], PE], { at: 1.2, d: 0.7, curve: true });
    ec[0].go([[220, 244], [272, 268], QBE[1]], { at: 2.8, d: 0.35, hop: 0.15 });
    g.POP({ t: '+', c: 'red', r: 9 }, 168, 166, { at: 3.0, hold: 0.6 });
    ec[1].go([[250, 120], [222, 140], PE], { at: 3.5, d: 0.9, curve: true });
  }, { hl: [40, 60, 330, 250] });
  g.S(2, () => {
    g.A(330, 420, 326, 278, { c: 's-red', m: 'red' }); g.T(340, 410, '2H⁺', { a: 's', b: true, c: 'red' }); g.A(346, 240, 470, 226, { c: 's-ink' }); g.L(404, 214, 'QH₂', { b: true, alts: ['QH2'] }); g.N(2, 400, 280);
    /* 움직임: cytoplasm의 H⁺ 2개를 받아 QH₂ → Q pool로 */
    hc.forEach((h, i) => h.go([[328 + 8 * i, 280]], { at: 0.25 * i, d: 0.8, out: true }));
    e1.hide({ at: 1.0 }); ec[0].hide({ at: 1.0 });
    q.show({ at: 1.05 }); q.go([[400, 236], [478, 226]], { at: 1.3, d: 1.0, curve: true });
  }, { hl: [300, 196, 230, 240] });
  g.S(3, () => {
    g.A(564, 226, 620, 226, { c: 's-ink' }); hp(g, 760, 136, '', 'up', { len: 62, none: true }); g.T(746, 40, 'H⁺ 4개를 바깥으로 → proton gradient', { a: 's', b: true, c: 'red' });
    g.A(711, 420, 711, 316, { c: 's-red', m: 'red' }); g.T(698, 410, '2H⁺ (Q cycle)', { a: 'e', b: true, c: 'red' }); g.N(3, 800, 160);
    /* 움직임: QH₂가 cytochrome bc1로 → Q가 되며 H⁺ 2개는 바깥으로, 전자 2개는 bc1 위쪽으로. Q cycle로 cytoplasm의 H⁺ 2개가 더 바깥으로 */
    q.go([[640, 226]], { at: 0, d: 0.8 });
    hb.forEach((h, i) => { h.show({ at: 0.9 }); h.go([[650 + 18 * i, 150], OUT[i]], { at: 1.0 + 0.2 * i, d: 0.8, curve: true }); });
    eb.forEach((e, i) => { e.show({ at: 0.9 }); e.go([[632 + 22 * i, 156]], { at: 1.1 + 0.2 * i, d: 0.5 }); });
    q.as('q', { at: 1.0 });
    q.go([[482, 226]], { at: 1.8, d: 0.9 });
    hq.forEach((h, i) => h.go([[704 + 14 * i, 300], [704 + 14 * i, 150], OUT[2 + i]], { at: 1.9 + 0.25 * i, d: 1.4, curve: true }));
  }, { hl: [560, 30, 330, 420] });
  g.S(4, () => {
    g.A(640, 140, 586, 82, { c: 's-pen', m: 'pen' }); g.A(534, 70, 324, 84, { c: 's-pen', m: 'pen' });
    g.T(440, 52, 'e⁻ 2개가 C로 돌아온다 (cyclic)', { s: 's', c: 'pen', b: true }); g.N(4, 440, 132);
    /* 움직임: 전자 2개가 차례로 bc1 → cytochrome c₂ → C로. C는 P960⁺를 채우느라 내준 전자를 되찾는다 */
    eb.forEach((e, i) => e.go([[586, 82], [560, 70], [470, 64], CE[1 - i]], { at: 0.1 + 1.3 * i, d: 1.6, curve: true }));
  }, { hl: [150, 30, 520, 150] });
  g.S(5, () => {
    g.R(800, 330, 160, 110, { r: 16, c: 's-ink f-paper' });
    g.T(880, 358, '결과', { b: true }); g.L(880, 384, 'ATP만', { b: true, s: 'l', alts: ['ATP'] }); g.T(880, 410, 'NADPH, O₂ 없음', { s: 's', c: 'mute' }); g.N(5, 800, 330);
    /* 한 바퀴: P960 → BPh → QA → QB → Q pool → bc1 → c₂ → C → P960. 물을 쓰지 않는다 */
    g.P('M190 214 Q204 252 222 268 Q248 292 272 292 Q302 290 324 276 Q420 240 520 250 Q592 256 626 232 Q648 196 642 146 Q638 98 588 88 L532 88 Q420 96 332 106 Q214 112 194 164', { c: 's-pen s-dash', m: 'pen' });
  }, { hl: [790, 320, 180, 130] });
}, '세균의 전자는 cytochrome bc1과 cytochrome c2를 거쳐 다시 reaction center로 돌아와요. 물을 쪼개지 않으니 O₂도 NADPH도 생기지 않아요.', {
  src: '슬라이드 6 p.6 · Figure 19.11',
  steps: [
    ['P960 → BPh → QA → QB', '빛을 받은 [[P960]]의 전자가 bacteriopheophytin → QA → QB로 가요(앞 그림의 7단계). 비는 P960⁺는 reaction center의 cytochrome subunit(C)이 채워요. photon 2개로 전자 2개가 QB에 가요.'],
    ['QH₂ → Q pool', 'QB가 cytoplasm의 H⁺ 2개를 받아 QH₂가 되고, 막 속 [[Q pool]]로 들어가요.'],
    ['Cytochrome bc₁: H⁺ 4개를 바깥으로', '[[cytochrome bc1]]이 QH₂를 Q로 산화하면서 QH₂의 H⁺ 2개를 바깥으로 내놓아요. Q cycle로 cytoplasm의 H⁺ 2개를 더 퍼 내서 모두 4개예요. 그래서 proton gradient가 생겨요. cytochrome bc1은 Complex III와 같은 것이에요.'],
    ['Cytochrome c₂ → C (cyclic)', 'QH₂의 전자 2개는 [[cytochrome c2]]를 지나 하나씩 C로 돌아가요. C가 P960⁺를 채우느라 내준 전자 2개를 되찾는 거예요. 전자가 한 바퀴 도는 **cyclic** 흐름이에요.'],
    ['결과: ATP만', 'gradient로 ATP만 만들어요. 물을 쓰지 않으니 O₂가 없고, 전자가 돌아오니 NADPH도 없어요. 식물(물 → NADP⁺, 비순환)과 다른 점이에요.'],
  ],
});

/* 19. Mn center S-state */
def('mn', 'Mn center의 S-state cycle', 960, 600, (g) => {
  const cx = 300, cy = 310, R = 200;
  const S = [[-90, 'S0', 'Mn²⁺–OH₂'], [-18, 'S1', 'Mn³⁺–OH'], [54, 'S2', 'cube Mn³⁺ → Mn⁴⁺'], [126, 'S3', 'Mn⁴⁺=O'], [198, 'S4', 'Mn⁵⁺=O']];
  const trans = [['e⁻ + H⁺', true], ['e⁻', false], ['e⁻ + H⁺', true], ['e⁻', false]];
  S.forEach(([a, k, ox], i) => {
    const [x, y] = g.pt(cx, cy, a, R);
    g.C(x, y, 30, { c: 's-ink ' + (i === 4 ? 'f-lime' : 'f-sheet') });
    if (i === 4) g.L(x, y + 6, k, { b: true, s: 'l' }); else g.T(x, y + 6, k, { b: true, s: 'l' });
    const [lx, ly] = g.pt(cx, cy, a, R - 62);
    g.T(lx, ly + 4, ox, { s: 's', c: 'pen' });
  });
  /* 움직임: 원 위를 따라가는 지금 상태(점), 원 바깥으로 나가는 e⁻와 H⁺ */
  const arcPts = (a0, a1) => { const out = []; for (let j = 0; j <= 10; j++) out.push(g.pt(cx, cy, a0 + ((a1 - a0) * j) / 10, R)); return out; };
  const mark = g.ACT({ t: '', ring: true, r: 35, cls: 'mring' }, ...g.pt(cx, cy, -90, R));
  /* 나가는 H⁺ 4개: S0 → S1, S2 → S3, S4 → S0(둘). 원 둘레에서 나타나 바깥(lumen 쪽)에 남는다 */
  const hOut = [-48, 96, 220, 230].map((a) => g.ACT('h', ...g.pt(cx, cy, a, R + 6), { hide: true }));
  const o2 = g.ACT('o2', ...g.pt(cx, cy, 251, R + 6), { hide: true });
  /* 6단계: H⁺ 넷과 O₂가 가운데 ‘H⁺는 lumen으로’ 아래에 모인다 */
  const pool = (i) => [cx - 30 + 20 * i, cy + 44];
  const w = [0, 1].map((i) => g.ACT('w', ...g.pt(cx, cy, 262 + 8 * i, R + 74)));
  const flash = (a, at) => g.GO('ph', [g.pt(cx, cy, a, R - 110), g.pt(cx, cy, a, R - 40)], { at, d: 0.45, hold: 0 });
  trans.forEach(([t, hasH], i) => {
    const a = (S[i][0] + S[i + 1][0]) / 2;
    g.S(i + 1, () => {
      flash(S[i][0], 0);
      mark.go(arcPts(S[i][0], S[i + 1][0]).slice(1), { at: 0.5, d: 1.0 });
      g.GO('e', [g.pt(cx, cy, a, R + 6), g.pt(cx, cy, a, R + 52)], { at: 0.9, d: 0.6, hold: 0.4 });
      if (hasH) { const hh = hOut[i === 0 ? 0 : 1]; hh.show({ at: 0.95 }); hh.go([g.pt(cx, cy, a + 9, R + 40)], { at: 1.0, d: 0.6 }); }
      g.ARC(cx, cy, R, S[i][0] + 14, S[i + 1][0] - 14, { c: 's-ink' });
      const [x1, y1] = g.pt(cx, cy, a, R + 6), [x2, y2] = g.pt(cx, cy, a, R + 46);
      g.A(x1, y1, x2, y2, { c: hasH ? 's-red' : 's-pen', m: hasH ? 'red' : 'pen' });
      const [lx, ly] = g.pt(cx, cy, a, R + 66);
      if (i === 0) g.L(lx, ly + 4, t, { s: 's', b: true, c: 'red', alts: ['e- + H+', 'e-+H+', '전자와 H+'] });
      else g.T(lx, ly + 4, t, { s: 's', b: true, c: hasH ? 'red' : 'pen' });
      const [nx, ny] = g.pt(cx, cy, a, R - 30); g.N(i + 1, nx, ny);
    }, { hl: [...g.pt(cx, cy, a, R + 40).map((v) => v - 60), 120, 120] });
  });
  g.S(5, () => {
    g.ARC(cx, cy, R, 212, 228, { c: 's-ink' }); g.ARC(cx, cy, R, 246, 256, { c: 's-ink' });
    const [ix, iy] = g.pt(cx, cy, 237, R); g.C(ix, iy, 8, { c: 's-red f-red', dd: false });
    const [olx, oly] = g.pt(cx, cy, 236, R + 22); g.L(olx, oly, 'O–O 결합', { a: 'e', s: 's', b: true, c: 'red', alts: ['O-O', 'O-O 결합'] });
    g.A(...g.pt(cx, cy, 220, R + 6), ...g.pt(cx, cy, 220, R + 40), { c: 's-red', m: 'red' }); g.T(...g.pt(cx, cy, 220, R + 56), 'H⁺', { s: 's', b: true, c: 'red' });
    g.A(...g.pt(cx, cy, 251, R + 6), ...g.pt(cx, cy, 251, R + 36), { c: 's-ink', m: 'ink' });
    const [o2x, o2y] = g.pt(cx, cy, 252, R + 52); g.L(o2x + 30, o2y - 6, 'O₂ 방출', { s: 's', b: true, a: 'e', alts: ['O2'] }); g.T(o2x + 30, o2y + 12, '+ H⁺, 물 2분자 결합', { s: 's', c: 'mute', a: 'e' });
    g.N(5, ...g.pt(cx, cy, 237, R - 34));
    /* 움직임: S4 → S0. O–O 결합, O₂와 H⁺가 나가고 물 2분자가 새로 붙는다 */
    mark.go(arcPts(198, 270).slice(1), { at: 0.2, d: 1.2 });
    hOut[2].show({ at: 0.55 }); hOut[2].go([g.pt(cx, cy, 208, R + 46)], { at: 0.6, d: 0.6 });
    hOut[3].show({ at: 0.75 }); hOut[3].go([g.pt(cx, cy, 213, R + 46)], { at: 0.8, d: 0.6 });
    o2.go([[140, 78]], { at: 0.9, d: 0.7, in: true });
    w.forEach((x, i) => x.go([g.pt(cx, cy, 262 + 8 * i, R + 14)], { at: 1.4 + 0.2 * i, d: 0.7, out: true }));
  }, { hl: [30, 40, 240, 200] });
  g.S(6, () => {
    g.T(cx, cy - 6, 'e⁻는 P680⁺로', { s: 's', b: true, c: 'pen' }); g.T(cx, cy + 16, 'H⁺는 lumen으로', { s: 's', b: true, c: 'red' }); g.N(6, cx, cy - 40);
    /* 움직임: 빛 네 번에 한 바퀴. 전자는 한 번에 하나씩 P680⁺로 */
    [-90, -18, 54, 126].forEach((a, i) => { flash(a, 1.4 * i); g.GO('e', [g.pt(cx, cy, a + 36, R - 10), [cx - 8, cy - 26]], { at: 1.4 * i + 0.8, d: 0.55, hold: 0 }); });
    mark.go([...arcPts(-90, 198).slice(1), ...arcPts(198, 270).slice(1)], { at: 0.4, d: 6.4, lin: true });
    [...hOut, o2].forEach((x, i) => x.go([i < 4 ? pool(i) : [cx + 56, cy + 44]], { at: 0.2 + 0.12 * i, d: 0.9, curve: true }));
  }, { hl: [cx - 80, cy - 60, 160, 90] });
  const x0 = 640;
  g.R(x0, 120, 300, 300, { r: 18, c: 's-ink f-paper' });
  g.T(x0 + 150, 152, 'Mn center', { b: true, s: 'l' });
  g.L(x0 + 150, 184, 'Mn 4개 + Ca²⁺ 1개', { s: 's', b: true, alts: ['Ca2+', 'Ca', '칼슘'] });
  g.T(x0 + 150, 210, '바깥 Mn과 Ca²⁺에 물이 하나씩', { s: 's' });
  g.T(x0 + 150, 244, '2 H₂O → O₂ + 4H⁺ + 4e⁻', { s: 'm', b: true });
  g.T(x0 + 150, 278, 'Mn 산화수 +2 ~ +5 → 전자 4개를', { s: 's' }); g.T(x0 + 150, 298, '차례로 저장 (Fe, Cu는 1개)', { s: 's' });
  g.T(x0 + 150, 332, '마지막에 Ca²⁺ 쪽 물의 O가', { s: 's', c: 'red' }); g.T(x0 + 150, 352, 'Mn⁵⁺=O를 공격해 O–O 결합', { s: 's', c: 'red', b: true });
  g.T(x0 + 150, 392, '합계: e⁻ 4, H⁺ 4, O₂ 1', { s: 's', b: true });
  g.MARK(6, x0 - 6, 114, 312, 312, { r: 22 });
}, 'e⁻와 H⁺가 함께 나가는 단계는 S0 → S1과 S2 → S3예요. 빨간 화살표가 H⁺, 파란 화살표가 e⁻만 나가는 단계예요.', {
  src: '슬라이드 6 p.8 · Figure 19.16',
  steps: [
    ['S0 → S1: e⁻ + H⁺', 'P680⁺가 전자를 하나 빼 가면 Mn center는 S0에서 S1이 돼요. 이때 H⁺도 하나 lumen으로 나가요(Mn²⁺–OH₂ → Mn³⁺–OH).'],
    ['S1 → S2: e⁻', '빛을 한 번 더 받을 때마다 전자를 하나씩 내줘요. S1 → S2는 **전자만** 나가요.'],
    ['S2 → S3: e⁻ + H⁺', '다시 전자와 H⁺가 함께 나가요(Mn⁴⁺=O).'],
    ['S3 → S4: e⁻', '네 번째 전자가 나가면 가장 산화된 [[S4]](Mn⁵⁺=O)가 돼요. Mn은 산화수 +2 ~ +5를 오가며 전자 4개를 차례로 저장해요.'],
    ['S4 → S0: O₂ 방출', 'Ca²⁺에 붙은 물의 O가 Mn⁵⁺=O를 공격해 O–O 결합을 만들어요. 이때 H⁺ 하나가 나가요. 이어서 O₂와 H⁺ 하나가 더 나가고, 물 2분자가 새로 붙어 S0로 돌아가요.'],
    ['정리: 2H₂O → O₂ + 4H⁺ + 4e⁻', '한 바퀴에 photon 4개가 들어요. 전자 4개는 P680⁺로, H⁺ 4개는 lumen으로 가고(proton gradient), O₂가 1개 나와요. 전자를 하나씩만 다루는 Fe나 Cu와 달리 Mn center는 4개를 모아요.'],
  ],
});

/* 20. 운동할 때 ATP */
def('exercise', '운동할 때 ATP는 어디서 오나', 860, 430, (g) => {
  const ox = 80, oy = 360;
  g.A(ox, oy, 800, oy); g.A(ox, oy, ox, 40);
  g.T(800, 392, '운동 시간 (초 → 분)', { a: 'e', b: true, s: 's' }); g.T(ox + 10, 50, 'ATP 공급', { a: 's', b: true, s: 's' });
  const curve = (d, cls) => g.add(`<path d="${d}" class="${cls}" style="fill:none;stroke-width:3.2;stroke-linecap:round" />`);
  curve(`M${ox} 90 C120 92 150 300 200 352`, 's-ink');
  curve(`M${ox} 352 C110 300 130 120 170 118 C220 116 240 330 300 354`, 's-pen');
  curve(`M120 356 C200 330 260 160 340 150 C420 146 470 260 640 300`, 's-red');
  curve(`M140 356 C300 340 420 200 560 130 C640 96 720 88 790 86`, 's-ok');
  const num = (x, y, n) => { g.C(x, y, 12, { c: 's-ink f-lime', dd: false }); g.T(x, y + 5, n, { b: true, s: 's' }); };
  num(100, 70, '1'); num(170, 96, '2'); num(270, 318, '3'); num(340, 126, '4'); num(700, 66, '5');
  g.L(150, 214, '저장 ATP', { s: 's', b: true, a: 's', h: true, alts: ['ATP'] });
  g.L(196, 140, 'creatine phosphate', { s: 's', b: true, c: 'pen', a: 's', h: true });
  g.L(372, 196, 'anaerobic (→ lactate)', { s: 's', b: true, c: 'red', a: 's', h: true, alts: ['anaerobic', 'anaerobic metabolism', 'lactate'] });
  g.L(560, 108, 'aerobic', { s: 's', b: true, c: 'ok', a: 'e', h: true, alts: ['aerobic metabolism'] });
  g.T(440, 404, '1 저장 ATP 고갈 · 2 creatine phosphate가 ATP 재생 · 3 creatine phosphate 고갈 · 4 무산소 · 5 유산소', { s: 's', c: 'mute' });
}, '무산소는 빠르지만 ATP가 적고, 유산소는 느리지만 많아요. 100 m 선수는 거의 무산소로 달려요.');

/* 21. 음식에서 에너지를 얻는 3단계 */
def('threestages', '음식에서 에너지를 얻는 3단계 (Hans Krebs)', 900, 470, (g) => {
  const st = (y, t) => { g.T(28, y, t, { a: 's', b: true, s: 's', c: 'mute' }); };
  st(70, '1단계 소화'); st(196, '2단계'); st(330, '3단계');
  const food = [[250, '단백질', 'amino acids'], [470, '다당류', '단당'], [690, '지방', 'glycerol + fatty acids']];
  food.forEach(([x, a, b]) => {
    g.R(x - 80, 44, 160, 40, { r: 14, c: 's-ink f-sheet' }); g.T(x, 70, a, { b: true });
    g.A(x, 86, x, 120); g.T(x, 140, b, { s: 's', b: true });
    g.A(x, 150, 470, 184, { c: 's-mute', m: 'mute', bend: x === 470 ? 0 : (x < 470 ? -10 : 10) });
  });
  g.R(380, 186, 180, 44, { r: 22, c: 's-ink f-lime' }); g.L(470, 214, 'acetyl CoA', { b: true, s: 'l' });
  g.T(600, 214, 'ATP 조금', { s: 's', c: 'mute', a: 's' });
  g.A(470, 232, 400, 286);
  g.C(370, 330, 46, { c: 's-ink f-lsoft' }); g.L(370, 334, 'citric acid cycle', { s: 's', b: true });
  g.A(420, 330, 528, 330, { c: 's-pen', m: 'pen' }); g.T(474, 318, 'e⁻ 8개', { s: 's', c: 'pen', b: true }); g.T(474, 352, 'NADH · FADH₂', { s: 's', c: 'pen' });
  g.R(530, 296, 220, 68, { r: 16, c: 's-ink f-sheet' }); g.L(640, 334, 'oxidative phosphorylation', { s: 's', b: true });
  g.A(750, 330, 820, 330); g.T(850, 336, 'ATP', { b: true, s: 'xl' }); g.T(850, 360, '대부분', { s: 's', c: 'mute' });
  g.A(340, 372, 300, 420, { c: 's-mute', m: 'mute' }); g.T(290, 440, 'CO₂', { b: true, s: 's' });
}, '1단계는 큰 분자를 작게, 2단계는 acetyl CoA 같은 단순 단위로, 3단계는 acetyl CoA를 CO₂까지 산화해 ATP 대부분을 만들어요.');

/* ───────────────────────────── 19장 후반 · 20 · 24 · 28장 그림 ───────────────────────────── */
const wave = (g, x, y0, y1) => { // photon: 물결 화살표 (위 → 아래)
  const n = Math.max(4, Math.round((y1 - y0) / 16)); let d = `M${x} ${y0}`;
  for (let i = 1; i <= n; i++) { const y = y0 + ((y1 - y0) * i) / n, ym = y - (y1 - y0) / n / 2; d += ` Q${x + (i % 2 ? 10 : -10)} ${ym.toFixed(1)} ${x} ${y.toFixed(1)}`; }
  g.P(d, { c: 's-ink', m: 'ink' });
};

/* 19. Thylakoid membrane: 네 복합체와 H⁺ */
def('thylakoid', 'Thylakoid membrane: 네 복합체와 photon 8개의 H⁺', 1120, 600, (g) => {
  g.T(30, 36, 'stroma', { a: 's', b: true, c: 'mute' });
  g.MEM(30, 236, 1060, 96);
  g.T(30, 392, 'thylakoid lumen', { a: 's', b: true, c: 'mute' });
  // 복합체
  g.R(70, 200, 130, 168, { r: 18, c: 's-ink f-sheet' }); g.L(135, 290, 'PS II', { b: true, s: 'l', alts: ['photosystem II', 'PSII', 'P680'] });
  g.CMP(() => { g.E(242, 284, 28, 20, { c: 's-ink f-lime' }); g.L(242, 289, 'QH₂', { b: true, alts: ['QH2', 'plastoquinol', 'plastoquinone'] }); });
  g.R(285, 200, 120, 168, { r: 18, c: 's-ink f-sheet' }); g.L(345, 290, 'cytochrome bf', { b: true, s: 's', alts: ['cytochrome b6f', 'bf'] });
  g.C(455, 418, 24, { c: 's-ink f-lime' }); g.L(455, 462, 'plastocyanin', { s: 's', b: true, alts: ['Pc'] });
  g.R(505, 200, 130, 168, { r: 18, c: 's-ink f-sheet' }); g.L(570, 290, 'PS I', { b: true, s: 'l', alts: ['photosystem I', 'PSI', 'P700'] });
  g.C(672, 172, 20, { c: 's-ink f-lime' }); g.L(672, 136, 'ferredoxin', { s: 's', b: true, alts: ['Fd'] });
  g.R(712, 180, 190, 46, { r: 14, c: 's-ink f-sheet' }); g.L(807, 208, 'ferredoxin-NADP⁺ reductase', { s: 's', b: true, alts: ['ferredoxin-NADP+ reductase', 'FNR'] });
  // ATP synthase (CF1은 stroma 쪽)
  g.R(982, 240, 56, 88, { r: 10, c: 's-ink f-sheet' }); g.T(1010, 290, 'CF0', { s: 's', b: true });
  g.R(1002, 196, 16, 46, { r: 4, c: 's-ink f-sheet' });
  g.E(1010, 156, 56, 40, { c: 's-ink f-lsoft' }); g.T(1010, 152, 'CF1', { s: 's', b: true }); g.T(1010, 170, 'ADP + Pi →', { s: 's' });
  g.L(1010, 372, 'ATP synthase', { s: 's', b: true, alts: ['CF1-CF0', 'CF0-CF1', 'CF1CF0'] });
  /* 배우(물 2분자 기준). 처음: lumen에 물 2분자, 막 속 Q 2개, stroma에 H⁺ 10개(QH₂용 4, Q cycle용 4, NADPH용 2), NADP⁺ 2개, ADP 3개 */
  const T = (k, x, y, o) => g.ACT(k, x, y, o);
  const w = [T('w', 96, 486), T('w', 124, 492)];
  const q = [T('q', 232, 272), T('q', 254, 300)];
  const hQ = [[210, 96], [232, 88], [254, 96], [276, 88]].map(([x, y]) => T('h', x, y));
  const hC = [[366, 96], [388, 88], [410, 96], [432, 88]].map(([x, y]) => T('h', x, y));
  const hN = [T('h', 930, 82), T('h', 954, 76)];
  const nadp = [T('nadp', 760, 128), T('nadp', 846, 128)];
  const adp = [0, 1, 2].map((i) => T('adp', 930, 136 + 22 * i));
  const o2 = T('o2', 150, 372, { hide: true });
  const hW = [0, 1, 2, 3].map(() => T('h', 162, 372, { hide: true }));
  const hX = [0, 1, 2, 3].map(() => T('h', 318, 372, { hide: true }));
  /* lumen에 쌓일 자리: 물에서 4, QH₂ 산화로 4, Q cycle로 4 = 12 */
  const parkW = (i) => [190 + 22 * i, 490], parkX = (i) => [290 + 22 * i, 490], parkC = (i) => [290 + 22 * i, 512];
  g.S(1, () => {
    wave(g, 135, 40, 194); g.T(149, 62, 'photon 4', { a: 's', s: 's', b: true });
    g.T(135, 410, '2 H₂O → O₂', { s: 's', b: true }); g.L(135, 434, '4 H⁺', { s: 's', b: true, c: 'red', alts: ['4', '4H+'] });
    g.A(236, 132, 236, 258, { c: 's-red', m: 'red' }); g.L(244, 128, '4 H⁺', { a: 's', s: 's', b: true, c: 'red', alts: ['4', '4H+'] });
    g.A(200, 284, 214, 284, { c: 's-pen s-dash', m: 'pen' }); g.N(1, 60, 150);
    /* 움직임: photon 4개 → 물 2분자가 쪼개져 O₂와 lumen H⁺ 4개, 전자 4개와 stroma H⁺ 4개로 QH₂ 2개 */
    g.GO('ph', [[135, 46], [135, 196]], { at: 0, d: 0.5, n: 4, gap: 0.28, hold: 0 });
    w.forEach((x, i) => x.go([[124 + 14 * i, 372]], { at: 0.3 + 0.2 * i, d: 0.7, out: true }));
    o2.go([[150, 488]], { at: 1.1, d: 0.6, in: true });
    hW.forEach((h, i) => h.go([parkW(i)], { at: 1.2 + 0.1 * i, d: 0.6, in: true }));
    g.GO('e', [[168, 284], [222, 284]], { at: 1.2, d: 0.5, pre: 0.1, n: 4, gap: 0.2, hold: 0 });
    hQ.forEach((h, i) => h.go([[236, 132], [236, 268]], { at: 1.4 + 0.2 * i, d: 0.7, out: true }));
    q[0].as('qh2', { at: 2.3 }); q[1].as('qh2', { at: 2.6 });
  }, { hl: [40, 26, 250, 430] });
  g.S(2, () => {
    g.A(270, 284, 285, 284, { c: 's-pen s-dash', m: 'pen' });
    g.A(318, 370, 318, 446, { c: 's-red', m: 'red' }); g.L(310, 466, '4 H⁺', { a: 'e', s: 's', b: true, c: 'red', alts: ['4', '4H+'] });
    g.A(390, 118, 390, 446, { c: 's-red', m: 'red' }); g.L(398, 114, '4 H⁺ 펌핑', { a: 's', s: 's', b: true, c: 'red', alts: ['4', '4H+', '4 H+ 펌핑'] }); g.N(2, 420, 170);
    /* 움직임: QH₂ 2개가 cytochrome bf로 → 산화로 H⁺ 4개, Q cycle로 stroma H⁺ 4개를 더 lumen으로 */
    q.forEach((x, i) => x.go([[298, 254 + 60 * i]], { at: 0.4 * i, d: 0.6 }));
    hX.forEach((h, i) => h.go([parkX(i)], { at: 0.8 + 0.15 * i, d: 0.6, in: true }));
    hC.forEach((h, i) => h.go([[390, 236], [390, 360], parkC(i)], { at: 1.0 + 0.22 * i, d: 1.2, curve: true }));
    q.forEach((x, i) => x.go([[232 + 22 * i, 272 + 28 * i]], { at: 2.2 + 0.2 * i, d: 0.7, as: 'q' }));
  }, { hl: [260, 96, 200, 380] });
  g.S(3, () => {
    wave(g, 570, 40, 194); g.T(584, 62, 'photon 4', { a: 's', s: 's', b: true });
    g.A(330, 368, 432, 410, { c: 's-pen s-dash', m: 'pen', bend: 20 }); g.A(478, 404, 512, 366, { c: 's-pen s-dash', m: 'pen' });
    g.A(610, 200, 654, 178, { c: 's-pen s-dash', m: 'pen' }); g.A(692, 178, 712, 192, { c: 's-pen s-dash', m: 'pen' });
    g.T(807, 160, 'NADP⁺ → NADPH (× 2)', { s: 's', b: true, c: 'pen' });
    g.A(928, 118, 884, 178, { c: 's-red', m: 'red' }); g.L(934, 114, '2 H⁺', { a: 's', s: 's', b: true, c: 'red', alts: ['2', '2H+'] }); g.N(3, 560, 120);
    /* 움직임: 전자 4개가 cytochrome bf → plastocyanin → PS I(photon) → ferredoxin → FNR, stroma H⁺ 2개와 NADPH 2개 */
    g.GO('ph', [[570, 46], [570, 196]], { at: 0.4, d: 0.5, n: 4, gap: 0.3, hold: 0 });
    g.GO('e', [[330, 368], [455, 418], [512, 366], [600, 212], [672, 172], [712, 196]], { at: 0, d: 0.45, hop: 0.18, n: 4, gap: 0.32, hold: 0 });
    hN.forEach((h, i) => h.go([[884, 184]], { at: 3.0 + 0.3 * i, d: 0.6, out: true }));
    nadp[0].as('nadph', { at: 3.4 }); nadp[1].as('nadph', { at: 3.8 });
  }, { hl: [420, 26, 540, 460] });
  g.S(4, () => {
    g.A(1080, 470, 1080, 120, { c: 's-red', m: 'red' }); g.L(1070, 488, '12 H⁺', { a: 'e', s: 's', b: true, c: 'red', alts: ['12', '12H+'] });
    g.L(1010, 94, '3 ATP', { b: true, s: 'l', alts: ['3', 'ATP 3'] }); g.T(1010, 112, 'H⁺ 4개 → ATP 1', { s: 's', c: 'mute' }); g.N(4, 948, 100);
    /* 움직임: lumen의 H⁺가 4개씩 CF0 → CF1을 지나 stroma로 나갈 때마다 ATP 하나 */
    /* lumen의 H⁺ 12개가 4개씩 CF0 → CF1을 지나 stroma로 나갈 때마다 ADP + Pᵢ → ATP 하나 */
    const lumen = [...hW, ...hX, ...hC];
    lumen.forEach((h, j) => {
      const grp = Math.floor(j / 4), at = 0.1 + 1.6 * grp + 0.14 * (j % 4);
      h.go([[640, 496], [1010, 440], [1010, 330], [1010, 238], [1010, 170], [940 + 26 * (j % 6), j < 6 ? 30 : 54]], { at, d: 1.5, curve: true });
    });
    adp.forEach((x, i) => x.as('atp', { at: 1.45 + 1.6 * i, pop: true }));
  }, { hl: [930, 70, 180, 430] });
  g.S(5, () => {
    g.R(30, 508, 1060, 80, { r: 14, c: 's-ink f-paper' });
    g.T(560, 536, '2 H₂O + 2 NADP⁺ + 10 H⁺(stroma) → O₂ + 2 NADPH + 12 H⁺(lumen)', { b: true });
    g.T(560, 562, 'lumen 12 = 물에서 4 + stroma에서 8, stroma 10 = lumen으로 간 8 + NADPH에 든 2, photon 8개 → ATP 3개 (약 2.7 photon/ATP)', { s: 's', c: 'mute' }); g.N(5, 40, 508);
  }, { hl: [20, 498, 1080, 100] });
}, '물 2분자 기준으로 세어요. pump는 cytochrome bf 하나뿐이고, PS II는 물이 쪼개지며 H⁺를 lumen에 내놓을 뿐 pump가 아니에요. PS I은 NADPH만 만들어요.', {
  src: '슬라이드 7 p.4–6',
  steps: [
    ['PS II: photon 4개', 'photon 4개로 물 2분자가 O₂와 **lumen H⁺ 4개**가 돼요. 전자 4개와 stroma H⁺ 4개로 Q 2개가 [[QH₂]] 2개가 돼요.'],
    ['Cytochrome bf: H⁺ 8개를 lumen으로', 'QH₂ 2개가 산화되며 H⁺ 4개를 lumen에 내놓아요. Q cycle로 stroma의 H⁺ 4개를 더 [[펌핑]]해요. 그래서 stroma에서 lumen으로 **8개**가 가요.'],
    ['PS I: photon 4개 더', '전자 4개가 plastocyanin → PS I → ferredoxin 4개로 가요. ferredoxin 4개가 **NADPH 2개**를 만들고, 이때 stroma의 H⁺ 2개를 써요.'],
    ['ATP synthase: H⁺ 12개 → ATP 3개', 'lumen에 쌓인 H⁺ 12개가 [[ATP synthase]](CF1-CF0)를 지나 stroma로 돌아오며 ATP 3개를 만들어요. 광합성은 H⁺ 4개당 ATP 1개예요.'],
    ['정리: 전체 식', '2H₂O + 2NADP⁺ + 10H⁺(stroma) → O₂ + 2NADPH + 12H⁺(lumen). photon 8개로 O₂ 1, NADPH 2, ATP 3이 생겨요(약 2.7 photon/ATP). cyclic은 photon 4로 H⁺ 8을 옮겨 ATP 2를 만들어요(2 photon/ATP).'],
  ],
});

/* 20. Mitochondria vs chloroplast */
def('compare', 'Mitochondria vs chloroplast: proton gradient 비교', 1100, 520, (g) => {
  /* 수는 전자 2개 기준: 왼쪽은 NADH 하나(슬라이드: Complex I 4, III 2, IV 4 = H⁺ 10개), 오른쪽은 물 1분자(½O₂, lumen H⁺ 2개, cytochrome bf에서 4개).
     ATP synthase는 왼쪽 H⁺ 3개, 오른쪽 H⁺ 4개로 ATP 하나를 만드는 것만 보여 준다(나머지 H⁺는 남는다) */
  g.P('M550 40 V500', { c: 's-mute s-dash', dd: false });
  // 왼쪽: mitochondria
  g.T(275, 30, 'mitochondria: oxidative phosphorylation', { b: true });
  g.L(40, 76, 'intermembrane space', { a: 's', s: 's', b: true, c: 'mute', alts: ['intermembrane'] });
  g.MEM(40, 190, 470, 80);
  g.L(40, 330, 'matrix', { a: 's', s: 's', b: true, c: 'mute' });
  [[70, 'I'], [170, 'III'], [270, 'IV']].forEach(([x, t]) => { g.R(x, 172, 70, 116, { r: 14, c: 's-ink f-sheet' }); g.T(x + 35, 238, t, { disp: true, s: 'xl' }); });
  g.R(418, 194, 44, 72, { r: 8, c: 's-ink f-sheet' }); g.R(434, 266, 12, 28, { r: 3, c: 's-ink f-sheet' });
  g.E(440, 326, 46, 30, { c: 's-ink f-lsoft' }); g.L(440, 331, 'F1', { b: true, alts: ['F1 (matrix 쪽)'] });
  // 오른쪽: chloroplast
  g.T(825, 30, 'chloroplast: 광합성', { b: true });
  g.L(590, 76, 'stroma', { a: 's', s: 's', b: true, c: 'mute' });
  g.MEM(590, 190, 470, 80);
  g.L(590, 330, 'thylakoid lumen', { a: 's', s: 's', b: true, c: 'mute', alts: ['lumen', 'thylakoid space'] });
  g.R(608, 172, 80, 116, { r: 14, c: 's-ink f-sheet' }); g.T(648, 236, 'PS II', { s: 's', b: true });
  g.R(708, 172, 112, 116, { r: 14, c: 's-ink f-sheet' }); g.L(764, 236, 'cytochrome bf', { s: 's', b: true, alts: ['cytochrome b6f', 'bf'] });
  g.R(840, 172, 80, 116, { r: 14, c: 's-ink f-sheet' }); g.T(880, 236, 'PS I', { s: 's', b: true });
  g.R(960, 194, 44, 72, { r: 8, c: 's-ink f-sheet' }); g.R(976, 166, 12, 28, { r: 3, c: 's-ink f-sheet' });
  g.E(982, 136, 46, 30, { c: 's-ink f-lsoft' }); g.L(982, 141, 'CF1', { b: true, alts: ['CF1 (stroma 쪽)'] });
  /* 배우. 왼쪽: matrix의 NADH, 복합체마다 퍼낼 H⁺(I 4, III 2, IV 4), ADP. 오른쪽: lumen의 물 1분자, stroma의 H⁺ 4개(QB 2, Q cycle 2)와 NADP⁺에 붙을 1개, NADP⁺, ADP */
  const nadh = g.ACT({ t: 'NADH', c: 'pen', pill: true }, 64, 400);
  const CX = [[105, 4], [205, 2], [305, 4]];
  const mH = [];
  CX.forEach(([x, n]) => { for (let j = 0; j < n; j++) mH.push({ h: g.ACT('h', x - 10 * (n - 1) + 20 * j, 350 + 10 * (j % 2)), x, up: [x - 10 * (n - 1) + 20 * j, 132 - 18 * (j % 2)] }); });
  const mAdp = g.ACT('adp', 360, 332);
  const cw = g.ACT('w', 620, 420);
  const cO2 = g.ACT({ t: '½O₂', cls: 'o2', r: 12 }, 634, 300, { hide: true });
  const cHw = [0, 1].map(() => g.ACT('h', 634, 300, { hide: true }));
  const cH = [[760, 92], [782, 84], [804, 92], [826, 84]].map(([x, y]) => g.ACT('h', x, y));
  const cHn = g.ACT('h', 922, 92);
  const nadp = g.ACT('nadp', 880, 176);
  const cAdp = g.ACT('adp', 1066, 160);
  const LUM = (i) => [690 + 20 * i, 410];
  g.S(1, () => {
    [70, 170, 270].forEach((x) => g.A(x + 35, 168, x + 35, 150, { c: 's-red', m: 'red' }));
    g.T(205, 96, 'H⁺ pumping out', { s: 's', b: true, c: 'red' }); g.T(275, 456, 'NADH 하나: H⁺ 10개 (I 4, III 2, IV 4)', { s: 's' }); g.N(1, 60, 140);
    /* 움직임: NADH의 전자 2개가 I → III → IV로 막 속을 지나고, 그때마다 H⁺가 matrix에서 위(intermembrane space)로 */
    nadh.go([[100, 304]], { at: 0, d: 0.6 }); nadh.go([[64, 420]], { at: 0.75, d: 0.8, as: { t: 'NAD⁺', c: 'pen', pill: true } });
    g.GO('e', [[105, 262], [205, 262], [305, 262]], { at: 0.6, d: 0.6, hop: 0.5, n: 2, gap: 0.2, hold: 0.2 });
    mH.forEach(({ h, x, up }, i) => { const k = [105, 205, 305].indexOf(x); h.go([[up[0], 270], up], { at: 0.7 + 1.1 * k + 0.12 * (i % 4), d: 0.8 }); });
  }, { hl: [40, 80, 340, 390] });
  g.S(2, () => {
    g.A(492, 112, 492, 300, { c: 's-red', m: 'red' }); g.T(500, 116, 'H⁺', { a: 's', s: 's', b: true, c: 'red' });
    g.T(440, 384, 'ATP는 matrix에서', { s: 's', b: true }); g.T(440, 402, '→ translocase와 셔틀이 필요', { s: 's', c: 'mute' });
    g.T(250, 484, 'ATP 1개당 H⁺', { a: 'e', s: 's' }); g.L(260, 484, '약 3', { a: 's', s: 's', b: true, alts: ['3'] }); g.N(2, 390, 140);
    /* 움직임: H⁺ 3개가 ATP synthase를 지나 matrix로 돌아오면 F1(matrix 쪽)에서 ATP 하나. 나머지 7개는 남는다 */
    [mH[9], mH[8], mH[7]].forEach(({ h }, i) => h.go([[440, 150], [440, 230], [440, 300], [500 + 20 * i, 300]], { at: 0.22 * i, d: 1.1, curve: true }));
    mAdp.as('atp', { at: 1.4, pop: true });
  }, { hl: [380, 90, 160, 410] });
  g.S(3, () => {
    badge(g, 606, 150, 'pump 아님', 'red');
    g.A(634, 292, 634, 352, { c: 's-red', m: 'red' }); g.T(642, 368, '물 → ½O₂ + 2H⁺', { a: 's', s: 's' });
    g.A(800, 118, 800, 352, { c: 's-red', m: 'red' }); g.T(792, 114, 'H⁺ pumping in', { a: 'e', s: 's', b: true, c: 'red' });
    g.T(825, 456, '물 1분자: lumen H⁺ 6개 (물 2, cytochrome bf 4)', { s: 's' }); g.N(3, 600, 410);
    /* 움직임: 빛 → PS II에서 물이 쪼개져 H⁺ 2개와 ½O₂가 lumen에, 전자 2개는 cytochrome bf와 PS I으로.
       cytochrome bf로는 stroma의 H⁺ 4개(QH₂에 실린 2개와 Q cycle 2개)가 lumen으로 */
    g.GO('ph', [[700, 60], [652, 170]], { at: 0, d: 0.5, n: 2, gap: 0.3, hold: 0 });
    cw.go([[634, 300]], { at: 0.2, d: 0.6, out: true });
    cHw.forEach((h, i) => h.go([LUM(i)], { at: 0.8 + 0.2 * i, d: 0.6, in: true }));
    cO2.go([[660, 460]], { at: 0.9, d: 0.7, in: true });
    g.GO('e', [[660, 262], [764, 262], [880, 262]], { at: 0.6, d: 0.6, hop: 0.4, n: 2, gap: 0.2, hold: 0.2 });
    cH.forEach((h, i) => h.go([[800, 236], [800, 330], LUM(2 + i)], { at: 1.2 + 0.25 * i, d: 1.0, curve: true }));
  }, { hl: [590, 96, 260, 380] });
  g.S(4, () => {
    g.A(880, 168, 880, 126, { c: 's-pen', m: 'pen' }); g.T(880, 112, 'NADPH', { s: 's', b: true, c: 'pen' });
    g.A(1040, 352, 1040, 126, { c: 's-red', m: 'red' }); g.T(1046, 368, 'H⁺', { a: 's', s: 's', b: true, c: 'red' });
    g.T(982, 70, 'ATP와 NADPH 모두 여기서', { s: 's', b: true }); g.T(982, 88, '→ Calvin cycle에 바로', { s: 's', c: 'mute' });
    g.T(800, 484, 'ATP 1개당 H⁺', { a: 'e', s: 's' }); g.L(810, 484, '4', { a: 's', s: 's', b: true }); g.N(4, 940, 410);
    /* 움직임: lumen의 H⁺ 4개가 CF0 → CF1을 지나 stroma로 나오면 CF1(stroma 쪽)에서 ATP 하나(2개는 남는다).
       PS I 위에서는 전자 2개와 stroma의 H⁺ 하나로 NADP⁺가 NADPH */
    [cH[3], cH[2], cH[1], cH[0]].forEach((h, i) => h.go([[982, 330], [982, 230], [982, 176], [1050 + 20 * (i % 2), 112 + 20 * Math.floor(i / 2)]], { at: 0.2 * i, d: 1.2, curve: true }));
    cAdp.as('atp', { at: 1.7, pop: true });
    cHn.go([[892, 160]], { at: 0.3, d: 0.6, out: true });
    nadp.go([[880, 142]], { at: 0.5, d: 0.6, as: 'nadph' });
  }, { hl: [840, 50, 250, 440] });
  g.S(5, () => {
    g.R(380, 2, 340, 22, { r: 8, c: 's-ink f-lime' }); g.T(550, 18, '같은 장치, 막이 뒤집혀 있을 뿐', { s: 's', b: true });
    /* 움직임: 왼쪽은 H⁺가 위로 나갔다가 ATP synthase로 아래로, 오른쪽은 아래(lumen)로 들어갔다가 CF0-CF1로 위로 */
    g.GO('h', [[205, 312], [205, 120]], { at: 0, d: 0.8, n: 3, gap: 0.25, hold: 0 });
    g.GO('h', [[440, 120], [440, 230], [440, 322]], { at: 1.0, d: 0.8, n: 3, gap: 0.25, hold: 0 });
    g.GO('h', [[800, 112], [800, 356]], { at: 0, d: 0.8, n: 3, gap: 0.25, hold: 0 });
    g.GO('h', [[982, 360], [982, 196], [982, 150]], { at: 1.0, d: 0.8, n: 3, gap: 0.25, hold: 0 });
  });
}, '구조는 거의 같고 막이 뒤집혀 있을 뿐이에요. H⁺를 어느 쪽으로 보내고 ATP가 어디서 생기는지 비교하세요. 수는 전자 2개(NADH 하나, 물 1분자) 기준이에요.', {
  src: '슬라이드 7 p.4',
  steps: [
    ['Mitochondria: H⁺를 밖으로', 'Complex I, III, IV가 NADH의 전자를 넘기며 H⁺를 matrix에서 [[intermembrane space]]로 펌핑해요. 슬라이드 기준으로 NADH 하나에 I이 4개, III이 2개, IV가 4개, 모두 10개예요.'],
    ['Mitochondria: ATP는 matrix에서', 'H⁺가 ATP synthase를 지나 matrix로 돌아오며 [[F1]] 쪽(matrix)에 ATP가 생겨요. 그래서 ATP를 밖으로 내보낼 translocase가 필요해요. ATP 1개당 H⁺ 약 3개예요.'],
    ['Chloroplast: H⁺를 lumen 안으로', 'PS II와 [[cytochrome bf]]가 H⁺를 [[thylakoid lumen]]에 쌓아요. PS II는 물을 쪼개 H⁺ 2개를 내놓을 뿐 pump가 아니고, cytochrome bf는 stroma의 H⁺ 4개를 lumen으로 보내는 pump예요. 에너지원은 빛이에요.'],
    ['Chloroplast: ATP와 NADPH는 stroma에서', 'H⁺가 CF1-CF0를 지나 stroma로 돌아오며 [[CF1]] 쪽(stroma)에 ATP가 생겨요. PS I이 만드는 NADPH도 stroma에 생겨서 Calvin cycle에 바로 쓰여요. ATP 1개당 H⁺ 4개예요.'],
    ['정리', '전자전달, proton gradient, ATP synthase로 된 장치는 거의 같고, 막의 방향만 뒤집혀 있어요. 서술에서는 H⁺ 방향과 ATP가 생기는 곳을 꼭 같이 쓰세요.'],
  ],
});

/* 21. Jagendorf */
def('jagendorf', 'Jagendorf 실험: 어둠 속에서 pH 차이만으로 ATP', 1040, 440, (g) => {
  /* 원래 그림(‘전체’, ‘빈칸’): 비커 네 개. 단계별로 움직일 때는 비커 하나에서 이어서 본다(g.LIVE).
     칸을 나눈 그림에서 H⁺가 칸 사이를 건너가면 안 되므로, 움직임은 장면 하나에만 둔다 */
  const xs = [140, 400, 660, 920];
  const beaker = (x, fill) => {
    g.R(x - 96, 150, 192, 186, { r: 26, c: fill, dd: false });
    g.P(`M${x - 100} 110 V306 Q${x - 100} 340 ${x - 66} 340 H${x + 66} Q${x + 100} 340 ${x + 100} 306 V110`, { c: 's-ink' });
  };
  const ves = (x, fill) => g.E(x, 246, 58, 42, { c: 's-ink ' + fill });
  /* 장면 하나: 비커(buffer), thylakoid, 4단계에서 ATP synthase */
  const CX = 520, CY = 252;
  const buffer = (fill) => g.R(354, 132, 332, 214, { r: 30, c: fill, dd: false });
  const thy = (fill) => g.E(CX, CY, 112, 64, { c: 's-ink ' + fill });
  g.S(1, () => g.LIVE(() => buffer('f-red')), { keep: true, until: 2, hlLive: null });
  g.S(3, () => g.LIVE(() => buffer('f-pen')), { keep: true, hlLive: null });
  g.S(1, () => g.LIVE(() => { g.P('M350 96 V316 Q350 350 384 350 H656 Q690 350 690 316 V96', { c: 's-ink' }); thy('f-sheet'); }), { keep: true, hlLive: null });
  /* 안이 산성(빨강)인 동안. H⁺가 다 들어간 뒤에 물들고, 4단계에서 H⁺가 빠져나가는 동안 옅어진다 */
  g.S(2, () => g.LIVE(() => thy('f-red')), { keep: true, until: 3, fade: [3.0, 2.0], hlLive: null });
  /* 안의 pH: 색과 같이 늦게 바뀐다 */
  const pin = (t) => g.LIVE(() => g.T(CX, CY + 5, t, { b: true }));
  g.S(1, () => pin('pH 7'), { fade: [0.38, 0, 1.0, 2.6], hlLive: null });
  g.S(2, () => pin('pH 4'), { keep: true, until: 3, fade: [1.0, 2.6], hlLive: null });
  g.S(4, () => pin('pH 4 → 8'), { fade: [1.0, 2.6], hlLive: null });
  g.S(4, () => g.LIVE(() => { g.R(CX - 7, 178, 14, 16, { r: 3, c: 's-ink f-sheet' }); g.C(CX, 166, 15, { c: 's-ink f-lime' }); }), { keep: true, hlLive: null });
  /* 배우: 산성 buffer의 H⁺ 12개. 8개는 몇 시간 뒤 thylakoid 안으로 들어가고, 4개는 밖에 남았다가 염기성 buffer로 바꿀 때 없어진다 */
  const OUT = [[392, 156], [440, 150], [488, 156], [552, 156], [600, 150], [648, 156], [378, 214], [662, 214], [378, 290], [662, 290], [430, 330], [610, 330]];
  const IN = [[446, 232], [484, 214], [556, 214], [594, 232], [446, 276], [484, 294], [556, 294], [594, 276]];
  const GOIN = [1, 2, 3, 4, 6, 8, 9, 7], STAY = [0, 5, 10, 11];
  const H = OUT.map(([x, y]) => g.ACT('h', x, y));
  const REST = [[384, 146], [404, 146], [424, 146], [444, 146], [384, 168], [404, 168], [424, 168], [444, 168]];
  const adp = [[600, 146], [644, 146]].map(([x, y]) => g.ACT('adp', x, y, { hide: true }));
  const pi = [[592, 176], [618, 176]].map(([x, y]) => g.ACT('pi', x, y, { hide: true }));
  /* 그 자리 둘레를 한 바퀴 떠다니다 돌아오기 */
  const wob = (h, x, y, at, r = 7) => h.go([[x + r, y - r * 0.6], [x + r * 0.2, y + r], [x - r, y + r * 0.2], [x, y]], { at, d: 2.2, curve: true, lin: true });
  const say = (title, outside) => g.LIVE(() => { g.T(CX, 70, title, { b: true }); g.T(CX, 337, outside, { s: 's', b: true }); });
  g.S(1, () => {
    g.CMP(() => {
      g.T(xs[0], 92, '① 산성 buffer에 담금', { s: 's', b: true }); beaker(xs[0], 'f-red'); ves(xs[0], 'f-sheet');
      g.L(xs[0], 251, 'pH 7', { b: true, alts: ['7'] }); g.L(xs[0], 318, 'pH 4', { s: 's', b: true, alts: ['4'] });
    });
    say('① 산성 buffer에 담금 (빛 없음)', 'buffer pH 4');
    /* 산성 buffer에는 H⁺가 많다(thylakoid 밖에서 떠다님) */
    H.forEach((h, i) => wob(h, ...OUT[i], 0.1 * i));
  }, { hl: [30, 70, 220, 290], hlLive: null });
  g.S(2, () => {
    g.CMP(() => {
      g.A(xs[0] + 106, 246, xs[1] - 106, 246);
      g.T(xs[1], 92, '② 몇 시간 → 평형', { s: 's', b: true }); beaker(xs[1], 'f-red'); ves(xs[1], 'f-red');
      g.L(xs[1], 251, 'pH 4', { b: true, alts: ['4'] }); g.T(xs[1], 318, 'pH 4', { s: 's', b: true });
    });
    say('② 몇 시간 → 평형', 'buffer pH 4');
    /* 몇 시간에 걸쳐 H⁺ 8개가 막을 지나 안으로 들어가 안팎이 같아진다. 4개는 밖에 남는다 */
    GOIN.forEach((j, i) => H[j].go([IN[i]], { at: 0.3 + 0.25 * i, d: 1.4 }));
    STAY.forEach((j, i) => wob(H[j], ...OUT[j], 0.2 + 0.3 * i));
  }, { hl: [290, 70, 220, 290], hlLive: null });
  g.S(3, () => {
    g.CMP(() => {
      g.A(xs[1] + 106, 246, xs[2] - 106, 246);
      g.T(xs[2], 92, '③ 재빨리 염기성 buffer로', { s: 's', b: true }); beaker(xs[2], 'f-pen'); ves(xs[2], 'f-red');
      g.T(xs[2], 251, 'pH 4', { b: true }); g.L(xs[2], 318, 'pH 8', { s: 's', b: true, alts: ['8'] });
      g.A(xs[2] + 50, 226, xs[2] + 84, 204, { c: 's-red', m: 'red' }); g.A(xs[2] - 50, 226, xs[2] - 84, 204, { c: 's-red', m: 'red' }); g.T(xs[2] + 92, 194, 'H⁺', { a: 'e', s: 's', b: true, c: 'red' });
    });
    say('③ 재빨리 염기성 buffer로 + ADP, Pᵢ', 'buffer pH 8');
    g.LIVE(() => { g.A(410, CY, 370, CY, { c: 's-red', m: 'red' }); g.A(630, CY, 670, CY, { c: 's-red', m: 'red' }); });
    /* buffer를 바꾸면 밖의 H⁺는 없어지고, ADP와 Pᵢ를 넣는다. 안(pH 4)의 H⁺는 막으로 밀려 나가려 하지만 그냥은 못 나간다 */
    STAY.forEach((j, i) => H[j].hide({ at: 0.15 + 0.05 * i }));
    adp.forEach((x, i) => x.show({ at: 0.9 + 0.15 * i })); pi.forEach((x, i) => x.show({ at: 1.0 + 0.15 * i }));
    GOIN.forEach((j, i) => { const [x, y] = IN[i], dx = (x - CX) * 0.22, dy = (y - CY) * 0.3;
      H[j].go([[x + dx, y + dy], [x, y], [x + dx, y + dy], [x, y]], { at: 0.4 + 0.08 * i, d: 2.4, curve: true, lin: true }); });
  }, { hl: [550, 70, 220, 290], hlLive: null });
  g.S(4, () => {
    g.CMP(() => {
      g.A(xs[2] + 106, 246, xs[3] - 106, 246);
      g.T(xs[3], 92, '④ 빛이 없어도', { s: 's', b: true }); beaker(xs[3], 'f-pen'); ves(xs[3], 'f-sheet');
      g.R(xs[3] - 7, 190, 14, 18, { r: 3, c: 's-ink f-sheet' }); g.C(xs[3], 182, 14, { c: 's-ink f-lime' });
      g.A(xs[3], 262, xs[3], 166, { c: 's-red', m: 'red' });
      g.T(xs[3] + 22, 170, 'ADP + Pi →', { a: 's', s: 's' }); g.L(xs[3] + 22, 194, 'ATP', { a: 's', b: true, s: 'l' });
      g.T(xs[3], 300, 'gradient가 사라지며', { s: 's', c: 'mute' });
    });
    say('④ 빛이 없어도 ATP', 'buffer pH 8');
    /* H⁺는 ATP synthase로만 하나씩 빠져나가고, 4개가 지날 때마다 ADP + Pᵢ → ATP. 빛은 없다 */
    GOIN.forEach((j, i) => { const [x] = IN[i];
      H[j].go([[CX + (x < CX ? -8 : 8), 214], [CX, 188], [CX, 158], REST[i]], { at: 0.5 + 0.3 * i, d: 1.0, curve: true }); });
    [[1.0, 2.0], [2.8, 3.6]].forEach(([t0, t1], i) => {
      adp[i].go([[CX + 30, 160]], { at: t0, d: 0.6 });
      pi[i].go([[CX + 30, 178]], { at: t0 + 0.1, d: 0.6 }); pi[i].go([[CX + 30, 160]], { at: t1, d: 0.3, out: true });
      adp[i].go([[600 + 44 * i, 146]], { at: t1 + 0.35, d: 0.6, as: 'atp' });
    });
  }, { hl: [810, 70, 222, 290], hlLive: null });
  g.S(5, () => {
    g.T(520, 392, '결론: pH(proton) gradient → proton-motive force → ATP synthase → ATP', { b: true });
    g.T(520, 416, '빛도 전자전달도 없이, thylakoid membrane은 gradient를 유지할 수 있다', { s: 's', c: 'mute' });
  }, { hl: [60, 370, 920, 60] });
}, 'Racker–Stoeckenius 실험이 pump(bacteriorhodopsin)로 gradient를 만들었다면, Jagendorf는 pump 없이 pH를 강제로 바꿨어요.', {
  src: '슬라이드 7 p.2 · Figure 19.24',
  steps: [
    ['① pH 7 thylakoid를 pH 4 buffer에', 'thylakoid(안 pH 7)를 산성 buffer(pH 4)에 담가요. 빛은 주지 않아요.'],
    ['② 몇 시간 → 안도 pH 4', '몇 시간 지나면 H⁺가 들어가 thylakoid 안도 [[pH 4]]로 평형이 돼요.'],
    ['③ 재빨리 pH 8 buffer로', '재빨리 염기성 buffer([[pH 8]])로 옮겨요. 그러면 안(pH 4)과 밖(pH 8) 사이에 인공 pH 차이가 생겨요. ADP와 Pᵢ를 함께 넣어요.'],
    ['④ 어둠 속에서 ATP', 'H⁺가 ATP synthase를 지나 밖으로 나가면서 ATP가 많이 생기고, 그만큼 pH 차이가 사라져요. **빛도 전자전달도 없이.**'],
    ['결론', 'pH(proton) gradient 자체가 ATP를 만든다 → chemiosmotic hypothesis를 광합성에서 확인. 서술에서는 네 단계와 pH 숫자(7 → 4 → 8)를 함께 쓰세요.'],
  ],
});

/* 22. PS I cyclic */
def('cyclicps1', 'PS I cyclic electron flow: NADPH 대신 ATP', 980, 480, (g) => {
  g.T(30, 40, 'stroma', { a: 's', b: true, c: 'mute' });
  g.MEM(30, 206, 920, 90);
  g.T(30, 356, 'thylakoid lumen', { a: 's', b: true, c: 'mute' });
  g.R(130, 180, 120, 142, { r: 18, c: 's-ink f-sheet' }); g.L(190, 256, 'cytochrome bf', { s: 's', b: true, alts: ['cytochrome b6f', 'bf'] });
  g.C(310, 370, 22, { c: 's-ink f-lime' }); g.L(310, 414, 'plastocyanin', { s: 's', b: true, alts: ['Pc'] });
  g.R(370, 176, 130, 150, { r: 18, c: 's-ink f-sheet' }); g.L(435, 256, 'PS I', { b: true, s: 'l', alts: ['photosystem I', 'PSI', 'P700'] });
  g.C(570, 150, 22, { c: 's-ink f-lime' }); g.L(570, 112, 'ferredoxin', { s: 's', b: true, alts: ['Fd'] });
  g.R(620, 126, 170, 44, { r: 12, c: 's-mute f-paper s-dash', dd: false }); g.T(705, 153, 'ferredoxin-NADP⁺ reductase', { s: 's', c: 'mute' });
  g.R(820, 210, 50, 82, { r: 8, c: 's-ink f-sheet' }); g.R(838, 172, 14, 38, { r: 3, c: 's-ink f-sheet' });
  g.E(845, 140, 52, 34, { c: 's-ink f-lsoft' }); g.T(845, 136, 'CF1', { s: 's', b: true });
  const arc = bendPts([552, 136], [250, 176], -60);
  /* 배우: 한 바퀴 도는 전자 하나(처음엔 PS I에), stroma의 H⁺ 8개(빛 하나, 전자 한 바퀴에 2개씩. 빛 4번이면 8개), ADP 2개 */
  const e = g.ACT('e', 440, 290);
  const hs = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => g.ACT('h', 40 + 20 * (i % 4), i < 4 ? 92 : 70));
  const adp = [g.ACT('adp', 826, 86), g.ACT('adp', 872, 86)];
  const park = (i) => [124 + 22 * (i % 4), 392 + 24 * Math.floor(i / 4)];
  const loopPath = [[476, 182], [552, 154], ...arc.slice(1), [212, 324], [310, 370], [372, 318], [440, 290]];
  g.S(1, () => {
    wave(g, 435, 40, 170); g.T(449, 62, 'photon', { a: 's', s: 's', b: true }); g.A(482, 178, 550, 154, { c: 's-pen', m: 'pen' }); g.N(1, 520, 200);
    /* 움직임: 빛 → PS I의 전자가 ferredoxin으로 */
    g.GO('ph', [[435, 46], [435, 172]], { at: 0, d: 0.5, hold: 0 });
    g.POP('ex', 435, 236, { at: 0.5, hold: 0.6 });
    e.go([[476, 182], [556, 154]], { at: 0.9, d: 0.7, curve: true });
    g.POP('ex', 570, 150, { at: 1.6, hold: 0.8, pulse: true });
  }, { hl: [400, 30, 200, 160] });
  g.S(2, () => {
    g.P('M626 130 L784 166 M784 130 L626 166', { c: 's-red' }); g.T(705, 108, 'NADP⁺가 없음 → NADPH 못 만듦', { s: 's', b: true, c: 'red' }); g.N(2, 806, 100);
    /* 움직임: ferredoxin의 전자가 FNR로 가 보지만 받아 주지 않아 되돌아온다 */
    e.go([[640, 148], [560, 152]], { at: 0.2, d: 0.6, hop: 0.35 });
  }, { hl: [610, 88, 210, 90] });
  g.S(3, () => {
    g.A(552, 136, 250, 176, { c: 's-pen', m: 'pen', bend: -60 }); g.T(262, 92, 'e⁻가 cytochrome bf로 (alternative route)', { s: 's', b: true, c: 'pen' });
    g.A(168, 124, 168, 404, { c: 's-red', m: 'red' }); g.T(176, 120, 'H⁺ 펌핑 (전자 하나에 2개)', { a: 's', s: 's', b: true, c: 'red' }); g.N(3, 120, 140);
    /* 움직임: 전자가 다른 길로 cytochrome bf에 가고, cytochrome bf가 stroma의 H⁺ 2개를 lumen으로 펌핑 */
    e.go(arc, { at: 0.1, d: 1.4 });
    hs.slice(0, 2).forEach((h, i) => h.go([[168, 124], [168, 250], [168, 360], park(i)], { at: 1.3 + 0.22 * i, d: 1.1, curve: true }));
  }, { hl: [110, 60, 460, 360] });
  g.S(4, () => {
    g.A(212, 324, 288, 360, { c: 's-pen s-dash', m: 'pen' }); g.A(330, 356, 372, 318, { c: 's-pen s-dash', m: 'pen' }); g.N(4, 352, 400);
    /* 움직임: cytochrome bf → plastocyanin → 다시 PS I */
    e.go([[212, 324], [310, 370], [372, 318], [440, 290]], { at: 0.1, d: 0.7, hop: 0.4 });
  }, { hl: [200, 300, 190, 140] });
  g.S(5, () => {
    g.T(490, 456, '빛 하나마다 전자가 한 바퀴, H⁺ 2개', { s: 's', b: true, c: 'red' }); g.N(5, 600, 60);
    /* 움직임: 빛을 세 번 더 받아 전자가 PS I → Fd → cytochrome bf → Pc → PS I을 세 바퀴 더 돌고, 바퀴마다 stroma의 H⁺ 2개를 lumen으로 */
    [0, 1, 2].forEach((k) => {
      const t0 = 2.2 * k;
      g.GO('ph', [[435, 46], [435, 172]], { at: t0, d: 0.4, hold: 0 });
      e.go(loopPath, { at: t0 + 0.35, d: 1.7, curve: true, lin: true });
      hs.slice(2 + 2 * k, 4 + 2 * k).forEach((h, j) => h.go([[168, 124], [168, 250], [168, 360], park(2 + 2 * k + j)], { at: t0 + 0.9 + 0.2 * j, d: 1.0, curve: true }));
    });
  }, { hl: [110, 30, 520, 410] });
  g.S(6, () => {
    g.T(845, 154, '→ ATP', { s: 's', b: true }); g.A(906, 420, 906, 120, { c: 's-red', m: 'red' });
    g.T(490, 456, 'photon 4 → H⁺ 8 → ATP 2 (2 photon/ATP), PS II를 안 쓰니 O₂도 안 나옴', { s: 's', b: true }); g.N(6, 940, 110);
    /* 움직임: lumen의 H⁺ 8개가 CF0 → CF1로 나가며 H⁺ 4개마다 ATP 하나, 모두 2개 */
    hs.forEach((h, i) => h.go([[520, 440], [845, 330], [845, 250], [845, 190], [845, 150], [770 + 20 * i, 36]], { at: 0.2 + 0.18 * i, d: 1.6, curve: true }));
    adp[0].as('atp', { at: 1.9, pop: true }); adp[1].as('atp', { at: 2.65, pop: true });
  }, { hl: [790, 100, 160, 340] });
}, 'ferredoxin-NADP⁺ reductase가 전자를 못 받거나 NADP⁺가 없을 때만 일어나는 특수한 경우예요. 세균의 cyclic flow와 헷갈리지 마세요.', {
  src: '슬라이드 7 p.3',
  steps: [
    ['PS I → ferredoxin', '빛을 받은 PS I이 평소처럼 전자를 [[ferredoxin]]까지 올려요.'],
    ['NADP⁺가 없으면', 'ferredoxin-NADP⁺ reductase가 전자를 못 받거나 NADP⁺가 없으면 NADPH를 만들 수 없어요.'],
    ['Ferredoxin → cytochrome bf', '그러면 전자가 다른 길(alternative route)로 [[cytochrome bf]]에 가요. cytochrome bf는 Complex III처럼 H⁺를 lumen으로 펌핑해요. 전자 하나에 H⁺ 2개예요.'],
    ['Plastocyanin → PS I', '전자는 [[plastocyanin]]을 거쳐 다시 PS I으로 돌아가요. 한 바퀴 도는 cyclic 흐름이에요.'],
    ['빛 3번 더: H⁺ 8개', '빛을 받을 때마다 전자가 한 바퀴씩 돌며 H⁺ 2개를 lumen에 보태요. 빛 4번이면 lumen에 H⁺ 8개가 쌓여요.'],
    ['NADPH 대신 ATP', 'proton gradient로 ATP만 만들어요. H⁺ 4개에 ATP 1개라 H⁺ 8개로 ATP 2개, photon 2개에 ATP 1개예요. PS II를 쓰지 않으니 O₂도 안 나와요.'],
  ],
});

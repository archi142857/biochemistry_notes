/* 그림 43장. 슬라이드 그림을 옮기지 않고 내용을 보고 새로 그렸다.
   L(...)로 만든 이름표는 '빈칸' 모드에서 번호로 가려진다. */

const SIZE = { s: 11.5, m: 13, l: 15, xl: 19 };
function measure(str, size = 13, bold = false) {
  let w = 0;
  for (const c of str) {
    if (/[가-힣]/.test(c)) w += 0.98;
    else if (/[A-Z]/.test(c)) w += 0.64;
    else if (/[a-z]/.test(c)) w += 0.53;
    else if (/[0-9]/.test(c)) w += 0.58;
    else if (c === ' ') w += 0.27;
    else if (/[.,:;'′]/.test(c)) w += 0.28;
    else if (/[→←⇌⇄]/.test(c)) w += 0.95;
    else if (/[⁺⁻₂₃₄¹²³⁴•]/.test(c)) w += 0.38;
    else w += 0.6;
  }
  return w * size * (bold ? 1.06 : 1);
}
const escx = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function canvas(w, h) {
  const parts = [];
  const labels = [];
  const tcls = (o) => ['t-' + (o.s || 'm'), o.b ? 't-b' : '', o.c ? 't-' + o.c : '', o.mono ? 't-mono' : '', o.disp ? 't-disp' : '', o.h ? 't-halo' : ''].join(' ').trim();
  const anchor = (o) => ({ s: 'start', m: 'middle', e: 'end' }[o.a || 'm']);
  const textEl = (x, y, s, o, cls) => {
    const lines = String(s).split('\n');
    const size = SIZE[o.s || 'm'];
    const rot = o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : '';
    if (lines.length === 1) return `<text x="${x}" y="${y}" text-anchor="${anchor(o)}" class="${cls}"${rot}>${escx(s)}</text>`;
    const y0 = y - ((lines.length - 1) * size * 1.22) / 2;
    return `<text x="${x}" y="${y0}" text-anchor="${anchor(o)}" class="${cls}"${rot}>${lines.map((l, i) => `<tspan x="${x}" dy="${i ? size * 1.22 : 0}">${escx(l)}</tspan>`).join('')}</text>`;
  };
  const sh = (o, def) => `class="${o.c || def}${o.dd === false ? '' : ' dd'}"`;
  const mk = (o) => {
    let s = '';
    if (o.m) s += ` marker-end="url(#ah-${o.m === true ? 'ink' : o.m})"`;
    if (o.m0) s += ` marker-start="url(#ah-${o.m0 === true ? 'ink' : o.m0})"`;
    return s;
  };
  const api = {
    w, h, labels,
    add(s) { parts.push(s); return api; },
    T(x, y, s, o = {}) { parts.push(textEl(x, y, s, o, tcls(o))); return api; },
    L(x, y, s, o = {}) {
      const i = labels.length + 1;
      const size = SIZE[o.s || 'm'];
      const lines = String(s).split('\n');
      const tw = Math.max(...lines.map((l) => measure(l, size, o.b)));
      const th = size * 1.22 * lines.length;
      const a = o.a || 'm';
      const x0 = a === 'm' ? x - tw / 2 : a === 'e' ? x - tw : x;
      const yTop = y - size * 0.92 - ((lines.length - 1) * size * 1.22) / 2;
      const pad = 4;
      labels.push({ i, text: lines.join(' '), alts: o.alts || [] });
      parts.push(`<g class="lb" data-i="${i}"><rect class="lr" x="${(x0 - pad).toFixed(1)}" y="${(yTop - pad + 1).toFixed(1)}" width="${(tw + pad * 2).toFixed(1)}" height="${(th + pad * 2 - 2).toFixed(1)}" rx="6"/>${textEl(x, y, s, o, 'lt ' + tcls(o))}<g class="ln"><circle cx="${(x0 - pad).toFixed(1)}" cy="${(yTop - pad + 1).toFixed(1)}" r="8.5"/><text x="${(x0 - pad).toFixed(1)}" y="${(yTop - pad + 4.6).toFixed(1)}" text-anchor="middle">${i}</text></g></g>`);
      return api;
    },
    R(x, y, w2, h2, o = {}) { parts.push(`<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="${o.r ?? 10}" ${sh(o, 's-ink f-sheet')}/>`); return api; },
    C(cx, cy, r, o = {}) { parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" ${sh(o, 's-ink f-sheet')}/>`); return api; },
    E(cx, cy, rx, ry, o = {}) { parts.push(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${sh(o, 's-ink f-sheet')}/>`); return api; },
    P(d, o = {}) { parts.push(`<path d="${d}" ${sh(o.m || o.m0 ? { dd: false, ...o } : o, 's-ink')}${mk(o)}/>`); return api; },
    A(x1, y1, x2, y2, o = {}) {
      let d;
      if (o.bend) {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
        const cx = mx - (dy / L) * o.bend, cy = my + (dx / L) * o.bend;
        d = `M${x1} ${y1}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`;
      } else d = `M${x1} ${y1}L${x2} ${y2}`;
      parts.push(`<path d="${d}" ${sh({ dd: false, ...o }, 's-ink')}${mk({ m: o.m ?? true, m0: o.m0 })}/>`);
      return api;
    },
    ARC(cx, cy, r, a0, a1, o = {}) {
      const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
      const sweep = a1 > a0 ? 1 : 0;
      parts.push(`<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${large} ${sweep} ${x1.toFixed(1)} ${y1.toFixed(1)}" ${sh({ dd: false, ...o }, 's-ink')}${mk({ m: o.m ?? true })}/>`);
      return api;
    },
    MEM(x, y, w2, h2, o = {}) {
      parts.push(`<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="${o.r ?? 6}" class="mem dd"/>`);
      let ticks = '';
      for (let xx = x + 10; xx < x + w2 - 6; xx += 14) ticks += `M${xx} ${y + 4}v${h2 * 0.32}M${xx} ${y + h2 - 4}v${-h2 * 0.32}`;
      parts.push(`<path d="${ticks}" class="lipid"/>`);
      return api;
    },
    pt(cx, cy, a, r) { return [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)]; },
    out(cls = '') {
      return `<svg class="fx ${cls}" viewBox="0 0 ${w} ${h}" role="img" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
    },
  };
  return api;
}

const badge = (g, x, y, s, kind = 'ok') => {
  const w = measure(s, 11.5, true) + 16;
  g.R(x, y - 13, w, 20, { r: 10, c: kind === 'red' ? 's-red f-red' : kind === 'pen' ? 's-pen f-pen' : 's-ok f-ok', dd: false });
  g.T(x + w / 2, y + 1, s, { s: 's', b: true, c: kind === 'red' ? 'red' : kind === 'pen' ? 'pen' : 'ok' });
};
const hp = (g, x, y, n, dir = 'up', o = {}) => { // proton 화살표
  const len = o.len || 46;
  g.A(x, y, x, dir === 'up' ? y - len : y + len, { c: 's-red', m: 'red' });
  if (o.none) return;
  const tx = x + (o.dx ?? 8), ty = dir === 'up' ? y - len + 4 : y + len;
  if (o.blank) g.L(tx, ty, `${n}H⁺`, { s: 's', b: true, c: 'red', a: 's', alts: [String(n), `${n}H+`, `${n} H+`] });
  else g.T(tx, ty, `${n}H⁺`, { s: 's', b: true, c: 'red', a: 's' });
};

/* ───────────────────────────────── 그림 정의 ───────────────────────────────── */
export const FIGS = {};
const def = (id, title, w, h, draw, cap = '') => { FIGS[id] = { id, title, w, h, draw, cap }; };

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
}, '굵은 화살표(①③⑩)가 되돌릴 수 없는 조절점입니다. 4단계 뒤로는 모든 반응이 두 번씩 일어납니다.');

/* 2. Fructose · galactose */
def('sugars', 'Fructose · galactose가 glycolysis로 들어가는 길', 1100, 500, (g) => {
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
}, '간은 fructose 1-phosphate 경로, 근육과 지방조직은 hexokinase로 fructose를 받습니다. galactose는 UDP-glucose와 자리를 바꿔 glucose 1-phosphate가 됩니다.');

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
}, '근육은 빠르게 ATP를 얻고, 간은 ATP를 더 써서 glucose를 되돌려 줍니다. 두 경로가 한 세포에서 동시에 돌지 않게 역할을 나눈 것입니다.');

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
}, '보조인자 다섯: TPP, lipoic acid(lipoamide), FAD, NAD⁺, coenzyme A. 비가역 반응이라 citric acid cycle로 들어가는 문의 통제점입니다.');

/* 5. Citric acid cycle */
def('cac', 'Citric acid cycle: 탄소 수 · 효소 · 산물', 980, 800, (g) => {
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
}, '탄소는 3 · 4단계에서 CO₂로 하나씩 나갑니다. NADH는 3 · 4 · 8단계, FADH₂는 6단계, GTP는 5단계에서 나옵니다.');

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
}, 'acetyl CoA는 두 번 들어옵니다. isocitrate lyase와 malate synthase가 이 회로만의 효소입니다.');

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
}, '전자전달계와 ATP synthase는 안쪽 막(inner membrane)에, citric acid cycle은 matrix에 있습니다.');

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
}, 'Complex II는 H⁺를 퍼내지 않습니다. FADH₂의 전자는 Complex I을 건너뛰어 H⁺ 6개(III 2 + IV 4)만 만듭니다.');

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
}, '전자 하나는 Rieske → cytochrome c1 → cytochrome c로, 다른 하나는 heme bL → bH를 거쳐 Qi의 Q로 갑니다. Qo는 cytoplasm 쪽, Qi는 matrix 쪽입니다.');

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
}, 'cytochrome c → CuA/CuA → heme a → heme a3 → CuB → O₂. heme a3와 CuB가 붙어서 O₂를 환원하는 active center를 이룹니다.');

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
  g.T(775, 434, '대조군: 빛 OFF · pump 빼기', { s: 's', c: 'mute' }); g.T(775, 452, 'ATP synthase 빼기 · uncoupler', { s: 's', c: 'mute' });
  g.T(760, 64, 'mitochondria와 방향이 반대', { s: 's', b: true, c: 'red' }); g.T(760, 84, '(H⁺는 안으로, ATP는 바깥에서)', { s: 's', c: 'red' });
}, '빛을 받은 bacteriorhodopsin이 H⁺를 vesicle 안으로 퍼 넣고, 그 H⁺가 ATP synthase로 빠져나가며 바깥에서 ATP를 만듭니다.');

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
}, 'H⁺는 a subunit의 이어지지 않은 반쪽 통로 두 개를 지나며 c ring을 돌립니다. 함께 도는 γ가 β 셋의 모양을 차례로 바꿉니다.');

/* 13. Binding change */
def('lto', 'Binding-change mechanism: L · T · O', 900, 440, (g) => {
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
  g.P(`M${cx - 13} ${cy - 20} L${cx} ${cy - 58} L${cx + 13} ${cy - 20} Z`, { c: 's-ink f-pen' }); g.C(cx, cy, 28, { c: 's-ink f-pen' }); g.T(cx, cy + 7, 'γ', { b: true, s: 'xl' });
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
}, 'T 자리에서 ATP가 만들어지고, γ가 돌아 T가 O로 바뀌는 순간 ATP가 풀려납니다.');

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
}, '물질은 들어가지 않고 전자만 FAD로 넘어갑니다. 심장 · 간은 malate–aspartate shuttle을 써서 2.5 ATP를 얻습니다.');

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
}, 'ADP가 다 떨어지면 멈추는 것이 아니라 다시 느려집니다. 전자 전달과 ATP 합성이 단단히 짝지어져 있다는 증거입니다.');

/* 16. Chloroplast */
def('chloroplast', 'Chloroplast 구조 (+ mitochondria와 비교)', 1000, 470, (g) => {
  g.E(330, 230, 300, 176, { c: 's-ink f-sheet' }); g.E(330, 230, 280, 156, { c: 's-ink f-lsoft' });
  const stack = (x, y, n) => { for (let i = 0; i < n; i++) g.R(x - 34, y - n * 9 + i * 18, 68, 14, { r: 7, c: 's-ink f-ok' }); };
  stack(190, 230, 6); stack(330, 180, 5); stack(470, 250, 6); stack(330, 320, 3);
  g.P('M224 222 C260 200 280 190 296 186 M364 190 C400 200 420 230 436 246 M224 240 C260 270 280 300 296 318 M364 320 C400 300 420 280 436 262', { c: 's-ink' });
  g.L(330, 34, 'outer membrane', { b: true }); g.A(330, 44, 330, 54, { c: 's-mute', m: 'mute' });
  g.L(120, 420, 'inner membrane', { b: true }); g.A(130, 406, 150, 350, { c: 's-mute', m: 'mute' });
  g.L(560, 430, 'intermembrane space', { b: true }); g.A(552, 416, 538, 390, { c: 's-mute', m: 'mute' });
  g.L(250, 108, 'stroma', { b: true, s: 'l' });
  g.L(560, 120, 'granum', { b: true, alts: ['grana'] }); g.A(532, 130, 500, 196, { c: 's-mute', m: 'mute' });
  g.L(80, 160, 'thylakoid membrane', { b: true, a: 's' }); g.A(150, 170, 160, 196, { c: 's-mute', m: 'mute' });
  g.L(330, 382, 'thylakoid space (lumen)', { b: true, alts: ['thylakoid space', 'lumen', 'thylakoid lumen'] }); g.A(330, 368, 330, 336, { c: 's-mute', m: 'mute' });
  // 비교
  const x0 = 690;
  g.T(x0 + 150, 40, 'H⁺ 펌핑 방향', { b: true, s: 'l' });
  const row = (y, a, m, b, t) => {
    g.T(x0, y - 56, t, { a: 's', b: true });
    g.T(x0 + 30, y + 5, a, { s: 's', a: 'm' }); g.MEM(x0 + 86, y - 22, 120, 44); g.T(x0 + 146, y + 46, m, { s: 's', c: 'mute' });
    g.T(x0 + 262, y + 5, b, { s: 's', a: 'm' });
    g.A(x0 + 76, y, x0 + 220, y, { c: 's-red', m: 'red' }); g.T(x0 + 146, y - 28, 'H⁺', { s: 's', b: true, c: 'red' });
  };
  row(130, 'matrix', 'inner membrane', 'intermembrane\nspace', 'mitochondria: 밖으로');
  row(290, 'stroma', 'thylakoid membrane', 'thylakoid\nspace', 'chloroplast: lumen 안으로');
  g.T(x0 + 150, 400, '막 2개 vs 3개 · 에너지원 NADH · FADH₂ vs 빛', { s: 's', b: true });
  g.T(x0 + 150, 422, 'thylakoid membrane ≈ inner membrane, stroma ≈ matrix', { s: 's', c: 'mute' });
}, '막 셋(outer · inner · thylakoid)과 공간 셋(intermembrane space · stroma · thylakoid space). 빛을 다루는 장치는 모두 thylakoid membrane에 있습니다.');

/* 17. 세균 reaction center */
def('bactrc', '세균 reaction center와 cyclic electron flow', 980, 480, (g) => {
  g.T(30, 36, '막 바깥쪽', { a: 's', s: 's', b: true, c: 'mute' });
  g.MEM(20, 170, 940, 110); g.T(30, 440, 'cytoplasm', { a: 's', s: 's', b: true, c: 'mute' });
  g.R(110, 96, 250, 260, { r: 24, c: 's-ink f-none' }); g.T(116, 380, 'reaction center (L · M · H · C)', { a: 's', s: 's', b: true });
  g.R(150, 66, 170, 44, { r: 14, c: 's-ink f-red' }); g.L(235, 94, 'C (cytochrome)', { s: 's', b: true, alts: ['C', 'cytochrome subunit'] });
  g.R(130, 300, 210, 40, { r: 12, c: 's-ink f-sheet' }); g.L(235, 325, 'H subunit', { s: 's', b: true, alts: ['H'] });
  const site = (x, y, t, alts, f = 'f-sheet') => { g.C(x, y, 24, { c: 's-ink ' + f }); g.L(x, y + 5, t, { s: 's', b: true, alts }); };
  site(190, 190, 'P960', ['special pair'], 'f-lime'); site(220, 244, 'BPh', ['bacteriopheophytin']); site(272, 268, 'QA', []); site(324, 252, 'QB', []);
  g.P('M56 116 l20 24 h-12 l20 30', { c: 's-ink', m: 'ink' }); g.T(50, 104, '빛', { b: true });
  g.A(198, 212, 210, 222, { c: 's-pen', m: 'pen' }); g.A(240, 254, 250, 262, { c: 's-pen', m: 'pen' }); g.A(296, 262, 302, 258, { c: 's-pen', m: 'pen' });
  g.A(330, 420, 326, 278, { c: 's-red', m: 'red' }); g.T(340, 410, '2H⁺', { a: 's', b: true, c: 'red' });
  g.A(346, 240, 470, 226, { c: 's-ink' }); g.L(404, 214, 'QH₂', { b: true, alts: ['QH2'] });
  g.E(520, 226, 44, 24, { c: 's-ink f-lime' }); g.T(520, 231, 'Q pool', { s: 's', b: true });
  g.R(620, 140, 160, 170, { r: 20, c: 's-ink f-sheet' }); g.L(700, 226, 'cytochrome bc1', { b: true, alts: ['bc1'] });
  g.A(564, 226, 620, 226, { c: 's-ink' });
  hp(g, 740, 130, '', 'up', { len: 70, none: true }); g.T(748, 66, 'H⁺ 펌핑', { a: 's', b: true, c: 'red' });
  g.C(560, 70, 26, { c: 's-ink f-lime' }); g.L(560, 75, 'cyt c2', { s: 's', b: true, alts: ['cytochrome c2'] });
  g.A(650, 140, 586, 82, { c: 's-pen', m: 'pen' }); g.A(534, 70, 322, 84, { c: 's-pen', m: 'pen' }); g.A(200, 110, 192, 164, { c: 's-pen', m: 'pen' });
  g.T(440, 52, 'e⁻가 P960⁺로 돌아온다 (cyclic)', { s: 's', c: 'pen', b: true });
  g.R(800, 330, 160, 110, { r: 16, c: 's-ink f-paper' });
  g.T(880, 358, '결과', { b: true }); g.L(880, 384, 'ATP만', { b: true, s: 'l', alts: ['ATP'] }); g.T(880, 410, 'NADPH · O₂ 없음', { s: 's', c: 'mute' });
  g.T(600, 360, 'photon 2개 → QH₂ 1개', { s: 's', b: true }); g.T(600, 380, 'P960 → BPh → QA → QB', { s: 's', c: 'pen' });
}, '세균의 전자는 cytochrome bc1과 cytochrome c2를 거쳐 다시 P960으로 돌아옵니다. 물을 쪼개지 않으니 O₂도 NADPH도 생기지 않습니다.');

/* 18. Z scheme */
def('zscheme', 'Z scheme 전체: 물에서 NADP⁺까지', 1080, 600, (g) => {
  g.A(50, 560, 50, 40, { c: 's-mute', m: 'mute' }); g.T(40, 70, 'E°′ 음수 (전자를 잘 줌)', { a: 's', s: 's', c: 'mute', rot: 0 }); g.T(40, 584, 'E°′ 양수 (전자를 잘 받음)', { a: 's', s: 's', c: 'mute' });
  g.R(150, 120, 380, 420, { r: 22, c: 's-mute f-none s-dash', dd: false }); g.T(340, 150, 'photosystem II', { b: true, c: 'mute' });
  g.R(700, 70, 330, 388, { r: 22, c: 's-mute f-none s-dash', dd: false }); g.T(865, 100, 'photosystem I', { b: true, c: 'mute' });
  const n = (x, y, t, o = {}) => { g.C(x, y, 6, { c: 's-ink f-ink', dd: false }); (o.blank === false ? g.T : g.L).call(g, x + (o.dx ?? 12), y + (o.dy ?? 5), t, { a: o.a || 's', b: true, s: 's', alts: o.alts || [] }); };
  // 슬라이드(Figure 19.23)처럼 P680이 가장 아래(E°′ 가장 양수): 물 → Mn center → P680은 내리막
  n(100, 448, 'H₂O', { alts: ['H2O', '물'], a: 'e', dx: -12 }); n(180, 474, 'Mn center', { alts: ['manganese center'], dy: 38, dx: -15 });
  n(260, 506, 'P680', {}); n(276, 190, 'P680*', { blank: false, a: 'e', dx: -12 });
  n(330, 214, 'pheophytin', {}); n(380, 250, 'QA', {}); n(420, 284, 'QB', {});
  n(470, 318, 'plastoquinone pool', { alts: ['plastoquinone', 'QH2', 'plastoquinol'] });
  n(580, 360, 'cytochrome bf', { alts: ['cytochrome b6f', 'bf'], dy: -12 });
  n(650, 400, 'plastocyanin', { alts: ['Pc'], dy: 22, dx: -40 });
  n(730, 430, 'P700', {}); n(750, 130, 'P700*', { blank: false, a: 'e', dx: -12 });
  n(788, 152, 'A0', { alts: ['chlorophyll A0'] }); n(824, 176, 'A1', { alts: ['quinone', 'phylloquinone'] }); n(860, 202, 'Fe-S', { alts: ['4Fe-4S', '4Fe-4S cluster', 'iron-sulfur cluster'] });
  n(896, 232, 'ferredoxin', { alts: ['Fd'] });
  n(930, 266, 'ferredoxin-NADP⁺ reductase', { alts: ['ferredoxin-NADP+ reductase', 'FNR'], dy: 26, dx: -176 }); n(968, 314, 'NADPH', { alts: ['NADP+ → NADPH'] });
  const P = [[100, 448], [180, 474], [260, 506]]; g.P(`M${P.map((p) => p.join(' ')).join(' L')}`, { c: 's-pen', m: 'pen' });
  g.A(262, 498, 274, 200, { c: 's-ink', m: 'ink' }); g.T(220, 310, '빛 680 nm', { b: true, a: 'e', s: 's' });
  g.P('M276 190 L330 214 L380 250 L420 284 L470 318 L580 360 L650 400 L730 430', { c: 's-pen', m: 'pen' });
  g.A(732, 422, 748, 140, { c: 's-ink', m: 'ink' }); g.T(706, 300, '빛 700 nm', { b: true, a: 'e', s: 's' });
  g.P('M750 130 L788 152 L824 176 L860 202 L896 232 L930 266 L968 314', { c: 's-pen', m: 'pen' });
  g.T(96, 512, 'O₂ + 4H⁺', { b: true, s: 's', c: 'red' }); g.A(124, 462, 112, 494, { c: 's-red', m: 'red' });
  g.T(580, 400, 'H⁺ 펌핑 → ATP', { s: 's', b: true, c: 'red' });
  g.R(560, 480, 500, 100, { r: 16, c: 's-ink f-paper' });
  g.T(810, 508, 'PS II 쪽(cytochrome bf까지): proton gradient → ATP', { s: 's', b: true });
  g.T(810, 530, 'PS I: NADPH만 (gradient와 무관)', { s: 's', b: true });
  g.T(810, 554, '물에서 온 전자가 NADP⁺에서 끝남 (cyclic 아님)', { s: 's', b: true, c: 'pen' });
}, '아래로 갈수록 전자를 잘 받는 쪽입니다. 빛을 두 번 받아 전자를 위로 올리므로 Z자 모양이 됩니다. pump는 cytochrome bf 하나뿐입니다.');

/* 19. Mn center S-state */
def('mn', 'Mn center의 S-state cycle', 960, 600, (g) => {
  const cx = 300, cy = 310, R = 200;
  const S = [[-90, 'S0', 'Mn²⁺–OH₂'], [-18, 'S1', 'Mn³⁺–OH'], [54, 'S2', 'cube Mn³⁺ → Mn⁴⁺'], [126, 'S3', 'Mn⁴⁺=O'], [198, 'S4', 'Mn⁵⁺=O']];
  const trans = [['e⁻ + H⁺', true], ['e⁻', false], ['e⁻ + H⁺', true], ['e⁻', false]];
  for (let i = 0; i < 4; i++) g.ARC(cx, cy, R, S[i][0] + 14, S[i + 1][0] - 14, { c: 's-ink' });
  g.ARC(cx, cy, R, 212, 228, { c: 's-ink' }); g.ARC(cx, cy, R, 246, 256, { c: 's-ink' });
  const [ix, iy] = g.pt(cx, cy, 237, R); g.C(ix, iy, 8, { c: 's-red f-red', dd: false });
  const [olx, oly] = g.pt(cx, cy, 236, R + 22); g.L(olx, oly, 'O–O 결합', { a: 'e', s: 's', b: true, c: 'red', alts: ['O-O', 'O-O 결합'] });
  g.A(...g.pt(cx, cy, 220, R + 6), ...g.pt(cx, cy, 220, R + 40), { c: 's-red', m: 'red' }); g.T(...g.pt(cx, cy, 220, R + 56), 'H⁺', { s: 's', b: true, c: 'red' });
  g.A(...g.pt(cx, cy, 251, R + 6), ...g.pt(cx, cy, 251, R + 36), { c: 's-ink', m: 'ink' });
  const [o2x, o2y] = g.pt(cx, cy, 252, R + 52); g.L(o2x + 30, o2y - 6, 'O₂ 방출', { s: 's', b: true, a: 'e', alts: ['O2'] }); g.T(o2x + 30, o2y + 12, '+ H⁺ · 물 2분자 결합', { s: 's', c: 'mute', a: 'e' });
  S.forEach(([a, k, ox], i) => {
    const [x, y] = g.pt(cx, cy, a, R);
    g.C(x, y, 30, { c: 's-ink ' + (i === 4 ? 'f-lime' : 'f-sheet') });
    if (i === 4) g.L(x, y + 6, k, { b: true, s: 'l' }); else g.T(x, y + 6, k, { b: true, s: 'l' });
    const [lx, ly] = g.pt(cx, cy, a, R - 62);
    g.T(lx, ly + 4, ox, { s: 's', c: 'pen' });
  });
  trans.forEach(([t, hasH], i) => {
    const a = (S[i][0] + S[i + 1][0]) / 2;
    const [x1, y1] = g.pt(cx, cy, a, R + 6), [x2, y2] = g.pt(cx, cy, a, R + 46);
    g.A(x1, y1, x2, y2, { c: hasH ? 's-red' : 's-pen', m: hasH ? 'red' : 'pen' });
    const [lx, ly] = g.pt(cx, cy, a, R + 66);
    if (i === 0) g.L(lx, ly + 4, t, { s: 's', b: true, c: 'red', alts: ['e- + H+', 'e-+H+', '전자와 H+'] });
    else g.T(lx, ly + 4, t, { s: 's', b: true, c: hasH ? 'red' : 'pen' });
  });
  g.T(cx, cy - 6, 'e⁻는 P680⁺로', { s: 's', b: true, c: 'pen' }); g.T(cx, cy + 16, 'H⁺는 lumen으로', { s: 's', b: true, c: 'red' });
  const x0 = 640;
  g.R(x0, 120, 300, 300, { r: 18, c: 's-ink f-paper' });
  g.T(x0 + 150, 152, 'Mn center', { b: true, s: 'l' });
  g.L(x0 + 150, 184, 'Mn 4개 + Ca²⁺ 1개', { s: 's', b: true, alts: ['Ca2+', 'Ca', '칼슘'] });
  g.T(x0 + 150, 210, '바깥 Mn과 Ca²⁺에 물이 하나씩', { s: 's' });
  g.T(x0 + 150, 244, '2 H₂O → O₂ + 4H⁺ + 4e⁻', { s: 'm', b: true });
  g.T(x0 + 150, 278, 'Mn 산화수 +2 ~ +5 → 전자 4개를', { s: 's' }); g.T(x0 + 150, 298, '차례로 저장 (Fe · Cu는 1개)', { s: 's' });
  g.T(x0 + 150, 332, '마지막에 Ca²⁺ 쪽 물의 O가', { s: 's', c: 'red' }); g.T(x0 + 150, 352, 'Mn⁵⁺=O를 공격해 O–O 결합', { s: 's', c: 'red', b: true });
  g.T(x0 + 150, 392, '합계: e⁻ 4 · H⁺ 4 · O₂ 1', { s: 's', b: true });
}, 'e⁻와 H⁺가 함께 나가는 단계는 S0 → S1과 S2 → S3입니다. 빨간 화살표가 H⁺, 파란 화살표가 e⁻만 나가는 단계입니다.');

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
}, '무산소는 빠르지만 ATP가 적고, 유산소는 느리지만 많습니다. 100 m 선수는 거의 무산소로 달립니다.');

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
}, '1단계는 큰 분자를 작게, 2단계는 acetyl CoA 같은 단순 단위로, 3단계는 acetyl CoA를 CO₂까지 산화해 ATP 대부분을 만듭니다.');

/* ───────────────────────────── 기말 범위 그림 ───────────────────────────── */
const wave = (g, x, y0, y1) => { // photon: 물결 화살표 (위 → 아래)
  const n = Math.max(4, Math.round((y1 - y0) / 16)); let d = `M${x} ${y0}`;
  for (let i = 1; i <= n; i++) { const y = y0 + ((y1 - y0) * i) / n, ym = y - (y1 - y0) / n / 2; d += ` Q${x + (i % 2 ? 10 : -10)} ${ym.toFixed(1)} ${x} ${y.toFixed(1)}`; }
  g.P(d, { c: 's-ink', m: 'ink' });
};
const along = (x1, y1, x2, y2, u, off = 0) => { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); return [x1 + dx * u - (dy / L) * off, y1 + dy * u + (dx / L) * off]; };
const seg = (g, x1, y1, x2, y2, u0, u1, off, o) => { const [a, b] = along(x1, y1, x2, y2, u0, off), [c, d] = along(x1, y1, x2, y2, u1, off); g.P(`M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}`, o); return [a, b, c, d]; };
const lead = (g, x1, y1, x2, y2) => g.P(`M${x1} ${y1}L${x2} ${y2}`, { c: 's-mute', dd: false }); // 이름표에서 자리까지 가는 가는 선

/* 19. Thylakoid membrane: 네 복합체와 H⁺ */
def('thylakoid', 'Thylakoid membrane: 네 복합체와 photon 8개의 H⁺', 1120, 590, (g) => {
  g.T(30, 36, 'stroma', { a: 's', b: true, c: 'mute' });
  g.MEM(30, 236, 1060, 96);
  g.T(30, 392, 'thylakoid lumen', { a: 's', b: true, c: 'mute' });
  wave(g, 135, 40, 194); g.T(149, 62, 'photon 4', { a: 's', s: 's', b: true });
  wave(g, 570, 40, 194); g.T(584, 62, 'photon 4', { a: 's', s: 's', b: true });
  // 복합체
  g.R(70, 200, 130, 168, { r: 18, c: 's-ink f-sheet' }); g.L(135, 290, 'PS II', { b: true, s: 'l', alts: ['photosystem II', 'PSII', 'P680'] });
  g.E(242, 284, 28, 20, { c: 's-ink f-lime' }); g.L(242, 289, 'QH₂', { b: true, alts: ['QH2', 'plastoquinol', 'plastoquinone'] });
  g.R(285, 200, 120, 168, { r: 18, c: 's-ink f-sheet' }); g.L(345, 290, 'cytochrome bf', { b: true, s: 's', alts: ['cytochrome b6f', 'bf'] });
  g.C(455, 418, 24, { c: 's-ink f-lime' }); g.L(455, 462, 'plastocyanin', { s: 's', b: true, alts: ['Pc'] });
  g.R(505, 200, 130, 168, { r: 18, c: 's-ink f-sheet' }); g.L(570, 290, 'PS I', { b: true, s: 'l', alts: ['photosystem I', 'PSI', 'P700'] });
  g.C(672, 172, 20, { c: 's-ink f-lime' }); g.L(672, 136, 'ferredoxin', { s: 's', b: true, alts: ['Fd'] });
  g.R(712, 180, 190, 46, { r: 14, c: 's-ink f-sheet' }); g.L(807, 208, 'ferredoxin-NADP⁺ reductase', { s: 's', b: true, alts: ['ferredoxin-NADP+ reductase', 'FNR'] });
  g.T(807, 160, 'NADP⁺ → NADPH (× 2)', { s: 's', b: true, c: 'pen' });
  // ATP synthase (CF1은 stroma 쪽)
  g.R(982, 240, 56, 88, { r: 10, c: 's-ink f-sheet' }); g.T(1010, 290, 'CF0', { s: 's', b: true });
  g.R(1002, 196, 16, 46, { r: 4, c: 's-ink f-sheet' });
  g.E(1010, 156, 56, 40, { c: 's-ink f-lsoft' }); g.T(1010, 152, 'CF1', { s: 's', b: true }); g.T(1010, 170, 'ADP + Pi →', { s: 's' });
  g.L(1010, 94, '3 ATP', { b: true, s: 'l', alts: ['3', 'ATP 3'] });
  g.L(1010, 372, 'ATP synthase', { s: 's', b: true, alts: ['CF1-CF0', 'CF0-CF1', 'CF1CF0'] });
  // 전자 (파란 점선)
  g.A(200, 284, 214, 284, { c: 's-pen s-dash', m: 'pen' }); g.A(270, 284, 285, 284, { c: 's-pen s-dash', m: 'pen' });
  g.A(330, 368, 432, 410, { c: 's-pen s-dash', m: 'pen', bend: 20 }); g.A(478, 404, 512, 366, { c: 's-pen s-dash', m: 'pen' });
  g.A(610, 200, 654, 178, { c: 's-pen s-dash', m: 'pen' }); g.A(692, 178, 712, 192, { c: 's-pen s-dash', m: 'pen' });
  // H⁺
  g.T(135, 410, '2 H₂O → O₂', { s: 's', b: true }); g.L(135, 434, '4 H⁺', { s: 's', b: true, c: 'red', alts: ['4', '4H+'] });
  g.A(236, 132, 236, 258, { c: 's-red', m: 'red' }); g.L(244, 128, '4 H⁺', { a: 's', s: 's', b: true, c: 'red', alts: ['4', '4H+'] });
  g.A(318, 370, 318, 446, { c: 's-red', m: 'red' }); g.L(310, 466, '4 H⁺', { a: 'e', s: 's', b: true, c: 'red', alts: ['4', '4H+'] });
  g.A(390, 118, 390, 446, { c: 's-red', m: 'red' }); g.L(398, 114, '4 H⁺ 펌핑', { a: 's', s: 's', b: true, c: 'red', alts: ['4', '4H+', '4 H+ 펌핑'] });
  g.A(928, 118, 884, 178, { c: 's-red', m: 'red' }); g.L(934, 114, '2 H⁺', { a: 's', s: 's', b: true, c: 'red', alts: ['2', '2H+'] });
  g.A(1080, 470, 1080, 120, { c: 's-red', m: 'red' }); g.L(1070, 488, '12 H⁺', { a: 'e', s: 's', b: true, c: 'red', alts: ['12', '12H+'] });
  // 정리
  g.R(30, 508, 1060, 66, { r: 14, c: 's-ink f-paper' });
  g.T(560, 534, 'lumen에 쌓인 H⁺ = 물에서 + cytochrome bf에서 (QH₂ 산화 + 펌핑)', { b: true, s: 's' });
  g.T(560, 558, 'stroma에서 쓴 H⁺ = lumen으로 간 것 + NADPH에 든 것 · 광합성은 H⁺ 4개당 ATP 1', { s: 's', c: 'mute' });
}, '물 2분자 기준으로 셉니다. pump는 cytochrome bf 하나뿐이고, PS II는 물이 쪼개지며 H⁺를 lumen에 내놓을 뿐 pump가 아닙니다. PS I은 NADPH만 만듭니다.');

/* 20. Mitochondria vs chloroplast */
def('compare', 'Mitochondria vs chloroplast: proton gradient 비교', 1100, 520, (g) => {
  g.P('M550 40 V500', { c: 's-mute s-dash', dd: false });
  // 왼쪽: mitochondria
  g.T(275, 30, 'mitochondria · oxidative phosphorylation', { b: true });
  g.L(40, 76, 'intermembrane space', { a: 's', s: 's', b: true, c: 'mute', alts: ['intermembrane'] });
  g.MEM(40, 190, 470, 80);
  g.L(40, 330, 'matrix', { a: 's', s: 's', b: true, c: 'mute' });
  [[70, 'I'], [170, 'III'], [270, 'IV']].forEach(([x, t]) => { g.R(x, 172, 70, 116, { r: 14, c: 's-ink f-sheet' }); g.T(x + 35, 238, t, { disp: true, s: 'xl' }); g.A(x + 35, 168, x + 35, 112, { c: 's-red', m: 'red' }); });
  g.T(205, 96, 'H⁺ pumping out', { s: 's', b: true, c: 'red' });
  g.R(418, 194, 44, 72, { r: 8, c: 's-ink f-sheet' }); g.R(434, 266, 12, 28, { r: 3, c: 's-ink f-sheet' });
  g.E(440, 326, 46, 30, { c: 's-ink f-lsoft' }); g.L(440, 331, 'F1', { b: true, alts: ['F1 (matrix 쪽)'] });
  g.A(492, 112, 492, 300, { c: 's-red', m: 'red' }); g.T(500, 116, 'H⁺', { a: 's', s: 's', b: true, c: 'red' });
  g.T(440, 384, 'ATP는 matrix에서', { s: 's', b: true }); g.T(440, 402, '→ translocase · 셔틀이 필요', { s: 's', c: 'mute' });
  g.T(275, 456, '에너지원: NADH · FADH₂ 산화', { s: 's' });
  g.T(250, 484, 'ATP 1개당 H⁺', { a: 'e', s: 's' }); g.L(260, 484, '약 3', { a: 's', s: 's', b: true, alts: ['3'] });
  // 오른쪽: chloroplast
  g.T(825, 30, 'chloroplast · 광합성', { b: true });
  g.L(590, 76, 'stroma', { a: 's', s: 's', b: true, c: 'mute' });
  g.MEM(590, 190, 470, 80);
  g.L(590, 330, 'thylakoid lumen', { a: 's', s: 's', b: true, c: 'mute', alts: ['lumen', 'thylakoid space'] });
  g.R(608, 172, 80, 116, { r: 14, c: 's-ink f-sheet' }); g.T(648, 236, 'PS II', { s: 's', b: true });
  badge(g, 606, 150, 'pump 아님', 'red');
  g.A(634, 292, 634, 352, { c: 's-red', m: 'red' }); g.T(642, 368, '물 → O₂ + H⁺', { a: 's', s: 's' });
  g.R(708, 172, 112, 116, { r: 14, c: 's-ink f-sheet' }); g.L(764, 236, 'cytochrome bf', { s: 's', b: true, alts: ['cytochrome b6f', 'bf'] });
  g.A(800, 118, 800, 352, { c: 's-red', m: 'red' }); g.T(792, 114, 'H⁺ pumping in', { a: 'e', s: 's', b: true, c: 'red' });
  g.R(840, 172, 80, 116, { r: 14, c: 's-ink f-sheet' }); g.T(880, 236, 'PS I', { s: 's', b: true });
  g.A(880, 168, 880, 126, { c: 's-pen', m: 'pen' }); g.T(880, 112, 'NADPH', { s: 's', b: true, c: 'pen' });
  g.R(960, 194, 44, 72, { r: 8, c: 's-ink f-sheet' }); g.R(976, 166, 12, 28, { r: 3, c: 's-ink f-sheet' });
  g.E(982, 136, 46, 30, { c: 's-ink f-lsoft' }); g.L(982, 141, 'CF1', { b: true, alts: ['CF1 (stroma 쪽)'] });
  g.A(1040, 352, 1040, 126, { c: 's-red', m: 'red' }); g.T(1046, 368, 'H⁺', { a: 's', s: 's', b: true, c: 'red' });
  g.T(982, 70, 'ATP · NADPH 모두 여기서', { s: 's', b: true }); g.T(982, 88, '→ Calvin cycle에 바로', { s: 's', c: 'mute' });
  g.T(825, 456, '에너지원: 빛', { s: 's' });
  g.T(800, 484, 'ATP 1개당 H⁺', { a: 'e', s: 's' }); g.L(810, 484, '4', { a: 's', s: 's', b: true });
}, '구조는 거의 같고 막이 뒤집혀 있을 뿐입니다. H⁺를 어느 쪽으로 보내고 ATP가 어디서 생기는지 비교하세요.');

/* 21. Jagendorf */
def('jagendorf', 'Jagendorf 실험: 어둠 속에서 pH 차이만으로 ATP', 1040, 440, (g) => {
  const xs = [140, 400, 660, 920];
  const beaker = (x, fill) => {
    g.R(x - 96, 150, 192, 186, { r: 26, c: fill, dd: false });
    g.P(`M${x - 100} 110 V306 Q${x - 100} 340 ${x - 66} 340 H${x + 66} Q${x + 100} 340 ${x + 100} 306 V110`, { c: 's-ink' });
  };
  const ves = (x, fill) => g.E(x, 246, 58, 42, { c: 's-ink ' + fill });
  // ① 산성 buffer에
  g.T(xs[0], 92, '① 산성 buffer에 담금', { s: 's', b: true }); beaker(xs[0], 'f-red'); ves(xs[0], 'f-sheet');
  g.L(xs[0], 251, 'pH 7', { b: true, alts: ['7'] }); g.L(xs[0], 318, 'pH 4', { s: 's', b: true, alts: ['4'] });
  // ② 평형
  g.T(xs[1], 92, '② 몇 시간 → 평형', { s: 's', b: true }); beaker(xs[1], 'f-red'); ves(xs[1], 'f-red');
  g.L(xs[1], 251, 'pH 4', { b: true, alts: ['4'] }); g.T(xs[1], 318, 'pH 4', { s: 's', b: true });
  // ③ 염기성 buffer로
  g.T(xs[2], 92, '③ 재빨리 염기성 buffer로', { s: 's', b: true }); beaker(xs[2], 'f-pen'); ves(xs[2], 'f-red');
  g.T(xs[2], 251, 'pH 4', { b: true }); g.L(xs[2], 318, 'pH 8', { s: 's', b: true, alts: ['8'] });
  g.A(xs[2] + 50, 226, xs[2] + 84, 204, { c: 's-red', m: 'red' }); g.A(xs[2] - 50, 226, xs[2] - 84, 204, { c: 's-red', m: 'red' }); g.T(xs[2] + 92, 194, 'H⁺', { a: 'e', s: 's', b: true, c: 'red' });
  // ④ 어둠에서 ATP
  g.T(xs[3], 92, '④ 빛이 없어도', { s: 's', b: true }); beaker(xs[3], 'f-pen'); ves(xs[3], 'f-sheet');
  g.R(xs[3] - 7, 190, 14, 18, { r: 3, c: 's-ink f-sheet' }); g.C(xs[3], 182, 14, { c: 's-ink f-lime' });
  g.A(xs[3], 262, xs[3], 166, { c: 's-red', m: 'red' });
  g.T(xs[3] + 22, 170, 'ADP + Pi →', { a: 's', s: 's' }); g.L(xs[3] + 22, 194, 'ATP', { a: 's', b: true, s: 'l' });
  g.T(xs[3], 300, 'gradient가 사라지며', { s: 's', c: 'mute' });
  for (let i = 0; i < 3; i++) g.A(xs[i] + 106, 246, xs[i + 1] - 106, 246);
  g.T(520, 392, '결론: pH(proton) gradient → proton-motive force → ATP synthase → ATP', { b: true });
  g.T(520, 416, '빛도 전자전달도 없이 · thylakoid membrane은 gradient를 유지할 수 있다', { s: 's', c: 'mute' });
}, 'Racker–Stoeckenius 실험이 pump(bacteriorhodopsin)로 gradient를 만들었다면, Jagendorf는 pump 없이 pH를 강제로 바꿨습니다.');

/* 22. PS I cyclic */
def('cyclicps1', 'PS I cyclic electron flow: NADPH 대신 ATP', 980, 470, (g) => {
  g.T(30, 40, 'stroma', { a: 's', b: true, c: 'mute' });
  g.MEM(30, 206, 920, 90);
  g.T(30, 356, 'thylakoid lumen', { a: 's', b: true, c: 'mute' });
  g.R(130, 180, 120, 142, { r: 18, c: 's-ink f-sheet' }); g.L(190, 256, 'cytochrome bf', { s: 's', b: true, alts: ['cytochrome b6f', 'bf'] });
  g.C(310, 370, 22, { c: 's-ink f-lime' }); g.L(310, 414, 'plastocyanin', { s: 's', b: true, alts: ['Pc'] });
  g.R(370, 176, 130, 150, { r: 18, c: 's-ink f-sheet' }); g.L(435, 256, 'PS I', { b: true, s: 'l', alts: ['photosystem I', 'PSI', 'P700'] });
  wave(g, 435, 40, 170); g.T(449, 62, 'photon', { a: 's', s: 's', b: true });
  g.C(570, 150, 22, { c: 's-ink f-lime' }); g.L(570, 112, 'ferredoxin', { s: 's', b: true, alts: ['Fd'] });
  g.R(620, 126, 170, 44, { r: 12, c: 's-mute f-paper s-dash', dd: false }); g.T(705, 153, 'ferredoxin-NADP⁺ reductase', { s: 's', c: 'mute' });
  g.P('M626 130 L784 166 M784 130 L626 166', { c: 's-red' }); g.T(705, 108, 'NADP⁺가 없음 → NADPH 못 만듦', { s: 's', b: true, c: 'red' });
  g.A(552, 136, 250, 176, { c: 's-pen', m: 'pen', bend: -60 }); g.T(262, 92, 'e⁻가 cytochrome bf로 (alternative route)', { s: 's', b: true, c: 'pen' });
  g.A(212, 324, 288, 360, { c: 's-pen s-dash', m: 'pen' }); g.A(330, 356, 372, 318, { c: 's-pen s-dash', m: 'pen' }); g.A(482, 178, 550, 154, { c: 's-pen', m: 'pen' });
  g.A(168, 124, 168, 404, { c: 's-red', m: 'red' }); g.T(176, 120, 'H⁺ 펌핑', { a: 's', s: 's', b: true, c: 'red' });
  g.R(820, 210, 50, 82, { r: 8, c: 's-ink f-sheet' }); g.R(838, 172, 14, 38, { r: 3, c: 's-ink f-sheet' });
  g.E(845, 140, 52, 34, { c: 's-ink f-lsoft' }); g.T(845, 136, 'CF1', { s: 's', b: true }); g.T(845, 154, '→ ATP', { s: 's', b: true });
  g.A(906, 420, 906, 120, { c: 's-red', m: 'red' });
  g.T(490, 450, 'photon 4 → H⁺ 8 → ATP 2 (2 photon/ATP) · PS II를 안 쓰니 O₂도 안 나옴', { s: 's', b: true });
}, 'ferredoxin-NADP⁺ reductase가 전자를 못 받거나 NADP⁺가 없을 때만 일어나는 특수한 경우입니다. 세균의 cyclic flow와 헷갈리지 마세요.');

/* 23. Calvin cycle 3단계 */
def('calvin3', 'Calvin cycle 3단계', 920, 610, (g) => {
  const cx = 460, cy = 310, R = 200;
  g.ARC(cx, cy, R, -78, 18); g.ARC(cx, cy, R, 42, 138); g.ARC(cx, cy, R, 162, 258);
  [[-90, 'C5'], [30, 'C3'], [150, 'C3']].forEach(([a, t]) => { const [x, y] = g.pt(cx, cy, a, R); g.C(x, y, 30, { c: 's-ink f-lime' }); g.T(x, y + 6, t, { disp: true, s: 'l' }); });
  g.L(460, 64, 'ribulose 1,5-bisphosphate', { b: true });
  g.L(680, 414, '3-phosphoglycerate', { a: 's', b: true });
  g.L(240, 414, 'glyceraldehyde 3-phosphate', { a: 'e', b: true, alts: ['GAP'] });
  g.T(694, 180, '①', { a: 'e', b: true }); g.L(702, 180, 'fixation', { a: 's', b: true });
  g.T(420, 594, '②', { a: 'e', b: true }); g.L(428, 594, 'reduction', { a: 's', b: true });
  g.T(158, 180, '③', { a: 's', b: true }); g.L(150, 180, 'regeneration', { a: 'e', b: true });
  g.A(740, 96, 616, 160, { c: 's-ink', m: 'ink' }); g.T(748, 92, 'CO₂', { a: 's', b: true, s: 'l' });
  g.L(570, 230, 'rubisco', { b: true, c: 'pen', alts: ['ribulose 1,5-bisphosphate carboxylase/oxygenase'] });
  g.T(706, 216, '불안정한 C6 → C3 × 2', { a: 's', s: 's', c: 'mute' });
  g.L(590, 556, 'ATP', { s: 's', b: true, c: 'pen' }); g.A(584, 542, 566, 504, { c: 's-pen', m: 'pen' });
  g.L(330, 556, 'NADPH', { s: 's', b: true, c: 'pen' }); g.A(338, 542, 356, 504, { c: 's-pen', m: 'pen' });
  g.T(320, 254, 'ATP', { s: 's', b: true, c: 'pen' }); g.A(304, 254, 270, 238, { c: 's-pen', m: 'pen' });
  g.A(262, 436, 186, 500, { c: 's-ok', m: 'ok' }); g.T(176, 512, 'hexose', { a: 'e', b: true, c: 'ok' }); g.T(176, 532, '(2바퀴)', { a: 'e', s: 's', c: 'ok' });
  g.T(460, 304, 'Calvin cycle', { disp: true, s: 'xl' }); g.T(460, 330, 'chloroplast stroma', { s: 's', c: 'mute' });
}, 'CO₂ 하나가 C5에 붙으면 불안정한 C6가 곧 C3 둘로 쪼개집니다. 이 3단계 그림만 그리면 부족하고, C6 + C3 → C5와 두 바퀴 계산까지 써야 합니다.');

/* 24. Rubisco */
def('rubisco', 'Rubisco: CO₂를 붙이는 메커니즘', 1000, 430, (g) => {
  g.L(130, 84, 'ribulose 1,5-bisphosphate', { b: true, alts: ['RuBP'] }).T(130, 104, '(C5)', { s: 's', c: 'mute' });
  g.A(242, 80, 340, 80); g.T(291, 68, '− H⁺', { s: 's', b: true });
  g.L(400, 84, 'enediolate', { b: true });
  g.A(448, 80, 600, 80); g.T(524, 68, '+ CO₂ (C2에)', { s: 's', b: true, c: 'pen' });
  g.L(790, 76, '2-carboxy-3-keto-\narabinitol 1,5-bisphosphate', { b: true, alts: ['2-carboxy-3-ketoarabinitol 1,5-bisphosphate'] });
  g.A(790, 116, 790, 196); g.T(802, 156, '+ H₂O → 가운데서 끊어짐', { a: 's', s: 's' });
  g.T(790, 222, '3-phosphoglycerate × 2', { b: true }); g.T(790, 242, '(같은 물질 두 분자)', { s: 's', c: 'mute' });
  g.R(40, 144, 420, 120, { r: 16, c: 's-ink f-paper' }); g.T(250, 172, 'rubisco active site', { b: true });
  g.L(150, 208, 'Mg²⁺', { b: true, s: 'l', alts: ['Mg2+', 'Mg'] }); g.T(220, 208, '+', { b: true }); g.L(310, 208, 'carbamate', { b: true });
  g.T(250, 244, 'ribulose 1,5-bisphosphate carboxylase/oxygenase', { s: 's', c: 'mute' });
  g.T(640, 290, 'ΔG°′', { a: 'e', s: 's' }); g.L(650, 290, '−51.9 kJ/mol', { a: 's', b: true, alts: ['-51.9', '−51.9'] });
  g.R(40, 318, 920, 92, { r: 16, c: 's-red f-red', dd: false });
  g.T(60, 346, 'oxygenase (catalytic imperfection): 가끔 CO₂ 대신 O₂', { a: 's', b: true, c: 'red' });
  const t = 'ribulose 1,5-bisphosphate + O₂ → 3-phosphoglycerate +';
  g.T(60, 378, t, { a: 's' }); const x2 = 60 + measure(t, 13) + 10;
  g.L(x2, 378, 'phosphoglycolate', { a: 's', b: true, c: 'red' });
  g.T(x2 + measure('phosphoglycolate', 13, true) + 10, 378, '(C2) → glycolate → glyoxylate → glycine', { a: 's', s: 's', c: 'mute' });
}, '반응성이 없는 CO₂를 붙일 수 있는 것은 active site에 있는 두 가지 덕분입니다. 반응은 크게 내리막(exergonic)입니다.');

/* 25. Photorespiration → 아미노산 */
def('photoresp', 'Oxygenase에서 아미노산까지 (photorespiration)', 1060, 420, (g) => {
  g.T(40, 84, 'ribulose 1,5-bisphosphate', { a: 's', b: true });
  g.A(216, 80, 326, 80, { c: 's-red', m: 'red' }); g.T(258, 68, '+', { a: 'e', s: 's', b: true, c: 'red' }); g.L(264, 68, 'O₂', { a: 's', s: 's', b: true, c: 'red', alts: ['O2'] });
  g.L(420, 84, 'phosphoglycolate', { b: true }); g.T(420, 104, '(C2) + 3-phosphoglycerate', { s: 's', c: 'mute' });
  g.A(482, 80, 590, 80); g.T(536, 68, '− Pi', { s: 's' });
  g.L(650, 84, 'glycolate', { b: true });
  g.A(694, 80, 800, 80); g.T(747, 68, '+ O₂ − H₂O₂', { s: 's' });
  g.L(870, 84, 'glyoxylate', { b: true });
  g.A(870, 100, 870, 196); g.T(882, 150, '+ 아미노기', { a: 's', s: 's' });
  g.L(870, 224, 'glycine', { b: true });
  g.A(830, 220, 640, 220); g.T(735, 208, 'glycine 2개', { s: 's' });
  g.L(590, 224, 'serine', { b: true }); g.T(590, 246, '+ CO₂ + NH₄⁺', { s: 's', c: 'mute' });
  g.A(590, 256, 590, 330); g.T(602, 294, 'NH₄⁺ + glutamate', { a: 's', s: 's' });
  g.L(590, 356, 'glutamine', { b: true });
  g.R(40, 160, 420, 130, { r: 16, c: 's-ink f-paper' });
  g.T(250, 190, 'rubisco의 catalytic imperfection', { b: true }); g.T(250, 216, 'CO₂ 대신 O₂가 들어가 C3 + C2', { s: 's' });
  g.T(250, 240, '→ chloroplast에서 일부 아미노산 합성', { s: 's' }); g.T(250, 266, '정상 경로가 아님 · 동물세포에는 없음', { s: 's', c: 'mute' });
}, '20장(Calvin cycle)과 24장(아미노산 생합성)을 잇는 문제로 예고된 경로입니다.');

/* 26. C6 + C3 → C5 */
def('regen', 'C6 + C3 → C5: ribulose 1,5-bisphosphate 재생', 1080, 560, (g) => {
  const seq = (y, parts, x0 = 48) => {
    let x = x0;
    for (const it of parts) {
      if (it === '+') { g.T(x + 9, y, '+', { b: true }); x += 22; continue; }
      if (it.arrow !== undefined) {
        const L = it.len || 120;
        g.A(x + 4, y - 5, x + L - 6, y - 5);
        if (it.arrow) (it.blank ? g.L : g.T)(x + L / 2, y - 16, it.arrow, { s: 's', b: true, c: 'pen', alts: it.alts || [] });
        x += L; continue;
      }
      const w = measure(it.t, 13, true);
      (it.blank ? g.L : g.T)(x + 6, y, it.t, { a: 's', b: true, alts: it.alts || [] });
      if (it.c) g.T(x + 6 + w / 2, y + 19, it.c, { s: 's', c: 'mute', mono: true });
      x += w + 14;
    }
  };
  const ys = [70, 160, 250, 340, 420, 510];
  ['①', '②', '③', '④', '', '⑤'].forEach((n, i) => n && g.T(22, ys[i], n, { b: true }));
  seq(ys[0], [{ t: 'fructose 6-phosphate', c: 'C6' }, '+', { t: 'glyceraldehyde 3-phosphate', c: 'C3' }, { arrow: 'transketolase', blank: true }, { t: 'erythrose 4-phosphate', c: 'C4', blank: true }, '+', { t: 'xylulose 5-phosphate', c: 'C5', blank: true }]);
  seq(ys[1], [{ t: 'erythrose 4-phosphate', c: 'C4' }, '+', { t: 'dihydroxyacetone phosphate', c: 'C3' }, { arrow: 'aldolase', blank: true, len: 100 }, { t: 'sedoheptulose 1,7-bisphosphate', c: 'C7', blank: true }, { arrow: '− Pi', len: 60 }, { t: 'sedoheptulose 7-phosphate', c: 'C7' }]);
  seq(ys[2], [{ t: 'sedoheptulose 7-phosphate', c: 'C7' }, '+', { t: 'glyceraldehyde 3-phosphate', c: 'C3' }, { arrow: 'transketolase' }, { t: 'ribose 5-phosphate', c: 'C5', blank: true }, '+', { t: 'xylulose 5-phosphate', c: 'C5' }]);
  seq(ys[3], [{ t: 'ribose 5-phosphate', c: 'C5' }, { arrow: 'phosphopentose isomerase', blank: true, len: 200 }, { t: 'ribulose 5-phosphate', c: 'C5', blank: true }]);
  seq(ys[4], [{ t: 'xylulose 5-phosphate × 2', c: 'C5' }, { arrow: 'phosphopentose epimerase', blank: true, len: 200 }, { t: 'ribulose 5-phosphate × 2', c: 'C5' }]);
  seq(ys[5], [{ t: 'ribulose 5-phosphate × 3' }, '+', { t: '3 ATP', blank: true, alts: ['3', 'ATP', 'ATP 3'] }, { arrow: '', len: 90 }, { t: 'ribulose 1,5-bisphosphate × 3', blank: true, alts: ['ribulose 1,5-bisphosphate', '3 ribulose 1,5-bisphosphate'] }]);
  g.P('M40 470 H1040', { c: 's-mute s-dash', dd: false });
  g.T(1040, 540, 'transketolase = 탄소 2개 · aldolase = 탄소 3개', { a: 'e', s: 's', b: true, c: 'pen' });
}, '탄소를 세면 6 + 3 + 3 + 3 = 15 = 5 × 3입니다. 처음 만들어진 C5들은 아직 CO₂ acceptor가 아니라서 두 단계를 더 거칩니다.');

/* 27. Calvin cycle 한 바퀴 계산 */
def('calvinfull', 'Calvin cycle 한 바퀴: ribulose 1,5-bisphosphate 3분자 기준', 980, 610, (g) => {
  const cx = 490, cy = 300, R = 190;
  g.ARC(cx, cy, R, -78, -12); g.ARC(cx, cy, R, 12, 78); g.ARC(cx, cy, R, 102, 168); g.ARC(cx, cy, R, 192, 258);
  const nodes = [[-90, '3', 'ribulose 1,5-bisphosphate (C5)'], [0, '6', '3-phosphoglycerate (C3)'], [90, '6', 'glyceraldehyde 3-phosphate (C3)'], [180, '5', 'glyceraldehyde 3-phosphate']];
  nodes.forEach(([a, n]) => { const [x, y] = g.pt(cx, cy, a, R); g.C(x, y, 30, { c: 's-ink f-lime' }); g.L(x, y + 7, n, { b: true, s: 'xl' }); });
  g.T(490, 62, nodes[0][2], { b: true });
  g.T(726, 305, nodes[1][2], { a: 's', b: true });
  g.T(490, 548, nodes[2][2], { b: true });
  g.T(254, 300, nodes[3][2], { a: 'e', b: true }); g.T(254, 320, '(재생에 씀)', { a: 'e', s: 's', c: 'mute' });
  g.A(700, 120, 630, 168); g.L(708, 116, '3 CO₂', { a: 's', b: true, alts: ['3', '3CO2'] });
  g.A(770, 470, 636, 438, { c: 's-pen', m: 'pen' }); g.L(778, 466, '6 ATP', { a: 's', b: true, c: 'pen', alts: ['6'] }); g.L(778, 490, '6 NADPH', { a: 's', b: true, c: 'pen', alts: ['6'] });
  g.A(230, 112, 340, 162, { c: 's-pen', m: 'pen' }); g.L(222, 108, '3 ATP', { a: 'e', b: true, c: 'pen', alts: ['3'] });
  g.A(352, 438, 250, 500, { c: 's-ok', m: 'ok' }); g.L(60, 522, '1', { a: 's', b: true, s: 'l', c: 'ok' }); g.T(80, 522, 'glyceraldehyde 3-phosphate가 남음', { a: 's', b: true, c: 'ok' });
  g.T(490, 286, 'triose phosphate 1개가 남는다', { s: 's', b: true });
  g.L(490, 314, '2바퀴', { b: true, s: 'l', alts: ['2', '두 바퀴', '2 바퀴'] }); g.T(490, 338, '돌아야 hexose 1개', { s: 's' });
}, '한 바퀴에 고정되는 CO₂와 드는 ATP · NADPH를 세어 보세요. 남은 C3가 모여야 hexose가 됩니다.');

/* 28. C4 pathway */
def('c4', 'C4 pathway: mesophyll에서 bundle-sheath로 CO₂ 나르기', 1040, 500, (g) => {
  g.R(40, 70, 440, 340, { r: 30, c: 's-ink f-paper' }); g.T(260, 100, 'mesophyll cell', { b: true, c: 'mute' });
  g.R(560, 70, 440, 340, { r: 30, c: 's-ink f-lsoft' }); g.T(780, 100, 'bundle-sheath cell', { b: true, c: 'mute' });
  g.L(220, 164, 'phosphoenolpyruvate', { b: true, alts: ['PEP'] }); g.T(220, 182, '(C3)', { s: 's', c: 'mute' });
  g.A(220, 192, 220, 238); g.A(14, 214, 206, 214, { c: 's-pen', m: 'pen' }); g.T(18, 202, 'CO₂', { a: 's', b: true, c: 'pen' });
  g.L(220, 262, 'oxaloacetate', { b: true }); g.T(220, 280, '(C4)', { s: 's', c: 'mute' });
  g.A(220, 290, 220, 330); g.T(232, 312, 'NADPH', { a: 's', s: 's', c: 'mute' });
  g.L(220, 356, 'malate', { b: true });
  g.A(266, 352, 666, 352); g.T(520, 340, '채널', { s: 's', c: 'mute' });
  g.T(700, 356, 'malate', { b: true });
  g.A(700, 334, 700, 182);
  g.L(700, 164, 'pyruvate', { b: true });
  g.A(712, 258, 812, 258, { c: 's-pen', m: 'pen' }); g.T(760, 246, 'CO₂', { b: true, c: 'pen' });
  g.C(880, 258, 62, { c: 's-ink f-sheet' }); g.L(880, 263, 'Calvin cycle', { b: true });
  g.A(660, 160, 320, 160); g.T(490, 146, '+ ATP → AMP + 2 Pi', { s: 's', b: true });
  g.R(40, 428, 960, 60, { r: 14, c: 's-ink f-sheet' });
  g.T(520, 452, 'CO₂ 1개 운반: CO₂(mesophyll) + ATP + 2 H₂O → CO₂(bundle-sheath) + AMP + 2 Pi + 2 H⁺', { s: 's', b: true });
  const t = 'hexose 1개 = CO₂ 6개 → ATP 18 + 6 =';
  g.T(520, 476, t, { a: 'e', s: 's' }); g.L(530, 476, '24', { a: 's', b: true }); g.T(560, 476, '(교수 기준 · 슬라이드 식은 30)', { a: 's', s: 's', c: 'mute' });
}, '이것을 빼고 Calvin cycle을 쓰면 10점 만점에 6.7점이라고 했습니다. 총 ATP는 슬라이드 식이 아니라 교수 기준으로 씁니다.');

/* 29. Nitrogenase complex */
def('nitrogenase', 'Nitrogenase complex: N₂를 NH₃로', 980, 420, (g) => {
  g.C(100, 150, 36, { c: 's-ink f-lime' }); g.L(100, 155, 'ferredoxin', { s: 's', b: true, alts: ['Fd', 'reduced ferredoxin'] });
  g.T(100, 206, '환원형', { s: 's', c: 'mute' }); g.T(100, 224, '(광합성 · 호흡에서)', { s: 's', c: 'mute' });
  g.A(140, 150, 230, 150, { c: 's-pen', m: 'pen' }); g.L(185, 136, '8 e⁻', { s: 's', b: true, c: 'pen', alts: ['8', '8e-', '8 e-'] });
  g.R(236, 100, 170, 100, { r: 18, c: 's-ink f-sheet' }); g.L(321, 155, 'reductase', { b: true });
  g.T(321, 232, 'ATP → ADP + Pi', { s: 's', b: true, c: 'red' }); g.L(321, 256, '16 ATP', { s: 's', b: true, c: 'red', alts: ['16'] });
  g.A(410, 150, 500, 150, { c: 's-pen', m: 'pen' });
  g.R(506, 100, 170, 100, { r: 18, c: 's-ink f-lsoft' }); g.L(591, 155, 'nitrogenase', { b: true });
  g.T(591, 50, 'N₂ (삼중결합 940 kJ/mol)', { s: 's', b: true }); g.A(591, 60, 591, 96);
  g.A(680, 150, 770, 150);
  g.L(840, 146, '2 NH₃', { b: true, s: 'l', alts: ['2NH3', 'NH3', '2 NH3', 'ammonia'] }); g.T(840, 172, '+', { b: true }); g.L(840, 198, 'H₂', { b: true, s: 'l', alts: ['H2'] });
  g.A(660, 112, 752, 66, { c: 's-red', m: 'red' }); g.T(760, 60, 'O₂가 전자를 가로챔 → H₂O', { a: 's', s: 's', b: true, c: 'red' });
  g.R(40, 300, 900, 96, { r: 16, c: 's-ink f-paper' });
  g.T(490, 330, 'ATP의 역할: activation barrier를 낮춰 kinetically feasible하게 (favorable하게 만드는 게 아님)', { s: 's', b: true });
  g.T(490, 356, 'O₂와 N₂가 전자를 놓고 경쟁 → O₂가 적은 콩과 식물 뿌리(뿌리혹) 속에서 Rhizobium이 고정', { s: 's' });
  g.T(490, 380, '원리상은 전자 6개 반응 (실제로는 더 듦)', { s: 's', c: 'mute' });
}, 'N₂ 1 mol을 NH₃ 2분자로 바꾸는 데 드는 ferredoxin과 ATP 수를 세어 보세요(1111 예상 문제).');

/* 30. NH₄⁺ 동화 효소 3개 */
def('glnenz', 'NH₄⁺ 동화: 효소 3개', 1060, 470, (g) => {
  const row = (y, enz, rx, note, noteBlank) => {
    g.R(40, y - 46, 660, 96, { r: 16, c: 's-ink f-sheet' });
    g.L(60, y - 18, enz, { a: 's', b: true, c: 'pen' });
    g.T(60, y + 10, rx, { a: 's', s: 's' });
    if (noteBlank) { g.T(60, y + 34, note, { a: 's', s: 's', c: 'mute' }); g.L(60 + measure(note, 11.5) + 8, y + 34, noteBlank, { a: 's', s: 's', b: true }); }
    else g.T(60, y + 34, note, { a: 's', s: 's', c: 'mute' });
  };
  row(80, 'glutamate dehydrogenase', 'NH₄⁺ + α-ketoglutarate + NADPH + H⁺ ⇌ glutamate + NADP⁺ + H₂O', 'reductive amination · 한 단계');
  row(200, 'glutamine synthetase', 'NH₄⁺ + glutamate + ATP → glutamine + ADP + Pi + H⁺', 'ATP가 곁사슬 carboxyl을 인산화한 중간체:', 'acyl-phosphate');
  row(320, 'glutamate synthase', 'α-ketoglutarate + glutamine + NADPH + H⁺ → 2 glutamate + NADP⁺', '대부분의 원핵생물 · NH₄⁺가 부족할 때 위의 효소와 이어서');
  // 오른쪽: NH₄⁺가 부족할 때의 순환
  g.T(900, 70, 'glutamate', { b: true });
  g.A(930, 84, 990, 230); g.T(976, 150, '+ NH₄⁺, ATP', { a: 's', s: 's' });
  g.T(1000, 254, 'glutamine', { b: true });
  g.A(960, 258, 846, 258); g.T(903, 282, '+ α-ketoglutarate, NADPH', { s: 's' });
  g.T(800, 254, '2 glutamate', { b: true });
  g.A(808, 236, 878, 86); g.T(822, 150, '하나는 다시', { a: 'e', s: 's', c: 'mute' });
  g.T(900, 330, '합: NH₄⁺ 1개로 glutamate 1개', { s: 's', b: true }); g.T(900, 350, '(ATP 1 · NADPH 1)', { s: 's', c: 'mute' });
  g.T(530, 448, 'glutamate · glutamine = NH₄⁺를 처음 받는 acceptor이자 다른 아미노산에 아미노기를 주는 donor', { s: 's', b: true });
}, '“glutamate 생합성을 설명하라”에 효소 하나만 쓰면 반점입니다. 세 효소의 반응식과 차이를 모두 씁니다.');

/* 31. 탄소 뼈대 6 family */
def('families', '탄소 뼈대 6 family', 1080, 470, (g) => {
  const fam = (x, y, pre, src, aas, o = {}) => {
    const h = o.two ? 84 : 64;
    g.R(x, y - h / 2, 236, h, { r: 14, c: 's-ink f-lsoft' });
    if (o.two) { g.L(x + 118, y - 14, pre[0], { b: true, alts: o.alts0 || [] }); g.T(x + 118, y + 6, '+', { b: true, s: 's' }); g.L(x + 118, y + 26, pre[1], { b: true }); }
    else g.L(x + 118, y - 2, pre, { b: true, alts: o.alts || [] });
    g.T(x + 118, y + h / 2 + 16, src, { s: 's', c: 'mute' });
    g.A(x + 242, y, x + 282, y);
    g.T(x + 290, y, aas, { a: 's', s: 's', b: true });
  };
  fam(30, 80, 'oxaloacetate', 'citric acid cycle', 'aspartate → asparagine · methionine\nthreonine · lysine\n(threonine → isoleucine)');
  fam(30, 230, 'pyruvate', 'glycolysis', 'alanine · valine · leucine');
  fam(30, 370, 'ribose 5-phosphate', 'pentose phosphate pathway', 'histidine');
  fam(560, 80, ['phosphoenolpyruvate', 'erythrose 4-phosphate'], 'glycolysis + pentose phosphate pathway', 'phenylalanine\ntyrosine · tryptophan', { two: true });
  fam(560, 240, 'α-ketoglutarate', 'citric acid cycle', 'glutamate → glutamine\nproline · arginine', { alts: ['alpha-ketoglutarate'] });
  fam(560, 370, '3-phosphoglycerate', 'glycolysis', 'serine → cysteine · glycine');
  g.T(540, 456, '사람: nonessential 11 (짧은 반응, 예외 arginine) · essential 9 (여러 단계, 식사로)', { s: 's', c: 'mute' });
}, '아미노산의 탄소 뼈대는 glycolysis · citric acid cycle · pentose phosphate pathway의 중간물질 여섯에서 옵니다.');

/* 32. Glutamate → proline · arginine */
def('glufam', 'Glutamate에서 proline · arginine으로', 1060, 540, (g) => {
  g.T(40, 74, 'α-ketoglutarate', { a: 's', b: true });
  g.A(156, 70, 262, 70); g.T(209, 58, '+ 아미노기', { s: 's' });
  g.L(318, 74, 'glutamate', { b: true });
  g.A(380, 70, 520, 70); g.T(450, 58, 'ATP · NADPH', { s: 's' });
  g.L(650, 74, 'glutamic γ-semialdehyde', { b: true, alts: ['glutamic gamma-semialdehyde', 'glutamate semialdehyde'] });
  g.A(600, 92, 470, 176); g.T(510, 118, '고리화 (− H₂O)', { a: 'e', s: 's' });
  g.L(380, 200, 'Δ1-pyrroline 5-carboxylate', { b: true, alts: ['D1-pyrroline 5-carboxylate', 'pyrroline 5-carboxylate', 'pyrroline-5-carboxylate'] });
  g.A(294, 196, 204, 196); g.T(249, 184, 'NADPH', { s: 's' });
  g.L(150, 200, 'proline', { b: true });
  g.A(700, 92, 752, 214); g.T(740, 150, 'transamination', { a: 's', s: 's' });
  const cx = 760, cy = 360, R = 120;
  g.ARC(cx, cy, R, -78, -12); g.ARC(cx, cy, R, 12, 78); g.ARC(cx, cy, R, 102, 168); g.ARC(cx, cy, R, 192, 258);
  g.L(760, 245, 'ornithine', { b: true, h: true });
  g.L(888, 365, 'citrulline', { a: 's', b: true, h: true });
  g.L(760, 485, 'argininosuccinate', { b: true, h: true });
  g.L(632, 365, 'arginine', { a: 'e', b: true, h: true });
  g.L(760, 366, 'urea cycle', { b: true });
  g.A(936, 216, 862, 268); g.L(936, 206, 'carbamoyl phosphate', { s: 's', b: true });
  g.A(966, 470, 862, 446); g.T(972, 474, '+ aspartate', { a: 's', s: 's', b: true });
  g.A(672, 452, 588, 500); g.T(580, 512, '− fumarate', { a: 'e', s: 's', b: true });
  g.A(672, 270, 594, 230); g.L(586, 226, 'urea', { a: 'e', s: 's', b: true });
  g.T(150, 330, 'arginine은 nonessential인데', { s: 's', c: 'mute' }); g.T(150, 348, '단계가 많은 예외', { s: 's', c: 'mute' });
}, '작년 기말 8번(α-ketoglutarate → arginine)입니다. 중간물질 하나에서 두 갈래로 갈라집니다.');

/* 33. THF */
def('thf', 'Tetrahydrofolate: one-carbon 운반체', 1000, 470, (g) => {
  g.R(40, 50, 250, 70, { r: 14, c: 's-ink f-lsoft' }); g.L(165, 92, 'pteridine', { b: true });
  g.R(330, 50, 250, 70, { r: 14, c: 's-ink f-sheet' }); g.L(455, 92, 'p-aminobenzoate', { b: true, alts: ['para-aminobenzoate'] });
  g.R(620, 50, 200, 70, { r: 14, c: 's-ink f-sheet' }); g.L(720, 92, 'glutamate', { b: true });
  g.P('M290 85 H330', { c: 's-ink' }); g.P('M580 85 H620', { c: 's-ink' });
  g.A(262, 152, 262, 124, { c: 's-pen', m: 'pen' }); g.L(262, 172, 'N5', { b: true, alts: ['N-5'] });
  g.A(312, 152, 312, 94, { c: 's-pen', m: 'pen' }); g.L(326, 172, 'N10', { a: 's', b: true, alts: ['N-10'] });
  g.T(60, 216, '산화 상태별 one-carbon 이름 5개', { a: 's', b: true });
  [['−CH₃', 'methyl'], ['−CH₂−', 'methylene'], ['−CH=', 'methenyl'], ['−CHO', 'formyl'], ['−CH=NH', 'formimino']].forEach(([f, n], i) => {
    const y = 256 + i * 36;
    g.T(80, y, f, { a: 's', b: true, mono: true }); g.L(200, y, n, { a: 's', b: true });
  });
  g.T(80, 446, 'CO₂ (완전 산화)는', { a: 's', s: 's' }); g.L(200, 446, 'biotin', { a: 's', b: true });
  g.R(520, 220, 440, 150, { r: 16, c: 's-ink f-paper' });
  g.T(740, 250, 'THF = 운반체이자 공급자', { b: true });
  g.T(740, 280, '받은 one-carbon을 산화 · 환원으로 모양을 바꿔', { s: 's' });
  g.T(740, 302, '다른 반응에 넘겨줌', { s: 's' });
  g.T(740, 336, '“이름을 꼭 외워야 돼요” (1118)', { s: 's', c: 'mute' });
}, '구조는 세 부분이고, one-carbon이 붙는 질소는 두 곳입니다. 완전히 산화된 one-carbon(CO₂)은 다른 운반체가 나릅니다.');

/* 34. Serine → THF → activated methyl cycle → cysteine */
def('methyl', 'Serine → THF → activated methyl cycle → cysteine', 1080, 560, (g) => {
  g.T(150, 60, 'serine + THF', { b: true });
  g.A(150, 72, 150, 124); g.T(160, 96, '→', { a: 's', s: 's' }); g.L(178, 96, 'glycine', { a: 's', s: 's', b: true });
  g.L(150, 146, 'N5,N10-methylene-THF', { b: true, alts: ['N5,N10-methylenetetrahydrofolate', 'methylene-THF', 'methylenetetrahydrofolate'] });
  g.A(150, 160, 150, 222); g.L(162, 194, 'NADPH', { a: 's', s: 's', b: true, c: 'pen' });
  g.L(150, 246, 'N5-methyl-THF', { b: true, alts: ['N5-methyltetrahydrofolate', 'methyl-THF'] });
  const cx = 600, cy = 280, R = 150;
  g.ARC(cx, cy, R, -78, -12); g.ARC(cx, cy, R, 12, 78); g.ARC(cx, cy, R, 102, 168); g.ARC(cx, cy, R, 192, 258);
  g.L(600, 135, 'methionine', { b: true, h: true });
  g.L(758, 285, 'S-adenosylmethionine', { a: 's', b: true, h: true, alts: ['SAM'] });
  g.L(600, 435, 'S-adenosylhomocysteine', { b: true, h: true, alts: ['SAH'] });
  g.L(442, 285, 'homocysteine', { a: 'e', b: true, h: true });
  g.L(600, 286, 'activated methyl cycle', { b: true });
  g.A(800, 110, 716, 170, { c: 's-pen', m: 'pen' }); g.L(808, 106, 'ATP', { a: 's', s: 's', b: true, c: 'pen' }); g.T(842, 106, '→ PPi + Pi', { a: 's', s: 's', c: 'mute' });
  g.A(714, 392, 806, 444); g.T(812, 452, 'CH₃ → acceptor (메틸화)', { a: 's', s: 's', b: true });
  g.A(486, 392, 412, 446); g.T(404, 456, '− adenosine', { a: 'e', s: 's' });
  g.A(234, 240, 486, 176, { c: 's-pen', m: 'pen', bend: -14 }); g.T(366, 186, 'methyl을 주고 THF로', { s: 's', c: 'pen' });
  g.A(410, 306, 300, 404); g.T(372, 362, '+ serine', { a: 's', s: 's', b: true });
  g.L(312, 382, 'cystathionine β-synthase', { a: 'e', s: 's', b: true, c: 'pen', alts: ['cystathionine b-synthase', 'cystathionine beta-synthase'] });
  g.L(252, 428, 'cystathionine', { b: true });
  g.A(252, 442, 252, 484);
  g.L(252, 506, 'cysteine', { b: true }); g.T(252, 528, '+ α-ketobutyrate + NH₄⁺', { s: 's', c: 'mute' });
}, 'cysteine의 뼈대는 serine이고, 황은 methyl cycle의 중간물질이 줍니다. 슬라이드에 없는 THF ↔ methyl cycle 연결을 직접 이어 써야 합니다.');

/* 35. Shikimate → chorismate → Phe · Tyr */
def('shikimate', 'Shikimate → chorismate → phenylalanine · tyrosine', 1060, 520, (g) => {
  g.L(118, 54, 'phosphoenolpyruvate', { b: true, alts: ['PEP'] }); g.T(215, 54, '+', { b: true }); g.L(318, 54, 'erythrose 4-phosphate', { b: true });
  g.T(118, 74, 'glycolysis', { s: 's', c: 'mute' }); g.T(318, 74, 'pentose phosphate pathway', { s: 's', c: 'mute' });
  g.A(215, 86, 215, 116);
  g.L(215, 140, '3-deoxy-arabino-heptulosonate 7-phosphate', { b: true, alts: ['DAHP', '3-deoxyarabinoheptulosonate 7-phosphate'] }); g.T(215, 158, '(C7)', { s: 's', c: 'mute' });
  g.A(215, 168, 215, 196); g.T(215, 214, '3-dehydroquinate', { s: 's' });
  g.A(215, 224, 215, 250); g.T(215, 268, '3-dehydroshikimate', { s: 's' });
  g.A(215, 278, 215, 306); g.T(227, 294, 'NADPH', { a: 's', s: 's', c: 'mute' });
  g.L(215, 330, 'shikimate', { b: true, s: 'l' }); g.T(215, 350, '(C7)', { s: 's', c: 'mute' });
  g.A(276, 326, 520, 58, { bend: -70 }); g.T(410, 200, '+ ATP', { a: 's', s: 's', b: true });
  g.T(600, 60, 'shikimate 3-phosphate', { b: true });
  g.A(600, 72, 600, 104); g.T(612, 90, '+ 처음 재료(C3) 하나 더', { a: 's', s: 's' });
  g.L(600, 128, '5-enolpyruvylshikimate 3-phosphate', { b: true });
  g.A(600, 140, 600, 172); g.T(612, 156, '− Pi', { a: 's', s: 's' });
  g.L(600, 196, 'chorismate', { b: true, s: 'l' }); g.T(600, 216, '(C10)', { s: 's', c: 'mute' });
  g.A(664, 192, 820, 192); g.T(828, 196, 'anthranilate → … → tryptophan', { a: 's', s: 's', b: true });
  g.A(600, 228, 600, 262);
  g.L(600, 286, 'prephenate', { b: true });
  g.A(570, 298, 446, 360); g.T(500, 318, '− CO₂ − H₂O', { a: 'e', s: 's' });
  g.A(630, 298, 756, 360); g.T(704, 318, '− CO₂ (NAD⁺로 산화)', { a: 's', s: 's' });
  g.L(420, 386, 'phenylpyruvate', { b: true });
  g.L(790, 386, 'p-hydroxyphenylpyruvate', { b: true, alts: ['4-hydroxyphenylpyruvate'] });
  g.A(420, 398, 420, 432); g.T(430, 416, 'transamination', { a: 's', s: 's' });
  g.A(790, 398, 790, 432); g.T(800, 416, 'transamination', { a: 's', s: 's' });
  g.L(420, 456, 'phenylalanine', { b: true, s: 'l' }); g.L(790, 456, 'tyrosine', { b: true, s: 'l' });
  g.T(605, 498, '두 산물의 차이: para 위치 OH 하나', { s: 's', b: true });
}, 'glycolysis와 pentose phosphate pathway의 중간물질에서 시작합니다. 구조식은 시험에 안 나오지만 이름과 흐름은 정확히.');

/* 36. Tryptophan */
def('trp', 'Tryptophan 생합성: chorismate에서 시작', 1000, 560, (g) => {
  const X = 300;
  g.T(X, 54, 'chorismate', { b: true, s: 'l' });
  g.A(X, 66, X, 104); g.T(X + 16, 84, '+', { a: 's', b: true }); g.L(X + 30, 84, 'glutamine', { a: 's', s: 's', b: true, c: 'pen' }); g.T(X + 100, 84, '(아미노기를 주고 glutamate로) · pyruvate가 나감', { a: 's', s: 's', c: 'mute' });
  g.L(X, 129, 'anthranilate', { b: true, s: 'l' });
  g.A(X, 141, X, 179); g.T(X + 16, 160, '+', { a: 's', b: true }); g.L(X + 30, 160, '5-phosphoribosyl-1-pyrophosphate', { a: 's', s: 's', b: true, c: 'pen', alts: ['PRPP'] }); g.T(X + 250, 160, '− PPi', { a: 's', s: 's', c: 'mute' });
  g.T(X, 204, 'N-(5′-phosphoribosyl)anthranilate', { b: true });
  g.A(X, 216, X, 254); g.T(X + 16, 235, '재배열 (리보스 고리가 열림)', { a: 's', s: 's' });
  g.T(X, 279, '1-(o-carboxyphenylamino)-1-deoxyribulose 5-phosphate', { b: true });
  g.A(X, 291, X, 329); g.T(X + 16, 310, '− CO₂ − H₂O (오각형 고리를 새로 닫음)', { a: 's', s: 's' });
  g.L(X, 354, 'indole-3-glycerol phosphate', { b: true });
  g.A(X, 366, X, 404); g.T(X + 16, 385, '− glyceraldehyde 3-phosphate', { a: 's', s: 's' });
  g.L(X, 429, 'indole', { b: true, s: 'l' });
  g.A(X, 441, X, 479); g.T(X + 16, 460, '+', { a: 's', b: true }); g.L(X + 30, 460, 'serine', { a: 's', s: 's', b: true, c: 'pen' }); g.T(X + 80, 460, '(통째로)', { a: 's', s: 's', c: 'mute' });
  g.L(X, 504, 'tryptophan', { b: true, s: 'l' });
  g.R(660, 230, 310, 200, { r: 18, c: 's-ink f-paper' });
  g.T(815, 260, '특이점 3가지', { b: true });
  g.T(680, 296, '① chorismate에 아미노기가 바로', { a: 's', s: 's' }); g.T(680, 316, '   (Phe · Tyr는 마지막에 transamination)', { a: 's', s: 's', c: 'mute' });
  g.T(680, 350, '② 고리를 풀었다가 다시 만듦', { a: 's', s: 's' });
  g.T(680, 384, '③ 마지막에 아미노산 하나가 통째로', { a: 's', s: 's' });
}, '“기말고사 좀 어렵게 한번 내볼까?” 하며 예고한 경로입니다. 단계가 많으니 순서대로 외워 두세요.');

/* 37. Branched pathway 조절 */
def('branched', 'Branched pathway 조절 3가지', 1080, 480, (g) => {
  const inh = (x1, y1, x2, y2) => { g.P(`M${x1} ${y1}L${x2} ${y2}`, { c: 's-red' }); const a = Math.atan2(y2 - y1, x2 - x1), s = 9; g.P(`M${(x2 - Math.sin(a) * s).toFixed(1)} ${(y2 + Math.cos(a) * s).toFixed(1)}L${(x2 + Math.sin(a) * s).toFixed(1)} ${(y2 - Math.cos(a) * s).toFixed(1)}`, { c: 's-red' }); };
  g.P('M360 30 V440', { c: 's-mute s-dash', dd: false }); g.P('M720 30 V440', { c: 's-mute s-dash', dd: false });
  // ①
  g.T(185, 40, '① feedback inhibition and activation', { s: 's', b: true });
  g.T(110, 96, 'threonine', { b: true }); g.A(110, 108, 110, 168); g.L(122, 140, 'threonine deaminase', { a: 's', s: 's', b: true, c: 'pen' });
  g.T(110, 188, 'α-ketobutyrate', { s: 's', b: true }); g.A(110, 198, 110, 258); g.L(110, 280, 'isoleucine', { b: true });
  g.T(280, 96, 'pyruvate', { b: true }); g.A(280, 108, 280, 258); g.L(280, 280, 'valine', { b: true }); g.T(280, 300, '· leucine', { s: 's' });
  inh(62, 270, 62, 142); g.T(56, 210, '억제', { a: 'e', s: 's', b: true, c: 'red' });
  g.A(252, 266, 134, 150, { c: 's-ok', m: 'ok', bend: 26 }); g.T(232, 182, '활성화', { a: 's', s: 's', b: true, c: 'ok' });
  g.T(185, 350, '표적 효소 하나를 한 산물은 끄고', { s: 's', c: 'mute' }); g.T(185, 370, '다른 산물은 켜서 균형', { s: 's', c: 'mute' });
  // ②
  g.T(545, 40, '② enzyme multiplicity', { s: 's', b: true });
  g.T(545, 92, 'aspartate', { b: true }); g.A(545, 104, 545, 146);
  g.R(460, 148, 170, 44, { r: 12, c: 's-ink f-lsoft' }); g.L(545, 176, 'aspartokinase', { b: true });
  g.T(545, 214, 'catalytic domain 3개 (효소 하나)', { s: 's', c: 'mute' });
  g.A(545, 226, 545, 252); g.T(545, 270, 'aspartyl phosphate', { s: 's', b: true });
  g.A(530, 282, 456, 350); g.A(545, 282, 545, 350); g.A(560, 282, 634, 350);
  g.L(440, 372, 'threonine', { b: true }); g.L(545, 372, 'methionine', { b: true }); g.L(650, 372, 'lysine', { b: true });
  [440, 545, 650].forEach((x) => g.T(x, 394, '⊣ 자기 도메인', { s: 's', b: true, c: 'red' }));
  g.T(545, 428, '산물마다 일부씩 억제', { s: 's', c: 'mute' });
  // ③
  g.T(900, 40, '③ cumulative feedback inhibition', { s: 's', b: true });
  g.R(820, 80, 160, 44, { r: 12, c: 's-ink f-lsoft' }); g.L(900, 107, 'glutamine synthetase', { s: 's', b: true });
  g.T(900, 148, 'glutamine의 amide N로 만드는 산물', { s: 's', c: 'mute' });
  ['tryptophan', 'histidine', 'carbamoyl phosphate', 'glucosamine 6-phosphate', 'CTP', 'AMP'].forEach((t, i) => { g.T(790, 184 + i * 26, '⊣', { a: 'e', b: true, c: 'red' }); g.T(798, 184 + i * 26, t, { a: 's', s: 's' }); });
  g.T(900, 362, '각자 일부씩 줄이고', { s: 's', b: true, c: 'red' }); g.T(900, 382, '모두 붙어야 완전히 off', { s: 's', b: true, c: 'red' });
}, 'feedback inhibition은 비가역 반응(committed step)에서만 가능합니다. ②의 효소는 교과서와 달리 수업 기준(한 효소, 도메인 3개)으로 씁니다.');

/* 38. Deoxyribose 5′ · 3′ */
def('deoxyribose', 'Deoxyribose 탄소 번호와 5′ · 3′ end', 1020, 460, (g) => {
  g.P('M230 140 L316 202 L283 303 L177 303 L144 202 Z', { c: 's-ink f-lsoft' });
  g.C(230, 140, 14, { c: 's-ink f-sheet' }); g.T(230, 145, 'O', { b: true });
  g.L(332, 206, '1′', { a: 's', b: true, alts: ['1', "1'"] });
  g.L(296, 334, '2′', { a: 's', b: true, alts: ['2', "2'"] });
  g.L(164, 334, '3′', { a: 'e', b: true, alts: ['3', "3'"] });
  g.L(126, 206, '4′', { a: 'e', b: true, alts: ['4', "4'"] });
  g.P('M144 202 L98 138', { c: 's-ink' }); g.L(86, 136, '5′', { a: 'e', b: true, alts: ['5', "5'"] });
  g.P('M98 138 L98 84', { c: 's-ink' }); g.C(98, 70, 15, { c: 's-ink f-sheet' }); g.T(98, 75, 'P', { b: true }); g.L(124, 74, 'phosphate', { a: 's', s: 's', b: true });
  g.P('M316 202 L380 176', { c: 's-ink' }); g.T(388, 180, 'base (A · T · G · C)', { a: 's', s: 's', b: true });
  g.P('M177 303 L156 352', { c: 's-ink' }); g.L(150, 372, 'OH', { b: true, alts: ['hydroxyl', '3′-OH', "3'-OH"] });
  g.P('M283 303 L298 352', { c: 's-ink' }); g.T(306, 372, 'H (deoxy: OH가 없음)', { a: 's', s: 's', c: 'mute' });
  g.T(230, 430, 'O를 기준으로 시계 방향으로 번호, 고리 밖 탄소가 마지막', { s: 's', c: 'mute' });
  // 오른쪽: 가닥
  const sug = (cx, cy) => { const p = [-90, -18, 54, 126, 198].map((a) => g.pt(cx, cy, a, 30)); g.P(`M${p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L')} Z`, { c: 's-ink f-lsoft' }); return p; };
  const s1 = sug(690, 130), s2 = sug(690, 290);
  g.P(`M${s1[4][0].toFixed(1)} ${s1[4][1].toFixed(1)} L646 92 L628 70`, { c: 's-ink' }); g.C(620, 62, 14, { c: 's-ink f-sheet' }); g.T(620, 67, 'P', { b: true });
  g.L(598, 66, '5′ end', { a: 'e', s: 's', b: true, alts: ["5' end", '5′'] });
  g.P(`M${s1[3][0].toFixed(1)} ${s1[3][1].toFixed(1)} L652 196`, { c: 's-ink' }); g.C(644, 210, 14, { c: 's-ink f-sheet' }); g.T(644, 215, 'P', { b: true });
  g.P(`M640 224 L646 252 L${s2[4][0].toFixed(1)} ${s2[4][1].toFixed(1)}`, { c: 's-ink' });
  g.L(620, 214, 'phosphodiester bond', { a: 'e', s: 's', b: true });
  g.P(`M${s2[3][0].toFixed(1)} ${s2[3][1].toFixed(1)} L652 352`, { c: 's-ink' }); g.T(650, 372, 'OH', { b: true });
  g.L(626, 372, '3′ end', { a: 'e', s: 's', b: true, alts: ["3' end", '3′'] });
  [s1, s2].forEach((s) => { g.P(`M${s[1][0].toFixed(1)} ${s[1][1].toFixed(1)} L770 ${(s[1][1] - 10).toFixed(1)}`, { c: 's-ink' }); g.T(778, s[1][1] - 6, 'base', { a: 's', s: 's' }); });
  g.A(850, 376, 676, 370, { c: 's-pen', m: 'pen' }); g.T(858, 380, 'dNTP', { a: 's', b: true, c: 'pen' }); g.T(858, 398, '(α-phosphate를 3′-OH가 공격)', { a: 's', s: 's', c: 'mute' });
  g.A(760, 388, 816, 430, { c: 's-red', m: 'red' }); g.L(824, 436, 'pyrophosphate', { a: 's', s: 's', b: true, c: 'red', alts: ['PPi'] });
  g.A(990, 70, 990, 352, { c: 's-ok', m: 'ok' }); g.T(982, 210, '합성', { a: 'e', s: 's', b: true, c: 'ok' });
  g.T(780, 30, '5′ → 3′은 ΔG < 0 (favorable) · 3′ → 5′은 unfavorable', { s: 's', b: true });
}, '번호는 고리의 O에서 시작합니다. 두 끝의 이름이 왜 그렇게 붙었는지 함께 설명할 수 있어야 합니다(1125).');

/* 39. Replication fork */
def('fork', 'Replication fork: 일하는 효소들', 1100, 580, (g) => {
  const T0 = [40, 60], B0 = [40, 480], F = [700, 270];
  g.P('M700 260 H1080', { c: 's-ink' }); g.P('M700 280 H1080', { c: 's-ink' });
  let rungs = ''; for (let x = 726; x < 1070; x += 22) rungs += `M${x} 262V278`; g.P(rungs, { c: 's-thin', dd: false });
  g.R(920, 240, 72, 60, { r: 14, c: 's-ink f-lsoft' }); lead(g, 956, 240, 956, 214); g.L(956, 204, 'topoisomerase', { s: 's', b: true, alts: ['Topo I', 'Topo II', 'topoisomerase I · II'] });
  g.T(1088, 262, '5′', { a: 'e', s: 's', b: true }); g.T(1088, 298, '3′', { a: 'e', s: 's', b: true });
  g.P(`M${T0[0]} ${T0[1]} L${F[0]} ${F[1] - 10}`, { c: 's-ink' }); g.P(`M${B0[0]} ${B0[1]} L${F[0]} ${F[1] + 10}`, { c: 's-ink' });
  g.T(30, 64, '3′', { a: 'e', s: 's', b: true }); g.T(30, 484, '5′', { a: 'e', s: 's', b: true });
  const TT = [T0[0], T0[1], F[0], F[1] - 10], BB = [B0[0], B0[1], F[0], F[1] + 10];
  const t = (u, off) => along(...TT, u, off), bb = (u, off) => along(...BB, u, off);
  // helicase
  for (let i = 0; i < 6; i++) { const [x, y] = g.pt(F[0] + 4, F[1], i * 60, 24); g.C(x, y, 8.5, { c: 's-ink f-lime' }); }
  lead(g, 716, 246, 760, 198); g.L(770, 190, 'helicase', { a: 's', b: true });
  // leading strand: 이어서
  seg(g, ...TT, 0.04, 0.86, 18, { c: 's-pen', m: 'pen' });
  const [l0x, l0y] = t(0.04, 18); g.T(l0x - 8, l0y + 4, '5′', { a: 'e', s: 's', b: true, c: 'pen' });
  const [px, py] = t(0.905, 18); g.E(px, py, 24, 15, { c: 's-ink f-lime' }); lead(g, px - 4, py - 15, 590, 200); g.L(590, 190, 'Pol III', { s: 's', b: true, alts: ['DNA polymerase III', 'DNA pol III'] });
  g.L(300, 196, 'leading strand', { b: true });
  // lagging strand: Okazaki fragment (DNA는 파랑, RNA primer는 빨강, 새 가닥 화살표 끝 = 3′)
  const frag = (u0, u1) => seg(g, ...BB, u1, u0, -18, { c: 's-pen', m: 'pen' });
  const primer = (u0, u1) => seg(g, ...BB, u0, u1, -18, { c: 's-red prm', dd: false });
  frag(0.04, 0.27); const [f0x, f0y] = bb(0.04, -18); g.T(f0x - 8, f0y + 2, '3′', { a: 'e', s: 's', b: true, c: 'pen' });
  frag(0.30, 0.52); primer(0.52, 0.565);
  frag(0.605, 0.80); primer(0.80, 0.845);
  primer(0.885, 0.92);
  g.add(`<style>.fx .s-red.prm{stroke-width:5}</style>`);
  const spots = {};
  { const [x, y] = bb(0.285, -18); g.C(x, y, 7, { c: 's-ink f-lime' }); spots.lig = [x, y + 8]; }
  { const [x, y] = bb(0.585, -18); g.E(x, y, 19, 12, { c: 's-ink f-lsoft' }); spots.pol1 = [x, y + 12]; }
  { const [x, y] = bb(0.70, -18); spots.oka = [x, y + 4]; }
  { const [x, y] = bb(0.822, -18); spots.pri = [x, y + 4]; }
  { const [x, y] = bb(0.866, -18); g.E(x, y, 17, 11, { c: 's-ink f-lime' }); spots.pol3 = [x, y + 11]; }
  { const [x, y] = bb(0.94, -12); g.R(x - 10, y - 9, 20, 16, { r: 5, c: 's-ink f-lsoft' }); spots.prim = [x, y + 8]; }
  [0.955, 0.975, 0.995].forEach((u) => { const [x, y] = bb(u, 0); g.C(x, y, 4.5, { c: 's-ink f-sheet' }); });
  spots.ssb = bb(0.975, 6);
  const row = [['lig', 150, 'DNA ligase', ['ligase']], ['pol1', 300, 'Pol I', ['DNA polymerase I', 'DNA pol I']], ['oka', 440, 'Okazaki fragment', []], ['pri', 590, 'RNA primer', ['primer']], ['pol3', 720, 'Pol III', ['DNA polymerase III', 'DNA pol III']], ['prim', 840, 'primase', []], ['ssb', 960, 'SSB', ['single-strand binding protein', 'ssDNA binding protein']]];
  row.forEach(([k, x, name, alts]) => { const [sx, sy] = spots[k]; lead(g, sx, sy, x, 512); g.L(x, 528, name, { s: 's', b: true, alts }); });
  g.L(140, 404, 'lagging strand', { b: true });
  g.T(1080, 566, '새 가닥은 언제나 5′ → 3′ (파란 화살표 끝이 3′) · 빨강 = RNA primer', { a: 'e', s: 's', c: 'pen' });
}, '앞쪽 꼬임을 풀고, 가닥을 열고, 드러난 가닥을 지키고, 한쪽은 이어서 다른 쪽은 조각으로 만든 뒤 잇습니다. lagging strand 설명(4단계)은 11/30 수업에서 이어집니다.');

/* 40. Topoisomerase I vs II */
def('topo', 'Topoisomerase I vs II', 980, 410, (g) => {
  const eight = (cx, cy) => { // 꼬인 고리 (plectoneme)
    const N = 48, A = 20, top = [], bot = [];
    for (let i = 0; i <= N; i++) { const u = i / N, x = cx - 90 + 180 * u, w = Math.cos(u * Math.PI * 3) * A; top.push([x, cy + w]); bot.push([x, cy - w]); }
    const f = (pts) => pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
    g.P(`M${f(top)} C${cx + 110} ${cy} ${cx + 110} ${cy} ${bot[N][0].toFixed(1)} ${bot[N][1].toFixed(1)} L${f([...bot].reverse())} C${cx - 110} ${cy} ${cx - 110} ${cy} ${top[0][0].toFixed(1)} ${top[0][1].toFixed(1)}`, { c: 's-ink' });
  };
  g.P('M490 30 V370', { c: 's-mute s-dash', dd: false });
  g.T(245, 40, 'Type I (Topo I)', { b: true, s: 'l' });
  eight(140, 160); g.T(140, 236, 'supercoiled', { s: 's', c: 'mute' });
  g.A(250, 160, 320, 160); g.C(400, 160, 56, { c: 's-ink f-none' }); g.T(400, 236, 'relaxed', { s: 's', c: 'mute' });
  g.T(60, 284, '끊는 가닥', { a: 's', s: 's', c: 'mute' }); g.L(150, 284, '한 가닥', { a: 's', b: true, alts: ['1', 'one', '한 가닥만', '하나'] });
  g.T(60, 312, '에너지', { a: 's', s: 's', c: 'mute' }); g.L(150, 312, '불필요', { a: 's', b: true, alts: ['필요 없음', '없음', '필요없음'] });
  g.T(60, 340, '촉매', { a: 's', s: 's', c: 'mute' }); g.L(150, 340, 'Tyr 723', { a: 's', b: true, alts: ['tyrosine 723', '723'] }); g.T(236, 340, '의 OH가 phosphoryl 공격 → 회전', { a: 's', s: 's' });
  g.T(735, 40, 'Type II (Topo II)', { b: true, s: 'l' });
  g.C(590, 160, 56, { c: 's-ink f-none' }); g.T(590, 236, 'relaxed', { s: 's', c: 'mute' });
  g.A(656, 160, 726, 160); g.L(691, 146, 'ATP', { b: true });
  eight(836, 160); g.T(836, 236, 'supercoiled', { s: 's', c: 'mute' });
  g.T(540, 284, '끊는 가닥', { a: 's', s: 's', c: 'mute' }); g.L(630, 284, '두 가닥', { a: 's', b: true, alts: ['2', 'both', '두 가닥 모두', '둘 다'] });
  g.T(540, 312, '하는 일', { a: 's', s: 's', c: 'mute' }); g.L(630, 312, 'negative supercoil 도입', { a: 's', b: true, alts: ['negative supercoil', 'negative supercoil을 도입', 'negative supercoiling'] });
  g.T(540, 340, '3 kb plasmid에 supercoil 하나 더 ≈ 30 kJ/mol', { a: 's', s: 's' });
  g.T(490, 396, '공통 3단계: ① 끊기 → ② 그 틈으로 꼬임 풀기 → ③ 다시 잇기 (꼬인 목걸이를 끊고, 풀고, 다시 붙이기)', { s: 's', b: true });
}, '자연 DNA는 대부분 negatively supercoiled라 복제하려면 꼬임을 풀어야 합니다.');

/* ─────────────── 그리기 ─────────────── */
export function renderFig(id) {
  const f = FIGS[id];
  if (!f) return null;
  const g = canvas(f.w, f.h);
  f.draw(g);
  return { svg: g.out(), labels: g.labels, title: f.title, cap: f.cap };
}

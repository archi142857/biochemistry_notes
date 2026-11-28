/* 그림 21장. 슬라이드 그림을 옮기지 않고 내용을 보고 새로 그렸다.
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
def('zscheme', 'Z scheme 개요: 물에서 NADP⁺까지', 1080, 600, (g) => {
  g.A(50, 560, 50, 40, { c: 's-mute', m: 'mute' }); g.T(40, 70, 'E°′ 음수 (전자를 잘 줌)', { a: 's', s: 's', c: 'mute', rot: 0 }); g.T(40, 584, 'E°′ 양수 (전자를 잘 받음)', { a: 's', s: 's', c: 'mute' });
  g.R(150, 120, 380, 420, { r: 22, c: 's-mute f-none s-dash', dd: false }); g.T(340, 150, 'photosystem II', { b: true, c: 'mute' });
  g.R(700, 70, 230, 388, { r: 22, c: 's-mute f-none s-dash', dd: false }); g.T(815, 100, 'photosystem I', { b: true, c: 'mute' });
  const n = (x, y, t, o = {}) => { g.C(x, y, 6, { c: 's-ink f-ink', dd: false }); (o.blank === false ? g.T : g.L).call(g, x + (o.dx ?? 12), y + (o.dy ?? 5), t, { a: o.a || 's', b: true, s: 's', alts: o.alts || [] }); };
  n(100, 500, 'H₂O', { alts: ['H2O', '물'], a: 'e', dx: -12 }); n(190, 470, 'Mn center', { alts: ['manganese center'], dy: 20, dx: -20 });
  n(260, 440, 'P680', {}); n(276, 190, 'P680*', { blank: false, a: 'e', dx: -12 });
  n(330, 214, 'pheophytin', {}); n(380, 250, 'QA', {}); n(420, 284, 'QB', {});
  n(470, 318, 'plastoquinone pool', { alts: ['plastoquinone', 'QH2', 'plastoquinol'] });
  n(580, 360, 'cytochrome bf', { alts: ['cytochrome b6f', 'bf'], dy: -12 });
  n(650, 400, 'plastocyanin', { alts: ['Pc'], dy: 22, dx: -40 });
  n(730, 430, 'P700', {}); n(750, 130, 'P700*', { blank: false, a: 'e', dx: -12 });
  n(800, 170, 'A0 → A1 → Fe-S (기말)', { blank: false }); n(850, 214, 'ferredoxin', { alts: ['Fd'] });
  n(900, 260, 'ferredoxin-NADP⁺ reductase', { alts: ['ferredoxin-NADP+ reductase', 'FNR'], dy: 20, dx: -60 }); n(960, 320, 'NADPH', { alts: ['NADP+ → NADPH'] });
  const P = [[100, 500], [190, 470], [260, 440]]; g.P(`M${P.map((p) => p.join(' ')).join(' L')}`, { c: 's-pen', m: 'pen' });
  g.A(262, 432, 274, 200, { c: 's-ink', m: 'ink' }); g.T(220, 310, '빛 680 nm', { b: true, a: 'e', s: 's' });
  g.P('M276 190 L330 214 L380 250 L420 284 L470 318 L580 360 L650 400 L730 430', { c: 's-pen', m: 'pen' });
  g.A(732, 422, 748, 140, { c: 's-ink', m: 'ink' }); g.T(706, 300, '빛 700 nm', { b: true, a: 'e', s: 's' });
  g.P('M750 130 L800 170 L850 214 L900 260 L960 320', { c: 's-pen', m: 'pen' });
  g.T(130, 540, 'O₂ + 4H⁺', { b: true, s: 's', c: 'red' }); g.A(150, 498, 140, 524, { c: 's-red', m: 'red' });
  g.T(580, 400, 'H⁺ 펌핑 → ATP', { s: 's', b: true, c: 'red' });
  g.R(560, 480, 500, 100, { r: 16, c: 's-ink f-paper' });
  g.T(810, 508, '중간고사: PS II · Mn center까지 확실', { s: 's', b: true });
  g.T(810, 530, 'cytochrome bf → plastocyanin → PS I → ferredoxin은 개요', { s: 's', c: 'mute' });
  g.T(810, 554, '물에서 온 전자가 NADP⁺에서 끝남 (cyclic 아님)', { s: 's', b: true, c: 'pen' });
}, '아래로 갈수록 전자를 잘 받는 쪽입니다. 빛을 두 번 받아 전자를 위로 올리므로 Z자 모양이 됩니다.');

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

/* ─────────────── 그리기 ─────────────── */
export function renderFig(id) {
  const f = FIGS[id];
  if (!f) return null;
  const g = canvas(f.w, f.h);
  f.draw(g);
  return { svg: g.out(), labels: g.labels, title: f.title, cap: f.cap };
}

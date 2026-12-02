/* 단원 손그림 — 캔버스에 그리는 움직이는 낙서
   15 에너지 언덕을 굴러 내려가는 공 · 16 glycolysis 계단을 콩콩 내려가는 알갱이 · 17 여덟 칸 회로 · 18 막을 넘나드는 H⁺와 도는 ATP synthase · 19 해와 Z 모양 전자 흐름
   20 CO₂를 받아 돌고 당을 내보내는 Calvin 바퀴 · 24 끊어지는 N≡N과 glutamate에서 퍼지는 여섯 갈래 · 28 풀리는 이중나선과 replication fork
   29 DNA를 따라가며 RNA를 뽑아내는 RNA polymerase
   선은 굵은 잉크, 색은 단원 형광펜. 선이 1초에 몇 번씩 살짝 떨려서 손으로 그린 만화처럼 보입니다.
   마우스를 올리면 빨라지고, 15에서는 마우스로 공을 굴릴 수 있어요. 화면에 보일 때만 돌고, "동작 줄이기"면 멈춘 그림입니다. */

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HI = { 15: '#E1F42A', 16: '#FFB547', 17: '#7EE7DA', 18: '#FFA3D4', 19: '#A8E66F', 20: '#8EC5FF', 24: '#C9A7FF', 28: '#FF9B85', 29: '#FFD84D', home: '#E1F42A' };
const SOFT = {
  light: { 15: '#F1F7BE', 16: '#FCE3BC', 17: '#D5F3EE', 18: '#FBDDEC', 19: '#E2F3CF', 20: '#DCEBFF', 24: '#ECE2FF', 28: '#FFE0D8', 29: '#FFF3C4', home: '#F1F7BE' },
  dark: { 15: '#2B2F14', 16: '#33261A', 17: '#17302D', 18: '#33202B', 19: '#22301A', 20: '#16263A', 24: '#271F38', 28: '#3A231E', 29: '#383015', home: '#2B2F14' },
};
export const palette = (ch) => {
  const dark = document.documentElement.dataset.theme === 'dark';
  return {
    hi: HI[ch] || HI.home, soft: (dark ? SOFT.dark : SOFT.light)[ch] || SOFT.light.home,
    ink: dark ? '#EEEEE6' : '#0D0E10', sheet: dark ? '#1A1B1F' : '#FFFFFF', mute: dark ? 'rgba(238,238,230,.35)' : 'rgba(13,14,16,.28)', dark,
  };
};

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// 둥근 그림(17 · 20 · 24)은 VW × VH 판에 그리고, 비율을 지킨 채 자리 한가운데에 맞춥니다.
// 선 굵기는 화면 기준 그대로, 글씨는 화면에서 lo ~ hi px 사이가 되게 (작은 화면에서도 읽히게)
function fit(c, w, h, VW, VH, st) {
  const s = Math.min(w / VW, h / VH);
  c.translate((w - VW * s) / 2, (h - VH * s) / 2); c.scale(s, s);
  st.lw /= s; st.amp /= s; st.sc = s;
  return { s, px: (lo, hi, k) => Math.max(lo, Math.min(hi, s * k)) / s };
}

/* 떨리는 선: 점 목록을 받아 조금씩 흔들어 긋는다 */
function makeDraw(c, st) {
  const jit = (i, k) => Math.sin(i * 1.37 + st.boil * 2.1 + k) * st.amp + Math.sin(i * 0.53 + st.boil * 0.7 + k * 2) * st.amp * 0.6;
  const line = (pts, o = {}) => {
    const a0 = c.globalAlpha; // 그리기 전 투명도를 지켜 둠 (흐려지는 묶음이 한 줄만 흐려지지 않게)
    c.beginPath();
    pts.forEach(([x, y], i) => { const X = x + jit(i, 1), Y = y + jit(i, 2); i ? c.lineTo(X, Y) : c.moveTo(X, Y); });
    if (o.close) c.closePath();
    if (o.fill) { c.fillStyle = o.fill; c.fill(); }
    c.setLineDash(o.dash || []);
    c.lineWidth = o.w ?? st.lw; c.strokeStyle = o.c || st.p.ink; c.lineCap = 'round'; c.lineJoin = 'round';
    if (o.alpha != null) c.globalAlpha = a0 * o.alpha;
    if (o.w !== 0) c.stroke();
    c.globalAlpha = a0; c.setLineDash([]);
  };
  const circle = (x, y, r, o = {}) => {
    const pts = []; const n = Math.max(12, Math.round(r * 1.4 * (st.sc || 1)));
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    line(pts, { close: true, ...o });
  };
  const swash = (pts, w, col) => { c.save(); c.globalAlpha *= st.p.dark ? 0.55 : 0.9; line(pts, { w, c: col || st.p.hi }); c.restore(); };
  const FAM = { disp: 'Anton, "Black Han Sans", Impact, sans-serif', mono: '"IBM Plex Mono", ui-monospace, monospace', body: '"IBM Plex Sans KR", "Apple SD Gothic Neo", sans-serif' };
  const text = (s, x, y, o = {}) => {
    c.font = `${o.weight || ''} ${o.size || 14}px ${FAM[o.fam || 'disp']}`;
    c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
    c.fillStyle = o.c || st.p.ink; c.fillText(s, x, y);
  };
  const arrowHead = (x, y, ang, s = 8, col) => {
    line([[x - Math.cos(ang - 0.5) * s, y - Math.sin(ang - 0.5) * s], [x, y], [x - Math.cos(ang + 0.5) * s, y - Math.sin(ang + 0.5) * s]], { c: col });
  };
  const plus = (x, y, s, col, a = 1) => { const a0 = c.globalAlpha; c.globalAlpha = a0 * a; c.lineWidth = Math.max(2, st.lw * 0.9); c.strokeStyle = col || st.p.ink; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke(); c.globalAlpha = a0; };
  const bead = (x, y, r, fill) => circle(x, y, r, { fill: fill || st.p.sheet, w: Math.max(1.6, st.lw * 0.8) });
  return { line, circle, swash, text, arrowHead, plus, bead };
}

/* ── 15: 에너지 언덕 ── */
function energy(c, w, h, t, p, st, d) {
  const X = (u) => lerp(w * 0.06, w * 0.94, u);
  const prof = (u, y0, top, y1) => {
    const hump = Math.exp(-(((u - 0.42) / 0.13) ** 2));
    return lerp(y0, y1, smooth(0.3, 0.85, u)) - (top * hump);
  };
  const N = 60;
  const uncoupled = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return [X(u), h * prof(u, 0.62, 0.22, 0.5)]; });
  const coupled = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return [X(u), h * prof(u, 0.34, 0.14, 0.82)]; });
  // 바닥 · 축
  d.line([[w * 0.05, h * 0.93], [w * 0.95, h * 0.93]], { w: st.lw * 0.7, c: st.p.mute });
  d.line([[w * 0.05, h * 0.93], [w * 0.05, h * 0.08]], { w: st.lw * 0.7, c: st.p.mute });
  d.arrowHead(w * 0.05, h * 0.08, -Math.PI / 2, 7, st.p.mute);
  // 형광펜: 크게 내려가는 구간
  d.swash(coupled.slice(Math.round(N * 0.5)), st.lw * 5.5);
  d.line(uncoupled, { dash: [7, 7], w: st.lw * 0.7 });
  d.line(coupled, { w: st.lw * 1.15 });
  // 공: 마우스를 올리면 마우스를 따라, 아니면 저절로
  const auto = ((t * 0.16) % 1.25);
  const u = p.on ? clamp((p.x - 0.06) / 0.88) : smooth(0, 1, clamp(auto));
  const k = Math.round(u * N);
  const [bx, by] = coupled[k];
  const r = Math.max(7, w * 0.03);
  const rot = u * 9;
  c.save(); c.globalAlpha = p.on ? 1 : (auto > 1.08 ? clamp(1 - (auto - 1.08) / 0.12) : 1);
  d.bead(bx, by - r - 1, r, st.p.hi);
  c.translate(bx, by - r - 1); c.rotate(rot);
  c.fillStyle = st.p.ink; c.beginPath(); c.arc(-r * 0.33, -r * 0.2, r * 0.12, 0, 7); c.arc(r * 0.33, -r * 0.2, r * 0.12, 0, 7); c.fill();
  c.beginPath(); c.arc(0, r * 0.05, r * 0.45, 0.2, Math.PI - 0.2); c.lineWidth = 1.6; c.strokeStyle = st.p.ink; c.stroke();
  c.restore();
  // 글씨
  const fs = Math.max(11, w * 0.034);
  d.text('ATP와 짝지은 반응', X(0.08), h * 0.24, { size: fs * 0.85, fam: 'body', weight: 700, align: 'left' });
  d.text('혼자서는 오르막', X(0.6), h * 0.36, { size: fs * 0.85, fam: 'body', weight: 600, align: 'left', c: st.p.mute });
  d.line([[X(0.86), h * 0.34], [X(0.86), h * 0.78]], { w: st.lw * 0.8 });
  d.arrowHead(X(0.86), h * 0.78, Math.PI / 2, 7);
  d.text('ΔG < 0', X(0.86) - 10, h * 0.56, { size: fs * 1.15, align: 'right' });
}

/* ── 16: glycolysis 계단 ── */
function stairs(c, w, h, t, p, st, d) {
  const steps = 10, irr = [0, 2, 9];
  const x0 = w * 0.1, x1 = w * 0.86;
  const sw = (x1 - x0) / steps;
  let y = h * 0.2;
  const tops = [];
  for (let i = 0; i < steps; i++) {
    const drop = irr.includes(i) ? h * 0.1 : h * 0.035;
    tops.push([x0 + i * sw, y, x0 + (i + 1) * sw, y + drop]);
    y += drop;
  }
  // 계단 외곽선
  const path = [];
  tops.forEach(([a, ya, b, yb]) => { path.push([a, ya], [b, ya], [b, yb]); });
  path.push([x1 + sw * 0.6, y]);
  // 비가역 단계: 형광펜
  tops.forEach(([a, ya, b, yb], i) => { if (irr.includes(i)) d.swash([[b, ya + 4], [b, yb - 4]], st.lw * 4.5); });
  d.line(path, { w: st.lw * 1.1 });
  // 돌아 오르는 길 (gluconeogenesis): 오른쪽 위로 점선 화살표, 비가역 자리에서 바깥으로 돌기
  const gx = (i) => x0 + (i + 1) * sw + sw * 0.25;
  const back = [];
  for (let i = steps - 1; i >= 0; i--) {
    const [, ya, , yb] = tops[i];
    if (irr.includes(i)) { back.push([gx(i) + sw * 0.55, (ya + yb) / 2 - h * 0.05]); }
    back.push([gx(i) - sw * 0.6, ya - h * 0.06]);
  }
  d.line(back, { dash: [6, 7], w: st.lw * 0.7, c: st.p.mute });
  const [ex, ey] = back[back.length - 1];
  d.arrowHead(ex, ey, Math.PI * 0.95, 8, st.p.mute);
  // 포도당 육각형과 pyruvate 두 개
  const gr = Math.max(10, w * 0.04);
  const hex = Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; return [x0 + Math.cos(a) * gr, h * 0.2 - gr - 6 + Math.sin(a) * gr]; });
  d.line(hex, { fill: st.p.sheet, close: true });
  [0, 1].forEach((k) => {
    const tx = x1 + sw * 0.2 + k * gr * 1.5, ty = y - gr * 0.6;
    d.line([[tx, ty - gr * 0.6], [tx + gr * 0.6, ty + gr * 0.4], [tx - gr * 0.6, ty + gr * 0.4]], { close: true, fill: st.p.hi });
  });
  // 콩콩 내려가는 알갱이
  const speed = p.on ? 0.95 : 0.5;
  for (let j = 0; j < 3; j++) {
    const f = ((t * speed + j * 3.3) % steps);
    const i = Math.floor(f), k = f - i;
    const [a, ya, b, yb] = tops[i];
    const bx = lerp(a + sw * 0.3, b + sw * 0.3, k);
    const hop = Math.sin(k * Math.PI) * h * 0.05;
    const by = lerp(ya, yb, k * k) - hop - 7;
    d.bead(bx, by, Math.max(5, w * 0.014));
  }
}

/* ── 17: 여덟 칸 회로 ── */
function cycle(c, w, h, t, p, st, d) {
  const { s: sc, px } = fit(c, w, h, 360, 300, st);
  const cx = 190, cy = 156, R = 100, br = 13;
  const sp = p.on ? 0.5 : 0.22;
  const ang = (i) => -Math.PI / 2 + (i * Math.PI * 2) / 8;
  const P = (i, r = R) => [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r];
  // 형광펜 호가 돈다
  const a0 = -Math.PI / 2 + ((t * sp) % 1) * Math.PI * 2;
  const arc = Array.from({ length: 16 }, (_, i) => { const a = a0 + (i / 15) * 1.1; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
  d.swash(arc, st.lw * 5);
  d.circle(cx, cy, R, { w: st.lw * 1.1 });
  // 화살표 머리 몇 개
  [0.5, 2.5, 4.5, 6.5].forEach((k) => { const a = ang(k); d.arrowHead(cx + Math.cos(a) * R, cy + Math.sin(a) * R, a + Math.PI / 2, 8); });
  // 들어오는 acetyl CoA
  const sx = cx - R * 1.25, sy = cy - R * 1.05;
  const [nx, ny] = P(0);
  d.line([[sx, sy], [lerp(sx, nx, 0.5), sy - R * 0.05], [nx - 6, ny - 8]], { w: st.lw * 0.8 });
  const inU = (t * sp * 1.6) % 1;
  d.bead(lerp(sx, nx, inU), lerp(sy, ny, inU) - Math.sin(inU * Math.PI) * R * 0.08, 6, st.p.hi);
  // 마디
  const fn = px(8, 16, 13.5);
  for (let i = 0; i < 8; i++) {
    const [x, y] = P(i);
    d.bead(x, y, br);
    d.text(String(i + 1), x, y + 1, { size: fn, fam: 'mono', weight: 600 });
  }
  // CO₂는 3 · 4번에서 밖으로, 전자는 3 · 4 · 6 · 8번에서 안으로
  const fc = px(10, 19, 16);
  [2, 3].forEach((i, k) => {
    const u = (t * sp * 1.3 + k * 0.5) % 1;
    const [x, y] = P(i, R + br + fc * 0.9 + u * 28);
    c.globalAlpha = 1 - u;
    d.text('CO₂', x, y, { size: fc });
    c.globalAlpha = 1;
  });
  [2, 3, 5, 7].forEach((i, k) => {
    const u = (t * sp * 1.1 + k * 0.25) % 1;
    const [x, y] = P(i, R * (0.8 - u * 0.5));
    c.globalAlpha = 1 - u * 0.8;
    d.line([[x - 4, y - 6], [x + 2, y - 1], [x - 2, y + 1], [x + 4, y + 6]], { w: st.lw * 0.8 });
    c.globalAlpha = 1;
  });
  // 가운데 글씨는 읽힐 만큼 클 때만
  const fm = px(9, 17, 14.5);
  if (sc * 14.5 >= 9.5) d.text(p.on ? '3 NADH · FADH₂ · GTP' : 'NADH · FADH₂', cx, cy, { size: fm, fam: 'body', weight: 700 });
}

/* ── 18: 막과 양성자 ── */
function membrane(c, w, h, t, p, st, d) {
  const my = h * 0.5, gap = Math.max(12, h * 0.07);
  const wv = (x) => Math.sin(x / w * 6 + t * 0.8) * h * 0.012;
  // 막: 머리(동그라미)와 두 줄
  const head = Math.max(3.2, w * 0.009);
  for (const sgn of [-1, 1]) {
    const pts = []; for (let k = 0; k <= 40; k++) { const x = (k / 40) * w; pts.push([x, my + sgn * gap + wv(x)]); }
    d.line(pts, { w: st.lw * 0.8 });
    for (let x = 6; x < w; x += head * 3.2) { c.beginPath(); c.arc(x, my + sgn * (gap + head) + wv(x), head, 0, 7); c.fillStyle = st.p.hi; c.fill(); c.lineWidth = 1.2; c.strokeStyle = st.p.ink; c.stroke(); }
  }
  const fs = Math.max(12, w * 0.034);
  const cpx = [0.15, 0.37, 0.6].map((k) => k * w);
  ['I', 'III', 'IV'].forEach((lb, i) => {
    const x = cpx[i], bw = w * 0.085, bh = gap * 4.2;
    d.line([[x - bw / 2, my - bh / 2], [x + bw / 2, my - bh / 2 + 3], [x + bw / 2 + 2, my + bh / 2], [x - bw / 2 - 1, my + bh / 2 - 2]], { close: true, fill: st.p.sheet });
    d.text(lb, x, my + 1, { size: fs });
  });
  // 전자: I → III → IV
  for (let j = 0; j < 3; j++) {
    const u = (t * (p.on ? 0.3 : 0.16) + j / 3) % 1;
    const x = lerp(cpx[0], cpx[2], u);
    d.line([[x - 4, my - 6], [x + 2, my - 1], [x - 2, my + 1], [x + 4, my + 6]], { w: st.lw * 0.7 });
  }
  // ATP synthase: 막 속 c 고리 + 줄기 + F1 머리. 가운데 γ가 돌고 α3β3 머리는 제자리 (binding change)
  const sx = w * 0.84, rr = Math.max(14, w * 0.055);
  d.line([[sx - w * 0.04, my - gap * 1.6], [sx + w * 0.04, my - gap * 1.6], [sx + w * 0.045, my + gap * 1.6], [sx - w * 0.045, my + gap * 1.6]], { close: true, fill: st.p.sheet });
  d.line([[sx, my + gap * 1.6], [sx, my + gap * 3.2]], { w: st.lw });
  const hy = my + gap * 3.2 + rr;
  d.circle(sx, hy, rr, { fill: st.p.hi });
  const spin = t * (p.on ? 3.2 : 1.4);
  for (let k = 0; k < 3; k++) { const a = spin + (k * Math.PI * 2) / 3; d.line([[sx, hy], [sx + Math.cos(a) * rr * 0.8, hy + Math.sin(a) * rr * 0.8]], { w: st.lw * 0.8 }); }
  // H⁺: 복합체를 지나 위로, 위에 모였다가 합성효소로 내려옴
  const ps = Math.max(4, w * 0.012);
  cpx.forEach((x, i) => {
    const u = (t * (p.on ? 0.8 : 0.42) + i * 0.33) % 1;
    d.plus(x + Math.sin(u * 9) * 3, lerp(my + gap * 2.6, my - gap * 4.6, u), ps, st.p.ink, u < 0.85 ? 1 : (1 - u) / 0.15);
  });
  for (let j = 0; j < 14; j++) {
    const r1 = st.r[j], r2 = st.r[j + 20];
    const x = ((r1 * w * 0.72 + t * 9 * (r2 - 0.5)) % (w * 0.72) + w * 0.72) % (w * 0.72) + w * 0.05;
    const y = my - gap * 2.4 - r2 * h * 0.26 + Math.sin(t * 1.5 + j) * 3;
    d.plus(x, y, ps * 0.8, st.p.ink, 0.55);
  }
  for (let j = 0; j < 3; j++) {
    const u = (t * (p.on ? 0.9 : 0.5) + j / 3) % 1;
    d.plus(sx + Math.sin(u * 8) * 3, lerp(my - gap * 4, my + gap * 1.2, u), ps, st.p.ink, u < 0.85 ? 1 : (1 - u) / 0.15);
  }
  // 만들어진 ATP가 둥실
  const au = (t * (p.on ? 0.7 : 0.35)) % 1;
  c.globalAlpha = 1 - au;
  d.text('ATP', sx + rr * 1.6 + au * 18, hy + rr * 0.4 - au * 22, { size: fs * 0.9 });
  c.globalAlpha = 1;
}

/* ── 19: 해와 Z scheme ── */
function zscheme(c, w, h, t, p, st, d) {
  const Z = [[0.12, 0.8], [0.3, 0.8], [0.32, 0.3], [0.5, 0.56], [0.6, 0.62], [0.62, 0.16], [0.9, 0.42]].map(([x, y]) => [x * w, y * h]);
  // 들뜸 두 번: 형광펜
  d.swash([Z[1], Z[2]], st.lw * 5); d.swash([Z[4], Z[5]], st.lw * 5);
  d.line(Z, { w: st.lw * 1.1 });
  d.arrowHead(Z[6][0], Z[6][1], Math.atan2(Z[6][1] - Z[5][1], Z[6][0] - Z[5][0]), 9);
  const fs = Math.max(11, w * 0.032);
  d.text('PS II', Z[1][0] - fs * 1.6, (Z[1][1] + Z[2][1]) / 2, { size: fs });
  d.text('PS I', Z[4][0] - fs * 1.4, (Z[4][1] + Z[5][1]) / 2 - h * 0.08, { size: fs });
  d.text('H₂O', Z[0][0], Z[0][1] + fs * 1.2, { size: fs * 0.9 });
  d.text('NADPH', Z[6][0] - fs * 0.4, Z[6][1] + fs * 1.3, { size: fs * 0.9 });
  // 해
  const sx = w * 0.12, sy = h * 0.2, sr = Math.max(10, w * 0.04);
  d.circle(sx, sy, sr, { fill: st.p.hi });
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + t * 0.4; const r0 = sr * 1.35, r1 = sr * (1.8 + 0.15 * Math.sin(t * 3 + k)); d.line([[sx + Math.cos(a) * r0, sy + Math.sin(a) * r0], [sx + Math.cos(a) * r1, sy + Math.sin(a) * r1]], { w: st.lw * 0.8 }); }
  // 빛: 물결 화살표
  [[Z[1], 0], [Z[4], 0.5]].forEach(([[tx, ty], ph]) => {
    const u = (t * (p.on ? 0.6 : 0.32) + ph) % 1;
    const a = Math.atan2(ty - sy, tx - sx), L = Math.hypot(tx - sx, ty - sy) - sr * 2.2;
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const v = (k / 30) * Math.min(1, u * 1.4);
      const along = sr * 2 + v * L, off = Math.sin(v * 26 - t * 8) * 4;
      pts.push([sx + Math.cos(a) * along - Math.sin(a) * off, sy + Math.sin(a) * along + Math.cos(a) * off]);
    }
    c.globalAlpha = u < 0.8 ? 1 : (1 - u) / 0.2; d.line(pts, { w: st.lw * 0.75 }); c.globalAlpha = 1;
  });
  // 전자 알갱이
  const segs = Z.length - 1;
  for (let j = 0; j < 4; j++) {
    const u = (t * (p.on ? 0.12 : 0.06) + j / 4) % 1;
    const f = u * segs, i = Math.floor(f), k = f - i;
    d.bead(lerp(Z[i][0], Z[i + 1][0], k), lerp(Z[i][1], Z[i + 1][1], k), Math.max(5, w * 0.013), st.p.hi);
  }
  // 물에서 나오는 O₂ 방울
  for (let j = 0; j < 3; j++) {
    const u = (t * 0.4 + j / 3) % 1;
    c.globalAlpha = 1 - u; d.circle(Z[0][0] + 10 + Math.sin(u * 6 + j) * 6, Z[0][1] - 10 - u * h * 0.2, 3 + j, { w: 1.4 }); c.globalAlpha = 1;
  }
}


/* ── 20: Calvin 바퀴 ── */
function calvin(c, w, h, t, p, st, d) {
  const { s: sc, px } = fit(c, w, h, 400, 300, st);
  const cx = 212, cy = 156, R = 92, br = 16;
  const sp = p.on ? 0.42 : 0.18;
  const A = (deg) => (deg * Math.PI) / 180;
  const P = (deg, r = R) => [cx + Math.cos(A(deg)) * r, cy + Math.sin(A(deg)) * r];
  const arcPts = (a0, a1, r = R, n = 18) => Array.from({ length: n + 1 }, (_, i) => P(a0 + ((a1 - a0) * i) / n, r));
  // 세 단계 호: fixation(위 → 오른쪽) · reduction(오른쪽 → 아래 왼쪽) · regeneration(왼쪽 → 위)
  const stages = [[-80, 20], [40, 150], [170, 260]];
  const live = Math.floor((t * sp * 3) % 3);
  stages.forEach(([a0, a1], i) => { if (i === live) d.swash(arcPts(a0, a1), st.lw * 5); });
  stages.forEach(([a0, a1]) => { d.line(arcPts(a0, a1), { w: st.lw * 1.1 }); const [x, y] = P(a1); d.arrowHead(x, y, A(a1) + Math.PI / 2, 9); });
  // 단계 이름: 고리 바깥에 붙여 두고 바깥쪽으로 뻗게
  const fl = px(9, 15, 13);
  const lab = (name, deg, r, align) => { const [x, y] = P(deg, r); d.text(name, x, y, { size: fl, fam: 'mono', weight: 600, align }); };
  lab('fixation', -14, R + 16, 'left');
  lab('reduction', 92, R + 12 + fl * 0.6, 'center');
  lab('regeneration', 206, R + 14, 'right');
  // 마디: RuBP(C5) · 3-phosphoglycerate(C3) · triose(C3)
  const fb = px(8, 16, 13);
  [[-90, 'C5'], [30, 'C3'], [160, 'C3']].forEach(([a, l]) => { const [x, y] = P(a); d.bead(x, y, br, st.p.sheet); d.text(l, x, y + 1, { size: fb, fam: 'mono', weight: 600 }); });
  // CO₂가 위에서 들어옴
  const u = (t * sp * 1.4) % 1;
  const [tx, ty] = P(-62, R * 1.12);
  const [sx, sy] = P(-62, R * 1.72);
  c.globalAlpha = u < 0.85 ? 1 : (1 - u) / 0.15;
  d.text('CO₂', lerp(sx, tx, u), lerp(sy, ty, u), { size: px(10, 19, 16) });
  c.globalAlpha = 1;
  // ATP · NADPH가 reduction 쪽으로
  {
    const v = (t * sp * 1.1) % 1;
    const [x, y] = P(56, R * (1.75 - v * 0.53));
    c.globalAlpha = Math.sin(v * Math.PI);
    d.text('ATP · NADPH', x, y, { size: px(9, 14, 12), fam: 'body', weight: 700, align: 'left' });
    c.globalAlpha = 1;
  }
  // 남은 C3가 모여 hexose로 나감
  const v = (t * sp * 0.9) % 1;
  const [hx0, hy0] = P(160);
  const hx = lerp(hx0, cx - R * 1.55, v), hy = lerp(hy0, cy + R * 0.92, v), hr = 13;
  const hex = Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6 + v * 2; return [hx + Math.cos(a) * hr, hy + Math.sin(a) * hr]; });
  c.globalAlpha = v < 0.8 ? 1 : (1 - v) / 0.2;
  d.line(hex, { close: true, fill: st.p.hi });
  c.globalAlpha = 1;
  // 가운데 글씨는 읽힐 만큼 클 때만
  if (sc * 12.5 >= 9.5) {
    const fm = px(9, 15, 12.5);
    if (p.on) { d.text('3 CO₂ · 9 ATP', cx, cy - fm * 0.62, { size: fm, fam: 'body', weight: 700 }); d.text('6 NADPH', cx, cy + fm * 0.62, { size: fm, fam: 'body', weight: 700 }); }
    else d.text('hexose = 2바퀴', cx, cy, { size: fm, fam: 'body', weight: 700 });
  }
}

/* ── 24: N≡N이 끊어지고 glutamate에서 여섯 갈래로 ── */
function amino(c, w, h, t, p, st, d) {
  const { px } = fit(c, w, h, 420, 270, st);
  const sp = p.on ? 0.55 : 0.3;
  const ph = (t * sp) % 1; // 0 ~ 1 한 번 끊어짐
  const ny = 100, n1 = 48, n2 = 112, nr = 17;
  const gap = smooth(0.25, 0.45, ph) * 20;
  // 삼중결합: 끊어질수록 흐려짐
  c.globalAlpha = 1 - smooth(0.3, 0.45, ph);
  [-6, 0, 6].forEach((dy) => d.line([[n1 + nr - 2, ny + dy], [n2 - nr + 2, ny + dy]], { w: st.lw * 0.9 }));
  c.globalAlpha = 1;
  const fn = px(8, 18, 16);
  d.bead(n1 - gap, ny, nr, st.p.sheet); d.text('N', n1 - gap, ny + 1, { size: fn });
  d.bead(n2 + gap, ny, nr, st.p.sheet); d.text('N', n2 + gap, ny + 1, { size: fn });
  d.text('N₂', (n1 + n2) / 2, ny - nr - px(10, 19, 17) * 0.9, { size: px(10, 19, 17) });
  // 전자 8개가 아래에서 (ferredoxin)
  const fe = px(9, 15, 13);
  for (let j = 0; j < 4; j++) {
    const v = (t * sp * 1.6 + j / 4) % 1;
    const x = lerp(24, (n1 + n2) / 2, v), y = lerp(255, ny + nr * 1.6, v);
    c.globalAlpha = Math.sin(v * Math.PI);
    d.text('e⁻', x, y, { size: fe, fam: 'body', weight: 700 });
    c.globalAlpha = 1;
  }
  // NH₄⁺가 glutamate로
  const gx = 232, gy = 138, gr = 28;
  const path = [[n2 + nr, ny], [150, 58], [190, 70], [gx - gr * 0.92, gy - gr * 0.4]];
  d.swash(path, st.lw * 4);
  d.line(path, { w: st.lw * 0.8, dash: [5, 6] });
  const v = smooth(0.45, 1, ph);
  if (ph > 0.45) {
    const k = Math.min(path.length - 2, Math.floor(v * (path.length - 1))), f = v * (path.length - 1) - k;
    d.bead(lerp(path[k][0], path[k + 1][0], f), lerp(path[k][1], path[k + 1][1], f), 6, st.p.hi);
  }
  d.text('NH₄⁺', 168, 58 - fe * 1.5, { size: fe, fam: 'body', weight: 700 });
  d.circle(gx, gy, gr, { fill: st.p.hi, w: st.lw * 1.1 });
  d.text('Glu', gx, gy + 1, { size: px(10, 19, 17) });
  // 여섯 갈래: 이름표는 알갱이 오른쪽
  const kids = ['Asp', 'Ala', 'His', 'Phe', 'Pro', 'Ser'];
  const fk = px(9, 15, 13), kr = 14, L = 120;
  kids.forEach((name, i) => {
    const a = -Math.PI * 0.42 + (i / (kids.length - 1)) * Math.PI * 0.84;
    const x = gx + Math.cos(a) * L, y = gy + Math.sin(a) * L * 0.92;
    const pulse = 0.5 + 0.5 * Math.sin(t * (p.on ? 4 : 2.2) - i * 0.9);
    const ux = x - gx, uy = y - gy, ul = Math.hypot(ux, uy);
    d.line([[gx + (ux / ul) * gr, gy + (uy / ul) * gr], [x - (ux / ul) * (kr + 3), y - (uy / ul) * (kr + 3)]], { w: st.lw * 0.8 });
    d.bead(x, y, kr + pulse * 2, i % 2 ? st.p.sheet : st.p.soft);
    d.text(name, x + kr + 7, y + 1, { size: fk, fam: 'mono', weight: 600, align: 'left' });
  });
}

/* ── 28: 풀리는 이중나선과 replication fork ──
   fork는 왼쪽(아직 안 풀린 이중나선)으로 나아갑니다. fork가 지나온 길을 오른쪽부터 차례로 다시 그려 보입니다.
   leading strand: fork 쪽(←)으로 이어서. lagging strand: fork 가까이에 RNA primer를 깔고 fork 반대쪽(→, 5′ → 3′)으로
   Okazaki fragment를 만든 뒤, 다음 조각이 다 자라면 앞 조각의 primer를 DNA로 바꿔(Pol I) 잇습니다(ligase).
   그래서 조각은 오른쪽(오래된 것)부터 왼쪽(fork 쪽, 새것)으로 생깁니다. template 끝: 위 3′ · 아래 5′ */
function fork(c, w, h, t, p, st, d) {
  const sp = p.on ? 1.6 : 0.8;
  const fx = w * 0.42, fy = h * 0.4, A = h * 0.11, k = (Math.PI * 2) / (w * 0.17), phase = t * sp * 2;
  // 왼쪽: 꼬인 두 가닥 (가닥 사이 염기쌍)
  const N = 40, top = [], bot = [];
  for (let i = 0; i <= N; i++) {
    const x = lerp(w * 0.03, fx - 8, i / N), amp = A * (1 - smooth(0.75, 1, i / N) * 0.85);
    top.push([x, fy + Math.sin(k * x + phase) * amp]); bot.push([x, fy - Math.sin(k * x + phase) * amp]);
  }
  for (let i = 1; i < N; i += 3) d.line([top[i], bot[i]], { w: st.lw * 0.55, c: st.p.mute });
  d.line(top, { w: st.lw * 1.05 }); d.line(bot, { w: st.lw * 1.05 });
  // 오른쪽: 벌어진 template 두 가닥
  const ux = w * 0.97, uy = h * 0.08, ly = h * 0.74;
  d.line([[fx, fy], [ux, uy]], { w: st.lw * 1.05 });
  d.line([[fx, fy], [ux, ly]], { w: st.lw * 1.05 });
  const onU = (u, off) => [lerp(fx, ux, u), lerp(fy, uy, u) + off];
  const onL = (u, off) => [lerp(fx, ux, u), lerp(fy, ly, u) + off];
  const off = Math.max(8, h * 0.045);
  const fs = Math.max(10, w * 0.03);
  // template 끝의 방향 (새 가닥은 template과 반대 방향으로 놓임)
  { const [x, y] = onU(0.985, -fs * 0.85); d.text('3′', x, y, { size: fs * 0.85, fam: 'body', weight: 700 }); }
  { const [x, y] = onL(0.985, fs * 0.85); d.text('5′', x, y, { size: fs * 0.85, fam: 'body', weight: 700 }); }
  // 시간: 0 → 0.62 동안 fork가 지나온 길을 오른쪽부터 따라가고, 다 이은 뒤 잠깐 멈췄다가 사라짐
  const g = REDUCED ? 0.9 : (t * sp * 0.16) % 1;
  const RUN = 0.62, GROW = 0.15, POP = 0.03, LIG = 0.06;
  const tip = lerp(0.96, 0.06, clamp(g / RUN));
  c.save(); c.globalAlpha = g > 0.93 ? (1 - g) / 0.07 : 1;
  // leading strand: fork 쪽으로 이어서 (화살표 끝 = 3′)
  d.swash([onU(0.96, off), onU(tip, off)], st.lw * 4.2);
  { const [x, y] = onU(tip, off); d.arrowHead(x, y, Math.atan2(fy - uy, fx - ux), 7); }
  // lagging strand: [왼쪽 끝 a, 오른쪽 끝 b], 오른쪽(오래된 조각)부터
  const F = [[0.75, 0.93], [0.54, 0.71], [0.33, 0.5], [0.12, 0.29]];
  const pl = 0.035, dirL = Math.atan2(ly - fy, ux - fx);
  const born = F.map(([a]) => RUN * clamp((0.96 - a) / 0.9)); // fork가 a를 지날 때 primer가 깔림
  F.forEach(([a, b], i) => {
    if (g < born[i]) return;
    const pop = clamp((g - born[i]) / POP), e = clamp((g - born[i] - POP) / GROW);
    // 다음(왼쪽) 조각이 이 조각의 primer에 닿으면: Pol I이 primer를 DNA로 바꾸고 ligase가 이음
    const lig = i < F.length - 1 ? clamp((g - born[i + 1] - POP - GROW) / LIG) : 0;
    if (e > 0) {
      const xe = lerp(a + pl, b, e);
      d.swash([onL(a + pl, -off), onL(xe, -off)], st.lw * 4.2);
      if (e < 1) { const [x, y] = onL(xe, -off); d.arrowHead(x, y, dirL, 6); }
    }
    if (lig > 0) { const bn = F[i + 1][1]; d.swash([onL(bn, -off), onL(lerp(bn, a + pl, lig), -off)], st.lw * 4.2); }
    if (lig < 1) {
      const a0 = c.globalAlpha; c.globalAlpha = a0 * pop * (1 - lig);
      d.line([onL(a, -off), onL(a + pl, -off)], { w: st.lw * 1.8, c: '#D23A2E' });
      c.globalAlpha = a0;
    }
  });
  c.restore();
  // SSB: fork 바로 뒤 드러난 lagging template
  for (let i = 0; i < 3; i++) { const [x, y] = onL(0.03 + i * 0.03, off * 0.4); d.bead(x, y, Math.max(3, w * 0.009), st.p.sheet); }
  // helicase 고리 (subunit 6개)
  const hr = Math.max(10, h * 0.07);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + t * sp; d.bead(fx + Math.cos(a) * hr, fy + Math.sin(a) * hr, Math.max(4, hr * 0.38), i % 2 ? st.p.hi : st.p.sheet); }
  d.text('leading', w * 0.8, h * 0.3, { size: fs * 0.9, fam: 'mono', weight: 600 });
  d.text('lagging', w * 0.8, h * 0.52, { size: fs * 0.9, fam: 'mono', weight: 600 });
}

/* ── 29: RNA polymerase가 DNA를 따라가며 RNA를 만든다 ──
   polymerase 둘레에서만 두 가닥이 벌어지고(transcription bubble), 지나간 뒤쪽은 다시 붙습니다.
   새 RNA(형광펜)는 bubble 안에서 template strand(아래)와 짝을 지은 뒤 위로 떨어져 나와 뒤에 남습니다. 자라는 쪽이 3′, 떨어진 끝이 5′.
   끝까지 가면 RNA가 떨어져 나가며 흐려지고 처음부터 다시 합니다 */
function rnap(c, w, h, t, p, st, d) {
  const sp = p.on ? 1.6 : 0.8;
  const g = REDUCED ? 0.62 : (t * sp * 0.13) % 1;
  const RUN = 0.82;
  const y0 = h * 0.6, gap = Math.max(10, h * 0.075), B = h * 0.11, R = w * 0.1;
  const x0 = w * 0.2, x1 = w * 0.84;
  const px = lerp(x0, x1, clamp(g / RUN));
  const bump = (x) => { const u = (x - px) / R; return Math.abs(u) < 1 ? (1 - u * u) ** 2 : 0; };
  // polymerase: 뒤에 깔리는 둥근 덩어리
  const ex = [], erx = R * 1.35, ery = h * 0.27;
  for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2; ex.push([px + Math.cos(a) * erx, y0 - h * 0.02 + Math.sin(a) * ery]); }
  c.save(); c.globalAlpha *= 0.85; d.line(ex, { close: true, fill: st.p.sheet, w: st.lw * 0.9 }); c.restore();
  // 두 가닥 (polymerase 안에서만 벌어짐)
  const N = 70, top = [], bot = [];
  for (let i = 0; i <= N; i++) { const x = lerp(w * 0.02, w * 0.98, i / N), b = bump(x); top.push([x, y0 - gap / 2 - B * b]); bot.push([x, y0 + gap / 2 + B * 0.9 * b]); }
  for (let i = 1; i < N; i += 2) { const [x] = top[i]; if (bump(x) < 0.04) d.line([[x, top[i][1] + 2], [x, bot[i][1] - 2]], { w: st.lw * 0.5, c: st.p.mute }); }
  d.line(top, { w: st.lw * 1.05 }); d.line(bot, { w: st.lw * 1.05 });
  const fs = Math.max(10, w * 0.03);
  d.text('template', w * 0.1, y0 + gap / 2 + fs * 1.1, { size: fs * 0.85, fam: 'mono', weight: 600 });
  // 새 RNA: active site(bubble 앞쪽, template 위)에서 hybrid를 따라 뒤로, 위로 떨어져 나와 지나온 길 위에 남음
  c.save(); c.globalAlpha = g > RUN + 0.1 ? Math.max(0, 1 - (g - RUN - 0.1) / 0.08) : 1;
  const lift = g > RUN ? smooth(RUN, 1, g) * h * 0.12 : 0;
  const act = [px + R * 0.35, y0 + gap / 2 + B * 0.9 * bump(px + R * 0.35) - st.lw * 2.2];
  const hyb = [px - R * 0.2, y0 + gap / 2 + B * 0.9 * bump(px - R * 0.2) - st.lw * 2.2];
  const out = [px - R * 0.55, y0 - gap / 2 - B * 1.25 - lift];
  const len = Math.max(0, px - x0 - R * 0.4);
  const rna = [act, hyb, [px - R * 0.45, y0 - h * 0.02 - lift * 0.5], out];
  const M = Math.max(2, Math.round(len / 6));
  for (let i = 1; i <= M; i++) { const s = (i / M) * len; rna.push([out[0] - s, out[1] - h * 0.05 * smooth(0, w * 0.15, s) - lift + Math.sin(s * 0.06 + t * sp * 1.4) * h * 0.022]); }
  if (len > 2 || g < RUN) d.swash(rna, st.lw * 3.6);
  if (len > w * 0.05) { const [x, y] = rna[rna.length - 1]; d.text('5′', x - fs * 0.6, y - fs * 0.5, { size: fs * 0.8, fam: 'body', weight: 700 }); }
  // 이름표는 떨어져 나온 RNA의 가운데 위에
  if (len > w * 0.15) { const [x, y] = rna[3 + Math.floor((rna.length - 4) / 2)]; d.text('RNA', x, y - fs * 1.3, { size: fs * 0.9, fam: 'mono', weight: 600 }); }
  c.restore();
  // active site의 Mg²⁺와 들어오는 NTP
  d.bead(act[0] + R * 0.12, act[1] + st.lw * 1.4, Math.max(3, w * 0.009), st.p.hi);
  for (let k = 0; k < 3; k++) {
    const u = ((t * sp * 0.9 + k / 3) % 1);
    const nx = lerp(px + R * 1.1, act[0] + R * 0.1, smooth(0, 1, u)), ny = lerp(y0 + h * 0.3, act[1], smooth(0, 1, u));
    if (g < RUN) { const a0 = c.globalAlpha; c.globalAlpha = a0 * (u < 0.15 ? u / 0.15 : u > 0.85 ? (1 - u) / 0.15 : 1); d.bead(nx, ny, Math.max(3.5, w * 0.011), st.p.hi); c.globalAlpha = a0; }
  }
}

const SCENES = { 15: energy, 16: stairs, 17: cycle, 18: membrane, 19: zscheme, 20: calvin, 24: amino, 28: fork, 29: rnap };
/* 둥근 그림: 가로로 긴 자리(휴대폰 · 태블릿의 단원 머리)에서는 큰 번호 오른쪽에 둡니다 */
export const ROUND = new Set([17, 20, 24]);

/* 캔버스 하나를 맡습니다. mode: 'loop'(보이면 계속) · 'hover'(마우스 올릴 때만 움직임). box: 그림을 둘 자리(0~1) */
export function mountScene(cv, kind, o = {}) {
  const ctx = cv.getContext('2d');
  const st = { r: Array.from({ length: 60 }, (_, i) => ((Math.sin(i * 12.9898 + (+kind || 1) * 78.233) * 43758.5453) % 1 + 1) % 1), boil: 0, amp: 0.9, lw: 2.6, p: palette(kind) };
  const ptr = { x: 0.5, y: 0.5, on: false };
  const box = o.box || [0.04, 0.06, 0.96, 0.96];
  let W = 0, H = 0, raf = 0, last = 0, t = o.t0 ?? 2.4, running = false, visible = true, dead = false;
  let k = kind;
  const host = o.host || cv.parentElement;
  function size() {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function frame() {
    st.p = palette(k);
    st.boil = REDUCED ? 0 : Math.floor(t * 5);
    ctx.setTransform(Math.min(window.devicePixelRatio || 1, 2), 0, 0, Math.min(window.devicePixelRatio || 1, 2), 0, 0);
    ctx.clearRect(0, 0, W, H);
    const bx = box[0] * W, by = box[1] * H, bw = (box[2] - box[0]) * W, bh = (box[3] - box[1]) * H;
    st.lw = Math.max(1.8, Math.min(3.2, bw / 170)); st.amp = 0.9; st.sc = 1;
    ctx.save(); ctx.translate(bx, by);
    const local = { x: (ptr.x * W - bx) / bw, y: (ptr.y * H - by) / bh, on: ptr.on };
    (SCENES[k] || cycle)(ctx, bw, bh, t, local, st, makeDraw(ctx, st));
    ctx.restore();
  }
  function loop(now) {
    if (dead) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    t += dt;
    frame();
    if (running && visible && !document.hidden) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; }
  }
  const start = () => { if (REDUCED || dead) return; running = true; if (!raf) raf = requestAnimationFrame(loop); };
  const stop = () => { running = false; };
  size(); frame();
  const ro = new ResizeObserver(() => { size(); frame(); }); ro.observe(cv);
  let io = null;
  if (o.mode === 'loop') {
    io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) start(); }, { threshold: 0.02 });
    io.observe(cv); start();
  }
  const onMove = (e) => { const r = cv.getBoundingClientRect(); ptr.x = (e.clientX - r.left) / r.width; ptr.y = (e.clientY - r.top) / r.height; ptr.on = true; if (REDUCED) frame(); };
  const onEnter = () => { ptr.on = true; if (o.mode === 'hover') start(); };
  const onLeave = () => { ptr.on = false; if (o.mode === 'hover') { stop(); } };
  host?.addEventListener('pointermove', onMove, { passive: true });
  host?.addEventListener('pointerenter', onEnter);
  host?.addEventListener('pointerleave', onLeave);
  const onVis = () => { if (!document.hidden && running) start(); };
  document.addEventListener('visibilitychange', onVis);
  return {
    set(kind2) { if (kind2 === k) return; k = kind2; t = 2.4; frame(); },
    redraw: frame,
    destroy() { dead = true; ro.disconnect(); io?.disconnect(); host?.removeEventListener('pointermove', onMove); host?.removeEventListener('pointerenter', onEnter); host?.removeEventListener('pointerleave', onLeave); document.removeEventListener('visibilitychange', onVis); },
  };
}

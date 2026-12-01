/* 움직이는 그림(2026-12-01): 그림 안의 입자(.mv)와 도는 부품(.mv-spin)을 단계마다 움직인다.
   사용자: ‘QH₂가 실제로 움직인다던가 … 보여 주는 게 좋아 보임’. 그리는 쪽은 js/fig/core.js의 GO, POP, SPIN.
   - 단계별: 지금 단계의 장면을 처음부터 되풀이한다.
   - 전체: 1단계 장면부터 차례로 이어서 되풀이한다.
   - 빈칸: 멈춘다. 움직이는 입자의 글자가 빈칸의 답을 알려 주지 않게.
   - 화면 밖이거나 탭이 가려지면 쉬고, 움직임 줄이기 설정이면 처음부터 움직이지 않는다(그림은 그대로). */
import { loop, REDUCED, smooth, clamp } from '../sim/kit.js';

const REST = 0.9; /* 장면이 끝나고 다시 시작하기 전 쉬는 시간(초) */
const FADE = 0.18;
const live = new Set();

/* 점들 → 길이를 따라 고르게 나눈 점들. curve면 Catmull-Rom으로 부드럽게 */
function densify(pts, curve) {
  if (!curve || pts.length < 3) return pts;
  const out = [];
  const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    for (let j = 0; j < 10; j++) {
      const t = j / 10, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function lengths(pts) {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return acc;
}
function along(pts, acc, u) {
  if (pts.length === 1) return pts[0];
  const L = acc[acc.length - 1] * u;
  let i = 1;
  while (i < acc.length - 1 && acc[i] < L) i++;
  const seg = acc[i] - acc[i - 1] || 1, f = (L - acc[i - 1]) / seg;
  return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
}

function parse(el) {
  const [at, d, pre, hold] = el.dataset.t.split(',').map(Number);
  const f = el.dataset.f || '';
  const raw = el.dataset.p.split(' ').map((s) => s.split(',').map(Number));
  const w = +el.dataset.w || 0;
  const pts = w ? raw : densify(raw, f.includes('c'));
  const tok = { el, k: +el.dataset.k || 0, at, d: Math.max(0.01, d), pre, hold, w, raw, pts, acc: lengths(pts), lin: f.includes('l'), pop: f.includes('p'), pulse: f.includes('u'), fade: !f.includes('f') };
  /* 점마다 쉬면(hop) 구간마다 같은 시간을 쓰고, 구간 사이에 w초씩 쉰다 */
  tok.travel = w ? tok.d * (raw.length - 1) + w * (raw.length - 2) : tok.d;
  tok.end = hold < 0 ? Infinity : at + tok.travel + hold;
  return tok;
}
/* 장면 안 시각 τ에서 입자의 자리 */
function posAt(t, tau) {
  const u = clamp((tau - t.at) / t.travel, 0, 1);
  if (!t.w) return along(t.pts, t.acc, t.lin ? u : smooth(u));
  const per = t.d + t.w, local = Math.max(0, tau - t.at);
  const i = Math.min(t.raw.length - 2, Math.floor(local / per));
  const v = clamp((local - i * per) / t.d, 0, 1);
  const a = t.raw[i], b = t.raw[i + 1], s = t.lin ? v : smooth(v);
  return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
}

export function figMotion(fg) {
  if (REDUCED || !fg) return null;
  if (fg._mo) return fg._mo;
  const svg = fg.querySelector('.fg-svg > svg');
  if (!svg) return null;
  const els = [...svg.querySelectorAll('.mv')];
  const spins = [...svg.querySelectorAll('.mv-spin')].map((el) => { const [cx, cy, per] = el.dataset.r.split(',').map(Number); return { el, k: +el.dataset.k || 0, cx, cy, per, a: 0 }; });
  if (!els.length && !spins.length) return null;
  /* 입자는 맨 위 한 겹으로 옮긴다. 뒤에 그린 그림에 가리지 않게 */
  const top = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  top.setAttribute('class', 'mv-top');
  svg.appendChild(top);
  els.forEach((el) => top.appendChild(el));
  const toks = els.map(parse);
  const keys = [...new Set([...toks, ...spins].map((t) => t.k))].sort((a, b) => a - b);
  const steps = keys.filter((k) => k > 0);
  const span = (k) => {
    const ends = toks.filter((t) => t.k === k).map((t) => (t.end === Infinity ? t.at + t.travel + 0.6 : t.end));
    return Math.max(2.2, ...ends) + REST;
  };
  const spans = new Map(keys.map((k) => [k, span(k)]));
  let mode = 'off', cur = 1, clock = 0, base = 0;
  const hide = (t) => { if (t.shown) { t.el.setAttribute('opacity', '0'); t.shown = false; } };
  function draw(t, tau, len) {
    const from = t.at - t.pre, to = t.end === Infinity ? len - 0.15 : t.end;
    if (tau < from || tau > to) { hide(t); return; }
    const [x, y] = posAt(t, tau);
    let op = 1, sc = 1;
    if (t.fade) op = Math.min(1, (tau - from) / FADE, (to - tau) / FADE);
    if (t.pop) { const p = clamp((tau - t.at) / 0.28, 0, 1); sc = 0.45 + 0.55 * smooth(p); if (tau < t.at) op = 0; }
    if (t.pulse && tau > t.at) sc *= 1 + 0.12 * Math.sin((tau - t.at) * 9);
    t.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${sc !== 1 ? ` scale(${sc.toFixed(3)})` : ''}`);
    t.el.setAttribute('opacity', Math.max(0, op).toFixed(2));
    t.shown = true;
  }
  /* 지금 움직일 단계와 그 장면 안의 시각 */
  function scene() {
    if (mode === 'step') { const len = spans.get(cur) || 0; return len ? [cur, clock % len, len] : [cur, 0, 0]; }
    if (!steps.length) return [0, 0, 0];
    const total = steps.reduce((s, k) => s + spans.get(k), 0);
    let r = clock % total;
    for (const k of steps) { const len = spans.get(k); if (r < len) return [k, r, len]; r -= len; }
    return [steps[0], 0, spans.get(steps[0])];
  }
  const lp = loop(svg, (dt) => {
    if (mode === 'off') return false;
    clock += dt;
    const [k, tau, len] = scene();
    const len0 = spans.get(0) || 0, tau0 = len0 ? (clock + base) % len0 : 0;
    for (const t of toks) {
      if (t.k === 0 && len0) draw(t, tau0, len0);
      else if (t.k === k && len) draw(t, tau, len);
      else hide(t);
    }
    for (const s of spins) {
      if (s.k !== 0 && s.k !== k) continue;
      s.a = (s.a + (360 * dt) / s.per) % 360;
      s.el.setAttribute('transform', `rotate(${s.a.toFixed(1)} ${s.cx} ${s.cy})`);
    }
    return true;
  });
  const mo = {
    svg,
    /* 단계별: k단계 장면을 처음부터 */
    step(k) { mode = 'step'; cur = k; clock = 0; toks.forEach(hide); lp.kick(); },
    /* 전체: 1단계부터 차례로 */
    all() { mode = 'all'; clock = 0; toks.forEach(hide); lp.kick(); },
    off() { mode = 'off'; toks.forEach(hide); },
    stop() { mode = 'off'; lp.stop(); live.delete(mo); },
  };
  fg._mo = mo;
  live.add(mo);
  return mo;
}

/* 화면을 바꿀 때: 사라진 그림의 고리를 멈춘다 */
export function sweepMotion() {
  for (const mo of live) if (!mo.svg.isConnected) mo.stop();
}

/* 그림의 보기 방식에 맞춰 움직임을 켜고 끈다 */
export function syncMotion(fg) {
  const mo = figMotion(fg);
  if (!mo) return;
  const m = fg.dataset.mode;
  if (m === 'drill') mo.off();
  else if (m === 'step') mo.step(+fg.dataset.cur || 1);
  else mo.all();
}

/* 움직이는 그림(2026-12-01): 단계별로 볼 때 지금 단계의 장면을 한 번 움직이고, 끝난 자리에 멈춘다.
   사용자: ‘QH₂가 실제로 움직인다던가 … 보여 주는 게 좋아 보임’, ‘요소가 없어지잖아. 계속 이어지게,
   화살표 같은 표시는 그 단계에서만, 배경에 안 움직이는 화합물을 남겨 두지 마’.
   - 배우(.act, core.js의 ACT): 화합물. 단계가 바뀌어도 사라지지 않고 앞 단계가 끝난 자리에서 이어서 움직인다.
     k단계를 열면 언제나 ‘k−1단계가 끝난 상태’에서 시작하므로, 건너뛰거나 뒤로 가도 앞뒤가 맞는다.
   - 입자(.mv, GO와 POP): 빛, 전자처럼 그 단계에만 잠깐 나왔다가 들어가는 것.
   - 도는 부품(.mv-spin): 그 단계가 움직이는 동안 돌고, 단계가 끝날 때 꼭 처음 자리로 돌아온다(바퀴 수를 맞춘다).
   - 배우가 있는 그림에는 live를 붙인다. 그러면 단계별에서 지난 단계의 화살표와 글이 감춰지고(main.js sfApply),
     CMP로 묶은 정지 화합물 그림도 감춰진다(css). ‘전체’와 ‘빈칸’은 움직이지 않는 원래 그림이다.
   - 화면 밖이거나 탭이 가려지면 쉬고, 움직임 줄이기 설정이면 처음부터 움직이지 않는다(그림은 원래대로). */
import { loop, REDUCED, smooth, clamp } from '../sim/kit.js';

const FADE = 0.18;
/* 빠르기: 그림에 적은 시간(초)을 이만큼 늘여 움직인다. 2026-12-01 사용자: ‘지금은 좀 빨라’ */
const PACE = 1.7;
const live = new Set();

/* 점들 → curve면 Catmull-Rom으로 부드럽게 */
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
/* 길 하나: raw 점들(첫 점이 출발점). hop이면 점마다 쉬며 구간마다 d초 */
function route(raw, d, hop, curve, lin) {
  const pts = hop ? raw : densify(raw, curve);
  const travel = raw.length < 2 ? d : hop ? d * (raw.length - 1) + hop * (raw.length - 2) : d;
  return { raw, pts, acc: lengths(pts), d, hop, lin, travel };
}
function posOn(r, local) {
  if (r.raw.length < 2) return r.raw[0];
  if (!r.hop) { const u = clamp(local / r.travel, 0, 1); return along(r.pts, r.acc, r.lin ? u : smooth(u)); }
  const per = r.d + r.hop, t = Math.max(0, local);
  const i = Math.min(r.raw.length - 2, Math.floor(t / per));
  const v = clamp((t - i * per) / r.d, 0, 1), s = r.lin ? v : smooth(v);
  const a = r.raw[i], b = r.raw[i + 1];
  return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
}

/* 입자(GO, POP): 그 단계에만 */
function parseTok(el) {
  const [at, d, pre, hold] = el.dataset.t.split(',').map(Number);
  const f = el.dataset.f || '';
  const raw = el.dataset.p.split(' ').map((s) => s.split(',').map(Number));
  const r = route(raw, Math.max(0.01, d), +el.dataset.w || 0, f.includes('c'), f.includes('l'));
  return { el, k: +el.dataset.k || 0, at, pre, hold, r, pop: f.includes('p'), pulse: f.includes('u'), fade: !f.includes('f'), end: hold < 0 ? -1 : at + r.travel + hold };
}
/* 배우(ACT): 처음 자리와 단계마다의 움직임. 움직임마다 출발점을 미리 계산해 둔다 */
function parseAct(el) {
  const p0 = el.dataset.p0.split(',').map(Number);
  const looks = [...el.children];
  const moves = (el.dataset.mv ? el.dataset.mv.split(';') : []).map((s) => {
    const [k, at, d, hop, f, look, pts] = s.split('|');
    return { k: +k, at: +at, d: Math.max(0.01, +d), hop: +hop, f, look: +look, pts: pts ? pts.split(' ').map((q) => q.split(',').map(Number)) : [] };
  }).sort((a, b) => a.k - b.k || a.at - b.at);
  let pos = p0, vis = +el.dataset.v0, lk = 0;
  for (const m of moves) {
    m.from = { pos, vis, lk };
    m.r = route([pos, ...m.pts], m.d, m.hop, m.f.includes('c'), m.f.includes('l'));
    if (m.pts.length) pos = m.pts[m.pts.length - 1];
    if (m.look >= 0) lk = m.look;
    if (m.f.includes('i')) vis = 1;
    if (m.f.includes('o')) vis = 0;
    m.to = { pos, vis, lk };
  }
  return { el, looks, p0, v0: +el.dataset.v0, moves, lk: -1, shown: false };
}
/* 모양이 바뀌는 길과 옮겨 가는 묶음(.mv-mp, core.js의 MP와 MG): 미리 계산한 칸의 숫자를 이어 그린다.
   그 단계 전에는 처음 모양, 지난 단계면 끝 모양(‘k−1단계가 끝난 상태’와 같다) */
const NUM = /-?\d+(?:\.\d+)?/g;
function parseMp(el) {
  const [at, d] = el.dataset.t.split(',').map(Number);
  const raw = el.dataset.kf.split('|'), grp = !!el.dataset.g;
  const kf = raw.map((s) => (s.match(NUM) || []).map(Number));
  const op = el.dataset.op ? el.dataset.op.split(',').map(Number) : null;
  const kv = el.dataset.kv ? el.dataset.kv.split(',').map(Number) : null;
  return { el, k: +el.dataset.k || 0, at, d: Math.max(0.01, d), lin: !!el.dataset.l, grp, raw, kf, op, kv,
    tpl: grp ? null : raw[0].split(NUM), same: kf.every((a) => a.length === kf[0].length),
    fin: el.getAttribute(grp ? 'transform' : 'd'), fop: el.getAttribute('opacity'), v: -1 };
}
function drawMp(m, k, tau) {
  let v = m.k < k ? 1 : m.k > k ? 0 : clamp((tau - m.at) / m.d, 0, 1);
  if (!m.lin) v = smooth(v);
  if (v === m.v) return;
  m.v = v;
  /* 칸 i와 i+1 사이의 f. kv가 있으면 칸마다 v가 따로 적혀 있다 */
  const n = m.kf.length - 1;
  let i = 0, f = 0;
  if (m.kv) { while (i < n - 1 && m.kv[i + 1] < v) i++; const a = m.kv[i], b = m.kv[Math.min(n, i + 1)]; f = b > a ? clamp((v - a) / (b - a), 0, 1) : 0; }
  else { const x = v * n; i = Math.max(0, Math.min(n - 1, Math.floor(x))); f = n ? x - i : 0; }
  if (!m.same || !n) { const j = Math.min(n, Math.round(i + f)); m.el.setAttribute(m.grp ? 'transform' : 'd', m.grp ? `translate(${m.kf[j].join(' ')})` : m.raw[j]); }
  else {
    const a = m.kf[i], b = m.kf[i + 1];
    const num = (j) => +(a[j] + (b[j] - a[j]) * f).toFixed(1);
    if (m.grp) m.el.setAttribute('transform', `translate(${num(0)} ${num(1)})`);
    else { let s = m.tpl[0]; for (let j = 0; j < a.length; j++) s += num(j) + m.tpl[j + 1]; m.el.setAttribute('d', s); }
  }
  if (m.op) { const o = n ? m.op[i] + ((m.op[i + 1] ?? m.op[i]) - m.op[i]) * f : m.op[0]; m.el.setAttribute('opacity', clamp(o, 0, 1).toFixed(2)); }
}
function resetMp(m) {
  m.el.setAttribute(m.grp ? 'transform' : 'd', m.fin);
  if (m.fop === null) m.el.removeAttribute('opacity'); else m.el.setAttribute('opacity', m.fop);
  m.v = -1;
}
/* k단계를 시작할 때의 상태 */
function startOf(a, k) {
  let st = { pos: a.p0, vis: a.v0, lk: 0 };
  for (const m of a.moves) { if (m.k >= k) break; st = m.to; }
  return st;
}

export function figMotion(fg) {
  if (REDUCED || !fg) return null;
  if (fg._mo !== undefined) return fg._mo;
  fg._mo = null;
  const svg = fg.querySelector('.fg-svg > svg');
  if (!svg) return null;
  const els = [...svg.querySelectorAll('.mv')];
  const acts = [...svg.querySelectorAll('.act')].map(parseAct);
  const spins = [...svg.querySelectorAll('.mv-spin')].map((el) => { const [cx, cy, per] = el.dataset.r.split(',').map(Number); return { el, k: +el.dataset.k || 0, cx, cy, per, a: 0 }; });
  const mps = [...svg.querySelectorAll('.mv-mp')].map(parseMp);
  /* 배우가 있는 그림만 움직인다. 입자만 있는 그림은 이어지지 않으므로 그대로 둔다 */
  if (!acts.length) return null;
  /* 입자도 맨 위 한 겹으로. 뒤에 그린 그림에 가리지 않게 */
  let top = svg.querySelector(':scope > .mv-top');
  if (!top) { top = document.createElementNS('http://www.w3.org/2000/svg', 'g'); top.setAttribute('class', 'mv-top'); svg.appendChild(top); }
  els.forEach((el) => top.appendChild(el));
  const toks = els.map(parseTok);
  if (acts.length) fg.classList.add('live');
  /* 단계가 움직이는 시간 */
  const span = (k) => {
    let e = 0.6;
    for (const t of toks) if (t.k === k) e = Math.max(e, t.end < 0 ? t.at + t.r.travel + 0.3 : t.end);
    for (const a of acts) for (const m of a.moves) if (m.k === k) e = Math.max(e, m.at + m.r.travel + (m.f.includes('p') ? 0.32 : m.f.includes('o') || m.f.includes('i') ? FADE + 0.04 : 0.1));
    for (const m of mps) if (m.k === k) e = Math.max(e, m.at + m.d + 0.1);
    return e;
  };
  let mode = 'off', cur = 1, clock = 0, len = 0;

  const hideTok = (t) => { if (t.shown) { t.el.setAttribute('opacity', '0'); t.shown = false; } };
  function drawTok(t, tau) {
    const from = t.at - t.pre, to = t.end < 0 ? Infinity : t.end;
    if (tau < from || tau > to) { hideTok(t); return; }
    const [x, y] = posOn(t.r, tau - t.at);
    let op = 1, sc = 1;
    if (t.fade) op = Math.min(1, (tau - from) / FADE, to === Infinity ? 1 : (to - tau) / FADE);
    if (t.pop) { const p = clamp((tau - t.at) / 0.28, 0, 1); sc = 0.45 + 0.55 * smooth(p); if (tau < t.at) op = 0; }
    if (t.pulse && tau > t.at) sc *= 1 + 0.12 * Math.sin((tau - t.at) * 9);
    t.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${sc !== 1 ? ` scale(${sc.toFixed(3)})` : ''}`);
    t.el.setAttribute('opacity', Math.max(0, op).toFixed(2));
    t.shown = true;
  }
  function drawAct(a, k, tau) {
    let st = startOf(a, k), pos = st.pos, op = st.vis ? 1 : 0, lk = st.lk, sc = 1;
    for (const m of a.moves) {
      if (m.k !== k) continue;
      if (tau < m.at) break;
      const local = tau - m.at;
      if (m.look >= 0) lk = m.look;
      if (m.f.includes('i')) { op = Math.min(1, local / FADE); if (m.f.includes('p')) sc = 0.45 + 0.55 * smooth(clamp(local / 0.28, 0, 1)); }
      if (local < m.r.travel) { pos = posOn(m.r, local); break; }
      pos = m.to.pos;
      if (m.f.includes('o')) op = Math.max(0, 1 - (local - m.r.travel) / FADE);
    }
    if (lk !== a.lk) { a.looks.forEach((g, i) => { g.style.display = i === lk ? '' : 'none'; }); a.lk = lk; }
    a.el.setAttribute('transform', `translate(${pos[0].toFixed(1)} ${pos[1].toFixed(1)})${sc !== 1 ? ` scale(${sc.toFixed(3)})` : ''}`);
    a.el.setAttribute('opacity', op.toFixed(2));
    a.shown = op > 0;
  }
  const hideAll = () => { toks.forEach(hideTok); acts.forEach((a) => { a.el.setAttribute('opacity', '0'); a.shown = false; }); spins.forEach((s) => { s.el.removeAttribute('transform'); s.a = 0; }); mps.forEach(resetMp); };
  function frame() {
    const tau = Math.min(clock, len);
    for (const t of toks) { if (t.k === cur) drawTok(t, tau); else hideTok(t); }
    for (const a of acts) drawAct(a, cur, tau);
    for (const m of mps) drawMp(m, cur, tau);
    /* 도는 부품: 한 바퀴 시간(per)에 가장 가까운 정수 바퀴를 돌아 끝에는 원래 그림과 같은 자리 */
    for (const s of spins) {
      if (s.k !== 0 && s.k !== cur) { if (s.a) { s.el.removeAttribute('transform'); s.a = 0; } continue; }
      const n = Math.max(1, Math.round((len * PACE) / Math.abs(s.per))) * Math.sign(s.per);
      s.a = len ? (360 * n * tau) / len : 0;
      s.el.setAttribute('transform', `rotate(${(s.a % 360).toFixed(1)} ${s.cx} ${s.cy})`);
    }
  }
  const lp = loop(svg, (dt) => {
    if (mode !== 'step') return false;
    clock += dt / PACE;
    frame();
    return clock < len; /* 다 움직이면 그 자리에 멈춘다 */
  });
  const mo = {
    svg, live: acts.length > 0,
    /* k단계를 k−1단계가 끝난 상태에서 처음부터 한 번 */
    step(k) { mode = 'step'; cur = k; clock = 0; len = span(k); frame(); lp.kick(); },
    /* 시험용: 지금 단계의 t초 자리로(끝은 end) */
    seek(t) { if (mode === 'step') { clock = Math.min(t, len); frame(); } },
    end() { mo.seek(len); },
    get dur() { return len; },
    off() { mode = 'off'; hideAll(); },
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

/* 그림의 보기 방식에 맞춰: 단계별이면 지금 단계를 움직이고, 전체와 빈칸은 원래 그림 */
export function syncMotion(fg) {
  const mo = figMotion(fg);
  if (!mo) return;
  if (fg.dataset.mode === 'step') mo.step(+fg.dataset.cur || 1);
  else mo.off();
}

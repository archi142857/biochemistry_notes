/* 직접 해 보는 그림(반응형 개념)의 공용 도구: SVG 만들기, 돌리기와 끌기, 버튼과 스위치, 상태 줄, 보일 때만 움직이기.
   그림 하나는 js/sim/<id>.js가 mount(root)로 붙이고 { destroy }를 돌려준다. 계획은 docs/interactive.md */

export const NS = 'http://www.w3.org/2000/svg';
export const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const mod = (a, n) => ((a % n) + n) % n;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const rad = (d) => (d * Math.PI) / 180;
export const smooth = (t) => t * t * (3 - 2 * t);
/* 각도 차이를 −180 ~ 180으로 */
export const wrap = (d) => mod(d + 180, 360) - 180;
export const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
/* 영어 이름 뒤 조사(pair: '이가', '은는', '을를', '과와', '으로로'). 끝소리에 받침이 있으면 앞 것을 쓴다.
   ㄹ 받침(…l, …le)은 '로'만 받침 없는 쪽. 이 사이트의 읽기: Pol I(원)과 P680, P700, P960(공)은 받침, Pol II와 III(투, 쓰리)는 없음.
   끝의 괄호(cytochrome c(Fe³⁺))는 앞말을 따른다 */
export function josa(w, pair) {
  const t = String(w).replace(/\s*\([^)]*\)$/, '').trim();
  const rieul = /(l|le|L)$/.test(t);
  const bat = rieul || /([nm]|ine|one|ene)$/.test(t) || /[MN]$/.test(t) || /(^|\s)I$/.test(t) || /\bP\d+$/.test(t);
  if (pair === '으로로') return bat && !rieul ? '으로' : '로';
  return bat ? pair[0] : pair[1];
}

/* SVG 요소 하나 */
export function s(tag, attrs = {}, parent = null, text = null) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
  if (text !== null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
/* HTML 요소 하나 */
export function h(tag, attrs = {}, parent = null, text = null) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (attrs[k] === undefined || attrs[k] === null || attrs[k] === false) continue;
    if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
  }
  if (text !== null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
export const set = (e, attrs) => { for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
/* 바뀔 때만 글자 바꾸기(화면 읽기 프로그램과 그리기 비용 때문에) */
export const txt = (e, v) => { v = String(v); if (e.textContent !== v) e.textContent = v; };
/* 수학 각도(동쪽 0°, 반시계 +)로 점 하나. SVG는 y가 아래로 커진다 */
export const pt = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy - r * Math.sin(rad(deg))];
export const P = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
/* 수학 각도 a0에서 a1까지 반시계로 도는 호(경로 조각) */
export function arc(cx, cy, r, a0, a1, move = true) {
  const p0 = pt(cx, cy, r, a0), p1 = pt(cx, cy, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `${move ? 'M' : 'L'}${P(p0)}A${r} ${r} 0 ${large} 0 ${P(p1)}`;
}

/* 화면 좌표 → SVG 좌표 */
export function svgPoint(svg, ev) {
  const p = svg.createSVGPoint();
  p.x = ev.clientX; p.y = ev.clientY;
  const m = svg.getScreenCTM();
  return m ? p.matrixTransform(m.inverse()) : p;
}

/* 끌기 공통: 누른 곳에서 시작해 움직인 만큼 onMove, 손을 떼면 onEnd. 조금이라도 움직였으면 뒤따르는 click을 한 번 막는다 */
function drag(el, svg, { start, move, end }) {
  let id = null, moved = 0;
  const down = (ev) => {
    if (ev.button !== undefined && ev.button !== 0) return;
    if (start(svgPoint(svg, ev), ev) === false) return;
    id = ev.pointerId; moved = 0;
    try { el.setPointerCapture(id); } catch (e) { /* 일부 브라우저는 SVG에서 못 함 */ }
    el.classList.add('is-drag');
    ev.preventDefault();
  };
  const mv = (ev) => { if (id === null || ev.pointerId !== id) return; moved += move(svgPoint(svg, ev)) || 0; };
  const up = (ev) => {
    if (id === null || ev.pointerId !== id) return;
    id = null; el.classList.remove('is-drag');
    if (moved > 2) { const kill = (e) => { e.stopPropagation(); e.preventDefault(); }; el.addEventListener('click', kill, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', kill, { capture: true }), 0); }
    end && end(moved);
  };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', mv);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
}

/* 가운데(cx, cy)를 두고 돌리기. onDelta(각도 변화, 반시계 +) */
export function dragRotate(el, { svg, cx, cy, onDelta, onStart, onEnd }) {
  let last = 0;
  const ang = (p) => (Math.atan2(-(p.y - cy), p.x - cx) * 180) / Math.PI;
  return drag(el, svg, {
    start: (p) => { last = ang(p); onStart && onStart(); },
    move: (p) => { const a = ang(p); const d = wrap(a - last); last = a; if (d) onDelta(d); return Math.abs(d); },
    end: onEnd,
  });
}

/* 옆으로 밀기. onDelta(SVG 좌표의 x 변화) */
export function dragX(el, { svg, onDelta, onStart, onEnd }) {
  let last = 0;
  return drag(el, svg, {
    start: (p) => { last = p.x; onStart && onStart(); },
    move: (p) => { const d = p.x - last; last = p.x; if (d) onDelta(d); return Math.abs(d); },
    end: onEnd,
  });
}

/* 화면에 보일 때만 도는 고리. tick(dt 초)가 false를 돌려주면 쉬고, kick()으로 다시 깨운다 */
export function loop(el, tick) {
  let raf = 0, last = 0, seen = true, dead = false;
  const frame = (t) => {
    raf = 0;
    if (dead || !seen || document.hidden) { last = 0; return; }
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t;
    if (tick(dt) !== false) raf = requestAnimationFrame(frame); else last = 0;
  };
  const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => { seen = es.some((x) => x.isIntersecting); if (seen) kick(); }) : null;
  io && io.observe(el);
  const vis = () => { if (!document.hidden) kick(); };
  document.addEventListener('visibilitychange', vis);
  return { kick, stop() { dead = true; cancelAnimationFrame(raf); io && io.disconnect(); document.removeEventListener('visibilitychange', vis); } };
}

/* 그림 카드 뼈대(모든 그림이 같은 틀): 머리, 해 볼 것(lead 한 문장), 그림, 방금 일어난 일(say), 숫자(tally, 4개까지),
   주요 조작(ctl, 2–3개), 더 해 보기(more, 접혀 있음), 부품 설명(info), 고증 메모. 보이는 순서는 css의 order가 정한다 */
export function card(root, { eyebrow = '직접 해 보기', title, lead = '', notes = [] }) {
  root.innerHTML = '';
  root.classList.add('sim-on');
  const head = h('div', { class: 'sim-h' }, root);
  h('span', { class: 'sim-eb' }, head, eyebrow);
  h('h3', {}, head, title);
  if (lead) h('p', { class: 'sim-lead' }, root, lead);
  const stage = h('div', { class: 'sim-stage' }, root);
  const say = h('p', { class: 'sim-say', role: 'status', 'aria-live': 'polite' }, root);
  const ctl = h('div', { class: 'sim-ctl' }, root);
  const moreBox = h('details', { class: 'sim-more' }, root);
  h('summary', {}, moreBox, '더 해 보기');
  const more = h('div', { class: 'sim-ctl' }, moreBox);
  const meta = h('p', { class: 'sim-meta' }, root);
  const info = h('p', { class: 'sim-info' }, root);
  let det = null;
  if (notes.length) {
    det = h('details', { class: 'sim-notes' }, root);
    h('summary', {}, det, '고증 메모');
    const ul = h('ul', {}, det);
    notes.forEach((n) => { const li = h('li', {}, ul); li.innerHTML = n; });
  }
  return { root, head, stage, ctl, more, meta, say, info, notes: det };
}

/* 그림 한 칸(제목 + SVG) */
export function pane(stage, caption, viewBox, label, { center = false } = {}) {
  /* 너비 600 이상인 그림은 휴대폰에서 줄이지 않고 옆으로 밀어 보게(css .sim-pane.sim-wide).
     center: 고리처럼 가운데가 중요한 그림은 처음에 가운데가 보이게 밀어 둔다 */
  const fig = h('figure', { class: 'sim-pane' + (+String(viewBox).split(/\s+/)[2] >= 600 ? ' sim-wide' : '') }, stage);
  h('figcaption', {}, fig, caption);
  const svg = s('svg', { viewBox, class: 'fx sim-svg', role: 'group', 'aria-label': label || caption }, fig);
  if (center) requestAnimationFrame(() => { if (fig.scrollWidth > fig.clientWidth) fig.scrollLeft = (fig.scrollWidth - fig.clientWidth) / 2; });
  return { fig, svg };
}

export function button(parent, label, onClick, cls = 'btn ghost sm') {
  const b = h('button', { class: cls + (label === '처음으로' ? ' sim-reset' : ''), type: 'button' }, parent, label);
  b.addEventListener('click', onClick);
  return b;
}
/* 켜고 끄는 스위치(사이트의 .tgl 모양) */
export function toggle(parent, label, on, onChange, title) {
  const b = h('button', { class: 'tgl', type: 'button', 'aria-pressed': String(!!on), title }, parent);
  h('i', {}, b);
  b.appendChild(document.createTextNode(label));
  b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); onChange(v); });
  return { el: b, set(v) { b.setAttribute('aria-pressed', String(!!v)); }, get on() { return b.getAttribute('aria-pressed') === 'true'; } };
}
/* 여럿 중 하나(사이트의 .seg 모양). items: [[값, 이름], ...] */
export function seg(parent, items, value, onChange, label) {
  const w = h('div', { class: 'seg', role: 'group', 'aria-label': label }, parent);
  const bs = items.map(([v, name]) => {
    const b = h('button', { type: 'button', 'aria-pressed': String(v === value) }, w, name);
    b.addEventListener('click', () => { api.set(v); onChange(v); });
    return [v, b];
  });
  const api = { el: w, set(v) { bs.forEach(([x, b]) => b.setAttribute('aria-pressed', String(x === v))); } };
  return api;
}
/* 슬라이더: 이름, 최솟값, 최댓값, 보여 줄 모양 */
let measureCtx = null;
/* w: 막대 폭(px). 값 글의 폭은 가장 긴 값에 맞춰 둔다. 자리 수가 늘어도(950 → 1000 ppm) 글 폭이 그대로라
   같은 줄의 버튼이 다음 줄로 밀렸다 돌아오지 않는다. css의 최소 폭보다 좁게 줄이지는 않는다 */
export function slider(parent, label, { min, max, step = 1, value, fmt = (v) => String(v), w }, onInput) {
  const l = h('label', { class: 'sim-sl' }, parent);
  h('span', { class: 'sim-sl-k' }, l, label);
  const i = h('input', { type: 'range', min, max, step, value }, l);
  if (w) i.style.width = `${w}px`;
  const out = h('output', {}, l, fmt(value));
  const n = Math.max(1, Math.round((max - min) / step)), k = Math.min(n, 200), texts = new Set([fmt(min), fmt(max)]);
  for (let j = 0; j <= k; j++) texts.add(fmt(+(min + Math.round((j * n) / k) * step).toFixed(6)));
  let base = -1;
  const fit = () => {
    if (!out.isConnected) return;
    const cs = getComputedStyle(out);
    if (base < 0) base = parseFloat(cs.minWidth) || 0;
    const c = measureCtx || (measureCtx = document.createElement('canvas').getContext('2d'));
    if (!c) return;
    c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    let wd = 0; texts.forEach((t) => { wd = Math.max(wd, c.measureText(String(t)).width); });
    out.style.minWidth = `${Math.ceil(Math.max(base, wd + 1))}px`;
  };
  requestAnimationFrame(() => { fit(); if (document.fonts) document.fonts.load(measureCtx ? measureCtx.font : '12px monospace').then(fit, () => {}); });
  i.addEventListener('input', () => { out.textContent = fmt(+i.value); onInput(+i.value); });
  return { input: i, out, set(v) { i.value = v; out.textContent = fmt(v); } };
}
/* 이름 붙은 묶음(조작 줄 안에서 '이름 + 버튼들') */
export function group(parent, label) {
  const g = h('div', { class: 'sim-grp' }, parent);
  if (label) h('span', { class: 'sim-grp-k' }, g, label);
  return g;
}

/* 부품 누르기: 누르거나 마우스를 올리면 설명 줄에 이름과 하는 일. defs[k] = [이름, 설명] 또는 () => [이름, 설명] */
export function parts(svgs, info, defs, empty = '부품을 누르면 이름과 하는 일이 나와요.') {
  let pinned = null;
  const list = [].concat(svgs);
  const get = (k) => { const d = defs[k]; return typeof d === 'function' ? d() : d; };
  const mark = (k) => list.forEach((svg) => svg.querySelectorAll('[data-part]').forEach((e) => e.classList.toggle('is-pick', e.dataset.part === k)));
  const show = (k) => { const d = get(k); if (!d) return; info.innerHTML = `<b>${d[0]}</b> ${d[1]}`; mark(k); };
  const clear = () => { if (pinned) return show(pinned); info.textContent = empty; mark(null); };
  const over = (e) => { const p = e.target.closest('[data-part]'); if (p && e.pointerType === 'mouse') show(p.dataset.part); };
  const out = (e) => { if (e.pointerType === 'mouse' && e.target.closest('[data-part]')) clear(); };
  const click = (e) => { const p = e.target.closest('[data-part]'); if (!p) return; pinned = pinned === p.dataset.part ? null : p.dataset.part; pinned ? show(pinned) : clear(); };
  list.forEach((svg) => { svg.addEventListener('pointerover', over); svg.addEventListener('pointerout', out); svg.addEventListener('click', click); });
  clear();
  return { show, clear, refresh() { if (pinned) show(pinned); } };
}

/* 상태 줄: 너무 자주 바꾸지 않게(화면 읽기 프로그램이 따라 읽을 수 있게) */
export function sayer(el, gap = 700) {
  let last = 0, next = null, timer = 0;
  const put = (m) => { el.innerHTML = m; last = performance.now(); };
  return (m, now = false) => {
    if (!m) return;
    const t = performance.now();
    clearTimeout(timer);
    if (now || t - last >= gap) { next = null; put(m); }
    else { next = m; timer = setTimeout(() => { if (next) put(next); next = null; }, gap - (t - last)); }
  };
}

/* 숫자 칸: defs = [[키, 이름, 처음 값]]. set(키, 값, 설명) */
export function tally(parent, defs) {
  const w = h('div', { class: 'sim-tally' }, parent);
  const map = {};
  defs.forEach(([k, label, v = 0]) => {
    const d = h('div', { class: 'sim-t', 'data-k': k }, w);
    const b = h('b', {}, d, String(v));
    const sp = h('span', {}, d, label);
    const sm = h('small', {}, d, '');
    map[k] = { d, b, sp, sm, v };
  });
  return {
    el: w,
    set(k, v, note) {
      const m = map[k]; if (!m) return;
      if (String(v) !== m.b.textContent) { m.b.textContent = String(v); if (!REDUCED) { m.d.classList.remove('bump'); void m.d.offsetWidth; m.d.classList.add('bump'); } }
      if (note !== undefined) txt(m.sm, note);
      m.v = v;
    },
    get: (k) => map[k] && map[k].v,
  };
}

/* 움직이는 것들: 점에서 점으로(또는 경로 함수로) 옮기고, 끝나면 지우거나 콜백 */
export function movers() {
  const list = [];
  return {
    get size() { return list.length; },
    /* add(el, [x0, y0], [x1, y1], 초, 설정) 또는 add(el, t => [x, y], 초, 설정) */
    add(el, from, to, dur = 0.5, o = {}) {
      let path;
      if (typeof from === 'function') { path = from; o = (typeof dur === 'object' && dur) || {}; dur = typeof to === 'number' ? to : 0.5; }
      else path = (t) => [lerp(from[0], to[0], t), lerp(from[1], to[1], t)];
      if (REDUCED) dur = 0.001;
      const m = { el, path, dur, t: 0, delay: o.delay || 0, fade: o.fade, keep: o.keep, done: o.done };
      if (m.delay > 0) el.style.opacity = '0';
      list.push(m);
      return m;
    },
    /* 끝난 것이 있으면 한 번 더 true: 끝날 때 바뀐 상태를 다음 장면에서 이어 받게 */
    tick(dt) {
      let ended = false;
      for (let i = list.length - 1; i >= 0; i--) {
        const m = list[i];
        if (m.delay > 0) { m.delay -= dt; if (m.delay > 0) continue; m.el.style.opacity = ''; }
        m.t += dt / m.dur;
        const t = Math.min(1, m.t), [x, y] = m.path(smooth(t));
        m.el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        if (m.fade) m.el.style.opacity = t > 0.65 ? String(Math.max(0, 1 - (t - 0.65) / 0.35)) : '';
        if (m.t >= 1) { list.splice(i, 1); if (!m.keep) m.el.remove(); ended = true; m.done && m.done(); }
      }
      return list.length > 0 || ended;
    },
    clear() { list.splice(0).forEach((m) => { if (!m.keep) m.el.remove(); }); },
  };
}

/* 작은 동그라미 표(H⁺, e⁻ 같은 입자) */
export function token(parent, label, cls, x = 0, y = 0, r = 8.5) {
  const g = s('g', { class: 'tok ' + cls, transform: `translate(${x} ${y})` }, parent);
  s('circle', { r }, g);
  s('text', { y: r * 0.4, 'text-anchor': 'middle' }, g, label);
  return g;
}

/* 차례로 일어날 일: 조건이 맞고 시간이 되면 한 번씩. tasks = [{ id, gap, when: () => bool, run: () => void }] */
export function scheduler(tasks) {
  const t = Object.fromEntries(tasks.map((x) => [x.id, 0]));
  return {
    tick(dt) {
      let busy = false;
      for (const x of tasks) {
        if (t[x.id] > 0) { t[x.id] -= dt; busy = true; continue; }
        if (x.when()) { x.run(); t[x.id] = REDUCED ? 0.02 : x.gap; busy = true; }
      }
      return busy;
    },
    reset() { for (const k in t) t[k] = 0; },
  };
}

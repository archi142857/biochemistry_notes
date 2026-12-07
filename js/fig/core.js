/* 그림 그리기 바탕: 작은 SVG 그리기 함수, 이름표(빈칸), 단계(단계별 그림), 움직임, 그림 목록
   L(...)로 만든 이름표는 '빈칸' 모드에서 번호로 가려진다.
   S(k, fn)으로 묶은 것은 '단계별' 모드에서 k단계부터 보이고, k단계에서 형광펜이 칠해진다.
   ACT는 단계가 바뀌어도 사라지지 않고 자리를 이어 가는 화합물(배우), GO와 POP은 그 단계에만 잠깐 나오는 입자(빛, 전자),
   SPIN은 도는 부품이다. S(k) 안에서 부르면 k단계의 장면이 되고, js/fig/motion.js가 그 단계일 때 한 번 움직인다.
   배우가 있는 그림은 단계별로 볼 때 지난 단계의 화살표와 글을 감추고, CMP로 묶은 정지 화합물 그림도 감춘다
   (docs/interactive.md ‘움직이는 그림’). */

const SIZE = { s: 11.5, m: 13, l: 15, xl: 19 };
export function measure(str, size = 13, bold = false) {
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

/* 움직이는 입자의 모양. 가운데가 (0, 0)이고 motion.js가 옮긴다 */
const hexD = (r) => { let d = ''; for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i; d += `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; } return d + 'Z'; };
const circ = (r, t, ty = r * 0.38) => `<circle r="${r}"/>${t ? `<text y="${ty.toFixed(1)}" text-anchor="middle">${escx(t)}</text>` : ''}`;
const pill = (t, hgt = 18) => { const w = Math.max(hgt, measure(t, 10, true) + 12); return `<rect x="${(-w / 2).toFixed(1)}" y="${-hgt / 2}" width="${w.toFixed(1)}" height="${hgt}" rx="${hgt / 2}"/><text y="3.6" text-anchor="middle">${escx(t)}</text>`; };
export const TOK = {
  e: ['el', () => circ(8.5, 'e⁻', 3.2)],
  h: ['hp', () => circ(8.5, 'H⁺', 3.4)],
  w: ['wat', () => circ(11, 'H₂O', 3.6)],
  o2: ['o2', () => circ(10.5, 'O₂', 3.8)],
  q: ['mq', () => `<path d="${hexD(14)}"/><text y="4" text-anchor="middle">Q</text>`],
  qh2: ['mqh', () => `<path d="${hexD(16)}"/><text y="3.8" text-anchor="middle">QH₂</text>`],
  ph: ['mph', () => '<circle class="glow" r="15"/><circle r="9.5"/><text y="3.4" text-anchor="middle">빛</text>'],
  ex: ['mex', () => '<circle class="glow" r="22"/>'],
  pc: ['mpc', () => circ(12.5, 'Pc', 4)],
  fd: ['mfd', () => circ(12.5, 'Fd', 4)],
  co2: ['mco2', () => circ(11, 'CO₂', 3.6)],
  atp: ['matp', () => pill('ATP')],
  adp: ['madp', () => pill('ADP')],
  pi: ['mpi', () => circ(9, 'Pᵢ', 3.4)],
  nadph: ['mnad', () => pill('NADPH')],
  nadp: ['mnadp', () => pill('NADP⁺')],
};
/* 글자를 바꾼 토큰({ t: '6 ATP', cls: 'matp', pill: true })은 cls로 같은 모양을 빌린다.
   효소 모양은 ell: [rx, ry](타원), box: [w, h, rx](둥근 네모), d: 'M…'(아무 모양, 가운데가 0 0)로(box와 d는 t가 있으면 가운데에 글자, 높이는 ty), cls 'menz'(라임), 'menz msoft'(옅은 라임), 'menz mwhite'(흰 작은 원) */
const tokCls = (k) => 'tok ' + (typeof k === 'string' ? TOK[k][0] : (k.cls || 'mt-' + (k.c || 'ink')) + (k.big ? ' mt-big' : ''));
const tokShape = (k) => (typeof k === 'string' ? TOK[k][1]() : k.ring ? `<circle r="${k.r || 34}"/>` : k.ell ? `<ellipse rx="${k.ell[0]}" ry="${k.ell[1]}"/>` : k.d ? `<path d="${k.d}"/>${k.t ? `<text y="${k.ty ?? 4}" text-anchor="middle">${escx(k.t)}</text>` : ''}` : k.box ? `<rect x="${-k.box[0] / 2}" y="${-k.box[1] / 2}" width="${k.box[0]}" height="${k.box[1]}" rx="${k.box[2] ?? 5}"/>${k.t ? `<text y="${k.ty ?? 4}" text-anchor="middle">${escx(k.t)}</text>` : ''}` : (String(k.t).length <= 3 || k.big) && !k.pill ? circ(k.r || 11, k.t, k.big ? 5 : (k.r || 11) * 0.36) : pill(k.t, k.h));
/* 두 점 사이를 bend만큼 휜 곡선을 점 여러 개로(A의 bend와 같은 곡선) */
export function bendPts([x1, y1], [x2, y2], bend) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / L) * bend, cy = my + (dx / L) * bend;
  const out = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t; out.push([a * x1 + b * cx + c * x2, a * y1 + b * cy + c * y2]); }
  return out;
}

export function canvas(w, h) {
  const parts = [];
  const labels = [];
  const actors = [];
  let step = 0;
  /* o.nd: ‘빈칸’에서는 감춘다. 빈칸의 답(효소 이름)을 그대로 적은 안내 글에 쓴다 */
  const tcls = (o) => ['t-' + (o.s || 'm'), o.b ? 't-b' : '', o.c ? 't-' + o.c : '', o.mono ? 't-mono' : '', o.disp ? 't-disp' : '', o.h ? 't-halo' : '', o.nd ? 't-nodrill' : ''].join(' ').trim();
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
  /* MP와 MG의 때(k단계, at, d)와 미리 계산한 칸들. 투명도가 끝에 1보다 작으면 원래 그림도 그 투명도 */
  const mpVs = (o) => o.ts || Array.from({ length: (o.n ?? 30) + 1 }, (_, i) => i / (o.n ?? 30));
  const mpData = (o, kf, op, vs) => `data-k="${step}" data-t="${+(+(o.at || 0)).toFixed(3)},${+(+(o.d ?? 1)).toFixed(3)}"${o.lin ? ' data-l="1"' : ''}${o.ts ? ` data-kv="${vs.map((v) => +(+v).toFixed(4)).join(',')}"` : ''} data-kf="${kf.join('|')}"${op.length ? ` data-op="${op.join(',')}"${op[op.length - 1] < 1 ? ` opacity="${op[op.length - 1]}"` : ''}` : ''}`;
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
    /* 단계: k단계부터 보이는 묶음. o.hl = [x, y, w, h] 그 단계일 때 칠할 자리, o.on = 다시 칠할 단계들, o.until = 이 단계까지만 보임.
       o.hlLive: 움직이는 장면(LIVE)이 따로 있을 때 그 장면에서 칠할 자리(null이면 칠하지 않음). 이때 o.hl은 원래 그림(CMP)에서만.
       o.fade = [나타나는 초, 기다림, 사라지는 초, 기다림]: 입자가 다 들어간 뒤에 색이나 글이 바뀌게(뒤의 둘을 빼면 앞과 같음) */
    S(k, fn, o = {}) {
      parts.push(`<g class="sp" data-s="${k}"${o.on ? ` data-on="${[].concat(o.on).join(' ')}"` : ''}${o.until ? ` data-u="${o.until}"` : ''}${o.keep ? ' data-keep="1"' : ''}${o.fade ? ` style="--fi: ${o.fade[0]}s ${o.fade[1]}s; --fo: ${o.fade[2] ?? o.fade[0]}s ${o.fade[3] ?? o.fade[1]}s"` : ''}>`);
      const hlr = (b) => `<rect class="sp-hl" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="${o.hr ?? 14}"/>`;
      if ('hlLive' in o) { if (o.hl) parts.push(`<g class="cmp">${hlr(o.hl)}</g>`); if (o.hlLive) parts.push(`<g class="lv">${hlr(o.hlLive)}</g>`); }
      else if (o.hl) parts.push(hlr(o.hl));
      const was = step; step = k;
      fn(); parts.push('</g>');
      step = was;
      return api;
    },
    /* 늘 보이는 것을 ks단계에서 칠하기 */
    MARK(ks, x, y, w2, h2, o = {}) { parts.push(`<rect class="sp-mk" data-on="${[].concat(ks).join(' ')}" x="${x}" y="${y}" width="${w2}" height="${h2}" rx="${o.r ?? 14}"/>`); return api; },
    /* 그림 위 단계 번호 */
    N(k, x, y) { parts.push(`<g class="sp-n"><circle cx="${x}" cy="${y}" r="12.5"/><text x="${x}" y="${y + 4.6}" text-anchor="middle">${k}</text></g>`); return api; },
    /* 빛: 물결 화살표 */
    WAVE(x1, y1, x2, y2, o = {}) {
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      const amp = o.amp ?? 5, per = o.per ?? 15, run = len - 12, steps = Math.max(8, Math.round(run / 2.5));
      let d = `M${x1} ${y1}`;
      for (let i = 1; i <= steps; i++) { const t = (i / steps) * run; const a = Math.sin((t / per) * 2 * Math.PI) * amp; d += `L${(x1 + ux * t - uy * a).toFixed(1)} ${(y1 + uy * t + ux * a).toFixed(1)}`; }
      d += `L${x2} ${y2}`;
      parts.push(`<path d="${d}" class="${o.c || 's-ink'}"${mk({ m: o.m ?? true })}/>`);
      return api;
    },
    /* 전자 */
    E1(x, y, o = {}) { parts.push(`<g class="eo"><circle cx="${x}" cy="${y}" r="${o.r ?? 10}" class="s-pen f-pen"/><text x="${x}" y="${y + 4}" text-anchor="middle" class="t-s t-b t-pen">e⁻</text></g>`); return api; },
    /* ───── 움직임 ─────
       GO(종류, 점들, 설정): 점들을 따라 움직이는 입자. 종류는 TOK의 이름('e', 'h', 'w', 'o2', 'q', 'qh2', 'ph', 'pc', 'fd', 'atp' …)
         이거나 { t: '글자', c: '색 이름' }.
         점들: [[x, y], ...]. 설정: at 시작(초), d 걸리는 시간, pre 출발 전에 보이는 시간, hold 도착 뒤 머무는 시간(-1이면 장면 끝까지),
         bend 두 점 사이를 휘게, curve 여러 점을 부드럽게, hop 점마다 쉬기(쉬는 초), lin 같은 빠르기로,
         n 개수, gap 하나씩 나오는 간격(초), dx와 dy 하나씩 어긋나는 거리, pop 나타날 때 커지기, pulse 머무는 동안 깜빡이기
       POP(종류, x, y, 설정): 그 자리에 나타났다 사라진다(pop이 기본)
       SPIN(cx, cy, 한 바퀴 초, fn): fn으로 그린 부품이 그 단계일 때 돈다(음수면 반대로) */
    GO(kind, pts, o = {}) {
      const n = o.n || 1;
      for (let i = 0; i < n; i++) {
        const ox = (o.dx || 0) * i, oy = (o.dy || 0) * i;
        let p = pts.map(([x, y]) => [x + ox, y + oy]);
        if (o.bend && p.length === 2) p = bendPts(p[0], p[1], o.bend);
        const at = (o.at || 0) + (o.gap || 0) * i;
        const t = [at, o.d ?? 1, o.pre ?? 0.2, o.hold ?? 0.3].map((v) => +(+v).toFixed(3)).join(',');
        const flag = [o.lin ? 'l' : '', o.curve ? 'c' : '', o.pop ? 'p' : '', o.pulse ? 'u' : '', o.fade === false ? 'f' : ''].join('');
        parts.push(`<g class="mv ${tokCls(kind)}" data-k="${step}" data-p="${p.map(([x, y]) => `${+x.toFixed(1)},${+y.toFixed(1)}`).join(' ')}" data-t="${t}"${o.hop ? ` data-w="${o.hop}"` : ''}${flag ? ` data-f="${flag}"` : ''} opacity="0" aria-hidden="true">${tokShape(kind)}</g>`);
      }
      return api;
    },
    POP(kind, x, y, o = {}) { return api.GO(kind, [[x, y]], { pop: true, pre: 0, d: 0.3, ...o }); },
    /* 배우: ACT(종류, x, y, { hide })가 돌려준 것에 S(k) 안에서 .go(점들, 설정), .show(설정), .hide(설정), .as(종류, 설정)
       go는 지금 자리에서 출발한다. 설정: at, d, hop, curve, lin, in(나타나며 출발), out(도착하면 사라짐), as(출발할 때 모양 바꿈), pop */
    ACT(kind, x, y, o = {}) {
      const a = { kinds: [kind], p0: [x, y], v0: o.hide ? 0 : 1, early: !!o.early, moves: [] };
      actors.push(a);
      const look = (k2) => { let i = a.kinds.indexOf(k2); if (i < 0) { a.kinds.push(k2); i = a.kinds.length - 1; } return i; };
      const h = {
        go(pts, m = {}) {
          a.moves.push({ k: step, at: m.at || 0, d: m.d ?? 1, hop: m.hop || 0, pts, look: m.as ? look(m.as) : -1,
            f: [m.in ? 'i' : '', m.out ? 'o' : '', m.curve ? 'c' : '', m.lin ? 'l' : '', m.pop ? 'p' : ''].join('') });
          return h;
        },
        show(m = {}) { return h.go([], { d: 0.05, pop: true, ...m, in: true }); },
        hide(m = {}) { return h.go([], { d: 0.05, ...m, out: true }); },
        as(k2, m = {}) { return h.go([], { d: 0.05, ...m, as: k2 }); },
      };
      return h;
    },
    /* 배우와 같은 화합물을 정지 그림으로 그린 것: ‘전체’와 ‘빈칸’에서만 보인다 */
    CMP(fn) { parts.push('<g class="cmp">'); fn(); parts.push('</g>'); return api; },
    /* 단계별로 움직일 때만 보이는 장면(CMP의 반대). 칸으로 나눈 원래 그림 대신 장면 하나에서 이어 보여 줄 때 */
    LIVE(fn) { parts.push('<g class="lv">'); fn(); parts.push('</g>'); return api; },
    SPIN(cx, cy, per, fn) {
      parts.push(`<g class="mv-spin" data-k="${step}" data-r="${cx},${cy},${per}">`);
      fn(); parts.push('</g>');
      return api;
    },
    /* 모양이 이어서 바뀌는 길(MP)과 옮겨 가는 묶음(MG). S(k) 안에서 부르면 k단계에 at초부터 d초 동안 v가 0에서 1로 간다(lin이 아니면 부드럽게).
       MP(f, o): f(v)는 SVG 길(d). v가 달라도 명령과 숫자의 개수가 같아야 하고 숫자만 바뀐다(원호는 3차 곡선 몇 개로).
         n칸으로 미리 계산해 두고 그 사이는 숫자를 이어 그린다. o.ts = [0, …, 1]이면 그 v들에서만 계산한다(움직이지 않는 동안은 칸을 줄인다).
         o.c 선 종류, o.m 화살촉, o.op(v) 투명도(0~1).
       MG(f, fn, o): f(v)는 [x, y]. fn으로 (0, 0) 둘레에 그린 것(글 따위)이 그 자리로 옮겨 간다. o.op(v)는 MP와 같다.
       ‘전체’와 ‘빈칸’에서는 v = 1의 모습이다 */
    MP(f, o = {}) {
      const vs = mpVs(o), kf = vs.map((v) => f(v)), op = o.op ? vs.map((v) => +(+o.op(v)).toFixed(2)) : [];
      parts.push(`<path d="${kf[kf.length - 1]}" class="mv-mp ${o.c || 's-ink'}" ${mpData(o, kf, op, vs)}${mk({ m: o.m })}/>`);
      return api;
    },
    MG(f, fn, o = {}) {
      const vs = mpVs(o), kf = vs.map((v) => { const [x, y] = f(v); return `${+(+x).toFixed(1)},${+(+y).toFixed(1)}`; }), op = o.op ? vs.map((v) => +(+o.op(v)).toFixed(2)) : [];
      parts.push(`<g class="mv-mp" data-g="1" transform="translate(${kf[kf.length - 1].replace(',', ' ')})" ${mpData(o, kf, op, vs)}>`);
      fn(); parts.push('</g>');
      return api;
    },
    pt(cx, cy, a, r) { return [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)]; },
    out(cls = '') {
      /* 처음부터 보이는 배우도 처음 쓰이는 단계에서야 나타난다(그 전 단계 배경에 가만히 놓이지 않게).
         다만 다른 배우가 와서 멈추는 자리(전자를 받는 Q, Pc, Fd)는 그 단계부터 보인다 */
      const ends = actors.map((b) => { let p = b.p0; return b.moves.map((m) => { if (m.pts.length) p = m.pts[m.pts.length - 1]; return { k: m.k, p }; }); });
      actors.forEach((a, i) => {
        const k1 = a.moves.length ? Math.min(...a.moves.map((m) => m.k)) : 0;
        if (a.v0 !== 1 || k1 <= 1 || a.early) return;
        let from = k1;
        ends.forEach((es, j) => { if (j !== i) for (const e of es) if (e.k < from && Math.hypot(e.p[0] - a.p0[0], e.p[1] - a.p0[1]) < 26) from = e.k; });
        if (from > 1) { a.v0 = 0; a.moves.unshift({ k: from, at: 0, d: 0.05, hop: 0, pts: [], look: -1, f: 'ip' }); }
      });
      const acts = actors.map((a) => {
        const mv = a.moves.map((m) => [m.k, +(+m.at).toFixed(3), +(+m.d).toFixed(3), m.hop, m.f, m.look, m.pts.map(([x, y]) => `${+(+x).toFixed(1)},${+(+y).toFixed(1)}`).join(' ')].join('|')).join(';');
        const looks = a.kinds.map((k, i) => `<g class="lk ${tokCls(k)}"${i ? ' style="display:none"' : ''}>${tokShape(k)}</g>`).join('');
        return `<g class="act" data-p0="${a.p0.join(',')}" data-v0="${a.v0}" data-mv="${mv}" opacity="0" aria-hidden="true">${looks}</g>`;
      }).join('');
      return `<svg class="fx ${cls}" viewBox="0 0 ${w} ${h}" role="img" xmlns="http://www.w3.org/2000/svg">${parts.join('')}${acts ? `<g class="mv-top">${acts}</g>` : ''}</svg>`;
    },
  };
  return api;
}

export const badge = (g, x, y, s, kind = 'ok') => {
  const w = measure(s, 11.5, true) + 16;
  g.R(x, y - 13, w, 20, { r: 10, c: kind === 'red' ? 's-red f-red' : kind === 'pen' ? 's-pen f-pen' : 's-ok f-ok', dd: false });
  g.T(x + w / 2, y + 1, s, { s: 's', b: true, c: kind === 'red' ? 'red' : kind === 'pen' ? 'pen' : 'ok' });
};
export const hp = (g, x, y, n, dir = 'up', o = {}) => { // proton 화살표
  const len = o.len || 46;
  g.A(x, y, x, dir === 'up' ? y - len : y + len, { c: 's-red', m: 'red' });
  if (o.none) return;
  const tx = x + (o.dx ?? 8), ty = dir === 'up' ? y - len + 4 : y + len;
  if (o.blank) g.L(tx, ty, `${n}H⁺`, { s: 's', b: true, c: 'red', a: 's', alts: [String(n), `${n}H+`, `${n} H+`] });
  else g.T(tx, ty, `${n}H⁺`, { s: 's', b: true, c: 'red', a: 's' });
};


/* ───────────────────────────────── 그림 목록 ───────────────────────────────── */
/* ───── 정확한 도형과 배우 (20.1f calvindetail, 20.3 ppp, pppmodes, 24.1b glnenz) ─────
   길: 선분 L, 2차 곡선 Q, 3차 곡선 C, 타원 호 E를 이어 SVG 길(d)과 촘촘한 점(pts)을 함께 만든다.
   배우에게는 그 점을 그대로 줘서 그린 선 위를 가게 한다 */
export const f1 = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
export const rad = (d) => (d * Math.PI) / 180;
export const path = (p) => {
  const pts = [p];
  let d = `M${f1(p)}`;
  const last = () => pts[pts.length - 1];
  const api = {
    L(q) { const a = last(), n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 5)); for (let i = 1; i <= n; i++) pts.push([a[0] + ((q[0] - a[0]) * i) / n, a[1] + ((q[1] - a[1]) * i) / n]); d += `L${f1(q)}`; return api; },
    C(c1, c2, q) {
      const a = last(), n = Math.max(3, Math.ceil((Math.hypot(c1[0] - a[0], c1[1] - a[1]) + Math.hypot(c2[0] - c1[0], c2[1] - c1[1]) + Math.hypot(q[0] - c2[0], q[1] - c2[1])) / 5));
      for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; pts.push([v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * q[0], v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * q[1]]); }
      d += `C${f1(c1)} ${f1(c2)} ${f1(q)}`; return api;
    },
    /* 2차 곡선은 같은 모양의 3차 곡선으로 */
    Q(c, q) { const a = last(); return api.C([a[0] + ((c[0] - a[0]) * 2) / 3, a[1] + ((c[1] - a[1]) * 2) / 3], [q[0] + ((c[0] - q[0]) * 2) / 3, q[1] + ((c[1] - q[1]) * 2) / 3], q); },
    E(e, a0, a1) {
      const n = Math.max(3, Math.ceil((rad(Math.abs(a1 - a0)) * Math.max(e[2], e[3])) / 5));
      for (let i = 1; i <= n; i++) { const t = rad(a0 + ((a1 - a0) * i) / n); pts.push([e[0] + e[2] * Math.cos(t), e[1] + e[3] * Math.sin(t)]); }
      d += `A${e[2]} ${e[3]} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${f1(last())}`; return api;
    },
    pts: () => pts, d: () => d, end: () => last(),
  };
  return api;
};
export const lenOf = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
export const near = (pts, p) => { let b = 0, bd = 1e9; pts.forEach((q, i) => { const dd = Math.hypot(q[0] - p[0], q[1] - p[1]); if (dd < bd) { bd = dd; b = i; } }); return b; };
export const from = (pts, p, skip = 6) => pts.slice(Math.min(pts.length - 1, near(pts, p) + skip));   // p에서 가까운 점 조금 뒤부터
export const stopAt = (pts, x) => { let b = 0; pts.forEach((q, i) => { if (Math.abs(q[0] - x) < Math.abs(pts[b][0] - x)) b = i; }); return pts.slice(0, b + 1); };   // 꼭짓점 앞 x에서 멈춘다
/* aldolase: 반응물 둘이 와서 한가운데에서 만나 산물로 */
export const fork = (xl, xr, ys, m) => {
  const h = ys - m[1];
  return [path([xl, ys]).C([xl, ys - h * 0.55], [m[0], m[1] + h * 0.45], m), path([xr, ys]).C([xr, ys - h * 0.55], [m[0], m[1] + h * 0.45], m)];
};
/* transketolase, transaldolase: 반응물 쪽 두 팔(→ 꼭짓점)과 산물 쪽 두 화살표(꼭짓점 →)가 꼭짓점에서 맞닿는다.
   yb는 반응물 줄, yp는 산물 줄. 위로도 아래로도 쓴다 */
export const bridge = (xl, xr, yb, ap, yp) => {
  const w = (ap[0] - xl) * 0.45;
  const L = path([xl, yb]).C([xl, yb - (yb - ap[1]) * 0.6], [ap[0] - w, ap[1]], ap);
  const Rr = path([xr, yb]).C([xr, yb - (yb - ap[1]) * 0.6], [ap[0] + w, ap[1]], ap);
  const UL = path(ap).C([ap[0] - w, ap[1]], [xl, yp + (ap[1] - yp) * 0.6], [xl, yp]);
  const UR = path(ap).C([ap[0] + w, ap[1]], [xr, yp + (ap[1] - yp) * 0.6], [xr, yp]);
  return { L, R: Rr, UL, UR, low: () => path([xl, yb]).C([xl, yb - (yb - ap[1]) * 0.6], [ap[0] - w, ap[1]], ap).C([ap[0] + w, ap[1]], [xr, yb - (yb - ap[1]) * 0.6], [xr, yb]) };
};
/* 그리기와 배우: 배우는 지금 자리를 기억하고, 움직임은 길이에 맞춘 시간(o.v 빠르기, 기본 V) 또는 o.d초 */
export const stage = (g, V = 340) => {
  const draw = (pb, c = 'ink', mark = true) => g.P(pb.d(), mark ? { c: `s-${c}`, m: c } : { c: `s-${c}` });
  const actor = (kind, p, o) => { const h = g.ACT(kind, p[0], p[1], o); h.p = p; return h; };
  const mv = (h, pts, at, o = {}) => {
    const d = o.d ?? Math.max(o.min ?? 0.5, +(lenOf([h.p, ...pts]) / (o.v ?? V)).toFixed(2));
    h.go(pts, { at, d, curve: !!o.curve, lin: !!o.lin, as: o.as, out: o.out });
    h.p = pts[pts.length - 1];
    return +(at + d).toFixed(2);
  };
  return { draw, actor, mv };
};

export const FIGS = {};
/* steps: [[짧은 제목, 설명], ...] 이 있으면 단계별로 볼 수 있다. src: 따라 그린 슬라이드 */
export const def = (id, title, w, h, draw, cap = '', more = {}) => { FIGS[id] = { id, title, w, h, draw, cap, ...more }; };

/* ─────────────── 그리기 ─────────────── */
export function renderFig(id) {
  const f = FIGS[id];
  if (!f) return null;
  const g = canvas(f.w, f.h);
  f.draw(g);
  return { svg: g.out(), labels: g.labels, title: f.title, cap: f.cap, steps: f.steps || null, src: f.src || '' };
}

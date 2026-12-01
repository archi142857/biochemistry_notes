/* 18.4a chemiosmotic hypothesis 증명(Racker와 Stoeckenius): bacteriorhodopsin과 ATP synthase를 넣은 vesicle에 빛
   부품을 넣고 빼며 10초 실험을 하면 ATP가 생기는지 기록. 처리군과 대조군 4개(빛 OFF, bacteriorhodopsin 빼기, ATP synthase 빼기, uncoupler)
   방향: bacteriorhodopsin이 H⁺를 vesicle 안으로 퍼내고, ATP synthase로 나오며 바깥에서 ATP(mitochondria와 반대)
   모형: 펌핑 12 (1 − h/100) H⁺/s, 새는 것(닫힌 막 0.05 h, 열린 막 3 h, DNP +2 h), ATP synthase 0.25 (h − 20) H⁺/s, H⁺ 3개에 ATP 1 */
import { s, h, txt, loop, card, pane, button, toggle, seg, sayer, tally } from './kit.js';

const PARTS = [['light', '빛'], ['br', 'bacteriorhodopsin'], ['syn', 'ATP synthase'], ['closed', '닫힌 막'], ['adp', 'ADP + Pᵢ'], ['dnp', 'uncoupler (DNP)']];
const DESIGN = [
  ['treat', '처리군: 다 넣고 빛 ON', (c) => c.light && c.br && c.syn && c.closed && c.adp && !c.dnp],
  ['c1', '대조군: 빛 OFF', (c) => !c.light && c.br && c.syn && c.closed && c.adp && !c.dnp],
  ['c2', '대조군: bacteriorhodopsin 빼기', (c) => c.light && !c.br && c.syn && c.closed && c.adp && !c.dnp],
  ['c3', '대조군: ATP synthase 빼기', (c) => c.light && c.br && !c.syn && c.closed && c.adp && !c.dnp],
  ['c4', '대조군: uncoupler 넣기', (c) => c.light && c.br && c.syn && c.closed && c.adp && c.dnp],
];
const NOTES = [
  'Racker와 Stoeckenius의 실험(슬라이드 Part II p.2–3): halobacteria의 bacteriorhodopsin과 소 심장 mitochondria의 ATP synthase를 synthetic vesicle에 넣어요. bacteriorhodopsin은 빛을 받으면 H⁺를 퍼내요. 빛을 쪼이면 ATP가 생겨요. 전자전달계 없이 proton gradient만으로 ATP를 만든다는 증거예요.',
  '수업: 실험 설계 문제에서는 chemiosmotic hypothesis, Peter Mitchell, bacteriorhodopsin 같은 이름을 꼭 써요. 대조군 4개도 함께 써요: 빛 OFF, bacteriorhodopsin 빼기, ATP synthase 빼기, uncoupler.',
  '방향 함정: vesicle 실험에서는 H⁺를 vesicle 안으로 퍼내고 ATP는 바깥에서 생겨요. mitochondria와 반대예요. mitochondria는 바깥으로 퍼내고 matrix에서 ATP를 만들어요.',
  '속도와 pH 숫자는 모양을 보이려고 정한 값이에요. 막이 열려 있거나(닫힌 막을 끔) ADP + Pᵢ가 없어도 ATP가 생기지 않아요. 필요 3요소: proton pump, ATP synthase, 닫힌 막.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'chemiosmotic hypothesis 증명: vesicle 실험 설계하기',
    lead: '조건을 고르고 ‘10초 실험’을 눌러 ATP가 생기는지 기록해 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { c: { light: true, br: true, syn: true, closed: true, adp: true, dnp: false }, h: 0, atp: 0, t: 0, run: false, done: {}, rows: [] };

  const A = pane(ui.stage, 'synthetic vesicle (안: H⁺가 쌓이는 쪽)', '0 0 440 320', 'vesicle 실험');
  const v = A.svg;
  const C = [230, 170], R = 104;
  const sun = s('g', { class: 'pm-sun' }, v); s('circle', { cx: 44, cy: 40, r: 18 }, sun); s('text', { x: 44, y: 45, 'text-anchor': 'middle', class: 't-s t-b' }, sun, '빛');
  const rays = s('path', { d: 'M62 54L104 96M56 66L96 112M76 46L118 86', class: 'pm-ray' }, v);
  const ves = s('circle', { cx: C[0], cy: C[1], r: R, class: 'pm-ves' }, v);
  s('circle', { cx: C[0], cy: C[1], r: R - 10, class: 'pm-ves2' }, v);
  const hG = s('g', {}, v);
  /* bacteriorhodopsin(왼쪽 위), ATP synthase(오른쪽, 머리는 바깥) */
  const brG = s('g', { class: 'pm-br' }, v); s('rect', { x: 132, y: 92, width: 30, height: 40, rx: 8, transform: 'rotate(-40 147 112)' }, brG); s('text', { x: 108, y: 140, 'text-anchor': 'middle', class: 't-s t-b' }, brG, 'bR');
  const synG = s('g', { class: 'pm-syn' }, v); s('rect', { x: 322, y: 160, width: 22, height: 26, rx: 4 }, synG); s('path', { d: 'M344 173H366', class: 'pm-stalk' }, synG); s('circle', { cx: 384, cy: 173, r: 20 }, synG); s('text', { x: 384, y: 210, 'text-anchor': 'middle', class: 't-s t-b' }, synG, 'ATP synthase');
  const atpG = s('g', {}, v);
  const phT = s('text', { x: C[0], y: C[1] + 4, 'text-anchor': 'middle', class: 't-m t-b' }, v, '');
  const hole = s('path', { d: 'M226 66 l8 -8 M234 66 l-8 -8', class: 'pm-hole' }, v);
  const dnpT = s('text', { x: C[0], y: 300, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, '');

  const side = h('div', { class: 'pm-side' }, ui.stage);
  h('div', { class: 'pa-cap' }, side, '실험 기록');
  const checks = h('ul', { class: 'pm-ck' }, side);
  const ck = Object.fromEntries(DESIGN.map(([k, name]) => [k, h('li', {}, checks, name)]));
  const tbl = h('table', { class: 'pm-tb' }, side);
  const head = h('tr', {}, h('thead', {}, tbl));
  ['빛', 'bR', 'synthase', '막', 'ADP', 'DNP', 'ATP'].forEach((x) => h('th', {}, head, x));
  const tbody = h('tbody', {}, tbl);

  const tl = tally(ui.root, [['ph', 'vesicle 안 pH'], ['atp', '바깥 ATP'], ['t', '시간']]);
  ui.say.after(tl.el);
  const T = {};
  const PRE = { treat: {}, c1: { light: false }, c2: { br: false }, c3: { syn: false }, c4: { dnp: true } };
  seg(ui.ctl, [['treat', '처리군'], ['c1', '빛 OFF'], ['c2', 'bacteriorhodopsin 빼기'], ['c3', 'ATP synthase 빼기'], ['c4', 'uncoupler 넣기']], 'treat', (k) => { if (st.run) return; Object.assign(st.c, { light: true, br: true, syn: true, closed: true, adp: true, dnp: false }, PRE[k]); Object.entries(T).forEach(([kk, t]) => t.set(st.c[kk])); st.h = 0; st.atp = 0; st.t = 0; draw(); say(k === 'treat' ? '처리군: 부품을 다 넣고 빛을 켰어요. ‘10초 실험’을 눌러 보세요.' : '대조군으로 바꿨어요. ‘10초 실험’을 눌러 보세요.', true); }, '조건');
  PARTS.forEach(([k, name]) => { T[k] = toggle(ui.more, name, st.c[k], (x) => { st.c[k] = x; if (!st.run) { st.h = 0; st.atp = 0; st.t = 0; } draw(); }); });
  const runB = button(ui.ctl, '10초 실험', () => start(), 'btn sm');
  button(ui.more, '기록 지우기', () => { st.rows = []; st.done = {}; tbody.textContent = ''; say('기록을 지웠어요.', true); draw(); }, 'btn ghost sm');

  function start() {
    if (st.run) return;
    st.h = 0; st.atp = 0; st.t = 0; st.run = true;
    runB.setAttribute('aria-disabled', 'true');
    say('실험 중…', true);
    kick();
  }
  function step(dt) {
    const c = st.c;
    const pump = c.light && c.br ? 12 * Math.max(0, 1 - st.h / 100) : 0;
    const leak = ((c.closed ? 0.05 : 3) + (c.dnp ? 2 : 0)) * st.h;
    const syn = c.syn && c.adp ? 0.25 * Math.max(0, st.h - 20) : 0;
    st.h = Math.max(0, st.h + (pump - leak - syn) * dt);
    st.atp += (syn / 3) * dt;
    st.t += dt;
  }
  function finish() {
    st.run = false; runB.setAttribute('aria-disabled', 'false');
    const c = { ...st.c }, made = st.atp >= 1;
    st.rows.push({ c, atp: st.atp });
    const tr = h('tr', { class: made ? 'yes' : 'no' }, tbody);
    ['light', 'br', 'syn', 'closed', 'adp', 'dnp'].forEach((k) => h('td', {}, tr, k === 'closed' ? (c[k] ? '닫힘' : '열림') : c[k] ? 'O' : '–'));
    h('td', {}, tr, made ? `${Math.round(st.atp)}` : '없음');
    const hit = DESIGN.find(([, , f]) => f(c));
    if (hit) st.done[hit[0]] = true;
    const all = DESIGN.every(([k]) => st.done[k]);
    say(all ? '처리군과 대조군 4개를 모두 했어요. 빛, proton pump, ATP synthase가 다 있고 gradient가 유지될 때만 ATP가 생겨요. 전자전달계 없이 proton gradient만으로 ATP를 만든다는 증거예요(chemiosmotic hypothesis, Peter Mitchell).'
      : why(c, made, hit), true);
    draw();
  }
  function why(c, made, hit) {
    if (made) return `ATP ${Math.round(st.atp)}개가 바깥에서 생겼어요. bacteriorhodopsin이 H⁺를 vesicle 안으로 퍼내고, ATP synthase로 나오며 ATP를 만들어요. mitochondria와 방향이 반대예요.`;
    if (!c.light) return 'ATP가 없어요. 빛이 없으면 bacteriorhodopsin이 H⁺를 퍼내지 않아요.';
    if (!c.br) return 'ATP가 없어요. proton pump가 없으니 gradient가 생기지 않아요.';
    if (!c.closed) return 'ATP가 없어요. 막이 열려 있으면 퍼낸 H⁺가 바로 새어 나가 gradient가 쌓이지 않아요.';
    if (c.dnp) return 'ATP가 없어요. uncoupler가 H⁺를 막 너머로 실어 날라 gradient가 사라져요. pump는 일하지만 ATP synthase로 H⁺가 가지 않아요.';
    if (!c.syn) return 'ATP가 없어요. gradient는 생겼지만(pH가 내려감) ATP synthase가 없어 H⁺가 돌아 나오며 일할 곳이 없어요.';
    if (!c.adp) return 'ATP가 없어요. ADP와 Pᵢ가 없으면 ATP synthase가 만들 것이 없어요. gradient만 쌓여요.';
    return 'ATP가 없어요.';
  }
  function draw() {
    const c = st.c;
    sun.classList.toggle('off', !c.light); rays.style.opacity = c.light ? '' : '0';
    brG.style.display = c.br ? '' : 'none'; synG.style.display = c.syn ? '' : 'none';
    ves.classList.toggle('open', !c.closed); hole.style.display = c.closed ? 'none' : '';
    txt(dnpT, c.dnp ? 'DNP가 H⁺를 막 너머로 나름' : '');
    hG.textContent = '';
    const n = Math.min(40, Math.round(st.h / 2.5));
    for (let i = 0; i < n; i++) { const a = i * 2.39996, r = 30 + ((i * 37) % 58); s('text', { x: C[0] + r * Math.cos(a), y: C[1] + r * Math.sin(a) + 4, 'text-anchor': 'middle', class: 't-s t-b t-red' }, hG, 'H⁺'); }
    atpG.textContent = '';
    const m = Math.min(24, Math.round(st.atp / 2));
    for (let i = 0; i < m; i++) s('text', { x: 360 + (i % 4) * 20, y: 238 + Math.floor(i / 4) * 14, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, atpG, 'ATP');
    const ph = 7 - 2.5 * (st.h / 100);
    txt(phT, `안 pH ${ph.toFixed(1)}`);
    Object.entries(ck).forEach(([k, li]) => li.classList.toggle('ok', !!st.done[k]));
    tl.set('ph', ph.toFixed(1), '바깥 pH 7.0'); tl.set('atp', Math.round(st.atp)); tl.set('t', `${st.t.toFixed(1)}초`, '10초 실험');
    txt(ui.meta, `${PARTS.filter(([k]) => k !== 'closed' && st.c[k]).map(([, n]) => n).join(', ') || '부품 없음'} · 막 ${c.closed ? '닫힘' : '열림'} · 기록 ${st.rows.length}개`);
  }
  lp = loop(root, (dt) => {
    if (!st.run) return false;
    const k = dt * 2;
    for (let i = 0; i < 4; i++) step(k / 4);
    if (st.t >= 10) { st.t = 10; finish(); return false; }
    draw();
    return true;
  });
  draw();
  say('모든 부품을 넣은 처리군부터 ‘10초 실험’을 눌러 보세요.', true);
  return {
    destroy() { lp.stop(); }, _st: st,
    _exp: (cfg) => { Object.assign(st.c, cfg); Object.entries(T).forEach(([k, t]) => t.set(st.c[k])); st.h = 0; st.atp = 0; st.t = 0; st.run = true; while (st.t < 10) step(0.05); st.t = 10; finish(); return st.rows[st.rows.length - 1]; },
  };
}

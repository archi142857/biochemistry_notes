/* 19.2a, 19.6 빛 모으기: 파장을 골라 빛을 쏘면 pigment가 흡수하고, 들뜬 에너지가 resonance energy transfer로 reaction center까지 모여 charge separation
   - 전자가 아니라 에너지가 옮겨 간다. 바깥(chlorophyll b)에서 안(chlorophyll a), 가운데 special pair(P680)로 갈수록 에너지가 낮아 깔때기처럼 모인다
   - reaction center가 없으면 들뜬 에너지는 열과 형광으로 흩어진다(슬라이드 6 p.4)
   - accessory pigment를 끄면 가운데만 빛을 받아 모으는 빛이 크게 줄어든다(슬라이드 7 p.6) */
import { s, h, set, lerp, txt, loop, card, pane, button, toggle, slider, sayer, tally, movers, token, REDUCED } from './kit.js';

/* 흡수 곡선(대략, 용매 속 값): [중심 nm, 폭, 높이] */
const SPEC = {
  a: [[430, 18, 1.0], [662, 13, 0.82], [615, 14, 0.14]],
  b: [[453, 16, 1.0], [642, 13, 0.62], [595, 15, 0.1]],
  car: [[425, 14, 0.62], [450, 14, 0.95], [478, 13, 0.82]],
  rc: [[435, 18, 0.9], [680, 10, 0.8]],
};
const abs = (k, nm) => SPEC[k].reduce((v, [c, w, a]) => v + a * Math.exp(-((nm - c) ** 2) / (2 * w * w)), 0);
const NAME = { a: 'chlorophyll a', b: 'chlorophyll b', car: 'carotenoid', rc: 'special pair P680' };
const wl2rgb = (nm) => { // 보기용 색
  let r = 0, g = 0, b = 0;
  if (nm < 440) { r = -(nm - 440) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = -(nm - 510) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = -(nm - 645) / 65; } else r = 1;
  return `rgb(${Math.round(r * 230)},${Math.round(g * 210)},${Math.round(b * 230)})`;
};
const NOTES = [
  'resonance energy transfer의 세 단계(A: 빛이 accessory pigment의 전자를 들뜨게 함, B: 그 전자가 제자리로 돌아오며 에너지를 내놓음, C: 옆 pigment의 전자가 그 에너지를 받아 들뜸)는 슬라이드 7 p.6 그대로예요. 전자는 옮겨 가지 않아요.',
  '흡수 곡선은 용매 속 chlorophyll a(약 430, 662 nm), chlorophyll b(약 453, 642 nm), β-carotene(약 425, 450, 478 nm)의 대략 모양이에요. 잎 속에서는 몇 nm씩 옮겨 가요.',
  '바깥에서 안쪽으로 갈수록 흡수 파장이 길어(에너지가 낮아) 에너지가 reaction center 쪽으로만 흘러요(깔때기). special pair는 680 nm로 가장 낮아요.',
  'reaction center가 없으면 들뜬 전자가 제자리로 떨어지며 에너지가 열(과 형광)로 사라져요. reaction center에서는 들뜬 전자 자체를 옆 수용체(pheophytin)로 넘겨 charge separation이 일어나요(슬라이드 6 p.4).',
  'carotenoid는 빛을 더 모으고 light-harvesting system을 보호해요. 단풍이 드는 것은 chlorophyll이 먼저 분해되고 carotenoid가 남기 때문이에요(수업).',
];

export function mount(root, variant) {
  const ui = card(root, {
    title: variant === 'sep' ? '들뜬 전자: 열로 사라지거나 charge separation으로' : '빛 모으기: resonance energy transfer와 charge separation',
    lead: '파장을 고르고 pigment를 눌러 빛을 쏘아 보세요. 흡수된 에너지가 옆 pigment로 옮겨 가며 가운데 reaction center로 모여요. 초록 빛은 잘 흡수되지 않아요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { nm: variant === 'sep' ? 680 : 450, rc: true, acc: true, ph: 0, ab: 0, sep: 0, heat: 0, run: [] };

  const V = pane(ui.stage, 'light-harvesting complex (위에서 본 모습)', '0 0 420 380', '가운데 reaction center를 둘러싼 pigment들');
  const sv = V.svg;
  const CX = 210, CY = 190;
  // pigment 자리: 가운데 RC, 안쪽 고리 chl a 6, 바깥 고리 chl b 8, 사이 carotenoid 6
  const pig = [{ k: 'rc', x: CX, y: CY, r: 22 }];
  for (let i = 0; i < 6; i++) { const a = (i * 60) * Math.PI / 180; pig.push({ k: 'a', x: CX + 72 * Math.cos(a), y: CY + 72 * Math.sin(a), r: 15 }); }
  for (let i = 0; i < 6; i++) { const a = (i * 60 + 30) * Math.PI / 180; pig.push({ k: 'car', x: CX + 110 * Math.cos(a), y: CY + 110 * Math.sin(a), r: 11 }); }
  for (let i = 0; i < 8; i++) { const a = (i * 45 + 22.5) * Math.PI / 180; pig.push({ k: 'b', x: CX + 152 * Math.cos(a), y: CY + 152 * Math.sin(a) * 0.9, r: 15 }); }
  const lvl = { b: 3, car: 3, a: 2, rc: 1 };
  pig.forEach((p, i) => {
    p.i = i;
    p.g = s('g', { class: `an-p an-${p.k}`, 'data-i': i, role: 'button', tabindex: 0, 'aria-label': `${NAME[p.k]}에 빛 쏘기` }, sv);
    if (p.k === 'rc') { s('ellipse', { cx: p.x - 8, cy: p.y, rx: 11, ry: 18, class: 'an-body' }, p.g); s('ellipse', { cx: p.x + 8, cy: p.y, rx: 11, ry: 18, class: 'an-body' }, p.g); }
    else s('circle', { cx: p.x, cy: p.y, r: p.r, class: 'an-body' }, p.g);
    s('text', { x: p.x, y: p.y + 4, 'text-anchor': 'middle', class: 't-s t-b' }, p.g, p.k === 'rc' ? 'P680' : p.k === 'car' ? 'car' : p.k);
  });
  const pheo = s('g', { class: 'an-pheo' }, sv); s('rect', { x: CX - 17, y: CY + 24, width: 34, height: 18, rx: 6, class: 'zs-box' }, pheo); s('text', { x: CX, y: CY + 37, 'text-anchor': 'middle', class: 't-s t-b' }, pheo, 'Ph');
  const rcX = s('path', { d: `M${CX - 26} ${CY - 26}l52 52M${CX + 26} ${CY - 26}l-52 52`, class: 's-red', visibility: 'hidden' }, sv);
  const fly = s('g', {}, sv);

  const S = pane(ui.stage, '흡수 곡선과 고른 파장', '0 0 420 230', '파장에 따른 흡수 곡선');
  const gv = S.svg;
  const X = (nm) => 36 + ((nm - 400) / 300) * 370, Yv = (v) => 190 - v * 150;
  for (let nm = 400; nm < 700; nm += 5) s('rect', { x: X(nm), y: 196, width: X(nm + 5) - X(nm) + 0.5, height: 10, style: `fill:${wl2rgb(nm + 2.5)}` }, gv);
  s('path', { d: 'M36 30V190H406', class: 's-ink' }, gv);
  [400, 500, 600, 700].forEach((nm) => s('text', { x: X(nm), y: 222, 'text-anchor': 'middle', class: 't-s t-mute' }, gv, `${nm}`));
  s('text', { x: 406, y: 222, 'text-anchor': 'end', class: 't-s t-b' }, gv, 'nm');
  s('text', { x: 6, y: 22, class: 't-s t-b' }, gv, '흡수');
  ['b', 'a', 'car'].forEach((k) => { let d = ''; for (let nm = 400; nm <= 700; nm += 3) d += (d ? 'L' : 'M') + X(nm).toFixed(1) + ' ' + Yv(Math.min(1.05, abs(k, nm))).toFixed(1); s('path', { d, class: `an-curve an-c-${k}` }, gv); });
  const key = [['a', 'chlorophyll a'], ['b', 'chlorophyll b'], ['car', 'carotenoid']];
  key.forEach(([k, n], i) => { s('path', { d: `M${250} ${38 + i * 16}h18`, class: `an-curve an-c-${k}` }, gv); s('text', { x: 272, y: 42 + i * 16, class: 't-s' }, gv, n); });
  const nmLine = s('path', { class: 'an-nm' }, gv);

  const tl = tally(ui.root, [['ph', '쏜 빛'], ['ab', '흡수'], ['sep', 'charge separation'], ['heat', '열로 사라짐']]);
  ui.say.after(tl.el);
  const sl = slider(ui.ctl, '파장', { min: 400, max: 700, step: 5, value: st.nm, fmt: (v) => `${v} nm` }, (v) => { st.nm = v; draw(); });
  button(ui.ctl, '빛 10개 쏘기', () => { for (let k = 0; k < 10; k++) setTimeout(() => shoot(null, false), k * 160); setTimeout(() => summary(), 10 * 160 + 2200); }, 'btn sm');
  toggle(ui.ctl, 'reaction center', true, (v) => { st.rc = v; say(v ? 'reaction center를 넣었어요.' : 'reaction center를 뺐어요. chlorophyll만 녹인 용액처럼 들뜬 에너지가 갈 곳이 없어요.', true); draw(); });
  toggle(ui.ctl, 'accessory pigment', true, (v) => { st.acc = v; say(v ? 'accessory pigment를 넣었어요.' : 'accessory pigment를 뺐어요. 가운데 special pair만 빛을 받아요.', true); draw(); });
  button(ui.ctl, '처음으로', () => { mv.clear(); fly.textContent = ''; Object.assign(st, { ph: 0, ab: 0, sep: 0, heat: 0 }); sl.set(450); st.nm = 450; say('처음 모습으로 되돌렸어요.', true); draw(); });

  const near = (p) => pig.filter((q) => q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 95).sort((u, v) => Math.hypot(u.x - p.x, u.y - p.y) - Math.hypot(v.x - p.x, v.y - p.y));
  /* 빛 하나: p를 겨냥(없으면 아무 데나) */
  function shoot(p, user = true) {
    st.ph += 1;
    const live = pig.filter((q) => st.acc || q.k === 'rc');
    if (!p) p = live[(Math.random() * (st.acc ? live.length : 1)) | 0] || pig[0];
    const from = [p.x - 60, p.y - 70];
    const ph = token(fly, 'hν', 'an-ph', from[0], from[1], 9);
    ph.querySelector('circle').style.fill = wl2rgb(st.nm);
    const ok = (st.acc || p.k === 'rc') && Math.random() < Math.min(0.97, abs(p.k, st.nm) * 1.05);
    mv.add(ph, from, ok ? [p.x, p.y] : [p.x + 60, p.y + 70], 0.35, { fade: !ok, done: () => {
      if (!ok) { if (user) say(`${st.nm} nm 빛이 ${NAME[p.k]}에 흡수되지 않고 지나갔어요.${st.nm > 500 && st.nm < 600 ? ' 초록 빛은 거의 흡수되지 않고 반사돼 잎이 초록으로 보여요.' : ''}`); draw(); return; }
      st.ab += 1; hop(p, user, 0);
    } });
    kick(); draw();
  }
  function glow(p) { p.g.classList.remove('lit'); void p.g.getBoundingClientRect(); p.g.classList.add('lit'); }
  function hop(p, user, n) {
    glow(p);
    if (p.k === 'rc') {
      if (st.rc) {
        const e = token(fly, 'e⁻', 'el', p.x, p.y, 7); mv.add(e, [p.x, p.y], [CX, CY + 33], 0.4, { fade: true, done: () => { st.sep += 1; draw(); } });
        if (user) say(`에너지가 ${n}번 옮겨 와 special pair P680에서 charge separation이 일어났어요. 들뜬 전자 자체가 pheophytin으로 넘어갔어요(여기서만 전자가 움직여요).`);
      } else { heat(p); if (user) say('reaction center가 없어 들뜬 전자가 제자리로 떨어지며 에너지가 열(과 형광)로 사라졌어요.'); }
      return;
    }
    if (!st.rc && n > 4) { heat(p); if (user) say('에너지가 pigment 사이를 돌다가 열로 사라졌어요. 받아서 쓸 reaction center가 없어요.'); return; }
    // 다음: 에너지가 같거나 낮은 이웃(깔때기). RC가 없으면 아무 이웃
    const cand = near(p).filter((q) => (st.acc || q.k === 'rc') && (!st.rc || lvl[q.k] <= lvl[p.k]));
    const q = cand.length ? cand[Math.random() < 0.7 ? 0 : (Math.random() * cand.length) | 0] : null;
    if (!q) { heat(p); if (user) say('넘겨줄 이웃이 없어 에너지가 열로 사라졌어요.'); return; }
    const dot = s('circle', { r: 7, class: 'an-x' }, fly);
    mv.add(dot, [p.x, p.y], [q.x, q.y], REDUCED ? 0.01 : 0.22, { done: () => hop(q, user, n + 1) });
    if (user && n === 0) say(`${NAME[p.k]}가 빛을 흡수했어요. 들뜬 전자가 제자리로 돌아오며 내놓은 에너지를 옆 pigment가 받아요(resonance energy transfer).`);
    kick();
  }
  function heat(p) { st.heat += 1; const w = s('text', { x: p.x, y: p.y - 18, 'text-anchor': 'middle', class: 't-s t-b t-red' }, fly, '열'); mv.add(w, [0, 0], [0, -16], 0.8, { fade: true }); draw(); }
  function summary() { if (!st.ph) return; say(`지금까지 빛 ${st.ph}개 중 ${st.ab}개가 흡수되고, ${st.sep}개가 charge separation까지 갔어요. 열로 사라진 것은 ${st.heat}개예요.`, true); }

  function draw() {
    pig.forEach((p) => { const a = abs(p.k, st.nm); p.g.style.setProperty('--an-a', Math.min(1, a).toFixed(2)); p.g.classList.toggle('off', !st.acc && p.k !== 'rc'); });
    set(nmLine, { d: `M${X(st.nm)} 30V196`, style: `stroke:${wl2rgb(st.nm)}` });
    set(rcX, { visibility: st.rc ? 'hidden' : 'visible' }); pheo.style.opacity = st.rc ? '' : '0.3';
    tl.set('ph', st.ph); tl.set('ab', st.ab); tl.set('sep', st.sep); tl.set('heat', st.heat);
    txt(ui.meta, `${st.nm} nm에서 흡수: chlorophyll a ${Math.round(Math.min(1, abs('a', st.nm)) * 100)}% · chlorophyll b ${Math.round(Math.min(1, abs('b', st.nm)) * 100)}% · carotenoid ${Math.round(Math.min(1, abs('car', st.nm)) * 100)}% (상대값)`);
  }
  lp = loop(root, (dt) => { const b = mv.tick(dt); return b; });
  const onShoot = (e) => { const g = e.target.closest('.an-p'); if (!g) return; if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); shoot(pig[+g.dataset.i], true); };
  sv.addEventListener('click', onShoot); sv.addEventListener('keydown', onShoot);
  draw();
  say(variant === 'sep' ? '가운데 P680을 눌러 빛을 쏘아 보세요. 그다음 ‘reaction center’를 끄고 다시 쏘아 보면, 들뜬 에너지가 열로 사라지는 것이 보여요.' : 'pigment를 하나 눌러 빛을 쏘아 보세요. 파장을 550 nm(초록)로 바꿔 보면 차이가 보여요.', true);
  return { destroy() { lp.stop(); sv.removeEventListener('click', onShoot); sv.removeEventListener('keydown', onShoot); }, _st: st };
}

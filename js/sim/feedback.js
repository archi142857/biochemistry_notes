/* 24.3 feedback inhibition과 branched pathway 조절: 산물을 쓰는 양(수요)을 바꾸면 효소 활성과 산물 농도가 따라 바뀐다
   - 선형: Z가 첫 효소(committed step)를 억제 → Z가 일정. feedback을 끄면 Z가 쌓인다
   - threonine deaminase: isoleucine은 억제, valine은 활성화. 두 길이 같은 효소(acetohydroxy acid synthase)를 나눠 써 균형
   - aspartokinase: catalytic domain 셋(슬라이드), 도메인마다 threonine, lysine, methionine이 억제. 효소 하나가 다 막히는 경우와 비교
   - glutamine synthetase: 산물 여섯이 저마다 일부씩(누적) 억제, 모두 붙어야 거의 꺼짐
   숫자는 모형(최대 속도 1, 억제 상수 1) */
import { s, h, set, txt, loop, card, pane, button, toggle, seg, slider, sayer, tally, REDUCED } from './kit.js';

const GS_INH = [['trp', 'tryptophan'], ['his', 'histidine'], ['cp', 'carbamoyl phosphate'], ['g6p', 'glucosamine 6-phosphate'], ['ctp', 'CTP'], ['amp', 'AMP']];
const GS_F = 0.4; // 포화된 억제제 하나가 줄이는 몫(모형)
const NOTES = [
  '세 방법(feedback inhibition and activation, enzyme multiplicity, cumulative feedback inhibition)과 예는 슬라이드 9 p.13–15 그대로예요. feedback inhibition은 되돌릴 수 없는 반응(committed step)에서만 가능해요.',
  'aspartokinase: 슬라이드와 수업(1123)은 효소 하나에 catalytic domain 셋, 도메인마다 다른 아미노산(threonine, methionine, lysine)이 조절한다고 설명해요. 교과서는 E. coli에 aspartokinase가 셋(isozyme) 있고 하나는 threonine, 하나는 lysine이 억제하며 하나는 feedback 억제를 받지 않는다고 써요(methionine은 그 효소의 양을 줄임). 답안은 수업 기준으로 써요.',
  'threonine deaminase: isoleucine은 억제하고 valine은 활성화해요(슬라이드). 그림에서는 isoleucine과 valine 길이 같은 효소(acetohydroxy acid synthase)를 α-ketobutyrate와 pyruvate로 나눠 쓰게 해서 한쪽이 막히면 다른 쪽으로 쏠리게 했어요(1123 수업 설명).',
  'glutamine synthetase의 누적 억제: 산물 하나하나는 일부만 억제하고, 다른 억제제가 포화돼 있어도 더 줄여요. 모두 붙어야 거의 꺼져요. 실제 억제 정도는 억제제마다 다르지만(교과서는 alanine, glycine도 억제한다고 씀) 그림은 하나에 40%씩으로 놓은 모형이에요.',
  '속도와 농도는 모형이에요: 최대 속도 1, 억제 상수 1, 산물은 쓰는 양에 비례해 없어진다고 놓았어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'feedback inhibition: 산물의 양으로 앞쪽 효소를 조절',
    lead: '위에서 경로를 고르고, 세포가 산물을 쓰는 양을 바꾸거나 산물을 밖에서 넣어 보세요. 효소 활성과 산물 농도가 어떻게 따라오는지, 조절을 끄면 어떻게 되는지 비교해 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { mode: 'line', fb: true, act: true, single: false, ext: false, d: { z: 0.5, ile: 0.5, val: 0.5, lys: 0.5, thr: 0.5, met: 0.5 }, p: { z: 0.5, ile: 0.6, val: 0.6, lys: 0.6, thr: 0.6, met: 0.6 }, gs: {}, hist: [], t: 0, flow: 0, j: {} };
  GS_INH.forEach(([k]) => { st.gs[k] = false; });

  const A = pane(ui.stage, '경로와 조절', '0 0 440 300', '경로와 조절 효소');
  const v = A.svg;
  const B = pane(ui.stage, '산물 농도와 효소 활성', '0 0 440 300', '산물 농도와 효소 활성');
  const bv = B.svg;
  const ctlBox = h('div', { class: 'fb-ctl' }, ui.ctl);
  const tl = tally(ui.root, [['a', '조절 효소 활성'], ['x', ''], ['y', ''], ['w', '']]);
  ui.say.after(tl.el);

  seg(ui.ctl, [['line', '선형 경로'], ['thr', 'threonine deaminase'], ['ak', 'aspartokinase'], ['gs', 'glutamine synthetase']], st.mode, (m) => { st.mode = m; build(); }, '경로');
  ui.ctl.appendChild(ctlBox);

  /* 모형 */
  const inh = (x, n = 2) => 1 / (1 + Math.pow(Math.max(0, x), n));
  function rates() {
    const p = st.p, j = {};
    if (st.mode === 'line') { j.a = st.fb ? inh(p.z, 4) : 1; j.z = j.a; }
    if (st.mode === 'thr') {
      const iI = st.fb ? Math.pow(p.ile, 2) : 0, aV = st.act ? p.val : 0;
      j.a = (1 + aV) / (1 + aV + iI);              // threonine deaminase
      const kb = j.a, w = 0.6;
      j.ile = kb / (kb + w); j.val = w / (kb + w);  // 같은 효소를 나눠 씀
    }
    if (st.mode === 'ak') {
      const a = { lys: inh(p.lys), thr: inh(p.thr), met: inh(p.met) };
      const tot = st.single ? Math.min(a.lys, a.thr, a.met) : (a.lys + a.thr + a.met) / 3;
      const sum = a.lys + a.thr + a.met;
      j.a = tot; j.dom = a;
      ['lys', 'thr', 'met'].forEach((k) => { j[k] = st.single ? tot / 3 : tot * a[k] / Math.max(sum, 1e-6); });
    }
    if (st.mode === 'gs') { j.a = GS_INH.reduce((x, [k]) => x * (st.gs[k] ? 1 - GS_F : 1), 1); }
    return j;
  }
  function stepModel(dt) {
    const j = rates(); st.j = j;
    const p = st.p, d = st.d, k = 1.6;
    if (st.mode === 'line') p.z += dt * k * (j.z - d.z * p.z);
    if (st.mode === 'thr') { p.ile += dt * k * (j.ile - d.ile * p.ile); p.val += dt * k * (j.val - d.val * p.val); }
    if (st.mode === 'ak') ['lys', 'thr', 'met'].forEach((q) => { p[q] += dt * k * (j[q] + (q === 'lys' && st.ext ? 1 : 0) - d[q] * p[q]); });
    Object.keys(p).forEach((q) => { p[q] = Math.max(0, Math.min(12, p[q])); });
    st.t += dt; st.flow += dt * (j.a || 0); st.ht = (st.ht || 0) + dt;
    if (st.mode !== 'gs' && st.ht >= 0.08) { st.ht = 0; st.hist.push(st.mode === 'line' ? [p.z] : st.mode === 'thr' ? [p.ile, p.val] : [p.lys, p.thr, p.met]); if (st.hist.length > 240) st.hist.shift(); }
  }

  /* 그림 */
  let dots = [], parts = {};
  function build() {
    v.textContent = ''; bv.textContent = ''; ctlBox.textContent = ''; st.hist = []; parts = {};
    const P = (d, c = 'fb-ln') => s('path', { d, class: c }, v);
    const N = (x, y, t, c = '') => { const g = s('g', { class: 'fb-n ' + c }, v); const w = Math.max(54, t.length * 7 + 16); s('rect', { x: x - w / 2, y: y - 13, width: w, height: 26, rx: 13 }, g); s('text', { x, y: y + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, g, t); return g; };
    const E = (x, y, t, key) => { const g = s('g', { class: 'fb-e' }, v); s('rect', { x: x - 6, y: y - 10, width: 12, height: 20, rx: 3 }, g); s('text', { x: x + 12, y: y + 4, class: 't-s t-b' }, g, t); parts[key] = g; return g; };
    const INH = (d, key, cls = 'fb-inh') => { const e = s('path', { d, class: cls }, v); parts[key] = e; return e; };
    dots = [];
    if (st.mode === 'line') {
      ['A', 'B', 'C', 'D', 'Z'].forEach((t, i) => N(60 + i * 80, 150, t, t === 'Z' ? 'end' : ''));
      [0, 1, 2, 3].forEach((i) => P(`M${82 + i * 80} 150H${118 + i * 80}`));
      E(100, 150, 'E1 (committed step)', 'e1');
      INH('M380 136C380 60 104 60 100 136', 'inh');
      s('text', { x: 240, y: 56, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, 'Z가 E1을 억제');
      s('text', { x: 100, y: 196, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '되돌릴 수 없는 반응');
      dots = [[60, 150, 380, 150]];
      mkSlider('Z를 쓰는 양', 'z');
      toggle(ctlBox, 'feedback inhibition', st.fb, (on) => { st.fb = on; say(on ? 'Z가 E1에 붙어 억제해요. Z가 많아지면 E1이 느려지고, 적어지면 다시 빨라져 Z가 거의 일정해요.' : 'feedback inhibition을 껐어요. Z를 적게 쓸 때 Z가 계속 쌓여요. 필요 없는 Z를 만드느라 탄소 뼈대와 ATP를 써요.', true); kick(); });
      button(ctlBox, 'Z 넣기 (밖에서)', () => { st.p.z += 3; say('밖에서 Z를 넣었어요. Z가 많아지면 E1이 억제돼 새로 만드는 양이 줄어요.', true); kick(); }, 'btn ghost sm');
    }
    if (st.mode === 'thr') {
      N(70, 70, 'threonine'); N(70, 150, 'α-ketobutyrate'); N(70, 250, 'pyruvate');
      E(70, 110, 'threonine deaminase', 'td');
      P('M70 84V96'); P('M70 124V136');
      N(230, 200, 'acetohydroxy acid synthase', 'shared');
      P('M110 160C150 170 170 184 186 192'); P('M110 244C150 236 170 218 186 208');
      N(380, 120, 'isoleucine', 'end'); N(380, 270, 'valine', 'end');
      P('M300 196C330 180 350 150 372 134'); P('M300 206C330 226 350 250 372 258');
      INH('M380 106C380 40 110 40 84 104', 'inh');
      s('text', { x: 230, y: 40, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, 'isoleucine: 억제');
      INH('M352 270C240 300 120 200 86 122', 'act', 'fb-act');
      s('text', { x: 200, y: 282, 'text-anchor': 'middle', class: 't-s t-b t-ok' }, v, 'valine: 활성화');
      s('text', { x: 230, y: 228, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '두 길이 나눠 쓰는 효소');
      dots = [[70, 70, 70, 150], [110, 160, 380, 120], [110, 244, 380, 270]];
      mkSlider('isoleucine을 쓰는 양', 'ile'); mkSlider('valine을 쓰는 양', 'val');
      toggle(ctlBox, 'isoleucine 억제', st.fb, (on) => { st.fb = on; say(on ? 'isoleucine이 threonine deaminase를 억제해요.' : 'isoleucine 억제를 껐어요. isoleucine이 많아도 threonine deaminase가 계속 일해요.', true); kick(); });
      toggle(ctlBox, 'valine 활성화', st.act, (on) => { st.act = on; say(on ? 'valine이 threonine deaminase를 활성화해요. valine이 많으면 isoleucine 쪽으로 흐름이 옮겨 가요.' : 'valine 활성화를 껐어요.', true); kick(); });
    }
    if (st.mode === 'ak') {
      N(60, 150, 'aspartate');
      const ak = s('g', { class: 'fb-ak' }, v);
      s('rect', { x: 92, y: 96, width: 84, height: 108, rx: 12, class: 'fb-akb' }, ak);
      s('text', { x: 134, y: 88, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'aspartokinase');
      [['thr', 'Thr'], ['lys', 'Lys'], ['met', 'Met']].forEach(([q, ab], i) => { const g = s('g', { class: 'fb-dom' }, ak); s('rect', { x: 98, y: 104 + i * 32, width: 72, height: 26, rx: 6 }, g); s('text', { x: 134, y: 121 + i * 32, 'text-anchor': 'middle', class: 't-s t-b' }, g, `${ab} 도메인`); parts['dom-' + q] = g; });
      P('M88 150H92'); P('M176 150H190');
      N(236, 150, 'aspartyl phosphate');
      P('M290 150C310 150 316 90 336 80'); P('M290 150H330'); P('M290 150C310 150 316 210 336 220');
      N(380, 80, 'threonine', 'end'); N(380, 150, 'lysine', 'end'); N(380, 220, 'methionine', 'end');
      INH('M380 66C380 30 140 30 136 104', 'inh-thr'); INH('M380 164C380 270 196 260 160 144', 'inh-lys'); INH('M380 234C380 290 120 290 120 198', 'inh-met');
      s('text', { x: 260, y: 26, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, '산물마다 자기 도메인을 억제');
      dots = [[60, 150, 236, 150], [290, 150, 380, 80], [290, 150, 380, 150], [290, 150, 380, 220]];
      mkSlider('threonine을 쓰는 양', 'thr'); mkSlider('lysine을 쓰는 양', 'lys'); mkSlider('methionine을 쓰는 양', 'met');
      toggle(ctlBox, '배지에 lysine', st.ext, (on) => { st.ext = on; say(on ? (st.single ? '배지에 lysine을 넣었어요. 효소 하나가 모든 산물에 막히면 lysine만 많아도 threonine과 methionine까지 못 만들어요.' : '배지에 lysine을 넣었어요. lysine 도메인만 억제돼 전체 활성이 1/3쯤 줄고 threonine과 methionine은 계속 만들어요.') : '배지의 lysine을 뺐어요.', true); kick(); });
      toggle(ctlBox, '비교: 효소 하나가 모두 받음', st.single, (on) => { st.single = on; say(on ? '비교: committed step을 효소 하나가 맡고 어느 산물이든 그 효소를 막는다고 놓았어요. 배지에 lysine을 넣어 보세요.' : '다시 도메인(효소) 셋으로 나눠 맡겨요.', true); kick(); });
    }
    if (st.mode === 'gs') {
      N(70, 150, 'glutamate + NH₄⁺');
      const g = s('g', { class: 'fb-gs' }, v);
      s('circle', { cx: 210, cy: 150, r: 46, class: 'fb-gsb' }, g);
      s('text', { x: 210, y: 146, 'text-anchor': 'middle', class: 't-s t-b' }, g, 'glutamine');
      s('text', { x: 210, y: 160, 'text-anchor': 'middle', class: 't-s t-b' }, g, 'synthetase');
      P('M132 150H162'); P('M256 150H286');
      N(336, 150, 'glutamine', 'end');
      GS_INH.forEach(([k, name], i) => {
        const a = (-150 + i * 60) * Math.PI / 180, x = 210 + 98 * Math.cos(a), y = 150 + 98 * Math.sin(a);
        const t = s('g', { class: 'fb-gi', 'data-k': k }, v);
        s('path', { d: `M${(210 + 56 * Math.cos(a)).toFixed(1)} ${(150 + 56 * Math.sin(a)).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`, class: 'fb-inh' }, t);
        s('text', { x: x + (Math.cos(a) > 0.2 ? 4 : Math.cos(a) < -0.2 ? -4 : 0), y: y + (Math.sin(a) > 0 ? 14 : -6), 'text-anchor': Math.cos(a) > 0.2 ? 'start' : Math.cos(a) < -0.2 ? 'end' : 'middle', class: 't-s t-b' }, t, name);
        parts['gi-' + k] = t;
      });
      dots = [[70, 150, 336, 150]];
      GS_INH.forEach(([k, name]) => toggle(ctlBox, name, st.gs[k], (on) => { st.gs[k] = on; const n = GS_INH.filter(([q]) => st.gs[q]).length; const a = Math.round(rates().a * 100); say(`${name} ${on ? '넣음' : '뺌'}: 붙은 억제제 ${n}개, 남은 활성 ${a}%. ${n === 6 ? '여섯이 모두 붙어야 거의 꺼져요.' : n ? '다른 억제제가 이미 붙어 있어도 하나가 더 붙으면 더 줄어요.' : ''}`, true); draw(); }));
    }
    const LBL = { line: [['a', 'E1 활성'], ['x', 'Z']], thr: [['a', 'threonine deaminase'], ['x', 'isoleucine'], ['y', 'valine']], ak: [['a', 'aspartokinase'], ['x', 'lysine'], ['y', 'threonine'], ['w', 'methionine']], gs: [['a', 'glutamine synthetase'], ['x', '붙은 억제제']] }[st.mode];
    ['a', 'x', 'y', 'w'].forEach((q) => { const c = tl.el.querySelector(`[data-k="${q}"]`); const l = LBL.find(([z]) => z === q); c.style.display = l ? '' : 'none'; if (l) c.querySelector('span').textContent = l[1]; });
    // 오른쪽 축
    s('path', { d: 'M40 24V250H428', class: 's-thin' }, bv);
    s('text', { x: 236, y: 292, 'text-anchor': 'middle', class: 't-s t-mute' }, bv, st.mode === 'gs' ? '' : '시간 (최근 몇 초)');
    st.flowEls = dots.map(() => s('circle', { r: 4.5, class: 'fb-dot' }, v));
    say({ line: 'Z를 쓰는 양을 줄이거나 Z를 밖에서 넣어 보세요. feedback inhibition을 끄면 어떻게 되는지 비교해 보세요.', thr: 'isoleucine을 쓰는 양을 줄이면 isoleucine이 threonine deaminase를 막아 흐름이 valine 쪽으로 쏠리고, valine이 늘면 threonine deaminase를 다시 활성화해요.', ak: '‘배지에 lysine’을 켜 보세요. 도메인이 셋이라 lysine 도메인만 막히고 threonine과 methionine은 계속 만들어요. ‘효소 하나가 모두 받음’과 비교해 보세요.', gs: '억제제를 하나씩 넣어 보세요. 하나만으로는 조금씩만 줄고, 모두 넣어야 거의 꺼져요.' }[st.mode], true);
    draw(); kick();
  }
  function mkSlider(label, k) { slider(ctlBox, label, { min: 0.1, max: 2, step: 0.05, value: st.d[k], fmt: (x) => x.toFixed(2) }, (x) => { st.d[k] = x; kick(); }); }

  const COLS = ['fb-c1', 'fb-c2', 'fb-c3'];
  function draw() {
    const j = rates();
    // 왼쪽 강조
    if (parts.inh) parts.inh.classList.toggle('off', !st.fb);
    if (parts.act) parts.act.classList.toggle('off', !st.act);
    if (parts.e1) parts.e1.style.opacity = (0.35 + 0.65 * j.a).toFixed(2);
    if (parts.td) parts.td.style.opacity = (0.35 + 0.65 * Math.min(1, j.a)).toFixed(2);
    ['thr', 'lys', 'met'].forEach((q) => { const g = parts['dom-' + q]; if (g && j.dom) { g.style.setProperty('--fb-a', j.dom[q].toFixed(2)); g.classList.toggle('low', j.dom[q] < 0.5); } const e = parts['inh-' + q]; if (e && st.p[q] !== undefined) e.style.opacity = Math.min(1, 0.15 + st.p[q] / 2).toFixed(2); });
    GS_INH.forEach(([k]) => { const g = parts['gi-' + k]; if (g) g.classList.toggle('on', st.gs[k]); });
    // 오른쪽
    bv.querySelectorAll('.fb-dyn').forEach((e) => e.remove());
    const D = (tag, a, t) => { const e = s(tag, { ...a, class: (a.class || '') + ' fb-dyn' }, bv, t); return e; };
    if (st.mode === 'gs') {
      const on = GS_INH.filter(([k]) => st.gs[k]).length;
      D('rect', { x: 80, y: 250 - 200 * j.a, width: 90, height: 200 * j.a, rx: 6, class: 'fb-bar a' });
      D('text', { x: 125, y: 240 - 200 * j.a, 'text-anchor': 'middle', class: 't-m t-b' }, `${Math.round(j.a * 100)}%`);
      D('text', { x: 125, y: 270, 'text-anchor': 'middle', class: 't-s t-b' }, '남은 활성');
      for (let n = 0; n <= 6; n++) { const a = Math.pow(1 - GS_F, n), x = 220 + n * 30; D('rect', { x: x - 10, y: 250 - 200 * a, width: 20, height: 200 * a, rx: 4, class: 'fb-bar g' + (n === on ? ' now' : '') }); D('text', { x, y: 270, 'text-anchor': 'middle', class: 't-s t-mute' }, String(n)); }
      D('text', { x: 310, y: 290, 'text-anchor': 'middle', class: 't-s t-mute' }, '붙은 억제제 수');
      tl.set('a', `${Math.round(j.a * 100)}%`, '남은 활성'); tl.set('x', on, '6개 중');
      txt(ui.meta, `glutamine synthetase 활성 ${Math.round(j.a * 100)}% · 억제제 ${on}/6 · 하나에 ${Math.round(GS_F * 100)}%씩 줄어듦(모형)`);
      return;
    }
    const keys = st.mode === 'line' ? ['z'] : st.mode === 'thr' ? ['ile', 'val'] : ['lys', 'thr', 'met'];
    const names = { z: 'Z', ile: 'isoleucine', val: 'valine', lys: 'lysine', thr: 'threonine', met: 'methionine' };
    const ymax = 4;
    const yOf = (c) => 250 - Math.min(1, c / ymax) * 220;
    [1, 2, 3, 4].forEach((c) => { D('path', { d: `M40 ${yOf(c)}H428`, class: 'fb-grid' }); D('text', { x: 34, y: yOf(c) + 4, 'text-anchor': 'end', class: 't-s t-mute' }, String(c)); });
    keys.forEach((k, i) => {
      if (st.hist.length > 1) {
        let d = '';
        st.hist.forEach((row, t) => { d += (t ? 'L' : 'M') + (40 + (t / 239) * 388).toFixed(1) + ' ' + yOf(row[i]).toFixed(1); });
        D('path', { d, class: 'fb-line ' + COLS[i] });
      }
    });
    // 이름표가 겹치지 않게
    const lab = keys.map((k, i) => ({ k, i, y: Math.max(36, yOf(st.p[k]) - 6) })).sort((a, b) => a.y - b.y);
    for (let q = 1; q < lab.length; q++) if (lab[q].y - lab[q - 1].y < 14) lab[q].y = lab[q - 1].y + 14;
    lab.forEach(({ k, i, y }) => D('text', { x: 424, y, 'text-anchor': 'end', class: 't-s t-b t-halo ' + COLS[i] }, `${names[k]} ${st.p[k].toFixed(1)}`));
    tl.set('a', `${Math.round(j.a * 100)}%`, st.mode === 'ak' ? (st.single ? '효소 하나' : '도메인 셋 평균') : '최대 속도에 대해');
    keys.forEach((k, i) => { const key = ['x', 'y', 'w'][i]; tl.set(key, st.p[k].toFixed(1), `쓰는 양 ${st.d[k].toFixed(2)}`); });
    txt(ui.meta, keys.map((k) => `${names[k]} ${st.p[k].toFixed(2)}`).join(' · ') + ` · 조절 효소 활성 ${Math.round(j.a * 100)}%`);
    // 흐르는 점
    (st.flowEls || []).forEach((c, i) => { const [x0, y0, x1, y1] = dots[i]; const sp = st.mode === 'thr' ? (i === 0 ? j.a : i === 1 ? j.ile : j.val) : st.mode === 'ak' ? (i === 0 ? j.a : j[['thr', 'lys', 'met'][i - 1]] * 3) : j.a; const u = (st.t * (0.25 + sp * 0.9) + i * 0.3) % 1; set(c, { cx: (x0 + (x1 - x0) * u).toFixed(1), cy: (y0 + (y1 - y0) * u).toFixed(1) }); c.style.opacity = (0.25 + 0.75 * Math.min(1, sp)).toFixed(2); });
  }
  let acc = 0;
  lp = loop(root, (dt) => {
    if (st.mode === 'gs') { draw(); return false; }
    const n = REDUCED ? 1 : 3;
    for (let i = 0; i < n; i++) stepModel(dt / n * 1.5);
    acc += dt; if (acc > 0.05 || REDUCED) { acc = 0; draw(); }
    return true;
  });
  build();
  return { destroy() { lp.stop(); }, _st: st, _rates: rates, _step: (sec) => { for (let i = 0; i < sec * 60; i++) stepModel(1 / 60); draw(); } };
}

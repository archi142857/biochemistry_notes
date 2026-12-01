/* 16.2 glycolysis 조절: 비가역 세 효소의 활성 곡선을 조절 인자로 바꾸기 / recip(16.4): fructose 2,6-bisphosphate의 상호 조절
   phosphofructokinase: ATP가 allosteric site에 붙어 fructose 6-phosphate 친화도↓(곡선이 오른쪽, sigmoid), AMP가 되돌림, citrate와 H⁺는 억제, fructose 2,6-bisphosphate는 활성화
   hexokinase: 산물 glucose 6-phosphate가 억제 / pyruvate kinase: fructose 1,6-bisphosphate가 feedforward 활성화, ATP와 alanine이 억제
   recip: phosphofructokinase(+ F-2,6-BP, + AMP, − citrate)와 fructose 1,6-bisphosphatase(− F-2,6-BP, − AMP, + citrate) (수업 Fig 16.30)
   곡선 모형(상대값): v = S^n / (K^n + S^n), K와 n을 인자로 바꿈 */
import { s, txt, card, pane, seg, slider, toggle, sayer, tally } from './kit.js';

const NOTES = [
  '조절 인자는 수업 카드(Fig 16.30) 그대로예요. phosphofructokinase: + fructose 2,6-bisphosphate, + AMP / − ATP, − citrate, − H⁺. pyruvate kinase: + fructose 1,6-bisphosphate / − ATP, − alanine. hexokinase: − glucose 6-phosphate.',
  '수업: 핵심은 phosphofructokinase의 ATP/AMP 감지예요. 높은 ATP는 기질이 아니라 allosteric site에 붙어 fructose 6-phosphate 친화도를 낮춰요. 곡선이 오른쪽으로 가고 더 S자가 돼요. AMP가 그 억제를 되돌려요.',
  '곡선은 모양을 보이려고 정한 식(v = Sⁿ/(Kⁿ + Sⁿ))이에요. K와 n이 인자에 따라 바뀌어요. 점선은 인자가 없을 때, 세로선은 세포 안 기질 농도(예시)예요.',
];
const NOTES_R = [
  '상호 조절(수업 Fig 16.30): fructose 2,6-bisphosphate와 AMP는 phosphofructokinase를 켜고 fructose 1,6-bisphosphatase를 꺼요. citrate는 반대예요. 그래서 한쪽이 켜지면 다른 쪽은 꺼져요.',
  '교과서: fructose 2,6-bisphosphate는 한 단백질에 든 두 효소, phosphofructokinase 2와 fructose bisphosphatase 2가 만들고 없애요. 혈당이 낮아 간에 glucagon이 오면 이 단백질이 인산화돼요. 그러면 fructose 2,6-bisphosphate가 줄어 gluconeogenesis 쪽으로 가요. insulin이면 반대예요.',
  '두 효소가 함께 돌면 fructose 6-phosphate + ATP → fructose 1,6-bisphosphate → fructose 6-phosphate + Pᵢ로 ATP만 쓰여요. 헛도는 회로예요. 모형의 숫자는 모양을 보이려고 정한 값이에요.',
];

export function mount(root, variant) {
  if (variant === 'recip') return recip(root);
  const ui = card(root, {
    title: 'glycolysis 조절: 비가역 세 효소의 곡선 바꾸기',
    lead: '효소를 고르고 조절 인자를 바꾸며 활성 곡선을 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { e: 'pfk', atp: 1, amp: 0, cit: 0, f26: 0, ph: 7.2, g6p: 0, fbp: 0, ala: 0, liverP: false };
  const A = pane(ui.stage, '', '0 0 600 300', '효소 활성 곡선');
  const v = A.svg, cap = A.fig.querySelector('figcaption');
  const X0 = 50, X1 = 580, Y0 = 260, Y1 = 30;
  const gx = (x) => X0 + (x / 2) * (X1 - X0), gy = (y) => Y0 - y * (Y0 - Y1);
  s('path', { d: `M${X0} ${Y0}H${X1}M${X0} ${Y0}V${Y1}`, class: 'oe-gl' }, v);
  const xl = s('text', { x: (X0 + X1) / 2, y: 292, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '');
  s('text', { x: X0 - 8, y: gy(1) + 4, 'text-anchor': 'end', class: 't-s t-mute' }, v, '1'); s('text', { x: X0 - 8, y: gy(0) + 4, 'text-anchor': 'end', class: 't-s t-mute' }, v, '0');
  const base = s('path', { d: '', class: 'pk-base' }, v), cur = s('path', { d: '', class: 'pk-cur' }, v);
  const sl = s('path', { d: '', class: 'cp-k' }, v), dot = s('circle', { r: 6, class: 'oe-dot' }, v);
  const vT = s('text', { x: X1, y: 20, 'text-anchor': 'end', class: 't-s t-b' }, v, '');
  const tl = tally(ui.root, [['v', '활성 (세포 안)'], ['k', '반쯤 차는 농도'], ['n', 'S자 정도 (n)']]);
  ui.say.after(tl.el);
  const ctl2 = document.createElement('div'); ctl2.className = 'sim-ctl pk-ctl';
  const more2 = document.createElement('div'); more2.className = 'sim-grp'; ui.more.appendChild(more2);
  seg(ui.ctl, [['pfk', 'phosphofructokinase'], ['hk', 'hexokinase'], ['pk', 'pyruvate kinase']], 'pfk', (x) => { st.e = x; build(); draw(); say({ pfk: 'phosphofructokinase: ATP를 올려 보세요. 그다음 AMP를 올리면 억제가 풀려요.', hk: 'hexokinase: 산물 glucose 6-phosphate가 쌓이면 억제돼요(feedback).', pk: 'pyruvate kinase: fructose 1,6-bisphosphate가 앞에서 쌓이면 미리 켜져요(feedforward).' }[x], true); }, '효소');
  ui.ctl.after(ctl2);
  function build() {
    ctl2.innerHTML = ''; more2.innerHTML = '';
    const sld = (k, label, max, step, fmt, par = ctl2) => slider(par, label, { min: 0, max, step, value: st[k], fmt }, (x) => { st[k] = x; draw(); });
    if (st.e === 'pfk') { sld('atp', 'ATP', 5, 0.1, (x) => `${x.toFixed(1)} mM`); sld('amp', 'AMP', 1, 0.05, (x) => `${x.toFixed(2)} mM`); sld('f26', 'fructose 2,6-bisphosphate', 1, 0.05, (x) => x.toFixed(2), more2); sld('cit', 'citrate', 1, 0.05, (x) => x.toFixed(2), more2); slider(more2, 'pH', { min: 6.6, max: 7.4, step: 0.1, value: st.ph, fmt: (x) => x.toFixed(1) }, (x) => { st.ph = x; draw(); }); }
    else if (st.e === 'hk') sld('g6p', 'glucose 6-phosphate', 2, 0.05, (x) => x.toFixed(2));
    else { sld('fbp', 'fructose 1,6-bisphosphate', 1, 0.05, (x) => x.toFixed(2)); sld('atp', 'ATP', 5, 0.1, (x) => `${x.toFixed(1)} mM`, more2); sld('ala', 'alanine', 1, 0.05, (x) => x.toFixed(2), more2); toggle(more2, '간: 인산화(glucagon)', st.liverP, (x) => { st.liverP = x; draw(); }); }
  }
  function par(def) {
    if (st.e === 'pfk') {
      const atp = def ? 0 : st.atp, amp = def ? 0 : st.amp, cit = def ? 0 : st.cit, f26 = def ? 0 : st.f26, h = def ? 0 : Math.max(0, (7.2 - st.ph) / 0.6);
      const inh = (1 + Math.pow(atp / 1.2, 2) * (1 + 2 * cit) * (1 + 2 * h)) / (1 + amp / 0.08 + f26 / 0.1);
      return { K: 0.12 * inh, n: 1 + (2 * atp) / (atp + 1) / (1 + f26 / 0.2), Vm: 1, S: 0.3 };
    }
    if (st.e === 'hk') { const g = def ? 0 : st.g6p; return { K: 0.1, n: 1, Vm: 1 / (1 + g / 0.2), S: 0.5 }; }
    const fbp = def ? 0 : st.fbp, atp = def ? 0 : st.atp, ala = def ? 0 : st.ala;
    return { K: (0.3 * (1 + atp / 3 + ala / 0.3)) / (1 + fbp / 0.1) * (!def && st.liverP ? 2.5 : 1), n: 1 + 1.5 / (1 + fbp / 0.1), Vm: 1, S: 0.4 };
  }
  const vf = (p, S) => (p.Vm * Math.pow(S, p.n)) / (Math.pow(p.K, p.n) + Math.pow(S, p.n));
  const path = (p) => { let d = ''; for (let i = 0; i <= 100; i++) { const S = (i / 100) * 2; d += `${i ? 'L' : 'M'}${gx(S).toFixed(1)} ${gy(vf(p, S)).toFixed(1)}`; } return d; };
  function draw() {
    const p = par(false), p0 = par(true);
    cap.textContent = { pfk: 'phosphofructokinase 활성 (fructose 6-phosphate, mM)', hk: 'hexokinase 활성 (glucose, mM)', pk: 'pyruvate kinase 활성 (phosphoenolpyruvate, mM)' }[st.e];
    txt(xl, { pfk: '[fructose 6-phosphate]', hk: '[glucose]', pk: '[phosphoenolpyruvate]' }[st.e]);
    base.setAttribute('d', path(p0)); cur.setAttribute('d', path(p));
    const vv = vf(p, p.S);
    sl.setAttribute('d', `M${gx(p.S)} ${Y0}V${Y1}`); dot.setAttribute('cx', gx(p.S).toFixed(1)); dot.setAttribute('cy', gy(vv).toFixed(1));
    txt(vT, `세포 안 농도에서 활성 ${Math.round(vv * 100)}%`);
    tl.set('v', `${Math.round(vv * 100)}%`, '인자 없을 때 ' + Math.round(vf(p0, p0.S) * 100) + '%'); tl.set('k', p.K.toFixed(2), 'mM'); tl.set('n', p.n.toFixed(1), '1이면 쌍곡선');
    txt(ui.meta, st.e === 'pfk' ? `ATP ${st.atp.toFixed(1)} · AMP ${st.amp.toFixed(2)} · citrate ${st.cit.toFixed(2)} · F-2,6-BP ${st.f26.toFixed(2)} · pH ${st.ph.toFixed(1)}` : st.e === 'hk' ? `glucose 6-phosphate ${st.g6p.toFixed(2)}` : `F-1,6-BP ${st.fbp.toFixed(2)} · ATP ${st.atp.toFixed(1)} · alanine ${st.ala.toFixed(2)}${st.liverP ? ' · 인산화' : ''}`);
  }
  build(); draw();
  say('phosphofructokinase부터예요. ATP를 올려 보세요. 그다음 AMP나 fructose 2,6-bisphosphate를 올려 보세요.', true);
  return { destroy() {}, _st: st, _v: () => { const p = par(false); return vf(p, p.S); } };
}

function recip(root) {
  const ui = card(root, {
    title: '상호 조절: 한쪽이 켜지면 다른 쪽은 꺼진다',
    lead: '혈당 신호를 바꾸며 두 효소 중 어느 쪽이 켜지는지 보세요.',
    notes: NOTES_R,
  });
  const say = sayer(ui.say);
  const st = { sig: 0.5, amp: false, cit: false, fix: false };
  const A = pane(ui.stage, 'fructose 6-phosphate ⇄ fructose 1,6-bisphosphate', '0 0 600 280', '상호 조절');
  const v = A.svg;
  const box = (x, y, t) => { s('rect', { x: x - 110, y: y - 18, width: 220, height: 36, rx: 14, class: 'rc-m' }, v); s('text', { x, y: y + 5, 'text-anchor': 'middle', class: 't-s t-b' }, v, t); };
  box(150, 140, 'fructose 6-phosphate'); box(450, 140, 'fructose 1,6-bisphosphate');
  const upP = s('path', { d: 'M262 120C320 70 390 70 338 120', class: 'rc-f' }, v);
  const dn = s('path', { d: 'M338 158C380 200 320 200 262 158', class: 'rc-f' }, v);
  s('path', { d: 'M-8 -6L2 0L-8 6', class: 'rc-tip', transform: 'translate(338 122) rotate(60)' }, v); s('path', { d: 'M-8 -6L2 0L-8 6', class: 'rc-tip', transform: 'translate(262 158) rotate(240)' }, v);
  const pfkT = s('text', { x: 300, y: 60, 'text-anchor': 'middle', class: 't-s t-b' }, v, ''), fbpT = s('text', { x: 300, y: 228, 'text-anchor': 'middle', class: 't-s t-b' }, v, '');
  const f26T = s('text', { x: 20, y: 24, class: 't-s t-b t-pen' }, v, ''); const netT = s('text', { x: 300, y: 270, 'text-anchor': 'middle', class: 't-m t-b' }, v, '');
  const tl = tally(ui.root, [['f26', 'fructose 2,6-bisphosphate'], ['pfk', 'glycolysis 쪽 효소'], ['fbp', 'gluconeogenesis 쪽 효소'], ['waste', '헛도는 ATP']]);
  ui.say.after(tl.el);
  slider(ui.ctl, '혈당 신호', { min: 0, max: 1, step: 0.05, value: 0.5, fmt: (x) => (x < 0.35 ? 'glucagon (낮음)' : x > 0.65 ? 'insulin (높음)' : '중간') }, (x) => { st.sig = x; draw(); });
  toggle(ui.more, 'AMP 많음', false, (x) => { st.amp = x; draw(); say(x ? 'AMP가 많으면(에너지 부족) phosphofructokinase를 켜고 fructose 1,6-bisphosphatase를 꺼요.' : 'AMP를 낮췄어요.', true); });
  toggle(ui.more, 'citrate 많음', false, (x) => { st.cit = x; draw(); say(x ? 'citrate가 많으면(재료와 에너지 넉넉) phosphofructokinase를 끄고 fructose 1,6-bisphosphatase를 켜요.' : 'citrate를 낮췄어요.', true); });
  toggle(ui.ctl, '상호 조절 끄기 (둘 다 켜 두기)', false, (x) => { st.fix = x; draw(); say(x ? '두 효소를 함께 켜 두면 fructose 6-phosphate와 fructose 1,6-bisphosphate 사이를 헛돌며 ATP만 써요.' : '상호 조절을 다시 켰어요.', true); });
  function calc() {
    const f26 = st.sig;
    let pfk = (f26 * 0.8 + (st.amp ? 0.4 : 0)) / (1 + (st.cit ? 1.5 : 0)) + 0.05;
    let fbp = (1 - f26) * 0.8 / (1 + (st.amp ? 1.5 : 0)) + (st.cit ? 0.3 : 0) + 0.05;
    if (st.fix) { pfk = 0.8; fbp = 0.8; }
    pfk = Math.min(1, pfk); fbp = Math.min(1, fbp);
    return { f26, pfk, fbp, net: pfk - fbp, waste: Math.min(pfk, fbp) };
  }
  function draw() {
    const c = calc();
    upP.style.strokeWidth = (1 + c.pfk * 9).toFixed(1); dn.style.strokeWidth = (1 + c.fbp * 9).toFixed(1);
    txt(pfkT, `phosphofructokinase (ATP 씀) ${Math.round(c.pfk * 100)}%`); txt(fbpT, `fructose 1,6-bisphosphatase (Pᵢ 냄) ${Math.round(c.fbp * 100)}%`);
    txt(f26T, `fructose 2,6-bisphosphate ${Math.round(c.f26 * 100)}%`);
    txt(netT, c.net > 0.1 ? '→ glycolysis 쪽으로 흘러요' : c.net < -0.1 ? '← gluconeogenesis 쪽으로 흘러요' : '두 쪽이 비슷해요');
    tl.set('f26', `${Math.round(c.f26 * 100)}%`, st.sig < 0.35 ? 'glucagon이면 줄어듦' : st.sig > 0.65 ? 'insulin이면 늘어남' : ''); tl.set('pfk', `${Math.round(c.pfk * 100)}%`); tl.set('fbp', `${Math.round(c.fbp * 100)}%`); tl.set('waste', `${Math.round(c.waste * 100)}`, '둘이 함께 돈 만큼');
    txt(ui.meta, `알짜 흐름 ${c.net > 0 ? 'glycolysis' : 'gluconeogenesis'} ${Math.round(Math.abs(c.net) * 100)} · 헛돈 몫 ${Math.round(c.waste * 100)}`);
  }
  draw();
  say('혈당 신호를 glucagon 쪽으로 내려 보세요.', true);
  return { destroy() {}, _st: st, _calc: calc };
}

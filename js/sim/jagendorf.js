/* 19.5a Jagendorf 실험을 직접 해 보기: 어둠에서 pH 차이만으로 ATP 만들기
   thylakoid(안 pH 7) → pH 4 buffer에 담가 두기(몇 시간, 안도 pH 4) → 재빨리 pH 8 buffer(+ ADP + Pᵢ)로 → 어둠에서 ATP (슬라이드 7 p.2)
   순서를 바꾸거나, 덜 기다리거나, ADP를 빼거나, uncoupler를 넣거나, 빛을 켜면 결과가 어떻게 달라지는지 본다.
   ATP 양은 상대값: ΔpH가 문턱(약 2)을 넘는 동안만 생긴다(모양을 보여 주려는 모델). */
import { s, h, set, txt, loop, card, pane, button, toggle, seg, group, sayer, tally, movers, token, REDUCED } from './kit.js';

const TAU_EQ = 0.8; // 담가 둘 때 안 pH가 바깥을 따라가는 시간(시간)
const K = 109; // ATP 상대값 비율(pH 4 → 8이면 약 100)
const NOTES = [
  'André Jagendorf와 Ernest Uribe(1966)의 실험이에요. 순서(pH 7 thylakoid → pH 4 buffer에 몇 시간 → 재빨리 pH 8 buffer → 어둠에서 ATP)는 슬라이드 7 p.2 그대로예요.',
  'ATP 양은 모양을 보여 주려는 상대값이에요. pH 4 → pH 8을 100으로 놓았고, ΔpH가 문턱(약 2)을 넘는 동안만 ATP가 생기게 했어요. 실제 실험에서도 산성 단계의 pH가 낮을수록(ΔpH가 클수록) ATP가 많았고 차이가 작으면 거의 생기지 않았어요.',
  '어둠에서 하는 이유: 빛이 있으면 전자전달이 스스로 gradient를 만들어, pH 차이만으로 ATP가 생긴다는 것을 가를 수 없어요(대조군 설계).',
  'uncoupler(DNP 같은 것)는 H⁺를 막 너머로 실어 날라 ATP synthase를 거치지 않게 해요. 그러면 pH 차이가 금방 사라지고 ATP가 생기지 않아요.',
  '방향이 중요해요. 엽록체 ATP synthase의 CF1은 stroma 쪽(바깥)으로 나와 있어서, 안(lumen)이 산성이고 바깥이 염기성일 때만 H⁺가 안에서 밖으로 흐르며 ATP를 만들어요(19.5b).',
  'Racker와 Stoeckenius(18.4a)는 pump(bacteriorhodopsin)로 gradient를 만들었고, Jagendorf는 pump 없이 pH를 바꿔서 만들었어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'Jagendorf 실험: 어둠에서 pH 차이만으로 ATP',
    lead: '용액을 고르고 ‘담가 두기’와 ‘재빨리 옮기기’로 실험해 보세요. 슬라이드 순서는 pH 4에 담가 두기(여러 시간) → pH 8로 재빨리 옮기기예요. 순서나 조건을 바꾸면 ATP가 어떻게 되는지도 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = { pin: 7, pout: 7, target: 4, adp: true, light: false, unc: false, atp: 0, run: false, t: 0, trace: [], log: [], hours: 0, lastAtp: 0, said: '' };

  const V = pane(ui.stage, 'thylakoid 하나 (어둠)', '0 0 480 300', 'thylakoid: 안 pH, 바깥 pH, ATP synthase');
  const sv = V.svg;
  const bg = s('rect', { x: 0, y: 0, width: 480, height: 300, rx: 0, class: 'jg-out' }, sv);
  const outT = s('text', { x: 12, y: 24, class: 't-m t-b' }, sv, '');
  const lightT = s('text', { x: 468, y: 24, 'text-anchor': 'end', class: 't-s t-b t-mute' }, sv, '어둠');
  const CX = 240, CY = 150, R = 92;
  s('circle', { cx: CX, cy: CY, r: R + 9, class: 'jg-mem' }, sv);
  const lum = s('circle', { cx: CX, cy: CY, r: R, class: 'jg-lum' }, sv);
  const inT = s('text', { x: CX, y: CY + 44, 'text-anchor': 'middle', class: 't-m t-b' }, sv, '');
  s('text', { x: CX, y: CY + 62, 'text-anchor': 'middle', class: 't-s t-mute' }, sv, 'lumen');
  // ATP synthase 넷(CF1이 바깥)
  const syn = [30, 150, 210, 330].map((a) => {
    const r = (a * Math.PI) / 180, x = CX + (R + 9) * Math.cos(r), y = CY - (R + 9) * Math.sin(r), x2 = CX + (R + 34) * Math.cos(r), y2 = CY - (R + 34) * Math.sin(r);
    const g = s('g', { class: 'jg-syn' }, sv);
    s('path', { d: `M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, class: 'jg-stalk' }, g);
    s('circle', { cx: x2.toFixed(1), cy: y2.toFixed(1), r: 13, class: 'jg-cf1' }, g);
    s('text', { x: x2.toFixed(1), y: (y2 + 3.5).toFixed(1), 'text-anchor': 'middle', class: 't-s t-b' }, g, 'CF1');
    return { g, x, y, x2, y2 };
  });
  const hG = s('g', {}, sv), fly = s('g', {}, sv);
  const HP = Array.from({ length: 30 }, (_, i) => { const a = i * 2.399, r = 16 + 66 * Math.sqrt((i + 0.5) / 30); return [CX + r * Math.cos(a), CY - 18 + r * 0.72 * Math.sin(a)]; });

  const G = pane(ui.stage, '옮긴 뒤의 시간 (초)', '0 0 480 300', '옮긴 뒤 안 pH와 ATP의 변화');
  const gv = G.svg;
  s('path', { d: 'M48 20V250H440V20', class: 's-ink' }, gv);
  [0, 50, 100].forEach((a) => { const y = 250 - (a / 100) * 180; s('path', { d: `M440 ${y}h4`, class: 's-ink' }, gv); s('text', { x: 448, y: y + 4, class: 't-s t-mute' }, gv, String(a)); });
  s('text', { x: 474, y: 14, 'text-anchor': 'end', class: 't-s t-b' }, gv, 'ATP');
  [4, 5, 6, 7, 8].forEach((p) => { const y = 250 - ((p - 3.5) / 5) * 220; s('path', { d: `M44 ${y}h4`, class: 's-ink' }, gv); s('text', { x: 40, y: y + 4, 'text-anchor': 'end', class: 't-s t-mute' }, gv, String(p)); });
  s('text', { x: 8, y: 14, class: 't-s t-b' }, gv, '안 pH');
  s('text', { x: 440, y: 282, 'text-anchor': 'end', class: 't-s t-b' }, gv, '옮긴 뒤 시간');
  [0, 2, 4, 6, 8].forEach((t) => s('text', { x: 48 + t * 49, y: 266, 'text-anchor': 'middle', class: 't-s t-mute' }, gv, `${t}s`));
  const thr = s('path', { class: 'jg-thr' }, gv);
  const thrT = s('text', { x: 436, y: 0, 'text-anchor': 'end', class: 't-s t-mute' }, gv, 'ΔpH 2 문턱');
  const pLine = s('path', { class: 'jg-pline' }, gv);
  const aLine = s('path', { class: 'jg-aline' }, gv);
  s('text', { x: 436, y: 36, 'text-anchor': 'end', class: 't-s t-b jg-atpk' }, gv, '— ATP (상대값, 오른쪽 축)');
  s('text', { x: 436, y: 52, 'text-anchor': 'end', class: 't-s t-b t-red' }, gv, '— 안 pH (왼쪽 축)');

  const tl = tally(ui.root, [['pin', '안(lumen) pH'], ['pout', '바깥 pH'], ['dph', 'ΔpH (바깥 − 안)'], ['atp', 'ATP (상대값)']]);
  ui.say.after(tl.el);
  const logBox = h('ol', { class: 'jg-log', 'aria-label': '한 순서' }, ui.root);
  tl.el.after(logBox);

  const gb = group(ui.ctl, '용액');
  const sel = seg(gb, [[4, 'pH 4'], [7, 'pH 7'], [8, 'pH 8']], 4, (v) => { st.target = v; }, '용액 pH');
  button(ui.ctl, '담가 두기 1시간', () => soak(), 'btn sm');
  button(ui.ctl, '재빨리 옮기기', () => move(), 'btn sm');
  const tADP = toggle(ui.ctl, 'ADP + Pᵢ', true, (v) => { st.adp = v; draw(); });
  const tLight = toggle(ui.ctl, '빛', false, (v) => { st.light = v; if (v) say('빛을 켰어요. 이제 전자전달이 스스로 H⁺를 lumen에 퍼 넣어요. pH 차이만의 효과를 보려면 어둠이어야 해요.', true); kick(); draw(); });
  const tUnc = toggle(ui.ctl, 'uncoupler', false, (v) => { st.unc = v; if (v) say('uncoupler를 넣었어요. H⁺가 ATP synthase를 거치지 않고 막을 그냥 지나가요.', true); kick(); draw(); });
  button(ui.ctl, '처음으로', () => { Object.assign(st, { pin: 7, pout: 7, atp: 0, run: false, t: 0, trace: [], log: [], hours: 0, adp: true, light: false, unc: false }); tADP.set(true); tLight.set(false); tUnc.set(false); sel.set(4); st.target = 4; mv.clear(); fly.textContent = ''; say('처음 모습으로 되돌렸어요. thylakoid 안과 바깥이 모두 pH 7이에요.', true); draw(); });

  const logPush = (m) => { st.log.push(m); if (st.log.length > 6) st.log.shift(); };
  function soak() {
    if (st.run) finish();
    const was = st.pout === st.target ? st.hours : 0;
    st.pout = st.target; st.hours = was + 1;
    st.pin = st.pout + (st.pin - st.pout) * Math.exp(-1 / TAU_EQ);
    if (st.light && !st.unc) st.pin = Math.min(st.pin, st.pout - 3);
    logPush(`pH ${st.pout} buffer에 ${st.hours}시간`);
    const near = Math.abs(st.pin - st.pout) < 0.15;
    say(near ? `pH ${st.pout}에 ${st.hours}시간 담가 두었어요. 안 pH도 ${st.pin.toFixed(1)}, 바깥과 거의 같아졌어요(평형).` : `pH ${st.pout}에 ${st.hours}시간 담가 두었어요. 안 pH ${st.pin.toFixed(1)}, 바깥 pH ${st.pout}: H⁺가 막을 천천히 지나 평형에 가까워지는 중이에요.`, true);
    draw();
  }
  function move() {
    if (st.run) finish();
    st.pout = st.target; st.hours = 0;
    st.run = true; st.t = 0; st.trace = [[0, st.pin, st.atp]]; st.atp0 = st.atp; st.dph0 = st.pout - st.pin;
    logPush(`재빨리 pH ${st.pout} buffer로${st.adp ? ' (ADP + Pᵢ)' : ' (ADP 없음)'}${st.light ? ', 빛' : ''}${st.unc ? ', uncoupler' : ''}`);
    say(`pH ${st.pout}로 옮겼어요. 바깥 − 안 = ΔpH ${(st.pout - st.pin).toFixed(1)}.`, true);
    kick(); draw();
  }
  function finish() {
    st.run = false;
    const made = Math.round(st.atp - st.atp0);
    st.log[st.log.length - 1] += ` → ATP ${made}`;
    let m;
    const d = st.dph0;
    if (st.light && !st.unc && st.adp) m = `ATP ${made}: 빛 때문에 전자전달이 gradient를 계속 만들어 ATP가 났어요. 이 결과로는 pH 차이 때문인지 빛 때문인지 가를 수 없어요.`;
    else if (st.unc) m = `ATP ${made}: uncoupler가 H⁺를 그냥 흘려보내 pH 차이가 ATP synthase를 거치지 않고 사라졌어요.`;
    else if (!st.adp) m = `ATP ${made}: ADP와 Pᵢ가 없어 ATP synthase가 ATP를 만들 수 없어요. pH 차이는 천천히 새어 나갈 뿐이에요.`;
    else if (d <= 0) m = `ATP ${made}: 안이 바깥보다 염기성이라 H⁺가 밖에서 안으로 들어가는 방향이에요. CF1이 바깥에 있는 ATP synthase는 이 방향으로는 ATP를 만들지 못해요.`;
    else if (d < 2) m = `ATP ${made}: ΔpH가 ${d.toFixed(1)}밖에 되지 않아 문턱(약 2)을 넘지 못했어요. pH 4에 충분히 담가 안을 먼저 산성으로 만들어야 해요.`;
    else if (made >= 80) m = `ATP ${made}: 빛 없이 pH 차이(ΔpH ${d.toFixed(1)})만으로 ATP가 생겼어요. proton gradient가 ATP 합성의 원동력이고, thylakoid membrane이 그 gradient를 유지할 수 있다는 증거예요.`;
    else m = `ATP ${made}: ΔpH ${d.toFixed(1)}에서 조금 생겼어요. 안이 pH 4까지 내려가도록 더 오래 담가 두면 더 많아져요.`;
    say(m, true);
    draw();
  }

  lp = loop(root, (dt) => {
    const b = mv.tick(dt);
    let busy = b;
    if (st.run) {
      busy = true;
      const sp = 1.6; // 그래프 시간 배속
      for (let k = 0; k < 4; k++) {
        const h = (dt * sp) / 4;
        const d = st.pout - st.pin;
        const pump = st.light && !st.unc ? 4 * (st.pout - 3.5 - st.pin) : 0; // 빛: 전자전달이 안을 산성으로
        const tau = st.unc ? 0.3 : !st.adp ? 25 : 1.5;
        st.pin += (d / tau + pump) * h;
        const dd = st.pout - st.pin;
        if (st.adp && !st.unc && dd > 2) st.atp += K * (dd - 2) * h;
        st.t += h;
      }
      if (st.trace.length === 0 || st.t - st.trace[st.trace.length - 1][0] > 0.05) st.trace.push([st.t, st.pin, st.atp - st.atp0]);
      if (!REDUCED && Math.random() < dt * 8 && st.pout - st.pin > 0.3) { const p = syn[(Math.random() * 4) | 0]; const el = token(fly, 'H⁺', 'hp', p.x, p.y, 8); mv.add(el, [p.x, p.y], [p.x2 + (p.x2 - CX) * 0.4, p.y2 + (p.y2 - CY) * 0.4], 0.6, { fade: true }); }
      if (st.t >= 8) finish();
    }
    draw();
    return busy;
  });

  const ph2y = (p) => 250 - ((Math.max(3.5, Math.min(8.5, p)) - 3.5) / 5) * 220;
  function draw() {
    const acid = (p) => Math.max(0, Math.min(1, (8 - p) / 4));
    bg.style.fill = `color-mix(in srgb, var(--red-soft) ${Math.round(acid(st.pout) * 100)}%, var(--sheet))`;
    lum.style.fill = `color-mix(in srgb, var(--red) ${Math.round(acid(st.pin) * 55)}%, var(--sheet))`;
    txt(outT, `바깥 pH ${st.pout.toFixed(1)}${st.adp ? ' + ADP + Pᵢ' : ''}`);
    txt(inT, `안 pH ${st.pin.toFixed(1)}`);
    txt(lightT, st.light ? '빛' : '어둠');
    const n = Math.round(acid(st.pin) * 30);
    while (hG.childNodes.length > n) hG.lastChild.remove();
    while (hG.childNodes.length < n) { const i = hG.childNodes.length; token(hG, 'H⁺', 'hp', HP[i][0], HP[i][1], 7.5); }
    syn.forEach((x) => x.g.classList.toggle('on', st.run && st.adp && !st.unc && st.pout - st.pin > 2));
    // 그래프
    const y2 = ph2y(st.pout - 2);
    set(thr, { d: `M48 ${y2}H440` }); set(thrT, { y: y2 - 4 });
    const pts = st.trace.map(([t, p]) => `${(48 + t * 49).toFixed(1)} ${ph2y(p).toFixed(1)}`);
    set(pLine, { d: pts.length ? 'M' + pts.join('L') : '' });
    const ap = st.trace.map(([t, , a]) => `${(48 + t * 49).toFixed(1)} ${(250 - Math.min(1.25, a / 100) * 180).toFixed(1)}`);
    set(aLine, { d: ap.length ? 'M' + ap.join('L') : '' });
    tl.set('pin', st.pin.toFixed(1)); tl.set('pout', st.pout.toFixed(1)); tl.set('dph', (st.pout - st.pin).toFixed(1), st.pout - st.pin >= 2 ? '문턱 넘음' : '문턱 아래'); tl.set('atp', Math.round(st.atp), '모두 더한 값');
    logBox.textContent = '';
    st.log.forEach((m) => h('li', {}, logBox, m));
    txt(ui.meta, '');
  }

  draw();
  say('thylakoid 안과 바깥이 모두 pH 7이에요. 먼저 pH 4를 고르고 ‘담가 두기’를 눌러 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st };
}

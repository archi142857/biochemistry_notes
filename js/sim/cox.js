/* 18.3d Complex IV(cytochrome c oxidase)를 손으로: cytochrome c의 전자를 하나씩 보내고 O₂를 넣어 물 두 분자 만들기
   전자 경로: cytochrome c → CuA/CuA → heme a → heme a3–CuB(active center) → O₂
   수업의 4단계: ① 전자 2개로 heme a3(Fe²⁺), CuB(Cu⁺) 환원 ② O₂ 결합 → Fe–O–O–Cu peroxide 다리
   ③ 전자 2개 + H⁺ 2개 → O–O 절단 → Fe–OH, Cu–OH ④ H⁺ 2개 → H₂O 2분자, 처음 모습으로
   한 바퀴: 4 cyt c(red) + 8 H⁺(matrix) + O₂ → 4 cyt c(ox) + 2 H₂O + 4 H⁺(cytoplasm) */
import { s, txt, loop, card, pane, button, toggle, sayer, tally, movers, REDUCED } from './kit.js';

const NOTES = [
  '네 단계와 구성(heme a, heme a3, CuA/CuA, CuB)은 슬라이드 Part I p.10–11 그대로예요. heme a3와 CuB가 O₂를 환원하는 active center예요.',
  'matrix H⁺ 8개 중 4개는 물을 만드는 데 쓰고(chemical), 4개는 막 너머로 펌핑해요. 그림은 active center로 전자가 하나 들어갈 때마다 H⁺ 하나를 펌핑했어요(모형). ΔG = −231.8 kJ/mol(수업).',
  'O₂는 환원된 active center(Fe²⁺, Cu⁺)에만 붙어요. 교과서: 중간에 생긴 partially reduced oxygen(superoxide, peroxide)을 놓아주지 않고 끝까지 붙잡아 물로 만들어서 해로운 활성산소가 새지 않아요.',
  'cyanide와 azide는 산화형 heme a3(Fe³⁺)에, CO는 환원형 heme a3(Fe²⁺)에 붙어 O₂로 가는 길을 막아요(18.6b). 그래서 숨을 쉬어도 O₂를 쓰지 못해요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'Complex IV: 전자 넷과 O₂ 하나로 물 두 분자',
    lead: '‘cytochrome c 전자 보내기’를 눌러 전자를 하나씩 보내고, 알맞은 때에 O₂를 넣어 보세요. active center(heme a3, CuB)의 상태가 수업의 네 단계대로 바뀌어요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  const init = () => Object.assign(st, { cua: 0, ha: 0, fe: 3, cu: 2, o: null, pe: 0, o2wait: false, cn: false, co: false, coBound: false, e: 0, o2: 0, h2o: 0, hc: 0, hp: 0, busy: 0, stage: 0 });
  init();

  const A = pane(ui.stage, 'Complex IV (위: cytoplasm 쪽, 아래: matrix)', '0 0 600 340', 'cytochrome c oxidase');
  const v = A.svg;
  s('text', { x: 586, y: 20, 'text-anchor': 'end', class: 't-s t-mute' }, v, 'intermembrane space (cytoplasm 쪽)');
  s('text', { x: 14, y: 332, class: 't-s t-mute' }, v, 'matrix');
  s('rect', { x: 0, y: 116, width: 600, height: 116, class: 'ch-mem' }, v);
  s('path', { d: 'M0 120H600M0 228H600', class: 'ch-lip' }, v);
  s('rect', { x: 160, y: 62, width: 350, height: 208, rx: 34, class: 'qc-iii' }, v);
  s('text', { x: 494, y: 256, 'text-anchor': 'end', class: 't-s t-b t-mute' }, v, 'Complex IV');
  const P = { cyt: [250, 38], cua: [250, 96], ha: [300, 158], fe: [380, 172], cu: [456, 172], o2: [418, 300], h2o: [470, 300] };
  const node = (k, label, cls, w = 72) => { const g = s('g', { class: 'qc-n ' + cls }, v); s('rect', { x: P[k][0] - w / 2, y: P[k][1] - 15, width: w, height: 30, rx: 10 }, g); const t = s('text', { x: P[k][0], y: P[k][1] + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, g, label); const e = s('circle', { cx: P[k][0] + w / 2 - 6, cy: P[k][1] - 13, r: 5, class: 'qc-e' }, g); e.style.display = 'none'; return { g, t, e }; };
  const N = { cua: node('cua', 'CuA/CuA', 'hi', 84), ha: node('ha', 'heme a', 'hi') };
  /* active center */
  const ac = s('g', { class: 'cx-ac' }, v);
  s('rect', { x: 330, y: 132, width: 170, height: 80, rx: 16, class: 'cx-acbox' }, ac);
  s('text', { x: 415, y: 126, 'text-anchor': 'middle', class: 't-s t-b' }, ac, 'active center');
  const feG = s('g', { class: 'cx-m' }, ac); s('circle', { cx: P.fe[0], cy: P.fe[1], r: 25 }, feG); s('text', { x: P.fe[0], y: P.fe[1] - 4, 'text-anchor': 'middle', class: 't-s t-b' }, feG, 'heme a3'); const feT = s('text', { x: P.fe[0], y: P.fe[1] + 11, 'text-anchor': 'middle', class: 't-s' }, feG, 'Fe³⁺');
  const cuG = s('g', { class: 'cx-m' }, ac); s('circle', { cx: P.cu[0], cy: P.cu[1], r: 25 }, cuG); s('text', { x: P.cu[0], y: P.cu[1] - 4, 'text-anchor': 'middle', class: 't-s t-b' }, cuG, 'CuB'); const cuT = s('text', { x: P.cu[0], y: P.cu[1] + 11, 'text-anchor': 'middle', class: 't-s' }, cuG, 'Cu²⁺');
  const bridge = s('g', { class: 'cx-o' }, ac); const brT = s('text', { x: 418, y: 204, 'text-anchor': 'middle', class: 't-s t-b t-red' }, bridge, '');
  const cytG = s('g', { class: 'qc-cyt red' }, v); s('circle', { cx: P.cyt[0], cy: P.cyt[1], r: 20 }, cytG); s('text', { x: P.cyt[0], y: P.cyt[1] + 4, 'text-anchor': 'middle', class: 't-s t-b' }, cytG, 'cyt c');
  s('path', { d: 'M200 300V30', class: 'ch-hp' }, v); s('text', { x: 194, y: 40, 'text-anchor': 'end', class: 't-s t-b t-red' }, v, '펌핑 H⁺');
  s('path', { d: 'M360 316V216', class: 'ch-hp' }, v); s('text', { x: 366, y: 318, class: 't-s t-b t-red' }, v, '물이 될 H⁺');
  const o2T = s('g', { class: 'cx-o2' }, v); s('text', { x: 0, y: 4, 'text-anchor': 'middle', class: 't-s t-b' }, o2T, 'O₂'); o2T.style.display = 'none';
  const blkCN = s('g', { class: 'ch-x' }, v); s('path', { d: 'M368 160L392 184M392 160L368 184', class: 'ch-xx' }, blkCN); s('text', { x: 380, y: 236, 'text-anchor': 'middle', class: 't-s t-b t-red' }, blkCN, 'cyanide'); blkCN.style.display = 'none';
  const coT = s('text', { x: 380, y: 236, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, '');
  const fly = s('g', {}, v);
  /* 단계 표 */
  const STG = ['처음(산화형): Fe³⁺, Cu²⁺', '① 전자 2개 → Fe²⁺, Cu⁺', '② O₂ 결합 → Fe–O–O–Cu peroxide 다리', '③ 전자 2개 + H⁺ 2개 → Fe–OH, Cu–OH', '④ H⁺ 2개 → H₂O 2분자'];
  ui.stage.classList.add('one', 'cx-stage');
  const list = document.createElement('ol'); list.className = 'cx-list'; ui.stage.appendChild(list);
  const li = STG.map((t) => { const x = document.createElement('li'); x.textContent = t; list.appendChild(x); return x; });

  const tl = tally(ui.root, [['e', '받은 전자'], ['o2', 'O₂'], ['h2o', 'H₂O'], ['hc', '물이 된 H⁺'], ['hp', '펌핑한 H⁺']]);
  ui.say.after(tl.el);
  button(ui.ctl, 'cytochrome c 전자 보내기', () => sendE(true), 'btn sm');
  button(ui.ctl, 'O₂ 넣기', () => addO2(), 'btn sm');
  const tCN = toggle(ui.ctl, 'cyanide', false, (x) => { st.cn = x; blkCN.style.display = x ? '' : 'none'; say(x ? 'cyanide가 heme a3(Fe³⁺)에 붙었어요. 전자가 active center로 들어가지 못하고 heme a와 CuA에 쌓여요.' : 'cyanide를 뺐어요.', true); flow(); draw(); });
  const tCO = toggle(ui.ctl, 'CO', false, (x) => { st.co = x; if (!x && st.coBound) { st.coBound = false; } say(x ? 'CO를 넣었어요. 환원된 heme a3(Fe²⁺)에 O₂보다 먼저 붙어요.' : 'CO를 뺐어요.', true); flow(); draw(); });
  button(ui.ctl, '처음으로', () => { init(); tCN.set(false); tCO.set(false); blkCN.style.display = 'none'; fly.textContent = ''; say('처음으로 되돌렸어요. active center는 산화형(Fe³⁺, Cu²⁺)이에요.', true); draw(); }, 'btn ghost sm');

  function e(from, to, done) { st.busy += 1; const g = s('g', { class: 'qc-fly' }, fly); s('circle', { r: 5, class: 'qc-e' }, g); mv.add(g, from, to, 0.42, { done: () => { st.busy -= 1; done && done(); flow(); draw(); } }); kick(); }
  function hp(x0, y0, x1, y1, delay = 0) { const g = s('g', { class: 'ch-h' }, fly); s('text', { 'text-anchor': 'middle', y: 4, class: 't-s t-b' }, g, 'H⁺'); mv.add(g, [x0, y0], [x1, y1], 0.9, { delay, fade: true }); kick(); }
  function sendE(user) {
    if (st.cua) { if (user) say('CuA가 아직 전자를 들고 있어요. 앞이 막혀 전자가 더 들어가지 못해요.', true); return false; }
    st.e += 1; st.cua = 1;
    cytG.classList.remove('red'); setTimeout(() => cytG.classList.add('red'), REDUCED ? 10 : 500);
    e(P.cyt, P.cua, () => {});
    if (user) say('cytochrome c(환원형)가 전자 하나를 CuA/CuA에 넘기고 떠났어요.', true);
    draw();
    return true;
  }
  /* 전자가 앞으로 갈 수 있는지 */
  function centerTakes() {
    if (st.cn || st.coBound) return false;
    if (st.o === null) return st.cu === 2 || st.fe === 3;
    if (st.o === 'peroxide') return st.pe < 2;
    return false;
  }
  function flow() {
    if (st.cua && !st.ha && !st.mvA) { st.cua = 0; st.mvA = true; e(P.cua, P.ha, () => { st.ha = 1; st.mvA = false; }); }
    if (st.ha && centerTakes() && !st.mvH) {
      st.ha = 0; st.mvH = true;
      e(P.ha, st.o === null && st.cu === 2 ? P.cu : P.fe, () => {
        st.mvH = false; st.hp += 1; hp(200, 296, 200, 34);
        if (st.o === null) {
          if (st.cu === 2) st.cu = 1; else st.fe = 2;
          if (st.fe === 2 && st.cu === 1) { st.stage = 1; say(st.co ? '① heme a3가 Fe²⁺, CuB가 Cu⁺로 환원됐어요. 그런데 CO가 Fe²⁺에 먼저 붙었어요. O₂가 들어갈 자리가 없어요.' : '① 전자 2개로 heme a3가 Fe²⁺, CuB가 Cu⁺로 환원됐어요. 이제 O₂가 붙을 수 있어요.', true); if (st.co) st.coBound = true; }
          else say('전자 하나가 active center로 들어갔어요. 하나 더 있어야 heme a3와 CuB가 모두 환원돼요.', true);
        } else {
          st.pe += 1; st.hc += 1; hp(360, 312, 380, 196);
          if (st.pe === 2) { st.o = 'OH'; st.stage = 3; say('③ 전자 2개와 matrix H⁺ 2개로 O–O 결합이 끊겨 Fe–OH와 Cu–OH가 됐어요.', true); setTimeout(finish, REDUCED ? 10 : 900); }
          else say('peroxide 다리에 전자 하나와 H⁺ 하나가 더해졌어요. 하나 더 보내 주세요.', true);
        }
      });
    }
    if (st.o2wait && st.o === null && st.fe === 2 && st.cu === 1 && !st.coBound) bindO2();
  }
  function bindO2() {
    st.o2wait = false; st.o = 'peroxide'; st.fe = 3; st.cu = 2; st.pe = 0; st.o2 += 1; st.stage = 2;
    o2T.style.display = ''; mv.add(o2T, P.o2, [418, 186], 0.6, { keep: true, done: () => { o2T.style.display = 'none'; draw(); } }); kick();
    say('② O₂가 Fe²⁺와 Cu⁺ 사이에 붙어 전자 2개를 받고 Fe–O–O–Cu peroxide 다리가 됐어요(Fe³⁺, Cu²⁺). 전자 2개를 더 보내 주세요.', true);
    draw();
  }
  function addO2() {
    if (st.o !== null || st.o2wait) { say('active center에 이미 산소가 있거나 기다리는 O₂가 있어요.', true); return; }
    if (st.cn) { say('cyanide가 heme a3를 막고 있어 O₂를 환원하지 못해요.', true); return; }
    if (st.fe === 2 && st.cu === 1 && !st.coBound) { bindO2(); return; }
    if (st.coBound) { say('CO가 Fe²⁺ heme a3에 붙어 있어 O₂가 들어가지 못해요.', true); return; }
    st.o2wait = true; o2T.style.display = ''; o2T.setAttribute('transform', `translate(${P.o2[0]} ${P.o2[1]})`);
    say('O₂는 환원된 active center(Fe²⁺, Cu⁺)에만 붙어요. 전자 2개가 먼저 들어갈 때까지 O₂가 기다려요.', true);
    draw();
  }
  function finish() {
    st.hc += 2; st.h2o += 2; st.o = null; st.stage = 4;
    hp(360, 312, 380, 196); hp(370, 316, 390, 200, 0.15);
    const w = s('g', { class: 'cx-w' }, fly); s('text', { 'text-anchor': 'middle', y: 4, class: 't-s t-b' }, w, '2 H₂O'); mv.add(w, [418, 196], P.h2o, 0.9, { fade: true }); kick();
    say('④ H⁺ 2개가 더 들어와 물 2분자가 나가고 처음 모습(Fe³⁺, Cu²⁺)으로 돌아왔어요. 한 바퀴: 4 cyt c(red) + 8 H⁺(matrix) + O₂ → 4 cyt c(ox) + 2 H₂O + 4 H⁺(cytoplasm).', true);
    draw();
    setTimeout(() => { if (st.stage === 4 && st.o === null) { st.stage = 0; draw(); } }, REDUCED ? 10 : 1400);
  }
  function draw() {
    N.cua.e.style.display = st.cua ? '' : 'none'; N.ha.e.style.display = st.ha ? '' : 'none';
    txt(feT, st.coBound ? 'Fe²⁺–CO' : st.o === 'OH' ? 'Fe³⁺–OH' : `Fe${st.fe === 2 ? '²⁺' : '³⁺'}`);
    txt(cuT, st.o === 'OH' ? 'Cu²⁺–OH' : `Cu${st.cu === 1 ? '⁺' : '²⁺'}`);
    feG.classList.toggle('red', st.fe === 2); cuG.classList.toggle('red', st.cu === 1);
    txt(brT, st.o === 'peroxide' ? `peroxide 다리${st.pe ? ` + 전자 ${st.pe}` : ''}` : st.o === 'OH' ? 'O–O 끊김' : '');
    txt(coT, st.coBound ? 'CO' : '');
    li.forEach((x, i) => { x.classList.toggle('on', i === st.stage); x.classList.toggle('past', i < st.stage && st.stage !== 0); });
    tl.set('e', st.e, '한 바퀴에 4'); tl.set('o2', st.o2); tl.set('h2o', st.h2o, '한 바퀴에 2'); tl.set('hc', st.hc, '한 바퀴에 4'); tl.set('hp', st.hp, '한 바퀴에 4');
    txt(ui.meta, `heme a3 ${st.fe === 2 ? 'Fe²⁺' : 'Fe³⁺'} · CuB ${st.cu === 1 ? 'Cu⁺' : 'Cu²⁺'} · ${st.o === 'peroxide' ? 'peroxide 다리' : st.o === 'OH' ? 'Fe–OH, Cu–OH' : st.o2wait ? 'O₂ 기다리는 중' : '산소 없음'}`);
  }
  lp = loop(root, (dt) => mv.tick(dt));
  draw();
  say('전자를 하나 보내 보세요. O₂를 먼저 넣으면 어떻게 되는지도 해 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _do: { sendE, addO2 } };
}

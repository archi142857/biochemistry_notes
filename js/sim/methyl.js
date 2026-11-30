/* 24.2f activated methyl cycle: serine의 탄소 하나가 THF → methionine → SAM을 거쳐 메틸화에 쓰이고, homocysteine은 다시 methionine으로
   반응: serine + THF → glycine + N5,N10-methylene-THF / + NADPH → N5-methyl-THF / + homocysteine → methionine + THF
   / methionine + ATP → SAM + PPi + Pi / SAM + acceptor → S-adenosylhomocysteine + acceptor−CH₃ / + H₂O → homocysteine + adenosine
   / homocysteine + serine → cystathionine → cysteine + α-ketobutyrate + NH₄⁺ */
import { s, h, txt, loop, card, pane, button, sayer, tally, movers, token, REDUCED } from './kit.js';

const MOL = {
  ser: ['serine', 'serine'], thf: ['THF', 'tetrahydrofolate'], mlt: ['N⁵,N¹⁰-methylene-THF', 'N⁵,N¹⁰-methylene-THF'], mth: ['N⁵-methyl-THF', 'N⁵-methyl-THF'],
  hcy: ['homocysteine', 'homocysteine'], met: ['methionine', 'methionine'], sam: ['SAM', 'S-adenosylmethionine'], sah: ['SAH', 'S-adenosylhomocysteine'],
  cth: ['cystathionine', 'cystathionine'], cys: ['cysteine', 'cysteine'], gly: ['glycine', 'glycine'], me: ['acceptor−CH₃', '메틸화된 acceptor'],
};
const POS = { thf: [110, 56], mlt: [110, 150], mth: [110, 250], met: [450, 75], sam: [555, 180], sah: [450, 285], hcy: [345, 180], cth: [300, 350], cys: [110, 350] };
const CPOS = { ...POS, ser: [150, 100], me: [560, 268] };
const RX = {
  shmt: { enz: 'serine hydroxymethyltransferase', in: ['ser', 'thf'], out: ['gly', 'mlt'], carry: ['ser', 'mlt'], say: 'serine의 곁사슬 탄소(C3)가 THF로 넘어가 N⁵,N¹⁰-methylene-THF가 되고 glycine이 남았어요.' },
  mthfr: { enz: 'methylenetetrahydrofolate reductase', in: ['mlt'], out: ['mth'], nadph: 1, carry: ['mlt', 'mth'], say: 'NADPH로 환원해 N⁵-methyl-THF가 됐어요. 이제 methyl(−CH₃)이에요.' },
  ms: { enz: 'methionine synthase', in: ['mth', 'hcy'], out: ['met', 'thf'], carry: ['mth', 'met'], say: 'N⁵-methyl-THF의 methyl이 homocysteine으로 가 methionine이 되고 THF가 다시 비었어요(Step 3).' },
  mat: { enz: 'methionine adenosyltransferase', in: ['met'], out: ['sam'], atp: 1, carry: ['met', 'sam'], say: 'ATP의 adenosyl이 methionine의 황(S)에 붙어 S-adenosylmethionine이 됐어요. ATP의 phosphate 셋이 모두 PPi + Pi로 떨어져요. S의 양전하가 옆 methyl을 활성화해요(Step 1).' },
  mt: { enz: 'methyltransferase', in: ['sam'], out: ['sah', 'me'], carry: ['sam', 'me'], say: 'S-adenosylmethionine이 activated methyl을 acceptor(DNA, 단백질, phospholipid 같은 분자)에 줬어요. S-adenosylhomocysteine이 남아요(Step 2 앞).' },
  sahh: { enz: 'S-adenosylhomocysteine hydrolase', in: ['sah'], out: ['hcy'], say: '물로 adenosine을 떼어 homocysteine이 됐어요(Step 2). 이 homocysteine에 다시 methyl을 주면 methionine이 돌아와요(Step 4: 다시 Step 1로).' },
  cbs: { enz: 'cystathionine β-synthase', in: ['hcy', 'ser'], out: ['cth'], say: 'homocysteine과 serine이 합쳐져 cystathionine이 됐어요. 이 homocysteine은 methyl cycle을 떠나 cysteine 쪽으로 가요.' },
  cgl: { enz: 'cystathionine γ-lyase', in: ['cth'], out: ['cys'], say: 'cystathionine이 cysteine과 α-ketobutyrate + NH₄⁺로 쪼개졌어요. cysteine의 뼈대는 serine, 황은 homocysteine(처음에는 methionine) 것이에요.' },
};
const TURN = ['shmt', 'mthfr', 'ms', 'mat', 'mt', 'sahh'];
const NOTES = [
  '네 단계는 슬라이드 9 p.10 그대로예요: Step 1 methionine + ATP → S-adenosylmethionine, Step 2 S-adenosylmethionine → S-adenosylhomocysteine → homocysteine, Step 3 homocysteine + N⁵-methyl-THF → methionine + THF, Step 4 methionine을 Step 1에 다시 씀.',
  '작년 기말 9번은 ‘THF로부터 activated methyl cycle 가는 mechanism’이었어요. 슬라이드에는 THF와 methyl cycle을 잇는 설명이 없어서(1118 수업) serine + THF → glycine + N⁵,N¹⁰-methylene-THF → (NADPH) N⁵-methyl-THF → homocysteine에 methyl을 이어 써야 해요.',
  'N⁵-methyl-THF는 methyl transfer potential이 약해 대부분의 메틸화에 쓰지 못하고, S의 양전하가 methyl을 활성화한 S-adenosylmethionine이 진짜 activated methyl donor예요(슬라이드 p.9).',
  'methionine synthase는 vitamin B12(methylcobalamin)를 써요. S-adenosylmethionine을 만들 때 ATP의 phosphate 셋이 모두 떨어져요(PPi + Pi)(교과서).',
  'cysteine 쪽: homocysteine + serine → cystathionine(cystathionine β-synthase) → cysteine + α-ketobutyrate + NH₄⁺ (슬라이드 p.10). 1118 수업: 시작이 serine, 끝이 cysteine인 문제를 좋아한다고 했어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'activated methyl cycle: THF에서 S-adenosylmethionine으로',
    lead: '화살표(효소)를 눌러 반응을 일으켜 보세요. 파란 점은 serine에서 온 탄소 하나예요. 이 탄소가 THF와 methionine을 거쳐 S-adenosylmethionine의 activated methyl이 되어 acceptor에 붙을 때까지 따라가 보세요. homocysteine은 다시 methionine이 되거나 cysteine 쪽으로 가요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  const init = () => Object.assign(st, { n: { ser: 3, thf: 1, mlt: 0, mth: 0, hcy: 1, met: 0, sam: 0, sah: 0, cth: 0, cys: 0, gly: 0, me: 0 }, c: { ser: 3, mlt: 0, mth: 0, met: 0, sam: 0, me: 0 }, atp: 0, nadph: 0, thfUse: 0, auto: [], autoT: 0, loops: 0 });
  init();

  const A = pane(ui.stage, 'THF에서 activated methyl cycle로, 그리고 cysteine으로', '0 0 640 390', 'activated methyl cycle과 THF');
  const v = A.svg;
  s('circle', { cx: 450, cy: 180, r: 105, class: 'me-cyc' }, v);
  s('text', { x: 450, y: 176, 'text-anchor': 'middle', class: 't-s t-b t-mute' }, v, 'activated');
  s('text', { x: 450, y: 192, 'text-anchor': 'middle', class: 't-s t-b t-mute' }, v, 'methyl cycle');
  const arrows = {}, dyn = {};
  const arr = (k, d, labels) => {
    const g = s('g', { class: 'me-rx', 'data-rx': k, tabindex: 0, role: 'button', 'aria-label': RX[k].enz }, v);
    s('path', { d, class: 'me-ar' }, g);
    s('path', { d, class: 'me-hit' }, g);
    labels.forEach(([x, y, t, a = 'start', c = 't-s t-b']) => { const e = s('text', { x, y, 'text-anchor': a, class: c }, g, t); if (t === '') dyn[k] = e; });
    g.addEventListener('click', () => fire(k, true));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(k, true); } });
    arrows[k] = g;
  };
  const head = (x, y, ang) => { const r = (d) => (d * Math.PI) / 180; const p = (a, l) => `${(x + l * Math.cos(r(a))).toFixed(1)} ${(y + l * Math.sin(r(a))).toFixed(1)}`; return `M${p(ang + 150, 9)}L${x} ${y}L${p(ang - 150, 9)}`; };
  const arcP = (a0, a1) => { const r = 105, cx = 450, cy = 180, p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  // 화면 각도(시계 방향 +): homocysteine 180, methionine 270, SAM 0, SAH 90
  const tip = (a) => [450 + 105 * Math.cos((a * Math.PI) / 180), 180 + 105 * Math.sin((a * Math.PI) / 180)];
  arr('ms', arcP(196, 254) + head(...tip(254), 254 + 90), [[262, 220, 'methionine synthase', 'middle'], [262, 234, '(vitamin B12)', 'middle', 't-s t-mute']]);
  s('path', { d: 'M172 246L368 112', class: 'me-in' }, v);
  s('path', { d: head(368, 112, -34.4), class: 'me-in' }, v);
  s('text', { x: 300, y: 146, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, '−CH₃');
  arr('mat', arcP(286, 344) + head(...tip(344), 344 + 90), [[524, 98, 'ATP → PPi + Pi']]);
  arr('mt', arcP(16, 74) + head(...tip(74), 74 + 90), [[528, 248, '메틸화'], [528, 262, 'acceptor →', 'start', 't-s t-pen'], [528, 276, 'acceptor−CH₃', 'start', 't-s t-pen']]);
  arr('sahh', arcP(106, 164) + head(...tip(164), 164 + 90), [[392, 236, 'H₂O → adenosine', 'start', 't-s t-b']]);
  arr('shmt', 'M110 70V136' + head(110, 136, 90), [[124, 98, ''], [124, 112, 'serine hydroxymethyltransferase', 'start', 't-s t-mute']]);
  arr('mthfr', 'M110 164V236' + head(110, 236, 90), [[124, 204, 'NADPH']]);
  arr('cbs', 'M340 196L306 334' + head(306, 334, 104), [[318, 268, '+ serine', 'end'], [318, 282, 'cystathionine β-synthase', 'end', 't-s t-mute']]);
  arr('cgl', 'M246 350H172' + head(172, 350, 180), [[210, 376, '→ α-ketobutyrate + NH₄⁺', 'middle', 't-s t-mute']]);
  s('path', { d: 'M368 104C310 18 214 22 164 50', class: 'me-back' }, v);
  s('path', { d: head(164, 50, 152), class: 'me-back' }, v);
  s('text', { x: 262, y: 18, 'text-anchor': 'middle', class: 't-s t-mute' }, v, 'THF가 다시 비어 돌아감');
  const node = {};
  Object.entries(POS).forEach(([k, [x, y]]) => {
    const g = s('g', { class: 'me-n ' + k }, v);
    const w = Math.max(70, MOL[k][0].length * 6.6 + 18);
    s('rect', { x: x - w / 2, y: y - 14, width: w, height: 28, rx: 14 }, g);
    s('text', { x, y: y + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, g, MOL[k][0]);
    const b = s('text', { x: x + w / 2 + 4, y: y + 4, class: 't-s t-b me-cnt' }, g, '');
    const dot = s('circle', { cx: x - w / 2 + 2, cy: y - 12, r: 5.5, class: 'me-dot' }, g);
    node[k] = { g, b, dot, w };
  });
  const fly = s('g', {}, v);

  const tl = tally(ui.root, [['me', '메틸화'], ['atp', 'ATP'], ['nadph', 'NADPH'], ['thf', 'THF 다시 씀'], ['hcy', 'homocysteine'], ['cys', 'cysteine']]);
  ui.say.after(tl.el);
  const grp = h('div', { class: 'me-btns' }, ui.ctl);
  Object.entries(RX).forEach(([k, r]) => button(grp, r.enz, () => fire(k, true), 'btn ghost sm me-b'));
  button(ui.ctl, 'N⁵-methyl-THF로 바로 메틸화', () => say('N⁵-methyl-THF는 methyl을 넘기는 힘이 약해 대부분의 메틸화를 하지 못해요. methyl을 homocysteine에 줘 methionine을 만들고, ATP로 S-adenosylmethionine을 만들어야 해요.', true), 'btn ghost sm');
  button(ui.ctl, '한 바퀴 자동으로', () => { st.auto = TURN.slice(); st.autoT = 0; kick(); }, 'btn sm');
  button(ui.ctl, 'serine 3개 더', () => { st.n.ser += 3; st.c.ser += 3; say('serine을 3개 더 넣었어요.', true); draw(); }, 'btn ghost sm');
  button(ui.ctl, '처음으로', () => { init(); mv.clear(); fly.textContent = ''; say('처음 모습으로 되돌렸어요. serine 3, THF 1, homocysteine 1이 있어요.', true); draw(); }, 'btn ghost sm');

  const can = (r) => r.in.every((k) => st.n[k] >= r.in.filter((x) => x === k).length);
  function fire(k, user) {
    const r = RX[k];
    if (!can(r)) {
      const miss = r.in.filter((q) => st.n[q] < 1).map((q) => MOL[q][1]);
      if (user) {
        let m = `${r.enz}: 모자라는 것이 있어요(${miss.join(', ')}).`;
        if (k === 'ms' && st.n.hcy < 1) m += ' homocysteine이 있어야 methyl을 받아요. S-adenosylmethionine이 methyl을 주고 나면 homocysteine이 돌아와요.';
        if (k === 'shmt' && st.n.thf < 1) m += ' THF가 one-carbon을 들고 있어요. methyl을 homocysteine에 줘야 THF가 비어요.';
        say(m, true);
      }
      return false;
    }
    r.in.forEach((q) => { st.n[q] -= 1; }); r.out.forEach((q) => { st.n[q] += 1; });
    if (r.atp) st.atp += 1; if (r.nadph) st.nadph += 1; if (k === 'ms') st.thfUse += 1;
    // 파란 점(serine의 탄소)을 옮기기
    if (r.carry) {
      const [a, b] = r.carry;
      if (st.c[a] > 0) { st.c[a] -= 1; const t = token(fly, '', 'me-c', ...CPOS[a], 5.5); mv.add(t, CPOS[a], CPOS[b], 0.7, { done: () => { st.c[b] += 1; draw(); } }); }
    }
    if (k === 'mt') {
      st.loops += 1;
      if (user) say(`${r.say} 한 바퀴: serine의 탄소 하나가 THF → methionine → S-adenosylmethionine을 거쳐 acceptor에 붙었어요. ATP ${st.atp}개, NADPH ${st.nadph}개를 썼어요.`, true);
    } else if (user || !st.auto.length) say(r.say, true);
    draw(); kick();
    return true;
  }
  function draw() {
    Object.entries(node).forEach(([k, o]) => {
      txt(o.b, st.n[k] ? `× ${st.n[k]}` : '');
      o.g.classList.toggle('zero', !st.n[k]);
      o.dot.style.display = st.c[k] > 0 ? '' : 'none';
    });
    txt(dyn.shmt, `+ serine (${st.n.ser}) → glycine (${st.n.gly})`);
    Object.entries(arrows).forEach(([k, g]) => g.classList.toggle('ok', can(RX[k])));
    tl.set('me', st.n.me, 'acceptor−CH₃'); tl.set('atp', st.atp, 'phosphate 셋 모두'); tl.set('nadph', st.nadph);
    tl.set('thf', st.thfUse, 'THF는 운반체'); tl.set('hcy', st.n.hcy, st.n.hcy ? 'methyl을 받을 수 있음' : ''); tl.set('cys', st.n.cys);
    txt(ui.meta, `serine ${st.n.ser} · THF ${st.n.thf} · methyl-THF ${st.n.mth} · methionine ${st.n.met} · SAM ${st.n.sam} · homocysteine ${st.n.hcy} · cysteine ${st.n.cys}`);
  }
  lp = loop(root, (dt) => {
    const b = mv.tick(dt);
    if (st.auto.length) {
      st.autoT -= dt;
      if (st.autoT <= 0) { const k = st.auto.shift(); if (!fire(k, false)) st.auto = []; st.autoT = REDUCED ? 0.05 : 1; if (!st.auto.length) say(`한 바퀴 끝: serine → THF(methylene → methyl) → homocysteine → methionine → S-adenosylmethionine → acceptor−CH₃ → S-adenosylhomocysteine → homocysteine. ATP ${st.atp}개, NADPH ${st.nadph}개, THF는 다시 비었어요.`, true); }
      return true;
    }
    return b;
  });
  draw();
  say('serine → glycine 화살표(serine hydroxymethyltransferase)부터 눌러 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st };
}

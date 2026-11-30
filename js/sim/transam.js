/* 24.2b transamination(PLP ping-pong)과 asparagine(acyl-adenylate)
   - transaminase: PLP + 아미노산 → PMP + α-keto acid (첫 반쪽), PMP + α-keto acid → PLP + 아미노산 (둘째 반쪽). 순서가 바뀌면 막는다
   - 양쪽으로 가는 반응(⇌), 아미노기만 옮기고 질소 수는 그대로
   - 새 아미노기 넣기: 곁사슬 −COO⁻를 ATP로 먼저 활성화(asparagine: acyl-adenylate, glutamine: acyl-phosphate)하고 NH₃가 그 자리에 */
import { s, h, set, txt, loop, card, pane, button, seg, sayer, tally, movers, token, parts, REDUCED } from './kit.js';

const PAIR = { glu: 'akg', asp: 'oaa', ala: 'pyr' };
const NAME = { glu: 'glutamate', asp: 'aspartate', ala: 'alanine', akg: 'α-ketoglutarate', oaa: 'oxaloacetate', pyr: 'pyruvate' };
const IS_AA = (k) => k in PAIR;
const KETO = Object.fromEntries(Object.entries(PAIR).map(([a, k]) => [k, a]));
const NOTES = [
  '반응식은 슬라이드 9 p.6 그대로예요: oxaloacetate + glutamate ⇌ aspartate + α-ketoglutarate, pyruvate + glutamate ⇌ alanine + α-ketoglutarate. 효소는 pyridoxal phosphate(PLP)-dependent transaminase예요.',
  'PLP는 효소의 lysine과 Schiff base(internal aldimine)로 붙어 있어요. 아미노산이 오면 아미노기를 받아 pyridoxamine phosphate(PMP)가 되고, α-keto acid가 오면 그 아미노기를 넘기고 다시 PLP가 돼요. 두 기질이 차례로 오는 이 방식을 ping-pong이라고 해요(교과서).',
  'transamination은 평형상수가 1에 가까워 양쪽으로 가요. 아미노기를 옮기기만 하므로 질소가 새로 들어오지는 않아요. 새 질소는 glutamate dehydrogenase나 glutamine synthetase로 들어와요(24.1b).',
  'asparagine: aspartate + NH₄⁺ + ATP → asparagine + AMP + PPi + H⁺ (슬라이드). 곁사슬 carboxyl에 AMP가 붙은 acyl-adenylate를 거쳐요. glutamine synthetase는 phosphate가 붙은 acyl-phosphate를 거쳐요(ATP → ADP + Pi). 포유류의 asparagine synthetase는 NH₄⁺ 대신 glutamine의 amide N을 써요(교과서).',
];

export function mount(root) {
  const ui = card(root, {
    title: 'transamination: PLP가 아미노기를 받았다가 넘겨요',
    lead: '아미노산이나 α-keto acid를 눌러 효소에 넣어 보세요. PLP가 아미노기를 들고 있는지에 따라 받을 수 있는 것이 달라요. 오른쪽은 새 아미노기를 넣는 반응이에요. ATP와 NH₄⁺의 순서를 바꿔 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  const init = () => Object.assign(st, { n: { glu: 3, asp: 0, ala: 0, akg: 0, oaa: 2, pyr: 2 }, pmp: false, held: null, moved: 0, busy: false, side: 'asn', act: 'none', made: { asn: 0, gln: 0 }, atp: { asn: 0, gln: 0 } });
  init();

  /* 왼쪽: transaminase */
  const A = pane(ui.stage, 'transaminase (PLP)', '0 0 440 300', 'transaminase와 PLP');
  const v = A.svg;
  s('path', { d: 'M70 286C40 220 60 150 120 136H180C186 112 206 102 220 102C234 102 254 112 260 136H320C380 150 400 220 370 286Z', class: 'ta-enz', 'data-part': 'enz' }, v);
  s('text', { x: 220, y: 276, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'transaminase');
  // PLP 고리
  const plp = s('g', { 'data-part': 'plp' }, v);
  const hex = []; for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i + Math.PI / 6; hex.push([220 + 22 * Math.cos(a), 206 + 22 * Math.sin(a)]); }
  s('path', { d: 'M' + hex.map((p) => p.map((x) => x.toFixed(1)).join(' ')).join('L') + 'Z', class: 'ta-ring pk' }, plp);
  s('text', { x: 220, y: 210, 'text-anchor': 'middle', class: 't-s t-b' }, plp, 'N');
  s('path', { d: 'M220 184V166', class: 's-ink' }, plp);
  const c4 = s('text', { x: 228, y: 162, class: 't-s t-b ta-c4' }, plp, '');
  const lys = s('text', { x: 228, y: 176, class: 't-s t-mute' }, v, '');
  const plpT = s('text', { x: 256, y: 232, class: 't-s t-b t-pen' }, v, '');
  const nHome = [206, 146];
  const nTok = token(v, 'NH₂', 'ta-n', ...nHome, 11);
  // 들어오는 기질 자리
  s('text', { x: 220, y: 58, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '기질이 들어오는 곳');
  s('rect', { x: 150, y: 70, width: 140, height: 28, rx: 14, class: 'ta-slot' }, v);
  const sub = s('g', { class: 'ta-sub' }, v);
  const subR = s('rect', { x: 150, y: 70, width: 140, height: 28, rx: 14 }, sub);
  const subT = s('text', { x: 220, y: 89, 'text-anchor': 'middle', class: 't-s t-b' }, sub, '');
  sub.style.display = 'none';
  const fly = s('g', {}, v);

  /* 오른쪽: 새 아미노기 넣기 */
  const B = pane(ui.stage, '새 아미노기 넣기: ATP로 자리 먼저', '0 0 440 300', '곁사슬 carboxyl의 활성화와 NH₃ 치환');
  const bv = B.svg;
  const bT = s('text', { x: 220, y: 34, 'text-anchor': 'middle', class: 't-m t-b' }, bv, '');
  // R–C(=O)–X
  s('text', { x: 120, y: 156, 'text-anchor': 'end', class: 't-l t-b' }, bv, 'R');
  s('path', { d: 'M126 150H170', class: 's-ink' }, bv);
  s('text', { x: 182, y: 156, 'text-anchor': 'middle', class: 't-l t-b' }, bv, 'C');
  s('path', { d: 'M178 136V104M186 136V104', class: 's-ink' }, bv);
  s('text', { x: 182, y: 96, 'text-anchor': 'middle', class: 't-l t-b' }, bv, 'O');
  s('path', { d: 'M194 150H232', class: 's-ink' }, bv);
  const xg = s('g', { class: 'ta-x', 'data-part': 'x' }, bv);
  const xR = s('rect', { x: 236, y: 132, width: 120, height: 34, rx: 17, class: 'pk' }, xg);
  const xT = s('text', { x: 296, y: 155, 'text-anchor': 'middle', class: 't-m t-b' }, xg, '');
  const xNote = s('text', { x: 296, y: 188, 'text-anchor': 'middle', class: 't-s t-mute' }, bv, '');
  const rName = s('text', { x: 112, y: 182, 'text-anchor': 'middle', class: 't-s t-mute' }, bv, '');
  const outT = s('text', { x: 220, y: 236, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, bv, '');
  const eqT = s('text', { x: 220, y: 268, 'text-anchor': 'middle', class: 't-s t-b' }, bv, '');
  const bfly = s('g', {}, bv);

  /* 기질 버튼 */
  const tray = h('div', { class: 'ta-tray' });
  ui.stage.after(tray);
  const tb = {};
  [['glu', 'akg'], ['asp', 'oaa'], ['ala', 'pyr']].forEach((pair) => {
    const col = h('div', { class: 'ta-col' }, tray);
    pair.forEach((k) => { const b = button(col, '', () => feed(k), 'ta-b ' + (IS_AA(k) ? 'aa' : 'ka')); tb[k] = b; });
  });

  const tl = tally(ui.root, [['moved', '옮긴 아미노기'], ['n', '아미노산 수'], ['nitro', '질소 수'], ['atp', '쓴 ATP'], ['asn', 'asparagine'], ['gln', 'glutamine']]);
  ui.say.after(tl.el);

  const sideSeg = seg(ui.ctl, [['asn', 'asparagine synthetase'], ['gln', 'glutamine synthetase']], st.side, (x) => { st.side = x; st.act = 'none'; say(x === 'asn' ? 'aspartate의 곁사슬 carboxyl에 아미노기를 넣어 asparagine을 만들어요.' : 'glutamate의 곁사슬 carboxyl에 아미노기를 넣어 glutamine을 만들어요.', true); draw(); }, '오른쪽 효소');
  button(ui.ctl, 'ATP 넣기', () => addATP(), 'btn sm');
  button(ui.ctl, 'NH₄⁺ 넣기', () => addNH4(), 'btn sm');
  button(ui.ctl, '처음으로', () => { init(); sideSeg.set('asn'); mv.clear(); fly.textContent = ''; bfly.textContent = ''; set(nTok, { transform: `translate(${nHome[0]} ${nHome[1]})` }); say('처음 모습으로 되돌렸어요. 효소는 PLP 상태예요.', true); draw(); }, 'btn ghost sm');

  const pk = parts([v, bv], ui.info, {
    enz: ['transaminase', '아미노산의 아미노기를 α-keto acid로 옮기는 효소예요. 대부분의 아미노산 합성에 필요해요.'],
    plp: () => st.pmp ? ['pyridoxamine phosphate (PMP)', 'PLP가 아미노산에서 아미노기를 받은 모양이에요. 이제 α-keto acid가 와야 해요.'] : ['pyridoxal phosphate (PLP)', 'vitamin B6에서 온 coenzyme이에요. 효소의 lysine과 Schiff base로 붙어 있다가 아미노산이 오면 아미노기를 받아요.'],
    x: () => [{ none: '−O⁻ (carboxylate)', amp: '−O−AMP (acyl-adenylate)', p: '−O−PO₃²⁻ (acyl-phosphate)', nh2: '−NH₂ (amide)' }[st.act === 'none' ? 'none' : st.act === 'act' ? (st.side === 'asn' ? 'amp' : 'p') : 'nh2'], st.act === 'none' ? 'O⁻는 잘 떨어지지 않는 자리라 NH₃가 바로 바꿔 들어오지 못해요.' : st.act === 'act' ? 'AMP나 phosphate는 잘 떨어지는 자리예요. 이제 NH₃가 들어와 바꿔치기할 수 있어요.' : '곁사슬이 amide가 됐어요.'],
  });

  function feed(k) {
    if (st.busy) return;
    if (st.n[k] <= 0) { say(`${NAME[k]}: 남은 것이 없어요. 반응으로 만들거나 ‘처음으로’를 눌러 주세요.`, true); return; }
    const aa = IS_AA(k);
    if (aa && st.pmp) { say(`효소가 PMP 상태예요. PMP는 이미 아미노기를 들고 있어 ${NAME[k]}의 아미노기를 더 받을 수 없어요. α-keto acid가 와서 받아 가야 해요.`, true); shake(); return; }
    if (!aa && !st.pmp) { say(`효소가 PLP 상태예요. PLP에는 ${NAME[k]}에 줄 아미노기가 없어요. 아미노산이 먼저 와서 아미노기를 줘야 해요(ping-pong).`, true); shake(); return; }
    st.busy = true; st.n[k] -= 1;
    const prod = aa ? PAIR[k] : KETO[k];
    sub.style.display = ''; txt(subT, NAME[k]); sub.classList.toggle('aa', aa); sub.classList.toggle('ka', !aa);
    mv.add(sub, aa ? [-150, -60] : [150, -60], [0, 0], 0.35, { keep: true, done: () => {
      // 아미노기가 옮겨 간다
      if (aa) { mv.add(nTok, [220, 84], nHome, 0.4, { keep: true, done: () => half(k, prod, aa) }); set(nTok, { transform: 'translate(220 84)' }); nTok.style.display = ''; }
      else mv.add(nTok, nHome, [220, 84], 0.4, { keep: true, done: () => { nTok.style.display = 'none'; half(k, prod, aa); } });
    } });
    draw(); kick();
  }
  function half(k, prod, aa) {
    st.pmp = aa; st.n[prod] += 1; if (!aa) st.moved += 1;
    txt(subT, NAME[prod]); sub.classList.toggle('aa', !aa); sub.classList.toggle('ka', aa);
    mv.add(sub, [0, 0], aa ? [150, -60] : [-150, -60], 0.35, { keep: true, delay: 0.15, done: () => { sub.style.display = 'none'; set(sub, { transform: '' }); st.busy = false; draw(); } });
    if (aa) say(`첫 번째 반쪽: ${NAME[k]}의 아미노기가 PLP로 옮겨 가 PMP가 됐어요(${NAME[k]} → ${NAME[prod]}). 이제 α-keto acid가 와야 해요.`, true);
    else {
      const pairEq = `${NAME[k]} + ${NAME[st.lastAA || 'glu']} ⇌ ${NAME[prod]} + ${NAME[PAIR[st.lastAA || 'glu']]}`;
      say(`두 번째 반쪽: PMP의 아미노기가 ${NAME[k]}에 붙었어요(${NAME[k]} → ${NAME[prod]}). 효소는 다시 PLP예요. 합치면 ${pairEq}. ATP는 쓰지 않았어요.`, true);
    }
    if (aa) st.lastAA = k;
    draw(); kick();
  }
  function shake() { const e = A.svg.querySelector('.ta-ring'); e.classList.remove('bad'); void e.getBoundingClientRect(); e.classList.add('bad'); }

  function addATP() {
    const asn = st.side === 'asn';
    if (st.act === 'act') { say('이미 ATP로 활성화했어요. 이제 NH₄⁺를 넣어 보세요.', true); return; }
    if (st.act === 'done') st.act = 'none';
    st.act = 'act'; st.atp[st.side] += 1;
    const t = token(bfly, asn ? 'AMP + PPi' : 'ADP', 'ta-by', 296, 150, 0);
    t.querySelector('circle').remove();
    mv.add(t, [296, 196], [296, 220], 0.7, { fade: true });
    say(asn ? 'ATP의 AMP가 곁사슬 carboxyl에 붙었어요(β-aspartyl-AMP, acyl-adenylate). PPi가 떨어져 나가요. 이제 잘 떨어지는 AMP 자리에 NH₃가 들어올 수 있어요.' : 'ATP의 phosphate가 곁사슬 carboxyl에 붙었어요(γ-glutamyl phosphate, acyl-phosphate). ADP가 나가요. 이제 잘 떨어지는 phosphate 자리에 NH₃가 들어올 수 있어요.', true);
    draw(); kick();
  }
  function addNH4() {
    const asn = st.side === 'asn';
    if (st.act === 'none' || st.act === 'done') { say('곁사슬 −COO⁻의 O⁻는 잘 떨어지지 않아 NH₃가 바로 바꿔 들어오지 못해요. ATP로 먼저 자리를 잡아 주세요.', true); const e = bv.querySelector('.ta-x rect'); e.classList.remove('bad'); void e.getBoundingClientRect(); e.classList.add('bad'); return; }
    st.act = 'done'; st.made[st.side] += 1;
    const t = token(bfly, asn ? 'AMP' : 'Pi', 'ta-by', 296, 150, 0);
    t.querySelector('circle').remove();
    mv.add(t, [296, 196], [296, 220], 0.7, { fade: true });
    say(asn ? 'NH₃가 AMP 자리에 들어가 asparagine이 됐어요. aspartate + NH₄⁺ + ATP → asparagine + AMP + PPi + H⁺.' : 'NH₃가 phosphate 자리에 들어가 glutamine이 됐어요. glutamate + NH₄⁺ + ATP → glutamine + ADP + Pi + H⁺.', true);
    draw(); kick();
  }

  function draw() {
    txt(c4, st.pmp ? 'CH₂−NH₃⁺' : 'CH=N−Lys');
    txt(lys, st.pmp ? '' : '효소의 lysine과 Schiff base');
    txt(plpT, st.pmp ? 'PMP (아미노기를 든 상태)' : 'PLP (빈 상태)');
    nTok.style.display = st.pmp || mv.size ? nTok.style.display : 'none';
    if (st.pmp && !mv.size) { nTok.style.display = ''; set(nTok, { transform: `translate(${nHome[0]} ${nHome[1]})` }); }
    Object.entries(tb).forEach(([k, b]) => { b.textContent = `${NAME[k]} ${st.n[k]}`; b.classList.toggle('zero', st.n[k] === 0); });
    const asn = st.side === 'asn';
    txt(bT, asn ? 'aspartate → asparagine' : 'glutamate → glutamine');
    txt(rName, asn ? 'aspartate의 곁사슬' : 'glutamate의 곁사슬');
    const x = st.act === 'none' ? 'O⁻' : st.act === 'act' ? (asn ? 'O−AMP' : 'O−PO₃²⁻') : 'NH₂';
    txt(xT, x); xg.classList.toggle('act', st.act === 'act'); xg.classList.toggle('done', st.act === 'done');
    txt(xNote, st.act === 'none' ? '잘 떨어지지 않음' : st.act === 'act' ? (asn ? 'acyl-adenylate: 잘 떨어지는 자리' : 'acyl-phosphate: 잘 떨어지는 자리') : (asn ? 'asparagine' : 'glutamine'));
    txt(outT, st.act === 'done' ? (asn ? '산물: asparagine + AMP + PPi' : '산물: glutamine + ADP + Pi') : '');
    txt(eqT, asn ? 'ATP → AMP + PPi (고에너지 결합 2개분)' : 'ATP → ADP + Pi (고에너지 결합 1개분)');
    const aaN = st.n.glu + st.n.asp + st.n.ala;
    tl.set('moved', st.moved); tl.set('n', aaN, 'glutamate, aspartate, alanine');
    tl.set('nitro', aaN + (st.pmp ? 1 : 0), st.pmp ? '하나는 PMP에' : '처음과 같음');
    tl.set('atp', 0, 'transamination은 0');
    tl.set('asn', st.made.asn, `ATP ${st.atp.asn}`); tl.set('gln', st.made.gln, `ATP ${st.atp.gln}`);
    txt(ui.meta, `효소: ${st.pmp ? 'PMP' : 'PLP'} · 옮긴 아미노기 ${st.moved} · 질소 ${aaN + (st.pmp ? 1 : 0)}개 그대로`);
    pk.refresh();
  }
  lp = loop(root, (dt) => mv.tick(dt));
  draw();
  say('glutamate를 눌러 효소에 넣어 보세요. 그다음 oxaloacetate나 pyruvate를 넣어요.', true);
  return { destroy() { lp.stop(); }, _st: st };
}

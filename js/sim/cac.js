/* 17.2 citric acid cycle 여덟 단계: 한 단계씩 돌리며 효소, 반응 종류, 탄소 수, 나오는 것을 따라가기
   기본: 다음 단계 버튼(더 해 보기의 ‘산물 맞혀 보기’를 켜면 나오는 것을 골라야 넘어감)
   'sum'(17.0): 한 바퀴를 한 번에 돌려 수확(CO₂ 2, NADH 3, FADH₂ 1, GTP 1)을 보고, O₂를 끄면 NAD⁺와 FAD가 바닥나 멈추는 것
   파란 점은 이번 바퀴에 들어온 acetyl의 탄소. 이 바퀴의 CO₂ 둘은 원래 oxaloacetate의 탄소(교과서 그림 17.15) */
import { s, txt, card, pane, button, toggle, seg, group, sayer, tally, movers, loop, REDUCED } from './kit.js';

const CX = 320, CY = 196, R = 118;
const NODES = [
  ['oxaloacetate', 4, 315], ['citrate', 6, 0], ['isocitrate', 6, 45], ['α-ketoglutarate', 5, 90],
  ['succinyl CoA', 4, 135], ['succinate', 4, 180], ['fumarate', 4, 225], ['L-malate', 4, 270],
];
/* 단계 i: NODES[i] → NODES[i + 1]. need: 쓰는 운반체(sum의 O₂ 실험) */
const STEPS = [
  { enz: ['citrate synthase'], type: 'condensation', out: [], need: '', ans: 'none',
    eq: 'oxaloacetate(C4) + acetyl CoA(C2) + H₂O → citrate(C6) + CoA', note: 'acetyl CoA의 탄소 둘이 회로로 들어와요.' },
  { enz: ['aconitase', '(cis-aconitase)'], type: 'isomerization', out: [], need: '', ans: 'none',
    eq: 'citrate → cis-aconitate → isocitrate(C6)', note: 'OH가 붙은 탄소에 H가 없어서, 물을 뺐다가 다시 넣어 OH를 옆 탄소로 옮겨요.' },
  { enz: ['isocitrate', 'dehydrogenase'], type: 'oxidative decarboxylation', out: ['CO₂', 'NADH'], need: 'nad', ans: 'co2nadh',
    eq: 'isocitrate + NAD⁺ → α-ketoglutarate(C5) + CO₂ + NADH', note: '첫 CO₂와 첫 NADH예요(중간체 oxalosuccinate).' },
  { enz: ['α-ketoglutarate', 'dehydrogenase complex'], type: 'oxidative decarboxylation', out: ['CO₂', 'NADH'], need: 'nad', ans: 'co2nadh',
    eq: 'α-ketoglutarate + NAD⁺ + CoA → succinyl CoA(C4) + CO₂ + NADH', note: 'pyruvate dehydrogenase complex와 같은 형식의 두 번째 oxidative decarboxylation이에요.' },
  { enz: ['succinyl CoA', 'synthetase'], type: 'substrate-level phosphorylation', out: ['GTP'], need: '', ans: 'gtp',
    eq: 'succinyl CoA + Pi + GDP → succinate + GTP + CoA', note: 'thioester(ΔG°′ −33.5 kJ/mol)의 에너지로 GTP(또는 ATP)를 바로 만들어요.' },
  { enz: ['succinate', 'dehydrogenase'], type: 'oxidation (FAD)', out: ['FADH₂'], need: 'fad', ans: 'fadh',
    eq: 'succinate + FAD → fumarate + FADH₂', note: 'NAD⁺를 환원하기엔 자유에너지가 부족해서 FAD를 써요. Complex II의 일부예요.' },
  { enz: ['fumarase'], type: 'hydration', out: ['H₂O 들어감'], need: '', ans: 'none',
    eq: 'fumarate + H₂O → L-malate', note: 'H⁺와 OH⁻가 trans로 붙어 L-malate만 생겨요.' },
  { enz: ['malate', 'dehydrogenase'], type: 'oxidation (NAD⁺)', out: ['NADH'], need: 'nad', ans: 'nadh',
    eq: 'L-malate + NAD⁺ → oxaloacetate + NADH', note: 'CO₂ 없이 NADH가 나오고 oxaloacetate가 다시 생겨요.' },
];
/* 단계 뒤 탄소: [회색(oxaloacetate에서 온 것), 파랑(이번 acetyl)] */
const DOTS = [[4, 2], [4, 2], [4, 2], [3, 2], [2, 2], [2, 2], [2, 2], [2, 2], [2, 2]];
const CHOICES = [['none', '없음'], ['co2nadh', 'CO₂ + NADH'], ['nadh', 'NADH'], ['fadh', 'FADH₂'], ['gtp', 'GTP']];
const ANS = Object.fromEntries(CHOICES);
const NAD_MAX = 6, FAD_MAX = 2;

const NOTES = [
  '단계마다 효소, 반응 종류, 나오는 것은 수업 표(17.2)와 같아요. 2단계 효소는 슬라이드 표기로 cis-aconitase예요.',
  '탄소 수: C4 + C2 → C6 → C6 → C5 → C4 → C4 → C4 → C4 → C4. CO₂는 3, 4단계, NADH는 3, 4, 8단계, FADH₂는 6단계, GTP는 5단계예요. 물은 1, 7단계에서 들어가요.',
  '파란 점은 이번 바퀴에 들어온 acetyl의 탄소예요. 이 바퀴에 나가는 CO₂ 둘은 원래 oxaloacetate의 탄소예요(교과서 그림 17.15의 색). succinate가 대칭이라 다음 바퀴부터는 표지가 두 쪽으로 섞여요. 그래서 바퀴가 바뀌면 새 acetyl만 파랗게 칠해요.',
  '교과서 보충: 첫 바퀴 acetyl의 carbonyl 탄소는 둘째 바퀴에, methyl 탄소는 셋째 바퀴부터 바퀴마다 절반씩 CO₂로 나가요.',
];
const NOTES_SUM = [
  '한 바퀴 숫자는 수업 카드와 같아요: CO₂ 2, NADH 3, FADH₂ 1, GTP 1, 전자 8개(H 4쌍). 회로가 바로 만드는 ATP는 GTP 1개뿐이에요.',
  'ATP 어림은 NADH 1개 ≈ 2.5 ATP(17.0), FADH₂ 1개 ≈ 1.5 ATP(18.6)로 쳤어요. 한 바퀴에 2.5 × 3 + 1.5 + 1 = 10이에요.',
  'aerobic인 이유는 두 가지로 설명해요. 수업은 탄소를 CO₂로 산화하려면 O₂가 필요하다고 설명해요. 교과서는 O₂를 직접 쓰지 않아도 NAD⁺와 FAD 재생이 전자전달계에 달려 있다고 설명해요(최종 전자수용체 O₂). 답안에는 둘 다 쓰세요. ‘O₂ 없음’은 교과서 쪽 설명을 따라요.',
  'NAD⁺와 FAD 칸 수(6개, 2개)는 두 바퀴 분량으로 정한 그림용 숫자예요.',
];

/* 시계 방향 각(위가 0°) → 좌표 */
const at = (r, deg) => { const a = (deg * Math.PI) / 180; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; };
const F = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);

export function mount(root, variant) {
  const SUM = variant === 'sum';
  const ui = card(root, SUM ? {
    title: 'citric acid cycle 한 바퀴의 수확',
    lead: '한 바퀴를 돌려 acetyl CoA 하나에서 무엇이 나오는지 보고, O₂를 없앤 뒤 몇 바퀴 만에 멈추는지 보세요.',
    notes: NOTES_SUM,
  } : {
    title: 'citric acid cycle 여덟 단계',
    lead: '‘다음 단계’를 눌러 한 바퀴를 돌리며, 단계마다 효소와 나오는 것, 탄소 수를 확인해 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { stage: 0, lastDone: null, k: 0, turn: 1, co2: 0, nadh: 0, fadh: 0, gtp: 0, atp: 0, quiz: false, wrong: 0, o2: true, nad: NAD_MAX, fad: FAD_MAX, stall: '', busy: false };
  const A = pane(ui.stage, SUM ? '회로와 NAD⁺, FAD 칸' : '회로 지도와 지금 단계 (파란 점: 이번 바퀴 acetyl의 탄소)', '0 0 640 392', 'citric acid cycle', { center: true });
  const v = A.svg;
  s('circle', { cx: CX, cy: CY, r: R, class: 'cc-ring' }, v);

  /* 단계 화살 8개, 번호, 나오는 것 */
  const arcs = [], outs = [];
  STEPS.forEach((stp, i) => {
    const a0 = NODES[i][2], a1 = i === 7 ? 315 : NODES[i + 1][2] + (i === 0 ? 360 : 0);
    const p0 = at(R, a0 + 7), p1 = at(R, a1 - 7);
    const g = s('g', { class: 'cc-arc' }, v);
    s('path', { d: `M${F(p0)}A${R} ${R} 0 0 1 ${F(p1)}`, class: 'cc-line' }, g);
    const th = ((a1 - 7) * Math.PI) / 180, dx = Math.cos(th), dy = Math.sin(th), nx = -Math.sin(th), ny = Math.cos(th);
    const b = [p1[0] - 9 * dx, p1[1] - 9 * dy];
    s('path', { d: `M${F(p1)}L${(b[0] + 5 * nx).toFixed(1)} ${(b[1] + 5 * ny).toFixed(1)}L${(b[0] - 5 * nx).toFixed(1)} ${(b[1] - 5 * ny).toFixed(1)}Z`, class: 'cc-head' }, g);
    const m = at(R - 17, (a0 + a1) / 2);
    s('text', { x: m[0].toFixed(1), y: (m[1] + 4).toFixed(1), 'text-anchor': 'middle', class: 't-s t-b cc-n' }, g, String(i + 1));
    arcs.push(g);
    const label = stp.out.join(', ');
    if (label) {
      const mid = (a0 + a1) / 2, o = at(188, mid);
      const anchor = mid > 20 && mid < 160 ? 'start' : mid > 200 && mid < 340 ? 'end' : 'middle';
      const t = s('text', { x: o[0].toFixed(1), y: (o[1] + 4).toFixed(1), 'text-anchor': anchor, class: 't-s t-b cc-out' + (i === 6 ? ' t-mute' : ' t-pen') }, v, label);
      outs[i] = t;
    }
  });
  /* 중간물질 이름 */
  const nodes = NODES.map(([name, c, deg]) => {
    const p = at(R, deg), q = at(146, deg);
    const g = s('g', { class: 'cc-node' }, v);
    s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 6 }, g);
    const anchor = deg > 20 && deg < 160 ? 'start' : deg > 200 && deg < 340 ? 'end' : 'middle';
    const y0 = deg === 0 ? q[1] - 8 : deg === 180 ? q[1] + 4 : q[1] - 2;
    s('text', { x: q[0].toFixed(1), y: y0.toFixed(1), 'text-anchor': anchor, class: 't-m t-b' }, g, name);
    s('text', { x: q[0].toFixed(1), y: (y0 + 15).toFixed(1), 'text-anchor': anchor, class: 't-s t-mute' }, g, `C${c}`);
    return g;
  });
  /* acetyl CoA가 들어오는 화살 */
  const inA = at(178, 337.5), inB = at(R + 8, 337.5);
  const entry = s('g', { class: 'cc-in' }, v);
  s('path', { d: `M${F(inA)}L${F(inB)}`, class: 'cc-line' }, entry);
  {
    const ux = (inB[0] - inA[0]) / Math.hypot(inB[0] - inA[0], inB[1] - inA[1]), uy = (inB[1] - inA[1]) / Math.hypot(inB[0] - inA[0], inB[1] - inA[1]);
    const b = [inB[0] - 9 * ux, inB[1] - 9 * uy];
    s('path', { d: `M${F(inB)}L${(b[0] - 5 * uy).toFixed(1)} ${(b[1] + 5 * ux).toFixed(1)}L${(b[0] + 5 * uy).toFixed(1)} ${(b[1] - 5 * ux).toFixed(1)}Z`, class: 'cc-head' }, entry);
  }
  s('text', { x: (inA[0] - 6).toFixed(1), y: (inA[1] + 2).toFixed(1), 'text-anchor': 'end', class: 't-m t-b t-pen' }, entry, 'acetyl CoA');
  s('text', { x: (inA[0] - 6).toFixed(1), y: (inA[1] + 17).toFixed(1), 'text-anchor': 'end', class: 't-s t-mute' }, entry, 'C2');

  /* 가운데: 지금 단계(기본) 또는 NAD⁺, FAD 칸(sum) */
  const mid = s('g', { class: 'cc-mid' }, v);
  const L1 = s('text', { x: CX, y: 138, 'text-anchor': 'middle', class: 't-s t-mute' }, mid, '');
  const L2 = s('text', { x: CX, y: 160, 'text-anchor': 'middle', class: 't-m t-b' }, mid, '');
  const L3 = s('text', { x: CX, y: 177, 'text-anchor': 'middle', class: 't-m t-b' }, mid, '');
  const L4 = s('text', { x: CX, y: 198, 'text-anchor': 'middle', class: 't-s t-mute' }, mid, '');
  const dotsG = s('g', {}, mid);
  const L5 = s('text', { x: CX, y: 264, 'text-anchor': 'middle', class: 't-s t-mute' }, mid, '');

  const tl = tally(ui.root, SUM
    ? [['co2', 'CO₂'], ['nadh', 'NADH'], ['fadh', 'FADH₂'], ['atp', 'ATP (어림)']]
    : [['co2', 'CO₂'], ['nadh', 'NADH'], ['fadh', 'FADH₂'], ['gtp', 'GTP']]);
  ui.say.after(tl.el);

  /* 날아가는 CO₂ */
  const mv = movers();
  const lp = loop(v, (dt) => mv.tick(dt));

  /* 조작 */
  let nextB = null, runB = null, quizG = null, quizT = null, o2S = null;
  if (SUM) {
    runB = button(ui.ctl, '한 바퀴 돌리기', () => runTurn(), 'btn sm');
    o2S = seg(ui.ctl, [['on', 'O₂ 있음'], ['off', 'O₂ 없음']], 'on', (x) => setO2(x === 'on'), 'O₂');
  } else {
    nextB = button(ui.ctl, '다음 단계', () => { if (!st.quiz) step(); }, 'btn sm');
    quizG = group(ui.ctl, '이 단계에서 나오는 것');
    CHOICES.forEach(([k, name]) => button(quizG, name, () => answer(k)));
    quizT = toggle(ui.more, '산물 맞혀 보기', false, (x) => {
      st.quiz = x;
      say(x ? `이제 단계마다 나오는 것을 골라야 넘어가요. ${st.k + 1}단계(${STEPS[st.k].enz.join(' ')})에서 나오는 것은?` : '다시 ‘다음 단계’로 넘어가요.', true);
      draw();
    });
  }
  button(ui.ctl, '처음으로', () => reset(), 'btn ghost sm');

  function reset() {
    mv.clear();
    Object.assign(st, { stage: 0, lastDone: null, k: 0, turn: 1, co2: 0, nadh: 0, fadh: 0, gtp: 0, atp: 0, wrong: 0, nad: NAD_MAX, fad: FAD_MAX, stall: '', busy: false });
    say(SUM ? 'oxaloacetate가 acetyl CoA를 기다려요. ‘한 바퀴 돌리기’를 눌러 보세요.' : 'oxaloacetate(C4)가 acetyl CoA(C2)를 기다려요. ‘다음 단계’를 눌러 1단계부터 시작해 보세요.', true);
    draw();
  }

  function setO2(on) {
    st.o2 = on;
    if (on) {
      const back = (st.nad < NAD_MAX || st.fad < FAD_MAX);
      st.atp += (NAD_MAX - st.nad) * 2.5 + (FAD_MAX - st.fad) * 1.5;
      st.nad = NAD_MAX; st.fad = FAD_MAX; st.stall = '';
      say(back ? 'O₂가 들어와 전자전달계가 쌓인 NADH와 FADH₂를 다시 NAD⁺와 FAD로 돌려놨고, 그 전자로 ATP를 만들었어요. 다시 돌릴 수 있어요.' : 'O₂가 있어 전자전달계가 NADH와 FADH₂를 바로 NAD⁺와 FAD로 되돌려요.', true);
    } else {
      say('O₂를 없앴어요. 이제 NADH와 FADH₂가 전자전달계로 가지 못하고 쌓여요. 한 바퀴씩 돌려 보세요.', true);
    }
    draw();
  }

  /* 한 단계 진행. 막히면 false */
  function step() {
    const i = st.k, stp = STEPS[i];
    if (SUM && stp.need === 'nad' && st.nad <= 0) { st.stall = 'nad'; say(`NAD⁺가 모두 NADH가 돼 ${i + 1}단계(${stp.enz.join(' ')})에서 멈췄어요. 회로는 O₂를 직접 쓰지 않지만, NADH를 NAD⁺로 되돌리는 전자전달계가 O₂를 써요.`, true); draw(); return false; }
    if (SUM && stp.need === 'fad' && st.fad <= 0) { st.stall = 'fad'; say(`FAD가 모두 FADH₂로 남아 ${i + 1}단계(succinate dehydrogenase)에서 멈췄어요. FADH₂도 전자전달계(Complex II → Q)로 전자를 넘겨야 다시 FAD가 돼요.`, true); draw(); return false; }
    if (stp.out.includes('CO₂')) { st.co2 += 1; if (!SUM) fly(i); }
    if (stp.out.includes('NADH')) { st.nadh += 1; if (SUM) { if (st.o2) st.atp += 2.5; else st.nad -= 1; } }
    if (stp.out.includes('FADH₂')) { st.fadh += 1; if (SUM) { if (st.o2) st.atp += 1.5; else st.fad -= 1; } }
    if (stp.out.includes('GTP')) { st.gtp += 1; st.atp += 1; }
    st.k = (i + 1) % 8;
    const done = st.k === 0;
    st.lastDone = i;
    st.stage = done ? 8 : st.k;
    if (done) st.turn += 1;
    if (!SUM) {
      const nx = STEPS[st.k];
      say(`${i + 1}단계 ${stp.enz.join(' ')}: ${stp.eq}. ${stp.note}`
        + (done ? ' 한 바퀴가 끝났어요: CO₂ 2, NADH 3, FADH₂ 1, GTP 1. 파란 acetyl 탄소 둘은 아직 oxaloacetate 안에 있고, 나간 CO₂ 둘은 원래 oxaloacetate의 탄소예요.' : '')
        + (st.quiz ? ` 다음 ${st.k + 1}단계(${nx.enz.join(' ')})에서 나오는 것은?` : ''), true);
    }
    draw();
    return true;
  }

  /* sum: 여덟 단계를 이어서 */
  function runTurn(instant = REDUCED) {
    if (st.busy) return;
    if (st.stall) { say(st.stall === 'nad' ? 'NAD⁺가 없어 더 돌 수 없어요. O₂를 다시 넣어 보세요.' : 'FAD가 없어 더 돌 수 없어요. O₂를 다시 넣어 보세요.', true); return; }
    const before = { atp: st.atp }, startK = st.k;
    const finish = () => {
      st.busy = false;
      if (st.stall) { draw(); return; }
      const atp = st.atp - before.atp;
      say(startK !== 0 && st.o2
        ? `멈췄던 ${startK + 1}단계부터 바퀴를 마저 돌았어요. 이제 바퀴마다 CO₂ 2, NADH 3, FADH₂ 1, GTP 1이 나오고 ATP 약 10개가 돼요.`
        : st.o2
        ? `한 바퀴: acetyl CoA 하나에서 CO₂ 2, NADH 3, FADH₂ 1, GTP 1이 나왔어요. 전자 8개가 NADH와 FADH₂에 실려 전자전달계로 가서 ATP 약 ${fmt(atp)}개가 돼요(GTP 1 포함).`
        : `한 바퀴는 돌았지만 NADH와 FADH₂가 전자전달계로 가지 못해 쌓였어요. 이번 바퀴 ATP는 GTP ${fmt(atp)}개뿐이에요. NAD⁺ ${st.nad}칸, FAD ${st.fad}칸 남았어요.`, true);
      draw();
    };
    if (instant) { for (let n = 0; n < 8; n++) { if (!step()) break; if (st.k === 0) break; } finish(); return; }
    st.busy = true; draw();
    const tick = () => {
      if (!st.busy) return;
      if (!step() || st.k === 0) { finish(); return; }
      st.timer = setTimeout(tick, 260);
    };
    st.timer = setTimeout(tick, 60);
  }

  function answer(k) {
    if (!st.quiz) return;
    const stp = STEPS[st.k];
    if (k === stp.ans) { step(); return; }
    st.wrong += 1;
    const hint = stp.ans === 'none' ? '이 단계는 NADH, FADH₂, GTP, CO₂ 어느 것도 나오지 않아요.' : stp.ans === 'co2nadh' ? '탄소 수가 하나 줄어드는 단계예요.' : stp.ans === 'gtp' ? 'thioester의 에너지를 쓰는 단계예요.' : stp.ans === 'fadh' ? 'NAD⁺로는 에너지가 모자란 산화예요.' : 'CO₂ 없이 산화만 일어나요.';
    say(`‘${ANS[k]}’는 아니에요. ${st.k + 1}단계 ${stp.enz.join(' ')}: ${hint}`, true);
    draw();
  }

  function fly(i) {
    const lastGray = DOTS[i][0] - 1;
    const x0 = dotX(DOTS[i][0] + DOTS[i][1], lastGray), y0 = 232;
    const mid = (NODES[i][2] + NODES[i + 1][2]) / 2, o = at(176, mid);
    const g = s('g', { class: 'cc-fly' }, v);
    s('circle', { r: 7 }, g);
    s('text', { y: -11, 'text-anchor': 'middle', class: 't-s t-b' }, g, 'CO₂');
    mv.add(g, [x0, y0], o, 0.9, { fade: true });
    lp.kick();
  }

  const fmt = (x) => (Math.round(x * 10) / 10).toString();
  const dotX = (n, j, plus = false) => {
    const gap = 19, width = (n - 1) * gap + (plus ? 16 : 0);
    return CX - width / 2 + j * gap + (plus && j >= 4 ? 16 : 0);
  };

  function draw() {
    const stage = st.stage;
    /* 화살: 이번 바퀴에 지난 단계는 진하게, 다음 단계는 파랗게 */
    arcs.forEach((g, i) => { g.classList.toggle('done', i < stage); g.classList.toggle('now', i === st.k && !st.stall); g.classList.toggle('stop', !!st.stall && i === st.k); });
    outs.forEach((t, i) => t && t.classList.toggle('on', i < stage));
    const cur = stage % 8;
    nodes.forEach((g, i) => g.classList.toggle('now', i === cur));
    entry.classList.toggle('now', st.k === 0 && !st.stall);
    /* 가운데 */
    dotsG.innerHTML = '';
    if (SUM) {
      txt(L1, st.stall ? `${st.turn}바퀴째 ${st.k + 1}단계에서 멈춤` : `돈 바퀴 ${st.turn - 1}`);
      txt(L2, ''); txt(L3, '');
      txt(L4, st.o2 ? '전자전달계: 돌아감 (O₂ 있음)' : '전자전달계: 멈춤 (O₂ 없음)');
      L4.setAttribute('class', 't-s t-b ' + (st.o2 ? 't-ok' : 't-red'));
      const row = (y, label, n, max, cls) => {
        s('text', { x: CX - 80, y: y + 4, 'text-anchor': 'end', class: 't-s t-b' }, dotsG, label);
        for (let j = 0; j < max; j++) s('circle', { cx: CX - 66 + j * 22, cy: y, r: 7, class: 'cc-pool ' + cls + (j < n ? '' : ' used') }, dotsG);
      };
      row(160, 'NAD⁺', st.nad, NAD_MAX, 'nad');
      row(184, 'FAD', st.fad, FAD_MAX, 'fad');
      txt(L5, st.o2 ? '빈 칸이 생기면 바로 다시 채워져요' : '빈 칸 = NADH, FADH₂로 남은 것');
      L4.setAttribute('y', 216);
    } else {
      if (st.lastDone === null) {
        txt(L1, '시작 전'); txt(L2, 'oxaloacetate'); txt(L3, '+ acetyl CoA'); txt(L4, '다음: 1단계 citrate synthase');
        L2.setAttribute('y', 160);
      } else {
        const stp = STEPS[st.lastDone];
        txt(L1, `${st.lastDone + 1}단계`);
        txt(L2, stp.enz[0]); txt(L3, stp.enz[1] || '');
        txt(L4, stp.type);
        L2.setAttribute('y', stp.enz[1] ? 160 : 168);
      }
      L4.setAttribute('class', 't-s t-mute');
      L4.setAttribute('y', 198);
      const [g, b] = stage === 0 ? [4, 2] : DOTS[stage];
      const plus = stage === 0;
      const n = g + b;
      for (let j = 0; j < n; j++) s('circle', { cx: dotX(n, j, plus).toFixed(1), cy: 232, r: 7, class: 'cc-c' + (j >= g ? ' ac' : '') }, dotsG);
      if (plus) s('text', { x: (dotX(n, 3, true) + 17).toFixed(1), y: 237, 'text-anchor': 'middle', class: 't-m t-b' }, dotsG, '+');
      const name = stage === 0 ? 'oxaloacetate + acetyl CoA' : NODES[stage % 8][0];
      txt(L5, `${name}: 탄소 ${n}개`);
    }
    tl.set('co2', st.co2); tl.set('nadh', st.nadh); tl.set('fadh', st.fadh);
    if (SUM) tl.set('atp', fmt(st.atp)); else tl.set('gtp', st.gtp);
    if (nextB) { nextB.hidden = st.quiz; quizG.hidden = !st.quiz; }
    if (runB) runB.disabled = st.busy;
    txt(ui.meta, `${st.turn}바퀴 · 다음 ${st.k + 1}단계 · 틀림 ${st.wrong}` + (SUM ? ` · NAD⁺ ${st.nad} · FAD ${st.fad}` : ''));
  }

  reset();
  return {
    destroy() { clearTimeout(st.timer); lp.stop(); mv.clear(); },
    _st: st, _step: step, _answer: answer, _turn: () => runTurn(true), _o2: (x) => { o2S && o2S.set(x ? 'on' : 'off'); setO2(x); },
    _quiz: (x) => { quizT && quizT.set(x); st.quiz = x; draw(); },
  };
}

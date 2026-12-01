/* 17.5 glyoxylate cycle과 citric acid cycle을 한 고리에서 비교하기
   동물(citric acid cycle): isocitrate → α-ketoglutarate → succinyl CoA에서 CO₂ 둘. acetyl CoA 하나(탄소 2)가 들어와 탄소 2가 나감
   식물, 세균(glyoxylate cycle): isocitrate lyase가 isocitrate(C6) → succinate(C4) + glyoxylate(C2),
   malate synthase가 glyoxylate(C2) + acetyl CoA(C2) → malate(C4). 탈카복실화 두 단계를 건너뛰어 CO₂ 없음.
   2 acetyl CoA + NAD⁺ + 2 H₂O → succinate + 2 CoASH + NADH + H⁺ */
import { s, txt, card, pane, button, seg, sayer, tally, movers, loop, REDUCED } from './kit.js';

const CX = 300, CY = 165, R = 105;
const N = {
  cit: ['citrate', 'C6', 0], iso: ['isocitrate', 'C6', 55], akg: ['α-ketoglutarate', 'C5', 100], scoa: ['succinyl CoA', 'C4', 145],
  suc: ['succinate', 'C4', 190], fum: ['fumarate', 'C4', 235], mal: ['L-malate', 'C4', 275], oaa: ['oxaloacetate', 'C4', 320],
};
const G = [312, 176]; /* glyoxylate가 갈라져 나오는 자리 */
const NOTES = [
  '고유 효소 둘과 반응은 수업 카드 그대로예요: isocitrate lyase는 isocitrate(C6) → succinate(C4) + glyoxylate(C2), malate synthase는 glyoxylate(C2) + acetyl CoA(C2) → malate(C4).',
  '순반응: 2 acetyl CoA + NAD⁺ + 2 H₂O → succinate + 2 CoASH + NADH + H⁺. citric acid cycle의 탈카복실화 두 단계(isocitrate → α-ketoglutarate → succinyl CoA)를 건너뛰어요. 그래서 CO₂로 잃는 탄소가 없어요.',
  '목적은 생합성이에요. succinate가 oxaloacetate를 거쳐 gluconeogenesis로 glucose가 돼요. 이 회로 자체를 gluconeogenesis라고 쓰면 틀려요. acetyl CoA는 acetate에서 와요. citric acid cycle의 acetyl CoA는 pyruvate와 fatty acids에서 와요.',
  '식물과 세균만 이 두 효소를 가져요. 교과서 보충: 동물에는 없어서 citric acid cycle만으로는 acetyl CoA의 탄소가 glucose로 남지 않아요. 들어온 탄소 2만큼 CO₂ 2가 나가요.',
];
const at = (r, deg) => { const a = (deg * Math.PI) / 180; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; };
const F = (p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
/* 고리 위 a0 → a1(시계 방향) 경로 함수 */
const arcPath = (a0, a1) => (t) => at(R, a0 + (a1 - a0) * t);
const linePath = (p, q) => (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

export function mount(root) {
  const ui = card(root, {
    title: 'citric acid cycle과 glyoxylate cycle: 탄소가 어디로 가나',
    lead: '생물을 고르고 ‘한 바퀴 돌리기’를 눌러, 들어간 acetyl 탄소가 CO₂로 나가는지 succinate로 남는지 비교해 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { mode: 'animal', inC: 0, co2: 0, kept: 0, nadh: 0, busy: false, rounds: 0 };
  const A = pane(ui.stage, '한 고리에 두 길: 회색은 지금 쓰지 않는 길', '0 0 600 335', 'citric acid cycle과 glyoxylate cycle', { center: true });
  const v = A.svg;

  /* 고리 조각과 지름길 */
  const seg8 = {};
  const ORDER = ['oaa', 'cit', 'iso', 'akg', 'scoa', 'suc', 'fum', 'mal', 'oaa'];
  for (let i = 0; i < 8; i++) {
    const a = ORDER[i], b = ORDER[i + 1];
    const a0 = N[a][2], a1 = b === 'cit' ? 360 : N[b][2];
    const p0 = at(R, a0 + 6), p1 = at(R, (b === 'cit' ? 360 : a1) - 6);
    const g = s('g', { class: 'gx-seg' }, v);
    s('path', { d: `M${F(p0)}A${R} ${R} 0 0 1 ${F(p1)}`, class: 'gx-line' }, g);
    const th = (((b === 'cit' ? 360 : a1) - 6) * Math.PI) / 180, dx = Math.cos(th), dy = Math.sin(th), nx = -Math.sin(th), ny = Math.cos(th);
    const hb = [p1[0] - 9 * dx, p1[1] - 9 * dy];
    s('path', { d: `M${F(p1)}L${(hb[0] + 5 * nx).toFixed(1)} ${(hb[1] + 5 * ny).toFixed(1)}L${(hb[0] - 5 * nx).toFixed(1)} ${(hb[1] - 5 * ny).toFixed(1)}Z`, class: 'gx-head' }, g);
    seg8[a + '-' + b] = g;
  }
  const iso = at(R, N.iso[2]), suc = at(R, N.suc[2]), mal = at(R, N.mal[2]);
  const chord = s('g', { class: 'gx-seg gx-by' }, v);
  s('path', { d: `M${F(at(R - 6, N.iso[2]))}L${F(G)}`, class: 'gx-line' }, chord);
  s('path', { d: `M${F(G)}L${F(at(R - 8, N.suc[2]))}`, class: 'gx-line' }, chord);
  s('path', { d: `M${F(G)}L${F(at(R - 8, N.mal[2]))}`, class: 'gx-line' }, chord);
  s('circle', { cx: G[0], cy: G[1], r: 5, class: 'gx-g' }, chord);
  s('text', { x: 352, y: 128, 'text-anchor': 'end', class: 't-s t-b gx-enz' }, chord, 'isocitrate lyase');
  s('text', { x: G[0] + 9, y: G[1] + 14, 'text-anchor': 'start', class: 't-s t-b' }, chord, 'glyoxylate');
  s('text', { x: G[0] + 9, y: G[1] + 28, 'text-anchor': 'start', class: 't-s t-mute' }, chord, 'C2');
  s('text', { x: 258, y: 147, 'text-anchor': 'middle', class: 't-s t-b gx-enz' }, chord, 'malate synthase');
  /* 두 번째 acetyl CoA(malate synthase 자리) */
  const a2In = [150, 208], a2To = [226, 160.6];
  s('path', { d: `M${F(a2In)}L${F(a2To)}`, class: 'gx-in2' }, chord);
  s('text', { x: 146, y: 222, 'text-anchor': 'end', class: 't-s t-b t-pen' }, chord, 'acetyl CoA');
  /* succinate가 나가는 길 */
  const exitA = at(R + 6, N.suc[2]), exitB = [272, 318];
  s('path', { d: `M${F(exitA)}L${F(exitB)}`, class: 'gx-line gx-exit' }, chord);
  s('text', { x: 284, y: 324, 'text-anchor': 'start', class: 't-s t-b t-ok' }, chord, '→ glucose 쪽 (gluconeogenesis)');

  /* 이름 */
  Object.entries(N).forEach(([k, [name, c, deg]]) => {
    const p = at(R, deg), q = at(126, deg);
    s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 5, class: 'gx-node' }, v);
    let anchor = deg > 20 && deg < 160 ? 'start' : deg > 200 && deg < 340 ? 'end' : 'middle';
    let x = q[0], y = q[1] + 4;
    if (deg === 0) y = q[1] - 4;
    if (k === 'suc') { anchor = 'end'; x = q[0] - 14; y = q[1] - 2; }
    s('text', { x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor, class: 't-s t-b' }, v, name);
    s('text', { x: x.toFixed(1), y: (y + 14).toFixed(1), 'text-anchor': anchor, class: 't-s t-mute' }, v, c);
  });
  /* 첫 acetyl CoA */
  const a1Out = at(160, 340), a1In = at(R + 8, 340);
  s('path', { d: `M${F(a1Out)}L${F(a1In)}`, class: 'gx-in' }, v);
  s('text', { x: (a1Out[0] - 6).toFixed(1), y: (a1Out[1] + 4).toFixed(1), 'text-anchor': 'end', class: 't-s t-b t-pen' }, v, 'acetyl CoA');
  /* CO₂ 자리(동물) */
  const co2T = [77.5, 122.5].map((d) => { const p = at(148, d); return s('text', { x: p[0].toFixed(1), y: (p[1] + 4).toFixed(1), 'text-anchor': 'start', class: 't-s t-b gx-co2' }, v, 'CO₂ ↗'); });

  const tl = tally(ui.root, [['inC', 'acetyl 탄소 들어감'], ['co2', 'CO₂로 나감'], ['kept', 'succinate로 남음'], ['nadh', 'NADH']]);
  ui.say.after(tl.el);
  const modeS = seg(ui.ctl, [['animal', '동물 (citric acid cycle)'], ['plant', '식물, 세균 (glyoxylate cycle)']], 'animal', (m) => setMode(m), '생물');
  const runB = button(ui.ctl, '한 바퀴 돌리기', () => run(), 'btn sm');
  button(ui.ctl, '처음으로', () => { setMode('animal'); modeS.set('animal'); }, 'btn ghost sm');

  const mv = movers();
  const lp = loop(v, (dt) => mv.tick(dt));

  function setMode(m) {
    mv.clear();
    Object.assign(st, { mode: m, inC: 0, co2: 0, kept: 0, nadh: 0, busy: false, rounds: 0 });
    say(m === 'animal'
      ? 'citric acid cycle만 있어요. ‘한 바퀴 돌리기’를 눌러 acetyl 탄소가 어디로 가는지 보세요.'
      : 'glyoxylate cycle이에요(식물, 세균). isocitrate lyase와 malate synthase가 탈카복실화 두 단계를 건너뛰어요. 한 바퀴 돌려 보세요.', true);
    draw();
  }

  /* 한 바퀴: 움직이는 점 하나가 탄소 수를 달고 길을 따라감 */
  function legs() {
    const L = (k, path, c, d, ev, pre) => ({ k, path, c, d, ev, pre });
    if (st.mode === 'animal') return [
      L('oaa-cit', arcPath(N.oaa[2], 360), 'C6', 0.45, () => { st.inC += 2; }, inAcetyl1),
      L('cit-iso', arcPath(0, N.iso[2]), 'C6', 0.4),
      L('iso-akg', arcPath(N.iso[2], N.akg[2]), 'C5', 0.45, () => { st.co2 += 1; st.nadh += 1; puff(0); }),
      L('akg-scoa', arcPath(N.akg[2], N.scoa[2]), 'C4', 0.45, () => { st.co2 += 1; st.nadh += 1; puff(1); }),
      L('scoa-suc', arcPath(N.scoa[2], N.suc[2]), 'C4', 0.35),
      L('suc-fum', arcPath(N.suc[2], N.fum[2]), 'C4', 0.35),
      L('fum-mal', arcPath(N.fum[2], N.mal[2]), 'C4', 0.35),
      L('mal-oaa', arcPath(N.mal[2], N.oaa[2]), 'C4', 0.35, () => { st.nadh += 1; }),
    ];
    return [
      L('oaa-cit', arcPath(N.oaa[2], 360), 'C6', 0.45, () => { st.inC += 2; }, inAcetyl1),
      L('cit-iso', arcPath(0, N.iso[2]), 'C6', 0.4),
      L('by', linePath(iso, G), 'C2', 0.5, () => { exitSuc(); }),
      L('by', linePath(G, mal), 'C4', 0.5, () => { st.inC += 2; }, inAcetyl),
      L('mal-oaa', arcPath(N.mal[2], N.oaa[2]), 'C4', 0.4, () => { st.nadh += 1; }),
    ];
  }
  function run() {
    if (st.busy) return;
    st.busy = true; draw();
    const list = legs();
    const tokG = s('g', { class: 'gx-tok' }, v);
    s('circle', { r: 11 }, tokG);
    const tt = s('text', { y: 4, 'text-anchor': 'middle', class: 't-s t-b' }, tokG, 'C4');
    const next = () => {
      const l = list.shift();
      if (!l) { tokG.remove(); finish(); return; }
      cur(l.k);
      l.pre && l.pre();
      mv.add(tokG, l.path, REDUCED ? 0.001 : l.d, { keep: true, done: () => { txt(tt, l.c); l.ev && l.ev(); draw(); next(); } });
      lp.kick();
    };
    next();
  }
  function finish() {
    st.busy = false; st.rounds += 1;
    say(st.mode === 'animal'
      ? `acetyl CoA 하나(탄소 2)가 들어와 CO₂ 둘(탄소 2)이 나갔어요. oxaloacetate는 다시 쓰일 뿐 늘지 않아서 남는 탄소가 없어요. 동물은 이 길만 있어 acetyl CoA로 glucose를 늘릴 수 없어요.`
      : `acetyl CoA 둘(탄소 4)이 들어와 CO₂ 없이 succinate(C4) 하나가 회로 밖으로 나갔어요. succinate는 oxaloacetate를 거쳐 gluconeogenesis로 glucose가 돼요. 순반응: 2 acetyl CoA + NAD⁺ + 2 H₂O → succinate + 2 CoASH + NADH + H⁺.`, true);
    cur(null); draw();
  }
  function puff(i) {
    const p0 = at(R, i ? 122.5 : 77.5), p1 = at(170, i ? 122.5 : 77.5);
    const g = s('g', { class: 'gx-puff' }, v); s('circle', { r: 7 }, g); s('text', { y: -10, 'text-anchor': 'middle', class: 't-s t-b' }, g, 'CO₂');
    mv.add(g, p0, p1, REDUCED ? 0.001 : 0.8, { fade: true }); lp.kick();
  }
  function exitSuc() {
    const g = s('g', { class: 'gx-suc' }, v); s('circle', { r: 11 }, g); s('text', { y: 4, 'text-anchor': 'middle', class: 't-s t-b' }, g, 'C4');
    st.kept += 4;
    mv.add(g, linePath(G, exitB), REDUCED ? 0.001 : 1.0, { fade: true }); lp.kick();
  }
  function inAcetyl1() {
    const g = s('g', { class: 'gx-ac' }, v); s('circle', { r: 8 }, g); s('text', { y: 4, 'text-anchor': 'middle', class: 't-s t-b' }, g, 'C2');
    mv.add(g, linePath(a1Out, a1In), REDUCED ? 0.001 : 0.4, { fade: true }); lp.kick();
  }
  function inAcetyl() {
    const g = s('g', { class: 'gx-ac' }, v); s('circle', { r: 8 }, g); s('text', { y: 4, 'text-anchor': 'middle', class: 't-s t-b' }, g, 'C2');
    mv.add(g, linePath(a2In, a2To), REDUCED ? 0.001 : 0.4, { fade: true }); lp.kick();
  }
  function cur(k) { Object.entries(seg8).forEach(([kk, g]) => g.classList.toggle('now', kk === k)); chord.classList.toggle('now', k === 'by'); }

  function draw() {
    const plant = st.mode === 'plant';
    ['iso-akg', 'akg-scoa', 'scoa-suc', 'suc-fum', 'fum-mal'].forEach((k) => seg8[k].classList.toggle('off', plant));
    chord.classList.toggle('off', !plant);
    co2T.forEach((t) => t.classList.toggle('off', plant));
    tl.set('inC', st.inC); tl.set('co2', st.co2); tl.set('kept', st.kept); tl.set('nadh', st.nadh);
    runB.disabled = st.busy;
    txt(ui.meta, `${plant ? 'glyoxylate' : 'citric acid'} · ${st.rounds}바퀴 · 들어감 ${st.inC} · CO₂ ${st.co2} · 남음 ${st.kept}`);
  }

  setMode('animal');
  return {
    destroy() { lp.stop(); mv.clear(); },
    _st: st,
    _mode: (m) => { modeS.set(m); setMode(m); },
    /* 시험용: 애니메이션 없이 한 바퀴 */
    _round: () => { legs().forEach((l) => { l.pre && l.pre(); l.ev && l.ev(); }); mv.clear(); finish(); },
  };
}

/* 24.2e tetrahydrofolate: one-carbon을 받아서, 산화 상태를 바꾸고, 넘겨준다
   - 받기: serine(→ glycine, methylene), formate + ATP(→ N10-formyl), histidine 분해의 formiminoglutamate(→ N5-formimino)
   - 바꾸기: methylene ⇌ methenyl(NADP⁺/NADPH), methylene → methyl(NADPH, 거의 되돌릴 수 없음), methenyl ⇌ N10-formyl(H₂O), methenyl ⇌ N5-formyl, N5-formimino → methenyl(− NH₄⁺)
   - 주기: methyl → homocysteine(→ methionine), N10-formyl → purine 합성
   - 막기: CO₂까지 산화(→ biotin), methyl → methylene(methyl trap) */
import { s, txt, card, pane, button, sayer, tally } from './kit.js';

const FORM = {
  free: { name: 'tetrahydrofolate (THF)', lv: -1, at: null, g: '' },
  methyl: { name: 'N⁵-methyl-THF', lv: 0, at: 'n5', g: '−CH₃' },
  methylene: { name: 'N⁵,N¹⁰-methylene-THF', lv: 1, at: 'both', g: '−CH₂−' },
  methenyl: { name: 'N⁵,N¹⁰-methenyl-THF', lv: 2, at: 'both', g: '−CH=' },
  formyl10: { name: 'N¹⁰-formyl-THF', lv: 2, at: 'n10', g: '−CHO' },
  formyl5: { name: 'N⁵-formyl-THF', lv: 2, at: 'n5', g: '−CHO' },
  formimino: { name: 'N⁵-formimino-THF', lv: 2, at: 'n5', g: '−CH=NH' },
};
const LV = ['methanol 수준 (가장 환원)', 'formaldehyde 수준', 'formate 수준 (가장 산화)', 'CO₂ (완전 산화)'];
/* 바꾸기: [from, to, 효소, 쓰는 것, 생기는 것, 설명] */
const MOVE = [
  ['methylene', 'methyl', 'methylenetetrahydrofolate reductase', 'NADPH', 'NADP⁺', 'NADPH로 환원해 N⁵-methyl-THF가 됐어요. 이 반응은 세포 안에서 거의 되돌릴 수 없어요. methyl은 homocysteine에 줘야 THF가 풀려나요.'],
  ['methylene', 'methenyl', 'methylenetetrahydrofolate dehydrogenase', 'NADP⁺', 'NADPH', 'NADP⁺로 산화해 N⁵,N¹⁰-methenyl-THF가 됐어요(formate 수준).'],
  ['methenyl', 'methylene', 'methylenetetrahydrofolate dehydrogenase', 'NADPH', 'NADP⁺', 'NADPH로 환원해 다시 N⁵,N¹⁰-methylene-THF가 됐어요.'],
  ['methenyl', 'formyl10', 'methenyltetrahydrofolate cyclohydrolase', 'H₂O', '', '물이 들어가 N⁵ 쪽 결합이 풀리고 N¹⁰-formyl-THF가 됐어요. 산화 상태는 그대로예요.'],
  ['formyl10', 'methenyl', 'methenyltetrahydrofolate cyclohydrolase', '', 'H₂O', '물이 빠지며 다시 N⁵와 N¹⁰ 사이에 다리가 놓였어요(methenyl).'],
  ['methenyl', 'formyl5', 'serine hydroxymethyltransferase', 'H₂O', '', 'N⁵-formyl-THF가 됐어요. 산화 상태는 그대로예요.'],
  ['formyl5', 'methenyl', '5-formyltetrahydrofolate cyclo-ligase', 'ATP', 'ADP + Pi', 'ATP를 써서 다시 N⁵,N¹⁰-methenyl-THF가 됐어요.'],
  ['formimino', 'methenyl', 'formimino-THF cyclodeaminase', '', 'NH₄⁺', 'NH₄⁺가 빠지며 N⁵,N¹⁰-methenyl-THF가 됐어요.'],
];
const IN = {
  ser: ['free', 'methylene', 'serine hydroxymethyltransferase', 'serine에서 받기', 'glycine', 'serine의 곁사슬 탄소(C3)가 THF로 넘어와 N⁵,N¹⁰-methylene-THF가 되고 glycine이 남았어요(24.2d).'],
  fmt: ['free', 'formyl10', '10-formyl-THF synthetase', 'formate와 ATP로 받기', 'ADP + Pi', 'formate를 ATP로 붙여 N¹⁰-formyl-THF가 됐어요.'],
  his: ['free', 'formimino', 'glutamate formiminotransferase', 'histidine 분해에서 받기', 'glutamate', 'histidine을 분해할 때 나오는 formiminoglutamate에서 formimino를 받아 N⁵-formimino-THF가 됐어요.'],
};
const OUT = {
  hcy: ['methyl', 'free', 'methionine synthase', 'homocysteine에 methyl 주기', 'methionine', 'methyl을 homocysteine에 줘 methionine이 되고 THF가 다시 비었어요. 이 methionine이 activated methyl cycle로 들어가요(24.2f).'],
  pur: ['formyl10', 'free', 'purine 합성 (25장)', 'purine 합성에 formyl 주기', '', 'formyl을 purine 고리를 만드는 데 줬어요. THF가 다시 비었어요.'],
};
const NOTES = [
  'THF의 구조(pteridine + p-aminobenzoate + glutamate), N⁵와 N¹⁰, 다섯 이름(methyl, methylene, methenyl, formyl, formimino), CO₂는 biotin이 나른다는 것은 슬라이드 9 p.8 그대로예요. 1118 수업: 이름을 꼭 외워야 해요.',
  '서로 바꾸는 반응과 효소 이름은 교과서(Figure 24.11)예요. methylene → methyl은 세포 안에서 거의 되돌릴 수 없어서, methyl이 된 THF는 homocysteine에 methyl을 줘야만 다시 빈 THF가 돼요(methyl trap). methionine synthase는 vitamin B12(cobalamin)를 써요.',
  'formate 수준의 세 모양(methenyl, formyl, formimino)은 산화 상태가 같아 NADPH나 NADP⁺ 없이 물이나 NH₄⁺만 오가며 바뀌어요. N⁵-formyl-THF를 methenyl로 되돌릴 때 ATP를 써요.',
  'N⁵-methyl-THF는 methyl을 넘기는 힘이 약해 대부분의 메틸화는 S-adenosylmethionine이 맡아요(슬라이드 p.9, 24.2f). 여기서는 homocysteine에 주는 반응만 할 수 있어요.',
  'N⁵,N¹⁰-methylene-THF가 dUMP에 탄소를 줘 dTMP를 만드는 반응(thymidylate synthase)은 25장이라 넣지 않았어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'tetrahydrofolate: one-carbon을 받고, 바꾸고, 넘기기',
    lead: '빈 THF에 one-carbon을 받아 보세요. 오른쪽 사다리의 칸을 누르면 그 모양으로 바꾸려고 해요. 산화하면 NADPH가 생기고 환원하면 NADPH를 써요. 끝까지 산화하거나 methyl을 되돌리려고 하면 어떻게 되는지 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { f: 'free', nadph: 0, atp: 0, given: 0, recv: 0, hist: [] };

  /* 왼쪽: THF 분자 */
  const A = pane(ui.stage, 'THF와 one-carbon이 붙은 자리', '0 0 440 260', 'tetrahydrofolate');
  const v = A.svg;
  const ring = (cx, cy, r, cls) => { let d = ''; for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i + Math.PI / 6; d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); } return s('path', { d: d + 'Z', class: cls }, v); };
  ring(66, 170, 24, 'th-pt'); ring(108, 170, 24, 'th-pt');
  s('text', { x: 87, y: 218, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'pteridine');
  s('path', { d: 'M128 158L150 146L178 158', class: 's-ink' }, v);
  ring(236, 166, 24, 'th-pab');
  s('text', { x: 236, y: 214, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'p-aminobenzoate');
  s('path', { d: 'M196 158H212M260 166H300', class: 's-ink' }, v);
  s('rect', { x: 300, y: 150, width: 104, height: 32, rx: 16, class: 'th-glu' }, v);
  s('text', { x: 352, y: 171, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'glutamate');
  const N5 = [124, 150], N10 = [186, 158];
  s('circle', { cx: N5[0], cy: N5[1], r: 10, class: 'th-n' }, v); s('text', { x: N5[0], y: N5[1] + 4, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'N⁵');
  s('circle', { cx: N10[0], cy: N10[1], r: 10, class: 'th-n' }, v); s('text', { x: N10[0], y: N10[1] + 4, 'text-anchor': 'middle', class: 't-s t-b' }, v, 'N¹⁰');
  const cG = s('g', {}, v);
  const nameT = s('text', { x: 220, y: 40, 'text-anchor': 'middle', class: 't-m t-b' }, v, '');
  const lvT = s('text', { x: 220, y: 58, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '');

  /* 오른쪽: 산화 상태 사다리 */
  const B = pane(ui.stage, '산화 상태 사다리 (칸을 눌러 바꾸기)', '0 0 440 300', 'one-carbon의 산화 상태');
  const lv = B.svg;
  const Y = [258, 190, 116, 44];
  LV.forEach((t, i) => { if (i < 3) s('path', { d: `M12 ${Y[i] + 22}H428`, class: 'th-rule' }, lv); s('text', { x: 14, y: i < 3 ? Y[i + 1] + 22 + 14 : 16, class: 't-s t-mute' }, lv, t); });
  const POS = { methyl: [214, Y[0]], methylene: [214, Y[1]], methenyl: [214, Y[2]], formyl10: [72, Y[2]], formyl5: [358, Y[2]], formimino: [358, Y[2] - 36], co2: [214, Y[3]] };
  const box = {};
  Object.entries(POS).forEach(([k, [x, y]]) => {
    const g = s('g', { class: 'th-f' + (k === 'co2' ? ' co2' : ''), 'data-f': k, tabindex: 0, role: 'button', 'aria-label': (k === 'co2' ? 'CO₂' : FORM[k].name) + ' 칸' }, lv);
    s('rect', { x: x - 66, y: y - 13, width: 132, height: 26, rx: 13 }, g);
    s('text', { x, y: y + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, g, k === 'co2' ? 'CO₂ (biotin이 나름)' : FORM[k].name);
    g.addEventListener('click', () => target(k));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); target(k); } });
    box[k] = g;
  });
  const L = (d, cls = 'th-ln') => s('path', { d, class: cls }, lv);
  const T = (x, y, t, a = 'start') => s('text', { x, y, 'text-anchor': a, class: 't-s t-pen' }, lv, t);
  L(`M214 ${Y[1] + 13}V${Y[0] - 13}`); T(222, (Y[0] + Y[1]) / 2 + 4, 'NADPH (되돌릴 수 없음)');
  L(`M214 ${Y[2] + 13}V${Y[1] - 13}`); T(222, (Y[1] + Y[2]) / 2 + 4, 'NADP⁺ ⇌ NADPH');
  L(`M138 ${Y[2]}H148`); T(143, Y[2] - 18, 'H₂O', 'middle');
  L(`M280 ${Y[2]}H292`);
  L(`M300 ${Y[2] - 36}C276 ${Y[2] - 36} 268 ${Y[2] - 28} 262 ${Y[2] - 14}`); T(268, Y[2] - 42, '− NH₄⁺', 'middle');
  L(`M214 ${Y[2] - 13}V${Y[3] + 13}`, 'th-ln no');
  const here = s('rect', { x: 0, y: 0, width: 140, height: 34, rx: 17, class: 'th-here' }, lv);

  const tl = tally(ui.root, [['form', '지금 모양'], ['recv', '받은 one-carbon'], ['given', '넘긴 one-carbon'], ['nadph', 'NADPH (+생김, −씀)'], ['atp', 'ATP']]);
  ui.say.after(tl.el);

  const bIn = {}, bOut = {};
  Object.entries(IN).forEach(([k, r]) => { bIn[k] = button(ui.ctl, r[3], () => take(k), 'btn sm'); });
  Object.entries(OUT).forEach(([k, r]) => { bOut[k] = button(ui.ctl, r[3], () => give(k), 'btn sm'); });
  button(ui.ctl, '산화', () => step(+1), 'btn ghost sm');
  button(ui.ctl, '환원', () => step(-1), 'btn ghost sm');
  button(ui.ctl, 'N⁵-methyl-THF로 바로 메틸화', () => direct(), 'btn ghost sm');
  button(ui.ctl, '처음으로', () => { Object.assign(st, { f: 'free', nadph: 0, atp: 0, given: 0, recv: 0, hist: [] }); say('빈 THF로 되돌렸어요.', true); draw(); }, 'btn ghost sm');

  function take(k) {
    const [from, to, enz, , out, m] = IN[k];
    if (st.f !== from) { say(`THF에 이미 one-carbon(${FORM[st.f].g})이 붙어 있어요. 먼저 넘기거나 ‘처음으로’를 눌러 주세요.`, true); return; }
    st.f = to; st.recv += 1; if (k === 'fmt') st.atp += 1;
    say(`${enz}: ${m}${out ? ` (나가는 것: ${out})` : ''}`, true); draw();
  }
  function give(k) {
    const [from, , enz, , made, m] = OUT[k];
    if (st.f === 'free') { say('빈 THF예요. 넘길 one-carbon이 없어요.', true); return; }
    if (st.f !== from) {
      if (k === 'hcy') say(`homocysteine에는 methyl(−CH₃)을 줘요. 지금 모양(${FORM[st.f].name})에서 NADPH로 환원해 N⁵-methyl-THF까지 가야 해요.`, true);
      else say(`purine 합성에는 N¹⁰-formyl-THF의 formyl을 줘요. 지금 모양: ${FORM[st.f].name}.`, true);
      return;
    }
    st.f = 'free'; st.given += 1;
    say(`${enz}: ${m}${made ? ` (생기는 것: ${made})` : ''}`, true); draw();
  }
  function move(mv) {
    const [, to, enz, use, make, m] = mv;
    if (use === 'NADPH') st.nadph -= 1; if (make === 'NADPH') st.nadph += 1; if (use === 'ATP') st.atp += 1;
    st.f = to;
    say(`${enz}: ${m}`, true); draw();
  }
  function target(k) {
    if (k === 'co2') { say('one-carbon을 CO₂까지 산화하면 THF에 붙어 있지 못해요. 완전히 산화된 CO₂는 THF가 아니라 biotin이 날라요(슬라이드).', true); return; }
    if (st.f === 'free') { say('빈 THF예요. 먼저 serine이나 formate에서 one-carbon을 받아 주세요.', true); return; }
    if (k === st.f) { say(`이미 이 모양이에요: ${FORM[k].name}.`, true); return; }
    const mv = MOVE.find((x) => x[0] === st.f && x[1] === k);
    if (mv) return move(mv);
    if (st.f === 'methyl' && k === 'methylene') { say('N⁵-methyl-THF는 세포 안에서 거의 되돌릴 수 없어요(methyl trap). methyl을 homocysteine에 줘야 THF가 다시 비어요.', true); return; }
    if (FORM[k].lv === 0 && FORM[st.f].lv === 2) { say('formate 수준에서 methyl로 바로 갈 수 없어요. methylene을 거쳐 한 칸씩 환원해요.', true); return; }
    say(`바로 가는 반응이 없어요(${FORM[st.f].name} → ${FORM[k].name}). 이웃한 칸으로 한 단계씩 가 보세요.`, true);
  }
  function step(dir) {
    if (st.f === 'free') { say('빈 THF예요. 먼저 one-carbon을 받아 주세요.', true); return; }
    const f = FORM[st.f];
    if (dir > 0) {
      if (f.lv === 2) return target('co2');
      if (st.f === 'methyl') { say('N⁵-methyl-THF를 다시 산화해 methylene으로 되돌리는 일은 세포 안에서 거의 일어나지 않아요(methyl trap). homocysteine에 methyl을 줘야 해요.', true); return; }
      return move(MOVE.find((x) => x[0] === st.f && x[1] === 'methenyl'));
    }
    if (st.f === 'methyl') { say('methyl(−CH₃)이 THF가 나르는 가장 환원된 모양이에요.', true); return; }
    if (st.f === 'methylene') return move(MOVE.find((x) => x[0] === 'methylene' && x[1] === 'methyl'));
    if (st.f === 'methenyl') return move(MOVE.find((x) => x[0] === 'methenyl' && x[1] === 'methylene'));
    say(`이 모양(${f.name})은 먼저 N⁵,N¹⁰-methenyl-THF로 바꿔야 환원할 수 있어요. 사다리에서 methenyl 칸을 눌러 보세요.`, true);
  }
  function direct() { say('N⁵-methyl-THF는 methyl을 넘기는 힘(transfer potential)이 약해 대부분의 메틸화를 하지 못해요. 진짜 activated methyl donor는 S-adenosylmethionine이에요(24.2f).', true); }

  function draw() {
    const f = FORM[st.f];
    txt(nameT, f.name); txt(lvT, f.lv >= 0 ? LV[f.lv] : 'one-carbon이 붙어 있지 않아요');
    cG.textContent = '';
    if (f.at) {
      const p = f.at === 'n5' ? [N5[0], 96] : f.at === 'n10' ? [N10[0], 100] : [(N5[0] + N10[0]) / 2, 98];
      if (f.at !== 'n10') s('path', { d: `M${N5[0]} ${N5[1] - 10}L${p[0]} ${p[1] + 12}`, class: 'th-bond' }, cG);
      if (f.at !== 'n5') s('path', { d: `M${N10[0]} ${N10[1] - 10}L${p[0]} ${p[1] + 12}`, class: 'th-bond' }, cG);
      s('rect', { x: p[0] - 34, y: p[1] - 12, width: 68, height: 24, rx: 12, class: 'th-c' }, cG);
      s('text', { x: p[0], y: p[1] + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, cG, f.g);
    }
    Object.entries(box).forEach(([k, g]) => { g.classList.toggle('on', k === st.f); g.classList.toggle('near', !!MOVE.find((x) => x[0] === st.f && x[1] === k)); });
    if (POS[st.f]) { const [x, y] = POS[st.f]; here.setAttribute('x', x - 70); here.setAttribute('y', y - 17); here.style.display = ''; } else here.style.display = 'none';
    bIn.ser.classList.toggle('no', st.f !== 'free'); bIn.fmt.classList.toggle('no', st.f !== 'free'); bIn.his.classList.toggle('no', st.f !== 'free');
    bOut.hcy.classList.toggle('no', st.f !== 'methyl'); bOut.pur.classList.toggle('no', st.f !== 'formyl10');
    tl.set('form', f.g || '빈 THF', f.at === 'n5' ? 'N⁵에' : f.at === 'n10' ? 'N¹⁰에' : f.at === 'both' ? 'N⁵와 N¹⁰ 사이' : '');
    tl.set('recv', st.recv); tl.set('given', st.given); tl.set('nadph', (st.nadph > 0 ? '+' : '') + st.nadph); tl.set('atp', st.atp);
    txt(ui.meta, `${f.name} · ${f.lv >= 0 ? LV[f.lv] : '빈 THF'} · 받은 one-carbon ${st.recv}, 넘긴 one-carbon ${st.given}`);
  }
  draw();
  say('‘serine에서 받기’를 눌러 시작해 보세요.', true);
  return { destroy() {}, _st: st };
}

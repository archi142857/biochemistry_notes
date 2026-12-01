/* 16.1 glycolysis 10단계: 효소를 순서대로 고르며 ATP, NADH 장부를 쓰고, 표지한 glucose 탄소가 pyruvate의 어디로 가는지 따라가기
   탄소 대응: fructose 1,6-bisphosphate의 C1–C3 → dihydroxyacetone phosphate, C4–C6 → glyceraldehyde 3-phosphate(C4 = 알데하이드)
   triose phosphate isomerase 뒤: glucose C3, C4 → glyceraldehyde 3-phosphate C1 → pyruvate C1(carboxyl), C2, C5 → C2, C1, C6 → C3(methyl)
   variant 'two': Stage II(6–10단계)부터 */
import { s, h, txt, card, pane, seg, button, sayer, tally } from './kit.js';

/* 분자: 이름, 탄소(glucose 번호, 그 분자의 C1부터), 인산 자리(그 분자의 탄소 번호) */
const M = {
  glc: ['glucose', [1, 2, 3, 4, 5, 6], []], g6p: ['glucose 6-phosphate', [1, 2, 3, 4, 5, 6], [6]], f6p: ['fructose 6-phosphate', [1, 2, 3, 4, 5, 6], [6]],
  fbp: ['fructose 1,6-bisphosphate', [1, 2, 3, 4, 5, 6], [1, 6]], tri: ['dihydroxyacetone phosphate + glyceraldehyde 3-phosphate', null, null],
  gap: ['glyceraldehyde 3-phosphate × 2', null, [3]], bpg: ['1,3-bisphosphoglycerate × 2', null, [1, 3]], pg3: ['3-phosphoglycerate × 2', null, [3]],
  pg2: ['2-phosphoglycerate × 2', null, [2]], pep: ['phosphoenolpyruvate × 2', null, [2]], pyr: ['pyruvate × 2', null, []],
};
const STEP = [
  { from: 'glc', to: 'g6p', enz: 'hexokinase', atp: -1, say: '1단계 hexokinase: glucose의 C6에 ATP의 인산을 붙였어요. glucose 6-phosphate는 세포 밖으로 나가지 못해요(trapping). 비가역, 조절점.' },
  { from: 'g6p', to: 'f6p', enz: 'phosphoglucose isomerase', say: '2단계 phosphoglucose isomerase: aldose(C1 알데하이드)를 ketose(C2 케톤)로 바꿨어요. C1이 고리 밖으로 나와 인산을 받을 수 있어요.' },
  { from: 'f6p', to: 'fbp', enz: 'phosphofructokinase', atp: -1, say: '3단계 phosphofructokinase: C1에 인산을 하나 더 붙였어요. 비가역, 가장 중요한 조절점.' },
  { from: 'fbp', to: 'tri', enz: 'aldolase', say: '4단계 aldolase: C3–C4 사이를 끊어 dihydroxyacetone phosphate(glucose C1–C3)와 glyceraldehyde 3-phosphate(glucose C4–C6)가 됐어요.' },
  { from: 'tri', to: 'gap', enz: 'triose phosphate isomerase', say: '5단계 triose phosphate isomerase: dihydroxyacetone phosphate를 glyceraldehyde 3-phosphate로 바꿨어요. 이제 glyceraldehyde 3-phosphate가 2분자예요. Stage I이 끝났어요.' },
  { from: 'gap', to: 'bpg', enz: 'glyceraldehyde 3-phosphate dehydrogenase', nadh: 2, say: '6단계 glyceraldehyde 3-phosphate dehydrogenase: 알데하이드를 산화한 에너지로 Pᵢ를 붙여 acyl phosphate를 만들었어요. ATP가 아니라 Pᵢ를 써요. NADH가 2개 생겨요.' },
  { from: 'bpg', to: 'pg3', enz: 'phosphoglycerate kinase', atp: 2, say: '7단계 phosphoglycerate kinase: acyl phosphate의 인산을 ADP에 넘겨 ATP 2개를 만들었어요(substrate-level phosphorylation).' },
  { from: 'pg3', to: 'pg2', enz: 'phosphoglycerate mutase', say: '8단계 phosphoglycerate mutase: 인산을 C3에서 C2로 옮겼어요(분자 안 위치 이동).' },
  { from: 'pg2', to: 'pep', enz: 'enolase', say: '9단계 enolase: 물이 빠지며 phosphoenolpyruvate가 됐어요. phosphoryl-transfer potential이 높은 분자예요.' },
  { from: 'pep', to: 'pyr', enz: 'pyruvate kinase', atp: 2, say: '10단계 pyruvate kinase: 인산을 ADP에 넘겨 ATP 2개. 비가역, 조절점. pyruvate 2분자가 됐어요.' },
];
const NOTES = [
  '열 단계와 효소, ATP와 NADH 장부는 슬라이드 p.2–10과 수업 표 그대로예요. Stage I(1–5단계)에서 ATP 2개를 써요. Stage II(6–10단계, 두 번씩)에서 ATP 4개와 NADH 2개를 얻어요. 그래서 순 2 ATP + 2 NADH예요.',
  '표지한 탄소: aldolase가 fructose 1,6-bisphosphate의 C3–C4를 끊어요. triose phosphate isomerase는 dihydroxyacetone phosphate의 C1(인산 쪽)을 glyceraldehyde 3-phosphate의 C3로 바꿔요. 그래서 glucose의 C1과 C6는 pyruvate의 methyl 탄소(C3)가 되고, C3와 C4는 carboxyl 탄소(C1)가 돼요. C3와 C4는 pyruvate dehydrogenase에서 CO₂로 나가요(17.1).',
  '수업: 약어(DHAP, GAP, PEP) 대신 full name으로 써요. 그림의 동그라미 번호는 처음 glucose의 탄소 번호예요.',
];

export function mount(root, variant) {
  const two = variant === 'two';
  const ui = card(root, {
    title: two ? 'glycolysis Stage II: 산화하고 ATP 거두기' : 'glycolysis 10단계: 효소를 순서대로 고르기',
    lead: two ? '6단계부터 효소를 골라 pyruvate까지 보내 보세요.' : '다음에 일할 효소를 골라 glucose를 pyruvate까지 보내 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { i: two ? 5 : 0, lab: 1, atpUse: two ? 2 : 0, atpMade: 0, nadh: 0, wrong: 0 };
  const A = pane(ui.stage, '지금 분자 (동그라미 번호 = 처음 glucose의 탄소)', '0 0 600 200', 'glycolysis 분자');
  const v = A.svg;
  const molG = s('g', {}, v);
  const pal = h('div', { class: 'gl-pal' }, ui.stage);
  const tl = tally(ui.root, [['use', 'ATP 씀'], ['made', 'ATP 만듦'], ['nadh', 'NADH'], ['lab', '표지한 탄소']]);
  ui.say.after(tl.el);
  seg(ui.ctl, [1, 2, 3, 4, 5, 6].map((c) => [c, `C${c}`]), 1, (x) => { st.lab = x; draw(); say(`glucose의 C${x}를 표지했어요.`, true); }, '표지할 탄소');
  button(ui.ctl, '처음으로', () => { Object.assign(st, { i: two ? 5 : 0, atpUse: two ? 2 : 0, atpMade: 0, nadh: 0, wrong: 0 }); say('처음으로 되돌렸어요.', true); draw(); }, 'btn ghost sm');
  const order = shuffle(STEP.map((x, i) => i).filter((i) => !two || i >= 5));
  function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  const btns = order.map((k) => { const b = h('button', { class: 'chip gl-e', type: 'button' }, pal, STEP[k].enz); b.addEventListener('click', () => pick(k)); return [k, b]; });
  function pick(k) {
    if (st.i >= STEP.length) { say('이미 pyruvate까지 왔어요. 처음으로 되돌려 다시 해 보세요.', true); return; }
    const want = STEP[st.i], got = STEP[k];
    if (k !== st.i) {
      st.wrong += 1;
      say(k < st.i ? `${got.enz}는 이미 지나간 단계예요(${k + 1}단계).` : `${got.enz}는 ${M[got.from][0]}가 있어야 일해요(${k + 1}단계). 지금 분자는 ${M[want.from][0]}예요.`, true);
      return;
    }
    if (want.atp < 0) st.atpUse += -want.atp; else if (want.atp) st.atpMade += want.atp;
    if (want.nadh) st.nadh += want.nadh;
    st.i += 1;
    say(want.say + (st.i === STEP.length ? ` ${endMsg()}` : ''), true);
    draw();
  }
  function endMsg() {
    const pos = { 1: 3, 2: 2, 3: 1, 4: 1, 5: 2, 6: 3 }[st.lab];
    return `표지한 glucose C${st.lab}${st.lab === 1 ? '은' : '는'} pyruvate의 C${pos}(${pos === 1 ? 'carboxyl, pyruvate dehydrogenase에서 CO₂로 나감' : pos === 2 ? 'carbonyl' : 'methyl'})${pos === 1 ? '이' : '가'} 됐어요.`;
  }
  function chain(x, y, carbons, ps, name) {
    const g = s('g', { class: 'gl-m' }, molG);
    carbons.forEach((c, j) => {
      const cx = x + j * 36;
      if (j) s('path', { d: `M${cx - 23} ${y}H${cx - 13}`, class: 'gl-bond' }, g);
      s('circle', { cx, cy: y, r: 13, class: 'gl-c' + (c === st.lab ? ' lab' : '') }, g);
      s('text', { x: cx, y: y + 4.5, 'text-anchor': 'middle', class: 't-m t-b' }, g, String(c));
      if (ps.includes(j + 1)) { s('path', { d: `M${cx} ${y - 13}V${y - 26}`, class: 'gl-bond' }, g); s('circle', { cx, cy: y - 36, r: 10, class: 'gl-p' }, g); s('text', { x: cx, y: y - 32, 'text-anchor': 'middle', class: 't-s t-b' }, g, 'P'); }
    });
    s('text', { x: x + ((carbons.length - 1) * 36) / 2, y: y + 36, 'text-anchor': 'middle', class: 't-s t-b' }, g, name);
  }
  function draw() {
    molG.textContent = '';
    const cur = st.i === 0 ? 'glc' : STEP[st.i - 1].to;
    const m = M[cur];
    if (m[1]) chain(210, 110, m[1], m[2], m[0]);
    else if (cur === 'tri') { chain(114, 110, [1, 2, 3], [1], 'dihydroxyacetone phosphate'); chain(414, 110, [4, 5, 6], [3], 'glyceraldehyde 3-phosphate'); }
    else {
      const nm = m[0].replace(' × 2', '');
      chain(114, 110, [3, 2, 1], m[2], nm); chain(414, 110, [4, 5, 6], m[2], nm);
      s('text', { x: 300, y: 186, 'text-anchor': 'middle', class: 't-s t-mute' }, molG, cur === 'pyr' ? '왼쪽부터 C1(carboxyl), C2, C3(methyl)' : '두 분자 모두 왼쪽이 그 분자의 C1');
    }
    btns.forEach(([k, b]) => { b.classList.toggle('done', k < st.i); b.setAttribute('aria-pressed', 'false'); });
    tl.set('use', st.atpUse, two ? 'Stage I에서 2' : '1, 3단계'); tl.set('made', st.atpMade, '7, 10단계'); tl.set('nadh', st.nadh, '6단계'); tl.set('net', st.atpMade - st.atpUse, '끝나면 2');
    tl.set('lab', `C${st.lab}`, st.i === STEP.length ? `pyruvate C${{ 1: 3, 2: 2, 3: 1, 4: 1, 5: 2, 6: 3 }[st.lab]}` : '');
    txt(ui.meta, `${st.i}/10단계 · 지금: ${m[0]} · 잘못 고른 횟수 ${st.wrong}`);
  }
  draw();
  say(two ? '6단계 효소부터 골라 보세요.' : 'glucose에 처음 일하는 효소를 골라 보세요.', true);
  return { destroy() {}, _st: st, _pick: pick };
}

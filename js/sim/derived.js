/* 24.4 아미노산에서 만들어지는 생체분자: 아미노산을 누르면 만들어지는 분자, 그리고 heme 짓기(succinyl CoA + glycine → δ-aminolevulinate → porphobilinogen → heme) */
import { s, txt, card, pane, button, sayer, tally, parts } from './kit.js';

const AA = { ser: 'serine', gly: 'glycine', his: 'histidine', tyr: 'tyrosine', trp: 'tryptophan', many: '여러 아미노산' };
const OUT = {
  sph: ['sphingosine', 'ser', 'serine + palmitoyl CoA → (−CO₂) … → sphingosine. sphingolipid를 만드는 중간체예요(슬라이드).'],
  hst: ['histamine', 'his', 'histidine의 carboxyl이 CO₂로 빠지면(decarboxylation) histamine이에요. 강한 vasodilator(혈관확장제)예요(슬라이드 문장 그대로 쓰기).'],
  thy: ['thyroxine', 'tyr', 'tyrosine 고리에 iodine이 붙어 만들어지는 갑상선 호르몬이에요.'],
  epi: ['epinephrine', 'tyr', 'tyrosine → L-DOPA → dopamine → norepinephrine → epinephrine. 마지막 methyl은 S-adenosylmethionine이 줘요(24.2f).'],
  mel: ['melanin', 'tyr', 'tyrosine → DOPA → dopaquinone이 이어 붙어 만들어지는 색소예요.'],
  ser5: ['serotonin', 'trp', 'tryptophan에 OH를 붙이고 carboxyl을 떼면 serotonin(neurotransmitter)이에요.'],
  nam: ['NAD⁺의 nicotinamide ring', 'trp', 'tryptophan을 분해하는 길(kynurenine)에서 nicotinamide ring이 만들어져요.'],
  hem: ['porphyrin (heme)', 'gly', 'glycine + succinyl CoA → δ-aminolevulinate → porphobilinogen → heme. 오른쪽에서 지어 보세요.'],
  nuc: ['purine, pyrimidine', 'many', '고리의 원자 대부분이 아미노산(glycine, glutamine, aspartate)에서 와요(25장).'],
};
const NOTES = [
  '목록은 슬라이드 9 p.15–16 그대로예요: serine → sphingosine, histidine → histamine(potent vasodilator), tyrosine → thyroxine, epinephrine, melanin, tryptophan → serotonin과 NAD⁺의 nicotinamide ring, purine과 pyrimidine은 대부분 아미노산에서, porphyrin은 glycine과 succinyl CoA에서.',
  'histamine은 슬라이드 문장(‘potent vasodilator’)만 써요. 녹음의 의학 예시는 정확하지 않아요.',
  'heme 짓기의 숫자는 교과서예요: δ-aminolevulinate synthase(PLP)는 glycine의 carboxyl을 CO₂로 내보내요. porphobilinogen 둘 = δ-aminolevulinate 넷. 네 porphobilinogen이 이어질 때 NH₄⁺ 넷이 빠지고, 곁사슬을 다듬으며 CO₂ 6개가 더 나가요. heme의 N 넷은 모두 glycine에서 와요. 마지막에 ferrochelatase가 Fe²⁺를 넣어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: '아미노산으로 만드는 분자, 그리고 heme 짓기',
    lead: '왼쪽에서 아미노산을 누르면 그 아미노산으로 만드는 분자가 켜져요. 오른쪽에서는 효소를 차례로 눌러 succinyl CoA와 glycine으로 heme 하나를 지어 보세요. 몇 개씩 드는지 세어 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { pick: null, gly: 0, suc: 0, co2: 0, nh4: 0, ala: 0, pbg: 0, ring: 0, heme: 0 };

  /* 왼쪽: 지도 */
  const A = pane(ui.stage, '아미노산 → 생체분자', '0 0 440 330', '아미노산에서 만들어지는 생체분자');
  const v = A.svg;
  const ay = { ser: 44, gly: 100, his: 150, tyr: 210, trp: 272, many: 314 };
  const oy = { sph: 30, hem: 92, nuc: 128, hst: 162, thy: 196, epi: 226, mel: 256, ser5: 288, nam: 318 };
  const lines = [];
  Object.entries(OUT).forEach(([k, [, from]]) => { const p = s('path', { d: `M126 ${ay[from]}C200 ${ay[from]} 220 ${oy[k]} 270 ${oy[k]}`, class: 'dv-ln', 'data-from': from, 'data-to': k }, v); lines.push(p); });
  const aG = {}, oG = {};
  Object.entries(AA).forEach(([k, name]) => {
    const g = s('g', { class: 'dv-aa', 'data-part': 'aa-' + k, tabindex: 0, role: 'button' }, v);
    s('rect', { x: 14, y: ay[k] - 13, width: 112, height: 26, rx: 13, class: 'pk' }, g);
    s('text', { x: 70, y: ay[k] + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, g, name);
    g.addEventListener('click', () => pick(k));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(k); } });
    aG[k] = g;
  });
  Object.entries(OUT).forEach(([k, [name]]) => {
    const g = s('g', { class: 'dv-o', 'data-part': 'o-' + k }, v);
    s('rect', { x: 270, y: oy[k] - 12, width: 160, height: 24, rx: 12, class: 'pk' }, g);
    s('text', { x: 350, y: oy[k] + 4, 'text-anchor': 'middle', class: 't-s t-b' }, g, name);
    oG[k] = g;
  });

  /* 오른쪽: heme 짓기 */
  const B = pane(ui.stage, 'heme 짓기', '0 0 440 330', 'succinyl CoA와 glycine으로 heme 만들기');
  const bv = B.svg;
  const ST = [['in', 'succinyl CoA + glycine', 40], ['ala', 'δ-aminolevulinate', 110], ['pbg', 'porphobilinogen', 180], ['ring', 'protoporphyrin IX', 250], ['heme', 'heme', 310]];
  const cnt = {};
  ST.forEach(([k, name, y]) => {
    s('rect', { x: 30, y: y - 16, width: 190, height: 32, rx: 16, class: 'dv-hs ' + k }, bv);
    s('text', { x: 125, y: y + 4.5, 'text-anchor': 'middle', class: 't-s t-b' }, bv, name);
    cnt[k] = s('text', { x: 230, y: y + 4.5, class: 't-m t-b t-pen' }, bv, '');
  });
  const arrowT = [['δ-aminolevulinate synthase', '하나 = glycine 1 + succinyl CoA 1, − CO₂, − CoA', 75], ['porphobilinogen synthase', 'δ-aminolevulinate 2 → 1, − 2 H₂O', 145], ['고리 만들기', 'porphobilinogen 4 → 1, − 4 NH₄⁺, − 6 CO₂', 215], ['ferrochelatase', '+ Fe²⁺', 280]];
  arrowT.forEach(([n, sub, y]) => { s('path', { d: `M125 ${y - 15}V${y + 15}M119 ${y + 8}L125 ${y + 16}L131 ${y + 8}`, class: 's-ink' }, bv); s('text', { x: 137, y: y - 2, class: 't-s t-b' }, bv, n); s('text', { x: 137, y: y + 11, class: 't-s t-mute' }, bv, sub); });
  const ringG = s('g', {}, bv);

  const tl = tally(ui.root, [['gly', 'glycine'], ['suc', 'succinyl CoA'], ['co2', 'CO₂'], ['nh4', 'NH₄⁺'], ['heme', 'heme'], ['n', 'heme의 N']]);
  ui.say.after(tl.el);
  button(ui.ctl, 'δ-aminolevulinate synthase', () => r1(), 'btn sm');
  button(ui.ctl, 'porphobilinogen synthase', () => r2(), 'btn sm');
  button(ui.ctl, '고리 만들기', () => r3(), 'btn sm');
  button(ui.ctl, 'ferrochelatase', () => r4(), 'btn sm');
  button(ui.ctl, '처음으로', () => { Object.assign(st, { pick: null, gly: 0, suc: 0, co2: 0, nh4: 0, ala: 0, pbg: 0, ring: 0, heme: 0 }); say('처음으로 되돌렸어요.', true); draw(); }, 'btn ghost sm');

  parts([v], ui.info, Object.assign({}, Object.fromEntries(Object.entries(OUT).map(([k, [n, , d]]) => ['o-' + k, [n, d]])), Object.fromEntries(Object.keys(AA).map((k) => ['aa-' + k, [AA[k], `만드는 것: ${Object.values(OUT).filter((o) => o[1] === k).map((o) => o[0]).join(', ')}`]]))), '분자를 누르거나 마우스를 올리면 어떻게 만드는지 나와요.');

  function pick(k) { st.pick = st.pick === k ? null : k; if (st.pick) say(`${AA[k]}: ${Object.values(OUT).filter((o) => o[1] === k).map((o) => o[0]).join(', ')}`, true); draw(); }
  function r1() { st.gly += 1; st.suc += 1; st.co2 += 1; st.ala += 1; say(`δ-aminolevulinate synthase: glycine + succinyl CoA → δ-aminolevulinate + CoA + CO₂. 지금 δ-aminolevulinate ${st.ala}개.`, true); draw(); }
  function r2() { if (st.ala < 2) { say('porphobilinogen synthase는 δ-aminolevulinate 두 개를 이어 붙여요. 두 개가 있어야 해요.', true); return; } st.ala -= 2; st.pbg += 1; say(`δ-aminolevulinate 둘이 이어져 porphobilinogen(pyrrole 고리 하나)이 됐어요. 지금 porphobilinogen ${st.pbg}개.`, true); draw(); }
  function r3() { if (st.pbg < 4) { say(`porphobilinogen 네 개가 이어져야 고리 하나(tetrapyrrole)가 돼요. 지금 ${st.pbg}개예요.`, true); return; } st.pbg -= 4; st.ring += 1; st.nh4 += 4; st.co2 += 6; say('porphobilinogen 넷이 이어져 고리가 닫히고(NH₄⁺ 4개가 빠짐), 곁사슬을 다듬어(CO₂ 6개) protoporphyrin IX가 됐어요.', true); draw(); }
  function r4() { if (st.ring < 1) { say('ferrochelatase는 protoporphyrin IX에 Fe²⁺를 넣어요. 고리를 먼저 만들어 주세요.', true); return; } st.ring -= 1; st.heme += 1; say(`Fe²⁺가 들어가 heme이 됐어요. heme ${st.heme}개에 glycine ${st.gly}개, succinyl CoA ${st.suc}개를 썼어요. heme의 N 4개는 모두 glycine에서 왔어요.`, true); draw(); }

  function draw() {
    Object.entries(aG).forEach(([k, g]) => g.classList.toggle('on', st.pick === k));
    Object.entries(oG).forEach(([k, g]) => g.classList.toggle('on', !!st.pick && OUT[k][1] === st.pick));
    lines.forEach((p) => p.classList.toggle('on', !!st.pick && p.dataset.from === st.pick));
    txt(cnt.in, ''); txt(cnt.ala, st.ala ? `× ${st.ala}` : ''); txt(cnt.pbg, st.pbg ? `× ${st.pbg}` : ''); txt(cnt.ring, st.ring ? `× ${st.ring}` : ''); txt(cnt.heme, st.heme ? `× ${st.heme}` : '');
    ringG.textContent = '';
    for (let i = 0; i < st.pbg; i++) s('path', { d: pent(276 + (i % 4) * 22, 180, 9), class: 'dv-pent' }, ringG);
    tl.set('gly', st.gly, 'heme 하나에 8'); tl.set('suc', st.suc, 'heme 하나에 8'); tl.set('co2', st.co2); tl.set('nh4', st.nh4); tl.set('heme', st.heme); tl.set('n', st.heme ? 4 : 0, '모두 glycine에서');
    txt(ui.meta, `δ-aminolevulinate ${st.ala} · porphobilinogen ${st.pbg} · protoporphyrin IX ${st.ring} · heme ${st.heme}`);
  }
  function pent(cx, cy, r) { let d = ''; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); } return d + 'Z'; }
  draw();
  say('왼쪽에서 tyrosine을 눌러 보세요. 오른쪽에서는 δ-aminolevulinate synthase부터 눌러요.', true);
  return { destroy() {}, _st: st };
}

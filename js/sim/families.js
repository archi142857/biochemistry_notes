/* 24.2a 탄소 뼈대 6 family: 전구물질과 아미노산, 사람의 essential, 경로를 끄면 잃는 family, 맞혀 보기
   family(슬라이드 9 p.5 그림): 3-phosphoglycerate → serine → glycine, cysteine / phosphoenolpyruvate + erythrose 4-phosphate → phenylalanine, tyrosine, tryptophan
   / pyruvate → alanine, valine, leucine / ribose 5-phosphate → histidine / oxaloacetate → aspartate → asparagine, methionine, threonine(→ isoleucine), lysine
   / α-ketoglutarate → glutamate → glutamine, proline, arginine */
import { s, h, set, txt, card, pane, button, toggle, seg, sayer, tally, parts } from './kit.js';

const AA = {
  ser: ['serine', '3-phosphoglycerate에서 세 단계(oxidation, transamination, hydrolysis)예요. glycine과 cysteine의 재료예요.'],
  gly: ['glycine', 'serine의 곁사슬 탄소 하나를 tetrahydrofolate에 넘기면 glycine이에요(C3 → C2).'],
  cys: ['cysteine', '뼈대는 serine이고 황만 homocysteine(methionine에서)이 줘요. 사람에게 nonessential이지만 황은 methionine에서 와요.'],
  cho: ['chorismate', 'phosphoenolpyruvate 둘과 erythrose 4-phosphate 하나로 만든 C10이에요(shikimate를 거쳐). 아미노산이 아니라 세 aromatic amino acid의 갈림길이에요.'],
  phe: ['phenylalanine', 'chorismate → prephenate → phenylpyruvate → transamination. essential이에요.'],
  tyr: ['tyrosine', 'E. coli는 prephenate에서 바로 만들어요. 사람은 phenylalanine에 OH를 붙여(phenylalanine hydroxylase) 만들어서 nonessential이지만 phenylalanine이 있어야 해요.'],
  trp: ['tryptophan', 'chorismate + glutamine → anthranilate → … → indole, 마지막에 serine이 통째로 들어와요. essential이고 가장 복잡해요.'],
  ala: ['alanine', 'pyruvate에 glutamate의 아미노기를 transamination 한 번으로 붙여요. 한 단계예요.'],
  val: ['valine', 'pyruvate 두 개에서 만들어요. essential이에요.'],
  leu: ['leucine', 'valine 경로의 중간물질에 acetyl CoA를 더해 만들어요(뼈대는 pyruvate에서). essential이에요.'],
  his: ['histidine', 'ribose 5-phosphate(PRPP)에 ATP와 glutamine의 N을 더해 만들어요. essential이에요.'],
  asp: ['aspartate', 'oxaloacetate에 transamination 한 번이에요. 한 단계예요.'],
  asn: ['asparagine', 'aspartate + NH₄⁺ + ATP(acyl-adenylate 중간체)예요.'],
  met: ['methionine', 'aspartate에서 homoserine을 거쳐 만들고 황은 cysteine에서, methyl은 N5-methyl-THF에서 와요. essential이에요.'],
  thr: ['threonine', 'aspartate에서 homoserine을 거쳐 만들어요. essential이에요.'],
  lys: ['lysine', 'aspartate에서 aspartate semialdehyde를 거쳐 만들어요. essential이에요.'],
  ile: ['isoleucine', 'threonine(threonine deaminase로 α-ketobutyrate)과 pyruvate에서 만들어요. essential이에요. 조절은 24.3.'],
  glu: ['glutamate', 'α-ketoglutarate에 NH₄⁺(glutamate dehydrogenase)나 transamination으로 아미노기를 붙여요. 질소를 받고 나눠 주는 중심이에요.'],
  gln: ['glutamine', 'glutamate + NH₄⁺ + ATP(glutamine synthetase)예요.'],
  pro: ['proline', 'glutamate → glutamic γ-semialdehyde → 고리 닫기 → NADPH로 환원해요.'],
  arg: ['arginine', 'glutamate → ornithine → urea cycle → arginine. nonessential인데 단계가 많은 예외예요(1116 수업).'],
};
const ESS = ['his', 'ile', 'leu', 'lys', 'met', 'phe', 'thr', 'trp', 'val'];
/* 전구물질 줄: 이름, y, 필요한 경로, 사이 물질, 산물 */
const ROWS = [
  { k: '3pg', name: ['3-phosphoglycerate'], y: 50, need: ['gly'], mid: 'ser', aa: ['gly', 'cys'] },
  { k: 'pep', name: ['phosphoenolpyruvate', '+ erythrose 4-phosphate'], y: 110, need: ['gly', 'ppp'], mid: 'cho', aa: ['phe', 'tyr', 'trp'] },
  { k: 'pyr', name: ['pyruvate'], y: 170, need: ['gly'], aa: ['ala', 'val', 'leu'] },
  { k: 'r5p', name: ['ribose 5-phosphate'], y: 222, need: ['ppp'], aa: ['his'] },
  { k: 'oaa', name: ['oxaloacetate'], y: 280, need: ['gly', 'cac'], mid: 'asp', aa: ['asn', 'met', 'thr', 'lys'] },
  { k: 'akg', name: ['α-ketoglutarate'], y: 352, need: ['gly', 'cac'], mid: 'glu', aa: ['gln', 'pro', 'arg'] },
];
const PATHS = { gly: 'glycolysis', ppp: 'pentose phosphate pathway', cac: 'citric acid cycle' };
const HINT = {
  '3pg': 'glycolysis의 C3, 곁사슬에 OH나 SH가 있거나 곁사슬이 없는 것',
  pep: 'benzene 고리가 있는 aromatic amino acid',
  pyr: 'glycolysis의 끝, 곁사슬이 탄화수소인 것',
  r5p: 'pentose phosphate pathway의 C5, imidazole 고리',
  oaa: 'citric acid cycle의 C4, aspartate에서 갈라지는 것',
  akg: 'citric acid cycle의 C5, glutamate에서 갈라지는 것',
};
const NOTES = [
  'family와 전구물질은 슬라이드 9 p.5 그림 그대로예요. isoleucine은 threonine에서 가지만 탄소 일부는 pyruvate에서 와요(24.3 threonine deaminase).',
  'essential 9개(histidine, isoleucine, leucine, lysine, methionine, phenylalanine, threonine, tryptophan, valine)는 교과서 기준이에요. 슬라이드 p.11 요약의 nonessential 11개 목록에는 methionine이 들어 있고 tyrosine이 빠져 있는데, 답안은 교과서 기준(tyrosine nonessential, methionine essential)으로 써요.',
  'nonessential은 대부분 짧고 간단한 반응이고 essential은 단계가 많아요(슬라이드 p.6). arginine은 nonessential인데 urea cycle까지 거치는 예외예요.',
  '경로를 끄면: 포도당만 먹는 세포라고 놓았어요. citric acid cycle의 탄소도 glycolysis의 pyruvate(acetyl CoA와 oxaloacetate 보충)에서 오므로 glycolysis를 끄면 oxaloacetate와 α-ketoglutarate family도 만들 수 없어요(문제 2: 아미노산 합성은 당 분해와 강하게 연결).',
];

export function mount(root) {
  const ui = card(root, {
    title: '탄소 뼈대 6 family',
    lead: '전구물질이나 아미노산을 눌러 보세요. ‘사람’으로 바꾸면 만들지 못하는 essential amino acid가 보이고, glycolysis, pentose phosphate pathway, citric acid cycle을 끄면 어느 family가 탄소 뼈대를 잃는지 보여요. ‘맞혀 보기’에서는 아미노산을 하나 골라 전구물질 줄을 눌러요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { org: 'eco', on: { gly: true, ppp: true, cac: true }, mode: 'map', pick: null, got: {}, tries: 0, right: 0 };

  const A = pane(ui.stage, '전구물질과 아미노산', '0 0 640 390', '탄소 뼈대 family 지도');
  const v = A.svg;
  /* 경로 알약 */
  const pill = {};
  const PILL = { gly: [26, 152, 'glycolysis'], ppp: [200, 46, 'pentose phosphate'], cac: [262, 112, 'citric acid cycle'] };
  Object.entries(PILL).forEach(([k, [y, hgt, label]]) => {
    const g = s('g', { class: 'fa-pw ' + k, 'data-part': 'pw-' + k, tabindex: 0, role: 'button', 'aria-label': PATHS[k] + ' 켜고 끄기' }, v);
    s('rect', { x: 10, y, width: 82, height: hgt, rx: 14, class: 'pk' }, g);
    const words = label.split(' ');
    words.forEach((w, i) => s('text', { x: 51, y: y + hgt / 2 + 4 + (i - (words.length - 1) / 2) * 13, 'text-anchor': 'middle', class: 't-s t-b' }, g, w));
    g.addEventListener('click', () => flip(k));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(k); } });
    pill[k] = g;
  });
  /* 연결선 */
  const links = [];
  const link = (k, d) => { const p = s('path', { d, class: 'fa-ln ' + k }, v); links.push([k, p]); };
  link('gly', 'M92 50H108'); link('gly', 'M92 104H108'); link('gly', 'M92 170H108');
  link('ppp', 'M92 216H100V118H108'); link('ppp', 'M92 222H108');
  link('cac', 'M92 280H108'); link('cac', 'M92 352H108');
  /* 줄 */
  const rowG = {}, chips = {}, nodes = {};
  const W = (k) => 12 + AA[k][0].length * 6.1;
  ROWS.forEach((r) => {
    const g = s('g', { class: 'fa-row', 'data-row': r.k }, v);
    const hit = s('rect', { x: 104, y: r.y - 24, width: 532, height: 48, rx: 12, class: 'fa-hit' }, g);
    const nd = s('g', { class: 'fa-pre', 'data-part': 'pre-' + r.k }, g);
    const hh = r.name.length > 1 ? 34 : 26;
    s('rect', { x: 108, y: r.y - hh / 2, width: 142, height: hh, rx: 10, class: 'pk' }, nd);
    r.name.forEach((t, i) => s('text', { x: 179, y: r.y + 4 + (i - (r.name.length - 1) / 2) * 14, 'text-anchor': 'middle', class: 't-s t-b' }, nd, t));
    nodes[r.k] = nd;
    let x = 262;
    const chip = (k, cx, cy, sub) => {
      const c = s('g', { class: 'fa-aa' + (k === 'cho' ? ' mid' : '') + (sub ? ' sub' : ''), 'data-part': 'aa-' + k, 'data-aa': k }, g);
      s('rect', { x: cx, y: cy - 12, width: W(k), height: 24, rx: 12, class: 'pk' }, c);
      s('text', { x: cx + W(k) / 2, y: cy + 4, 'text-anchor': 'middle', class: 't-s t-b' }, c, AA[k][0]);
      s('text', { x: cx + W(k) / 2, y: cy + 4, 'text-anchor': 'middle', class: 't-s t-b fa-q' }, c, '?');
      chips[k] = c; return cx + W(k);
    };
    s('path', { d: `M250 ${r.y}H260`, class: 'fa-ar' }, g);
    if (r.mid) {
      const e = chip(r.mid, x, r.y);
      s('path', { d: `M${e} ${r.y}H${e + 14}`, class: 'fa-ar' }, g);
      x = e + 16;
    }
    s('rect', { x: x - 4, y: r.y - 17, width: 0, height: 34, rx: 16, class: 'fa-tray' }, g);
    const x0 = x;
    r.aa.forEach((k) => {
      const e = chip(k, x, r.y);
      if (k === 'thr') { s('path', { d: `M${x + W(k) / 2} ${r.y + 12}V${r.y + 22}`, class: 'fa-ar' }, g); chip('ile', x + W(k) / 2 - W('ile') / 2, r.y + 34, true); }
      x = e + 6;
    });
    set(g.querySelector('.fa-tray'), { width: x - x0 + 2 });
    g.addEventListener('click', () => rowClick(r));
    rowG[r.k] = g;
  });
  // 사람: phenylalanine → tyrosine
  const pt = s('g', { class: 'fa-pt' }, v);
  { const a = chips.phe.querySelector('rect'), b = chips.tyr.querySelector('rect'); const ax = +a.getAttribute('x') + W('phe') / 2, bx = +b.getAttribute('x') + W('tyr') / 2; s('path', { d: `M${ax} 97C${ax} 82 ${bx} 82 ${bx} 95M${bx - 5} 89L${bx} 96L${bx + 5} 89`, class: 'fa-ptl' }, pt); s('text', { x: (ax + bx) / 2, y: 80, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, pt, '사람: phenylalanine hydroxylase'); }
  const leg = s('text', { x: 104, y: 384, class: 't-s t-mute' }, v, '');

  const tl = tally(ui.root, [['ok', '만들 수 있는 아미노산'], ['ess', 'essential (사람)'], ['lost', '탄소 뼈대를 잃은 것'], ['quiz', '맞혀 보기']]);
  ui.say.after(tl.el);

  seg(ui.ctl, [['eco', 'E. coli'], ['human', '사람']], st.org, (x) => { st.org = x; say(x === 'human' ? '사람: 9개(빨간 점선)는 만들 효소가 없어 먹어야 해요. tyrosine은 phenylalanine에서, cysteine의 황은 methionine에서 와요.' : 'E. coli(대부분의 미생물): 20개를 모두 만들어요.', true); draw(); }, '생물');
  const tg = {};
  Object.keys(PATHS).forEach((k) => { tg[k] = toggle(ui.ctl, PATHS[k], true, () => flip(k, true)); });
  const modeSeg = seg(ui.ctl, [['map', '지도'], ['quiz', '맞혀 보기']], st.mode, (x) => { setMode(x); }, '보기');
  const tray = h('div', { class: 'fa-tray-h' }, ui.ctl);
  const tbtn = {};
  const order = Object.keys(AA).filter((k) => k !== 'cho').sort(() => 0.5 - Math.random());
  order.forEach((k) => { const b = button(tray, AA[k][0], () => pick(k), 'chip'); tbtn[k] = b; });
  button(ui.ctl, '처음으로', () => { st.org = 'eco'; st.on = { gly: true, ppp: true, cac: true }; Object.values(tg).forEach((t) => t.set(true)); st.got = {}; st.tries = 0; st.right = 0; st.pick = null; setMode('map'); modeSeg.set('map'); say('처음 모습으로 되돌렸어요.', true); draw(); }, 'btn ghost sm');

  const pk = parts([v], ui.info, Object.assign(
    Object.fromEntries(Object.entries(AA).map(([k, [n, d]]) => ['aa-' + k, () => (st.mode === 'quiz' && k !== 'cho' && !st.got[k] ? null : [n, d + (ESS.includes(k) ? ' (사람: essential)' : '')])])),
    Object.fromEntries(ROWS.map((r) => ['pre-' + r.k, [r.name.join(' '), `${r.need.map((x) => PATHS[x]).join(', ')}에서 와요. 이 family: ${[r.mid, ...r.aa].filter((x) => x && x !== 'cho').map((x) => AA[x][0]).join(', ')}${r.k === 'oaa' ? ', isoleucine' : ''}.`]])),
    { 'pw-gly': ['glycolysis', '3-phosphoglycerate, phosphoenolpyruvate, pyruvate를 줘요. 누르면 끄고 켜요.'], 'pw-ppp': ['pentose phosphate pathway', 'ribose 5-phosphate와 erythrose 4-phosphate를 줘요. 누르면 끄고 켜요.'], 'pw-cac': ['citric acid cycle', 'oxaloacetate와 α-ketoglutarate를 줘요. 누르면 끄고 켜요.'] },
  ), '전구물질이나 아미노산을 누르면 어떻게 만드는지 나와요.');

  const avail = (r) => r.need.every((x) => st.on[x]);
  const members = (r) => [r.mid, ...r.aa, ...(r.k === 'oaa' ? ['ile'] : [])].filter((x) => x && x !== 'cho');
  /* 스스로 만들던 것 중 탄소 뼈대를 잃은 것. 사람은 essential을 원래 먹고, tyrosine은 먹은 phenylalanine에서 만든다 */
  const lostList = () => ROWS.filter((r) => !avail(r)).flatMap(members).filter((k) => st.org !== 'human' || (!ESS.includes(k) && k !== 'tyr'));
  const rowOf = (k) => ROWS.find((r) => r.mid === k || r.aa.includes(k) || (k === 'ile' && r.k === 'oaa'));
  function flip(k, fromToggle) {
    st.on[k] = fromToggle ? tg[k].on : !st.on[k];
    if (!fromToggle) tg[k].set(st.on[k]);
    const lost = lostList();
    const human = st.org === 'human' ? ' (사람: essential은 원래 먹고, tyrosine은 먹은 phenylalanine에서 만들어요)' : '';
    if (!st.on[k]) say(`${PATHS[k]}를 껐어요. 탄소 뼈대를 받지 못해 만들 수 없게 된 아미노산: ${lost.length ? lost.map((x) => AA[x][0]).join(', ') : '없음'}${human}.${k === 'gly' ? ' glycolysis가 없으면 pyruvate가 없어 citric acid cycle의 탄소도 채우지 못해요.' : ''}`, true);
    else say(`${PATHS[k]}를 켰어요.${lost.length ? ' 아직 만들 수 없는 아미노산: ' + lost.map((x) => AA[x][0]).join(', ') + '.' : ' 탄소 뼈대가 모두 돌아왔어요.'}`, true);
    draw();
  }
  function setMode(x) {
    st.mode = x; st.pick = null;
    root.classList.toggle('fa-quiz', x === 'quiz');
    if (x === 'quiz') say('아래에서 아미노산을 하나 고른 뒤, 그 아미노산의 탄소 뼈대가 오는 전구물질 줄을 눌러 보세요.', true);
    draw();
  }
  function pick(k) { if (st.mode !== 'quiz' || st.got[k]) return; st.pick = k; say(`${AA[k][0]}: 어느 전구물질에서 올까요? 줄을 눌러 보세요.`, true); draw(); }
  function rowClick(r) {
    if (st.mode !== 'quiz') return;
    if (!st.pick) { say('먼저 아래에서 아미노산을 하나 골라 주세요.', true); return; }
    const k = st.pick, home = rowOf(k);
    st.tries += 1;
    if (home === r) {
      st.got[k] = true; st.right += 1; st.pick = null;
      const left = order.filter((x) => !st.got[x]).length;
      say(`맞아요. ${AA[k][0]}: ${AA[k][1]}${left ? ` 남은 것 ${left}개.` : ` 20개를 모두 놓았어요. ${st.tries}번 만에 맞혔어요.`}`, true);
    } else say(`${AA[k][0]}은(는) ${r.name.join(' ')}에서 오지 않아요. 힌트: ${HINT[home.k]}.`, true);
    draw();
  }

  function draw() {
    const human = st.org === 'human';
    const lostK = lostList();
    let ok = 0;
    ROWS.forEach((r) => {
      const a = avail(r);
      rowG[r.k].classList.toggle('off', !a);
      [r.mid, ...r.aa, ...(r.k === 'oaa' ? ['ile'] : [])].filter(Boolean).forEach((k) => {
        const c = chips[k];
        const ess = human && ESS.includes(k);
        c.classList.toggle('ess', ess);
        c.classList.toggle('keep', human && k === 'tyr' && !a);
        c.classList.toggle('hide', st.mode === 'quiz' && k !== 'cho' && !st.got[k]);
        if (k !== 'cho' && !ess && !lostK.includes(k)) ok += 1;
      });
    });
    const lost = lostK.length;
    links.forEach(([k, p]) => p.classList.toggle('off', !st.on[k]));
    Object.entries(pill).forEach(([k, g]) => g.classList.toggle('off', !st.on[k]));
    pt.style.display = human && st.mode === 'map' ? '' : 'none';
    Object.entries(tbtn).forEach(([k, b]) => { b.classList.toggle('done', !!st.got[k]); b.setAttribute('aria-pressed', String(st.pick === k)); });
    txt(leg, human ? '빨간 점선: 사람은 만들지 못해 먹어야 하는 essential amino acid 9개' : st.mode === 'quiz' ? '?: 아직 놓지 않은 아미노산' : '굵은 상자는 전구물질, 둥근 칸은 아미노산이에요');
    tl.set('ok', ok, human ? '사람이 만들 수 있는 것' : '20개 중');
    tl.set('ess', human ? ESS.length : 0, human ? '먹어야 함' : 'E. coli는 0');
    tl.set('lost', lost, lost ? '경로를 꺼서' : '');
    tl.set('quiz', `${st.right}/20`, st.tries ? `${st.tries}번 시도` : '');
    pk.refresh();
  }
  draw();
  say('전구물질 상자나 아미노산을 눌러 보세요.', true);
  return { destroy() {}, _st: st };
}

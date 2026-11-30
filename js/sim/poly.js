/* 28.1a, 28.1b DNA polymerase: template를 보고 dNTP를 3′ 끝에 하나씩
   - 맞는 짝: 3′-OH가 dNTP의 α-phosphate를 공격 → phosphodiester bond + PPi
   - 틀린 짝: proofreading(3′ → 5′ exonuclease)이 켜져 있으면 잘라냄, 꺼져 있으면 남음
   - 5′ 끝에 붙이기: 막음(고에너지 결합이 없는 쪽)
   - variant primer: primer가 없으면 시작할 수 없음 → primase가 RNA primer */
import { s, h, set, txt, loop, card, pane, button, toggle, sayer, tally, movers, token, REDUCED } from './kit.js';

const TEMPLATE = 'TACCGGATTCAGCTAG'; // 3′ → 5′, 왼쪽에서 오른쪽
const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
const NOTES = [
  'DNA polymerase는 dNTP를 사슬의 3′ 끝에 하나씩 붙이고, template와 짝을 이룬 3′-OH primer가 있어야 시작해요. RNA polymerase는 primer 없이 시작할 수 있어 primase가 RNA primer를 깔아요(슬라이드 10 p.3).',
  '방향: 자라는 사슬의 3′-OH가 들어오는 dNTP의 α-phosphate를 공격하고 pyrophosphate(PPi)가 떨어져요. 고에너지 결합을 들어오는 dNTP가 가져오므로 5′ → 3′ 합성은 ΔG < 0이고, PPi가 pyrophosphatase로 2 Pi가 되어 더 되돌아가지 않아요. 1125 수업: 방향의 이유는 ΔG로 설명해야 해요.',
  '반대 방향(3′ → 5′)이라면 사슬 끝에 triphosphate가 있어야 해요. 그러면 proofreading으로 틀린 염기를 잘라냈을 때 다시 이을 에너지가 없어요(교과서). 그림의 5′ 끝은 phosphate 하나뿐이라 붙일 수 없어요.',
  'proofreading: Pol III의 ε subunit(Pol I도)이 3′ → 5′ exonuclease로 방금 붙인 틀린 염기를 떼고 다시 합성해요(슬라이드 p.9, p.14).',
  '염기쌍: A–T 수소결합 2개, G–C 3개(슬라이드 p.3). RNA에는 T 대신 U가 들어가요.',
];

export function mount(root, variant) {
  const prim = variant === 'primer';
  const ui = card(root, {
    title: prim ? 'primer가 있어야 시작해요: primase와 RNA primer' : 'DNA polymerase: 3′ 끝에만, 5′ → 3′로',
    lead: prim ? 'template만 있는 상태예요. dNTP를 눌러 보고, 시작할 수 없으면 primase로 RNA primer를 깔아 보세요. 그다음 template를 보고 맞는 dNTP를 하나씩 넣어요.' : 'template(위, 3′ → 5′)를 보고 맞는 dNTP를 눌러 새 가닥(아래)의 3′ 끝에 붙여 보세요. 틀린 것을 넣거나 5′ 끝에 붙이려고 해 보고, proofreading을 켜고 꺼 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  const init = () => Object.assign(st, { strand: prim ? [] : [['A', 'dna'], ['T', 'dna'], ['G', 'dna']], pr: st.pr === undefined ? true : st.pr, added: 0, ppi: 0, exo: 0, err: 0, busy: false });
  init();

  const A = pane(ui.stage, 'template와 새 가닥', '0 0 460 300', 'template와 새로 만드는 가닥');
  const v = A.svg;
  const X0 = 40, DX = 24, YT = 74, YN = 126;
  s('text', { x: X0 - 18, y: YT + 5, 'text-anchor': 'middle', class: 't-s t-b' }, v, '3′');
  s('text', { x: X0 + DX * TEMPLATE.length + 4, y: YT + 5, class: 't-s t-b' }, v, '5′');
  s('text', { x: 230, y: 30, 'text-anchor': 'middle', class: 't-s t-mute' }, v, 'template (3′ → 5′)');
  TEMPLATE.split('').forEach((b, i) => { const g = s('g', { class: 'po-b ' + b }, v); s('rect', { x: X0 + i * DX - 10, y: YT - 12, width: 20, height: 24, rx: 5 }, g); s('text', { x: X0 + i * DX, y: YT + 5, 'text-anchor': 'middle', class: 't-s t-b' }, g, b); });
  s('path', { d: `M${X0 - 10} ${YT - 16}H${X0 + DX * (TEMPLATE.length - 1) + 10}`, class: 'po-bb' }, v);
  const newG = s('g', {}, v), fly = s('g', {}, v);
  const end5 = s('text', { x: 0, y: YN + 5, 'text-anchor': 'middle', class: 't-s t-b' }, v, '5′');
  const oh = s('g', { class: 'po-oh' }, v); s('rect', { x: -15, y: -10, width: 30, height: 20, rx: 10 }, oh); s('text', { y: 4, 'text-anchor': 'middle', class: 't-s t-b' }, oh, '3′-OH');
  const pol = s('g', { class: 'po-pol' }, v); s('ellipse', { cx: 0, cy: 0, rx: 34, ry: 46 }, pol); s('text', { y: 4, 'text-anchor': 'middle', class: 't-s t-b' }, pol, 'pol');
  const msgT = s('text', { x: 230, y: 196, 'text-anchor': 'middle', class: 't-s t-b' }, v, '');

  s('text', { x: 230, y: 236, 'text-anchor': 'middle', class: 't-s t-b' }, v, '사슬의 3′-OH + dNTP → phosphodiester bond + PPi → 2 Pi');
  s('text', { x: 300, y: 222, 'text-anchor': 'middle', class: 't-s t-mute' }, v, 'pyrophosphatase');
  const dgR = s('rect', { x: 90, y: 250, width: 280, height: 40, rx: 12, class: 'po-dg' }, v);
  const dgT = s('text', { x: 230, y: 268, 'text-anchor': 'middle', class: 't-s t-b' }, v, '5′ → 3′: ΔG < 0');
  const dgT2 = s('text', { x: 230, y: 283, 'text-anchor': 'middle', class: 't-s t-mute' }, v, '들어오는 dNTP가 에너지를 가져와요');
  const tl = tally(ui.root, [['added', '붙인 nucleotide'], ['ppi', 'PPi'], ['exo', 'proofreading으로 뗌'], ['err', '남은 오류']]);
  ui.say.after(tl.el);
  const dg = h('div', { class: 'po-ctl' }, ui.ctl);
  ['A', 'T', 'G', 'C'].forEach((b) => button(dg, `d${b}TP`, () => add(b), 'btn sm po-n ' + b));
  button(ui.ctl, '5′ 끝에 붙이기', () => five(), 'btn ghost sm');
  if (prim) button(ui.ctl, 'primase: RNA primer 깔기', () => primase(), 'btn sm');
  toggle(ui.ctl, 'proofreading (3′ → 5′ exonuclease)', st.pr, (on) => { st.pr = on; say(on ? 'proofreading을 켰어요. 틀린 염기를 넣으면 3′ → 5′ exonuclease가 떼어 내요.' : 'proofreading을 껐어요. 틀린 염기가 그대로 남아요.', true); });
  button(ui.ctl, '처음으로', () => { init(); mv.clear(); fly.textContent = ''; say('처음 모습으로 되돌렸어요.', true); draw(); }, 'btn ghost sm');

  const next = () => st.strand.length;
  function add(b) {
    if (st.busy) return;
    if (!st.strand.length) { say('3′-OH가 있는 primer가 없어 DNA polymerase가 시작할 수 없어요. RNA polymerase처럼 primer 없이 시작하는 효소(primase)가 RNA primer를 먼저 깔아야 해요.', true); shake(); return; }
    const i = next();
    if (i >= TEMPLATE.length) { say('template 끝까지 왔어요.', true); return; }
    const right = PAIR[TEMPLATE[i]] === b;
    st.busy = true;
    const x = X0 + i * DX;
    const t = token(fly, b, 'po-tok ' + b, x, 176, 10);
    mv.add(t, [x, 176], [x, YN], 0.4, { done: () => {
      t.remove();
      st.strand.push([b, right ? 'dna' : 'bad']); st.added += 1; st.ppi += 1;
      const p = token(fly, 'PPi', 'po-ppi', x, YN, 11); mv.add(p, [x, YN], [x + 34, 180], 0.6, { fade: true });
      if (right) { say(`${b}: template의 ${TEMPLATE[i]}와 짝이에요(${b === 'A' || b === 'T' ? 'A–T 수소결합 2개' : 'G–C 수소결합 3개'}). 3′-OH가 d${b}TP의 α-phosphate를 공격해 phosphodiester bond가 생기고 PPi가 떨어졌어요.`, true); st.busy = false; draw(); return; }
      draw();
      if (st.pr) {
        say(`${b}는 template의 ${TEMPLATE[i]}와 짝이 아니에요. polymerase가 멈추고 3′ → 5′ exonuclease가 방금 붙인 것을 떼어 내요.`, true);
        setTimeout(() => { const g = st.strand.pop(); st.exo += 1; const q = token(fly, g[0], 'po-tok bad', X0 + i * DX, YN, 10); mv.add(q, [X0 + i * DX, YN], [X0 + i * DX - 40, 186], 0.6, { fade: true }); st.busy = false; draw(); kick(); }, REDUCED ? 0 : 650);
      } else { st.err += 1; say(`${b}는 template의 ${TEMPLATE[i]}와 짝이 아닌데 proofreading이 없어 그대로 남았어요(오류). 다음 복제에서 돌연변이가 돼요.`, true); st.busy = false; draw(); }
    } });
    kick();
  }
  function five() {
    if (!st.strand.length) { say('새 가닥이 아직 없어요.', true); return; }
    say('5′ 끝에는 phosphate 하나뿐이라 고에너지 결합이 없어 dNTP를 이을 수 없어요. 반대 방향으로 이으려면 사슬 끝에 triphosphate가 있어야 하는데, 그러면 틀린 염기를 잘라냈을 때 다시 이을 에너지가 없어요. 그래서 합성은 늘 5′ → 3′예요.', true);
    txt(dgT, '3′ → 5′: 이을 에너지 없음'); txt(dgT2, '사슬 5′ 끝은 phosphate 하나뿐'); dgR.classList.add('no');
    setTimeout(() => { txt(dgT, '5′ → 3′: ΔG < 0'); txt(dgT2, '들어오는 dNTP가 에너지를 가져와요'); dgR.classList.remove('no'); }, 2600);
    shake();
  }
  function primase() {
    if (st.strand.length) { say('이미 사슬이 있어요. primer는 처음 시작할 때 한 번 깔아요.', true); return; }
    st.strand = TEMPLATE.slice(0, 4).split('').map((b) => [b === 'A' ? 'U' : PAIR[b], 'rna']);
    say('primase가 template에 맞춰 RNA primer 4개(AUGG)를 깔았어요. RNA 합성은 primer가 필요 없어요. 이제 3′-OH가 생겨 DNA polymerase가 이어 붙일 수 있어요. RNA primer는 나중에 Pol I이 지우고 DNA로 바꿔요.', true);
    draw();
  }
  function shake() { pol.classList.remove('bad'); void pol.getBoundingClientRect(); pol.classList.add('bad'); }
  function draw() {
    newG.textContent = '';
    st.strand.forEach(([b, kind], i) => { const g = s('g', { class: 'po-b ' + b + ' ' + kind }, newG); s('rect', { x: X0 + i * DX - 10, y: YN - 12, width: 20, height: 24, rx: 5 }, g); s('text', { x: X0 + i * DX, y: YN + 5, 'text-anchor': 'middle', class: 't-s t-b' }, g, b); if (i) s('path', { d: `M${X0 + i * DX - 14} ${YN + 16}H${X0 + i * DX - 10}`, class: 'po-bb2' }, newG); });
    const n = st.strand.length;
    if (n) {
      s('path', { d: `M${X0 - 10} ${YN + 16}H${X0 + (n - 1) * DX + 10}`, class: 'po-bb' }, newG);
      for (let i = 0; i < n; i++) s('path', { d: `M${X0 + i * DX} ${YT + 12}V${YN - 12}`, class: 'po-hb' + (st.strand[i][1] === 'bad' ? ' bad' : '') }, newG);
    }
    set(end5, { x: X0 - 18 }); end5.style.display = n ? '' : 'none';
    oh.style.display = n ? '' : 'none'; set(oh, { transform: `translate(${X0 + (n - 1) * DX} ${YN + 34})` });
    set(pol, { transform: `translate(${X0 + Math.max(0, n) * DX} ${(YT + YN) / 2})` });
    txt(msgT, n ? (n >= TEMPLATE.length ? 'template 끝' : `다음 template 염기: ${TEMPLATE[n]} → 짝은 ${PAIR[TEMPLATE[n]]}`) : 'primer 없음: 3′-OH가 없어요');
    tl.set('added', st.added, `가닥 길이 ${n}`); tl.set('ppi', st.ppi, '하나에 1'); tl.set('exo', st.exo, st.pr ? '켜짐' : '꺼짐'); tl.set('err', st.strand.filter((x) => x[1] === 'bad').length);
    txt(ui.meta, `새 가닥 5′-${st.strand.map((x) => x[0]).join('')}-3′ · primer: ${st.strand.some((x) => x[1] === 'rna') ? 'RNA' : n ? 'DNA' : '없음'}`);
  }
  lp = loop(root, (dt) => mv.tick(dt));
  draw();
  say(prim ? 'dATP를 눌러 보세요. primer가 없으면 어떻게 될까요?' : `다음 template 염기는 ${TEMPLATE[3]}예요. 짝이 되는 dNTP를 눌러 보세요.`, true);
  return { destroy() { lp.stop(); }, _st: st };
}

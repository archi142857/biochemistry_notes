/* 16.1e fructose와 galactose가 glycolysis로 들어가는 길: 효소를 골라 분자를 바꾸고, 어느 단계로 합류하는지 보기
   간의 fructose: fructokinase → fructose 1-phosphate aldolase → triose kinase(+ triose phosphate isomerase) → glyceraldehyde 3-phosphate
   근육과 지방조직의 fructose: hexokinase → fructose 6-phosphate(3단계로)
   galactose: galactokinase → galactose 1-phosphate uridylyl transferase → UDP-galactose 4-epimerase → phosphoglucomutase → glucose 6-phosphate */
import { s, h, txt, card, pane, seg, button, sayer, tally, josa } from './kit.js';

const P = {
  liver: { name: 'fructose (간)', init: ['fructose', 'ATP', 'ATP'], join: 6, steps: [
    ['fructokinase', ['fructose', 'ATP'], ['fructose 1-phosphate', 'ADP'], 'fructokinase가 fructose의 C1에 인산을 붙였어요.'],
    ['fructose 1-phosphate aldolase', ['fructose 1-phosphate'], ['dihydroxyacetone phosphate', 'glyceraldehyde'], 'fructose 1-phosphate aldolase가 C6를 C3 둘로 쪼갰어요.'],
    ['triose kinase', ['glyceraldehyde', 'ATP'], ['glyceraldehyde 3-phosphate', 'ADP'], 'triose kinase가 glyceraldehyde에 인산을 붙였어요.'],
    ['triose phosphate isomerase', ['dihydroxyacetone phosphate'], ['glyceraldehyde 3-phosphate'], 'triose phosphate isomerase가 dihydroxyacetone phosphate를 glyceraldehyde 3-phosphate로 바꿨어요. glycolysis 6단계로 들어가요.'],
  ] },
  muscle: { name: 'fructose (근육, 지방조직)', init: ['fructose', 'ATP'], join: 3, steps: [
    ['hexokinase', ['fructose', 'ATP'], ['fructose 6-phosphate', 'ADP'], 'hexokinase가 fructose의 C6에 인산을 붙여 fructose 6-phosphate가 됐어요. glycolysis 3단계로 들어가요.'],
  ] },
  gal: { name: 'galactose', init: ['galactose', 'ATP', 'UDP-glucose'], join: 2, steps: [
    ['galactokinase', ['galactose', 'ATP'], ['galactose 1-phosphate', 'ADP'], 'galactokinase가 galactose의 C1에 인산을 붙였어요(trapping).'],
    ['galactose 1-phosphate uridylyl transferase', ['galactose 1-phosphate', 'UDP-glucose'], ['UDP-galactose', 'glucose 1-phosphate'], 'transferase가 UDP-glucose의 UMP를 galactose 1-phosphate에 옮겨 UDP-galactose와 glucose 1-phosphate가 생겼어요.'],
    ['UDP-galactose 4-epimerase', ['UDP-galactose'], ['UDP-glucose'], 'epimerase가 C4의 OH를 뒤집어(입체 반전) UDP-glucose를 다시 만들었어요. 다음 galactose에 또 써요.'],
    ['phosphoglucomutase', ['glucose 1-phosphate'], ['glucose 6-phosphate'], 'phosphoglucomutase가 인산을 C1에서 C6로 옮겼어요(위치 이동). glycolysis 2단계로 들어가요.'],
  ] },
};
const ALL = ['fructokinase', 'hexokinase', 'fructose 1-phosphate aldolase', 'triose kinase', 'triose phosphate isomerase', 'galactokinase', 'galactose 1-phosphate uridylyl transferase', 'UDP-galactose 4-epimerase', 'phosphoglucomutase', 'phosphoglucose isomerase'];
const GLY = ['1 glucose', '2 glucose 6-phosphate', '3 fructose 6-phosphate', '4 fructose 1,6-bisphosphate', '5 dihydroxyacetone phosphate', '6 glyceraldehyde 3-phosphate'];
const NOTES = [
  '경로와 효소 이름은 수업 카드 그대로예요. 수업 예고: “glycolysis는 glucose로 시작하는데 fructose와 galactose는 어떻게 쓰이나.” 효소 이름이 답의 핵심이에요.',
  '함정: epimerase와 mutase를 헷갈리지 마세요. epimerase(UDP-galactose 4-epimerase)는 입체를 뒤집고, mutase(phosphoglucomutase)는 위치를 옮겨요. galactose 길에서 UDP-glucose는 다시 만들어져 계속 쓰여요.',
  '교과서: 간의 fructose는 triose phosphate로 들어와 조절점인 phosphofructokinase를 거치지 않아요. 근육과 지방조직은 hexokinase로 fructose 6-phosphate를 만들어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'fructose와 galactose가 glycolysis로 들어가는 길',
    lead: '당을 고르고 효소를 순서대로 눌러 glycolysis까지 보내 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { p: 'liver', c: [], k: 0, wrong: 0, done: false, atp: 0 };
  const reset = () => { Object.assign(st, { c: P[st.p].init.slice(), k: 0, wrong: 0, done: false, atp: 0 }); };
  reset();
  const A = pane(ui.stage, '지금 있는 분자와 glycolysis', '0 0 600 260', '당이 들어가는 길');
  const v = A.svg;
  const molG = s('g', {}, v), glyG = s('g', {}, v);
  const pal = h('div', { class: 'gl-pal' }, ui.stage);
  const tl = tally(ui.root, [['step', '단계'], ['atp', 'ATP 씀'], ['join', '합류'], ['wrong', '잘못 고름']]);
  ui.say.after(tl.el);
  seg(ui.ctl, Object.entries(P).map(([k, p]) => [k, p.name]), 'liver', (x) => { st.p = x; reset(); draw(); say(`${P[x].name}: 첫 효소를 골라 보세요.`, true); }, '당');
  button(ui.ctl, '처음으로', () => { reset(); draw(); say('처음으로 되돌렸어요.', true); }, 'btn ghost sm');
  const order = ALL.slice().sort(() => Math.random() - 0.5);
  order.forEach((e) => { const b = h('button', { class: 'chip gl-e', type: 'button' }, pal, e); b.addEventListener('click', () => pick(e)); });
  function has(need) { const l = st.c.slice(); return need.every((m) => { const i = l.indexOf(m); if (i < 0) return false; l.splice(i, 1); return true; }); }
  function pick(e) {
    const p = P[st.p];
    if (st.done) { say('이미 glycolysis로 들어갔어요. 다른 당을 골라 보세요.', true); return; }
    const stp = p.steps.find((x) => x[0] === e);
    if (!stp) { st.wrong += 1; say(e === 'phosphoglucose isomerase' ? 'phosphoglucose isomerase는 glucose 6-phosphate를 fructose 6-phosphate로 바꾸는 glycolysis 2단계 효소예요. 이 길에는 없어요.' : `${e}는 ${Object.values(P).find((q) => q.steps.some((x) => x[0] === e)).name}의 효소예요.`, true); draw(); return; }
    if (!has(stp[1])) { st.wrong += 1; const need = stp[1].filter((m) => !st.c.includes(m)); const ls = need.length ? need : stp[1]; say(`${e}${josa(e, '이가')} 일하려면 ${ls.join(', ')}${josa(ls[ls.length - 1], '이가')} 있어야 해요.`, true); draw(); return; }
    stp[1].forEach((m) => st.c.splice(st.c.indexOf(m), 1)); stp[2].forEach((m) => st.c.push(m));
    if (stp[1].includes('ATP')) st.atp += 1;
    st.k += 1;
    st.done = st.k >= p.steps.length;
    say(stp[3], true);
    draw();
  }
  function draw() {
    const p = P[st.p];
    molG.textContent = '';
    let x = 20, y = 40;
    st.c.forEach((m) => {
      const w = Math.max(48, m.length * 7 + 18);
      if (x + w > 380) { x = 20; y += 34; }
      const g = s('g', { class: 'sh-m' + (/phosphate|UDP/.test(m) ? ' red' : '') }, molG);
      s('rect', { x, y: y - 12, width: w, height: 24, rx: 12 }, g); s('text', { x: x + w / 2, y: y + 4, 'text-anchor': 'middle', class: 't-s t-b' }, g, m);
      x += w + 8;
    });
    glyG.textContent = '';
    s('text', { x: 400, y: 24, class: 't-s t-b t-mute' }, glyG, 'glycolysis (단계와 그 기질)');
    GLY.forEach((t, i) => {
      const on = st.done && p.join === i + 1;
      const g = s('g', { class: 'su-g' + (on ? ' on' : '') }, glyG);
      s('rect', { x: 400, y: 36 + i * 36, width: 190, height: 28, rx: 8 }, g);
      s('text', { x: 410, y: 54 + i * 36, class: 't-s t-b' }, g, t);
      if (on) s('text', { x: 392, y: 54 + i * 36, 'text-anchor': 'end', class: 't-s t-b t-red' }, glyG, '여기로 →');
    });
    tl.set('step', `${st.k}/${p.steps.length}`); tl.set('atp', st.atp); tl.set('join', st.done ? `${p.join}단계` : '–', st.done ? (p.join >= 4 ? 'phosphofructokinase를 거치지 않음' : '') : ''); tl.set('wrong', st.wrong);
    txt(ui.meta, `${p.name} · ${st.c.join(', ')}`);
  }
  draw();
  say('간의 fructose부터 해 보세요. 첫 효소는 무엇일까요?', true);
  return { destroy() {}, _st: st, _pick: pick };
}

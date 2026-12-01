/* 28.5b recombination: RecBCD → RecA strand invasion → Holliday junction → branch migration(RuvAB, ATP) → RuvC로 resolution
   - 교차한 가닥(안쪽)을 자르면 noncrossover(patch): 양쪽 marker는 그대로(A–B, a–b), 가운데 heteroduplex만
   - 교차하지 않은 가닥(바깥쪽)을 자르면 crossover(splice): A–b, a–B
   빨강 = 첫째 duplex, 파랑 = 둘째 duplex */
import { s, set, txt, card, pane, button, sayer, tally, dragX } from './kit.js';

const X0 = 60, X1 = 580, XS = 200; // 왼쪽 끝, 오른쪽 끝, 처음 교환 자리
const NOTES = [
  '단계는 슬라이드 10 p.10과 보충 p.20–21(RecBCD pathway)을 따랐어요. RecBCD가 double-strand break를 풀어 3′ 꼬리를 만들어요. RecA가 꼬리를 상동 duplex에 밀어 넣어 짝을 찾아요(strand invasion, D-loop). 가닥 교환 뒤 ligase가 이으면 Holliday junction이 돼요. RuvA와 RuvB(ATPase)가 branch migration을 하고, RuvC가 잘라 resolution을 해요.',
  'resolution: 교차한 가닥을 자르면 noncrossover예요. 양쪽 marker는 그대로이고 가운데 heteroduplex patch만 바뀌어요. 교차하지 않은 가닥을 자르면 crossover예요. 양쪽 marker가 바뀌어요. 작년 기말 12번이 Holliday junction mechanism과 crossover vs noncrossover였어요.',
  'heteroduplex 구간 안에 두 duplex의 서열이 다른 자리가 있으면 mismatch가 생겨요. mismatch repair가 한쪽으로 고치면 gene conversion이 될 수 있어요(보충 p.22).',
  '그림에서 junction은 자르기 전에 네 팔이 열린 모양(square planar)으로 돌 수 있어요(isomerization). 그래서 두 방향 모두 자를 수 있다고 봐요. 교수님 그림의 recombinase(Y: tyrosine)는 가닥을 자르고 잇는 효소예요.',
  '1130 수업과 슬라이드가 다른 곳이 둘이에요. D-loop 끝의 nick은 슬라이드대로 “아마 RecBCD”로 써요(녹음은 RecA). Holliday junction 바로 전 gap은 슬라이드대로 “메우고 DNA ligase로 봉합”으로 써요(녹음은 Pol I과 ligase).',
];

export function mount(root) {
  const ui = card(root, {
    title: 'Holliday junction: 가닥 교환과 두 가지 resolution',
    lead: '버튼을 차례로 눌러 Holliday junction을 만들고 잘라 보세요. junction은 끌어서 옮길 수 있어요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = {};
  const init = () => Object.assign(st, { stage: 'start', xj: XS, atp: 0, res: null });
  init();

  const A = pane(ui.stage, '두 상동 DNA (빨강: 첫째, 파랑: 둘째)', '0 0 640 300', 'Holliday junction');
  const v = A.svg;
  const g = s('g', {}, v);
  const jx = s('g', { class: 'hj-j', tabindex: 0, role: 'slider', 'aria-label': 'junction 위치' }, v);
  s('circle', { r: 18, class: 'hj-jc' }, jx); s('text', { y: 4, 'text-anchor': 'middle', class: 't-s t-b' }, jx, '⇄');
  const msg = s('text', { x: 320, y: 290, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, '');

  const tl = tally(ui.root, [['stage', '단계'], ['het', 'heteroduplex'], ['atp', 'ATP (RuvB)'], ['res', '양 끝 marker']]);
  ui.say.after(tl.el);
  const SB = [
    [button(ui.ctl, '① RecBCD: 3′ 꼬리', () => go('tail'), 'btn sm'), ['start']],
    [button(ui.ctl, '② RecA: strand invasion', () => go('invade'), 'btn sm'), ['tail']],
    [button(ui.ctl, '③ 가닥 교환과 ligase', () => go('hj'), 'btn sm'), ['invade']],
    [button(ui.ctl, '④ RuvAB: branch migration →', () => migrate(40), 'btn sm'), ['hj']],
    [button(ui.ctl, '⑤ RuvC: 교차한 가닥 자르기', () => cut('nc'), 'btn sm'), ['hj']],
    [button(ui.ctl, '⑤ RuvC: 교차하지 않은 가닥 자르기', () => cut('co'), 'btn sm'), ['hj']],
  ];
  button(ui.ctl, '처음으로', () => { init(); say('처음 모습으로 되돌렸어요.', true); draw(); }, 'btn ghost sm');
  dragX(jx, { svg: v, onDelta: (dx) => { if (st.stage === 'hj' && dx > 0) migrate(dx); else if (st.stage === 'hj' && dx < 0) migrate(dx); } });
  jx.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); migrate(20); } if (e.key === 'ArrowLeft') { e.preventDefault(); migrate(-20); } });

  const ORDER = ['start', 'tail', 'invade', 'hj'];
  function go(to) {
    if (st.stage === 'res') { say('이미 resolution이 끝났어요. ‘처음으로’를 눌러 다시 해 보세요.', true); return; }
    const want = ORDER[ORDER.indexOf(st.stage) + 1];
    if (to !== want) { say({ tail: 'RecBCD가 먼저 double-strand break에서 DNA를 풀어 3′ 꼬리를 만들어야 해요.', invade: '3′ 꼬리가 있어야 RecA가 붙어 상동 duplex로 밀어 넣을 수 있어요. ①부터 눌러 주세요.', hj: '먼저 RecA가 꼬리를 상동 duplex에 밀어 넣어야(strand invasion) 가닥을 교환할 수 있어요.' }[want] || '순서대로 눌러 주세요.', true); return; }
    st.stage = to;
    say({ tail: 'RecBCD가 double-strand break에 붙어 helicase와 nuclease로 DNA를 풀어요. Chi 자리에서 3′ 꼬리가 남아요.', invade: 'RecA가 3′ 꼬리를 감싸 상동 duplex에 밀어 넣어요(strand invasion). 밀려난 가닥이 D-loop를 만들고, 짝이 맞는 서열을 찾아 염기쌍을 이뤄요.', hj: '밀려난 가닥이 첫째 duplex와 짝을 이루고 ligase가 이었어요. 네 가닥이 X자로 엇갈린 Holliday junction이 됐어요. 이제 junction을 오른쪽으로 끌어 보세요.' }[to], true);
    draw();
  }
  function migrate(dx) {
    if (st.stage !== 'hj') { if (st.stage !== 'res') say('Holliday junction이 생긴 뒤에 branch migration을 할 수 있어요.', true); return; }
    const before = st.xj;
    st.xj = Math.max(XS, Math.min(X1 - 60, st.xj + dx));
    const moved = st.xj - before;
    if (moved > 0) st.atp += moved / 20;
    if (st.xj >= X1 - 61) say('더 갈 수 없을 만큼 왔어요. 이제 RuvC로 잘라 보세요.', true);
    else if (moved) say('RuvB가 ATP를 써서 junction을 밀어요. 옛 염기쌍이 풀리고 엇갈린 가닥끼리 새 염기쌍을 이뤄 heteroduplex(빨강과 파랑이 짝)가 길어져요.');
    draw();
  }
  function cut(kind) {
    if (st.stage !== 'hj') { say(st.stage === 'res' ? '이미 잘랐어요. ‘처음으로’를 눌러 다른 방향도 해 보세요.' : 'Holliday junction이 생긴 뒤에 RuvC가 잘라요.', true); return; }
    st.stage = 'res'; st.res = kind;
    say(kind === 'nc' ? 'noncrossover: 교차한 두 가닥을 자르고 이어 원래 짝으로 돌아갔어요. 양 끝 marker는 그대로(A–B, a–b)이고 가운데에 heteroduplex patch만 남아요.' : 'crossover: 교차하지 않은 두 가닥을 자르고 바꿔 이었어요. 양 끝 marker가 바뀌어 A–b, a–B가 됐어요. 가운데 heteroduplex는 그대로 있어요.', true);
    draw();
  }

  const Y = { t1: 70, t2: 84, b1: 196, b2: 210 };
  function line(x1, y1, x2, y2, cls) { return s('path', { d: `M${x1} ${y1}L${x2} ${y2}`, class: 'hj-s ' + cls }, g); }
  function mark(x, y, t, cls) { const m = s('g', { class: 'hj-m ' + cls }, g); s('rect', { x: x - 13, y: y - 13, width: 26, height: 26, rx: 7 }, m); s('text', { x, y: y + 5, 'text-anchor': 'middle', class: 't-s t-b' }, m, t); }
  function draw() {
    SB.forEach(([b, on]) => { b.style.display = on.includes(st.stage) ? '' : 'none'; });
    g.textContent = '';
    const xj = st.xj, stg = st.stage;
    if (stg === 'start' || stg === 'tail') {
      line(X0, Y.t1, X1, Y.t1, 'r'); line(X0, Y.b1, X1, Y.b1, 'b'); line(X0, Y.b2, X1, Y.b2, 'b');
      if (stg === 'start') line(X0, Y.t2, X1, Y.t2, 'r');
      else { line(X0, Y.t2, XS - 4, Y.t2, 'r'); line(XS + 44, Y.t2, X1, Y.t2, 'r'); s('path', { d: `M${XS - 4} ${Y.t2}C${XS + 20} ${Y.t2 + 4} ${XS + 30} ${Y.t2 + 26} ${XS + 34} ${Y.t2 + 40}`, class: 'hj-s r' }, g); s('text', { x: XS + 44, y: Y.t2 + 44, class: 't-s t-b t-red' }, g, '3′ 꼬리'); }
    } else if (stg === 'invade') {
      line(X0, Y.t1, X1, Y.t1, 'r'); line(X0, Y.t2, XS - 4, Y.t2, 'r'); line(XS + 44, Y.t2, X1, Y.t2, 'r');
      line(X0, Y.b2, X1, Y.b2, 'b'); line(X0, Y.b1, XS - 10, Y.b1, 'b'); line(XS + 70, Y.b1, X1, Y.b1, 'b');
      s('path', { d: `M${XS - 4} ${Y.t2}C${XS + 10} ${Y.t2 + 40} ${XS + 10} ${Y.b1 - 10} ${XS + 30} ${Y.b1 + 2}H${XS + 70}`, class: 'hj-s r' }, g);
      s('path', { d: `M${XS - 10} ${Y.b1}C${XS + 10} ${Y.b1 - 40} ${XS + 50} ${Y.b1 - 40} ${XS + 70} ${Y.b1}`, class: 'hj-s b' }, g);
      s('text', { x: XS + 34, y: Y.b1 - 34, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, g, 'D-loop');
      s('rect', { x: XS + 24, y: Y.t2 + 40, width: 46, height: 20, rx: 8, class: 'hj-reca' }, g); s('text', { x: XS + 47, y: Y.t2 + 54, 'text-anchor': 'middle', class: 't-s t-b' }, g, 'RecA');
    } else if (stg === 'hj' || (stg === 'res')) {
      line(X0, Y.t1, X1, Y.t1, 'r'); line(X0, Y.b2, X1, Y.b2, 'b');
      // 안쪽 가닥: x < XS 원래, XS–xj heteroduplex, xj에서 엇갈림, xj 이후 원래
      const res = st.res;
      if (stg === 'hj') {
        line(X0, Y.t2, XS, Y.t2, 'r'); if (xj > XS) line(XS, Y.t2, xj - 22, Y.t2, 'b');
        line(X0, Y.b1, XS, Y.b1, 'b'); if (xj > XS) line(XS, Y.b1, xj - 22, Y.b1, 'r');
        s('path', { d: `M${xj - 22} ${Y.t2}C${xj} ${Y.t2} ${xj} ${Y.b1} ${xj + 22} ${Y.b1}`, class: 'hj-s b' }, g);
        s('path', { d: `M${xj - 22} ${Y.b1}C${xj} ${Y.b1} ${xj} ${Y.t2} ${xj + 22} ${Y.t2}`, class: 'hj-s r' }, g);
        line(xj + 22, Y.t2, X1, Y.t2, 'r'); line(xj + 22, Y.b1, X1, Y.b1, 'b');
        if (xj > XS + 10) { s('rect', { x: XS, y: Y.t2 - 16, width: xj - 22 - XS, height: 32, rx: 6, class: 'hj-het' }, g); s('rect', { x: XS, y: Y.b1 - 16, width: xj - 22 - XS, height: 32, rx: 6, class: 'hj-het' }, g); s('text', { x: (XS + xj - 22) / 2, y: Y.t2 + 30, 'text-anchor': 'middle', class: 't-s t-b' }, g, 'heteroduplex'); }
      } else {
        // 잘린 뒤: 두 산물을 위아래에
        const het = (x, y, top) => { line(X0, y, XS, y, top ? 'r' : 'b'); line(XS, y, xj, y, top ? 'b' : 'r'); line(xj, y, X1, y, top ? 'r' : 'b'); };
        if (res === 'nc') { het(X0, Y.t2, true); het(X0, Y.b1, false); }
        else {
          // crossover: 왼쪽 위 + 오른쪽 아래, 왼쪽 아래 + 오른쪽 위. 그림은 위 산물 = A…b, 아래 산물 = a…B
          g.textContent = '';
          line(X0, Y.t1, xj, Y.t1, 'r'); line(xj, Y.t1, X1, Y.t1, 'b');
          line(X0, Y.t2, XS, Y.t2, 'r'); line(XS, Y.t2, X1, Y.t2, 'b');
          line(X0, Y.b1, XS, Y.b1, 'b'); line(XS, Y.b1, X1, Y.b1, 'r');
          line(X0, Y.b2, xj, Y.b2, 'b'); line(xj, Y.b2, X1, Y.b2, 'r');
          s('path', { d: `M${xj} ${Y.t1 - 10}V${Y.t1 + 10}M${xj} ${Y.b2 - 10}V${Y.b2 + 10}`, class: 'hj-cut' }, g);
        }
        s('rect', { x: XS, y: Y.t2 - 16, width: xj - XS, height: 32, rx: 6, class: 'hj-het' }, g); s('rect', { x: XS, y: Y.b1 - 16, width: xj - XS, height: 32, rx: 6, class: 'hj-het' }, g);
      }
    }
    // marker
    const co = st.stage === 'res' && st.res === 'co';
    mark(X0 - 22, (Y.t1 + Y.t2) / 2, 'A', 'r'); mark(X1 + 22, (Y.t1 + Y.t2) / 2, co ? 'b' : 'B', co ? 'b' : 'r');
    mark(X0 - 22, (Y.b1 + Y.b2) / 2, 'a', 'b'); mark(X1 + 22, (Y.b1 + Y.b2) / 2, co ? 'B' : 'b', co ? 'r' : 'b');
    jx.style.display = st.stage === 'hj' ? '' : 'none';
    set(jx, { transform: `translate(${xj} ${(Y.t2 + Y.b1) / 2})` });
    txt(msg, st.stage === 'res' ? (st.res === 'nc' ? 'noncrossover: A–B, a–b (patch)' : 'crossover: A–b, a–B (splice)') : st.stage === 'hj' ? '가운데 동그라미를 오른쪽으로 끌어 branch migration' : '');
    const het = st.stage === 'hj' || st.stage === 'res' ? Math.max(0, Math.round((st.xj - XS) / 4)) : 0;
    tl.set('stage', { start: '처음', tail: 'RecBCD', invade: 'RecA', hj: 'Holliday', res: 'RuvC' }[st.stage]);
    tl.set('het', `${het * 10} bp`, '그림 단위'); tl.set('atp', Math.round(st.atp), 'branch migration'); tl.set('res', st.res === 'nc' ? '그대로' : st.res === 'co' ? '바뀜' : '–', st.res === 'nc' ? 'noncrossover' : st.res === 'co' ? 'crossover' : '');
    txt(ui.meta, `${{ start: '두 duplex', tail: 'RecBCD가 3′ 꼬리를 만듦', invade: 'RecA strand invasion', hj: 'Holliday junction', res: 'resolution 끝' }[st.stage]} · heteroduplex ${het * 10} bp`);
  }
  draw();
  say('① RecBCD부터 눌러 보세요.', true);
  return { destroy() {}, _st: st };
}

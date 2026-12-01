/* 28.5a recombination의 네 가지 종류: 고르고 재조합해 결과 읽기
   intermolecular(서로 다른 두 DNA): single crossover → 한쪽 끝이 바뀜, double crossover → 가운데만 바뀜
   intramolecular(한 DNA 안): direct repeats → 사이 구간이 고리로 빠져나옴(유전자 제거), inverted repeats → 사이 구간이 뒤집힘
   유전자 표지: 첫째 DNA A B C(빨강), 둘째 DNA a b c(파랑). 한 DNA 안에서는 반복 서열(파랑 화살표) 사이의 G(초록) */
import { s, txt, card, pane, button, seg, sayer, tally } from './kit.js';

const KIND = {
  single: { name: 'single crossover', inter: true, x: [1] },
  double: { name: 'double crossover', inter: true, x: [1, 2] },
  direct: { name: 'direct repeats', inter: false },
  inverted: { name: 'inverted repeats', inter: false },
};
const NOTES = [
  '보충 p.19와 1130 수업을 따랐어요. intermolecular는 서로 다른 두 DNA 사이(인터넷), intramolecular는 한 DNA 안(인트라넷)에서 일어나요. 두 DNA가 아무렇게나 섞이지 않고, 비슷한 서열이 짝을 이룬 곳에서만 바뀌어요.',
  'single crossover는 X 하나라 교차점 뒤쪽 끝이 통째로 바뀌어요. double crossover는 X 둘이라 두 교차점 사이(가운데)만 바뀌어요. 양 끝 쪽에서 보면 “가운데만 바뀌었다”와 “양쪽 끝만 바뀌었다”는 같은 말이에요.',
  'direct repeats는 같은 방향의 반복 서열끼리 짝을 지어 사이 구간이 고리로 빠져나와요. 특정 유전자를 genome에서 없앨 때 쓰여요. inverted repeats는 반대 방향 반복 서열끼리 짝을 지어 사이 구간의 방향이 뒤집혀요.',
  '그림의 재조합은 대부분 strand invasion(RecA)과 Holliday junction을 거쳐 일어나요(28.5b).',
];

export function mount(root) {
  const ui = card(root, {
    title: 'recombination 네 가지: 무엇이 바뀌나',
    lead: '종류를 고르고 ‘재조합하기’를 눌러, 유전자 표지가 어떻게 바뀌는지 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { kind: 'single', done: false, out: [] };

  const A = pane(ui.stage, '위: 재조합 전, 아래: 재조합 뒤', '0 0 600 280', 'recombination 종류');
  const v = A.svg;
  const g = s('g', {}, v);
  const tl = tally(ui.root, [['type', '종류'], ['dna', 'DNA 수'], ['res', '결과']]);
  ui.say.after(tl.el);
  const sg = seg(ui.ctl, Object.entries(KIND).map(([k, x]) => [k, x.name]), 'single', (k) => { st.kind = k; st.done = false; say(intro(), true); draw(); }, '종류');
  button(ui.ctl, '재조합하기', () => go(), 'btn sm');
  button(ui.ctl, '처음으로', () => { st.done = false; say(intro(), true); draw(); }, 'btn ghost sm');

  const intro = () => ({
    single: '서로 다른 두 DNA(ABC와 abc)가 비슷한 부분에서 X 하나로 짝을 지었어요. ‘재조합하기’를 눌러 보세요.',
    double: '두 DNA가 X 두 개로 짝을 지었어요. ‘재조합하기’를 눌러 보세요.',
    direct: '한 DNA에 같은 방향의 반복 서열 두 개가 G를 사이에 두고 있어요. ‘재조합하기’를 눌러 보세요.',
    inverted: '한 DNA에 반대 방향의 반복 서열 두 개가 G를 사이에 두고 있어요. ‘재조합하기’를 눌러 보세요.',
  })[st.kind];

  function result(k) {
    return { single: ['A b c', 'a B C'], double: ['A b C', 'a B c'], direct: ['P → Q', '고리: → G'], inverted: ['P → G(뒤집힘) ← Q'] }[k];
  }
  function go() {
    if (st.done) { say('이미 재조합했어요. 다른 종류를 골라 보세요.', true); return; }
    st.done = true; st.out = result(st.kind);
    say({
      single: 'X 하나를 지나 한쪽 끝이 바뀌었어요: A b c와 a B C. 교차점 앞(A, a)은 그대로예요.',
      double: 'X 둘 사이, 곧 가운데(B, b)만 바뀌었어요: A b C와 a B c. 양 끝은 그대로예요.',
      direct: '같은 방향 반복끼리 crossover가 일어나 사이 구간(G)이 반복 하나와 함께 고리로 빠져나왔어요. DNA에서 G가 없어졌어요.',
      inverted: '반대 방향 반복끼리 crossover가 일어나 사이 구간(G)이 뒤집혔어요. G의 방향이 반대가 됐고, 빠진 것은 없어요.',
    }[st.kind], true);
    draw();
  }

  const seg2 = (x, y, w, cls, label, flip) => {
    const e = s('g', { class: 'rb-seg ' + cls }, g);
    s('rect', { x, y: y - 11, width: w, height: 22, rx: 5 }, e);
    if (label) s('text', { x: x + w / 2, y: y + 4, 'text-anchor': 'middle', class: 't-s t-b' + (flip ? ' rb-flip' : '') }, e, label);
    return e;
  };
  const arrow = (x, y, dir) => { s('path', { d: dir > 0 ? `M${x - 10} ${y}H${x + 6}` : `M${x + 10} ${y}H${x - 6}`, class: 'rb-ar' }, g); s('path', { d: dir > 0 ? `M${x + 10} ${y}l-7 -5v10z` : `M${x - 10} ${y}l7 -5v10z`, class: 'rb-head' }, g); };
  const X = (x, y1, y2) => s('path', { d: `M${x - 12} ${y1}L${x + 12} ${y2}M${x + 12} ${y1}L${x - 12} ${y2}`, class: 'rb-x' }, g);
  const t = (x, y, str, cls = 't-s t-b', a = 'middle') => s('text', { x, y, 'text-anchor': a, class: cls }, g, str);

  function inter(k, y0, after) {
    const W = 120, x0 = 60;
    const r = (i, top) => {
      const own = top ? 'r' : 'b', other = top ? 'b' : 'r';
      if (!after) return own;
      if (k === 'single') return i >= 1 ? other : own;
      return i === 1 ? other : own;
    };
    const L = [['A', 'a'], ['B', 'b'], ['C', 'c']];
    [true, false].forEach((top, row) => {
      const y = y0 + row * 46;
      for (let i = 0; i < 3; i++) { const c = r(i, top); seg2(x0 + i * W, y, W - 4, c, (c === 'r' ? L[i][0] : L[i][1])); }
    });
    if (!after) KIND[k].x.forEach((i) => X(x0 + i * W - 2, y0 + 12, y0 + 34));
  }
  function intra(k, y, after) {
    const ar = k === 'direct' ? [1, 1] : [1, -1];
    if (!after) {
      seg2(60, y, 70, 'k', 'P'); seg2(132, y, 56, 'b', ''); arrow(160, y, ar[0]); seg2(190, y, 120, 'g', 'G →'); seg2(312, y, 56, 'b', ''); arrow(340, y, ar[1]); seg2(370, y, 70, 'k', 'Q');
      t(250, y + 30, k === 'direct' ? '반복 서열이 같은 방향' : '반복 서열이 반대 방향', 't-s t-mute');
      return;
    }
    if (k === 'direct') {
      seg2(60, y, 70, 'k', 'P'); seg2(132, y, 56, 'b', ''); arrow(160, y, 1); seg2(190, y, 70, 'k', 'Q');
      s('circle', { cx: 380, cy: y, r: 34, class: 'rb-ring' }, g); t(380, y + 4, 'G', 't-s t-b t-ok'); t(330, y + 4, '+', 't-s t-b');
      t(380, y + 50, '빠져나온 고리 (G와 반복 하나)', 't-s t-mute');
    } else {
      seg2(60, y, 70, 'k', 'P'); seg2(132, y, 56, 'b', ''); arrow(160, y, 1); seg2(190, y, 120, 'g', '← G'); seg2(312, y, 56, 'b', ''); arrow(340, y, -1); seg2(370, y, 70, 'k', 'Q');
      t(250, y + 30, 'G의 방향이 뒤집힘', 't-s t-b t-ok');
    }
  }
  function draw() {
    g.textContent = '';
    const K = KIND[st.kind];
    t(14, 22, '재조합 전', 't-s t-b t-mute', 'start'); t(14, 162, '재조합 뒤', 't-s t-b t-mute', 'start');
    s('path', { d: 'M14 144H586', class: 'rb-sep' }, g);
    t(560, 22, K.inter ? 'intermolecular' : 'intramolecular', 't-s t-b', 'end');
    if (K.inter) { inter(st.kind, 56, false); if (st.done) inter(st.kind, 196, true); }
    else { intra(st.kind, 74, false); if (st.done) intra(st.kind, 212, true); }
    if (!st.done) t(300, 214, '‘재조합하기’를 누르면 여기에 결과가 나와요', 't-s t-mute');
    tl.set('type', K.inter ? 'inter' : 'intra', K.inter ? '서로 다른 두 DNA' : '한 DNA 안');
    tl.set('dna', st.done ? (st.kind === 'direct' ? '1 + 고리' : K.inter ? 2 : 1) : (K.inter ? 2 : 1));
    tl.set('res', st.done ? ({ single: '끝이 바뀜', double: '가운데만', direct: 'G 제거', inverted: 'G 뒤집힘' })[st.kind] : '–', st.done ? st.out.join(', ') : '');
    txt(ui.meta, `${K.name} · ${st.done ? st.out.join(' / ') : '재조합 전'}`);
  }
  draw();
  say(intro(), true);
  return {
    destroy() {}, _st: st,
    _do: (k) => { sg.set(k); st.kind = k; st.done = false; go(); return st.out.slice(); },
  };
}

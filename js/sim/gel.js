/* 28.3c helicase(DnaB) 실험: 무엇을 넣느냐에 따라 gel의 band가 어떻게 나오나
   substrate = 긴 원형 DNA(표지 없음) + 일부가 상보적인 짧은 DNA(5′ 끝 ³²P). 긴 원은 풀린(released) 모양과 supercoiled 모양 두 가지
   DnaB와 ATP가 함께 있을 때만 짧은 DNA가 떨어져 아래쪽 product band. X-ray film에는 ³²P가 있는 DNA만 보임
   lane 1 = 슬라이드 lane 1(DnaB, ATP 없음), lane 4 = 슬라이드 lane 2(DnaB + ATP), lane 2와 3은 대조군(슬라이드에 없는 덧붙임) */
import { s, txt, card, pane, button, seg, sayer, tally, loop, lerp, smooth, REDUCED } from './kit.js';

const LANES = [
  { dnab: false, atp: false, name: 'substrate만', slide: '슬라이드 lane 1' },
  { dnab: true, atp: false, name: 'DnaB만', slide: '대조군' },
  { dnab: false, atp: true, name: 'ATP만', slide: '대조군' },
  { dnab: true, atp: true, name: 'DnaB + ATP', slide: '슬라이드 lane 2' },
];
const POS = { rel: 70, sup: 104, prod: 196 }; // 끝난 뒤 band 높이(gel 위쪽에서)
const NOTES = [
  '보충 p.16의 실험이에요. 짧은 DNA의 5′ 끝에만 ³²P를 달았기 때문에 X-ray film에는 짧은 DNA가 있는 곳만 band로 보여요. 짧은 DNA가 긴 원에 붙어 있으면 긴 원과 같이 위쪽에, 떨어져 나오면 작아서 아래쪽까지 내려가요.',
  '위쪽 band가 둘인 이유: 긴 원형 DNA가 풀린(released) 모양과 supercoiled 모양으로 있어요. 풀린 원은 gel 그물에 이리저리 걸려 느려요. supercoiled 원은 작고 조밀해서 틈을 잘 빠져나가 더 멀리 가요(1130).',
  '대조군(DnaB만, ATP만)은 슬라이드에 없는 덧붙임이에요. DNA unwinding은 unfavorable이라 helicase는 ATP가 있어야 두 가닥을 떼어 내요. 실험을 설계하라는 문제에서 이 두 lane을 쓰면 좋아요.',
  '“모든 DNA가 보인다면”은 가정이에요. 실제 실험은 ³²P만 보므로 lane 4에서 긴 DNA는 band로 나타나지 않아요. 긴 DNA가 없어진 것이 아니라 표지가 없을 뿐이에요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'helicase 실험: gel을 돌려 band 읽기',
    lead: '‘gel 돌리기’를 누르고 네 lane의 band를 비교해 보세요. lane을 누르면 그 lane에 무엇이 들었는지 나와요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { t: 0, ran: false, view: 'p32', pick: null };
  let lp = null;

  const A = pane(ui.stage, 'gel의 네 lane (검정 band = X-ray film에 보이는 DNA)', '0 0 600 300', 'helicase gel', { center: true });
  const v = A.svg;
  const GX = 120, GY = 40, LW = 76, GAP = 22, GH = 222;
  const lx = (i) => GX + 20 + i * (LW + GAP) + LW / 2;
  s('rect', { x: GX, y: GY, width: 4 * LW + 3 * GAP + 40, height: GH, rx: 12, class: 'ge-gel' }, v);
  s('text', { x: GX - 12, y: GY + 84, 'text-anchor': 'end', class: 't-s t-b' }, v, '긴 원 +');
  s('text', { x: GX - 12, y: GY + 100, 'text-anchor': 'end', class: 't-s t-b' }, v, '짧은 DNA');
  s('text', { x: GX - 12, y: GY + POS.prod + 4, 'text-anchor': 'end', class: 't-s t-b t-red' }, v, '짧은 DNA');
  s('path', { d: `M${GX - 40} ${GY + 116}V${GY + 176}`, class: 'ge-arrow' }, v);
  s('text', { x: GX - 46, y: GY + 150, 'text-anchor': 'end', class: 't-s t-mute' }, v, '이동');
  const lanes = LANES.map((L, i) => {
    const g = s('g', { class: 'ge-lane', 'data-part': 'l' + i }, v);
    s('rect', { x: lx(i) - LW / 2 - 8, y: GY + 2, width: LW + 16, height: GH - 4, rx: 8, class: 'ge-hit' }, g);
    s('rect', { x: lx(i) - 30, y: GY + 10, width: 60, height: 9, rx: 3, class: 'ge-well' }, g);
    s('text', { x: lx(i), y: GY + GH + 18, 'text-anchor': 'middle', class: 't-s t-b' }, g, `${i + 1}. ${L.name}`);
    s('text', { x: lx(i), y: GY + GH + 34, 'text-anchor': 'middle', class: 't-s t-mute' }, g, L.slide);
    const bands = s('g', {}, g);
    g.addEventListener('click', () => pick(i));
    return { g, bands };
  });
  const head = s('text', { x: GX + 210, y: 24, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, '');

  const tl = tally(ui.root, [['sep', '짧은 DNA가 떨어진 lane'], ['top', 'lane 4 위쪽 band'], ['bot', 'lane 4 아래쪽 band']]);
  ui.say.after(tl.el);
  button(ui.ctl, 'gel 돌리기', () => run(), 'btn sm');
  const vs = seg(ui.ctl, [['p32', 'X-ray film (³²P만)'], ['all', '모든 DNA가 보인다면 (가정)']], 'p32', (k) => { st.view = k; say(k === 'all' ? '가정: 표지가 없는 긴 DNA까지 다 보인다면 lane 4 위쪽에도 band가 있어요. 긴 DNA는 없어지지 않았어요.' : 'X-ray film에는 ³²P가 있는 짧은 DNA만 보여요.', true); draw(); }, '보기');
  button(ui.ctl, '처음으로', () => { st.t = 0; st.ran = false; st.pick = null; vs.set('p32'); st.view = 'p32'; say('gel을 다시 준비했어요. ‘gel 돌리기’를 눌러 보세요.', true); draw(); }, 'btn ghost sm');

  const sep = (L) => L.dnab && L.atp;
  /* lane 하나의 band: [이름, 끝 높이, 보이는지] */
  function bandsOf(i) {
    const L = LANES[i], out = [];
    const longLab = !sep(L); // 짧은 DNA가 붙어 있으면 긴 원에도 표지
    const showLong = st.view === 'all' || longLab;
    if (showLong) { out.push(['released', POS.rel, longLab]); out.push(['supercoiled', POS.sup, longLab]); }
    if (sep(L)) out.push(['product', POS.prod, true]);
    return out;
  }
  function run() {
    if (st.ran && st.t >= 1) { say('이미 다 돌렸어요. lane을 눌러 band를 읽어 보세요.', true); return; }
    st.ran = true; st.t = 0;
    say('전기를 걸면 DNA가 아래로 내려가요. 작고 조밀할수록 멀리 가요.', true);
    if (REDUCED) { st.t = 1; done(); draw(); return; }
    if (!lp) lp = loop(ui.root, (dt) => { if (!st.ran || st.t >= 1) return false; st.t = Math.min(1, st.t + dt / 1.6); draw(); if (st.t >= 1) done(); return st.t < 1; });
    lp.kick();
  }
  function done() { say('lane 1–3은 위쪽에 band가 2개예요(풀린 원과 supercoiled 원). lane 4만 아래쪽에 짧은 product band가 하나 있어요. DnaB와 ATP가 함께 있어야 두 가닥이 떨어져요.', true); }
  function pick(i) {
    st.pick = i;
    const L = LANES[i];
    say(sep(L) ? `lane ${i + 1} (${L.name}): helicase가 ATP를 써서 짧은 DNA를 떼어 냈어요. 표지된 짧은 DNA만 아래쪽에 보이고, 긴 DNA는 표지가 없어 film에 나타나지 않아요.`
      : `lane ${i + 1} (${L.name}): ${L.dnab ? 'ATP가 없어 DnaB가 두 가닥을 떼지 못했어요.' : L.atp ? 'helicase가 없으니 ATP만으로는 두 가닥이 떨어지지 않아요.' : '아무것도 넣지 않아 짧은 DNA가 긴 원에 붙어 있어요.'} 표지가 긴 원과 함께 움직여 위쪽에 band 2개(released, supercoiled)가 보여요.`, true);
    draw();
  }
  function draw() {
    const k = st.ran ? smooth(st.t) : 0;
    lanes.forEach(({ g, bands }, i) => {
      g.classList.toggle('pick', st.pick === i);
      bands.textContent = '';
      if (!st.ran) return;
      bandsOf(i).forEach(([name, y, lab]) => {
        const yy = GY + lerp(14, y, k);
        s('rect', { x: lx(i) - 30, y: yy - 5, width: 60, height: 10, rx: 3, class: 'ge-band' + (lab ? '' : ' faint') }, bands);
        if (i === 3 && st.t >= 1) s('text', { x: lx(i) + 38, y: yy + 4, 'text-anchor': 'start', class: 't-s t-b' + (lab ? '' : ' t-mute') }, bands, name);
      });
    });
    const fin = st.ran && st.t >= 1;
    const b4 = fin ? bandsOf(3) : [];
    tl.set('sep', fin ? LANES.map((L, i) => (sep(L) ? i + 1 : null)).filter(Boolean).join(', ') : '–', fin ? 'DnaB와 ATP가 같이' : '');
    tl.set('top', fin ? b4.filter((b) => b[1] < 150).length : '–', st.view === 'all' ? '가정 보기' : '³²P만');
    tl.set('bot', fin ? b4.filter((b) => b[1] >= 150).length : '–', fin ? 'product' : '');
    txt(head, fin ? '위쪽: 짧은 DNA가 긴 원에 붙어 있음, 아래쪽: 떨어져 나옴' : st.ran ? 'gel이 도는 중…' : '아직 gel을 돌리지 않았어요');
    txt(ui.meta, `${st.view === 'all' ? '가정 보기' : 'X-ray film'} · ${fin ? '끝남' : st.ran ? '도는 중' : '준비'}${st.pick != null ? ` · lane ${st.pick + 1}` : ''}`);
  }
  draw();
  say('‘gel 돌리기’를 눌러 보세요.', true);
  return {
    destroy() { lp && lp.stop(); }, _st: st,
    _run: () => { st.ran = true; st.t = 1; done(); draw(); return LANES.map((_, i) => bandsOf(i).map((b) => b[0])); },
    _view: (k) => { vs.set(k); st.view = k; draw(); return bandsOf(3).map((b) => b[0]); },
    _pick: (i) => { pick(i); return ui.say.textContent; },
  };
}

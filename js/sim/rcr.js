/* 28.1d theta replication vs rolling circle replication: 원형 DNA를 두 방식으로 복제해 보기
   - theta: origin에서 bubble → fork 2개가 반대 방향으로(bidirectional), θ 모양 → 같은 DNA 2개. 새 가닥 옆에 늘 template가 있어 오류를 바로 고침
   - rolling circle: (+) strand의 nick 한 곳에서 원을 굴리며(unidirectional) 새 (+) strand, 옛 (+) strand는 single strand로 밀려 나옴
     → 한 바퀴마다 nuclease가 잘라 원으로 잇고 (−) strand를 만들어 copy 하나(Okazaki fragment 1개). single strand의 오류는 고치지 못함
   파랑 = 새 가닥, 검정 = 원래 가닥, 점선 = lagging strand(Okazaki fragment 부분) */
import { s, txt, card, pane, button, seg, sayer, tally } from './kit.js';

const NOTES = [
  '보충 p.12–13과 1130 수업을 따랐어요. theta replication은 replication bubble의 fork 두 개가 반대 방향으로 벌어져요(bidirectional). fork마다 leading과 lagging이 있어서 Okazaki fragment 부분이 두 곳이에요. rolling circle replication은 (+) strand의 nick에서 시작해 한 방향으로만 가요. Okazaki fragment는 1개예요.',
  '수업의 비교: rolling circle은 돌리기만 하면 계속 만들어서 빨라요. 하지만 single strand로 나와 틀려도 고치지 못해 오류가 잦아요. theta는 양쪽을 풀며 만들어서 느리지만, 옆에 늘 template가 있어 정확해요. 그래서 chromosome은 theta, copy 수가 많은 plasmid는 rolling circle이에요.',
  '그림의 “오류 하나 넣기”는 수업 설명을 보여 주는 모형이에요. theta에서는 새 가닥 맞은편에 template가 있어 오류를 고쳐요. rolling circle에서는 밀려 나온 single strand에 생긴 오류를 고치지 못한다고 놓았어요.',
  '슬라이드의 예외: ColE1 plasmid는 theta replication이지만 한 방향(unidirectional)으로 복제해요. 이 그림의 theta는 두 방향이에요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'theta와 rolling circle: 원형 DNA 복제하기',
    lead: '방식을 고르고 ‘복제 진행’을 눌러 보세요. 진행 중에 ‘오류 하나 넣기’를 누르면 두 방식의 차이가 보여요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = {};
  const init = (m) => Object.assign(st, { mode: m, p: 0, q: 0, fixed: 0, left: 0, errs: [], copyErr: [] });
  init('theta');

  const A = pane(ui.stage, '원형 DNA (검정 = 원래 가닥, 파랑 = 새 가닥, 점선 = lagging strand)', '0 0 600 300', '원형 DNA 복제');
  const v = A.svg;
  const g = s('g', {}, v);
  const msg = s('text', { x: 300, y: 290, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, '');

  const tl = tally(ui.root, [['dna', 'DNA 수'], ['site', '복제하는 곳'], ['ok', '고친 오류'], ['bad', '남은 오류']]);
  ui.say.after(tl.el);
  const sg = seg(ui.ctl, [['theta', 'theta replication'], ['rcr', 'rolling circle']], 'theta', (m) => { init(m); say(m === 'theta' ? 'origin에서 시작해요. ‘복제 진행’을 눌러 보세요.' : '(+) strand에 nick을 내고 시작해요. ‘복제 진행’을 눌러 보세요.', true); draw(); }, '복제 방식');
  button(ui.ctl, '복제 진행', () => go(1), 'btn sm');
  button(ui.ctl, '오류 하나 넣기', () => err(), 'btn ghost sm');
  button(ui.ctl, '처음으로', () => { init(st.mode); say('처음 모습으로 되돌렸어요.', true); draw(); }, 'btn ghost sm');

  function go(n) {
    for (let i = 0; i < n; i++) {
      if (st.mode === 'theta') {
        if (st.p >= 1) { say('theta replication은 한 번 끝나면 두 DNA가 떨어지고, 각자 다시 origin에서 시작해야 해요.', true); break; }
        st.p = Math.min(1, st.p + 0.125);
        say(st.p < 0.5 ? 'origin에서 두 가닥이 벌어져 replication bubble이 생겼어요. bubble의 양쪽 끝이 모두 fork라 두 방향으로 벌어져요(bidirectional).'
          : st.p < 1 ? '복제 중인 모양이 θ예요. fork마다 한쪽 새 가닥은 이어서(leading), 다른 쪽은 조각으로(lagging) 만들어요.'
            : '두 fork가 반대편에서 만나 복제가 끝났어요. 같은 DNA 2개가 떨어져 나와요.', true);
      } else {
        const before = Math.floor(st.q + 1e-9);
        st.q = Math.round((st.q + 0.25) * 100) / 100;
        const after = Math.floor(st.q + 1e-9);
        if (after > before) {
          st.copyErr.push(st.errs.length); st.errs = [];
          say(`한 바퀴를 돌았어요. 밀려난 (+) strand를 nuclease가 한 바퀴 길이에서 잘라 원으로 이어요. 그것을 template로 (−) strand를 만들면(Okazaki fragment 1개) copy가 하나 늘어요. 원은 멈추지 않고 계속 굴러요.`, true);
        } else say('nick의 3′ 끝에서 (−) strand를 template로 새 (+) strand를 만들어요. 원이 구르면서 옛 (+) strand가 single strand로 밀려 나와요.', true);
      }
    }
    draw();
  }
  function err() {
    if (st.mode === 'theta') {
      if (st.p <= 0 || st.p >= 1) { say('복제가 진행 중일 때 넣어 보세요.', true); return; }
      st.fixed += 1;
      say('새 가닥에 틀린 염기가 들어갔지만 맞은편에 template가 있어 바로 고쳤어요(proofreading, repair). theta가 정확한 이유예요.', true);
    } else {
      if (st.q % 1 === 0) { say('밀려 나온 single strand가 있을 때 넣어 보세요. ‘복제 진행’을 먼저 눌러 주세요.', true); return; }
      st.left += 1; st.errs.push(1);
      say('밀려 나온 (+) strand는 single strand라 맞춰 볼 template가 없어 오류를 고치지 못해요. 이 오류는 copy에 그대로 남아요.', true);
    }
    draw();
  }

  const P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const pt = (cx, cy, a, r) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const arc = (cx, cy, r, a0, a1, cls) => {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 6));
    let d = '';
    for (let i = 0; i <= n; i++) { const [x, y] = pt(cx, cy, a0 + ((a1 - a0) * i) / n, r); d += (i ? 'L' : 'M') + P(x, y); }
    return s('path', { d, class: 'rc-p ' + (cls || '') }, g);
  };
  const ring = (cx, cy, r, cls) => s('circle', { cx, cy, r, class: 'rc-p ' + (cls || '') }, g);
  const t = (x, y, str, cls = 't-s t-b', a = 'middle') => s('text', { x, y, 'text-anchor': a, class: cls }, g, str);
  const dot = (x, y) => s('circle', { cx: x, cy: y, r: 7, class: 'rc-fork' }, g);
  const bad = (x, y) => s('circle', { cx: x, cy: y, r: 5.5, class: 'rc-err' }, g);
  /* 세 점을 지나는 원 */
  function circ3([x1, y1], [x2, y2], [x3, y3]) {
    const d = 2 * (x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2));
    const ux = ((x1 * x1 + y1 * y1) * (y2 - y3) + (x2 * x2 + y2 * y2) * (y3 - y1) + (x3 * x3 + y3 * y3) * (y1 - y2)) / d;
    const uy = ((x1 * x1 + y1 * y1) * (x3 - x2) + (x2 * x2 + y2 * y2) * (x1 - x3) + (x3 * x3 + y3 * y3) * (x2 - x1)) / d;
    return [ux, uy, Math.hypot(x1 - ux, y1 - uy)];
  }
  const ang = (cx, cy, [x, y]) => (Math.atan2(y - cy, x - cx) * 180) / Math.PI;

  function drawTheta() {
    const cx = 230, cy = 152, R = 92, r = 84, M = 88;
    if (st.p >= 1) {
      [[140, 150], [330, 150]].forEach(([x, y]) => { ring(x, y, 64); ring(x, y, 56, 'rc-n'); });
      t(235, 252, '같은 DNA 2개 (각각 원래 가닥 하나 + 새 가닥 하나)');
      return;
    }
    const h = 180 * st.p, a1 = -90 - h, a2 = -90 + h;
    t(cx, 44, 'origin'); s('path', { d: `M${cx} ${cy - R - 6}V${cy - R - 20}`, class: 'rc-p' }, g);
    if (st.p <= 0) { ring(cx, cy, R); ring(cx, cy, r); t(cx, cy + 5, '두 가닥 원형 DNA', 't-s t-mute'); return; }
    /* 아직 복제 안 된 쪽 */
    arc(cx, cy, R, a2, a1 + 360); arc(cx, cy, r, a2, a1 + 360);
    /* 딸 1: 바깥 원 위 */
    arc(cx, cy, R, a1, a2); arc(cx, cy, r, a1, -90, 'rc-n'); arc(cx, cy, r, -90, a2, 'rc-n lag');
    /* 딸 2: 안쪽 호 (두 fork와 위쪽 안쪽 한 점을 지나는 원) */
    const F1 = pt(cx, cy, a1, M), F2 = pt(cx, cy, a2, M), PC = [cx, cy - M + 36];
    const [ux, uy, rc] = circ3(F1, PC, F2);
    let b1 = ang(ux, uy, F1), bc = ang(ux, uy, PC), b2 = ang(ux, uy, F2);
    /* F1 → PC → F2 순서로 지나는 방향 */
    const norm = (x) => ((x % 360) + 360) % 360;
    const cw = norm(bc - b1) < norm(b2 - b1);
    if (cw) { if (b2 < b1) b2 += 360; if (bc < b1) bc += 360; } else { if (b2 > b1) b2 -= 360; if (bc > b1) bc -= 360; }
    arc(ux, uy, rc + 4, b1, b2); arc(ux, uy, rc - 4, b1, bc, 'rc-n lag'); arc(ux, uy, rc - 4, bc, b2, 'rc-n');
    dot(...F1); dot(...F2);
    t(F1[0] - 14, F1[1] + (st.p > 0.5 ? 22 : -12), 'fork', 't-s t-b', 'end'); t(F2[0] + 14, F2[1] + (st.p > 0.5 ? 22 : -12), 'fork', 't-s t-b', 'start');
    t(cx, cy + R + 30, st.p < 0.4 ? 'replication bubble' : 'θ 모양', 't-s t-b t-ok');
    if (st.fixed) t(470, 70, `고친 오류 ${st.fixed}`, 't-s t-b t-ok', 'start');
    t(470, 120, 'fork 2개', 't-s t-b', 'start'); t(470, 140, '반대 방향으로 벌어짐', 't-s t-mute', 'start');
    t(470, 180, '점선: Okazaki fragment', 't-s t-mute', 'start'); t(470, 198, '부분이 fork마다 하나씩', 't-s t-mute', 'start');
  }
  function drawRcr() {
    const cx = 170, cy = 168, R = 72, r = 62;
    const done = Math.floor(st.q + 1e-9), fr = st.q - done;
    ring(cx, cy, r); t(cx, cy + 5, '(−) strand', 't-s t-b');
    /* 바깥 (+): 새로 만든 곳은 파랑, 아직 앞쪽은 옛 가닥(첫 바퀴는 검정) */
    const ang1 = -90 + 360 * fr;
    if (fr > 0) arc(cx, cy, R, -90, ang1, 'rc-n');
    arc(cx, cy, R, ang1 + 4, 270, done ? 'rc-n' : '');
    if (fr > 0) {
      const [hx, hy] = pt(cx, cy, ang1, R); s('circle', { cx: hx, cy: hy, r: 6, class: 'rc-fork' }, g); const [lx, ly] = pt(cx, cy, ang1, R + 18); t(lx, ly + 4, '3′', 't-s t-b t-pen');
      /* 밀려 나온 꼬리 */
      const L = 40 + fr * 230, y0 = cy - R;
      s('path', { d: `M${cx} ${y0}C${cx + 30} ${y0 - 26} ${cx + 60} ${y0 - 34} ${cx + 90} ${y0 - 34}H${cx + 90 + L}`, class: 'rc-p ' + (done ? 'rc-n' : '') }, g);
      t(cx + 96 + L, y0 - 30, '5′', 't-s t-b', 'start');
      t(cx + 90 + L / 2, y0 - 48, '밀려 나온 (+) strand (single strand)', 't-s t-mute');
      st.errs.forEach((_, i) => bad(cx + 110 + ((i * 37) % Math.max(20, L - 20)), y0 - 34));
    } else {
      const [nx, ny] = pt(cx, cy, -90, R);
      s('path', { d: `M${nx - 5} ${ny - 8}L${nx + 5} ${ny + 8}`, class: 'rc-nick' }, g); t(nx, ny - 14, done ? '굴러가는 중' : 'nick', 't-s t-b t-red');
    }
    t(cx, cy + R + 30, '(+) strand: nick 한 곳에서 한 방향', 't-s t-b t-pen');
    /* 떨어져 나온 copy */
    const shown = Math.min(done, 3);
    for (let i = 0; i < shown; i++) {
      const x = 520, y = 66 + i * 86;
      ring(x, y, 30, i === 0 ? '' : 'rc-n'); ring(x, y, 23, 'rc-n lag');
      for (let k = 0; k < (st.copyErr[i] || 0); k++) { const [ex, ey] = pt(x, y, -60 + k * 40, 30); bad(ex, ey); }
      t(x - 40, y + 4, `copy ${i + 1}`, 't-s t-b', 'end');
    }
    if (done > 3) t(520, 292, `그 밖에 ${done - 3}개`, 't-s t-mute');
  }
  function draw() {
    g.textContent = '';
    if (st.mode === 'theta') drawTheta(); else drawRcr();
    const dna = st.mode === 'theta' ? (st.p >= 1 ? 2 : 1) : 1 + Math.floor(st.q + 1e-9);
    tl.set('dna', dna, st.mode === 'theta' ? (st.p >= 1 ? '끝남' : '복제 중') : '바퀴마다 하나씩');
    tl.set('site', st.mode === 'theta' ? 'fork 2개' : 'nick 1곳', st.mode === 'theta' ? 'bidirectional' : 'unidirectional');
    tl.set('ok', st.fixed, st.mode === 'theta' ? '옆에 template' : '');
    tl.set('bad', st.left, st.mode === 'rcr' ? 'single strand' : '');
    txt(msg, st.mode === 'theta' ? (st.p >= 1 ? 'theta: 같은 DNA 2개로 끝남' : `theta: ${Math.round(st.p * 100)}% 복제`) : `rolling circle: ${st.q.toFixed(2).replace(/\.?0+$/, '')}바퀴, copy ${Math.floor(st.q + 1e-9)}개`);
    txt(ui.meta, st.mode === 'theta' ? `theta replication · fork 2개 · 고친 오류 ${st.fixed}` : `rolling circle replication · nick 1곳 · ${st.q}바퀴 · 남은 오류 ${st.left}`);
  }
  draw();
  say('origin에서 시작해요. ‘복제 진행’을 눌러 보세요.', true);
  return {
    destroy() {}, _st: st,
    _mode: (m) => { sg.set(m); init(m); draw(); },
    _go: (n) => { go(n); return { p: st.p, q: st.q, dna: st.mode === 'theta' ? (st.p >= 1 ? 2 : 1) : 1 + Math.floor(st.q + 1e-9) }; },
    _err: () => { err(); return { fixed: st.fixed, left: st.left }; },
  };
}

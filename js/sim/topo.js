/* 28.2 topoisomerase: 3 kb plasmid의 Lk = Tw + Wr
   - Topo I: 한 가닥을 끊고 돌려 Lk를 1씩 relaxed 쪽으로(에너지 필요 없음, favorable)
   - Topo II: 두 가닥을 끊고 ATP로 negative supercoil 2개를 넣음(Lk −2)
   - helicase로 풀기: 닫힌 고리에서 Tw −1 → Wr +1 (fork 앞의 positive supercoil)
   - supercoiling의 자유 에너지 ΔG = (1100 RT / N)(ΔLk)²: 3 kb에서 하나 더 넣는 데 약 30 kJ/mol(슬라이드 숫자와 맞음) */
import { s, set, txt, card, pane, button, sayer, tally } from './kit.js';

const N = 3000, LK0 = N / 10.5, RT = 2.479, K = (1100 * RT) / N;
const NOTES = [
  'Topo I은 한 가닥만 끊고 relaxation은 thermodynamically favorable해서 에너지가 필요 없어요. Topo II는 두 가닥을 끊고 ATP의 자유 에너지로 negative supercoil을 넣어요(슬라이드 10 p.5–6). 세 단계: 끊기, 그 틈으로 풀기, 다시 잇기.',
  'Topo I의 메커니즘(슬라이드): DNA가 효소의 cavity에 들어가고, Tyr 723의 OH가 한 가닥 backbone의 phosphoryl을 공격해 끊으며 free 5′-OH가 생겨요. 끊긴 가닥이 남은 가닥 주위로 돌아 supercoil이 풀린 뒤 다시 이어요.',
  'Lk(linking number) = Tw(twist) + Wr(writhe)는 교과서의 정의예요. relaxed DNA는 10.5 bp에 한 바퀴라 3 kb plasmid의 Lk₀ ≈ 286이에요. 가닥을 끊지 않으면 Lk는 바뀌지 않아서, helicase가 풀면(Tw 감소) 그만큼 Wr가 늘어 fork 앞에 positive supercoil이 생겨요.',
  '에너지: supercoiling의 자유 에너지를 (1100 RT / N)(ΔLk)²로 셌어요(N = 3000 bp, 25 °C). 자연 DNA 정도(σ ≈ −0.05, ΔLk ≈ −14)에서 하나를 더 넣으면 약 26–30 kJ/mol이라 슬라이드의 ‘3 kb plasmid에 약 30 kJ/mol’과 맞아요.',
  '세균의 Topo II(DNA gyrase)가 negative supercoil을 넣어요. 그림의 Topo I은 relaxed 쪽으로만 한 바퀴씩 움직이게 했어요(세균 Topo I은 negative supercoil만 풀어요).',
];

export function mount(root) {
  const ui = card(root, {
    title: 'topoisomerase: 끊고, 풀고, 다시 잇기',
    lead: '3 kb plasmid예요. Topo I, Topo II, helicase를 눌러 linking number(Lk), twist(Tw), writhe(Wr)와 supercoil이 어떻게 바뀌는지 보세요. 오른쪽은 supercoil을 하나 더 넣는 데 드는 에너지예요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { lk: Math.round(LK0) - 14, tw: LK0, atp: 0, t1: 0, t2: 0, hel: 0 };

  const A = pane(ui.stage, 'plasmid의 모양 (crossing 하나 = writhe 1)', '0 0 440 280', 'plasmid의 supercoil');
  const v = A.svg;
  const shape = s('g', {}, v);
  const lab = s('text', { x: 220, y: 262, 'text-anchor': 'middle', class: 't-m t-b' }, v, '');
  const eq = s('text', { x: 220, y: 30, 'text-anchor': 'middle', class: 't-m t-b' }, v, '');

  const B = pane(ui.stage, 'supercoil의 자유 에너지', '0 0 440 280', 'ΔLk에 따른 supercoiling 자유 에너지');
  const bv = B.svg;
  const XL = -20, XR = 10, X0 = 50, X1 = 420, Y0 = 240, Y1 = 30, GMAX = 400;
  const xOf = (d) => X0 + ((d - XL) / (XR - XL)) * (X1 - X0);
  const yOf = (g) => Y0 - (g / GMAX) * (Y0 - Y1);
  s('path', { d: `M${X0} ${Y1}V${Y0}H${X1}`, class: 's-thin' }, bv);
  [-20, -15, -10, -5, 0, 5, 10].forEach((d) => { s('path', { d: `M${xOf(d)} ${Y0}v5`, class: 's-thin' }, bv); s('text', { x: xOf(d), y: Y0 + 18, 'text-anchor': 'middle', class: 't-s t-mute' }, bv, String(d)); });
  [100, 200, 300, 400].forEach((g) => s('text', { x: X0 - 6, y: yOf(g) + 4, 'text-anchor': 'end', class: 't-s t-mute' }, bv, String(g)));
  s('text', { x: (X0 + X1) / 2, y: Y0 + 36, 'text-anchor': 'middle', class: 't-s t-mute' }, bv, 'ΔLk = Lk − Lk₀ (−: negative supercoil)');
  s('text', { x: X0 + 4, y: Y1 - 10, class: 't-s t-mute' }, bv, 'ΔG (kJ/mol)');
  let d = ''; for (let i = 0; i <= 60; i++) { const x = XL + ((XR - XL) * i) / 60; d += (i ? 'L' : 'M') + xOf(x).toFixed(1) + ' ' + yOf(K * x * x).toFixed(1); }
  s('path', { d, class: 'tp-cur' }, bv);
  const dot = s('circle', { r: 6, class: 'tp-dot' }, bv);
  const nextL = s('path', { d: '', class: 'tp-next' }, bv);
  const nextT = s('text', { x: 0, y: 0, class: 't-s t-b t-red' }, bv, '');

  const tl = tally(ui.root, [['lk', 'Lk (linking number)'], ['tw', 'Tw (twist)'], ['wr', 'Wr (writhe)'], ['sig', 'σ (ΔLk / Lk₀)'], ['g', 'supercoil의 ΔG'], ['atp', 'ATP']]);
  ui.say.after(tl.el);
  button(ui.ctl, 'Topo I (한 가닥 끊기)', () => topo1(), 'btn sm');
  button(ui.ctl, 'Topo II (두 가닥, ATP)', () => topo2(), 'btn sm');
  button(ui.ctl, 'helicase로 10.5 bp 풀기', () => { st.tw -= 1; st.hel += 1; say(`helicase가 10.5 bp를 풀었어요. 가닥을 끊지 않았으니 Lk는 그대로이고, Tw가 1 줄어든 만큼 Wr가 1 늘었어요(positive 쪽). 닫힌 고리에서 풀면 앞쪽이 더 꼬여요.`, true); draw(); }, 'btn ghost sm');
  button(ui.ctl, '처음으로', () => { Object.assign(st, { lk: Math.round(LK0) - 14, tw: LK0, atp: 0, t1: 0, t2: 0, hel: 0 }); say('자연 DNA처럼 negatively supercoiled(ΔLk −14) 상태로 되돌렸어요.', true); draw(); }, 'btn ghost sm');

  const dLk = () => st.lk - LK0;
  function topo1() {
    const dl = dLk(), wr = st.lk - st.tw;
    if (Math.abs(wr) < 0.5) { say('이미 relaxed(Wr ≈ 0)예요. Topo I은 꼬임을 풀 뿐이라 더 할 일이 없어요.', true); return; }
    const dir = wr < 0 ? 1 : -1;
    const g0 = K * dl * dl; st.lk += dir; st.t1 += 1; const g1 = K * dLk() * dLk();
    say(`Topo I: Tyr 723의 OH가 한 가닥의 phosphoryl을 공격해 끊고(free 5′-OH), 끊긴 가닥이 남은 가닥 주위로 한 바퀴 돌아 다시 이어졌어요. Lk ${dir > 0 ? '+1' : '−1'}, supercoil 에너지 ${(g0 - g1).toFixed(0)} kJ/mol이 줄어 스스로 일어나요(ATP 없음).`, true);
    draw();
  }
  function topo2() {
    const g0 = K * dLk() * dLk(); st.lk -= 2; st.t2 += 1; st.atp += 1; const g1 = K * dLk() * dLk();
    say(`Topo II: 두 가닥을 모두 끊고 다른 이중나선을 그 틈으로 지나가게 한 뒤 다시 이어 Lk −2(negative supercoil 2개). supercoil 에너지가 ${(g1 - g0).toFixed(0)} kJ/mol 늘어나는 일이라 ATP를 써요.`, true);
    draw();
  }
  function plect(n, sign) {
    shape.textContent = '';
    const cls = sign < 0 ? 'tp-dna neg' : 'tp-dna pos';
    if (n < 0.5) { s('ellipse', { cx: 220, cy: 146, rx: 150, ry: 80, class: 'tp-dna' }, shape); return; }
    const nn = Math.min(16, Math.round(n));
    const x0 = 70, x1 = 370, A = 34 + Math.max(0, 8 - nn) * 4;
    let d1 = '', d2 = '';
    for (let i = 0; i <= 120; i++) { const t = i / 120, x = x0 + (x1 - x0) * t, y = A * Math.sin(Math.PI * (nn + 1) * t); d1 += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (146 + y).toFixed(1); d2 += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (146 - y).toFixed(1); }
    s('path', { d: `M${x0} 146C${x0 - 40} 146 ${x0 - 40} 112 ${x0 - 12} 112C${x0 + 6} 112 ${x0 + 2} 140 ${x0} 146`, class: cls }, shape);
    s('path', { d: `M${x1} 146C${x1 + 40} 146 ${x1 + 40} 180 ${x1 + 12} 180C${x1 - 6} 180 ${x1 - 2} 152 ${x1} 146`, class: cls }, shape);
    s('path', { d: d1, class: cls }, shape); s('path', { d: d2, class: cls + ' back' }, shape);
    if (n > 16) s('text', { x: 220, y: 214, 'text-anchor': 'middle', class: 't-s t-mute' }, shape, `crossing ${Math.round(n)}개 중 16개만 그림`);
  }
  function draw() {
    const wr = st.lk - st.tw, dl = dLk();
    plect(Math.abs(wr), wr);
    txt(eq, `Lk ${st.lk} = Tw ${st.tw.toFixed(1)} + Wr ${wr.toFixed(1)}`);
    txt(lab, Math.abs(wr) < 0.5 ? 'relaxed' : wr < 0 ? `negative supercoil ${Math.round(-wr)}` : `positive supercoil ${Math.round(wr)}`);
    const g = K * dl * dl;
    const cx = xOf(Math.max(XL, Math.min(XR, dl)));
    set(dot, { cx: cx.toFixed(1), cy: yOf(Math.min(GMAX, g)).toFixed(1) });
    const gn = K * (dl - 1) * (dl - 1);
    const nx = xOf(Math.max(XL, Math.min(XR, dl - 1)));
    set(nextL, { d: `M${cx.toFixed(1)} ${yOf(Math.min(GMAX, g)).toFixed(1)}L${nx.toFixed(1)} ${yOf(Math.min(GMAX, gn)).toFixed(1)}` });
    set(nextT, { x: Math.min(330, cx + 10), y: Math.max(48, yOf(Math.min(GMAX, g)) - 12) }); txt(nextT, dl - 1 >= XL ? `negative supercoil 하나 더: +${(gn - g).toFixed(0)} kJ/mol` : '');
    tl.set('lk', st.lk, `Lk₀ ≈ ${LK0.toFixed(0)}`); tl.set('tw', st.tw.toFixed(1), '10.5 bp에 한 바퀴'); tl.set('wr', wr.toFixed(1)); tl.set('sig', (dl / LK0).toFixed(3)); tl.set('g', `${g.toFixed(0)} kJ`, 'mol당'); tl.set('atp', st.atp, `Topo II ${st.t2}번`);
    txt(ui.meta, `3 kb plasmid · ΔLk ${dl.toFixed(1)} · Topo I ${st.t1}번, Topo II ${st.t2}번, helicase ${st.hel}번`);
  }
  draw();
  say('자연 DNA처럼 negatively supercoiled(ΔLk −14)예요. Topo I을 눌러 풀어 보거나, Topo II로 더 꼬아 보세요.', true);
  return { destroy() {}, _st: st };
}

/* 28.1c, 28.3 replication fork: helicase를 밀면 fork가 열리고, leading strand는 이어서, lagging strand는 Okazaki fragment로
   효소마다 끄고 켜기: topoisomerase(앞쪽 꼬임), helicase, SSB(ssDNA 보호), primase(RNA primer), Pol III(합성), Pol I(primer를 DNA로), ligase(nick 잇기)
   단위 하나 = 100 nt(그림), primer는 그림에서 단위 하나로 크게 그림 */
import { s, h, set, txt, loop, card, pane, button, toggle, sayer, tally, dragX, REDUCED } from './kit.js';

const L = 60, P = 1, FRAG = 12;
const ENZ = [['topo', 'topoisomerase'], ['ssb', 'SSB'], ['primase', 'primase'], ['pol3', 'Pol III'], ['pol1', 'Pol I'], ['lig', 'DNA ligase']];
const NOTES = [
  '순서와 효소는 슬라이드 10 p.7–8 그대로예요: topoisomerase I, II가 supercoil을 줄이고, helicase가 dsDNA를 ssDNA로(replication fork), SSB가 ssDNA에 붙어 보호, leading strand는 Pol III가 5′ → 3′로 연속, lagging strand는 primase가 RNA primer → Pol III가 Okazaki fragment → Pol I이 RNA primer를 DNA로 → DNA ligase가 연결.',
  '그림의 한 칸은 약 100 nt예요. E. coli의 Okazaki fragment는 1000–2000 nt라 12칸(1200 nt)마다 primer를 깔게 했어요. 실제 RNA primer는 10 nt 남짓인데 보이게 한 칸으로 그렸어요.',
  '꼬임: 두 가닥을 10.5 bp 풀 때마다 fork 앞쪽에 positive supercoil이 하나씩 쌓여요. 그림은 topoisomerase가 없으면 쌓인 꼬임 때문에 helicase가 더 풀지 못한다고 놓았어요(멈추는 값은 모형).',
  'SSB: 드러난 ssDNA를 nuclease로부터 보호하고 polymerase가 오면 떨어져요(슬라이드). 그림은 SSB가 없으면 드러난 ssDNA가 일정 확률로 잘린다고 놓았어요(모형).',
  'ligase는 DNA의 3′-OH와 DNA의 5′-phosphate 사이 nick만 이어요. 그래서 Pol I이 RNA primer를 DNA로 바꾼 뒤에야 이을 수 있어요. 에너지원: 세균 NAD⁺, 진핵생물 ATP(슬라이드 p.4).',
  'leading strand의 처음 primer(왼쪽 끝, origin 쪽)는 그림 밖의 반대쪽 fork가 처리한다고 보고 세지 않았어요.',
];

export function mount(root, variant) {
  const ui = card(root, {
    title: variant === 'pol' ? 'fork에서 효소들이 일을 나누기: 하나씩 꺼 보기' : 'replication fork: helicase를 밀어 복제하기',
    lead: variant === 'pol' ? '‘자동으로 진행’을 켠 채로 효소를 하나씩 꺼 보세요. Pol III를 끄면 합성이 멈추고, Pol I을 끄면 RNA primer가, ligase를 끄면 nick이 남고, topoisomerase를 끄면 꼬임이 쌓이고, SSB를 끄면 ssDNA가 잘려요. Pol II는 수선 효소라 fork에서는 쓰지 않아요(28.4).' : '‘자동으로 진행’을 켜거나 helicase(6각 고리)를 오른쪽으로 끌어 보세요. leading strand는 이어서, lagging strand는 조각(Okazaki fragment)으로 만들어져요. 효소를 하나씩 끄면 무엇이 쌓이는지 보세요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  const on = Object.fromEntries(ENZ.map(([k]) => [k, true]));
  const init = () => Object.assign(st, { f: 4, lead: 2, frags: [], sc: 0, auto: false, push: 0, broken: null, t: 0, said: {}, ssExposed: 0, done: false, primT: 0 });
  init();

  const A = pane(ui.stage, 'replication fork (왼쪽이 이미 복제된 쪽)', '0 0 640 300', 'replication fork');
  const v = A.svg;
  const X = (u) => 30 + u * (580 / L);
  const YT0 = 66, YT1 = 86, YB0 = 234, YB1 = 214, YM = 150;
  const g = {
    par: s('g', {}, v), lead: s('g', {}, v), lag: s('g', {}, v), ssb: s('g', {}, v), enz: s('g', {}, v),
  };
  s('text', { x: 18, y: YT0 + 4, 'text-anchor': 'middle', class: 't-s t-b' }, v, '3′');
  s('text', { x: 18, y: YB0 + 4, 'text-anchor': 'middle', class: 't-s t-b' }, v, '5′');
  s('text', { x: 622, y: YM - 10, 'text-anchor': 'middle', class: 't-s t-b' }, v, '5′');
  s('text', { x: 622, y: YM + 18, 'text-anchor': 'middle', class: 't-s t-b' }, v, '3′');
  s('text', { x: 40, y: 24, class: 't-s t-b' }, v, 'leading strand: 5′ → 3′로 이어서 (fork 쪽으로)');
  s('text', { x: 40, y: 288, class: 't-s t-b' }, v, 'lagging strand: Okazaki fragment (fork 반대쪽으로)');
  const heli = s('g', { class: 'fk-heli', tabindex: 0, role: 'slider', 'aria-label': 'helicase', 'aria-valuemin': 0, 'aria-valuemax': L }, v);
  for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i; s('circle', { cx: 13 * Math.cos(a), cy: 13 * Math.sin(a), r: 7, class: 'fk-hs' }, heli); }
  s('circle', { r: 22, class: 'fk-hit' }, heli);
  const topoG = s('g', { class: 'fk-topo' }, v); s('rect', { x: -26, y: -16, width: 52, height: 32, rx: 10 }, topoG); s('text', { y: 4, 'text-anchor': 'middle', class: 't-s t-b' }, topoG, 'topo');
  const scT = s('text', { x: 0, y: YM + 44, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, '');
  const msgT = s('text', { x: 330, y: 126, 'text-anchor': 'middle', class: 't-s t-b t-red' }, v, '');

  const tl = tally(ui.root, [['fork', 'fork가 지나간 길이'], ['frag', 'Okazaki fragment'], ['prim', '남은 RNA primer'], ['nick', '남은 nick'], ['sc', 'fork 앞 꼬임'], ['ss', '드러난 ssDNA']]);
  ui.say.after(tl.el);
  const tAuto = toggle(ui.ctl, '자동으로 진행', false, (x) => { st.auto = x; if (x) say('helicase가 ATP를 써서 두 가닥을 풀며 오른쪽으로 가요.', true); kick(); });
  button(ui.ctl, 'helicase로 조금 풀기', () => { st.push += 5; kick(); }, 'btn sm');
  const grp = h('div', { class: 'fk-enz' }, ui.ctl);
  h('span', { class: 'sim-grp-k' }, grp, '효소');
  const tg = {};
  ENZ.forEach(([k, name]) => { tg[k] = toggle(grp, name, true, (x) => { on[k] = x; talk(k, x); kick(); }); });
  button(ui.ctl, '처음으로', () => { init(); tAuto.set(false); say('처음 모습으로 되돌렸어요. 효소 설정은 그대로예요.', true); draw(); }, 'btn ghost sm');

  dragX(heli, { svg: v, onDelta: (dx) => { st.push += dx / (580 / L); kick(); } });
  heli.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); st.push += 2; kick(); } });

  function talk(k, x) {
    const m = {
      topo: ['topoisomerase가 fork 앞의 꼬임(positive supercoil)을 풀어요.', 'topoisomerase를 껐어요. 풀 때마다 fork 앞에 꼬임이 쌓여요. 계속 밀어 보세요.'],
      ssb: ['SSB가 드러난 ssDNA에 붙어 보호해요.', 'SSB를 껐어요. 드러난 ssDNA가 nuclease에 잘릴 수 있어요.'],
      primase: ['primase가 lagging strand에 RNA primer를 깔아요.', 'primase를 껐어요. lagging strand에 primer가 없어 Okazaki fragment를 시작하지 못해요.'],
      pol3: ['Pol III가 두 가닥을 합성해요.', 'Pol III를 껐어요. 새 DNA가 만들어지지 않아요.'],
      pol1: ['Pol I이 RNA primer를 지우고 DNA로 채워요.', 'Pol I을 껐어요. Okazaki fragment 사이에 RNA primer가 남아요.'],
      lig: ['DNA ligase가 nick을 이어요.', 'ligase를 껐어요. 조각 사이 nick이 이어지지 않아요.'],
    }[k];
    say(m[x ? 0 : 1], true);
  }

  /* 한 걸음 */
  function step(dt) {
    let busy = false;
    if (st.broken !== null || st.done) return false;
    // helicase
    const want = (st.auto ? 3.2 * dt : 0) + Math.min(st.push, 8 * dt);
    st.push = Math.max(0, st.push - Math.min(st.push, 8 * dt));
    if (want > 0) {
      busy = true;
      const stall = st.sc >= 80;
      if (stall) { if (!st.said.stall) { st.said.stall = 1; say('fork 앞에 꼬임(positive supercoil)이 너무 많이 쌓여 helicase가 더 풀지 못해요. topoisomerase가 꼬임을 풀어야 해요.', true); } }
      else { const d = Math.min(want, L - st.f); st.f += d; st.sc += d * 9.5; if (st.f >= L - 0.01) { st.done = true; say(`끝까지 복제했어요. Okazaki fragment ${st.frags.length}개, 남은 RNA primer ${st.frags.filter((x) => x.st === 'primer').length}개, 남은 nick ${st.frags.filter((x) => x.st === 'nick').length}개.`, true); } }
    }
    // topoisomerase
    if (on.topo && st.sc > 0) { st.sc = Math.max(0, st.sc - 45 * dt); busy = true; if (st.sc < 60) st.said.stall = 0; }
    // leading strand: Pol III
    if (on.pol3 && st.lead < st.f - 0.6) { st.lead = Math.min(st.f - 0.6, st.lead + 8 * dt); busy = true; }
    // lagging strand
    const last = st.frags.length ? st.frags[st.frags.length - 1].s : 0;
    const exposed = st.f - last;
    st.primT += dt;
    if (on.primase && exposed >= FRAG + 4.6 && st.primT > 0.25) {
      st.frags.push({ s: st.f - 4.6, e: st.f - 4.6 - P, st: 'gap', t: 0 });
      st.primT = 0; busy = true;
    }
    st.frags.forEach((fr, i) => {
      const prevS = i ? st.frags[i - 1].s : 0; // 다음(왼쪽) 조각의 5′ 끝
      if (fr.st === 'gap') {
        if (on.pol3) { fr.e = Math.max(prevS, fr.e - 8 * dt); busy = true; if (fr.e <= prevS + 1e-6) fr.st = i ? 'primer' : 'nick'; }
      } else if (fr.st === 'primer' && on.pol1) { fr.t += dt; busy = true; if (fr.t > 0.6) { fr.st = 'nick'; fr.t = 0; } }
      else if (fr.st === 'nick' && on.lig) { fr.t += dt; busy = true; if (fr.t > 0.4) { fr.st = 'sealed'; } }
    });
    // 드러난 ssDNA: SSB가 없으면 잘릴 수 있음
    const lastS = st.frags.length ? st.frags[st.frags.length - 1].s : 0;
    let ssLen = Math.max(0, st.f - 4.5 - lastS);
    st.frags.forEach((fr, i) => { if (fr.st === 'gap') ssLen += Math.max(0, fr.e - (i ? st.frags[i - 1].s : 0)); });
    st.ssExposed = ssLen;
    if (!on.ssb && ssLen > 6 && Math.random() < 0.12 * dt * ssLen / 6) {
      st.broken = lastS + Math.random() * Math.max(1, st.f - 4.5 - lastS);
      say('SSB가 없어 드러난 ssDNA가 nuclease에 잘렸어요. fork가 무너져 복제가 멈췄어요. SSB를 켜고 ‘처음으로’를 눌러 보세요.', true);
    }
    if (!on.primase && exposed > FRAG * 1.5 && !st.said.prim) { st.said.prim = 1; say('primase가 없어 lagging strand에 primer를 깔지 못해요. leading strand만 만들어지고 lagging 쪽 ssDNA가 길게 드러나요.', true); }
    if (!on.pol1 && st.frags.filter((x) => x.st === 'primer').length >= 2 && !st.said.pol1) { st.said.pol1 = 1; say('Pol I이 없어 RNA primer(빨강)가 조각 사이에 남아요. RNA가 남은 자리는 ligase도 이을 수 없어요.', true); }
    if (!on.lig && st.frags.filter((x) => x.st === 'nick').length >= 2 && !st.said.lig) { st.said.lig = 1; say('ligase가 없어 조각 사이 nick(틈)이 이어지지 않아요. 3′-OH와 5′-phosphate 사이 phosphodiester bond가 없어요.', true); }
    return busy || st.auto;
  }

  function draw() {
    const f = st.f, xf = X(f);
    // 부모 가닥
    g.par.textContent = '';
    const wave = (y0, phase) => { const amp = 3 + Math.min(10, st.sc / 9); let d = `M${xf + 22} ${y0}`; for (let x = xf + 22; x <= X(L); x += 6) d += `L${x.toFixed(1)} ${(y0 + amp * Math.sin((x / 9) + phase) * (st.sc > 2 ? 1 : 0.4)).toFixed(1)}`; return d; };
    s('path', { d: wave(YM - 8, 0), class: 'fk-par top' }, g.par); s('path', { d: wave(YM + 8, Math.PI), class: 'fk-par bot' }, g.par);
    s('path', { d: `M${X(0)} ${YT0}H${xf - 40}C${xf - 18} ${YT0} ${xf - 8} ${YM - 8} ${xf + 22} ${YM - 8}`, class: 'fk-par top' }, g.par);
    const brokenX = st.broken !== null ? X(st.broken) : null;
    s('path', { d: `M${X(0)} ${YB0}H${xf - 40}C${xf - 18} ${YB0} ${xf - 8} ${YM + 8} ${xf + 22} ${YM + 8}`, class: 'fk-par bot' + (brokenX ? ' cut' : '') }, g.par);
    if (brokenX) { s('path', { d: `M${brokenX - 6} ${YB0 - 10}L${brokenX + 6} ${YB0 + 10}M${brokenX + 6} ${YB0 - 10}L${brokenX - 6} ${YB0 + 10}`, class: 'fk-x' }, g.par); }
    // leading
    g.lead.textContent = '';
    s('rect', { x: X(0), y: YT1 - 4, width: X(P) - X(0), height: 8, rx: 3, class: 'fk-rna' }, g.lead);
    const leadEnd = Math.min(st.lead, f - 4.3);
    if (leadEnd > P) s('path', { d: `M${X(P)} ${YT1}H${X(leadEnd)}`, class: 'fk-dna' }, g.lead);
    if (leadEnd > P + 1) s('path', { d: `M${X(leadEnd)} ${YT1}m-6 -5l7 5l-7 5`, class: 'fk-arrow' }, g.lead);
    // lagging
    g.lag.textContent = ''; g.ssb.textContent = '';
    st.frags.forEach((fr, i) => {
      const prevS = i ? st.frags[i - 1].s : 0;
      const dnaFrom = fr.st === 'gap' ? fr.e : prevS, dnaTo = fr.s - P;
      const nextFr = st.frags[i + 1];
      const myPrimer = !nextFr || nextFr.st === 'gap' || nextFr.st === 'primer';
      if (dnaTo > dnaFrom) s('path', { d: `M${X(dnaFrom)} ${YB1}H${X(Math.min(dnaTo, f - 4.3))}`, class: 'fk-dna lag' }, g.lag);
      // primer 자리: 다음 조각이 Pol I으로 바꾸기 전까지 RNA
      if (myPrimer) s('rect', { x: X(fr.s - P), y: YB1 - 4, width: X(fr.s) - X(fr.s - P), height: 8, rx: 3, class: 'fk-rna' }, g.lag);
      else s('path', { d: `M${X(fr.s - P)} ${YB1}H${X(fr.s)}`, class: 'fk-dna lag' }, g.lag);
      if (fr.st === 'gap') s('path', { d: `M${X(fr.e)} ${YB1}m6 -5l-7 5l7 5`, class: 'fk-arrow' }, g.lag);
      if (fr.st === 'nick' && i) s('path', { d: `M${X(prevS - P)} ${YB1 - 9}V${YB1 + 9}`, class: 'fk-nick' }, g.lag);
    });
    // ssDNA와 SSB
    const exposedFrom = st.frags.length ? st.frags[st.frags.length - 1].s : 0;
    for (let u = exposedFrom + 0.6; u < f - 4.5; u += 1.4) { if (on.ssb) s('circle', { cx: X(u), cy: YB0 - 7, r: 4.2, class: 'fk-ssb' }, g.ssb); else s('path', { d: `M${X(u) - 3} ${YB0 + 6}h6`, class: 'fk-bare' }, g.ssb); }
    // 효소
    g.enz.textContent = '';
    if (on.pol3) {
      s('ellipse', { cx: X(Math.min(st.lead, f - 4.3)), cy: (YT0 + YT1) / 2, rx: 16, ry: 18, class: 'fk-pol' }, g.enz); s('text', { x: X(Math.min(st.lead, f - 4.3)), y: (YT0 + YT1) / 2 + 4, 'text-anchor': 'middle', class: 't-s t-b fk-pt' }, g.enz, 'III');
      const cur = st.frags.find((x) => x.st === 'gap');
      if (cur) { s('ellipse', { cx: X(cur.e), cy: (YB0 + YB1) / 2, rx: 16, ry: 18, class: 'fk-pol' }, g.enz); s('text', { x: X(cur.e), y: (YB0 + YB1) / 2 + 4, 'text-anchor': 'middle', class: 't-s t-b fk-pt' }, g.enz, 'III'); }
    }
    const p1 = st.frags.find((x) => x.st === 'primer');
    if (p1 && on.pol1) { const i = st.frags.indexOf(p1); const xx = X(st.frags[i - 1].s - P / 2); s('ellipse', { cx: xx, cy: (YB0 + YB1) / 2, rx: 14, ry: 16, class: 'fk-pol1' }, g.enz); s('text', { x: xx, y: (YB0 + YB1) / 2 + 4, 'text-anchor': 'middle', class: 't-s t-b' }, g.enz, 'I'); }
    const nk = st.frags.find((x, i) => x.st === 'nick' && i);
    if (nk && on.lig) { const i = st.frags.indexOf(nk); const xx = X(st.frags[i - 1].s - P); s('rect', { x: xx - 12, y: YB1 + 8, width: 24, height: 16, rx: 5, class: 'fk-lig' }, g.enz); s('text', { x: xx, y: YB1 + 20, 'text-anchor': 'middle', class: 't-s t-b' }, g.enz, 'lig'); }
    if (on.primase && f - exposedFrom > FRAG - 2) { s('rect', { x: xf - 52, y: YB0 - 30, width: 46, height: 18, rx: 6, class: 'fk-prim' }, g.enz); s('text', { x: xf - 29, y: YB0 - 17, 'text-anchor': 'middle', class: 't-s t-b' }, g.enz, 'primase'); }
    set(heli, { transform: `translate(${xf.toFixed(1)} ${YM})`, 'aria-valuenow': Math.round(f) });
    topoG.style.display = on.topo ? '' : 'none'; set(topoG, { transform: `translate(${Math.min(X(L) - 30, xf + 90).toFixed(1)} ${YM - 34})` });
    set(scT, { x: Math.min(X(L) - 40, xf + 90) }); txt(scT, st.sc > 4 ? `꼬임 ${Math.round(st.sc)}` : '');
    txt(msgT, st.broken !== null ? 'ssDNA가 잘림' : st.sc >= 80 ? '꼬임 때문에 멈춤' : '');
    const prim = st.frags.filter((fr, i) => { const nx = st.frags[i + 1]; return !nx || nx.st === 'gap' || nx.st === 'primer'; }).length;
    tl.set('fork', `${(f / 10).toFixed(1)} kb`); tl.set('frag', st.frags.length, `${FRAG * 100} nt마다`); tl.set('prim', prim, on.pol1 ? 'Pol I이 지움' : 'Pol I 꺼짐'); tl.set('nick', st.frags.filter((x, i) => x.st === 'nick' && i).length, on.lig ? 'ligase가 이음' : 'ligase 꺼짐'); tl.set('sc', Math.round(st.sc), on.topo ? 'topoisomerase가 풂' : 'topo 꺼짐'); tl.set('ss', `${Math.round(st.ssExposed * 100)} nt`, on.ssb ? 'SSB가 보호' : '보호 없음');
    txt(ui.meta, `fork ${Math.round(f * 100)} nt · leading ${Math.round(Math.max(0, st.lead) * 100)} nt · Okazaki fragment ${st.frags.length} · 이어진 곳 ${st.frags.filter((x) => x.st === 'sealed').length}`);
  }
  lp = loop(root, (dt) => { const b = step(dt); draw(); return b || st.push > 0; });
  draw();
  say('‘자동으로 진행’을 켜 보세요. 효소를 하나 끄고 다시 해 보세요.', true);
  return { destroy() { lp.stop(); }, _st: st, _on: on, _run: (sec) => { for (let i = 0; i < sec * 30; i++) step(1 / 30); draw(); } };
}

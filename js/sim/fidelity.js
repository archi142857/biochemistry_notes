/* 28.0 복제 정확도 3단계: template를 따라 합성(10⁻³–10⁻⁴) → proofreading(10⁻⁶–10⁻⁷) → mismatch repair(10⁻⁹–10⁻¹⁰)
   genome 크기와 단계를 바꾸면 복제 한 번에 생기는 오류 수가 다시 계산된다(슬라이드 10 p.2 숫자) */
import { s, set, txt, card, pane, button, toggle, seg, sayer, tally } from './kit.js';

const GEN = {
  eco: ['E. coli', 4.6e6, 'bp', true],
  hum: ['사람', 3e9, 'bp', true],
  rna: ['RNA virus (한 가닥)', 3e4, 'nt', false],
};
const NOTES = [
  '단계별 오류율은 슬라이드 10 p.2 그대로예요: template를 따라 합성 10³–10⁴ 염기에 1개, proofreading 뒤 10⁶–10⁷에 1개, postreplication mismatch repair 뒤 10⁹–10¹⁰에 1개. 사람 genome(3 × 10⁹ bp)을 틀림없이 옮기려면 1 / (3 × 10⁹)보다 낮아야 해요.',
  '한 가닥은 정보, 다른 가닥은 맞는지 확인하는 기준이자 새 가닥의 template예요(슬라이드). 그래서 double helix가 오류를 가장 적게 해요.',
  'RNA virus: 수업에서는 single strand라 repair를 못 해 돌연변이가 빠르다고 했어요(influenza는 매년 백신). 그림은 mismatch repair와 proofreading이 없다고 놓았어요. coronavirus는 예외로 proofreading exonuclease(nsp14)가 있어 다른 RNA virus보다 오류가 적어요(교과서 밖).',
  '‘복제 한 번’은 오류 수의 평균을 범위의 가운데(기하평균)로 잡고 Poisson 분포에서 하나를 뽑아요.',
];

export function mount(root) {
  const ui = card(root, {
    title: '복제 정확도 3단계: 오류가 얼마나 남나',
    lead: '생물을 고르고 proofreading과 mismatch repair를 켜고 꺼 보세요. 염기 하나당 오류율과 genome을 한 번 복제할 때 남는 오류 수가 다시 계산돼요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { g: 'hum', pr: true, mmr: true, last: null };

  const A = pane(ui.stage, '염기 하나당 오류율 (로그 눈금)', '0 0 440 300', '단계별 오류율');
  const v = A.svg;
  const Y = (e) => 30 + (e / 11) * 240; // 10^-e
  for (let e = 0; e <= 11; e += 1) { s('path', { d: `M60 ${Y(e)}H430`, class: e % 3 ? 'fd-g' : 'fd-g b' }, v); if (e % 3 === 0 || e === 11) s('text', { x: 54, y: Y(e) + 4, 'text-anchor': 'end', class: 't-s t-mute' }, v, e ? `10⁻${sup(e)}` : '1'); }
  const bars = [0, 1, 2].map((i) => ({ r: s('rect', { x: 90 + i * 110, y: Y(0), width: 70, height: 0, rx: 6, class: 'fd-bar b' + i }, v), t: s('text', { x: 125 + i * 110, y: 0, 'text-anchor': 'middle', class: 't-s t-b' }, v, ''), l: s('text', { x: 125 + i * 110, y: 292, 'text-anchor': 'middle', class: 't-s t-b' }, v, ['① template', '② proofreading', '③ mismatch repair'][i]) }));
  const target = s('path', { d: '', class: 'fd-target' }, v);
  const targetT = s('text', { x: 428, y: 0, 'text-anchor': 'end', class: 't-s t-b t-red' }, v, '');

  const B = pane(ui.stage, 'genome 한 번 복제할 때 남는 오류', '0 0 440 300', '복제 한 번의 오류 수');
  const bv = B.svg;
  const bigT = s('text', { x: 220, y: 90, 'text-anchor': 'middle', class: 'fd-big' }, bv, '');
  const subT = s('text', { x: 220, y: 118, 'text-anchor': 'middle', class: 't-s t-b' }, bv, '');
  s('rect', { x: 20, y: 160, width: 400, height: 30, rx: 8, class: 'fd-strip' }, bv);
  const marks = s('g', {}, bv);
  const lastT = s('text', { x: 220, y: 222, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, bv, '');
  const noteT = s('text', { x: 220, y: 250, 'text-anchor': 'middle', class: 't-s t-mute' }, bv, '');

  const tl = tally(ui.root, [['rate', '염기 하나당 오류'], ['err', '복제 한 번에 남는 오류'], ['len', 'genome 길이']]);
  ui.say.after(tl.el);
  seg(ui.ctl, Object.entries(GEN).map(([k, g]) => [k, g[0]]), st.g, (k) => { st.g = k; st.last = null; if (!GEN[k][3]) { tMMR.set(false); tPR.set(false); st.mmr = false; st.pr = false; say('RNA virus: 한 가닥이라 짝 가닥으로 맞는지 볼 수 없어 mismatch repair가 없어요(그림은 proofreading도 없다고 놓음). 그래서 돌연변이가 빨라요.', true); } else say(`${GEN[k][0]} genome: ${fmt(GEN[k][1])} ${GEN[k][2]}.`, true); draw(); }, '생물');
  const tPR = toggle(ui.ctl, '② proofreading', st.pr, (on) => { st.pr = on; st.last = null; say(on ? 'proofreading: 합성하면서 Pol III가 3′ → 5′ exonuclease로 방금 넣은 틀린 염기를 잘라내요. 오류가 약 1000분의 1로 줄어요.' : 'proofreading을 껐어요. 틀린 염기가 그대로 남아요.', true); draw(); });
  const tMMR = toggle(ui.ctl, '③ mismatch repair', st.mmr, (on) => { if (on && !GEN[st.g][3]) { tMMR.set(false); say('한 가닥(RNA virus)은 짝 가닥이 없어 mismatch repair를 할 수 없어요.', true); return; } st.mmr = on; st.last = null; say(on ? 'mismatch repair: 합성이 끝난 뒤 짝이 맞지 않는 자리를 찾아 새 가닥 쪽을 고쳐요. 오류가 다시 약 1000분의 1로 줄어요.' : 'mismatch repair를 껐어요.', true); draw(); });
  button(ui.ctl, '복제 한 번 해 보기', () => { const [lo, hi] = range(); const mean = Math.sqrt(lo * hi) * GEN[st.g][1]; st.last = poisson(mean); say(`복제 한 번: 오류 ${fmt(st.last)}개가 남았어요.${st.g === 'hum' && st.pr && st.mmr ? ' 세 단계가 모두 있어야 사람 genome을 한 번 옮길 때 오류가 몇 개 안 돼요.' : ''}`, true); draw(); }, 'btn sm');

  function range() { let lo = 1e-4, hi = 1e-3; if (st.pr) { lo *= 1e-3; hi *= 1e-3; } if (st.mmr) { lo *= 1e-3; hi *= 1e-3; } return [lo, hi]; }
  function sup(n) { return String(n).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join(''); }
  function fmt(x) { if (x < 1e4) return x < 10 && x % 1 ? x.toFixed(1) : Math.round(x).toLocaleString('en-US'); const e = Math.floor(Math.log10(x) + 1e-9); const m = x / 10 ** e; return `${m.toFixed(1).replace(/\.0$/, '')} × 10${sup(e)}`; }
  const rng = (a, b) => `${fmt(a)}–${fmt(b)}`;
  function poisson(mu) { if (mu > 50) return Math.max(0, Math.round(mu + Math.sqrt(mu) * gauss())); let L = Math.exp(-mu), k = 0, p = 1; do { k += 1; p *= Math.random(); } while (p > L); return k - 1; }
  function gauss() { let u = 0, w = 0; while (!u) u = Math.random(); while (!w) w = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); }

  function draw() {
    const g = GEN[st.g];
    const stages = [[1e-4, 1e-3], [1e-7, 1e-6], [1e-10, 1e-9]];
    const on = [true, st.pr, st.mmr];
    let lo = 1e-4, hi = 1e-3;
    stages.forEach((r, i) => {
      if (i > 0 && on[i]) { lo *= 1e-3; hi *= 1e-3; }
      const e = -Math.log10(Math.sqrt(lo * hi));
      const b = bars[i];
      set(b.r, { y: Y(0), height: (Y(e) - Y(0)).toFixed(1) });
      b.r.classList.toggle('off', !on[i]);
      set(b.t, { y: Y(e) + 16 }); txt(b.t, on[i] ? `10⁻${sup(Math.round(-Math.log10(hi)))}–10⁻${sup(Math.round(-Math.log10(lo)))}` : '꺼짐');
    });
    const ty = Y(Math.log10(3e9));
    set(target, { d: `M60 ${ty.toFixed(1)}H430` }); set(targetT, { y: ty - 6 }); txt(targetT, '1 / (3 × 10⁹): 사람 genome');
    const [l2, h2] = range();
    const eLo = l2 * g[1], eHi = h2 * g[1];
    txt(bigT, rng(eLo, eHi));
    txt(subT, `${g[0]} genome ${fmt(g[1])} ${g[2]}, 복제 한 번에 남는 오류`);
    marks.textContent = '';
    const n = st.last === null ? Math.round(Math.sqrt(eLo * eHi)) : st.last;
    const show = Math.min(120, n);
    for (let i = 0; i < show; i++) { const x = 24 + Math.random() * 392; s('path', { d: `M${x.toFixed(1)} 163V187`, class: 'fd-mk' }, marks); }
    txt(lastT, st.last === null ? '' : `방금 복제: 오류 ${fmt(st.last)}개`);
    txt(noteT, n > 120 ? `빨간 줄 120개만 그렸어요(실제 ${fmt(n)}개)` : '빨간 줄 하나 = 오류 하나');
    tl.set('rate', `10⁻${sup(Math.round(-Math.log10(h2)))}–10⁻${sup(Math.round(-Math.log10(l2)))}`); tl.set('err', rng(eLo, eHi)); tl.set('len', fmt(g[1]), g[2]);
    txt(ui.meta, `${g[0]} · ① template ${st.pr ? '· ② proofreading ' : ''}${st.mmr ? '· ③ mismatch repair ' : ''}· 염기 하나당 오류 10⁻${sup(Math.round(-Math.log10(h2)))}–10⁻${sup(Math.round(-Math.log10(l2)))}`);
  }
  draw();
  say('셋 다 켜진 상태예요. proofreading이나 mismatch repair를 꺼 보세요.', true);
  return { destroy() {}, _st: st, _range: range };
}

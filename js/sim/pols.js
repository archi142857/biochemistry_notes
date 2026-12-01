/* 28.3b DNA polymerase I, II, III: 일을 맡겨 보고 가진 활성으로 되는지 보기
   - proofreading: 새 가닥 3′ 끝에 틀린 염기(template G 맞은편 A) → 3′ → 5′ exonuclease로 떼고 다시 합성 (Pol I, Pol II, Pol III 모두 가능, Pol III는 ε)
   - RNA primer 교체: nick 앞의 RNA primer를 5′ → 3′ exonuclease로 떼며 DNA로 채움 (Pol I만). 마지막 nick은 DNA ligase
   활성: Pol I = 5′ → 3′ polymerase + 3′ → 5′ exo(Klenow fragment) + 5′ → 3′ exo(small fragment), Pol II = 5′ → 3′ exo 없음, Pol III = α(polymerase) + ε(3′ → 5′), 5′ → 3′ exo 없음(교과서) */
import { s, h, txt, card, pane, button, seg, sayer, tally, REDUCED } from './kit.js';

const TPL = 'TACGGCTGCAGCGTTA'; // template 3′ → 5′ (왼쪽이 3′), 8번째가 G
const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
const NEW = TPL.split('').map((b) => COMP[b]).join(''); // 새 가닥 5′ → 3′
const ENZ = {
  pol1: { name: 'Pol I', i: '이', n: '은', act: { pol: 1, exo3: 1, exo5: 1 }, parts: 'Klenow fragment(polymerase + 3′ → 5′) + small fragment(5′ → 3′)' },
  pol2: { name: 'Pol II', i: '가', n: '는', act: { pol: 1, exo3: 1, exo5: 0 }, parts: '5′ → 3′ exonuclease가 없어 proofreading으로 repair만' },
  pol3: { name: 'Pol III', i: '가', n: '는', act: { pol: 1, exo3: 1, exo5: 0 }, parts: 'core = α(polymerase) + ε(3′ → 5′) + θ, holoenzyme은 subunit 10개' },
};
const ACT = [['pol', '5′ → 3′ polymerase'], ['exo3', '3′ → 5′ exonuclease'], ['exo5', '5′ → 3′ exonuclease']];
const NOTES = [
  '보충 p.14–16과 1130 수업을 따랐어요. Pol I은 polymerase와 exonuclease 두 개(3′ → 5′, 5′ → 3′)를 가져요. 3′ → 5′는 방금 넣은 염기를 뒤돌아보고 떼는 proofreading이에요. 5′ → 3′는 nick 앞의 RNA primer나 손상된 가닥을 밀어내며 바꾸는 일이에요.',
  'Pol I은 large fragment(Klenow fragment: polymerase + 3′ → 5′)와 small fragment(5′ → 3′)로 되어 있어요. Pol II는 5′ → 3′ exonuclease가 없어 primer를 지우지 못해요. proofreading으로 repair만 해요. Pol III는 복제와 합성만 맡고, core의 ε가 proofreading을 해요.',
  'Pol III에 5′ → 3′ exonuclease가 없다는 것은 교과서 내용이에요. 슬라이드에는 “Pol III는 복제와 합성만”이라고만 있어요.',
  'Pol I은 마지막 nucleotide까지 넣어도 마지막 phosphodiester bond는 만들지 못해요. 남은 nick은 DNA ligase가 이어요(1130).',
];

export function mount(root) {
  const ui = card(root, {
    title: 'DNA polymerase I, II, III: 누가 이 일을 할 수 있나',
    lead: '할 일을 고르고 효소를 눌러 맡겨 보세요. 그 효소가 가진 활성으로 되는지 바로 보여요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = {};
  let timer = 0;
  const init = (task) => {
    clearTimeout(timer);
    Object.assign(st, { task, busy: false, who: null, fixed: 0, nick: false, sealed: false, done: false, tries: [] });
    if (task === 'proof') st.top = NEW.slice(0, 7).split('').map((b) => ({ b, k: 'new' })).concat([{ b: 'A', k: 'bad' }]);
    else st.top = NEW.split('').map((b, i) => (i >= 6 && i < 10 ? { b: b === 'T' ? 'U' : b, k: 'rna' } : { b, k: 'new' }));
    st.nickAt = task === 'primer' ? 6 : -1; // 이 칸 앞에 nick
  };
  init('proof');

  const A = pane(ui.stage, '새 가닥(위, 5′ → 3′)과 template(아래). 고른 효소가 가진 활성은 그 아래에', '0 0 640 250', 'DNA polymerase');
  const v = A.svg;
  const X0 = 26, DX = 26, YT = 92, YB = 150;
  const g = s('g', {}, v);
  s('text', { x: 12, y: YT + 5, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, '5′');
  s('text', { x: 12, y: YB + 5, 'text-anchor': 'middle', class: 't-s t-b' }, v, '3′');
  s('text', { x: X0 + 16 * DX + 2, y: YB + 5, 'text-anchor': 'start', class: 't-s t-b' }, v, '5′');
  const chips = s('g', {}, v);
  const msg = s('text', { x: 320, y: 30, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, '');

  const tl = tally(ui.root, [['who', '맡긴 효소'], ['fix', '고친 염기'], ['prim', '남은 RNA primer'], ['nick', 'nick']]);
  ui.say.after(tl.el);
  const sg = seg(ui.ctl, [['proof', '틀린 염기 고치기'], ['primer', 'RNA primer 지우기']], 'proof', (k) => { init(k); say(intro(), true); draw(); }, '할 일');
  const eb = h('div', { class: 'pl-enz' }, ui.ctl);
  Object.entries(ENZ).forEach(([k, e]) => button(eb, e.name, () => use(k), 'btn sm'));
  const ligB = button(eb, 'DNA ligase', () => seal(), 'btn ghost sm');
  button(ui.ctl, '처음으로', () => { init(st.task); say(intro(), true); draw(); }, 'btn ghost sm');

  const intro = () => (st.task === 'proof' ? '새 가닥 끝에 template G의 짝(C)이 아닌 A가 붙었어요. 어느 효소가 고칠 수 있을까요?' : 'Okazaki fragment 사이 nick 앞에 RNA primer가 남아 있어요. 어느 효소가 primer를 DNA로 바꿀 수 있을까요?');

  function use(k, instant = false) {
    if (st.busy) return;
    if (st.done) { say('이미 끝났어요. 다른 일을 고르거나 ‘처음으로’를 눌러 보세요.', true); return; }
    const e = ENZ[k];
    st.who = k; st.tries.push(k);
    if (st.task === 'proof') {
      say(`${e.name}${e.i} 멈추고 뒤로 돌아가(3′ → 5′ exonuclease) 틀린 A를 떼어 냈어요. 그리고 5′ → 3′로 C를 넣고 합성을 이어 가요.${k === 'pol3' ? ' Pol III에서는 ε subunit이 이 일을 해요.' : k === 'pol2' ? ' Pol II도 3′ → 5′ exonuclease가 있어 proofreading은 돼요.' : ''}`, true);
      run([() => { st.top.pop(); st.fixed += 1; }, ...NEW.slice(7).split('').map((b) => () => { st.top.push({ b, k: 'new' }); })], instant, () => { st.done = true; say(`고쳤어요. ${e.name}${e.n} 3′ → 5′ exonuclease가 있어 proofreading을 할 수 있어요. 세 효소 모두 이 일은 할 수 있어요.`); });
    } else {
      if (!e.act.exo5) {
        say(`${e.name}${e.n} nick까지 와서 멈췄어요. 5′ → 3′ exonuclease가 없어 앞의 RNA primer를 떼어 내지 못해요.${k === 'pol2' ? ' 그래서 Pol II는 primer 제거와 조각 잇기를 못 하고 proofreading으로 repair만 해요.' : ' Pol III는 복제와 합성만 맡아요.'}`, true);
        draw(); return;
      }
      say('Pol I이 nick에 붙어 5′ → 3′ exonuclease로 RNA primer를 하나씩 떼어 내며, 그 자리를 DNA로 채워요.', true);
      const steps = [];
      for (let i = 6; i < 10; i++) steps.push(() => { st.top[i] = { b: NEW[i], k: 'fill' }; st.nickAt = i + 1; });
      run(steps, instant, () => { st.nick = true; st.done = false; say('primer가 모두 DNA로 바뀌었어요. 그런데 Pol I은 마지막 phosphodiester bond를 만들지 못해 nick이 하나 남았어요. DNA ligase를 눌러 보세요.'); });
    }
  }
  function seal() {
    if (st.busy) return;
    if (st.task !== 'primer' || !st.nick) { say(st.task === 'primer' && st.top.some((x) => x.k === 'rna') ? 'DNA ligase는 DNA의 3′-OH와 5′-phosphate 사이 nick만 이어요. 먼저 RNA primer를 DNA로 바꿔야 해요.' : '지금은 이을 nick이 없어요.', true); return; }
    st.nick = false; st.sealed = true; st.done = true; st.nickAt = -1;
    say('DNA ligase가 nick을 phosphodiester bond로 이었어요. RNA primer 없이 이어진 DNA가 됐어요.', true);
    draw();
  }
  function run(steps, instant, end) {
    if (instant || REDUCED) { steps.forEach((f) => f()); end(); draw(); return; }
    st.busy = true;
    let i = 0;
    const tick = () => { if (i < steps.length) { steps[i++](); draw(); timer = setTimeout(tick, 260); } else { st.busy = false; end(); draw(); } };
    tick();
  }

  function draw() {
    g.textContent = '';
    const n = TPL.length;
    for (let i = 0; i < n; i++) {
      const x = X0 + i * DX + 12;
      const b = s('g', { class: 'pl-b' }, g); s('rect', { x: x - 11, y: YB - 12, width: 22, height: 24, rx: 5 }, b); s('text', { x, y: YB + 5, 'text-anchor': 'middle', class: 't-s t-b' }, b, TPL[i]);
      const tp = st.top[i];
      if (!tp) continue;
      const up = tp.k === 'bad' ? -14 : 0;
      const nb = s('g', { class: 'pl-b ' + tp.k }, g); s('rect', { x: x - 11, y: YT - 12 + up, width: 22, height: 24, rx: 5 }, nb); s('text', { x, y: YT + 5 + up, 'text-anchor': 'middle', class: 't-s t-b' }, nb, tp.b);
      if (tp.k !== 'bad') s('path', { d: `M${x} ${YT + 12}V${YB - 12}`, class: 'pl-hb' }, g);
    }
    if (st.nickAt >= 0 && (st.task === 'primer')) { const x = X0 + st.nickAt * DX; s('path', { d: `M${x} ${YT - 18}V${YT + 16}`, class: 'pl-nick' }, g); s('text', { x, y: YT - 24, 'text-anchor': 'middle', class: 't-s t-b t-red' }, g, 'nick'); }
    if (st.task === 'primer' && st.top.some((x) => x.k === 'rna')) s('text', { x: X0 + 8 * DX, y: YT - 24, 'text-anchor': 'middle', class: 't-s t-b t-red' }, g, 'RNA primer');
    if (st.task === 'proof' && st.top[st.top.length - 1].k === 'bad') s('text', { x: X0 + 7 * DX + 12, y: YT - 36, 'text-anchor': 'middle', class: 't-s t-b t-red' }, g, 'A (짝이 틀림)');
    /* 활성 */
    chips.textContent = '';
    const e = st.who ? ENZ[st.who] : null;
    s('text', { x: 8, y: 184, 'text-anchor': 'start', class: 't-s t-b' }, chips, e ? `${e.name}${e.i} 가진 활성` : '효소를 누르면 가진 활성이 나와요');
    ACT.forEach(([k, label], i) => {
      const on = e && e.act[k];
      const c = s('g', { class: 'pl-chip' + (e ? (on ? ' on' : ' no') : '') }, chips);
      s('rect', { x: 8 + i * 156, y: 192, width: 148, height: 26, rx: 8 }, c);
      s('text', { x: 82 + i * 156, y: 209, 'text-anchor': 'middle', class: 't-s t-b' }, c, label);
    });
    if (e) s('text', { x: 8, y: 240, 'text-anchor': 'start', class: 't-s t-mute' }, chips, e.parts);
    tl.set('who', e ? e.name : '–');
    tl.set('fix', st.fixed, st.task === 'proof' ? '3′ → 5′로 뗌' : '');
    tl.set('prim', st.top.filter((x) => x.k === 'rna').length, st.task === 'primer' ? 'nt' : '');
    tl.set('nick', st.task === 'primer' ? (st.sealed ? '이음' : st.nick ? '1' : '–') : '–', st.nick ? 'DNA ligase 차례' : '');
    ligB.disabled = false;
    txt(msg, st.done ? (st.task === 'proof' ? '고침: 3′ → 5′ exonuclease (proofreading)' : '끝: Pol I(5′ → 3′ exonuclease) + DNA ligase') : '');
    txt(ui.meta, `${st.task === 'proof' ? '틀린 염기 고치기' : 'RNA primer 지우기'} · ${e ? e.name : '효소 고르기 전'} · 시도 ${st.tries.length}`);
  }
  draw();
  say(intro(), true);
  return {
    destroy() { clearTimeout(timer); }, _st: st,
    _task: (k) => { sg.set(k); init(k); draw(); },
    _use: (k) => { use(k, true); return { fixed: st.fixed, rna: st.top.filter((x) => x.k === 'rna').length, nick: st.nick, done: st.done }; },
    _seal: () => { seal(); return { sealed: st.sealed, done: st.done }; },
  };
}

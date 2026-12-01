/* 28.4 DNA repair: 손상 종류를 고르고 효소를 차례로 눌러 고치기
   - 합성 중(mismatch): Pol III의 3′ → 5′ exonuclease가 떼고 다시 합성(proofreading)
   - 합성 뒤(bulky, thymine dimer): UvrABC excinuclease가 양쪽을 잘라 12–13 nt 제거 → Pol I이 메움 → DNA ligase (nucleotide excision repair)
   - 합성 뒤(손상된 염기): DNA glycosylase → AP site → AP endonuclease → phosphodiesterase → Pol I → ligase (base excision repair)
   일반 3단계: 인식 → 제거 → polymerase와 ligase로 메우기 */
import { s, h, txt, card, pane, button, seg, sayer, tally, josa } from './kit.js';

const TOP = 'GATCCTAGGTTACGATCGGATCCA'; // 5′ → 3′
const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
const BOT = TOP.split('').map((b) => COMP[b]).join(''); // 3′ → 5′
const KIND = {
  mis: { name: '합성 중 잘못 넣은 염기', steps: [['exo', 'Pol III의 3′ → 5′ exonuclease', '인식, 제거'], ['pol3', 'Pol III가 다시 합성', '메우기']] },
  ner: { name: 'thymine dimer (bulky)', steps: [['uvr', 'UvrABC excinuclease', '인식, 제거'], ['pol1', 'Pol I', '메우기'], ['lig', 'DNA ligase', '메우기']] },
  ber: { name: '손상된 염기 (uracil)', steps: [['gly', 'DNA glycosylase', '인식, 제거'], ['ape', 'AP endonuclease', '제거'], ['pde', 'DNA phosphodiesterase', '제거'], ['pol1', 'Pol I', '메우기'], ['lig', 'DNA ligase', '메우기']] },
};
const SHORT = { exo: '3′ → 5′ exonuclease', pol3: 'Pol III 합성', uvr: 'UvrABC', gly: 'glycosylase', ape: 'AP endonuclease', pde: 'phosphodiesterase', pol1: 'Pol I', lig: 'ligase' };
const ENZ = { exo: 'Pol III 3′ → 5′ exonuclease', pol3: 'Pol III (합성)', uvr: 'UvrABC excinuclease', gly: 'DNA glycosylase', ape: 'AP endonuclease', pde: 'DNA phosphodiesterase', pol1: 'Pol I', lig: 'DNA ligase' };
const NOTES = [
  '슬라이드 10 p.9: 일반 수선은 3단계예요. 틀린 염기를 인식하고, 제거하고, DNA polymerase와 DNA ligase로 빈틈을 메워요. 합성 중에는 Pol III가 3′ → 5′ exonuclease로 proofreading을 해요. 합성 뒤에는 UvrABC가 손상된 가닥을 자르고, Pol I이 메우고, ligase가 이어요. 작년 기말 10-(2) ‘DNA repair 방법 2가지’가 이 둘이에요.',
  'nucleotide excision repair(슬라이드 p.19 보충): UvrABC excinuclease가 부피 큰 손상의 양쪽을 잘라 12 nt를 떼어 내요. pyrimidine dimer면 13 nt예요. 그림은 thymine dimer라 13 nt를 뗐어요.',
  'base excision repair(슬라이드 p.18 보충): DNA glycosylase가 손상된 염기만 떼어 AP site(염기 없는 자리)를 만들어요. AP endonuclease가 그 5′ 쪽을 자르고, DNA phosphodiesterase가 남은 deoxyribose phosphate를 치워 nick을 만들어요. 그 뒤 Pol I과 ligase가 마무리해요. 그림의 uracil은 cytosine이 deamination된 것이라 G 맞은편에 C를 다시 넣어요.',
  '어느 가닥을 고칠지: 반대쪽 가닥이 틀을 주므로 고친 뒤 원래 서열로 돌아가요. 그래서 한 가닥이 다른 가닥의 기준이 되는 double helix가 수선에 유리해요(28.0).',
  '1130 수업: 빈자리가 생기면 크기와 상관없이 늘 Pol I과 DNA ligase가 메워요. BER은 효소가 5개예요. NER은 UvrABC와 Pol I, ligase로 적지만 12개를 통째로 떼어 내요. 그래서 가까이에 손상이 여러 개면 NER이 한 번에 끝내요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'DNA repair: 인식하고, 떼어 내고, 메우기',
    lead: '손상 종류를 고르고 아래 효소를 차례로 눌러 고쳐 보세요. 순서가 틀리면 왜 아직 안 되는지 나와요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = {};
  const init = (k) => Object.assign(st, { kind: k, step: 0, top: TOP.split('').map((b) => ({ b, st: 'ok' })), removed: 0, added: 0, tries: 0 });
  const setup = (k) => {
    init(k);
    if (k === 'mis') { st.top = st.top.slice(0, 12).map((x, i) => (i === 11 ? { b: 'G', st: 'bad' } : x)); }
    if (k === 'ner') { st.top[9].st = 'dimer'; st.top[10].st = 'dimer'; }
    if (k === 'ber') { st.top[12] = { b: 'U', st: 'bad' }; }
  };
  setup('ner');

  const A = pane(ui.stage, '고치는 가닥 (위, 5′ → 3′)과 틀이 되는 가닥 (아래)', '0 0 640 230', 'DNA 수선');
  const v = A.svg;
  const X0 = 32, DX = 24, YT = 80, YB = 140;
  const dna = s('g', {}, v);
  s('text', { x: 14, y: YT + 5, 'text-anchor': 'middle', class: 't-s t-b' }, v, '5′'); s('text', { x: 626, y: YT + 5, 'text-anchor': 'middle', class: 't-s t-b' }, v, '3′');
  s('text', { x: 14, y: YB + 5, 'text-anchor': 'middle', class: 't-s t-b' }, v, '3′'); s('text', { x: 626, y: YB + 5, 'text-anchor': 'middle', class: 't-s t-b' }, v, '5′');
  const stepG = s('g', {}, v);
  const msg = s('text', { x: 320, y: 30, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, v, '');

  const tl = tally(ui.root, [['step', '단계'], ['rm', '떼어 낸 nucleotide'], ['add', '새로 넣은 nucleotide'], ['ok', '상태']]);
  ui.say.after(tl.el);
  seg(ui.ctl, Object.entries(KIND).map(([k, x]) => [k, x.name]), st.kind, (k) => { setup(k); say(k === 'mis' ? '합성하는 중이에요. 새 가닥 끝에 template와 짝이 맞지 않는 G가 들어갔어요(T 맞은편은 A).' : k === 'ner' ? '합성이 끝난 DNA에 thymine dimer가 생겼어요. 이웃한 T 두 개가 이어붙어 이중나선이 뒤틀려요.' : 'cytosine이 deamination되어 uracil이 됐어요(G 맞은편에 U).', true); draw(); }, '손상');
  const eb = h('div', { class: 'rp-enz' }, ui.ctl);
  Object.entries(ENZ).forEach(([k, n]) => button(eb, n, () => use(k), 'btn ghost sm rp-b'));
  button(ui.ctl, '처음으로', () => { setup(st.kind); say('처음 상태로 되돌렸어요.', true); draw(); }, 'btn ghost sm');

  function use(k) {
    const K = KIND[st.kind];
    if (st.step >= K.steps.length) { say('이미 다 고쳤어요. 다른 손상을 골라 보세요.', true); return; }
    const want = K.steps[st.step][0];
    st.tries += 1;
    if (k !== want) { say(why(k, want), true); return; }
    act(k);
    st.step += 1;
    if (st.step >= K.steps.length) say(done(), true);
    draw();
  }
  function why(k, want) {
    const kind = st.kind;
    if (kind === 'mis') return k === 'pol3' ? '틀린 G가 아직 3′ 끝에 있어요. 먼저 3′ → 5′ exonuclease로 떼어 내야 다시 합성할 수 있어요.' : '합성 중의 오류는 polymerase가 바로 고쳐요(proofreading). Pol III의 3′ → 5′ exonuclease를 눌러 보세요.';
    if (k === 'pol1' || k === 'pol3') return '아직 메울 빈틈이 없어요. 손상된 부분을 먼저 떼어 내야 해요.';
    if (k === 'lig') return want === 'pol1' ? '빈틈이 남아 있어요. ligase는 이웃한 3′-OH와 5′-phosphate 사이의 nick만 이어요. 먼저 Pol I이 빈틈을 메워야 해요.' : '아직 이을 nick이 없어요.';
    if (kind === 'ner' && ['gly', 'ape', 'pde'].includes(k)) return 'thymine dimer는 염기 하나가 아니라 부피 큰 손상이라 DNA glycosylase가 떼지 못해요. UvrABC excinuclease가 양쪽을 잘라 조각째 떼어 내요.';
    if (kind === 'ber' && k === 'uvr') return 'uracil 하나는 이중나선을 크게 뒤틀지 않아요. 염기 하나만 떼는 DNA glycosylase가 먼저 알아봐요(base excision repair).';
    if (kind === 'ber' && want === 'gly') return '먼저 손상된 염기를 알아보고 떼어 내야 해요. DNA glycosylase부터예요.';
    if (kind === 'ber' && want === 'ape') return 'AP site(염기 없는 자리)가 생겼어요. 다음은 그 5′ 쪽 backbone을 자르는 AP endonuclease예요.';
    if (kind === 'ber' && want === 'pde') return '자른 뒤 남은 deoxyribose phosphate를 치워야 빈틈이 깨끗해져요. DNA phosphodiesterase예요.';
    if (k === 'exo') return '합성이 끝난 DNA의 손상은 proofreading으로 고치지 못해요. 합성 뒤 수선 효소가 필요해요.';
    return `지금 단계에는 ${ENZ[want]}${josa(ENZ[want], '이가')} 필요해요.`;
  }
  function act(k) {
    if (k === 'exo') { st.top.pop(); st.removed += 1; say('Pol III가 멈추고 3′ → 5′ exonuclease(ε subunit)가 틀린 G를 떼어 냈어요.', true); }
    if (k === 'pol3') { st.top.push({ b: 'A', st: 'new' }); for (let i = 12; i < TOP.length; i++) st.top.push({ b: TOP[i], st: 'new' }); st.added += TOP.length - 11; say('Pol III가 맞는 A를 넣고 합성을 이어 갔어요.', true); }
    if (k === 'uvr') { for (let i = 4; i <= 16; i++) st.top[i] = { b: '', st: 'gap' }; st.removed += 13; say('UvrABC excinuclease가 thymine dimer 양쪽을 잘라 13 nt 조각을 떼어 냈어요. 빈틈이 생겼어요.', true); }
    if (k === 'pol1') { st.top.forEach((x, i) => { if (x.st === 'gap' || x.st === 'ap1') { st.top[i] = { b: TOP[i], st: 'new' }; st.added += 1; } }); st.nick = true; say('Pol I이 반대쪽 가닥을 틀로 빈틈을 5′ → 3′로 메웠어요. 마지막에 nick이 하나 남아요.', true); }
    if (k === 'lig') { st.nick = false; st.top.forEach((x) => { if (x.st === 'new') x.st = 'fixed'; }); say('DNA ligase가 nick을 phosphodiester bond로 이었어요.', true); }
    if (k === 'gly') { st.top[12] = { b: '', st: 'ap' }; st.removed += 0; say('DNA glycosylase가 uracil 염기만 떼어 냈어요. 당과 phosphate는 남은 AP site예요.', true); }
    if (k === 'ape') { st.top[12].st = 'apcut'; say('AP endonuclease가 AP site의 5′ 쪽 backbone을 잘랐어요.', true); }
    if (k === 'pde') { st.top[12] = { b: '', st: 'ap1' }; st.removed += 1; say('DNA phosphodiesterase가 남은 deoxyribose phosphate를 치워 1 nt 빈틈이 됐어요.', true); }
  }
  function done() {
    return { mis: '고쳤어요(합성 중 수선): proofreading으로 틀린 염기를 떼고 다시 합성했어요.', ner: '고쳤어요(합성 뒤 수선): UvrABC로 인식하고 떼어 내고, Pol I과 ligase로 메웠어요. 슬라이드의 두 번째 방법이에요.', ber: '고쳤어요(base excision repair): G 맞은편에 다시 C가 들어갔어요.' }[st.kind];
  }
  function draw() {
    dna.textContent = '';
    const nT = TOP.length;
    for (let i = 0; i < nT; i++) {
      const x = X0 + i * DX + 12;
      const b = BOT[i];
      const gB = s('g', { class: 'rp-n' }, dna); s('rect', { x: x - 10, y: YB - 12, width: 20, height: 24, rx: 5 }, gB); s('text', { x, y: YB + 5, 'text-anchor': 'middle', class: 't-s t-b' }, gB, b);
      const t = st.top[i];
      if (!t) continue;
      if (t.st === 'gap' || t.st === 'ap1') { s('rect', { x: x - 10, y: YT - 12, width: 20, height: 24, rx: 5, class: 'rp-gap' }, dna); continue; }
      const gT = s('g', { class: 'rp-n ' + t.st }, dna); s('rect', { x: x - 10, y: YT - 12, width: 20, height: 24, rx: 5 }, gT); s('text', { x, y: YT + 5, 'text-anchor': 'middle', class: 't-s t-b' }, gT, t.st === 'ap' || t.st === 'apcut' ? '' : t.b);
      if (t.st !== 'bad' && t.st !== 'ap' && t.st !== 'apcut') s('path', { d: `M${x} ${YT + 12}V${YB - 12}`, class: 'rp-hb' }, dna);
      if (t.st === 'apcut') s('path', { d: `M${x - 14} ${YT - 16}V${YT + 16}`, class: 'rp-cut' }, dna);
    }
    // dimer 고리
    if (st.top[9] && st.top[9].st === 'dimer') { const x = X0 + 9 * DX + 12; s('path', { d: `M${x} ${YT - 16}C${x + 4} ${YT - 30} ${x + DX - 4} ${YT - 30} ${x + DX} ${YT - 16}`, class: 'rp-dimer' }, dna); s('text', { x: x + DX / 2, y: YT - 32, 'text-anchor': 'middle', class: 't-s t-b t-red' }, dna, 'thymine dimer'); }
    if (st.nick) { const last = st.top.reduce((a, x, i) => (x.st === 'new' ? i : a), -1); const x = X0 + (last + 1) * DX; s('path', { d: `M${x} ${YT - 16}V${YT + 16}`, class: 'rp-cut' }, dna); s('text', { x, y: YT - 22, 'text-anchor': 'middle', class: 't-s t-b t-red' }, dna, 'nick'); }
    // 단계 표시
    stepG.textContent = '';
    const K = KIND[st.kind];
    K.steps.forEach(([k, n, ph], i) => { const x = 40 + i * (560 / K.steps.length); const g = s('g', { class: 'rp-st' + (i < st.step ? ' done' : i === st.step ? ' now' : '') }, stepG); s('rect', { x, y: 176, width: 560 / K.steps.length - 10, height: 40, rx: 10 }, g); s('text', { x: x + (560 / K.steps.length - 10) / 2, y: 193, 'text-anchor': 'middle', class: 't-s t-b' }, g, i < st.step ? `${i + 1}. ${SHORT[k] || n}` : `${i + 1}. ?`); s('text', { x: x + (560 / K.steps.length - 10) / 2, y: 208, 'text-anchor': 'middle', class: 't-s t-mute' }, g, ph); void k; });
    txt(msg, st.step >= K.steps.length ? '다 고쳤어요' : `다음: ${K.steps[st.step][2]}`);
    tl.set('step', `${Math.min(st.step, K.steps.length)}/${K.steps.length}`); tl.set('rm', st.removed); tl.set('add', st.added); tl.set('ok', st.step >= K.steps.length ? '고침' : '손상', K.name);
    txt(ui.meta, st.step >= K.steps.length ? `${K.name} · ${K.steps.map((x) => x[1]).join(' → ')}` : `${K.name} · ${K.steps.length}단계 중 ${st.step}단계 끝`);
  }
  draw();
  say('합성이 끝난 DNA에 thymine dimer가 생겼어요. 어느 효소부터 일할까요?', true);
  return { destroy() {}, _st: st };
}

/* 19.6 thylakoid 위 배치: 복합체를 골라 겹친 곳(granum 안쪽)이나 stroma에 닿는 곳(stroma lamellae)에 놓아 보기
   PS II → 겹친 곳, PS I과 ATP synthase → stroma에 닿는 곳, cytochrome bf → 양쪽 (슬라이드 7 p.7, Figure 19.31: “highly organized”) */
import { s, h, set, txt, card, pane, button, sayer } from './kit.js';

const ITEMS = [
  { k: 'ps2', name: 'PS II', ok: ['app'], yes: 'PS II는 막이 겹친 granum 안쪽에 많아요.', no: 'PS II는 막이 겹친 granum 안쪽(appressed)에 많아요.' },
  { k: 'ps1', name: 'PS I', ok: ['str'], yes: 'PS I은 stroma 쪽에서 ferredoxin과 NADP⁺를 만나야 해서 stroma에 닿는 곳에 있어요.', no: '겹친 곳에서는 PS I의 stroma 쪽 면이 다른 막에 막혀요. PS I은 stroma에 닿는 곳에 있어요.' },
  { k: 'atp', name: 'ATP synthase', ok: ['str'], yes: 'CF1이 stroma 쪽으로 크게 튀어나와야 해서 stroma에 닿는 곳에 있어요. ATP도 stroma에서 생겨요.', no: 'CF1이 크게 튀어나와 겹친 막 사이에는 들어갈 수 없어요. stroma에 닿는 곳에 있어요.' },
  { k: 'bf', name: 'cytochrome bf', ok: ['app', 'str'], yes: 'cytochrome bf는 양쪽에 다 있어요(그림 19.31). PS II와 PS I 사이를 이어 줘요.', no: '' },
];
const NOTES = [
  '배치는 슬라이드 7 p.7(Figure 19.31)과 수업 표현 “highly organized”를 따랐어요. PS II는 granum의 겹친 곳(appressed)에, PS I과 ATP synthase는 stroma에 닿는 곳(stroma lamellae, granum 끝)에 많아요(Andersson과 Anderson 1980). cytochrome bf는 양쪽에 다 있어요.',
  '제초제(diuron, atrazine)가 QB를 막는 것은 19.4c Z scheme 그림에서 diuron을 켜서 볼 수 있어요.',
];

export function mount(root) {
  const ui = card(root, {
    title: 'thylakoid 위 배치: 어디에 놓일까',
    lead: '아래 복합체를 하나 고른 뒤 그림에서 놓을 곳(겹친 곳 또는 stroma에 닿는 곳)을 눌러 보세요. 맞으면 그 자리에 붙고, 틀리면 이유가 나와요.',
    notes: NOTES,
  });
  const say = sayer(ui.say);
  const st = { pick: null, placed: {} };
  const V = pane(ui.stage, 'granum과 stroma lamellae (옆에서 본 모습)', '0 0 480 300', 'granum의 겹친 막과 stroma에 닿는 막');
  const sv = V.svg;
  s('text', { x: 10, y: 18, class: 't-s t-b t-mute' }, sv, 'stroma');
  // granum: 겹친 원반 4장
  for (let i = 0; i < 4; i++) { const y = 60 + i * 46; s('rect', { x: 40, y, width: 200, height: 34, rx: 17, class: 'ar-disc' }, sv); s('rect', { x: 52, y: y + 8, width: 176, height: 18, rx: 9, class: 'ar-lum' }, sv); }
  // stroma lamellae: 오른쪽으로 뻗은 막
  s('rect', { x: 236, y: 152, width: 230, height: 30, rx: 15, class: 'ar-disc' }, sv); s('rect', { x: 236, y: 160, width: 222, height: 14, rx: 7, class: 'ar-lum' }, sv);
  s('text', { x: 140, y: 52, 'text-anchor': 'middle', class: 't-s t-b' }, sv, 'granum');
  s('text', { x: 360, y: 222, 'text-anchor': 'middle', class: 't-s t-b' }, sv, 'stroma lamellae');
  const zone = (k, x, y, w, hh, label, ly) => { const g = s('g', { class: 'ar-zone', 'data-z': k, role: 'button', tabindex: 0, 'aria-label': label + '에 놓기' }, sv); s('rect', { x, y, width: w, height: hh, rx: 14, class: 'ar-zr' }, g); s('text', { x: x + w / 2, y: ly, 'text-anchor': 'middle', class: 't-s t-b t-pen' }, g, label); return g; };
  zone('app', 70, 96, 140, 96, '겹친 곳 (appressed)', 250);
  zone('str', 260, 128, 190, 78, 'stroma에 닿는 곳', 120);
  const placedG = s('g', {}, sv);

  const tray = h('div', { class: 'ar-tray', role: 'group', 'aria-label': '놓을 복합체' }, ui.ctl);
  const chips = ITEMS.map((it) => {
    const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, tray, it.name);
    b.addEventListener('click', () => { st.pick = st.pick === it.k ? null : it.k; chips.forEach(([k, e]) => e.setAttribute('aria-pressed', String(k === st.pick))); if (st.pick) say(`${it.name}: 그림에서 놓을 곳을 누르세요.`, true); });
    return [it.k, b];
  });
  button(ui.ctl, '처음으로', () => { st.pick = null; st.placed = {}; placedG.textContent = ''; chips.forEach(([, e]) => { e.disabled = false; e.setAttribute('aria-pressed', 'false'); e.classList.remove('done'); }); say('처음 모습으로 되돌렸어요.', true); draw(); });

  const slots = { app: [[96, 114], [150, 114], [96, 160], [150, 160]], str: [[290, 140], [340, 140], [390, 140], [430, 140]] };
  function place(z) {
    if (!st.pick) { say('먼저 아래에서 복합체를 고르세요.', true); return; }
    const it = ITEMS.find((x) => x.k === st.pick);
    if (!it.ok.includes(z)) { say('여기가 아니에요. ' + it.no, true); const g = sv.querySelector(`[data-z="${z}"]`); g.classList.remove('bad'); void g.getBoundingClientRect(); g.classList.add('bad'); return; }
    st.placed[it.k] = z;
    const used = Object.values(st.placed).filter((v) => v === z).length - 1;
    const [x, y] = slots[z][used];
    const g = s('g', { class: 'ar-cx' }, placedG);
    s('rect', { x: x - 22, y: y - 4, width: 44, height: 28, rx: 9 }, g);
    s('text', { x, y: y + 14, 'text-anchor': 'middle', class: 't-s t-b' }, g, it.name === 'cytochrome bf' ? 'bf' : it.name === 'ATP synthase' ? 'ATPase' : it.name);
    if (it.k === 'atp') { s('circle', { cx: x, cy: y - 16, r: 11 }, g); }
    const chip = chips.find(([k]) => k === it.k)[1]; chip.disabled = true; chip.classList.add('done'); chip.setAttribute('aria-pressed', 'false');
    st.pick = null;
    const done = Object.keys(st.placed).length === ITEMS.length;
    say(it.yes + (done ? ' 모두 놓았어요: PS II는 겹친 곳, PS I과 ATP synthase는 stroma에 닿는 곳, cytochrome bf는 양쪽. 이렇게 “highly organized” 되어 있어요.' : ''), true);
    draw();
  }
  const onZone = (e) => { const g = e.target.closest('[data-z]'); if (!g) return; if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); place(g.dataset.z); };
  sv.addEventListener('click', onZone); sv.addEventListener('keydown', onZone);
  function draw() { txt(ui.meta, `놓은 것 ${Object.keys(st.placed).length}/${ITEMS.length}`); }
  draw();
  say('복합체 하나를 고르세요.', true);
  return { destroy() { sv.removeEventListener('click', onZone); sv.removeEventListener('keydown', onZone); }, _st: st };
}

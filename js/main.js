/* Biochemistry Notes: 주소 → 화면, 공통 장치(머리 · 메뉴 · 커서 · 배지), 모든 클릭 처리 */
import { $, $$, esc, fmt, same, shuffle, stars, fmtTime, splitAns } from './util.js';
import { store } from './store.js';
import { LOGO, BADGE } from './doodles.js';
import { CHAPTERS, CH, CARDS, CARD, TABLES, ESSAY, SEARCH, NUMBERS, FIGMETA } from './data.js';
import { ui, home, chapter, cardsPage, clozePage, figsPage, essaysPage, numbersPage, rulesPage, reviewPage, examPage, pickExam, notFound, VERSION } from './pages.js';
import { renderFig } from './figs.js';

const view = $('#view');
const hd = $('#hd');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ───────── 공통 장치 ───────── */
$('#logo').innerHTML = LOGO;
$('#ld-logo').innerHTML = LOGO;
$('#badge').innerHTML = BADGE;
$('#counter-n').textContent = CARDS.length;

const MENU = [
  ['home', 'Home', '처음'], ['cards', 'Cards', '암기 카드'], ['cloze', 'Blanks', '빈칸 채우기'], ['figs', 'Figures', '그림 백지 재현'],
  ['essays', 'Essays', '서술 답안 틀'], ['numbers', 'Numbers', '숫자 한 장'], ['exam', 'Mock exam', '모의고사'], ['review', 'Review', '오답노트'], ['rules', 'Rules', '답안 규칙'],
];
const menu = $('#menu');
menu.innerHTML = `<div class="menu-top"><a class="logo" href="#home" aria-label="처음으로">${LOGO}</a><button class="pill" type="button" data-act="menu-close">Close</button></div>
  <div class="menu-body">
    <ol class="menu-list">${MENU.map(([r, en, ko], i) => `<li><a href="#${r}" data-r="${r}"><span class="mn">${String(i + 1).padStart(2, '0')}</span><span class="me">${en}</span><span class="mk">${ko}</span></a></li>`).join('')}</ol>
    <div class="menu-side">
      <div class="menu-chs">${CHAPTERS.map((c) => `<a href="#${c.id}">${c.n}<small>${esc(c.ko.split(' ')[0].replace(/[과의]$/, ''))}</small></a>`).join('')}</div>
      <form class="search" role="search" onsubmit="return false"><input type="search" id="q" placeholder="찾기: 효소 · 반응 · 숫자 (예: Q cycle, −30.5)" aria-label="검색" autocomplete="off"></form>
      <ul class="sres" id="sres"></ul>
    </div>
  </div>
  <div class="menu-foot"><span>Biochemistry Notes · v${VERSION}</span><span class="row"><button class="pill sm" type="button" data-act="theme">밝게 · 어둡게</button></span></div>`;

function openMenu(open) {
  menu.classList.toggle('open', open);
  $('#menu-btn').setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('lock', open);
  if (open) setTimeout(() => $('#q').focus({ preventScroll: true }), 350);
}
$('#menu-btn').addEventListener('click', () => openMenu(!menu.classList.contains('open')));

$('#q').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase().replace(/-/g, '−');
  const alt = e.target.value.trim().toLowerCase();
  const res = $('#sres');
  if (q.length < 2) { res.innerHTML = ''; return; }
  const hits = SEARCH.filter((x) => x.low.includes(q) || x.low.includes(alt)).slice(0, 40);
  res.innerHTML = hits.length ? hits.map((h) => `<li><a href="${h.href}"><small>${h.kind}${h.ch ? ' · ' + h.ch : ''}</small>${esc(h.label)}</a></li>`).join('') : '<li class="muted" style="padding:9px 12px">찾는 것이 없어요.</li>';
});

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('on'), 2200);
}

function setTheme(th) {
  document.documentElement.dataset.theme = th;
  store.setPref('theme', th);
  $('meta[name="theme-color"]').setAttribute('content', th === 'dark' ? '#111215' : '#F4F4EE');
}

/* 불러오기 화면 */
(function loader() {
  const el = $('#loader'), pc = $('#ld-pct');
  let p = 0, done = false;
  const tick = () => { if (done) return; p = Math.min(96, p + 7 + Math.random() * 9); pc.textContent = Math.round(p); setTimeout(tick, 45); };
  tick();
  const finish = () => { if (done) return; done = true; pc.textContent = '100'; setTimeout(() => el.classList.add('done'), 160); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(finish);
  setTimeout(finish, 1600);
})();

/* 커서 */
(function cursor() {
  if (REDUCED || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const c = $('#cur');
  let x = -100, y = -100, cx = x, cy = y, raf = 0;
  const loop = () => { cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; c.style.transform = `translate(${cx}px, ${cy}px)`; raf = requestAnimationFrame(loop); };
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY; c.classList.add('on');
    const t = e.target;
    c.classList.toggle('big', !!t.closest?.('a, button, label, summary, .lb, .chip, input[type=checkbox]'));
    c.classList.toggle('inv', !!t.closest?.('[data-dark], .menu'));
    if (!raf) loop();
  }, { passive: true });
  document.addEventListener('pointerleave', () => c.classList.remove('on'));
})();

/* 머리: 검은 판 위에서 반전 */
function headState() {
  hd.classList.toggle('scrolled', scrollY > 80);
  $('#badge').classList.toggle('mini', scrollY > 420);
  const el = document.elementFromPoint(innerWidth / 2, 46);
  hd.classList.toggle('on-dark', !!el?.closest('[data-dark]'));
}
addEventListener('scroll', () => { headState(); kineticScroll(); revealScroll(); tocScroll(); }, { passive: true });
addEventListener('resize', () => { headState(); revealScroll(); });

/* ───────── 움직이는 글자 ───────── */
let kinChars = [];
function kineticMount() {
  kinChars = [];
  const h = $('[data-kin]');
  if (!h) return;
  let i = 0;
  $$('.line', h).forEach((line) => {
    const nodes = [...line.childNodes];
    line.innerHTML = '';
    nodes.forEach((nd) => {
      if (nd.nodeType === 3) {
        for (const ch of nd.textContent) {
          if (ch === ' ') { line.insertAdjacentHTML('beforeend', '<span class="sp"> </span>'); continue; }
          const s = document.createElement('span');
          s.className = 'ch'; s.textContent = ch; s.setAttribute('aria-hidden', 'true');
          const r = (Math.sin(i * 12.9898) * 43758.5453) % 1;
          s.style.setProperty('--i', i); s.style.setProperty('--r0', `${(r - 0.5) * 30}deg`);
          s.dataset.k = r.toFixed(3);
          line.appendChild(s); kinChars.push(s); i++;
        }
      } else { nd.classList.add('ch'); nd.style.setProperty('--i', i++); line.appendChild(nd); kinChars.push(nd); nd.dataset.k = '0.7'; }
    });
  });
  setTimeout(() => kinChars.forEach((s) => { s.style.animation = 'none'; }), 1600);
}
function kineticScroll() {
  if (REDUCED || !kinChars.length) return;
  const p = Math.min(1, scrollY / innerHeight);
  kinChars.forEach((s) => {
    if (s.style.animation !== 'none') return;
    const k = parseFloat(s.dataset.k) - 0.5;
    s.style.transform = `translateY(${(p * (60 + k * 160)).toFixed(1)}px) rotate(${(p * k * 46).toFixed(1)}deg)`;
  });
}

/* 스크롤로 밝아지는 글 */
let reveals = [];
function revealMount() {
  reveals = $$('[data-reveal]').map((el) => {
    const raw = el.textContent;
    const parts = raw.split(/(==.+?==)/g).filter(Boolean);
    el.innerHTML = parts.map((p) => {
      const hl = /^==.+==$/.test(p);
      const t = hl ? p.slice(2, -2) : p;
      return t.split(/(\s+)/).map((w) => (/^\s+$/.test(w) || !w ? w : `<span class="w${hl ? ' hl-w' : ''}">${esc(w)}</span>`)).join('');
    }).join('');
    return { el, words: $$('.w', el) };
  });
  revealScroll();
}
function revealScroll() {
  for (const r of reveals) {
    const b = r.el.getBoundingClientRect();
    const p = REDUCED ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.9 - b.top) / (innerHeight * 0.55)));
    const n = Math.round(p * r.words.length);
    r.words.forEach((w, i) => w.classList.toggle('lit', i < n));
  }
}

/* 목차 표시 */
let tocLinks = [];
function tocMount() { tocLinks = $$('[data-toc]'); tocScroll(); }
function tocScroll() {
  if (!tocLinks.length) return;
  let cur = tocLinks[0];
  for (const a of tocLinks) { const s = document.getElementById(a.dataset.toc); if (s && s.getBoundingClientRect().top < innerHeight * 0.3) cur = a; }
  tocLinks.forEach((a) => a.classList.toggle('on', a === cur));
}

/* 숫자 퀴즈 */
function numQuiz() {
  const box = $('#nq');
  if (!box) return;
  const list = ui.numCh === 'all' ? NUMBERS : NUMBERS.filter((x) => x[0] === +ui.numCh);
  const it = list[Math.floor(Math.random() * list.length)];
  box.innerHTML = `<p class="eyebrow" style="margin:0">숫자 맞히기 · Ch${it[0]}</p><p class="q">${esc(it[1])}</p>
    <form data-num="${esc(it[2])}"><input type="text" inputmode="decimal" autocomplete="off" placeholder="값 (단위는 빼고)" aria-label="값"><button class="act" type="submit">확인</button><button class="act ghost" type="button" data-act="n-next">다음</button></form>
    <p class="fb" aria-live="polite"></p>`;
  box.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = e.target.querySelector('input').value;
    const ok = same(v, [it[2], it[2].replace('−', '-')]);
    const fb = box.querySelector('.fb');
    fb.className = 'fb ' + (ok ? 'good' : 'bad');
    fb.textContent = ok ? `맞아요. ${it[2]} ${it[3]}` : `정답은 ${it[2]} ${it[3]}`;
  });
}

/* ───────── 주소 → 화면 ───────── */
function route() {
  const raw = decodeURIComponent(location.hash.slice(1)) || 'home';
  const [path, anchor] = raw.split(':');
  let html, m;
  if (path === 'home') html = home();
  else if ((m = /^ch(\d\d)(?:-(cloze|cards|figs|essays))?$/.exec(path)) && CH.has(+m[1])) html = chapter(+m[1], m[2] || '');
  else if (path === 'cards') html = cardsPage();
  else if (path === 'cloze') html = clozePage();
  else if (path === 'figs') html = figsPage();
  else if (path === 'essays') html = essaysPage();
  else if (path === 'numbers') html = numbersPage();
  else if (path === 'exam') html = examPage();
  else if (path === 'review') html = reviewPage();
  else if (path === 'rules') html = rulesPage();
  else html = notFound();
  view.innerHTML = html;
  hd.classList.toggle('at-home', path === 'home');
  document.title = titleFor(path);
  $$('.menu-list a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.r === path.split('-')[0]));
  openMenu(false);
  $('#badge').classList.toggle('hide', path === 'exam' && !!ui.exam);
  kineticMount(); revealMount(); tocMount(); numQuiz();
  if (anchor) {
    const el = document.getElementById(anchor) || document.getElementById('fig-' + anchor);
    if (el) {
      if (el.tagName === 'DETAILS') el.open = true;
      requestAnimationFrame(() => { el.scrollIntoView({ block: 'start' }); if (el.classList.contains('nc')) { el.classList.add('open'); el.animate?.([{ boxShadow: '0 0 0 6px var(--lime)' }, { boxShadow: '0 0 0 0 transparent' }], { duration: 1400 }); } });
    } else scrollTo(0, 0);
  } else scrollTo(0, 0);
  headState();
}
function titleFor(path) {
  const m = /^ch(\d\d)/.exec(path);
  if (m && CH.has(+m[1])) return `${m[1]} ${CH.get(+m[1]).ko} · Biochemistry Notes`;
  const t = MENU.find((x) => x[0] === path);
  return t && path !== 'home' ? `${t[2]} · Biochemistry Notes` : 'Biochemistry Notes';
}
addEventListener('hashchange', route);

/* 같은 자리에서 다시 그리기 (필터 바꿀 때) */
function rerender() { const y = scrollY; route(); scrollTo(0, y); }

/* ───────── 카드 뽑기 ───────── */
let deck = null;
function openDeck(ids) {
  if (!ids.length) { toast('뽑을 카드가 없어요'); return; }
  const again = ids.filter((id) => store.card(id) === 'again');
  const rest = ids.filter((id) => store.card(id) !== 'again');
  deck = { ids: [...shuffle(again), ...shuffle(rest)], i: 0, shown: false };
  drawDeck();
}
function drawDeck() {
  const root = $('#modal-root');
  if (!deck || deck.i >= deck.ids.length) {
    root.innerHTML = deck ? `<div class="modal" data-act="deck-bg"><div class="flash" role="dialog" aria-modal="true" aria-label="카드 뽑기"><h3>다 봤어요 ✓</h3><p class="muted" style="margin:0">${deck.ids.length}장을 한 바퀴 돌았어요. 다시 표시한 카드는 오답노트에 모여 있어요.</p><div class="flash-btns" style="grid-template-columns:1fr 1fr"><button type="button" data-act="deck-close">닫기</button><button type="button" data-act="deck-review">오답노트로</button></div></div></div>` : '';
    document.body.classList.toggle('lock', !!deck);
    return;
  }
  const c = CARD.get(deck.ids[deck.i]);
  const ch = CH.get(c.ch);
  root.innerHTML = `<div class="modal" data-act="deck-bg"><div class="flash" role="dialog" aria-modal="true" aria-label="카드 뽑기">
    <div class="flash-top"><span>${deck.i + 1} / ${deck.ids.length} · Ch${c.ch} ${esc(c.sec)} · ${esc(c.kind)} <span class="st s${c.st}">${stars(c.st)}</span></span><button class="x-btn" type="button" data-act="deck-close">닫기</button></div>
    <h3>${esc(c.q)}</h3>
    ${deck.shown ? `<div class="ans">${fmt(c.a, 'note')}</div><div class="flash-btns"><button class="again" type="button" data-act="deck-again">다시</button><button type="button" data-act="deck-skip">넘기기</button><button class="done" type="button" data-act="deck-done">외움</button></div>`
      : `<button class="reveal-btn" type="button" data-act="deck-show">답 보기</button>`}
    <p class="keys">Space 답 보기 · 1 다시 · 2 넘기기 · 3 외움 · Esc 닫기 · <a href="#ch${c.ch}:${c.id}" data-act="deck-close">${esc(ch.ko)}에서 보기</a></p>
  </div></div>`;
  document.body.classList.add('lock');
  root.querySelector('.flash button')?.focus({ preventScroll: true });
}
function deckStep(v) {
  if (!deck) return;
  if (v === 'show') { deck.shown = true; drawDeck(); return; }
  const id = deck.ids[deck.i];
  if (v === 'again' || v === 'done') store.setCard(id, v);
  deck.i++; deck.shown = false; drawDeck();
}
function closeDeck() { deck = null; $('#modal-root').innerHTML = ''; document.body.classList.remove('lock'); rerenderSoft(); }
function rerenderSoft() {
  // 카드 상태만 갱신
  $$('[data-card]').forEach((el) => {
    const st = store.card(el.dataset.card);
    el.classList.toggle('is-done', st === 'done'); el.classList.toggle('is-again', st === 'again');
    el.querySelector('.mk.again')?.setAttribute('aria-pressed', String(st === 'again'));
    el.querySelector('.mk.done')?.setAttribute('aria-pressed', String(st === 'done'));
  });
}

/* ───────── 타이머 ───────── */
let timer = null;
function startTimer(min, label = '') {
  stopTimer();
  const end = Date.now() + min * 60000;
  const el = document.createElement('div');
  el.className = 'timer'; el.setAttribute('role', 'timer');
  el.innerHTML = `<span style="font-size:13px">${esc(label)}</span><b>${fmtTime(min * 60)}</b><button type="button" data-act="timer-stop">멈춤</button>`;
  document.body.appendChild(el);
  timer = { el, end, iv: setInterval(() => {
    const left = (end - Date.now()) / 1000;
    el.querySelector('b').textContent = fmtTime(left);
    el.classList.toggle('warn', left < 300);
    if (left <= 0) { stopTimer(); toast('시간 끝! 펜 내려놓기'); }
  }, 500) };
}
function stopTimer() { if (timer) { clearInterval(timer.iv); timer.el.remove(); timer = null; } }

/* ───────── 채점 ───────── */
function checkInputs(scope) {
  let ok = 0, n = 0;
  $$('input.bk', scope).forEach((inp) => {
    n++;
    inp.nextElementSibling?.classList.contains('fix') && inp.nextElementSibling.remove();
    const alts = inp.dataset.a.split('|');
    const good = same(inp.value, alts);
    inp.classList.toggle('ok', good); inp.classList.toggle('no', !good);
    if (good) ok++;
    else inp.insertAdjacentHTML('afterend', `<span class="fix">${esc(alts[0])}</span>`);
  });
  return { ok, n };
}
function gradeCloze(box) {
  const id = box.dataset.cz || box.dataset.tb;
  const { ok, n } = checkInputs(box);
  const right = ok === n;
  store.setCloze(id, right);
  box.classList.toggle('all-ok', right); box.classList.toggle('has-no', !right);
  const res = box.querySelector('.res');
  if (res) { res.className = 'res ' + (right ? 'good' : 'bad'); res.textContent = right ? `✓ ${ok}/${n} 모두 맞음` : `${ok}/${n} 맞음`; }
  const f = box.querySelector('.cz-f');
  if (!right && f && !f.querySelector('[data-act="cz-ok"]')) f.insertAdjacentHTML('beforeend', '<button class="act ghost sm" type="button" data-act="cz-ok">맞게 썼어요</button>');
  return right;
}
function gradeFig(fg) {
  const id = fg.dataset.fig;
  let ok = 0; const miss = [];
  const items = $$('.fg-q li', fg);
  items.forEach((li) => {
    const inp = li.querySelector('input');
    li.querySelector('.fix')?.remove();
    const alts = inp.dataset.a.split('|');
    const good = same(inp.value, alts);
    li.classList.toggle('ok', good); li.classList.toggle('no-a', !good);
    const lb = fg.querySelector(`.lb[data-i="${li.dataset.i}"]`);
    lb?.classList.toggle('ok', good); lb?.classList.toggle('no', !good);
    if (good) ok++; else { miss.push([+li.dataset.i, alts[0]]); li.insertAdjacentHTML('beforeend', `<span class="fix">${esc(alts[0])}</span>`); }
  });
  store.setFig(id, { n: items.length, ok, miss });
  const res = fg.querySelector('.res');
  if (res) { res.className = 'res ' + (ok === items.length ? 'good' : 'bad'); res.textContent = `${ok}/${items.length} 맞음`; }
}

/* ───────── 모든 클릭 ───────── */
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act]');
  const lb = e.target.closest('.fg.drill .lb');
  if (lb && !t) { lb.classList.toggle('show'); return; }
  if (!t) {
    if (e.target.closest('.menu a')) openMenu(false);
    return;
  }
  const act = t.dataset.act;
  const card = t.closest('[data-card]');
  switch (act) {
    case 'menu-close': openMenu(false); break;
    case 'theme': setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); break;
    case 'uncover': t.closest('.nc')?.classList.add('open'); break;
    case 'mark': {
      const id = card.dataset.card, v = t.dataset.v;
      store.setCard(id, store.card(id) === v ? null : v);
      card.classList.add('open'); rerenderSoft(); break;
    }
    case 'hide': {
      const on = t.getAttribute('aria-pressed') !== 'true';
      t.setAttribute('aria-pressed', String(on)); store.setPref('hide', on);
      $('#notes')?.classList.toggle('hide-ans', on); $$('#notes .nc.open').forEach((n) => n.classList.remove('open')); break;
    }
    case 'only3': { const on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', String(on)); $('#notes')?.classList.toggle('only3', on); break; }
    case 'draw': {
      const ids = t.dataset.ids ? t.dataset.ids.split(',').filter(Boolean) : CARDS.filter((c) => c.ch === +t.dataset.scope && store.card(c.id) !== 'done').map((c) => c.id);
      openDeck(ids.length ? ids : CARDS.filter((c) => c.ch === +t.dataset.scope).map((c) => c.id)); break;
    }
    case 'deck-show': deckStep('show'); break;
    case 'deck-again': deckStep('again'); break;
    case 'deck-skip': deckStep('skip'); break;
    case 'deck-done': deckStep('done'); break;
    case 'deck-close': closeDeck(); break;
    case 'deck-review': closeDeck(); location.hash = 'review'; break;
    case 'deck-bg': if (e.target === t) closeDeck(); break;
    case 'cz-check': gradeCloze(t.closest('[data-cz], [data-tb]')); break;
    case 'cz-check-all': {
      const boxes = $$('[data-cz], .tb[data-mode="cloze"]');
      let r = 0; boxes.forEach((b) => { if (gradeCloze(b)) r++; });
      toast(`${boxes.length}문항 중 ${r}문항 모두 맞음`); break;
    }
    case 'cz-show': $$('input.bk', t.closest('[data-cz], [data-tb]')).forEach((i) => { i.value = i.dataset.a.split('|')[0]; i.classList.remove('ok', 'no'); i.nextElementSibling?.classList.contains('fix') && i.nextElementSibling.remove(); }); break;
    case 'cz-ok': {
      const box = t.closest('[data-cz], [data-tb]');
      store.fixCloze(box.dataset.cz || box.dataset.tb);
      $$('input.bk', box).forEach((i) => { i.classList.remove('no'); i.classList.add('ok'); i.nextElementSibling?.classList.contains('fix') && i.nextElementSibling.remove(); });
      box.classList.remove('has-no'); box.classList.add('all-ok'); t.remove();
      const res = box.querySelector('.res'); if (res) { res.className = 'res good'; res.textContent = '✓ 맞음으로 고침'; }
      break;
    }
    case 'cz-filter': ui.clozeFilter = t.dataset.v; rerender(); break;
    case 'tb-mode': {
      const tb = t.closest('[data-tb]');
      const tab = TABLES.find((x) => x.id === tb.dataset.tb);
      import('./comp.js').then(({ tableBlock }) => { tb.outerHTML = tableBlock(tab, tb.dataset.mode === 'cloze' ? 'note' : 'cloze'); });
      break;
    }
    case 'fig-mode': {
      const fg = t.closest('.fg');
      const drill = t.dataset.v === 'drill';
      fg.classList.toggle('drill', drill);
      fg.querySelector('.fg-q').hidden = !drill;
      $$('.seg button', fg).forEach((b) => b.setAttribute('aria-pressed', String(b === t)));
      break;
    }
    case 'fig-check': gradeFig(t.closest('.fg')); break;
    case 'fig-show': { const fg = t.closest('.fg'); $$('.lb', fg).forEach((l) => l.classList.add('show')); $$('.fg-q input', fg).forEach((i) => { i.value = i.dataset.a.split('|')[0]; }); break; }
    case 'fig-reset': { const fg = t.closest('.fg'); $$('.lb', fg).forEach((l) => l.classList.remove('show', 'ok', 'no')); $$('.fg-q li', fg).forEach((li) => { li.classList.remove('ok', 'no-a'); li.querySelector('.fix')?.remove(); li.querySelector('input').value = ''; }); break; }
    case 'timer': startTimer(+t.dataset.min, '서술'); break;
    case 'timer-stop': stopTimer(); break;
    case 'es-clear': { const es = t.closest('[data-es]'); store.setEssay(es.dataset.es, []); $$('input[type=checkbox]', es).forEach((c) => { c.checked = false; }); updateEssayCount(es); break; }
    case 'c-todo': ui.cardsTodo = !ui.cardsTodo; rerender(); break;
    case 'c-top': ui.cardsTop = !ui.cardsTop; rerender(); break;
    case 'c-ch': ui.cardsCh = t.dataset.v; rerender(); break;
    case 'z-ch': ui.clozeCh = t.dataset.v; rerender(); break;
    case 'f-ch': ui.figsCh = t.dataset.v; rerender(); break;
    case 'e-ch': ui.essaysCh = t.dataset.v; rerender(); break;
    case 'e-st': ui.essaysSt = t.dataset.v; rerender(); break;
    case 'n-ch': ui.numCh = t.dataset.v; rerender(); break;
    case 'n-next': numQuiz(); $('#nq input')?.focus(); break;
    case 'n-hide': { const on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', String(on)); $$('.nt').forEach((x) => { x.classList.toggle('hide-v', on); $$('tr', x).forEach((r) => r.classList.remove('open')); }); break; }
    case 'n-show': t.closest('tr').classList.add('open'); break;
    case 'x-scope': ui.examScope = t.dataset.v; rerender(); break;
    case 'x-n': ui.examN = +t.dataset.v; rerender(); break;
    case 'x-min': ui.examMin = +t.dataset.v; rerender(); break;
    case 'x-start': {
      const ids = pickExam(ui.examScope || 'all', ui.examN || 6);
      ui.exam = { ids, answers: {}, checks: {}, graded: false, min: ui.examMin ?? 75, t: Date.now() };
      if (ui.exam.min) startTimer(ui.exam.min, '모의고사');
      rerender(); scrollTo(0, 0); break;
    }
    case 'x-submit': ui.exam.graded = true; stopTimer(); rerender(); scrollTo(0, 0); break;
    case 'x-save': {
      const x = ui.exam; const per = 100 / x.ids.length;
      const score = Math.round(x.ids.reduce((a, id) => a + ((x.checks[id] || []).length / ESSAY.get(id).pts.length) * per, 0));
      store.addExam({ t: x.t, ids: x.ids, score }); ui.exam = null; toast(`${score}점으로 기록했어요`); rerender(); break;
    }
    case 'x-quit': ui.exam = null; stopTimer(); rerender(); break;
    case 'export': {
      const blob = new Blob([store.dump()], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `biochemistry-기록-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000); break;
    }
    case 'reset': if (t.dataset.sure === '1') { store.reset(); toast('기록을 지웠어요'); rerender(); } else { t.dataset.sure = '1'; t.textContent = '한 번 더 누르면 지워져요'; setTimeout(() => { t.dataset.sure = ''; t.textContent = '기록 모두 지우기'; }, 3500); } break;
    default: break;
  }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.act === 'es-pt') {
    const es = t.closest('[data-es]');
    const arr = $$('input[type=checkbox]', es).map((c, i) => (c.checked ? i : -1)).filter((i) => i >= 0);
    store.setEssay(es.dataset.es, arr); updateEssayCount(es);
  } else if (t.dataset.act === 'x-pt') {
    const id = t.dataset.id;
    ui.exam.checks[id] = $$(`input[data-act="x-pt"][data-id="${id}"]`).map((c, i) => (c.checked ? i : -1)).filter((i) => i >= 0);
    const y = scrollY; route(); scrollTo(0, y);
  } else if (t.dataset.act === 'import' && t.files?.[0]) {
    t.files[0].text().then((txt) => { try { store.load(txt); toast('기록을 불러왔어요'); rerender(); } catch (err) { toast('파일을 읽지 못했어요'); } });
  }
});
function updateEssayCount(es) {
  const e = ESSAY.get(es.dataset.es);
  const n = store.essay(e.id).length;
  es.querySelector('.es-n').textContent = n ? `채점 포인트 ${n}/${e.pts.length}` : `채점 포인트 ${e.pts.length}개`;
}

let draftT = 0;
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.draft) { clearTimeout(draftT); draftT = setTimeout(() => store.setDraft(t.dataset.draft, t.value), 300); }
  if (t.dataset.xdraft && ui.exam) ui.exam.answers[t.dataset.xdraft] = t.value;
});

document.addEventListener('keydown', (e) => {
  if (deck && $('#modal-root').firstChild) {
    if (e.key === 'Escape') { closeDeck(); return; }
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); deckStep(deck.shown ? 'skip' : 'show'); }
    else if (deck.shown && e.key === '1') deckStep('again');
    else if (deck.shown && e.key === '2') deckStep('skip');
    else if (deck.shown && e.key === '3') deckStep('done');
    return;
  }
  if (e.key === 'Escape' && menu.classList.contains('open')) { openMenu(false); return; }
  if (e.key === 'Enter' && e.target.matches?.('input.bk')) {
    e.preventDefault();
    const box = e.target.closest('[data-cz], [data-tb]');
    const all = $$('input.bk', box);
    const i = all.indexOf(e.target);
    if (i < all.length - 1 && !e.shiftKey) all[i + 1].focus(); else gradeCloze(box);
  }
  if (e.key === 'Enter' && e.target.closest?.('.fg-q')) {
    e.preventDefault();
    const fg = e.target.closest('.fg');
    const all = $$('.fg-q input', fg);
    const i = all.indexOf(e.target);
    if (i < all.length - 1) all[i + 1].focus(); else gradeFig(fg);
  }
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) { e.preventDefault(); openMenu(true); }
});

/* 배지: 안 외운 카드에서 한 장씩 */
$('#badge').addEventListener('click', () => openDeck(CARDS.filter((c) => store.card(c.id) !== 'done').map((c) => c.id)));

route();

/* Biochemistry Notes: 주소 → 화면, 머리 · 서랍 · 단원 넘기기 · 움직임, 모든 클릭 처리 */
import { $, $$, esc, fmt, same, shuffle, stars, fmtTime } from './util.js';
import { store } from './store.js';
import { LOGO } from './doodles.js';
import { CHAPTERS, CH, CARDS, CARD, TABLES, ESSAY, SEARCH, NUMBERS, inGroup } from './data.js';
import {
  ui, home, heroSlide, heroCap, chapter, cardsPage, clozePage, figsPage, essaysPage, numbersPage, rulesPage, reviewPage, examPage, pickExam, notFound,
  SHORT, VERSION,
} from './pages.js';
import { mountScene, palette, ROUND } from './scenes.js';

const view = $('#view');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = 'cubic-bezier(.2,.75,.25,1)';

/* ───────── 머리 ───────── */
$('#mark').innerHTML = LOGO;
$('#band-nav').innerHTML = CHAPTERS.map((c) => `${c.n === 20 ? '<span class="sep" aria-hidden="true"></span>' : ''}<a href="#${c.id}" data-ch="${c.n}" title="${c.n} ${esc(SHORT[c.n])}"><span class="n">${c.n}</span><span class="t">${esc(SHORT[c.n])}</span></a>`).join('');
$('#band-pick .band-pop').innerHTML = `<a href="#home" data-ch="home"><span class="n">—</span>처음</a>${CHAPTERS.map((c) => `<a href="#${c.id}" data-ch="${c.n}"><span class="n">${c.n}</span>${esc(SHORT[c.n])}</a>`).join('')}`;
$('#prog-t').textContent = CARDS.length;

const PAGES = {
  home: ['생화학 2', 'Biochemistry Notes'], cards: ['암기 카드', 'Cards'], cloze: ['빈칸 채우기', 'Blanks'], figs: ['그림 백지 재현', 'Figures'],
  essays: ['서술 답안 틀', 'Essays'], numbers: ['숫자 한 장', 'Numbers'], exam: ['모의고사', 'Mock exam'], review: ['오답노트', 'Review'], rules: ['답안 규칙', 'Rules'],
};

let lastDone = -1;
function updateProg() {
  const done = CARDS.filter((c) => store.card(c.id) === 'done').length;
  const el = $('#prog-n');
  el.textContent = done;
  if (lastDone >= 0 && done !== lastDone) { const p = $('#prog-pill'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
  lastDone = done;
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
  clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('on'), 2400);
}

function setTheme(th) {
  document.documentElement.dataset.theme = th;
  store.setPref('theme', th);
  $('meta[name="theme-color"]').setAttribute('content', th === 'dark' ? '#121614' : '#F3F1EA');
  const b = $('#theme-btn'); b.classList.remove('turn'); void b.offsetWidth; b.classList.add('turn');
  rerender();
}

/* 불러오기 화면 (처음 한 번) */
(function loader() {
  const el = $('#loader'), pc = $('#ld-pct');
  if (!el) return;
  $('#ld-logo').innerHTML = LOGO;
  let p = 0, done = false;
  const tick = () => { if (done) return; p = Math.min(96, p + 7 + Math.random() * 9); pc.textContent = Math.round(p); setTimeout(tick, 45); };
  tick();
  const finish = () => { if (done) return; done = true; pc.textContent = '100'; setTimeout(() => el.classList.add('done'), 160); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(finish);
  setTimeout(finish, 1600);
})();

/* 처음 화면의 큰 글자: 한 글자씩 튀어 올라오고, 내리면 흩어짐 */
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
          const sp = document.createElement('span');
          sp.className = 'ch'; sp.textContent = ch; sp.setAttribute('aria-hidden', 'true');
          const r = (Math.sin(i * 12.9898) * 43758.5453) % 1;
          sp.style.setProperty('--i', i); sp.style.setProperty('--r0', `${(r - 0.5) * 30}deg`);
          sp.dataset.k = r.toFixed(3);
          line.appendChild(sp); kinChars.push(sp); i++;
        }
      } else { nd.classList.add('ch'); nd.style.setProperty('--i', i++); line.appendChild(nd); kinChars.push(nd); nd.dataset.k = '0.7'; }
    });
  });
  setTimeout(() => kinChars.forEach((sp) => { sp.style.animation = 'none'; }), 1600);
}
function kineticScroll() {
  if (REDUCED || !kinChars.length) return;
  const p = Math.min(1, scrollY / innerHeight);
  kinChars.forEach((sp) => {
    if (sp.style.animation !== 'none') return;
    const k = parseFloat(sp.dataset.k) - 0.5;
    sp.style.transform = `translateY(${(p * (60 + k * 160)).toFixed(1)}px) rotate(${(p * k * 46).toFixed(1)}deg)`;
  });
}

/* ───────── 서랍: 메뉴 + 찾기 ───────── */
const drawer = $('#drawer');
const TOOLS_NAV = [['cards', '암기 카드'], ['cloze', '빈칸 채우기'], ['figs', '그림 백지 재현'], ['essays', '서술 답안 틀'], ['numbers', '숫자 한 장'], ['exam', '모의고사'], ['review', '오답노트'], ['rules', '답안 규칙 · 자료 오타']];
function openDrawer() {
  const done = (n) => CARDS.filter((c) => c.ch === n && store.card(c.id) === 'done').length;
  $('.drawer-panel', drawer).innerHTML = `
    <div class="dr-top"><a class="brand" href="#home"><span class="mark">${LOGO}</span><span class="brand-t">Biochemistry Notes</span></a><button class="dr-x" type="button" data-act="drawer-close">Close</button></div>
    <form class="search" role="search" onsubmit="return false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><input type="search" id="q" placeholder="찾기: 효소 · 반응 · 숫자 (예: Q cycle, −30.5)" aria-label="찾기" autocomplete="off"></form>
    <ul class="sres" id="sres"></ul>
    <div class="dr-sec"><p>Units · 단원</p>${CHAPTERS.map((c) => `<a href="#${c.id}"><span class="n">${c.n}</span>${esc(c.ko)}<small>${done(c.n)}/${CARDS.filter((x) => x.ch === c.n).length}</small></a>`).join('')}</div>
    <div class="dr-sec"><p>Practice · 연습</p>${TOOLS_NAV.map(([r, ko], i) => `<a href="#${r}"><span class="n" style="font-size:18px">${String(i + 1).padStart(2, '0')}</span>${ko}</a>`).join('')}</div>
    <div class="dr-sec"><p>Record · 기록</p><a href="#home" data-act="theme">밝게 · 어둡게</a><a href="#home" data-act="export">기록 파일로 저장</a></div>
    <p class="mono" style="margin-top:22px;font-size:11px;color:var(--inv-2)">Biochemistry Notes · v${VERSION}</p>`;
  drawer.hidden = false; drawer.classList.remove('closing');
  document.body.classList.add('lock');
  $('#menu-btn').setAttribute('aria-expanded', 'true');
  $('#q').addEventListener('input', onSearch);
  setTimeout(() => $('#q')?.focus({ preventScroll: true }), REDUCED ? 0 : 120);
}
function closeDrawer() {
  if (drawer.hidden) return;
  $('#menu-btn').setAttribute('aria-expanded', 'false');
  document.body.classList.remove('lock');
  if (REDUCED) { drawer.hidden = true; return; }
  drawer.classList.add('closing');
  setTimeout(() => { drawer.hidden = true; drawer.classList.remove('closing'); }, 190);
}
function onSearch(e) {
  const raw = e.target.value.trim().toLowerCase();
  const q = raw.replace(/-/g, '−');
  const res = $('#sres');
  if (raw.length < 2) { res.innerHTML = ''; return; }
  const hits = SEARCH.filter((x) => x.low.includes(q) || x.low.includes(raw)).slice(0, 40);
  res.innerHTML = hits.length ? hits.map((h) => `<li><a href="${h.href}"><small>${h.kind}${h.ch ? ' · ' + h.ch + '장' : ''}</small>${esc(h.label)}</a></li>`).join('') : '<li class="muted" style="padding:9px 10px;font-size:14px">찾는 것이 없어요.</li>';
}
$('#menu-btn').addEventListener('click', openDrawer);

/* ───────── 그림(캔버스) ───────── */
let scenes = [];
const BOX = { tile: [0.3, 0.08, 0.97, 0.92], 'uh-fig': [0.06, 0.14, 0.96, 0.7], 'hero-fig': [0.04, 0.14, 0.96, 0.96] };
function mountScenes() {
  scenes.forEach((s) => s.destroy()); scenes = [];
  $$('canvas.scene', view).forEach((cv) => {
    const host = cv.closest('.tile, .hero-fig, .uh-fig');
    const key = host ? [...host.classList].find((k) => BOX[k]) : null;
    const box = BOX[key] ? [...BOX[key]] : undefined;
    // 그림 설명(Fig.)이 여러 줄이면 그 아래부터 그린다 (휴대폰에서 글자와 겹치지 않게)
    const cap = box && host.querySelector('.uh-cap, .fig-tag');
    if (cap) { const hr = host.getBoundingClientRect(), cr = cap.getBoundingClientRect(); if (hr.height > 0 && cr.height > 0) box[1] = Math.min(box[3] - 0.3, Math.max(box[1], (cr.bottom - hr.top + 18) / hr.height)); }
    // 가로로 긴 단원 머리에서 둥근 그림은 큰 번호 오른쪽, 아래까지 넓게
    const num = key === 'uh-fig' && ROUND.has(+cv.dataset.scene) && host.querySelector('.uh-num');
    if (num) { const hr = host.getBoundingClientRect(), nr = num.getBoundingClientRect(); if (hr.width > hr.height * 1.2 && nr.width > 0) { box[0] = Math.min(0.5, (nr.right - hr.left + 16) / hr.width); box[2] = 0.98; box[3] = 0.96; } }
    const s = mountScene(cv, +cv.dataset.scene, { mode: cv.dataset.mode, host, box });
    s.el = cv; scenes.push(s);
  });
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => scenes.forEach((s) => s.redraw()));
}

/* ───────── 단원 넘기기 (처음 화면) ───────── */
let heroAuto = 0, heroTouched = false;
function setSlide(i, user = true) {
  const n = CHAPTERS.length;
  i = (i + n) % n;
  if (user) { heroTouched = true; clearInterval(heroAuto); }
  if (i === ui.slide && user) return;
  ui.slide = i;
  const hero = $('.hero');
  if (!hero) return;
  const c = CHAPTERS[i];
  const p = palette(c.n);
  hero.style.setProperty('--hi', p.hi); hero.style.setProperty('--hi-soft', p.soft);
  $$('.tl button', hero).forEach((b, k) => b.toggleAttribute('aria-current', k === i));
  const box = $('#hero-c');
  const swap = () => { box.innerHTML = heroSlide(i); $('#hero-cap').textContent = heroCap(c.n); scenes.find((s) => s.el.closest('.hero'))?.set(c.n); hero.classList.remove('swap'); };
  if (REDUCED) swap(); else { hero.classList.add('swap'); setTimeout(swap, 220); }
}
function heroStart() {
  clearInterval(heroAuto);
  if (REDUCED || heroTouched) return;
  heroAuto = setInterval(() => {
    const hero = $('.hero');
    if (!hero) { clearInterval(heroAuto); return; }
    const r = hero.getBoundingClientRect();
    if (r.bottom > 80 && r.top < innerHeight - 80 && !document.hidden) setSlide(ui.slide + 1, false);
  }, 8000);
}
let swipe = null;
view.addEventListener('pointerdown', (e) => { if (e.target.closest('.hero') && e.pointerType !== 'mouse') swipe = { x: e.clientX, y: e.clientY }; });
view.addEventListener('pointerup', (e) => {
  if (!swipe) return;
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; swipe = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) setSlide(ui.slide + (dx < 0 ? 1 : -1));
});

/* ───────── 스크롤: 목차 · 붙는 탭 ───────── */
let tocLinks = [];
function onScroll() {
  kineticScroll();
  if (tocLinks.length) {
    let cur = tocLinks[0];
    for (const a of tocLinks) { const s = document.getElementById(a.dataset.toc); if (s && s.getBoundingClientRect().top < innerHeight * 0.3) cur = a; }
    tocLinks.forEach((a) => a.classList.toggle('on', a === cur));
  }
  const tb = $('#tabs-bar');
  if (tb) tb.classList.toggle('stuck', tb.getBoundingClientRect().top <= 0.5);
}
addEventListener('scroll', onScroll, { passive: true });

/* 숫자 퀴즈 */
function numQuiz() {
  const box = $('#nq');
  if (!box) return;
  const list = NUMBERS.filter((x) => inGroup(x[0], ui.numCh));
  const it = list[Math.floor(Math.random() * list.length)];
  box.innerHTML = `<span class="eyebrow hl-tag">Guess the number · ${it[0]}장</span><p class="q">${esc(it[1])}</p>
    <form data-num="${esc(it[2])}"><input type="text" inputmode="decimal" autocomplete="off" placeholder="값 (단위는 빼고)" aria-label="값"><button class="btn" type="submit">확인</button><button class="btn ghost" type="button" data-act="n-next">다음</button></form>
    <p class="fb" aria-live="polite"></p>`;
  box.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = e.target.querySelector('input').value;
    const ok = same(v, [it[2], it[2].replace('−', '-')]);
    const fb = box.querySelector('.fb');
    fb.className = 'fb'; void fb.offsetWidth;
    fb.className = 'fb ' + (ok ? 'good' : 'bad');
    fb.textContent = ok ? `맞아요. ${it[2]} ${it[3]}` : `정답은 ${it[2]} ${it[3]}`;
  });
}

/* ───────── 주소 → 화면 ───────── */
let curPath = null;
function parseHash() {
  const raw = decodeURIComponent(location.hash.slice(1)) || 'home';
  const [path, anchor] = raw.split(':');
  return { path, anchor };
}
function scrollToAnchor(anchor) {
  const el = document.getElementById(anchor) || document.getElementById('fig-' + anchor);
  if (!el) return false;
  if (el.tagName === 'DETAILS') el.open = true;
  requestAnimationFrame(() => {
    el.scrollIntoView({ block: 'start', behavior: REDUCED ? 'auto' : 'smooth' });
    if (el.classList.contains('chk')) { el.classList.add('open'); el.classList.remove('flash-ring'); void el.offsetWidth; el.classList.add('flash-ring'); }
  });
  return true;
}
function route(o = {}) {
  const { path, anchor } = parseHash();
  if (!o.force && path === curPath && anchor) { scrollToAnchor(anchor); return; }
  let html, m, ch = null;
  if (path === 'home') html = home();
  else if ((m = /^ch(\d\d)(?:-(cloze|cards|figs|essays))?$/.exec(path)) && CH.has(+m[1])) { ch = +m[1]; html = chapter(ch, m[2] || ''); }
  else if (path === 'cards') html = cardsPage();
  else if (path === 'cloze') html = clozePage();
  else if (path === 'figs') html = figsPage();
  else if (path === 'essays') html = essaysPage();
  else if (path === 'numbers') html = numbersPage();
  else if (path === 'exam') html = examPage();
  else if (path === 'review') html = reviewPage();
  else if (path === 'rules') html = rulesPage();
  else html = notFound();
  if (ch) document.documentElement.dataset.ch = ch; else delete document.documentElement.dataset.ch;
  const moved = path !== curPath;
  curPath = path;
  view.innerHTML = html;
  mountScenes();
  // 머리 표시
  const base = path.split('-')[0];
  $$('#band-nav a, .band-pop a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.ch === String(ch || (path === 'home' ? 'home' : ''))));
  $$('.bar-nav a').forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + base));
  const [tk, te] = ch ? [CH.get(ch).bar || CH.get(ch).ko, CH.get(ch).en] : PAGES[base] || ['생화학 2', 'Biochemistry Notes'];
  $('#bar-title').innerHTML = `<b>${esc(tk)}</b><small>${esc(te)}</small>`;
  $('#band-pick summary').textContent = ch ? `${ch} ${SHORT[ch]}` : (PAGES[base]?.[0] || '처음');
  $('#band-pick').open = false;
  document.title = ch ? `${ch} ${CH.get(ch).ko} · Biochemistry Notes` : base !== 'home' && PAGES[base] ? `${PAGES[base][0]} · Biochemistry Notes` : 'Biochemistry Notes';
  closeDrawer();
  updateProg();
  tocLinks = $$('[data-toc]');
  kineticMount();
  numQuiz();
  if (path === 'home') heroStart(); else clearInterval(heroAuto);
  if (moved && !o.keep && !REDUCED) view.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: ease });
  if (!o.keep) {
    if (!(anchor && scrollToAnchor(anchor))) scrollTo({ top: 0, behavior: 'instant' });
  }
  onScroll();
}
addEventListener('hashchange', () => route());

/* 같은 자리에서 다시 그리기 (필터 · 테마 바꿀 때) */
function rerender() { const y = scrollY; route({ force: true, keep: true }); scrollTo({ top: y, behavior: 'instant' }); onScroll(); }

/* ───────── 카드 뽑기 ───────── */
let deck = null;
function openDeck(ids) {
  if (!ids.length) { toast('뽑을 카드가 없어요'); return; }
  const again = ids.filter((id) => store.card(id) === 'again');
  const rest = ids.filter((id) => store.card(id) !== 'again');
  deck = { ids: [...shuffle(again), ...shuffle(rest)], i: 0, shown: false, fresh: true };
  drawDeck();
}
function drawDeck() {
  const root = $('#modal-root');
  const anim = deck?.fresh ? '' : ' style="animation:none"';
  if (deck) deck.fresh = false;
  if (!deck || deck.i >= deck.ids.length) {
    root.innerHTML = deck ? `<div class="modal" data-act="deck-bg"${anim}><div class="flash" role="dialog" aria-modal="true" aria-label="카드 뽑기"><span class="eyebrow hl-tag" style="justify-self:start">Done!</span><h3>한 바퀴 다 봤어요</h3><p class="muted" style="margin:0">${deck.ids.length}장을 돌았어요. 다시 표시한 카드는 오답노트에 모여 있어요.</p><div class="flash-btns" style="grid-template-columns:1fr 1fr"><button type="button" data-act="deck-close">닫기</button><button type="button" data-act="deck-review">오답노트로</button></div></div></div>` : '';
    document.body.classList.toggle('lock', !!deck);
    return;
  }
  const c = CARD.get(deck.ids[deck.i]);
  const ch = CH.get(c.ch);
  root.innerHTML = `<div class="modal" data-act="deck-bg"${anim}><div class="flash" role="dialog" aria-modal="true" aria-label="카드 뽑기"${anim}>
    <div class="flash-top"><span class="mono">${deck.i + 1} / ${deck.ids.length}</span><span>${c.ch}장 §${esc(c.sec)} · ${esc(c.kind)} <span class="st">${stars(c.st)}</span></span><button class="x-btn" type="button" data-act="deck-close">닫기</button></div>
    <div class="flash-prog"><i style="width:${(deck.i / deck.ids.length) * 100}%"></i></div>
    <h3>${esc(c.q)}</h3>
    ${deck.shown ? `<div class="ans">${fmt(c.a, 'note')}</div><div class="flash-btns"><button class="again" type="button" data-act="deck-again">다시</button><button type="button" data-act="deck-skip">넘기기</button><button class="done" type="button" data-act="deck-done">외움</button></div>`
      : `<button class="show-btn" type="button" data-act="deck-show">답 보기</button>`}
    <p class="keys">Space 답 보기 · 1 다시 · 2 넘기기 · 3 외움 · Esc 닫기 · <a href="#ch${c.ch}:${c.id}" data-act="deck-close">${esc(ch.ko)}에서 보기</a></p>
  </div></div>`;
  document.body.classList.add('lock');
  root.querySelector('.flash button.show-btn, .flash-btns button')?.focus({ preventScroll: true });
}
function deckStep(v) {
  if (!deck) return;
  if (v === 'show') { deck.shown = true; drawDeck(); return; }
  const id = deck.ids[deck.i];
  if (v === 'again' || v === 'done') store.setCard(id, v);
  deck.i++; deck.shown = false; drawDeck(); updateProg();
}
function closeDeck() {
  const m = $('#modal-root .modal');
  deck = null; document.body.classList.remove('lock');
  const done = () => { $('#modal-root').innerHTML = ''; softMarks(); };
  if (m && !REDUCED) { m.classList.add('closing'); setTimeout(done, 170); } else done();
}
function softMarks() {
  $$('[data-card]').forEach((el) => {
    const st = store.card(el.dataset.card);
    el.classList.toggle('is-done', st === 'done'); el.classList.toggle('is-again', st === 'again');
    el.querySelector('.mk.again')?.setAttribute('aria-pressed', String(st === 'again'));
    el.querySelector('.mk.done')?.setAttribute('aria-pressed', String(st === 'done'));
  });
  updateProg();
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
    inp.classList.remove('ok', 'no'); void inp.offsetWidth;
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
  box.classList.remove('pop-bad'); void box.offsetWidth; if (!right) box.classList.add('pop-bad');
  const res = box.querySelector('.res');
  if (res) { res.className = 'res ' + (right ? 'good' : 'bad'); res.textContent = right ? `✓ ${ok}/${n} 모두 맞음` : `${ok}/${n} 맞음`; }
  const f = box.querySelector('.cz-f');
  if (!right && f && !f.querySelector('[data-act="cz-ok"]')) f.insertAdjacentHTML('beforeend', '<button class="btn ghost sm" type="button" data-act="cz-ok">맞게 썼어요</button>');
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
const pressed = (t) => { const on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', String(on)); return on; };

/* ───────── 모든 클릭 ───────── */
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act]');
  const lb = e.target.closest('.fg.drill .lb');
  if (lb && !t) { lb.classList.toggle('show'); return; }
  if (!t) {
    if (e.target.closest('.drawer a')) closeDrawer();
    if (e.target.closest('.band-pop a')) $('#band-pick').open = false;
    return;
  }
  const act = t.dataset.act;
  const card = t.closest('[data-card]');
  switch (act) {
    case 'find': openDrawer(); break;
    case 'drawer-close': closeDrawer(); break;
    case 'theme': e.preventDefault(); closeDrawer(); setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); break;
    case 'slide': setSlide(+t.dataset.i); break;
    case 'slide-prev': setSlide(ui.slide - 1); break;
    case 'slide-next': setSlide(ui.slide + 1); break;
    case 'uncover': {
      const k = t.closest('.chk'); if (!k) break;
      if (REDUCED) { k.classList.add('open'); break; }
      k.classList.add('wipe'); setTimeout(() => { k.classList.add('open'); k.classList.remove('wipe'); }, 420); break;
    }
    case 'mark': {
      const id = card.dataset.card, v = t.dataset.v;
      store.setCard(id, store.card(id) === v ? null : v);
      card.classList.add('open'); softMarks();
      card.classList.remove('just'); void card.offsetWidth; card.classList.add('just'); setTimeout(() => card.classList.remove('just'), 700); break;
    }
    case 'hide': { const on = pressed(t); store.setPref('hide', on); $('#notes')?.classList.toggle('hide-ans', on); $$('#notes .chk.open').forEach((n) => n.classList.remove('open')); break; }
    case 'only3': { const on = pressed(t); $('#notes')?.classList.toggle('only3', on); break; }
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
      box.classList.remove('has-no', 'pop-bad'); box.classList.add('all-ok'); t.remove();
      const res = box.querySelector('.res'); if (res) { res.className = 'res good'; res.textContent = '✓ 맞음으로 고침'; }
      break;
    }
    case 'cz-filter': ui.clozeFilter = t.dataset.v; rerender(); break;
    case 'tb-mode': {
      const tb = t.closest('[data-tb]');
      const tab = TABLES.find((x) => x.id === tb.dataset.tb);
      import('./comp.js').then(({ tableBlock }) => {
        tb.outerHTML = tableBlock(tab, tb.dataset.mode === 'cloze' ? 'note' : 'cloze');
        const nb = $(`[data-tb="${tab.id}"]`); nb?.animate?.([{ opacity: 0.4 }, { opacity: 1 }], { duration: 260 });
      });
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
    case 'n-hide': { const on = pressed(t); $$('.nt').forEach((x) => { x.classList.toggle('hide-v', on); $$('tr', x).forEach((r) => r.classList.remove('open')); }); break; }
    case 'n-show': t.closest('tr').classList.add('open'); break;
    case 'x-preset': ui.examScope = t.dataset.scope; ui.examN = +t.dataset.n; ui.examMin = +t.dataset.min; break;
    case 'x-scope': ui.examScope = t.dataset.v; rerender(); break;
    case 'x-n': ui.examN = +t.dataset.v; rerender(); break;
    case 'x-min': ui.examMin = +t.dataset.v; rerender(); break;
    case 'x-start': {
      const ids = pickExam(ui.examScope || 'all', ui.examN || 6);
      ui.exam = { ids, answers: {}, checks: {}, graded: false, min: ui.examMin ?? 75, t: Date.now() };
      if (ui.exam.min) startTimer(ui.exam.min, '모의고사');
      route({ force: true }); break;
    }
    case 'x-submit': ui.exam.graded = true; stopTimer(); route({ force: true }); break;
    case 'x-save': {
      const x = ui.exam; const per = 100 / x.ids.length;
      const score = Math.round(x.ids.reduce((a, id) => a + ((x.checks[id] || []).length / ESSAY.get(id).pts.length) * per, 0));
      store.addExam({ t: x.t, ids: x.ids, score }); ui.exam = null; toast(`${score}점으로 기록했어요`); route({ force: true }); break;
    }
    case 'x-quit': ui.exam = null; stopTimer(); route({ force: true }); break;
    case 'export': {
      e.preventDefault();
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
    rerender();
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
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
  if (deck && $('#modal-root').firstChild) {
    if (e.key === 'Escape') { closeDeck(); return; }
    if (typing) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); deckStep(deck.shown ? 'skip' : 'show'); }
    else if (deck.shown && e.key === '1') deckStep('again');
    else if (deck.shown && e.key === '2') deckStep('skip');
    else if (deck.shown && e.key === '3') deckStep('done');
    return;
  }
  if (e.key === 'Escape' && !drawer.hidden) { closeDrawer(); return; }
  if (e.key === 'Escape' && $('#band-pick').open) { $('#band-pick').open = false; return; }
  if (e.key === 'Enter' && e.target.matches?.('input.bk')) {
    e.preventDefault();
    const box = e.target.closest('[data-cz], [data-tb]');
    const all = $$('input.bk', box);
    const i = all.indexOf(e.target);
    if (i < all.length - 1 && !e.shiftKey) all[i + 1].focus(); else gradeCloze(box);
    return;
  }
  if (e.key === 'Enter' && e.target.closest?.('.fg-q')) {
    e.preventDefault();
    const fg = e.target.closest('.fg');
    const all = $$('.fg-q input', fg);
    const i = all.indexOf(e.target);
    if (i < all.length - 1) all[i + 1].focus(); else gradeFig(fg);
    return;
  }
  if (typing) return;
  if (e.key === '/') { e.preventDefault(); openDrawer(); return; }
  const hr = curPath === 'home' ? $('.hero')?.getBoundingClientRect() : null;
  if (hr && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && hr.bottom > 60 && hr.top < innerHeight - 60) {
    setSlide(ui.slide + (e.key === 'ArrowRight' ? 1 : -1));
  }
});

route();

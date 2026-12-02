/* Biochemistry Notes: 주소 → 화면, 머리 · 서랍 · 단원 넘기기 · 움직임, 모든 클릭 처리 */
import { $, $$, esc, fmt, same, shuffle, stars, fmtTime } from './util.js';
import { qLine } from './comp.js';
import { todayStr, dailySet, numByKey, nameByKey, tenMinIds, hintFor, abbrIssues, NUMS, daysBetween, dayLabel } from './method.js';
import { selCh, hasPlan, plan, taughtKeys } from './planner.js';
import { store } from './store.js';
import { LOGO } from './doodles.js';
import { CHAPTERS, CH, CARDS, CARD, TABLES, ESSAY, SEARCH, NUMBERS } from './data.js';
import {
  ui, home, heroSlide, heroCap, chapter, cardsPage, clozePage, figsPage, essaysPage, numbersPage, rulesPage, reviewPage, examPage, pickExam, notFound,
  prepPage, evePage, recallPage,
  SHORT, VERSION, curScope, curMin,
} from './pages.js';
import { mountScene, palette, ROUND } from './scenes.js';
import { mountSims, holdSims } from './sim/index.js';
import { startTypeset } from './typeset.js';
import { figMotion, syncMotion, sweepMotion } from './fig/motion.js';
import { dashPage, signupPage, loginButtons } from './dash.js';
import { initAccount, onAcct, acct, login, logout, signup, cancelSignup, setName, deleteAccount, pull, takeReturn, MAIN_SITE, mainHref } from './account.js';

const view = $('#view');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = 'cubic-bezier(.2,.75,.25,1)';

/* ───────── 머리 ───────── */
$('#mark').innerHTML = LOGO;
$('#band-nav').innerHTML = CHAPTERS.map((c) => `<a href="#${c.id}" data-ch="${c.n}" title="${c.n} ${esc(SHORT[c.n])}"><span class="n">${c.n}</span><span class="t">${esc(SHORT[c.n])}</span></a>`).join('');
$('#band-pick .band-pop').innerHTML = `<a href="#home" data-ch="home"><span class="n">—</span>처음</a>${CHAPTERS.map((c) => `<a href="#${c.id}" data-ch="${c.n}"><span class="n">${c.n}</span>${esc(SHORT[c.n])}</a>`).join('')}`;
$('#prog-t').textContent = CARDS.length;

const PAGES = {
  home: ['생화학 2', 'Biochemistry Notes'], cards: ['암기 카드', 'Cards'], cloze: ['빈칸 채우기', 'Blanks'], figs: ['그림 백지 재현', 'Figures'],
  essays: ['서술 답안 틀', 'Essays'], numbers: ['숫자 한 장', 'Numbers'], exam: ['모의고사', 'Mock exam'], review: ['오답노트', 'Review'], rules: ['답안 규칙', 'Rules'],
  prep: ['시험 대비', 'Exam prep'], dashboard: ['대시보드', 'Dashboard'], signup: ['가입', 'Sign up'], eve: ['시험 직전 한 장', 'Night before'], recall: ['자기 전 리콜', 'Recall'],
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
const TOOLS_NAV = [['dashboard', '대시보드'], ['prep', '시험 대비'], ['recall', '자기 전 리콜'], ['cards', '암기 카드'], ['cloze', '빈칸 채우기'], ['figs', '그림 백지 재현'], ['essays', '서술 답안 틀'], ['numbers', '숫자 한 장'], ['exam', '모의고사'], ['review', '오답노트'], ['eve', '시험 직전 한 장'], ['rules', '답안 규칙과 자료 오타']];
function openDrawer() {
  const done = (n) => CARDS.filter((c) => c.ch === n && store.card(c.id) === 'done').length;
  $('.drawer-panel', drawer).innerHTML = `
    <div class="dr-top"><a class="brand" href="#home"><span class="mark">${LOGO}</span><span class="brand-t">Biochemistry Notes</span></a><button class="dr-x" type="button" data-act="drawer-close">Close</button></div>
    <form class="search" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><input type="search" id="q" placeholder="찾기: 효소, 반응, 숫자 (예: Q cycle, −30.5)" aria-label="찾기" autocomplete="off"></form>
    <ul class="sres" id="sres"></ul>
    <div class="dr-sec"><p>Units · 단원</p>${CHAPTERS.map((c) => `<a href="#${c.id}"><span class="n">${c.n}</span>${esc(c.ko)}<small>${done(c.n)}/${CARDS.filter((x) => x.ch === c.n).length}</small></a>`).join('')}</div>
    <div class="dr-sec"><p>Practice · 연습</p>${TOOLS_NAV.map(([r, ko], i) => `<a href="#${r}"><span class="n" style="font-size:18px">${String(i + 1).padStart(2, '0')}</span>${ko}</a>`).join('')}</div>
    <div class="dr-sec"><p>Record · 기록</p><a href="#home" data-act="export">기록 파일로 저장</a></div>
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

/* 숫자 퀴즈: 틀리면 힌트 → 한 번 더 → 정답 */
function numQuiz() {
  const box = $('#nq');
  if (!box) return;
  const list = NUMS.filter((x) => selCh(x.ch, ui.numCh));
  if (!list.length) { box.innerHTML = '<div class="empty">이 범위에는 숫자가 없어요.</div>'; return; }
  const it = list[Math.floor(Math.random() * list.length)];
  let tries = 0, over = false;
  box.innerHTML = `<span class="eyebrow hl-tag">Guess the number · ${it.ch}장</span><p class="q">${esc(it.q)}</p>
    <form data-num="${esc(it.a)}"><input type="text" inputmode="decimal" autocomplete="off" placeholder="값 (단위는 빼고)" aria-label="값"><button class="btn" type="submit">확인</button><button class="btn ghost" type="button" data-act="n-next">다음</button></form>
    <p class="fb" aria-live="polite"></p>`;
  box.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (over) { numQuiz(); $('#nq input')?.focus(); return; }
    const v = e.target.querySelector('input').value;
    const ok = same(v, [it.a, it.a.replace('−', '-')]);
    const fb = box.querySelector('.fb');
    fb.className = 'fb'; void fb.offsetWidth;
    if (ok) { if (tries) store.liftQ('num', it.key); else store.setQ('num', it.key, 1); over = true; fb.className = 'fb good'; fb.textContent = `${tries ? '△ 힌트 보고 맞힘' : '○ 맞아요'}. ${it.a} ${it.unit}`; return; }
    if (!tries) { tries = 1; store.setQ('num', it.key, 0); fb.className = 'fb half'; fb.textContent = `힌트: ${hintFor(it.a)} · 한 번 더`; e.target.querySelector('input').select(); return; }
    over = true; fb.className = 'fb bad'; fb.textContent = `정답은 ${it.a} ${it.unit}`;
  });
}

/* 약어 알림: 답안 연습 · 모의고사 칸 */
function abbrRender(el) {
  const key = el.dataset.draft || ('x:' + el.dataset.xdraft);
  const out = view.querySelector(`.abbr[data-abbr="${CSS.escape(key)}"]`);
  if (!out) return;
  const iss = abbrIssues(el.value);
  out.innerHTML = iss.length ? `약어 → 처음엔 full name으로: ${iss.map(([a, f]) => `<b>${esc(a)}</b> → ${esc(f)}`).join(' · ')}` : '';
  out.classList.toggle('on', iss.length > 0);
}

/* ───────── 숫자 · 이름 짧은 문제 (오늘의 8개) ───────── */
let quiz = null;
function openQuiz(kind, keys) {
  const pick = keys && keys.length ? keys : dailySet(todayStr(), kind);
  const list = pick.filter((k) => (kind === 'num' ? numByKey(k) : nameByKey(k)));
  if (!list.length) { toast('풀 문제가 없어요'); return; }
  closeDrawer();
  quiz = { kind, keys: list, i: 0, tries: 0, state: 'ask', res: [], val: '', fresh: true };
  drawQuiz();
}
const quizItem = () => (quiz.kind === 'num' ? numByKey(quiz.keys[quiz.i]) : nameByKey(quiz.keys[quiz.i]));
const quizAns = (it) => (quiz.kind === 'num' ? `${it.a} ${it.unit}`.trim() : it.a[0]);
function drawQuiz() {
  const root = $('#modal-root');
  if (!quiz) return;
  const anim = quiz.fresh ? '' : ' style="animation:none"';
  quiz.fresh = false;
  const label = quiz.kind === 'num' ? '숫자' : '이름';
  if (quiz.i >= quiz.keys.length) {
    const c = { 1: 0, 0.5: 0, 0: 0 };
    quiz.res.forEach((r) => { c[r]++; });
    const wrong = quiz.keys.filter((k, j) => quiz.res[j] < 1);
    root.innerHTML = `<div class="modal" data-act="quiz-bg"${anim}><div class="flash quiz" role="dialog" aria-modal="true" aria-label="${label} 문제">
      <span class="eyebrow hl-tag" style="justify-self:start">Done!</span><h3>${label} ${quiz.keys.length}개 끝</h3>
      <p class="q-sum"><b>○ ${c[1]}</b> 한 번에 · <b>△ ${c[0.5]}</b> 힌트 보고 · <b>✗ ${c[0]}</b> 두 번 다 틀림</p>
      ${wrong.length ? `<ol class="rl qmiss">${wrong.map((k) => { const it = quiz.kind === 'num' ? numByKey(k) : nameByKey(k); return `<li><div><b>${esc(quiz.kind === 'num' ? it.q : it.card.q)}</b><span>${esc(quizAns(it))}</span></div></li>`; }).join('')}</ol>` : '<p class="muted" style="margin:0">전부 한 번에 맞혔어요.</p>'}
      <div class="flash-btns" style="grid-template-columns:1fr 1fr">${wrong.length ? `<button type="button" data-act="quiz-again" data-keys="${wrong.join(',')}">틀린 것만 다시 (${wrong.length})</button>` : '<span></span>'}<button type="button" data-act="quiz-close">닫기</button></div>
    </div></div>`;
    document.body.classList.add('lock');
    root.querySelector('.flash-btns button')?.focus({ preventScroll: true });
    return;
  }
  const it = quizItem();
  const done = quiz.state === 'shown' || quiz.state === 'ok';
  const fb = quiz.state === 'hint' ? `<p class="fb half">힌트: ${esc(hintFor(quiz.kind === 'num' ? it.a : it.a[0]))} · 한 번 더 써 보세요</p>`
    : quiz.state === 'shown' ? `<p class="fb bad">정답: <b>${esc(quizAns(it))}</b></p>`
      : quiz.state === 'ok' ? `<p class="fb good">${quiz.tries ? '△ 힌트 보고 맞힘' : '○ 맞아요'} · ${esc(quizAns(it))}</p>` : '<p class="fb"></p>';
  root.innerHTML = `<div class="modal" data-act="quiz-bg"${anim}><div class="flash quiz" role="dialog" aria-modal="true" aria-label="${label} 문제"${anim}>
    <div class="flash-top"><span class="mono">${label} ${quiz.i + 1} / ${quiz.keys.length}</span><span>${it.ch}장</span><button class="x-btn" type="button" data-act="quiz-close">닫기</button></div>
    <div class="flash-prog"><i style="width:${(quiz.i / quiz.keys.length) * 100}%"></i></div>
    <h3>${esc(quiz.kind === 'num' ? it.q : it.card.q)}</h3>
    ${quiz.kind === 'name' ? `<p class="qline">${qLine(it.line, it.ti)}</p>` : ''}
    <form class="q-form"><input type="text" id="quiz-in" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="${quiz.kind === 'num' ? 'decimal' : 'text'}" placeholder="${quiz.kind === 'num' ? '값 (단위는 빼고)' : '? 자리에 들어갈 이름'}" value="${esc(quiz.val)}"${done ? ' readonly' : ''} aria-label="답"><button class="btn" type="submit">${done ? '다음' : '확인'}</button></form>
    ${fb}
    <p class="keys">Enter 확인 · 다음 · Esc 닫기 · 틀리면 힌트를 보고 한 번 더, 두 번째도 틀리면 정답</p>
  </div></div>`;
  document.body.classList.add('lock');
  const inp = $('#quiz-in');
  setTimeout(() => { inp?.focus({ preventScroll: true }); if (quiz && quiz.state === 'hint') inp?.select(); }, 20);
}
function quizSubmit() {
  if (!quiz || quiz.i >= quiz.keys.length) return;
  if (quiz.state === 'shown' || quiz.state === 'ok') { quiz.i++; quiz.tries = 0; quiz.state = 'ask'; quiz.val = ''; drawQuiz(); return; }
  const it = quizItem();
  const key = quiz.keys[quiz.i];
  quiz.val = $('#quiz-in')?.value || '';
  const alts = quiz.kind === 'num' ? [it.a, it.a.replace('−', '-')] : it.a;
  if (same(quiz.val, alts)) {
    if (quiz.tries) { store.liftQ(quiz.kind, key); quiz.res[quiz.i] = 0.5; } else { store.setQ(quiz.kind, key, 1); quiz.res[quiz.i] = 1; }
    quiz.state = 'ok';
  } else if (!quiz.tries) { quiz.tries = 1; store.setQ(quiz.kind, key, 0); quiz.state = 'hint'; }
  else { quiz.res[quiz.i] = 0; quiz.state = 'shown'; }
  drawQuiz();
}
function closeQuiz() {
  const m = $('#modal-root .modal');
  quiz = null; document.body.classList.remove('lock');
  const done = () => { $('#modal-root').innerHTML = ''; if (['prep', 'dashboard', 'recall', 'eve', 'review'].includes(curPath)) rerender(); };
  if (m && !REDUCED) { m.classList.add('closing'); setTimeout(done, 170); } else done();
}

/* ───────── 주소 → 화면 ───────── */
let curPath = null;
/* 주소: 화면은 # 뒤(#prep, #ch19:s-19-4c)로 고른다. 단원 쪽은 서버(Worker)에서 열었을 때 …/ch19처럼 경로로 보여서,
   카카오톡 같은 링크 미리보기가 단원마다 다른 제목과 그림을 가져가게 한다(미리보기는 # 뒤를 읽지 않는다).
   경로 주소의 페이지(ch19.html)는 dev/stamp.py가 index.html에서 만든다. */
const BASE = location.pathname.replace(/[^/]*$/, '');
const ON_SERVER = !!document.querySelector('meta[name="bn-api"]');
const ROUTES = /^(home|cards|cloze|figs|essays|numbers|exam|review|rules|prep|dashboard|signup|eve|recall|today|ch\d\d(?:-(?:cloze|cards|figs|essays))?)$/;
function parseHash() {
  const raw = decodeURIComponent(location.hash.slice(1));
  const pm = /^(ch\d\d)(?:\.html)?$/.exec(location.pathname.slice(BASE.length));
  /* …/ch19#s-19-4c: 경로가 단원이고 # 뒤가 화면 이름이 아니면 그 단원 안의 자리 */
  if (pm && (!raw || !ROUTES.test(raw.split(':')[0]))) return { path: pm[1], anchor: raw || undefined };
  const [path, anchor] = (raw || 'home').split(':');
  return { path, anchor };
}
/* 화면을 고른 뒤 주소 모양 맞추기(서버에서 열었을 때만): 단원은 BASE + ch19(#자리), 나머지는 BASE + #화면 */
let routedUrl = '';
function syncUrl(path, anchor) {
  if (ON_SERVER) {
    const want = /^ch\d\d$/.test(path) ? BASE + path + location.search + (anchor ? '#' + anchor : '') : BASE + location.search + (location.hash || '');
    const now = location.pathname + location.search + location.hash;
    if (want !== now && (/^ch\d\d$/.test(path) || location.pathname !== BASE)) {
      try { history.replaceState(history.state, '', want); } catch (e) { /* 주소를 못 바꿔도 화면은 그대로 */ }
    }
  }
  routedUrl = location.href;
}
/* 이 화면의 주소를 # 모양으로(로그인을 마치고 돌아올 때 쓴다) */
const routeHash = () => { const { path, anchor } = parseHash(); return '#' + path + (anchor ? ':' + anchor : ''); };
/* 목차나 링크로 절에 가기. 가는 동안 지나가는 ‘직접 해 보는 그림’은 붙이지 않는다(붙으면 길어져서 도착할 자리가 밀려나, 중간에 멈춘 것처럼 된다).
   멈춘 뒤 위쪽 길이가 바뀌어 자리가 밀렸으면 다시 맞춘다. 손으로 스크롤하거나 키를 누르면, 또는 다른 곳으로 옮겨 갔으면 그만둔다 */
let goRun = 0, simHold = 0;
function scrollToAnchor(anchor) {
  const el = document.getElementById(anchor) || document.getElementById('fig-' + anchor);
  if (!el) return false;
  if (el.tagName === 'DETAILS') el.open = true;
  const run = ++goRun;
  simHold = run; holdSims(true);
  requestAnimationFrame(() => {
    if (run !== goRun) return;
    el.scrollIntoView({ block: 'start', behavior: REDUCED ? 'auto' : 'smooth' });
    if (el.classList.contains('chk')) { el.classList.add('open'); el.classList.remove('flash-ring'); void el.offsetWidth; el.classList.add('flash-ring'); }
    settleAt(el, run);
  });
  return true;
}
/* 도착할 자리(scroll-padding-top + scroll-margin-top)에서 얼마나 떨어졌나. 문서 끝이나 처음이라 더 못 가면 0 */
function anchorGap(el) {
  const want = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  const d = el.getBoundingClientRect().top - want;
  const max = document.documentElement.scrollHeight - innerHeight;
  if ((d > 0 && scrollY >= max - 1) || (d < 0 && scrollY <= 0) || Math.abs(d) <= 2) return 0;
  return d;
}
function settleAt(el, run) {
  const t0 = performance.now();
  /* 문서 안에서 절의 자리. 스크롤로는 바뀌지 않고, 위쪽 길이가 바뀔 때만 바뀐다 */
  const docTop = () => el.getBoundingClientRect().top + scrollY;
  const maxY = () => document.documentElement.scrollHeight - innerHeight;
  /* 가려는 스크롤 자리. 멈춘 곳이 여기서 멀면 다른 것이 스크롤을 옮긴 것이니 그만둔다 */
  let aim = Math.max(0, Math.min(maxY(), scrollY + anchorGap(el)));
  let ref = docTop(), y = scrollY, still = 0, fixes = 0, calm = 0;
  const quit = () => { if (run === goRun) goRun++; };
  const EV = ['wheel', 'touchstart', 'keydown', 'mousedown'];
  EV.forEach((e) => addEventListener(e, quit, { passive: true }));
  const release = () => { if (simHold === run) { simHold = 0; holdSims(false); } };
  const done = () => { EV.forEach((e) => removeEventListener(e, quit)); release(); };
  const tick = () => {
    if (run !== goRun || !el.isConnected) { done(); return; }
    const now = performance.now();
    if (Math.abs(scrollY - y) > 0.5) { y = scrollY; still = 0; } else still++;
    /* 멈춰 있는 동안 0.1초마다 자리를 본다 */
    if (still >= 6 && still % 6 === 0) {
      const d = anchorGap(el);
      if (!d) { if (!calm) { calm = now; release(); } }
      else if (Math.abs(scrollY - aim) <= 24 && Math.abs(docTop() - ref) > 2 && fixes < 5) {
        fixes++; ref = docTop(); still = 0;
        aim = Math.max(0, Math.min(maxY(), scrollY + d));
        scrollTo({ top: aim, behavior: REDUCED ? 'instant' : 'smooth' });
      } else { done(); return; }
    }
    /* 놓아 준 그림이 붙으며 위쪽이 길어질 수 있어서, 멈춘 뒤 1.5초 더 본다 */
    if (now - t0 > 8000 || (calm && now - calm > 1500)) { done(); return; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function route(o = {}) {
  figUnzoom();
  /* 옛 주소 #today… → #prep… */
  if (/^#today(?=$|[:\-])/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + location.hash.replace('#today', '#prep'));
  const { path, anchor } = parseHash();
  if (!o.force && path === curPath && anchor) { scrollToAnchor(anchor); syncUrl(path, anchor); return; }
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
  else if (path === 'prep') html = prepPage();
  else if (path === 'dashboard') html = dashPage();
  else if (path === 'signup') html = signupPage();
  else if (path === 'eve') html = evePage();
  else if (path === 'recall') html = recallPage();
  else html = notFound();
  if (ch) document.documentElement.dataset.ch = ch; else delete document.documentElement.dataset.ch;
  const moved = path !== curPath;
  curPath = path;
  view.innerHTML = html;
  mountScenes();
  mountSims(view);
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
  $$('textarea[data-draft], textarea[data-xdraft]', view).forEach(abbrRender);
  $$('.fg.stepping', view).forEach((fg) => sfApply(fg, +fg.dataset.cur || 1));
  /* 움직이는 그림: 사라진 그림은 멈추고, 새 그림은 보기 방식대로(js/fig/motion.js) */
  sweepMotion();
  $$('.fg:not(.stepping)', view).forEach(syncMotion);
  $$('input[data-mixed]', view).forEach((i) => { i.indeterminate = true; });
  const days = $('.days', view), dsel = days && $('.day[aria-pressed="true"]', days);
  if (dsel) days.scrollLeft += dsel.getBoundingClientRect().left - days.getBoundingClientRect().left - (days.clientWidth - dsel.offsetWidth) / 2;
  if (path !== 'prep') ui.planDay = null;
  if (path === 'home') heroStart(); else clearInterval(heroAuto);
  if (moved && !o.keep && !REDUCED) view.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: ease });
  if (!o.keep) {
    if (!(anchor && scrollToAnchor(anchor))) scrollTo({ top: 0, behavior: 'instant' });
  }
  syncUrl(path, anchor);
  onScroll();
}
/* # 뒤가 바뀌면(링크) 그 화면으로. 경로만 바뀌는 뒤로 가기(…/ch16 → …/ch15)는 popstate로 온다. 같은 주소면 다시 그리지 않는다 */
function onNav() { if (location.href === routedUrl) return; if (loginOpen()) closeLogin(); route(); }
addEventListener('hashchange', onNav);
addEventListener('popstate', onNav);
/* 줄 바꿈 다듬기: 화면에 들어오는 글마다(js/typeset.js) */
startTypeset();
/* 인쇄할 때는 접힌 칸도 펼쳐서 */
addEventListener('beforeprint', () => $$('#view details:not([open])').forEach((d) => { d.dataset.printOpen = '1'; d.open = true; }));
addEventListener('afterprint', () => $$('#view details[data-print-open]').forEach((d) => { d.open = false; delete d.dataset.printOpen; }));

/* 같은 자리에서 다시 그리기 (필터 · 테마 바꿀 때) */
function rerender() { const y = scrollY; route({ force: true, keep: true }); scrollTo({ top: y, behavior: 'instant' }); onScroll(); }

/* ───────── 카드 뽑기 ───────── */
let deck = null;
function openDeck(ids) {
  if (!ids.length) { toast('뽑을 카드가 없어요'); return; }
  const again = ids.filter((id) => store.card(id) === 'again');
  const half = ids.filter((id) => store.card(id) === 'half');
  const rest = ids.filter((id) => !['again', 'half'].includes(store.card(id)));
  deck = { ids: [...shuffle(again), ...shuffle(half), ...shuffle(rest)], i: 0, shown: false, fresh: true };
  drawDeck();
}
function drawDeck() {
  const root = $('#modal-root');
  const anim = deck?.fresh ? '' : ' style="animation:none"';
  if (deck) deck.fresh = false;
  if (!deck || deck.i >= deck.ids.length) {
    root.innerHTML = deck ? `<div class="modal" data-act="deck-bg"${anim}><div class="flash" role="dialog" aria-modal="true" aria-label="카드 뽑기"><span class="eyebrow hl-tag" style="justify-self:start">Done!</span><h3>한 바퀴 다 봤어요</h3><p class="muted" style="margin:0">${deck.ids.length}장을 돌았어요. ✗ 다시나 △ 헷갈림을 누른 카드는 오답노트와 자기 전 리콜에 모여 있어요.</p><div class="flash-btns" style="grid-template-columns:1fr 1fr"><button type="button" data-act="deck-close">닫기</button><button type="button" data-act="deck-review">오답노트로</button></div></div></div>` : '';
    document.body.classList.toggle('lock', !!deck);
    return;
  }
  const c = CARD.get(deck.ids[deck.i]);
  const ch = CH.get(c.ch);
  root.innerHTML = `<div class="modal" data-act="deck-bg"${anim}><div class="flash" role="dialog" aria-modal="true" aria-label="카드 뽑기"${anim}>
    <div class="flash-top"><span class="mono">${deck.i + 1} / ${deck.ids.length}</span><span>${c.ch}장 §${esc(c.sec)} · ${esc(c.kind)} <span class="st">${stars(c.st)}</span></span><button class="x-btn" type="button" data-act="deck-close">닫기</button></div>
    <div class="flash-prog"><i style="width:${(deck.i / deck.ids.length) * 100}%"></i></div>
    <h3>${esc(c.q)}</h3>
    ${deck.shown ? `<div class="ans">${fmt(c.a, 'note')}</div><div class="flash-btns four"><button class="again" type="button" data-act="deck-again">✗ 다시</button><button class="half" type="button" data-act="deck-half">△ 헷갈림</button><button class="done" type="button" data-act="deck-done">○ 외움</button><button class="skip" type="button" data-act="deck-skip">넘기기</button></div>`
      : `<button class="show-btn" type="button" data-act="deck-show">답 보기</button>`}
    <p class="keys">Space 답 보기 · 1 다시 · 2 헷갈림 · 3 외움 · Space 넘기기 · Esc 닫기 · <a href="#ch${c.ch}:${c.id}" data-act="deck-close">${esc(ch.ko)}에서 보기</a></p>
  </div></div>`;
  document.body.classList.add('lock');
  root.querySelector('.flash button.show-btn, .flash-btns button')?.focus({ preventScroll: true });
}
function deckStep(v) {
  if (!deck) return;
  if (v === 'show') { deck.shown = true; drawDeck(); return; }
  const id = deck.ids[deck.i];
  if (v === 'again' || v === 'done' || v === 'half') store.setCard(id, v);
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
    el.classList.toggle('is-done', st === 'done'); el.classList.toggle('is-again', st === 'again'); el.classList.toggle('is-half', st === 'half');
    el.querySelector('.mk.again')?.setAttribute('aria-pressed', String(st === 'again'));
    el.querySelector('.mk.half')?.setAttribute('aria-pressed', String(st === 'half'));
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
    if (left <= 0) { stopTimer(); toast('시간이 다 됐어요'); }
  }, 500) };
}
function stopTimer() { if (timer) { clearInterval(timer.iv); timer.el.remove(); timer = null; } }

/* ───────── 채점: 틀리면 힌트를 보여 주고 한 번 더, 두 번째도 틀리면 정답 ─────────
   단계(stage): '' 처음 → 'hint' 힌트를 보여 줌 → 'end' 끝 (다시 눌러도 기록은 그대로)
   기록: 한 번에 다 맞음 ○ · 힌트 보고 다 맞음 △ · 그래도 틀림 ✗ */
function clearMarks(inp) {
  const sib = inp.nextElementSibling;
  if (sib && (sib.classList.contains('fix') || sib.classList.contains('hint-tag'))) sib.remove();
}
function checkInputs(scope, reveal) {
  let ok = 0, n = 0;
  $$('input.bk', scope).forEach((inp) => {
    n++;
    clearMarks(inp);
    const alts = inp.dataset.a.split('|');
    const good = same(inp.value, alts);
    inp.classList.remove('ok', 'no', 'try'); void inp.offsetWidth;
    if (good) { ok++; inp.classList.add('ok'); return; }
    if (reveal) { inp.classList.add('no'); inp.insertAdjacentHTML('afterend', `<span class="fix">${esc(alts[0])}</span>`); }
    else { inp.classList.add('try'); inp.insertAdjacentHTML('afterend', `<span class="hint-tag">${esc(hintFor(alts[0]))}</span>`); }
  });
  return { ok, n };
}
function gradeCloze(box) {
  const id = box.dataset.cz || box.dataset.tb;
  const stage = box.dataset.stage || '';
  const { ok, n } = checkInputs(box, stage !== '');
  const right = ok === n;
  let msg;
  if (stage === '') {
    store.setCloze(id, right ? 1 : 0);
    box.dataset.stage = right ? 'end' : 'hint';
    msg = right ? `○ ${ok}/${n} 한 번에 모두 맞음` : `${ok}/${n} 맞음 · 틀린 칸은 힌트를 보고 한 번 더`;
  } else if (stage === 'hint') {
    if (right) store.liftCloze(id);
    box.dataset.stage = 'end';
    msg = right ? `△ 힌트 보고 ${ok}/${n} 모두 맞음` : `✗ ${ok}/${n} · 남은 칸은 정답을 빨간 펜으로`;
  } else msg = right ? `✓ ${ok}/${n} 모두 맞음` : `${ok}/${n} 맞음`;
  box.classList.toggle('all-ok', right); box.classList.toggle('has-no', !right);
  box.classList.remove('pop-bad'); void box.offsetWidth; if (!right) box.classList.add('pop-bad');
  const res = box.querySelector('.res');
  if (res) { res.className = 'res ' + (right ? (stage === 'hint' ? 'half' : 'good') : stage === '' ? 'half' : 'bad'); res.textContent = msg; }
  const f = box.querySelector('.cz-f');
  if (!right && f && !f.querySelector('[data-act="cz-ok"]')) f.insertAdjacentHTML('beforeend', '<button class="btn ghost sm" type="button" data-act="cz-ok">맞게 썼어요</button>');
  if (!right && stage === '') box.querySelector('input.bk.try')?.focus({ preventScroll: true });
  return right;
}
function gradeFig(fg) {
  const id = fg.dataset.fig;
  const stage = fg.dataset.stage || '';
  const items = $$('.fg-q li', fg);
  let first = 0, fixed = 0; const miss = [];
  items.forEach((li) => {
    const inp = li.querySelector('input');
    li.querySelector('.fix')?.remove(); li.querySelector('.hint-tag')?.remove();
    const alts = inp.dataset.a.split('|');
    const good = same(inp.value, alts);
    const tried = li.classList.contains('try') || li.dataset.tried === '1';
    li.classList.remove('ok', 'no-a', 'try');
    const lb = fg.querySelector(`.lb[data-i="${li.dataset.i}"]`);
    lb?.classList.remove('ok', 'no', 'try');
    if (good) { li.classList.add('ok'); lb?.classList.add('ok'); if (tried) fixed++; else first++; return; }
    if (stage === '') { li.dataset.tried = '1'; li.classList.add('try'); lb?.classList.add('try'); li.insertAdjacentHTML('beforeend', `<span class="hint-tag">${esc(hintFor(alts[0]))}</span>`); }
    else { li.dataset.tried = '1'; li.classList.add('no-a'); lb?.classList.add('no'); li.insertAdjacentHTML('beforeend', `<span class="fix">${esc(alts[0])}</span>`); }
    miss.push([+li.dataset.i, alts[0]]);
  });
  const n = items.length;
  if (stage === '') { store.setFig(id, { n, ok: first, half: 0, miss }, miss.length > 0); fg.dataset.stage = miss.length ? 'hint' : 'end'; }
  else if (stage === 'hint') { store.setFig(id, { n, ok: first, half: fixed, miss }); fg.dataset.stage = 'end'; }
  const res = fg.querySelector('.res');
  if (res) {
    const all = first + fixed === n;
    res.className = 'res ' + (first === n ? 'good' : all ? 'half' : stage === '' ? 'half' : 'bad');
    res.textContent = stage === '' ? (miss.length ? `${first}/${n} 맞음 · 틀린 칸은 힌트를 보고 한 번 더` : `○ ${n}/${n} 한 번에 모두 맞음`)
      : stage === 'hint' ? (miss.length ? `✗ ${first + fixed}/${n} · 남은 칸은 정답을 빨간 펜으로` : `△ 힌트 보고 ${n}/${n} 모두 맞음`) : `${first + fixed}/${n} 맞음`;
  }
  if (stage === '' && miss.length) fg.querySelector('.fg-q li.try input')?.focus({ preventScroll: true });
}
const pressed = (t) => { const on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', String(on)); return on; };

/* ───────── 단계별 그림: k단계까지 보이고, k단계는 형광펜 ───────── */
const ons = (el) => (el.dataset.on ? el.dataset.on.split(' ').map(Number) : []);
function sfApply(fg, k) {
  if (!fg) return;
  const n = +fg.dataset.n || 1;
  k = Math.max(1, Math.min(n, k || 1));
  fg.dataset.cur = k;
  /* 움직이는 그림(배우가 있는 그림)은 지난 단계의 화살표와 글을 감춘다. keep이 붙은 묶음은 남긴다 */
  const live = !!figMotion(fg)?.live;
  $$('.sp', fg).forEach((el) => {
    const s = +el.dataset.s, on = ons(el), u = +el.dataset.u || 0;
    const gone = s > k || (u && k > u) || (live && s < k && !el.dataset.keep && !on.includes(k));
    el.classList.toggle('is-hide', gone);
    el.classList.toggle('is-now', !gone && (s === k || on.includes(k)));
    el.classList.toggle('is-past', !gone && s < k && !on.includes(k));
  });
  $$('.sp-mk', fg).forEach((el) => el.classList.toggle('on', ons(el).includes(k)));
  $$('.sf-list li, .sf-dot', fg).forEach((li) => { const i = +li.dataset.i; li.classList.toggle('is-now', i === k); li.classList.toggle('is-past', i < k); });
  $$('.sf-cur', fg).forEach((c) => { c.textContent = k; });
  $$('[data-act="sf-prev"]', fg).forEach((b) => { b.disabled = k <= 1; });
  $$('[data-act="sf-next"]', fg).forEach((b) => { b.textContent = k >= n ? '처음부터 ↺' : '다음 →'; });
  /* 크게 보기 막대: 지금 단계 번호와 제목 */
  const zt = fg.classList.contains('zoom') ? fg.querySelector('.fz-tt') : null;
  if (zt) {
    const h = fg.querySelector(`.sf-list li[data-i="${k}"] h4`)?.cloneNode(true);
    h?.querySelector('.n')?.remove();
    zt.innerHTML = `<b>단계 ${k} / ${n}</b>${h ? h.innerHTML : ''}`;
  }
  syncMotion(fg);
}

/* ───────── 그림 크게 보기 (휴대폰) ─────────
   그림 칸만 화면을 덮는다. 세워 든 휴대폰에서 옆으로 긴 그림은 돌려서 긴 쪽에 맞추고,
   휴대폰을 옆으로 눕히면(화면 회전이 켜져 있으면 화면이 돌아가므로) 돌리지 않은 채로 맞춘다.
   손가락으로 벌려 더 키우는 것은 브라우저가 한다. 뒤로 가기는 창만 닫는다. */
let fz = null;
let fzSkip = false;
function fzFit() {
  if (!fz) return;
  const { fg } = fz;
  const vb = fg.querySelector('.fg-svg > svg')?.viewBox?.baseVal;
  const W = innerWidth, H = innerHeight, bar = 60, pad = 24;
  let rot = false;
  if (vb && vb.width && vb.height) {
    const up = Math.min((W - pad) / vb.width, (H - bar) / vb.height);
    const side = Math.min((H - pad) / vb.width, (W - bar) / vb.height);
    rot = side > up * 1.2;
  }
  fg.classList.toggle('zrot', rot);
  fg.style.setProperty('--fz-w', `${rot ? H : W}px`);
  fg.style.setProperty('--fz-h', `${rot ? W : H}px`);
}
function figZoom(fg, btn) {
  if (!fg || fz) return;
  const box = fg.querySelector('.fg-svg');
  if (!box) return;
  const title = fg.querySelector('.fg-h h3')?.textContent || '그림';
  const stepping = fg.classList.contains('stepping');
  /* 그림 칸이 빠진 자리를 같은 높이로 채워 뒤쪽 화면이 움직이지 않게 */
  const ph = document.createElement('div');
  ph.className = 'fz-ph';
  ph.style.height = `${box.offsetHeight}px`;
  box.before(ph);
  /* 막대는 한 줄: 닫기, 그림 제목(단계별이면 지금 단계), ← 앞 · 다음 → */
  box.insertAdjacentHTML('afterbegin', `<div class="fz-bar"><button class="btn ghost sm fz-x" type="button" data-act="fig-unzoom">닫기</button><p class="fz-tt">${stepping ? '' : `<b>${esc(title)}</b>`}</p>${stepping ? '<div class="fz-nav"><button class="btn ghost sm" type="button" data-act="sf-prev">← 앞</button><button class="btn sm" type="button" data-act="sf-next">다음 →</button></div>' : ''}</div>`);
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', `${title} 크게 보기`);
  fz = { fg, btn };
  fg.classList.add('zoom');
  document.body.classList.add('lock');
  fzFit();
  if (stepping) sfApply(fg, +fg.dataset.cur || 1);
  try { history.pushState({ fz: 1 }, ''); } catch (e) { /* 기록을 못 남겨도 닫기 버튼과 Esc로 닫힌다 */ }
  box.querySelector('.fz-x')?.focus({ preventScroll: true });
}
function figUnzoom(fromNav = false) {
  if (!fz) return;
  const { fg, btn } = fz;
  fz = null;
  const box = fg.querySelector('.fg-svg');
  box?.querySelector('.fz-bar')?.remove();
  ['role', 'aria-modal', 'aria-label'].forEach((a) => box?.removeAttribute(a));
  fg.querySelector('.fz-ph')?.remove();
  fg.classList.remove('zoom', 'zrot');
  fg.style.removeProperty('--fz-w');
  fg.style.removeProperty('--fz-h');
  document.body.classList.remove('lock');
  if (!fromNav && history.state && history.state.fz) { fzSkip = true; history.back(); }
  if (btn && btn.isConnected) btn.focus({ preventScroll: true });
}
addEventListener('popstate', () => { if (fzSkip) { fzSkip = false; return; } if (fz) figUnzoom(true); });
addEventListener('resize', fzFit);
function sfClear(fg) {
  $$('.sp', fg).forEach((el) => el.classList.remove('is-hide', 'is-now', 'is-past'));
  $$('.sp-mk', fg).forEach((el) => el.classList.remove('on'));
}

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
    case 'deck-half': deckStep('half'); break;
    case 'deck-close': closeDeck(); break;
    case 'deck-review': closeDeck(); location.hash = 'review'; break;
    case 'deck-bg': if (e.target === t) closeDeck(); break;
    case 'cz-check': gradeCloze(t.closest('[data-cz], [data-tb]')); break;
    case 'cz-check-all': {
      const boxes = $$('[data-cz], .tb[data-mode="cloze"]');
      let r = 0; boxes.forEach((b) => { if (gradeCloze(b)) r++; });
      toast(`${boxes.length}문항 중 ${r}문항 모두 맞음`); break;
    }
    case 'cz-show': { const box = t.closest('[data-cz], [data-tb]'); box.dataset.stage = 'end'; $$('input.bk', box).forEach((i) => { i.value = i.dataset.a.split('|')[0]; i.classList.remove('ok', 'no', 'try'); clearMarks(i); }); break; }
    case 'cz-ok': {
      const box = t.closest('[data-cz], [data-tb]');
      store.fixCloze(box.dataset.cz || box.dataset.tb);
      box.dataset.stage = 'end';
      $$('input.bk', box).forEach((i) => { i.classList.remove('no', 'try'); i.classList.add('ok'); clearMarks(i); });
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
      const v = t.dataset.v;
      fg.dataset.mode = v;
      fg.classList.toggle('drill', v === 'drill');
      fg.classList.toggle('stepping', v === 'step');
      const q = fg.querySelector('.fg-q'); if (q) q.hidden = v !== 'drill';
      const pn = fg.querySelector('.sf-panel'); if (pn) pn.hidden = v !== 'step';
      $$('.seg button', fg).forEach((b) => b.setAttribute('aria-pressed', String(b === t)));
      if (v === 'step') sfApply(fg, +fg.dataset.cur || 1); else { sfClear(fg); syncMotion(fg); }
      break;
    }
    case 'fig-zoom': figZoom(t.closest('.fg'), t); break;
    case 'fig-unzoom': figUnzoom(); break;
    case 'sf-go': sfApply(t.closest('.fg'), +t.dataset.i); break;
    case 'sf-re': { const fg = t.closest('.fg'); sfApply(fg, +fg.dataset.cur || 1); break; }
    case 'sf-prev': { const fg = t.closest('.fg'); sfApply(fg, +fg.dataset.cur - 1); break; }
    case 'sf-next': { const fg = t.closest('.fg'); const k = +fg.dataset.cur; sfApply(fg, k >= +fg.dataset.n ? 1 : k + 1); break; }
    case 'fig-check': gradeFig(t.closest('.fg')); break;
    case 'fig-show': { const fg = t.closest('.fg'); fg.dataset.stage = 'end'; $$('.lb', fg).forEach((l) => l.classList.add('show')); $$('.fg-q input', fg).forEach((i) => { i.value = i.dataset.a.split('|')[0]; }); break; }
    case 'fig-reset': { const fg = t.closest('.fg'); fg.dataset.stage = ''; $$('.lb', fg).forEach((l) => l.classList.remove('show', 'ok', 'no', 'try')); $$('.fg-q li', fg).forEach((li) => { li.classList.remove('ok', 'no-a', 'try'); delete li.dataset.tried; li.querySelector('.fix')?.remove(); li.querySelector('.hint-tag')?.remove(); li.querySelector('input').value = ''; }); break; }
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
    case 'x-preset': ui.examScope = t.dataset.scope; ui.examN = +t.dataset.n; ui.examMin = +t.dataset.min; ui.exam = null; if (curPath === 'exam') { e.preventDefault(); rerender(); toast(`${ui.examN}문항 · ${ui.examMin}분으로 골랐어요`); } break;
    case 'x-scope': ui.examScope = t.dataset.v; rerender(); break;
    case 'x-n': ui.examN = +t.dataset.v; rerender(); break;
    case 'x-min': ui.examMin = +t.dataset.v; rerender(); break;
    case 'x-start': {
      const ids = pickExam(curScope(), ui.examN || 6);
      if (!ids.length) { toast('이 범위에는 서술 문항이 없어요'); break; }
      ui.exam = { ids, answers: {}, checks: {}, graded: false, min: curMin(), t: Date.now() };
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
    case 'star': {
      const on = store.toggleStar(t.dataset.id);
      $$(`[data-act="star"][data-id="${CSS.escape(t.dataset.id)}"]`).forEach((b) => b.setAttribute('aria-pressed', String(on)));
      toast(on ? '별표: 시험 직전 한 장에 넣었어요' : '별표를 뺐어요'); break;
    }
    case 'plan-day': ui.planDay = t.dataset.v; rerender(); break;
    case 'login-open': e.preventDefault(); openLogin(t); break;
    case 'login-bg': if (e.target === t) closeLogin(); break;
    case 'login-close': closeLogin(); break;
    case 'login': {
      if (t.getAttribute('aria-busy') === 'true') break; // 두 번 눌러 로그인 창이 둘 열리지 않게
      t.setAttribute('aria-busy', 'true'); t.dataset.label = t.textContent; t.textContent = '로그인 창으로 가는 중…';
      login(t.dataset.p, routeHash()); break;
    }
    case 'logout': logout().then(() => toast('로그아웃했어요. 이 기기의 기록은 남아 있어요')); break;
    case 'sync-now': pull().then(() => toast(acct().sync === 'error' ? '동기화하지 못했어요. 잠시 뒤 다시 해 주세요' : '계정의 기록과 동기화했어요')); break;
    case 'logout-wipe': case 'acct-delete': {
      const label = t.dataset.act === 'logout-wipe' ? '로그아웃하고 이 기기 기록도 삭제' : '계정과 서버의 기록 삭제';
      if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = '한 번 더 누르면 삭제돼요. 되돌릴 수 없어요'; setTimeout(() => { if (t.isConnected) { t.dataset.sure = ''; t.textContent = label; } }, 4000); break; }
      if (t.dataset.act === 'logout-wipe') logout({ wipe: true }).then(() => toast('로그아웃하고 이 기기의 기록을 삭제했어요'));
      else deleteAccount().then((r) => toast(r.ok ? (r.kakao === 'manual' ? '계정을 삭제했어요. 카카오계정 › 연결된 서비스에서도 연결을 끊어 주세요' : '계정과 서버의 기록을 삭제했어요') : '삭제하지 못했어요. 다시 로그인한 뒤 해 주세요'));
      break;
    }
    case 'signup-cancel': cancelSignup().then(() => { location.hash = takeReturn() || '#dashboard'; }); break;
    case 'ps-open': { const box = t.closest('.ps-ch').querySelector('.ps-secs'); box.hidden = !box.hidden; t.setAttribute('aria-expanded', String(!box.hidden)); break; }
    case 'ps-all': case 'ps-none': { const f = t.closest('form'); $$('input[name="sel"]', f).forEach((i) => { i.checked = t.dataset.act === 'ps-all'; }); psSync(f); break; }
    case 'ps-clear':
      if (t.dataset.sure === '1') { store.setPref('planCfg', null); ui.examScope = null; ui.examMin = null; ui.planDay = null; toast('계획을 삭제했어요'); route({ force: true }); }
      else { t.dataset.sure = '1'; t.textContent = '한 번 더 누르면 삭제돼요'; setTimeout(() => { if (t.isConnected) { t.dataset.sure = ''; t.textContent = '계획 삭제'; } }, 3500); }
      break;
    case 'drill': openQuiz(t.dataset.kind, t.dataset.keys ? t.dataset.keys.split(',').filter(Boolean) : null); break;
    case 'quiz-close': closeQuiz(); break;
    case 'quiz-bg': if (e.target === t) closeQuiz(); break;
    case 'quiz-again': { const ks = t.dataset.keys.split(','); const kind = quiz.kind; quiz = null; openQuiz(kind, ks); break; }
    case 'ten': { const ids = tenMinIds(todayStr()); openDeck(ids); if (ids.length) startTimer(10, '10분 복습'); break; }
    case 'print': window.print(); break;
    case 'peek': t.classList.toggle('open'); break;
    case 'reset': if (t.dataset.sure === '1') { store.reset(); toast('기록을 삭제했어요'); rerender(); } else { t.dataset.sure = '1'; t.textContent = '한 번 더 누르면 삭제돼요'; setTimeout(() => { t.dataset.sure = ''; t.textContent = '기록 모두 삭제'; }, 3500); } break;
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
  } else if (t.dataset.act === 'plan-done') {
    store.setPlanDone(t.dataset.k, t.checked); rerender();
  } else if (t.dataset.act === 'ps-ch') {
    const f = t.closest('form'); $$('.ps-secs input', t.closest('.ps-ch')).forEach((i) => { i.checked = t.checked; }); psSync(f);
  } else if (t.closest?.('.ps-form') && (t.name === 'sel' || t.name === 'start' || t.name === 'end')) {
    psSync(t.closest('.ps-form'));
  } else if (t.dataset.act === 'es-set') {
    const box = t.closest('.es-set');
    store.setEsSet(t.dataset.id, $$('input', box).map((c, i) => (c.checked ? i : -1)).filter((i) => i >= 0));
  } else if (t.dataset.act === 'x-set' && ui.exam) {
    const box = t.closest('.es-set');
    ui.exam.sets = ui.exam.sets || {};
    ui.exam.sets[t.dataset.id] = $$('input', box).map((c, i) => (c.checked ? i : -1)).filter((i) => i >= 0);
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
  if (t.dataset.draft || t.dataset.xdraft) { clearTimeout(t._ab); t._ab = setTimeout(() => abbrRender(t), 250); }
  if (t.dataset.memo) { clearTimeout(draftT); draftT = setTimeout(() => store.setMemo(t.dataset.memo, t.value.trim() ? t.value : ''), 300); }
});

document.addEventListener('submit', (e) => {
  if (e.target.matches('form.search')) e.preventDefault();
  if (e.target.matches('.q-form')) { e.preventDefault(); quizSubmit(); }
  if (e.target.matches('.ps-form')) { e.preventDefault(); planSubmit(e.target); }
  if (e.target.matches('.su-form')) { e.preventDefault(); signupSubmit(e.target); }
  if (e.target.matches('.name-form')) { e.preventDefault(); setName(e.target.elements.name.value.trim()).then((ok) => toast(ok ? '이름을 바꿨어요' : '바꾸지 못했어요')); }
});

/* ───────── 로그인 · 가입 ───────── */
async function signupSubmit(form) {
  const msg = $('.ps-msg', form);
  const f = form.elements;
  if (!f.agree.checked || !f.age14.checked) { msg.textContent = '두 칸에 모두 체크해 주세요.'; msg.classList.add('bad'); return; }
  const btn = $('button[type=submit]', form); btn.disabled = true;
  const r = await signup({ agree: true, age14: true, name: f.name.value.trim() });
  btn.disabled = false;
  if (!r.ok) { msg.textContent = r.err === 'expired' ? '시간이 지났어요. 다시 로그인해 주세요.' : '가입하지 못했어요. 다시 로그인해 주세요.'; msg.classList.add('bad'); return; }
  toast('가입했어요. 이 브라우저의 기록을 계정에 올렸어요');
  location.hash = takeReturn() || '#dashboard';
}
/* 계정 상태가 바뀌면: 머리의 단추, 대시보드 · 가입 화면 */
let acctSig = '';
/* 머리의 로그인 단추 그림: 사람(머리 + 어깨) */
const PERSON = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.2" r="3.7"/><path d="M4.8 20c1.1-3.9 3.9-6 7.2-6s6.1 2.1 7.2 6"/></svg>';
function paintAcct(a) {
  const b = $('#acct-btn');
  /* GitHub Pages 사본(a.away): 버튼은 보이되, 누르면 주 주소로 안내 */
  b.hidden = !a.avail && !a.away;
  if (!a.avail && a.away) {
    $('.t', b).textContent = '로그인';
    $('.me-av', b).innerHTML = PERSON;
    b.classList.remove('in');
    b.dataset.act = 'login-open';
    b.title = '로그인은 주 주소에서 돼요';
    b.setAttribute('aria-label', '로그인 (주 주소로 안내)');
  }
  if (a.avail) {
    $('.t', b).textContent = a.user ? (a.user.name || '내 공부') : '로그인';
    const av = $('.me-av', b);
    if (a.user) av.textContent = (a.user.name || '나').slice(0, 1);
    else av.innerHTML = PERSON;
    b.classList.toggle('in', !!a.user);
    if (a.user) delete b.dataset.act; else b.dataset.act = 'login-open';
    b.title = a.user ? '대시보드' : '로그인하면 기록이 다른 기기에서도 이어져요';
    b.setAttribute('aria-label', a.user ? `${a.user.name || '내 공부'} · 대시보드` : '로그인');
  }
  const sig = JSON.stringify([a.avail, a.user && [a.user.id, a.user.name, a.user.providers], a.signup && a.signup.provider]);
  if (sig !== acctSig) { acctSig = sig; if (['dashboard', 'signup'].includes(curPath)) rerender(); }
  else { const st = $('.sync-st'); if (st) { st.textContent = a.sync === 'saving' ? '저장 중…' : a.sync === 'saved' ? `저장됨 · ${new Date(a.at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}` : a.sync === 'error' ? '저장 못 함 · 잠시 뒤 다시' : ''; st.classList.toggle('bad', a.sync === 'error'); } }
}
onAcct(paintAcct);

/* 로그인 창: 머리의 로그인 버튼이 연다. 대시보드로 가지 않고 보던 화면 위에 뜬다 */
let loginFrom = null;
const loginOpen = () => !!$('#modal-root .login-box');
function openLogin(from) {
  const a = acct();
  if (!a.avail && a.away) { openAway(from); return; }
  if (!a.avail || a.user) { location.hash = '#dashboard'; return; }
  loginFrom = from || null;
  $('#modal-root').innerHTML = `<div class="modal" data-act="login-bg"><div class="flash login-box" role="dialog" aria-modal="true" aria-labelledby="login-h">
    <div class="flash-top"><span class="eyebrow">Log in</span><button class="x-btn" type="button" data-act="login-close">닫기</button></div>
    <h3 id="login-h">로그인</h3>
    <p class="dp-note">로그인하면 이 브라우저의 기록과 계정의 기록을 합쳐서, 다른 기기에서도 이어서 공부할 수 있어요.</p>
    ${loginButtons(a.providers)}
    <p class="login-fine">이메일이나 이름은 받지 않고, 로그인 제공자의 회원 번호만 알아보는 데 써요. <a href="privacy.html">개인정보 처리방침</a></p>
  </div></div>`;
  document.body.classList.add('lock');
  $('#modal-root .btn-login, #modal-root .x-btn')?.focus({ preventScroll: true });
}
/* GitHub Pages 사본에서 누른 로그인: 주 주소에서 같은 화면을 열게 안내 */
function openAway(from) {
  loginFrom = from || null;
  const host = MAIN_SITE.replace(/^https:\/\//, '');
  $('#modal-root').innerHTML = `<div class="modal" data-act="login-bg"><div class="flash login-box" role="dialog" aria-modal="true" aria-labelledby="login-h">
    <div class="flash-top"><span class="eyebrow">Log in</span><button class="x-btn" type="button" data-act="login-close">닫기</button></div>
    <h3 id="login-h">로그인은 주 주소에서 돼요</h3>
    <p class="dp-note">지금 보는 곳은 GitHub Pages 사본이라 로그인 서버가 없어요. 주 주소(${esc(host)})에서 같은 화면을 열고 로그인해 주세요.</p>
    <div class="login-btns"><a class="btn-login login-main" href="${esc(mainHref())}">주 주소에서 열기</a></div>
    <p class="login-fine">공부 기록은 주소마다 따로 남아요. 여기서 쌓은 기록을 옮기려면 <button class="linkish" type="button" data-act="export">기록 파일로 저장</button>을 누른 뒤, 주 주소의 대시보드 맨 아래 ‘기록 불러오기’로 그 파일을 열어 주세요.</p>
  </div></div>`;
  document.body.classList.add('lock');
  $('#modal-root .btn-login')?.focus({ preventScroll: true });
}
function closeLogin() {
  const m = $('#modal-root .modal');
  document.body.classList.remove('lock');
  const done = () => { $('#modal-root').innerHTML = ''; loginFrom?.focus?.({ preventScroll: true }); loginFrom = null; };
  if (m && !REDUCED) { m.classList.add('closing'); setTimeout(done, 170); } else done();
}
/* 로그인 창에서 뒤로 돌아오면(페이지가 캐시에서 되살아남) '가는 중' 표시를 되돌린다 */
window.addEventListener('pageshow', (e) => {
  if (e.persisted) $$('.btn-login[aria-busy="true"]').forEach((b) => { b.removeAttribute('aria-busy'); if (b.dataset.label) b.textContent = b.dataset.label; });
});
{
  const q = new URLSearchParams(location.search);
  const lg = q.get('login');
  if (lg) {
    q.delete('login');
    const back = takeReturn();
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + (back || location.hash));
    setTimeout(() => toast(lg === 'cancel' ? '로그인을 그만뒀어요' : lg === 'ok' ? '로그인했어요' : '로그인하지 못했어요. 다시 해 주세요'), 600);
  }
}
initAccount();

/* ───────── 내 계획: 기간과 범위 고르기 ───────── */
const isYmd = (v) => /^\d{4}-\d\d-\d\d$/.test(v || '');
function psSync(form) {
  $$('.ps-ch', form).forEach((box) => {
    const ins = $$('.ps-secs input', box);
    const k = ins.filter((i) => i.checked).length;
    const ch = $('input[data-act="ps-ch"]', box);
    ch.checked = k === ins.length; ch.indeterminate = k > 0 && k < ins.length;
    $('.ps-k', box).textContent = `${k}/${ins.length}`;
  });
  const n = $$('input[name="sel"]:checked', form).length;
  const s = form.elements.start.value, e = form.elements.end.value;
  const days = isYmd(s) && isYmd(e) ? daysBetween(s, e) + 1 : 0;
  $('.ps-count', form).textContent = `절 ${n}개 · ${days > 0 ? `${days}일` : '날짜를 확인해 주세요'}`;
}
function planSubmit(form) {
  const f = new FormData(form);
  const msg = $('.ps-msg', form);
  const say = (t) => { msg.textContent = t; msg.classList.remove('shake'); void msg.offsetWidth; msg.classList.add('bad', 'shake'); };
  const start = String(f.get('start') || ''), end = String(f.get('end') || '');
  const sel = f.getAll('sel').map(String);
  if (!isYmd(start) || !isYmd(end)) return say('시작하는 날과 시험 날을 골라 주세요.');
  if (end < start) return say('시험 날이 시작하는 날보다 앞이에요.');
  const n = daysBetween(start, end) + 1;
  if (n > 180) return say(`기간이 ${n}일이에요. 180일 안으로 골라 주세요.`);
  if (end < todayStr()) return say(`시험 날(${dayLabel(end)})이 이미 지났어요.`);
  if (!sel.length) return say('범위에서 절을 하나 이상 골라 주세요.');
  const min = Math.max(0, Math.min(300, Math.round(Number(f.get('min')) || 0)));
  const had = hasPlan();
  store.setPref('planCfg', { name: String(f.get('name') || '').trim().slice(0, 30), start, end, at: String(f.get('at') || ''), min, sel, mocks: f.get('mocks') === 'on', taught: taughtKeys() });
  ui.examScope = null; ui.examMin = null; ui.planDay = null;
  const p = plan();
  toast(`${had ? '계획을 다시 나눴어요' : '계획을 만들었어요'} · ${p.days.length}일 · 조각 ${p.days.reduce((a, d) => a + d.blocks.length, 0)}개`);
  if (location.hash === '#prep') route({ force: true }); else location.hash = '#prep';
}

document.addEventListener('keydown', (e) => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
  if (fz) {
    const { fg } = fz;
    if (e.key === 'Escape') { e.preventDefault(); figUnzoom(); return; }
    if (e.key === 'Tab') {
      const f = $$('.fz-bar button:not([disabled])', fg);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1]?.focus(); } else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0]?.focus(); }
      return;
    }
    if (fg.classList.contains('stepping') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); sfApply(fg, +fg.dataset.cur + (e.key === 'ArrowRight' ? 1 : -1)); }
    return;
  }
  if (loginOpen()) {
    if (e.key === 'Escape') { closeLogin(); return; }
    if (e.key === 'Tab') {
      const f = $$('#modal-root .login-box button, #modal-root .login-box a[href]');
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
    }
    return;
  }
  if (quiz && $('#modal-root').firstChild) {
    if (e.key === 'Escape') { closeQuiz(); return; }
    return;
  }
  if (deck && $('#modal-root').firstChild) {
    if (e.key === 'Escape') { closeDeck(); return; }
    if (typing) return;
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); deckStep(deck.shown ? 'skip' : 'show'); }
    else if (deck.shown && e.key === '1') deckStep('again');
    else if (deck.shown && e.key === '2') deckStep('half');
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
  /* 단계별 그림: 그림 안의 단추에 초점이 있으면 ← → 로 넘기기 */
  const sf = document.activeElement?.closest?.('.fg.stepping');
  if (sf && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); sfApply(sf, +sf.dataset.cur + (e.key === 'ArrowRight' ? 1 : -1)); return; }
  const hr = curPath === 'home' ? $('.hero')?.getBoundingClientRect() : null;
  if (hr && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && hr.bottom > 60 && hr.top < innerHeight - 60) {
    setSlide(ui.slide + (e.key === 'ArrowRight' ? 1 : -1));
  }
});

route();

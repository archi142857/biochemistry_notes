/* 페이지 */
import { esc, fmt, stars, pct, shuffle, dateStr } from './util.js';
import { store } from './store.js';
import { ICON } from './doodles.js';
import { noteCard, clozeItem, tableBlock, figBlock, essayItem, chipRow } from './comp.js';
import {
  CHAPTERS, CH, CARDS, CARD, ESSAYS, ESSAY, FIGMETA, TABLES, NUMBERS, RULES, FIXES, WEAK, NEXT,
  byCh, figsOf, essaysOf, tablesOf,
} from './data.js';

export const VERSION = '1.0';
export const REPO = 'https://github.com/archi142857/biochemistry';

/* 화면 상태 (새로고침하면 처음으로) */
export const ui = {
  cardsCh: 'all', cardsTodo: false, cardsTop: false,
  clozeCh: 'all', clozeFilter: 'all',
  figsCh: 'all', essaysCh: 'all', essaysSt: 'all', numCh: 'all',
  exam: null,
};

const TOOLS = [
  ['cards', 'Cards', '암기 카드', '답을 가린 채로 꺼내 보고 다시 · 외움으로 나눠요.', 'cards'],
  ['cloze', 'Blanks', '빈칸 채우기', '핵심어 자리가 빈칸이 돼요. 바로 채점, 틀리면 오답노트로.', 'blank'],
  ['figs', 'Figures', '그림 백지 재현', '그림 21장의 이름표를 번호로 가리고 채워요.', 'figure'],
  ['essays', 'Essays', '서술 답안 틀', '예상 서술 23문항. 채점 포인트를 쓰는 순서대로.', 'essay'],
  ['numbers', 'Numbers', '숫자 한 장', 'ΔG°′ · E°′ · ATP 수지. 가리고 맞히기.', 'numbers'],
  ['exam', 'Mock exam', '모의고사', '서술 6문항 · 75분. 채점 포인트로 스스로 채점.', 'exam'],
  ['review', 'Review', '오답노트', '다시 표시한 카드와 틀린 빈칸 · 그림 칸이 모여요.', 'review'],
  ['rules', 'Rules', '답안 규칙', '반점이 되는 함정과 자료의 오타를 정리했어요.', 'rules'],
];

const TERMS = ['Glycolysis', 'Gluconeogenesis', 'Cori cycle', 'Pyruvate dehydrogenase', 'Citric acid cycle', 'Glyoxylate cycle', 'Q cycle',
  'Cytochrome c oxidase', 'Chemiosmotic hypothesis', 'ATP synthase', 'Binding change', 'Respiratory control', 'Chloroplast', 'Photosystem II', 'Mn center'];

const mq = (words, cls = '') => {
  const one = words.map((w) => `<span>${esc(w)}</span>`).join('');
  return `<div class="mq ${cls}" aria-hidden="true"><div class="mq-in">${one}${one}</div></div>`;
};

function chStats(n) {
  const cs = byCh(n);
  const done = cs.filter((c) => store.card(c.id) === 'done').length;
  const again = cs.filter((c) => store.card(c.id) === 'again').length;
  const cz = cs.filter((c) => c.cloze).length + tablesOf(n).length;
  return { total: cs.length, done, again, cz, figs: figsOf(n).length, essays: essaysOf(n).length, top: cs.filter((c) => c.st === 3).length };
}

export function footer() {
  return `<footer class="ft" data-dark>
    <div class="wrap">
      <p class="ft-big">BIO!</p>
      <div class="ft-cols">
        <div><h4>단원</h4><ul>${CHAPTERS.map((c) => `<li><a href="#${c.id}">${c.n} ${esc(c.ko)}</a></li>`).join('')}</ul></div>
        <div><h4>연습</h4><ul>${TOOLS.map(([r, , ko]) => `<li><a href="#${r}">${ko}</a></li>`).join('')}</ul></div>
        <div><h4>기록</h4><ul>
          <li><button class="linkish" type="button" data-act="theme">밝게 · 어둡게</button></li>
          <li><button class="linkish" type="button" data-act="export">기록 파일로 저장</button></li>
          <li><label class="linkish" style="cursor:pointer">기록 불러오기<input type="file" accept="application/json" data-act="import" hidden></label></li>
          <li><button class="linkish" type="button" data-act="reset">기록 모두 지우기</button></li>
        </ul></div>
        <div><h4>정보</h4><ul>
          <li><a href="${REPO}" target="_blank" rel="noopener">GitHub ↗</a></li>
          <li><a href="${REPO}/blob/main/CHANGELOG.md" target="_blank" rel="noopener">업데이트 기록 ↗</a></li>
          <li><a href="#rules">답안 규칙 · 자료 오타</a></li>
        </ul></div>
      </div>
      <p class="ft-note"><span>설명과 그림은 강의 슬라이드와 교재(Stryer Biochemistry 9판)의 흐름을 따라 새로 쓰고 그렸습니다. 슬라이드 이미지는 옮기지 않았습니다.</span><span>기록은 이 브라우저에만 저장됩니다 · v${VERSION}</span></p>
    </div>
  </footer>`;
}

/* ───────── 처음 화면 ───────── */
export function home() {
  const all = CARDS.length;
  const done = CARDS.filter((c) => store.card(c.id) === 'done').length;
  const again = CARDS.filter((c) => store.card(c.id) === 'again').length;
  const czWrong = CARDS.filter((c) => store.cloze(c.id)?.last === 0).length + TABLES.filter((t) => store.cloze(t.id)?.last === 0).length;
  const czTotal = CARDS.filter((c) => c.cloze).length + TABLES.length;
  const hd = ['d1', 'd2', 'd3', 'd4'];
  const doods = [ICON.atp, ICON.mito, ICON.star, ICON.leaf];
  return `
  <section class="hero" id="top">
    <div class="hero-doodles" aria-hidden="true">${doods.map((d, i) => d.replace('class="dood dd"', `class="dood dd ${hd[i]}"`)).join('')}</div>
    <div class="wrap">
      <h1 class="kin" data-kin aria-label="Metabolism by hand"><span class="line">Metabolism</span><span class="line">by hand<span class="ast">*</span></span></h1>
      <p class="hero-sub"><b>* 손으로 쓰고 그리며 외우는 생화학 노트.</b><br>생화학2 중간고사 범위 Ch15–19를 개념 정리 · 암기 카드 · 빈칸 · 그림 백지 재현 · 서술 답안 틀로 묶었어요.</p>
    </div>
    <div class="hero-foot"><a class="scroll-cue paren" href="#home:how">스크롤</a></div>
  </section>
  ${mq(TERMS)}
  <section class="sec dark" data-dark id="how">
    <div class="wrap">
      <h2 class="h-giant sec-title">이렇게 써요</h2>
      <p class="reveal" data-reveal>개념은 짧게 읽고, 답은 ==가린 채로== 꺼내 보고, 그림은 ==백지에== 다시 그립니다.</p>
      <p class="reveal" data-reveal>틀린 카드와 빈칸은 오답노트에 모이고, 서술은 ==채점 포인트를== 하나씩 체크하며 씁니다.</p>
      <p class="reveal" data-reveal>약어 대신 full name, 그림만 말고 단계별 설명. 수업에서 강조한 답안 규칙을 곳곳에 붙여 뒀어요.</p>
      <div class="stats">
        <div class="stat"><b>${all}</b><span>암기 카드 · 외움 ${done}</span></div>
        <div class="stat"><b>${czTotal}</b><span>빈칸 문항 · 표 포함</span></div>
        <div class="stat"><b>${FIGMETA.length}</b><span>직접 그린 그림</span></div>
        <div class="stat"><b>${ESSAYS.length}</b><span>예상 서술 문항</span></div>
      </div>
    </div>
  </section>
  <section class="sec" id="chapters">
    <div class="wrap">
      <p class="eyebrow paren">중간고사 범위</p>
      <h2 class="h-giant">Chapters</h2>
      <div class="chs">${CHAPTERS.map((c) => chapterCard(c)).join('')}</div>
      <p class="eyebrow" style="margin-top:56px">다음 범위 (기말) · 준비 중</p>
      <div class="soon-grid">${NEXT.map((x) => `<div class="chc soon"><div class="chc-top"><span class="chc-n">${x.n}</span><span class="soon-tag">soon</span></div><div><h3>${esc(x.en)}</h3><p class="ko" style="font-size:14px">${esc(x.ko)}</p></div></div>`).join('')}</div>
    </div>
  </section>
  ${mq(TOOLS.map((t) => t[2]), 'limeband')}
  <section class="sec" id="tools">
    <div class="wrap">
      <p class="eyebrow paren">연습 도구</p>
      <h2 class="h-giant">Practice</h2>
      <div class="tools">${TOOLS.map(([r, en, ko, desc, ic], i) => `<a class="tl" href="#${r}"><span class="tl-ico">${ICON[ic]}</span><h3>${esc(en)}</h3><div><p><b style="color:inherit">${esc(ko)}</b> · ${esc(desc)}</p><span class="n">${String(i + 1).padStart(2, '0')}</span></div></a>`).join('')}</div>
    </div>
  </section>
  <section class="cta">
    <a href="#review"><h3>틀린 것만<br>다시 볼래?</h3><p>다시 표시한 카드 ${again}장 · 지난번 틀린 빈칸 ${czWrong}개가 모여 있어요.</p><span class="pill">오답노트 열기</span></a>
    <a href="#exam"><h3>75분,<br>실전처럼</h3><p>서술 6문항을 뽑아 시간을 재고, 채점 포인트로 스스로 채점해요.</p><span class="pill ink">모의고사 시작</span></a>
  </section>
  ${footer()}`;
}

function chapterCard(c) {
  const s = chStats(c.n);
  return `<a class="chc" href="#${c.id}">
    <div class="chc-top"><span class="chc-n">${c.n}</span><span class="chc-ico">${ICON[c.icon]}</span></div>
    <div><h3>${esc(c.en)}</h3><p class="ko">${esc(c.ko)}</p><p class="tag">${esc(c.tagline)}</p></div>
    <div><div class="chc-meta"><span>카드 ${s.total}</span><span>빈칸 ${s.cz}</span><span>그림 ${s.figs}</span><span>서술 ${s.essays}</span></div>
      <div class="bar" style="margin-top:10px" aria-label="외운 카드 비율"><i style="width:${pct(s.done, s.total)}%"></i></div>
      <div class="chc-meta" style="margin-top:6px"><span>외움 ${s.done}/${s.total}</span>${s.again ? `<span style="color:var(--red)">다시 ${s.again}</span>` : ''}</div></div>
  </a>`;
}

/* ───────── 단원 ───────── */
const TABS = [['', '개념 정리'], ['cloze', '빈칸'], ['cards', '카드'], ['figs', '그림'], ['essays', '서술']];

export function chapter(n, tab = '') {
  const c = CH.get(n);
  const s = chStats(n);
  const counts = { '': c.sections.length, cloze: s.cz, cards: s.total, figs: s.figs, essays: s.essays };
  const idx = CHAPTERS.indexOf(c);
  const prev = CHAPTERS[idx - 1], next = CHAPTERS[idx + 1];
  const body = tab === 'cloze' ? chCloze(c) : tab === 'cards' ? chCards(c) : tab === 'figs' ? chFigs(c) : tab === 'essays' ? chEssays(c) : chConcept(c);
  return `
  <section class="phd" data-dark>
    <div class="wrap">
      <p class="crumb"><a href="#home">BIO!</a> / <a href="#home:chapters">Chapters</a> / ${esc(c.slides)}</p>
      <div class="phd-grid"><p class="phd-n">${c.n}</p><div><h1>${esc(c.en)}</h1><p class="ko">${esc(c.ko)}</p></div></div>
      <p class="lede">${esc(c.tagline)}</p>
      <div class="phd-meta">
        <span class="chip">카드 <b>${s.total}</b></span><span class="chip">★★★ <b>${s.top}</b></span><span class="chip">외움 <b>${s.done}</b></span>${s.again ? `<a class="chip" href="#review" style="color:var(--red)">다시 <b>${s.again}</b></a>` : ''}
      </div>
      <nav class="tabs" role="tablist" aria-label="보기">${TABS.map(([t, label]) => `<a class="tab" role="tab" href="#${c.id}${t ? '-' + t : ''}" aria-selected="${t === tab}">${label}<small>${counts[t]}</small></a>`).join('')}</nav>
    </div>
  </section>
  <div class="page"><div class="wrap">${body}</div></div>
  <nav class="pn" aria-label="앞뒤 단원">
    ${prev ? `<a href="#${prev.id}"><small>← 앞 단원 · ${prev.n}</small><b>${esc(prev.en)}</b></a>` : `<a href="#home:chapters"><small>← 처음으로</small><b>Chapters</b></a>`}
    ${next ? `<a href="#${next.id}"><small>다음 단원 · ${next.n} →</small><b>${esc(next.en)}</b></a>` : `<a href="#exam"><small>마지막 단원 →</small><b>Mock exam</b></a>`}
  </nav>
  ${footer()}`;
}

function chConcept(c) {
  const hide = store.pref('hide', false);
  const toc = `<nav class="toc" aria-label="절 목차"><h4 class="paren">목차</h4>${c.sections.map((s) => `<a href="#${c.id}:${s.anchor}" data-toc="${s.anchor}"><span>${esc(s.k)}</span>${esc(s.title)}</a>`).join('')}</nav>`;
  const secs = c.sections.map((s) => {
    const tops = s.cards.filter((x) => x.st === 3);
    return `<section class="ns${s.later ? ' later' : ''}" id="${s.anchor}">
      <div class="ns-h"><span class="ns-k">${esc(s.k)}</span><h2>${esc(s.title)}</h2><span class="en">${esc(s.en)}<span class="src">· ${esc(c.slides.split(' (')[0])} ${esc(s.src)}</span></span></div>
      ${s.later ? '<div class="box note"><h4>기말 범위 예고</h4>중간고사에서는 개요만 다룬 부분입니다.</div>' : ''}
      <p class="ns-lead">${esc(s.lead)}</p>
      ${tops.length ? `<div class="must"><h4>이것만은 꼭 · ★★★</h4><ul>${tops.map((x) => `<li><a href="#${c.id}:${x.id}">${esc(x.q)}</a></li>`).join('')}</ul></div>` : ''}
      ${(s.pts || []).length ? `<div class="box pt"><h4>수업 포인트</h4><ul>${s.pts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}
      ${(s.traps || []).length ? `<div class="box trap"><h4>함정</h4><ul>${s.traps.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}
      ${s.table ? tableBlock(s.table, 'note') : ''}
      ${(s.figs || []).map((f) => figBlock(f, { meta: FIGMETA.find((m) => m.id === f) })).join('')}
      <div class="ns-grid">${s.cards.map((x) => noteCard(x)).join('')}</div>
    </section>`;
  }).join('');
  return `<div class="cols">${toc}<div class="${hide ? 'hide-ans' : ''}" id="notes">
    <div class="tbar"><button class="tg-btn" type="button" data-act="hide" aria-pressed="${hide}">답 가리기</button><button class="tg-btn" type="button" data-act="only3" aria-pressed="false">★★★만</button><span class="grow"></span><a class="act ghost sm" href="#${c.id}-cloze" style="text-decoration:none">빈칸으로 →</a><button class="act sm" type="button" data-act="draw" data-scope="${c.n}">카드 뽑기</button></div>
    ${c.scopeNote ? `<div class="box note"><h4>범위</h4>${esc(c.scopeNote)}</div>` : ''}
    ${secs}
  </div></div>`;
}

function clozeList(cards, tables, filter) {
  const pass = (id) => {
    const r = store.cloze(id);
    if (filter === 'wrong') return r && r.last === 0;
    if (filter === 'new') return !r;
    return true;
  };
  const ts = tables.filter((t) => pass(t.id));
  const cs = cards.filter((c) => c.cloze && pass(c.id));
  if (!ts.length && !cs.length) return `<div class="empty">${filter === 'wrong' ? '지난번에 틀린 빈칸이 없어요.' : filter === 'new' ? '안 푼 빈칸이 없어요. 전부 한 번씩 풀었어요.' : '빈칸이 없어요.'}</div>`;
  return `${ts.map((t) => tableBlock(t, 'cloze')).join('')}<div class="list two">${cs.map((c) => clozeItem(c)).join('')}</div>`;
}

function clozeScore(cards, tables) {
  const ids = [...cards.filter((c) => c.cloze).map((c) => c.id), ...tables.map((t) => t.id)];
  const tried = ids.filter((id) => store.cloze(id));
  const ok = tried.filter((id) => store.cloze(id).last === 1).length;
  return `<div class="scoreline"><b>${ok}/${ids.length}</b><span>지난번 채점에서 맞힌 문항 · 푼 문항 ${tried.length}</span><span class="grow" style="flex:1"></span><button class="act ghost sm" type="button" data-act="cz-check-all">보이는 문항 모두 채점</button></div>`;
}

function chCloze(c) {
  const f = ui.clozeFilter;
  return `${clozeScore(byCh(c.n), tablesOf(c.n))}
    ${chipRow([['all', '전체'], ['new', '안 푼 것'], ['wrong', '틀린 것']], f, 'cz-filter', '보기')}
    <p class="muted" style="font-size:14px;margin:0 0 16px">빈칸에 답을 쓰고 <b>Enter</b> 또는 채점을 누르세요. 띄어쓰기 · 하이픈 · 아래첨자는 무시하고 비교합니다. 맞게 썼는데 틀렸다고 나오면 <b>맞게 썼어요</b>를 누르세요.</p>
    ${clozeList(byCh(c.n), tablesOf(c.n), f)}`;
}

function cardsHead(list) {
  const done = list.filter((c) => store.card(c.id) === 'done').length;
  const again = list.filter((c) => store.card(c.id) === 'again').length;
  return `<div class="prog"><div class="nums"><span>외움 <b>${done}</b></span><span style="color:var(--red)">다시 <b>${again}</b></span><span>남음 <b>${list.length - done}</b></span><span class="muted">전체 ${list.length}</span></div>
    <div class="bar"><i style="width:${pct(done, list.length)}%;background:var(--ok)"></i><i class="again" style="width:${pct(again, list.length)}%"></i></div></div>`;
}

function cardsBody(list) {
  let cs = list;
  if (ui.cardsTodo) cs = cs.filter((c) => store.card(c.id) !== 'done');
  if (ui.cardsTop) cs = cs.filter((c) => c.st === 3);
  return `<div class="filters"><button class="tg-btn" type="button" data-act="c-todo" aria-pressed="${ui.cardsTodo}">안 외운 것만</button><button class="tg-btn" type="button" data-act="c-top" aria-pressed="${ui.cardsTop}">★★★만</button><span class="grow" style="flex:1"></span><button class="act sm" type="button" data-act="draw" data-ids="${cs.map((c) => c.id).join(',')}">한 장씩 뽑기 (${cs.length})</button></div>
    ${cardsHead(list)}
    ${cs.length ? `<div class="list two hide-ans">${cs.map((c) => noteCard(c, { where: true })).join('')}</div>` : '<div class="empty">조건에 맞는 카드가 없어요.</div>'}`;
}

const chCards = (c) => cardsBody(byCh(c.n));
const chFigs = (c) => figsOf(c.n).map((f) => figBlock(f.id, { drill: true, meta: f })).join('') || '<div class="empty">이 단원에는 그림이 없어요.</div>';
const chEssays = (c) => `<p class="muted" style="font-size:14px">질문을 누르면 답안 칸과 채점 포인트가 열려요. 먼저 닫힌 상태에서 머릿속으로 써 보세요.</p>${essaysOf(c.n).map((e) => essayItem(e)).join('') || '<div class="empty">이 단원에는 서술 문항이 없어요.</div>'}`;

/* ───────── 전체 연습 페이지 ───────── */
function phdTool(icon, en, ko, lede) {
  return `<section class="phd flat" data-dark><div class="wrap">
    <p class="crumb"><a href="#home">BIO!</a> / <a href="#home:tools">Practice</a></p>
    <div class="phd-grid"><span class="phd-ico">${ICON[icon]}</span><div><h1>${esc(en)}</h1><p class="ko">${esc(ko)}</p></div></div>
    <p class="lede">${lede}</p></div></section>`;
}
const chChips = (cur, act) => chipRow([['all', '전체'], ...CHAPTERS.map((c) => [c.n, `Ch${c.n}`])], cur, act, '단원');

export function cardsPage() {
  const list = ui.cardsCh === 'all' ? CARDS : byCh(+ui.cardsCh);
  return `${phdTool('cards', 'Cards', '암기 카드', `전 범위 카드 ${CARDS.length}장. 답을 가린 채로 떠올린 뒤 덮개를 눌러 확인하고, <b>다시</b> · <b>외움</b>으로 나눠요. 뽑기에서는 Space로 답 보기, 1 다시 · 2 넘기기 · 3 외움.`)}
  <div class="page"><div class="wrap">${chChips(ui.cardsCh, 'c-ch')}${cardsBody(list)}</div></div>${footer()}`;
}

export function clozePage() {
  const cards = ui.clozeCh === 'all' ? CARDS : byCh(+ui.clozeCh);
  const tables = ui.clozeCh === 'all' ? TABLES : tablesOf(+ui.clozeCh);
  return `${phdTool('blank', 'Blanks', '빈칸 채우기', '카드의 핵심어가 빈칸이 됩니다. 표는 한 장을 통째로 채워요. 틀린 문항은 오답노트에 모여요.')}
  <div class="page"><div class="wrap">${chChips(ui.clozeCh, 'z-ch')}${chipRow([['all', '전체'], ['new', '안 푼 것'], ['wrong', '틀린 것']], ui.clozeFilter, 'cz-filter', '보기')}
  ${clozeScore(cards, tables)}${clozeList(cards, tables, ui.clozeFilter)}</div></div>${footer()}`;
}

export function figsPage() {
  const list = ui.figsCh === 'all' ? FIGMETA : FIGMETA.filter((f) => f.ch === +ui.figsCh);
  return `${phdTool('figure', 'Figures', '그림 백지 재현', `그림 ${FIGMETA.length}장. 백지에 먼저 그려 본 뒤 <b>빈칸</b> 모드에서 번호마다 이름을 채워 채점하세요. 슬라이드 그림을 보고 새로 그린 것이라, 세부 모양은 슬라이드와 다를 수 있어요.`)}
  <div class="page"><div class="wrap">${chChips(ui.figsCh, 'f-ch')}${list.map((f) => figBlock(f.id, { drill: true, meta: f })).join('')}</div></div>${footer()}`;
}

export function essaysPage() {
  let list = ESSAYS;
  if (ui.essaysCh !== 'all') list = list.filter((e) => e.ch === +ui.essaysCh);
  if (ui.essaysSt !== 'all') list = list.filter((e) => e.st === +ui.essaysSt);
  return `${phdTool('essay', 'Essays', '서술 답안 틀', '채점 포인트 순서대로 쓰면 만점 틀이 됩니다. 시간을 재고 써 본 뒤 쓴 포인트에 체크하세요.')}
  <div class="page"><div class="wrap">${chChips(ui.essaysCh, 'e-ch')}${chipRow([['all', '전체'], [3, '★★★'], [2, '★★'], [1, '★']], ui.essaysSt, 'e-st', '출제 신호')}
  <div style="margin-top:10px">${list.map((e) => essayItem(e)).join('') || '<div class="empty">조건에 맞는 문항이 없어요.</div>'}</div></div></div>${footer()}`;
}

export function numbersPage() {
  const list = ui.numCh === 'all' ? NUMBERS : NUMBERS.filter((x) => x[0] === +ui.numCh);
  const groups = CHAPTERS.map((c) => [c, list.filter((x) => x[0] === c.n)]).filter(([, l]) => l.length);
  return `${phdTool('numbers', 'Numbers', '숫자 한 장', '서술에서 숫자가 빠지면 감점입니다. 위에서 하나씩 맞혀 보고, 아래 표는 눌러서 확인하세요. 단위까지 함께 외우세요.')}
  <div class="page"><div class="wrap">${chChips(ui.numCh, 'n-ch')}
    <div class="nq" id="nq"></div>
    <div class="filters"><button class="tg-btn" type="button" data-act="n-hide" aria-pressed="true">값 가리기</button></div>
    ${groups.map(([c, l]) => `<div class="grp-h"><span class="n">${c.n}</span><h2>${esc(c.ko)}</h2></div>
      <table class="nt hide-v"><tbody>${l.map((x) => `<tr><td>${esc(x[1])}</td><td class="v"><span class="vv">${esc(x[2])} <small class="muted">${esc(x[3])}</small></span><button type="button" data-act="n-show">보기</button></td></tr>`).join('')}</tbody></table>`).join('')}
  </div></div>${footer()}`;
}

export function rulesPage() {
  return `${phdTool('rules', 'Rules', '답안 규칙 · 자료 오타', '수업에서 직접 말한 채점 기준과, 슬라이드 · 녹음에서 어긋나는 부분을 답안 기준으로 정리했어요.')}
  <div class="page"><div class="wrap" style="max-width:900px">
    <div class="grp-h"><h2>답안 규칙</h2></div>
    <ol class="rl">${RULES.map(([b, t]) => `<li><div><b>${esc(b)}</b><span>${esc(t)}</span></div></li>`).join('')}</ol>
    <div class="grp-h"><h2>자료 불일치 · 오타 → 답안은 이렇게</h2></div>
    <ol class="rl">${FIXES.map(([b, t]) => `<li><div><b>${esc(b)}</b><span>${esc(t)}</span></div></li>`).join('')}</ol>
  </div></div>${footer()}`;
}

export function reviewPage() {
  const again = CARDS.filter((c) => store.card(c.id) === 'again');
  const czWrongCards = CARDS.filter((c) => store.cloze(c.id)?.last === 0);
  const czWrongTables = TABLES.filter((t) => store.cloze(t.id)?.last === 0);
  const figMiss = FIGMETA.map((f) => [f, store.fig(f.id)]).filter(([, r]) => r && r.miss && r.miss.length);
  const essHalf = ESSAYS.filter((e) => { const n = store.essay(e.id).length; return n > 0 && n < e.pts.length; });
  return `${phdTool('review', 'Review', '오답노트', '다시 표시한 카드, 지난번 틀린 빈칸과 그림 칸, 덜 채운 서술이 자동으로 모입니다. 맞히면 목록에서 빠져요.')}
  <div class="page"><div class="wrap">
    <div class="grp-h"><span class="n">${again.length}</span><h2>다시 볼 카드</h2>${again.length ? `<button class="act sm" type="button" data-act="draw" data-ids="${again.map((c) => c.id).join(',')}" style="margin-left:auto">이것만 뽑기</button>` : ''}</div>
    ${again.length ? `<div class="list two hide-ans">${again.map((c) => noteCard(c, { where: true })).join('')}</div>` : '<div class="empty">다시 표시한 카드가 없어요. 카드에서 <b>다시</b>를 누르면 여기로 와요.</div>'}
    <div class="grp-h"><span class="n">${czWrongCards.length + czWrongTables.length}</span><h2>틀린 빈칸</h2></div>
    ${czWrongCards.length + czWrongTables.length ? `${czWrongTables.map((t) => tableBlock(t, 'cloze')).join('')}<div class="list two">${czWrongCards.map((c) => clozeItem(c)).join('')}</div>` : '<div class="empty">지난번에 틀린 빈칸이 없어요.</div>'}
    <div class="grp-h"><span class="n">${figMiss.length}</span><h2>그림에서 틀린 칸</h2></div>
    ${figMiss.length ? `<ol class="rl weak">${figMiss.map(([f, r]) => `<li><div><b><a href="#figs:${f.id}">${esc(f.title)}</a> · ${r.ok}/${r.n}</b><span>틀린 번호: ${r.miss.map((m) => `${m[0]} ${esc(m[1])}`).join(' · ')}</span></div></li>`).join('')}</ol>` : '<div class="empty">그림 빈칸을 채점하면 틀린 번호가 여기 남아요.</div>'}
    ${essHalf.length ? `<div class="grp-h"><span class="n">${essHalf.length}</span><h2>덜 채운 서술</h2></div>${essHalf.map((e) => essayItem(e)).join('')}` : ''}
    <div class="grp-h"><span class="n">${WEAK.length}</span><h2>중간고사 때 여러 번 틀린 것</h2></div>
    <ol class="rl weak">${WEAK.map((w) => `<li><div><span style="color:var(--ink)">${esc(w)}</span></div></li>`).join('')}</ol>
  </div></div>${footer()}`;
}

/* ───────── 모의고사 ───────── */
export function examPage() {
  const x = ui.exam;
  const hist = store.exams();
  if (!x) {
    return `${phdTool('exam', 'Mock exam', '모의고사', '서술형 문항을 뽑아 실제 시험처럼 시간을 재고 씁니다. 다 쓰면 채점 포인트를 보며 스스로 채점해요. 빈칸은 0점, 뭐라도 쓰면 부분 점수.')}
    <div class="page"><div class="wrap" style="max-width:900px">
      <div class="exam-q"><h3>범위</h3>${chipRow([['all', '전 범위'], ...CHAPTERS.map((c) => [c.n, `Ch${c.n}`])], ui.examScope || 'all', 'x-scope')}
        <h3>문항 수 · 시간</h3>${chipRow([[5, '5문항'], [6, '6문항']], ui.examN || 6, 'x-n')}${chipRow([[75, '75분'], [40, '40분'], [0, '시간 재지 않기']], ui.examMin ?? 75, 'x-min')}
        <p class="muted" style="margin:0;font-size:14px">★★★ 문항이 더 자주 뽑히고, 한 단원에서 2문항까지만 나와요.</p>
        <div class="btn-row"><button class="pill ink" type="button" data-act="x-start">시험 시작</button></div></div>
      ${hist.length ? `<div class="grp-h"><h2>지난 기록</h2></div><ul class="hist">${hist.map((h) => `<li>${dateStr(h.t)} · <b>${h.score}점</b> · ${h.ids.map((id) => 'Ch' + (ESSAY.get(id)?.ch ?? '?')).join(' ')}</li>`).join('')}</ul>` : ''}
    </div></div>${footer()}`;
  }
  const per = 100 / x.ids.length;
  const qs = x.ids.map((id, i) => {
    const e = ESSAY.get(id);
    const checks = x.checks[id] || [];
    const sc = x.graded ? Math.round((checks.length / e.pts.length) * per * 10) / 10 : null;
    return `<div class="exam-q" data-xq="${id}">
      <h3><span class="no">${i + 1}</span>${esc(e.q)} <span class="muted" style="font-size:13px;font-weight:500">(${Math.round(per)}점 · 권장 ${e.min}분)</span></h3>
      <textarea class="es-draft" data-xdraft="${id}" placeholder="답안을 쓰세요"${x.graded ? ' readonly' : ''}>${esc(x.answers[id] || '')}</textarea>
      ${x.graded ? `<ol class="es-pts">${e.pts.map((p, j) => `<li><label><input type="checkbox" data-act="x-pt" data-id="${id}" data-i="${j}"${checks.includes(j) ? ' checked' : ''}><span>${esc(p)}</span></label></li>`).join('')}</ol>
        ${e.trap ? `<div class="box trap"><h4>함정</h4>${esc(e.trap)}</div>` : ''}<div class="exam-score"><span>이 문항</span><b>${sc}</b><span>/ ${Math.round(per)}</span></div>` : ''}
    </div>`;
  }).join('');
  const total = x.graded ? Math.round(x.ids.reduce((a, id) => a + ((x.checks[id] || []).length / ESSAY.get(id).pts.length) * per, 0)) : null;
  return `<section class="phd flat" data-dark><div class="wrap">
      <p class="crumb"><a href="#home">BIO!</a> / <a href="#exam">Mock exam</a></p>
      <div class="phd-grid">${x.graded ? `<p class="bigscore">${total}</p>` : `<span class="phd-ico">${ICON.exam}</span>`}<div><h1>${x.graded ? 'Score' : 'Exam'}</h1><p class="ko">${x.graded ? '채점 포인트를 체크하면 점수가 바로 바뀌어요.' : `${x.ids.length}문항 · ${x.min ? x.min + '분' : '시간 제한 없음'}`}</p></div></div>
    </div></section>
    <div class="page"><div class="wrap" style="max-width:900px">${qs}
      <div class="btn-row">${x.graded ? `<button class="pill ink" type="button" data-act="x-save">기록 남기고 끝내기</button><button class="pill" type="button" data-act="x-quit">기록 없이 닫기</button>` : `<button class="pill ink" type="button" data-act="x-submit">제출하고 채점하기</button><button class="pill" type="button" data-act="x-quit">그만두기</button>`}</div>
    </div></div>${footer()}`;
}

export function pickExam(scope, n) {
  let pool = ESSAYS.filter((e) => scope === 'all' || e.ch === +scope);
  const weighted = [];
  pool.forEach((e) => { for (let i = 0; i < e.st * e.st; i++) weighted.push(e); });
  const picked = []; const perCh = {};
  for (const e of shuffle(weighted)) {
    if (picked.includes(e)) continue;
    if (scope === 'all' && (perCh[e.ch] || 0) >= 2) continue;
    picked.push(e); perCh[e.ch] = (perCh[e.ch] || 0) + 1;
    if (picked.length >= n) break;
  }
  if (picked.length < n) for (const e of shuffle(pool)) { if (!picked.includes(e)) picked.push(e); if (picked.length >= n) break; }
  return picked.sort((a, b) => a.ch - b.ch).map((e) => e.id);
}

export function notFound() {
  return `<section class="phd flat" data-dark><div class="wrap"><div class="phd-grid"><p class="phd-n">404</p><div><h1>Not here</h1><p class="ko">없는 주소예요.</p></div></div><p class="lede"><a href="#home">처음으로 →</a></p></div></section>${footer()}`;
}

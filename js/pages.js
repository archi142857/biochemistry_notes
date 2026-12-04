/* 페이지 */
import { esc, fmt, stars, pct, shuffle, dateStr } from './util.js';
import { store } from './store.js';
import { palette } from './scenes.js';
import { ICON } from './doodles.js';
import { chkCard, clozeItem, tableBlock, figBlock, essayItem, chipRow, setChecks, qLine, MARK } from './comp.js';
import { ROUTINE } from './data/plan.js';
import {
  todayStr, dayLabel, daysLeft, dLabel, planDay, clampDay, routineKey, blockDone, blockCards, goLinks, lagging, dayProgress,
  dailySet, numByKey, nameByKey, todayMisses, weakItems, coverage, essayOf, daysBetween,
} from './method.js';
import {
  CHAPTERS, CH, CARDS, ESSAYS, ESSAY, FIGMETA, TABLES, NUMBERS, RULES, FIXES, WEAK, NEXT, COURSES, courseOf,
  byCh, figsOf, essaysOf, tablesOf,
} from './data.js';
import {
  ALL_SECS, defaultSel, planCfg, hasPlan, plan, planMocks, planExam, scopeChs, scopeSecs, scopeLabel, figIn, essayIn,
  selCard, selTable, selFig, selEssay, selCh, chRanges, addDays,
} from './planner.js';

export const VERSION = '4.15.10';
export const REPO = 'https://github.com/archi142857/biochemistry_notes';
/* 만든 사람 (ultimate-rsp README와 같은 줄) */
export const DEV = { who: '서울대학교 동물생명공학전공 25학번 이영표', mail: 'sanger.lee138@gmail.com', gh: 'https://github.com/archi142857' };

/* 화면 상태 (새로고침하면 처음으로) */
export const ui = {
  slide: 0,
  cardsCh: 'all', cardsTodo: false, cardsTop: false,
  clozeCh: 'all', clozeFilter: 'all',
  figsCh: 'all', essaysCh: 'all', essaysSt: 'all', numCh: 'all',
  examScope: null, examN: 6, examMin: null,
  exam: null,
  planDay: null,
};
/* 모의고사 범위 · 시간: 고르지 않았으면 계획(있으면) 기준 */
export const curScope = () => ui.examScope || (hasPlan() ? 'plan' : 'all');
export const curMin = () => ui.examMin ?? (planExam()?.min || 75);

export const SHORT = { 15: '대사의 기본 개념', 16: '해당과정', 17: '시트르산 회로', 18: '산화적 인산화', 19: '광합성 명반응', 20: 'Calvin과 PPP', 24: '아미노산 생합성', 28: 'DNA 복제', 29: 'RNA 합성' };
export const PARTS = [
  { L: 'A', ko: '대사의 기본 설계', en: 'Design of metabolism', chs: [15], desc: '짝지은 반응과 ΔG, ATP와 활성 운반체, 대사를 조절하는 방법.' },
  { L: 'B', ko: '포도당에서 전자까지', en: 'From glucose to electrons', chs: [16, 17], desc: 'glycolysis와 gluconeogenesis, pyruvate dehydrogenase complex, citric acid cycle과 glyoxylate cycle.' },
  { L: 'C', ko: '막과 양성자, 그리고 ATP', en: 'Membranes, protons and ATP', chs: [18, 19], desc: '전자전달계와 화학삼투, ATP synthase, 엽록체 명반응 전체(PS II, Mn center, cytochrome bf, PS I, 광인산화).' },
  { L: 'D', ko: '탄소와 질소를 붙잡기', en: 'Fixing carbon and nitrogen', chs: [20, 24], desc: 'Calvin cycle로 CO₂를 당으로, C4 pathway와 pentose phosphate pathway, 질소 고정에서 아미노산의 탄소 뼈대와 조절까지.' },
  { L: 'E', ko: '정보를 복사하기', en: 'Copying the information', chs: [28, 29], desc: 'DNA가 double helix인 이유, 5′ → 3′ 합성, replication fork와 DNA polymerase 셋, excision repair(BER, NER), Holliday junction과 gene conversion. RNA polymerase가 promoter를 찾아 template strand를 읽는 transcription까지.' },
];
export const partOf = (n) => PARTS.find((p) => p.chs.includes(n));
const CAP = {
  15: '반응 좌표를 따라 본 자유 에너지. ATP 가수분해와 짝지은 반응(진한 선)은 ΔG가 더 크게 음수가 돼요.',
  16: 'glycolysis 열 단계. 진한 구간이 비가역 세 단계(hexokinase, PFK-1, pyruvate kinase)이고, gluconeogenesis(점선)는 그 세 곳을 다른 효소로 돌아서 올라가요.',
  17: 'acetyl CoA가 들어와 여덟 단계를 돌고, 3, 4단계에서 CO₂가 나가며 3, 4, 6, 8단계의 전자는 NADH와 FADH₂로 모여요.',
  18: 'Complex I, III, IV가 양성자를 막 사이 공간으로 퍼내고, 양성자는 ATP synthase를 지나 돌아오며 회전자를 돌려요.',
  19: '빛을 두 번(PS II, PS I) 받아 물에서 NADP⁺까지 전자를 올렸다 내리는 Z scheme.',
  20: 'CO₂가 ribulose 1,5-bisphosphate에 붙고(fixation) 환원된 뒤(reduction), C6와 C3를 섞어 C5를 되살리며(regeneration) 회로가 돌아요.',
  24: 'N₂를 NH₄⁺로 고정해 glutamate에 싣고, 당 대사 중간물질의 탄소 뼈대 여섯 갈래로 아미노기를 넘겨요.',
  28: 'helicase가 두 가닥을 열면 leading strand는 이어서, lagging strand는 Okazaki fragment로 조각조각 만들어져요.',
  29: 'RNA polymerase가 지나가는 자리에서만 DNA가 풀리고, 새 RNA는 template strand와 짝을 지은 뒤 떨어져 나와요.',
};
const EN_NUM = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
const enNum = (n) => EN_NUM[n] || String(n);
const courseLine = () => COURSES.map((x) => `${x.ko}(${chRanges(x.chs)})`).join(', ');
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const slidesShort = (c) => c.slides.replace(/\s*\(.*?\)/g, '');
/* 절의 슬라이드 위치: src가 덱 번호로 시작하면(예: '7 p.2') 그대로 */
const where = (c, s) => (/^\d/.test(s.src) ? `슬라이드 ${s.src}` : `${slidesShort(c)} ${s.src}`);
export const palStyle = (n) => { const p = palette(n); return `--hi:${p.hi};--hi-soft:${p.soft}`; };

const TOOLS = [
  ['prep', 'Exam prep', '시험 대비', '시험 날과 범위를 고르면 날마다 할 조각이 나와요. 매일 하는 것(숫자와 이름 5분, 10분 복습, 자기 전 리콜)도 한 화면에 있어요.', () => (hasPlan() ? dLabel(daysLeft()) : '계획'), 'today'],
  ['cards', 'Cards', '암기 카드', '답을 가린 채로 떠올리고 ✗ 다시, △ 헷갈림, ○ 외움으로 나눠요. 한 장씩 뽑아 넘길 수도 있어요.', () => `${CARDS.length}장`, 'cards'],
  ['cloze', 'Blanks', '빈칸 채우기', '카드의 핵심어와 표가 빈칸이 돼요. 틀리면 힌트를 보고 한 번 더 쓰고, 두 번째도 틀리면 정답이 빨간 펜으로 나와요.', () => `${CARDS.filter((c) => c.cloze).length + TABLES.length}문항`, 'blank'],
  ['figs', 'Figures', '그림 백지 재현', '이름표를 번호로 가린 그림에 이름을 채워요. 틀린 칸은 힌트를 보고 한 번 더 써요.', () => `${FIGMETA.length}장`, 'figure'],
  ['essays', 'Essays', '서술 답안 틀', '채점 포인트를 쓰는 순서대로 정리했어요. 시간을 재고 써 본 뒤 쓴 포인트에 체크해요.', () => `${ESSAYS.length}문항`, 'essay'],
  ['numbers', 'Numbers', '숫자 한 장', 'ΔG°′, E°′, ATP 수지처럼 서술에서 빠지면 감점인 숫자예요. 가리고 맞혀요.', () => `${NUMBERS.length}개`, 'numbers'],
  ['exam', 'Exam', '모의고사', '서술 문항을 뽑아 시간을 재고 쓴 뒤 채점 포인트로 스스로 채점해요.', () => `${planExam()?.min || 75}분`, 'exam'],
  ['review', 'Review', '오답노트', '다시나 헷갈림을 누른 카드, 틀린 빈칸과 그림 칸, 두 번 이상 막힌 것이 모여요. 범위 전체 점검도 여기 있어요.', () => '자동', 'review'],
  ['eve', 'Night before', '시험 직전 한 장', '틀린 곳 → 두 번 이상 막힌 것 → 숫자 → ★★★ 그림 → 서술 체크. 전날 밤에 만들어 인쇄해 둬요.', () => '자동', 'moon'],
  ['rules', 'Rules', '답안 규칙', '수업에서 말한 채점 기준과, 슬라이드와 녹음이 어긋나는 곳의 답안 표현.', () => `${RULES.length + FIXES.length}개`, 'rules'],
];

function chStats(n) {
  const cs = byCh(n);
  const done = cs.filter((c) => store.card(c.id) === 'done').length;
  const again = cs.filter((c) => store.card(c.id) === 'again').length;
  const cz = cs.filter((c) => c.cloze).length + tablesOf(n).length;
  return { total: cs.length, done, again, cz, figs: figsOf(n).length, essays: essaysOf(n).length, top: cs.filter((c) => c.st === 3).length };
}

/* 개인정보 처리방침이 바뀌기 전 7일 동안 사이트에 알린다(처리방침 9번). 시행일이 되면 자동으로 사라진다 */
export const POLICY_NEXT = { d: '2026-12-07', ko: '2026년 12월 7일' };
export const policySoon = () => todayStr() < POLICY_NEXT.d;
export const policyNote = () => (policySoon() ? `<p class="dp-note policy-soon">개인정보 처리방침이 ${POLICY_NEXT.ko}부터 바뀌어요. 표현만 다듬었고 처리하는 개인정보는 같아요. <a href="privacy.html">바뀌는 처리방침 보기</a></p>` : '');

export function footer() {
  const czN = CARDS.filter((c) => c.cloze).length + TABLES.length;
  return `<footer class="ft">
    <div class="wrap">
      <p class="ft-big" aria-hidden="true">BIO!</p>
      <div class="ft-cols">
        <div class="ft-about"><h4>Biochemistry Notes</h4><p>손으로 쓰고 그리며 외우는 생화학 개념 노트입니다. 지금은 ${courseLine()}를 담았습니다. 설명과 그림은 강의 슬라이드와 교재(Stryer <i>Biochemistry</i> 9판)의 흐름을 따라 새로 쓰고 그렸고, 슬라이드 이미지는 옮기지 않았습니다. 로그인하지 않으면 푼 기록과 계획은 이 브라우저에만 저장됩니다. <a href="privacy.html">개인정보 처리방침</a></p>${policySoon() ? `<p class="ft-note">개인정보 처리방침이 ${POLICY_NEXT.ko}부터 바뀝니다. 표현을 다듬은 것이고, 처리하는 개인정보는 같습니다. <a href="privacy.html">바뀌는 처리방침 보기</a></p>` : ''}
          <div class="ft-dev"><span class="eyebrow">만든 사람</span><p>${esc(DEV.who)}<br><a href="mailto:${DEV.mail}">${DEV.mail}</a> · <a href="${DEV.gh}" target="_blank" rel="noopener">GitHub ↗</a></p><p>틀린 내용이나 버그는 <a href="${REPO}/issues" target="_blank" rel="noopener">GitHub 이슈 ↗</a>에 남겨 주시기 바랍니다.</p></div></div>
        <div><h4>단원</h4><ul>${CHAPTERS.map((c) => `<li><a href="#${c.id}">${c.n} ${esc(c.ko)}</a></li>`).join('')}</ul></div>
        <div><h4>연습</h4><ul>${TOOLS.map(([r, , ko]) => `<li><a href="#${r}">${ko}</a></li>`).join('')}</ul></div>
        <div><h4>기록</h4><ul>
          <li><button class="linkish" type="button" data-act="export">기록 파일로 저장</button></li>
          <li><label class="linkish" style="cursor:pointer">기록 불러오기<input type="file" accept="application/json" data-act="import" hidden></label></li>
          <li><button class="linkish" type="button" data-act="reset">기록 모두 삭제</button></li>
          <li><a href="${REPO}" target="_blank" rel="noopener">GitHub ↗</a></li>
          <li><a href="${REPO}/blob/main/CHANGELOG.md" target="_blank" rel="noopener">업데이트 기록 ↗</a></li>
        </ul></div>
      </div>
      <div class="ft-bottom"><span>${CHAPTERS.length} units · ${CARDS.length} cards · ${czN} blanks · ${FIGMETA.length} figures · ${ESSAYS.length} essays</span><span>v${VERSION}</span></div>
    </div>
  </footer>`;
}

/* ───────── 처음 화면 ───────── */
export function heroSlide(i) {
  const c = CHAPTERS[i];
  const p = partOf(c.n);
  const s = chStats(c.n);
  return `<p class="hero-part"><b>Part ${p.L}</b>${esc(p.ko)}</p>
    <p class="hero-num" aria-hidden="true">${c.n}</p>
    <p class="hero-en">${esc(c.en)}</p>
    <h2>${esc(c.ko)}</h2>
    <p class="hero-tag">${esc(c.tagline)}</p>
    <div class="hero-links"><a class="pill ink" href="#${c.id}">개념 정리 보기 →</a><a class="pill sm" href="#${c.id}-cards">카드 ${s.total}</a><a class="pill sm" href="#${c.id}-cloze">빈칸 ${s.cz}</a></div>`;
}
export const heroCap = (n) => CAP[n];

export function home() {
  const all = CARDS.length;
  const done = CARDS.filter((c) => store.card(c.id) === 'done').length;
  const again = CARDS.filter((c) => store.card(c.id) === 'again').length;
  const czIds = [...CARDS.filter((c) => c.cloze).map((c) => c.id), ...TABLES.map((t) => t.id)];
  const czTried = czIds.filter((id) => store.cloze(id));
  const czOk = czTried.filter((id) => store.cloze(id).last === 1).length;
  const figTried = FIGMETA.filter((f) => store.fig(f.id)).length;
  const czWrong = czTried.length - czOk;
  const best = store.exams().reduce((m, h) => Math.max(m, h.score), -1);
  const i = ui.slide;
  const c0 = CHAPTERS[i];
  return `
  <section class="intro" id="top">
    <div class="intro-doodles" aria-hidden="true">${[ICON.atp, ICON.mito, ICON.star, ICON.leaf].map((d, k) => d.replace('class="dood"', `class="dood d${k + 1}"`)).join('')}</div>
    <div class="wrap">
      <h1 class="kin" data-kin aria-label="Biochemistry Notes"><span class="line">Biochemistry</span><span class="line">Notes<span class="ast">*</span></span></h1>
      <p class="intro-sub"><b>* 손으로 쓰고 그리며 외우는 생화학 노트.</b><br>${courseLine()}를 개념 정리, 암기 카드, 빈칸, 그림 백지 재현, 서술 답안 틀로 묶었어요.</p>
    </div>
    <div class="intro-foot"><a class="scroll-cue" href="#home:chapters" aria-label="아래로: 단원 보기"><span class="sc-in"><b>Scroll</b><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5c-1.2 8 1 17-.2 26"/><path d="M10.5 22.5c4 3.6 7.2 7 9.3 10.4 2.2-3.8 5.2-7 9.4-10"/></svg></span><span class="sc-label">단원 보기</span></a></div>
  </section>

  <section class="hero" id="chapters" style="${palStyle(c0.n)}" aria-roledescription="carousel" aria-label="단원 넘기기">
    <div class="wrap hero-in">
      <div class="hero-c" id="hero-c">${heroSlide(i)}</div>
      <div class="hero-fig"><canvas class="scene" data-scene="${c0.n}" data-mode="loop" aria-hidden="true"></canvas><p class="fig-tag"><b>Fig.</b><span id="hero-cap">${esc(CAP[c0.n])}</span></p></div>
      <div class="hero-nav">
        <button class="hero-arrow" type="button" data-act="slide-prev" aria-label="앞 단원"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
        <nav class="tl" aria-label="단원">
          ${CHAPTERS.map((c, k) => { const p = partOf(c.n); const first = p.chs[0] === c.n; const st = chStats(c.n); return `<button type="button" data-act="slide" data-i="${k}"${k === i ? ' aria-current="true"' : ''} style="${palStyle(c.n)}"><span class="p">${first ? `Part ${p.L}` : ''}</span><span class="k">${c.n}</span><span class="t">${esc(SHORT[c.n])}</span><i style="width:${pct(st.done, st.total)}%"></i></button>`; }).join('')}
        </nav>
        <button class="hero-arrow next" type="button" data-act="slide-next" aria-label="다음 단원"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
    </div>
  </section>

  ${prepBand()}

  <section class="sec" id="how">
    <div class="wrap">
      <div class="sec-h"><div><span class="eyebrow hl-tag">How I study</span><h2 class="h-giant">Piece, check,<br>close the day<small>조각으로 읽고, 확인하고, 그날 닫기</small></h2></div>
        <p>지난 시험을 준비하며 효과가 있었던 방식과 바꾸기로 한 점을 그대로 사이트 순서로 옮겼어요. 시험 날과 범위를 고르면 날마다 할 조각이 나오고, 그림과 함께 조각을 읽고, 틀리면 힌트를 보고 한 번 더 쓰고, 그날 범위는 그날 닫아요.</p></div>
      <div class="steps five">
        <div class="step"><div class="step-top"><span class="step-n">01</span>${ICON.essay}</div><h3>조각으로 읽기</h3><p>절마다 설명과 그림을 먼저 읽고 수업 포인트와 함정까지 봐요. 그다음 직접 해 보는 그림을 움직여 보고, 카드는 답을 가린 채로 풀어요.</p><div class="step-links"><a class="chip" href="#prep">시험 대비</a><a class="chip" href="#rules">답안 규칙</a></div></div>
        <div class="step"><div class="step-top"><span class="step-n">02</span>${ICON.cards}</div><h3>틀리면 한 번 더</h3><p>빈칸, 그림, 숫자는 틀리면 힌트만 보여 주고 다시 묻고, 두 번째도 틀리면 정답을 빨간 펜으로 보여 줘요. 카드는 ○ 외움, △ 헷갈림, ✗ 다시로 나눠요.</p><div class="step-links"><a class="chip" href="#cloze">빈칸 <b>${czIds.length}</b></a><a class="chip" href="#figs">그림 <b>${FIGMETA.length}</b></a><a class="chip" href="#cards">카드 <b>${all}</b></a></div></div>
        <div class="step"><div class="step-top"><span class="step-n">03</span>${ICON.today}</div><h3>매일 짧게</h3><p>숫자와 이름은 매일 5분 따로 보고, 하루 끝엔 그날 범위를 10분 복습하고, 자기 전엔 오늘 틀린 것만 봐요. 밤샘으로 몰리지 않게요.</p><div class="step-links"><a class="chip" href="#prep">시험 대비</a><button class="chip" type="button" data-act="drill" data-kind="num">숫자 8개</button><a class="chip" href="#recall">자기 전 리콜</a></div></div>
        <div class="step"><div class="step-top"><span class="step-n">04</span>${ICON.exam}</div><h3>날짜를 정한 모의고사</h3><p>${planMocks().length ? `${planMocks().map((m) => `${dayLabel(m.d, true)} ${esc(m.ko)}`).join(', ')}.` : '계획을 만들면 시험 전날(기간이 8일 이상이면 3일 전에도) 모의고사 날이 들어가요.'} 밀리면 범위는 그대로 두고 문항 수만 줄여요. 서술은 그림 + 예 + 왜를 한 세트로.</p><div class="step-links"><a class="chip" href="#exam">모의고사</a><a class="chip" href="#essays">서술 <b>${ESSAYS.length}</b></a></div></div>
        <div class="step"><div class="step-top"><span class="step-n">05</span>${ICON.moon}</div><h3>전날 밤 한 장</h3><p>틀린 곳, 두 번 이상 막힌 것, 숫자, ★★★ 그림, 서술 체크, 내 별표와 메모를 한 장에 모아요. 시험 날 아침엔 이것만 봐요.</p><div class="step-links"><a class="chip" href="#eve">시험 직전 한 장</a><a class="chip" href="#review:weak">약점</a></div></div>
      </div>
      <div class="stats">
        <a class="stat" href="#cards"><span class="lbl">Memorized</span><b>${done}<small>/ ${all}</small></b><span>외운 카드</span><div class="mini-bar"><i style="width:${pct(done, all)}%"></i></div></a>
        <a class="stat" href="#cloze"><span class="lbl">Blanks</span><b>${czOk}<small>/ ${czTried.length}</small></b><span>${czTried.length ? '지난번 채점에서 맞힌 문항' : '아직 푼 빈칸이 없어요'}</span></a>
        <a class="stat" href="#figs"><span class="lbl">Figures</span><b>${figTried}<small>/ ${FIGMETA.length}</small></b><span>채점해 본 그림</span></a>
        <a class="stat" href="#review"><span class="lbl">Review</span><b>${again + czWrong}</b><span>${best >= 0 ? `오답노트 · 모의고사 최고 ${best}점` : '오답노트에 모인 것'}</span></a>
      </div>
    </div>
  </section>

  <section class="sec" id="units" style="padding-top:0">
    <div class="wrap">
      <div class="sec-h"><div><span class="eyebrow hl-tag">Chapters</span><h2 class="h-giant">${enNum(CHAPTERS.length)} units<small>${COURSES.map((x) => esc(x.ko)).join(' · ')} · 단원 ${CHAPTERS.length}개</small></h2></div>
        <p>단원마다 형광펜 색이 하나씩 있어요. 그림은 단원을 대표하는 흐름을 낙서로 그린 것이고, 마우스를 올리면 움직여요.</p></div>
      ${COURSES.map((x) => `<div class="course" data-course="${x.key}">
        <div class="course-h"><span class="eyebrow">${esc(x.en)}</span><h3>${esc(x.ko)}</h3><span>${chRanges(x.chs)} · 단원 ${x.chs.length}개</span></div>
        ${PARTS.filter((p) => p.chs.some((n) => x.chs.includes(n))).map((p) => `<div class="part">
          <div class="part-h"><span class="L">${p.L}</span><h3>${esc(p.ko)}</h3><span class="en">${esc(p.en)}</span><p>${esc(p.desc)}</p></div>
          <div class="tiles">${p.chs.map((n) => tile(CH.get(n))).join('')}</div>
        </div>`).join('')}
      </div>`).join('')}
    </div>
  </section>

  <section class="sec" id="tools" style="padding-top:0">
    <div class="wrap">
      <div class="sec-h"><div><span class="eyebrow hl-tag">Practice</span><h2 class="h-giant">Tools<small>연습 도구</small></h2></div><p>모든 단원을 한꺼번에, 또는 단원을 골라 연습해요. 틀린 것은 오답노트로 모여요.</p></div>
      <div class="tools">${TOOLS.map(([r, en, ko, desc, cnt, ic], k) => `<a class="tool" href="#${r}"><span class="n">${String(k + 1).padStart(2, '0')}</span>${ICON[ic]}<span class="en">${esc(en)}</span><b>${esc(ko)}</b><p>${esc(desc)}</p><span class="cnt">${cnt()}</span></a>`).join('')}</div>
    </div>
  </section>

  <section class="sec dark" id="exams">
    <div class="wrap">
      <div class="sec-h"><div><span class="eyebrow hl-tag">Mock exam</span><h2 class="h-giant">${planExam()?.min || 75} minutes<small>실전 모의고사</small></h2></div><p>서술형을 뽑아 시간을 재고 써요. 다 쓰면 채점 포인트를 보며 스스로 채점하고 기록을 남겨요. ★★★ 문항이 더 자주 뽑혀요.</p></div>
      <div class="x-rows">
        ${examPresets().map(([sc, ko, d, n, m], k) =>
          `<a class="x-row" href="#exam" data-act="x-preset" data-scope="${sc}" data-n="${n}" data-min="${m}"><span class="n">${String(k + 1).padStart(2, '0')}</span><span><b>${ko}</b><span class="d">${d}</span></span><span class="m">${m} MIN · ${n} Q</span><span class="go" aria-hidden="true">→</span></a>`).join('')}
      </div>
      <div class="btn-row"><a class="pill lime" href="#exam">범위와 문항 수 직접 고르기 →</a></div>
    </div>
  </section>

  <section class="sec" id="next">
    <div class="wrap">
      <div class="sec-h"><div><span class="eyebrow hl-tag">Coming next</span><h2 class="h-giant">After class<small>수업 듣고 채울 곳</small></h2></div><p>29장의 나머지(DNA unwinding부터 termination까지)는 마지막 수업(12/7)을 들은 뒤 같은 모양으로 더해요. 배우기 전에는 문제로 내지 않아요.</p></div>
      <div class="soon">${NEXT.map((x) => `<div><span class="n">${x.n}</span><b>${esc(x.en)}</b><small>${esc(x.ko)}</small><span class="tag">soon</span></div>`).join('')}</div>
    </div>
  </section>
  ${footer()}`;
}

/* 모의고사 바로 시작: 내 범위(있으면) · 전 범위 · 단원 묶음 */
function examPresets() {
  const x = planExam();
  const full = planMocks().filter((m) => m.n > 3).slice(-1)[0];
  return [
    ...(x ? [['plan', '내 범위', `${chRanges(scopeChs())} · 절 ${scopeSecs().length}개 · 한 단원에서 2문항까지`, full?.n || 6, x.min || 75]] : []),
    ['all', '전 범위', `${chRanges(CHAPTERS.map((c) => c.n))} · 한 단원에서 2문항까지`, 6, 75],
    ['15-17', '포도당에서 전자까지', '15–17장 · 대사의 기본, glycolysis와 gluconeogenesis, citric acid cycle', 5, 40],
    ['18-19', '막과 양성자, 그리고 ATP', '18–19장 · 전자전달계, ATP synthase, 광합성 명반응', 5, 40],
    ['19-29', '광합성부터 RNA까지', '19, 20, 24, 28, 29장 · light reaction부터 transcription까지 · 한 단원에서 2문항까지', 6, 75],
    ['20-29', '탄소, 질소, DNA와 RNA', '20, 24, 28, 29장 · Calvin cycle, 아미노산 생합성, DNA 복제, RNA 합성', 5, 40],
  ];
}

function tile(c) {
  const s = chStats(c.n);
  return `<a class="tile" href="#${c.id}" style="${palStyle(c.n)}">
    <div class="tile-img"><canvas class="scene" data-scene="${c.n}" data-mode="hover" aria-hidden="true"></canvas><span class="tile-src">${esc(slidesShort(c))}</span><span class="tile-num" aria-hidden="true">${c.n}</span></div>
    <div class="tile-body"><span class="tile-en">${esc(c.en)}</span><h4>${esc(c.ko)}</h4>
      <div class="tile-meta"><span>절 <b>${c.sections.length}</b> · 카드 <b>${s.total}</b> · 그림 <b>${s.figs}</b></span><span>외움 <b>${s.done}/${s.total}</b></span></div>
      <div class="mini-bar"><i style="width:${pct(s.done, s.total)}%;background:${palette(c.n).hi}"></i></div></div>
  </a>`;
}

/* ───────── 단원 ───────── */
const TABS = [['', '개념 정리'], ['cloze', '빈칸'], ['cards', '카드'], ['figs', '그림'], ['essays', '서술']];

export function chapter(n, tab = '') {
  const c = CH.get(n);
  const s = chStats(n);
  const p = partOf(n);
  const counts = { '': null, cloze: s.cz, cards: s.total, figs: s.figs, essays: s.essays };
  const idx = CHAPTERS.indexOf(c);
  const prev = CHAPTERS[idx - 1], next = CHAPTERS[idx + 1];
  const body = tab === 'cloze' ? chCloze(c) : tab === 'cards' ? chCards(c) : tab === 'figs' ? chFigs(c) : tab === 'essays' ? chEssays(c) : chConcept(c);
  return `
  <section class="uh">
    <div class="uh-fig"><canvas class="scene" data-scene="${n}" data-mode="loop" aria-hidden="true"></canvas><span class="uh-num" aria-hidden="true">${n}</span>
      <p class="uh-cap"><b>Fig.</b><span>${esc(CAP[n])}</span></p></div>
    <div class="uh-body">
      <p class="uh-label"><span>Chapter ${n}</span><span>Part ${p.L} · ${esc(p.ko)}</span><span>${esc(slidesShort(c))}</span><span class="ex">${esc(courseOf(n).ko)}</span></p>
      <h1>${esc(c.ko)}</h1>
      <p class="uh-en">${esc(c.en)}</p>
      <p class="uh-tag">${esc(c.tagline)}</p>
      <ul class="uh-goals">${c.sections.map((x) => `<li><a href="#${c.id}:${x.anchor}"><span>${esc(x.k)}</span>${esc(x.title)}</a></li>`).join('')}</ul>
      <div class="uh-meta"><span class="chip">카드 <b>${s.total}</b></span><span class="chip">★★★ <b>${s.top}</b></span><span class="chip">빈칸 <b>${s.cz}</b></span><span class="chip">그림 <b>${s.figs}</b></span><span class="chip">외움 <b>${s.done}/${s.total}</b></span>${s.again ? `<a class="chip" href="#review">다시 <b>${s.again}</b></a>` : ''}</div>
      ${c.scopeNote ? `<p class="scope-note">${esc(c.scopeNote)}</p>` : ''}
    </div>
  </section>
  <div class="tabs-bar" id="tabs-bar">
    <div class="tabs-in">
      <a class="tabs-ch" href="#${c.id}"><span>${n}</span>${esc(SHORT[n])}</a>
      <nav class="tabs" role="tablist" aria-label="보기">${TABS.map(([t, label]) => `<a class="tab" role="tab" href="#${c.id}${t ? '-' + t : ''}" aria-selected="${t === tab}">${label}${counts[t] != null ? `<sup>${counts[t]}</sup>` : ''}</a>`).join('')}</nav>
      <div class="tabs-act"><button class="btn sm" type="button" data-act="draw" data-scope="${n}">카드 뽑기</button></div>
    </div>
  </div>
  <div class="body"><div class="wrap">${body}</div></div>
  <nav class="pn" aria-label="앞뒤 단원">
    ${prev ? `<a href="#${prev.id}"><span class="n">${prev.n}</span><small>← 앞 단원</small><b>${esc(prev.ko)}</b></a>` : `<a href="#home:units"><span class="n">↖</span><small>← 처음으로</small><b>단원 보기</b></a>`}
    ${next ? `<a href="#${next.id}"><span class="n">${next.n}</span><small>다음 단원 →</small><b>${esc(next.ko)}</b></a>` : `<a href="#exam"><span class="n">✎</span><small>마지막 단원 →</small><b>모의고사 보기</b></a>`}
  </nav>
  ${footer()}`;
}

function chConcept(c) {
  const hide = store.pref('hide', false);
  const toc = `<nav class="toc" aria-label="절 목차"><span>목차</span>${c.sections.map((s) => `<a href="#${c.id}:${s.anchor}" data-toc="${s.anchor}"><span>${esc(s.k)}</span>${esc(s.title)}</a>`).join('')}</nav>`;
  const secs = c.sections.map((s) => `<section class="u-sec${s.after ? ' later' : ''}" id="${s.anchor}">
      <div class="u-h"><span class="u-k">${esc(s.k)}</span><h2>${esc(s.title)}</h2><span class="u-src">${esc(s.en)}<i>${esc(where(c, s))}</i></span></div>
      ${s.after ? `<div class="box later"><div class="bh">수업 후 추가</div>${esc(s.after)}</div>` : ''}
      <p class="u-lead">${esc(s.lead)}</p>
      ${(s.figs || []).map((f) => figBlock(f, { meta: FIGMETA.find((m) => m.id === f), chLink: false, step: true })).join('')}
      ${(s.pts || []).length ? `<div class="box note"><div class="bh">수업 포인트</div><ul>${s.pts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${(s.traps || []).length ? `<div class="box pit"><div class="bh">함정</div><ul>${s.traps.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${s.table ? tableBlock(s.table, 'note') : ''}
      ${(s.sims || []).map((id) => `<div class="sim" data-sim="${id}" id="sim-${id.replace(':', '-')}">직접 해 보는 그림을 불러오는 중이에요.</div>`).join('')}
      ${s.cards.length ? `<div class="u-cards">${s.cards.map((x) => chkCard(x)).join('')}</div>` : ''}
    </section>`).join('');
  return `<div class="cols">${toc}<div class="prose${hide ? ' hide-ans' : ''}" id="notes">
    <div class="prose-tools"><button class="tgl" type="button" data-act="hide" aria-pressed="${hide}"><i></i>답 가리기</button><button class="tgl" type="button" data-act="only3" aria-pressed="false"><i></i>★★★만</button><span class="grow"></span><a class="btn ghost sm" href="#${c.id}-cloze">빈칸으로 풀기 →</a></div>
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
  return `<div class="scoreline"><b>${ok}<small class="muted" style="font-size:18px"> / ${ids.length}</small></b><span>지난번 채점에서 맞힌 문항 · 푼 문항 ${tried.length}</span><button class="btn ghost sm" type="button" data-act="cz-check-all">보이는 문항 모두 채점</button></div>`;
}
const CZ_HINT = '<p class="hint-p">빈칸에 답을 쓰고 <b>Enter</b>(다음 칸) 또는 <b>채점</b>을 눌러 주세요. 띄어쓰기, 하이픈, 아래첨자는 무시하고 비교해요. 맞게 썼는데 틀렸다고 나오면 <b>맞게 썼어요</b>를 누르면 돼요.</p>';

function chCloze(c) {
  return `<div style="max-width:980px">${clozeScore(byCh(c.n), tablesOf(c.n))}
    ${chipRow([['all', '전체'], ['new', '안 푼 것'], ['wrong', '틀린 것']], ui.clozeFilter, 'cz-filter', '보기')}
    ${CZ_HINT}${clozeList(byCh(c.n), tablesOf(c.n), ui.clozeFilter)}</div>`;
}

function cardsHead(list) {
  const done = list.filter((c) => store.card(c.id) === 'done').length;
  const again = list.filter((c) => store.card(c.id) === 'again').length;
  return `<div class="prog"><div class="nums"><span>외움 <b>${done}</b></span><span style="color:var(--red)">다시 <b style="color:inherit">${again}</b></span><span>남음 <b>${list.length - done}</b></span><span>전체 ${list.length}</span></div>
    <div class="pbar"><i style="width:${pct(done, list.length)}%"></i><i class="again" style="width:${pct(again, list.length)}%"></i></div></div>`;
}

function cardsBody(list) {
  let cs = list;
  if (ui.cardsTodo) cs = cs.filter((c) => store.card(c.id) !== 'done');
  if (ui.cardsTop) cs = cs.filter((c) => c.st === 3);
  return `<div class="bar-line"><button class="tgl" type="button" data-act="c-todo" aria-pressed="${ui.cardsTodo}"><i></i>안 외운 것만</button><button class="tgl" type="button" data-act="c-top" aria-pressed="${ui.cardsTop}"><i></i>★★★만</button><span class="grow"></span><button class="btn sm" type="button" data-act="draw" data-ids="${cs.map((c) => c.id).join(',')}">한 장씩 뽑기 (${cs.length})</button></div>
    ${cardsHead(list)}
    ${cs.length ? `<div class="list two hide-ans">${cs.map((c) => chkCard(c, { where: true })).join('')}</div>` : '<div class="empty">조건에 맞는 카드가 없어요.</div>'}`;
}

const chCards = (c) => cardsBody(byCh(c.n));
const chFigs = (c) => `<div style="max-width:1000px">${figsOf(c.n).map((f) => figBlock(f.id, { drill: true, meta: f, chLink: false })).join('') || '<div class="empty">이 단원에는 그림이 없어요.</div>'}</div>`;
const chEssays = (c) => `<div style="max-width:900px"><p class="hint-p">질문을 누르면 답안 칸과 채점 포인트가 열려요. 먼저 닫힌 상태에서 머릿속으로 써 보세요.</p>${essaysOf(c.n).map((e, i) => essayItem(e, i)).join('') || '<div class="empty">이 단원에는 서술 문항이 없어요.</div>'}</div>`;

/* ───────── 연습 페이지 ───────── */
export function ph(icon, en, ko, desc, stats = [], eyebrow = 'Practice') {
  return `<section class="ph"><div class="wrap">
    <span class="ph-ico">${ICON[icon] || ''}</span>
    <div><span class="eyebrow">${eyebrow}</span><h1>${esc(en)}</h1><span class="ko">${esc(ko)}</span></div>
    <div><p>${desc}</p>${stats.length ? `<div class="ph-stats">${stats.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>` : ''}</div>
  </div></section>`;
}
const chChips = (cur, act) => chipRow([['all', '전체'], ...(hasPlan() ? [['plan', '내 범위']] : []), ...CHAPTERS.map((c) => [c.n, `${c.n}장`])], cur, act, '단원');

export function cardsPage() {
  const list = CARDS.filter((c) => selCard(c, ui.cardsCh));
  const done = CARDS.filter((c) => store.card(c.id) === 'done').length;
  return `${ph('cards', 'Cards', '암기 카드', '답을 가린 채로 떠올린 뒤 <b>답 보기</b>로 확인하고, <b>다시</b>, <b>헷갈림</b>, <b>외움</b>으로 나눠요. 한 장씩 뽑기에서는 Space로 답을 보고 1 다시, 2 헷갈림, 3 외움으로 표시해요. 표시하지 않고 넘기려면 Space를 한 번 더 눌러요.', [[CARDS.length, '전체 카드'], [done, '외움'], [CARDS.filter((c) => c.st === 3).length, '★★★']])}
  <div class="page"><div class="wrap">${chChips(ui.cardsCh, 'c-ch')}${cardsBody(list)}</div></div>${footer()}`;
}

export function clozePage() {
  const cards = CARDS.filter((c) => selCard(c, ui.clozeCh));
  const tables = TABLES.filter((t) => selTable(t, ui.clozeCh));
  const n = CARDS.filter((c) => c.cloze).length + TABLES.length;
  return `${ph('blank', 'Blanks', '빈칸 채우기', '카드의 핵심어가 빈칸이 되고, 표는 한 장을 통째로 채워요. 틀린 문항은 오답노트에 모여요.', [[n, '문항'], [TABLES.length, '표']])}
  <div class="page"><div class="wrap" style="max-width:1100px">${chChips(ui.clozeCh, 'z-ch')}${chipRow([['all', '전체'], ['new', '안 푼 것'], ['wrong', '틀린 것']], ui.clozeFilter, 'cz-filter', '보기')}
  ${clozeScore(cards, tables)}${CZ_HINT}${clozeList(cards, tables, ui.clozeFilter)}</div></div>${footer()}`;
}

export function figsPage() {
  const list = FIGMETA.filter((f) => selFig(f, ui.figsCh));
  return `${ph('figure', 'Figures', '그림 백지 재현', '백지에 먼저 그려 본 뒤 <b>빈칸</b> 모드에서 번호마다 이름을 채워 채점해요. 슬라이드 그림을 보고 새로 그린 것이라 세부 모양은 슬라이드와 다를 수 있어요.', [[FIGMETA.length, '그림'], [FIGMETA.filter((f) => f.st === 3).length, '★★★']])}
  <div class="page"><div class="wrap" style="max-width:1100px">${chChips(ui.figsCh, 'f-ch')}${list.map((f) => figBlock(f.id, { drill: true, meta: f })).join('')}</div></div>${footer()}`;
}

export function essaysPage() {
  let list = ESSAYS.filter((e) => selEssay(e, ui.essaysCh));
  if (ui.essaysSt !== 'all') list = list.filter((e) => e.st === +ui.essaysSt);
  return `${ph('essay', 'Essays', '서술 답안 틀', '채점 포인트 순서대로 쓰면 만점 틀이 돼요. 시간을 재고 써 본 뒤 쓴 포인트에 체크해요.', [[ESSAYS.length, '문항'], [ESSAYS.filter((e) => e.st === 3).length, '★★★']])}
  <div class="page"><div class="wrap" style="max-width:980px">${chChips(ui.essaysCh, 'e-ch')}${chipRow([['all', '전체'], [3, '★★★'], [2, '★★'], [1, '★']], ui.essaysSt, 'e-st', '출제 신호')}
  <div style="margin-top:18px">${list.map((e, i) => essayItem(e, i)).join('') || '<div class="empty">조건에 맞는 문항이 없어요.</div>'}</div></div></div>${footer()}`;
}

export function numbersPage() {
  const list = NUMBERS.filter((x) => selCh(x[0], ui.numCh));
  const groups = CHAPTERS.map((c) => [c, list.filter((x) => x[0] === c.n)]).filter(([, l]) => l.length);
  return `${ph('numbers', 'Numbers', '숫자 한 장', '서술에서 숫자가 빠지면 감점이에요. 위에서 하나씩 맞혀 보고, 아래 표는 눌러서 확인해요. 단위까지 함께 외워요.', [[NUMBERS.length, '숫자']])}
  <div class="page"><div class="wrap" style="max-width:980px">${chChips(ui.numCh, 'n-ch')}
    <div class="nq" id="nq"></div>
    <div class="bar-line"><button class="tgl" type="button" data-act="n-hide" aria-pressed="true"><i></i>값 가리기</button></div>
    ${groups.map(([c, l]) => `<div class="grp-h"><span class="n">${c.n}</span><h2>${esc(c.ko)}</h2></div>
      <table class="nt hide-v"><tbody>${l.map((x) => `<tr><td>${esc(x[1])}</td><td class="v"><span class="vv">${esc(x[2])} <small class="muted">${esc(x[3])}</small></span><button type="button" data-act="n-show">보기</button></td></tr>`).join('')}</tbody></table>`).join('')}
  </div></div>${footer()}`;
}

export function rulesPage() {
  return `${ph('rules', 'Rules', '답안 규칙과 자료 오타', '수업에서 직접 말한 채점 기준과, 슬라이드와 녹음에서 어긋나는 부분을 답안 기준으로 정리했어요.', [[RULES.length, '답안 규칙'], [FIXES.length, '바로잡기']])}
  <div class="page"><div class="wrap" style="max-width:900px">
    <div class="grp-h"><h2>답안 규칙</h2></div>
    <ol class="rl">${RULES.map(([b, t]) => `<li><div><b>${esc(b)}</b><span>${esc(t)}</span></div></li>`).join('')}</ol>
    <div class="grp-h"><h2>자료 불일치와 오타 → 답안은 이렇게</h2></div>
    <ol class="rl">${FIXES.map(([b, t, ch]) => `<li><div><b>${esc(b)} <small class="muted">${ch}장</small></b><span>${esc(t)}</span></div></li>`).join('')}</ol>
  </div></div>${footer()}`;
}

export function reviewPage() {
  const again = CARDS.filter((c) => store.card(c.id) === 'again');
  const half = CARDS.filter((c) => store.card(c.id) === 'half');
  const czWrongCards = CARDS.filter((c) => (store.cloze(c.id)?.last ?? 1) < 1);
  const czWrongTables = TABLES.filter((t) => (store.cloze(t.id)?.last ?? 1) < 1);
  const figMiss = FIGMETA.map((f) => [f, store.fig(f.id)]).filter(([, r]) => r && ((r.miss && r.miss.length) || r.half));
  const essHalf = ESSAYS.filter((e) => { const n = store.essay(e.id).length; return n > 0 && n < e.pts.length; });
  const weak = weakItems();
  const cards = [...again, ...half];
  return `${ph('review', 'Review', '오답노트', '✗ 다시나 △ 헷갈림을 누른 카드, 지난번 틀린(또는 힌트를 보고서야 맞힌) 빈칸과 그림 칸, 덜 채운 서술이 자동으로 모여요. 맞히면 목록에서 빠져요. 아래 <b>범위 전체 점검</b>에는 푼 것만이 아니라 꼭 알아야 할 것이 전부 나와요.', [[cards.length, '다시 볼 카드'], [czWrongCards.length + czWrongTables.length, '틀린 빈칸'], [weak.length, '두 번 이상 막힘']])}
  <div class="page"><div class="wrap">${reviewNav('review')}
    <div class="grp-h"><span class="n">${cards.length}</span><h2>다시 볼 카드</h2>${cards.length ? `<button class="btn sm" type="button" data-act="draw" data-ids="${cards.map((c) => c.id).join(',')}">이것만 뽑기</button>` : ''}</div>
    ${cards.length ? `<div class="list two hide-ans">${cards.map((c) => chkCard(c, { where: true })).join('')}</div>` : '<div class="empty">다시나 헷갈림을 누른 카드가 없어요. 카드에서 <b>다시</b>나 <b>헷갈림</b>을 누르면 여기로 와요.</div>'}
    <div class="grp-h"><span class="n">${czWrongCards.length + czWrongTables.length}</span><h2>틀린 빈칸</h2></div>
    ${czWrongCards.length + czWrongTables.length ? `${czWrongTables.map((t) => tableBlock(t, 'cloze')).join('')}<div class="list two">${czWrongCards.map((c) => clozeItem(c)).join('')}</div>` : '<div class="empty">지난번에 틀린 빈칸이 없어요.</div>'}
    <div class="grp-h"><span class="n">${figMiss.length}</span><h2>그림에서 틀린 칸</h2></div>
    ${figMiss.length ? `<ol class="rl">${figMiss.map(([f, r]) => `<li><div><b><a href="#figs:${f.id}">${esc(f.title)}</a> · ${r.ok}/${r.n}${r.half ? ` · △ ${r.half}` : ''}</b>${r.miss?.length ? `<span>틀린 번호: ${r.miss.map((m) => `${m[0]} ${esc(m[1])}`).join(' · ')}</span>` : '<span>힌트를 보고 모두 맞힘</span>'}</div></li>`).join('')}</ol>` : '<div class="empty">그림 빈칸을 채점하면 틀린 번호가 여기 남아요.</div>'}
    ${essHalf.length ? `<div class="grp-h"><span class="n">${essHalf.length}</span><h2>덜 채운 서술</h2></div>${essHalf.map((e, i) => essayItem(e, i)).join('')}` : ''}
    <div class="grp-h" id="weak"><span class="n">${weak.length}</span><h2>두 번 이상 막힌 것</h2></div>
    ${weakBlock(weak)}
    <div class="grp-h" id="cover"><h2>범위 전체 점검 · ${scopeLabel()}</h2><span class="tag">푼 것만 다시 보지 않기</span></div>
    <p class="hint-p">복습할 때는 이미 연습한 것만이 아니라 범위에서 꼭 알아야 할 것 전부를 확인해요. 아직 안 본 절, ★★★인데 안 외운 카드를 여기서 바로 뽑을 수 있어요. ${hasPlan() ? '내 계획에서 고른 절만 나와요.' : '<a href="#prep:plan-set">시험 대비</a>에서 계획을 만들면 고른 절만 나와요.'}</p>
    ${coverBlock()}
    <div class="grp-h"><span class="n">${WEAK.length}</span><h2>지난 시험 준비 때 여러 번 틀린 것</h2></div>
    <ol class="rl">${WEAK.map((w) => `<li><div><span style="color:var(--ink)">${esc(w)}</span></div></li>`).join('')}</ol>
  </div></div>${footer()}`;
}

/* ───────── 시험 직전 한 장 (전날 밤에 만들어 두기) ───────── */
/* 아침 점검에서 다시 읽는 반점 함정 */
const PIT = ['그림만 그리면 반점', 'oxidative phosphorylation을 전자전달계만 쓰면 반점', '세균과 식물을 섞지 않기', '계산 문제', '연결형 문제', '숫자는 교수 기준'];
export function evePage() {
  const m = todayMisses(false);
  const weak = weakItems();
  const chs = scopeChs();
  const inS = (n) => chs.includes(n);
  const nums = NUMBERS.filter((x) => inS(x[0]));
  const fixes = FIXES.filter((x) => inS(x[2]));
  const topFigs = FIGMETA.filter((f) => f.st === 3 && figIn(f));
  const topEs = ESSAYS.filter((e) => e.st === 3 && essayIn(e));
  const ex = planExam();
  const lbl = scopeLabel();
  const starIds = store.stars();
  const sCards = starIds.map((id) => CARDS.find((c) => c.id === id)).filter(Boolean);
  const sFigs = starIds.filter((id) => id.startsWith('f:')).map((id) => FIGMETA.find((f) => f.id === id.slice(2))).filter(Boolean);
  const sEs = starIds.filter((id) => id.startsWith('e:')).map((id) => essayOf(id.slice(2))).filter(Boolean);
  const memos = Object.entries(store.memos()).filter(([, v]) => v).sort(([a], [b]) => (a < b ? -1 : 1));
  const missCards = [...m.cards.filter((c) => store.card(c.id) === 'again'), ...m.cards.filter((c) => store.card(c.id) === 'half')];
  const missCz = [...m.cloze.filter((c) => store.cloze(c.id).last === 0), ...m.cloze.filter((c) => store.cloze(c.id).last === 0.5)].filter((c) => !missCards.includes(c));
  const nMiss = missCards.length + missCz.length + m.tables.length + m.figs.length + m.num.length + m.name.length;
  const now = new Date();
  const sec = (n, t, sub = '') => `<div class="eve-h"><span class="n">${n}</span><h2>${t}</h2>${sub ? `<span class="tag">${sub}</span>` : ''}</div>`;
  const ansCard = (c) => `<li><b>${esc(c.q)} <small class="muted">${c.ch} · ${esc(c.sec)}${store.card(c.id) ? ` · ${store.card(c.id) === 'again' ? '✗' : store.card(c.id) === 'half' ? '△' : '○'}` : ''}</small></b><div class="ans-mini">${fmt(c.a, 'note')}</div></li>`;
  return `${ph('moon', 'Night before', '시험 직전 한 장', `전날 밤에 만들어 두고, 시험 날 아침엔 이것만 봐요. 틀린 곳 → 두 번 이상 막힌 것 → 숫자 → ★★★ 그림 → 서술 체크 → 답안 규칙 → 내 별표와 메모 순서예요. 숫자, 그림, 서술은 ${hasPlan() ? '내 범위에서 골라요' : '전 범위에서 골라요(계획을 만들면 내 범위만)'}. 아래 <b>인쇄</b>로 PDF를 만들 수 있어요.`, [[nMiss, '틀린 곳'], [weak.length, '두 번 이상'], [starIds.length, '별표']], 'Exam eve')}
  <div class="page eve"><div class="wrap" style="max-width:1040px">
    <div class="eve-top"><span class="muted">만든 시각 ${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}${ex ? ` · ${dayLabel(ex.d)}${ex.at ? ' ' + esc(ex.at) : ''} ${esc(ex.ko)}` : ''}</span><span class="grow"></span><button class="btn sm" type="button" data-act="print">인쇄 또는 PDF로 저장</button></div>
    <div class="eve-morning">
      <div><span class="eyebrow hl-tag">시험 날 아침 10분</span><h3>아침 점검</h3><p>① 숫자 8개 → ② 반점 함정 다시 읽기 → ③ 두 번 이상 막힌 것 확인 → ④ ★★★ 그림 손으로 한 번씩.</p></div>
      <div class="btn-row" style="margin:0"><button class="btn sm" type="button" data-act="drill" data-kind="num">숫자 8개</button><button class="btn ghost sm" type="button" data-act="drill" data-kind="name">이름 8개</button></div>
      <ul class="eve-pit">${RULES.filter(([b]) => PIT.includes(b)).map(([b, t]) => `<li><b>${esc(b)}</b> ${esc(t)}</li>`).join('')}</ul>
    </div>
    ${sec('1', '틀린 곳', '✗ 다시 → △ 헷갈림')}
    ${nMiss ? '' : '<div class="empty">아직 틀린 기록이 없어요. 카드, 빈칸, 그림, 숫자를 풀면 여기에 모여요.</div>'}
    ${missCards.length ? `<ol class="eve-l">${missCards.map(ansCard).join('')}</ol>` : ''}
    ${missCz.length ? `<h4 class="eve-sub">빈칸</h4><ol class="eve-l">${missCz.map(ansCard).join('')}</ol>` : ''}
    ${m.tables.length ? `<h4 class="eve-sub">표</h4>${m.tables.map((t) => tableBlock(t, 'note')).join('')}` : ''}
    ${m.figs.length ? `<h4 class="eve-sub">그림에서 틀린 칸</h4><ol class="rl">${m.figs.map((f) => { const r = store.fig(f.id); return `<li><div><b>${esc(f.title)}</b><span>${(r.miss || []).map((mm) => `${mm[0]} → ${esc(mm[1])}`).join(' · ') || '힌트 보고 맞힘'}</span></div></li>`; }).join('')}</ol>` : ''}
    ${m.num.length ? `<h4 class="eve-sub">숫자</h4><ol class="rl">${m.num.map(({ key }) => { const x = numByKey(key); return `<li><div><b>${esc(x.q)}</b><span>${esc(x.a)} ${esc(x.unit)}</span></div></li>`; }).join('')}</ol>` : ''}
    ${m.name.length ? `<h4 class="eve-sub">이름</h4><ol class="rl">${m.name.map(({ key }) => { const x = nameByKey(key); return `<li><div><b>${esc(x.card.q)}</b><span class="qline">${qLine(x.line, x.ti)} <span class="q-ans">${esc(x.a[0])}</span></span></div></li>`; }).join('')}</ol>` : ''}
    ${sec('2', '두 번 이상 막힌 것')}
    ${weakBlock(weak)}
    <details class="eve-more"><summary>지난 시험 준비 때 여러 번 틀린 것 ${WEAK.length}개</summary><ol class="rl">${WEAK.map((w) => `<li><div><span style="color:var(--ink)">${esc(w)}</span></div></li>`).join('')}</ol></details>
    ${sec('3', '숫자 한 장', `${lbl} ${nums.length}개`)}
    <table class="nt eve-nt"><tbody>${nums.map((x) => `<tr><td><small class="muted">${x[0]}</small> ${esc(x[1])}</td><td class="v">${esc(x[2])} <small class="muted">${esc(x[3])}</small></td></tr>`).join('')}</tbody></table>
    ${sec('4', '★★★ 그림', `${topFigs.length}장 · 보고 손으로 한 번씩`)}
    <div class="eve-figs">${topFigs.map((f) => figBlock(f.id, { meta: f, seg: false, star: false })).join('')}</div>
    ${sec('5', '서술 체크리스트', `★★★ ${topEs.length}문항 · 그림 + 예 + 왜`)}
    <ol class="eve-es">${topEs.map((e) => `<li><b>${esc(e.q)} <small class="muted">Ch${e.ch} · ${e.min}분</small></b><ul>${e.pts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${e.trap ? `<p class="eve-trap">함정: ${esc(e.trap)}</p>` : ''}</li>`).join('')}</ol>
    ${sec('6', '답안 규칙과 바로잡기', `${lbl} 바로잡기 ${fixes.length}개`)}
    <ol class="rl">${RULES.map(([b, t]) => `<li><div><b>${esc(b)}</b><span>${esc(t)}</span></div></li>`).join('')}</ol>
    <ol class="rl">${fixes.map(([b, t, ch]) => `<li><div><b>${esc(b)} <small class="muted">${ch}장</small></b><span>${esc(t)}</span></div></li>`).join('')}</ol>
    ${sec('7', '내 별표와 메모')}
    ${sCards.length + sFigs.length + sEs.length + memos.length ? '' : '<div class="empty">카드, 그림, 서술의 ★ 버튼을 누르거나 시험 대비 화면에 메모를 남기면 여기에 들어와요.</div>'}
    ${sCards.length ? `<ol class="eve-l">${sCards.map(ansCard).join('')}</ol>` : ''}
    ${sFigs.length ? `<p class="eve-sub">별표한 그림: ${sFigs.map((f) => `<a href="#figs:${f.id}">${esc(f.title)}</a>`).join(' · ')}</p>` : ''}
    ${sEs.length ? `<p class="eve-sub">별표한 서술: ${sEs.map((e) => `<a href="#essays:${e.id}">${esc(e.q)}</a>`).join(' · ')}</p>` : ''}
    ${memos.length ? `<ul class="eve-memo">${memos.map(([d, v]) => `<li><b>${dayLabel(d)}</b><span>${esc(v)}</span></li>`).join('')}</ul>` : ''}
  </div></div>${footer()}`;
}

/* ───────── 모의고사 ───────── */
const scopes = () => [...(hasPlan() ? [['plan', '내 범위']] : []), ['all', '전 범위'], ['15-17', '15–17장'], ['18-19', '18–19장'], ['19-20', '19–20장'], ['19-29', '19, 20, 24, 28, 29장'], ['20-29', '20, 24, 28, 29장'], ...CHAPTERS.map((c) => [String(c.n), `${c.n}장`])];
export function examPage() {
  const x = ui.exam;
  const hist = store.exams();
  if (!x) {
    const ms = planMocks();
    const mins = [[75, '75분'], [45, '45분'], [40, '40분'], [0, '시간 재지 않기']];
    const pm = planExam()?.min;
    if (pm && !mins.some(([v]) => v === pm)) mins.unshift([pm, `${pm}분`]);
    return `${ph('exam', 'Mock exam', '모의고사', '서술형 문항을 뽑아 실제 시험처럼 시간을 재고 써요. 다 쓰면 채점 포인트를 보며 스스로 채점해요. 빈칸은 0점, 뭐라도 쓰면 부분 점수예요.', [[ESSAYS.length, '문항 풀'], [hist.length, '지난 기록']])}
    <div class="page"><div class="wrap" style="max-width:900px">
      ${ms.length ? `<div class="grp-h" style="margin-top:0"><h2>정해 둔 날</h2><span class="tag">모의고사 날을 먼저 고정</span></div>${mockCards(todayStr())}` : ''}
      <div class="exam-set"><h3>범위</h3>${chipRow(scopes(), curScope(), 'x-scope')}
        <h3>문항 수와 시간</h3>${chipRow([[3, '3문항'], [4, '4문항'], [5, '5문항'], [6, '6문항']], ui.examN, 'x-n')}${chipRow(mins, curMin(), 'x-min')}
        <p class="hint-p" style="margin:0">★★★ 문항이 더 자주 뽑히고, 내 범위와 전 범위에서는 한 단원에서 2문항까지만 나와요. 계획보다 밀렸으면 <b>범위는 그대로 두고 문항 수만 줄여요</b>. 답은 그림 + 예 + 왜를 한 세트로.</p>
        <div class="btn-row" style="margin-top:4px"><button class="btn lg" type="button" data-act="x-start">시험 시작</button></div></div>
      ${hist.length ? `<div class="grp-h"><h2>지난 기록</h2></div><ul class="hist">${hist.map((h) => `<li>${dateStr(h.t)} · <b>${h.score}점</b> · ${h.ids.map((id) => 'Ch' + (ESSAY.get(id)?.ch ?? '?')).join(' ')}</li>`).join('')}</ul>` : ''}
    </div></div>${footer()}`;
  }
  const per = 100 / x.ids.length;
  const qs = x.ids.map((id, i) => {
    const e = ESSAY.get(id);
    const checks = x.checks[id] || [];
    const sc = x.graded ? Math.round((checks.length / e.pts.length) * per * 10) / 10 : null;
    return `<div class="exam-q" data-xq="${id}">
      <h3><span class="no">${i + 1}</span><span>${esc(e.q)}<small>${Math.round(per)}점 · 권장 ${e.min}분 · Ch${e.ch}</small></span></h3>
      <textarea class="es-draft" data-xdraft="${id}" placeholder="답안을 쓰세요"${x.graded ? ' readonly' : ''}>${esc(x.answers[id] || '')}</textarea>
      <p class="abbr" data-abbr="x:${id}" aria-live="polite"></p>
      ${x.graded ? `${setChecks(id, (x.sets || {})[id] || [], 'x-set')}<ol class="es-pts">${e.pts.map((p, j) => `<li><label><input type="checkbox" data-act="x-pt" data-id="${id}" data-i="${j}"${checks.includes(j) ? ' checked' : ''}><span>${esc(p)}</span></label></li>`).join('')}</ol>
        ${e.trap ? `<div class="box pit"><div class="bh">함정</div>${esc(e.trap)}</div>` : ''}<div class="exam-score"><span>이 문항</span><b>${sc}</b><span>/ ${Math.round(per)}</span></div>` : ''}
    </div>`;
  }).join('');
  const total = x.graded ? Math.round(x.ids.reduce((a, id) => a + ((x.checks[id] || []).length / ESSAY.get(id).pts.length) * per, 0)) : null;
  return `<section class="ph"><div class="wrap">
      <span class="ph-ico">${ICON.exam}</span>
      <div><span class="eyebrow">Mock exam</span>${x.graded ? `<p class="bigscore">${total}</p>` : '<h1>Exam</h1>'}<span class="ko">${x.graded ? '점 / 100' : `${x.ids.length}문항 · ${x.min ? x.min + '분' : '시간 제한 없음'}`}</span></div>
      <div><p>${x.graded ? '채점 포인트를 체크하면 점수가 바로 바뀌어요. 다 고르면 기록을 남겨 주세요.' : '답안을 다 쓰면 아래의 <b>제출하고 채점하기</b>를 눌러 주세요. 쓰는 동안은 다른 페이지로 가지 마세요.'}</p></div>
    </div></section>
    <div class="page"><div class="wrap" style="max-width:900px">${qs}
      <div class="btn-row">${x.graded ? `<button class="btn lg" type="button" data-act="x-save">기록 남기고 끝내기</button><button class="btn ghost lg" type="button" data-act="x-quit">기록 없이 닫기</button>` : `<button class="btn lg" type="button" data-act="x-submit">제출하고 채점하기</button><button class="btn ghost lg" type="button" data-act="x-quit">그만두기</button>`}</div>
    </div></div>${footer()}`;
}

const inScope = (e, scope) => {
  if (scope === 'all') return true;
  if (scope === 'plan') return essayIn(e);
  const m = /^(\d+)-(\d+)$/.exec(scope);
  return m ? e.ch >= +m[1] && e.ch <= +m[2] : e.ch === +scope;
};
export function pickExam(scope, n) {
  const pool = ESSAYS.filter((e) => inScope(e, scope));
  const weighted = [];
  pool.forEach((e) => { for (let i = 0; i < e.st * e.st; i++) weighted.push(e); });
  const picked = []; const perCh = {};
  for (const e of shuffle(weighted)) {
    if (picked.includes(e)) continue;
    if (['all', 'plan', '19-29'].includes(scope) && (perCh[e.ch] || 0) >= 2) continue;
    picked.push(e); perCh[e.ch] = (perCh[e.ch] || 0) + 1;
    if (picked.length >= n) break;
  }
  if (picked.length < n) for (const e of shuffle(pool)) { if (!picked.includes(e)) picked.push(e); if (picked.length >= n) break; }
  return picked.sort((a, b) => a.ch - b.ch).map((e) => e.id);
}

/* ───────── 오늘: 내 계획 · 날마다 할 조각 · 매일 하는 것 ───────── */
const KIND_KO = { review: '복습', mock: '모의고사', eve: '직전', exam: '시험' };
const resSym = (r) => (r ? MARK[r.last] ?? '✗' : '');
function qTally(kind, keys) {
  const t = { ok: 0, half: 0, no: 0, n: keys.length, done: 0 };
  keys.forEach((k) => { const r = store.q(kind, k); if (r && new Date(r.t).toDateString() === new Date().toDateString()) { t.done++; if (r.last === 1) t.ok++; else if (r.last === 0.5) t.half++; else t.no++; } });
  return t;
}
const tallyTxt = (t) => (t.done ? `○ ${t.ok} · △ ${t.half} · ✗ ${t.no}${t.done < t.n ? ` · 남음 ${t.n - t.done}` : ''}` : `${t.n}개 · 아직`);
const presetBtn = (m, cls = '') => `<a class="btn sm${cls}" href="#exam" data-act="x-preset" data-scope="plan" data-n="${m.n}" data-min="${m.min}">${m.n}문항 · ${m.min}분${cls ? '' : '으로 준비'} →</a>`;

function blockBody(b) {
  const cards = blockCards(b);
  const top = cards.filter((c) => c.st === 3 && store.card(c.id) !== 'done');
  const links = goLinks(b).map((l) => `<a class="chip" href="${l.href}">${esc(l.label)}</a>`).join('');
  const es = (b.es || []).map((id) => essayOf(id)).filter(Boolean);
  const figs = (b.figs || []).map((id) => FIGMETA.find((f) => f.id === id)).filter(Boolean);
  let acts = '';
  if (b.kind === 'mock') { const m = planMocks()[b.mock]; if (m) acts = presetBtn(m); }
  else if (b.kind === 'eve') acts = '<a class="btn sm" href="#eve">시험 직전 한 장 →</a>';
  else if (cards.length) acts = `${top.length ? `<button class="btn sm" type="button" data-act="draw" data-ids="${top.map((c) => c.id).join(',')}">★★★ 안 외운 것 ${top.length}장</button>` : ''}<button class="btn ghost sm" type="button" data-act="draw" data-ids="${cards.map((c) => c.id).join(',')}">카드 ${cards.length}장 뽑기</button>`;
  return `<h3>${esc(b.t)}</h3>
    ${links ? `<div class="blk-links">${links}</div>` : ''}
    ${es.length ? `<ul class="blk-es">${es.map((e) => `<li><a href="#essays:${e.id}"><span class="em">${e.min}분</span>${esc(e.q)}</a></li>`).join('')}</ul>` : ''}
    ${figs.length ? `<div class="blk-figs"><span class="lbl">그림</span>${figs.map((f) => `<a href="#figs:${f.id}">${esc(f.title)}</a>`).join('')}</div>` : ''}
    ${acts ? `<div class="blk-act">${acts}</div>` : ''}`;
}
function blockCard(b, i) {
  const can = b.kind !== 'exam';
  const done = can && blockDone(b);
  return `<article class="blk${b.kind ? ' k-' + b.kind : ''}${done ? ' done' : ''}">
    <div class="blk-side"><span class="blk-n">${String(i + 1).padStart(2, '0')}</span>${can ? `<label class="blk-ck" title="끝냄"><input type="checkbox" data-act="plan-done" data-k="${b.id}"${done ? ' checked' : ''}><span>끝냄</span></label>` : `<span class="blk-kind">${KIND_KO[b.kind] || ''}</span>`}</div>
    <div class="blk-b">${b.kind && KIND_KO[b.kind] && can ? `<span class="blk-tag">${KIND_KO[b.kind]}</span>` : ''}${blockBody(b)}</div>
  </article>`;
}

function routinePanel(real) {
  const nk = dailySet(real, 'num'), mk = dailySet(real, 'name');
  const tn = qTally('num', nk), tm = qTally('name', mk);
  const miss = todayMisses();
  const missN = miss.cards.length + miss.cloze.length + miss.tables.length + miss.figs.length + miss.num.length + miss.name.length;
  const ck = (k) => `<label class="blk-ck" title="오늘 끝냄"><input type="checkbox" data-act="plan-done" data-k="${routineKey(real, k)}"${store.planDone(routineKey(real, k)) ? ' checked' : ''}><span>끝냄</span></label>`;
  const acts = {
    num: `<button class="btn sm" type="button" data-act="drill" data-kind="num">숫자 8개</button><button class="btn sm" type="button" data-act="drill" data-kind="name">이름 8개</button><p class="rt-res">숫자 ${tallyTxt(tn)}<br>이름 ${tallyTxt(tm)}</p>`,
    ten: `<button class="btn sm" type="button" data-act="ten">10분 복습 시작</button><p class="rt-res">오늘 조각에서 틀린 것 → 헷갈린 것 → ★★★ 순으로 10장, 10분 타이머</p>`,
    recall: `<a class="btn sm" href="#recall">오늘 틀린 것 ${missN}개 →</a><p class="rt-res">${missN ? '맞히면 목록에서 빠져요.' : '아직 오늘 틀린 것이 없어요.'}</p>`,
  };
  return `<div class="rt">${ROUTINE.map((r, j) => `<div class="rt-i${store.planDone(routineKey(real, r.k)) ? ' done' : ''}"><div class="rt-h"><span class="rt-n">${j + 1}</span><b>${esc(r.t)}</b>${ck(r.k)}</div><p>${esc(r.d)}</p><div class="rt-a">${acts[r.k]}</div></div>`).join('')}</div>`;
}

function mockCards(real) {
  const ms = planMocks();
  if (!ms.length) return `<div class="empty">${hasPlan() ? '모의고사 날이 없어요. <a href="#prep:plan-set">계획 바꾸기</a>에서 <b>모의고사 날 넣기</b>를 켜면 시험 전날(기간이 8일 이상이면 3일 전에도) 들어가요.' : '계획을 만들면 시험 전날(기간이 8일 이상이면 3일 전에도) 모의고사 날이 들어가요.'}</div>`;
  return `<div class="mk-list">${ms.map((m) => { const left = daysBetween(real, m.d); const hist = store.exams().find((h) => new Date(h.t).toDateString() === new Date(m.d.replace(/-/g, '/')).toDateString()); return `<div class="mkc${left === 0 ? ' now' : left < 0 ? ' past' : ''}"><span class="mkc-d">${dayLabel(m.d)}</span><b>${esc(m.ko)}</b><span>${esc(m.note)}</span><span class="mkc-l">${left > 0 ? `${left}일 뒤` : left === 0 ? '오늘' : hist ? `${hist.score}점` : '지남'}</span>${presetBtn(m, left === 0 ? ' ' : ' ghost')}</div>`; }).join('')}</div>`;
}

/* 계획 만들기 · 바꾸기: 기간과 범위(고른 절이 곧 범위) */
function planForm(open) {
  const p = plan();
  const c = p?.cfg;
  const real = todayStr();
  const v = c || { name: '', start: real, end: addDays(real, 14), at: '', min: 75, sel: defaultSel(), mocks: true };
  const sel = new Set(v.sel);
  const nDays = daysBetween(v.start, v.end) + 1;
  const chs = COURSES.map((co) => `<div class="ps-course"><span class="ps-co">${esc(co.ko)}</span><div class="ps-chs">${co.chs.map((n) => {
    const ss = ALL_SECS.filter((x) => x.n === n);
    const k = ss.filter((x) => sel.has(x.key)).length;
    return `<div class="ps-ch" style="${palStyle(n)}">
      <div class="ps-ch-h"><label class="ps-chk"><input type="checkbox" data-act="ps-ch"${k === ss.length ? ' checked' : ''}${k && k < ss.length ? ' data-mixed="1"' : ''}><span class="n">${n}</span><b>${esc(CH.get(n).ko)}</b></label><button class="ps-more" type="button" data-act="ps-open" aria-expanded="false" title="절마다 고르기"><span class="ps-k">${k}/${ss.length}</span>절 ▾</button></div>
      <div class="ps-secs" hidden>${ss.map((x) => `<label><input type="checkbox" name="sel" value="${x.key}"${sel.has(x.key) ? ' checked' : ''}><span class="k">${esc(x.s.k)}</span><span>${esc(x.s.title)}${x.s.after ? ' <small>수업 전</small>' : ''}</span></label>`).join('')}</div>
    </div>`;
  }).join('')}</div></div>`).join('');
  const sum = p ? `${esc(p.exam.ko)} · ${dayLabel(c.start, true)}–${dayLabel(p.exam.d, true)} · ${chRanges(p.chs)} · 절 ${p.secs.length}개` : '시험 날과 범위를 고르면 날마다 할 조각이 나와요.';
  return `<details class="plan-set" id="plan-set"${open ? ' open' : ''}>
    <summary><span class="ps-ic">${ICON.today}</span><b>${p ? '계획 바꾸기' : '계획 만들기'}</b><span class="ps-sum">${sum}</span></summary>
    <form class="ps-form" novalidate>
      <div class="ps-row">
        <label class="ps-f wide"><span>시험 이름</span><input name="name" type="text" maxlength="30" autocomplete="off" placeholder="예: 생화학2 기말고사" value="${esc(v.name || '')}"></label>
        <label class="ps-f"><span>시작하는 날</span><input name="start" type="date" value="${v.start}" required></label>
        <label class="ps-f"><span>시험 날</span><input name="end" type="date" value="${v.end}" required></label>
        <label class="ps-f"><span>시각 <small>없어도 돼요</small></span><input name="at" type="time" value="${esc(v.at || '')}"></label>
        <label class="ps-f"><span>시험 시간 <small>분</small></span><input name="min" type="number" min="0" max="300" step="5" inputmode="numeric" value="${v.min ?? 75}"></label>
      </div>
      <div class="ps-scope">
        <div class="ps-h"><b>범위</b><span class="ps-count" aria-live="polite">절 ${sel.size}개 · ${nDays > 0 ? `${nDays}일` : '날짜를 확인해 주세요'}</span><span class="grow"></span><button class="chip" type="button" data-act="ps-all">모두 넣기</button><button class="chip" type="button" data-act="ps-none">모두 빼기</button></div>
        <p class="hint-p">단원을 통째로 넣거나 빼고, <b>절 ▾</b>을 눌러 절마다 고를 수 있어요. 고른 절만 날마다 나누고, 숫자, 이름, 모의고사, 시험 직전 한 장도 이 범위에서 나와요.</p>
        ${chs}
      </div>
      <label class="ps-opt"><input type="checkbox" name="mocks"${v.mocks !== false ? ' checked' : ''}><span><b>모의고사 날 넣기</b> 시험 전날 실전, 기간이 8일 이상이면 3일 전에 미니(3문항 · 45분)도</span></label>
      <div class="ps-act"><button class="btn" type="submit">${p ? '이대로 다시 나누기' : '계획 만들기'}</button>${p ? '<button class="btn ghost" type="button" data-act="ps-clear">계획 삭제</button>' : ''}<p class="ps-msg" role="status" aria-live="polite"></p></div>
      ${p ? '<p class="hint-p" style="margin:0">다시 나누어도 같은 절을 끝낸 표시는 그대로 남아요.</p>' : ''}
    </form>
  </details>`;
}

const quickRow = () => `<div class="td-q"><button class="chip" type="button" data-act="drill" data-kind="num">숫자 8개</button><button class="chip" type="button" data-act="drill" data-kind="name">이름 8개</button><button class="chip" type="button" data-act="ten">10분 복습</button><a class="chip" href="#recall">자기 전 리콜</a></div>`;

export function prepBand() {
  const real = todayStr();
  const p = plan();
  if (!p) {
    return `<section class="today-band" id="today-band"><div class="wrap"><div class="td-in">
    <a class="td-d" href="#prep:plan-set"><span class="eyebrow">Exam prep</span><b>Plan</b><small>시험 날과 범위 고르기</small></a>
    <div class="td-main"><h3>시험 날과 범위를 고르면 날마다 할 조각이 나와요</h3>
      <p class="td-note">고른 절을 앞에서부터 나누고, 끝쪽에는 처음부터 복습, 모의고사, 시험 직전 한 장을 넣어요. 숫자, 이름, 모의고사도 그 범위에서 나와요.</p></div>
    <div class="td-r"><a class="pill ink" href="#prep:plan-set">계획 만들기 →</a>${quickRow()}</div>
  </div></div></section>`;
  }
  const x = p.exam;
  const d = clampDay(real);
  const day = planDay(d);
  const left = daysLeft(real);
  const lag = lagging(d);
  const pg = dayProgress(d);
  const after = real > x.d;
  return `<section class="today-band" id="today-band"><div class="wrap"><div class="td-in">
    <a class="td-d" href="#prep"><span class="eyebrow">Exam prep</span><b>${dLabel(left)}</b><small>${esc(x.ko)} · ${dayLabel(x.d)}${x.at ? ' ' + esc(x.at) : ''}</small></a>
    <div class="td-main"><h3>${after ? '시험이 끝났어요' : `${dayLabel(d)}${d === real ? ' 오늘' : ''} 할 조각<span>${pg.done}/${pg.n}</span>`}</h3>
      ${after ? '<p class="td-note">다음 시험이 있으면 날짜와 범위를 새로 골라 주세요. <a href="#prep:plan-set">새 계획 →</a></p>' : `<ol>${day.blocks.map((b) => { const l = goLinks(b)[0]; return `<li class="${blockDone(b) ? 'done' : ''}${b.kind ? ' k-' + b.kind : ''}">${l ? `<a href="${l.href}">${esc(b.t)}</a>` : esc(b.t)}</li>`; }).join('')}</ol>`}
      ${lag.length && !after ? `<p class="td-lag"><b>밀린 조각 ${lag.length}개</b> 범위는 그대로, 문제 수만 줄여서 → <a href="#prep:lag">밀린 조각 보기</a></p>` : ''}</div>
    <div class="td-r"><a class="pill ink" href="#prep">시험 대비 →</a>${quickRow()}</div>
  </div></div></section>`;
}

function sidePanel(real, p) {
  const x = p?.exam;
  return `<div class="grp-h"><h2>매일 하는 것</h2><span class="tag">${dayLabel(real, true)}</span></div>
        ${routinePanel(real)}
        ${p ? `<div class="grp-h"><h2>모의고사 날</h2><span class="tag">미리 정해 둠</span></div>${mockCards(real)}` : ''}
        <div class="grp-h"><h2>메모</h2><span class="tag">시험 직전 한 장에 들어가요</span></div>
        <textarea class="memo" data-memo="${real}" placeholder="오늘 헷갈린 것, 시험장에 들고 갈 한 줄 (이 브라우저에만 저장)">${esc(store.memo(real))}</textarea>
        <a class="eve-link" href="#eve"><span>${ICON.moon}</span><b>시험 직전 한 장</b><small>${x ? `${dayLabel(addDays(x.d, -1), true)} 밤에 만들고` : '시험 전날 밤에 만들고'}, 시험 날 아침엔 이것만</small></a>`;
}

export function prepPage() {
  const real = todayStr();
  const p = plan();
  if (!p) {
    return `${ph('today', 'Exam prep', `시험 대비 · 오늘 ${dayLabel(real)}`, '시험 날과 범위를 고르면 날마다 할 조각이 나와요. 고른 절을 앞에서부터 나누고, 끝쪽에는 처음부터 복습, 모의고사, 시험 직전 한 장을 넣어요. 매일 하는 것(숫자와 이름 5분, 하루 끝 10분 복습, 자기 전 리콜)은 계획 없이도 바로 할 수 있어요.', [['Plan', '아직 계획 없음'], [ALL_SECS.length, '고를 수 있는 절'], [CHAPTERS.length, '단원']], 'Plan')}
  <div class="page"><div class="wrap">
    <div class="td-grid">
      <div class="td-col">${planForm(true)}</div>
      <div class="td-col side">${sidePanel(real, null)}</div>
    </div>
  </div></div>${footer()}`;
  }
  const x = p.exam;
  const d = ui.planDay && planDay(ui.planDay) ? ui.planDay : clampDay(real);
  const day = planDay(d);
  const left = daysLeft(real);
  const lag = d === clampDay(real) ? lagging(d) : [];
  const pg = dayProgress(d);
  const after = real > x.d;
  const mockDays = new Set(p.mocks.map((m) => m.d));
  const chips = `<div class="days" role="group" aria-label="날짜">${p.days.map((y) => { const q = dayProgress(y.d); const rev = y.blocks.length && y.blocks.every((b) => b.kind === 'review'); const cls = [y.d === real ? 'is-today' : '', y.d < real ? 'is-past' : '', q.n && q.done === q.n ? 'is-done' : '', rev ? 'is-rev' : '', mockDays.has(y.d) ? 'is-mock' : '', y.d === x.d ? 'is-exam' : ''].filter(Boolean).join(' '); return `<button class="day ${cls}" type="button" data-act="plan-day" data-v="${y.d}" aria-pressed="${y.d === d}"><span class="dd">${dayLabel(y.d, true)}</span><span class="dw">${dayLabel(y.d).slice(-2, -1)}</span><i style="width:${q.n ? Math.round((q.done / q.n) * 100) : 0}%"></i></button>`; }).join('')}</div>`;
  return `${ph('today', 'Exam prep', `시험 대비 · 오늘 ${dayLabel(real)}`, `고른 범위를 날마다 나눈 조각과, 매일 짧게 하는 것(숫자와 이름 5분, 하루 끝 10분 복습, 자기 전 리콜)을 한 화면에 모았어요. 계획보다 밀리면 범위를 건너뛰지 않고 <b>문제 수만 줄여요</b>.`, [[dLabel(left), `${esc(x.ko)}까지`], [`${pg.done}/${pg.n}`, `${dayLabel(d, true)} 조각`], [lagging(clampDay(real)).length, '밀린 조각']], 'Plan')}
  <div class="page"><div class="wrap">
    ${after ? '<div class="box note td-after"><div class="bh">시험이 끝났어요</div>다음 시험이 있으면 아래 <b>계획 바꾸기</b>에서 날짜와 범위를 새로 골라 주세요.</div>' : ''}
    ${planForm(after)}
    ${chips}
    <div class="td-grid">
      <div class="td-col">
        <div class="grp-h"><h2>${dayLabel(d)}${d === real ? ' 오늘' : ''} 할 조각</h2>${day.note ? `<span class="tag">${esc(day.note)}</span>` : ''}</div>
        <div class="blks">${day.blocks.map((b, i) => blockCard(b, i)).join('') || '<div class="empty">이 날은 할 조각이 없어요.</div>'}</div>
        ${lag.length ? `<div class="lag" id="lag"><div class="grp-h"><span class="n">${lag.length}</span><h2>밀린 조각</h2></div>
          <p class="hint-p">밀리면 <b>범위는 그대로</b> 두고 문제 수를 줄여요. 조각마다 ★★★ 안 외운 카드와 서술 1개만 하고 끝냄을 눌러 주세요.</p>
          ${lag.map((y) => `<article class="blk lagged"><div class="blk-side"><span class="blk-n">${dayLabel(y.d, true)}</span><label class="blk-ck" title="끝냄"><input type="checkbox" data-act="plan-done" data-k="${y.b.id}"><span>끝냄</span></label></div>
            <div class="blk-b"><h3>${esc(y.b.t)}</h3><div class="blk-act">${y.top.length ? `<button class="btn sm" type="button" data-act="draw" data-ids="${y.top.map((c) => c.id).join(',')}">★★★만 ${y.top.length}장</button>` : '<span class="muted" style="font-size:13px">★★★ 카드는 다 외웠어요</span>'}${y.es ? `<a class="btn ghost sm" href="#essays:${y.es}">서술 1개: ${esc(essayOf(y.es)?.q.slice(0, 26) || '')}…</a>` : ''}${goLinks(y.b).slice(0, 1).map((l) => `<a class="btn ghost sm" href="${l.href}">${/^#ch\d+:/.test(l.href) ? '절로' : '바로 가기'} →</a>`).join('')}</div></div></article>`).join('')}</div>` : ''}
      </div>
      <div class="td-col side">${sidePanel(real, p)}</div>
    </div>
  </div></div>${footer()}`;
}

/* ───────── 자기 전 리콜 · 오답노트 ───────── */
function reviewNav(cur) {
  return `<div class="chips" role="group"><span class="lbl">보기</span>${[['review', '전체 오답'], ['recall', '오늘 틀린 것'], ['review:weak', '두 번 이상 막힌 것'], ['review:cover', '범위 전체 점검']].map(([h, t]) => `<a class="chip" href="#${h}" aria-pressed="${h === cur}">${t}</a>`).join('')}</div>`;
}
function qList(kind, items) {
  return `<ol class="rl qmiss">${items.map(({ key, r }) => { const x = kind === 'num' ? numByKey(key) : nameByKey(key); if (!x) return ''; return kind === 'num' ? `<li><div><b>${resSym(r)} ${esc(x.q)}</b><button class="hide-x" type="button" data-act="peek" title="눌러서 답 보기">${esc(x.a)} ${esc(x.unit)}</button></div></li>` : `<li><div><b>${resSym(r)} ${esc(x.card.q)}</b><span class="qline">${qLine(x.line, x.ti)}</span><button class="hide-x" type="button" data-act="peek" title="눌러서 답 보기">${esc(x.a[0])}</button></div></li>`; }).join('')}</ol>`;
}
export function recallPage() {
  const m = todayMisses();
  const cz = m.cloze.length + m.tables.length;
  const n = m.cards.length + cz + m.figs.length + m.num.length + m.name.length;
  return `${ph('review', 'Recall', '자기 전 리콜 · 오늘 틀린 것만', '오늘 ✗ 다시나 △ 헷갈림을 누른 카드와, 처음에 틀린 빈칸, 그림 칸, 숫자, 이름만 모았어요. 다시 맞히면 목록에서 빠져요.', [[n, '오늘 틀린 것'], [m.cards.length, '카드'], [cz, '빈칸']], 'Before bed')}
  <div class="page"><div class="wrap">${reviewNav('recall')}
    ${n ? '' : '<div class="empty">오늘 틀린 것이 없어요.</div>'}
    ${m.cards.length ? `<div class="grp-h"><span class="n">${m.cards.length}</span><h2>다시나 헷갈림을 누른 카드</h2><button class="btn sm" type="button" data-act="draw" data-ids="${m.cards.map((c) => c.id).join(',')}">이것만 뽑기</button></div><div class="list two hide-ans">${m.cards.map((c) => chkCard(c, { where: true })).join('')}</div>` : ''}
    ${cz ? `<div class="grp-h"><span class="n">${cz}</span><h2>처음에 틀린 빈칸</h2></div>${m.tables.map((t) => tableBlock(t, 'cloze')).join('')}<div class="list two">${m.cloze.map((c) => clozeItem(c)).join('')}</div>` : ''}
    ${m.figs.length ? `<div class="grp-h"><span class="n">${m.figs.length}</span><h2>그림에서 틀린 칸</h2></div>${m.figs.map((f) => figBlock(f.id, { drill: true, meta: f })).join('')}` : ''}
    ${m.num.length ? `<div class="grp-h"><span class="n">${m.num.length}</span><h2>틀린 숫자</h2><button class="btn sm" type="button" data-act="drill" data-kind="num" data-keys="${m.num.map((x) => x.key).join(',')}">이것만 다시</button></div>${qList('num', m.num)}` : ''}
    ${m.name.length ? `<div class="grp-h"><span class="n">${m.name.length}</span><h2>틀린 이름</h2><button class="btn sm" type="button" data-act="drill" data-kind="name" data-keys="${m.name.map((x) => x.key).join(',')}">이것만 다시</button></div>${qList('name', m.name)}` : ''}
  </div></div>${footer()}`;
}

export function weakBlock(list) {
  if (!list.length) return '<div class="empty">아직 두 번 이상 막힌 것이 없어요. 처음에 틀리거나 힌트를 보고서야 맞힌 것이 두 번 쌓이면 여기로 와요.</div>';
  const cards = list.filter((x) => x.kind === 'card');
  return `<ol class="rl weak">${list.slice(0, 40).map((x) => {
    if (x.kind === 'card') return `<li><div><b><a href="#ch${x.card.ch}:${x.card.id}">${esc(x.card.q)}</a> <small class="muted">${x.card.ch}장 · ${x.n}번</small></b><span class="ans-mini">${fmt(x.card.a, 'note')}</span></div></li>`;
    if (x.kind === 'table') return `<li><div><b><a href="#ch${x.table.ch}:${x.table.anchor}">표: ${esc(x.table.title)}</a> <small class="muted">${x.n}번</small></b></div></li>`;
    if (x.kind === 'fig') return `<li><div><b><a href="#figs:${x.fig.id}">그림: ${esc(x.fig.title)}</a> <small class="muted">${x.n}번</small></b>${x.r.miss?.length ? `<span>틀린 번호: ${x.r.miss.map((mm) => `${mm[0]} ${esc(mm[1])}`).join(' · ')}</span>` : ''}</div></li>`;
    if (x.kind === 'num') return `<li><div><b>숫자: ${esc(x.num.q)} <small class="muted">${x.n}번</small></b><span>${esc(x.num.a)} ${esc(x.num.unit)}</span></div></li>`;
    return `<li><div><b>이름: ${esc(x.name.card.q)} <small class="muted">${x.n}번</small></b><span class="qline">${qLine(x.name.line, x.name.ti)} <span class="q-ans">${esc(x.name.a[0])}</span></span></div></li>`;
  }).join('')}</ol>${cards.length ? `<div class="btn-row" style="margin-top:10px"><button class="btn sm" type="button" data-act="draw" data-ids="${cards.map((x) => x.id).join(',')}">막힌 카드 ${cards.length}장 뽑기</button></div>` : ''}`;
}
function coverBlock() {
  return coverage().map(({ c, rows }) => `<div class="cov" style="${palStyle(c.n)}">
    <div class="cov-h"><span class="n">${c.n}</span><h3>${esc(c.ko)}</h3><a class="chip" href="#${c.id}-cloze">빈칸으로</a></div>
    <div class="tb-scroll"><table class="cov-t"><thead><tr><th>절</th><th>카드</th><th>○</th><th>△</th><th>✗</th><th>아직</th><th></th></tr></thead><tbody>${rows.map((r) => `<tr class="${r.done === r.n ? 'all' : r.none === r.n ? 'none' : ''}"><td><a href="#${c.id}:${r.s.anchor}"><span class="k">${esc(r.s.k)}</span>${esc(r.s.title)}</a></td><td>${r.n}${r.top ? ` <small>★★★ ${r.top}</small>` : ''}</td><td>${r.done || ''}</td><td>${r.half || ''}</td><td>${r.again || ''}</td><td>${r.none || ''}</td><td>${r.left.length ? `<button class="btn ghost sm" type="button" data-act="draw" data-ids="${r.left.join(',')}" title="안 외운 카드를 ★ 높은 것부터">남은 ${r.left.length}${r.top3 ? `<span class="b3"> · ★★★ ${r.top3}</span>` : ''}</button>` : '<span class="ok-dot" title="모두 외움">✓</span>'}</td></tr>`).join('')}</tbody></table></div>
  </div>`).join('');
}

export function notFound() {
  return `<section class="notfound"><div class="wrap"><p class="bigscore">404</p><p class="h-giant" style="font-size:44px;margin:10px 0 18px">Not here</p><p>없는 주소예요.</p><a class="pill ink" href="#home">처음으로 →</a></div></section>${footer()}`;
}

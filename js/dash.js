/* 대시보드: 내 공부를 한 화면에. 로그인하면 이 화면이 뜬다. 로그인 전에도 이 브라우저의 기록으로 보인다.
   가입 화면(#signup)도 여기 있다. */
import { esc, pct } from './util.js';
import { store } from './store.js';
import { ICON } from './doodles.js';
import { CHAPTERS, CARDS, TABLES, FIGMETA, ESSAYS, NUMBERS } from './data.js';
import { ph, palStyle, footer, weakBlock, SHORT, policyNote } from './pages.js';
import { todayStr, dayLabel, daysLeft, dLabel, planDay, clampDay, dayProgress, lagging, weakItems, routineKey, ymd, blockDone, goLinks } from './method.js';
import { plan, chRanges } from './planner.js';
import { ROUTINE } from './data/plan.js';
import { acct, providerName, mainHref } from './account.js';

const WD = ['일', '월', '화', '수', '목', '금', '토'];
/* '으로' · '로': 받침이 있으면(ㄹ 빼고) 으로 */
const ro = (w) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 && c % 28 !== 8 ? '으로' : '로'; };

/* 날마다 푼 횟수: 남긴 횟수(days)가 있으면 그것, 그 전 날은 기록에 남은 시각으로 센다 */
function activity(nDays = 84) {
  const log = store.days();
  const seen = {};
  const add = (t) => { if (t > 0) { const k = ymd(new Date(t)); seen[k] = (seen[k] || 0) + 1; } };
  CARDS.forEach((c) => { add(store.cardT(c.id)); add(store.cloze(c.id)?.t); });
  TABLES.forEach((t) => add(store.cloze(t.id)?.t));
  FIGMETA.forEach((f) => add(store.fig(f.id)?.t));
  ['num', 'name'].forEach((k) => Object.values(store.qAll(k)).forEach((r) => add(r?.t)));
  Object.values(store.planAll()).forEach(add);
  store.exams().forEach((e) => add(e.t));
  const out = [];
  const end = new Date();
  for (let i = nDays - 1; i >= 0; i--) {
    const d = new Date(end.getFullYear(), end.getMonth(), end.getDate() - i);
    const k = ymd(d);
    out.push({ d: k, wd: d.getDay(), n: Math.max(log[k] || 0, seen[k] || 0) });
  }
  return out;
}
function streakOf(act) {
  let i = act.length - 1;
  if (act[i] && !act[i].n) i--; // 오늘은 아직 안 했어도 끊긴 것은 아니다
  let n = 0;
  for (; i >= 0 && act[i].n; i--) n++;
  return n;
}

/* 로그인 단추 글: 제공자가 정한 이름(구글 'Google 계정으로 로그인', 카카오 '카카오 로그인') */
const LOGIN_LABEL = { google: 'Google 계정으로 로그인', kakao: '카카오 로그인' };
const loginLabel = (p) => LOGIN_LABEL[p] || `${providerName(p)}${ro(providerName(p))} 로그인`;
/* 켜진 제공자의 로그인 버튼(대시보드 칸과 머리의 로그인 창) */
export function loginButtons(providers) {
  return providers.length
    ? `<div class="login-btns">${providers.map((p) => `<button class="btn-login login-${esc(p)}" type="button" data-act="login" data-p="${esc(p)}">${esc(loginLabel(p))}</button>`).join('')}</div>`
    : '<span class="muted">아직 켜진 로그인 방법이 없어요.</span>';
}

function acctPanel() {
  const a = acct();
  if (a.avail === null) return `<div class="dp dp-acct span2"><p class="muted">로그인 확인 중…</p></div>`;
  if (!a.avail) {
    const away = a.away ? ` 로그인은 <a href="${esc(mainHref())}">주 주소</a>에서 돼요. 여기서 쌓은 기록은 맨 아래 <b>기록 파일로 저장</b>을 누른 뒤 주 주소에서 <b>기록 불러오기</b>로 옮겨 주세요.` : ` 다른 기기로 옮기려면 맨 아래 <b>기록 파일로 저장</b>과 <b>기록 불러오기</b>를 써 주세요.`;
    return `<div class="dp dp-acct span2"><div class="dp-h"><span class="eyebrow">Record</span><h3>이 브라우저의 기록</h3></div>
      <p class="dp-note">${a.away ? '이 주소(GitHub Pages 사본)에서는' : '여기서는'} 로그인 없이 이 브라우저에만 기록이 남아요.${away}</p></div>`;
  }
  if (!a.user) {
    const btns = loginButtons(a.providers);
    return `<div class="dp dp-acct span2"><div class="dp-h"><span class="eyebrow">Log in</span><h3>로그인하면 기록이 따라와요</h3></div>
      <p class="dp-note">로그인하면 이 브라우저의 기록과 계정의 기록을 합쳐서, 다른 기기에서도 이어서 공부할 수 있어요. 이메일이나 이름은 받지 않고, 로그인 제공자의 회원 번호만 같은 사람인지 확인하는 데 써요. <a href="privacy.html">개인정보 처리방침</a></p>
      ${policyNote()}${btns}</div>`;
  }
  const u = a.user;
  const st = a.sync === 'saving' ? '저장 중…' : a.sync === 'saved' ? `저장됨 · ${new Date(a.at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}` : a.sync === 'error' ? '저장 못 함 · 잠시 뒤 다시' : '';
  return `<div class="dp dp-acct span2 is-in"><div class="dp-me"><span class="me-av" aria-hidden="true">${esc((u.name || '나').slice(0, 1))}</span>
      <div><span class="eyebrow">Signed in</span><h3>${esc(u.name || '나')}의 공부</h3><p class="dp-note">${(u.providers || []).map((p) => esc(providerName(p))).join(' · ')}${ro(providerName((u.providers || []).slice(-1)[0] || ''))} 로그인 · <span class="sync-st${a.sync === 'error' ? ' bad' : ''}" aria-live="polite">${st}</span></p></div></div>
    <div class="dp-acts"><button class="btn ghost sm" type="button" data-act="sync-now">지금 동기화</button><button class="btn ghost sm" type="button" data-act="logout">로그아웃</button>
      <details class="dp-more"><summary>계정</summary><div class="dp-more-in">
        <form class="name-form"><label><span>이름</span><input name="name" maxlength="20" value="${esc(u.name || '')}" placeholder="대시보드에 보일 이름"></label><button class="btn sm" type="submit">바꾸기</button></form>
        <button class="linkish" type="button" data-act="logout-wipe">로그아웃하고 이 기기 기록도 삭제</button>
        <button class="linkish danger" type="button" data-act="acct-delete">계정과 서버의 기록 삭제</button>
      </div></details></div>${policyNote()}</div>`;
}

function prepPanel(real) {
  const p = plan();
  if (!p) {
    return `<div class="dp dp-prep"><div class="dp-h"><span class="eyebrow">Exam prep</span><h3>시험 대비</h3></div>
      <p class="dp-note">시험 날과 범위를 고르면 날마다 할 조각이 나와요.</p>
      <a class="pill ink" href="#prep:plan-set">계획 만들기 →</a></div>`;
  }
  const x = p.exam;
  const left = daysLeft(real);
  const d = clampDay(real);
  const day = planDay(d);
  const pg = dayProgress(d);
  const all = p.days.flatMap((y) => y.blocks.filter((b) => b.kind !== 'exam'));
  const done = all.filter(blockDone).length;
  const due = p.days.filter((y) => y.d < real).flatMap((y) => y.blocks.filter((b) => !['exam', 'mock', 'eve'].includes(b.kind)));
  const late = lagging(d).length;
  return `<div class="dp dp-prep"><div class="dp-h"><span class="eyebrow">Exam prep</span><h3>${esc(x.ko)}</h3><span class="tag">${dayLabel(x.d)}${x.at ? ' ' + esc(x.at) : ''}</span></div>
    <div class="dp-big"><b>${dLabel(left)}</b><span>${chRanges(p.chs)} · 절 ${p.secs.length}개</span></div>
    <div class="dp-bar" title="끝낸 조각"><i style="width:${pct(done, all.length)}%"></i></div>
    <p class="dp-note">끝낸 조각 <b>${done}</b> / ${all.length}${due.length ? ` · 지난 날 것 중 ${late ? `<b class="warn">${late}개 밀림</b>` : '밀린 것 없음'}` : ''}</p>
    ${real <= x.d ? `<h4 class="dp-sub">${dayLabel(d)}${d === real ? ' 오늘' : ''} 할 조각 <span>${pg.done}/${pg.n}</span></h4>
    <ol class="dp-todo">${day.blocks.slice(0, 5).map((b) => { const l = goLinks(b)[0]; return `<li class="${blockDone(b) ? 'done' : ''}">${l ? `<a href="${l.href}">${esc(b.t)}</a>` : esc(b.t)}</li>`; }).join('')}</ol>` : '<p class="dp-note">시험이 끝났어요. 다음 시험이 있으면 계획을 새로 만들어 주세요.</p>'}
    <div class="btn-row" style="margin:6px 0 0"><a class="btn sm" href="#prep">시험 대비 →</a><a class="btn ghost sm" href="#eve">시험 직전 한 장</a></div></div>`;
}

function todayPanel(act) {
  const real = ymd(new Date());
  const t = act[act.length - 1]?.n || 0;
  const isT = (x) => x > 0 && ymd(new Date(x)) === real;
  const cards = CARDS.filter((c) => isT(store.cardT(c.id))).length;
  const cz = [...CARDS, ...TABLES].filter((c) => isT(store.cloze(c.id)?.t)).length;
  const figs = FIGMETA.filter((f) => isT(store.fig(f.id)?.t)).length;
  const qs = ['num', 'name'].reduce((a, k) => a + Object.values(store.qAll(k)).filter((r) => isT(r?.t)).length, 0);
  const rt = ROUTINE.filter((r) => store.planDone(routineKey(todayStr(), r.k))).length;
  return `<div class="dp dp-today"><div class="dp-h"><span class="eyebrow">Today</span><h3>오늘 한 것</h3><span class="tag">${dayLabel(real, true)}</span></div>
    <div class="dp-nums">
      <a href="#cards"><b>${cards}</b><span>카드</span></a><a href="#cloze"><b>${cz}</b><span>빈칸</span></a>
      <a href="#figs"><b>${figs}</b><span>그림</span></a><a href="#numbers"><b>${qs}</b><span>숫자와 이름</span></a>
    </div>
    <p class="dp-note">매일 하는 것 <b>${rt}</b> / ${ROUTINE.length} · 오늘 푼 횟수 <b>${t}</b></p>
    <div class="btn-row" style="margin:0"><button class="btn sm" type="button" data-act="drill" data-kind="num">숫자 8개</button><button class="btn ghost sm" type="button" data-act="ten">10분 복습</button><a class="btn ghost sm" href="#recall">자기 전 리콜</a></div></div>`;
}

function heatPanel(act) {
  const max = Math.max(1, ...act.map((x) => x.n));
  const lv = (n) => (n <= 0 ? 0 : n < max * 0.25 ? 1 : n < max * 0.5 ? 2 : n < max * 0.8 ? 3 : 4);
  const total = act.reduce((a, x) => a + x.n, 0);
  const days = act.filter((x) => x.n).length;
  const st = streakOf(act);
  const pad = act[0].wd; // 첫 칸을 그 주의 요일 자리에
  return `<div class="dp dp-heat"><div class="dp-h"><span class="eyebrow">12 weeks</span><h3>최근 12주</h3><span class="tag">${st ? `${st}일째 이어서` : '이어진 날 없음'}</span></div>
    <div class="heat" role="img" aria-label="최근 ${act.length}일 동안 ${days}일 공부, 모두 ${total}번 풀었어요">
      <div class="heat-wd" aria-hidden="true">${WD.map((w) => `<span>${w}</span>`).join('')}</div>
      <div class="heat-g">${'<i class="pad"></i>'.repeat(pad)}${act.map((x) => `<i class="l${lv(x.n)}${x.d === ymd(new Date()) ? ' now' : ''}" title="${dayLabel(x.d)} · ${x.n}번"></i>`).join('')}</div>
    </div>
    <p class="dp-note">${act.length}일 중 <b>${days}</b>일 · 모두 <b>${total}</b>번 <span class="heat-key" aria-hidden="true">적음 <i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> 많음</span></p></div>`;
}

function chPanel() {
  const rows = CHAPTERS.map((c) => {
    const cs = CARDS.filter((x) => x.ch === c.n);
    const done = cs.filter((x) => store.card(x.id) === 'done').length;
    const czIds = [...cs.filter((x) => x.cloze).map((x) => x.id), ...TABLES.filter((t) => t.ch === c.n).map((t) => t.id)];
    const czOk = czIds.filter((id) => store.cloze(id)?.last === 1).length;
    const fs = FIGMETA.filter((f) => f.ch === c.n);
    const fT = fs.filter((f) => store.fig(f.id)).length;
    return `<a class="dch" href="#${c.id}" style="${palStyle(c.n)}" title="${esc(c.ko)}: 외운 카드 ${done}/${cs.length} · 맞힌 빈칸 ${czOk}/${czIds.length} · 해 본 그림 ${fT}/${fs.length}"><span class="dch-n">${c.n}</span><span class="dch-t">${esc(SHORT[c.n] || c.ko)}</span>
      <span class="dch-bars"><span class="dch-b k1"><i style="width:${pct(done, cs.length)}%"></i></span><span class="dch-b k2"><i style="width:${pct(czOk, czIds.length)}%"></i></span><span class="dch-b k3"><i style="width:${pct(fT, fs.length)}%"></i></span></span>
      <span class="dch-v">${pct(done, cs.length)}%</span></a>`;
  }).join('');
  return `<div class="dp dp-ch span2"><div class="dp-h"><span class="eyebrow">Chapters</span><h3>단원별 진도</h3><span class="dch-key"><span><i class="k1"></i>외운 카드</span><span><i class="k2"></i>맞힌 빈칸</span><span><i class="k3"></i>해 본 그림</span></span></div>
    <div class="dchs">${rows}</div></div>`;
}

function totalPanel() {
  const n = CARDS.length;
  const done = CARDS.filter((c) => store.card(c.id) === 'done').length;
  const czIds = [...CARDS.filter((c) => c.cloze).map((c) => c.id), ...TABLES.map((t) => t.id)];
  const czT = czIds.filter((id) => store.cloze(id));
  const czOk = czT.filter((id) => store.cloze(id).last === 1).length;
  const figT = FIGMETA.filter((f) => store.fig(f.id)).length;
  const esT = ESSAYS.filter((e) => store.essay(e.id).length).length;
  const nums = Object.values(store.qAll('num'));
  const numOk = nums.filter((r) => r.last === 1).length;
  return `<div class="dp dp-total"><div class="dp-h"><span class="eyebrow">Total</span><h3>모두</h3></div>
    <ul class="dp-kv">
      <li><span>외운 카드</span><b>${done}<small> / ${n}</small></b><span class="kb"><i style="width:${pct(done, n)}%"></i></span></li>
      <li><span>맞힌 빈칸</span><b>${czOk}<small> / 푼 ${czT.length}</small></b><span class="kb"><i style="width:${pct(czOk, czIds.length)}%"></i></span></li>
      <li><span>해 본 그림</span><b>${figT}<small> / ${FIGMETA.length}</small></b><span class="kb"><i style="width:${pct(figT, FIGMETA.length)}%"></i></span></li>
      <li><span>써 본 서술</span><b>${esT}<small> / ${ESSAYS.length}</small></b><span class="kb"><i style="width:${pct(esT, ESSAYS.length)}%"></i></span></li>
      <li><span>숫자 한 번에 맞힘</span><b>${numOk}<small> / 푼 ${nums.length} · 전체 ${NUMBERS.length}</small></b><span class="kb"><i style="width:${pct(numOk, NUMBERS.length)}%"></i></span></li>
    </ul></div>`;
}

function examPanel() {
  const hist = store.exams().slice(0, 8).reverse();
  if (!hist.length) {
    return `<div class="dp dp-exam"><div class="dp-h"><span class="eyebrow">Mock exam</span><h3>모의고사</h3></div>
      <p class="dp-note">아직 기록이 없어요. 서술을 뽑아 시간을 재고 써 보세요.</p><a class="btn sm" href="#exam">모의고사 →</a></div>`;
  }
  const best = Math.max(...hist.map((h) => h.score));
  return `<div class="dp dp-exam"><div class="dp-h"><span class="eyebrow">Mock exam</span><h3>모의고사</h3><span class="tag">최고 ${best}점</span></div>
    <div class="xbars" role="img" aria-label="최근 모의고사 ${hist.map((h) => h.score + '점').join(', ')}">${hist.map((h) => `<span title="${new Date(h.t).toLocaleDateString('ko-KR')} · ${h.score}점"><i style="height:${Math.max(4, h.score)}%"></i><b>${h.score}</b></span>`).join('')}</div>
    <a class="btn ghost sm" href="#exam">모의고사 →</a></div>`;
}

function againPanel() {
  const again = CARDS.filter((c) => store.card(c.id) === 'again').length;
  const half = CARDS.filter((c) => store.card(c.id) === 'half').length;
  const czW = [...CARDS, ...TABLES].filter((c) => (store.cloze(c.id)?.last ?? 1) < 1).length;
  const figW = FIGMETA.filter((f) => { const r = store.fig(f.id); return r && ((r.miss && r.miss.length) || r.half); }).length;
  const weak = weakItems();
  return `<div class="dp dp-weak span2"><div class="dp-h"><span class="eyebrow">Weak spots</span><h3>다시 볼 것</h3><a class="tag" href="#review">오답노트 →</a></div>
    <div class="dp-nums">
      <a href="#review"><b class="bad">${again}</b><span>✗ 다시 카드</span></a><a href="#review"><b class="half">${half}</b><span>△ 헷갈림</span></a>
      <a href="#review"><b>${czW}</b><span>틀린 빈칸</span></a><a href="#review"><b>${figW}</b><span>틀린 그림</span></a>
    </div>
    <h4 class="dp-sub">두 번 이상 막힌 것 <span>${weak.length}</span></h4>
    ${weakBlock(weak.slice(0, 5))}</div>`;
}

export function dashPage() {
  const real = todayStr();
  const act = activity(84);
  const u = acct().user;
  const done = CARDS.filter((c) => store.card(c.id) === 'done').length;
  const p = plan();
  return `${ph('dash', 'Dashboard', u ? `${esc(u.name || '나')}의 공부` : '내 공부', '시험 대비, 오늘 한 것, 최근 12주, 단원별 진도, 다시 볼 것을 한 화면에 모았어요. 숫자를 누르면 그 연습으로 가요.', [[`${pct(done, CARDS.length)}%`, '외운 카드'], [streakOf(act), '이어서 공부한 날'], [p ? dLabel(daysLeft(real)) : '—', p ? `${esc(p.exam.ko)}까지` : '시험 계획 없음']], 'My study')}
  <div class="page"><div class="wrap"><div class="dash">
    ${acctPanel()}
    ${prepPanel(real)}
    ${todayPanel(act)}
    ${heatPanel(act)}
    ${chPanel()}
    ${totalPanel()}
    ${examPanel()}
    ${againPanel()}
  </div></div></div>${footer()}`;
}

/* 처음 로그인한 사람: 가입(처리방침 동의 · 만 14세 이상) */
export function signupPage() {
  const a = acct();
  const s = a.signup;
  if (!s) {
    return `${ph('dash', 'Sign up', '가입', '가입할 로그인이 없어요. 대시보드에서 다시 로그인해 주세요.', [], 'Account')}
    <div class="page"><div class="wrap" style="max-width:720px"><a class="pill ink" href="#dashboard">대시보드로 →</a></div></div>${footer()}`;
  }
  return `${ph('dash', 'Sign up', '가입', `${esc(providerName(s.provider))} 로그인을 처음 쓰는 거라 가입을 한 번 거쳐요. 15분 안에 마치지 않으면 다시 로그인해야 해요.`, [], 'Account')}
  <div class="page"><div class="wrap" style="max-width:720px">
    <form class="su-form" novalidate>
      <div class="box note"><div class="bh">서버에 두는 것</div><ul>
        <li>로그인 제공자(${esc(providerName(s.provider))})의 회원 번호: 그대로 두지 않고, 서버만 아는 키로 바꾼 값만 둬요.${s.provider === 'kakao' ? ' 카카오 회원 번호는 탈퇴할 때 연결을 끊으려고 암호화해서 따로 둬요.' : ''}</li>
        <li>공부 기록: 카드 표시, 결과(빈칸, 그림, 숫자, 이름), 시험 계획, 메모, 서술 답안, 모의고사 기록, 별표, 화면 설정.</li>
        <li>대시보드에 보일 이름(적은 경우만), 가입한 날, 동의한 처리방침 버전.</li>
      </ul><p style="margin:8px 0 0">이메일 주소, 실명, 프로필 사진, 전화번호는 받지 않아요. 계정을 삭제하면 서버의 기록도 함께 삭제돼요.</p>${policyNote()}</div>
      <label class="su-f"><span>이름 <small>없어도 되고, 대시보드에만 보여요</small></span><input name="name" maxlength="20" autocomplete="off" placeholder="대시보드에 보일 이름"></label>
      <label class="su-c"><input type="checkbox" name="agree" required><span><a href="privacy.html" target="_blank" rel="noopener">개인정보 처리방침</a>을 읽었고 동의해요.</span></label>
      <label class="su-c"><input type="checkbox" name="age14" required><span>만 14세 이상이에요.</span></label>
      <div class="ps-act"><button class="btn" type="submit">가입하고 시작하기</button><button class="btn ghost" type="button" data-act="signup-cancel">그만두기</button><p class="ps-msg" role="status" aria-live="polite"></p></div>
    </form>
  </div></div>${footer()}`;
}

/* 화면 조각: 확인 카드, 빈칸, 표, 그림, 서술, 칩, 한 줄 빈칸 */
import { esc, fmt, inline, stars, splitAns } from './util.js';
import { store } from './store.js';
import { renderFig } from './figs.js';
import { CH } from './data.js';

/* 결과 표시: ○ 한 번에 맞음 · △ 힌트 보고 맞음 · ✗ 두 번 다 틀림 */
export const MARK = { 1: '○', 0.5: '△', 0: '✗' };
const lastTag = (r, none) => (r ? `<span class="res ${r.last === 1 ? 'good' : r.last === 0.5 ? 'half' : 'bad'}">지난번 ${MARK[r.last] ?? '✗'} · ${r.ok}번 맞음${r.half ? ` · △ ${r.half}` : ''}${r.no ? ` · ✗ ${r.no}` : ''}</span>` : `<span class="res">${none}</span>`);
const starBtn = (id, label = '별표') => `<button class="star-btn" type="button" data-act="star" data-id="${id}" aria-pressed="${store.star(id)}" title="별표: 시험 직전 한 장에 넣기" aria-label="${label}">★</button>`;

/* 확인 카드 (본문 · 카드 목록) */
export function chkCard(c, o = {}) {
  const st = store.card(c.id);
  const cls = ['chk', c.st === 3 ? 's3' : '', st === 'done' ? 'is-done' : st === 'again' ? 'is-again' : st === 'half' ? 'is-half' : ''].filter(Boolean).join(' ');
  const where = o.where ? `<a class="where" href="#ch${c.ch}:${c.anchor}">${c.ch} · ${esc(c.sec)}</a>` : '';
  const fig = c.fig ? `<a class="where" href="#figs:${c.fig}" title="그림 빈칸으로">그림 →</a>` : '';
  return `<article class="${cls}" id="${c.id}" data-card="${c.id}">
    <div class="chk-h"><span class="kd">${esc(c.kind)}</span><span class="st s${c.st}" aria-label="중요도 ${c.st}">${stars(c.st)}</span>${where}${fig}${starBtn(c.id)}</div>
    <h4>${esc(c.q)}</h4>
    <div class="ans">${fmt(c.a, 'note')}<button class="cover" type="button" data-act="uncover">눌러서 답 보기</button></div>
    <div class="chk-f">
      <span class="stamp ok" aria-hidden="true">외움!</span><span class="stamp half" aria-hidden="true">헷갈림</span><span class="stamp no" aria-hidden="true">다시!</span>
      <button class="mk again" type="button" data-act="mark" data-v="again" aria-pressed="${st === 'again'}" title="✗ 못 떠올림">다시</button>
      <button class="mk half" type="button" data-act="mark" data-v="half" aria-pressed="${st === 'half'}" title="△ 반쯤 떠올림, 이름이나 숫자가 흔들림">헷갈림</button>
      <button class="mk done" type="button" data-act="mark" data-v="done" aria-pressed="${st === 'done'}" title="○ 다 떠올림">외움</button>
    </div>
  </article>`;
}

/* 빈칸 문제 */
export function clozeItem(c, o = {}) {
  const ctx = { n: 0 };
  const where = o.where !== false ? `<a class="where" href="#ch${c.ch}:${c.id}">${c.ch} · ${esc(c.sec)}</a>` : '';
  return `<article class="cz" data-cz="${c.id}">
    <div class="cz-top"><span class="kd">${esc(c.kind)}</span><span class="st s${c.st}">${stars(c.st)}</span>${where}</div>
    <h4>${esc(c.q)}</h4>
    <div class="ans">${fmt(c.a, 'cloze', ctx)}</div>
    <div class="cz-f">${lastTag(store.cloze(c.id), '아직 안 풂')}
      <button class="btn ghost sm" type="button" data-act="cz-show">정답 보기</button>
      <button class="btn sm" type="button" data-act="cz-check">채점</button>
    </div>
  </article>`;
}

/* 표: 보기 ↔ 빈칸 */
export function tableBlock(t, mode = 'note') {
  const ctx = { n: 0 };
  const head = `<tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>`;
  const body = t.rows.map((r) => `<tr>${r.map((cell) => `<td class="tb-cell">${inline(cell, mode, ctx)}</td>`).join('')}</tr>`).join('');
  const res = mode === 'cloze' ? lastTag(store.cloze(t.id), `빈칸 ${ctx.n}개`) : '';
  return `<div class="tb" data-tb="${t.id}" data-mode="${mode}">
    <div class="tb-h"><h4>${esc(t.title)}</h4>
      <button class="tgl" type="button" data-act="tb-mode" aria-pressed="${mode === 'cloze'}"><i></i>빈칸으로</button></div>
    <div class="tb-scroll"><table>${head}${body}</table></div>
    ${t.note ? `<p class="tb-note">${esc(t.note)}</p>` : ''}
    ${mode === 'cloze' ? `<div class="cz-f">${res}<button class="btn ghost sm" type="button" data-act="cz-show">정답 보기</button><button class="btn sm" type="button" data-act="cz-check">채점</button></div>` : ''}
  </div>`;
}

/* 휴대폰에서 그림을 화면 가득 키워 보는 버튼 (데스크톱에서는 숨김) */
const ZOOM_BTN = '<button class="fg-zoom" type="button" data-act="fig-zoom" aria-label="그림 크게 보기" title="크게 보기"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg></button>';

/* 그림: 단계별 ↔ 전체 ↔ 빈칸
   o.step: 단계가 있는 그림이면 단계별로 열기 (개념 정리), o.drill: 빈칸으로 열기 */
export function figBlock(id, o = {}) {
  const r = renderFig(id);
  if (!r) return '';
  const steps = r.steps || null;
  const mode = o.drill && r.labels.length ? 'drill' : (o.step || o.drill) && steps ? 'step' : 'view';
  const rec = store.fig(id);
  const meta = o.meta || {};
  const status = rec ? `<span class="res ${rec.ok === rec.n ? 'good' : rec.ok + (rec.half || 0) === rec.n ? 'half' : 'bad'}">지난번 ${rec.ok}/${rec.n}${rec.half ? ` · △ ${rec.half}` : ''}</span>` : `<span class="res">${r.labels.length ? `빈칸 ${r.labels.length}개` : steps ? `${steps.length}단계` : ''}</span>`;
  const items = r.labels.map((l) => `<li data-i="${l.i}"><span class="no">${l.i}</span><input type="text" autocomplete="off" spellcheck="false" aria-label="${l.i}번" data-a="${esc([l.text, ...l.alts].join('|'))}"></li>`).join('');
  const segs = [steps ? ['step', '단계별'] : null, ['view', steps ? '전체' : '보기'], r.labels.length ? ['drill', '빈칸'] : null].filter(Boolean);
  const seg = o.seg === false || segs.length < 2 ? '' : `<div class="seg" role="group" aria-label="보기 방식">${segs.map(([v, t]) => `<button type="button" data-act="fig-mode" data-v="${v}" aria-pressed="${v === mode}">${t}</button>`).join('')}</div>`;
  const panel = steps ? `<div class="sf-panel"${mode === 'step' ? '' : ' hidden'}>
      <div class="sf-top"><span class="sf-k">단계 <b class="sf-cur">1</b> / ${steps.length}</span>
        <div class="sf-dots" role="group" aria-label="단계">${steps.map(([t], i) => `<button type="button" class="sf-dot" data-act="sf-go" data-i="${i + 1}" title="${esc(t)}" aria-label="${i + 1}단계: ${esc(t)}">${i + 1}</button>`).join('')}</div>
        ${/class="(act"|mv )/.test(r.svg) ? '<button class="btn ghost sm sf-re" type="button" data-act="sf-re" title="이 단계를 처음부터 다시 움직여요">↺ 다시 보기</button>' : ''}
        ${r.src ? `<span class="sf-src">${esc(r.src)}</span>` : ''}</div>
      <div class="sf-main">
        <ol class="sf-list">${steps.map(([t, d], i) => `<li data-i="${i + 1}"><h4><span class="n">${i + 1}</span>${inline(t, 'note', { n: 0 })}</h4><p>${inline(d, 'note', { n: 0 })}</p></li>`).join('')}</ol>
        <div class="sf-nav"><button class="btn ghost sm" type="button" data-act="sf-prev">← 앞</button><button class="btn sm" type="button" data-act="sf-next">다음 →</button></div>
      </div>
    </div>` : '';
  return `<figure class="fg${mode === 'drill' ? ' drill' : ''}${mode === 'step' ? ' stepping' : ''}${steps ? ' has-steps' : ''}" data-fig="${id}" data-mode="${mode}"${steps ? ` data-n="${steps.length}" data-cur="1"` : ''} id="fig-${id}">
    <div class="fg-h">${meta.st ? `<span class="st s${meta.st}">${stars(meta.st)}</span>` : ''}<h3>${esc(r.title)}</h3>${meta.ch && o.chLink !== false ? `<a class="where" href="#${CH.get(meta.ch)?.id || ''}">Ch${meta.ch}</a>` : ''}${o.star === false ? '' : starBtn('f:' + id, '그림 별표')}
      ${seg}${ZOOM_BTN}</div>
    <div class="fg-body"><div class="fg-svg">${r.svg}</div>${panel}</div>
    ${r.cap ? `<p class="fg-cap">${esc(r.cap)}</p>` : ''}
    ${o.seg === false || !r.labels.length ? '' : `<div class="fg-q"${mode === 'drill' ? '' : ' hidden'}>
      <p class="hint">번호에 들어갈 이름을 쓰고 채점해 주세요. 틀린 칸은 힌트를 보고 한 번 더 쓰고, 두 번째도 틀리면 정답이 나와요. 그림의 번호를 누르면 그 칸만 살짝 볼 수 있어요.</p>
      <ol>${items}</ol>
      <div class="cz-f">${status}<button class="btn ghost sm" type="button" data-act="fig-reset">지우기</button><button class="btn ghost sm" type="button" data-act="fig-show">모두 보기</button><button class="btn sm" type="button" data-act="fig-check">채점</button></div>
    </div>`}
  </figure>`;
}

/* 서술: 채점 포인트 + 그림 · 예 · 왜 + 약어 알림 */
export const SET = [['그림', '그림을 그리고 그림을 설명하는 문장도 썼다'], ['예', '구체적인 예(물질, 효소, 숫자)를 넣었다'], ['왜', '“왜 그런지”를 한 줄 이상 썼다']];
export function setChecks(id, picked, act = 'es-set') {
  return `<div class="es-set" role="group" aria-label="그림, 예, 왜"><span class="lbl">한 세트</span>${SET.map(([k, d], j) => `<label title="${esc(d)}"><input type="checkbox" data-act="${act}" data-id="${id}" data-i="${j}"${picked.includes(j) ? ' checked' : ''}><span>${k}</span></label>`).join('')}<span class="es-set-d">그림 + 예 + 왜를 다 넣었는지</span></div>`;
}
export function essayItem(e, i = 0, o = {}) {
  const done = store.essay(e.id);
  const n = done.length;
  return `<details class="es" id="${e.id}" data-es="${e.id}"${o.open ? ' open' : ''}>
    <summary><span class="ei">${String(i + 1).padStart(2, '0')}</span><span class="eq">${esc(e.q)}</span><span class="em">${e.min}분</span>
      <span class="emeta"><span class="st s${e.st}">${stars(e.st)}</span><span>Ch${e.ch}</span><span class="es-n">${n ? `채점 포인트 ${n}/${e.pts.length}` : `채점 포인트 ${e.pts.length}개`}</span></span></summary>
    <div class="es-body">
      <p class="hint-p" style="margin:0">먼저 아래 칸이나 종이에 답을 써 본 뒤, 쓴 포인트에 체크해 주세요. 약어를 쓰면 아래에 full name이 나와요.</p>
      <textarea class="es-draft" data-draft="${e.id}" placeholder="답안 연습 (이 브라우저에만 저장)">${esc(store.draft(e.id))}</textarea>
      <p class="abbr" data-abbr="${e.id}" aria-live="polite"></p>
      <ol class="es-pts">${e.pts.map((p, j) => `<li><label><input type="checkbox" data-act="es-pt" data-i="${j}"${done.includes(j) ? ' checked' : ''} aria-label="포인트 ${j + 1}"><span>${esc(p)}</span></label></li>`).join('')}</ol>
      ${setChecks(e.id, store.esSet(e.id))}
      ${e.trap ? `<div class="box pit"><div class="bh">함정</div>${esc(e.trap)}</div>` : ''}
      <div class="es-act">
        <button class="btn sm" type="button" data-act="timer" data-min="${e.min}">${e.min}분 재기</button>
        ${e.fig ? `<a class="btn ghost sm" href="#figs:${e.fig}">그림 빈칸 →</a>` : ''}
        <button class="btn ghost sm" type="button" data-act="es-clear">체크 지우기</button>
        ${starBtn('e:' + e.id, '서술 별표')}
      </div>
    </div>
  </details>`;
}

/* 한 줄 빈칸: 카드 답의 한 줄에서 빈칸 하나만 비우고 나머지는 굵게 */
export function qLine(line, ti) {
  let k = -1;
  const slots = [];
  let t = String(line).replace(/\[\[([^\]]+?)\]\]/g, (_, raw) => {
    k++;
    const { show } = splitAns(raw);
    slots.push(k === ti ? '<span class="q-gap">?</span>' : `<b class="k">${esc(show)}</b>`);
    return `\u0000${slots.length - 1}\u0000`;
  });
  t = esc(t.trim()).replace(/\*\*(.+?)\*\*/g, '$1').replace(/==(.+?)==/g, '$1');
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => slots[+i]);
}

export function chipRow(items, cur, act, label = '') {
  return `<div class="chips" role="group">${label ? `<span class="lbl">${esc(label)}</span>` : ''}${items.map(([v, t]) => `<button class="chip" type="button" data-act="${act}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
}

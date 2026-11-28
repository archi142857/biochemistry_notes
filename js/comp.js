/* 화면 조각: 노트 카드, 빈칸, 표, 그림, 서술 */
import { esc, fmt, inline, stars } from './util.js';
import { store } from './store.js';
import { renderFig } from './figs.js';
import { CH } from './data.js';

export const KIND_ORDER = ['개념', '이름', '반응식', '숫자', '그림'];

/* 노트 카드 · 암기 카드 */
export function noteCard(c, o = {}) {
  const st = store.card(c.id);
  const cls = ['nc', c.st === 3 ? 's3' : '', st === 'done' ? 'is-done' : st === 'again' ? 'is-again' : ''].join(' ');
  const where = o.where ? `<a class="where" href="#ch${c.ch}:${c.anchor}">${c.ch} · ${esc(c.sec)}</a>` : '';
  const fig = c.fig && o.figLink !== false ? ` <a class="where" href="#figs:${c.fig}" title="그림 빈칸으로">그림 →</a>` : '';
  return `<article class="${cls}" id="${c.id}" data-card="${c.id}">
    <div class="nc-h"><span class="kd">${esc(c.kind)}</span><span class="st s${c.st}">${stars(c.st)}</span>${where}${fig}</div>
    <h4>${esc(c.q)}</h4>
    <div class="ans">${fmt(c.a, 'note')}<button class="cover" type="button" data-act="uncover">눌러서 답 보기</button></div>
    <div class="nc-f">
      <button class="mk again" type="button" data-act="mark" data-v="again" aria-pressed="${st === 'again'}">다시</button>
      <button class="mk done" type="button" data-act="mark" data-v="done" aria-pressed="${st === 'done'}">외움</button>
    </div>
  </article>`;
}

/* 빈칸 문제 */
export function clozeItem(c, o = {}) {
  const ctx = { n: 0 };
  const r = store.cloze(c.id);
  const last = r ? (r.last ? `<span class="res good">지난번 ✓ · ${r.ok}/${r.ok + r.no}</span>` : `<span class="res bad">지난번 ✗ · ${r.ok}/${r.ok + r.no}</span>`) : '<span class="res">아직 안 풂</span>';
  const where = o.where !== false ? `<a class="where" href="#ch${c.ch}:${c.id}">${c.ch} · ${esc(c.sec)}</a>` : '';
  return `<article class="cz" data-cz="${c.id}">
    <div class="nc-h"><span class="kd">${esc(c.kind)}</span><span class="st s${c.st}">${stars(c.st)}</span>${where}</div>
    <h4>${esc(c.q)}</h4>
    <div class="ans">${fmt(c.a, 'cloze', ctx)}</div>
    <div class="cz-f">${last}
      <button class="act ghost sm" type="button" data-act="cz-show">정답 보기</button>
      <button class="act sm" type="button" data-act="cz-check">채점</button>
    </div>
  </article>`;
}

/* 표: 보기 ↔ 빈칸 */
export function tableBlock(t, mode = 'note') {
  const ctx = { n: 0 };
  const head = `<tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>`;
  const body = t.rows.map((r) => `<tr>${r.map((cell) => `<td class="tb-cell">${inline(cell, mode, ctx)}</td>`).join('')}</tr>`).join('');
  const r = store.cloze(t.id);
  const res = mode === 'cloze' ? (r ? `<span class="res ${r.last ? 'good' : 'bad'}">지난번 ${r.last ? '✓' : '✗'} · ${r.ok}/${r.ok + r.no}</span>` : '<span class="res">빈칸 ' + ctx.n + '개</span>') : '';
  return `<div class="tb" data-tb="${t.id}" data-mode="${mode}">
    <div class="tb-h"><h4>${esc(t.title)}</h4>
      <button class="tg-btn" type="button" data-act="tb-mode" aria-pressed="${mode === 'cloze'}">${mode === 'cloze' ? '빈칸 모드' : '빈칸으로 풀기'}</button></div>
    <div class="tb-scroll"><table>${head}${body}</table></div>
    ${t.note ? `<p class="tb-note">${esc(t.note)}</p>` : ''}
    ${mode === 'cloze' ? `<div class="cz-f" style="padding:10px 16px;border-top:1px solid var(--rule)">${res}<button class="act ghost sm" type="button" data-act="cz-show">정답 보기</button><button class="act sm" type="button" data-act="cz-check">채점</button></div>` : ''}
  </div>`;
}

/* 그림: 보기 ↔ 빈칸 */
export function figBlock(id, o = {}) {
  const r = renderFig(id);
  if (!r) return '';
  const drill = !!o.drill;
  const rec = store.fig(id);
  const meta = o.meta || {};
  const status = rec ? `<span class="res ${rec.ok === rec.n ? 'good' : 'bad'}">지난번 ${rec.ok}/${rec.n}</span>` : `<span class="res">빈칸 ${r.labels.length}개</span>`;
  const items = r.labels.map((l) => `<li data-i="${l.i}"><span class="no">${l.i}</span><input type="text" autocomplete="off" spellcheck="false" aria-label="${l.i}번" data-a="${esc([l.text, ...l.alts].join('|'))}"></li>`).join('');
  return `<figure class="fg${drill ? ' drill' : ''}" data-fig="${id}" id="fig-${id}">
    <div class="fg-h">${meta.st ? `<span class="st s${meta.st}">${stars(meta.st)}</span>` : ''}<h3>${esc(r.title)}</h3>${meta.ch ? `<a class="where mono" href="#${CH.get(meta.ch)?.id || ''}" style="font-size:12px">Ch${meta.ch}</a>` : ''}
      <div class="seg" role="group" aria-label="보기 방식"><button type="button" data-act="fig-mode" data-v="view" aria-pressed="${!drill}">보기</button><button type="button" data-act="fig-mode" data-v="drill" aria-pressed="${drill}">빈칸</button></div></div>
    <div class="fg-svg">${r.svg}</div>
    ${r.cap ? `<p class="fg-cap">${esc(r.cap)}</p>` : ''}
    <div class="fg-q"${drill ? '' : ' hidden'}>
      <p class="muted" style="margin:0;font-size:13.5px">번호에 들어갈 이름을 쓰고 채점하세요. 그림의 번호를 누르면 그 칸만 살짝 볼 수 있어요.</p>
      <ol>${items}</ol>
      <div class="cz-f">${status}<button class="act ghost sm" type="button" data-act="fig-reset">지우기</button><button class="act ghost sm" type="button" data-act="fig-show">모두 보기</button><button class="act sm" type="button" data-act="fig-check">채점</button></div>
    </div>
  </figure>`;
}

/* 서술 */
export function essayItem(e, o = {}) {
  const done = store.essay(e.id);
  const n = done.length;
  return `<details class="es" id="${e.id}" data-es="${e.id}"${o.open ? ' open' : ''}>
    <summary><span class="eq">${esc(e.q)}</span><span class="em">${e.min}분</span>
      <span class="emeta"><span class="st s${e.st}">${stars(e.st)}</span><span>Ch${e.ch}</span><span class="es-n">${n ? `채점 포인트 ${n}/${e.pts.length}` : `채점 포인트 ${e.pts.length}개`}</span></span></summary>
    <div class="es-body">
      <p class="muted" style="margin:0;font-size:14px">먼저 아래 칸이나 종이에 답을 써 본 뒤, 쓴 포인트에 체크하세요.</p>
      <textarea class="es-draft" data-draft="${e.id}" placeholder="답안 연습 (이 브라우저에만 저장)">${esc(store.draft(e.id))}</textarea>
      <ol class="es-pts">${e.pts.map((p, i) => `<li><label><input type="checkbox" data-act="es-pt" data-i="${i}"${done.includes(i) ? ' checked' : ''} aria-label="포인트 ${i + 1}"><span>${esc(p)}</span></label></li>`).join('')}</ol>
      ${e.trap ? `<div class="box trap"><h4>함정</h4>${esc(e.trap)}</div>` : ''}
      <div class="es-act">
        <button class="act sm" type="button" data-act="timer" data-min="${e.min}">${e.min}분 재기</button>
        ${e.fig ? `<a class="act ghost sm" href="#figs:${e.fig}" style="text-decoration:none">그림 빈칸 →</a>` : ''}
        <button class="act ghost sm" type="button" data-act="es-clear">체크 지우기</button>
      </div>
    </div>
  </details>`;
}

export function chipRow(items, cur, act, label = '') {
  return `<div class="filters" role="group">${label ? `<span class="lbl">${esc(label)}</span>` : ''}${items.map(([v, t]) => `<button class="chip" type="button" data-act="${act}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
}

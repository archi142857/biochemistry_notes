/* 작은 도구들: HTML 이스케이프, 본문 표기 → HTML, 답 비교, 해시 */

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* FNV-1a 32bit → base36. 카드 id를 문장에서 만들어, 순서를 바꿔도 기록이 남는다 */
export function hash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}

export const stars = (n) => '★'.repeat(n);

/* [[답|다른 답]] 하나의 정답 목록과 보이는 글자 */
export function splitAns(raw) {
  const alts = raw.split('|').map((x) => x.trim()).filter(Boolean);
  return { show: alts[0], alts };
}

/* 빈칸 폭: 한글은 두 칸으로 센다 */
export function widthCh(s) {
  let w = 0;
  for (const c of s) w += /[ㄱ-힝]/.test(c) ? 1.9 : 1;
  return Math.max(3, Math.min(40, Math.round(w + 1.5)));
}

/* 본문 표기 → HTML
   mode: 'note' 핵심어 굵게, 'cloze' 빈칸, 'plain' 표시 없이 글자만 */
export function fmt(text, mode = 'note', ctx = null) {
  const lines = String(text ?? '').split('\n');
  return lines.map((line) => {
    let cls = 'ln';
    let tag = '';
    let body = line;
    if (/^\s{2,}/.test(body)) cls += ' ind';
    body = body.trim();
    let m;
    if ((m = /^(수업|교과서|주의):\s*/.exec(body))) {
      const t = m[1];
      tag = `<span class="tg ${t === '수업' ? 'tg-pt' : t === '교과서' ? 'tg-tb' : 'tg-red'}">${t}</span>`;
      body = body.slice(m[0].length);
    }
    return `<span class="${cls}">${tag}${inline(body, mode, ctx)}</span>`;
  }).join('');
}

export function inline(s, mode = 'note', ctx = null) {
  // 표기를 먼저 자리표시로 빼고, 나머지를 이스케이프
  const slots = [];
  let t = String(s ?? '').replace(/\[\[([^\]]+?)\]\]/g, (_, raw) => {
    const { show, alts } = splitAns(raw);
    let html;
    if (mode === 'cloze') {
      const n = ctx ? ++ctx.n : 0;
      html = `<input class="bk" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" data-a="${esc(alts.join('|'))}" style="width:${widthCh(show)}ch" aria-label="빈칸 ${n}">`;
    } else if (mode === 'plain') {
      html = esc(show);
    } else {
      html = `<b class="k">${esc(show)}</b>`;
    }
    slots.push(html);
    return `\u0000${slots.length - 1}\u0000`;
  });
  t = esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/==(.+?)==/g, '<mark>$1</mark>');
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => slots[+i]);
}

/* 표기를 지운 순수 글자 (검색용) */
export function plain(s) {
  return String(s ?? '').replace(/\[\[([^\]]+?)\]\]/g, (_, raw) => splitAns(raw).show).replace(/\*\*|==/g, '');
}

/* 답 비교 ------------------------------------------------------------- */
const MAP = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
  '⁺': '+', '⁻': '-', '−': '-', '–': '-', '—': '-', '‐': '-', '×': 'x',
  'α': 'a', 'β': 'b', 'γ': 'g', 'δ': 'd', 'ε': 'e', 'Δ': 'd', 'Ψ': 'psi', 'ψ': 'psi',
  '°': '', '′': '', '’': '', "'": '', '•': '', '·': '', '・': '',
};
function base(s) {
  let t = String(s ?? '').normalize('NFC').toLowerCase();
  t = [...t].map((c) => (c in MAP ? MAP[c] : c)).join('');
  t = t.replace(/\balpha\b/g, 'a').replace(/\bbeta\b/g, 'b').replace(/\bgamma\b/g, 'g').replace(/\bdelta\b/g, 'd').replace(/\bepsilon\b/g, 'e');
  return t;
}
const NUM = /^\s*[+-]?\d+(\.\d+)?\s*$/;
export function norm(s) {
  return base(s).replace(/[\s\-_,.()/~:;]+/g, '');
}
export function same(input, alts) {
  const a = base(input).trim();
  if (!a) return false;
  for (const alt of alts) {
    const b = base(alt).trim();
    if (NUM.test(b) && NUM.test(a.replace(/\s/g, ''))) {
      const x = parseFloat(a.replace(/\s/g, '')), y = parseFloat(b);
      if (Math.abs(x - y) < 1e-9) return true;
      continue;
    }
    if (norm(a) === norm(b)) return true;
    // "2 ATP"처럼 숫자 + 낱말은 띄어쓰기 없이도 같게
    if (norm(a).replace(/^\+/, '') === norm(b).replace(/^\+/, '')) return true;
  }
  return false;
}

export function shuffle(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}
export const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
export function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
export function dateStr(t) {
  const d = new Date(t);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

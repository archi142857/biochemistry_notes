/* 단원 데이터를 모아 색인을 만든다 */
import ch15 from './data/ch15.js';
import ch16 from './data/ch16.js';
import ch17 from './data/ch17.js';
import ch18 from './data/ch18.js';
import ch19 from './data/ch19.js';
import ch20 from './data/ch20.js';
import ch24 from './data/ch24.js';
import ch28 from './data/ch28.js';
import ch29 from './data/ch29.js';
import ESSAY_LIST from './data/essays.js';
import { NUMBERS, RULES, FIXES, WEAK, FIG_LIST, NEXT } from './data/extras.js';
import { hash, plain } from './util.js';

export const CHAPTERS = [ch15, ch16, ch17, ch18, ch19, ch20, ch24, ch28, ch29].map((c) => ({ ...c, id: 'ch' + c.n }));
export const CH = new Map(CHAPTERS.map((c) => [c.n, c]));
/* 과목: 단원을 과목으로 묶는다. 생화학 1을 더할 때는 장 파일을 CHAPTERS에 넣고 여기에 한 줄 더한다 */
export const COURSES = [
  { key: 'bio2', ko: '생화학 2', en: 'Biochemistry II', chs: [15, 16, 17, 18, 19, 20, 24, 28, 29] },
];
export const courseOf = (n) => COURSES.find((x) => x.chs.includes(n)) || COURSES[0];
export const CARDS = [];
export const CARD = new Map();
export const TABLES = [];

for (const c of CHAPTERS) {
  for (const s of c.sections) {
    s.ch = c.n;
    s.anchor = 's-' + s.k.replace(/\./g, '-');
    s.cards = (s.cards || []).map((card) => {
      const o = { ...card, ch: c.n, sec: s.k, secTitle: s.title, anchor: s.anchor };
      o.id = 'c' + hash(c.n + '|' + card.q);
      o.cloze = /\[\[/.test(card.a);
      CARDS.push(o); CARD.set(o.id, o);
      return o;
    });
    if (s.table) {
      s.table.id = 't' + hash(c.n + '|' + s.table.title);
      s.table.ch = c.n; s.table.sec = s.k; s.table.anchor = s.anchor;
      TABLES.push(s.table);
    }
  }
}

export const ESSAYS = ESSAY_LIST.map((e) => ({ ...e }));
export const ESSAY = new Map(ESSAYS.map((e) => [e.id, e]));
export const FIGMETA = FIG_LIST.map(([id, title, ch, st]) => ({ id, title, ch, st }));
export { NUMBERS, RULES, FIXES, WEAK, NEXT };

export const byCh = (n) => CARDS.filter((c) => c.ch === n);
export const figsOf = (n) => FIGMETA.filter((f) => f.ch === n);
export const essaysOf = (n) => ESSAYS.filter((e) => e.ch === n);
export const tablesOf = (n) => TABLES.filter((t) => t.ch === n);

/* 검색 색인 */
export const SEARCH = [];
for (const c of CHAPTERS) {
  for (const s of c.sections) {
    SEARCH.push({ kind: '절', label: `${s.k} ${s.title}`, text: `${s.title} ${s.en} ${s.lead}`, href: `#${c.id}:${s.anchor}` });
  }
}
for (const card of CARDS) SEARCH.push({ kind: '카드', label: card.q, text: `${card.q} ${plain(card.a)}`, href: `#ch${card.ch}:${card.id}`, ch: card.ch });
for (const f of FIGMETA) SEARCH.push({ kind: '그림', label: f.title, text: f.title, href: `#figs:${f.id}`, ch: f.ch });
for (const e of ESSAYS) SEARCH.push({ kind: '서술', label: e.q, text: `${e.q} ${e.pts.join(' ')}`, href: `#essays:${e.id}`, ch: e.ch });
SEARCH.forEach((x) => { x.low = x.text.toLowerCase(); });

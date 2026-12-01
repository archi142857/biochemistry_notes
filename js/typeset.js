/* 줄 바꿈 다듬기 (2026-12-01, docs/writing.md ‘줄 바꿈’)
   글자는 그대로 두고, 끊기면 어색한 자리의 두세 글자만 줄 바꿈 없는 <span class="nb">로 묶는다.
   textContent와 innerText가 바뀌지 않아서 검색, 복사, 채점, 시험이 그대로다.
   - ‘(cyclic)에’, ‘“양쪽 6 bp씩”은’처럼 닫는 괄호와 따옴표 뒤 조사, ‘셋(’처럼 한글에 붙은 여는 괄호, ‘NADP⁺까지’
   - 짧은 이름 안의 하이픈과 대시: β-carotene, 3-phosphoglycerate, 2Fe-2S, p.4–5
     (띄어쓰기 사이가 24자를 넘는 긴 이름은 묶지 않는다. 하이픈 뒤에서라도 끊겨야 낱말 가운데서 끊기지 않는다)
   - 숫자와 단위: 662 nm, 176 kJ/mol, 3 × 10⁹
   - 화살표와 기호는 앞에서 끊지 않고 뒤에서 끊기게: ‘QA → QB’, ‘A + B’, ‘Ch19 · 10분’
   - 값과 기호: ΔG°′ +79.1, = −31.4, fumarate/succinate +0.03
   - 5′ → 3′, Complex I, Pol III, PS II, Step 1, Figure 19.31, E. coli, 슬라이드 7, cytochrome c, chlorophyll a
   굵은 답(<b class="k">) 바로 뒤의 화살표와 조사, 바로 앞의 ‘ΔG°′ ’와 ‘= ’도 같이 묶는다(답이 24자 이하일 때).
   flex나 grid 상자 바로 안의 글은 건드리지 않는다(span이 따로 놓이는 칸이 되므로).
   마지막 줄에 짧은 낱말 하나만 남는 것은 css의 text-wrap(pretty, balance)이 맡는다.
   큰 제목(DASHBOARD 같은)은 단어 가운데서 끊지 않고, 칸보다 긴 단어가 있으면 글자를 줄여 맞춘다(fitTitles) */

const SKIP = 'svg, script, style, textarea, input, select, option, button, code, pre, .nb, [data-kin], .sim-tally, .sim-meta, .btn, .chip, .pill';
const ADJ = /[A-Za-z0-9α-ωΑ-Ω⁰¹²³⁴-⁹₀-₉⁺⁻′]/;
const HANGUL = /[가-힣]/;
const SUPEND = /[)\]”’」』⁰¹²³⁴-⁹⁺⁻₀-₉₊₋ᵢ°′″%]/;
const UNIT = '(?:nm|nt|bp|kb|kJ|kcal|mol|mM|μM|nM|M|mV|V|°C|ppm|kDa|Da|ps|ns|ms|Å|%)(?![A-Za-z])';
const OPS = '[→⇌↔⟶=≈+−·/](?:\\s|\\(|$)';
const RX = {
  close: /[)\]”’」』](?=[가-힣])/g,
  open: /[가-힣](?=[(\[])/g,
  sup: /[⁰¹²³⁴-⁹⁺⁻₀-₉₊₋ᵢ°′″%](?=[가-힣])/g,
  unit: new RegExp(`[\\d⁰¹²³⁴-⁹] (?=${UNIT})`, 'g'),
  times: /[\dA-Za-z)]( )×( )(?=[\d(])/g,
  op: new RegExp(`\\S( )(?=${OPS})`, 'g'),
  dir: /\d′ →( )(?=\d′)/g,
  name: /(?:^|[^A-Za-z])(?:Complex|Pol|PS|Topo|Topoisomerase|Photosystem|Type|Stage|Step|Mode|Figure|Fig\.|E\.|슬라이드)( )(?=[IVX]+\b|\d|coli\b)/g,
  part: /(?:^|[^A-Za-z])(?:cytochrome|chlorophyll|heme|coenzyme|vitamin)( )(?=(?:a3?|b[2HL]?|bc1|bf|c[12]?|f|A|Q|B\d*|[IVX]+)\b)/g,
  signed: /[′°=:A-Za-z가-힣)\]] (?=[+−]\d)/g,
  headOp: new RegExp(`^ (?=${OPS})`),
  headUnit: new RegExp(`^ (?=${UNIT})`),
  tailSigned: /[′°=:A-Za-z가-힣)\]] $/,
};

/* 글자 s에서 묶을 구간 [a, b) */
export function glue(s) {
  const iv = [];
  /* 묶음은 앞 낱말의 첫 글자부터: ‘ΔG°′ +79.1’을 ‘ΔG°|′ +’로 끊지 않게 (24자까지) */
  const left = (i) => { let a = i; while (a > 0 && !/\s/.test(s[a - 1]) && i - a < 24) a--; return a; };
  const adj = (p) => iv.push([left(p - 1), p + 1]);
  const sp = (q) => iv.push([left(q - 1), q + 2]);
  for (const m of s.matchAll(RX.close)) adj(m.index + 1);
  for (const m of s.matchAll(RX.open)) adj(m.index + 1);
  for (const m of s.matchAll(RX.sup)) adj(m.index + 1);
  for (let k = 1; k < s.length - 1; k++) {
    if ((s[k] !== '-' && s[k] !== '–') || !ADJ.test(s[k - 1]) || !ADJ.test(s[k + 1])) continue;
    let a = k - 1, b = k + 2;
    while (a > 0 && !/\s/.test(s[a - 1])) a--;
    while (b < s.length && !/\s/.test(s[b])) b++;
    if (b - a <= 24) adj(k + 1);
  }
  for (const m of s.matchAll(RX.unit)) sp(m.index + 1);
  for (const m of s.matchAll(RX.times)) { sp(m.index + 1); sp(m.index + 3); }
  for (const m of s.matchAll(RX.op)) sp(m.index + 1);
  for (const m of s.matchAll(RX.dir)) sp(m.index + 4);
  for (const m of s.matchAll(RX.name)) sp(m.index + m[0].length - 1);
  for (const m of s.matchAll(RX.part)) sp(m.index + m[0].length - 1);
  for (const m of s.matchAll(RX.signed)) sp(m.index + m[0].length - 1);
  if (!iv.length) return iv;
  iv.sort((x, y) => x[0] - y[0]);
  const out = [iv[0].slice()];
  for (const [a, b] of iv.slice(1)) {
    const last = out[out.length - 1];
    if (a < last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out.map(([a, b]) => [Math.max(0, a), Math.min(s.length, b)]).filter(([a, b]) => b - a > 1);
}

/* 이 글을 고쳐도 되는가: 줄을 바꾸는 글이고, flex나 grid 상자 바로 안이 아닐 것 */
const okBox = new WeakMap();
function okParent(el) {
  if (okBox.has(el)) return okBox.get(el);
  const cs = getComputedStyle(el);
  const d = cs.display;
  const ok = !/flex|grid/.test(d) && !/^(nowrap|pre)$/.test(cs.whiteSpace) && !el.closest(SKIP);
  okBox.set(el, ok);
  return ok;
}

function nb(...kids) {
  const sp = document.createElement('span');
  sp.className = 'nb';
  sp.append(...kids);
  return sp;
}

/* 앞 칸과의 경계: <b class="k">P680</b> → …, <b>NADP⁺</b>까지, <b>(cyclic)</b>에, <b>662</b> nm */
function joinHead(t) {
  const s = t.nodeValue;
  const p = t.previousSibling;
  if (!p || !s) return;
  const pt = p.nodeType === 3 ? p.nodeValue : p.nodeType === 1 ? p.textContent : '';
  if (!pt) return;
  const pc = pt[pt.length - 1];
  let h = 0;
  if (/\S/.test(pc) && RX.headOp.test(s)) h = 2;
  else if (HANGUL.test(s[0]) && SUPEND.test(pc)) h = 1;
  else if ((s[0] === '(' || s[0] === '[') && HANGUL.test(pc)) h = 1;
  else if (/[\d⁰¹²³⁴-⁹]/.test(pc) && RX.headUnit.test(s)) h = 2;
  if (!h) return;
  /* 앞 요소는 통째로 span 안에 넣는다. ‘<b>…</b><span class="nb"> →</span>’처럼 span이 공백으로 시작하면
     text-wrap: pretty에서 span 바로 앞에서 끊긴다(Chrome에서 확인) */
  if (p.nodeType === 1) {
    if (pt.length > 24 || p.matches('input, svg, br, .ln') || p.querySelector('input, svg, select, textarea') || getComputedStyle(p).display !== 'inline') return;
    const sp = nb();
    p.replaceWith(sp);
    sp.append(p, s.slice(0, h));
  } else {
    /* 앞 글은 마지막 낱말의 첫 글자부터 묶는다(glue의 left와 같은 까닭) */
    let a = pt.length - 1;
    while (a > 0 && !/\s/.test(pt[a - 1]) && pt.length - a < 24) a--;
    p.nodeValue = pt.slice(0, a);
    p.after(nb(pt.slice(a) + s.slice(0, h)));
  }
  t.nodeValue = s.slice(h);
}

/* 부호 붙은 값이 빈칸 같은 요소에 있을 때: ‘ΔG°′ [[+79.1]]’, ‘(+0.32) = [[−61.8]]’.
   글의 마지막 낱말(그것이 = 같은 기호면 그 앞 낱말까지)과 요소를 같이 묶는다 */
function joinTail(t) {
  const s = t.nodeValue;
  const n = t.nextSibling;
  if (!s || !n || n.nodeType !== 1 || !RX.tailSigned.test(s)) return;
  const nt = n.textContent;
  if (!/^[+−]\d/.test(nt) || nt.length > 24 || n.matches('input, svg, br, .ln') || n.querySelector('input, svg, select, textarea') || getComputedStyle(n).display !== 'inline') return;
  const back = (i) => { let a = i; while (a > 0 && !/\s/.test(s[a - 1]) && i - a < 24) a--; return a; };
  let a = back(s.length - 2);
  if (/[→⇌↔⟶=≈+−·/]/.test(s[a]) && s.length - 2 === a && a > 1 && s[a - 1] === ' ') a = back(a - 2);
  const sp = nb(s.slice(a));
  n.replaceWith(sp);
  sp.append(n);
  t.nodeValue = s.slice(0, a);
}

function setText(t) {
  const el = t.parentElement;
  if (!el || !okParent(el)) return;
  joinHead(t);
  joinTail(t);
  const s = t.nodeValue;
  if (s.length < 2 || !/\S/.test(s)) return;
  const iv = glue(s);
  if (!iv.length) return;
  const f = document.createDocumentFragment();
  let at = 0;
  for (const [a, b] of iv) {
    if (a > at) f.appendChild(document.createTextNode(s.slice(at, a)));
    f.appendChild(nb(s.slice(a, b)));
    at = b;
  }
  if (at < s.length) f.appendChild(document.createTextNode(s.slice(at)));
  t.replaceWith(f);
}

export function typeset(root) {
  if (!root) return;
  if (root.nodeType === 3) { if (root.isConnected) setText(root); return; }
  if (root.nodeType !== 1 || root.closest(SKIP)) return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (t) => (t.parentElement && !t.parentElement.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const list = [];
  for (let t; (t = tw.nextNode()); ) list.push(t);
  list.forEach((t) => { if (t.isConnected) setText(t); });
}

/* 처음 한 번 전체를, 그 뒤로는 새로 들어온 글만 */
/* 큰 제목: css에서 단어 가운데 줄 바꿈을 막아 두었으니, 넘치면(scrollWidth > clientWidth) 그만큼 글자를 줄인다.
   잴 때마다 css의 원래 크기로 돌려놓고 재므로, 화면이 넓어지면 다시 커진다 */
const FIT = '.ph h1, .hero-en, .uh-body h1, .uh-en';
function fit(h) {
  h.style.fontSize = '';
  for (let k = 0; k < 3 && h.scrollWidth > h.clientWidth; k++) {
    const fs = parseFloat(getComputedStyle(h).fontSize);
    h.style.fontSize = `${Math.floor(((fs * h.clientWidth) / h.scrollWidth) * 10) / 10}px`;
  }
}
export function fitTitles(n = document) {
  const el = n.nodeType === 3 ? n.parentElement : n;
  const own = el?.closest?.(FIT);
  (own ? [own] : el?.querySelectorAll ? [...el.querySelectorAll(FIT)] : []).forEach(fit);
}
/* 칸 폭은 화면 폭과 스크롤바에 따라 바뀐다. 문서 폭이 바뀐 다음 장면에서 다시 맞춘다.
   ResizeObserver 안에서 바로 크기를 바꾸면 관찰 고리가 생기므로 requestAnimationFrame으로 미룬다 */
let fitW = 0, fitRaf = 0;
function refitSoon() {
  if (fitRaf) return;
  fitRaf = requestAnimationFrame(() => {
    fitRaf = 0;
    const w = document.documentElement.clientWidth;
    if (w !== fitW) { fitW = w; fitTitles(); }
  });
}

export function startTypeset(root = document.body) {
  typeset(root);
  fitTitles(root);
  fitW = document.documentElement.clientWidth;
  if (typeof ResizeObserver === 'function') new ResizeObserver(refitSoon).observe(document.documentElement);
  else addEventListener('resize', refitSoon);
  /* 글꼴이 늦게 들어오면 글자 폭이 달라진다 */
  document.fonts?.addEventListener?.('loadingdone', () => fitTitles());
  document.fonts?.ready?.then(() => fitTitles());
  const mo = new MutationObserver((recs) => {
    const seen = new Set();
    for (const r of recs) {
      if (r.type === 'characterData') { seen.add(r.target); continue; }
      r.addedNodes.forEach((n) => seen.add(n));
    }
    mo.disconnect();
    seen.forEach((n) => { if (n.isConnected) { typeset(n); fitTitles(n); } });
    mo.observe(root, { childList: true, subtree: true, characterData: true });
  });
  mo.observe(root, { childList: true, subtree: true, characterData: true });
  return mo;
}

/* 손그림 아이콘. 모두 직접 그린 선 그림이고, 바깥 자산을 쓰지 않는다 */

export const LOGO = `<svg viewBox="0 0 110 112" aria-hidden="true"><path class="lb-body" d="M13 4h84a9 9 0 0 1 9 9v64a9 9 0 0 1-9 9H67l-12 19-12-19H13a9 9 0 0 1-9-9V13a9 9 0 0 1 9-9z"/><text class="lb-t" x="55" y="61" text-anchor="middle">BIO!</text></svg>`;

const W = (inner, vb = '0 0 100 100') => `<svg viewBox="${vb}" class="dood" aria-hidden="true">${inner}</svg>`;

export const ICON = {
  // Ch15: ATP 분자 (아데닌 · 리보스 · 인산 셋)
  atp: W(`<path d="M14 27l11-6 11 6v13l-11 6-11-6z"/><path d="M36 27l10-3 6 9-7 8-9-1"/><path d="M25 46l2 7"/>
    <path d="M17 60l11-7 12 6-4 13H22z" class="fill-w"/><path d="M40 63h8"/>
    <circle cx="56" cy="63" r="8" class="fill-w"/><path d="M64 63h4"/><circle cx="76" cy="63" r="8" class="fill-w"/><path d="M84 63h3"/><circle cx="94" cy="63" r="8" class="fill-l"/>
    <path d="M90 41l5-12M99 47l9-6M83 38l-2-11" />`, '0 0 112 100'),
  // Ch16: 갈라지는 포도당 고리
  glucose: W(`<path d="M50 12l27 15v31L50 73 23 58V27z" class="fill-w"/><circle cx="77" cy="27" r="6" class="fill-l"/>
    <path d="M47 6l7 17-8 11 10 12-7 13 8 19" class="s"/><path d="M12 40l-8-2M12 50h-9M88 40l8-2M88 50h9"/>
    <path d="M30 88h14M56 88h14"/>`),
  // Ch17: 도는 회로
  cycle: W(`<path d="M80 42a31 31 0 1 1-12-21"/><path d="M60 13l9 8-11 4"/>
    <circle cx="50" cy="18" r="5" class="fill-l"/><circle cx="21" cy="40" r="5" class="fill-w"/><circle cx="26" cy="72" r="5" class="fill-w"/><circle cx="58" cy="81" r="5" class="fill-w"/><circle cx="81" cy="61" r="5" class="fill-w"/>
    <path d="M8 8l18 6"/><path d="M92 86c3-3 7-3 8 1M86 94c2-3 6-3 7 0"/>`),
  // Ch18: 웃는 미토콘드리아
  mito: W(`<path d="M10 52c0-17 18-29 40-29s40 12 40 29-18 28-40 28S10 69 10 52z" class="fill-l"/>
    <path d="M17 46c3-4 5-4 7 0s4 4 6 0M17 60c3-4 5-4 7 0s4 4 6 0M70 46c3-4 5-4 7 0s4 4 6 0M70 60c3-4 5-4 7 0s4 4 6 0" style="stroke-width:2.2"/>
    <circle cx="41" cy="46" r="3.6" class="fill-i"/><circle cx="59" cy="46" r="3.6" class="fill-i"/><path d="M40 57c6 7 14 7 20 0"/>
    <path d="M86 22l5-8M93 30l8-3"/>`),
  // Ch19: 잎과 해
  leaf: W(`<path d="M22 84C19 52 42 26 86 20c2 40-22 64-64 64z" class="fill-l"/><path d="M22 84L70 36M42 64l-4-14M54 52l-3-14M42 64l14 2M54 52l15 2"/>
    <circle cx="20" cy="22" r="9" class="fill-w"/><path d="M20 4v6M20 34v6M2 22h6M32 22h6M8 10l4 4M28 30l4 4M32 10l-4 4"/>`),
  cards: W(`<rect x="14" y="24" width="50" height="64" rx="7" transform="rotate(-10 39 56)" class="fill-w"/><rect x="36" y="14" width="50" height="64" rx="7" transform="rotate(8 61 46)" class="fill-l"/>
    <path d="M55 36c0-6 12-6 12 1 0 5-6 5-6 11M61 56v1"/>`),
  blank: W(`<path d="M8 66h22M38 66h30M76 66h16"/><rect x="36" y="44" width="34" height="20" rx="4" class="fill-l"/><path d="M58 18l20 20-28 28-11 3 3-11z" class="fill-w"/><path d="M73 33l-20-20"/>`),
  figure: W(`<rect x="10" y="14" width="80" height="62" rx="8" class="fill-w"/><path d="M50 60a16 16 0 1 1 15-10"/><path d="M61 48l5 4 3-7"/><circle cx="34" cy="30" r="4" class="fill-l"/><path d="M30 86h40"/>`),
  essay: W(`<path d="M20 10h44l16 16v64H20z" class="fill-w"/><path d="M64 10v16h16"/><path d="M30 40h40M30 52h40M30 64h28M30 76h20"/><path d="M84 50l12-12 6 6-12 12-8 2z" class="fill-l"/>`, '0 0 106 100'),
  numbers: W(`<rect x="8" y="22" width="84" height="56" rx="10" class="fill-l"/><text x="50" y="62" text-anchor="middle" font-family="Anton, sans-serif" font-size="30" fill="currentColor" stroke="none">−30.5</text>`),
  exam: W(`<circle cx="50" cy="56" r="32" class="fill-w"/><path d="M44 14h12M50 14v10M50 56V36M50 56l14 10"/><path d="M76 26l6-6"/><path d="M50 56m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0" class="fill-l"/>`),
  review: W(`<rect x="22" y="12" width="60" height="78" rx="6" class="fill-w"/><path d="M14 26h14M14 42h14M14 58h14M14 74h14"/><path d="M42 34l14 14M56 34L42 48" class="red"/><path d="M42 66l6 6 12-14"/>`),
  rules: W(`<rect x="18" y="16" width="64" height="76" rx="7" class="fill-w"/><rect x="36" y="9" width="28" height="13" rx="4" class="fill-l"/><path d="M30 42l4 4 7-8M48 43h22M30 60l4 4 7-8M48 61h22M48 78h22"/>`),
  star: W(`<path d="M50 8l10 28 30 1-24 18 9 29-25-17-25 17 9-29-24-18 30-1z" class="fill-l"/>`),
  arrow: W(`<path d="M10 60c20-40 50-40 66-10"/><path d="M64 46l13 6 4-14"/>`),
  // 대시보드: 판 위의 막대 셋과 오르는 선
  dash: W(`<rect x="10" y="14" width="80" height="72" rx="8" class="fill-w"/><rect x="22" y="54" width="10" height="20" rx="2" class="fill-l"/><rect x="41" y="44" width="10" height="30" rx="2" class="fill-l"/><rect x="60" y="34" width="10" height="40" rx="2" class="fill-l"/><path d="M20 42l18-9 14 6 22-15" class="red"/><path d="M66 24h8v8" class="red"/>`),
  // 시험 대비: 달력 한 장에 체크 둘
  today: W(`<rect x="14" y="20" width="72" height="68" rx="8" class="fill-w"/><path d="M14 38h72"/><rect x="14" y="20" width="72" height="18" rx="8" class="fill-l"/><path d="M32 12v16M68 12v16"/><path d="M28 56l5 5 9-10"/><path d="M52 56h20"/><path d="M28 74l5 5 9-10" class="red"/><path d="M52 74h14"/>`),
  // 시험 직전 한 장: 초승달과 종이
  moon: W(`<path d="M44 14a30 30 0 1 0 34 40 24 24 0 0 1-34-40z" class="fill-l"/><rect x="56" y="48" width="34" height="42" rx="5" class="fill-w"/><path d="M63 60h20M63 69h20M63 78h12"/><path d="M84 18l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>`),
};

/* 도는 배지 가운데의 작은 미토콘드리아 얼굴 */
export const BADGE = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <circle class="bg-disc" cx="60" cy="60" r="60"/>
  <g class="bg-ring"><defs><path id="bgp" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0"/></defs>
    <text><textPath href="#bgp" textLength="290" lengthAdjust="spacing">RANDOM CARD ✶ 한 장 뽑기 ✶ RANDOM CARD ✶ 한 장 뽑기 ✶</textPath></text></g>
  <g class="bg-face"><circle class="f" cx="60" cy="60" r="24"/>
    <circle class="e" cx="52" cy="55" r="2.8"/><path d="M63 55c2.5-2.5 6-2.5 8 0"/><path d="M49 64c5 7 17 7 22 0"/></g>
</svg>`;

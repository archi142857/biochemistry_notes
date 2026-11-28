/* 기말 계획과 공부 방식
   중간고사 준비 기록에서 가져온 것:
   - 모의고사 날을 먼저 고정하고, 밀리면 범위 대신 문제 수를 줄인다
   - 매일 끝에 그날 범위를 10분 복습하고, 자기 전에는 오늘 틀린 것만 다시 본다
   - 숫자 · 이름은 매일 짧게 따로 본다
   - 시험 직전 자료는 전날 밤에 만든다
   - 서술은 “그림 + 예 + 왜”를 한 세트로, 약어 대신 full name
   날짜마다 할 조각은 기말 대비 문서의 일정(생화학만, 시각 · 다른 일정은 뺌)을 따른다. */

export const EXAM = { d: '2026-12-09', at: '12:30', ko: '생화학2 기말고사', min: 75 };
export const MOCKS = [
  { d: '2026-12-06', ko: '미니 모의고사', n: 3, min: 45, scope: 'final', note: '3문항 · 45분 · 손으로 쓰고 채점' },
  { d: '2026-12-08', ko: '실전 모의고사', n: 6, min: 75, scope: 'final', note: '6문항 · 75분 · 교수 기준 채점 · 약점 정리' },
];

/* 조각: t 이름, go 주소(‘ch19:s-19-4a’ 꼴, 첫 번째가 바로가기), es 서술, figs 그림,
   kind: study(기본) · class(수업) · review(묶음 복습) · mock(모의고사) · eve(시험 직전 한 장) · exam */
export const PLAN = [
  { d: '2026-11-28', blocks: [
    { t: 'cytochrome bf → PS I → ferredoxin-NADP⁺ reductase → Z scheme', go: ['ch19:s-19-4a', 'ch19:s-19-4b', 'ch19:s-19-4c'], figs: ['zscheme'] },
    { t: 'Jagendorf · CF1-CF0 · oxidative phosphorylation vs 광합성 ★★★', go: ['ch19:s-19-5a', 'ch19:s-19-5b'], es: ['e-oxphos-photo'], figs: ['compare'] },
  ] },
  { d: '2026-11-29', blocks: [
    { t: 'photon 8개 계산 · cyclic flow ★★★ · accessory pigment · 배치 · herbicide', go: ['ch19:s-19-5c', 'ch19:s-19-6'], es: ['e-photon'], figs: ['thylakoid'] },
    { t: '19장 잇기: PS II · Mn center 복습 → 세균 vs 식물 (약점)', go: ['ch19:s-19-3a', 'ch19:s-19-3b', 'ch19:s-19-3c', 'ch19:s-19-2b'], es: ['e-h2o-nadph', 'e-bactplant'], figs: ['mn', 'bactrc'] },
    { t: 'NADPH vs NADH · Calvin cycle 3단계 · rubisco · Calvin cycle vs gluconeogenesis ★★★', go: ['ch20:s-20-0', 'ch20:s-20-1a', 'ch20:s-20-1b', 'ch20:s-20-1d'], es: ['e-calvin-gng'], figs: ['calvin3', 'rubisco'] },
  ] },
  { d: '2026-11-30', note: '생화학 수업 (28장 이어서)', blocks: [
    { t: 'oxygenase → amino acid ★★★ · hexose monophosphate pool · C6 + C3 → C5 ★★★', go: ['ch20:s-20-1c', 'ch20:s-20-1e'], figs: ['photoresp', 'regen'] },
    { t: '수업: 28장 이어서 — 배운 내용은 수업 뒤에 사이트에 더해요', kind: 'class', go: ['ch28'] },
    { t: 'Calvin cycle 한 바퀴 계산 (2바퀴) · sucrose · C4 (24 ATP) · pentose phosphate pathway', go: ['ch20:s-20-1f', 'ch20:s-20-2', 'ch20:s-20-3', 'ch20:s-20-4'], es: ['e-c5', 'e-photosyn'], figs: ['calvinfull', 'c4'] },
  ] },
  { d: '2026-12-01', blocks: [
    { t: '아미노산 합성의 세 가지 문제 ★★★ · nitrogenase · O₂ 민감 ★★★ · glutamate 효소 3개 ★★★', go: ['ch24:s-24-0', 'ch24:s-24-1a', 'ch24:s-24-1b'], es: ['e-nitrogenase', 'e-glutamate'], figs: ['nitrogenase', 'glnenz'] },
    { t: '6 family · essential vs nonessential · transamination · asparagine · proline · arginine · serine', go: ['ch24:s-24-2a', 'ch24:s-24-2b', 'ch24:s-24-2c', 'ch24:s-24-2d'], figs: ['families', 'glufam'] },
    { t: 'THF ★★★ · S-adenosylmethionine · activated methyl cycle ★★★ · serine → cysteine ★★★', go: ['ch24:s-24-2e', 'ch24:s-24-2f'], es: ['e-thf-methyl', 'e-ser-cys'], figs: ['thf', 'methyl'] },
  ] },
  { d: '2026-12-02', note: '생화학 수업', blocks: [
    { t: 'shikimate · chorismate · phenylalanine · tyrosine ★★★ · tryptophan ★★★', go: ['ch24:s-24-2g', 'ch24:s-24-2h'], figs: ['shikimate', 'trp'] },
    { t: '수업 — 배운 내용은 수업 뒤에 더해요', kind: 'class', go: ['ch28'] },
    { t: '조절 3가지 · enzyme multiplicity vs aspartokinase ★★★ · 유래 생체분자', go: ['ch24:s-24-3', 'ch24:s-24-4'], es: ['e-phe', 'e-multiplicity'], figs: ['branched'] },
  ] },
  { d: '2026-12-03', blocks: [
    { t: '28장 배운 데까지: 정확도 · 5′ → 3′와 ΔG ★★★ · fork · polymerase 3종 · topoisomerase', go: ['ch28:s-28-0', 'ch28:s-28-1a', 'ch28:s-28-1b', 'ch28:s-28-1c', 'ch28:s-28-2', 'ch28:s-28-3'], es: ['e-53', 'e-fork'], figs: ['deoxyribose', 'fork'] },
    { t: '처음부터 복습 ①: 19장 묶음 퀴즈', kind: 'review', go: ['ch19-cloze'], ch: 19 },
    { t: '처음부터 복습 ②: 20장 묶음 퀴즈', kind: 'review', go: ['ch20-cloze'], ch: 20 },
  ] },
  { d: '2026-12-04', blocks: [
    { t: '처음부터 복습 ③: 24장 묶음 퀴즈', kind: 'review', go: ['ch24-cloze'], ch: 24 },
    { t: '29장(12/2 진도만큼) + 28장 보완 — 수업 내용이 들어오면 채움', kind: 'class', go: ['ch28'] },
    { t: '작년 기출 서술 3 · 4 · 7 · 9번: 시간 재고 손으로', kind: 'review', go: ['essays'], es: ['e-h2o-nadph', 'e-oxphos-photo', 'e-calvin-gng', 'e-thf-methyl'] },
  ] },
  { d: '2026-12-05', blocks: [
    { t: '약점 다시: 두 번 이상 틀린 것 + 그림 백지 (19 · 20장)', kind: 'review', go: ['review:weak', 'figs'], figs: ['zscheme', 'thylakoid', 'compare', 'calvin3', 'regen', 'calvinfull', 'c4'] },
    { t: '그림 백지 (24 · 28장) + 남은 ★★★ 서술 2개', kind: 'review', go: ['figs'], figs: ['glnenz', 'thf', 'methyl', 'shikimate', 'trp', 'branched', 'fork'] },
  ] },
  { d: '2026-12-06', blocks: [
    { t: '숫자 한 장 · 반응식 리콜 + 불일치 표 확인', kind: 'review', go: ['numbers', 'rules'] },
    { t: '미니 모의고사: 3문항 · 45분 → 채점', kind: 'mock', mock: 0, go: ['exam'] },
  ] },
  { d: '2026-12-07', note: '마지막 수업', blocks: [
    { t: '28 · 29장 리콜', kind: 'review', go: ['ch28'] },
    { t: '수업 (RNA polymerase · sigma factor · promoter 등) — 배운 뒤에 더해요', kind: 'class', go: ['ch28'] },
  ] },
  { d: '2026-12-08', blocks: [
    { t: '실전 모의고사: 6문항 · 75분, 손으로', kind: 'mock', mock: 1, go: ['exam'] },
    { t: '교수 기준 채점 · 약점 정리', kind: 'review', go: ['review'] },
    { t: '약점 다시 + 시험 직전 한 장 만들기', kind: 'eve', go: ['eve'] },
  ] },
  { d: '2026-12-09', note: '시험 날', blocks: [
    { t: '아침: 시험 직전 한 장 — 틀린 곳 → 숫자 → ★★★ 그림', kind: 'eve', go: ['eve'], figs: ['zscheme', 'compare', 'regen', 'methyl', 'fork'] },
    { t: '12:30 생화학2 기말고사 (75분)', kind: 'exam', go: [] },
  ] },
];

/* 매일 하는 것 (공부 방식 7번: 기말 때 바꿀 점) */
export const ROUTINE = [
  { k: 'num', t: '숫자 · 이름 5분', d: '숫자 8개 + 이름 8개. 틀리면 힌트를 보고 한 번 더, 두 번째도 틀리면 정답.' },
  { k: 'ten', t: '하루 끝 10분 복습', d: '오늘 조각에서 카드 10장. 밤샘으로 몰리지 않게 그날 범위는 그날 닫아요.' },
  { k: 'recall', t: '자기 전 리콜', d: '오늘 틀린 것과 헷갈린 것만 다시. 맞히면 목록에서 빠져요.' },
];

/* 서술에서 피할 약어 → full name (처음에 full name을 쓰면 괄호 속 약어는 괜찮음) */
export const ABBR = [
  ['DHAP', 'dihydroxyacetone phosphate'], ['GAP', 'glyceraldehyde 3-phosphate'], ['G3P', 'glyceraldehyde 3-phosphate'],
  ['PEP', 'phosphoenolpyruvate'], ['PEPCK', 'phosphoenolpyruvate carboxykinase'], ['PDH', 'pyruvate dehydrogenase complex'],
  ['TCA', 'citric acid cycle'], ['ETC', 'electron transport chain'], ['OxPhos', 'oxidative phosphorylation'],
  ['RuBP', 'ribulose 1,5-bisphosphate'], ['3PG', '3-phosphoglycerate'], ['3-PG', '3-phosphoglycerate'], ['PGA', '3-phosphoglycerate'],
  ['G6P', 'glucose 6-phosphate'], ['F6P', 'fructose 6-phosphate'], ['FBP', 'fructose 1,6-bisphosphate'], ['F1,6BP', 'fructose 1,6-bisphosphate'],
  ['1,3-BPG', '1,3-bisphosphoglycerate'], ['BPG', '1,3-bisphosphoglycerate'], ['PFK', 'phosphofructokinase'], ['LDH', 'lactate dehydrogenase'],
  ['ADH', 'alcohol dehydrogenase'], ['TPI', 'triose phosphate isomerase'], ['OAA', 'oxaloacetate'], ['α-KG', 'α-ketoglutarate'], ['aKG', 'α-ketoglutarate'],
  ['PPP', 'pentose phosphate pathway'], ['FNR', 'ferredoxin-NADP⁺ reductase'], ['Fd', 'ferredoxin'], ['PQ', 'plastoquinone'], ['PQH2', 'plastoquinol'],
  ['BChl', 'bacteriochlorophyll'], ['BPh', 'bacteriopheophytin'], ['RC', 'reaction center'],
  ['THF', 'tetrahydrofolate'], ['SAM', 'S-adenosylmethionine'], ['SAH', 'S-adenosylhomocysteine'], ['PRPP', '5-phosphoribosyl-1-pyrophosphate'],
  ['DAHP', '3-deoxy-arabino-heptulosonate 7-phosphate'], ['GDH', 'glutamate dehydrogenase'], ['GOGAT', 'glutamate synthase'],
  ['SSB', 'single-strand binding protein'], ['PLP', 'pyridoxal phosphate'],
];

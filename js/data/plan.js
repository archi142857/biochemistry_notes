/* 공부 방식 (지난 시험 준비 기록에서 가져온 것)
   - 모의고사 날을 먼저 고정하고, 밀리면 범위 대신 문제 수를 줄인다
   - 매일 끝에 그날 범위를 10분 복습하고, 자기 전에는 오늘 틀린 것만 다시 본다
   - 숫자 · 이름은 매일 짧게 따로 본다
   - 시험 직전 자료는 전날 밤에 만든다
   - 서술은 “그림 + 예 + 왜”를 한 세트로, 약어 대신 full name
   날마다 할 조각은 정해 두지 않는다. 오늘 화면에서 기간과 범위를 고르면 planner.js가 만든다. */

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

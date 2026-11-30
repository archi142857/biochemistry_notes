/* 24.2c, 24.2d, 24.2g, 24.2h 경로 잇기: 단계마다 필요한 것(ATP, NADPH, 아미노기 주는 것…)을 골라 넣으면 반응이 일어나고,
   원자(탄소, 질소, 황)가 어디서 왔는지 색으로 따라간다. 갈림길에서는 갈 쪽을 고른다.
   variant: arg(α-ketoglutarate → proline, arginine), ser(3-phosphoglycerate → serine → glycine, cysteine),
            aro(phosphoenolpyruvate + erythrose 4-phosphate → chorismate → phenylalanine, tyrosine), trp(chorismate → tryptophan) */
import { s, h, txt, loop, card, pane, button, sayer, tally, movers, REDUCED } from './kit.js';

const CHIP = {
  ATP: 'ATP', NADPH: 'NADPH', NADH: 'NADH', NAD: 'NAD⁺', NH4: 'NH₄⁺', GLU: 'glutamate', GLN: 'glutamine', CP: 'carbamoyl phosphate',
  ASP: 'aspartate', SER: 'serine', THF: 'tetrahydrofolate', HCY: 'homocysteine', MET: 'methionine', H2O: 'H₂O', CO2: 'CO₂',
  E4P: 'erythrose 4-phosphate', PEP: 'phosphoenolpyruvate', PRPP: 'PRPP',
};
/* 원자 묶음: [이름, [[원소, 출처], ...]]. 출처 키는 variant의 ORIG */
const rep = (n, el, o) => Array.from({ length: n }, () => [el, o]);
const RING = [['C', 'p1'], ['C', 'p1'], ['C', 'e'], ['C', 'e'], ['C', 'e'], ['C', 'e']];

const V = {
  arg: {
    title: 'α-ketoglutarate에서 proline과 arginine까지',
    lead: '단계마다 필요한 것을 아래에서 골라 넣어 보세요. 맞는 것을 다 넣으면 반응이 일어나요. glutamic γ-semialdehyde에서 길이 갈라지니 proline과 arginine을 둘 다 가 보세요. 원자 색은 어디서 왔는지예요.',
    orig: { k: ['α-ketoglutarate', 1], a: ['NH₄⁺ (glutamate dehydrogenase)', 2], g: ['glutamate (transamination)', 3], c: ['carbamoyl phosphate', 4], d: ['aspartate', 5], ph: ['phosphate', 0] },
    chips: ['NH4', 'NADPH', 'ATP', 'GLU', 'CP', 'ASP', 'NADH', 'CO2', 'SER'],
    start: 'akg',
    mol: {
      akg: ['α-ketoglutarate', [['C5 뼈대', rep(5, 'C', 'k')]]],
      glu: ['glutamate', [['C5', rep(5, 'C', 'k')], ['α-N', [['N', 'a']]]]],
      gp: ['γ-glutamyl phosphate', [['C5', rep(5, 'C', 'k')], ['α-N', [['N', 'a']]], ['acyl-phosphate', [['P', 'ph']]]]],
      gsa: ['glutamic γ-semialdehyde', [['C5 (γ-CHO)', rep(5, 'C', 'k')], ['α-N', [['N', 'a']]]]],
      p5c: ['Δ¹-pyrroline 5-carboxylate', [['5각 고리 (C4 + N)', [...rep(4, 'C', 'k'), ['N', 'a']]], ['COO⁻', [['C', 'k']]]]],
      pro: ['proline', [['5각 고리 (C4 + N)', [...rep(4, 'C', 'k'), ['N', 'a']]], ['COO⁻', [['C', 'k']]]]],
      orn: ['ornithine', [['C5', rep(5, 'C', 'k')], ['α-N', [['N', 'a']]], ['δ-N', [['N', 'g']]]]],
      cit: ['citrulline', [['C5', rep(5, 'C', 'k')], ['α-N', [['N', 'a']]], ['δ-N', [['N', 'g']]], ['carbamoyl', [['C', 'c'], ['N', 'c']]]]],
      asa: ['argininosuccinate', [['C5', rep(5, 'C', 'k')], ['α-N', [['N', 'a']]], ['δ-N', [['N', 'g']]], ['carbamoyl', [['C', 'c'], ['N', 'c']]], ['aspartate', [['N', 'd'], ...rep(4, 'C', 'd')]]]],
      arg: ['arginine', [['C5', rep(5, 'C', 'k')], ['α-N', [['N', 'a']]], ['guanidino', [['N', 'g'], ['C', 'c'], ['N', 'c'], ['N', 'd']]]]],
    },
    steps: [
      { from: 'akg', to: 'glu', enz: 'glutamate dehydrogenase', type: '환원적 아미노화', need: ['NH4', 'NADPH'], out: ['NADP⁺', 'H₂O'], say: 'α-ketoglutarate에 NH₄⁺를 붙이고 NADPH로 환원해 glutamate가 됐어요(transamination으로도 만들 수 있어요).' },
      { from: 'glu', to: 'gp', enz: 'glutamate 5-kinase', type: '인산화', need: ['ATP'], out: ['ADP'], say: 'ATP로 곁사슬(γ) carboxyl을 인산화해 acyl-phosphate를 만들었어요. 다음 환원을 위해 자리를 잡은 거예요.' },
      { from: 'gp', to: 'gsa', enz: 'γ-glutamyl phosphate reductase', type: '환원', need: ['NADPH'], out: ['NADP⁺', 'Pi'], say: 'NADPH로 환원하며 phosphate가 떨어져 곁사슬 끝이 aldehyde가 됐어요: glutamic γ-semialdehyde. 여기서 길이 갈라져요.' },
      { from: 'gsa', to: 'p5c', enz: '저절로 고리 닫기', type: '고리 닫기 (물 빠짐)', need: [], out: ['H₂O'], branch: 'proline 쪽', say: 'α-아미노기가 곁사슬의 aldehyde와 만나 물이 빠지며 저절로 5각 고리가 닫혔어요(효소 없이).' },
      { from: 'p5c', to: 'pro', enz: 'pyrroline 5-carboxylate reductase', type: '환원', need: ['NADPH'], out: ['NADP⁺'], say: 'NADPH로 고리의 C=N을 환원하면 proline이에요.' },
      { from: 'gsa', to: 'orn', enz: 'ornithine aminotransferase', type: 'transamination', need: ['GLU'], out: ['α-ketoglutarate'], branch: 'arginine 쪽', say: 'glutamate의 아미노기를 aldehyde 자리로 옮겨(transamination) ornithine이 됐어요. 이제 urea cycle로 들어가요.', why: { NH4: 'NH₄⁺를 바로 붙이지 않아요. glutamate의 아미노기를 옮겨요(transamination).' } },
      { from: 'orn', to: 'cit', enz: 'ornithine transcarbamoylase', type: 'carbamoyl 붙이기', need: ['CP'], out: ['Pi'], say: 'carbamoyl phosphate의 carbamoyl(C 하나, N 하나)이 δ-N에 붙어 citrulline이 됐어요.' },
      { from: 'cit', to: 'asa', enz: 'argininosuccinate synthetase', type: '축합 (ATP → AMP + PPi)', need: ['ASP', 'ATP'], out: ['AMP', 'PPi'], say: 'ATP를 AMP + PPi로 쓰며 aspartate가 통째로 붙어 argininosuccinate가 됐어요.' },
      { from: 'asa', to: 'arg', enz: 'argininosuccinase', type: '쪼개기', need: [], out: ['fumarate'], say: 'aspartate의 탄소 4개가 fumarate로 떨어져 나가고 질소 하나만 남아 arginine이 됐어요. 질소 4개가 어디서 왔는지 색을 보세요.' },
    ],
    notes: [
      '경로는 슬라이드 9 p.7과 교과서 그대로예요: glutamate → γ-glutamyl phosphate → glutamic γ-semialdehyde, 고리가 닫히면 Δ¹-pyrroline 5-carboxylate → proline, transamination이면 ornithine → urea cycle → arginine. 작년 기말 8번은 α-ketoglutarate부터 묻었어요.',
      'arginine의 질소 넷: α-N은 glutamate의 아미노기(NH₄⁺에서), δ-N은 ornithine을 만든 transamination(glutamate)에서, guanidino의 나머지 둘은 carbamoyl phosphate와 aspartate에서 와요. guanidino의 탄소는 carbamoyl phosphate(HCO₃⁻)에서 와요.',
      'E. coli는 glutamate에 acetyl을 먼저 붙여(N-acetylglutamate) 고리가 저절로 닫히지 않게 하고 ornithine 앞에서 떼요. 그림은 슬라이드와 교과서의 간단한 길이에요.',
      'carbamoyl phosphate는 HCO₃⁻ + NH₃(또는 glutamine) + ATP 2개로 만들어요. argininosuccinate synthetase는 ATP를 AMP + PPi로 써요.',
    ],
  },
  ser: {
    title: '3-phosphoglycerate에서 serine, glycine, cysteine까지',
    lead: '단계마다 필요한 것을 골라 넣어 보세요. serine에서 길이 갈라지니 glycine과 cysteine을 둘 다 가 보세요. cysteine에서 황이 어디서 오는지 색으로 보세요.',
    orig: { p: ['3-phosphoglycerate', 1], g: ['glutamate (transamination)', 2], h: ['homocysteine', 4], m: ['황 (methionine → homocysteine)', 5], ph: ['phosphate', 0] },
    chips: ['NAD', 'GLU', 'H2O', 'THF', 'HCY', 'NADPH', 'ATP', 'MET', 'NH4'],
    start: 'pg3',
    mol: {
      pg3: ['3-phosphoglycerate', [['C3', rep(3, 'C', 'p')], ['phosphate', [['P', 'ph']]]]],
      php: ['3-phosphohydroxypyruvate', [['C3 (C=O)', rep(3, 'C', 'p')], ['phosphate', [['P', 'ph']]]]],
      pse: ['3-phosphoserine', [['C3', rep(3, 'C', 'p')], ['α-N', [['N', 'g']]], ['phosphate', [['P', 'ph']]]]],
      ser: ['serine', [['C3', rep(3, 'C', 'p')], ['α-N', [['N', 'g']]]]],
      gly: ['glycine', [['C2', rep(2, 'C', 'p')], ['α-N', [['N', 'g']]]]],
      cth: ['cystathionine', [['serine 쪽 C3', rep(3, 'C', 'p')], ['α-N', [['N', 'g']]], ['S', [['S', 'm']]], ['homocysteine 쪽 C4', rep(4, 'C', 'h')], ['N', [['N', 'h']]]]],
      cys: ['cysteine', [['C3', rep(3, 'C', 'p')], ['α-N', [['N', 'g']]], ['SH', [['S', 'm']]]]],
    },
    steps: [
      { from: 'pg3', to: 'php', enz: '3-phosphoglycerate dehydrogenase', type: 'oxidation', need: ['NAD'], out: ['NADH'], say: '① oxidation: C2의 OH를 NAD⁺로 산화해 ketone(3-phosphohydroxypyruvate)이 됐어요.', why: { NADPH: '산화 단계예요. 전자를 받아 갈 NAD⁺가 필요해요.' } },
      { from: 'php', to: 'pse', enz: 'phosphoserine aminotransferase', type: 'transamination', need: ['GLU'], out: ['α-ketoglutarate'], say: '② transamination: glutamate의 아미노기가 ketone 자리로 와 3-phosphoserine이 됐어요.' },
      { from: 'pse', to: 'ser', enz: 'phosphoserine phosphatase', type: 'hydrolysis', need: ['H2O'], out: ['Pi'], say: '③ hydrolysis: 물로 phosphate를 떼어 serine이 됐어요. 여기서 길이 갈라져요.' },
      { from: 'ser', to: 'gly', enz: 'serine hydroxymethyltransferase', type: 'one-carbon 넘기기', need: ['THF'], out: ['N⁵,N¹⁰-methylene-THF', 'H₂O'], branch: 'glycine 쪽', say: 'serine의 곁사슬 탄소(C3)가 tetrahydrofolate로 넘어가 N⁵,N¹⁰-methylene-THF가 되고 glycine(C2)이 남았어요. 이 one-carbon이 activated methyl cycle로 이어져요(24.2f).' },
      { from: 'ser', to: 'cth', enz: 'cystathionine β-synthase', type: '축합', need: ['HCY'], out: ['H₂O'], branch: 'cysteine 쪽', say: 'serine과 homocysteine이 합쳐져 cystathionine이 됐어요. serine의 OH 자리에 homocysteine의 S가 붙었어요.', why: { MET: 'methionine을 바로 쓰지 않아요. methionine이 SAM으로 methyl을 주고 남은 homocysteine이 황을 줘요(24.2f).', NH4: '질소는 필요 없어요. 황을 줄 것이 필요해요.' } },
      { from: 'cth', to: 'cys', enz: 'cystathionine γ-lyase', type: '쪼개기와 탈아미노', need: ['H2O'], out: ['α-ketobutyrate', 'NH₄⁺'], say: 'cystathionine이 쪼개져 cysteine과 α-ketobutyrate + NH₄⁺가 됐어요. cysteine의 뼈대와 N은 serine 것이고 황만 homocysteine에서 왔어요.' },
    ],
    notes: [
      'serine 3단계(oxidation, transamination, hydrolysis)는 슬라이드 9 p.7 그대로예요. 1118 수업: ‘시작물질은 세린 끝나는 물질은 시스테인’ 같은 문제를 좋아한다고 했어요.',
      'serine + THF → glycine + N⁵,N¹⁰-methylene-THF (슬라이드 p.7). 효소 serine hydroxymethyltransferase는 PLP를 써요(교과서).',
      'cysteine: homocysteine + serine → cystathionine(cystathionine β-synthase) → cysteine + α-ketobutyrate + NH₄⁺ (슬라이드 p.10). 슬라이드 p.7의 ‘황은 methionine에서’는 methionine → SAM → homocysteine을 거친다는 뜻이에요.',
      '사람의 cystathionine β-synthase는 PLP를 쓰고, 이 효소가 없으면 homocysteine이 쌓여요(교과서, 시험 범위 밖).',
    ],
  },
  aro: {
    title: 'phosphoenolpyruvate + erythrose 4-phosphate에서 phenylalanine과 tyrosine까지',
    lead: '단계마다 필요한 것을 골라 넣어 보세요. 아무것도 필요 없는 단계는 ‘이 단계 진행’을 눌러요. 탄소 색을 보면 고리, carboxyl, 곁사슬이 어느 분자에서 왔는지 보여요. prephenate에서 phenylalanine과 tyrosine으로 갈라져요.',
    orig: { p1: ['phosphoenolpyruvate ①', 1], e: ['erythrose 4-phosphate', 3], p2: ['phosphoenolpyruvate ②', 2], g: ['glutamate (transamination)', 4], ph: ['phosphate', 0] },
    chips: ['E4P', 'NADPH', 'ATP', 'PEP', 'GLU', 'NAD', 'NADH', 'GLN', 'SER', 'CO2'],
    start: 'pep',
    mol: {
      pep: ['phosphoenolpyruvate', [['C3', rep(3, 'C', 'p1')], ['phosphate', [['P', 'ph']]]]],
      dahp: ['3-deoxy-arabino-heptulosonate 7-phosphate', [['C7', [...rep(3, 'C', 'p1'), ...rep(4, 'C', 'e')]], ['phosphate', [['P', 'ph']]]]],
      dhq: ['3-dehydroquinate', [['고리', RING], ['COO⁻', [['C', 'p1']]]]],
      dhs: ['3-dehydroshikimate', [['고리', RING], ['COO⁻', [['C', 'p1']]]]],
      shk: ['shikimate (C7)', [['고리', RING], ['COO⁻', [['C', 'p1']]]]],
      s3p: ['shikimate 3-phosphate', [['고리', RING], ['COO⁻', [['C', 'p1']]], ['phosphate', [['P', 'ph']]]]],
      epsp: ['5-enolpyruvylshikimate 3-phosphate', [['고리', RING], ['COO⁻', [['C', 'p1']]], ['phosphate', [['P', 'ph']]], ['enolpyruvyl', rep(3, 'C', 'p2')]]],
      cho: ['chorismate (C10)', [['고리', RING], ['COO⁻', [['C', 'p1']]], ['enolpyruvyl', rep(3, 'C', 'p2')]]],
      pre: ['prephenate', [['고리', RING], ['COO⁻', [['C', 'p1']]], ['pyruvyl', rep(3, 'C', 'p2')]]],
      ppy: ['phenylpyruvate', [['benzene 고리', RING], ['곁사슬', rep(3, 'C', 'p2')]]],
      phe: ['phenylalanine', [['benzene 고리', RING], ['곁사슬', rep(3, 'C', 'p2')], ['α-N', [['N', 'g']]]]],
      hpp: ['4-hydroxyphenylpyruvate', [['고리 (para-OH)', RING], ['곁사슬', rep(3, 'C', 'p2')]]],
      tyr: ['tyrosine', [['고리 (para-OH)', RING], ['곁사슬', rep(3, 'C', 'p2')], ['α-N', [['N', 'g']]]]],
    },
    steps: [
      { from: 'pep', to: 'dahp', enz: 'DAHP synthase', type: '축합 (C3 + C4)', need: ['E4P'], out: ['Pi'], say: 'phosphoenolpyruvate(C3, glycolysis)와 erythrose 4-phosphate(C4, pentose phosphate pathway)가 합쳐져 C7 당(DAHP)이 됐어요. 이 효소가 committed step이에요.' },
      { from: 'dahp', to: 'dhq', enz: '3-dehydroquinate synthase', type: '고리 닫기', need: [], out: ['Pi'], say: 'phosphate가 빠지며 6각 고리가 닫혔어요(3-dehydroquinate).', why: { NAD: '이 효소는 NAD⁺를 잠깐 썼다가 같은 단계에서 다시 NAD⁺로 돌려놓아요. 알짜로는 쓰지 않아요.' } },
      { from: 'dhq', to: 'dhs', enz: '3-dehydroquinate dehydratase', type: '탈수', need: [], out: ['H₂O'], say: '물이 빠졌어요(3-dehydroshikimate).' },
      { from: 'dhs', to: 'shk', enz: 'shikimate dehydrogenase', type: '환원', need: ['NADPH'], out: ['NADP⁺'], say: 'NADPH로 환원해 shikimate(C7)가 됐어요.' },
      { from: 'shk', to: 's3p', enz: 'shikimate kinase', type: '인산화', need: ['ATP'], out: ['ADP'], say: 'ATP로 3번 OH를 인산화했어요(shikimate 3-phosphate).' },
      { from: 's3p', to: 'epsp', enz: 'EPSP synthase', type: 'phosphoenolpyruvate 하나 더', need: ['PEP'], out: ['Pi'], say: '두 번째 phosphoenolpyruvate의 enolpyruvyl(C3)이 붙었어요. 탄소가 10개가 됐어요.' },
      { from: 'epsp', to: 'cho', enz: 'chorismate synthase', type: 'phosphate 빼기', need: [], out: ['Pi'], say: 'phosphate가 빠져 chorismate(C10)가 됐어요. phosphoenolpyruvate 둘(3 + 3)과 erythrose 4-phosphate 하나(4) = 10.' },
      { from: 'cho', to: 'pre', enz: 'chorismate mutase', type: '자리 옮기기 (재배열)', need: [], out: [], say: 'enolpyruvyl이 고리의 다른 탄소로 옮겨 붙어 prephenate가 됐어요. 여기서 phenylalanine과 tyrosine이 갈라져요.' },
      { from: 'pre', to: 'ppy', enz: 'prephenate dehydratase', type: '탈탄산과 탈수', need: [], out: ['CO₂', 'H₂O'], branch: 'phenylalanine 쪽', say: '고리의 carboxyl(CO₂)과 OH(H₂O)가 빠져 고리가 benzene이 됐어요(phenylpyruvate).' },
      { from: 'ppy', to: 'phe', enz: 'aminotransferase', type: 'transamination', need: ['GLU'], out: ['α-ketoglutarate'], say: 'glutamate의 아미노기를 받아 phenylalanine이 됐어요. 고리 탄소 6개는 erythrose 4-phosphate 4개와 첫 phosphoenolpyruvate 2개, 곁사슬 3개는 두 번째 phosphoenolpyruvate예요.' },
      { from: 'pre', to: 'hpp', enz: 'prephenate dehydrogenase', type: '산화적 탈탄산', need: ['NAD'], out: ['NADH', 'CO₂'], branch: 'tyrosine 쪽', say: 'NAD⁺로 산화하며 carboxyl이 CO₂로 빠지고 OH는 남아요(4-hydroxyphenylpyruvate).' },
      { from: 'hpp', to: 'tyr', enz: 'aminotransferase', type: 'transamination', need: ['GLU'], out: ['α-ketoglutarate'], say: 'glutamate의 아미노기를 받아 tyrosine이 됐어요. phenylalanine과의 차이는 para 자리의 OH 하나예요.' },
    ],
    notes: [
      '경로와 이름은 슬라이드 9 p.11–12(교과서 Figure 24.13, 24.14)예요. 구조식은 시험에 내지 않지만 용어와 흐름은 알아야 해요(1123). 묻는 형태: phenylalanine 생합성, glycolysis나 pentose phosphate pathway의 중간물질로, phosphoenolpyruvate나 erythrose 4-phosphate로.',
      '탄소의 출처: DAHP의 탄소 1–3은 phosphoenolpyruvate, 4–7은 erythrose 4-phosphate예요. 고리는 2번과 7번 탄소가 이어져 닫히므로 고리 6개 = phosphoenolpyruvate 2 + erythrose 4-phosphate 4, carboxyl은 phosphoenolpyruvate의 C1이에요. prephenate에서 빠지는 CO₂는 고리의 carboxyl이에요.',
      '3-dehydroquinate synthase는 NAD⁺를 잠깐 썼다가 되돌려 놓아 알짜 NADH가 생기지 않아요(교과서). 녹음에서 NAD⁺를 말해도 계산에는 넣지 않아요.',
      'E. coli는 prephenate에서 tyrosine을 바로 만들고, 사람은 phenylalanine을 hydroxylation해 tyrosine을 만들어요(24.2a).',
    ],
  },
  trp: {
    title: 'chorismate에서 tryptophan까지',
    lead: '단계마다 필요한 것을 골라 넣어 보세요. 아무것도 필요 없는 단계는 ‘이 단계 진행’을 눌러요. 질소 둘과 탄소가 어디서 오는지 색으로 보세요. 1123 수업: tryptophan 생합성을 설명하면 고민할 것이 많아요.',
    orig: { p1: ['phosphoenolpyruvate ① (고리, carboxyl)', 1], e: ['erythrose 4-phosphate (고리)', 3], p2: ['phosphoenolpyruvate ② (enolpyruvyl)', 2], q: ['glutamine의 amide N', 4], r: ['PRPP의 ribose', 5], s: ['serine', 6], ph: ['phosphate', 0] },
    chips: ['GLN', 'PRPP', 'SER', 'GLU', 'NH4', 'ATP', 'NADPH', 'PEP'],
    start: 'cho',
    mol: {
      cho: ['chorismate', [['고리', RING], ['COO⁻', [['C', 'p1']]], ['enolpyruvyl', rep(3, 'C', 'p2')]]],
      ant: ['anthranilate', [['고리', RING], ['COO⁻', [['C', 'p1']]], ['N', [['N', 'q']]]]],
      pra: ['N-(5′-phosphoribosyl)anthranilate', [['고리', RING], ['COO⁻', [['C', 'p1']]], ['N', [['N', 'q']]], ['ribose', rep(5, 'C', 'r')], ['phosphate', [['P', 'ph']]]]],
      cdrp: ['1-(o-carboxyphenylamino)-1-deoxyribulose 5-phosphate', [['고리', RING], ['COO⁻', [['C', 'p1']]], ['N', [['N', 'q']]], ['ribulose (고리 열림)', rep(5, 'C', 'r')], ['phosphate', [['P', 'ph']]]]],
      igp: ['indole-3-glycerol phosphate', [['benzene 고리', RING], ['5각 고리 (N + C 2)', [['N', 'q'], ['C', 'r'], ['C', 'r']]], ['glycerol phosphate', [...rep(3, 'C', 'r'), ['P', 'ph']]]]],
      ind: ['indole', [['benzene 고리', RING], ['5각 고리 (N + C 2)', [['N', 'q'], ['C', 'r'], ['C', 'r']]]]],
      trp: ['tryptophan', [['benzene 고리', RING], ['5각 고리 (N + C 2)', [['N', 'q'], ['C', 'r'], ['C', 'r']]], ['serine (곁사슬, α-N)', [...rep(3, 'C', 's'), ['N', 's']]]]],
    },
    steps: [
      { from: 'cho', to: 'ant', enz: 'anthranilate synthase', type: '아미노기 바로 넣기', need: ['GLN'], out: ['pyruvate', 'glutamate'], say: 'glutamine의 amide N이 chorismate 고리에 바로 들어가고 enolpyruvyl이 pyruvate로 떨어져 anthranilate가 됐어요. phenylalanine과 tyrosine은 마지막에 transamination을 했는데 여기는 처음부터 질소가 들어가요.', why: { GLU: 'glutamate의 transamination이 아니에요. glutamine의 amide N이 chorismate에 바로 들어가요.', NH4: '세포 안에서는 NH₄⁺ 대신 glutamine의 amide N을 써요.' } },
      { from: 'ant', to: 'pra', enz: 'anthranilate phosphoribosyltransferase', type: 'ribose 붙이기', need: ['PRPP'], out: ['PPi'], say: 'PRPP(5-phosphoribosyl-1-pyrophosphate)의 ribose 5-phosphate가 N에 붙고 PPi가 떨어졌어요.' },
      { from: 'pra', to: 'cdrp', enz: 'phosphoribosylanthranilate isomerase', type: '고리 열기 (재배열)', need: [], out: [], say: 'ribose 고리가 열리며 재배열돼 ribulose 모양이 됐어요.' },
      { from: 'cdrp', to: 'igp', enz: 'indole-3-glycerol phosphate synthase', type: '고리 닫기 (탈탄산, 탈수)', need: [], out: ['CO₂', 'H₂O'], say: 'anthranilate의 carboxyl이 CO₂로 빠지고 물이 빠지며 새 5각 고리가 닫혔어요: indole 고리. 풀었던 고리를 다른 모양으로 다시 만든 거예요.' },
      { from: 'igp', to: 'ind', enz: 'tryptophan synthase (α)', type: '쪼개기', need: [], out: ['glyceraldehyde 3-phosphate'], say: 'glycerol phosphate 쪽(C3)이 glyceraldehyde 3-phosphate로 떨어져 indole이 남았어요. 처음 넣은 N은 이제 고리 안의 N이에요.' },
      { from: 'ind', to: 'trp', enz: 'tryptophan synthase (β)', type: 'serine 통째로 붙이기', need: ['SER'], out: ['H₂O'], say: 'serine이 통째로 indole에 붙어(물이 빠짐) tryptophan이 됐어요. α-N과 곁사슬 탄소 3개가 serine 것이에요.', why: { GLU: '마지막에 transamination을 하지 않아요. serine이 아미노기까지 통째로 들어와요.' } },
    ],
    notes: [
      '경로는 슬라이드 9 p.13(교과서 Figure 24.15) 그대로예요. 특이점 셋: chorismate에 아미노기가 바로 들어가요(glutamine), 고리를 풀었다가 다시 만들어요(indole), glutamate가 아니라 serine이 통째로 들어와요.',
      '탄소 11개 = benzene 고리 6(chorismate에서, 처음에는 phosphoenolpyruvate와 erythrose 4-phosphate) + 5각 고리 탄소 2(PRPP의 ribose) + serine 3. 질소 2개 = glutamine의 amide N(고리 안) + serine의 α-N.',
      'tryptophan synthase는 α와 β 두 subunit이에요. α에서 나온 indole은 밖으로 나가지 않고 효소 안의 통로를 지나 β로 가서 serine과 만나요(교과서).',
      '1123 수업: tryptophan은 가장 만들기 어려운 essential amino acid라 반드시 먹어야 해요.',
    ],
  },
};
const COL = ['po-0', 'po-1', 'po-2', 'po-3', 'po-4', 'po-5', 'po-6'];

export function mount(root, variant = 'arg') {
  const D = V[variant] || V.arg;
  const ui = card(root, { title: D.title, lead: D.lead, notes: D.notes });
  const say = sayer(ui.say);
  const mv = movers();
  let lp = null;
  const kick = () => { if (lp) lp.kick(); };
  const st = {};
  const init = () => Object.assign(st, { cur: D.start, step: null, put: [], done: [], hist: [], atp: 0, nadph: 0, nadh: 0, busy: false, auto: false, seen: new Set() });
  init();

  /* 그림: 지금 분자와 다음 반응 */
  const A = pane(ui.stage, '지금 분자와 다음 단계', '0 0 440 330', '지금 분자의 원자와 다음 반응');
  const v = A.svg;
  const molG = s('g', {}, v), nextG = s('g', {}, v), fly = s('g', {}, v);
  const legend = s('g', {}, v);
  /* 단계 목록 */
  const list = h('ol', { class: 'pa-list' });
  const side = h('div', { class: 'pa-side' }, ui.stage);
  h('div', { class: 'pa-cap' }, side, '경로');
  side.appendChild(list);

  const tray = h('div', { class: 'pa-tray', role: 'group', 'aria-label': '넣을 것' });
  ui.stage.after(tray);
  const cb = {};
  D.chips.forEach((c) => { cb[c] = button(tray, CHIP[c], () => putChip(c), 'pa-chip'); });

  const tl = tally(ui.root, [['steps', '지난 단계'], ['c', '지금 탄소'], ['n', '지금 질소'], ['atp', 'ATP'], ['nadph', 'NADPH'], ['nadh', 'NADH 생김']]);
  ui.say.after(tl.el);
  button(ui.ctl, '이 단계 진행', () => go(true), 'btn sm');
  button(ui.ctl, '필요한 것 보기', () => hint(), 'btn ghost sm');
  button(ui.ctl, '한 단계 뒤로', () => back(false), 'btn ghost sm');
  button(ui.ctl, '끝까지 자동으로', () => { st.auto = true; autoNext(); }, 'btn ghost sm');
  button(ui.ctl, '처음으로', () => { init(); mv.clear(); fly.textContent = ''; say('처음 분자로 되돌렸어요.', true); draw(); }, 'btn ghost sm');

  const outs = (k) => D.steps.filter((x) => x.from === k);
  const molAtoms = (k) => D.mol[k][1].flatMap(([, a]) => a);
  const count = (k, el) => molAtoms(k).filter(([e]) => e === el).length;

  /* 원자 그리기: 묶음마다 이름, 원자 하나에 동그라미 하나 */
  function layout(k, y) {
    const groups = D.mol[k][1];
    const n = groups.reduce((a, [, at]) => a + at.length, 0);
    const lw = (t) => t.length * 6.3 + 6;
    let gap = 24;
    const total = (g) => groups.reduce((a, [label, at]) => a + Math.max(at.length * g, lw(label)), 0) + (groups.length - 1) * 10;
    while (gap > 13 && total(gap) > 420) gap -= 1;
    let x = 220 - total(gap) / 2;
    const out = [];
    groups.forEach(([label, at], gi) => {
      const w = Math.max(at.length * gap, lw(label));
      let ax = x + (w - at.length * gap) / 2 + gap / 2;
      at.forEach(([el, o]) => { out.push({ x: ax, y, el, o, g: gi }); ax += gap; });
      out.push({ label, x: x + w / 2, y: y + 26, g: gi, isLabel: true });
      x += w + 10;
    });
    void n;
    return out;
  }
  function atom(parent, a, scale = 1) {
    const cls = 'pa-a ' + COL[D.orig[a.o] ? D.orig[a.o][1] : 0] + ' el-' + a.el;
    const g = s('g', { class: cls, transform: `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})` }, parent);
    const r = 8.6 * scale;
    if (a.el === 'N') s('rect', { x: -r, y: -r, width: 2 * r, height: 2 * r, rx: 3 }, g);
    else if (a.el === 'S') s('path', { d: `M0 ${-r - 1.5}L${r + 1.5} 0L0 ${r + 1.5}L${-r - 1.5} 0Z` }, g);
    else s('circle', { r: a.el === 'P' ? r * 0.85 : r }, g);
    if (a.el !== 'C') s('text', { y: 3.4, 'text-anchor': 'middle', class: 'pa-el' }, g, a.el);
    return g;
  }
  function drawMol(k, y, parent, big) {
    s('text', { x: 220, y: y - 22, 'text-anchor': 'middle', class: big ? 't-m t-b' : 't-s t-b t-mute' }, parent, D.mol[k][0]);
    layout(k, y).forEach((a) => {
      if (a.isLabel) s('text', { x: a.x, y: a.y, 'text-anchor': 'middle', class: 't-s t-mute' }, parent, a.label);
      else atom(parent, a);
    });
  }
  function drawLegend() {
    legend.textContent = '';
    const used = new Set(molAtoms(st.cur).map(([, o]) => o));
    const keys = Object.keys(D.orig).filter((o) => used.has(o));
    let x = 14, y = 322;
    const rows = [[]];
    keys.forEach((o) => { const w = 26 + D.orig[o][0].length * 6.2; const r = rows[rows.length - 1]; const used2 = r.reduce((a, q) => a + q[1], 0); if (r.length && 14 + used2 + w > 436) rows.push([[o, w]]); else r.push([o, w]); });
    y = 322 - (rows.length - 1) * 18;
    rows.forEach((r) => {
      x = 14;
      r.forEach(([o, w]) => {
        const a = { x: x + 6, y: y - 4, el: molAtoms(st.cur).find(([, q]) => q === o)[0], o };
        atom(legend, a, 0.75);
        s('text', { x: x + 16, y, class: 't-s t-mute' }, legend, D.orig[o][0]);
        x += w;
      });
      y += 18;
    });
  }

  function draw() {
    molG.textContent = ''; nextG.textContent = '';
    drawMol(st.cur, 70, molG, true);
    const nx = outs(st.cur);
    const sp = st.step;
    if (!nx.length) {
      s('text', { x: 220, y: 170, 'text-anchor': 'middle', class: 't-m t-b t-ok' }, nextG, '끝까지 왔어요');
      const other = D.steps.find((x) => x.branch && !st.seen.has(x));
      if (other) {
        const g = s('g', { class: 'pa-br', tabindex: 0, role: 'button', 'aria-label': '다른 쪽 가 보기: ' + other.branch }, nextG);
        s('rect', { x: 120, y: 190, width: 200, height: 34, rx: 17 }, g);
        s('text', { x: 220, y: 212, 'text-anchor': 'middle', class: 't-s t-b' }, g, `다른 쪽 가 보기: ${other.branch}`);
        g.addEventListener('click', () => toBranch());
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toBranch(); } });
      } else if (D.steps.some((x) => x.branch)) s('text', { x: 220, y: 194, 'text-anchor': 'middle', class: 't-s t-mute' }, nextG, '갈림길의 두 쪽을 모두 가 봤어요.');
    } else if (nx.length > 1 && !sp) {
      s('text', { x: 220, y: 136, 'text-anchor': 'middle', class: 't-s t-b' }, nextG, '갈림길: 갈 쪽을 골라 주세요');
      nx.forEach((x, i) => {
        const cx = 120 + i * 200;
        const g = s('g', { class: 'pa-br', tabindex: 0, role: 'button', 'aria-label': x.branch }, nextG);
        s('rect', { x: cx - 88, y: 150, width: 176, height: 64, rx: 14 }, g);
        s('text', { x: cx, y: 174, 'text-anchor': 'middle', class: 't-s t-b' }, g, x.branch);
        s('text', { x: cx, y: 192, 'text-anchor': 'middle', class: 't-s t-mute' }, g, '→ ' + D.mol[x.to][0]);
        s('text', { x: cx, y: 206, 'text-anchor': 'middle', class: 't-s t-mute' }, g, x.enz);
        const pickIt = () => { st.step = x; st.put = []; say(`${x.branch}: ${x.enz}. 필요한 것을 골라 넣어 보세요${x.need.length ? '' : '(필요한 것이 없으면 ‘이 단계 진행’)'}.`, true); draw(); };
        g.addEventListener('click', pickIt);
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickIt(); } });
      });
    } else {
      const x = sp || nx[0];
      if (!sp) { st.step = x; st.put = []; }
      s('path', { d: 'M150 104V214M143 205L150 216L157 205', class: 'pa-arr' }, nextG);
      s('text', { x: 162, y: 132, class: 't-s t-b' }, nextG, x.enz);
      s('text', { x: 162, y: 147, class: 't-s t-mute' }, nextG, x.type);
      // 넣을 칸
      const nNeed = x.need.length;
      for (let i = 0; i < Math.max(nNeed, 1); i++) {
        const cx = 162 + i * 96;
        if (!nNeed) { s('text', { x: 162, y: 176, class: 't-s t-pen t-b' }, nextG, '넣을 것 없음 → ‘이 단계 진행’'); break; }
        const got = st.put[i];
        s('rect', { x: cx, y: 160, width: 90, height: 24, rx: 12, class: 'pa-slot' + (got ? ' on' : '') }, nextG);
        s('text', { x: cx + 45, y: 176, 'text-anchor': 'middle', class: 't-s t-b' + (got ? '' : ' t-mute') }, nextG, got ? CHIP[got] : '?');
      }
      if (x.out.length) s('text', { x: 162, y: 204, class: 't-s t-mute' }, nextG, '나가는 것: ' + (st.put.length === nNeed && !nNeed ? x.out.join(', ') : x.out.map(() => '?').join(', ')));
      const nt = s('text', { x: 220, y: 238, 'text-anchor': 'middle', class: 't-s t-b' }, nextG);
      s('tspan', { class: 't-mute' }, nt, '다음: '); s('tspan', {}, nt, D.mol[x.to][0]);
    }
    drawLegend();
    // 목록
    list.textContent = '';
    D.steps.forEach((x) => {
      const li = h('li', { class: 'pa-li' }, list);
      li.classList.toggle('seen', st.seen.has(x) && !st.done.includes(x));
      const isDone = st.done.includes(x), isNow = st.step === x || (!st.step && x.from === st.cur && outs(st.cur).length > 1);
      li.classList.toggle('done', isDone); li.classList.toggle('now', isNow);
      if (x.branch) h('span', { class: 'pa-bk' }, li, x.branch);
      h('b', {}, li, `${D.mol[x.from][0]} → ${D.mol[x.to][0]}`);
      h('span', { class: 'pa-e' }, li, x.enz);
      h('span', { class: 'pa-in' }, li, isDone ? (x.need.length ? '+ ' + x.need.map((c) => CHIP[c]).join(', ') : '넣을 것 없음') + (x.out.length ? ' → ' + x.out.join(', ') : '') : x.need.length ? '+ ' + x.need.map(() => '?').join(', ') : '넣을 것 없음');
    });
    const focus = list.querySelector('.now') || [...list.querySelectorAll('.done')].pop();
    if (focus) list.scrollTop = Math.max(0, focus.offsetTop - list.clientHeight / 2 + focus.offsetHeight / 2);
    Object.entries(cb).forEach(([c, b]) => b.classList.toggle('in', st.put.includes(c)));
    const c = count(st.cur, 'C'), n = count(st.cur, 'N');
    tl.set('steps', st.done.length, `전체 ${D.steps.length}`); tl.set('c', c); tl.set('n', n, count(st.cur, 'S') ? `황 ${count(st.cur, 'S')}` : '');
    tl.set('atp', st.atp); tl.set('nadph', st.nadph); tl.set('nadh', st.nadh);
    txt(ui.meta, `${D.mol[st.cur][0]}: 탄소 ${c}, 질소 ${n}${count(st.cur, 'S') ? ', 황 ' + count(st.cur, 'S') : ''} · 지난 단계 ${st.done.length}/${D.steps.length}`);
  }

  function putChip(c) {
    if (st.busy) return;
    const x = st.step;
    if (!x) { if (!outs(st.cur).length) say('끝까지 왔어요. ‘한 단계 뒤로’나 ‘처음으로’를 눌러 다른 길로 가 보세요.', true); else say('갈림길이에요. 갈 쪽을 먼저 골라 주세요.', true); return; }
    if (st.put.includes(c)) { st.put = st.put.filter((q) => q !== c); draw(); return; }
    if (!x.need.includes(c)) {
      const why = x.why && x.why[c];
      say(why || `${CHIP[c]}: 이 단계에는 쓰지 않아요. 이 단계는 ‘${x.type}’ 단계예요.`, true);
      const b = cb[c]; b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad');
      return;
    }
    st.put.push(c);
    draw();
    if (x.need.every((q) => st.put.includes(q))) go(false);
  }
  function hint() {
    const x = st.step;
    if (!x) return putChip(null);
    say(x.need.length ? `${x.enz} (${x.type}): 필요한 것은 ${x.need.map((c) => CHIP[c]).join(', ')}.` : `${x.enz} (${x.type}): 넣을 것이 없어요. ‘이 단계 진행’을 눌러요.`, true);
  }
  function go(user) {
    if (st.busy) return;
    const x = st.step;
    if (!x) { if (user) putChip(null); return; }
    const miss = x.need.filter((q) => !st.put.includes(q));
    if (miss.length) { if (user) say(`아직 넣어야 할 것이 ${miss.length}개 있어요. 이 단계는 ‘${x.type}’ 단계예요.`, true); return; }
    st.busy = true;
    // 원자 이동: 들어오는 것과 나가는 것
    const before = layout(x.from, 70).filter((a) => !a.isLabel), after = layout(x.to, 70).filter((a) => !a.isLabel);
    const key = (a) => a.el + a.o;
    const cnt = {}; before.forEach((a) => { cnt[key(a)] = (cnt[key(a)] || 0) + 1; });
    const added = []; const left = { ...cnt };
    after.forEach((a) => { if (left[key(a)] > 0) left[key(a)] -= 1; else added.push(a); });
    const gone = []; const need2 = {}; after.forEach((a) => { need2[key(a)] = (need2[key(a)] || 0) + 1; });
    before.slice().reverse().forEach((a) => { if (need2[key(a)] > 0) need2[key(a)] -= 1; else gone.push(a); });
    if (!REDUCED) {
      gone.forEach((a, i) => { const t = atom(fly, a); mv.add(t, [a.x, a.y], [400, 250 + (i % 3) * 8], 0.6, { fade: true }); });
      added.forEach((a, i) => { const t = atom(fly, { ...a, x: 200, y: 172 }); mv.add(t, [200, 172], [a.x, a.y], 0.6, { delay: 0.1 + i * 0.05, fade: false }); });
    }
    st.hist.push({ cur: st.cur, atp: st.atp, nadph: st.nadph, nadh: st.nadh });
    if (x.need.includes('ATP')) st.atp += 1;
    if (x.need.includes('NADPH')) st.nadph += 1;
    if (x.out.includes('NADH')) st.nadh += 1;
    st.done.push(x); st.seen.add(x);
    const fin = () => {
      fly.textContent = '';
      st.cur = x.to; st.step = null; st.put = []; st.busy = false;
      say(x.say + (outs(st.cur).length ? '' : ` ${D.mol[st.cur][0]}까지 왔어요.`), true);
      draw();
      if (st.auto) setTimeout(autoNext, REDUCED ? 0 : 500);
    };
    if (REDUCED) fin(); else setTimeout(fin, 750);
    kick();
  }
  function back(quiet) {
    if (st.busy || !st.hist.length) return;
    const p = st.hist.pop(); const x = st.done.pop();
    Object.assign(st, { cur: p.cur, atp: p.atp, nadph: p.nadph, nadh: p.nadh, step: null, put: [] });
    if (quiet) return;
    st.auto = false;
    say(`한 단계 뒤로: ${D.mol[st.cur][0]}로 돌아왔어요.${x && x.branch ? ' 갈림길에서 다른 쪽을 골라 볼 수 있어요.' : ''}`, true);
    draw();
  }
  function toBranch() {
    const other = D.steps.find((x) => x.branch && !st.seen.has(x));
    if (!other || st.busy) return false;
    while (st.hist.length && st.cur !== other.from) back(true);
    st.step = other; st.put = [];
    say(`${D.mol[other.from][0]}로 돌아왔어요. ${other.branch}: ${other.enz}.`, true);
    draw();
    return true;
  }
  function autoNext() {
    if (!st.auto) return;
    const nx = outs(st.cur);
    if (!nx.length) { if (!toBranch()) st.auto = false; else setTimeout(autoNext, REDUCED ? 0 : 400); return; }
    if (!st.step) { st.step = nx.find((x) => !st.seen.has(x)) || nx[0]; st.put = []; }
    st.put = st.step.need.slice();
    draw();
    go(false);
  }

  lp = loop(root, (dt) => mv.tick(dt));
  draw();
  say(`${D.mol[st.cur][0]}에서 시작해요. 아래에서 이 단계에 필요한 것을 골라 넣어 보세요.`, true);
  return { destroy() { lp.stop(); }, _st: st };
}

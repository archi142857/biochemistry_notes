/* Ch17 Citric acid cycle — 슬라이드 3 */
export default {
  n: 17,
  en: 'The Citric Acid Cycle',
  ko: '시트르산 회로',
  slides: '슬라이드 3 (Citric Acid Cycle)',
  icon: 'cycle',
  tagline: 'acetyl CoA의 탄소 둘을 CO₂로 내보내며 고에너지 전자 8개를 NADH와 FADH₂로 거둬요.',
  sections: [
    {
      k: '17.0', title: 'Citric acid cycle은 전자를 거두는 회로', en: 'Harvesting high-energy electrons', src: 'p.2',
      lead: 'citric acid cycle 자체는 ATP를 거의 만들지 않아요. 대신 acetyl CoA에서 전자를 떼어 NADH 3개와 FADH₂ 1개에 실어요. 이 전자가 전자전달계에서 proton gradient를 만들고, 그 힘으로 ATP가 만들어져요.',
      sims: ['cac:sum'],
      pts: ['수업에서는 citric acid cycle이라는 이름만 써요. TCA cycle이나 Krebs cycle로 쓰지 마세요.', 'aerobic인 이유는 수업 관점과 교과서 관점을 함께 쓰면 안전해요.'],
      cards: [
        { kind: '개념', st: 1, q: '이 과목에서 쓰는 이름과 장소', a: `**[[citric acid cycle]]**: TCA cycle · Krebs cycle은 수업에서 안 씀
진핵세포는 [[mitochondria matrix|mitochondrial matrix|matrix]]. acetyl CoA 산화의 최종 공통 경로 (aerobic)` },
        { kind: '개념', st: 2, q: 'citric acid cycle이 ATP를 거의 안 만드는데 왜 중요한가', a: `고에너지 전자를 [[수확|harvest]]: acetyl CoA에서 전자를 떼어 [[NADH]] · [[FADH₂|FADH2]]로
→ 재산화되면서 [[proton gradient]] → ATP (oxidative phosphorylation). NADH 1개 ≈ 2.5 ATP` },
        { kind: '개념', st: 2, q: 'citric acid cycle이 aerobic process인 이유', a: `수업: acetyl의 탄소를 [[CO₂|CO2]]로 산화하려면 O₂가 필요
교과서: O₂를 직접 쓰지는 않지만 [[NAD⁺ · FAD 재생|NAD+ FAD 재생]]이 전자전달계(최종 전자수용체 O₂)에 의존
→ 답안엔 둘 다` },
      ],
    },
    {
      k: '17.1', title: 'Pyruvate dehydrogenase complex', en: 'Linking glycolysis to the cycle', src: 'p.3–5',
      lead: 'pyruvate dehydrogenase complex는 효소 셋과 보조인자 다섯으로 pyruvate를 acetyl CoA로 바꿔요. 비가역 반응이라 citric acid cycle로 들어가는 문의 통제점이에요.',
      sims: ['pdh'],
      figs: ['pdh'],
      pts: ['단골 문제인데 glycolysis와 citric acid cycle만 보고 이 부분을 안 봐서 틀린다고 했어요. 효소 3개 이름과 보조인자 5개를 정확히.'],
      traps: ['중간체 순서: hydroxyethyl-TPP → acetyllipoamide → dihydrolipoamide.', '슬라이드의 “Dehydrolipoyl”은 오타예요. dihydrolipoyl transacetylase, dihydrolipoyl dehydrogenase로 쓰세요.'],
      table: {
        title: '효소 셋과 보조인자',
        head: ['효소', '보조인자', '하는 일'],
        rows: [
          ['E1 [[pyruvate dehydrogenase component]]', '[[TPP|thiamine pyrophosphate]]', 'decarboxylation, oxidation'],
          ['E2 [[dihydrolipoyl transacetylase]]', '[[lipoamide]]', 'acetyl CoA 형성'],
          ['E3 [[dihydrolipoyl dehydrogenase]]', '[[FAD]]', 'lipoamide 재생 → NADH'],
        ],
      },
      cards: [
        { kind: '반응식', st: 3, q: 'pyruvate dehydrogenase complex 전체 반응', a: `pyruvate + CoA + NAD⁺ → [[acetyl CoA]] + [[CO₂|CO2]] + [[NADH]] + H⁺
[[비가역]] → citric acid cycle의 control point` },
        { kind: '이름', st: 3, q: 'pyruvate dehydrogenase complex의 효소 3개와 각 보조인자', a: `E1 **[[pyruvate dehydrogenase component]]**: [[TPP|thiamine pyrophosphate]]
E2 **[[dihydrolipoyl transacetylase]]**: [[lipoamide]]
E3 **[[dihydrolipoyl dehydrogenase]]**: [[FAD]]` },
        { kind: '이름', st: 3, q: 'pyruvate dehydrogenase complex의 cofactor 5개', a: `[[thiamine pyrophosphate]](TPP), [[lipoic acid]](lipoamide), [[FAD]], [[NAD⁺|NAD+]], [[coenzyme A]]` },
        { kind: '반응식', st: 3, q: 'pyruvate dehydrogenase complex 4단계 (이름 · 효소 · 중간체)', a: `① [[decarboxylation]] (E1): pyruvate + TPP → [[hydroxyethyl-TPP]] + CO₂
② [[oxidation]] (E1): hydroxyethyl기가 acetyl기로 산화되며 lipoamide로 → [[acetyllipoamide]] (고에너지 thioester)
③ acetyl CoA 형성 (E2): acetyllipoamide + CoA → acetyl CoA + [[dihydrolipoamide]]
④ [[regeneration]] (E3): dihydrolipoamide + FAD → lipoamide + FADH₂, 이어서 FADH₂ + NAD⁺ → FAD + NADH + H⁺` },
        { kind: '그림', st: 3, q: 'pyruvate dehydrogenase complex 6단계 그림 (구조 포함)', fig: 'pdh', a: `① E1에서 pyruvate 탈카복실화 → hydroxyethyl-TPP, CO₂
② E2의 [[lipoamide]] 팔이 E1 활성부위로
③ E1이 acetyl기를 산화형 lipoamide에 → acetyllipoamide가 E2로
④ acetyl기 → CoA = acetyl CoA
⑤ E3의 [[FAD]]가 lipoamide를 재산화
⑥ FADH₂ 재산화로 [[NADH]]
구조: [[E2]] core를 E1(α2β2) · E3(αβ)가 둘러싸고, 긴 lipoamide 팔이 세 활성부위 사이를 오감` },
        { kind: '개념', st: 1, q: 'E3의 FADH₂는 왜 바로 쓰이지 않고 NAD⁺에 전자를 넘기나', a: `FAD는 효소에 [[결합]]된 채 움직일 수 없음 → 이동할 수 있는 NAD⁺에 전자를 넘겨 NADH로 → 전자전달계로` },
      ],
    },
    {
      k: '17.2', title: '여덟 단계로 도는 회로', en: 'Eight steps of the cycle', src: 'p.6–13',
      lead: 'oxaloacetate(C4)와 acetyl CoA(C2)가 만나 citrate(C6)가 돼요. 탈카복실화 두 번으로 탄소 둘을 CO₂로 내보내요. 그 뒤 C4 화합물을 거쳐 oxaloacetate로 돌아와요.',
      sims: ['cac'],
      figs: ['cac'],
      pts: ['그림만 그리면 반점이에요. 단계마다 기질 → 산물, 효소, 반응 종류를 step by step으로 쓰세요.'],
      traps: ['순반응식: acetyl CoA + 3 NAD⁺ + FAD + GDP + Pi + 2 H₂O → 2 CO₂ + 3 NADH + FADH₂ + GTP + 2 H⁺ + CoA. GDP와 GTP 대신 ADP와 ATP로 써도 맞아요.', '2단계는 OH가 붙은 탄소에 H가 없어서 물을 뺐다가 다시 넣어요(cis-aconitate).'],
      table: {
        title: 'Citric acid cycle 8단계 한 장 표',
        head: ['단계', '반응 (탄소 수)', '효소', '나오는 것'],
        rows: [
          ['1', 'oxaloacetate (C4) + acetyl CoA (C2) → citrate (C6)', '[[citrate synthase]]', 'CoA (H₂O 소비)'],
          ['2', 'citrate → cis-aconitate → isocitrate (C6)', '[[aconitase|cis-aconitase]]', '이성질화'],
          ['3', 'isocitrate → α-ketoglutarate (C5)', '[[isocitrate dehydrogenase]]', 'CO₂ · NADH'],
          ['4', 'α-ketoglutarate → succinyl CoA (C4)', '[[α-ketoglutarate dehydrogenase complex|alpha-ketoglutarate dehydrogenase complex|α-ketoglutarate dehydrogenase]]', 'CO₂ · NADH'],
          ['5', 'succinyl CoA → succinate (C4)', '[[succinyl CoA synthetase]]', 'GTP (또는 ATP)'],
          ['6', 'succinate → fumarate (C4)', '[[succinate dehydrogenase]]', 'FADH₂'],
          ['7', 'fumarate → L-malate (C4)', '[[fumarase]]', '(H₂O 소비)'],
          ['8', 'L-malate → oxaloacetate (C4)', '[[malate dehydrogenase]]', 'NADH'],
        ],
      },
      cards: [
        { kind: '이름', st: 3, q: 'citric acid cycle 1단계', a: `oxaloacetate(C4) + acetyl CoA(C2) + H₂O → [[citrate]](C6) + CoA
**[[citrate synthase]]** · [[condensation]]` },
        { kind: '이름', st: 3, q: 'citric acid cycle 2단계', a: `citrate → [[cis-aconitate]] → [[isocitrate]]
**[[aconitase|cis-aconitase]]** (슬라이드 표기 cis-aconitase) · 탈수 뒤 재수화로 OH를 [[3차]] → [[2차]] 위치로 (다음 산화적 탈카복실화를 위한 isomerization)` },
        { kind: '이름', st: 3, q: 'citric acid cycle 3단계', a: `isocitrate + NAD⁺ → [[α-ketoglutarate|alpha-ketoglutarate]](C5) + CO₂ + NADH
**[[isocitrate dehydrogenase]]** · 첫 NADH · 첫 CO₂ · 중간체 [[oxalosuccinate]] ([[oxidative decarboxylation]])` },
        { kind: '이름', st: 3, q: 'citric acid cycle 4단계', a: `α-ketoglutarate + NAD⁺ + CoA → [[succinyl CoA]](C4) + CO₂ + NADH
**[[α-ketoglutarate dehydrogenase complex|alpha-ketoglutarate dehydrogenase complex]]** · 두 번째 oxidative decarboxylation ([[pyruvate dehydrogenase complex|PDH]]와 같은 형식)` },
        { kind: '이름', st: 3, q: 'citric acid cycle 5단계', a: `succinyl CoA + Pi + GDP(또는 ADP) → [[succinate]] + GTP(ATP) + CoA
**[[succinyl CoA synthetase]]** · thioester ΔG°′ [[−33.5]] kJ/mol (ATP −30.5보다 큼) → [[substrate-level phosphorylation]]
GTP + ADP ⇌ GDP + ATP ([[nucleoside diphosphokinase]])` },
        { kind: '이름', st: 3, q: 'citric acid cycle 6단계', a: `succinate + E-FAD ⇌ [[fumarate]] + E-FADH₂
**[[succinate dehydrogenase]]** ([[Complex II]]의 일부)
자유에너지가 NAD⁺를 환원하기에 부족해서 FAD. FAD는 효소의 [[His|histidine]] 곁사슬에 공유결합. 전자는 [[coenzyme Q]]로` },
        { kind: '이름', st: 3, q: 'citric acid cycle 7단계', a: `fumarate + H₂O → [[L-malate]]
**[[fumarase]]** · H⁺와 OH⁻의 [[trans]] 첨가 → L-malate만 생김` },
        { kind: '이름', st: 3, q: 'citric acid cycle 8단계', a: `L-malate + NAD⁺ ⇌ [[oxaloacetate]] + NADH + H⁺
**[[malate dehydrogenase]]** · CO₂ 없이 NADH가 나오는 단계 · oxaloacetate 재생` },
        { kind: '반응식', st: 3, q: 'citric acid cycle 전체 반응식', a: `acetyl CoA + [[3 NAD⁺|3 NAD+]] + [[FAD]] + ADP + Pi + 2 H₂O → [[2 CO₂|2 CO2]] + [[3 NADH]] + [[FADH₂|FADH2]] + ATP + 2 H⁺ + CoA
(ADP · ATP 자리에 GDP · GTP도 가능)` },
        { kind: '숫자', st: 2, q: 'citric acid cycle 한 바퀴 숫자 요약', a: `C2(acetyl) + C4 → C6, CO₂ [[2]]개 (3 · 4단계)
전자 [[8]]개 = H 4쌍 → NADH 3개 (3 · 4 · 8단계) + FADH₂ 1개 (6단계)
GTP(ATP) 1개 (5단계) · 물 [[2]]분자 소비 (1 · 7단계)` },
      ],
    },
    {
      k: '17.3', title: '들어가는 문과 회로 안의 조절', en: 'Control of entry and flux', src: 'p.14',
      lead: '고에너지 전자를 처음 만드는 효소들이 조절점이에요. energy charge가 높으면(ATP와 NADH가 많으면) 꺼지고, ADP와 NAD⁺가 많으면 켜져요.',
      sims: ['cacreg'],
      cards: [
        { kind: '이름', st: 2, q: 'pyruvate dehydrogenase complex의 조절', a: `[[acetyl CoA]]↑ → E2(transacetylase) 억제
[[NADH]]↑ → E3(dihydrolipoyl dehydrogenase) 억제
[[ATP]]↑ → PDH 억제 → energy charge가 높으면 꺼짐 (allosteric + [[reversible phosphorylation]])
반대로 ADP · NAD⁺ · pyruvate가 많으면 활성` },
        { kind: '이름', st: 2, q: 'citric acid cycle 안의 조절점 2곳과 조절 인자', a: `[[isocitrate dehydrogenase]]: ADP · NAD⁺로 촉진 / ATP · NADH로 억제
[[α-ketoglutarate dehydrogenase|alpha-ketoglutarate dehydrogenase]]: [[succinyl CoA]] · NADH · ATP로 억제
둘 다 고에너지 전자를 처음 만드는(CO₂가 나오는) 단계 → energy charge가 높으면 억제` },
      ],
    },
    {
      k: '17.4', title: '생합성 재료 창고, 그리고 보충', en: 'Biosynthetic precursors', src: 'p.15',
      lead: '회로의 중간물질은 생합성 재료로 빠져나가요. oxaloacetate가 모자라면 acetyl CoA가 들어갈 자리가 없어 회로가 멈춰요. 그래서 pyruvate carboxylase가 oxaloacetate를 채워 넣어요(anaplerotic reaction).',
      sims: ['ana'],
      cards: [
        { kind: '이름', st: 2, q: 'citric acid cycle 중간물질 → 생합성 전구체', a: `[[citrate]] → fatty acids, sterols
[[α-ketoglutarate|alpha-ketoglutarate]] → glutamate → 다른 amino acids, purines
[[succinyl CoA]] → porphyrins → heme, chlorophyll
[[oxaloacetate]] → aspartate → amino acids, purines, pyrimidines (그리고 glucose)` },
        { kind: '반응식', st: 2, q: 'anaplerotic reaction(oxaloacetate 보충)과 필요한 이유', a: `pyruvate + CO₂ + ATP + H₂O → [[oxaloacetate]] + ADP + Pi + 2 H⁺ (**[[pyruvate carboxylase]]**)
oxaloacetate가 생합성으로 빠지면 acetyl CoA가 들어갈 자리가 없어 회로 정지
energy charge 높음 → oxaloacetate는 [[glucose]]로 / 낮음 → 회로 보충` },
      ],
    },
    {
      k: '17.5', title: 'Glyoxylate cycle: acetate로 자라는 법', en: 'The glyoxylate cycle', src: 'p.16',
      lead: '식물과 세균에는 탈카복실화 두 단계를 건너뛰는 glyoxylate cycle이 있어요. 이 회로로 탄소를 잃지 않고 acetate에서 succinate를 만들고, 그 succinate로 glucose를 만들어요.',
      sims: ['glyox'],
      figs: ['glyoxylate'],
      pts: ['citric acid cycle과 비교하라는 문제에서 그림만 그리면 50점이에요. 목적과 시작물질 차이까지 쓰세요.'],
      traps: ['glyoxylate cycle의 목적은 생합성이에요. 이 회로 자체를 gluconeogenesis라고 쓰면 틀려요.'],
      table: {
        title: 'Citric acid cycle vs glyoxylate cycle',
        head: ['', 'citric acid cycle', 'glyoxylate cycle'],
        rows: [
          ['목적', '[[에너지]] (ATP용 전자 수확)', '[[생합성]] (acetate → succinate → glucose)'],
          ['acetyl CoA 출처', 'pyruvate(glucose) · fatty acids', '[[acetate]]'],
          ['CO₂', '2개 방출', '[[없음|0]]'],
          ['경유 효소', 'isocitrate dehydrogenase · α-ketoglutarate dehydrogenase', '[[isocitrate lyase]] · [[malate synthase]]'],
          ['산물', '2 CO₂ + 3 NADH + FADH₂ + GTP', 'succinate + NADH'],
          ['생물', '호기성 생물 전반', '[[식물]] · [[세균]]'],
        ],
      },
      cards: [
        { kind: '이름', st: 3, q: 'glyoxylate cycle 고유 효소 2개와 반응', fig: 'glyoxylate', a: `**[[isocitrate lyase]]**: isocitrate(C6) → [[succinate]](C4) + [[glyoxylate]](C2)
**[[malate synthase]]**: glyoxylate(C2) + acetyl CoA(C2) → [[malate]](C4)` },
        { kind: '반응식', st: 3, q: 'glyoxylate cycle 순반응식', a: `[[2 acetyl CoA]] + NAD⁺ + 2 H₂O → [[succinate]] + 2 CoASH + NADH + H⁺` },
        { kind: '개념', st: 3, q: 'glyoxylate cycle 핵심 특징 4가지', a: `① citric acid cycle의 탈카복실화 2단계(isocitrate → α-ketoglutarate → succinyl CoA)를 [[bypass]] → CO₂로 탄소 손실 없음
② acetyl CoA는 [[acetate]]에서 옴 (pyruvate 아님)
③ 목적 = [[생합성]]: succinate → glucose
④ [[식물]]과 [[세균]](acetate로 자라는 미생물)만 가짐` },
        { kind: '개념', st: 3, q: 'citric acid cycle vs glyoxylate cycle 비교', a: `목적: [[에너지]](ATP용 전자 수확) vs [[생합성]](acetate → succinate → glucose)
acetyl CoA 출처: pyruvate(glucose) · fatty acids vs [[acetate]]
CO₂: 2개 방출 vs 없음
경유 효소: isocitrate dehydrogenase · α-ketoglutarate dehydrogenase vs isocitrate lyase · malate synthase
산물: 2 CO₂ + 3 NADH + FADH₂ + GTP vs succinate + NADH
생물: 호기성 생물 전반 vs 식물 · 세균` },
      ],
    },
  ],
};

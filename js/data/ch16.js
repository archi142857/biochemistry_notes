/* Ch16 Glycolysis · Gluconeogenesis — 슬라이드 2 */
export default {
  n: 16,
  en: 'Glycolysis & Gluconeogenesis',
  ko: '해당과정과 포도당신생합성',
  slides: '슬라이드 2 (Glycolysis and Gluconeogenesis)',
  icon: 'glucose',
  tagline: 'glucose 하나가 pyruvate 둘이 되며 ATP 2개와 NADH 2개를 남겨요. 거꾸로 가는 길은 비가역 세 단계를 다른 효소로 돌아가요.',
  sections: [
    {
      k: '16.1a', title: 'Glycolysis Stage I: 붙잡고, 바꾸고, 쪼개기', en: 'Stage I, steps 1–5', src: 'p.2–5',
      lead: 'glucose를 인산화해 세포 안에 가두고(trapping), fructose로 바꾼 뒤 한 번 더 인산화해 반으로 쪼개요. ATP 2개를 쓰고 하나도 만들지 않으며, 끝나면 glyceraldehyde 3-phosphate가 2분자 생겨요.',
      sims: ['glyco'],
      figs: ['glycolysis'],
      pts: ['약어(DHAP, GAP, PEP) 대신 full name으로 쓰라고 했어요.'],
      cards: [
        { kind: '개념', st: 1, q: '식이 당의 분해와 glucose의 위상', a: `starch · glycogen의 [[α-1,4|alpha-1,4]] 결합 → [[α-amylase|alpha-amylase]]로 분해
glucose는 [[뇌]] · [[적혈구]]의 유일한 연료. 에너지 대사는 glucose에서 시작(또는 glucose로 바꾼 뒤 시작)` },
        { kind: '이름', st: 2, q: 'glycolysis 1단계: 반응 · 효소 · ATP', a: `glucose + ATP → [[glucose 6-phosphate]] + ADP
**[[hexokinase]]** · ATP 소비 ① · [[비가역]](조절점)
glucose 6-phosphate는 transporter가 없어 세포 밖으로 못 나감([[trapping]]). 붙은 인산이 분자를 불안정하게 해 다음 반응을 준비. hexokinase는 hexose가 붙으면 모양이 바뀜(induced fit)` },
        { kind: '이름', st: 2, q: 'glycolysis 2단계', a: `glucose 6-phosphate ⇌ [[fructose 6-phosphate]]
**[[phosphoglucose isomerase]]**
C1 aldehyde → C2 keto ([[aldose]] → [[ketose]]), 5원 고리` },
        { kind: '개념', st: 1, q: 'glucose 6-phosphate를 굳이 fructose 6-phosphate로 바꾸는 이유', a: `수업: ① 인산은 고리 밖 탄소에 붙기 좋은데 fructose는 C1 · C6가 모두 고리 밖 ② 양 끝(C1 · C6) 인산의 정전기적 반발이 커져 반으로 쪼개기 쉬움
교과서: aldose 그대로 aldol 절단하면 C2 + C4 → ketose여야 [[C3 + C3|C3+C3]] 두 조각` },
        { kind: '이름', st: 2, q: 'glycolysis 3단계', a: `fructose 6-phosphate + ATP → [[fructose 1,6-bisphosphate]] + ADP
**[[phosphofructokinase]]** · ATP 소비 ② · 비가역 · 가장 중요한 [[조절점]]` },
        { kind: '이름', st: 2, q: 'glycolysis 4단계', a: `fructose 1,6-bisphosphate ⇌ [[dihydroxyacetone phosphate]] + [[glyceraldehyde 3-phosphate]]
**[[aldolase]]** · 가역 · lyase (C3–C4 절단)` },
        { kind: '이름', st: 2, q: 'glycolysis 5단계', a: `dihydroxyacetone phosphate ⇌ glyceraldehyde 3-phosphate
**[[triose phosphate isomerase]]**
glyceraldehyde 3-phosphate가 계속 소모되어 이쪽으로 진행 → Stage I 끝: glyceraldehyde 3-phosphate [[2]]분자` },
      ],
    },
    {
      k: '16.1b', title: 'Glycolysis Stage II: 산화하고, ATP 거두기', en: 'Stage II, steps 6–10', src: 'p.5–10',
      lead: 'glyceraldehyde 3-phosphate의 알데하이드를 산화하는 에너지로 고에너지 acyl phosphate를 만들어요. 그 인산을 ADP에 넘기면 ATP가 돼요. 모든 단계가 2번씩 일어나요.',
      sims: ['glyco:two'],
      figs: ['glycolysis'],
      pts: ['6단계는 유리한 산화와 불리한 acyl phosphate 형성을 짝지어야만 진행돼요. 이 점이 핵심이에요.'],
      cards: [
        { kind: '이름', st: 2, q: 'glycolysis 6단계', a: `glyceraldehyde 3-phosphate + Pi + NAD⁺ ⇌ [[1,3-bisphosphoglycerate]] + NADH + H⁺
**[[glyceraldehyde 3-phosphate dehydrogenase]]** · NADH 생성 (×2)
ATP가 아니라 [[Pi]]를 쓰므로 kinase가 아님` },
        { kind: '개념', st: 2, q: '6단계에서 산화와 인산화를 묶는 방법', a: `알데하이드 산화(favorable)로 효소와 [[thioester]] intermediate 형성 → Pi가 공격해 [[acyl phosphate]] 형성(unfavorable)
두 반응을 thioester 중간체로 반드시 [[coupling]]해야 전체가 favorable. 따로 일어나면 산화 에너지는 열로 사라짐` },
        { kind: '이름', st: 2, q: 'glycolysis 7단계', a: `1,3-bisphosphoglycerate + ADP ⇌ [[3-phosphoglycerate]] + ATP
**[[phosphoglycerate kinase]]** · ATP 생성 ① (×2) · [[substrate-level phosphorylation]]` },
        { kind: '이름', st: 2, q: 'glycolysis 8단계', a: `3-phosphoglycerate ⇌ [[2-phosphoglycerate]]
**[[phosphoglycerate mutase]]** (분자 안에서 인산 위치 이동)` },
        { kind: '개념', st: 1, q: '인산을 C3에서 C2로 옮기는 이유', a: `인산이 [[C2]]에 있어야 탈수 뒤 phosphoenolpyruvate가 되고, 인산이 빠질 때 C2에 [[keto]]기가 생겨 pyruvate가 된다` },
        { kind: '이름', st: 2, q: 'glycolysis 9단계', a: `2-phosphoglycerate ⇌ [[phosphoenolpyruvate]] + H₂O
**[[enolase]]** · [[탈수]] · lyase` },
        { kind: '이름', st: 2, q: 'glycolysis 10단계', a: `phosphoenolpyruvate + ADP → [[pyruvate]] + ATP
**[[pyruvate kinase]]** · ATP 생성 ② (×2) · 비가역(조절점)` },
      ],
    },
    {
      k: '16.1c', title: '수지 정리와 효소 이름 읽기', en: 'Net yield & enzyme names', src: 'p.10',
      lead: 'Stage I에서 ATP 2개를 쓰고, Stage II에서 ATP 4개와 NADH 2개를 얻어요. 그래서 glucose 한 분자당 순 2 ATP와 2 NADH가 남아요.',
      sims: ['motif:enz'],
      table: {
        title: 'Glycolysis 10단계 한 장 표',
        head: ['단계', '반응', '효소', '에너지 · 특징'],
        rows: [
          ['1', 'glucose → glucose 6-phosphate', '[[hexokinase]]', 'ATP 소비 · 비가역'],
          ['2', 'glucose 6-phosphate ⇌ fructose 6-phosphate', '[[phosphoglucose isomerase]]', 'aldose → ketose'],
          ['3', 'fructose 6-phosphate → fructose 1,6-bisphosphate', '[[phosphofructokinase]]', 'ATP 소비 · 비가역 · 핵심 조절점'],
          ['4', 'fructose 1,6-bisphosphate ⇌ dihydroxyacetone phosphate + glyceraldehyde 3-phosphate', '[[aldolase]]', 'lyase'],
          ['5', 'dihydroxyacetone phosphate ⇌ glyceraldehyde 3-phosphate', '[[triose phosphate isomerase]]', 'Stage I 끝'],
          ['6', 'glyceraldehyde 3-phosphate ⇌ 1,3-bisphosphoglycerate', '[[glyceraldehyde 3-phosphate dehydrogenase]]', 'NADH (×2)'],
          ['7', '1,3-bisphosphoglycerate ⇌ 3-phosphoglycerate', '[[phosphoglycerate kinase]]', 'ATP (×2)'],
          ['8', '3-phosphoglycerate ⇌ 2-phosphoglycerate', '[[phosphoglycerate mutase]]', '인산 위치 이동'],
          ['9', '2-phosphoglycerate ⇌ phosphoenolpyruvate', '[[enolase]]', '탈수'],
          ['10', 'phosphoenolpyruvate → pyruvate', '[[pyruvate kinase]]', 'ATP (×2) · 비가역'],
        ],
      },
      cards: [
        { kind: '반응식', st: 2, q: 'glycolysis 전체 반응식', a: `glucose + 2 Pi + 2 ADP + 2 NAD⁺ → [[2 pyruvate]] + [[2 ATP]] + [[2 NADH]] + 2 H⁺ + 2 H₂O` },
        { kind: '숫자', st: 2, q: 'glycolysis ATP · NADH 수지와 위치', a: `Stage I (1–5단계): ATP [[2]]개 소비 (1단계 hexokinase, 3단계 phosphofructokinase), 생성 0
Stage II (6–10단계, ×2): ATP [[4]]개 (7 · 10단계), NADH [[2]]개 (6단계)
→ 순 2 ATP + 2 NADH` },
        { kind: '개념', st: 1, q: '효소 이름 읽는 법', a: `[[kinase]]: ATP 인산 전달(소비든 생성이든). 앞말 = 기질
[[dehydrogenase]]: 수소(전자) 제거
[[isomerase]]: 이성질화 · [[mutase]]: 분자 안 작용기 위치 이동
[[phosphatase]]: 인산 제거(가수분해)
aldolase · enolase: 옛 이름이라 그냥 외움` },
      ],
    },
    {
      k: '16.1d', title: 'NAD⁺ 재생과 발효', en: 'Regenerating NAD⁺, fermentation', src: 'p.11–13',
      lead: 'NAD⁺는 세포에 적게 있어서 6단계가 계속 돌려면 NADH를 다시 NAD⁺로 돌려놔야 해요(redox balance). 산소가 없으면 pyruvate를 lactate나 ethanol로 환원하면서 재생해요.',
      sims: ['nadregen'],
      cards: [
        { kind: '개념', st: 2, q: 'NAD⁺ 재생이 필요한 이유와 방법 3가지', a: `NAD⁺는 세포 안 양이 [[제한]] → 6단계가 계속 돌려면 재생 ([[redox balance]])
① lactate: pyruvate + NADH + H⁺ → lactate + NAD⁺ ([[lactate dehydrogenase]], 근육)
② ethanol: pyruvate → acetaldehyde + CO₂ ([[pyruvate decarboxylase]]) → acetaldehyde + NADH + H⁺ → ethanol + NAD⁺ ([[alcohol dehydrogenase]], 효모)
③ 산소 있음: NADH의 전자를 [[전자전달계]]로` },
        { kind: '반응식', st: 1, q: '발효 전체 반응식 2개', a: `glucose + 2 Pi + 2 ADP → [[2 lactate]] + 2 ATP + 2 H₂O
glucose + 2 Pi + 2 ADP + 2 H⁺ → [[2 ethanol]] + [[2 CO₂|2 CO2]] + 2 ATP + 2 H₂O
NADH 순생성 [[0]] → redox balanced` },
        { kind: '개념', st: 1, q: 'fermentation vs putrefaction, 발효 산물', a: `[[fermentation]]: 유익한 미생물의 무산소 대사 (완전 연소 에너지의 일부만 얻음)
[[putrefaction]](부패): 해로운 미생물
산물: lactate(요거트 · 치즈 · sauerkraut), ethanol(술), acetate(식초), CO₂(빵)` },
      ],
    },
    {
      k: '16.1e', title: 'fructose와 galactose가 들어오는 길', en: 'Entry of fructose & galactose', src: 'p.13–14',
      lead: 'glycolysis는 glucose로 시작하지만 fructose와 galactose도 중간물질로 바뀌어 합류해요. 효소 이름이 답의 핵심이에요.',
      sims: ['sugars'],
      figs: ['sugars'],
      pts: ['“glycolysis는 glucose로 시작하는데 fructose와 galactose는 어떻게 쓰이나”는 시험 문제로 예고된 형태예요.'],
      traps: ['epimerase(입체 반전)와 mutase(위치 이동)를 헷갈리지 않기.'],
      cards: [
        { kind: '이름', st: 3, q: 'fructose가 glycolysis로 들어가는 길 ① 간', fig: 'sugars', a: `fructose + ATP → [[fructose 1-phosphate]] (**[[fructokinase]]**)
→ dihydroxyacetone phosphate + [[glyceraldehyde]] (**[[fructose 1-phosphate aldolase]]**)
glyceraldehyde + ATP → glyceraldehyde 3-phosphate (**[[triose kinase]]**)
dihydroxyacetone phosphate → glyceraldehyde 3-phosphate (triose phosphate isomerase)` },
        { kind: '이름', st: 3, q: 'fructose가 glycolysis로 들어가는 길 ② 근육 · 지방조직', a: `fructose + ATP → [[fructose 6-phosphate]] (**[[hexokinase]]**) → glycolysis [[3]]단계로` },
        { kind: '이름', st: 3, q: 'galactose가 glycolysis로 들어가는 4단계', fig: 'sugars', a: `① galactose + ATP → galactose 1-phosphate (**[[galactokinase]]**, trapping)
② galactose 1-phosphate + [[UDP-glucose]] → UDP-galactose + [[glucose 1-phosphate]] (**[[galactose 1-phosphate uridylyl transferase]]**)
③ UDP-galactose → UDP-glucose (**[[UDP-galactose 4-epimerase]]**, C4 OH 반전 → UDP-glucose 재생)
④ glucose 1-phosphate → glucose 6-phosphate (**[[phosphoglucomutase]]**) → glycolysis` },
        { kind: '개념', st: 2, q: 'lactose intolerance', a: `lactose = galactose + glucose ([[β-1,4|beta-1,4]] 결합). 사람은 α-1,4는 잘 끊지만 성인 다수가 [[lactase]](β-galactosidase)가 부족
→ 장내 미생물이 발효: lactate + [[methane]](CH₄) + [[H₂|H2]] 가스 (팽만)
→ 삼투로 물이 장으로 → 설사 (슬라이드: lactate의 삼투 / 수업: lactose의 흡습성)
해결: 발효유(유산균이 lactose를 미리 분해), lactase 처리 우유` },
      ],
    },
    {
      k: '16.2', title: 'Glycolysis는 비가역 세 효소에서 조절', en: 'Control of glycolysis', src: 'p.14–15',
      lead: '되돌릴 수 없는 세 단계(hexokinase, phosphofructokinase, pyruvate kinase)가 조절점이에요. 셋 다 kinase라 ATP 농도에 민감해요. 핵심은 phosphofructokinase의 ATP/AMP 감지예요.',
      sims: ['pfk'],
      traps: ['pyruvate kinase는 fructose 1,6-bisphosphate가 켜고(feedforward), ATP와 alanine이 꺼요.'],
      cards: [
        { kind: '개념', st: 2, q: 'glycolysis 조절: 어떤 효소를, 무엇으로', a: `비가역 3단계 = [[hexokinase]], [[phosphofructokinase]], [[pyruvate kinase]] (모두 kinase → ATP 농도에 민감)
phosphofructokinase(핵심): 높은 ATP가 [[allosteric]] site에 붙어 fructose 6-phosphate 친화도↓ → 억제. [[AMP]]가 억제를 되돌림 (ATP/AMP 비율)
pyruvate kinase: 높은 ATP로 억제, [[fructose 1,6-bisphosphate]]가 feedforward 활성화
hexokinase: 산물 [[glucose 6-phosphate]]가 feedback inhibition` },
        { kind: '이름', st: 1, q: '상호 조절 인자 (Fig 16.30)', a: `phosphofructokinase: + [[fructose 2,6-bisphosphate]], + AMP / − ATP, − [[citrate]], − H⁺
fructose 1,6-bisphosphatase: − fructose 2,6-bisphosphate, − AMP / + citrate
pyruvate kinase: + fructose 1,6-bisphosphate / − ATP, − [[alanine]]
pyruvate carboxylase: + [[acetyl CoA]] / − ADP · phosphoenolpyruvate carboxykinase: − ADP` },
      ],
    },
    {
      k: '16.3', title: 'Gluconeogenesis는 역반응이 아니다', en: 'Gluconeogenesis', src: 'p.16–17',
      lead: 'pyruvate에서 glucose를 만들 때 glycolysis의 비가역 세 단계는 거꾸로 갈 수 없어요. 그래서 다른 효소 네 개로 우회해요. ATP와 GTP를 더 써서 전체를 유리하게(−48 kJ/mol) 만들어요.',
      sims: ['bypass'],
      pts: ['“역반응이 아니다”를 답의 첫 줄에 쓰라고 강조했어요.'],
      traps: ['우회 효소에 kinase나 dehydrogenase를 쓰면 틀려요. glucose 6-phosphatase, fructose 1,6-bisphosphatase가 맞아요.', '슬라이드의 “phosphoenolpyruvate carboxylase”는 오타예요. phosphoenolpyruvate carboxykinase로 쓰세요.'],
      table: {
        title: '비가역 단계와 우회 효소',
        head: ['glycolysis (비가역)', 'gluconeogenesis (우회)'],
        rows: [
          ['hexokinase: glucose → glucose 6-phosphate', '[[glucose 6-phosphatase]]'],
          ['phosphofructokinase: fructose 6-phosphate → fructose 1,6-bisphosphate', '[[fructose 1,6-bisphosphatase]]'],
          ['pyruvate kinase: phosphoenolpyruvate → pyruvate', '[[pyruvate carboxylase]] (pyruvate → oxaloacetate) + [[phosphoenolpyruvate carboxykinase]] (oxaloacetate → phosphoenolpyruvate)'],
        ],
      },
      cards: [
        { kind: '이름', st: 3, q: 'gluconeogenesis의 우회 효소 4개', a: `pyruvate → oxaloacetate: **[[pyruvate carboxylase]]**
oxaloacetate → phosphoenolpyruvate: **[[phosphoenolpyruvate carboxykinase]]**
fructose 1,6-bisphosphate → fructose 6-phosphate: **[[fructose 1,6-bisphosphatase]]**
glucose 6-phosphate → glucose: **[[glucose 6-phosphatase]]**` },
        { kind: '숫자', st: 2, q: 'glycolysis · 단순 역반응 · gluconeogenesis 의 ΔG°′', a: `glycolysis **[[−84]]** / 단순 역반응 **[[+84]]** (불가) / gluconeogenesis **[[−48]]** kJ/mol (가능)` },
        { kind: '반응식', st: 1, q: 'gluconeogenesis 전체 반응식', a: `2 pyruvate + [[4 ATP]] + [[2 GTP]] + 2 NADH + 6 H₂O → glucose + 4 ADP + 2 GDP + 6 Pi + 2 NAD⁺ + 2 H⁺
역반응보다 ATP 2 + GTP 2를 더 써서 favorable (−48)` },
        { kind: '개념', st: 2, q: 'gluconeogenesis가 glycolysis의 역반응이 아닌 이유', a: `비가역 3단계(hexokinase, phosphofructokinase, pyruvate kinase)는 거꾸로 못 감 (역반응 [[+84]]) → 다른 효소로 [[우회]] + ATP · GTP를 더 투입 → [[−48]]로 진행` },
        { kind: '이름', st: 2, q: 'gluconeogenesis 시작물질 3가지', a: `[[lactate]] (→ pyruvate), [[amino acids]] (→ pyruvate · oxaloacetate), [[glycerol]] (→ dihydroxyacetone phosphate)` },
      ],
    },
    {
      k: '16.4', title: '상호 조절과 Cori cycle', en: 'Reciprocal regulation, Cori cycle', src: 'p.17–18',
      lead: '한쪽이 켜지면 다른 쪽은 꺼져서 두 경로가 동시에 돌며 ATP만 낭비하는 일을 막아요. 근육과 간이 역할을 나누는 것이 Cori cycle이에요.',
      sims: ['pfk:recip', 'cori'],
      figs: ['cori'],
      cards: [
        { kind: '그림', st: 2, q: 'Cori cycle', fig: 'cori', a: `근육: glycolysis → [[lactate]] → 혈액 → 간: lactate → pyruvate → [[gluconeogenesis]] → glucose → 혈액 → 근육
간은 ~P [[6]]개 소비, 근육은 ~P [[2]]개 생성. 남는 glucose 6-phosphate는 glycogen으로 저장` },
        { kind: '개념', st: 1, q: 'reciprocal regulation의 의미', a: `한쪽(glycolysis)이 켜지면 다른 쪽(gluconeogenesis)은 꺼짐 → 둘이 동시에 돌아 [[ATP]]만 낭비하는 것을 막음. 간 · 근육이 역할을 나눔 (Cori cycle)` },
      ],
    },
  ],
};

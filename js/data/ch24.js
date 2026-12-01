/* Ch24 아미노산 생합성 — 슬라이드 9, 녹음 1111 뒤 · 1116 · 1118(1)(2) · 1123 앞 */
export default {
  n: 24,
  en: 'Biosynthesis of Amino Acids',
  ko: '아미노산 생합성',
  slides: '슬라이드 9 (Amino Acid Biosynthesis)',
  icon: 'amino',
  tagline: '공기의 N₂를 NH₄⁺로 바꿔 glutamate와 glutamine에 실어요. 그 아미노기를 당 대사 중간물질의 탄소 뼈대에 붙여요. 최종 산물이 많으면 앞쪽 효소를 꺼서 양을 맞춰요.',
  scopeNote: '구조식은 시험에 내지 않지만 용어와 흐름은 정확히 알아야 한다고 했어요(1123). 구조식을 그리면 플러스 알파예요.',
  sections: [
    {
      k: '24.0', title: '아미노산 합성의 세 가지 문제', en: 'Three key problems', src: 'p.2',
      lead: '아미노산을 만들려면 세 문제를 풀어야 해요. 질소를 쓸 수 있는 형태로 얻기, 탄소 뼈대를 당 분해 중간물질에서 받기, 최종 산물의 농도에 맞춰 경로를 조절하기.',
      sims: ['three'],
      figs: ['problems24'],
      pts: ['1111: “예전에는 이거를 한번 문제 냈어 ... 애들이 이거는 안 보고 뒤에 것만 ... 하나도 못 썼어요.”', '1111: “여기다가 별표를 하나 탁 두나. 시험공부에서 하라고.”'],
      traps: ['뒤의 경로만 공부하고 이 세 가지를 안 봐서 못 쓴 학생이 많았다고 했어요.'],
      cards: [
        { kind: '개념', st: 3, q: '아미노산 합성의 세 가지 문제', a: `① [[질소|nitrogen]]: N₂는 반응성이 없음 → 미생물이 NH₃로 환원 ([[nitrogen fixation]]) → ammonia가 모든 아미노산의 질소원
② [[탄소 뼈대|carbon backbone|탄소 골격]]: glycolysis · citric acid cycle · [[pentose phosphate pathway|PPP]] 중간물질에서 → 당 분해와 강하게 연결
③ [[조절|regulation]]: 최종 산물이 많으면 경로 앞쪽 효소를 억제 = [[feedback inhibition]]` },
      ],
    },
    {
      k: '24.1a', title: 'Nitrogen fixation과 nitrogenase complex', en: 'Nitrogen fixation', src: 'p.2–3',
      lead: 'N₂의 삼중결합은 940 kJ/mol로 매우 단단해요. 그래도 N₂ → NH₃ 자체는 열역학적으로 favorable해요. 이 일은 미생물만 할 수 있어요. nitrogenase complex가 환원된 ferredoxin의 전자와 ATP로 해내요.',
      sims: ['nitro'],
      figs: ['nitrogenase'],
      pts: ['1111 예상 문제: “질소 가스 1 mol을 두 분자의 암모니아로 바꾸려면 ferredoxin과 ATP가 얼마나 필요한지.” → ferredoxin 8, ATP 16.', '1116: O₂에 민감한 이유는 “여기 내용이 없는데 시험 문제 날 수도 있어요.”'],
      traps: ['ATP의 역할은 슬라이드 문장대로 써요. activation barrier를 낮춰 kinetically feasible하게 만드는 것이지, 반응을 favorable하게 만드는 것이 아니에요. 녹음의 “unfavorable에서 favorable로”는 쓰지 마세요.', '원리상 6전자지만 실제로는 H₂가 최소 1 mol 함께 생겨 8전자예요.'],
      cards: [
        { kind: '숫자', st: 2, q: 'N₂가 반응성이 없는 이유와 공업적 고정', a: `N₂ 삼중결합 [[940]] kJ/mol (CH₄ 완전 산화 약 820보다 큼) → 화학적 공격에 매우 강함
그래도 N₂ → NH₃는 thermodynamically [[favorable]]
공업(Haber): [[Fe|철|iron]] 촉매, [[500]] °C, [[300]] atm · N₂ + 3 H₂ ⇌ 2 NH₃` },
        { kind: '개념', st: 2, q: '질소를 고정하는 생물', a: `고등생물은 못 하고 [[미생물|microorganism]]만
[[Rhizobium]]이 콩과(leguminous) 식물 뿌리에 공생 → NH₃를 세균과 식물이 함께 씀 = [[diazotrophic]] (nitrogen-fixing)
뿌리 속인 이유: Rhizobium은 O₂가 적은 곳에서 일함(수업 표현: 혐기성) + nitrogenase가 O₂에 민감` },
        { kind: '반응식', st: 3, q: 'nitrogenase complex의 반응', fig: 'nitrogenase', a: `[[reductase]] + [[nitrogenase]]: reductase가 환원력 높은 전자를 주고(ATP 가수분해와 짝지음), nitrogenase가 N₂ → NH₃
원리: N₂ + [[6]] e⁻ + 6 H⁺ → 2 NH₃
실제: N₂ + [[8]] e⁻ + 8 H⁺ + [[16]] ATP → 2 NH₃ + [[H₂|H2]] + 16 ADP + 16 Pi
전자 8개 = 환원된 [[ferredoxin]] 8개 (광합성 · oxidative phosphorylation에서 옴)` },
        { kind: '개념', st: 3, q: 'ATP의 역할과 O₂에 민감한 이유', a: `ATP: [[activation barrier]]를 낮춰 [[kinetically]] feasible하게 (favorable하게 만드는 게 아님)
O₂: 전자를 쉽게 받아 [[N₂|N2]]와 전자를 놓고 경쟁 → 전자 · H⁺가 O₂로 가서 [[물|H2O|water]]이 됨 → N₂가 NH₃가 되지 못함` },
      ],
    },
    {
      k: '24.1b', title: 'NH₄⁺ 동화: glutamate와 glutamine', en: 'Assimilating ammonium', src: 'p.4–5',
      lead: 'NH₄⁺는 먼저 glutamate와 glutamine으로 들어가요. 이 둘이 다시 대부분의 아미노산에 질소를 줘요. 효소는 glutamate dehydrogenase, glutamine synthetase, glutamate synthase 셋이에요.',
      sims: ['nh4'],
      figs: ['glnenz'],
      pts: ['1116: “glutamate 생합성을 설명해 ... 그러면 100점 만점에 50점밖에 안 돼요 ... 두 가지를 다 설명해야 된다. 함정 문제.”', '1116: “이 세 가지 효소들의 장단점과 차이점, 반응식 이런 걸 물어볼 수 있다.”'],
      traps: ['이름이 비슷해요: glutamate dehydrogenase, glutamine synthetase, glutamate synthase. 슬라이드 p.15의 “glutamine synthase”는 synthetase의 오타예요.', 'glutamate dehydrogenase 하나만 쓰면 반점이에요.'],
      table: {
        title: 'NH₄⁺를 받는 효소 3개',
        head: ['효소', '반응', '특징'],
        rows: [
          ['[[glutamate dehydrogenase]]', 'NH₄⁺ + α-ketoglutarate + [[NADPH]] + H⁺ ⇌ glutamate + NADP⁺ + H₂O', 'reductive amination, 한 단계'],
          ['[[glutamine synthetase]]', 'NH₄⁺ + glutamate + [[ATP]] → glutamine + ADP + Pi + H⁺', '[[acyl-phosphate]] 중간체'],
          ['[[glutamate synthase]]', 'α-ketoglutarate + [[glutamine]] + NADPH + H⁺ → [[2]] glutamate + NADP⁺', '대부분의 원핵생물'],
        ],
      },
      cards: [
        { kind: '반응식', st: 3, q: 'glutamate dehydrogenase', fig: 'glnenz', a: `NH₄⁺ + [[α-ketoglutarate|alpha-ketoglutarate]] (citric acid cycle) + [[NADPH]] + H⁺ ⇌ glutamate + NADP⁺ + H₂O
[[reductive amination]], 한 단계` },
        { kind: '반응식', st: 3, q: 'glutamine synthetase', a: `NH₄⁺ + glutamate + [[ATP]] → glutamine + ADP + Pi + H⁺
ATP가 곁사슬 carboxyl을 인산화 → [[acyl-phosphate]] 중간체 (자리 잡기) → NH₃가 phosphate 자리에 들어감` },
        { kind: '반응식', st: 3, q: 'glutamate synthase와 NH₄⁺가 부족할 때', a: `glutamate synthase: α-ketoglutarate + [[glutamine]] + NADPH + H⁺ → [[2]] glutamate + NADP⁺
NH₄⁺가 부족하면 glutamine synthetase → glutamate synthase를 잇달아
합: NH₄⁺ + α-ketoglutarate + NADPH + [[ATP]] → glutamate + NADP⁺ + ADP + Pi (NH₄⁺ [[1]]개로 glutamate 1개)` },
        { kind: '개념', st: 2, q: 'glutamate · glutamine의 역할', a: `NH₄⁺를 처음 받는 [[acceptor]]이자, 대부분의 아미노산에 아미노기를 주는 [[donor|nitrogen donor]]` },
      ],
    },
    {
      k: '24.2a', title: '탄소 뼈대 6 family, essential과 nonessential', en: 'Six biosynthetic families', src: 'p.5–6',
      lead: '아미노산의 탄소 뼈대는 glycolysis, citric acid cycle, pentose phosphate pathway의 중간물질 여섯에서 와요. 사람은 아미노산 20개 중 11개(nonessential)만 만들 수 있고, 9개(essential)는 먹어야 해요.',
      sims: ['families'],
      figs: ['families'],
      pts: ['1116: “항상 시험 문제는 예외가 나와. 예외.” → arginine은 nonessential인데 단계가 많아요(urea cycle).', '1123: “중요한 거는 non-essential하고 essential하고 구분해서 알아야.”'],
      traps: ['슬라이드 p.11의 nonessential 11개 목록에는 methionine이 들어 있고 tyrosine이 빠져 있어요. 교과서 기준(tyrosine nonessential, methionine essential)으로 쓰세요.'],
      cards: [
        { kind: '그림', st: 2, q: '탄소 뼈대 6 family', fig: 'families', a: `[[oxaloacetate]] → aspartate → asparagine, methionine, threonine, lysine (threonine → isoleucine)
[[pyruvate]] → alanine, valine, leucine
[[ribose 5-phosphate]] → histidine
[[phosphoenolpyruvate]] + [[erythrose 4-phosphate]] → phenylalanine, tyrosine, tryptophan
[[α-ketoglutarate|alpha-ketoglutarate]] → glutamate → glutamine, proline, arginine
[[3-phosphoglycerate]] → serine → cysteine, glycine` },
        { kind: '개념', st: 2, q: 'essential vs nonessential', a: `대부분의 미생물(E. coli)은 20개 전부, 사람은 [[11]]개(nonessential)만 → [[9]]개(essential)는 식사로
nonessential: 짧고 간단한 반응 (예외 [[arginine]]) · essential: 여러 단계의 복잡한 반응` },
        { kind: '이름', st: 2, q: 'essential amino acid 9개', a: `[[histidine]], [[isoleucine]], [[leucine]], [[lysine]], [[methionine]], [[phenylalanine]], [[threonine]], [[tryptophan]], [[valine]]` },
      ],
    },
    {
      k: '24.2b', title: 'Transamination과 asparagine', en: 'Adding an amino group to α-ketoacids', src: 'p.6',
      lead: 'α-ketoacid(α-ketoglutarate, oxaloacetate, pyruvate)는 아미노기 하나만 붙이면 한 단계에 아미노산이 돼요. glutamate의 아미노기를 다른 α-ketoacid로 옮기는 반응이 transamination이에요.',
      sims: ['transam'],
      figs: ['transam'],
      traps: ['새 아미노기를 넣을 때는 ATP로 phosphate(또는 AMP)를 먼저 붙여 자리를 잡고, 그 자리에 아미노기가 들어가요. glutamine은 acyl-phosphate, asparagine은 acyl-adenylate 중간체예요.'],
      cards: [
        { kind: '반응식', st: 2, q: 'transamination', a: `oxaloacetate + glutamate ⇌ [[aspartate]] + α-ketoglutarate
pyruvate + glutamate ⇌ [[alanine]] + α-ketoglutarate
효소: [[pyridoxal phosphate|PLP]]-dependent [[transaminase]] · 대부분의 아미노산 합성에 필요` },
        { kind: '반응식', st: 2, q: 'asparagine 합성', a: `aspartate + NH₄⁺ + [[ATP]] → asparagine + [[AMP]] + PPi + H⁺
[[acyl-adenylate|adenylated|adenylate]] 중간체 (AMP로 자리 잡기)` },
      ],
    },
    {
      k: '24.2c', title: 'Glutamate → proline과 arginine', en: 'Glutamate is the precursor of proline and arginine', src: 'p.7',
      lead: 'glutamate는 glutamic γ-semialdehyde를 거쳐 두 갈래로 가요. 고리를 닫으면 proline이 되고, 아미노기를 하나 더 받으면 ornithine이 돼요. ornithine은 urea cycle을 돌아 arginine이 돼요.',
      sims: ['path:arg'],
      figs: ['glufam'],
      pts: ['작년 기말 8번: “α-ketoglutarate로부터 arginine 만드는 mechanism.”'],
      traps: ['α-ketoglutarate부터 묻으면 glutamate를 만드는 단계부터 써요.', 'arginine은 nonessential이지만 단계가 많은 예외예요.'],
      cards: [
        { kind: '그림', st: 2, q: 'α-ketoglutarate에서 arginine까지', fig: 'glufam', a: `α-ketoglutarate → [[glutamate]] (glutamate dehydrogenase 또는 transamination)
glutamate + ATP → acyl-phosphate → (NADPH, −Pi) [[glutamic γ-semialdehyde|glutamic gamma-semialdehyde]]
→ transamination → [[ornithine]] → + carbamoyl phosphate → [[citrulline]] → + aspartate → [[argininosuccinate]] → − fumarate → [[arginine]] (urea cycle)` },
        { kind: '그림', st: 2, q: 'glutamate에서 proline까지', fig: 'glufam', a: `glutamic γ-semialdehyde → 고리화(탈수) → [[Δ1-pyrroline 5-carboxylate|D1-pyrroline 5-carboxylate|pyrroline 5-carboxylate]] → ([[NADPH]] 환원) → [[proline]]` },
      ],
    },
    {
      k: '24.2d', title: 'Serine, glycine, cysteine', en: '3-Phosphoglycerate is the precursor of serine', src: 'p.7, p.10',
      lead: 'serine은 glycolysis의 3-phosphoglycerate에서 세 단계로 만들어져요. serine은 다시 glycine과 cysteine의 재료가 돼요. cysteine의 뼈대는 serine이고, 황은 homocysteine이 줘요.',
      sims: ['path:ser'],
      figs: ['serine3pg'],
      pts: ['1118(2): “시작물질은 세린 끝나는 물질은 시스테인 설명해봐. 그런 게 시험 문제지. 나는 개인적으로 그런 시험 문제를 좋아해.”', '1118: cystathionine β-synthase는 “이것도 좀 알아.”'],
      traps: ['serine → cysteine은 한 단계가 아니에요. THF와 activated methyl cycle을 거쳐 homocysteine이 나와야 해요(24.2f).'],
      cards: [
        { kind: '개념', st: 2, q: 'serine 합성 3단계', a: `3-phosphoglycerate → ① [[oxidation]] (NAD⁺ → NADH, 3-phosphohydroxypyruvate) → ② [[transamination]] (glutamate → α-ketoglutarate, 3-phosphoserine) → ③ [[hydrolysis]] (−Pi) → serine` },
        { kind: '반응식', st: 2, q: 'serine → glycine', a: `serine + [[tetrahydrofolate|THF]] → [[glycine]] + [[N5,N10-methylene-THF|N5,N10-methylenetetrahydrofolate|methylenetetrahydrofolate|methylene-THF]]
serine의 methylene기(one-carbon)를 THF에 넘김 → C3에서 C2로` },
        { kind: '반응식', st: 3, q: 'cysteine 합성', fig: 'methyl', a: `homocysteine + serine → [[cystathionine]] (효소 [[cystathionine β-synthase|cystathionine b-synthase|cystathionine beta-synthase]])
cystathionine → [[cysteine]] + [[α-ketobutyrate|alpha-ketobutyrate]] + NH₄⁺
cysteine의 뼈대는 [[serine]], homocysteine은 [[황|S|sulfur]]만 줌` },
      ],
    },
    {
      k: '24.2e', title: 'Tetrahydrofolate', en: 'THF carries one-carbon units', src: 'p.8',
      lead: 'tetrahydrofolate(THF)는 one-carbon 단위를 여러 산화 상태로 싣고 다니는 운반체예요. one-carbon은 N5나 N10(또는 둘 다)에 붙고, 산화와 환원으로 모양을 바꿔 다른 반응에 넘겨줘요.',
      sims: ['thf'],
      figs: ['thf'],
      pts: ['1118: “이 이름을 외울 수밖에 없어. 이름을 꼭 외워야 돼요.”'],
      traps: ['완전히 산화된 one-carbon(CO₂)은 THF가 아니라 biotin이 날라요.'],
      cards: [
        { kind: '이름', st: 3, q: 'THF의 구조와 one-carbon이 붙는 곳', a: `구조: [[pteridine]] + [[p-aminobenzoate]] + [[glutamate]]
one-carbon은 [[N5|N-5]] 그리고/또는 [[N10|N-10]]에 결합` },
        { kind: '이름', st: 3, q: 'THF가 나르는 one-carbon 이름 5개', fig: 'thf', a: `[[methyl]] (−CH₃) · [[methylene]] (−CH₂−) · [[methenyl]] (−CH=) · [[formyl]] (−CHO) · [[formimino]] (−CH=NH)
CO₂는 [[biotin]]이 나름` },
        { kind: '개념', st: 2, q: 'THF one-carbon끼리의 전환', a: `N5,N10-methylene-THF —([[NADPH]] 환원)→ [[N5-methyl-THF]]
N5,N10-methylene-THF —(NADP⁺ 산화)→ [[N5,N10-methenyl-THF]] ⇌ N10-formyl-THF ⇌ N5-formyl-THF · N5-formimino-THF` },
      ],
    },
    {
      k: '24.2f', title: 'S-adenosylmethionine과 activated methyl cycle', en: 'The activated methyl cycle', src: 'p.9–10',
      lead: 'N5-methyl-THF는 methyl을 넘기는 힘이 약해요. 그래서 대부분의 메틸화는 S-adenosylmethionine(SAM)이 맡아요. SAM은 methyl을 주고 homocysteine이 돼요. N5-methyl-THF가 이것을 다시 methionine으로 되돌려 순환이 이어져요.',
      sims: ['methyl'],
      figs: ['methyl'],
      pts: ['작년 기말 9번: “THF로부터 activated methyl cycle 가는 mechanism. What is activated methyl cycle?”', '1118(2): “THF가 serine을 받아서 glycine, N5,N10-methylene-THF가 NADPH로 N5-methyl-THF가 되고 ... 슬라이드 암만 봐도 내용은 없거든.”'],
      traps: ['슬라이드에는 THF와 methyl cycle을 잇는 설명이 없어요. serine → THF → methyl cycle을 직접 이어 써야 해요.'],
      cards: [
        { kind: '반응식', st: 3, q: 'S-adenosylmethionine 만들기', a: `methionine + [[ATP]] → [[S-adenosylmethionine|SAM]] (ATP의 adenosyl을 methionine의 [[S|황|sulfur]]에, phosphate 3개는 PPi + Pi로)
S의 [[양전하|positive charge]]가 옆 methyl을 활성화 → N5-methyl-THF보다 훨씬 reactive = 진짜 activated methyl donor` },
        { kind: '그림', st: 3, q: 'activated methyl cycle 4단계', fig: 'methyl', a: `Step 1. methionine + ATP → [[S-adenosylmethionine|SAM]]
Step 2. SAM → (methyl을 acceptor에) [[S-adenosylhomocysteine]] → (−adenosine) [[homocysteine]]
Step 3. homocysteine + [[N5-methyl-THF|N5-methyltetrahydrofolate]] → [[methionine]] + THF
Step 4. methionine을 Step 1에 다시 씀` },
        { kind: '개념', st: 3, q: 'activated methyl cycle이란', a: `[[S-adenosylmethionine|SAM]]을 중심으로 methyl기를 활성화 · 전달하고, [[homocysteine]]을 다시 [[methionine]]으로 재생해 메틸화를 계속할 수 있게 하는 순환` },
        { kind: '개념', st: 3, q: 'THF에서 activated methyl cycle로', fig: 'methyl', a: `serine + THF → glycine + [[N5,N10-methylene-THF]] → ([[NADPH]]) → [[N5-methyl-THF]]
N5-methyl-THF + homocysteine → methionine + THF → (ATP) SAM → methyl 전달 → homocysteine → …` },
      ],
    },
    {
      k: '24.2g', title: 'Shikimate → chorismate → phenylalanine과 tyrosine', en: 'Aromatic amino acids', src: 'p.11–12',
      lead: 'phenylalanine, tyrosine, tryptophan은 E. coli에서 공통 경로로 만들어져요. glycolysis의 phosphoenolpyruvate와 pentose phosphate pathway의 erythrose 4-phosphate가 합쳐져 shikimate(C7)가 돼요. 여기에 phosphoenolpyruvate 하나를 더 받으면 chorismate(C10)가 돼요.',
      sims: ['path:aro'],
      figs: ['shikimate'],
      pts: ['1123: 묻는 형태는 셋이에요. “페닐알라닌 생합성 과정을 설명하라”, “glycolysis나 PPP에 있는 중간 물질을 가지고”, “PEP나 erythrose 4-phosphate를 가지고”. 시작 물질부터 끝까지 이어 써요.', '1123: “구조식까지 시험 문제는 안 나. 그런데 여기 있는 용어라도 알고 흐름을 잘 잡고.”'],
      traps: ['phenylalanine과 tyrosine은 para 위치 OH 하나 차이예요. 갈림은 prephenate에서 일어나요.'],
      cards: [
        { kind: '그림', st: 3, q: 'chorismate까지', fig: 'shikimate', a: `[[phosphoenolpyruvate]] (C3, glycolysis) + [[erythrose 4-phosphate]] (C4, pentose phosphate pathway) → [[3-deoxy-arabino-heptulosonate 7-phosphate|3-deoxyarabinoheptulosonate 7-phosphate|DAHP]] (C7)
→ 3-dehydroquinate → 3-dehydroshikimate → [[shikimate]] (C7)
→ (ATP) shikimate 3-phosphate → + phosphoenolpyruvate → [[5-enolpyruvylshikimate 3-phosphate]] → (−Pi) [[chorismate]] (C10)` },
        { kind: '그림', st: 3, q: 'chorismate → phenylalanine · tyrosine', fig: 'shikimate', a: `chorismate → [[prephenate]]
phenylalanine: CO₂와 OH(H₂O)가 빠짐 → [[phenylpyruvate]] → transamination → phenylalanine
tyrosine: CO₂가 빠지며 [[NAD⁺|NAD+]]로 산화 (OH는 남음) → [[p-hydroxyphenylpyruvate|4-hydroxyphenylpyruvate]] → transamination → tyrosine
차이: [[para]] 위치 OH 유무` },
        { kind: '숫자', st: 1, q: 'shikimate · chorismate의 탄소 수', a: `shikimate C[[7]] · chorismate C[[10]] = phosphoenolpyruvate [[2]] + erythrose 4-phosphate [[1]]` },
      ],
    },
    {
      k: '24.2h', title: 'Tryptophan', en: 'Tryptophan from chorismate', src: 'p.13',
      lead: 'tryptophan도 chorismate에서 갈라지지만 길이 길어요. 먼저 chorismate에 아미노기가 붙어 anthranilate가 돼요. 리보스를 붙였다가 고리를 열고, 새로 고리를 닫아 indole을 만들어요. 마지막으로 serine이 통째로 들어와요.',
      sims: ['path:trp'],
      figs: ['trp'],
      pts: ['1123: “야 니네 기말고사 좀 어렵게 한번 내볼까? ... 트립토판 생합성을 설명해봐. 그러면 고민할 게 되게 많아져.”'],
      traps: ['아미노기를 주는 것은 glutamine이고, 마지막에 들어오는 것은 serine이에요. glutamate의 transamination이 아니에요.'],
      cards: [
        { kind: '그림', st: 3, q: 'tryptophan 생합성', fig: 'trp', a: `chorismate + [[glutamine]] → [[anthranilate]] + pyruvate (+ glutamate)
+ [[5-phosphoribosyl-1-pyrophosphate|PRPP]] (−PPi) → N-(5′-phosphoribosyl)anthranilate
→ 재배열 → 1-(o-carboxyphenylamino)-1-deoxyribulose 5-phosphate
→ (−CO₂, −H₂O) [[indole-3-glycerol phosphate]] → (−glyceraldehyde 3-phosphate) [[indole]]
indole + [[serine]] → tryptophan` },
        { kind: '개념', st: 3, q: 'tryptophan 경로의 특이점 3가지', a: `① chorismate에 [[아미노기|amino group]]가 바로 들어감 (phenylalanine · tyrosine은 마지막에 transamination)
② 고리를 [[풀었다|열었다]] 다시 만듦 (indole)
③ glutamate가 아니라 [[serine]]이 통째로 들어옴` },
      ],
    },
    {
      k: '24.3', title: 'Feedback inhibition과 branched pathway 조절', en: 'Feedback inhibition regulates biosynthesis', src: 'p.13–15',
      lead: '조절은 되돌릴 수 없는 첫 단계(committed step)에서 일어나요. 산물이 하나인 경로는 최종 산물이 첫 효소를 억제하면 돼요. 갈라지는 경로는 산물 여럿의 양을 함께 맞춰야 해서 세 가지 방법을 써요.',
      sims: ['feedback'],
      figs: ['branched'],
      pts: ['1123: enzyme multiplicity와 aspartokinase를 “두 개 보여주고 두 개를 공통점과 차이점만 구분해 봐라.”'],
      traps: ['교과서는 aspartokinase를 isozyme 3개로 설명해요. 답안은 슬라이드와 교수 기준대로 한 효소에 catalytic domain 3개로 써요.', 'feedback inhibition은 비가역 반응에서만 가능해요.'],
      table: {
        title: 'Branched pathway 조절 3가지',
        head: ['방법', '예', '요점'],
        rows: [
          ['feedback inhibition and [[activation]]', '[[threonine deaminase]] (valine · leucine · isoleucine)', 'isoleucine은 [[억제]], valine은 [[활성화]] → 두 산물의 균형'],
          ['[[enzyme multiplicity]]', 'aspartate 인산화 ([[aspartokinase]]) → threonine · methionine · lysine', 'committed step을 여러 효소(도메인)가 맡고, 산물마다 다른 쪽을 억제'],
          ['[[cumulative feedback inhibition]]', '세균의 [[glutamine synthetase]]', '산물마다 일부씩 억제, [[모두|전부]] 붙어야 완전히 off'],
        ],
      },
      cards: [
        { kind: '개념', st: 2, q: 'feedback inhibition', a: `[[비가역|irreversible]] 반응에서만 가능 → 그 단계가 regulatory site ([[committed step]])
최종 산물 Z가 첫 반응 A → B의 효소를 억제 → Z 농도가 [[일정|constant]]하게 유지` },
        { kind: '개념', st: 3, q: 'enzyme multiplicity vs aspartokinase', fig: 'branched', a: `공통: branched pathway에서 end product가 [[여러|여러 개]], 각 산물이 committed step을 부분 억제
enzyme multiplicity: committed step을 효소 [[2]]개 이상이 촉매, 산물마다 표적 효소가 다름
aspartokinase: 효소 [[하나|1|한 개]]에 catalytic domain [[3]]개, 도메인마다 다른 아미노산(threonine · methionine · lysine)이 조절` },
        { kind: '개념', st: 2, q: 'threonine deaminase (feedback inhibition and activation)', a: `threonine → α-ketobutyrate → isoleucine / pyruvate → valine · leucine
threonine deaminase를 [[isoleucine]]은 억제, [[valine]]은 활성화 → isoleucine이 많으면 valine 쪽으로, valine이 많으면 다시 isoleucine 쪽으로` },
        { kind: '개념', st: 2, q: 'cumulative feedback inhibition', a: `세균의 [[glutamine synthetase]]: glutamine의 amide N로 만드는 tryptophan, histidine, carbamoyl phosphate, glucosamine 6-phosphate, CTP, AMP가 [[각각|하나씩]] 일부씩 억제
다른 억제자가 포화돼 있어도 각자 더 줄임 → [[모두|전부]] 붙어야 완전히 off` },
      ],
    },
    {
      k: '24.4', title: '아미노산에서 만들어지는 생체분자', en: 'Amino acids are precursors of many biomolecules', src: 'p.15–16',
      lead: '아미노산은 단백질 말고도 많은 생체분자의 재료예요. 대표적인 것만 짝지어 외워 둬요.',
      sims: ['derived'],
      figs: ['derived24'],
      pts: ['heme 고리의 시작 물질은 succinyl CoA와 glycine이에요.'],
      traps: ['histamine은 슬라이드 문장(“potent vasodilator”)만 써요. 녹음의 의학 예시는 정확하지 않아요.'],
      cards: [
        { kind: '이름', st: 1, q: '아미노산에서 만들어지는 분자', a: `serine → [[sphingosine]] (sphingolipid 중간체)
histidine → [[histamine]] (vasodilator)
tyrosine → [[thyroxine]] · [[epinephrine]] · [[melanin]]
tryptophan → [[serotonin]] · NAD⁺의 [[nicotinamide]] ring
purine · pyrimidine도 대부분 아미노산에서` },
        { kind: '반응식', st: 2, q: 'porphyrin (heme)의 시작 물질', a: `[[succinyl CoA]] + [[glycine]] → [[δ-aminolevulinate|delta-aminolevulinate|aminolevulinate]] → porphobilinogen → … → heme` },
      ],
    },
  ],
};

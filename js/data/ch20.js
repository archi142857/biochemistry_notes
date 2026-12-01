/* Ch20 Calvin cycle · pentose phosphate pathway — 슬라이드 8, 녹음 1028 끝 · 1102 · 1111 앞 */
export default {
  n: 20,
  en: 'Calvin Cycle & Pentose Phosphate Pathway',
  ko: 'Calvin cycle과 pentose phosphate pathway',
  bar: 'Calvin cycle과 PPP',
  slides: '슬라이드 8 (Calvin Cycle and PPP)',
  icon: 'cycle',
  tagline: 'light reaction이 만든 ATP와 NADPH로 CO₂를 당으로 바꿔요. C6와 C3를 섞어 C5를 되살리며 회로를 돌려요. pentose phosphate pathway는 그 반대 방향이에요.',
  scopeNote: '목차의 20.4–20.5는 수업에서 거의 다루지 않았어요. glucose 6-phosphate dehydrogenase와 ROS 보호 부분이에요.',
  sections: [
    {
      k: '20.0', title: 'Light reaction과 dark reaction, NADPH vs NADH', en: 'Preface: light and dark reactions', src: 'p.2',
      lead: '광합성은 빛을 carbon fuel로 바꾸는 과정이에요. light reaction이 빛으로 ATP와 NADPH를 만들고, dark reaction(Calvin cycle)이 그 둘로 CO₂의 탄소를 hexose까지 환원해요.',
      sims: ['nadph'],
      figs: ['nadph'],
      pts: ['“NADH는 에너지, NADPH는 생합성”으로 정리했어요.', 'pentose phosphate pathway는 glucose를 산화하며 NADPH를 만들어 Calvin cycle에 공급한다고 했어요(슬라이드 p.2).'],
      traps: ['NADPH의 구조: 슬라이드는 “2′-hydroxyl group”, 교과서는 2′-OH에 phosphate가 붙은 것이에요. 답안엔 “2′ 위치에 phosphate가 하나 더”라고 쓰는 게 안전해요.', 'autotroph의 반대말은 heterotroph예요. 녹음의 “auxotroph”는 말실수예요.'],
      cards: [
        { kind: '개념', st: 2, q: 'NADH vs NADPH', a: `NADH: [[respiratory chain]]에서 산화 → ATP (주로 citric acid cycle에서 생김)
NADPH: [[생합성|biosynthesis]]의 reductant (Calvin cycle · fatty acid 합성), 주로 [[light reaction]]에서 생김
구조: NADPH는 ribose의 [[2′|2'|2]] 위치에 phosphate가 하나 더
Calvin cycle은 NADPH로 CO₂를 환원 ↔ pentose phosphate pathway는 glucose를 CO₂까지 산화해 NADPH를 만듦` },
        { kind: '개념', st: 1, q: 'autotroph vs heterotroph', a: `[[autotroph]] (“self-feeder”): 빛을 chemical energy로 바꾸는 광합성 생물
[[heterotroph]]: chemical fuel에서만 에너지를 얻음 → autotroph에 의존` },
        { kind: '개념', st: 2, q: 'gluconeogenesis와 Calvin cycle의 출발점', a: `gluconeogenesis: [[noncarbohydrate precursor]] (lactate, amino acid, glycerol) + 에너지 → glucose
Calvin cycle: [[CO₂|CO2]] + [[H₂O|H2O]] + [[햇빛|빛|sunlight]] → glucose` },
      ],
    },
    {
      k: '20.1a', title: 'Calvin cycle 3단계', en: 'The three stages of the Calvin cycle', src: 'p.2–3',
      lead: 'Calvin cycle은 stroma에서 ① CO₂ 고정 ② 환원 ③ ribulose 1,5-bisphosphate 재생의 세 단계로 돌아요. CO₂ 하나가 C5에 붙으면 불안정한 C6가 생겼다가 곧 3-phosphoglycerate 두 분자로 쪼개져요.',
      sims: ['cstage'],
      figs: ['calvin3'],
      pts: ['1111: “캘빈 사이클 그려 그러면 (간단한 3단계 그림만) 그리면 불안정한 거예요.” 3단계 그림은 뼈대일 뿐, 재생과 계산까지 써야 해요.'],
      traps: ['3단계 그림만 그리면 “빵점”이라고 했어요. hexose는 두 바퀴를 돌아야 나와요(20.1f).', '불안정한 C6는 양 끝 phosphate끼리 밀어내서 곧 C3 둘로 쪼개져요. 두 C3는 같은 물질(3-phosphoglycerate)이에요.'],
      cards: [
        { kind: '개념', st: 3, q: 'Calvin cycle 3단계', fig: 'calvin3', a: `① [[fixation]]: CO₂ + [[ribulose 1,5-bisphosphate]] (C5) → 불안정한 C6 → [[3-phosphoglycerate]] 2분자
② [[reduction]]: 3-phosphoglycerate → (ATP) 1,3-bisphosphoglycerate → (NADPH) [[glyceraldehyde 3-phosphate]] → hexose
③ [[regeneration]]: ribulose 1,5-bisphosphate를 다시 만들어 CO₂를 계속 고정` },
        { kind: '개념', st: 1, q: 'Calvin cycle이 일어나는 곳과 재료', a: `장소: chloroplast [[stroma]]
재료: light reaction의 [[ATP]] · [[NADPH]] + CO₂ + H₂O
빛은 직접 필요 없음 → [[dark reaction]]` },
      ],
    },
    {
      k: '20.1b', title: 'Rubisco', en: 'Ribulose 1,5-bisphosphate carboxylase/oxygenase', src: 'p.3',
      lead: 'CO₂를 붙이는 효소는 ribulose 1,5-bisphosphate carboxylase/oxygenase, 줄여서 rubisco예요. 반응은 ΔG°′ −51.9 kJ/mol로 크게 내리막이에요. active site의 Mg²⁺와 carbamate가 반응성 없는 CO₂를 붙잡게 해요.',
      sims: ['rubisco'],
      figs: ['rubisco'],
      pts: ['1102: “시험 문제도 그냥 간단하게 루비스코 이렇게 얘기할 거야.” 이름만 듣고도 무엇을 하는 효소인지 바로 써야 해요.'],
      traps: ['CO₂가 붙는 곳은 ribulose 1,5-bisphosphate의 C2예요.', '반응성이 없는 CO₂를 붙일 수 있는 것은 rubisco의 구조와 Mg²⁺ 덕분이라고 했어요.'],
      cards: [
        { kind: '반응식', st: 2, q: 'rubisco가 촉매하는 반응', a: `CO₂ + [[ribulose 1,5-bisphosphate]] + H₂O → 2 [[3-phosphoglycerate]]
효소: [[ribulose 1,5-bisphosphate carboxylase/oxygenase|ribulose 1,5-bisphosphate carboxylase oxygenase|rubisco]]
ΔG°′ = [[−51.9|-51.9]] kJ/mol (highly exergonic)` },
        { kind: '그림', st: 2, q: 'rubisco 메커니즘', fig: 'rubisco', a: `ribulose 1,5-bisphosphate에서 H⁺ 하나가 빠짐 → [[enediolate]] 중간체
CO₂가 [[C2]]에 붙음 → [[2-carboxy-3-keto-arabinitol 1,5-bisphosphate|2-carboxy-3-ketoarabinitol 1,5-bisphosphate]]
H₂O가 더해지며 가운데서 끊어짐 → 3-phosphoglycerate [[2]]분자
활성에 [[Mg²⁺|Mg2+|Mg]]와 [[carbamate]]가 필요` },
      ],
    },
    {
      k: '20.1c', title: 'Oxygenase 반응과 photorespiration', en: 'A wasteful oxygenase reaction', src: 'p.4',
      lead: 'rubisco는 가끔 CO₂ 대신 O₂를 붙여요(catalytic imperfection). 그러면 3-phosphoglycerate 하나와 phosphoglycolate 하나가 생겨요. phosphoglycolate는 glycine과 serine을 거쳐 아미노산 합성으로 이어져요.',
      sims: ['rubisco:pr'],
      figs: ['photoresp'],
      pts: ['1102: “Chloroplast에서 일부 아미노산 생합성이 가능하다. 그렇다면 ... 캘빈 사이클이나 이런 것까지 연결 지어서 한번 설명해 봐.”', '1102: “이거 문제 되면 맞는 사람이 반도 안 될 거야 ... 문제를 내야겠구나.”'],
      traps: ['장이 달라도(20장과 24장) 이어서 써야 해요. “여기 있잖아. 써야 돼.”', '정상 경로가 아니라 O₂가 잘못 들어가서 생긴 일이고, 동물세포에는 없어요.'],
      cards: [
        { kind: '그림', st: 3, q: 'oxygenase 반응에서 아미노산까지', fig: 'photoresp', a: `ribulose 1,5-bisphosphate + [[O₂|O2]] → 3-phosphoglycerate + [[phosphoglycolate]] (C2)
phosphoglycolate → (−Pi) [[glycolate]] → (+O₂, −H₂O₂) [[glyoxylate]] → (+아미노기) [[glycine]]
glycine 2 → [[serine]] + CO₂ + NH₄⁺
NH₄⁺ + glutamate → [[glutamine]]` },
        { kind: '개념', st: 2, q: 'catalytic imperfection', a: `rubisco의 [[Mg²⁺|Mg2+|Mg]]가 가끔 CO₂ 대신 [[O₂|O2]]와 반응 = wasteful [[oxygenase]] reaction
C3 두 개 대신 C3 하나 + [[C2]] 하나 → 고정한 탄소를 잃음` },
      ],
    },
    {
      k: '20.1d', title: 'Hexose 만들기와 gluconeogenesis 비교', en: 'Hexose phosphates from phosphoglycerate', src: 'p.4–5',
      lead: '3-phosphoglycerate 두 분자를 환원해 fructose 6-phosphate를 만드는 길은 gluconeogenesis와 거의 같아요. 다른 점은 하나예요. 엽록체의 glyceraldehyde 3-phosphate dehydrogenase는 NADH가 아니라 NADPH를 써요.',
      sims: ['gluco'],
      figs: ['hexpool'],
      pts: ['1102: “효소 이름을 얘기하면서 NADH가 아니라 NADPH를 쓴다.”', '1111: “gluconeogenesis하고 캘빈 사이클의 차이점을 얘기하라 그러면 ... NADPH, 시작물질, 루비스코 ... 물어보면 설명할 수 있어야 돼요.”'],
      traps: ['효소 이름(glyceraldehyde 3-phosphate dehydrogenase)과 NADPH를 같이 써야 해요.', 'Calvin cycle은 gluconeogenesis와 비슷할 뿐이에요. 광합성에서 gluconeogenesis가 일어나는 것은 아니에요.'],
      table: {
        title: 'Calvin cycle vs gluconeogenesis',
        head: ['', 'Calvin cycle', 'gluconeogenesis'],
        rows: [
          ['시작물질', '[[CO₂|CO2]] + H₂O (+ ribulose 1,5-bisphosphate)', '[[noncarbohydrate precursor]] (lactate · amino acid · glycerol)'],
          ['에너지', '[[빛]] (light reaction의 ATP · NADPH)', 'ATP · GTP'],
          ['환원제 (glyceraldehyde 3-phosphate dehydrogenase)', '[[NADPH]]', '[[NADH]]'],
          ['CO₂ 고정 효소', '[[rubisco]]', '없음 (탄소를 새로 고정하지 않음)'],
          ['장소', 'chloroplast [[stroma]]', '[[cytoplasm]] (대부분)'],
          ['공통', '3-phosphoglycerate 위쪽 경로가 거의 같고 hexose를 만듦', '같음'],
        ],
      },
      cards: [
        { kind: '개념', st: 2, q: 'hexose monophosphate pool', a: `3-phosphoglycerate 2 → 1,3-bisphosphoglycerate → glyceraldehyde 3-phosphate ⇌ dihydroxyacetone phosphate → fructose 1,6-bisphosphate → [[fructose 6-phosphate]]
fructose 6-phosphate ⇌ [[glucose 6-phosphate]] ⇌ [[glucose 1-phosphate]]
이 셋을 섞어 [[hexose monophosphate pool]]이라 함` },
        { kind: '개념', st: 3, q: 'Calvin cycle vs gluconeogenesis', a: `공통: [[3-phosphoglycerate]] 위쪽 경로가 거의 같고 hexose를 만듦
① 환원제: 같은 [[glyceraldehyde 3-phosphate dehydrogenase]]인데 엽록체 것은 [[NADPH]] (gluconeogenesis는 NADH)
② 시작물질: CO₂ + H₂O · 빛 vs noncarbohydrate precursor
③ [[rubisco]]: Calvin cycle에만 있음 (CO₂ 고정)
④ 장소: stroma vs cytoplasm` },
      ],
    },
    {
      k: '20.1e', title: 'C6 + C3 → C5: ribulose 1,5-bisphosphate 재생', en: 'Regenerating ribulose 1,5-bisphosphate', src: 'p.5–6',
      lead: 'CO₂를 계속 받으려면 acceptor인 ribulose 1,5-bisphosphate를 다시 만들어야 해요. transketolase(C2 단위)와 aldolase(C3 단위)가 탄소를 옮겨 붙여요. 그렇게 C6 하나와 C3 셋으로 C5 셋을 만들어요.',
      sims: ['calvin'],
      figs: ['regen'],
      pts: ['1102: “내가 신기하다는 얘기는 뭐야? 시험 문제에 꼭 나온다.” (슬라이드: How is possible to construct C5 sugar from C6 and C3 sugars?)', '1111: 답안 순서는 transketolase → aldolase → C6 + C3 → C5 → isomerization과 ATP. “처음에 항상 자주 나오는 문제.”'],
      traps: ['transketolase는 탄소 2개, aldolase는 탄소 3개를 옮겨요. “구분할 수 있어야 돼요.”', '만들어진 C5는 ribose 5-phosphate와 xylulose 5-phosphate예요. 아직 ribulose 1,5-bisphosphate가 아니라서 isomerase, epimerase와 ATP까지 써야 끝나요.'],
      cards: [
        { kind: '개념', st: 3, q: 'transketolase vs aldolase', a: `[[transketolase]]: [[2]]탄소 단위를 ketose에서 aldose로 옮김
[[aldolase]]: [[3]]탄소 단위(dihydroxyacetone phosphate)를 aldose에 붙여 ketose로` },
        { kind: '반응식', st: 3, q: 'C6 + C3 → C5 다섯 단계', fig: 'regen', a: `① fructose 6-phosphate (C6) + glyceraldehyde 3-phosphate (C3) —transketolase→ [[erythrose 4-phosphate]] (C4) + [[xylulose 5-phosphate]] (C5)
② erythrose 4-phosphate + dihydroxyacetone phosphate —aldolase→ [[sedoheptulose 1,7-bisphosphate]] (C7) → (−Pi) sedoheptulose 7-phosphate
③ sedoheptulose 7-phosphate + glyceraldehyde 3-phosphate —transketolase→ [[ribose 5-phosphate]] + xylulose 5-phosphate
④ ribose 5-phosphate —[[phosphopentose isomerase]]→ ribulose 5-phosphate · xylulose 5-phosphate —[[phosphopentose epimerase]]→ ribulose 5-phosphate
⑤ ribulose 5-phosphate + [[ATP]] → ribulose 1,5-bisphosphate` },
        { kind: '반응식', st: 3, q: 'ribulose 1,5-bisphosphate 재생 전체식', a: `fructose 6-phosphate + [[2]] glyceraldehyde 3-phosphate + dihydroxyacetone phosphate + [[3]] ATP → [[3]] ribulose 1,5-bisphosphate + 3 ADP
탄소: 6 + 3 + 3 + 3 = [[15]] = 5 × 3 (“6 더하기 3은 5가 될 수 있어요”)` },
      ],
    },
    {
      k: '20.1f', title: 'Calvin cycle 한 바퀴 계산과 sucrose', en: 'Overview and stoichiometry', src: 'p.7',
      lead: 'ribulose 1,5-bisphosphate 세 분자로 한 바퀴를 돌면 CO₂ 3개가 고정돼요. ATP 9와 NADPH 6이 들어가고 triose phosphate 하나가 남아요. hexose 하나는 두 바퀴를 돌아 남은 C3 둘을 합친 것이에요.',
      sims: ['calvin:count'],
      figs: ['calvindetail', 'calvinfull', 'sucrose'],
      pts: ['1102: “핵소스 어떻게 만드는지 그려봐. 이것만 그려. 그러면 빵점 ... 두 바퀴를 둬야 이 두 개가 나오고 이 두 개가 중합돼야 핵소스.”', '1111: “한 바퀴 돌 때마다 C3인 DHAP가 하나씩 생긴다.”'],
      traps: ['사이클 안의 fructose 6-phosphate는 중간물질이에요. 산물 hexose와 헷갈리지 마세요.'],
      cards: [
        { kind: '숫자', st: 3, q: 'Calvin cycle 한 바퀴 (ribulose 1,5-bisphosphate 3분자 기준)', fig: 'calvinfull', a: `CO₂ [[3]] 고정 → 3-phosphoglycerate [[6]]
ATP [[6]] (→ 1,3-bisphosphoglycerate 6) + NADPH [[6]] (→ glyceraldehyde 3-phosphate 6)
glyceraldehyde 3-phosphate 6개 중 [[5]]개로 ribulose 1,5-bisphosphate 3개 재생 (ATP [[3]] 더)
한 바퀴: CO₂ 3 · ATP [[9]] · NADPH 6 → triose phosphate [[1]]` },
        { kind: '반응식', st: 3, q: 'Calvin cycle 전체식', a: `6 CO₂ + [[18]] ATP + [[12]] NADPH + 12 H₂O → C₆H₁₂O₆ + 18 ADP + 18 Pi + 12 NADP⁺ + 6 H⁺
hexose 1개 = [[2]]바퀴 (남은 triose phosphate 2개를 합침)` },
        { kind: '반응식', st: 1, q: 'sucrose 합성', a: `fructose 6-phosphate (Calvin cycle) + [[UDP-glucose]] —[[sucrose 6-phosphate synthase|sucrose-6-phosphate synthase]]→ sucrose 6-phosphate → (−Pi) sucrose
사탕수수는 sucrose로, 감자는 starch로 저장` },
      ],
    },
    {
      k: '20.2', title: 'C4 pathway', en: 'The C4 pathway concentrates CO₂', src: 'p.8',
      lead: '열대 식물의 Calvin cycle은 안쪽 bundle-sheath cell에서 돌아요. 그래서 바깥 mesophyll cell에서 CO₂를 C4 산(oxaloacetate → malate)으로 붙잡아 안으로 날라요. CO₂ 하나를 옮기는 데 ATP 하나가 들어요.',
      sims: ['rubisco:c4'],
      figs: ['c4'],
      pts: ['1111: “이것만 달랑 그리면 10점 만점에 6.7점 ... C4까지 포함해야 캘빈 사이클이 완벽해진다.”', '1111: “졸고 있는 친구들은 분명히 30개라고 쓰더라 ... 바로 점수를 깎아야죠.” 총 ATP는 교수 기준 24예요.'],
      traps: ['슬라이드와 교과서 식은 ATP 30이에요. ATP → AMP를 2개분으로 세기 때문이에요. 답안은 교수 기준인 18 + 6 = 24로 써요.', '세포 사이 채널을 지나는 것은 malate와 pyruvate예요.'],
      cards: [
        { kind: '그림', st: 3, q: 'C4 pathway', fig: 'c4', a: `mesophyll cell: CO₂ + [[phosphoenolpyruvate]] (C3) → [[oxaloacetate]] (C4) → [[malate]]
bundle-sheath cell: malate → [[pyruvate]] + CO₂ → CO₂는 [[Calvin cycle]]로
pyruvate는 mesophyll로 돌아와 + [[ATP]] → phosphoenolpyruvate 재생` },
        { kind: '숫자', st: 3, q: 'C4 pathway까지 넣은 ATP 수', a: `CO₂ 1개 운반: CO₂(mesophyll) + ATP + 2 H₂O → CO₂(bundle-sheath) + AMP + 2 Pi + 2 H⁺
hexose 1개 = CO₂ 6개 → 운반에 ATP [[6]]
총 ATP = 18 + 6 = [[24]] (교수 기준) · 슬라이드 식은 [[30]]` },
      ],
    },
    {
      k: '20.3', title: 'Pentose phosphate pathway', en: 'The pentose phosphate pathway', src: 'p.8–9',
      lead: 'pentose phosphate pathway는 Calvin cycle을 거꾸로 돌린 것과 같아요. glucose 6-phosphate를 산화해 CO₂와 NADPH를 내고 ribulose 5-phosphate를 만들어요. 그 뒤 transketolase와 transaldolase가 탄소를 거꾸로 옮겨요. C5, C4, C3, C7을 바꿔 가며 glycolysis 중간물질과 이어져요.',
      sims: ['ppp'],
      figs: ['ppp', 'pppmodes'],
      pts: ['정리: Calvin cycle ≈ gluconeogenesis, pentose phosphate pathway ≈ Calvin cycle의 역방향, glycolysis ≈ gluconeogenesis의 역방향.'],
      traps: ['20.4–20.5는 목차에만 나오고 수업에서 거의 다루지 않았어요. glucose 6-phosphate dehydrogenase와 ROS 보호 부분이에요.', 'pentose phosphate pathway에서 C3 단위를 옮기는 효소는 transaldolase예요. Calvin cycle에서 dihydroxyacetone phosphate를 붙이는 aldolase와는 다른 효소예요.'],
      cards: [
        { kind: '개념', st: 2, q: 'pentose phosphate pathway = Calvin cycle의 역방향', a: `glucose 6-phosphate → (−[[CO₂|CO2]], [[NADPH]] 생성) → [[ribulose 5-phosphate]]
→ 이성질체 ribose 5-phosphate · xylulose 5-phosphate → C5 + C5 → C3 + C7 → C4 + C6 …
transketolase · transaldolase가 탄소를 [[거꾸로|반대로|역반응]] 옮김 → Calvin cycle의 [[역방향|반대 방향|reverse]]` },
        { kind: '개념', st: 1, q: 'pentose phosphate pathway의 산물과 연결', a: `[[NADPH]]: 생합성의 reductant
[[ribose 5-phosphate|5탄당|five-carbon sugar]]: 5탄당 합성 (nucleotide 재료)
fructose 6-phosphate · glyceraldehyde 3-phosphate로 [[glycolysis]]와 연결` },
      ],
    },
    {
      k: '20.4', title: '광합성 전체 잇기', en: 'Putting photosynthesis together', src: 'p.2–8',
      lead: '“Photosynthesis를 설명하라”는 한 줄 문제에 대비한 연결이에요. light reaction, Calvin cycle, C4 pathway, pentose phosphate pathway 순서로 써요. light reaction에는 Z scheme, photon 계산, cyclic을 넣고, Calvin cycle에는 3단계, 재생, 2바퀴를 넣어요. 여유가 있으면 photorespiration까지 이어 써요.',
      sims: ['budget'],
      figs: ['map20'],
      pts: ['1111: “기말고사 때 딱 한 문장을 낼 수도 있어. 자, Photosynthesis를 설명하라.”', '1111: “조목조목 아는 것도 중요하지만 얘들을 연결해서 크게 이해하는 게 더 중요.”'],
      traps: ['쓸 게 많아서 시간이 모자라요. 그림과 숫자로 뼈대부터 세우세요.'],
      cards: [
        { kind: '개념', st: 3, q: '“Photosynthesis를 설명하라”의 뼈대', a: `① chloroplast 그림 + 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂
② light reaction: [[Z scheme]] → ATP · NADPH (photon 8 → O₂ 1 · NADPH 2 · ATP 3) + cyclic
③ dark reaction: [[Calvin cycle]] 3단계 + C6 + C3 → C5 + [[2]]바퀴 계산
④ [[C4 pathway]] (ATP 24) ⑤ [[pentose phosphate pathway]] (Calvin cycle의 역방향) ⑥ +α photorespiration → amino acid` },
      ],
    },
  ],
};

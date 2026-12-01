/* Ch15 대사의 기본 개념 — 슬라이드 1-2
   표기: [[용어]] 핵심어(빈칸 모드에서는 빈칸), [[답|다른 답]] 여러 답 허용, **굵게**, ==형광펜==
   줄 머리: "수업:" 수업 강조, "교과서:" 교과서 보충, "주의:" 함정 */
export default {
  n: 15,
  en: 'Metabolism: Basic Concepts',
  ko: '대사의 기본 개념과 설계',
  slides: '슬라이드 1-2 (Basic concept)',
  icon: 'atp',
  tagline: '대사는 짝지어진 반응의 그물이에요. 그 사이를 ATP와 활성 운반체가 이어요.',
  sections: [
    {
      k: '15.1', title: '대사는 짝지어진 반응의 그물', en: 'Coupled, interconnecting reactions', src: 'p.2–3',
      lead: '대사는 에너지를 내는 분해(catabolism)와 에너지를 쓰는 합성(anabolism)으로 나뉘어요. 불리한 반응은 유리한 반응과 짝지어 진행되므로 경로 전체의 ΔG는 항상 음수예요.',
      sims: ['couple'],
      pts: ['ΔG와 ΔG°′를 구별하지 못하는 경우가 많다고 수업에서 짚었어요. 실제로 반응이 일어나는지는 ΔG의 부호로 판단해요.'],
      cards: [
        { kind: '개념', st: 1, q: '대사의 원리 5가지 (슬라이드)', a: `① 단계적으로 연결된 반응 = [[metabolic pathway]]
② [[ATP]]가 에너지를 내는 경로와 에너지가 필요한 경로를 연결
③ carbon fuel의 [[산화]]가 ATP 생성을 구동
④ 반응 유형과 중간물질 종류는 제한적 (core pathway)
⑤ 고도로 [[조절]]됨: 필요할 때만 작동` },
        { kind: '개념', st: 1, q: 'catabolism vs anabolism (정의와 예)', a: `[[catabolism]]: carbon fuel을 분해(산화)해 에너지(ATP)를 얻는 과정. 예: glycolysis, citric acid cycle
[[anabolism]]: 에너지를 써서 간단한 전구체로 복잡한 분자를 만드는 과정. 예: [[gluconeogenesis]]` },
        { kind: '개념', st: 2, q: 'ΔG와 ΔG°′의 차이', a: `ΔG°′: [[표준 조건]](25 °C · 1기압, 1 M, pH 7)의 값. ′는 pH 7을 뜻하고, 반응마다 정해진 [[상수]]
ΔG: [[실제]] 농도 · 온도에서의 값. 조건에 따라 변하며, 반응이 실제로 일어나는지는 ΔG의 [[부호]]로 판단
ΔG < 0 → [[favorable]](자발), ΔG > 0 → unfavorable
교과서: ΔG = ΔG°′ + RT ln([생성물]/[반응물])` },
        { kind: '숫자', st: 1, q: 'A ⇌ B + C (+21), B ⇌ D (−34)를 짝지으면 A ⇌ C + D 의 ΔG°′는?', a: `**[[−13]] kJ/mol** (favorable)
불리한 반응 + 유리한 반응 = 유리한 반응 → 대사 경로 전체의 ΔG는 항상 [[음수]]` },
      ],
    },
    {
      k: '15.2', title: 'ATP는 자유에너지의 공용 화폐', en: 'ATP, the universal currency', src: 'p.4–6',
      lead: 'ATP의 인산 무수물 결합 두 개가 가수분해될 때 큰 자유에너지가 나와요. ATP는 이 에너지로 불리한 반응을 유리하게 바꾸는 energy coupling agent예요.',
      sims: ['phos', 'phos:run'],
      figs: ['exercise'],
      pts: ['−30.5 kJ/mol은 한 학기 내내 나오는 숫자라 꼭 외우라고 했어요.', '운동할 때 ATP 공급 그래프는 시험에 나올 수 있다고 언급했어요.'],
      cards: [
        { kind: '숫자', st: 2, q: 'ATP + H₂O → ADP + Pi 의 ΔG°′', a: `**[[−30.5]] kJ/mol**
수업: 한 학기 내내 나오는 숫자` },
        { kind: '숫자', st: 1, q: 'ATP + H₂O → AMP + PPi 의 ΔG°′', a: `**[[−45.6]] kJ/mol**` },
        { kind: '반응식', st: 1, q: 'NTP 상호 전환 반응 2개와 효소', a: `NMP + ATP ⇌ NDP + ADP ([[nucleoside monophosphate kinase]])
NDP + ATP ⇌ NTP + ADP ([[nucleoside diphosphate kinase]])
모든 NTP는 에너지로 보면 동등하지만 주된 운반체는 ATP. 전자 운반체 NAD⁺ · FAD도 ATP의 유도체` },
        { kind: '숫자', st: 1, q: 'A ⇌ B (+16.7)를 ATP 가수분해와 짝지으면?', a: `+16.7 + (−30.5) = **[[−13.8]] kJ/mol**
ATP = [[energy coupling agent]]. 더 불리한 반응은 ATP 여러 개로 진행 (예: +40~50이면 ATP 2개)` },
        { kind: '숫자', st: 1, q: 'glycerol 3-phosphate + H₂O → glycerol + Pi 의 ΔG°′ (ATP와 비교용)', a: `**[[−9.2]] kJ/mol** → ATP(−30.5)보다 훨씬 작다 → ATP가 고에너지 분자라는 근거` },
        { kind: '개념', st: 2, q: 'ATP 가수분해 에너지가 큰 이유 3가지', a: `① [[resonance stabilization]]: 생성물 Pi가 공명으로 안정
② [[electrostatic repulsion]]: ATP의 인산들끼리 음전하가 반발
③ [[stabilization due to hydration]]: ADP · Pi가 물에 더 잘 안정화
→ 생성물이 훨씬 안정하므로 ΔG°′가 크게 음수` },
        { kind: '숫자', st: 2, q: 'ATP보다 phosphoryl-transfer potential이 큰 화합물 3개와 가수분해 ΔG°′', a: `[[phosphoenolpyruvate]] **[[−61.9]]**
[[1,3-bisphosphoglycerate]] **[[−49.4]]**
[[creatine phosphate]] **[[−43.1]]** (kJ/mol)
→ ADP에 인산을 넘겨 ATP를 만들 수 있다` },
        { kind: '개념', st: 2, q: '그 3개가 ATP 대신 범용 에너지 운반체로 쓰이지 않는 이유', a: `양이 적고 있는 곳이 한정됨. phosphoenolpyruvate · 1,3-bisphosphoglycerate는 glycolysis 중간물질, creatine phosphate는 [[근육]]에만 있음
ATP는 세포에 가장 풍부하고 모든 시스템이 ATP에 맞춰져 있음
→ 이들은 직접 쓰이지 않고 [[ADP → ATP 재생|ATP 재생]]에 쓰인 뒤, 그 ATP가 쓰인다` },
        { kind: '그림', st: 2, q: '운동할 때 ATP 공급 순서 (그래프 5단계)', fig: 'exercise', a: `① 저장 [[ATP]] 고갈 (수 초)
② [[creatine phosphate]]가 ATP 재생: creatine phosphate + ADP ⇌ ATP + creatine ([[creatine kinase]])
③ creatine phosphate 고갈
④ [[anaerobic]] metabolism: glucose → lactate. 빠르지만 ATP가 적음
⑤ [[aerobic]] metabolism: 느리지만 ATP가 많음 (100 m 선수는 거의 무산소)` },
        { kind: '개념', st: 1, q: '근육통의 원인과 사라지는 과정 (수업 설명)', a: `[[lactate]] 축적. 운동 뒤 산소가 공급되면 lactate → [[pyruvate]] → 호기 대사로 제거 → 며칠 뒤 사라짐` },
      ],
    },
    {
      k: '15.3', title: '탄소 연료의 산화가 에너지원', en: 'Oxidation of carbon fuels', src: 'p.6–9',
      lead: '탄소가 덜 산화(더 환원)되어 있을수록 완전 산화할 때 얻는 에너지가 많아요. 산화 에너지는 바로 열로 쓰지 않고, 고에너지 인산 화합물이나 막을 사이에 둔 이온 기울기로 잠깐 저장했다가 ATP로 바꿔요.',
      sims: ['oxstate'],
      figs: ['threestages'],
      pts: ['ion gradient와 ATP 합성 슬라이드는 꼭 알아 두라고 했어요.', 'glyceraldehyde 3-phosphate의 산화 에너지가 ATP로 가는 원리는 옛 기말 문제였어요. 제대로 쓴 학생이 드물었다고 해요.'],
      cards: [
        { kind: '숫자', st: 1, q: '탄소의 산화 단계별 완전 산화 ΔG°′ 5개', a: `methane [[−820]] → methanol [[−703]] → formaldehyde [[−523]] → formic acid [[−285]] → carbon dioxide [[0]] (kJ/mol)
덜 산화된(환원된) 탄소일수록 얻을 에너지가 많다` },
        { kind: '개념', st: 1, q: '지방이 탄수화물보다 열량이 높은 이유', a: `지방(palmitate, C16:O2)의 탄소가 더 [[환원]]돼 있음(산소가 적음) → [[9]] kcal/g
탄수화물(glucose, C6:O6) · 단백질 → [[4]] kcal/g` },
        { kind: '개념', st: 2, q: 'glyceraldehyde 3-phosphate → 3-phosphoglycerate에서 탄소 산화 에너지가 ATP로 가는 원리', a: `알데하이드 → 산의 산화 에너지를 바로 쓰지 않는다 (직접 산화하면 [[열]]로 손실)
① 산화 에너지를 acyl phosphate인 [[1,3-bisphosphoglycerate]](높은 phosphoryl-transfer potential)에 저장. 전자는 [[NAD⁺|NAD+]]가 받음(NADH)
② [[phosphoglycerate kinase]]가 그 인산을 ADP로 → ATP
→ 산화 에너지 → 고에너지 인산 화합물 → ATP` },
        { kind: '개념', st: 2, q: 'ion gradient와 ATP 합성', a: `carbon fuel 산화(또는 광합성) → [[proton gradient]](막 사이 electrochemical potential) → [[proton-motive force]] → [[ATP synthase]]가 ADP + Pi → ATP = oxidative phosphorylation
Na⁺ gradient는 당 · 아미노산을 세포 안으로 수송` },
        { kind: '개념', st: 1, q: '음식에서 에너지를 얻는 3단계 (Hans Krebs)', fig: 'threestages', a: `1단계 [[소화]]: 단백질 → amino acids, 다당류 → 단당, 지방 → glycerol + fatty acids
2단계: 작은 분자 → [[acetyl CoA]] 같은 단순 단위 (ATP 소량)
3단계: [[citric acid cycle]] + [[oxidative phosphorylation]]. acetyl CoA를 CO₂로, 전자 8개 → proton gradient → ATP 대부분` },
      ],
    },
    {
      k: '15.4', title: '대사 경로에 되풀이되는 모티프', en: 'Recurring motifs', src: 'p.9–14',
      lead: '전자와 아실기를 나르는 활성 운반체(NAD⁺, FAD, NADPH, coenzyme A)는 대부분 비타민 B에서 와요. 대사 반응은 여섯 가지 유형으로 나뉘고, 대사는 효소의 양, 활성, 기질 접근성으로 조절돼요.',
      sims: ['motif'],
      pts: ['대사를 조절하는 3가지 방식은 “설명하라”로 낼 수 있다고 예고했어요.', '반응 유형 6번(lyase)이 가장 많이 틀려요. 예를 반응식까지 쓰세요.'],
      traps: ['비타민은 이름만 쓰지 말고 coenzyme까지 짝지어 써요. B5는 coenzyme A로, B6는 pyridoxal phosphate로 쓰여요.'],
      cards: [
        { kind: '개념', st: 1, q: 'NAD⁺ · FAD · NADPH가 전자를 나르는 방식과 용도', a: `NAD⁺: [[hydride ion]](H:⁻ = H⁺ 1 + e⁻ 2)을 받아 NADH. 나머지 H⁺ 1개는 용액으로
FAD: H 2개 + e⁻ 2개를 받아 [[FADH₂|FADH2]]
NADPH: [[환원적 생합성]](예: fatty acid 합성)의 전자 공여체
→ NAD⁺는 주로 ATP 생성용, NADPH는 생합성 전용` },
        { kind: '숫자', st: 1, q: 'acetyl CoA 가수분해 ΔG°′와 thioester가 고에너지인 이유', a: `**[[−31.4]] kJ/mol**
oxygen ester와 달리 [[thioester]]는 공명 안정화가 없어 불안정 → 높은 acetyl-group-transfer potential. CoA = [[acyl기]] 운반체` },
        { kind: '개념', st: 1, q: '활성 운반체가 촉매 없이는 느리게 반응한다는 점이 왜 중요한가', a: `[[효소]]가 있어야만 반응 → 효소가 자유에너지와 환원력의 흐름을 통제할 수 있다` },
        { kind: '이름', st: 1, q: '비타민 B → coenzyme 짝', a: `B1 thiamine → [[thiamine pyrophosphate]](TPP)
B2 riboflavin → [[FAD]], FMN
B3 niacin → [[NAD⁺|NAD+]], NADP⁺
B5 pantothenate → [[coenzyme A]]
B6 pyridoxine → [[pyridoxal phosphate]](PLP)
B7 biotin · B9 folate · B12 cobalamin
A · C · D · E · K는 coenzyme이 아니다` },
        { kind: '개념', st: 2, q: '대사 반응 6가지 유형과 예 (6번이 최다 오답)', a: `① [[oxidation-reduction]]: succinate + FAD → fumarate + FADH₂
② [[ligation]] (ATP 분해로 결합 형성): pyruvate + CO₂ + ATP + H₂O → oxaloacetate + ADP + Pi
③ [[isomerization]]: citrate → isocitrate (OH를 3차 → 2차 위치로)
④ [[group transfer]]: glucose + ATP → glucose 6-phosphate + ADP
⑤ [[hydrolytic]]: peptide + H₂O → 작은 peptide 2개
⑥ 이중결합에 작용기 첨가 · 제거 = [[lyase]]
   aldolase: fructose 1,6-bisphosphate → dihydroxyacetone phosphate + glyceraldehyde 3-phosphate (C–C 절단)
   enolase: 2-phosphoglycerate → phosphoenolpyruvate + H₂O (탈수로 C=C)` },
        { kind: '개념', st: 3, q: '대사를 조절하는 3가지 방식과 예', a: `① [[효소의 양]]: E. coli는 lactose가 있으면 [[β-galactosidase|beta-galactosidase]]가 약 [[50]]배
② [[catalytic activity]]: feedback inhibition. threonine → … → isoleucine, isoleucine이 첫 효소 [[threonine deaminase]]를 억제
③ [[substrate accessibility]]: compartmentalization. fatty acid 산화는 [[mitochondria]], 합성은 [[cytoplasm]]
공통: 필요한 만큼만 → 균형` },
      ],
    },
  ],
};

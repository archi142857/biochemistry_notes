/* Ch19 광합성 명반응 — 슬라이드 6 · 7 */
export default {
  n: 19,
  en: 'Light Reactions of Photosynthesis',
  ko: '광합성의 명반응',
  slides: '슬라이드 6 · 7 (Photosynthesis I · II)',
  icon: 'leaf',
  tagline: '빛으로 전자를 들뜨게 해 물에서 NADP⁺까지 흘려 보내고, 그 길에 생긴 proton gradient로 ATP를 만들어요.',
  scopeNote: '1026 수업에서 PS II, Mn center, 세균 vs 식물을 다시 짚으며 출제를 예고했어요.',
  sections: [
    {
      k: '19.0', title: '빛을 화학 에너지로', en: 'Converting light into chemical energy', src: '6 p.2',
      lead: '광합성은 light reaction과 dark reaction(Calvin cycle)으로 나뉘어요. light reaction은 빛으로 NADPH와 ATP를 만들고, dark reaction은 그 둘로 CO₂를 당으로 바꿔요. 이 장은 light reaction이에요.',
      sims: ['tracer'],
      figs: ['overview19'],
      cards: [
        { kind: '개념', st: 2, q: '광합성의 두 부분', a: `[[light reaction]]: 빛 에너지 → [[NADPH]] + [[ATP]] (thylakoid membrane)
dark reaction = [[Calvin cycle]]: NADPH · ATP로 CO₂ + H₂O → hexose ([[stroma]], 빛 직접 불필요)
Ch19 = light reaction` },
        { kind: '반응식', st: 1, q: '광합성 전체 반응식과 재료의 역할', a: `6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂ (CO₂ + H₂O → (CH₂O)n + O₂)
CO₂ = [[탄소]] 공급원, H₂O = [[전자]] 공급원
cellular respiration (C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + ATP)과 역관계` },
        { kind: '개념', st: 1, q: 'autotroph vs heterotroph · NADH vs NADPH', a: `[[autotroph]]: 광합성으로 스스로 양분 생산 / [[heterotroph]]: 남이 만든 것을 먹음 (수업에서는 “auxotroph”라고 말함)
NADH = 분해(이화) 쪽 전자 운반 → ATP / NADPH = 생합성(동화) 쪽 → 광합성은 [[NADPH]]를 만든다` },
      ],
    },
    {
      k: '19.1', title: 'Chloroplast: 막 셋, 공간 셋', en: 'Photosynthesis takes place in chloroplasts', src: '6 p.3',
      lead: 'chloroplast의 막은 outer, inner, thylakoid 셋이에요. 공간도 intermembrane space, stroma, thylakoid space 셋이에요. 빛을 다루는 장치는 모두 thylakoid membrane에 있어요.',
      sims: ['organelle'],
      figs: ['chloroplast'],
      pts: ['chloroplast 구조와 기능은 “중간에도 아주 중요한 문제”라고 했어요.'],
      traps: ['공간 셋의 이름: intermembrane space, stroma, thylakoid space(lumen).', 'proton은 mitochondria에서는 matrix에서 밖으로, chloroplast에서는 stroma에서 thylakoid space 안으로 펌핑돼요.'],
      table: {
        title: 'Mitochondria vs chloroplast',
        head: ['', 'mitochondria', 'chloroplast'],
        rows: [
          ['막', '[[2]]개 (outer, inner)', '[[3]]개 (outer, inner, thylakoid)'],
          ['proton gradient 위치', 'inner membrane: matrix ↔ intermembrane space', 'thylakoid membrane: [[stroma]] ↔ [[thylakoid space]]'],
          ['펌핑 방향', 'matrix에서 [[밖으로]]', 'stroma에서 lumen [[안으로]]'],
          ['에너지원', '연료 산화의 NADH · FADH₂', '[[빛]]'],
          ['대응', 'inner membrane · matrix', 'thylakoid membrane · stroma'],
        ],
      },
      cards: [
        { kind: '그림', st: 3, q: 'chloroplast 구조와 기능', fig: 'chloroplast', a: `막 3개: [[outer membrane|outer]](투과성 높음), [[inner membrane|inner]](불투과), [[thylakoid membrane]](불투과, 쌓이면 [[grana|granum]])
공간 3개: [[intermembrane space]], [[stroma]], [[thylakoid space]](lumen)
thylakoid membrane: light-harvesting proteins, reaction centers, electron-transport chain, ATP synthase → light reaction
stroma: 수용성 효소가 NADPH · ATP로 CO₂ → 당 (Calvin cycle)` },
        { kind: '개념', st: 3, q: 'mitochondria vs chloroplast 차이 3가지 (+공통점)', a: `① 막: [[2]]개(outer, inner) vs [[3]]개(+ thylakoid)
② proton gradient 위치: inner membrane 사이 matrix ↔ intermembrane space (matrix에서 밖으로 펌핑) vs thylakoid membrane 사이 [[stroma]] ↔ [[thylakoid space]] (lumen 안으로 펌핑)
③ 에너지원: 연료 산화로 생긴 NADH · FADH₂ vs [[빛]]
공통: thylakoid membrane ≈ inner membrane, stroma ≈ matrix, 둘 다 proton gradient로 ATP synthase 구동` },
      ],
    },
    {
      k: '19.2a', title: 'Chlorophyll과 charge separation', en: 'Light absorption induces electron transfer', src: '6 p.3–4',
      lead: '빛이 chlorophyll의 전자를 들뜨게 하면 보통은 열로 돌아가요. reaction center에서는 그 전자를 곧바로 옆 수용체로 넘겨 전하를 분리해요. 넘겨받은 전자가 환원력이에요.',
      sims: ['antenna:sep'],
      figs: ['chlsep'],
      cards: [
        { kind: '이름', st: 2, q: 'chlorophyll vs heme', a: `chlorophyll = substituted [[tetrapyrrole]]
① 중심 금속 [[Mg²⁺|Mg2+|Mg]] (heme은 Fe)
② 환원된 pyrrole 고리 1개
③ 추가 [[5]]탄소 고리
④ [[phytol]] 꼬리
가시광선에서 강하게 흡수` },
        { kind: '개념', st: 2, q: '빛 에너지를 가두는 원리 (charge separation)', a: `빛이 ground-state 전자를 [[excited state]]로 → 보통은 다시 떨어지며 [[열]]로 손실
[[reaction center]]에서는 들뜬 전자 자체를 바로 옆 acceptor로 빠르게 넘김 → donor⁺ / acceptor⁻ = [[charge separation]]
넘겨받은 전자 = [[reducing power]] (→ 결국 NADPH 등)` },
        { kind: '개념', st: 1, q: 'accessory pigments', a: `넓은 잎에서 받은 빛 에너지를 [[reaction center]]로 모아 전달 (funnel) → 효율↑` },
      ],
    },
    {
      k: '19.2b', title: '세균 reaction center와 cyclic flow', en: 'The bacterial reaction center', src: '6 p.4–6',
      lead: '세균의 reaction center 하나는 special pair P960에서 전자를 내보내 quinone을 QH₂로 만들어요. 전자는 cytochrome bc1과 cytochrome c2를 거쳐 다시 P960으로 돌아와요. 전자가 돌기만 하므로 ATP만 생겨요.',
      sims: ['bactrc'],
      figs: ['bact7', 'bactrc'],
      traps: ['P960⁺를 다시 채우는 것은 cytochrome c2예요.', 'cyclic flow에서 O₂가 안 나오는 이유: 물을 쪼개지 않으니까.'],
      cards: [
        { kind: '이름', st: 2, q: '세균 reaction center 구성', a: `polypeptide [[4]]개: [[L]], [[M]] (각 막관통 helix 5개, 핵심) · [[H]] (막관통 helix 1개) · [[C]] (c-type heme 4개의 cytochrome)
L · M에: bacteriochlorophyll b 4개, [[bacteriopheophytin]] b 2개 (Mg²⁺ 대신 H⁺ 2개), quinone 2개 (QA, QB), Fe²⁺ 1개
bacteriochlorophyll은 ~[[1000]] nm까지 흡수` },
        { kind: '그림', st: 2, q: '세균 reaction center의 전자 흐름', fig: 'bactrc', a: `빛 → special pair (BChl b 2개 = [[P960]]) 중 하나의 전자 들뜸 → 다른 P960으로 → [[bacteriopheophytin|BPh]]으로 (P960⁺ BPh⁻) → [[QA]] (P960으로 되돌아가기 전에) → [[QB]]
두 번째 photon → 두 번째 전자 → QB + cytoplasm H⁺ 2개 → QH₂
photon [[2]]개 → QH₂ [[1]]개` },
        { kind: '개념', st: 1, q: 'BPh⁻ → P960⁺ 역전달이 가능한가? (슬라이드 질문)', a: `가능은 하지만 [[QA]]로 가는 정방향 전달이 훨씬 [[빨라]] 실제로는 거의 일어나지 않음` },
        { kind: '그림', st: 2, q: '세균의 cyclic electron flow', fig: 'bactrc', a: `QH₂ → Q pool → [[cytochrome bc1]] (Complex III 역할)이 QH₂를 재산화하며 H⁺ 펌핑 → 전자는 [[cytochrome c2]] → RC의 cytochrome subunit → P960⁺로 복귀 ([[cyclic]])
결과: proton gradient → [[ATP]]만 (NADPH 없음)` },
      ],
    },
    {
      k: '19.3a', title: '식물은 photosystem 둘을 잇는다', en: 'Two photosystems, the Z scheme', src: '6 p.6–7, 10',
      lead: '식물은 PS II(P680)와 PS I(P700)을 이어서 물에서 꺼낸 전자를 NADP⁺까지 한 방향으로 보내요. 이 길이 Z scheme이에요. 그 사이 cytochrome bf가 proton을 퍼내 ATP도 만들어요.',
      sims: ['zscheme:two'],
      figs: ['twops'],
      pts: ['세균과 식물을 섞어 쓰는 학생이 많다고 했어요. 표로 나눠 쓰세요.'],
      table: {
        title: '세균 vs 식물 광합성',
        head: ['', '세균', '식물'],
        rows: [
          ['reaction center', '1개 ([[P960]])', '2개 (PS II [[P680]], PS I [[P700]])'],
          ['전자 흐름', '[[cyclic]]', '[[Z scheme]] (비순환)'],
          ['전자 공급원', '재순환', '[[물]]'],
          ['O₂', '안 나옴', '[[나옴]]'],
          ['산물', 'ATP만', 'ATP + [[NADPH]]'],
          ['부품 대응', 'L · M / bacteriopheophytin / quinone / cytochrome bc1', '[[D1 · D2|D1 D2]] / [[pheophytin]] / [[plastoquinone]] / [[cytochrome bf]]'],
        ],
      },
      cards: [
        { kind: '이름', st: 2, q: '식물의 두 photosystem', a: `photosystem II ([[P680]]) → photosystem I ([[P700]])
번호는 발견 순서 (PS I을 먼저 발견), 실제 전자 흐름은 PS II → PS I
물에서 온 전자가 [[NADP⁺|NADP+]]에서 끝남 (cyclic 아님) = [[Z scheme]]
둘 사이 [[cytochrome bf]] (Complex III와 상동)가 H⁺ 펌핑 → ATP · PS I이 NADPH 생성 (oxygenic photosynthesis)` },
        { kind: '개념', st: 3, q: '세균 vs 식물 광합성 비교', a: `reaction center: 1개 (P960) vs 2개 (PS II P680, PS I P700)
전자 흐름: [[cyclic]] vs [[Z scheme]] (비순환)
전자 공급원: 재순환 vs [[물]] · O₂: 안 나옴 vs 나옴
산물: ATP만 vs ATP + [[NADPH]]
부품 대응: L · M ↔ [[D1 · D2|D1 D2]] · bacteriopheophytin ↔ [[pheophytin]] · quinone ↔ [[plastoquinone]] · cytochrome bc1 ↔ [[cytochrome bf]]` },
      ],
    },
    {
      k: '19.3b', title: 'Photosystem II: 물에서 plastoquinone으로', en: 'Photosystem II', src: '6 p.7',
      lead: 'P680이 빛으로 들뜬 전자를 pheophytin → QA → QB로 넘겨요. 두 번 반복하면 QB가 plastoquinol(QH₂)이 돼요. 비어 버린 P680⁺는 아주 강한 산화제예요. 그래서 Mn center를 통해 물에서 전자를 뽑아 와요.',
      sims: ['zscheme:ps2'],
      figs: ['ps2'],
      traps: ['식물 special pair는 chlorophyll a예요.', '식물 경로는 H₂O로 시작해요. P680에서 시작하지 마세요.'],
      cards: [
        { kind: '반응식', st: 2, q: 'plastoquinone과 PS II 전체 반응', a: `[[plastoquinone]] (Q, ubiquinone과 비슷) ⇌ [[plastoquinol]] (QH₂, 환원형)
2 Q + 2 H₂O + light → [[O₂|O2]] + [[2 QH₂|2 QH2]]` },
        { kind: '이름', st: 2, q: 'PS II 구성', a: `[[D1]] · [[D2]] subunit (세균 L · M과 매우 비슷)
special pair [[P680]] ([[chlorophyll a]])
추가 chlorophyll [[30]]개 이상 (슬라이드)으로 효율↑
thylakoid membrane을 관통 (stroma ↔ lumen)` },
        { kind: '그림', st: 2, q: 'PS II 전자 경로', fig: 'zscheme', a: `H₂O → [[Mn center]] → P680 → (680 nm 빛) 들뜸 → [[pheophytin]] → plastoquinone ([[QA]]) → mobile plastoquinone ([[QB]])
두 번 반복 → QB가 e⁻ 2 + H⁺ 2 → QH₂ (photon 2개 저장) → Q pool
대응: P960 ↔ P680, BPh ↔ pheophytin` },
        { kind: '개념', st: 2, q: 'P680⁺와 Mn center의 역할 분담', a: `[[P680⁺|P680+]] = 매우 강한 [[산화제]] → Mn center를 통해 물에서 전자를 뽑음
[[Mn center]] = 물에서 전자를 빼서 P680에 전달 (들뜨게 하진 않음)
[[P680]] = 빛으로 그 전자를 들뜨게 함` },
      ],
    },
    {
      k: '19.3c', title: 'Mn center: 물을 쪼개는 시계', en: 'The manganese center', src: '6 p.8',
      lead: 'Mn center는 Mn 4개와 Ca²⁺ 1개로 되어 있어요. 전자를 하나씩 네 번 내주며 S0 → S4로 산화된 뒤, 물 두 분자의 산소를 이어 O₂를 내보내요.',
      sims: ['mn'],
      figs: ['mn'],
      pts: ['Mn center는 “이걸 그려야” 한다고 했어요. 그림이 답의 중심이에요.'],
      traps: ['e⁻와 H⁺가 함께 나가는 단계는 S0 → S1, S2 → S3예요.', '마지막에 Ca²⁺에 붙은 물의 O가 공격해 O–O 결합이 생겨요.'],
      cards: [
        { kind: '이름', st: 3, q: 'Mn center 구성과 전체 반응', a: `Mn [[4]]개 + [[Ca²⁺|Ca2+|Ca]] 1개 (O로 연결된 육면체 + 바깥 Mn 하나)
Mn은 [[2+ ~ 5+|2+~5+]]로 산화수 폭이 큼 (Fe · Cu는 전자 1개만)
바깥 Mn과 Ca²⁺에 물이 하나씩 결합
2 H₂O → [[O₂|O2]] + [[4 H⁺|4 H+]] + [[4 e⁻|4 e-]] · H⁺는 [[thylakoid lumen|thylakoid space|lumen]]으로 → proton gradient` },
        { kind: '그림', st: 3, q: 'Mn center S-state cycle', fig: 'mn', a: `S0 →(e⁻, H⁺) S1 →(e⁻) S2 →(e⁻, H⁺) S3 →(e⁻) [[S4]] →(H⁺, O–O 결합) →(H⁺, O₂ 방출, 물 2분자 결합) → S0
바깥 Mn: Mn²⁺–OH₂ → Mn³⁺–OH → (S2: cube의 Mn³⁺ → Mn⁴⁺) → Mn⁴⁺=O → Mn⁵⁺=O → [[Ca²⁺|Ca2+|Ca]]에 붙은 물의 O가 공격해 O–O 결합, Mn³⁺ → O₂ 방출
합계 e⁻ [[4]], H⁺ [[4]], O₂ [[1]]` },
      ],
    },
    {
      k: '19.4a', title: 'Cytochrome bf: PS II와 PS I을 잇는 다리', en: 'Cytochrome bf links PS II to PS I', src: '6 p.8',
      lead: 'cytochrome bf는 PS II가 만든 QH₂의 전자를 lumen 쪽 plastocyanin에 넘기며 H⁺ 2개를 내놓아요. Complex III와 닮아서 H⁺ 2개를 더 퍼 넣어요. 그래서 QH₂ 하나가 지나가면 lumen에 H⁺ 4개가 쌓여요.',
      sims: ['zscheme:bf'],
      figs: ['bf'],
      pts: ['1014: “문제 내기 참 좋은 문제긴 한데 기말고사로 넘긴다.”', '식물은 pumping IN이에요. 지금까지 배운 pump(Complex I, III, IV)는 모두 pumping out이었어요.'],
      traps: ['plastocyanin은 구리 단백질이고 전자를 1개만 받아요. 그래서 QH₂ 하나에 plastocyanin 2개가 필요해요.', '엽록체에서 pump는 cytochrome bf 하나뿐이에요.'],
      cards: [
        { kind: '반응식', st: 3, q: 'cytochrome bf의 반응과 lumen에 쌓이는 H⁺', a: `QH₂ + 2 Pc([[Cu²⁺|Cu2+]]) → Q + 2 Pc([[Cu⁺|Cu+]]) + 2 H⁺([[thylakoid lumen|lumen|thylakoid space]])
[[Complex III]]와 상동 → H⁺ [[2]]개를 더 stroma → lumen으로 펌핑
QH₂ 1개당 lumen H⁺ [[4]]개 (내놓는 2 + 펌핑 2)` },
        { kind: '이름', st: 2, q: 'plastocyanin', a: `[[구리|Cu|copper]] 단백질: Cu²⁺ [[cupric]] ⇌ Cu⁺ [[cuprous]]
전자를 [[1]]개씩만 → QH₂ 1개당 plastocyanin [[2]]개
lumen 쪽에서 cytochrome bf의 전자를 [[PS I|P700|photosystem I]]으로 나름 (에너지를 다 쓴 ground state 전자)` },
        { kind: '개념', st: 3, q: 'mitochondria와 chloroplast에서 H⁺가 쌓이는 쪽', a: `mitochondria: matrix → [[intermembrane space]]로 pumping out → 밖에 쌓였다가 안으로
chloroplast: stroma → [[thylakoid lumen|lumen|thylakoid space]]으로 pumping in → 안에 쌓였다가 stroma로
그래서 엽록체 ATP synthase는 [[뒤집혀|반대로|reversed]] 박혀 있음` },
      ],
    },
    {
      k: '19.4b', title: 'PS I과 ferredoxin-NADP⁺ reductase', en: 'Photosystem I makes NADPH', src: '6 p.9',
      lead: 'PS I은 plastocyanin이 가져온 전자를 700 nm 빛으로 다시 들뜨게 해 ferredoxin을 환원해요. 전위만 보면 +79.1 kJ/mol로 거꾸로 가는 반응이지만 photon 하나가 171 kJ/mol을 줘요. 마지막으로 ferredoxin-NADP⁺ reductase가 NADPH를 만들어요.',
      sims: ['zscheme:ps1'],
      figs: ['ps1fnr'],
      pts: ['1026: “PS1에서는 proton gradient는 안 만들어진다 ... PS2하고 PS1은 역할이 나눠져 있다. 차이점을 잘 알고 있어야 돼요.”', 'PS I 쪽에서 proton gradient로 ATP를 만드는 것처럼 그린 교과서 그림은 틀렸다고 짚었어요.'],
      traps: ['PS I은 NADPH만 만들어요. proton gradient(ATP)는 PS II 쪽 cytochrome bf가 만들어요.', '700 nm photon은 171 kJ/mol이에요. 녹음 글자의 “71”은 받아쓰기 오류예요.', '광합성은 NAD⁺가 아니라 NADP⁺를 환원해요.'],
      cards: [
        { kind: '숫자', st: 3, q: 'PS I의 반응과 에너지', a: `Pc(Cu⁺) + Fd(ox) + light → Pc(Cu²⁺) + Fd(red)
E°′: plastocyanin [[+0.37|0.37]] V, ferredoxin [[−0.45|-0.45]] V → ΔG°′ [[+79.1|79.1]] kJ/mol (unfavorable)
700 nm photon = [[171]] kJ/mol → 반응을 favorable하게 구동` },
        { kind: '그림', st: 2, q: 'PS I 안의 전자 경로', fig: 'zscheme', a: `plastocyanin → [[P700]] → (photon) → [[A0]] (chlorophyll) → [[A1]] (quinone) → [[4Fe-4S|Fe-S|4Fe-4S cluster]] cluster 3개 → [[ferredoxin]]
ferredoxin(Fd): 철 단백질, 전자 [[1]]개` },
        { kind: '반응식', st: 2, q: 'ferredoxin-NADP⁺ reductase', a: `[[FAD]]를 가진 flavoprotein
환원된 Fd 1개 → FADH, 하나 더 → [[FADH₂|FADH2]]
FADH₂ → NADP⁺ + H⁺ → [[NADPH]] (stroma 쪽)
Fd [[2]]개당 NADPH 1개` },
        { kind: '개념', st: 3, q: 'PS II와 PS I의 역할 분담', a: `PS II 쪽 (cytochrome bf까지): [[proton gradient]] → ATP
PS I: [[NADPH]]만 (gradient에 관여 안 함)
전자는 [[NADP⁺|NADP+]]를 환원하고 끝 → non-cyclic` },
      ],
    },
    {
      k: '19.4c', title: 'Z scheme 전체', en: 'The Z scheme of photosynthesis', src: '6 p.10 · 7 p.2',
      lead: '물에서 NADP⁺까지의 전체 길이에요. 세로축을 환원 전위로 놓고 그리면 빛을 두 번 받아 전자를 올렸다 내리는 모양이 옆으로 누운 Z가 돼요.',
      sims: ['zscheme'],
      figs: ['zscheme'],
      pts: ['빛 두 곳(680 nm, 700 nm)과 운반체를 빠짐없이 쓴 그림이 답의 뼈대예요.', '“PS II 쪽은 ATP, PS I 쪽은 NADPH”를 그림 옆에 같이 적어 두세요.'],
      traps: ['전자는 NADP⁺에서 끝나요. cyclic이 아니에요.', '식물 경로는 H₂O로 시작해요. P680에서 시작하지 마세요.'],
      cards: [
        { kind: '그림', st: 3, q: 'Z scheme 순서 (물에서 NADPH까지)', fig: 'zscheme', a: `H₂O → [[Mn center]] → [[P680]] → (photon) → [[pheophytin]] → QA → QB → [[QH₂|QH2|plastoquinol]] → [[cytochrome bf]] → [[plastocyanin]] → [[P700]] → (photon) → A0 → A1 → Fe-S → [[ferredoxin]] → [[ferredoxin-NADP⁺ reductase|ferredoxin-NADP+ reductase|FNR]] → NADPH` },
        { kind: '개념', st: 2, q: 'light reaction의 산물이 쓰이는 곳', a: `ATP와 NADPH는 모두 [[stroma]]에서 생김
→ [[Calvin cycle]] (dark reaction, 빛이 직접 필요 없음)에서 CO₂ → 탄수화물` },
      ],
    },
    {
      k: '19.5a', title: 'Jagendorf 실험', en: 'Jagendorf’s demonstration', src: '7 p.2',
      lead: 'André Jagendorf는 빛도 전자전달도 없이 pH 차이만 만들어 줬어요. 그러자 엽록체가 어둠 속에서 ATP를 만들었어요. proton gradient가 ATP 합성의 원동력이라는 직접 증거예요.',
      sims: ['jagendorf'],
      figs: ['jagendorf'],
      pts: ['1028: “이런 것도 시험 날 수 있다 ... 프로톤 그래디언트가 ATP를 만들 수 있다는 걸 실험적으로 디자인해서 입증해 봐.”', '결론은 “thylakoid membrane은 proton gradient를 유지할 수 있고, 그 gradient로 ATP를 합성한다”까지 쓰면 돼요.'],
      traps: ['Racker–Stoeckenius 실험은 pump(bacteriorhodopsin)로 gradient를 만들었어요. Jagendorf는 pump 없이 pH를 강제로 바꿨어요.', '안을 먼저 pH 4로 맞춘 뒤 바깥을 pH 8로 바꿔요. 순서가 바뀌면 H⁺가 흐를 방향이 생기지 않아요.'],
      cards: [
        { kind: '그림', st: 3, q: 'Jagendorf 실험 4단계', fig: 'jagendorf', a: `① thylakoid membrane(안 pH [[7]])을 pH [[4]] buffer에 담금
② 몇 시간 뒤 평형 → 안도 pH [[4]]
③ 재빨리 pH [[8]] buffer로 옮김
④ [[어둠|dark|빛 없이]] 속에서도 ATP synthase가 ADP + Pi → ATP (pH gradient가 사라지면서)
결론: pH(proton) gradient → [[ATP]]` },
      ],
    },
    {
      k: '19.5b', title: '엽록체 ATP synthase와 oxidative phosphorylation 비교', en: 'CF1-CF0 and the reversed gradient', src: '7 p.3',
      lead: '엽록체 ATP synthase(CF1-CF0)는 mitochondria나 세균의 F0F1과 거의 같지만, 막에 뒤집혀 박혀 있어요. H⁺는 lumen에서 stroma로 흘러요. 그래서 ATP가 NADPH와 함께 stroma에서 생겨 Calvin cycle에 바로 쓰여요.',
      sims: ['organelle:flow'],
      figs: ['compare'],
      pts: ['1026: “참고로 얘 내가 시험 문제 많이 냈던 거야. 두 개 비교해 봐.”', '1028: “proton gradient가 형성되는 과정이나 이용되는 과정을 비교하라 그러면 그려놓고 설명하는 게 제일 좋아요.”'],
      traps: ['PS II는 pump가 아니에요. 물이 쪼개지며 H⁺가 lumen에 나올 뿐이에요. 교재 그림처럼 PS II가 H⁺를 들이는 화살표로 쓰면 감점이에요. “수업 안 들어오시면 틀릴 거예요”(1026).', 'Q → QH₂에 쓰는 H⁺는 stroma 것이라 PS II가 pump처럼 보이지만 pump는 아니에요.'],
      table: {
        title: 'Oxidative phosphorylation vs 광합성 (광인산화)',
        head: ['', 'oxidative phosphorylation', '광합성'],
        rows: [
          ['장소', 'mitochondria inner membrane', '[[thylakoid membrane]]'],
          ['에너지원', 'NADH · FADH₂ 산화', '[[빛]]'],
          ['pump', 'Complex I · III · IV', '[[cytochrome bf]]만 (PS II · PS I은 pump 아님)'],
          ['H⁺가 쌓이는 곳', 'intermembrane space (pumping out)', '[[thylakoid lumen|lumen|thylakoid space]] (pumping in)'],
          ['ATP가 생기는 곳', 'matrix (translocase · 셔틀 필요)', '[[stroma]] (NADPH와 함께, 셔틀 불필요)'],
          ['ATP 1개당 H⁺', '약 3', '[[4]]'],
          ['ATP synthase', 'F0F1', '[[CF1-CF0|CF0-CF1|CF1 CF0]] (뒤집힘)'],
        ],
      },
      cards: [
        { kind: '이름', st: 2, q: 'CF1-CF0의 구성과 방향', a: `CF0 (thylakoid membrane에 박힘): subunit I · II ≈ [[b]], III ≈ [[c]], IV ≈ [[a]]
CF1: α₃β₃ (β = catalytic) · γ · δ · ε, binding change는 같음
방향이 [[반대|뒤집힘|reversed]]: H⁺는 lumen → stroma, ATP는 [[stroma]]에서` },
        { kind: '개념', st: 3, q: 'proton gradient가 만들어지는 과정 비교', fig: 'compare', a: `mitochondria: Complex I · III · IV가 H⁺를 matrix → [[intermembrane space]]로
chloroplast: [[PS II]]는 pump 아님 (물 → O₂에서 H⁺가 lumen에 나오고, Q → QH₂는 stroma H⁺를 씀)
[[cytochrome bf]]만 pump (QH₂ 1개당 lumen H⁺ 4) · PS I은 gradient와 [[무관|관계없음]]` },
        { kind: '개념', st: 3, q: 'proton gradient가 쓰이는 과정 비교', fig: 'compare', a: `mitochondria: H⁺가 matrix로 돌아오며 ATP는 [[matrix]]에서 → 쓰는 곳까지 translocase · 셔틀
chloroplast: H⁺가 lumen → stroma로, ATP · NADPH 모두 [[stroma]]에서 → [[Calvin cycle]]에 바로 (셔틀 불필요)
ATP 1개당 H⁺: 약 3 vs [[4]] · 구조는 거의 같고 뒤집혀 있을 뿐` },
      ],
    },
    {
      k: '19.5c', title: 'Photon 8개의 계산과 cyclic electron flow', en: 'Eight photons yield O₂, 2 NADPH and 3 ATP', src: '7 p.4–5',
      lead: '물 2분자를 기준으로 세어요. photon 8개(PS II 4, PS I 4)가 O₂ 1과 NADPH 2를 만들어요. lumen에 쌓인 H⁺ 12개는 ATP 3개를 만들어요. NADPH를 만들 수 없을 때는 PS I의 전자가 cytochrome bf로 돌아가 ATP만 만들어요(cyclic).',
      sims: ['zscheme:count'],
      figs: ['thylakoid', 'cyclicps1'],
      pts: ['1028: “몇 개냐보다는 이런 결과가 왜 만들어졌냐 설명해 봐라 이렇게 물어볼 수 있어요.”', 'photon 1개 = 전자 1개. 물 1분자(전자 2개)에 photon 4개(PS II 2 + PS I 2)가 들어요.'],
      traps: ['lumen 12 = 물 4 + cytochrome bf 8, stroma에서 쓴 10 = lumen으로 간 8 + NADPH 2.', '광합성은 H⁺ 4개당 ATP 1개예요. oxidative phosphorylation은 약 3개당 1개예요.', 'cyclic은 세균에서는 기본이고, 식물에서는 NADP⁺가 없을 때 같은 특수한 경우예요.'],
      table: {
        title: 'Photon 8개 계산 (물 2분자 기준)',
        head: ['', 'photon', 'H⁺', '산물'],
        rows: [
          ['PS II', '[[4]]', 'lumen에 [[4]] (물) · stroma에서 4 (2 Q → 2 QH₂)', 'O₂ [[1]] · QH₂ 2'],
          ['cytochrome bf', '—', 'lumen에 [[8]] (QH₂에서 4 + 펌핑 4)', 'Pc(Cu⁺) 4'],
          ['PS I · ferredoxin-NADP⁺ reductase', '[[4]]', 'stroma에서 [[2]]', 'NADPH [[2]]'],
          ['합', '8', 'lumen [[12]] · stroma [[10]]', 'ATP [[3]] (H⁺ 4개당 1)'],
        ],
      },
      cards: [
        { kind: '숫자', st: 3, q: 'photon 8개 → O₂ 1 · NADPH 2 · ATP 3', fig: 'thylakoid', a: `전체식: 2 H₂O + 2 NADP⁺ + [[10]] H⁺(stroma) → O₂ + 2 NADPH + [[12]] H⁺(lumen)
lumen 12 = 물 [[4]] + cytochrome bf [[8]]
H⁺ [[4]]개당 ATP 1 → ATP [[3]] → 약 [[2.7]] photon/ATP` },
        { kind: '개념', st: 3, q: 'PS I cyclic electron flow', fig: 'cyclicps1', a: `ferredoxin-NADP⁺ reductase가 전자를 못 받거나 [[NADP⁺|NADP+]]가 없을 때
환원된 [[ferredoxin]]의 전자 → [[cytochrome bf]]로 (alternative route) → H⁺ 펌핑 → gradient
결과: NADPH 대신 [[ATP]]만 · PS II를 안 쓰니 O₂도 안 나옴` },
        { kind: '숫자', st: 3, q: 'cyclic이 photon당 ATP를 더 많이 만드는 이유', a: `cyclic: photon [[4]] → H⁺ [[8]] → ATP [[2]] → [[2]] photon/ATP
non-cyclic: 약 2.7 photon/ATP
이유: non-cyclic은 빛 에너지를 [[NADPH]]에도 나눠 써서 photon이 더 듦 · cyclic은 전부 ATP로 (세균은 cyclic으로 ATP에 최적화)` },
      ],
    },
    {
      k: '19.6', title: 'Accessory pigment, 배치, herbicide', en: 'Accessory pigments funnel energy', src: '7 p.6–7',
      lead: 'reaction center 주변의 accessory pigment가 빛을 모아 resonance energy transfer로 넘겨 줘요. 네 복합체는 thylakoid membrane에 “highly organized” 되어 있어요. 제초제는 QB 자리를 막아 light reaction을 멈춰요.',
      sims: ['antenna', 'arrange'],
      figs: ['resonance', 'arrange'],
      pts: ['배치는 슬라이드 표현 그대로 “highly organized”가 정답 표현이라고 했어요.', '위성 안테나 비유: 넓게 받은 빛을 한 점(reaction center)으로 모아요.'],
      traps: ['resonance energy transfer에서는 전자가 옮겨 가지 않고 에너지만 옆 pigment로 가요.', 'diuron과 atrazine이 붙는 곳은 QB예요.'],
      cards: [
        { kind: '개념', st: 2, q: 'resonance energy transfer', a: `(A) 빛이 accessory pigment의 전자를 들뜨게 함
(B) 그 전자가 제자리로 [[떨어지며|돌아오며]] 에너지를 내놓음
(C) 옆 pigment의 전자가 그 에너지를 받아 들뜸 → 반복해 [[reaction center]]로
전자가 아니라 [[에너지]]만 이동 · accessory chlorophyll이 많을수록 더 많은 빛을 모음` },
        { kind: '이름', st: 1, q: 'light-harvesting complex의 pigment', a: `[[chlorophyll b]]: chlorophyll a와 흡수 파장이 조금 달라 넓은 스펙트럼을 받음
[[carotenoid]] (β-carotene, lycopene): chlorophyll이 분해될 때(낙엽)도 흡수를 유지하고 light-harvesting system을 [[보호]]
단풍: 추우면 chlorophyll이 먼저 분해되고 carotenoid가 남음` },
        { kind: '개념', st: 2, q: 'thylakoid membrane 위의 배치', a: `PS II · PS I · cytochrome bf · ATP synthase가 [[highly organized]]
겹친(appressed) 부분: [[PS II]]
stroma에 닿는 부분: [[PS I]] + ATP synthase (CF1이 stroma 쪽으로 나와야 함)
cytochrome bf는 슬라이드 그림(Figure 19.31)에서 양쪽에 다 있음` },
        { kind: '이름', st: 2, q: 'herbicide가 light reaction을 막는 곳', a: `[[diuron]] · [[atrazine]]이 [[QB]]에 결합 → QH₂를 못 만듦 → ATP · NADPH 생성이 막힘
상업용 제초제는 PS II나 PS I을 방해해 잡초를 죽임` },
      ],
    },
  ],
};

/* Ch19 광합성 명반응 — 슬라이드 6. 중간고사 범위는 PS II · Mn center까지, cytochrome bf · PS I은 개요 */
export default {
  n: 19,
  en: 'Light Reactions of Photosynthesis',
  ko: '광합성의 명반응',
  slides: '슬라이드 6 (Photosynthesis)',
  icon: 'leaf',
  tagline: '빛으로 전자를 들뜨게 해 물에서 NADP⁺까지 흘려 보내고, 그 길에 생긴 proton gradient로 ATP를 만듭니다.',
  scopeNote: '중간고사 범위는 PS II와 Mn center까지입니다. cytochrome bf와 PS I은 개요만 두고 기말에서 자세히 다룹니다.',
  sections: [
    {
      k: '19.0', title: '빛을 화학 에너지로', en: 'Converting light into chemical energy', src: 'p.2',
      lead: '광합성은 빛으로 NADPH와 ATP를 만드는 light reaction과, 그 둘로 CO₂를 당으로 바꾸는 dark reaction(Calvin cycle)으로 나뉩니다. 이 장은 light reaction입니다.',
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
      k: '19.1', title: 'Chloroplast: 막 셋, 공간 셋', en: 'Photosynthesis takes place in chloroplasts', src: 'p.3',
      lead: 'chloroplast에는 막이 셋(outer · inner · thylakoid), 공간이 셋(intermembrane space · stroma · thylakoid space) 있습니다. 빛을 다루는 장치는 모두 thylakoid membrane에 있습니다.',
      figs: ['chloroplast'],
      pts: ['chloroplast 구조와 기능은 “중간에도 아주 중요한 문제”라고 했습니다.'],
      traps: ['공간 셋의 이름: intermembrane space, stroma, thylakoid space(lumen).', 'proton은 mitochondria에서는 matrix에서 밖으로, chloroplast에서는 stroma에서 thylakoid space 안으로 펌핑됩니다.'],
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
      k: '19.2a', title: 'Chlorophyll과 charge separation', en: 'Light absorption induces electron transfer', src: 'p.3–4',
      lead: '빛이 chlorophyll의 전자를 들뜨게 하면 보통은 열로 돌아가지만, reaction center에서는 그 전자를 곧바로 옆 수용체로 넘겨 전하를 분리합니다. 넘겨받은 전자가 환원력입니다.',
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
      k: '19.2b', title: '세균 reaction center와 cyclic flow', en: 'The bacterial reaction center', src: 'p.4–6',
      lead: '세균의 reaction center 하나는 special pair P960에서 전자를 내보내 quinone을 QH₂로 만들고, 전자는 cytochrome bc1과 cytochrome c2를 거쳐 다시 P960으로 돌아옵니다. 전자가 돌기만 하므로 ATP만 생깁니다.',
      figs: ['bactrc'],
      traps: ['P960⁺를 다시 채우는 것은 cytochrome c2입니다.', 'cyclic flow에서 O₂가 안 나오는 이유: 물을 쪼개지 않으니까.'],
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
      k: '19.3a', title: '식물은 photosystem 둘을 잇는다', en: 'Two photosystems, the Z scheme', src: 'p.6–7, 10',
      lead: '식물은 PS II(P680)와 PS I(P700)을 이어서, 물에서 꺼낸 전자를 NADP⁺까지 한 방향으로 보냅니다(Z scheme). 그 사이 cytochrome bf가 proton을 퍼내 ATP도 만듭니다.',
      figs: ['zscheme'],
      pts: ['세균과 식물을 섞어 쓰는 학생이 많다고 했습니다. 표로 나눠 쓰세요.'],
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
      k: '19.3b', title: 'Photosystem II: 물에서 plastoquinone으로', en: 'Photosystem II', src: 'p.7',
      lead: 'P680이 빛으로 들뜬 전자를 pheophytin → QA → QB로 넘기고, 두 번 반복하면 QB가 plastoquinol(QH₂)이 됩니다. 비어 버린 P680⁺는 아주 강한 산화제라 Mn center를 통해 물에서 전자를 뽑아 옵니다.',
      traps: ['식물 special pair는 chlorophyll a입니다.', '식물 경로는 H₂O로 시작합니다. P680에서 시작하지 마세요.'],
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
      k: '19.3c', title: 'Mn center: 물을 쪼개는 시계', en: 'The manganese center', src: 'p.8',
      lead: 'Mn 4개와 Ca²⁺ 1개로 된 Mn center는 전자를 하나씩 네 번 내주며 S0 → S4로 산화된 뒤, 물 두 분자의 산소를 이어 O₂를 내보냅니다.',
      figs: ['mn'],
      pts: ['Mn center는 “이걸 그려야” 한다고 했습니다. 그림이 답의 중심입니다.'],
      traps: ['e⁻와 H⁺가 함께 나가는 단계는 S0 → S1, S2 → S3입니다.', '마지막에 Ca²⁺에 붙은 물의 O가 공격해 O–O 결합이 생깁니다.'],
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
      k: '19.3d', title: '다음 범위 예고: cytochrome bf와 PS I', en: 'Preview for the final', src: 'p.8–9', later: true,
      lead: '중간고사에서는 개요만 다룬 부분입니다. cytochrome bf가 plastocyanin으로 전자를 넘기며 lumen에 H⁺ 4개를 쌓고, PS I이 빛으로 ferredoxin을 환원해 NADPH를 만듭니다.',
      cards: [
        { kind: '반응식', st: 1, q: 'cytochrome bf (개요)', a: `QH₂ + 2 Pc(Cu²⁺) → Q + 2 Pc(Cu⁺) + 2 H⁺(thylakoid lumen), 추가로 H⁺ 2개 펌핑 → lumen에 H⁺ [[4]]개
[[plastocyanin]](Pc) = Cu 단백질, PS I로 전자 전달` },
        { kind: '숫자', st: 1, q: 'PS I (개요)', a: `Pc(Cu⁺) + Fd(ox) + light → Pc(Cu²⁺) + Fd(red)
E°′: plastocyanin [[+0.37]] V, ferredoxin [[−0.45]] V → ΔG°′ [[+79.1]] kJ/mol → 700 nm photon ([[171]] kJ/mol)이 구동
[[ferredoxin-NADP⁺ reductase|ferredoxin-NADP+ reductase]] (FAD) → NADPH` },
      ],
    },
  ],
};

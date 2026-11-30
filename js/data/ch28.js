/* Ch28 DNA 복제 · 수선 · 재조합 — 슬라이드 10, 녹음 1123 끝 · 1125(1)(2). 11/25 수업(p.1–8)까지 */
export default {
  n: 28,
  en: 'DNA Replication, Repair, and Recombination',
  ko: 'DNA 복제, 수선, 재조합',
  slides: '슬라이드 10 (DNA Replication, Repair, and Recombination)',
  icon: 'dna',
  tagline: '두 가닥이 서로의 틀이자 검사지가 되어 DNA를 거의 틀림없이 복사해요. 합성은 언제나 5′ → 3′이라, 한 가닥은 이어서, 다른 가닥은 조각으로 만들어요.',
  scopeNote: '11/25 수업까지(슬라이드 p.1–8, replication fork 그림 3단계) 배운 내용만 문제로 만들었어요. repair(p.9), recombination(p.10)과 29장 RNA 합성은 수업을 들은 뒤 더해요.',
  sections: [
    {
      k: '28.0', title: '왜 double helix인가: 정확도 3단계', en: 'Preface: faithful replication', src: 'p.2',
      lead: 'DNA 복제는 사람 genome 3 × 10⁹ bp를 거의 틀림없이 옮겨야 해요. 한 가닥은 정보, 다른 가닥은 맞는지 확인하는 기준이자 새 가닥의 틀이 되어, 오류를 세 단계에 걸쳐 줄여요.',
      sims: ['fidelity'],
      figs: ['accuracy28'],
      pts: ['교수: 꼬여 있는 것은 보호 역할도 해요.', 'RNA virus(influenza, COVID-19)는 single strand라 repair를 못 해서 돌연변이가 빠르고, 그래서 백신을 매년 맞는다고 했어요.'],
      cards: [
        { kind: '숫자', st: 2, q: '복제 정확도 3단계', a: `① [[template]]를 따라 합성: 10³–10⁴ 염기에 1개 오류
② [[proofreading]] (합성 중): 10⁶–10⁷에 1개
③ postreplication [[mismatch repair]] (합성 후): 10⁹–10¹⁰에 1개
사람 genome 3 × 10⁹ bp → 오류가 1 / (3 × 10⁹)보다 적어야 함` },
        { kind: '개념', st: 2, q: 'DNA가 double helix인 이유', a: `한 가닥 = [[정보]], 다른 가닥 = 맞는지 확인하는 [[reference|기준]] + 새 가닥 합성의 [[template|틀|주형]]
→ 오류율 최소 · 꼬임은 [[보호]]
대비: RNA virus는 [[single strand|단일 가닥|ssRNA]] → repair 불가 → 돌연변이가 빠름` },
      ],
    },
    {
      k: '28.1a', title: '5′ → 3′ 방향과 5′ · 3′ end', en: 'DNA synthesis proceeds 5′ → 3′', src: 'p.3',
      lead: '두 가닥은 서로 반대 방향(antiparallel)으로 달리고, DNA 합성은 언제나 5′ → 3′ 방향이에요. 5′와 3′라는 이름은 deoxyribose의 탄소 번호에서 왔어요.',
      sims: ['poly'],
      figs: ['deoxyribose'],
      pts: ['1125: “시험 문제에서 DNA가 5 프라임 to 3 프라임으로 간다. 왜 그쪽 방향밖에 못 가? 그러면 델타 G값에 대해서 설명을 해야 돼요.”', '1125: “두 번째, DNA를 왜 5 프라임 엔드, 3 프라임 엔드 이렇게 이름을” — 이름의 이유도 묻겠다고 했어요.'],
      traps: ['방향만 쓰고 ΔG를 안 쓰면 부족해요.'],
      cards: [
        { kind: '개념', st: 3, q: '5′ end와 3′ end', fig: 'deoxyribose', a: `deoxyribose: O를 기준으로 시계 방향으로 탄소 [[1′|1'|1]] · 2′ · 3′ · 4′, 고리 밖 탄소가 [[5′|5'|5]]
첫 nucleotide의 5′ 탄소에 [[phosphate]] → 5′ end · 마지막 nucleotide의 3′ 탄소에 [[OH|hydroxyl]] → 3′ end
3′-OH와 다음 nucleotide의 5′-phosphate 사이가 [[phosphodiester bond]]` },
        { kind: '개념', st: 3, q: '왜 5′ → 3′ 방향으로만 합성하나', a: `자라는 사슬의 [[3′-OH|3'-OH|3′ OH]]가 들어오는 dNTP의 α-phosphate를 공격 → [[pyrophosphate|PPi]]가 떨어지며 phosphodiester bond
5′ → 3′은 ΔG가 [[음수|< 0|negative]] (favorable), 3′ → 5′은 [[unfavorable]]
+α: 반대 방향이면 사슬 끝의 triphosphate를 써야 해서, 틀린 염기를 잘라내면 다시 이을 에너지가 없음` },
        { kind: '숫자', st: 1, q: '염기쌍의 수소결합', a: `A–T 수소결합 [[2]]개 · G–C [[3]]개 → 상보적(complementary)` },
      ],
    },
    {
      k: '28.1b', title: 'Template, primer, primase', en: 'DNA polymerases require a template and a primer', src: 'p.3',
      lead: 'DNA polymerase는 template와, 3′-OH가 있는 primer가 있어야만 dNTP를 이어 붙일 수 있어요. RNA 합성은 primer 없이 시작할 수 있어서, primase가 짧은 RNA primer를 먼저 깔아 줘요.',
      sims: ['poly:primer'],
      figs: ['primer28'],
      traps: ['RNA primer는 나중에 Pol I이 지우고 DNA로 바꿔요. 녹음의 “half-life가 짧아 분해된다”보다 슬라이드 문장(Pol I이 RNA primer를 제거)으로 쓰세요.'],
      cards: [
        { kind: '개념', st: 2, q: 'DNA polymerase에 필요한 것', a: `[[template]] + 3′-OH가 있는 [[primer]] (template와 염기쌍을 이룬 상태)
dNTP(deoxyribonucleoside triphosphate)를 사슬의 [[3′|3'|3]] end에 하나씩
primer 없이는 시작할 수 [[없음|없다]] (RNA polymerase는 가능)` },
        { kind: '이름', st: 2, q: 'primase', a: `[[RNA primer]]를 만드는 효소 (RNA polymerase 기능)
RNA 합성은 primer가 [[필요 없어서|불필요해서]] DNA 합성을 시작할 수 있게 해 줌` },
        { kind: '개념', st: 1, q: '두 가닥을 떼어 template로 쓰려면', a: `① 두 가닥 사이 [[수소결합|hydrogen bond]] 끊기 ② double helix [[풀기|unwinding]] ③ [[supercoiling]] 해소
복제되는 부분만 잠깐 single strand가 되고, 끝나면 다시 붙음` },
      ],
    },
    {
      k: '28.1c', title: 'Leading strand, lagging strand, DNA ligase', en: 'Continuous and discontinuous synthesis', src: 'p.4',
      lead: 'replication fork에서는 두 parental strand가 모두 template이에요. 한 가닥(leading)은 5′ → 3′로 이어서 만들고, 반대 가닥(lagging)은 3′ → 5′로 만들 수 없어서 짧은 Okazaki fragment로 나눠 만든 뒤 DNA ligase가 이어요.',
      sims: ['fork'],
      figs: ['okazaki'],
      traps: ['ligase의 에너지원: 진핵생물과 archaea는 ATP → AMP + PPi, 세균은 NAD⁺ → AMP + NMN이에요. 녹음은 “ATP”만 말했으니 둘 다 쓰세요.'],
      cards: [
        { kind: '개념', st: 3, q: 'leading strand vs lagging strand', a: `[[replication fork]]: 합성이 일어나는 곳, 두 parental strand가 모두 template
[[leading strand]]: 5′ → 3′로 [[연속|이어서]] 합성
[[lagging strand]]: 3′ → 5′로는 못 만들어 짧은 [[Okazaki fragment]]로 [[불연속|조각조각]] 합성` },
        { kind: '반응식', st: 2, q: 'DNA ligase', a: `free [[3′-OH|3'-OH|3′-hydroxyl]]이 있는 가닥 + free [[5′-phosphoryl|5'-phosphate|5′-phosphate]]이 있는 가닥 → phosphodiester bond
에너지: 진핵생물 · archaea [[ATP]] → AMP + PPi · 세균 [[NAD⁺|NAD+]] → AMP + [[NMN|nicotinamide mononucleotide]]` },
      ],
    },
    {
      k: '28.2', title: 'Topoisomerase I · II', en: 'Topoisomerases prepare the helix for unwinding', src: 'p.5–6',
      lead: '자연 DNA는 대부분 negatively supercoiled라서 복제하려면 꼬임을 풀어야 해요. topoisomerase는 가닥을 끊고, 그 틈으로 꼬임을 풀고, 다시 잇는 세 단계로 일해요.',
      sims: ['topo'],
      figs: ['topo'],
      pts: ['교수 비유: 꼬인 목걸이를 끊고, 풀고, 다시 붙이기.'],
      traps: ['Topo II는 슬라이드 문장대로 “ATP로 negative supercoil을 도입”이라고 쓰고, 두 가닥을 모두 끊는다는 것을 함께 써요.'],
      table: {
        title: 'Topoisomerase I vs II',
        head: ['', 'Type I (Topo I)', 'Type II (Topo II)'],
        rows: [
          ['끊는 가닥', '[[한 가닥|1|one]]', '[[두 가닥|2|both]]'],
          ['에너지', '[[불필요|필요 없음]] (relaxation은 thermodynamically favorable)', '[[ATP]]'],
          ['하는 일', 'supercoiled DNA를 relax', '[[negative supercoil]]을 도입'],
          ['메커니즘', '[[Tyr 723|tyrosine 723]]의 OH가 backbone phosphoryl을 공격 → 끊긴 가닥이 남은 가닥 주위로 회전', '두 가닥을 끊고 ATP 가수분해와 짝지음'],
        ],
      },
      cards: [
        { kind: '개념', st: 2, q: 'topoisomerase의 3단계', fig: 'topo', a: `자연 DNA는 대부분 [[negatively supercoiled|negative supercoil]] → 복제하려면 풀어야 함
① 한 가닥 또는 두 가닥 [[절단|cleavage]] ② 그 틈으로 supercoiling [[풀기|relaxing]] ③ 다시 [[연결|resealing|re-ligation]]` },
        { kind: '개념', st: 2, q: 'Topo I의 메커니즘', a: `DNA가 Topo I의 cavity에 들어감 → [[tyrosine 723|Tyr 723]]의 OH가 한 가닥 backbone의 phosphoryl을 공격 → 끊기며 free [[5′-OH|5'-hydroxyl|5′-hydroxyl]]
끊긴 가닥이 남은 가닥 주위로 [[회전|rotation]] → supercoil이 풀림 → 다시 연결` },
        { kind: '숫자', st: 1, q: 'supercoil을 더 넣는 데 드는 에너지', a: `supercoiled 분자는 torsionally stressed → 꼬임을 더 넣으려면 에너지가 필요
3 kb plasmid에 supercoil 하나 더: 약 [[30]] kJ/mol → Topo II는 [[ATP]]를 씀` },
      ],
    },
    {
      k: '28.3', title: 'DNA polymerase 3종과 replication fork', en: 'DNA replication is highly coordinated', src: 'p.7–8',
      lead: '세균의 DNA polymerase는 셋이에요. Pol III가 실제로 합성하고, Pol I이 RNA primer를 지우고 빈틈을 메우며, Pol II는 손상을 고쳐요. fork에서는 topoisomerase → helicase → SSB → polymerase 순서로 일이 이어져요.',
      sims: ['fork:pol'],
      figs: ['fork'],
      pts: ['작년 기말 10-(1)과 11-(1): replication fork에서 일하는 효소, DNA polymerase 3종과 기능.', '11/25 수업은 fork 그림 3단계(leading strand)까지였고, 4단계(lagging strand)는 다음 수업에서 이어 설명해요.'],
      traps: ['helicase는 subunit 6개가 고리를 이뤄요.', 'SSB는 lagging strand 쪽 single strand를 nuclease로부터 보호하고, polymerase가 오면 떨어져요.'],
      table: {
        title: 'DNA polymerase 3종',
        head: ['', '기능'],
        rows: [
          ['[[Pol I|DNA polymerase I]]', 'RNA primer 제거 · lagging strand의 gap 메우기'],
          ['[[Pol II|DNA polymerase II]]', '손상되거나 잘못된 DNA [[repair]]'],
          ['[[Pol III|DNA polymerase III]]', '실제 DNA [[합성|synthesis]] (주 복제 효소)'],
        ],
      },
      cards: [
        { kind: '개념', st: 3, q: 'DNA polymerase 3종의 기능', a: `Pol I: [[RNA primer]] 제거 + lagging strand의 [[gap]] 메우기
Pol II: 손상 · 잘못된 DNA [[repair]]
Pol III: 실제 DNA [[합성|synthesis]] (leading strand 연속 + lagging strand Okazaki fragment)` },
        { kind: '그림', st: 3, q: 'replication fork에서 일어나는 순서', fig: 'fork', a: `준비: [[topoisomerase|Topo I · II]]가 supercoil 제거
1. [[helicase]]가 dsDNA → ssDNA (replication fork)
2. [[SSB|single-strand binding protein|ssDNA binding protein]]가 ssDNA에 결합해 안정화
3. leading strand: [[Pol III|DNA pol III]]가 5′ → 3′ 연속 합성
4. lagging strand: [[primase]]가 RNA primer → Pol III가 Okazaki fragment → [[Pol I|DNA pol I]]이 primer를 DNA로 교체 → [[DNA ligase|ligase]]가 연결` },
        { kind: '이름', st: 2, q: 'helicase와 SSB', a: `[[helicase]]: subunit [[6]]개 고리, fork에서 두 가닥을 풂
[[SSB|single-strand binding protein]]: 드러난 single strand를 [[nuclease]]로부터 보호 (특히 lagging strand), polymerase가 오면 떨어짐` },
      ],
    },
    {
      k: '28.4', title: 'DNA repair와 recombination', en: 'Repair and recombination', src: 'p.9–10',
      after: '11/30 · 12/2 수업에서 배운 뒤 카드와 서술을 채워요. 작년 기말 10-(2) DNA repair 2가지와 12번 Holliday junction · crossover vs noncrossover가 여기서 나왔어요.',
      lead: '슬라이드 p.9는 합성 중 Pol III의 proofreading(3′ → 5′ exonuclease)과 합성 뒤 UvrABC → Pol I → ligase 수선을, p.10은 RecA의 strand invasion과 Holliday junction을 다뤄요.',
      sims: ['repair', 'holliday'],
      cards: [],
    },
  ],
};

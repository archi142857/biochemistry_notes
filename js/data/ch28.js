/* Ch28 DNA 복제 · 수선 · 재조합 — 슬라이드 10(분자생물학 보충 p.11–23, color 슬라이드 포함), 녹음 1123 끝 · 1125(1)(2) · 1130 · 1202 앞. 12/2 수업(p.1–23)까지 */
export default {
  n: 28,
  en: 'DNA Replication, Repair, and Recombination',
  ko: 'DNA 복제, 수선, 재조합',
  slides: '슬라이드 10 (DNA Replication, Repair, and Recombination)',
  icon: 'dna',
  tagline: '두 가닥이 서로의 틀이자 검사지가 되어 DNA를 거의 틀림없이 복사해요. 합성은 언제나 5′ → 3′이라, 한 가닥은 이어서, 다른 가닥은 조각으로 만들어요.',
  scopeNote: '12/2 수업까지(슬라이드 p.1–23, color 슬라이드) 배운 내용이 다 들어 있어요. RNA 합성은 29장에 있어요.',
  sections: [
    {
      k: '28.0', title: '왜 double helix인가: 정확도 3단계', en: 'Preface: faithful replication', src: 'p.2',
      lead: 'DNA 복제는 사람 genome 3 × 10⁹ bp를 거의 틀림없이 옮겨야 해요. 한 가닥은 정보, 다른 가닥은 맞는지 확인하는 기준이자 새 가닥의 틀이 되어, 오류를 세 단계에 걸쳐 줄여요.',
      sims: ['fidelity'],
      figs: ['accuracy28'],
      pts: ['교수: 꼬여 있는 것은 보호 역할도 해요.', 'RNA virus(influenza, COVID-19)는 single strand라 repair를 못 해서 돌연변이가 빠르다고 했어요. 그래서 백신을 매년 맞는다고 했어요.'],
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
      k: '28.1a', title: '5′ → 3′ 방향과 5′ end, 3′ end', en: 'DNA synthesis proceeds 5′ → 3′', src: 'p.3',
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
      k: '28.1b', title: 'Template, primer, primase', en: 'DNA polymerases require a template and a primer', src: 'p.3 · 보충 p.12',
      lead: 'DNA polymerase는 template와, 3′-OH가 있는 primer가 있어야만 dNTP를 이어 붙일 수 있어요. RNA 합성은 primer 없이 시작할 수 있어서, primase가 짧은 RNA primer를 먼저 깔아 줘요.',
      sims: ['poly:primer'],
      figs: ['primer28'],
      traps: ['RNA primer는 나중에 Pol I이 지우고 DNA로 바꿔요. 녹음의 “half-life가 짧아 분해된다”보다 슬라이드대로 Pol I이 RNA primer를 제거한다고 쓰세요.'],
      cards: [
        { kind: '개념', st: 2, q: 'DNA polymerase에 필요한 것', a: `[[template]] + 3′-OH가 있는 [[primer]] (template와 염기쌍을 이룬 상태)
dNTP(deoxyribonucleoside triphosphate)를 사슬의 [[3′|3'|3]] end에 하나씩
primer 없이는 시작할 수 [[없음|없다]] (RNA polymerase는 가능)` },
        { kind: '이름', st: 2, q: 'primase', a: `[[RNA primer]]를 만드는 효소 (RNA polymerase 기능)
RNA 합성은 primer가 [[필요 없어서|불필요해서]] DNA 합성을 시작할 수 있게 해 줌` },
        { kind: '개념', st: 1, q: '두 가닥을 떼어 template로 쓰려면', a: `① 두 가닥 사이 [[수소결합|hydrogen bond]] 끊기 ② double helix [[풀기|unwinding]] ③ [[supercoiling]] 해소
복제되는 부분만 잠깐 single strand가 되고, 끝나면 다시 붙음` },
        { kind: '개념', st: 2, q: 'RNA primer는 몇 개 필요한가', a: `leading strand: 처음 하나, [[1]]개면 끝까지 5′ → 3′로 이어서 합성
lagging strand: Okazaki fragment마다 하나씩 → [[여러 개|많이|여러]] (보충 p.12)` },
      ],
    },
    {
      k: '28.1c', title: 'Leading strand, lagging strand, DNA ligase', en: 'Continuous and discontinuous synthesis', src: 'p.4 · 보충 p.11',
      lead: 'replication fork에서는 두 parental strand가 모두 template이에요. leading strand는 5′ → 3′로 이어서 만들어요. lagging strand는 3′ → 5′로 만들 수 없어서 짧은 Okazaki fragment로 나눠 만들고, DNA ligase가 이어요.',
      sims: ['fork'],
      figs: ['okazaki'],
      pts: ['1130: continuous(두 가닥 모두 이어서)는 한 가닥을 3′ → 5′로 만들어야 해서 안 된다고 했어요. discontinuous(두 가닥 모두 조각)는 이어서 만들 수 있는 가닥까지 끊을 이유가 없어 실제로는 거의 없다고 했어요. 그래서 semicontinuous만 남아요.'],
      traps: ['ligase의 에너지원: 진핵생물과 archaea는 ATP → AMP + PPi, 세균은 NAD⁺ → AMP + NMN이에요. 녹음은 “ATP”만 말했으니 둘 다 쓰세요.'],
      cards: [
        { kind: '개념', st: 3, q: 'leading strand vs lagging strand', a: `[[replication fork]]: 합성이 일어나는 곳, 두 parental strand가 모두 template
[[leading strand]]: 5′ → 3′로 [[연속|이어서]] 합성
[[lagging strand]]: 3′ → 5′로는 못 만들어 짧은 [[Okazaki fragment]]로 [[불연속|조각조각]] 합성` },
        { kind: '반응식', st: 2, q: 'DNA ligase', a: `free [[3′-OH|3'-OH|3′-hydroxyl]]이 있는 가닥 + free [[5′-phosphoryl|5'-phosphate|5′-phosphate]]이 있는 가닥 → phosphodiester bond
에너지: 진핵생물 · archaea [[ATP]] → AMP + PPi · 세균 [[NAD⁺|NAD+]] → AMP + [[NMN|nicotinamide mononucleotide]]` },
        { kind: '개념', st: 2, q: '왜 semicontinuous replication만 가능한가', a: `continuous (두 가닥 모두 이어서): 한 가닥이 [[3′ → 5′|3' → 5'|3′→5′|3 to 5]]로 자라야 해서 불가능
discontinuous (두 가닥 모두 조각): 가능은 하지만 이어서 만들 수 있는 가닥까지 끊지 않아 실제로는 거의 없음
→ 5′ → 3′을 지키는 [[semicontinuous|semidiscontinuous]]만 → lagging strand에만 [[Okazaki fragment]]` },
      ],
    },
    {
      k: '28.1d', title: 'Theta replication vs rolling circle replication', en: 'Replication modes: theta and rolling circle', src: '보충 p.12–13',
      lead: '원형 DNA를 복제하는 방식은 두 가지예요. theta replication은 replication bubble의 fork 두 개가 양쪽으로 벌어져요(bidirectional). rolling circle replication은 (+) strand의 nick 한 곳에서 원을 굴리며 한 방향으로 만들어요(unidirectional).',
      sims: ['rcr'],
      figs: ['thetarcr'],
      pts: ['1130: “시타 리플리케이션하고 롤링 서클 리플리케이션을 한번 설명하고 비교하라.” 속도, 정확도, 쓰임(chromosome과 plasmid)을 비교한 뒤 “지금 설명하신 대로 문제가 나오면 답을 쓰면 돼”라고 했어요.', '이름: 복제 중인 원형 DNA가 그리스 문자 θ(theta)처럼 보여서 붙었어요.'],
      traps: ['교수 설명은 chromosome은 theta, plasmid는 rolling circle이에요. 다만 슬라이드의 ColE1(plasmid)은 theta인데 한 방향으로만 복제해요. 답안은 교수 설명대로 쓰고 ColE1을 예외로 한 줄 덧붙이세요.', 'theta는 fork가 2개라 Okazaki fragment가 생기는 부분도 2곳이에요. rolling circle은 1곳뿐이에요.'],
      table: {
        title: 'Theta replication vs rolling circle replication',
        head: ['', 'theta replication', 'rolling circle replication (RCR)'],
        rows: [
          ['방향', '[[bidirectional|양방향]] (ColE1은 한 방향)', '[[unidirectional|한 방향]]'],
          ['복제하는 곳', 'replication bubble의 fork [[2]]개', '(+) strand의 [[nick]] 한 곳'],
          ['Okazaki fragment', 'fork마다 있어 2곳', '[[1]]개'],
          ['속도', '[[느림|느리다]] (양쪽을 풀며 합성)', '[[빠름|빠르다]] (돌리기만 하면 계속)'],
          ['정확도', '[[높음|높다]] (옆에 늘 template가 있어 바로 수리)', '[[낮음|낮다]] (single strand로 나와 수리 불가)'],
          ['쓰임', '[[chromosome|chromosomal DNA|genomic DNA]]', '[[plasmid]]'],
        ],
      },
      cards: [
        { kind: '그림', st: 3, q: 'theta replication', fig: 'thetarcr', a: `origin에서 두 가닥이 벌어져 [[replication bubble]] → 양쪽 끝이 모두 replication fork (fork [[2]]개)
두 fork가 반대 방향으로 벌어짐 = [[bidirectional]] → 복제 중인 모양이 θ
fork마다 leading과 lagging이 있어 Okazaki fragment 부분이 2곳 · 끝나면 같은 DNA 2개
예외: [[ColE1]]은 theta인데 한 방향(unidirectional)` },
        { kind: '그림', st: 3, q: 'rolling circle replication (RCR)', fig: 'thetarcr', a: `① [[(+) strand|+ strand|plus strand]]에 [[nick]]
② nick의 [[3′|3'|3′ 끝]] 끝에서 (−) strand를 template로 새 (+) strand 합성 → 원이 구르며 옛 (+) strand가 밀려 나옴
③ 한 바퀴 길이(signal)에서 특정 [[nuclease]]가 잘라 다시 원으로 연결
④ 밀려난 (+) strand를 template로 새 (−) strand → DNA [[2]] copy · 한 방향(unidirectional), Okazaki fragment 1개` },
        { kind: '개념', st: 3, q: 'theta vs RCR: 속도와 정확도', a: `RCR: [[빠름|빠르다]] (돌리기만 하면 계속 합성) · 하지만 [[single strand|단일 가닥|ssDNA]]로 나와 틀려도 수리 불가 → 오류가 잦음
theta: 양쪽을 풀며 합성해 [[느림|느리다]] · 옆에 늘 [[template]]가 있어 바로 수리 → 정확도가 높음` },
        { kind: '개념', st: 3, q: 'chromosome은 theta, plasmid는 RCR인 이유', a: `chromosome: 가장 중요한 유전 정보 → 느려도 정확해야 함 → [[theta replication|theta]]
plasmid: copy 수가 많고(세포당 수십에서 수백 개) 빨리 복제해 전달해야 함, 부가 기능 정보라 조금 틀려도 세포가 사는 데 지장이 적음 → [[rolling circle replication|RCR|rolling circle]]` },
      ],
    },
    {
      k: '28.2', title: 'Topoisomerase I과 II', en: 'Topoisomerases prepare the helix for unwinding', src: 'p.5–6 · 보충 p.17–18',
      lead: '자연 DNA는 대부분 negatively supercoiled라서 복제하려면 꼬임을 풀어야 해요. topoisomerase는 가닥을 끊고, 그 틈으로 꼬임을 풀고, 다시 잇는 세 단계로 일해요.',
      sims: ['topo'],
      figs: ['topo'],
      pts: ['교수 비유: 꼬인 목걸이를 끊고, 풀고, 다시 붙이기.', '1130: Topo I은 한 가닥만 끊어 ATP가 필요 없고, Topo II는 두 가닥을 다 끊어 ATP가 필요하다고 다시 정리했어요.'],
      traps: ['Topo II를 두고 슬라이드끼리 말이 달라요. 슬라이드 p.6과 보충 p.17은 “ATP로 negative supercoil을 넣는다”, 보충 p.18은 “negative supercoiling을 없앤다”예요. 답안에는 두 가닥 절단과 ATP를 꼭 쓰세요. 복제 준비 순서는 p.18대로 Topo II → Topo I → helicase로 써요.'],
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
        { kind: '개념', st: 2, q: '복제를 준비하는 topoisomerase의 순서 (보충 p.18)', a: `Topo II가 두 가닥을 끊어 [[negative supercoiling|negative supercoil]]을 없앰
→ [[Topo I|topoisomerase I|type I]]이 double helix의 꼬임을 풂 → 풀린 자리에서 [[helicase]]가 replication fork를 시작
fork가 커질수록 앞쪽 꼬임이 조여짐 → Topo I이 계속 풀어 줌` },
      ],
    },
    {
      k: '28.3a', title: 'Replication fork: 효소들이 일하는 순서', en: 'DNA replication is highly coordinated', src: 'p.7–8 · 보충 p.14',
      lead: 'fork에서는 topoisomerase → helicase → SSB → polymerase 순서로 일이 이어져요. leading strand는 Pol III가 한 번에 만들어요. lagging strand는 primase, Pol III, Pol I, DNA ligase가 차례로 Okazaki fragment를 만들고 이어요.',
      sims: ['fork:pol'],
      figs: ['fork'],
      pts: ['작년 기말 10-(1)과 11-(1): replication fork에서 일하는 효소, DNA polymerase 3종과 기능.', '1130: lagging strand에서 조각을 만들고 잇는 과정까지가 “전체적으로 DNA replication의 핵심”이라고 했어요.'],
      traps: ['helicase는 subunit 6개가 고리를 이뤄요.', 'SSB는 lagging strand 쪽 single strand를 nuclease로부터 보호하고, polymerase가 오면 떨어져요.', 'Pol I은 마지막 nucleotide까지 넣지만 마지막 phosphodiester bond는 만들지 못해요. 그 nick을 DNA ligase가 이어요(1130).'],
      cards: [
        { kind: '그림', st: 3, q: 'replication fork에서 일어나는 순서', fig: 'fork', a: `준비: [[topoisomerase|Topo I · II]]가 supercoil 제거
1. [[helicase]]가 dsDNA → ssDNA (replication fork)
2. [[SSB|single-strand binding protein|ssDNA binding protein]]가 ssDNA에 결합해 안정화
3. leading strand: [[Pol III|DNA pol III]]가 5′ → 3′ 연속 합성
4. lagging strand: [[primase]]가 RNA primer → Pol III가 Okazaki fragment → [[Pol I|DNA pol I]]이 primer를 DNA로 교체 → [[DNA ligase|ligase]]가 연결` },
        { kind: '이름', st: 2, q: 'helicase와 SSB', a: `[[helicase]]: subunit [[6]]개 고리, fork에서 두 가닥을 풂
[[SSB|single-strand binding protein]]: 드러난 single strand를 [[nuclease]]로부터 보호 (특히 lagging strand), polymerase가 오면 떨어짐` },
        { kind: '개념', st: 2, q: 'gap과 nick', a: `[[gap]]: 염기 여러 개가 빈 곳 → Pol I이 메움
[[nick]]: 염기는 다 찼는데 이웃한 3′-OH와 5′-phosphate 사이 [[phosphodiester bond]] 하나가 끊긴 곳 → [[DNA ligase|ligase]]가 이음
Pol I은 마지막 결합을 만들지 못함 → 빈자리는 늘 Pol I + DNA ligase (Okazaki fragment, BER, NER 모두)` },
      ],
    },
    {
      k: '28.3b', title: 'DNA polymerase I, II, III 비교', en: 'Three DNA polymerases in E. coli', src: '보충 p.13–16',
      lead: 'E. coli의 DNA polymerase 셋은 모두 5′ → 3′로 합성하지만 가진 exonuclease가 달라요. Pol I은 3′ → 5′와 5′ → 3′ exonuclease를 둘 다 가져 proofreading도 하고 RNA primer도 지워요. Pol II는 3′ → 5′만 있어 proofreading으로 repair만 해요. Pol III는 subunit 10개짜리 holoenzyme으로 복제를 맡아요.',
      sims: ['pols'],
      figs: ['pol1', 'pol3sub'],
      pts: ['1130: “이것도 시험 문제에 자주 나오는 거야.” “세 가지 종류를 설명하고 비교를 하라.”', '1130: 대학원 입학 시험에 냈을 때 기능을 한 줄씩만 쓴 학생이 많았다며 “지금 얘기한 걸 다 설명할 수 있어야 돼요”라고 했어요.', '1130: 두 exonuclease는 방향만 반대예요. 넣는 방향이 5′ → 3′이고 뒤를 돌아보는 방향이 3′ → 5′예요. 그래서 3′ → 5′ exonuclease가 proofreading이에요.'],
      traps: ['Pol I이 repair에서 주도한다는 것은 슬라이드 p.15 문장이에요. 녹음에는 “복잡한 repair는 Pol I보다 Pol II가”라는 말도 있지만 답안은 슬라이드대로 써요.', 'Pol II가 RNA primer를 지우지 못하는 이유는 5′ → 3′ exonuclease가 없어서예요. 이유까지 써야 비교가 돼요.', 'Pol III*는 Pol III′ + γ complex(γ, δ, δ′, χ, ψ)예요. 여기에 β까지 모두 든 것이 holoenzyme이에요(슬라이드 표). 녹음은 Pol III*와 holoenzyme을 같은 것처럼 말했어요.'],
      table: {
        title: 'DNA polymerase I, II, III: 활성과 하는 일',
        head: ['', 'Pol I', 'Pol II', 'Pol III'],
        rows: [
          ['5′ → 3′ polymerase', '있음', '있음', '있음 (α)'],
          ['3′ → 5′ exonuclease', '[[있음|있다|o]] → proofreading (Klenow fragment)', '[[있음|있다|o]] → proofreading', '있음 (ε) → proofreading'],
          ['5′ → 3′ exonuclease', '[[있음|있다|o]] → RNA primer 제거 (small fragment)', '[[없음|없다|x]] → primer 제거 불가', '없음 (교과서)'],
          ['하는 일', 'RNA primer 제거, gap 메우기, repair에서 주도', '[[repair]]만 (proofreading)', '실제 [[복제|DNA 합성|합성|replication]]만'],
        ],
      },
      cards: [
        { kind: '개념', st: 3, q: 'DNA polymerase 3종의 기능', a: `Pol I: [[RNA primer]] 제거 + lagging strand의 [[gap]] 메우기 (repair에서도 주도)
Pol II: 손상되거나 잘못된 DNA [[repair]] (proofreading만)
Pol III: 실제 DNA [[합성|synthesis]] (leading strand 연속 + lagging strand Okazaki fragment)` },
        { kind: '그림', st: 3, q: 'Pol I의 두 exonuclease', fig: 'pol1', a: `[[3′ → 5′|3' → 5'|3′→5′|3 to 5]] exonuclease: 방금 넣은 염기를 뒤돌아보고 틀리면 잘라냄 = [[proofreading]] (fidelity가 높아짐)
[[5′ → 3′|5' → 3'|5′→3′|5 to 3]] exonuclease: nick에 붙어 앞의 RNA primer(또는 nicked, damaged, mispaired strand)를 하나씩 밀어내며 새 DNA로 바꿈 = RNA primer 제거
마지막 nick은 [[DNA ligase|ligase]]` },
        { kind: '이름', st: 3, q: 'Klenow fragment와 small fragment', a: `Pol I = polypeptide 2개
large fragment = [[Klenow fragment|Klenow]]: polymerase + [[3′ → 5′|3' → 5'|3′→5′|3 to 5]] exonuclease(proofreading), sticky end를 blunt end로
small fragment: [[5′ → 3′|5' → 3'|5′→3′|5 to 3]] exonuclease → primer와 nicked, damaged, mispaired strand 제거` },
        { kind: '개념', st: 3, q: 'Pol I과 Pol II의 차이', a: `Pol I: 3′ → 5′와 5′ → 3′ exonuclease 둘 다 / Pol II: [[5′ → 3′|5' → 3'|5′→3′|5 to 3]] exonuclease가 [[없음|없다]]
→ Pol II는 proofreading은 되지만 RNA primer 제거와 새 DNA 조각 잇기는 못 함 → proofreading으로 [[repair]]만` },
        { kind: '이름', st: 3, q: 'Pol III core', fig: 'pol3sub', a: `Pol III = subunit [[10]]개 (α, ε, θ, τ, γ, δ, δ′, χ, ψ, β) · 보통 Pol III라고 하면 holoenzyme
core = [[α|alpha]] (DNA polymerase) + [[ε|epsilon]] (3′ → 5′ exonuclease, proofreading) + [[θ|theta]] (ε를 돕는다고 하지만 역할은 아직 불명확)` },
        { kind: '이름', st: 2, q: 'Pol III′, Pol III*, holoenzyme', fig: 'pol3sub', a: `Pol III′ = core + [[τ|tau]] (core를 dimer로 묶고 γ complex와 연결)
Pol III* = Pol III′ + [[γ complex|gamma complex]] (γ, δ, δ′, χ, ψ = [[DNA-dependent ATPase]], ATP로 합성에 에너지)
holoenzyme = 10개 전부 (+ [[β|beta]] = sliding clamp)` },
      ],
    },
    {
      k: '28.3c', title: 'Helicase가 ATP로 DNA를 푼다는 실험', en: 'Strand separation by helicase (DnaB)', src: '보충 p.16',
      lead: 'DNA unwinding은 unfavorable이라 helicase는 ATP를 써요. 실험은 ³²P로 표지한 짧은 DNA를 긴 원형 DNA에 붙여 두고 DnaB(helicase)와 ATP를 넣어요. gel로 보면 표지된 짧은 DNA가 떨어져 나왔는지 알 수 있어요.',
      sims: ['gel'],
      figs: ['helicasegel'],
      pts: ['1130: “이걸 보여주고서 이 젤을 설명하라 이렇게 할 수도 있고, 아무것도 안 보여주고 helicase activity를 확인하는 실험을 고안해내고 그거를 제안해 봐라 이렇게 할 수도 있어요.”', '1130: band가 왜 두 개인지, 왜 작은 것만 나왔는지 설명해야 한다며 “애들 많이 틀려”라고 했어요(녹음 글자는 “들려”).'],
      traps: ['lane 1의 band 두 개는 긴 원형 DNA의 두 모양이에요. 풀린(released) 원은 gel 그물에 걸려 느리고, supercoiled 원은 작고 조밀해 더 멀리 가요.', 'lane 2에서 긴 DNA가 안 보이는 것은 없어져서가 아니라 표지(³²P)가 없어서예요. 표지는 짧은 DNA에만 있어요.', '대조군(DnaB만, ATP만)은 슬라이드에 없는 덧붙임이에요. 실험을 설계하라는 문제에서 쓰면 좋아요.'],
      cards: [
        { kind: '개념', st: 3, q: 'helicase가 ATP를 쓰는 이유', a: `복제 전 DNA는 [[single strand|단일 가닥|ssDNA]]가 되어야 함 → supercoiling은 topoisomerase, double helix는 [[helicase]]가 풂
DNA unwinding은 [[unfavorable]] → helicase는 [[ATP]] 에너지로 replication fork에서 두 parental strand를 분리` },
        { kind: '그림', st: 3, q: 'helicase 실험: substrate와 gel', fig: 'helicasegel', a: `substrate: 긴 원형 DNA + 일부가 상보적인 짧은 DNA(5′ 끝에 [[³²P|32P|P32|방사성 동위원소]] 표지)를 붙여 둠
lane 1 (DnaB, ATP 없음): 위쪽 band [[2]]개 = 긴 DNA의 [[released|풀린]] 모양과 [[supercoiled]] 모양 (supercoiled가 더 멀리)
lane 2 (DnaB + ATP): 아래쪽 작은 [[product]] band만 = 떨어져 나온 짧은 DNA, 긴 DNA는 표지가 없어 안 보임
결론: helicase(DnaB)가 [[ATP]]를 써서 두 가닥을 분리` },
        { kind: '개념', st: 2, q: 'helicase 실험을 설계하라면', a: `표지: 짧은 DNA에만 [[³²P|32P|P32]] → 떨어져 나오면 작은 band로 보임
비교할 lane: substrate만, DnaB만, ATP만, DnaB + ATP (슬라이드는 처음과 마지막)
예상: [[DnaB + ATP|DnaB와 ATP|helicase + ATP|helicase와 ATP]]에서만 아래쪽 product band → helicase activity에는 ATP가 필요` },
      ],
    },
    {
      k: '28.4', title: 'DNA repair: proofreading, BER, NER', en: 'Many types of DNA damage can be repaired', src: 'p.9 · 보충 p.18–19',
      lead: '수선은 늘 세 단계예요. 틀린 염기를 알아보고, 떼어 내고, DNA polymerase와 DNA ligase로 빈자리를 메워요. 합성 중에는 Pol III가 proofreading으로 고치고, 합성이 끝난 뒤에는 excision repair가 맡아요. excision repair에는 두 가지가 있어요. base excision repair(BER)는 염기 하나만 떼고, nucleotide excision repair(NER)는 12-bp 조각을 통째로 떼요.',
      sims: ['repair'],
      figs: ['ber', 'ner'],
      pts: ['작년 기말 10-(2): DNA repair 방법 2가지.', '1130: “익시전 리페어는 뭐뭐가 있고 그 메커니즘은 어떻게 되는지 설명하라 그러면 두 가지 설명을 해요.” “메커니즘을 설명할 수 있어야 돼요.”', '1130: gap이 생기면 크기와 상관없이 늘 Pol I과 DNA ligase가 메운다고 했어요. Okazaki fragment, BER, NER 모두 그래요.'],
      traps: ['NER이 떼는 길이는 슬라이드대로 12-bp oligonucleotide로 써요. 손상된 것이 pyrimidine이면 13이에요. 녹음의 “양쪽 6 bp씩”은 쓰지 않아요.', 'BER 효소의 일은 슬라이드대로 써요. DNA glycosylase가 염기를 떼어 AP site를 만들어요. AP endonuclease가 AP site의 5′ 쪽을 자르고, DNA phosphodiesterase가 남은 deoxyribose phosphate를 치워요. 녹음은 역할을 조금 섞어 말했어요.', '합성 중 수선(proofreading)은 Pol III예요. 합성이 끝나면 Pol III는 더 관여하지 않고, 빈자리는 Pol I이 메워요.'],
      table: {
        title: 'Base excision repair vs nucleotide excision repair',
        head: ['', 'BER', 'NER'],
        rows: [
          ['떼는 것', '손상된 [[염기 하나|base 하나|염기 1개]]', '손상 양쪽을 잘라 [[12]]-bp oligonucleotide (pyrimidine이면 13)'],
          ['처음 알아보는 효소', '[[DNA glycosylase]]', '[[UvrABC excinuclease|UvrABC]]'],
          ['효소 수', '많음 (5개)', '적음 (UvrABC, Pol I, ligase)'],
          ['메우기', 'Pol I + DNA ligase', 'Pol I + DNA ligase'],
          ['알맞은 경우', '손상이 하나일 때', '같은 자리에 손상이 [[여러 개|많을 때|여러]]일 때'],
        ],
      },
      cards: [
        { kind: '개념', st: 3, q: 'DNA repair의 일반 3단계', a: `① 틀린 염기 [[인식|recognize]] ② [[제거|remove]] ③ 생긴 gap을 [[DNA polymerase]]와 [[DNA ligase]]로 메움` },
        { kind: '개념', st: 3, q: '합성 중 수선과 합성 뒤 수선', a: `합성 중: [[Pol III|DNA pol III]]의 3′ → 5′ exonuclease = [[proofreading]] (틀리면 떼고 다시 합성)
합성 뒤: Pol III는 더 관여하지 않음 → [[excision repair]] (BER, NER)` },
        { kind: '그림', st: 3, q: 'base excision repair (BER) 순서', fig: 'ber', a: `(a, b) [[DNA glycosylase]]가 손상된 염기를 알아보고 떼어 냄
(c) 염기 없는 자리 = [[AP site]] → [[AP endonuclease]]가 AP site의 5′ 쪽 DNA를 자름
(d) [[DNA phosphodiesterase]]가 AP-deoxyribose phosphate를 치움 → nick
(e) [[Pol I|DNA pol I]]이 nick에서 5′ → 3′로 앞을 분해하며 repair synthesis
(f) [[DNA ligase]]가 nick을 이음 · 효소 5개` },
        { kind: '그림', st: 3, q: 'nucleotide excision repair (NER) 순서', fig: 'ner', a: `(a) [[UvrABC excinuclease|UvrABC]]가 부피 큰(bulky) 손상 염기 양쪽을 자름
(b) nick 2개 → [[12]]-bp oligonucleotide 제거 (손상된 것이 [[pyrimidine]]이면 13)
(c) [[Pol I|DNA pol I]]이 5′ → 3′로 앞을 분해하며 repair synthesis
(d) [[DNA ligase]]가 nick을 이음` },
        { kind: '개념', st: 3, q: 'BER vs NER: 언제 알맞은가', a: `BER: 염기 [[하나|1개]]만 떼고 효소가 많음 → 손상이 하나일 때
NER: [[12]]개를 통째로 → 손상이 하나면 비효율적이지만 가까이에 [[여러 개|여럿|많이]] 있으면 한 번에 끝 (BER은 손상 3개면 3번)
“NER is good for repair when multiple number of bases are damaged in the same site”` },
      ],
    },
    {
      k: '28.5a', title: 'Recombination: strand invasion, recombinase, 네 가지 종류', en: 'DNA recombination plays important roles', src: 'p.10 · 보충 p.19',
      lead: 'recombination은 두 DNA의 일부가 서로 바뀌어 섞이는 것이에요. 아무렇게나 섞이지 않고 규칙이 있어요. 대부분은 strand invasion으로 시작해요. 3′ 끝이 튀어나온 single strand가 상대 DNA에서 비슷한 서열을 찾아 들어가는 거예요. RecA가 이 시작을 맡아요.',
      sims: ['recomb'],
      figs: ['recombinase', 'recombtypes'],
      pts: ['1130: recombination은 대부분 strand invasion으로 일어나고 RecA가 시작(initiation)을 맡는다고 했어요.', '1130: recombinase의 active site에도 Topo I처럼 tyrosine이 있어 한 가닥을 끊는다고 했어요.', '1130: 네 가지 종류를 두고 “여기 용어하고 어떤 식으로 되는지 이거 여러분들이 좀 잘 이해를 좀 해야 됩니다”라고 했어요.'],
      traps: ['Holliday는 사람 이름이라 L이 두 개예요. holiday로 쓰는 학생이 꼭 있다고 했어요(1130).', 'intermolecular는 서로 다른 두 DNA 사이, intramolecular는 한 DNA 안이에요. 인터넷과 인트라넷으로 비유했어요.'],
      cards: [
        { kind: '개념', st: 2, q: 'strand invasion과 D-loop', a: `3′ 끝이 길게 튀어나온 [[single strand]]가 상대 duplex에서 비슷한 서열을 찾아 들어감 = [[strand invasion]]
찾고 끌어다 넣는 효소: [[RecA]] (recombination의 initiation)
들어간 가닥이 짝을 이루면 밀려난 가닥이 떠서 [[displacement loop|D-loop]]` },
        { kind: '그림', st: 2, q: 'recombinase의 메커니즘 (Figure 28.43)', fig: 'recombinase', a: `recombinase: subunit [[4]]개, active site에 [[tyrosine|Tyr|Y]] (Topo I처럼 한 가닥을 끊음)
① 두 가닥을 끊어 서로 엇갈려 이음 → [[Holliday junction]]
② [[isomerization]]
③ 나머지 두 가닥을 끊어 엇갈려 이음 → recombination 끝` },
        { kind: '그림', st: 3, q: 'recombination의 네 가지 종류', fig: 'recombtypes', a: `[[intermolecular]] (서로 다른 두 DNA): single crossover (X 하나 → 한쪽 끝이 바뀜), [[double crossover]] (X 둘 → 가운데만 바뀜)
[[intramolecular]] (한 DNA 안): [[direct repeat|direct repeats]] (같은 방향 반복 → 사이 구간이 고리로 빠져나옴, 유전자 제거), [[inverted repeat|inverted repeats]] (반대 방향 반복 → 사이 구간이 뒤집힘)` },
      ],
    },
    {
      k: '28.5b', title: 'RecBCD pathway와 Holliday junction', en: 'The RecBCD pathway for homologous recombination', src: '보충 p.20–21 · color 슬라이드',
      lead: 'E. coli의 homologous recombination은 RecBCD가 double-stranded break에서 3′ 꼬리를 만들며 시작해요. RecA가 그 꼬리로 strand invasion을 해 짝을 찾아요. 가닥 교환 뒤 ligase가 이어 Holliday junction이 돼요. RuvA와 RuvB가 교차점을 옮기고(branch migration), RuvC가 잘라 풀어요(resolution).',
      sims: ['holliday'],
      figs: ['recbcd', 'hjres'],
      pts: ['작년 기말 12번: Holliday junction mechanism과 crossover vs noncrossover.', '1130: “꼼꼼하게 문제 내겠습니다.” “얘는 항상 나오는 문제야.” “홀리데이 정션에 대해서 설명하고 이게 어떻게 풀리는지 그것도 얘기해라. 이게 갖는 의미가 뭐냐.”', '1130: color 슬라이드는 이 그림 때문에 올렸고, 색이 없으면 이해하기 어렵다고 했어요.', '1130: recombination을 하는 이유는 환경이 바뀌었을 때 적응(adaptation)하려고 DNA를 섞는 것이라고 했어요. 이것으로 진화(evolution)한다고 했어요.'],
      traps: ['D-loop 끝의 nick은 슬라이드대로 “아마 RecBCD”예요. 녹음의 “RecA가 nick을”은 쓰지 않아요.', 'Holliday junction 바로 전의 gap은 슬라이드대로 “gap을 메우고 DNA ligase로 봉합”이라고 써요. 녹음은 Pol I과 DNA ligase라고 했어요.', '철자: Holliday (L 두 개).'],
      table: {
        title: 'RecBCD pathway: 단계와 효소',
        head: ['단계', '하는 일', '효소'],
        rows: [
          ['I', 'double-stranded break에서 Chi site까지 풀고 single-stranded 3′-end tail을 남김', '[[RecBCD]] (helicase, exonuclease, endonuclease)'],
          ['II', '3′ tail이 상대 duplex에 침입 → D-loop', '[[RecA]]'],
          ['III', 'homologous region에서 base pairing → RecA가 떨어짐', 'RecA'],
          ['IV', 'D-loop 끝에 nick → strand exchange', 'nick: 아마 RecBCD, 교환: [[RecA와 SSB|RecA, SSB|RecA + SSB]]'],
          ['V', '남은 gap을 메우고 봉합 → Holliday junction', '[[DNA ligase|ligase]]'],
          ['VI', 'branch migration (옛 염기쌍을 끊으며 교차점 이동)', '[[RuvA와 RuvB|RuvA, RuvB|RuvAB|RuvA + RuvB]] (RuvB는 ATPase)'],
          ['VII', 'nick을 내서 resolution → crossover 또는 noncrossover', '[[RuvC]]'],
        ],
      },
      cards: [
        { kind: '이름', st: 3, q: 'Chi site와 RecBCD', a: `Chi = [[crossover hotspot instigator]], 서열 5′-GCTGGTGG-3′, E. coli에서 약 [[5,000|5000]] bp마다
RecBCD(recBCD 유전자): double-stranded break에 붙어 [[helicase]] 활성으로 Chi site까지 풀고, exonuclease와 endonuclease 활성으로 [[single-stranded 3′-end tail|3′ tail|3′ 꼬리|3' tail]]을 남김` },
        { kind: '그림', st: 3, q: 'RecBCD pathway 7단계', fig: 'recbcd', a: `I [[RecBCD]]: Chi site까지 풀고 3′ tail
II [[RecA]]: 3′ tail로 strand invasion → [[D-loop]]
III homologous region에서 base pairing → RecA가 떨어짐
IV D-loop 끝에 nick (아마 RecBCD) → [[RecA와 SSB|RecA, SSB|RecA + SSB]]가 strand exchange
V gap을 메우고 [[DNA ligase]]로 봉합 → [[Holliday junction]]
VI [[RuvA와 RuvB|RuvA, RuvB|RuvAB]]: branch migration (RuvB = ATPase)
VII [[RuvC]]: nick → resolution` },
        { kind: '그림', st: 3, q: 'Holliday junction의 resolution: crossover vs noncrossover', fig: 'hjres', a: `[[noncrossover]] (cuts 1, 2): 교차하는 안쪽 두 가닥을 잘라 다시 이음 → 양쪽 끝은 그대로, 가운데 짧은 [[patch|heteroduplex]]만 바뀜
[[crossover]] (cuts 3, 4): 바깥 두 가닥을 자르고 [[180°|180|180도]] 돌려 이음 → 양쪽 끝이 바뀜 (splice)
어느 쪽일지는 상황에 따라, 자르는 효소는 [[RuvC]]` },
        { kind: '개념', st: 3, q: 'recombination(Holliday junction)의 의미', a: `환경이 바뀌면 [[적응|adaptation]]하려고 일부 DNA를 섞음 → [[진화|evolution]]
crossover든 noncrossover든 교차점은 없어지고 곧게 펴지지만, 섞인 DNA는 원래와 달라짐` },
        { kind: '그림', st: 2, q: 'synthetic Holliday junction', fig: 'hjres', a: `DNA strand [[4]]개 (2번과 3번은 반씩 다른 서열)를 섞어 [[anneal|annealing]] → Holliday junction을 인위적으로 만들 수 있음` },
      ],
    },
    {
      k: '28.5c', title: 'Gene conversion', en: 'Gene conversion', src: '보충 p.22–23 · color 슬라이드 p.3–4',
      lead: 'gene conversion은 한 DNA 서열이 다른 서열로 바뀌는 거예요. 비슷하지만 같지 않은 두 서열이 만나면 일어날 수 있고, 대개 mismatch repair 없이 일어나요. Holliday junction으로 일어날 때는 새로 메우는 DNA가 한쪽 DNA만 template로 써서, 다른 쪽의 locus가 사라져요.',
      figs: ['geneconv'],
      pts: ['1202: Holliday junction의 쓰임 중 “하나의 굉장히 중요한 예”라고 했어요.', '1202: “문제를 이렇게 낼 수 있어.” (1)은 Holliday junction을 step by step으로, (2)는 그 mechanism을 바탕으로 gene conversion을 설명하라는 문제예요.', '1202: “이건 절대 여러분들이 말로 쓸 수 있는 그림이 아니에요.” 그림을 그려서 답해야 한다고 했어요.', '1202: 기말에는 빨강, 파랑이 든 볼펜이나 형광펜을 가져오라고 했어요. “교수님 색깔펜 있나요? … 없어요. 너네가 가져와야 돼.”', '1202: 핵심은 새로 합성할 때 template로 빨간 DNA만 쓰인다는 것이에요. a는 빨강에만, A는 파랑에만 있어서 a locus만 남아요.', '1202: 더 깊은 내용은 분자생물학에서 다룬다고 했어요. “홀리데이 정션만 알아도 이 친구 제대로 공부했네 이런 얘기 들을 수 있어요.”'],
      traps: ['mismatch repair가 일하면 gene conversion이 일어나지 않아요. gene conversion은 repair가 없을 때예요.', 'Step II에서 a만 복제되는 이유를 꼭 써요. 메우는 DNA의 template가 빨간 가닥(a)뿐이기 때문이에요.', '두 DNA를 색으로 나눠 그려요. 한 색으로 그리면 무엇이 바뀌었는지 보이지 않아요.'],
      table: {
        title: 'Holliday junction으로 일어나는 gene conversion',
        head: ['단계', '하는 일', '결과'],
        rows: [
          ['시작', 'strand invasion: 파란 DNA(A)의 3′ 끝이 빨간 DNA(a)에 들어감', 'D-loop'],
          ['I', '[[resection]]: 침입한 가닥을 일부 잘라 냄', 'D-loop 일부 붕괴, [[A locus]] 없어짐, gap'],
          ['II', '[[DNA repair synthesis|repair synthesis]]: 두 gap을 메움', 'template가 빨강뿐 → [[a]]만 복제, 양쪽에 Holliday junction'],
          ['III', '[[branch migration]]', '두 junction이 양쪽 바깥으로'],
          ['IV', '[[noncrossover]] resolution', '네 가닥 모두 a locus'],
        ],
      },
      cards: [
        { kind: '개념', st: 3, q: 'gene conversion의 정의와 mismatch repair', fig: 'geneconv', a: `정의: 한 DNA 서열이 다른 서열로 바뀌는 것 (the conversion of one DNA sequence to that of the other)
조건: [[비슷하지만 같지 않은|similar but not identical]] 두 서열이 interact할 때
mismatch repair가 일하면 → 섞인 자리를 고쳐 conversion [[없음|안 일어남]]
mismatch repair가 일하지 않으면 → A와 a가 각각 template로 복제 → 한쪽 A, 한쪽 a = gene conversion (대개 [[mismatch repair]] 없이)` },
        { kind: '그림', st: 3, q: 'Holliday junction으로 일어나는 gene conversion 4단계', fig: 'geneconv', a: `시작: strand invasion 직후 (파랑 = A, 빨강 = a)
I [[resection]]: 침입한 가닥 일부 제거 → D-loop 일부 붕괴 → [[A locus]] 소실, gap
II [[DNA repair synthesis|repair synthesis]]: gap을 메우는데 template가 [[빨강|빨간 가닥|a 가닥]]뿐 → a만 복제 → 양쪽에 Holliday junction
III [[branch migration]]: 두 junction이 양쪽 바깥으로
IV [[noncrossover]] resolution: 네 가닥 모두 [[a]] locus → A가 a로 바뀜` },
      ],
    },
  ],
};

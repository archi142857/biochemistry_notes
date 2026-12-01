/* Ch18 Oxidative phosphorylation — 슬라이드 4 (Part I) · 5 (Part II) */
export default {
  n: 18,
  en: 'Oxidative Phosphorylation',
  ko: '산화적 인산화',
  slides: '슬라이드 4 (Part I) · 5 (Part II)',
  icon: 'mito',
  tagline: 'NADH와 FADH₂의 전자가 O₂로 흐르며 proton을 퍼내요. 그 proton이 ATP synthase를 돌려 ATP를 만들어요.',
  sections: [
    {
      k: '18.1', title: '전자 흐름과 ATP 합성의 짝', en: 'Coupling electron flow to ATP synthesis', src: 'Part I p.2',
      lead: 'NADH가 O₂에 전자를 넘기는 반응은 크게 유리해요(−220.1 kJ/mol). ATP 합성은 불리해요(+30.5 kJ/mol). 둘은 mitochondria 안쪽 막을 사이에 둔 proton gradient로 짝지어져요.',
      sims: ['yield:one'],
      figs: ['mito'],
      cards: [
        { kind: '숫자', st: 2, q: 'NADH + ½O₂ + H⁺ → H₂O + NAD⁺ 의 ΔG°′와 ΔE°′', a: `**[[−220.1]] kJ/mol** (ATP처럼 외워야 하는 숫자) · [[1.14]] V
이론상 ATP 6–7개분이지만 실제는 약 2.5개` },
        { kind: '숫자', st: 1, q: 'ADP + Pi + H⁺ → ATP + H₂O 의 ΔG°′', a: `**[[+30.5]] kJ/mol** ([[endergonic]]): NADH 산화(exergonic, −220.1)와 coupling해서 [[ATP synthase]]가 만든다` },
        { kind: '그림', st: 1, q: 'mitochondria 구조', fig: 'mito', a: `[[outer membrane]](투과성 높음), [[inner membrane]](H⁺ 불투과, [[cristae]]로 표면적↑ → proton-motive force 효과 극대화), [[intermembrane space]], [[matrix]](citric acid cycle)
ADP · Pi 등은 transporter로만 통과` },
      ],
    },
    {
      k: '18.2', title: '환원전위로 자유에너지 계산하기', en: 'Reduction potential & free energy', src: 'Part I p.3–5',
      lead: '전자를 넘기는 힘은 환원전위 E°′로 재요. 음수일수록 전자를 잘 주고(NADH), 양수일수록 잘 받아요(O₂). ΔG°′ = −nFΔE°′로 자유에너지로 바꿔요.',
      sims: ['redox', 'redox:hplus'],
      pts: ['reductant와 oxidant를 시험에 내면 많이 틀린다고 했어요.', 'H⁺ 개수와 온도를 바꿔 ATP 개수를 묻는 응용 문제를 예고했어요.'],
      traps: ['21.8 kJ/mol이 나오려면 ln(c2/c1) = 2.303 × 1.4 ≈ 3.22예요. 슬라이드처럼 1.4를 그대로 넣으면 17.1이 나와요.', 'ΔE°′ = 받는 쪽 − 주는 쪽, n = 2.'],
      cards: [
        { kind: '개념', st: 2, q: 'reductant vs oxidant', a: `[[reductant]](환원제) = electron [[donor]], 자신은 산화됨
[[oxidant]](산화제) = electron [[acceptor]], 자신은 환원됨
예: X⁻ + H⁺ → X + ½H₂ 에서 X⁻가 reductant, H⁺가 oxidant` },
        { kind: '개념', st: 1, q: 'reduction potential의 부호 의미와 측정', a: `음수 E°′: 산화형의 전자 친화도가 H₂보다 낮음 → 강한 [[reducing agent]] (전자 공여, NADH)
양수 E°′: 친화도가 높음 → 강한 [[oxidizing agent]] (전자 수용, O₂)
측정: sample half-cell + standard reference half-cell(H⁺ + e⁻ → ½H₂) + agar bridge + voltmeter` },
        { kind: '숫자', st: 2, q: '표준 환원전위 E°′ (V)', a: `NAD⁺/NADH [[−0.32]] · NADP⁺/NADPH −0.32 · FAD/FADH₂ [[−0.22]]
pyruvate/lactate [[−0.19]] · fumarate/succinate +0.03 · ubiquinone +0.10
cytochrome c +0.22 · ½O₂/H₂O [[+0.82]] · ferredoxin −0.43 · 2H⁺/H₂ −0.42
최소 3개: NAD⁺ −0.32, pyruvate −0.19, O₂ +0.82` },
        { kind: '숫자', st: 2, q: 'ΔG°′와 ΔE°′의 관계식', a: `ΔG°′ = [[−nFΔE°′|-nFdE]]
n = 이동 전자 수, F = [[96.48]] kJ mol⁻¹ V⁻¹ (Faraday)` },
        { kind: '숫자', st: 2, q: '예제: pyruvate + NADH + H⁺ → lactate + NAD⁺ 의 ΔG°′', a: `pyruvate 환원(−0.19): −2 × 96.48 × (−0.19) = [[+36.7]]
NADH 산화(+0.32): −2 × 96.48 × (+0.32) = [[−61.8]]
합 **[[−25.1]] kJ/mol** (favorable)` },
        { kind: '숫자', st: 2, q: '예제: ½O₂ + NADH + H⁺ → H₂O + NAD⁺ 의 ΔG°′', a: `O₂ 환원(+0.82): −2 × 96.48 × 0.82 = [[−158.2]]
NADH 산화: −61.8
합 **[[−220.1]] kJ/mol** → ATP(+30.5)를 만들기에 충분` },
        { kind: '숫자', st: 2, q: 'proton 1개가 막을 건너는 자유에너지 (37 °C)', a: `ΔG = RT ln(c2/c1) + ZFΔV
R = 8.32 × 10⁻³ kJ/(mol·K), T = [[310]] K, ΔpH [[1.4]], Z = +1, F = 96.48, ΔV = [[0.14]] V
→ **[[21.8]] kJ/mol**
주의: 21.8이 나오려면 ln(c2/c1) = 2.303 × 1.4 ≈ 3.22 (첫 항 8.3 + 둘째 항 13.5). 1.4를 그대로 넣으면 17.1` },
        { kind: '숫자', st: 2, q: '응용: H⁺ 5개, 37 °C → 이론상 ATP 몇 개? 4 °C 개구리라면?', a: `37 °C: 5 × 21.8 / 30.5 ≈ [[3.6]]개
4 °C: T = 277 K → 첫 항만 바뀜: 2.303 × 8.32×10⁻³ × 277 × 1.4 ≈ 7.4, + 13.5 = [[20.9]] kJ/mol → 5 × 20.9 / 30.5 ≈ [[3.4]]개
ATP 1개 ≈ H⁺ 1.4–1.5개분 에너지 (손실을 뺀 이론값)` },
        { kind: '개념', st: 2, q: '사람이 항온동물인 이유 (수업 퀴즈)', a: `ΔG가 [[온도]](K)에 의존 → 체온이 일정해야 얻는 에너지가 일정. 효소도 [[37]] °C에 맞춰져 있음 (1–2 °C만 올라도 문제, 40 °C를 넘으면 위험)` },
      ],
    },
    {
      k: '18.3a', title: '호흡 사슬: 펌프 셋과 연결 하나', en: 'Four complexes of the respiratory chain', src: 'Part I p.5–6',
      lead: '전자는 NADH에서 Complex I → Q → III → cytochrome c → IV → O₂로 흘러요. I, III, IV는 proton pump예요. II는 citric acid cycle과 이어 주는 연결일 뿐 펌프가 아니에요.',
      sims: ['chain'],
      figs: ['etc'],
      traps: ['NADH는 Complex II를 거치지 않아요.', 'Complex IV는 cytochrome c oxidase예요. 슬라이드 Part II의 “cytochrome c oxidoreductase”는 오타예요.'],
      table: {
        title: 'Complex I–V 이름',
        head: ['Complex', '이름', 'H⁺ 펌프'],
        rows: [
          ['I', '[[NADH-Q oxidoreductase]]', '예 (4)'],
          ['II', '[[succinate-Q reductase]]', '[[아니오]]'],
          ['III', '[[Q-cytochrome c oxidoreductase]]', '예 (2)'],
          ['IV', '[[cytochrome c oxidase]]', '예 (4)'],
          ['V', '[[ATP synthase]] (ATPase)', 'H⁺가 들어오며 ATP 합성'],
        ],
        note: 'H⁺ 개수는 NADH 1개 기준, 슬라이드 Part II의 분배(I 4, III 2, IV 4)예요. 교과서는 III 4, IV 2로 세지만 합은 10으로 같아요.',
      },
      cards: [
        { kind: '이름', st: 2, q: 'Complex I–V 풀네임', a: `I [[NADH-Q oxidoreductase]]
II [[succinate-Q reductase]]
III [[Q-cytochrome c oxidoreductase]]
IV [[cytochrome c oxidase]]
V [[ATP synthase]] (= ATPase)` },
        { kind: '그림', st: 2, q: '전자가 가는 두 경로', fig: 'etc', a: `NADH → Complex [[I]] → Q → Complex III → [[cytochrome c]] → Complex IV → O₂
FADH₂(succinate) → Complex [[II]] → Q → III → cytochrome c → IV → O₂
NADH는 Complex II를 거치지 않는다 (교재 그림 오류 퀴즈)` },
        { kind: '개념', st: 2, q: 'proton pump인 것과 아닌 것', a: `pump: Complex [[I]], [[III]], [[IV]]
pump 아님: Complex [[II]]. citric acid cycle과 잇는 physical link` },
        { kind: '이름', st: 1, q: '이동하는 전자 운반체 2개', a: `[[ubiquinone]](coenzyme Q, Q): Complex I · II → III
[[cytochrome c]]: Complex III → IV` },
        { kind: '이름', st: 2, q: 'coenzyme Q의 세 가지 상태', a: `Q ([[ubiquinone]], 완전 산화형) → QH• ([[semiquinone]]. H⁺가 빠지면 Q•⁻ = semiquinone radical anion) → QH₂ ([[ubiquinol]], 완전 환원형)
keto기 [[2]]개 때문에 3단계. 막 속 [[Q pool]]` },
        { kind: '개념', st: 1, q: 'Fe · Cu의 산화 상태 이름', a: `Fe²⁺ [[ferrous]] ⇌ Fe³⁺ [[ferric]] · Cu⁺ [[cuprous]] ⇌ Cu²⁺ [[cupric]]
Fe · Cu 하나는 전자 [[1]]개만 운반` },
      ],
    },
    {
      k: '18.3b', title: 'Complex I과 II: 전자가 들어오는 두 문', en: 'Entry points: Complex I and II', src: 'Part I p.6–7',
      lead: 'NADH의 전자는 Complex I에서 FMN과 Fe-S cluster를 거쳐 Q로 가며 H⁺ 4개를 퍼내요. FADH₂의 전자는 Complex II에서 효소에 붙은 채 Q로 넘어가고 H⁺를 퍼내지 않아요.',
      sims: ['chain:entry'],
      cards: [
        { kind: '반응식', st: 2, q: 'Complex I 반응식과 내부 전자 경로', a: `NADH + Q + [[5]] H⁺(matrix) → NAD⁺ + QH₂ + [[4]] H⁺(cytoplasm)
NADH → [[FMN]](→ FMNH₂, 첫 수용체) → [[Fe-S cluster|Fe-S]]들 → Q → QH₂
Fe-S 3종: single Fe(Cys 4개), 2Fe-2S, 4Fe-4S → 통칭 [Fe-S]` },
        { kind: '개념', st: 2, q: 'Complex II의 특징', a: `citric acid cycle의 [[succinate dehydrogenase]]가 일부
FADH₂는 효소에 붙은 채 전자만 Fe-S → Q → QH₂(ubiquinol)
proton을 [[펌핑하지 않음|펌핑 안 함]]
[[glycerol 3-phosphate dehydrogenase]], [[fatty acyl CoA dehydrogenase]]도 같은 식으로 Q에 전자 공급 (역시 펌핑 X)` },
        { kind: '개념', st: 2, q: 'FADH₂가 NADH보다 ATP를 적게 만드는 이유', a: `FADH₂ 전자는 Complex II(펌프 아님)로 들어가 Complex [[I]]을 건너뜀 → 펌프 III · IV만 거침
H⁺ [[6]]개 vs [[10]]개 → [[1.5]] vs [[2.5]] ATP (에너지 준위도 약간 낮음)` },
      ],
    },
    {
      k: '18.3c', title: 'Complex III와 Q cycle', en: 'Q-cytochrome c oxidoreductase & the Q cycle', src: 'Part I p.7–9',
      lead: 'QH₂는 전자 2개를 나르지만 cytochrome c는 1개만 받아요. Q cycle은 두 전자를 하나씩 나눠 보내면서 proton까지 퍼내는 방법이에요.',
      sims: ['qcycle'],
      figs: ['qcycle'],
      pts: ['Q cycle은 단골이라 별표를 쳐 두라고 했어요. 그림 없이 글만 쓰면 흐름이 안 보여요.'],
      traps: ['순반응식과 결과까지 쓰세요. 결과는 QH₂ 1개 산화, cytochrome c 2개 환원, H⁺ 4개 방출이에요.', 'Qo는 H⁺가 나가는 cytoplasm 쪽이고, Qi는 H⁺를 받는 matrix 쪽이에요.'],
      cards: [
        { kind: '반응식', st: 2, q: 'Complex III 반응식과 구성', a: `QH₂ + 2 cyt c(ox) + 2 H⁺(matrix) → Q + 2 cyt c(red) + [[4]] H⁺(cytoplasm)
cytochrome b (heme [[bL]] = low affinity, heme [[bH]] = high affinity) + cytochrome [[c1]] (heme 1개) → heme 3개
+ [[Rieske center]] (2Fe-2S, QH₂에서 전자를 처음 받음)` },
        { kind: '개념', st: 3, q: 'Q cycle이 필요한 이유', a: `QH₂는 전자 [[2]]개 운반체, cytochrome c는 heme Fe 하나라 전자 [[1]]개만 받음 → 2전자를 1전자씩 나눠 보내면서 proton도 펌핑 (Complex III에서)` },
        { kind: '그림', st: 3, q: 'Q cycle 전반', fig: 'qcycle', a: `첫 QH₂가 [[Qo]] site에 결합 → H⁺ 2개 cytoplasm으로
전자 1: [[Rieske]](2Fe-2S) → [[cytochrome c1]] → cytochrome c (환원되어 Complex IV로 떠남)
전자 2: cytochrome b (heme bL → bH) → [[Qi]] site의 Q → [[semiquinone radical anion]](Q•⁻)
산화된 Q는 Q pool로` },
        { kind: '그림', st: 3, q: 'Q cycle 후반', fig: 'qcycle', a: `두 번째 QH₂가 Qo에 결합 → H⁺ 2개 밖으로
전자 1: Rieske → c1 → [[두 번째 cytochrome c|cytochrome c]]
전자 2: heme b → Qi의 Q•⁻ + matrix H⁺ [[2]]개 → [[QH₂|QH2]] → Q pool로` },
        { kind: '반응식', st: 3, q: 'Q cycle 순반응식과 결과', a: `[[2 QH₂|2 QH2]] + Q + 2 cyt c(ox) + 2 H⁺(matrix) → 2 Q + QH₂ + [[2 cyt c(red)]] + [[4 H⁺|4 H+]](cytoplasm)
결과: QH₂ [[1]]개 산화, cytochrome c [[2]]개 환원, H⁺ [[4]]개 방출 (matrix H⁺ 2개 흡수)` },
      ],
    },
    {
      k: '18.3d', title: 'Complex IV: O₂를 물로', en: 'Cytochrome c oxidase', src: 'Part I p.10–11',
      lead: 'cytochrome c 네 개가 전자를 하나씩 넘겨 O₂ 한 분자를 물 두 분자로 완전히 환원해요. 그 사이 matrix의 H⁺ 8개 중 4개는 물이 되고 4개는 펌핑돼요.',
      sims: ['cox'],
      figs: ['complex4'],
      pts: ['전자 흐름 그림도 시험에 낼 수 있다고 했어요.'],
      cards: [
        { kind: '반응식', st: 2, q: 'Complex IV 반응식', a: `[[4]] cyt c(red) + [[8]] H⁺(matrix) + O₂ → 4 cyt c(ox) + [[2 H₂O|2 H2O]] + 4 H⁺(cytoplasm)
matrix H⁺ 8개 중 4개는 물 생성, 4개는 펌핑 · ΔG = [[−231.8]] kJ/mol` },
        { kind: '이름', st: 2, q: 'Complex IV 구성과 전자 경로', fig: 'complex4', a: `heme A 2개 ([[heme a]], [[heme a3]]) + Cu 3개 ([[CuA/CuA|CuA]] 2개, [[CuB]] 1개)
cytochrome c → CuA/CuA → heme a → heme a3 → CuB → O₂
heme a3–CuB = O₂를 환원하는 [[active center]]` },
        { kind: '그림', st: 2, q: 'Complex IV 메커니즘 4단계', fig: 'complex4', a: `① cytochrome c 2개의 전자로 heme a3(Fe²⁺)와 CuB(Cu⁺) 환원
② O₂ 결합 → Fe–O–O–Cu [[peroxide]] 다리
③ cytochrome c 2개 더 + H⁺ 2개 → O–O 절단 → Fe–OH, Cu–OH
④ H⁺ 2개 더 → [[H₂O|H2O]] 2분자 방출 → 처음(산화형)으로` },
      ],
    },
    {
      k: '18.4a', title: 'Chemiosmotic hypothesis와 그 증명', en: 'A proton gradient powers ATP synthesis', src: 'Part II p.2–3',
      lead: '전자 전달이 퍼낸 proton이 막 사이에 proton-motive force를 만들어요. ATP synthase는 그 힘으로 ATP를 만들어요. 전자전달계와 ATP synthase는 별개 시스템이고, proton-motive force로만 이어져요.',
      sims: ['pmf'],
      figs: ['vesicle'],
      pts: ['실험 설계 문제에서는 chemiosmotic hypothesis, Peter Mitchell, bacteriorhodopsin 같은 이름을 꼭 쓰라고 했어요.'],
      traps: ['vesicle 실험에서는 H⁺를 vesicle 안으로 펌핑하고, ATP는 바깥에서 생겨요. mitochondria와 방향이 반대예요.', '대조군 4개: 빛 OFF, bacteriorhodopsin 빼기, ATP synthase 빼기, uncoupler.'],
      cards: [
        { kind: '개념', st: 3, q: 'chemiosmotic hypothesis (Peter Mitchell)', a: `① NADH 산화(전자 전달)로 H⁺를 matrix → 밖으로 펌핑
② [[proton gradient]] = [[proton-motive force]] 형성
③ [[ATP synthase]]가 이 힘으로 ADP + Pi → ATP
전자전달계와 ATP synthase는 별개 시스템이고 proton-motive force로만 연결된다` },
        { kind: '숫자', st: 2, q: 'proton-motive force의 구성', a: `Δp = [[ΔpH|dpH]] (chemical gradient: 바깥이 산성) + [[ΔΨ|dpsi]] (charge gradient: 바깥이 +)
바깥 pH [[1.4]] 낮음, 막전위 [[0.14]] V → H⁺ 1개당 21.8 kJ/mol` },
        { kind: '그림', st: 3, q: 'chemiosmotic hypothesis 입증 실험 (Racker & Stoeckenius)', fig: 'vesicle', a: `proton pump: [[bacteriorhodopsin]] ([[halobacteria]] 막단백질, 빛을 받으면 H⁺ 펌핑)
ATP synthase: 소 심장 mitochondria에서 정제
막: [[synthetic vesicle]]
→ 빛을 쪼이면 ATP 생성
방향: H⁺를 vesicle [[안]]으로 펌핑 → ATP synthase로 나오며 [[바깥]]에서 ATP (mitochondria와 반대)
결론: 전자전달계 없이 proton gradient만으로 ATP 합성 → 둘은 proton-motive force로만 연결` },
        { kind: '개념', st: 2, q: '“실험을 설계하라” 답안 틀 (+대조군)', a: `필요 3요소: [[proton pump]] + [[ATP synthase]] + 닫힌 막(vesicle)
처리: 빛 ON → ATP 측정
대조군(+α): 빛 OFF / bacteriorhodopsin 빼기 / ATP synthase 빼기 / [[uncoupler]](2,4-dinitrophenol)로 gradient 없애기 → 모두 ATP 없음
→ ATP의 원인이 proton gradient임을 증명` },
      ],
    },
    {
      k: '18.4b', title: 'ATP synthase: 세상에서 가장 작은 모터', en: 'ATP synthase & rotational catalysis', src: 'Part II p.3–8',
      lead: 'H⁺가 F0의 c ring을 돌리면 가운데 γ가 같이 돌며 F1의 β subunit 셋을 L → T → O로 차례로 바꿔요. proton flow는 ATP를 만드는 일과 꽉 붙은 ATP를 떼어내는 일을 함께 해요.',
      sims: ['atp'],
      figs: ['atpsynthase', 'lto'],
      pts: ['proton flow의 역할을 “합성”만 쓰면 50점이에요. release까지 쓰세요.', 'oxidative phosphorylation을 전자전달계만 쓰면 반점이에요. ATP synthase까지 써야 해요.'],
      traps: ['F0 = a subunit + c ring. b2는 바깥 기둥(exterior column)이에요.', 'stator에 γ는 없어요. γ는 rotor예요.', 'γ는 matrix 쪽에서 볼 때 반시계 방향이에요. 슬라이드의 c ring ‘시계 방향’은 intermembrane space 쪽에서 본 것이라 같은 회전이에요.'],
      cards: [
        { kind: '이름', st: 2, q: 'ATP synthase 구조', fig: 'atpsynthase', a: `[[F0]] (proton-conducting unit, 막에 박힘): [[c ring]] (c subunit 10–14개) + [[a subunit]] (+ b2)
[[F1]] (catalytic unit, matrix로 돌출): α3β3γδε 5종. α3β3 hexamer ring, 촉매는 [[β]]만
γ · ε = central stalk (F0–F1 연결, [[γ]]가 α3β3의 대칭을 깸)
a · b2 · δ = exterior column` },
        { kind: '이름', st: 2, q: 'rotor와 stator', a: `[[rotor]] (회전): c ring + [[γ]] + [[ε]]
[[stator]] (고정): α3β3, δ, a, b2` },
        { kind: '개념', st: 3, q: 'proton flow의 역할 2가지', a: `① ATP [[합성]]을 구동
② 촉매부위에 꽉 붙은 ATP를 떼어내 방출 ([[release]])
근거: [[H₂¹⁸O|H218O]] 실험. proton-motive force가 없어도 촉매부위에서 ATP가 잠깐 생겼다 다시 가수분해(¹⁸O-Pi) → ATP와 ADP가 촉매부위에서 평형, 그러나 proton flow 없이는 ATP가 떠나지 않음` },
        { kind: '그림', st: 3, q: 'binding-change mechanism', fig: 'lto', a: `β subunit 3개가 각각 L / T / O
[[L]] (loose): ADP + Pi 결합
[[T]] (tight): ADP + Pi → ATP 합성, 꽉 잡음
[[O]] (open): ATP 방출, 새 ADP + Pi 받음
γ가 [[반시계]] 방향 [[120]]°씩 돌 때마다 L → T → O → L, 한 바퀴(360°)에 ATP [[3]]개` },
        { kind: '그림', st: 2, q: 'γ 회전을 보여 준 실험', a: `β에 [[His-tag|polyhistidine tag]] → α3β3γ를 [[Ni|nickel]] 코팅 유리에 고정 → γ에 형광 [[actin filament]] 부착 → ATP 공급(가수분해가 거꾸로 회전을 구동) → 현미경으로 actin이 도는 것 관찰
세계에서 가장 작은 molecular motor` },
        { kind: '그림', st: 2, q: 'F0에서 H⁺가 지나가는 길', fig: 'atpsynthase', a: `[[a subunit]]에 반쪽 channel 2개 (cytoplasm 쪽, matrix 쪽). 서로 연결 안 됨
H⁺가 cytoplasmic half-channel로 들어와 c subunit의 [[aspartate]]에 결합 → c ring 회전 (시계 방향) → 거의 한 바퀴 돈 뒤 [[matrix half-channel]]로 H⁺ 방출
두 channel이 이어져 있으면 proton-motive force가 그냥 새어 나감. H⁺ 약 [[3]]개당 ATP 1개` },
        { kind: '개념', st: 3, q: 'oxidative phosphorylation vs electron transport chain', a: `[[electron transport chain]] (respiratory chain): NADH · FADH₂ → O₂ 전자 전달 + proton pumping까지
[[oxidative phosphorylation]]: 위 + proton gradient + [[ATP synthase]]의 ATP 합성까지 (전자전달계 ⊂ oxidative phosphorylation)` },
      ],
    },
    {
      k: '18.5', title: '셔틀: 막을 건너는 전자와 ATP', en: 'Shuttles across the inner membrane', src: 'Part II p.8–10',
      lead: '안쪽 막은 NADH와 ATP를 그냥 통과시키지 않아요. 세포질 NADH는 전자만 셔틀로 들여보내고, ATP와 ADP는 translocase가 맞바꿔요.',
      sims: ['shuttle'],
      figs: ['g3pshuttle'],
      traps: ['셔틀 문제의 답은 ATP 수(2.5 / 1.5)까지 쓰세요.'],
      cards: [
        { kind: '개념', st: 2, q: 'glycerol 3-phosphate shuttle', fig: 'g3pshuttle', a: `세포질: NADH + [[dihydroxyacetone phosphate]] → [[glycerol 3-phosphate]] + NAD⁺ (glycerol 3-phosphate dehydrogenase)
내막: glycerol 3-phosphate + E-FAD → dihydroxyacetone phosphate + E-FADH₂ (mitochondrial glycerol 3-phosphate dehydrogenase) → E-FADH₂ + Q → E-FAD + QH₂ → Complex III
물질이 아니라 [[전자]]만 들어감, Complex I을 건너뜀 → 세포질 NADH는 [[1.5]] ATP` },
        { kind: '개념', st: 1, q: 'malate–aspartate shuttle (심장 · 간)', a: `세포질: oxaloacetate + NADH → [[malate]] (malate dehydrogenase) → [[malate–α-ketoglutarate|malate-alpha-ketoglutarate]] 수송체로 matrix로
matrix: malate + NAD⁺ → oxaloacetate + NADH
oxaloacetate는 못 나감 → glutamate와 아미노기 교환 → [[aspartate]] + α-ketoglutarate → aspartate가 나가 세포질에서 다시 oxaloacetate
결론: 바깥 NADH의 전자를 안의 NAD⁺로 → [[2.5]] ATP` },
        { kind: '반응식', st: 1, q: 'ATP-ADP translocase', a: `[[ADP³⁻|ADP3-]](cytoplasm) + [[ATP⁴⁻|ATP4-]](matrix) → ADP³⁻(matrix) + ATP⁴⁻(cytoplasm)
반대 방향으로 짝지어 이동, 에너지 필요. 안 되면 근육 · 심장이 ATP를 못 씀. mitochondria transporter는 [[40]]종 이상` },
      ],
    },
    {
      k: '18.6a', title: 'glucose 하나에 ATP 30개', en: 'ATP yield: 30, not 36', src: 'Part II p.11–13',
      lead: 'NADH 1개는 H⁺ 10개를 퍼내지만 ATP 수송과 물질 수송에 비용이 들어 2.5 ATP가 돼요. 이 비용을 반영한 값이 30이고, 무시한 옛 값이 36이에요.',
      sims: ['yield'],
      pts: ['36개라고 쓰면 안 된다고 강하게 강조했어요. 표와 계산식을 둘 다 쓰세요.'],
      traps: ['세포질 NADH는 Complex I을 건너뛰어 1.5 ATP예요.', '36 − 30 = 셔틀과 수송 비용이에요.'],
      table: {
        title: 'glucose 1분자 → ATP (현재 계산)',
        head: ['경로', 'substrate-level', 'oxidative phosphorylation', '합'],
        rows: [
          ['glycolysis', '2 ATP', '2 NADH × 1.5 = [[3]]', '[[5]]'],
          ['pyruvate → acetyl CoA', '', '2 NADH × 2.5 = [[5]]', '5'],
          ['citric acid cycle', '2 ATP (GTP)', '6 NADH = [[15]] · 2 FADH₂ = [[3]]', '[[20]]'],
          ['합', '[[4]]', '[[26]]', '[[30]]'],
        ],
      },
      cards: [
        { kind: '숫자', st: 3, q: 'NADH 1개 → 2.5 ATP 계산 (슬라이드)', a: `H⁺ [[10]]개 펌핑 (Complex I 4 + III 2 + IV 4)
− ATP 내보내는 데 H⁺ [[1]]개 → 9개
÷ H⁺ [[3]]개당 ATP 1개 → 3 ATP
− pyruvate · Pi · ADP 수송에 [[0.5]] ATP → **2.5 ATP**` },
        { kind: '숫자', st: 3, q: 'FADH₂ 1.5 ATP, 세포질 NADH 1.5 ATP 계산', a: `FADH₂: H⁺ [[6]]개 (III 2 + IV 4) → 2 ATP − 0.5 = **[[1.5]]**
glycolysis의 NADH: [[glycerol 3-phosphate shuttle]]로 들어오며 1 ATP 손실 → **1.5**` },
        { kind: '숫자', st: 3, q: 'glucose 1분자 → 30 ATP 표', a: `glycolysis: 2 ATP + 2 NADH(× 1.5 = 3) → [[5]]
pyruvate → acetyl CoA: 2 NADH(× 2.5) → [[5]]
citric acid cycle: 2 ATP(GTP) + 6 NADH(15) + 2 FADH₂(3) → [[20]]
합 **30** = substrate-level [[4]] + oxidative phosphorylation [[26]]` },
        { kind: '숫자', st: 3, q: '옛날 36 ATP 계산과 30과의 차이', a: `옛 기준 NADH [[3]], FADH₂ [[2]], 세포질 NADH 2 (수송 비용 무시)
glycolysis 2 + 4 = 6 · acetyl CoA 6 · citric acid cycle 2 + 18 + 4 = 24 → 4 + 32 = [[36]]
차이 6 = matrix NADH 8개 × 0.5 + FADH₂ 2개 × 0.5 + 세포질 NADH 2개 × 0.5 → [[셔틀 · 수송 비용]] 반영` },
      ],
    },
    {
      k: '18.6b', title: 'ATP 수요가 호흡을 조절한다', en: 'Respiratory control, uncoupling, inhibitors', src: 'Part II p.13–16',
      lead: '전자 전달과 ATP 합성은 단단히 짝지어져 있어서, ADP가 있어야 전자가 흘러요. 짝을 일부러 풀면 열이 나고(UCP-1), 단계마다 막는 저해제가 있어요.',
      sims: ['o2el'],
      figs: ['respcontrol'],
      pts: ['숨을 못 쉬면 왜 죽는지는 “굉장히 좋은 시험 문제거리”라고 했어요.', 'O₂ 소비 그래프를 주고 설명하라고 하면 설명할 수 있어야 한다고 했어요.'],
      traps: ['respiratory control은 “멈춤”이 아니라 “느려짐”이에요.', 'UCP-1은 fatty acid가 활성화해요.', '저해제 철자: DCCD(dicyclohexylcarbodiimide), bongkrekic acid.'],
      cards: [
        { kind: '그림', st: 3, q: 'respiratory control 그래프 해석', fig: 'respcontrol', a: `x축 시간, y축 O₂ 소비량. [[ADP]]를 넣으면 기울기 급증 → ADP가 다 ATP가 되면 다시 완만
ADP↑ → ATP synthase가 H⁺를 들여보냄 → gradient 소모 → 전자전달계 가속(O₂ 소비↑) → NADH · FADH₂ 소비 → NAD⁺ · FAD 공급 → citric acid cycle 가속
ADP↓ → 반대로 둘 다 [[느려짐]]
결론: oxidative phosphorylation 속도는 [[ATP 수요|ADP 농도]](ADP 농도)가 결정` },
        { kind: '개념', st: 1, q: 'energy charge가 연료 사용을 조절하는 방식', a: `ATP 합성(ADP + Pi → ATP)이 NADH · FADH₂ → O₂ [[전자 흐름]]을 통제하고, [[NAD⁺ · FAD|NAD+ FAD]] 가용성이 citric acid cycle 속도를 통제` },
        { kind: '이름', st: 2, q: 'brown adipose tissue와 UCP-1', a: `[[nonshivering thermogenesis]]. BAT에는 mitochondria가 많고 [[uncoupling protein 1|UCP-1]] (UCP-1, [[thermogenin]])이 많음
UCP-1이 H⁺를 ATP synthase 대신 matrix로 되돌림 → gradient 에너지가 [[열]]로 → ATP synthase는 작동 안 함
[[fatty acid]]가 UCP-1을 활성화, 추우면 활성 (떨기 = shivering thermogenesis)` },
        { kind: '이름', st: 2, q: 'oxidative phosphorylation 저해제', a: `Complex I: [[rotenone]], [[amytal]]
Complex III: [[antimycin A]]
Complex IV: [[cyanide]](CN⁻), [[azide]](N₃⁻), [[carbon monoxide]](CO)
ATP synthase: [[dicyclohexylcarbodiimide|DCCD]](DCCD)
uncoupler: [[2,4-dinitrophenol|DNP]](DNP)
ATP-ADP translocase: [[atractyloside]], [[bongkrekic acid]]` },
        { kind: '개념', st: 1, q: 'CO 중독의 생화학', a: `CO가 혈액에 녹아 mitochondria까지 → Complex [[IV]]에서 O₂로의 전자 전달 차단 → 전자전달계 · ATP 생산 중단 → 세포 사망. CO₂처럼 배출되지 않고 쌓임` },
        { kind: '개념', st: 2, q: 'proton gradient로 할 수 있는 일', a: `[[ATP 합성]] · [[active transport]] · heat production (UCP-1) · [[flagellar rotation]] (세균 편모) · NADPH 합성
생체 에너지의 근원은 proton gradient` },
        { kind: '개념', st: 3, q: 'O₂가 쓰이는 곳 두 군데 (수업)', a: `① [[citric acid cycle]]: acetyl의 탄소를 CO₂로 산화
② 전자전달계 [[Complex IV]]: 최종 전자수용체 → H₂O
교과서: O₂를 직접 쓰는 곳은 Complex IV뿐, citric acid cycle은 NAD⁺ · FAD 재생 때문에 간접적으로 의존` },
        { kind: '개념', st: 3, q: '숨을 못 쉬면 왜 죽나', a: `O₂ 없음 → Complex [[IV]]에 최종 전자수용체 없음 → 전자 흐름 정지 → proton pumping 중단 → proton-motive force 소실 → [[ATP synthase]] 정지 (glucose당 30 중 [[26]] ATP 상실)
NADH · FADH₂가 쌓이고 [[NAD⁺ · FAD|NAD+ FAD]] 재생 안 됨 → PDH · citric acid cycle 정지
[[glycolysis]](2 ATP, lactate 축적)만 남음 → ATP 부족 → [[심장]] 근육 수축 불가 → 심장 정지 → 사망` },
      ],
    },
  ],
};

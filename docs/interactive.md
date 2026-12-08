# 직접 해 보는 개념 (반응형 그림) 계획

정해진 단계를 ‘다음’으로 넘기는 그림 대신, 학생이 직접 움직여 보고 결과가 바뀌는 것을 보는 그림을 단원마다 만든다.
움직이는 것은 시험에 나오는 인과(무엇을 바꾸면 무엇이 달라지는지)여야 한다. 눈요기 애니메이션, 정답을 그대로 보여 주는 장식은 만들지 않는다.

## 원칙

1. 손으로 바꾸는 것(변수) 하나와, 그 결과로 달라지는 것(관찰) 하나 이상이 분명해야 한다. 예: γ 각도 → β 세 개의 L, T, O와 결합한 물질.
2. 틀린 순서는 막는다. 예: ADP가 없으면 ATP synthase가 돌지 않고, primer 없이는 polymerase가 시작하지 못한다. 막힐 때는 이유를 한 줄로 쓴다.
3. 숫자는 계산해서 보여 준다(H⁺ 수, ATP 수, ΔG). 수업과 슬라이드 기준을 쓰고, 교과서와 다르면 ‘고증 메모’에 적는다.
4. 모든 조작은 마우스, 손가락, 키보드로 된다. 움직임 줄이기를 켜면 자동 재생은 멈춘 채로 둔다.
5. 그림 백지 재현(빈칸)은 그대로 둔다. 절 안의 순서는 개념 먼저: 설명 → 단계별 그림 → 수업 포인트 → 함정 → 표 → 직접 해 보는 그림 → 카드(2026-11-30, 사용자: “개념이 먼저 나오고 직접 해보던지 문제를 풀던지 해야지”).

## 그림 한 장의 틀

학생이 무엇을 봐야 할지 바로 알도록 모든 그림이 같은 순서를 따른다(`js/sim/kit.js`의 `card()`, 순서는 css의 `order`가 정한다).

1. **해 볼 것**: 무엇을 누르고 무엇을 볼지 한 문장(`lead`).
2. **그림**: 누를 것은 되도록 그림 안에 둔다(효소, 분자, 상자).
3. **방금 일어난 일**: 그림 바로 아래 한두 문장(`say`). 긴 설명은 쓰지 않는다.
4. **숫자 칸**: 작게, 4개까지(`tally`). 그림과 같은 내용을 되풀이하면 뺀다.
5. **주요 버튼 2–3개**(`ctl`)와 ‘처음으로’(오른쪽 끝). 나머지 버튼, 슬라이더, 저해제 같은 것은 접힌 **더 해 보기**(`more`)에 둔다.
6. **고증 메모**: 수업과 교과서의 차이, 그림용으로 정한 숫자, 긴 설명.

## 고증 기준

- 1순위: 강의 슬라이드(프로젝트의 PDF)와 수업 녹음. 2순위: Stryer *Biochemistry* 9판. 3순위: 원 논문.
- 슬라이드와 교과서가 다르면 답안은 수업 기준으로 쓰고, 화면의 ‘고증 메모’에 둘 다 적는다.

## 목록 (★ = 지금 있음)

### 18 산화적 인산화
- ★ 18.1 전자 2개의 에너지 장부 (`yield:one`): NADH와 FADH₂를 바꾸면 ΔG°′(−220.1, −200.7), H⁺ gradient(10 × 21.8, 6 × 21.8), ATP에 담긴 것(2.5 × 30.5, 1.5 × 30.5), 열로 흩어지는 몫과 효율. 세포 안 ΔG(ATP) 약 +50으로 바꾸기.
- ★ 18.2 환원전위 사다리 (`redox`): 주는 짝과 받는 짝을 누르면 ΔE°′ = 받는 쪽 − 주는 쪽, ΔG°′ = −nFΔE°′를 반쪽 반응으로 나눠 계산. reductant와 oxidant 표시. 수업 예제 두 개(−25.1, −220.1).
- ★ 18.2 H⁺ 하나의 ΔG (`redox:hplus`): ΔpH, ΔΨ, 온도, H⁺ 수 → 농도 항과 전기 항, 21.8 kJ/mol, ATP분. 2.303 함정(17.1), 4 °C 개구리(20.9, 3.4).
- ★ 18.3a, 18.3b 호흡 사슬 (`chain`, `chain:entry`): NADH와 succinate를 켜면 운반체의 환원 정도가 막대로. rotenone, antimycin A, cyanide를 켜면 막힌 곳 앞은 환원, 뒤는 산화(crossover). rotenone을 succinate로 우회. 전자 2개에 H⁺ 10과 6.
- ★ 18.3c Q cycle (`qcycle`): QH₂를 Qo에, Q를 Qi에 놓고 전자를 Rieske와 heme bL로 하나씩. 순서를 어기면 막고 이유. 두 번 돌면 cytochrome c 2, H⁺ 4, matrix H⁺ 2, 알짜 QH₂ 1. antimycin A.
- ★ 18.3d Complex IV (`cox`): cytochrome c의 전자를 하나씩, 알맞은 때에 O₂. 수업의 네 단계(Fe²⁺와 Cu⁺, peroxide 다리, Fe–OH와 Cu–OH, 물 2분자). cyanide와 CO.
- ★ 18.4a vesicle 실험 (`pmf`): bacteriorhodopsin, ATP synthase, 닫힌 막, ADP + Pᵢ, 빛, uncoupler를 넣고 빼며 10초 실험. 처리군과 대조군 4개 기록표.
- ★ 18.4b ATP synthase (`atp`): γ를 잡고 돌린다. γ의 튀어나온 쪽을 마주한 β가 T, 평평한 쪽이 L, 들어간 쪽이 O(슬라이드 그림과 10월 5일 수업). 앞으로(반시계) 돌리면 L→T에서 ATP ⇌ ADP + Pᵢ, T→O에서 ATP release, 빈 O가 ADP + Pᵢ를 받아야 L로 닫힘. 각도를 따라 모양과 결합 세기가 이어서 바뀜(10월 7일 수업: 부드럽게 돈다). c ring 8, 10, 14칸이 함께 돌아 한 칸에 H⁺ 하나. 거꾸로 돌리면 ATP 가수분해로 H⁺를 퍼냄. ADP + Pᵢ, oligomycin, DNP를 켜고 끔. 결정 구조와 다른 점(볼록한 쪽은 열린 βE)은 고증 메모에.
- ★ 18.5 셔틀 (`shuttle`): glycerol 3-phosphate shuttle(1.5)과 malate–aspartate shuttle(2.5)의 효소와 수송체를 순서대로. ATP-ADP translocase를 atractyloside로 막기.
- ★ 18.6a glucose 하나의 ATP (`yield`): 현재 기준과 옛 기준, 셔틀을 바꾸면 표와 막대가 다시 계산(30, 32, 36, 38). UCP-1처럼 H⁺가 새면 열로.
- ★ 18.6b 산소 전극 (`o2el`): mitochondria, 기질, ADP, rotenone, oligomycin, atractyloside, DNP, cyanide를 아무 순서로 넣으며 O₂ 곡선. state 3과 state 4, P/O, RCR.

### 19 광합성의 명반응
- ★ 19.0 광합성의 재료 (`tracer`): 물의 O, CO₂의 O, CO₂의 C 중 하나를 표지하고 빛을 비추면 O₂의 산소 12개는 모두 물에서, 당의 탄소는 CO₂에서. 원자를 따라가는 식(6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 O₂ + 6 H₂O)은 고증 메모에.
- ★ 19.1 엽록체와 mitochondria (`organelle`): 층을 누르면 이름과 하는 일, 짝이 되는 층(matrix와 stroma, intermembrane space와 lumen)이 같이 켜짐. H⁺ 흐름을 켜면 두 막의 펌프 방향과 ATP가 생기는 쪽이 보임.
- ★ 19.2a, 19.6 빛 흡수와 resonance energy transfer (`antenna`, `antenna:sep`): 파장을 바꿔 빛을 쏘면 흡수 스펙트럼대로 색소가 들뜨고, 에너지가 긴 파장 쪽(낮은 에너지)으로만 넘어가 reaction center에서 charge separation. reaction center나 accessory pigment를 빼면 무엇이 달라지는지.
- ★ 19.2b 세균 reaction center (`bactrc`): photon으로 전자를 한 바퀴(cyclic) 돌림, QB에 전자 2개와 H⁺ 2개, bc1에서 H⁺를 막 밖으로. QA를 빼면 전자가 P960⁺로 되돌아가(recombination) 에너지가 열로 흩어지고, antimycin A면 Q pool이 환원된 채로 쌓임.
- ★ 19.3a–19.4c, 19.5c Z scheme (`zscheme`, `zscheme:two`, `zscheme:ps2`, `zscheme:bf`, `zscheme:ps1`, `zscheme:count`): PS II, PS I에 photon을 넣어 전자를 E°′ 위로 올림. P680이나 P700이 이미 산화돼 있거나 받을 곳이 차 있으면 빛을 써도 소용없음. cytochrome bf에서 H⁺, FNR에서 NADPH. NADP⁺를 끄면 cyclic, diuron이면 QB가 막힘. photon 8개 → O₂ 1, NADPH 2, lumen H⁺ 12, ATP 약 3.
- ★ 19.3c Mn center (`mn`): 섬광마다 S0 → S4, 산화 상태(Figure 19.16)가 바뀌고 네 번째 산화 뒤 O₂. 어둠에 둔 엽록체는 S1에서 시작해 세 번째 섬광에 O₂가 가장 많음(Kok 모델, 빗나감 10%).
- ★ 19.5a Jagendorf (`jagendorf`): pH 4에 담가 두기 → pH 8로 재빨리 옮기기를 손으로. 담그지 않거나, ADP + Pᵢ를 빼거나, uncoupler를 넣으면 ATP 없음. ΔpH가 2보다 작으면 ATP가 생기지 않음.
- ★ 19.5b 두 ATP synthase 비교 (`organelle:flow`), 19.6 thylakoid 배치 (`arrange`): 부품을 골라 grana(겹친 곳)와 stroma lamellae(stroma에 닿는 곳)에 놓으면 맞는 자리와 이유.

### 20 Calvin cycle과 pentose phosphate pathway
- ★ 20.0 light reaction과 dark reaction (`nadph`): 빛을 끄면 thylakoid가 ATP와 NADPH를 더 만들지 못하고, Calvin cycle은 남은 것을 다 쓰면 멈춤(CO₂ 하나에 ATP 3, NADPH 2). 반응 8개를 NADH와 NADPH로 나누기.
- ★ 20.1a Calvin cycle 3단계 (`cstage`): 빛이나 CO₂를 끊거나 단계를 하나씩 막으면 ribulose 1,5-bisphosphate와 3-phosphoglycerate의 양이 그래프로 바뀜. 빛을 끄면 RuBP ↓ 3-PG ↑, CO₂를 끊으면 RuBP ↑ 3-PG ↓(Calvin 연구진의 실험). 먼저 예상해 보기.
- ★ 20.1b, 20.1c rubisco (`rubisco`, `rubisco:pr`): 온도, CO₂, O₂ → 산소화 비율(vc/vo = S × [CO₂]/[O₂])과 광호흡으로 잃는 CO₂. Mg²⁺와 carbamate를 끄면 일하지 않음.
- ★ 20.1d Calvin cycle과 gluconeogenesis (`gluco`): 줄을 누르면 두 길이 그 단계까지 흐르며 hexose 하나의 비용을 셈(CO₂ 6, ATP 12 + 재생 6, NADPH 12 vs ATP 4, GTP 2, NADH 2). 같은 효소 단계, GAPDH의 NADPH와 NADH, Calvin cycle만의 재생 고리.
- ★ 20.1e, 20.1f Calvin cycle 탄소 장부 (`calvin`, `calvin:count`): 효소를 하나씩 눌러 CO₂ 고정, 환원, 재생. 재료가 없으면 필요한 것을 알려 줌. transketolase는 탄소 2개, aldolase는 3개를 옮기는 것이 동그라미로 보임. 한 바퀴: CO₂ 3, ATP 9, NADPH 6, triose phosphate 1.
- ★ 20.2 C4 (`rubisco:c4`): C3 잎과 C4 잎을 바꿔 온도를 올리며 산소화 비율 비교, hexose 하나에 ATP 18과 24(교과서 30).
- ★ 20.3 pentose phosphate pathway (`ppp`): NADPH와 ribose 5-phosphate의 수요, ATP가 필요한지를 바꾸면 흐름이 네 mode의 합으로 정해짐. 화살표 굵기와 방향, 전체식, 탄소 장부. mode 버튼은 교과서 식 그대로.
- ★ 20.4 광합성 전체 계산 (`budget`): glucose 수, C4 잎, H⁺와 ATP 비(수업 4, c ring 14)를 바꾸면 photon(48, C4 60, c ring 14면 54), O₂, H₂O, ATP, NADPH를 계산. 각 부분 그림으로 가는 칸.

### 24 아미노산 생합성
- ★ 24.0 세 문제 (`three`): 질소 고정, 당 분해 중간물질, feedback inhibition을 하나씩 끄면 NH₄⁺, 탄소 뼈대, 아미노산, ATP 만들기가 어떻게 되는지(모형).
- ★ 24.1a nitrogenase (`nitro`): ferredoxin의 전자를 하나씩 보냄. 전자 하나에 ATP 2개, N₂ 하나에 전자 8개, 전자 4개가 모이면 N₂가 앉으며 H₂가 나감. ATP를 빼면 전자가 reductase에서 멈추고 에너지 그림에서 activation barrier만 높아짐(ΔG는 그대로). O₂를 넣으면 전자가 새고 효소가 망가짐.
- ★ 24.1b NH₄⁺ 동화 (`nh4`): glutamate dehydrogenase, glutamine synthetase, glutamate synthase를 눌러 반응식 비교(ATP, glutamate 수). NH₄⁺ 농도 슬라이더로 두 Km(1 mM, 0.1 mM)에 따른 속도와 세포가 쓰는 길의 비율.
- ★ 24.2a 6 family (`families`): 전구물질과 아미노산, 사람 기준 essential, glycolysis, pentose phosphate pathway, citric acid cycle을 끄면 잃는 family, 맞혀 보기.
- ★ 24.2b transamination (`transam`): PLP ⇌ PMP ping-pong, 순서가 바뀌면 막음. asparagine과 glutamine은 ATP로 먼저 활성화(acyl-adenylate, acyl-phosphate).
- ★ 24.2c, 24.2d, 24.2g, 24.2h 경로 잇기 (`path:arg`, `path:ser`, `path:aro`, `path:trp`): 단계마다 필요한 것을 골라 넣고, 원자(탄소, 질소, 황)의 출처를 색으로 따라감. 갈림길(proline과 arginine, glycine과 cysteine, phenylalanine과 tyrosine).
- ★ 24.2e THF 사다리 (`thf`): one-carbon을 받고(serine, formate, histidine), 산화 상태를 바꾸고(NADPH, NADP⁺), 넘김(homocysteine). CO₂까지 산화하면 biotin, methyl을 되돌리면 methyl trap.
- ★ 24.2f activated methyl cycle (`methyl`): serine의 탄소 하나를 THF → methionine → S-adenosylmethionine → acceptor까지 따라감. cysteine 쪽(cystathionine)으로 빠지기.
- ★ 24.3 feedback inhibition (`feedback`): 선형 경로, threonine deaminase(억제와 활성화), aspartokinase(도메인 셋과 효소 하나 비교), glutamine synthetase(누적 억제). 산물을 쓰는 양을 바꾸면 농도와 효소 활성이 따라옴(모형).
- ★ 24.4 아미노산에서 만드는 분자 (`derived`): 아미노산을 누르면 만드는 분자, heme 짓기(glycine 8, succinyl CoA 8).

### 28 DNA 복제, 수선, 재조합
- ★ 28.0 정확도 3단계 (`fidelity`): 생물(E. coli, 사람, RNA virus)과 proofreading, mismatch repair를 바꾸면 염기 하나당 오류율(10⁻³–10⁻⁴ → 10⁻⁶–10⁻⁷ → 10⁻⁹–10⁻¹⁰)과 복제 한 번의 오류 수가 다시 계산됨.
- ★ 28.1a, 28.1b DNA polymerase (`poly`, `poly:primer`): template를 보고 dNTP를 3′ 끝에. 틀리면 proofreading이 뗌, 5′ 끝에 붙이기는 막고 ΔG로 이유. primer가 없으면 시작 못 함 → primase가 RNA primer.
- ★ 28.1c, 28.3a replication fork (`fork`, `fork:pol`): helicase를 끌거나 자동으로 진행. leading strand는 이어서, lagging strand는 Okazaki fragment. topoisomerase, SSB, primase, Pol III, Pol I, ligase를 끄면 꼬임, ssDNA 끊김, primer, nick이 쌓임.
- ★ 28.1d theta vs rolling circle (`rcr`): theta는 bubble의 fork 2개가 반대 방향으로, 한 바퀴에 DNA 2개. rolling circle은 nick 한 곳에서 굴리며 바퀴마다 copy 하나. 오류를 넣으면 theta는 template로 고치고, rolling circle은 single strand라 copy에 남음.
- ★ 28.2 topoisomerase (`topo`): 3 kb plasmid의 Lk = Tw + Wr. Topo I(한 가닥, Lk ±1, 에너지 필요 없음), Topo II(두 가닥, ATP, Lk −2), helicase로 풀면 Wr가 늘어남. supercoil 하나 더 넣는 에너지 약 30 kJ/mol.
- ★ 28.3b DNA polymerase I, II, III (`pols`): 틀린 염기 고치기와 RNA primer 지우기를 효소에 맡김. 셋 다 3′ → 5′ exonuclease로 proofreading, primer는 5′ → 3′ exonuclease가 있는 Pol I만, 마지막 nick은 DNA ligase.
- ★ 28.3c helicase 실험 (`gel`): substrate만, DnaB만, ATP만, DnaB + ATP 네 lane으로 gel을 돌림. ³²P만 보면 DnaB + ATP lane에만 아래쪽 product. ‘모든 DNA가 보인다면’(가정)으로 긴 DNA가 표지가 없어 안 보였다는 것을 확인.
- ★ 28.4 repair (`repair`): 합성 중 mismatch(proofreading), thymine dimer(UvrABC → Pol I → ligase), uracil(base excision repair)을 효소 순서대로.
- ★ 28.5a recombination 종류 (`recomb`): single crossover(끝이 바뀜), double crossover(가운데만), direct repeats(사이 구간이 고리로 빠짐), inverted repeats(사이 구간이 뒤집힘)를 유전자 표지로 읽기.
- ★ 28.5b recombination (`holliday`): RecBCD → RecA strand invasion → Holliday junction → branch migration(끌기, RuvB ATP) → RuvC가 어느 가닥을 자르느냐에 따라 crossover와 noncrossover.

### 15 대사의 기본 개념
- ★ 15.1 짝지은 반응 (`couple`): A ⇌ B + C(+21)에 B ⇌ D(−34)를 붙이면 −13, A ⇌ B(+16.7)에 ATP를 붙이면 −13.8, glucose 인산화(+13.8)는 −16.7. 생성물/반응물 비율을 바꾸면 ΔG = ΔG°′ + RT ln Q(10배마다 5.71 kJ/mol).
- ★ 15.2 phosphoryl-transfer potential (`phos`): 인산을 줄 화합물과 받을 쪽을 눌러 ΔG°′(예: phosphoenolpyruvate → ADP −31.4).
- ★ 15.2 운동할 때 ATP (`phos:run`): 저장 ATP, creatine phosphate, 무산소, 유산소가 차례로. 강도와 산소를 바꾸면 lactate와 지치는 시점이 바뀜.
- ★ 15.3 탄소 연료의 산화 (`oxstate`): methane에서 CO₂까지 산화수와 완전 산화 ΔG°′(−820 → 0), 지방과 탄수화물의 산화 정도, 산화 에너지를 ATP로 옮기는 두 길.
- ★ 15.4 대사의 모티프 (`motif`): 반응 카드를 여섯 유형으로 나누기. 틀린 카드는 맨 뒤로.

### 16 Glycolysis와 gluconeogenesis
- ★ 16.1a, 16.1b glycolysis (`glyco`, `glyco:two`): 다음 효소를 골라 glucose에서 pyruvate까지. ATP 2 쓰고 4 만들고 NADH 2, 표지한 glucose 탄소가 pyruvate의 어디로 가는지.
- ★ 16.1c 효소 이름 읽기 (`motif:enz`): 이름만 보고 하는 일 맞히기(kinase, dehydrogenase, isomerase, mutase, phosphatase).
- ★ 16.1d NAD⁺ 재생 (`nadregen`): 근육, 효모, 적혈구와 산소에 따라 lactate, ethanol, mitochondria. 재생을 막으면 6단계에서 멈춤.
- ★ 16.1e fructose와 galactose (`sugars`): 간과 근육의 fructose, galactose가 glycolysis에 합류하는 효소를 순서대로.
- ★ 16.2 조절 곡선 (`pfk`): phosphofructokinase, hexokinase, pyruvate kinase의 활성을 ATP, AMP, citrate, fructose 2,6-bisphosphate 등으로 바꾸기. 주요 슬라이더 둘, 나머지는 더 해 보기에.
- ★ 16.3 우회 효소 (`bypass`): pyruvate에서 glucose까지 효소를 골라 올라가기. 비가역 효소는 막고, ATP 4, GTP 2, NADH 2.
- ★ 16.4 상호 조절과 Cori cycle (`pfk:recip`, `cori`): 혈당 신호에 따라 fructose 2,6-bisphosphate, phosphofructokinase, fructose 1,6-bisphosphatase와 헛바퀴. 운동 강도와 간의 gluconeogenesis로 lactate가 쌓이는지.

### 17 Citric acid cycle
- ★ 17.0 한 바퀴의 수확 (`cac:sum`): 한 바퀴에 CO₂ 2, NADH 3, FADH₂ 1, GTP 1, ATP 약 10. O₂를 없애면 NAD⁺와 FAD가 바닥나 두 바퀴 뒤 3단계에서 멈춤.
- ★ 17.1 pyruvate dehydrogenase complex (`pdh`): E1, E2, E3를 차례로 눌러 lipoamide 팔을 옮기며 CO₂, acetyl CoA, NADH. 순서를 어기면 막고, 더 해 보기의 인산화로 E1 끄기.
- ★ 17.2 여덟 단계 (`cac`): 다음 단계마다 효소, 반응 종류, 반응식, 탄소 수. 이번 바퀴 acetyl의 탄소(파랑)는 이번 바퀴에 CO₂로 나가지 않음. 더 해 보기의 ‘산물 맞혀 보기’.
- ★ 17.3 세 조절점 (`cacreg`): ATP, ADP, NADH, NAD⁺, acetyl CoA, succinyl CoA를 눌러 많게 하면 PDH, isocitrate dehydrogenase, α-ketoglutarate dehydrogenase가 억제되거나 촉진되고 회로 속도가 바뀜.
- ★ 17.4 생합성 재료와 보충 (`ana`): 바깥 상자를 눌러 중간물질을 빼 가면 oxaloacetate가 줄어 acetyl CoA가 쌓이고, 쌓인 acetyl CoA가 pyruvate carboxylase를 켜 채움. 에너지가 남으면 채운 oxaloacetate는 glucose 쪽으로.
- ★ 17.5 glyoxylate cycle (`glyox`): 동물과 식물, 세균을 바꿔 한 바퀴. 탄소 2 → CO₂ 2와 탄소 4 → succinate 4(CO₂ 0, NADH 1).

## 만드는 순서

ATP synthase(예시로 든 것) → 기말 범위(19, 20, 24, 28장) → 15–18장 나머지(모두 있음). 한 번에 몇 개씩 올리고 CHANGELOG에 적는다.

## 움직이는 그림 (개념 정리의 단계별 그림)

2026-12-01 사용자: ‘이런 것만 봐서는 이해가 안 돼. QH₂가 실제로 움직인다던가, 스트로마에서 4H⁺가 안으로 오고 틸라코이드 내부에서 물이 분해되면서 전자가 퀴논으로 가는 걸 보여 준다던가 하는 게 좋아 보임. 다른 것도 비슷하게’.
같은 날 고친 것: ‘요소가 지금은 없어지잖아. 계속 이어지게 해 달라고. 화살표 같은 표시는 그 단계에서만 보이게 하고, 배경에는 안 움직이는 화합물들 남겨 두지 마’, ‘지금은 좀 빨라’.

1. **화합물은 이어진다.** 화합물은 배우(`ACT`)로 만든다. 단계가 바뀌어도 사라지지 않고, k단계는 언제나 k−1단계가 끝난 자리에서 시작한다(건너뛰거나 뒤로 가도 맞다). lumen에 들어간 H⁺, 생긴 O₂, ATP는 남아서 쌓인다. 쓰여서 없어지는 것(물, QH₂에 들어간 H⁺, NADP⁺에 들어간 전자)만 `out`으로 사라진다.
2. **장면은 한 번 움직이고 멈춘다.** 되풀이하면 처음 자리로 돌아가 이어지는 느낌이 깨진다. ‘↺ 다시 보기’ 버튼(또는 지금 단계 번호)으로 다시 본다. 빠르기는 그림에 적은 초의 1.7배(`PACE`).
3. **지나온 길은 남기고, 쓴 것은 보낸다.** 2026-12-04 사용자: ‘뭔가 음 과정을 거칠 거면 지나온 경로를 보여주기는 해야지. 그렇다고 이미 사용한 물질을 남겨놓으라는 뜻은 아니고’.
   - 중간체를 차례로 거치는 경로 그림(24장의 shikimate와 methyl cycle, 20장의 Calvin cycle과 photorespiration 같은 것)은 지난 단계의 이름, 화살표, `+ ATP`나 `− Pᵢ` 같은 표시, 단계 번호를 남긴다(`S(k, fn, { keep: true })`). 그 단계에서만 필요한 덧말은 `keep` 없이 둔다.
   - 다 쓰고 나온 것(Pᵢ, ADP, CO₂, H₂O, α-ketoglutarate, NADP⁺, PPᵢ)은 떠나면서 `out`으로 사라진다. 남는 배우는 따라가는 분자와 마지막 산물이다. 지난 단계의 글이 감춰진 채 쓰고 난 조각만 빈 화면에 떠 있으면 안 된다.
   - 같은 자리를 단계마다 다시 쓰는 장면(막, 비커)은 움직임 화살표 같은 표시를 그 단계에서만 보인다. 그림 자체가 단계마다 쌓이는 것(Z scheme의 에너지 그림, Jagendorf의 비커)은 `keep`으로 남긴다. 칸이나 줄로 나뉜 그림(28장의 RecBCD 7단계, BER, NER, fork)도 묶음마다 `keep`을 두고, 그 칸 안에서만 움직인다.
   - 칠(`hl`)은 그 단계에 새로 생긴 것과 반응하는 물질을 덮고, 가장자리가 글자를 가로지르지 않는다. 칠은 형광펜처럼 섞여서 덮인 글도 제 색으로 보인다(`mix-blend-mode`). 단계 번호 동그라미는 칠의 모서리에 걸쳐 둘 수 있다.
   - 확인: `python3 dev/hlaudit.py http://localhost:8765/ch24.html`가 칠의 가장자리가 가로지르는 글을 적는다. `python3 dev/textaudit.py http://localhost:8765/ch24.html`는 서로 다른 단계의 글끼리 겹치는 곳을 적는다.
4. **배경에 정지 화합물을 남기지 않는다.** 배우와 같은 화합물을 그린 정지 그림(Q, QH₂, plastocyanin, ferredoxin 같은 것)은 `g.CMP(() => …)`로 묶는다. 단계별에서는 감춰지고, ‘전체’와 ‘빈칸’에서는 보인다. 배경에는 막과 복합체만 둔다.
5. **‘전체’와 ‘빈칸’은 움직이지 않는 원래 그림이다.** 빈칸에서 움직이면 입자의 글자가 답을 알려 준다. 움직임 줄이기 설정이면 단계별도 원래 그림대로 넘긴다.
   - 빈칸의 답(효소 이름)을 그대로 적은 안내 글은 `g.T(…, { nd: true })`로 빈칸에서 감춘다(24.1b의 ‘glutamine이 필요하면 glutamine synthetase로’). 그림 설명은 빈칸에서도 보이므로 효소를 이름 대신 ①②③으로 가리킨다.
6. **장면은 그 단계의 글과 같아야 한다.** 입자 수(물 2분자, 전자 4개, H⁺ 4개), 방향(stroma → lumen), 막의 어느 쪽인지가 단계 글, 그림의 숫자와 맞아야 한다. 입자는 이름표와 글을 가리지 않는 길로 다니고, 머무는 자리도 글 옆에 둔다.
7. **가지런히 둔다.** 2026-12-01 사용자: ‘오 지금 아주 좋아졌어. 대신에 조금만 더 정돈해 봐’.
   - 아직 쓰이지 않은 배우는 처음 쓰이는 단계에서 나타난다. `core.js`가 저절로 한다. 그 전 단계에 다른 배우가 와서 멈추는 자리(전자를 받는 Q, Pc, Fd)는 그 단계부터 보인다. 처음부터 보여야 하면 `ACT(…, { early: true })`.
   - 멈추는 자리는 이름표와 글 밖에 둔다. 같은 것끼리는 한 줄로, 간격은 H⁺와 e⁻ 20, Pᵢ 22, H₂O와 CO₂ 25, ATP 같은 알약 38.
   - 전자가 Q, Pc, Fd에 실릴 때는 가운데가 아니라 가장자리에 붙인다(중심 사이 17~21).
   - 반응 글(`6 ATP`, `2H₂O`)과 같은 화합물이 그 자리에 서면 글은 `CMP`로 묶고 화합물이 글을 대신한다. 곡선은 `sidePts(x, y)`(20장)로 따라간다.
   - 지금 상태 표시는 글을 가리지 않는 고리(`{ t: '', ring: true, r: 35, cls: 'mring' }`).
   - 확인: `python3 dev/figaudit.py http://localhost:8765/ch19.html`가 단계마다 끝난 자리에서 배우가 글이나 다른 배우와 겹치는 곳을 적는다. `--mid`를 붙이면 단계 중간(30, 50, 70%)도 본다.
   - 선은 정확한 도형으로 그린다. 2026-12-05 사용자: ‘모양 좀 다듬어봐. 지금 너무 삐뚤빼뚤하잖아’. 손으로 찍은 점을 곡선으로 잇지 말고 타원 호, 선분, 좌우가 같은 3차 곡선을 이어 그리고, 꺾는 곳은 원호 모서리로 한다. 배우에게는 그 선을 촘촘히 찍은 점을 그대로 준다(`c20.js` calvindetail의 `path`, `lift`, `fork`, `bridge`).
8. **요소는 제 칸 안에.** 2026-12-03 사용자: ‘이런 건 비커 하나만 놓고 연속적으로 보여 줘도 되잖아. 비커 여러 개를 놓고 보여 주고 싶으면 1번 비커에 있던 전자가 2번 비커로 움직이고 이래서는 안 된다고. 각 요소는 각 상황에 있어야 하는 거야. 그래서 하나의 장면에서 연속적으로 움직이던 19.4는 그렇게 해 달라고 했던 거고’.
   - 이어지는 움직임(1번)은 장면 하나(막, 회로, 지도, 화살표로 이어진 경로) 안에서만이다. 칸, 줄, 카드로 나눈 그림(반응식 줄, 효소 카드, 실험의 비커, RecBCD 7단계)은 칸마다 제 배우를 두고, 배우는 칸을 건너가지 않는다. 앞 칸의 산물은 그 칸에 남고, 다음 칸에는 같은 분자가 새로 서 있다가 반응한다.
   - 같은 대상이 상황마다 바뀌는 실험(Jagendorf)은 단계별에서 장면 하나로 이어 보여 준다. `g.LIVE(fn)`은 단계별로 움직일 때만 보이고, 칸 그림은 `g.CMP`로 ‘전체’와 ‘빈칸’에만 둔다. 장면에서 칠할 자리는 `S`의 `hlLive`(null이면 칠하지 않음), 색이나 글이 입자를 따라 늦게 바뀌면 `S`의 `fade: [나타나는 초, 기다림, 사라지는 초, 기다림]`.
   - 모양 자체가 바뀌는 그림(28.1d theta와 rolling circle)도 장면 하나로 이어 보여 준다. 2026-12-07 사용자: ‘여기 연속적인 애니메이션으로 보여줘. 나 이해가 안됨’, 손으로 그린 θ(‘이거 참고’), ‘RCR도 마찬가지로 수정해줘’(슬라이드에 빨강 옛 (+), 파랑 새 (+), 회색 (−)). 가닥은 `g.MP`로 그려 bubble이 열리고 fork가 원을 돌며 새 가닥이 자라는 것을 보인다. theta의 위 딸은 왼쪽 fork 쪽이 실선(leading, 화살촉이 3′ 끝), 오른쪽 fork 쪽이 점선(lagging)이고, 안쪽으로 처지는 bar 딸은 그 반대다. fork 앞에서는 새 가닥이 가운데 선으로 모여 두 딸의 새 가닥끼리 엇갈리지 않는다. fork가 만나면 두 딸이 나뉘고 점선이 이어진다. rolling circle은 fork를 맨 아래에 두고 원이 시계 반대 방향으로 돈다. 옛 (+)가 오른쪽으로 꼬리가 되고, 한 바퀴를 채우면 잘라서 오른쪽으로 민 뒤 말아 원으로 잇는다(왼쪽 원을 가로지르지 않게). 빨강은 옛 (+), 파랑은 새 가닥, 회색(`s-gray`)은 (−)다. 정지 그림(`CMP`)도 같은 도형 함수로 그린다.
   - 결과가 둘로 갈리는 그림(28.5b `hjres`)은 원래 그림을 그대로 두고 복사본이 결과 자리로 옮겨 가며 바뀐다. 2026-12-09 사용자: ‘특히 1, 2, 3, 4 자르는 위치에 따라 달라지는 거 잘 보이게 해줘’. (a)는 RuvC가 1, 2를 자르면 교차점의 반쪽들이 제 줄로 돌아가 이어지고, (b)는 3, 4를 자르면 오른쪽 절반이 세로로 납작해졌다가 뒤집혀(180°) 교차하던 가닥이 펴진다. 가닥은 `g.MP`라서 ‘전체’와 ‘빈칸’은 슬라이드처럼 위에 junction, 아래에 두 결과가 놓인 끝난 모습이다. 두 결과의 오른쪽 끝을 같은 초록 네모로 묶어 견주게 한다.
   - 여러 단계를 거치는 과정(28.5b `recbcd`)도 장면 하나에서 단계마다 앞 단계가 끝난 모습부터 이어 간다. 2026-12-09 사용자: ‘RecBCD pathway와 Holliday junction 얘도 수정해줘’. 두 DNA를 줄 넷(a, b, c, d)으로 두고, DNA를 따라가는 자리 u가 같으면 같은 서열이라고 본다. 휘는 곳만 3차 곡선으로 그리고(`rbSeg`), 장면은 세로를 1.4배로 키운다(`q.sy`). VII은 `hjres`와 같은 `hjOf`로 복사본 둘이 내려가 잘린다. 정지 그림 7칸도 같은 함수로 그린다.
   - 막대가 접히고 뒤집히는 그림(28.5a `recombtypes`)은 종류마다 큰 장면 하나를 쓴다. 2026-12-09 사용자: ‘연속적인 애니메이션 잘 보이게 부탁’. 막대는 두 겹의 굵은 선(`rt-o`, `rt-i`)이고, 한 DNA는 길이 s를 따라 이어진 조각들이라 조각마다 자리 함수를 따로 둔다. 그래야 조각 끝의 기울기가 이웃 조각의 규칙에 끌려가지 않는다. direct repeats는 곧은 모습과 접힌 모습을 섞되 접는 동안 오른쪽을 들어 올리고, inverted repeats는 굽는 곳이 오른쪽 끝에서 왼쪽으로 오며 말린다. 뒤집힌 DNA는 접힌 모습이 위아래로 대칭이라 620 − s로 같은 함수에 넣어 편다. 정지 그림은 원래의 네 줄이다.
   - 29장 12/7 수업 그림(`init29`, `term29`, `rho29`)은 같은 DNA 장면 함수(`ipStrand`, `ipRungL`, `ipRungR`, `ipTrk`)를 쓴다. 2026-12-09 사용자: ‘12월 7일 강의 분도 폴더에 다 넣어뒀음’. 짝지은 칸은 굵은 점선 하나로 그리고 점선을 DNA 바깥 끝에서 시작해 bubble이 움직여도 칸이 제자리에 있다. RNA는 둥근 끝의 점선(`ip-bead`)이라 구슬이고, 5′ 끝부터 그려서 hybrid의 구슬은 DNA에 대해 멈춰 있고 새 구슬은 3′ 끝에서 생긴다. `rho29`는 같은 장면을 줄이고 위아래를 뒤집어 RNA가 아래로 나온다. 실험 그림(`dms29`, `beta29`)은 슬라이드처럼 칸을 잇는 흐름이고, 움직이는 것만 배우와 정지 그림(CMP) 쌍으로 둔다.
   - 확인: `python3 dev/figpanels.py http://localhost:8765/ ch19,ch20,ch24,ch28`가 서로 떨어진 두 칸에 서는 배우를 적는다. 장면 하나를 단계마다 다른 곳으로 칠하는 그림도 걸리므로(compare의 chloroplast 쪽 H⁺) 걸린 그림은 눈으로 본다.
9. **바뀌는 것은 반응하는 자리와 때에.** 2026-12-03 사용자: ‘Z 스키마에서 전자랑 수소의 이동이 잘 보였으면 좋겠음. 개수나 분해, 결합 위치와 시점까지 잘 맞춰서 딱 그것만 봐도 이해가 되도록’, ‘여기서도 C3으로 변한 후에 움직이면 안됨. C6으로 와서 쪼개지면서 C3 두 개가 되어야지’.
   - 쪼개질 때는 큰 분자가 그대로 반응 자리까지 와서 둘로 나뉜다. 합쳐질 때는 둘이 함께 와서 다 도착한 뒤 하나가 된다. 나뉘어 나오는 것(Pᵢ, CO₂, PPᵢ, ADP)은 그 자리에서 나타나 떠난다.
   - `go()`의 `as`는 출발할 때 모양을 바꾼다. 도착한 뒤에 바꾸려면 도착 시각에 따로 `.as()`를 쓴다.
   - 아무것도 없는 데서 생기지 않는다. 들어오는 것(ATP, 물, glutamate)은 제 이름표 옆에서 나타나 반응 자리로 오고, 새 가닥의 구슬은 효소(polymerase, primase)가 있는 자리에서만 붙는다. 남는 산물은 다음 단계의 산물 옆에 앉지 않게 비켜 둔다.
   - 재료는 쓰이는 단계에서 그 자리로 간다. 2026-12-05 사용자: ‘glyceraldehyde 3-phosphate는 미리 가있지 말고 실제로 사용될 때 그 위치로 가면 좋을듯’. 20.1f Calvin cycle에서 재생에 쓰일 C3 다섯은 3단계 뒤에도 glyceraldehyde 3-phosphate 아래에서 기다리다가, 4~7단계에서 쓰일 때 하나씩 아래 원을 따라 간다.
   - 슬라이드의 길을 따라 움직인다. 같은 날 사용자: ‘강의에서 줬던 그 원형 경로대로 움직이게 할 수 있음?’. 20.1f는 Figure 20.11처럼 원 하나로 그리고, 배우에게 그린 곡선과 같은 Catmull-Rom 점을 줘서 화살표 위를 그대로 가게 한다. 슬라이드처럼 화살표가 이름을 지나가는 곳에서는 배우도 이름 위를 잠깐 지난다. 멈추는 자리만 글 밖에 둔다.
   - 20.3 pentose phosphate pathway(Figure 20.18)도 같은 방식이다. 같은 날 사용자: ‘PPP도 같은 방식으로 해줘’. 슬라이드의 세 부분을 한 길로 잇고, 화살표 하나로 그린 Phase 1은 교과서대로 효소 셋으로 나눠 NADP⁺ 둘과 물 하나가 제 효소 자리로 온다. transketolase와 transaldolase에서는 받는 쪽이 꼭짓점까지 오고 주는 쪽은 팔 가운데에서 조각을 넘긴다. 그래야 산물이 서로 비켜 간다. 4가지 mode(Figure 20.23)는 칸마다 점이 탄소가 가는 길을 따라가고, 산화 화살표를 지날 때마다 NADP⁺ 둘과 CO₂ 하나가, pyruvate로 갈 때마다 ATP 둘이 하나씩 보인다.
   - 24.1b NH₄⁺ 동화(glutamate와 glutamine)도 같은 방식이다. 같은 날 사용자: ‘그냥 식만 띡띡 뜨니까 이해가 하나도 안됨. 유기물 움직이는 속도도 좀 빠르고’. 반응식 카드 대신 슬라이드 p.4의 두 그림과 p.5의 식을 화살표로 그리고, 탄소 뼈대(C5)에 질소(N)와 인산(P)이 붙었다 떨어지는 것을 보인다. 자리마다 짧은 구조식을 두고 바뀌는 자리에 색을 칠한다. 식만 늘어놓은 그림은 이해를 돕지 못한다.
   - 따로인 길은 잇지 않는다. 같은 날 사용자: ‘①이 만든 glutamate를 ②로 이어 그려서, ① → ② → ③이 한 줄짜리 경로처럼 보여요’, ‘①은 고리와 떨어뜨려 따로 그리고 "길 1 / 길 2(NH4+ 부족할 때)"라고 붙여야, "glutamate 생합성은 두 길 다" 답안과 맞아요’. 24.1b는 칸을 둘로 나눈다. 위 칸 길 1은 glutamate dehydrogenase 한 단계로 glutamate를 완성한다. 아래 칸 길 2는 NH₄⁺가 부족할 때 도는 고리이고, 고리에서 glutamine synthetase에 들어가는 glutamate는 고리를 돌아온 것이다. 돌아오는 길은 2단계부터 점선으로 보이고, 4단계에서 glutamate 하나가 그 길로 간다. 반응 하나하나가 맞아도 배치가 잇달아 일어나는 것처럼 보이면 답안과 어긋난다. 같은 날 사용자가 참고로 보낸 개념 학습지(강의자료 9, 4쪽의 두 그림과 효소 표)도 ①과 ②를 따로 그리고, ②와 ③만 NH₄⁺가 부족할 때 잇달아 쓰는 것으로 묶는다. 양쪽으로 가는 glutamate dehydrogenase는 슬라이드처럼 ⇌로 그린다.
   - 한 효소가 두 길에서 하는 일이 다르면 고리와 다른 선으로 보인다. 같은 날 사용자: ‘glutamine synthetase는 길 1 쪽에서도 일해요. 다만 무엇을 만드는 길이냐가 달라요’, ‘길 1 쪽: glutamine을 만드는 효소예요(glutamine이 목적지)’, ‘길 2 쪽: NH4+를 붙잡는 첫 단계예요(glutamine은 거쳐 가는 중간이고, 목적지는 glutamate)’. 24.1b는 길 1의 끝을 ‘glutamate 완성’으로 적고, 길 1의 glutamate에서 ②로 점선을 그어 ‘glutamine이 필요하면 glutamine synthetase로’라고 붙인다. 고리를 도는 길은 실선, 필요할 때만 가는 길은 점선이다.
   - 24.2c glutamate에서 proline과 arginine으로 가는 그림도 같은 방식이다. 2026-12-06 사용자: ‘다듬어 봐’. 반응마다 슬라이드 p.7처럼 휘어진 화살표를 달고, 번호는 그 단계에서 생기는 것의 이름 옆에 둔다. 뼈대 둘이 윗줄을 줄지어 가며 한 분자씩 반응하고 glutamic γ-semialdehyde에서 갈라진다. urea cycle은 슬라이드처럼 시계 방향으로 돌리고 ornithine을 맨 위에 두며, ornithine에서 citrulline까지를 mitochondrial matrix로 묶는다. 탄소 수가 C5, C6, C10, C6, C5로 바뀌는 것을 공의 글자로 보인다. 슬라이드에 없는 효소 이름은 적지 않는다. 같은 날 사용자: ‘그림, 화살표, 글씨끼리 서로 안 겹치고, 뭐가 들어가고 나왔는지가 잘 보이도록’. 구역(mitochondrial matrix)이 cycle을 가로지르면 테두리 대신 옅은 칠(`f-paper`)로 보여 화살표와 엇갈리는 선을 없앤다.
   - 표를 옮긴 그림은 표처럼 줄만 세우지 않는다. 2026-12-06 사용자: ‘이거 읽기 너무 별론디?’(24.2e Tetrahydrofolate, Table 24.2). 산화 상태를 칸으로 쌓은 사다리(위가 환원, 아래가 산화)로 바꾸고, 칸마다 왼쪽에 산화 상태, 가운데에 카드(모양, 이름, THF에 붙은 꼴)를 둔다. 서로 바뀌는 화살표와 들어오는 길(serine → glycine, formate + ATP)은 슬라이드 p.8 아래 그림대로 카드 사이에 둔다. 칸의 바탕은 그 단계의 칠보다 먼저 그려야 칠이 가려지지 않는다(바탕만 따로 `g.S(k)`로 앞에 둔다). 그림 안의 위첨자 숫자(N¹⁰)는 글꼴이 섞여 어긋나 보이므로 N5, N10으로 쓴다.
   - 24.2f activated methyl cycle도 같은 방식이다. 2026-12-07 사용자: ‘S-adenosylmethionine과 activated methyl cycle 얘도 똑같이 수정해줘봐’. 고리는 슬라이드 p.10 그대로 둔다. 위에 S-adenosylmethionine 상자, 오른쪽에 S-adenosylhomocysteine, 아래에 homocysteine, 왼쪽에 methionine이고 시계 방향으로 돈다. 반응마다 휘어진 화살표로 드나드는 것을 단다(ATP → PPᵢ + Pᵢ, R−H → R−CH₃ + H⁺, H₂O → adenosine, N5-methyl-THF → THF). 왼쪽은 p.8의 THF 길이고, 그 끝의 N5-methyl-THF가 아래로 돌아 왼쪽 아래 반응으로 들어간다. 옮겨 가는 조각(CH₃)은 배우로 따로 두고, 고리를 도는 배우에 붙어 갈 때는 안쪽의 작은 타원을 따라가서 알약끼리 닿지 않게 한다. 들어오는 것은 반응 자리에 먼저 온 것이 멈춘 뒤에 움직이기 시작한다. 같이 움직이면 오는 길에 서로 겹친다.
   - 반응 글의 수만큼 한 분자씩 온다. 2026-12-05 사용자: ‘ATP도 3ATP 이런식으로 하지 말고 ATP 하나씩 와서 반응하도록 해줘’, ‘물은 왜 안 움직임’. `6 ATP`, `3 CO₂` 같은 글은 정지 그림(`CMP`)이나 이름표로 두고, 단계별에서는 ATP, NADPH, CO₂, 물, Pᵢ가 하나씩 제 효소 자리로 와서 반응하고 ADP, NADP⁺, Pᵢ가 하나씩 떠난다. 그림에 적힌 물도 움직인다.
   - 반응은 천천히 보인다. 같은 날 사용자: ‘일부 반응에서 움직임이 너무 빨라’. 도착하고 잠깐 멈춘 뒤 반응하고, 잠깐 뒤 떠난다. 합치기와 탄소 조각 옮기기(transketolase의 C2)는 1초 안팎. 한 효소 자리에 다음 분자는 앞 분자가 비켜 준 뒤 온다.
   - 효소는 반응마다 적는다. 같은 날 사용자: ‘효소도 표시해주셈’.
   - 수는 슬라이드와 같게 맞춘다. 떼어 낸 만큼 메우고(NER 12개), 떨어지는 인산과 물도 슬라이드에 나온 만큼 보인다. 슬라이드 그림과 순서나 자리가 다르면 슬라이드를 따른다(RecBCD의 Chi, Holliday junction의 crossover 산물).

쓰는 법(`js/fig/core.js`):
- `const q = g.ACT('q', x, y, { hide })`: 배우. 그다음 `S(k, …)` 안에서 `q.go([[x, y], ...], { at, d, hop, curve, lin, in, out, as })`(지금 자리에서 출발, `as`는 모양 바꾸기: Q → QH₂), `q.show()`, `q.hide()`, `q.as('qh2')`.
- `g.GO(종류, 점들, 설정)`, `g.POP(종류, x, y, 설정)`: 그 단계에만 잠깐 나오는 빛, 전자, 들뜸(`'ex'`).
- `g.SPIN(cx, cy, 초, fn)`: 그 단계가 움직이는 동안 도는 부품(helicase 고리, Topo I의 회전 화살표). 단계가 끝날 때 원래 그림과 같은 자리로 돌아온다(한 바퀴 초에 가장 가까운 정수 바퀴).
- 입자(`GO`, `POP`)만 있는 그림은 움직이지 않는다(`motion.js`). 배우가 하나는 있어야 그 그림의 입자와 도는 부품도 움직인다.
- `g.MP(f, o)`: 모양이 이어서 바뀌는 길(28.1d의 DNA 가닥). `f(v)`는 v(0~1)마다 SVG 길을 돌려주고, 명령과 숫자의 개수가 늘 같아야 한다. 원호는 3차 곡선 몇 개로 그린다(`c28.js`의 `arcC`, `curveC`). `o.ts`에 계산할 v를 적으면 움직이는 동안만 촘촘히 계산해 데이터가 준다(`tsOf`). `o.op(v)`는 투명도, `o.m`은 화살촉이고, 투명도가 바뀌는 때도 `o.ts`에 있어야 그때 바뀐다. `g.MG(f, fn, o)`는 `fn`으로 그린 것(글, fork 동그라미)을 `f(v)` 자리로 옮긴다. 둘 다 그 단계 전에는 v = 0, 지난 단계와 ‘전체’, ‘빈칸’에서는 v = 1의 모습이다. MP와 MG만으로는 움직이지 않으므로 배우가 하나는 있어야 한다.
- 입자 모양: `TOK`(e⁻, H⁺, H₂O, O₂, Q, QH₂, 빛, 들뜸, Pc, Fd, CO₂, ATP, ADP, Pᵢ, NADPH, NADP⁺). 다른 글자는 `{ t: '글자', c: '색', pill }`. 같은 모양에 글자만 바꿀 때는 `cls`(`{ t: '6 ATP', cls: 'matp', pill: true }`). 탄소 뼈대는 `{ t: 'C5', c: 'lime', r: 11 }`처럼 탄소 수를 쓴다.
- 효소와 DNA 모양(28장): 타원 `ell: [rx, ry]`, 둥근 네모 `box: [w, h, rx]`. `cls`는 `menz`(라임 효소, Pol III), `menz msoft`(옅은 라임, Pol I, primase), `menz mwhite`(SSB), `mbead`(DNA 구슬, RNA는 `mbead mbr`), `mband`(gel band), `mbar`(³²P 짧은 DNA), `mt-red mbx`와 `mt-pen mbx`(막대 구간), `mloop`(빠져나오는 고리), `mt-ink mty`(tyrosine Y). 새 가닥은 구슬로 자라고 자라는 쪽이 3′이다(`c28.js`의 `beads`, `grow`).
- 29장: 아무 모양 `d: 'M…'`(가운데가 0 0, RNA polymerase의 도넛 반쪽). `box`와 `d`는 `t`가 있으면 가운데에 글자를 쓴다(`ty`는 글자 높이, σ). `cls`는 `menz msig`(σ, 파랑), `menz mglass`(속이 비치는 RNA polymerase, 아래 template이 보임), `mbead mbok`(RNA 구슬, 초록), `mlet`(서열 글자 하나). 그림 속 정지 그림의 속이 비치는 칸은 `f-glass`.
- 확인: `python3 dev/figmotion.py ch19.html bf 3 0.4,1.2,2.0`이 단계 3을 그 시각마다 찍어 /tmp/figmotion/에 한 장으로 모은다.

## 코드

- `js/sim/kit.js`: 공용 도구(SVG 만들기, 돌리기와 끌기, 버튼과 스위치, 상태 줄, 화면에 보일 때만 움직이기).
- 너비가 600 이상인 그림(`pane`의 viewBox)은 휴대폰(640px 이하)에서 줄이지 않고 600px 그대로 두어 옆으로 밀어 보게 한다(`.sim-pane.sim-wide`). 사이트의 `.wide`(글꼴) 이름과 겹치지 않게 한다.
- `js/sim/<id>.js`: 그림 하나. `mount(root)`가 `{ destroy }`를 돌려준다.
- 절 데이터의 `sims: ['atp']`가 그 절의 표 다음, 카드 앞에 그림을 붙인다(`js/sim/index.js`가 화면에 가까워질 때 불러옴).
- 시험용으로 `mount()`가 돌려주는 값에 `_st`(상태)를 둔다. `dev/interact.py`가 `import('./js/sim/index.js')`의 `sims()`로 찾아 읽는다.
- 시험: `dev/simcheck.py`(interact.py가 부름)에서 그림마다 열리고, 조작하면 상태가 바뀌고, 오류가 없는지 본다. 단원만 따로 돌릴 때는 `python3 dev/simcheck.py http://localhost:8765/ 24`.

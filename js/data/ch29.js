/* Ch29 RNA 합성 — 슬라이드 11(RNA synthesis and processing), 녹음 1202, 1207. 29.0–29.1g는 12/2 수업(p.1–6 위), 29.1h–29.1o는 12/7 마지막 수업(p.6 아래–19). 24.2–24.4(eukaryote)는 Skip */
export default {
  n: 29,
  en: 'RNA Synthesis and Processing',
  ko: 'RNA 합성과 가공',
  slides: '슬라이드 11 (RNA Synthesis and Processing)',
  icon: 'rna',
  tagline: 'RNA polymerase가 promoter를 찾아 DNA를 조금 풀고, template strand를 읽어 5′ → 3′로 RNA를 만들어요. 시작점을 알기 때문에 primer가 필요 없어요. hairpin-oligo(U)나 ρ protein을 만나면 끝나요.',
  scopeNote: '12/2와 12/7 수업에서 배운 슬라이드 p.1–19를 다 담았어요. 29.1h부터가 12/7 마지막 수업이에요. 24.2–24.4(eukaryote)는 Skip이에요.',
  sections: [
    {
      k: '29.0', title: 'Central dogma, RNA 합성의 세 단계, RNA 세 종류', en: 'Preface: central dogma and the three kinds of RNA', src: 'p.2',
      lead: 'DNA의 유전 정보는 RNA를 거쳐 단백질이 돼요. 이 흐름이 central dogma예요. RNA 합성은 initiation, elongation, termination 세 단계이고, 셋 다 RNA polymerase가 맡아요. RNA는 하는 일에 따라 mRNA, tRNA, rRNA 세 종류예요.',
      figs: ['dogma29'],
      pts: ['1202: “가끔 애들 학점 주려고 대학원 문제 내는 경우가 있어.” 그 문제가 central dogma였고, “생각보다 대학원생도 이거 틀리는” 문제라고 했어요.', '1202: 용어는 영어로 쓰라고 했어요. 논문은 다 영어라서 전사, 번역 대신 transcription, translation이라고 써요.', '1202: 진짜 기능(real function)은 단백질에서 나와요. 그래서 이 흐름 중 하나만 잘못돼도 생명 현상이 망가지거나 돌연변이가 생긴다고 했어요.', '1202: RNA 세 종류는 “조그만 문제로도 될 수 있어요. 기본적인.”', '1202: RNA는 promoter와 terminator 사이, 곧 gene에서만 만들어져요. 유전 정보가 없는 곳에서는 만들어지지 않아요.', '1202: E. coli의 promoter는 약 2,000개인데 gene은 약 4,400개라고 했어요. promoter 하나가 gene 여러 개를 맡는 operon이 있어서예요. lac operon은 promoter 하나에 gene 3개예요.', '참고(범위 밖): 고등생물의 gene에는 정보가 있는 exon과 없는 intron이 섞여 있어요. RNA를 만든 뒤 intron을 빼요. 슬라이드의 eukaryote 부분(24.2–24.4)은 Skip이에요.'],
      traps: ['transcription은 DNA → RNA, translation은 RNA → protein이에요. 둘을 바꿔 쓰지 않아요.', 'tRNA가 하는 일은 amino acid를 ribosome으로 나르는 것이에요. 슬라이드의 “contains amino acid codon”은 이 역할로 풀어 써요.'],
      table: {
        title: 'RNA의 세 종류',
        head: ['종류', '하는 일'],
        rows: [
          ['[[mRNA|messenger RNA]] (messenger RNA)', 'DNA의 유전 정보를 담아 translation의 template가 됨'],
          ['[[tRNA|transfer RNA]] (transfer RNA)', 'amino acid를 ribosome으로 날라 줌'],
          ['[[rRNA|ribosomal RNA]] (ribosomal RNA)', 'ribosome을 이룸'],
        ],
      },
      cards: [
        { kind: '개념', st: 2, q: 'central dogma', fig: 'dogma29', a: `DNA → RNA ([[transcription]]) → protein ([[translation]])
DNA: [[replication]], repair, recombination
RNA: gene expression을 위해 DNA에서 transcribed
protein: RNA에서 translated → real function` },
        { kind: '개념', st: 2, q: 'RNA 합성의 세 단계와 RNA polymerase가 하는 일', a: `세 단계: [[initiation]] → [[elongation]] → [[termination]], 셋 다 [[RNA polymerase]]
① DNA에서 initiation site = [[promoter]]를 찾음 (E. coli 약 2,000개)
② double helix를 조금 풀어 single-stranded template를 만듦
③ gene 서열을 읽어 ribonucleoside triphosphate를 이음
④ termination signal(대개 [[stem-loop|stem loop|hairpin]])을 알아봄
⑤ activator, repressor와 함께 gene expression을 조절` },
        { kind: '이름', st: 2, q: 'RNA의 세 종류', a: `[[mRNA|messenger RNA]]: 유전 정보를 담은 translation의 template
[[tRNA|transfer RNA]]: amino acid를 ribosome으로 날라 줌
[[rRNA|ribosomal RNA]]: ribosome을 이룸` },
        { kind: '숫자', st: 1, q: 'E. coli의 promoter와 gene 수', a: `promoter 약 [[2,000|2000]]개(슬라이드), gene 약 [[4,400|4400]]개(수업)
promoter 하나가 gene 여러 개를 맡음 = [[operon]] (lac operon: promoter 1개, gene 3개)` },
      ],
    },
    {
      k: '29.1a', title: 'RNA 합성 반응: phosphodiester bond', en: 'The fundamental reaction of RNA synthesis', src: 'p.2',
      lead: 'RNA 합성의 기본 반응은 phosphodiester bond를 만드는 거예요. 사슬 끝 nucleotide의 3′-OH가 들어오는 NTP의 α phosphoryl group을 공격해요. 이어진 뒤 pyrophosphate(PPᵢ)가 떨어져요. DNA 합성과 같은 반응이에요.',
      figs: ['rnarxn29'],
      pts: ['1202: phosphate 셋은 ribose에 가까운 것부터 α, β, γ예요. 3′-OH는 α를 공격하고, β와 γ는 pyrophosphate로 떨어진다고 했어요.', '1202: NTP와 dNTP는 “특히 2번 탄소에 빠져 있느냐 빠져 있지 않느냐가 중요해.” NTP는 2′와 3′에 모두 OH가 있고, dNTP는 3′에만 있어요.', '1202: 이 반응은 RNA polymerase가 있어서 thermodynamically favorable이에요. catalytic site의 Mg²⁺ 두 개가 촉매로 돕는다고 했어요.'],
      traps: ['PPᵢ가 떨어질 때의 ΔG는 교수도 “80인가”라며 확실히 말하지 않았어요. 숫자 없이 thermodynamically favorable로 써요.'],
      cards: [
        { kind: '반응식', st: 3, q: 'RNA 합성의 기본 반응', fig: 'rnarxn29', a: `사슬 마지막 nucleotide의 [[3′-OH|3'-OH|3′ OH|3' OH]]가 들어오는 NTP의 [[α|α phosphoryl|α-phosphate|alpha]] phosphoryl group을 공격 → phosphodiester bond
떨어지는 것: [[pyrophosphate|PPi|PPᵢ]] (β, γ)
thermodynamically favorable, catalytic site의 metal ion [[2|두]]개 = [[Mg²⁺|Mg2+|Mg]]` },
        { kind: '개념', st: 2, q: 'NTP vs dNTP', fig: 'rnarxn29', a: `NTP (RNA): ribose의 [[2′|2'|2]]와 3′ 모두 OH, 염기 A, [[U|uracil]], G, C
dNTP (DNA): deoxy → [[3′|3'|3]]에만 OH, 염기 A, T, G, C` },
      ],
    },
    {
      k: '29.1b', title: 'RNA polymerase와 transcription bubble', en: 'RNA polymerase and the transcription bubble', src: 'p.3 · Table 29.1',
      lead: 'E. coli RNA polymerase의 subunit은 α, β, β′, ω, σ 다섯 가지예요. α가 둘이라 core는 α2ββ′ω로 쓰고, σ는 시작할 때 붙는 helper예요. RNA polymerase는 DNA를 약 17 bp 풀어 transcription bubble을 만들고, 그 안에서 template를 읽어 RNA를 만들어요.',
      figs: ['bubble29'],
      pts: ['1202: subunit은 “알파, 베타, 베타프라임, 오메가 그다음에 시그마 팩터 이렇게 5가지”라고 했어요.', '1202: σ는 늘 붙어 있지 않고 “왔다리 갔다리” 해요. mRNA를 만들기 시작할 때 돕는 helper라서 α2ββ′ω + σ로 쓸 수 있다고 했어요.', '1202: σ70의 70은 분자량(70 kd)에서 왔어요. β와 β′가 가장 커요.', '1202: transcription bubble은 약 17 bp예요. 멈춰 있지 않고 합성을 따라 이동한다고 했어요.', '1202: DNA polymerase I의 subunit 두 개를 다시 물었어요. large fragment는 Klenow fragment예요. 두 polymerase를 같이 비교해 두세요.'],
      traps: ['subunit 5개를 쓸 때는 α, β, β′, ω, σ 다섯 이름과 core = α2ββ′ω(α가 둘)를 같이 써요. 하나만 쓰면 빠지는 것이 있어요.', 'ω의 gene은 rpoZ예요. 녹음에 받아 적힌 “RPO G”는 쓰지 않아요.'],
      table: {
        title: 'Table 29.1: E. coli RNA polymerase의 subunit',
        head: ['subunit', 'gene', '수', 'mass (kd)'],
        rows: [
          ['α', 'rpoA', '[[2]]', '37'],
          ['β', 'rpoB', '1', '151'],
          ['β′', 'rpoC', '1', '155'],
          ['ω', 'rpoZ', '1', '10'],
          ['σ70', 'rpoD', '1', '[[70]]'],
        ],
      },
      cards: [
        { kind: '이름', st: 3, q: 'E. coli RNA polymerase의 subunit', fig: 'bubble29', a: `[[α|alpha]] (rpoA, [[2]]개), [[β|beta]] (rpoB), [[β′|β'|beta prime]] (rpoC), [[ω|omega]] (rpoZ), [[σ|sigma]] (σ70, rpoD)
core = [[α2ββ′ω|α2ββ'ω]], 시작할 때 σ가 붙음 (helper)
σ70의 70 = 분자량 [[70]] kd` },
        { kind: '숫자', st: 2, q: 'transcription bubble', fig: 'bubble29', a: `RNA polymerase가 DNA를 약 [[17]] bp 풀어 둔 곳
그 안에서 template를 읽어 RNA를 만들고, bubble은 합성을 따라 [[이동|움직임]]` },
      ],
    },
    {
      k: '29.1c', title: 'DNA 합성과 다른 점: primer, Okazaki fragment, 5′ 끝', en: 'RNA chains are formed de novo and grow 5′ → 3′', src: 'p.3',
      lead: 'RNA도 DNA처럼 5′ → 3′로 자라요. 다만 gene이 있는 부분만 한 방향으로 만들어서 Okazaki fragment가 없어요. 시작점인 promoter를 알기 때문에 primer도 필요 없어요. 새 RNA의 5′ 끝에는 pppG나 pppA가 그대로 남아요.',
      pts: ['1202: “왜 RNA는 합성될 때 RNA 프라이머가 필요 없을까?” 수업 중에 물었어요. 답은 promoter예요.', '1202: primer의 역할은 “여기서부터 시작해”를 알려 주는 것이에요. RNA polymerase는 시작점을 이미 알아서 primer 자체가 필요 없다고 했어요.', '1202: RNA는 gene이 있는 곳만 한 가닥으로 만들어서 Okazaki fragment가 생길 이유가 없어요. DNA는 두 가닥을 다 복제해서 생겨요.', '1202: 5′ 끝의 triphosphate는 RNA 합성이 5′ 끝에서 시작한다는 증거라고 했어요. DNA는 첫 염기가 아무것이나 될 수 있어요.', '1202: “DNA RNA 차이점 설명하라고 얘기할 것 같은데, 1~2가지가 아니잖아.” “나 낸다는 얘기 안 했어. 알고는 있어라.”', '1207: 차이점을 다시 짚으며 “하나도 빠짐없이 시험 공부할 때 메모를 해가면서 고걸 정리 한번 해보고” 꼼꼼하게 답을 쓰라고 했어요. initiation에서 가장 큰 차이를 물으면 primer라고 했어요.', '1207: DNA를 푸는 방법도 달라요. DNA replication은 helicase가 ATP를 써서 풀지만, RNA 합성은 RNA polymerase 자체가 풀어요.', '1207: RNA polymerase의 active site에 Mg²⁺ 두 개가 같이 있어 RNA 합성을 돕는 것도 차이라고 했어요. 교수는 DNA polymerase에는 그런 metal ion이 따로 없었다고 했어요.'],
      traps: ['DNA와 RNA의 차이를 염기(T와 U)만 쓰면 “100점 만점에 10점”이에요. 효소, 재료, primer, 범위, Okazaki fragment, 5′ 끝, proofreading을 표로 비교해요.', 'primer가 필요 없는 이유는 RNA여서가 아니에요. promoter가 시작점을 알려 주기 때문이에요.', '교과서에서는 DNA polymerase도 metal ion 두 개를 써요. Mg²⁺를 차이로 쓸 때는 RNA polymerase의 active site에 Mg²⁺가 두 개 있다는 것만 써요.'],
      table: {
        title: 'DNA 합성 vs RNA 합성',
        head: ['', 'DNA 합성 (replication)', 'RNA 합성 (transcription)'],
        rows: [
          ['효소', 'DNA polymerase I, II, III', 'RNA polymerase (α2ββ′ω + σ)'],
          ['재료', 'dNTP (3′에만 OH), A, T, G, C', 'NTP (2′와 3′에 OH), A, [[U|uracil]], G, C'],
          ['primer', '필요 (primase의 RNA primer)', '[[필요 없음|불필요|없음]] (promoter)'],
          ['범위', 'genome 전체, 두 가닥 모두', 'gene 부분만, [[template strand|template]] 한 가닥'],
          ['Okazaki fragment', 'lagging strand에 있음', '[[없음|없다]]'],
          ['5′ 끝', '아무 염기', '[[pppG]] 또는 [[pppA]]'],
          ['proofreading', '3′ → 5′ exonuclease, 1개', 'backtracking 뒤 hydrolysis, [[2]]개'],
          ['DNA 풀기', 'helicase가 ATP를 써서 풂', 'RNA polymerase 자체가 promoter 둘레 약 17 bp만 풂'],
          ['같은 점', '5′ → 3′, 3′-OH가 α-phosphate를 공격, PPᵢ, Mg²⁺', '같음'],
        ],
      },
      cards: [
        { kind: '개념', st: 3, q: 'RNA 합성에 primer가 필요 없는 이유', a: `primer의 역할 = 시작점을 알려 주는 것 (DNA polymerase는 어디서 시작할지 모름)
RNA polymerase는 σ의 도움으로 [[promoter]]를 찾아 결합 → 시작점(+1)이 정해져 있음 → primer 자체가 [[필요 없음|불필요]]
증거: 새 RNA의 5′ 끝 [[pppG]] 또는 [[pppA]] = 첫 NTP의 triphosphate가 그대로 (5′ 끝에서 시작)` },
        { kind: '개념', st: 3, q: 'DNA 합성 vs RNA 합성', a: `효소: DNA polymerase I, II, III / RNA polymerase (α2ββ′ω + σ)
재료: dNTP (3′-OH만, T) / NTP (2′, 3′-OH, [[U]])
primer: 필요 / [[필요 없음|불필요]] (promoter)
범위: genome 전체, 두 가닥 / gene만, [[template strand]] 한 가닥, 한 방향
Okazaki fragment: lagging strand에 있음 / [[없음]]
5′ 끝: 아무 염기 / pppG 또는 pppA
proofreading: 1개 / [[2]]개 (backtracking)
같은 점: 5′ → 3′, 3′-OH가 α-phosphate 공격, PPᵢ, Mg²⁺` },
      ],
    },
    {
      k: '29.1d', title: 'Template strand와 coding strand', en: 'RNA is synthesized on a DNA template', src: 'p.4 · Figure 29.4',
      lead: 'RNA는 template DNA에 complementary하게 만들어져요. 유전 정보를 가진 coding strand가 아니라, 그 반대쪽 template strand를 읽어요. 그래서 RNA는 coding strand와 서열이 같고, T 자리에 U가 들어가요.',
      figs: ['template29'],
      pts: ['1202: 대부분의 학생은 유전 정보를 가진 파란 가닥을 template로 쓴다고 생각해요. 교수는 “그렇게 생각하면 틀린다”고 했어요.', '1202: RNA가 AACGUA…로 나오려면 그와 상보적인 빨간 가닥을 template로 써야 한다고 했어요. “애들이 가끔 … 혼동을 해요.”'],
      traps: ['coding strand는 sense, (+) strand이고 template strand는 antisense, (−) strand예요. RNA의 서열은 template가 아니라 coding strand와 같아요.'],
      cards: [
        { kind: '개념', st: 3, q: 'template strand vs coding strand', fig: 'template29', a: `RNA는 [[template strand|template|antisense strand|(−) strand]]에 complementary하게 합성
유전 정보 서열을 가진 가닥 = [[coding strand|coding|sense strand|(+) strand]] (sense, +)
RNA 서열 = coding strand와 같음 (T 대신 [[U]])
예: coding AACGTAGG… → RNA [[AACGUAGG]]…` },
      ],
    },
    {
      k: '29.1e', title: 'Elongation: translocation과 backtracking', en: 'RNA elongation, translocation and backtracking', src: 'p.4 · Figure 29.5, 29.6, 29.8',
      lead: 'RNA 사슬 끝의 metal active site(Mg²⁺)에 새 NTP가 붙고, 이어지면서 PPᵢ가 떨어져요. 그다음 RNA-DNA hybrid가 한 칸 옮겨 가야 다음 NTP를 받아요(translocation). 틀린 것이 들어오면 거꾸로 돌아가(backtracking) nucleotide 2개를 잘라 내요.',
      figs: ['elong29'],
      pts: ['1202: 한 번 이은 뒤 Mg²⁺ 자리가 다음 칸으로 내려와야 두 번째 NTP를 받을 준비가 된다고 했어요. 이것이 translocation이에요.', '1202: RNA polymerase도 proofreading을 해요. backtrack으로 잘못된 곳을 고친다고 했어요.', '1202: DNA polymerase는 틀린 염기 하나만 떼지만, RNA polymerase는 틀린 것과 바로 앞의 것까지 두 개를 뗀다고 했어요. “이게 RNA 폴하고 DNA 폴 차이점이야.” “꼭 표시를 해놔요.”'],
      traps: ['backtracking으로 떼는 nucleotide는 2개예요(슬라이드 “release two NTPs”). DNA polymerase의 proofreading은 1개예요.'],
      cards: [
        { kind: '그림', st: 2, q: 'RNA elongation의 세 단계', fig: 'elong29', a: `① [[nucleotide binding]]: metal(Mg²⁺) active site가 있는 RNA 사슬 끝에 새 NTP가 들어옴
② [[nucleotide addition]]: 이어 붙이고 [[PPi|PPᵢ|pyrophosphate]]를 떼어 냄
③ [[translocation]]: RNA-DNA hybrid가 한 칸 이동 → 방금 붙인 NTP의 3′-OH를 active site로` },
        { kind: '개념', st: 3, q: 'RNA polymerase의 proofreading (backtracking)', fig: 'elong29', a: `틀린 NTP가 들어오면 RNA-DNA hybrid가 거꾸로 이동 = [[backtracking]]
metal ion이 옮겨 간 뒤 [[hydrolysis]]로 phosphodiester bond를 끊어 nucleotide [[2]]개를 뗌 (틀린 것 + 바로 앞 것)
비교: DNA polymerase의 proofreading은 [[1]]개` },
      ],
    },
    {
      k: '29.1f', title: 'Promoter: −35, −10, +1', en: 'Promoters: −35 and −10 sequences', src: 'p.5',
      lead: 'RNA polymerase는 promoter에 붙어 transcription을 시작해요. promoter에는 시작점 +1의 앞쪽(upstream)에 공통 서열 두 개가 있어요. 약 10 bp 앞의 −10 sequence(TATAAT)와 약 35 bp 앞의 −35 sequence(TTGACA)예요.',
      figs: ['promoter29'],
      pts: ['1202: “프로모터가 뭐냐 아니면 프로모터가 어떻게 구성되느냐 물어보면 모르는데요. 그런 친구 되게 많거든.” 대학원에서 물어보겠다고 했어요.', '1202: +1은 mRNA의 첫 염기 자리예요. 실제 시작은 −10보다 약 10 bp 뒤인 +1이고, 그 주변이 풀려 transcription bubble이 생긴다고 했어요.', '1202: 두 군데인 이유를 도넛 반쪽에 비유했어요. RNA polymerase의 결합 부위 두 개가 −10과 −35를 각각 잡아요.', '1202: 한 곳만 알아보면 틀릴 수 있어서 두 곳을 꽉 잡아 정확하게 붙는다고 했어요.', '1202: 여러 promoter의 −10을 비교하면 한두 염기씩 달라요(TATGTT, TAACTA). 그래도 대부분 TATAAT라서 consensus sequence라고 불러요.', '1202: 조금 달라도 −10일 수 있고, 실험으로 확인한다고 했어요.', '슬라이드: RNA polymerase와 regulatory protein이 이 motif에 붙어 각각 initiation과 regulation을 해요.'],
      traps: ['녹음에서는 −10 sequence를 “타타박스(TATA box)”라고 불렀어요. 답안에는 슬라이드대로 −10 sequence(TATAAT)로 써요. TATA box는 교과서에서 eukaryote promoter의 이름이에요.', '−10과 −35는 RNA polymerase가 붙는 자리예요. transcription은 +1에서 시작해요.'],
      cards: [
        { kind: '그림', st: 3, q: 'promoter의 구조', fig: 'promoter29', a: `5′ — [[−35|-35]] sequence [[TTGACA]] ~ −10 sequence [[TATAAT]] ~ [[+1]] (transcription start site)
−10: 시작점보다 약 [[10]] bp 앞, −35: 약 [[35]] bp 앞
[[consensus sequence]]: 비교하면 한두 염기씩 다르지만 대부분 TATAAT
두 곳을 잡아 정확하게 결합 (도넛 반쪽 비유), 시작은 +1` },
      ],
    },
    {
      k: '29.1g', title: 'σ factor: promoter를 알아보는 subunit', en: 'Sigma subunits recognize promoter sites', src: 'p.5–6 · Figure 29.11',
      lead: 'σ subunit은 RNA polymerase가 promoter를 알아보고 붙게 해요. σ가 −10, −35 sequence와 interaction해서 자리를 잡아 줘요. E. coli에는 σ가 7가지 있고, σ마다 알아보는 서열이 달라 필요한 gene만 발현돼요.',
      figs: ['sigma29'],
      pts: ['1202: σ가 없거나 일을 못 하면 −10, −35에 붙는 효율이 떨어져 gene expression이 방해받는다고 했어요. “그래서 시그마 팩터는 꼭 필요합니다.”', '1202: σ factor를 안 것은 30–40년밖에 안 됐다고 했어요. “이 시그마 팩터가 굉장히 중요하다.”', '1202: σ70은 general이고, σ32는 heat shock gene의 promoter를 알아봐요. 그 밖의 σ는 nitrogen starvation 같은 환경 조건에 맞춰 일해요.', '1202: heat shock protein은 열 때문에 잘못 folding되거나 변성된 단백질을 풀어 다시 folding해요. 일종의 defense mechanism이고, 온도가 너무 높으면 되돌리지 못한다고 했어요.'],
      traps: ['녹음에서 σ70을 “오메가 70”이라고 말한 곳이 있어요. σ70, σ32로 써요.', 'σ는 시작(initiation)을 돕는 helper예요. promoter에 specific하게 붙게 하는 것이 σ의 일이에요.'],
      table: {
        title: 'σ factor와 promoter (Figure 29.11)',
        head: ['σ', 'promoter', '−35', '−10'],
        rows: [
          ['σ70', 'standard (general)', 'TTGACA', 'TATAAT'],
          ['σ32', '[[heat-shock|heat shock]] promoter', 'TNNCNCNCTTGAA', 'CCCATNT'],
          ['그 밖', '[[nitrogen-starvation|nitrogen starvation]] promoter', 'CTGGGNA', 'TTGCA'],
        ],
      },
      cards: [
        { kind: '개념', st: 3, q: 'σ factor의 정의와 역할', fig: 'sigma29', a: `RNA polymerase가 [[promoter]]를 알아보고 붙게 하는 subunit (자리를 잡아 줌)
[[−10|-10]]과 [[−35|-35]] sequence와 interaction → RNA polymerase가 promoter에 [[specific|특이적]]하게 붙는 일을 맡음
없거나 일을 못 하면 결합 효율↓ → gene expression 방해
시작(initiation)할 때 돕는 helper, 늘 붙어 있지 않음` },
        { kind: '이름', st: 2, q: 'E. coli의 σ factor 종류', fig: 'sigma29', a: `E. coli σ factor [[7]]가지 (promoter 종류마다)
[[σ70|sigma 70]]: general / [[σ32|sigma 32]]: heat-shock gene / 그 밖: nitrogen starvation 같은 환경 조건
σ마다 알아보는 −10(−35) 서열이 조금씩 달라 필요한 gene만 발현` },
      ],
    },
    {
      k: '29.1h', title: 'SDS-PAGE로 본 subunit과 specificity factor σ', en: 'RNA polymerase structure: sigma as a specificity factor', src: 'p.9 · Table 29.1',
      figs: ['sds29'],
      lead: 'RNA polymerase의 subunit은 SDS-PAGE로 크기에 따라 나눌 수 있어요. 큰 것은 천천히, 작은 것은 빨리 내려가요. β′와 β는 155 kd와 151 kd로 크기가 비슷해 거의 겹치고, 그 아래로 σ70과 α가 있어요. ω는 10 kd로 너무 작아서 gel에서 보이지 않아요. σ는 core polymerase가 특정 gene을 transcription하게 이끄는 specificity factor예요.',
      pts: ['1207: “베타하고 베타프라임이 거의 비슷해. 전기영동을 내려보면 이렇게 겹칩니다.” ω는 사이즈가 10밖에 안 돼서 그림에 보이지 않는다고 했어요.', '1207: gel은 그물 구조라서 큰 것은 구멍을 지날 때 걸려 늦게 가고, 작은 것은 금방 지나가요. 위에서 아래로 내려가니 작은 것이 아래에 있어요. “전기영동이라고 하는 것은 결국에 물질의 사이즈를 가지고 분해하는 거예요.”', '1207: σ는 specificity factor예요. “시그마가 만약에 없으면 Transcation activity가 엄청나게 낮습니다.”', '1207: core는 σ를 뺀 RNA polymerase 부분이에요. 여기에 σ가 붙어야 holoenzyme가 되고, σ의 도움으로 promoter를 알아볼 수 있어요.'],
      traps: ['core는 α2ββ′ω이고 holoenzyme는 core + σ예요. 둘을 바꿔 쓰지 않아요.', 'SDS-PAGE에서는 band가 네 개만 보여요. ω가 빠지는 이유도 같이 써요. 10 kd로 너무 작아요.'],
      cards: [
        { kind: '그림', st: 2, q: 'SDS-PAGE로 본 RNA polymerase의 subunit', fig: 'sds29', a: `큰 것은 [[천천히|느리게]] 내려가 위에, 작은 것은 빨리 내려가 아래에 (gel의 그물 구조)
위에서부터 [[β′|β'|beta prime]](155 kd)와 β(151 kd)가 거의 겹침 → σ70 → α(37 kd)
[[ω|omega]](10 kd)는 너무 작아 보이지 않음` },
        { kind: '개념', st: 2, q: 'core polymerase, holoenzyme, specificity factor', fig: 'sds29', a: `core polymerase = [[α2ββ′ω|α2ββ'ω]]
holoenzyme = core + σ
σ = [[specificity factor]]: core가 특정 gene을 transcription하게 이끎 (promoter를 알아봄)
σ가 없으면 core의 transcription activity가 [[아주 낮음|매우 낮음|낮음]]` },
      ],
    },
    {
      k: '29.1i', title: 'Closed complex와 open complex: DNA를 푸는 곳', en: 'RNA polymerases must unwind the template double helix', src: 'p.6 · p.10 · p.12 · Figure 29.12',
      lead: 'holoenzyme가 σ의 도움으로 promoter를 찾아 −35와 −10에 붙은 상태가 closed promoter complex예요. 그다음 −10 box와 +1 사이를 국소적으로 풀어 open promoter complex를 만들어요. 풀린 곳이 약 17 bp의 transcription bubble이고, −35는 double helix 그대로예요. 푸는 것은 helicase가 아니라 RNA polymerase 자체예요.',
      pts: ['1207: “버블의 위치가 중요해요.” +1에서 첫 염기가 들어가니 +1은 bubble 안쪽에 있어야 한다고 했어요.', '1207: 꼬여 있는 DNA에 붙기만 한 것이 closed complex이고, 붙어서 풀기 시작해 일부가 풀린 것이 open complex예요. open complex가 되면 mRNA를 만들 준비를 다 마친 거라고 했어요.', '1207: DNA replication에서는 helicase가 ATP를 써서 풀었어요. RNA 합성에서는 “그냥 RNA 폴 자체가 해주는 거예요.”', '1207: 풀리는 곳은 −10 box와 ts(+1) 사이인데, 이 사이는 대충 11 bp라서 17 bp가 되지 않아요. “그러면 17베이스페어인데 이것밖에 안 돼요. 그거에 대한 질문을 좀 할 수는 있겠지.” 답은 29.1k의 실험과 extended −10 box예요.', '슬라이드: 약 17 bp가 풀리면 metal active site가 single-stranded DNA를 template로 써요. transcription은 +1, 곧 transcription start site(ts)에서 시작해요.'],
      traps: ['DNA를 푸는 것은 helicase가 아니라 RNA polymerase(holoenzyme) 자체예요. DNA 합성과 RNA 합성의 차이로도 써요.', '풀리는 곳은 −10 box와 +1 사이예요. −35는 double helix 그대로예요.'],
      cards: [
        { kind: '개념', st: 3, q: 'closed promoter complex vs open promoter complex', fig: 'init29', a: `closed: holoenzyme가 σ의 도움으로 promoter(−35, −10)를 찾아 붙은 상태, DNA는 아직 [[double helix|이중 나선]]
open: holoenzyme가 [[−10|-10]] box와 [[+1]](ts) 사이를 국소적으로 풀어 transcription bubble을 만든 상태, 약 [[17]] bp
−35는 double helix 그대로, 푸는 것은 helicase가 아니라 [[RNA polymerase|holoenzyme|RNA polymerase 자체]]` },
      ],
    },
    {
      k: '29.1j', title: 'Transcription initiation 4단계와 σ의 재사용', en: 'Transcription initiation in four steps and reuse of sigma', src: 'p.11 · p.12 · p.14',
      figs: ['init29'],
      lead: 'initiation은 네 단계예요. holoenzyme가 promoter에 붙어 closed promoter complex가 되고, DNA를 풀어 open promoter complex가 돼요. promoter에 머문 채 처음 10개까지의 nucleotide를 이은 것이 initial transcribing complex예요. RNA가 template와 안정한 hybrid를 이룰 만큼 길어지면 promoter를 떠나 elongation으로 가요. 이것이 promoter clearance이고, 이때 σ가 떨어져 다른 core polymerase에 다시 쓰여요.',
      pts: ['1207: 네 단계는 closed promoter complex, open promoter complex, initial transcribing complex, promoter clearance예요. “용어를 좀 알아둬야 된다.”', '1207: initial transcribing complex까지는 holoenzyme와 σ가 움직이지 않아요. 열린 곳이 17 bp밖에 안 돼서 곧 꽉 차면, 앞을 풀고 뒤를 다시 감으며 이동한다고 했어요.', '1207: 이동하기 시작하면 initiation이 아니라 elongation이라서 σ의 역할은 끝나요. “그래서 Sigma Factor는 여기서 떨어져 나가요.”', '1207: “시그마 팩터는 생각보다 만들기 어려워.” 그래서 떨어진 σ는 없어지지 않아요. 다른 RNA polymerase에 붙어 second-round transcription을 도와요(reuse).', '슬라이드: σ는 transcription initiation에만 관여하고 elongation에는 관여하지 않아요. 대개 elongation이 시작될 때 떨어져요.'],
      traps: ['네 단계의 이름을 정확히 써요. 3단계는 initial transcribing complex, 4단계는 promoter clearance예요.', 'σ가 떨어지는 것은 4단계 promoter clearance, 곧 elongation이 시작될 때예요. 11쪽의 “lost (?)”는 14쪽에서 “lost and reused”로 고쳐졌어요.'],
      table: {
        title: 'Transcription initiation 4단계',
        head: ['단계', '이름', '하는 일', 'σ'],
        rows: [
          ['1', '[[closed promoter complex|closed complex]]', 'holoenzyme가 σ의 도움으로 promoter(−35, −10)에 붙음', '붙어 있음'],
          ['2', '[[open promoter complex|open complex]]', '−10 box와 +1 사이 약 17 bp를 풀어 bubble을 만듦', '붙어 있음'],
          ['3', '[[initial transcribing complex]]', 'promoter에 머문 채 처음 [[10]]개까지 nucleotide를 이음', '붙어 있음'],
          ['4', '[[promoter clearance]]', '안정한 RNA-DNA hybrid가 되면 promoter를 떠나 elongation', '[[떨어져 재사용|떨어짐|released|reused]]'],
        ],
      },
      cards: [
        { kind: '이름', st: 3, q: 'Transcription initiation 4단계', fig: 'init29', a: `① [[closed promoter complex|closed complex]]: holoenzyme(core + σ)가 promoter에 붙음
② [[open promoter complex|open complex]]: −10 box와 +1 사이를 풀어 transcription bubble
③ [[initial transcribing complex]]: promoter에 머문 채 처음 [[10]]개까지 nucleotide를 이음
④ [[promoter clearance]]: RNA가 template와 안정한 hybrid를 이룰 만큼 길어지면 promoter를 떠나 elongation, 이때 σ가 떨어짐` },
        { kind: '개념', st: 2, q: 'σ factor의 재사용', fig: 'init29', a: `σ는 [[initiation]]에만 관여 (올바른 promoter를 찾아 holoenzyme가 붙게 돕는 helper)
elongation에는 관여하지 않아 promoter clearance 때 떨어짐
떨어진 σ는 다른 core polymerase에 붙어 [[second-round transcription|second round]]에 다시 쓰임 = [[reuse|재사용]]
수업: σ는 “생각보다 만들기 어려워”` },
      ],
    },
    {
      k: '29.1k', title: 'Bubble이 생기는 곳을 찾는 실험: DMS와 S1 nuclease', en: 'Local DNA melting at the promoter', src: 'p.13 · p.15',
      figs: ['dms29'],
      lead: 'bubble이 정확히 어디에 생기는지 실험으로 확인했어요. RNA polymerase가 붙어 DNA를 푼 상태에서 dimethyl sulfate(DMS)를 넣으면, 풀린 곳의 adenine N1에 methyl기가 붙어요. 그러면 polymerase를 떼어도 그 A는 T와 다시 짝을 짓지 못해요. single strand만 자르는 S1 nuclease로 자르고, 표지한 조각을 전기영동하면 band가 −9에서 +3 사이에 나와요. 그곳이 풀린 곳이에요.',
      pts: ['1207: “딱 봐도 시험 문제 알 것 같지 않아요?” promoter가 풀리는 곳을 찾는 experimental method예요.', '1207: A와 T는 수소 결합 두 개로 붙어요. 하나는 H와 O, 하나는 N과 H 사이인데, DMS가 그 N1에 methyl기를 붙이면 A와 T가 더 이상 결합하지 못해요. G와 C는 결합할 수 있어요.', '1207: S1 nuclease는 double strand는 분해하지 못하고 single strand만 잘라요. 그래서 A와 T가 다시 짝을 짓지 못한 곳만 잘린다고 했어요.', '1207: DNA 끝에 동위원소를 붙여 두어서, 잘린 조각을 전기영동하고 감광하면 진한 band가 보여요. 예에서는 +3부터 −9까지 band가 나왔어요.', '1207: +3에서 −9면 12–13 bp라서 17 bp보다 적어요. 실제로는 −10에서 끝나지 않고 몇 bp 앞의 extended −10 box까지 풀어서 −11까지도 풀리고, 약 17 bp가 된다고 했어요.', '슬라이드: 풀리는 곳은 대개 AT-rich region이고, RNA polymerase가 이곳을 녹여요. holoenzyme가 −35와 −10에 붙은 뒤 −9에서 +3이 풀리는데 실제로는 −11부터 시작해요(p.15).'],
      traps: ['DMS와 S1 nuclease의 역할을 따로 써요. DMS는 풀린 A의 N1을 methylation해 다시 짝을 못 짓게 하고, S1 nuclease는 single strand만 잘라요.', 'band가 나온 위치, 곧 −9에서 +3이 풀린 위치예요. 17 bp와의 차이는 extended −10 box로 설명해요.'],
      cards: [
        { kind: '개념', st: 3, q: 'bubble 위치를 찾는 실험', fig: 'dms29', a: `원리: [[DMS|dimethyl sulfate]]가 풀린 adenine의 [[N1]]에 methyl기를 붙임 → A가 T와 다시 짝을 못 지음
과정: RNA polymerase를 붙여 DNA를 품 → DMS → polymerase를 뗌 → [[S1 nuclease]](single strand만 자름) → 표지한 조각을 전기영동
결과: band가 [[−9|-9]]에서 [[+3]] 사이 → 그곳이 풀린 곳 (12–13 bp)
해석: 실제로는 [[extended −10 box|extended -10 box|extended −10 element]]까지 풀려 −11부터, 약 17 bp` },
      ],
    },
    {
      k: '29.1l', title: 'β subunit가 핵심인 증거: rifampicin과 affinity labeling', en: 'Core polymerase functions in elongation: the role of β', src: 'p.14 · p.15',
      figs: ['beta29'],
      lead: 'core polymerase에서 실제로 RNA를 잇는 것은 β subunit예요. 두 실험으로 보였어요. 첫째, rifampicin에 죽는 세균과 버티는 세균의 RNA polymerase를 subunit으로 나눠 다시 섞었어요. β만 버티는 세균의 것이어도 전체가 rifampicin에 버텨요. 둘째, active site에만 붙는 ATP 유사체(reagent I)와 ³²P-UTP로 표지하면 β만 표지돼요. 그래서 β가 phosphodiester bond를 만들어요.',
      pts: ['1207: rifampicin은 transcription initiation을 막는 항생제예요. mRNA가 안 나오고 단백질도 안 만들어져 세균이 죽어요. 그런데 rifampicin을 넣어도 살아남는 resistant 세균이 있다고 했어요.', '1207: sensitive와 resistant 세균에서 RNA polymerase를 뽑아 subunit을 나누고, 하나씩 바꿔 끼워 다시 조합해 봤어요. α, β′, σ가 sensitive여도 β만 resistant면 전체가 rifampicin에 내성을 가졌어요. “진짜 제일 중요한 건 뭐냐? 바로 Beta가 제일 중요하다.”', '슬라이드: RNA chain elongation을 막는 streptolydigin으로 해도 결과가 같아서 β가 결정 인자(determinant)라는 것을 확인했어요.', '1207: “야 너네 시험공부할 때 이런 실험으로 입증하는 거 있잖아. 이걸 다 꼼꼼하게 봐야 돼. 알았지?”', '1207: reagent I을 active site의 amino group에 붙이고, A와 짝을 짓는 U에 P32 동위원소를 표지한 UTP를 넣었어요. β′, β, σ, α 가운데 β의 자리에서만 band가 떴어요. β가 NTP를 받아 phosphodiester bond를 만들어 elongation을 한다는 증거예요.', '1207: “앞 실험하고 요 실험하고 같이 하면 그렇지 연결을 설명하면 훨씬 더 답을 쓰기가 명확하겠지.” “별표를 막 두 개쯤 첨가할 때가 중요합니다. 이거 꼭 알아둬야 됩니다.”'],
      traps: ['녹음에서는 reagent I을 “아데닌”이라고 했어요. 답안에는 슬라이드대로 phosphate가 셋인 ATP 유사체(ATP analog)로 써요.', '실험마다 방법, 결과, 결론을 따로 쓰고, 마지막에 두 실험을 이어 β가 transcription의 핵심이라고 써요.'],
      cards: [
        { kind: '개념', st: 3, q: 'rifampicin 실험: β가 결정 인자', fig: 'beta29', a: `rifampicin = transcription [[initiation]]을 막는 항생제
sensitive 세균과 [[resistant]] 세균의 RNA polymerase를 subunit으로 나눠 다시 조합(reconstitute)
α, β′, σ는 sensitive + [[β|beta]]만 resistant → 전체가 rifampicin-resistant
→ β가 sensitivity와 resistance의 [[determinant|결정 인자]]
[[streptolydigin]](elongation을 막음)으로도 같은 결과` },
        { kind: '개념', st: 3, q: 'affinity labeling 실험: β가 phosphodiester bond를 만듦', fig: 'beta29', a: `affinity reagent I = phosphate가 셋인 [[ATP analog|ATP 유사체|ATP]] → active site의 [[amino group|amino기|NH2]]에 붙음
³²P로 표지한 [[UTP]]가 reagent I의 3′-OH와 phosphodiester bond를 만듦 (active site에서만 일어남)
전기영동하면 core subunit 가운데 β만 표지됨
→ active site는 β에 있거나 β 가까이, β가 [[phosphodiester bond]]를 만들어 elongation` },
      ],
    },
    {
      k: '29.1m', title: 'Elongation: bubble이 움직이는 방법', en: 'Elongation takes place at transcription bubbles that move along the DNA', src: 'p.7 · p.13 · p.16',
      figs: ['move29'],
      lead: 'elongation은 첫 phosphodiester bond가 생기면서 시작돼요. RNA polymerase는 앞쪽 DNA를 계속 풀고 뒤쪽 DNA를 계속 다시 감으면서 이동해요. 그래서 약 17 bp의 transcription bubble이 RNA polymerase와 함께 template를 따라 움직여요. termination signal을 만날 때까지 이어지고, bubble은 DNA 합성보다 느리게 움직여요.',
      pts: ['1207: RNA polymerase가 앞쪽을 꼬인 방향의 반대로 돌려 풀고, 뒤로 물러나는 쪽은 꼬인 방향으로 다시 꼬이게 만들어요. 푸는 것과 감는 것을 다 RNA polymerase가 한다고 했어요.', '1207: “Transcription Bubble은 고정된 게 아니라 이동을 하게 되고 그리고 그거에 따라서 똑같이 RNA 폴도 같이 이동을 한다. 그게 핵심 부분이라고 볼 수 있습니다.”', '1207: bubble을 움직이는 방법은 두 가지로 생각할 수 있어요. Hypothesis 1은 RNA polymerase 자체가 DNA를 따라 돌면서 푸는 것이에요. Hypothesis 2는 앞쪽을 unwinding, 뒤쪽을 rewinding하는 것이에요. 대부분의 생명체는 Hypothesis 2를 따라요.', '1207: Hypothesis 1처럼 하면 새로 합성된 RNA가 DNA하고 섞여 감기지만, Hypothesis 2는 그런 일이 없어 RNA가 따로 나온다고 했어요.', '1207: bubble은 끝없이 가지 않아요. gene이 끝나는 곳의 termination signal을 만나면 멈추고, RNA가 template에서 떨어져 나와요.'],
      traps: ['bubble은 한자리에 있지 않고 RNA polymerase와 같이 움직여요. 앞은 unwinding, 뒤는 rewinding이에요.', '맞는 것은 Hypothesis 2예요. 이유로 RNA가 DNA에 감겨 섞이지 않는다는 것을 써요.'],
      cards: [
        { kind: '개념', st: 2, q: 'transcription bubble의 이동', fig: 'move29', a: `RNA polymerase 앞쪽은 계속 [[unwinding|풀림]], 뒤쪽은 계속 [[rewinding|다시 감김]]
→ 약 17 bp의 bubble이 RNA polymerase와 함께 이동, [[termination signal]]을 만날 때까지
[[Hypothesis 2]]가 맞음: 앞에서 풀고 뒤에서 감음 (Hypothesis 1처럼 polymerase가 돌면 RNA가 DNA에 감겨 섞임)
bubble은 DNA 합성보다 [[느리게|천천히]] 이동` },
      ],
    },
    {
      k: '29.1n', title: 'Termination: hairpin-oligo(U)와 ρ protein', en: 'Sequences within the newly transcribed RNA signal termination', src: 'p.7 · p.8 · p.19',
      figs: ['term29', 'rho29'],
      lead: 'termination은 네 과정이에요. phosphodiester bond 만들기가 멈추고, RNA-DNA hybrid가 떨어지고, 풀렸던 DNA가 다시 감기고, RNA polymerase가 DNA에서 떨어져요. 어디서 끝날지 알려 주는 신호는 두 가지예요. 하나는 새로 합성된 RNA의 GC-rich hairpin과 그 뒤의 oligo(U)이고, 다른 하나는 ρ protein이에요.',
      pts: ['1207: “터미네이션은 시그널이 두 가지가 있어요.” 끝에서 다시 “하나 헤어핀 루프 스트럭처 두 번째, 로우 프로틴”이라고 했고, “그것도 한번 꼭 알아두면 좋겠어요.”', '1207: 서로 상보적인 서열(inverted repeat)이 있으면 자기들끼리 붙어 hairpin loop가 생겨요. 그러면 RNA polymerase가 더 가지 못하고 멈춘다고 했어요.', '1207: hairpin에는 C와 G가 많아요. A와 T는 수소 결합이 두 개지만 C와 G는 세 개라서 끊어내기가 더 어려워요. 그래서 RNA polymerase가 해결하지 못하고 거기서 끝나요.', '1207: 실제 gene 뒤편에는 이런 hairpin 구조를 만드는 서열이 있어서 “여기가 끝점이야”라고 알려 줘요.', '1207: ρ protein은 DNA의 ρ site를 알아봐요. ρ site는 gene 중간에도 있어서 길이가 다른 mRNA가 나올 수 있어요.', '1207: ρ protein은 mRNA에 붙어 RNA polymerase 쪽으로 거슬러 올라가요. ρ site의 서열을 만나면 RNA-DNA hybrid를 끊고 RNA를 잡아당겨요. “강제로 뜯어냅니다.” hairpin은 RNA polymerase가 못 지나가서 끝나지만, ρ는 지나갈 수 있는 곳을 강제로 끝내요.', '슬라이드: ρ protein은 RNA-DNA helicase이고 ATP hydrolysis로 움직여요. ρ를 넣는 때에 따라 RNA 크기가 달라요. ρ가 없으면 23S, 시작할 때 넣으면 10S, 30초 뒤면 13S, 2분 뒤면 17S예요.'],
      traps: ['termination 신호는 두 가지를 다 써요. hairpin-oligo(U)와 ρ protein이에요.', '슬라이드에서 hairpin은 새로 합성된 RNA에 생겨요(“Sequences within the newly transcribed RNA”). 녹음은 DNA처럼 설명했지만 답안에는 RNA로 써요.', 'termination 네 과정의 순서를 지켜요. bond 멈춤, hybrid 분리, DNA rewinding, polymerase가 떨어짐 순서예요.'],
      table: {
        title: 'Termination의 두 신호',
        head: ['', 'hairpin-oligo(U)', 'ρ protein'],
        rows: [
          ['신호', '새 RNA의 [[inverted repeat]]가 만든 GC-rich hairpin과 그 뒤의 U들', 'DNA의 [[ρ site|rho site]], gene 중간에도 있음'],
          ['끝내는 방법', 'RNA polymerase가 지나가지 못해 멈춤, G–C는 수소 결합 [[3]]개', 'RNA를 따라 올라가 hybrid를 끊음, RNA-DNA [[helicase]]가 ATP를 씀'],
          ['자리', 'gene 끝 가까이', 'ρ site마다, 넣는 때에 따라 RNA 크기가 다름'],
        ],
      },
      cards: [
        { kind: '개념', st: 3, q: 'termination의 네 과정', fig: 'term29', a: `① [[phosphodiester bond]] 만들기가 멈춤
② [[RNA-DNA hybrid]]가 떨어짐
③ 풀렸던 DNA가 다시 감김 ([[rewinding]])
④ RNA polymerase가 DNA에서 떨어짐` },
        { kind: '개념', st: 3, q: 'termination signal 두 가지', fig: 'term29', a: `① [[hairpin-oligo(U)|hairpin|hairpin loop|stem-loop]]: 새로 합성된 RNA의 inverted repeat가 GC-rich hairpin을 만들고 뒤에 oligo(U) → RNA polymerase가 못 지나가 멈춤, gene 끝 가까이
② [[ρ protein|rho protein|rho|ρ]]: ρ site를 알아봄, RNA-DNA helicase로 [[ATP]]를 써서 RNA를 따라 올라가 hybrid를 끊고 RNA를 떼어 냄 (강제 종료)` },
        { kind: '숫자', st: 1, q: 'ρ를 넣는 때와 RNA 크기', fig: 'rho29', a: `ρ 없음 → [[23S]]
시작할 때 → [[10S]]
30초 뒤 → [[13S]]
2분 뒤 → [[17S]]
ρ site가 gene 중간에도 있어서 늦게 넣을수록 긴 RNA가 나옴` },
      ],
    },
    {
      k: '29.1o', title: 'rRNA operon과 UP element, 전구체 RNA의 가공', en: 'Precursors of transfer and ribosomal RNA are cleaved after transcription', src: 'p.8 · p.10',
      figs: ['rrna29'],
      lead: 'rRNA는 16S, 23S, 5S 세 가지이고, gene 세 개가 promoter 하나에 같이 있는 rRNA operon이에요. 사이에 tRNA gene이 들어 있기도 해요. 한 번에 primary transcript로 만든 뒤 spacer를 잘라 내 각각의 rRNA와 tRNA가 돼요. rRNA gene의 promoter에는 −35, −10 앞에 UP element(−40 ~ −60)가 더 있어서 아주 강하게 발현돼요.',
      pts: ['1207: rRNA 세 종류를 따로따로 만들면 번거로워서 promoter는 하나이고 gene 세 개가 뒤에 같이 있어요. “이런 걸 우리가 뭐라고 그랬지?” 답은 operon이에요.', '1207: 다 같이 한 RNA로 나온 뒤 노란색 부분, 곧 spacer가 잘려 나가면서 16S, 23S, 5S rRNA가 따로 돼요.', '1207: ribosome은 빨리 많이 만들어야 단백질을 만들 때 효율적이라서, 이 promoter는 일반 promoter보다 훨씬 강력해요.', '1207: −35, −10, ts 말고도 −60에서 −40 사이에 UP element가 더 있어요. “얘 때문에 강력한 거예요.” additional promoter region이라서 expression level을 엄청나게 올려 준다고 했어요.', '1207: genome에는 rRNA operon이 여러 개 있어요. 한 군데보다 다섯, 여섯 군데에서 만드는 것이 훨씬 빨라요.', '1207: total RNA를 뽑아 전기영동하면 rRNA 자리가 시커멓고 두툼해요. “전체 발현되는 RNA의 거의 50% 이상이 Rrna예요.”', '슬라이드: rRNA gene에는 UP element라는 additional promoter region이 있고, 여기에 enhancer가 붙어요.'],
      traps: ['UP element는 −40 ~ −60에 있는 additional promoter region이에요. −35, −10과 함께 rRNA promoter를 강하게 해요.', 'rRNA가 많은 이유는 세 가지를 같이 써요. 한 operon에서 같이 만들고, UP element로 promoter가 강하고, operon이 여러 개예요.'],
      cards: [
        { kind: '개념', st: 2, q: 'rRNA operon과 가공', fig: 'rrna29', a: `rRNA 세 종류: [[16S]], [[23S]], [[5S]] → promoter 하나에 gene이 같이 있는 rRNA [[operon]] (사이에 tRNA gene이 있기도 함)
한 번에 [[primary transcript|primary RNA transcript]]로 만든 뒤 [[spacer]]를 잘라 내 각각의 rRNA와 tRNA가 됨` },
        { kind: '개념', st: 2, q: 'rRNA가 전체 RNA의 50% 이상인 이유', a: `① 세 rRNA를 한 operon에서 같이 만듦
② promoter에 [[UP element]](−40 ~ −60, additional promoter region)가 더 있어 아주 강함
③ genome에 rRNA operon이 [[여러 개|여러|많음]]
→ total RNA의 [[50]]% 이상이 rRNA` },
      ],
    },
  ],
};

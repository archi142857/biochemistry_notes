/* Ch29 RNA 합성 — 슬라이드 11(RNA synthesis and processing), 녹음 1202. 12/2 수업(p.1–6 위)까지. 24.2–24.4(eukaryote)는 Skip */
export default {
  n: 29,
  en: 'RNA Synthesis and Processing',
  ko: 'RNA 합성과 가공',
  slides: '슬라이드 11 (RNA Synthesis and Processing)',
  icon: 'rna',
  tagline: 'RNA polymerase가 promoter를 찾아 DNA를 조금 풀고, template strand를 읽어 5′ → 3′로 RNA를 만들어요. 시작점을 알기 때문에 primer가 필요 없어요.',
  scopeNote: '12/2 수업까지(슬라이드 p.1–6 위) 배운 내용만 문제로 만들었어요. DNA unwinding(open complex)부터 termination까지는 12/7 수업을 들은 뒤 더해요.',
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
      pts: ['1202: “왜 RNA는 합성될 때 RNA 프라이머가 필요 없을까?” 수업 중에 물었어요. 답은 promoter예요.', '1202: primer의 역할은 “여기서부터 시작해”를 알려 주는 것이에요. RNA polymerase는 시작점을 이미 알아서 primer 자체가 필요 없다고 했어요.', '1202: RNA는 gene이 있는 곳만 한 가닥으로 만들어서 Okazaki fragment가 생길 이유가 없어요. DNA는 두 가닥을 다 복제해서 생겨요.', '1202: 5′ 끝의 triphosphate는 RNA 합성이 5′ 끝에서 시작한다는 증거라고 했어요. DNA는 첫 염기가 아무것이나 될 수 있어요.', '1202: “DNA RNA 차이점 설명하라고 얘기할 것 같은데, 1~2가지가 아니잖아.” “나 낸다는 얘기 안 했어. 알고는 있어라.”'],
      traps: ['DNA와 RNA의 차이를 염기(T와 U)만 쓰면 “100점 만점에 10점”이에요. 효소, 재료, primer, 범위, Okazaki fragment, 5′ 끝, proofreading을 표로 비교해요.', 'primer가 필요 없는 이유는 RNA여서가 아니에요. promoter가 시작점을 알려 주기 때문이에요.'],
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
  ],
};

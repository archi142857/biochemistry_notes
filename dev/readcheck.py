#!/usr/bin/env python3
"""읽기 쉽게 검사 (docs/writing.md '읽기 쉽게'): 긴 문장, 문장 안 가운뎃점, 괄호 여럿, 숫자 뒤 조사.

  python3 dev/readcheck.py            # 개수와 가장 긴 문장
  python3 dev/readcheck.py --all      # 걸린 문장 모두
  python3 dev/readcheck.py --only sim # data / fig / sim / essay 중 하나만

노트 본문의 줄임 표기(카드 답, 그림 이름표)는 보지 않는다. 문장으로 쓰는 곳만 본다:
절 설명(lead), 수업 포인트(pts), 함정(traps), 범위 안내, 그림 캡션과 단계 설명, 서술 문항과 채점 포인트,
직접 해 보는 그림의 글(js/sim/*.js 문자열 중 한글이 든 것).
"""
import json, re, subprocess, sys, glob, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LONG = 70

JS = r"""
const D = await import(process.argv[1] + '/js/data.js');
const F = await import(process.argv[1] + '/js/figs.js');
const out = [];
const add = (kind, where, t) => { if (t && /[가-힣]/.test(t)) out.push([kind, where, String(t)]); };
for (const c of D.CHAPTERS) {
  add('data', `ch${c.n} tagline`, c.tagline); add('data', `ch${c.n} scope`, c.scopeNote);
  for (const s of c.sections) { add('data', `${s.k} lead`, s.lead); (s.pts || []).forEach((x) => add('data', `${s.k} pt`, x)); (s.traps || []).forEach((x) => add('data', `${s.k} trap`, x)); add('data', `${s.k} after`, s.after); }
}
for (const e of D.ESSAYS) { add('essay', `${e.id} q`, e.q); (e.pts || []).forEach((x, i) => add('essay', `${e.id} pt${i + 1}`, x)); add('essay', `${e.id} trap`, e.trap); }
for (const [id, f] of Object.entries(F.FIGS)) { add('fig', `${id} caption`, f.caption); (f.steps || []).forEach(([a, b], i) => add('fig', `${id} step${i + 1}`, b)); }
console.log(JSON.stringify(out));
"""

def strings():
    r = subprocess.run(['node', '--input-type=module', '-e', JS, ROOT], capture_output=True, text=True, check=True)
    items = json.loads(r.stdout)
    for f in sorted(glob.glob(os.path.join(ROOT, 'js/sim/*.js'))):
        src = open(f, encoding='utf-8').read()
        name = os.path.basename(f)
        for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`", src):
            t = m.group(1) or m.group(2) or ''
            if re.search(r'[가-힣]', t) and len(t) >= 12:
                line = src.count('\n', 0, m.start()) + 1
                items.append(['sim', f'{name}:{line}', re.sub(r'\$\{[^}]*\}', '○', t)])
    return items

def plain(t):
    t = re.sub(r'\[\[([^\]|]+)(\|[^\]]*)?\]\]', r'\1', t)
    return t.replace('**', '')

def sentences(t):
    return [x.strip() for x in re.split(r'(?<=[.?])\s+|\n', plain(t)) if x.strip()]

# 숫자와 로마 숫자 뒤 조사. 영어로 읽든(원, 투, 세븐) 한국어로 읽든(일, 이, 칠) 받침이 같은 것만 본다.
# 1, 7은 받침이 있고 2, 4, 5는 없다. 0, 3, 6, 8, 9는 읽는 법에 따라 갈려서(C6와, C6과 둘 다 씀) 보지 않는다.
# 로마 숫자: I(원, 일)은 받침이 있고 II, IV(투, 이, 포, 사)는 없다. III(쓰리, 삼)은 보지 않는다.
BAT = {'1': True, '7': True, '2': False, '4': False, '5': False}
PAIRS = [('는', '은'), ('가', '이'), ('를', '을'), ('와', '과')]
SUB = str.maketrans('₀₁₂₃₄₅₆₇₈₉', '0123456789')
def wrong(bat, p):
    for no, yes in PAIRS:
        if bat and p == no: return yes
        if not bat and p == yes: return no
    return None
def particle_errors(s):
    errs = []
    for m in re.finditer(r'(?<![0-9₀-₉.,])([0-9₀-₉])(는|은|가|이|를|을|와|과)(?=[\s,.)]|$)', s):
        d = m.group(1).translate(SUB)
        if d in BAT:
            w = wrong(BAT[d], m.group(2))
            if w: errs.append(f'{m.group(1)}{m.group(2)} → {m.group(1)}{w}')
    for m in re.finditer(r'(?<=\s)(I|II|IV)(는|은|가|이|를|을|와|과)(?=[\s,.)]|$)', s):
        w = wrong(m.group(1) == 'I', m.group(2))
        if w: errs.append(f'{m.group(1)}{m.group(2)} → {m.group(1)}{w}')
    return errs

# 괄호 안에서 설명하는 문장: 괄호가 셋 이상이거나, 괄호 하나에 한국어가 14자 넘게 들었다.
def heavy_paren(s):
    inner = [x for x in re.findall(r'\(([^()]*)\)', s) if not re.fullmatch(r"[A-Za-z0-9+−\-′,.* ]{1,6}", x)]
    return len(inner) >= 3 or any(re.search(r'[가-힣]', x) and len(x) > 14 for x in inner)

def main():
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
    show_all = '--all' in sys.argv
    hits = {'long': [], 'dot': [], 'paren': [], 'josa': []}
    n = 0
    for kind, where, t in strings():
        if only and kind != only: continue
        for s in sentences(t):
            n += 1
            if len(s) > LONG: hits['long'].append((len(s), kind, where, s))
            if re.search(r'[가-힣a-z0-9)]\s·\s[가-힣a-zA-Z(]', s) and kind != 'sim' or (kind == 'sim' and re.search(r'[가-힣]\s·\s[가-힣]', s) and not re.search(r'(meta|·\s\$|Enter|Esc)', s)):
                hits['dot'].append((len(s), kind, where, s))
            if heavy_paren(s): hits['paren'].append((len(s), kind, where, s))
            for e in particle_errors(s): hits['josa'].append((0, kind, where, f'{e}  | {s}'))
    by = {}
    for L, kind, where, _ in hits['long']:
        f = where.split(':')[0] if kind == 'sim' else re.sub(r'\d+$', '', where.split(' ')[-1])
        by[f'{kind} {f}'] = by.get(f'{kind} {f}', 0) + 1
    print('긴 문장 자리별:', ', '.join(f'{k} {v}' for k, v in sorted(by.items(), key=lambda x: -x[1])))
    print(f'문장 {n}개 · 긴 문장(>{LONG}자) {len(hits["long"])} · 가운뎃점 {len(hits["dot"])} · 괄호 안 설명 {len(hits["paren"])} · 조사 {len(hits["josa"])}')
    for k, label in (('josa', '조사'), ('dot', '가운뎃점'), ('paren', '괄호 안 설명'), ('long', '긴 문장')):
        rows = sorted(hits[k], key=lambda x: -x[0])
        if not rows: continue
        print(f'\n## {label}')
        for L, kind, where, s in (rows if show_all else rows[:12]):
            print(f'{L:4d} {kind:5s} {where} | {s}')

if __name__ == '__main__':
    main()

"""올리기 전에 돌리는 도장 찍기: index.html의 CSS · JS 주소에 내용 해시(?v=)를 붙입니다.

GitHub Pages는 파일을 몇 분 동안 브라우저에 남겨 두기 때문에, 새 index.html이 예전 style.css · main.js와 섞여
화면이 깨질 수 있습니다. 파일 내용이 바뀌면 주소도 바뀌게 해서 늘 새 파일을 받게 합니다.
JS 모듈끼리의 import는 index.html의 import map이 해시 붙은 주소로 바꿔 줍니다.
링크 미리보기 그림(og:image)에도 해시를 붙이고, 단원 페이지(ch15.html …)를 index.html에서 다시 만듭니다. 카카오톡은 그림 주소마다 미리보기 그림을 따로 남겨 두어서,
그림을 바꿔도 주소가 같으면 예전 그림(또는 그림 없음)이 계속 뜹니다.

사용: python3 dev/stamp.py
"""
import hashlib
import html as H
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent


def short_hash(p: pathlib.Path) -> str:
    return hashlib.sha1(p.read_bytes()).hexdigest()[:8]


def main() -> None:
    js = sorted((ROOT / 'js').rglob('*.js'))
    imports = {}
    for p in js:
        rel = './' + p.relative_to(ROOT).as_posix()
        imports[rel] = f'{rel}?v={short_hash(p)}'
    block = '<script type="importmap">\n' + json.dumps({'imports': imports}, indent=1, ensure_ascii=False) + '\n</script>'

    path = ROOT / 'index.html'
    html = path.read_text(encoding='utf-8')
    if 'type="importmap"' in html:
        html = re.sub(r'<script type="importmap">.*?</script>', lambda _: block, html, flags=re.S)
    else:
        html = re.sub(r'(<link rel="stylesheet" href="css/style\.css)', lambda m: block + '\n' + m.group(1), html, count=1)
    css = ROOT / 'css' / 'style.css'
    html = re.sub(r'href="css/style\.css(\?v=[0-9a-f]+)?"', f'href="css/style.css?v={short_hash(css)}"', html)
    html = re.sub(r'src="js/main\.js(\?v=[0-9a-f]+)?"', f'src="js/main.js?v={short_hash(ROOT / "js" / "main.js")}"', html)
    og = ROOT / 'og-image.png'
    html = re.sub(r'(<meta (?:property="og:image"|name="twitter:image") content="[^"?]+/og-image\.png)(\?v=[0-9a-f]+)?"', lambda m: f'{m.group(1)}?v={short_hash(og)}"', html)
    path.write_text(html, encoding='utf-8')
    n = chapter_pages(html)
    print(f'stamped {len(imports)} modules + style.css + og-image, 단원 페이지 {n}개')


def chapter_pages(html: str) -> int:
    """단원 페이지 chNN.html: index.html과 같고 제목과 링크 미리보기(og)만 그 단원 것.
    서버(Worker)에서 …/ch19로 열리고, 카카오톡 같은 미리보기가 단원마다 다른 제목과 그림(og/chNN.png)을 가져간다."""
    origin = re.search(r'<meta property="og:url" content="(https?://[^"/]+)/?"', html).group(1)
    q = lambda v: H.escape(v, quote=True)
    count = 0
    for f in sorted((ROOT / 'js' / 'data').glob('ch*.js')):
        src = f.read_text(encoding='utf-8')
        num = int(re.search(r'\bn:\s*(\d+)', src).group(1))
        ko = re.search(r"\bko:\s*'((?:[^'\\]|\\.)*)'", src).group(1)
        tag = re.search(r"\btagline:\s*'((?:[^'\\]|\\.)*)'", src).group(1)
        title = f'{num} {ko} · Biochemistry Notes'
        img = ROOT / 'og' / f'ch{num}.png'
        page = html.replace('<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- dev/stamp.py가 index.html에서 만든 단원 페이지(링크 미리보기용). 고칠 때는 index.html을 고치고 stamp.py를 돌린다 -->\n', 1)
        page = re.sub(r'<title>[^<]*</title>', lambda _: f'<title>{q(title)}</title>', page, count=1)
        page = re.sub(r'<meta name="description" content="[^"]*">', lambda _: f'<meta name="description" content="{q(tag)}">', page, count=1)
        page = re.sub(r'<meta property="og:url" content="[^"]*">', lambda _: f'<meta property="og:url" content="{origin}/ch{num}">', page, count=1)
        page = re.sub(r'<meta property="og:title" content="[^"]*">', lambda _: f'<meta property="og:title" content="{q(title)}">', page, count=1)
        page = re.sub(r'<meta property="og:description" content="[^"]*">', lambda _: f'<meta property="og:description" content="{q(tag)}">', page, count=1)
        if img.exists():
            page = re.sub(r'<meta property="og:image" content="[^"]*">', lambda _: f'<meta property="og:image" content="{origin}/og/ch{num}.png?v={short_hash(img)}">', page, count=1)
            page = re.sub(r'<meta property="og:image:alt" content="[^"]*">', lambda _: f'<meta property="og:image:alt" content="{q(f"{num}장 {ko}: 단원 손그림과 큰 번호 {num}, 단원 이름과 한 줄 요약")}">', page, count=1)
        (ROOT / f'ch{num}.html').write_text(page, encoding='utf-8')
        count += 1
    return count


if __name__ == '__main__':
    main()

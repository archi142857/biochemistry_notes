"""올리기 전에 돌리는 도장 찍기: index.html의 CSS · JS 주소에 내용 해시(?v=)를 붙입니다.

GitHub Pages는 파일을 몇 분 동안 브라우저에 남겨 두기 때문에, 새 index.html이 예전 style.css · main.js와 섞여
화면이 깨질 수 있습니다. 파일 내용이 바뀌면 주소도 바뀌게 해서 늘 새 파일을 받게 합니다.
JS 모듈끼리의 import는 index.html의 import map이 해시 붙은 주소로 바꿔 줍니다.
링크 미리보기 그림(og:image)에도 해시를 붙입니다. 카카오톡은 그림 주소마다 미리보기 그림을 따로 남겨 두어서,
그림을 바꿔도 주소가 같으면 예전 그림(또는 그림 없음)이 계속 뜹니다.

사용: python3 dev/stamp.py
"""
import hashlib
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
    print(f'stamped {len(imports)} modules + style.css + og-image')


if __name__ == '__main__':
    main()

"""링크 미리보기 그림(1200×630)을 다시 찍는다: og-image.png(처음 화면)와 og/chNN.png(단원마다).

먼저:  python3 -m http.server 8765        (레포 맨 위에서)
그다음: python3 dev/og.py [주소]           (기본 http://localhost:8765)
찍은 뒤 python3 dev/stamp.py 를 돌려 그림 주소의 ?v=와 단원 페이지(chNN.html)를 새로 만든다.
"""
import os
import re
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

O = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765').rstrip('/')
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CHS = sorted(int(m.group(1)) for f in os.listdir(os.path.join(ROOT, 'js', 'data')) if (m := re.fullmatch(r'ch(\d+)\.js', f)))


def save(png, out):
    Image.open(png).convert('RGB').save(out, optimize=True)
    print(os.path.relpath(out, ROOT), os.path.getsize(out) // 1024, 'KB')


with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=1, locale='ko-KR')
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    os.makedirs(os.path.join(ROOT, 'og'), exist_ok=True)
    for ch in [None] + CHS:
        pg.goto(O + '/dev/og.html' + (f'?ch={ch}' if ch else ''), wait_until='networkidle')
        pg.wait_for_function("document.body.dataset.ready === '1'", timeout=20000)
        pg.wait_for_timeout(300)
        tmp = '/tmp/og-shot.png'
        pg.screenshot(path=tmp)
        save(tmp, os.path.join(ROOT, 'og-image.png') if ch is None else os.path.join(ROOT, 'og', f'ch{ch}.png'))
    b.close()
if errs:
    sys.exit('페이지 오류: ' + ' | '.join(errs))

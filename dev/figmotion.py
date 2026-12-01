"""움직이는 그림 확인: 단계 하나를 시각마다 찍어 한 장으로 모은다(docs/interactive.md ‘움직이는 그림’).
python3 dev/figmotion.py 페이지 그림id 단계 시각들 [주소]
예: python3 dev/figmotion.py ch19.html bf 3 0.4,1.2,2.0  → /tmp/figmotion/bf_3.png
단계를 0으로 주면 ‘전체’로 본다(1단계부터 차례로)."""
import sys, os, asyncio
from playwright.async_api import async_playwright
from PIL import Image

page, fid, k, times = sys.argv[1], sys.argv[2], int(sys.argv[3]), [float(x) for x in sys.argv[4].split(',')]
base = sys.argv[5] if len(sys.argv) > 5 else 'http://localhost:8765/'
out = '/tmp/figmotion'


async def main():
    os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1280, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(base + page, wait_until='networkidle')
        await pg.wait_for_timeout(500)
        fg = pg.locator(f'#fig-{fid}')
        await fg.scroll_into_view_if_needed()
        await pg.wait_for_timeout(300)
        v = 'step' if k else 'view'
        await pg.evaluate("""([id, v, k]) => { const fg = document.getElementById('fig-' + id);
          const b = fg.querySelector(`[data-act=fig-mode][data-v=${v}]`); if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
          if (k) fg.querySelector(`[data-act=sf-go][data-i='${k}']`).click(); }""", [fid, v, k])
        shots, t0 = [], 0
        for t in times:
            await pg.wait_for_timeout(int((t - t0) * 1000))
            t0 = t
            path = f'{out}/{fid}_{k}_{t:.1f}.png'
            await fg.locator('.fg-svg').screenshot(path=path)
            shots.append(path)
        await b.close()
    ims = [Image.open(x) for x in shots]
    w, h = ims[0].size
    cols = min(3, len(ims))
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new('RGB', (w * cols, h * rows), 'white')
    for i, im in enumerate(ims):
        sheet.paste(im, ((i % cols) * w, (i // cols) * h))
    sheet.save(f'{out}/{fid}_{k}.png')
    print(f'{out}/{fid}_{k}.png', 'errors:', errs[:3] or 'none')


asyncio.run(main())

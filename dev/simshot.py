"""개발용: dev/sim.html로 그림 하나를 열고 조작한 뒤 찍는다.
사용: python3 dev/simshot.py nitro [폭] [JS 조작] [기다릴 ms] [저장 경로]"""
import sys, asyncio
from playwright.async_api import async_playwright


async def main():
    name = sys.argv[1]
    w = int(sys.argv[2]) if len(sys.argv) > 2 else 1000
    act = sys.argv[3] if len(sys.argv) > 3 else ''
    wait = int(sys.argv[4]) if len(sys.argv) > 4 else 800
    out = sys.argv[5] if len(sys.argv) > 5 else '/tmp/simshot.png'
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': w, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None)
        await pg.goto(f'http://localhost:8765/dev/sim.html?s={name}', wait_until='networkidle')
        await pg.wait_for_timeout(600)
        if act:
            for part in act.split(';;'):
                part = part.strip()
                if part.startswith('click:'):
                    await pg.click(part[6:], force=True)
                    await pg.wait_for_timeout(250)
                elif part.startswith('wait:'):
                    await pg.wait_for_timeout(int(part[5:]))
                elif part:
                    try:
                        await pg.evaluate(part)
                    except Exception as e:
                        print('act error', str(e).splitlines()[0])
        await pg.wait_for_timeout(wait)
        await pg.locator('#box').screenshot(path=out)
        try:
            st = await pg.evaluate("JSON.stringify(window.st, (k, v) => (v instanceof Element ? undefined : v)).slice(0, 600)")
            print('state', st)
            print('say', await pg.inner_text('#box .sim-say'))
        except Exception as e:
            print('state error', str(e).splitlines()[0])
        print('errors', errs)
        await b.close()

asyncio.run(main())

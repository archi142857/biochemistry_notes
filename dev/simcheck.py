"""직접 해 보는 그림(js/sim) 시험. interact.py가 부르고, 따로 돌릴 수도 있다.
사용: python3 dev/simcheck.py [기본 주소] [단원 …]   (예: python3 dev/simcheck.py http://localhost:8765/ 24 28)
"""
import sys, asyncio, json, math

ST = "(async (id) => { const m = await import('./js/sim/index.js'); return m.sims().find(x => x.el.id === id)._st; })"


async def run(pg, ok, go, only=None):
    want = lambda n: not only or n in only
    print('· 직접 해 보는 그림')
    await pg.set_viewport_size({'width': 1280, 'height': 900})
    # 단원마다 그림이 화면에 들어오면 붙는다
    for ch in [c for c in (15, 16, 17, 18, 19, 20, 24, 28) if want(c)]:
        await go(pg, f'ch{ch}', 500)
        ids = await pg.evaluate("[...document.querySelectorAll('.sim[data-sim]')].map(e => e.id)")
        for sid in ids:
            await pg.evaluate(f"document.getElementById({json.dumps(sid)}).scrollIntoView({{block:'center', behavior:'instant'}})")
            await pg.wait_for_timeout(700)
        r = await pg.evaluate("[...document.querySelectorAll('.sim[data-sim]')].filter(e => !e.classList.contains('sim-on')).map(e => e.id)")
        if ids:
            ok(not r, f'{ch}장 그림 {len(ids)}개가 붙는다 ' + ' '.join(r))
    SIM = "(async (id) => { const m = await import('./js/sim/index.js'); const s = m.sims().find(x => x.el.id === 'sim-' + id); const t = s._st; return { g: Math.round(t.g), c: t.c.join(','), made: t.made, hp: t.hp, block: t.block }; })"

    async def spin(sel, deg, step=5):
        bb = await (await pg.query_selector(sel)).bounding_box()
        cx, cy, r = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2, bb['width'] * 0.35
        await pg.mouse.move(cx + r, cy)
        await pg.mouse.down()
        n = int(abs(deg) / step)
        for k in range(1, n + 1):
            a = math.radians(k * step * (1 if deg > 0 else -1))
            await pg.mouse.move(cx + r * math.cos(a), cy - r * math.sin(a))
        await pg.mouse.up()
        await pg.wait_for_timeout(300)

    async def open_sim(route, sid):
        await go(pg, route, 600)
        await pg.evaluate(f"document.getElementById({json.dumps(sid)}).scrollIntoView({{block:'center', behavior:'instant'}})")
        await pg.wait_for_timeout(900)

    if want(18):
        await go(pg, 'ch18:s-18-4b', 700)
        await pg.evaluate("document.getElementById('sim-atp').scrollIntoView({block:'center', behavior:'instant'})")
        await pg.wait_for_timeout(900)
        r = await pg.evaluate("[document.getElementById('sim-atp').classList.contains('sim-on'), [...document.querySelectorAll('#sim-atp .atp-k')].map(e => e.textContent).join(''), document.querySelector('#sim-atp .sim-meta').textContent]")
        ok(r[0] and r[1] == 'TLO' and r[2].startswith('γ 0°'), f'ATP synthase: 처음 모습은 슬라이드처럼 아래 T, 오른쪽 위 L, 왼쪽 위 O {r}')
        await spin('#sim-atp .atp-grip', 360)
        s = await pg.evaluate(SIM + "('atp')")
        meta = await pg.evaluate("document.querySelector('#sim-atp .sim-meta').textContent")
        ok(s['made'] == 3 and s['hp'] == 10 and '만든 ATP 3' in meta and 'H⁺ 10' in meta, f'γ를 반시계로 한 바퀴 돌리면 ATP 3개, H⁺ 10개 {s} {meta}')
        await pg.click('#sim-atp button:has-text("처음으로")')
        await spin('#sim-atp .atp-grip', -360)
        await pg.wait_for_timeout(900)
        s = await pg.evaluate(SIM + "('atp')")
        ok(s['made'] == -3 and s['hp'] == -10, f'시계로 한 바퀴 돌리면 ATP 3개를 분해하고 H⁺ 10개를 퍼낸다 {s}')
        await pg.click('#sim-atp button:has-text("처음으로")')
        await pg.click('#sim-atp .sim-ctl button:has-text("ADP + Pᵢ")')
        await spin('#sim-atp .atp-grip', 360)
        s = await pg.evaluate(SIM + "('atp')")
        say = await pg.inner_text('#sim-atp .sim-say')
        ok(s['block'] == 'adp' and 160 < s['g'] < 175 and s['made'] == 1 and '닫히지 못해요' in say, f'ADP가 없으면 빈 O 자리가 닫히지 못해 멈춘다 {s} {say}')
        await pg.click('#sim-atp .sim-ctl button:has-text("ADP + Pᵢ")')
        await pg.wait_for_timeout(900)
        s = await pg.evaluate(SIM + "('atp')")
        ok(s['block'] == '' and s['c'].startswith('adp'), f'ADP를 넣으면 O 자리가 ADP + Pᵢ를 받는다 {s}')
        await pg.click('#sim-atp .sim-ctl button:has-text("oligomycin")')
        g0 = (await pg.evaluate(SIM + "('atp')"))['g']
        await spin('#sim-atp .atp-grip', 90)
        s = await pg.evaluate(SIM + "('atp')")
        ok(s['g'] == g0 and 'oligomycin' in await pg.inner_text('#sim-atp .sim-say'), f'oligomycin을 켜면 돌지 않는다 {s}')
        await pg.click('#sim-atp button:has-text("처음으로")')
        await pg.focus('#sim-atp .atp-grip')
        await pg.keyboard.press('PageUp')
        await pg.wait_for_timeout(900)
        r = await pg.evaluate("[document.querySelector('#sim-atp .atp-grip').getAttribute('aria-valuenow'), [...document.querySelectorAll('#sim-atp .atp-k')].map(e => e.textContent).join('')]")
        ok(r[0] == '120' and r[1] == 'OTL', f'키보드 PageUp으로 120°: 아래 O, 오른쪽 위 T, 왼쪽 위 L {r}')
        await pg.click('#sim-atp .seg button:has-text("14")')
        ok('H⁺/ATP 4.7' in await pg.evaluate("document.querySelector('#sim-atp .sim-meta').textContent"), 'c subunit 14개면 ATP 하나에 H⁺ 4.7개')
        await pg.click('#sim-atp button:has-text("H⁺ 흐름으로")')
        await pg.wait_for_timeout(1200)
        s = await pg.evaluate(SIM + "('atp')")
        ok(s['g'] > 40, f'H⁺ 흐름으로 저절로 반시계로 돈다 {s}')
        await pg.click('#sim-atp .sim-ctl button:has-text("DNP")')
        await pg.wait_for_timeout(1800)
        g1 = (await pg.evaluate(SIM + "('atp')"))['g']
        await pg.wait_for_timeout(600)
        g2 = (await pg.evaluate(SIM + "('atp')"))['g']
        ok(g2 == g1 and 'DNP' in await pg.inner_text('#sim-atp .sim-say'), f'DNP로 Δp가 없어지면 H⁺ 흐름으로는 멈춘다 {g1} {g2}')
        await pg.click('#sim-atp .sim-ctl button:has-text("DNP")')
        await pg.click('#sim-atp button:has-text("멈춤")')
        await pg.click('#sim-atp .atp-asub')
        ok((await pg.inner_text('#sim-atp .sim-info')).startswith('a subunit'), 'a subunit을 누르면 이름과 하는 일이 나온다')
        ok(await pg.evaluate("!/undefined|NaN/.test(document.getElementById('sim-atp').innerText)"), 'ATP synthase 그림 글에 undefined, NaN 없음')

    if want(19):


        await open_sim('ch19:s-19-5c', 'sim-zscheme-count')
        await pg.click('#sim-zscheme-count button:has-text("photon 8개 세기")')
        for _ in range(40):
            await pg.wait_for_timeout(400)
            z = await pg.evaluate(ST + "('sim-zscheme-count')")
            if not z['seq']:
                break
        ok([z['ph2'], z['ph1'], z['o2'], z['nadph'], z['lumW'] + z['lumBf'], z['strQB'] + z['strBf'] + z['strFNR'], z['atp']] == [4, 4, 1, 2, 12, 10, 3], f"Z scheme: photon 8개 → O₂ 1, NADPH 2, lumen H⁺ 12, stroma H⁺ 10, ATP 3 {[z['o2'], z['nadph'], z['lumW'] + z['lumBf'], z['atp']]}")
        await pg.click('#sim-zscheme-count button:has-text("cyclic photon 4개")')
        for _ in range(40):
            await pg.wait_for_timeout(400)
            z = await pg.evaluate(ST + "('sim-zscheme-count')")
            if not z['seq']:
                break
        ok([z['ph1'], z['o2'], z['nadph'], z['lumBf'], z['atp']] == [4, 0, 0, 8, 2], f"cyclic photon 4개 → H⁺ 8, ATP 2, NADPH와 O₂ 없음 {[z['lumBf'], z['atp']]}")
        await pg.click('#sim-zscheme-count button:has-text("처음으로")')
        await pg.click('#sim-zscheme-count .sim-ctl button:has-text("diuron")')
        await pg.click('#sim-zscheme-count button:has-text("PS II에 빛")')
        await pg.wait_for_timeout(1500)
        await pg.click('#sim-zscheme-count button:has-text("PS II에 빛")')
        await pg.wait_for_timeout(200)
        ok('diuron' in await pg.inner_text('#sim-zscheme-count .sim-say'), 'diuron을 켜면 두 번째 PS II 빛은 쓰지 못한다')

        await open_sim('ch19:s-19-2b', 'sim-bactrc')
        for _ in range(2):
            await pg.click('#sim-bactrc button:has-text("빛 비추기")')
            await pg.wait_for_timeout(1700)
        await pg.wait_for_timeout(2500)
        z = await pg.evaluate(ST + "('sim-bactrc')")
        ok(z['qh2'] == 1 and z['out'] == 4 and z['cyc'] >= 1, f"세균: photon 2개 → QH₂ 1, 막 바깥 H⁺ 4, 전자가 돌아옴 {[z['qh2'], z['out'], z['cyc']]}")

        await open_sim('ch19:s-19-3c', 'sim-mn')
        for _ in range(4):
            await pg.click('#sim-mn button:has-text("섬광 하나")')
            await pg.wait_for_timeout(700)
        await pg.wait_for_timeout(2600)
        z = await pg.evaluate(ST + "('sim-mn')")
        ok(z['o2'] == 1 and z['e'] == 4 and z['h'] == 4 and z['i'] == 0, f"Mn center: 섬광 4번 → 전자 4, H⁺ 4, O₂ 1, 다시 S0 {[z['e'], z['h'], z['o2'], z['i']]}")
        ok(max(z['bars']) == z['bars'][2], f"어둠에 둔 엽록체는 세 번째 섬광에 O₂가 가장 많다 {[round(v, 2) for v in z['bars']]}")

        await open_sim('ch19:s-19-5a', 'sim-jagendorf')
        await pg.click('#sim-jagendorf .seg button:has-text("pH 4")')
        for _ in range(4):
            await pg.click('#sim-jagendorf button:has-text("담가 두기")')
        await pg.click('#sim-jagendorf .seg button:has-text("pH 8")')
        await pg.click('#sim-jagendorf button:has-text("재빨리 옮기기")')
        await pg.wait_for_timeout(6500)
        z = await pg.evaluate(ST + "('sim-jagendorf')")
        ok(z['atp'] > 80 and not z['run'], f"Jagendorf: pH 4에 담갔다가 pH 8로 옮기면 어둠에서 ATP {round(z['atp'])}")
        await pg.click('#sim-jagendorf button:has-text("처음으로")')
        await pg.click('#sim-jagendorf .seg button:has-text("pH 8")')
        await pg.click('#sim-jagendorf button:has-text("재빨리 옮기기")')
        await pg.wait_for_timeout(6500)
        z = await pg.evaluate(ST + "('sim-jagendorf')")
        ok(round(z['atp']) == 0, 'pH 4에 담그지 않고 옮기면 ATP가 생기지 않는다')

        await open_sim('ch19:s-19-6', 'sim-arrange')
        await pg.click('#sim-arrange .ar-tray button:text-is("PS I")')
        await pg.click('#sim-arrange [data-z="app"]')
        ok('여기가 아니에요' in await pg.inner_text('#sim-arrange .sim-say'), 'PS I을 겹친 곳에 놓으면 까닭과 함께 막는다')
        await pg.click('#sim-arrange [data-z="str"]')
        ok((await pg.evaluate(ST + "('sim-arrange')"))['placed'].get('ps1') == 'str', 'PS I은 stroma에 닿는 곳에 붙는다')

    if want(20):
        await open_sim('ch20:s-20-1e', 'sim-calvin')
        await pg.click('#sim-calvin .sim-ctl button:has-text("aldolase (C4 + C3)")', force=True)
        ok('재료가 모자라요' in await pg.inner_text('#sim-calvin .sim-say'), 'Calvin cycle: 재료가 없는 효소를 누르면 필요한 것을 알려 준다')
        await pg.click('#sim-calvin button:has-text("한 바퀴 자동으로")')
        for _ in range(90):
            await pg.wait_for_timeout(400)
            z = await pg.evaluate(ST + "('sim-calvin')")
            if not z['auto']:
                break
        v = [z['n']['RuBP'], z['n']['OUT'], z['atp'], z['nadph'], z['co2']]
        ok(v == [3, 1, 9, 6, 3] and '한 바퀴 끝' in await pg.inner_text('#sim-calvin .sim-say'), f'Calvin cycle 한 바퀴: RuBP 3이 돌아오고 triose phosphate 1, ATP 9, NADPH 6, CO₂ 3 {v}')

        await open_sim('ch20:s-20-1b', 'sim-rubisco')
        r = await pg.evaluate("(async () => { const m = await import('./js/sim/index.js'); const x = m.sims().find(q => q.el.id === 'sim-rubisco'); const a = x._conc().f; x._st.T = 35; const b = x._conc().f; x._st.leaf = 'c4'; const c = x._conc().f; x._st.T = 25; x._st.leaf = 'c3'; return [a, b, c]; })()")
        ok(0.2 < r[0] < 0.3 and r[1] > r[0] + 0.05 and r[2] < 0.1, f'rubisco: 25 °C 공기에서 산소화 약 25%, 35 °C에서 늘고, C4는 10% 아래 {[round(q, 3) for q in r]}')
        await pg.click('#sim-rubisco button:has-text("100번")')
        await pg.wait_for_timeout(2500)
        z = await pg.evaluate(ST + "('sim-rubisco')")
        ok(z['nc'] + z['no'] == 100 and z['burst'] == 0 and z['co2l'] == z['ser'], f"rubisco 100번: CO₂와 O₂를 합쳐 100, serine 하나마다 CO₂ 하나를 잃는다 {[z['nc'], z['no'], z['co2l']]}")
        await pg.click('#sim-rubisco .sim-ctl button:has-text("Mg²⁺와 carbamate")')
        await pg.click('#sim-rubisco button:has-text("rubisco 반응 1번")')
        ok('활성화되지 않아' in await pg.inner_text('#sim-rubisco .sim-say'), 'Mg²⁺와 carbamate를 끄면 rubisco가 일하지 않는다')



async def main():
    from playwright.async_api import async_playwright
    base = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].isdigit() else 'http://localhost:8765/'
    only = [int(a) for a in sys.argv[1:] if a.isdigit()]
    fails = []

    def ok(cond, msg):
        print(('  ok  ' if cond else '  FAIL ') + msg)
        if not cond:
            fails.append(msg)

    async def go(pg, r, wait=500):
        await pg.evaluate(f"location.hash = {json.dumps(r)}")
        await pg.wait_for_timeout(wait)

    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1280, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto(base + '#home', wait_until='networkidle')
        await pg.wait_for_timeout(1200)
        await run(pg, ok, go, only)
        ok(not errs, '콘솔 오류 없음 ' + ' | '.join(errs[:3]))
        await b.close()
    print('RESULT:', 'ALL OK' if not fails else f'{len(fails)} FAIL')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    asyncio.run(main())

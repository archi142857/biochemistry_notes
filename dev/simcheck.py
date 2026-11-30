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
        el = await pg.query_selector(sel)
        await el.scroll_into_view_if_needed()
        await pg.wait_for_timeout(150)
        bb = await el.bounding_box()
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
        # 화면이 늦게 다시 그려지면 스크롤이 헛돌 수 있어, 그림이 붙을 때까지 몇 번 다시 스크롤한다
        for _ in range(4):
            await pg.evaluate(f"(() => {{ const e = document.getElementById({json.dumps(sid)}); if (e) e.scrollIntoView({{block:'center', behavior:'instant'}}); }})()")
            try:
                await pg.wait_for_selector(f'#{sid}.sim-on', timeout=3000)
                break
            except Exception:
                await pg.wait_for_timeout(300)
        await pg.wait_for_timeout(500)
        await pg.evaluate("document.querySelectorAll('details.sim-more').forEach(d => { d.open = true; })")

    RX = "(async (id, js) => { const m = await import('./js/sim/index.js'); const x = m.sims().find(q => q.el.id === id); return (new Function('x', js))(x); })"

    async def evx(sid, js):
        return await pg.evaluate(RX + f"({json.dumps(sid)}, {json.dumps(js)})")

    if want(15):
        await open_sim('ch15:s-15-1', 'sim-couple')
        r = await evx('sim-couple', "const s = x._st; s.rx = 'abc'; s.atp = 1; s.q = 0; const a = x._g().g0; s.rx = 'ab'; const b = x._g().g0; s.rx = 'g6p'; const c = x._g().g0; s.rx = 'abc'; s.atp = 0; s.q = -4; const d = x._g().g; s.q = 0; return [a, b, c, d].map((v) => Math.round(v * 10) / 10);")
        ok(r == [-13, -13.8, -16.7, -1.8], f'15.1: 짝지으면 −13, ATP와 −13.8, hexokinase −16.7, 생성물을 10⁻⁴로 낮추면 +21도 −1.8 {r}')
        await open_sim('ch15:s-15-2', 'sim-phos')
        r = await evx('sim-phos', "x._st.d = 0; x._st.a = 3; const a = x._g(); x._st.d = 3; x._st.a = 5; const b = x._g(); return [a, b].map((v) => Math.round(v * 10) / 10);")
        ok(r == [-31.4, -16.7], f'15.2: phosphoenolpyruvate → ADP −31.4, ATP → glucose −16.7 {r}')
        await open_sim('ch15:s-15-2', 'sim-phos-run')
        r = await evx('sim-phos-run', "const a = x._run(2); const b = x._run(20); const c = x._run(150, 'easy', true); return [a.atp < 0.1, b.cp === 0 && b.an > b.ae, c.lac < 0.05 && c.ae >= c.demand];")
        ok(r == [True, True, True], f'15.2 운동: 저장 ATP는 몇 초, 20초면 creatine phosphate가 바닥나 무산소가 주, 가볍게 달리면 유산소만으로 버팀 {r}')
        await open_sim('ch15:s-15-3', 'sim-oxstate')
        r = await pg.evaluate("(() => { const out = []; for (const n of ['methane', 'carbon dioxide']) { [...document.querySelectorAll('#sim-oxstate .seg button')].find((b) => b.textContent === n).click(); out.push([...document.querySelectorAll('#sim-oxstate .sim-t b')].map((e) => e.textContent).join(' ')); } return out; })()")
        ok(r[0].startswith('−4 −820') and r[1].startswith('+4 0'), f'15.3: methane 산화수 −4, −820 kJ/mol, CO₂는 +4, 0 {r}')
        await open_sim('ch15:s-15-4', 'sim-motif')
        r = await evx('sim-motif', "const d = x._deck(); const i = x._st.q[0]; x._answer(d.items[i][1]); const j = x._st.q[0]; x._answer((d.items[j][1] + 1) % d.opts.length); return [x._st.right, x._st.wrong, x._st.q[x._st.q.length - 1] === j];")
        ok(r == [1, 1, True], f'15.4: 맞히면 넘어가고, 틀리면 그 카드가 맨 뒤로 {r}')
        ok(await pg.evaluate("!/undefined|NaN/.test([...document.querySelectorAll('.sim')].map(e => e.innerText).join(' '))"), '15장 그림 글에 undefined, NaN 없음')

    if want(16):
        await open_sim('ch16:s-16-1a', 'sim-glyco')
        r = await evx('sim-glyco', "x._pick(5); const w = x._st.wrong; for (let i = 0; i < 10; i++) x._pick(i); return [w, x._st.atpUse, x._st.atpMade, x._st.nadh];")
        ok(r == [1, 2, 4, 2], f'16.1a: 순서가 틀리면 막고, 10단계를 마치면 ATP 2 쓰고 4 만들고 NADH 2 {r}')
        await open_sim('ch16:s-16-1b', 'sim-glyco-two')
        r = await evx('sim-glyco-two', "for (let i = 5; i < 10; i++) x._pick(i); return [x._st.atpUse, x._st.atpMade, x._st.nadh];")
        ok(r == [2, 4, 2], f'16.1b: Stage II부터 해도 장부는 ATP 2 쓰고 4, NADH 2 {r}')
        await open_sim('ch16:s-16-1c', 'sim-motif-enz')
        r = await evx('sim-motif-enz', "const d = x._deck(); x._answer(d.items[x._st.q[0]][1]); return x._st.right;")
        ok(r == 1, '16.1c: 효소 이름 카드를 맞히면 넘어간다')
        await open_sim('ch16:s-16-1d', 'sim-nadregen')
        r = await evx('sim-nadregen', "const s = x._st; const out = []; for (const [c, o] of [['mus', false], ['yeast', false], ['mus', true], ['rbc', true]]) { s.cell = c; s.o2 = o; s.blk = false; out.push(x._run(3).r); } s.cell = 'mus'; s.o2 = false; s.blk = true; s.nad = 1; const b = x._run(10); s.blk = false; return [out.join(','), Math.round(b.nad * 100), Math.round(b.J * 100)];")
        ok(r == ['lac,eth,mit,lac', 0, 0], f'16.1d: 근육 무산소 lactate, 효모 ethanol, 산소 있으면 mitochondria, 적혈구는 산소가 있어도 lactate, 재생을 막으면 NAD⁺가 바닥나 멈춤 {r}')
        await open_sim('ch16:s-16-1e', 'sim-sugars')
        r = await evx('sim-sugars', "x._pick('hexokinase'); const w = x._st.wrong; ['fructokinase', 'fructose 1-phosphate aldolase', 'triose kinase', 'triose phosphate isomerase'].forEach((e) => x._pick(e)); return [w, x._st.done, x._st.atp];")
        ok(r == [1, True, 2], f'16.1e: 간의 fructose는 hexokinase가 아니라 fructokinase부터, 네 효소로 glycolysis에 합류, ATP 2 {r}')
        await open_sim('ch16:s-16-2', 'sim-pfk')
        r = await evx('sim-pfk', "const s = x._st; const a = x._v(); s.atp = 5; const b = x._v(); s.amp = 0.5; const c = x._v(); s.amp = 0; s.f26 = 1; const d = x._v(); s.atp = 1; s.f26 = 0; return [a, b, c, d];")
        ok(r[1] < r[0] * 0.2 and r[2] > r[1] + 0.3 and r[3] > r[1] + 0.3, f'16.2: ATP가 많으면 phosphofructokinase가 꺼지고, AMP나 fructose 2,6-bisphosphate가 되살림 {[round(q, 2) for q in r]}')
        await open_sim('ch16:s-16-3', 'sim-bypass')
        r = await evx('sim-bypass', "x._pick('pyruvate kinase'); ['pyruvate carboxylase', 'phosphoenolpyruvate carboxykinase', 'enolase', 'phosphoglycerate mutase', 'phosphoglycerate kinase', 'glyceraldehyde 3-phosphate dehydrogenase', 'triose phosphate isomerase', 'aldolase', 'fructose 1,6-bisphosphatase', 'phosphoglucose isomerase', 'glucose 6-phosphatase'].forEach((e) => x._pick(e)); return [x._st.blocked, x._st.i, x._st.atp, x._st.gtp, x._st.nadh];")
        ok(r == [1, 11, 4, 2, 2], f'16.3: pyruvate kinase는 거꾸로 못 가고, 우회 효소로 glucose까지 ATP 4, GTP 2, NADH 2 {r}')
        await open_sim('ch16:s-16-4', 'sim-pfk-recip')
        r = await evx('sim-pfk-recip', "const s = x._st; s.sig = 0; const a = x._calc(); s.sig = 1; const b = x._calc(); s.sig = 0.5; const c = x._calc(); return [a.net < 0, b.net > 0, c.waste > b.waste];")
        ok(r == [True, True, True], f'16.4: glucagon 쪽이면 gluconeogenesis, insulin 쪽이면 glycolysis, 둘 다 켜면 헛바퀴 {r}')
        await open_sim('ch16:s-16-4', 'sim-cori')
        r = await evx('sim-cori', "const a = x._run(30); x._st.liver = false; const b = x._run(30); x._st.liver = true; return [a.L < 5, a.c > 5, b.L > 15];")
        ok(r == [True, True, True], f'16.4 Cori cycle: 간이 lactate를 glucose로 되돌리면 쌓이지 않고, 간을 끄면 lactate가 쌓임 {r}')
        ok(await pg.evaluate("!/undefined|NaN/.test([...document.querySelectorAll('.sim')].map(e => e.innerText).join(' '))"), '16장 그림 글에 undefined, NaN 없음')

    if want(17):
        await open_sim('ch17:s-17-0', 'sim-cac-sum')
        r = await evx('sim-cac-sum', "x._turn(); const a = [x._st.co2, x._st.nadh, x._st.fadh, x._st.atp]; x._o2(false); x._turn(); x._turn(); x._turn(); return [a, x._st.stall, x._st.k, x._st.turn];")
        ok(r == [[2, 3, 1, 10], 'nad', 2, 4], f'17.0: 한 바퀴 CO₂ 2, NADH 3, FADH₂ 1, ATP 약 10. O₂가 없으면 두 바퀴 뒤 3단계에서 멈춤 {r}')
        await open_sim('ch17:s-17-1', 'sim-pdh')
        r = await evx('sim-pdh', "x._pick('e2'); const w = x._st.wrong; x._pick('e1'); x._pick('e2'); x._pick('e3'); return [w, x._st.co2, x._st.acoa, x._st.nadh];")
        ok(r == [1, 1, 1, 1], f'17.1: E2부터는 막고, E1 → E2 → E3로 CO₂, acetyl CoA, NADH 하나씩 {r}')
        await open_sim('ch17:s-17-2', 'sim-cac')
        r = await evx('sim-cac', "for (let i = 0; i < 8; i++) x._step(); const a = [x._st.co2, x._st.nadh, x._st.fadh, x._st.gtp, x._st.turn]; x._quiz(true); x._answer('co2nadh'); const w = x._st.wrong; x._answer('none'); x._answer('none'); x._answer('co2nadh'); const k = x._st.k; x._quiz(false); return [a, w, k];")
        ok(r == [[2, 3, 1, 1, 2], 1, 3], f'17.2: 여덟 단계에 CO₂ 2, NADH 3, FADH₂ 1, GTP 1. 맞혀 보기는 틀리면 넘어가지 않음 {r}')
        await open_sim('ch17:s-17-3', 'sim-cacreg')
        r = await evx('sim-cacreg', "x._flip('atp'); const a = [x._act('pdh'), x._act('icdh'), x._act('kgdh')].every((v) => v < 0.25) && x._flux() === '거의 멈춤'; x._flip('adp'); const b = x._st.hi.atp === false && x._flux() === '빨라짐'; x._flip('adp'); x._flip('scoa'); const c = x._act('kgdh') < 0.25 && x._act('icdh') === 0.5 && x._flux() === '느려짐'; x._flip('scoa'); x._flip('acoa'); const d = x._act('pdh') < 0.25 && x._flux() === '보통'; x._flip('acoa'); return [a, b, c, d];")
        ok(r == [True, True, True, True], f'17.3: ATP는 세 조절점을 모두 억제, ADP는 촉진, succinyl CoA는 α-ketoglutarate dehydrogenase만, acetyl CoA는 PDH만 {r}')
        await open_sim('ch17:s-17-4', 'sim-ana')
        r = await evx('sim-ana', "x._tick(10); const a = x._st.car.length; x._pc(false); x._drain('akg'); x._drain('cit'); x._tick(15); const b = [x._st.car.length, x._st.queue > 3]; x._pc(true); x._tick(30); return [a, b, x._st.car.length >= 4, x._st.refill >= 2];")
        ok(r == [4, [2, True], True, True], f'17.4: 재료로 빼 가면 acetyl CoA가 쌓이고, pyruvate carboxylase가 oxaloacetate를 다시 채움 {r}')
        await open_sim('ch17:s-17-5', 'sim-glyox')
        r = await evx('sim-glyox', "x._round(); const a = [x._st.inC, x._st.co2, x._st.kept, x._st.nadh]; x._mode('plant'); x._round(); return [a, [x._st.inC, x._st.co2, x._st.kept, x._st.nadh]];")
        ok(r == [[2, 2, 0, 3], [4, 0, 4, 1]], f'17.5: citric acid cycle은 탄소 2 → CO₂ 2, glyoxylate cycle은 탄소 4 → succinate 4, CO₂ 0, NADH 1 {r}')
        ok(await pg.evaluate("!/undefined|NaN/.test([...document.querySelectorAll('.sim')].map(e => e.innerText).join(' '))"), '17장 그림 글에 undefined, NaN 없음')

    if want(18):
        await go(pg, 'ch18:s-18-4b', 700)
        await pg.evaluate("document.getElementById('sim-atp').scrollIntoView({block:'center', behavior:'instant'})")
        await pg.wait_for_timeout(900)
        await pg.evaluate("document.querySelectorAll('details.sim-more').forEach(d => { d.open = true; })")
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

        R8 = "(async (id, js) => { const m = await import('./js/sim/index.js'); const x = m.sims().find(q => q.el.id === id); return (new Function('x', js))(x); })"

        async def ev8(sid, js):
            return await pg.evaluate(R8 + f"({json.dumps(sid)}, {json.dumps(js)})")

        # 18.1 전자 2개의 에너지 장부
        await open_sim('ch18:s-18-1', 'sim-yield-one')
        r = await ev8('sim-yield-one', "const a = x._calc(); x._st.d = 'fad'; const b = x._calc(); x._st.d = 'nadh'; return [a.dg, a.nH, a.atp, a.max, b.dg, b.nH, b.atp].map((q) => Math.round(q * 10) / 10);")
        ok(r == [220, 10, 2.5, 7.2, 200.7, 6, 1.5], f'18.1: NADH ΔG°′ 220(수업 220.1), H⁺ 10, ATP 2.5, 이론상 7.2개분, FADH₂ 200.7, H⁺ 6, ATP 1.5 {r}')

        # 18.2 환원전위 사다리와 H⁺ 하나의 ΔG
        await open_sim('ch18:s-18-2', 'sim-redox')
        await pg.click('#sim-redox button:has-text("예제: pyruvate + NADH")')
        a = await ev8('sim-redox', "return Math.round(x._dg() * 10) / 10;")
        await pg.click('#sim-redox button:has-text("예제: ½O₂ + NADH")')
        b = await ev8('sim-redox', "return Math.round(x._dg() * 10) / 10;")
        eqt = await pg.inner_text('#sim-redox .rx-eq')
        await ev8('sim-redox', "x._pick(9); x._pick(2); return 0;")
        c = await ev8('sim-redox', "return Math.round(x._dg() * 10) / 10;")
        ok(a == -25.1 and b == -220.0 and c == 220.0 and '−158.2' in eqt and '−61.7' in eqt and 'reductant' in eqt, f'18.2: pyruvate + NADH −25.1, ½O₂ + NADH −220.0(반쪽 반응 −158.2, −61.7), 거꾸로 보내면 +220 {a} {b} {c}')
        await open_sim('ch18:s-18-2', 'sim-redox-hplus')
        r = await ev8('sim-redox-hplus', "const s = x._st; const a = x._calc().g; s.miss = true; const b = x._calc().g; s.miss = false; s.c = 4; const c = x._calc().g; s.c = 37; return [a, b, c].map((q) => Math.round(q * 10) / 10);")
        ok(r == [21.8, 17.1, 20.9], f'18.2: H⁺ 하나 21.8 kJ/mol, 2.303을 빼먹으면 17.1, 4 °C면 20.9 {r}')

        # 18.3a, 18.3b 호흡 사슬과 crossover
        await open_sim('ch18:s-18-3a', 'sim-chain')
        n = await ev8('sim-chain', "return x._run(12);")
        await pg.click('#sim-chain .tgl:has-text("rotenone")')
        ro = await ev8('sim-chain', "return x._run(12);")
        await pg.click('#sim-chain .tgl:has-text("succinate")')
        rs = await ev8('sim-chain', "return x._run(12);")
        await pg.click('#sim-chain .tgl:has-text("rotenone")')
        await pg.click('#sim-chain .tgl:has-text("succinate")')
        await pg.click('#sim-chain .tgl:has-text("antimycin")')
        an = await ev8('sim-chain', "return x._run(12);")
        await pg.click('#sim-chain .tgl:has-text("antimycin")')
        await pg.click('#sim-chain .tgl:has-text("cyanide")')
        cn = await ev8('sim-chain', "return x._run(12);")
        meta = await pg.evaluate("document.querySelector('#sim-chain .sim-meta').textContent")
        ok(abs(n['ratio'] - 10) < 0.2 and ro['r']['I'] > 0.95 and ro['r']['Q'] < 0.05 and ro['o2'] < 0.01 and abs(rs['ratio'] - 6) < 0.2 and an['r']['Q'] > 0.95 and an['r']['c'] < 0.05 and cn['r']['IV'] > 0.95 and cn['o2'] < 0.01 and 'IV' in meta,
           f"18.3a: NADH H⁺ 10, rotenone이면 I만 환원, succinate로 우회하면 6, antimycin A면 Q 환원 c 산화, cyanide면 IV까지 환원 {round(n['ratio'], 2)} {round(rs['ratio'], 2)}")
        await open_sim('ch18:s-18-3b', 'sim-chain-entry')
        e1 = await ev8('sim-chain-entry', "return x._run(12);")
        ok(e1['r']['I'] < 0.01 and abs(e1['ratio'] - 6) < 0.2, f"18.3b: succinate만 넣으면 Complex I을 거치지 않고 H⁺ 6 {round(e1['ratio'], 2)}")

        # 18.3c Q cycle
        await open_sim('ch18:s-18-3c', 'sim-qcycle')
        await ev8('sim-qcycle', "x._do.toBL(); return 0;")
        say = await pg.inner_text('#sim-qcycle .sim-say')
        ok('Qo가 비어' in say, 'Q cycle: Qo가 비었으면 전자를 보낼 수 없다')
        for js in ["x._do.pickPool('qh2')", "x._do.pickPool('q')", "x._do.toBL()"]:
            await ev8('sim-qcycle', js + "; return 0;")
            await pg.wait_for_timeout(150)
        say = await pg.inner_text('#sim-qcycle .sim-say')
        ok('Rieske center가 먼저' in say, 'Q cycle: 첫 전자를 heme bL로 보내려 하면 Rieske가 먼저라고 막는다')
        for js in ["x._do.toRieske()", "WAIT", "x._do.toRieske()", "x._do.toBL()", "WAIT", "WAIT", "x._do.pickPool('qh2')", "x._do.toRieske()", "WAIT", "x._do.toBL()", "WAIT", "WAIT"]:
            if js == 'WAIT':
                await pg.wait_for_timeout(1000)
            else:
                await ev8('sim-qcycle', js + "; return 0;")
                await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(1500)
        z = await pg.evaluate(ST + "('sim-qcycle')")
        say = await pg.inner_text('#sim-qcycle .sim-say')
        ok(z['cyt'] == 2 and z['hOut'] == 4 and z['hIn'] == 2 and z['oxQo'] - z['redQi'] == 1, f"Q cycle 두 번: cytochrome c 2, H⁺ 밖으로 4, matrix H⁺ 2, 알짜 QH₂ 1 {[z['cyt'], z['hOut'], z['hIn'], z['oxQo'], z['redQi']]}")

        # 18.3d Complex IV
        await open_sim('ch18:s-18-3d', 'sim-cox')
        await ev8('sim-cox', "x._do.addO2(); return 0;")
        say = await pg.inner_text('#sim-cox .sim-say')
        for _ in range(4):
            await ev8('sim-cox', "x._do.sendE(false); return 0;")
            await pg.wait_for_timeout(1300)
        await pg.wait_for_timeout(1500)
        z = await pg.evaluate(ST + "('sim-cox')")
        ok('환원된 active center' in say and z['o2'] == 1 and z['h2o'] == 2 and z['hc'] == 4 and z['hp'] == 4 and z['fe'] == 3 and z['cu'] == 2, f"18.3d: O₂를 먼저 넣으면 기다렸다가, 전자 4개로 물 2분자, 물이 된 H⁺ 4, 펌핑 4, 처음 모습으로 {[z['o2'], z['h2o'], z['hc'], z['hp']]}")

        # 18.4a vesicle 실험
        await open_sim('ch18:s-18-4a', 'sim-pmf')
        base = {'light': True, 'br': True, 'syn': True, 'closed': True, 'adp': True, 'dnp': False}
        res = []
        for ch in [{}, {'light': False}, {'br': False}, {'syn': False}, {'dnp': True}]:
            cfg = dict(base); cfg.update(ch)
            row = await ev8('sim-pmf', f"return x._exp({json.dumps(cfg)}).atp;")
            res.append(round(row))
        done = await pg.evaluate("[...document.querySelectorAll('#sim-pmf .pm-ck li.ok')].length")
        ok(res[0] >= 5 and all(q == 0 for q in res[1:]) and done == 5, f'18.4a: 처리군만 ATP, 대조군 4개는 ATP 없음, 기록 5칸 {res} {done}')

        # 18.5 셔틀
        await open_sim('ch18:s-18-5', 'sim-shuttle')
        r = await ev8('sim-shuttle', "x._fire(1); const a = x._st.matAtp; x._fire(0); x._fire(1); x._fire(2); return [a, x._st.matAtp, x._st.rounds.g3p];")
        await pg.click('#sim-shuttle .seg button:nth-child(2)')
        m = await ev8('sim-shuttle', "const a0 = x._st.matAtp; for (const i of [0, 1, 2, 3, 4, 5]) x._fire(i); return [x._st.matAtp - a0, x._st.rounds.mas, x._st.c.cyto.slice().sort().join(',')];")
        ok(r[0] == 0 and r[1] == 1.5 and r[2] == 1 and abs(m[0] - 2.5) < 1e-6 and m[1] == 1 and m[2] == 'NAD⁺,OAA,glutamate', f'18.5: 순서가 틀리면 막고, glycerol 3-phosphate shuttle 1.5, malate–aspartate shuttle 2.5, 한 바퀴 뒤 세포질은 NAD⁺만 바뀜 {r} {m}')

        # 18.6a ATP 장부
        await open_sim('ch18:s-18-6a', 'sim-yield')
        r = await ev8('sim-yield', "const s = x._st, out = []; for (const [a, b] of [['now', 'g3p'], ['now', 'mas'], ['old', 'g3p'], ['old', 'mas']]) { s.std = a; s.sh = b; out.push(x._calc().tot); } s.std = 'now'; s.sh = 'g3p'; s.leak = 0.5; out.push(x._calc().tot); s.leak = 0; return out;")
        ok(r == [30, 32, 36, 38, 17], f'18.6a: 30(glycerol 3-phosphate), 32(malate–aspartate), 옛 기준 36, 38, H⁺가 반 새면 4 + 13 = 17 {r}')

        # 18.6b 산소 전극
        await open_sim('ch18:s-18-6b', 'sim-o2el')
        z = await ev8('sim-o2el', "x._add('mito'); x._add('nadh'); const s4 = x._run(20); x._add('adp'); const s3 = x._run(4); const after = x._run(60); x._add('oligo'); x._add('adp'); const ol = x._run(10); x._add('dnp'); const dn = x._run(10); x._add('cn'); const c = x._run(10); return [s4.rate, s3.rate, after.po, after.r3 / after.r4, ol.rate, dn.rate, c.rate, c.mode];")
        ok(z[1] > 3 * z[0] and 1.7 < z[2] < 2.5 and z[3] > 3 and z[4] < 1.5 * z[0] and z[5] > z[1] and z[6] == 0 and 'cyanide' in z[7], f'18.6b: ADP를 넣으면 빨라지고(state 3), P/O 약 2, RCR > 3, oligomycin이면 ADP가 있어도 느림, DNP면 가장 빠름, cyanide면 멈춤 {[round(q, 2) if isinstance(q, (int, float)) else q for q in z]}')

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

    if want(19):
        await open_sim('ch19:s-19-0', 'sim-tracer')
        r = await evx('sim-tracer', "return ['h2o', 'co2o', 'co2c'].map((k) => Object.values(x._run(k)).join(','));")
        ok(r == ['12,0,0,0', '0,6,6,0', '0,0,0,6'], f'19.0: 물의 O는 O₂로(12), CO₂의 O는 당 6과 새 물 6으로, CO₂의 C는 당으로 {r}')

    if want(20):
        await open_sim('ch20:s-20-1e', 'sim-calvin')
        await pg.evaluate("[...document.querySelectorAll('#sim-calvin .cv-b')].find(b => b.textContent.startsWith('aldolase (C4 + C3)')).click()")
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

        R0 = "(async (id, js) => { const m = await import('./js/sim/index.js'); const x = m.sims().find(q => q.el.id === id); return (new Function('x', js))(x); })"

        async def ev0(sid, js):
            return await pg.evaluate(R0 + f"({json.dumps(sid)}, {json.dumps(js)})")

        # 20.0 빛을 끄면 Calvin cycle이 멈추고, NADH와 NADPH 고르기
        await open_sim('ch20:s-20-0', 'sim-nadph')
        a = await ev0('sim-nadph', "x._step(6); return [x._st.co2, x._st.r];")
        await pg.click('#sim-nadph .tgl')
        b = await ev0('sim-nadph', "x._step(25); return [x._st.light, x._st.r, x._st.atp, x._st.nadph];")
        t = await pg.evaluate("[...document.querySelectorAll('#sim-nadph .sim-svg')].map(e => e.textContent).join(' ')")
        ok(a[0] > 1 and a[1] > 0.3 and b[0] is False and b[1] < 0.01 and '멈춤' in t, f'20.0: 빛이 있으면 CO₂를 고정하고, 빛을 끄면 ATP와 NADPH가 바닥나 멈춘다 {[round(q, 2) for q in a]} {b[1:]}')
        r = await pg.evaluate("(() => { const rows = [...document.querySelectorAll('#sim-nadph .nd-row')]; rows[1].querySelectorAll('button')[1].click(); rows[3].querySelectorAll('button')[1].click(); return [rows.length, rows[1].className, rows[3].className]; })()")
        ok(r[0] == 8 and 'ok' in r[1] and 'no' in r[2], f'20.0: Calvin cycle의 환원은 NADPH(맞음), citric acid cycle은 NADH라 NADPH를 고르면 틀림 {r}')

        # 20.1a 세 단계: 빛을 끄면 RuBP ↓ 3-PG ↑, CO₂를 끊으면 반대, 재생을 막으면 고정도 멈춤
        await open_sim('ch20:s-20-1a', 'sim-cstage')
        await pg.click('#sim-cstage .tgl:has-text("빛")')
        d = await ev0('sim-cstage', "x._step(14); return x._rel();")
        await pg.click('#sim-cstage button:has-text("처음으로")')
        await pg.click('#sim-cstage .tgl:has-text("CO₂")')
        c = await ev0('sim-cstage', "x._step(14); return x._rel();")
        await pg.click('#sim-cstage button:has-text("처음으로")')
        await pg.evaluate("document.querySelectorAll('#sim-cstage .cs-st')[2].dispatchEvent(new MouseEvent('click', { bubbles: true }))")
        g = await ev0('sim-cstage', "x._step(14); return [x._rel()[0], x._st.v[0], x._st.blk[2]];")
        ok(d[0] < 0.1 and d[1] > 2.5 and c[0] > 1.5 and c[1] < 0.1 and g[2] and g[0] < 0.05 and g[1] < 0.05,
           f'20.1a: 빛을 끄면 RuBP ↓ 3-PG ↑, CO₂를 끊으면 RuBP ↑ 3-PG ↓, ③ 재생을 막으면 ① 고정도 멈춘다 {[round(q, 2) for q in d[:2]]} {[round(q, 2) for q in c[:2]]} {[round(q, 3) for q in g[:2]]}')
        await pg.evaluate("document.querySelectorAll('#sim-cstage .cs-qr')[1].querySelectorAll('button')[0].click()")
        await pg.wait_for_timeout(300)
        r = await pg.evaluate("[document.querySelectorAll('#sim-cstage .cs-qr')[1].className, document.querySelector('#sim-cstage .sim-say').textContent, document.querySelector('#sim-cstage .sim-meta').textContent]")
        ok('no' in r[0] and '답은' in r[1] and 'CO₂ 없음' in r[2], f'20.1a: CO₂를 끊는 예상을 틀리게 고르면 답과 함께 CO₂를 끊어 보여 준다 {r[0]} {r[2]}')

        # 20.1d Calvin cycle과 gluconeogenesis의 비용
        await open_sim('ch20:s-20-1d', 'sim-gluco')
        await pg.click('#sim-gluco button:has-text("처음부터 끝까지 흘리기")')
        for _ in range(30):
            await pg.wait_for_timeout(300)
            z = await pg.evaluate(ST + "('sim-gluco')")
            if z['pos'] == z['to']:
                break
        v = await pg.evaluate("[...document.querySelectorAll('#sim-gluco .sim-tally [data-k] b')].map(e => e.textContent)")
        ok(z['pos'] == 7 and v == ['18', '12', '4 + 2', '2'], f'20.1d: 끝까지 흘리면 Calvin cycle은 ATP 18, NADPH 12, gluconeogenesis는 ATP 4 + GTP 2, NADH 2 {v}')
        await pg.evaluate("document.querySelectorAll('#sim-gluco .gc-row')[3].dispatchEvent(new MouseEvent('click', { bubbles: true }))")
        await pg.wait_for_timeout(2200)
        t = await pg.evaluate("[...document.querySelectorAll('#sim-gluco .sim-svg')].map(e => e.textContent).join(' ')")
        ok('ATP 12, NADPH 12' in t and 'ATP 4, GTP 2, NADH 2' in t and 'NADPH' in await pg.inner_text('#sim-gluco .sim-say'), 'GAPDH 줄로 되돌아가면 재생의 ATP 6이 빠져 Calvin cycle ATP 12, NADPH 12')

        # 20.3 pentose phosphate pathway: 네 mode와 섞인 수요
        await open_sim('ch20:s-20-3', 'sim-ppp')
        outs = []
        for k in range(1, 5):
            await pg.click(f'#sim-ppp .seg button:nth-child({k})')
            outs.append(await ev0('sim-ppp', "const o = x._st.out; return [o.g6p, o.r5p, o.nadph, o.atp, o.co2, o.pyr];"))
        eqt = await pg.inner_text('#sim-ppp .pp-eq')
        ok(outs == [[5, 6, 0, -1, 0, 0], [1, 1, 2, 0, 1, 0], [1, 0, 12, 0, 6, 0], [3, 0, 6, 8, 3, 5]] and eqt.startswith('mode 4: 3 glucose 6-phosphate'), f'20.3: mode 버튼 넷이 교과서 식과 같다 {outs}')
        m = await ev0('sim-ppp', "const a = []; for (const [n, r, t] of [[9, 1, false], [2, 7, false], [15, 0, true]]) { x._st.n = n; x._st.r = r; x._st.atp = t; x._solve(false); const o = x._st.out; a.push([o.nadph, o.r5p, Math.abs(6 * o.g6p - (5 * o.r5p + o.co2 + 3 * o.pyr)) < 1e-9, x._st.m.map((q) => Math.round(q * 1000) / 1000)]); } return a;")
        ok(all(q[2] for q in m) and m[0][:2] == [9, 1] and m[0][3][3] > 0 and m[1][:2] == [2, 7] and m[1][3][1] > 0 and m[2][3][4] > 0, f'20.3: 수요를 섞으면 mode의 합으로 맞추고 탄소 장부가 맞는다 {m}')

        # 20.4 광합성 전체 계산
        await open_sim('ch20:s-20-4', 'sim-budget')
        r = await ev0('sim-budget', "const s = x._st; s.n = 1; s.c4 = false; s.hpa = 4; const a = x._calc().total; s.c4 = true; const b = x._calc().total; s.c4 = false; s.hpa = 14 / 3; const c = x._calc().total; s.hpa = 4; return [a, b, c].map((q) => Math.round(q * 100) / 100);")
        ok(r == [48, 60, 54], f'20.4: glucose 하나에 photon 48(수업), C4는 60, c ring 14면 54 {r}')


    if want(24):
        R = "(async (id, js) => { const m = await import('./js/sim/index.js'); const x = m.sims().find(q => q.el.id === id); return (new Function('x', js))(x); })"

        async def ev(sid, js):
            return await pg.evaluate(R + f"({json.dumps(sid)}, {json.dumps(js)})")

        await open_sim('ch24:s-24-1a', 'sim-nitro')
        await pg.click('#sim-nitro button:has-text("남은 ferredoxin 모두 보내기")')
        for _ in range(60):
            await pg.wait_for_timeout(500)
            z = await pg.evaluate(ST + "('sim-nitro')")
            if z['fd'] == 0 and z['phase'] == 'idle':
                break
        ok([z['sent'], z['atp'], z['nh3'], z['h2']] == [8, 16, 2, 1], f"nitrogenase: ferredoxin 8개 → ATP 16, NH₃ 2, H₂ 1 {[z['sent'], z['atp'], z['nh3'], z['h2']]}")
        await pg.click('#sim-nitro button:has-text("처음으로")')
        await pg.click('#sim-nitro .sim-ctl button.tgl:has-text("ATP")')
        await pg.click('#sim-nitro button:has-text("전자 하나 보내기")')
        await pg.wait_for_timeout(1200)
        z = await pg.evaluate(ST + "('sim-nitro')")
        ok(z['phase'] == 'stuck' and z['atp'] == 0 and 'activation barrier' in await pg.inner_text('#sim-nitro .sim-say'), 'ATP를 빼면 전자가 reductase에서 멈추고 activation barrier를 말한다')
        await pg.click('#sim-nitro .sim-ctl button.tgl:has-text("ATP")')
        await pg.wait_for_timeout(2200)
        z = await pg.evaluate(ST + "('sim-nitro')")
        ok(z['e'] == 1 and z['atp'] == 2, f"ATP를 다시 켜면 멈춘 전자가 넘어간다 {[z['e'], z['atp']]}")
        await pg.click('#sim-nitro button:has-text("처음으로")')
        await pg.click('#sim-nitro .sim-ctl button.tgl:has-text("O₂")')
        await pg.click('#sim-nitro button:has-text("남은 ferredoxin 모두 보내기")')
        await pg.wait_for_timeout(4500)
        z = await pg.evaluate(ST + "('sim-nitro')")
        ok(z['dead'] and z['lost'] == 3 and z['nh3'] == 0, f"O₂가 있으면 전자가 새고 세 번 새면 망가진다 {[z['lost'], z['dead']]}")

        await open_sim('ch24:s-24-1b', 'sim-nh4')
        for b in ('glutamate dehydrogenase', 'glutamine synthetase', 'glutamate synthase'):
            await pg.click(f'#sim-nh4 .sim-ctl button:text-is("{b}")')
        z = await pg.evaluate(ST + "('sim-nh4')")
        ok(z['net'] == 2 and z['used']['ATP'] == 1 and z['used']['NH4'] == 2, f"NH₄⁺ 동화: GDH 한 번 + GS와 GOGAT 한 번 → glutamate 2개 늘고 ATP 1 {[z['net'], z['used']]}")
        r = await ev('sim-nh4', "x._slider.input.value = 6; x._slider.input.dispatchEvent(new Event('input')); const a = x._split(); x._slider.input.value = 60; x._slider.input.dispatchEvent(new Event('input')); const b = x._split(); return [a.q / a.tot, b.q / b.tot];")
        ok(r[0] > 0.8 and r[1] < 0.05, f"NH₄⁺가 적으면 GS와 GOGAT, 많으면 GDH로 만든다 {[round(q, 2) for q in r]}")

        await open_sim('ch24:s-24-2a', 'sim-families')
        await pg.click('#sim-families .seg button:has-text("사람")')
        await pg.click('#sim-families .sim-ctl button.tgl:has-text("pentose phosphate pathway")')
        say = await pg.inner_text('#sim-families .sim-say')
        ok('없음' in say, f'사람은 pentose phosphate pathway를 꺼도 스스로 만들던 아미노산을 잃지 않는다(tyrosine은 phenylalanine에서) {say[:60]}')
        await pg.click('#sim-families .sim-ctl button.tgl:has-text("glycolysis")')
        ok('serine' in await pg.inner_text('#sim-families .sim-say'), 'glycolysis를 끄면 serine 같은 nonessential을 잃는다')
        await pg.click('#sim-families button:has-text("처음으로")')
        await pg.click('#sim-families .seg button:has-text("맞혀 보기")')
        await pg.click('#sim-families .fa-tray-h button:text-is("valine")')
        await pg.click("#sim-families [data-row='akg'] .fa-hit", force=True)
        await pg.click("#sim-families [data-row='pyr'] .fa-hit", force=True)
        z = await pg.evaluate(ST + "('sim-families')")
        ok(z['got'].get('val') and z['tries'] == 2, f"맞혀 보기: valine은 α-ketoglutarate가 아니고 pyruvate {z['got']}")

        await open_sim('ch24:s-24-2b', 'sim-transam')
        await pg.click('#sim-transam .ta-b:has-text("oxaloacetate")')
        ok('PLP 상태' in await pg.inner_text('#sim-transam .sim-say'), 'transamination: PLP에 α-keto acid를 먼저 넣으면 막는다')
        await pg.click('#sim-transam .ta-b:has-text("glutamate")')
        await pg.wait_for_timeout(2200)
        await pg.click('#sim-transam .ta-b:has-text("oxaloacetate")')
        await pg.wait_for_timeout(2200)
        z = await pg.evaluate(ST + "('sim-transam')")
        ok(z['n']['asp'] == 1 and z['n']['akg'] == 1 and not z['pmp'] and z['moved'] == 1, f"glutamate → PMP → oxaloacetate가 aspartate {z['n']}")
        await pg.click('#sim-transam .sim-ctl button:has-text("NH₄⁺ 넣기")')
        ok('ATP로 먼저' in await pg.inner_text('#sim-transam .sim-say'), 'asparagine: ATP 전에 NH₄⁺를 넣으면 막는다')
        await pg.click('#sim-transam .sim-ctl button:has-text("ATP 넣기")')
        await pg.click('#sim-transam .sim-ctl button:has-text("NH₄⁺ 넣기")')
        z = await pg.evaluate(ST + "('sim-transam')")
        ok(z['made']['asn'] == 1, 'ATP로 활성화한 뒤 NH₄⁺를 넣으면 asparagine')

        await open_sim('ch24:s-24-2c', 'sim-path-arg')
        await pg.click('#sim-path-arg .pa-chip:text-is("NADH")')
        ok('쓰지 않아요' in await pg.inner_text('#sim-path-arg .sim-say'), '경로 잇기: 이 단계에 안 쓰는 것을 넣으면 막는다')
        await pg.click('#sim-path-arg button:has-text("끝까지 자동으로")')
        for _ in range(60):
            await pg.wait_for_timeout(500)
            z = await pg.evaluate("(async () => { const m = await import('./js/sim/index.js'); const x = m.sims().find(q => q.el.id === 'sim-path-arg')._st; return [x.cur, x.seen.size, x.auto]; })()")
            if not z[2]:
                break
        ok(z[0] == 'arg' and z[1] == 9, f"α-ketoglutarate → proline, 갈림길로 돌아가 arginine까지 9단계 {z}")
        for sid, route, end in (('sim-path-ser', 'ch24:s-24-2d', 'cys'), ('sim-path-aro', 'ch24:s-24-2g', 'tyr'), ('sim-path-trp', 'ch24:s-24-2h', 'trp')):
            await open_sim(route, sid)
            await pg.click(f'#{sid} button:has-text("끝까지 자동으로")')
            for _ in range(60):
                await pg.wait_for_timeout(500)
                z = await pg.evaluate(f"(async () => {{ const m = await import('./js/sim/index.js'); const x = m.sims().find(q => q.el.id === '{sid}')._st; return [x.cur, x.auto]; }})()")
                if not z[1]:
                    break
            ok(z[0] == end, f'{sid}: 끝까지 가면 {end} {z}')
        meta = await pg.inner_text('#sim-path-trp .sim-meta')
        ok('탄소 11, 질소 2' in meta, f'tryptophan: 탄소 11, 질소 2 {meta}')

        await open_sim('ch24:s-24-2e', 'sim-thf')
        await pg.click('#sim-thf .sim-ctl button:has-text("serine에서 받기")')
        await pg.click('#sim-thf .sim-ctl button:text-is("환원")')
        await pg.click('#sim-thf .sim-ctl button:text-is("산화")')
        ok('methyl trap' in await pg.inner_text('#sim-thf .sim-say'), 'THF: methyl을 되돌리려 하면 methyl trap')
        await pg.click('#sim-thf .sim-ctl button:has-text("homocysteine에 methyl 주기")')
        z = await pg.evaluate(ST + "('sim-thf')")
        ok(z['f'] == 'free' and z['given'] == 1 and z['nadph'] == -1, f"methyl을 homocysteine에 주면 THF가 빈다 {z['f']}")
        await pg.click('#sim-thf .sim-ctl button:has-text("formate와 ATP로 받기")')
        await pg.click('#sim-thf [data-f=co2]', force=True)
        ok('biotin' in await pg.inner_text('#sim-thf .sim-say'), 'CO₂까지 산화하려 하면 biotin이 나른다고 말한다')

        await open_sim('ch24:s-24-2f', 'sim-methyl')
        await pg.click('#sim-methyl .sim-ctl button:has-text("한 바퀴 자동으로")')
        await pg.wait_for_timeout(7600)
        z = await pg.evaluate(ST + "('sim-methyl')")
        ok([z['n']['me'], z['atp'], z['nadph'], z['thfUse'], z['n']['hcy']] == [1, 1, 1, 1, 1], f"activated methyl cycle 한 바퀴: 메틸화 1, ATP 1, NADPH 1, THF 다시 씀 1, homocysteine 돌아옴 {[z['n']['me'], z['atp'], z['nadph'], z['thfUse'], z['n']['hcy']]}")

        await open_sim('ch24:s-24-3', 'sim-feedback')
        r = await ev('sim-feedback', "const s = x._st; s.d.z = 0.1; s.fb = true; s.p.z = 0.5; x._step(25); const on = s.p.z; s.fb = false; s.p.z = 0.5; x._step(25); const off = s.p.z; s.fb = true; return [on, off];")
        ok(r[0] < 2.5 and r[1] > 5, f'선형: feedback이 있으면 Z가 일정, 끄면 쌓인다 {[round(q, 2) for q in r]}')
        await pg.click('#sim-feedback .seg button:has-text("aspartokinase")')
        r = await ev('sim-feedback', "const s = x._st; s.ext = true; s.single = false; x._step(25); const multi = s.p.thr; s.single = true; x._step(25); const one = s.p.thr; s.single = false; s.ext = false; return [multi, one];")
        ok(r[0] > 0.35 and r[1] < 0.2, f'aspartokinase: lysine이 많아도 도메인이 셋이면 threonine을 만들고, 효소 하나면 못 만든다 {[round(q, 2) for q in r]}')
        await pg.click('#sim-feedback .seg button:has-text("glutamine synthetase")')
        for b in ('tryptophan', 'histidine', 'carbamoyl phosphate', 'glucosamine 6-phosphate', 'CTP', 'AMP'):
            await pg.click(f'#sim-feedback .fb-ctl button:has-text("{b}")')
        r = await ev('sim-feedback', "return x._rates().a;")
        ok(r < 0.06 and '여섯이 모두' in await pg.inner_text('#sim-feedback .sim-say'), f'glutamine synthetase: 억제제 여섯이 모두 붙어야 거의 꺼진다 {round(r, 3)}')

        await open_sim('ch24:s-24-0', 'sim-three')
        r = await ev('sim-three', "const s = x._st; s.d = 0.1; x._step(40); const a = [s.aa, s.c]; s.fb = false; x._step(40); const b = [s.aa, s.c]; s.fb = true; s.fix = false; x._step(40); const c = s.aa; s.fix = true; return [a, b, c];")
        ok(r[0][0] < 2 and r[1][0] > 3 and r[1][1] < r[0][1] and r[2] < 0.1, f'세 문제: feedback이 없으면 아미노산이 쌓이고 탄소 뼈대가 줄고, 질소 고정이 없으면 아미노산이 없다 {r}')

        await open_sim('ch24:s-24-4', 'sim-derived')
        for _ in range(8):
            await pg.click('#sim-derived .sim-ctl button:has-text("δ-aminolevulinate synthase")')
        for _ in range(4):
            await pg.click('#sim-derived .sim-ctl button:has-text("porphobilinogen synthase")')
        await pg.click('#sim-derived .sim-ctl button:has-text("고리 만들기")')
        await pg.click('#sim-derived .sim-ctl button:has-text("ferrochelatase")')
        z = await pg.evaluate(ST + "('sim-derived')")
        ok([z['heme'], z['gly'], z['suc'], z['nh4']] == [1, 8, 8, 4], f"heme 하나: glycine 8, succinyl CoA 8, NH₄⁺ 4 {[z['heme'], z['gly'], z['suc'], z['nh4']]}")
        ok(await pg.evaluate("!/undefined|NaN/.test([...document.querySelectorAll('.sim')].map(e => e.innerText).join(' '))"), '24장 그림 글에 undefined, NaN 없음')

    if want(28):
        R2 = "(async (id, js) => { const m = await import('./js/sim/index.js'); const x = m.sims().find(q => q.el.id === id); return (new Function('x', js))(x); })"

        async def ev2(sid, js):
            return await pg.evaluate(R2 + f"({json.dumps(sid)}, {json.dumps(js)})")

        await open_sim('ch28:s-28-0', 'sim-fidelity')
        r = await ev2('sim-fidelity', "return x._range();")
        ok(abs(r[0] - 1e-10) < 1e-12 and abs(r[1] - 1e-9) < 1e-11 and '0.3–3' in await pg.evaluate("[...document.querySelectorAll('#sim-fidelity .sim-svg')].map(e => e.textContent).join(' ')"), f'정확도: 세 단계 모두 → 10⁻⁹–10⁻¹⁰, 사람 genome 복제 한 번에 0.3–3개 {r}')
        await pg.click('#sim-fidelity .sim-ctl button.tgl:has-text("proofreading")')
        r = await ev2('sim-fidelity', "return x._range();")
        ok(abs(r[1] - 1e-6) < 1e-8, f'proofreading을 끄면 10⁻⁶–10⁻⁷ {r}')
        await pg.click('#sim-fidelity .seg button:has-text("RNA virus")')
        z = await pg.evaluate(ST + "('sim-fidelity')")
        ok(not z['mmr'], 'RNA virus(한 가닥)는 mismatch repair가 없다')

        await open_sim('ch28:s-28-1a', 'sim-poly')
        await pg.click('#sim-poly .po-n.C')
        await pg.wait_for_timeout(1500)
        z = await pg.evaluate(ST + "('sim-poly')")
        ok(z['exo'] == 1 and len(z['strand']) == 3, f"polymerase: 틀린 dCTP를 넣으면 proofreading이 뗀다 {z['exo']}")
        await pg.click('#sim-poly .po-n.G')
        await pg.wait_for_timeout(900)
        z = await pg.evaluate(ST + "('sim-poly')")
        ok(len(z['strand']) == 4 and z['ppi'] == 2, f"맞는 dGTP는 3′ 끝에 붙고 PPi가 나온다 {[len(z['strand']), z['ppi']]}")
        await pg.click('#sim-poly .sim-ctl button:has-text("5′ 끝에 붙이기")')
        ok('5′ → 3′' in await pg.inner_text('#sim-poly .sim-say'), '5′ 끝에 붙이려 하면 막고 방향의 이유를 말한다')
        await open_sim('ch28:s-28-1b', 'sim-poly-primer')
        await pg.click('#sim-poly-primer .po-n.A')
        ok('primer' in await pg.inner_text('#sim-poly-primer .sim-say'), 'primer가 없으면 DNA polymerase가 시작하지 못한다')
        await pg.click('#sim-poly-primer .sim-ctl button:has-text("primase")')
        z = await pg.evaluate(ST + "('sim-poly-primer')")
        ok(len(z['strand']) == 4 and all(q[1] == 'rna' for q in z['strand']), 'primase가 RNA primer 4개를 깐다')

        await open_sim('ch28:s-28-1c', 'sim-fork')
        r = await ev2('sim-fork', "x._st.auto = true; x._run(18); const s = x._st; const prim = s.frags.filter((fr, i) => { const nx = s.frags[i + 1]; return !nx || nx.st === 'gap' || nx.st === 'primer'; }).length; return [s.frags.length, prim, s.frags.filter((q, i) => q.st === 'sealed' && i).length, Math.round(s.f)];")
        ok(r[0] >= 4 and r[1] <= 2 and r[2] >= 2, f'fork: Okazaki fragment가 생기고, primer는 앞쪽만 남고, 뒤쪽 조각은 이어진다 {r}')
        r = await ev2('sim-fork', "Object.assign(x._st, { f: 4, lead: 2, frags: [], sc: 0, broken: null, done: false, said: {} }); x._on.pol1 = false; x._run(18); const s = x._st; x._on.pol1 = true; return s.frags.filter((q) => q.st === 'primer').length;")
        ok(r >= 3, f'Pol I을 끄면 조각 사이에 RNA primer가 남는다 {r}')
        r = await ev2('sim-fork', "Object.assign(x._st, { f: 4, lead: 2, frags: [], sc: 0, broken: null, done: false, said: {} }); x._on.topo = false; x._run(12); const s = x._st; x._on.topo = true; x._st.auto = false; return [Math.round(s.sc), Math.round(s.f)];")
        ok(r[0] >= 80 and r[1] < 15, f'topoisomerase를 끄면 꼬임이 쌓여 fork가 멈춘다 {r}')

        await open_sim('ch28:s-28-2', 'sim-topo')
        for _ in range(14):
            await pg.click('#sim-topo .sim-ctl button:has-text("Topo I")')
        ok('relaxed' in await pg.evaluate("[...document.querySelectorAll('#sim-topo .sim-svg')].map(e => e.textContent).join(' ')"), 'topoisomerase: Topo I을 14번 누르면 relaxed')
        await pg.click('#sim-topo .sim-ctl button:has-text("Topo II")')
        z = await pg.evaluate(ST + "('sim-topo')")
        ok(z['atp'] == 1 and z['lk'] == 284, f"Topo II는 ATP로 Lk −2 {[z['lk'], z['atp']]}")
        await pg.click('#sim-topo .sim-ctl button:has-text("처음으로")')
        meta = await pg.evaluate("[...document.querySelectorAll('#sim-topo .sim-svg')].map(e => e.textContent).join(' ')")
        ok('+26 kJ/mol' in meta or '+27 kJ/mol' in meta or '+29 kJ/mol' in meta, 'negative supercoil 하나를 더 넣는 데 약 30 kJ/mol')

        await open_sim('ch28:s-28-4', 'sim-repair')
        await pg.click('#sim-repair .rp-b:text-is("Pol I")')
        ok('빈틈이 없어요' in await pg.inner_text('#sim-repair .sim-say'), 'repair: 떼어 내기 전에 Pol I을 누르면 막는다')
        for b in ('UvrABC excinuclease', 'Pol I', 'DNA ligase'):
            await pg.click(f'#sim-repair .rp-b:text-is("{b}")')
        z = await pg.evaluate(ST + "('sim-repair')")
        ok(z['step'] == 3 and z['removed'] == 13, f"thymine dimer: UvrABC → Pol I → ligase, 13 nt를 떼고 메움 {[z['step'], z['removed']]}")
        await pg.click('#sim-repair .seg button:has-text("uracil")')
        for b in ('DNA glycosylase', 'AP endonuclease', 'DNA phosphodiesterase', 'Pol I', 'DNA ligase'):
            await pg.click(f'#sim-repair .rp-b:text-is("{b}")')
        z = await pg.evaluate(ST + "('sim-repair')")
        ok(z['step'] == 5, 'uracil: base excision repair 5단계')

        await open_sim('ch28:s-28-5b', 'sim-holliday')
        await pg.evaluate("[...document.querySelectorAll('#sim-holliday .sim-ctl button')].find(b => b.textContent.includes('③')).click()")
        ok('먼저' in await pg.inner_text('#sim-holliday .sim-say'), 'Holliday: 순서를 건너뛰면 막는다')
        for b in ('①', '②', '③', '④', '④', '④'):
            await pg.click(f'#sim-holliday .sim-ctl button:has-text("{b}")')
        await pg.click('#sim-holliday .sim-ctl button:has-text("교차하지 않은")')
        z = await pg.evaluate(ST + "('sim-holliday')")
        ok(z['res'] == 'co' and z['xj'] > 300, f"교차하지 않은 가닥을 자르면 crossover {z['res']}")
        await pg.click('#sim-holliday button:has-text("처음으로")')
        for b in ('①', '②', '③', '④'):
            await pg.click(f'#sim-holliday .sim-ctl button:has-text("{b}")')
        await pg.click('#sim-holliday .sim-ctl button:has-text("교차한 가닥")')
        z = await pg.evaluate(ST + "('sim-holliday')")
        ok(z['res'] == 'nc' and 'A–B' in await pg.evaluate("[...document.querySelectorAll('#sim-holliday .sim-svg')].map(e => e.textContent).join(' ')"), '교차한 가닥을 자르면 noncrossover(A–B, a–b)')
        await open_sim('ch28:s-28-1d', 'sim-rcr')
        r = await ev2('sim-rcr', "x._mode('theta'); x._go(3); const e = x._err(); const r = x._go(5); return [e.fixed, e.left, r.p, r.dna];")
        ok(r == [1, 0, 1, 2], f'theta: 진행 중 오류는 template로 고치고, 한 바퀴에 DNA 2개 {r}')
        r = await ev2('sim-rcr', "x._mode('rcr'); x._go(2); const e = x._err(); const r = x._go(6); return [e.left, r.q, r.dna, x._st.copyErr[0]];")
        ok(r == [1, 2, 3, 1], f'rolling circle: single strand의 오류는 copy에 남고, 바퀴마다 copy가 하나씩 {r}')
        await open_sim('ch28:s-28-3b', 'sim-pols')
        r = await ev2('sim-pols', "x._task('proof'); const a = x._use('pol2'); x._task('primer'); const b = x._use('pol2'); const c = x._use('pol3'); const d = x._use('pol1'); const e = x._seal(); return [a.fixed, a.done, b.rna, b.done, c.rna, d.rna, d.nick, e.sealed];")
        ok(r == [1, True, 4, False, 4, 0, True, True], f'Pol II도 proofreading은 하지만 primer는 못 지우고, Pol I이 primer를 지운 뒤 ligase가 nick을 잇는다 {r}')
        r = await ev2('sim-pols', "x._task('primer'); x._use('pol2'); return document.querySelector('#sim-pols .sim-say').textContent;")
        ok('5′ → 3′ exonuclease가 없어' in r, 'Pol II에 primer를 맡기면 5′ → 3′ exonuclease가 없다고 말한다')
        await open_sim('ch28:s-28-3c', 'sim-gel')
        r = await ev2('sim-gel', "return [x._run(), x._view('all'), x._view('p32')];")
        ok(r[0] == [['released', 'supercoiled']] * 3 + [['product']] and r[1] == ['released', 'supercoiled', 'product'] and r[2] == ['product'], f'helicase gel: DnaB와 ATP가 같이 있는 lane만 product, 긴 DNA는 표지가 없어 안 보임 {r}')
        await open_sim('ch28:s-28-5a', 'sim-recomb')
        r = await ev2('sim-recomb', "return ['single', 'double', 'direct', 'inverted'].map((k) => x._do(k).join(' / '));")
        ok(r == ['A b c / a B C', 'A b C / a B c', 'P → Q / 고리: → G', 'P → G(뒤집힘) ← Q'], f'recombination 네 가지 결과 {r}')
        ok(await pg.evaluate("!/undefined|NaN/.test([...document.querySelectorAll('.sim')].map(e => e.innerText).join(' '))"), '28장 그림 글에 undefined, NaN 없음')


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

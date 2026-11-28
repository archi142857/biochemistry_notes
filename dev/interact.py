"""실제 조작 시험: 서랍 · 검색 · 단원 넘기기 · 붙는 탭 · 목차 · 답 가리기 · 카드 표시 · 빈칸 채점 · 표 빈칸 · 그림 채점 · 카드 뽑기 · 서술 체크 · 모의고사 · 숫자 · 테마 · 휴대폰 폭.
사용: python3 dev/interact.py [기본 주소]   (예: python3 -m http.server 8765 로 띄운 뒤 http://localhost:8765/)
"""
import sys, asyncio, json
from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
ROUTES = ['home', 'ch15', 'ch16', 'ch17', 'ch18', 'ch19', 'ch16-cloze', 'ch18-cards', 'ch19-figs', 'ch17-essays',
          'cards', 'cloze', 'figs', 'essays', 'numbers', 'exam', 'review', 'rules', 'nope']
fails = []


def ok(cond, msg):
    print(('  ok  ' if cond else '  FAIL ') + msg)
    if not cond:
        fails.append(msg)


async def go(pg, r, wait=500):
    await pg.evaluate(f"location.hash = {json.dumps(r)}")
    await pg.wait_for_timeout(wait)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1280, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto(BASE + '#home', wait_until='networkidle')
        await pg.evaluate('localStorage.clear()')
        await pg.reload(wait_until='networkidle')
        await pg.wait_for_timeout(1800)

        print('· 단원 넘기기')
        await pg.click('[data-act="slide-next"]')
        await pg.wait_for_timeout(500)
        ok(await pg.evaluate("document.querySelector('.tl button[aria-current]').dataset.i") == '1', '다음 단원 버튼으로 16장')
        ok('16' in await pg.text_content('.hero-num'), '넘기면 큰 숫자가 바뀐다')
        await pg.keyboard.press('ArrowRight')
        await pg.wait_for_timeout(500)
        ok(await pg.evaluate("document.querySelector('.tl button[aria-current]').dataset.i") == '2', '→ 키로 17장')
        await pg.click('.tl button >> nth=4')
        await pg.wait_for_timeout(500)
        ok('19' in await pg.text_content('.hero-num'), '아래 단원 칸을 누르면 그 단원')
        ok(await pg.evaluate("document.querySelectorAll('canvas.scene').length") >= 6, '처음 화면의 그림(캔버스)이 붙는다')

        print('· 서랍과 검색')
        await pg.click('[data-act="find"]')
        await pg.wait_for_timeout(500)
        ok(await pg.evaluate("!document.getElementById('drawer').hidden"), '찾기를 누르면 서랍이 열린다')
        await pg.fill('#q', 'Q cycle')
        await pg.wait_for_timeout(200)
        n = await pg.evaluate("document.querySelectorAll('#sres a').length")
        ok(n > 0, f'검색 결과 {n}개')
        await pg.click('#sres a >> nth=0')
        await pg.wait_for_timeout(700)
        ok(await pg.evaluate("document.getElementById('drawer').hidden"), '결과를 누르면 서랍이 닫힌다')
        ok(await pg.evaluate("location.hash.startsWith('#ch18') || location.hash.startsWith('#essays') || location.hash.startsWith('#figs')"), '결과 주소로 이동: ' + await pg.evaluate('location.hash'))

        print('· 단원: 붙는 탭 · 목차 · 답 가리기 · 카드 표시')
        await go(pg, 'ch16')
        await pg.evaluate("window.scrollTo({ top: document.getElementById('tabs-bar').offsetTop + 900, behavior: 'instant' })")
        await pg.wait_for_timeout(400)
        ok(await pg.evaluate("document.getElementById('tabs-bar').classList.contains('stuck')"), '내리면 탭이 위에 붙는다')
        ok(await pg.evaluate("document.getElementById('tabs-bar').getBoundingClientRect().top") <= 1, '붙은 탭이 맨 위에 있다')
        await pg.evaluate("document.getElementById('s-16-2').scrollIntoView({ behavior: 'instant' })")
        await pg.wait_for_timeout(400)
        ok(await pg.evaluate("document.querySelector('.toc a.on')?.dataset.toc") == 's-16-2', '목차가 읽는 절을 따라간다')
        await pg.evaluate("window.scrollTo({ top: 0, behavior: 'instant' })")
        await pg.click('[data-act="hide"]')
        await pg.wait_for_timeout(200)
        vis = await pg.evaluate("getComputedStyle(document.querySelector('#notes .chk .cover')).display")
        ok(vis == 'grid', '답 가리기를 켜면 빗금 덮개가 보인다')
        await pg.click('#notes .chk .cover >> nth=0')
        await pg.wait_for_timeout(550)
        ok(await pg.evaluate("document.querySelector('#notes .chk').classList.contains('open')"), '덮개를 누르면 지워지며 카드가 열린다')
        await pg.click('#notes .chk .mk.done >> nth=0')
        await pg.wait_for_timeout(100)
        ok(await pg.evaluate("getComputedStyle(document.querySelector('#notes .chk .stamp.ok')).display") != 'none', '외움 도장이 찍힌다')
        st = await pg.evaluate("JSON.parse(localStorage.getItem('biochemistry-v1') || '{}').cards")
        await pg.wait_for_timeout(300)
        st = await pg.evaluate("JSON.parse(localStorage.getItem('biochemistry-v1') || '{}').cards")
        ok(st and list(st.values())[0] == 'done', '외움 표시가 저장된다')
        await pg.click('[data-act="hide"]')

        print('· 표 빈칸')
        await pg.click('.tb [data-act="tb-mode"] >> nth=0')
        await pg.wait_for_timeout(200)
        n = await pg.evaluate("document.querySelectorAll('.tb[data-mode=cloze] input.bk').length")
        ok(n > 0, f'표가 빈칸 {n}개로 바뀐다')
        await pg.evaluate("document.querySelectorAll('.tb[data-mode=cloze] input.bk').forEach(i => i.value = i.dataset.a.split('|')[0])")
        await pg.click('.tb[data-mode=cloze] [data-act="cz-check"]')
        ok(await pg.evaluate("document.querySelectorAll('.tb[data-mode=cloze] input.bk.ok').length") == n, '표 빈칸을 정답으로 채우면 모두 맞음')

        print('· 빈칸 채점')
        await go(pg, 'ch16-cloze')
        first = 'article.cz >> nth=0'
        await pg.evaluate("document.querySelectorAll('article.cz')[0].querySelectorAll('input.bk').forEach(i => i.value = i.dataset.a.split('|').slice(-1)[0])")
        await pg.click(first + ' >> [data-act="cz-check"]')
        ok(await pg.evaluate("document.querySelectorAll('article.cz')[0].classList.contains('all-ok')"), '다른 답(|)으로 써도 맞음')
        await pg.evaluate("document.querySelectorAll('article.cz')[1].querySelectorAll('input.bk').forEach(i => i.value = 'xxx')")
        await pg.click('article.cz >> nth=1 >> [data-act="cz-check"]')
        ok(await pg.evaluate("document.querySelectorAll('article.cz')[1].querySelectorAll('.fix').length > 0"), '틀리면 빨간 정답이 붙는다')
        await pg.click('article.cz >> nth=1 >> [data-act="cz-ok"]')
        ok(await pg.evaluate("document.querySelectorAll('article.cz')[1].classList.contains('all-ok')"), '맞게 썼어요로 고칠 수 있다')
        # 공백 · 대소문자 · 하이픈 · 아래첨자 무시
        res = await pg.evaluate("""() => { const t = document.querySelectorAll('article.cz')[2]; const i = t.querySelector('input.bk'); const a = i.dataset.a.split('|')[0]; i.value = '  ' + a.toUpperCase().replace(/ /g, '-') + ' '; t.querySelector('[data-act=cz-check]').click(); return i.classList.contains('ok'); }""")
        ok(res, '대문자 · 하이픈 · 공백을 무시하고 비교')

        print('· 그림 채점')
        await go(pg, 'figs')
        nfig = await pg.evaluate("document.querySelectorAll('.fg').length")
        ok(nfig == 21, f'그림 {nfig}장')
        await pg.evaluate("document.querySelectorAll('.fg')[2].querySelectorAll('.fg-q input').forEach(i => i.value = i.dataset.a.split('|')[0])")
        await pg.click('.fg >> nth=2 >> [data-act="fig-check"]')
        r = await pg.evaluate("[document.querySelectorAll('.fg')[2].querySelectorAll('.fg-q li.ok').length, document.querySelectorAll('.fg')[2].querySelectorAll('.fg-q li').length]")
        ok(r[0] == r[1] and r[1] > 0, f'그림 정답 {r[0]}/{r[1]}')
        await pg.evaluate("document.querySelectorAll('.fg')[3].querySelector('.lb').dispatchEvent(new MouseEvent('click', {bubbles: true}))")
        ok(await pg.evaluate("document.querySelectorAll('.fg')[3].querySelector('.lb').classList.contains('show')"), '그림 번호를 누르면 그 칸이 보인다')
        # 모든 그림 정답 자기 검사: 정답 글자가 비교 함수로 맞는지
        bad = await pg.evaluate("""async () => { const { same } = await import('./js/util.js'); const out = []; document.querySelectorAll('.fg-q input').forEach(i => { const a = i.dataset.a.split('|'); if (!same(a[0], a)) out.push(a[0]); }); return out; }""")
        ok(not bad, '그림 정답이 스스로 맞음 판정 ' + (', '.join(bad[:5]) if bad else ''))

        print('· 모든 빈칸 정답 자기 검사')
        await go(pg, 'cloze', 900)
        bad = await pg.evaluate("""async () => { const { same } = await import('./js/util.js'); const out = []; document.querySelectorAll('input.bk').forEach(i => { const a = i.dataset.a.split('|'); if (!same(a[0], a)) out.push(a[0]); }); return [out, document.querySelectorAll('input.bk').length]; }""")
        ok(not bad[0], f'빈칸 {bad[1]}개 정답이 스스로 맞음 판정 ' + ', '.join(bad[0][:8]))

        print('· 카드 뽑기')
        await go(pg, 'cards')
        await pg.click('.bar-line [data-act="draw"]')
        await pg.wait_for_timeout(450)
        ok(await pg.evaluate("!!document.querySelector('.flash')"), '한 장씩 뽑기를 누르면 카드가 뜬다')
        await pg.keyboard.press('Space')
        await pg.wait_for_timeout(100)
        ok(await pg.evaluate("!!document.querySelector('.flash .ans')"), 'Space로 답 보기')
        await pg.keyboard.press('1')
        await pg.wait_for_timeout(100)
        st = await pg.evaluate("Object.values(JSON.parse(localStorage.getItem('biochemistry-v1')).cards)")
        await pg.wait_for_timeout(250)
        st = await pg.evaluate("Object.values(JSON.parse(localStorage.getItem('biochemistry-v1')).cards)")
        ok('again' in st, '1로 다시 표시')
        await pg.keyboard.press('Escape')
        await pg.wait_for_timeout(350)
        ok(await pg.evaluate("!document.querySelector('.flash')"), 'Esc로 닫힘')

        print('· 서술 체크')
        await go(pg, 'essays')
        await pg.click('details.es >> nth=0 >> summary')
        await pg.click('details.es >> nth=0 >> .es-pts li >> nth=0 >> input')
        await pg.click('details.es >> nth=0 >> .es-pts li >> nth=1 >> input')
        txt = await pg.text_content('details.es >> nth=0 >> .es-n')
        ok('2/' in txt, '체크하면 포인트 수가 바뀐다: ' + txt)
        await pg.fill('details.es >> nth=0 >> textarea', '연습 답안')
        await pg.wait_for_timeout(500)
        await pg.reload(wait_until='networkidle')
        await pg.wait_for_timeout(1200)
        txt = await pg.text_content('details.es >> nth=0 >> .es-n')
        ok('2/' in txt, '새로고침해도 체크가 남는다')
        ok(await pg.evaluate("document.querySelector('details.es textarea').value") == '연습 답안', '답안 연습 글이 남는다')

        print('· 모의고사')
        await go(pg, 'exam')
        await pg.click('[data-act="x-start"]')
        await pg.wait_for_timeout(300)
        n = await pg.evaluate("document.querySelectorAll('.exam-q').length")
        ok(n == 6, f'6문항이 나온다 ({n})')
        ok(await pg.evaluate("!!document.querySelector('.timer')"), '타이머가 뜬다')
        await pg.fill('.exam-q >> nth=0 >> textarea', '답')
        await pg.click('[data-act="x-submit"]')
        await pg.wait_for_timeout(300)
        await pg.click('.exam-q >> nth=0 >> .es-pts input >> nth=0')
        await pg.wait_for_timeout(300)
        sc = await pg.text_content('.bigscore')
        ok(sc and int(sc) > 0, '채점 포인트를 체크하면 점수가 오른다: ' + str(sc))
        ok(await pg.evaluate("document.querySelector('.exam-q textarea').value") == '답', '쓴 답이 채점 화면에 남는다')
        await pg.click('[data-act="x-save"]')
        await pg.wait_for_timeout(300)
        ok(await pg.evaluate("document.querySelectorAll('.hist li').length") == 1, '기록이 남는다')

        print('· 숫자')
        await go(pg, 'numbers')
        ans = await pg.evaluate("document.querySelector('#nq form').dataset.num")
        await pg.fill('#nq input', ans.replace('−', '-'))
        await pg.click('#nq button[type=submit]')
        ok(await pg.evaluate("document.querySelector('#nq .fb').classList.contains('good')"), f'숫자 맞히기 ({ans})')
        await pg.click('.nt tr >> nth=0 >> [data-act="n-show"]')
        ok(await pg.evaluate("document.querySelector('.nt tr').classList.contains('open')"), '표에서 값 보기')

        print('· 오답노트 · 테마')
        await go(pg, 'review')
        ok(await pg.evaluate("document.querySelectorAll('.chk').length") >= 1, '다시 표시한 카드가 오답노트에 있다')
        await pg.evaluate("document.querySelector('[data-act=theme]').click()")
        ok(await pg.evaluate("document.documentElement.dataset.theme") == 'dark', '어둡게 바뀐다')
        await pg.evaluate("document.querySelector('[data-act=theme]').click()")

        print('· 전 경로 점검 (데스크톱 · 휴대폰)')
        for w in (1280, 390):
            await pg.set_viewport_size({'width': w, 'height': 860})
            for r in ROUTES:
                await go(pg, r, 350)
                info = await pg.evaluate("""() => ({ over: document.documentElement.scrollWidth > innerWidth + 1, bad: /undefined|NaN|\\[object/.test(document.getElementById('view').innerText) })""")
                if info['over'] or info['bad']:
                    ok(False, f'{w}px {r}: {info}')
            print(f'  ok  {w}px 경로 {len(ROUTES)}개')
            if w == 390:
                await go(pg, 'ch17', 400)
                await pg.click('#menu-btn')
                await pg.wait_for_timeout(450)
                ok(await pg.evaluate("!document.getElementById('drawer').hidden"), '휴대폰: Menu로 서랍이 열린다')
                await pg.keyboard.press('Escape')
                await pg.wait_for_timeout(300)
                ok(await pg.evaluate("document.getElementById('drawer').hidden"), '휴대폰: Esc로 서랍이 닫힌다')

        ok(not errs, '콘솔 오류 없음 ' + ' | '.join(errs[:5]))
        await b.close()
    print('RESULT:', 'ALL OK' if not fails else f'{len(fails)} FAIL')


asyncio.run(main())

"""로그인 · 가입 · 기록 동기화 시험 (로컬 Worker에서, 시험용 제공자로).
먼저 서버를 띄웁니다:  cd server && npm ci && npm run dev    (http://localhost:8787, TEST_LOGIN=1)
그다음:               python3 dev/login.py [주소]
기기 둘(브라우저 둘)이 따로 공부한 뒤 같은 계정으로 로그인하면 기록이 합쳐지는지, 쿠키를 자바스크립트가 못 보는지,
로그아웃 · 계정 지우기까지 봅니다. 구글 · 카카오 열쇠는 필요 없습니다.
"""
import sys
from playwright.sync_api import sync_playwright

O = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8787').rstrip('/')
fails = []


def ok(cond, msg):
    print(('  ok  ' if cond else '  FAIL ') + msg)
    if not cond:
        fails.append(msg)


SET = """(async ([i, v]) => { const { store } = await import('./js/store.js'); const { CARDS } = await import('./js/data.js'); store.setCard(CARDS[i].id, v); return CARDS[i].id; })"""
STATE = "(async () => (await import('./js/store.js')).store.state())()"

with sync_playwright() as p:
    b = p.chromium.launch()
    errs = []
    c1 = b.new_context(viewport={'width': 1280, 'height': 900}, locale='ko-KR')
    a = c1.new_page()
    a.on('pageerror', lambda e: errs.append(str(e)))
    a.goto(O + '/#dashboard', wait_until='networkidle')
    a.wait_for_timeout(900)
    print('· 로그인 전')
    ok(a.locator('[data-act=login][data-p=test]').count() == 1, '시험용 로그인 단추가 보인다')
    ok(not a.evaluate("document.getElementById('acct-btn').hidden"), '머리에 로그인 단추')
    id1 = a.evaluate(SET, [0, 'done'])
    a.wait_for_timeout(300)

    print('· 처음 로그인 → 가입')
    a.goto(O + '/api/auth/test/start?as=e2e')
    a.wait_for_timeout(1500)
    ok(a.evaluate('location.hash') == '#signup' and a.locator('.su-form').count() == 1, '처음이면 가입 화면')
    a.check('.su-form input[name=agree]')
    a.click('.su-form button[type=submit]')
    a.wait_for_timeout(400)
    ok('두 칸' in a.text_content('.su-form .ps-msg'), '두 칸에 모두 체크해야 한다')
    a.fill('.su-form input[name=name]', '시험')
    a.check('.su-form input[name=age14]')
    a.click('.su-form button[type=submit]')
    a.wait_for_timeout(2500)
    ok(a.evaluate('location.hash') == '#dashboard', '가입하면 대시보드로')
    ok('시험의 공부' in a.text_content('.dp-me'), '대시보드에 이름')
    ok('저장됨' in a.text_content('.sync-st'), '기록을 계정에 올렸다')
    ck = c1.cookies()
    ok(len(ck) == 1 and ck[0]['name'] == '__Host-bn_s' and ck[0]['httpOnly'] and ck[0]['secure'] and ck[0]['sameSite'] == 'Strict', '세션은 __Host- · HttpOnly · Secure · Strict 쿠키 하나')
    ok(a.evaluate('document.cookie') == '', '자바스크립트는 쿠키를 못 본다')
    rec = a.evaluate("fetch('/api/record').then(r => r.json())")
    ok(rec['data']['cards'].get(id1) == 'done', '서버에 이 기기 기록')

    print('· 다른 기기에서 따로 공부한 뒤 같은 계정으로')
    c2 = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR')
    m = c2.new_page()
    m.on('pageerror', lambda e: errs.append(str(e)))
    m.goto(O + '/#dashboard', wait_until='networkidle')
    m.wait_for_timeout(800)
    id2 = m.evaluate(SET, [5, 'half'])
    m.evaluate("(async () => (await import('./js/store.js')).store.setMemo('2026-11-29', '폰 메모'))()")
    m.goto(O + '/api/auth/test/start?as=e2e')
    m.wait_for_timeout(2500)
    ok(m.evaluate('location.hash') == '#dashboard', '두 번째부터는 가입 없이 대시보드')
    st = m.evaluate(STATE)
    ok(st['cards'].get(id1) == 'done' and st['cards'].get(id2) == 'half' and st['memos'].get('2026-11-29') == '폰 메모', '두 기기 기록이 합쳐진다')
    m.wait_for_timeout(3200)
    a.evaluate("(async () => (await import('./js/account.js')).pull())()")
    a.wait_for_timeout(1500)
    st = a.evaluate(STATE)
    ok(st['cards'].get(id2) == 'half' and st['memos'].get('2026-11-29') == '폰 메모', '첫 기기도 받아 온다')

    print('· 로그아웃 · 계정 지우기')
    a.click('[data-act=logout]')
    a.wait_for_timeout(1200)
    ok(a.evaluate("fetch('/api/me').then(r => r.json())")['account'] is None, '로그아웃하면 계정이 없다')
    ok(a.evaluate(STATE)['cards'].get(id1) == 'done', '로그아웃해도 이 기기 기록은 남는다')
    m.click('.dp-more summary')
    m.click('[data-act=acct-delete]')
    m.click('[data-act=acct-delete]')
    m.wait_for_timeout(1500)
    ok(m.evaluate("fetch('/api/me').then(r => r.json())")['account'] is None, '계정을 지우면 로그인도 끝')
    m.goto(O + '/api/auth/test/start?as=e2e')
    m.wait_for_timeout(1500)
    ok(m.evaluate('location.hash') == '#signup', '지운 계정은 다시 가입부터')
    m.click('[data-act=signup-cancel]')
    m.wait_for_timeout(800)
    ok(not errs, '페이지 오류 없음 ' + ' | '.join(errs))
    b.close()

print('RESULT: ' + ('ALL OK' if not fails else f'{len(fails)} FAIL'))
sys.exit(1 if fails else 0)

"""README 화면 캡처(docs/screenshots/)를 다시 찍는다.

먼저:  cd server && npx wrangler dev --port 8787 --ip 127.0.0.1
그다음: python3 dev/shots.py [주소]   (기본 http://localhost:8787)

- 공부 기록은 정해진 씨앗으로 만든 예시 기록을 넣는다(실제 기록이 아님).
- 로그인은 진짜 서버 대신 브라우저 안에서 /api 답을 흉내 낸다: 구글 · 카카오 단추가 켜져 있고,
  대시보드 캡처만 카카오로 로그인한 상태. 그래서 열쇠 없이 wrangler dev만 띄우면 된다.
"""
import json
import os
import sys
import time

from PIL import Image
from playwright.sync_api import sync_playwright

O = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8787'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'screenshots') + os.sep

# 예시 기록: 단원마다 진도를 달리 주고, 최근 12주 활동 · 모의고사 점수 · 열흘짜리 시험 계획을 넣는다
DEMO = r"""(async () => {
  const { store } = await import('./js/store.js');
  const D = await import('./js/data.js');
  const PL = await import('./js/planner.js');
  const M = await import('./js/method.js');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const now = Date.now(), day = 86400000;
  const S = { cards: {}, cardT: {}, cardBad: {}, cloze: {}, figs: {}, essays: {}, esSet: {}, drafts: {}, exams: [], prefs: {}, qs: {}, daily: {}, plan: {}, stars: {}, memos: {}, days: {}, mt: {} };
  const prog = { 15: .92, 16: .85, 17: .8, 18: .74, 19: .55, 20: .4, 24: .22, 28: .1 };
  for (const c of D.CARDS) { const p = prog[c.ch] || 0; const r = rnd(); if (r < p) { S.cards[c.id] = r < p * .8 ? 'done' : r < p * .92 ? 'half' : 'again'; S.cardT[c.id] = now - Math.floor(rnd() * 70) * day; } }
  for (const c of [...D.CARDS.filter((x) => x.cloze), ...D.TABLES]) { const p = prog[c.ch] || 0; if (rnd() < p * .9) { const l = rnd() < .75 ? 1 : rnd() < .5 ? 0.5 : 0; S.cloze[c.id] = { ok: l === 1 ? 1 : 0, half: l === .5 ? 1 : 0, no: l === 0 ? 1 : 0, last: l, t: now - Math.floor(rnd() * 60) * day }; } }
  for (const f of D.FIGMETA) if (rnd() < (prog[f.ch] || 0) * .8) S.figs[f.id] = { n: 8, ok: 6 + Math.floor(rnd() * 3), half: 0, miss: [], t: now - Math.floor(rnd() * 50) * day, bad: 0 };
  for (let i = 0; i < 84; i++) { const d = M.ymd(new Date(now - i * day)); if (rnd() < (i < 30 ? .85 : .45)) S.days[d] = 5 + Math.floor(rnd() * 60); }
  S.exams = [78, 71, 64, 52].map((s, i) => ({ t: now - (i * 9 + 2) * day, ids: [], score: s }));
  const start = M.todayStr();
  S.prefs.planCfg = { name: '생화학2 기말고사', start, end: PL.addDays(start, 10), at: '12:30', min: 75, sel: PL.defaultSel(), mocks: true };
  store.replace(S);
})()"""

state = {'in': False, 'rev': 0}


def fake_api(route, request):
    """생화학 노트 서버의 /api 답 흉내 (같은 주소, JSON)"""
    path = request.url.split('/api', 1)[1].split('?')[0]
    now = int(time.time() * 1000)
    body = None
    if path == '/hello':
        body = {'app': 'biochemistry-notes', 'v': 1, 'providers': ['google', 'kakao']}
    elif path == '/me':
        body = {'account': {'id': 'demo', 'name': '', 'created': now, 'providers': ['kakao']} if state['in'] else None}
    elif path == '/auth/signup':
        body = {'pending': False}
    elif path == '/record' and request.method == 'GET':
        body = {'rev': state['rev'], 'updated': now, 'data': {}}
    elif path == '/record' and request.method == 'PUT':
        state['rev'] += 1
        body = {'rev': state['rev'], 'updated': now}
    if body is None:
        return route.fulfill(status=404, content_type='application/json', body='{"error":"not_found"}')
    route.fulfill(status=200, content_type='application/json; charset=utf-8', body=json.dumps(body), headers={'Cache-Control': 'no-store'})


def settle(pg, ms=600):
    """처음 불러오기 막(#loader)이 걷힐 때까지"""
    pg.wait_for_function("""() => { const l = document.getElementById('loader'); if (!l) return true;
      const cs = getComputedStyle(l); return l.hidden || cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0'; }""", timeout=15000)
    pg.wait_for_timeout(ms)


with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, locale='ko-KR', device_scale_factor=1)
    ctx.route('**/api/**', fake_api)
    pg = ctx.new_page()
    pg.goto(O + '/#home', wait_until='networkidle'); settle(pg, 300)
    pg.evaluate(DEMO); pg.wait_for_timeout(400)
    demo = pg.evaluate("localStorage.getItem('biochemistry-v1')")
    pg.reload(wait_until='networkidle'); settle(pg, 2400)
    pg.screenshot(path=OUT + 'home.png')
    # 단원 노트: 19장 Z scheme 단계별 그림 4단계
    pg.goto(O + '/#ch19:s-19-4c', wait_until='networkidle'); settle(pg, 1200)
    fg = pg.locator('#s-19-4c .fg').first
    for _ in range(3):
        btn = fg.locator('[data-act="sf-next"]')
        if btn.count():
            btn.first.click(); pg.wait_for_timeout(350)
    pg.evaluate("scrollTo(0, document.querySelector('#s-19-4c .fg').getBoundingClientRect().top + scrollY - 150)"); pg.wait_for_timeout(600)
    pg.screenshot(path=OUT + 'chapter.png')
    # 시험 대비
    pg.goto(O + '/#prep', wait_until='networkidle'); settle(pg, 800)
    pg.evaluate("scrollTo(0, document.querySelector('.plan-set').getBoundingClientRect().top + scrollY - 90)"); pg.wait_for_timeout(500)
    pg.screenshot(path=OUT + 'prep.png')
    # 카카오로 로그인한 대시보드
    state['in'] = True
    pg.goto(O + '/#dashboard', wait_until='networkidle'); settle(pg, 300)
    pg.reload(wait_until='networkidle'); settle(pg, 2000)
    pg.wait_for_function("() => /저장됨/.test(document.querySelector('.sync-st')?.textContent || '')", timeout=15000)
    pg.evaluate("scrollTo(0, document.querySelector('.dash').getBoundingClientRect().top + scrollY - 90)"); pg.wait_for_timeout(500)
    pg.screenshot(path=OUT + 'dashboard.png', clip={'x': 0, 'y': 0, 'width': 1440, 'height': 900})
    state['in'] = False
    ctx.close()

    # 휴대폰: 빈칸 · 그림 빈칸 · 로그인
    mc = b.new_context(viewport={'width': 390, 'height': 844}, locale='ko-KR', device_scale_factor=2, is_mobile=True, has_touch=True)
    mc.route('**/api/**', fake_api)
    mc.add_init_script("try { if (!localStorage.getItem('biochemistry-v1')) localStorage.setItem('biochemistry-v1', %s); } catch (e) {}" % json.dumps(demo))
    m = mc.new_page()
    m.goto(O + '/#ch18-cloze', wait_until='networkidle'); settle(m, 900)
    m.evaluate("""() => { const box = [...document.querySelectorAll('.list [data-cz]')].find((b) => b.querySelectorAll('input.bk').length >= 4);
      box.id = 'shot-box'; const ins = [...box.querySelectorAll('input.bk')];
      ins.forEach((i, k) => { i.value = k === 1 ? 'cytochrome a' : i.dataset.a.split('|')[0]; });
      box.scrollIntoView({ block: 'center' }); }""")
    m.wait_for_timeout(300)
    m.locator('#shot-box input.bk').last.press('Enter'); m.wait_for_timeout(700)
    m.evaluate("scrollTo(0, document.getElementById('shot-box').getBoundingClientRect().top + scrollY - 120)"); m.wait_for_timeout(400)
    m.screenshot(path=OUT + 'm-cloze.png')
    m.goto(O + '/#figs:zscheme', wait_until='networkidle'); settle(m, 1200)
    m.screenshot(path=OUT + 'm-figure.png')
    m.goto(O + '/#dashboard', wait_until='networkidle'); settle(m, 900)
    m.wait_for_selector('.btn-login')
    m.evaluate("scrollTo(0, document.querySelector('.dp-acct').getBoundingClientRect().top + scrollY - 260)"); m.wait_for_timeout(500)
    m.screenshot(path=OUT + 'm-login.png')
    mc.close()
    b.close()

# 용량 줄이기: 128색으로
for n in ['home', 'chapter', 'prep', 'dashboard', 'm-cloze', 'm-figure', 'm-login']:
    im = Image.open(OUT + n + '.png').convert('RGB')
    im.quantize(colors=128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(OUT + n + '.png', optimize=True)
    print(n, im.size, os.path.getsize(OUT + n + '.png') // 1024, 'KB')

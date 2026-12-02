"""배우가 칸을 건너가는지 본다(docs/interactive.md 규칙 8).

python3 dev/figpanels.py http://localhost:8765/ ch19,ch20,ch24,ch28

단계마다 칠하는 자리(sp-hl)를 칸으로 보고, 한 배우가 서로 떨어진 두 칸에 서는 일이 있으면 적는다.
장면 하나를 단계마다 다른 곳으로 칠하는 그림(막, 회로)도 걸리므로, 걸린 그림은 눈으로 보고 칸 그림인지 가린다.
"""
import asyncio, sys
from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
PAGES = (sys.argv[2] if len(sys.argv) > 2 else 'ch19,ch20,ch24,ch28').split(',')
JS = r"""async (fid) => {
  const fg = document.getElementById('fig-' + fid); fg.scrollIntoView();
  if (!fg.classList.contains('stepping')) fg.querySelector('[data-act=fig-mode][data-v=step]').click();
  await new Promise((r) => setTimeout(r, 120));
  const mo = fg._mo; if (!mo) return null;
  const n = +fg.dataset.n || 1, svg = fg.querySelector('.fg-svg > svg');
  const boxes = [...svg.querySelectorAll('.sp')].map((g) => g.querySelector(':scope > .sp-hl, :scope > .lv > .sp-hl')).filter(Boolean).map((r) => ['x', 'y', 'width', 'height'].map((a) => +r.getAttribute(a)));
  const acts = [...svg.querySelectorAll('.act')];
  const pos = () => acts.map((a) => { const m = (a.getAttribute('transform') || '').match(/translate\(([-\d.]+)[ ,]+([-\d.]+)/); return m && +(a.getAttribute('opacity') || 0) > 0.5 ? [+m[1], +m[2]] : null; });
  const lab = acts.map((a) => (a.textContent || '').trim().slice(0, 8) || '•');
  const seen = acts.map(() => []);
  for (let k = 1; k <= n; k++) {
    fg.querySelector(`[data-act=sf-go][data-i='${k}']`).click();
    await new Promise((r) => setTimeout(r, 40));
    mo.seek(mo.dur); pos().forEach((p, i) => { if (p) seen[i].push([k, Math.round(p[0]), Math.round(p[1])]); });
  }
  return { boxes, lab, seen };
}"""

def inside(b, p, pad=4):
    return b[0] - pad <= p[0] <= b[0] + b[2] + pad and b[1] - pad <= p[1] <= b[1] + b[3] + pad

def meet(a, b):
    return not (a[0] + a[2] < b[0] or b[0] + b[2] < a[0] or a[1] + a[3] < b[1] or b[1] + b[3] < a[1])

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(); pg = await br.new_page(viewport={'width': 1280, 'height': 900})
        for page in PAGES:
            await pg.goto(f'{BASE}{page}.html', wait_until='networkidle')
            await pg.add_style_tag(content='*{transition:none !important;animation:none !important}'); await pg.wait_for_timeout(500)
            fids = await pg.evaluate("() => [...document.querySelectorAll('.fg[id^=fig-]')].filter((f) => f.querySelector('.act')).map((f) => f.id.slice(4))")
            for fid in fids:
                r = await pg.evaluate(JS, fid)
                if not r: continue
                B = r['boxes']; hits = []
                for lab, seq in zip(r['lab'], r['seen']):
                    sets = [{j for j, b in enumerate(B) if inside(b, s[1:])} for s in seq]
                    sets = [x for x in sets if x]
                    if any(not (a & b) and not any(meet(B[x], B[y]) for x in a for y in b) for a in sets for b in sets):
                        hits.append((lab, seq[:6]))
                if hits:
                    print(f'{page} {fid}: 칸을 건너가는 배우 {len(hits)}개')
                    for h in hits[:3]: print('   ', h[0], h[1])
        await br.close()

asyncio.run(main())

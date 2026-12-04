# 단계별로 볼 때 지금 단계의 칠(sp-hl, sp-mk) 가장자리가 글자를 가로지르는 곳을 찾는다(docs/interactive.md 3번)
# python3 dev/hlaudit.py http://localhost:8765/ch24.html [그림id...]
#   단계 번호 동그라미는 칠의 모서리에 걸쳐 두는 것이라 세지 않는다
import sys, asyncio
from playwright.async_api import async_playwright
page_url, only = sys.argv[1], sys.argv[2:]
JS = r"""async (only) => {
  const out = [];
  const vis = (el, svg) => { for (let e = el; e && e !== svg; e = e.parentElement) { const st = getComputedStyle(e); if (st.display === 'none' || st.visibility === 'hidden' || +st.opacity === 0) return false; } return true; };
  const figs = [...document.querySelectorAll('.fg')].filter(f => !only.length || only.includes(f.id.replace('fig-', '')));
  for (const fg of figs) {
    const btn = fg.querySelector('[data-act="fig-mode"][data-v="step"]'); if (!btn) continue;
    if (!fg.classList.contains('stepping')) btn.click();
    await new Promise(r => setTimeout(r, 30));
    const svg = fg.querySelector('.fg-svg > svg'); const n = +fg.dataset.n;
    const M = svg.getScreenCTM().inverse();
    const box = (el, shrink) => { const r = el.getBoundingClientRect(); const p = svg.createSVGPoint();
      p.x = r.left; p.y = r.top; const a = p.matrixTransform(M); p.x = r.right; p.y = r.bottom; const b = p.matrixTransform(M);
      const h = b.y - a.y; return shrink ? { x0: a.x, y0: a.y + h * 0.16, x1: b.x, y1: a.y + h * 0.86 } : { x0: a.x, y0: a.y, x1: b.x, y1: b.y }; };
    for (let k = 1; k <= n; k++) {
      fg.querySelector(`[data-act="sf-go"][data-i="${k}"]`).click();
      await new Promise(r => setTimeout(r, 20));
      if (fg._mo) fg._mo.end();
      const hls = [...svg.querySelectorAll('.sp-hl, .sp-mk')].filter(r => +getComputedStyle(r).opacity > 0.05 && vis(r.parentElement, svg)).map(r => box(r));
      if (!hls.length) continue;
      svg.querySelectorAll('text').forEach(t => {
        if (t.closest('.mv-top, .act, .sp-n')) return; if (!vis(t, svg)) return;
        const tb = box(t, true); const area = (tb.x1 - tb.x0) * (tb.y1 - tb.y0); if (area < 4) return;
        let cov = 0, cut = false;
        for (const h of hls) {
          const o = Math.max(0, Math.min(h.x1, tb.x1) - Math.max(h.x0, tb.x0)) * Math.max(0, Math.min(h.y1, tb.y1) - Math.max(h.y0, tb.y0));
          const f = o / area; cov += f; if (f > 0.06 && f < 0.94) cut = true;
        }
        if (cut && cov < 0.94) { const sp = t.closest('.sp'); out.push([fg.id.replace('fig-', ''), k, sp ? +sp.dataset.s : 0, t.textContent.slice(0, 30), Math.round(Math.min(cov, 1) * 100) + '%']); }
      });
    }
  }
  return out;
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1280, 'height': 900})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(page_url, wait_until='networkidle')
        await pg.add_style_tag(content='*{transition:none !important;animation:none !important}')
        await pg.wait_for_timeout(800)
        r = await pg.evaluate(JS, only)
        print('그림 | 단계 | 글의 단계 | 글 | 칠에 덮인 몫')
        for row in r: print(*row, sep=' | ')
        print('total', len(r), 'errors', errs)
        await b.close()
asyncio.run(main())

# 단계별로 볼 때 서로 다른 단계의 글끼리 겹치는 곳을 찾는다(남긴 묶음이 늘면 생기는 겹침, docs/interactive.md 3번)
# python3 dev/textaudit.py http://localhost:8765/ch20.html [그림id...]
import sys, asyncio
from playwright.async_api import async_playwright
page_url, only = sys.argv[1], sys.argv[2:]
JS = r"""async (only) => {
  const out = []; const seen = new Set();
  const vis = (el, svg) => { for (let e = el; e && e !== svg; e = e.parentElement) { const st = getComputedStyle(e); if (st.display === 'none' || st.visibility === 'hidden' || +st.opacity === 0) return false; } return true; };
  const figs = [...document.querySelectorAll('.fg')].filter(f => !only.length || only.includes(f.id.replace('fig-', '')));
  for (const fg of figs) {
    const btn = fg.querySelector('[data-act="fig-mode"][data-v="step"]'); if (!btn) continue;
    if (!fg.classList.contains('stepping')) btn.click();
    await new Promise(r => setTimeout(r, 30));
    const svg = fg.querySelector('.fg-svg > svg'); const n = +fg.dataset.n;
    const M = svg.getScreenCTM().inverse();
    const box = (el) => { const r = el.getBoundingClientRect(); const p = svg.createSVGPoint();
      p.x = r.left; p.y = r.top; const a = p.matrixTransform(M); p.x = r.right; p.y = r.bottom; const b = p.matrixTransform(M);
      const h = b.y - a.y; return { x0: a.x + 1, y0: a.y + h * 0.18, x1: b.x - 1, y1: a.y + h * 0.84 }; };
    for (let k = 1; k <= n; k++) {
      fg.querySelector(`[data-act="sf-go"][data-i="${k}"]`).click();
      await new Promise(r => setTimeout(r, 20));
      if (fg._mo) fg._mo.end();
      const ts = [];
      svg.querySelectorAll('text').forEach(t => {
        if (t.closest('.mv-top, .act')) return; if (!vis(t, svg)) return;
        const b = box(t); if (b.x1 - b.x0 < 2) return;
        const sp = t.closest('.sp'); ts.push({ ...b, s: sp ? +sp.dataset.s : 0, t: t.textContent.slice(0, 24) });
      });
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
        const a = ts[i], b = ts[j]; if (!a.s && !b.s) continue; if (a.s === b.s) continue;
        const o = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
        if (o > 10) { const key = fg.id + a.t + b.t; if (seen.has(key)) continue; seen.add(key); out.push([fg.id.replace('fig-', ''), k, a.s + ':' + a.t, b.s + ':' + b.t, Math.round(o)]); }
      }
    }
  }
  return out;
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1280, 'height': 900})
        await pg.goto(page_url, wait_until='networkidle')
        await pg.add_style_tag(content='*{transition:none !important;animation:none !important}')
        await pg.wait_for_timeout(800)
        r = await pg.evaluate(JS, only)
        print('그림 | 단계 | 글 하나(단계:글) | 글 둘 | 겹친 넓이')
        for row in r: print(*row, sep=' | ')
        print('total', len(r))
        await b.close()
asyncio.run(main())

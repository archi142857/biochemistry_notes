# 움직이는 그림의 단계마다 끝난 자리에서 겹침을 찾는다(docs/interactive.md ‘가지런히 둔다’)
# python3 dev/figaudit.py http://localhost:8765/ch19.html [그림id...] [--mid]
#   text: 배우가 글을 가림, act: 배우끼리 겹침(전자가 운반체에 붙은 것은 일부러), edge: 그림 밖
import sys, asyncio, json
from playwright.async_api import async_playwright
args = [a for a in sys.argv[1:] if a != '--mid']; MID = '--mid' in sys.argv
page_url, only = args[0], args[1:]
JS = r"""async ([only, FR]) => {
  const out = [];
  const figs = [...document.querySelectorAll('.fg')].filter(f => !only.length || only.includes(f.id.replace('fig-', '')));
  for (const fg of figs) {
    if (!fg.querySelector('[data-act="fig-mode"][data-v="step"]')) continue;
    if (!fg.classList.contains('stepping')) fg.querySelector('[data-act="fig-mode"][data-v="step"]').click();
    await new Promise(r => setTimeout(r, 30));
    if (!fg.classList.contains('live')) continue;
    const svg = fg.querySelector('.fg-svg > svg');
    const vb = svg.viewBox.baseVal;
    const n = +fg.dataset.n;
    for (let k = 1; k <= n; k++) {
      fg.querySelector(`[data-act="sf-go"][data-i="${k}"]`).click();
      await new Promise(r => setTimeout(r, 20));
      if (fg._mo) { if (FR < 1) fg._mo.seek(fg._mo.dur * FR); else fg._mo.end(); }
      /* 보이는 글자 */
      const texts = [];
      svg.querySelectorAll('text').forEach(t => {
        if (t.closest('.mv-top')) return;
        if (!t.getClientRects().length) return;
        const cs = getComputedStyle(t); if (cs.visibility === 'hidden' || +cs.opacity === 0) return;
        let el = t, hid = false; while (el && el !== svg) { const st = getComputedStyle(el); if (st.display === 'none' || +st.opacity === 0) { hid = true; break; } el = el.parentElement; }
        if (hid) return;
        let b = t.getBBox(); if (!b.width) return;
        /* 옮겨 가는 묶음(MG) 안의 글은 그 자리로 옮긴다 */
        if (t.closest('g[transform]')) { const M = svg.getScreenCTM().inverse().multiply(t.getScreenCTM()); const p = svg.createSVGPoint(), q = svg.createSVGPoint(); p.x = b.x; p.y = b.y; q.x = b.x + b.width; q.y = b.y + b.height; const a1 = p.matrixTransform(M), a2 = q.matrixTransform(M); b = { x: a1.x, y: a1.y, width: a2.x - a1.x, height: a2.y - a1.y }; }
        texts.push({ x0: b.x, y0: b.y + b.height * 0.12, x1: b.x + b.width, y1: b.y + b.height * 0.92, s: t.textContent.slice(0, 28) });
      });
      /* 보이는 배우 */
      const acts = [];
      svg.querySelectorAll('.mv-top .act').forEach((a, i) => {
        if (+a.getAttribute('opacity') < 0.5) return;
        const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(a.getAttribute('transform') || ''); if (!m) return;
        const lk = [...a.children].find(c => c.style.display !== 'none'); if (!lk) return;
        const b = lk.getBBox(); const x = +m[1], y = +m[2];
        acts.push({ i, x0: x + b.x, y0: y + b.y, x1: x + b.x + b.width, y1: y + b.y + b.height, s: lk.textContent || '•', cx: x, cy: y });
      });
      const ov = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
      for (const a of acts) {
        for (const t of texts) { const o = ov(a, t); if (o > 6) out.push([fg.id, k, 'text', a.s, Math.round(a.cx), Math.round(a.cy), t.s, Math.round(o)]); }
        if (a.x0 < vb.x - 1 || a.y0 < vb.y - 1 || a.x1 > vb.x + vb.width + 1 || a.y1 > vb.y + vb.height + 1) out.push([fg.id, k, 'edge', a.s, Math.round(a.cx), Math.round(a.cy), '', 0]);
      }
      for (let i = 0; i < acts.length; i++) for (let j = i + 1; j < acts.length; j++) { const o = ov(acts[i], acts[j]); if (o > 6) out.push([fg.id, k, 'act', acts[i].s, Math.round(acts[i].cx), Math.round(acts[i].cy), acts[j].s + ' @' + Math.round(acts[j].cx) + ',' + Math.round(acts[j].cy), Math.round(o)]); }
    }
  }
  return out;
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1280, 'height': 900})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(page_url, wait_until='networkidle'); await pg.add_style_tag(content='*{transition:none !important;animation:none !important}'); await pg.wait_for_timeout(800)
        r = []
        for FR in ([0.3, 0.5, 0.7, 1.0] if MID else [1.0]):
            r += [row + [FR] for row in await pg.evaluate(JS, [only, FR])]
        for row in r: print(*row, sep=' | ')
        print('total', len(r), 'errors', errs[:3])
        await b.close()
asyncio.run(main())

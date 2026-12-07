# 窄屏检查：360 和 320 宽，每个页面有没有横向溢出、底部页签在不在屏幕里。python3 tools/narrow4.py [index.html]
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')); OUT = os.path.join(HERE, '..', 'out'); os.makedirs(OUT, exist_ok=True)
JS = """() => { const W = innerWidth, H = innerHeight, bad = [];
  for (const e of document.querySelectorAll('#app *')) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (r.right > W + 1.5 || r.left < -1.5) { let p = e.parentElement, clip = false; while (p && p.id !== 'app') { const o = getComputedStyle(p); if (/(hidden|clip|auto|scroll)/.test(o.overflowX)) { const pr = p.getBoundingClientRect(); if (pr.right <= W + 1.5 && pr.left >= -1.5) { clip = true; break; } } p = p.parentElement; } if (!clip) bad.push((e.id || e.className || e.tagName) + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); } }
  const t = document.querySelector('#tabs'), tr = t && t.getBoundingClientRect();
  return { sw: document.documentElement.scrollWidth, W, H, tabsBottom: tr ? Math.round(tr.bottom) : null, docH: document.documentElement.scrollHeight, bad: bad.slice(0, 6) }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files']); errs = []
        for (w, h) in [(360, 740), (320, 568), (375, 667)]:
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
            await pg.goto(URL + '?nointro=1'); await pg.wait_for_function('window.READY', timeout=15000); await pg.wait_for_timeout(400)
            for i in range(6):
                if await pg.is_visible('.dlg'): await pg.click('.dlg'); await pg.wait_for_timeout(120)
            for tab in ['home', 'beast', 'gacha', 'main', 'chal']:
                await pg.click('#tabs [data-tab=%s]' % tab); await pg.wait_for_timeout(350)
                r = await pg.evaluate(JS); print(w, tab, r); await pg.screenshot(path=OUT + '/n%d_%s.png' % (w, tab))
            await pg.click('#tabs [data-tab=beast]'); await pg.wait_for_timeout(200)
            await pg.click('[data-card]'); await pg.wait_for_timeout(400); r = await pg.evaluate(JS); print(w, 'card', r); await pg.screenshot(path=OUT + '/n%d_card.png' % w)
            if await pg.is_visible('[data-a=close]'): await pg.click('[data-a=close]')
            await pg.click('#tabs [data-tab=gacha]'); await pg.wait_for_timeout(200)
            await pg.click('[data-a=pull][data-n="10"]'); await pg.wait_for_timeout(1500); await pg.evaluate('(()=>{while(typeof GODQ!==\"undefined\"&&GODQ)GODQ()})()'); r = await pg.evaluate(JS); print(w, 'pull', r); await pg.screenshot(path=OUT + '/n%d_pull.png' % w); await pg.click('[data-a=close]')
            await pg.click('#tabs [data-tab=main]'); await pg.wait_for_timeout(300); await pg.click('.msi [data-a=stage]'); await pg.wait_for_timeout(300)
            for i in range(4):
                if await pg.is_visible('.dlg'): await pg.click('.dlg'); await pg.wait_for_timeout(120)
            await pg.click('[data-a=auto]'); await pg.wait_for_timeout(250); r = await pg.evaluate(JS); print(w, 'bz', r); await pg.screenshot(path=OUT + '/n%d_bz.png' % w)
            await pg.click('[data-a=fight]'); await pg.wait_for_timeout(2200); r = await pg.evaluate(JS); print(w, 'fight', r); await pg.screenshot(path=OUT + '/n%d_fight.png' % w)
            await pg.click('[data-f=skip]'); await pg.wait_for_selector('#res.on', timeout=20000); await pg.wait_for_timeout(300); r = await pg.evaluate(JS); print(w, 'res', r); await pg.screenshot(path=OUT + '/n%d_res.png' % w)
            await ctx.close()
        print('\n'.join(errs) if errs else 'no errors'); await b.close()
asyncio.run(main())

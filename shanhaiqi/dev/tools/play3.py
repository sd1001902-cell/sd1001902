# 样板走一遍并截图：python3 tools/play3.py [dist/index.html 的路径]
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')); OUT = os.path.join(HERE, '..', 'out')
STEPS = (sys.argv[2] if len(sys.argv) > 2 else 'home,beast,card,bz,fight,res').split(',')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto(URL); await pg.wait_for_function('window.READY', timeout=15000); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('#mode [data-m=main]') && document.querySelector('#mode [data-m=main]').click()"); await pg.wait_for_timeout(700)
        if 'home' in STEPS: await pg.screenshot(path=OUT + '/y_home.png')
        if 'beast' in STEPS: await pg.click('[data-tab=beast]'); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + '/y_beast.png')
        if 'card' in STEPS: await pg.click('[data-tab=beast]'); await pg.click('[data-card=jiuwei]'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/y_card.png'); await pg.click('[data-a=close]')
        if 'bz' in STEPS or 'fight' in STEPS or 'res' in STEPS: await pg.click('[data-tab=main]'); await pg.wait_for_timeout(400)
        if 'bz' in STEPS: await pg.screenshot(path=OUT + '/y_bz.png')
        if 'fight' in STEPS or 'res' in STEPS:
            await pg.click('[data-a=fight]'); await pg.wait_for_timeout(2600); await pg.screenshot(path=OUT + '/y_f1.png')
            await pg.wait_for_timeout(2300); await pg.screenshot(path=OUT + '/y_f2.png')
        if 'res' in STEPS:
            await pg.click('[data-f=skip]'); await pg.wait_for_timeout(1500); await pg.screenshot(path=OUT + '/y_res.png')
        print('\n'.join(errs) or 'no errors'); await b.close()
asyncio.run(main())

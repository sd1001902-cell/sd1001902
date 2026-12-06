# 战斗的几种情况：大招特写、手动出招、两个敌阵各打完；python3 tools/fight3test.py
import asyncio, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(__import__('sys').argv[1] if len(__import__('sys').argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')); OUT = os.path.join(HERE, '..', 'out'); os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto(URL + '?tab=main'); await pg.wait_for_function('window.READY', timeout=15000); await pg.wait_for_timeout(300)
        # 1 大招特写
        await pg.click('[data-a=fight]'); await pg.evaluate("FIGHT3.B.units.forEach(u=>{if(u.k==='zhulong'&&u.side===0)u.rage=100})")
        await pg.wait_for_function('FIGHT3.cut && FIGHT3.cut.t > .3', timeout=20000); await pg.screenshot(path=OUT + '/z_cut.png')
        await pg.wait_for_timeout(900); await pg.screenshot(path=OUT + '/z_after.png')
        # 2 手动
        await pg.click('[data-f=mode]'); await pg.wait_for_function('FIGHT3.asking', timeout=20000); await pg.wait_for_timeout(200)
        box = await pg.evaluate("(()=>{const c=document.querySelector('#bt canvas').getBoundingClientRect();return [c.left+c.width*.2,c.top+c.height*.45]})()")
        await pg.mouse.click(box[0], box[1]); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT + '/z_manual.png')
        n = 0
        for i in range(12):
            if await pg.evaluate('FIGHT3.asking'):
                btns = await pg.query_selector_all('.pl:not([disabled])'); await btns[-1].click(); n += 1
            await pg.wait_for_timeout(450)
        print('manual picks', n)
        await pg.click('[data-f=mode]'); await pg.click('[data-f=spd]'); await pg.click('[data-f=spd]')
        await pg.wait_for_selector('#res.on', timeout=90000); r1 = await pg.inner_text('#res .big'); await pg.click('[data-f=again]'); await pg.wait_for_timeout(400); await pg.click('[data-f=skip]'); await pg.wait_for_selector('#res.on', timeout=20000); r2 = await pg.inner_text('#res .big')
        await pg.click('[data-f=bz]'); await pg.click('[data-a=foe]'); await pg.click('[data-a=auto]'); await pg.click('[data-a=fight]'); await pg.wait_for_timeout(2500); await pg.screenshot(path=OUT + '/z_f2.png'); await pg.click('[data-f=skip]'); await pg.wait_for_selector('#res.on', timeout=20000); r3 = await pg.inner_text('#res .big')
        print(r1, r2, r3); print('\n'.join(errs) or 'no errors'); await b.close()
asyncio.run(main())

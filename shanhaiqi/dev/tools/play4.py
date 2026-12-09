# 正式版从新号走一遍：开场、十连、主线打两关、异兽页、卡详情、挑战页。python3 tools/play4.py [index.html]
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')); OUT = os.path.join(HERE, '..', 'out'); os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto(URL); await pg.wait_for_function('window.READY', timeout=15000); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('#mode [data-m=main]') && document.querySelector('#mode [data-m=main]').click()"); await pg.wait_for_timeout(500)
        for i in range(6):
            if await pg.is_visible('.dlg'): await pg.click('.dlg'); await pg.wait_for_timeout(150)
        await pg.screenshot(path=OUT + '/g_home.png')
        await pg.click('[data-tab=gacha]'); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + '/g_gacha.png')
        await pg.click('[data-a=pull][data-n="10"]'); await pg.wait_for_timeout(1500); await pg.evaluate('(()=>{while(typeof GODQ!==\"undefined\"&&GODQ)GODQ()})()'); await pg.screenshot(path=OUT + '/g_pull.png'); await pg.click('[data-a=close]')
        await pg.click('[data-tab=main]'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/g_main.png')
        for n in range(3):
            await pg.click('.msi [data-a=stage]'); await pg.wait_for_timeout(300)
            for i in range(4):
                if await pg.is_visible('.dlg'): await pg.click('.dlg'); await pg.wait_for_timeout(150)
            await pg.click('[data-a=auto]'); await pg.wait_for_timeout(200)
            if n == 0: await pg.screenshot(path=OUT + '/g_bz.png')
            await pg.click('[data-a=fight]'); await pg.wait_for_timeout(1800)
            if n == 0: await pg.screenshot(path=OUT + '/g_fight.png')
            await pg.click('[data-f=skip]'); await pg.wait_for_selector('#res.on', timeout=20000); await pg.wait_for_timeout(300)
            if n == 0: await pg.screenshot(path=OUT + '/g_res.png')
            r = await pg.inner_text('#res .big'); print('stage', n, r)
            await pg.click('[data-f=back]' if await pg.is_visible('[data-f=back]') else '[data-f=bz]'); await pg.wait_for_timeout(200)
            if await pg.is_visible('[data-a=bzback]'): await pg.click('[data-a=bzback]')
        await pg.evaluate("S.mats.fire=99;S.mats.ice=99;S.mats.wind=99;S.mats.thunder=99;S.hun=500;Object.values(S.own).forEach(o=>o.yin=3);save3()")
        await pg.click('[data-tab=beast]'); await pg.wait_for_timeout(900); await pg.screenshot(path=OUT + '/g_beast.png')
        await pg.click('.card:not(.no)'); await pg.wait_for_timeout(300); await pg.click('[data-a=adv]'); await pg.wait_for_timeout(200); await pg.click('[data-a=sk]'); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT + '/g_card.png'); await pg.click('[data-a=close]')
        await pg.evaluate("S.main=12;save3()"); await pg.click('[data-tab=chal]'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/g_chal.png')
        await pg.click('[data-a=cht][data-k=land]'); await pg.wait_for_timeout(200); await pg.click('[data-a=land]'); await pg.wait_for_timeout(200); await pg.click('[data-a=fight]'); await pg.wait_for_timeout(500); await pg.click('[data-f=skip]'); await pg.wait_for_selector('#res.on', timeout=20000); print('land', await pg.inner_text('#res .big'))
        await pg.click('[data-f=back]' if await pg.is_visible('[data-f=back]') else '[data-f=bz]'); await pg.wait_for_timeout(200)
        if await pg.is_visible('[data-a=bzback]'): await pg.click('[data-a=bzback]')
        await pg.click('[data-tab=home]'); await pg.wait_for_timeout(300); await pg.click('[data-a=idle]'); await pg.click('[data-a=set]'); await pg.wait_for_timeout(200); await pg.click('[data-a=exp]'); await pg.click('[data-a=close]')
        st = await pg.evaluate("JSON.stringify({lv:S.lv,main:S.main,own:Object.keys(S.own).length,fu:S.fu,hun:S.hun,tries:S.tries,land:S.land})"); print(st)
        print('\n'.join(errs) or 'no errors'); await b.close()
asyncio.run(main())

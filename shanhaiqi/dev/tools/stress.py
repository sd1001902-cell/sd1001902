import asyncio
from playwright.async_api import async_playwright
async def flip(pg):
    if await pg.is_visible('[data-g=all]'): await pg.click('[data-g=all]')
    else: await pg.click('#gc .gcard', force=True)
    for i in range(60):
        await pg.wait_for_timeout(250)
        if await pg.is_visible('#show.on'): await pg.wait_for_timeout(1000); await pg.click('#show')
        if await pg.is_visible('[data-g=ok]'): break
    await pg.click('[data-g=ok]'); await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR: ' + str(e)))
        await pg.goto('file://' + __import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', '..', 'index.html'))); await pg.wait_for_timeout(600)
        await pg.click('[data-a=enter]')
        await pg.evaluate("()=>{S.fu=300;S.soul=400;S.mats={fire:99,ice:99,thunder:99,wind:99};S.set.fast=1;render();}")
        await pg.click('[data-tab=gacha]')
        for i in range(5): await pg.click('[data-a=p10]'); await pg.wait_for_timeout(1400); await flip(pg)
        await pg.click('[data-a=free]'); await pg.wait_for_timeout(1400); await flip(pg)
        btn = await pg.query_selector('[data-a=soul]:not([disabled])')
        if btn: await btn.click(); await pg.click('[data-a=soulok]'); await pg.wait_for_timeout(1400); await flip(pg)
        await pg.click('[data-tab=beast]'); await pg.wait_for_timeout(300)
        for k in ['lili', 'xingxing', 'lushu']:
            await pg.click(f'[data-card={k}]'); await pg.wait_for_timeout(200)
            for j in range(3):
                b2 = await pg.query_selector('[data-a=upul]:not([disabled])')
                if b2: await b2.click(); await pg.wait_for_timeout(150)
            a = await pg.query_selector('[data-a=awaken]:not([disabled])')
            if a: await a.click(); await pg.wait_for_timeout(1500); await pg.click('#show'); await pg.wait_for_timeout(300)
            await pg.click('#sheet .close')
        await pg.wait_for_timeout(2500)
        await pg.click('[data-tab=home]'); await pg.click('[data-a=claim]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='out/t_home.png')
        for i in range(14):
            await pg.evaluate("()=>{TAB='main';SEL_MAIN=S.main+1;CH_VIEW=Math.floor(S.main/12);render();}")
            await pg.click('[data-a=bz]'); await pg.wait_for_timeout(200)
            for j in range(8):
                if await pg.is_visible('#story.on'): await pg.click('#story .box'); await pg.wait_for_timeout(120)
            await pg.click('[data-a=go]'); await pg.wait_for_timeout(500); await pg.click('[data-f=skip]'); await pg.wait_for_timeout(500)
            for j in range(8):
                if await pg.is_visible('#story.on'): await pg.click('#story .box'); await pg.wait_for_timeout(120)
            await pg.click('[data-f=home]'); await pg.wait_for_timeout(150)
        await pg.click('[data-tab=chal]'); await pg.wait_for_timeout(300)
        for j in range(6):
            if await pg.is_visible('#story.on'): await pg.click('#story .box'); await pg.wait_for_timeout(120)
        await pg.click('[data-a=bz][data-mode=land]'); await pg.click('[data-a=go]'); await pg.wait_for_timeout(400); await pg.click('[data-f=skip]'); await pg.wait_for_timeout(500); await pg.click('[data-f=home]')
        s = await pg.query_selector('[data-a=sweep]:not([disabled])')
        if s: await s.click(); await pg.wait_for_timeout(300)
        if await pg.query_selector('[data-a=bz][data-mode=tower]'):
            await pg.click('[data-a=bz][data-mode=tower]'); await pg.click('[data-a=go]'); await pg.wait_for_timeout(400); await pg.click('[data-f=skip]'); await pg.wait_for_timeout(500); await pg.click('[data-f=home]')
        await pg.click('[data-a=set]'); await pg.click('[data-a=exp]'); await pg.wait_for_timeout(200)
        st = await pg.evaluate("()=>JSON.stringify({lv:S.lv,main:S.main,tower:S.tower,own:Object.keys(S.owned).length,fu:S.fu,soul:S.soul,tries:S.tries,land:S.land,pend:S.pend})")
        print(st); print('\n'.join(errs) or 'no errors')
        await b.close()
asyncio.run(main())

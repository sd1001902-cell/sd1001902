import asyncio
from playwright.async_api import async_playwright
CASES = [('main', 24, None, None), ('main', 36, None, None), ('tower', 10, None, None), ('tower', 20, None, None), ('tower', 30, None, None), ('land', None, 0, 10), ('land', None, 3, 6)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 375, 'height': 667}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR: ' + str(e)))
        await pg.goto('file://' + __import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', '..', 'index.html'))); await pg.wait_for_timeout(800)
        await pg.evaluate("""()=>{S.tut.intro=1;S.firstTen=true;S.lv=70;S.story={};for(const b of BEASTS) S.owned[b.k]={aw:1,sl:5,ul:5,at:0};S.team=autoTeam(S);S.tries=30;S.land={fire:10,ice:10,thunder:10,wind:10};document.querySelector('#intro').classList.remove('on');render();}""")
        for i, (mode, n, li, L) in enumerate(CASES):
            if mode == 'main': await pg.evaluate(f"()=>{{S.main={n-1};SEL_MAIN={n};CH_VIEW=Math.floor(({n}-1)/12);TAB='main';render();openBZ('main');}}")
            elif mode == 'tower': await pg.evaluate(f"()=>{{S.main=36;S.tower={n-1};TAB='chal';render();openBZ('tower');}}")
            else: await pg.evaluate(f"()=>{{S.main=36;TAB='chal';render();openBZ('land',{li},{L});}}")
            await pg.click('[data-a=mode][data-v="0"]'); await pg.click('[data-a=go]'); await pg.wait_for_timeout(2600)
            await pg.screenshot(path=f'out/b{i}_{mode}{n or L}.png')
            await pg.click('[data-f=skip]'); await pg.wait_for_timeout(1500)
            for j in range(8):
                if await pg.is_visible('#story.on'): await pg.click('#story .box'); await pg.wait_for_timeout(200)
            win = await pg.evaluate("()=>document.querySelector('#fres .big')&&document.querySelector('#fres .big').textContent")
            print(mode, n, li, L, win)
            await pg.click('[data-f=home]'); await pg.wait_for_timeout(300)
        print('\n'.join(errs) or 'no errors')
        await b.close()
asyncio.run(main())

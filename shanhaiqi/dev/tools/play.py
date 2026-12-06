import asyncio, sys
from playwright.async_api import async_playwright
URL = 'file://' + __import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', '..', 'index.html'))
async def flipall(pg):
    if await pg.is_visible('[data-g=all]'): await pg.click('[data-g=all]')
    else: await pg.click('#gc .gcard', force=True)
    for i in range(50):
        await pg.wait_for_timeout(300)
        if await pg.is_visible('#show.on'): await pg.wait_for_timeout(1100); await pg.click('#show')
        if await pg.is_visible('[data-g=ok]'): break
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR: ' + str(e)))
        pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type == 'error' else None)
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='out/s0_intro.png')
        await pg.click('[data-a=enter]'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='out/s1_home.png')
        await pg.click('[data-tab=gacha]'); await pg.wait_for_timeout(500)
        await pg.click('[data-a=p10]'); await pg.wait_for_timeout(1700)
        await pg.screenshot(path='out/s2_deal.png')
        await flipall(pg); await pg.wait_for_timeout(500)
        await pg.screenshot(path='out/s3_open.png')
        await pg.click('[data-g=ok]'); await pg.wait_for_timeout(300)
        await pg.click('[data-tab=main]'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='out/s4_main.png')
        await pg.click('[data-a=bz]'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='out/s5_story.png')
        for i in range(8):
            if await pg.is_visible('#story.on'): await pg.click('#story .box'); await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(400)
        await pg.screenshot(path='out/s6_bz.png')
        await pg.click('[data-a=bzauto]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a=mode][data-v="1"]'); await pg.wait_for_timeout(200)
        await pg.click('[data-a=go]'); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='out/s7_fight.png')
        for i in range(6):
            if await pg.is_visible('#bt .skills.on'):
                await pg.screenshot(path='out/s8_manual.png')
                btns = await pg.query_selector_all('#bt .sk:not([disabled])'); await btns[-1].click(); await pg.wait_for_timeout(1500)
            else: await pg.wait_for_timeout(800)
        await pg.screenshot(path='out/s9_fight2.png')
        await pg.click('[data-f=skip]'); await pg.wait_for_timeout(900)
        await pg.screenshot(path='out/s10_result.png')
        await pg.click('[data-f=home]'); await pg.wait_for_timeout(300)
        await pg.click('[data-tab=beast]'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='out/s11_beast.png')
        cards = await pg.query_selector_all('.grid .card:not(.lock)'); await cards[0].click(); await pg.wait_for_timeout(400)
        await pg.screenshot(path='out/s12_detail.png', full_page=False)
        await pg.click('#sheet .close'); await pg.click('[data-tab=chal]'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='out/s13_chal.png')
        print('\n'.join(errs) or 'no errors')
        await b.close()
asyncio.run(main())

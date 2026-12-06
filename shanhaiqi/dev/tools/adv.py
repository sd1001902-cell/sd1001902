import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR: ' + str(e)))
        await pg.goto('file://' + __import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', '..', 'index.html'))); await pg.wait_for_timeout(800)
        main = sys.argv[1] if len(sys.argv) > 1 else '11'
        await pg.evaluate("""(m)=>{S.tut.intro=1;S.firstTen=true;S.main=+m;S.tower=+(m>=12?9:0);S.lv=Math.round(+m*1.4)+2;S.story={ch0:1,ch1:1,ch2:1,before0:0};
          for(const k of ['jiuwei','xuangui','fenghuang','gudiao','huashe','zheng','qiongqi','dijiang','luwu','jingwei','bifang']) S.owned[k]={aw:0,sl:2,ul:3,at:0};
          S.owned.huashe.aw=1;S.owned.qiongqi.aw=1;S.pend={zheng:2};S.mats={fire:40,ice:12,thunder:5,wind:60};S.fu=25;S.soul=120;S.land={fire:3,ice:0,thunder:1,wind:0};S.tries=18;
          S.team=autoTeam(S);save();document.querySelector('#intro').classList.remove('on');render();}""", main)
        await pg.wait_for_timeout(600); await pg.screenshot(path='out/a0_home.png')
        await pg.click('[data-tab=beast]'); await pg.wait_for_timeout(400); await pg.screenshot(path='out/a1_beast.png')
        await pg.click('[data-card=zheng]'); await pg.wait_for_timeout(300); await pg.click('[data-a=upsl]'); await pg.wait_for_timeout(300)
        await pg.click('[data-a=awaken]'); await pg.wait_for_timeout(1800); await pg.screenshot(path='out/a2_awshow.png')
        await pg.click('#show'); await pg.wait_for_timeout(400); await pg.screenshot(path='out/a3_detail.png')
        await pg.click('#sheet .close'); await pg.click('[data-tab=chal]'); await pg.wait_for_timeout(500)
        for i in range(6):
            if await pg.is_visible('#story.on'): await pg.click('#story .box'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='out/a4_chal.png')
        await pg.click('[data-tab=main]'); await pg.wait_for_timeout(400)
        await pg.click('[data-a=bz]'); await pg.wait_for_timeout(500)
        for i in range(6):
            if await pg.is_visible('#story.on'):
                if i == 0: await pg.screenshot(path='out/a5_bossstory.png')
                await pg.click('#story .box'); await pg.wait_for_timeout(200)
        await pg.click('[data-a=mode][data-v="0"]'); await pg.click('[data-a=go]')
        for i in range(8):
            await pg.wait_for_timeout(1500); await pg.screenshot(path=f'out/a6_boss{i}.png')
            if await pg.is_visible('#fres.on'): break
        print('\n'.join(errs) or 'no errors')
        await b.close()
asyncio.run(main())

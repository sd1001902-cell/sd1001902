# 讨伐凶神、演武场、山海游：各走一遍，截图。python3 tools/modes9.py
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(os.path.join(HERE, '..', '..', 'index.html')); OUT = os.path.join(HERE, '..', 'out')
async def fight(pg, wait=1500, shot=None):
    await pg.click('[data-a=fight]'); await pg.wait_for_timeout(wait)
    if shot: await pg.screenshot(path=OUT + '/' + shot)
    await pg.evaluate("document.querySelector('#res.on')||document.querySelector('[data-f=skip]').click()"); await pg.wait_for_selector('#res.on', timeout=30000); await pg.wait_for_timeout(300)
    return (await pg.inner_text('#res')).replace('\n', ' ')[:150]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto(URL + '?nointro=1'); await pg.wait_for_function('window.READY', timeout=15000)
        await pg.evaluate("(()=>{S.lv=78;S.main=100;S.tower=60;for(let i=0;i<20;i++){S.seen['ch'+i]=1;S.seen['bs'+i]=1}const T=['xuangui','rushou','yinglong','jiuwei','qinggeng','yingzhao'];for(const k of T.concat(['zheng','bifang','mengji','dangkang','gudiao','lushu','lili','tiangou']))S.own[k]={adv:3,yin:0,sl:[3,3,3]};S.team=autoPlace(T);gearAll(5,8);TAB='chal';CHT=null;render()})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT + '/n_menu.png')
        # 讨伐
        await pg.click('[data-a=cht][data-k=raid]'); await pg.wait_for_timeout(600); await pg.screenshot(path=OUT + '/n_raid.png')
        await pg.click('[data-a=raid]'); await pg.wait_for_timeout(300); print('讨伐:', await fight(pg, 9000, 'n_raidf.png')); await pg.screenshot(path=OUT + '/n_raidr.png'); await pg.click('#res [data-f=back]'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/n_raid2.png')
        print('  ', await pg.evaluate("JSON.stringify(S.raid)"))
        # 演武
        await pg.click('[data-a=cht][data-k=""]'); await pg.click('[data-a=cht][data-k=arena]'); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + '/n_arena.png')
        await pg.click('[data-a=arena][data-i="1"]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '/n_arenabz.png'); print('演武:', await fight(pg, 5000, 'n_arenaf.png')); await pg.screenshot(path=OUT + '/n_arenar.png'); await pg.click('#res [data-f=back]'); await pg.wait_for_timeout(300)
        print('  ', await pg.evaluate("JSON.stringify(S.arena)"))
        # 山海游
        await pg.click('[data-a=cht][data-k=""]'); await pg.click('[data-a=cht][data-k=rogue]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '/n_rogue0.png')
        await pg.click('[data-a=roguenew]'); await pg.wait_for_timeout(300)
        for n in range(14):
            st = await pg.evaluate("JSON.stringify([S.rogue.node,S.rogue.over,!!S.rogue.pick,S.rogue.team.length,Object.keys(S.own).filter(rogueAlive).length])"); print('  山海游', st)
            if await pg.evaluate("!!S.rogue.over"): break
            if n == 2: await pg.screenshot(path=OUT + '/n_rogue1.png')
            await pg.click('[data-a=rogue]'); await pg.wait_for_timeout(300)
            if n == 2: await pg.screenshot(path=OUT + '/n_roguebz.png')
            if not await pg.query_selector('[data-a=fight]'): print('没进布阵'); break
            if await pg.evaluate("!TM().length"): await pg.click('[data-a=auto]'); await pg.wait_for_timeout(200)
            r = await fight(pg, 800); print('   ', r[:60]); await pg.click('#res [data-f=back]'); await pg.wait_for_timeout(400)
            if await pg.query_selector('[data-a=bless]'):
                if n == 0: await pg.screenshot(path=OUT + '/n_bless.png')
                await pg.click('[data-a=bless]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT + '/n_rogue2.png')
        print('平时的阵没被动：', await pg.evaluate("S.team.map(t=>t.k).join(',')"))
        print('\n'.join(errs[:6]) or 'no errors'); await b.close()
asyncio.run(main())

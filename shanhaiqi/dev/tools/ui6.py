# 六只上阵、阵容体系、四档卡面、召唤页：各截一张。python3 tools/ui6.py
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(os.path.join(HERE, '..', '..', 'index.html')); OUT = os.path.join(HERE, '..', 'out')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto(URL + '?nointro=1'); await pg.wait_for_function('window.READY', timeout=15000)
        await pg.evaluate("(()=>{S.lv=60;S.main=70;S.fu=200;for(const k of POOL3.filter((q,i)=>i%2===0||BK[q].r===3))S.own[k]={adv:3,yin:0,sl:[3,3,3]};S.team=[];for(let i=0;i<20;i++){S.seen['ch'+i]=1;S.seen['bs'+i]=1}gearAll(4,10);enter('main',mainStage(69))})()"); await pg.wait_for_timeout(400)
        await pg.click('[data-a=pre][data-i="0"]'); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + '/u_bz.png')
        await pg.click('[data-a=fight]'); await pg.wait_for_timeout(5000); await pg.screenshot(path=OUT + '/u_fight.png'); await pg.evaluate("document.querySelector('#res.on')||document.querySelector('[data-f=skip]').click()"); await pg.wait_for_selector('#res.on', timeout=20000); await pg.screenshot(path=OUT + '/u_res.png'); await pg.click('#res button')
        for tab in ['gacha', 'beast']: await pg.evaluate(f"(()=>{{TAB='{tab}';BZ=null;render()}})()"); await pg.wait_for_timeout(700); await pg.screenshot(path=OUT + f'/u_{tab}.png')
        rs = await pg.evaluate("(()=>{const c=[0,0,0,0];for(let i=0;i<20000;i++){const o=rollOne();c[o.r]++}return c.map(x=>(x/200).toFixed(2))})()"); print('两万抽各档占比%:', rs)
        print('\n'.join(errs[:6]) or 'no errors'); await b.close()
asyncio.run(main())

# 通关那一下：最后一关打赢、剧情放完、回到主线页和首页都不出错。python3 tools/end4.py
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')); OUT = os.path.join(HERE, '..', 'out')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto(URL + '?nointro=1&tab=main'); await pg.wait_for_function('window.READY', timeout=15000)
        await pg.evaluate("(()=>{S.lv=100;S.main=MAIN_N-1;for(let i=0;i<20;i++){S.seen['ch'+i]=1}for(const k of ['luwu','qiongqi','kui','zhulong','fenghuang','dijiang'])S.own[k]={adv:5,yin:0,sl:[5,5,5]};S.team=autoPlace(['luwu','qiongqi','kui','zhulong','fenghuang','dijiang']);gearAll(6,15);TAB='main';CHV=14;render()})()")
        await pg.screenshot(path=OUT + '/end_main.png')
        await pg.click('.msi [data-a=stage]'); await pg.wait_for_timeout(300); txt = []
        while await pg.is_visible('.dlg'): txt.append(await pg.inner_text('.dlg p')); await pg.click('.dlg'); await pg.wait_for_timeout(150)
        print('首领前:', ' / '.join(txt))
        await pg.click('[data-a=fight]'); await pg.wait_for_timeout(1500); await pg.evaluate("FIGHT3.B.units.forEach(u=>{if(u.side){u.hp=1}})"); await pg.click('[data-f=skip]'); await pg.wait_for_selector('#res.on', timeout=20000)
        print('结果:', await pg.inner_text('#res .big'), '|', (await pg.inner_text('#res')).replace('\n', ' ')[:140])
        btn = '[data-f=next]' if await pg.is_visible('[data-f=next]') else '#res button'; await pg.click(btn); await pg.wait_for_timeout(400); txt = []
        while await pg.is_visible('.dlg'): txt.append(await pg.inner_text('.dlg p')); await pg.click('.dlg'); await pg.wait_for_timeout(200)
        print('通关后:', ' / '.join(txt)); print('主线进度:', await pg.evaluate('S.main'), '/', await pg.evaluate('MAIN_N'))
        for tab in ['home', 'main', 'chal', 'beast']:
            await pg.evaluate(f"(()=>{{TAB='{tab}';BZ=null;render()}})()"); await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{TAB='main';render()})()"); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '/end_after.png')
        print('\n'.join(errs[:6]) or 'no errors'); await b.close()
asyncio.run(main())

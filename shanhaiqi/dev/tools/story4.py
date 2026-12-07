# 首领前后的剧情走一遍：python3 tools/story4.py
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
        await pg.evaluate("(()=>{S.lv=45;S.main=9;S.seen.ch0=1;for(const k of ['xuangui','qiongqi','zhulong','jiuwei','fenghuang'])S.own[k]={adv:3,yin:0,sl:[3,3,3]};S.team=autoPlace(['xuangui','qiongqi','zhulong','jiuwei','fenghuang']);save3();render()})()")
        await pg.click('.msi [data-a=stage]'); await pg.wait_for_timeout(300); txt = []
        while await pg.is_visible('.dlg'): txt.append(await pg.inner_text('.dlg p')); await pg.click('.dlg'); await pg.wait_for_timeout(150)
        print('首领前:', ' / '.join(txt)); await pg.screenshot(path=OUT + '/st_bz.png')
        await pg.click('[data-a=fight]'); await pg.wait_for_timeout(1500); print('音乐:', await pg.evaluate('SND.cur')); await pg.click('[data-f=skip]'); await pg.wait_for_selector('#res.on', timeout=20000)
        print('结果:', await pg.inner_text('#res .big'), '|', (await pg.inner_text('#res')).replace('\n', ' ')[:120]); await pg.click('[data-f=next]'); await pg.wait_for_timeout(400); txt = []
        if await pg.is_visible('.dlg'): await pg.screenshot(path=OUT + '/st_dlg.png')
        while await pg.is_visible('.dlg'): txt.append(await pg.inner_text('.dlg p')); await pg.click('.dlg'); await pg.wait_for_timeout(200)
        print('首领后+下一章:', ' / '.join(txt)); print('音乐:', await pg.evaluate('SND.cur'), '| 在布阵页:', await pg.is_visible('[data-a=fight]'), '| 主线进度:', await pg.evaluate('S.main'))
        print('\n'.join(errs[:6]) or 'no errors'); await b.close()
asyncio.run(main())

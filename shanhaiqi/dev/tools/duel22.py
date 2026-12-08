# 契斗：从挑战页进冒险第一章，挑穷奇，像人一样点手牌、点格子、点自己的随从再点目标，一直打到分出胜负；再点「回去」。
# 用法：python3 tools/duel22.py [dist/index.html]。看有没有报错、存档 S.duel 记没记上。
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html'))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        pg = await (await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)).new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        await pg.goto(URL + '?nointro=1'); await pg.wait_for_function('window.READY')
        await pg.evaluate("(()=>{S.main=50;TAB='chal';CHT='duel';render()})()")
        await pg.click('[data-d=adv][data-i="0"]'); await pg.wait_for_timeout(200); await pg.click('[data-d=hero][data-k=qiongqi]'); await pg.click('[data-d=go]'); await pg.wait_for_timeout(1500)
        log=[]
        for t in range(40):
            await pg.wait_for_function('DUELUI.G && (DUELUI.G.over!=null || (DUELUI.G.cur===0 && !document.querySelector(".dend[disabled]")))', timeout=90000)
            await pg.wait_for_timeout(400)
            if await pg.evaluate('DUELUI.G.over!=null'): break
            async def tap(sel):
                return await pg.evaluate("s=>{const e=document.querySelector(s); if(!e) return false; e.click(); return true}", sel)
            for k in range(10):
                did=False
                if await tap('.dc.ok'):
                    await pg.wait_for_timeout(250)
                    if await tap('.de.dpl'): did=True; log.append('play')
                    elif await tap('.dq.tg, .dhero.tg'): did=True; log.append('spell')
                    elif await pg.evaluate("!!document.querySelector('.dc.sel')"): await tap('.dc.sel'); did=True; log.append('cast')
                    else: did=True; log.append('instant')
                    await pg.wait_for_timeout(900)
                if not did and await tap('.dbd.me .dq.can'):
                    await pg.wait_for_timeout(200)
                    if await tap('.dhero.tg') or await tap('.dq.tg'): did=True; log.append('atk'); await pg.wait_for_timeout(1000)
                if not did: break
            await pg.wait_for_function('DUELUI.G.over!=null || !document.querySelector(".dend[disabled]")', timeout=30000)
            if await pg.evaluate('DUELUI.G.over!=null'): break
            await tap('[data-d=end]'); await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(3000); 
        print(' '.join(log)[:400])
        print(await pg.evaluate("(()=>{const G=DUELUI.G;return 'turn '+G.t+' hp '+G.P[0].hp+':'+G.P[1].hp+' over '+G.over+' duel '+JSON.stringify(S.duel)+' fu '+S.fu})()"))
        btn = await pg.query_selector('.dres [data-d=back]')
        if btn: await btn.click(); await pg.wait_for_timeout(600); print('回去以后：', await pg.evaluate("!!document.querySelector('.dav') && !document.querySelector('#duel.on')"))
        print('\n'.join(errs) or 'no errors'); await b.close()
asyncio.run(main())

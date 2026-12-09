# 契斗第二版：像人一样点着打一整局（对练），再组一副牌存起来、用它进冒险第一章认输；看有没有报错、存档记没记上。
# 用法：python3 tools/qd23.py [dist/index.html] [宽x高]。默认 390x844（竖着拿，画面转 90 度）；844x390 是真横屏。
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 and sys.argv[1].endswith('.html') else os.path.join(HERE, '..', '..', 'index.html'))
SZ = [a for a in sys.argv[1:] if 'x' in a and not a.endswith('.html')]; VW, VH = (int(x) for x in (SZ[0] if SZ else '390x844').split('x'))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        pg = await (await b.new_context(viewport={'width': VW, 'height': VH}, is_mobile=True, has_touch=True)).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto(URL + '?nointro=1'); await pg.wait_for_function('window.READY', timeout=15000)
        await pg.evaluate("(()=>{S.main=40;for(const k of ['zhurong','bifang','feiyi','dangkang','xuangui','jiuwei','wenyao','goumang'])S.own[k]={adv:1,yin:0,sl:[1,1,1]};save3();QDUI.hall('fight')})()")
        tap = lambda sel: pg.evaluate("s=>{const e=document.querySelector(s); if(!e) return false; e.click(); return true}", sel)
        await tap('[data-q=cls][data-k=wu]'); await pg.wait_for_timeout(200)
        await tap('[data-q=spar]'); await pg.wait_for_timeout(1500)
        # 换牌：点第一张换掉，再开打
        mt = await pg.evaluate("!!document.querySelector('.qmul')"); await tap('[data-q=mul][data-i="0"]'); await pg.wait_for_timeout(200); await tap('[data-q=go]'); await pg.wait_for_timeout(1200)
        print('换牌页：', mt, '开打后', await pg.evaluate("!document.querySelector('.qmul') && !QDUI.G.mull"))
        log = []
        for t in range(40):
            await pg.wait_for_function('QDUI.G && (QDUI.G.over!=null || (QDUI.G.cur===0 && !document.querySelector(".qend[disabled]")))', timeout=90000); await pg.wait_for_timeout(300)
            if await pg.evaluate('QDUI.G.over!=null'): break
            for k in range(12):
                did = False
                if await tap('.qhand .qc.ok'):
                    await pg.wait_for_timeout(150)
                    if await tap('.qgap'):
                        await pg.wait_for_timeout(150)
                        if await tap('.qt.tg, .qhero.tg'): log.append('play+tg')
                        else: log.append('play')
                        did = True
                    elif await tap('.qt.tg, .qhero.tg'): did = True; log.append('spell')
                    elif await pg.evaluate("!!document.querySelector('.qhand .qc.sel')"): await tap('.qhand .qc.sel'); did = True; log.append('cast')
                    await pg.wait_for_timeout(700)
                if not did and await tap('.qrow.me .qt.can'):
                    await pg.wait_for_timeout(120)
                    if await tap('.qhero.tg') or await tap('.qt.tg'): did = True; log.append('atk'); await pg.wait_for_timeout(800)
                if not did and await tap('.qhero.can'):
                    await pg.wait_for_timeout(120)
                    if await tap('.qt.tg') or await tap('.qhero.tg'): did = True; log.append('hatk'); await pg.wait_for_timeout(700)
                if not did and await tap('.qpwb.ok'):
                    await pg.wait_for_timeout(150)
                    if await pg.evaluate("!!document.querySelector('.qpwb.sel')"): await tap('.qt.tg, .qhero.tg')
                    did = True; log.append('pw'); await pg.wait_for_timeout(600)
                if not did and await tap('.qult.ok'):
                    await pg.wait_for_timeout(200)
                    if await tap('[data-q=awpick]'): did = True; log.append('ult'); await pg.wait_for_timeout(1700)
                if not did: break
            await pg.wait_for_function('QDUI.G.over!=null || !document.querySelector(".qend[disabled]")', timeout=30000)
            if await pg.evaluate('QDUI.G.over!=null'): break
            await tap('[data-q=end]'); await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(2500)
        from collections import Counter
        print('点了：', dict(Counter(log)))
        print('一局：', await pg.evaluate("(()=>{const G=QDUI.G;return '半回合 '+G.t+' 血 '+G.P[0].hp+':'+G.P[1].hp+' 赢的 '+G.over+' 存档 '+JSON.stringify({xp:S.qd.xp,win:S.qd.win,lose:S.qd.lose,dw:S.qd.dw})})()"))
        print('结果框：', await pg.evaluate("!!document.querySelector('.qres')"))
        await tap('.qres [data-q=back]'); await pg.wait_for_timeout(500)
        # 组牌：一键补满、存好
        await tap('[data-q=build]'); await pg.wait_for_timeout(500)
        await tap('[data-q=fill]'); await pg.wait_for_timeout(300)
        n = await pg.evaluate("document.querySelectorAll('.qli').length")
        await tap('[data-q=bsave]'); await pg.wait_for_timeout(500)
        print('存的牌组：', await pg.evaluate("JSON.stringify(S.qd.decks.map(d=>[d.cls,d.n,d.cards.length]))"), '列表行数', n, '选中', await pg.evaluate('S.qd.deck'))
        # 用这副进冒险第一章，认输
        await tap('[data-q=ht][data-k=adv]'); await pg.wait_for_timeout(300)
        await tap('[data-q=adv][data-i="0"]'); await pg.wait_for_timeout(1500); await tap('[data-q=go]'); await pg.wait_for_timeout(1000)
        print('冒险开打：', await pg.evaluate("QDUI.G ? QDUI.G.P[1].hero + ' ' + QDUI.G.P[1].hp + ' 我方牌 ' + (QDUI.G.P[0].deck.length + QDUI.G.P[0].hand.length + 1) : 'no'"))
        await tap('[data-q=quit]'); await tap('[data-q=quit]'); await pg.wait_for_timeout(600)
        print('认输后：', await pg.evaluate("QDUI.G.over"), await pg.evaluate("!!document.querySelector('.qres')"))
        await tap('.qres [data-q=back]'); await pg.wait_for_timeout(500)
        print('回到大厅：', await pg.evaluate("!!document.querySelector('.hav') && !!document.querySelector('#qd.on')"), '贝', await pg.evaluate('S.qd.bei'))
        print('\n'.join(errs[:6]) or 'no errors'); await b.close()
asyncio.run(main())

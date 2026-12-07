# 御魂：开御魂的引导、异兽详情里的四个位置、挑一件、看一件、强化、御魂包、相柳之渊、扫荡，各截一张。python3 tools/soul8.py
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
        # 新号打到二十关：应该弹引导、送八件
        await pg.evaluate("(()=>{S.seen.intro=1;S.lv=24;S.main=20;S.fu=50;for(const k of ['xuangui','zheng','bifang','jiuwei','qinggeng','mengji'])S.own[k]={adv:1,yin:0,sl:[1,1,1]};S.team=autoPlace(['xuangui','zheng','bifang','jiuwei','qinggeng','mengji']);for(let i=0;i<20;i++){S.seen['ch'+i]=1;S.seen['bs'+i]=1}save3();render()})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT + '/s_intro.png')
        for i in range(3): await pg.click('.dlg'); await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '/s_gift.png'); await pg.click('[data-a=close]')
        # 异兽详情
        await pg.evaluate("(()=>{TAB='beast';render();openCard('zheng')})()"); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/s_card0.png')
        await pg.click('[data-a=soulauto]'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/s_card1.png')
        await pg.click('[data-a=soulslot][data-s="0"]'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/s_pick.png')
        await pg.click('.sor .so'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/s_one.png')
        await pg.click('.ups [data-a=soulup]:nth-child(2)'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '/s_up.png')
        await pg.click('[data-a=soulback]'); await pg.wait_for_timeout(200); await pg.click('[data-a=soulback]'); await pg.wait_for_timeout(200); await pg.click('[data-a=close]')
        # 相柳之渊：打第一层，再扫荡十次
        await pg.evaluate("(()=>{TAB='chal';CHT=null;render()})()"); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '/s_menu.png')
        await pg.click('[data-a=cht][data-k=soul]'); await pg.wait_for_timeout(300); await pg.click('[data-a=soulwant][data-k=wenyu]'); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT + '/s_yuan.png')
        await pg.click('[data-a=soulgo]'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/s_bz.png'); await pg.click('[data-a=fight]'); await pg.wait_for_timeout(1500)
        await pg.evaluate("document.querySelector('#res.on')||document.querySelector('[data-f=skip]').click()"); await pg.wait_for_selector('#res.on', timeout=20000); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/s_res.png')
        print('打完第一层：', await pg.evaluate("[S.soulF, S.souls.length, S.yu, S.stry, S.tries].join(' ')"))
        await pg.click('#res [data-f=back]'); await pg.wait_for_timeout(400)
        if await pg.query_selector('[data-a=soulsweep][data-n="10"]'):
            await pg.click('[data-a=soulsweep][data-n="10"]'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/s_sweep.png'); await pg.click('[data-a=close]')
        # 御魂包
        await pg.evaluate("(()=>{TAB='beast';BTAB='soul';render()})()"); await pg.wait_for_timeout(300); await pg.click('[data-a=soulteam]'); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/s_bag.png')
        await pg.click('[data-a=spkon]'); await pg.wait_for_timeout(200); await pg.click('[data-a=soulbulk]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '/s_bulk.png'); await pg.click('[data-a=close]'); await pg.click('[data-a=spkoff]'); await pg.wait_for_timeout(200)
        print('包里', await pg.evaluate("S.souls.length + ' 件，穿着 ' + S.souls.filter(p=>p.on).length + '；铮的属性 ' + JSON.stringify(gearOf('zheng'))"))
        # 老存档：没有 soulV 的，按进度补发
        await pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem(SAVE3));delete d.soulV;delete d.souls;delete d.soulGift;d.main=95;d.lv=75;localStorage.setItem(SAVE3,JSON.stringify(d));load3();TAB='home';render()})()"); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + '/s_old.png')
        print('老存档补发：', await pg.evaluate("S.souls.length + ' 件，' + S.souls[0].star + ' 星 +' + S.souls[0].lv"))
        print('\n'.join(errs[:6]) or 'no errors'); await b.close()
asyncio.run(main())

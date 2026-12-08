# 新玩法走一遍：不周山、归墟、悬赏、签到、兽魂换符。python3 tools/modes6.py
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(os.path.join(HERE, '..', '..', 'index.html')); OUT = os.path.join(HERE, '..', 'out')
async def win(pg):
    await pg.wait_for_timeout(1200); await pg.evaluate("FIGHT3.B.units.forEach(u=>{if(u.side){u.hp=1;u.f.und=1}})"); await pg.evaluate("document.querySelector('#res.on')||document.querySelector('[data-f=skip]').click()"); await pg.wait_for_selector('#res.on', timeout=20000)
    t = (await pg.inner_text('#res')).replace('\n', ' ')[:110]; await pg.click('[data-f=back]'); await pg.wait_for_timeout(300); return t
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto(URL + '?nointro=1'); await pg.wait_for_function('window.READY', timeout=15000)
        await pg.evaluate("(()=>{S.lv=70;S.main=90;S.tower=30;S.hun=100;S.day=S.day-1;for(let i=0;i<20;i++){S.seen['ch'+i]=1;S.seen['bs'+i]=1}for(const k of ['xuangui','qiongqi','yinglong','jiuwei','qinggeng','yingzhao'])S.own[k]={adv:4,yin:0,sl:[4,4,4]};S.team=autoPlace(['xuangui','qiongqi','yinglong','jiuwei','qinggeng','yingzhao']);gearAll(5,10);const f0=S.fu;TAB='chal';render();window.F0=f0})()"); await pg.wait_for_timeout(700)
        print('签到后灵符:', await pg.evaluate('S.fu - F0'), '悬赏:', await pg.evaluate('JSON.stringify(S.bounty)')); await pg.screenshot(path=OUT + '/m_tower.png')
        await pg.click('[data-a=cht][data-k=tower]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '/m_tower2.png'); await pg.click('[data-a=tower]'); await pg.wait_for_timeout(300); await pg.click('[data-a=fight]'); print('不周山:', await win(pg), '| 层', await pg.evaluate('S.tower'))
        await pg.click('[data-a=cht][data-k=""]'); await pg.click('[data-a=cht][data-k=abyss]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '/m_abyss.png'); await pg.click('[data-a=abyss]'); await pg.wait_for_timeout(300); await pg.click('[data-a=fight]'); print('归墟:', await win(pg), '| 重', await pg.evaluate('S.abyss'))
        await pg.click('[data-a=cht][data-k=""]'); await pg.click('[data-a=cht][data-k=bounty]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '/m_bounty.png')
        await pg.click('[data-a=bounty][data-i="1"]'); await pg.wait_for_timeout(300); await pg.click('[data-a=fight]'); print('悬赏:', await win(pg), '|', await pg.evaluate('JSON.stringify(S.bounty)'))
        await pg.click('[data-a=cht][data-k=""]'); await pg.click('[data-a=cht][data-k=land]'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + '/m_land.png')
        await pg.evaluate("(()=>{TAB='gacha';render()})()"); await pg.wait_for_timeout(600); f = await pg.evaluate('S.fu'); await pg.click('[data-a=hun2fu]'); await pg.wait_for_timeout(300); print('兽魂换符:', await pg.evaluate('S.fu') - f, '剩兽魂', await pg.evaluate('S.hun')); await pg.screenshot(path=OUT + '/m_gacha.png')
        print('\n'.join(errs[:6]) or 'no errors'); await b.close()
asyncio.run(main())

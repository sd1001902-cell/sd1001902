# 每只每招的动作和特效都放一遍，看有没有报错；再给几个大招截图。python3 tools/choreo3test.py [index.html]
import asyncio, os, sys
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')); OUT = os.path.join(HERE, '..', 'out'); os.makedirs(OUT, exist_ok=True)
A = "[{k:'luwu',row:0,col:1},{k:'qiongqi',row:0,col:0},{k:'zheng',row:0,col:2},{k:'gudiao',row:1,col:0},{k:'xuangui',row:1,col:1}]"
Bt = "[{k:'xuangui',row:0,col:1},{k:'bifang',row:1,col:0},{k:'jiuwei',row:1,col:2},{k:'fenghuang',row:1,col:1},{k:'dijiang',row:0,col:0}]"
C = "[{k:'xuangui',row:0,col:1},{k:'qiongqi',row:0,col:0},{k:'jiuwei',row:1,col:2},{k:'zhulong',row:1,col:1},{k:'fenghuang',row:1,col:0}]"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto(URL + '?tab=main'); await pg.wait_for_function('window.READY', timeout=15000); await pg.wait_for_timeout(300)
        # 一、全部招式放一遍（开场怒气全满、冷却清零，两边都是）
        for team in [A, Bt, C]:
            for foe in [0, 1]:
                await pg.evaluate(f"TEAM={team};FOE_I={foe};S.set.spd=3;S.set.manual=0;render()"); await pg.click('[data-a=fight]')
                await pg.evaluate("FIGHT3.B.units.forEach(u=>{u.rage=100;u.cd=0})"); await pg.wait_for_timeout(9000)
                await pg.evaluate("FIGHT3.B.units.forEach(u=>{if(u.alive){u.rage=100;u.cd=0}})"); await pg.wait_for_timeout(7000)
                if not await pg.is_visible('#res.on'): await pg.click('[data-f=skip]')
                await pg.wait_for_selector('#res.on', timeout=20000); await pg.click('[data-f=bz]')
        print('all moves:', '\n'.join(errs) or 'no errors')
        # 二、几个大招的截图
        shots = [('zhulong', C, 1850, 0), ('qiongqi', C, 1150, 0), ('fenghuang', Bt, 700, 1), ('luwu', A, 900, 1)]
        for k, team, wait, foe in shots:
            await pg.evaluate(f"TEAM={team};FOE_I={foe};S.set.spd=1;render()"); await pg.click('[data-a=fight]')
            await pg.evaluate(f"FIGHT3.B.units.forEach(u=>{{u.rage=(u.k==='{k}'&&u.side===0)?100:0; if(u.side===1&&'{k}'==='qiongqi')u.hp=Math.round(u.hp*.3)}})")
            await pg.wait_for_function(f"FIGHT3.cut && FIGHT3.cut.u.k==='{k}'", timeout=40000); await pg.wait_for_function("!FIGHT3.cut", timeout=5000)
            await pg.wait_for_timeout(wait); await pg.screenshot(path=f'{OUT}/c_{k}.png'); await pg.click('[data-f=quit]')
        # 三、普通招：打一会儿随手截两张
        await pg.evaluate(f"TEAM={C};FOE_I=0;S.set.spd=1;render()"); await pg.screenshot(path=f'{OUT}/c_bz.png'); await pg.click('[data-a=fight]'); await pg.wait_for_timeout(2300); await pg.screenshot(path=f'{OUT}/c_n1.png')
        print('\n'.join(errs) or 'no errors'); await b.close()
asyncio.run(main())

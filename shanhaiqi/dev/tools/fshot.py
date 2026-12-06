# 战斗截图：python3 tools/fshot.py <队伍,逗号分开> "<关卡表达式>" <输出前缀> [等多少毫秒,可多个] [满怒=1] [index.html]
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'out')
async def main():
    team, stage, pre = sys.argv[1].split(','), sys.argv[2], sys.argv[3]; waits = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '1200').split(',')]; rage = len(sys.argv) > 5 and sys.argv[5] == '1'
    url = 'file://' + os.path.abspath(sys.argv[6] if len(sys.argv) > 6 else os.path.join(HERE, '..', 'dist', 'index.html'))
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto(url + '?nointro=1'); await pg.wait_for_function('window.READY', timeout=15000); await pg.wait_for_timeout(300)
        await pg.evaluate(f"(()=>{{const st={stage};S.set.spd=1;S.set.manual=0;FIGHT3.open(autoPlace({team}).map(x=>({{...x,lv:st.lv+4,adv:3,sl:[2,2,2]}})),st,null);{'FIGHT3.B.units.forEach(u=>{u.rage=100;u.cd=0});' if rage else ''}}})()")
        for i, w in enumerate(waits):
            await pg.wait_for_timeout(w); await pg.screenshot(path=f'{OUT}/{pre}_{i}.png')
        print('\n'.join(errs[:6]) or 'no errors'); await b.close()
asyncio.run(main())

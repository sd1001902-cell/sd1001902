# 2.3：五座新山各自动打一局（寻常），前五座山各打一局炼狱；看有没有报错，并截几张战斗中的图
import asyncio, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(900)
        H = await pg.evaluate("__dbg.unlockAll(); H_KEYS")
        runs = [(5, 0), (6, 0), (7, 0), (8, 0), (9, 0), (0, 2), (2, 2), (5, 2), (9, 2)]
        for k, (st, df) in enumerate(runs):
            h = H[k % len(H)]
            # 先停在第 6 波第 12 秒截一张（路过的凶兽在场），再停在第 15 波第 8 秒截一张（山主），最后打到底
            r1 = await pg.evaluate(f"(()=>{{ __dbg.start('{h}',{st},{df},'bo'); G.hpB=4000; G.up.dmg=260; recalc(); G.hp=G.mhp; return __dbg.auto(5,null,9) }})()")
            await pg.wait_for_timeout(900); await pg.screenshot(path=f'out/shots/s4_{st}_{df}_a.png')
            r2 = await pg.evaluate("__dbg.auto(15,null,7)")
            await pg.wait_for_timeout(900); await pg.screenshot(path=f'out/shots/s4_{st}_{df}_b.png')
            r3 = await pg.evaluate("__dbg.auto(99)")
            await pg.wait_for_timeout(1500)
            print(h, '山', st, '难', df, '|', r1[:22], '|', r2[:24], '|', r3[:34], '|', await pg.evaluate("document.querySelector('#s-result .big').textContent+' '+document.querySelector('#s-result .sub').textContent"), '| 报错', len(errs))
        for e in errs[:12]: print('ERR>', e[:500])
        await b.close()
asyncio.run(main())

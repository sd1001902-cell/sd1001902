# 浏览器里把二十八只契兽（凡阶、神阶）、十二个人物、六个化身、五座山都拉出来真画几秒，看有没有报错
import sys, asyncio, json
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(900)
        info = await pg.evaluate("__dbg.unlockAll(); ({w: W_KEYS, h: H_KEYS, a: A_KEYS})")
        W, H, A = info['w'], info['h'], info['a']
        n = 0
        for tier in (0, 3):
            for i in range(0, len(W), 4):
                ws = W[i:i + 4]; hero = H[n % len(H)]; av = A[n % len(A)]; stage = n % 5; n += 1
                r = await pg.evaluate(f"""(()=>{{ __dbg.start('{hero}',{stage},0,'{av}','{ws[0]}'); G.weapons.length=0; for (const id of {json.dumps(ws)}) G.weapons.push(mkW(id,{tier})); rebuild(); G.hpB=4000; recalc(); G.hp=G.mhp; return __dbg.auto({6 if tier == 0 else 11}, null, 6) }})()""")
                await pg.wait_for_timeout(1600)
                r2 = await pg.evaluate("(()=>{ G.ult.c=G.ult.need; useUlt(); return G.state+' '+G.enemies.length })()")
                await pg.wait_for_timeout(900)
                await pg.screenshot(path=f'out/shots/soak_{tier}_{i//4}.png')
                print(hero, stage, av, ws, tier, '|', r, '|', r2, '| errs', len(errs))
        for e in errs[:20]: print('ERR>', e[:600])
        await b.close()
asyncio.run(main())

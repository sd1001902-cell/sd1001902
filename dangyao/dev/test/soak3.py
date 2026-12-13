# 十二个人物的本命兵器（凡阶；觉醒后三次升阶全挑第一条路、全挑第二条路）真画几秒，查报错并截图
import sys, asyncio
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 390, 'height': 700}, device_scale_factor=2)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(900)
        H = await pg.evaluate("__dbg.unlockAll(); H_KEYS")
        for i, h in enumerate(H):
            for evo in (0, 1, 2):
                r = await pg.evaluate(f"""(()=>{{ __dbg.start('{h}',{i % 5},0,'bo'); G.weapons.length=0; rebuild(); G.hpB=3000; if ({evo}) {{ G.lvl=16; G.sig.tier=3; G.sig.ups=[1,2,3].map(t=>({{t,c:{evo}-1}})); G.up.wu=G.up.she=G.up.fa=G.up.yu=30 }} recalc(); G.hp=G.mhp; return __dbg.auto({9 if evo else 3}, null, 6) }})()""")
                await pg.wait_for_timeout(1400)
                share = await pg.evaluate("(()=>{const t=Object.values(G.dmgBy).reduce((a,b)=>a+b,0)||1;return Math.round((G.dmgBy.sig||0)/t*100)+'% k='+G.kills})()")
                await pg.screenshot(path=f'out/shots/sig_{i:02d}_{evo}.png')
                print(h, ['凡阶', '觉醒·第一条路', '觉醒·第二条路'][evo], '|', await pg.evaluate('upsText()'), '|', r, '| 本命', share, '| 报错', len(errs))
        for e in errs[:20]: print('ERR>', e[:600])
        await b.close()
asyncio.run(main())

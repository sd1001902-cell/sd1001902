# 复现「后期一屏特效，找不着人」的场面并截图：蓐收带一身加范围的属性和几只大范围契兽，打到无尽第 17 波
import asyncio, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 402, 'height': 874}, device_scale_factor=2, has_touch=True)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(900)
        await pg.evaluate("__dbg.unlockAll()")
        r = await pg.evaluate("""(()=>{ __dbg.start('rushou',5,0,'qiongqi'); G.hpB=6000; G.up.range=170; G.up.dmg=600; G.up.she=80; G.up.aspd=60; G.lvl=16; G.sig.tier=3; G.sig.ups=[{t:1,c:0},{t:2,c:1},{t:3,c:0}];
          for (const id of ['yuqiang','xuanwu','dafeng','bashe','feilian']) __dbg.give(id,3); recalc(); G.hp=G.mhp; return __dbg.auto(12,null,14) })()""")
        print(r); await pg.wait_for_timeout(700)
        for k in range(4):
            await pg.screenshot(path=f'out/shots/mess_{k}.png'); await pg.evaluate("(()=>{ for(let i=0;i<40;i++){ update(1/30) } })()"); await pg.wait_for_timeout(250)
        print('场上：弹道', await pg.evaluate("G.shots.length"), '领域', await pg.evaluate("G.zones.length"), '数字', await pg.evaluate("G.texts.length"), '妖物', await pg.evaluate("G.enemies.length"), '报错', errs[:3])
        await b.close()
asyncio.run(main())

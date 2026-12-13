# 摇杆：一推就全速、回拉一小段就掉头、化身键没攒满时不挡手、后按的手指说了算
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(900)
        await pg.evaluate("__dbg.start('xingtian',0,0,'bo'); G.hpB=3000; recalc(); G.hp=G.mhp; 1"); await pg.wait_for_timeout(400)
        inp = "G.input.x.toFixed(2)+','+G.input.y.toFixed(2)"
        await pg.mouse.move(195, 600); await pg.mouse.down()
        await pg.mouse.move(203, 600); print('右推 8 像素 →', await pg.evaluate(inp), '（应为 1.00,0.00：一推就全速）')
        await pg.mouse.move(275, 600); await pg.wait_for_timeout(60); x0 = await pg.evaluate("G.px"); await pg.wait_for_timeout(500); x1 = await pg.evaluate("G.px")
        print('右推 80 像素 →', await pg.evaluate(inp), ' 半秒走了', round(x1 - x0, 1), '（脚力', await pg.evaluate("Math.round(G.S.spd)"), '）')
        await pg.mouse.move(243, 600); print('回拉 32 像素 →', await pg.evaluate(inp), '（应为 -1.00,0.00：已经掉头）')
        await pg.mouse.move(243, 560); print('再上推 40 像素 →', await pg.evaluate(inp))
        await pg.mouse.up(); print('松手 →', await pg.evaluate(inp))
        # 化身键位置（右下角）没攒满时按下去应该照样能走位
        await pg.mouse.move(335, 780); await pg.mouse.down(); await pg.mouse.move(300, 780)
        print('按在化身键上往左推 →', await pg.evaluate(inp), ' 化身攒满=', await pg.evaluate("G.ult.c>=G.ult.need"))
        await pg.mouse.up()
        # 攒满时：按下放化身，同一下接着走位
        await pg.evaluate("G.ult.c=G.ult.need; hudUpdate(); 1"); await pg.wait_for_timeout(100)
        await pg.mouse.move(335, 780); await pg.mouse.down(); await pg.mouse.move(300, 750)
        print('攒满后按化身键并推 →', await pg.evaluate(inp), ' 化身中=', await pg.evaluate("G.ult.on>0"))
        await pg.mouse.up()
        print('报错:', errs[:3])
        await b.close()
asyncio.run(main())

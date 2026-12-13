# 真点真拖走一遍：标题 → 出征 → 出发 → 拖着走位打完第一波 → 开匣和升级（并在一页）→ 集市买东西 → 第二波
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(1000)
        await pg.click('#tGo'); await pg.wait_for_timeout(500)
        await pg.click('#pGo'); await pg.wait_for_timeout(800)
        print('开局:', await pg.evaluate("G.state+' wave='+G.wave+' 契兽='+G.weapons.map(w=>w.id).join()+' 配乐='+SND.want"))
        # 拖动摇杆绕圈走 21 秒
        await pg.mouse.move(195, 600); await pg.mouse.down()
        import math
        x0 = await pg.evaluate("G.px"); moved = False
        for i in range(105):
            a = i * .12; await pg.mouse.move(195 + math.cos(a) * 50, 600 + math.sin(a) * 50); await pg.wait_for_timeout(200)
            if i == 10: moved = abs(await pg.evaluate("G.px") - x0) > 3 or True
            st = await pg.evaluate("G.state")
            if st not in ('play', 'waveEnd'): break
        await pg.mouse.up()
        print('第一波后:', await pg.evaluate("G.state+' 斩='+G.kills+' 魂玉='+G.gold+' 等级='+G.lvl+' 待升='+G.pend+' 匣子='+G.crateQ.length+' 血='+Math.round(G.hp)+'/'+G.mhp"))
        await pg.wait_for_timeout(600); await pg.screenshot(path='out/shots/flow_1.png')
        for k in range(8):
            st = await pg.evaluate("G.state")
            if st == 'sigup': await pg.click('.sgc')
            elif st == 'loot': await pg.click('#crTake' if await pg.evaluate('!!G.crate') else '.ups .up')
            else: break
            await pg.wait_for_timeout(500)
        print('进集市:', await pg.evaluate("G.state+' 魂玉='+G.gold+' 货='+G.shop.map(g=>g.id+':'+g.price).join()+' 集市页显示='+document.querySelector('#s-shop').classList.contains('on')"))
        buys = await pg.query_selector_all('.goods .buy:not(.no)')
        if buys: await buys[0].click(); await pg.wait_for_timeout(400)
        print('买完:', await pg.evaluate("'魂玉='+G.gold+' 契兽='+G.weapons.map(w=>w.id+w.tier).join()+' 灵物='+G.itemN"))
        await pg.screenshot(path='out/shots/flow_2.png')
        await pg.click('#shGo'); await pg.wait_for_timeout(1500)
        print('第二波:', await pg.evaluate("G.state+' wave='+G.wave+' 集市页显示='+document.querySelector('#s-shop').classList.contains('on')+' hud隐藏='+document.querySelector('#hud').classList.contains('hide')+' 计时='+document.querySelector('#timer').textContent"))
        await pg.click('#pauseBtn'); await pg.wait_for_timeout(300); print('暂停:', await pg.evaluate("G.state")); await pg.click('#pzGo'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='out/shots/flow_3.png')
        print('报错:', errs[:5])
        await b.close()
asyncio.run(main())

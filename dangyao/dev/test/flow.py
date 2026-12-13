import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(900)
        await pg.click('#tGo'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/home/claude/dangyao/out/f_prep.png')
        await pg.click('#pGo'); await pg.wait_for_timeout(600)
        # 模拟按住拖动
        await pg.mouse.move(200, 600); await pg.mouse.down(); await pg.mouse.move(260, 560, steps=5); await pg.wait_for_timeout(1500)
        x0 = await pg.evaluate('G.px'); await pg.mouse.move(140, 640, steps=5); await pg.wait_for_timeout(1500); x1 = await pg.evaluate('G.px'); await pg.mouse.up()
        print('走位', round(x0, 1), '→', round(x1, 1), '音乐', await pg.evaluate('SND.curKey+"/"+Object.keys(SND.bufs).join(",")+" ctx="+(SND.ctx&&SND.ctx.state)'))
        # 等到升级界面出来，点第一张卡
        for i in range(40):
            st = await pg.evaluate('G.state')
            if st == 'levelup': break
            await pg.evaluate('G.input.x=Math.cos(G.t);G.input.y=Math.sin(G.t)'); await pg.wait_for_timeout(300)
        print('state', st, await pg.evaluate('G.t.toFixed(1)+" lv"+G.lvl'))
        await pg.wait_for_timeout(400); await pg.screenshot(path='/home/claude/dangyao/out/f_level.png')
        await pg.click('#s-level .card:first-child'); await pg.wait_for_timeout(300)
        print('选卡后', await pg.evaluate('G.state+" 契兽:"+G.weapons.map(w=>w.id).join()'))
        # 帧时间：后期满屏
        r = await pg.evaluate('''(()=>{__dbg.ff(560);const t0=performance.now();let n=0;for(let i=0;i<120;i++){update(1/60);if(G.state!=="play"){if(G.state==="levelup")choose(0);else if(G.state==="chest")closeChest();continue}n++}const tu=(performance.now()-t0)/Math.max(1,n);const t1=performance.now();for(let i=0;i<60;i++)render(performance.now());const tr=(performance.now()-t1)/60;return "t="+G.t.toFixed(0)+" 妖物"+G.enemies.length+" 魂玉"+G.gems.length+" 逻辑"+tu.toFixed(2)+"ms 绘制"+tr.toFixed(2)+"ms"})()''')
        print(r)
        await pg.wait_for_timeout(500); await pg.screenshot(path='/home/claude/dangyao/out/f_late.png')
        await pg.click('#pauseBtn'); await pg.wait_for_timeout(400); await pg.screenshot(path='/home/claude/dangyao/out/f_pause.png')
        for e in errs[:12]: print('ERR>', e[:500])
        await b.close()
asyncio.run(main())

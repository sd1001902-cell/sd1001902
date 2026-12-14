# 竞技场用真的触摸走一遍：主城热点 → 对阵页 → 开打 → 摇杆、技能、自动 → 认输弹窗 → 打赢结算 → 再来一场 → 打输 → 回主城 → 刷新后战绩还在；再看竖屏和平板
# 用法：python3 test/arena_flow.py http://localhost:8784/index.html
import asyncio, json, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8784/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        ev = lambda js: pg.evaluate(js)
        await pg.goto(URL); await pg.wait_for_timeout(500); await ev('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(500)
        # 1 级的新角色：热点是锁着的
        await ev('__dbg.mk("mage","elf","star",0)'); await pg.wait_for_timeout(500); await pg.tap('#sp-arena'); await pg.wait_for_timeout(250)
        print('1 级点竞技场：还在', await ev('__dbg.S.SCREEN'), '｜', await pg.inner_text('#sp-arena small')); await pg.screenshot(path='out/af_city_star.png')
        await ev('__dbg.mk("rogue","human","seal",1)'); await pg.wait_for_timeout(500); g0 = await ev('__dbg.CH.gold')
        await pg.tap('#sp-arena'); await pg.wait_for_timeout(500); print('10 级点竞技场 →', await ev('__dbg.S.SCREEN'))
        await pg.tap('.avp.foe .avsk button:nth-child(2)'); await pg.wait_for_timeout(200); print('点对手的技能：', (await pg.inner_text('#avdet'))[:40])
        await pg.tap('#avhelp'); await pg.wait_for_timeout(200); print('点问号：', (await pg.inner_text('#avdet'))[:24], '…')
        await pg.tap('#avnew'); await pg.wait_for_timeout(300); await pg.screenshot(path='out/af_vs.png')
        await pg.tap('#avgo'); await pg.wait_for_timeout(700); print('点开打 →', await ev('JSON.stringify([__dbg.S.SCREEN, __dbg.S.kind, +__dbg.G.arena.cd.toFixed(1)])'), '（倒计时）')
        await pg.screenshot(path='out/af_count.png')
        x0 = await ev('__dbg.G.player.x'); await pg.wait_for_timeout(600); print('倒计时里人动没动：', round(await ev('__dbg.G.player.x') - x0))
        await pg.wait_for_timeout(2300); print('倒计时结束：', await ev('__dbg.G.arena.cd'), '对手', await ev('__dbg.G.arena.b.cls + " " + ARENA_AI[__dbg.G.arena.lvl].n'))
        await ev('__dbg.G.arena.b.aa.think = 99; __dbg.G.arena.b.aa.d = Object.assign({}, __dbg.G.arena.b.aa.d, {intrP: 0})')      # 先让对手发呆，好量自己的操作
        cdp = await ctx.new_cdp_session(pg)
        async def touch(kind, pts): await cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': i} for (x, y, i) in pts]})
        y0 = await ev('__dbg.G.player.y'); await touch('touchStart', [(98, 300, 1)]); await touch('touchMove', [(98, 338, 1)]); await pg.wait_for_timeout(600); y1 = await ev('__dbg.G.player.y'); await touch('touchEnd', [])
        print('摇杆往下推 0.6 秒，走了', round(y1 - y0), '（全速约', round(164 * .6), '）')
        hp0 = await ev('__dbg.G.arena.b.hp'); await touch('touchStart', [(786, 330, 2)]); await pg.wait_for_timeout(2600); await touch('touchEnd', [])
        print('按住主技能 2.6 秒（近战会自己追上去）：对手掉血', hp0 - await ev('__dbg.G.arena.b.hp'), '｜离对手', round(await ev('dist(__dbg.G.arena.a, __dbg.G.arena.b)')))
        await pg.screenshot(path='out/af_fight.png')
        # 对手站在屏幕左半边：点它是选中它，不是推摇杆（摇杆是「按住左边哪儿就在哪儿」）
        await ev('(()=>{const A=__dbg.G.arena;A.b.x=A.b.px=-230;A.b.y=A.b.py=-40;A.a.x=A.a.px=150;A.a.y=A.a.py=40;HUD.lastPick=0})()'); await pg.wait_for_timeout(700)
        xy = await ev('(()=>{const b=__dbg.G.arena.b,s=W2S(b.x,b.y),k=innerWidth/LW;return [s[0]*k,(s[1]-12)*k]})()'); px = await ev('Math.round(__dbg.G.player.x)'); await pg.touchscreen.tap(xy[0], xy[1]); await pg.wait_for_timeout(150)
        print('点左半边的对手（屏幕 x=%d）：选中了吗' % xy[0], await ev('HUD.lastPick === __dbg.G.arena.b.id'), '｜摇杆动了吗', await ev('JOY.on'), '｜人挪了', await ev('Math.round(__dbg.G.player.x)') - px)
        await pg.touchscreen.tap(615, 349); await pg.wait_for_timeout(200); print('点药水键：', await ev('FX.toast ? FX.toast.s : ""'))
        await pg.touchscreen.tap(822, 22); await pg.wait_for_timeout(300); print('点右上角 →', await ev('JSON.stringify([__dbg.S.SCREEN, __dbg.S.PAUSED])'), await pg.inner_text('#ptitle')); await pg.tap('#pbtns .big'); await pg.wait_for_timeout(200)
        print('接着打 →', await ev('JSON.stringify([__dbg.S.SCREEN, __dbg.S.PAUSED])'))
        await ev('__dbg.G.arena.b.aa.think = 0'); await pg.touchscreen.tap(560, 349); await pg.wait_for_timeout(200); print('点自动：', await ev('__dbg.G.auto'))
        hp0 = await ev('__dbg.G.arena.b.hp'); await pg.wait_for_timeout(4000); print('自动打 4 秒：对手掉血', hp0 - await ev('__dbg.G.arena.b.hp'), '自己剩', await ev('Math.round(__dbg.G.player.hp / __dbg.G.player.hpMax * 100)'), '%')
        await ev('__dbg.G.arena.b.hp = 40; __dbg.G.arena.b.shield = 0'); await pg.wait_for_timeout(4200)
        print('把对手打倒 →', await ev('__dbg.S.SCREEN'), await pg.inner_text('#ptitle'), '｜战绩', await ev('__dbg.arenaRec()'), '金币 +', await ev('__dbg.CH.gold') - g0)
        await pg.screenshot(path='out/af_win.png')
        await pg.tap('#pbtns .big'); await pg.wait_for_timeout(3600); print('再来一场 →', await ev('JSON.stringify([__dbg.S.SCREEN, __dbg.S.kind, __dbg.G.arena.cd])'))
        await ev('__dbg.G.auto = false; __dbg.G.player.hp = 30; __dbg.G.player.shield = 0'); await pg.wait_for_timeout(5500)
        print('让自己被打倒 →', await ev('__dbg.S.SCREEN'), await pg.inner_text('#ptitle'), '｜战绩', await ev('__dbg.arenaRec()')); await pg.screenshot(path='out/af_lose.png')
        await pg.tap('#pbtns .btn'); await pg.wait_for_timeout(500); print('回主城 →', await ev('__dbg.S.SCREEN'), '｜热点上写', await pg.inner_text('#sp-arena small'))
        await ev('saveGame()'); await pg.reload(); await pg.wait_for_timeout(600); await pg.tap('#tgo'); await pg.wait_for_timeout(500); print('刷新后：', await ev('__dbg.arenaRec()'), '金币', await ev('__dbg.CH.gold'))
        # 时间到：按血量判
        await ev('__dbg.arena({cls:"priest",tree:1,tier:0})'); await pg.wait_for_timeout(3400); await ev('__dbg.G.arena.t = ARENA.time - .5'); await pg.wait_for_timeout(3600); print('拖到时间到 →', await pg.inner_text('#ptitle'), '｜', (await pg.inner_text('#pbody'))[-22:].replace('\n', ' '))
        await pg.tap('#pbtns .btn'); await pg.wait_for_timeout(400)
        # 竖屏、平板
        await pg.set_viewport_size({'width': 390, 'height': 844}); await pg.wait_for_timeout(500); await ev('__dbg.arenaOpen()'); await pg.wait_for_timeout(400); await pg.screenshot(path='out/af_portrait_vs.png')
        await ev('__dbg.arena({cls:"mage",tree:1,tier:2})'); await pg.wait_for_timeout(5000); await pg.screenshot(path='out/af_portrait_fight.png'); print('竖屏：', await ev('JSON.stringify(__dbg.S)'))
        await pg.set_viewport_size({'width': 1024, 'height': 768}); await pg.wait_for_timeout(700); await pg.screenshot(path='out/af_ipad_fight.png')
        for e in errs[:10]: print('ERR>', e[:400])
        if not errs: print('全程没有报错')
        await b.close()
asyncio.run(main())

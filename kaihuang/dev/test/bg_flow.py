# 战场用真的触摸走一遍：主城热点（不够级锁着）→ 进场前的地图页 → 开始 → 倒计时 → 摇杆、点左半边的敌人、药水键、小地图放大、点队友、离开弹窗、自动
#   → 混战截图 → 量帧时间（跟野外、竞技场比）→ 打赢结算（荣誉、战绩）→ 再来一局 → 中途离开 → 回主城 → 刷新后战绩还在；再看竖屏和平板
# 用法：python3 test/bg_flow.py http://localhost:8784/index.html
import asyncio, json, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8784/index.html'
FRAMES = '''(async () => { __dbg.low(0); PERF.bad = -1e6; await new Promise(r => setTimeout(r, 400)); const ts = []; let last = performance.now(); const t0 = last; await new Promise(r => { const f = now => { ts.push(now - last); last = now; if (now - t0 < 3000) requestAnimationFrame(f); else r() }; requestAnimationFrame(f) }); ts.shift(); ts.sort((a, b) => a - b); const avg = ts.reduce((a, b) => a + b, 0) / ts.length; return [Math.round(avg * 10) / 10, Math.round(ts[Math.floor(ts.length * .95)] * 10) / 10, ts.length] })()'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        ev = lambda js: pg.evaluate(js)
        await pg.goto(URL); await pg.wait_for_timeout(500); await ev('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(500)
        # 1 级：热点锁着
        await ev('__dbg.mk("mage","zhong","star",0)'); await pg.wait_for_timeout(500); await pg.tap('#sp-bg'); await pg.wait_for_timeout(250)
        print('1 级点战场：还在', await ev('__dbg.S.SCREEN'), '｜', await pg.inner_text('#sp-bg small')); await pg.screenshot(path='out/bg_city_star.png')
        # 10 级：进场前的页面
        await ev('__dbg.mk("warrior","human","seal",1)'); await pg.wait_for_timeout(500); pot0 = await ev('__dbg.CH.pot'); gold0 = await ev('__dbg.CH.gold')
        await pg.screenshot(path='out/bg_city_seal.png')
        await pg.tap('#sp-bg'); await pg.wait_for_timeout(600); print('10 级点战场 →', await ev('__dbg.S.SCREEN'))
        await pg.tap('#bghelp'); await pg.wait_for_timeout(200); print('点问号：', (await pg.inner_text('#bgdet'))[:30], '…'); await pg.tap('#bghelp'); await pg.wait_for_timeout(200)
        await pg.screenshot(path='out/bg_entry.png')
        await pg.tap('#bggo'); await pg.wait_for_timeout(700)
        print('点开始 →', await ev('JSON.stringify([__dbg.S.SCREEN, __dbg.S.kind, +__dbg.G.bg.cd.toFixed(1), __dbg.G.bg.sides.map(L => L.length)])'), '（倒计时）')
        print('两边阵容：', await ev('__dbg.G.bg.sides.map(L => L.map(u => clsN(u.cls, u.fac) + (u.role === "heal" ? "(治)" : u.role === "tank" ? "(坦)" : "")).join(" ")).join("　对　")'))
        print('种族和阵营：', await ev('JSON.stringify(__dbg.G.bg.sides.map(L => [...new Set(L.map(u => u.fac + ":" + u.race))]))'))
        await pg.screenshot(path='out/bg_start.png')
        x0 = await ev('__dbg.G.player.x'); await pg.wait_for_timeout(700); print('倒计时里人动没动：', round(await ev('__dbg.G.player.x') - x0))
        await pg.wait_for_timeout(3000); print('倒计时结束：', await ev('__dbg.G.bg.cd'))
        cdp = await ctx.new_cdp_session(pg)
        async def touch(kind, pts): await cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': i} for (x, y, i) in pts]})
        y0 = await ev('__dbg.G.player.y'); await touch('touchStart', [(98, 300, 1)]); await touch('touchMove', [(98, 338, 1)]); await pg.wait_for_timeout(600); y1 = await ev('__dbg.G.player.y'); await touch('touchEnd', [])
        print('摇杆往下推 0.6 秒，走了', round(y1 - y0), '（全速约', round(await ev('__dbg.G.player.spd') * .6), '）')
        # 一个敌人站在屏幕左半边：点它是选中，不是推摇杆
        await ev('(()=>{const G=__dbg.G,P=G.player,e=G.bg.sides[1][2];P.x=P.px=-700;P.y=P.py=120;CAM.x=-700;CAM.y=80;e.x=e.px=-930;e.y=e.py=70;e.stun=4;HUD.lastPick=0})()'); await pg.wait_for_timeout(500)
        xy = await ev('(()=>{const e=__dbg.G.bg.sides[1][2],s=W2S(e.x,e.y),k=innerWidth/LW;return [s[0]*k,(s[1]-14)*k]})()'); px = await ev('Math.round(__dbg.G.player.x)'); await pg.touchscreen.tap(xy[0], xy[1]); await pg.wait_for_timeout(150)
        print('点左半边的敌人（屏幕 x=%d）：选中了吗' % xy[0], await ev('HUD.lastPick === __dbg.G.bg.sides[1][2].id'), '｜摇杆动了吗', await ev('JOY.on'), '｜人挪了', await ev('Math.round(__dbg.G.player.x)') - px, '｜目标', await ev('__dbg.G.player.target === __dbg.G.bg.sides[1][2].id'))
        await pg.touchscreen.tap(615, 349); await pg.wait_for_timeout(200); print('点药水键：', await ev('FX.toast ? FX.toast.s : ""'))
        mm = await ev('(()=>{const m=BGUI.map,k=innerWidth/LW;return [(m.x+m.w/2)*k,(m.y+m.h/2)*k]})()'); await pg.touchscreen.tap(mm[0], mm[1]); await pg.wait_for_timeout(300)
        print('点小地图 → 放大了吗', await ev('HUD.mapBig')); await pg.screenshot(path='out/bg_bigmap.png'); await pg.touchscreen.tap(420, 200); await pg.wait_for_timeout(200); print('再点一下 → 收起了吗', not await ev('HUD.mapBig'))
        cl = await ev('(()=>{const c=BGUI.cells[1],k=innerWidth/LW;return [(c.x+c.w/2)*k,(c.y+c.h/2)*k,c.id]})()'); await pg.touchscreen.tap(cl[0], cl[1]); await pg.wait_for_timeout(250)
        print('点左边第二个队友的小格 → 选成加血目标了吗', await ev('__dbg.G.player.ftarget') == cl[2])
        await pg.touchscreen.tap(822, 22); await pg.wait_for_timeout(300); print('点右上角 →', await ev('JSON.stringify([__dbg.S.SCREEN, __dbg.S.PAUSED])'), await pg.inner_text('#ptitle')); await pg.tap('#pbtns .big'); await pg.wait_for_timeout(200)
        print('接着打 →', await ev('JSON.stringify([__dbg.S.SCREEN, __dbg.S.PAUSED])'))
        # 键盘 Esc 开面板再关：回来以后还是战场的面板（生命翻倍、没有全队增益）
        hp0 = await ev('__dbg.G.player.hpMax'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        print('开关一次面板：', await ev('__dbg.S.SCREEN'), '生命上限不变', await ev('__dbg.G.player.hpMax') == hp0, '第七个技能是空的', await ev('__dbg.G.player.sk[6] === ""'))
        await pg.touchscreen.tap(560, 349); await pg.wait_for_timeout(200); print('点自动：', await ev('__dbg.G.auto'))
        p0 = await ev('[__dbg.G.player.x, __dbg.G.player.y]'); await pg.wait_for_timeout(4000); p1 = await ev('[__dbg.G.player.x, __dbg.G.player.y]')
        print('自动 4 秒：走了', round(((p1[0]-p0[0])**2 + (p1[1]-p0[1])**2) ** .5), '，派去', await ev('BG.pts[__dbg.G.player.bgai.goal] ? BG.pts[__dbg.G.player.bgai.goal].n : "-"'))
        # 快进到打起来：看混战
        await ev('__dbg.ff(50)'); await pg.wait_for_timeout(300)
        for i in range(30):
            n = await ev('(()=>{const G=__dbg.G,P=G.player;return P.alive && P.hp > P.hpMax * .5 ? G.units.filter(u=>u.alive&&Math.hypot(u.x-P.x,u.y-P.y)<420).length : 0})()')
            if n >= 8: break
            await ev('__dbg.ff(3)')
        await pg.wait_for_timeout(1500); print('混战截图：镜头里', await ev('(()=>{const G=__dbg.G,P=G.player;return G.units.filter(u=>u.alive&&Math.hypot(u.x-P.x,u.y-P.y)<420).length})()'), '个人，比分', await ev('__dbg.G.bg.sc.map(Math.round).join(":")'))
        await pg.screenshot(path='out/bg_fight.png')
        fb = await ev(FRAMES); print('帧时间（战场混战，3 秒）：平均', fb[0], '毫秒，95% 在', fb[1], '毫秒以内，', fb[2], '帧')
        await pg.wait_for_timeout(1500); await pg.screenshot(path='out/bg_fight2.png')
        # 打赢：结算
        await ev('__dbg.bgWin(0)')
        for i in range(60):      # 机器忙的时候游戏会比真实时间慢：等到结算弹出来为止（最多 30 秒）
            await pg.wait_for_timeout(500)
            if await ev('__dbg.S.SCREEN === "pop" && ["赢了","输了","平局"].indexOf(document.querySelector("#ptitle").textContent) >= 0'): break
        print('一边满分 →', await ev('__dbg.S.SCREEN'), await pg.inner_text('#ptitle'), '｜战绩', await ev('__dbg.bgRec()'), '｜药水没被清掉', await ev('__dbg.CH.pot') == pot0, '｜金币没变', await ev('__dbg.CH.gold') == gold0)
        print('结算上写：', (await pg.inner_text('#pbody')).replace('\n', ' ')[:120])
        await pg.screenshot(path='out/bg_result.png')
        await pg.tap('#pbtns .big'); await pg.wait_for_timeout(1000); print('再来一局 →', await ev('JSON.stringify([__dbg.S.SCREEN, __dbg.S.kind, +__dbg.G.bg.cd.toFixed(1)])'))
        await pg.wait_for_timeout(3500); await pg.touchscreen.tap(822, 22); await pg.wait_for_timeout(300); await pg.tap('#pbtns .btn'); await pg.wait_for_timeout(600)
        print('中途离开 →', await ev('__dbg.S.SCREEN'), '｜战绩', await ev('__dbg.bgRec()'), '｜热点上写', await pg.inner_text('#sp-bg small'))
        await ev('saveGame()'); await pg.reload(); await pg.wait_for_timeout(600); await pg.tap('#tgo'); await pg.wait_for_timeout(500); print('刷新后：', await ev('__dbg.bgRec()'))
        # 对比：野外、竞技场的帧时间（同一台机器、同一个尺寸）
        await ev('__dbg.field()'); await pg.wait_for_timeout(1500); ff = await ev(FRAMES); print('帧时间（野外营地边上）：平均', ff[0], '毫秒，95%', ff[1])
        await ev('__dbg.arena({cls:"mage",tree:0,tier:1})'); await pg.wait_for_timeout(4500); fa = await ev(FRAMES); print('帧时间（竞技场）：平均', fa[0], '毫秒，95%', fa[1])
        await ev('__dbg.dg(); __dbg.auto(1)'); await pg.wait_for_timeout(5000); fd = await ev(FRAMES); print('帧时间（五人副本开打）：平均', fd[0], '毫秒，95%', fd[1])
        await ev('__dbg.city()'); await pg.wait_for_timeout(400)
        # 竖屏、平板
        await pg.set_viewport_size({'width': 390, 'height': 844}); await pg.wait_for_timeout(500); await ev('__dbg.bgOpen()'); await pg.wait_for_timeout(500); await pg.screenshot(path='out/bg_portrait_entry.png')
        await ev('__dbg.bg(); __dbg.auto(1)'); await pg.wait_for_timeout(600); await ev('__dbg.ff(4); __dbg.ff(45)'); await pg.wait_for_timeout(1500); await pg.screenshot(path='out/bg_portrait_fight.png'); print('竖屏：', await ev('JSON.stringify(__dbg.S)'))
        await pg.set_viewport_size({'width': 1024, 'height': 768}); await pg.wait_for_timeout(800); await pg.screenshot(path='out/bg_ipad_fight.png')
        await ev('HUD.mapBig = true'); await pg.wait_for_timeout(300); await pg.screenshot(path='out/bg_ipad_big.png')
        for e in errs[:10]: print('ERR>', e[:400])
        if not errs: print('全程没有报错')
        await b.close()
asyncio.run(main())

# 真点真拖走一遍（手机横屏 844x390，带触摸）：选职业 → 教学 → 走位 → 边走边按技能（两根手指）→ 暂停 → 结算；再用竖屏检查自动转向
import asyncio, sys
from playwright.async_api import async_playwright
URL = 'http://localhost:8770/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(900)
        cdp = await ctx.new_cdp_session(pg)
        async def touch(kind, pts): await cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': i, 'radiusX': 8, 'radiusY': 8, 'force': 1} for (i, x, y) in pts]})
        ev = lambda js: pg.evaluate(js)
        # 选牧师看一眼，再选法师
        await pg.tap('.card[data-k="priest"]'); await pg.wait_for_timeout(150); print('选中', await ev('PICK'))
        await pg.tap('.card[data-k="mage"] .skc[data-id="m_blink"]'); await pg.wait_for_timeout(150); print('说明栏：', (await ev("document.querySelector('#skdesc').textContent"))[:40])
        await pg.screenshot(path='out/fl_title.png')
        await pg.tap('#go'); await pg.wait_for_timeout(400); print('进副本后页面', await ev('SCREEN'), '暂停中', await ev('PAUSED')); await pg.screenshot(path='out/fl_tut.png')
        await pg.tap('#tutok'); await pg.wait_for_timeout(300); print('点知道了后', await ev('SCREEN'), await ev('PAUSED'))
        k = await ev('CSSH/LH'); B = await ev('HUD.btn.map(b=>[b.x,b.y])'); pos = lambda: ev('[G.player.x.toFixed(0),G.player.y.toFixed(0)].join(",")')
        # 左手摇杆：按下、往上推
        p0 = await pos(); await touch('touchStart', [(0, 150, 300)]); await touch('touchMove', [(0, 150, 292)]); await pg.wait_for_timeout(60)
        print('上推 8 像素 →', await ev('G.input.mx.toFixed(2)+","+G.input.my.toFixed(2)'), '（应为 0.00,-1.00）')
        await touch('touchMove', [(0, 150, 240)]); await pg.wait_for_timeout(700); p1 = await pos(); print('走了 0.7 秒：', p0, '→', p1)
        # 右手同时按瞬步（第 5 个键），再按冰刺（第 3 个键）：走位中也能放
        cd0 = await ev("G.player.cds.m_blink||0"); await touch('touchMove', [(0, 150, 240), (1, B[4][0] * k, B[4][1] * k)]) ; await touch('touchStart', [(0, 150, 240), (1, B[4][0] * k, B[4][1] * k)]); await pg.wait_for_timeout(120)
        print('边走边按瞬步：冷却', cd0, '→', round(await ev("G.player.cds.m_blink||0"), 1), ' 摇杆还在：', await ev('JOY.on'), await ev('G.input.my.toFixed(2)'))
        await touch('touchEnd', [(0, 150, 240)]); await pg.wait_for_timeout(100); print('松开按键后摇杆还在：', await ev('JOY.on'))
        await pg.screenshot(path='out/fl_move.png')
        await touch('touchEnd', []); await pg.wait_for_timeout(100); print('全松手 →', await ev('G.input.mx+","+G.input.my'), 'JOY', await ev('JOY.on'))
        # 等坦克开怪，站定按住炎弹
        await ev('__dbg.ff(4)'); await pg.wait_for_timeout(200)
        await touch('touchStart', [(0, B[0][0] * k, B[0][1] * k)]); await pg.wait_for_timeout(2200)
        print('按住炎弹 2.2 秒：正在读条', await ev('!!G.player.cast'), ' 打出的伤害', await ev('G.player.dmg'), ' 开打了', await ev('G.pull'))
        await pg.screenshot(path='out/fl_cast.png'); await touch('touchEnd', []); 
        # 读条中走位会断
        await touch('touchStart', [(0, B[0][0] * k, B[0][1] * k)]); await pg.wait_for_timeout(500); c1 = await ev('!!G.player.cast'); await touch('touchEnd', [])
        await touch('touchStart', [(0, 150, 300)]); await touch('touchMove', [(0, 190, 300)]); await pg.wait_for_timeout(150); print('读条中', c1, '→ 一走位', await ev('!!G.player.cast'), '（应为 false）'); await touch('touchEnd', [])
        # 点队伍血条指定目标、点怪选目标、换目标键
        F = await ev('HUD.frames.map(f=>[f.x+f.w/2,f.y+f.h/2])'); await pg.touchscreen.tap(F[0][0] * k, F[0][1] * k); await pg.wait_for_timeout(120); print('点第一个血条 → 指定', await ev('G.byId[G.player.ftarget] && G.byId[G.player.ftarget].cls'))
        # 暂停
        pz = await ev('[HUD.pause.x,HUD.pause.y]'); await pg.touchscreen.tap(pz[0] * k, pz[1] * k); await pg.wait_for_timeout(300); print('点暂停 →', await ev('SCREEN'), await ev('PAUSED')); await pg.screenshot(path='out/fl_pause.png')
        t0 = await ev('G.t'); await pg.wait_for_timeout(400); print('暂停时时间不走：', t0 == await ev('G.t'))
        await pg.tap('#pgo'); await pg.wait_for_timeout(200)
        # 让电脑打完看结算
        await ev('__dbg.auto(1); __dbg.ff(400)'); await pg.wait_for_timeout(700); print('打完 →', await ev('SCREEN'), await ev('G.result')); await pg.screenshot(path='out/fl_result.png')
        await pg.tap('#ragain'); await pg.wait_for_timeout(300); print('再打一次 →', await ev('SCREEN'), await ev('G.t.toFixed(1)'))
        print('报错:', errs[:5]); await ctx.close()
        # 竖屏：整块转 90 度
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e))); await pg.goto(URL); await pg.wait_for_timeout(900)
        print('竖屏：', await pg.evaluate('JSON.stringify(__dbg.S)')); await pg.screenshot(path='out/fl_rot_title.png')
        await pg.tap('#go'); await pg.wait_for_timeout(300); await pg.tap('#tutok'); await pg.wait_for_timeout(300)
        cdp = await ctx.new_cdp_session(pg)
        async def touch2(kind, pts): await cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y, 'id': i} for (i, x, y) in pts]})
        # 竖着拿时，游戏里的「左下」在屏幕的左上角一带（转过来以后才是左下）；游戏里往右 = 屏幕上往下
        await touch2('touchStart', [(0, 90, 150)]); await touch2('touchMove', [(0, 90, 200)]); await pg.wait_for_timeout(100)
        print('竖屏摇杆往屏幕下方推 → 游戏里', await pg.evaluate('G.input.mx.toFixed(2)+","+G.input.my.toFixed(2)'), '（应为 1.00,0.00）'); await touch2('touchEnd', [])
        await pg.evaluate('__dbg.auto(1); __dbg.ff(20)'); await pg.wait_for_timeout(400); await pg.screenshot(path='out/fl_rot_fight.png'); print('报错:', errs[:5])
        await b.close()
asyncio.run(main())

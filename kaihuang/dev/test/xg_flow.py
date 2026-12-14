# 第三个小副本「黑水玄宫」的真点检查：主城点副本 → 三张牌 → 等级不够点了只晃一下 → 够了点进去 → 自动打通 → 三个首领的掉落弹窗各看一眼。
# 用法：python3 test/xg_flow.py 网址 ；截图放在 out/xg_*.png
import asyncio, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8770/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        ev = lambda js: pg.evaluate(js)
        await pg.goto(URL); await pg.wait_for_timeout(500); await ev('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(500)
        await ev("__dbg.mk('rogue','human','seal',1)"); await pg.wait_for_timeout(500)
        await pg.tap('#sp-dg'); await pg.wait_for_timeout(500)
        print('副本的牌：', await ev("JSON.stringify([...document.querySelectorAll('#pbody .dgc')].map(b=>[b.dataset.id,b.className.indexOf('lock')>=0?'灰':'能进',b.querySelector('.dgt').textContent]))"))
        await pg.tap('.dgc[data-id="xuangong"]'); await pg.wait_for_timeout(400)
        print('10 级点黑水玄宫 → 还在', await ev('__dbg.S.SCREEN'), '（应该没进去，牌晃一下）')
        await ev('__dbg.CH.lv = 26; buildCity(); uiShow("city")'); await pg.wait_for_timeout(300)
        await pg.tap('#sp-dg'); await pg.wait_for_timeout(500); await pg.screenshot(path='out/xg_pick.png')
        await pg.tap('.dgc[data-id="xuangong"]'); await pg.wait_for_timeout(900)
        print('26 级点进去 →', await ev("JSON.stringify([__dbg.S.SCREEN, __dbg.G.dgId, __dbg.G.stage.n, __dbg.G.party.length])"))
        await pg.screenshot(path='out/xg_enter.png')
        await ev('__dbg.auto(1)')
        for i in range(5):
            r = await ev('__dbg.ff(400)'); print('快进：', r)
            if 'done' in r: break
        print('打通了吗：', await ev("JSON.stringify([__dbg.G.state, __dbg.G.result, Math.round(__dbg.G.t), __dbg.G.st.deaths])"))
        for boss in ['gudiao', 'jiuweihu', 'yayu']:
            await ev("showRoll('%s', () => uiShow(''))" % boss); await pg.wait_for_timeout(700)
            print(boss, '的掉落：', await ev("JSON.stringify([...document.querySelectorAll('#pbody .lc b')].map(b=>b.textContent))"))
            await pg.screenshot(path='out/xg_loot_%s.png' % boss)
            await pg.tap('#pbtns .big'); await pg.wait_for_timeout(300)
        print('身上的黑水玄宫蓝装：', await ev("JSON.stringify(Object.values(__dbg.CH.eq).filter(id=>/^x[123]_/.test(id)))"))
        print('全程没有报错' if not errs else '报错：\n' + '\n'.join(errs[:10]))
        await b.close()
asyncio.run(main())

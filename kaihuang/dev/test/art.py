# 美术检查：打开游戏页面，执行一个 JS 文件（里面可以直接用游戏里的画法往一张盖在最上面的画布上画），截图。
# 用法：python3 test/art.py <js 文件> <输出 png> [宽 844] [高 390] [网址]
# JS 里可以用 ART_CV(w, h) 拿到一张铺满屏幕的画布的 2d 环境（已按 2 倍缩放），用 ART_LIGHTS(c) 把 LIGHTS 里攒的光叠上去。
import sys, asyncio
from playwright.async_api import async_playwright
PRE = '''
window.ART_CV = (w, h, bg) => { let cv = document.getElementById('_art'); if (!cv) { cv = document.createElement('canvas'); cv.id = '_art'; document.body.appendChild(cv) } cv.width = w * 2; cv.height = h * 2; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:' + w + 'px;height:' + h + 'px'; const c = cv.getContext('2d'); c.scale(2, 2); c.fillStyle = bg || '#2a2622'; c.fillRect(0, 0, w, h); return c };
window.ART_LIGHTS = c => { c.save(); c.globalCompositeOperation = 'lighter'; for (const l of LIGHTS) { c.globalAlpha = Math.min(1, Math.max(0, l.a)); c.drawImage(GLOW[l.c] || GLOW.white, l.x - l.r, l.y - l.r, l.r * 2, l.r * 2) } c.restore(); LIGHTS.length = 0 };
'''
async def main():
    js = open(sys.argv[1], encoding='utf8').read(); out = sys.argv[2]
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 844; h = int(sys.argv[4]) if len(sys.argv) > 4 else 390
    url = sys.argv[5] if len(sys.argv) > 5 else 'http://localhost:8770/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'favicon' not in m.text and '404' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(url); await pg.wait_for_timeout(700)
        try:
            r = await pg.evaluate('(() => {' + PRE + js + '})()')
            if r is not None: print('JS>', str(r)[:2000])
        except Exception as e: print('EVALERR>', str(e)[:900])
        await pg.wait_for_timeout(300); await pg.screenshot(path=out)
        for e in errs[:12]: print('ERR>', e[:500])
        await b.close()
asyncio.run(main())

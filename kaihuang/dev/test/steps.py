# 按步骤执行 JS 并截图：python3 test/steps.py 宽 高 前缀 "js1" "js2" ...（每步执行后等 350ms 截一张 out/前缀N.png）
import sys, asyncio
from playwright.async_api import async_playwright
async def main():
    w, h, pre = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://localhost:8770/index.html'); await pg.wait_for_timeout(900)
        for i, js in enumerate(sys.argv[4:]):
            r = await pg.evaluate(js)
            if r is not None: print(i, 'JS>', str(r)[:600])
            await pg.wait_for_timeout(350)
            await pg.screenshot(path='out/%s%d.png' % (pre, i))
        for e in errs[:12]: print('ERR>', e[:500])
        await b.close()
asyncio.run(main())

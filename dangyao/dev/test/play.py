# 用法: python3 play.py <前缀> "<js 步骤1>" "<js 步骤2>" ...   每步执行后截一张图 out/<前缀>_N.png
import sys, asyncio
from playwright.async_api import async_playwright
async def main():
    pre = sys.argv[1]; steps = sys.argv[2:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('file:///home/claude/dangyao/out/index.html'); await pg.wait_for_timeout(900)
        for i, js in enumerate(steps):
            r = await pg.evaluate(js)
            if r is not None: print(f'[{i}]', str(r)[:400])
            await pg.wait_for_timeout(450)
            await pg.screenshot(path=f'/home/claude/dangyao/out/{pre}_{i}.png')
        for e in errs[:12]: print('ERR>', e[:500])
        await b.close()
asyncio.run(main())

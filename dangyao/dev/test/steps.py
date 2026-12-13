# 一次开浏览器，按步骤执行 JS 并截图： python3 steps.py <html> <步骤文件.json> [宽] [高]
# 步骤文件： [{"js": "...", "wait": 300, "out": "x.png"}, ...]
import sys, asyncio, json
from playwright.async_api import async_playwright
async def main():
    url, steps = sys.argv[1], json.load(open(sys.argv[2]))
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 390
    h = int(sys.argv[4]) if len(sys.argv) > 4 else 844
    if not url.startswith('http') and not url.startswith('file:'): url = 'file://' + url
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type in ('error',) else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(url); await pg.wait_for_timeout(900)
        for i, s in enumerate(steps):
            if s.get('js'):
                try:
                    r = await pg.evaluate(s['js'])
                    if r is not None: print(f'[{i}] JS>', str(r)[:1500])
                except Exception as e: print(f'[{i}] EVALERR', str(e)[:600])
            await pg.wait_for_timeout(s.get('wait', 300))
            if s.get('out'): await pg.screenshot(path=s['out'])
        for e in errs[:20]: print('ERR>', e[:500])
        await b.close()
asyncio.run(main())

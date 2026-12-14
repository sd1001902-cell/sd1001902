# 用法: python3 shot.py <html路径或URL> <输出png> [宽] [高] [等待ms] [执行的JS] [倍率]
import sys, asyncio
from playwright.async_api import async_playwright
async def main():
    url, out = sys.argv[1], sys.argv[2]
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 844
    h = int(sys.argv[4]) if len(sys.argv) > 4 else 390
    wait = int(sys.argv[5]) if len(sys.argv) > 5 else 500
    js = sys.argv[6] if len(sys.argv) > 6 and sys.argv[6] else None
    dsf = float(sys.argv[7]) if len(sys.argv) > 7 else 2
    if not url.startswith('http') and not url.startswith('file:'): url = 'file://' + url
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=dsf)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type in ('error',) else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(url); await pg.wait_for_timeout(wait)
        if js:
            r = await pg.evaluate(js)
            if r is not None: print('JS>', str(r)[:3000])
            await pg.wait_for_timeout(300)
        await pg.screenshot(path=out)
        for e in errs[:15]: print('ERR>', e[:400])
        await b.close()
asyncio.run(main())

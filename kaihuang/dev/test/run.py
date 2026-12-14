# 开一个页面，按顺序执行一串「JS；等多久；截图名」，把报错打出来。用法：python3 test/run.py 宽 高 '步骤 JSON'
import sys, json, asyncio
from playwright.async_api import async_playwright
async def main():
    w, h, steps = int(sys.argv[1]), int(sys.argv[2]), json.loads(sys.argv[3]); url = sys.argv[4] if len(sys.argv) > 4 else 'http://localhost:8770/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'favicon' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto(url); await pg.wait_for_timeout(600)
        for st in steps:
            if st.get('js'):
                try:
                    r = await pg.evaluate(st['js'])
                    if r is not None: print('JS>', str(r)[:1500])
                except Exception as e: print('EVALERR>', str(e)[:500])
            if st.get('click'):
                try: await pg.click(st['click'], timeout=4000)
                except Exception as e: print('CLICKERR>', st['click'], str(e)[:120]); break
            if st.get('tap'): await pg.touchscreen.tap(st['tap'][0], st['tap'][1])
            await pg.wait_for_timeout(st.get('wait', 300))
            if st.get('shot'): await pg.screenshot(path='out/' + st['shot'] + '.png')
        for e in errs[:12]: print('ERR>', e[:500])
        await b.close()
asyncio.run(main())

# 截图：python3 tools/shot3.py <相对 tools 的页面?参数> <输出.png> [宽 高]
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
async def main():
    page, out = sys.argv[1], sys.argv[2]; w = int(sys.argv[3]) if len(sys.argv) > 3 else 820; h = int(sys.argv[4]) if len(sys.argv) > 4 else 700
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': w, 'height': h}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto('file://' + os.path.join(HERE, page))
        try: await pg.wait_for_function('window.DONE', timeout=15000)
        except Exception as e: errs.append('timeout')
        await pg.screenshot(path=out); print('\n'.join(errs) or 'ok'); await b.close()
asyncio.run(main())

# 把 icon.html 画好的图标存成 png：python3 tools/icon_shot.py k=jiuwei aw=1 size=512 mask=0 out=xxx.png  或 sheet=out/x.png 出对比图
import asyncio, sys, os, base64
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
args = dict(a.split('=', 1) for a in sys.argv[1:])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': 1400, 'height': 900})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        qs = '&'.join(f'{k}={v}' for k, v in args.items() if k not in ('out', 'sheet'))
        await pg.goto('file://' + os.path.join(HERE, 'icon.html') + '?' + qs)
        await pg.wait_for_function('window.DONE', timeout=15000)
        if 'sheet' in args: await pg.screenshot(path=args['sheet'], full_page=True)
        if 'out' in args:
            d = await pg.evaluate("document.querySelector('canvas').toDataURL('image/png')")
            open(args['out'], 'wb').write(base64.b64decode(d.split(',')[1]))
        print('\n'.join(errs) or 'ok')
        await b.close()
asyncio.run(main())

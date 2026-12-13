# 把新妖物（平常的样子、炼狱染毒的样子）和新凶兽排成一张图，方便一眼检查画像：python3 test/sheet.py [first=从第几种妖物起]
import asyncio, sys
from playwright.async_api import async_playwright
URL = 'http://localhost:8765/index.html'
JS = """(() => {
  const ids = Object.keys(ENEMIES).slice(31), bs = Object.keys(BOSSES).slice(15), d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#efe6d3;overflow:auto;padding:6px;font:11px serif;display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start';
  const cell = (src, t, w, bg) => `<div style="width:${w}px;text-align:center;background:${bg || '#e4d9c0'};border:1px solid #b9a98a"><img src="${src}" style="width:${w}px;display:block"><span>${t}</span></div>`;
  let h = '';
  if (MODE === 'mon') for (const id of ids) { h += cell(bakeMonster(id).f[1].cv.toDataURL(), ENEMIES[id].n + ' ' + ENEMIES[id].ai, 86); h += cell(bakeMonster(id, true).f[1].cv.toDataURL(), '炼狱', 86, '#9aa890') }
  else for (const id of bs) h += cell(bIcon(id), BOSSES[id].n, 150);
  d.innerHTML = h; document.body.appendChild(d); return ids.length + ' ' + bs.length;
})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for mode, w, h in (('mon', 760, 1080), ('boss', 800, 760)):
            pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1.5)
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(900)
            print(mode, await pg.evaluate(JS.replace('MODE', "'" + mode + "'")), '报错', errs[:3])
            await pg.wait_for_timeout(500); await pg.screenshot(path=f'out/shots/sheet_{mode}.png'); await pg.close()
        await b.close()
asyncio.run(main())

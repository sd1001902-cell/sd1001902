# 浏览器里整局自动打（连集市），五座山各一局，看报错和结算页
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(900)
        await pg.evaluate("__dbg.unlockAll()")
        heroes = ['houyi', 'jingwei', 'dayu', 'huangdi', 'rushou', 'nvwa', 'change', 'xiwangmu']
        for i in range(8):
            st, df = i % 5, (1 if i >= 5 else 0)
            r = await pg.evaluate(f"(()=>{{ __dbg.start('{heroes[i]}',{st},{df},A_KEYS[{i}%6]); if ({i}<5) {{ G.hpB=2500; recalc(); G.hp=G.mhp }} return __dbg.auto(16) }})()")
            await pg.wait_for_timeout(1500)
            res = await pg.evaluate("document.querySelector('#s-result').classList.contains('on') + ' | ' + (document.querySelector('#s-result .big')||{}).textContent + ' | ' + (document.querySelector('#s-result .sub')||{}).textContent + ' | 新得 ' + document.querySelectorAll('#s-result .unl .u').length")
            print(heroes[i], '山', st, '难', df, '|', r, '|', res, '| 报错', len(errs))
            if i in (0, 4): await pg.screenshot(path=f'out/shots/soak_res_{i}.png')
        print('存档:', await pg.evaluate("JSON.stringify({runs:SV.runs,wins:SV.wins,clear:SV.clear,feats:Object.keys(SV.feats).length,best:SV.best})"))
        for e in errs[:10]: print('ERR>', e[:600])
        await b.close()
asyncio.run(main())

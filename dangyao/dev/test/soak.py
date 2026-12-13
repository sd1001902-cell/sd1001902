# 浏览器里把五座山各打一整局（每 4 秒画一帧），查绘制和逻辑报错
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'CORS' not in m.text and 'ERR_FAILED' not in m.text and '404' not in m.text else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(800)
        heroes = ['houyi', 'xingtian', 'kuafu', 'nvba', 'jingwei', 'shennong']; avs = ['bo', 'jiuwei', 'qiongqi', 'taotie', 'kunpeng', 'hundun']
        await pg.evaluate('__dbg.unlockAll()')
        for st in range(5):
            for rep in range(2):
                h = heroes[(st * 2 + rep) % 6]; a = avs[(st * 2 + rep + 1) % 6]
                await pg.evaluate(f"__dbg.start('{h}',{st},{rep},'{a}')")
                res = ''
                for i in range(260):
                    res = await pg.evaluate("(()=>{const r=__dbg.ff(4,c=>Math.random()<.6);if(G.state==='levelup'){pop('s-level',false);choose(0)}if(G.state==='chest'){pop('s-chest',false);closeChest()}render(performance.now());return G.state+' '+r})()")
                    if not res.startswith('play'): break
                await pg.wait_for_timeout(1200)
                scr = await pg.evaluate("document.querySelector('#s-result').classList.contains('on')")
                print(st, rep, h, a, res, '结算页', scr, '报错', len(errs))
                if st == 0 and rep == 0: await pg.screenshot(path='/home/claude/dangyao/out/soak_result.png')
        for e in errs[:10]: print('ERR>', e[:600])
        await b.close()
asyncio.run(main())

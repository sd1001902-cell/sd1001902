# 查战斗时画面跳：每 80ms 量一次战斗页各块的位置和高度，看谁在变。python3 tools/jump6.py [宽] [高]
import asyncio, sys, os, json
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(os.path.join(HERE, '..', '..', 'index.html'))
W = int(sys.argv[1]) if len(sys.argv) > 1 else 390; H = int(sys.argv[2]) if len(sys.argv) > 2 else 844
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        await pg.goto(URL + '?nointro=1'); await pg.wait_for_function('window.READY', timeout=15000)
        await pg.evaluate("(()=>{S.lv=70;S.main=90;for(let i=0;i<20;i++){S.seen['ch'+i]=1;S.seen['bs'+i]=1}const T=['xuangui','qiongqi','yinglong','jiuwei','qinggeng','yingzhao'];for(const k of T)S.own[k]={adv:3,yin:0,sl:[3,3,3]};S.team=autoPlace(T);S.set.spd=1;gearAll(4,10);enter('main',mainStage(88))})()"); await pg.wait_for_timeout(400)
        await pg.click('[data-a=fight]'); await pg.wait_for_timeout(600)
        print('战斗页的结构:', await pg.evaluate("[...document.querySelector('#bt').children].map(e=>(e.id?'#'+e.id:'')+'.'+e.className+' '+Math.round(e.getBoundingClientRect().height)).join(' | ')"))
        seen = {}; 
        for i in range(260):
            r = await pg.evaluate("JSON.stringify([...document.querySelector('#bt').children].map(e=>{const b=e.getBoundingClientRect();return [(e.id||e.className.split(' ')[0]),Math.round(b.top*10)/10,Math.round(b.height*10)/10]}).concat([['scrollY',window.scrollY,document.documentElement.scrollTop],['bt',Math.round(document.querySelector('#bt').getBoundingClientRect().top*10)/10,Math.round(document.querySelector('#bt').getBoundingClientRect().height*10)/10]]))")
            for name, top, h in json.loads(r): seen.setdefault(name, set()).add((top, h))
            if await pg.is_visible('#res.on'): break
            await pg.wait_for_timeout(80)
        for k, v in seen.items(): print(k, '变过' if len(v) > 1 else '没变', sorted(v)[:8])
        print('\n'.join(errs[:4]) or 'no errors'); await b.close()
asyncio.run(main())

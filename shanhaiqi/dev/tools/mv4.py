# 看某只异兽某一招怎么演：python3 tools/mv4.py <异兽> <招 0/1/2> <输出前缀> [帧间隔毫秒=170] [帧数=8] [队友,逗号] [关卡表达式]
# 手动模式开打，轮到它时点那一招，然后连拍几帧拼成一条。
import asyncio, sys, os
from playwright.async_api import async_playwright
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'out')
async def main():
    k, mi, pre = sys.argv[1], int(sys.argv[2]), sys.argv[3]; gap = int(sys.argv[4]) if len(sys.argv) > 4 else 170; nf = int(sys.argv[5]) if len(sys.argv) > 5 else 8
    pals = (sys.argv[6] if len(sys.argv) > 6 else 'lili,luwu,lushu,fenghuang').split(','); stage = sys.argv[7] if len(sys.argv) > 7 else 'mainStage(13)'
    team = [k] + [p for p in pals if p != k][:4]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto('file://' + os.path.join(HERE, '..', 'dist', 'index.html') + '?nointro=1'); await pg.wait_for_function('window.READY', timeout=15000); await pg.wait_for_timeout(300)
        await pg.evaluate(f"(()=>{{const st={stage};st.hpx=(st.hpx||1)*3;S.set.spd=1;S.set.manual=1;FIGHT3.open(autoPlace({team}).map(x=>({{...x,lv:st.lv+2,adv:3,sl:[2,2,2]}})),st,null);const B=FIGHT3.B;B.units.forEach(u=>{{if(u.side===0){{u.rage=100;u.cd=0;u.hp=Math.round(u.maxhp*.6);u.av=u.k==='{k}'?1:1e5}}else u.av=2e5}})}})()")
        for i in range(80):
            if await pg.evaluate("FIGHT3.asking"): break
            await pg.wait_for_timeout(100)
        await pg.evaluate(f"document.querySelector('[data-f=mv][data-i=\"{mi}\"]').disabled=false"); await pg.click(f'[data-f=mv][data-i="{mi}"]', force=True); frames = []
        await pg.wait_for_timeout(760 if mi == 2 else 60)
        for i in range(nf):
            await pg.wait_for_timeout(gap); pth = f'{OUT}/{pre}_{i}.png'; await pg.screenshot(path=pth, clip={'x': 0, 'y': 100, 'width': 390, 'height': 600}); frames.append(pth)
        ims = [Image.open(f).convert('RGB').resize((234, 360), Image.LANCZOS) for f in frames]; strip = Image.new('RGB', (236 * len(ims), 360), '#000')
        for i, im in enumerate(ims): strip.paste(im, (i * 236, 0))
        strip.save(f'{OUT}/{pre}.png'); [os.remove(f) for f in frames]
        print('\n'.join(errs[:6]) or 'no errors'); await b.close()
asyncio.run(main())

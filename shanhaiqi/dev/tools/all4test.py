# 正式版：十九只异兽、二十种敌人的招都放一遍，看有没有报错。python3 tools/all4test.py [index.html]
import asyncio, sys, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); URL = 'file://' + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')); OUT = os.path.join(HERE, '..', 'out'); os.makedirs(OUT, exist_ok=True)
TEAMS = [['lili', 'tiangou', 'xingxing', 'guanguan', 'lushu', 'jufu'], ['xuangui', 'zheng', 'manman', 'jingwei', 'bifang', 'gudiao'], ['luwu', 'qiongqi', 'huashe', 'zhulong', 'fenghuang', 'dijiang'], ['kui', 'xuangui', 'yinglong', 'jiuwei', 'wenyao', 'fuzhu'], ['dangkang', 'zhuyan', 'yingzhao', 'baiyuan', 'changyou', 'conglong'], ['rushou', 'zouwu', 'zhurong', 'mengji', 'jiao', 'xibian'], ['shuima', 'bo', 'yuqiang', 'goumang', 'luanniao', 'qinggeng'], ['qiezhi', 'shusi', 'quru', 'tianma', 'kaiming', 'hujiao'], ['wuluo', 'ershu', 'lei', 'haozhi', 'menghuai', 'jimeng'], ['jiliang', 'chenghuang', 'congcong', 'feishu', 'heluo', 'suanyu'], ['feiyi', 'xuangui', 'qiongqi', 'zhulong', 'fenghuang', 'dijiang']]
FOES = ['mainStage(8)', 'mainStage(9)', 'mainStage(18)', 'mainStage(19)', 'mainStage(28)', 'mainStage(29)', 'towerStage(9)', 'towerStage(19)', 'towerStage(29)', 'towerStage(399)', 'towerStage(499)', "landStage('ice',3)", 'mainStage(34)', 'mainStage(39)', 'mainStage(44)', 'mainStage(49)', 'mainStage(54)', 'mainStage(59)', 'mainStage(64)', 'mainStage(69)', 'mainStage(74)', 'mainStage(79)', 'mainStage(84)', 'mainStage(89)', 'mainStage(94)', 'mainStage(99)', 'mainStage(104)', 'mainStage(109)', 'mainStage(114)', 'mainStage(119)', 'mainStage(124)', 'mainStage(129)', 'mainStage(134)', 'mainStage(139)', 'mainStage(144)', 'mainStage(149)', 'soulStage(0)', 'soulStage(5)', 'soulStage(9)', 'abyssStage(34)', 'towerStage(299)']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append('CONSOLE ' + m.text))
        await pg.goto(URL + '?nointro=1'); await pg.wait_for_function('window.READY', timeout=15000); await pg.wait_for_timeout(300)
        for i, f in enumerate(FOES):
            t = TEAMS[i % len(TEAMS)]
            await pg.evaluate(f"(()=>{{const st={f};S.set.spd=3;FIGHT3.open(autoPlace({t}).map((x,j)=>({{...x,lv:st.lv+6,adv:5,sl:[3,3,3],gear:Object.assign(stdGear(x.k,6,15),{{s4:SOUL_K[({i}+j)%12]}})}})),st,null);FIGHT3.B.units.forEach(u=>{{u.rage=100;u.cd=0}})}})()")
            await pg.wait_for_timeout(6000); await pg.evaluate("FIGHT3.B.units.forEach(u=>{if(u.alive){u.rage=100;u.cd=0}})"); await pg.wait_for_timeout(5000)
            if i in (31, 33): await pg.screenshot(path=f'{OUT}/a4_{i}.png')
            await pg.evaluate("document.querySelector('#res.on')||document.querySelector('[data-f=skip]').click()")
            await pg.wait_for_selector('#res.on', timeout=20000); r = await pg.inner_text('#res .big'); await pg.click('[data-f=bz]'); print(f, r, len(errs))
        print('\n'.join(errs[:6]) or 'no errors'); await b.close()
asyncio.run(main())

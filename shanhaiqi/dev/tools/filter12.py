# 御魂筛选：御魂包里按品级、种类、位置、带哪条属性、没穿的筛；给某一只挑的时候也能筛；换一格筛选清掉
import asyncio
from playwright.async_api import async_playwright
OUT = '/home/claude/shq3/out'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); bad = []
        for tag, (w, h) in {'a': (390, 844), 'b': (360, 640)}.items():
            pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
            await pg.goto('file:///home/claude/shq3/dist/index.html?nointro=1'); await pg.wait_for_timeout(900)
            await pg.evaluate("""() => { S = newState(); S.main = 92; S.lv = 90; S.intro = 1; S.seen.intro = 1; S.soulGift = 1; S.soulF = 8; for (let i = 0; i < 16; i++) { S.seen['ch' + i] = 1; S.seen['bs' + i] = 1; } for (const k of ['qiongqi','zhulong','luwu','kui','fenghuang','dijiang','dangkang','feiyi','suanyu','wenyao','xuangui','zhuyan']) S.own[k] = { adv: 3, sl: [3,3,3], yin: 0 }; S.team = [{k:'dangkang',row:0,col:1},{k:'qiongqi',row:0,col:0},{k:'zhuyan',row:0,col:2},{k:'feiyi',row:1,col:1},{k:'wenyao',row:1,col:0},{k:'suanyu',row:1,col:2}]; gearAll(4, 6); for (let f = 0; f < 9; f++) for (let i = 0; i < 9; i++) { S.stry = 5; S.soulWant = SOUL_K[(f * 9 + i) % SOUL_K.length]; winSoul(f); } save3(); location.reload(); }""")
            await pg.wait_for_timeout(1300); await pg.evaluate("closeSheet(); say.next = null; TAB = 'beast'; BTAB = 'soul'; render()"); await pg.wait_for_timeout(500)
            n0 = await pg.evaluate("S.souls.length"); await pg.screenshot(path=f'{OUT}/q{tag}_bag.png')
            cnt = lambda: pg.evaluate("document.querySelectorAll('#main .scg .sc').length")
            if await cnt() != n0: bad.append((tag, '没筛的时候该全列', await cnt(), n0))
            await pg.click('[data-a=sq][data-p="0"][data-t="2"]'); await pg.wait_for_timeout(150); c1 = await cnt(); e1 = await pg.evaluate("S.souls.filter(p => soulTier(p.star) === 2).length")
            await pg.click('[data-a=sq][data-p="0"][data-st="spd"]'); await pg.wait_for_timeout(150); c2 = await cnt(); e2 = await pg.evaluate("S.souls.filter(p => soulTier(p.star) === 2 && (p.m === 'spd' || p.subs.some(s => s[0] === 'spd'))).length")
            await pg.click('[data-a=sq][data-p="0"][data-f]'); await pg.wait_for_timeout(150); c3 = await cnt(); e3 = await pg.evaluate("S.souls.filter(p => soulTier(p.star) === 2 && (p.m === 'spd' || p.subs.some(s => s[0] === 'spd')) && !p.on).length")
            await pg.click('[data-a=sflt][data-i="3"]'); await pg.wait_for_timeout(150); c4 = await cnt(); e4 = await pg.evaluate("S.souls.filter(p => soulTier(p.star) === 2 && (p.m === 'spd' || p.subs.some(s => s[0] === 'spd')) && !p.on && p.slot === 3).length")
            await pg.screenshot(path=f'{OUT}/q{tag}_bag2.png'); print(tag, '包', n0, [c1, e1], [c2, e2], [c3, e3], [c4, e4])
            if [c1, c2, c3, c4] != [e1, e2, e3, e4]: bad.append((tag, '包里筛得不对', [c1, e1, c2, e2, c3, e3, c4, e4]))
            await pg.click('[data-a=sqclear]'); await pg.wait_for_timeout(150)
            if await cnt() != n0: bad.append((tag, '清掉筛选以后该全列'))
            # 给穷奇挑第四格
            await pg.evaluate("openCard('qiongqi')"); await pg.wait_for_timeout(300); await pg.click('#sheet [data-a=soulslot][data-s="3"]'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/q{tag}_pick.png')
            rows = lambda: pg.evaluate("document.querySelectorAll('#sheet .lands .land').length")
            r0 = await rows(); a0 = await pg.evaluate("Math.min(60, S.souls.filter(p => p.slot === 3).length)")
            rec = await pg.evaluate("[...document.querySelectorAll('#sheet .so.rec')].map(x => x.dataset.k).join(',') + '|' + roleSet('qiongqi').join(',')")
            await pg.click('#sheet [data-a=pset][data-k="xionghuang"]'); await pg.wait_for_timeout(150); r1 = await rows(); a1 = await pg.evaluate("S.souls.filter(p => p.slot === 3 && p.set === 'xionghuang').length")
            await pg.click('#sheet [data-a=sq][data-p="1"][data-st="crit"]'); await pg.wait_for_timeout(150); r2 = await rows(); a2 = await pg.evaluate("S.souls.filter(p => p.slot === 3 && p.set === 'xionghuang' && (p.m === 'crit' || p.subs.some(s => s[0] === 'crit'))).length")
            await pg.screenshot(path=f'{OUT}/q{tag}_pick2.png'); print(tag, '挑', [r0, a0], [r1, a1], [r2, a2], rec)
            if [r0, r1, r2] != [a0, a1, a2]: bad.append((tag, '挑的时候筛得不对', [r0, a0, r1, a1, r2, a2]))
            if r2:   # 筛着的时候穿一件，筛选还在
                await pg.click('#sheet .land [data-a=soulwear], #sheet .land [data-a=souloff]'); await pg.wait_for_timeout(200)
                if await pg.evaluate("PQ.set") != 'xionghuang': bad.append((tag, '穿了以后筛选没了'))
            await pg.click('#sheet [data-a=soulback]'); await pg.wait_for_timeout(200); await pg.click('#sheet [data-a=soulslot][data-s="0"]'); await pg.wait_for_timeout(200)
            if await pg.evaluate("PQ.set || PQ.st || PQ.tier >= 0 || PQ.free"): bad.append((tag, '换一格筛选没清'))
            await pg.screenshot(path=f'{OUT}/q{tag}_pick3.png')
            if errs: bad.append((tag, errs))
            await pg.close()
        await b.close(); print(bad or 'no errors')
asyncio.run(main())

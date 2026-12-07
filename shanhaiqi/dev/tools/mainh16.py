# 主线炼狱：十五章打完才有；页面上普通／炼狱切换；打赢给灵符、精、玉屑、御魂；连推；首页的按钮；读档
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
            SET = """() => { S = newState(); S.main = MAINV; S.lv = 100; S.intro = 1; S.seen.intro = 1; S.soulGift = 1; S.soulF = 10; for (let i = 0; i < 16; i++) { S.seen['ch' + i] = 1; S.seen['bs' + i] = 1; } for (const k of ['qiongqi','zhulong','luwu','kui','fenghuang','dijiang','dangkang','feiyi','suanyu','wenyao','xuangui','zhuyan']) S.own[k] = { adv: 5, sl: [5,5,5], yin: 0 }; S.team = [{k:'luwu',row:0,col:1},{k:'qiongqi',row:0,col:0},{k:'dijiang',row:0,col:2},{k:'feiyi',row:1,col:1},{k:'fenghuang',row:1,col:0},{k:'suanyu',row:1,col:2}]; gearAll(6, 15); S.set.sfx = 0; S.set.bgm = 0; S.set.manual = 0; save3(); location.reload(); }"""
            # 没打完主线：没有炼狱
            await pg.evaluate(SET.replace('MAINV', '120')); await pg.wait_for_timeout(1300); await pg.evaluate("closeSheet(); say.next = null"); await pg.click('[data-tab=main]'); await pg.wait_for_timeout(400)
            if await pg.evaluate("!!document.querySelector('.mhs')"): bad.append((tag, '主线没打完不该有炼狱'))
            # 打完了
            await pg.evaluate(SET.replace('MAINV', '150')); await pg.wait_for_timeout(1300); await pg.evaluate("closeSheet(); say.next = null"); await pg.wait_for_timeout(200); await pg.screenshot(path=f'{OUT}/m{tag}_home.png')
            hb = await pg.evaluate("document.querySelector('.go').innerText.replace(/\\n/g, ' ')"); print(tag, '首页', hb)
            if '炼狱' not in hb: bad.append((tag, '首页按钮', hb))
            await pg.click('[data-tab=main]'); await pg.wait_for_timeout(700); await pg.screenshot(path=f'{OUT}/m{tag}_main.png')
            t = await pg.evaluate("[document.querySelector('.mhs').innerText.replace(/\\n/g, ' '), document.querySelector('.mmap b').innerText, document.querySelector('.msi').innerText.replace(/\\n/g, ' ').slice(0, 130), MH]"); print(tag, t)
            if t[3] != 1 or '炼狱' not in t[1]: bad.append((tag, '进主线页该先看炼狱', t))
            await pg.click('.msi [data-a=stage]'); await pg.wait_for_timeout(400); await pg.screenshot(path=f'{OUT}/m{tag}_bz.png')
            if await pg.evaluate("BZ.mode") != 'mainh': bad.append((tag, '该进炼狱关'))
            await pg.click('[data-a=fight]'); await pg.wait_for_timeout(600); s0 = await pg.evaluate("[S.mainH, S.fu, JSON.stringify(S.rare), S.yu]")
            await pg.evaluate("FIGHT3.B.units.forEach(u => { if (u.side) u.hp = 1; })"); await pg.click('#bt [data-f=skip]'); await pg.wait_for_selector('#res.on', timeout=30000); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/m{tag}_res.png')
            s1 = await pg.evaluate("[S.mainH, S.fu, JSON.stringify(S.rare), S.yu]"); rs = await pg.evaluate("document.querySelector('#res').innerText.replace(/\\n/g, ' ').slice(0, 110)"); print(tag, '打赢', s0, s1, rs)
            if not (s1[0] == 1 and s1[1] == s0[1] + 3 and s1[3] == s0[3] + 60 and '精 +1' in rs): bad.append((tag, '打赢的账', s0, s1, rs))
            await pg.click('#res [data-f=back]'); await pg.wait_for_timeout(500)
            if await pg.evaluate("[TAB, MH].join()") != 'main,1': bad.append((tag, '打完该回炼狱那一页', await pg.evaluate("[TAB, MH].join()")))
            # 连推：从第二关推到首领跟前
            await pg.click('.msi [data-a=autoclimb]'); await pg.wait_for_timeout(500)
            for _ in range(12):
                await pg.evaluate("FIGHT3.B && FIGHT3.B.units.forEach(u => { if (u.side) u.hp = 1; })"); 
                try: await pg.evaluate("document.querySelector('#bt [data-f=skip]') && document.querySelector('#bt [data-f=skip]').click()")
                except Exception: pass
                await pg.wait_for_timeout(700)
                if await pg.evaluate("!AUTO && !!document.querySelector('#res.on')"): break
            a1 = await pg.evaluate("[S.mainH, document.querySelector('#res h4') ? document.querySelector('#res h4').innerText : '']"); print(tag, '连推', a1)
            if a1[0] != 9 or '首领' not in a1[1]: bad.append((tag, '连推该停在首领跟前', a1))
            await pg.evaluate("document.querySelector('#res [data-f=back]').click()"); await pg.wait_for_timeout(400)
            # 切回普通看得到第十五章，再切回来
            await pg.click('.mhs [data-h="0"]'); await pg.wait_for_timeout(400); t2 = await pg.evaluate("[document.querySelector('.mmap b').innerText, MH]"); await pg.screenshot(path=f'{OUT}/m{tag}_norm.png')
            if t2[1] != 0 or '炼狱' in t2[0]: bad.append((tag, '切回普通', t2))
            await pg.click('.mhs [data-h="1"]'); await pg.wait_for_timeout(300)
            # 炼狱也打完了
            await pg.evaluate("S.mainH = 150; save3(); TAB = 'home'; render()"); await pg.wait_for_timeout(300); hb2 = await pg.evaluate("document.querySelector('.go').innerText.replace(/\\n/g, ' ')")
            await pg.click('[data-tab=main]'); await pg.wait_for_timeout(500); t3 = await pg.evaluate("[document.querySelector('.mhs').innerText.replace(/\\n/g, ' '), document.querySelector('.msi .acts').innerText.replace(/\\n/g, ' ')]"); print(tag, '都打完', hb2, t3); await pg.screenshot(path=f'{OUT}/m{tag}_done.png')
            if '打完' not in hb2 or '通了' not in t3[0]: bad.append((tag, '都打完的字', hb2, t3))
            await pg.reload(); await pg.wait_for_timeout(900)
            if await pg.evaluate("S.mainH") != 150: bad.append((tag, '读档'))
            if errs: bad.append((tag, errs))
            await pg.close()
        await b.close(); print(bad or 'no errors')
asyncio.run(main())

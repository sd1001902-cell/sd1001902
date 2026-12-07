# 秘境炼狱：页面、排阵页的规矩、开打的窄幅、打赢给精、扫荡、技能三升四要精、读档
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
            await pg.evaluate("""() => { S = newState(); S.main = 150; S.lv = 100; S.intro = 1; S.seen.intro = 1; S.soulGift = 1; S.soulF = 10; for (let i = 0; i < 16; i++) { S.seen['ch' + i] = 1; S.seen['bs' + i] = 1; } for (const k of ['qiongqi','zhulong','luwu','kui','fenghuang','dijiang','dangkang','feiyi','suanyu','wenyao','xuangui','zhuyan']) S.own[k] = { adv: 5, sl: [3,3,3], yin: 0 }; S.team = [{k:'dangkang',row:0,col:1},{k:'qiongqi',row:0,col:0},{k:'dijiang',row:0,col:2},{k:'feiyi',row:1,col:1},{k:'fenghuang',row:1,col:0},{k:'suanyu',row:1,col:2}]; gearAll(6, 15); S.land = { fire: 10, ice: 10, thunder: 6, wind: 0 }; S.hell = { fire: 2, ice: 0, thunder: 0, wind: 0 }; S.mats = { fire: 100, ice: 30, thunder: 500, wind: 200 }; S.tries = 20; S.set.sfx = 0; S.set.bgm = 0; S.set.manual = 0; save3(); location.reload(); }""")
            await pg.wait_for_timeout(1300); await pg.evaluate("closeSheet(); say.next = null; TAB = 'chal'; CHT = 'land'; render()"); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}/n{tag}_land.png')
            t = await pg.evaluate("[...document.querySelectorAll('.lg')].map(x => x.innerText.replace(/\\n/g, ' ')).join(' ｜ ')"); print(tag, t[:300])
            # 进丹穴炼狱三层
            await pg.click('.lg [data-a=land][data-k=fire]'); await pg.wait_for_timeout(400); await pg.screenshot(path=f'{OUT}/n{tag}_bz.png')
            hd = await pg.evaluate("document.querySelector('.bzh').innerText"); 
            if '炎狱' not in hd or '炼狱三层' not in hd: bad.append((tag, '排阵页没写规矩', hd))
            await pg.click('[data-a=fight]'); await pg.wait_for_timeout(700); await pg.screenshot(path=f'{OUT}/n{tag}_start.png')
            env = await pg.evaluate("[FIGHT3.cut && FIGHT3.cut.n, FIGHT3.B.turn]"); print(tag, '开打', env)
            if not env[0] or '炎狱' not in env[0] or env[1] != 0: bad.append((tag, '开打没报规矩或者没等', env))
            await pg.wait_for_timeout(2500); await pg.screenshot(path=f'{OUT}/n{tag}_fight.png')
            s0 = await pg.evaluate("[S.hell.fire, S.rare.fire, S.mats.fire, S.tries, S.fu]")
            await pg.evaluate("FIGHT3.B.units.forEach(u => { if (u.side) u.hp = 1; })"); await pg.click('#bt [data-f=skip]'); await pg.wait_for_selector('#res.on', timeout=30000); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/n{tag}_res.png')
            s1 = await pg.evaluate("[S.hell.fire, S.rare.fire, S.mats.fire, S.tries, S.fu]"); rs = await pg.evaluate("document.querySelector('#res').innerText.replace(/\\n/g, ' ')"); print(tag, '打赢', s0, s1, rs[:120])
            if not (s1[0] == 3 and s1[1] == s0[1] + 2 and s1[2] == s0[2] + 32 and s1[3] == s0[3] - 1 and s1[4] == s0[4] + 2 and '丹火精 +2' in rs): bad.append((tag, '打赢的账不对', s0, s1, rs[:160]))
            await pg.click('#res [data-f=back]'); await pg.wait_for_timeout(400)
            # 扫荡：扫的是炼狱三层
            await pg.click('.lg [data-a=sweep][data-k=fire]'); await pg.wait_for_timeout(300); s2 = await pg.evaluate("[S.hell.fire, S.rare.fire, S.mats.fire, S.tries, document.querySelector('#toast').textContent]"); print(tag, '扫荡', s2)
            if not (s2[1] == s1[1] + 2 and s2[2] == s1[2] + 32 and '丹火精' in s2[4]): bad.append((tag, '扫荡的账不对', s2))
            # 没开炼狱的那一处还是老样子
            await pg.click('.lg [data-a=land][data-k=thunder]'); await pg.wait_for_timeout(300)
            if await pg.evaluate("BZ.mode") != 'land': bad.append((tag, '雷泽该是普通的'))
            await pg.evaluate("BZ = null; render()")
            # 升技能：朱厌（丹火）三升四要 40 丹火 + 8 丹火精
            await pg.evaluate("openCard('zhuyan')"); await pg.wait_for_timeout(400); await pg.evaluate("document.querySelector('#sheet .bd').scrollTop = 99999"); await pg.wait_for_timeout(200); await pg.screenshot(path=f'{OUT}/n{tag}_sk0.png')
            dis = await pg.evaluate("[...document.querySelectorAll('#sheet [data-a=sk]')].map(x => x.disabled + ':' + x.innerText.replace(/\\n/g, ' '))"); print(tag, '技能钮', dis, await pg.evaluate("[S.rare.fire, S.mats.fire]"))
            if not all(d.startswith('true') for d in dis): bad.append((tag, '精不够的时候不该能升', dis))
            await pg.evaluate("S.rare.fire = 30; save3(); openCard('zhuyan')"); await pg.wait_for_timeout(300); await pg.evaluate("document.querySelector('#sheet .bd').scrollTop = 99999")
            await pg.click('#sheet [data-a=sk][data-i="2"]'); await pg.wait_for_timeout(300); s3 = await pg.evaluate("[S.own.zhuyan.sl.join(''), S.rare.fire, S.mats.fire]"); print(tag, '升了', s3)
            if s3[0] != '334' or s3[1] != 22: bad.append((tag, '升技能扣的不对', s3))
            await pg.evaluate("document.querySelector('#sheet .bd').scrollTop = 99999"); await pg.screenshot(path=f'{OUT}/n{tag}_sk1.png')
            await pg.evaluate("closeSheet(); TAB = 'beast'; BTAB = 'beast'; render()"); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/n{tag}_beast.png')
            # 今日里一键扫：有炼狱的紧着精少的扫
            r0 = await pg.evaluate("JSON.stringify(S.rare)"); o = await pg.evaluate("(() => { const o = sweepLands(); return o ? [o.n, JSON.stringify(o.rare)] : null; })()"); print(tag, '一键扫', r0, o, await pg.evaluate("JSON.stringify(S.rare)"))
            if not o or 'fire' not in o[1]: bad.append((tag, '一键扫没扫到炼狱', o))
            await pg.reload(); await pg.wait_for_timeout(900); s4 = await pg.evaluate("[S.hell.fire, S.rare.fire > 0]")
            if s4 != [3, True]: bad.append((tag, '读档', s4))
            if errs: bad.append((tag, errs))
            await pg.close()
        await b.close(); print(bad or 'no errors')
asyncio.run(main())

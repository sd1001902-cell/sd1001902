import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for W, H in [(390, 844), (360, 640)]:
            pg = await b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=3); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
            await pg.goto('file:///home/claude/shq3/dist/index.html?nointro=1'); await pg.wait_for_timeout(900)
            await pg.evaluate("""() => { S = newState(); S.main = 150; S.lv = 100; S.intro = 1; S.seen.intro = 1; S.soulGift = 1; for (let i = 0; i < 16; i++) { S.seen['ch' + i] = 1; S.seen['bs' + i] = 1; } for (const k of POOL3) S.own[k] = { adv: 5, sl: [5,5,5], yin: 0 }; S.team = [{k:'kui',row:0,col:0},{k:'luwu',row:0,col:1},{k:'dijiang',row:0,col:2},{k:'fenghuang',row:1,col:0},{k:'suanyu',row:1,col:1},{k:'jiuwei',row:1,col:2}]; S.souls = []; for (let i = 0; i < 4; i++) dropSouls(100, 5, 6, Math.random, null, .6); save3(); location.reload(); }""")
            await pg.wait_for_timeout(1500); await pg.evaluate("closeSheet(); say.next = null")
            await pg.click('[data-tab=beast]'); await pg.wait_for_timeout(300); await pg.click('[data-a=btab][data-k=soul]'); await pg.wait_for_timeout(400)
            await pg.click('[data-a=soulteam]'); await pg.wait_for_timeout(500)
            n0 = await pg.evaluate("[S.souls.length, S.souls.filter(p => p.on).length, S.yu]")
            await pg.screenshot(path=f'/tmp/spk0_{W}.png')
            await pg.click('[data-a=spkon]'); await pg.wait_for_timeout(300)
            cards = await pg.query_selector_all('.scg [data-a=spk]')
            for c in cards[:5]: await c.click()
            await pg.wait_for_timeout(300); await pg.screenshot(path=f'/tmp/spk1_{W}.png')
            # 筛神品、没穿的，全挑
            await pg.evaluate("SQ.tier = 3; SQ.free = 1; render()"); await pg.wait_for_timeout(300)
            await pg.click('[data-a=spkall]'); await pg.wait_for_timeout(400)
            sel = await pg.evaluate("[SPICK.size, spkList().length, S.souls.filter(p => !p.on && !p.lv && p.star >= 6).length]")
            await pg.evaluate("document.querySelector('#main .page').scrollTop = 900"); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'/tmp/spk2_{W}.png')
            await pg.click('[data-a=spkgo]'); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'/tmp/spk3_{W}.png')
            await pg.click('[data-a=spkgo]'); await pg.wait_for_timeout(500)
            n1 = await pg.evaluate("[S.souls.length, S.souls.filter(p => p.on).length, S.yu, SPICK && SPICK.size]")
            await pg.screenshot(path=f'/tmp/spk4_{W}.png')
            await pg.click('[data-a=spkoff]'); await pg.wait_for_timeout(300)
            off = await pg.evaluate("[SPICK, document.querySelectorAll('.spkb').length, document.querySelectorAll('.scg [data-a=soul]').length]")
            print(W, '开始', n0, '挑上', sel, '化完', n1, '不挑了', off, errs or 'no errors')
            await pg.close()
        await b.close()
asyncio.run(main())

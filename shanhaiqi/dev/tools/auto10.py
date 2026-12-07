# 自动爬塔：点一下一路往上打；点跳过以后一路跳过；点「停」打完这层就停；输了停下并报这一趟的账
import asyncio
from playwright.async_api import async_playwright
OUT = '/home/claude/shq3/out'
SETUP = """() => { S = newState(); S.main = 95; S.lv = 80; S.intro = 1; S.tower = %d; S.abyss = 3; for (const k of ['qiongqi','zhulong','luwu','fenghuang','dijiang','kui']) S.own[k] = { adv: %d, sl: [3,3,3], yin: 0 }; S.team = [{k:'luwu',row:0,col:1},{k:'qiongqi',row:0,col:0},{k:'kui',row:0,col:2},{k:'zhulong',row:1,col:1},{k:'fenghuang',row:1,col:0},{k:'dijiang',row:1,col:2}]; gearAll(%d, %d); S.seen.intro = 1; save3(); location.reload(); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('file:///home/claude/shq3/dist/index.html?nointro=1'); await pg.wait_for_timeout(900)
        # 强队从第 4 层爬
        await pg.evaluate(SETUP % (3, 5, 6, 15)); await pg.wait_for_timeout(1200)
        await pg.evaluate("TAB='chal';CHT='tower';render()"); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT + '/au_0.png')
        await pg.click('[data-a=autoclimb]'); await pg.wait_for_timeout(1500); await pg.screenshot(path=OUT + '/au_1.png')
        print('开打：', await pg.evaluate("[!!AUTO, document.querySelector('#bt [data-f=stop]') ? '有停' : '没停', FIGHT3.B.manual]"))
        await pg.click('#bt [data-f=skip]'); await pg.wait_for_timeout(700); await pg.screenshot(path=OUT + '/au_2.png')
        await pg.wait_for_timeout(6000); t1 = await pg.evaluate("S.tower"); print('跳过以后六秒，爬到', t1, await pg.evaluate("JSON.stringify(AUTO)"))
        await pg.evaluate("document.querySelector('#bt [data-f=stop]').click()"); await pg.wait_for_timeout(2500); await pg.screenshot(path=OUT + '/au_3.png')   # 跳过的时候结算一直盖在上面，停要么点结算里的「停下」，要么点上面的「停」
        print('点了停：', await pg.evaluate("[AUTO, S.tower, document.querySelector('#res.on h4') && document.querySelector('#res.on h4').textContent, document.querySelector('#res.on .rw.up') && document.querySelector('#res.on .rw.up').textContent]"))
        await pg.click('#res [data-f=back]'); await pg.wait_for_timeout(400); print('回去以后：', await pg.evaluate("[TAB, CHT, !!BZ, document.querySelector('#bt').classList.contains('on')]"))
        # 弱队：第一层就输
        await pg.evaluate(SETUP % (200, 0, 1, 0)); await pg.wait_for_timeout(1200)
        await pg.evaluate("TAB='chal';CHT='tower';render()"); await pg.wait_for_timeout(300); await pg.click('[data-a=autoclimb]'); await pg.wait_for_timeout(600); await pg.click('#bt [data-f=skip]'); await pg.wait_for_timeout(2500); await pg.screenshot(path=OUT + '/au_4.png')
        print('弱队：', await pg.evaluate("[AUTO, S.tower, document.querySelector('#res.on h4') && document.querySelector('#res.on h4').textContent]"))
        await pg.click('#res [data-f=bz]'); await pg.wait_for_timeout(300); print('换阵：', await pg.evaluate("[!!BZ, AUTO]"))
        # 归墟：自动下潜，中途撤
        await pg.evaluate(SETUP % (3, 5, 6, 15)); await pg.wait_for_timeout(1200)
        await pg.evaluate("TAB='chal';CHT='abyss';render()"); await pg.wait_for_timeout(300); await pg.click('[data-a=autoclimb]'); await pg.wait_for_timeout(800); await pg.click('#bt [data-f=skip]'); await pg.wait_for_timeout(3000)
        print('归墟：', await pg.evaluate("[S.abyss, AUTO && AUTO.n]")); await pg.evaluate("document.querySelector('#bt [data-f=quit]').click()"); await pg.wait_for_timeout(1800); print('撤了以后：', await pg.evaluate("[AUTO, document.querySelector('#bt').classList.contains('on')]"))
        print(errs or 'no errors'); await b.close()
asyncio.run(main())

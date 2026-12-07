# 兑换码：把每天的次数用光 → 填错的码没反应 → 填对的码（汉字、拼音、带空格横杠的写法）都回满；山海游走到一半的不动
import asyncio, sys, json, os
# 码不写在这份脚本里（脚本会跟着上公开仓库）：从工程根上的 codes.json 读，那个文件不上仓库
CODES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'codes.json'), encoding='utf8'))
DAY, DAYPY = CODES['day']
from playwright.async_api import async_playwright
OUT = '/home/claude/shq3/out'
USED = """() => { S.bounty = [1, 1, 1]; S.raid = { best: 3.2, got: 3, left: 0 }; S.arena.left = 0; S.stry = 0; S.tries = 2; S.free = 0; save3(); }"""
STATE = "({ b: S.bounty.join(''), raid: [S.raid.left, S.raid.got, S.raid.best], ar: S.arena.left, rg: S.rogue ? [S.rogue.node, S.rogue.over] : null, stry: S.stry, tries: S.tries, free: S.free, fu: S.fu, sheet: document.querySelector('#sheet').classList.contains('on'), toast: document.querySelector('#toast').textContent })"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); bad = []
        for tag, (w, h) in {'a': (390, 844), 'b': (360, 640)}.items():
            pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            await pg.goto('file:///home/claude/shq3/dist/index.html?nointro=1'); await pg.wait_for_timeout(900)
            await pg.evaluate("""() => { S = newState(); S.main = 62; S.lv = 60; S.intro = 1; S.seen.intro = 1; S.soulGift = 1; S.soulF = 4; for (let i = 0; i < 16; i++) { S.seen['ch' + i] = 1; S.seen['bs' + i] = 1; } for (const k of ['qiongqi','zhulong','luwu','kui','fenghuang','dijiang','gudiao','dangkang','bifang','jiuwei','feiyi','suanyu','wenyao','zhuyan','xuangui']) S.own[k] = { adv: 3, sl: [3,3,3], yin: 0 }; S.team = [{k:'luwu',row:0,col:1},{k:'qiongqi',row:0,col:0},{k:'kui',row:0,col:2},{k:'zhulong',row:1,col:1},{k:'bifang',row:1,col:0},{k:'jiuwei',row:1,col:2}]; gearAll(4, 6); save3(); location.reload(); }""")
            await pg.wait_for_timeout(1300); await pg.evaluate("closeSheet(); say.next = null")
            async def use(code, enter=False, keep=False):
                if not keep: await pg.evaluate("if (S.codes) delete S.codes.dayAt")   # 一天只能用一次：测别的时候当作换了一天
                await pg.evaluate("openSet()"); await pg.wait_for_timeout(250); await pg.fill('#codebox', code)
                if enter: await pg.press('#codebox', 'Enter')
                else: await pg.click('#sheet [data-a=code]')
                await pg.wait_for_timeout(350); return await pg.evaluate(STATE)
            # 一：都用光了，山海游走完了
            await pg.evaluate(USED); await pg.evaluate("rogueNew(); S.rogue.over = 1; S.rogue.node = 5; save3(); render()")
            fu0 = await pg.evaluate("S.fu")
            await pg.evaluate("openSet()"); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/c{tag}_set.png')
            s = await use('随便写的'); print(tag, '错码', s)
            if s['b'] != '111' or s['raid'][0] != 0 or s['stry'] != 0 or '不对' not in s['toast'] or not s['sheet']: bad.append((tag, '错码不该生效', s))
            await pg.screenshot(path=f'{OUT}/c{tag}_bad.png')
            s = await use(DAY); print(tag, '汉字', s); await pg.screenshot(path=f'{OUT}/c{tag}_ok.png')
            if not (s['b'] == '000' and s['raid'] == [2, 0, 0] and s['ar'] == 5 and s['rg'] is None and s['stry'] == 60 and s['tries'] == 30 and s['free'] == 0 and s['fu'] == fu0 and not s['sheet']): bad.append((tag, '汉字码', s))
            # 二：山海游走到一半，用拼音、带空格和横杠、小写，按键盘上的完成
            await pg.evaluate(USED); await pg.evaluate("rogueNew(); S.rogue.node = 3; save3(); render()")
            s = await use(' ' + DAYPY[:3] + '-' + DAYPY[3:6] + ' ' + DAYPY[6:8] + ' ' + DAYPY[8:] + ' ', enter=True); print(tag, '拼音', s)
            if not (s['b'] == '000' and s['raid'][0] == 2 and s['ar'] == 5 and s['rg'] == [3, 0] and s['stry'] == 60 and s['tries'] == 30 and '没动' in s['toast']): bad.append((tag, '拼音码', s))
            # 三：没出发过山海游、次数本来就多的，不会被改少；连着用两回
            await pg.evaluate("() => { S.rogue = null; S.stry = 60; S.tries = 30; save3(); }"); s = await use(DAY); s = await use(DAYPY.upper())
            if not (s['rg'] is None and s['stry'] == 60 and s['tries'] == 30): bad.append((tag, '连用', s))
            # 四：重置以后各玩法真的能再进
            await pg.evaluate("TAB = 'chal'; CHT = null; render()"); await pg.wait_for_timeout(400); await pg.screenshot(path=f'{OUT}/c{tag}_chal.png')
            await pg.evaluate("openToday()"); await pg.wait_for_timeout(400); await pg.screenshot(path=f'{OUT}/c{tag}_today.png')
            t = await pg.evaluate("todayList().map(x => x.n + '：' + x.t).join('｜')"); print(tag, t)
            await pg.evaluate("closeSheet(); enter('raid', raidStage())"); await pg.wait_for_timeout(300)
            if not await pg.evaluate("!!BZ && BZ.mode === 'raid'"): bad.append((tag, '讨伐进不去'))
            await pg.evaluate("BZ = null; render()")
            # 存档读回来还在
            await pg.reload(); await pg.wait_for_timeout(1000); s = await pg.evaluate(STATE)
            if not (s['b'] == '000' and s['raid'][0] == 2 and s['stry'] == 60): bad.append((tag, '读档', s))
            # 五：同一天第二回不给用（读档以后也一样）
            await pg.evaluate("closeSheet(); say.next = null"); await pg.evaluate(USED); s = await use(DAY, keep=True); print(tag, '同一天第二回', s); await pg.screenshot(path=f'{OUT}/c{tag}_twice.png')
            if not (s['b'] == '111' and s['stry'] == 0 and '明天' in s['toast'] and s['sheet']): bad.append((tag, '同一天第二回不该生效', s))
            if errs: bad.append((tag, errs))
            await pg.close()
        await b.close(); print(bad or 'no errors')
asyncio.run(main())

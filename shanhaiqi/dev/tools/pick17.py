# 自选池（原来的限时池）和一次性的灵符码：
# 召唤页第一栏叫「自选」→ 点「换一只」或者点画面，神品七张、仙品十张摆出来 → 点哪张就是哪张 → 画面、说明跟着换 → 抽出来的神品、仙品照选的偏 → 歪了以后换一只，保底跟着新选的走 → 读档还在
# 灵符码：填了加一千张；再填说用过了；读档以后还是用过了；每天重置的那个码不受影响
import asyncio, sys, json, os
from playwright.async_api import async_playwright
OUT = '/home/claude/shq3/out'
CODES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'codes.json'), encoding='utf8'))
FU, FUPY = CODES['fu']; DAY = CODES['day'][0]
ROLL = """() => { const keep = JSON.stringify(S); let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296; const up = upNow(); let g = 0, gs = 0, x = 0, xs = 0, two = 0, last = 1, lo = 0, los = 0;
  for (let i = 0; i < 60000; i++) { const r = rollOne(rnd, up); if (r.r === 3) { g++; const hit = r.k === up.god; if (hit) gs++; if (!hit && !last) two++; last = hit; } else if (r.r === 2) { x++; if (r.k === up.xian) xs++; } else { lo++; if (up.mates.includes(r.k)) los++; } }
  S = JSON.parse(keep); return { g, gs: gs / g, x, xs: xs / x, two, los: los / lo, mates: up.mates.length }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); bad = []
        for tag, (w, h) in {'a': (390, 844), 'b': (360, 640)}.items():
            pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            await pg.goto('file:///home/claude/shq3/dist/index.html?nointro=1'); await pg.wait_for_timeout(900)
            await pg.evaluate("""() => { S = newState(); S.main = 62; S.lv = 60; S.fu = 12; S.free = 0; S.intro = 1; S.seen.intro = 1; S.soulGift = 1; for (let i = 0; i < 16; i++) { S.seen['ch' + i] = 1; S.seen['bs' + i] = 1; } for (const k of ['qiongqi','yinglong','dangkang','bifang','jiuwei','feiyi','suanyu','wenyao','zhuyan','xuangui']) S.own[k] = { adv: 2, sl: [2,2,2], yin: 0 }; S.team = [{k:'qiongqi',row:0,col:0},{k:'dangkang',row:0,col:1},{k:'zhuyan',row:0,col:2},{k:'feiyi',row:1,col:0},{k:'wenyao',row:1,col:1},{k:'suanyu',row:1,col:2}]; save3(); location.reload(); }""")
            await pg.wait_for_timeout(1300); await pg.evaluate("closeSheet(); say.next = null")
            await pg.click('[data-tab=gacha]'); await pg.wait_for_timeout(700); await pg.screenshot(path=f'{OUT}/p{tag}_gacha0.png')
            s = await pg.evaluate("({ seg: [...document.querySelectorAll('.gch .seg .hb')].map(x => x.textContent + (x.classList.contains('on') ? '*' : '')), txt: document.querySelector('#main').innerText, pick: S.pick, old: UP_LIST[Math.floor(day3() / UP_DAYS) % UP_LIST.length] })"); print(tag, s['seg'], s['pick'])
            if s['seg'] != ['自选*', '常驻'] or '限时' in s['txt'] or '还剩' in s['txt'] or [s['pick']['god'], s['pick']['xian']] != s['old']: bad.append((tag, '召唤页', s))
            # 点「换一只」
            await pg.click('.altar .upc'); await pg.wait_for_timeout(600); await pg.screenshot(path=f'{OUT}/p{tag}_pick0.png')
            GODS = await pg.evaluate('Object.keys(G3.godW)')
            s = await pg.evaluate("({ on: document.querySelector('#sheet').classList.contains('on'), g: document.querySelectorAll('.pkg.g4 .pk').length, x: document.querySelectorAll('.pkg.g5 .pk').length, sel: [...document.querySelectorAll('.pk.on')].map(e => e.dataset.k), fit: (() => { const bd = document.querySelector('#sheet .bd'); return [bd.scrollHeight, bd.clientHeight]; })(), cut: [...document.querySelectorAll('.pk')].filter(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth; }).length, no: [...document.querySelectorAll('.pk i')].length })"); print(tag, '挑', s)
            if not (s['on'] and s['g'] == len(GODS) and s['x'] == 10 and len(s['sel']) == 2 and s['cut'] == 0 and s['no'] == len(GODS) + 10 - 2): bad.append((tag, '挑的单子', s))
            await pg.click('.pk[data-k=jinwu]'); await pg.wait_for_timeout(250); await pg.click('.pk[data-k=yinglong]'); await pg.wait_for_timeout(250); await pg.screenshot(path=f'{OUT}/p{tag}_pick1.png')
            s = await pg.evaluate("({ on: document.querySelector('#sheet').classList.contains('on'), sel: [...document.querySelectorAll('.pk.on')].map(e => e.dataset.k), pick: S.pick, saved: JSON.parse(localStorage.getItem(SAVE3)).pick })")
            if not (s['on'] and s['sel'] == ['jinwu', 'yinglong'] and s['pick'] == {'god': 'jinwu', 'xian': 'yinglong'} and s['saved'] == s['pick']): bad.append((tag, '点了没选上', s))
            await pg.click('#sheet .x'); await pg.wait_for_timeout(600); await pg.screenshot(path=f'{OUT}/p{tag}_gacha1.png')
            s = await pg.evaluate("({ on: document.querySelector('#sheet').classList.contains('on'), name: document.querySelector('.upt b').textContent, pool: document.querySelector('.altar .pool').innerText })"); print(tag, s)
            if s['on'] or s['name'] != '金乌' or '金乌' not in s['pool'] or '应龙' not in s['pool'] or '十日' not in s['pool']: bad.append((tag, '选完画面没换', s))
            # 点画面本身也能挑；通用的神品配不是核心的仙品，没有队友这一句
            await pg.click('#altCv', position={'x': w * .5, 'y': 120}); await pg.wait_for_timeout(400)
            if not await pg.evaluate("document.querySelector('#sheet').classList.contains('on')"): bad.append((tag, '点画面没反应'))
            await pg.click('.pk[data-k=luwu]'); await pg.click('.pk[data-k=goumang]'); await pg.click('#sheet .x'); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}/p{tag}_gacha2.png')
            s = await pg.evaluate("({ pool: document.querySelector('.altar .pool').innerText, mates: upNow().mates })")
            if '这一套' in s['pool'] or s['mates']: bad.append((tag, '通用的不该有队友', s))
            # 抽出来的照选的偏
            await pg.evaluate("upPick('jinwu'); upPick('yinglong')"); r = await pg.evaluate(ROLL); print(tag, '抽六万次', r)
            if not (.62 < r['gs'] < .71 and .51 < r['xs'] < .59 and r['two'] == 0 and r['mates'] > 0 and r['los'] > .1): bad.append((tag, '概率', r))
            # 歪了以后换一只：保底跟着新选的走
            k = await pg.evaluate("(() => { const keep = JSON.stringify(S); S.upMiss = 1; upPick('kui'); const r = rollOne(() => 0, upNow()); const o = [r.k, S.upMiss, S.pick.god]; S = JSON.parse(keep); return o; })()")
            if k != ['kui', 0, 'kui']: bad.append((tag, '保底没跟着走', k))
            # 存档里是坏的选择（比如以后哪只撤了）：自己修回来
            k = await pg.evaluate("(() => { const keep = S.pick; S.pick = { god: 'nobody', xian: 'qiongqi' }; const u = upNow(); S.pick = keep; return [!!G3.godW[u.god], BK[u.xian].r]; })()")
            if k != [True, 2]: bad.append((tag, '坏的选择', k))
            # 真抽一回十连（自选池）
            await pg.evaluate("S.fu = 10; S.pity = [0, 0, 0]; save3(); render()"); await pg.click('.gch .acts .btn.red'); await pg.wait_for_timeout(1500)
            if await pg.evaluate("S.fu") != 0 or await pg.evaluate("S.pulls") != 10: bad.append((tag, '十连', await pg.evaluate("[S.fu, S.pulls]")))
            await pg.reload(); await pg.wait_for_timeout(1100); await pg.evaluate("closeSheet(); say.next = null")
            if await pg.evaluate("S.pick") != {'god': 'jinwu', 'xian': 'yinglong'}: bad.append((tag, '读档', await pg.evaluate("S.pick")))
            # 灵符码
            async def use(code):
                await pg.evaluate("openSet()"); await pg.wait_for_timeout(250); await pg.fill('#codebox', code); await pg.click('#sheet [data-a=code]'); await pg.wait_for_timeout(350)
                return await pg.evaluate("({ fu: S.fu, sheet: document.querySelector('#sheet').classList.contains('on'), toast: document.querySelector('#toast').textContent, used: (S.codes || {}).fu || 0 })")
            f0 = await pg.evaluate("S.fu"); s = await use(FU); print(tag, '灵符码', s); await pg.screenshot(path=f'{OUT}/p{tag}_fu.png')
            if not (s['fu'] == f0 + 1000 and not s['sheet'] and '+1000' in s['toast'] and s['used'] == 1): bad.append((tag, '灵符码', s))
            s = await use(' ' + FUPY[:4] + '-' + FUPY[4:].upper()); print(tag, '再用', s); await pg.screenshot(path=f'{OUT}/p{tag}_fu2.png')
            if not (s['fu'] == f0 + 1000 and s['sheet'] and '用过了' in s['toast']): bad.append((tag, '第二回不该给', s))
            await pg.reload(); await pg.wait_for_timeout(1100); await pg.evaluate("closeSheet(); say.next = null"); s = await use(FU)
            if not (s['fu'] == f0 + 1000 and '用过了' in s['toast']): bad.append((tag, '读档以后又能用', s))
            s = await use(DAY)
            if s['sheet'] or '重置' not in s['toast'] or s['fu'] != f0 + 1000: bad.append((tag, '每天的码', s))
            await pg.click('[data-tab=gacha]'); await pg.wait_for_timeout(600); await pg.screenshot(path=f'{OUT}/p{tag}_gacha3.png')
            if errs: bad.append((tag, errs))
            await pg.close()
        await b.close(); print(bad or 'no errors')
asyncio.run(main())

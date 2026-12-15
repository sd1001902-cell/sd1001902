# 云存档（68_cloud.js）在无头浏览器里真连 jiuyou 走一遍。每个「设备」是一个新的浏览器存储（新的 localStorage、新的设备号）：
#   1. 甲有进度 → 自动上传，第一次弹「云存档已开启」；设置里的云存档页
#   2. 乙（全新设备）在选角色页点「云存档」，输入甲的取回码 → 列表 → 选一份 → 确认 → 重新载入，存档换成甲的、接着传同一个码；载入后不该再问
#   3. 乙玩一会儿 → 上传；甲重开游戏 → 弹「云上有更新的存档」，问完之前甲不上传 → 用云上的 → 重新载入，拿到乙的进度
#   4. 甲切到后台（没真玩，不该传）→ 乙又玩、上传 → 甲切回来 → 又问 → 用这台的（马上传一份）→ 乙一直开着没切后台，再存档时上传前先对 → 乙被问
#   5. 甲真玩了一下马上切后台 → 立刻补传（不等排队）
#   6. 大存档（4 个 40 级角色 + 30 天的公会和频道，node test/cloud.js dump 写的）：丙传上去，丁用码取回，一字不差
#   7. 本机地址没设 CS_TEST、claude 的页面、file:// 都不连库
# 用法：先 node test/cloud.js dump out/big_save.json，在 out/ 起网页服务（python3 -m http.server 8792），再 python3 test/cloud_flow.py [网址]
# 只用两个测试码：KH-TEST-YAN4-CLDS-AVE2（1–5、7）和 KH-TEST-YAN4-LRGS-AVE3（6）。截图写到 out/cs_*.png
import asyncio, json, sys, os, time
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8792/index.html'
CODE, BIG = 'TESTYAN4CLDSAVE2', 'TESTYAN4LRGSAVE3'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out')
fmt = lambda c: 'KH-' + '-'.join(c[i:i + 4] for i in range(0, 16, 4))
FAIL = []
def check(name, ok, info=''):
    print(('  ✓ ' if ok else '  ✗ ') + name + (('：' + str(info)) if info != '' else ''))
    if not ok: FAIL.append(name)
HIDE = '(h) => { Object.defineProperty(document, "hidden", { configurable: true, get: () => h }); Object.defineProperty(document, "visibilityState", { configurable: true, get: () => h ? "hidden" : "visible" }); document.dispatchEvent(new Event("visibilitychange")) }'

class Dev:
    def __init__(s, name): s.name, s.errs, s.rpc = name, [], []
    async def open(s, b, code=None, save=None, test=True, url=URL, route=None):
        s.ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True)
        if route: await s.ctx.route(route + '**', lambda r: r.fulfill(path=os.path.join(OUT, 'index.html'), content_type='text/html; charset=utf-8'))
        await s.ctx.add_init_script(('window.CS_TEST = 1; window.CS_FAST = 1; ' if test else '') + 'try { localStorage.setItem("kh_tut_field", "1"); localStorage.setItem("kh_tut_dg", "1") } catch (e) {}')
        s.pg = await s.ctx.new_page()
        s.pg.on('console', lambda m: s.errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None)
        s.pg.on('pageerror', lambda e: s.errs.append('PAGEERROR ' + str(e)))
        s.pg.on('request', lambda r: s.rpc.append((time.time(), r.url.split('/rpc/')[-1], len(r.post_data or ''))) if 'supabase.co' in r.url else None)
        await s.pg.goto(url); await s.pg.wait_for_timeout(250)
        if code:   # 预先放好测试码，并且当成「跟云上对过了」（seen = 库里现在最大的 id），免得上次测试留下的几份把这次的流程搅乱；CS.leaving 挡住刷新时 pagehide 的 saveGame 把放进去的存档盖掉
            await s.pg.evaluate('async ([c, sv]) => { let seen = 0; try { seen = csMaxId(await csCall("cs_list", { p_code: c })) } catch (e) {} CS.leaving = true; localStorage.setItem("kh_cloud", JSON.stringify({ code: c, seen })); if (sv) localStorage.setItem("kh_save_v2", sv) }', [code, save])
            await s.pg.reload()
        await s.pg.wait_for_timeout(300); return s
    async def ev(s, js, arg=None): return await (s.pg.evaluate(js, arg) if arg is not None else s.pg.evaluate(js))
    async def until(s, js, sec=15):
        t = time.time()
        while time.time() - t < sec:
            if await s.ev(js): return round(time.time() - t, 1)
            await s.pg.wait_for_timeout(200)
        return None
    def n(s, fn): return sum(1 for x in s.rpc if x[1] == fn)
    async def shot(s, nm): await s.pg.screenshot(path=os.path.join(OUT, nm))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        print('== 1. 甲有进度，自动上传 ==')
        A = await Dev('甲').open(b, CODE); await A.pg.wait_for_timeout(600); await A.until('!CS.checking && !CS.hold || !!CS.pend', 10)
        check('开游戏对过云上，没有要问的', await A.ev('SCREEN === "title" && !CS.hold'), await A.ev('SCREEN'))
        await A.ev("__dbg.mk('mage', 'human', 'seal', 1)"); await A.pg.wait_for_timeout(300)
        put0 = A.n('cs_put'); await A.ev("(() => { CH.name = '云中鹤'; CH.kills += 7; CH.xp += 150; CH.gold = 4321; saveGame() })()")
        dt = await A.until('csC().at > 0', 15); check('存档以后排队上传（CS_FAST：最快 1.5 秒、离上次至少 4 秒）', dt is not None, str(dt) + ' 秒')
        note = await A.ev('(() => { const e = document.getElementById("csnote"); return e && e.classList.contains("on") ? e.textContent : "" })()')
        check('第一次传成功弹一句', '云存档已开启' in note, note); await A.shot('cs_note.png')
        put = [x for x in A.rpc if x[1] == 'cs_put'][-1]; check('上传前先列了一下云上（cs_list），再 cs_put', A.n('cs_list') >= 2 and A.n('cs_put') == put0 + 1, '请求体 %d 字' % put[2])
        await A.ev('openMenu("set")'); await A.pg.wait_for_timeout(500); await A.shot('cs_set.png')
        check('设置里显示取回码', await A.ev('$("#cscode").textContent') == fmt(CODE), await A.ev('$("#cscode").textContent'))
        check('设置里显示上次上传', '自动上传中' in await A.ev('$("#csst").textContent'), await A.ev('$("#csst").textContent'))
        await A.ev('closeMenu()')

        print('== 2. 乙是一台新设备：输入取回码取回 ==')
        B = await Dev('乙').open(b); await B.pg.wait_for_timeout(900)
        check('新设备没有角色', await B.ev('SAVE.chars.length') == 0)
        await B.pg.tap('#tcloud'); await B.pg.wait_for_timeout(400); await B.shot('cs_title.png')
        await B.pg.fill('#csin', fmt(CODE).lower()); await B.pg.tap('#csfind')
        await B.pg.wait_for_selector('.csr', timeout=15000); await B.pg.wait_for_timeout(500); await B.shot('cs_list.png')
        rows = await B.ev('[...document.querySelectorAll(".csr")].map(e => e.innerText.replace(/\\s+/g, " "))')
        check('列表新的在上、标其他设备、有角色名等级', len(rows) >= 1 and '云中鹤' in rows[0] and '其他设备' in rows[0], rows[0] if rows else '')
        await B.pg.tap('.csr >> nth=0'); await B.pg.wait_for_timeout(500); await B.shot('cs_confirm.png')
        async with B.pg.expect_navigation(): await B.pg.tap('#pbtns .big')
        await B.pg.wait_for_timeout(1000); await B.until('!CS.checking && !CS.hold || !!CS.pend', 10)
        got = await B.ev('[SAVE.chars.map(c => c.name + ":" + c.gold).join(","), csC().code, SCREEN, CS.hold]')
        check('重新载入以后是甲的存档、记着同一个码、没再问', got[0] == '云中鹤:4321' and got[1] == CODE and got[2] == 'title' and not got[3], got)

        print('== 3. 乙玩一会儿上传；甲重开游戏要先问 ==')
        await B.pg.tap('#tgo'); await B.pg.wait_for_timeout(600)
        await B.ev('(() => { CH.gold = 77777; CH.lv = 11; CH.kills += 5; saveGame() })()')
        dt = await B.until('csC().at > 0', 15); check('乙传上去了', dt is not None, str(dt) + ' 秒')
        await A.pg.reload(); ok = await A.until('!!document.querySelector("#s-pop.on .cscmp")', 10)
        await A.pg.wait_for_timeout(400); await A.shot('cs_newer.png')
        check('甲开游戏弹「云上有更新的存档」', ok is not None and '更新' in await A.ev('$("#ptitle").textContent'), await A.ev('$("#ptitle").textContent'))
        put0 = A.n('cs_put'); await A.ev('saveGame()'); await A.pg.wait_for_timeout(6000)
        check('问完之前甲不上传（存了档、等了 6 秒）', A.n('cs_put') == put0 and await A.ev('CS.hold'))
        async with A.pg.expect_navigation(): await A.pg.tap('#pbtns .big')
        await A.pg.wait_for_timeout(1000); await A.until('!CS.checking && !CS.hold || !!CS.pend', 10)
        got = await A.ev('[SAVE.chars[0].gold, SCREEN, CS.hold, !!CS.pend]')
        check('甲「用云上的」→ 重新载入拿到乙的进度，不再问', got[0] == 77777 and got[1] == 'title' and not got[2], got)

        print('== 4. 甲放在后台，乙又玩了；甲切回来要问；甲选「用这台的」→ 一直开着的乙上传前先对、被问 ==')
        await A.pg.tap('#tgo'); await A.pg.wait_for_timeout(600)
        put0 = A.n('cs_put'); await A.ev(HIDE, True); await A.pg.wait_for_timeout(1500)
        check('甲没真玩，切后台不传（进度指纹没变）', A.n('cs_put') == put0)
        await B.ev('(() => { CH.gold = 88888; CH.lv = 12; CH.kills += 3; saveGame() })()'); at0 = await B.ev('csC().at')
        dt = await B.until('csC().at > %d' % at0, 15); check('乙又传了一份', dt is not None, str(dt) + ' 秒')
        await A.ev(HIDE, False); ok = await A.until('!!document.querySelector("#s-pop.on .cscmp")', 10)
        check('甲切回前台，对云上发现乙新传的，先问', ok is not None)
        await A.pg.wait_for_timeout(300); put0 = A.n('cs_put'); await A.pg.tap('#pbtns .btn'); dt = await A.until('CS.busy === false && csC().at > 0 && !CS.hold', 8); await A.pg.wait_for_timeout(1500)
        check('甲「用这台的」→ 回到原来的画面、马上传一份', A.n('cs_put') == put0 + 1 and await A.ev('SCREEN') == 'city' and await A.ev('SAVE.chars[0].gold') == 77777, [A.n('cs_put') - put0, await A.ev('SCREEN')])
        await B.ev('(() => { CH.gold = 99999; CH.lv = 13; CH.kills += 1; saveGame() })()'); put0 = B.n('cs_put')
        ok = await B.until('!!document.querySelector("#s-pop.on .cscmp")', 12)
        check('乙一直开着，再存档时上传前先对 → 发现甲新传的，先问、不传', ok is not None and B.n('cs_put') == put0, await B.ev('CS.pend && [CS.pend.id, CS.pend.dev, CS.pend.meta.name]'))
        await B.pg.wait_for_timeout(300)
        async with B.pg.expect_navigation(): await B.pg.tap('#pbtns .big')
        await B.pg.wait_for_timeout(1200); got = await B.ev('[SAVE.chars.map(c => c.gold).join(","), SCREEN, location.href, csC()]'); check('乙用云上的 → 拿到甲的', got[0] == '77777', got)

        print('== 5. 甲真玩了一下就切后台：马上补传 ==')
        await A.ev('(() => { CH.gold += 1; CH.kills += 1; saveGame() })()'); put0 = A.n('cs_put'); t0 = time.time(); await A.ev(HIDE, True)
        while A.n('cs_put') == put0 and time.time() - t0 < 5: await A.pg.wait_for_timeout(50)
        check('切后台立刻补传（不等排队的 1.5–4 秒）', A.n('cs_put') == put0 + 1 and time.time() - t0 < 1.2, '%.2f 秒' % (time.time() - t0))
        await A.ev(HIDE, False)
        await B.pg.tap('#tgo'); await B.pg.wait_for_timeout(600); await B.ev('openMenu("set")'); await B.pg.wait_for_timeout(300)
        await B.pg.fill('#csin', fmt(CODE)); await B.pg.tap('#csfind'); await B.pg.wait_for_selector('.csr', timeout=15000); await B.pg.wait_for_timeout(500); await B.shot('cs_list2.png')
        rows = await B.ev('[...document.querySelectorAll(".csr")].map(e => e.innerText.replace(/\\s+/g, " "))')
        check('从设置里取回：列表里这台传的标「这台」、别的标「其他设备」', any('这台' in r for r in rows) and any('其他设备' in r for r in rows), ' | '.join(rows[:4]))
        await B.pg.tap('#pbtns .btn'); await B.pg.wait_for_timeout(400); check('返回回到设置页', await B.ev('SCREEN') == 'menu' and await B.ev('!!document.querySelector("#mbody #csbox")'))

        print('== 6. 大存档压缩后能存能取 ==')
        big = json.load(open(os.path.join(OUT, 'big_save.json'), encoding='utf8')); big['t'] = int(time.time() * 1000); bigs = json.dumps(big, ensure_ascii=False, separators=(',', ':'))
        C = await Dev('丙').open(b, BIG, bigs); dt = await C.until('csC().at > 0', 20)
        put = [x for x in C.rpc if x[1] == 'cs_put']
        check('丙把大存档传上去了', dt is not None and len(put) == 1, '存档 JSON %d 字 → 请求体 %d 字' % (len(bigs), put[-1][2] if put else 0))
        D = await Dev('丁').open(b); await D.pg.wait_for_timeout(700)
        await D.pg.tap('#tcloud'); await D.pg.wait_for_timeout(300); await D.pg.fill('#csin', fmt(BIG)); await D.pg.tap('#csfind'); await D.pg.wait_for_selector('.csr', timeout=15000)
        await D.pg.tap('.csr >> nth=0'); await D.pg.wait_for_timeout(300)
        async with D.pg.expect_navigation(): await D.pg.tap('#pbtns .big')
        await D.pg.wait_for_timeout(1500)
        cs = json.loads(await C.ev('JSON.stringify({ chars: SAVE.chars, soc: SAVE.soc })'))      # 跟丙页面里的比（读档时 talFix 之类会补字段，两边都补过）
        same = await D.ev('(o) => JSON.stringify(SAVE.chars) === JSON.stringify(o.chars) && JSON.stringify(SAVE.soc) === JSON.stringify(o.soc)', cs)
        check('丁取回的大存档跟丙的一字不差（4 个角色、公会、频道）', same, await D.ev('SAVE.chars.map(c => c.name + " " + c.lv + "级 公会" + (c.guild ? c.guild.mem.length : 0) + "人").join("，")'))

        print('== 7. 本机地址没设 CS_TEST、claude 的页面、file:// 都不连库 ==')
        for nm, kw in [('本机地址', dict(test=False)), ('claude 的页面', dict(test=True, url='https://kaihuang-test.claudeusercontent.com/index.html', route='https://kaihuang-test.claudeusercontent.com/')), ('file://', dict(test=False, url='file://' + os.path.abspath(os.path.join(OUT, 'index.html'))))]:
            E = await Dev(nm).open(b, **kw); await E.ev("__dbg.mk('warrior', 'human', 'seal', 1)"); await E.ev('(() => { CH.kills += 9; saveGame() })()'); await E.pg.wait_for_timeout(3000)
            await E.ev('openMenu("set")'); await E.pg.wait_for_timeout(200)
            check(nm + '：没有连库', len(E.rpc) == 0, await E.ev('$("#csst").textContent'))
            if nm == 'claude 的页面': await E.shot('cs_claude.png')
            await E.ctx.close()

        errs = A.errs + B.errs + C.errs + D.errs
        check('页面没有报错', not errs, errs[:3])
        await b.close()
    print('== 全部通过 ==' if not FAIL else '== 没过：' + '、'.join(FAIL) + ' ==')
    sys.exit(1 if FAIL else 0)
asyncio.run(main())

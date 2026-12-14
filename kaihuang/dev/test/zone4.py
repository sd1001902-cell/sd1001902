# 第四张野外地图「涿鹿之野」、两道副本门、40 级试玩进团本的检查（真点真截图）。先起本地服务，再：python3 test/zone4.py [网址]
#   35 级出城弹四张图 → 进涿鹿之野 → 拔残旗 → 望海崖跟前「进入 流波海墟」、「鲲」任务指向门 → 38 级探路到断戟门（还封着）→ 大地图
#   → 七片区域各截一张 → 东海崖自动打 2 分钟 → 三只精英各打一场 → 建角色页点 40 → 选副本里团本「幽都狱」能点、真进得去
import asyncio, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8770/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        ev = lambda js: pg.evaluate(js); shot = lambda n: pg.screenshot(path='out/zone4_' + n + '.png')
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await ev("localStorage.clear(); __dbg.mkLv('mage','human','seal',35)"); await pg.wait_for_timeout(400)
        print('35 级主城的出城牌子：', await ev("document.querySelector('#sp-gate').textContent"))
        await pg.tap('#sp-gate'); await pg.wait_for_timeout(600); await shot('pick4'); print('点出城 → 弹出几张图：', await ev("document.querySelectorAll('.zc').length"), '｜标了「合适」的：', await ev("document.querySelector('.zc.on b').textContent"), '｜牌子宽', await ev("Math.round(document.querySelector('.zc').getBoundingClientRect().width)"), '｜弹窗宽', await ev("Math.round(document.querySelector('#s-pop .pop').getBoundingClientRect().width)"))
        await pg.tap('.zc[data-z=zhuolu]'); await pg.wait_for_timeout(900); await shot('camp')
        print('进了：', await ev("JSON.stringify([__dbg.G.zone.n, SCENE.key, SCENE.props.length + ' 件景物', __dbg.G.npcs.map(n => n.n + n.mark), __dbg.G.units.filter(u => u.team === 1).length + ' 只怪'])"))
        await ev("delete __dbg.CH.qd.z6; qAccept(__dbg.CH, 'z6'); hudMeta()"); print('接了「残旗」：指引指向', await ev("JSON.stringify(HUD.mark)"), '地上', await ev("__dbg.G.relics.length"), '面')
        for x, y in [(-1040, 220), (-820, -60), (-1120, 40), (-720, 190), (-940, 330), (-980, -120)]: await ev("__dbg.tp(%d,%d)" % (x, y)); await pg.wait_for_timeout(450)
        await shot('flag'); print('拔完：', await ev("JSON.stringify([__dbg.CH.q.z6.n, HUD.track.map(t => t.txt)])"))
        await ev("delete __dbg.CH.qd.z8; qAccept(__dbg.CH, 'z8'); hudMeta(); __dbg.tp(1420, 300)"); await pg.wait_for_timeout(700); await shot('seagate')
        print('望海崖跟前：', await ev("JSON.stringify([__dbg.S.ctx, HUD.mark, ZONE.gate, HUD.track.map(t => t.txt)])"), '（应该是「进入 流波海墟」，鲲的任务指向门）')
        await ev("__dbg.lv(38); __dbg.CH.qd.z12 = 1; qAccept(__dbg.CH, 'z14'); hudMeta(); __dbg.tp(20, -860)"); await pg.wait_for_timeout(700); await shot('gate5'); print('走到断戟门：', await ev("JSON.stringify([__dbg.CH.q.z14.n, HUD.track.map(t => t.txt), __dbg.S.ctx])"), '（第五个小副本没做好时应该是「断戟门 · 还封着」）')
        await ev("HUD.mapBig = true"); await pg.wait_for_timeout(300); await shot('map'); await ev("HUD.mapBig = false")
        for aid in ['warW', 'trench', 'drum', 'coast', 'mound', 'fort']:
            await ev("(() => { const A = ZONE.areas.find(a => a.id === '%s'); __dbg.tp(A.x, A.y + A.r * .6) })()" % aid); await pg.wait_for_timeout(500); await shot(aid)
        await ev("__dbg.lv(34); __dbg.tp(880, 380); __dbg.auto(1)"); r = await ev("(() => { const k0 = __dbg.CH.kills; __dbg.ff(120); return [__dbg.CH.kills - k0, __dbg.CH.lv, Math.round(__dbg.G.player.hp / __dbg.G.player.hpMax * 100)] })()"); print('东海崖自动打 2 分钟：杀了', r[0], '只，', r[1], '级，剩血', r[2], '%')
        for mob, lv in [('e_shukui', 32), ('e_heyu', 35), ('e_mafu', 38)]:
            r = await ev("(() => { const e0 = ZONE.elites.find(e => e.mob === '%s'); __dbg.lv(%d); __dbg.CH.pot = 10; for (let go = true; go;) { go = false; for (const tr of TREE[__dbg.CH.cls]) for (const t of tr.t) if (!go && talAdd(__dbg.CH, t.id)) go = true } __dbg.zone('zhuolu'); __dbg.tp(e0.x + 140, e0.y); __dbg.auto(1); __dbg.G.autoOpt.r = 1e6; const E = __dbg.G.units.find(u => u.mob === '%s'); __dbg.G.player.pick = E.id; let t = 0; while (E.alive && t < 120) { __dbg.ff(1); t++; if (!__dbg.G.player.pick) __dbg.G.player.pick = E.id } return [MOB['%s'].n, t + ' 秒', E.alive ? '没打死' : '打死了', __dbg.CH.bag.map(id => ITEM[id].n).filter(n => n.indexOf(MOB['%s'].n) >= 0)] })()" % (mob, lv, mob, mob, mob)); print('精英', r)
        # —— 建角色页：点 40 → 能进团本 ——
        await ev("__dbg.auto(0); __dbg.city(); toTitle(); SAVE.chars = []; saveGame(); openCreate()"); await pg.wait_for_timeout(500)
        print('试玩牌子：', await ev("[...document.querySelectorAll('#ctlv button')].map(b => b.textContent).join(' / ')"))
        await pg.tap('#ctlv button[data-lv="40"]'); await pg.wait_for_timeout(400); await shot('create40')
        await pg.tap('#cok'); await pg.wait_for_timeout(700)
        print('点 40 建出来的：', await ev("(() => { const c = __dbg.CH, dz = z => QUEST.filter(Q => qZone(Q) === z && c.qd[Q.id]).length + '/' + QUEST.filter(Q => qZone(Q) === z).length; return JSON.stringify([c.lv + ' 级', ZONE_LIST.map(z => ZONES[z].n + ' ' + dz(z)).join('，'), 'qfix ' + c.qfix, ITEM[c.eq.chest].n + ' 装等 ' + ITEM[c.eq.chest].il, ITEM[c.eq.trinket].n]) })()"))
        await pg.tap('#sp-dg'); await pg.wait_for_timeout(600); await shot('dgpick40')
        print('选副本：', await ev("[...document.querySelectorAll('#pbody .dgc')].map(b => b.dataset.id + (b.classList.contains('lock') ? '（锁着）' : '')).join(' / ')"))
        await pg.tap('#pbody .dgc[data-id=youdu]'); await pg.wait_for_timeout(1500); await shot('raid40')
        print('点团本：', await ev("JSON.stringify([__dbg.S.SCREEN, __dbg.G && __dbg.G.kind, __dbg.G && __dbg.G.dgId, __dbg.G && __dbg.G.party.length + ' 个人'])"), '（应该进了 youdu、10 个人）')
        for e in errs[:10]: print('ERR>', e[:300])
        print('全程没有报错' if not errs else '有 %d 条报错' % len(errs)); await b.close()
asyncio.run(main())

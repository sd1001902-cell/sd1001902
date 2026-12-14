# 第二、三张野外地图（青岚泽、幽都山）和出城选图的检查（真点真截图）。先起本地服务，再：python3 test/zone2.py [网址]
#   青岚泽：出城选图 → 进青岚泽 → 营地的人和任务指引 → 捡灵芝 → 探路到古祭坛 → 大地图 → 自动打怪 → 三只精英各打一场（按等级点上天赋）→ 低等级角色出城不弹选图
#   凶水泽的门：20 级在古祭坛跟前出「进入 凶水泽」、接「九婴」任务指向祭坛
#   幽都山：25 级出城弹三张图 → 进幽都山 → 采雪莲 → 探路到黑水之门（跟前出「进入 黑水玄宫」）→ 七片区域各截一张 → 自动打怪 → 三只精英各打一场
#   建角色页的试玩牌子：点 20 → 创建 → 20 级、荒原和青岚泽的任务算做完、青岚泽的九婴和幽都山的没做
import asyncio, json, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8770/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        ev = lambda js: pg.evaluate(js); shot = lambda n: pg.screenshot(path='out/zone2_' + n + '.png')
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await ev("localStorage.clear(); __dbg.mkLv('mage','qingqiu','star',13)"); await pg.wait_for_timeout(400)
        print('主城的出城牌子：', await ev("document.querySelector('#sp-gate').textContent"))
        await pg.tap('#sp-gate'); await pg.wait_for_timeout(500); await shot('pick'); print('点出城 → 弹出几张图：', await ev("document.querySelectorAll('.zc').length"), '｜标了「合适」的：', await ev("document.querySelector('.zc.on b').textContent"))
        await pg.tap('.zc[data-z=marsh]'); await pg.wait_for_timeout(800); await shot('camp')
        print('进了：', await ev("JSON.stringify([__dbg.G.zone.n, SCENE.key, __dbg.G.npcs.map(n => n.n + n.mark), __dbg.G.units.filter(u => u.team === 1).length + ' 只怪'])"))
        await ev("qAccept(__dbg.CH, 'm7'); hudMeta()"); print('接了「灵芝」：指引指向', await ev("JSON.stringify(HUD.mark)"), '地上', await ev("__dbg.G.relics.length"), '朵')
        for x, y in [(-1010, 150), (-790, -110), (-1080, -60), (-700, 110), (-900, 250), (-960, -220)]: await ev("__dbg.tp(%d,%d)" % (x, y)); await pg.wait_for_timeout(450)
        await shot('herb'); print('捡完：', await ev("JSON.stringify([__dbg.CH.q.m7.n, HUD.track.map(t => t.txt), HUD.mark])"))
        await ev("__dbg.lv(18); __dbg.CH.qd.m11 = 1; qAccept(__dbg.CH, 'm13'); hudMeta(); __dbg.tp(20, -1020)"); await pg.wait_for_timeout(600); await shot('altar'); print('走到古祭坛：', await ev("JSON.stringify([__dbg.CH.q.m13.n, HUD.track.map(t => t.txt)])"))
        await ev("HUD.mapBig = true"); await pg.wait_for_timeout(300); await shot('bigmap'); await ev("HUD.mapBig = false")
        await ev("__dbg.lv(11); __dbg.tp(0, 520); __dbg.auto(1)"); r = await ev("(() => { const k0 = __dbg.CH.kills; __dbg.ff(120); return [__dbg.CH.kills - k0, __dbg.CH.lv, Math.round(__dbg.G.player.hp / __dbg.G.player.hpMax * 100)] })()"); print('浅滩自动打 2 分钟：杀了', r[0], '只，', r[1], '级，剩血', r[2], '%')
        for mob, lv in [('panmu', 12), ('baisuo', 15), ('zhenyuan', 18)]:
            r = await ev("(() => { const e0 = ZONE.elites.find(e => e.mob === '%s'); __dbg.lv(%d); __dbg.CH.pot = 10; for (let go = true; go;) { go = false; for (const tr of TREE[__dbg.CH.cls]) for (const t of tr.t) if (!go && talAdd(__dbg.CH, t.id)) go = true } __dbg.zone('marsh'); __dbg.tp(e0.x + 140, e0.y); __dbg.auto(1); __dbg.G.autoOpt.r = 1e6; const E = __dbg.G.units.find(u => u.mob === '%s'); __dbg.G.player.pick = E.id; let t = 0; while (E.alive && t < 120) { __dbg.ff(1); t++; if (!__dbg.G.player.pick) __dbg.G.player.pick = E.id } return [MOB['%s'].n, t, E.alive ? '没打死' : '打死了', __dbg.CH.bag.map(id => ITEM[id].n).filter(n => n.indexOf(MOB['%s'].n) >= 0)] })()" % (mob, lv, mob, mob, mob)); print('精英', r)
        await ev("__dbg.auto(0); __dbg.mkLv('rogue','zhong','star',6)"); await pg.wait_for_timeout(300); await pg.tap('#sp-gate'); await pg.wait_for_timeout(600); print('6 级角色出城：', await ev("JSON.stringify([__dbg.S.SCREEN, __dbg.G.zone.n, SCENE.key])"), '（应该直接进陨星荒原）')
        await shot('wastes')
        # —— 凶水泽的门（青岚泽北边的古祭坛） ——
        await ev("__dbg.mkLv('priest','human','seal',20); __dbg.zone('marsh'); qAccept(__dbg.CH, 'm14'); hudMeta(); __dbg.tp(20, -1030)"); await pg.wait_for_timeout(700); await shot('xiong_gate')
        print('青岚泽古祭坛跟前：', await ev("JSON.stringify([__dbg.S.ctx, HUD.mark, ZONE.gate, HUD.track.map(t => t.txt)])"), '（应该是「进入 凶水泽」，九婴任务指向门）')
        # —— 幽都山 ——
        await ev("__dbg.auto(0); __dbg.mkLv('hunter','human','seal',25)"); await pg.wait_for_timeout(400)
        print('25 级主城的出城牌子：', await ev("document.querySelector('#sp-gate').textContent"))
        await pg.tap('#sp-gate'); await pg.wait_for_timeout(600); await shot('pick3'); print('点出城 → 弹出几张图：', await ev("document.querySelectorAll('.zc').length"), '｜标了「合适」的：', await ev("document.querySelector('.zc.on b').textContent"), '｜牌子宽', await ev("Math.round(document.querySelector('.zc').getBoundingClientRect().width)"), '｜弹窗宽', await ev("Math.round(document.querySelector('#s-pop .pop').getBoundingClientRect().width)"))
        await pg.tap('.zc[data-z=youshan]'); await pg.wait_for_timeout(900); await shot('youdu_camp')
        print('进了：', await ev("JSON.stringify([__dbg.G.zone.n, SCENE.key, SCENE.props.length + ' 件景物', __dbg.G.npcs.map(n => n.n + n.mark), __dbg.G.units.filter(u => u.team === 1).length + ' 只怪'])"))
        await ev("delete __dbg.CH.qd.y6; qAccept(__dbg.CH, 'y6'); hudMeta()"); print('接了「雪莲」：指引指向', await ev("JSON.stringify(HUD.mark)"), '地上', await ev("__dbg.G.relics.length"), '朵')
        for x, y in [(-1010, 150), (-780, -120), (-1090, -40), (-700, 120), (-900, 260), (-960, -210)]: await ev("__dbg.tp(%d,%d)" % (x, y)); await pg.wait_for_timeout(450)
        await shot('lotus'); print('采完：', await ev("JSON.stringify([__dbg.CH.q.y6.n, HUD.track.map(t => t.txt)])"))
        await ev("__dbg.lv(26); __dbg.CH.qd.y10 = 1; qAccept(__dbg.CH, 'y13'); hudMeta(); __dbg.tp(20, -900)"); await pg.wait_for_timeout(700); await shot('ydoor'); print('走到黑水之门：', await ev("JSON.stringify([__dbg.CH.q.y13.n, HUD.track.map(t => t.txt), __dbg.S.ctx])"))
        await ev("HUD.mapBig = true"); await pg.wait_for_timeout(300); await shot('youdu_map'); await ev("HUD.mapBig = false")
        for aid in ['snowW', 'black', 'pine', 'fire', 'hive', 'leop']:
            await ev("(() => { const A = ZONE.areas.find(a => a.id === '%s'); __dbg.tp(A.x, A.y + A.r * .6) })()" % aid); await pg.wait_for_timeout(500); await shot('youdu_' + aid)
        await ev("__dbg.lv(24); __dbg.tp(880, 260); __dbg.auto(1)"); r = await ev("(() => { const k0 = __dbg.CH.kills; __dbg.ff(120); return [__dbg.CH.kills - k0, __dbg.CH.lv, Math.round(__dbg.G.player.hp / __dbg.G.player.hpMax * 100)] })()"); print('地火谷自动打 2 分钟：杀了', r[0], '只，', r[1], '级，剩血', r[2], '%')
        for mob, lv in [('baishou', 22), ('wulie', 25), ('fengjun', 28)]:
            r = await ev("(() => { const e0 = ZONE.elites.find(e => e.mob === '%s'); __dbg.lv(%d); __dbg.CH.pot = 10; for (let go = true; go;) { go = false; for (const tr of TREE[__dbg.CH.cls]) for (const t of tr.t) if (!go && talAdd(__dbg.CH, t.id)) go = true } __dbg.zone('youshan'); __dbg.tp(e0.x + 140, e0.y); __dbg.auto(1); __dbg.G.autoOpt.r = 1e6; const E = __dbg.G.units.find(u => u.mob === '%s'); __dbg.G.player.pick = E.id; let t = 0; while (E.alive && t < 120) { __dbg.ff(1); t++; if (!__dbg.G.player.pick) __dbg.G.player.pick = E.id } return [MOB['%s'].n, t + ' 秒', E.alive ? '没打死' : '打死了', __dbg.CH.bag.map(id => ITEM[id].n).filter(n => n.indexOf(MOB['%s'].n) >= 0)] })()" % (mob, lv, mob, mob, mob)); print('精英', r)
        # —— 建角色页：试玩牌子 ——
        await ev("__dbg.auto(0); __dbg.city(); toTitle(); SAVE.chars = []; saveGame(); openCreate()"); await pg.wait_for_timeout(500)
        print('试玩牌子：', await ev("[...document.querySelectorAll('#ctlv button')].map(b => b.textContent).join(' / ')"))
        await pg.tap('#ctlv button[data-lv=\"20\"]'); await pg.wait_for_timeout(400); await shot('create20')
        await pg.tap('#cok'); await pg.wait_for_timeout(700)
        print('点 20 建出来的：', await ev("(() => { const c = __dbg.CH, dz = z => QUEST.filter(Q => qZone(Q) === z && c.qd[Q.id]).length + '/' + QUEST.filter(Q => qZone(Q) === z).length; return JSON.stringify([c.lv + ' 级', '荒原 ' + dz('wastes'), '青岚泽 ' + dz('marsh'), '幽都山 ' + dz('youshan'), '九婴 ' + (c.qd.m14 ? '做完' : '没做'), 'qfix ' + c.qfix, ITEM[c.eq.chest].n, ITEM[c.eq.trinket].n]) })()"), '（应该是 20 级、荒原 11/12、青岚泽 13/14、幽都山 0/14）')
        for e in errs[:10]: print('ERR>', e[:300])
        print('全程没有报错' if not errs else '有 %d 条报错' % len(errs)); await b.close()
asyncio.run(main())

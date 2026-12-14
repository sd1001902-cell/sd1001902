# 第二张野外地图「青岚泽」和出城选图的检查（真点真截图）。先起本地服务，再：python3 test/zone2.py [网址]
#   出城选图 → 进青岚泽 → 营地的人和任务指引 → 捡灵芝 → 探路到古祭坛 → 大地图 → 自动打怪 → 三只精英各打一场（按等级点上天赋）→ 低等级角色出城不弹选图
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
        for e in errs[:10]: print('ERR>', e[:300])
        print('全程没有报错' if not errs else '有 %d 条报错' % len(errs)); await b.close()
asyncio.run(main())

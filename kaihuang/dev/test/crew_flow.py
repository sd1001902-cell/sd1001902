# 真触摸走一遍：进副本 → 队友带着水平打一关 → 点左边队友的格子出小卡 → 踢出 → 招人的牌 → 点一个人，他从入口跑进来 → 伤害统计表翻到「失误」页 → 团本里也点一下格子
# 用法：python3 test/crew_flow.py [网址]；截图在 out/z_*.png
import asyncio, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8790/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        ev = lambda js: pg.evaluate(js)
        await pg.goto(URL); await pg.wait_for_timeout(500); await ev('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(500)
        await ev("__dbg.mk('mage','human','seal',1)"); await pg.wait_for_timeout(400)
        await ev("__dbg.dg('ruins')"); await pg.wait_for_timeout(600)
        crew = await ev("JSON.stringify(__dbg.G.party.map(u => [u.name, u.cls, u.kind, u.skill]))"); print('进副本，队伍：', crew)
        print('存档里的固定队：', await ev("JSON.stringify(__dbg.CH.crew.map(m => [m.n, m.c, m.x, m.src]))"))
        # 让队友都「经常犯错」，打完第二关（凶猿），攒一点失误
        await ev("(()=>{const G=__dbg.G;G.party.forEach((u,i)=>{if(u.kind==='bot')u.skill=[.15,.6,.2,.3,.25][i%5]});setAuto(true);__dbg.stage(1)})()"); await pg.wait_for_timeout(300)
        r = await ev("(()=>{const G=__dbg.G;for(let s=0;s<3;s++){let n=0;while(!G.cleared&&G.state!=='done'&&n++<30*300){tickG(G);metaEvents();drainEvents(G);if(G.state==='wipe'){retryStage(G);G.ev.length=0;afterStage()}}if(s<2){nextStage(G);G.ev.length=0;afterStage()}}PEND=null;return [G.cleared,G.state,Math.round(G.t),G.party.map(u=>u.name+':'+JSON.stringify(u.mis||{})).join(' | ')]})()")
        print('打完凶猿、晶廊、诸怀：', r)
        await ev("setAuto(false)"); await pg.wait_for_timeout(1200); await pg.screenshot(path='out/z_after.png')
        # 点第四个格子（电脑队友）
        k = await ev('innerWidth / LW'); import json
        bi = await ev("(()=>{const G=__dbg.G;let b=0,bs=-1;G.party.forEach((u,i)=>{if(u.kind==='bot'){const s=crewScore(u,G);if(s>bs){bs=s;b=i}}});return b})()")      # 挑这一关犯错最多的那个人
        f = json.loads(await ev('JSON.stringify(HUD.frames[%d])' % bi))
        tgt = await ev('__dbg.G.party[%d].name' % bi); await pg.touchscreen.tap((f['x'] + f['w'] / 2) * k, (f['y'] + f['h'] / 2) * k); await pg.wait_for_timeout(500)
        print('点格子 →', await ev('__dbg.S.SCREEN'), '｜小卡：', (await pg.inner_text('#pbody')).replace('\n', ' '))
        await pg.screenshot(path='out/z_card.png')
        await pg.tap('#pbtns .big'); await pg.wait_for_timeout(500)
        print('踢出', tgt, '→', await ev('__dbg.S.SCREEN'), await pg.inner_text('#ptitle'), '｜', (await pg.inner_text('#pbody')).replace('\n', ' '))
        await pg.screenshot(path='out/z_recruit.png')
        await pg.tap('#pbtns .btn'); await pg.wait_for_timeout(400); print('换一批 →', (await pg.inner_text('#pbody')).replace('\n', ' ')[:120])
        box = await pg.query_selector('#pbody .zr'); bb = await box.bounding_box(); await pg.touchscreen.tap(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.wait_for_timeout(300)
        u = await ev("(()=>{const u=__dbg.G.party["+str(bi)+"];return [u.name,u.cls,u.skill,Math.round(u.x),Math.round(u.y),!!u.ai.walkIn,__dbg.S.SCREEN,__dbg.CH.crew.map(m=>m.n).join('、'),JSON.stringify(__dbg.CH.crewMem)]})()")
        print('招来的人：', u)
        await pg.wait_for_timeout(900); await pg.screenshot(path='out/z_walkin.png')
        await pg.wait_for_timeout(2500); print('跑到了吗：', await ev("(()=>{const u=__dbg.G.party["+str(bi)+"];return [Math.round(u.x),Math.round(u.y),!!u.ai.walkIn]})()"))
        # 伤害统计表翻到第四页「失误」：表头是四个页签（这关 / 全程 / 治疗 / 失误，52_meter.js），点最右边那个
        m = json.loads(await ev('JSON.stringify(HUD.meterBox)')); await pg.touchscreen.tap((m['x'] + 4 + (m['w'] - 8) / 4 * 3.5) * k, (m['y'] + 8) * k); await pg.wait_for_timeout(250)
        print('统计表这一页：', await ev('HUD.meter'), '（3 = 失误）'); await pg.screenshot(path='out/z_meter.png')
        # 头顶的话
        await ev("(()=>{const G=__dbg.G;crewSay(G.party[1],'die',1);crewSay(G.party[4],'hit',1)})()"); await pg.wait_for_timeout(300); await pg.screenshot(path='out/z_say.png')
        # 打着的时候点格子：还是指定治疗目标，不出小卡
        await ev("(()=>{const G=__dbg.G;nextStage(G);G.ev.length=0;afterStage();for(let i=0;i<30*4;i++){tickG(G)}})()"); await pg.wait_for_timeout(200)
        fight = await ev('skFight(__dbg.G)'); f = json.loads(await ev('JSON.stringify(HUD.frames[2])')); await pg.touchscreen.tap((f['x'] + f['w'] / 2) * k, (f['y'] + f['h'] / 2) * k); await pg.wait_for_timeout(300)
        print('打着的时候点格子：在打吗', fight, '→', await ev('__dbg.S.SCREEN'), '治疗目标', await ev('__dbg.G.player.ftarget') == await ev('__dbg.G.party[2].id'))
        # 团本：十个人的小格，也能点
        await ev('__dbg.raid(40)'); await pg.wait_for_timeout(800)
        print('团本队伍：', await ev("__dbg.G.party.map(u=>u.name+'('+u.cls[0]+(u.skill!==undefined?u.skill:'')+')').join(' ')"))
        f = json.loads(await ev('JSON.stringify(HUD.frames[6])')); await pg.touchscreen.tap((f['x'] + f['w'] / 2) * k, (f['y'] + f['h'] / 2) * k); await pg.wait_for_timeout(500)
        print('团本点格子 →', await ev('__dbg.S.SCREEN'), (await pg.inner_text('#pbody')).replace('\n', ' ')[:80]); await pg.screenshot(path='out/z_raid_card.png')
        await pg.tap('#pbtns .big'); await pg.wait_for_timeout(400); await pg.screenshot(path='out/z_raid_recruit.png')
        box = await pg.query_selector('#pbody .zr'); bb = await box.bounding_box(); await pg.touchscreen.tap(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.wait_for_timeout(1200)
        print('团本招人以后：', await ev('__dbg.S.SCREEN'), await ev("__dbg.G.party[6].name"), '｜G.tanks 还对得上：', await ev("__dbg.G.tanks.every(u=>__dbg.G.party.indexOf(u)>=0)"))
        await pg.screenshot(path='out/z_raid_walkin.png')
        # 存档刷新后固定队还在
        await ev('saveGame()'); await pg.reload(); await pg.wait_for_timeout(600); await pg.tap('#tgo'); await pg.wait_for_timeout(500)
        print('刷新后固定队：', await ev("__dbg.CH.crew.map(m=>m.n).join('、')"), '｜记性：', await ev("JSON.stringify(__dbg.CH.crewMem)"))
        for e in errs[:10]: print('ERR>', e[:400])
        if not errs: print('全程没有报错')
        await b.close()
asyncio.run(main())

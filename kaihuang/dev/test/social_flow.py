# 活人感的真触摸流程：聊天（点短语、自己打字、有人接话）→ 建公会（起名、选会徽）→ 收人、拒人 → 把日期往后拨几天看成员涨级和新申请
#   → 从主城进副本看队友是不是公会成员 → 打完公会频道里有人说话 → 野外点聊天气泡 → 主城点走动的人看资料卡 → 踢人 → 刷新后名单不变脸 → 量帧时间
# 用法：python3 test/social_flow.py [网址]
import asyncio, json, sys
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8770/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, has_touch=True)
        pg = await ctx.new_page(); errs = []; bad = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        ev = lambda js: pg.evaluate(js)
        def ok(name, cond, extra=''):
            print(('  好 ' if cond else '  ✗ ') + name + ('：' + str(extra) if extra != '' else ''))
            if not cond: bad.append(name)
        await pg.goto(URL); await pg.wait_for_timeout(500); await ev('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(500)
        await ev('__dbg.mk("priest","zhong","star",1); __soc.at(21.1)'); await pg.wait_for_timeout(800)
        print('名单', await ev('__soc.W.P.length'), '人；东土现在在线', await ev('__soc.online()'), '人；世界频道已有', await ev('__soc.W.log.star.length'), '条')
        # —— 聊天 ——
        await pg.tap('#cbar .socb'); await pg.wait_for_timeout(500); ok('点「聊天」打开世界频道', await ev('__dbg.S.SCREEN') == 'soc')
        await pg.tap('.sq button'); await pg.wait_for_timeout(300); me = await ev('__soc.W.log.star.filter(m=>m.s===-1).map(m=>m.x)'); ok('点短语发出去', len(me) == 1, me)
        await ev('__soc.fast(1)'); r = await ev('(()=>{const L=__soc.W.log.star,i=L.findIndex(m=>m.s===-1);return L.slice(i+1).filter(m=>m.s>=0).map(m=>__soc.W.P[m.s].n+"："+m.x)})()'); print('  「大家好」之后一分钟里频道里的话：', r[:4])
        await pg.fill('#sin', '凶水泽几级能进'); await pg.press('#sin', 'Enter'); await pg.wait_for_timeout(200); await ev('__soc.fast(1)')
        r = await ev('(()=>{const L=__soc.W.log.star,i=L.map(m=>m.x).lastIndexOf("凶水泽几级能进");return L.slice(i+1).filter(m=>m.s>=0).map(m=>__soc.W.P[m.s].n+"："+m.x)})()'); ok('自己打字问「凶水泽几级能进」有人答（也可能没人理）', True, r[:3])
        # —— 建公会 ——
        await pg.tap('#stabs .tab[data-k="g"]'); await pg.wait_for_timeout(300); await pg.tap('.gembs button:nth-child(4)'); await pg.tap('.gcols button:nth-child(2)'); await pg.fill('#gname', '扶摇会'); await pg.tap('#gmk'); await pg.wait_for_timeout(400)
        g = await ev('JSON.stringify([CH.guild.n, CH.guild.e, CH.guild.c, CH.guild.app.list.length])'); ok('建公会（名字、会徽、底色、今天的申请人数）', json.loads(g)[0] == '扶摇会', g)
        await pg.screenshot(path='out/sf_guild0.png')
        await pg.tap('#gapp'); await pg.wait_for_timeout(400); await pg.screenshot(path='out/sf_apply.png'); n0 = await ev('CH.guild.app.list.length')
        await pg.tap('.gapp [data-acc]'); await pg.wait_for_timeout(300); await pg.tap('.gapp [data-rej]'); await pg.wait_for_timeout(300)
        ok('同意一个、拒绝一个', await ev('CH.guild.mem.length') == 1 and await ev('Object.keys(CH.guild.rej).length') == 1 and await ev('CH.guild.app.list.length') == n0 - 2, await ev('JSON.stringify([CH.guild.mem.length, Object.keys(CH.guild.rej).length, CH.guild.app.list.length])'))
        await ev('__soc.acceptAll(); __soc.fast(1)'); await pg.tap('#gback'); await pg.wait_for_timeout(300)
        lv0 = json.loads(await ev('JSON.stringify(CH.guild.mem.map(m=>[m.i, socLv(__soc.W, __soc.W.P[m.i], socNow())]))'))
        # —— 往后拨三天 ——
        await ev('__soc.days(3); __soc.at(21.2)'); await pg.wait_for_timeout(300)
        lv1 = json.loads(await ev('JSON.stringify(CH.guild.mem.map(m=>[m.i, socLv(__soc.W, __soc.W.P[m.i], socNow())]))')); d1 = dict(lv1)
        up = [(i, a, d1[i]) for i, a in lv0 if i in d1 and d1[i] > a]
        ok('三天后成员涨级', len(up) > 0 or all(a >= 20 for i, a in lv0), '%d / %d 人涨了：%s' % (len(up), len(lv0), up[:5]))
        app = json.loads(await ev('JSON.stringify([CH.guild.app.d === socDayN(socNow()), CH.guild.app.list.length, CH.guild.mem.length, CH.guild.log.filter(m=>/退出|邀请/.test(m.x)).map(m=>m.x)])'))
        ok('三天后有新的申请', app[0] and app[1] >= 3, '今天 %d 人申请；成员 %d；这几天的进出：%s' % (app[1], app[2], app[3]))
        await ev('__soc.acceptAll(); __soc.days(1); __soc.at(21.3); __soc.acceptAll(); __soc.fast(2)')
        # —— 从主城进副本：队友是不是公会成员 ——
        await ev('closeSoc()'); await pg.wait_for_timeout(300); await pg.tap('#sp-dg'); await pg.wait_for_timeout(300); await pg.tap('.dgc'); await pg.wait_for_timeout(600)
        party = json.loads(await ev('JSON.stringify(__dbg.G.party.map(u=>[u.name, u.cls, u.soc===undefined?null:u.soc, u.skill===undefined?null:u.skill, u.rep||""]))'))
        mem = set(json.loads(await ev('JSON.stringify(CH.guild.mem.map(m=>m.i))')))
        ok('进星陨遗迹，电脑队友里有公会成员', any(x[2] in mem for x in party), [(x[0], x[1], '公会' if x[2] in mem else '电脑', x[3], x[4]) for x in party])
        await ev('__dbg.ff(3)'); await pg.wait_for_timeout(400); await pg.screenshot(path='out/sf_dungeon.png')
        await ev('__dbg.auto(1)'); st = await ev('__dbg.ff(900)'); print('  全自动打完：', st)
        await ev('PEND && (PEND=null); __soc.fast(1)'); r = await ev('CH.guild.log.slice(-8).map(m=>(m.s>=0?__soc.W.P[m.s].n:m.s===-1?"你":"系统")+"："+m.x)'); ok('打完公会频道里有人说话', any(('带' in x or '通' in x or 'roll' in x or '车' in x or '拿到' in x or '陪跑' in x or '下次' in x or '出' in x or '稳' in x) for x in r), r)
        # —— 野外：点左边的聊天气泡 ——
        await ev('__dbg.field()'); await pg.wait_for_timeout(600)
        xy = await ev('(()=>{const h=SOCU.hud,k=innerWidth/LW;return [h.x*k,h.y*k]})()'); await pg.touchscreen.tap(xy[0], xy[1]); await pg.wait_for_timeout(400)
        ok('野外点聊天气泡打开聊天页（游戏暂停）', await ev('__dbg.S.SCREEN') == 'soc' and await ev('__dbg.S.PAUSED'))
        await pg.tap('#sx'); await pg.wait_for_timeout(300); ok('关掉回到野外', await ev('__dbg.S.SCREEN') == 'play' and not await ev('__dbg.S.PAUSED'))
        # —— 主城：点走动的人 ——
        await ev('__dbg.city()'); await pg.wait_for_timeout(2500)
        h = await ev('(()=>{const k=innerWidth/LW,sc=document.querySelector("#s-city");for(let j=SOCU.folkHit.length-1;j>=0;j--){const f=SOCU.folkHit[j],x=(f.x0+f.x1)/2*k,y=(f.y0*.3+f.y1*.7)*k;if(document.elementFromPoint(x,y)===sc)return [x,y,f.i]}return null})()')   # 挑一个没被主城热点按钮（比如战场）挡住的人
        if h:
            await pg.touchscreen.tap(h[0], h[1]); await pg.wait_for_timeout(500); ok('点主城里走动的人看资料卡', await ev('!!document.querySelector("#soc-card.on")'), await ev('document.querySelector("#soc-card h3") && document.querySelector("#soc-card h3").textContent'))
            await pg.screenshot(path='out/sf_card.png'); await pg.tap('#soc-card .x'); await pg.wait_for_timeout(200)
        else: ok('主城里有走动的人', False)
        # —— 踢人（给子的接口）——
        k = await ev('(()=>{const r=socialRecruit("dps",20,3);if(!r.length)return null;const a=socialKicked(r[0].id);__soc.fast(1);return [r.map(x=>x.name+"/"+x.cls+"/"+x.lv+"/"+x.skill+"/"+x.rep+(x.mine?"/公会":"")), a, socialRecruit("dps",20,50).some(x=>x.id===r[0].id)]})()')
        ok('socialRecruit 招到人、socialKicked 记一笔、今天不再来', k and not k[2], k)
        # —— 刷新：名单不变脸 ——
        names = await ev('__soc.W.P.slice(0,6).map(p=>p.n+p.c+p.r).join(",")'); await ev('socSaveQuiet()'); await pg.reload(); await pg.wait_for_timeout(600); await pg.tap('#tgo'); await pg.wait_for_timeout(500)
        ok('刷新以后名单还是那些人', await ev('__soc.W.P.slice(0,6).map(p=>p.n+p.c+p.r).join(",")') == names, names)
        ok('刷新以后公会还在', await ev('!!CH.guild && CH.guild.mem.length > 3'), await ev('CH.guild && CH.guild.n + " " + CH.guild.mem.length + " 人"'))
        # —— 竞技场里：气泡点一下是展开 / 收起，不暂停 ——
        if await ev('typeof openArena === "function"'):
            await ev('__dbg.arena && __dbg.arena({})'); await pg.wait_for_timeout(800)
            if await ev('__dbg.G && __dbg.G.kind') == 'arena':
                xy = await ev('(()=>{const h=SOCU.hud,k=innerWidth/LW;return [h.x*k,h.y*k]})()'); a0 = await ev('SOCU.arOpen'); await pg.touchscreen.tap(xy[0], xy[1]); await pg.wait_for_timeout(200)
                ok('竞技场里点气泡展开消息（不暂停）', await ev('SOCU.arOpen') != a0 and not await ev('__dbg.S.PAUSED'))
            await ev('__dbg.city()'); await pg.wait_for_timeout(300)
        # —— 帧时间：野外开着聊天条 / 关掉；主城有走动的人 / 没有 ——
        async def ft(js, sec=4):
            return await ev('''(async()=>{%s; await new Promise(r=>setTimeout(r,600)); const a=[]; let l=performance.now(); await new Promise(res=>{const f=t=>{a.push(t-l); l=t; if(a.length<%d) requestAnimationFrame(f); else res()}; requestAnimationFrame(f)}); a.sort((x,y)=>x-y); return [+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1), +a[Math.floor(a.length*.95)].toFixed(1)]})()''' % (js, sec * 60))
        await ev('__dbg.field(); __soc.at(21.4)'); await pg.wait_for_timeout(500)
        cost = await ev('(()=>{const n=300,t0=performance.now();for(let i=0;i<n;i++)drawChatHud(CX,__dbg.G);return +((performance.now()-t0)/n).toFixed(3)})()')
        await ev('window._dch=drawChatHud; 0'); fs = []
        for k in range(2): fs.append(await ft('window.drawChatHud=window._dch')); fs.append(await ft('window.drawChatHud=()=>{}'))
        await ev('window.drawChatHud=window._dch; 0')
        print('  帧时间（毫秒，[平均, 95%]，开 / 关 轮着量两遍）野外开着聊天条', fs[0], fs[2], '｜去掉聊天条', fs[1], fs[3], '｜画一次聊天条', cost, '毫秒')
        await ev('__dbg.city()'); await pg.wait_for_timeout(2500)
        cost2 = await ev('(()=>{const n=60,t0=performance.now();for(let i=0;i<n;i++)cityFolk(CX,CH.fac,NOW);return +((performance.now()-t0)/n).toFixed(2)})()')
        await ev('window._cf=cityFolk; 0'); cs = []
        for k in range(2): cs.append(await ft('window.cityFolk=window._cf')); cs.append(await ft('window.cityFolk=()=>{}'))
        await ev('window.cityFolk=window._cf; 0'); c1 = [cs[0], cs[2]]; c0 = [cs[1], cs[3]]
        t1 = await ev('(()=>{const n=60,t0=performance.now();for(let i=0;i<n;i++)socTick();return +((performance.now()-t0)/n).toFixed(2)})()')
        print('  帧时间 主城有走动的人', c1, '｜没有', c0, '｜画一次走动的人（%d 个）' % await ev('SOCU.folk.list.length'), cost2, '毫秒｜跑一次模拟（每秒一次）', t1, '毫秒')
        for e in errs[:10]: print('ERR>', e[:400])
        print('不对的地方：', bad if bad else '没有'); print('全程没有报错' if not errs else '有报错')
        await b.close()
asyncio.run(main())

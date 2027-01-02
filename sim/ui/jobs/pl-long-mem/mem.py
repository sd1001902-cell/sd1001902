from kh import *
# 连着玩一小时以后内存、画布、帧耗时涨不涨：同一个页面里反复换场景、开菜单、打架、灭团
CL=r"""(()=>{if(window.__ck)return 1;window.__ck=1;const raf=window.requestAnimationFrame.bind(window);let q=[];window.requestAnimationFrame=f=>{q.push(f);return q.length};window.__vt=performance.now()+30;const pn=performance.now.bind(performance);window.__pn=pn;performance.now=()=>window.__vt;
window.__fr=(n=1,ms=1000/60)=>{const t=pn();for(let i=0;i<n;i++){window.__vt+=ms;const f=q;q=[];for(const k of f)k(window.__vt)}return (pn()-t)/n};return 1})()"""
INIT=r"""(()=>{const c0=document.createElement.bind(document);window.__cv=[];document.createElement=(t,o)=>{const e=c0(t,o);if(String(t).toLowerCase()==='canvas')window.__cv.push(new WeakRef(e));return e};window.__cvs=()=>{let n=0,p=0;window.__cv=window.__cv.filter(r=>r.deref());for(const r of window.__cv){const c=r.deref();if(c&&c.width>1){n++;p+=c.width*c.height*4}}return [n,Math.round(p/1048576)]}})()"""
async def main(mode,mins):
    g=await boot(cls='mage',tree=1,gear='T3',init=INIT);cdp=await g.ctx.new_cdp_session(g.pg);await cdp.send('Performance.enable');await cdp.send('HeapProfiler.enable')
    t0=time.time();await city(g);await asyncio.sleep(3);await g.ev(CL)
    async def rec(tag,ms=0):
        for _ in range(2):await cdp.send('HeapProfiler.collectGarbage')
        m={x['name']:x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']};cv=await g.pg.evaluate('window.__cvs()')
        try:sz=await g.ev("[...Array(localStorage.length)].reduce((s,_,i)=>s+(localStorage.getItem(localStorage.key(i))||'').length,0)")
        except Exception:sz=0
        print(J([round(time.time()-t0),tag,'堆MB',round(m['JSHeapUsedSize']/1048576,1),'节点',int(m['Nodes']),'监听',int(m['JSEventListeners']),'画布',cv,'帧毫秒',round(ms,1),'本机存',sz]),flush=True)
    async def fr(n,ms=1000/60):
        r=await g.pg.evaluate('([n,ms])=>window.__fr(n,ms)',[n,ms]);return r
    async def roll(sec,ms=50):      # 推 sec 秒游戏时间
        n=int(sec*1000/ms);a=0
        for i in range(0,n,40):a=await fr(min(40,n-i),ms)
        return a
    await roll(3);ms=await roll(6);await rec('主城·开头',ms)
    k=0
    while time.time()-t0<mins*60:
        k+=1
        try:
            # 一圈：开菜单、幽都狱打一会儿并灭团、王庭、五人本、回城
            for t in ['char','bag','tal','skill','quest']:
                await g.ev(E("openMenu('%s');return 1"%t));await fr(4);await g.ev(E("closeMenu();return 1"));await fr(3)
            for dg in ['youdu','night'] if k%2 else ['tianqing','youdu']:
                r=await g.ev(E("G=null;PAUSED=false;enterDungeon('%s',false);return G&&G.dgId"%dg));await asyncio.sleep(3);await roll(3)
                await g.ev(E("const b=G.bossU.find(u=>u.alive);for(const u of G.units)if(u.team===1&&u.kind!=='boss')u.alive=false;G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45});G.region=G.map.regions.find(r=>r.id===b.arena.reg)||G.region;G.player.target=b.id;G.input.pull=1;PAUSED=false;return 1"))
                a=await roll(45);await rec('%s 第%d圈 开打45秒'%(dg,k),a)
                await g.ev(E("for(const u of G.party)if(u.alive)kill(G,u,null);return G.state"));await roll(3)
                await g.ev(E("uiShow('');PAUSED=false;PEND=null;if(G.state!=='play')raidRespawn(G);return G.state"));await roll(4)
            r=await g.ev(E("G=null;PAUSED=false;enterDungeon('xiong');return G&&G.dgId"));await asyncio.sleep(2);await g.ev(E("setAuto(true);return 1"));await roll(30)
            await g.ev(E("G=null;PAUSED=false;enterCity();uiShow('');return SCREEN"));await asyncio.sleep(2.5);await roll(4);ms=await roll(6);await rec('主城·第%d圈'%k,ms)
        except Exception as e:print('出错',str(e)[:300],flush=True)
    print('报错',J(g.errors[:12]));await g.shot('end');await bye(g)
asyncio.run(main(sys.argv[1],float(sys.argv[2])))

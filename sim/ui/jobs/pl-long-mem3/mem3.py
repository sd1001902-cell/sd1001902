from kh import *
# 分开查：哪一种本每进一次多占多少画布；fix=1 时在离场时清掉 khLayerDrops 登记
INIT=open(0).read() if False else r"""(()=>{const c0=document.createElement.bind(document);window.__cv=[];document.createElement=(t,o)=>{const e=c0(t,o);if(String(t).toLowerCase()==='canvas'){const r=new WeakRef(e);r.st=(new Error().stack||'').split('\n').slice(2,7).map(x=>x.trim().replace(/^at /,'').replace(/\(.*index\.html/,'(')).join(' < ');window.__cv.push(r)}return e};window.__grp=()=>{const m={};let n=0,p=0;for(const r of window.__cv){const c=r.deref();if(c&&c.width>1){const k=r.st,b=c.width*c.height*4/1048576;n++;p+=b;(m[k]??=[0,0]);m[k][0]++;m[k][1]+=b}}return {n,p:Math.round(p*10)/10,m}}})()"""
async def main(dg,fix,rounds):
    g=await boot(cls='mage',tree=1,gear='T3',init=INIT);cdp=await g.ctx.new_cdp_session(g.pg);await cdp.send('Performance.enable');await cdp.send('HeapProfiler.enable')
    await city(g);await asyncio.sleep(4)
    if fix:await g.ev(E("const o=khPilotRelease;khPilotRelease=function(){o();khLayerDrops.clear()};return 1"))
    async def rec(tag):
        for _ in range(3):await cdp.send('HeapProfiler.collectGarbage');await asyncio.sleep(.2)
        m={x['name']:x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']};s=await g.pg.evaluate('window.__grp()')
        reg=await g.ev(E("return khLayerDrops.size"))
        print(J([dg,'改' if fix else '原',tag,'画布张',s['n'],'画布MB',s['p'],'堆MB',round(m['JSHeapUsedSize']/1048576,1),'登记',reg]),flush=True);return s['m']
    await rec('主城开头');a=None
    for k in range(1,rounds+1):
        try:
            if dg!='city':
                await g.ev(E("G=null;PAUSED=false;enterDungeon('%s',false);return G&&G.dgId"%dg));await asyncio.sleep(2);await g.ev(E("uiShow('');PAUSED=false;ACC=0;return 1"));await asyncio.sleep(3)
            await g.ev(E("G=null;PAUSED=false;enterCity();uiShow('');return SCREEN"));await asyncio.sleep(3)
            s=await rec('回城%d'%k)
            if k==2:a=s
        except Exception as e:print('出错',str(e)[:300],flush=True)
    d=sorted(((s[x][1]-a.get(x,[0,0])[1],s[x][0]-a.get(x,[0,0])[0],x) for x in s),reverse=True)[:5]
    for x in d:
        if x[0]>.3:print('涨',round(x[0],1),'MB',x[1],'张',x[2][:330],flush=True)
    print('报错',J(g.errors[:6]));await bye(g)
asyncio.run(main(sys.argv[1],int(sys.argv[2]),int(sys.argv[3])))

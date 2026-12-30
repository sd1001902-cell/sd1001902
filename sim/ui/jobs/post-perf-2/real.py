# 真时钟、4 倍降速：线上版、改前、改后同一台机器轮着量三遍
from cost import *
from perf import METER
async def once(name,root,secs=9):
    kind,z,lv,x,y=PLACES[name]
    g=await boot('hunter',0,'T0',lv,throttle=4,root=root)
    try:
        await g.ev(E("CH.xp=0;CH.lv=%d;for(const s of SLOTS){const id=greenFor(CH.cls,s,tierOf(CH.lv));if(ITEM[id]&&mayEquip(CH,ITEM[id]))CH.eq[s]=id}CH.pot=20;eachSkillBar(CH,lvLearn);saveGame();G=null;pickChar(0);enterCity();return 1"%lv));await asyncio.sleep(2)
        if kind=='south':await south(g,z,x,y)
        elif kind=='marsh':
            await marsh(g,z);await g.ev(E("const q=QL.smooth('%s',%d,%d);G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;return 1"%(z,x,y)))
        else:
            await ridge(g,kind.split(':')[1]);await g.ev(E("const q=Ridge.QXY('%s',%d,%d),p=Ridge.QGeo.snap(q.x,q.y);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;return 1"%(z,x,y)))
        await g.ev(METER);await g.ev(E("try{for(const c of KhPosts.CHAPS)KhPosts.accept(c,CH)}catch(e){};PAUSED=false;uiShow('');khSetMode(0);G.player.hpMax=G.player.hp=1e9;return 1"))
        await asyncio.sleep(7);await g.ev("G.player.hp=1e9;__m.on=1;1");await asyncio.sleep(secs)
        return await g.ev("(()=>{__m.on=0;const q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return +(a[Math.min(a.length-1,Math.floor(a.length*p))]||0).toFixed(1)},av=a=>+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);return [av(__m.f),q(__m.f,.95),q(__m.f,1),av(__m.j),__m.f.length,PXS,G.units.filter(u=>u.team===1&&u.alive&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<600).length]})()")
    finally:await bye(g)
async def main():
    rs=roots()
    for name in sys.argv[1].split(','):
        got={k:[] for k,_ in rs}
        for i in range(3):
            o=rs[i%len(rs):]+rs[:i%len(rs)]
            for k,r in o:
                v=await once(name,r);got[k].append(v);print(name,k,'帧均 p95 最长 js 帧数 倍率 近怪',v,flush=True)
        for k,_ in rs:
            m=lambda i:sorted(x[i] for x in got[k])[len(got[k])//2];print('==',name,k,'帧均 %.1f p95 %.1f 最长 %.1f js %.1f 倍率 %s 近怪 %s'%(m(0),m(1),m(2),m(3),m(5),m(6)),flush=True)
if __name__=='__main__':asyncio.run(main())

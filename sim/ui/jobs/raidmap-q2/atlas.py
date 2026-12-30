# 大地图：三种视图各拍一张；全清以后逐个地名点一下、按「带队前往」，看走到的地方对不对。atlas.py 团本 宽 高 走不走(0/1)
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rmlib import *
dg=sys.argv[1];W=int(sys.argv[2]);H=int(sys.argv[3]);walk=sys.argv[4]=='1'
async def main():
    g=await go(dg,w=W,h=H);await g.ev("khSuspended=true;1");names=[];lab=[];out=[]
    async def snap(t):
        k='a_%s%d_%02d'%(dg,W,len(names));await g.shot(k,88);names.append(k);lab.append(t)
    async def tap(x,y):
        await g.ev(E("__pt('down',7,%f,%f);__T.frames(1);__pt('up',7,%f,%f);__T.frames(1);return 1"%(x,y,x,y)))
    async def op():
        await g.ev(E("HUD.mapBig=false;G.calm=9;ntAtlasOpen(G);__T.frames(3);return HUD.mapBig"));await asyncio.sleep(.35);await g.ev("__T.frames(3);1")
    await g.ev("__T.frames(20);1");await asyncio.sleep(.6);await g.ev("__T.frames(6);1");await snap('缩略图（进本）')
    await op();await snap('全图（进本，后面没开）')
    async def tabs(tag):
        if dg=='youdu':
            for key,t in (('zone','分区'),('near','附近')):
                h=await g.ev("(G.ydAtlas.hits.find(h=>h.key==='%s'))"%key)
                if isinstance(h,dict) and 'x' in h:await tap(h['x']+h['w']/2,h['y']+h['h']/2);await g.ev("__T.frames(3);1");await asyncio.sleep(.2);await g.ev("__T.frames(2);1");await snap(tag+t)
        else:
            for key,t in (('view:region','分区'),('view:near','附近')):
                h=await g.ev("ntAtlasLayout(G).tabs.find(h=>h.key==='%s')"%key)
                if isinstance(h,dict) and 'x' in h:await tap(h['x']+h['w']/2,h['y']+h['h']/2);await g.ev("__T.frames(3);1");await asyncio.sleep(.2);await g.ev("__T.frames(2);1");await snap(tag+t)
    await tabs('进本 ')
    # 四个大区的分区图
    await g.ev(E("HUD.mapBig=false;__T.clear();const L={youdu:'t_taotie',tianqing:'tq_gonggong',night:'nt_dragon'}[G.dgId];for(let q=0;q<4;q++)for(const b of G.units.slice())if(b.alive&&b.kind==='boss'&&b.mob!==L)kill(G,b,G.player);for(const k of [1,2,3])G.gates[k]=true;if(G.gates.length>4||G.dgId==='night')G.gates[4]=true;G.seal=null;G.ev.length=0;__T.quiet();__T.tick(120);__T.quiet();return 1"))
    await op();await snap('全图（全清）')
    for r in (1,2,3,4):
        if dg=='youdu':
            await op();h=await g.ev("G.ydAtlas.hits.find(h=>h.key==='reg%d')"%r)
        else:
            await op();h0=await g.ev("ntAtlasLayout(G).tabs.find(h=>h.key==='view:region')")
            if isinstance(h0,dict) and 'x' in h0:await tap(h0['x']+h0['w']/2,h0['y']+h0['h']/2)
            await g.ev("__T.frames(2);1");h=await g.ev("ntAtlasLayout(G).tabs.find(h=>h.key==='region:%d')"%r)
        if isinstance(h,dict) and 'x' in h:await tap(h['x']+h['w']/2,h['y']+h['h']/2);await g.ev("__T.frames(3);1");await asyncio.sleep(.25);await g.ev("__T.frames(2);1");await snap('分区 %d（全清）'%r)
        # 标点和真坐标对一对：把人放到每个地名的真坐标，算图上地名点和人的点差多少
    if walk:
        if dg=='youdu':L=await g.ev("ydKeys.map(k=>[k,ydNodes[k][2],ydNodes[k][0],ydNodes[k][1]])")
        else:L=await g.ev("G.map.zones.map(z=>[z.id,z.n,z.nav?z.nav[0]:z.x,z.nav?z.nav[1]:z.y])")
        for k,n,x,y in L:
            await g.ev(E("HUD.mapBig=false;__T.clear();G.calm=9;return 1"))
            a=await g.ev("[Math.round(G.player.x),Math.round(G.player.y)]")
            if dg=='youdu':ok=await g.ev(E("ydStartPath(G,'%s');return [!!G.ydPath?.length,G.ydPath&&G.ydPath.slice()]"%k))
            else:ok=await g.ev(E("const z=G.map.zones[%d];const q=ntAtlasGoal(G,z);return [ntAtlasStart(G,z),q.near,q.lock,q.available]"%(k-1)))
            r=await g.ev(E("let i=0;const p=G.player;let mx=0,lx=p.x,ly=p.y,st=0,ms=0;for(;i<2700&&G&&G.state==='play';i++){NOW+=TICK;tickG(G);G.ev.length=0;G.calm=9;for(const u of G.party)u.hp=u.hpMax;const d=Math.hypot(p.x-lx,p.y-ly);if(d<.3)st++;else st=0;ms=Math.max(ms,st);lx=p.x;ly=p.y;if(%s)break;if(st>120)break}return [Math.round(p.x),Math.round(p.y),i,ms,G.crownTransfer?1:0]"%("!G.ydPath?.length" if dg=='youdu' else "!G.ntRoute&&!G.crownTransfer")))
            d=((r[0]-x)**2+(r[1]-y)**2)**.5 if isinstance(r,list) else -1
            far=await g.ev("G.party.filter(u=>u!==G.player&&u.alive).map(u=>Math.round(Math.hypot(u.x-G.player.x,u.y-G.player.y))).sort((a,b)=>b-a)[0]")
            out.append([k,n,a,ok,r,round(d),far]);print(json.dumps(out[-1],ensure_ascii=False))
    print(json.dumps(dict(dg=dg,err=g.errors[:4],faults=await g.ev("khFaults().slice(0,3).map(r=>r.text.slice(0,300))")),ensure_ascii=False))
    for i in range(0,len(names),6):sheet(names[i:i+6],'A_%s%d_%d'%(dg,W,i//6),2,820,lab[i:i+6],82)
    await bye(g)
asyncio.run(main())

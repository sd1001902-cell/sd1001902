# 各章营地、村子里有名有姓的人：站在地图上的样子（真截图）
from fl import *
AT="(()=>{const n=window.__n,[x,y]=W2S(n.x,n.y),k=CSSH/LH;return [x*k,y*k,1,1]})()"
async def m():
    fac=sys.argv[1];g=await lab(w=844,h=390);await g.char('paladin' if fac=='seal' else 'priest',0,'T2',40,fac,'male');sh=[];lb=[]
    async def grab(tag):
        P=await g.ev("G.npcs.map((n,i)=>[i,n.n||'',Math.round(n.x),Math.round(n.y),n.L&&n.L.cls,n.L&&n.L.race])") if not await g.ev("!!G.pine") else await g.ev("G.pine.nativeArt.people.map((n,i)=>[i,n.n||n.station||'',Math.round(n.x),Math.round(n.y),n.L.cls,n.L.race])")
        print(tag,json.dumps(P,ensure_ascii=False)[:1500]);return P
    for z in ('pine','peach','waste') if fac=='seal' else ('peach','waste'):
        await south(g,z);await asyncio.sleep(1.5);P=await grab(z);
        for p in P[:7]:
            await put(g,p[2]+52,p[3]+34);await asyncio.sleep(1.1);await g.ev("window.__n=G.pine.nativeArt.people.slice().sort((a,b)=>Math.hypot(a.x-%d,a.y-%d)-Math.hypot(b.x-%d,b.y-%d))[0];1"%(p[2],p[3],p[2],p[3]))
            q=await crop(g,'n%02d'%len(sh),150,140,105,AT)
            if q:sh.append(q);lb.append(z+' '+str(await g.ev("(__n.n||__n.station||'')+' '+__n.L.cls")))
    for id in ('seal','star','village','altar','pass'):
        await marsh(g,id);await asyncio.sleep(1.2);P=await grab(id);Q=await g.ev("(()=>{const P=G.player;return G.npcs.map((n,i)=>[i,Math.hypot(n.x-P.x,n.y-P.y)]).sort((a,b)=>a[1]-b[1]).slice(0,4).map(x=>x[0])})()")
        for i in Q:
            r=await g.ev("(()=>{const n=window.__n=G.npcs[%d];return [n.x,n.y,n.n||'',n.L.cls]})()"%i);await put(g,r[0]+52,r[1]+34);await asyncio.sleep(1);q=await crop(g,'n%02d'%len(sh),150,140,105,AT)
            if q:sh.append(q);lb.append(r[2]+' '+r[3])
    sheet(sh,'npc_'+fac,9,200,lb);print(len(sh))
    for p in sh:
        try:os.remove(p)
        except Exception:pass
    await faults(g);await bye(g)
asyncio.run(m())

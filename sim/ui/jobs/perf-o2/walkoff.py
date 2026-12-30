# 走着走着断网，走到没下过图的地方，再来网：地面会不会自己补上。python walkoff.py 场景,…
from scn import *
FAR={'waste1':"['south',1900,500]",'m_bridge':"[QPts.gate.x,QPts.gate.y]",'g08':"[Ridge.QPts.g16.x,Ridge.QPts.g16.y]"}
async def far(g,k):
    if k in('waste1','pine1'):return await south(g,'waste' if k=='waste1' else 'pine',1900 if k=='waste1' else 1200,500 if k=='waste1' else 800)
    if k in FAR:
        r=await g.ev(FAR[k]);await put(g,r[0],r[1]);return r
    if k.startswith('ks_') or k.startswith('five_'):
        r=await g.ev(E("const b=G.units.filter(u=>u.team===1&&u.kind==='boss').sort((a,b)=>Math.hypot(b.x-G.player.x,b.y-G.player.y)-Math.hypot(a.x-G.player.x,a.y-G.player.y))[0];return b?[b.x,b.y+260]:null"))
        if r:await put(g,r[0],r[1])
        return r
    a,i={'night':('night',6),'tianqing':('tianqing',6),'youdu':('youdu',6)}[k]
    return await s_raid(g,a,i)
async def one(k,online):
    base=k if k in SC else None
    g=await pboot(**(SC[k]['char'] if base else A),init=MEM)
    try:
        if base:
            s=SC[k];kw=dict(s['kw']);
            if s['f'] in(s_south,s_marsh,s_ridge):kw['auto']=False
            await s['f'](g,*s['a'],**kw)
        else:
            await raid(g,k,False)
        await loaded(g,12);await g.ev(E("setInterval(()=>{if(G&&G.party)for(const u of G.party)if(u.alive)u.hp=u.hpMax},200);khSetMode&&khSetMode(0);return 1"));n0=len(g.srv.log);ps=[]
        if not online:g.srv.off=True
        r=await far(g,k);await asyncio.sleep(9);req=len(g.srv.log)-n0
        if online:await loaded(g,10);return [await g.shot('w_%s_4正常'%k,72)],req
        ps.append(await g.shot('w_%s_1断网'%k,72));g.srv.off=False;t=time.time();n1=len(g.srv.log);ps2=None
        await asyncio.sleep(7);ps.append(await g.shot('w_%s_2来网7秒'%k,72));await asyncio.sleep(23);ps.append(await g.shot('w_%s_3来网30秒'%k,72))
        L=[x for x in g.srv.log[n1:] if x[4]==200 and not x[2].endswith('.mp3')]
        print('WOFF',J(dict(k=k,to=r if isinstance(r,list) else str(r),asked=req,after=len(L),first=round(L[0][0]-t,1) if L else None,last=round(L[-1][1]-t,1) if L and L[-1][1] else None,faults=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,160)])"),errors=g.errors[:2])),flush=True);return ps,req
    except Exception as x:print('ERR',k,repr(x)[:300],flush=True);return [],0
    finally:await bye(g)
async def main():
    P=[]
    for k in sys.argv[1].split(','):
        a,_=await one(k,False);b,_=await one(k,True);P+=a+b
    sheet(P,'WOFF_'+sys.argv[1].split(',')[0],4,440,q=74)
    for p in P:
        try:os.remove(p)
        except OSError:pass
asyncio.run(main())

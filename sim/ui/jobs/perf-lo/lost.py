# 假设系统把缓存画布都清空（切后台久了显存被收走），回来画面少了什么、会不会自己恢复。python lost.py 场景,…
from scn import *
async def main():
    ps=[]
    for k in sys.argv[1].split(','):
        s=SC[k];g=await pboot(**s['char'],init=MEM)
        try:
            await s['f'](g,*s['a'],**s['kw']);await loaded(g,12);await g.ev(E("setInterval(()=>{if(G&&G.party)for(const u of G.party)if(u.alive)u.hp=u.hpMax},200);return 1"));await asyncio.sleep(4)
            ps.append(await g.shot('%s_1前'%k,70));n=await g.pg.evaluate("()=>window.__wipe()");await asyncio.sleep(1);ps.append(await g.shot('%s_2刚回来'%k,70));await asyncio.sleep(25);ps.append(await g.shot('%s_3过25秒'%k,70))
            print('LOST',J(dict(k=k,cn=s['n'],wiped=n,faults=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])"),errors=g.errors[:3])),flush=True)
            await g.ev("openMenu('bag')");await asyncio.sleep(1);await g.pg.evaluate("()=>window.__wipe()");await asyncio.sleep(1);await g.ev("openMenu('char')");await asyncio.sleep(1);ps.append(await g.shot('%s_4开角色页'%k,70))
        except Exception as e:print('ERR',k,repr(e)[:300])
        await bye(g)
    sheet(ps,'LOST',4,460,q=74)
    for p in ps:os.remove(p)
asyncio.run(main())

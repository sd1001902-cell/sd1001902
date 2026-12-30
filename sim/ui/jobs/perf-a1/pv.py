# 小图预览到底出没出来：图全不回的时候看地面
from ent import *
async def main():
    eng=sys.argv[1];g=await pboot(**S,engine=eng);await city(g);await asyncio.sleep(1)
    g.srv.miss=[r'^(art|maps|preview)/'];g.srv.bad='hang';ps=[]
    for z in ('pine','waste','peach','sun','bell'):
        await g.ev(E("South.enter('%s');return 1"%z) if z not in('bell',) else E("G=null;enterCity();return 1"))
        for t in (.3,1.2,3):
            await asyncio.sleep(t);print('PV',eng,z,t,J(await g.ev(E("const p=ChapterArt.preview('%s'),s=DArt.preload('%s');return [G&&G.pine&&G.pine.zone,p?[p.naturalWidth,p.complete,(p.src||'').slice(0,30),(p.src||'').length]:null,s?[s.naturalWidth,s.complete,(s.src||'').slice(-40)]:null,PineView.ready('%s')]"%(z,z,z)))),flush=True)
        ps.append(await g.shot('pv_%s_%s'%(eng,z),70))
    sheet(ps,'PV_'+eng,3,520,q=74);await bye(g)
asyncio.run(main())

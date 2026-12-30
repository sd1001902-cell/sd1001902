# 进野外时地面空着多久：python gfix.py 网 引擎 fix 入口… 。fix=1 时把「高清底图只到了个头就撤掉模糊小图」那一处改好再量
from ent import *
FIX=lambda s:s.replace("return img.naturalWidth?img:ChapterArt.preview(z)||img","return img.naturalWidth&&img.complete!==false?img:ChapterArt.preview(z)||img",1)
SEE="[SCREEN,G&&G.pine&&G.pine.zone,G&&G.pine?PineView.ready(G.pine.zone):0,(()=>{if(!G||!G.pine)return 0;const s=DArt.preload(G.pine.zone);return !!(s&&s.naturalWidth&&s.complete!==false)})()]"
async def main():
    net,eng,fix=sys.argv[1],sys.argv[2],sys.argv[3]=='1';pics=[]
    for k in sys.argv[4].split(','):
        e=ENT[k];g=await pboot(**e['char'],w=844,h=390,engine=eng,edit=FIX if fix else None)
        try:
            await e['prep' ](g) if e['prep'] else None
            if k in('bell','sun'):await south(g,'waste');await asyncio.sleep(1)
            for i in range(60):
                if g.srv.active==0:break
                await asyncio.sleep(.25)
            z=k;s=g.srv;s.kb,s.lat=NET[net][0],NET[net][1]/1000;s.vt=0;t0=time.time();await g.ev(e['act']);see=rd=None;nxt=[.5,1.5,3] if net=='4g' else [2,10,22]
            while time.time()-t0<60:
                t=time.time()-t0;r=await g.ev(SEE)
                if isinstance(r,list) and r[1]==z:
                    if see is None and (r[2] or r[3]):see=round(t,2)
                    if rd is None and r[2]:rd=round(t,2)
                if nxt and t>=nxt[0]:k1=nxt.pop(0);pics.append(await g.shot('g_%s_%s_%s_%04.1fs'%('改后' if fix else '现在',k,net,k1),74))
                if see is not None and rd is not None and not nxt:break
                await asyncio.sleep(.05)
            print('GROUND',J(dict(k=k,cn=e['n'],net=net,eng=eng,fix=fix,see=see,flat=rd,errors=g.errors[:2])),flush=True)
        except Exception as x:print('ERR',k,repr(x)[:300],flush=True)
        await bye(g)
    if pics:
        sheet(pics,'G_%s_%s_%s'%(net,eng,'fix' if fix else 'now'),3,560,q=78)
        for p in pics:os.remove(p)
asyncio.run(main())

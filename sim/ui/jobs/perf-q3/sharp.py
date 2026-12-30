# 三倍屏手机上各张图画得有多细：同一套界面在不同地图里的清晰度。python sharp.py
from scn import *
async def main():
    out=[];ps=[]
    for q in (0,1):
        g=await pboot(**A,w=844,h=390,dpr=3)
        try:
            await g.ev("SAVE.set.quality=%d;khApplyQuality();1"%q)
            for k in ('bell','waste1','m_bridge','s05','g08','five_xiong','ks_xiong','youdu1','night8','arena','bg'):
                s=SC[k];await s['f'](g,*s['a'],**s['kw']);await loaded(g,14)
                # 机器慢会自动降清晰度，这里按「不卡的手机」算：每帧前把降档状态清零
                await g.ev(E("if(!window.__nodrop){window.__nodrop=1;const f=khSampleCost;khSampleCost=function(ms){const r=f(1);khSamplePerf.step=0;khSamplePerf.stress=0;khSamplePerf.over=0;FX.low=false;PERF.ema=16;return r}}khSamplePerf.step=0;FX.low=false;return 1"));await asyncio.sleep(2.5)
                r=await g.ev("[CV.width,CV.height,khSamplePerf.mode,khSamplePerf.step,FX.low,+PXS.toFixed(2)]");print('SHARP',J(dict(k=k,cn=s['n'],q=q,cv=r[:2],times=round(r[0]/844,2),mode=r[2],step=r[3],low=r[4])),flush=True)
                if q==0 and k in('bell','waste1','s05','ks_xiong','youdu1','night8'):ps.append(await g.shot('sh_%s'%k,92))
        except Exception as x:print('ERR',k,repr(x)[:300],flush=True)
        await bye(g)
    # 只裁右下技能键和中间人物，原大
    from PIL import Image
    crops=[]
    for p in ps:
        im=Image.open(p);w,h=im.size;a=im.crop((int(w*.44),int(h*.42),int(w*.44)+620,int(h*.42)+330));b=os.path.join(OUT,'c_'+os.path.basename(p));a.save(b,quality=92);crops.append(b)
    sheet(crops,'SHARP',2,620,q=90)
    for p in ps+crops:os.remove(p)
asyncio.run(main())

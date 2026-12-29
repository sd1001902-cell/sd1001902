# 画布实际分辨率和屏幕差多少；饕餮、共工四段配乐的叠层；首页图放大几倍
from kh import *
async def main():
    for nm,kw in [('iPhone',dict(w=844,h=390,dpr=3)),('iPad',dict(w=1180,h=820,dpr=2))]:
        g=await boot('mage',0,'T3',quiet=False,args=['--autoplay-policy=no-user-gesture-required'],**kw)
        await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=0;SND_ON=false;CH.qd.q11=1;return 1"))
        print('首页图',nm,await g.ev(E("const e=document.querySelector('.kh-gate')||document.querySelector('#s-home'),s=getComputedStyle(document.querySelector('#s-home'));return [s.backgroundSize,s.backgroundPosition,CSSW*devicePixelRatio,CSSH*devicePixelRatio,getComputedStyle(document.querySelector('#s-home'),'::before').backgroundSize]")))
        await g.ev(E("uiShow('home');return 1"));await asyncio.sleep(.8);await g.shot('home_'+nm,q=90)
        for q in [0,1,2]:
            await g.ev(E("SAVE.set.quality=%d;SAVE.set.low=%d;khApplyQuality();return 1"%(q,int(q==2))));await south(g,'bell');await asyncio.sleep(1.0);r=[]
            for k in range(4):r.append(await g.ev("[CV.width,CV.height,+PXS.toFixed(2),khSamplePerf.mode,khSamplePerf.step,Math.round(PERF.ema)]"));await asyncio.sleep(1.2)
            print('画布 '+J([nm,'画质档',['自动','正常','省电'][q],'屏幕像素',int(kw['w']*kw['dpr']),int(kw['h']*kw['dpr']),'画布',r]))
            await g.shot('bell_%s_%d'%(nm,q),q=90)
        if nm=='iPhone':
            await g.ev(E("SAVE.set.quality=1;khApplyQuality();return 1"));await five(g,'xiong');await asyncio.sleep(1.5);await g.shot('hud_text',q=94);await g.ev(E("SAVE.set.quality=0;khApplyQuality();return 1"));await asyncio.sleep(.6);await g.shot('hud_text_auto',q=94)
            await g.ev(E("SAVE.set.snd=1;SND_ON=true;sndInit();khUpdateGain();return 1"))
            for id in ['t_taotie','tq_gonggong']:
                for ph in range(4):
                    await g.ev(E("KHS.demo='%s';KHS.demoPhase=%d;return 1"%(id,ph)));await asyncio.sleep(3.2 if ph==0 else 2.4);print('叠层 '+J([id,ph,await g.ev("KHS.voice&&[KHS.key,KHS.voice.parts.length,KHS.voice.layers.chant&&KHS.voice.layers.chant.amp,KHS.voice.layers.surge&&KHS.voice.layers.surge.amp,KHS.voice.speed,KHS.voice.parts.map(p=>[p.layer,+p.g.gain.value.toFixed(2)])]")]))
            await g.ev(E("KHS.demo='';return 1"));await asyncio.sleep(1.5);print('停试听后',await g.ev("[KHS.key,khSceneKey()]"))
        print('报错',J(g.errors[:4]),J(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")));await bye(g)
asyncio.run(main())

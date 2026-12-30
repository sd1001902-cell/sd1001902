# 第四批：六个潜口下去、浮上来各到哪；学徒和小满跟着走；没用的图有没有被下载；渡口北水面看不见的墙
from f2 import *
async def main():
    g=await boot('mage',0,'T1',20)
    try:
        await g.ev(SET);await marsh(g,'bridge');await settle(g);await g.ev(E("QL.state.main=20;QL.state.part=0;QL.state.track='';QL.state.extras={w_zhenyuan:1};return 1"));S=[];L=[]
        for i,(id,x,y) in enumerate((('reed',168,321),('shoal',477,293),('gate',432,202),('bamboo',108,333),('pool',450,255),('altar',437,225))):
            await marsh(g,id);await settle(g,12,.1);a=await g.ev(E("QL.state.main=20;const p=QL.smooth('%s',%d,%d),u=G.player;u.x=u.px=p.x-30;u.y=u.py=p.y;QL.status();return HUD.ctxOn&&HUD.ctxOn.s"%(id,x,y)))
            if not a or '潜入' not in a:print(id,'按钮不是潜入：',a);a2=await g.ev(E("const p=QL.smooth('%s',%d,%d),u=G.player;u.x=u.px=p.x;u.y=u.py=p.y;QL.status();return HUD.ctxOn&&HUD.ctxOn.s"%(id,x,y)));print('  站正中',a2)
            await g.ev(E("HUD.ctxOn&&/潜入/.test(HUD.ctxOn.s)&&HUD.ctxOn.fn();return 1"));await asyncio.sleep(2.2);b=await g.ev("[G.ql.id,G.ql.sub?QDeep.names[QStory.room()]:'',QStory.wells&&QStory.wells[QStory.room()]]")
            await g.ev(E("if(G.ql.sub)QStory.rise();return 1"));await asyncio.sleep(2.2);c=await g.ev("[G.ql.id,QPts[G.ql.id].n]");print(i,id,a,'→ 到',b,'→ 浮出到',c)
        await marsh(g,'sub',4);await settle(g)
        for m,part,nm in ((13,4,'学徒'),(17,0,'小满')):
            await g.ev(E("QL.state.main=%d;QL.state.part=%d;return 1"%(m,part)));await marsh(g,'sub',4 if m==17 else 2);await g.ev(E("QL.state.main=%d;QL.state.part=%d;return 1"%(m,part)));await asyncio.sleep(.6);await g.ev(E("G.units=G.units.filter(u=>u.team===0);return 1"))
            await g.ev(E("KEYS.a=1;return 1"));await asyncio.sleep(2.2);await g.ev(E("KEYS.a=0;return 1"));await asyncio.sleep(.8)
            print(nm,await g.ev("G.ql.rescued&&[G.ql.rescued.n,Math.round(G.ql.rescued.x-G.player.x),Math.round(G.ql.rescued.y-G.player.y)]"));f=await g.shot('t/f%d'%m,88,{'x':232,'y':60,'width':380,'height':270});S.append(f);L.append('跟着走的'+nm)
        await g.ev(E("QL.state.main=20;QL.state.part=0;return 1"));sheet(S,'跟着走',2,640,L,86)
        for i in range(6):await marsh(g,'sub',i);await settle(g,10,.1)
        a=[r[0] for r in g.reqs if r[0].startswith('art/')];print('下过的图',len(a),'land/sub',[x for x in a if 'land/sub' in x],'水下原画',sorted({x for x in a if 'deep' in x or x=='art/sub.webp'}))
        # 渡口北边水面
        await marsh(g,'star');await settle(g);await g.ev(CLOCK);await asyncio.sleep(.4);await put(g,1720,1380);await g.ev("__fr(20)");await g.ev(E("KEYS.s=1;return 1"));await g.ev("__fr(150)");await g.ev(E("KEYS.s=0;return 1"));print('渡口北水面往南游 从 1720,1380 停在',await g.ev("[Math.round(G.player.x),Math.round(G.player.y),QGeo.water(G.player.x,G.player.y)]"));await g.shot('渡口北水面',86)
        print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())

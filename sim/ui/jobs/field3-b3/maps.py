# 区域图、小地图、行记各页、世界地图：python3 maps.py [w h]
from f3 import *
from cloudmap import up,uv
async def main():
    w=int(sys.argv[1]) if len(sys.argv)>1 else 844;h=int(sys.argv[2]) if len(sys.argv)>2 else 390;t='%d_'%w
    g=await boot(cls='warrior',gear='T3',w=w,h=h,dpr=2 if w<1000 else 1.5)
    for zone,k,rv in (('youshan','s',rv1(9,20,'s',visits={'s01':True,'s02':True,'s03':True})),('zhuolu','g',rv1(20,29,'g',visits={'g01':True,'g02':True}))):
        await setrv(g,rv);await ridge(g,zone);await asyncio.sleep(1.5);await g.shot(t+k+'_hud',q=86)
        for tab in ('journal','tasks','hero','forms','map'):
            if tab=='forms' and k=='s':continue
            r=await g.ev(E("Ridge.QL.panel('%s');return SCREEN"%tab));await asyncio.sleep(1.2);await g.shot(t+k+'_'+tab,q=86);print(zone,tab,r,await g.ev("SCREEN"))
            if tab=='map':
                print(await g.ev(E("return [...document.querySelectorAll('#s-region button')].map(b=>b.textContent.trim()).filter(Boolean).slice(0,60)")))
                b=await g.ev(E("const b=[...document.querySelectorAll('#s-region button')].find(b=>/世界/.test(b.textContent));if(b){b.click();return b.textContent}return null"));await asyncio.sleep(1);
                if b:await g.shot(t+k+'_world',q=86);print('世界图',b,await g.ev('SCREEN'))
            await g.ev(E("uiShow('');PAUSED=false;$('#s-ql').classList.remove('ridgeUI');return 1"));await asyncio.sleep(.4)
        print(zone,await g.ev("[G.npcs.map(n=>n.n+'@'+n.home)]"))
    await bye(g);g=await boot(cls='warrior',gear='T3',w=w,h=h,dpr=2 if w<1000 else 1.5);print('上山',await up(g))
    for nm,u,v in (('湖',0,60),('台',-3100,-430)):
        await uv(g,u,v);await fr(g,30);await g.ev("Ridge.QL.panel('map')");await asyncio.sleep(1.2);await g.shot(t+'c_map_'+nm,q=86);await g.ev(E("uiShow('');PAUSED=false;return 1"));await fr(g,5)
    await g.ev("Ridge.QL.panel()");await asyncio.sleep(1);await g.shot(t+'c_panel',q=86)
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
asyncio.run(main())

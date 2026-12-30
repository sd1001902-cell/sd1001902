# 穿城门、牌坊、寨门，树后站人站怪，骑乘
from f2 import *
async def cr(g,name,x,y,w=420,h=330):
    p=await g.ev(E("const a=W2S(%f,%f),s=CSSH/LH;return [a[0]*s,a[1]*s]"%(x,y)));X=max(0,min(g.w-w,p[0]-w/2));Y=max(0,min(g.h-h,p[1]-h*.55));return await g.shot(name,88,{'x':X,'y':Y,'width':w,'height':h})
async def main():
    g=await boot('warrior',0,'T1',20)
    try:
        await g.ev(SET);await marsh(g,'pass');await settle(g);await g.ev(E("PAUSED=true;return 1"));await hud(g,False)
        async def line(tag,pts,cx,cy):
            await cam(g,cx,cy);S=[];L=[]
            for i,(x,y) in enumerate(pts):
                ok=await g.ev("QGeo.free(%f,%f)"%(x,y));await put(g,x,y);await settle(g,20,.25);S.append(await cr(g,'t/%s%d'%(tag,i),cx,cy));L.append('%d,%d %s'%(x,y,'能站' if ok else '不能站'))
            sheet(S,tag,4,500,L,84);print(tag,L)
        await line('黑水关城门洞',[(-1620,y) for y in(-3400,-3480,-3560,-3640,-3700,-3760,-3820,-3900)],-1620,-3600)
        await line('东境牌坊',[(2152,y) for y in(-3560,-3640,-3700,-3760,-3820,-3870,-3920,-3980)],2152,-3720)
        await line('封星寨门',[(-2676,y) for y in(1560,1500,1440,1390,1340,1300,1250,1200)],-2676,1400)
        await line('沉星古城石门',[(260,y) for y in(-1040,-1080,-1120,-1160,-1180,-1200,-1240,-1300)],260,-1080)
        await line('古祭坛石门',[(425,y) for y in(-3680,-3720,-3760,-3800,-3820,-3840,-3880,-3920)],425,-3780)
        # 树后面：主角和怪各站一次
        T={0:'深绿杉',1:'浅绿杉',2:'阔叶树',3:'开花树',4:'高岩',5:'石堆',6:'树桩'};S=[];L=[]
        for t in range(7):
            q=await g.ev(E("const a=QProps.filter(p=>p.t===%d&&p.w>(p.t===6?50:75)&&Math.abs(p.x)<3300&&Math.abs(p.y)<3600&&QGeo.free(p.x,p.y-p.ry-22)&&QGeo.free(p.x+p.w*.42,p.y-p.ry-40));const p=a[0];return p?[p.x,p.y,p.ry,p.w,p.h]:null"%t))
            if not q:continue
            x,y,ry,w,h=q;await cam(g,x,y-60)
            await g.ev(E("G.units=G.units.filter(u=>u.team===0);const m=mkMob(G,'lushu',14,%f,%f,{});m.face=0;return 1"%(x+w*.42,y-ry-40)))
            await put(g,x,y-ry-20);await settle(g,20,.9);S.append(await cr(g,'t/tr%d'%t,x,y-60,360,280));L.append(T[t]+' 主角在后+怪在后')
            await put(g,x-w*.5-60,y+30);await asyncio.sleep(.9);S.append(await cr(g,'t/trb%d'%t,x,y-60,360,280));L.append(T[t]+' 只有怪在后')
        sheet(S,'树后站人',4,500,L,84)
        print('报错',g.errors[:5]);os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())

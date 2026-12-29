# 真游戏里用方向键沿土路走，看卡在哪、绕多远；人泡在山石里的样子
from f2 import *
R=[('东境西口',1600,-3450,2000,-3530),('东境东口',3000,-3350,2600,-3450),('黑水关西南路',-2260,-2950,-1850,-3080),('黑竹林北路',3290,-1450,3200,-1050),('蛇谷东南路',3080,-1980,2950,-2300),('听雨村东路',2450,420,2150,400),('水寨西北路',-3330,1230,-3100,1480),('听雨村西北草地',1600,-20,1600,120)]
IN=[('龙眠潭北岸 山石里',-3400,-2735),('龙眠潭北岸东 山石里',-2700,-2735),('祭坛西北 山石里',40,-4025),('祭坛东北 山石里',640,-4015),('祭坛瀑布池',110,-3900),('祭坛东瀑布池',740,-3900),('南沿大岩石里',2745,3960),('雾隐岛东石堆上',-1210,-1330),('黑水关屋顶后',-1618,-3730),('祭坛门后水里',425,-4025)]
async def main():
    g=await boot('warrior',0,'T1',20)
    try:
        await g.ev(SET);await marsh(g,'pass');await settle(g);await hud(g,False);await g.ev(E("G.units=G.units.filter(u=>u.team===0);G.spawns=[];G.respawn=[];return 1"));await g.ev(CLOCK);S=[];L=[]
        for n,x,y,u,v in R:
            await put(g,x,y);await g.ev("__fr(40)");await settle(g,15,0);k=0;last=None
            r=await g.ev(E("let s=0,t=0,p=G.player;const f=drawGround;for(;t<900;t++){const dx=%f-p.x,dy=%f-p.y,d=Math.hypot(dx,dy);if(d<14)break;const X=p.x,Y=p.y;KEYS.d=dx/d>.38?1:0;KEYS.a=dx/d<-.38?1:0;KEYS.s=dy/d>.38?1:0;KEYS.w=dy/d<-.38?1:0;__fr(1);if(Math.hypot(p.x-X,p.y-Y)<.15){if(++s>40)break}else s=0}for(const k of 'adws')KEYS[k]=0;return [t,Math.round(p.x),Math.round(p.y),s>40]"%(u,v)))
            await g.ev("__fr(30)");await settle(g,10,.1);await g.ev("__fr(2)");S.append(await g.shot('t/r%d'%len(S),84));L.append('%s：%s 停在 %d,%d'%(n,'走不进去' if r[3] else '走到了',r[1],r[2]));print(L[-1],r,'目标',u,v)
        cells(S[:4],L[:4],'走路1',2,1000,82);cells(S[4:],L[4:],'走路2',2,1000,82);S=[];L=[]
        for n,x,y in IN:
            ok=await g.ev("QGeo.free(%f,%f)"%(x,y));await put(g,x,y);await g.ev("__fr(60)");await settle(g,15,0);await g.ev("__fr(3)");i=await g.ev("[Math.round(G.player.x),Math.round(G.player.y),QGeo.water(G.player.x,G.player.y)]");S.append(await g.shot('t/i%d'%len(S),84));L.append(n+' 水%d'%i[2]);print(n,ok,i)
        for k in range(0,len(S),6):cells(S[k:k+6],L[k:k+6],'人在石头里%d'%k,2,1000,82)
        print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])"));os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())

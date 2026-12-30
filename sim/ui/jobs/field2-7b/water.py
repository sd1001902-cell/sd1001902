# 下水、上岸、游、潜：假时钟一帧帧推，裁人物周围拼长条。参数：职业 性别
from f2 import *
async def crop(g,name,x=None,y=None,w=300,h=230):
    """以玩家为中心裁一块（页面像素）"""
    p=await g.ev(E("const a=W2S(G.player.x,G.player.y),s=CSSH/LH;return [a[0]*s,a[1]*s,G.player.x,G.player.y,G.ql.sub?3:QGeo.water(G.player.x,G.player.y)]"))
    X=max(0,min(g.w-w,p[0]-w/2));Y=max(0,min(g.h-h,p[1]-h*.62));f=await g.shot(name,88,{'x':X,'y':Y,'width':w,'height':h});return f,p
def strip(items,out,cols=5,w=360):
    return sheet([a for a,_ in items],out,cols,w,['x%d y%d 水%d'%(p[2],p[3],p[4]) for _,p in items],84)
async def walk(g,frames,every,tag,**keys):
    L=[]
    await g.ev(E("for(const k of ['a','d','w','s'])KEYS[k]=0;"+''.join("KEYS.%s=1;"%k for k in keys)+"return 1"))
    for i in range(0,frames,every):
        await g.ev("__fr(%d)"%every);L.append(await crop(g,'t/%s%03d'%(tag,i)))
    await g.ev(E("for(const k of ['a','d','w','s'])KEYS[k]=0;return 1"));return L
async def main():
    cls,sex=sys.argv[1],sys.argv[2];g=await boot(cls,0,'T1',20,'seal' if sex=='male' else 'star',sex)
    try:
        await g.ev(SET);await marsh(g,'shoal');await settle(g);await g.ev(E("G.units=G.units.filter(u=>u.team===0);G.spawns=[];G.respawn=[];return 1"));await hud(g,False)
        await g.ev(CLOCK);await g.ev("__fr(5)")
        # 1. 沙滩走进浅水再到深水
        await put(g,-2440,640);await g.ev("__fr(40)");A=await walk(g,300,20,'in',d=1);strip(A,'%s_%s_1下浅滩'%(cls,sex))
        await put(g,-1480,560);await g.ev("__fr(60)");await settle(g,8,0);A=await walk(g,160,16,'dp',d=1);strip(A,'%s_%s_2浅到深'%(cls,sex))
        # 2. 深水里八个方向、停下漂着
        await put(g,-600,700);await g.ev("__fr(60)");await settle(g,8,0);B=[]
        for k in [dict(d=1),dict(d=1,s=1),dict(s=1),dict(a=1,s=1),dict(a=1),dict(a=1,w=1),dict(w=1),dict(d=1,w=1)]:B+=await walk(g,36,36,'dir%s'%''.join(k),**k)
        for i in range(4):await g.ev("__fr(24)");B.append(await crop(g,'t/idle%d'%i))
        strip(B,'%s_%s_3深水八向和停'%(cls,sex),4)
        # 3. 深水上岸（芦荡码头）
        await put(g,-236,2230);await g.ev("__fr(60)");await settle(g,10,0);A=await walk(g,150,15,'up',w=1);strip(A,'%s_%s_4游上码头'%(cls,sex))
        print('报错',g.errors[:5])
    finally:await bye(g)
if __name__=="__main__":asyncio.run(main())

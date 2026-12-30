# 骑着马进青岚泽、没骑马进青岚泽：按钮、速度、能不能下马
from f2 import *
async def main():
    g=await boot('warrior',0,'T1',20)
    try:
        await g.ev(SET);S=[];L=[]
        for ride in (1,0):
            r=await g.ev(E("G=null;CH.mounts={...(CH.mounts||{})};khMountGrant(CH,'horse',{source:'测试'});CH.khSaddle='horse';CH.khMounted=%d;saveGame();return [khRideOf(CH),khSelectedRide(CH)]"%ride));print('骑乘状态',ride,r)
            await city(g);await marsh(g,'seal');await settle(g)
            for nm,x,y,sub in (('陆地',-3300,2350,0),('浅水',-2000,640,0),('深水',-600,700,0),('水下',260,-944,1)):
                if sub:await marsh(g,'sub',2)
                await g.ev(E("G.units=G.units.filter(u=>u.team===0);G.spawns=[];G.respawn=[];return 1"));await put(g,x,y);await settle(g)
                await g.ev(CLOCK if not await g.ev("window.__ck||0") else E("if(window.__ck===2){window.__ck=0};return 1"));
                if await g.ev("window.__ck")!=1:await g.ev(CLOCK)
                await g.ev("__fr(5)");a=await g.ev("[G.player.x,G.player.y]");await g.ev(E("KEYS.d=1;return 1"));await g.ev("__fr(120)");b=await g.ev("[G.player.x,G.player.y]")
                i=await g.ev(E("return {ride:G.khRide,avail:khMountAvailable(G),btn:!!HUD.mount,spd:khRideSpeed(G,G.player)}"))
                f=await g.shot('t/m%d%s'%(ride,nm),84);S.append(f);L.append('%s进来 · %s 两秒走 %d'%('骑马' if ride else '没骑',nm,b[0]-a[0]));print(L[-1],i)
                await g.ev(E("KEYS.d=0;return 1"));await g.ev("__fr(10)")
            await g.ev("__clkOff()")
        sheet(S,'骑马进青岚泽',4,560,L,82);print('报错',g.errors[:5]);os.system('rm -rf '+os.path.join(OUT,'t'))
    finally:await bye(g)
asyncio.run(main())

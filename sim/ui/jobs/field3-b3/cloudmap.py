# 云上回信：python3 cloudmap.py grid | walk | fly | yards [w h]
from f3 import *
async def up(g,cloud=None):
    """从冰镜湖正常上山，返回是否成功"""
    await setrv(g,rv1(20,20,'s',sides=SIDES_S,idz='s10',cloud=cloud));await ridge(g,'youshan','s10')
    await g.ev(FORCE);await g.ev(E("window.__c=0;Ridge.cross().then(r=>window.__c=r?1:2);return 1"));r=await wait(g,'window.__c',60)
    await g.ev(CLOCK);await asyncio.sleep(.3);await fr(g,90);return r,await g.ev("[!!G.ridge.cloud,G.ridge.id]")
async def uv(g,u,v,free=True):return await hero(g,u/.85,v/.527,free)
async def main():
    mode=sys.argv[1];w=int(sys.argv[2]) if len(sys.argv)>2 else 844;h=int(sys.argv[3]) if len(sys.argv)>3 else 390
    g=await boot(cls='warrior',gear='T3',w=w,h=h,dpr=2 if w<1000 else 1.5);print('上山',await up(g));tag='%d'%w if w!=844 else ''
    if mode=='grid':      # 云上整片天空（飞行能看到的范围），界面藏掉
        await hud(g,False);out=[];lab=[];await g.ev(E("Ridge.QLand.prepare('s13');return 1"));await asyncio.sleep(3)
        for v in (-760,-480,-200,80,360):
            for u in (-3420,-2790,-2160,-1530,-900,-270,360):
                await uv(g,u,v);await cam(g,u/.85,v/.527);await fr(g,12);f=await g.shot('q%d_%d'%(u,v),q=88);out.append(f);lab.append('(%d,%d)'%(u,v))
        for i in range(0,len(out),4):sheet(out[i:i+4],'Q_%02d'%(i//4),2,800,lab[i:i+4],q=85)
        for f in out:os.remove(f)
    if mode=='walk':
        await cam(g)
        for nm,u,v in (('湖中',0,42),('渔棚',-196,-30),('钓孔',-308,60),('松',229,175),('去风炉镇路牌',-80,-70),('湖东岸',340,40),('湖南岸',0,180),('西岸',-412,70),('山口路',-830,164),('山口索架',-1010,186),('山口西',-1120,230),('台中',-3180,-430),('分信人',-2800,-450),('台西',-3370,-400),('风轮院',-2960,-440),('台东',-2700,-430),('台南沿',-3064,-330)):
            await uv(g,u,v);await fr(g,150);await g.shot('w_'+nm,q=86);print(nm,await g.ev("[G.ridge.id,HUD.ctxOn?HUD.ctxOn.s:'',G.npcs.length]"))
    if mode=='yards':
        for yid,pts in (('street',((-2036,1086),(-1928,1010),(-1689,1000),(-1520,1030),(-1700,1150),(-2100,1093),(-1400,960))),('forge',((28,1045),(-484,990),(-310,970),(-156,1080),(-38,1000),(80,1010),(-560,1100),(120,1120))),('wharf',((1261,1070),(1002,1035),(1372,1035),(892,1110),(1504,1030),(1590,1080),(946,1071)))):
            await g.ev(E("const q=Ridge.QL;Ridge.CloudRun;return 1"))
            await g.ev(E("window.__p=0;Ridge.QLand.prepare('%s').then(()=>window.__p=1);return 1"%yid));await wait(g,'window.__p',30)
            print(yid,await g.ev(E("const c=CH.ridgeV1.cloud||(CH.ridgeV1.cloud={});const g=G;g.ridge.id='%s';return 1"%yid)))
            for i,(u,v) in enumerate(pts):
                await uv(g,u,v);await g.ev(E("G.ridge.id=Ridge.QGeo.zone(G.player.x,G.player.y);return G.ridge.id"));await fr(g,60);await g.shot('y%s_%s_%d'%(tag,yid,i),q=86)
                print(yid,i,(u,v),await g.ev("[G.ridge.id,Math.round(G.player.x*.85),Math.round(G.player.y*.527),G.npcs.map(n=>n.n)]"))
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
if __name__=='__main__':asyncio.run(main())

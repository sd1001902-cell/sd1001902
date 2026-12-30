# 竞技场里对手有多少时间站在技能键底下；把镜头往右挪多少能解决。参数：宽 高
from pv2 import *
async def main():
    w,h=int(sys.argv[1]),int(sys.argv[2]);R={}
    for cls,tr in (('mage',0),('hunter',0),('warrior',1)):
        g=await boot(cls=cls,tree=tr,w=w,h=h,dpr=1);await city(g);await ready(g);await g.ev("window.__shift=0")
        for i in range(12):
            f=[('mage',0),('hunter',2),('priest',0),('warrior',1),('rogue',0),('paladin',2)][i%6];await duel(g,f[0],f[1],2,.05);await g.ev("G.auto=true")
            for k in range(200):
                r=await g.ev(E("__until(5,()=>G.state!=='play',60);const O=G.arena.b,q=W2S(O.x,O.y),z=VIEW.z,pts=[[q[0],q[1]],[q[0],q[1]-22*z],[q[0],q[1]-46*z]],c=s=>pts.filter(p=>HUD.btn.some(b=>b&&Math.hypot(b.x-p[0]+s,b.y-p[1])<b.r+4)).length;return [G.state,c(0),c(30),c(50),c(70),aMelee(O)?1:0]"))
                if r[0]!='play':break
                key=(cls,'近战' if r[5] else '远程');x=R.setdefault(key,[0]*6);x[0]+=1
                for j,v in enumerate(r[1:5]):x[1+j]+=1 if v>=2 else 0
                x[5]+=1 if r[1]>=1 else 0
        await faults(g);await bye(g)
    for k,x in R.items():say(k,'采样',x[0],'身子大半被键盖住 %.0f%%'%(100*x[1]/x[0]),'只碰到一点也算 %.0f%%'%(100*x[5]/x[0]),'镜头右移 30/50/70 以后 %.0f%% / %.0f%% / %.0f%%'%tuple(100*v/x[0] for v in x[2:5]))
asyncio.run(main())

# 雪山 18 处原画的四条边：左、右、上、下各拍一张。python3 edges.py 第几份 共几份
from f3 import *
async def main():
    i0,n0=int(sys.argv[1]),int(sys.argv[2]);g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2);print('进图',await into(g,'youshan',rv1(20,20,'s',sides=SIDES_S)));await hud(g,False);out=[];lab=[]
    for n in range(18):
        if n%n0!=i0:continue
        z='s%02d'%(n+1);q=await g.ev("[Ridge.QPts['%s'].x,Ridge.QPts['%s'].y]"%(z,z));await hero(g,q[0],q[1])
        for nm,dx,dy in (('左',-432,0),('右',432,0),('上',0,-200),('下',0,200)):
            x,y=q[0]+dx/.85,q[1]+dy/.527;await cam(g,x,y);await g.ev(CALM);await fr(g,6)
            f=await g.shot('e%s%s'%(z,nm),q=90,clip=dict(x=212,y=70,width=420,height=250));out.append(f);lab.append('%s %s边'%(NAME[z],nm))
    for i in range(0,len(out),24):sheet(out[i:i+24],'ED%d_%02d'%(i0,i//24),4,390,lab[i:i+24],q=88)
    big=[f for f in out]
    for i in range(0,len(big),12):sheet(big[i:i+12],'EB%d_%02d'%(i0,i//12),4,600,lab[i:i+12],q=86)
    for f in out:os.remove(f)
    print('报错',g.errors[:5]);await bye(g)
asyncio.run(main())

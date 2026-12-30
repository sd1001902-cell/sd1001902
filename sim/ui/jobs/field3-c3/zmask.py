# 每处地标叠“走不进去”的范围：python3 zmask.py youshan|zhuolu
from f3 import *
async def main():
    zone=sys.argv[1];k='s' if zone=='youshan' else 'g';g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2);print('进图',await into(g,zone,rv1(20,20,'s',sides=SIDES_S) if k=='s' else rv1(20,40,'g',sides=SIDES_G)));await hud(g,False);out=[];lab=[]
    for n in range(18):
        z='%s%02d'%(k,n+1);q=await g.ev("[Ridge.QPts['%s'].x,Ridge.QPts['%s'].y]"%(z,z));await hero(g,q[0],q[1]+95);await cam(g,*q);await tiles(g,*q);await g.ev(CALM);await fr(g,40);await mask(g);await asyncio.sleep(.05);f=await g.shot('z'+z,q=80);await mask(g,False);out.append(f);lab.append(z+NAME[z])
    for i in range(0,18,6):sheet(out[i:i+6],'ZM_%s_%d'%(k,i//6),2,784,lab[i:i+6],q=82)
    for f in out:os.remove(f)
    # 沿台阶、门洞、桥、浅滩走一趟：用游戏自己的寻路看两头通不通
    pts={'s':[('s01','北面石阶',345,30,345,75),('s08','东侧石阶',385,30,360,95),('s09','西侧石阶',60,60,60,120),('s09','东侧石阶',372,60,372,120),('s12','木架下',330,90,330,130),('s13','村后石阶',215,10,215,95),('s15','断口西到东',95,110,140,110),('s15','北面石栏路',110,33,300,33),('s18','门洞',214,10,214,120),('s11','南口台阶',245,170,245,205),('s06','踏石过溪',95,100,340,100),('s03','木台',245,75,290,75)],'g':[('g10','石阶',300,40,240,110),('g11','石板路',60,170,330,95),('g15','浅滩过河',215,60,215,185),('g16','断戟门洞',212,30,212,140),('g06','瀑布前浅水',180,90,260,110),('g05','浅滩',110,70,130,150),('g12','观海门台阶',80,78,80,110)]}[k]
    for z,nm,a,b,c,d in pts:
        r=await g.ev(E("const A=Ridge.QXY('%s',%d,%d),B=Ridge.QXY('%s',%d,%d),Q=Ridge.QGeo;const fa=Q.free(A.x,A.y),fb=Q.free(B.x,B.y);const s=Q.snap(A.x,A.y),e=Q.snap(B.x,B.y);const r=Q.path(s.x,s.y,e.x,e.y);let L=0,x=s.x,y=s.y;for(const p of r){L+=Math.hypot(p.x-x,p.y-y);x=p.x;y=p.y}return [fa,fb,Math.round(L),Math.round(Math.hypot(s.x-e.x,s.y-e.y)),Math.round(Math.hypot(s.x-A.x,s.y-A.y)),Math.round(Math.hypot(e.x-B.x,e.y-B.y))]"%(z,a*2,b*2,z,c*2,d*2)));print(NAME[z],nm,'两头能站',r[:2],'路长/直线',r[2:4],'离画上位置',r[4:])
    print('报错',g.errors[:5]);await bye(g)
asyncio.run(main())

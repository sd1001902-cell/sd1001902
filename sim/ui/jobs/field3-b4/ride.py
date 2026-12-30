# 骑乘和步行穿行：树后、门下、桥上、栈道、洞口；真走一段看镜头和遮挡。python3 ride.py youshan|zhuolu [坐骑]
from f3 import *
async def main():
    zone=sys.argv[1];m=sys.argv[2] if len(sys.argv)>2 else 'horse';k=zone=='youshan'
    g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2)
    print('坐骑',await g.ev(E("khMountGrant(CH,'%s');khMountChoose(CH,'%s');return [khRideOf(CH),Object.keys(KH_MOUNTS)]"%(m,m))));print('进图',await into(g,zone,rv1(20,20,'s',sides=SIDES_S) if k else rv1(20,40,'g',sides=SIDES_G)))
    out=[];lab=[]
    async def snap(nm,t):f=await g.shot(nm,q=86);out.append(f);lab.append(t)
    P={'s':[('s15',300,150,'断桥桥面'),('s15',174,223,'断桥西头'),('s11',400,215,'岩蜜栈栈道'),('s11',433,330,'栈道南口台阶'),('s09',137,199,'绕瀑石阶'),('s09',432,215,'黑水之门前'),('s10',560,245,'冰面钓孔旁'),('s06',438,201,'溪里浅石'),('s13',307,182,'云梯村口'),('s12',514,145,'绳梯旁'),('s16',432,206,'飞雪台'),('s17',425,240,'雪驿院里'),('s03',433,140,'试风崖木台'),('s03',560,280,'冰沟边'),('s07',300,212,'地火谷'),('s08',301,175,'铁匠铺前'),('s18',432,111,'东天口门洞'),('s02',318,147,'黑水滩岸边')],
       'g':[('g01',318,257,'巨盾羊圈前'),('g02',262,171,'逐水营'),('g03',231,133,'巨犀石刻'),('g06',253,146,'白瀑湾石壁'),('g06',424,176,'瀑布前'),('g08',201,157,'肋骨下'),('g08',288,203,'肋骨旁'),('g09',432,132,'虎爪岩'),('g11',480,145,'独木下'),('g11',423,219,'巨轮旁'),('g12',282,189,'观海门'),('g12',420,253,'旧河床'),('g14',421,147,'掌印石台'),('g15',573,143,'渡口'),('g16',424,179,'断戟门下'),('g16',380,141,'北极天柜门'),('g17',334,132,'伏雷原'),('g18',305,237,'归牧谷')]}['s' if k else 'g']
    for id,sx,sy,nm in P:
        q=await g.ev("(()=>{const p=Ridge.QXY('%s',%d,%d);return [p.x,p.y]})()"%(id,sx,sy));await g.ev("CH.khMounted=1;khMountSync(G,CH)");h=await hero(g,*q);await tiles(g,*q);await g.ev(CALM);await fr(g,110);await snap('r_%s_%d'%(id,sx),NAME[id]+' '+nm);print(id,nm,h,await g.ev("[!!G.khRide||khRideOf(CH),G.ridge.id]"))
    for i in range(0,len(out),6):sheet(out[i:i+6],'R%s_%s_%02d'%('s' if k else 'g',m,i//6),2,790,lab[i:i+6],q=84)
    # 真骑：从一处自动寻路到下一处，每 1.5 秒看一眼，记卡住和进墙
    legs=[('s01','s02'),('s09','s10'),('s13','s15'),('s17','s18'),('s11','s12')] if k else [('g01','g02'),('g06','g12'),('g15','g18'),('g16','g17'),('g10','g11')]
    out2=[];lb2=[]
    for a,b in legs:
        await g.ev(E("Ridge.QL.setup('%s');return 1"%a));await g.ev(FORCE);await cam(g);await g.ev(CALM);await g.ev("CH.khMounted=1;khMountSync(G,CH)");await fr(g,40)
        await g.ev(E("const p=Ridge.QL.spawn('%s');Ridge.QL.nav(p,'%s',12);return !!G.ridge.road"%(b,b)));bad=0;t=0;last=None;stuck=0
        while t<90:
            r=await g.ev(E("let bad=0;for(let i=0;i<45;i++){__fr(1);if(!Ridge.QGeo.free(G.player.x,G.player.y))bad++;G.player.hp=G.player.hpMax}if(G.ridge.wild)G.ridge.wild.quiet=1e9;return [Math.round(G.player.x),Math.round(G.player.y),bad,!!G.ridge.road,G.ridge.id]"));t+=.75;bad+=r[2]
            if last and abs(r[0]-last[0])+abs(r[1]-last[1])<6 and r[3]:stuck+=1
            last=r
            if int(t/.75)%6==0 and len(out2)<16:f=await g.shot('n%s_%d'%(a,int(t*100)),q=82);out2.append(f);lb2.append('%s→%s %.1f秒'%(NAME[a],NAME[b],t))
            if not r[3]:break
        print('骑行',a,b,'用时',t,'到',r,'进墙帧',bad,'原地',stuck)
    for i in range(0,len(out2),9):sheet(out2[i:i+9],'N%s_%02d'%('s' if k else 'g',i//9),3,530,lb2[i:i+9],q=80)
    for f in out+out2:os.remove(f)
    print('报错',g.errors[:5],await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])"));await bye(g)
asyncio.run(main())

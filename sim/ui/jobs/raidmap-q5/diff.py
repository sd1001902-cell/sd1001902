# 普通和英雄的地图是不是一样：地图数据逐项比，再各在同一批站位拍一张比像素。diff.py 团本
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rmlib import *
dg=sys.argv[1]
Q=E("const M=G.map;const f=o=>JSON.stringify(o,(k,v)=>typeof v==='function'?undefined:v);const H=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h+'/'+s.length};const o={};for(const k in M){try{o[k]=H(f(M[k])||'')}catch(e){o[k]='环'}}o.rooms=typeof ydRooms!=='undefined'?H(f(ydRooms)):0;o.boss=G.bossU.map(b=>[b.mob,Math.round(b.x),Math.round(b.y)]);o.packs=G.units.filter(e=>e.team===1&&e.kind!=='boss').length;return o")
P={'youdu':[(-1590,1160),(-1590,-1210),(1550,-1210),(-1680,-6050),(1520,-6100),(8060,-6570),(8230,-3850),(4710,-1100),(8590,1670)],'tianqing':[(2250,2050),(870,2050),(-750,2050),(-2130,2050),(-2250,320),(-2250,-1162),(-2250,-2067),(68,-2050),(1313,-2050),(2428,-2050),(1875,580),(-375,580)],'night':[(-6300,960),(-4375,960),(-2625,960),(-875,1200),(-700,-960),(-2100,-960),(-3110,-960),(-4900,-960),(-6300,-960),(700,960),(2100,960),(3560,960),(4900,960),(6300,960),(875,-960),(2625,-900)]}[dg]
async def main():
    D={}
    for h in (0,1):
        g=await go(dg,bool(h));await g.ev("khSuspended=true;1");await hud(g,False)
        D[h]=await g.ev(Q)
        await g.ev(E("__T.clear();for(const b of G.bossU){b.hidden=1}return 1"))
        for i,(x,y) in enumerate(P):
            await at(g,x,y);await g.shot('d_%s_%d_%02d'%(dg,h,i),88)
        print('难度',h,'错',g.errors[:3],await g.ev("khFaults().length"));await bye(g)
    same=[k for k in D[0] if D[0][k]==D[1].get(k)];dif=[k for k in D[0] if D[0][k]!=D[1].get(k)]
    print('一样的字段',len(same),'不一样的',dif)
    for k in dif:print(k,str(D[0][k])[:300],'||',str(D[1].get(k))[:300])
    from PIL import ImageChops,ImageStat
    pp=[];lab=[]
    for i,(x,y) in enumerate(P):
        a=Image.open(os.path.join(OUT,'d_%s_0_%02d.jpg'%(dg,i))).convert('RGB');b=Image.open(os.path.join(OUT,'d_%s_1_%02d.jpg'%(dg,i))).convert('RGB')
        m=ImageStat.Stat(ImageChops.difference(a,b)).mean;print(i,(x,y),'平均差 %.2f'%(sum(m)/3))
        pp+=['d_%s_0_%02d'%(dg,i),'d_%s_1_%02d'%(dg,i)];lab+=['普通 (%d,%d)'%(x,y),'英雄 差%.1f'%(sum(m)/3)]
    for i in range(0,len(pp),8):sheet(pp[i:i+8],'D_%s_%d'%(dg,i//8),2,620,lab[i:i+8],78)
    for nm in pp:
        f=os.path.join(OUT,nm+'.jpg');im=Image.open(f).convert('RGB');im.resize((1000,int(im.height*1000/im.width))).save(f,quality=74)
asyncio.run(main())

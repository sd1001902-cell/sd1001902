# 按格拍满整张图：python3 grid.py youshan 起始行 行数 [overlay]
from f3 import *
async def main():
    zone=sys.argv[1];j0=int(sys.argv[2]);nj=int(sys.argv[3]);k=zone=='youshan'
    g=await boot(cls='mage',gear='T3',w=844,h=390,dpr=2)
    print('进图',await into(g,zone,rv1(0,20,'s') if k else rv1(20,40,'g',sides=SIDES_G)))
    await hud(g,False)
    X=[round(v) for v in np.linspace(*((-4099,4099,10) if k else (-4291,4291,11)))];Y=[round(v) for v in np.linspace(-3716,3716,12)]
    raw=[];ov=[];lab=[];t0=time.time()
    for j in range(j0,min(12,j0+nj)):
        for i,x in enumerate(X):
            y=Y[j];await cam(g,x,y);h=await hero(g,x,y);t=await tiles(g,x,y);await g.ev(CALM);await fr(g,16)
            n=await g.ev("(()=>{let b=null,d=1e12;for(const p of Object.values(Ridge.QPts))if(p.id[0]==='%s'){const q=(p.x-(%d))**2+(p.y-(%d))**2;if(q<d){d=q;b=p}}return [b.id,b.n,Math.round(b.x),Math.round(b.y)]})()"%('s' if k else 'g',x,y))
            nm='c%02d_%02d'%(j,i);p=await g.shot(nm,q=90);st=stats(p)
            cells=[]
            for v in range(3):
                for u in range(5):cells.append(stats(p,(u/5,v/3,(u+1)/5,(v+1)/3))['sharp'])
            f=await mask(g);await asyncio.sleep(.05);q=await g.shot(nm+'m',q=72);await mask(g,False)
            print(J(dict(z=zone,i=i,j=j,x=x,y=y,near=n,hero=h,tiles=t,free=round(f,3) if isinstance(f,(int,float)) else f,**st,cells=cells)))
            raw.append(p);ov.append(q);lab.append('%d-%d %s (%d,%d) 人%s'%(j,i,n[1],x,y,'' if h[2] else '!'))
    for a in range(0,len(raw),4):sheet(raw[a:a+4],'%s_%02d_%02d'%('S' if k else 'G',j0,a//4),2,800,lab[a:a+4],q=86)
    for a in range(0,len(ov),9):sheet(ov[a:a+9],'%sm_%02d_%02d'%('S' if k else 'G',j0,a//9),3,530,lab[a:a+9],q=76)
    for p in raw+ov:os.remove(p)
    print('报错',g.errors[:5],'用时',round(time.time()-t0));await bye(g)
asyncio.run(main())

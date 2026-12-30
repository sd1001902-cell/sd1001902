# 怪和地面分不分得开：同一处拍两张（有怪、没怪），比出怪身上和脚边一圈地面的色差。python3 contrast.py youshan|zhuolu|marsh|waste
from f3 import *
def lab(a):
    a=np.where(a/255>.04045,((a/255+.055)/1.055)**2.4,a/255/12.92);x=a@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/np.array([.9505,1,1.089]);f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116);return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
def grow(m,n):
    for _ in range(n):
        q=m.copy();q[1:]|=m[:-1];q[:-1]|=m[1:];q[:,1:]|=m[:,:-1];q[:,:-1]|=m[:,1:];m=q
    return m
async def main():
    zone=sys.argv[1];g=await boot(cls='warrior',gear='T3',w=844,h=390,dpr=2)
    if zone in('youshan','zhuolu'):await into(g,zone,rv1(0,20,'s') if zone=='youshan' else rv1(20,20,'g'))
    elif zone=='marsh':print(await marsh(g,'reed'));await g.ev(FORCE);await g.ev(CLOCK)
    else:print(await south(g,zone,1100,800));await g.ev(FORCE);await g.ev(CLOCK)
    await hud(g,False)
    L=await g.ev("G.units.filter(u=>u.team===1&&u.alive).map(u=>[u.id,u.mob,u.name,u.x,u.y,u.zoneId||''])");seen={};pick=[]
    for u in L:
        if seen.get(u[1],0)<4:seen[u[1]]=seen.get(u[1],0)+1;pick.append(u)
    print(zone,'怪',len(L),'抽',len(pick));out=[];lb=[]
    for id,mob,name,x,y,z in pick:
        await g.ev(E("const u=G.byId[%d];u.x=u.px=%f;u.y=u.py=%f;const p=G.player;p.x=p.px=%f;p.y=p.py=%f;G.t+=0;return 1"%(id,x,y,x+260,y+190)));await cam(g,x,y-20)
        if zone=='zhuolu':await tiles(g,x,y)
        await fr(g,8);await g.ev("window.__pu=G.units");f=await g.shot('a',q=95)
        await g.ev(E("window.__hide=1;const k=G.units;G.__k=k;G.units=k.filter(u=>u===G.player);return 1"));await g.ev("window.__vt-=16.6");await fr(g,1);f2=await g.shot('b',q=95);await g.ev(E("G.units=G.__k;return 1"))
        A=np.asarray(Image.open(f).convert('RGB'),float);B=np.asarray(Image.open(f2).convert('RGB'),float);cx,cy=844,390+int(20*.85*.62*2);r=110;A=A[cy-r-40:cy+40,cx-r:cx+r];B=B[cy-r-40:cy+40,cx-r:cx+r];d=np.abs(A-B).sum(2)
        m=d>60;m[:44]=False   # 去掉头上的名字和血条
        if m.sum()<200:print(mob,'没分出来',int(m.sum()));continue
        ring=grow(m,16)&~grow(m,3);la,lb_=lab(A),lab(B);a,b=la[m].mean(0),lb_[ring].mean(0);edge=grow(m,2)&~m;inn=m&~(~grow(~m,0)|~grow(~m,0));
        de=float(np.sqrt(((a-b)**2).sum()));print(J(dict(z=zone,mob=mob,name=name,at=z,px=int(m.sum()),dE=round(de,1),怪亮=round(float(a[0]),1),地亮=round(float(b[0]),1),怪暗部比=round(float((la[m][:,0]<30).mean()),2),地暗部比=round(float((lb_[ring][:,0]<30).mean()),2))))
        c=Image.fromarray(A.astype('uint8'));c.save(os.path.join(OUT,'c_%s_%d.jpg'%(mob,seen[mob])),quality=90);out.append(os.path.join(OUT,'c_%s_%d.jpg'%(mob,seen[mob])));lb.append('%s dE%.0f'%(name,de));seen[mob]-=1
    for i in range(0,len(out),24):sheet(out[i:i+24],'C_%s_%d'%(zone,i//24),6,260,lb[i:i+24],q=85)
    for f in out:os.remove(f)
    for f in('a','b'):os.remove(os.path.join(OUT,f+'.jpg'))
    print('报错',g.errors[:5]);await bye(g)
asyncio.run(main())

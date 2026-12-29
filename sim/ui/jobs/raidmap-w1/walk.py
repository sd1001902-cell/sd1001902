# 走遍全图：walk.py 团本 第几份 一共几份 [hud=0/1]。藏界面、清怪，按网格把每个分区和每段路拍满。
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rmlib import *
import numpy as np
dg=sys.argv[1];part=int(sys.argv[2]);parts=int(sys.argv[3]);W=int(sys.argv[4]) if len(sys.argv)>4 else 844;H=int(sys.argv[5]) if len(sys.argv)>5 else 390
JSP=r"""(()=>{const L=[];
if(G.dgId==='youdu'){
 for(const h of ydRooms){const [l,t,r,b]=h.box;const P=[[0,0],[l*.55,t*.62],[r*.55,t*.62],[l*.55,b*.62],[r*.55,b*.62]];P.forEach((p,i)=>L.push([h.reg,h.key+'_'+i,h.n,h.x+p[0],h.y+p[1]]))}
 for(const [k,v] of Object.entries(ydNodes))if(!ydRooms.some(h=>h.key===k))L.push([ydRegion(v[0],v[1]),'n_'+k,v[2],v[0],v[1]]);
 for(const w of ydWays)if(w.l>560)L.push([ydRegion((w.x+w.X)/2,(w.y+w.Y)/2),'w_'+w.a+'_'+w.b,'路 '+w.a+'→'+w.b,(w.x+w.X)/2,(w.y+w.Y)/2]);
}else if(G.dgId==='tianqing'){
 for(const z of G.map.zones){const [l,t,r,b]=z.box;const P=[[0,0],[l*.6,t*.62],[r*.6,t*.62],[l*.6,b*.66],[r*.6,b*.66]];P.forEach((p,i)=>L.push([z.reg,'z'+z.id+'_'+i,z.n,z.x+p[0],z.y+p[1]]))}
 for(const w of G.map.cragWays)L.push([Math.max(G.map.zones[w.a-1].reg,G.map.zones[w.b-1].reg),'b'+w.a+'_'+w.b,'桥 '+w.a+'→'+w.b,(w.x+w.X)/2,(w.y+w.Y)/2]);
}else{
 for(const z of G.map.zones){const cols=z.id===17?[-.36,-.12,.12,.36]:[-.27,.27];let k=0;for(const v of [-.36,0,.36])for(const u of cols)L.push([z.reg,'z'+z.id+'_'+(k++),z.n,z.x+u*z.w,z.y+v*1920])}
}
return L.sort((a,b)=>a[0]-b[0]||0)})()"""
def met(p):
    im=Image.open(p).convert('L');a=np.asarray(im,dtype=np.float32);h,w=a.shape
    lap=np.abs(4*a[1:-1,1:-1]-a[:-2,1:-1]-a[2:,1:-1]-a[1:-1,:-2]-a[1:-1,2:])
    R,C=3,6;T=[]
    for i in range(R):
        row=[]
        for j in range(C):
            s=lap[i*(h-2)//R:(i+1)*(h-2)//R,j*(w-2)//C:(j+1)*(w-2)//C];b=a[i*h//R:(i+1)*h//R,j*w//C:(j+1)*w//C]
            row.append([round(float(s.mean()),2),round(float(b.mean()),1),round(float(b.std()),1)])
        T.append(row)
    return T
async def main():
    g=await go(dg,w=W,h=H);L=await g.ev(JSP)
    if isinstance(L,dict):print(L);return
    L=[x for i,x in enumerate(L) if i*parts//len(L)==part];print('要拍',len(L));reg=0;out=[]
    await hud(g,False);await g.ev("khSuspended=true;1")
    for r,k,n,x,y in L:
        if r>reg:await g.ev(E("__T.clear();__T.upto(%d);__T.tick(5);return 1"%r));reg=r
        q=await at(g,x,y)
        if isinstance(q,dict):print('错',k,q);continue
        p=await g.shot('w_%s'%k,84);out.append(dict(k=k,n=n,x=x,y=y,q=q,m=met(p)))
    print(json.dumps(dict(dg=dg,part=part,rows=out,err=g.errors[:6],faults=await g.ev("typeof khFaults==='function'?khFaults().slice(0,4).map(r=>String(r.text||r).slice(0,300)):[]")),ensure_ascii=False))
    # 拼成大图省流量，单张也留压缩版
    names=['w_%s'%o['k'] for o in out];lab=['%s %s'%(o['k'],o['n']) for o in out]
    for i in range(0,len(names),6):sheet(names[i:i+6],'S_%s_%02d_%d'%(dg,part,i//6),2,820,lab[i:i+6],80)
    for nm in names:
        f=os.path.join(OUT,nm+'.jpg');im=Image.open(f).convert('RGB');im.resize((1266,int(im.height*1266/im.width))).save(f,quality=78)
    await bye(g)
asyncio.run(main())

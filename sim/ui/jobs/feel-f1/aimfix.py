# 拖选三处改法，改前改后同一套测：A 拖回来取消的范围、B 甩长了准星不跳、C 右边远的够得到。参数：宽 高 职业 主修
import sys
from fk import *
W,H,cls,tree=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],int(sys.argv[4])
G0=r"""(()=>{window.__go=(key,pts)=>{const b=key>=0?HUD.btn[key]:HUD.cyc,u=LH/CSSH;__pt('down',7,b.x,b.y);__fr(1);if(!khAim)return null;for(const [x,y,n] of pts){const x0=khAim.px,y0=khAim.py,X=clamp(b.x+x*u,2,LW-2),Y=clamp(b.y+y*u,2,LH-2);for(let i=1;i<=(n||4);i++){__pt('move',7,x0+(X-x0)*i/(n||4),y0+(Y-y0)*i/(n||4));__fr(1)}}return khAim?khAim.pick:null};
window.__rel=()=>{const p0=G.input.press.length,a=khAim;if(!a)return null;__pt('up',7,a.px,a.py);const r=[G.input.press.length-p0,G.input.target||0];__fr(3);return r};window.__spot0=khAimSpot;window.__fit0=khAimFit;return 1})()"""
PATCH=r"""(()=>{khAimFit=function(a,vx,vy){const fit=(need,room)=>clamp(need/Math.max(14,khAimReach((room-2)/a.u-KH_AIM.dead)),1,5);return [vx>0?fit(Math.max(150,LW-SAFE.r-6-a.sx),LW-a.x):1,vy>0?fit(90,LH-a.y):1]};
khAimSpot=function(g,a,list){const vx=a.px-a.x,vy=a.py-a.y,L=Math.hypot(vx,vy),l=L/a.u,D=KH_AIM.dead;[a.sx,a.sy]=khAimSelf(g);
 const on=list.some(q=>Math.abs(a.px-q.x)<=q.hw+12*a.u&&Math.abs(a.py-q.y)<=q.hh+12*a.u);
 if(a.finger?l<KH_AIM.back:l>KH_AIM.finger&&on)a.finger=!a.finger;
 if(a.finger)return [a.px,a.py,true];
 if(l<=(a.far>34?22:D))return [a.sx,a.sy,false];
 const [kx,ky]=khAimFit(a,vx,vy),far=Math.max(60,...list.map(q=>Math.hypot(q.x-a.sx,q.y-a.sy)))+34,r=khAimReach(l-D);
 let dx=vx/L*r*kx,dy=vy/L*r*ky;const m=Math.min(1,far/Math.hypot(dx,dy));dx*=m;dy*=m;
 return [clamp(a.sx+dx,SAFE.l+6,LW-SAFE.r-6),clamp(a.sy+dy,12,LH-12),true]};return 1})()"""
UNP="(()=>{khAimSpot=window.__spot0;khAimFit=window.__fit0;return 1})()"
async def main():
    g=await boot(cls,tree,'T3',w=W,h=H)
    try:
        await kit(g);await g.ev(DUMMY);await go(g,'waste');await fr(g,40);await g.ev(G0);await g.ev(E("setAuto(false);G.khBasic=false;return 1"));P('== %dx%d %s'%(W,H,cls))
        async def lay(pos):
            return await g.ev(E("khReleaseControls();const L=__dummy(%s);%s__fr(24);return [L,khAimFoes(G).filter(q=>L.includes(q.u.id)).map(q=>[q.u.id,Math.round(q.x*CSSH/LH),Math.round(q.y*CSSH/LH)]),HUD.btn.map(b=>[Math.round(b.x*CSSH/LH),Math.round(b.y*CSSH/LH),Math.round(b.r*CSSH/LH)]),khAimSelf(G).map(v=>Math.round(v*CSSH/LH))]"%(json.dumps(pos),FULL)))
        for ver,js in (('现在',UNP),('改后',PATCH)):
            await g.ev(js);random.seed(11);P(' —— %s ——'%ver)
            await lay([(-60,0),(-60,-80),(60,-80),(150,20),(-160,30)])
            for sg in (5,7,10,13):
                ok=0;n=80
                for i in range(n):
                    an=random.uniform(2.6,4.4);ex,ey=random.gauss(0,sg),random.gauss(0,sg);await g.ev(E("%sreturn 1"%FULL));await g.ev("__go(0,[[%f,%f,6],[%f,%f,8]])"%(60*math.cos(an),60*math.sin(an),ex,ey));k=await g.ev('__rel()')
                    if k and k[0]==0:ok+=1
                P('  想取消：拖出去 60 像素再拖回键上，回位误差 %d 像素（%.1f 毫米）→ 取消成功 %d/%d'%(sg,sg*.1656,ok,n))
            # 近处的怪：离自己很近的能不能照样选到
            r=await lay([(70,10),(-70,10),(0,-70),(130,-10)]);ids=r[0];pos={q[0]:q[1:] for q in r[1]};me=r[3];hit=tot=0
            for key in (0,1,2):
                for i in range(3):
                    p=pos.get(ids[i])
                    if not p:continue
                    dx,dy=p[0]-me[0],p[1]-me[1];l=math.hypot(dx,dy)
                    for L in (18,24,30,36,44):
                        tot+=1;await g.ev(E("%sreturn 1"%FULL));await g.ev("__go(%d,[[%f,%f,4]])"%(key,dx/l*L,dy/l*L));await fr(g,2);a=await g.ev('khAim&&khAim.pick');await g.ev('__rel()');hit+=a==ids[i]
            P('  贴身三只，朝它拖 18–44 像素 → 选对 %d/%d'%(hit,tot))
            r=await lay([(-190,-40),(-60,-120),(120,-60)]);ids=r[0];pos={q[0]:q[1:] for q in r[1]};me=r[3]
            for i,nm in ((0,'最左那只'),(1,'左上那只')):
                o=[]
                for L in (60,80,100,112,120,135,150,170,190):
                    c=0
                    for key in (0,1):
                        p=pos.get(ids[i]);dx,dy=p[0]-me[0],p[1]-me[1];l=math.hypot(dx,dy);await g.ev(E("%sreturn 1"%FULL));await g.ev("__go(%d,[[%f,%f,5]])"%(key,dx/l*L,dy/l*L));await fr(g,2);a=await g.ev('khAim&&khAim.pick');await g.ev('__rel()');c+=a==ids[i]
                    o.append('%d:%d/2'%(L,c))
                P('  朝%s一甩，甩多长选得对 → %s'%(nm,'  '.join(o)))
            r=await lay([(110,-20),(250,-20),(-120,0)]);ids=r[0];pos={q[0]:q[1:] for q in r[1]};me=r[3]
            for key in (0,1):
                o=[]
                for i in (0,1):
                    p=pos.get(ids[i]);best=None
                    if not p:o.append('不在画面');continue
                    for L in range(14,112,4):
                        dx,dy=p[0]-me[0],p[1]-me[1];l=math.hypot(dx,dy);await g.ev(E("%sreturn 1"%FULL));await g.ev("__go(%d,[[%f,%f,2]])"%(key,dx/l*L,dy/l*L));await fr(g,3);a=await g.ev('khAim&&khAim.pick');await g.ev("(()=>{__pt('cancel',7,1,1);__fr(1);return 1})()")
                        if a==ids[i]:best=L;break
                    o.append('推 %d 像素选到'%best if best else '选不到')
                P('  键 %d 往右拖：近的%s，远的%s'%(key+1,*o))
            # 手指直接拖到怪身上：还管不管用
            r=await lay([(-190,-40),(-60,-120),(120,-60)]);ids=r[0];pos={q[0]:q[1:] for q in r[1]};b=r[2];c=0;n=0
            for key in (0,1,3):
                for i in range(3):
                    p=pos.get(ids[i]);n+=1;await g.ev(E("%sreturn 1"%FULL));await g.ev("__go(%d,[[%f,%f,16]])"%(key,p[0]-b[key][0],p[1]-b[key][1]));await fr(g,3);a=await g.ev('khAim&&khAim.pick');await g.ev('__rel()');c+=a==ids[i]
            P('  手指直接拖到怪身上 → 选对 %d/%d'%(c,n))
            if W!=844:continue
            p=pos.get(ids[0]);me=r[3];dx,dy=p[0]-me[0],p[1]-me[1];l=math.hypot(dx,dy);await g.ev("__go(0,[[%f,%f,6]])"%(dx/l*135,dy/l*135));await fr(g,12);await g.shot('fix_甩135_'+ver);await g.ev('__rel()')
        P('  存下的报错',await g.ev(FAULT),g.errors[:3])
    finally:await bye(g)
asyncio.run(main())

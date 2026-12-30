# 拖选的三个边界：拖回来取消要多准、甩得太长准星跳回手指、怪在键的右边够不够拖。参数：宽 高 职业 主修
import sys
from fk import *
W,H,cls,tree=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],int(sys.argv[4])
G0=r"""(()=>{window.__go=(key,pts)=>{const b=key>=0?HUD.btn[key]:HUD.cyc,u=LH/CSSH;__pt('down',7,b.x,b.y);__fr(1);if(!khAim)return null;for(const [x,y,n] of pts){const x0=khAim.px,y0=khAim.py,X=clamp(b.x+x*u,2,LW-2),Y=clamp(b.y+y*u,2,LH-2);for(let i=1;i<=(n||4);i++){__pt('move',7,x0+(X-x0)*i/(n||4),y0+(Y-y0)*i/(n||4));__fr(1)}}return khAim?{pick:khAim.pick,out:khAim.out,finger:khAim.finger,cx:khAim.cx*CSSH/LH,cy:khAim.cy*CSSH/LH,sx:khAim.sx*CSSH/LH,sy:khAim.sy*CSSH/LH}:null};
window.__rel=()=>{const p0=G.input.press.length,a=khAim;if(!a)return null;__pt('up',7,a.px,a.py);const r=[G.input.press.length-p0,G.input.target||0];__fr(3);return r};return 1})()"""
async def main():
    random.seed(5);g=await boot(cls,tree,'T3',w=W,h=H)
    try:
        await kit(g);await g.ev(DUMMY);await go(g,'waste');await fr(g,30);await g.ev(G0);await g.ev(E("setAuto(false);G.khBasic=false;return 1"));P('== %dx%d %s'%(W,H,cls))
        async def lay(pos):
            r=await g.ev(E("khReleaseControls();const L=__dummy(%s);%s__fr(24);return [L,khAimFoes(G).filter(q=>L.includes(q.u.id)).map(q=>[q.u.id,Math.round(q.x*CSSH/LH),Math.round(q.y*CSSH/LH)]),HUD.btn.map(b=>[Math.round(b.x*CSSH/LH),Math.round(b.y*CSSH/LH),Math.round(b.r*CSSH/LH)]),khAimSelf(G).map(v=>Math.round(v*CSSH/LH))]"%(json.dumps(pos),FULL)));return r
        # 1. 取消：拖出去 60 像素再拖回来，回来的位置带误差
        r=await lay([(-60,0),(-60,-80),(60,-80),(150,20),(-160,30)]);ids=r[0];P('  键 1 在',r[2][0],'自己在',r[3],'怪在',r[1])
        for sg in (3,5,7,10):
            ok=0;n=60;cast=0
            for i in range(n):
                an=random.uniform(2.6,4.4);ex,ey=random.gauss(0,sg),random.gauss(0,sg);await g.ev(E("%sreturn 1"%FULL))
                a=await g.ev("__go(0,[[%f,%f,6],[%f,%f,8]])"%(60*math.cos(an),60*math.sin(an),ex,ey));k=await g.ev('__rel()')
                if k and k[0]==0:ok+=1
                elif k:cast+=1
            P('  拖出去再拖回键上，手指回位误差约 %d 像素（%.1f 毫米）→ 取消成功 %d%%，误放 %d%%（键的半径 %d 像素）'%(sg,sg*.1656,100*ok/n,100*cast/n,r[2][0][2]))
        await g.ev("__go(0,[[-60,-20,6],[-18,-8,8]])");await fr(g,6);await g.shot('cancel_%d'%W);P('  回到离起点 (-18,-8) 时：',await g.ev("khAim&&[khAim.pick,khAim.out]"));await g.ev('__rel()')
        # 2. 甩长了：怪在左上、正左、右上，按方向甩，长度从 40 到 170
        r=await lay([(-190,-40),(-60,-120),(120,-60)]);ids=r[0];pos={q[0]:q[1:] for q in r[1]};me=r[3]
        for key in (0,1):
            for nm,i in (('最左那只',0),('左上那只',1),('右边那只',2)):
                p=pos.get(ids[i]);
                if not p:continue
                dx,dy=p[0]-me[0],p[1]-me[1];l=math.hypot(dx,dy);o=[]
                for L in (40,60,80,100,112,120,135,150,170):
                    await g.ev(E("%sreturn 1"%FULL));a=await g.ev("__go(%d,[[%f,%f,5]])"%(key,dx/l*L,dy/l*L));await fr(g,2);a2=await g.ev("khAim&&[khAim.pick,khAim.finger,Math.round(khAim.cx*CSSH/LH),Math.round(khAim.cy*CSSH/LH)]")
                    if L==135 and i==0 and key==0:await g.shot('long_%d'%W)
                    if L==100 and i==0 and key==0:await g.shot('long100_%d'%W)
                    k=await g.ev('__rel()');o.append('%d:%s%s'%(L,'对' if a2 and a2[0]==ids[i] else ('错(第%s只)'%(ids.index(a2[0])+1) if a2 and a2[0] in ids else '没亮'),'·准星跳到手指' if a2 and a2[1] else ''))
                P('  键 %d 朝%s甩 →'%(key+1,nm),'  '.join(o))
        # 3. 右边两只一远一近，从每个键往右拖，能不能选到远的
        r=await lay([(110,-20),(250,-20),(-120,0)]);ids=r[0];pos={q[0]:q[1:] for q in r[1]};me=r[3];P('  右边两只在',pos,'自己',me)
        for key in range(7):
            sk=await g.ev('!!khAimSkill(G,%d)'%key)
            if not sk:continue
            o=[]
            for i in (0,1):
                p=pos.get(ids[i])
                if not p:o.append('不在画面');continue
                best=None
                for L in range(14,112,3):
                    dx,dy=p[0]-me[0],p[1]-me[1];l=math.hypot(dx,dy);await g.ev(E("%sreturn 1"%FULL));a=await g.ev("__go(%d,[[%f,%f,2]])"%(key,dx/l*L,dy/l*L));await fr(g,3);a2=await g.ev("khAim&&[khAim.pick,khAim.finger,(LW-khAim.px)*CSSH/LH]");await g.ev("(()=>{__pt('cancel',7,1,1);__fr(1);return 1})()")
                    if a2 and a2[0]==ids[i]:best=(L,round(a2[2]));break
                o.append('推 %d 像素选到（离屏幕右边还有 %d）'%best if best else '选不到')
            P('  键 %d 往右拖：近的 %s；远的 %s'%(key+1,o[0],o[1]))
        P('  存下的报错',await g.ev(FAULT),g.errors[:3])
    finally:await bye(g)
asyncio.run(main())

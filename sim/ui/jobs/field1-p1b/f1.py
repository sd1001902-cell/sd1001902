# field1 公用：进图、挪人、等图、定镜头、带坐标刻度的截图
import sys
from kh import *
TRACK=r"""(()=>{if(window.__imgs)return 1;window.__imgs=new Map();const f=ChapterArt.background;ChapterArt.background=function(img,path,first){window.__imgs.set(img,path);return f.call(ChapterArt,img,path,first)};return 1})()"""
PEND="(()=>{let n=0;for(const [i,p] of window.__imgs)if(i.khLoading)n++;return [n,PineView.percent()]})()"
FACOF={'pine':'seal','bell':'seal','peach':'star','sun':'star','waste':'seal','hollow':'seal'}
PLAN=r"""(()=>{const z=G.pine.zone,m=DT.maps[z],K=G.pine.K,Q=G.pine.KY,Z=VIEW.z,hw=LW/2/Z,hh=LH/2/(Z*KY),lm=SCENE.lim;
const view=(x,y)=>{const fx=clamp(x*K,lm.x0+hw,lm.x1-hw),fy=clamp(y*Q-16,lm.y0+hh,lm.y1-hh);return [(fx-hw)/K,(fy-hh)/Q,(fx+hw)/K,(fy+hh)/Q]};
const S=16,X0=-96,Y0=-96,NX=Math.ceil((m.w+192)/S),NY=Math.ceil((m.h+192)/S),cand=[],need=new Uint8Array(NX*NY);
for(let y=8;y<m.h;y+=S)for(let x=8;x<m.w;x+=S)if(DT.free(z,x,y)){const v=view(x,y),c=[Math.ceil((v[0]+%PAD%-X0)/S),Math.ceil((v[1]+%PAD%-Y0)/S),Math.floor((v[2]-%PAD%-X0)/S)-1,Math.floor((v[3]-%PAD%-Y0)/S)-1];cand.push([x,y,c]);for(let j=Math.max(0,c[1]);j<=Math.min(NY-1,c[3]);j++)for(let i=Math.max(0,c[0]);i<=Math.min(NX-1,c[2]);i++)need[j*NX+i]=1}
let left=0;for(const v of need)left+=v;const total=left,out=[];
while(left>0&&out.length<140){let best=null,bv=0;for(const a of cand){const c=a[2];let v=0;for(let j=Math.max(0,c[1]);j<=Math.min(NY-1,c[3]);j++)for(let i=Math.max(0,c[0]);i<=Math.min(NX-1,c[2]);i++)v+=need[j*NX+i];if(v>bv){bv=v;best=a}}
 if(!best)break;const c=best[2];for(let j=Math.max(0,c[1]);j<=Math.min(NY-1,c[3]);j++)for(let i=Math.max(0,c[0]);i<=Math.min(NX-1,c[2]);i++)if(need[j*NX+i]){need[j*NX+i]=0;left--}
 out.push([best[0],best[1],bv])}
return {out,total,left,hw:hw/K,hh:hh/Q,z:Z,LW,LH,PXS}})()"""
async def settle(g,n=22,sec=9):
    await g.ev('__fr(2)');t=time.time()
    while time.time()-t<sec:
        r=await g.ev(PEND)
        if isinstance(r,list) and r[0]==0:break
        await asyncio.sleep(.06);await g.ev('__fr(1)')
    await g.ev('__fr(%d)'%n)
    return round(time.time()-t,2)
async def at(g,x,y,snap=True,n=22,face=None):
    """人放到图集坐标 (x,y)，镜头立刻跟到位"""
    r=await g.ev(E("const d=G.pine,q=%s,p=G.player;p.x=p.px=q.x*d.K;p.y=p.py=q.y*d.KY;p.mx=p.my=0;p.moving=0;p.hp=p.hpMax;d.stop&&d.stop();d.p.x=q.x;d.p.y=q.y;%sconst Z=VIEW.z,hw=LW/2/Z,hh=LH/2/(Z*KY),lm=SCENE.lim;CAM.x=clamp(p.x,lm.x0+hw,lm.x1-hw);CAM.y=clamp(p.y-16,lm.y0+hh,lm.y1-hh);FX.toast=FX.banner=null;return [Math.round(q.x*10)/10,Math.round(q.y*10)/10]"%("DT.snap(d.zone,%f,%f)"%(x,y) if snap else "{x:%f,y:%f}"%(x,y),'' if face is None else 'p.face=%f;'%face)))
    await settle(g,n);return r
async def cam(g):return await g.ev("(()=>{const c=G.pine.cam;return [c.x,c.y,c.x+LW/c.k,c.y+LH/c.ky,c.k,c.ky]})()")
def ruler(path,c,out=None,w=None,label='',boxes=None,q=80):
    """在截图四边画图集坐标刻度"""
    im=Image.open(path).convert('RGB');s=im.width/((c[2]-c[0]));sy=im.height/((c[3]-c[1]))
    if w:
        k=w/im.width;im=im.resize((w,int(im.height*k)),Image.LANCZOS);s*=k;sy*=k
    d=ImageDraw.Draw(im);F=font(13)
    for v in range(int(c[0]//50*50),int(c[2])+50,50):
        X=(v-c[0])*s
        if 0<X<im.width:
            big=v%100==0;d.line((X,0,X,9 if big else 5),fill='#ffe36b',width=1);d.line((X,im.height,X,im.height-(9 if big else 5)),fill='#ffe36b')
            if big:d.text((X+2,0),str(v),font=F,fill='#ffe36b',stroke_width=2,stroke_fill='#000')
    for v in range(int(c[1]//50*50),int(c[3])+50,50):
        Y=(v-c[1])*sy
        if 0<Y<im.height:
            big=v%100==0;d.line((0,Y,9 if big else 5,Y),fill='#8fe9ff',width=1)
            if big:d.text((2,Y),str(v),font=F,fill='#8fe9ff',stroke_width=2,stroke_fill='#000')
    if label:
        F2=font(16);tw=d.textlength(label,font=F2);d.rectangle((im.width-tw-8,im.height-21,im.width,im.height),fill='#000');d.text((im.width-tw-4,im.height-21),label,font=F2,fill='#fff')
    out=out or path;im.save(out,quality=q);return out
def grid(paths,out,cols=2,gap=3,q=80):
    ims=[Image.open(p) for p in paths]
    if not ims:return
    w=max(i.width for i in ims);h=max(i.height for i in ims);rows=-(-len(ims)//cols);s=Image.new('RGB',(cols*(w+gap),rows*(h+gap)),'#111')
    for i,im in enumerate(ims):s.paste(im,((i%cols)*(w+gap),(i//cols)*(h+gap)))
    s.save(out,quality=q);return out
async def start(zone,w=844,h=390,dpr=2,cls='warrior',fac=None,extra=None,clock=True,**kw):
    g=await boot(cls=cls,tree=0,gear='T3',lv=40,fac=fac or FACOF[zone.rstrip('+')],w=w,h=h,dpr=dpr,**kw)
    await g.ev(TRACK)
    if extra:print('extra',await g.ev(E(extra)))
    if zone.startswith('hollow'):      # 井下要剧情走到第 12 步；hollow+ 表示骨桥已放平
        await south(g,'waste');op=zone.endswith('+');zone='hollow'
        print('hollow',await g.ev(E("const s=G.pine.state;s.story.i=12;s.hollow=%s;G.pine.save&&G.pine.save();return [CH.southV1.story.i,CH.southV1.hollow]"%('{bridge:1,mirror:1,basket:1,boat:1,seen:1,arrived:1}' if op else '{seen:1}'))))
    r=await south(g,zone);await hud(g,False)
    await g.ev(E("let s=document.getElementById('__hidecity');if(!s){s=document.createElement('style');s.id='__hidecity';document.head.appendChild(s)}s.textContent='#s-city{opacity:0!important}';return 1"))
    if clock:await g.ev(CLOCK);await g.ev(E('performance.now=()=>window.__vt;return 1'));await asyncio.sleep(.1)
    return g

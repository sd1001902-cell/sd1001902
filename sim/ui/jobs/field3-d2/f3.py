# field3 公用：进第三、四章，锁镜头，按格拍，叠可走范围
from kh import *
import numpy as np
# 假时钟第二版：回调排队存（弹页面也不丢），只装一次，关了还能再开
CLOCK=r"""(()=>{if(window.__ck===1)return 1;if(window.__clkOn)return window.__clkOn();window.__ck=1;const raf=window.requestAnimationFrame.bind(window);let q=[];window.requestAnimationFrame=f=>{if(window.__ck===2)return raf(f);q.push(f);return q.length};window.__vt=performance.now()+300;
window.__fr=(n=1,ms=1000/60)=>{for(let i=0;i<n;i++){window.__vt+=ms;const L=q;q=[];for(const f of L){try{f(window.__vt)}catch(e){console.error('帧里报错 '+String(e&&e.stack||e).slice(0,600))}}}return 1};window.__clkOff=()=>{window.__ck=2;const L=q;q=[];for(const f of L)raf(f);return 1};window.__clkOn=()=>{window.__ck=1;window.__vt=performance.now()+300;return 1};return 1})()"""
SIDES_S={('s%02d'%i):True for i in range(10)};SIDES_G={('g%02d'%i):True for i in range(10)}
def rv1(smain=0,gmain=20,which='s',sides=None,parts=None,cloud=None,visits=None,idz=None):
    d={'main':smain if which=='s' else gmain,'mode':0,'id':idz or which+'01','journey':{'map':which,'maps':{'s':{'main':smain,'track':''},'g':{'main':gmain,'track':''}},'parts':parts or {},'paths':{}},'sides':sides or {},'visits':visits or {}}
    if cloud is not None:d['cloud']=cloud
    return d
async def setrv(g,d):return await g.ev(E("CH.ridgeV1=%s;return 1"%J(d)))
async def state(g,smain=None,gmain=None,sides=None,parts=None):
    """已经在图里时直接改进度"""
    return await g.ev(E("const s=Ridge.QL.state,j=s.journey;const m=j.map;%s%sj.maps[m].main=s.main;%s%sRidge.QL.status();return [m,s.main]"%(
        "if(m==='s')s.main=%d;"%smain if smain is not None else '',"if(m==='g')s.main=%d;"%gmain if gmain is not None else '',
        "s.sides=%s;"%J(sides) if sides is not None else '',"j.parts=%s;"%J(parts) if parts is not None else '')))
FORCE=E(r"""if(!window.__camOn){window.__camOn=1;const k0=khCamera;khCamera=function(dt){k0(dt);if(window.__cam){CAM.x=window.__cam[0];CAM.y=window.__cam[1];CAM.sx=CAM.sy=0}}}return 1""")
CALM=E("if(G.ridge&&G.ridge.wild)G.ridge.wild.quiet=1e9;G.auto=false;G.khBasic=false;G.player.hp=G.player.hpMax;return 1")
async def cam(g,x=None,y=None):await g.ev(E("window.__cam=%s;return 1"%('null' if x is None else '[%f,%f]'%(x,y))))
async def hero(g,x,y,snap=True):
    """把人放到最近能站的点，返回落点"""
    return await g.ev(E("let q={x:%f,y:%f};if(%s)q=Ridge.QGeo.snap(q.x,q.y);const p=G.player;p.x=p.px=q.x;p.y=p.py=q.y;p.dash=p.chase=null;p.mx=p.my=0;for(const u of G.party)if(u!==p){u.x=u.px=q.x-70;u.y=u.py=q.y+40}return [Math.round(q.x),Math.round(q.y),Ridge.QGeo.free(q.x,q.y)]"%(x,y,'true' if snap else 'false')))
async def tiles(g,x,y):
    """涿鹿的图块按镜头现取，等这一屏到齐"""
    await g.ev(E("window.__tl=0;if(G.ridge.id[0]==='g')Ridge.Zhuolu.load({x:%f,y:%f},null).then(()=>window.__tl=1,e=>window.__tl=2);else window.__tl=1;return 1"%(x,y)))
    return await wait(g,'window.__tl',25,.1)
async def fr(g,n=1):
    while n>0:
        k=min(n,60);await g.ev('__fr(%d)'%k);n-=k
MASK=r"""(()=>{const old=document.getElementById('ov');if(old)old.remove();if(%s===0)return 0;const c=document.createElement('canvas');c.id='ov';c.width=CSSW*2;c.height=CSSH*2;c.style.cssText='position:fixed;left:0;top:0;width:'+CSSW+'px;height:'+CSSH+'px;z-index:99999;pointer-events:none';document.body.appendChild(c);const g=c.getContext('2d'),s=CSSH/LH*2,st=5,W=Math.ceil(LW/st),H=Math.ceil(LH/st),m=[];
 for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){const X=i*st,Y=j*st,x=CAM.x+(X-LW/2)/VIEW.z,y=CAM.y+(Y-LH/2)/VIEW.z/KY;m.push(Ridge.QGeo.free(x,y)?1:0)}
 const w=W+1;g.scale(s,s);for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){if(!m[j*w+i]){g.fillStyle='rgba(255,0,40,.30)';g.fillRect(i*st-st/2,j*st-st/2,st,st)}const a=m[j*w+i];if(i<W&&a!==m[j*w+i+1]){g.fillStyle='#ff0';g.fillRect(i*st+st/2-.6,j*st-st/2,1.2,st)}if(j<H&&a!==m[(j+1)*w+i]){g.fillStyle='#ff0';g.fillRect(i*st-st/2,j*st+st/2-.6,st,1.2)}}
 return m.reduce((a,b)=>a+b,0)/m.length})()"""
async def mask(g,on=True):return await g.ev(MASK%('1' if on else '0'))
def stats(p,box=None):
    """亮度、反差、锐度（拉普拉斯标准差），0–255"""
    a=np.asarray(Image.open(p).convert('RGB'),float)
    if box:x0,y0,x1,y1=box;h,w=a.shape[:2];a=a[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]
    L=a@np.array([.299,.587,.114]);mx=a.max(2);mn=a.min(2);sat=((mx-mn)/np.maximum(mx,1)).mean()
    lap=np.abs(4*L[1:-1,1:-1]-L[:-2,1:-1]-L[2:,1:-1]-L[1:-1,:-2]-L[1:-1,2:])
    return dict(l=round(float(L.mean()),1),sd=round(float(L.std()),1),sharp=round(float(lap.mean()),2),sat=round(float(sat),3),dark=round(float((L<40).mean()),3))
ZN='''松雪驿 黑水滩 试风崖 寒松岭 翻车坳 鹿蹄溪 地火谷 风炉镇 黑水之门 冰镜湖 岩蜜栈 蜂崖 云梯村 玄豹岭 悬冰桥 飞雪台 山顶雪驿 东天口'''.split();GN='''南风坡 逐水营 裂蹄谷 长角原 饮马滩 白瀑湾 风蚀林 巨骨坡 虎踞岩 金穗海 独木丘 望海崖 鸣石峡 猿栖涧 万蹄渡 断戟门 伏雷原 归牧谷'''.split()
NAME={**{'s%02d'%(i+1):n for i,n in enumerate(ZN)},**{'g%02d'%(i+1):n for i,n in enumerate(GN)}}
async def into(g,zone,rv):
    await setrv(g,rv);r=await ridge(g,zone);await g.ev(FORCE);await g.ev(CALM);await g.ev(CLOCK);await asyncio.sleep(.3);return r

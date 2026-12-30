# 拖技能键选怪：各场景随机连拖。假时钟，每帧 1/60 秒，拇指带抖动。参数：职业 主修 宽 高 次数 场景…（场景后面加 @flick 快甩、@finger 手指直接拖到怪身上）
import sys
from fk import *
cls,tree,W,H,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]);SC=sys.argv[6:]
AIM=r"""(()=>{window.__thumb=(id,how)=>{const a=khAim;if(!a)return null;const q=a.list.find(q=>q.u.id===id);if(!q)return null;const [sx,sy]=khAimSelf(G),ox=(how?q.mx:q.x)-sx,oy=(how?q.my:q.y)-sy;
 const D=KH_AIM.dead,[kx,ky]=khAimFit(a,ox,oy),ux=ox/kx,uy=oy/ky,r=Math.hypot(ux,uy)||1,t=(-KH_AIM.k1+Math.sqrt(KH_AIM.k1**2+4*KH_AIM.k2*r))/2/KH_AIM.k2,L=(t+D)*a.u;return [a.x+ux/r*L,a.y+uy/r*L,L/a.u]};
window.__drag2=(o)=>{const b=o.key>=0?HUD.btn[o.key]:HUD.cyc,x0=b.x+o.sx,y0=b.y+o.sy,u=LH/CSSH,tg0=G.player.target;__pt('down',7,x0,y0);if(!khAim)return {why:'没进拖动'};
 const N=()=>(Math.random()+Math.random()+Math.random()-1.5)*o.jit*u;let ex=o.ex*u,ey=o.ey*u,fix=0,rx=x0,ry=y0,chg=0,rest=0,last=0,first=null,fr=0,goal=null,firstFrames=null,off=0;
 const lim=(X,Y)=>{if(X<2||Y<2||X>LW-2||Y>LH-2)off=1;return [clamp(X,2,LW-2),clamp(Y,2,LH-2)]};
 const move=(ms,from)=>{const n=Math.max(1,Math.round(ms/(1000/60)));for(let i=1;i<=n;i++){const a=khAim;if(!a)return 0;const w=a.list.find(q=>q.u.id===o.id);if(!w)return 0;const g=o.finger?[w.x,w.y]:__thumb(o.id,fix);const t=i/n,e=t*t*t*(10-15*t+6*t*t),X=g[0]+(fix?0:ex),Y=g[1]+(fix?0:ey);
   [rx,ry]=lim(from[0]+(X-from[0])*e+N(),from[1]+(Y-from[1])*e+N());__pt('move',7,rx,ry);__fr(1);fr++;if(!khAim)return 0;if(khAim.pick!==last){chg++;last=khAim.pick}if(firstFrames===null&&last===o.id)firstFrames=fr}return 1};
 const stop=ms=>{const n=Math.round(ms/(1000/60)),bx=rx,by=ry;for(let i=0;i<n;i++){[rx,ry]=lim(bx+N(),by+N());__pt('move',7,rx,ry);__fr(1);fr++;if(!khAim)return 0;if(!khAim.list.find(q=>q.u.id===o.id))return 0;if(khAim.pick!==last){chg++;if(i>8)rest++;last=khAim.pick}}return 1};
 if(!move(o.ms,[x0,y0]))return bye('那只没了');if(!stop(o.look))return bye('那只没了');first=khAim.pick;
 if(first!==o.id&&!o.nofix){fix=1;if(!move(120,[rx,ry])||!stop(o.look))return bye('那只没了')}
 const lit=khAim.pick,a=khAim,q=a.list.find(q=>q.u.id===lit),w=a.list.find(q=>q.u.id===o.id),hudHit=w?__under(w.x,w.y):'',near=Math.round(Math.min(999,...a.list.filter(q=>q!==w).map(q=>Math.hypot(q.x-w.x,q.y-w.y)))),far=w?Math.round(Math.hypot(w.x-a.sx,w.y-a.sy)):0,boss=w&&w.boss?1:0;
 for(let i=0;i<o.rollN;i++){rx+=o.rx*u/o.rollN;ry+=o.ry*u/o.rollN;__pt('move',7,rx,ry);if(i<o.rollN-1)__fr(1)}
 const p0=G.input.press.length;__pt('up',7,rx,ry);const sent=G.input.target||0,pr=G.input.press.length-p0;__fr(4);const litU=G.byId[lit];
 return {want:o.id,first,lit,sent,pr,tgt:G.player.target||0,chg,rest,near,far,boss,off,hudHit,ff:firstFrames,dist:Math.round(Math.hypot(rx-x0,ry-y0)/u),n:a.list.length,alive:!!(litU&&litU.alive),was:tg0};
 function bye(why){__pt('cancel',7,rx,ry);__fr(2);return {why}}};
 // 这个点被哪个键或框压着
 window.__under=(x,y)=>{for(let i=0;i<7;i++){const b=HUD.btn[i];if(Math.hypot(b.x-x,b.y-y)<b.r)return '技能键'}for(let i=0;i<G.party.length;i++){const f=HUD.frames[i];if(x>=f.x&&x<=f.x+f.w&&y>=f.y&&y<=f.y+f.h)return '队伍框'}const m=HUD.map;if(x>=m.x&&x<=m.x+m.w&&y>=m.y&&y<=m.y+m.h)return '小地图';return ''};return 1})()"""
STEP=E("if(SCREEN!=='play'||!G)return -1;if(G.kind!=='raid')setAuto(true);const P=G.player;P.hp=P.hpMax;for(const u of G.party){if(u.alive)u.hp=Math.max(u.hp,u.hpMax*.8)}for(let k=0;k<10;k++)if(live()&&G&&G.state==='play')tickG(G);__fr(3);return live()?khAimFoes(G).filter(q=>q.u.combat||q.u.team===1&&(G.kind==='arena'||G.kind==='bg')).length:0")
async def main():
    random.seed(7*W+N+sum(map(ord,cls+''.join(SC))));g=await boot(cls,tree,'T2',w=W,h=H)
    try:
        await kit(g);await g.ev(AIM);last=None
        for s0 in SC:
            s,_,mode=s0.partition('@');mode=mode or 'aim';R=[];C=collections.Counter()
            try:
                if s!=last:
                    await g.ev("window.__ck===2?(window.__ck=1):1");await go(g,s);last=s
                    if s.split(':')[0] in('raid','tq','night'):     # 团本：走到第一波怪跟前开打
                        await g.ev(E("G.khBasic=true;const e=G.units.filter(u=>u.team===1&&u.alive&&!u.boss).sort((a,b)=>dist(a,G.player)-dist(b,G.player))[0];if(e){const P=G.player;G.party.forEach((u,i)=>{u.x=u.px=e.x-170+(i%3)*24;u.y=u.py=e.y+60+(i/3|0)*22});engage(G,e,P)}return 1"))
                for t in range(N):
                    ok=0
                    for i in range(170):
                        ok=await g.ev(STEP)
                        if not isinstance(ok,int) or ok<0 or ok>=2:break
                    if not isinstance(ok,int) or ok<2:
                        C['等不到两只 %s'%str(ok)[:120]]+=1
                        if s.split(':')[0] in('five','ks','waste','reed','youshan','zhuolu','bg','arena') and C.total()<4:await go(g,s);continue
                        break
                    await g.ev("(()=>{if(G.kind!=='raid')setAuto(false);__fr(6);return 1})()")
                    L=await g.ev("(()=>{const ks=[];for(let i=0;i<7;i++)if(khAimSkill(G,i))ks.push(i);ks.push(-1);return [ks,khAimFoes(G).map(q=>[q.u.id,q.u.combat?1:0])]})()")
                    if not isinstance(L,list):C[str(L)[:80]]+=1;continue
                    c=[i for i,k in L[1] if k] or [i for i,k in L[1]]
                    if len(L[1])<2:C['只剩一只']+=1;continue
                    want=random.choice(c);key=random.choice(L[0]);rl=random.uniform(0,3.2);an=random.uniform(0,6.283);T=.6 if W>1000 else 1
                    o=dict(key=key,id=want,sx=random.uniform(-9,9)*T,sy=random.uniform(-9,9)*T,ms=random.choice([130,200,300,450]),look=random.choice([60,150,250]) if mode!='flick' else 0,jit=.9,ex=random.gauss(0,2.2),ey=random.gauss(0,2.2),rx=rl*math.cos(an),ry=rl*math.sin(an),rollN=random.choice([1,2,3]),finger=mode=='finger',nofix=mode=='flick')
                    if t==1:
                        await g.ev("(()=>{const b=%d>=0?HUD.btn[%d]:HUD.cyc;__pt('down',7,b.x,b.y);__fr(2);const v=khAim&&__thumb(%d,0);if(v){for(let i=1;i<=12;i++){__pt('move',7,b.x+(v[0]-b.x)*i/12,b.y+(v[1]-b.y)*i/12);__fr(1)}__fr(10)}return 1})()"%(key,max(0,key),want));await g.shot('aim_%s_%s_%dx%d'%(cls,s.replace(':','_'),W,H));await g.ev("(()=>{__pt('cancel',7,1,1);__fr(2);return 1})()")
                    r=await g.ev("__drag2(%s)"%json.dumps(o))
                    if not isinstance(r,dict) or 'sent' not in r:C[r.get('why','错 '+str(r)[:200]) if isinstance(r,dict) else str(r)[:60]]+=1;continue
                    R.append(r)
            except Exception as e:C['脚本出错 '+repr(e)[:160]]+=1
            k=len(R) or 1;pc=lambda f:'%d%%'%round(100*sum(1 for r in R if f(r))/k);md=lambda L:sorted(L)[len(L)//2] if L else 0
            P(SN.get(s.split(':')[0],s)+(' '+s if ':' in s else ''),cls,tree,'%dx%d'%(W,H),{'aim':'看着拖','flick':'快甩','finger':'手指拖到怪身上'}[mode],'| 次数',len(R),'| 第一下亮对',pc(lambda r:r['first']==r['want']),'| 调一下后亮对',pc(lambda r:r['lit']==r['want']),'| 松手打的=亮的',pc(lambda r:r['sent']==r['lit'] or not r['alive']),'| 停稳后乱跳',sum(r['rest'] for r in R),'| 拖到亮对要',md([r['ff'] for r in R if r['ff']]),'帧 | 拇指走 中位',md([r['dist'] for r in R]),'最远',max([r['dist'] for r in R] or [0]),'像素 | 拇指顶到屏幕边',sum(r['off'] for r in R),'| 怪被界面压着',sum(1 for r in R if r['hudHit']),'| 怪',round(sum(r['n'] for r in R)/k,1),'只 最近隔',md([r['near'] for r in R]),dict(C))
            for r in [r for r in R if r['sent']!=r['lit'] and r['alive']][:3]:P('    亮的和打的不一样',r)
            for r in [r for r in R if r['lit']!=r['want'] and mode!='flick'][:3]:P('    没亮对',r)
            json.dump(R,open(os.path.join(OUT,'aim_%s_%d_%s_%s_%dx%d.json'%(cls,tree,s.replace(':','_'),mode,W,H)),'w'))
        P('报错',g.errors[:5])
    finally:await bye(g)
asyncio.run(main())

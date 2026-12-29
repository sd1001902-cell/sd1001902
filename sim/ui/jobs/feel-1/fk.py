# feel 这一路的公用工具：去各处、记录反馈、假时钟、触摸
from kh import *
import collections
SCENES=['waste','reed','youshan','zhuolu','five','ks','raid','arena','bg']
SN=dict(waste='野外·陨星荒原',pine='野外·松风村',reed='野外·青岚泽',youshan='野外·幽都山',zhuolu='野外·涿鹿',five='五人本·凶水泽',ks='秘境·凶水泽12层',raid='团本·幽都狱',tq='团本·天倾墟',night='团本·永夜王庭',arena='竞技场',bg='战场',city='主城')
async def go(g,s,heroic=False):
    """s 可以带参数：five:xiong、ks:xiong:12:taotie、raid:youdu、south:waste:1200:700、marsh:reed、ridge:youshan:s05"""
    p=s.split(':');k=p[0]
    if k=='waste':r=await south(g,'waste',1150,760)
    elif k=='pine':r=await south(g,'pine')
    elif k=='south':r=await south(g,p[1],*(float(x) for x in p[2:4]))
    elif k=='reed':r=await marsh(g,'reed')
    elif k=='marsh':r=await marsh(g,p[1],*(int(x) for x in p[2:3]))
    elif k=='youshan':r=await ridge(g,'youshan','s05')
    elif k=='zhuolu':r=await ridge(g,'zhuolu','g08')
    elif k=='ridge':r=await ridge(g,p[1],p[2] if len(p)>2 else None)
    elif k=='five':r=await five(g,p[1] if len(p)>1 else 'xiong')
    elif k=='ks':r=await keystone(g,p[1] if len(p)>1 else 'xiong',int(p[2]) if len(p)>2 else 12,[p[3]] if len(p)>3 else ['taotie'])
    elif k=='raid':r=await raid(g,p[1] if len(p)>1 else 'youdu',heroic)
    elif k=='tq':r=await raid(g,'tianqing',heroic)
    elif k=='night':r=await raid(g,'night',heroic)
    elif k=='arena':r=await arena(g)
    elif k=='bg':r=await bg(g)
    elif k=='city':r=await city(g)
    else:raise ValueError(s)
    await asyncio.sleep(.8);return r
# 记录器：__rec 里按先后记 [毫秒, 种类, …]。种类 sfx toast banner feed num ev shake
REC=r"""(()=>{if(window.__recOn)return 1;window.__recOn=1;window.__rec=[];const T=()=>Math.round(NOW*1000),push=(...a)=>{if(window.__rec.length<6000)window.__rec.push([T(),...a])};
{const f=sfx;sfx=function(n,v){push('sfx',n,v===undefined?1:+(+v).toFixed(2));return f.apply(this,arguments)}}
{const f=toast;toast=function(s,k){push('toast',s,k||'');return f.apply(this,arguments)}}
{const f=banner;banner=function(s,c,l){push('banner',s);return f.apply(this,arguments)}}
{const f=feed;feed=function(s,c){push('feed',s);return f.apply(this,arguments)}}
{const f=ftext;ftext=function(x,y,z,s,col,size,o){push('num',String(s),size,o&&o.type||'',o&&o.showAt?Math.round((o.showAt)*1000):0);return f.apply(this,arguments)}}
{const f=drainEvents;drainEvents=function(G){const me=G.player.id;for(const e of G.ev){if(e.k==='dmg'&&e.s===me)push('ev','dmg',e.v,e.crit?1:0,e.t);else if(e.k==='dmg'&&e.t===me)push('ev','hurt',e.v,e.av?1:0);else if((e.k==='sk'||e.k==='cast'||e.k==='cancel'||e.k==='khBurst'||e.k==='swing'||e.k==='shoot'||e.k==='pbuff')&&e.u===me)push('ev',e.k,e.id||'');else if(e.k==='fail')push('ev','fail',e.why,e.id);else if(e.k==='heal'&&e.s===me)push('ev','heal',e.v);else if(e.k==='die')push('ev','die',e.u===me?'me':'');else if(e.k==='intr')push('ev','intr',e.by===me?'me':'')}return f.apply(this,arguments)}}
return 1})()"""
# 按键：__key(i) i 0-6 技能，-1 换目标，-2 药水，-3 爆发，-4 坐骑，-5 模式
KEYS=r"""(()=>{window.__kp=i=>{const b=i>=0?HUD.btn[i]:i===-1?HUD.cyc:i===-2?HUD.pot:i===-3?HUD.buff:i===-4?HUD.mount:null;if(b)return [b.x,b.y];const q=HUD.basic;return [q.x+q.w/2,q.y+q.h/2]};
window.__tapk=(i,frames=5,id=5)=>{const [x,y]=__kp(i);__pt('down',id,x,y);__fr(frames);__pt('up',id,x,y);return 1};return 1})()"""
async def kit(g,clock=True):
    await g.ev(REC);await g.ev(KEYS)
    if clock:await g.ev(CLOCK)
async def fr(g,n=1):
    while n>0:
        k=min(n,60);await g.ev('__fr(%d)'%k);n-=k
# 在眼前放几只不会动、打不死的怪（野外、副本都能用）。pos：[(dx,dy),…]，返回编号
DUMMY=r"""(()=>{window.__dummy=(pos,o={})=>{const P=G.player,L=[];if(o.clear!==false)for(const u of G.units.slice())if(u.team===1){u.alive=false;u.deadT=99;const i=G.units.indexOf(u);if(i>=0)G.units.splice(i,1);delete G.byId[u.id]}
 for(const [dx,dy,kind] of pos){const id=o.mob||Object.keys(MOB).find(k=>MOB[k].lv>=(o.lv||1)&&!MOB[k].boss&&MOB[k].hp)||Object.keys(MOB)[0];const e=mkMob(G,id,P.lv,P.x+dx,P.y+dy,{face:0});if(!G.units.includes(e))G.units.push(e);G.byId[e.id]=e;e.hp=e.hpMax=o.hp||1e9;e.combat=o.combat!==false;e.reset=0;e.aggro=0;e.dummy=1;e.kind=kind||'mob';L.push(e.id)}
 if(!window.__ai0){window.__ai0=mobAI;mobAI=function(g,u,dt){if(u.dummy)return;return window.__ai0.apply(this,arguments)}}
 P.target=L[0]||0;return L};return 1})()"""
FULL="for(const k in G.player.cds)G.player.cds[k]=0;G.player.gcd=0;G.player.res=G.player.resMax;G.player.hp=G.player.hpMax;G.player.cast=null;G.player.queue=null;G.player.khBasicGcd=false;G.player.stun=0;"
async def recs(g,clear=True):
    r=await g.ev(E("const r=window.__rec.slice();"+("window.__rec.length=0;" if clear else "")+"return r"));return r if isinstance(r,list) else []
def P(*a):print(*a,flush=True)

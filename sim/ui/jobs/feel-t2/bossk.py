# 直接到某个团本首领面前开打（从前几轮的工具搬来），只用在临时角色上
from fk import *
LIB=r"""window.__T={clk:0,
 seed(n){let s=n>>>0;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
 frames(n){if(!__T.clk||__T.clk<performance.now()-1e9)__T.clk=performance.now();for(let i=0;i<n;i++){__T.clk+=33.4;khSuspended=false;LAST=__T.clk-33.4;khPaintAt=-1e9;khPaintNext=0;try{khFrame(__T.clk)}finally{khSuspended=true}}return G&&G.t},
 tick(n,stop){let i=0;for(;i<n&&G&&G.state==='play';i++){NOW+=TICK;tickG(G);try{metaEvents()}catch(e){khFault('meta',e)}if(!G)break;try{drainEvents(G)}catch(e){khFault('fx',e)}G.ev.length=0;if(stop&&stop(G))break}return i},
 put(u,x,y){u.x=u.px=x;u.y=u.py=y;u.mx=u.my=0;u.dash=null;u.chase=null;if(u.pet){u.pet.x=u.pet.px=x;u.pet.y=u.pet.py=y}},
 B(m){return G.bossU.find(b=>b.mob===m)},
 pack(end){for(const pk of (G.courtMarch?.post||[]))if(!end||pk.end===end)for(const e of G.ntLife.groups[pk.life]||[])if(e.alive){kill(G,e,G.player)}},
 slay(m){const b=__T.B(m);if(b&&b.alive){kill(G,b,G.player)}return G.ntLife&&JSON.stringify(ntLifeFlags(G))},
 party(x,y){G.party.forEach((u,i)=>__T.put(u,i?x-60-52*(i%5):x,i?y+(Math.floor(i/5)-.5)*70:y));const r=regionAt(G.map,x,y);if(r&&G.region!==r){G.region=r;G.stage.n=r.n}G.ntRoute=null;try{ntDistrictTick(G,0,true)}catch(e){}},
 cam(){for(let i=0;i<30;i++)0;CAM.x=G.player.x;CAM.y=G.player.y-80},
 heal(){for(const u of G.party){u.hp=u.hpMax;u.cds={};u.stun=0}},
 quiet(){FX.banner=null;PEND=null;PAUSED=false;uiShow('')},
};1"""

DRV=r"""(()=>{const T=__T;T.on=false;T.god=.45;T.auto=true;T.log=[];
 T.drive=g=>{const p=g.player;if(!raidFighting(g))return;
  if(T.auto&&p.alive){if(typeof dutyHold==='function'&&['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);botAI(g,p,TICK);
   const n=g.night;if(n?.drake&&n.cast?.kind==='bell'&&!n.cast.pick&&g.t-n.cast.t0>1.6)ntDawnPick(g,n.lights?'pierce':'ward');
   if(g.tick%30===0&&(!n?.breach||n.breach.landAt))g.input.press.push(0);
   if(g.rideQuest?.phase!=='run'){g.input.mx=p.mx;g.input.my=p.my}}
  if(g.tick%30===0&&g.khDuty)khRaidActive(g);
  if(T.god)for(const u of g.party)if(u.alive&&u.hp<u.hpMax*T.god)u.hp=u.hpMax*T.god;
  if(T.solo)for(const u of g.tanks||[])if(u.alive)u.hp=Math.max(u.hp,u.hpMax*.97);
  if(T.cap&&g.boss){const L=g.bp?.all||[g.boss];for(const b of L)if(b.alive)b.hp=Math.min(b.hp,Math.round(b.hpMax*T.cap));}
  if(T.floor&&g.boss){const L=g.bp?.all||[g.boss];for(const b of L)if(b.alive)b.hp=Math.max(b.hp,Math.round(b.hpMax*T.floor));}
 };
 const t0=tickG;tickG=function(g){if(T.on&&g===G&&g.state==='play')T.drive(g);
   const r=t0.apply(this,arguments);if(g===G)for(const e of g.ev)if(['khDuty'].includes(e.k))T.log.push([+g.t.toFixed(1),e.k,e.text||e.n||e.s]);return r};
 T.go=(ticks,r)=>{for(let i=0;i<ticks;i++){if(!G||G.state!=='play')return ['停',G&&G.state,G&&G.t];if(PEND)PEND=null;
   if(i%r===0)T.frames(1);else T.tick(1)}return ['完',+G.t.toFixed(1)]};
 T.job=()=>{const g=G,a=g.bp?.landPlan;
   if(a?.sky?.job){const q=a.sky.job;return {k:'sky',id:g.bp.id,mode:q.mode,strike:+(q.strike-g.t).toFixed(2),check:+(q.check-g.t).toFixed(2),broken:!!q.broken,note:q.note,cover:q.cover&&q.cover.waves,until:q.until&&+(q.until-g.t).toFixed(2)}}
   if(a?.cadence?.job||a?.rupture){const q=a.cadence.job,r=q?.relay;return {k:'yd',id:g.bp.id,mode:(r||a.rupture?.r)?.mode,strike:q?+(q.strike-g.t).toFixed(2):null,check:r?+(r.at-g.t).toFixed(2):null,broken:!!a.rupture,note:a.rupture?.rescue||r?.note,beat:q?.beat,until:a.rupture&&+(a.rupture.at-g.t).toFixed(2)}}
   const q=g.night?.court?.trial;if(q)return {k:'nt',id:g.boss.mob,mode:q.mode,strike:+(q.at-g.t).toFixed(2),check:+(q.at+2.8-g.t).toFixed(2),broken:!!q.failed,note:q.rescue||q.hint,cover:q.cover&&q.cover.waves};
   const d=g.night?.drake?.relay;if(d)return {k:'dr',id:'nt_dragon',mode:'dragon',strike:null,broken:!!d.circle||!!d.damage,note:d.circle?.title,until:null};
   return null};
 // 一帧里主画布上写的字：文字、中心、宽高（逻辑坐标），再算互相压住的
 T.texts=()=>{const P=CanvasRenderingContext2D.prototype,f=P.fillText,out=[];P.fillText=function(s,x,y,mw){if(this.canvas===CV){const m=this.getTransform(),sc=CV.width/LW,w0=this.measureText(s).width,w=(mw?Math.min(w0,mw):w0)*Math.abs(m.a)/sc,h=parseFloat((this.font.match(/([\d.]+)px/)||[0,12])[1])*Math.abs(m.d)/sc;
    let X=(m.a*x+m.c*y+m.e)/sc,Y=(m.b*x+m.d*y+m.f)/sc;const al=this.textAlign;if(al==='center')X-=w/2;else if(al==='right'||al==='end')X-=w;const bl=this.textBaseline;Y=bl==='middle'?Y-h/2:bl==='top'?Y:Y-h*.82;
    out.push({s:String(s),x:Math.round(X),y:Math.round(Y),w:Math.round(w),h:Math.round(h),a:+this.globalAlpha.toFixed(2),big:h>=15})}return f.apply(this,arguments)};
   try{T.frames(1)}finally{P.fillText=f}
   const L=out.filter(o=>o.a>.35&&o.s.trim().length>1&&!/^[+\-]?\d[\d,.]*$/.test(o.s.trim())),ov=[];
   for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.s===b.s&&Math.abs(a.x-b.x)<3)continue;const iw=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),ih=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);if(iw>5&&ih>3&&iw*ih>.12*Math.min(a.w*a.h,b.w*b.h))ov.push(a.s+' ×'+b.s+' '+Math.round(100*iw*ih/Math.min(a.w*a.h,b.w*b.h))+'%')}
   return {mid:L.filter(o=>o.y>26&&o.y<LH-110&&o.x>SAFE.l+146&&o.x+o.w<HUD.map.x+30).map(o=>o.s+'@'+o.x+','+o.y+'/'+o.h),ov}};
 const k0=kill;kill=function(g,u,...a){if(T.imm&&g===G&&u.team!==1&&g.party.includes(u)){u.alive=true;u.hp=Math.round(u.hpMax*.35);return}return k0.call(this,g,u,...a)};
 T.open=reg=>{for(const b of G.bossU.slice())if(b.alive&&(b.arena.reg<reg&&(b.arena.reg===1||reg===4)))kill(G,b,G.player);for(const k of [1,2,3])if(k<reg&&(k===1||reg===4))G.gates[k]=true;G.ev.length=0;T.quiet()};
 return 1})()"""

ORDER=['nt_gargoyle','nt_wolf','nt_count','nt_witch','nt_rider','nt_siren','nt_king','nt_dragon']
async def prep_night(g,m,heroic=True):
  await g.ev(E("__T.pack();G.ev.length=0;__T.quiet();return 1"))
  reg=await g.ev("__T.B('%s').arena.reg"%m)
  await g.ev(E("__T.open(%d);"%reg+"".join("if(%s){const b=__T.B('%s');if(b&&b.alive)kill(G,b,G.player)};"%('true',x) for x in ORDER[:ORDER.index(m)])+"G.ev.length=0;__T.quiet();__T.tick(5);__T.quiet();if('%s'==='nt_dragon'){G.ntLower=G.t-9;__T.tick(70);__T.quiet()}return 1"%m))
  r=await g.ev(E("const a=__T.B('%s').arena;__T.party(a.x-(a.boss==='nt_rider'?275:a.boss==='nt_dragon'?250:a.boss==='nt_king'?0:170),a.boss==='nt_dragon'?-823:a.boss==='nt_rider'?905:a.y+120);__T.cam();__T.quiet();__T.frames(5);return [G.region.id,raidPullTarget(G)?.mob]"%m))
  await asyncio.sleep(.6)
  for i in range(6):
    await g.ev(E("for(const e of G.units.slice())if(e.team===1&&e.kind!=='boss'&&e.alive)kill(G,e,G.player);G.ev.length=0;G.calm=9;__T.quiet();return 1"))
    r=await g.ev(E("__T.quiet();__T.frames(30);return [G.region.id,raidPullTarget(G)?.mob,raidFighting(G),!!G.seal]"))
    if r[1]==m:break
  return r

ORD={'youdu':['t_fei','t_taowu','t_tuo','t_qiongqi','t_lei','t_hundun','t_yong','t_taotie'],
 'tianqing':['tq_xiqu','tq_kunpeng','tq_xiangliu','tq_chen','tq_zhurong','tq_ge','tq_chiyou','tq_gonggong'],
 'night':['nt_gargoyle','nt_wolf','nt_count','nt_witch','nt_rider','nt_siren','nt_king','nt_dragon']}
def dgof(m):return 'youdu' if m.startswith('t_') else 'tianqing' if m.startswith('tq_') else 'night'
CN=dict(t_fei='蜚',t_taowu='梼杌',t_tuo='鼍',t_qiongqi='穷奇',t_lei='鸓',t_hundun='浑沌',t_yong='颙',t_taotie='饕餮',tq_xiqu='犀渠',tq_kunpeng='鲲鹏',tq_xiangliu='相柳',tq_chen='三祝',tq_zhurong='祝融',tq_ge='叔戈',tq_chiyou='蚩尤',tq_gonggong='共工',nt_gargoyle='石像鬼',nt_wolf='狼王',nt_count='伯爵',nt_witch='女巫',nt_rider='无头骑士',nt_siren='女妖',nt_king='伪王',nt_dragon='黑龙')
CLEAR="for(const e of G.units.slice())if(e.team===1&&e.kind!=='boss'&&e.alive)kill(G,e,G.player);G.ev.length=0;G.calm=9;__T.quiet();"
async def prep(g,m):
  dg=dgof(m)
  if dg=='night':
    return await prep_night(g,m)
  L=ORD[dg];i=L.index(m)
  await g.ev(E(CLEAR+"const reg=__T.B('%s').arena.reg;for(const b of G.bossU.slice())if(b.alive&&(%s).includes(b.mob)&&!b.m7main)kill(G,b,G.player);for(let k=1;k<reg;k++)G.gates[k]=true;G.ev.length=0;__T.quiet();__T.tick(5);__T.quiet();return 1"%(m,json.dumps(L[:i]+(['tq_chao','tq_xing'] if i>3 and dg=='tianqing' else [])))))
  await g.ev(E("const b=__T.B('%s'),a=b.arena;__T.party(a.x-Math.min(210,a.r*.55)+(G.dgId==='tianqing'?120:0),a.y+80);__T.cam();__T.quiet();__T.frames(5);return 1"%m))
  await asyncio.sleep(.6)
  r=None
  for k in range(5):
    await g.ev(E(CLEAR+"return 1"));r=await g.ev(E("__T.quiet();__T.frames(24);return [G.region&&G.region.id,raidPullTarget(G)?.mob,raidFighting(G),!!G.seal,G.gates]"))
    if r and not isinstance(r,dict) and r[1]:break
  return r
async def pull(g,m):
  await g.ev(E("__T.on=true;const b=__T.B('%s');G.calm=9;G.input.pull=1;G.input.ntPullId=b.id;return 1"%m))
  for k in range(40):
    r=await g.ev("__T.go(12,4)")
    if await g.ev("!!(G.boss&&G.boss.combat)"):return True
  r=await g.ev(E("const b=__T.B('%s');engage(G,b,G.tank);__T.go(30,5);return [!!G.boss,G.seal&&1]"%m));print('强拉',m,r);return await g.ev("!!(G.boss&&G.boss.combat)")

async def bossgame(m,w=844,h=390,cls='mage',tree=0,heroic=True,dpr=2,gear='T3',**kw):
  g=await boot(cls,tree,gear,w=w,h=h,dpr=dpr,**kw)
  r=await raid(g,dgof(m),heroic)
  if not r:P('进本没成',r)
  r=await g.ev(LIB)
  await g.ev("khSuspended=true;1");x=await g.ev(DRV)
  if x!=1:P('DRV',x)
  return g

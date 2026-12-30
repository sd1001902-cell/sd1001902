# 团本浏览器公用：假时钟、代打、跳首领、快进
import os,sys,json,asyncio
from kh import *
TB=r"""(()=>{if(window.__tb)return 1;window.__tb=1;window.__bot=1;
const t0=tickG;tickG=function(g){const p=g&&g.player;
 if(window.__bot&&g&&g.raid&&p&&p.alive&&g.state==='play'){const b=g.boss;
  if(b&&b.combat&&b.alive){if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);const n=g.night;
   if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||roleOf(p)==='tank'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my}}
 return t0.apply(this,arguments)};
window.__one=()=>{const g=G;if(!g||!live())return 0;try{tickG(g)}catch(e){khFault('tick',e)}try{metaEvents()}catch(e){khFault('meta',e)}try{if(G)drainEvents(G)}catch(e){khFault('fx',e)}finally{if(G)G.ev.length=0}NOW+=TICK;
 if(G&&G.state==='done'&&!PEND){const b=G.stage.boss;PEND={t:0,fn:()=>showRoll(b,showResult)}}
 if(PEND&&G){PEND.t-=TICK;if(PEND.t<=0){const f=PEND.fn;PEND=null;f()}}return 1};
window.__adv=n=>{let k=0;for(;k<n&&__one();k++);return [k,G?+G.t.toFixed(1):0,SCREEN,G?.state||'']};
window.__boss=id=>{const g=G,b=g.bossU.find(u=>u.mob===id);if(!b)return 'no';for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45;u.dash=u.chase=null});g.region=g.map.regions.find(r=>r.id===b.arena.reg)||g.region;g.player.target=b.id;g.input.pull=1;for(let k=0;k<90&&!b.combat;k++){g.player.target=b.id;g.input.pull=1;if(!__one())break}CAM.x=g.player.x;CAM.y=g.player.y;return [b.combat?1:0,b.hpMax,g.t]};
return 1})()"""
async def prep(g):
    await g.ev(CLOCK);await g.ev(TB)
async def fr(g,n=2):return await g.ev("__fr(%d)"%n)
def say(*a):print(json.dumps(a,ensure_ascii=False),flush=True)
GEAR={'youdu':'T1','tianqing':'T2','night':'T3'}
def dgof(b):return 'night' if b.startswith('nt_') else 'tianqing' if b.startswith('tq_') else 'youdu'

async def at(g,dg,b,hero):
    """把本周进度写到这个首领之前，走集合石正常进本，再开打"""
    h='true' if hero else 'false'
    say('先记进度',await g.ev(E("const o=raidBosses('%s');const w=raidWeek(CH,%s);w.done=o.slice(0,o.indexOf('%s'));saveGame();return w.done.length"%(dg,h,b))))
    r=await raid(g,dg,hero);await prep(g);say('进本',r,await g.ev("[G.region.n,G.player.x|0,G.player.y|0]"))
    q=await g.ev("__boss('%s')"%b);say('开打',q);return q
async def popx(g):return await g.ev("[SCREEN,document.querySelector('#s-pop')?.innerText?.replace(/\\s+/g,' ').slice(0,700),[...document.querySelectorAll('#s-pop button')].filter(b=>b.offsetParent&&!b.disabled).map(b=>b.innerText)]")

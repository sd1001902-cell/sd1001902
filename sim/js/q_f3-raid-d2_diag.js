// 记下每场最先倒的两个人：死前 6 秒挨了什么、奶了多少、当时有没有减伤、仇恨在谁身上
{const RING=new Map(),f0=raidNight;let nd=0,last=0;
 const H=HOOK.pre;HOOK.pre=(g,b,k)=>{RING.clear();nd=0;last=g.t};
 const hook=(e,g)=>{if(e.k==='dmg'||e.k==='heal'){const u=g.byId[e.t];if(u?.team===0){let r=RING.get(u.id);if(!r)RING.set(u.id,r=[]);r.push([g.t,e.k,e.n||'',e.v||0,g.byId[e.s]?.mob||g.byId[e.s]?.name||'']);while(r.length&&g.t-r[0][0]>6)r.shift()}}
  if(e.k==='die'){const u=g.byId[e.u];if(u?.team===0&&nd<2&&g.boss?.combat){nd++;const r=RING.get(u.id)||[],A={};let heal=0;for(const [t,k,n,v,s] of r){if(k==='heal'){heal+=v;continue}const key=(n||'普攻')+'<'+s;const a=A[key]||(A[key]=[0,0,0]);a[0]++;a[1]+=v;a[2]=Math.max(a[2],v)}
   const top=Object.entries(A).sort((a,b)=>b[1][1]-a[1][1]).slice(0,4).map(([k,a])=>k+' '+a[0]+'下共'+Math.round(a[1]/u.hpMax*100)+'%最大'+Math.round(a[2]/u.hpMax*100)+'%');
   const H=g.party.filter(x=>x.alive&&roleOf(x)==='heal');
   out(JSON.stringify({x:'death',b:g.boss.mob,t:Math.round(g.t-g.boss.combatT),who:roleOf(u)+(u===g.player?'我':''),main:g.boss.target===u.id?1:0,il:u.il,hpM:Math.round(u.hpMax),arm:+(u.arm||0).toFixed(2),top,heal:Math.round(heal/u.hpMax*100),healers:H.map(x=>x.cls+x.tree+' 蓝'+Math.round(x.res/x.resMax*100)+' 距'+Math.round(dist(x,u))),buf:u.buffs.map(b=>b.id).slice(0,8),st:u.stk?u.stk.id+u.stk.n:''}))}}};
 raidNight=async function(){const p=f0.apply(this,arguments);return p};
 Object.defineProperty(globalThis,'__x',{value:1,configurable:true});
 const s0=step;step=function(g){const o=ONEV;if(o&&!o.h){const n=(e,g)=>{hook(e,g);o(e,g)};n.h=1;ONEV=n}return s0(g)}}

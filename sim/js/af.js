// 新词缀原型。MOD={md 小怪伤害,mh 小怪血,bd 首领伤害,bh 首领血,a:{词缀:1}}，只在测试里打补丁，不进游戏。
let MOD={};
const AFC={bolster:.2,burst:.012,burstT:4,sang:.04,sangHurt:.03,rage:1.5,quake:20,quakeP:.16,volc:7,volcP:.28,ghost:8,ghostP:.13,chi:2000};
{
 const hit0=ksHitK,kill0=ksKill,tick0=ksTick,move0=ksMove,spawn0=twSpawn,pools0=ksPools,targ0=ksTarget,post0=ksPost;
 ksHitK=function(G,src,tg,o){Object.assign(AFC,MOD.c||{});let k=hit0(G,src,tg,o);if(tg.team===0&&!o.ksAff&&src&&src.team===1){if(src.kind==='boss')k*=MOD.bd||1;else{k*=MOD.md||1;if(!o.melee&&!(o.phys&&!o.av))k*=tg===G.tank?(MOD.skT||1):(MOD.sk||1);if(src.afN)k*=1+AFC.bolster*src.afN;if(src.afRage)k*=AFC.rage}}return k};
 twSpawn=function(g,i){const n0=g.units.length;spawn0(g,i);for(const e of g.units.slice(n0))if(e.team===1){let m=e.kind==='boss'?MOD.bh:MOD.mh;const j=+(e.ksKey||'').split(':')[3];
  if(MOD.ld&&e.kind!=='boss'){if(j===0){m=(m||1)*1.6;e.afLead=1;e.ksBig=1;e.dmgK*=1.25;
    if(!e.abil.some(t=>t.a.eff==='shock'))e.abil=[...e.abil,{a:{k:'cast',n:'怒号',eff:'shock',cast:2.6,pct:.12,cd:15,first:4.5,intr:1},t:4.5}]}else m=(m||1)*.82}
  if(MOD.cd&&e.kind!=='boss')e.abil=e.abil.map(t=>t.a.cd?{a:{...t.a,cd:t.a.cd*MOD.cd},t:t.t*(.5+MOD.cd/2)}:t);
  if(m){e.hpMax=Math.round(e.hpMax*m);e.hp=e.hpMax}}};
 const S=G=>G.ks.af||(G.ks.af={b:0,bT:0,bA:0,q:0,qE:0,v:0,ch:0,st:{}});
 const add=(G,k,n=1)=>{const s=S(G).st;s[k]=(s[k]||0)+n};
 const hurt=(G,u,p,k)=>{if(!u.alive)return;const h=u.hp;ksAffHit(G,null,u,p);add(G,k,(h-u.hp)/u.hpMax);if(!u.alive)add(G,k+'死')};
 ksKill=function(G,u){
  const K=G.ks,a=MOD.a||{};kill0(G,u);if(!K||K.done||u.team===0||u.kind==='boss'||u.afSum)return;
  if(a.sang)K.pools.push({id:++K.poolN||(K.poolN=1),x:u.x,y:u.y,r:85,t:9,acc:0,sang:1});
  if(a.bolster)for(const m of G.units)if(m.team===1&&m.alive&&m!==u&&m.kind!=='boss'&&m.combat&&dist(m,u)<=300){m.afN=(m.afN||0)+1;add(G,'壮')}
  if(a.burst){const s=S(G);s.b=G.t<s.bT?s.b+1:1;s.bT=G.t+AFC.burstT;s.bMax=Math.max(s.bMax||0,s.b)}
  if(a.ghost&&u.ksKey&&!u.sumBy){const pool=G.party.filter(p=>p.alive&&p!==G.tank);if(pool.length&&G.units.filter(e=>e.afGhost&&e.alive).length<4)(S(G).gh||=[]).push({x:u.x,y:u.y,t:pool[Math.floor(G.rnd()*pool.length)].id,at:G.t+1,end:G.t+1+AFC.ghost,sp:118,cd:0})}
  if(u.afChi){K.feastUntil=G.t+25;add(G,'怒影倒')}
 };
 ksPools=function(G,dt){const K=G.ks;if(!(MOD.a||{}).sang)return pools0(G,dt);
  for(let i=K.pools.length-1;i>=0;i--){const p=K.pools[i];p.t-=dt;if(p.t<=0){K.pools.splice(i,1);continue}p.acc+=dt;if(p.acc<.5)continue;p.acc-=.5;
   for(const u of G.party)if(u.alive&&len2(u.x-p.x,u.y-p.y)<=p.r+u.r*.4)hurt(G,u,AFC.sangHurt,'毒池');
   for(const m of G.units)if(m.team===1&&m.alive&&m.combat&&m.kind!=='boss'&&dist(m,p)<=p.r+m.r*.4&&!(m.afS>G.t)){m.afS=G.t+.45;const h=Math.min(m.hpMax-m.hp,m.hpMax*AFC.sang*.5);if(h>0){m.hp+=h;add(G,'池回血',h/m.hpMax)}}}
 };
 ksTick=function(G,dt){
  tick0(G,dt);const K=G.ks,a=MOD.a||{};if(!K||K.done||G.state!=='play')return;const s=S(G),fight=G.units.some(e=>e.team===1&&e.alive&&e.combat);
  if(a.sang)ksPools(G,dt);
  if(a.rage)for(const e of G.units)if(e.team===1&&e.alive&&e.combat&&e.kind!=='boss'&&!e.sumBy){if(!e.afRage&&e.hp<=e.hpMax*.3){e.afRage=1;add(G,'狂')}if(e.afRage&&e.stun>0)e.stun=0}
  if(a.burst&&s.b&&G.t<s.bT){s.bA+=dt;if(s.bA>=1){s.bA-=1;for(const u of G.party)hurt(G,u,AFC.burst*s.b,'崩')}}else if(G.t>=s.bT)s.b=0;
  if(a.quake){if(fight){s.q+=dt;if(!s.qE&&s.q>=AFC.quake){s.q=0;s.qE=G.t+2.6;for(const u of G.party)u.afLate=G.rnd()<.12?1.4:.25+G.rnd()*.4}}else{s.q=Math.min(s.q,12);s.qE=0}
   if(s.qE&&G.t>=s.qE){s.qE=0;const L=G.party.filter(u=>u.alive);for(const u of L){let n=0;for(const v of L)if(v!==u&&dist(u,v)<=88)n++;if(u.cast&&!u.cast.khBasic){cancelCast(G,u);add(G,'震断')}if(n)hurt(G,u,AFC.quakeP*n,'震')}}}
  if(a.volc&&fight){s.v+=dt;if(s.v>=AFC.volc){s.v=0;const L=G.party.filter(u=>u.alive&&u!==G.tank&&!G.units.some(e=>e.team===1&&e.alive&&e.combat&&dist(e,u)-e.r<95));for(let i=0;i<2&&L.length;i++){const u=L.splice(Math.floor(G.rnd()*L.length),1)[0];(s.vz||=[]).push({x:u.x,y:u.y,r:62,at:G.t+1.7});addZone(G,{kind:'circle',x:u.x,y:u.y,r:62,t:1.7,dmg:0,s:0,n:'赤焰'})}}}
  if(s.vz)for(let i=s.vz.length-1;i>=0;i--){const z=s.vz[i];if(G.t<z.at)continue;s.vz.splice(i,1);for(const u of G.party)if(u.alive&&len2(u.x-z.x,u.y-z.y)<=z.r+u.r*.4)hurt(G,u,AFC.volcP,'柱')}
  if(s.gh)for(let i=s.gh.length-1;i>=0;i--){const q=s.gh[i];const t=G.byId[q.t];if(G.t>=q.end||!t?.alive){s.gh.splice(i,1);continue}if(G.t<q.at)continue;const dx=t.x-q.x,dy=t.y-q.y,d=len2(dx,dy)||1;q.x+=dx/d*q.sp*dt;q.y+=dy/d*q.sp*dt;if(d<=30&&G.t>=q.cd){q.cd=G.t+1.2;hurt(G,t,AFC.ghostP,'怨')}}
  if(a.chi&&G.tw){const need=(s.ch+1)*AFC.chi;if(K.sup>=need&&s.ch<4){s.ch++;s.chP=1}
   if(s.chP&&!fight&&G.tw){s.chP=0;const p=G.player,c=G.units.filter(e=>e.team===1);const id=(groups.find(q=>rooms[q[0]].zone===6)||groups[0])[4].split(' ')[0],e=mkMob(G,id,LV_CAP,p.x,p.y-150,{hpK:ksNorm(G.ks.dg)[0]*(AFC.chiH||8)*(MOBNORM(id)),dmgK:1.6});clampB(G,e);e.px=e.x;e.py=e.y;e.hx=e.x;e.hy=e.y;e.afSum=0;e.afChi=1;e.ksBig=1;e.sumBy=0;e.twIdx=-1;engage(G,e,G.tank?.alive?G.tank:p);add(G,'怒影')}}
 };
 const MOBNORM=id=>2600/(MOB[id].hp||2600);
 ksPost=function(g,u,foes){return (MOD.a||{}).sang?false:post0(g,u,foes)};
 ksMove=function(G,u,dt,foes){const s=G.ks?.af;if(s){
  if((MOD.a||{}).sang&&u===G.tank)for(const p of G.ks.pools){if(p.t<1||dist(u,p)>p.r+95)continue;if(!foes.some(m=>m.kind!=='boss'&&m.target===u.id&&!m.def.ranged&&dist(m,p)<=p.r+m.r*.4))continue;const dx=u.x-p.x,dy=u.y-p.y,d=len2(dx,dy)||1;ksEvade(G,u,p,dx/d,dy/d,p.r+110,6);clampB(G,u);const t0=G.byId[u.target];if(t0?.alive&&t0.team===1)botAct(G,u,t0,foes,false,true);return true}
  if(s.qE&&G.t>s.qE-2.6+(u.afLate||.4)){let v=null,b=112;for(const p of G.party)if(p!==u&&p.alive){const d=dist(p,u);if(d<b){b=d;v=p}}if(v&&(u!==G.tank)){let dx=u.x-v.x,dy=u.y-v.y;const d=len2(dx,dy)||1;ksEvade(G,u,u,dx/d||1,dy/d,60,2);clampB(G,u);return true}}
  if(s.gh)for(const q of s.gh)if(q.t===u.id&&G.t>=q.at){const dx=u.x-q.x,dy=u.y-q.y,d=len2(dx,dy)||1;if(d<120){ksEvade(G,u,u,dx/d,dy/d,70,2);clampB(G,u);const t0=G.byId[u.target];if(t0?.alive&&t0.team===1)botAct(G,u,t0,foes,false,true);return true}}
 }return move0(G,u,dt,foes)};
}
// 小怪单招封顶：满血的输出、治疗吃一招最多掉九成
{const S0=G=>G.ks.af||(G.ks.af={b:0,bT:0,bA:0,q:0,qE:0,v:0,ch:0,st:{}});const dd=dealDmg;dealDmg=function(G,src,tg,amt,o){
  if(MOD.cap&&G.ks&&src?.team===1&&src.kind!=='boss'&&tg.team===0&&tg!==G.tank&&!(o&&o.melee)&&!(o&&o.ksAff)){
    const e=amt*ksHitK(G,src,tg,o||{})*(o?.raw?1:src.pow*src.dmgK)*(G.dmgT?dgTalHit(G,tg):1),m=tg.hpMax*.9;if(!(MOD.scar&&tg.afW>G.t)){if(e>m)amt*=m/e}else S0(G).st['胆寒']=(S0(G).st['胆寒']||0)+1;if(MOD.scar&&e>tg.hpMax*.2)tg.afW=Math.max(tg.afW||0,G.t+MOD.scar)}
  return dd(G,src,tg,amt,o)}}

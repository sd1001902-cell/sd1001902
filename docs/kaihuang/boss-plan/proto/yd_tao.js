/* 原型：饕餮·入腹。肚子是远处一个小圆场，按坐标天然隔开；每人只看得见同一面的人和怪。 */
const T0={cd:38,first:14,in:16,hp:.02,pct:.035,fail:.5,heal:.03,vul:1.4,n:3,healer:0,me:0};
MOB.t_wei={n:'胃结',art:['dyb','tuo',.62],hp:3000,dmg:0,iv:99,spd:0,r:30,aggro:0,noauto:1,abil:[]};
MOB.t_taotie.abil=MOB.t_taotie.abil.filter(a=>!['inhale','swallow','spread3'].includes(a.k));
const A2={clampB,mobAI,botAI,mech3Tick,mech3Target,ydDuty,raidCrewTask,ydTick};let T1=null;
const tOf=G=>G.boss?.mob==='t_taotie'&&G.boss.combat?(G.yd.be||(G.yd.be={next:G.t+T0.first,c:null,go:null})):null;
const face1=(G,b,f)=>{const all=G.party;G.party=all.filter(p=>!!p.belly===!!b);try{return f()}finally{G.party=all}};
clampB=function(G,u){if(u.belly){const c=u.belly,dx=u.x-c.x,dy=u.y-c.y,d=len2(dx,dy),m=c.r-u.r;if(d>m){u.x=c.x+dx/d*m;u.y=c.y+dy/d*m}return}return A2.clampB(G,u)};
mobAI=function(G,e,dt){if(e.mob==='t_wei'){e.mx=e.my=0;return}return face1(G,0,()=>A2.mobAI(G,e,dt))};
mech3Tick=function(G,dt){return tOf(G)?face1(G,0,()=>A2.mech3Tick(G,dt)):A2.mech3Tick(G,dt)};
botAI=function(G,u,dt){if(!tOf(G))return A2.botAI(G,u,dt);const au=G.units;G.units=au.filter(x=>x.team===1?(x.mob==='t_wei')===!!u.belly||x.kind==='boss'&&!u.belly:true);const bb=G.boss;try{return face1(G,u.belly,()=>{if(u.belly){const sw=G.yd;const r=A2.botAI(G,u,dt);return r}return A2.botAI(G,u,dt)})}finally{G.units=au}};
mech3Target=function(G,u,tg,foes){if(u.belly)return foes.find(f=>f.mob==='t_wei')||null;return A2.mech3Target(G,u,tg,foes)};
raidCrewTask=function(G,u){const w=tOf(G);return !u.belly&&w?.go||A2.raidCrewTask(G,u)};
ydDuty=function(G,u){const w=tOf(G);if(u.belly)return 2*0;if(w?.go&&u!==G.tank){const B=G.boss,dx=u.x-B.x,dy=u.y-B.y,d=len2(dx,dy)||1;dutyHold(u);
  if(w.go.v.includes(u.id)){if(d>B.r+u.r+30){moveTo(u,B.x,B.y,B.r+u.r+20);return 1}return dutyStand(G,u)}
  if(!isTank(G,u)&&d<B.r+w.go.r+u.r+40){u.mx=dx/d;u.my=dy/d;return 1}return dutyStand(G,u)}return A2.ydDuty(G,u)};
ydTick=function(G,dt){A2.ydTick(G,dt);const w=tOf(G);if(!w)return;const B=G.boss,all=G.units.filter(u=>u.team===0&&u.alive&&G.byId[u.id]===u&&(u.kind==='bot'||u===G.player));
  if(!w.go&&!w.c&&G.t>=w.next&&!B.bc&&!ydBusy(G)&&!r3Busy(G)){const pool=all.filter(p=>roleOf(p)==='dps'&&(p!==G.player||T0.me)).sort((a,b)=>(b===G.player)-(a===G.player)||b.hp/b.hpMax-a.hp/a.hpMax),v=pool.slice(0,T0.n);if(T0.healer){const h=all.find(p=>roleOf(p)==='heal'&&p!==G.player);if(h)v.push(h)}
    w.go={t:6,r:80,v:v.map(p=>p.id)};B.wind=6;B.bc={id:'suck',n:'吞噬',t:0,dur:6,intr:0,hard:1,ab:{}}}
  if(w.go&&(w.go.t-=dt)<=0){const ins=all.filter(p=>p!==G.tank&&dist(p,B)-p.r<=B.r+w.go.r).slice(0,4),c={x:B.x,y:B.y-2600,r:150,t:T0.in,acc:0};T1.want+=w.go.v.length;T1.in+=ins.length;T1.wrong+=ins.filter(p=>!w.go.v.includes(p.id)).length;w.go=null;w.next=G.t+T0.cd;T1.n++;
    if(!ins.length){T1.empty++}else{for(const p of ins){p.belly=c;p.x=p.px=c.x+(p.id%3-1)*50;p.y=p.py=c.y+70;p.dash=null;p.ai.goal=null;cancelCast(G,p)}
      const m=mkMob(G,'t_wei',B.lv,c.x,c.y,{sumBy:B.id,face:0});m.hp=m.hpMax=Math.round(B.hpMax*T0.hp);m.belly=c;m.x=m.px=c.x;m.y=m.py=c.y;m.combat=true;m.combatT=G.t;c.m=m;c.ins=ins;w.c=c}}
  const c=w.c;if(c){c.t-=dt;if((c.acc+=dt)>=1){c.acc-=1;for(const p of c.ins)if(p.alive){raidHit(G,B,p,T0.pct*B.dmgK,'胃酸');T1.low=Math.min(T1.low,p.hp/p.hpMax)}}
    const done=!c.m.alive,out1=c.ins.every(p=>!p.alive);if(done||c.t<=0||out1){for(const p of c.ins){p.belly=null;if(p.alive){const a=B.face+PI+(p.id%4-1.5)*.5;p.x=p.px=B.x+dcos(a)*130;p.y=p.py=B.y+dsin(a)*130;clampB(G,p);p.dash=null;p.ai.goal=null;p.chase=null}else T1.die++}
      if(done){T1.ok++;T1.tt+=T0.in-c.t;B.vulnT=8;B.vulnK=T0.vul;B.stun=Math.max(B.stun,5)}else{T1.fail++;c.m.alive=false;for(const p of c.ins)if(p.alive)raidHit(G,B,p,T0.fail,'消化');B.hp=Math.min(B.hpMax,B.hp+B.hpMax*T0.heal)}w.c=null}}
};
for(const V of (ARGS.vs||[{}])){Object.assign(T0,{hp:.02,n:3,healer:0,me:0,pct:.035},V);const S={win:0,t:[],tot:[],hps:[],deaths:[]};T1={n:0,ok:0,fail:0,empty:0,want:0,in:0,wrong:0,die:0,tt:0,low:1};
for(let i=0;i<(ARGS.n||8);i++){const r=raidRun({dg:'youdu',boss:'t_taotie',gear:'T1',heroic:ARGS.h??true,cls:'mage',ti:1,i,master:V.m??6});if(r.err||r.nan){out(r.err||r.nan);break}
  S.win+=r.win;if(r.win)S.t.push(r.t);S.tot.push(r.party.reduce((a,p)=>a+p.dps,0));S.hps.push(r.party.reduce((a,p)=>a+p.hps,0));S.deaths.push(r.deaths)}
const f=a=>+avg(a).toFixed(1);out(JSON.stringify({V,win:S.win,t:f(S.t),dps:Math.round(f(S.tot)),hps:Math.round(f(S.hps)),dead:f(S.deaths),...T1,tt:+(T1.tt/Math.max(1,T1.ok)).toFixed(1),low:+T1.low.toFixed(2)}))}

/* 原型：鸓·乘风。扇出去 160 / 吸回来 160，落点要在羽岛上。 */
const L0={push:160,isl:90,wind:3.4,cd:20,cap:4,pct:.45};
const A1={ydDuty,ydTick,raidCrewTask};
MOB.t_lei.abil=MOB.t_lei.abil.filter(a=>!['flap','shelter','gale'].includes(a.k));
let L1=null;
const lOf=G=>G.boss?.mob==='t_lei'&&G.boss.combat?(G.yd.lw||(G.yd.lw={next:G.t+9,n:0,go:null})):null;
const land=(B,x,y,s)=>{const dx=x-B.x,dy=y-B.y,d=len2(dx,dy)||1,k=Math.max(s>0?0:B.r+18,d+s*L0.push);return[B.x+dx/d*k,B.y+dy/d*k]};
ydTick=function(G,dt){A1.ydTick(G,dt);const w=lOf(G);if(!w)return;const B=G.boss,F=fightBox(G);
  if(!w.go&&G.t>=w.next&&!B.bc&&!ydBusy(G)&&!r3Busy(G)){const s=w.n++%2?-1:1,a0=G.rnd()*TAU,fs=[];
    for(let i=0;i<3;i++){const a=a0+i*TAU/3,room=boxReach(F,B.x,B.y,a,L0.isl*.6),D=s>0?Math.min(room,350):Math.max(140,Math.min(room-175,185));fs.push({x:B.x+dcos(a)*D,y:B.y+dsin(a)*D,a,D})}
    w.go={t:L0.wind,s,fs,as:null,bx:B.x,by:B.y};B.wind=L0.wind;B.bc={id:'flapX',n:'乘风',t:0,dur:L0.wind,intr:0,hard:1,ab:{}};
    const cnt=[0,0,0];w.go.as={};for(const p of liveP(G)){let bi=0,bv=1e9;fs.forEach((f,i)=>{if(cnt[i]>=L0.cap)return;const g=stand(G,p,f,s,w.go),v=len2(g.x-p.x,g.y-p.y)+cnt[i]*25;if(v<bv){bv=v;bi=i}});w.go.as[p.id]=bi;cnt[bi]++}}
  const g=w.go;if(g){if((g.t-=dt)<=0&&!g.fly){g.fly=.45;for(const p of liveP(G)){const q=land(B,p.x,p.y,g.s);{const i=g.as[p.id],w0=stand(G,p,g.fs[i],g.s,g);clampB(G,w0);if(ARGS.dbg&&CLS[p.cls].auto?.melee&&L1.dbg<14){L1.dbg++;out(p.cls,roleOf(p),'s',g.s,'偏',Math.round(len2(p.x-w0.x,p.y-w0.y)),'离首领',Math.round(dist(p,B)),'该',Math.round(dist(w0,B)),'首领挪',Math.round(len2(B.x-g.bx,B.y-g.by)),'dash',!!p.dash)}}p.kb={vx:(q[0]-p.x)/.45,vy:(q[1]-p.y)/.45,t:.45,wall:0,stun:0,s:B.id};p.stun=Math.max(p.stun,.45);cancelCast(G,p);p.dash=null}}
    else if(g.fly&&(g.fly-=dt)<=0){w.go=null;w.next=G.t+L0.cd;L1.n++;for(const p of liveP(G)){const ok=g.fs.some(f=>len2(p.x-f.x,p.y-f.y)<=L0.isl+p.r*.5),k=roleOf(p)==='dps'?(CLS[p.cls].auto?.melee?'近':'远'):isTank(G,p)?'坦':'奶',o=L1.r[k];o[0]++;if(g.fs.some(f=>len2(p.x-f.x,p.y-f.y)<=34))L1.gold++;if(!ok){o[1]++;if(g.s<0)L1.pull++;raidHit(G,B,p,L0.pct*B.dmgK,'焚风')}}}}
};
function stand(G,u,f,s,g){const B=G.boss;const k=Math.max(B.r+u.r+6,f.D-s*L0.push),o=(u.id%4-1.5)*.05;return{x:B.x+dcos(f.a+o)*k,y:B.y+dsin(f.a+o)*k,r:u.r}}
raidCrewTask=function(G,u){const w=lOf(G);return w?.go||A1.raidCrewTask(G,u)};
ydDuty=function(G,u){const w=lOf(G);if(u.kb)return 1;if(w?.go&&!w.go.fly){const i=w.go.as[u.id];if(i!==undefined){dutyHold(u);const g=stand(G,u,w.go.fs[i],w.go.s,w.go);clampB(G,g);if(len2(g.x-u.x,g.y-u.y)>10){moveTo(u,g.x,g.y,6);return 1}return dutyStand(G,u)}}return A1.ydDuty(G,u)};
for(const V of (ARGS.vs||[{}])){Object.assign(L0,{pct:.45,wind:3.4},V);const S={win:0,t:[],tot:[],hps:[],deaths:[]};L1={dbg:0,n:0,gold:0,pull:0,r:{坦:[0,0],奶:[0,0],近:[0,0],远:[0,0]}};
for(let i=0;i<(ARGS.n||10);i++){const r=raidRun({dg:'youdu',boss:'t_lei',gear:'T1',heroic:ARGS.h??true,cls:'mage',ti:1,i,master:V.m??6});if(r.err){out(r.err);break}
  S.win+=r.win;if(r.win)S.t.push(r.t);S.tot.push(r.party.reduce((a,p)=>a+p.dps,0));S.hps.push(r.party.reduce((a,p)=>a+p.hps,0));S.deaths.push(r.deaths)}
const f=a=>+avg(a).toFixed(1);out(JSON.stringify({V,win:S.win,t:f(S.t),dps:Math.round(f(S.tot)),hps:Math.round(f(S.hps)),dead:f(S.deaths),flaps:L1.n,miss:L1.r,pullMiss:L1.pull,gold:L1.gold}))}

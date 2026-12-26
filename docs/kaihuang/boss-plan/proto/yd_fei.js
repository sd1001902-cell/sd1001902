/* 原型：蜚·枯地。不改仓库，只在脚本里换函数。 */
const W0={gap:ARGS.gap||8,r:92,warn:2.5,pct:ARGS.pct||.03,vul:1.25,vt:8,smart:ARGS.smart??1};
const A0={ydStage,ydDuty,ydTick,botPos,raidCrewTask,khReserved};
let M0=null;
const wOf=G=>G.boss?.mob==='t_fei'&&G.boss.combat&&!ARGS.off?(G.yd.w||(G.yd.w={ps:[],next:G.t+5,id:0,task:{},marks:{}})):null;
const inW=(w,x,y,m=0,live=1)=>w.ps.some(p=>len2(x-p.x,y-p.y)<p.r+m&&(live?p.t<=0:1));
function clean(G,w,u,ok){let b=null,bv=1e9;const F=fightBox(G);for(let k=0;k<3;k++)for(let i=0;i<24;i++){const a=i*TAU/24,B=G.boss,R=ok[k%ok.length],x=B.x+dcos(a)*R,y=B.y+dsin(a)*R;
  if(!inBox(F,x,y,u.r+6)||inW(w,x,y,u.r+4,0))continue;const front=Math.abs(angDiff(B.face,a))<1.05;const v=len2(x-u.x,y-u.y)+(front?400:0);if(v<bv){bv=v;b={x,y}}}return b}
function spot(G,w,B){const F=fightBox(G);let b=null,bv=1e9;
  for(const R of [F.r-85,F.r-85-165,60])for(let i=0;i<20;i++){const a=i*TAU/20+R,x=F.cx+dcos(a)*R,y=F.cy+dsin(a)*R,d=len2(x-B.x,y-B.y);if(d<150)continue;
    let md=1e9;for(const p of w.ps)md=Math.min(md,len2(x-p.x,y-p.y)-p.r);
    const v=W0.smart?d+(F.r-85-R)*.9+(md<78?(78-md)*12:0)+Math.max(0,md-120)*.15:G.rnd()*900+(md<40?300:0);if(v<bv){bv=v;b={x,y}}}return b}
ydTick=function(G,dt){A0.ydTick(G,dt);const w=wOf(G);if(!w){if(G.boss?.combat&&G.tick%30===0)for(const u of G.party)if(u.alive&&CLS[u.cls].auto?.melee&&roleOf(u)==='dps'){M0.mt++;if(dist(u,G.boss)-G.boss.r<=u.r+MELEE_R)M0.mi++}return}const B=G.boss;
  for(const p of w.ps)if(p.t>0)p.t-=dt;
  if(G.t>=w.next&&!B.bc){w.next=G.t+W0.gap;const again=inW(w,B.x,B.y,-20);w.ps.push({x:B.x,y:B.y,r:W0.r*(again?1.35:1),t:W0.warn});M0.drop++;if(again)M0.again++;w.go=spot(G,w,B);w.task={n:++w.id}}
  w.acc=(w.acc||0)+dt;if(w.acc>=1){w.acc-=1;for(const u of liveP(G))if(inW(w,u.x,u.y)){raidHit(G,B,u,W0.pct*B.dmgK,'枯地');M0.hurt[roleOf(u)==='dps'?(CLS[u.cls].auto?.melee?'近':'远'):isTank(G,u)?'坦':'奶']++}
    let n=0;const F=fightBox(G);for(let i=0;i<200;i++){const a=i*2.4,r=F.r*Math.sqrt((i+.5)/200);if(inW(w,F.cx+dcos(a)*r,F.cy+dsin(a)*r))n++}M0.cover.push(n/2);
    for(const u of G.party)if(u.alive&&CLS[u.cls].auto?.melee&&roleOf(u)==='dps'){M0.mt++;if(dist(u,B)-B.r<=u.r+MELEE_R)M0.mi++}}
  for(const z of G.zones)if(z.n==='疫云'&&!z.wd&&z.t<=dt*1.5){z.wd=1;M0.cloud++;if(len2(z.x-B.x,z.y-B.y)<=z.r+B.r){if(B.vulnT<2){M0.boom++}B.vulnT=W0.vt;B.vulnK=W0.vul}
    const k=w.ps.length;if(!W0.noclear)w.ps=w.ps.filter(p=>p.t>0||len2(p.x-z.x,p.y-z.y)>z.r*.8);M0.clear+=k-w.ps.length}
};
// 被点的人：第一个贴首领侧后方，其余的去最老的枯地；到位以前队友先不解
function markJob(G,w,u){const b=hasBuff(u,'dot');if(!b||!b.fei)return null;let j=b.job;const B=G.boss;
  if(!j){const taken=G.party.filter(p=>p!==u&&hasBuff(p,'dot')?.job).map(p=>hasBuff(p,'dot').job),one=taken.some(q=>q.k==='boss');
    const free=w.ps.filter(p=>p.t<=0&&!taken.some(q=>q.p===p));j=b.job=(!one||!free.length)?{k:'boss',t0:G.t}:{k:'patch',p:free[0],t0:G.t}}
  if(j.k==='boss'){let a=datan2(u.y-B.y,u.x-B.x);if(Math.abs(angDiff(B.face,a))<1.2)a=B.face+1.4*(angDiff(B.face,a)>0?1:-1);const g={x:B.x+dcos(a)*140,y:B.y+dsin(a)*140,r:u.r};clampB(G,g);j.x=g.x;j.y=g.y}
  else{const p=j.p,d=len2(u.x-p.x,u.y-p.y)||1;j.x=p.x+(u.x-p.x)/d*Math.min(d,60);j.y=p.y+(u.y-p.y)/d*Math.min(d,60)}
  if(len2(j.x-u.x,j.y-u.y)<30)j.in=1;return j}
khReserved=function(G,p){const w=G.yd&&wOf(G);if(w){const j=hasBuff(p,'dot')?.job;if(j&&!j.in&&G.t-j.t0<5)return true}return A0.khReserved(G,p)};
raidCrewTask=function(G,u){const w=wOf(G);if(w){if(u===G.tank)return w.task;const b=hasBuff(u,'dot');if(b?.fei)return b;if(u.ai.wt)return u.ai.wt}return A0.raidCrewTask(G,u)};
ydDuty=function(G,u){const w=wOf(G);if(!w)return A0.ydDuty(G,u);const B=G.boss;
  if(u===G.tank&&B.target===u.id&&w.go){const dx=w.go.x-B.x,dy=w.go.y-B.y,d=len2(dx,dy);if(d>34&&!B.bc){const k=B.r+u.r+Math.min(d,90);moveTo(u,B.x+dx/d*k,B.y+dy/d*k,8);dutyHold(u);return 1}if(d<=34)w.go=null}
  const j=u===G.tank?null:markJob(G,w,u);if(j){dutyHold(u);if(len2(j.x-u.x,j.y-u.y)>16){moveTo(u,j.x,j.y,8);return 1}return dutyStand(G,u)}
  if(u!==G.tank&&inW(w,u.x,u.y,u.r*.5,0)){if(!u.ai.wt)u.ai.wt={};const mel=CLS[u.cls].auto?.melee||isTank(G,u),g=clean(G,w,u,mel?[B.r+u.r+10]:[250,310,200]);if(g){u.ai.goal=mel?null:{x:g.x,y:g.y};if(!moveTo(u,g.x,g.y,6)){return 1}}}else u.ai.wt=null;
  return 0};
botPos=function(G,u,tg,A){const w=wOf(G);const r=A0.botPos(G,u,tg,A);if(!w||u===G.tank)return r;
  const mel=CLS[u.cls].auto?.melee;const tx=u.x+u.mx*Math.min(60,u.togo||0),ty=u.y+u.my*Math.min(60,u.togo||0);
  if((u.mx||u.my)&&inW(w,tx,ty,u.r*.5,0)&&!inW(w,u.x,u.y,u.r*.5,0)){const g=clean(G,w,u,mel?[B0(G).r+u.r+10]:[250,310,200]);u.mx=u.my=0;if(g){if(!mel)u.ai.goal=g;if(!moveTo(u,g.x,g.y,10))return !!mel}return true}return r};
const B0=G=>G.boss;
for(const V of (ARGS.vs||[{}])){Object.assign(W0,{gap:8,pct:.03,smart:1,noclear:0},V);ARGS.off=V.off;const S={win:0,t:[],tot:[],hps:[],deaths:[],cov:[],mx:[],mel:[],boom:[],clear:[],drop:[],hurt:{坦:0,奶:0,近:0,远:0},spread:0};
for(let i=0;i<(ARGS.n||12);i++){M0={drop:0,again:0,clear:0,cloud:0,boom:0,hurt:S.hurt,cover:[],mt:0,mi:0};
  const r=raidRun({dg:'youdu',boss:'t_fei',gear:ARGS.gear||'T1',heroic:ARGS.h??true,cls:ARGS.cls||'mage',ti:ARGS.ti??1,i,master:V.m??6});
  if(r.err){out(r.err);break}
  S.win+=r.win;if(r.win)S.t.push(r.t);S.tot.push(r.party.reduce((a,p)=>a+p.dps,0));S.hps.push(r.party.reduce((a,p)=>a+p.hps,0));S.deaths.push(r.deaths);S.cov.push(avg(M0.cover));S.mx.push(M0.cover.length?Math.max(...M0.cover):0);S.mel.push(M0.mi/M0.mt*100);S.boom.push(M0.boom);S.clear.push(M0.clear);S.drop.push(M0.drop);S.spread+=r.r.ev.plagueSpread||0}
const f=a=>+avg(a).toFixed(1);out(JSON.stringify({V,win:S.win,t:f(S.t),dps:Math.round(f(S.tot)),hps:Math.round(f(S.hps)),dead:f(S.deaths),cov:f(S.cov),mx:f(S.mx),mel:f(S.mel),boom:f(S.boom),clear:f(S.clear),drop:f(S.drop),hurt:S.hurt,spread:S.spread}))}

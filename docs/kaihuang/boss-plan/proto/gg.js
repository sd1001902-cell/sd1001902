/* 共工最小原型：倾斜 = 断柱方向之和。只在脚本里换函数，不动仓库。
   pol：old 现在的规则；block 每次都挡；pair 断一根后只放对角；any 撞伤满了就放（不看哪根）；hold 留着斜坡不扳平 */
const A0=JSON.parse(ARG||'{}');let POL='pair',PO=A0;
const TL=PO.tl||22, RING=PO.ring??60, STK=PO.stk??.35, UP=PO.up??.08;
let S=null;
const cur=G=>G.boss&&G.boss.mob==='tq_gonggong'&&POL!=='old';
function tiltOf(M){let x=0,y=0,n=0;for(const p of M.pillars)if(!p.alive){n++;const l=len2(p.x-M.ggA.cx,p.y-M.ggA.cy)||1;x+=(p.x-M.ggA.cx)/l;y+=(p.y-M.ggA.cy)/l}return{x,y,n,k:len2(x,y)}}
function would(M,P){P.alive=0;const t=tiltOf(M);P.alive=1;return t}
const fire0=m7Fire;m7Fire=function(G,e,a){
  let hid=null;
  if(PO.pick&&a.k==='ram'&&cur(G)&&G.m7.ggA&&!m7Big(G.m7)){      // 选柱：真人站在哪根柱子边就冲哪根。这里直接替真人按打法挑
    const M=G.m7,L=M.pillars.filter(p=>p.alive),v=p=>would(M,p).k,sc=p=>(POL==='hold'?-1:1)*v(p);
    if(L.length>1){const b=L.slice().sort((x,y)=>sc(x)-sc(y))[0];hid=L.filter(p=>p!==b);for(const p of hid)p.alive=0}
  }
  const r=fire0(G,e,a);if(hid)for(const p of hid)p.alive=1;if(!r||a.k!=='ram'||!cur(G))return r;
  const M=G.m7,R=M.ram,P=M.pillars[R.p],now=tiltOf(M),nx=would(M,P);
  const c=G.byId[R.c],st=c?((c.ggS||0)&&c.ggU>G.t?c.ggS:0):9;
  let let_=false;
  if(POL==='block')let_=false;
  else if(POL==='pair')let_=now.n===0?false||st>=1:nx.k<.3?true:st>=2;        // 平的时候尽量挡；能扳平就放；撞伤两层挡不动了只好放
  else if(POL==='any')let_=st>=1;
  else if(POL==='hold')let_=now.k<.5&&nx.k>.5||st>=2;
  else if(POL==='cycle')let_=now.n===0||nx.k<.3||st>=2;                        // 主动断第一根，再等对角
  S.rams++;S.st.push(st+(let_?'放':'挡'));R.ggLet=let_?1:0;if(let_){R.c=0;S.lets++}
  R.a=Object.assign({},a,{tank:a.tank*(1+STK*(st===9?0:st)),tilt:0});R.ggP=P;R.ggC=let_?0:R.c;return r;
};
const as0=khAftershock;khAftershock=function(g,b,why,p,n,ch){if(cur(g)&&why==='天柱断裂')p=PO.brk??.36;return as0(g,b,why,p,n,ch)};
const f20=m7Fire2;m7Fire2=function(G,dt){
  const M=G.m7,on=cur(G);const hp0=M.ram&&!M.ram.go&&G.byId[M.ram.c]?[G.byId[M.ram.c],G.byId[M.ram.c].hp]:null;
  if(on&&!M.ggA){const A=m7Arena(G,G.boss);if(A){M.ggA=A;M.ggN=0}}
  const R0=M.ram,ph=R0&&!R0.go;const ro=M.roar;
  f20(G,dt);if(!on||!M.ggA||!M.pillars.length||G.state!=='play')return;
  if(ph&&R0.go){const e=G.byId[R0.s];
    if(R0.ggP.alive){const q=G.party.filter(u=>u.alive&&isTank(G,u)).sort((a,b)=>dist(a,R0.ggP)-dist(b,R0.ggP))[0];if(q){q.ggS=(q.ggU>G.t?q.ggS:0)+1;q.ggU=G.t+45}S.blocks++;if(hp0)S.bh.push(Math.round((hp0[1]-hp0[0].hp)*100/hp0[0].hpMax))}
    else{e.vulnT=PO.vt??8;e.vulnK=PO.vk??1.25;e.ggStun=1;S.breaks++}}
  const e=G.byId[M.tiltS];if(e&&e.ggStun&&!M.ram){e.ggStun=0;e.stun=Math.max(e.stun||0,PO.st??4)}
  const t=tiltOf(M);
  if(t.n!==M.ggN){M.ggN=t.n;M.ggT=G.t;for(const p of G.party){p.ai.ggR=G.t+.3+G.rnd()*.7;p.ggLate=1}S.dir.push(Math.round(G.t-e.combatT)+':'+t.n+'断/'+t.k.toFixed(1))}
  const ph3=(e.m7ph||1)>=3?1.25:1;if(PO.roar&&t.k<.05&&(e.m7ph||1)>=3&&!M.roar){M.tilt=15;M.tiltDir=-2.36}else {M.tilt=t.k<.05?0:t.k*TL*ph3}if(M.tilt&&t.k>=.05)M.tiltDir=datan2(t.y,t.x);
  // 水位：每断一根，外圈淹 RING 码；半秒一算
  M.ggAcc=(M.ggAcc||0)+dt;const hurt=M.ggAcc>=1;if(hurt)M.ggAcc-=1;const lim=M.ggA.r-t.n*RING;
  for(const p of G.party)if(p.alive){const dx=p.x-M.ggA.cx,dy=p.y-M.ggA.cy,d=len2(dx,dy),dn=M.tilt?dx*dcos(M.tiltDir)+dy*dsin(M.tiltDir):-1e9,wet=t.n&&d>lim||dn>M.ggA.r-M.tiltA.water;
    S.tot+=dt;if(wet)S.wet+=dt;if(M.tilt){S.tt+=dt;if(e.alive){const b=(e.x-M.ggA.cx)*dcos(M.tiltDir)+(e.y-M.ggA.cy)*dsin(M.tiltDir);if(dn<b-20)S.up+=dt}}
    if(M.ggT&&G.t-M.ggT<8&&p.ggLate&&!wet&&G.t-M.ggT>.1){p.ggLate=0;S.dry.push(G.t-M.ggT)}
    if(hurt&&t.n&&d>lim&&!(dn>M.ggA.r-M.tiltA.water)){S.ringHit++;dealDmg(G,e,p,p.hpMax*M.tiltA.pct*m7K(e),{raw:1,khN:'洪水'});if(G.state!=='play')return}}
};
const dd0=dealDmg;dealDmg=function(G,s,t,amt,o){
  if(cur(G)&&s&&s.team===0&&t===G.boss&&G.m7.tilt>0&&G.m7.ggA){const M=G.m7,ux=dcos(M.tiltDir),uy=dsin(M.tiltDir);if((s.x-t.x)*ux+(s.y-t.y)*uy<-20)amt*=1+UP*Math.min(2,M.tilt/TL)}
  return dd0.call(this,G,s,t,amt,o)};
// 队友：反应过来以后，离水边 60 码就往高处 / 往里走；远程和治疗挑首领上坡那一侧
const du0=mech7Duty;mech7Duty=function(G,u){
  const M=G.m7;if(cur(G)&&M&&M.ggA&&G.t>(u.ai.ggR||0)){const A=M.ggA,n=M.ggN,dx=u.x-A.cx,dy=u.y-A.cy,d=len2(dx,dy)||1,lim=A.r-n*RING-55;
    if(n&&d>lim&&!(M.ram&&M.ram.c===u.id)){dutyHold(u);moveTo(u,A.cx+dx/d*(lim-70),A.cy+dy/d*(lim-70),6);return 1}}
  const r=du0(G,u);if(r||!cur(G)||!M||!M.tilt||!M.ggA||isTank(G,u)||!A0.climb)return r;
  if(G.t<(u.ai.ggR||0)||G.zones.some(z=>z.team===0&&inZone(z,u.x,u.y,16)))return 0;
  const B=G.boss,A=M.ggA,ux=dcos(M.tiltDir),uy=dsin(M.tiltDir),up=-((u.x-B.x)*ux+(u.y-B.y)*uy),melee=CLS[u.cls].auto&&CLS[u.cls].auto.melee;
  if(melee||up>40)return 0;
  const sg=(u.id%5-2)*.3,an=datan2(-uy,-ux)+sg,g={x:B.x+dcos(an)*280,y:B.y+dsin(an)*280,r:u.r};clampB(G,g);if(len2(g.x-A.cx,g.y-A.cy)>A.r-M.ggN*RING-70)return 0;
  moveTo(u,g.x,g.y,10);return 1;
};
for(const pol of A0.pol||['old','block','pair','any','hold'])for(let i=A0.i0||0;i<(A0.i0||0)+(A0.n||3);i++){
  POL=pol;S={rams:0,lets:0,blocks:0,breaks:0,wet:0,tot:0,tt:0,up:0,ringHit:0,dir:[],dry:[],st:[],bh:[]};let oob=0;
  const {r}=run2({master:A0.m??6,boss:'tq_gonggong',gear:A0.gear||'T3',heroic:A0.h!==0,cls:A0.cls||'mage',ti:1,i});
  const st=S.st.join(' ');const m=S.dry.sort((a,b)=>a-b);
  out(JSON.stringify({pol,i,win:r.win,t:r.t,hp:r.hp,dead:r.deaths,first:r.first,why:r.reason,err:r.err&&r.err.slice(0,200),nan:r.nan,rams:r.ev.m7ram,blk:r.ev.m7ramBlock||0,brk:r.ev.m7ramBreak||0,flood:(r.ev.m7flood||0)+S.ringHit,wet:S.tot?+(100*S.wet/S.tot).toFixed(1):0,tiltT:S.tot?Math.round(100*S.tt/S.tot):0,up:S.tt?Math.round(100*S.up/S.tt):0,dry90:m.length?+m[Math.floor(m.length*.9)].toFixed(1):0,dir:S.dir,st,bh:S.bh}));
}

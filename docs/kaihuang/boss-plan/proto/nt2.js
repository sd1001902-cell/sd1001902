// 骑士「上马追」最小原型：覆盖 NT_CHAPEL 的 tick/duty/target、khOrSkate、khRideSpeed，不改仓库
const CF=ARG?JSON.parse(ARG):{};
const RK=Object.assign({ring:220,sp:205,bend:150,mount:1.7,dur:14,blade:3.6,first:2.2,warn:1.6,hit:.34,far:.35,drain:.75,cut:14},CF.k||{});
const W=360,H=200,ST=W-H,LAP=4*ST+TAU*H;
function track(a,s){ // 跑道：操场形，从右下直道开始逆时针
  s=((s%LAP)+LAP)%LAP;
  if(s<2*ST)return {x:a.x-ST+s,y:a.y+H,f:0,c:0};s-=2*ST;
  if(s<PI*H){const t=PI/2-s/H;return {x:a.x+ST+dcos(t)*H,y:a.y+dsin(t)*H,f:t-PI/2,c:1}}s-=PI*H;
  if(s<2*ST)return {x:a.x+ST-s,y:a.y-H,f:PI,c:0};s-=2*ST;
  const t=-PI/2-s/H;return {x:a.x-ST+dcos(t)*H,y:a.y+dsin(t)*H,f:t-PI/2,c:1};
}
const riding=(g,u)=>g?.night?.chase&&u?.team===0;
const skate0=khOrSkate,ride0=khRideSpeed;
khOrSkate=(g,u,id)=>riding(g,u)?!(u.stun>0||u.kb||u.dash):skate0(g,u,id);
khRideSpeed=(g,u)=>riding(g,u)?RK.mount*((u.ntCut||0)>g.t?.55:1):ride0(g,u);
const MR={n:0,ok:0};let NTG=null;if(CF.bk){const h0=behind;behind=(u,t)=>NTG?.night?.chase&&t===NTG.boss&&u?.team===0?true:h0(u,t)}
const LOG={ch:[],seg:{}};
function local(b,u){const dx=u.x-b.x,dy=u.y-b.y,c=dcos(b.face),s=dsin(b.face);return {al:dx*c+dy*s,la:-dx*s+dy*c,d:len2(dx,dy)}}
function chaseBegin(g,b,n){
  b.bc=null;n.cast.pillar=null;n.cast.wave=null;n.cast.path=null;
  let s0=0,bd=1e9;for(let s=0;s<LAP;s+=40){const p=track(b.arena,s),d=dist(p,b);if(d<bd){bd=d;s0=s}}
  const C=n.chase={t0:g.t,s:s0,go:g.t+1.5,end:g.t+1.5+RK.dur,hp:100,next:g.t+1.5+RK.first,blade:null,shy:0,icd:g.t+2.5,from:{x:b.x,y:b.y},late:{},side:{},last:0,run:0,
    st:{t0:g.t,cut:0,hits:0,blades:0,inT:{},hit:{},dmg:{},died:0}};
  n.cast.until=C.end+2;n.until=C.end;b.swing=null;
  b.bc={id:'ntRide',n:'纵马狂奔',dur:RK.dur+3,t:0,intr:0,hard:1};
  for(const u of g.party){C.side[u.id]=-1;C.st.dmg[u.id]=-u.dmg}   // 先都走内圈（逆时针跑，圆心在左手 = la 为负）
}
function chaseEnd(g,b,n,ok){
  const C=n.chase;n.chase=null;b.bc=null;C.st.ok=ok;C.st.t=g.t-C.go;C.st.left=C.hp;
  for(const u of g.party)C.st.dmg[u.id]+=u.dmg;
  C.st.spec=Object.fromEntries(g.party.map(u=>[u.id,[u.cls+(u.flags.khBranch?u.flags.khBranch-1:u.tree),roleOf(u),u===g.player]]));LOG.ch.push(C.st);
  ntDrop(g);
  if(ok){
    const h=ntSpawn(g,b,'nt_head',ntNear(b,b.x*.5+b.arena.x*.5,b.y*.5+b.arena.y*.5,30));h.hp=h.hpMax=b.hpMax;
    n.head=h.id;n.wake=g.t+8;b.ntPose='down';b.stun=8;if(g.heroic&&n.stage===2)n.returnAt=g.t+1.8;
    ntMark(g,'head',h,37,'转火',8);ntResult(g,true,'截停落马','horse');
    if(g.heroic)ntBacklash(g,b,C.st.cut>=2?.045:.024);
  }else{ntPulse(g,b,.22,'甩开');ntResult(g,false,'让他跑掉了','horse')}
  n.next=Math.max(n.next,g.t+(ok?15:7));n.blow=g.t+4;
}
function chaseTick(g,b,n,dt){NTG=g;
  const C=n.chase;n.cast.until=C.end+2;b.swing=null;b.ntPose='dive';
  if(g.t<C.go){const k=clamp((g.t-C.t0)/1.5,0,1),p=track(b.arena,C.s);b.x=lerp(C.from.x,p.x,k);b.y=lerp(C.from.y,p.y,k);b.face=p.f;return}
  const shy=g.t<C.shy,p0=track(b.arena,C.s),v=shy?0:(p0.c?RK.bend:RK.sp);
  C.s+=v*dt;const p=track(b.arena,C.s);b.x=p.x;b.y=p.y;b.face=p.f;b.moving=1;
  let front=null;
  for(const u of liveP(g)){
    const q=local(b,u);
    if(q.d<=RK.ring+u.r){C.hp-=RK.drain*dt;C.st.inT[u.id]=(C.st.inT[u.id]||0)+dt}
    if(CLS[u.cls].auto?.melee&&roleOf(u)==='dps'){MR.n++;if(q.d-b.r<=u.r+MELEE_R)MR.ok++}
    if(q.d<=190&&q.al>0&&Math.abs(q.la)<q.al*.62&&(!front||isTank(g,u)))front=u;
    if(q.al<0&&Math.abs(q.la)<-q.al*.45&&q.d<200&&g.t>=(C.burn?.[u.id]||0)){(C.burn||={})[u.id]=g.t+1;raidHit(g,b,u,.05,'蹄火')}
  }
  C.run=front&&!shy?C.run+dt:0;
  if(C.run>=.4&&g.t>=C.icd){C.hp-=RK.cut;C.shy=g.t+.9;C.icd=g.t+4.5;C.st.cut++;C.run=0;raidHit(g,b,front,isTank(g,front)?.10:.18,'撞马')}
  if(!C.blade&&g.t>=C.next){
    const s=C.last&&C.rep?-C.last:(g.rnd()<.5?1:-1);C.rep=s===C.last;C.last=s;
    C.blade={s,at:g.t+RK.warn};C.st.blades++;C.late={};
    for(const u of g.party)if(u.kind==='bot')C.late[u.id]=g.rnd()<Math.min(.85,raidCrewRate(g,u,'re')*1.4)?RK.warn*(.6+.5*g.rnd()):.15+skillOf(u).re*.4*g.rnd();else C.late[u.id]=RK.plate??.3;
    C.bt=g.t;
  }
  if(C.blade&&g.t>=C.blade.at){
    for(const u of liveP(g)){const q=local(b,u);
      if(q.d<=RK.ring+10&&q.la*C.blade.s>6){raidHit(g,b,u,isTank(g,u)?RK.hit*.6:RK.hit,'马上斩');u.ntCut=g.t+1.2;C.st.hits++;C.st.hit[u.id]=(C.st.hit[u.id]||0)+1}
      if(g.state!=='play')return}
    C.blade=null;C.next=g.t+RK.blade-RK.warn;
  }
  if(!b.alive||g.state!=='play')return;
  if(C.hp<=0)return chaseEnd(g,b,n,true);
  if(g.t>=C.end)return chaseEnd(g,b,n,false);
}
const tk0=NT_CHAPEL.tick,du0=NT_CHAPEL.duty,dm0=NT_CHAPEL.damage;
if(CF.chase!==0){
NT_CHAPEL.tick=(g,b,n,dt)=>{
  if(n.chase)return chaseTick(g,b,n,dt);
  tk0(g,b,n,dt);
  if(n.horse&&g.state==='play'&&b.alive&&n.cast?.kind==='horse'&&n.cast.pillar&&!n.head)chaseBegin(g,b,n);
};
NT_CHAPEL.damage=(g,b,n,src,tg,d,o)=>{
  if(n.chase&&tg===b&&src?.team===0&&dist(src,b)>RK.ring+src.r+10)d=Math.round(d*RK.far);
  return dm0(g,b,n,src,tg,d,o);
};
NT_CHAPEL.duty=(g,b,n,u)=>{
  const C=n.chase;if(!C)return du0(g,b,n,u);
  if(CF.lazy&&u.kind==='bot'&&!isTank(g,u)&&g.party.filter(p=>p.kind==='bot'&&!isTank(g,p)).indexOf(u)<CF.lazy){u.target=b.id;u.mx=u.my=0;return 2}
  u.target=b.id;dutyHold(u);u.mx=u.my=0;
  if(C.blade&&g.t-C.bt>=C.late[u.id])C.side[u.id]=-C.blade.s;
  const want=C.side[u.id],q=local(b,u),i=g.party.indexOf(u),melee=CLS[u.cls]?.auto?.melee;
  let al,la;
  if(isTank(g,u)&&u===g.tanks[(C.st.cut)%g.tanks.length]&&g.t>C.icd-1.6&&!C.blade){al=130;la=0}      // 两个坦克轮流去截
  else if(q.la*want<-10&&q.d<RK.ring+60){al=q.al>40&&isTank(g,u)?120:-105;la=want*55}
  else{al=(melee?[-30,10,-45,22]:[-50,10,-80,30])[i%4];la=want*(melee?(RK.ml||66):[125,165,145][i%3])}
  const lead=.25,v=g.t<C.shy?0:RK.sp,c=dcos(b.face),s=dsin(b.face);
  const x=b.x+c*(al+v*lead)-s*la,y=b.y+s*(al+v*lead)+c*la,pt=ntNear(b,x,y,20),d=len2(pt.x-u.x,pt.y-u.y);
  if(d>8){const k=Math.min(1,d/45);u.mx=(pt.x-u.x)/d*k;u.my=(pt.y-u.y)/d*k;u.togo=d}
  return 2;
};}
// 统计
let win=0,N=0,T=0,D=0;const per={};
for(const [cls,ti] of CF.cls)for(let i=(CF.i0||0);i<(CF.i0||0)+CF.n;i++){
  LOG.ch.length=0;let ct=0;
  const r=raidRun({dg:'night',boss:'nt_rider',gear:'T3',heroic:CF.h!==0,cls,ti,i,master:CF.m??6,play:CF.play||'bot'});
  N++;win+=r.win;T+=r.t;D+=r.deaths;if(r.err)out('报错',r.err);
  const tc=LOG.ch.reduce((a,c)=>a+c.t,0);
  for(const p of r.g.party){const s=p.cls+(p.flags.khBranch?p.flags.khBranch-1:p.tree),k=roleOf(p)+' '+s;const o=per[k]||={d:0,t:0,dc:0,tc:0,inT:0,hit:0,bl:0,n:0};
    const dc=LOG.ch.reduce((a,c)=>a+c.dmg[p.id],0);o.d+=p.dmg;o.t+=r.t;o.dc+=dc;o.tc+=tc;o.inT+=LOG.ch.reduce((a,c)=>a+(c.inT[p.id]||0),0);o.hit+=LOG.ch.reduce((a,c)=>a+(c.hit[p.id]||0),0);o.bl+=LOG.ch.reduce((a,c)=>a+c.blades,0);o.n++}
  out([cls+ti,i,r.win?'胜':'败'+r.hp,Math.round(r.t)+'秒','死'+r.deaths,r.why,'追',LOG.ch.map(c=>(c.ok?'截停':'跑掉')+c.t.toFixed(1)+'秒/截'+c.cut+'/刀'+c.blades+'中'+c.hits).join(' ')].join(' '));
}
out('合计 胜'+win+'/'+N+' 平均'+Math.round(T/N)+'秒 死'+(D/N).toFixed(1));
if(CF.chase!==0)for(const [k,o] of Object.entries(per).sort())out(k.padEnd(16)+' 样本'+o.n+' 平时dps'+Math.round((o.d-o.dc)/(o.t-o.tc))+' 追时dps'+Math.round(o.dc/o.tc)+' 比'+(o.dc/o.tc/((o.d-o.dc)/(o.t-o.tc))).toFixed(2)+' 贴身'+Math.round(o.inT/o.tc*100)+'% 中刀率'+Math.round(o.hit/o.bl*100)+'%');

out('近战输出够得着的时间 '+Math.round(MR.ok/MR.n*100)+'%');
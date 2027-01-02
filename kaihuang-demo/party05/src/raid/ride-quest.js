/* @include raid/ride-head.js */
/* 永夜王庭 · 无头骑士。地面、冲刺、坐骑跟随与可走区都采样同一条曲线。
   每点 [x,y,dy/dx]，桥面两个切线均为零。距离表用真实弧长，避免弯道加速。 */
const RQ_ROUTE=[[2650,1120,.13],[2800,1130,0],[3110,1090,-.3],[3490,800,-.36],
  [3800,745,0],[4160,745,0],[4460,910,.5],[4720,1000,0]];
function rqRoadY(x){
  let i=1;
  if(x<=2650)return 1120;
  if(x>=4720)return 1000;
  while(RQ_ROUTE[i][0]<x)i++;
  const [x0,y0,k0]=RQ_ROUTE[i-1],[x1,y1,k1]=RQ_ROUTE[i],w=x1-x0,t=(x-x0)/w,u=1-t;
  return y0+(y1-y0)*t*t*(3-2*t)+t*u*w*(u*k0-t*k1);
}
const rqRoadPoint=(()=>{
  const arc=[0];
  let y=rqRoadY(2650);
  for(let x=2655;x<=4720;x+=5){
    const yy=rqRoadY(x);
    arc.push(arc[arc.length-1]+len2(5,yy-y));y=yy;
  }
  function point(d){
    d=clamp(d,0,point.lengthPx);
    let a=0,k=arc.length-1;
    while(k>a+1){const m=(a+k)>>1;if(arc[m]<=d)a=m;else k=m}
    const x=2650+5*(a+(d-arc[a])/(arc[k]-arc[a]));
    return {x,y:rqRoadY(x),f:datan2(rqRoadY(x+2)-rqRoadY(x-2),4)};
  }
  point.lengthPx=arc[arc.length-1];
  return point;
})();
const RQ_TOMBS=[{x:4400,y:770},{x:4930,y:690},{x:5120,y:1080},{x:4490,y:1305}];
// 前后位置均用自身速度走过去。只限制有河岸、桥栏和建筑的路段，墓园草地和回头路保持畅通。
function rqTerrain(g,u){
  const q=g.rideQuest;
  if(!q||u.y<0||u.x<=2680||u.team===1&&u.id!==q.b&&u.ntOwner!==q.b)return false;
  const r=u.r||0;
  if(q.phase==='grave')rhBound(u);
  const free=(x,y)=>{
    const center=rqRoadY(x);
    let h=222;
    if(x<2800)h+=7.5*(2800-x);
    if(x>3660)h-=57*clamp((x-3660)/140,0,1);
    if(x>4160)h+=4.5*(x-4160);
    return Math.abs(y-center)<=h-r;
  };
  if(!free(u.x,u.y)){
    // 贴着岸边滑动，不把迈进桥口的角色一次拉回中线。
    if(u.px!=null&&free(u.px,u.py)){
      if(free(u.px,u.y))u.x=u.px;
      else if(free(u.x,u.py))u.y=u.py;
      else {u.x=u.px;u.y=u.py}
    }else if(u.x<4160){
      const mid=rqRoadY(u.x);
      u.y=clamp(u.y,mid-165+r,mid+165-r);
    }
  }
  return true;
}
function rqPhase(g,phase){
  const q=g.rideQuest;
  q.phase=phase;q.at=g.t;
  return q;
}
function rqStart(g,b,n){
  // 旧版安息堂的守卫在下一层；此层不参与碰撞、选敌或巡逻。重试时恢复原队列。
  const reserved=(g.ntLife?.groups.crypt||[]).filter(e=>e.alive&&g.units.includes(e));
  for(const e of reserved)g.units.splice(g.units.indexOf(e),1);
  g.rideQuest={phase:'yard',at:g.t,b:b.id,tombs:RQ_TOMBS,reserved,base:b.hpMax,power:b.pow,
    gateAt:null,cartAt:null,dismountAt:null,burstAt:null,fallAt:null};
  const hp=g.crown?b.hpMax:g.heroic?1460000:1130000;
  b.hp=Math.max(1,hp-(b.hpMax-b.hp));b.hpMax=hp;
  n.next=g.t+5.25;
  ntSay(g,'幽骑将至 · 离开亮道',n.next);
}
function rqReset(g){
  const q=g.rideQuest;if(!q)return;
  const b=g.byId[q.b];
  if(b){b.hpMax=q.base;b.pow=q.power;delete b.rqFoot;delete b.rqRise;delete b.ntHorse;delete b.khFirm;b.ntPose=''}
  for(const e of q.reserved)if(!g.units.includes(e))g.units.push(e);
  g.rideQuest=null;
}
function rqDamage(g,b,d){
  const q=g.rideQuest;
  if(q.phase==='grave'&&q.burstAt)return d;
  // 战马的护甲在落马后完全解除。极高爆发也要把骑士追到墓园，避免在桥上死掉。
  const run=q.phase==='run',floor=q.phase==='yard'?.51:.35;
  return Math.min(Math.max(0,b.hp-Math.ceil(b.hpMax*floor)),run?d*.32:d);
}
function rqLaunch(g,b,n){
  ntDrop(g);n.tr=null;
  const q=rqPhase(g,'run');
  q.x=b.x;q.y=b.y;q.d=-len2(2650-b.x,1120-b.y);q.stretch=-q.d;
  b.swing=null;b.bc=null;b.ntHorse=true;b.ntPose='dive';b.mx=b.my=0;
  n.title='破门疾驰';
  if(g.seal){g.seal.court=null;g.seal.r=555}
  q.form={};
  let slot=0;
  for(const u of g.party){
    u.dash=null;if(u.ai)u.ai.goal=null;
    q.form[u.id]=u===g.player?(CLS[u.cls]?.auto?.melee?[-67,-33]:[-215,15]):RQ_FORM[slot++%RQ_FORM.length];
  }
  ntSay(g,'追上骑士 · 松开摇杆自动跟骑',g.t+3.8);
  q.checks=0;
}
// 路线上的三处检查点分别代替原有三次拦截，沿用无头马荣誉与领取记录。
function rqHonor(g,b,q){
  const s=g.bp;
  if(!g.crown||s?.boss!==b||q.checks>=3||b.x<[2800,3490,4160][q.checks])return;
  q.checks++;
  bpRound(g);
  if(!g.player.alive||dist(g.player,b)>330)s.hard=false;
}
function rqRun(g,b,n,dt){
  const q=g.rideQuest;
  // 手操撞到桥栏或掉队时，战马不会隔着一个街区触发下一段；一旦追上便恢复疾驰。
  const behind=g.player.alive?b.x-g.player.x:0;
  const v=(q.d<30?255:221)*clamp((680-behind)/185,0,1);
  if(g.khDuty&&g.player.moving&&behind<490)khRaidActive(g);
  q.d=Math.min(q.d+v*dt,rqRoadPoint.lengthPx);
  if(q.d<0){
    const t=1+q.d/q.stretch;
    b.x=lerp(q.x,2650,t);b.y=lerp(q.y,1120,t);b.face=datan2(1120-q.y,2650-q.x);
  }else{
    const w=rqRoadPoint(q.d);b.x=w.x;b.y=w.y;b.face=w.f;
  }
  b.moving=v>4?1:0;b.walk+=v*.11*dt;
  if(g.seal){g.seal.x=b.x;g.seal.y=b.y}
  rqHonor(g,b,q);
  if(!q.gateAt&&b.x>=2800)q.gateAt=g.t;
  if(!q.cartAt&&b.x>=3490)q.cartAt=g.t;
  if(q.d<rqRoadPoint.lengthPx)return;
  rqPhase(g,'grave');q.dismountAt=g.t;rhCourt(n);
  delete b.ntHorse;b.rqFoot=true;b.pow=q.power*.62;b.ntPose='down';b.moving=0;b.stun=1.15;b.face=PI;
  n.title='墓园惊变';
  for(const a of b.abil)a.t=5.8;
  for(const u of g.party)if(u.ai){u.ai.goal=null;u.ai.dz=0}
  ntSay(g,'骑士落马 · 当心墓碑',g.t+2.6);
}
function rqGrave(g,b,n,dt){
  const q=g.rideQuest;
  b.rqRise=clamp((g.t-q.at-.5)/.65,0,1);
  if(!q.burstAt&&g.t>=q.at+1.15){
    q.burstAt=g.t;b.ntPose='foot';
    q.deadmen=q.tombs.map((p,i)=>{
      const e=ntSpawn(g,b,'nt_fallen',p,{hpK:.87,dmgK:.55,pack:b.pack});
      e.name='守墓亡兵';e.stun=.36;e.abil[0].t=3.7+i*.88;return e.id;
    });
    q.next=g.t+1.45;
  }
  if(q.danger&&g.t>=q.danger.until)q.danger=null;
  rhTick(g,b,n,dt);
  if(q.head||g.state!=='play')return;
  if(q.next&&g.t>=q.next){
    const p=g.player.alive?g.player:liveP(g)[0];
    if(!p)return;
    const x=p.x,y=p.y,r=115,t=2.3;
    q.danger={x,y,r,until:g.t+t};q.next=g.t+7.2;
    const first=!q.lockStarted;q.lockStarted=true;
    addZone(g,{s:b.id,kind:'circle',x,y,r,t,n:'亡者锁魂',dmg:1820*b.pow,rqHonor:first});
    ntSay(g,'亡者锁魂 · 走出脚下红圈',g.t+t);
  }
}
function rqTick(g,b,n,dt){
  const q=g.rideQuest;
  if(q.phase==='run')return rqRun(g,b,n,dt);
  if(q.phase==='grave')return rqGrave(g,b,n,dt);
  const wave=n.cast?.wave;
  if(wave&&g.t>=wave.end){
    if(!g.crown)return rqLaunch(g,b,n);
    // 正式王庭等整轮骑阵结算失误，再收掉本次读条。不要接入旧演武场撞柱。
    if(n.tr?.list.includes(wave.terror))return;
    ntDrop(g);q.swept=true;
  }
  if(q.warn){
    if(g.t>=q.warn-1e-6)rqLaunch(g,b,n);
    return;
  }
  // 庭院打到王庭第二阶段，收完已出的骑阵、换坦、斩魂，再给全队两秒跟骑预告。
  if(q.swept&&b.hp<=b.hpMax*.65&&!n.cast){
    const s=n.court;
    if(s.trial||s.crush||b.bc||g.khDuty?.wave||g.khDuty?.bolt||n.tr?.list.length)return;
    q.warn=g.t+2;n.next=q.warn;
    s.next=Math.max(s.next,q.warn);
    if(s.clock)s.clock.cool=Math.max(s.clock.cool,q.warn);
    for(const a of b.abil)a.t=Math.max(a.t,2.1);
    n.title='即将破门';ntSay(g,'骑士即将破门 · 松开摇杆跟骑',q.warn);
    return;
  }
  NT_CHAPEL.tick(g,b,n,dt);
}
const RQ_BREAK_TIME=2.4,RQ_DROP_TIME=1.20;
// 祭坛前留一条视线。按屏幕脚点距离的平方寻找整队最短配位，所有人同步插值，
// 这样两人不会为了抢同一落点从对方身上穿过去。仅在首领倒下时计算一次。
const RQ_LANDINGS=[[-155,-123],[-211,61],[-128,136],[-32,179],[85,148],
  [185,92],[219,-28],[135,-134],[45,-14],[-63,15]];
function rqPlaceParty(g){
  const n=g.party.length,full=(1<<RQ_LANDINGS.length)-1;
  // 守军只看领队脚点。警戒线内留给同伴，没有安全点时沿用原配位。
  const guards=g.courtMarch&&Array.isArray(g.rideQuest?.reserved)?g.rideQuest.reserved:[];
  const safe=RQ_LANDINGS.map(([x,y])=>!guards.some(e=>e?.alive&&len2(e.x-4720-x,e.y-1000-y)<e.aggro));
  const protect=safe.some(Boolean);
  const pick=[],cost=[];
  function assign(i,mask){
    if(i===n)return 0;
    if(cost[mask]!=null)return cost[mask];
    const u=g.party[i];
    let best=Infinity;
    for(let j=0;j<RQ_LANDINGS.length;j++)if(mask&(1<<j)){
      if(u===g.player&&protect&&!safe[j])continue;
      const [x,y]=RQ_LANDINGS[j],dx=u.x-4720-x,dy=(u.y-1000-y)*KY;
      const d=dx*dx+dy*dy+assign(i+1,mask^(1<<j));
      if(d<best){best=d;pick[mask]=j}
    }
    return cost[mask]=best;
  }
  assign(0,full);
  let mask=full;
  return g.party.map(u=>{
    const j=pick[mask],[dx,dy]=RQ_LANDINGS[j];mask^=1<<j;
    return {sx:u.x,sy:u.y,x:4720+dx,y:1000+dy,
      outX:4720+dx*1.15+Math.sign(dx)*12,outY:1000+dy*1.14+21};
  });
}
// 只提交移动方向和步长，位移、碰撞和朝向仍由 unitUpdate 结算。
function rqStep(g,u,x,y){
  const dx=x-u.x,dy=y-u.y,d=len2(dx,dy);
  u.mx=u.my=0;
  if(d<.03)return;
  let speed=194;
  if(u.alive){
    speed=u.spd*khRideSpeed(g,u);
    if(hasBuff(u,'slow'))speed*=.6;
    if(g.pb.h_horn>0)speed*=1.08;
  }
  const step=Math.max(speed*TICK,d/(420*TICK));
  u.mx=dx/step;u.my=dy/step;u.togo=d;
}
function rqAfterTick(g){
  const q=g.rideQuest,b=g.byId[q.b];
  if(q.phase==='crypt'){
    // 招魂院长那一组落地时就站在东侧，看得见也还拉不动。原来两秒后才凭空冒出来，走得快的人会被他堵在背后。
    for(const e of q.reserved)if(!g.units.includes(e))g.units.push(e);
    // 落尘散尽即交还安息堂，站在祭坛等队友也能看见原守军。
    const out=g.player.x<4140||g.player.x>5600||g.player.y<0;
    if(out||g.t-q.at>=2-1e-6){
      rqReset(g);
      if(!out&&g.courtMarch&&g.player.alive&&q.reserved.some(e=>e.alive&&e.x>g.player.x))
        ntLifeNotice(g,'安息堂守卫在东侧 →');
    }
    return;
  }
  if(b?.alive&&b.reset){rqReset(g);return}
  // 阵亡队员由同伴携行，仅移动复活点；死亡状态与战后救援仍由原团本处理。
  if(q.phase==='run'||q.phase==='break')for(const u of g.party)if(!u.alive){
    u.mx=u.my=0;rqMotion(g,u);
    const step=(q.phase==='run'?353:194)*TICK;
    u.x+=u.mx*step;u.y+=u.my*step;u.mx=u.my=0;clampB(g,u);
  }
  if(b?.alive)return;
  if(q.phase==='grave'){
    rqPhase(g,'break');q.breakAt=g.t;q.landing=rqPlaceParty(g);q.danger=null;g.fz.length=0;
    for(const u of g.party){u.dash=u.chase=u.queue=null;u.target=0}
    g.ntRoute=null;
  }else if(q.phase==='break'&&g.t-q.at>=RQ_BREAK_TIME-1e-6){
    rqPhase(g,'fall');q.fallAt=g.t;
  }else if(q.phase==='fall'&&g.t-q.at>=RQ_DROP_TIME-1e-6){
    rqPhase(g,'crypt');q.cryptAt=g.t;
  }
}
// 一人一骑，长弯取自身前方的落脚点代替直切。按松手跟随，推摇杆随时接管。
const RQ_FORM=[[-75,-65],[-85,64],[-156,6],[-174,-105],[-175,106],[-238,-53],[-260,70],[-325,-101],[-337,18]];
// 墓园内坦克拖着骑士转向时，同侧后排容易挤到一个落点。只改下一次寻位，
// 不挪动角色、不打断施法。优先保持原夹角，检查实占的位置和队友已选的终点。
// 一个合适的都没有时也给出墓园里的落点。原来会退回桥上去，走到桥头又被推回来，几个人就卡成一条竖线。
function rqRangedGoal(g,u,b,a){
  let back=null,score=-1e9;
  for(const shift of [0,.32,-.32,.64,-.64,.96,-.96,1.5,-1.5,2.2,-2.2,PI]){
    const p=rhSpot(b.x+dcos(a+shift)*310,b.y+dsin(a+shift)*310,20),spot={x:p.x,y:p.y,r:20};
    clampB(g,spot);
    const d=dist(spot,b),hot=g.zones.some(z=>inZone(z,spot.x,spot.y,20));
    if(d>=210&&!hot&&!g.party.some(v=>v!==u&&v.alive&&(dist(spot,v)<68||v.ai?.goal&&dist(spot,v.ai.goal)<68)))return spot;
    const s=Math.min(d,300)-Math.abs(shift)*25-(hot?400:0);
    if(s>score){score=s;back=spot}
  }
  return back
}
function rqMotion(g,u){
  const q=g.rideQuest,me=u===g.player;
  if(q.phase==='yard')return;
  const i=g.party.indexOf(u);
  if(q.phase==='crypt'){
    // 玩家落地即能走。队友停稳后从各自落点向外迈一步，不交换左右。
    if(me||!u.alive||u.combat)return;
    const age=g.t-q.at,s=q.landing[i],lead=q.landing[g.party.indexOf(g.player)];
    if(age>7||age>.32&&dist(g.player,lead)>430)return;
    const f=clamp((age-.32)/.65,0,1),t=f*f*(3-2*f);
    // 离开祭坛时保持原来的相对顺序，先跟走一段再恢复平时阵形。
    const vx=(g.player.x-lead.x)*.41,vy=(g.player.y-lead.y)*.33;
    rqStep(g,u,lerp(s.x,s.outX+vx,t),lerp(s.y,s.outY+vy,t));return;
  }
  if(q.phase==='break'||q.phase==='fall'){
    u.mx=u.my=0;
    if(q.phase==='fall')return;
    const s=q.landing[i],f=clamp((g.t-q.at)/1.62,0,1),t=f*(1.35-.35*f);
    rqStep(g,u,lerp(s.sx,s.x,t),lerp(s.sy,s.y,t));return;
  }
  if(me&&u.alive&&len2(g.input.mx,g.input.my)>.05)return;
  const b=g.byId[q.b];
  if(!b?.alive)return;
  if(q.phase==='grave'){
    // 还在桥上的人往里带。已经进了圈的人自己走，原来一过桥头线就被往回拽，拖着身子的坦克也会被拽停。
    if(u.x<4340&&dist(u,RH_YARD)>RH_YARD.out-15)moveTo(u,4530,950,18);
    return;
  }
  if(!q.form[u.id])return;
  const [dx,dy]=q.form[u.id];
  const x=Math.min(u.x+190,b.x+dx+55);
  const y=x>2650?rqRoadY(x):lerp(b.y,1120,clamp((x-q.x)/Math.max(1,2650-q.x),0,1));
  const d=len2(x-u.x,y+dy-u.y),k=1/Math.max(88,d);
  u.mx=(x-u.x)*k;u.my=(y+dy-u.y)*k;
  u.togo=d;
}

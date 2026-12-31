/* 王座。窃取的强化只保存在当前战斗中。斩星锁定的是世界位置，
   玩家可以引导它斩断影卫，也能用已有的控制技能中断献祭。 */
function ntFloor(n,b){
  return Math.ceil(b.hpMax*([0,.70,.35,.10][n.stage]||0));
}
function ntThronePart(g,b,key,spot,name,frac){
  const shadow=key==='nt_star_guard';
  const m=ntMinion(g,b,key,spot,shadow?'nt_guard':'nt_husk',name);
  m.def={...m.def,noauto:1,abil:[],spd:0,elite:0};
  m.hp=m.hpMax=Math.ceil(b.hpMax*frac);
  m.spd=0;m.abil=[];m.prio=3;m.elite=0;m.ntPart=1;
  if(b.mob==='nt_dragon')m.ntDragonPart=true;
  m.r=shadow?23:29;
  return m;
}
function ntCrownBegin(g,b,n){
  const late=b.hp<=b.hpMax*.5, j=ntJob(g,b,'king',9);
  const p=g.player;
  j.echo=n.memory||{name:khPathDef(p.cls,(p.flags?.khBranch||1)-1)?.name||'暗星',role:roleOf(p),power:1};
  n.memory=null;
  const a=datan2(p.y-b.y,p.x-b.x)+(n.cycle%2?1:-1)*.85;
  const range=g.heroic?221:175;
  let spot=ntNear(b,b.x+range*dcos(a),b.y+range*dsin(a));
  if(dist(spot,b)<106)spot=ntNear(b,b.arena.x,b.arena.y);
  // 影卫蓄满窃取的力量后更耐打，留打断和引斩都能抢到更多本体输出时间。
  const q=ntThronePart(g,b,'nt_star_guard',spot,'窃星影卫',g.heroic?(late?.034:.029):(late?.024:.021));
  q.bc={id:'shadow',t:0,dur:9,intr:1,n:'献星 · '+j.echo.name};
  q.act='cast';q.actT=0;
  j.guard=q.id;j.late=late;j.slash=g.t+2.9;j.strikes=0;
  j.chain=ntLine(g,q,b,'#d091ff');
  n.title=late?'双星坠':'窃星令';
  if(!g.heroic)return ntSay(g,'窃取'+j.echo.name+' · 打断或击杀影卫',j.until);
  q.prio=-1; // 王印解除前队友继续压本体，避免抢走持印者的打断。
  // 半血后需穿过影卫脚下的王印。两阶段均可用控制或引斩直接破解。
  j.sealed=true;
  j.seal=ntMark(g,'seal',q,66,'王印',9,p);
  ntSay(g,late?'王印 · 进影卫脚下的圈或控制它':'王印 · 进影卫脚下的圈或亲自攻击它',j.until);
}
function ntUnsealGuard(g,j){
  j.sealed=false;j.seal.active=false;j.chain.col='#ffe696';
  if(!j.ray)g.night.goal='王印已破 · 集火或打断';
}
function ntCrownTick(g,b,n){
  const j=n.cast,t=g.t;
  if(!j){
    if(t>=n.next)ntCrownBegin(g,b,n);
    return;
  }
  const q=g.byId[j.guard],p=g.player;
  j.chain.ex=b.x;j.chain.ey=b.y;
  if(j.sealed && (!p.alive || dist(p,j.seal)<=j.seal.r))ntUnsealGuard(g,j);
  if(q.alive && q.bc)q.bc.t=Math.min(q.bc.dur,t-j.t0);
  const stopped=q.alive&&(!q.bc||q.stun>0||hasBuff(q,'root'));
  if(!j.ray && q.alive && !stopped && t>=j.slash && j.strikes<(j.late?2:1) && t<j.until){
    const who=p.alive?p:g.tank;
    j.ray=addZone(g,{kind:'line',x:b.x,y:b.y,a:datan2(who.y-b.y,who.x-b.x),
      len:620,w:94,dmg:b.pow*1950,t:1.65,s:b.id,n:'斩星',khWave:'king'});
    j.strikes++;j.land=t+1.65;
    ntSay(g,inZone(j.ray,q.x,q.y,q.r)?'斩星已锁影卫 · 横移':'横移避斩 · 尽快破影',j.until);
  }
  if(j.ray && t>=j.land){
    j.cut=inZone(j.ray,q.x,q.y,q.r);j.ray=null;j.slash=t+1.38;
  }
  const yes=!q.alive||stopped||j.cut;
  if(!yes && t<j.until-1e-6)return;
  const echo=j.echo;
  const scar={x:q.x,y:q.y};
  ntDismiss(g,j.guard);ntDrop(g);n.next=j.t0+(j.late?(g.heroic?18:21):24);
  if(yes){
    const text=j.cut?'王斩破影':stopped?'截断献星':'影卫溃散';
    ntResult(g,true,text+' · '+echo.name+'反噬','king');
    // 半血后即使提前破招，未挥出的第二刀仍会从影卫落点刺向持印者。
    if(g.heroic&&j.late&&j.strikes<2&&p.alive){
      addZone(g,{kind:'line',x:scar.x,y:scar.y,a:datan2(p.y-scar.y,p.x-scar.x),
        len:740,w:108,dmg:b.pow*1760,t:1.85,s:b.id,n:'回斩',ntShock:'slash',khWave:'king'});
      n.goal='影卫回斩 · 横移';n.until=t+1.85;
    }
    n.armor=0;n.weak=t+(g.heroic?6:9);
    const bonus=j.cut?(g.heroic?.018:.012):0;
    ntBacklash(g,b,(g.heroic?.033:.045)+.012*echo.power+bonus);
  }else{
    const tank=echo.role==='tank',heal=echo.role==='heal';
    ntResult(g,false,echo.name+(tank?'化作王盾':heal?'治愈了伪王':'重创持星者'),'king');
    if(tank)n.armor=Math.round(b.hpMax*.05*echo.power);
    else if(heal)b.hp=Math.min(b.hpMax,b.hp+Math.round(b.hpMax*.038*echo.power));
    else if(p.alive)raidHit(g,b,p,.21*echo.power,'献星');
    ntPulse(g,b,g.heroic&&n.streak>1?.46:.26,'献星');
    if(g.state==='play'){
      ntHazard(g,b,scar,75,'陨星',12);
      if(g.heroic)ntSay(g,'献星得逞 · 再漏全团重伤',t+4);
    }
  }
}
// 同一条指令控制爪、颚、判定和收势。只在攀城期间替换原有的地面轮次。
/* @include raid/wyrm-pressure.js */
/* @include raid/wyrm-dawn.js */
function ntSiegeStart(g,b,n){
  n.drake={ward:0,pierce:0,rescued:0,fires:[],stats:{},start:g.t};
  if(!g.heroic)b.def={...b.def,enrage:270};
  n.pillars=[-1,1].map(side=>({side,x:b.x+side*250,y:b.y+250,r:107,broken:0}));
  // 与英雄落雷共用的避让标记。爪击收势期间也不能再插一个圈。
  n.breath=true;n.next=g.t+1;n.step='bite';n.volley=0;
  ntSay(g,'龙爪扣墙 · 留意抬爪方向',n.next);
}
function ntJawHit(g,b,n,u){
  if(n.breach)n.breach.bite={t:g.t,x:u.x,y:u.y};
  raidHit(g,b,u,n.lastBite===u.id?.46:.22,'噬咬');
  if(u.alive){
    addBuff(b,'taunt',3,{by:u.id});b.target=u.id;
    const top=Math.max(0,...g.party.filter(p=>p!==u&&p.alive).map(p=>b.threat[p.id]||0));
    b.threat[u.id]=Math.max(b.threat[u.id]||0,top*1.2);
  }
  n.lastBite=u.id;
}
function ntSiegeAction(g,b,n,kind,side,x,y,wind,back){
  const hit=g.t+wind;
  const s=n.strike={kind,side,x,y,t0:g.t,hit,end:hit+back};
  n.next=s.end;
  return s;
}
function ntSiegeClaw(g,b,n,smash,side){
  const p=n.pillars[side<0?0:1];
  const mark=n.drake.bait;
  const target=g.byId[mark?.by];
  const x=b.x+side*clamp(((target?.x??p.x)-b.x)*side,68,456);
  const y=b.y+clamp((target?.y??p.y)-b.y,150,422);
  const s=smash?ntSiegeAction(g,b,n,'smash',side,x,y,1.95,1.05):
    ntSiegeAction(g,b,n,'sweep',side,b.x+side*295,b.y+250,2.12,.91);
  if(smash){s.r=124;n.drake.bait=null;s.clips=dist(p,s)<s.r+32}
  else{
    const a=side>0?.9:PI-.9,half=.81;
    Object.assign(s,{a,half,len:460,fromA:a-side*half,toA:a+side*half,start:s.hit-.48,finish:s.hit+.14});
  }
  // mechTick 在当前帧的区域结算之前执行，补回当前拍，确保落爪那一帧才受伤。
  const shape=smash?{kind:'circle',x:s.x,y:s.y,r:s.r}:{kind:'cone',x:b.x,y:b.y,r:s.len,a:s.a,half:s.half};
  s.zone=addZone(g,{...shape,t:s.hit-g.t+TICK-1e-6,s:b.id,phys:1,khTalon:s.kind,
    n:smash?'碎柱重击':'龙爪横扫',dmg:b.pow*(smash?2040:1640)});
  ntSay(g,smash?'落点锁定 · 撤出红圈':side<0?'左爪横扫 · 向右避让':'右爪横扫 · 向左避让',s.hit);
}
function ntSiegeTick(g,b,n){
  const t=g.t,s=n.strike,j=n.cast;
  if(j){
    if(j.kind==='scale')ntScaleTick(g,b,n,j);
    if(j.kind==='breath')ntBreathTick(g,b,n,j);
    return;
  }
  if(s&&!s.resolved){
    const target=g.byId[s.target];
    if(s.kind==='bite'&&target?.alive&&t<s.hit-.18){
      // 扑咬前锁定坦克的实际位置。已跑出伸颈范围时不能隔着半个场地咬人。
      const k=Math.min(1,265/Math.max(1,dist(target,b)));
      s.x=b.x+(target.x-b.x)*k;s.y=b.y+(target.y-b.y)*k;
    }
    if(t<s.hit-1e-6)return;
    s.resolved=true;
    if(s.kind==='bite'&&target?.alive&&dist(target,s)<=78)ntFangHit(g,b,n,target);
    if(s.kind==='smash'&&s.clips){
      n.pillars[s.side<0?0:1].broken=t;
      ntNote(g,false,'守火柱倒塌 · 下一轮龙息穿透');
    }
  }
  if(t<n.next-1e-6||g.state!=='play')return;
  if(n.shards>=2&&b.hp<=ntFloor(n,b)){
    n.drake.posts=n.pillars;n.breath=false;n.strike=n.pillars=null;n.bite=t+7;n.beat=t+12;
    ntAdvance(g,b,n,2);return;
  }
  const side=n.shards%2?-1:1;
  if(n.step==='bite'||n.step==='second'){
    const u=ntFangTarget(g,b,n);
    if(!u)return;
    const bite=ntSiegeAction(g,b,n,'bite',u.x<b.x?-1:1,u.x,u.y,1.42,1.16);
    bite.target=u.id;
    n.step=n.step==='second'?'scale':n.shards<2?'lure':'sweep';
    ntSay(g,'碎甲重咬 · '+u.name,bite.hit);
  }else if(n.step==='lure'){
    const q=g.player.alive?g.player:ntBuddy(g);
    if(!q)return;
    const spot={x:b.x+side*76,y:b.y+303};
    n.drake.bait={by:q.id,...spot,side,until:t+2.8};
    n.next=t+2.8;n.step='smash';
    ntSay(g,'引爪入金圈 · 保护'+(side>0?'右':'左')+'柱',n.next);
  }else if(n.step==='smash'){
    ntSiegeClaw(g,b,n,true,side);n.step='sweep';
  }else if(n.step==='sweep'){
    ntSiegeClaw(g,b,n,false,n.volley++%2?1:-1);
    n.step=n.shards>=2?'bite':'second';
  }else{
    ntScaleBegin(g,b,n);n.step='bite';
  }
}
// 黑龙地面阶段。颚鳞是可切换的敌方目标。击破后落在同侧成为掩体。
function ntScaleBegin(g,b,n){
  const j=ntJob(g,b,'scale',9);
  j.side=n.shards%2===0?-1:1;
  if(n.pillars)j.side=-j.side;
  const sign=j.side<0?'左':'右';
  const pos=n.pillars?{x:b.x+j.side*105,y:b.y+80}:{x:b.x+j.side*131,y:b.y+76};
  const q=ntThronePart(g,b,'nt_jaw_scale',pos,sign+'颚鳞',n.drake?(g.heroic?.017:.025):.014);
  j.scale=q.id;j.line=ntLine(g,b,q,'#ffbd5a');
  ntSay(g,'转火'+sign+'颚鳞 · 借落鳞避息',j.until);
}
function ntScaleTick(g,b,n,j){
  const q=g.byId[j.scale],ok=!q.alive;
  if(!ok&&g.t<j.until-1e-6)return;
  const side=j.side;
  ntDismiss(g,q.id);ntDrop(g);
  if(ok){
    n.shards++;ntBacklash(g,b,n.drake?.012:.062);
  }
  ntResult(g,ok,ok?'颚鳞坠地 · 进掩体':'颚鳞未破 · 撤到残墙','scale');
  if(g.state!=='play')return;
  const breath=ntJob(g,b,'breath',4.6);
  breath.side=side;breath.walls=[];b.ntPose='breath';
  if(n.pillars){
    ntSiegeAction(g,b,n,'breath',side,b.x,b.y+500,4.6,.76);
    for(const p of n.pillars){
      const spot={x:p.x,y:p.y+76};
      const wall=ntMark(g,'wall',spot,p.broken||!ok?66:p.r,'避息',4.6);
      wall.damaged=!!p.broken||!ok;breath.walls.push(wall);
    }
    ntSay(g,breath.walls.some(m=>m.damaged)?'龙息穿透 · 找完好的柱子':'龙息 · 躲到守火柱后',breath.until);
    return;
  }
  for(const s of [-1,1]){
    if(s===side&&!ok)continue;
    const spot={x:b.x+s*176,y:b.y+(s===side?92:-68)};
    breath.walls.push(ntMark(g,'wall',spot,s===side?111:77,'避息',4.6));
  }
  ntSay(g,'避开吐息 · 进入掩体',breath.until);
}
function ntBreathTick(g,b,n,j){
  if(g.t<j.until-1e-6)return;
  let hit=0;
  for(const u of liveP(g)){
    const wall=j.walls.find(m=>dist(u,m)<=m.r);
    if(wall&&!wall.damaged)continue;
    hit++;raidHit(g,b,u,wall?.38:.84,'龙息');if(g.state!=='play')return;
  }
  ntDrop(g);b.ntPose='ground';
  ntResult(g,!hit,hit?'龙息击中 '+hit+' 人':'全员避息 · 反攻','breath');
  if(!hit)n.weak=g.t+7;
  if(n.pillars){n.strike.resolved=true;
    n.next=hit?n.strike.end:g.t+5.4;
    if(!hit){n.weak=n.next;n.goal='龙息耗尽 · 集火龙颚';n.until=n.weak}
    return}
  const side=j.side;
  ntHazard(g,b,{x:b.x+side*176,y:b.y+92},78,'熔鳞',8);
  n.next=g.t+7;n.aftershock=g.t+5;
}
// 城头第二阶段。队列只决定各自的站位与目标，走哪条路由真实地面决定。
// 仍然允许玩家从后廊支援另一边。伤害看脚下所在半场，不锁死分队名单。
function ntBreachStart(g,b,n){
  b.ntPose='fly';b.bc=null;b.swing=null;
  for(let i=g.zones.length-1;i>=0;i--)if(g.zones[i].s===b.id)g.zones.splice(i,1);
  n.breath=true;n.title='断桥';n.splitAt=g.t;
  const teams=n.split={1:[],2:[]};
  // 每个职责内按横坐标分组，使跨队跑动的总距离最短。
  const pools=[g.tanks,g.heals,g.party.filter(u=>!isTank(g,u)&&!g.heals.includes(u))];
  for(const pool of pools){
    const sorted=pool.slice().sort((a,b)=>a.x-b.x);
    const cut=Math.floor((pool.length+(teams[1].length<=teams[2].length?1:0))/2);
    sorted.forEach((u,i)=>teams[i<cut?1:2].push(u.id));
  }
  n.breach={start:g.t,breakAt:0,hitAt:0,broken:[0,0],fallAt:0,landAt:0,sweep:[],teams};
  ntSay(g,'桥面开裂 · 向两侧撤离',g.t+5.4);
}
// 支援必须通过后廊，途中无法攻击异侧翼根。坦克和治疗留守本侧。
function ntBreachRelief(g,n,side){
  const other=3-side,z=n.breach,teams=n.split;
  const live=i=>teams[i].map(id=>g.byId[id]).filter(u=>u?.alive&&roleOf(u)==='dps');
  const squad=live(side),donors=live(other);
  if(!z.broken[other-1]&&(squad.length||donors.length<2))return;
  const available=donors.filter(u=>u!==g.player&&(u.id!==z.chain?.by||z.chain.latched));
  const u=available.find(v=>!CLS[v.cls]?.auto?.melee)||available[0];
  if(!u)return;
  teams[other]=teams[other].filter(id=>id!==u.id);
  teams[side].push(u.id);
}
function ntBreachChain(g,b,n,side){
  const z=n.breach,sign=side===1?-1:1,t=g.t;
  const crew=n.split[side].map(id=>g.byId[id]).filter(v=>v?.alive&&roleOf(v)==='dps');
  const runner=crew.find(v=>v===g.player)||crew.find(v=>!CLS[v.cls]?.auto?.melee)||crew[0];
  // 任一队员均可手动拉链。只有先断翼一侧的输出会接到自动走位指令。
  z.chain={side,x:b.arena.x+sign*127,y:b.arena.y+308,r:57,by:runner?.id||0,hold:0,latched:0,t};
  z.crushAt=t+8;
  n.cast.relief=t+.2;
  ntSay(g,runner===g.player?'拉紧锁链 · 站圈1秒':(side===1?'右翼失衡':'左翼失衡')+' · 抢断翼根',z.crushAt);
}
function ntBreachBalance(g,b,n){
  const z=n.breach,h=z.chain,t=g.t;
  if(!h.latched&&!h.missed){
    const pull=g.party.find(p=>p.alive&&!p.dash&&!(p.stun>0)&&dist(p,h)<=h.r);
    if(pull&&pull.id===h.puller)h.hold=Math.min(1,h.hold+TICK);
    else {h.puller=pull?.id||0;h.hold=0}
    if(h.by&&!g.byId[h.by]?.alive){
      h.by=n.split[h.side].find(id=>g.byId[id]?.alive&&roleOf(g.byId[id])==='dps')||0;
    }
    if(h.hold>=1-1e-6){
      h.latched=t;z.crushAt+=4;h.hold=1;
      ntSay(g,'锁链绷紧 · 争取4秒',z.crushAt);
      n.cast.relief=t+.25;
    }
  }
  z.title=h.missed?'失衡再临':h.latched?'已牵制 · 快断翼':h.hold>0?'牵制 '+Math.floor(h.hold*100)+'%':'失衡 · 强化翼击';
  if(t>=z.crushAt-1e-6){
    h.missed=t;z.crushAt=t+8;z.punish=(z.punish||0)+1;
    // 可用减伤扛过首次失误。此处已有伤害，不再额外触发全团烙印。
    n.fractures=(n.fractures||0)+1;n.miss++;khReviewFault(g,'wing');
    ntNote(g,false,'失衡 · 强化翼击');
    ntPulse(g,b,g.heroic?.68:.55,'强化翼击');
    ntSay(g,'失衡再临 · 击破剩余翼根',z.crushAt);
  }
}
function ntBreachWings(g,b,n){
  const a=b.arena,z=n.breach,j=ntJob(g,b,'wing',48);
  z.hitAt=g.t;n.title='折翼';j.parts={};j.sweep=g.t+1.6;j.relief=g.t;j.round=0;z.fireTick=g.t+1;
  for(const side of [1,2]){
    const q=ntThronePart(g,b,'nt_wing_joint',{x:a.x+(side===1?-370:370),y:a.y-83},
      side===1?'左翼根':'右翼根',g.heroic?.158:.205);
    q.ntSide=side;j.parts[side]=q.id;
  }
  for(const u of g.party)if(u.alive){
    const team=n.split[1].includes(u.id)?1:2;
    const side=u===g.player&&Math.abs(u.x-a.x)>204?(u.x<a.x?1:2):team;
    u.target=j.parts[side];
  }
  ntSay(g,'同步断翼 · 躲开风刃',j.until);
}
function ntBreachTick(g,b,n){
  const z=n.breach,a=b.arena,t=g.t,j=n.cast;
  if(!z.breakAt){
    if(t<z.start+5.4-1e-6)return;
    if(!crownBreachReady(g)){
      if(!z.warned){z.warned=true;ntSay(g,'断口仍有人 · 快向两侧撤离',z.start+15)}
      if(t>=z.start+15)ntWipe(g,'未撤出断口 · 桥面崩塌');
      return;
    }
    z.breakAt=t;ntSay(g,'断桥 · 留在两侧城垛',t+2.4);return;
  }
  if(!z.hitAt){
    if(t>=z.breakAt+2.4-1e-6)ntBreachWings(g,b,n);
    return;
  }
  z.sweep=z.sweep.filter(s=>t<s.hit+.45);
  if(j){
    for(const side of [1,2])if(!z.broken[side-1]&&!g.byId[j.parts[side]]?.alive){
      z.broken[side-1]=t;ntDismiss(g,j.parts[side]);
    }
    if(z.broken.every(Boolean)){
      z.title='';z.crushAt=0;
      ntDrop(g);n.title='失衡';ntSay(g,'双翼折断 · 退至后廊',t+3.1);return;
    }
    // 从两边向城台中心逼近。最窄处仍留有近战、侧身避让和后廊救援空间。
    const elapsed=t-z.hitAt;
    z.fireEdge=Math.max(410,804-10.9*elapsed);
    if(t>=z.fireTick-1e-6){
      z.fireTick+=1;
      for(const p of g.party)if(p.alive&&Math.abs(p.x-a.x)>z.fireEdge){
        raidHit(g,b,p,g.heroic?.22:.17,'蚀城黑焰');
        if(g.state!=='play')return;
      }
    }
    if(z.broken.some(Boolean)){
      if(!z.chain)ntBreachChain(g,b,n,z.broken[0]?1:2);
      ntBreachBalance(g,b,n);if(g.state!=='play')return;
      // 手动放弃拉链、选择绕后廊接应时，过桥后自动切换到仍然存活的翼根。
      const side=z.chain.side,opposite=3-side,p=g.player;
      if(p.alive&&n.split[side].includes(p.id)&&(p.x-a.x)*(side===1?1:-1)>204){
        n.split[side]=n.split[side].filter(id=>id!==p.id);
        n.split[opposite].push(p.id);p.target=j.parts[opposite];
        if(z.chain.by===p.id&&!z.chain.latched)z.chain.by=0;
      }
    }else if(!z.closed&&elapsed>=17){
      z.closed=true;ntSay(g,'黑焰逼近 · 向内靠',j.until);
    }
    if(t>=j.relief){
      for(const side of [1,2])if(!z.broken[side-1])ntBreachRelief(g,n,side);
      j.relief=t+3.5;
    }
    if(t>=j.until-1e-6){
      // 过慢时保留已造成的伤害，并提高持续承伤。
      z.struggle=(z.struggle||0)+1;
      // 挣扎按次数加重，使用黑龙的百分比伤害入口。第一轮不再被机制倍率直接顶到伤害上限。
      for(const u of liveP(g))ntRend(g,b,u,Math.min(.90,.30+z.struggle*.10),'黑龙挣扎');
      j.until=t+9;
      if(!z.chain)ntSay(g,'黑龙挣扎 · 集火翼根',j.until);
      if(g.state!=='play')return;
    }
    if(t>=j.sweep-1e-6){
      j.sweep=t+(z.chain?4.2:5.4);j.round++;
      for(const side of [1,2]){
        if(z.broken[side-1])continue;
        const sign=side===1?-1:1;
        const who=n.split[side].map(id=>g.byId[id]).filter(u=>u?.alive&&(u.x-a.x)*sign>204);
        const p=(j.round%2===0?who.find(u=>isTank(g,u)):who.find(u=>u===g.player))||who.find(u=>roleOf(u)==='dps')||who[0];
        if(!p)continue;
        const x=a.x+sign*218,y=p.y,len=660;
        z.sweep.push({side:sign,x,y,len,t0:t,hit:t+1.85});
        addZone(g,{kind:'line',x,y,a:sign===1?0:PI,w:91,len,t:1.85+TICK-1e-6,dmg:b.pow*(z.chain?3750:3180),s:b.id,n:'裂空风刃',khWave:'wing'});
      }
    }
    return;
  }
  if(!z.fallAt){
    if(t<Math.max(...z.broken)+.6-1e-6)return;
    z.fallAt=t;n.title='坠城';
  }
  // 仅移动龙颚本身，按与坠落绘制相同的加速度连续推进，团队仍在原地板上走。
  const f=Math.min(1,(t-z.fallAt)/2.5);
  b.y=a.y-230+355*f*f;
  if(t<z.fallAt+2.5-1e-6)return;
  z.landAt=t;n.split=null;n.wing++;b.ntPose='down';
  z.nextPalm=t+4;z.side=-1;
  // 记下落地时左右顺序。两侧近战人数不等时仍能沿整段下颚排开，不用在狭窄的半边挤成一排。
  z.lineup=g.party.slice().sort((u,v)=>u.x-v.x).map(u=>u.id);
  n.grounded=t+5;n.aftershock=t+8;n.beat=t+11;n.bite=t+12;n.weak=t+7;
  ntResult(g,true,'黑龙坠城 · 龙颚暴露','wing');
  n.goal='黑龙坠地 · 抢攻龙颚';n.until=n.weak;
  ntBacklash(g,b,.035);
}
function ntBreachPalm(g,b,z){
  const t=g.t,a=b.arena,side=z.side;
  const s=z.palm={kind:'smash',side,x:a.x+134*side,y:a.y+252,r:130,t0:t,hit:t+1.85,end:t+2.8};
  z.side=-side;z.nextPalm=t+10;
  addZone(g,{kind:'circle',x:s.x,y:s.y,r:s.r,t:s.hit-t+TICK-1e-6,s:b.id,phys:1,
    n:'碎城重击',dmg:b.pow*1880,khWave:'wing'});
  ntSay(g,side<0?'左爪拍击 · 离开落点':'右爪拍击 · 离开落点',s.hit);
}
// 龙颚前站位受断崖限制。沿后廊横移躲开碎城重击和余震，避开龙身一侧的空地。
function ntBreachEvade(g,b,u,x,y){
  const hazards=g.zones.filter(v=>v.s===b.id&&v.team===0&&v.t>0);
  // 第一条裂隙炸开后仍需等第二条。两条共用一份安全位置，避免刚闪开便折返撞上第二条。
  const crack=g.night.drake?.fissure;
  if(crack?.until>g.t&&crack.safe[u.id])return crack.safe[u.id];
  const safe=(x,y)=>!hazards.some(v=>inZone(v,x,y,u.r+13));
  if(!hazards.length||safe(x,y))return [x,y];
  const a=b.arena;
  for(let i=1;i<=10;i++)for(const dir of [-1,1]){
    const dx=x+dir*i*36,dy=Math.max(y,a.y+225);
    if(safe(dx,dy)&&ntRoomHas(CROWN_BROKEN,dx,dy,u.r+6)){
      if(crack?.until>g.t)crack.safe[u.id]=[dx,dy];
      return [dx,dy];
    }
  }
  return [x,y];
}
function ntBreachDuty(g,b,n,u,crew){
  const z=n.breach,a=b.arena,side=z.teams[1].includes(u.id)?1:2,sign=side===1?-1:1;
  const melee=v=>!!CLS[v.cls]?.auto?.melee&&roleOf(v)!=='heal';
  const close=melee(u),row=(z.lineup||z.teams[side]).map(id=>g.byId[id]).filter(v=>v?.alive&&melee(v)===close);
  const i=Math.max(0,row.indexOf(u)),f=row.length>1?i/(row.length-1):.5;
  const wing=n.cast?.parts&&g.byId[n.cast.parts[side]];
  u.target=wing?.alive?wing.id:b.id;
  dutyHold(u);u.mx=u.my=0;
  const light=n.cast?.light;
  if(light?.by===u.id)return navTo(g,u,light.x,light.y,light.r*.4)?2:1;
  let x,y;
  if(z.landAt){
    const dx=2*f-1;
    x=dx*(close?80:176);
    y=close?219-21*dx*dx:316-40*dx*dx+34*(i%2);
    const [tx,ty]=ntBreachEvade(g,b,u,a.x+x,a.y+y);
    return navTo(g,u,tx,ty,6)?2:1;
  }
  const h=z.chain;
  if(h&&!h.missed&&!h.latched&&h.by===u.id&&!z.broken.every(Boolean)){
    if(crew)crew.ntTask=h;
    return navTo(g,u,h.x,h.y,11)?2:1;
  }
  if(z.broken[side-1]){
    x=close?255+68*f:268+93*f;
    y=close?215+46*f:278+54*f;
  }else{
    const limit=z.fireEdge?Math.max(355,z.fireEdge-44):677;
    x=close?Math.min(370+98*(f-.5),limit):292+Math.min(230,limit-292)*f;
    y=close?-18-24*(2*f-1)**2:105+52*(i%2);
    const s=z.sweep.find(s=>s.side===sign&&g.t<=s.hit);
    if(s&&Math.abs(s.y-a.y-y)<75){
      if(crew)crew.ntTask=s;
      y=s.y-a.y+(s.y<a.y||a.y+y>s.y?89:-89);
      if(close&&y>50){x=Math.min(limit,301);y=s.y-a.y-89}
    }
  }
  return navTo(g,u,a.x+sign*x,a.y+y,6)?2:1;
}
function ntSplit(g,b,n){
  // 先清掉手上还没落地的横扫，免得把人传送进去当场倒。
  for(let i=g.zones.length-1;i>=0;i--)if(g.zones[i].s===b.id)g.zones.splice(i,1);
  b.bc=null;b.swing=null;for(const ab of b.abil||[])ab.t=Math.max(ab.t,8);
  n.split={1:[],2:[]};
  const pools=[g.tanks,g.heals,g.party.filter(u=>!isTank(g,u)&&!g.heals.includes(u))];
  for(const pool of pools)for(const [i,u] of pool.entries()){
    const side=i%2?2:1;
    n.split[side].push(u.id);
    if(!u.alive)continue;
    ev(g,{k:'blink',u:u.id,ox:u.x,oy:u.y});u.dash=null;
    u.x=u.px=b.x+(side===1?-1:1)*(CLS[u.cls]?.auto?.melee?87:175);
    u.y=u.py=b.y+(i%3-1)*62;
  }
  ntMark(g,'scar',b,14,'',600);
}
function ntWingBegin(g,b,n){
  const j=ntJob(g,b,'wing',12);
  // 一侧全灭时从存活侧派替补，避免留下只能等待狂暴的断桥。
  for(const side of [1,2]){
    if(n.split[side].some(id=>g.byId[id]?.alive))continue;
    const other=3-side;
    const live=n.split[other].map(id=>g.byId[id]).filter(u=>u?.alive);
    if(live.length<2)continue;
    const u=live.find(p=>roleOf(p)==='dps')||live[0];
    n.split[other]=n.split[other].filter(id=>id!==u.id);
    n.split[side].push(u.id);u.x=u.px=b.x+(side===1?-105:105);u.dash=null;
    ntNote(g,true,u.name+'补位断桥');
  }
  j.parts={};j.sweep=g.t+2.8;
  for(const side of [1,2]){
    const sign=side===1?-1:1;
    const q=ntThronePart(g,b,'nt_wing_joint',{x:b.x+sign*164,y:b.y+sign*67},
      side===1?'左翼根':'右翼根',.008*Math.max(.58,1-(n.fractures||0)*.19));
    q.ntSide=side;j.parts[side]=q.id;
  }
  ntSay(g,'分队击破两侧翼根 · 躲风刃',j.until);
}
function ntWingTick(g,b,n,j){
  const a=g.byId[j.parts[1]],r=g.byId[j.parts[2]];
  if(!a?.alive&&!r?.alive){
    for(const id of Object.values(j.parts))ntDismiss(g,id);
    ntDrop(g);n.wing++;n.weak=g.t+10;n.next=g.t+15;
    n.split=null;b.ntPose='down';n.grounded=g.t+5;n.aftershock=g.t+8;n.title='坠地';
    n.marks=n.marks.filter(m=>m.kind!=='scar');
    ntResult(g,true,'双翼折断 · 黑龙坠地','wing');
    ntBacklash(g,b,.119);
    return;
  }
  if(g.t>=j.until-1e-6){
    const left=a?.alive;
    for(const id of Object.values(j.parts))ntDismiss(g,id);
    ntDrop(g);ntResult(g,false,'失去平衡 · 断桥坍塌','wing');
    ntHazard(g,b,left?{x:b.x-182,y:b.y-75}:{x:b.x+182,y:b.y+75},85,'断桥',10);
    n.fractures=(n.fractures||0)+1;n.next=g.t+4;ntPulse(g,b,.36,'断桥坍塌');
    return;
  }
  if(g.t>=j.sweep){
    j.sweep=g.t+4.4;
    for(const side of [1,2]){
      const who=n.split[side].map(id=>g.byId[id]).filter(u=>u?.alive);
      const p=who.find(u=>u===g.player)||who[0];if(!p)continue;
      const sign=side===1?-1:1;
      addZone(g,{kind:'line',x:b.x,y:p.y,a:sign===1?0:PI,w:76,len:540,t:1.65,dmg:b.pow*1640,s:b.id,n:'裂空风刃',khWave:'wing'});
    }
  }
  if(!a?.alive||!r?.alive)n.goal=(a?.alive?'左':'右')+'翼尚在 · 本侧打穿后转火黑龙';
}
// 龙心仍用最后一成血。英雄的强化只作用于龙心，避免把龙甲叠进限时阶段。
const NT_HEART_HP=1.20,NT_FURY_INTERVAL=.85;
// 队友带上天赋橙装后（2026-12-24）全队输出约多半成。输出带队靠强甲补回，坦克、治疗带队把英雄龙心再加厚一成。
const NT_HEART_MATE=1.10;
// 输出带队时，关键失误让胸甲变硬：错一次轻一些，错两次最重。个人追击不触发，坦克和治疗沿用原补偿。
function ntHardScale(g,n){return g.heroic&&n.hero==='dps'&&n.faults>0}
function ntDragonFury(g,b,n,dt){
  if(!g.heroic||n.stage<3||b.hp>b.hpMax*.30)return;
  if(!n.fury){
    n.fury=true;
    for(const k of ['beat','bite']){
      if(n[k]>g.t)n[k]=g.t+(n[k]-g.t)*NT_FURY_INTERVAL;
    }
    // 不占用接光指令和龙心倒计时。
    khCall(g,'open','黑龙狂暴 · 每六秒全团受伤');
  }
  // 加速龙颚横扫的冷却，不缩短已亮起的扇形预警，也不改共享技能模板。
  if(!b.bc&&!(b.stun>0))for(const ab of b.abil){
    if(ab.a.k==='cone'&&ab.t>0)ab.t-=dt*(1/NT_FURY_INTERVAL-1);
  }
}
function ntAdvance(g,b,n,to){
  ntDrop(g);n.stage=to;n.next=g.t+2.5;n.weak=0;
  n.marks.length=n.zones.length=0;
  if(to===2){
    if(g.crown)return ntBreachStart(g,b,n);
    b.ntPose='fly';n.title='折翼';ntSplit(g,b,n);
    ntNote(g,true,'桥断 · 两队各攻一翼');
  }else if(to===3){
    if(n.breach){
      n.breath=false;n.breach.rageAt=g.t;n.breach.bells=[null,null,null,null];
    }
    n.split=null;b.ntPose='rage';n.title='第十三响';
    n.final=g.t+45;n.count=0;n.lights=0;n.beat=g.t+5;
    ntNote(g,true,ntHardScale(g,n)?'失误强化胸甲 · 接光并集火':'四钟齐鸣 · 接光破胸甲');
  }else if(to===4){
    if(n.breach){n.breach.heartAt=g.t;n.final=g.t}
    b.ntPose='heart';n.title='龙心';n.sunHits=0;n.until=n.final+15;
    if(g.heroic)n.heartCracks=0;
    // 现在的黑龙按破甲次数算龙心易伤，没有「四钟全亮」那份加成，也不喊。
    n.perfect=g.heroic&&!n.drake&&n.count===4&&n.lights===4;
    n.goal=n.perfect?'四钟全亮 · 龙心易伤 +'+NT_PERFECT_BONUS+'%':'龙心暴露 · 全力爆发';
    n.beat=g.t+5*(n.fury?NT_FURY_INTERVAL:1);
    ntNote(g,true,n.goal);
  }
}
// 钟在断面的两翼与后廊，光圈在钟脚左右移动。补接时重返漏接的那座钟。
const CROWN_BELLS=[[-415,42],[-242,315],[415,42],[242,315]];
function ntBellTick(g,b,n,dt){
  const t=g.t,elapsed=t-(n.final-45);
  const rings=n.breach&&!g.heroic?[3,10,17,24,30]:[5,15,25,35,37];
  if(!n.cast && n.count<5 && n.lights<4 && elapsed>=rings[n.count]){
    n.count++;
    const j=ntJob(g,b,'bell',Math.min(5,n.final-t));
    const bot=n.count===1||n.count===3;
    let runner;
    if(n.breach){
      j.bell=n.count===5?n.breach.bells.indexOf(null):n.count-1;
      const sign=Math.sign(CROWN_BELLS[j.bell][0]);
      // 坡上的两束优先交给同侧队员，避免从对岸穿过城墙缺口。
      if(bot){
        const near=g.party.filter(v=>v.alive&&v!==g.player&&(v.x-b.x)*sign>=0);
        runner=near.find(v=>roleOf(v)==='dps'&&!CLS[v.cls]?.auto?.melee)||near.find(v=>roleOf(v)==='dps')||near[0];
      }
    }
    const u=runner||(bot?ntBuddy(g):null)||(g.player.alive?g.player:ntBuddy(g));
    if(!u)return;
    const side=u.x<b.x?-1:1;
    const bell=CROWN_BELLS[j.bell];
    const pos=bell?{x:b.arena.x+bell[0],y:b.arena.y+bell[1]}:{x:b.x+side*137,y:b.y+(n.count%3?1:-1)*105};
    j.baseX=pos.x;
    j.light=ntMark(g,'light',pos,g.heroic?47:53,'晨光',j.until-t,u);
    if(g.heroic)j.channel=n.count===5?.5:1;
    j.marks.push(j.light);j.line=ntLine(g,u,j.light);
    const order=g.heroic?'跟住晨光 · 蓄满再走':'拦截移动的晨光';
    ntSay(g,u===g.player?(n.count===5?'补接最后一束光':order):'队友接光 · 保持输出',j.until);
  }
  const j=n.cast;if(!j)return;
  const m=j.light;let u=m&&g.byId[m.by];
  if(m&&!u?.alive){
    u=ntBuddy(g,u)||(g.player.alive?g.player:null);
    if(u){m.by=u.id;m.hold=0;n.goal=u===g.player?'接替队友 · 截住晨光':'替补接光 · 保持输出'}
  }
  if(m&&u){
    m.x=j.baseX+50*dsin((t-j.t0)*1.4);j.line.x=u.x;j.line.y=u.y;j.line.ex=m.x;
    let caught=dist(u,m)<=m.r&&!u.dash;
    if(g.heroic){
      // 英雄需要跟住光柱。短暂离圈可追回进度，补光保留较短的引导。
      m.hold=clamp(m.hold+(caught?1:-1.5)*dt/j.channel,0,1);
      if(u===g.player)n.goal=(caught?'引光中':n.count===5?'补接晨光':'跟住晨光')+' · '+Math.floor(100*m.hold)+'%';
      caught=t<=j.until+1e-6&&m.hold>=1-1e-6;
    }
    if(caught){
      if(n.breach)n.breach.bells[j.bell]={t,x:m.x,y:m.y};
      n.lights++;ntDrop(g);
      ntResult(g,true,'接光破甲 · '+n.lights+'/4','bell');
      if(g.heroic&&u===g.player&&n.count<5){
        const delay=1.9;
        addZone(g,{kind:'circle',x:m.x,y:m.y,r:92,dmg:b.pow*1600,t:delay,s:b.id,n:'晨光余焰',ntShock:'fire',khWave:'bell'});
        n.goal='接光成功 · 立刻出红圈';n.until=t+delay;
      }
      // 坦克负责牵制龙颚，治疗负责抬血，接光时由另一名队员协击。
      ntBacklash(g,b,n.hero==='tank'?.029:n.hero==='heal'?.023:.020);
      return;
    }
  }
  if(t>=j.until-1e-6){
    ntDrop(g);ntResult(g,false,'漏接晨光 · 准备补位','bell');ntPulse(g,b,.19,'漏接晨光');
  }
}
function ntDragon(g,b,n,dt){
  const t=g.t;
  if(!n.cast&&b.hp<=ntFloor(n,b)){
    if(n.stage===1&&n.shards>=2)ntAdvance(g,b,n,2);
    else if(n.stage===2&&n.wing>=1)ntAdvance(g,b,n,3);
    else if(n.stage===3&&t>=n.final-10){
      for(const a of Object.values(g.khPathState?.active||{}))if(a.until>t)a.until+=dt;
    }
  }
  if(n.stage===4&&t>=n.final+15-1e-6)return ntWipe(g,'龙心未碎 · 剩余 '+Math.ceil(b.hp*1000/b.hpMax)+'%');
  // 最后十五秒也要横移。裂隙锁定预警时的位置，不追踪，不覆盖龙心倒计时。
  if(g.heroic&&n.stage===4&&n.heartCracks<2&&t>=n.final+2+6*NT_FURY_INTERVAL*n.heartCracks){
    n.heartCracks++;
    const u=g.player.alive?g.player:g.tank;
    if(u?.alive){
      const a=datan2(u.y-b.y,u.x-b.x);
      addZone(g,{kind:'line',x:b.x,y:b.y,a,len:675,w:90,t:2,dmg:b.pow*1540,s:b.id,n:'碎心裂隙',ntShock:'crack',khWave:'wing'});
      n.goal='碎心裂隙 · 横移再打';
      n.clearCrack=t+2;
    }
  }
  if(n.clearCrack&&t>=n.clearCrack){
    n.clearCrack=0;n.goal=n.perfect?'四钟全亮 · 龙心易伤 +'+NT_PERFECT_BONUS+'%':'龙心暴露 · 全力爆发';
  }
  // 四塔蓄积的晨光在第四阶段逐次照入龙心。第五束补接只负责解除胸甲。
  if(n.stage===4&&n.count===4&&n.lights===4&&n.sunHits<4&&t>=n.final+1+n.sunHits*3){
    n.sunHits++;n.sunAt=t;ntBacklash(g,b,n.perfect&&n.hero==='tank'?.0077:.0055);
    if(!b.alive||g.state!=='play')return;
  }
  if(n.stage===3){
    ntBellTick(g,b,n,dt);
    if(g.state!=='play')return;
    if(n.breach&&!g.heroic&&n.lights===4&&b.hp<=ntFloor(n,b)){ntAdvance(g,b,n,4);return}
    if(t>=n.final-1e-6){
      if(n.lights!==4)return ntWipe(g,'四塔缺光 · 只接住 '+n.lights+' 束');
      if(b.hp>ntFloor(n,b))return ntWipe(g,'胸甲未破 · 黑龙剩 '+Math.ceil(100*b.hp/b.hpMax)+'%');
      ntAdvance(g,b,n,4);return;
    }
  }
  if(n.stage===2&&n.split&&!n.breach){
    for(const side of [1,2])for(const id of n.split[side]){
      const p=g.byId[id],sign=side===1?-1:1;
      if(p?.alive&&(p.x-b.x)*sign<18){
        p.x=b.x+18*sign;
      }
    }
  }
  if(n.stage===2&&n.grounded&&t>=n.grounded){b.ntPose='ground';n.grounded=0}
  if(n.stage<3&&!n.cast&&t>=n.next&&!b.bc){
    if(n.stage===1&&n.shards<2)ntScaleBegin(g,b,n);
    if(n.stage===2&&!n.wing)ntWingBegin(g,b,n);
  }
  const j=n.cast;
  if(j?.kind==='scale')ntScaleTick(g,b,n,j);
  else if(j?.kind==='breath')ntBreathTick(g,b,n,j);
  else if(j?.kind==='wing')ntWingTick(g,b,n,j);
  // 断桥余震。避开连续两道错开的裂缝，落点取自上一轮鸣响时的位置。
  if(t>=n.aftershock&&n.stage<3&&!n.cast&&(n.stage===1?n.shards===2:n.wing)){
    const p=g.player.alive?g.player:g.tank,angle=datan2(p.y-b.y,p.x-b.x);
    n.aftershock=t+14;n.side=-(n.side||-1);
    for(const step of [0,1]){
      const a=angle+n.side*step*.62;
      addZone(g,{kind:'line',x:b.x,y:b.y,a,len:565,w:74,t:1.8+step*1.15,
        dmg:b.pow*1090,s:b.id,n:'断桥余震',khWave:'wing'});
    }
    ntSay(g,'两道裂缝 · 向空侧撤',t+2.95);
  }
  if(t>=n.bite&&n.stage<4&&!n.grounded){
    const ts=g.tanks.filter(u=>u.alive);
    const u=ts.find(a=>a.id!==n.lastBite)||ts[0];
    if(u)ntJawHit(g,b,n,u);
    n.bite=t+13*(n.fury?NT_FURY_INTERVAL:1);
  }
}
function ntThroneTarget(g,b,n,u){
  const captive=n.drake?.grip;
  if(captive?.part&&g.byId[captive.part]?.alive&&roleOf(u)==='dps')return g.byId[captive.part];
  const j=n.cast;
  if(!j)return null;
  if(j.kind==='king'){
    if(u!==g.player&&(j.sealed||u===g.tank||!g.heroic&&g.t<j.t0+4.6))return b;
    return g.byId[j.guard]?.alive?g.byId[j.guard]:b;
  }
  if(j.kind==='scale')return g.byId[j.scale]?.alive?g.byId[j.scale]:b;
  if(j.kind==='wing'&&n.split){
    const wing=g.byId[j.parts[n.split[1].includes(u.id)?1:2]];
    return wing?.alive?wing:b;
  }
  return null;
}
function ntThroneDuty(g,b,n,u,crew){
  if(g.heroic&&n.drake?.relay?.circle){const ret=ntFangAssist(g,b,n,u);if(ret)return ret}
  if(n.breach?.landAt&&n.drake)return ntDawnDuty(g,b,n,u,crew);
  if(n.breach)return ntBreachDuty(g,b,n,u,crew);
  if(n.drake?.bait?.by===u.id){u.target=b.id;return ntWalkTo(g,u,n.drake.bait,10)}
  if(n.pillars){
    const s=n.strike;
    // 沿下颚围成近战弧线。可走面只在南侧，原环形站位的北半圈都会被挡到同一点。
    // 转火时按颚鳞自己的距离判定，不能把已转火的近战拴在首领脚下。
    if(!n.cast&&(!s?.zone||s.resolved||s.kind==='sweep')&&CLS[u.cls]?.auto?.melee&&roleOf(u)!=='heal'){
      const row=g.party.filter(v=>v.alive&&CLS[v.cls]?.auto?.melee&&roleOf(v)!=='heal');
      const i=row.indexOf(u),f=row.length>1?i/(row.length-1):.5;
      let x=154*(f-.5),y=96-24*(x/77)**2;
      if(s?.kind==='sweep'&&!s.resolved){
        if(crew)crew.ntTask=s;
        x=-s.side*(43+39*(i%2)+14*Math.floor(i/2));
        y=69+44*Math.floor(i/2);
      }
      u.target=b.id;
      u.mx=u.my=0;
      return moveTo(u,b.x+x,b.y+y,6)?2:1;
    }
    if(s?.zone&&!s.resolved){
      if(crew)crew.ntTask=s;
      if(s.dodge?.[u.id]||inZone(s.zone,u.x,u.y,u.r+10)){
        if(!s.dodge)s.dodge={};
        const spot=s.dodge[u.id]??=ntSiegeEscape(b,s,u);
        u.target=b.id;
        return ntWalkTo(g,u,spot);
      }
    }
  }
  const j=n.cast;
  if(!j)return 0;
  let spot;
  if(j.kind==='king'&&j.sealed&&u===g.player&&(j.late||n.hero==='heal'))spot=j.seal;
  if(j.kind==='breath')spot=j.walls.reduce((best,v)=>dist(v,u)<dist(best,u)?v:best);
  if(j.kind==='breath'&&n.pillars){
    // 一座断柱能遮住全团。分两排站，防止所有人重叠在同一个坐标。
    spot=j.walls.find(w=>!w.damaged&&Math.sign(w.x-b.x)===(g.party.indexOf(u)%2?1:-1))||j.walls.find(w=>!w.damaged)||spot;
    const i=g.party.indexOf(u);
    u.target=b.id;
    return ntWalkTo(g,u,{x:spot.x+(i%5-2)*spot.r*.34,y:spot.y+(i<5?-.27:.27)*spot.r});
  }
  if(j.kind==='bell'&&j.light?.by===u.id)spot=j.light;
  if(j.kind==='wing'&&n.split){
    for(const z of g.zones){
      if(z.khWave!=='wing'||!inZone(z,u.x,u.y,10))continue;
      spot={x:u.x,y:z.y+(u.y<z.y?-80:80),r:24};break;
    }
  }
  if(!spot)return 0;
  dutyHold(u);
  const target=ntThroneTarget(g,b,n,u)||b;
  u.target=target.id;
  return moveTo(u,spot.x,spot.y,Math.max(6,spot.r*.48))?2:1;
}
function ntSiegeEscape(b,s,u){
  // 留出人物半径，转向横扫的背侧。站在扇沿的远程就近撤到扇外。
  const dx=u.x-b.x,dy=u.y-b.y,d=Math.max(1,dist(u,b));
  if(s.kind==='sweep'){
    if(d>315&&d>Math.abs(dx)*.5+300)
      return ntNear(b,b.x+dx*515/d,b.y+dy*515/d,u.r+10);
    return ntNear(b,b.x-s.side*(64+Math.max(0,dy)*.17),b.y+Math.max(100,dy),u.r+10);
  }
  const len=dist(s,u);
  if(len<1)return {x:s.x-s.side*175,y:s.y};
  return ntNear(b,s.x+(u.x-s.x)*178/len,s.y+(u.y-s.y)*178/len,u.r+10);
}
const NT_THRONE={
  start(g,b,n){
    const king=b.mob==='nt_king';
    Object.assign(n,{title:king?'窃星令':'破鳞',next:g.t+(king?11:5),bite:g.t+10,
      beat:g.t+12,shards:0,wing:0,lights:0,count:0,final:0,split:null});
    if(!king)b.ntPose='ground';
    if(!king&&g.crown){ntSiegeStart(g,b,n);return}
    ntSay(g,king?'王冠窃取强化 · 转火或控制影卫':'击破颚鳞 · 落鳞掩护全队',n.next);
  },
  tick(g,b,n,dt){
    const king=b.mob==='nt_king';
    if(n.drake){
      if(!g.heroic&&g.t-b.combatT>=270-1e-6)return ntWipe(g,'永夜降临 · 黑龙狂暴');
      ntPressure(g,b,n,dt);if(g.state!=='play')return;
      if(n.pillars)return ntSiegeTick(g,b,n);
      if(n.breach&&!n.breach.landAt)return ntBreachTick(g,b,n);
      return ntDawnTick(g,b,n,dt);
    }
    if(n.breach&&!n.breach.landAt){ntBreachTick(g,b,n);return}
    if(n.breach&&n.stage===2&&g.t>=n.breach.nextPalm)ntBreachPalm(g,b,n.breach);
    if(!king)ntDragonFury(g,b,n,dt);
    if(g.t>=n.beat){
      if(n.breach)n.breach.beatAt=g.t;
      if(king){
        // 半血以后斩星之外，逐步封锁远处的落脚点。
        const p=liveP(g).reduce((a,u)=>!a||dist(u,b)>dist(a,b)?u:a,null);
        if(p?.alive)addZone(g,{kind:'circle',x:p.x,y:p.y,r:b.hp*2<=b.hpMax?113:87,t:1.85,
          dmg:b.pow*1670,s:b.id,n:'坠星',khWave:'king'});
      }
      // 狂暴时强化原有全团脉冲，避免两个伤害时钟重叠。
      ntPulse(g,b,king?.25:n.fury?.24:n.stage>=3?.205:.15,'全团震荡');
      n.beat=g.t+(n.fury?7*NT_FURY_INTERVAL:n.stage>=3?7:12);
      if(g.state!=='play')return;
    }
    if(king)ntCrownTick(g,b,n);
    else ntDragon(g,b,n,dt);
  },
  rest(g,b,n,e){
    return !!e.ntPart||e===b&&(g.crown&&b.mob==='nt_dragon'||n.cast?.kind==='breath'||n.grounded>g.t);
  },
  target:ntThroneTarget,duty:ntThroneDuty,
  damage(g,b,n,src,tg,d,o){
    if(b.mob==='nt_king'){
      const j=n.cast;
      if(j?.sealed&&tg.id===j.guard&&src?.team===0){
        const mine=src===g.player||src.owner===g.player.id;
        if(mine&&(!j.late||dist(g.player,j.seal)<=j.seal.r))ntUnsealGuard(g,j);
        else return d*.2;
      }
      return d;
    }
    if(tg!==b){
      if(tg.ntSide&&n.split&&src?.team===0){
        const owner=g.byId[src.owner]||src;
        if((owner.x-b.x)*(tg.ntSide===1?-1:1)<0)return 0;
      }
      return d;
    }
    if(n.breach&&!n.breach.landAt)return 0;
    if(n.drake)return ntDawnDamage(g,b,n,d,o);
    if(!o.khEcho){
      if(n.weak>g.t)d*=1.38;
      // 只给前两阶段本体增加等效生命。机制反噬、按实伤结算的追击不再抵扣。
      if(n.stage<=2)d/=khDragonPhaseK(g.heroic);
      if(n.stage===3)d*=ntHardScale(g,n)?(n.faults>1?.46:.62):1.22;
      if(n.stage===4)d*=(NT_HEART[n.hero]||NT_HEART.dps)*(n.perfect?1+NT_PERFECT_BONUS/100:1)/(g.heroic?NT_HEART_HP*(n.hero==='dps'?1:NT_HEART_MATE):1);
    }
    return Math.max(0,Math.min(Math.round(d),b.hp-ntFloor(n,b)));
  },
  status(g,b,n){
    if(b.mob==='nt_king'){
      if(n.cast?.sealed)return '王印 · 可引斩或控制';
      if(n.cast)return n.cast.echo.name+' · '+(n.cast.echo.role==='tank'?'王盾':n.cast.echo.role==='heal'?'汲血':'重创');
      if(n.armor>0)return '击破王盾 · '+Math.ceil(n.armor);
      return n.memory?'王冠已记录 · '+n.memory.name:'影卫献星前可打断';
    }
    if(n.drake){
      const v=n.drake;
      if(v.relay?.circle)return v.relay.circle.title+' · 站稳0.6秒';
      if(v.relay&&v.relay.damage)return '补嘲 · 追咬 '+v.relay.damage+'/3';
      if(v.hint&&v.hintEnd>g.t)return v.hint;
      if(n.breach?.title&&!n.breach.landAt)return n.breach.title;
      if(n.stage===2&&n.breach?.landAt)return '断翼暴怒 · 压至35%';
      if(n.stage===3)return '晨光 '+n.lights+'/4 · 破甲 '+v.pierce+' 守护 '+v.ward;
      if(n.stage===4)return '龙心 '+Math.ceil(1000*b.hp/b.hpMax)+'% · 易伤 +'+(v.pierce*12)+'%';
    }
    if(n.stage===1)return n.shards>=2?'颚鳞已破 · 压到 70%':'颚鳞 '+n.shards+'/2 · 70% 升空';
    if(n.breach&&!n.breach.landAt){
      const z=n.breach,side=n.split[1].includes(g.player.id)?1:2,left=side===1;
      if(z.warned&&!z.breakAt)return '撤出断口 · 剩余 '+Math.ceil(Math.max(0,z.start+15-g.t))+' 秒';
      if(!z.hitAt)return left?'左队 · 向左撤离':'右队 · 向右撤离';
      if(!z.broken.every(Boolean)&&Math.abs(g.player.x-b.x)>204&&(g.player.x<b.x)!==left)
        return g.player.x<b.x?'左侧 · 支援左翼':'右侧 · 支援右翼';
      if(z.broken.every(Boolean))return '双翼已断 · 向后撤';
      if(z.broken[side-1])return left?'左翼已断 · 沿后廊支援右侧':'右翼已断 · 沿后廊支援左侧';
    }
    if(n.stage===2)return n.split?(n.split[1].includes(g.player.id)?'左队 · 击破左翼根':'右队 · 击破右翼根'):'黑龙已坠地 · 压到 35%';
    if(n.breach&&n.stage===3&&n.lights<4&&b.hp<=ntFloor(n,b))return '胸甲锁血 · 晨光 '+n.lights+'/4';
    if(n.stage===3)return (ntHardScale(g,n)?'强甲'+(n.faults>1?'两层':'一层')+' · ':'')+(n.fury?'狂暴 · ':'')+'晨光 '+n.lights+'/4 · '+Math.ceil(Math.max(0,n.final-g.t))+' 秒内压到 10%';
    return (n.fury?'狂暴 · ':'')+'龙心 · 剩余 '+Math.ceil(1000*b.hp/b.hpMax)+'%';
  },
  ground(c,g,n,b,t){ntThroneGround(c,g,n,b,t)},
  top(c,g,n,b,t){ntThroneTop(c,g,n,b,t)}
};

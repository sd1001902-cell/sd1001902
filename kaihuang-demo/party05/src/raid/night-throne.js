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
// 黑龙地面阶段。颚鳞是可切换的敌方目标。击破后落在同侧成为掩体。
function ntScaleBegin(g,b,n){
  const j=ntJob(g,b,'scale',9);
  j.side=n.shards%2===0?-1:1;
  const sign=j.side<0?'左':'右';
  const q=ntThronePart(g,b,'nt_jaw_scale',{x:b.x+j.side*131,y:b.y+76},sign+'颚鳞',.014);
  j.scale=q.id;j.line=ntLine(g,b,q,'#ffbd5a');
  ntSay(g,'转火'+sign+'颚鳞 · 借落鳞避息',j.until);
}
function ntScaleTick(g,b,n,j){
  const q=g.byId[j.scale],ok=!q.alive;
  if(!ok&&g.t<j.until-1e-6)return;
  const side=j.side;
  ntDismiss(g,q.id);ntDrop(g);
  if(ok){
    n.shards++;ntBacklash(g,b,.062);
  }
  ntResult(g,ok,ok?'颚鳞坠地 · 进掩体':'颚鳞未破 · 撤到残墙','scale');
  const breath=ntJob(g,b,'breath',4.6);
  breath.side=side;breath.walls=[];b.ntPose='breath';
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
  for(const u of liveP(g))if(!j.walls.some(m=>dist(u,m)<=m.r)){
    hit++;raidHit(g,b,u,.64,'龙息');if(g.state!=='play')return;
  }
  ntDrop(g);b.ntPose='ground';
  ntResult(g,!hit,hit?'龙息击中 '+hit+' 人':'全员避息 · 反攻','breath');
  if(!hit)n.weak=g.t+7;
  const side=j.side;
  ntHazard(g,b,{x:b.x+side*176,y:b.y+92},78,'熔鳞',8);
  n.next=g.t+7;n.aftershock=g.t+5;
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
    b.ntPose='fly';n.title='折翼';ntSplit(g,b,n);
    ntNote(g,true,'桥断 · 两队各攻一翼');
  }else if(to===3){
    n.split=null;b.ntPose='rage';n.title='第十三响';
    n.final=g.t+45;n.count=0;n.lights=0;n.beat=g.t+5;
    ntNote(g,true,ntHardScale(g,n)?'失误强化胸甲 · 接光并集火':'四钟齐鸣 · 接光破胸甲');
  }else if(to===4){
    b.ntPose='heart';n.title='龙心';n.sunHits=0;n.until=n.final+15;
    if(g.heroic)n.heartCracks=0;
    n.perfect=g.heroic&&n.count===4&&n.lights===4;
    n.goal=n.perfect?'四钟全亮 · 龙心易伤 +'+NT_PERFECT_BONUS+'%':'龙心暴露 · 全力爆发';
    n.beat=g.t+5*(n.fury?NT_FURY_INTERVAL:1);
    ntNote(g,true,n.goal);
  }
}
function ntBellTick(g,b,n,dt){
  const t=g.t,elapsed=t-(n.final-45);
  if(!n.cast && n.count<5 && n.lights<4 && elapsed>=[5,15,25,35,37][n.count]){
    n.count++;
    const j=ntJob(g,b,'bell',Math.min(5,n.final-t));
    const bot=n.count===1||n.count===3;
    const u=(bot?ntBuddy(g):null)||(g.player.alive?g.player:ntBuddy(g));
    if(!u)return;
    const side=u.x<b.x?-1:1;
    const pos={x:b.x+side*137,y:b.y+(n.count%3?1:-1)*105};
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
    if(t>=n.final-1e-6){
      if(n.lights!==4)return ntWipe(g,'四塔缺光 · 只接住 '+n.lights+' 束');
      if(b.hp>ntFloor(n,b))return ntWipe(g,'胸甲未破 · 黑龙剩 '+Math.ceil(100*b.hp/b.hpMax)+'%');
      ntAdvance(g,b,n,4);return;
    }
  }
  if(n.stage===2&&n.split){
    for(const side of [1,2])for(const id of n.split[side]){
      const p=g.byId[id],sign=side===1?-1:1;
      if(p?.alive&&(p.x-b.x)*sign<18)p.x=b.x+18*sign;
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
    if(u){
      raidHit(g,b,u,n.lastBite===u.id?.46:.22,'噬咬');
      if(u.alive){
        addBuff(b,'taunt',3,{by:u.id});b.target=u.id;
        // 只逼它转头三秒，时间一到又回去咬输出。接手的坦克同时拿到最高仇恨。
        const top=Math.max(0,...g.party.filter(p=>p!==u&&p.alive).map(p=>b.threat[p.id]||0));
        b.threat[u.id]=Math.max(b.threat[u.id]||0,top*1.2);
      }
      n.lastBite=u.id;
    }
    n.bite=t+13*(n.fury?NT_FURY_INTERVAL:1);
  }
}
function ntThroneTarget(g,b,n,u){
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
function ntThroneDuty(g,b,n,u){
  const j=n.cast;
  if(!j)return 0;
  let spot;
  if(j.kind==='king'&&j.sealed&&u===g.player&&(j.late||n.hero==='heal'))spot=j.seal;
  if(j.kind==='breath')spot=j.walls.reduce((best,v)=>dist(v,u)<dist(best,u)?v:best);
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
const NT_THRONE={
  start(g,b,n){
    const king=b.mob==='nt_king';
    Object.assign(n,{title:king?'窃星令':'破鳞',next:g.t+(king?11:5),bite:g.t+10,
      beat:g.t+12,shards:0,wing:0,lights:0,count:0,final:0,split:null});
    if(!king)b.ntPose='ground';
    ntSay(g,king?'王冠窃取强化 · 转火或控制影卫':'击破颚鳞 · 落鳞掩护全队',n.next);
  },
  tick(g,b,n,dt){
    const king=b.mob==='nt_king';
    if(!king)ntDragonFury(g,b,n,dt);
    if(g.t>=n.beat){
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
    return !!e.ntPart||e===b&&(n.cast?.kind==='breath'||n.grounded>g.t);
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
    if(n.stage===1)return n.shards>=2?'颚鳞已破 · 压到 70%':'颚鳞 '+n.shards+'/2 · 70% 升空';
    if(n.stage===2)return n.split?(n.split[1].includes(g.player.id)?'左队 · 击破左翼根':'右队 · 击破右翼根'):'黑龙已坠地 · 压到 35%';
    if(n.stage===3)return (ntHardScale(g,n)?'强甲'+(n.faults>1?'两层':'一层')+' · ':'')+(n.fury?'狂暴 · ':'')+'晨光 '+n.lights+'/4 · '+Math.ceil(Math.max(0,n.final-g.t))+' 秒内压到 10%';
    return (n.fury?'狂暴 · ':'')+'龙心 · 剩余 '+Math.ceil(1000*b.hp/b.hpMax)+'%';
  },
  ground(c,g,n,b,t){ntThroneGround(c,g,n,b,t)},
  top(c,g,n,b,t){ntThroneTop(c,g,n,b,t)}
};

// 饕餮 · 入腹。腹内有独立小战场，保留角色、手动操作和技能状态。
MOB.t_taotie.abil=MOB.t_taotie.abil.filter(a=>a.k==='hunger'||a.k==='cone');
MOB.yd_stomach={n:'胃结',art:['shard',.15],hp:1,dmg:0,iv:999,spd:0,r:25,aggro:0,noauto:1,abil:[]};
const ydTaoHeads=[['t_fei','蜚'],['t_tuo','鼍'],['t_lei','鸓'],['t_yong','颙']];
function ydTaoPots(g,dt){
  if(g.seal||g.bp||!g.gates[3])return;
  const b=g.bossU.find(e=>e.mob==='t_taotie'&&e.alive);
  if(!b)return;
  const v=g.ydPots??=ydTaoHeads.map(([id,n],i)=>({id,n,x:b.arena.x-719,y:b.arena.y+(i-1.5)*148,hold:0}));
  const p=g.player;
  if(!p.alive||v.filter(h=>h.burn).length>=2)return;
  for(const h of v){
    if(h.burn)continue;
    h.hold=dist(p,h)<46?h.hold+dt:0;
    if(h.hold>=.5){
      h.burn=true;ydNote(g,'已焚'+h.n+'首 · '+v.filter(z=>z.burn).length+'/2');
      break
    }
  }
}
function ydTaoDrawPots(c,g,t){
  if(g.seal||g.bp||!g.ydPots||!g.gates[3]||!g.bossU.some(b=>b.mob==='t_taotie'&&b.alive))return;
  const full=g.ydPots.filter(h=>h.burn).length>=2;
  for(const h of g.ydPots){
    if(!ydNear(h))continue;
    const [x,y]=W2S(h.x,h.y),z=VIEW.z;
    ydDisc(c,h,46,h.burn?'#ff8a48':'#eca958','#e2a53827');
    c.save();c.translate(x,y);c.scale(z,z);
    if(!h.burn){
      const id=MOB[h.id].art[1],bb=dyBossBox(id);
      c.save();c.beginPath();c.arc(0,-48,25,0,TAU);c.clip();
      drawDyBoss(c,-12,-21,id,{s:63/(DY_K*bb[2]),t,dir:1,mv:0,royal:true});c.restore()
    }else for(let i=0;i<7;i++){
      const px=dsin(i*3.67)*18,py=-48-17*dsin(i+5*t);
      c.beginPath();c.moveTo(px-10,-25);c.quadraticCurveTo(px-11,-47,px+8,py-17);
      c.quadraticCurveTo(px+4,-45,px+9,-25);c.fillStyle=i%2?'#ffaf45':'#ee511b';c.fill()
    }
    c.strokeStyle='#d6a866';c.fillStyle='#3b4140';c.lineWidth=3;
    c.beginPath();c.moveTo(-25,-32);c.lineTo(25,-32);c.lineTo(17,-10);c.lineTo(-17,-10);c.closePath();c.fill();c.stroke();
    for(const side of [-1,1]){
      c.strokeRect(side*27-5,-35,10,14);
      c.beginPath();c.moveTo(side*12,-10);c.lineTo(side*16,0);c.stroke()
    }
    c.restore();ydSign(c,h,h.burn?'焚尽':full?h.n:'踩鼎焚'+h.n,h.burn?'#ff9955':'#ffe0a5',13,12)
  }
}
function ydTaoBound(u){
  const c=u.belly,d=dist(c,u),r=c.r-(u.r||12);
  if(d>r){u.x=c.x+(u.x-c.x)*r/d;u.y=c.y+(u.y-c.y)*r/d}
}
function ydTaoSide(g,inner,units,fn){
  const party=g.party,all=g.units;
  try{
    g.party=party.filter(u=>!!u.belly===inner);
    if(units)g.units=all.filter(u=>!!u.belly===inner);
    return fn()
  }finally{g.party=party;g.units=all}
}
// 仅在饕餮战中启用两套寻敌名单。所有调用返回后恢复全团，用真实全团判断胜负。
{
  const map=clampMap,bound=clampB,clip=ydClamp,ai=mobAI,crew=botAI,pick=pickTarget,reset=mobReset,
    raid=ydRaidTick,draw=drawYd,ground=drawBigGround,hold=ydMeleeHold;
  ydMeleeHold=function(g,u,id){
    const r=g.r3;
    if(!r||g.bp?.id!=='t_taotie'||!g.bp.go)return hold(g,u,id);
    const old=r.inhale;
    try{r.inhale=g.bp.go;return hold(g,u,id)}finally{r.inhale=old}
  };
  clampMap=function(g,u){return u.belly?ydTaoBound(u):map(g,u)};
  clampB=function(g,u){return u.belly?ydTaoBound(u):bound(g,u)};
  ydClamp=function(g,u,m){return u.belly?ydTaoBound(u):clip(g,u,m)};
  // 只在首领选仇恨时隐藏腹内成员。普攻、饥饿结算死亡时必须看到全团。
  let outerBoss=null;
  mobAI=function(g,u,dt){
    if(u.mob==='yd_stomach'){u.mx=u.my=0;return}
    if(!g.bp?.belly||u!==g.bp.boss)return ai(g,u,dt);
    outerBoss=u;
    try{return ai(g,u,dt)}finally{outerBoss=null}
  };
  pickTarget=function(g,u){
    if(u!==outerBoss)return pick(g,u);
    if(g.byId[u.target]?.belly)u.target=0;
    if(g.byId[hasBuff(u,'taunt')?.by]?.belly)rmBuff(u,'taunt');
    if(g.byId[u.khPull]?.belly)u.khPull=0;
    return ydTaoSide(g,false,false,()=>pick(g,u))
  };
  mobReset=function(g,u){
    // 最后一名外场成员也可能在本拍选目标前被普攻击倒。只拦截此次无目标脱战。
    if(u===outerBoss&&g.bp?.belly&&g.party.some(p=>p.alive&&p.belly===g.bp.belly)){
      u.target=u.mx=u.my=u.wind=0;u.swing=u.bc=null;return
    }
    return reset(g,u)
  };
  botAI=function(g,u,dt){
    if(!g.bp?.belly)return crew(g,u,dt);
    return ydTaoSide(g,!!u.belly,true,()=>crew(g,u,dt))
  };
  ydRaidTick=function(g,dt){raid(g,dt);ydTaoPots(g,dt)};
  drawYd=function(c,g,t){draw(c,g,t);ydTaoDrawPots(c,g,t)};
  drawBigGround=function(c,hw,hh){
    if(G.player?.belly)return ydTaoGround(c,G.player.belly,NOW);
    return ground(c,hw,hh)
  }
}
function ydTaoWarp(g,u,c,p,tg){
  u.belly=c;u.x=p.x;u.y=p.y;u.sealIn=1;u.dash=u.chase=u.queue=null;
  if(u.ai){u.ai.goal=null;u.ai.dz=0}
  u.mx=u.my=0;cancelCast(g,u);clampB(g,u);u.px=u.x;u.py=u.y;
  if(u.pet)Object.assign(u.pet,{x:u.x,y:u.y,px:u.x,py:u.y,belly:c,target:tg.id});
  u.target=tg.id;
  if(u===g.player){
    g.input.target=0;
    if(g.bp)g.bp.choice=g.bp.focus=0;
    if(typeof CAM!=='undefined'&&typeof G!=='undefined'&&G===g){CAM.x=u.x;CAM.y=u.y-42}
  }
}
function ydTaoEnter(g,b,s){
  const go=s.go;s.go=null;
  const list=liveP(g).filter(p=>dist(p,go)<=80).sort((p,q)=>dist(p,go)-dist(q,go)).slice(0,4);
  // 末段锁定的坦克必被带入，给腹内三名主动进嘴的队员留位置。另一坦必须留外场。
  if(go.drag?.alive){
    const spare=g.tanks.find(u=>u.alive&&u!==go.drag);
    if(spare&&list.includes(spare))list.splice(list.indexOf(spare),1);
    if(!list.includes(go.drag)){if(list.length>=4)list.pop();list.push(go.drag)}
  }
  if(!list.length&&g.tank?.alive)list.push(g.tank);
  if(!list.length)return;
  // 肚子放在地图正下方，往上放会跨进无面廊的分区，走动时误报地名。
  const c=s.belly={x:b.arena.x-1600,y:b.arena.y+4000,r:150,at:g.t,end:g.t+16,pulse:g.t+1,people:list};
  if(g.heroic){
    s.depthStats.enters++;c.acidAt=g.t+.25;
    if(b.bc?.id==='suck'){b.bc=null;b.wind=0}
  }
  const m=c.mob=mkMob(g,'yd_stomach',b.lv,c.x,c.y,{sumBy:b.id,face:0});
  // 英雄的胃结要三个人以上一起打，进去两个打不破。
  m.hp=m.hpMax=Math.round(b.hpMax*(g.heroic?.0065:.005));m.belly=c;m.combat=true;m.combatT=g.t;m.px=m.x=c.x;m.py=m.y=c.y;
  for(const [i,u] of list.entries())ydTaoWarp(g,u,c,ydPolar(c,.5+i*1.2,82),m);
  if(list.includes(g.tank)){
    const next=g.tanks.find(u=>u.alive&&!u.belly);
    if(next){
      c.tank=g.tank;g.tank=next;b.target=next.id;
      if(g.heroic){
        s.depthStats.swallowed++;
        const q=ydPolar(b,b.face+PI*.5,b.r+45);q.r=24;clampB(g,q);
        c.hold={...q,u:next,at:g.t+4.2};
        khCall(g,'holdJaw','吞坦 · 接手者踩金印撑住巨颚')
      }
      b.threat[next.id]=Math.max(0,...Object.values(b.threat))+5000;
      addBuff(b,'taunt',5,{by:next.id})
    }
  }
  khCall(g,'inside',g.player.belly?'入腹 · 十六秒打破胃结':'入腹 '+list.length+' 人，外侧顶住')
}
function ydTaoLeave(g,b,s,reset=false){
  const c=s.belly;if(!c)return;
  const ok=!c.mob.alive;
  if(c.acid){
    if(b.bc===c.acid){b.bc=null;b.wind=0}
    if(g.intr===c.job)g.intr=null
  }
  if(!reset&&(!ok||!c.people.includes(g.player)))s.hard=false;c.mob.hp=0;c.mob.alive=c.mob.combat=false;c.mob.belly=null;
  for(const u of c.people)if(u.belly)ydTaoWarp(g,u,null,ydPolar(b,b.face+PI+((u.id%4)-1.5)*.52,133),b);
  if(c.tank?.alive&&reset)g.tank=c.tank;
  s.belly=null;
  if(reset)return;
  // 进肚要少打它十来秒，出来补一段增伤，进去才不亏。
  for(const u of c.people)if(u.alive)s.full[u.id]=g.t+8;
  if(ok){
    if(g.heroic){
      s.depthStats.broken++;
      // 末段破结才给活着出腹的人留三秒接治疗。仅缓解饥饿，不削弱撕裂和余波。
      if(s.phase===3){
        s.rescued={};
        for(const u of c.people)if(u.alive)s.rescued[u.id]=g.t+3
      }
    }
    ydVulnerable(b,1.4,8,5);
    if(g.r3.hunger)g.r3.hunger.n=0;
    khCall(g,'digested','胃结已破 · 饕餮倒地')
  }else{
    if(g.heroic)s.depthStats.failure++;
    for(const p of c.people)if(p.alive)raidHit(g,b,p,.5,'消化');
    b.hp=Math.min(b.hpMax,b.hp+.03*b.hpMax);
    if(!bpStrike(g,'胃结未破'))khCall(g,'digested','消化失败 · 饕餮回血')
  }
}
// 外场打断、内场破结各救对方一次。用正常读条与职业打断，不能派给已经入腹的玩家。
function ydTaoAcid(g,b,s,c){
  if(g.t>=c.acidAt&&!b.bc&&b.stun<=0&&liveP(g).some(p=>!p.belly)){
    c.acidAt=Infinity;
    c.acid=b.bc={id:'cast',n:'蚀骨涌酸',intr:1,t:0,dur:2.9,ab:{eff:'acid'}};
    b.wind=2.9;b.swing=null;b.act='cast';b.actT=0;
    setIntrDuty(g,b);c.job=g.intr;
    ev(g,{k:'mcast',id:'cast',u:b.id,n:b.bc.n,eff:'acid',intr:1});
    if(g.player.belly)khCall(g,'acid','外场打断涌酸，腹内尽快破结')
  }
  if(c.acid&&b.bc!==c.acid){
    if(c.job?.done){
      c.softened=true;s.depthStats.interrupts++;
      khCall(g,'neutral','涌酸已断，胃酸伤害减半',1)
    }else{
      s.depthStats.acid++;
      for(const u of c.people)if(u.alive&&u.belly)raidHit(g,b,u,.32/(b.khRaidTune?.[2]||1),'蚀骨涌酸');
      khCall(g,'acidHit','漏断涌酸，腹内受创',-1)
    }
    if(g.intr===c.job)g.intr=null;
    c.acid=null
  }
  if(c.hold&&g.t>=c.hold.at){
    const h=c.hold;
    c.hold=null;
    if(h.u.alive&&!h.u.belly&&dist(h.u,h)<=48){
      c.braced=true;c.braceUntil=g.t+6;s.jawWard=g.t+9;s.depthStats.relief++;
      khCall(g,'jawOpen','巨颚已撑住 · 外场减疗解除',1)
    }else{
      if(h.u===g.player)bpFail(g,h.u);
      for(const v of liveP(g))if(!v.belly)raidHit(g,b,v,.28/(b.khRaidTune?.[2]||1),'咬合');
      khCall(g,'jawShut','巨颚咬合 · 外场尽快抬血',-1)
    }
  }
}
function ydTaoInside(g,b,s){
  const c=s.belly;
  for(const u of c.people)if(!u.alive&&u.belly)ydTaoWarp(g,u,null,ydPolar(b,PI,144),b);
  if(!c.mob.alive||g.t>=c.end||!c.people.some(u=>u.alive&&u.belly)){ydTaoLeave(g,b,s);return}
  if(g.heroic)ydTaoAcid(g,b,s,c);
  if(g.t>=c.pulse){
    c.pulse++;
    // 接手坦克成功撑颚后，腹内六秒少受四分之一持续胃酸。漏断涌酸仍按原值结算。
    const acid=g.heroic?(c.softened?.010:.020)*(c.braceUntil>g.t?.75:1):.012;
    for(const u of c.people)if(u.alive&&u.belly)raidHit(g,b,u,acid,'胃酸')
  }
}
function ydTaoInhale(g,b,s){
  bpRound(g);
  const list=liveP(g).filter(p=>p!==g.player&&roleOf(p)==='dps').sort((p,q)=>q.hp/q.hpMax-p.hp/p.hpMax);
  // 嘴在首领朝向一侧。锁定张嘴的位置，留出绕到背面躲吸的路线。
  s.go={...ydPolar(b,b.face,b.r+12),at:g.t,until:g.t+6,crew:list.slice(0,2),extra:list[2]};
  if(g.heroic&&b.hp<=b.hpMax*.35&&g.tank?.alive&&g.tanks.some(p=>p!==g.tank&&p.alive))s.go.drag=g.tank;
  b.wind=6;b.swing=null;b.bc={id:'suck',n:'入腹',t:0,dur:6,intr:0,hard:1,ab:{}};
  s.next=g.t+(s.phase===3?30:38);
  khCall(g,'inhale',s.go.drag?'将吞主坦 · 副坦准备撑颚':'靠近嘴进腹，坦克绕到背后')
}
function ydTaoEcho(g,b,s){
  const id=s.echo[s.idx++%s.echo.length];
  if(id==='t_fei')mech3Abil(g,b,{a:MOB.t_fei.abil.find(a=>a.k==='plague')},g.tank);
  else if(id==='t_tuo'&&typeof ydDrumBegin==='function')ydDrumBegin(g,b,s,true);
  else if(id==='t_lei'&&typeof ydWindBegin==='function')ydWindBegin(g,b,s,1,3.4,true);
  else ydAbil(g,b,{a:MOB.t_yong.abil.find(a=>a.k==='scream')},g.tank,false);
  bpRound(g);s.echoAt=g.t+16;
  khCall(g,'echo','反刍 · '+MOB[id].n)
}
function ydTaoGround(c,v,t){
  const [x,y]=W2S(v.x,v.y),z=VIEW.z,pulse=dsin(t*5);
  c.save();c.fillStyle='#1a0a18';c.fillRect(0,0,LW,LH);c.translate(x,y);c.scale(z,z*KY);
  const grad=c.createRadialGradient(0,0,20,0,0,537);
  grad.addColorStop(0,'#ae5d45');grad.addColorStop(.27,'#7b3841');grad.addColorStop(.36,'#3b1228');grad.addColorStop(1,'#130a14');
  c.fillStyle=grad;c.fillRect(-LW/z,-LH/(z*KY),2*LW/z,2*LH/(z*KY));
  for(let i=0;i<26;i++){
    const a=i*TAU/26,d=190+dsin(t*2+i)*12;
    c.save();c.rotate(a);
    c.beginPath();c.ellipse(d+120,0,165+dsin(i*7)*7,34,0,0,TAU);
    c.fillStyle=i%2?'#742e3b':'#5c253d';c.fill();c.strokeStyle='#2e1222';c.lineWidth=5;c.stroke();
    c.beginPath();c.moveTo(d-22,0);c.quadraticCurveTo(d+32,-35,d+162,0);
    c.strokeStyle='#bd576557';c.lineWidth=8;c.stroke();c.restore()
  }
  c.beginPath();c.arc(0,0,150,0,TAU);c.strokeStyle='#e0816e';c.lineWidth=4;c.stroke();
  for(let i=0;i<15;i++){
    const a=i*2.4,d=31+(i*31)%115;
    c.beginPath();c.arc(dcos(a)*d,dsin(a)*d,3+dsin(t*3+i),0,TAU);c.fillStyle='#f8ad607c';c.fill()
  }
  c.scale(1,1/KY);c.translate(0,-19);c.scale(1+.07*pulse,1+.09*pulse);
  const k=c.createRadialGradient(-7,-12,2,0,0,39);
  k.addColorStop(0,'#ffdc8a');k.addColorStop(.48,'#fe6441');k.addColorStop(1,'#841b3d');
  c.fillStyle=k;c.strokeStyle='#451229';c.lineWidth=3;
  c.beginPath();c.moveTo(0,-22);c.bezierCurveTo(34,-51,46,1,0,24);c.bezierCurveTo(-51,-8,-28,-51,0,-22);c.fill();c.stroke();
  c.restore()
}
khPlan('t_taotie',{
  name:'入腹',deadly:1,title:'一具不烧',hardTip:'不踩鼎，每次都亲自进肚打破胃结',notes:['避开吸入，英雄末段吞坦后副坦踩金印','内外隔绝，外场破结前减疗','进嘴破结，外场打断涌酸，出腹爆发'],
  fault:['胃结未破','靠嘴八十内入腹，十六秒内集火胃结'],
  init(g,b,s){
    s.echo=ydTaoHeads.map(a=>a[0]).filter(id=>!g.ydPots?.some(p=>p.id===id&&p.burn));
    Object.assign(s,{depthStats:{enters:0,swallowed:0,interrupts:0,acid:0,broken:0,failure:0,relief:0},hard:s.echo.length===4,idx:0,phase:1,next:g.t+14,feather:{},full:{},fields:[],green:[]})
  },
  tick(g,b,s,dt){
    if(s.belly)ydTaoInside(g,b,s);
    if(s.go){
      if(g.t-s.go.at>=3&&!s.go.checked){
        s.go.checked=true;
        // 英雄里玩家是输出就得自己进，没人替。坦克、治疗和倒地时仍由第三名队友补上。
        const own=g.heroic&&g.player.alive&&roleOf(g.player)==='dps';
        if(s.go.extra&&!own&&(!g.player.alive||dist(g.player,s.go)>80))s.go.crew.push(s.go.extra)
      }
      if(g.t>=s.go.until)ydTaoEnter(g,b,s)
    }
    if(s.drum)ydDrumTick(g,b,s);
    if(s.wind)ydWindTick(g,b,s);
    if(typeof ydFeiJobs==='function'){
      ydFeiJobs(g,b,s);
      for(const z of g.zones)if(z.s===b.id&&z.n==='疫云'&&!z.regrown&&z.t<=TICK*1.05){z.regrown=true;ydFeiCloud(g,b,s,z)}
    }
    if(s.phase===1&&b.hp<=b.hpMax*.70){s.phase=2;s.echoAt=g.t+1}
    if(s.phase===2&&b.hp<=b.hpMax*.35){s.phase=3;s.next=g.t+1}
    if(s.go||s.belly||s.drum||s.wind||b.stun>0||b.bc)return;
    if(s.phase===2){if(g.t>=s.echoAt)ydTaoEcho(g,b,s)}
    else if(g.t>=s.next)ydTaoInhale(g,b,s)
  },
  task(g,b,s,u){return s.go||s.belly?.hold||s.drum?.task||s.wind||hasBuff(u,'dot')?.ydJob||g.yd.scream},
  duty(g,b,s,u){
    if(u.belly)return 0;
    const h=s.belly?.hold;
    if(h&&h.u===u)return ydAim(g,u,h,22,b);
    if(s.go){
      if(s.go.crew.includes(u)||u===g.player&&roleOf(u)==='dps')return ydAim(g,u,s.go,30);
      if(dist(u,s.go)<107)return ydAim(g,u,ydPolar(b,b.face+PI,84),14,b);
      return dutyStand(g,u)
    }
    if(s.drum)return ydDrumDuty(g,b,s,u);
    if(s.wind)return ydWindDuty(g,b,s,u);
    if(hasBuff(u,'dot')?.ydJob)return ydFeiDuty(g,b,s,u);
    return 0
  },
  target(g,b,s,u){return u.belly?.mob||b},
  heal(g,b,s,u,v,amt){
    if(u&&!!u.belly!==!!v.belly)return 0;
    const c=s.belly;
    if(g.heroic&&c?.mob?.alive&&!v.belly&&!c.braced)return amt*(s.phase===3?.67:.78);
    // 必须有治疗实际落地。打断与撑颚都成功才提高外场对残血队员的治疗效率。
    if(g.heroic&&v.team===0&&!v.belly&&v.hp<v.hpMax*.75){
      if(s.rescued?.[v.id]>g.t)return amt*1.4;
      if(c?.softened&&c.braceUntil>g.t)return amt*1.25
    }
    return amt
  },
  damage(g,b,s,u,v,amt,o){
    if(u&&!!u.belly!==!!v.belly&&o?.khN!=='胃酸'&&o?.khN!=='蚀骨涌酸')return 0;
    if(g.heroic&&u===b&&o?.khN==='饥饿'&&s.rescued?.[v.id]>g.t)return amt*.35;
    return u?.team===0&&s.full[u.id]>g.t?amt*1.15:amt
  },
  ground(c,g,b,s,t){
    if(g.player.belly)return;
    if(s.go){
      const w=s.go;
      ydDisc(c,w,80,'#ffb76a','#ef81343d',3);
      for(let i=0;i<16;i++){
        const a=TAU*i/16,d=88+((i*.27-t*.8)%1+1)%1*181;
        ydPathInk(c,[ydPolar(w,a,d),ydPolar(w,a+.05,d+30),ydPolar(w,a+.14,d+57)],'#ffe3bd86',2)
      }
    }
    const h=s.belly?.hold;
    if(h){
      ydDisc(c,h,48,'#ffd676','#f7bf444c',2.4);
      ydDisc(c,h,48*clamp((h.at-g.t)/4.2,0,1),'#fff5b6',null,2);
      ydPathInk(c,[h.u,h],'#f4dc74',1.8)
    }
    // 反刍出来的鼓、风和枯地，两层都用原首领的画法。
    if(s.drum)ydDrumGround(c,g,b,s);
    if(s.wind)ydWindGround(c,g,b,s);
    ydFeiGround(c,g,b,s)
  },
  draw(c,g,b,s,t){
    if(g.player.belly){
      const v=s.belly;ydSign(c,v,'胃结 · '+Math.ceil(v.end-g.t)+'秒','#ffdfab',-82,15);return
    }
    if(s.belly?.hold){
      const h=s.belly.hold;
      ydSign(c,h,'撑颚 '+Math.max(0,h.at-g.t).toFixed(1),'#ffeda0',-30,12);
      if(h.u===g.player)ydGuideMarks(c,[h],'颚','#ffeda0')
    }
    if(s.go)ydSign(c,s.go,(s.go.drag?'吞主坦 · ':'进嘴 · ')+Math.ceil(s.go.until-g.t),'#fed58c',-68);
    if(s.belly)ydSign(c,b,(g.heroic&&!s.belly.braced?'减疗 · ':'')+'腹内 '+s.belly.people.length+' · '+Math.ceil(s.belly.end-g.t)+'秒','#ffd3ad',-103);
    if(s.drum)ydDrumDraw(c,g,b,s);
    if(s.wind)ydWindDraw(c,g,b,s);
    if(typeof ydFeiDraw==='function')ydFeiDraw(c,g,b,s,t)
  },
  reset(g,b,s){if(s.belly)ydTaoLeave(g,b,s,true);g.ydPots=null}
});

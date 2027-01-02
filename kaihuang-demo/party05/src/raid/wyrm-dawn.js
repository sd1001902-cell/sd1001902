// 王庭穹顶专用。阶段通过生命与实战事件推进，绝不根据录像时长变更伤害。
// 四个阶段里龙鳞、翅膀、胸甲、龙心各吃几成伤害，胸甲和龙心各有几秒，咆哮打几成。英雄这一行不许动。
const KH_DRAKE_LIMIT={normal:{cut:[.65,.555,.50,.42],armor:51,heart:23,roar:.87},heroic:{cut:[1.29,1.13,.54,.465],armor:51,heart:23,roar:1}};
const khDrakeLimit=g=>KH_DRAKE_LIMIT[g.heroic?'heroic':'normal'];
function ntDawnDamage(g,b,n,d,o){
  const v=n.drake;
  if(!o.khEcho){
    if(n.weak>g.t)d*=1.38;
    const k=khDrakeLimit(g).cut[Math.min(4,n.stage)-1];
    if(n.stage<=2)d*=k/khDragonPhaseK(g.heroic);
    else d*=k*(1+v.pierce*(n.stage===3?.05:.12));

  }
  return Math.max(0,Math.min(Math.round(d),b.hp-ntFloor(n,b)));
}
function ntDawnCall(g,n,text,end){
  n.goal=text;n.until=end;
  khCall(g,'night'+n.b,text);
}
function ntDawnCrack(g,b,n){
  const t=g.t,z=n.breach,who=g.player.alive?g.player:g.tank;
  n.drake.fissure={until:g.t+3.12,safe:{}};
  const a=clamp(datan2(who.y-b.y,who.x-b.x),.54,PI-.54);
  for(const k of [-1,1]){
    const ang=a+k*.26;
    addZone(g,{kind:'line',x:b.x,y:b.y,a:ang,len:635,w:85,t:2.3+(k+1)*.35,
      dmg:b.pow*1940,s:b.id,n:'熔岩裂隙',khWave:'wing',ntShock:'crack'});
  }
  ntDawnCall(g,n,'熔岩裂隙 · 穿过间隙',t+3);
}
function ntDawnBrand(g,b,n){
  const v=n.drake,t=g.t;
  // 优先点输出。减员后缺人时让非当前坦补位，避免仅坦奶存活便跳过整轮黑焰与龙爪。
  const live=liveP(g),who=live.filter(u=>roleOf(u)==='dps');
  if(who.length<2)who.push(...live.filter(u=>u.id!==b.target&&!who.includes(u)).slice(0,2-who.length));
  who.sort((u,w)=>u.x-w.x);
  if(who.length<2)return;
  const one=who.includes(g.player)?g.player:who[0],two=one.x<b.x?who.at(-1):who[0];
  const pair=[one,two===one?who.find(q=>q!==one):two].sort((a,b)=>a.x-b.x);
  v.fires=pair.map((u,i)=>({by:u.id,t0:t,until:t+3.6,side:i?1:-1,x:b.x+(i?1:-1)*425,y:b.arena.y+251}));
  ntDawnCall(g,n,one===g.player?'黑焰点名 · 去外侧放火':'远离黑焰点名',t+3.6);
}
function ntDawnClutch(g,b,n){
  const v=n.drake,z=n.breach,t=g.t;
  let pool=liveP(g).filter(u=>roleOf(u)==='dps'&&u!==g.player&&!(u.stun>0));
  if(!pool.length)pool=liveP(g).filter(u=>u.id!==b.target&&u!==g.player&&!(u.stun>0));
  const sign=v.rescued%2?-1:1;
  pool.sort((a,c)=>Math.abs(a.x-b.x-sign*110)-Math.abs(c.x-b.x-sign*110));
  const u=pool.find(q=>Math.abs(q.x-b.x)<240&&q.y-b.y<287)||pool[0];
  if(!u)return;
  v.grip=z.grip={t0:t,hit:t+1.2,end:t+7.4,x:u.x,y:u.y,side:u.x<b.x?-1:1,by:u.id};
  ntDawnCall(g,n,'龙爪锁定 · 准备救人',t+1.2);
}
function ntDawnRescue(g,b,n){
  const v=n.drake,j=v.grip,t=g.t,u=g.byId[j.by];
  if(!j.part&&u?.alive){
    j.x=u.x;j.y=u.y;
    if(t<j.hit-1e-6)return;
    const part=ntThronePart(g,b,'nt_clutch',j,'镇压龙爪',g.heroic?.026:.040);
    j.part=part.id;j.next=t+.85;
    cancelCast(g,u);u.mx=u.my=0;u.stun=Math.max(u.stun||0,j.end-t);
    ntDawnCall(g,n,'击破龙爪 · 救出'+u.name,j.end);
  }
  const q=g.byId[j.part];
  if(q?.alive&&u?.alive&&t<j.end){
    if(t>=j.next){raidHit(g,b,u,.09,'镇压');j.next+=1}
    return;
  }
  if(q)ntDismiss(g,q.id);
  const success=u?.alive&&q&&!q.alive&&t<j.end;
  if(u)u.stun=0;
  j.end=t;v.grip=null;
  if(success){
    v.rescued++;v.clawBrokenUntil=t+5;n.weak=t+3.5;ntDawnCall(g,n,'救援成功 · 震波打断',n.weak);
  }else{
    // 漏救仍然重罚被抓者。其他队员吃一次可治疗的团队伤害。
    for(const ally of liveP(g))ntRend(g,b,ally,.40,'镇压碎裂');
    if(u?.alive)raidHit(g,b,u,.78,'龙爪碾压');
    ntDawnCall(g,n,'镇压失败 · 全团受创',t+2);
  }
}
function ntDawnRage(g,b,n){
  const d=n.drake,z=n.breach,t=g.t,a=t-z.landAt;
  if(d.fires.length&&t>=d.fires[0].until-1e-6){
    for(const m of d.fires){
      const u=g.byId[m.by];if(!u?.alive)continue;
      ntHazard(g,b,u,108,'黑焰',16);
      for(const w of liveP(g))if(w!==u&&dist(w,u)<=114)raidHit(g,b,w,.39,'黑焰迸裂');
    }
    d.fires=[];
  }
  if(d.grip)ntDawnRescue(g,b,n);
  if(g.state!=='play')return;
  if(b.hp<=ntFloor(n,b)&&!d.grip&&!d.fires.length){
    z.palm=null;ntAdvance(g,b,n,3);n.final=t+khDrakeLimit(g).armor;d.nextBell=t+2;
    n.goal='四钟齐鸣 · 选择破甲或守护';n.until=t+2;return;
  }
  const clock=d.pattern??={palm:5,crack:10,brand:19,clutch:24};
  if(a>=clock.palm){clock.palm+=32;ntBreachPalm(g,b,z)}
  if(a>=clock.crack){clock.crack+=32;ntDawnCrack(g,b,n)}
  if(a>=clock.brand){clock.brand+=32;ntDawnBrand(g,b,n)}
  if(a>=clock.clutch){clock.clutch+=32;ntDawnClutch(g,b,n)}
}
// 场上移动接光与指挥选择独立。按钮属于实际HUD，队友接光时玩家仍可决定用途。
function ntDawnPick(g,choice){
  const n=g.night,j=n?.cast;
  if(!n?.drake||j?.kind!=='bell'||j.pick||!g.player.alive||!['ward','pierce'].includes(choice))return false;
  j.pick=choice;j.pickedAt=g.t;khRaidActive(g);
  n.goal=(choice==='ward'?'守护':'破甲')+(j.light.by===g.player.id?' · 跟住光圈':' · 掩护接光');
  return true;
}
function ntDawnBell(g,b,n,dt){
  const v=n.drake,z=n.breach,t=g.t;
  if(!n.cast&&n.lights<4&&t>=v.nextBell){
    const idx=z.bells.findIndex(q=>!q),[dx,dy]=CROWN_BELLS[idx];
    const pos={x:b.arena.x+dx,y:b.arena.y+dy};
    const j=ntJob(g,b,'bell',6.7);
    const runner=liveP(g).filter(q=>roleOf(q)==='dps'&&q!==g.player).sort((a,b)=>dist(a,pos)-dist(b,pos))[0];
    const u=(idx%2&&g.player.alive&&roleOf(g.player)==='dps'?g.player:runner)||ntBuddy(g)||g.player;
    j.bell=idx;j.baseX=pos.x;
    j.light=ntMark(g,'light',pos,58,'晨光',6.7,u);
    j.line=ntLine(g,u,j.light);n.count++;v.nextBell=t+9.1;
    ntDawnCall(g,n,u===g.player?'跟住晨光 · 选择用途':'队友接光 · 选择用途',j.until);
  }
  const j=n.cast;
  if(j){
    const m=j.light;
    let u=g.byId[m.by];
    if(!u?.alive){
      u=ntBuddy(g)||g.player;m.by=u.id;m.hold=0;
    }
    m.x=j.baseX+40*dsin((t-j.t0)*1.27);
    j.line.x=u.x;j.line.y=u.y;j.line.ex=m.x;
    m.hold=clamp(m.hold+(dist(u,m)<=m.r&&!u.dash?1:-1.6)*dt/(g.heroic?1.5:1.05),0,1);
    if(m.hold>=1-1e-6&&(j.pick||t>=j.t0+3.8)){
      const pick=j.pick||'ward';
      z.bells[j.bell]={t,x:m.x,y:m.y,pick};
      n.lights++;v[pick]++;ntDrop(g);
      if(pick==='ward')ntShieldLight(g,b,n);
      else ntBacklash(g,b,.008);
      ntDawnCall(g,n,pick==='ward'?'晨光守护 · 护盾展开':'龙心易伤 +'+(v.pierce*12)+'%',t+2.4);
      if(g.heroic)addZone(g,{kind:'circle',x:m.x,y:m.y,r:92,dmg:b.pow*1600,t:2,s:b.id,n:'晨光余焰',ntShock:'fire',khWave:'bell'});
    }else if(t>=j.until-1e-6){
      ntDrop(g);ntResult(g,false,'晨光漏接 · 再次引光','bell');v.nextBell=t+1;
    }
  }
  if(n.lights===4&&b.hp<=ntFloor(n,b)){
    ntAdvance(g,b,n,4);
    n.goal='龙心暴露 · 全力爆发';n.until=n.final+khDrakeLimit(g).heart;
    v.waveAt=t+4;return;
  }
  if(t>=n.final)ntWipe(g,n.lights<4?'晨光耗尽 · 胸甲仍在':'未能击穿胸甲');
}
function ntDawnTick(g,b,n,dt){
  const z=n.breach,v=n.drake,t=g.t;
  if(n.grounded&&t>=n.grounded){b.ntPose='ground';n.grounded=0}
  if(n.stage===2)return ntDawnRage(g,b,n);
  if(n.stage===3)return ntDawnBell(g,b,n,dt);
  if(t>=n.final+khDrakeLimit(g).heart)return ntWipe(g,'龙心重燃 · 永夜降临');
  if(t>=v.waveAt){v.waveAt+=8.3;ntDawnCrack(g,b,n)}
  if(!n.goal){n.goal='破晓之前 · 击碎龙心';n.until=n.final+khDrakeLimit(g).heart}
  if(n.sunHits<4&&t>=n.final+1+n.sunHits*4.5){
    n.sunAt=t;n.sunHits++;
    if(z.bells[n.sunHits-1]?.pick==='pierce')ntBacklash(g,b,.002);
  }
}
function ntDawnDuty(g,b,n,u){
  const d=n.drake,z=n.breach,j=d.grip,victim=g.byId[j?.by];
  const m=d.fires.find(m=>m.by===u.id),part=g.byId[j?.part];
  if(m){u.target=b.id;dutyHold(u);return navTo(g,u,m.x,m.y,7)?2:1}
  if(victim&&victim===u){u.mx=u.my=0;return 2}
  if(part?.alive&&roleOf(u)==='dps'){
    u.target=part.id;dutyHold(u);
    return navTo(g,u,part.x,part.y,CLS[u.cls].auto?.melee?54:300)?2:1;
  }
  const ret=ntBreachDuty(g,b,n,u);
  if(n.zones.some(q=>dist(u,q)<q.r+18)&&!n.cast?.light){
    return navTo(g,u,b.x+(u.x<b.x?-92:92),b.arena.y+246,16)?2:1;
  }
  return ret;
}

// 黑龙的咬击在蓄力时锁定仇恨目标。碎甲只发出换坦请求，不改写仇恨。
// 每个护盾、减伤、格挡、治疗和技能冷却仍由战斗内核结算。
/* @include raid/wyrm-relay.js */
function ntFangTarget(g,b,n){
  return pickTarget(g,b);
}
function ntSameBank(g,a,b){
  const m=g.night?.breach;
  if(!m?.breakAt||m.landAt||!a||!b||a===b)return true;
  const x=g.byId[g.night.b].x;
  return (a.x<x)===(b.x<x);
}
function ntHint(g,n,text,seconds){
  n.drake.hint=text;n.drake.hintEnd=g.t+seconds;
}
function ntRend(g,b,u,hp,label,melee=false,ntBurn=0){
  if(!u?.alive||!b.alive||g.state!=='play')return;
  // 数值表用最终减伤前的血量比例，和王庭原来的区域伤害共用装备减伤。
  // 龙爪下仍要治疗镇压，爪背替被抓者挡下半数声浪。
  if(g.night.drake.grip?.by===u.id&&g.night.drake.grip.part&&label.includes('咆哮'))hp*=.5;
  const tune=b.khRaidTune?.[melee?1:2]||1;
  dealDmg(g,b,u,u.hpMax*hp*(g.heroic?1.055:1)/tune,{raw:1,khN:label,ntBurn,melee,phys:melee});
}
function ntFangHit(g,b,n,u){
  if(!u?.alive)return;
  const d=n.drake,stacks=(hasBuff(u,'gnaw')?.n||0)+1;
  if(n.breach)n.breach.bite={t:g.t,x:u.x,y:u.y};
  const m=d.stats??={};m.bites=(m.bites||0)+1;d.lastFang=g.t;
  const immunity=hasBuff(u,'immune');
  ntRend(g,b,u,!isTank(g,u)?.92:stacks===1?.81:.95,'碎甲撕咬');
  if(!u.alive||immunity||g.state!=='play')return;
  // 卸甲后脱离龙口一整轮，即可再嘲讽。碎甲尚未消退又挨第三口会触发撕裂。
  addBuff(u,'gnaw',n.stage===1?21:17.5,{n:stacks,drake:true});
  (d.wounds??={})[u.id]={at:g.t+.48,left:stacks>=4?12:6,depth:stacks};
  // 第三口可用紧急减伤救回，第四口起压制治疗，直到副坦接走或碎甲自然消退。
  if(stacks>=3)ntRend(g,b,u,.86,'碎甲崩裂');
  ntFangRelay(g,b,n,u,stacks);
  ev(g,{k:'gnawHit',u:b.id,t:u.id,n:stacks});
  ntHint(g,n,u.name+' · 碎甲 '+stacks+' 层'+(stacks>=4?' 重伤换坦':stacks>=2?' 换坦':' 流血'),2);
}
function ntShieldLight(g,b,n){
  // 晨光的独立吸收池不覆盖牧师庇护；再选守护时刷新，不能累加。
  const d=n.drake;
  d.sunWard={};d.wardEnd=g.t+9;
  for(const u of g.party)if(u.alive){
    d.sunWard[u.id]=Math.round(u.hpMax*.28);
    healU(g,null,u,u.hpMax*.15,1,false,true);
  }
  ntHint(g,n,'晨光守护 · 全团护盾',2);
}
function ntDayWard(g,u){
  const d=g.night?.drake;
  return d?.wardEnd>g.t?d.sunWard[u.id]||0:0;
}
// 普通AI会在攀墙/抓人职责中提前返回，换坦放在职责前，仍需真实嘲讽与距离。
function ntSwapDuty(g,b,n,u){
  ntFangGuard(g,b,n,u);
  const q=g.r3?.swap,skill=TANK_TAUNT[u.cls];
  if(!q?.drake||u.id!==q.by||g.t<q.at||!skill||!u.alive||u.stun>0||u.dash||u.kb||u.swal>0||u.cds[skill]>0)return;
  if(dist(u,b)-b.r>SK[skill].range)return;
  const old=u.target;u.target=b.id;
  const ok=castSk(g,u,skill)==='ok';u.target=old;
  if(ok&&b.target===u.id){
    const m=n.drake.stats??={};m.swaps=(m.swaps||0)+1;
    ntHint(g,n,u.name+' · 已接稳',1.45);
    ev(g,{k:'taunt3',u:u.id});
  }
}
function ntCallSwap(g,b,n,u){
  const r=g.r3;
  if(!r||!u)return;
  const mark=hasBuff(u,'gnaw');
  if(r.swap?.drake&&r.swap.by===u.id)r.swap=null;
  if(r.swap?.drake&&(r.swap.from!==u.id||r.swap.n&&!mark||!g.byId[r.swap.by]?.alive))r.swap=null;
  if(!isTank(g,u)&&!r.swap&&!n.split&&g.t>n.t0+1){
    const lead=g.tanks.find(a=>a.alive&&!(hasBuff(a,'gnaw')?.n>=2)&&!(a.cds[TANK_TAUNT[a.cls]]>0));
    if(lead)r.swap={by:lead.id,from:u.id,n:0,at:g.t+.53,drake:true};
    return;
  }
  if(!mark?.drake||mark.n<2||r.swap||n.split)return;
  const next=g.tanks.find(v=>v!==u&&v.alive&&(hasBuff(v,'gnaw')?.n||0)<mark.n);
  if(!next)return;
  r.swap={by:next.id,from:u.id,n:mark.n,at:g.t+.6+(1-khPartyFamiliarity(g,next)/KH_MASTERY_CAP)*.8,drake:true};
  ev(g,{k:'swapNeed',u:next.id,from:u.id,n:mark.n});
}
function ntWyrmRoar(g,b,n,amount,number=0){
  const d=n.drake;
  // 余震分成两跳，给治疗留出瞬发和走位时间。
  if(g.heroic){
    // 救出被抓者可卸掉第三声重压。晨光阶段破甲越多，下次焚血越重，守护可以抵消。
    if(n.stage===2&&number===3&&!(d.clawBrokenUntil>g.t))amount+=.085;
    if(n.stage>=3)amount+=Math.min(.115,.042*d.pierce)
  }
  amount*=khDrakeLimit(g).roar;
  const burn=number===1||n.stage>=3&&d.clock.count%2===1;
  d.echo={at:g.t+(number===3?1.95:1.05),claw:number===3,amount:amount*(n.split?.44:burn?.34:number===3||n.stage>=3?.44:.67),remaining:number?2:1};
  d.echo.amount/=d.echo.remaining;
  const m=d.stats??={};m.roars=(m.roars||0)+1;
  d.scorch=g.t+2.7;
  // 落地后第一声咆哮击碎护甲，余火逼迫治疗在下一声之前补齐全团。
  if(number===1||n.stage===4&&burn)d.ash={next:g.t+2.32,left:3};d.roarAt=g.t;
  if(n.breach)n.breach.beatAt=g.t;
  for(const u of g.party)if(u.alive)ntRend(g,b,u,amount*(isTank(g,u)?.63:1),burn?'焚血咆哮':'灭世咆哮',false,burn?(isTank(g,u)?.35:.49):0);
  ntHint(g,n,(burn?'焚血咆哮':'灭世咆哮')+(number?' '+number+'/3':'')+' · 减疗',2.2);
}
function ntWyrmSplit(g,b,n,z){
  if(!z.hitAt||z.fallAt||!n.split)return;
  const d=n.drake,t=g.t;
  const p=d.sides??={next:z.hitAt+2,roar:z.hitAt+6,i:0};
  if(t>=p.next){
    p.next+=3.1;p.i++;z.slamAt=t;
    for(const sign of [-1,1]){
      if(z.broken[sign<0?0:1])continue;
      const side=g.party.filter(u=>u.alive&&(u.x-b.x)*sign>0);
      const tank=side.find(u=>isTank(g,u));
      if(tank){
        ntRend(g,b,tank,p.i%3===0?.93:.76,'翼骨重击');
        if(g.heroic&&p.i%3===0){
          // 拉链后翼骨失去平衡，本轮不会追击。断翼前过早抽走本岸队友则由坦克独吃。
          if(!z.chain?.latched)ntRend(g,b,tank,side.length>=4?.23:.69,'翼骨连压');
        }
      }
      else for(const u of side)ntRend(g,b,u,.42,'无人拦翼');
    }
  }
  if(t>=p.roar){
    p.roar+=10.5;
    ntWyrmRoar(g,b,n,.62);
  }
}
function ntPressure(g,b,n,dt){
  const t=g.t,z=n.breach,d=n.drake??={};
  if(!b.alive||g.state!=='play')return;
  // 及时打断第三声咆哮的震波。过早击破龙爪也能获益。
  if(d.echo?.claw&&d.clawBrokenUntil>t)d.echo=null;
  if(t>=d.echo?.at){
    for(const u of g.party)if(u.alive)ntRend(g,b,u,d.echo.amount*(isTank(g,u)?.43:1),'咆哮余震');
    if(--d.echo.remaining)d.echo.at+=.86;
    else d.echo=null;
  }
  if(d.ash&&t>=d.ash.next){
    d.ash.next+=.79;
    if(!--d.ash.left)d.ash=null;
    for(const member of liveP(g))ntRend(g,b,member,isTank(g,member)?.041:.063,'灼热余烬');
  }
  if(d.wounds)for(const id in d.wounds){
    const w=d.wounds[id],u=g.byId[id];
    if(!u?.alive||!w.left){delete d.wounds[id];continue}
    if(t+1e-6>=w.at){
      if(w.depth>=4&&b.target!==u.id){delete d.wounds[id];continue}
      w.at+=w.depth>=4?.5:1;w.left--;
      // 首跳是撕扯，再跳是余血。三层后只要还在拉龙，撕裂每秒加深；及时嘲讽可止损。
      const sustained=w.depth>=3&&b.target===u.id;
      const opening=w.depth===1?.56:w.depth===2?.86:.93;
      const bleed=w.depth>=4?.84:sustained?Math.min(.93,.51+.08*(5-w.left)):w.depth===1?.134:w.depth===2?.173:.22;
      ntRend(g,b,u,w.left===5?opening:bleed,sustained?'碎甲撕裂':'龙牙流血',false,w.left===5&&w.depth>=2?.42:0);
    }
  }
  ntFangSettle(g,b,n);
  if(g.state!=='play')return;
  if(z&&!z.landAt){
    if(g.r3?.swap?.drake)g.r3.swap=null;
    return ntWyrmSplit(g,b,n,z);
  }
  const u=ntFangTarget(g,b,n);
  if(!u)return;
  ntCallSwap(g,b,n,u);
  const phase=n.stage;
  if(d.clock?.stage!==phase){
    const start=phase===1?n.t0:phase===2?z.landAt:phase===3?z.rageAt:z.heartAt;
    d.clock={stage:phase,start,roar:start+({1:8,2:17,3:7,4:4})[phase],count:0,
      next:start+(phase===2?3:phase===3?4:7),fang:0,auto:start+4.8};
  }
  const k=d.clock;
  // 墙头的咬击由同一条动画指令判定。坠地后先锁定，再咬下，团伤可与流血重叠。
  if(phase===1){
    if(n.strike?.kind==='bite'&&!n.strike.resolved)d.windup={at:n.strike.hit,id:n.strike.target};
    else d.windup=null;
  }else{
    if(!k.aim&&t>=k.next-1.15){
      k.aim=u.id;z.bite={t:k.next,x:u.x,y:u.y};d.windup={at:k.next,id:u.id};
      ntHint(g,n,'碎甲撕咬 · '+u.name,1.15);
    }
    if(k.aim&&g.byId[k.aim]?.alive&&t<k.next-.15){z.bite.x=g.byId[k.aim].x;z.bite.y=g.byId[k.aim].y}
    if(t>=k.next-1e-6){
      const victim=g.byId[k.aim];k.aim=0;d.windup=null;
      if(victim?.alive&&dist(victim,b)<=280)ntFangHit(g,b,n,victim);
      else if(victim?.alive)ntRend(g,b,victim,.70,'追击焚身');
      // 坠地第 3 秒试咬，随后每轮的第 15、21、33 秒重咬。
      const gap=k.fang===0?12:[6,12,14][(k.fang-1)%3];
      k.fang++;
      k.next+=phase===2?gap:phase===3?11:9;
    }
  }
  if(t>=k.roar-1.65&&t<k.roar-.03&&!k.warn){
    k.warn=true;
    ntHint(g,n,(phase>=3&&k.count%2===0||phase===2&&k.count%3===0?'焚血':'')+'咆哮 · 准备减伤',1.55);
  }
  if(t>=k.roar-1e-6){
    const i=k.count++%3;
    ntWyrmRoar(g,b,n,phase===1?.77:phase===2?[.76,.57,.64][i]:phase===3?.71:.59,phase===2?i+1:0);
    k.roar+=phase===1?15:phase===2?[6,5.35,20.65][i]:phase===3?9.3:5.4;k.warn=false;
  }
  if(t>=k.auto){
    k.auto+=2.65;
    if(!d.windup&&!(d.lastFang>t-1.6)&&dist(u,b)<240&&n.cast?.kind!=='breath'){
      d.scratch={t,x:u.x,y:u.y};
      ntRend(g,b,u,.67+Math.min(2,hasBuff(u,'gnaw')?.n||0)*.10,'龙爪',true);
    }
  }
}

// 焚血按这一击穿盾后的剩余生命结算。有效晨光盾能隔绝焚血，主动减伤可降低损失。
// 侵蚀本身只消耗部分生命，后续余震、龙爪和流血仍会致命。
function ntBurnDamage(g,u,rate,hit){
  if(ntDayWard(g,u)>0||u.hp<=hit)return 0;
  const k=(g.khBurst?khBurstTaken(g,u):1)*(hasBuff(u,'wall')?.5:1)*(hasBuff(u,'bell')?.4:1);
  return Math.floor((u.hp-hit)*rate*k);
}

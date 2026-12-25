/* 法师、猎人的主修连携。只在玩家命中和切换状态时工作。额外弹道沿用技能的伤害账本。 */
// 炎弹、炎环、朱雀与连环爆燃只点亮同一枚炎爆。未装备、非炎主系都不回退到炎弹。
function khArcFire(g,u,chain) {
  if(!khProcActor(g,u) || u.cls!=='mage' || (u.flags.khBranch && u.flags.khBranch!==1))return null;
  if(!u.sk.includes('m_pyro')){
    if(!g.khPyroHint && (u.flags.hotstreak || u.flags.khBranch===1)){
      g.khPyroHint=true;
      ev(g,{k:'khPyroHint',u:u.id});
    }
    return null;
  }
  if(!khPath(g,u)){
    const ready=khProcOffer(g,u);
    // 全自动没有手动主修对象，连爆轮数仍按本次强化保存。
    if(ready&&khV2Fire4(g,u))g.khProc.data={chain};
    return ready;
  }
  return khOffer(g,u,{id:'m_pyro',reset:true,data:{pyro:KH_PYRO_PROC_DMG,chain},
    desc:'第 '+chain+' 发焰心。炎爆瞬发，只耗四成法力，直接伤害提高 25%。'});
}
function khArcKindled(g,u) {
  const p=u===g.player && khPath(g,u);
  return p && p.cls==='mage' && p.ti===0 && p.rank>=3 && p.s.embers>=4;
}
// 冰系主修学会寒魄以后：寒弹负责攒寒冰指，伤害主要靠冰刺。只管玩家自己的野外和副本，队友和竞技场不变。
const KH_ICE={bolt:.6,lance:1.6,shatter:2,auto:4.2,cap:2,burst:5};      // auto：全自动没有寒冰指，冰刺本身按强化的算
const KH_SIDE={paladin3:.75};
// 雷系主修：炎弹轻，连环电第一下重，弹到和放电溅到旁边的打折。全自动没有过载可按，炎弹少减一点（bolta）。
const KH_THUN={bolt:.7,bolta:.8,chain:2.1,side:.6};
function khIceMul(g,u,o,t){
  if(u.cls==='mage'&&u.flags?.khBranch===3&&(g.kind==='field'||g.kind==='dungeon')&&!/^(arena|bg|pvp)$/i.test(g.mode))return o.khFrom==='m_bolt'?g.auto?KH_THUN.bolta:KH_THUN.bolt:'khThunder' in o?o.khThunder?KH_THUN.chain:KH_THUN.side:o.khSkill==='m_discharge'&&t&&t.id!==u.target?KH_THUN.side:1;
  if(t&&!khPvpG(g)&&KH_SIDE[u.cls+(u.flags?.khBranch||0)]&&t.id!==u.target)return KH_SIDE[u.cls+u.flags.khBranch];
  if(u.cls!=='mage'||u.flags?.khBranch!==2||!u.flags.t_frostbolt||g.kind!=='field'&&g.kind!=='dungeon'||/^(arena|bg|pvp)$/i.test(g.mode))return 1;
  return o.khFrom==='m_frostbolt'?KH_ICE.bolt:o.khFrom==='m_shatter'?KH_ICE.shatter:o.khFrom==='m_ice'?g.auto?KH_ICE.auto:KH_ICE.lance:1;
}
function khArcIce(g,u,p,n=1) {
  const cap=khIceCap(g,u);
  const stacks=Math.min(cap,(khReady(g,'m_ice')?.stacks||0)+n), shatter=p.rank>=2;
  return khOffer(g,u,{reset:true,stacks,dur:khIceKeep(g,u),mult:shatter?1.4:1,data:{shatter},
    desc:shatter?'冰刺无视冷却，必定暴击，伤害提高 40%。':'冰刺无视冷却。'});
}
// 同一片区域只扫一遍。冰爆等本体结算完再出手，防止击杀被重复记账。
function khArcBurst(g,u,t,ice) {
  const r=ice?130:120, damage=ice?340:480;
  ev(g,{k:'t2',e:ice?'icesplit':'discharge',u:u.id,x:t.x,y:t.y});
  for(const e of g.units) if(e.team!==u.team && e.alive && !e.reset && (e===t || e.combat) &&
    len2(e.x-t.x,e.y-t.y)-e.r<=r)dealDmg(g,u,e,damage,{khExtra:1});
}
// 副链只沿原链路跳跃，不重新索敌，也不叠充能、不触发第二轮放电。
function khArcEcho(g,u,ids,m) {
  for(const id of ids){
    const e=g.byId[id];
    if(e?.alive&&!e.reset)dealDmg(g,u,e,285*m*.6,{khExtra:1});
  }
  ev(g,{k:'chain',u:u.id,ids,echo:true});
}
// 夔鼓返满与自然叠满共用过载入口。全自动和队友只重置技能冷却。
function khArcOverload(g,u,tg,p){
  if(!p){if(u.sk.includes('m_chain'))u.cds.m_chain=0;return}
  const s=p.s;
  if(!khOffer(g,u,{reset:true,data:{echo:p.rank>=2},
    desc:p.rank>=2?'连环电立即就绪，还会沿原路线再跳一次。':'连环电立即就绪。'}))return;
  if(p.rank>=3){
    const target=tg&&tg!==u?tg:g.byId[u.target];
    if(s.stormUntil>0 && s.stormUntil>=g.t && target && target.combat && !target.reset){
      s.stormUntil=0;khArcBurst(g,u,target,false);
    }else s.stormUntil=g.t+8;
  }
}
khRegister('mage',[
  {
    name:'焰心',id:'m_pyro',color:'#ff9957',skills:['m_bolt','m_pyro'],
    steps:['野外和副本中，炎弹与炎爆耗蓝降低 10%。炎弹暴击刷新炎爆（每 8 秒最多一次），下一发瞬发，只耗四成法力，直接伤害提高 25%。','连环爆燃。强化炎爆暴击能再得一发焰心，约每两次给一发。','烈焰回响。连续四次炎弹未暴击，下一发必暴。','朱雀每次召唤后的首次暴击额外点燃焰心。'],
    after(g,u,p,id){if(id==='m_phoenix'&&p.rank===4)p.s.bird=true},
    hit(g,u,p,src,tg,amount,crit,o){
      if(src!==u || !o.khFrom)return;
      const s=p.s;
      if(o.khFrom==='m_bolt'){
        if(crit)s.embers=0; // 暴击的焰心由 khProcDirect 统一发放，避免同一弹道重复触发。
        else if(p.rank>=3)s.embers=Math.min(4,(s.embers||0)+1);
      }else if(crit && o.khFrom==='m_pyro' && p.rank>=2){
        const n=o.khBoost?.data?.chain;
        const endless=khV2Fire4(g,u);
        if(n && n<(endless?4:3) && !khReady(g,'m_pyro') && (s.luck=(s.luck??.5)+(endless?.7:.5))>=1-1e-9){s.luck-=1;khArcFire(g,u,n+1)}
      }else if(crit && o.khFrom==='m_phoenix' && s.bird){
        s.bird=false;khArcFire(g,u,1);
      }
    },
    note(g,u,p){if(p.rank>=3&&p.s.embers)return p.s.embers>=4?'炎弹必暴':'薪火 '+p.s.embers+'/4'}
  },
  {
    name:'寒冰指',id:'m_ice',color:'#8cdcff',skills:['m_ice'],
    steps:['野外和副本中，所有技能耗蓝降低 25%。冰刺或寒弹约每命中三次得一层寒冰指，冰刺无视冷却。最多两层，首领也能触发。','碎冰。强化冰刺必定暴击，伤害提高 40%。','冰川爆裂。8 秒内连用两层，第二发命中时引发范围冰爆。','施放北冥时立即获得一层寒冰指。'],
    before(g,u,p,id,tg,a){
      if(id!=='m_ice'||p.rank<3)return;
      const s=p.s;
      if(!a){s.iceUntil=0;return}
      a.data.burst=s.iceUntil>0 && s.iceUntil>=g.t;
      s.iceUntil=a.data.burst?0:g.t+8;
    },
    after(g,u,p,id){if(id==='m_abyss'&&p.rank===4)khArcIce(g,u,p)},
    hit(g,u,p,src,tg,amount,crit,o){
      if(src!==u || o.khFrom!=='m_ice'&&o.khFrom!=='m_frostbolt'&&o.khFrom!=='m_shatter')return;
      if(o.khFrom==='m_frostbolt'&&khBurstKey(g,u)==='m_winter')khArcIce(g,u,p);else if((p.s.fing=(p.s.fing??.4)+.3)>=1-1e-9){p.s.fing-=1;khArcIce(g,u,p)}
    },
    note(g,u,p){if(p.s.iceUntil>g.t)return '冰川爆裂 1/2'}
  },
  {
    name:'雷电过载',id:'m_chain',color:'#c29cff',skills:['m_chain'],
    steps:['野外和副本中，所有技能耗蓝降低 25%。充能叠至当前上限，连环电立即就绪。未学放电时，强化连环电会用掉满充。','雷霆万钧。强化连环电沿原路线再跳一次，每个目标再挨一份弹跳伤害。','天雷引。8 秒内两次过载，雷击主目标及周围敌人。','九霄持续期间，每次充能多叠一层。'],
    before(g,u,p,id){
      if(!u.flags.charge||SK[id].buff)return;
      const cap=t2charge(u);
      p.s.full=u.stk?.id==='charge' && u.stk.n>=cap;
      if(p.rank===4 && hasBuff(u,'t_storm'))addStk(u,'charge',cap,4);
    },
    after(g,u,p,id,tg,a){
      if(!u.flags.charge||SK[id].buff||u.stk?.id!=='charge'||u.stk.n<t2charge(u))return;
      const s=p.s;
      if(id==='m_chain'&&a&&!u.flags.t_discharge){u.stk=null;return}
      if(!s.full)khArcOverload(g,u,tg,p);
    },
    note(g,u,p){if(p.s.stormUntil>g.t)return '天雷引 1/2'}
  }
]);

// 只有契兽自身的命中与呼应计数。兽王溅射、不命中和强化扑咬不刷下一次扑咬。
function khArcBite(g,u,t){
  if(u!==g.player)return;
  const p=khPath(g,u);
  if(!p||p.cls!=='hunter'||p.ti!==1)return;
  const s=p.s;
  if(s.prey!==t.id){s.prey=t.id;s.bites=0}
  if(++s.bites<5)return;
  s.bites=0;
  const bite=p.rank>=2;
  khOffer(g,u,{reset:true,data:{bite,beast:p.rank===4},desc:bite?'扑咬直接伤害提高 50%，流血延长 4 秒。':'扑咬立即就绪。'});
}
function khPetDelta(g,u,dt) {
  return u===g.player && g.khPathState?.s.bondUntil>g.t ? dt*1.15 : dt;
}
// 记录放箭时已经有的毒，避免双飞两箭命中同一目标时第一箭刚上的毒也能触发。
function khArcQuick(g,u,p,id,tg) {
  if(id==='h_quick'){
    p.s.movingPoison=!!((u.mx||u.my||u.moving) && hasBuff(tg,'poison')?.t>0);
    p.s.arrow=g.proj.length;
  }
}
function khArcBeastBleed(g,u){
  return u===g.player && g.khPathState?.a?.data?.beast?12:8;
}
function khArcDetonated(g,u){
  return u===g.player && g.khPathState?.a?.data?.trap;
}
function khArcTrap(g,u,t,m,a) {
  engage(g,t,u);u.act='shoot';
  ev(g,{k:'boom',x:t.x,y:t.y,r:95,fire:1});
  const dmg=520*m*u.pow*(a.data.explosive?1.4:1);
  const trap={tid:t.id};
  let hits=0;
  for(const e of g.units) if(e.team!==u.team&&e.alive&&!e.reset&&dist(t,e)-e.r<=95){
    if(dealDmg(g,u,e,e===t?dmg:dmg*.5,{raw:1,khExtra:1,khSkill:'h_bomb',khV2Trap:trap}))hits++;
  }
  if(u.flags.t_toxicburst)tal2Tox(g,u,{x:t.x,y:t.y,r:95});
  if(a.data.refund && hits>=(a.data.locust && hasBuff(u,'t_locust')?1:3)){
    u.cds.h_bomb*=.5;gainRes(u,20);
  }
}
khRegister('hunter',[
  {
    name:'连射',id:'h_quick',color:'#83c8ff',skills:['h_aim','h_quick','h_pierce'],
    steps:['瞄射暴击刷新速射，下一次速射对主目标多射一箭。','弱点洞察。连射两箭均命中，下一次穿云箭瞬发。','致命一击。弱点洞察还让穿云箭必暴，伤害提高 30%。','穿杨命中主目标，穿云箭冷却缩短 2 秒。'],
    before(g,u,p,id,tg,a){if(a&&id==='h_quick')p.s.arrow=g.proj.length},
    after(g,u,p,id,tg,a){
      if(!a||id!=='h_quick')return;
      // 双飞副箭不算两次命中。强化跟随同一发速射，命中顺序不影响结果。
      const first=g.proj[p.s.arrow];
      if(first?.s!==u.id||first.tid!==tg.id||first.k!=='arrow')return;
      first.khFrom='h_pair';
      addProj(g,u,tg,'arrow',735,{dmg:170*(1+skb(u,id,'dmg'))*u.pow,phys:1,khFrom:'h_pair',khBoost:a,lsk:id});
    },
    hit(g,u,p,src,tg,amount,crit,o){
      if(src!==u)return;
      if(crit&&o.khFrom==='h_aim'){
        khOffer(g,u,{reset:true,data:{arrows:0},desc:'速射立即就绪，对主目标连射两箭。'});
        if(p.rank===4&&u.flags.t_hundred&&!o.raw&&u.cds.h_pierce>0)u.cds.h_pierce=Math.max(0,u.cds.h_pierce-2);
      }else if(p.rank>=2 && o.khFrom==='h_pair' && o.khBoost && ++o.khBoost.data.arrows===2){
        const lethal=p.rank>=3;
        khOffer(g,u,{id:'h_pierce',name:'弱点洞察',mult:lethal?1.3:1,data:{lethal},
          desc:lethal?'穿云箭瞬发，必定暴击，伤害提高 30%。':'穿云箭瞬发。'});
      }
    }
  },
  {
    name:'野性呼唤',id:'h_bite',color:'#8fe581',skills:['h_bite'],
    steps:['契兽连续攻击同一目标五次，刷新扑咬。呼应也计数。','狂野撕咬。强化扑咬直接伤害提高 50%，流血延长 4 秒。','心灵相通。强化扑咬命中时恢复 30 点专注，双方普攻速度提高 15%，持续 5 秒。','兽王的强化扑咬也让附近敌人的流血延长 4 秒。'],
    hit(g,u,p,src,tg,amount,crit,o){
      if(src===u && o.khFrom==='h_bite' && o.khBoost && p.rank>=3){
        p.s.bondUntil=g.t+5;
        gainRes(u,30);
      }
    },
    note(g,u,p){if(p.s.bondUntil>g.t)return '心灵相通 '+Math.ceil(p.s.bondUntil-g.t)+'秒';
      if(p.s.bites&&u.target===p.s.prey)return '野性呼唤 '+p.s.bites+'/5'}
  },
  {
    name:'狩猎本能',id:'h_bomb',color:'#ffb369',skills:['h_quick','h_bomb'],
    steps:['移动中用速射命中已中毒的主目标，下个爆裂陷阱落地即爆。','爆破专家。强化陷阱直接伤害提高 40%。','连环爆破。强化陷阱击中至少三个敌人，返还一半冷却和 20 点专注。','飞蝗持续期间，强化陷阱命中一个敌人即可返还。'],
    before:khArcQuick,
    after(g,u,p,id,tg){
      if(id!=='h_quick'||!p.s.movingPoison)return;
      const first=g.proj[p.s.arrow];
      if(first?.s===u.id&&first.tid===tg.id&&first.k==='arrow')first.khFrom='h_hunt';
    },
    hit(g,u,p,src,tg,amount,crit,o){
      if(src!==u||o.khFrom!=='h_hunt')return;
      khOffer(g,u,{data:{trap:true,explosive:p.rank>=2,refund:p.rank>=3,locust:p.rank===4},
        desc:p.rank>=2?'爆裂陷阱落地即爆，直接伤害提高 40%。':'爆裂陷阱落地即爆。'});
    }
  }
]);


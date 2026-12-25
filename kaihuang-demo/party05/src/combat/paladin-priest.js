/* 圣骑士、牧师。所有可消费的机会由 21_proc 管理；下列计数只在本次战斗有效。 */
function khHolyLow(g,u,skip){
  let best=null, hp=2;
  for(const t of g.party)if(t!==skip && t.alive && dist(u,t)<=HEAL_RANGE && t.hp/t.hpMax<hp){
    best=t; hp=t.hp/t.hpMax;
  }
  return best;
}
function khHolyCount(g,u,s,key,id,name,opts){
  if(!u.sk.includes(id) || khReady(g,id))return;
  s[key]=(s[key]||0)+1;
  if(s[key]===3){
    s[key]=0;
    khOffer(g,u,{id,name,...opts});
  }
}
// 战士、圣骑士的独立吸收池。护盾不覆盖队友的庇护，与普通盾各自计时和结算。
function khPathShield(g,u,p,amount,dur=8,name='圣光壁垒'){
  if(!(amount>0))return;
  const old=khPathWallNow(g,u);
  p.s.wall=u.khPathWall={amount:Math.max(Math.round(amount*khV2Shield(g,u,u)),old),until:g.t+dur,dur,name};
}
function khPathWallNow(g,u){
  const w=u.khPathWall, p=g.khPathState;
  return w && w.amount>0 && w.until>g.t && p?.s.wall===w && p.owner===u.id &&
    p.stage===g.stage && khProcActor(g,u) && p.arena===khProcArena(g) ? w.amount : 0;
}
function khHolyRevenge(g,u){
  const p=khPath(g,u);
  if(!p || p.cls!=='paladin' || p.ti!==0 || p.rank<3 || u.hp<=0)return;
  // 正在结算怪打他的那一下，来源还是怪。这面墙挡下的记在天赋名下，反击跟着记天赋
  const strike=()=>{
    for(const t of g.units)if(t.team!==u.team && t.alive && t.combat && !t.reset && dist(u,t)-t.r<=150)
      dealDmg(g,u,t,220,{khExtra:1,nocrit:1,thr:4});
  };
  if(g.led)ledRun(g,u,'tal',strike,null,[],0);else strike();
  ev(g,{k:'t2',e:'sealburst',u:u.id,x:u.x,y:u.y});
}
function khHolyWall(g,u,p){
  khOffer(g,u,{self:true,data:{wall:true},desc:p.rank>=2?'圣疗瞬发并治疗自己，获得有效治疗量 50% 的护盾。':'圣疗瞬发并治疗自己。'});
}
function khHolyGrace(g,u,p){
  khOffer(g,u,{mult:p.rank>=2?1.3:1,desc:p.rank>=2?'圣疗瞬发，治疗量提高 30%，另为一名队友治疗一半。':'下一次圣疗瞬发。'});
}
// 仅采样圣疗主目标的直接有效治疗，避免满溢、日冕和传说装备的额外治疗重复触发。
function khHolyLight(g,u,t,m,a){
  const low=t.hp<t.hpMax*.4, v=healU(g,u,t,520*m);
  if(u!==g.player)return;
  const p=khPath(g,u);
  if(!p)return;
  if(p.ti===0 && a?.data?.wall && p.rank>=2)khPathShield(g,u,p,v*.5);
  if(p.ti!==1)return;
  if(low && v>0)khHolyGrace(g,u,p);
  if(!a || p.rank<2)return;
  const next=khHolyLow(g,u,t);
  if(next && next.hp<next.hpMax)healU(g,u,next,260*m);
  if(p.rank>=3)khHolyCount(g,u,p.s,'dawn','pl_dawn','光明降临',
    {mult:1.4,data:{costK:.5},desc:'下一次普照治疗量提高 40%，法力消耗减半。'});
}
// 净化和圣疗共用：解掉以后，疫潮照样在脚下冒疫云
function khCleanse(g,u,t){
  const b=hasBuff(t,'dot');
  rmBuff(t,'dot');
  if(!b?.fei)return;
  if(u===g.player&&g.khDuty?.dispel===t.id)khCall(g,'purify','疫潮已解，小心疫云',1);
  plagueBurst(g,t,b);
}
// 主修圣疗的圣骑士，圣疗落在中疫潮的人身上顺手解掉，每 5 秒一次。
// 饕餮喷泥分摊时先不解，免得疫云在人堆里炸开。队友让着分给玩家的那个。
const KH_LIGHT_CURE=5;
const khLightCures=u=>u.cls==='paladin'&&roleOf(u)==='heal'&&u.sk.includes('pl_light');
const khLightSick=(g,u,t)=>hasBuff(t,'dot')?.fei&&!(u.khCureAt>g.t)&&
  !(u===g.player?g.khDuty?.mob==='t_taotie'&&g.yd?.sludge:khReserved(g,t));
function khLightCure(g,u,t){
  if(!khLightCures(u)||!khLightSick(g,u,t))return;
  u.khCureAt=g.t+KH_LIGHT_CURE;
  khCleanse(g,u,t);
}
// 代打和队友：看到有人中疫潮，过一两秒反应过来再去解，和牧师的净化一样快
function khLightDue(g,u){
  const t=khLightCures(u)&&g.party.find(p=>p.alive&&dist(u,p)<=HEAL_RANGE&&khLightSick(g,u,p));
  if(!t){u.ai.dsp=0;return null}
  if(!u.ai.dsp)u.ai.dsp=g.t+.9+g.rnd()*1.2;
  return g.t>=u.ai.dsp?t:null;
}
function khHolyJudge(g,u){
  if(u!==g.player)return;
  const p=khPath(g,u);
  if(p?.ti===2 && u.cls==='paladin')khOffer(g,u,{reset:true,mult:p.rank>=2?1.4:1,
    desc:p.rank>=2?'审判已就绪，伤害提高 40%，引爆后保留圣印。':'审判已就绪。'});
}
khRegister('paladin',[
  {name:'圣光壁垒',id:'pl_light',color:'#ffdc73',skills:['pl_ground','pl_light'],
   steps:['在自己的灼地中累计受击 5 次，下次圣疗瞬发并治疗自己。','神圣守护再赋予有效治疗量 50% 的护盾，持续 8 秒。','敌人击破壁垒时，圣火反击周围交战敌人，造成高仇恨。','学会还光后，开启圣盾也会获得圣光壁垒。'],
   hit(g,u,p,src,t){
     if(t!==u || !src || src.team===u.team)return;
     for(const z of g.fz)if(z.k==='holy' && z.by===u.id && z.t>0 && len2(u.x-z.x,u.y-z.y)<=z.r){
       p.s.hits=(p.s.hits||0)+1;
       if(p.s.hits===5){p.s.hits=0; khHolyWall(g,u,p)}
       break;
     }
   },
   after(g,u,p,id){if(id==='pl_shield' && p.rank===4 && u.flags.t_returnlight)khHolyWall(g,u,p)},
   note(g,u,p){if(p.s.hits)return '壁垒 '+p.s.hits+'/5'}
  },
  {name:'圣辉',id:'pl_light',color:'#ffdf91',skills:['pl_strike','pl_light'],
   steps:['裁决暴击或圣疗有效治疗生命低于 40% 的队友，下次圣疗瞬发。','神恩使这次圣疗提高 30%，另为附近生命最低的队友治疗一半。','完成 3 次强化圣疗，下次普照治疗量提高 40%，法力消耗减半。','开启日冕时立即获得圣辉。'],
   hit(g,u,p,src,t,amount,crit,o){if(src===u && crit && o.khFrom==='pl_strike')khHolyGrace(g,u,p)},
   after(g,u,p,id){if(id==='pl_corona' && p.rank===4)khHolyGrace(g,u,p)},
   note(g,u,p){if(p.s.dawn)return '光明降临 '+p.s.dawn+'/3'}
  },
  {name:'神圣裁决',id:'pl_judge',color:'#ffc554',skills:['pl_strike','pl_judge'],
   steps:['野外和副本中，所有技能耗蓝降低 25%。你叠的圣印达到 3 层时，立即刷新审判。','天罚使下次审判伤害提高 40%，引爆后保留 1 层圣印。','目标生命低于 30% 时，獬豸追加本次伤害 50% 的圣光。','陨光强化期间，强化审判引爆后改为保留 2 层圣印。'],
   before(g,u,p,id,t,a){
     if(id==='pl_strike')p.s.full=hasBuff(t,'seal',u.id)?.n>=3;
     if(id==='pl_judge' && a){
       p.s.seals=hasBuff(t,'seal',u.id)?.n||0;
       p.s.execute=p.rank>=3 && t.hp<t.hpMax*.3?t.id:0;
       p.s.extra=0;
     }
   },
   hit(g,u,p,src,t,amount,crit,o){
     if(src===u && o.khSkill==='pl_judge' && t.id===p.s.execute){
       p.s.extra=amount*.5; p.s.execute=0;
     }
   },
   after(g,u,p,id,t,a){
     if(id==='pl_strike' && t.alive && !p.s.full && hasBuff(t,'seal',u.id)?.n===3)khHolyJudge(g,u);
     if(id!=='pl_judge' || !a || !t.alive || p.rank<2)return;
     if(p.s.seals)addBuff(t,'seal',15,{by:u.id,n:Math.min(p.s.seals,p.rank===4 && hasBuff(u,'t_ray')?2:1)});
     if(p.s.extra>0)dealDmg(g,u,t,p.s.extra,{khExtra:1,khEcho:1,nocrit:1,raw:1});
   }
  }
]);

// 原版庇护、圣佑共用同一护盾槽。每次替换或到期都注销旧来源，只有主动单体的首次击破生效。
function khHolyWardEnd(g,t,src){
  const marker=t.khWardSource;
  t.khWardSource=null;
  if(!marker || !src || src.team===t.team)return;
  const u=g.player, p=khPath(g,u);
  if(p?.s!==marker)return;
  khOffer(g,u,{reset:true,mult:p.rank>=2?1.3:1,
    desc:p.rank>=2?'庇护已刷新，吸收量提高 30%，并给另一名队友一半强度的护盾。':'庇护已刷新，强化盾不会再次触发。'});
}
function khHolyRain(g,u,p){
  const healed=p.s.healed;
  p.s.healed=null;
  if(!healed || healed.length<3)return;
  for(const t of healed){
    const b=hasBuff(t,'hot'),hps=80*u.pow;
    if(!b || b.t<=0 || b.hps<hps || b.hps===hps && b.t<6)
      addBuff(t,'hot',6,{hps,by:u.id,acc:0,khRain:true});
  }
  if(p.rank===4 && u.flags.t_grove && u.cds.p_bloom>0)u.cds.p_bloom=Math.max(0,u.cds.p_bloom-3);
}
// 灼魂持续 6 秒。双灼的计时跟随施法者和目标，换目标不会拼接计时，连续补灼痕不清零。
function khHolyDrain(g,u,p,t,a){
  const b=hasBuff(t,'drain',u.id);
  if(!b)return;
  b.khDual=0; b.khReady=false; b.khOwner=p.s; b.khShatter=a && p.rank>=3?p.s:null;
  if(a && p.rank>=2){
    dealDmg(g,u,t,b.dps,{raw:1,khExtra:1});
    if(u.alive)healU(g,u,u,b.dps*b.leech,1);
  }
}
function khHolyDual(g,t,b,dt){
  const u=g.player,p=khPath(g,u);
  if(!p || b.khOwner!==p.s || b.khReady || b.t<=0)return;
  const sear=hasBuff(t,'sear',u.id);
  if(!sear || sear.t<=0){b.khDual=0;return}
  b.khDual=(b.khDual||0)+Math.min(dt,sear.t,b.t);
  if(b.khDual>=3-1e-7){
    b.khReady=true;
    khOffer(g,u,{mult:1.4,desc:p.rank>=2?'下次灼魂提高 40%，施放时立即追加一跳。':'下次灼魂伤害提高 40%。'});
  }
}
function khHolyShatter(g,t){
  const u=g.player, b=hasBuff(t,'drain',u.id);
  if(!b?.khShatter || b.t<=0 || b.khShatter!==khPath(g,u)?.s)return;
  b.khShatter=null;
  gainRes(u,Math.round(u.resMax*.1));
  let best=null,d=201;
  for(const e of g.units)if(e!==t && e.team!==u.team && e.alive && e.combat && !e.reset && !e.down && !e.fly && !e.m7down){
    const r=dist(t,e);
    if(r<=200 && r<d){d=r; best=e}
  }
  if(!best)return;
  // 转移的余烬不再触发共鸣或第二次转移，也不顶掉另一道仍在跳伤害的灼魂。
  const old=hasBuff(best,'drain',u.id);
  if(old && old.t>0){
    best.buffs.push({id:'khEmber',by:u.id,t:b.t,dps:b.dps,acc:b.acc,leech:b.leech,lsk:'p_drain'});
  }else addBuff(best,'drain',b.t,{by:u.id,dps:b.dps,acc:b.acc,leech:b.leech,lsk:'p_drain',khShatter:null,khReady:true});
}
khRegister('priest',[
  {name:'回响',id:'p_prayer',color:'#9decbb',skills:['p_mend','p_prayer'],
   steps:['愈合有效治疗生命低于 50% 的队友，下次群愈瞬发。','强化群愈治疗量提高 25%，法力消耗降低 30%。','强化群愈有效治疗至少 3 人时触发春回大地，为他们附加 6 秒恢复，同类效果取强。','春回大地使灵木的剩余冷却缩短 3 秒。'],
   before(g,u,p,id,t,a){if(id==='p_prayer' && a && p.rank>=3)p.s.healed=[]},
   heal(g,u,p,t,v,before,periodic,id,a){
     if(periodic || v<=0)return;
     if(id==='p_mend' && before<t.hpMax*.5)khOffer(g,u,{mult:p.rank>=2?1.25:1,data:{costK:p.rank>=2?.7:1},
       desc:p.rank>=2?'下次群愈瞬发，治疗量提高 25%，法力消耗降低 30%。':'下次群愈瞬发。'});
     if(id==='p_prayer' && a && p.s.healed && !p.s.healed.includes(t))p.s.healed.push(t);
   },
   after(g,u,p,id){if(id==='p_prayer' && p.s.healed)khHolyRain(g,u,p)}
  },
  {name:'圣盾回响',id:'p_ward',color:'#ffeb9d',skills:['p_ward'],
   steps:['主动施放的单体庇护被敌人击破，立即刷新庇护。强化盾不会再次触发。','双重庇护使下一次庇护吸收量提高 30%，另一名生命最低的队友获得一半强度的护盾。','完成 3 次双重庇护，下次金钟延长 2 秒。','神圣屏障也将万钟对周围队友的保护延长至 5 秒。'],
   after(g,u,p,id,t,a){
     if(id==='p_ward' && !u.flags.t_sprout){
       const all=u.flags.t_massward && u.t2s.wardN%5===0;
       if(!a && !all && t.shield>0)t.khWardSource=p.s;
       if(!a || p.rank<2)return;
       const next=khHolyLow(g,u,t), amount=t.shield*.5;
       if(next && next.shield<amount){
         next.khWardSource=null; next.shU=u.id; next.shK=id; next.shield=amount; next.shieldT=12; next.wardBy=0; next.t2ward=u.id;
       }
       if(p.rank>=3)khHolyCount(g,u,p.s,'bell','p_bell','神圣屏障',{desc:'下一次金钟持续时间延长 2 秒。'});
     }
     if(id==='p_bell' && a){
       const b=hasBuff(t,'bell');
       if(b)b.t+=2;
       if(p.rank===4 && u.flags.t_massbell)for(const v of g.party)if(v!==t && v.alive && dist(v,t)<=200){
         const other=hasBuff(v,'bell');
         if(other)other.t=Math.max(other.t,5);
       }
     }
   },
   note(g,u,p){if(p.s.bell)return '神圣屏障 '+p.s.bell+'/3'}
  },
  {name:'灵魂共鸣',id:'p_drain',color:'#ca96ff',skills:['p_smite','p_drain'],
   steps:['野外和副本中，所有技能耗蓝降低 25%，咒焰只耗 30 点。同一目标身上自己的灼痕和灼魂共存 3 秒，下次灼魂伤害提高 40%。','勾魂使强化灼魂施放时立刻额外结算一跳。','强化灼魂期间目标死亡，剩余伤害转移给附近一名交战敌人，并回复 10% 法力。','焚魄引爆强化灼魂时，灼魂的剩余冷却缩短 2 秒。'],
   before(g,u,p,id,t){
     if(id==='p_soulburn' && p.rank===4){
       const b=hasBuff(t,'drain',u.id);
       if(b?.khShatter===p.s && b.t>0 && u.cds.p_drain>0)u.cds.p_drain=Math.max(0,u.cds.p_drain-2);
     }
   },
   after(g,u,p,id,t,a){if(id==='p_drain')khHolyDrain(g,u,p,t,a)}
  }
]);


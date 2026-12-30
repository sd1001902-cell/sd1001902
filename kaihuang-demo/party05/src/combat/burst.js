/* 第八键固定为主修爆发。旧角色依然只保存七个可换技能，冷却和临时效果均只存在于本局。
   同一职业三行依次对应 TREE 的三系。未投入五点时先体验第一系。 */
const KH_BURST = {
  warrior:[
    ['w_fort','百战不屈','wall','#b6dbff',12,'自身减伤 35%，受伤额外获得 12 怒气，造成的仇恨翻倍。'],
    ['w_break','裂甲破军','exec','#ffb069',15,'立刻获得 60 怒气。重斩多叠一层破甲，每层自己的破甲使伤害额外提高 10%。'],
    ['w_riot','血战狂潮','flame','#ff6d4e',12,'暴击率提高 25 个百分点，普攻加快 50%，暴击回复 8 怒气。']
  ],
  paladin:[
    ['pl_keep','誓约之城','ward','#ffdf88',12,'身边 300 范围的队友减伤 20%，自己减伤 30%。'],
    ['pl_beacon','双生圣光','mend','#fff0a0',12,'圣疗变为瞬发。直接治疗生效时，另为附近伤势最重的一人恢复有效治疗量的 45%。'],
    ['pl_verdict','终末宣判','hammer','#ffb952',15,'立即刷新审判。裁决和圣光之刃多叠一层圣印，审判伤害提高 55%，冷却减半。']
  ],
  priest:[
    ['p_tide','生命潮汐','hot','#94f6b1',15,'主动和持续治疗提高 35%。开启时及其后每 2 秒，为附近伤势最重的一人恢复 6% 生命。'],
    ['p_sanctuary','无垢圣域','ward','#a2dfff',12,'立即刷新庇护，庇护强度提高 50%，冷却最多 2 秒。身边 300 范围带盾的队友和自己减伤 20%。'],
    ['p_eclipse','蚀魂契约','smite','#d79aff',15,'灼痕和灼魂伤害提高 70%，其他伤害提高 20%。造成伤害时治疗附近伤势最重的一人，治疗量为伤害的 20%。']
  ],
  mage:[
    ['m_ignite','十日并出','flame','#ff823a',15,'每次直接伤害额外造成 40% 灼烧伤害，分 4 秒结算。连续命中累加余火，持续伤害不再触发。'],
    ['m_winter','凛冬降临','ice','#88e8ff',12,'立刻得到 5 层玄霜。期间玄霜最多存 5 层，寒弹每打中一发必得一层，冰刺必定暴击。'],
    ['m_overload','万雷奔涌','counter','#ca9dff',15,'每三次直接命中召雷，追加这三次总伤害的 40%，并将其中一半传给附近至多两个交战目标。']
  ],
  hunter:[
    ['h_focus','鹰眼贯日','aim','#ffdf8c',15,'瞄射读条缩短 40%，伤害提高 25%。命中时距离超过 240，增伤改为 65%。'],
    ['h_pack','兽群奔袭','slash','#9ce376',15,'刷新扑咬，契兽普攻加快一倍。与契兽攻击同一目标时，伤害提高 40%。'],
    ['h_gale','逐风游击','roll','#81eed3',12,'刷新速射，速射冷却最多 1 秒。移动时瞄射改为瞬发。造成的伤害提高 25%，移动中提高 30%。']
  ],
  rogue:[
    ['r_ambush','背影绝杀','exec','#ff987c',12,'刷新影步，背后近战伤害提高 60%，正面近战伤害提高 15%。'],
    ['r_venom','万毒噬心','poison','#a0e75c',15,'淬毒每跳与毒发伤害翻倍。近战命中自己淬毒的目标时，伤害提高 25%，并延长毒效 1 秒，最多 18 秒。'],
    ['r_phases','千影连斩','blink','#dca6ff',12,'立即回满能量。撕裂和背刺多得 1 个连击点，处决后回复 30 能量，并至少保留 2 个连击点。']
  ]
};
KH_BURST.warlock=[
  ['wl_frenzy','万咒噬身','wl_frenzy','#ff8ad0',10,'自己的诅咒以三倍的频率逐跳伤害敌人，剩余时间照常走，咒不会少。'],
  ['wl_king','万兽之王','wl_king','#ffb347',15,'补齐狰和毕方并刷新时间，立刻回满七魄。穷奇显露真身，异兽攻速提高 50%，兽王号令只耗 4 魄。']
];
for(const rows of Object.values(KH_BURST))rows.forEach(([id,n,ic,col,dur,d],ti)=>{
  SK[id]={n,ic,col,dur,d,ti,lv:3,cast:0,cd:60,cost:0,gcd:0,tg:'self',burst:1,buff:1};
});
function khBurstId(ch,ti){
  return KH_BURST[ch.cls]?.[ti??khSpec(ch)?.ti??(ch.cls==='warlock'&&ch.tal?khWlTi(ch):0)]?.[0]||'';
}
function khBurstState(g,u){
  return u===g.player?g.khBurst:u?.khBurst;
}
function khBurstLeft(g,u=g.player){
  const a=khBurstState(g,u);
  if(!a||!u?.alive||g.state!=='play'||a.id!==u.sk?.[SK_SLOTS]||a.owner!==u.id)return 0;
  return a.until-g.t>1e-7?a.until-g.t:0;
}
function khBurstKey(g,u){
  return khBurstLeft(g,u)?khBurstState(g,u).id:'';
}
function khBurstHeal(g,u,a,t,hp){
  if(!t?.alive || t.hp>=t.hpMax || !(hp>0))return;
  // 额外治疗独立记在爆发名下，不把账本当前结算中的原技能覆盖掉。
  if(g.led)ledRun(g,u,a.id,healU,null,[g,u,t,hp,1],0);
  else healU(g,u,t,hp,1);
}
function khBurstWave(g,u,a){
  const t=khHolyLow(g,u);
  if(t)khBurstHeal(g,u,a,t,t.hpMax*.06);
}
function khBurstOpen(g,u,id,fail){
  if(g.state!=='play'||(u!==g.player && !(g.kind==='dungeon' && u.kind==='bot' && g.party.includes(u)))||u.sk[SK_SLOTS]!==id||u.lv<SK[id].lv||
     (g.kind!=='field' && g.kind!=='dungeon')||/^(arena|bg|pvp)$/i.test(g.mode))return 'unknown';
  if(u.swal>0||u.kb)return fail('stun');
  if(u.cds[id]>1e-7||khBurstLeft(g,u))return fail('cd');
  // 换天赋不能绕开冷却。时间不占公共冷却，读条和已排队的普通技能都不打断。
  const cd=Math.max(0,khOrFold(g,u,'cd',SK[id].cd,id));for(const [key] of KH_BURST[u.cls])u.cds[key]=cd;
  const a=(u===g.player?g:u).khBurst={id,owner:u.id,until:g.t+khOrFold(g,u,'dur',SK[id].dur,id),next:g.t+2,hits:0,sum:0};
  const reset={pl_verdict:'pl_judge',p_sanctuary:'p_ward',m_winter:'m_ice',h_pack:'h_bite',h_gale:'h_quick',r_ambush:'r_step'}[id];
  if(reset && u.sk.includes(reset))u.cds[reset]=0;
  if(id==='w_break')gainRes(u,60);
  if(id==='r_phases')gainRes(u,u.resMax);
  if(id==='wl_king')khWlKing(g,u);
  if(u.wl)khV2Call(g,u,'burst');
  if(id==='p_tide')khBurstWave(g,u,a);
  if(id==='m_winter'&&(u===g.player||khPartyUnit(g,u))){const p=khPath(g,u);if(p?.d.id==='m_ice')khArcIce(g,u,p,KH_ICE.burst)}
  if(u===g.player && g.khDuty)khRaidActive(g);
  ev(g,{k:'khBurst',u:u.id,id});
  return 'ok';
}
function khBurstTick(g,manual){
  const u=g.player;
  // 每秒检查一次被动。与组队中的同职业共享增益，续期不叠加，不打断读条。
  if(g.tick%30===1 || !g.tick){
    for(const member of g.party){
      const id=CLS[member.cls]?.buff;
      if(id && member.alive && member.lv>=SK[id].lv && !(member.stun>0||member.swal>0||member.dash) &&
         !(g.pb[id]>30))g.pb[id]=PB_DUR;
    }
  }
  for(const member of g.party){
    const owner=member===u?g:member, a=owner.khBurst;
    if(!a)continue;
    if(!khBurstLeft(g,member))owner.khBurst=null;
    else if(a.id==='p_tide' && g.t>=a.next-1e-7){a.next+=2;khBurstWave(g,member,a)}
  }
  // 基础自动只补普通技能，绝不代按爆发。组队副本在 botAct 中统一选择爆发时机。
  const id=u.sk[SK_SLOTS];
  if(!manual && !g.raid && !khPveParty(g) && !g.khBurst && u.alive && SK[id]?.burst && !(u.cds[id]>1e-7) && !ksPullHoldDps(g,u) &&
     g.units.some(e=>e.team===1 && e.alive && e.combat && !e.reset && !e.fly && !(e.down>0)))castSk(g,u,id);
}
function khBurstCast(g,u,id,t,ct){
  const key=khBurstKey(g,u);
  if((key==='pl_beacon' && id==='pl_light') ||
     (key==='m_winter' && u!==g.player && !khPartyUnit(g,u) && id==='m_bolt' && t && hasBuff(t,'chill')))return 0;
  if(id==='h_aim'){
    if(key==='h_focus')return ct*.6;
    if(key==='h_gale' && (u.mx||u.my))return 0;
  }
  return ct;
}
function khBurstAfter(g,u,id,t){
  switch(khBurstKey(g,u)){
    case 'pl_verdict':
      if(id==='pl_judge' && u.cds[id]>0)u.cds[id]*=.5;
      break;
    case 'p_sanctuary':
      if(id==='p_ward' && u.cds[id]>2)u.cds[id]=2;
      break;
    case 'm_winter':
      if(id==='m_ice' && u.cds[id]>1 && u!==g.player && !khPartyUnit(g,u))u.cds[id]=1;
      break;
    case 'h_gale':
      if(id==='h_quick' && u.cds[id]>1)u.cds[id]=1;
      break;
    case 'r_phases':
      if(id==='r_cut'||id==='r_stab')khComboAdd(g,u,1);
      if(id==='r_exec'){gainRes(u,30);u.cp=Math.max(2,u.cp||0)}
      break;
  }
}
function khBurstTaken(g,t){
  // 同时覆盖时只取最强一项，重复的团队光环不会乘算。
  let k=1;
  for(const u of g.party){
    switch(khBurstKey(g,u)){
    case 'w_fort':if(t===u)k=Math.min(k,.65);break;
    case 'pl_keep':k=Math.min(k,t===u?.7:dist(u,t)<=300?.8:1);break;
    case 'p_sanctuary':if(t.shield>0 && dist(u,t)<=300)k=Math.min(k,.8);break;
    }
  }
  return k;
}
function khBurstMul(g,u,t,o){
  switch(khBurstKey(g,u)){
    case 'w_break':return 1+.1*(hasBuff(t,'sunder',u.id)?.n||0);
    case 'p_eclipse':return o.khPeriodic==='sear'||o.khPeriodic==='drain'?1.7:1.2;
    case 'h_focus':return o.khFrom==='h_aim'?dist(u,t)>240?1.65:1.25:1;
    case 'h_pack':return u.pet?.tid===t.id?1.4:1;
    case 'h_gale':{const w=u.moving||u.mx||u.my;return khPvpG(g)?w?1.4:1:w?1.3:1.25}
    case 'r_ambush':return o.melee?behind(u,t)?1.6:1.15:1;
    case 'r_venom':
      if(o.khPoison)return 2;
      if(o.melee && hasBuff(t,'poison',u.id))return 1.25;
  }
  return 1;
}
// 每次命中累加到四个即将到期的伤害桶，重复施法不会冲掉上一发的尾跳。
// 只取目标实际损失的血量，后续不再重复吃增伤或暴击，也不回馈焰心、橙装或余火。
function khIgniteAdd(t,u,d){
  const b=hasBuff(t,'khIgnite',u.id)||addBuff(t,'khIgnite',4,{by:u.id,acc:0,pool:0,parts:[0,0,0,0]});
  b.lsk='m_ignite'; b.t=4-b.acc;
  const n=Math.round(d*.4);
  b.pool+=n;
  for(let i=0;i<4;i++)b.parts[i]+=Math.floor(n/4)+(i<n%4?1:0);
}
function khIgniteTick(g,t,b,dt){
  const u=g.byId[b.by];
  if(!u?.alive || t.reset || !t.combat){b.t=0;return}
  b.acc+=dt;
  if(b.acc+1e-7<1)return;
  b.acc-=1;
  const d=b.parts.shift();b.parts.push(0);b.pool-=d;
  if(!b.pool)b.t=0;
  if(d>0)dealDmg(g,u,t,d,{raw:1,khEcho:1,khExtra:1,nocrit:1,khPeriodic:'khIgnite'});
}
function khBurstThunder(g,u,t,d){
  const ids=[t.id];
  for(const e of g.units){
    if(ids.length>=3)break;
    if(e!==t && e.team===1 && e.alive && e.combat && !e.reset && !e.fly && dist(e,t)-e.r<=200)ids.push(e.id);
  }
  ev(g,{k:'chain',u:u.id,ids});
  for(const id of ids){
    const e=g.byId[id];
    if(e?.alive && e.combat)dealDmg(g,u,e,e===t?d:d*.5,{raw:1,khEcho:1,khExtra:1,nocrit:1});
  }
}
function khBurstHit(g,u,t,d,crit,o){
  if(!(d>0)||o.khEcho||o.khExtra||!u?.alive||t.team!==1)return;
  const a=khBurstState(g,u),key=khBurstKey(g,u);
  if(key==='w_riot' && crit)gainRes(u,8);
  if(key==='p_eclipse')khBurstHeal(g,u,a,khHolyLow(g,u),d*.2);
  if(!t.alive||t.hp<=0||t.reset||t.down>0||t.m7down||o.khPeriodic)return;
  if(key==='r_venom' && o.melee){
    const b=hasBuff(t,'poison',u.id);if(b)b.t=Math.min(18,b.t+1);
  }
  if(key==='m_ignite')khIgniteAdd(t,u,d);
  if(key==='m_overload'){
    a.sum+=d;
    if(++a.hits<3)return;
    const amount=a.sum*.4;
    a.sum=0;a.hits=0;
    if(g.led)ledRun(g,u,a.id,khBurstThunder,null,[g,u,t,amount],0);
    else khBurstThunder(g,u,t,amount);
  }
}

// 接入自动战斗的正常出手点，打断和机制优先。只观察此刻的战况，不读取后续招式表。
function khBotBurst(g,u,t,still){
  if(g.kind!=='dungeon'||(u.kind!=='bot'&&!khPartyAuto(g,u))||!t?.alive||!t.combat||t.reset||t.team!==1)return;
  const id=u.sk[SK_SLOTS];
  if(!SK[id]?.burst||u.cds[id]>0||u.stun>0||u.swal>0||u.dash||u.kb)return;
  const boss=g.boss?.alive && g.boss.combat?g.boss:t;
  const xp=khPartyFamiliarity(g,u), skill=xp/KH_MASTERY_CAP;
  const role=roleOf(u), hp=u.hp/u.hpMax;
  if(g.khOrder&&khOrderBurst(g,u,t,id,still))return;
  // 五人本也能在精英战和小怪群使用。团本保留给首领战。
  if(g.raid && boss.kind!=='boss' && !g.khDuty)return;
  const elapsed=g.t-(boss.combatT??g.t);
  const urgent=boss.hp/boss.hpMax<.12 || boss.enr;
  const danger=g.ks && ((boss.ksRage&&ksKnow(g,u,'xingtian')>=10)||
    (g.ks.fire && ksKnow(g,u,'bifang')>=12));
  if(role==='heal'){
    let low=1,hurt=0,deficit=0;
    for(const p of g.party)if(p.alive && dist(u,p)<=HEAL_RANGE){
      const h=p.hp/p.hpMax;
      low=Math.min(low,h);deficit+=1-h;
      if(h<.85)hurt++;
    }
    // 新手习惯等到有人残血。熟手能从多人同时掉血识别压力。
    if(low>.32+.22*skill && !(hurt>=2 && deficit>=1.85-1.1*skill) &&
       !(xp>=9 && urgent && hurt>=2) && !(danger && hurt>=2 && low<.72))return;
  }else if(role==='tank'){
    const active=boss.target===u.id || g.tank===u;
    if(hp>.4+.27*skill && !(xp>=7 && active && boss.bc && hp<.85) &&
       !(xp>=10 && active && urgent && hp<.9) && !(danger && active && hp<.8))return;
    if(xp>=7 && hp>.35 && (hasBuff(u,'wall')||hasBuff(u,'immune')))return;
  }else{
    if(t.fly||t.down>0||t.m7down||t.def?.sunk||ksPullHoldDps(g,u))return;
    const melee=CLS[u.cls].auto?.melee;
    if(dist(u,t)-t.r-u.r>(melee?70:460))return;
    if(xp>=4 && !urgent && ((t.guardK>0 && t.guardK<1) || g.r3?.inhale || g.r3?.dance))return;
    if(xp>=7 && !urgent && !still && (u.cls==='mage'||id==='h_focus'))return;
    if(xp>=9 && !urgent && elapsed<5 && id==='r_ambush' && !behind(u,t))return;
    const plan=g.ks?ksBurstPlan(g,u,t):0;
    if(!urgent && plan<0)return;
    // 聚怪已经花过时间。新接战目标不再重新等起手，仍尊重上面的词缀留招和距离检查。
    if(!urgent && !plan && !(xp>=6 && t.vulnT>0) && elapsed<3.8-3.5*skill && !(g.tw && ksPullPacked(g)))return;
  }
  castSk(g,u,id);
}

/* 装等越高，技能伤害和治疗越高。套装减半、橙武封存省下的那一截补在这里，三个团本各档的整队输出跟原来持平。
   玩家与五人本队友从 43 起每一点装等多 1.6%。十人队友保留从 49 起每点多 1.85% 的原有曲线。
   只在野外和副本里算，竞技场、战场不算，面板上的强度也不变。 */
const KH_GEAR_K={me:[43,.016],bot:[49,.0185]};
const khGearK=(il,who='me')=>1+Math.max(0,(il||0)-KH_GEAR_K[who][0])*KH_GEAR_K[who][1];
const khPveK=(g,il)=>g.kind==='field'||g.kind==='dungeon'?khGearK(il):1;
// 十人团本的固定装备基准。普通同档六件与常见散件仍按原有强度开荒。
// 高一代的套装与本代英雄装装等接近，按已激活的跨代套装件数补足差距。
const KH_RAID_GEAR={youdu:[1,49],tianqing:[2,53],night:[3,57]};
function khRaidGrowth(id,il,counts,core=0,common=0){
  const ref=KH_RAID_GEAR[id];
  if(!ref||!(il>ref[1]))return {power:1,taken:1};
  const gap=il-ref[1];
  let pieces=0;
  for(let t=ref[0]+1;t<=3;t++)if(counts?.[t]>=2)pieces+=counts[t]*(t-ref[0]);
  const pair=Math.min(3,core,common);
  const extra=.04*gap+.036*Math.max(0,gap-4)+Math.min(1,gap/3)*(.027*pieces+.055*pair);
  return {power:1+Math.min(1.25,extra),taken:1-Math.min(.45,.52*extra)};
}
// 仅在创建、换装或重绑队员时，从未加成的战斗强度计算。转伤和按实伤派生的伤害不再乘。
function khRaidEquip(u,il){
  const f=u.flags||{},k=khRaidGrowth(u.khRaidId,il,f.khSuC,f.khOrT,f.khOrComT);
  u.pow*=k.power;
  u.khRaidPower=k.power;
  u.khRaidTaken=k.taken;
}
/* 装备面板和战斗共用一份换算。只在角色变化时汇总，不在帧循环中查装备表。 */
function khMainName(cls,role){
  if(role==='heal'||cls==='priest'||cls==='mage')return '智力';
  return cls==='rogue'||cls==='hunter'?'敏捷':'力量'
}
// 存档仍只记装备 ID。按原始点数换算一次，旧装备和新掉落同样生效。
const KH_GAINS={
  crit:.0015,haste:.0015,mastery:.0016,vers:.0012,
  dodge:.001,parry:.001,block:.0021,leech:.0007,mana:.0018,pen:.0012
};
// 每项先合计全身装备点数。仅对该项原始加成的前 10%、随后 10% 分段增加收益。
// 基础暴击、天赋、套装奖励、稀有特效和队伍增益不参与分段。
const KH_SCALED_RATINGS=new Set(['crit','haste','mastery','vers','mana','pen']);
function khRatingGain(key,points){
  const raw=(points||0)*KH_GAINS[key];
  if(!KH_SCALED_RATINGS.has(key))return raw;
  const x=Math.abs(raw);
  return Math.sign(raw)*(x+.30*Math.min(.10,x)+.15*Math.min(.10,Math.max(0,x-.10)))
}
const khStatPct=value=>Math.sign(value||0)*Math.round(Math.abs(value||0)*10000+1e-8)/100+'%';
function khRatingLabel(key,points,change=khRatingGain(key,points)){
  const sign=points>0?'+':'';
  return KH_GREEN_N[key]+' '+sign+points+'（'+sign+khStatPct(change)+'）'
}
function khMastery(cls,role){
  if(role==='tank')return ['坚守','减免等量的物理伤害，并提高仇恨'];
  if(role==='heal')return ['回春','提高直接治疗与持续治疗量'];
  switch(cls){
    case 'warrior':return ['破阵','提高近战伤害'];
    case 'paladin':return ['圣火','提高非物理伤害'];
    case 'hunter':return ['鹰眼','提高物理伤害，包括契兽扑咬'];
    case 'rogue':return ['伏击','对自己下毒的目标提高伤害'];
    case 'priest':return ['蚀魂','提高非物理伤害'];
    default:return ['聚灵','提高法术伤害']
  }
}
function khApplyStats(ch,o,baseArmor,rating,armor){
  const cls=ch.cls,role=o.role,primaryName=khMainName(cls,role),[masterName,masterDesc]=khMastery(cls,role);
  const sec=o.sec={primaryName,primary:o.power,masterName,masterDesc,rating,armor};
  // 装备护甲收益随等级递减。种族、天赋的固定百分点另加，沿用原本的物理减伤上限。
  o.armor=Math.min(.6,baseArmor+armor/(armor+1200+20*ch.lv));
  for(const key in KH_GAINS)sec[key]=khRatingGain(key,rating[key]);
  o.crit+=sec.crit;
  o.dmgP*=1+sec.vers;
  sec.heal=(1+sec.vers)*(role==='heal'?1+sec.mastery:1);
  const baseHeal=o.healP;
  o.healP*=sec.heal;
  if(role==='tank')o.thrK+=sec.mastery;
  if(CLS[cls].res.n==='法力')o.regenK+=sec.mana;
  sec.speed=1/(1+sec.haste);
  sec.taken=1-sec.vers*.5;
  sec.phys=role==='tank'?1-sec.mastery:1;
  const w=ITEM[ch.eq.weapon];
  if(w?.wspd&&mayEquip(ch,w))sec.weapon={min:w.wmin,max:w.wmax,iv:w.wspd};
  khRelicEffects(ch,o);
  sec.heal=o.healP/baseHeal;
  khLegendEquip(ch,o);
  khOrangeEquip(ch,o);
  sec.crit=o.crit
}
function khAttackMultiplier(u,tg,o){
  const s=u.sec;
  let k=o.phys?1+s.pen:1;
  if(u.role!=='dps'||!s.mastery)return k;
  switch(u.cls){
    case 'warrior':return o.melee?k*(1+s.mastery):k;
    case 'hunter':return o.phys?k*(1+s.mastery):k;
    case 'rogue':return hasBuff(tg,'poison',u.id)?k*(1+s.mastery):k;
    default:return o.phys?k:k*(1+s.mastery)
  }
}
// 同一次近战只掷一次，招架、闪避和格挡互斥。范围机制、点名和持续伤害不能被躲掉。
// 五人本按实穿装备判定，其他场景保留原来的折算。
const KH_SU_GUARD={taken:1,phys:1,dodge:0,parry:0,block:0};
function khGuard(g,src,tg,d,o){
  const s=tg.sec||KH_SU_GUARD;
  d*=s.taken;
  if(o.phys)d*=s.phys;
  if(!o.melee||o.av||!src||src===tg||!(s.dodge+s.parry+s.block))return d;
  const r=g.rnd();
  if(r<s.dodge+s.parry){
    if(r>=s.dodge&&tg.cls==='warrior')khSuBlocked(g,tg);
    ev(g,{k:'miss',t:tg.id,khGuard:r<s.dodge?'dodge':'parry'});
    return 0
  }
  if(r<s.dodge+s.parry+s.block){
    if((tg===g.player||khPartyUnit(g,tg)||tg.flags?.khSu2||tg.flags?.khSu6)&&tg.cls==='warrior'&&!o.khReflected&&d>0)khFrontBlock(g,tg,src);
    if(tg.flags?.khLegend==='warrior')khLegendBlock(g,tg,src);
    return d*.65
  }
  return d
}
function khLeech(g,src,d){
  if(!src.alive||src.hp>=src.hpMax||d*src.sec.leech<.5)return;
  healU(g,src,src,d*src.sec.leech,1)
}
function khItemLines(it,ch){
  if(!it)return '';
  if(!it.khForm&&it.khSuitTi==null)it=khGearView(it,ch);
  const cls=it.setCls||((ch&&canUse(ch.cls,it))?ch.cls:null);
  const ti=it.khSuitTi??it.formTi;
  const role=ti!=null?(TREE[cls][ti].role||CLS[cls]?.role):ch&&ch.cls===cls&&ch.tal?roleOfChar(ch):CLS[cls]?.role;
  const primary=cls?khMainName(cls,role):it.at==='plate'?'力量':it.at==='leather'?'敏捷':it.at==='cloth'?'智力':'主属性';
  const main=[];
  if(it.wspd)main.push('伤害 '+it.wmin+'–'+it.wmax,'速度 '+it.wspd.toFixed(2),'秒伤 '+((it.wmin+it.wmax)/2/it.wspd).toFixed(1));
  if(it.pow)main.push(primary+' +'+it.pow);
  if(it.sta)main.push('耐力 +'+it.sta);
  if(it.arm)main.push('护甲 +'+it.arm);
  const green=Object.entries(it.green||{}).filter(x=>x[1]>0).map(([k,v])=>
    '<span style="white-space:nowrap">'+khRatingLabel(k,v)+'</span>');
  return '<span style="color:#eeeae1">'+main.join('　')+'</span>'+(green.length?'　<span class="ok">单件　'+green.join('　')+'</span>':'')
}
function khStatSheet(ch){
  const st=charStats(ch),s=st.sec,pct=khStatPct,mp=CLS[ch.cls].res.n==='法力';
  const help={
    crit:'总暴击率 '+pct(st.crit)+'，攻击和直接治疗可暴击',
    haste:'提高普攻与施法速度，缩短公共冷却',
    mastery:s.masterName+' · '+s.masterDesc,
    vers:'提高伤害与治疗，减免 '+pct(s.vers*.5)+' 所受伤害',
    dodge:'躲开近战攻击',parry:'招架近战攻击，免受伤害',block:'格挡近战攻击，减免 35% 伤害',
    leech:'按实际伤害恢复生命',mana:mp?'提高法力回复速度':'当前职业不使用法力',pen:'提高物理伤害'
  };
  const rows=Object.keys(KH_GREEN_N).filter(k=>s[k]||['crit','haste','mastery','vers'].includes(k)).map(k=>
    '<div style="display:grid;grid-template-columns:48px 60px 70px auto;border-bottom:1px solid #41372c;padding:4px 0;align-items:center">'+
    '<b>'+KH_GREEN_N[k]+'</b><span class="dim">+'+(s.rating[k]||0)+'</span><b class="ok">'+pct(khRatingGain(k,s.rating[k]))+'</b><span style="color:#bbb197">'+help[k]+'</span></div>');
  const w=s.weapon,gearK=Math.round((khGearK(st.il)-1)*100);
  let weapon='';
  if(w)weapon=CLS[ch.cls].auto?'普攻间隔 '+(w.iv*s.speed).toFixed(2)+' 秒　基础伤害 '+w.min+'–'+w.max:'法师靠法术攻击，法杖提供属性，无普攻';
  return '<div style="width:520px;max-width:100%;font-size:12px;line-height:1.45;text-align:left">'+
    '<div class="gold" style="margin-bottom:4px">'+s.primaryName+' '+st.power+'　耐力 '+st.sta+'　护甲 '+s.armor+'　物理减伤 '+pct(st.armor)+'</div>'+
    '<div style="color:#cdbfa7">'+weapon+(weapon?'　':'')+'公共冷却 '+(GCD*s.speed).toFixed(2)+' 秒</div>'+
    (gearK>0?'<div class="ok">装等 '+st.il+'：伤害、治疗、护盾再 +'+gearK+'%（野外和副本）</div>':'')+
    '<div class="dim" style="display:grid;grid-template-columns:48px 60px 70px auto;margin-top:9px"><span>属性</span><span>装备点</span><span>绿字加成</span><span>效果</span></div>'+rows.join('')+
    '<div class="dim" style="margin-top:7px">暴击、急速、精通、全能、回蓝、破甲分别按全身点数换算。基础加成前 10% 多得 30%，接下来的 10% 多得 15%，超出部分照常计算。换装时请看对比差值。</div></div>'
}


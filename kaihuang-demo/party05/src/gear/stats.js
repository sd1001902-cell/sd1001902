/* 装备面板和战斗共用一份换算。只在角色变化时汇总，不在帧循环中查装备表。 */
function khMainName(cls,role){
  if(role==='heal'||cls==='priest'||cls==='mage')return '智力';
  return cls==='rogue'||cls==='hunter'?'敏捷':'力量'
}
const KH_GAINS={crit:.001,haste:.001,mastery:.001,vers:.0007,dodge:.00075,parry:.00075,block:.002,leech:.0006,mana:.0016,pen:.001};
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
  for(const key in KH_GAINS)sec[key]=(rating[key]||0)*KH_GAINS[key];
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
function khGuard(g,src,tg,d,o){
  const s=tg.sec;
  d*=s.taken;
  if(o.phys)d*=s.phys;
  if(!o.melee||o.av||!src||src===tg||!(s.dodge+s.parry+s.block))return d;
  const r=g.rnd();
  if(r<s.dodge+s.parry){
    ev(g,{k:'miss',t:tg.id,khGuard:r<s.dodge?'dodge':'parry'});
    return 0
  }
  if(r<s.dodge+s.parry+s.block){
    if(tg===g.player&&tg.cls==='warrior'&&!o.khReflected&&d>0)khFrontBlock(g,tg,src);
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
  const cls=it.setCls||((ch&&canUse(ch.cls,it))?ch.cls:null);
  const role=ch&&ch.cls===cls&&ch.tal?roleOfChar(ch):CLS[cls]?.role;
  const primary=cls?khMainName(cls,role):it.at==='plate'?'力量':it.at==='leather'?'敏捷':it.at==='cloth'?'智力':'主属性';
  const main=[];
  if(it.wspd)main.push('伤害 '+it.wmin+'–'+it.wmax,'速度 '+it.wspd.toFixed(2),'秒伤 '+((it.wmin+it.wmax)/2/it.wspd).toFixed(1));
  if(it.pow)main.push(primary+' +'+it.pow);
  if(it.sta)main.push('耐力 +'+it.sta);
  if(it.arm)main.push('护甲 +'+it.arm);
  const green=Object.entries(it.green||{}).filter(x=>x[1]>0).map(([k,v])=>KH_GREEN_N[k]+' +'+v);
  return '<span style="color:#eeeae1">'+main.join('　')+'</span>'+(green.length?'　<span class="ok">'+green.join('　')+'</span>':'')
}
function khStatSheet(ch){
  const st=charStats(ch),s=st.sec,pct=x=>+(100*x).toFixed(2)+'%',mp=CLS[ch.cls].res.n==='法力';
  const help={
    crit:'攻击和直接治疗可暴击，包含种族、天赋及装备加成',
    haste:'提高普攻与施法速度，缩短公共冷却',
    mastery:s.masterName+' · '+s.masterDesc,
    vers:'提高伤害与治疗，减免 '+pct(s.vers*.5)+' 所受伤害',
    dodge:'躲开近战攻击',parry:'招架近战攻击，免受伤害',block:'格挡近战攻击，减免 35% 伤害',
    leech:'按实际伤害恢复生命',mana:mp?'提高法力回复速度':'当前职业不使用法力',pen:'提高物理伤害'
  };
  const rows=Object.keys(KH_GREEN_N).filter(k=>s[k]||['crit','haste','mastery','vers'].includes(k)).map(k=>
    '<div style="display:grid;grid-template-columns:48px 60px 70px auto;border-bottom:1px solid #41372c;padding:4px 0;align-items:center">'+
    '<b>'+KH_GREEN_N[k]+'</b><span class="dim">+'+(s.rating[k]||0)+'</span><b class="ok">'+pct(s[k])+'</b><span style="color:#bbb197">'+help[k]+'</span></div>');
  const w=s.weapon;
  let weapon='';
  if(w)weapon=CLS[ch.cls].auto?'普攻间隔 '+(w.iv*s.speed).toFixed(2)+' 秒　基础伤害 '+w.min+'–'+w.max:'法师靠法术攻击，法杖提供属性，无普攻';
  return '<div style="width:520px;max-width:100%;font-size:12px;line-height:1.45;text-align:left">'+
    '<div class="gold" style="margin-bottom:4px">'+s.primaryName+' '+st.power+'　耐力 '+st.sta+'　护甲 '+s.armor+'　物理减伤 '+pct(st.armor)+'</div>'+
    '<div style="color:#cdbfa7">'+weapon+(weapon?'　':'')+'公共冷却 '+(GCD*s.speed).toFixed(2)+' 秒</div>'+
    '<div class="dim" style="display:grid;grid-template-columns:48px 60px 70px auto;margin-top:9px"><span>属性</span><span>装备点</span><span>生效值</span><span>效果</span></div>'+rows.join('')+'</div>'
}


// 装等仅作装备信息。实战只取真实属性，不按装等、跨代件数或橙装组合再乘倍率。
/* 装备面板和战斗共用一份换算。只在角色变化时汇总，不在帧循环中查装备表。 */
function khMainName(cls,role){
  if(role==='heal'||cls==='priest'||cls==='mage'||cls==='warlock')return '智力';
  return cls==='rogue'||cls==='hunter'?'敏捷':'力量'
}
// 绿字品质跟随实物的两条属性顺序。换主修可改变属性名，不能重掷或交换两条品质。
function khGearDual(it){
  const green=it?.khRolledGreen||it?.green;
  if(!green)return false;
  const keys=Object.keys(green);
  return keys.length===2&&keys.every(k=>Object.hasOwn(KH_GREEN_N,k)&&green[k]>0)
}
function khGearCanRoll(ch,piece){
  const it=piece&&ITEM[piece.id];
  return it?.q>=2&&khGearDual(it)
}
function khGearGreens(it,piece){
  // 允许用已经换算过的展示物预览另一组候选，始终从该形态的原值开始。
  if(it?.khRolledGreen)it=khGearView(ITEM[it.id],null,it.khSuitTi??it.formTi);
  const green={...it?.green};
  if(!khGearDual(it)||!Array.isArray(piece?.roll))return green;
  let i=0;
  for(const k in green){
    const pct=piece.roll[i++];
    if(Number.isInteger(pct)&&pct>=60&&pct<=100)green[k]=Math.round(green[k]*pct/90)
  }
  return green
}
function khGearPieceView(ch,piece,preview){
  if(!piece||!Object.hasOwn(ITEM,piece.id))return null;
  const it=khGearView(ITEM[piece.id],ch,preview);
  const khRolledGreen=khGearGreens(it,piece),green=piece.dur===0?{}:khRolledGreen;
  // 只清空本件的生效点数，保留显示点数、白字、武器、套装与特效。绝不写入 ITEM 或形态缓存。
  return {...it,green,crit:(green.crit||0)/10,khRolledGreen,khDur:piece.dur,khRoll:piece.roll?.slice()}
}
// 全身各项先累加每件装备已经四舍五入的点数，再换算战斗收益。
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
function khItemLines(it,ch,piece){
  if(!it)return '';
  if(piece&&piece.id===it.id)it=khGearPieceView(ch,piece,it.khSuitTi??it.formTi)||it;
  else if(!it.khRolledGreen&&!it.khForm&&it.khSuitTi==null)it=khGearView(it,ch);
  const cls=it.setCls||((ch&&canUse(ch.cls,it))?ch.cls:null);
  const ti=it.khSuitTi??it.formTi;
  const role=ti!=null?(TREE[cls][ti].role||CLS[cls]?.role):ch&&ch.cls===cls&&ch.tal?roleOfChar(ch):CLS[cls]?.role;
  const primary=cls?khMainName(cls,role):it.at==='plate'?'力量':it.at==='leather'?'敏捷':it.at==='cloth'?'智力':'主属性';
  const main=[];
  if(it.wspd)main.push('伤害 '+it.wmin+'–'+it.wmax,'速度 '+it.wspd.toFixed(2),'秒伤 '+((it.wmin+it.wmax)/2/it.wspd).toFixed(1));
  if(it.pow)main.push(primary+' +'+it.pow);
  if(it.sta)main.push('耐力 +'+it.sta);
  if(it.arm)main.push('护甲 +'+it.arm);
  const broken=it.khDur===0,roll=khGearDual(it)&&it.khRoll;
  const green=Object.entries(it.khRolledGreen||it.green||{}).filter(x=>x[1]>0).map(([k,v],i)=>{
    const label=broken?KH_GREEN_N[k]+' +'+v:khRatingLabel(k,v);
    return '<span style="white-space:nowrap">'+label+(Number.isInteger(roll?.[i])?' · '+roll[i]+'%':'')+'</span>'
  });
  const status=broken?'<span class="dim">耐久为零，绿字暂停':'<span class="ok">单件';
  return '<span style="color:#eeeae1">'+main.join('　')+'</span>'+(green.length?'　'+status+'　'+green.join('　')+'</span>':'')
}
function khStatSheet(ch){
  const st=charStats(ch),s=st.sec,pct=khStatPct,mp=CLS[ch.cls].res.n==='法力';
  const help={
    crit:'总暴击率 '+pct(st.crit)+'，攻击和直接治疗可暴击',
    haste:ch.cls==='warlock'?khWlTi(ch)?'异兽攻击和施法更快，缩短公共冷却':'咒跳得更快，抽魂更快，缩短公共冷却':'提高普攻与施法速度，缩短公共冷却',
    mastery:s.masterName+' · '+s.masterDesc,
    vers:'提高伤害与治疗，减免 '+pct(s.vers*.5)+' 所受伤害',
    dodge:'躲开近战攻击',parry:'招架近战攻击，免受伤害',block:'格挡近战攻击，减免 35% 伤害',
    leech:'按实际伤害恢复生命',mana:mp?'提高法力回复速度':'当前职业不使用法力',pen:'提高物理伤害'
  };
  // 横条只表示各项之间的高低，满格按 40% 算。
  const rows=Object.keys(KH_GREEN_N).filter(k=>s[k]||['crit','haste','mastery','vers'].includes(k)).map(k=>{
    const gain=khRatingGain(k,s.rating[k]);
    return '<div class="khStatRow"><b>'+KH_GREEN_N[k]+'</b><i><u style="width:'+Math.min(100,gain*250).toFixed(0)+'%"></u></i><b class="ok">'+pct(gain)+'</b><span>+'+(s.rating[k]||0)+'</span><em>'+help[k]+'</em></div>'
  });
  const w=s.weapon;
  let weapon='';
  if(w)weapon=CLS[ch.cls].auto?'普攻间隔 '+(w.iv*s.speed).toFixed(2)+' 秒　基础伤害 '+w.min+'–'+w.max:clsN(ch.cls)+(ch.cls==='warlock'?'靠诅咒和异兽攻击':'靠法术攻击')+'，法杖提供属性，无普攻';
  const cell=(name,value)=>'<span>'+name+'<b>'+value+'</b></span>';
  return khPlateBeside({bg:'stage',look:ch===CH?KhPlate.me():'',cap:clsN(ch.cls)+(khSpec(ch)?' · '+TREE[ch.cls][khSpec(ch).ti].n:'')},
    '<div class="khStatMain">'+cell(s.primaryName,st.power)+cell('耐力',st.sta)+cell('护甲',s.armor)+cell('物理减伤',pct(st.armor))+'</div>'+
    '<div class="khStatLine">'+weapon+(weapon?'　':'')+'公共冷却 '+(GCD*s.speed).toFixed(2)+' 秒</div>'+
    '<div class="ktSilk khStatRows"><div class="khStatRow khStatHead"><span>属性</span><span>绿字加成</span><span>装备点</span><em>效果</em></div>'+rows.join('')+'</div>'+
    '<div class="khStatLine khStatNote">暴击、急速、精通、全能、回蓝、破甲分别按全身点数换算。基础加成前 10% 多得 30%，接下来的 10% 多得 15%，超出部分照常计算。换装时请看对比差值。</div>')
}


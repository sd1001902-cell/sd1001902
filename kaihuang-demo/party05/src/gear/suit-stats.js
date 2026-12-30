// 每行依次对应三棵天赋树。按部位取两条副属性，所有阶位共享偏好，点数沿用该物品实际掉落数值。
const KH_SUIT_PREF={
  warrior:['block mastery vers parry','pen crit mastery haste','crit haste pen mastery'],
  paladin:['mastery block vers parry','haste mastery mana crit','crit mastery haste vers'],
  hunter:['crit pen mastery haste','mastery crit haste pen','haste vers crit pen'],
  rogue:['crit pen haste vers','mastery haste crit vers','haste crit pen mastery'],
  priest:['mastery mana haste crit','haste mastery vers mana','mastery haste crit vers'],
  mage:['crit mastery haste vers','mastery haste crit vers','haste crit mastery vers'],
  warlock:['mastery vers crit haste','mastery haste vers crit']
};
const KH_SUIT_PAIR={head:[1,0],shoulder:[1,2],chest:[0,2],hands:[1,3],legs:[0,3],feet:[2,0]};
const KH_SUIT_VIEWS=new WeakMap();
function khSuitFormView(it,ti){
  if(!it?.setTier||!Number.isInteger(ti))return it;
  const src=ITEM[it.id]||it,pref=KH_SUIT_PREF[src.setCls]?.[ti],pair=KH_SUIT_PAIR[src.slot];
  if(!pref||!pair)return src;
  let views=KH_SUIT_VIEWS.get(src);
  if(!views){views=[];KH_SUIT_VIEWS.set(src,views)}
  if(views[ti])return views[ti];
  const keys=pref.split(' '),affix=pair.map(i=>keys[i]),pts=Object.values(src.green);
  const green={[affix[0]]:pts[0],[affix[1]]:pts[1]};
  return views[ti]={...src,khSuitTi:ti,affix,green,crit:(green.crit||0)/10}
}
// 玩家优先采用生效中的主修。未成型时按最高投入选择，平分与未投入按树序。
// 战斗单位与队友的实际分支从相应单位读取，不借用当前登录角色。
function khSuitTree(ch,cls){
  if(!ch||ch.cls!==cls)return 0;
  const ti=ch.flags?.khBranch-1;
  if(Number.isInteger(ti)&&ti>=0&&ti<3)return ti;
  if(ch.tal){
    const main=khSpec(ch);
    if(main)return main.ti;
    const totals=TREE[cls].map((_,i)=>talSpent(ch,i));
    return totals.indexOf(Math.max(...totals))
  }
  if(Number.isInteger(ch.tree)&&TREE[cls]?.[ch.tree])return ch.tree;
  return Math.max(0,TREE[cls].findIndex(t=>(t.role||CLS[cls].role)===ch.role))
}
function khGearView(it,ch,preview){
  // 在详情、对比中重新预览套装或传说形态时沿用同件品质与耐久。
  if(it?.khRolledGreen&&(it.setTier||it.legend))
    return khGearPieceView(ch,{id:it.id,dur:it.khDur,roll:it.khRoll},preview);
  if(it?.setTier)return khSuitFormView(it,preview??khSuitTree(ch,it.setCls));
  if(!it?.legend)return it;
  return preview==null?khLegendView(it,ch):khLegendFormView(it,preview)
}

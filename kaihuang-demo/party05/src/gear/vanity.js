// 图鉴只记录装备的获得，外观方案只保存每个部位选中的物品和色卡。
// 缺省即沿用身上装备。卸下某件装备时暂不显示该部位的方案。
const KH_VANITY_SLOTS=['head','shoulder','back','chest','hands','legs','feet','weapon'];
const KH_DYES={
  dawn:{n:'曙金',c:'#e6ac51',dark:'#482854',trim:'#fff2af'},
  jade:  {n:'翡翠',c:'#379b82',dark:'#163d42',trim:'#eacb82'},
  indigo:{n:'靛青',c:'#4763a5',dark:'#23274f',trim:'#b9daed'},
  ice:   {n:'霜蓝',c:'#78b7d0',dark:'#365270',trim:'#dfeff6'},
  iris:  {n:'藤紫',c:'#9166ae',dark:'#402d61',trim:'#e9b3d7'},
  ember: {n:'朱砂',c:'#b4403d',dark:'#552338',trim:'#f1bd6d'},
  ochre: {n:'琥珀',c:'#c28a3c',dark:'#653a29',trim:'#ffe5a1'},
  ivory: {n:'月白',c:'#e6deca',dark:'#79778a',trim:'#bf914d'},
  ink:   {n:'玄墨',c:'#424259',dark:'#1d1e30',trim:'#b8a895'}
};
function khVanityCan(ch,slot,id){
  if(!ch||!Object.hasOwn(CLS,ch.cls)||!KH_VANITY_SLOTS.includes(slot)||
    typeof id!=='string'||!Object.hasOwn(ITEM,id))return false;
  const it=ITEM[id];
  return it.slot===slot&&mayEquip(ch,it)&&(
    ch.eq?.[slot]===id || (Array.isArray(ch.bag)&&ch.bag.includes(id)) ||
    !!(ch.khFinds&&Object.hasOwn(ch.khFinds,id)&&ch.khFinds[id]));
}
function khVanityOptions(ch,slot){
  if(!ch||!KH_VANITY_SLOTS.includes(slot))return [];
  const ids=new Set([ch.eq?.[slot],...(ch.bag||[]),...Object.keys(ch.khFinds||{})]);
  return [...ids].filter(id=>khVanityCan(ch,slot,id)).map(id=>ITEM[id])
    .sort((a,b)=>b.q-a.q||b.il-a.il||b.lv-a.lv);
}
function khVanityClean(ch,raw=ch?.vanity){
  if(!ch||!raw||typeof raw!=='object'||Array.isArray(raw))return;
  const out={};
  for(const slot of KH_VANITY_SLOTS){
    if(!Object.hasOwn(raw,slot))continue;
    const row=raw[slot];
    if(!row||typeof row!=='object'||Array.isArray(row))continue;
    const piece={};
    if(Object.hasOwn(row,'id')&&khVanityCan(ch,slot,row.id))piece.id=row.id;
    if(Object.hasOwn(row,'dye')&&typeof row.dye==='string'&&Object.hasOwn(KH_DYES,row.dye)&&(row.dye!=='dawn'||ch.khDawn))piece.dye=row.dye;
    if(piece.id||piece.dye)out[slot]=piece;
  }
  return Object.keys(out).length?out:undefined;
}
// 专属武器有独立的图鉴原画，保留其笔触和发光色。换回可染装备后恢复色卡。
function khVanityPalette(s){
  if(!s||s.legend)return false;
  return s.slot!=='weapon'||!s.u||s.id.startsWith('set3_');
}
function khVanityDyeable(ch,slot,draft=ch?.vanity){
  if(!ch?.eq?.[slot]||!KH_VANITY_SLOTS.includes(slot))return false;
  const id=draft?.[slot]?.id||ch.eq[slot];
  return khVanityCan(ch,slot,id)&&khVanityPalette(WEAR.spec(id,ch.cls,ch.fac));
}
function khVanityApply(ch,draft){
  if(!ch||!draft||typeof draft!=='object'||Array.isArray(draft))return false;
  const clean=khVanityClean(ch,draft);
  // 过期草稿不能抹掉已有方案。重置用 {}，单部位重置直接删掉相应字段。
  for(const [slot,row] of Object.entries(draft)){
    if(!KH_VANITY_SLOTS.includes(slot)||!row||typeof row!=='object'||Array.isArray(row))return false;
    if((row.id&&row.id!==clean?.[slot]?.id)||(row.dye&&row.dye!==clean?.[slot]?.dye))return false;
  }
  if(!clean){delete ch.vanity;return true}
  // 少数旧档尚未补齐实穿或背包记录。只有正式应用才补记，以免卖出后丢失资格。
  let legacy;
  for(const {id} of Object.values(clean))if(id&&!ch.khFinds?.[id]){
    if(!legacy)legacy={khFinds:{...ch.khFinds}};
    khRemember(legacy,id,{legacy:true});
  }
  if(legacy)ch.khFinds=legacy.khFinds;
  ch.vanity=clean;
  return true;
}
function khVanityLook(ch,draft=ch.vanity){
  const base=WEAR.look(ch.cls,ch.race,ch.fac,ch.eq,ch);
  const clean=khVanityClean(ch,draft);
  return clean?WEAR.vanity(base,ch.cls,ch.fac,clean,ch):base;
}
// 保存方案及战斗快照均按整体替换；同人换装、换方案时自然失效。
// 不把试穿组合写入常驻装备缓存，临时外观随 UI 和战斗快照释放。
const khVanityViews=new WeakMap();
function khVanityHero(u,eq){
  const fac=u.fac||'seal',base=WEAR.look(u.cls,u.race||'human',fac,eq,u);
  const draft=u.gear?.vanity||u.vanity;
  if(!draft||typeof draft!=='object')return base;
  const cached=khVanityViews.get(draft),form=khLegendView(ITEM[draft.weapon?.id],u)?.khForm;
  if(cached?.base===base&&cached.form===form)return cached.look;
  const clean=u.gear?.vanity||khVanityClean(u,draft);
  const look=clean?WEAR.vanity(base,u.cls,fac,clean,u):base;
  khVanityViews.set(draft,{base,form,look});
  return look;
}

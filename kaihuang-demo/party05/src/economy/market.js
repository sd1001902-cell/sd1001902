// 同档一个市场，角色与居民单独记账。行情只通过实际交割更新。
khEco.add('market',(()=>{
  const goods=Object.create(null);
  // 新单挂 12 小时。旧版已经在途的单、个人旧凭据，以及有人出价后的落槌时间仍按 30 分钟。
  const STEP=15*60000, LIFE=48*STEP, OLD_LIFE=2*STEP, SLOTS=8, BATCH=12, HISTORY=48;
/* @include economy/market/prices.js */
  const gathering={mine:'采矿',herb:'采药',skin:'剥皮',wood:'伐木',fish:'钓鱼'};
  // 三个原目录中 skill 和 job 的含义不同。统一只读筛选字段，保留原字段和库存接口。
  function marketRow(row,kind,jobKey,jobName){
    return Object.freeze({...row,marketPrice:row.legacy?row.price:(row.marketPrice??opening[row.id]??row.price),kind,jobKey,jobName,legacy:row.legacy===true,part:kind==='part'});
  }
  const materials=Object.values(khEco.catalog).map(row=>
    goods[row.id]=marketRow(row,'raw',row.skill,gathering[row.skill]));
  const products=[],plans=[],isPlan=item=>item.skill==='plan';
  // 完整目录负责旧库存、玩家寄售和历史订单。只有模拟摊位使用在产子集。
  let items=Object.freeze(materials.slice()),supplyGoods=[],supplySheets=[],portableGoods=[];
  function indexGoods(){
    items=Object.freeze(materials.concat(products,plans));
    supplyGoods=products.filter(row=>!row.legacy);
    portableGoods=supplyGoods.filter(g=>g.id==='repairkit3'||g.id==='repairbot4');
    supplySheets=plans.filter(row=>!row.legacy);
  }
  // 旧挂单和成交记录按每批 30 / 4 个编号反推开单时间，不能随目录大小变化。
  const OFFSET=200000000000,CRAFT_BATCH=30,PLAN_OFFSET=500000000000,PLAN_BATCH=4;
  function addCraft(rows){
    for(const row of rows){
      if(good(row.id))throw Error('重复商品 '+row.id);
      products.push(goods[row.id]=marketRow(row,row.part?'part':'made',row.skill,row.job));
      skills[row.skill]=row.job
    }
    indexGoods();
  }
  function addPlans(rows){
    const p=khEco.get('plans');
    if(!p?.count||!p.change||!Array.isArray(rows)||!rows.length)return false;
    // 先校验整批，避免重复或残缺目录占用部分商品号。只登记商品信息，数量归图纸模块。
    const seen=new Set();
    for(const r of rows){
      if(!r||!isPlan(r)||r.id!=='plan-'+r.recipe||!p.catalog?.[r.id]||good(r.id)||seen.has(r.id)||
         !int(r.tier,2,4)||!int(r.price,2,MAX_PRICE)||typeof r.icon!=='function')return false;
      seen.add(r.id);
    }
    for(const row of rows)plans.push(goods[row.id]=marketRow(row,'plan',row.job,goods[row.recipe]?.jobName||skills[row.job]||row.job));
    indexGoods();
    return true;
  }
  function quantity(d,id){
    if(isPlan(goods[id]))return khEco.get('plans')?.count(d,id)||0;
    return goods[id].job?d.gather.work?.stock[id]||0:d.mats[id]||0;
  }
  function change(d,id,n,ch=CH){
    if(isPlan(goods[id])){
      const p=khEco.get('plans');
      if(n>0&&quantity(d,id)+n+(p?.pending?.(ch,id)||0)>(p?.stockMax||9999))return false;
      return p?.change(d,id,n,ch)===true
    }
    return goods[id].job?khEco.get('craft').changeStock(d,id,n):khEco.change(d,id,n,ch);
  }
  const MAX_TIME=8640000000000000, MAX_PRICE=999999, MAX_QTY=99;
  const price=o=>o.second?Math.min(o.top,o.second+1):o.start;
  const minimum=o=>price(o)+(o.top?1:0);
  const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
  const good=id=>typeof id==='string'&&Object.hasOwn(goods,id);
/* @include economy/market/validate.js */
/* @include economy/market/shelf.js */
/* @include economy/market/residents.js */
/* @include economy/market/equipment.js */
/* @include economy/market/expeditions.js */
/* @include economy/market/exchange.js */
/* @include economy/market/match.js */
/* @include economy/market/world.js */
/* @include economy/market/auction.js */
/* @include economy/market/trade.js */
/* @include economy/market/style.js */
/* @include economy/market/gear-market.js */
/* @include economy/market/view.js */
  return {valid,open,trade,gearTrade,gearSnapshot,validGear,validGearSave:validOutfits,openGear,protectedResidents,addCraft,addPlans,base,fee,reference,available,snapshot,validWorld,canDelete,restoreView,
    resident,adjustResident,markCombat,aid,orders:(save=SAVE)=>copy(lots(save?.khMarket)),prepare,preparing,wants,wantAdd,wantCheck,transfer,dress,worldGear,career,instantParty,arrive,travelerKit,get items(){return items}};
})());

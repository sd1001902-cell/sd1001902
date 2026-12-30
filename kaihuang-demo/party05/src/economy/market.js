// 拍卖行只在打开、查价或交易时结算，不占用战斗帧。
khEco.add('market',(()=>{
  const goods=Object.assign(Object.create(null),khEco.catalog),materials=Object.values(goods),items=materials.slice();
  // 保留原料的批次、摊位和历史订单号。制品用独立正号段，角色卖单仍用负号。
  const OFFSET=200000000000,CRAFT_BATCH=30;
  function addCraft(rows){
    for(const row of rows){
      if(good(row.id))throw Error('重复商品 '+row.id);
      items.push(goods[row.id]=Object.freeze(row));
      skills[row.skill]=row.job
    }
  }
  const quantity=(d,id)=>goods[id].job?d.gather.work?.stock[id]||0:d.mats[id]||0;
  const change=(d,id,n)=>goods[id].job?khEco.get('craft').changeStock(d,id,n):khEco.change(d,id,n);
  const STEP=15*60000, LIFE=2*STEP, SLOTS=8, BATCH=12, HISTORY=48;
  const MAX_TIME=8640000000000000, MAX_PRICE=999999, MAX_QTY=99;
  const fee=n=>Math.min(n-1,Math.ceil(n/20));
  const price=o=>o.second?Math.min(o.top,o.second+1):o.start;
  const minimum=o=>price(o)+(o.top?1:0);
  const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
  const good=id=>typeof id==='string'&&Object.hasOwn(goods,id);
/* @include economy/market/validate.js */
/* @include economy/market/trade.js */
/* @include economy/market/style.js */
/* @include economy/market/view.js */
  return {valid,open,trade,addCraft};
})());

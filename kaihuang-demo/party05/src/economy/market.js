// 拍卖行只在打开、查价或交易时结算，不占用战斗帧。
khEco.add('market',(()=>{
  const goods=khEco.catalog, materials=Object.values(goods);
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
  return {valid,open,trade};
})());

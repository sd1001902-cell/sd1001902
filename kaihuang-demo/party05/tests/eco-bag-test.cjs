'use strict';
// node tests/eco-bag-test.cjs index.html。用正式菜单、内存角色和正式交易，不连接真实档案。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  Date.now=()=>1798500000000;Math.random=MRND=mkRng(189);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=newChar('seal','human','hunter','竹影');
  ch.gold=99000;
  assert(addChar(ch));assert(saveGame());
  G=null;openMenu('bag');
  const html=()=>$('#mbody').innerHTML;
  const page=(tab='gear',id='',filter='')=>{
    ITEM_SEL=tab==='gear'?null:'life:'+tab+':'+id+':'+filter;
    buildMenu();return html()
  };
  // 模拟器不解析任意选择器，给实际绑定函数传入一个菜单按钮。
  function handler(selector,dataset){
    const btn=document.createElement('button'),root=document.createElement('div');
    btn.dataset=dataset;root.querySelectorAll=q=>q===selector?[btn]:[];
    khFitBind(root);assert.equal(typeof btn.onclick,'function');return btn.onclick
  }
  const act=(supply,stockId)=>handler('[data-supply]',{supply,stockId});
  const disk=()=>{const s=JSON.parse(khReadDisk());khCheckImport(s);return s.chars[s.cur]};
  const snapshot=()=>JSON.stringify([CH.khEco,CH.gold,CH.pot,CH.bag,CH.eq,CH.khStash]);
  const craft=khEco.get('craft'),market=khEco.get('market'),recipes=Object.values(craft.recipes);
  assert.equal(recipes.length,60);
  const before=snapshot();
  assert.match(html(),/0\/48/);assert.match(page('raw'),/暂无原材料/);assert.match(page('goods'),/暂无生活制品/);
  assert.equal((page('book').match(/data-bitem=/g)||[]).length,recipes.length);
  assert.match(page('book','stone4'),/需熟练度|未学锻造/);
  assert.match(page('book','stone1'),craft.inspect?/未学锻造/:/缺料/);
  assert.equal(snapshot(),before);assert(!CH.khEco);
  // 真实生产与买卖后重新打开，无跨页副本。二次提交和写盘失败均不得扣料。
  assert(khEco.tx(ch,d=>{d.mats={mine1:8,wood1:9,skin1:8,herb1:8};return true}));
  if(craft.inspect){
    assert.match(page('book','stone1'),/disabled>未学锻造/);
    assert(khEco.tx(ch,d=>{d.gather.trades=['forge','cook'];return true}));
    assert.match(page('book','patch1'),/disabled>未学制皮/);
  }
  assert.match(page('book','fitting1'),/disabled>缺料/);
  assert.match(page('raw','mine1'),/持有 8/);
  assert.match(html(),/data-recipe="stone1"/);
  assert.match(page('book','stone1'),/data-supply="make" data-stock-id="stone1">制作/);
  const make=act('make','stone1');make();make();
  assert.equal(ch.khEco.gather.work.stock.stone1,1);assert.equal(ch.khEco.mats.mine1,6);
  assert.match(page('goods','stone1'),/持有 1/);
  const use=act('use','stone1');use();use();
  assert(!ch.khEco.gather.work.stock.stone1);assert.equal(ch.khEco.gather.work.buffs['兵刃'].id,'stone1');
  assert.match(page('goods'),/暂无生活制品/);assert.equal(ch.bag.length,0);
  page('book','stone1');
  const write=localStorage.setItem,old=snapshot();localStorage.setItem=()=>{throw Error('测试写满')};
  try{act('make','stone1')()}finally{localStorage.setItem=write}
  assert.equal(snapshot(),old);
  socWorld();assert(market.trade(ch).ok);
  assert(market.trade(ch,{kind:'sell',mat:'mine1',qty:3,start:6,buy:10,seq:ch.khEco.market.seq}).ok);
  assert.match(page('raw','mine1'),/持有 3/);assert.equal(disk().khEco.mats.mine1,3);
  assert(khEco.tx(ch,d=>{d.gather.work.stock={tool1:1,grip1:1,pack1:2,ration1:2};return true}));
  assert.match(page('goods','grip1'),/半成品/);assert.match(html(),/data-recipe="fitting1"/);
  page('goods','pack1');act('use','pack1')();assert.equal(khBagCap(ch),50);
  assert.match(page('goods','pack1'),/已有同档或更大背包/);
  G=newField(charStats(ch),ch.fac,205,{zone:'wastes'});G.bar=ch.bar;G.player.combat=true;
  assert.match(page('goods','ration1'),/disabled>脱战后使用/);
  const fighting=snapshot();act('use','ration1')();assert.equal(snapshot(),fighting);
  assert.match(page('book','stone1'),/disabled>回主城制作/);
  act('make','stone1')();assert.equal(snapshot(),fighting);
  G.player.combat=false;assert(!khGearLocked(ch));
  page('goods','ration1');act('use','ration1')();assert.equal(ch.khEco.gather.work.stock.ration1,1);
  G=null;
  // 排序仅变更展示，装备仍按原槽位及 ID 核对，失效的售出按钮不应出售新物品。
  ch.bag=['w_staff','rare6_greymane','b_greymane'];page();
  const bagBefore=JSON.stringify(ch.bag);
  handler('[data-khbag]',{khbag:'0',gearId:'w_staff'})();
  assert.equal(khFitSelected().id,'w_staff');
  handler('[data-sort-bag]',{})();
  assert(html().indexOf('data-khbag="1"')<html().indexOf('data-khbag="0"'));
  assert.equal(JSON.stringify(ch.bag),bagBefore);assert.equal(khFitSelected().id,'w_staff');
  const sale=handler('[data-khf]',{khf:'sell'});
  ch.bag.reverse();const reverse=snapshot();sale();assert.equal(snapshot(),reverse);
  assert(khFitSave(ch,0,'初装'));
  const kept=Object.values(ch.eq).find(Boolean);ch.bag.push(kept);
  const slot=Object.keys(ch.eq).find(k=>ch.eq[k]===kept);ch.eq[slot]=null;
  ITEM_SEL='b:3';assert.match(khFitBagDetails(),/换装方案已保护/);
  assert(!sellAt(ch,3,true));ch.eq[slot]=kept;
  ch.bag=Array(khBagCap(ch)).fill('w_staff');khStashPut(ch,{id:'b_greymane',boss:'greymane',kills:1});
  assert.match(page(),/50\/50/);assert.match(page('raw'),/待领取 1/);
  assert(!khStashTake(ch,ch.khStash[0]));assert(khShopWrite(ch,()=>khUtility(ch,'bag',50)));
  assert.equal(khBagCap(ch),74);assert(khStashTake(ch,ch.khStash[0]));assert.match(page(),/51\/74/);
  assert(saveGame());const expected=snapshot();loadGame();assert.equal(snapshot(),expected);
  const one=CH;
  openMenu('bag');page('goods','ration1');const stale=act('use','ration1');
  assert(addChar(newChar('seal','human','mage','晨星')));const other=snapshot();stale();
  assert.equal(snapshot(),other);assert.match(page('goods'),/暂无生活制品/);assert.equal(one.khEco.gather.work.stock.ration1,1);
  console.log('通过 · 空旧档、四分类、真实库存、配方、制作使用、写盘回滚、交易同步、战斗限制、排序防误卖、保护、满包暂存、扩容、读档和换角');
}
sandbox(suite).catch(e=>{console.error(e);process.exitCode=1});

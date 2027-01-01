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
  const modern=!!craft.list;
  const tools=['repairkit3','repairbot4'].filter(id=>craft.recipes[id]);
  if(tools.length)assert.equal(tools.length,2);
  const modernCount=50+tools.length;
  assert.equal(recipes.length,modern?60+modernCount:60);
  const before=snapshot();
  assert.match(html(),/0\/48/);assert.match(page('raw'),/暂无原材料/);assert.match(page('goods'),/暂无生活制品/);
  assert.equal((page('book').match(/data-bitem=/g)||[]).length,modern?modernCount:recipes.length);
  for(const id of tools)assert(html().includes('data-bitem="'+id+'"'));
  assert.match(page('book',modern?'bolt4':'stone4'),/需熟练度|未学锻造/);
  assert.match(page('book',modern?'edge1':'stone1'),craft.inspect?/未学锻造/:/缺料/);
  assert.equal(snapshot(),before);assert(!CH.khEco);
  // 真实生产与买卖后重新打开，无跨页副本。二次提交和写盘失败均不得扣料。
  assert(khEco.tx(ch,d=>{d.mats={mine1:8,wood1:9,skin1:8,herb1:8};return true}));
  if(craft.inspect){
    assert.match(page('book',modern?'edge1':'stone1'),/disabled>未学锻造/);
    assert(khEco.tx(ch,d=>{d.gather.trades=['forge','cook'];return true}));
    assert.match(page('book',modern?'cord1':'patch1'),/disabled>未学制皮/);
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
  assert.match(page('goods','ration1'),/disabled>脱战后(?:才能)?使用/);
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
  if(modern){
    const hero=CH;
    openMenu('bag');
    assert(khEco.tx(hero,d=>{
      d.gather.oldTrades=[];d.gather.trades=['forge'];
      d.mats={mine1:6,wood1:3};
      return craft.changeStock(d,'case3',2)&&craft.changeStock(d,'pick3',2)
    }));
    assert.equal((page('book').match(/data-bitem=/g)||[]).length,modernCount);
    assert.doesNotMatch(html(),/data-bjob="old"|data-bitem="stone1"/);
    // 配方所需原料齐全时，地点限制与整批容量须分别判断。
    const prev=G;
    G=newField(charStats(hero),hero.fac,205,{zone:'wastes'});G.bar=hero.bar;
    assert.match(page('book','rivet1'),/disabled>回主城制作/);
    assert.doesNotMatch(html(),/存放已满/);
    assert.match(html(),/回城制作/);
    G=prev;
    assert(khEco.tx(hero,d=>craft.changeStock(d,'rivet1',9997)));
    assert.match(page('book','rivet1'),/disabled>存放已满/);
    assert(khEco.tx(hero,d=>craft.changeStock(d,'rivet1',-1)));
    assert.match(page('book','rivet1'),/制作 1 批 · 3 件/);
    assert(khEco.tx(hero,d=>craft.changeStock(d,'rivet1',-9996)));
    assert.match(page('book','rivet1'),/制作 1 批 · 3 件/);
    const makeBatch=act('make','rivet1');makeBatch();makeBatch();
    assert.equal(craft.inspect(hero,'rivet1').count,3);
    assert.match(page('goods','rivet1'),/data-recipe="peg3"/);
    assert.doesNotMatch(html(),/data-supply="use"/);
    const current=snapshot();act('use','rivet1')();assert.equal(snapshot(),current);
    page('goods','case3');act('use','case3')();
    assert(craft.hasKit(hero));assert.match(page('goods','case3'),/随身工坊/);
    assert.match(html(),/已安装/);assert.match(html(),/管理常备品/);assert.doesNotMatch(html(),/data-supply="use"/);
    assert.equal(craft.inspect(hero,'case3').count,1);
    page('goods','pick3');act('use','pick3')();
    assert.equal(craft.inspect(hero,'pick3').remaining,5);assert.match(page('goods','pick3'),/剩 5 次/);
    assert(khEco.tx(hero,d=>craft.changeStock(d,'grip1',1)));
    assert.match(page('goods','grip1','old'),/data-bitem="grip1"/);
    assert.doesNotMatch(html(),/data-bitem="rivet1"/);
    assert.match(html(),/data-supply="use" data-stock-id="grip1">使用/);
    act('use','grip1')();assert.equal(craft.inspect(hero,'grip1').count,0);
    const readBack=disk();
    assert(craft.hasKit(readBack));assert.equal(craft.inspect(readBack,'rivet1').count,3);
    console.log('通过 · 新手纯新目录、半成品批产与禁用、随身工坊、剩余次数、旧物单独筛选与使用')
  }
  console.log('通过 · 空旧档、四分类、真实库存、配方、制作使用、写盘回滚、交易同步、战斗限制、排序防误卖、保护、满包暂存、扩容、读档和换角');
}
sandbox(suite).catch(e=>{console.error(e);process.exitCode=1});

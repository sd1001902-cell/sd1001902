'use strict';
// 在正式入口的内存临时角色上点按各页，不写真实档案。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const c=khEco.get('craft'),plans=khEco.get('plans'),ch=newChar('seal','human','mage','临时工匠');
  ch.lv=40;ch.gold=18000;lvLearn(ch);assert(addChar(ch));enterCity();
  for(let i=0;i<40;i++)await Promise.resolve();
  const panel=()=>$('#pbody').innerHTML.split('</style>').pop();
  const button=id=>$('#pbody').querySelector('[data-k="'+id+'"]');
  const tap=id=>{const b=button(id);assert(b?.onclick&&!b.disabled,id);b.onclick()};
  const stock=id=>c.inspect(ch,id).count;
  const w=()=>ch.khEco.gather.work;
  let closed=0;
  const open=opts=>c.open(()=>closed++,opts);
  open();assert.match(panel(),/前往拜师/);assert.match(panel(),/学习锻造/);
  for(const key of Object.keys(c.jobs)){
    tap('job-'+key);
    for(let t=1;t<=4;t++){
      tap('tier-'+t);
      for(const row of c.atTier(key,t)){
        tap('item-'+row.key);
        assert(panel().includes(c.grades[t-1]+row.name));
        assert.equal((panel().match(/kcPart/g)||[]).length,row.input.length);
        assert.equal((panel().match(/kcShort/g)||[]).length,row.input.length);
        assert.equal((panel().match(/data-k="job-/g)||[]).length,5);
        assert(!button('make'))
      }
    }
  }
  tap('back');assert.equal(closed,1);assert(!ch.khEco);
  assert(khEco.tx(ch,d=>{
    d.gather={trades:['forge','cook'],oldTrades:[],xp:{},skills:[]};
    for(const k of ['case3','edge1','fat1','hook3','dry1'])if(!c.changeStock(d,k,2))return false;
    d.gather.work.xp={forge:127,cook:182};
    if(!plans.change(d,'plan-hook3',1))return false;
    return Object.keys(khEco.catalog).every(k=>khEco.change(d,k,21))
  }));
  const gold=ch.gold;
  open({job:'forge'});
  tap('batch');assert.match(panel(),/制作 15 件/);assert.match(panel(),/21 \/ 10/);
  const make=button('make').onclick;make();make();
  assert.equal(stock('rivet1'),15);assert.equal(ch.gold,gold);
  tap('tier-3');tap('item-hook');tap('plan');tap('learn');
  $('#pbtns').children.find(b=>b.textContent==='确认学习').onclick();tap('back');
  assert.equal(plans.count(ch.khEco,'plan-hook3'),0);assert(c.inspect(ch,'hook3').learnedPlan);
  assert.match(panel(),/缺 1 件/);assert(button('buy-cord1'));
  tap('part-cord1');assert.match(panel(),/学习制皮/);tap('previous');
  assert.match(panel(),/高级三棱鱼钩/);
  tap('stock');assert.match(panel(),/生活制品/);assert.doesNotMatch(panel(),/行囊整理/);
  tap('use-case3');tap('cfg-hp');assert.equal(w().kit.hp,25);
  tap('stock');tap('use-edge1');tap('buff');assert.match(panel(),/开刃石/);
  tap('orders');tap('tier-1');
  const q=c.order('forge',1,khEco.now()),n=stock(q.id);
  tap('order-'+q.id);assert.equal(stock(q.id),n-1);assert.equal(ch.gold,gold+q.pay);
  tap('back');open({bag:true});assert(button('cfg-hp')&&!button('orders')&&!button('makeTab'));
  tap('stock');assert(!button('sell-rivet1'));tap('back');assert.equal(closed,3);
  khCheckImport(JSON.parse(khReadDisk()));
  console.log('通过 · 五门 50 个配方、拜师与材料提示、五批产量、图纸、跨职业返回、制品使用、常备、生效、委托和随身工坊')
}
sandbox(suite).catch(e=>{console.error(e);process.exitCode=1});

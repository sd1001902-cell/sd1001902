'use strict';
// node tests/eco-plans-test.cjs index.html。只用独立内存档，正式工坊、导师与本角色事务。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  let time=1800000000000;
  Date.now=()=>time;Math.random=mkRng(178);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=Object.assign(newChar('seal','human','warrior','铁杉'),{lv:40,gold:6000});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();
  for(let i=0;i<42;i++)await Promise.resolve();
  const c=khEco.get('craft'),p=khEco.get('plans'),all=Object.values(p.catalog);
  const qty=id=>p.count(khEco.read(ch),id),info=id=>c.inspect(ch,id);
  const learn=id=>p.learn(ch,id);
  const act=(id,n=1)=>c.act(ch,{kind:'make',id,seq:info(id).seq,count:n});
  const tx=f=>khEco.tx(ch,f),grant=(id,n=1)=>tx(d=>p.change(d,id,n));
  const state=()=>JSON.stringify([ch.gold,ch.khEco,khReadDisk()]);
  const reject=f=>{const before=state();assert(!f());assert.equal(state(),before)};
  const diskFail=f=>{const write=khWriteDisk;khWriteDisk=()=>false;try{reject(f)}finally{khWriteDisk=write}};
  function reload(){
    const data=JSON.parse(khReadDisk());khCheckImport(data);
    const row=data.chars[data.cur];
    assert.equal(row.gold,ch.gold);assert.equal(JSON.stringify(row.khEco),JSON.stringify(ch.khEco));
    ch.khEco=row.khEco
  }
  const button=k=>$('#pbody').querySelector('[data-k="'+k+'"]');
  const tap=k=>{assert(button(k)?.onclick,'找不到 '+k);button(k).onclick()};
  const footer=t=>{const b=$('#pbtns').children.find(b=>b.textContent===t);assert(b?.onclick,t);b.onclick()};
  function visit(job){
    const n=Capital.tutors().find(n=>n.key===job),d=G.pine;
    Object.assign(d.p,Capital.approach(n.kind));
    G.player.x=d.p.x*d.K;G.player.y=d.p.y*d.KY;
    assert(Capital.tap(n.x,n.y-12));assert.equal(SCREEN,'pop')
  }
  assert.equal(all.filter(r=>r.legacy).length,45);assert.equal(all.filter(r=>!r.legacy).length,42);assert.equal(p.stockMax,9999);assert.equal(c.limit,200);
  for(const [source,chance] of Object.entries(p.chances)){
    const t=['elite','normal'].includes(source)?3:4,items=new Set();
    for(let i=0;i<16;i++)items.add(p.roll(t,(i+.5)*chance/16,source));
    assert.equal(items.size,16);
    const hits={};
    for(let i=0;i<16000;i++){
      const key=p.roll(t,(i+.5)/16000,source);
      if(key)hits[key]=(hits[key]||0)+1
    }
    for(const key of items)assert.equal(hits[key],Math.round(chance*1000));
    for(const id of items)assert.equal(p.catalog[id].tier,t);
    for(const v of [NaN,-1,chance,1])assert.equal(p.roll(t,v,source),'');
    assert.equal(p.roll(7-t,0,source),'')
  }
  for(const id of ['plan-stone1','stone2','constructor','__proto__','plan-stone5',undefined]){
    reject(()=>learn(id));reject(()=>grant(id))
  }
  for(const n of [0,1.5,'1',-1,10000,Infinity])reject(()=>grant('plan-stone2',n));
  // 模拟领取外层在事务中先移除本次凭据。临时队列只验证草稿，绝不写入存档。
  const draft=JSON.parse(JSON.stringify(khEco.read(ch))),held=ch.khCorpses,boxes=ch.khLoot;
  const rare='plan-stone3';
  try{
    ch.khCorpses={rows:[{plan:rare},{plan:'plan-plate3'}]};
    ch.khLoot=[{plan:rare}];
    assert.equal(p.pending(ch,rare),2);assert.equal(p.pending(ch,'plan-plate3'),1);
    assert(p.change(draft,rare,p.stockMax-2));assert(!p.change(draft,rare,1));
    assert(p.change(draft,rare,-1));assert(!p.change(draft,rare,2));assert(p.change(draft,rare,1));
    ch.khLoot.shift();assert(p.change(draft,rare,1));assert(!p.change(draft,rare,1));
    ch.khCorpses.rows.shift();assert(p.change(draft,rare,1));
    assert.equal(p.count(draft,rare),p.stockMax)
  }finally{
    if(held===undefined)delete ch.khCorpses;else ch.khCorpses=held;
    if(boxes===undefined)delete ch.khLoot;else ch.khLoot=boxes
  }
  assert.equal(ch.khEco,undefined);assert(!info('stone1').learnedPlan);
  assert(tx(d=>Object.keys(khEco.catalog).every(k=>khEco.change(d,k,2000))));
  visit('forge');footer('学习锻造');
  assert(info('rivet1').learnedPlan&&info('edge1').learnedPlan&&!info('fitting1').learnedPlan);
  assert(!info('hoop2').unlocked);assert(!info('tonic1').unlocked);
  footer('图纸与任务');assert.match($('#pbody').innerHTML,/军营备战/);
  const stone='plan-hoop2',plate='plan-spike2';
  tap('buy');footer('取消');assert.equal(qty(stone),0);
  assert(grant(stone,p.stockMax));reject(()=>p.obtain(ch,stone,'buy'));reject(()=>grant(stone));
  assert(grant(stone,-p.stockMax));
  diskFail(()=>p.obtain(ch,stone,'buy'));reject(()=>p.obtain(ch,stone,'quest'));
  tap('buy');footer('确认购买');assert.equal(qty(stone),1);assert.equal(ch.gold,5900);
  reject(()=>p.obtain(ch,stone,'buy'));reject(()=>p.obtain(ch,'plan-stone3','buy'));
  reject(()=>p.obtain(ch,'plan-tonic2','buy'));reject(()=>learn(stone));
  tap('back');footer('告辞');
  assert(act('rivet1',24));assert.equal(info('hoop2').xp,24);reject(()=>learn(stone));
  assert(act('rivet1'));assert(info('hoop2').canLearn);reject(()=>act('hoop2'));
  visit('forge');footer('图纸与任务');
  // 中级没有野外待领来源。满仓交付也必须保留原料和任务资格，腾位后还能重试。
  assert(grant(stone,p.stockMax-1));reject(()=>p.obtain(ch,stone,'quest'));
  assert(grant(stone,1-p.stockMax));diskFail(()=>p.obtain(ch,stone,'quest'));
  tap('quest');footer('确认交付');assert.equal(qty(stone),2);assert.equal(info('rivet1').count,69);
  reject(()=>p.obtain(ch,stone,'quest'));diskFail(()=>learn(stone));
  tap('learn');footer('取消');assert.equal(qty(stone),2);
  tap('learn');footer('确认学习');assert.equal(qty(stone),1);reject(()=>learn(stone));
  assert(info('hoop2').canMake&&!info('spike2').canMake);assert(act('hoop2'));reject(()=>act('spike2'));
  assert(grant(stone,-1));assert(info('hoop2').unlocked);assert.equal(qty(stone),0);reload();
  tap('back');footer('告辞');
  assert(grant(plate));assert(grant(plate,-1));reject(()=>learn(plate));assert(grant(plate));
  c.open(()=>uiShow(''),{job:'forge'});tap('tier-2');tap('item-spike');assert(!button('make'));assert.match($('#pbody').innerHTML,/data-k="plan"\s*>学习图纸</);
  tap('plan');tap('learn');footer('确认学习');tap('back');assert(button('make'));tap('make');tap('back');
  assert.equal(info('spike2').count,1);assert.equal(qty(plate),0);
  console.log('通过 · 初级亲授、导师售图、职业任务、工坊学习、少一点拦截、学一张只扣一张、重复与失败保护');

  const saved=JSON.parse(khReadDisk());
  for(const bad of [{other:1},{stock:{'plan-rivet1':2}},{stock:{'plan-hoop2':10000}},
    {known:{'plan-stone4':1}},{known:{'plan-hoop2':false}},{done:{'plan-stone3':1}},{bought:[]}]){
    const data=JSON.parse(JSON.stringify(saved));Object.assign(data.chars[data.cur].khEco.gather.plans,bad);
    assert.throws(()=>khCheckImport(data))
  }
  // 旧版曾做到封顶的角色保留进度，不能将旧成品反推成已学图纸。
  const old=ch.khEco.gather;delete old.plans;delete old.oldTrades;old.work.stock.stone2=1;old.work.xp.forge=50;
  assert(saveGame());reload();assert(info('stone1').unlocked&&!info('stone2').unlocked);reject(()=>act('stone2'));
  assert.equal(info('stone2').count,1);
  assert(grant('plan-stone2'));assert(learn('plan-stone2'));reload();
  visit('forge');footer('放弃锻造');footer('确认放弃');footer('告辞');
  assert(!info('stone2').canMake&&info('stone2').learnedPlan);
  visit('forge');footer('学习锻造');footer('告辞');assert(info('stone2').canMake);
  const wrong='plan-dish2';assert(grant(wrong));reject(()=>learn(wrong));assert.equal(qty(wrong),1);
  assert(grant(wrong,-1));
  console.log('通过 · 异常库存、旧生产上限、重学、保留原成品、未学职业可持有且不可研读');
  // 每档逐张核对门槛和交易草稿。每个临时设置只保留一个执业工种。
  for(const [job,s] of Object.entries(c.jobs)){
    assert(tx(d=>{d.gather.oldTrades=Object.keys(c.jobs);d.gather.trades=[job];return true}));
    visit(job);
    for(const page of all.filter(row=>row.job===job)){
      const id=page.id,r=c.recipes[page.recipe];
      assert.equal(id,'plan-'+r.id);assert.equal(r.need,s.need[r.t-1]);
      assert.equal(info(r.id).source,page.source);assert(page.icon().includes('svg'));
      if(info(r.id).learnedPlan)continue;
      const before=ch.gold;
      if(page.tier===2){
        const q=page.quest;
        assert(tx(d=>c.changeStock(d,q.item,q.qty)));
        assert(p.obtain(ch,id,'quest'));assert(p.obtain(ch,id,'buy'));assert.equal(ch.gold,before-100)
      }else assert(grant(id,2));
      if(info(r.id).xp<r.need){
        assert(tx(d=>{d.gather.work.xp[job]=r.need-1;return true}));
        assert(!info(r.id).canLearn);reject(()=>learn(id));reject(()=>act(r.id));
        assert(tx(d=>{d.gather.work.xp[job]=r.need;return true}))
      }
      assert.equal(qty(id),2);reject(()=>act(r.id));assert(info(r.id).canLearn);assert(learn(id));
      assert.equal(qty(id),1);assert(info(r.id).unlocked);reject(()=>learn(id));reload()
    }
    footer('告辞')
  }
  console.log('通过 · 五门升阶配方逐张核对、同档 16 张掉落覆盖、重进与学习前后库存')
}
// 三组整合后另开一个内存角色。只固定掉落的编号，走真实野外、分装、交易和重试。
async function reservation(){
  if(!khEco.get('market')?.addPlans||!khEco.get('loot')?.bossPlan)return;
  let time=1798500000000;Date.now=()=>time;Math.random=MRND=mkRng(1651);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','hunter','访卷');ch.lv=40;ch.khCorpses={v:1,seq:0,rows:[],auto:false};ch.gold=8000;
  assert(addChar(ch));assert(saveGame());MRND=mkRng(177);
  const c=khEco.get('craft'),p=khEco.get('plans'),m=khEco.get('market');
  enterCity();for(let j=0;j<42;j++)await Promise.resolve();resetPlay();
  G=newField(charStats(CH),CH.fac,177,{zone:'wastes'});G.bar=CH.bar;SCREEN='play';PAUSED=false;PEND=null;hudLayout();CAM.x=G.player.x;CAM.y=G.player.y;CAM.sx=CAM.sy=0;VIEW.z=1;

  const get=khEco.get,loot=get('loot'),refresh=()=>{const v=m.trade(CH);assert(v.ok,v.error)};
  const state=()=>CH.khEco.market,stock=id=>p.count(CH.khEco,id);
  let lot;
  for(let i=0;i<120&&!lot;i++){
    time+=15*60000;refresh();lot=state().orders.find(o=>o.seller&&p.catalog[o.mat]?.tier===3&&o.qty===1&&time-o.from<900000)
  }
  assert(lot,'no active plan lot');
  const id=lot.mat,other=newChar('seal','human','hunter','青石');
  other.khCorpses={v:1,seq:0,rows:[]};
  khEco.get=k=>k==='plans'?{...p,roll:()=>id}:get(k);
  assert(khEco.tx(CH,d=>p.change(d,id,9997)));
  assert(m.trade(CH,{kind:'sell',mat:id,qty:1,start:9000,buy:9999,seq:0}).ok);
  assert.equal(stock(id),9996);
  G.ev.length=0;
  for(let i=0;i<2;i++)G.ev.push({k:'kill',mob:'greymane',x:G.player.x+52+i,y:G.player.y,lv:4,elite:MOB.greymane.elite});
  metaEvents();G.ev.length=0;assert.equal(p.pending(CH,id),2);
  G=newDungeon(charStats(CH),'ruins',991,{auto:true,heroic:false,done:[]});G.bar=CH.bar;SCREEN='play';PAUSED=false;PEND=null;hudLayout();CAM.x=G.player.x;CAM.y=G.player.y;CAM.sx=CAM.sy=0;VIEW.z=1;
  G.stageI=G.dg.stages.findIndex(s=>s.boss==='badger');G.stage=G.dg.stages[G.stageI];G.cleared=true;
  if(G.five)G.five.done=G.stageI+1;
  khQueueLoot('badger',false);
  assert.equal(CH.khLoot[0].plan,id);assert.equal(p.pending(CH,id),3);assert.equal(p.pending(other,id),0);khCheckImport(JSON.parse(khReadDisk()));
  const old=SAVE.cur;
  assert(addChar(other));assert(CH===other);assert(khEco.tx(CH,d=>p.change(d,id,9999)));
  assert.equal(p.pending(ch,id),3);assert.equal(p.pending(CH,id),0);assert.equal(stock(id),9999);
  pickChar(old);assert(CH===ch);assert.equal(stock(id),9996);assert.equal(p.pending(CH,id),3);
  const before=CH.gold;assert(!khEco.tx(CH,d=>p.change(d,id,1)));
  const buy=m.trade(CH,{kind:'buy',id:lot.id});assert(!buy.ok);assert(buy.error.includes('空间'),buy.error);assert.equal(CH.gold,before);
  assert(!m.trade(CH,{kind:'cancel',id:-1}).ok);assert.equal(stock(id),9996);
  time+=12*3600000;refresh();assert(state().orders.some(o=>o.id===-1));assert.equal(stock(id),9996); // 新单挂 12 小时
  assert(loot.recover(CH));assert.equal(p.pending(CH,id),1);assert.equal(stock(id),9998);
  khRunLoot(()=>{},'badger');assert.equal(p.pending(CH,id),0);assert.equal(stock(id),9999);assert(!CH.khLoot);
  refresh();assert(state().orders.some(o=>o.id===-1));
  assert(khEco.tx(CH,d=>p.change(d,id,-1)));
  refresh();refresh();assert.equal(stock(id),9999);assert(!state().orders.some(o=>o.id===-1));
  assert.equal(state().log.filter(r=>r.id===-1).length,1);khCheckImport(JSON.parse(khReadDisk()));
  console.log('通过 '+p.catalog[id].name+' · 2 个野外凭据和 1 个首领箱同图预留、旁人独立、拒绝买入和撤单、流拍留单、领取满 9999、腾位退回一次')
}
sandbox(suite).then(()=>sandbox(reservation)).catch(e=>{console.error(e.stack);process.exitCode=1});

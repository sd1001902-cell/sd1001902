'use strict';
// node tests/eco-plandrop-test.cjs index.html。仅在隔离的内存档内固定图纸抽取结果。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  Date.now=()=>1798500000000;Math.random=MRND=mkRng(1651);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','hunter','寻卷');ch.lv=40;ch.khCorpses={};
  assert(addChar(ch));assert(saveGame());
  const craft=khEco.get('craft'),loot=khEco.get('loot'),actual=khEco.get('plans');
  // 独立候选没有职业组的图纸账本。合并后走真实 change/valid/inspect/learn。
  function fixture(){
    const g=khEco.get('gather'),valid=g.valid,inspect=craft.inspect;
    const catalog=Object.create(null);
    for(const r of Object.values(craft.recipes))if(r.t>1){
      const id='plan-'+r.id;
      catalog[id]={id,tier:r.t,recipe:r.id,job:r.job,name:craft.grades[r.t-1]+r.name+'图纸',source:'野外精英',detail:'可在背包学习',icon:()=>'<svg></svg>'}
    }
    const count=(d,id)=>d.gather.plans?.[id]||0;
    const pending=(c,id)=>[...(c.khCorpses?.rows||[]),...(c.khLoot||[])].filter(r=>r.plan===id).length;
    const change=(d,id,n)=>{
      const v=count(d,id)+n;
      if(!catalog[id]||v<0||v+pending(CH,id)>9999)return false;
      const m=d.gather.plans??={};
      if(v)m[id]=v;else delete m[id];
      return true
    };
    g.valid=d=>{
      const {plans,known,...rest}=d;
      return valid(rest)&&Object.entries(plans||{}).every(([id,n])=>catalog[id]&&Number.isInteger(n)&&n>0&&n<=9999)
    };
    craft.inspect=(c,id)=>{
      const q=inspect(c,id),d=khEco.read(c),p=catalog['plan-'+id];
      if(!p)return q;
      const learnedPlan=!!d.gather.known?.[id],planCount=count(d,p.id);
      const canLearn=!!(q.unlocked&&!learnedPlan&&planCount&&!khTownBusy(G));
      return {...q,planId:p.id,planCount,learnedPlan,canLearn,learnReason:canLearn?'':'暂不能学习',
        unlocked:q.unlocked&&learnedPlan,canMake:q.canMake&&learnedPlan,source:p.source}
    };
    const learn=(c,id)=>khEco.tx(c,d=>{
      const r=catalog[id]?.recipe;
      if(!r||!craft.inspect(c,r).canLearn||!change(d,id,-1))return false;
      (d.gather.known??={})[r]=1;return true
    });
    return {catalog,count,pending,change,learn,stockMax:9999}
  }
  const p=actual||fixture(),get=khEco.get,rolls=[];
  const high=actual?.roll(3,0,'elite')||'plan-stone3',top=actual?.roll(4,0,'world')||'plan-stone4';
  let result=high,refuse=false;
  const wired={...p,roll(tier,value,source){
    assert(value>=0&&value<1);rolls.push([tier,source]);
    if(actual&&result===(tier===3?high:top))return actual.roll(tier,0,source);
    return result
  },change(...args){const ok=p.change(...args);return !refuse&&ok}};
  khEco.get=k=>k==='plans'?wired:get(k);
  // 满包与清包是测试预置。新版同步实物账本，旧版沿用装备编号数组。
  const gear=khEco.get('gearTrade');
  function setBag(ids){
    CH.bag=ids;
    if(gear){gear.ensure(CH);assert(gear.validChar(CH))}
  }
  const count=(who=CH,id=high)=>p.count(khEco.read(who),id);
  const saved=()=>{const d=JSON.parse(khReadDisk());khCheckImport(d);return d.chars[d.cur]};
  const write=localStorage.setItem;
  function fail(fn){
    localStorage.setItem=()=>{throw Error('测试写满')};
    try{fn()}finally{localStorage.setItem=write}
  }
  const view=()=>{G.bar=CH.bar;SCREEN='play';PAUSED=false;PEND=null;hudLayout();CAM.x=G.player.x;CAM.y=G.player.y;CAM.sx=CAM.sy=0;VIEW.z=1};
  const field=()=>{G=newField(charStats(CH),CH.fac,177,{zone:'wastes'});view()};
  const at=(mob,dx=52)=>({k:'kill',mob,x:G.player.x+dx,y:G.player.y,lv:4,elite:MOB[mob].elite||0});
  const settle=(...ev)=>{G.ev.length=0;G.ev.push(...ev);metaEvents();G.ev.length=0};
  const rows=()=>CH.khCorpses.rows;
  const panel=()=>$('#ui').children.find(node=>node.className==='khPick'&&!node.hidden);
  const button=t=>panel().querySelector('footer').children.find(b=>b.textContent===t).onclick;
  const snap=()=>JSON.stringify([CH.gold,CH.bag,CH.khEco,CH.khFinds,CH.khCorpses,CH.mounts,CH.khStash]);
  // 正式野外。手动一次和附近批领共用一笔，物品写入失败及存储异常均不半领。
  field();MRND=()=>0;
  const a=at('greymane'),b=at('greymane',105);
  settle(a,a,b);assert.equal(rolls.length,2);assert.deepEqual(rolls[0],[3,'elite']);
  assert.equal(saved().khCorpses.rows[0].plan,result);assert.equal(count(),0);
  assert(loot.tap(G,...W2S(a.x,a.y)));assert(panel());
  const info=panel().querySelector('[data-k="plan"]');info.onclick();
  assert(panel().querySelector('.kpInfo').innerHTML.includes(p.catalog[result].name));
  const stale=button('拾取附近 · 2'),before=snap();
  fail(stale);assert.equal(snap(),before);assert.equal(count(saved()),0);
  refuse=true;button('拾取')();refuse=false;assert.equal(snap(),before);
  const invalid=JSON.parse(khReadDisk()),row=invalid.chars[invalid.cur].khCorpses.rows[0];
  for(const id of ['plan-stone1','plan-stone2','plan-stone4','__proto__',{}]){
    row.plan=id;assert.throws(()=>khCheckImport(invalid))
  }
  button('拾取附近 · 2')();stale();assert.equal(count(saved()),2);assert.equal(rows().length,0);
  assert(!CH.bag.includes(result)&&!CH.khStash?.some(x=>x.id===result));
  // 自动、满包、失败恢复。重载和再次领取不重抽。
  setBag(Array(khBagCap(CH)).fill('w_staff'));CH.khCorpses.auto=true;
  const held=CH.khStash?.length||0;
  fail(()=>settle(at('greymane')));assert.equal(count(),2);assert.equal(rows().length,1);
  assert.equal(CH.khStash?.length||0,held);assert(saveGame());G=null;loadGame();field();
  loot.recover(CH);loot.recover(CH);assert.equal(count(saved()),3);assert.equal(rows().length,0);
  assert.equal(rolls.length,3);assert(CH.khStash.length>held);
  settle(at('greymane'));assert.equal(count(saved()),4);assert.equal(rows().length,0);
  const n=rolls.length;
  settle(at('wolf'),{...at('greymane'),sum:1},{...at('greymane'),story:true});
  onKill(CH,at('greymane'),false);assert.equal(rolls.length,n);
  result='plan-stone2';settle(at('greymane'));assert.equal(count(CH,result),0);
  result='';settle(at('greymane'));assert.equal(count(),4);assert.equal(rolls.length,n+2);
  // 9998 张与待领 1 张，市场等外部正向入库不能占位。批领移除凭据后才能提交。
  result=high;CH.khCorpses.auto=false;
  assert(khEco.tx(CH,d=>p.change(d,result,p.stockMax-1-count())));
  settle(at('greymane'),at('greymane',90));assert.equal(rows().length,2);
  assert.equal(rows().filter(r=>r.plan).length,1);
  const full=snap(),put=()=>khEco.tx(CH,d=>p.change(d,result,1));
  assert(!put());assert.equal(snap(),full);
  const atLimit=JSON.parse(khReadDisk()),copy=atLimit.chars[atLimit.cur];
  assert.equal(p.pending(copy,result),1);khCheckImport(atLimit);
  copy.khCorpses.rows[1].plan=result;assert.throws(()=>khCheckImport(atLimit));
  const eq=CH.khStash.length,grants=rows().reduce((n,r)=>n+r.items.length,0);
  fail(()=>assert(!loot.recover(CH)));assert.equal(snap(),full);
  assert(loot.recover(CH));assert.equal(count(saved()),p.stockMax);
  assert.equal(CH.khStash.length,eq+grants);loot.recover(CH);assert.equal(CH.khStash.length,eq+grants);
  assert(khEco.tx(CH,d=>p.change(d,result,4-count())));CH.khCorpses.auto=true;
  assert.throws(()=>khCheckImport(atLimit));delete copy.khCorpses.rows[1].plan;khCheckImport(atLimit);
  // 涿鹿最后一个据点的雷兕。伪造身份和重复派发均不能抽第二次。
  MRND=mkRng(544);result=top;setBag([]);
  resetPlay();assert(await Ridge.QL.enter('zhuolu'));
  const list=KhPosts.chain('zhuolu',CH),step=list.findIndex(p=>p.waves.some(w=>w.jobs.some(j=>j.mob==='leisi')));
  const w=list[step].waves.findIndex(w=>w.jobs.some(j=>j.mob==='leisi')),job=list[step].waves[w].jobs.find(j=>j.mob==='leisi');
  const lv=CH.lv;CH.lv=39;CH.posts={v:1,zhuolu:{i:step,w,on:1,n:{}}};
  Ridge.QL.setup('g17',Ridge.QL.smooth(...job.at));khSetMode(0);
  for(let k=0;k<30&&!G.units.some(u=>u.postJob===job.id);k++){NOW+=TICK;tickG(G);G.ev.length=0}
  const beast=G.units.find(u=>u.postJob===job.id);assert(beast?.alive&&beast.mob==='leisi','接了任务雷兕没出来');
  const offset=rolls.length;
  const kills=CH.kills;settle({...at('leisi'),ridgeVictim:beast.id});
  assert.equal(rolls.length,offset);assert.equal(CH.kills,kills);
  dealDmg(G,G.player,beast,1e7,{phys:1,melee:1,khFrom:'auto'});assert(!beast.alive);
  const dead=G.ev.find(e=>e.k==='kill'&&e.ridgeVictim===beast.id);assert(dead);
  metaEvents();G.ev.length=0;settle({...dead});
  assert.equal(rolls.length,offset+1);assert.deepEqual(rolls.at(-1),[4,'world']);
  assert.equal(count(saved(),result),1);assert.equal(CH.kills,kills+1);
  assert.equal(CH.posts.zhuolu.n[job.id],1,'打倒雷兕没记进据点任务');CH.lv=lv;
  // 分装沿用周锁和角色的原队列。旧箱不抽，失败重试只提交原结果。
  resetPlay();MRND=mkRng(177);
  let buttons=[],html='',done=0;
  popup=(_,h,b)=>{buttons=b;html=h};
  const queue=(id,boss,heroic=false,auto=false)=>{
    G=newDungeon(charStats(CH),id,991,{auto,heroic,done:[]});view();
    G.stageI=G.dg.stages.findIndex(s=>s.boss===boss);G.stage=G.dg.stages[G.stageI];G.cleared=true;
    if(G.five)G.five.done=G.stageI+1;
    khQueueLoot(boss,false);khQueueLoot(boss,false);
    return CH.khLoot?.[0]
  };
  const open=()=>{buttons=[];khRunLoot(()=>{done++})};
  const press=t=>{const b=buttons.find(v=>v.t===t);assert(b,'缺少 '+t+' '+buttons.map(v=>v.t));b.fn();return b.fn};
  const pass=()=>{open();for(let i=0;i<10&&buttons.some(v=>v.t==='放弃');i++)press('放弃')};
  result=high;const initial=rolls.length,first=count();
  const q=queue('ruins','badger');assert.equal(q.plan,result);assert.deepEqual(rolls.at(-1),[3,'normal']);
  assert.equal(rolls.length,initial+1);assert.equal(saved().khLoot[0].plan,result);
  const damaged=JSON.parse(khReadDisk());
  for(const id of ['plan-stone2','plan-stone4','nope',42]){
    damaged.chars[damaged.cur].khLoot[0].plan=id;assert.throws(()=>khCheckImport(damaged))
  }
  G=null;loadGame();loadGame();assert.equal(CH.khLoot[0].plan,result);assert.equal(count(),first);
  pass();assert(html.includes(p.catalog[result].name));assert.equal(count(),first);
  fail(()=>press('继续'));assert.equal(CH.khLoot.length,1);assert.equal(count(),first);
  const again=press('重试保存');again();assert.equal(count(saved()),first+1);
  assert.equal(done,1);assert(!CH.khLoot);assert.equal(rolls.length,initial+1);
  const old=queue('ruins','badger');delete old.plan;assert(saveGame());G=null;loadGame();
  field();loot.link(G,CH.khLoot[0]);assert(!CH.khLoot[0].plan);G=null;
  pass();press('继续');assert.equal(count(saved()),first+1);assert.equal(rolls.length,initial+2);
  setBag(Array(khBagCap(CH)).fill('w_staff'));
  queue('ruins','badger',false,true);khRunLoot(()=>done++,'badger');
  assert.equal(count(saved()),first+2);assert(!CH.khLoot);assert(khFiveLootSummary(G.five).includes(p.catalog[result].name));
  assert(khEco.tx(CH,d=>p.change(d,result,p.stockMax-count())));
  assert(!queue('ruins','badger',false,true).plan);khRunLoot(()=>done++,'badger');assert(!CH.khLoot);
  assert.equal(count(saved()),p.stockMax);assert(khEco.tx(CH,d=>p.change(d,result,first+2-count())));
  assert(khEco.tx(CH,d=>p.change(d,result,p.stockMax-1-count())));
  const last=queue('ruins','badger');assert(last.plan);assert(!put());pass();
  fail(()=>press('继续'));assert.equal(p.pending(CH,result),1);assert.equal(count(),p.stockMax-1);
  press('重试保存');assert.equal(p.pending(CH,result),0);assert.equal(count(saved()),p.stockMax);
  assert(khEco.tx(CH,d=>p.change(d,result,first+2-count())));
  result=top;
  for(const heroic of [false,true]){
    const start=rolls.length,n=count(CH,result);
    const box=queue('youdu','t_fei',heroic);assert.equal(box.plan,result);
    assert.deepEqual(rolls.at(-1),[4,heroic?'heroic':'raid']);assert.equal(rolls.length,start+1);
    const wrong=JSON.parse(khReadDisk());wrong.chars[wrong.cur].khLoot[0].plan='plan-stone3';
    assert.throws(()=>khCheckImport(wrong));
    pass();press('继续');assert.equal(count(saved(),result),n+1);
    assert(!queue('youdu','t_fei',heroic));assert.equal(rolls.length,start+1)
  }
  // 正式背包的图纸筛选、学习确认和配方切换，读写同一份库存。
  G=null;openMenu('bag');
  const recipe=craft.recipes[p.catalog[high].recipe],id=high;
  const page=(filter='plans')=>{
    ITEM_SEL='life:book:'+recipe.id+':'+filter;buildMenu();return $('#mbody').innerHTML
  };
  const learn=()=>{
    const btn=document.createElement('button'),root=document.createElement('div');
    btn.dataset={learnPlan:id};root.querySelectorAll=q=>q==='[data-learn-plan]'?[btn]:[];
    khFitBind(root);btn.onclick()
  };
  const total=count();
  assert.match(page(),/data-bjob="plans"/);assert.match(page(),/未学锻造|拜师学习锻造/);
  assert.equal((page().match(/data-bitem=/g)||[]).length,2);
  assert.equal((page('all').match(/data-bitem=/g)||[]).length,craft.list?.(CH).length??Object.keys(craft.recipes).length);
  assert(khEco.tx(CH,d=>{
    d.gather.trades=['forge'];d.gather.work={xp:{forge:recipe.need},seq:0,at:0,buffs:{},orders:{},stock:{},bag:0};
    d.mats={mine3:15,wood3:15};return true
  }));
  const tile='data-bitem="'+recipe.id+'"';
  assert.match(page(),/学习图纸/);assert(!page('ready').includes(tile));
  field();G.player.combat=true;openMenu('bag');
  assert(page().includes('data-learn-plan="'+id+'" disabled'));assert.equal(count(),total);
  G=null;openMenu('bag');
  page();learn();press('取消');assert.equal(count(),total);
  page();learn();fail(()=>press('确认学习'));assert.equal(count(),total);assert(!craft.inspect(CH,recipe.id).learnedPlan);
  page();learn();const second=press('确认学习');second();assert.equal(count(saved()),total-1);
  assert(craft.inspect(CH,recipe.id).learnedPlan);assert(page('ready').includes(tile));
  assert(!page().includes('data-learn-plan="'+id+'"'));assert.match(page(),/已学会/);
  assert(khEco.tx(CH,d=>p.change(d,id,1-total)));assert(!page().includes(tile));
  assert(page('all').includes(tile));assert.equal(count(saved()),0);
  // 三组联测。用真实摊位选一个高级图纸编号，高价卖单到期无人购买，不能覆盖待领位置。
  const market=khEco.get('market');
  if(actual&&market.addPlans){
    socWorld();CH.gold=40000;CH.khCorpses.auto=false;
    const trade=a=>market.trade(CH,a),book=()=>khEco.read(CH).market;
    // 同一张图纸不能同时学习和上架。确认前挂单会让旧操作失效，撤回才能学习。
    const plate='plan-plate3';
    assert(khEco.tx(CH,d=>p.change(d,plate,1)));assert(trade().ok);
    assert(craft.inspect(CH,'plate3').canLearn);
    const listPlate=()=>trade({kind:'sell',mat:plate,qty:1,start:900000,buy:950000,seq:book().seq});
    assert(listPlate().ok);assert(!p.learn(CH,plate));assert.equal(count(CH,plate),0);
    const placed=book().orders.find(o=>!o.seller&&o.mat===plate);
    assert(trade({kind:'cancel',id:placed.id}).ok);assert(p.learn(CH,plate));assert.equal(count(CH,plate),0);
    assert(!listPlate().ok);assert(craft.inspect(CH,'plate3').learnedPlan);
    let time=Date.now(),lot;
    khEco.now=()=>time;
    for(let n=0;n<16&&!lot;n++){
      time+=15*60000;assert(trade().ok);
      lot=book().orders.find(o=>o.seller&&p.catalog[o.mat]?.tier===3&&o.from+1800000>time)
    }
    assert(lot);result=lot.mat;
    const room=()=>count(CH,result),sell=()=>trade({kind:'sell',mat:result,qty:1,start:900000,buy:950000,seq:book().seq});
    assert(khEco.tx(CH,d=>p.change(d,result,p.stockMax-room())));assert(sell().ok);
    const own=book().orders.find(o=>!o.seller&&o.mat===result);assert(own);assert.equal(room(),9998);
    // 旧摊位在本单记 bids。共享市场按 shared 查实单，角色页的负数 id 只用于本人的操作和记录。
    const shared=typeof market.validWorld==='function';
    const escrow=()=>SAVE.khMarket.orders.find(o=>o.id===own.shared);
    if(shared){
      assert(market.validWorld(SAVE));assert(own.shared&&own.top===0&&own.by===null);
      const order=escrow();assert(order&&order.owner===CH.id&&order.mat===result&&order.qty===1);
      assert.equal(order.leader,null);assert.equal(order.top,0);
    }else assert(!own.bids.length);
    field();settle(at('greymane'));G=null;
    assert.equal(p.pending(CH,result),1);const waiting=snap(),ledger=JSON.stringify(SAVE.khMarket),disk=khReadDisk();
    const buy=trade({kind:'buy',id:lot.id});assert(!buy.ok&&buy.rejected);assert.match(buy.error,/空间|上限/);
    assert.equal(snap(),waiting);
    const cancel=trade({kind:'cancel',id:own.id});assert(!cancel.ok&&cancel.rejected);assert.match(cancel.error,/空间|上限/);
    assert.equal(snap(),waiting);assert.equal(JSON.stringify(SAVE.khMarket),ledger);assert.equal(khReadDisk(),disk);
    time+=12*3600000+60000; // 新单挂 12 小时
    const retained=()=>{
      const found=book().orders.some(o=>o.id===own.id);
      if(shared)assert.equal(!!escrow(),found);
      return found
    };
    assert(trade().ok&&retained());assert.equal(room(),9998);saved();
    const extras=rows()[0].items.length,items=()=>CH.bag.length+(CH.khStash?.length||0);
    const before=items(),cash=CH.gold,gain=rows()[0].gold;
    fail(()=>assert(!loot.recover(CH)));assert.equal(items(),before);assert.equal(CH.gold,cash);
    assert(loot.recover(CH));loot.recover(CH);assert.equal(room(),9999);assert.equal(CH.gold,cash+gain);
    assert.equal(items(),before+extras);assert(trade().ok&&retained());assert(sell().ok);
    assert(trade().ok&&!retained());assert(trade().ok);assert.equal(room(),9999);
    assert.equal(book().log.filter(e=>e.id===own.id&&e.kind==='expire').length,1);
    loadGame();assert(!p.pending(CH,result));assert.equal(count(saved(),result),9999);
    assert(!retained());assert.equal(book().log.filter(e=>e.id===own.id&&e.kind==='expire').length,1);
    if(shared)assert(market.validWorld(SAVE));
    console.log('真实摊位买入与撤回拒绝占位、流拍保留、同尸装备收取、腾位后一次性退回通过')
  }
  console.log('图纸掉落、附近拾取、自动、回滚、重进、伏雷原雷兕、首领周锁和背包学习通过 · '+(actual?'正式图纸模块':'独立接口夹具'))
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});

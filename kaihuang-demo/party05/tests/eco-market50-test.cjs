'use strict';
// node tests/eco-market50-test.cjs index.html [--from=换版前的本地入口] [--require50]
// 两个独立的正式入口内存环境。测试角色和整档只在本次进程中传递。
process.env.TZ='UTC';
const path=require('node:path'),sandbox=require('./world-sandbox.cjs');
const file=path.resolve(process.argv[2]||'index.html');
const from=process.argv.find(a=>a.startsWith('--from='))?.slice(7);
async function stage(task){
  const base=Date.UTC(2026,11,29,21),min=60000;
  let now=base;
  Date.now=()=>now;Math.random=MRND=mkRng(50136);
  if(task.disk){
    localStorage.setItem(SAVE_KEY,task.disk);
    assert(khCheckImport(JSON.parse(task.disk)));
  }
  boot();if(task.disk)loadGame();
  SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ticket='plan-plate3',space=task.oldFile?9997:9999;
  const m=khEco.get('market'),c=khEco.get('craft'),p=khEco.get('plans');
  const state=()=>CH.khEco.market,order=id=>state().orders.find(x=>x.id===id);
  const count=id=>p.catalog[id]?p.count(khEco.read(CH),id):khEco.read(CH).gather.work?.stock[id]||0;
  const change=(d,id,q)=>p.catalog[id]?p.change(d,id,q):c.changeStock(d,id,q);
  const move=(id,q)=>assert(khEco.tx(CH,d=>change(d,id,q)),id);
  const run=a=>{const result=m.trade(CH,a);assert(result.ok,JSON.stringify([a,result]));assert(m.valid(state()))};
  const snapshot=()=>JSON.stringify([CH.khEco,CH.gold,CH.bag,CH.eq]);
  const reject=a=>{
    const before=snapshot(),disk=khReadDisk();
    assert(!m.trade(CH,a).ok);assert.equal(snapshot(),before);assert.equal(khReadDisk(),disk);
  };
  const retryFail=a=>{
    const write=khWriteDisk;khWriteDisk=()=>false;
    try{reject(a)}finally{khWriteDisk=write}
  };
  const sell=(mat,qty=1)=>({kind:'sell',mat,qty,start:61,buy:100,seq:state().seq});
  const reload=()=>{assert(khCheckImport(JSON.parse(khReadDisk())));loadGame();assert(m.valid(state()))};
  if(!task.disk){
    assert(addChar(newChar('seal','human','mage','临时行商甲')));
    CH.gold=5000;
    assert(addChar(newChar('seal','human','mage','临时行商乙')));
    CH.gold=100000;CH.lv=40;socWorld();run();
    const old=['stone','plate','tonic','flask','patch','grip','tool','ration','dish','fitting','draught','pack','tack','camp','feast']
      .flatMap(k=>[1,2,3,4].map(t=>k+t));
    const paper=old.filter(id=>!id.endsWith('1')).map(id=>'plan-'+id);
    assert(khEco.tx(CH,d=>old.concat(paper).every(id=>change(d,id,2))));
    for(let i=0;i<24;i++)for(const mat of [old[i],paper[i]]){
      run(sell(mat));run({kind:'cancel',id:-state().seq});
    }
    assert.equal(state().log.length,48);
    const fresh=()=>state().orders.filter(o=>o.from===base&&o.seller);
    const stock=fresh().filter(o=>c.recipes[o.mat]),sheets=fresh().filter(o=>p.catalog[o.mat]);
    if(m.validWorld){
      // 按旧版 30/4 编号签发四张旧凭据，保留 48 条真实历史，新版不会凭空补货。
      const legacy=(mat,plan,n)=>{
        const id=(plan?500000000000:200000000000)+Math.floor(base/(15*min))*(plan?4:30)+n;
        const row={id,mat,qty:1,start:10,buy:90,from:base,seller:'旧摊主',bids:[],limit:0,placed:0,hold:0};
        state().orders.unshift(row);return row
      };
      stock[29]=legacy('pack4',false,30);stock[28]=legacy('flask4',false,29);
      sheets[0]=legacy('plan-grip2',true,1);sheets[1]=legacy('plan-stone3',true,2)
    }else{assert.equal(stock.length,30);assert(sheets.length>=2)}
    const ids=[stock[29].id,sheets[0].id,stock[28].id,sheets[1].id];
    // --from 使用真正的旧商品号。独立回归在原摊位固定旧货和三种报价走势。
    const keys=['pack4','plan-grip2','flask4','plan-stone3'];
    ids.forEach((id,i)=>{
      const o=order(id);if(!task.oldFile)o.mat=keys[i];
      if(task.oldFile)assert(!c.recipes[o.mat]?.legacy&&!p.catalog[o.mat]?.legacy);
      o.start=10;o.buy=90;o.bids=[{at:base+3*min,by:'临时竞买',cap:i===2?70:20}];
    });
    for(const id of ids.slice(0,3))run({kind:'bid',id,limit:60});
    run(sell('grip4',2));const sold=-state().seq;

    run(sell(ticket,2));const stuck=-state().seq;
    for(const id of [sold,stuck]){
      const o=order(id);
      if(o.shared){
        SAVE.khMarket.orders=SAVE.khMarket.orders.filter(v=>v.id!==o.shared);
        delete o.shared;delete o.top;delete o.by;delete o.second;delete o.end;o.limit=0;o.placed=0;o.bids=[];
      }
    }
    order(sold).bids=[{by:'临时买主',cap:100,at:base+5*min}];
    move(ticket,space);
    // 只让旧入口签发旧图。9997 张再退 2 张会挤占普通副本里那 1 张待领。
    if(task.oldFile){
      G=newDungeon(charStats(CH),'ruins',991,{auto:false,done:[]});
      G.bar=CH.bar;SCREEN='play';PAUSED=false;PEND=null;hudLayout();
      G.stageI=G.dg.stages.findIndex(s=>s.boss==='badger');G.stage=G.dg.stages[G.stageI];G.cleared=true;
      if(G.five)G.five.done=G.stageI+1;
      const roll=p.roll;p.roll=t=>{assert.equal(t,3);return ticket};
      try{khQueueLoot('badger',false)}finally{p.roll=roll}
      assert(khEco.get('loot').validBossPlan(CH.khLoot[0]));
      assert.equal(p.pending(CH,ticket),1);G=null;
    }
    assert(saveGame());reload();
    Object.assign(task,{ids,sold,stuck,disk:khReadDisk(),before:snapshot(),old,paper});
    return;
  }
  const {ids,sold,stuck,old,paper}=task;
  assert.equal(snapshot(),task.before);
  const oldData=()=>JSON.stringify([CH.gold,CH.khEco.mats,CH.khEco.gather,state().orders.filter(o=>!o.shared),state().log]);
  const previous=oldData();
  run();assert.equal(oldData(),previous);assert.equal(state().log.length,48);
  for(const key of old.concat(paper))assert.equal(count(key),key==='grip4'?0:key===ticket?space:2,key);
  if(task.oldFile)assert.equal(p.pending(CH,ticket),1);
  const [win,scroll,out,direct]=ids.map(order);
  for(const o of [win,scroll,out])assert.equal(o.hold,60);
  const initial=CH.gold;
  const buy={kind:'buy',id:direct.id};
  retryFail(buy);run(buy);reject(buy);assert.equal(count(direct.mat),3);
  const amount=count(scroll.mat);
  move(scroll.mat,9999-amount);
  now+=31*min;retryFail();run();reload();
  assert(!order(win.id)&&!order(out.id)&&!order(sold));
  assert.equal(count(win.mat),3);
  assert.equal(order(scroll.id).hold,60);assert.equal(count(scroll.mat),9999);
  assert.equal(order(stuck).qty,2);assert.equal(count(ticket),space);
  reject({kind:'cancel',id:stuck});
  assert.equal(CH.gold,initial-90+39+60+95);
  const blocked=snapshot();run();assert.equal(snapshot(),blocked);
  const again={kind:'relist',id:stuck,mat:ticket,qty:2,start:61,buy:100,seq:state().seq};
  reject({...again,mat:direct.mat});retryFail(again);run(again);reject(again);
  const replacement=-state().seq;
  assert.equal(order(replacement).qty,2);assert.equal(count(again.mat),space);
  assert(order(replacement).shared&&order(replacement).top===0);assert(saveGame());reload();
  move(scroll.mat,-1);
  if(task.oldFile){
    let buttons=[],done=0;
    popup=(_,h,actions)=>{buttons=actions};
    const press=t=>{const a=buttons.find(x=>x.t===t);assert(a,t);a.fn()};
    khRunLoot(()=>done++);
    for(let i=0;i<10&&buttons.some(a=>a.t==='放弃');i++)press('放弃');
    press('继续');assert.equal(done,1);assert.equal(p.pending(CH,ticket),0);
    assert.equal(count(ticket),9998);
    move(ticket,-1);
  }else move(ticket,-2);
  now+=86400000;retryFail();run();reload();run();
  assert.equal(count(scroll.mat),9999);assert.equal(count(ticket),9999);
  assert.equal(CH.gold,initial-90+39+60+95+39);
  for(const [id,kind] of [[win.id,'won'],[scroll.id,'won'],[out.id,'out'],[direct.id,'buy'],[sold,'sold'],[stuck,'relist'],[replacement,'expire']]){
    assert(!order(id));assert.equal(state().log.filter(x=>x.id===id&&x.kind===kind).length,1);
  }
  const settled=snapshot();
  pickChar(0);assert(!CH.khEco);assert.equal(CH.gold,5000);run();assert.equal(state().log.length,0);
  pickChar(1);assert.equal(snapshot(),settled);
  console.log('通过 · '+(task.oldFile?'换版前入口整档':'旧号整档')+' · 60 件旧制品、45 张旧图、48 条记录、三笔担保、满仓重挂、离线及异角色');
  const recipes=Object.values(c.recipes),sheets=Object.values(p.catalog);
  const dual=recipes.some(r=>r.legacy);
  const kinds={raw:0,part:0,made:0,plan:0},jobNames={mine:'采矿',herb:'采药',skin:'剥皮',wood:'伐木',fish:'钓鱼'};
  const catalog=m.items;
  assert(Object.isFrozen(catalog));
  assert.equal(new Set(catalog.map(r=>r.id)).size,dual?20+recipes.length+sheets.length:125);
  assert.equal(catalog.length,dual?20+recipes.length+sheets.length:125);
  for(const item of catalog){
    const raw=khEco.catalog[item.id],plan=p.catalog[item.id],r=c.recipes[plan?.recipe||item.id];
    const kind=raw?'raw':plan?'plan':r.part||r.usedBy?'part':'made';
    const job=raw?.skill||r.job;
    assert(Object.isFrozen(item));assert.equal(item.kind,kind);
    assert.equal(item.part,kind==='part');assert.equal(item.legacy,!!r?.legacy);
    assert.equal(item.jobKey,job);assert.equal(item.jobName,jobNames[job]||c.jobs[job].name);
    assert.equal(item.tier,raw?.tier||r.t);assert.equal(item.price,raw?.price||plan?.price||r.cost);
    assert.equal(item.name,raw?.name||plan?.name||c.grades[r.t-1]+r.name);
    assert.equal(item.skill,plan?'plan':job);
    assert.equal(item.job,raw?undefined:plan?job:c.jobs[job].name);
    if(!item.legacy)kinds[item.kind]++;
  }
  assert.deepEqual(kinds,dual?{raw:20,part:10,made:recipes.length-70,plan:sheets.length-45}:{raw:20,part:24,made:36,plan:45});
  assert.equal(snapshot(),settled);
  if(task.require50)assert(dual,'要求接入真实百工目录');
  if(dual){
    assert.deepEqual(recipes.filter(r=>r.legacy).map(r=>r.id),[...old]);
    assert.deepEqual(sheets.filter(r=>r.legacy).map(r=>r.id),[...paper]);
    assert([50,52].includes(recipes.filter(r=>!r.legacy).length));
    assert.equal(recipes.filter(r=>!r.legacy&&r.part).length,10);
    assert.equal(sheets.filter(r=>!r.legacy).length,recipes.length-70);
  }else{
    assert.equal(recipes.length,60);assert.equal(sheets.length,45);
    // 尚未接入生产候选时，只追加一个退出轮换的测试标记，不能把它刷进大厅。
    m.addCraft([{id:'testlegacy4',legacy:true,job:'锻造',skill:'forge',name:'旧货测试',price:10,tier:4}]);
  }
  const active=recipes.filter(r=>!r.legacy);
  for(const r of recipes){
    if(!count(r.id))move(r.id,1);
    const before=count(r.id),a=sell(r.id);
    run(a);reject(a);assert.equal(count(r.id),before-1);
    run({kind:'cancel',id:-state().seq});assert.equal(count(r.id),before);
  }
  if(dual&&c.hasKit){
    // 安装已消耗一件。拍卖行仅能出售同款未用的库存，不能把常备状态取出再卖。
    const kits=active.filter(r=>r.slot==='常备');
    assert.equal(kits.length,4);
    for(const {id} of kits){
      assert.equal(count(id),1);
      assert(c.act(CH,{kind:'use',id,seq:c.inspect(CH,id).seq}));
      assert(c.inspect(CH,id).bound);assert.equal(count(id),0);reject(sell(id));
      move(id,1);run(sell(id));assert.equal(count(id),0);reject(sell(id));
      run({kind:'cancel',id:-state().seq});assert.equal(count(id),1);
      reload();assert(c.inspect(CH,id).bound);assert.equal(count(id),1);
    }
    console.log('通过 · 4 种常备安装后不重复出售，多余实物仍可单独交易');
  }
  let plans=0;
  const seen=new Set(),valid=new Set(active.map(r=>r.id));
  let bought=false;
  for(let t=0;t<16;t++){
    now=Math.floor(now/(15*min)+1)*15*min;run();
    const fresh=state().orders.filter(o=>o.from===now&&o.seller);
    for(const o of state().orders.filter(o=>o.seller)){
      if(khEco.catalog[o.mat])continue;
      if(p.catalog[o.mat]){assert(!p.catalog[o.mat].legacy,o.mat);plans++;continue}
      assert(valid.has(o.mat),'不能模拟补给旧物 '+o.mat);seen.add(o.mat);
    }
    const lots=fresh.filter(o=>valid.has(o.mat));
    // 每人每种只挂一组。架上的每一单都能在总账里找到真实卖家。
    const book=new Map(m.orders().map(v=>[v.id,v]));
    assert(SAVE.khMarket.shelf.length<=600);
    for(const lot of lots){const v=book.get(lot.id);assert(v&&Number.isInteger(v.owner)&&v.mat===lot.mat&&v.qty===lot.qty)}
    assert.equal(new Set([...book.values()].map(v=>v.owner+':'+v.mat)).size,book.size);
    if(!bought&&lots.length){bought=true;
      const lot=lots[0],n=count(lot.mat),gold=CH.gold;
      const purchase={kind:'buy',id:lot.id};retryFail(purchase);run(purchase);reject(purchase);
      assert.equal(count(lot.mat),n+lot.qty);assert.equal(CH.gold,gold-lot.buy);
    }
  }
  assert(bought);assert(plans>0);assert(seen.size>0&&seen.size<=active.length);reload();
  console.log('通过 · '+(dual?'百工双目录':'原目录与旧货标记')+' · 全部制品寄售撤销、现货购买、16 批仅轮换在产商品、写盘失败回滚');
}
(async()=>{
  const args={oldFile:!!from,require50:process.argv.includes('--require50')};
  await sandbox(stage,args,from?path.resolve(from):file);
  await sandbox(stage,args,file);
})().catch(e=>{console.error(e);process.exitCode=1});

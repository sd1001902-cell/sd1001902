'use strict';
// 只用临时角色和内存存档，验证正式装配及跨组材料流转。
const sandbox=require('./world-sandbox.cjs');
sandbox(async function check(){
 boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 const flush=async()=>{for(let i=0;i<42;i++)await Promise.resolve()};
 const ch=Object.assign(newChar('seal','human','mage','青霁'),{lv:40,sex:'female',gold:215});
 lvLearn(ch);assert(addChar(ch));
 for(const key of ['market','gather','loot','art','sound','field14','field23','places','sea','north','raidmap'])assert(khEco.get(key),'未装配 '+key);
 const bag=()=>JSON.stringify([ch.eq,ch.bag,ch.gold,ch.pot]);
 const old=bag();
 const start=async z=>{
  if(z==='hollow'){G.pine.change('hollow','well');await flush()}else if(['bell','sun','pine','peach','waste'].includes(z))await South.enter(z);
  else if(z==='marsh')await QL.enter('bridge');
  else await Ridge.QL.enter(z);
  await flush();
  assert(G?.player);assert.equal(SCREEN,'play');
  assert(!KH_FAULT.open);
  if(z==='marsh')assert(G.ql);
  else assert.equal(G.zone.id,z);
 };
 const covered=new Set(),nIds=new Set();
 for(const zone of ['bell','sun','pine','peach','waste','hollow','marsh','youshan','zhuolu']){
   await start(zone);
   const list=khEco.nodes(G);
   const ids=[];
   if(zone==='bell'||zone==='sun'){
     const npc=Capital.locals().find(n=>n.kind==='market');
     assert(Capital.tap(npc.x,npc.y-12));assert.equal(SCREEN,'play');
     for(let t=0;t<2000&&G.pine.trip;t++){NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0}
     assert.equal(SCREEN,'npc');
     assert.equal(NPC_ON.id,'vendor');
     assert($('#nbody').innerHTML.includes('data-kheco="market"'));
     assert(!$('#nbody').innerHTML.includes('data-kheco="gather"'));
     khEco.get('market').open(()=>{});assert.equal(SCREEN,'pop');
     buildNpc('');uiShow('npc');closeNpc();
     assert.equal(Capital.tutors().length,10);
     Capital.service('quarter');
     assert($('#nbody').innerHTML.includes('data-kheco="quarter"'));
     assert(!/data-kheco="(gather|market|pot1|repair)"/.test($('#nbody').innerHTML));
     khEco.get('gather').open(()=>{});assert.equal(SCREEN,'pop');
     buildNpc('');uiShow('npc');
     closeNpc();assert.equal(SCREEN,'play');assert.equal(list.length,0);continue;
   }
   assert(list.length>0,zone+' 缺少采集物');
   if(zone==='zhuolu'){
     assert.equal(list.length,44);
     for(const skill of ['mine','wood','herb','fish']){
       const levels=[1,2,3,4].map(t=>list.filter(p=>p.skill===skill&&p.tier===t).length);
       assert.equal(levels.join(','),'1,2,4,4','涿鹿四档 '+skill)
     }
   }
   for(const p of list){
     const {id,x,y,tier,skill}=p;
     assert(Number.isFinite(x)&&Number.isFinite(y)&&typeof id==='string'&&!!id);
     assert(!nIds.has(id),'重复节点 '+id);nIds.add(id);ids.push(id);
     assert(khEco.catalog[skill+tier]&&skill!=='skin');
     if(G.pine)assert(DT.free(zone,x/G.pine.K,y/G.pine.KY),id+' 南境落点');
     if(G.ql)assert(QGeo.free(x,y,G.ql.sub),id+' 青岚泽落点');
     if(G.ridge)assert(Ridge.QGeo.free(x,y),id+' 北境落点');
     covered.add(skill);
   }
   assert.equal(JSON.stringify(ids),JSON.stringify(khEco.nodes(G).map(p=>p.id)));
   assert.equal(bag(),old);
   assert(saveGame());assert(khCheckImport(JSON.parse(khSerialize(SAVE)),true));
 }
 assert.equal(covered.size,4);
 // 基础层 56 + 25 + 27 + 44。另有水下 9 与云上 7，由 eco-field23-test 分层实测。
 assert.equal(nIds.size,152);
 // 正式采集点 → 材料包 → 订单冻结 → 撤回，验证写盘失败能重试且不能重复取回。
 await start('pine');
 const n=khEco.nodes(G).find(n=>n.skill==='herb'&&n.tier===1);
 assert(n);assert(khEco.tx(ch,d=>{d.gather.skills=['herb','skin'];return true}));
 const p=G.player;
 G.pine.p.x=n.x/G.pine.K;G.pine.p.y=n.y/G.pine.KY;
 CAM.x=p.x=n.x;CAM.y=p.y=n.y;G.calm=8;
 const tap=()=>khEcoScene.tap(G,...W2S(n.x+(n.dx||0),n.y+(n.dy||0)));
 assert(tap());
 for(let i=0;i<100;i++)khEcoScene.tick(G,.02);
 assert.equal(ch.khEco.mats.herb1,1);
 assert.equal(ch.khEco.gather.xp.herb,1);
 assert(!tap());
 await start('bell');
 const trade=a=>khEco.get('market').trade(ch,a).ok;
 assert(trade());
 const sell={kind:'sell',mat:'herb1',qty:1,start:8,buy:11,seq:ch.khEco.market.seq};
 assert(trade(sell));assert(!trade(sell));assert(!ch.khEco.mats.herb1);
 const id=ch.khEco.market.orders.find(o=>!o.seller).id,cancel={kind:'cancel',id};
 const write=saveGame,before=khSerialize(SAVE);
 try{
   saveGame=()=>false;
   assert(!trade(cancel));
   assert.equal(khSerialize(SAVE)===before,true);
 }finally{saveGame=write}
 assert(trade(cancel));assert(!trade(cancel));assert.equal(ch.khEco.mats.herb1,1);
 assert.equal(bag(),old);
 // 时钟误快再调回不能重复刷新行情、采集点或延长账本的逻辑时间。
 const time=khEco.now,at=ch.khEco.market.at,rows=JSON.stringify(ch.khEco);
 try{
   khEco.now=()=>at-86400000;
   assert(khEco.clockHint(at).includes('回拨'));
   assert(trade());
   assert.equal(JSON.stringify(ch.khEco)===rows,true);
   khEco.now=()=>at;
   assert.equal(khEco.clockHint(at),'');
 }finally{khEco.now=time}
 const result=khCheckImport(JSON.parse(khSerialize(SAVE)),true).chars[0];
 assert.equal(result.khEco.mats.herb1,1);assert.equal(result.khEco.gather.xp.herb,1);
 assert(result.khEco.gather.ready[n.id]>result.khEco.gather.at);
 console.log('PASS 双城入口、采集落点和编号、正式采摘挂拍、失败回滚、撤单去重与读档',nIds.size);
}).catch(e=>{console.error(e.stack?.slice(0,600));process.exitCode=1});

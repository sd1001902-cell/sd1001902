'use strict';
// node tests/eco31-device-test.cjs index.html。双端独立存储。云端与换机中转均为进程内模拟服务。
const assert=require('node:assert/strict');
const {fixture,page,key,prior}=require('./cloud-test.cjs');
const sandbox=require('./world-sandbox.cjs');
const ver='aaaaaaaaaaaa';
async function open(server,store){
  const p=page(server,store,true,ver);
  await p.calm();return p;
}
async function staleBoot(lostAck){
  const {server,a,b,code}=await fixture();
  assert(a.change(901));await a.sync();
  a.store.fail=key;assert(!a.change(950));server.dropAck=lostAck;await a.sync();
  assert.equal(server.rows.length,3);assert.equal(JSON.parse(a.store.getItem(key)).chars[1].gold,901);
  a.store.fail=null;server.offline=true;
  const old=await open(server,a.store);
  assert.equal(old.gold,901);assert(old.change(902));
  const back=await open(server,a.store);
  server.offline=false;back.fire('online');await back.tick();await back.calm();
  console.log('离线旧机重连',lostAck?'回执丢失':'已确认','本机',back.gold,'云端版本数',server.rows.length,'待核对',back.KC.block);
  assert.equal(server.rows.length,3,'离线旧档不得盖过已上传的 950 金');
  assert(back.KC.block);assert.equal(back.gold,902);
  await b.sync();assert.equal(b.gold,950);
  await back.preview(code);assert(!back.node('#kcLocal').classList['kh-relic']);
  await back.kcChoose(false);
  assert.equal(back.gold,950);assert.equal(JSON.parse(back.store.getItem(prior)).chars[1].gold,902);
  const again=back.reopen();await again.sync();assert.equal(server.rows.length,3);assert(!again.KC.block);
}
async function stillFull(){
  const {server,a,b}=await fixture();
  assert(a.change(901));await a.sync();
  a.store.fail=key;assert(!a.change(950));await a.sync();
  server.offline=true;
  const again=await open(server,a.store);
  assert.equal(again.gold,901);assert(!again.change(901));
  server.offline=false;again.fire('online');await again.tick();await again.calm();
  assert.equal(server.rows.length,3,'重开后仅更新本机在线时钟，存储仍满也不可上传旧主档');
  await b.sync();assert.equal(b.gold,950);
  a.store.fail=null;const next=await open(server,a.store);
  assert.equal(next.gold,950);assert.equal(server.rows.length,3);
}
async function social(){
  const {server,a,b}=await fixture();
  const c=b.save.chars[1];delete c.ksSoc;
  const before=b.kcProgressText(b.packed);
  c.ksSoc={fav:{},kick:{}};
  const empty=JSON.stringify(c.ksSoc);
  assert.equal(b.kcProgressText(b.packed),before);
  assert.equal(JSON.stringify(c.ksSoc),empty);
  b.select(1);assert(b.write());await b.sync();
  a.store.fail=key;assert(!a.change(770));await a.sync();
  assert(!a.KC.block,'仅初始化空社交表不应阻止另一端补传真实收入');
  const check=page(server);await check.pair(a.KC.meta.code);assert.equal(check.gold,770);
  assert.equal(before,b.kcProgressText(b.packed));
  for(const [field,value] of [['fav',1],['kick',1],['kick',-1],['future',{}]]){
    const actual={...c.ksSoc,[field]:field==='future'?value:{0:value}};
    c.ksSoc=actual;const raw=JSON.stringify(c.ksSoc);
    assert.notEqual(before,b.kcProgressText(b.packed),'真实社交记录或未知字段必须参与冲突判断');
    b.kcProgressText(b.save);
    assert.equal(JSON.stringify(c.ksSoc),raw);c.ksSoc={fav:{},kick:{}};
  }
  c.ksSoc={whispers:[],dm:{d:1,n:1,t:1}};
  assert.equal(before,b.kcProgressText(b.packed));
}
async function baseWithEmpty(){
  const f=await fixture(),{a,b}=f;
  a.save.chars[1].ksSoc={fav:{},kick:{}};
  a.select(1);assert(a.write());await a.sync();await b.sync();
  return {...f,b:b.reopen()}
}
async function reverse(){
  const {a,b}=await baseWithEmpty();
  const c=b.save.chars[1],snapshot=b.kcProgressText(b.packed);
  assert(c.ksSoc);delete c.ksSoc;
  assert.equal(b.kcProgressText(b.packed),snapshot);
  b.select(1);assert(b.write());await b.sync();
  assert(a.change(770));await a.sync();assert(!a.KC.block);
  await b.sync();assert.equal(b.gold,770);
}
async function socialConflict(legacy){
  const {server,a,b}=await baseWithEmpty(),name=key+'_cloud05';
  if(legacy){
    // 旧版把空社交表也写入比较摘要。使用升级前的真实字段顺序，不碰主档。
    const old=JSON.parse(a.kcProgressText(a.packed));
    old.chars[1].ksSoc={fav:{},kick:{}};
    const meta=JSON.parse(a.store.getItem(name));
    meta.stable=require('node:crypto').createHash('sha256').update(JSON.stringify(old)).digest('base64url');
    a.store.setItem(name,JSON.stringify(meta));
  }
  const local=a.reopen();
  b.select(1);b.save.chars[1].ksSoc={fav:{0:1},kick:{1:-1}};
  assert(b.write());await b.sync();const n=server.rows.length;
  assert(local.change(770));await local.sync();
  assert(local.KC.block);assert.equal(local.gold,770);assert.equal(server.rows.length,n);
  assert.equal(b.save.chars[1].ksSoc.kick[1],-1);
}
async function normal(){
  const {server,a,b}=await fixture();
  a.change(805);server.dropAck=true;await a.sync();
  const current=a.reopen();await current.sync();assert.equal(server.rows.length,2);
  await b.sync();assert.equal(b.gold,805);
  const peer=b.reopen();peer.change(806);await peer.sync();
  await current.sync();assert.equal(current.gold,806);
  const home=current.reopen();home.store.fail=key;assert(!home.change(807));await home.sync();
  home.store.fail=null;assert(home.change(808));await home.sync();
  assert(!home.KC.block);await peer.sync();assert.equal(peer.gold,808);
  const x=peer.reopen(),y=home.reopen();
  server.offline=true;x.change(809);await x.sync();
  server.offline=false;y.change(810);await y.sync();await x.sync();
  assert(x.KC.block);assert.equal(x.gold,809);assert.equal(y.gold,810);
  await x.preview(x.KC.meta.code);y.change(811);await y.sync();
  await assert.rejects(x.kcChoose(true),/重新预览/);
  await x.preview(x.KC.meta.code);await x.kcChoose(false);
  assert.equal(x.gold,811);assert.equal(JSON.parse(x.store.getItem(prior)).chars[1].gold,809);
}
async function transfer(kind){
  const {a,server}=await fixture(),fetchCloud=server.fetch;
  let packet,failDelete=false,failRead=false;
  server.fetch=async(url,opt)=>{
    const q=JSON.parse(opt.body);
    if(!q.op)return fetchCloud(url,opt);
    if(q.op==='put')packet=q;
    if(q.op==='remove'&&failDelete||q.op==='get'&&failRead)throw Error('断网');
    if(q.op==='remove'&&packet?.revoke===q.revoke)packet=null;
    const reply=q.op==='get'&&packet?.id!==q.id?{error:'missing'}:{ok:true,box:packet?.box,expires:Date.now()+60000};
    return {ok:true,json:async()=>reply};
  };
  const source=await open(server,a.store);
  const click=async(p,sel)=>{await p.node('#'+sel).onclick();await p.calm()};
  await click(source,'khMigrate');
  const send=source.node('#khSend').onclick();source.press('同意发送');await send;
  const code=source.node('#khOutput').value;assert(code&&packet);
  const dst=await open(server);assert(dst.seed());assert(dst.change(222));await dst.sync();
  const preview=async p=>{
    await click(p,'khMigrate');p.node('#khInput').value=code;await click(p,'khFetch')
  };
  await preview(dst);assert.equal(dst.node('#khReview').hidden,false);
  if(kind==='revoke')await click(source,'khCancelCode');
  if(kind==='offline')failRead=true;
  if(kind==='edit')assert(dst.change(223));
  if(kind==='retry')dst.store.fail=key;
  if(kind==='repeat')failDelete=true;
  await click(dst,'khAccept');
  if(kind==='repeat'){
    assert.equal(dst.gold,721);assert(packet);
    const later=await open(server,dst.store);assert(later.change(772));await later.sync();
    const n=later.KC.meta.base;
    await preview(later);
    if(!later.node('#khReview').hidden)await click(later,'khAccept');
    assert.equal(later.gold,772,'同机已经接收的临时码不能再次覆盖后续进度');
    assert.equal(later.KC.meta.base,n);return;
  }
  assert.equal(dst.gold,kind==='edit'?223:222,'换机条件改变不得自动安装');
  assert.equal(dst.reloads(),0);assert(dst.store.getItem(key+'_cloud05'));
  if(kind==='revoke'||kind==='edit')return;
  failRead=false;dst.store.fail=null;
  await click(dst,'khAccept');assert.equal(dst.gold,721);assert.equal(dst.reloads(),1);
  assert.equal(dst.store.getItem(key+'_cloud05'),null);assert(!packet);
  assert.equal(JSON.parse(dst.store.getItem(prior)).chars[1].gold,222);
}
async function migration(){
  boot();SND_ON=false;assert(addChar(newChar('seal','human','mage','素衣')));
  const earlier=JSON.parse(khSerialize(SAVE)),c=earlier.chars[0];
  const id=Object.values(ITEM).find(o=>o.id&&o.slot).id;
  earlier.khLost=[{path:c.id+'.bag',id}];
  const restored=khCheckImport(earlier,true);
  khPreviewSave(restored,'本地备份');
  assert.equal(khDraft.save.chars[0].khStash.filter(x=>x.id===id).length,1);
}
async function rotation({failure}){
  boot();SND_ON=false;assert(addChar(newChar('seal','human','mage','新柳')));
  const records=new Map();let t=Date.UTC(2027,0,1);
  Date.now=()=>t;
  // 仅代替对象仓库，安装、提交、回滚和轮换由正式入口执行。
  khUseArchive=()=>true;khMigrateArchives=async()=>{};
  khArchivePut=async(k,raw)=>{const row={k,t,raw};records.set(k,row);return {k,t}};
  khArchiveRemove=async k=>{records.delete(k)};
  khArchiveList=async prefix=>[...records.values()].filter(r=>r.k.startsWith(prefix)).sort((a,b)=>b.t-a.t);
  const install=gold=>{const next=JSON.parse(khReadDisk());next.chars[0].gold=gold;return khInstallSave(next)};
  await install(100);t+=1000;await install(200);
  const before=[...records.keys()];
  if(failure){
    const commit=khStoreMain;khStoreMain=()=>{throw Error('模拟写入失败')};
    try{await assert.rejects(install(300),/未导入/)}finally{khStoreMain=commit}
    assert.deepEqual([...records.keys()],before,'写盘失败只撤回本次追加的备份');
  }
  t-=86400000;await install(300);await Promise.resolve();
  const kept=[...records.values()].map(r=>JSON.parse(r.raw).chars[0].gold);
  assert.deepEqual(kept,[100,200],'校时后也能撤回最近两次换档');
}
const cases=[
  ['双端往返、丢回执、同页腾位、两端离线分歧和预览过时',normal],
  ['写满后离线重开两次',()=>staleBoot(false)],
  ['写满且丢回执后离线重开两次',()=>staleBoot(true)],
  ['重开后存储仍满，腾位后取回云端',stillFull],
  ['空人情表不挡另一端补传，真实社交变化仍核对',social],
  ['空对象变为缺失不应覆盖新增的 49 金',reverse],
  ['人情与组队记录变化遇到另一端新增收入须暂停',()=>socialConflict(false)],
  ['旧版比较摘要升级后，分歧仍需核对',()=>socialConflict(true)],
  ...Object.entries({revoke:'预览后撤销',offline:'确认时断网再试',edit:'确认前本机进度变化',retry:'写入失败重试',repeat:'中转删除失败后重复输入'}).map(([k,label])=>['临时换机 · '+label,()=>transfer(k)]),
  ['旧档补发装备再预览',()=>sandbox(migration)],
  ['回拨换档保留备份',()=>sandbox(rotation,{failure:false})],
  ['未提交的回撤副本不挤掉旧档',()=>sandbox(rotation,{failure:true})]
];
(async()=>{
  for(const [name,run] of cases)try{await run();console.log('通过 · '+name)}
  catch(e){console.error('失败 · '+name+' '+e.message.slice(0,112)+' '+e.stack.split('\n').find(l=>l.includes(' at ')));process.exitCode=1}
})();

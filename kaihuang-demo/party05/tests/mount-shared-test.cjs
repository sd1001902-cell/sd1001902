'use strict';
// node tests/mount-shared-test.cjs [index.html]。仅使用临时角色和内存存储。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const {webcrypto}=require('node:crypto');
const assert=require('node:assert/strict');

async function trial(){
  loadGame();SND_ON=false;
  let seq=0;
  const make=cls=>newChar('seal','human',cls,'QA'+(++seq));
  const legacy=chars=>({v:1,chars,cur:0,set:{snd:0,low:0},khWardrobe:1,khOldSupply:1});
  const reload=()=>{check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));loadGame()};
  const owned=(ch,...ids)=>{
    for(const id of ids){
      check.ok(khMountOwned(ch,id),'未共享 '+id);
      check.equal(khHeldState(ch,id),'已驯服');
    }
  };

  // 用两个各自已有坐骑的角色模拟旧版。等级、碎片和秘境纪录各归本人。
  const first=make('mage'),second=make('warrior');
  first.lv=LV_CAP;lvLearn(first);
  first.mounts={horse:true};first.khSaddle='horse';first.khMounted=1;
  first.ksBest=Object.fromEntries(KS_DG.map(dg=>[dg,{lv:10,time:ksLimit(dg,10),inTime:true}]));
  first.khKunScales=KH_KUN_COST;second.khKunScales=2;
  second.mounts={fox:{time:Date.now(),boss:'jiuweihu',kills:3}};
  second.khSaddle='fox';second.khMounted=1;
  localStorage.setItem(SAVE_KEY,JSON.stringify(legacy([first,second])));
  loadGame();
  const rides=()=>SAVE.chars.map(c=>khRideOf(c));
  check.deepEqual(rides(),['horse','fox']);
  check.equal(ksScore(CH),1200);check.equal(ksScore(SAVE.chars[1]),0);
  for(const c of SAVE.chars)owned(c,'horse','fox','starstag');
  check.ok(!khMountGrant(CH,'fox'),'重复掉落不再登记');
  check.ok(!khMountClaimable(CH,'horse'));
  check.ok(khMountChoose(CH,'fox'));pickChar(1);
  check.ok(khMountChoose(CH,'starstag'));check.equal(ksScore(CH),0);
  check.ok(!ksWear(CH,'cape',saveGame),'共享坐骑不能解锁其他角色的秘境外观');
  reload();
  check.deepEqual(rides(),['fox','starstag']);
  check.equal(CH.khKunScales,2);check.ok(!khKunReady(CH));
  check.ok(khTradeKun(SAVE,CH),'其他角色的碎片不可用');
  check.ok(!khMountOwned(CH,'jukun'));

  // 一名角色掷点获胜，另一名不能重复需求，双方都保持原骑乘选择。
  const wing=()=>khWingLot(CH,[{kind:'pc',name:CH.name,cls:CH.cls,race:CH.race,fac:CH.fac}],'nt_dragon',1);
  check.ok(khAwardWing(CH,wing(),'need',()=>.5));
  pickChar(0);owned(CH,'emberwing');check.ok(!khAwardWing(CH,wing(),'need',()=>.5));
  check.deepEqual(rides(),['fox','starstag']);
  // 骑着逐月灵鹿去兑换巨鲲，失败继续骑灵鹿，成功换骑且不影响披风。
  check.ok(khKunReady(CH));check.ok(khMountChoose(CH,'starstag'));
  check.ok(ksWear(CH,'cape',saveGame));reload();
  const before=khReadDisk();
  localStorage.fail=SAVE_KEY;
  try{check.match(khTradeKun(SAVE,CH),/保存/)}finally{localStorage.fail=null}
  check.equal(khReadDisk(),before);check.deepEqual(rides(),['starstag','starstag']);
  check.equal(CH.khKunScales,KH_KUN_COST);
  for(const c of SAVE.chars)check.ok(!khMountOwned(c,'jukun'),'失败的领取不能留下共享记录');
  check.equal(khTradeKun(SAVE,CH),'');check.equal(CH.khKunScales,0);check.ok(ksShows(CH,'cape'));
  pickChar(1);owned(CH,'jukun');check.equal(CH.khKunScales,2);
  check.deepEqual(rides(),['jukun','starstag']);
  CH.khKunScales=KH_KUN_COST;
  check.ok(!khKunReady(CH));check.ok(khTradeKun(SAVE,CH));check.equal(CH.khKunScales,KH_KUN_COST);
  check.ok(khStableClaim(SAVE,CH,'jukun',KH_STABLE_GIFTS.jukun.flag));
  check.ok(!SAVE.khJukunGift,'不能消耗已共享坐骑的赠礼资格');

  // 1 级新角色可直接点野外坐骑按钮。上马、下马均不修改其他角色的选择。
  const all=['horse','fox','starstag','emberwing','jukun'];
  check.ok(addChar(make('priest')));owned(CH,...all);
  const field={kind:'field',state:'play',player:{alive:true},calm:10};
  LW=844;LH=390;hudLayout();toast=sfx=()=>{};
  check.equal(CH.lv,1);check.ok(khMountAvailable(field));
  check.ok(!khMountAvailable({...field,kind:'arena'}));
  const fresh=JSON.stringify(CH);
  localStorage.fail=SAVE_KEY;
  try{check.ok(khMountTap(field,HUD.mount))}finally{localStorage.fail=null}
  check.equal(JSON.stringify(CH),fresh);check.ok(!field.khRide);
  check.ok(khMountTap(field,HUD.mount));check.ok(field.khRide&&field.khRide===khRideOf(CH));
  check.deepEqual(rides(),['jukun','starstag',field.khRide]);
  check.ok(khMountTap(field,HUD.mount));check.deepEqual(rides(),['jukun','starstag','']);
  check.ok(khMountChoose(CH,'horse'));check.deepEqual(rides(),['jukun','starstag','horse']);

  // 从新角色的山海志复核共享坐骑、首获来源与掷点。只替换页面容器。
  let view='';
  const list={querySelector:()=>null},root={querySelector:q=>q==='.jList'?list:null,querySelectorAll:()=>[]};
  document.querySelector=q=>q==='#pbody .khJ'?root:null;
  popup=(_,html)=>{view=html};
  function journal(section,id){
    khCollectionPage(()=>{},section,id,false);
    const article=view.match(/<article[^>]*>([\s\S]*?)<\/article>/)?.[1];
    check.ok(article?.includes(KH_MOUNTS[id].n)&&article.includes('已驯服'),id+' 未收录');
    return article;
  }
  check.match(journal('mount','fox'),/第 3 次击杀/);
  check.match(journal('found','emberwing'),/51 点/);
  check.match(journal('mount','starstag'),/1200/);
  check.match(journal('found','jukun'),/碎片兑换/);

  // 删除解锁角色时，写入失败要完整回滚，成功则永久保留共享记录。
  const active=CH,raw=khReadDisk(),prior=JSON.stringify(SAVE);
  localStorage.fail=SAVE_KEY;
  try{check.equal(delChar(0),false)}finally{localStorage.fail=null}
  check.equal(khReadDisk(),raw);check.equal(CH,active);check.equal(JSON.stringify(SAVE),prior);
  check.ok(delChar(0));pickChar(0);reload();
  check.deepEqual(rides(),['starstag','horse']);
  for(const c of SAVE.chars){owned(c,...all);check.equal(ksScore(c),0)}
  check.match(journal('found','jukun'),/碎片兑换/);

  // 备份和整档替换不能串档。
  check.throws(()=>khCheckImport({...SAVE,khStable:{unknown:{time:0}}}));
  check.throws(()=>khCheckImport({...SAVE,khStable:{horse:{time:-1}}}));
  const packed=await khPackSave(SAVE);
  const other=make('warrior');other.name=CH.name;
  await khInstallSave(legacy([other]));loadGame();
  check.equal(CH.id,other.id);
  for(const id of all)check.ok(!khMountOwned(CH,id),'同名跨档误继承 '+id);
  await khInstallSave(await khUnpackSave(packed));loadGame();
  check.deepEqual(rides(),['starstag','horse']);
  for(const c of SAVE.chars)owned(c,...all);

  // 五只团本坐骑：每次 2%，同一个首领打倒 25 次没出，下次必给。旧档按已有的累计击杀接着算。
  khOrangeRoll=()=>null;
  const hero=make('mage');hero.lv=LV_CAP;
  await khInstallSave(legacy([hero]));loadGame();
  const pc={kind:'pc',name:CH.name,cls:CH.cls,race:CH.race,fac:CH.fac,lv:LV_CAP},mate={kind:'bot',name:'同伴',cls:'warrior',race:'human',fac:CH.fac,lv:LV_CAP};
  const raidRides={t_qiongqi:'qiongqi',t_taotie:'taotie',tq_kunpeng:'kunpeng',tq_gonggong:'dragon',nt_dragon:'emberwing'};
  check.deepEqual(KH_MOUNT_RAID.slice().sort(),Object.keys(raidRides).sort());
  const beat=(boss,roll)=>rollLoot(CH,boss,[pc,mate],()=>roll,false)[0];
  for(const [boss,id] of Object.entries(raidRides)){
    check.equal(khMountDrop(boss),id);check.equal(khMountChance(boss),.02);
    for(let n=1;n<=KH_MOUNT_PITY;n++){const row=beat(boss,.9999);check.ok(!row.mount&&!row.teamMount,id+' 第 '+n+' 次不该出')}
    check.equal(khLootInfo(boss,null,CH.cls,false,CH).mount,1);
    const row=beat(boss,.9999);
    check.equal(row.mount,id,'第 26 次必给');check.ok(!row.teamMount,'保底不再掷点');owned(CH,id);
    check.equal(CH.mounts[id].kills,KH_MOUNT_PITY+1);
    check.equal(khMountChance(boss,CH),.02,'有了就不再走保底');
  }
  // 没到保底时幼龙照旧全团掷点。旧档攒够次数的，换新版后下一次就给。
  delete CH.mounts.emberwing;delete CH.khFinds.emberwing;CH.dg.nt_dragon=KH_MOUNT_PITY-1;
  check.ok(beat('nt_dragon',.0001).teamMount?.wing);check.ok(!khMountOwned(CH,'emberwing'));
  check.equal(beat('nt_dragon',.9999).mount,'emberwing');
  check.equal(khMountChance('greymane',CH),.001);check.equal(khMountChance('t_fei',{dg:{t_fei:99}}),.003);
  reload();owned(CH,...Object.values(raidRides));
}

const file=process.argv[2]||'index.html';
const src=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(src,'未找到游戏入口');
const disk=new Map(),context={
  check:assert,crypto:webcrypto,TextEncoder,TextDecoder,atob,btoa,
  window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},setInterval(){},
  localStorage:{
    getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),
    setItem(k,v){if(this.fail===k)throw Error('模拟磁盘空间不足');disk.set(k,v)}
  }
};
new Script(src.replace('/* party05-end */',()=>'globalThis.done=('+trial.toString()+')();'),{filename:file})
  .runInNewContext(context,{timeout:12000});
context.done.then(()=>console.log('通过 · 同档坐骑共享、独立骑乘和进度、重载、掷点、团本坐骑保底、兑换回滚、删除、备份和跨档隔离'))
  .catch(e=>{console.error(e);process.exitCode=1});

'use strict';
// node tests/dress-collection-test.cjs index.html。仅用内存档和本地临时角色。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm');
const {webcrypto}=require('node:crypto'),assert=require('node:assert/strict');
async function trial(){
  loadGame();SND_ON=false;
  let seq=0;
  const make=(cls,sex)=>Object.assign(newChar('seal','human',cls,'试衣'+(++seq)),{sex});
  const old=chars=>({v:1,chars,cur:0,set:{snd:0,low:0},khWardrobe:1,khOldSupply:1});
  const disk=()=>JSON.parse(khReadDisk());
  const fail=fn=>{localStorage.fail=true;try{check.equal(fn(),false)}finally{localStorage.fail=false}};
  const all=()=>[1,2,3,4].map(khDressOwned);
  const ids=['panmu','baisuo','zhenyuan','baishou','wulie'];
  const best=()=>Object.fromEntries(KS_DG.map(id=>[id,{lv:15,time:KS_TRAIL_LIMIT,limit:KS_TRAIL_LIMIT,inTime:true}]));
  const a=make('hunter','female'),b=make('mage','male'),c=make('mage','female');
  for(const id of ids.slice(0,4))khRecordElite(a,id);
  khRecordElite(a,ids[0]);khRecordElite(b,ids[4]);
  a.dg.tq_zhurong=20;b.khBossHonors={tq_chen:1};
  a.ksScore=2600;a.ksBest=best();
  a.ksBest[KS_DG[0]].lv=14;a.ksBest[KS_DG[1]].time=72;a.ksBest[KS_DG[2]].time=1;
  b.ksBest={[KS_DG[0]]:best()[KS_DG[0]]};
  localStorage.setItem(SAVE_KEY,JSON.stringify(old([a,b,c])));loadGame();
  check.equal(khDressProgress(CH,1),4);check.equal(khFindKills(CH,ids[0]),2);
  check.equal(khDressProgress(CH,2),0);check.equal(khDressProgress(CH,3),1699);
  check.deepEqual(all(),[false,false,false,false],'不得拼角色、数重复精英、用普通击杀或直接读取缓存分');
  const raw=khReadDisk(),before=JSON.stringify(SAVE),base=khVanityLook(CH);
  for(const n of [1,2,3]){
    const shown=khDressPreview(CH,base,n);
    check.equal(shown.dress,n);check.notEqual(shown,base);check.equal(base.dress,undefined);
    check.equal(khDressWear(CH,n),false);
  }
  check.equal(khReadDisk(),raw);check.equal(JSON.stringify(SAVE),before,'试穿或查询写了档');
  check.ok(!khDressWear({...CH},0));check.ok(khDressOwned(0));
  for(const n of [-1,1.5,'1',true,4,5])check.ok(!khDressWear(CH,n));

  // 刚达成就删号也要保存。写满时回滚删除、共享收藏和当前选择。
  khRecordElite(CH,ids[4]);
  check.ok(khDressOwned(1));check.ok(!SAVE.khDresses);
  fail(()=>delChar(0));check.equal(SAVE.chars.length,3);check.equal(khReadDisk(),raw);check.ok(!SAVE.khDresses);
  check.ok(delChar(0));loadGame();pickChar(0);check.deepEqual(all(),[true,false,false,false]);
  check.equal(khDressProgress(CH,1),1);
  check.ok(khDressWear(CH,1));check.equal(disk().chars[0].khDress,1);
  check.equal(khDressId(SAVE.chars[1]),0);check.equal(khDressId({...CH}),0);

  // 旧档读入和整档导入都从原始记录恢复三套。原坐骑装饰、称号、披风、染色照旧。
  khRecordElite(a,ids[4]);a.khBossHonors={tq_zhurong:1};a.khBossWear='tq_zhurong';
  a.ksBest=best();a.ksDress={title:'peak',cape:true};
  const legacy=old([a,b,c]);
  const repaired=khCheckImport(JSON.parse(JSON.stringify(legacy)),true);
  check.deepEqual(repaired.khDresses,{1:1,2:1,3:1});check.ok(!legacy.khDresses);
  await khInstallSave(legacy);loadGame();
  check.deepEqual(all(),[true,true,true,false]);check.equal(khDressSync(),false);
  check.equal(khDressProgress(CH,3),1700);check.equal(bpTrim(CH),'tq_zhurong');
  check.equal(ksHonorTitle(CH),'山海问鼎');check.ok(ksShows(CH,'cape'));
  check.ok(khVanityApply(CH,{chest:{dye:'jade'}}));
  const stats=()=>JSON.stringify([charStats(CH),charStats(CH,true),CH.eq,CH.vanity,CH.bag,CH.ksDress,CH.khBossHonors]);
  const baseline=stats();
  for(const n of [2,3,0]){
    check.ok(khDressWear(CH,n));check.equal(khDressId(CH),n);check.equal(stats(),baseline);
  }
  check.ok(khDressWear(CH,2));const raw2=khReadDisk();
  fail(()=>khDressWear(CH,3));fail(()=>khDressWear(CH,0));
  check.equal(khDressId(CH),2);check.equal(khReadDisk(),raw2);
  check.ok(khDressWear(SAVE.chars[1],3));loadGame();
  check.deepEqual(SAVE.chars.map(khDressId),[2,3,0]);
  check.ok(delChar(0));pickChar(0);check.deepEqual(all(),[true,true,true,false]);
  check.equal(khDressProgress(CH,2),0);check.equal(ksHonorTitle(CH),'');

  // 此处只验已核准发放之后的存档接口，不模拟兑换授权。
  check.ok(!khDressWear(SAVE.chars[1],4));
  const prior=SAVE.khDresses;
  check.ok(khDressGrantLimited(SAVE));check.ok(!khDressGrantLimited(SAVE));
  check.ok(!prior[4]);check.ok(!khDressWear(CH,4));
  check.ok(khDressWear(SAVE.chars[1],4));loadGame();
  check.deepEqual(SAVE.chars.map(khDressId),[3,4]);
  check.ok(addChar(make('hunter','female')));check.ok(!khDressWear(CH,4));
  check.ok(khDressWear(CH,1));check.equal(khDressId(CH),1);
  const packed=await khPackSave(SAVE);
  for(const value of [null,[],{1:0},{5:1},{'01':1},{4:true}])
    check.throws(()=>khCheckImport({...disk(),khDresses:value},true),/时装/);
  for(const n of [4,'1',null,-1,5]){
    const bad=disk();bad.chars[0].khDress=n;check.throws(()=>khCheckImport(bad,true),/时装/);
  }
  const missing=disk();delete missing.khDresses[4];check.throws(()=>khCheckImport(missing,true),/时装/);
  const other=make('mage','female');other.name=SAVE.chars[1].name;
  await khInstallSave(old([other]));loadGame();check.deepEqual(all(),[false,false,false,false]);
  await khInstallSave(await khUnpackSave(packed));loadGame();check.deepEqual(SAVE.chars.map(khDressId),[3,4,1]);
  while(SAVE.chars.length)check.ok(delChar(0));
  loadGame();check.ok(addChar(make('mage','female')));check.deepEqual(all(),[true,true,true,true]);
  check.equal(khDressId(CH),0);check.ok(khDressWear(CH,4));
}
const file=process.argv[2]||'index.html',src=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(src,'未找到正式入口');
const mem=new Map(),ctx={
  check:assert,crypto:webcrypto,TextEncoder,TextDecoder,atob,btoa,
  window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},setInterval(){},
  localStorage:{getItem:k=>mem.get(k)??null,removeItem:k=>mem.delete(k),
    setItem(k,v){if(this.fail)throw Error('模拟空间不足');mem.set(k,v)}}
};
new Script(src.replace('/* party05-end */',()=>'globalThis.done=('+trial.toString()+')();'),{filename:file}).runInNewContext(ctx,{timeout:30000});
ctx.done.then(()=>console.log('通过 · 时装按角色达成、同档共享、试穿、穿脱、限定职业、原有奖励、失败回滚、删除及整档迁移'))
  .catch(e=>{console.error(e);process.exitCode=1});

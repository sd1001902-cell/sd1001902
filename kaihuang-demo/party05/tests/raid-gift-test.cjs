'use strict';
// 独立内存角色与随机测试码。每种选择都从另一份存档开始，不连接云端。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const {randomBytes,createHash}=require('node:crypto');
const check=require('node:assert/strict');

async function trial(){
  loadGame();
  KH_RAID_GIFT.digest=digest;
  const redeem=(raw=code,open=()=>true)=>khRedeemGift(raw,open);
  const raids=['youdu','tianqing','night'];
  const first=raidBosses('night')[0];
  addChar(newChar('seal','human','mage','重置甲'));
  raidMark(CH,first,true);
  const other=JSON.stringify(CH.khHeroWeek);
  const preview=await redeem();
  check.deepEqual(preview.options.map(o=>o.key),['night:1']);
  check.ok(!CH.raid&&!SAVE.khRaidResetGift,'取消预览不补写普通周记录');
  const hero=newChar('seal','human','hunter','重置乙');
  hero.lv=40;hero.qd.q11=1;
  addChar(hero);
  check.ok((await redeem()).error,'空进度不应使用');
  for(const id of raids)for(const b of raidBosses(id)){
    for(const h of [false,true])raidMark(CH,b,h);
    CH.dg[b]=2;
  }
  CH.khKunScales=4;
  check.ok(saveGame());
  const initial=JSON.stringify(SAVE);
  if(key==='all'){
    check.ok((await redeem(code.slice(0,-1)+(code.endsWith('A')?'B':'A'))).error);
    check.ok((await redeem(code,()=>false)).error);
    const stale=redeem();
    pickChar(0);check.ok((await stale).error);pickChar(1);
    const switched=await redeem();
    pickChar(0);check.ok(switched.confirm(key).error);pickChar(1);
    check.ok((await redeem()).confirm('night:2').error);
    const old=await redeem();
    clock.now+=7*86400000;
    check.ok(old.confirm(key).error,'跨周确认失效');
    check.ok((await redeem()).error);
    clock.now-=7*86400000;
    localStorage.fail=true;
    check.ok((await redeem()).confirm(key).error);
    localStorage.fail=false;
    check.equal(JSON.stringify(SAVE),initial,'写失败保留原进度和使用资格');
    check.equal(JSON.stringify(JSON.parse(khReadDisk())),initial);
  }
  const [plan,repeated]=await Promise.all([redeem('  rr-'+code.slice(2).toLowerCase()+'  '),redeem()]);
  check.equal(JSON.stringify(SAVE),initial,'预览不能修改进度');
  check.equal(plan.options.length,7);
  check.ok(plan.options.some(o=>o.key===key&&o.label));
  check.ok(plan.confirm(key).message);
  check.ok(repeated.confirm(key).error,'连续提交只生效一次');
  check.ok(!khReadDisk().includes(code));
  loadGame();
  check.equal(SAVE.khRaidResetGift,1);
  check.equal(JSON.stringify(SAVE.chars[0].khHeroWeek),other);
  check.equal(CH.khKunScales,4);
  check.deepEqual(CH.dg,JSON.parse(initial).chars[1].dg);
  for(const id of raids)for(const h of [false,true]){
    const reset=key==='all'||key===id+':'+Number(h);
    check.equal(raidFrom(CH,id,h),reset?0:-1);
  }
  if(key!=='night:1')return;
  const data=await khUnpackSave(await khPackSave(SAVE));
  check.equal(data.khRaidResetGift,1);
  check.throws(()=>khCheckImport({...data,khRaidResetGift:2}),/重置/);
  check.deepEqual(data.chars[1].khHeroWeek.done,CH.khHeroWeek.done);
  pickChar(0);check.ok((await redeem()).error);pickChar(1);
  // 重打重新结算一次，同一场的重复事件仍被拦截。
  G=newDungeon(charStats(CH),'night',78,{done:raidWeek(CH,true).done.slice(),heroic:true,from:0});
  khQueueLoot(first,false);khQueueLoot(first,false);
  check.equal(CH.dg[first],3);
  check.equal(CH.khLoot.length,1);
  check.ok(CH.khLoot[0].heroic&&!CH.khLoot[0].first);
  check.deepEqual(raidWeek(CH,true).done,[...data.chars[1].khHeroWeek.done,first]);
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js);
const script=new Script(js.replace('/* party05-end */',()=>'globalThis.result=('+trial+')()'),{filename:file});
async function main(){
  for(const key of ['all','youdu:0','youdu:1','tianqing:0','tianqing:1','night:0','night:1']){
    const disk=new Map(),clock={now:new Date(2027,0,6,12).getTime()};
    const code='RR'+Array.from(randomBytes(16),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
    const env={
      key,clock,check,code,digest:createHash('sha256').update(code).digest('base64url'),
      crypto,TextEncoder,TextDecoder,atob,btoa,Date:class extends Date{static now(){return clock.now}},
      window:{addEventListener(){}},document:{querySelectorAll:()=>[],head:{insertAdjacentHTML(){}}},setInterval(){},
      localStorage:{getItem:k=>disk.get(k)??null,setItem(k,v){if(this.fail)throw Error('写入失败');disk.set(k,v)},removeItem:k=>disk.delete(k)}
    };
    script.runInNewContext(env,{timeout:12000});
    await env.result;
  }
  console.log('通过 · 团本重置六种单选与全选、取消、跨周、切角、重复、写入回滚、备份和再结算');
}
main().catch(e=>{console.error(e);process.exitCode=1});

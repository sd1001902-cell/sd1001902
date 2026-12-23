'use strict';
// node tests/gold-gift-test.cjs [index.html]。礼码与角色在本进程内临时生成，存档只写内存。
const {readFileSync}=require('node:fs');
const {randomBytes,createHash,webcrypto}=require('node:crypto');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

async function trial(){
  loadGame();SND_ON=false;
  check.equal(KH_GOLD_GIFT.prefix,'JB');check.equal(KH_GOLD_GIFT.amount,20000);
  KH_GOLD_GIFT.digest=testDigest;
  const add=cls=>check.ok(addChar(newChar('seal','human',cls,'QA'+SAVE.chars.length)));
  add('mage');CH.gold=731;add('warrior');CH.gold=83;
  CH.bag=Array(khBagCap(CH)).fill('w_sword');
  check.ok(saveGame());SCREEN='pop';
  const claim=(raw=code,open=()=>true)=>khRedeemGift(raw,open);
  async function reject(why,raw,open){
    const before=JSON.stringify(SAVE),disk=khReadDisk();
    const result=await claim(raw,open);
    check.ok(result.error&&!result.message,why);
    check.equal(JSON.stringify(SAVE),before,why);check.equal(khReadDisk(),disk,why);
  }
  await reject('截断',code.slice(0,-1));
  await reject('错码',code.slice(0,-1)+(code.endsWith('A')?'B':'A'));
  let open=true;
  const cancel=reject('校验中关闭弹窗',code,()=>open);open=false;await cancel;
  const pending=claim();pickChar(0);check.ok((await pending).error);pickChar(1);
  check.equal(SAVE.chars[0].gold,731);check.equal(CH.gold,83);check.ok(!SAVE.khGoldGift);
  G={kind:'dungeon'};await reject('副本中');G=null;
  SCREEN='city';await reject('未打开兑换窗口');SCREEN='pop';
  KC.block=true;await reject('云端冲突');KC.block=false;
  // 允许忙碌时直接拒绝，若等待同步则必须在同步完成后重新检查弹窗。
  KC.busy={then(done){SCREEN='menu';done()}};
  await reject('同步期间关闭窗口',code,()=>SCREEN==='pop');
  KC.busy=null;SCREEN='pop';
  CH.gold=Number.MAX_SAFE_INTEGER;await reject('余额越界');CH.gold=83;
  const write=khWriteDisk;let attempts=0;
  try{khWriteDisk=()=>{attempts++;return false};await reject('保存失败回滚')}
  finally{khWriteDisk=write}
  check.ok(attempts>0);

  const other=JSON.stringify(SAVE.chars[0]),bag=CH.bag.slice();
  const pasted=' jb—'+code.slice(2).toLowerCase()+' ';
  const results=await Promise.all([claim(pasted),claim(pasted)]);
  check.equal(results.filter(r=>r.message).length,1);check.equal(results.filter(r=>r.error).length,1);
  check.equal(SAVE.khGoldGift,1);check.equal(CH.gold,20083);check.deepEqual(CH.bag,bag);
  check.equal(JSON.stringify(SAVE.chars[0]),other);check.ok(!khReadDisk().includes(code));
  const saved=khCheckImport(JSON.parse(khReadDisk()));
  check.throws(()=>khCheckImport({...saved,khGoldGift:2}));
  loadGame();check.equal(CH.gold,20083);check.equal(SAVE.khGoldGift,1);
  await reject('重载后防重');pickChar(0);await reject('其他角色防重');
  add('priest');await reject('新角色防重');
  check.ok(delChar(1));pickChar(0);await reject('删去领取角色后防重');
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const code='JB'+Array.from(randomBytes(16),n=>String.fromCharCode(65+n%26)).join('');
const disk=new Map(),context={
  check,code,testDigest:createHash('sha256').update(code).digest('base64url'),
  crypto:webcrypto,TextEncoder,btoa,atob,setInterval(){},
  window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll:()=>[]},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(js.replace('/* party05-end */',()=>'globalThis.result=('+trial.toString()+')();'),{filename:file})
  .runInNewContext(context,{timeout:12000});
context.result.then(()=>console.log('通过 · 金币赠礼、满包、关窗、切角、云冲突、回滚、并发及重载防重'))
  .catch(e=>{console.error(e);process.exitCode=1});

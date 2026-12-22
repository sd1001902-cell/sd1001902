'use strict';
// node tests/legend-gift-test.cjs [index.html]。内存角色、临时随机码，仅替换测试进程内的摘要。
const {readFileSync}=require('node:fs');
const {randomBytes,createHash}=require('node:crypto');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

async function run(){
  loadGame();SND_ON=false;
  const code=nonce(KH_SUIT_GIFT.prefix);KH_SUIT_GIFT.digest=digest(code);
  const claim=(c=code,still=()=>true)=>khRedeemGift(c,still);
  const clean=JSON.stringify(SAVE);
  for(const [i,cls] of CLS_LIST.entries()){
    SAVE=JSON.parse(clean);
    addChar(newChar('seal','human',cls,'套装验证'));
    const ch=CH;ch.lv=40;
    const parts=KH_WEAVE_PARTS.filter(Boolean).map(p=>'set3_'+cls+'_'+p);
    if(i===0)for(const id of parts)khRemember(ch,id,{source:'旧收藏'});
    const free=i===0?6:i-1;
    ch.bag=Array(khBagCap(ch)-free).fill('w_sword');
    const before=JSON.stringify(SAVE),backup=saveGame;
    check.ok((await claim(code,()=>false)).error);
    check.ok((await claim(code.slice(0,-1)+(code.endsWith('Z')?'A':'Z'))).error);
    saveGame=()=>false;check.ok((await claim()).error);saveGame=backup;
    check.equal(JSON.stringify(SAVE),before);
    const both=await Promise.all([claim(code.toLowerCase()),claim()]);
    check.equal(both.filter(r=>r.message).length,1);
    check.equal(both.filter(r=>r.error).length,1);
    check.equal(ch.khStash?.length||0,6-free);
    for(const id of parts)check.ok(ch.bag.includes(id)||ch.khStash?.some(r=>r.id===id));
    check.ok(!JSON.stringify(SAVE).includes(code));
    ch.bag=ch.bag.filter(id=>id!=='w_sword');
    while(ch.khStash?.length)check.ok(khStashTake(ch,ch.khStash[0]));
    check.equal(ch.bag.length,6);check.ok(ch.bag.every(id=>ITEM[id].setCls===cls&&!ITEM[id].heroic));
    addChar(newChar('seal','human','priest','另一角色'));
    check.match((await claim()).error,/已领取/);
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const box=()=>({classList:{toggle(){}},querySelectorAll:()=>[]});
const nodes={mtabs:box(),mbody:box(),'s-menu':box(),khGiftMenu:box()};
const disk=new Map();
const context={
  check,nodes,crypto,TextEncoder,btoa,atob,
  nonce:prefix=>prefix+Array.from(randomBytes(16),n=>String.fromCharCode(65+n%26)).join(''),
  digest:s=>createHash('sha256').update(s).digest('base64url'),
  window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},
  document:{head:{insertAdjacentHTML(){}},querySelector:s=>nodes[s.slice(1)]||null,querySelectorAll:()=>[]},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(js.replace('/* party05-end */',()=>'globalThis.result=('+run.toString()+')();'),{filename:file})
  .runInNewContext(context,{timeout:12000});
context.result.then(()=>console.log('通过 · 六职业王庭赠礼，满包、待领、重复、并发、旧收藏、切换角色、写入失败')).catch(e=>{console.error(e);process.exitCode=1});

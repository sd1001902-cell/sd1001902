'use strict';
// node tests/raid-reset2-test.cjs [index.html]。内存角色、临时随机码，仅替换测试进程内的摘要。
const {readFileSync}=require('node:fs');
const {randomBytes,createHash}=require('node:crypto');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

async function run(){
  loadGame();
  addChar(newChar('seal','human','mage','测试'));SND_ON=false;
  const code=nonce(KH_RAID_GIFT2.prefix);KH_RAID_GIFT2.digest=digest(code);
  let view;
  popup=(title,html,buttons)=>{
    if(nodes.khGiftCode)nodes.khGiftCode.isConnected=false;
    delete nodes.khGiftCode;delete nodes.khGiftNote;delete nodes.khResetScope;
    if(html.includes('id="khResetScope"')){
      const choices=Array.from(html.matchAll(/data-reset-scope="([^"]+)"/g),m=>({dataset:{resetScope:m[1]},setAttribute(k,v){this[k]=v}}));
      nodes.khResetScope={isConnected:true,querySelectorAll:()=>choices};
      nodes.khResetNote={};
    }
    if(html.includes('id="khGiftCode"')){nodes.khGiftCode={isConnected:true,value:'',blur(){}};nodes.khGiftNote={}}
    view={title,html,buttons};uiShow('pop');
  };
  const settings=()=>{openMenu('set');nodes.khGiftMenu.onclick();check.equal(view.title,'兑换码')};
  const claim=raw=>{nodes.khGiftCode.value=raw;return view.buttons[0].fn()};
  for(let n=1;n<=5;n++){
    raidMark(CH,'nt_dragon',true);raidMark(CH,'t_fei');
    settings();await claim(code);
    check.equal(view.title,'重置团本进度');
    const choice=nodes.khResetScope.querySelectorAll().find(b=>b.dataset.resetScope==='all');
    choice.onclick();check.equal(choice['aria-pressed'],'true');check.equal(view.title,'重置团本进度');
    view.buttons[0].fn();
    check.equal(view.title,'兑换成功');check.equal(SAVE.khRaidResetGift2,n);
    check.ok(!CH.khHeroWeek.done.includes('nt_dragon')&&!CH.raid.done.includes('t_fei'));
    check.ok(!SAVE.khRaidResetGift,'旧码记录不动');
    view.buttons[1].fn();
  }
  raidMark(CH,'nt_dragon',true);settings();await claim(code);
  check.match(nodes.khGiftNote.textContent,/用完/);
  check.ok(CH.khHeroWeek.done.includes('nt_dragon'));
  check.ok(!JSON.stringify(SAVE).includes(code));
  check.doesNotThrow(()=>khCheckImport(JSON.parse(JSON.stringify(SAVE))));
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
context.result.then(()=>console.log('通过 · 第二张团本重置码：5 次重置、用完拒绝、旧码不动'))
  .catch(e=>{console.error(e);process.exitCode=1});

'use strict';
// node tests/legend-gift-test.cjs [index.html]。内存角色、临时随机码，仅替换测试进程内的摘要。
const {readFileSync}=require('node:fs');
const {randomBytes,createHash}=require('node:crypto');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

async function run(){
  loadGame();
  addChar(newChar('seal','human','warrior','测试甲'));SND_ON=false;
  const code=nonce(KH_LEGEND_GIFT.prefix);KH_LEGEND_GIFT.digest=digest(code);
  let view;
  popup=(title,html,buttons)=>{
    if(nodes.khGiftCode)nodes.khGiftCode.isConnected=false;
    delete nodes.khGiftCode;delete nodes.khGiftNote;
    if(html.includes('id="khGiftCode"')){nodes.khGiftCode={isConnected:true,value:'',blur(){}};nodes.khGiftNote={}}
    view={title,html,buttons};uiShow('pop');
  };
  const settings=()=>{openMenu('set');nodes.khGiftMenu.onclick();check.equal(view.title,'兑换码')};
  const claim=raw=>{nodes.khGiftCode.value=raw;return view.buttons[0].fn()};
  settings();await claim(code);
  check.match(nodes.khGiftNote.textContent,/法师/);check.ok(!SAVE.khLegendMageGift,'战士角色不消耗');
  // 随机生成的末位也可能是 Z，错误样本必须保证与原样本不同。
  await claim(code.slice(0,-1)+(code.endsWith('Z')?'A':'Z'));check.match(nodes.khGiftNote.textContent,/不正确/);
  view.buttons[1].fn();
  addChar(newChar('seal','human','mage','测试乙'));
  check.equal(CH.cls,'mage');
  settings();await claim(code.toLowerCase());
  check.equal(view.title,'兑换成功');
  check.ok(SAVE.khLegendMageGift&&CH.bag.includes('khlegend_mage_hero'));
  check.ok(ITEM.khlegend_mage_hero.heroic&&ITEM.khlegend_mage_hero.legend&&ITEM.khlegend_mage_hero.setCls==='mage');
  view.buttons[1].fn();settings();await claim(code);
  check.match(nodes.khGiftNote.textContent,/已领取/);
  check.equal(CH.bag.filter(x=>x==='khlegend_mage_hero').length,1);
  check.ok(!JSON.stringify(SAVE).includes(code));
  return ITEM.khlegend_mage_hero;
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
context.result.then(it=>console.log('通过 · 法师英雄传说武器赠礼：非法师不消耗、错码、领取、重复', it.n, '装等', it.il))
  .catch(e=>{console.error(e);process.exitCode=1});

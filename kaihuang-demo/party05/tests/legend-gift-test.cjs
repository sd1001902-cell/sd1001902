'use strict';
// node tests/legend-gift-test.cjs [index.html]。内存角色、临时随机码，仅替换测试进程内的摘要。
// 先按封存状态兑换，再打开橙武开关走完整流程。
const {readFileSync}=require('node:fs');
const {randomBytes,createHash}=require('node:crypto');
const {Script}=require('node:vm');
const check=require('node:assert/strict');
const legend=require('./legend-switch.cjs');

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
  if(!KH_LEGEND_ON){
    // 封存期间任何职业来兑都只提示，不占背包、不记领取。错码照旧报错。
    settings();
    for(const cls of ['warrior','mage']){
      if(CH.cls!==cls){view.buttons[1].fn();addChar(newChar('seal','human',cls,'测试乙'));settings()}
      const before=JSON.stringify(SAVE),disk=khReadDisk();
      await claim(code);
      check.equal(nodes.khGiftNote.textContent,'橙色武器本赛季封存，兑换机会给你留着。');
      await claim(code.slice(0,-1)+(code.endsWith('Z')?'A':'Z'));check.match(nodes.khGiftNote.textContent,/不正确/);
      check.equal(JSON.stringify(SAVE),before);check.equal(khReadDisk(),disk);check.ok(!SAVE.khLegendMageGift);
    }
    SAVE.khLegendMageGift=1;await claim(code);check.match(nodes.khGiftNote.textContent,/已领取/);
    return
  }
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
function play(on){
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
  new Script(legend(js,on).replace('/* party05-end */',()=>'globalThis.result=('+run.toString()+')();'),{filename:file})
    .runInNewContext(context,{timeout:12000});
  return context.result;
}
play(false).then(()=>play(true))
  .then(it=>console.log('通过 · 法师英雄传说武器赠礼：封存时不消耗，打开后非法师不消耗、错码、领取、重复', it.n, '装等', it.il))
  .catch(e=>{console.error(e);process.exitCode=1});

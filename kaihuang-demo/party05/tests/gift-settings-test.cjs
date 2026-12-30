'use strict';
// node tests/gift-settings-test.cjs [index.html]。内存角色、临时随机码，仅替换测试进程内的摘要。
const {readFileSync}=require('node:fs');
const {randomBytes,createHash}=require('node:crypto');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

async function run(){
  loadGame();
  const nick=()=>'QA'+(SAVE.chars.length+1);
  addChar(newChar('seal','human','mage',nick()));
  SND_ON=false;
  const codes={};
  for(const id of ['jukun','kunpeng']){
    const gift=KH_STABLE_GIFTS[id];
    codes[id]=nonce(gift.prefix);
    gift.digest=digest(codes[id]);
  }
  // 只替换弹窗容器，真实走设置按钮、异步校验、坐骑授予、写盘和返回逻辑。
  let view;
  popup=(title,html,buttons)=>{
    if(nodes.khGiftCode)nodes.khGiftCode.isConnected=false;
    if(nodes.khResetScope)nodes.khResetScope.isConnected=false;
    delete nodes.khResetScope;delete nodes.khResetNote;
    delete nodes.khGiftCode;delete nodes.khGiftNote;
    if(html.includes('id="khResetScope"')){
      const choices=Array.from(html.matchAll(/data-reset-scope="([^"]+)"/g),m=>({dataset:{resetScope:m[1]},setAttribute(k,v){this[k]=v}}));
      nodes.khResetScope={isConnected:true,querySelectorAll:()=>choices};
      nodes.khResetNote={};
    }
    if(html.includes('id="khGiftCode"')){
      nodes.khGiftCode={isConnected:true,value:'',blur(){}};
      nodes.khGiftNote={};
    }
    view={title,html,buttons};uiShow('pop');
  };
  const settings=()=>{
    check.ok(SCREEN==='menu'&&MENU_TAB==='set');
    check.equal((nodes.mbody.innerHTML.match(/id="khGiftMenu"/g)||[]).length,1);
    nodes.khGiftMenu.onclick();
    check.equal(view.title,'兑换码');
  };
  const claim=raw=>{nodes.khGiftCode.value=raw;return view.buttons[0].fn()};
  // 未解锁时显示个人碎片、分难度首杀和兑换按钮。
  const wk=weekKey(Date.now());
  CH.raid={wk,done:['tq_kunpeng']};CH.khHeroWeek={wk,done:['tq_gonggong']};
  const table=()=>[...khKunRoute(CH).matchAll(/<td>(.*?)<\/td>/g)].map(m=>m[1]);
  check.deepEqual(table(),['本周已击杀','周首杀 +1','周首杀 +1','本周已击杀']);
  CH.khHeroWeek.wk=0;
  check.deepEqual(table(),['本周已击杀','周首杀 +1','周首杀 +1','周首杀 +1']);
  CH.khKunScales=KH_KUN_COST;khMountPage(null,'jukun');
  check.ok(view.buttons.some(b=>b.t==='碎片兑换'));
  CH.khKunScales=3;
  openMenu('set');settings();
  await claim('无效');
  check.match(nodes.khGiftNote.textContent,/不正确/);
  check.ok(!nodes.khGiftCode.readOnly&&!SAVE.khJukunGift);
  const stale=claim(codes.jukun);
  view.buttons[1].fn();settings();await stale;
  check.ok(!SAVE.khJukunGift&&!khMountOwned(CH,'jukun'),'关闭再打开时旧领取失效');
  const input=nodes.khGiftCode;
  const first=claim('  '+codes.jukun.slice(0,2)+'—'+codes.jukun.slice(2).toLowerCase()+'  ');
  await Promise.all([first,view.buttons[0].fn()]);
  check.ok(SAVE.khJukunGift&&!SAVE.khKunpengGift&&khRideOf(CH)==='jukun');
  check.ok(!input.value&&view.title==='兑换成功'&&view.html.includes('巨鲲'));
  view.buttons[1].fn();
  await claim(codes.jukun);check.match(nodes.khGiftNote.textContent,/已领取/);
  await claim(codes.kunpeng);
  check.ok(SAVE.khKunpengGift&&khRideOf(CH)==='kunpeng'&&CH.khKunScales===3);
  check.ok(view.html.includes('鲲鹏'));
  for(const raw of Object.values(codes))check.ok(!JSON.stringify(SAVE).includes(raw));
  view.buttons[0].fn();
  check.ok(SCREEN==='menu'&&MENU_TAB==='set');
  const caster=CH;
  addChar(newChar('seal','human','warrior',nick()));
  check.equal(khRideOf(CH),'');
  check.deepEqual(table(),[],'已共享巨鲲，无须再刷碎片');
  CH.khKunScales=KH_KUN_COST;
  for(const id of Object.keys(codes)){
    khMountPage(null,id);
    check.ok(khMountOwned(CH,id));
    check.ok(view.buttons.some(b=>b.t==='骑乘'));
    check.ok(!view.buttons.some(b=>b.t==='碎片兑换'||b.t==='碎片来源'));
    check.ok(!nodes.khGiftCode&&!view.buttons.some(b=>b.t==='兑换码'));
  }
  check.equal(CH.khKunScales,KH_KUN_COST);
  CH.raid={wk,done:['tq_kunpeng']};CH.khHeroWeek={wk:0,done:['tq_gonggong']};
  const reset=nonce(KH_RAID_GIFT.prefix);
  KH_RAID_GIFT.digest=digest(reset);
  raidMark(CH,'nt_dragon',true);
  openMenu('set');settings();await claim(reset);
  check.equal(view.title,'重置团本进度');
  check.match(view.html,/英雄 · 永夜王庭/);
  check.match(view.html,/普通 · 天倾墟/);
  check.match(view.html,/全部已有进度/);
  const cancel=view.buttons[0].fn;
  view.buttons[1].fn();cancel();
  check.ok(!SAVE.khRaidResetGift&&CH.khHeroWeek.done.includes('nt_dragon'));
  settings();await claim(reset);
  view.buttons[0].fn();
  check.ok(!SAVE.khRaidResetGift);
  const choice=nodes.khResetScope.querySelectorAll().find(b=>b.dataset.resetScope==='night:1');
  choice.onclick();check.equal(choice['aria-pressed'],'true');check.equal(view.title,'重置团本进度');check.ok(!SAVE.khRaidResetGift);
  const use=view.buttons[0].fn;
  use();use();
  check.equal(view.title,'兑换成功');
  check.ok(SAVE.khRaidResetGift&&SAVE.khJukunGift&&SAVE.khKunpengGift);
  check.equal(caster.khKunScales,3);check.equal(khRideOf(caster),'kunpeng');
  check.deepEqual(CH.raid.done,['tq_kunpeng']);
  check.deepEqual(CH.khHeroWeek.done,[]);
  view.buttons[1].fn();await claim(reset);
  check.match(nodes.khGiftNote.textContent,/已使用/);
  check.ok(!JSON.stringify(SAVE).includes(reset));
  G=newDungeon(charStats(CH),'youdu',77,{done:[]});
  openMenu('set');settings();
  check.ok(PAUSED&&!nodes.khGiftCode&&view.html.includes('主城'));
  view.buttons[0].fn();
  check.ok(PAUSED&&SCREEN==='menu'&&MENU_TAB==='set');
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
context.result.then(()=>console.log('通过 · 设置统一兑码、取消与重复、巨鲲双难度碎片进度、战斗暂停'))
  .catch(e=>{console.error(e);process.exitCode=1});

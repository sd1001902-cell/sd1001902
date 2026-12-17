'use strict';
// node tests/gift-settings-test.cjs [index.html]。内存角色、临时随机码，仅替换测试进程内的摘要。
const {readFileSync}=require('node:fs');
const {randomBytes,createHash}=require('node:crypto');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

async function run(){
  loadGame();
  addChar(newChar('seal','human','mage','测试'));
  CH.khKunScales=3;SND_ON=false;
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
    delete nodes.khGiftCode;delete nodes.khGiftNote;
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
  addChar(newChar('seal','human','warrior','测试乙'));
  for(const id of Object.keys(codes)){
    khMountPage(null,id);
    check.ok(!nodes.khGiftCode&&!view.buttons.some(b=>b.t==='兑换码'));
  }
  const wk=weekKey(Date.now());
  CH.raid={wk,done:['tq_kunpeng']};CH.khHeroWeek={wk,done:['tq_gonggong']};
  const table=()=>[...khKunRoute(CH).matchAll(/<td>(.*?)<\/td>/g)].map(m=>m[1]);
  check.deepEqual(table(),['本周已击杀','周首杀 +1','周首杀 +1','本周已击杀']);
  CH.khHeroWeek.wk=0;
  check.deepEqual(table(),['本周已击杀','周首杀 +1','周首杀 +1','周首杀 +1']);
  CH.khKunScales=KH_KUN_COST;khMountPage(null,'jukun');
  check.ok(view.buttons.some(b=>b.t==='碎片兑换'));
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

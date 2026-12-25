'use strict';
// node tests/rogue-redeem-test.cjs [index.html]。使用临时礼码和内存存档，不联网。橙武封存和打开各跑一遍，礼包内容相同。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');
const {webcrypto,randomBytes}=require('node:crypto');
const legend=require('./legend-switch.cjs');

async function trial(){
  loadGame();SND_ON=false;
  toTitle=()=>{CH=G=null;uiShow('title')};
  if(!provided)KH_ROGUE_GIFT.digest=kh64(new Uint8Array(await crypto.subtle.digest('SHA-256',khBytes(code))));
  const first=newChar('seal','elf','hunter','QA'),other=newChar('star','kuafu','warrior','QA2');
  first.lv=40;lvLearn(first);first.gold=716;first.khShards=11;
  check.ok(addChar(first));check.ok(addChar(other));
  pickChar(0);SAVE.khWarriorImported=1;SAVE.khHunterGift=1;SAVE.khPaladinGift=1;check.ok(saveGame());SCREEN='pop';
  const claim=(raw=code,active=()=>true)=>khRedeemGift(raw,active);
  async function reject(raw=code,active){
    const before=JSON.stringify(SAVE),disk=khReadDisk(),r=await claim(raw,active);
    check.ok(r?.error&&!r.rogue);check.equal(JSON.stringify(SAVE),before);check.equal(khReadDisk(),disk);
    return r.error;
  }
  await reject(code.slice(0,-1));
  await reject(code.slice(0,-1)+(code.endsWith('X')?'Y':'X'));
  let show=true;const closed=reject(code,()=>show);show=false;await closed;
  SCREEN='city';await reject();SCREEN='pop';
  G={kind:'dungeon'};await reject();G=null;
  KC.block=true;await reject();KC.block=false;
  const n=SAVE.chars.length;
  const write=khWriteDisk;let attempted=0;
  try{
    khWriteDisk=()=>{attempted++;return false};check.match(await reject(),/保存失败/);
    khWriteDisk=()=>{attempted++;throw Error('quota')};check.match(await reject(),/保存失败/);
  }
  finally{khWriteDisk=write}
  check.equal(attempted,2);
  const raw=khReadDisk(),original=JSON.parse(raw);
  const results=await Promise.all([claim(),claim()]);
  check.equal(results.filter(r=>r.rogue).length,1);
  const fresh=results.find(r=>r.rogue)?.rogue;
  check.equal(fresh,SAVE.chars[n]);check.equal(fresh.cls,'rogue');check.equal(fresh.lv,40);
  check.equal(fresh.fac,first.fac);check.equal(fresh.race,'human');
  check.equal(fresh.khRogueTrial,1);check.equal(SAVE.khRogueGift,1);check.equal(SAVE.khWarriorImported,1);check.equal(SAVE.khHunterGift,1);check.equal(SAVE.khPaladinGift,1);
  check.equal(CH,first);check.equal(SAVE.cur,0);check.equal(SAVE.chars.length,n+1);
  check.ok(!khReadDisk().includes(code));
  const saved=khCheckImport(JSON.parse(khReadDisk()));
  check.deepEqual(saved.chars.slice(0,n),original.chars);check.equal(saved.cur,0);
  check.equal(saved.chars[n].id,fresh.id);
  for(const breakSave of [s=>s.khRogueGift=2,s=>delete s.khRogueGift,s=>s.chars[n].khFits[1].khRogue=1,s=>s.chars[1].khRogueTrial=1]){
    const s=JSON.parse(khReadDisk());breakSave(s);check.throws(()=>khCheckImport(s));
  }
  loadGame();SCREEN='pop';check.match(await reject(),/已领取/);
  pickChar(n);SCREEN='city';
  const pack=()=>[...Object.values(CH.eq),...CH.bag].sort(),stock=pack();
  // 礼包仍是十七件，通用橙装读档时自动补一件，不写进三套预设
  const common=khOrangeComId('rogue');check.equal(Object.keys(fresh.eq).length+fresh.bag.length,17);check.ok(!hasItem(fresh,common)&&CH.bag.includes(common));
  check.equal(stock.length,18);check.equal(new Set(stock).size,18);
  const bosses=raidBosses('youdu');
  for(const id of stock){
    const item=ITEM[id];
    check.ok(item&&khFitProtected(CH,id)===(id!==common));
    if(item.legend||item.khOrange)check.ok(!item.heroic);
    else check.ok(item.heroic&&bosses.includes(item.from),'非橙装备必须来自英雄幽都 '+id);
  }
  check.equal(stock.filter(id=>ITEM[id].legend).length,1);
  check.equal(stock.filter(id=>ITEM[id].khOrange).length,4);
  check.ok(!CH.khShards&&!CH.khOrT&&!CH.khOrTry&&!CH.gold&&!CH.kills&&!CH.raid&&!CH.khHeroWeek);
  check.deepEqual(CH.dg,{});
  check.equal(khSpec(CH).ti,0);check.equal(roleOfChar(CH),'dps');
  function combat(st,i){
    const g=baseG('field',45119,{auto:false}),p=mkHero(g,st,0,0,true),b=mkMob(g,'t_fei',40,0,0,{face:0});
    g.khBasic=false;g.calm=0;g.pull=true;g.manual=true;
    g.boss=b;b.combat=true;b.hp=b.hpMax=1e10;p.target=b.id;b.threat[p.id]=1;
    p.x=p.px=-45;
    const real=mobAI;mobAI=()=>{};
    try{
      for(let k=0;k<Math.round(90/TICK);k++){
        soloAI(g,p,TICK);if(!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
        g.input.mx=p.mx;g.input.my=p.my;tickG(g);g.ev.length=0;
      }
    }finally{mobAI=real}
    const damage=g.led.m[p.id].d;
    check.ok(damage.r_exec>0,'处决应有效 '+i);
    check.equal(damage[CH.eq.weapon]>0,KH_LEGEND_ON,'橙武打开才触发 '+i);
    check.equal(p.khOr?.key,'rogue'+i,'核心橙装应在起作用 '+i);
    check.ok(damage.khsu6>0,'无面六件应有实战伤害 '+i);
  }
  for(const i of [0,1,2]){
    if(khSpec(CH).ti!==i)check.ok(khFitApply(CH,i).ok);
    check.equal(CH.khFits[i].khRogue,i+1);check.ok(khFitMatch(CH,CH.khFits[i]));
    check.deepEqual(pack(),stock);check.equal(CH.bag.length,4);
    check.equal(CH.eq.weapon,KH_LEGEND.rogue);check.equal(ITEM[CH.eq.weapon].il,53);
    check.equal(khSetCount(CH,1),6);check.equal(khSpec(CH).ti,i);check.equal(talSpent(CH),39);
    const st=charStats(CH),f=st.flags;
    check.equal(roleOfChar(CH),'dps');check.equal(f.khSu6,1);
    for(const slot of KH_WEAVE_PARTS)if(slot)check.equal(CH.eq[slot],khHeroItemId('set1_rogue_'+slot));
    check.equal(st.il,52.1);
    check.equal(khLegendWorn(CH),'rogue'+i);check.deepEqual([f.khLegend,f.khForm],KH_LEGEND_ON?['rogue','rogue'+i]:[undefined,undefined]);check.equal(f.khOrange,'rogue'+i);
    check.equal(f.khOrT,1);check.equal(khOrangeWorn(CH).id,khOrangeId('rogue',i));
    check.notEqual(CH.bar,CH.otherBar.bar);
    check.equal(st.sk[SK_SLOTS],khBurstId(CH,i));
    for(const bar of [CH.bar,CH.otherBar.bar]){
      check.equal(bar.length,SK_SLOTS);check.equal(new Set(bar).size,SK_SLOTS);check.ok(!bar.includes(''));
      check.ok(bar.every(id=>knownSkills(CH).includes(id)));
      const duty=['r_stab','r_cloud','r_flurry'][i];
      for(const id of [INTR_SK.rogue,duty,'r_cut','r_exec','r_step','r_poison',...khMainSkills(CH,khSpec(CH))])check.ok(bar.includes(id),id);
    }
    khCheckImport(JSON.parse(khSerialize(SAVE)));combat(st,i);
  }
  check.ok(khFitApply(CH,0).ok);check.deepEqual(pack(),stock);
  const before=JSON.stringify(CH);
  G={kind:'field',player:{combat:true}};check.ok(!khFitApply(CH,1).ok);G=null;check.equal(JSON.stringify(CH),before);
  const missing=JSON.parse(before);missing.bag=missing.bag.filter(id=>id!==khOrangeId('rogue',1));
  const prior=JSON.stringify(missing);check.ok(!khFitApply(missing,1).ok);check.equal(JSON.stringify(missing),prior);
  check.ok(khFitApply(CH,2).ok);check.ok(saveGame());loadGame();check.equal(khSpec(CH).ti,2);check.deepEqual(pack(),stock);
  CH.khShards=4;const next=KH_LEGEND.rogue+(KH_LEGEND_ON?'_55':'');
  check.equal(khAscend(CH,KH_LEGEND.rogue,saveGame),KH_LEGEND_ON&&next);check.equal(CH.khShards,KH_LEGEND_ON?0:4);
  check.ok(CH.khFits.every(p=>p.eq.weapon===next));
  check.ok(khFitApply(CH,0).ok);check.equal(CH.eq.weapon,next);
  check.ok(khFitSave(CH,1,'自选'));check.ok(!CH.khFits[1].khRogue);
  check.ok(khFitApply(CH,1).ok);check.equal(khSpec(CH).ti,0);
  check.ok(delChar(n));pickChar(0);SCREEN='pop';check.match(await reject(),/已领取/);

  // 另一个阵营及同名角色，真实弹窗入口、重复点击、选角跳转。
  localStorage.setItem(SAVE_KEY,raw);localStorage.setItem(KH_GUARD_KEY,raw);loadGame();
  pickChar(1);CH.name=fresh.name;check.ok(saveGame());SCREEN='city';
  let view;
  popup=(title,html,buttons)=>{view={title,html,buttons};uiShow('pop')};
  khGiftDialog();
  const input=$('#khGiftCode');input.isConnected=true;
  input.value=' '+code.toLowerCase().replace(/(.{2})(.{4})(.{4})(.{4})(.{4})/,'$1-$2–$3 $4-$5')+' ';
  const submit=view.buttons.find(b=>b.t==='立即兑换').fn;
  await Promise.all([submit(),submit()]);
  check.equal(view.title,'兑换成功');check.ok(view.html.includes(String(charStats(fresh).il)));check.equal(input.value,'');
  view.buttons.find(b=>b.t==='去选刺客').fn();
  check.equal(SCREEN,'title');check.equal(SEL,n);
  const rogue=SAVE.chars[n];check.equal(rogue.fac,'star');check.equal(rogue.race,'qingqiu');
  check.notEqual(rogue.name,fresh.name);check.equal(SAVE.chars[1].name,fresh.name);
  check.equal(SAVE.chars.length,n+1);khCheckImport(JSON.parse(khReadDisk()));

  // 满八人时不能领取或占用礼码。删除一人，原码可以补上第八格。
  localStorage.setItem(SAVE_KEY,raw);localStorage.setItem(KH_GUARD_KEY,raw);loadGame();
  check.equal(CHAR_MAX,8);
  for(const cls of ['mage','paladin','hunter','priest','rogue','warrior'])
    check.ok(addChar(newChar('seal','human',cls,'QA'+(SAVE.chars.length+1))));
  pickChar(0);check.ok(saveGame());SCREEN='pop';
  check.equal(SAVE.chars.length,8);check.match(await reject(),/已满/);
  check.ok(!SAVE.khRogueGift);check.ok(!addChar(newChar('seal','human','rogue','QA9')));
  const slot=CHAR_MAX-1;
  check.ok(delChar(slot));pickChar(0);check.ok(saveGame());
  const seven=JSON.parse(khReadDisk()),redeemed=(await claim()).rogue;check.ok(redeemed);
  check.equal(SAVE.cur,0);check.equal(SAVE.chars[slot],redeemed);
  const eight=khCheckImport(JSON.parse(khReadDisk()));
  check.deepEqual(eight.chars.slice(0,slot),seven.chars);
  check.equal(eight.chars.length,8);check.equal(eight.chars[slot].id,redeemed.id);
  loadGame();
  // 第八格显示兑换所得角色，重载后仍可选择。
  const cards=[],box=$('#slots'),portrait=paintPortrait;
  box.appendChild=d=>cards.push(d);
  document.createElement=()=>({querySelector(){return {}}});
  paintPortrait=()=>{};SEL=0;
  try{
    buildTitle();check.equal(cards.length,8);check.ok(cards[slot].innerHTML.includes(redeemed.name));
    check.ok(!$('#tnote').textContent.includes('体验'));
    const choose=cards[slot].onclick;cards.length=0;choose();
    check.equal(SEL,slot);check.ok(cards[slot].className.includes('sel'));
  }finally{paintPortrait=portrait}
  check.equal(pickChar(SEL).id,redeemed.id);
  check.ok(saveGame());loadGame();check.equal(SAVE.cur,slot);
  check.equal(CH.id,redeemed.id);SCREEN='pop';check.match(await reject(),/已领取/);
  check.ok(!addChar(newChar('seal','human','mage','QA9')));
  for(const corrupt of [s=>delete s.khRogueGift,s=>delete s.chars[slot].khRogueTrial,
    s=>s.chars.push({...s.chars[2],id:'extra9',name:'QA9'})]){
    const s=JSON.parse(khReadDisk());corrupt(s);check.throws(()=>khCheckImport(s));
  }
  check.ok(delChar(slot));pickChar(0);SCREEN='pop';check.match(await reject(),/已领取/);
  check.equal(SAVE.chars.length,7);khCheckImport(JSON.parse(khReadDisk()));
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');

function play(on){
  const nodes=new Map(),node=s=>{
    if(!nodes.has(s))nodes.set(s,{textContent:'',value:'',hidden:false,dataset:{},style:{},classList:{toggle(){}},setAttribute(){},blur(){}});
    return nodes.get(s);
  };
  // 指定 --stdin 时，用标准输入核对发布版，保留原始摘要且不输出礼码。
  const provided=process.argv.includes('--stdin');
  const disk=new Map(),context={
    provided,code:provided?readFileSync(0,'utf8').trim().replace(/-/g,''):'CK'+Array.from(randomBytes(16),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x&31]).join(''),
    check,crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,
    window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},
    document:{head:{insertAdjacentHTML(){}},querySelector:node,querySelectorAll:()=>[],getElementById:id=>node('#'+id)},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
  };
  new Script(legend(js,on).replace('/* party05-end */',()=>'globalThis.result=('+trial.toString()+')();'),{filename:file})
    .runInNewContext(context,{timeout:12000});
  return context.result;
}
play(false).then(()=>play(true)).then(()=>console.log('通过 · 刺客礼码、双阵营、同名、八人满栏保护与补位、冲突、并发、防重、选角、三套英雄幽都 T1 配装、技能栏、实战触发与重载'))
  .catch(e=>{console.error(e);process.exitCode=1});

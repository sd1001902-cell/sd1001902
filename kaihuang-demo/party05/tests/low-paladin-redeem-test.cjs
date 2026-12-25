'use strict';
// node tests/low-paladin-redeem-test.cjs [index.html]。礼码随机生成，只有内存存档。橙武封存和打开各跑一遍，礼包内容相同。
const {readFileSync}=require('node:fs');
const meetOpen=require('./meet-fill.cjs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');
const {webcrypto,randomBytes}=require('node:crypto');
const legend=require('./legend-switch.cjs');

async function trial(){
  loadGame();SND_ON=false;sceneRaidMap=()=>{};
  async function token(gift){
    const key=nonce(gift.prefix);
    gift.digest=kh64(new Uint8Array(await crypto.subtle.digest('SHA-256',khBytes(key))));
    return key;
  }
  const low=await token(KH_LOW_PALADIN_GIFT),mid=await token(KH_PALADIN_GIFT),rogue=await token(KH_ROGUE_GIFT);
  const claim=(key=low,active=()=>true)=>khRedeemGift(key,active);
  async function reject(key=low,active){
    const before=JSON.stringify(SAVE),disk=khReadDisk(),r=await claim(key,active);
    check.ok(r.error&&!r.paladin&&!r.rogue);
    check.equal(JSON.stringify(SAVE),before);check.equal(khReadDisk(),disk);
    return r.error;
  }
  const host=newChar('seal','human','mage','初始法师');
  host.lv=40;lvLearn(host);host.gold=817;host.khShards=17;check.ok(addChar(host));
  const solo=khReadDisk();
  khAppendTrial(khWarriorFromFits(khWarriorPreset(),CH).hero,'khWarriorImported');
  khAppendTrial(khHunterPreset(CH.fac),'khHunterGift');
  SCREEN='pop';
  const medium=(await claim(mid)).paladin;
  check.ok(medium&&!medium.khLowPaladinTrial);
  const four=khReadDisk();
  check.equal(SAVE.chars.length,4);check.ok((await claim(rogue)).rogue);
  check.equal(SAVE.chars.length,5);
  // 已领取的角色占用栏位。先填满八格，再腾出一格用原码兑换。
  check.ok(addChar(newChar('seal','human','hunter','第六位')));
  check.ok(addChar(newChar('seal','human','priest','第七位')));
  check.ok(addChar(newChar('seal','human','mage','第八位')));
  pickChar(0);check.ok(saveGame());
  check.equal(SAVE.chars.length,8);check.match(await reject(),/已满/);
  check.ok(!SAVE.khLowPaladinGift);
  check.ok(!addChar(newChar('seal','human','mage','越界')));
  const slot=7;
  check.ok(delChar(slot));pickChar(0);check.ok(saveGame());
  await reject(low.slice(0,-1)+(low.endsWith('X')?'Y':'X'));
  await reject(low,()=>false);
  G={kind:'dungeon'};await reject();G=null;
  const write=khWriteDisk;
  try{
    khWriteDisk=()=>false;check.match(await reject(),/保存失败/);
    khWriteDisk=()=>{throw Error('quota')};check.match(await reject(),/保存失败/);
  }finally{khWriteDisk=write}
  const original=JSON.parse(khReadDisk());
  const both=await Promise.all([claim(low.toLowerCase()),claim()]);
  // 第一次提交使存档版本变化，并发中的另一次提交应被过期页面保护拦截。
  check.equal(both.filter(r=>r.paladin).length,1);
  check.match(both.find(r=>r.error).error,/重新打开兑换码页面/);
  check.match(await reject(),/已领取/);
  const {paladin:hero,message}=both.find(r=>r.paladin);
  check.match(message,/英雄 T1/);check.equal(message.includes('橙武本赛季封存'),!KH_LEGEND_ON);check.ok(message.includes(String(charStats(hero).il)));
  check.equal(CH,host);check.equal(SAVE.cur,0);check.equal(SAVE.chars.length,slot+1);
  check.ok(!addChar(newChar('seal','human','mage','越界')));
  check.equal(SAVE.chars[slot],hero);check.notEqual(hero.name,medium.name);
  check.equal(hero.cls,'paladin');check.equal(hero.lv,40);check.equal(hero.fac,host.fac);
  check.equal(hero.khPaladinTrial,1);check.equal(hero.khLowPaladinTrial,1);
  const raw=khReadDisk(),saved=khCheckImport(JSON.parse(raw));
  check.deepEqual(saved.chars.slice(0,slot),original.chars);
  for(const key of [mid,rogue,low])check.ok(!raw.includes(key));
  for(const f of ['khPaladinGift','khRogueGift','khLowPaladinGift'])check.equal(saved[f],1);
  for(const corrupt of [s=>delete s.khLowPaladinGift,s=>delete s.chars[slot].khLowPaladinTrial,
    s=>delete s.chars[slot].khPaladinTrial,s=>s.chars[3].khLowPaladinTrial=1,
    s=>s.chars.push({...s.chars[0],id:'more',name:'越界'})]){
    const s=JSON.parse(raw);corrupt(s);check.throws(()=>khCheckImport(s));
  }
  loadGame();SCREEN='pop';
  for(const key of [low,mid,rogue])check.match(await reject(key),/已领取/);
  // 检查第八个角色的真实选角回调，只省略画布绘制。
  const cards=[],portrait=paintPortrait;
  $('#slots').appendChild=d=>cards.push(d);
  document.createElement=()=>({querySelector(){return {}}});paintPortrait=()=>{};SEL=0;
  try{
    buildTitle();check.equal(cards.length,slot+1);check.ok(cards[slot].innerHTML.includes(hero.name));
    const choose=cards[slot].onclick;cards.length=0;choose();check.equal(SEL,slot);
    check.ok(cards[slot].className.includes('sel'));
  }finally{paintPortrait=portrait}
  pickChar(SEL);SCREEN='city';
  check.equal(CH.id,hero.id);check.ok(!CH.qd.q11&&!CH.gold&&!CH.khShards&&!CH.khOrT&&!CH.khOrTry);
  check.deepEqual(CH.dg,{});check.equal(khSpec(CH).ti,2);
  const pack=()=>[...Object.values(CH.eq),...CH.bag].sort(),stock=pack(),bosses=raidBosses('youdu');
  // 礼包仍是十七件，通用橙装读档时自动补一件，不写进三套预设
  const common=khOrangeComId('paladin');check.equal(Object.keys(hero.eq).length+hero.bag.length,17);check.ok(!hasItem(hero,common)&&CH.bag.includes(common));
  check.equal(stock.length,18);check.equal(new Set(stock).size,stock.length);
  check.equal(stock.filter(k=>ITEM[k].legend).length,1);
  check.equal(stock.filter(k=>ITEM[k].khOrange).length,4);
  check.ok(stock.every(k=>khFitProtected(CH,k)===(k!==common)));
  for(const i of [2,0,1,2]){
    if(khSpec(CH).ti!==i)check.ok(khFitApply(CH,i).ok);
    check.equal(CH.khFits[i].khPaladin,i+1);check.ok(khFitMatch(CH,CH.khFits[i]));
    check.deepEqual(pack(),stock);check.equal(khSpec(CH).ti,i);check.equal(talSpent(CH),39);
    check.equal(roleOfChar(CH),['tank','heal','dps'][i]);
    check.equal(CH.eq.weapon,KH_LEGEND.paladin);check.equal(ITEM[CH.eq.weapon].il,53);
    check.equal(khOrangeWorn(CH).id,khOrangeId('paladin',i));
    const parts=Object.values(CH.eq).map(k=>ITEM[k]).filter(it=>!it.legend&&!it.khOrange);
    check.equal(parts.length,12);check.ok(parts.every(it=>it.heroic&&bosses.includes(it.from)));
    const st=charStats(CH),f=st.flags;
    check.equal(khSetCount(CH,1),6);check.equal(f.khSu6,1);
    check.equal(khLegendWorn(CH),'paladin'+i);check.deepEqual([f.khLegend,f.khForm],KH_LEGEND_ON?['paladin','paladin'+i]:[undefined,undefined]);
    check.equal(f.khOrange,'paladin'+i);check.equal(f.khOrT,1);
    check.equal(st.sk[SK_SLOTS],khBurstId(CH,i));
    for(const bar of [CH.bar,CH.otherBar.bar]){
      check.equal(new Set(bar).size,SK_SLOTS);check.ok(!bar.includes(''));
      for(const skill of [INTR_SK.paladin,['pl_taunt','pl_dawn','pl_judge'][i],...khMainSkills(CH,khSpec(CH))])
        check.ok(bar.includes(skill),skill);
    }
    check.ok(saveGame());loadGame();check.equal(SAVE.cur,slot);check.equal(CH.id,hero.id);
    check.equal(khSpec(CH).ti,i);check.deepEqual(pack(),stock);
  }
  // 未做遗迹任务也可使用集合石，实际进入英雄幽都。
  socWorld();check.equal(MEET.locked('ruins'),'');check.equal(MEET.locked('youdu',true),'');
  const q={drafts:{},preferred:{},faces:new Map(),heroic:true,el:{}};
  MEET.roster(q,'youdu',0);MEET.fill(q);MEET.run(q,false);
  check.equal(G.meetTeam.key,q.key);check.equal(G.party.length,10);check.ok(G.heroic);
  check.equal(G.player.name,hero.name);
  const p=G.player,boss=G.bossU[0];
  p.x=p.px=boss.x;p.y=p.py=boss.y;
  p.target=G.input.ntPullId=boss.id;G.input.pull=1;
  tickG(G);check.ok(boss.combat);G=null;check.ok(!CH.qd.q11);
  check.ok(delChar(slot));pickChar(0);SCREEN='pop';check.match(await reject(),/已领取/);
  khCheckImport(JSON.parse(khReadDisk()));

  // 四人档反过来先加低配骑士，再加刺客，兑换资格相互独立。
  function restore(data){
    localStorage.setItem(SAVE_KEY,data);localStorage.setItem(KH_GUARD_KEY,data);loadGame();SCREEN='pop';
  }
  restore(four);check.ok(saveGame());
  const prior=JSON.parse(khReadDisk()); // 读档补齐旧角色标记后，再记录兑换前状态。
  check.ok((await claim()).paladin);check.ok((await claim(rogue)).rogue);
  const reversed=khCheckImport(JSON.parse(khReadDisk()));
  check.deepEqual(reversed.chars.slice(0,4),prior.chars);
  check.equal(reversed.chars[4].khLowPaladinTrial,1);check.equal(reversed.chars[5].khRogueTrial,1);

  // 另一阵营先领取低配，不能消耗中配资格。
  restore(solo);check.ok(addChar(newChar('star','kuafu','warrior','第二角色')));
  const star=(await claim()).paladin;
  check.ok(star?.khLowPaladinTrial);check.equal(star.fac,'star');check.equal(star.race,'zhong');
  check.ok(!SAVE.khPaladinGift);check.ok((await claim(mid)).paladin);
  check.ok(!SAVE.chars[3].khLowPaladinTrial);khCheckImport(JSON.parse(khReadDisk()));
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
function play(on){
  const nodes=new Map(),node=s=>{
    if(!nodes.has(s))nodes.set(s,{textContent:'',value:'',hidden:false,dataset:{},style:{},classList:{toggle(){}},setAttribute(){},blur(){}});
    return nodes.get(s);
  };
  const disk=new Map([['kh_party05_tut_raid','1']]),context={
    nonce:prefix=>prefix+Array.from(randomBytes(16),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x&31]).join(''),
    check,crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,
    window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},
    document:{head:{insertAdjacentHTML(){}},querySelector:node,querySelectorAll:()=>[],getElementById:id=>node('#'+id)},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
  };
  new Script(legend(js,on).replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill,locked,run'))
    .replace('/* party05-end */',()=>'globalThis.result=('+trial.toString()+')();'),{filename:file})
    .runInNewContext(context,{timeout:12000});
  return context.result;
}
play(false).then(()=>play(true)).then(()=>console.log('通过 · 低配圣骑与中配、刺客独立，双顺序兑换、八人满栏保护与补位、回滚、防重、选角、三系英雄幽都装备、重载和集合石'))
  .catch(e=>{console.error(e);process.exitCode=1});

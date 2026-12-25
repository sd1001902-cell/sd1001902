'use strict';
// node tests/mid-warrior-redeem-test.cjs [index.html] [上一版index.html]
// 两个独立的游戏实例只交换存档文本。所有兑换码均在内存里随机生成。橙武封存和打开各跑一遍，礼包内容相同。
const {readFileSync}=require('node:fs');
const meetOpen=require('./meet-fill.cjs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');
const {webcrypto,randomBytes}=require('node:crypto');
const legend=require('./legend-switch.cjs');

function legacy(){
  loadGame();
  const host=newChar('seal','human','mage','初始法师');
  host.lv=40;lvLearn(host);host.gold=817;host.khShards=17;check.ok(addChar(host));
  const solo=khReadDisk();
  khAppendTrial(khWarriorFromFits(khWarriorPreset(),CH).hero,'khWarriorImported');
  khAppendTrial(khHunterPreset(CH.fac),'khHunterGift');
  khAppendTrial(khPaladinPreset(CH.fac),'khPaladinGift');
  check.equal(SAVE.chars.length,4);
  const four=khReadDisk();
  khAppendTrial(khRoguePreset(CH.fac),'khRogueGift');
  khAppendTrial(khLowPaladinPreset(CH.fac),'khLowPaladinGift');
  check.equal(SAVE.chars.length,6);
  return {solo,four,six:khReadDisk()};
}

async function trial(){
  SND_ON=false;sceneRaidMap=()=>{};
  function restore(data){
    localStorage.setItem(SAVE_KEY,data);localStorage.setItem(KH_GUARD_KEY,data);loadGame();SCREEN='pop';
  }
  restore(old.six);
  check.equal(KH_MID_WARRIOR_GIFT.prefix,'ZP');
  const key=nonce(KH_MID_WARRIOR_GIFT.prefix);
  KH_MID_WARRIOR_GIFT.digest=kh64(new Uint8Array(await crypto.subtle.digest('SHA-256',khBytes(key))));
  const claim=(code=key,active=()=>true)=>khRedeemGift(code,active);
  async function reject(code=key,active){
    const before=JSON.stringify(SAVE),disk=khReadDisk(),r=await claim(code,active);
    check.ok(r.error&&!r.warrior);
    check.equal(JSON.stringify(SAVE),before);check.equal(khReadDisk(),disk);
    return r.error;
  }
  const host=CH;
  check.equal(host.name,'初始法师');check.equal(SAVE.chars.length,6);
  check.equal(ITEM[SAVE.chars[1].eq.weapon].il,61);
  // 旧六人档中已有刺客和低配骑士，再建两人即满。即使此时兑换中配战士，也不能组成新九人档。
  check.ok(addChar(newChar('seal','human','hunter','第七位')));
  check.ok(addChar(newChar('seal','human','priest','第八位')));
  pickChar(0);check.ok(saveGame());
  check.equal(SAVE.chars.length,8);check.match(await reject(),/已满/);
  check.ok(!SAVE.khMidWarriorGift);
  check.ok(!addChar(newChar('seal','human','mage','越界')));
  const full=khReadDisk();
  check.throws(()=>khAppendTrial(khMidWarriorPreset(CH.fac),'khMidWarriorGift'),/已满/);
  check.equal(khReadDisk(),full);check.equal(SAVE.chars.length,8);check.ok(!SAVE.khMidWarriorGift);
  const slot=7;
  check.ok(delChar(slot));pickChar(0);check.ok(saveGame());
  await reject(key.slice(0,-1)+(key.endsWith('X')?'Y':'X'));
  await reject(key,()=>false);
  G={kind:'dungeon'};await reject();G=null;
  const write=khWriteDisk;
  try{
    khWriteDisk=()=>false;check.match(await reject(),/保存失败/);
    khWriteDisk=()=>{throw Error('quota')};check.match(await reject(),/保存失败/);
  }finally{khWriteDisk=write}
  check.ok(saveGame());
  const original=JSON.parse(khReadDisk());
  const both=await Promise.all([claim(key.toLowerCase().match(/.{1,4}/g).join('-')),claim()]);
  check.equal(both.filter(r=>r.warrior).length,1,both.map(r=>r.error).join(' '));
  check.match(both.find(r=>r.error).error,/重新打开兑换码页面/);
  check.match(await reject(),/已领取/);
  const {warrior:hero,message}=both.find(r=>r.warrior);
  check.match(message,/破阵/);check.equal(message.includes('橙武本赛季封存'),!KH_LEGEND_ON);check.ok(message.includes(String(charStats(hero).il)));
  check.equal(CH,host);check.equal(SAVE.cur,0);check.equal(SAVE.chars.length,slot+1);
  check.ok(!addChar(newChar('seal','human','mage','越界')));
  check.equal(SAVE.chars[slot],hero);check.notEqual(hero.name,SAVE.chars[1].name);
  check.equal(hero.cls,'warrior');check.equal(hero.lv,40);check.equal(hero.fac,host.fac);
  check.equal(hero.khWarriorTrial,1);check.equal(hero.khMidWarriorTrial,1);
  const raw=khReadDisk(),saved=khCheckImport(JSON.parse(raw));
  check.deepEqual(saved.chars.slice(0,slot),original.chars);check.ok(!raw.includes(key));
  for(const f of ['khMidWarriorGift','khWarriorImported','khHunterGift','khPaladinGift','khRogueGift','khLowPaladinGift'])
    check.equal(saved[f],1);
  for(const corrupt of [s=>delete s.khMidWarriorGift,s=>delete s.chars[slot].khMidWarriorTrial,
    s=>delete s.chars[slot].khWarriorTrial,s=>s.chars[1].khMidWarriorTrial=1,
    s=>s.chars.push({...s.chars[0],id:'ninth',name:'第九位'},{...s.chars[0],id:'tenth',name:'第十位'})]){
    const s=JSON.parse(raw);corrupt(s);check.throws(()=>khCheckImport(s));
  }
  loadGame();SCREEN='pop';check.match(await reject(),/已领取/);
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
  check.deepEqual(CH.dg,{});check.equal(khSpec(CH).ti,1);
  const pack=()=>[...Object.values(CH.eq),...CH.bag].sort(),stock=pack();
  // 礼包仍是十八件，通用橙装读档时自动补一件，不写进三套预设
  const common=khOrangeComId('warrior');check.equal(Object.keys(hero.eq).length+hero.bag.length,18);check.ok(!hasItem(hero,common)&&CH.bag.includes(common));
  check.equal(stock.length,19);check.equal(new Set(stock).size,stock.length);
  check.equal(stock.filter(k=>ITEM[k].legend).length,1);
  check.equal(stock.filter(k=>ITEM[k].khOrange).length,4);
  check.ok(stock.every(k=>!ITEM[k].heroic&&khFitProtected(CH,k)===(k!==common)));

  function combat(st,i){
    const g=baseG('field',703,{auto:false});g.manual=true;g.led=ledNew();
    const p=mkHero(g,st,0,0,true),t=mkMob(g,'t_fei',40,45,0);
    t.combat=true;t.hp=t.hpMax=1e8;p.target=t.id;p.res=100;g.rnd=()=>.99;
    if(i===1){
      check.equal(castSk(g,p,'w_tear',true),'ok');check.ok(hasBuff(t,'w_tear',p.id));
      p.gcd=0;
    }
    t.hp=3.1e7;check.ok(!khWarExecute(g,p,t));
    t.hp=2.99e7;check.equal(khWarExecute(g,p,t),i!==0);
    if(!i)return;
    check.equal(castSk(g,p,'w_rend',true),'ok');check.ok(g.led.m[p.id].d.w_execute>0);
    p.gcd=0;p.res=0;t.hp=t.hpMax;
    g.rnd=()=>0;khWarHit(g,p,t,100,true,{melee:1});g.rnd=()=>.99;
    if(i===1)check.ok(hasBuff(t,'w_deep',p.id));
    check.ok(khWarSudden(g,p));check.equal(castSk(g,p,'w_rend',true),'ok');
    check.ok(!khWarSudden(g,p));check.equal(g.ev.filter(e=>e.e==='warexec').length,2);
  }

  for(const i of [1,0,2,1]){
    if(khSpec(CH).ti!==i)check.ok(khFitApply(CH,i).ok);
    check.equal(CH.khFits[i].khWarrior,i+1);check.ok(khFitMatch(CH,CH.khFits[i]));
    check.deepEqual(pack(),stock);check.equal(khSpec(CH).ti,i);check.equal(talSpent(CH),39);
    check.equal(roleOfChar(CH),i?'dps':'tank');
    check.equal(CH.eq.weapon,KH_LEGEND.warrior);check.equal(ITEM[CH.eq.weapon].il,53);
    check.equal(khOrangeWorn(CH).id,khOrangeId('warrior',i));
    const st=charStats(CH),f=st.flags;
    check.equal(khSetCount(CH,3),6);check.equal(f.khSu6,3);
    check.equal(khLegendWorn(CH),'warrior'+i);check.deepEqual([f.khLegend,f.khForm],KH_LEGEND_ON?['warrior','warrior'+i]:[undefined,undefined]);
    check.equal(f.khOrange,'warrior'+i);check.equal(f.khOrT,1);
    check.equal(st.sk[SK_SLOTS],khBurstId(CH,i));
    for(const bar of [CH.bar,CH.otherBar.bar]){
      check.equal(new Set(bar).size,SK_SLOTS);check.ok(!bar.includes(''));
      for(const skill of ['w_bash',i?'w_rend':'w_wall',...khMainSkills(CH,khSpec(CH))])
        check.ok(bar.includes(skill),skill);
      check.equal(bar.includes('w_tear'),i===1);check.ok(!bar.includes('w_execute'));
    }
    combat(st,i);
    check.ok(saveGame());loadGame();check.equal(SAVE.cur,slot);check.equal(CH.id,hero.id);
    check.equal(khSpec(CH).ti,i);check.deepEqual(pack(),stock);
  }
  socWorld();check.equal(MEET.locked('ruins'),'');check.equal(MEET.locked('youdu',true),'');
  const q={drafts:{},preferred:{},faces:new Map(),heroic:true,el:{}};
  MEET.roster(q,'youdu',0);MEET.fill(q);MEET.run(q,false);
  check.equal(G.meetTeam.key,q.key);check.equal(G.party.length,10);check.ok(G.heroic);
  check.equal(G.player.name,hero.name);
  const p=G.player,boss=G.bossU[0];
  check.ok(p.sk.includes('w_rend')&&p.sk.includes('w_tear'));
  p.x=p.px=boss.x;p.y=p.py=boss.y;
  p.target=G.input.ntPullId=boss.id;G.input.pull=1;
  tickG(G);check.ok(boss.combat);G=null;check.ok(!CH.qd.q11);
  check.ok(delChar(slot));pickChar(0);SCREEN='pop';check.match(await reject(),/已领取/);
  khCheckImport(JSON.parse(khReadDisk()));

  // 反序领取三个角色，剩余一格可手动建角。
  restore(old.four);check.ok((await claim()).warrior);
  khAppendTrial(khRoguePreset(CH.fac),'khRogueGift');
  khAppendTrial(khLowPaladinPreset(CH.fac),'khLowPaladinGift');
  check.equal(khCheckImport(JSON.parse(khReadDisk())).chars.length,7);
  check.ok(addChar(newChar('seal','human','mage','第八位')));
  check.ok(!addChar(newChar('seal','human','priest','越界')));
  const expanded=khCheckImport(JSON.parse(khReadDisk()));
  check.equal(expanded.chars.length,8);check.equal(expanded.cur,7);
  check.equal(expanded.chars[7].name,'第八位');

  // 先领中配，在另一个阵营验证满配战士的独立领取资格。
  restore(old.solo);check.ok(addChar(newChar('star','kuafu','warrior','第二角色')));
  const star=(await claim()).warrior;
  check.equal(star.fac,'star');check.equal(star.race,'kuafu');check.equal(khSpec(star).ti,1);
  check.ok(!SAVE.khWarriorImported);pickChar(0);SCREEN='pop';
  check.equal(khWarriorDestination(CH.name,true),CH);
  khAppendTrial(khWarriorFromFits(khWarriorPreset(),CH).hero,'khWarriorImported');
  check.equal(ITEM[SAVE.chars[3].eq.weapon].il,61);check.ok(!SAVE.chars[3].khMidWarriorTrial);
  khCheckImport(JSON.parse(khReadDisk()));
}

function run(file,on,fn,old){
  const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  check.ok(js,'未找到游戏入口');
  const nodes=new Map(),node=s=>{
    if(!nodes.has(s))nodes.set(s,{textContent:'',value:'',hidden:false,dataset:{},style:{},classList:{toggle(){}},setAttribute(){},blur(){}});
    return nodes.get(s);
  };
  const disk=new Map([['kh_party05_tut_raid','1']]),context={
    nonce:prefix=>prefix+Array.from(randomBytes(16),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x&31]).join(''),
    old,check,crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,
    window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},
    document:{head:{insertAdjacentHTML(){}},querySelector:node,querySelectorAll:()=>[],getElementById:id=>node('#'+id)},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
  };
  new Script(legend(js,on).replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill,locked,run'))
    .replace('/* party05-end */',()=>'globalThis.result=('+fn.toString()+')();'),{filename:file})
    .runInNewContext(context,{timeout:12000});
  return context.result;
}
const file=process.argv[2]||'index.html';
// 旧存档由打开橙武的页面生成，再分别交给封存和打开的页面。
const old=run(process.argv[3]||file,true,legacy);
run(file,false,trial,old).then(()=>run(file,true,trial,old))
  .then(()=>console.log('通过 · 中配战士与满配独立、旧四人档及六人档扩容至八人、满栏保护与补位、回滚防重、选角换装、三系技能、重载与集合石'))
  .catch(e=>{console.error(e);process.exitCode=1});

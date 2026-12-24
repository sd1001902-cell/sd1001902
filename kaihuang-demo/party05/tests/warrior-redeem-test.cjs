'use strict';
// node tests/warrior-redeem-test.cjs [index.html]。角色、存档、签名密钥和礼码均为本进程的临时测试数据。橙武封存和打开各跑一遍。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
const legend=require('./legend-switch.cjs');

async function trial(){
  loadGame();SND_ON=false;
  toTitle=()=>{CH=G=null;uiShow('title')};
  // 所有临时昵称依据测试序号生成，预设名称从游戏配置读取。
  let seq=0;const dummy=()=> 'QA'+(++seq);
  const preset=khWarriorPreset();
  const mage=newChar('seal','human','mage',dummy()),old=newChar('seal','human','warrior',dummy());
  mage.lv=40;lvLearn(mage);mage.gold=731;mage.khShards=13;old.gold=87;old.lv=40;lvLearn(old);
  check.ok(addChar(mage));check.ok(addChar(old));
  pickChar(0);check.ok(saveGame());SCREEN='pop';
  const keys=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
  KH_WARRIOR_VOUCHER.publicKey=await crypto.subtle.exportKey('jwk',keys.publicKey);
  async function issue(name){
    const bytes=new Uint8Array(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},keys.privateKey,
      khBytes('kh05/warrior-card/v1/'+name)));
    check.equal(bytes.length,64);
    return 'ZS1-'+kh64(bytes);
  }
  const code=await issue(mage.name),used=SAVE.chars.length;
  check.equal(code.length,90);
  const claim=(raw=code,open=()=>true)=>khRedeemGift(raw,open);
  async function reject(why,raw=code,open){
    const prior=JSON.stringify(SAVE),disk=khReadDisk();
    const result=await claim(raw,open);
    check.ok(result?.error&&!result.warrior,why);
    check.equal(JSON.stringify(SAVE),prior,why);check.equal(khReadDisk(),disk,why);
  }
  await reject('不完整的礼码',code.slice(0,-1));
  await reject('签名不能忽略大小写','ZS1-'+code.slice(4).replace(/[a-zA-Z]/,c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase()));
  await reject('另一名法师的签名',await issue(dummy()));
  mage.lv=39;await reject('未满级');mage.lv=40;
  pickChar(1);await reject('满级非法师',await issue(old.name));pickChar(0);
  SAVE.cur=1;await reject('选中角色与当前角色不一致');SAVE.cur=0;
  G={kind:'dungeon'};await reject('副本中不能领取');G=null;
  SCREEN='city';await reject('未打开兑换窗口');SCREEN='pop';
  let active=true;
  const closed=reject('验签期间关闭窗口',code,()=>active);
  active=false;await closed;
  KC.block=true;await reject('云端冲突');KC.block=false;
  while(SAVE.chars.length<CHAR_MAX)SAVE.chars.push(newChar('seal','human','priest',dummy()));
  await reject('满栏不覆盖原角色或消耗资格');SAVE.chars.length=used;
  const write=khWriteDisk;let writes=0;
  try{khWriteDisk=()=>{writes++;return false};await reject('保存失败应完整回滚')}
  finally{khWriteDisk=write}
  check.ok(writes>0,'应尝试写入');

  const before=JSON.stringify(SAVE),disk=khReadDisk();
  const results=await Promise.all([claim(),claim()]);
  check.equal(results.filter(r=>r.error).length,1,'同时兑换只能成功一次');
  const result=results.find(r=>r.warrior);
  check.ok(result?.message);check.equal(SAVE.chars.length,used+1);
  const hero=SAVE.chars[used];
  check.equal(result.warrior,hero);check.equal(hero.name,preset.name);check.equal(hero.lv,40);check.equal(hero.cls,'warrior');
  check.ok(hero.id&&SAVE.chars.filter(c=>c.id===hero.id).length===1);
  check.equal(hero.khWarriorTrial,1);check.equal(SAVE.khWarriorImported,1);
  check.equal(hero.khFits.length,3);check.equal(khSpec(hero)?.ti,0);
  check.equal(SAVE.cur,0);check.equal(CH,mage);
  check.deepEqual(SAVE.chars.slice(0,used),JSON.parse(before).chars,'现有角色保持原样');
  const saved=JSON.parse(khReadDisk());khCheckImport(saved);
  check.equal(saved.khWarriorImported,1);check.equal(saved.chars[used].id,hero.id);
  check.deepEqual(saved.chars.slice(0,used),JSON.parse(disk).chars);check.equal(saved.cur,0);
  check.ok(!khReadDisk().includes(code),'不保存礼码');
  const card=JSON.stringify({type:'kh05.warrior.v1',owner:mage.name,name:hero.name,fits:hero.khFits.map(p=>p.eq)});
  loadGame();SCREEN='pop';check.equal(CH.id,mage.id);
  await reject('重新载入后不能重复领取');
  await reject('重新签发也不能重复领取',await issue(mage.name));
  CH=G=null;SCREEN='transfer';khDraft=null;
  check.throws(()=>khPreviewWarriorCard(card),/已领取/);check.equal(khDraft,null);
  pickChar(used);SCREEN='city';
  const pack=()=>[...SLOTS.map(s=>CH.eq[s]),...CH.bag].sort(),items=pack();
  // 礼包仍是十八件，通用橙装读档时自动补一件
  check.equal(Object.keys(hero.eq).length+hero.bag.length,18);check.ok(CH.bag.includes(khOrangeComId('warrior'))&&!hasItem(hero,khOrangeComId('warrior')));
  check.equal(items.length,19);check.equal(new Set(items).size,19);
  for(const i of [0,1,2,0]){
    if(khSpec(CH)?.ti!==i)check.ok(khFitApply(CH,i).ok);
    check.equal(khSpec(CH)?.ti,i);check.equal(talSpent(CH),39);check.equal(talLeft(CH),0);
    check.ok(khFitMatch(CH,CH.khFits[i]));check.deepEqual(pack(),items);
    const st=charStats(CH);
    check.equal(st.il,60.1);check.equal(st.role,i?'dps':'tank');check.equal(st.sk[SK_SLOTS],khBurstId(CH,i));
    check.equal(ITEM[CH.eq.weapon].il,61);check.equal(khLegendWorn(CH),'warrior'+i);check.equal(st.flags.khLegend,KH_LEGEND_ON?'warrior':undefined);
    check.equal(st.flags.khSu6,3);check.equal(khOrangeWorn(CH)?.id,khOrangeId('warrior',i));
    check.equal(st.flags.khOrange,'warrior'+i);
  }

  // 在两份独立的模拟存档上测试反向互斥和主城按钮。
  function restore(){
    localStorage.setItem(SAVE_KEY,disk);localStorage.setItem(KH_GUARD_KEY,disk);
    loadGame();check.equal(SAVE.chars.length,used);
  }
  restore();CH=G=null;SCREEN='transfer';khDraft=null;
  khPreviewWarriorCard(card);await khConfirmSave();
  check.equal(SAVE.khWarriorImported,1);check.equal(SAVE.chars.length,used+1);
  pickChar(0);SCREEN='pop';await reject('已通过角色文件领取');
  restore();SCREEN='city';
  let view;
  popup=(title,html,buttons)=>{view={title,html,buttons};uiShow('pop')};
  khGiftDialog();
  check.ok(Number(view.html.match(/maxlength="(\d+)"/)?.[1]||Infinity)>=code.length,'输入框可容纳完整礼码');
  const input=$('#khGiftCode');input.isConnected=true;
  input.value=' \n'+code.slice(0,40)+'\u200b'+code.slice(40)+' ';
  await view.buttons.find(b=>b.t==='立即兑换').fn();
  check.equal(view.title,'兑换成功');check.ok(view.html.includes(preset.name));check.equal(input.value,'');
  view.buttons.find(b=>b.t==='去选战士').fn();
  check.equal(SCREEN,'title');check.equal(SEL,used);check.equal(SAVE.chars[SEL].name,preset.name);
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');

function play(on){
  const nodes=new Map(),node=s=>{
    if(!nodes.has(s))nodes.set(s,{textContent:'',value:'',hidden:false,dataset:{},style:{},classList:{toggle(){}},setAttribute(){},blur(){}});
    return nodes.get(s);
  };
  const disk=new Map(),context={
    check,crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,
    window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},
    document:{head:{insertAdjacentHTML(){}},querySelector:node,querySelectorAll:()=>[],getElementById:id=>node('#'+id)},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
  };
  new Script(legend(js,on).replace('/* party05-end */',()=>'globalThis.result=('+trial.toString()+')();'),{filename:file})
    .runInNewContext(context,{timeout:12000});
  return context.result;
}
play(false).then(()=>play(true)).then(()=>console.log('通过 · 战士礼码验签、角色限制、关窗、冲突、满栏、回滚、并发、防重、三系配装、文件互斥及主城选角'))
  .catch(e=>{console.error(e);process.exitCode=1});

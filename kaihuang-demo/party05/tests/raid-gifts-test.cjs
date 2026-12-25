'use strict';
// node tests/raid-gifts-test.cjs [index.html]。用随机测试码替换内存中的摘要，每个阵营一个临时存档。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm');
const {webcrypto,randomBytes}=require('node:crypto'),assert=require('node:assert/strict');

async function verify(fac){
  const {equal:eq,deepEqual:same,ok,match,throws}=assert;
  SND_ON=false;loadGame();
  const host=newChar(fac,BOT_RACE[fac].mage,'mage','旧法师');
  host.lv=40;lvLearn(host);host.gold=719;host.khShards=14;
  ok(addChar(host));SCREEN='pop';
  const gifts=[
    ['warrior','战士','Warrior',1,KH_RAID_WARRIOR_GIFT],
    ['rogue','刺客','Rogue',0,KH_RAID_ROGUE_GIFT],
    ['priest','牧师','Priest',0,KH_RAID_PRIEST_GIFT]
  ];
  const codes=new Map(),items=ch=>[...Object.values(ch.eq),...ch.bag].sort();
  for(const gift of [...gifts.map(row=>row[4]),KH_MID_WARRIOR_GIFT,KH_ROGUE_GIFT]){
    const token=nonce(gift.prefix);
    gift.digest=kh64(new Uint8Array(await crypto.subtle.digest('SHA-256',khBytes(token))));
    codes.set(gift,token)
  }
  eq(new Set([...codes.keys()].map(g=>g.prefix)).size,codes.size);
  const redeem=code=>khRedeemGift(code,()=>true);
  async function reject(code){
    const before=JSON.stringify(SAVE),disk=khReadDisk(),r=await redeem(code);
    ok(r.error);eq(JSON.stringify(SAVE),before);eq(khReadDisk(),disk);
    return r.error
  }
  async function oldGifts(){
    eq(khWarriorDestination(CH.name,true),CH);
    khAppendTrial(khWarriorFromFits(khWarriorPreset(),CH).hero,'khWarriorImported');
    ok((await redeem(codes.get(KH_MID_WARRIOR_GIFT))).warrior);
    ok((await redeem(codes.get(KH_ROGUE_GIFT))).rogue);
    khCheckImport(JSON.parse(khReadDisk()))
  }
  // 一边先领旧版战士、刺客，再用新版补满八栏。另一边先从设置页领取新版。
  if(fac==='seal'){
    await oldGifts();
    while(SAVE.chars.length<8)ok(addChar(newChar(fac,'human','mage','同伴'+SAVE.chars.length)));
    pickChar(0);ok(saveGame());
    for(const row of gifts)match(await reject(codes.get(row[4])),/已满/);
    for(const i of [7,6,5])ok(delChar(i));
    pickChar(0);ok(saveGame())
  }
  let view;
  popup=(title,html,buttons)=>{view={title,html,buttons};uiShow('pop')};
  toTitle=()=>{CH=G=null;uiShow('title')};
  const ids=[];
  for(const [cls,label,tag,ti,gift] of gifts){
    const flag='khRaid'+tag+'Gift',code=codes.get(gift),slot=SAVE.chars.length;
    await reject(code.slice(0,-1)+(code.endsWith('X')?'Y':'X'));
    const write=khWriteDisk;
    try{khWriteDisk=()=>false;match(await reject(code),/保存失败/)}finally{khWriteDisk=write}
    const before=JSON.parse(khReadDisk()),rawInput=code.toLowerCase().match(/.{1,4}/g).join('-');
    if(fac==='seal'){
      const both=await Promise.all([redeem(rawInput),redeem(code)]);
      eq(both.filter(x=>x[cls]).length,1,both.map(x=>x.error).join(' '));
      eq(both.find(x=>x[cls])[cls],SAVE.chars[slot])
    }else{
      SCREEN='city';khGiftDialog();
      const input=$('#khGiftCode');input.isConnected=true;input.value=rawInput;
      await view.buttons.find(b=>b.t==='立即兑换').fn();
      eq(view.title,'兑换成功',$('#khGiftNote').textContent);eq(input.value,'');
      assert.doesNotMatch(view.html,/体验|未升阶/);
      view.buttons.find(b=>b.t==='去选'+label).fn();
      eq(SEL,slot);pickChar(0);SCREEN='pop'
    }
    const raw=khReadDisk(),saved=khCheckImport(JSON.parse(raw)),ch=SAVE.chars[slot];
    eq(saved[flag],1);eq(saved.chars.length,slot+1);same(saved.chars.slice(0,slot),before.chars);
    eq(CH,host);eq(SAVE.cur,0);eq(ch.cls,cls);eq(ch.fac,fac);eq(ch.lv,40);
    eq(ch.khRaidTrial,1);eq(ch['kh'+tag+'Trial'],1);eq(khSpec(ch).ti,ti);
    ids.push(ch.id);ok(!raw.includes(code));match(await reject(code),/已领取/);
    for(const corrupt of [s=>delete s[flag],s=>delete s.chars[slot]['kh'+tag+'Trial'],
      s=>s.chars[slot].khFits[0]['kh'+tag]=2,s=>s.chars[slot].khOrT[khOrangeComId(cls)]=4]){
      const s=JSON.parse(raw);corrupt(s);throws(()=>khCheckImport(s))
    }
  }
  if(fac==='star')await oldGifts();
  eq(SAVE.chars.length,fac==='seal'?8:7);
  const packed=await khPackSave(khCheckImport(JSON.parse(khReadDisk())));
  ok(await khInstallSave(await khUnpackSave(packed)));loadGame();SCREEN='pop';
  for(const code of codes.values())match(await reject(code),/已领取/);
  const t1=raidBosses('youdu'),t2=raidBosses('tianqing');
  for(const [j,[cls,,tag,start]] of gifts.entries()){
    const slot=SAVE.chars.findIndex(c=>c.id===ids[j]);pickChar(slot);SCREEN='city';
    ok(dgOpen());eq(khSpec(CH).ti,start);
    const stock=items(CH),oranges=[khOrangeComId(cls),...[0,1,2].map(i=>khOrangeId(cls,i))];
    eq(new Set(stock).size,stock.length);
    same(stock.filter(id=>ITEM[id].legend),[KH_LEGEND[cls]]);
    same(stock.filter(id=>ITEM[id].khOrange),oranges.sort());
    for(const id of oranges){eq(CH.khOrT[id],3);ok(khFitProtected(CH,id))}
    for(const ti of [start,(start+1)%3,(start+2)%3,start]){
      if(khSpec(CH).ti!==ti){const r=khFitApply(CH,ti);ok(r.ok,r.reason)}
      const fit=CH.khFits[ti],spec=khSpec(CH),st=charStats(CH),f=st.flags;
      eq(fit['kh'+tag],ti+1);eq(khFitBranch(fit),ti+1);ok(khFitMatch(CH,fit));
      eq(spec.ti,ti);eq(talSpent(CH),39);eq(st.sk[SK_SLOTS],khBurstId(CH,ti));
      for(const bar of [CH.bar,CH.otherBar.bar]){
        eq(new Set(bar).size,SK_SLOTS);ok(!bar.includes(''));
        for(const id of khMainSkills(CH,spec))ok(bar.includes(id),cls+ti+' 缺少 '+id)
      }
      same(items(CH),stock);eq(khSetCount(CH,1),6);eq(f.khSu6,1);
      for(const s of KH_WEAVE_PARTS.filter(Boolean))eq(CH.eq[s],khHeroItemId('set1_'+cls+'_'+s));
      const loose=Object.values(CH.eq).map(id=>ITEM[id]).filter(it=>!it.legend&&!it.khOrange&&!it.setTier);
      eq(loose.length,5);eq(loose.filter(it=>it.heroic&&t1.includes(it.from)).length,2);
      eq(loose.filter(it=>!it.heroic&&t2.includes(it.from)).length,3);
      eq(khOrangeWorn(CH).id,khOrangeId(cls,ti));eq(khOrangeWorn(CH,true).id,khOrangeComId(cls));
      same([f.khOrange,f.khOrT,f.khOrCom,f.khOrComT],[cls+ti,3,cls,3]);
      const w=ITEM[CH.eq.weapon];
      eq(w.id,KH_LEGEND[cls]);eq(w.il,53);eq(khLegendWorn(CH),cls+ti);
      eq(khLegendView(w,CH).legendText,KH_SEAL_NOTE);
      same([f.khLegend,f.khForm,f.khWeapon],[undefined,undefined,undefined]);
      const g=baseG('field',703,{auto:false}),p=mkHero(g,st,0,0,true);
      ok(khOrReady(g,p));ok(!khLegendReady(g,p));
      eq(khOrState(p).tier,3);eq(khOrCState(p).tier,3);
      ok(saveGame());loadGame();eq(CH.id,ids[j]);eq(khSpec(CH).ti,ti);same(items(CH),stock)
    }
  }
  for(const [j,[,,,,gift]] of gifts.entries()){
    ok(delChar(SAVE.chars.findIndex(c=>c.id===ids[j])));pickChar(0);SCREEN='pop';
    match(await reject(codes.get(gift)),/已领取/)
  }
  khCheckImport(JSON.parse(khReadDisk()))
}

const file=process.argv[2]||'index.html';
const src=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const script=new Script(src.replace('/* party05-end */',()=> 'globalThis.result=('+verify.toString()+')(fac);'),{filename:file});
function run(fac){
  const disk=new Map(),nodes=new Map(),node=s=>{
    if(!nodes.has(s))nodes.set(s,{textContent:'',value:'',style:{},classList:{toggle(){}},blur(){}});
    return nodes.get(s)
  };
  const context={fac,assert,crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,
    nonce:prefix=>prefix+Array.from(randomBytes(16),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x&31]).join(''),
    window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},
    document:{head:{insertAdjacentHTML(){}},querySelector:node,querySelectorAll:()=>[],getElementById:id=>node('#'+id)},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
  };
  script.runInNewContext(context,{timeout:12000});
  return context.result
}
Promise.all(['seal','star'].map(run))
  .then(()=>console.log('通过 · 战士、刺客、牧师独立兑换，旧码双向兼容，八栏保护、回滚、备份恢复、两阵营九主修、英雄 T1 与普通 T2 散件、三阶双橙和封印橙武'))
  .catch(e=>{console.error(e);process.exitCode=1});

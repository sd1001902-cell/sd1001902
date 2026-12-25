'use strict';
// node tests/low-hunter-redeem-test.cjs [index.html] [旧版入口]。两个实例只交换内存存档。
// 不传 KH_TEST_DL 时在内存替换低配码摘要；传入时核对原始摘要，礼码不写入日志。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm');
const {webcrypto,randomBytes}=require('node:crypto'),check=require('node:assert/strict');
const legend=require('./legend-switch.cjs');

function legacy(){
  loadGame();
  check.ok(addChar(newChar('seal','human','mage','旧角色')));
  const solo=khReadDisk();
  khAppendTrial(khHunterPreset(CH.fac),'khHunterGift');
  while(SAVE.chars.length<8)check.ok(addChar(newChar('seal','human','priest','旧档'+SAVE.chars.length)));
  pickChar(0);check.ok(saveGame());
  return {solo,full:khReadDisk()}
}

async function trial(){
  SND_ON=false;
  const {ok,equal:eq,deepEqual:same}=check;
  const restore=raw=>{
    localStorage.setItem(SAVE_KEY,raw);localStorage.setItem(KH_GUARD_KEY,raw);loadGame();SCREEN='pop';
  };
  async function token(gift){
    const key=randomCode(gift.prefix);
    gift.digest=kh64(new Uint8Array(await crypto.subtle.digest('SHA-256',khBytes(key))));
    return key
  }
  const low=khNormalizeGift(provided||await token(KH_LOW_HUNTER_GIFT)),mid=await token(KH_HUNTER_GIFT);
  const claim=(key=low)=>khRedeemGift(key,()=>true);
  async function reject(key){
    const before=JSON.stringify(SAVE),disk=khReadDisk(),r=await claim(key);
    ok(r.error&&!r.hunter);eq(JSON.stringify(SAVE),before);eq(khReadDisk(),disk);
    return r.error
  }
  restore(old.full);
  const slot=7;
  eq(SAVE.chars.length,8);check.match(await reject(),/已满/);ok(!SAVE.khLowHunterGift);
  ok(delChar(slot));const host=pickChar(0);ok(saveGame());
  await reject(low.slice(0,-1)+(low.endsWith('X')?'Y':'X'));
  const write=khWriteDisk;
  try{khWriteDisk=()=>false;check.match(await reject(),/保存失败/)}finally{khWriteDisk=write}
  const before=JSON.parse(khReadDisk()),both=await Promise.all([claim(),claim()]);
  eq(both.filter(r=>r.hunter).length,1);
  const {hunter:hero,message}=both.find(r=>r.hunter);
  check.match(message,/英雄.*T1/);check.match(message,/天倾墟|T2/);
  eq(CH,host);eq(SAVE.cur,0);eq(SAVE.chars[slot],hero);
  eq(hero.lv,40);eq(hero.cls,'hunter');eq(hero.fac,'seal');eq(hero.race,'elf');
  eq(hero.khHunterTrial,1);eq(hero.khLowHunterTrial,1);eq(khSpec(hero).ti,0);
  eq(hero.eq.back,khOrangeComId('hunter'));eq(hero.eq.wrist,khOrangeId('hunter',0));
  check.notEqual(hero.name,SAVE.chars[1].name);
  const raw=khReadDisk(),saved=khCheckImport(JSON.parse(raw));
  ok(!raw.includes(low));eq(saved.khHunterGift,1);eq(saved.khLowHunterGift,1);
  same(saved.chars.slice(0,slot),before.chars);
  for(const corrupt of [s=>delete s.khLowHunterGift,s=>delete s.chars[slot].khHunterTrial,
    s=>s.chars[1].khLowHunterTrial=1,s=>s.chars[slot].khFits[2].khHunter=2]){
    const s=JSON.parse(raw);corrupt(s);check.throws(()=>khCheckImport(s));
  }
  const inv=ch=>[...Object.values(ch.eq),...ch.bag].sort(),stock=inv(hero);
  eq(stock.length,17);eq(stock.filter(id=>ITEM[id].legend).length,1);
  eq(stock.filter(id=>ITEM[id].khOrange).length,4);
  eq(new Set(stock).size,stock.length);
  const pack=await khPackSave(saved);
  restore(old.solo);ok(await khInstallSave(await khUnpackSave(pack)));loadGame();
  for(const key of [low,mid])check.match(await reject(key),/已领取/);
  pickChar(slot);SCREEN='city';
  eq(CH.id,hero.id);ok(dgOpen());same(inv(CH),stock);
  function combat(st,i){
    const g=baseG('field',45119,{auto:false}),p=mkHero(g,st,0,0,true),b=mkMob(g,'t_fei',40,0,0,{face:0});
    g.khBasic=false;g.calm=0;g.pull=true;g.manual=true;g.boss=b;b.combat=true;
    b.hp=b.hpMax=1e10;p.target=b.id;b.threat[p.id]=1;p.x=p.px=-280;if(p.pet)p.pet.x=p.pet.px=p.x-30;
    const prior=mobAI;mobAI=()=>{};
    try{
      for(let k=0;k<Math.round(90/TICK);k++){
        soloAI(g,p,TICK);if(!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
        g.input.mx=p.mx;g.input.my=p.my;tickG(g);g.ev.length=0;
      }
    }finally{mobAI=prior}
    ok(p.dmg>0);eq(p.khOr?.key,'hunter'+i);eq(p.khOrC?.key,'hunterC');
    eq(g.led.m[p.id].d[CH.eq.weapon]>0,KH_LEGEND_ON);
  }
  const t1=raidBosses('youdu'),t2=raidBosses('tianqing');
  for(const i of [0,1,2]){
    if(khSpec(CH).ti!==i)ok(khFitApply(CH,i).ok);
    eq(khSpec(CH).ti,i);ok(khFitMatch(CH,CH.khFits[i]));same(inv(CH),stock);
    const st=charStats(CH),f=st.flags;
    eq(st.il,[52.4,52.4,52.5][i]);eq(talSpent(CH),39);eq(st.sk[SK_SLOTS],khBurstId(CH,i));
    eq(CH.eq.weapon,KH_LEGEND.hunter);eq(ITEM[CH.eq.weapon].il,53);
    same([f.khLegend,f.khForm],KH_LEGEND_ON?['hunter','hunter'+i]:[undefined,undefined]);
    eq(khOrangeWorn(CH).id,khOrangeId('hunter',i));eq(khOrangeWorn(CH,true).id,khOrangeComId('hunter'));
    same([f.khOrange,f.khOrT,f.khOrCom,f.khOrComT],['hunter'+i,1,'hunter',1]);
    eq(f.khSu6,1);eq(khSetCount(CH,1),6);
    same([CH.eq.ring,CH.eq.ring2,CH.eq.trinket],['q1_ring','q3_ring','q8_trk']);
    for(const s of KH_WEAVE_PARTS.filter(Boolean))eq(CH.eq[s],khHeroItemId('set1_hunter_'+s));
    const loose=Object.values(CH.eq).map(id=>ITEM[id]).filter(it=>!it.legend&&!it.khOrange&&!it.setTier);
    eq(loose.length,5);eq(loose.filter(it=>it.heroic&&t1.includes(it.from)).length,2);
    eq(loose.filter(it=>!it.heroic&&t2.includes(it.from)).length,3);
    combat(st,i);
    ok(saveGame());loadGame();eq(khSpec(CH).ti,i);same(inv(CH),stock);
  }
  ok(khFitApply(CH,0).ok);eq(khSpec(CH).ti,0);same(inv(CH),stock);
  ok(delChar(slot));pickChar(0);SCREEN='pop';check.match(await reject(),/已领取/);

  // 另一阵营先领低配，测试设置页粘贴和中配资格。
  restore(old.solo);ok(addChar(newChar('star','kuafu','warrior','逐星')));SCREEN='city';
  let view;
  popup=(title,html,buttons)=>{view={title,html,buttons};uiShow('pop')};
  toTitle=()=>{CH=G=null;uiShow('title')};
  khGiftDialog();
  const input=$('#khGiftCode');input.isConnected=true;input.value=low.toLowerCase().match(/.{1,4}/g).join('-');
  await view.buttons.find(b=>b.t==='立即兑换').fn();
  eq(view.title,'兑换成功');eq(input.value,'');view.buttons.find(b=>b.t==='去选猎人').fn();
  eq(SEL,2);eq(SAVE.chars[SEL].race,'qingqiu');ok(!SAVE.khHunterGift);
  pickChar(1);SCREEN='pop';const medium=(await claim(mid)).hunter;
  ok(medium&&!medium.khLowHunterTrial);eq(khSetCount(medium,3),6);
  khCheckImport(JSON.parse(khReadDisk()));
}

function run(file,on,fn,old){
  const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  const disk=new Map(),nodes=new Map(),node=s=>{
    if(!nodes.has(s))nodes.set(s,{textContent:'',value:'',style:{},classList:{toggle(){}},blur(){}});
    return nodes.get(s);
  };
  const context={old,check,provided:process.env.KH_TEST_DL||'',crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,
    randomCode:prefix=>prefix+Array.from(randomBytes(16),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x&31]).join(''),
    window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},
    document:{head:{insertAdjacentHTML(){}},querySelector:node,querySelectorAll:()=>[],getElementById:id=>node('#'+id)},
    localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
  };
  new Script(legend(js,on).replace('/* party05-end */',()=>'globalThis.result=('+fn.toString()+')();'),{filename:file})
    .runInNewContext(context,{timeout:12000});
  return context.result;
}
const file=process.argv[2]||'index.html',old=run(process.argv[3]||file,false,legacy);
run(file,false,trial,old).then(()=>run(file,true,trial,old))
  .then(()=>console.log('通过 · 猎人双向兑换、八格防重与失败重试、旧档升级、备份恢复、三系英雄 T1 与普通 T2 散件、双橙和橙弓开关'))
  .catch(e=>{console.error(e);process.exitCode=1});

'use strict';
// node tests/suit-gift-test.cjs [index.html]。内存角色、临时随机码，仅替换测试进程内的摘要。
const {readFileSync}=require('node:fs');
const {randomBytes,createHash}=require('node:crypto');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

async function run(){
  loadGame();SND_ON=false;
  const code=nonce(KH_SUIT_GIFT.prefix);KH_SUIT_GIFT.digest=digest(code);
  const claim=(c=code,still=()=>true)=>khRedeemGift(c,still);
  const clean=JSON.stringify(SAVE);
  for(const [i,cls] of CLS_LIST.entries()){
    SAVE=JSON.parse(clean);
    addChar(newChar('seal','human',cls,'套装验证'));
    const ch=CH;ch.lv=40;
    const parts=KH_WEAVE_PARTS.filter(Boolean).map(p=>'set3_'+cls+'_'+p);
    if(i===0)for(const id of parts)khRemember(ch,id,{source:'旧收藏'});
    const free=i===0?6:i-1;
    ch.bag=Array(khBagCap(ch)-free).fill('w_sword');
    const before=JSON.stringify(SAVE),backup=saveGame;
    check.ok((await claim(code,()=>false)).error);
    check.ok((await claim(code.slice(0,-1)+(code.endsWith('Z')?'A':'Z'))).error);
    saveGame=()=>false;check.ok((await claim()).error);saveGame=backup;
    check.equal(JSON.stringify(SAVE),before);
    const both=await Promise.all([claim(code.toLowerCase()),claim()]);
    check.equal(both.filter(r=>r.message).length,1);
    check.equal(both.filter(r=>r.error).length,1);
    check.equal(ch.khStash?.length||0,6-free);
    for(const id of parts)check.ok(ch.bag.includes(id)||ch.khStash?.some(r=>r.id===id));
    check.ok(!JSON.stringify(SAVE).includes(code));
    ch.bag=ch.bag.filter(id=>id!=='w_sword');
    while(ch.khStash?.length)check.ok(khStashTake(ch,ch.khStash[0]));
    check.equal(ch.bag.length,6);check.ok(ch.bag.every(id=>ITEM[id].setCls===cls&&!ITEM[id].heroic));
    addChar(newChar('seal','human','priest','另一角色'));
    check.match((await claim()).error,/已领取/);
  }
  // 冰系项链与王庭套装独立，在同一份存档中分别限领。第一件核心橙装连着送通用橙装，只送一件。
  const ice=nonce(KH_ICE_GIFT.prefix),id=khOrangeId('mage',1),common=khOrangeComId('mage');
  KH_ICE_GIFT.digest=digest(ice);
  const take=()=>claim(ice.slice(0,2)+'-'+ice.slice(2).toLowerCase());
  check.match((await take()).error,/法师/);
  for(const full of [false,true]){
    SAVE=JSON.parse(clean);
    const ch=newChar('seal','human','mage','寒髓试穿');ch.lv=40;addChar(ch);
    for(const branch of botTrees('mage',1))for(const t of TREE.mage[branch].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    check.ok(khMainSet(ch,1));
    ch.khOrPity=149;ch.khShards=7;
    if(full){
      ch.khOrT={[id]:2};ch.khOrTry={[id]:{lv:8,boss:0}};
      khRemember(ch,id,{source:'旧收藏'});
    }
    ch.bag=Array(full?khBagCap(ch):0).fill('w_sword');
    const before=JSON.stringify(SAVE),backup=saveGame;
    check.ok((await claim(ice,()=>false)).error);
    const waiting=take();G={};check.ok((await waiting).error);G=null;
    saveGame=()=>false;check.ok((await take()).error);saveGame=backup;
    check.equal(JSON.stringify(SAVE),before);
    const both=await Promise.all([take(),take()]);
    check.equal(both.filter(r=>r.message).length,1);
    check.match(both.find(r=>r.message).message,full?/待领取/:/背包/);check.ok(both.find(r=>r.message).message.includes(ITEM[common].n));
    check.equal(ch.khOrPity,149);check.equal(ch.khShards,7);
    check.equal(ch.bag.filter(x=>x===common).length,full?0:1);check.equal(ch.khStash?.filter(r=>r.id===common).length||0,full?1:0);
    if(full){
      check.ok(ch.khFinds[id].source.includes('旧收藏'));check.equal(ch.khOrTry[id].lv,8);
      check.deepEqual(ch.khStash.map(r=>r.id),[id,common]);ch.bag.pop();check.ok(khStashTake(ch,ch.khStash[0]));
    }
    check.equal(ch.bag.filter(x=>x===id).length,1);check.ok(equip(ch,ch.bag.indexOf(id)));
    check.equal(ch.eq.neck,id);check.equal(khOrActive(ch),id);
    const stats=charStats(ch);check.equal(stats.flags.khOrange,'mage1');check.equal(stats.flags.khOrT,full?2:1);
    const g=baseG('field',45119,{auto:false}),u=mkHero(g,stats,0,0,true),b=mkMob(g,'t_fei',40,140,0,{face:0});
    g.boss=b;b.combat=true;b.hp=b.hpMax=1e10;u.target=b.id;g.led=ledNew();
    for(let i=1;i<=KH_MG.lances;i++){
      check.equal(khOrKeys(g,u).swap.m_bolt,undefined);
      khOrCall(g,u,'after','m_ice',b);check.equal(u.khOr.n,i);
    }
    check.equal(khOrKeys(g,u).swap.m_bolt.n,'巨型冰刺');u.sk=['m_bolt','m_ice'];
    check.equal(castSk(g,u,'m_bolt',true),'ok');check.equal(u.cast.sk.n,'巨型冰刺');
    check.ok((await claim()).message);
    addChar(newChar('seal','human','mage','第二法师'));
    check.match((await take()).error,/已领取/);
  }
  SAVE=JSON.parse(clean);addChar(newChar('seal','human','mage','已持有'));
  CH.khStash=[{id}];check.match((await take()).error,/已有/);CH.khStash=[];
  CH.bag.push(id);check.match((await take()).error,/已有/);

  // 折磨术士的忘川骨笛，到手二阶。已经有这件的原地升阶，不多发。
  const flute=nonce(KH_FLUTE_GIFT.prefix),bone=khOrangeId('warlock',0),badge=khOrangeComId('warlock');KH_FLUTE_GIFT.digest=digest(flute);
  const blow=(c=flute)=>claim(c.slice(0,2)+'-'+c.slice(2).toLowerCase());
  SAVE=JSON.parse(clean);addChar(newChar('seal','human','mage','职业验证'));check.match((await blow()).error,/术士/);
  for(const had of ['','bag','eq','stash','low']){
    SAVE=JSON.parse(clean);const ch=newChar('seal','human','warlock','骨笛试穿');ch.lv=had==='low'?20:40;addChar(ch);khTalTop(ch,0);
    if(had==='bag')check.equal(addItem2(ch,bone,{source:'旧收藏'}),'bag');
    if(had==='stash'){ch.khStash=[{id:bone}];khRemember(ch,bone,{source:'旧收藏'})}
    if(had==='eq'){addItem2(ch,bone,{source:'旧收藏'});check.ok(equip(ch,ch.bag.indexOf(bone)));check.equal(charStats(ch).flags.khOrT,1)}
    ch.khShards=30;
    const before=JSON.stringify(SAVE),backup=saveGame,own=had&&had!=='low';
    check.ok((await claim(flute.slice(0,-1)+(flute.endsWith('Z')?'A':'Z'))).error);check.ok((await claim(flute,()=>false)).error);
    saveGame=()=>false;check.match((await blow()).error,/保存/);saveGame=backup;check.equal(JSON.stringify(SAVE),before);
    const both=await Promise.all([blow(),blow()]);
    check.equal(both.filter(r=>r.message).length,1);check.match(both.find(r=>r.error).error,/已领取/);
    check.match(both.find(r=>r.message).message,own?/已升到二阶/:/已领取二阶「忘川骨笛」.*背包/);
    const n=ch.bag.filter(x=>x===bone).length+(ch.khStash||[]).filter(r=>r.id===bone).length+Object.values(ch.eq).filter(x=>x===bone).length;
    check.equal(n,1,had+' 骨笛数量');check.equal(khOrTier(ch,bone),2);check.equal(ch.khShards,30);
    check.ok(ch.khFinds[bone].source.includes('驿站赠礼·忘川骨笛')&&(!own||ch.khFinds[bone].source.includes('旧收藏')));
    if(had==='low')continue;
    if(ch.khStash?.length&&had==='stash')check.ok(khStashTake(ch,ch.khStash.find(r=>r.id===bone)));
    if(had!=='eq')check.ok(equip(ch,ch.bag.indexOf(bone)));
    check.equal(khOrActive(ch),bone);const f=charStats(ch).flags;check.equal(f.khOrange,'warlock0');check.equal(f.khOrT,2);
    check.equal(khOrAscend(ch,bone,2,()=>true),false,'三阶仍要试炼');
    check.ok(saveGame());loadGame();check.equal(khOrTier(CH,bone),2);check.ok(khOrangeHave(CH,badge));check.match((await blow()).error,/已领取/);
    check.ok(!JSON.stringify(SAVE).includes(flute))
  }
  SAVE=JSON.parse(clean);addChar(newChar('seal','human','warlock','已有二阶'));CH.lv=40;addItem2(CH,bone,{source:'旧收藏'});CH.khOrT={[bone]:2};check.match((await blow()).error,/已有二阶的忘川骨笛/);

  // 同一法师独立领取三系橙装。冰项链保持穿戴，火、雷均不自动替换或改写升阶记录。
  const gifts=[[KH_FIRE_GIFT,0],[KH_THUNDER_GIFT,2]].map(([gift,ti])=>{
    const key=nonce(gift.prefix);gift.digest=digest(key);
    return {key,ti,item:khOrangeId('mage',ti)};
  });
  SAVE=JSON.parse(clean);addChar(newChar('seal','human','priest','职业验证'));
  for(const {key} of gifts)check.match((await claim(key)).error,/法师/);
  for(const full of [false,true]){
    SAVE=JSON.parse(clean);
    const mage=newChar('seal','human','mage','三系试穿');mage.lv=40;addChar(mage);
    for(const [ti,tree] of TREE.mage.entries())for(const t of tree.t){
      if(talSpent(mage,ti)>=5)break;
      for(let i=0;i<t.max;i++)if(!talAdd(mage,t.id))break;
    }
    check.ok(khMainSet(mage,1));
    check.ok((await take()).message);check.ok(equip(mage,mage.bag.indexOf(id)));
    mage.khOrPity=149;mage.khShards=7;mage.khOrT={[id]:2};mage.khOrTry={[id]:{lv:8,boss:0}};
    if(full)mage.bag=[common,...Array(khBagCap(mage)-1).fill('w_sword')];      // 通用橙装留在包里，不在手上会补发
    const progress=()=>JSON.stringify([CH.eq,CH.khOrPity,CH.khShards,CH.khOrT,CH.khOrTry,CH.khFinds[id]]);
    const iceBefore=progress();
    for(const {key,item} of gifts){
      const before=JSON.stringify(SAVE),backup=saveGame;
      check.ok((await claim(key.slice(0,-1)+(key.endsWith('Z')?'A':'Z'))).error);
      check.ok((await claim(key,()=>false)).error);
      try{saveGame=()=>false;check.match((await claim(key)).error,/保存/)}finally{saveGame=backup}
      check.equal(JSON.stringify(SAVE),before);
      const both=await Promise.all([claim(key.toLowerCase()),claim(key)]);
      check.equal(both.filter(r=>r.message).length,1);
      check.match(both.find(r=>r.error).error,/已领取/);
      const msg=both.find(r=>r.message).message;
      check.ok(msg.includes(ITEM[item].n)&&!msg.includes(ITEM[common].n));check.match(msg,full?/待领取/:/背包/);
      check.equal(CH.bag.filter(x=>x===item).length,full?0:1);
      check.equal(CH.khStash?.filter(r=>r.id===item).length||0,full?1:0);
      check.equal(progress(),iceBefore);check.equal(khOrActive(CH),id);
      check.ok(!JSON.stringify(SAVE).includes(key));
    }
    loadGame();check.notEqual(CH,mage);check.equal(CH.id,mage.id);
    check.equal(progress(),iceBefore);check.equal(khOrActive(CH),id);
    check.match((await take()).error,/已领取/);
    CH.bag=CH.bag.filter(x=>x!=='w_sword');
    if(full)while(CH.khStash?.length)check.ok(khStashTake(CH,CH.khStash[0]));
    check.ok(khUnequip(CH,'neck'));
    for(const {key,ti,item} of gifts){
      check.match((await claim(key)).error,/已领取/);
      check.equal(CH.bag.filter(x=>x===item).length,1);
      check.ok(khMainSet(CH,ti));check.ok(equip(CH,CH.bag.indexOf(item)));
      check.equal(khOrActive(CH),item);
      const stats=charStats(CH);check.equal(stats.flags.khOrange,'mage'+ti);
      const g=baseG('field',45119,{auto:false}),u=mkHero(g,stats,0,0,true),b=mkMob(g,'t_fei',40,140,0,{face:0});
      g.boss=b;b.combat=true;u.target=b.id;g.led=ledNew();
      if(ti===0){
        for(let i=0;i<KH_MG.need[0];i++)khOrCall(g,u,'after','m_pyro',b);
        u.sk=['m_pyro'];check.equal(castSk(g,u,'m_pyro',true),'ok');check.equal(u.cast.sk.n,'焚天炎爆');
      }else{
        // 放电攒满，连环电变成雷球，手动甩出去
        for(let i=0;i<KH_BALL.need[0];i++){
          check.equal(khOrKeys(g,u).swap.m_chain,undefined);
          khOrBefore(g,u,'m_bolt',b);khOrCall(g,u,'hit',b,100,false,{},'m_discharge');khOrCall(g,u,'after','m_bolt',b);
        }
        check.equal(khOrKeys(g,u).swap.m_chain.n,'雷球');
        u.sk=['m_chain'];check.equal(castSk(g,u,'m_chain',true),'ok');check.ok(g.ev.some(e=>e.k==='khOr'&&e.kind==='orb'));
      }
      check.ok(khUnequip(CH,ITEM[item].slot));
    }
    check.ok(khMainSet(CH,1));check.ok(equip(CH,CH.bag.indexOf(id)));
    check.equal(progress(),iceBefore);check.equal(khOrActive(CH),id);
    addChar(newChar('seal','human','mage','另一法师'));
    for(const {key} of gifts)check.match((await claim(key)).error,/已领取/);
  }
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
context.result.then(()=>console.log('通过 · 法师三系橙装独立领取和实战触发、六职业王庭赠礼，满包、待领、重复、并发、旧收藏、切换角色、重载、写入失败')).catch(e=>{console.error(e);process.exitCode=1});

'use strict';
// node tests/live-atlas-test.cjs index.html [上一版正式入口.html]
// 两个独立游戏上下文，唯一交接物是内存中的本机存档。可传入上一版入口做跨版本复验。
// 第一局读回旧角色的镇石，后四局只切换测试镇石，继续用同一角色、装备与集合石队伍。
process.env.TZ='UTC';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const current=process.argv[2]||path.resolve(__dirname,'../index.html');
const previous=process.argv[3]||current;
const gear=fs.readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const suit=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('));
check.ok(suit.includes('function outfit('));
const disk=new Map(),storage={
  getItem:k=>disk.get(k)??null,
  setItem:(k,v)=>{if(storage.blocked)throw Error('模拟本机空间已满');disk.set(k,v)},
  removeItem:k=>disk.delete(k)
};
function run(file,fn,configure){
  const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  check.ok(js,'未找到 05 程序');
  const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains:()=>false},dataset:{},innerHTML:'',
    insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(q){return q.startsWith('[data-k=')?el():null},querySelectorAll(){return []},
    insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
  const meet=el();
  const env={assert:check,console,localStorage:storage,performance:{now:()=>0},setTimeout,clearTimeout,
    Image:class{decode(){return Promise.resolve()}set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
    document:{hidden:true,head:el(),createElement:el,querySelector:s=>s==='#s-meet'?meet:el(),querySelectorAll:()=>[]},
    window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){}};
  // 只装入内存页面与固定时钟。不替换寻路、战斗、死亡、奖励或写档函数。
  const setup='Date.now=()=>Date.UTC(2027,0,6,20,30);let seed=371;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);';
  if(configure)configure(env);
  const code=js.replace('/* party05-end */',()=>';(()=>{'+suit+'\nglobalThis.liveProbe=('+fn.toString()+')()})();');
  const script=new vm.Script('((Math,Number,Date,performance)=>{'+setup+code+'\n})(Math,Number,Date,performance)',{filename:path.basename(file)});
  script.runInNewContext(env,{timeout:300000});
  return env.liveProbe;
}

function createRole(){
  loadGame();SND_ON=false;LW=CSSW=844;LH=CSSH=390;
  sceneFiveMap=buildCity=paintLook=()=>{};
  const other=newChar('star','zhong','warrior','旧角色');
  other.lv=21;other.xp=413;other.qd.y1=1;other.ridgeV1={main:3,part:1,visits:{s01:1,s02:1,s03:1}};other.gold=137;
  assert.ok(addChar(other));
  const ch=outfit('T3','hunter',0);
  ch.sex='female';ch.name='巡山';ch.qd.q11=1;ch.pot=3;
  ch.keystone={dg:'ruins',lv:3,wk:weekKey(Date.now())};
  ch.khOrPity=KH_ORANGE_PITY;
  ch.qd.q12=1;ch.ridgeV1={main:12,part:1,last:{s:{id:'s10',x:285,y:188}},flags:{},visits:{s10:1}};
  lvLearn(ch);khMainBarRefresh(ch);
  assert.ok(addChar(ch));
  assert.ok(ksStart());assert.equal(CH.keystone.lv,2);
  assert.equal(ksRunBook().run.id,ch.id);
  assert.equal(khCheckImport(JSON.parse(khReadDisk())).chars[1].id,ch.id);
  // 模拟上一版在开本后被系统关闭，不能沿用任何上一版内存对象。
}

function play(){
  const names={ruins:'破碎广场',xiong:'沉灯渡',xuangong:'玄水宫门',tiangui:'冰川谷口',liubo:'残帆滩'};
  const read=()=>khCheckImport(JSON.parse(khReadDisk()));
  const loaded=()=>read().chars[1];
  const identity=c=>JSON.stringify([c.id,c.name,c.fac,c.cls,c.sex,c.lv,c.xp,c.eq,c.qd,c.ridgeV1]);
  const payout=c=>JSON.stringify([c.gold,c.kills,c.bag,c.khStash,c.khShards,c.khOrPity,c.ksBest,c.ksScore,c.ksWeekBest,c.keystone,c.q,c.qd]);
  const verifyOther=()=>{
    const c=SAVE.chars[0];
    assert.deepEqual([SAVE.chars.length,SAVE.cur,c.name,c.lv,c.xp,c.gold,c.ridgeV1.main,c.sex],[2,1,'旧角色',21,413,137,3,undefined]);
  };
  const old=loaded(),who=identity(old);
  loadGame();SND_ON=false;LW=CSSW=844;LH=CSSH=390;
  sceneFiveMap=buildCity=paintLook=()=>{};
  let modal;
  popup=(title,html,buttons)=>{modal={title,html,buttons};uiShow('pop')};
  const button=prefix=>{
    const b=modal.buttons.find(b=>b.t.startsWith(prefix));assert.ok(b,modal.title+' 缺少 '+prefix);return b.fn;
  };
  verifyOther();assert.equal(identity(CH),who);assert.ok(!CH.test&&ksOpen(CH));
  assert.equal(CH.ridgeV1.main,12);
  assert.equal(CH.keystone.lv,2);
  enterCity();assert.equal(loaded().keystone.lv,3,'旧版中断退层');
  assert.equal(ksRunBook().n,1);assert.ok(!ksRunBook().run);
  enterCity();assert.equal(loaded().keystone.lv,3,'中断补偿只能执行一次');
  socWorld();
  const meet=document.querySelector('#s-meet');
  function press(act,v=''){
    const key='data-ms-act="'+act+'" data-v="'+v+'"';
    const start=meet.innerHTML.indexOf(key);
    assert.ok(start>=0,'集合石缺少 '+key);
    assert.ok(!meet.innerHTML.slice(start,meet.innerHTML.indexOf('>',start)).includes('disabled'),key+' 被禁用');
    meet.onclick({target:{closest:()=>({dataset:{msAct:act,v:String(v)},disabled:false})}});
  }
  function start(id){
    assert.ok(Capital.active());Capital.service('dungeon');button('山海秘境')();
    assert.ok(meet.innerHTML.includes(ksDgN(id)),'集合石应显示本人的镇石');
    // 用集合石当前提供的选项逐个收旅人，后续重登沿用同一份名册。
    for(let n=0;n<4;n++){
      const seat=meet.innerHTML.match(/data-ms-act="ksseat" data-v="(\d+)"/);
      if(!seat)break;
      press('ksseat',seat[1]);press('kstab','visitors');
      const visitor=[...meet.innerHTML.matchAll(/data-ms-act="kssel" data-v="(v\d+)"[^>]*>[\s\S]*?<\/button>/g)].find(m=>!m[0].includes('已收'));
      assert.ok(visitor,'旅人名单缺少可入队的人选');
      press('kssel',visitor[1]);press('kspick');
    }
    assert.match(meet.innerHTML,/已集结 5\/5/);press('ksgo');
  }
  const roll=khOrangeRoll,rolls=[];
  khOrangeRoll=(ch,boss,ks,...rest)=>{
    if(ks){assert.ok(khOrangeEligible(ch,boss,true));rolls.push(boss)}
    return roll(ch,boss,ks,...rest);
  };
  const savedTeam=[];
  function checkMap(g,id,lv){
    assert.ok(khAtlas(g)&&g.tw?.bossGroups,'应直进新版秘境 '+id);
    assert.deepEqual([g.dgId,g.stage.n,g.ks.dg,g.ks.lv,g.ks.limit,g.ks.sup],[id,names[id],id,lv,720,0]);
    assert.ok(!g.ks.go&&!g.ks.paid&&!g.auto&&!g.tw.beaten.some(Boolean));
    assert.deepEqual(g.ks.aff,ksAffixes(lv));
    assert.equal(g.player.name,CH.name);assert.equal(g.player.cls,CH.cls);
    assert.equal(g.player.gear.eq.weapon,CH.eq.weapon);
    assert.deepEqual(g.party.map(roleOf),['tank','heal','dps','dps','dps']);
    if(!savedTeam.length)savedTeam.push(...g.party.map(u=>u.name));
    assert.deepEqual(g.party.map(u=>u.name),savedTeam);
    assert.equal(new Set([7,12,15].map(z=>g.tw.bossGroups[z])).size,3);
    for(const [z,n] of [[7,1],[12,3],[15,4]]){
      assert.ok(g.tw.packs[g.tw.bossGroups[z]].some(u=>u.mob===DUNGEON[id].stages[n].boss&&u.alive));
    }
  }
  for(const id of Object.keys(names)){
    rolls.length=0;
    const full=id==='liubo',failSave=id==='tiangui';
    if(id!=='ruins')CH.keystone={dg:id,lv:3,wk:weekKey(Date.now())};
    if(full)while(CH.bag.length<khBagCap(CH))assert.equal(addItem2(CH,CH.eq.feet),'bag');
    assert.ok(saveGame());
    const before=loaded(),score=ksScore(CH);
    start(id);
    const g=G,k=g.ks,q=g.tw;
    checkMap(g,id,3);
    assert.equal(loaded().keystone.lv,2,'开本只预扣一层');
    assert.equal(ksRunBook().run.dg,id);
    const bosses=[1,3,4].map(i=>DUNGEON[id].stages[i].boss),clears=[];
    let done=0,sup=0,tail=-1;
    khSetMode(2);assert.ok(g.auto&&!g.manual);
    for(let i=0;i<k.limit*3/TICK&&g.state!=='done';i++){
      tickG(g);twContext(g);
      for(const e of g.ev){
        if(e.k==='clear'){
          assert.ok(!clears.includes(e.boss)&&bosses.includes(e.boss),id+' 错发或重复上报首领');
          clears.push(e.boss);
          if(e.boss===bosses[2]){assert.equal(clears.length,3,'尾王先于前两王');tail=k.sup}
        }
        if(e.k==='ksSup')sup+=e.v;
        if(e.k==='ksDone'){
          assert.equal(clears.length,3);assert.equal(k.sup,KS_NEED);assert.ok(!g.pull);
          done++;
          if(failSave)localStorage.blocked=true;
        }
      }
      metaEvents();g.ev.length=0;
      if(g.state==='wipe'&&PEND){
        const show=PEND.fn;PEND=null;show();button('本区重来')();
      }
      if(!done)assert.ok(!k.paid&&!k.out);
    }
    assert.equal(g.state,'done',id+' 未完成，地点 '+g.stage.n+'，镇压 '+k.sup+'，首领 '+clears.length);
    assert.ok(k.done&&k.paid&&k.out&&g.result==='win');assert.equal(done,1);
    assert.equal(sup,KS_NEED);assert.ok(tail>=.8*KS_NEED&&tail<=KS_NEED,id+' 尾王时镇压 '+tail);
    assert.deepEqual(rolls,clears);assert.deepEqual(Object.keys(k.khOr),clears);
    assert.deepEqual(clears.slice().sort(),bosses.slice().sort());
    assert.ok(!CH.khLoot?.length,'秘境不可另发普通箱子');
    const out=k.out,reward=ITEM[out.item];
    assert.ok(reward&&reward.ks===id&&canUse(CH.cls,reward));
    assert.equal(reward.il,ksIl(ksLootLv(k.lv,!out.inTime)));
    assert.equal(out.inTime,out.time<=720);
    assert.equal(out.deaths,k.deaths);
    assert.equal(out.score0,score);assert.equal(out.score1,ksScore(CH));
    assert.ok(out.score1>score&&out.best&&out.learn);
    assert.equal(out.got,full?'hold':'bag');
    assert.ok(full?CH.khStash.some(r=>r.id===out.item):CH.bag.includes(out.item));
    assert.deepEqual(CH.keystone,out.key);
    assert.equal(out.key.lv,Math.max(KS_MIN,k.lv+out.up));
    assert.equal(CH.ksBest[id].lv,k.lv);assert.equal(CH.ksWeekBest.lv,k.lv);
    assert.ok(CH.gold>before.gold&&CH.kills>before.kills);
    assert.equal(identity(CH),who,'满级角色、装备与经验不变');
    if(id==='ruins'){
      assert.ok(CH.bag.includes(khOrangeId(CH.cls,0))&&CH.bag.includes(khOrangeComId(CH.cls)),'保底核心及通用橙装均应入包');
    }
    const once=payout(CH);
    for(const b of bosses)assert.equal(khOrangeKsClear(CH,g,b),null);
    assert.deepEqual(rolls,clears);
    assert.equal(ksPayNow(g),out);assert.equal(ksApply(CH,g),null);
    ksShowResult();
    if(failSave){
      assert.ok(!k.saved);assert.equal(loaded().ksScore,score);
      const retry=button('重试保存');localStorage.blocked=false;retry();retry();
    }
    assert.ok(k.saved);assert.equal(payout(CH),once);assert.equal(payout(loaded()),once);
    assert.ok(!ksRunBook().run,'结算存档成功后应移除本局断线标记');
    assert.match(modal.html,/镇压<\/small><b>100%/);assert.ok(modal.title.includes(ksDgN(id)));
    const home=button('回城'),next=button('下一把');
    if(full){home();next();home();assert.equal(payout(CH),once)}
    else{
      next();home();next();
      assert.ok(G&&G!==g);checkMap(G,out.key.dg,out.key.lv);
      assert.equal(ksPayNow(g),out);assert.equal(CH.ksScore,out.score1);
      assert.equal(CH.keystone.lv,Math.max(KS_MIN,out.key.lv-1));
      enterCity();
    }
    assert.ok(Capital.active());assert.ok(!ksRunBook().run);
    const paid=payout(CH);
    Journey.leave();loadGame();verifyOther();assert.equal(identity(CH),who);assert.equal(payout(CH),paid);
    assert.equal(loaded().qd.q12,1);
    const key=JSON.stringify(CH.keystone);
    enterDungeon(id);
    assert.ok(G&&G.dgId===id&&G.tk?.lite&&!G.ks&&G.tw.bossGroups&&khAtlas(G),'普通五人本没走同一张图，或混进了秘境规则 '+id);
    for(let t=0;t<30;t++){tickG(G);metaEvents();G.ev.length=0}
    enterCity();assert.ok(Capital.active());assert.equal(JSON.stringify(loaded().keystone),key);
    console.log(ksDgN(id),'3 层 · 三王各判一次 · 尾王镇压',tail/100+'%','结算',out.sup/100+'%',Math.round(out.time)+' 秒',out.got,failSave?'保存重试通过':'');
  }
  assert.equal(Object.keys(loaded().ksBest).length,5);
  console.log('正式五图实战通过 · 中断补偿、固定队、旧任务、装备、橙装、满包、重登、连续切图与普通副本隔离');
}

if(require.main===module){
  run(previous,createRole);
  run(current,play);
}else module.exports=run;

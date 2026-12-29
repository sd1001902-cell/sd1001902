'use strict';
// 用真实程序在内存中对照两种难度的掉落、穿戴、收藏和试穿，所有存档均为临时数据。
// 橙武封存和打开各跑一遍：封存时首领池里没有传说，也不能升阶。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');
const legend=require('./legend-switch.cjs');

function run(){
  loadGame();
  const ch=newChar('seal','human','mage','试装');
  ch.lv=LV_CAP;addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  const raids=DG_LIST.filter(id=>DUNGEON[id].raid);
  const bosses=raids.flatMap(id=>DUNGEON[id].stages.map(x=>x.boss));
  const book=khJournalIndex(ch,null,true),normalBook=khJournalIndex(ch,null);
  check.equal(bosses.length,24);
  const checked=new Set();
  function compare(id){
    const base=ITEM[id],hero=ITEM[khHeroItemId(id)];
    check.ok(!base.heroic&&hero.heroic&&hero.baseId===id,id);
    check.equal(khHeroItemId(hero.id),hero.id);
    if(checked.has(id))return;
    checked.add(id);
    check.equal(hero.il,base.il+4);
    check.ok(hero.n.includes('英雄')&&(khSealed(hero)||hero.source.includes('英雄')));
    for(const k of ['slot','q','at','wt','wspd','setTier','setCls','legend','effect','relic','look'])
      check.equal(hero[k],base[k],id+' '+k);
    for(const k of ['pow','sta','arm','wmin','wmax'])
      check.ok(base[k]?hero[k]>base[k]:!hero[k],id+' '+k);
    check.deepEqual(Object.keys(hero.green),Object.keys(base.green));
    for(const k in base.green)check.ok(hero.green[k]>base.green[k],id+' '+k);
    const cls=base.setCls||CLS_LIST.find(c=>canUse(c,base));
    check.ok(mayEquip({cls,lv:40},hero)&&!mayEquip({cls,lv:39},hero));
    if(KH_VANITY_SLOTS.includes(hero.slot))
      check.equal(WEAR.spec(hero.id,cls,ch.fac),WEAR.spec(id,cls,ch.fac));
    check.ok(!normalBook.sources[hero.id]);
  }
  for(const boss of bosses){
    check.ok(DROP[boss].every(i=>!ITEM[i.id].heroic));
    const normal=khLootInfo(boss,null,ch.cls),hero=khLootInfo(boss,null,ch.cls,true);
    check.deepEqual(hero.mounts,normal.mounts);
    for(const k of ['base','sets','rares','legends']){
      check.deepEqual(hero[k].map(r=>({...r,id:ITEM[r.id].baseId})),normal[k]);
      for(const row of normal[k]){
        compare(row.id);
        check.ok(book.sources[khHeroItemId(row.id)].some(r=>r.foe.boss===boss));
        check.ok(!book.sources[row.id]?.some(r=>r.foe.boss===boss));
      }
    }
    for(const n of [0,.5,.99999]){
      const a=khDrawLoot(boss,[ch],ch.cls,()=>n),b=khDrawLoot(boss,[ch],ch.cls,()=>n,true);
      check.deepEqual(b.picks.map(it=>it.baseId),a.picks.map(it=>it.id));
      check.equal(a.ride,b.ride);
      check.ok(b.picks.every(it=>it.heroic));
      if(!n){check.ok(b.picks.some(it=>it.khRare));check.equal(b.picks.some(it=>it.legend),KH_LEGEND_ON)}
    }
    check.deepEqual(khLootInfo(boss,null,ch.cls),normal);
  }
  for(const boss of Object.keys(KH_LOOT_RULE).filter(k=>!bosses.includes(k))){
    check.deepEqual(khLootInfo(boss,null,ch.cls,true),khLootInfo(boss,null,ch.cls));
    check.deepEqual(khDrawLoot(boss,null,ch.cls,()=>0,true),khDrawLoot(boss,null,ch.cls,()=>0));
  }
  const inParty=khJournalIndex(ch,{kind:'dungeon',dgId:raids[0],heroic:true,party:[ch]});
  const absent=inParty.sources[khHeroItemId(KH_LEGEND.warrior)]?.find(r=>r.foe.boss===bosses[0]);
  if(KH_LEGEND_ON)check.ok(absent.row.missing&&absent.row.p===0);else check.ok(!absent);
  for(const cls of CLS_LIST){
    let id=KH_LEGEND[cls];
    check.equal(book.sources[khHeroItemId(id)]?.length,KH_LEGEND_ON?24:undefined);
    for(const il of [53,55,57]){
      compare(id);
      check.equal(ITEM[id].il,il);
      const a=KH_ASCEND[id],b=KH_ASCEND[khHeroItemId(id)];
      if(il===57){check.ok(!a&&!b);break}
      check.equal(a.cost,il===53?4:8);
      check.deepEqual(b,{cost:a.cost,next:khHeroItemId(a.next)});id=a.next;
    }
  }
  for(const it of Object.values(ITEM).filter(it=>it.heroic&&!checked.has(it.baseId))){
    check.ok(it.baseId&&ITEM[it.baseId],it.id);compare(it.baseId);
  }
  check.equal(Object.values(ITEM).filter(it=>it.heroic).length,checked.size);
  for(const tier of KH_TIERS){
    const ids=bosses.map(boss=>khSetDrop(boss,ch.cls)).filter(id=>ITEM[id]?.setTier===tier);
    check.equal(ids.length,6);
    function wear(n){ids.forEach((id,i)=>ch.eq[ITEM[id].slot]=i<n?khHeroItemId(id):id);return charStats(ch)}
    const a=wear(0),mixed=wear(3);
    check.equal(khSetCount(ch,tier),6);
    for(const id of ids){
      const hero=khHeroItemId(id);
      check.equal(khSetInfo(ch,hero).next,6);
      check.equal(khSetInfo(ch,id).next,6);
      check.equal(khSetLoss(ch,hero),'');
    }
    const b=wear(6);
    for(const k of ['il','power','sta'])check.ok(a[k]<mixed[k]&&mixed[k]<b[k],k);
    check.deepEqual(a.flags,b.flags);
  }
  const trinket=Object.values(ITEM).find(it=>it.heroic&&it.khRare&&it.slot==='trinket');
  ch.eq.trinket=trinket.baseId;
  check.equal(khCanSlot(ch,trinket,'trinket2'),false);
  check.equal(khCanSlot(ch,trinket,'trinket'),true);
  const single=charStats(ch);
  ch.eq.trinket2=trinket.id;
  check.deepEqual(charStats(ch),single);
  delete ch.eq.trinket2;

  const id=khHeroItemId(KH_LEGEND.mage);
  ch.eq.weapon=id;ch.khShards=12;ch.khFits=[{eq:{weapon:id}}];
  khRemember(ch,id,{boss:bosses[0],roll:96});
  check.ok(khVanityCan(ch,'weapon',id)&&!khVanityCan(ch,'weapon',KH_LEGEND.mage));
  check.ok(khWishToggle(ch,id)&&!khWished(ch,KH_LEGEND.mage));
  const before=JSON.stringify(ch);
  check.equal(khAscend(ch,id,()=>false),false);
  check.equal(JSON.stringify(ch),before);
  if(!KH_LEGEND_ON){check.equal(khAscend(ch,id,()=>true),false);check.equal(JSON.stringify(ch),before,'封存时碎片和武器都不动')}
  else for(const il of [59,61]){
    const next=khAscend(ch,ch.eq.weapon,()=>true);
    check.equal(ITEM[next].il,il);
    check.equal(ch.khFits[0].eq.weapon,next);
    check.equal(charStats(ch).flags.khLegend,'mage');
    check.ok(khVanityCan(ch,'weapon',id)&&ch.khFinds[next]);
  }
  check.equal(ch.khShards,KH_LEGEND_ON?0:12);
  check.equal(khAscend(ch,ch.eq.weapon,()=>true),false);
  check.equal(ch.khFinds[id].roll,96);

  let html='';
  const list={querySelector:()=>null},root={isConnected:true,querySelectorAll:()=>[],querySelector:s=>s==='.jList'?list:null};
  const mode={};
  document.querySelector=s=>s==='#pbody .khJ'?root:s==='#pbody [data-khsetmode]'?mode:null;
  popup=(_,body)=>{html=body};
  const click=dataset=>root.onclick({target:{closest:()=>({dataset})}});
  ch.khHeroWeek={wk:weekKey(Date.now()),done:[bosses[0]]};
  const saved=JSON.stringify(ch);
  khCollectionPage(()=>{},'boss',raids[0],true);
  check.ok(html.includes('英雄十人团本')&&html.includes('本周已结算'));check.equal(html.includes('data-jdrop="'+id+'"'),KH_LEGEND_ON);
  click({jmode:'normal'});
  check.ok(html.includes('普通十人团本')&&!html.includes('本周已结算')&&!html.includes('data-jdrop="'+id+'"'));
  click({jtab:'wish'});
  check.equal(html.includes('英雄装等 57 → 59 → 61'),KH_LEGEND_ON);check.equal(html.includes('封存期间不掉落、不升阶'),!KH_LEGEND_ON);
  click({jtarget:bosses[0]});
  check.ok(html.includes('英雄十人团本'));
  const set=khSetDrop(bosses.find(b=>khSetDrop(b,'mage')),'mage',true);
  click({jdrop:set});click({jgo:'suit'});
  check.ok(html.includes(ITEM[set].n));
  mode.onclick();
  check.ok(html.includes(ITEM[ITEM[set].baseId].n)&&!html.includes(ITEM[set].n));
  check.equal(JSON.stringify(ch),saved,'图鉴不应修改角色或刷新周锁');
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 主程序');
for(const on of [false,true]){
  const script=new Script(legend(js,on).replace('/* party05-end */',()=>'('+run.toString()+')();'),{filename:file});
  const disk=new Map();
  script.runInNewContext({check:assert,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
    document:{head:{insertAdjacentHTML(){}},querySelector(){return {}},querySelectorAll(){return []}},
    localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}
  },{timeout:12000});
}
console.log('通过 · 24 名首领普通 / 英雄装备池、属性、原画、套装混穿、传说升阶、图鉴与周锁展示');

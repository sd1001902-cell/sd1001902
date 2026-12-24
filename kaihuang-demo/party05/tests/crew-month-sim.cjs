'use strict';
// node tests/crew-month-sim.cjs index.html 30 4319
// 最后追加 --no-orange 可让玩家只穿非橙装，伙伴仍按实际进度成长。
// 一名满级绿装冰法与九名普通旅人。内存时钟逐日推进，复用同一存档、战利品和周进度。
// 每天两趟完整五人本（第 3 天起改用本人的镇石），另尝试五次普通团本首领。
// 团本跳过小怪，按当前周进度逐个开怪，保留装备和熟练度，不把这条路径当作真人平均值。
process.env.TZ='Asia/Ho_Chi_Minh';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const [file='index.html',n='30',world='4319']=process.argv.slice(2);
const js=fs.readFileSync(file,'utf8').match(/<script>([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const clock={t:new Date(2026,11,25,19).getTime()},disk=new Map(),math=Object.create(Math);
let seed=Number(world);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,noOrange:process.argv.includes('--no-orange'),Math:math,days:+n,world:+world,clock,performance:{now:()=>0},
 Date:class extends Date{constructor(...a){super(...(a.length?a:[clock.t]))}static now(){return clock.t}},
 window:{addEventListener(){}},setInterval(){},setTimeout(){},clearTimeout(){},
 document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
 localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,String(v)),removeItem:k=>disk.delete(k)}};
function play(){
  loadGame();SND_ON=false;
  const player=newChar('seal','human','mage','寒星');
  player.lv=LV_CAP;player.qd.q11=1;
  for(const branch of botTrees('mage',1))for(const talent of TREE.mage[branch].t){
    for(let n=0;n<talent.max;n++)if(!talAdd(player,talent.id))break;
  }
  assert(khMainSet(player,1));player.eq=khGuildStarter({c:player.cls},40);addChar(player);socWorld();
  const nine=['warrior0','paladin0','priest0','priest1','hunter0','rogue1','mage0','warrior1','hunter2'].map((key,i)=>{
    const c=key.slice(0,-1),sp=+key.slice(-1);
    return {...crewPerson('远行'+world+'甲乙丙丁戊己庚辛壬'[i],c),sp};
  });
  const raid=[...nine.slice(0,4),null,...nine.slice(4)];
  CH.meetStone={'10_0':raid,pick10:0,pick5:0,pickKS:0};
  const runs={normal:0,ks:0,timed:0,wipes:0,attempts:0,kills:0},seen=new Set();
  let best=0,day=0,firstOrange=0;
  function equipDrops(){
    G=null;
    const held=noOrange?CH.bag.filter(id=>ITEM[id].q===4):[];
    if(held.length)CH.bag=CH.bag.filter(id=>ITEM[id].q!==4);
    equipBest(CH);
    if(noOrange){
      CH.bag.push(...held);
      assert(!khOrActive(CH)&&!khOrActive(CH,true));
    }else for(const id of [khOrangeId(CH.cls,1),khOrangeComId(CH.cls)]){
      const bi=CH.bag.indexOf(id);
      if(bi>=0)equip(CH,bi);
    }
    if(!firstOrange&&khOrActive(CH))firstOrange=day;
    sellJunk(CH);
    for(let i=CH.bag.length-1;i>=0&&CH.bag.length>32;i--){
      const it=ITEM[CH.bag[i]];
      if(!it.setTier&&it.q<4&&!isUp(CH,it.id))sellAt(CH,i,true);
    }
  }
  function loot(boss,last){
    khQueueLoot(boss,last);
    const q=CH.khLoot?.[0];if(!q)return;
    for(const r of q.rolls){
      if(!r.decided){
        khRecheckNeeds(CH,q,r);
        const it=ITEM[r.id],need=khCanNeed(CH,it)&&(isUp(CH,r.id)||it.setTier&&!hasItem(CH,r.id));
        assert(khDecideRoll(CH,r,need?'need':'pass'));
      }
      if(r.won)assert(khClaimRoll(CH,r,CH.bag.length<khBagCap(CH)?'bag':'hold'));
      else if(r.win>=0&&khRollUpgrade(CH,q,r,r.rolls[r.win]))assert(khGuildGrant(CH,q,r,r.rolls[r.win],false));
      q.index++;
    }
    if(q.rolls[0].teamMount)khAwardWing(CH,q.rolls[0].teamMount,'pass');
    CH.khLoot.shift();delete CH.khLoot;
  }
  function five(group){
    const team=[nine[group],nine[2+group],null,nine[4+(day*4+group*2)%5],nine[4+(day*4+group*2+1)%5]];
    CH.meetStone['5_0']=team;CH.meetStone.ks_0=team;
    if(day>2)ksEnsure(CH);
    const key=day>2?CH.keystone:null,id=key?.dg||'tiangui';
    const g=G=newDungeon(charStats(CH),id,world+day*97+group,{auto:true,...(key?{ks:{lv:key.lv,own:true}}:{})});
    g.bar=CH.bar;assert(meetApply(g));const K=g.ks;
    for(let i=0;i<400000&&!g.result;i++){
      tickG(g);
      for(const e of g.ev)if(e.k==='clear'&&e.boss){
        if(K)khOrangeKsClear(CH,g,e.boss);else loot(e.boss,!!e.last);
      }
      if(g.state==='wipe'){runs.wipes++;retryStage(g)}
      g.ev.length=0;
      if((K?ksTime(g):g.t)>(K?K.limit*3:1200))break;
    }
    if(!K){if(g.result==='win'){ksAfterNormal(CH,g);runs.normal++}}
    else if(K.res){
      const result=ksApply(CH,g);runs.ks++;
      if(result.inTime){runs.timed++;best=Math.max(best,K.lv)}
    }else ksAbandon(CH,g);
    equipDrops();
  }
  function attempt(dg,boss){
    const order=raidBosses(dg);
    const g=G=newDungeon(charStats(CH),dg,world+10000+runs.attempts++,{from:0,done:order.slice(0,order.indexOf(boss))});
    assert(meetApply(g));const b=g.bossU.find(u=>u.mob===boss),p=g.player;
    for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45});
    g.region=g.map.regions.find(r=>r.id===b.arena.reg)||g.region;
    p.target=b.id;g.input.pull=1;
    for(let i=0;i<60&&!b.combat;i++){tickG(g);crewEvents(g);g.ev.length=0}
    assert(b.combat,boss);
    while(g.t-b.combatT<540&&g.state==='play'&&b.alive){
      if(p.alive&&b.combat){
        if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
        botAI(g,p,TICK);
        if(g.night&&g.tick%30===0)g.input.press.push(0);
        if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(boss!=='nt_dragon'||g.night?.stage===1&&b.hp>b.hpMax*.86||g.night?.stage===4))g.input.press.push(SK_SLOTS);
        g.input.mx=p.mx;g.input.my=p.my;
      }
      tickG(g);if(g.ev.length&&b.alive&&g.state==='play')crewEvents(g);g.ev.length=0;
    }
    crewRaidFinish(g,!b.alive,boss);
    if(!b.alive){runs.kills++;seen.add(boss);loot(boss,order.at(-1)===boss)}
    equipDrops();
  }
  function snapshot(){
    const bots=nine.map(m=>khGuildOutfit(m,40));
    const counts=bots.map((kit,i)=>khSuitCounts({eq:kit.eq,cls:nine[i].c,lv:40}));
    const stat=charStats(CH);
    console.log(JSON.stringify({world,noOrange,day,runs,player:stat.il,orange:!!khOrActive(CH),firstOrange,playerSets:khSuitCounts(CH),best,
      mean:+(bots.reduce((s,k)=>s+k.il,0)/9).toFixed(1),cores:bots.filter(k=>khCrewProgress(k).core).length,
      common:bots.filter(k=>khCrewProgress(k).common).length,four:counts.filter(c=>khSuitRank(c,4)).length,
      six:counts.filter(c=>khSuitRank(c,6)).length,unique:seen.size,clear:KH_CREW_RAIDS.map(d=>raidBosses(d).filter(id=>seen.has(id)).length)}));
  }
  snapshot();
  for(day=1;day<=days;day++){
    if(day>1)clock.t+=86400000;
    ksSync(CH);
    if(CH.ksChest){const slot=KS_CHEST_SLOTS.slice().sort((a,b)=>ITEM[CH.eq[a]].il-ITEM[CH.eq[b]].il)[0];ksChestOpen(CH,slot);equipDrops()}
    for(let j=0;j<2;j++)five(j);
    for(let j=0;j<5;j++){
      const dg=KH_CREW_RAIDS.find(id=>!dgWhy(id));if(!dg)break;
      attempt(dg,DUNGEON[dg].stages[raidFrom(CH,dg)].boss);
    }
    assert(saveGame());khCheckImport(JSON.parse(khReadDisk()));loadGame();snapshot();
  }
}
new vm.Script('(function(Math,Set,Map,Array,Object,String,Number,Date,JSON){'+js.replace('/* party05-end */',()=>';('+play.toString()+')();')+'\n})(Math,Set,Map,Array,Object,String,Number,Date,JSON)',{filename:file}).runInNewContext(env);

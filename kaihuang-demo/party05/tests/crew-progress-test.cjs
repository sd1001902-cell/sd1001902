'use strict';
process.env.TZ='UTC';
// node tests/crew-progress-test.cjs index.html。只用内存存档和假时钟。
const {readFileSync}=require('node:fs');
const meetOpen=require('./meet-fill.cjs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);let seed=4111;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const clock={now:new Date(2027,0,6,20,30).getTime()};      // 周三晚上八点半
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},textContent:'',innerHTML:'',
  insertBefore(){},appendChild(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const document={hidden:true,head:{appendChild(){},insertAdjacentHTML(){}},createElement:()=>el(),querySelector:()=>el(),querySelectorAll(){return []}};
const env={check:assert,console,Math:math,localStorage,clock,out:(...a)=>console.log(...a),performance:{now:()=>0},
  Date:class extends Date{constructor(...args){super(...(args.length?args:[clock.now]))}static now(){return clock.now}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},document};
const run=(fn,script=js)=>new Script(script.replace('/* party05-end */',()=>'('+fn.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
run(function growth(){
  loadGame();
  const ch=newChar('star','zhong','mage','长河');ch.lv=LV_CAP;ch.qd.q11=1;addChar(ch);
  const W=socWorld(),t=clock.now;
  function gear(p,layer){
    const eq={},who={cls:p.c,lv:40,eq};
    const items=Object.values(KS_BASE).flat().map(id=>ITEM[ksItemId(id,layer)]);
    for(const slot of SLOTS){
      const it=items.filter(it=>khCanSlot(who,it,slot)).sort((a,b)=>itemScore(b,who)-itemScore(a,who))[0];
      check.ok(it,slot);eq[slot]=it.id;
    }
    check.equal(khGuildIl(eq),ksIl(layer));
    return {lv:40,eq,log:[]};
  }
  const p={c:'mage',n:'寒梅',r:'zhong',f:'star'};
  const key=khCrewKey(p.n,p.c,p.r);
  const u={kind:'bot',name:p.n,cls:p.c,race:p.r,fac:p.f,lv:40,tree:2,flags:{khBranch:3},
    role:'dps',alive:true,hp:400,hpMax:800,crit:.1,armor:.2};
  // 手气固定成第 15 个首领到手、碎片管够，这里只查条件和间隔。节奏本身在 crew-pace-test.cjs。
  khCrewLuck=()=>({first:15,shard:9});
  let k=gear(p,4);
  u.gear={eq:k.eq};
  const boss=ksLastBoss('tiangui');check.equal(KH_LOOT_RULE[boss].kind,'partyEnd');
  for(let i=0;i<4;i++)k=khCrewAdvance(p,k,{boss,t});
  check.equal(khCrewProgress(k).core,0);
  k=khCrewAdvance(p,k,{layer:3,timed:true,improved:false,t});
  check.equal(khCrewProgress(k).core,1);
  k=khCrewAdvance(p,k,{layer:4,timed:true,improved:false,solo:true,t});
  check.equal(k.path.dry,1);
  for(let i=0;i<4;i++)k=khCrewAdvance(p,k,{layer:3,timed:false,improved:false,t});
  check.equal(k.path.dry,3);
  check.equal(k.path.best,4);
  k=khCrewAdvance(p,k,{layer:7,timed:false,improved:true,t});
  check.equal(k.path.dry,0);
  const bosses=socBosses('night');
  k=gear(p,15);
  for(let j=0;j<5;j++)k=khCrewAdvance(p,k,{boss,t});
  check.equal(khCrewProgress(k).core,1);
  for(const id of [...bosses.slice(0,3),bosses[1]])k=khCrewAdvance(p,k,{boss:id,t});
  check.equal(k.log.length,0);
  k=khCrewAdvance(p,k,{boss:bosses[3],t,heroic:true});
  check.equal(k.log[0].by,'pity');
  check.ok(bosses.slice(0,4).includes(k.log[0].boss)&&!ITEM[k.log[0].id].heroic);
  for(const id of bosses)k=khCrewAdvance(p,k,{boss:id,t});
  check.equal(k.log.length,1);
  check.equal(khCrewProgress(k).common,1);
  for(const id of bosses)k=khCrewAdvance(p,k,{boss:id,t:t+7*864e5});
  check.equal(k.log.length,2);
  check.notEqual(k.log[0].id,k.log[1].id);
  for(const id of socBosses('tianqing'))k=khCrewAdvance(p,k,{boss:id,t:t+7*864e5});
  check.equal(khCrewProgress(k).core,2);
  for(const id of socBosses('youdu'))k=khCrewAdvance(p,k,{boss:id,heroic:true,t:t+7*864e5});
  check.equal(khCrewProgress(k).core,2,'升三阶要隔两周');
  const week=n=>{k=khCrewAdvance(p,k,{layer:2,timed:true,improved:true,t:t+n*7*864e5});const r=khCrewProgress(k);return r.core+'-'+r.common};
  check.equal(week(2),'2-1');check.equal(week(3),'3-1');check.equal(week(3),'3-1');check.equal(week(4),'3-2');
  k=khCrewAdvance(p,k,{layer:15,timed:true,improved:true,t:t+5*7*864e5});
  check.equal(khCrewProgress(k).common,2);
  k=khCrewAdvance(p,k,{layer:15,timed:true,improved:true,t:t+6*7*864e5});
  check.equal(khCrewProgress(k).common,3);
  (ch.khCrewGear||={})[key]=k;
  khGuildBind(u);
  check.equal(u.flags.khOrange,'mage2');check.equal(u.flags.khOrT,3);
  check.equal(u.flags.khOrCom,'mage');check.equal(u.flags.khOrComT,3);
  u.tree=1;u.flags.khBranch=2;khGuildBind(u,true);
  check.equal(u.flags.khOrange,'mage1');check.equal(u.flags.khOrCom,'mage');
  check.ok(khBotOrangeTag({...p,...k,sp:1},40).includes(ITEM[khOrangeComId('mage')].n));
  check.ok(!khBotOrangeTag({...p,...k,sp:1},39));
  check.equal(khBotOrangeTag({self:true}),'');
  // 已有 T2 六件，T3 单件不应拆套。随四、六件成型重排，保留所有旧套装。
  const base=gear(p,8),parts=KH_CREW_PIECES;
  for(const slot of parts)base.eq[slot]='set2_mage_'+slot;
  k=base;
  for(const [i,slot] of parts.entries()){
    const it=ITEM['set3_mage_'+slot],profile={p,kit:k,lv:40};
    const v=khBotImprovement(profile,it,'dps',1);
    check.ok(v);
    const choice=khBotIntent({guildRole:'dps',khTi:1},profile,it);
    if(i===0)check.equal(choice,'greed');
    k=khNextKit(p,k,v.eq,{id:it.id,slot,old:v.old,boss:it.from,t,by:'roll'});
    if(i===0)check.equal(khSuitCounts({eq:k.eq,lv:40,cls:p.c})[2],6);
    if(i===3)check.equal(khSuitCounts({eq:k.eq,lv:40,cls:p.c})[3],4);
    check.equal(khBotImprovement({p,kit:k,lv:40},it,'dps',1),null);
  }
  check.equal(khSuitCounts({eq:k.eq,lv:40,cls:p.c})[3],6);
  for(const slot of parts)check.ok(k.reserve.includes('set2_mage_'+slot));
  // 真实贪婪分装及写盘。玩家选择需求时不截走，放弃后才进伙伴备用栏。
  const earned=ch.khCrewGear[key].path;
  ch.khCrewGear[key]=base;
  const id='set3_mage_hands',item=ITEM[id],claim=()=>{
    const bot={me:0,cls:p.c,race:p.r,n:p.n,khBot:-1,khTi:1,khLv:40,guildRole:'dps',v:0,dice:[]};
    bot.choice=khBotIntent(bot,{p,lv:40,kit:base},item);
    check.equal(bot.choice,'greed');
    return {id,boss:item.from,kills:1,rolls:[bot,{n:ch.name,cls:ch.cls,me:1,choice:'',v:0,dice:[]}],win:-1,won:false};
  };
  const firstRoll=claim();
  check.ok(khDecideRoll(ch,firstRoll,'need',()=>.5));check.ok(firstRoll.won);
  const row=claim(),box={boss:item.from,index:0,rolls:[row]};
  ch.khLoot=[box];check.ok(khDecideRoll(ch,row,'pass',()=>.7));
  check.ok(khGuildGrant(ch,box,row,row.rolls[0],false));
  check.ok(row.khStored&&ch.khCrewGear[key].reserve.includes(id));
  check.equal(ch.khCrewGear[key].eq.hands,'set2_mage_hands');
  check.ok(!khGuildGrant(ch,box,row,row.rolls[0],false));
  check.match(khLootOutcome(row),/备用/);
  khCheckImport(JSON.parse(khReadDisk()));
  delete ch.khLoot;
  const other=khCrewDress(p,k,'dps',0);
  check.equal(khGuildIl(other),khGuildIl(k.eq));
  k.path=earned;
  ch.khCrewGear[key]=k;
  const copy=JSON.parse(khSerialize(SAVE));
  khCheckImport(copy,true);
  const saved=copy.chars[copy.cur].khCrewGear[key];
  check.deepEqual(saved.reserve,k.reserve);check.deepEqual(saved.path,k.path);
  for(const patch of [v=>v.path.best=21,v=>v.path.dry=4,v=>v.path.normal=-1,v=>v.path.common=4,
      v=>v.path={core:2},v=>v.path={common:1},v=>v.path.best=12,v=>v.path={normal:0xffff00,core:3},
      v=>v.reserve.push(v.reserve[0]),v=>v.reserve.push('set3_rogue_chest'),v=>v.path.kills=0]){
    const bad=JSON.parse(JSON.stringify(copy));patch(bad.chars[bad.cur].khCrewGear[key]);check.throws(()=>khCheckImport(bad),/伙伴/);
  }
  out('通过 · 备用套装混搭、补缺周锁、双橙三阶、跨系、精简回读和非法字段');
  // 控制全员装等和周进度，使用真实自动组队、战斗、分装及战报。
  const g=guildNew(ch,'同行会',0,0),a=khAutoState(g);
  const pool=ksOnline(W,t).map(x=>x.p);
  for(const role of ['tank','tank','heal','heal','dps','dps','dps','dps','dps','dps']){
    const mate=pool.find(v=>!khGuildOwn(ch,v)&&khChatSpec(v,role)>=0);
    check.ok(mate);check.ok(khInviteAccept(ch,mate.i));
    mate.skill=.99;mate.kit=gear(mate,10);
  }
  a.cleared=KH_CREW_RAIDS.flatMap(id=>socBosses(id));
  a.week={wk:weekKey(t),done:a.cleared.slice()};
  a.first=true;a.five=false;a.heroic=true;
  check.ok(!khAutoPlan(W,g,t).heroic,'54 未达到出团线');
  for(const m of g.mem){const v=W.P[m.i];v.kit=gear(v,15)}
  a.heroic=false;
  check.ok(!khAutoPlan(W,g,t).heroic);
  a.heroic=true;a.first=false;
  check.ok(!khAutoPlan(W,g,t).heroic,'会长保留英雄首杀');
  a.first=true;
  const q=khAutoPlan(W,g,t);
  check.ok(q.heroic);
  check.equal(q.dg,'youdu');check.equal(q.team.length,10);
  const normal=a.week.done.slice();
  const baseBag=JSON.stringify([ch.bag,ch.khShards,ch.khHeroWeek]);
  const first=socBosses(q.dg)[0];
  khAutoLock(q.team[0].p,first,t,true);
  check.ok(khAutoRun(W,g,t,q,true));
  const r=a.reports[0],won=r.fights.filter(f=>f.win);
  check.ok(r.heroic);check.ok(won.length>0,JSON.stringify(r.fights[0]));
  check.deepEqual(a.week.done,normal);
  check.deepEqual(a.heroWeek.done,won.map(f=>f.boss));
  check.equal(q.team[0].p.kit.path?.heroic&1,0,'当周已打成员不能重复结算');
  check.ok(q.team[1].p.kit.path.heroic&1);
  check.ok(!khAutoRun(W,g,t,q,true));
  for(const f of won)for(const x of f.loot)check.ok(x.why==='本周套装补缺'?!ITEM[x.id].heroic:ITEM[x.id].heroic,x.id);
  check.ok(won[0].loot.some(x=>ITEM[x.id]?.heroic));
  check.equal(JSON.stringify([ch.bag,ch.khShards,ch.khHeroWeek]),baseBag);
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
  out('通过 · 出团开关、首杀保护、英雄实战与周锁、英雄奖励、会长进度隔离，击杀 '+won.length+' 王');
});
// 仅在内存里公开集合石方法，检查界面展示、选人和查看候选不改装备档。
run(function journey(){
  loadGame();
  const ch=newChar('star','zhong','mage','清霜');ch.lv=40;ch.qd.q11=1;addChar(ch);socWorld();ksEnsure(ch);
  const q={drafts:{},preferred:{},faces:new Map(),paint:[],heroic:false};
  MEET.roster(q,'youdu',0);
  raidFrom(ch,'youdu',false); // 先建本周进度，再检查预览
  const hi={...q.pool.find(m=>m.raidTier===2&&m.c==='mage'),x:.75,sp:0};
  const lo={...hi,n:'素衣',raidTier:undefined};
  // 英雄自动补位给相同职业的治疗配互补主修；原队、候选和手动搭配不动。
  for(const sp of [0,1])for(const heroic of [true,false]){
    const first={...q.pool.find(m=>m.c==='priest'&&m.raidTier===2),sp};
    const second={...first,n:'新雨'};
    const group={...q,heroic,S:[{r:'heal',i:0},{r:'heal',i:1}],B:[first,null],pool:[second]};
    MEET.fill(group);
    check.equal(group.B[0],first);check.equal(first.sp,sp);
    check.equal(group.B[1].sp,heroic?1-sp:sp);check.equal(second.sp,sp);
    group.B[1]=second;MEET.fill(group);
    check.equal(group.B[1],second);check.equal(second.sp,sp);
  }
  const before=khSerialize(SAVE);
  const group={...q,pool:[lo,hi],S:[{r:'dps',i:0}],B:[null]};
  MEET.fill(group);check.equal(group.B[0].n,hi.n);
  q.pick=hi;q.slot=-1;q.modal='journey';
  check.match(MEET.dossier(q),/data-v="journey"/);
  const page=MEET.overlay(q);
  check.match(page,/装等 5/);check.match(page,/当前配装/);check.match(page,/本周补缺/);
  check.doesNotMatch(page,/NaN|undefined/);
  check.match(MEET.journey(q,lo,true),/kscancel/);
  check.match(MEET.ksDossier({...q,kind:'ks',K:group},{m:hi,j:0}),/ksjourney/);
  check.equal(khSerialize(SAVE),before);
  const key=khCrewKey(hi.n,hi.c,hi.r);
  (ch.khCrewGear||={})[key]={eq:hi.eq,lv:40,log:[],path:{normal:0xffffff,heroic:255,best:15,core:2,common:3,runs:11,dry:3}};
  ch.crewMem={[hi.n]:{n:'<invalid>'}};
  const rich=MEET.overlay(q);
  check.match(rich,/通关 11 次/);check.match(rich,/15 层/);check.match(rich,/3阶/);check.match(rich,/连续未提升 3\/3/);
  check.doesNotMatch(rich,/<invalid>|NaN|undefined/);
  const crew={name:lo.n,cls:lo.c,race:lo.r,lv:40,kind:'bot',tree:0,role:'dps'};
  const g={party:[crew],ks:{dg:KS_DG[0],lv:10,res:{up:1}}};
  check.deepEqual([ksCrewChance(false),ksCrewChance(true,1),ksCrewChance(true,2),ksCrewChance(true,3)],[.4,.75,.85,1]);
  for(let i=0;i<3;i++)check.equal(ksCrewDrops(ch,g,10,true,()=>.99).length,0);
  const loot=ksCrewDrops(ch,g,10,true,()=>.99);
  check.equal(loot.length,1);check.ok(loot[0].pity);
  check.equal(ch.khCrewGear[khCrewKey(lo.n,lo.c,lo.r)].path.dry,0);
  const M={cores:[{s:1,x:190,y:0,r:12,t:2},{s:1,x:0,y:200,r:12,t:4}],breath:[]};
  const B={x:0,y:0,id:1},u={x:80,y:0,r:14};
  check.equal(m7CoreAim(M,B,u).q,M.cores[0]);
  M.breath.push({s:1,x:0,y:0,r:220,a:0,half:.4,t:1});
  check.equal(m7CoreAim(M,B,u).q,M.cores[1]);
  M.breath[0].t=3;
  check.equal(m7CoreAim(M,B,u).q,M.cores[0],'晚于火核爆炸的吐息不能当成已处理');
  check.ok(!khTrainRun(0,.5,'chat',()=>.999,40).win);
  check.equal(khTrainRun(20,.9,'vet',()=>0,58).layer,16);
  out('通过 · 团本与秘境成长页、自动补位、秘境保底、自主训练、火核转向');
},js.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill,dossier,ksDossier,journey,overlay')));

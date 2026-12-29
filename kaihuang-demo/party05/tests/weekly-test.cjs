'use strict';
// node tests/weekly-test.cjs [index.html]，仅用于本地可信的 05 版构建。
// 只跳过画布烘焙、教程及首领战斗过程。进本、清场事件、结算、存读档均走同一份游戏代码。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function trial(){
  const raids=['youdu','tianqing','night'];
  const last=['t_taotie','tq_gonggong','nt_dragon'];
  const closed='本周打完了 · 周一重置';
  const monday=new Date(2027,0,4).getTime();
  sceneRaidMap=()=>{};localStorage.setItem('kh_party05_tut_night',NT_GUIDE);
  loadGame();
  check.deepEqual(DG_LIST.filter(id=>DUNGEON[id].raid),raids);
  function hero(lv){
    G=null;
    CH=newChar('seal','human','mage','周进度');
    CH.lv=lv;
    CH.qd.q11=1;
    SAVE.chars=[CH];SAVE.cur=0;
  }
  function blocked(id,reason){
    check.equal(dgWhy(id),reason,id+' 入口提示');
    check.equal(khLetterAllowed(id,Date.now()),false,id+' 仍可被邀请');
    const active=G;
    FX.toast=null;
    enterDungeon(id);
    check.ok(G===active,id+' 绕过限制进本');
    check.equal(FX.toast?.s,reason,id+' 拦截提示');
  }
  function enter(id,done){
    const all=raidBosses(id),next=all.find(b=>!done.includes(b));
    check.equal(dgWhy(id),'',id+' 应可进本');
    check.ok(khLetterAllowed(id,Date.now()),id+' 可以赴约');
    check.equal(raidFrom(CH,id),DUNGEON[id].stages.findIndex(s=>s.boss===next),id+' 续打位置');
    check.ok(raidTag(id).endsWith(done.length+'/8'),id+' 进度显示');
    const old=G;
    enterDungeon(id);
    check.ok(G!==old&&G.raid&&G.big&&G.dgId===id,id+' 未进入十人地图');
    check.deepEqual([G.tanks.length,G.heals.length,G.party.length],[2,2,10],id+' 队伍');
    check.deepEqual(G.bossU.map(b=>b.mob),all.filter(b=>!done.includes(b)),id+' 剩余首领');
    for(const r of G.map.regions){
      const clear=G.map.arenas.filter(a=>a.reg===r.id).every(a=>done.includes(a.boss));
      check.equal(!!G.gates[r.id],clear,id+' 区域门 '+r.id);
      // 新版未通关的首领各自保留守卫队。已撤离的旧队员虽还在场景对象中，不能算活怪。
      const packs=(G.landForces?.post||G.map.packs).filter(p=>p.reg===r.id&&!p.side);
      if(G.landForces)for(const p of packs)check.ok(!done.includes(p.forceEnd)&&p.team.length===p.mobs.length);
      check.ok(!G.units.some(u=>u.pk?.side),id+" 进本时不应自动激活支线");
      const hidden=id==='night'&&r.id===4&&!clear&&!done.includes('nt_witch')?1:0;
      if(hidden)check.equal(G.ntLife.shade.mob,'nt_shade','女巫存活，王宫暗哨应隐藏');
      const expected=clear?0:packs.reduce((n,p)=>n+p.mobs.length,0)-hidden;
      check.equal(G.units.filter(u=>u.pk?.reg===r.id&&u.alive).length,expected,id+' 区域小怪 '+r.id);
    }
    if(id==='night'){
      if(done.length===2&&done.includes('nt_gargoyle')&&done.includes('nt_wolf')){
        check.equal(G.region.id,1,'双翼未动时应停在前庭');
        check.deepEqual(G.bossU.filter(b=>ntUnlocked(G,b)).map(b=>b.mob),['nt_count','nt_rider'],'双翼可以任选');
        for(const to of [2,3])check.ok(ntFirstGate(G,1,to),'两翼入口均开放');
        check.equal(ntFirstGate(G,1,4),null,'王宫入口仍关闭');
      }else check.equal(G.region.id,G.bossU[0].arena.reg,'永夜王庭续打区域');
      check.ok(ntUnlocked(G,G.bossU[0]),'永夜王庭无法开打当前首领');
    }
  }

  // 从首领倒下的地图状态开始，下一次副本心跳应产生唯一的清场事件。
  function clearFirst(boss,final){
    const unit=G.bossU[0];
    unit.hp=0;unit.alive=false;
    dungeonTick(G,TICK);
    const clear=G.ev.filter(e=>e.k==='clear');
    check.equal(clear.length,1,boss+' 清场事件');
    check.equal(clear[0].boss,boss);
    check.equal(!!clear[0].last,final,boss+' 尾王标识');
    metaEvents();
    check.ok(G.khCredited?.[boss],boss+' 未结算清场事件');
  }

  // 使用实际可穿的 14 件装备。头部只差一点，面板平均装等刚好在门槛两侧。
  function outfit(tier,below){
    CH.eq={};
    for(const slot of ['weapon','head','shoulder','chest','hands','legs','feet']){
      CH.eq[slot]='set'+tier+'_mage_'+slot;
    }
    if(below)CH.eq.head=tier===1?'r0_head':'q3_head';
    Object.assign(CH.eq,tier===1?{
      neck:'k6_tg_dashe_neck_0',back:'k6_tg_longchi_back_0',wrist:'k6_tg_dashe_wrist_0',
      ring:'tg1_ring',ring2:'r0_ring',trinket:'rare6_tg_jiufeng',trinket2:'r0_trk'
    }:{
      neck:'k6_t_taotie_neck_0',back:'k6_t_yong_back_0',wrist:'k6_t_yong_wrist_0',
      ring:'r4_ring',ring2:'q1_ring',trinket:'r4_trk',trinket2:'q2_trk'
    });
    for(const s of SLOTS)check.ok(khCanSlot(CH,ITEM[CH.eq[s]],s),s+' 装备样本无效');
  }
  for(const [i,id] of raids.entries()){
    const bosses=raidBosses(id);
    check.equal(bosses.length,8);
    check.equal(bosses.at(-1),last[i]);
    hero(39);
    if(i)CH.dg[last[i-1]]=1;
    blocked(id,'40 级开放');
    if(!i)continue;
    CH.lv=40;
    check.ok(charStats(CH).il<45);
    enter(id,[]); // 仅有累计尾王击杀，当前周没有进度。
    hero(40);
    const il=i===1?45:50;
    const previous=last[i-1];
    CH.dg[raidBosses(raids[i-1])[0]]=1; // 前一个团本的非尾王不能替代尾王。
    outfit(i,true);
    check.equal(charStats(CH).il,il-.1);
    blocked(id,'打倒'+MOB[previous].n.split(' · ').pop()+'或装等 '+il);
    outfit(i,false);
    check.equal(charStats(CH).il,il);
    check.ok(!CH.dg[previous]);
    enter(id,[]); // 无前置尾王击杀，装等恰好达标。
  }

  // 同一名角色用初装依次解锁三个团本，保留其他团本进度。每个首领结算后读档重进。
  hero(40);
  check.ok(charStats(CH).il<45&&!CH.raid);
  const completed=[];
  for(const [i,id] of raids.entries()){
    const bosses=raidBosses(id);
    for(const [j,boss] of bosses.entries()){
      if(i)check.ok(CH.dg[last[i-1]]===1&&charStats(CH).il<45,'仅凭前置击杀入场');
      enter(id,bosses.slice(0,j));
      check.equal(CH.raid.wk,20261228,'周一日期应跨年');
      check.deepEqual(CH.raid.done,completed);
      if(j){
        // 新建的副本没有上一局的内存标记，重复清场仍应由周记录兜底。
        khQueueLoot(bosses[j-1],false);
        check.equal(CH.dg[bosses[j-1]],1,'读档后重复结算 '+bosses[j-1]);
        check.equal(CH.khLoot.length,completed.length,'读档后重复发奖');
      }
      clearFirst(boss,j===7);
      khQueueLoot(boss,j===7);
      completed.push(boss);
      check.equal(CH.khLoot.length,completed.length,boss+' 同局重复发奖');
      check.equal(CH.dg[boss],1,boss+' 累计击杀');
      check.deepEqual(CH.raid.done,completed,boss+' 周进度');
      check.equal(CH.khLoot.at(-1).boss,boss);
      const saved=CH;
      loadGame();
      check.ok(CH!==saved,'未读回本次结算的存档');
      check.deepEqual(CH.raid.done,completed,boss+' 读档丢失进度');
      check.equal(CH.dg[boss],1);
      check.equal(CH.khLoot.length,completed.length,boss+' 战利品保存');
      check.equal(khLetterAllowed(id,Date.now(),boss),false,boss+' 已结算却能再被邀请');
    }
    check.equal(raidFrom(CH,id),-1);
    check.ok(raidTag(id).endsWith('8/8'));
    blocked(id,closed);
  }
  // 本地周日最后一毫秒仍锁定。下周只清周记录，前置尾王击杀、待分配装备保留。
  check.equal(Date.now(),monday-1);
  for(const id of raids)blocked(id,closed);
  khCheckImport(JSON.parse(khReadDisk()));
  clock.now=monday;
  loadGame();
  for(const id of raids)enter(id,[]);
  check.equal(CH.raid.wk,20270104);
  check.deepEqual(CH.raid.done,[]);
  check.equal(CH.khLoot.length,24);
  for(const boss of completed)check.equal(CH.dg[boss],1,boss+' 跨周丢失累计击杀');
  check.ok(saveGame());
  loadGame();
  check.deepEqual(CH.raid,{wk:20270104,done:[]},'重读后周锁定复现');
  // 下周同一首领能再次结算。只占新周的一次进度，首杀不重复记。
  const first=completed[0];
  enter(raids[0],[]);
  clearFirst(first,false);
  loadGame();
  check.deepEqual(CH.raid.done,[first]);
  check.equal(CH.dg[first],2);
  check.equal(CH.khLoot.length,25);
  check.equal(CH.khLoot.at(-1).first,false);
  for(const id of raids)enter(id,id===raids[0]?[first]:[]);
  // 主城左上角：先接着打到一半的，再指靠后还没打的，全打完停在最靠后那个。换周归零
  hero(40);G=null;
  const goal=()=>{const r=khWeekGoals(CH).raid;return r.id+(r.heroic?'英雄':'')+' '+r.n+'/'+r.all},mark=(id,n,heroic)=>{for(const b of raidBosses(id).slice(0,n))raidMark(CH,b,heroic)};
  check.equal(goal(),'youdu 0/8');
  for(const b of last)CH.dg[b]=1;
  check.equal(goal(),'night 0/8');
  mark('tianqing',3);check.equal(goal(),'tianqing 3/8');
  mark('night',2,true);check.equal(goal(),'night英雄 2/8');
  mark('night',8,true);mark('night',8);mark('tianqing',8);check.equal(goal(),'youdu 0/8');
  mark('youdu',8);check.equal(goal(),'night英雄 8/8');
  CH.ksWeekBest={lv:9,wk:weekKey(clock.now)};
  check.deepEqual([khWeekGoals(CH).ks,khWeekGoals(CH).chest],[9,false]);
  clock.now+=7*86400000;
  check.equal(goal(),'night 0/8');check.deepEqual([khWeekGoals(CH).ks,khWeekGoals(CH).chest],[0,true]);
  // 碎片照身上生效的橙装算还差多少，没穿就只写有几枚
  const core=khOrangeId('mage',0);
  check.deepEqual([khWeekGoals(CH).orange.id,khWeekGoals(CH).orange.cost],[core,0]);
  for(const t of TREE.mage[0].t)while(talAdd(CH,t.id));
  CH.eq[ITEM[core].slot]=core;CH.khShards=7;
  check.deepEqual(khWeekGoals(CH).orange,{id:core,have:7,cost:10,ready:false});
  CH.khShards=30;CH.khOrT={[core]:2};check.equal(khWeekGoals(CH).orange.cost,24);
}

const file=process.argv[2]||'index.html';
const html=readFileSync(file,'utf8');
const js=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 版程序');
const disk=new Map([['kh_party05_tut_raid','3'],['kh_party05_tut_night','7']]);
const clock={now:new Date(2027,0,4).getTime()-1};
const math=Object.create(Math);
let seed=291;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={
  check:assert,clock,Math:math,
  Date:class extends Date{
    constructor(...args){super(...(args.length?args:[clock.now]))}
    static now(){return clock.now}
  },
  performance:{now:()=>0},window:{addEventListener(){}},setInterval(){},
  document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}
};
new Script(js.replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file})
  .runInNewContext(env,{timeout:30000});
console.log('通过 · 3 个十人本、24 名首领结算与读档、防重复发奖、周一重置与再次结算、等级限制、前置击杀与 45/50 装等边界');

'use strict';
// 独立内存存档。在周一前后跨难度进本，模拟首领倒下并走真实结算和读档。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function trial(){
  sceneRaidMap=()=>{};
  // 旧教程标记首次进永夜应弹新版。只替代弹窗绘制，继续执行原来的已读回调。
  let tutorial=0,raidTutorial=0;
  popup=(title,html,actions)=>{
    if(G.dgId==='night'){
      check.equal(title,(G.heroic?'英雄':'')+'永夜王庭 · 远征手记');
      check.match(html,/清两翼，进王宫/);
      check.match(html,/击败伪王后等吊桥落稳/);
      check.match(html,/护柱避息，分队折翼/);
      check.match(html,/救队友，接光破龙心/);
      tutorial++;
    }else{
      check.equal(title,'十人团本 · 手动开荒');
      check.match(html,/点目标，带队友转火/);
      check.match(html,/三秒后队友跟进/);
      raidTutorial++;
    }
    const active=raidBosses(G.dgId).filter(id=>KH_PLANS[id]);
    for(const id of active){
      const name=MOB[id].n.split('·').pop().trim();
      check.ok(html.includes('<b>'+name+'</b><span>'+KH_PLANS[id].name+'</span>'),id+' 新版首领指引未显示');
    }
    actions[0].fn();
  };
  loadGame();
  const ch=newChar('seal','human','mage','试炼者');
  ch.lv=40;ch.qd.q11=1;addChar(ch);
  const raids=['youdu','tianqing','night'];
  const monday=clock.now+1;
  const snap=()=>JSON.parse(JSON.stringify(SAVE));
  const current=()=>JSON.stringify([CH.khKunScales,CH.khShards,CH.dg,CH.raid,CH.khHeroWeek,CH.gold,CH.khLoot?.length]);
  const killed=[[],[]];
  check.equal(CH.khHeroWeek,undefined);
  check.equal(dgWhy('tianqing',true),dgWhy('tianqing'));
  check.ok(dgWhy('night',true));
  CH.lv=39;check.equal(dgWhy('youdu',true),'40 级开放');CH.lv=40;
  for(const id of raids){
    for(const h of id==='tianqing'?[true,false]:[false,true]){
      const done=killed[+h],other=killed[+!h];
      const bosses=raidBosses(id);
      for(const [i,boss] of bosses.entries()){
        const prev=raidWeek(CH,!h).done.slice();
        check.deepEqual(prev,other);
        check.equal(dgWhy(id,h),'');
        check.ok(raidTag(id,h).includes((h?'英雄':'普通')+' · '+i+'/8'));
        enterDungeon(id,h);
        check.equal(!!G.heroic,h);
        check.equal(raidTutorial,1);
        check.equal(localStorage.getItem('kh_party05_tut_raid'),'3');
        if(!h)check.equal(khDutyNotes(boss,h),KH_DUTIES[boss]);
        if(h){
          const notes=khDutyNotes(boss,true);
          check.equal(notes,id==='youdu'?NT_HERO_DUTIES[boss]:KH_RELAY_DUTIES[boss]);
          check.notDeepEqual(notes,KH_DUTIES[boss]);
          check.equal(notes.length,3);check.ok(notes.every(v=>v.length>=4));
        }
        if(id==='night'){
          check.ok(G.crown);
          check.equal(tutorial,h?2:1);
          check.equal(khDutyNotes(boss,h),h?KH_RELAY_DUTIES[boss]:KH_DUTIES[boss]);
          check.equal(khDutyNotes(boss,h).length,3);
          check.equal(localStorage.getItem('kh_party05_tut_night'),h?'10':'9');
          check.equal(PAUSED,false);
        }
        check.equal(G.party.length,10);
        check.deepEqual(G.bossU.map(e=>e.mob),bosses.slice(i));
        check.equal(raidFrom(CH,id,h),i);
        if(i){
          const before=current();khQueueLoot(bosses[i-1],false);
          check.equal(current(),before,'续打重复结算');
        }
        const b=G.bossU[0];b.hp=0;b.alive=false;
        dungeonTick(G,TICK);metaEvents();
        check.ok(G.khCredited?.[boss]);
        done.push(boss);
        const q=CH.khLoot.at(-1);
        check.equal(!!q.heroic,h);
        check.equal(q.title.startsWith('英雄 · '),h);
        for(const r of q.rolls){
          const it=ITEM[r.id];
          check.equal(!!it.heroic,h,r.id+' 混入错误难度');
          if(h)check.equal(it.il,ITEM[it.baseId].il+4);
        }
        check.equal(CH.dg[boss],other.includes(boss)?2:1);
        check.equal(CH[h?'khHeroBook':'khBook'][boss].wins,1);
        const after=current();
        khQueueLoot(boss,i===7);check.equal(current(),after,'同场重复结算');
        loadGame();
        check.equal(current(),after,'重进后丢失或重发');
        check.deepEqual(raidWeek(CH,h).done,done);
        check.deepEqual(raidWeek(CH,!h).done,prev);
        if(id==='night'){
          check.equal(raidTag(id,h),'T3 · '+(h?'英雄':'普通')+' · '+(i+1)+'/8');
          check.equal(raidFrom(CH,id,h),i===7?-1:i+1);
          check.equal(raidFrom(CH,id,!h),h?-1:0);
        }
      }
      check.equal(raidFrom(CH,id,h),-1);
      const old=G;enterDungeon(id,h);
      check.equal(G,old,'周锁未拦截');
      check.equal(dgWhy(id,h),'本周打完了 · 周一重置');
      if(!other.includes(bosses[0]))check.equal(dgWhy(id,!h),'');
    }
  }
  check.equal(CH.khLoot.length,48);
  check.equal(CH.khShards,8);
  check.equal(CH.khKunScales,4);
  const data=snap();khCheckImport(data);
  const saved=data.chars[data.cur];
  saved.khHeroWeek.done.push(saved.khHeroWeek.done[0]);
  check.throws(()=>khCheckImport(data),/英雄团本/);
  saved.khHeroWeek.done.pop();
  saved.khLoot.find(q=>q.heroic).heroic=false;
  check.throws(()=>khCheckImport(data),/难度/);
  // 同款双槽替换，包括已有另一款时不能换错槽。
  const it=ITEM[khHeroItemId('r0_ring')];
  CH.eq.ring2='r0_ring';
  check.ok(it.heroic);
  check.equal(khEquipSlot(CH,it),'ring2');
  check.ok(!khCanSlot(CH,it,'ring')&&khCanSlot(CH,it,'ring2'));
  CH.eq.ring2=it.id;
  check.ok(!khCanSlot(CH,ITEM.r0_ring,'ring'));
  // 公会同一周先打英雄、再参加普通及自主出团，互不占用对方资格。
  const p=socWorld().P[0], now=clock.now, boss=raidBosses('youdu')[0];
  khAutoLock(p,boss,now,true);
  check.deepEqual(khAutoDone(p.autoLoot,now),[]);
  khAutoLock(p,boss,now);khAutoLock(p,boss,now,true);
  for(const h of [true,false])check.deepEqual(khAutoDone(p.autoLoot,now,h),[boss]);
  check.ok(saveGame());khCheckImport(snap());
  clock.now=monday;loadGame();
  for(const h of [false,true]){
    check.deepEqual(raidWeek(CH,h).done,[]);
    check.deepEqual(khAutoDone(p.autoLoot,monday,h),[]);
    for(const id of raids) check.equal(raidFrom(CH,id,h),0);
  }
  check.equal(CH.khLoot.length,48);
  check.equal(CH.eq.ring2,it.id);
  check.equal(CH.khHeroBook[boss].wins,1);
  check.equal(CH.khBook[boss].wins,1);
  check.equal(CH.dg[boss],2);
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
  // 新一周先打东翼。中途离开应续打教堂，完成东翼后才能从西翼继续。
  const night=raidBosses('night');
  for(const h of [false,true]){
    const other=raidWeek(CH,!h).done.slice();
    for(const id of ['nt_gargoyle','nt_wolf','nt_rider'])raidMark(CH,id,h);
    check.ok(saveGame());loadGame();
    check.equal(night[raidFrom(CH,'night',h)],'nt_siren');
    enterDungeon('night',h);
    check.equal(G.region.id,3);
    check.ok(G.crown&&G.gates[1]&&!G.gates[2]&&!G.gates[3]);
    check.equal(G.bossU.find(b=>b.arena.reg===3)?.mob,'nt_siren');
    check.equal(tutorial,2,'读过英雄手记后跨周再进王庭不应重复弹窗');
    raidMark(CH,'nt_siren',h);
    check.ok(saveGame());loadGame();
    check.equal(night[raidFrom(CH,'night',h)],'nt_count');
    enterDungeon('night',h);
    check.equal(G.region.id,2);
    check.ok(!G.gates[2]&&G.gates[3]);
    check.deepEqual(raidWeek(CH,!h).done,other);
    check.equal(CH.khLoot.length,48,'续打不应重发掉落');
  }
}
const file=process.argv[2]||'index.html';
const html=readFileSync(file,'utf8');
const js=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 版程序');
const disk=new Map([['kh_party05_tut_raid','2'],['kh_party05_tut_night','7']]);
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
console.log('通过 · 24 首领双难度 48 次结算、分装与周进度、跨周、英雄装备、碎片及会员资格')

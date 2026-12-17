'use strict';
// Node 22+。仅运行可信任的本地 05 游戏构建，不读写玩家存档。
// node balance-sim.cjs 旧版/index.html 新版/index.html [--full]
// 默认对比两版各 12 场。--full 覆盖 8 至 40 级，两版各 312 场，可能耗时数分钟。
// 本工具比较每场独立满状态开战的首领战，胜率和时长只反映这组角色、种子及模拟操作。
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
function battles(full) {
  function hero(cls, lv, t3) {
    const ch = newChar('seal','human',cls,'模拟');
    ch.lv = lv;
    const primary = {warrior:1, paladin:2, priest:2, hunter:0, rogue:1, mage:0}[cls];
    for (const tree of [primary, botSub(cls,primary)]) {
      for (const talent of TREE[cls][tree].t) {
        for (let i=0; i<talent.max; i++) if (!talAdd(ch,talent.id)) break;
      }
    }
    const endgame = {
      weapon:'khlegend_'+cls+'_57', trinket:'nt_dragon_trinket', trinket2:'nt_rider_trinket',
      ring:'set3_'+cls+'_ring', ring2:'rare6_nt_king', back:'nt_dragon_back',
      neck:'nt_dragon_neck', wrist:'nt_dragon_wrist'+CLS[cls].at
    };
    ch.eq = {};
    for (const slot of SLOTS) {
      const id = t3 ? endgame[slot] || 'set3_'+cls+'_'+slot : greenFor(cls,slot,tierOf(lv));
      const it = ITEM[id];
      assert(it && mayEquip(ch,it) && khSlotBase(slot)===it.slot && !Object.values(ch.eq).includes(id), cls+' '+slot+' '+id);
      ch.eq[slot] = id;
    }
    assert.equal(roleOfChar(ch),'dps');
    if (t3) assert.equal(khSetCount(ch,3),6);
    return ch;
  }
  function fight(ch, boss, seed) {
    const id = DG_LIST.find(k=>DUNGEON[k].stages.some(s=>s.boss===boss));
    const g = newDungeon(charStats(ch),id,seed,{auto:true,from:0,done:[]});
    const p = g.player;
    let b;
    if (g.raid) {
      // 清除进场前杂兵，只计算首领本体和战斗中按机制召唤的新怪。
      b = g.bossU.find(u=>u.mob===boss);
      for (const u of g.units) if (u.team===1 && u.kind!=='boss') u.alive=false;
      g.party.forEach((u,j)=>{
        u.x=u.px=b.x+(j%5-2)*60;
        u.y=u.py=b.y+120+Math.floor(j/5)*45;
      });
      p.target=b.id;
      g.input.pull=1;
    } else {
      const stage=g.dg.stages.findIndex(s=>s.boss===boss);
      if (g.five) g.five.done=stage;
      g.stageI=stage-1;
      nextStage(g);
      b=g.boss;
    }
    assert.equal(b.mob,boss);
    const timeout = Math.round((g.raid?540:360)/TICK);
    for (let i=0; i<timeout && g.state==='play' && b.alive; i++) {
      // 十人本手动模式保持不变，用内核队友策略和固定频次的第一格按键模拟输入。
      if (g.raid && p.alive && b.combat) {
        botAI(g,p,TICK);
        g.input.mx=p.mx;
        g.input.my=p.my;
        if (g.tick%30===0) g.input.press.push(0);
      }
      tickG(g);
      g.ev.length=0;
    }
    assert(b.combatT>0 && Number.isFinite(p.dmg) && p.dmg>0, '未接战 '+boss+' '+ch.cls+' '+seed);
    const time=g.t-b.combatT;
    return {cls:ch.cls, seed, kill:!b.alive, time, dps:p.dmg/time, hp:b.hpMax};
  }
  const report={};
  const groups=full ? [[8,'badger'],[10,'badger'],[20,'bifang'],[26,'gudiao'],[34,'kui']] : [];
  groups.push([40,'tg_dashe'],[40,'t_fei']);
  for (const [lv,boss] of groups) {
    const count=full?(boss==='t_fei'?12:4):1;
    for (const t3 of (lv===40?[false,true]:[false])) {
      const rows=report[[lv,boss,t3?'T3':'绿装'].join(' ')]=[];
      for (const cls of full?CLS_LIST:['hunter','rogue','mage']) {
        const ch=hero(cls,lv,t3);
        for (let i=0; i<count; i++) rows.push(fight(ch,boss,45119+i*1911));
      }
    }
  }
  return report;
}
function probe(file,full) {
  const page=fs.readFileSync(file,'utf8');
  const raw=page.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert(raw,'找不到 05 程序');
  const math=Object.create(Math);
  let seed=151;
  math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const env={
    Date:class extends Date{static now(){return 1788015100000}},
    Math:math, document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
    window:{addEventListener(){}},setInterval(){},assert
  };
  new vm.Script(raw.replace('/* party05-end */',()=> 'globalThis.run='+battles+';'),{filename:file})
    .runInNewContext(env,{timeout:30000});
  return env.run(full);
}
const [previous,current,mode]=process.argv.slice(2);
assert(previous && current && (!mode || mode==='--full'),'用法 node balance-sim.cjs 旧版/index.html 新版/index.html [--full]');
const old=probe(previous,!!mode), next=probe(current,!!mode);
const mean=(rows,key)=>rows.reduce((sum,r)=>sum+r[key],0)/rows.length;
function summary(a,b) {
  assert.equal(a.length,b.length);
  const x=[],y=[];
  a.forEach((r,i)=>{
    assert.equal(r.seed,b[i].seed);
    assert.equal(r.cls,b[i].cls);
    if (r.kill && b[i].kill) { x.push(r); y.push(b[i]) }
  });
  return {
    组数:a.length,旧胜:a.filter(r=>r.kill).length,新胜:b.filter(r=>r.kill).length,
    同胜:x.length,旧均秒:x.length?mean(x,'time').toFixed(2):'—',新均秒:y.length?mean(y,'time').toFixed(2):'—',
    玩家秒伤变化:(100*(mean(b,'dps')/mean(a,'dps')-1)).toFixed(2)+'%',
    首领血量变化:(100*(b[0].hp/a[0].hp-1)).toFixed(2)+'%'
  };
}
console.log('击杀时长仅比较双方同胜的配对，玩家秒伤含全部战斗。');
console.table(Object.fromEntries(Object.keys(old).map(k=>[k,summary(old[k],next[k])])));

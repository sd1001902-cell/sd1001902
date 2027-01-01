'use strict';
// node tests/warlock-dps-sim.cjs [--html=index.html] [--runs=20] [--targets=1,5,10] [--spec=warlock0,warlock1]
// H3x 毕业装，默认全自动木桩。加 --raid 改打有机制的普通疫主·蜚，以脚本代操作主角。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {values:opts}=require('node:util').parseArgs({options:{
  html:{type:'string',default:'index.html'},runs:{type:'string',default:'20'},
  targets:{type:'string',default:'1,5,10'},spec:{type:'string'},raid:{type:'boolean'}
}});
const runs=Number(opts.runs),sizes=opts.targets.split(',').map(Number),filter=opts.spec?.split(',');
assert(Number.isSafeInteger(runs)&&runs>0&&runs<=1000&&sizes.every(n=>[1,5,10].includes(n)));
const raw=fs.readFileSync(opts.html,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
// 与 orange2-sim 的 phases 同源配装，排除封存的旧橙武。
const kit=fs.readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const outfit=kit.slice(kit.indexOf('  function outfit('),kit.indexOf('  function fight('));
assert(outfit.includes('function outfit('));
function simulate(){
  if(!isRaid)mobAI=()=>{}; // 只在木桩停用敌人行动。保留全自动出招、爆发、宠物、区域、弹道、天赋和装备结算。
  const specs=[];
  for(const cls of CLS_ALL)TREE[cls].forEach((tree,ti)=>{
    if((tree.role||'dps')==='dps'&&(!filter||filter.includes(cls+ti)))specs.push([cls,ti]);
  });
  assert.equal(specs.length,filter?.length||15);
  function hero(cls,ti){
    const ch=CH=outfit('T3',cls,ti);
    for(const slot of SLOTS)ch.eq[slot]=khHeroItemId(ch.eq[slot]);
    for(const id of [khOrangeId(cls,ti),khOrangeComId(cls)]){
      ch.eq[ITEM[id].slot]=id;(ch.khOrT||={})[id]=3;
    }
    for(const slot of SLOTS)assert(khCanSlot(ch,ITEM[ch.eq[slot]],slot)&&!khSealed(ITEM[ch.eq[slot]]),ch.eq[slot]);
    const s=charStats(ch);
    assert(s.flags.khSu6===3&&s.flags.khOrT===3&&s.flags.khOrComT===3&&!s.flags.khLegend);
    assert.equal(s.flags.khBranch,ti+1);assert.equal(s.sk[SK_SLOTS],khBurstId(ch));
    return s;
  }
  // 团本没有全自动。沿用 rotation-sim 的进场方式，选普通疫主·蜚做纯单体，脚本代操作玩家，保留机制和走位。
  function raid(cls,ti,seed,sec){
    reseed(seed);
    const stats=hero(cls,ti),order=raidBosses('youdu'),i=order.indexOf('t_fei');
    assert(i>=0);
    const g=G=newDungeon(stats,'youdu',seed,{heroic:false,from:0,done:order.slice(0,i)});
    const p=g.player,b=g.bossU.find(u=>u.mob==='t_fei');
    assert(!g.heroic&&g.raid&&b);
    for(const e of g.units)if(e.team===1&&e.kind!=='boss')e.alive=false;
    g.party.forEach((u,j)=>{
      u.x=u.px=b.x+(j%5-2)*60;
      u.y=u.py=b.y+120+Math.floor(j/5)*45;
    });
    p.target=b.id;g.input.pull=1;
    let dmg=0;
    const frames=Math.round(sec/TICK);
    while(g.tick<=frames&&g.state==='play'&&b.alive){
      if(p.alive&&b.combat){
        botAI(g,p,TICK);
        if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
        g.input.mx=p.mx;g.input.my=p.my;
      }
      tickG(g);
      for(const e of g.ev)if(e.k==='dmg'&&e.s===p.id&&e.t===b.id)dmg+=e.v+(e.abs||0);
      g.ev.length=0;
    }
    assert.equal(b.combatT,TICK);assert.equal(p.dmg,dmg,'混入了首领以外的伤害');
    return {dmg,il:stats.gear.il,boss:b.name,alive:p.alive,state:g.state,sec:(g.tick-1)*TICK};
  }
  // 两组五只都已进战。半径约 54 码，主目标处于怪堆中央。
  const xy=[[0,0],[-25,-14],[-25,14],[-48,0],[0,-28],[0,28],[25,-14],[25,14],[48,0],[42,30]];
  function fight(cls,ti,n,seed,sec){
    reseed(seed);
    const s=hero(cls,ti),g=G=baseG('field',seed,{auto:true});
    g.khBasic=false;g.calm=0;g.pull=true;g.manual=false;g.led=ledNew();
    const p=mkHero(g,s,0,0,true),targets=[];
    for(let i=0;i<n;i++){
      const [x,y]=xy[i],e=mkMob(g,n===1?'t_fei':'wolf',40,x,y,{face:0,pack:1+Math.floor(i/5)});
      e.combat=true;e.hp=e.hpMax=1e10;targets.push(e);
    }
    const b=targets[0];if(n===1){g.boss=b;assert.equal(b.kind,'boss')}
    p.target=b.id;
    p.x=p.px=CLS[cls].auto?.melee?-(b.r+p.r+8):cls==='hunter'?-280:-140;
    if(p.pet)p.pet.x=p.pet.px=p.x-30;
    for(const c of CLS_ALL)if(CLS[c].buff)g.pb[CLS[c].buff]=sec+30;
    const frames=Math.round(sec/TICK);
    let spread=0,casts=0;
    for(let i=0;i<frames;i++){
      // 匀速过斩杀线。每场初始状态一致，计完整开场和铺咒时间。
      const health=Math.round(1e10*(1-(i+.5)/frames));
      for(const e of targets)e.hp=health;
      tickG(g);
      for(const e of g.ev)if(e.k==='wlSpread'&&e.u===p.id){spread=Math.max(spread,e.ids.length);casts++}
      g.ev.length=0;
    }
    assert(g.auto&&!g.manual&&p.alive&&g.state==='play'&&Math.abs(g.t-sec)<.001);
    assert(targets.every(e=>e.alive&&e.combat));
    assert.equal(targets.reduce((sum,e)=>sum+e.taken,0),p.dmg);
    assert(Math.abs(p.dmg-Object.values(g.led.m[p.id].d).reduce((a,b)=>a+b,0))<.001);
    return {dmg:p.dmg,spread,casts,il:s.gear.il,boss:b.name};
  }
  if(isRaid){
    for(const [cls,ti] of specs){
      const rows=Array.from({length:runs},(_,i)=>raid(cls,ti,45119+1911*i,180));
      // 每场按实际战斗秒数计算，最长 180 秒。如有倒地，倒地到战斗结束的时间照计。
      const dps=Math.round(rows.reduce((s,r)=>s+r.dmg/r.sec,0)/runs);
      console.log(JSON.stringify({key:cls+ti,name:CLS[cls].n+'·'+TREE[cls][ti].n,n:1,sec:180,runs,il:rows[0].il,
        target:rows[0].boss,dps,damage:rows.map(r=>r.dmg),time:rows.map(r=>r.sec),dead:rows.filter(r=>!r.alive).length,
        wipes:rows.filter(r=>r.state==='wipe').length}));
    }
    return;
  }
  for(const [cls,ti] of specs)for(const n of sizes){
    const sec=n===1?180:60,rows=Array.from({length:runs},(_,i)=>fight(cls,ti,n,45119+1911*i,sec));
    const sum=rows.reduce((s,r)=>s+r.dmg,0);
    console.log(JSON.stringify({key:cls+ti,name:CLS[cls].n+'·'+TREE[cls][ti].n,n,sec,runs,il:rows[0].il,target:rows[0].boss,
      dps:Math.round(sum/sec/runs),spread:Math.max(...rows.map(r=>r.spread)),casts:rows.reduce((s,r)=>s+r.casts,0),damage:rows.map(r=>r.dmg)}));
  }
}
let rng=431;
const math=Object.create(Math);
math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
vm.runInNewContext(raw.replace('/* party05-end */',()=>';(()=>{'+outfit+'\n('+simulate.toString()+')()})();'),{
  assert,console,Math:math,Date:class extends Date{static now(){return 1788015100000}},
  runs,sizes,filter,isRaid:!!opts.raid,reseed:s=>{rng=s>>>0},window:{addEventListener(){}},setInterval(){},
  document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}}
},{filename:opts.html,timeout:900000});

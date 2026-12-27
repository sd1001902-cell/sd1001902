'use strict';
// BOSS=t_fei KIT=H SEED=45119 node tests/youdu-role-test.cjs --source [--trace]
// 单场诊断。只跳过首领战前的路线和小怪，开战后使用实际技能、冷却、地形、死亡和失败结算。
// 默认英雄难度。KIT=N/H 分别为普通/英雄 T1 毕业装。--normal 另测普通难度。
// hits 中的 tankDamage 是战斗事件的盾后伤害（包含致命溢出），按本拍结束血量取低点。仅 die 事件计倒 T。
// --miss-relay 仅用于失误对照。只跳过新交接请求中的副坦嘲讽，不修改任何伤害或真实冷却。
// 不带 --source 时读取本地 index.html。结果仅写标准输出，--trace 会列出逐次坦克受击和换坦记录。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const args=process.argv.slice(2), read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const expand=name=>read('src/'+name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,file)=>expand(file));
const raw=args.includes('--source')?expand('game.js'):read('index.html').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const sim=read('tests/boss-sim.js').split('loadGame();')[0];
const src=read('tests/heroic-gear-sim.cjs'),kit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
const options={boss:process.env.BOSS||args.find(v=>!v.startsWith('--'))||'t_fei',
  seed:Number(process.env.SEED||45119),gear:process.env.KIT||'H',heroic:!args.includes('--normal'),trace:args.includes('--trace'),missRelay:args.includes('--miss-relay')};
assert(['N','H'].includes(options.gear),'KIT=N 或 H');
assert(Number.isInteger(options.seed)&&options.seed>=0&&options.seed<=0xffffffff,'SEED 应为 32 位无符号整数');
function run(){
  const {boss:id,gear,heroic,seed,trace}=options,dg='youdu';
  assert(raidBosses(dg).includes(id),'请选择一位首领 '+raidBosses(dg).join('/'));
  const base=outfit;
  outfit=(key,cls,sp)=>{
    const ch=base(key,cls,sp);
    if(gear==='H')for(const slot of SLOTS){
      const upgraded=khHeroItemId(ch.eq[slot]);
      assert(khCanSlot(ch,ITEM[upgraded],slot),upgraded);ch.eq[slot]=upgraded;
    }
    assert.equal(khSetCount(ch,1),6);
    return ch;
  };
  // 与 land-bosses-test 同一阵容和熟练度。先固定招募种子，再为单场战斗重新设种。
  reseed(455);loadGame();
  team(dg,{heroic,gear:'T1',crewGear:'T1',cls:'hunter',ti:0,skill:.82});
  reseed(seed);
  const g=startRaid(dg,id,seed,{heroic,master:11}),b=toBoss(g,id);
  g.bar=CH.bar;g.khPartyAt=socNow();khRelEnter(g);
  for(const u of g.party)if(u!==g.player){
    const v=khBotProfile(CH,u.soc,u.name,u.cls,u.race,u.lv);
    khPartyBind(u,{eq:outfit('T1',u.cls,u.tree).eq,lv:40,log:[],seen:[]},u.tree,u.lv,v.key??v.p.i,v.p);
  }
  assert(g.party.length===10&&g.tanks.length===2&&g.heals.length===2);
  const pct=x=>+(100*x).toFixed(2),at=()=>+(g.t-(b.combatT??g.t)).toFixed(2);
  const tanks=g.tanks.map(u=>({id:u.id,cls:u.cls,il:u.il,hp:u.hpMax,minPct:100,minAt:0,damage:0,absorbed:0,deaths:0}));
  const byTank=new Map(tanks.map(v=>[v.id,v])),party=new Set(g.party.map(u=>u.id));
  const hits={},casts={},deaths=[],saves=[],last={},log=[],relays=[];
  if(options.missRelay){
    const realCast=castSk;
    castSk=function(game,u,skill,...rest){
      const ask=game.r3?.swap;
      if(ask?.ydRelay&&ask.by===u.id&&u.target===b.id&&skill===TANK_TAUNT[u.cls])return 'skip';
      return realCast(game,u,skill,...rest);
    };
  }
  let minTeamPct=100,swaps=0,taunts=0,requests=0;
  function onEv(e){
    if(e.k==='dmg'&&party.has(e.t)){
      const t=byTank.get(e.t),n=e.n||'未命名',d=Math.round(e.v),abs=Math.round(e.abs||0);
      const h=hits[n]??={count:0,tankHits:0,tankDamage:0,tankAbsorbed:0,maxTankDamage:0};
      h.count++;
      if(t){
        h.tankHits++;h.tankDamage+=d;h.tankAbsorbed+=abs;
        h.maxTankDamage=Math.max(h.maxTankDamage,d);
        t.damage+=d;t.absorbed+=abs;
        if(trace)log.push([at(),'hit',t.id,n,d,abs]);
      }
      if(d>0)last[e.t]={name:n,amount:d};
    }
    if(e.k==='t2'&&e.e==='laststand'||e.k==='khOr'&&(e.kind==='dawn'||e.kind==='spirit')){
      saves.push({at:at(),id:e.u,kind:e.e||e.kind,lastHit:last[e.u]||null});
    }
    if(e.k==='die'&&party.has(e.u)){
      const t=byTank.get(e.u);
      if(t){t.deaths++;t.minPct=0;t.minAt=at()}
      deaths.push({at:at(),id:e.u,role:roleOf(g.byId[e.u]),lastHit:last[e.u]||null});
    }
    if((e.k==='sk'||e.k==='khBurst')&&party.has(e.u)){
      if(byTank.has(e.u)||e.id==='p_bell'||e.id==='p_sanctuary')casts[e.id]=(casts[e.id]||0)+1;
      if(e.t===b.id&&(e.id==='w_taunt'||e.id==='pl_taunt')){
        taunts++;
        if(trace)log.push([at(),'taunt',e.u,e.id,b.target]);
      }
    }
    if(e.k==='ydRelay')relays.push({at:at(),from:e.t,to:e.u,skill:e.n,ok:!!e.ok});
    if(e.k==='swapNeed')requests++;
    if(e.k==='swapped')swaps++;
    if(trace&&(e.k==='swapped'||e.k==='swapNeed'))log.push([at(),e.k,e.u,e.from??e.o]);
  }
  function onTick(){
    let sum=0;
    for(const u of g.party){
      const hp=u.alive?Math.max(0,u.hp/u.hpMax):0,t=byTank.get(u.id);
      sum+=hp;
      if(t&&pct(hp)<t.minPct){t.minPct=pct(hp);t.minAt=at()}
    }
    minTeamPct=Math.min(minTeamPct,pct(sum/g.party.length));
  }
  pull(g,b);
  for(let k=0;k<60&&!b.combat;k++){
    tickG(g);crewEvents(g);if(b.combat){g.ev.forEach(onEv);onTick()}g.ev.length=0;
  }
  assert(b.combat,'开怪失败 '+id);
  const state=g.bp,row=battle(g,b,{onEv,onTick});
  assert(!row.err&&!row.nan,row.err||row.nan);
  assert.equal(row.deaths,deaths.length,'死亡事件数量不匹配');
  for(const t of tanks)t.absorbPct=pct(t.absorbed/Math.max(1,t.damage+t.absorbed));
  return {boss:id,gear,heroic,seed,missRelay:options.missRelay,win:row.win,seconds:row.t,remainingPct:row.hp,
    reason:g.bpWhy||row.reason,minTeamPct,minTankPct:Math.min(...tanks.map(t=>t.minPct)),
    tankDeaths:tanks.reduce((sum,t)=>sum+t.deaths,0),tanks,deaths,saves,requests,taunts,swaps,casts,
    mechanics:state?.landPlan?.stats,relays,tasks:{...state?.front,...state?.depthStats},hits,...(trace?{log}:{})};
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let rng=455;const math=Object.create(Math);math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
const env={ARG:'',options,assert,console,Math:math,reseed:s=>{rng=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>require('./meet-fill.cjs')('roster,fill'))
  .replace('/* party05-end */',()=>'(function(){'+kit+sim+';globalThis.run='+run+';})();');
vm.runInNewContext(body,env);console.log(JSON.stringify(env.run()));

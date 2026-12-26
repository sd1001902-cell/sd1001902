'use strict';
// 用同一个集合石编队和内存角色来回换装，检查入场、换人、重整和直接伤害。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
function check(){
  loadGame();
  const ch=outfit('T2','mage',0),alt=outfit('T0','mage',0);
  addChar(ch);socWorld();
  const high=charStats(ch),low=charStats(alt);
  assert(high.il>low.il&&high.pow>low.pow);
  const q={drafts:{},preferred:{},faces:new Map(),heroic:true};
  MEET.roster(q,'youdu',0);
  // 招募可能直接补到 T2 猎人，换装对照固定选择一位入门猎人。
  const starter=q.pool.find(m=>m.c==='hunter'&&m.il<42);
  assert(starter);
  q.B[q.S.findIndex((s,i)=>s.r==='dps'&&!q.B[i])]=starter;
  MEET.fill(q);
  CH.meetStone={'10_0':q.B,pick10:0};
  const bots=g=>g.party.filter(u=>u.kind==='bot');
  const stat=u=>[u.name,u.il,u.pow,u.hpMax,u.crit,u.armor,{...heroEq(u)},u.khRaidTaken];
  const rows=g=>bots(g).map(stat);
  let hits=[],oldHits=[],raids=0;
  // 普通 T2 六件装等 51.9，只有回到幽都狱才超档。独立计算，不能从被测函数反推期望。
  const extra=(51.9-49)*.04+6*.027*(51.9-49)/3;
  const near=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' ≠ '+b);
  assert.equal(high.il,51.9);
  const card=m=>MEET.dossier({...q,paint:[],slot:q.B.indexOf(m),pick:null});
  const hint='本团强度 +27.26% · 承伤 -14.18%';
  assert(card(q.B.find(m=>m.self)).includes(hint));
  assert(!card(starter).includes('ms-growth'));
  for(const id of DG_LIST)for(const heroic of DUNGEON[id].raid?[false,true]:[false]){
    function enter(ps){
      const g=newDungeon(ps,id,4500,{from:0,done:[],heroic});
      if(g.raid)assert(meetApply(g));
      tickG(g);
      return g;
    }
    const g=enter(high),p=g.player;
    const scale=ps=>id==='youdu'&&ps===high?extra:0;
    assert.deepEqual([p.gear.il,p.hpMax,p.lv],[high.il,high.hpMax,40]);
    near(p.pow,high.pow*khGearK(high.il)*(1+scale(high)));
    if(g.raid){
      raids++;
      const base=rows(g),name=id+(heroic?'英雄':'普通');
      for(const u of bots(g))assert.equal(u.il,khGuildIl(heroEq(u)));
      assert.deepEqual(rows(enter(low)),base,name+' 入场联动');
      for(const ps of [low,high,low,high]){
        refreshHero(g,ps);tickG(g);
        assert.deepEqual(rows(g),base,name+' 玩家换装联动');
        near(p.pow,ps.pow*khGearK(ps.gear.il)*(1+scale(ps)));
        near(p.khRaidTaken,1-.52*scale(ps));
      }
      raidRespawn(g);tickG(g);assert.deepEqual(rows(g),base,name+' 重整后属性改变');
      assert(!g.ev.some(e=>e.k==='m7gear'));
    }
    // 各副本原生小怪，同一发非暴击炎弹，仅测初段。
    const t=g.units.find(e=>e.team===1&&e.kind==='mob'&&e.alive);
    g.rnd=()=>.9999;t.combat=true;p.target=t.id;
    doSkill(g,p,'m_bolt',t);
    const hit=khProjectileDamage(g,p,t,g.proj.find(a=>a.s===p.id));
    assert(hit>0);(id==='youdu'?oldHits:hits).push(hit);
  }
  assert.equal(raids,6);assert.equal(hits.length,9);assert.equal(new Set(hits).size,1);
  assert.equal(oldHits.length,2);assert.equal(oldHits[0],oldHits[1]);
  assert(Math.abs(oldHits[0]-hits[0]*(1+extra))<=2);
  const g=newDungeon(high,'night',4500,{heroic:true,from:0,done:[]});assert(meetApply(g));tickG(g);
  const u=bots(g).find(v=>roleOf(v)==='dps'&&v.cls==='hunter');
  assert(u);
  const candidate=q.B[g.party.indexOf(u)];
  assert.deepEqual(khGuildOutfit(candidate,40,false,true).eq,heroEq(u));
  const old=rows(g),others=()=>bots(g).filter(x=>x!==u).map(stat),unchanged=others();
  const prof=khBotProfile(CH,u.soc,u.name,u.cls,u.race,u.lv,heroEq(u));
  const stronger=outfit('T2',u.cls,0).eq;
  const kit={eq:stronger,lv:40,log:[],seen:[]};
  if(prof.key)(CH.khCrewGear||={})[prof.key]=kit;
  else prof.p.kit=kit;
  u.hp=Math.floor(u.hpMax*.5);
  const ratio=u.hp/u.hpMax;
  khGuildBind(u);
  const upgraded=stat(u),before=old[bots(g).indexOf(u)];
  assert(u.pow>before[2]&&u.hpMax>before[3]);assert.equal(u.il,52.4);
  assert.equal(khGuildIl(stronger),51.9);
  assert.equal(u.flags.khOrT,1);
  const raidExtra=(52.4-49)*.04+6*.027;
  assert(Math.abs(u.hp-u.hpMax*ratio)<=1);
  khGuildBind(u);assert.deepEqual(stat(u),upgraded);assert.deepEqual(others(),unchanged);
  const back=newDungeon(low,'youdu',4500,{heroic:true,from:0,done:[]});assert(meetApply(back));
  const same=bots(back).find(v=>v.name===u.name);
  assert(card(candidate).includes('本团强度 +29.8%'));
  near(same.pow,u.pow*(1+raidExtra));near(same.khRaidTaken,1-.52*raidExtra);
  const backStat=stat(same);
  khGuildBind(same,true);assert.deepEqual(stat(same),backStat);
  assert.equal(khGuildOutfit(candidate,40,false,true).il,u.il);
  assert.deepEqual(khGuildOutfit(candidate,40,false,true).eq,heroEq(u));
  const clean=newDungeon(low,'night',4500,{heroic:true,from:0,done:[]});assert(meetApply(clean));tickG(clean);
  assert.deepEqual(rows(clean),rows(g));
  const replacement={...q.B[g.party.indexOf(u)],n:'临时猎手',id:undefined,src:'gen'};
  MEET.replace(back,same,replacement);assert.equal(same.khRaidTaken,1);
  MEET.replace(g,u,replacement);tickG(g);
  assert.equal(u.name,replacement.n);assert(u.il<upgraded[1]);assert.deepEqual(others(),unchanged);
  // 同一人的装备差异保持有效，离线出团也仅折算一次。
  const row={p:{...prof.p,i:7,kit,skill:.7},lv:40,role:'dps',tree:0};
  const run=()=>khAutoUnit({seed:32},row,{});
  const auto=run();
  const legacy=khAutoUnit({seed:32},row,{},'youdu');
  near(legacy.dps,auto.dps*(1+extra));near(legacy.taken,1-.52*extra);
  row.p.kit={eq:khGuildStarter(prof.p,40)};const green=run();
  const effect=khGuildEffect(prof.p,40,stronger,'dps');
  assert(effect.pow>.065&&effect.hp>.065);
  assert(Math.abs(auto.max/green.max-1-effect.hp)<1e-6);
  assert(auto.dps>green.dps);
  console.log('通过 ·',raids,'种团本配置，炎弹基准与回打幽都狱',hits[0],oldHits[0],'。猎人独立换装前后',before.slice(1,4),upgraded.slice(1,4));
}
const src=fs.readFileSync(__dirname+'/heroic-gear-sim.cjs','utf8');
const suit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill,dossier'))
  .replace('/* party05-end */',()=>suit+';globalThis.run='+check+';'),env);
env.run();

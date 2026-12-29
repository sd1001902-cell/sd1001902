'use strict';
// 这组用例的固定时间设在 +07:00 正午。固定集合石时段，避免测试机时区改变在线队员。KH_TEST_TZ=UTC 可复跑凌晨阵容。
process.env.TZ=process.env.KH_TEST_TZ||'Asia/Ho_Chi_Minh';
// --orders 可额外模拟玩家使用当前可见的战术指挥。默认保留原本无指挥压力场景。
// 单王的计时及机制回归。完整副本另用全程脚本；这里每场从满状态开怪。
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function expand(name){return read('src/'+name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=process.argv.includes('--source')?expand('game.js'):read('index.html').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const sim=read('tests/boss-sim.js').split('loadGame();')[0];
const src=read('tests/heroic-gear-sim.cjs'),kit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function run(){
 const original=outfit;
 let hard=false;
 outfit=(key,cls,sp)=>{
   const ch=original(key,cls,sp);
   if(hard)for(const k of SLOTS)ch.eq[k]=khHeroItemId(ch.eq[k]);
   return ch
 };
 const blank=[...disk.entries()];
 for(const [dg,key] of [['youdu','T1'],['tianqing','T2']])for(const heroic of [false,true]){
   if(mode!==undefined&&mode!==+heroic)continue;
   hard=heroic;
   for(const id of raidBosses(dg)){
     if(filter&&!filter.includes(id))continue;
     disk.clear(); for(const [k,v]of blank)disk.set(k,v);
     reseed(455);G=null;loadGame();
     team(dg,{heroic,gear:key,crewGear:key,cls:'hunter',ti:0,skill:.82});
     reseed(roll);const g=startRaid(dg,id,roll,{heroic,master:11}),b=toBoss(g,id);
     g.bar=CH.bar;g.khPartyAt=socNow();khRelEnter(g);
     for(const u of g.party)if(u!==g.player){
       const v=khBotProfile(CH,u.soc,u.name,u.cls,u.race,u.lv);
       const kit={eq:outfit(key,u.cls,u.tree).eq,lv:40,log:[],seen:[]};
       khPartyBind(u,kit,u.tree,u.lv,v.key??v.p.i,v.p);
     }
     pull(g,b);for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
     assert(b.combat,'开怪失败 '+id);
     const s=g.bp;
     let tank=1,teamMin=1,casts={},phase=0,lastOrder=null,at=0,issued=0;
     const row=battle(g,b,{onTick(g){
       if(withOrders){
         const pick=g.khTips?.duty===g.khDuty&&g.khDuty?khTacticChoices(g)[0]:null;
         if(lastOrder!==pick?.ticket){lastOrder=pick?.ticket;at=g.t+.43}
         if(lastOrder&&g.t>=at&&khTacticUse(g,pick)){lastOrder=null;issued++}
       }
       if(g.tick%3)return;
       if(s?.landPlan){casts=s.landPlan.stats;phase=s.landPlan.phase;}
       tank=Math.min(tank,...g.tanks.map(u=>Math.max(0,u.hp/u.hpMax)));
       teamMin=Math.min(teamMin,g.party.reduce((n,u)=>n+Math.max(0,u.hp/u.hpMax),0)/g.party.length);
     }});
     assert(!row.err&&!row.nan,row.err||row.nan);
     console.log(id,+heroic,row.win?'OK':'FAIL',row.t,row.hp,row.deaths,s?.rounds,Math.round(tank*100),Math.round(teamMin*100),row.reason,g.bpWhy||'',phase,JSON.stringify(casts),row.dead.join('/'));
     if(withOrders)console.log("指挥",id,issued);
     if(strict){assert(row.win,id);assert(phase===3&&casts.cast>=2&&casts.crush>=2,id)}
   }
 }
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={withOrders:process.argv.includes('--orders'),ARG:'',disk,assert,strict:!process.argv.includes('--survey'),roll:+(process.env.SEED||45119),filter:process.env.BOSSES?.split(','),mode:process.env.HARD?+process.env.HARD:undefined,console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
 window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now(){return 0}},
 document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
 localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>require('./meet-fill.cjs')('roster,fill'))
  .replace('/* party05-end */',()=>'(function(){'+kit+sim+';globalThis.run='+run+';})();');
vm.runInNewContext(body,env);env.run();

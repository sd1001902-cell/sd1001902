'use strict';
// 固定战斗面板，只改变用于团本判定的部位均装等。实际穿戴、招募和换人另由 independent-gear-test 覆盖。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
function check(){
 for(const id of ['youdu','tianqing','night'])for(const heroic of [false,true]){
  function test(il){
   const ch=newChar('seal','human','paladin','试炼');ch.lv=40;
   const ps=charStats(ch);ps.gear.il=il;
   const g=newDungeon(ps,id,371,{from:0,done:[],heroic});g.rnd=()=>.99999;
   const p=g.player,b=g.bossU[0];refreshHero(g,ps);refreshHero(g,ps);
   assert.equal(p.pow,ps.pow);assert.equal(p.khRaidTaken,undefined);
   const loss=dealDmg(g,b,p,500,{raw:1,nocrit:1});
   p.hp=1;const heal=healU(g,p,p,100);
   doSkill(g,p,'pl_ward',p);const shield=p.shield;
   b.combat=true;const hit=dealDmg(g,p,b,170,{nocrit:1});
   assert(loss>0&&heal>0&&hit>0&&shield>0);
   return [loss,heal,shield,hit,b.hpMax,b.pow];
  }
  const base=test(42);for(const il of [49,53,57,58.1,90])assert.deepEqual(test(il),base);
 }
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+check+')()'),env,{timeout:30000});
console.log('通过 · 三本六难度同属性标签变化、首领、攻击、治疗、护盾与承伤');

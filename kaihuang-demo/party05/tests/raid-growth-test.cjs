'use strict';
// 固定战斗面板，只改变用于团本判定的部位均装等。实际穿戴、招募和换人另由 independent-gear-test 覆盖。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
function check(){
  const near=(a,b,t=1e-8)=>assert(Math.abs(a-b)<t,a+' ≠ '+b);
  const t2=[0,0,6,0],t3=[0,0,0,6];
  for(const [id,il] of [['youdu',49],['tianqing',53],['night',57],['field',65],['arena',65],['bg',65],['',65]]){
    assert.deepEqual(khRaidGrowth(id,il,t3,3,3),{power:1,taken:1});
  }
  for(const id of DG_LIST)if(!DUNGEON[id].raid)assert.deepEqual(khRaidGrowth(id,65,t3,3,3),{power:1,taken:1});
  const get=(il,c=t3,a=0,b=0)=>khRaidGrowth('tianqing',il,c,a,b);
  const stages=[get(51.9,t2),get(55.9,t2),get(56.1),get(60.1),get(60.1,t3,1,3),get(59.9,t3,3,3)];
  for(let i=1;i<stages.length;i++){
    assert(stages[i].power>stages[i-1].power);
    assert(stages[i].taken<stages[i-1].taken);
  }
  near(stages[2].power,1.286);
  near(stages[2].taken,1-.286*.52);
  assert.deepEqual(get(60.1,t3,0,3),get(60.1,t3,3,0));
  assert.deepEqual(get(60.1,t3,3,1),get(60.1,t3,1,3));
  assert(get(56,[0,0,4,2]).power>get(56,t2).power);
  assert(get(56,[0,0,4,2]).power<get(56,t3).power);
  assert.deepEqual(get(99,t3,3,3),{power:2.25,taken:.55});

  function enter(cls,il){
    const ch=newChar('seal','human',cls,'试炼');ch.lv=40;
    const ps=charStats(ch);ps.gear.il=il;
    const g=newDungeon(ps,'tianqing',371,{from:0,done:[],heroic:true});
    g.rnd=()=>.999;
    return {g,p:g.player,b:g.bossU[0],ps};
  }
  function test(il){
    const {g,p,b,ps}=enter('warrior',il);
    const strength=p.pow;
    refreshHero(g,ps);refreshHero(g,ps);near(strength,p.pow);
    p.res=0;
    const hit=(opts={})=>dealDmg(g,b,p,1000,{raw:1,nocrit:1,...opts});
    const loss=hit(),rage=p.res;
    assert.equal(hit({khEcho:1}),1000);
    assert.equal(hit({t2r:1}),1000);
    const summon=mkMob(g,b.mob,b.lv,0,0,{sumBy:b.id});
    const add=dealDmg(g,summon,p,1000,{raw:1,nocrit:1});
    const {g:h,p:u,ps:sheet}=enter('priest',il);
    u.hp=1;const heal=healU(h,u,u,100);
    near(u.pow,sheet.pow*khGearK(il)*(il===60?1.388:1));
    assert.equal(healU(h,u,u,100,1),100);
    return {loss,rage,add,heal,base:ps.pow*khGearK(il),hp:b.hpMax,boss:b.pow};
  }
  const lo=test(53),hi=test(60);
  assert.equal(hi.hp,lo.hp);assert.equal(hi.boss,lo.boss);
  near(hi.loss,lo.loss*(1-.388*.52),1);near(hi.add,lo.add*(1-.388*.52),1);
  near((hi.rage-2)*hi.base,(lo.rage-2)*lo.base,.03);
  near(hi.heal,lo.heal*hi.base/lo.base*1.388,2);
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+check+')()'),env,{timeout:30000});
console.log('通过 · 团本个人装备成长、首领固定数值、机制伤害、治疗与受击回怒');

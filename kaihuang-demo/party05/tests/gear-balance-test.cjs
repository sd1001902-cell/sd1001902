'use strict';
// node tests/gear-balance-test.cjs index.html。只读脚本和临时角色，不操作本机资料。
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const game=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const kits=fs.readFileSync(__dirname+'/heroic-gear-sim.cjs','utf8');
const suits=kits.slice(kits.indexOf('  function outfit('),kits.indexOf('  function fight('));
function run(){
  loadGame();
  assert.equal(twPressure(20)[1],1.40);
  for(let i=2;i<20;i++)assert(twPressure(i)[1]<=twPressure(i+1)[1]);
  for(const {d} of Object.values(KS_AFF)){assert(!/20 ?层/.test(d));assert(d.length<=30)}
  const weight={rogue0:.6,mage0:.55,mage1:.85,warrior1:.95,hunter1:.28};
  for(const [k,value] of Object.entries(weight)){
    const c=CH=outfit('T3',k.slice(0,-1),+k.slice(-1));
    const blank={slot:'chest',il:40,pow:8,sta:6,arm:0,green:{}};
    const score=itemScore(blank,c);
    assert.equal(score,itemScore({...blank,il:60},c),'装等本身不增加输出评分');
    assert(Math.abs(itemScore({...blank,green:{haste:10}},c)-score-10*value)<1e-8,k+' 急速权重');
    const eq={...c.eq,chest:khHeroItemId(c.eq.chest)},saved=JSON.stringify(c);
    assert.match(khFitDamage(c,eq),/总伤害约 \+[0-9.]+%/);
    assert.match(khFitDamage({...c,eq},c.eq),/总伤害约 -[0-9.]+%/);
    assert.equal(JSON.stringify(c),saved);
  }
  const chest=ITEM[CH.eq.chest],hero=ITEM[khHeroItemId(chest.id)];
  for(const k of ['pow','sta','arm'])assert.equal(hero[k],chest[k]?Math.max(chest[k]+1,Math.round(chest[k]*hero.il/chest.il*1.08)):0);
  const piece=ITEM[ksLootPick(CH,'ruins',15,()=>.1)];
  assert.match(khGearInfo(CH,piece),/不计入套装件数/);
  console.log('通过 · 六条词缀、逐层生命、五主修推荐权重、英雄件属性与试穿、秘境散件说明');
  const median=il=>Array.from({length:101},(_,i)=>{
    const r=mkRng(1491+i);let best=0;
    for(let day=0;day<56;day++){
      const run=khTrainRun(best,.73,'chat',r,il);
      assert(run.layer>=2&&run.layer<=Math.min(16,Math.max(2,best+1)));
      if(run.timed)best=Math.max(best,run.layer);
    }
    return best;
  }).sort((a,b)=>a-b)[50];
  const old=median(undefined),values=[40,46,52,58].map(median);
  assert(values[0]<values[2]&&values[1]<values[2]&&values[2]<values[3]&&values[3]<=old);
  assert.equal(khTrainRun(7,.7,'chat',()=>0,40).layer,8,'落后的会员仍可挑战上一层');
  console.log('通过 · 固定装备 101 组各训练 56 天，未限制时中位层数',old,'，40/46/52/58 装等依次为',values.join('/'));
}
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
 document:{head:{insertAdjacentHTML(){}},querySelector(){return {querySelectorAll(){return []},classList:{add(){},remove(){}}}},querySelectorAll(){return []}},
 localStorage:{getItem(){return null},removeItem(){},setItem(){}}};
vm.runInNewContext(game.replace('/* party05-end */',()=>suits+';('+run.toString()+')();'),env);

'use strict';
// 在 party05 目录运行 node tests/march-alive-test.cjs index.html。
// 只推进接战、阵亡与下一次前哨结算，英雄、守军、击杀、伤害均走正式逻辑。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=path.resolve(process.argv[2]||'index.html');
const html=fs.readFileSync(file,'utf8');
const game=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const src=fs.readFileSync(path.join(path.dirname(file),'tests','heroic-gear-sim.cjs'),'utf8');
const start=src.indexOf('  function outfit('),end=src.indexOf('  function fight(',start);
assert(start>=0&&end>start);
function check(){
  const encounter=(dg,cls,role,me)=>{
    const g=newDungeon(charStats(outfit('T2',cls,0)),dg,45119,{heroic:true,landPace:'bold'});
    const a=g.landForces,pk=a.post.find(v=>v.forceId==='guard01'),e=pk.team[0];
    const victim=me?g.player:g.party.find(v=>v!==g.player&&roleOf(v)===role);
    assert.equal(roleOf(g.player),role);assert.equal(roleOf(victim),role);
    for(const u of g.party){u.x=u.px=e.x;u.y=u.py=e.y;u.hp=u.hpMax}
    engage(g,e,g.tank);
    e.hp--;const hp=e.hp;
    khForceTick(g);
    assert.equal(a.column.shots,0);assert.equal(pk.drill.round,0);
    kill(g,victim,e);
    assert.equal(g.party.filter(v=>v.alive).length,9);
    assert.equal(khMarchReady(g),role==='dps');
    const before=a.post.filter(v=>v.team.some(m=>m.alive&&m.combat)).length;
    g.t=Math.max(a.column.next,pk.drill.next)+.1;
    khForceTick(g);
    const count=a.post.filter(v=>v.team.some(m=>m.alive&&m.combat)).length;
    assert.equal(count,before,'减员后不可自动增拉');
    const rounds=pk.drill.round,shots=a.column.shots,loss=hp-e.hp;
    const label=dg+' '+role+' '+(me?'玩家':'队友');
    assert.equal(rounds,1,label+' 阵亡不能冻结守军技能');
    assert.equal(shots,role==='dps'?1:0,label+' 按职责与存活人数判定交火');
    assert.equal(loss>0,role==='dps',label+' 核对交火实际扣血');
    assert.equal(g.ev.filter(o=>o.k==='khCrossfire'&&o.t===e.id).length,shots);
    return {rounds,shots,loss};
  };
  for(const dg of ['youdu','tianqing']){
    for(const [cls,role] of [['hunter','dps'],['priest','heal'],['warrior','tank']]){
      assert.deepEqual(encounter(dg,cls,role,true),encounter(dg,cls,role,false),dg+' 同职责阵亡结算应一致');
    }
  }
  console.log('通过 · 幽都与天倾共 12 例。主控或队友倒地后守军继续出招，单个输出阵亡仍可交火，治疗或坦克阵亡停止交火。');
}
const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},removeItem(){},setItem(){}}};
vm.runInNewContext(game.replace('/* party05-end */',()=>src.slice(start,end)+';('+check+')()'),env,{timeout:60000});

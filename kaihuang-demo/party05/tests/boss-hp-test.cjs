'use strict';
// 使用真正的副本初始化、清区和复活入口，检查首领单独调血，避免重复叠乘。
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function checkBossHealth(){
  const ch=newChar('seal','human','mage','调试');
  ch.lv=40;
  const ps=charStats(ch), factors={ruins:1.01,xiong:1.02,xuangong:1.02,liubo:1.03,tiangui:1.03,
    youdu:1.01,tianqing:1.01,night:1.01};
  let bosses=0,packs=0,summons=0;
  for(const [id,scale] of Object.entries(factors)){
    const g=newDungeon(ps,id,17,{from:0,done:[]});
    // 幽都狱的八个精英在普通守卫血量取整后再乘各自的倍率，不应被当作首领。
    const elites=id==='youdu'?{'哨兵·孟槐':2.61,'狱吏·马腹':2.05,'逆风卫·土蝼':2.65,'覆面匠·孟槐':2.35,
      '押粮官·那父':2.45,'擂鼓将·马腹':1.7,'照影师·合窳':3.6,'监火官·那父':2.5}:{};
    for(const name of Object.keys(elites)){
      const guards=g.units.filter(e=>e.pk&&e.name===name);
      assert.equal(guards.length,1,name);assert(guards[0].elite&&!guards[0].def.boss&&!guards[0].khRaidTune,name);
    }
    const check=(e,hpK=1,k=1)=>{
      const base=MOB[e.mob].hp*lvK(e.lv)*hpK*dgTalK(id);
      const scaled=Math.round(base*k);
      assert.equal(e.hpMax,e.pk?Math.round(scaled*(elites[e.name]||1)):scaled,id+' '+e.mob);
      assert.equal(e.hp,e.hpMax);
    };
    if(g.raid){
      assert.equal(g.bossU.length,8);
      for(const e of g.bossU){check(e,1,scale*khRaidBossHpK(e.mob,false));bosses++}
      for(const e of g.units)if(e.pk){check(e,g.map.hpK||1);packs++}
    }else{
      for(let i=0;i<g.dg.stages.length;i++){
        if(i)nextStage(g);
        const wave=g.units.filter(x=>x.team===1);
        assert.equal(wave.length,g.stage.mobs.length);
        for(const e of wave){
          check(e,g.stage.hpK||1,e.def.boss?scale:1);
          if(e.def.boss)bosses++;else packs++;
        }
        const before=wave.map(e=>e.hpMax);
        retryStage(g);
        assert.deepEqual(g.units.filter(x=>x.team===1).map(e=>e.hpMax),before);
      }
    }
    const b=g.raid?g.bossU[0]:g.boss;
    check(mkMob(g,b.mob,b.lv,0,0,{sumBy:b.id,hpK:.4}),.4);summons++;
  }
  const field=newField(ps,ch.fac,17,{zone:'wastes'});
  for(const m of field.units)if(m.team===1)assert.equal(m.hpMax,Math.round(MOB[m.mob].hp*lvK(m.lv)));
  assert.equal(bosses,40);
  assert.ok(packs>0);
  return {bosses,packs,summons};
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.result=('+checkBossHealth+')()'),env,{timeout:15000});
console.log('首领血量、复活、小怪和野外校验通过',env.result);

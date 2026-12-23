'use strict';
// node tests/keystone-boss-hp-test.cjs [index.html]。内存角色，真实刷怪、召唤与重开。
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const file=process.argv[2]||'index.html';
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(js);

function run(){
  const ch=newChar('seal','human','mage','镇石校验');ch.lv=40;
  const ps=charStats(ch),cap={ruins:18,xiong:17,xuangong:12,liubo:12,tiangui:16};
  const bonus=ksBossHpK;
  function sample(dg,lv,boost){
    ksBossHpK=boost?bonus:()=>1;
    const g=newDungeon(ps,dg,1234,lv?{ks:{lv,aff:[]}}:{});
    const list=[];
    for(let i=0;i<g.dg.stages.length;i++){
      if(i)nextStage(g);
      const mobs=()=>g.units.filter(u=>u.team===1).map(e=>[e.mob,e.hpMax,e.pow]);
      const spawned=mobs();
      retryStage(g);assert.deepEqual(mobs(),spawned,'重开不叠加');
      list.push(...spawned);
      if(!g.boss)continue;
      // 额外生成一只以首领为模板的召唤物，确认本体加成没有泄漏。
      const b=g.boss,m=mkMob(g,b.mob,b.lv,0,0,{sumBy:b.id,hpK:.5});
      list.push(['召唤',m.hpMax,m.pow]);
      if(lv&&dg==='xuangong'){
        const base=MOB[b.mob].hp*lvK(b.lv)*(g.stage.hpK||1)*ksNorm(dg)[1]*g.hpT*KH_BOSS_HP[dg];
        assert.ok(Math.abs(b.hpMax*ksNeedK(g)-base/Math.sqrt(g.ks.sc))<1,'限时伤害要求不变');
      }
    }
    return {list,clock:g.ks?.limit,power:g.ks?.dmgK};
  }
  let bosses=0,ordinary=0;
  for(const dg of KS_DG){
    let last=0,baseMobs;
    const base=sample(dg,0,false);assert.deepEqual(sample(dg,0,true),base);
    for(let lv=2;lv<=20;lv++){
      const k=bonus(dg,lv);
      const factor=1.045**(lv-2)*k;
      assert.ok(factor>last&&k>1&&k<=1.18);last=factor;
      assert.ok(Math.abs(ksBossHpRatio(dg,lv)-factor/1.05)<1e-10);
      if(lv===2)assert.equal(k,1.05);
      if(lv===5)assert.equal(k,1.08);
      if(lv===15)assert.equal(k,1+cap[dg]/100);
      if(lv===20)assert.equal(k,1.06);
      const a=sample(dg,lv,false),b=sample(dg,lv,true);
      assert.equal(a.clock,b.clock);assert.equal(a.power,b.power);assert.equal(a.list.length,b.list.length);
      if(lv===2)baseMobs=b.list;
      a.list.forEach(([id,hp,pow],i)=>{
        const [other,health,power]=b.list[i];
        assert.equal(other,id);assert.equal(power,pow);
        if(MOB[id]?.boss){
          assert.ok(Math.abs(health-hp*k)<1.2,dg+' '+id+' '+lv);
          assert.ok(Math.abs(health-baseMobs[i][1]*ksBossHpRatio(dg,lv))<2,dg+' 实战与预览倍率');
          bosses++;
        }else{assert.equal(health,hp);ordinary++}
      });
    }
  }
  assert.equal(bosses,16*19);assert.ok(ordinary>0);
  return {bosses,ordinary};
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(js.replace('/* party05-end */',()=> 'globalThis.result=('+run+')()'),env,{timeout:30000});
console.log('通过 · 秘境 2–20 层首领、双禽、召唤、门槛与重开，普通五人本不变',env.result);

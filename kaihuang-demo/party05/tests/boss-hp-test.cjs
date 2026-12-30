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
    // 先隔离旧地图固定编队，避免把新守军按逐只小怪的旧公式重复换算。
    const g=newDungeon(ps,id,17,{from:0,done:[],landRun:false,crown:false});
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
      // 五人本进本就把全图的怪放好。小怪比原来过关小图每只略薄，倍率写在 TW_LEVEL
      const wave=g.units.filter(x=>x.team===1),tune=TW_LEVEL[id];
      assert.equal(wave.filter(e=>e.def.boss).length,id==='xiong'?4:3);
      for(const e of wave){
        const zone=rooms[groups[e.twIdx][0]].zone,S=g.dg.stages[TW_BOSS_STAGE[zone]??(groups[e.twIdx][0]>=4?2:0)];
        assert.equal(e.lv,g.dg.lv);
        if(e.def.boss){check(e,tune.bossHp[zone]??1,scale);bosses++}
        else{assert.equal(e.hpMax,Math.round(MOB[e.mob].hp*lvK(e.lv)*(S.hpK||1)*tune.mobHp*dgTalK(id)),id+' '+e.mob);packs++}
      }
      const before=wave.map(e=>e.hpMax);
      retryStage(g);
      assert.deepEqual(g.units.filter(x=>x.team===1).map(e=>e.hpMax),before);
    }
    const b=g.raid?g.bossU[0]:g.units.find(e=>e.def?.boss);
    check(mkMob(g,b.mob,b.lv,0,0,{sumBy:b.id,hpK:.4}),.4);summons++;
  }
  // 正式入口的两档守军按整队分配血量。首领沿用原本难度的参数，重进不会叠加。
  let patrols=0,captains=0,guards=0;
  for(const id of ['youdu','tianqing'])for(const heroic of [false,true]){
    const g=newDungeon(ps,id,17,{from:0,done:[],heroic});
    const base=newDungeon(ps,id,17,{from:0,done:[],heroic,landRun:false});
    const posts=g.landForces.post,keys=new Set(),owners=new Set();
    assert.equal(posts.length,id==='youdu'?29:25);
    assert.equal(new Set(posts.map(p=>p.forceId)).size,posts.length);
    assert.equal(posts.filter(p=>p.forceKind==='elite').length,6);
    assert.equal(posts.filter(p=>p.forceKind==='event').length,3);
    for(const p of posts){
      patrols++;
      const type={pack:0,elite:1,event:2}[p.forceKind],team=p.team;
      const expected=KH_FORCE_HP[id][type]*(type===1?KH_FORCE_ELITE_K[id][+p.forceId.slice(5)-1]:1)*lvK(g.dg.lv)*(g.hpT||1)*(heroic?KH_FORCE_HERO[id]*KH_HEROIC.mob.hp:1);
      const total=team.reduce((sum,e)=>sum+e.hpMax,0);
      assert(Math.abs(total-expected)<=.5*team.length,id+' '+p.forceId+' 整队血量');
      assert.equal(team.filter(e=>e.landElite).length,type===1?1:0);
      owners.add(p.forceEnd);
      for(const e of team){
        assert(g.units.includes(e)&&e.pk===p&&e.landKey&&!keys.has(e.landKey));
        assert(e.hpMax>0&&!e.def.boss&&!e.khRaidTune,e.name);
        if(e.alive)assert.equal(e.hp,e.hpMax);
        if(e.landElite){
          captains++;assert(e.elite);assert.equal(e.name,(e.landElite==='6'?'守门·':'')+KH_FORCE_CAPTAINS[id][Number(e.landElite)-1]);
        }
        keys.add(e.landKey);guards++;
      }
    }
    assert.equal(owners.size,8);
    for(const e of g.bossU){
      assert(owners.has(e.mob));
      assert.equal(e.hpMax,base.bossU.find(v=>v.mob===e.mob).hpMax,e.mob);
    }
  }
  const field=newField(ps,ch.fac,17,{zone:'wastes'});
  for(const m of field.units)if(m.team===1)assert.equal(m.hpMax,Math.round(MOB[m.mob].hp*lvK(m.lv)));
  assert.equal(bosses,40);
  assert.ok(packs>0);
  return {bosses,packs,summons,patrols,captains,guards};
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.result=('+checkBossHealth+')()'),env,{timeout:15000});
console.log('首领血量、复活、小怪和野外校验通过',env.result);

'use strict';
// 直接跑发布页里的初始化、机制和战斗帧，使用临时角色，不接触存档。
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function heroicCombat(){
  const ch=newChar('seal','human','mage','雷雨');
  ch.lv=40;
  const ps=charStats(ch);
  assert.match(khHeroRaidHint('youdu'),/普攻 \+79%/);
  assert.match(khHeroRaidHint('night'),/首领生命 \+43%～113% · 普攻 -3%～13%/);
  assert.match(khHeroRaidHint('tianqing'),/首领生命 \+46%～83% · 普攻 \+73%～76%/);
  assert.match(khHeroRaidHint(),/首领生命 .*普攻 .*装等 \+4/);
  const night={
    nt_gargoyle:[1.10,1.10,1.15],nt_wolf:[1.15,1.12,1.20],
    nt_count:[1.15,1.15,1.20],nt_witch:[1.08,1.08,1.08],
    nt_rider:[1.62,1.26,1.40],nt_siren:[1.15,1.15,1.25],
    nt_king:[1.365,1.25,1.40],nt_dragon:[1.28,1.20,1.27]
  };
  const tuning=(id,m,h)=>id==='youdu'?(h?[1.10,1.08,1.15]:[1,1,1]):
    id==='tianqing'?(h?(m==='tq_chiyou'?[1.38,1.10,1.14]:[1.15,1.12,1.20]):[1.05,1.05,1.08]):h?night[m]:[1.10,1.08,1.15];
  // 固定期望来自本轮逐王调血表，不从正式函数生成期望值。
  const extra={
    t_fei:[30,25],t_taowu:[25,20],t_tuo:[20,15],t_qiongqi:[15,10],
    t_lei:[22,18],t_hundun:[20,12],t_yong:[25,20],t_taotie:[25,15],
    tq_xiqu:[20,12],tq_kunpeng:[12,5],tq_xiangliu:[25,22],tq_chen:[12,8],
    tq_xing:[12,8],tq_chao:[12,8],tq_zhurong:[20,8],tq_ge:[18,10],
    tq_chiyou:[12,5],tq_gonggong:[18,8],nt_gargoyle:[35,40],nt_wolf:[28,35],
    nt_count:[23,28],nt_witch:[20,18],nt_rider:[25,22],nt_siren:[15,28],
    nt_king:[32,30],nt_dragon:[0,0]
  };
  const seen=new Set();
  const run=(id,heroic)=>newDungeon(ps,id,17,{from:0,done:[],heroic});
  const enemies=g=>g.units.filter(e=>e.team===1);
  const stats=g=>enemies(g).map(e=>[e.mob,e.hpMax,e.pow]);
  let bosses=0,packs=0;
  for(const id of ['ruins','xiong','xuangong','liubo','tiangui']){
    const g=run(id,true);
    assert(!g.heroic);
    assert.deepEqual(stats(g),stats(run(id)));
  }
  for(const id of ['youdu','tianqing','night']){
    const normal=run(id),hero=run(id,true);
    assert(!normal.heroic && hero.heroic && !run(id,'false').heroic);
    // 难度只影响敌人，不改变同一批队员的装备和强度。
    const team=g=>g.party.map(u=>[u.cls,u.pow,u.hpMax]);
    if(hero.dg.m7)for(const g of [normal,hero])m7Init(g);
    assert.deepEqual(team(normal),team(hero));
    const initial=team(hero);
    hero.player.gear={il:65};
    if(hero.dg.m7)mech7Tick(hero,TICK);
    assert.deepEqual(team(hero),initial);
    const a=enemies(normal),b=enemies(hero);
    assert.equal(b.length,a.length);
    for(let i=0;i<b.length;i++){
      const e=b[i],boss=!!e.def.boss;
      assert.equal(a[i].mob,e.mob);
      const base=MOB[e.mob].hp*lvK(e.lv)*(e.pk?hero.map.hpK||1:1)*dgTalK(id);
      const hp=base*(boss&&!e.sumBy?1.01:1);
      const [n,h]=boss?extra[e.mob]:[0,0];
      if(boss){
        seen.add(e.mob);
        assert.deepEqual(e.khRaidTune,tuning(id,e.mob,true));
        assert.deepEqual(a[i].khRaidTune,tuning(id,e.mob,false));
      }else assert(!e.khRaidTune);
      const delta=h=>boss&&e.mob!=='nt_dragon'?tuning(id,e.mob,h)[0]:1;
      assert.equal(a[i].hpMax,Math.round(hp*((1+n/100)*delta(false))),e.mob);
      assert.equal(e.hpMax,Math.round(hp*(boss?1.485:1.1)*((1+h/100)*delta(true))),e.mob);
      // 永夜王庭首领另有一套攻击倍率：普通乘 normal，英雄乘 heroic，同一首领系数两边相同，约掉。
      const nk=id==='night'&&boss?KH_NIGHT_POW.heroic/KH_NIGHT_POW.normal:1;
      if(nk===1)assert.equal(e.pow,a[i].pow*(boss?1.653125:1.1),e.mob);
      else assert(Math.abs(e.pow/(a[i].pow*1.653125*nk)-1)<1e-12,e.mob);
      if(boss){
        assert(e.hpMax>a[i].hpMax,e.mob);
        assert(Math.abs(e.pow/(a[i].pow*1.3225*1.25*nk)-1)<1e-12,e.mob);
      }
      if(!e.sumBy){if(boss)bosses++;else packs++}
    }
    if(id==='tianqing')assert.equal(b.filter(e=>e.m7main && e.def.boss).length,2);
    for(const g of [normal,hero]){
      const u=g.bossU[0];
      // 转伤不重复加成，召唤物不继承。本体机制伤害只吃一次机制倍率。
      const expected=tuning(id,u.mob,g.heroic);
      const hit=opt=>dealDmg(g,u,g.player,1000,{raw:1,nocrit:1,...opt});
      assert.equal(hit({t2r:1}),1000);
      assert.equal(hit({khAuto:1}),Math.round(1000*expected[1]));
      assert.equal(hit({}),Math.round(1000*expected[2]));
      const summon=mkMob(g,u.mob,u.lv,0,0,{sumBy:u.id,hpK:.4,dmgK:u.pow/lvK(u.lv)});
      assert(!summon.khRaidTune);
      assert.equal(summon.hpMax,Math.round(MOB[u.mob].hp*lvK(u.lv)*.4*dgTalK(id)));
      assert(Math.abs(summon.pow-u.pow)<1e-8);
      if(id==='night'){
        ntStart(g,u);
        assert.equal(g.byId[g.night.twin].hpMax,u.hpMax);
      }
    }
    assert(normal.player.hp<normal.player.hpMax);
    assert(hero.player.hp<=normal.player.hp);
    // 在两种难度下交给实际伤害流程结算，验证常规攻击只提高一次。
    const hit=(g)=>dealDmg(g,g.bossU[0],g.player,100,{nocrit:1});
    const ordinary=hit(normal),hard=hit(hero);
    const hk=hero.bossU[0].khRaidTune[1]/normal.bossU[0].khRaidTune[1]*1.653125*(id==='night'?KH_NIGHT_POW.heroic/KH_NIGHT_POW.normal:1);
    assert(ordinary>0 && Math.abs(hard-ordinary*hk)<1.4,id);
  }
  assert.equal(bosses,24);
  assert(packs>0);
  function pull(heroic,id='youdu'){
    const g=run(id,heroic);
    const b=g.boss=id==='night'?g.bossU.find(u=>u.mob==='nt_dragon'):g.bossU[0];
    b.combat=true;
    khDutyStart(g,b);
    g.t=14.8;khRaidActive(g);khDutyTick(g);
    assert.equal(g.zones.length,0);
    g.t=15;khDutyTick(g);
    return g;
  }
  assert.equal(pull(false).zones.length,0);
  for(const dodge of [false,true]){
    const g=pull(true),p=g.player,z=g.khDuty.bolt,hp=p.hp;
    assert(g.ev.some(e=>e.task==='heroBolt' && e.text.includes('2.6')));
    assert.equal(z.t,2.6);
    assert.equal(g.khDuty.nextBolt,37);
    assert.equal(z.x,p.x);
    assert.equal(z.y,p.y);
    if(dodge)p.x+=100;
    z.t=TICK/2;
    tickG(g);
    assert(!g.zones.includes(z));
    // 牧师可能在这帧套盾，连同吸收量一起验证命中。
    const hit=g.ev.find(e=>e.k==='dmg' && e.t===p.id && e.s===z.s);
    assert(dodge?!hit:hit && hit.v+hit.abs>0 && hit.v+hit.abs<=hp*.231);
  }
  const g=pull(true),b=g.boss,hp=b.hpMax;
  g.r3.gather={};g.t+=.2;khDutyTick(g);
  assert.equal(g.zones.length,0);
  g.r3.gather=null;g.t+=4.1;khDutyTick(g);
  assert.equal(g.zones.length,1);
  g.khRetreat='manual';retryStage(g);
  assert(g.heroic && !g.khDuty && !g.zones.length);
  assert.equal(b.hpMax,hp);
  const dragon=pull(true,'night');
  ntStart(dragon,dragon.boss);
  assert.equal(dragon.zones.length,1);
  for(const stage of [3,4]){
    dragon.night.stage=stage;dragon.t+=5;khRaidActive(dragon);khDutyTick(dragon);
    assert.equal(dragon.zones.length,0);
  }
  for(const [heroic,count,perfect] of [[false,4,false],[true,5,false],[true,4,true]]){
    const g=pull(heroic,'night'),b=g.boss;
    ntStart(g,b);
    const n=g.night;
    ntAdvance(g,b,n,3);
    assert.equal(ntDamage(g,g.player,b,b.hpMax,{}),b.hpMax-Math.ceil(b.hpMax*.1));
    n.count=count;n.lights=4;
    ntAdvance(g,b,n,4);
    assert.equal(n.perfect,perfect);
    assert.equal(n.goal.includes('15%'),perfect);
    assert.equal(ntDamage(g,g.player,b,1000,{}),Math.round((perfect?1541:1340)/(heroic?1.20:1)));
    assert.equal(ntDamage(g,g.player,b,1000,{khEcho:1}),1000);
  }
  assert.deepEqual(seen,new Set(Object.keys(extra)));
  return {bosses,packs};
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.result=('+heroicCombat+')()'),env,{timeout:15000});
console.log('英雄团本数值、落雷、转阶段与重整通过',env.result);

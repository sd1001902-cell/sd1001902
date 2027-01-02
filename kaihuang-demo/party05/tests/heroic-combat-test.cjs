'use strict';
// 直接跑发布页里的初始化、机制和战斗帧，使用临时角色，不接触存档。
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function heroicCombat(){
  const ch=newChar('seal','human','mage','雷雨');
  ch.lv=40;
  const ps=charStats(ch);
  // 难度倍率（生命、普攻、机制）常调，直接从表里取：单列了的首领用自己那一行，没单列的用 _。
  const tuning=(id,m,h)=>{
    const row=KH_RAID_BALANCE[id][h?1:0],v=Array.isArray(row)?row:row[m]||row._;
    // 只防手滑填错位数，不钉具体数值。生命、普攻、机制三列都要在一到八倍之间。
    assert.equal(v.length,3,id+' '+m);assert(v.every(k=>k>=1&&k<8),id+' '+m+' '+v);return v;
  };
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
  // 集合石上那行难度提示：同一首领英雄比普通多几成，取最低到最高。
  const names={youdu:'t_',tianqing:'tq_',night:'nt_'},list=id=>Object.keys(extra).filter(m=>m.startsWith(names[id]));
  const span=v=>{const a=Math.min(...v),b=Math.max(...v);return (a<0?'':'+')+a+'%'+(a===b?'':'～'+b+'%')};
  const hint=ids=>{
    const hp=[],hit=[];
    for(const id of ids)for(const m of list(id)){
      const [n,h]=extra[m],a=tuning(id,m,false),b=tuning(id,m,true),drag=m==='nt_dragon';
      hp.push(Math.round(100*(1.485*(1+h/100)/(1+n/100)*(drag?1:b[0]/a[0])-1)));
      hit.push(Math.round(100*(1.653125*(id==='night'?KH_NIGHT_POW.heroic/KH_NIGHT_POW.normal:1)*b[1]/a[1]-1)));
    }
    return '首领生命 '+span(hp)+' · 普攻 '+span(hit)+' · 装等 +4';
  };
  for(const id in names)assert.equal(khHeroRaidHint(id),hint([id]),id);
  assert.equal(khHeroRaidHint(),hint(Object.keys(names)));
  const seen=new Set();
  // 先单测旧编队的原始倍率，再从正式入口逐一核对新守军。
  const run=(id,heroic)=>newDungeon(ps,id,17,{from:0,done:[],heroic,landRun:false});
  const enemies=g=>g.units.filter(e=>e.team===1);
  const stats=g=>enemies(g).map(e=>[e.mob,e.hpMax,e.pow]);
  let bosses=0,packs=0,patrolMembers=0;
  for(const id of ['youdu','tianqing']){
    const units=heroic=>newDungeon(ps,id,17,{from:0,done:[],heroic}).landForces.post.flatMap(p=>p.team);
    const a=units(false),b=units(true),byKey=new Map(a.map(e=>[e.landKey,e]));
    assert(a.length>0&&byKey.size===a.length&&a.length===b.length,id);
    // boss-hp-test 检查整队总量。这里再核对相同成员在两种难度下的生命占比和攻击力。
    const ratio=1.1*KH_FORCE_HERO[id];
    for(const e of b){
      const base=byKey.get(e.landKey);
      assert(base&&base.mob===e.mob&&base.name===e.name&&base.landElite===e.landElite,e.landKey);
      assert(e.hpMax>base.hpMax&&Math.abs(e.hpMax-base.hpMax*ratio)<=(1+ratio)*.5,e.landKey);
      assert(Math.abs(e.pow/(base.pow*1.1)-1)<1e-12,e.landKey);
      byKey.delete(e.landKey);patrolMembers++;
    }
    assert.equal(byKey.size,0,id);
  }
  const upside=[];      // 英雄反而比普通轻的，跑完全部检查再一起报
  // 每位首领都有独立参数，仅输出考核首领使用全程时限。三祝的两位副首领跟主首领同步。
  const ids=Object.keys(names).flatMap(id=>list(id)).filter(m=>!['tq_chao','tq_xing'].includes(m));
  assert.equal(ids.length,24);
  assert.equal(Object.keys(KH_HEROIC.enrage).length,8);
  for(const [m,t] of Object.entries(KH_HEROIC.enrage))assert(ids.includes(m)&&Number.isInteger(t)&&t>0,m);
  for(const row of KH_RAID_BALANCE.tianqing){
    assert.deepEqual(row.tq_xing,row.tq_chen);
    assert.deepEqual(row.tq_chao,row.tq_chen);
  }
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
    if(id==='night'){
      // 两种难度均应部署完整的 17 区守军。同名小怪以固定成员键识别，勿把暗哨漏算或算两次。
      for(const g of [normal,hero]){
        const lineup=g.courtMarch.post,active=[...enemies(g),g.ntLife.shade].filter(u=>u?.courtKey);
        assert.deepEqual(['pack','elite','event'].map(k=>lineup.filter(v=>v.courtKind===k).length),[16,6,3]);
        assert.equal(active.length,new Set(active.map(u=>u.courtKey)).size);
        assert.equal(active.filter(u=>u.courtElite).length,6);
        for(const pk of lineup){
          const group=active.filter(u=>u.pk===pk);
          assert.equal(group.length,pk.mobs.length,pk.life);
          assert.equal(group.filter(u=>u.courtElite===pk.life).length,+('elite'===pk.courtKind));
          const sum=group.reduce((s,u)=>s+MOB[u.mob].hp*u.courtBudgetK,0);
          assert(Math.abs(sum-pk.courtBudget)<1e-6,pk.life);
          assert(pk.courtBudget>=90000&&pk.courtBudget<=850000,pk.life);
        }
      }
    }
    // 幽都狱八名守卫在难度系数生效、生命取整后单独强化。两个难度都按确切名称和倍率校验。
    const guards=id==='youdu'?{'哨兵·孟槐':2.61,'狱吏·马腹':2.05,'逆风卫·土蝼':2.65,'覆面匠·孟槐':2.35,
      '押粮官·那父':2.45,'擂鼓将·马腹':1.7,'照影师·合窳':3.6,'监火官·那父':2.5}:{};
    for(const name of Object.keys(guards))assert.equal(b.filter(e=>e.name===name).length,1,name);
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
      const mult=guards[e.name]||1;
      if(e.courtKey){
        assert.equal(e.courtKey,a[i].courtKey);
        assert(a[i].courtBudgetK>1&&e.courtBudgetK>=a[i].courtBudgetK,e.courtKey);
      }
      const scaled=(hp,unit)=>Math.round(Math.round(hp)*mult*(unit.courtBudgetK||1));
      assert.equal(a[i].hpMax,scaled(hp*((1+n/100)*delta(false)),a[i]),e.mob);
      assert.equal(e.hpMax,scaled(hp*(boss?1.485:1.1)*((1+h/100)*delta(true)),e),e.mob);
      // 永夜王庭首领另有一套攻击倍率：普通乘 normal，英雄乘 heroic，同一首领系数两边相同，约掉。
      const nk=id==='night'&&boss?KH_NIGHT_POW.heroic/KH_NIGHT_POW.normal:1;
      if(mult!==1||e.courtKey)assert(Math.abs(e.pow/(a[i].pow*1.1)-1)<1e-12,e.mob);
      else if(nk===1)assert.equal(e.pow,a[i].pow*(boss?1.653125:1.1),e.mob);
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
      // 每下按玩家最大生命的二十分之一算，倍率再调也打不死人，扣血不会被剩余生命截断。
      const unit=g.unit=Math.floor(g.player.hpMax/20);
      const hit=opt=>dealDmg(g,u,g.player,unit,{raw:1,nocrit:1,...opt});
      assert.equal(hit({t2r:1}),unit);
      assert.equal(hit({khAuto:1}),Math.round(unit*expected[1]));
      assert.equal(hit({}),Math.round(unit*expected[2]));
      const summon=mkMob(g,u.mob,u.lv,0,0,{sumBy:u.id,hpK:.4,dmgK:u.pow/lvK(u.lv)});
      assert(!summon.khRaidTune);
      assert.equal(summon.hpMax,Math.round(MOB[u.mob].hp*lvK(u.lv)*.4*dgTalK(id)));
      assert(Math.abs(summon.pow-u.pow)<1e-8);
      if(id==='night'){
        ntStart(g,u);
        assert.equal(g.byId[g.night.twin].hpMax,u.hpMax);
      }
    }
    // 三下固定伤害各乘一次自己那一档的倍率，不多不少。
    for(const g of [normal,hero]){
      const k=tuning(id,g.bossU[0].mob,g.heroic);
      assert.equal(g.player.hpMax-g.player.hp,g.unit+Math.round(g.unit*k[1])+Math.round(g.unit*k[2]),id);
    }
    for(const m of list(id)){
      for(const row of KH_RAID_BALANCE[id])assert(Object.hasOwn(row,m),m+' 不应回退到副本默认值');
      const low=tuning(id,m,false),high=tuning(id,m,true);
      if(m!=='nt_dragon'){
        // 幽都狱、天倾墟和王庭前七位首领按两种难度独立调时。检查普通和英雄最终血量，包含英雄1.485和逐王加成。
        const [n,h]=extra[m];
        assert(high[0]*1.485*(1+h/100)>low[0]*(1+n/100),m+' 英雄总生命应高于普通');
      }else assert(high[0]>low[0],m+' 英雄生命系数要高于普通');
      // 机制多按最大生命百分比结算，不吃英雄的攻击加成，这一列倒挂就是真的比普通轻。
      if(high[2]<low[2])upside.push(MOB[m].n+' 普通 '+low[2]+' 英雄 '+high[2]);
      assert(high[1]*1.653125*(id==='night'?KH_NIGHT_POW.heroic/KH_NIGHT_POW.normal:1)>low[1],m+' 英雄普攻倒挂');
    }
    // 在两种难度下交给实际伤害流程结算，验证常规攻击只提高一次。
    const hit=(g)=>dealDmg(g,g.bossU[0],g.player,100,{nocrit:1});
    const ordinary=hit(normal),hard=hit(hero);
    const hk=hero.bossU[0].khRaidTune[1]/normal.bossU[0].khRaidTune[1]*1.653125*(id==='night'?KH_NIGHT_POW.heroic/KH_NIGHT_POW.normal:1);
    assert(ordinary>0 && Math.abs(hard-ordinary*hk)<1.4,id);
  }
  assert.equal(bosses,24);
  assert(packs>0);
  function pull(heroic,id='youdu',legacy=false){
    const g=legacy?newDungeon(ps,id,17,{from:0,done:[],heroic,crown:false}):run(id,heroic);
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
    const g=pull(true),p=g.player,z=g.khDuty.bolt;
    const hp=Math.min(...g.party.filter(u=>u.alive).map(u=>u.hpMax));
    assert.equal(z.dmg,hp*.20);
    const cap=Math.ceil(hp*.20*tuning('youdu',g.boss.mob,true)[2]);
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
    assert(dodge?!hit:hit && hit.v+hit.abs>0 && hit.v+hit.abs<=cap);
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
  // 实景穹顶接光按破甲选择增加伤害。旧战场的完美四钟仍走独立路径。
  for(const heroic of [false,true])for(const pierce of [0,2,4]){
    const g=pull(heroic,'night'),b=g.boss;
    ntStart(g,b);const n=g.night;
    assert(n.drake&&g.crown);n.drake.pierce=pierce;
    ntAdvance(g,b,n,3);
    assert.equal(ntDamage(g,g.player,b,b.hpMax*4,{}),b.hpMax-Math.ceil(b.hpMax*.1));
    assert.equal(ntDamage(g,g.player,b,1000,{}),Math.round(1000*khDrakeLimit({heroic}).cut[2]*(1+.05*pierce)));
    n.lights=4;ntAdvance(g,b,n,4);
    assert.equal(ntDamage(g,g.player,b,1000,{}),Math.round(1000*khDrakeLimit({heroic}).cut[3]*(1+.12*pierce)));
    assert.equal(ntDamage(g,g.player,b,1000,{khEcho:1}),1000);
  }
  for(const [heroic,count,perfect] of [[false,4,false],[true,5,false],[true,4,true]]){
    const g=pull(heroic,'night',true),b=g.boss;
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
  assert(!upside.length,'英雄机制伤害倒挂：'+upside.join('；'));
  return {bosses,packs,patrolMembers};
}
const env={assert,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.result=('+heroicCombat+')()'),env,{timeout:15000});
const {bosses,packs,patrolMembers}=env.result;
console.log('英雄团本数值、落雷、转阶段与重整通过',{bosses,packs,patrolMembers});

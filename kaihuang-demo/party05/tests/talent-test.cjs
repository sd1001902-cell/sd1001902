'use strict';
// node tests/talent-test.cjs [index.html]。只在本地内存中创建临时角色。
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join,dirname} = require('node:path');
const {Script} = require('node:vm');

function exercise() {
  const seen = new Set(), learned = new Set();
  let points = 0;
  function near(a,b,label) { assert.ok(Math.abs(a-b)<1e-9, label+' '+a+' ≠ '+b) }
  function character(cls,tree,check=false) {
    const ch = newChar('seal','human',cls,'演武');
    ch.lv = LV_CAP;
    for (const t of TREE[cls][tree].t.slice().sort((a,b)=>(a.row||0)-(b.row||0))) {
      if (check) {
        assert.ok(!seen.has(t.id),t.id);
        seen.add(t.id);
        assert.equal(TAL[t.id].cls,cls,t.id);
        assert.ok(t.stat || t.sk || t.flag || t.learn,t.id);
      }
      for (let rank=1;rank<=t.max;rank++) {
        // 术士的三项强化共用 8 点，点满以后再点不动
        if (t.enh && khEnhSpent(ch,tree)>=KH_ENH_MAX) { assert.ok(!talAdd(ch,t.id),t.id); break }
        const prev = check && charStats(ch);
        assert.ok(talAdd(ch,t.id),t.id);
        if (!check) continue;
        points++;
        const ps = charStats(ch);
        assert.equal(ch.tal[t.id],rank,t.id);
        if (t.flag) assert.equal(ps.flags[t.flag],(prev.flags[t.flag]||0)+1,t.id);
        if (t.learn) assert.ok(knownSkills(ch).includes(t.learn),t.id);
        if (t.stat) {
          const k = t.stat==='arm'?'armor':t.stat==='crit'?'crit':t.stat+'K';
          near(ps[k]-prev[k],t.v,t.id);
        }
        if (t.sk) {
          assert.ok(SK[t.sk],t.id);
          for (const k of ['dmg','cd','cost','cast','dur']) if (t[k]) near(skb(ps,t.sk,k)-skb(prev,t.sk,k),t[k],t.id+' '+k);
          if (t.cdSet!==undefined) assert.equal(ps.mods[t.sk].cdSet,t.cdSet,t.id);
        }
      }
    }
    return ch;
  }
  function make(cls,tree,dungeon=false,skill='') {
    const ch = character(cls,tree);
    if (skill && !ch.bar.includes(skill)) assert.ok(barSwap(ch,0,skill),skill);
    const ps = charStats(ch);
    const g = dungeon ? newDungeon(ps,'ruins',7777) : baseG('field',7777);
    const u = dungeon ? g.player : mkHero(g,ps,0,0,true);
    g.camp=[0,-70]; g.rnd=()=>.99; g.calm=0; u.res=u.resMax;
    const foe = x=>mkMob(g,DUNGEON.ruins.stages[0].mobs[0][0],LV_CAP,x,0,{hpK:500});
    const v = dungeon ? g.units.find(x=>x.team===1) : foe(35);
    u.target=v.id;
    const friend = (c,t,x=-33)=>mkHero(g,charStats(character(c,t)),x,0,false);
    return {u,v,g,foe,friend};
  }
  function update(g,u,count=1) { for(let i=0;i<count;i++) unitUpdate(g,u,TICK) }
  const events = (g,id)=>g.ev.filter(e=>e.k==='t2' && e.e===id);

  // 每个天赋逐点检查角色属性。每个新学技能另起一场，确认技能栏、施法、结算和冷却。
  for (const cls in TREE) for (let i=0;i<TREE[cls].length;i++) {
    character(cls,i,true);
    for (const t of TREE[cls][i].t) if (t.learn) {
      const {g,u} = make(cls,i,false,t.learn);
      u.cp=5;
      if (t.learn==='wl_plague') { assert.equal(castSk(g,u,'wl_rot',true),'ok'); u.gcd=0 }      // 传染要先有咒
      assert.equal(castSk(g,u,t.learn,true),'ok',t.id);
      for (let n=0;n<120 && u.cast;n++) unitUpdate(g,u,TICK);
      assert.ok(g.ev.some(e=>e.k==='sk' && e.id===t.learn && e.u===u.id),t.id);
      assert.ok(u.cds[t.learn]>0,t.id);
      learned.add(t.learn);
    }
  }
  assert.equal(seen.size,226);      // 老六职业 198，术士两系 28
  assert.equal(seen.size,Object.keys(TAL).length);
  assert.equal(learned.size,31);

  // 虚脱按毒的主人计算。不同来源、不同顺序均只取最高一级。
  {
    const {u,v,g,friend}=make('rogue',1), h=friend('hunter',2), r=friend('rogue',1);
    const received=()=>tal2Taken(g,v,u,100,{});
    doSkill(g,h,'h_quick',v);
    assert.equal(received(),100);
    doSkill(g,u,'r_poison',v);
    assert.equal(received(),88);
    r.flags.t_weaken=1;
    doSkill(g,r,'r_poison',v);
    assert.equal(received(),88);
    rmBuff(v,'poison',u.id);
    assert.equal(received(),96);
    rmBuff(v,'poison',h.id);
    doSkill(g,h,'h_quick',v);
    assert.equal(received(),96);
    rmBuff(v,'poison',r.id);
    assert.equal(received(),100);
  }
  // 同关重试：全队倒下，上一场的召唤、地面、连招和充能不得继续结算。
  for (const [cls,tree,id] of [
    ['mage',0,'m_phoenix'],['mage',1,'m_abyss'],['mage',2,'m_bolt'],
    ['warrior',2,'w_quake'],['warrior',2,'w_rage'],['paladin',1,'pl_ground']
  ]) {
    const {u,v,g}=make(cls,tree,true,id);
    u.x=v.x; u.y=v.y+45;
    update(g,u);
    const stage=g.stageI;
    if (id==='m_bolt') for (let i=0;i<7;i++) doSkill(g,u,id,v);
    else assert.equal(castSk(g,u,id,true),'ok',id);
    const cd=u.cds[id];
    assert.ok(u.t2s.phx || u.t2s.quake || u.t2s.bz || u.t2s.dis || u.t2z.length,id);
    for (const ally of g.party) kill(g,ally,v);
    assert.equal(g.state,'wipe');
    retryStage(g);
    assert.equal(u.cds[id],cd,id);
    g.ev.length=0;
    update(g,u,35);
    assert.equal(g.stageI,stage);
    assert.ok(u.alive && !u.t2s.phx && !u.t2s.quake && !u.t2s.bz && !u.t2s.dis && !u.t2z.length && !u.stk,id);
    assert.ok(!g.ev.some(e=>e.k==='dmg' || e.e==='quake' || e.e==='sea'),id);
    assert.ok(!g.proj.some(p=>p.s===u.id && p.t2bird));
  }
  // 不退救命时仍存活，真实死亡后同关重试保留内置冷却。
  {
    const {u,v,g}=make('warrior',0,true);
    dealDmg(g,v,u,u.hpMax*5,{raw:1});
    assert.ok(u.alive && u.hp>0 && hasBuff(u,'wall'));
    assert.equal(u.t2c.ls,60);
    dealDmg(g,v,u,u.hpMax*5,{raw:1});
    assert.ok(!u.alive);
    retryStage(g);
    assert.equal(u.t2c.ls,60);
  }
  // 春芽低血种下即开，半血不触发，再受伤时不等一秒回血，其他施法者的春芽保留。
  {
    const {u,g}=make('priest',0);
    u.hp=u.hpMax*.49;
    assert.equal(castSk(g,u,'p_ward',true),'ok');
    assert.ok(!hasBuff(u,'t_sprout') && u.hp>u.hpMax*.5);
    update(g,u,32);
    assert.equal(events(g,'sprout').length,1);
  }
  {
    const {u,v,g,friend}=make('priest',0), p=friend('priest',0), a=friend('hunter',0);
    a.hp=a.hpMax*.5;
    doSkill(g,p,'p_ward',a);
    doSkill(g,u,'p_ward',a);
    assert.equal(events(g,'sprout').length,0);
    dealDmg(g,v,a,10,{raw:1});
    update(g,u);
    assert.equal(events(g,'sprout')[0]?.u,a.id);
    assert.ok(!hasBuff(a,'t_sprout',u.id) && hasBuff(a,'t_sprout',p.id));
    dealDmg(g,v,a,a.hpMax*2,{raw:1});
    update(g,p);
    assert.ok(!a.alive);
    assert.equal(events(g,'sprout').length,1);
  }
  // 放电在满层后的下一击触发，充能超时则从一层重新开始。
  for (const expired of [false,true]) {
    const {u,v,g}=make('mage',2);
    update(g,u);
    for (let i=0;i<7;i++) doSkill(g,u,'m_bolt',v);
    assert.equal(u.stk.n,7);
    assert.ok(u.t2s.dis);
    if (expired) {
      u.target=0;
      update(g,u,260);
      assert.ok(!u.stk && !u.t2s.dis);
      u.target=v.id;
    }
    doSkill(g,u,'m_bolt',v);
    assert.equal(events(g,'discharge').length,expired?0:1);
    assert.equal(u.stk?.n||0,expired?1:0);
  }
  // 雷锁真断掉读条才叠满充能，空放照样劈雷减速。对战里放出就叠满。
  for (const mode of ['空放','断掉','对战']) {
    const o=make('mage',2);
    let {u,v,g}=o;
    if (mode==='对战') { g=newArena(charStats(character('mage',2)),botSheet('mage',LV_CAP,'star','对手'),37,{}); u=g.player; v=g.units.find(x=>x.team===1); u.target=v.id; u.x=v.x-60; u.y=v.y; g.calm=0; g.state='play' }
    if (mode==='断掉') v.bc={n:'长嗥',intr:1};
    const hp=v.hp;
    assert.equal(castSk(g,u,'m_counter'),'ok',mode);
    assert.equal(u.stk?.n,mode==='空放'?1:t2charge(u),mode);
    assert.ok(v.hp<hp && !v.bc,mode);
  }
  // 碎冰：主修冰系、冰刺、寒弹暴击 +40%，其他法术 +15%。对战里都是 +40%。
  {
    const {u,v,g}=make('mage',0);
    u.flags={...u.flags,shatter:1};
    const gain=(khFrom,branch=1)=>{
      u.flags.khBranch=branch; v.buffs.length=0;
      const was=critChance(g,u,v,{khFrom}); addBuff(v,'chill',5);
      return critChance(g,u,v,{khFrom})-was;
    };
    for (const id of ['m_bolt','m_pyro','m_ring']) for (const b of [1,3]) near(gain(id,b),.15,id+b);
    for (const id of ['m_ice','m_frostbolt']) near(gain(id),.4,id);
    near(gain('m_bolt',2),.4,'主修冰系');
    for (const k of ['arena','bg']) { g.kind=k; near(gain('m_bolt'),.4,k) }
  }
  // 飞蝗、北冥加重只在野外和副本，对战照旧。
  for (const [k,pvp] of [['locust',200],['abyss',150]]) {
    for (const kind of ['arena','bg']) assert.equal(t2v({kind},k),pvp,k);
    for (const kind of ['field','dungeon']) { assert.equal(t2v({kind},k),T2K[k],k); assert.ok(T2K[k]>pvp,k) }
  }
  // 扑咬溅到 160 码内交战的敌人，各受本体实际伤害的八成，暴击也算，橙装加成不重复乘。队友没有。兽王每口溅出同样一口。
  for (const mode of ['平常','暴击','兽鸣','队友']) {
    const {u,v,g,foe,friend}=make('hunter',1), near=foe(120), far=foe(330), calm=foe(-90);
    for (const e of [v,near,far]) e.combat=true;
    const p=mode==='队友'?friend('hunter',1):u;
    p.target=v.id; p.res=p.resMax; p.crit=0; g.rnd=()=>mode==='暴击'?0:.99; if (mode==='暴击') p.crit=1;
    if (mode==='兽鸣') { p.flags={...p.flags,khOrange:'hunter1',khOrT:1}; Object.assign(khOrState(p),{n:4,until:g.t+9}) }
    for (const e of g.units) e.taken=0;
    doSkill(g,p,'h_bite',v);
    assert.ok(v.taken>0);
    assert.equal(near.taken,mode==='队友'?0:Math.round(v.taken*.8),mode);
    assert.equal(far.taken+calm.taken,0,mode); assert.ok(!calm.combat);
    near.taken=0; t2petBite(g,p,v); const splash=near.taken;
    dealDmg(g,p,near,48*p.pet.k,{khSkill:'pet_splash',phys:1,nocrit:1});
    assert.ok(splash>0); assert.equal(near.taken,splash*2,'兽王');
  }
  // 薪火仅对炎弹叠层、加暴击和消耗，炎爆以及朱雀的火球不借用加成。
  {
    const {u,v,g}=make('mage',0);
    const fire=id=>{ doSkill(g,u,id,v); for(let i=0;i<6;i++) tickG(g) };
    fire('m_bolt');
    assert.equal(u.t2s.kin,1);
    for (const id of ['m_bolt','m_pyro','m_phoenix']) {
      u.t2p={k:'fire',khFrom:id};
      near(tal2Crit(g,u,v,{}),id==='m_bolt'?.03:0,id);
    }
    u.t2p=null;
    fire('m_pyro');
    assert.equal(u.t2s.kin,1);
    u.crit=1;
    g.rnd=()=>.5;
    fire('m_bolt');
    assert.equal(u.t2s.kin,0);
  }
  // 蛊身由原上毒者传毒，队友收尾不能吞掉触发，也不能转移猎人的毒。
  for (const own of [false,true]) {
    const {u,v,g,friend,foe}=make('rogue',1), h=friend('hunter',2);
    doSkill(g,h,'h_quick',v);
    const near=foe(55), far=foe(110), second=foe(60);
    doSkill(g,u,'r_poison',v);
    doSkill(g,u,'r_poison',v);
    v.hp=1;
    dealDmg(g,own?u:h,v,500,{raw:1});
    assert.ok(!v.alive);
    assert.equal(events(g,'spread').length,1);
    for (const a of [near,second]) {
      assert.equal(hasBuff(a,'poison',u.id)?.n,2);
      assert.ok(!hasBuff(a,'poison',h.id));
    }
    assert.ok(!hasBuff(far,'poison'));
  }
  // 咒焰选敌、读条与结算使用同一目标。无效施法不耗蓝、不进入技能冷却。
  for (const mode of ['none','range','death','reset','fly','success']) {
    const {u,v,g,foe}=make('priest',2), alt=foe(320);
    if (mode==='none') u.target=0;
    if (mode==='range') v.x=900;
    const result=castSk(g,u,'p_prayer',true);
    if (mode==='none' || mode==='range') {
      assert.equal(result,mode==='none'?'notarget':'range');
      assert.ok(!u.cast && !u.gcd);
    } else {
      assert.equal(result,'ok');
      assert.equal(u.cast?.tid,v.id);
      if (mode==='death') kill(g,v,u);
      if (mode==='reset') v.reset=1;
      if (mode==='fly') v.fly=1;
      u.target=alt.id;
      update(g,u,60);
      assert.ok(!u.cast && !hasBuff(alt,'sear',u.id));
    }
    if (mode==='success') {
      assert.ok(hasBuff(v,'sear',u.id) && u.cds.p_prayer>0 && u.res<u.resMax);
      assert.equal(events(g,'hexflame').length,1);
    } else {
      assert.ok(!u.cds.p_prayer && u.res===u.resMax);
      assert.equal(events(g,'hexflame').length,0);
    }
  }
  // 炎环无锁敌时可原地施放，选中目标失效时不吞技能。团本起手应接敌后再结算。
  for(const mode of ['none','range','fly','success']){
    const {u,v,g}=make('mage',0);
    if(mode==='none')u.target=0;
    if(mode==='range')v.x=900;
    if(mode==='fly')v.fly=1;
    const result=castSk(g,u,'m_ring',true);
    if(mode==='range'||mode==='fly'){
      assert.equal(result,mode==='range'?'range':'notarget');
      assert.ok(!u.cds.m_ring&&!u.gcd&&u.res===u.resMax);
    }else{
      assert.equal(result,'ok');
      assert.equal(events(g,'firering')[0]?.x,mode==='none'?u.x:v.x);
    }
  }
  {
    const g=newDungeon(charStats(character('mage',0)),'youdu',13,{auto:false,from:0,done:[]});
    const u=g.player,v=g.bossU.find(x=>x.alive);
    u.x=v.x;u.y=v.y+220;u.target=v.id;
    assert.ok(!v.combat && raidCanPull(g,v,u));
    assert.equal(castSk(g,u,'m_ring',true),'ok');
    assert.ok(v.combat && v.hp<v.hpMax && hasBuff(v,'t_burn',u.id));
  }
  // 用咒焰主动开团，首击能打出伤害。开怪资格丢失后不能强制攻击。
  for (const blocked of [false,true]) {
    const g=newDungeon(charStats(character('priest',2)),'youdu',13,{auto:false,from:0,done:[]});
    const u=g.player, v=g.bossU.find(x=>x.alive);
    // 开场直接摆到首领身旁，要同步上帧位置，否则幽都狱会把它视为穿墙移动。
    u.x=u.px=v.x; u.y=u.py=v.y+90; u.target=v.id;
    assert.ok(!v.combat && raidCanPull(g,v,u));
    assert.equal(castSk(g,u,'p_prayer',true),'ok');
    if (blocked) u.target=0;
    update(g,u,58);assert.ok(dist(u,v)<100);
    if (blocked) {
      assert.ok(!v.combat && !u.cds.p_prayer && !hasBuff(v,'sear',u.id));
      assert.equal(v.hp,v.hpMax);
    } else assert.ok(v.combat && v.hp<v.hpMax && hasBuff(v,'sear',u.id));
  }
  // 普通群愈仍可无敌方目标治疗。
  {
    const {u,g}=make('priest',0);
    u.target=0;
    u.hp=u.hpMax*.5;
    assert.equal(castSk(g,u,'p_prayer',true),'ok');
    update(g,u,90);
    assert.ok(u.hp>u.hpMax*.5);
    assert.equal(events(g,'hexflame').length,0);
  }
  // 圣泉忽略超出治疗距离的旧目标；号令仍嘲讽合法单体目标及身边的怪。
  {
    const {u,g,friend}=make('paladin',1), far=friend('priest',0,1500), hurt=friend('hunter',0,80);
    hurt.hp=10;
    u.ftarget=far.id;
    assert.equal(castSk(g,u,'pl_ground',true),'ok');
    assert.equal(u.t2z[0]?.x,hurt.x);
  }
  {
    const {u,v,g,foe}=make('paladin',0), near=foe(150), far=foe(-325);
    v.x=325;
    assert.equal(castSk(g,u,'pl_taunt',true),'ok');
    for (const a of [v,near]) assert.equal(hasBuff(a,'taunt')?.by,u.id);
    assert.ok(!hasBuff(far,'taunt'));
  }
  console.log('talent-test OK',seen.size,'talents',points,'ranks',learned.size,'skills');
}
const path=process.argv[2]||join(dirname(process.argv[1]),'..','index.html');
const js=readFileSync(path,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
new Script(js.replace('/* party05-end */',()=>';('+exercise.toString()+')()')).runInNewContext({
  assert,console,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}}},setInterval(){}
});

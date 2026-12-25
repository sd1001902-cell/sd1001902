'use strict';
// node tests/fire-mage-test.cjs [index.html]。临时火法按天倾墟及更早的掉落配装。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');
function run(){
  const close=(a,b)=>check.ok(Math.abs(a-b)<1e-9,a+' ≠ '+b);
  const ch=Object.assign(newChar('seal','human','mage','燃心'),{lv:40,eq:{}});
  close(charStats(ch).crit,.05);
  for(const t of TREE.mage[0].t)for(let i=0;i<t.max;i++)talAdd(ch,t.id);
  check.equal(ch.tal.m12,2);check.equal(ch.tal.m15,3);check.equal(ch.tal.m1a,3);
  close(charStats(ch).crit,.09);
  const set={};
  for(const slot of KH_WEAVE_PARTS.filter(Boolean))set[slot]='set2_mage_'+slot;
  const ordinary={weapon:'q5_staff',neck:'k6_tq_gonggong_neck_0',back:'k6_tq_chen_back_0',
    wrist:'k6_tq_chiyou_wrist_0',ring:'q8_ring',ring2:'set2_mage_ring',trinket:'q8_trk',trinket2:'set2_mage_trinket'};
  const critical={weapon:'q5_staff',neck:'k6_tq_ge_neck_0',back:'k6_t_yong_back_0',
    wrist:'g_cloth_wrist_17',ring:'r4_ring',ring2:'q3_ring',trinket:'rare6_tq_zhurong',trinket2:'q5_trk'};
  const rare={...critical,neck:'rare6_tg_dashe',back:'rare6_bifang',trinket:'rare6_tq_gonggong',trinket2:'rare6_t_lei'};
  const pool=new Set();
  for(const boss in KH_LOOT_RULE){
    if(boss.startsWith('nt_'))continue;
    const {base,sets,rares}=khLootInfo(boss,null,'mage');
    for(const {id,p} of [...base,...sets,...rares])if(p>0)pool.add(id);
  }
  for(let t=0;t<=TIER_MAX;t++)pool.add(greenFor('mage','wrist',t));
  // 炎系 T2 六件提供 53 点暴击。装备点数和最终面板分别校验。固定暴击、灵光和焚炽都不进绿字分段。
  for(const [extra,points,panel] of [[{},53,.19335],[ordinary,118,.30855],[critical,170,.39],[rare,156,.419]]){
    ch.eq={};
    for(const [slot,id] of Object.entries({...set,...extra})){
      check.ok(pool.has(id)&&khCanSlot(ch,ITEM[id],slot),id);
      ch.eq[slot]=id;
    }
    check.equal(khSetCount(ch,2),6);
    const ps=charStats(ch);
    check.equal(ps.sec.rating.crit,points);
    close(ps.crit,panel);
    const g=newDungeon(ps,'ruins',123,{}),u=g.player,e=g.units.find(x=>x.team);
    const chance=()=>critChance(g,u,e,{khFrom:'m_bolt'});
    close(chance(),panel);
    check.equal(castSk(g,u,'m_wit'),'unknown');
    khBurstTick(g,true);
    check.equal(g.pb.m_wit,600);
    close(chance(),panel+.03);
    const ally=g.party.find(x=>x!==u);
    close(critChance(g,ally,e,{}),ally.crit+.03);
    e.hpMax=1000000;e.hp=300000;
    close(chance(),panel+.03);
    e.hp--;
    close(chance(),panel+.03+.21);
    g.pb.m_wit=0;
    close(chance(),panel+.21);
    console.log('人类火法 T2',points,'点，面板',khStatPct(panel),'灵光',khStatPct(panel+.03));
  }
  // 静态技能页、实战扣费、即时强化与基础自动预留同用一套耗蓝。
  {
    CH=ch;
    const stats=charStats(ch),g=newDungeon(stats,'ruins',887,{}),p=g.player;
    const e=g.units.find(x=>x.team===1);
    e.hp=e.hpMax=1e7;e.combat=true;p.target=e.id;p.x=e.x;p.y=e.y+120;
    const cost=id=>khSkillCost(g,p,id);
    check.equal(p.flags.khBranch,1);
    check.ok(p.sk.includes('m_pyro'));
    for(const [id,expect] of [['m_bolt',27],['m_pyro',61],['m_ice',20],['m_ring',40],['m_phoenix',100],['m_counter',0]]){
      check.equal(cost(id),expect,id);
      if(expect)check.ok(skpDesc(id,stats,'','').includes('>'+expect+' 法力<'),id+' 详情耗蓝');
    }
    for(const k of ['arena','bg','field','dungeon']){
      g.kind=k;g.auto=true;
      const pve=k==='field'||k==='dungeon';
      check.equal(cost('m_bolt'),pve?27:30);
      check.equal(cost('m_pyro'),pve?61:80);
    }
    g.auto=false;
    // 冰、雷主修在野外和副本里所有法术少耗四分之一，炎系那一成轮不到它们，对战照原价。
    for(const br of [0,2,3]){
      p.flags.khBranch=br;
      check.equal(cost('m_bolt'),br?23:30);check.equal(cost('m_pyro'),br?60:68);
      if(!br)continue;
      check.equal(cost('m_ice'),15);check.equal(cost('m_ring'),30);
      for(const k of ['arena','bg']){g.kind=k;check.equal(cost('m_bolt'),30);check.equal(cost('m_pyro'),80);check.equal(cost('m_ice'),20)}
      g.kind='dungeon';
    }
    p.flags.khBranch=1;p.flags.t_frostbolt=1;
    check.equal(cost('m_bolt'),30);
    delete p.flags.t_frostbolt;
    check.equal(khSkillCost(g,{...p},'m_pyro'),80);
    check.equal(khSkillCost(g,{...p},'m_bolt'),30);
    p.res=27;
    check.equal(castSk(g,p,'m_bolt'),'ok');check.equal(p.cast.cost,27);
    cancelCast(g,p);check.equal(p.res,27);
    p.gcd=0;p.res=61;
    check.equal(castSk(g,p,'m_pyro'),'ok');check.equal(p.cast.cost,61);
    finishCast(g,p);check.equal(p.res,0);
    p.gcd=0;g.khBasic=true;
    check.ok(khArcFire(g,p,1));
    // 焰心炎爆只收四成法力（T2 折后 61 × 0.4 约为 24），自动炎弹仍要给它留够蓝。
    check.equal(cost('m_pyro'),24);
    p.res=51;check.ok(khBasicReady(g,p,'m_bolt',e.id));
    p.res=50;check.ok(!khBasicReady(g,p,'m_bolt',e.id));
    p.res=23;check.equal(castSk(g,p,'m_pyro'),'res');check.ok(khReady(g,'m_pyro'));
    p.res=24;check.equal(castSk(g,p,'m_pyro'),'ok');
    check.equal(p.res,0);check.ok(!p.cast&&!khReady(g,'m_pyro'));
    addBuff(p,'flurry',2);check.equal(cost('m_pyro'),0);
    // 炎弹暴击给焰心每 8 秒最多一次；间隔内的暴击不再刷新炎爆。
    delete p.buffs?.flurry;if(Array.isArray(p.buffs))p.buffs=p.buffs.filter(b=>b.id!=='flurry');
    khClear(g,'m_pyro');p.khPyroIcd=0;
    khProcDirect(g,p,e,'m_bolt');check.ok(khReady(g,'m_pyro'),'首发暴击给焰心');
    check.equal(p.khPyroIcd,g.t+KH_PYRO_PROC_ICD);
    khClear(g,'m_pyro');g.t+=KH_PYRO_PROC_ICD-.5;
    khProcDirect(g,p,e,'m_bolt');check.ok(!khReady(g,'m_pyro'),'8 秒内的暴击不给焰心');
    g.t+=1;
    khProcDirect(g,p,e,'m_bolt');check.ok(khReady(g,'m_pyro'),'过了 8 秒再暴击又给焰心');
    check.equal(KH_PYRO_PROC_DMG,1.25);check.equal(KH_PYRO_PROC_COST,.4);
    check.equal(SK.m_bolt.cost,30);check.equal(SK.m_pyro.cost,80);
  }
  // 冰、雷主修的技能页写的耗蓝就是实战扣的，都是原价的四分之三。
  for(const ti of [1,2]){
    const c=Object.assign(newChar('seal','human','mage','省蓝'),{lv:40});
    for(const t of TREE.mage[ti].t)for(let i=0;i<t.max;i++)talAdd(c,t.id);
    check.ok(khMainSet(c,ti));CH=c;
    const ps=charStats(c),g=newDungeon(ps,'ruins',887,{});let n=0;
    for(const id of knownSkills(c)){
      const full=skv(ps,id,'cost');if(!full)continue;n++;
      check.equal(khSkillCost(g,g.player,id),Math.round(full*.75),id);
      check.ok(skpDesc(id,ps,'','').includes('>'+Math.round(full*.75)+' 法力<'),id+' 详情耗蓝');
    }
    check.ok(n>=5);check.ok(khPathDef('mage',ti).steps[0].includes('所有技能耗蓝降低 25%'));
  }
  // 用同一随机值连打两发炎弹。首发未暴击，第二发因薪火提高 3 个百分点而暴击并清层。
  const g=newDungeon(charStats(ch),'ruins',321,{}),u=g.player,e=g.units.find(x=>x.team);
  e.hp=e.hpMax=1000000;
  u.target=e.id;u.x=u.px=e.x;u.y=u.py=e.y+180;
  g.rnd=()=>u.crit+.03+.015; // 灵光被动常驻。
  for(const [from,to] of [[0,1],[1,0]]){
    check.equal(castSk(g,u,'m_bolt'),'ok');
    for(let i=0;i<120&&(u.t2s.kin||0)===from;i++)tickG(g);
    check.equal(u.t2s.kin,to);
    close(u.crit,.419);
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 主程序');
new Script(js.replace('/* party05-end */',()=>'('+run.toString()+')()'),{filename:file}).runInNewContext({
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
  window:{addEventListener(){}},setInterval(){},check:assert,console
},{timeout:30000});
console.log('通过 · 炎系耗蓝、预留法力、专精隔离、T2 火法配装、固定暴击特效、燃心、薪火、焚炽和灵光');

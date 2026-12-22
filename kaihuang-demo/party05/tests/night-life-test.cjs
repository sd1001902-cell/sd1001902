'use strict';
// 使用构建产物的战斗帧和打断、重整接口，既不写入存档也不替换技能实现。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8')
  .match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function run(){
  const ch=newChar('seal','human','mage','关卡领队');ch.lv=40;lvLearn(ch);
  const ids=raidBosses('night');
  function fresh(n,heroic,ntVisit){
    return newDungeon(charStats(ch),'night',45119,{from:0,ntVisit,done:Array.isArray(n)?n:ids.slice(0,n),heroic});
  }
  function at(g,life,dx=0,dy=95){
    const pk=g.map.packs.find(x=>x.life===life);
    ntMoveParty(g,g.map.regions[pk.reg-1],[pk.at[0]+dx,pk.at[1]+dy]);
    return pk;
  }
  function frames(g,count){
    for(let i=0;i<count;i++)tickG(g);
    assert.equal(g.state,'play');
  }
  function cast(g,id,key){
    at(g,id);
    const team=g.ntLife.groups[id],e=team.find(m=>m.def.chant?.key===key);
    for(const u of g.party)if(u!==g.player)u.stun=10;
    assert(e,id);engage(g,e,g.tank);assert(team.every(m=>m.combat));
    for(let i=0;i<150&&!e.bc;i++)frames(g,1);
    assert.equal(e.bc?.id,'cast',key+'开始读条');
    assert.equal(g.intr.eid,e.id);
    return e;
  }
  function resolve(g,e,stop){
    const c=e.bc;
    // 让其他队员等玩家，分别测试真正的打断与漏断。
    g.intr.who='player';
    if(stop)assert(tryIntr(g,g.player,e));
    for(let i=0;i<120&&(e.ntChant.cast===c);i++)frames(g,1);
    assert.notEqual(e.ntChant.cast,c);assert.equal(c.t<c.dur,stop,e.mob);
  }
  let cases=0;
  for(const heroic of [false,true]){
    const base=fresh(0,heroic);
    for(const pk of base.map.packs){
      assert(pk.life&&pk.zone&&pk.mobs.length);
      for(const [id] of pk.mobs){
        assert(MOB[id]&&!MOB[id].boss&&MOB[id].art);
        const [kind,key]=MOB[id].art;
        assert(kind==='human'?LOOK[key]:ntInk.boxes[key],id);
      }
    }
    assert(!base.units.some(e=>e.pk?.side),'支线怪不能提前生成');
    for(let i=0;i<8;i++){
      const g=fresh(i,heroic),f=ntLifeFlags(g);
      for(let j=0;j<8;j++)assert.equal(f[ids[j].slice(3)],j<i);
      for(const u of g.party)for(const e of g.units)if(e.alive&&e.pk)
        assert(dist(u,e)>=e.aggro,'续打拉怪 '+i+'/'+e.pk.life);
      frames(g,60);assert(!raidFighting(g),'续打后应可安全整备');
      raidRespawn(g);frames(g,80);assert(!raidFighting(g),'复活点拉怪 '+i);cases++;
    }
    for(const stop of [false,true]){
      const g=fresh(0,heroic),e=cast(g,'checkpoint','horn');
      resolve(g,e,stop);
      assert.equal(ntLifeFlags(g).rescued,stop);
      assert.equal(ntLifeFlags(g).alarm,!stop);
      assert.equal(g.ntLife.groups.tower.every(u=>u.combat),!stop);
      raidRespawn(g);frames(g,5);
      assert.equal(ntLifeFlags(g).rescued,stop);
      assert(!raidFighting(g));cases++;
      const b=fresh(2,heroic);
      resolve(b,cast(b,'barracks','rally'),stop);
      assert.equal(b.ntLife.groups.patrol.filter(v=>v.combat).length,stop?0:2);cases++;
      const m=fresh(3,heroic),artisan=cast(m,'workshop','copy');
      const guards=m.ntLife.groups.workshop.filter(v=>v.mob==='nt_reflector');
      assert.equal(guards.filter(u=>u.bc?.ab?.eff==='ntReflect').length,2);
      const p=m.player;
      p.buffs.length=0;p.shield=p.khShell=0;
      const hp=p.hp;
      const hit=dealDmg(m,p,guards[0],480,{raw:1,nocrit:1});
      assert(hit>0&&hit<240&&p.hp<hp,'镜卫反射');
      const h=p.hp;dealDmg(m,p,guards[1],480,{raw:1,nocrit:1});
      assert.equal(p.hp,h,'多段攻击不得连续反伤');
      resolve(m,artisan,stop);
      assert(guards.every(v=>v.bc?.ab?.eff!=='ntReflect'));
      assert.equal(m.units.filter(v=>v.mob==='nt_copy'&&v.alive).length,stop?0:1);
      assert(dealDmg(m,p,guards[0],480,{raw:1,nocrit:1})>hit);
      raidRespawn(m);frames(m,2);assert(!m.units.some(v=>v.mob==='nt_copy'&&v.alive));cases++;
      const r=fresh(5,heroic),rev=cast(r,'crypt','raise');
      resolve(r,rev,stop);
      assert.equal(r.units.filter(v=>v.mob==='nt_fallen'&&v.sumBy===rev.id&&v.alive).length,stop?0:1);
      const guard=r.ntLife.groups.crypt[0];
      guard.hp=Math.floor(guard.hpMax*.52);
      const nun=r.ntLife.groups.crypt.find(v=>v.mob==='nt_sister');
      for(let i=0;i<90&&!nun.bc;i++)frames(r,1);
      assert.equal(nun.bc?.id,'cast');resolve(r,nun,stop);
      assert.equal(r.ev.some(v=>v.k==='mheal'&&v.t===guard.id),!stop);
      cases++;
    }
    const m=fresh(3,heroic),garden=m.ntLife.groups.garden;
    at(m,'garden',-254,-35);
    const hero=m.player,point={x:-3500,y:-974},orig=garden[0].x;
    // 跟随者即使走内道也不能强拉。停够一段时间确认队伍真的绕泉巡逻。
    m.party[0].x=garden[0].x;m.party[0].y=garden[0].y;
    frames(m,185);assert(!raidFighting(m)&&Math.abs(garden[0].x-orig)>80);
    assert(garden.every(v=>dist(v,point)>268&&dist(v,point)<346));
    hero.x=garden[0].x;hero.y=garden[0].y;frames(m,2);
    assert(garden.every(v=>v.combat));cases++;
    const closed=fresh(0,heroic);
    at(closed,'camp');frames(closed,1);
    assert(!raidFighting(closed),'隔着长桥闸门引怪');
    const wolf=fresh(1,heroic),b=wolf.bossU[0];
    ntMoveParty(wolf,wolf.region,[b.x,b.y+100]);
    wolf.player.target=b.id;engage(wolf,b,wolf.player);raidMapTick(wolf,TICK);
    const add=wolf.ntLife.groups.camp[0];assert(wolf.seal);
    wolf.player.target=add.id;engage(wolf,add,wolf.player);
    assert.equal(dealDmg(wolf,wolf.player,add,500,{raw:1}),0);
    assert(!add.combat);
    b.alive=false;b.combat=false;raidMapTick(wolf,TICK);
    assert(!add.alive&&!wolf.ntLife.groups.hunt&&ntLifeFlags(wolf).wolf);cases++;
    // 两翼击杀顺序独立，伯爵只撤巡骑，骑士只撤酒庄正门，女妖才撤亡兵。
    const east=fresh([ids[0],ids[1],ids[4]],heroic);
    assert(!east.ntLife.groups.winery&&east.ntLife.groups.cellar&&east.ntLife.groups.undead);
    const west=fresh(3,heroic);
    assert(!west.ntLife.groups.patrol&&west.ntLife.groups.barracks);
    const live=fresh(2,heroic);
    assert(!live.units.some(u=>u.mob==='nt_shade'));
    for(const i of [2,4,5,3]){
      const boss=live.bossU.find(u=>u.mob===ids[i]);
      boss.alive=false;raidMapTick(live,TICK);
      assert(ntLifeFlags(live)[ids[i].slice(3)]);
      if(i===2)assert(!live.ntLife.groups.patrol&&live.ntLife.groups.undead);
      if(i===5)assert(!live.ntLife.groups.undead);
      assert.equal(live.units.filter(u=>u.mob==='nt_shade').length,i===3?1:0);
    }
    assert(!live.ev.some(e=>e.k==='kill'),'撤退不得计击杀');
    cases++;
    for(const [id,n,num] of [['tax',2,3],['tax',6,3],['vault',6,1]]){
      const g=fresh(n,heroic),flags=ntLifeFlags(g);
      assert(!ntLifeAction(g));at(g,id);frames(g,20);
      assert(!raidFighting(g));const offer=ntLifeAction(g);
      assert(offer&&offer.run());assert(!offer.run());
      const team=g.ntLife.groups[id];assert.equal(team.length,num);
      assert(team.every(e=>e.combat)&&!ntLifeAction(g));
      raidRespawn(g);frames(g,3);assert(!raidFighting(g));
      assert(!flags[id]&&!flags[id+'Active']);
      at(g,id);frames(g,15);assert(!raidFighting(g),'经过已重整支线不强开');
      assert(ntLifeAction(g).run());assert.equal(g.ntLife.groups[id],team);
      for(const u of team)kill(g,u,g.player);
      frames(g,2);assert(flags[id]&&!flags[id+'Active']&&!ntLifeAction(g));
      assert.equal(g.ev.filter(e=>e.k==='khDuty'&&e.ok&&e.task==='ntLife').length,1);
      assert(!g.ev.some(e=>e.k==='clear'),'支线不能领取首领奖励');
      assert(ntDistrictRecord(g,ch));assert(!ntDistrictRecord(g,ch));
      const record=raidWeek(ch,heroic).ntVisit;
      assert.equal(record[id],true);assert(ch.khCourtRelics&(id==='tax'?1:2));
      const resumed=fresh(n,heroic,record);at(resumed,id);
      assert(ntLifeFlags(resumed)[id]&&!ntDistrictRecord(resumed,ch));
      assert(!ntLifeAction(resumed));cases++;
    }
  }
  return cases;
}
const env={assert,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},localStorage:{getItem(){return null},setItem(){}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>'\nglobalThis.count=('+run+')()'),env,{timeout:60000});
console.log('通过 · 王庭守军、巡逻、打断、反射、支线与续打',env.count,'组');

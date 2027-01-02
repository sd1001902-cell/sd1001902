'use strict';
function testManor(){
  let total=0,draws=0;
  const c=new Proxy({},{get(){return (...args)=>{
    draws++;for(const a of args)if(typeof a==='number')assert(Number.isFinite(a));
  }}});
  for(const cls of ['rogue','warrior','priest'])for(const heroic of [true,false])
    for(const key of ['nt_count','nt_witch'])for(const good of [true,false]){
      const ch=newChar('seal','human',cls,'内庭演练');
      ch.lv=40;
      const list=raidBosses('night');
      const g=newDungeon(charStats(ch),'night',21+total,{from:0,done:list.slice(0,list.indexOf(key)),heroic});
      const b=g.boss=g.bossU.find(u=>u.mob===key);
      // 这里只查机制流程，场上没有治疗，机制倍率按一倍算，调数值不会改变结果。真实倍率下的伤害由 raid-strike-test 核对。
      b.khRaidTune=[b.khRaidTune[0],1,1];
      b.combat=true;g.t=12;b.target=g.tank.id;
      khDutyStart(g,b);bpBegin(g,b);
      for(const u of g.party){u.x=b.x+45;u.y=b.y}
      ntStart(g,b);NT_TERROR.mute(g.night);
      const n=g.night,m=n.manor;
      const hp=b.hp,th=JSON.stringify(b.threat),damage=g.party.map(u=>u.dmg);
      ntBacklash(g,b,.01);
      const k=heroic&&n.hero==='dps'?(key==='nt_count'?.88:.62):1;
      assert.equal(b.hp,hp-Math.round(.01*k*b.hpMax));
      assert.equal(JSON.stringify(b.threat),th);
      assert.deepEqual(g.party.map(u=>u.dmg),damage);
      b.hp=hp;
      const step=(dt=.05)=>{
        // 单测没有治疗。伯爵伤害加高后坦克撑不到第二层撕裂，每步之间替治疗把坦克抬满，层数和落点照查。
        for(const u of g.tanks)if(u.alive)u.hp=u.hpMax;
        g.t+=dt;
        ntTick(g,.05);
        assert(!ntRest(g,b));assert(!n.cast||n.cast.kind==="mirror");
        NT_MANOR.ground(c,g,n,b,g.t);NT_MANOR.top(c,g,n,b,g.t);
        assert(NT_MANOR.status(g,b,n));
      };
      const interrupt=()=>{
        m.cast=g.t;
        step();
        assert(b.bc?.intr);
        assert.equal(b.bc,m.read);
        if(good)assert(tryIntr(g,g.player,b));
        else{
          const cast=b.bc;cast.t=cast.dur;b.bc=null;
          mobCastDone(g,b,cast);
        }
        step();
        assert(!m.read);
      };
      if(m.count){
        step(5.1);assert.equal(m.bleeds[b.target].level,1);
        step(4);assert.equal(m.burn.length,3);
        for(const a of m.burn){
          assert(ntDuty(g,a.u));
          if(good){a.u.x=a.x;a.u.y=a.y}
        }
        // 各子场景独立验证，单测没有治疗 AI。保留流血与血池，仅模拟场景之间的抬血。
        for(const u of g.party)if(u.alive)u.hp=u.hpMax;
        const bloodHP=b.hp=b.hpMax*.9;
        step(4.6);assert.equal(m.pools.length,3);
        assert.equal(n.miss,heroic&&!good?3:0);
        assert.equal(!!g.khDuty.wave,heroic&&!good);
        assert.equal(g.ev.filter(e=>e.k==='khShockWarning').length,heroic&&!good?1:0,'多池同时落地只出一轮团伤');
        assert(heroic&&!good?b.hp>bloodHP:b.hp===bloodHP);
        if(!good)assert(heroic?m.energy>=90:m.energy<1);
        assert.equal(m.bleeds[b.target].level,2);
        for(const u of g.party)if(u.alive)u.hp=u.hpMax;
        step(1.1);assert.equal(m.pools.length,good?3:0);
        m.energy=35;m.moon=0;b.hp=b.hpMax;m.cast=g.t;
        b.hp=b.hpMax*.67;step();assert.equal(n.stage,2);
        step(1.1);assert.equal(m.adds.length,0);assert(!b.bc&&!m.read);
        for(const u of g.party)if(u.alive)u.hp=u.hpMax;
        if(good)assert(g.player.alive,'成功拦血场景中玩家必须存活');
        m.returnAt=g.t;step();assert(m.drops.length);assert(!b.abil.some(a=>a.a.n==='血蔷薇'));
        const drop=m.drops.at(-1);drop.fly=g.t-1;
        for(const u of g.party){u.x=b.x-190;u.y=b.y}
        drop.x=b.x+175;drop.y=b.y;
        if(good){g.player.x=drop.x;g.player.y=drop.y}else drop.x=b.x;
        m.energy=35;m.drain=0;const e=m.energy;step();
        if(good){assert(m.rage[g.player.id]);assert(m.energy<e)}
        else assert(m.energy>=e+7);
        for(const p of g.party)if(p.alive)p.hp=p.hpMax;
        m.drops.length=0;m.energy=100;m.moon=g.t+1;
        step(4.6);assert(!m.moon&&!m.adds.length);assert.equal(m.energy,0);
        assert.equal(m.feasts,heroic?1:undefined);
        b.hp=b.hpMax*.3;step();assert.equal(n.stage,3);
      }else{
        assert(!b.abil.some(a=>a.a.n==='碎镜'));
        step(14.1);assert.equal(m.adds.length,1);
        assert.equal(n.cast.kind,'mirror');assert(!m.beam);
        const v=m.adds[0].u,o=g.byId[n.cast.owner],p=g.party.find(u=>u!==o&&!isTank(g,u));
        // 头一轮归玩家。正扛着女巫的坦克不去，换队友。
        assert.equal(o===g.player,!isTank(g,g.player)||b.target!==g.player.id);
        assert.equal(ntTarget(g,p,b),v);
        assert.equal(ntDamage(g,p,v,1000),1000);
        for(let i=0;i<8;i++)assert.equal(ntDamage(g,p,b,7777),7777);
        assert.equal(m.debt[p.id],.065);assert(!m.debt[o.id]);ntDamage(g,o,b,7777);assert(!m.debt[o.id],'拾镜的人不吃反伤');
        step();ntDamage(g,p,b,7777);assert(!m.debt[p.id]);
        n.cast.reacts={[o.id]:{late:0}};step(.26);assert(ntDuty(g,o));
        if(good){
          for(const q of n.cast.shards){o.x=q.pt.x;o.y=q.pt.y;step();assert(q.done)}
          assert(n.weak>g.t);assert.equal(n.weakK,1.3)
        }else{
          // 一片没收，又没把女巫拖开：挨一次照，再记一次关键失误。
          step(4.5);assert.equal(n.tally.glare,1);for(const u of g.party)if(u.alive)u.hp=u.hpMax;
          step(n.cast.until-g.t+.01);assert.equal(n.brand,1);assert.equal(n.faults,1);assert(n.miss);assert(!(n.weak>g.t))
        }
        assert(!n.cast&&!v.alive);for(const u of g.party)if(u.alive)u.hp=u.hpMax;
        interrupt();assert.equal(n.weak>g.t,good);
        // 两坦合接另有测试，它在场时照镜会让路。
        if(n.court)n.court.clock=n.court.trial=null;
        b.stun=0;b.hp=b.hpMax*.45;step();assert.equal(n.stage,2);
        n.next=g.t;step();assert(!('both' in n.cast),'倒影不能再管往哪走');
        assert.equal(n.cast.holes.length,2,'普通和英雄同一套摆位');
      }
      ntReset(g);assert(!g.night);
      assert(!g.units.some(u=>u.alive&&u.ntOwner===b.id));
      total++;
    }
  assert(draws>1000);
  // 沸腾一次点三人。单数次必有你，只有近战输出全凭随机，免得每次都要跑开。
  for(const [cls,ti,melee] of [['rogue',0,1],['warrior',1,1],['paladin',2,1],['mage',1,0],['hunter',0,0],['priest',0,0]]){
    const ch=newChar('seal','human',cls,'点名');ch.lv=40;
    for(const tree of botTrees(cls,ti))for(const t of TREE[cls][tree].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    assert(khMainSet(ch,ti));
    const list=raidBosses('night'),g=newDungeon(charStats(ch),'night',77,{from:0,done:list.slice(0,list.indexOf('nt_count')),heroic:true});
    const b=g.boss=g.bossU.find(u=>u.mob==='nt_count');b.combat=true;g.t=12;b.target=g.tank.id;
    khDutyStart(g,b);bpBegin(g,b);ntStart(g,b);NT_TERROR.mute(g.night);
    const m=g.night.manor;let mine=0;
    for(let i=1;i<=80;i++){
      m.burn.length=m.pools.length=0;m.boil=g.t;m.moon=m.energy=0;m.claw=m.cast=Infinity;
      ntTick(g,.05);g.t+=.05;assert.equal(m.burn.length,3);
      if(i%2&&m.burn.some(a=>a.u===g.player))mine++;
    }
    assert(melee?mine>0&&mine<40:mine===40,cls+ti+' 单数次点到 '+mine);
    total++;
  }
  // 真实机制倍率和每秒 30 帧的战斗时钟。收齐以后三秒落一次「镜裂」，没收齐就不叠这一下。影子怎么追人见 witch-shadow-test。
  for(const heroic of [false,true])for(const missed of [0,1]){
    const ch=newChar('seal','human','mage','试镜');ch.lv=40;
    const list=raidBosses('night'),g=newDungeon(charStats(ch),'night',827,
      {from:0,done:list.slice(0,list.indexOf('nt_witch')),heroic});
    const b=g.boss=g.bossU.find(u=>u.mob==='nt_witch'),p=g.player;
    b.combat=true;g.t=12;b.target=g.tank.id;
    khDutyStart(g,b);bpBegin(g,b);ntStart(g,b);NT_TERROR.mute(g.night);
    const n=g.night,s=n.court,hits=[];
    assert(b.khRaidTune[2]>4);
    for(const u of g.party){u.x=b.x+45;u.y=b.y}
    if(!heroic)b.hp=Math.round(b.hpMax*.62);
    function tick(){
      g.ev.length=0;g.t+=TICK;ntTick(g,TICK);
      for(const e of g.ev)if(e.k==='dmg'&&e.t===p.id)hits.push({at:g.t,name:e.n,hp:e.v/p.hpMax/ntBrandK(g,p)});
      assert.equal(g.state,'play');assert(g.party.every(u=>u.alive),'满血不能因这一下减员');
      for(const u of g.party)u.hp=u.hpMax
    }
    for(let i=0;i<600&&!n.cast;i++)tick();
    const j=n.cast;assert.equal(j.kind,'mirror');assert.equal(j.owner,p.id);j.check=Infinity;
    for(const q of j.shards.slice(missed)){p.x=q.pt.x;p.y=q.pt.y;tick()}
    if(missed){j.trail=[];j.born=Infinity}
    while(n.cast)tick();
    const end=g.t;assert.equal(j.found,3-missed);
    for(let i=0;i<6/TICK;i++)tick();
    const burst=hits.filter(v=>v.name==='镜裂');
    assert.equal(burst.length,missed?0:1);
    if(!missed){
      assert(burst[0].at-end>=3-TICK-1e-6&&burst[0].at-end<3.2);assert(burst[0].hp>.6&&burst[0].hp<.8,'镜裂掉血 '+burst[0].hp);
      if(!heroic)assert.equal(hits.filter(v=>v.name==='余震').length,1)
    }
    assert.equal(n.faults||0,missed?1:0);total++
  }
  return total;
}
if(require.main===module){
  const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
  const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert(raw);
  const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
  vm.runInNewContext(raw.replace('/* party05-end */',()=>'globalThis.testManor='+testManor),env,{timeout:30000});
  console.log('蔷薇内庭通过',env.testManor(),'场机制测试，覆盖三职责、双难度、打断、补救及清场');
}

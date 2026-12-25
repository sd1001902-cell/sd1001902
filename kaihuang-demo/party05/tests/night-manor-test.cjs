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
      b.combat=true;g.t=12;b.target=g.tank.id;
      khDutyStart(g,b);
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
        g.t+=dt;
        ntTick(g,.05);
        assert(!ntRest(g,b));assert(!n.cast);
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
        const bloodHP=b.hp=b.hpMax*.9;
        step(4.6);assert.equal(m.pools.length,3);
        assert.equal(n.miss,heroic&&!good?3:0);
        assert.equal(!!g.khDuty.wave,heroic&&!good);
        assert.equal(g.ev.filter(e=>e.k==='khShockWarning').length,heroic&&!good?1:0,'多池同时落地只出一轮团伤');
        assert(heroic&&!good?b.hp>bloodHP:b.hp===bloodHP);
        if(!good)assert(heroic?m.energy>=90:m.energy<1);
        assert.equal(m.bleeds[b.target].level,2);
        step(1.1);assert.equal(m.pools.length,good?3:0);
        m.energy=35;m.moon=0;b.hp=b.hpMax;interrupt();
        if(good)assert.equal(b.hp,b.hpMax-Math.round(b.hpMax*(heroic?.017:.014)*k));
        assert(good?m.energy<25:m.energy>=61);
        b.hp=b.hpMax*.67;step();assert.equal(n.stage,2);
        step(1.1);assert.equal(m.adds.length,2);
        for(const {u} of m.adds){
          assert(ntRest(g,u));
          if(good)kill(g,u,g.player);
          else{u.x=b.x;u.y=b.y}
        }
        // 此用例跳过治疗时钟，满血进入盛宴，比较清蝠和放回巢两种结果。
        for(const p of g.party)if(p.alive)p.hp=p.hpMax;
        m.energy=100;m.moon=g.t+1;
        step(4.6);
        assert(!m.moon&&!m.adds.length);
        assert(good?m.energy===84:m.energy===0);
        assert.equal(m.feasts,heroic?(good?0:1):undefined);
        b.hp=b.hpMax*.3;step();assert.equal(n.stage,3);
      }else{
        const circle=b.abil.find(a=>a.a.k==='circleT');
        circle.t=3;
        const hazard=addZone(g,{kind:'circle',s:b.id,x:b.x,y:b.y,r:91,t:.1});
        step(7.1);assert.equal(m.adds.length,heroic?0:1);
        g.zones.splice(g.zones.indexOf(hazard),1);
        step();assert.equal(m.adds.length,1);
        assert(circle.t>m.beam.fire-g.t);
        if(heroic&&m.beam.u===g.player)assert(g.khDuty.nextBolt>m.beam.fire);
        const v=m.adds[0].u,p=g.player;
        const dps=g.party.find(u=>!isTank(g,u));
        assert.equal(ntTarget(g,dps,b),v);
        assert.equal(ntDamage(g,p,v,1000),heroic?140:1000);
        for(let i=0;i<8;i++)assert.equal(ntDamage(g,p,b,7777),7777);
        assert.equal(m.debt[p.id],.065);
        step();ntDamage(g,p,b,7777);assert(!m.debt[p.id]);
        assert(ntDuty(g,m.beam.u));
        const u=m.beam.u;
        u.x=good?v.x:2*b.x-v.x;u.y=good?v.y:2*b.y-v.y;
        step(4);assert(m.beam.fixed);
        if(good&&heroic)n.armor=1000;
        u.x=b.x;u.y=b.y+120;
        step(1.7);assert(!m.beam);assert.equal(v.alive,!good);
        assert.equal(n.armor,heroic&&!good?Math.round(b.hpMax*.04):0);
        assert.equal(!!g.khDuty.wave,heroic&&!good);
        if(good)assert(b.hp<=b.hpMax-Math.round(b.hpMax*((heroic?.024:.021)+(heroic?.009:.005))*k));
        else assert.equal(ntDamage(g,p,v,1000),1000);
        interrupt();assert.equal(n.weak>g.t,good);
        if(!good){
          assert(n.miss);kill(g,v,g.player);step();assert(n.weak>g.t);
        }
        b.hp=b.hpMax*.45;step();assert.equal(n.stage,2);
        step(4.1);assert.equal(m.adds.length,2);
        const [gold,plain]=m.adds;
        assert.equal(ntTarget(g,dps,b),heroic?plain.u:gold.u);
        assert.equal(ntDamage(g,p,plain.u,1000),1000);
        assert.equal(ntDamage(g,p,gold.u,1000),heroic?140:1000);
        kill(g,plain.u,g.player);step();assert.equal(n.zones.length,1);
        const tagged=m.beam.u;
        tagged.x=gold.u.x;tagged.y=gold.u.y;
        step(4);step(1.7);assert.equal(n.armor,0);assert(!m.adds.length);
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
    khDutyStart(g,b);ntStart(g,b);NT_TERROR.mute(g.night);
    const m=g.night.manor;let mine=0;
    for(let i=1;i<=80;i++){
      m.burn.length=m.pools.length=0;m.boil=g.t;m.moon=m.energy=0;m.claw=m.cast=Infinity;
      ntTick(g,.05);g.t+=.05;assert.equal(m.burn.length,3);
      if(i%2&&m.burn.some(a=>a.u===g.player))mine++;
    }
    assert(melee?mine>0&&mine<40:mine===40,cls+ti+' 单数次点到 '+mine);
    total++;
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

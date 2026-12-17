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
      ntStart(g,b);
      const n=g.night,m=n.manor;
      const hp=b.hp,th=JSON.stringify(b.threat),damage=g.party.map(u=>u.dmg);
      ntBacklash(g,b,.01);
      assert.equal(b.hp,hp-Math.round(.01*b.hpMax));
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
        step(4.6);assert.equal(m.pools.length,3);assert.equal(m.bleeds[b.target].level,2);
        step(1.1);assert.equal(m.pools.length,good?3:0);
        m.energy=35;interrupt();
        if(good)assert(b.hp<=b.hpMax*(heroic?.978:.987));
        assert(good?m.energy<25:m.energy>=61);
        b.hp=b.hpMax*.67;step();assert.equal(n.stage,2);
        step(1.1);assert.equal(m.adds.length,2);
        for(const {u} of m.adds){
          assert(ntRest(g,u));
          if(good)kill(g,u,g.player);
          else{u.x=b.x;u.y=b.y}
        }
        m.energy=100;m.moon=g.t+1;
        step(4.6);
        assert(!m.moon&&!m.adds.length);
        assert(good?m.energy===84:m.energy===0);
        b.hp=b.hpMax*.3;step();assert.equal(n.stage,3);
      }else{
        step(7.1);assert.equal(m.adds.length,1);
        const v=m.adds[0].u,p=g.player;
        assert.equal(ntTarget(g,g.party.find(u=>!isTank(g,u)),b),v);
        for(let i=0;i<8;i++)assert.equal(ntDamage(g,p,b,7777),7777);
        assert.equal(m.debt[p.id],.065);
        step();ntDamage(g,p,b,7777);assert(!m.debt[p.id]);
        assert(ntDuty(g,m.beam.u));
        const u=m.beam.u;
        u.x=good?v.x:2*b.x-v.x;u.y=good?v.y:2*b.y-v.y;
        step(4);assert(m.beam.fixed);
        u.x=b.x;u.y=b.y+120;
        step(1.7);assert(!m.beam);assert.equal(v.alive,!good);
        if(good)assert(b.hp<=b.hpMax*(heroic?.967:.975));
        interrupt();assert.equal(n.weak>g.t,good);
        if(!good){
          assert(n.miss);kill(g,v,g.player);step();assert(n.weak>g.t);
        }
        b.hp=b.hpMax*.45;step();assert.equal(n.stage,2);
        step(4.1);assert.equal(m.adds.length,2);
        kill(g,m.adds[0].u,g.player);step();assert.equal(n.zones.length,1);
      }
      ntReset(g);assert(!g.night);
      assert(!g.units.some(u=>u.alive&&u.ntOwner===b.id));
      total++;
    }
  assert(draws>1000);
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

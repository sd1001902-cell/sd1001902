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
        const v=m.adds[0].u,p=g.player;
        const dps=g.party.find(u=>!isTank(g,u));
        assert.equal(ntTarget(g,dps,b),v);
        assert.equal(ntDamage(g,p,v,1000),1000);
        for(let i=0;i<8;i++)assert.equal(ntDamage(g,p,b,7777),7777);
        assert.equal(m.debt[p.id],.065);
        step();ntDamage(g,p,b,7777);assert(!m.debt[p.id]);
        step(.26);assert(ntDuty(g,p));
        if(good){
          for(const q of n.cast.shards){p.x=q.pt.x;p.y=q.pt.y;step();assert(q.done)}
          assert(n.weak>g.t);assert.equal(n.weakK,1.3)
        }else{
          // 无治疗的小场景时间跳进。单独结算守镜，治疗后再验原有拾片失败和打断。
          if(heroic){
            const guard=n.court.support;assert.equal(guard.kind,'mirror');
            const group=g.party.filter(v=>!isTank(g,v)&&v.id!==guard.owner);
            const kept=cls!=='rogue';
            for(let i=0;i<group.length;i++){
              group[i].x=guard.z.x+(kept&&i<2?0:164);group[i].y=guard.z.y
            }
            const back=group.at(-1),hp0=back.hp;
            step(5.35);assert(!n.court.support);assert.equal(n.brand||0,0);
            assert.equal(back.hp<hp0,!kept,'守镜不足两人应有团伤');
            for(const u of g.party)if(u.alive)u.hp=u.hpMax;
            assert.equal(g.state,'play');step(3.65)
          }else step(9);
          assert.equal(n.brand,1);assert(n.miss)
        }
        assert(!n.cast&&!v.alive);
        interrupt();assert.equal(n.weak>g.t,good);
        b.hp=b.hpMax*.45;step();assert.equal(n.stage,2);
        n.next=g.t;step();assert(!('both' in n.cast),'倒影不能再管往哪走');
        assert.equal(n.cast.holes.length,heroic?2:1);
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
  // 真实机制倍率和每秒 30 帧的战斗时钟。用同一个职业验证漏 0–3 片，最后一片留到第 8.9 秒拾取。
  // 只在独立伤害之间模拟治疗回满，8.7–11.5 秒不抬血，确保旧版「镜裂」与漏片重叠时会失败。
  for(const heroic of [false,true]){
    let baseHit;
    for(const missed of [0,1,2,3]){
      const ch=newChar('seal','human','mage','试镜');ch.lv=40;
      const list=raidBosses('night'),g=newDungeon(charStats(ch),'night',827,
        {from:0,done:list.slice(0,list.indexOf('nt_witch')),heroic});
      const b=g.boss=g.bossU.find(u=>u.mob==='nt_witch'),p=g.player;
      b.combat=true;g.t=12;b.target=g.tank.id;
      khDutyStart(g,b);bpBegin(g,b);ntStart(g,b);NT_TERROR.mute(g.night);
      const n=g.night,s=n.court,hits=[];
      assert(b.khRaidTune[2]>4);
      for(const u of g.party){u.x=b.x+45;u.y=b.y}
      // 普通用内庭第二轮压力，另查镜裂后的余震。
      if(!heroic)b.hp=Math.round(b.hpMax*.62);
      function tick(dt){
        g.ev.length=0;g.t+=TICK;
        ntTick(g,TICK);
        for(const e of g.ev)if(e.k==='dmg'&&e.t===p.id)hits.push({at:g.t,name:e.n,hp:e.v/p.hpMax/ntBrandK(g,p)});
        assert.equal(g.state,'play');assert(g.party.every(u=>u.alive),'整队满血不能因同一次漏收镜片直接减员');
        if(dt<8.7||dt>=11.5)for(const u of g.party)u.hp=u.hpMax;
      }
      for(let i=0;i<600&&!n.cast;i++)tick(0);
      const j=n.cast;
      assert.equal(j.kind,'mirror');assert.equal(j.owner,p.id);
      const due=n.next;
      for(let i=1;i<=925&&g.t<due;i++){
        const dt=i*TICK;
        if(i===60||i===120||i===267){
          const q=j.shards[j.found];
          if(q&&j.found<3-missed){p.x=q.pt.x;p.y=q.pt.y}
        }
        tick(dt);
      }
      assert.equal(j.found,3-missed);
      const penalty=hits.filter(v=>v.name==='漏收镜片'),burst=hits.filter(v=>v.name==='镜裂');
      assert.equal(penalty.length,missed?1:0);
      assert.equal(burst.length,1);assert(burst[0].at>=j.until+3-TICK&&burst[0].at<due);
      assert.equal(s.stats.failed,missed?1:0);
      assert.equal(n.brand||0,missed===3?1:0);
      if(missed){
        assert(Math.abs(penalty[0].hp-(heroic?.10:.07)*missed)<.03);
        assert(burst[0].at-penalty[0].at>=3-TICK-1e-6);
      }
      baseHit??=burst[0].hp;
      assert(baseHit>.63&&Math.abs(baseHit-burst[0].hp)<.01,'镜裂本体伤害不得因漏片额外上浮');
      if(!heroic)assert.equal(hits.filter(v=>v.name==='余震').length,1);
      assert(n.cast&&n.cast!==j&&s.event?.j===n.cast,'下一轮仍须生成独立镜裂');
      total++;
    }
  }
  // 真人走法（用户 2027-01-01：左右不分，人手没法玩）。往哪推就往哪走，每次先愣半秒，再直着走去最近的一片，不绕洞。
  for(const heroic of [false,true])for(const cls of ['mage','warrior','priest'])for(const [dx,dy] of [[70,0],[-70,20],[0,120],[-150,-60],[190,90]]){
    const ch=newChar('seal','human',cls,'手推');ch.lv=40;
    const list=raidBosses('night'),g=newDungeon(charStats(ch),'night',311,{from:0,done:list.slice(0,list.indexOf('nt_witch')),heroic});
    const b=g.boss=g.bossU.find(u=>u.mob==='nt_witch'),p=g.player;
    b.combat=true;g.t=12;b.target=g.tank.id;khDutyStart(g,b);bpBegin(g,b);ntStart(g,b);NT_TERROR.mute(g.night);
    for(const u of g.party){u.x=b.x+45;u.y=b.y}
    p.x=b.x+dx;p.y=b.y+dy;const n=g.night;
    for(let i=0;i<600&&!n.cast;i++){g.t+=TICK;ntTick(g,TICK)}
    const j=n.cast;let wait=15,found=0;const side=j.x-p.x;
    assert(j.shards.every(q=>(j.x-q.x)*side>0||Math.abs(side)<60),'镜片要掉在自己这一侧');
    while(n.cast===j){
      g.t+=TICK;for(const u of g.party){u.hp=u.hpMax;u.alive=true}
      if(j.found!==found){found=j.found;wait=15}
      if(wait>0)wait--;
      else{
        const q=j.shards.filter(q=>!q.done).sort((a,c)=>dist(a,p)-dist(c,p))[0],d=dist(q,p),l=Math.min(d,140*TICK);
        p.x+=(q.x-p.x)/d*l;p.y+=(q.y-p.y)/d*l
      }
      assert(!j.holes.some(z=>dist(z,p)<55),cls+(heroic?'英雄':'普通')+' 直着走去捡会踩进黑洞');
      ntTick(g,TICK)
    }
    assert.equal(j.found,3,cls+(heroic?'英雄':'普通')+' 直着走九秒收不齐三片');total++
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

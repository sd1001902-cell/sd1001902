'use strict';
// 第七、八战。使用临时角色，模拟输入和时间推进，拒绝跨场残留。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function throne(){
  let rounds=0;
  function battle(mob,seed,heroic,cls='mage'){
    const ch=newChar('seal','human',cls,'断桥');ch.lv=40;lvLearn(ch);
    const list=raidBosses('night'),done=list.slice(0,list.indexOf(mob));
    const g=newDungeon(charStats(ch),'night',seed,{from:0,done,heroic});
    const b=g.bossU.find(u=>u.mob===mob),p=g.player;
    g.t=4;
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i-5)*18;u.y=u.py=b.y+118+i*3});
    p.target=b.id;engage(g,b,p);raidMapTick(g,TICK);
    g.seal.closed=1;for(const u of g.party)u.sealIn=1;
    ntStart(g,b);return {g,b,p,n:g.night};
  }
  const classes=['warrior','mage','priest','rogue','paladin','hunter'];
  const tick=(g,b,n,t)=>{g.t=t;NT_THRONE.tick(g,b,n,TICK)};
  for(const heroic of [true,false])for(const late of [true,false])for(const cls of classes){
    for(let seed=1;seed<=4;seed++){
      const {g,b,n,p}=battle('nt_king',seed,heroic,cls);
      if(late)b.hp=Math.round(b.hpMax*.46);
      ntSteal(g,p,{info:{name:'追焰',id:'m_pyro'},mult:1.5,stacks:2});
      tick(g,b,n,n.next);
      const j=n.cast,q=g.byId[j.guard],hp=b.hp;
      assert(!n.memory&&j.echo.name==='追焰'&&j.echo.power>1.5&&j.late===late);
      assert(q.alive&&ntRest(g,q)&&ntTarget(g,p,b)===q&&q.bc.intr);
      if(seed===1)assert(tryIntr(g,p,q));
      if(seed===2)addBuff(q,'root',3);
      if(seed===3)dealDmg(g,p,q,q.hpMax*2,{raw:1,nocrit:1});
      if(seed===4){
        p.x=q.x;p.y=q.y;
        tick(g,b,n,j.slash+.01);assert(inZone(j.ray,q.x,q.y,q.r));
        p.x=b.x+135;p.y=b.y-125;g.t=j.land+.01;
      }
      tick(g,b,n,g.t+TICK);
      assert(!n.cast&&!q.alive&&n.won===1&&b.hp<hp*.95&&n.weak>g.t);
      assert(!n.lines.length&&ntDamage(g,p,b,1000,{})===1380);
      rounds++;
    }
  }
  for(const role of ['tank','heal','dps']){
    const {g,b,n,p}=battle('nt_king',47,true);
    n.memory={name:'窃取',role,power:2};b.hp=Math.round(b.hpMax*.38);
    tick(g,b,n,n.next);
    const j=n.cast,hp=b.hp;
    g.t=j.until;ntCrownTick(g,b,n);
    assert(n.miss===1&&!n.cast&&n.zones.length===1);
    assert(role==='tank'?n.armor>0:role==='heal'?b.hp>hp:p.hp<p.hpMax*.5);
    assert(dist(n.zones[0],b)<250);
    g.khRetreat='manual';retryStage(g);
    assert(!g.night&&!g.seal);
  }
  for(const heroic of [true,false])for(const cls of classes){
    const {g,b,n,p}=battle('nt_dragon',12,heroic,cls);
    assert.equal(ntDamage(g,p,b,b.hpMax,{}),b.hp-Math.ceil(b.hpMax*.7));
    for(let turn=0;turn<2;turn++){
      tick(g,b,n,n.next);
      const j=n.cast,m=g.byId[j.scale],before=b.hp;
      assert(j.kind==='scale'&&m.alive&&ntTarget(g,p,b)===m);
      assert.equal(j.side,turn===0?-1:1);
      dealDmg(g,p,m,m.hpMax*2,{raw:1});
      tick(g,b,n,g.t+TICK);
      assert(n.shards===turn+1&&b.hp<before);
      const breath=n.cast,wall=breath.walls[turn];
      assert(breath.kind==='breath'&&wall.r>100&&ntRest(g,b));
      assert(ntDuty(g,p)>0);
      for(const u of g.party){u.x=wall.x;u.y=wall.y}
      const hp=p.hp;
      g.t=breath.until;ntBreathTick(g,b,n,breath);
      assert(!n.cast&&p.hp===hp&&n.zones.length);
    }
    b.hp=ntFloor(n,b);ntDragon(g,b,n,TICK);
    assert(n.stage===2&&!n.zones.length&&n.split[1].length===5&&n.split[2].length===5);
    g.t=n.next;ntDragon(g,b,n,TICK);
    const j=n.cast;
    assert.equal(j.kind,'wing');
    const side=n.split[1].includes(p.id)?1:2;
    assert.equal(ntTarget(g,p,b).id,j.parts[side]);
    const far=g.byId[j.parts[3-side]];
    assert.equal(ntDamage(g,p,far,1000,{}),0);
    g.t=j.sweep;ntDragon(g,b,n,TICK);assert(g.zones.some(z=>z.khWave==='wing'));
    for(const i of [1,2]){
      const u=g.byId[n.split[i][0]],q=g.byId[j.parts[i]];
      assert.equal(ntTarget(g,u,b),q);
      dealDmg(g,u,q,q.hpMax*2,{raw:1});assert(!q.alive);
      if(i===1){delete g.byId[q.id];ntWingTick(g,b,n,j);assert.equal(n.cast,j)}
    }
    g.t+=TICK;ntDragon(g,b,n,TICK);
    assert(n.wing===1&&!n.split&&b.ntPose==='down');
    g.t=n.aftershock;ntDragon(g,b,n,TICK);
    const faults=g.zones.filter(z=>z.n==='断桥余震');
    assert.equal(faults.length,2);assert(faults[0].a!==faults[1].a&&faults[0].t<faults[1].t);
    b.hp=ntFloor(n,b);ntDragon(g,b,n,TICK);assert.equal(n.stage,3);
    b.hp=ntFloor(n,b);
    for(let i=0;i<4;i++){
      g.t=n.final-39.9+i*10;ntDragon(g,b,n,TICK);
      if(n.cast){
        const m=n.cast.light,u=g.byId[m.by];assert.equal(u===p,i%2===1);
        assert(ntDuty(g,u)>0);u.x=m.x;u.y=m.y;u.moving=1;
        g.t+=TICK;ntDragon(g,b,n,TICK);
      }
      assert.equal(n.lights,i+1);
    }
    g.t=n.final;ntDragon(g,b,n,TICK);
    assert.equal(n.stage,4);assert.equal(n.perfect,heroic);assert.equal(n.until,g.t+15);
    assert.equal(ntDamage(g,p,b,1000,{}),Math.round(1000*NT_HEART[n.hero]*(heroic?1.15:1)));
    const before=b.hp;
    for(const time of [1,4,7,10]){g.t=n.final+time;ntDragon(g,b,n,TICK)}
    assert(n.sunHits===4&&b.hp<before);
    g.t=n.until+.01;ntDragon(g,b,n,TICK);
    assert(n.reason.includes('龙心未碎'));rounds++;
  }
  for(const k of ['scale','wing','bell']){
    const {g,n,b}=battle('nt_dragon',92,true);
    if(k==='wing')ntAdvance(g,b,n,2);
    if(k==='bell')ntAdvance(g,b,n,3);
    g.t=k==='bell'?n.final-39.9:n.next;ntDragon(g,b,n,TICK);
    const j=n.cast;assert.equal(j.kind,k);
    if(k==='bell')g.byId[j.light.by].x=b.x+400;
    g.t=j.until+.01;ntDragon(g,b,n,TICK);
    assert.equal(n.miss,1);
    if(k==='scale')assert(!n.shards&&n.cast.walls.length===1);
    if(k==='wing')assert(!n.wing&&n.zones.length);
    if(k==='bell'){
      n.count=4;n.lights=3;b.hp=ntFloor(n,b);
      g.player.x=b.x+400;g.t=n.final-7;ntDragon(g,b,n,TICK);
      const m=n.cast.light;g.player.x=m.x;g.player.y=m.y;g.t+=TICK;ntDragon(g,b,n,TICK);
      g.t=n.final;ntDragon(g,b,n,TICK);
      assert(n.stage===4&&!n.perfect);
    }
    g.khRetreat='manual';retryStage(g);
    assert(!g.night&&!g.khDuty&&!g.seal);
  }
  return rounds;
}
const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.rounds=('+throne+')()'),env,{timeout:30000});
console.log('王座 6 职业、双难度、影卫反制与黑龙四阶段通过',env.rounds,'组，另测三类窃取、转火失败、补光与重整。');

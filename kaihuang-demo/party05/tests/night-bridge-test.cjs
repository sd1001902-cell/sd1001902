'use strict';
// node tests/night-bridge-test.cjs index.html。直接运行发布页的战斗帧，不访问玩家存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function bridgeTest(){
  function scene(mob,cls,heroic,late,start=0,ring=false,seed=45119){
    const ch=newChar('seal','human',cls,'桥头');
    ch.lv=40;
    const done=mob==='nt_gargoyle'?[]:['nt_gargoyle'];
    const g=newDungeon(charStats(ch),'night',seed,{heroic,from:0,done});
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU[0],p=g.player;
    assert.equal(b.mob,mob);
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i-5)*16;u.y=u.py=b.y+105+i*4});
    g.t=1;p.target=b.id;engage(g,b,p);raidMapTick(g,TICK);
    assert.equal(g.seal.b,b.id);
    g.seal.closed=1;for(const u of g.party)u.sealIn=1;
    if(late)b.hp=Math.round(b.hpMax*.46);
    if(ring){
      const r=b.arena.r-50;
      b.x+=r*dcos(start+1.1);b.y+=r*dsin(start+1.1);
      p.x=b.arena.x+r*dcos(start);p.y=b.arena.y+r*dsin(start);
    }
    ntStart(g,b);ntBegin(g,b);
    const n=g.night,j=n.cast;
    if(j.kind==='wolf'){
      assert.equal(j.gates.length,late?3:2);
      for(const m of j.gates)assert(dist(m,b.arena)<b.arena.r-65);
    }
    return {g,p,b,n,j};
  }
  function follow(run,mode='move'){
    const {g,p,b,n,j}=run;
    let max=0,locked,travel=0,time=g.t;
    while(g.state==='play'&&n.cast===j&&g.t-time<11){
      const m=j.marks[0];
      assert(Number.isFinite(m.x+m.y)&&dist(m,b.arena)<b.arena.r-p.r);
      p.mx=p.my=0;
      if(mode!=='idle'&&!(mode==='late'&&!j.bites)&&!(mode==='hit'&&j.locked)){
        if(dist(p,m)>m.r*.65)moveTo(p,m.x,m.y,5);
      }
      g.input.mx=p.mx;g.input.my=p.my;
      tickG(g);g.ev.length=0;
      if(j.kind==='stone'&&j.locked){
        locked??=[j.dx,j.dy];assert.deepEqual([j.dx,j.dy],locked);
        travel=Math.max(travel,j.reach);
      }
      if(j.kind==='wolf')max=Math.max(max,j.trail.length);
    }
    assert(g.state==='play'&&!n.cast,'未正常结算 '+j.kind);
    if(j.kind==='stone')assert(travel>0);
    else assert(max>20&&max<=45);
    return run;
  }
  let checks=0;
  for(const mob of ['nt_gargoyle','nt_wolf'])for(const cls of ['warrior','priest','mage','rogue']){
    for(const hero of [true,false])for(const late of [true,false]){
      for(const edge of [true,false]){
        const r=follow(scene(mob,cls,hero,late,checks*.83,edge));
        assert.equal(r.n.won,1,[mob,cls,hero,late,edge,checks,r.n.failure].join(' '));
        assert(r.n.weak>r.g.t&&r.b.ntPose==='down');
        if(mob==='nt_gargoyle')assert(r.j.crack&&!r.j.hit,'应避开碎石');
        else assert(r.j.sprung===r.j.gates.length&&!r.j.bites);
        checks++;
      }
    }
  }
  const wrong=follow(scene('nt_gargoyle','mage',true,false),'idle');
  assert.equal(wrong.n.miss,1);
  const hit=follow(scene('nt_gargoyle','warrior',true,true),'hit');
  assert(hit.j.hit&&hit.n.won===1&&hit.n.weak-hit.g.t<3.1);
  const idle=follow(scene('nt_wolf','mage',false,false),'idle');
  assert(idle.j.bites===2&&idle.n.miss===1);
  assert.equal(idle.g.units.filter(u=>u.alive&&u.mob==='nt_whelp').length,2);
  const late=follow(scene('nt_wolf','priest',true,true),'late');
  assert(late.j.bites===1&&late.n.won===1);
  // 瞬移越过整根索不算，回身补穿会点亮。等狼追到后才扣血，每根仅扣一次。
  for(const heroic of [false,true]){
    const {g,p,n,b,j}=scene('nt_wolf','mage',heroic,false);
    const gate=j.gates[0],hp=b.hp;
    function sample(offset){
      g.t+=TICK;
      p.x=gate.x+gate.dx*offset;
      p.y=gate.y+gate.dy*offset;
      ntTickCast(g,b,n,j,TICK);
    }
    sample(20);assert.equal(j.i,0);
    for(let i=1;i<=35;i++)sample(20-i*5);
    assert.equal(j.i,1);assert(!j.sprung&&b.hp===hp);
    for(let i=0;i<29;i++)sample(-154);
    assert.equal(j.sprung,1);
    assert.equal(hp-b.hp,Math.round(b.hpMax*.008));
    assert(g.ev.some(e=>e.k==='trap')&&n.goal.includes('0.8%'));
  }
  for(const mob of ['nt_gargoyle','nt_wolf']){
    const relay=scene(mob,'mage',false,true);
    kill(relay.g,relay.p,relay.b);
    follow(relay);
    assert(relay.j.marks[0].by!==relay.p.id&&relay.n.won===1,mob+' 队友未接替');
    const {g,n,b}=scene(mob,'mage',true,true);
    ntReset(g);assert(!g.night&&!b.ntPose);
    if(n.twin)assert(!g.byId[n.twin].alive);
  }
  return checks;
}
const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.bridgeTest='+bridgeTest),env,{timeout:30000});
console.log('长桥通过',env.bridgeTest(),'组走位、错位、碎石击退、追猎补救、反伤、替补与重置');

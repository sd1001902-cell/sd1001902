'use strict';
// node tests/night-bridge-test.cjs index.html。直接运行发布页的战斗帧，不访问玩家存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function bridgeTest(){
  function scene(mob,cls,heroic,late,start=0,ring=false,seed=45119,ti=-1){
    const ch=newChar('seal','human',cls,'桥头');
    ch.lv=40;
    if(ti>=0){
      for(const tree of botTrees(cls,ti))for(const t of TREE[cls][tree].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
      assert(khMainSet(ch,ti));
    }
    const done=mob==='nt_gargoyle'?[]:['nt_gargoyle'];
    const g=newDungeon(charStats(ch),'night',seed,{heroic,from:0,done});
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU[0],p=g.player;
    assert.equal(b.mob,mob);
    // 这里只查机制流程，场上没有治疗，机制倍率按一倍算，调数值不会改变结果。真实倍率下的伤害由 raid-strike-test 核对。
    b.khRaidTune=[b.khRaidTune[0],1,1];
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
    ntStart(g,b);NT_TERROR.mute(g.night);if(late)g.night.stage=2;ntBridgeBegin(g,b,g.night);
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
      if(m.by===p.id&&mode!=='idle'&&!(mode==='late'&&!j.bites)&&!(mode==='hit'&&j.locked)){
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
  // 十八个主修各开一次：石翼首轮点玩家，下轮换队友。猎索仍优先远程输出。
  for(const mob of ['nt_gargoyle','nt_wolf'])for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
    const {g,p,j}=scene(mob,cls,true,false,0,false,45119,ti),lead=g.byId[j.marks[0].by];
    const far=roleOf(p)==='dps'&&['hunter','mage','priest'].includes(cls);
    assert.equal(lead===p,mob==='nt_gargoyle'||far,mob+' '+cls+ti);
    if(mob==='nt_gargoyle'){
      ntDrop(g);ntBridgeBegin(g,g.boss,g.night);
      assert.notEqual(g.night.cast.marks[0].by,p.id)
    }else if(!far)assert(roleOf(lead)==='dps'&&!CLS[lead.cls].auto?.melee,'优先换远程输出');
    checks++;
  }
  const wrong=follow(scene('nt_gargoyle','mage',true,false),'idle');
  assert.equal(wrong.n.miss,1);
  const hit=follow(scene('nt_gargoyle','mage',true,true),'hit');
  assert(hit.j.hit&&hit.n.won===1&&hit.n.weak-hit.g.t<5.1);
  // 进入碎岩风暴后，余震锁定引线者刚停下来的位置，不会一路追着人走。
  for(const heroic of [false,true]){
    const r=follow(scene('nt_gargoyle','mage',heroic,true));
    const zones=r.g.zones.filter(z=>z.n==='碎岩余震');
    if(!heroic){assert.equal(zones.length,0);continue}
    assert(zones.length>0&&zones.length<=2);
    const z=zones[0];
    assert(inZone(z,r.p.x,r.p.y,0)&&z.t>1.8&&z.dmg>0);
    r.p.x+=z.r+10;
    assert(!inZone(z,r.p.x,r.p.y,0));
    if(zones.length===2)assert(dist(z,zones[1])>2*z.r);
  }
  assert(!wrong.g.zones.some(z=>z.n==='碎岩余震'));
  const normal=scene('nt_gargoyle','mage',false,false);
  bridgeFinish(normal.g,normal.b,normal.n,normal.j,false,'撞空');
  assert.equal(normal.n.shell.hp,Math.round(normal.b.hpMax*.021));
  assert.equal(normal.n.shell.until,normal.g.t+11);
  assert.equal(NT_BRIDGE.status(normal.g,normal.b,normal.n),'转火石甲 · '+normal.n.shell.hp);
  const idle=follow(scene('nt_wolf','mage',false,false),'idle');
  assert(idle.j.bites===2&&idle.n.miss===1);
  assert.equal(idle.g.units.filter(u=>u.alive&&u.mob==='nt_whelp').length,1);
  const late=follow(scene('nt_wolf','mage',true,true),'late');
  assert(late.j.bites===1&&late.n.won===1);
  // 瞬移越过整根索不算，回身补穿会点亮。等狼追到后才扣血，每根仅扣一次。
  for(const heroic of [false,true]){
    const {g,p,n,b,j}=scene('nt_wolf','mage',heroic,false);
    const gate=j.gates[0],hp=b.hp;
    function sample(offset){
      g.t+=TICK;
      p.x=gate.x+gate.dx*offset;
      p.y=gate.y+gate.dy*offset;
      ntBridgeTick(g,b,n,j,TICK);
    }
    sample(20);assert.equal(j.i,0);
    for(let i=1;i<=35;i++)sample(20-i*5);
    assert.equal(j.i,1);assert(!j.sprung&&b.hp===hp);
    for(let i=0;i<29;i++)sample(-154);
    assert.equal(j.sprung,1);
    assert.equal(hp-b.hp,Math.round(b.hpMax*j.snarePct/100));
    assert(g.ev.some(e=>e.k==='trap'));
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
  // 双坦各自拉怪。副翼受击只扣共享血量一次，仇恨留在副翼。
  {
    const r=scene('nt_gargoyle','mage',true,false),{g,b,n,p}=r;
    const q=g.byId[n.twin],off=bridgeTank(g);
    assert(off!==g.tank&&q.target===off.id&&q.def.spd>0&&!q.def.ranged);
    assert.equal(ntTarget(g,off,b),q);
    assert.equal(ntTarget(g,g.tank,q),b);
    assert.equal(r.j.stone,b.id);
    const hp=b.hp,th=q.threat[off.id];
    off.target=q.id;
    for(const e of [q,b])dealDmg(g,off,e,517,{raw:1,nocrit:1,khEcho:1});
    assert.equal(b.hp,hp-517);
    assert.equal(q.hp,b.hp);assert(q.threat[off.id]>th);
    ntDrop(g);b.hp=b.hpMax*.49;
    g.t=n.rock;NT_BRIDGE.tick(g,b,n,TICK);
    assert.equal(n.stage,2);
    assert.equal(g.zones.filter(z=>z.n==='崩石').length,3);
    assert(g.zones.some(z=>z.n==='逆翼斩'&&z.s===q.id));
    g.zones.length=0;
    ntBridgeBegin(g,b,n);
    assert.equal(n.cast.stone,b.id);assert.equal(n.cast.from.x,q.x);
    follow({...r,j:n.cast});assert.equal(n.won,1);
    assert.equal(n.shell,null);
    assert(n.rise>g.t);
    const before=g.party.reduce((v,u)=>v+u.taken,0);
    g.t=n.reform+1;
    q.x=b.x+64;q.y=b.y;
    bridgeStoneCycle(g,b,n,3.1);
    assert(g.party.reduce((v,u)=>v+u.taken,0)>before,'双翼贴身应产生共鸣伤害');
  }
  {
    const {g,n,b,p}=wrong;
    assert(!g.khDuty.wave,'补救期间不能预先判负');
    const shell=g.byId[n.shell.id];
    assert.equal(ntTarget(g,p,b),shell);
    p.target=shell.id;
    const hp=b.hp;
    dealDmg(g,p,shell,n.shell.hp+173,{raw:1,nocrit:1,khEcho:1});
    assert(!n.shell&&b.hp===hp-173,'撞空后可击碎石甲，溢出计入本体');
    ntBridgeBegin(g,b,n);
    bridgeFinish(g,b,n,n.cast,false,'连续撞空');
    assert(n.cracks===2&&n.shell.hp>b.hpMax*.035);
    const before=p.taken;
    g.t=n.shell.until;
    bridgeStoneCycle(g,b,n,TICK);
    assert(!n.shell&&p.taken>before);
    assert.equal(g.khDuty.wave.reason,'石甲炸裂 · 还能错一次');
    ntBridgeBegin(g,b,n);
    bridgeFinish(g,b,n,n.cast,true,'双翼相撞');
    assert.equal(n.cracks,0);
  }
  // 抬血止血。过期多引一头，转火可减少嚎叫伤害。
  function pack(late,save){
    const {g,n,b,p}=scene('nt_wolf','priest',true,false);
    ntDrop(g);
    if(late)b.hp=b.hpMax*.45;
    g.t=n.maul;NT_BRIDGE.tick(g,b,n,TICK);
    const u=g.byId[n.wound.id];
    assert(!isTank(g,u));
    u.hp=u.hpMax*(save?.82:.5);
    g.t=n.wave;NT_BRIDGE.tick(g,b,n,TICK);
    assert.equal(!!n.wound,!save);
    g.t=n.t0+12;NT_BRIDGE.tick(g,b,n,TICK);
    assert.equal(bridgePack(g,n).length,(late?3:2)+(save?0:1));
    const wolf=bridgePack(g,n)[0];
    assert.equal(ntTarget(g,p,b),wolf);
    assert.equal(ntTarget(g,g.tank,wolf),b);
    assert.equal(ntTarget(g,bridgeTank(g),b),wolf);
    const before=g.tanks[0];
    before.hp=before.hpMax;n.howl=g.t;
    bridgeWolfCycle(g,b,n);
    assert(!n.howl);
    return before.hpMax-before.hp;
  }
  assert(pack(true,false)>pack(true,true));
  assert(pack(false,false)>pack(false,true));
  assert(idle.n.howl>idle.g.t,'引狼失误后留时间击杀幼狼');
  // 成功触网只压制狼王，残存幼狼仍会助嚎。首轮处置干净不吃固定伤害。
  function howl(heroic,count){
    const {g,n,b,j,p}=scene('nt_wolf','mage',heroic,true);
    n.maul=n.wave=Infinity;n.howl=g.t+9;
    bridgeCallPack(g,b,n,count);
    bridgeFinish(g,b,n,j,true,'穿过三索');
    if(!heroic){assert.equal(n.howl,0);return 0}
    assert(n.howl>g.t&&n.snared);
    const before=p.taken;g.t=n.howl;
    bridgeWolfCycle(g,b,n);
    assert(!n.howl&&!n.snared);
    assert.equal(!!g.khDuty.wave,count>=2);
    return p.taken-before;
  }
  assert.equal(howl(true,0),0);
  assert.equal(howl(false,1),0);
  assert(howl(true,2)>howl(true,1)&&howl(true,1)>0);
  return checks;
}
const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> 'globalThis.bridgeTest='+bridgeTest),env,{timeout:30000});
console.log('长桥通过',env.bridgeTest(),'组走位、错位、碎石击退、追猎补救、反伤、替补、转火、双坦仇恨、血痕、狼群与重置');

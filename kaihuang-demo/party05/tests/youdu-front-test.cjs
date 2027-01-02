'use strict';
// node tests/youdu-front-test.cjs —— 直接在内存加载源码，不生成网页、不读写角色存档。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const expand=f=>read('src/'+f).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub));
const ids=['t_fei','t_taowu','t_tuo','t_qiongqi'];
const cases=ids.map(id=>'cases.'+id+'='+require('./boss/'+id+'.cjs').toString()+';').join('\n');
const gear=read('tests/heroic-gear-sim.cjs');
const helpers=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('))+read('tests/boss-sim.js').split('loadGame();')[0];
function verify(){
  const battleStart=(id,heroic=true)=>{
    disk.clear();reseed(455);G=null;loadGame();
    team('youdu',{gear:'T1',crewGear:'T1',cls:'hunter',ti:0,heroic,skill:.82});
    const g=startRaid('youdu',id,45119,{heroic,master:11}),b=toBoss(g,id);
    pull(g,b);for(let k=0;k<60&&!b.combat;k++)tickG(g);
    assert.equal(g.bp.id,id);
    for(let k=0;k<30;k++)tickG(g);
    for(const p of liveP(g)){p.hp=p.hpMax;p.shield=0}
    return {g,b,s:g.bp,p:g.player}
  };
  for(const id of Object.keys(cases))for(const heroic of [false,true]){
    const {g,b,s}=battleStart(id,heroic);
    assert.equal(!!s.front,heroic);
    cases[id](g,b,s,assert);
    g.state='wipe';retryStage(g);
    assert(!g.bp&&b.alive&&!b.combat);
    if(id==='t_taowu'){
      const gnaw=b.abil.filter(a=>a.a.k==='gnaw');
      assert.equal(gnaw.length,1,'重整后应保留碎骨');
      assert.equal(gnaw[0].a.wind,1.1,'退出时还原基础读条')
    }
    assert(!g.units.some(e=>e.alive&&e.sumBy===b.id),'重置清理 '+id)
  }
  {
    const {g,b,s,p}=battleStart('t_fei');
    s.fields.push({x:p.x,y:p.y,r:125,dead:true});
    ydFeiCloud(g,b,s,{x:p.x+130,y:p.y,r:125});assert.equal(s.clean.length,0);
    ydFeiCloud(g,b,s,{x:p.x,y:p.y,r:125});assert.equal(s.clean.length,1);
    g.t=s.windAt;ydFeiWind(g,b,s);assert(s.purge);
    const hp=p.hp;g.t=s.purge.at;ydFeiWind(g,b,s);
    const small=hp-p.hp;
    p.x+=180;g.t=s.purge.at;ydFeiWind(g,b,s);
    assert(hp-small-p.hp>small,'离开绿地的伤害必须更大');
    g.t=s.purge.at;ydFeiWind(g,b,s);
    assert.equal(s.purge,null);assert.equal(s.front.protected+s.front.struck,30)
  }
  {
    const {g,b,s}=battleStart('t_taowu'),t=g.tank;
    const hit=n=>{
      addBuff(t,'gnaw',24,{n});
      return s.plan.damage(g,b,s,b,t,100*(1+.72*n),{khN:'碎骨'})
    };
    const third=hit(2);assert(hit(3)>third*1.5);
    s.post=s.posts[0];ydLockEnd(g,b,s,true);assert(hit(2)<third);
    g.t+=40;s.post=s.posts[1];ydLockEnd(g,b,s,true);
    assert(s.roar>g.t&&s.bones>g.t&&s.front.alternated===1)
  }
  {
    const {g,b,s}=battleStart('t_taowu');
    const [a,z]=g.tanks;
    b.stun=0;b.target=a.id;addBuff(a,'gnaw',24,{n:3});
    ydLockPass(g,b,s);assert.equal(s.pass.at,g.t+3.5);
    const due=s.pass.at;
    b.stun=.5;ydLockPass(g,b,s);assert.equal(s.pass.at,due+TICK);
    b.stun=0;g.t=s.pass.at;
    ydLockPass(g,b,s);assert.equal(s.front.missedSwaps,1);
    assert(g.ev.some(e=>e.k==='dmg'&&e.n==='锁喉'&&e.t===a.id));
    // 切成输出目标不算接手，副坦接稳才解除。
    b.target=g.player.id;ydLockPass(g,b,s);assert(s.pass);
    b.target=z.id;ydLockPass(g,b,s);assert.equal(s.pass,null);assert.equal(s.front.swaps,1);
    s.bones=g.t+8;b.target=a.id;ydLockPass(g,b,s);
    assert.equal(s.pass.at,g.t+5)
  }
  {
    const {g,b,s}=battleStart('t_taowu');
    const post=s.post=s.posts[0];
    s.lastWard=post.ward;
    Object.assign(b,ydPolar(b.arena,ydBearing(post,b.arena),170));
    ydLockTight(g,b,s);
    assert.equal(post.left,6-TICK);
    const hp=--s.link.hp,remaining=post.left;
    g.r3.spread={};ydLockTight(g,b,s);
    assert.equal(post.left,remaining);assert(!s.link);
    g.r3.spread=null;ydLockTight(g,b,s);assert.equal(s.link.hp,hp);
    for(let n=0;n<180&&s.post;n++)ydLockTight(g,b,s);
    assert.equal(s.front.timeouts,1);assert.equal(s.front.broken,1);assert(!s.link);
    assert(g.ev.some(e=>e.k==='dmg'&&e.n==='挣断'))
  }
  {
    const {g,b,s,p}=battleStart('t_tuo');
    ydDrumSpawn(g,b,s);assert.equal(s.brood.team.length,2);
    const [u,v]=s.brood.team;
    assert(u.alive&&u.def.brood&&u.combat);
    bpSelect(g,v);g.t+=BP_HOLD;bpTick(g,TICK);
    assert.equal(bpChoice(g),v);
    b.hp=b.hpMax*.4;const mult=b.dmgK;
    u.x=b.x;u.y=b.y;u.stun=0;broodAI(g,u,TICK);
    assert(!u.alive&&b.hp>b.hpMax*.4&&b.dmgK>mult);
    kill(g,v,p);ydDrumResolve(g,b,s);
    assert.equal(s.front.fed,1);assert.equal(s.front.stopped,1);
    g.yd.drum=null;ydDrumSpawn(g,b,s);assert.equal(s.brood.team.length,3);
    for(const a of s.brood.team)kill(g,a,p);
    ydDrumResolve(g,b,s);assert.equal(b.vulnK,1.5);assert.equal(s.front.stopped,4)
  }
  {
    const {g,b,s,p}=battleStart('t_qiongqi');
    const mark=g.tank;
    for(const u of g.party){u.x=mark.x;u.y=mark.y}
    p.x+=180;
    const skip=()=>ydMeatEnd(g,b,s,{parties:[{mark,group:g.party,need:g.party.length}]});
    skip();assert.equal(s.front.short,1);assert.equal(s.strikes,1);
    assert(!s.chase&&!g.bpWhy&&p.alive,'本人缺席第一次只预警，不能再叠加追击');
    g.t+=30;skip();assert.equal(s.strikes,2);assert(g.bpWhy.includes('噬义缺人'));
    assert.equal(g.state,'wipe');
  }
  {
    const {g,b,s,p}=battleStart('t_qiongqi'),mark=g.tank;
    for(const u of g.party){u.x=mark.x;u.y=mark.y}
    // 仅一位非玩家队友缺席时仍可救场。击杀追击者与放任其到时的两个分支都必须覆盖。
    const rear=g.party.find(u=>u!==p&&u!==mark&&roleOf(u)==='dps');rear.x+=180;
    const skip=()=>ydMeatEnd(g,b,s,{parties:[{mark,group:g.party,need:g.party.length}]});
    skip();assert.equal(s.front.short,1);assert(!s.strikes);assert(s.chase.team[0].alive);
    assert.equal(s.chase.team.length,2,'缺人比做齐了多追来一只');
    for(const u of s.chase.team)kill(g,u,p);ydMeatCheck(g,b,s);assert.equal(s.front.killed,2);
    g.t+=30;skip();assert(!g.bpWhy&&g.party.every(u=>u.alive));
    g.t=s.chase.end;ydMeatCheck(g,b,s);
    assert.equal(s.front.missed,2);
    assert(!s.chase&&khYdBusy(g,b,s),'刚漏了狡，猎群长啸等一等');g.t=s.rest+.01;g.r3.spread=null;s.wave=null;assert(!khYdBusy(g,b,s));
    assert(g.ev.some(e=>e.n==='狡群追击'&&e.k==='dmg'));
    assert(!g.ev.some(e=>e.k==='bpWipe'))
  }
  {
    const {g,b,s,p}=battleStart('t_qiongqi');
    ydMeatHunt(g,b,s,g.tank,true);
    const [early,late]=s.chase.team;
    assert.equal(early.huntAt,g.t+5.5);assert.equal(late.huntAt,g.t+12);
    late.hp=1;
    assert.equal(s.plan.target(g,b,s,p,b,[late,early]),early,'先处理即将扑杀的狡');
    g.t=early.huntAt;ydMeatCheck(g,b,s);
    assert.equal(s.front.missed,1);assert(!early.alive&&late.alive);
    kill(g,late,p);ydMeatCheck(g,b,s);
    assert.equal(s.front.killed,1);assert.equal(s.front.missed,1);
    assert(!s.chase);assert(!g.ev.some(e=>e.k==='dmg'&&e.n==='落地扑杀'))
  }
  {
    const {g,b,s}=battleStart('t_qiongqi');
    const w=s.wave={fly:true};
    ydMeatShare(g,b,s,w);
    const [a,d]=w.parties;
    const move=(u,t)=>{u.x=t.x;u.y=t.y};
    for(const q of w.parties)for(const u of q.group)move(u,q.home);
    move(g.tank,{x:(a.home.x+d.home.x)/2,y:(a.home.y+d.home.y)/2});
    g.t=w.relayAt;ydMeatRelay(g,s,w);
    assert.equal(s.front.relays,1);
    for(const q of w.parties)assert.equal(ydMeatFull(g,s,q),q.need-1,'换边前原圈不能凑数');
    const [x,y]=w.movers;
    move(x,d.mark);move(g.tank,a.mark);
    assert.equal(ydMeatFull(g,s,a),a.need,'临时补位应计数');
    assert.equal(ydMeatFull(g,s,d),d.need);
    move(y,a.mark);move(g.tank,d.mark);move(a.mark,d.mark);
    assert.equal([a,d].filter(q=>ydMeatInside(g,w,q,g.tank)).length,1,'压在一起只能算一次')
  }
  console.log('幽都狱前四王普通与英雄回归、净化避风、交替断链、换坦补嘲、截鼍与吞食、噬义追击与换位均通过')
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={ARG:'',disk,console,Math:math,assert:require('node:assert/strict'),reseed:s=>{seed=s>>>0},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now(){return 0}},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=expand('game.js').replace('return {open,apply,replace,chatSlots};',()=>require('./meet-fill.cjs')('roster,fill'))
 .replace('/* party05-end */',()=>'(function(){const cases={};'+cases+'\n'+helpers+';globalThis.run='+verify+';})();');
vm.runInNewContext(body,env);env.run();

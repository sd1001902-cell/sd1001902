'use strict';
// node tests/rider-head-test.cjs index.html。无头骑士墓园「断首归身」：队友会拖、会打、会挡，做错有惩罚，做对有回报，打完收干净。
// 内存临时角色，从落马那一刻开始走真实战斗，不访问玩家存档。
const fs=require('node:fs'),assert=require('node:assert/strict');
const run=require('./rider-phase-test.cjs');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function head(){
  const id='nt_rider',order=raidBosses('night'),RAW={duty:rhDuty,target:rhTarget,block:rhBlockDuty,tank:rhTankDuty};
  function scene(cls,ti,heroic,seed){
    rhDuty=RAW.duty;rhTarget=RAW.target;rhBlockDuty=RAW.block;rhTankDuty=RAW.tank;
    // 英雄穿毕业装，只看会不会做，不考输出。
    const key=heroic?'H3':'T3',ch=outfit(key,cls,ti);riderRoster(ch,key,heroic);reseed(seed);
    const g=newDungeon(charStats(ch),'night',seed,{heroic,from:0,done:order.slice(0,order.indexOf(id))});
    riderTeam(g);
    const b=g.bossU.find(u=>u.mob===id),p=g.player;
    for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*52;u.y=u.py=b.y+117+(i/5|0)*43});
    g.region=regionAt(g.map,p.x,p.y);ntDistrictTick(g,0,true);
    p.target=b.id;g.input.pull=1;tickG(g);g.ev.length=0;
    while(!g.night)tick({g,b,p});
    // 城门和过桥另有测试，这里直接落马。
    const q=g.rideQuest;ntDrop(g);NT_TERROR.mute(g.night);g.night.tr=null;b.hp=Math.round(b.hpMax*.62);
    b.x=b.px=4720;b.y=b.py=1000;q.d=rqRoadPoint.lengthPx;rqLaunch(g,b,g.night);q.d=rqRoadPoint.lengthPx;
    g.party.forEach((u,i)=>{u.x=u.px=4640+(i%5)*46;u.y=u.py=930+(i/5|0)*70;u.dash=null});
    return {g,b,p}
  }
  function tick(s,o={}){
    const {g,b,p}=s;
    if(p.alive){botAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my}
    if(o.heal)for(const u of g.party)if(u.alive)u.hp=u.hpMax;
    if(o.hp)b.hp=Math.round(b.hpMax*o.hp);
    if(g.khDuty)khRaidActive(g);
    tickG(g);o.each?.();g.ev.length=0
  }
  const until=(s,f,o,max=120)=>{const end=s.g.t+max;while(!f()&&s.g.t<end&&s.g.state==='play')tick(s,o);return f()};
  const clearAdds=s=>{for(const i of s.g.rideQuest.deadmen||[]){const e=s.g.byId[i];if(e?.alive)kill(s.g,e,s.p)}};
  const out=[];
  // 一、队友会做。两种难度、输出和坦克各带一次，每场四颗头，魂线九成有人挡，断首有人拽。
  // 打不打得碎还看输出，单场有运气，所以合体了就把次数清零接着打，十六颗里至少碎十二颗。
  let broke=0,joined=0;
  for(const [cls,ti,heroic,seed] of [['mage',1,true,45119],['warlock',0,false,47030],['paladin',0,true,48941],['warrior',0,false,51377]]){
    const s=scene(cls,ti,heroic,seed),{g,b}=s,tag=[cls,heroic?'英雄':'普通'].join(' ');
    until(s,()=>g.rideQuest.burstAt,{heal:1});
    let heads=0,held=0,leak=0,last=null,slow=0,bridge=0,pulls=0,joins=0;
    while(heads<4&&g.t<400&&g.state==='play')tick(s,{heal:1,hp:.55,each(){
      const q=g.rideQuest,h=q.head;
      if(!q)return;
      if(h)for(const u of g.party)if(u.alive&&dist(u,RH_YARD)>RH_YARD.out+1)bridge++;
      if(q.joins){joins+=q.joins;q.joins=0;g.night.faults=0}
      if(last&&!h){heads++;pulls+=last.pulls;slow=Math.max(slow,g.t-last.t0)}
      for(const [a,c] of q.soul||[]){held+=a;leak+=c}
      q.soul=[];last=h
    }});
    assert.equal(g.state,'play',tag);assert.equal(heads,4,tag+' 头没按时来');
    joined+=joins;broke+=heads-joins;
    assert(pulls>=heads*1.5,tag+' 断首没人拽 '+pulls);
    assert(slow<34,tag+' 打头太慢 '+slow);
    assert(held+leak>=20&&held/(held+leak)>=.9,tag+' 魂线挡住 '+held+'/'+(held+leak));
    assert(!bridge,tag+' 有人掉出墓园');
    out.push(tag+' 挡线 '+Math.round(held*100/(held+leak))+'% 拽 '+(pulls/heads).toFixed(1)+' 次 合体 '+joins+' 最慢 '+slow.toFixed(1)+' 秒')
  }
  assert(broke>=12,'十六颗头只碎了 '+broke+' 颗，合体 '+joined+' 次');
  // 二、剩一个坦克也有活路：头放慢一点，三场里至少两场追不上。
  {
    let safe=0;
    for(const seed of [53219,47030,61717]){
      const s=scene('mage',1,true,seed),{g}=s;
      until(s,()=>g.rideQuest.head,{heal:1,hp:.55});clearAdds(s);
      const h=g.rideQuest.head;h.held=0;const two=rhSpeed(g,h);
      kill(g,g.tanks.find(u=>u.id!==s.b.target),s.b);
      assert(rhSpeed(g,h)<two*.9,'单坦时头没有放慢');
      until(s,()=>!g.rideQuest.head,{heal:1,hp:.55});
      if(!g.rideQuest.joins)safe++
    }
    assert(safe>=2,'单坦三场被追上了 '+(3-safe)+' 场');
  }
  // 坦克全倒了，断首照样来，打不成持久战。普通没有狂暴，靠三次合体收场。
  {
    const s=scene('mage',1,false,47030),{g,b}=s;
    until(s,()=>g.rideQuest.burstAt,{heal:1,hp:.55});
    for(const u of g.tanks)if(u.alive)kill(g,u,b);
    assert(until(s,()=>g.rideQuest?.head||g.state!=='play',{heal:1,hp:.55},40),'没坦克断首就不来了');
    until(s,()=>g.state!=='play',{heal:1,hp:.55},220);
    assert.equal(g.state,'wipe','没坦克还能一直磨下去')
  }
  // 二之二、两个坦克各管一边。副坦嘲讽断首，它掉头跟他走，离身子越来越远，一次比一次短。拖身子的坦克嘲讽不算数。
  for(const heroic of [true,false]){
    const s=scene('mage',1,heroic,45119),{g,b}=s;
    until(s,()=>g.rideQuest.head&&g.t>g.rideQuest.head.go+.2,{heal:1,hp:.55});
    const h=g.rideQuest.head,a=g.byId[h.id],body=g.byId[b.target],hand=g.tanks.find(u=>u!==body),long=[];
    assert(isTank(g,body)&&hand.alive);
    addBuff(a,'taunt',5,{by:body.id});tick(s,{heal:1,hp:.55});assert(!h.grip,'拖身子的坦克把头招到身子上了');
    assert(rhPairKeep(g,hand,b)&&rhPairKeep(g,body,a)&&!rhPairKeep(g,hand,a)&&!rhPairKeep(g,body,b),'群嘲会抢走搭档那一边');
    let was=null,gap=0;
    until(s,()=>{const k=h.grip;if(k&&k!==was){was=k;gap=dist(a,b);long.push(k.all)}
      if(was&&!h.grip&&gap){assert(dist(a,b)>gap+60||dist(a,b)>600||was.all<2.5,'拽了没拉远 '+[gap,dist(a,b)]);gap=0}
      return long.length>=3||!g.rideQuest.head},{heal:1,hp:.55});
    assert(long.length>=2&&long.every((v,i)=>!i||v<long[i-1]),'拽住的时间该越来越短 '+long);
    assert.equal(b.target,body.id,'两个坦克串了位');
  }
  // 三、不拖也不拽：头碰到身子就合体。第一次重伤，英雄第二次、普通第三次灭团。
  for(const heroic of [true,false]){
    const s=scene('mage',1,heroic,55813),{g,b}=s,tag=heroic?'英雄':'普通';
    rhTankDuty=()=>0;
    until(s,()=>g.rideQuest.head&&g.rideQuest.head.gap<90,{heal:1,hp:.55});
    for(const u of g.party)u.hp=u.hpMax;
    const before=g.rideQuest.joins||0;
    until(s,()=>g.rideQuest.joins===1,{hp:.55},20);
    assert.equal(before,0);assert.equal(g.rideQuest.joins,1,tag);assert(!g.rideQuest.head&&!g.night.cast,'合体后头要收掉');
    const list=g.party.filter(u=>!isTank(g,u)).map(u=>1-u.hp/u.hpMax).sort((a,b)=>a-b),lost=list[list.length>>1];
    assert(g.state==='play'&&g.party.every(u=>u.alive)&&lost>=.45&&lost<=.75,tag+' 合体当下掉血 '+list.map(v=>v.toFixed(2)));
    assert(g.khDuty.wave?.reason.startsWith('头身合体'),tag+' 没有余震');
    const last=heroic?2:3;
    until(s,()=>g.state!=='play',{heal:1,hp:.55},200);
    assert.equal(g.state,'wipe',tag+' 第'+last+'次没灭团');assert(g.night.reason.startsWith('头身合体'),g.night.reason);
    assert.equal(g.rideQuest.joins,last,tag);
    raidRespawn(g);assert(!g.rideQuest&&!g.night&&!g.units.some(e=>e.alive&&e.mob==='nt_head')&&b.hp===b.hpMax,'重整没收干净');
    out.push(tag+' 合体当下掉 '+Math.round(lost*100)+'%')
  }
  // 四、没人挡魂线，骑士一直回血。有人挡就一滴不回，挡的人越挨越疼。
  for(const heroic of [true,false]){
    const s=scene('mage',1,heroic,57901),{g,b}=s;
    until(s,()=>g.rideQuest.head?.link&&g.t>=g.rideQuest.head.link.on,{heal:1,hp:.55});
    const q=g.rideQuest,L=q.head.link,burn=[];
    let who=0;
    while(q.head?.link===L){const hp=g.party.map(u=>u.hp);tick(s,{each(){if(L.blk&&L.held>burn.length){burn.push(L.n[L.blk]);who=L.blk}}})}
    assert(L.held>=8&&!isTank(g,g.byId[who]),'坦克不该去挡');
    assert(Object.keys(L.n).length>=2&&Math.max(...Object.values(L.n))<=6,'挡线没有轮换 '+JSON.stringify(L.n));
    until(s,()=>!q.head,{heal:1,hp:.55});
    rhBlockDuty=()=>0;
    until(s,()=>q.head?.link&&g.t>=q.head.link.on,{heal:1,hp:.55});
    const K=q.head.link,deal=dealDmg;dealDmg=function(a,c,t){return t===b?0:deal.apply(this,arguments)};
    // 把人都挪出线外，单看回血。
    const from=b.hp;
    while(q.head?.link===K){for(const u of g.party)if(!isTank(g,u)&&rhOnLine(u,g.byId[q.head.id],b)){u.x=u.px=g.byId[q.head.id].x-60*Math.sign(b.x-g.byId[q.head.id].x);u.y=u.py+=70}tick(s,{heal:1})}
    dealDmg=deal;
    const back=(b.hp-from)/b.hpMax;
    assert(back>(heroic?.035:.025)&&back<.09,'没人挡时回血 '+back);
    out.push((heroic?'英雄':'普通')+' 漏一条线回 '+(back*100).toFixed(1)+'%')
  }
  // 五、打头不亏，碎了有回报，身子没头时砍上去只剩三成。
  {
    const s=scene('mage',1,true,60133),{g,b,p}=s;
    until(s,()=>g.rideQuest.head,{heal:1,hp:.55});
    const a=g.byId[g.rideQuest.head.id],was=b.hp,hp=a.hp,mine=p.dmg;
    dealDmg(g,p,a,20000,{raw:1,nocrit:1});
    const took=hp-a.hp;assert(took>0&&was-b.hp>=took&&p.dmg-mine===took,'打头的伤害没有照样算到骑士身上，或记错了人');
    const h0=b.hp;dealDmg(g,p,b,20000,{raw:1,nocrit:1});const thin=h0-b.hp;
    dealDmg(g,p,a,a.hp*3,{raw:1,nocrit:1});tick(s,{heal:1});
    assert(!g.rideQuest.head&&g.night.weak>g.t&&b.stun>3&&b.ntPose==='down','头碎后骑士要跪地易伤');
    const h1=b.hp;dealDmg(g,p,b,20000,{raw:1,nocrit:1});const full=h1-b.hp;
    assert(thin<took*.45&&full>took*1.25,[thin,took,full].join(' '));
    until(s,()=>g.rideQuest.head,{heal:1,hp:.55},60);assert(g.rideQuest.head,'没有长出下一颗头');
    // 头在场时别的狠招都让开。
    const bad=new Set();
    until(s,()=>!g.rideQuest.head,{heal:1,hp:.55,each(){const c=g.night?.court;if(g.rideQuest?.head&&(g.rideQuest.danger||c?.trial||c?.crush||c?.event||b.bc))bad.add(g.rideQuest.danger?'锁魂':c?.event?.k||'重击')}});
    assert(!bad.size,'归身期间还有别的招 '+[...bad]);
    until(s,()=>g.rideQuest.head,{heal:1,hp:.55},60);
    kill(g,b,p);tick(s);
    assert(!g.units.some(e=>e.alive&&e.mob==='nt_head')&&g.rideQuest.phase==='break','骑士倒下后头还在');
  }
  // 六、远程落点永远在墓园里。原来骑士靠西时会退回桥上，几个人卡成一条竖线。
  {
    const s=scene('mage',1,true,62318),{g,b}=s;
    until(s,()=>g.rideQuest.burstAt,{heal:1});
    for(const [x,y] of [[4330,985],[4420,700],[4420,1290],[4770,985],[5180,985]])for(let k=0;k<12;k++){
      b.x=x;b.y=y;const w=rqRangedGoal(g,g.party.find(u=>!isTank(g,u)),b,k*TAU/12);
      assert(w&&dist(w,RH_YARD)<=RH_YARD.r&&dist(w,b)>=150,'落点出圈 '+[x,y,k])
    }
    const u=g.party.find(v=>!isTank(g,v));u.x=4300;u.y=985;u.mx=u.my=0;rqMotion(g,u);
    assert(!u.mx&&!u.my,'已经在墓园里的人还被往回拽');
  }
  console.log('通过 · 断首归身：'+out.join('；'))
}
run(raw,head);

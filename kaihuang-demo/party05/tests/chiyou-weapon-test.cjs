'use strict';
// node tests/chiyou-weapon-test.cjs index.html。兵主蚩尤：夺兵、追杀、喝断、捅背。队友真的会做，没做成真的会罚，打完状态清干净。不访问玩家存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function check(){
  const id='tq_chiyou';
  function start(cls,heroic,seed){
    const ch=newChar('seal','human',cls,'夺兵检查');ch.lv=40;lvLearn(ch);
    const L=raidBosses('tianqing'),g=newDungeon(charStats(ch),'tianqing',seed,{heroic,from:0,done:L.slice(0,L.indexOf(id))});
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU.find(u=>u.mob===id),p=g.player;
    // 只看分工和走位。人打不死，首领血够厚，不会中途打完。
    b.khRaidTune=[b.khRaidTune[0],.02,.02];b.hpMax*=60;b.hp=b.hpMax;
    g.party.forEach((u,i)=>{u.hpMax*=40;u.hp=u.hpMax;u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+(i/5|0)*45});
    g.t=1;p.target=b.id;g.input.pull=1;
    return {g,b,p}
  }
  // 代打玩家和队友走同一份 botAI。each 里可以改玩家这一拍的输入。
  function step(r,each){
    const {g,b,p}=r;
    if(g.khDuty)khRaidActive(g);
    if(!r.hand)botAI(g,p,TICK);
    else{
      // 手动坦克：只管绕到蚩尤背后，嘲讽由测试来按
      const q=g.bp?.q,a=q?.by?datan2(b.y-q.by.y,b.x-q.by.x):0,c=datan2(p.y-b.y,p.x-b.x),d=angDiff(c,a),h=Math.abs(d)>.6?c+Math.sign(d)*.6:a;
      p.mx=p.my=0;if(q)moveTo(p,b.x+92*dcos(h),b.y+92*dsin(h),6)
    }
    g.input.mx=p.mx;g.input.my=p.my;each?.();
    for(const u of g.party)if(u.alive)u.hp=u.hpMax;
    tickG(g);g.ev.length=0
  }
  const until=(r,f,sec,each)=>{for(let i=0;i<sec*30;i++){if(f())return true;assert.equal(r.g.state,'play');step(r,each)}return !!f()};

  // 一、两种难度、三个职业，各打到两套兵器碎完。同一套走法，每一轮都捅中。
  for(const [cls,heroic,seed] of [['mage',true,45119],['mage',false,45119],['rogue',true,47030],['warrior',false,48941]]){
    const r=start(cls,heroic,seed),{g,b,p}=r,tag=[cls,heroic?'英雄':'普通'].join(' ');
    assert(until(r,()=>g.bp,20));const s=g.bp,tank=isTank(g,p);
    assert.equal(b.guardK,.38,tag+' 开场铁额');assert.equal(b.khArmor,'铜头铁额');
    const seen=[];
    for(let n=1;n<=4;n++){
      assert(until(r,()=>s.q?.stage==='run',90),tag+' 第'+n+'件没人拿');
      const q=s.q,u=q.by;seen.push(u===p);
      assert(!isTank(g,u),'坦克不拿兵器');
      step(r);assert.equal(b.target,u.id,'盯着拿兵器的人');
      assert(until(r,()=>s.q!==q,20));
      assert(s.taken.has(q.id),tag+' 第'+n+'件没捅中');assert(s.open>0&&b.vulnT>0&&b.vulnK>1);
      step(r);assert.equal(b.guardK,0,'破防吃满伤害');
      assert(until(r,()=>!(s.open>0),9));step(r);
      assert.equal(b.guardK,[.46,.55,.65,0][n-1],tag+' 碎 '+n+' 件后的铁额');
      assert(!s.taken.has(s.posture?.id),'碎掉的兵器不再出招')
    }
    assert.deepEqual(seen,tank?[false,false,false,false]:[true,false,true,false],tag+' 轮流');
    assert(s.bare&&!s.strikes);
    for(let i=0;i<300;i++)step(r);assert(!s.q,'四件全碎就不再夺');
    b.hp=b.hpMax*.49;step(r);
    assert(until(r,()=>s.forged,60),'半血重铸');step(r);assert(!s.bare&&!s.taken.size&&b.guardK===.38);
    for(let n=1;n<=2;n++){
      assert(until(r,()=>s.q,40));const q=s.q;assert(q.fog);
      assert(until(r,()=>s.q!==q,40));assert(s.taken.has(q.id),tag+' 雾里第'+n+'件没捅中')
    }
    assert(!s.strikes,tag+' 不该有失误');
    // 打完清干净
    b.hp=1;dealDmg(g,p,b,9e9,{raw:1,nocrit:1});assert(!b.alive&&!g.bp&&!b.guardK&&!b.khArmor&&!hasBuff(b,'taunt'));
  }

  // 二、拿兵器的人倒下：兵器掉在原地，最近的人接着拿，剩的时间多给四秒。
  {
    const r=start('mage',true,45119),{g,b,p}=r;
    assert(until(r,()=>g.bp?.q?.stage==='run'&&g.bp.q.ran>2,60));const s=g.bp,q=s.q,left=q.left,at={x:p.x,y:p.y};
    assert.equal(q.by,p);kill(g,p,b);step(r);
    assert.equal(q.stage,'drop');assert(dist(q.spot,at)<30);assert(q.by!==p&&q.by.alive);
    assert(until(r,()=>q.stage==='run',12),'没人去捡');assert(q.left>left&&q.left<=12);
    assert(until(r,()=>s.q!==q,20));assert(s.taken.has(q.id),'接手的人也捅得中')
  }
  // 三、只剩一个坦克照样喝得住。坦克全倒，队友轮流挡三次，他踉跄转身。
  for(const n of [1,0]){
    const r=start('mage',false,47030),{g,b}=r;
    assert(until(r,()=>g.bp,20));const s=g.bp;
    for(const u of g.tanks.slice(n))kill(g,u,b);
    assert(until(r,()=>s.q?.stage==='run',60));const q=s.q;let blocks=0;
    assert(until(r,()=>{blocks=Math.max(blocks,q.blocks);return s.q!==q},24));
    assert(s.taken.has(q.id),(n?'单坦':'无坦')+'没捅中');if(!n)assert(blocks>=2)
  }
  // 四、没做成：没人喝断，时间走完记一次；英雄两次、普通三次灭团。
  for(const heroic of [true,false]){
    const r=start('mage',heroic,45119),{g}=r;
    assert(until(r,()=>g.bp,20));const s=g.bp,cap=heroic?2:3;
    for(let n=1;n<=cap;n++){
      assert(until(r,()=>s.q,60));const q=s.q;
      assert(until(r,()=>s.q!==q||g.state!=='play',60,()=>{for(const u of g.tanks)u.cds[TANK_TAUNT[u.cls]]=9;q.blockCd=9})||g.state!=='play');
      if(n<cap){assert.equal(s.strikes,n);assert.equal(bpStrikes(g).cap,cap);assert(g.khDuty.wave)}
    }
    assert.equal(g.state,'wipe',(heroic?'英雄':'普通')+' 第'+cap+'次没灭');assert(g.bpWhy.includes('没捅出去'))
  }
  // 五、点到玩家却站着不动：队友替他夺、替他捅，但算一次失误，一轮最多一次。普通攒满三次灭团。
  for(const heroic of [true,false]){
    const r=start('mage',heroic,45119),{g,p}=r,cap=heroic?2:3,idle=()=>{g.input.mx=g.input.my=0;p.mx=p.my=0;if(g.bp&&!g.bp.q)p.x=p.px=g.bp.car.x};
    assert(until(r,()=>g.bp,20));const s=g.bp;
    assert(until(r,()=>s.q,60,idle));const q=s.q;assert.equal(q.by,p);
    assert(until(r,()=>q.by!==p,14,idle),'没换人');assert(q.t>=10&&q.t<12);assert.equal(s.strikes,1);
    assert(until(r,()=>s.q!==q,40,idle));assert(s.taken.has(q.id),'替补的队友没捅中');assert.equal(s.strikes,1);
    for(let i=0;i<200*30&&g.state==='play';i++){if(s.bare&&!s.forged)r.b.hp=r.b.hpMax*.49;step(r,idle)}
    assert.equal(g.state,'wipe',(heroic?'英雄':'普通')+' 站着不动也能混过去');assert.equal(s.strikes,cap);assert(g.bpWhy.includes('没人去夺'))
  }
  // 六、玩家当坦克：喊早了不算，半秒后还给他；亮灯以后按才算。灯一直亮到时间快走完，远不止 1.2 秒。
  {
    const r=start('warrior',true,45119),{g,b,p}=r,sk=TANK_TAUNT.warrior;
    assert(until(r,()=>g.bp?.q?.stage==='run',60));const s=g.bp,q=s.q,slot=p.sk.indexOf(sk);assert(slot>=0);
    r.hand=true;for(let i=0;i<15;i++)step(r);
    let lit=0;
    const press=()=>{p.target=b.id;g.input.press.push(slot)};
    assert(!s.tauntCue);step(r,press);step(r);step(r);assert(!q.turn&&b.target===q.by.id,'喊早了不算');assert(p.cds[sk]<=.5);
    until(r,()=>s.tauntCue,8);assert(s.tauntCue,'该亮灯');
    for(;lit<40&&s.tauntCue&&!q.turn;lit++)step(r);
    assert(lit>=36,'按嘲讽的窗口 '+(lit/30).toFixed(1)+' 秒');
    step(r,press);step(r);step(r);assert(q.turn||s.taken.has(q.id),'亮灯后按就喝住');assert(!s.tauntCue,'喝住以后灯该灭');
    assert(until(r,()=>s.q!==q,4));assert(s.taken.has(q.id));assert.equal(s.mine,1)
  }
  console.log('通过 · 蚩尤两种难度同一套走法、六件全中、倒地接手、单坦与无坦、失误灭团、点名不去也灭团、玩家当坦克的嘲讽窗口、打完清场')
}
const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},localStorage:{getItem(){return null},setItem(){},removeItem(){}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>'('+check.toString()+')();'),env,{timeout:400000});

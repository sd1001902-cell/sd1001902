'use strict';
// 永夜王庭。使用正式构建中的进度、拉怪、灭团、碰撞和寻路。模拟击杀只省略技能结算。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function run(){
  const ch=newChar('seal','human','mage','王庭领路人');ch.lv=40;lvLearn(ch);
  const ids=raidBosses('night');
  const fresh=(done,heroic=true)=>newDungeon(charStats(ch),'night',45119,{from:0,done,heroic});
  const expected=['gargoyle','wolf','count','witch','rider','siren','king','dragon'].map(s=>'nt_'+s);
  assert.deepEqual(ids,expected);
  let count=0;
  const body=(x,y)=>({team:0,px:x,py:y,x,y,r:18});
  function walk(g,from,to){
    const [x,y]=to,u=body(...from);
    for(let j=0;j<3600;j++){
      u.mx=u.my=0;
      if(navTo(g,u,x,y,9)){count++;return}
      u.px=u.x;u.py=u.y;
      u.x+=u.mx*7;u.y+=u.my*7;
      clampMap(g,u);
      assert(dist(u,{x:u.px,y:u.py})<9,'撞墙跳跃');
      for(const p of g.map.islands)assert(dist(p,u)>=p.r+u.r-.1,'穿越中岛');
      for(const d of g.map.decks){
        if(u.x<d.x0||u.x>d.x1||(u.y<0)!==(d.y<0))continue;
        assert(Math.abs(u.y-d.y)+u.r<=ntSpan(d,u.x)+1e-5,'进入深渊');
      }
    }
    assert.fail('寻路受阻 '+from+' 到 '+to+' 停在 '+[u.x,u.y]);
  }
  const boss=(g,i)=>g.bossU.find(b=>b.mob===ids[i]);
  function doorway(g,w,open){
    const u=w.a==='h'?body(w.gate.c,42):body(-42,w.gate.c);
    const axis=w.a==='h'?'y':'x',sign=Math.sign(u[axis]);
    for(let i=0;i<16;i++){
      u.px=u.x;u.py=u.y;u[axis]-=sign*6;clampMap(g,u);
    }
    assert.equal(Math.sign(u[axis])!==sign,!!open,'门 '+w.gate.link);
    for(const offset of [0,292]){
      const blink=w.a==='h'?body(w.gate.c+offset,95):body(-95,w.gate.c+offset);
      blink[axis]=-blink[axis];
      clampMap(g,blink);
      assert.equal(Math.sign(blink[axis])!==sign,!!open&&!offset,'瞬步穿墙 '+w.gate.link);
    }
    count++;
  }
  function verifySpawn(g,region){
    assert.equal(g.region.id,region);
    for(const u of g.party){
      assert(u.alive);
      assert.equal(regionAt(g.map,u.x,u.y),g.region);
      for(const e of g.units)if(e.pk&&e.alive&&e.pk.reg===region)assert(dist(e,u)>=e.aggro,'复活点在警戒范围 '+e.mob+' '+region);
    }
    count++;
  }
  for(const heroic of [false,true])for(const east of [false,true]){
    const order=east?[0,1,4,5,2,3,6,7]:[0,1,2,3,4,5,6,7];
    const regions=east?[1,1,1,3,2,2,4,4]:[1,1,1,2,3,3,4,4];
    const g=fresh([],heroic),done=[];
    for(const [n,i] of order.entries()){
      const progress={[heroic?'khHeroWeek':'raid']:{wk:weekKey(Date.now()),done:done.slice()}};
      assert.equal(raidFrom(progress,'night',heroic),n===2?2:i,'集合石推进首领');
      const resume=fresh(done,heroic);
      verifySpawn(resume,regions[n]);
      assert.equal(resume.bossU.length,8-done.length);
      assert(resume.bossU.every(b=>!done.includes(b.mob)));
      for(const w of g.map.walls)doorway(g,w,n>=(w.gate.r===1?2:6));
      for(const h of [g,resume])for(const e of h.bossU)if(e.alive){
        const expected=n===2?[ids[2],ids[4]]:n===3?[ids[i],ids[order[4]]]:[ids[i]];
        assert.equal(ntUnlocked(h,e),expected.includes(e.mob),'开战权限 '+e.mob+' / '+done);
      }
      const b=boss(g,i),a=b.arena,road=[a.x,a.y];
      walk(resume,[resume.player.x,resume.player.y],road);
      walk(g,[g.player.x,g.player.y],road);
      if(n===3||n===5)assert(!ntShortcut(g));
      for(const u of g.units)if(u.pk&&u.pk.o<a.o&&u.pk.reg===a.reg)u.alive=false;
      g.party.forEach((u,j)=>{u.x=u.px=a.x+(j%5-2)*30;u.y=u.py=a.y+125+Math.floor(j/5)*42});
      raidMapTick(g,TICK);
      assert.equal(g.region.id,a.reg);
      assert.equal(raidPullTarget(g),b);
      g.input.pull=1;raidMapTick(g,TICK);raidMapTick(g,TICK);
      assert(g.seal&&g.seal.b===b.id);
      assert(!ntTravel(g,g.map.regions[3]));
      g.party[1].x=a.x+720;g.party[2].x=a.x+1820;
      raidMapTick(g,3.1);
      assert.equal(g.seal.court,a);
      assert(g.party.every(u=>u.sealIn&&ntRoomHas(a,u.x,u.y,u.r)));
      for(let k=0;k<48;k++){
        const t=k*Math.PI/24,c=dcos(t),s=dsin(t),d=ntRoomRay(a,a.x,a.y,t,18);
        assert(d>250&&d<800);
        const u=body(a.x+1000*c,a.y+1000*s);u.sealIn=1;
        ntRoomClip(a,u,18);
        assert(ntRoomHas(a,u.x,u.y,18));
        assert(!ntRoomHas(a,u.x,u.y,19));
        assert(Math.abs(dist(u,a)-d)<.3);
      }
      ntStart(g,b);
      for(const u of g.party)u.alive=false;
      raidRespawn(g);
      assert(!g.seal&&!g.night&&b.alive&&b.hp===b.hpMax);
      verifySpawn(g,a.reg);
      for(const u of g.party){u.x=u.px=a.x;u.y=u.py=a.y+100}
      g.input.pull=1;raidMapTick(g,TICK);raidMapTick(g,TICK);
      assert(g.seal&&g.seal.b===b.id);
      b.alive=false;b.hp=0;b.combat=false;raidMapTick(g,TICK);
      const ev=g.ev.filter(e=>e.k==='clear');
      assert.equal(ev.length,n+1);assert.equal(ev.at(-1).boss,b.mob);assert.equal(ev.at(-1).i,i);
      done.push(b.mob);
      if(n===3||n===5){
        const dest=ntShortcut(g);
        assert.equal(dest.id,n===3?(east?2:3):4);
        assert(!ntTravel(g,g.region));
        g.party[3].alive=false;
        assert(!ntTravel(g,dest));
        g.party[3].alive=true;
        walk(g,[a.x,a.y],dest.cp);
        assert(ntTravel(g,dest));
        verifySpawn(g,dest.id);
      }
      count++;
    }
    assert.equal(g.result,'win');assert(!ntShortcut(g));
  }
  // 两侧从远离桥头的位置入桥，路径不能在斜边来回抖动。伪王存活时吊桥保持升起。
  const g=fresh(ids.slice(0,7));
  for(const [a,b] of [[[-3890,110],[-1600,1722]],[[1340,-1800],[2830,-120]],[[-3090,-950],[3050,955]],[[3050,955],[960,-870]]]){
    walk(g,a,b);walk(g,b,a);
  }
  for(const p of g.map.islands)for(let i=0;i<24;i++){
    const t=Math.PI*i/12,dx=Math.cos(t)*302,dy=Math.sin(t)*302;
    walk(g,[p.x-dx,p.y-dy],[p.x+dx,p.y+dy]);
  }
  const before=fresh(ids.slice(0,6)),u=body(1500,-1041);
  for(let i=0;i<300;i++){u.px=u.x;u.x+=7;clampMap(before,u)}
  assert(u.x<1610);walk(g,[u.x,u.y],[3030,-1000]);
  return count;
}
const env={assert,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},localStorage:{getItem(){return null},setItem(){}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>'\nglobalThis.checks=('+run+')()'),env,{timeout:60000});
console.log('通过 · 永夜王庭双翼、存档、封场、灭团、过桥和近路',env.checks,'组');

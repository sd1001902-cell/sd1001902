'use strict';
// 永夜王庭。使用正式构建中的进度、拉怪、灭团、碰撞和寻路。模拟击杀只省略技能结算。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function run(){
  const ch=newChar('seal','human','mage','王庭领路人');ch.lv=40;lvLearn(ch);
  const ids=raidBosses('night');
  const fresh=(done,heroic=true)=>{
    const g=newDungeon(charStats(ch),'night',45119,{from:0,done,heroic});
    assert(g.crown&&g.rideDemo);return g;
  };
  function pull(g,b){
    g.input.pull=1;g.input.ntPullId=b.id;
    for(let j=0;j<180&&!g.seal?.closed;j++){g.t+=TICK;raidMapTick(g,TICK)}
    assert(g.seal?.closed&&g.seal.b===b.id,'无法开战 '+b.mob);
  }
  const expected=['gargoyle','wolf','count','witch','rider','siren','king','dragon'].map(s=>'nt_'+s);
  assert.deepEqual(ids,expected);
  let count=0;
  const body=(x,y,r=18)=>({team:0,px:x,py:y,x,y,r});
  function validPoint(g,x,y,r=18){
    const u=body(x,y,r);
    clampMap(g,u);
    assert.equal(u.x,x,'落点横坐标受阻 '+[x,y]+' → '+[u.x,u.y]);
    assert.equal(u.y,y,'落点纵坐标受阻 '+[x,y]+' → '+[u.x,u.y]);
  }
  function walk(g,from,to){
    validPoint(g,...from);
    validPoint(g,...to);
    const [x,y]=to,u=body(...from);
    for(let j=0;j<3600;j++){
      u.mx=u.my=0;
      if(navTo(g,u,x,y,9)){
        assert(dist(u,{x,y})<=9,'未到终点 '+to+' 停在 '+[u.x,u.y]);
        count++;return;
      }
      u.px=u.x;u.py=u.y;
      u.x+=u.mx*7;u.y+=u.my*7;
      clampMap(g,u);
      assert(dist(u,{x:u.px,y:u.py})<9,'撞墙跳跃 '+from+' 到 '+to+' 在 '+[u.px,u.py]+' → '+[u.x,u.y]);
      for(const p of g.map.islands)assert(dist(p,u)>=p.r+u.r-.1,'穿越中岛');
      for(const d of g.map.decks){
        if(d.dome&&u.x>=4610&&u.y<0){
          assert(ntRoomHas(CROWN_LANDING,u.x,u.y,u.r),'走出龙巢桥口');
          for(const v of CROWN_COLUMNS)assert(dist(v,u)>=32+u.r-.01,'穿过立柱');
          continue;
        }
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
      validPoint(g,u.x,u.y,u.r);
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
      // 两个落后的队友留在来路上，既在屋外，又不越过未解锁的路障。
      const back=a.reg===2?1:-1;
      for(const [j,lag] of [[1,980],[2,1820]]){
        const u=g.party[j];
        u.x=u.px=a.x+back*lag;
        validPoint(g,u.x,u.y,u.r);
        assert(!ntRoomHas(a,u.x,u.y,u.r));
      }
      pull(g,b);
      assert(!ntTravel(g,g.map.regions[3]));
      assert.equal(g.seal.court,a);
      if(a.zone===11){
        // 追骑的演武场可自由进出，掉队队友保留原有坐标，不允许封场瞬移。
        assert(g.seal.rqOpen&&g.party.every(u=>u.sealIn));
        assert.equal(g.party[1].x,a.x-980);assert.equal(g.party[2].x,a.x-1820);
      }else assert(g.party.every(u=>u.sealIn&&ntRoomHas(a,u.x,u.y,u.r)));
      // 保留每场 48 条射线，独立核对各战场实测最短、最长可达距离（含 18 脚圈）。
      const ranges=[[312,841],[236,795],[315,765],[291,690],[296,686],[276,687],[272,804],[275,908]];
      const [min,max]=ranges[i];let short=Infinity,long=0;
      for(let k=0;k<48;k++){
        const t=k*Math.PI/24,c=dcos(t),s=dsin(t),d=ntRoomRay(a,a.x,a.y,t,18);
        assert(d>=min&&d<max);short=Math.min(short,d);long=Math.max(long,d);
        const u=body(a.x+1000*c,a.y+1000*s);u.sealIn=1;
        ntRoomClip(a,u,18);
        assert(ntRoomHas(a,u.x,u.y,18));
        assert(!ntRoomHas(a,u.x,u.y,19));
        assert(Math.abs(dist(u,a)-d)<.3);
      }
      assert(short<min+1&&long>=max-1);
      ntStart(g,b);
      for(const u of g.party)u.alive=false;
      raidRespawn(g);
      assert(!g.seal&&!g.night&&b.alive&&b.hp===b.hpMax);
      verifySpawn(g,a.reg);
      for(const u of g.party){u.x=u.px=a.x;u.y=u.py=a.y+100}
      pull(g,b);
      b.alive=false;b.hp=0;b.combat=false;raidMapTick(g,TICK);
      const ev=g.ev.filter(e=>e.k==='clear');
      assert.equal(ev.length,n+1);assert.equal(ev.at(-1).boss,b.mob);assert.equal(ev.at(-1).i,i);
      done.push(b.mob);
      if(i===6){
        assert(!crownBridgeOpen(g));g.t+=1.8;assert(crownBridgeOpen(g));
      }
      if(n===3||n===5){
        const dest=ntShortcut(g);
        assert.equal(dest.id,n===3?(east?2:3):4);
        assert(!ntTravel(g,g.region));
        g.party[3].alive=false;
        assert(!ntTravel(g,dest));
        g.party[3].alive=true;
        walk(g,[a.x,a.y],dest.cp);
        assert(ntTravel(g,dest));assert(g.crownTransfer);
        for(let j=0;j<300&&g.crownTransfer;j++)tickG(g);
        assert(!g.crownTransfer);
        verifySpawn(g,dest.id);
      }
      count++;
    }
    assert.equal(g.result,'win');assert(!ntShortcut(g));
  }
  // 四处街区路障应挡住瞬步，击败本区首领后可沿原路穿过。
  for(const i of [0,1,2,4]){
    const locked=fresh(ids.slice(0,i)),open=fresh(ids.slice(0,i+1));
    const gate=locked.map.barriers.find(w=>w.boss===ids[i]);
    const y=boss(locked,i).arena.y,from=[gate.x-100*gate.dir,y],to=[gate.x+100*gate.dir,y];
    validPoint(locked,...from);
    const dash=body(...from);dash.x=to[0];clampMap(locked,dash);
    assert((gate.x-dash.x)*gate.dir>=dash.r,'瞬步越过街区路障 '+gate.boss);
    walk(open,from,to);
  }
  // 两侧从远离桥头的位置入桥，路径不能在斜边来回抖动。伪王存活时吊桥保持升起。
  const g=fresh(ids.slice(0,7));
  const {decks,zones}=g.map;
  assert.equal(decks.length,2);const islands=g.map.islands.filter(v=>v.prop==null);
  assert.equal(islands.length,3);assert.equal(g.map.islands.length,34);
  for(const d of decks){
    // 两种斜向都从斜坡外出发，覆盖上下桥面的四个转角。
    for(const dy of [-850,850]){
      const a=[d.x0-440,d.y+dy],b=[d.x1+440,d.y-dy];
      if(d.dome){
        const v=body(...b);clampMap(g,v);
        assert(ntRoomHas(CROWN_LANDING,v.x,v.y,v.r),'不能踩到穹顶外的星空');
        // 王座北侧有不可翻越的台阶。从西侧空地接近，龙巢北壁与南壁高度不同。
        a[0]=1300;
        b[1]=d.y+(dy>0?-142:380);
      }
      walk(g,a,b);walk(g,b,a);
    }
  }
  // 工坊、安息堂和王宫之间需经过实际进度门。
  const [workshop,crypt,palace]=[8,13,15].map(id=>zones[id-1].nav);
  for(const [a,b] of [[workshop,crypt],[crypt,palace]]){
    walk(g,a,b);walk(g,b,a);
  }
  for(const p of islands)for(let i=0;i<24;i++){
    const t=Math.PI*i/12,dx=Math.cos(t)*302,dy=Math.sin(t)*302;
    walk(g,[p.x-dx,p.y-dy],[p.x+dx,p.y+dy]);
  }
  const before=fresh(ids.slice(0,6)),bridge=decks.find(d=>d.reg===4);
  const u=body(bridge.x0-180,bridge.y-81);
  clampMap(before,u);assert.equal(u.y,-1040+u.r,"王座台阶必须截住撞墙落点");u.py=u.y;
  validPoint(before,u.x,u.y);
  for(let i=0;i<300;i++){u.px=u.x;u.x+=7;clampMap(before,u)}
  assert.equal(u.x,bridge.x0+90-u.r,'伪王存活时吊桥应在桥头拦住角色');
  walk(g,[u.x,u.y],zones[16].nav);
  return count;
}
const env={assert,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},localStorage:{getItem(){return null},setItem(){}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>'\nglobalThis.checks=('+run+')()'),env,{timeout:60000});
console.log('通过 · 永夜王庭双翼、存档、封场、灭团、过桥和近路',env.checks,'组');

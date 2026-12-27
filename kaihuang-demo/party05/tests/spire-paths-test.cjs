'use strict';
// node tests/spire-paths-test.cjs index.html。只在内存中走发布包的真实路线。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function test(legacy){
  const ch=newChar('seal','human','mage','巡使');ch.lv=40;
  const ps=charStats(ch),id='night',bosses=raidBosses(id);
  const make=(done=[],heroic=false)=>{
    const g=newDungeon(ps,id,517,legacy?{heroic,done,crown:false}:{heroic,done});
    assert.equal(!!g.crown,!legacy);
    return g;
  };
  const m=make().map,put=(p,x,y)=>{p.x=p.px=x;p.y=p.py=y};
  assert.equal(m.zones.length,17);assert.equal(m.islands.filter(a=>a.prop==null).length,3);
  assert.equal(m.islands.filter(a=>a.prop!=null).length,31);
  assert.equal(m.decks.length,2);assert.equal(m.barriers.length,4);
  function floor({x,y,r}){
    assert(regionAt(m,x,y));
    for(const a of m.islands)if(Math.abs(x-a.x)<a.r+r)assert(len2(x-a.x,y-a.y)>=a.r+r-.1,'穿越地标');
    for(const d of m.decks){
      if(x<d.x0||Math.sign(y)!==Math.sign(d.y))continue;
      if(!legacy&&d.dome&&x>=4610){
        assert(ntRoomHas(CROWN_LANDING,x,y,r),'越过龙巢落脚边缘 '+[x,y]);
        for(const v of CROWN_COLUMNS)assert(len2(x-v.x,y-v.y)>=32+r-.01,'穿越龙巢石柱');
      }else if(x<d.x1)assert(Math.abs(y-d.y)+r<=ntSpan(d,x)+.01,'越过桥沿');
      else if(d.dome)assert(Math.hypot((x-d.dome.x)/(d.dome.w-r),(y-d.y)/(d.dome.h-r))<=1.0001,'越过穹顶');
    }
  }
  function step(g,p,s=8){
    p.px=p.x;p.py=p.y;p.x+=p.mx*s;p.y+=p.my*s;clampMap(g,p);
    assert(len2(p.x-p.px,p.y-p.py)<s+.1,'位移超长 '+[p.px,p.py,p.x,p.y]);floor(p);
  }
  // 西翼先打、东翼先打都从真实周进度重建。小怪视作已清，单独检查首领开战路径。
  for(const heroic of [false,true])for(const east of [false,true]){
    const order=east?[0,1,4,5,2,3,6,7]:[0,1,2,3,4,5,6,7];
    for(let k=0;k<8;k++){
      const g=make(order.slice(0,k).map(i=>bosses[i]),heroic),p=g.player;
      const b=g.bossU.find(e=>e.mob===bosses[order[k]]),a=b.arena,z=m.zones[a.zone-1];
      for(const u of g.party)floor(u);
      assert.equal(g.region.id,k===2?1:a.reg);
      assert(ntUnlocked(g,b));assert.equal(ntAtlasLock(g,z),'');
      for(const e of g.bossU)assert.equal(!ntAtlasLock(g,m.zones[e.arena.zone-1]),ntUnlocked(g,e));
      // 四道门必须在两翼各自的进度点开放，不能从锁着的门穿墙。
      for(const w of m.walls){
        const v=w.gate,h=w.a==='h',open=k>=(v.r===1?2:6);
        assert.equal(ntGateOpen(g,v),open);
        for(const dir of [1,-1]){
          const u={team:0,r:14};
          put(u,h?v.c:dir*80,h?dir*80:v.c);
          if(h)u.y*=-1;else u.x*=-1;
          clampMap(g,u);assert.equal(Math.sign(h?u.y:u.x),open?-dir:dir);
        }
      }
      for(const e of g.units)if(e.pk)e.alive=false;
      assert(ntAtlasStart(g,z),z.n);
      for(let i=0;i<4000&&g.ntRoute;i++){
        p.mx=p.my=0;ntAtlasWalk(g);step(g,p);g.t+=TICK;
      }
      assert(!g.ntRoute&&raidPullTarget(g)===b,z.n+' 无法开打');
      g.input.pull=1;g.input.ntPullId=b.id;
      for(let j=0;j<180&&!g.seal?.closed;j++){g.t+=TICK;raidMapTick(g,TICK)}
      assert(g.seal?.closed&&g.seal.court===a,JSON.stringify([b.mob,g.crownKing,g.crownClimb,b.combat,p.x,p.y,g.seal?.b]));
      assert.equal(!!g.seal.rqOpen,!legacy&&b.mob==='nt_rider');
      for(const u of g.party){
        assert(u.sealIn);
        if(g.seal.rqOpen)floor(u);
        else assert(ntRoomHas(a,u.x,u.y,u.r));
      }
      const F=fightBox(g);
      for(let i=0;i<16;i++){
        const t=i*PI/8,d=boxReach(F,a.x,a.y,t,p.r);
        put(p,a.x,a.y);p.x+=dcos(t)*(d+110);p.y+=dsin(t)*(d+110);
        // 演武场留出追骑出口，龙巢龙颚判定圈大于人物可走区。两种边缘分别测量。
        const hit={...p};ntRoomClip(a,hit,p.r);
        assert(ntRoomHas(a,hit.x,hit.y,p.r));
        assert(Math.abs(dist(a,hit)-d)<.1,z.n+' 机制边缘偏移');
        clampMap(g,p);floor(p);
        if(g.seal.rqOpen){
          assert(p.x<=2800-p.r-10&&p.x>=0&&p.y>0,'破门前越过演武场出口');
        }else if(!legacy&&a.zone===17){
          const inner=ntRoomRay(CROWN_LEDGE,a.x,a.y,t,p.r);
          let limit=inner;
          for(const v of CROWN_COLUMNS){
            const dx=v.x-a.x,dy=v.y-a.y,along=dx*Math.cos(t)+dy*Math.sin(t);
            const cross=dx*Math.sin(t)-dy*Math.cos(t),radius=32+p.r;
            if(along>0&&Math.abs(cross)<radius)limit=Math.min(limit,along-Math.sqrt(radius**2-cross**2));
          }
          assert(ntRoomHas(CROWN_LEDGE,p.x,p.y,p.r));
          assert(Math.abs(dist(a,p)-limit)<.1,z.n+' 人物边缘偏移');
        }else{
          assert(ntRoomHas(a,p.x,p.y,p.r));
          assert(Math.abs(dist(a,p)-d)<.1,z.n+' 封场偏离战斗边缘');
        }
      }
      raidRespawn(g);assert(!g.seal&&g.state==='play'&&b.alive);
      for(const u of g.party){floor(u);assert(dist(u,g.door)<125)}
      if(k===3||k===5){
        b.alive=false;b.hp=0;raidMapTick(g,TICK);
        const dest=ntShortcut(g);
        assert.equal(dest?.id,k===3?5-a.reg:4);
        assert(ntTravel(g,dest));
        if(!legacy)assert(g.crownTransfer);
        for(let j=0;j<300&&g.crownTransfer;j++)tickG(g);
        assert(!g.crownTransfer);assert.equal(g.region,dest);
      }
    }
  }
  const start=make(),open=make(bosses.slice(0,7)),p=open.player;
  if(!legacy){
    // 实景图不叠旧桥柱，所有有碰撞的摆件都要按脚点排序。追马期间使用专属场景。
    const props=()=>{const list=[];ntDistrictCast(start,list,()=>true);return list.filter(row=>row[2].prop!=null)};
    const marks=props();assert.equal(marks.length,31);
    for(const a of start.map.islands)if(a.prop!=null)assert(marks.some(v=>v[0]===a.y&&v[2]===a));
    for(const phase of ['run','grave','break','fall','crypt']){
      start.rideQuest={phase,at:start.t};assert.equal(props().length,0);
    }
    start.rideQuest=null;
  }
  // 新地标应避开首领战斗范围、支线出口、驻点、巡逻弧和路过的车队。
  for(const a of m.islands.filter(a=>a.prop!=null)){
    for(const b of m.arenas)assert(!ntRoomHas(b,a.x,a.y,-a.r-20),b.n+' 场地有障碍');
    for(const [x,y] of [[-1705,-1420],[5240,460]])assert(len2(a.x-x,a.y-y)>a.r+120);
    if(a.reg===2)assert(Math.abs(len2(a.x+3500,a.y+974)-310)>a.r+35);
    for(const e of start.units)if(e.pk){
      assert(dist(e,a)>=e.r+a.r);
      if(e.pk.pat){
        const [[x,y],[X,Y]]=e.pk.pat,dx=X-x,dy=Y-y;
        const ox=a.x-x-e.pkOff[0],oy=a.y-y-e.pkOff[1],t=clamp((ox*dx+oy*dy)/(dx*dx+dy*dy),0,1);
        assert(len2(ox-t*dx,oy-t*dy)>=a.r+e.r,e.name+' 巡逻线受阻');
      }
    }
  }
  for(let i=0;i<220;i++){start.t=i/10;floor({...ntCoffin(start),r:12})}
  // 冲刺不能越过中岛、街道实物、进度线和桥栏。伪王死亡前后同一段路分别阻挡、放行。
  for(const a of m.islands)for(const s of [-1,1]){
    put(p,a.x+s*(a.r+65),a.y);p.x=a.x-s*(a.r+65);p.dash={};
    clampMap(open,p);assert(!p.dash&&(p.x-a.x)*s>=a.r+p.r-.1);floor(p);
  }
  for(const w of m.barriers){
    const u=start.player;put(u,w.x-w.dir*80,m.regions[w.reg-1].cp[1]);
    u.x=w.x+w.dir*80;clampMap(start,u);assert((u.x-w.x)*w.dir<0);
  }
  for(const d of m.decks){
    put(p,(d.x0+d.x1)/2,d.y);p.y+=620;p.dash={};clampMap(open,p);
    assert(!p.dash);floor(p);
    if(d.dome)for(const g of [make(bosses.slice(0,6)),open]){
      const u=g.player;put(u,d.x0-40,d.y);u.x+=400;clampMap(g,u);
      assert.equal(u.x>d.x0+90,g===open);
    }
  }
  function walk(pos,z){
    put(p,...pos);let arrived=false;
    for(let i=0;i<4000&&!arrived;i++){
      p.mx=p.my=0;arrived=navTo(open,p,...z.nav,8);step(open,p);
    }
    assert(arrived&&len2(p.x-z.nav[0],p.y-z.nav[1])<=8,z.n+' 路线受阻');
  }
  for(const a of m.zones)for(const b of m.zones)if(a!==b)walk(a.nav,b);
  walk([-5270,30],m.zones[9]); // 从长桥外沿去军营，先过桥再绕开集市中岛。
  ntMoveParty(open,m.regions[0],m.entry);
  for(const z of m.zones){
    let arrived=false;
    for(let i=0;i<3000&&!arrived;i++){
      p.mx=p.my=0;arrived=navTo(open,p,...z.nav,9);
      if(p.mx||p.my){p.face=datan2(p.my,p.mx);p.moving=1}
      step(open,p,p.spd*TICK);
      for(const u of open.party)if(u!==p){
        u.mx=u.my=0;raidFollow(open,u,p);step(open,u,u.spd*TICK);
      }
    }
    assert(arrived&&open.party.every(u=>dist(u,p)<550),z.n+' 同伴落队');
  }
}
const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '[false,true].forEach('+test+')'),env,{timeout:180000});
console.log('永夜王庭通过 17 区、272 条路线、双桥、三座中岛、31 处街巷实物、十人同行、普通英雄两翼顺序、封场、捷径和重整。');

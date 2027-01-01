'use strict';
// node tests/raid01-prison-test.cjs index.html。正式入口，独立内存档，逐路双向走查。
// 通行专项隔离敌群；完整十人交战使用 youdu-release-test.cjs 的 normal 驱动另验。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  Date.now=()=>1798359926000;
  Math.random=MRND=mkRng(517);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  const ch=newChar('star','zhong','hunter','听弦');
  ch.lv=40;ch.qd.q11=1;ch.eq=khGuildStarter({c:'hunter'},40);khTalTop(ch,0);
  assert(addChar(ch));khMountGrant(ch,'horse');khMountChoose(ch,'horse');
  resetPlay();
  const g=G=newDungeon(charStats(ch),'youdu',517,{heroic:false,done:[]});
  const p=g.player;
  assert(g.ydRaid&&g.party.length===10);
  g.bar=ch.bar;khMountSync(g,ch);hudLayout();afterStage();hudMeta();
  HUD.joyTip=0;khBeginControls();uiShow('');g.ev.length=0;
  const atlas=ydAtlasLayout();
  assert.equal(ydRooms.length,16);assert.equal(ydWays.length,64);
  assert.equal(atlas[0].roads.length,64);
  assert.deepEqual(atlas.slice(1).map(r=>r.rooms.length),[4,4,4,4]);
  // 逐间核对实际绘制的承台，避免只验证地砖无缝就放过平台外的悬柱。
  let portals=0,vents=0,omitted=0,turns=0;
  const near=(a,b)=>Math.abs(a-b)<.001;
  for(const h of ydRooms){
    const [l,t,r,b]=h.box,frame=ydHallFrame(h),faces=ydPortals(h,ydWays);
    const bounds=ydStructure(h),base=ydFoundation(h);
    assert.equal(bounds.left,l-YD_LEDGE);assert.equal(bounds.right,r+YD_LEDGE);
    assert.equal(base.front.width,r-l+2*YD_LEDGE);
    assert.equal(base.side.width,YD_LEDGE+1,'侧肩越界 '+h.key);
    assert(base.side.height>=(b-t)*KY&&base.side.height<(b-t)*KY+3);
    const calls=[],ctx={save(){},restore(){},translate(){},scale(){},drawImage(...a){calls.push(a)}};
    ydDrawFoundation(ctx,h,base);
    const [,x,y,w,d]=calls.find(v=>v[0]===base.front);
    assert.equal(x,bounds.left);assert.equal(x+w,bounds.right);
    assert(y<=bounds.bottom&&near(y+d,bounds.bottom+YD_DEPTH));
    assert(near((frame.y+frame.h-h.y)*KY,y+d),'墙脚超出绘制边界 '+h.key);
    for(const {vertical,mouths} of faces){
      let stop=vertical?t*KY:l;
      for(const [a,len] of mouths){
        assert(a>=stop-.01&&a+len<=(vertical?b*KY:r)+.01&&len>=40,'桥口错位 '+h.key);
        stop=a+len;portals++
      }
    }
    const cuts=ydJoins(h,faces),used=new Set(),rim=[];
    const vertex=(x,y)=>rim.push([x,y]);
    ydRim({moveTo:vertex,lineTo:vertex,closePath(){}},h,cuts,0,0,1);
    assert.equal(rim.length,4+cuts.length);
    for(const {x,y,dx,dy,row,col} of cuts){
      assert(!used.has(row)&&!used.has(col),'重复转角 '+h.key);
      used.add(row);used.add(col);
      assert(!rim.some(([u,v])=>near(u,x)&&near(v,y)),'转角残留直角框 '+h.key);
      const i=rim.findIndex(([u,v])=>near(u,x+dx)&&near(v,y));
      assert(i>=0&&[-1,1].some(n=>{
        const [u,v]=rim[(i+n+rim.length)%rim.length];
        return near(x,u)&&near(y+dy,v)
      }),'斜桥两个栏端未直接相连 '+h.key);
      for(let k=0;k<=20;k++)assert(ydInside(h.x+x+dx*k/20,h.y+(y+dy*(1-k/20))/KY,-.01));
      turns++
    }
    for(const side of faces)for(const m of side.mouths)assert(m[1]>=45||used.has(m),'裸露的短铜条 '+h.key);
    // 在实际画布中计算两头端石的四角，不允许水平或竖直裁边吃掉压边。
    if(cuts.length){
      const {cv,x,y}=ydPaintHall(h);
      for(const j of cuts){
        const w=Math.abs(j.dx),d=Math.abs(j.dy)/KY,z=Math.hypot(w,d);
        for(const u of [-15,34,z-34,z+15])for(const v of [-36,36]){
          const px=h.x-x+j.x+Math.sign(j.dx)*(u*w+v*d)/z;
          const py=(h.y-y)*KY+j.y+Math.sign(j.dy)*(d+(v*w-u*d)/z)*KY;
          assert(px>0&&px<cv.width&&py>0&&py<cv.height,'端石被裁 '+h.key)
        }
      }
    }
    if(h.key==='gate')assert(faces[3].mouths.length,'押解狱门东侧贴角通路漏接');
  }
  assert.equal(portals,53);assert.equal(turns,10);
  // 直栏相切的圆弧要有真实的栏石。大小半径接在一起时应取大圆外缘。
  const arcs=ydRailArcs();
  for(const a of arcs){
    const edges=ydWays.filter(w=>w.a===a.key||w.b===a.key);
    assert(a.end>a.start&&a.end-a.start<=Math.PI+.001);
    assert.equal(a.r,Math.max(...edges.map(w=>w.r)));
  }
  for(const k of ['outer','side','drain','flank','basin','perch','veil','rib'])
    assert(arcs.some(a=>a.key===k),'圆角漏铺 '+k);
  const dance=ydRooms.find(h=>h.key==='dance');
  assert(ydWallReturns(dance,ydPortals(dance,ydWays)).includes(-1),'舞殿西角斜栏穿墙');
  const plinths=[];
  for(const h of ydRooms)for(const side of ydWallReturns(h,ydPortals(h,ydWays))){
    const {left,right,bottom}=ydStructure(h);
    for(let u=0;u<=160;u++)assert(!ydInside(h.x+(side<0?left:right)-u*side,h.y+bottom/KY+1),'墙脚占路 '+h.key);
    plinths.push(h.key)
  }
  let channels=0;
  for(const w of ydWays)for(const side of [-1,1]){
    if(ydRegion(w.x,w.y)!==ydRegion(w.X,w.Y))assert.equal(ydEdging(w,side).length,0,'跨区铜槽残片');
    for(const [a,b] of ydEdging(w,side)){
      assert(b-a>=160&&a>=176&&b<=w.l-176);
      if(ydRegion(w.x,w.y)===2){
        channels++;
        for(const t of [a+25,b-25]){
          const r=side*(w.r+YD_APRON-26);
          const x=w.x+(w.dx*t+w.dy*r)/w.l,y=w.y+(w.dy*t-w.dx*r)/w.l;
          assert(!ydFixtureOverlap(x,y,19*Math.abs(w.dy)/w.l,19*Math.abs(w.dx)/w.l),'桥灯挡住箅头');
          for(const h of ydRooms){
            const [l,t,r,b]=h.box;
            assert(x<h.x+l-40||x>h.x+r+40||y<h.y+t-58/KY||y>h.y+b+58/KY,'箅头切进门台 '+h.key)
          }
        }
      }
      for(let t=a;t<=b;t+=8){
        const r=side*(w.r+YD_APRON+4);
        assert(!ydInside(w.x+(w.dx*t+w.dy*r)/w.l,w.y+(w.dy*t-w.dx*r)/w.l,-YD_APRON),'岔口压边越界')
      }
    }
  }
  assert(channels>0,'水渠丢失');
  const pool=ydStudios.pool;
  assert(Math.abs(pool[0]*621*pool[1]/1254-pool[2])<1,'青泥鼓池上下画幅比例失配');
  const joins=ydBeamJoints();
  assert.deepEqual(joins.map(j=>j.h.key),['workshop','caravan']);
  for(const j of joins){
    const {right,bottom}=ydStructure(j.h);
    const [a,len]=ydPortals(j.h,ydWays)[3].mouths.at(-1);
    assert(near(a+len,bottom),'门槛下端未到墙角');
    for(const dy of [0,YD_DEPTH/KY]){
      let anchor;
      ydBeamEdge({moveTo(x,y){anchor=[x,y]},lineTo(){},closePath(){}},j,YD_OUTER,dy);
      assert(near(anchor[0]-j.h.x,right)&&near((anchor[1]-j.h.y)*KY,bottom+dy*KY),'边梁端点脱开 '+j.h.key)
    }
  }
  for(const w of ydWays)if(w.l>920)for(const side of [-1,1]){
    for(let k=176+(side>0?335:102);k<w.l-268;k+=655){
      const dx=w.dx/w.l,dy=w.dy/w.l,off=side*(w.r+YD_APRON-39.5);
      const x=w.x+(k+48)*dx+off*dy,y=w.y+(k+48)*dy-off*dx;
      if(x<3340||y< -2360)continue;
      const ok=ydVentSeat(w,k,side);
      if(w.a==='caravan'&&w.b==='chain'&&Math.abs(x-6874)<1)assert(!ok,'运鼎长廊东门切断炉箅');
      if(!ok){omitted++;continue}
      vents++;
      for(const sx of [-48,48])for(const sy of [-32.5,32.5]){
        const px=x+sx*dx-sy*dy,py=y+sx*dy+sy*dx;
        for(const h of ydRooms){
          const [l,t,r,b]=h.box;
          assert(px<h.x+l-YD_LEDGE||px>h.x+r+YD_LEDGE||py<h.y+t-52/KY||py>h.y+b+52/KY,'炉箅压到门槛 '+h.key)
        }
      }
    }
  }
  assert(vents>0&&omitted>0);
  const workshop=ydRooms.find(h=>h.key==='workshop');
  const front=ydPortals(workshop,ydWays)[0].mouths;
  assert.equal(front.length,2,'工坊两处桥口独立');
  const [left,right]=front;
  assert(right[0]-left[0]-left[1]>128,'面具基座留在桥间实地');
  for(const w of ydWays.filter(w=>w.b===workshop.key)){
    const y=workshop.y+workshop.box[1]-8,x=w.x+(y-w.y)*w.dx/w.dy-workshop.x;
    assert(front.some(([a,width])=>a<x&&a+width>x),'未对齐实际桥心 '+w.a)
  }
  for(const w of ydWays)assert(atlas.slice(1).some(r=>r.roads.includes(w)));
  const c=document.createElement('canvas').getContext('2d');
  // 在实际的跨区闸台观察脚边小景绘制，所有跨区桥中点应留空，普通长桥仍有落羽。
  const crosses=ydWays.filter(w=>ydRegion(w.x,w.y)!==ydRegion(w.X,w.Y));
  const eco=khEco.get('raidmap'),old={...CAM},zoom=VIEW.z;
  function hasMark(w){
    const x=(w.x+w.X)/2,y=(w.y+w.Y)/2;
    Object.assign(CAM,{x,y,sx:0,sy:0});VIEW.z=.68;
    const k=w.r*(ydWays.indexOf(w)%2?.67:-.67)/w.l,[cx,cy]=W2S(x+w.dy*k,y-w.dx*k);
    const origin=c.translate;let found=false;
    c.translate=(u,v)=>{if(Math.hypot(u-cx,v-cy)<.25)found=true;origin.call(c,u,v)};
    try{eco.draw(c,g)}finally{c.translate=origin}
    return found
  }
  assert.equal(crosses.length,3);
  for(const w of crosses)assert(!hasMark(w),'跨区阶面重复落羽 '+w.a);
  assert(hasMark(ydWays.find(w=>w.a==='tunnel')),'普通栈道保留小景');
  Object.assign(CAM,old);VIEW.z=zoom;
  const click=k=>{
    HUD.mapBig=true;g.ydMapMode='zone';ydAtlasDraw(c,g,{},true,1);
    const h=g.ydAtlas.hits.find(h=>h.key===k);assert(h,k);
    ydAtlasDown(g,{x:h.x+h.w*.5,y:h.y+h.h*.5})
  };
  click('wind');assert(!g.ydPath&&g.ydMapHint);
  click('bypass');assert.equal(g.ydDest,'plague');assert(g.ydPath.includes('bypass'));
  g.input.mx=1;tickG(g);assert(!g.ydPath&&!g.ydDest);g.input.mx=0;
  for(const [i,gate] of ydLocks.entries()){
    const {x,y}=gate,dx=i===1?1:0,dy=i===0?-1:i===2?1:0;
    const pawn={team:0,r:12,px:x-16*dx,py:y-16*dy,x:x-2*dx,y:y-2*dy};
    ydClamp(g,pawn);assert(Math.abs(pawn.x-x+12*dx)<.25&&Math.abs(pawn.y-y+12*dy)<.25,'门封 '+gate.reg);
    g.gates[gate.reg]=true;
    assert.equal(ydBlocked(g,x+dx*32,y+dy*32,12),0);
  }
  const docks=ydPiers(),lamps=ydLampSites();
  assert(docks.length&&lamps.length);
  for(const a of docks){
    assert(![1,4,8,10].includes(a.i));
    assert(!ydInside(a.x,a.y,-a.w*.47-61));
    assert(!ydInside(a.x,a.y-(a.h+89)/KY,-a.w*.45-66))
  }
  for(const a of lamps){
    assert(near(Math.hypot(a.dx,a.dy),1),'灯座法线丢失');
    assert(ydInside(a.x-23*a.dx,a.y-23*a.dy,-YD_APRON),'灯座未嵌进桥肩');
    assert(!ydInside(a.x,a.y,-32));
    assert(!ydInside(a.x,a.y-50,-29));
    assert(!ydInside(a.x,a.y-94,-24));
    assert(!ydLocks.some(b=>Math.abs(a.x-b.x)<290&&Math.abs(a.y-b.y)<282))
  }
  // 闭环覆盖每个节点。不挪玩家坐标，队伍按原移动、碰撞和跟随逐拍折返。
  g.units=g.party.slice();
  const seen=new Set(),legs=[],gates=new Set();
  function visit(node){
    for(const w of ydWays){
      if(seen.has(w)||w.a!==node&&w.b!==node)continue;
      seen.add(w);
      const dest=w.a===node?w.b:w.a;
      legs.push([node,dest]);visit(dest);legs.push([dest,node])
    }
  }
  visit('entry');assert.equal(legs.length,ydWays.length*2);
  let checks=0,ticks=0,pets=0;
  function go(key){
    const [x,y]=ydNodes[key];
    for(let i=0;i<1300;i++){
      const d=Math.hypot(x-p.x,y-p.y);if(d<12)return;
      g.input.mx=(x-p.x)/d;g.input.my=(y-p.y)/d;
      tickG(g);g.ev.length=0;ticks++;
      assert.equal(g.state,'play');
      for(const u of g.party){
        assert(ydInside(u.x,u.y),key+' 队员离地 '+u.name);checks++;
        if(u.pet){assert(ydInside(u.pet.x,u.pet.y),key+' 契兽离地');pets++}
      }
      for(const a of ydLocks)if(Math.hypot(p.x-a.x,p.y-a.y)<26)gates.add(a.reg)
    }
    assert.fail(key+' 未到达 '+[p.x,p.y])
  }
  go('entry');
  for(const [i,[from,key]] of legs.entries()){
    if(i===0||i===64){
      if(!!g.khRide!==(i===0))khMountToggle(g);
      assert.equal(!!g.khRide,i===0)
    }
    go(key)
  }
  assert.equal(gates.size,3);assert(pets>0);
  assert(Math.hypot(p.x-ydEntry[0],p.y-ydEntry[1])<12);
  console.log(JSON.stringify({rooms:16,portals,turns,joints:joins.length,arcs:arcs.length,plinths,channels,vents,omitted,roads:seen.size,legs:legs.length,gates:gates.size,ticks,checks,pets,docks:docks.length,lamps:lamps.length}))
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});

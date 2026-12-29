'use strict';
// node preview/starfall/paths-test.cjs。使用 05 的内存角色、队形和实际巡逻折线。
// 行进只测通行、指路和钳制，不推进战斗或模拟技能，实战另跑 test.cjs。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const game=require('../../build.cjs').reference().match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(game,'未找到 05 入口');
const modules=['habitat','terrain','geometry','encounters','movement','focus'].map(name=>read(name+'.js')).join('\n');
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},
  insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const disk=new Map();
const env={check,console,Math:Object.create(Math),performance:{now:()=>0},setTimeout(){},clearTimeout(){},setInterval(){},requestAnimationFrame(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
  document:{hidden:true,head:el(),createElement:el,querySelector:el,querySelectorAll(){return []}},window:{addEventListener(){}}};
const init='Date.now=()=>Date.UTC(2026,11,29,8);let seed=371;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);\n';
const src=init+game.replace('/* party05-end */',()=>modules+'\n('+exercise.toString()+')();');
// 网格采样时使用当前上下文的局部绑定，避免每次计算都跨 vm 代理读取 Math。
new vm.Script('((Math,Number)=>{'+src+'\n})(Math,Number)',{filename:'starfall-paths.js'})
  .runInNewContext(env,{timeout:480000});

function exercise(){
  loadGame();
  const ch=newChar('star','zhong','mage','试行');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  // 六种正式组合合并为基础编制。试玩有单独的侧卫，驻防变动发生在整条支路清完之后。
  const definition=s=>[s[3],s[4],!!s.extra],key=s=>rooms[s[0]].zone+'-'+s.pack;
  twRealm='ruins';
  function expectPacks(level){
    const preset=new Map();
    for(const road of [3,4,5])for(const branch of [9,10]){
      twConfigure(road,branch,level);
      for(const s of groups){
        if(road===4&&rooms[s[0]].zone===11)continue;
        if(preset.has(key(s)))check.deepEqual(preset.get(key(s)),definition(s));
        preset.set(key(s),definition(s))
      }
    }
    for(const [id,pct,mobs] of [
      ['2-2',7,'zealot zealot acolyte shard'],['2-3',7,'shard shard shard acolyte'],
      ['2-4',7,'greymane zealot zealot'],['13-4',7,'hook acolyte acolyte'],
      ['6-2',9,'greymane zealot zealot acolyte'],['8-2',6,'shard shard zealot acolyte'],
      ['13-2',8,'zealot zealot acolyte hpriest'],
      ['14-4',9,'zealot zealot acolyte shard'],['14-5',8,'zealot zealot acolyte shard']
    ])preset.set(id,[pct*100,mobs,true]);
    return preset
  }
  const preset=expectPacks(3),highest=expectPacks(20);
  function checkPacks(expected,n){
    check.deepEqual(new Map(groups.map(s=>[key(s),definition(s)])),expected);
    const road=groups.filter(s=>rooms[s[0]].zone===4);
    check.deepEqual(road.map(s=>s[4].split(' ').length),[n,n,n]);
    check.equal(road.reduce((sum,s)=>sum+s[3],0),1500)
  }
  twBind({ks:{lv:20}});checkPacks(highest,5);
  CH.keystone={dg:'ruins',lv:3,wk:weekKey(Date.now())};
  check.ok(ksStart());
  const g=G;
  check.equal(rooms.length,14);check.equal(groups.length,40);check.equal(g.party.length,5);
  checkPacks(preset,6);
  check.equal(groups.reduce((n,s)=>n+s[3],0),22800);
  check.equal(groups.filter(s=>s[3]>0).length,37);
  console.log('3、20 层六种分路的怪群、三王和侧卫通过，37 组共 228%');
  function walkable(x,y,where){
    if(!Number.isFinite(x+y)||twFind(g,x,y)<0||tgSolid(x,y))
      check.fail(where+' 不可通行，图集坐标 '+tgUV(x,y).map(Math.round))
  }
  // 从最近可走位置直冲每一处实体的中心，既查寻路，也查玩家自由移动使用的逐帧钳制。
  for(const [u,v] of tgRocks){
    const end=tgXY(u,v),at=twNear(g,...end);
    check.ok(twFind(g,...end)<0&&!twFree(g,...at,...end),'可进入实体 '+[u,v]);
    const q=unproj(...at),p={...unproj(...end),px:q.x,py:q.y,dash:{}};
    twClamp(g,p);
    walkable(...plane(p),'冲入实体 '+[u,v]);
    check.equal(p.dash,null,'穿过实体 '+[u,v])
  }
  console.log(tgRocks.length,'处树根、门柱、固定物和景物的中心碰撞通过');
  const roomAt=z=>rooms[tgRoomIds.get(z)];
  const enemies=g.units.filter(e=>e.team===1&&e.alive),starts=[],minimum=[];
  let legs=0;
  check.equal(enemies.length,152);
  for(const e of enemies){
    const route=e.xgPath||[e];
    for(const p of route){
      walkable(...plane(p),e.mob);
      check.equal(twRoom(p),groups[e.twIdx][0],e.mob+' 驻点跨区')
    }
    for(let i=1;i<route.length;i++){
      check.ok(twFree(g,...plane(route[i-1]),...plane(route[i])),e.mob+' 巡逻穿障');
      legs++
    }
  }
  check.equal(legs,4);
  // 以战斗距离核算队伍到整条巡逻折线的最短距离，也覆盖驻守和首领。
  for(const [i,room] of rooms.entries()){
    twPlaceParty(g,i);
    starts.push(plane(g.party[0]));
    let closest=Infinity;
    for(const p of g.party){
      walkable(...plane(p),room.name+' 重整');
      check.equal(twRoom(p),i,room.name+' 重整跨区');
      for(const e of enemies){
        const line=e.xgPath||[e];
        for(let j=0;j<line.length;j++){
          const a=line[j],b=line[j+1]||a,x=b.x-a.x,y=b.y-a.y;
          const t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);
          const d=Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y);
          closest=Math.min(closest,d);
          check.ok(d>(e.kind==='boss'?128:106),room.name+' 重整进入 '+e.mob+' 警戒圈')
        }
      }
    }
    minimum.push(room.name+' '+closest.toFixed(1))
  }
  console.log('含',legs,'段巡逻，五人重整离敌最近距离（码）',minimum.join('，'));
  for(const z of [7,12]){
    const room=roomAt(z),[x,y]=tgUV(...room.center);
    for(let i=0;i<360;i++)for(let j=1;j<=100;j++){
      const a=i*Math.PI/180;
      const p=tgXY(x+205*j/100*Math.cos(a),y+155*j/100*Math.sin(a));
      walkable(...p,room.name+' 机制净空');
      check.equal(tgZone(...tgUV(...p)),z,room.name+' 机制区地名')
    }
  }
  check.deepEqual(roomAt(15).center,[SX,SY],'星台未与世界原点对齐');
  check.deepEqual(g.pads.map(p=>[p.x,p.y]),DUNGEON.ruins.stages[4].pads);
  for(const p of g.pads)walkable(...plane(p),'水晶脚点');
  for(let i=0;i<360;i++)for(let r=0;r<=500;r+=5){
    const a=i*Math.PI/180,p={x:r*Math.cos(a),y:r*Math.sin(a)};
    walkable(...plane(p),'巨像机制圆');
    check.equal(rooms[twRoom(p)].zone,15,'巨像圆边缘地名')
  }
  for(let y=1131;y<1390;y++){
    for(const x of [682,726,770])walkable(...tgXY(x,y),'悬崖栈道');
    for(const x of [674,778])check.ok(tgSolid(...tgXY(x,y)),'可踏出栈道')
  }
  for(let x=800;x<=1248;x++){
    for(const y of [141,175,209])walkable(...tgXY(x,y),'吊桥');
    if(x>800&&x<1248)for(const y of [133,217])check.ok(tgSolid(...tgXY(x,y)),'可踏出桥沿')
  }
  for(const x of [752,1296]){
    const p=unproj(...tgXY(x,175));walkable(...plane(p),'桥头');
    for(const e of enemies)for(const pos of e.xgPath||[e])check.ok(dist(p,pos)>106,'等候处进入警戒')
  }
  console.log('双王椭圆、星台半径 500 全圆与四晶、栈道、吊桥与等候台通过');
  const links=[[2,3],[2,4],[2,5],[2,13],[3,6],[4,6],[5,6],[6,7],[7,8],[6,8],
    [8,9],[8,10],[10,11],[11,12],[12,13],[11,13],[6,14],[13,14],[14,15]];
  const edgeKey=([a,b])=>Math.min(a,b)*100+Math.max(a,b);

  function connected(edges){
    // 同 geometry.js 的网格。四邻域洪泛，不能靠斜穿角点连通。
    const nx=Math.ceil(XW/14),ny=Math.ceil(XH/14),dx=XW/nx,dy=XH/ny;
    const stride=nx+2,open=new Uint8Array(stride*(ny+2));
    const actual=new Set();let count=0;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const x=XL+(i+.5)*dx,y=XT+(j+.5)*dy;
      if(twFind(g,x,y)<0)continue;
      const k=(j+1)*stride+i+1,z=tgZone(...tgUV(x,y));
      open[k]=z;count++;
      for(const n of [k-1,k-stride])if(open[n]&&open[n]!==z)actual.add(edgeKey([z,open[n]]));
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)
        walkable(x+a*dx/4,y+b*dy/4,'格内采样')
    }
    // 检查实际共边是否出现额外近路。各区地名在网格上也必须各自连成一片。
    check.deepEqual(actual,new Set(edges.map(edgeKey)),'实地分区连通关系');
    const seen=new Uint8Array(open.length),areas=new Set();
    for(let i=0;i<open.length;i++)if(open[i]&&!seen[i]){
      const z=open[i],flood=[i];seen[i]=1;
      check.ok(!areas.has(z),'分区出现孤立地名 '+z);
      areas.add(z);
      for(let j=0;j<flood.length;j++)for(const d of [-1,1,stride,-stride]){
        const k=flood[j]+d;
        if(open[k]===z&&!seen[k]){seen[k]=1;flood.push(k)}
      }
    }
    check.equal(areas.size,rooms.length);
    const [x0,y0]=rooms[0].at;
    const seed=(Math.floor((y0-XT)/dy)+1)*stride+Math.floor((x0-XL)/dx)+1;
    check.ok(open[seed],'出生点被阻挡');
    const queue=[seed];open[seed]=0;
    for(let i=0;i<queue.length;i++)for(const d of [-1,1,stride,-stride]){
      const j=queue[i]+d;
      if(open[j]){open[j]=0;queue.push(j)}
    }
    check.equal(queue.length,count,'存在出生点不可达的孤立区域');
    return count
  }
  function itinerary(from,to){
    const path=tgRoute(...roomAt(from).center,...roomAt(to).center),zones=[];
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[X,Y]=path[i];
      check.ok(twFree(g,x,y,X,Y),'指路折线穿障');
      const steps=Math.ceil(Math.hypot(X-x,Y-y)/14);
      for(let j=0;j<=steps;j++){
        const t=j/steps,z=tgZone(...tgUV(x+(X-x)*t,y+(Y-y)*t));
        if(z!==zones.at(-1))zones.push(z)
      }
    }
    return zones
  }

  const w=g.tw.wall,ram=g.byId[w.id];
  check.equal(ram.mob,'cboar');
  check.ok(dist(w,ram)<ram.twRam.a.len,'并封不能撞到墙');
  const gatePoint=(along,across=0)=>({x:w.x+along*w.nx-across*w.ny,y:w.y+along*w.ny+across*w.nx});
  const targets=rooms.map(r=>r.center).concat(groups.map(s=>s.slice(1,3)));
  for(const open of [false,true]){
    const state=open?'破墙后':'破墙前';
    if(open)twBreakWall(g,w,'charge');
    check.equal(w.open,open);
    check.equal(tgSolid(...plane(w)),!open);
    for(const b of [-175,175])check.ok(tgSolid(...plane(gatePoint(0,b))),'墙柱不应消失');
    for(const dir of [-1,1]){
      const start=gatePoint(-100*dir),end=gatePoint(100*dir);
      check.equal(rooms[twRoom(start)].zone,dir>0?9:11,'断壁两侧重整分区');
      check.equal(twFree(g,...plane(start),...plane(end)),open,'洞口视线');
      const p={...end,px:start.x,py:start.y,dash:{}};
      twClamp(g,p);
      check.equal(dist(p,end)<.1,open,'越墙冲锋');
      if(!open)check.equal(p.dash,null,'撞墙未停')
    }
    const edges=open?[...links,[9,11]]:links;
    for(const pair of [...links,open?[9,11]:[9,8,10,11],open?[8,9,11]:[8,10,11]]){
      for(const trip of [pair,pair.slice().reverse()])check.deepEqual(itinerary(trip[0],trip.at(-1)),trip,state+' 途经地标')
    }
    console.log(state,connected(edges),'格可达，',edges.length,'段双向通路、门柱与冲锋通过');
    for(const speed of [220,365,500]){
      let completed=0;
      for(const [i,start] of starts.entries())for(const [j,to] of targets.entries()){
        const label=state+rooms[i].name+' → 目标 '+j+'，速度 '+speed;
        const p=unproj(...start),goal=unproj(...to);
        walkable(...to,label);
        for(let frame=0;;frame++){
          if(frame*TICK>=100)check.fail(label+' 未在 100 秒内到达');
          walkable(...plane(p),label);
          if(twMove(g,p,...to,12)){
            check.ok(Math.hypot(goal.x-p.x,goal.y-p.y)<=12,label+' 提前停步');
            completed++;break
          }
          p.px=p.x;p.py=p.y;p.x+=p.mx*speed*TICK;p.y+=p.my*speed*TICK;
          twClamp(g,p)
        }
      }
      check.equal(completed,starts.length*targets.length);
      console.log(state,speed,'码/秒，',completed,'条行进路线通过')
    }
  }
}

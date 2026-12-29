'use strict';
// node preview/starfall/paths-test.cjs。使用 05 的内存角色、队形和实际巡逻折线。
// 行进只测通行、指路和钳制，不推进战斗或模拟技能，实战另跑 test.cjs。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const game=read('../../index.html').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(game,'未找到 05 入口');
const modules=['habitat','terrain','geometry','encounters','movement'].map(name=>read(name+'.js')).join('\n');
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
  .runInNewContext(env,{timeout:120000});

function exercise(){
  loadGame();
  const ch=newChar('star','zhong','mage','试行');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  // 对比正式 3 层的两套过河分支。长阶侧卫有额外标记，也要参与逐组校验。
  const preset=new Map(),definition=s=>[s[3],s[4],!!s.extra],key=s=>rooms[s[0]].zone+'-'+s.pack;
  twRealm='ruins';
  for(const branch of [9,10]){
    twConfigure(3,branch,3);
    for(const s of groups)if(rooms[s[0]].zone>=6&&rooms[s[0]].zone<=13)preset.set(key(s),definition(s))
  }
  CH.keystone={dg:'ruins',lv:3,wk:weekKey(Date.now())};
  check.ok(ksStart());
  const g=G;
  check.equal(rooms.length,8);check.equal(groups.length,17);check.equal(g.party.length,5);
  check.deepEqual(new Map(groups.map(s=>[key(s),definition(s)])),preset);
  check.equal(groups.reduce((n,s)=>n+s[3],0),8900);
  check.equal(groups.filter(s=>s[3]>0).length,15);
  console.log('3 层正式怪群、双王和长阶侧卫通过，15 组共 89%');
  function walkable(x,y,where){
    if(!Number.isFinite(x+y)||twFind(g,x,y)<0||tgSolid(x,y))
      check.fail(where+' 不可通行，图集坐标 '+tgUV(x,y).map(Math.round))
  }
  const roomAt=z=>rooms[tgRoomIds.get(z)];
  const enemies=g.units.filter(e=>e.team===1&&e.alive),starts=[],minimum=[];
  let legs=0;
  check.equal(enemies.length,62);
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
  for(let x=800;x<=1248;x++){
    for(const y of [141,175,209])walkable(...tgXY(x,y),'吊桥');
    if(x>800&&x<1248)for(const y of [133,217])check.ok(tgSolid(...tgXY(x,y)),'可踏出桥沿')
  }
  for(const x of [752,1296]){
    const p=unproj(...tgXY(x,175));walkable(...plane(p),'桥头');
    for(const e of enemies)for(const pos of e.xgPath||[e])check.ok(dist(p,pos)>106,'等候处进入警戒')
  }
  console.log('双王椭圆净空、桥面与两端等候台通过');

  function connected(){
    // 同 geometry.js 的网格。四邻域洪泛，不能靠斜穿角点连通。
    const nx=Math.ceil(XW/14),ny=Math.ceil(XH/14),dx=XW/nx,dy=XH/ny;
    const stride=nx+2,open=new Uint8Array(stride*(ny+2));
    let count=0;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const x=XL+(i+.5)*dx,y=XT+(j+.5)*dy;
      if(twFind(g,x,y)<0)continue;
      open[(j+1)*stride+i+1]=1;count++;
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)
        walkable(x+a*dx/4,y+b*dy/4,'格内采样')
    }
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
    for(const pair of [[6,7],[7,8],[6,8],[8,10],[10,11],[8,9],[11,12],[12,13],[11,13],
      open?[9,11]:[9,8,10,11],open?[8,9,11]:[8,10,11]]){
      for(const trip of [pair,pair.slice().reverse()])check.deepEqual(itinerary(trip[0],trip.at(-1)),trip,state+' 途经地标')
    }
    console.log(state,connected(),'格可达，门柱、冲锋、两线双向切换通过');
    for(const speed of [220,365,500]){
      let completed=0;
      for(const [i,start] of starts.entries())for(const [j,to] of targets.entries()){
        const label=state+rooms[i].name+' → 目标 '+j+'，速度 '+speed;
        const p=unproj(...start),goal=unproj(...to);
        walkable(...to,label);
        for(let frame=0;;frame++){
          if(frame>=1800)check.fail(label+' 未在 1800 帧内到达');
          walkable(...plane(p),label);
          if(twMove(g,p,...to,12)){
            check.ok(Math.hypot(goal.x-p.x,goal.y-p.y)<=12,label+' 提前停步');
            completed++;break
          }
          p.px=p.x;p.py=p.y;p.x+=p.mx*speed*TICK;p.y+=p.my*speed*TICK;
          twClamp(g,p)
        }
      }
      check.equal(completed,200);
      console.log(state,speed,'码/秒，',completed,'条行进路线通过')
    }
  }
}

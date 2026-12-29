'use strict';
// node preview/tiangui/paths-test.cjs。使用 05 的内存角色、队形和实际巡逻折线。
// 行进只测通行、指路和钳制，不推进战斗或模拟技能，实战另跑 test.cjs。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const game=require('../../build.cjs').reference().match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(game,'未找到 05 入口');
const modules=['habitat','terrain','geometry','encounters','movement'].map(name=>read(name+'.js')).join('\n');
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},
  insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const disk=new Map();
const env={level:Number(process.argv[2]||3),check,console,Math:Object.create(Math),performance:{now:()=>0},setTimeout(){},clearTimeout(){},setInterval(){},requestAnimationFrame(){},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
  document:{hidden:true,head:el(),createElement:el,querySelector:el,querySelectorAll(){return []}},window:{addEventListener(){}}};
const init='Date.now=()=>Date.UTC(2026,11,29,8);let seed=371;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);\n';
const src=init+game.replace('/* party05-end */',()=>modules+'\n('+exercise.toString()+')();');
// 网格采样时使用当前上下文的局部绑定，避免每次计算都跨 vm 代理读取 Math。
new vm.Script('((Math,Number)=>{'+src+'\n})(Math,Number)',{filename:'tiangui-paths.js'})
  .runInNewContext(env,{timeout:120000});

function exercise(){
  loadGame();
  const ch=newChar('star','zhong','mage','试行');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  CH.keystone={dg:'tiangui',lv:level,wk:weekKey(Date.now())};
  check.ok(ksStart());
  const g=G;
  check.equal(rooms.length,14);check.equal(groups.length,26);check.equal(g.party.length,5);
  check.deepEqual(tgXY(768,220),[SX,SY],'九凤云台中心应对齐世界原点');
  function walkable(x,y,where){
    if(!Number.isFinite(x+y)||twFind(g,x,y)<0||tgSolid(x,y))
      check.fail(where+' 不可通行，图集坐标 '+tgUV(x,y).map(Math.round))
  }

  for(const [x,y] of tgRocks){
    const end=tgXY(x,y),at=twNear(g,...end),q=unproj(...at);
    check.ok(twFind(g,...end)<0&&!twFree(g,...at,...end),'可进入物件 '+[x,y]);
    const p={...unproj(...end),px:q.x,py:q.y,dash:{}};
    twClamp(g,p);
    walkable(...plane(p),'碰撞后 '+[x,y]);
    check.equal(p.dash,null,'冲入物件 '+[x,y])
  }
  console.log(tgRocks.length,'处物件中心与冲锋阻挡通过');
  // 对应 geometry.js 的 14 码网格。四邻域洪泛，不能靠斜穿角点连通。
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
  check.ok(open[seed],'出生格被阻挡');
  const queue=[seed];open[seed]=0;
  for(let i=0;i<queue.length;i++)for(const d of [-1,1,stride,-stride]){
    const j=queue[i]+d;
    if(open[j]){open[j]=0;queue.push(j)}
  }
  check.equal(queue.length,count,'存在出生点不可达的孤立区域');
  for(const [zone,w,h] of [[7,200,155],[12,200,155],[15,215,150]]){
    const room=rooms.find(r=>r.zone===zone),[x,y]=tgUV(...room.center);
    for(let i=0;i<360;i++)for(let j=1;j<=100;j++){
      const a=i*Math.PI/180;
      walkable(...tgXY(x+w*j/100*Math.cos(a),y+h*j/100*Math.sin(a)),room.name+' 机制净空')
    }
  }
  // 坦克贴着云台边缘带火时不应发现相邻肩台，也不应把团灭重整点改到肩台。
  for(let i=0;i<360;i++){
    const a=i*Math.PI/180;
    check.equal(tgZone(768+227.9*Math.cos(a),220+162.9*Math.sin(a)),15,'云台外圈地名 '+i)
  }
  for(const [x,z] of [[529,13],[540,15],[996,15],[1007,14]])check.equal(tgZone(x,245),z);
  console.log('从出生点连通',count,'格，格内 3×3 与三王椭圆净空采样通过');

  // 从谷口直行下海，确认岸线过渡影响水深，悬链栈始终干燥。
  const transect=[];
  for(let y=1860;y<=1960;y++){
    walkable(...tgXY(768,y),'南麓海水');
    const depth=tgDepthAt(768,y);
    if(depth!==transect.at(-1))transect.push(depth)
  }
  check.deepEqual(transect,[0,1,2]);
  for(let x=585;x<=951;x++){
    walkable(...tgXY(x,1212),'悬链栈');
    check.equal(tgDepthAt(x,1212),0,'桥面积水')
  }
  for(let y=1360;y<1830;y+=2)for(let x=0;x<=1536;x+=2)
    if(Math.abs(tgField(x,y))<=2)check.ok(tgWater(x,y)>0,'内湾直接接入山涧');
  console.log('南麓干滩、浅水、深水沿线和内湾分界、桥面通过');

  // 检查从地标中心点图的双向路线，三岔、两条横路和峰顶两翼不误报旁路。
  const links=[[2,3],[2,4],[2,5],[5,7],[5,6],[4,6],[4,10],[3,10],[3,12],
    [6,7],[10,12],[6,9],[9,10],[6,8],[8,10],[8,11],[11,13],[11,14],[13,15],[14,15]];
  for(const [a,b] of links)for(const [from,to] of [[a,b],[b,a]]){
    const path=tgRoute(...rooms[from-2].center,...rooms[to-2].center),zones=[];
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[X,Y]=path[i];
      const steps=Math.ceil(Math.hypot(X-x,Y-y)/14);
      for(let j=0;j<=steps;j++){
        const t=j/steps,z=rooms[twRoom(unproj(x+(X-x)*t,y+(Y-y)*t))].zone;
        if(z!==zones.at(-1))zones.push(z)
      }
    }
    check.deepEqual(zones,[from,to],'点图途中进入了其他分区')
  }
  console.log('地标双向分区切换',links.length*2,'条通过');

  // 以反投影后的战斗距离计算点到整段巡逻线的最短距离，包含两个端点与固定驻守。
  const enemies=g.units.filter(e=>e.team===1&&e.alive);
  const starts=[],minimum=[];
  let legs=0;
  check.equal(enemies.length,groups.reduce((n,s)=>n+s[4].split(' ').length,0));
  check.equal(groups.reduce((n,s)=>n+s[3],0),33600);
  check.equal(enemies.filter(e=>e.kind==='boss').length,3);
  const fish=enemies.filter(e=>e.mob==='tg_lingyu');
  check.equal(fish.length,level<5?12:level<15?19:21);
  for(const e of fish)check.ok(tgWater(...tgUV(...plane(e)))< -3,'陵鱼应在水中');
  console.log(level,'层',fish.length,'只陵鱼的出生水深通过');
  for(const e of enemies){
    const route=e.xgPath||[e];
    for(const p of route)walkable(...plane(p),e.mob);
    for(let i=1;i<route.length;i++){
      check.ok(twFree(g,...plane(route[i-1]),...plane(route[i])),e.mob+' 巡逻段穿障');
      legs++
    }
  }
  check.equal(legs,groups.reduce((n,s)=>n+(s.patrol?s[4].split(' ').length*(s.patrol.length-1):0),0));
  function patrolGap(p,a,b){
    const x=b.x-a.x,y=b.y-a.y;
    const t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1);
    return Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y)
  }
  // 检查近战贴住冰脊关任一组时，另一组能否从巡逻线上连带接战。两组间仍可主动连拉。
  const ridge=enemies.filter(e=>rooms[groups[e.twIdx][0]].zone===6);
  const post=ridge.filter(e=>!e.xgPath);
  const reach=MELEE_R+Math.max(...g.party.map(u=>u.r));
  let gap=Infinity,overlap=0;
  for(const e of ridge.filter(e=>e.xgPath))for(const guard of post){
    const line=e.xgPath;
    for(let j=1;j<line.length;j++){
      const d=patrolGap(guard,line[j-1],line[j]);
      gap=Math.min(gap,d);
      overlap=Math.max(overlap,tgAlert(e)+tgAlert(guard)-d);
      check.ok(d>reach+Math.max(e.r+tgAlert(guard),guard.r+tgAlert(e)),
        '冰脊关贴身近战会进入另一组警戒圈 '+d.toFixed(1))
    }
  }
  check.ok(Number.isFinite(gap),'冰脊关缺少巡逻或驻军');
  console.log('冰脊关巡逻与驻军最短距离（码）',gap.toFixed(1),'两组警戒圈最大交叠',overlap.toFixed(1));
  for(const [i,room] of rooms.entries()){
    twPlaceParty(g,i);
    check.equal(twRoom(g.player),i,room.name+' 重整跨区');
    starts.push(plane(g.party[0]));
    let closest=Infinity;
    for(const p of g.party){
      walkable(...plane(p),room.name+' 重整');
      check.equal(tgDepthAt(...tgUV(...plane(p))),0,room.name+' 重整在水中');
      for(const e of enemies){
        const line=e.xgPath||[e];
        for(let j=0;j<line.length;j++){
          const d=patrolGap(p,line[j],line[j+1]||line[j]);
          closest=Math.min(closest,d);
          check.ok(d>tgAlert(e),room.name+' 重整进入 '+e.mob+' 警戒圈')
        }
      }
    }
    minimum.push(room.name+' '+closest.toFixed(1))
  }
  console.log('含',legs,'段巡逻，五人重整离敌最近距离（码）',minimum.join('，'));

  const targets=rooms.map(r=>r.center).concat(groups.map(s=>s.slice(1,3)));
  for(const speed of [220,365,500]){
    let completed=0;
    for(const [i,start] of starts.entries())for(const [j,to] of targets.entries()){
      const label=rooms[i].name+' → 目标 '+j+'，速度 '+speed;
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
    check.equal(completed,560);
    console.log(speed,'码/秒，',completed,'条行进路线通过')
  }
}

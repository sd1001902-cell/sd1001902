'use strict';
// node preview/tiangui/paths-test.cjs。使用 05 的内存角色、队形和实际巡逻折线。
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
new vm.Script(src,{filename:'tiangui-paths.js'}).runInNewContext(env,{timeout:60000});

function exercise(){
  loadGame();
  const ch=newChar('star','zhong','mage','试行');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  CH.keystone={dg:'tiangui',lv:3,wk:weekKey(Date.now())};
  check.ok(ksStart());
  const g=G;
  check.equal(rooms.length,6);check.equal(groups.length,11);check.equal(g.party.length,5);
  function walkable(x,y,where){
    if(!Number.isFinite(x+y)||twFind(g,x,y)<0||tgSolid(x,y))
      check.fail(where+' 不可通行，图集坐标 '+tgUV(x,y).map(Math.round))
  }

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
  for(const zone of [7,12]){
    const room=rooms.find(r=>r.zone===zone),[x,y]=tgUV(...room.center);
    for(let i=0;i<360;i++)for(let j=1;j<=100;j++){
      const a=i*Math.PI/180;
      walkable(...tgXY(x+200*j/100*Math.cos(a),y+155*j/100*Math.sin(a)),room.name+' 机制净空')
    }
  }
  console.log('从出生点连通',count,'格，格内 3×3 与两王椭圆净空采样通过');

  // 以反投影后的战斗距离计算点到整段巡逻线的最短距离，包含两个端点与固定驻守。
  const enemies=g.units.filter(e=>e.team===1&&e.alive);
  const starts=[],minimum=[];
  let legs=0;
  check.equal(enemies.length,25);
  for(const e of enemies){
    const route=e.xgPath||[e];
    for(const p of route)walkable(...plane(p),e.mob);
    for(let i=1;i<route.length;i++){
      check.ok(twFree(g,...plane(route[i-1]),...plane(route[i])),e.mob+' 巡逻段穿障');
      legs++
    }
  }
  check.equal(legs,22);
  for(const [i,room] of rooms.entries()){
    twPlaceParty(g,i);
    check.equal(twRoom(g.player),i,room.name+' 重整跨区');
    starts.push(plane(g.party[0]));
    let closest=Infinity;
    for(const p of g.party){
      walkable(...plane(p),room.name+' 重整');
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

  const targets=rooms.map(r=>r.center).concat(groups.map(s=>s.slice(1,3)));
  for(const speed of [220,365,500]){
    let completed=0;
    for(const [i,start] of starts.entries())for(const [j,to] of targets.entries()){
      const label=rooms[i].name+' → 目标 '+j+'，速度 '+speed;
      const p=unproj(...start),goal=unproj(...to);
      walkable(...to,label);
      for(let frame=0;;frame++){
        if(frame>=1500)check.fail(label+' 未在 1500 帧内到达');
        walkable(...plane(p),label);
        if(twMove(g,p,...to,12)){
          check.ok(Math.hypot(goal.x-p.x,goal.y-p.y)<=12,label+' 提前停步');
          completed++;break
        }
        p.px=p.x;p.py=p.y;p.x+=p.mx*speed*TICK;p.y+=p.my*speed*TICK;
        twClamp(g,p)
      }
    }
    check.equal(completed,102);
    console.log(speed,'码/秒，',completed,'条行进路线通过')
  }
}

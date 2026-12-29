'use strict';
// 直接在试玩地形上跑 05 的 30 Hz 飞行逻辑。画面与真机输入另验。
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const QGeo=require('./geo.js');
const air=require('./airspace.cjs')();
const code=require('./flight.js')(fs.readFileSync(path.join(__dirname,'../../chapters/ridge/flight.js'),'utf8'));
const dt=1/30,xy=(u,v)=>({x:u/.85,y:v/.527});
const lake=xy(0,42),pass=xy(-1010,186),deck=xy(-3180,-430);
const player={...lake,alive:true},input={mx:0,my:0};
const G={player,input,ridge:{id:'s10'},tick:0,t:0,calm:0};
const landings=[];
let locked=false;
const Flight=vm.runInNewContext(code+'\nFlight',{
  G,QGeo,KY:.62,HUD:{},QL:{cancel(){},locked:()=>locked,state:{clock:0}},
  clamp:(x,lo,hi)=>Math.max(lo,Math.min(hi,x)),
  airSound(){},khReleaseControls(){input.mx=input.my=0},
  CloudRun:{arrived(){
    assert.ok(!Flight.active&&QGeo.landing(player.x,player.y));
    landings.push(G.ridge.id);
  }}
});
const tick=()=>Flight.tick(G,dt);
function until(done,limit=720){
  for(let n=0;n<limit;n++){
    if(done())return;
    tick();
    const u=player.x*.85,v=player.y*.527;
    assert.ok(air.contains(u,v,!Flight.active||Flight.up),'飞出边界 '+[u,v]);
    if(Flight.active&&!Flight.up)assert.ok(u>=-1280.01);
    if(Flight.canLand)assert.ok(QGeo.landing(player.x,player.y));
  }
  assert.fail('航线未完成 '+JSON.stringify([player.x,player.y,Flight.data?.aim]));
}
function flyTo(goal){
  until(()=>!Flight.data.auto);
  assert.ok(Flight.canLand);
  assert.ok(Math.hypot(player.x-goal.x,player.y-goal.y)<1);
  const t=Flight.data.t;
  for(let n=0;n<30;n++)tick();
  assert.equal(player.x,goal.x);
  assert.equal(player.y,goal.y);
  return t;
}
function land(){
  assert.ok(Flight.canLand);
  Flight.land();Flight.land();
  until(()=>!Flight.active,20);
}
function steer(mx,my,seconds){
  const end=G.t+seconds;
  input.mx=mx;input.my=my;
  until(()=>G.t>=end);
  input.mx=input.my=0;
  assert.ok(!Flight.data.auto);
}
locked=true;assert.ok(!Flight.start());locked=false;
assert.ok(Flight.start());assert.ok(!Flight.start());land();
assert.deepEqual(landings,['s10']);
assert.ok(Flight.start());
until(()=>Flight.up);
assert.ok(Math.hypot(player.x*.85+1160,player.y*.527+65)<80);
const outward=flyTo(deck);
assert.equal(landings.length,1);
land();
assert.ok(Flight.start()&&Flight.data.down);
const home=flyTo(lake);
land();
for(const t of [outward,home])assert.ok(t>=12&&t<=17);

// 沿湖面水平飞过山口，没借到风便不能进云上。恢复跟风后可在云中停住。
assert.ok(Flight.start());
steer(-1,0,6);
assert.ok(!Flight.up&&!Flight.canLand);
Flight.follow();
until(()=>Flight.up&&player.x*.85< -1700);
Flight.follow();Flight.land();
for(let n=0;n<45;n++)tick();
assert.ok(!Flight.data.auto&&!Flight.canLand&&!Flight.data.brake);
assert.deepEqual(landings,['s10','s13','s10']);
steer(-1,-1,7);
Flight.follow();flyTo(deck);land();

// 从台边起飞，向右越过山口，任意时刻恢复跟风。
const edge=xy(-3178,-506);
assert.ok(QGeo.free(edge.x,edge.y)&&!QGeo.deck(edge.x,edge.y));
Object.assign(player,edge);
assert.ok(Flight.start()&&Flight.data.down&&!Flight.canLand);
steer(1,0,14);
Flight.follow();flyTo(lake);land();

// 在中途合法地面手动落脚，允许从原处再次起飞。
assert.ok(Flight.start());
until(()=>Flight.canLand&&Math.hypot(player.x-pass.x,player.y-pass.y)<100);
land();assert.ok(Flight.start());flyTo(deck);land();
assert.deepEqual(landings,['s10','s13','s10','s13','s10','s04','s13']);
console.log('沿缆双向跟风、手动接管、偏航恢复、禁降、中途落地、台边重飞通过。跟风单程',
  outward.toFixed(2),home.toFixed(2),'秒。');

// 复现反馈中的返程操作，不能穿出接篮台南侧后继续飞入地图外的空白。
assert.ok(!air.contains(-3289,288));
assert.ok(Flight.start());
steer(0,1,3.4);
assert.ok(player.y*.527<=-235&&Flight.data.boundary&&!Flight.canLand);
Flight.land();assert.ok(!Flight.data.brake);
steer(-1,0,2.3);steer(0,-1,3.7);
assert.ok(player.x*.85>=-3410.01&&player.y*.527>=-525);
Flight.follow();flyTo(lake);land();
G.npcs=[{...lake}];
assert.ok(Flight.start()&&!Flight.canLand);
Flight.land();assert.ok(!Flight.data.brake);
G.npcs=[];land();

// 野外两块地面保持原有可飞范围。山街与炉院独立步行，不属于飞行带。
for(const [i,ring] of QGeo.outlines.entries())for(const p of ring)assert.equal(air.contains(...p),i<2);
for(const [i,id] of QGeo.grid.mask.entries())if(id){
  const p=QGeo.grid.point(i);
  assert.equal(air.contains(p.x*.85,p.y*.527,id===2),id<=2)
}
let steps=0,flights=0;
function inside(u,v,x,y){
  assert.ok(air.contains(x,y),'越界 '+[u,v,x,y]);
  for(const [k] of air.slices){
    if(k<=Math.min(u,x)||k>=Math.max(u,x))continue;
    assert.ok(air.contains(k,v+(y-v)*(k-u)/(x-u)),'切过山脊 '+[u,v,x,y,k]);
  }
  steps++;
}
for(const [u,top,bottom] of air.slices){
  for(const v of [top,(top+bottom)/2,bottom]){
    for(let k=0;k<16;k++)for(const t of [1/30,.4]){
      const a=k*Math.PI/8,p=xy(u,v),f={vx:385*Math.cos(a),vy:385*Math.sin(a)/.62,b:0,up:true};
      air.travel(p,f,t);
      inside(u,v,p.x*.85,p.y*.527);
      assert.ok(Math.hypot(p.x*.85-u,p.y*.527-v)<=385*.85*t+1e-5);
    }
    for(const [from,to] of [[deck,lake],[lake,deck]]){
      Object.assign(player,from);assert.ok(Flight.start());
      if(from===lake)until(()=>Flight.up);
      Object.assign(player,xy(u,v));
      const f=Flight.data;
      f.t=4;f.vx=f.vy=0;f.auto=false;
      Flight.follow();
      for(let k=0;k<660&&f.auto;k++){
        const x=player.x*.85,y=player.y*.527;
        tick();inside(x,y,player.x*.85,player.y*.527);
      }
      assert.ok(!f.auto&&Math.hypot(player.x-to.x,player.y-to.y)<1,'偏航恢复失败 '+[u,v,f.aim.label,player.x*.85,player.y*.527]);
      Flight.cancel();flights++;
    }
  }
}
console.log('返程偏航、起飞范围、人员避让、'+steps+' 段不穿山、'+flights+' 次全线边缘恢复通过');

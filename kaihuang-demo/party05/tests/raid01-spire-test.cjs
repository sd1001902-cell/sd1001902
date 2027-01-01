'use strict';
// 只使用 05 构建入口和内存角色。足迹采用战斗中的导航、跟随、碰撞和进度门。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const js=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
function patrol(){
  const ch=newChar('seal','human','mage','巡台');ch.lv=40;
  const id='tianqing',ps=charStats(ch),done=raidBosses(id).slice(0,7);
  const g=newRaid(ps,id,517,{heroic:false,done}),m=g.map,p=g.player;
  assert.equal(m.zones.length,16);assert.equal(g.party.length,10);
  const visible=()=>true,all=[];
  khLandProps(g,all,visible);
  const art=all.filter(([,k,v])=>k===37&&v.prop!=null);
  assert(art.length>=14&&art.length<32);
  for(const [y,,o] of art){
    const z=khLandAt(m,o.x,o.y);
    assert.equal(y,o.y);assert.equal(cragCell(m,o.x,o.y),z);
    for(const d of [-.45,.45])assert.equal(cragCell(m,o.x+d*o.width,o.y),z,'底座悬空 '+z.n);
    for(const w of z.bridges)if(!w.dx)assert(Math.abs(w.x-o.x)>w.r+o.width*.5||Math.abs(w.y-o.y)>250&&Math.abs(w.Y-o.y)>250,'挡桥 '+z.n);
    const v={alive:true,x:o.x,y:o.y-30};
    assert(khCragDim({units:[v]},o.x,o.y,o.width)<.4);v.y+=70;
    assert.equal(khCragDim({units:[v]},o.x,o.y,o.width),1)
  }
  for(let mask=0;mask<16;mask++){
    for(const [j,s] of m.spots.entries())g.khLand.flags[s.key]=!!(mask&1<<j);
    const a=[];khLandProps(g,a,visible);
    assert.equal(a.filter(([,k])=>k===38).length,4);
    for(const [y,k,o] of a)if(k===37&&o.id){
      assert.equal(y,o.y);assert(cragCell(m,o.x,y,o.id==='empty'?46:18),o.id+' 支线 '+mask)
    }
  }
  for(const w of m.cragWays)for(const sign of [-1,1]){
    const x=(w.x+w.X)*.5,y=(w.y+w.Y)*.5,dx=w.dy/w.l*sign,dy=-w.dx/w.l*sign;
    const u={x,y,pet:{px:x+dx*(w.r-18),py:y+dy*(w.r-18),x:x+dx*(w.r+2),y:y+dy*(w.r+2)}};
    const p=u.pet,old=[p.px,p.py];
    khCragPetFoot(m,u);assert.deepEqual([u.x,u.y],[x,y]);assert.deepEqual([p.px,p.py],old);
    assert(cragCell(m,p.x,p.y,12));
    p.px=x+dx*(w.r+13);p.py=y+dy*(w.r+13);khCragPetFoot(m,u);
    assert.equal(p.px,p.x);assert.equal(p.py,p.y)
  }
  const pet={x:528.981,y:-537.496,px:532,py:-542};
  khCragPetFoot(m,{x:571,y:-561,pet});assert.equal(pet.y,-551);assert.equal(pet.py,pet.y);
  const start=newRaid(ps,id,517,{heroic:false,done:[]});
  assert(ntAtlasStart(start,start.map.zones[1]));
  start.input.mx=.7;ntAtlasInput(start);assert(!start.ntRoute);
  assert(!ntAtlasStart(start,start.map.zones[4]));
  let feet=0,paths=0,walked=new Set();
  function step(u){
    u.px=u.x;u.py=u.y;
    u.x+=u.mx*u.spd*TICK;u.y+=u.my*u.spd*TICK;
    if(u.mx||u.my){u.face=datan2(u.my,u.mx);u.moving=1}
    clampMap(g,u);
    const cell=cragCell(m,u.x,u.y,u.r);
    assert(cell,u.name+' '+u.x+','+u.y);feet++;
    if(u===p&&cell.a)walked.add((u.mx*cell.dx+u.my*cell.dy>0?'+':'-')+cell.a+'/'+cell.b)
  }
  function go(x,y,stop=9){
    for(let i=0;i<1100;i++){
      p.mx=p.my=0;
      if(navTo(g,p,x,y,stop)){paths++;return}
      step(p);
      for(const u of g.party)if(u!==p){u.mx=u.my=0;raidFollow(g,u,p);step(u)}
    }
    assert.fail('无法到达 '+[x,y])
  }
  khLandMove(g,m.regions[0],true);
  const order=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,16,15,13];
  for(const i of order.concat(order.slice(0,-1).reverse())){
    const z=m.zones[i-1];go(...z.nav);
    if(z.spot){go(z.spot.x,z.spot.y,70);go(...z.nav)}
    if(i<=13&&walked.size<17||i>=14){
      for(const d of [-1,1])for(const e of [-1,1]){
        go(z.x+d*(z.box[2]-z.cut/2-55),z.y+e*(z.box[3]-z.cut/2-55));
      }
      go(...z.nav)
    }
  }
  assert.equal(walked.size,32);
  console.log('天倾墟 · 16 区，双向过桥 '+walked.size+'，实走目标 '+paths+'，十人脚点 '+feet+'，近景 '+art.length+'，16 种支线状态及地图接管通过')
}
const env={assert,console,window:{addEventListener(){}},setInterval(){},document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}}};
vm.runInNewContext(js.replace('/* party05-end */',()=> '('+patrol+')()'),env,{timeout:60000});

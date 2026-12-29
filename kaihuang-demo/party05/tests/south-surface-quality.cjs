'use strict';
// node tests/south-surface-quality.cjs [index.html]
// 只加载布局和真实地表绘制代码，模拟 Canvas 的负半径异常，不需要浏览器依赖。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const source=process.argv[2]?fs.readFileSync(process.argv[2],'utf8').replaceAll('\r\n','\n'):null;
function code(id){
 const raw=fs.readFileSync(path.join(root,'chapters','south',id+'.js'),'utf8').replaceAll('\r\n','\n').trim();
 // nativeRender 会在构建时向 PineView 增加角色景深绘制，直接用成品片段回归。
 if(source&&id==='pineView'){
   const built=source.match(/const PineView=\(\(\)=>\{[\s\S]*?\n\}\)\(\);/);
   assert(built,'构建未包含 PineView');return built[0];
 }
 if(source)assert(source.includes(raw),id+' 尚未进入本次构建');
 return raw;
}
const src=['pineLayout','meteorAtlas','sandStudy','meteorSurface','regionLayout','terrain','pineAtlas','pineMasks','pineView'].map(code).join('\n');
let dust=0;
const c=new Proxy({ellipse(x,y,a,b){assert(a>0&&b>0,'浮灰椭圆半径非法 '+a+','+b);dust++}},{get:(o,k)=>o[k]||(()=>{})});
const {DT,SouthLayouts,PineView,PineAtlas,PineMasks,MeteorAtlas,MeteorMasks}=Function('DArt','ChapterArt','Image',src+';return {DT,SouthLayouts,PineView,PineAtlas,PineMasks,MeteorAtlas,MeteorMasks}')(
 {preload(){},oval(){}},{background:a=>a},class{naturalWidth=10;complete=true});
const w='waste',corner=DT.snap(w,33,57);
const d={state:{story:{i:12}},nativeArt:{battle:false},t:0,p:corner};
PineView.prime(corner,w);
for(let i=0;i<=720;i++){
 d.t=i/60;
 PineView.runWater(c,d,-84,-61,428,214);
}
assert(dust>0,'未触发真实枯树浮灰绘制');
let total=0,roads=0,crossings=0,water=0;
for(const z of ['pine','peach','waste','bell','sun']){
 const m=DT.maps[z],L=SouthLayouts.get(z,m.points);
 for(const p of Object.values(m.points)){
   assert(DT.free(z,p.x,p.y),z+' 地标不可站立 '+p.n);
   const origin=m.points[m.start];
   if(origin===p)continue;
   let prev=origin;
   for(const q of DT.path(z,origin,p)){
     assert(DT.free(z,q.x,q.y)&&DT.clear(z,prev,q),p.n+' 路段不可行');prev=q;
   }
   assert(Math.hypot(prev.x-p.x,prev.y-p.y)<1,p.n+' 终点错误');roads++
 }
 const bridges=z==='pine'?L.bridges.map(([l,t,r,b])=>[(l+r)/2,(t+b)/2,r-l,b-t,0]):L.bridges;
 for(const [x,y,w,h,v] of bridges){
   crossings++;
   const a={x:x-(v?0:w/2),y:y-(v?h/2:0)},b={x:x+(v?0:w/2),y:y+(v?h/2:0)};
   assert(DT.clear(z,a,b)&&DT.clear(z,b,a),z+' 桥面被挡 '+x);
   if(z==='pine'&&x<900)continue; // 水车浅渠的木板无护栏。
   for(const side of [-1,1]){
     const dx=v?side*w:0,dy=v?0:side*h;
     assert(!DT.clear(z,{x,y},{x:x+dx,y:y+dy}),z+' 穿过桥边 '+x);
     const t=DT.move(z,{x,y},dx,dy);
     assert(DT.free(z,t.x,t.y)&&Math.hypot(t.x-x,t.y-y)<Math.hypot(dx,dy)/2);
   }
 }
 // 逐个 2×2 导航格核查通航河道。保留可涉水的引水渠和浅滩。
 const rivers=z==='pine'?[{ax:0,pts:L.streams[0].map(([x,y,r,g])=>[y,x,r,g])}]:L.waters.filter(a=>!a.ford);
 for(const {ax,pts} of rivers)for(let j=1;j<pts.length;j++){
   const [a,b,r,gap]=pts[j-1],[u,v,s]=pts[j];if(gap)continue;
   for(let l=1;l<(ax?m.w:m.h);l+=2){
     if(l<a||l>u)continue;
     const t=(l-a)/(u-a),mid=b+(v-b)*t,radius=r+(s-r)*t;
     for(let p=1;p<(ax?m.h:m.w);p+=2)if(Math.abs(mid-p)<radius){
       const x=ax?l:p,y=ax?p:l;water++;
       assert(!DT.free(z,x,y),z+' 深水可走 '+[x,y]);
     }
   }
 }
 const nearby=[];
 for(const o of L.objects){
   if(z==='waste'||z==='pine'||z==='peach'){
     const a=(MeteorAtlas[o.t]||PineAtlas[o.t])[o.id];
     const min=z==='waste'?887/256:3;
     assert(a&&(MeteorMasks[o.t]||PineMasks[o.t])[o.id].length===128,'缺少像素遮挡 '+o.t+o.id);
     assert(a[2]/o.w>=min-1e-6&&a[3]/o.h>=min-1e-6,'景物拉伸超出地面精度 '+[o.t,o.id,o.x,o.y]);
     assert(!(o.t==='wild'&&o.id===0||o.t==='tree'&&o.id===4),'出现微缩土山');
     if(o.foot)assert(!DT.free(z,o.x,o.y-o.h*.55),z+' 岩石内部可走 '+[o.x,o.y]);
     if(o.scatter){
       assert(nearby.every(q=>q.t!==o.t||q.id!==o.id||Math.abs(o.x-q.x)>=232||Math.abs(o.y-q.y)>=124),'近邻地物重复 '+[o.t,o.id,o.x,o.y]);
       nearby.push(o)
     }
   }
   total++;
 }
}
console.log('第一章地表通过 · 西北角重进十二秒、五图'+crossings+'座桥、'+roads+'条地标路、'+water+'个深水格、'+total+'个地物');

// 传正式入口时，在只存在于内存的独立角色上骑马跑过每块地表。
// 进区只用于放置各段起点，起点到终点通过玩家寻路与游戏时钟逐帧移动。
async function ride(){
  Date.now=()=>1798530000000;Math.random=mkRng(5019);
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','hunter','第一章巡行');ch.lv=10;
  for(const slot of SLOTS){
    const id=greenFor(ch.cls,slot,tierOf(ch.lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[slot]=id
  }
  eachSkillBar(ch,lvLearn);assert(addChar(ch));
  khMountGrant(ch,'horse',{source:'巡行'});assert(khMountChoose(ch,'horse'));
  South.enter('waste',DT.maps.waste.points.camp);
  Object.assign(G.pine.state.story,{i:20,part:0,props:{pit:true,crystal:true}});
  for(const z of ['waste','pine','peach']){
    let frames=0,routes=0;
    const seen=new Set(),m=DT.maps[z],L=SouthLayouts.get(z,m.points);
    function traverse(ax,ay,bx,by){
      South.enter(z,DT.snap(z,ax,ay));khSetMode(0);
      const d=G.pine,end=DT.snap(z,bx,by),label=z+' '+[ax,ay]+' → '+[bx,by];
      d.walk(z,end);
      for(let step=0;d.trip&&step<1350;step++){
        const prev={x:d.p.x,y:d.p.y};
        NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;if(!(G.tick%6))slowTick();
        assert(!KH_FAULT.open&&G.player.alive&&G.pine.zone===z,label+' 状态异常');
        assert.equal(G.khRide,'horse',label+' 脱离坐骑');
        assert(DT.free(z,d.p.x,d.p.y)&&DT.clear(z,prev,d.p),label+' 骑行穿越障碍');
        seen.add(Math.floor(d.p.x/256)+','+Math.floor(d.p.y/256));frames++
      }
      assert(dDist(end,d.p)<1.1,label+' 未到达');routes++
    }
    const columns=m.w/256,rows=m.h/256;
    for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
      const x=i*256+(i?45:33),y=j*256+(j?42:19);
      const u=i*256+(i===columns-1?223:213),v=j*256+(j===rows-1?231:213);
      if((i+j)%2)traverse(x,v,u,y);else traverse(x,y,u,v)
    }
    const bridges=z==='pine'?L.bridges.map(([l,t,r,b])=>[(l+r)/2,(t+b)/2,r-l,b-t,0]):L.bridges;
    for(const [x,y,w,h,vertical] of bridges)for(const sign of [-1,1]){
      const dx=vertical?0:w*.5*sign,dy=vertical?h*.5*sign:0;
      traverse(x-dx,y-dy,x+dx,y+dy)
    }
    if(z==='waste'){traverse(172,141,33,57);traverse(1095,344,923,227)}
    assert.equal(seen.size,columns*rows,z+' 分块骑行未覆盖完整');
    console.log(m.n,'骑行通过',routes,'段',frames,'帧',seen.size,'块')
  }
}
if(source)require('./world-sandbox.cjs')(ride).catch(e=>{console.error(e);process.exitCode=1});

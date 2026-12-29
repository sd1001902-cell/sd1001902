'use strict';
// node preview/youdu/geo-test.cjs，无浏览器、无角色或存档。
const assert=require('node:assert/strict');
const g=require('./geo.js');
const at=(u,v)=>({x:u/.85,y:v/(.85*.62)});
const street=(u,v)=>at(-2200+u,820+v);
const forge=(u,v)=>at(-680+u,820+v);
const wharf=(u,v)=>at(780+u,820+v);
const district=p=>g.district(p.x,p.y);
const here=p=>g.free(p.x,p.y);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const line=(a,b)=>g.clear(a.x,a.y,b.x,b.y);
const path=(a,b)=>g.path(a.x,a.y,b.x,b.y);
const safe=p=>g.landing(p.x,p.y)&&g.free(p.x,p.y,false,4);
const anchors=[
  [0,42,'s10'],[-196,-58,'s10'],[92,60,'s10'],[-412,70,'s04'],[-830,164,'s04'],[-1010,186,'s04'],
  [-3180,-430,'s13'],[-3250,-478,'s13'],[-2800,-476,'s13'],[-3030,-395,'s13'],
  // 从湖入镇、从台入街的路口与返回落脚点。
  [-80,-92,'s10'],[-80,-32,'s10'],[-2690,-449,'s13'],[-2700,-406,'s13']
].map(([u,v,id])=>{
  const p=at(u,v);
  assert(safe(p),'目标点应可着陆 '+[u,v]);
  assert.equal(district(p),'');
  assert.equal(g.zone(p.x,p.y),id);
  assert.equal(g.deck(p.x,p.y),id==='s13');
  assert.deepEqual(g.snap(p.x,p.y),p);
  return p
});
assert.equal(g.outlines.length,5);
assert.equal(g.holes.length,7);
for(const v of [45,70,82])assert(safe(at(-412,v)),'湖岸拼接处不能夹脚');

// 识别范围包括原画外围，步行范围只到可站立的石路。两套老五的站位共用一张镇图。
let townWalls=0,ground=0;
function town(id,local,sites,walls){
  for(const u of [-100,964])for(const v of [-100,502]){
    const p=local(u,v);
    assert.equal(district(p),id);
    assert(!here(p));
  }
  for(const [u,v] of [[-101,200],[965,200],[432,-101],[432,503]])assert.equal(district(local(u,v)),'');
  for(const [u,v] of walls){
    const p=local(u,v);
    assert.equal(district(p),id);
    assert(!here(p)&&!g.landing(p.x,p.y),'禁区可走 '+[id,u,v]);
    const q=g.snap(p.x,p.y);
    assert(safe(q)&&district(q)===id,'障碍点应吸附到本地 '+[id,u,v]);
    townWalls++;
  }
  // 包括药橇与坐犬之间的窄缝。手动能到的整数脚点都要能接回点地寻路。
  for(let u=0;u<=864;u++)for(let v=0;v<=402;v++){
    const p=local(u,v);
    if(!here(p))continue;
    if(!g.landing(p.x,p.y))assert.fail('无法接回寻路 '+[id,u,v]);
    ground++;
  }
  return sites.map(([u,v])=>{
    const p=local(u,v);
    assert.equal(district(p),id);
    assert.equal(g.zone(p.x,p.y),id);
    assert(safe(p)&&g.overground(p.x,p.y)&&!g.deck(p.x,p.y),'站位应可达 '+[id,u,v]);
    assert.deepEqual(g.snap(p.x,p.y),p);
    return p
  })
}
const streetSites=town('street',street,[
  [86,273],[164,266],[423,295],[272,173],[324,186],[511,159],[618,179],[757,103]
],[
  [136,177],[164,180],[208,156],[376,127],[533,145],[572,142],[622,137],[660,131],
  [755,223],[696,282],[291,398]
]);
const forgeSites=town('forge',forge,[
  [760,174],[708,225],[380,269],[196,134],[370,127],[524,239],[642,155],[648,292]
],[
  [70,151],[115,126],[244,122],[319,83],[496,123],[568,125],[806,197],[541,227],
  [576,224],[650,224],[690,380]
]);

const wharfSites=town('wharf',wharf,[
  [112,282],[166,251],[222,193],[342,221],[481,250],[592,194],[694,268],[724,197]
],[
  [75,155],[149,160],[232,154],[345,125],[450,120],[627,150],[677,146],[772,115],
  [775,310],[668,334],[588,364],[312,385],[99,340]
]);
// 每条路线分别用直线检测、大步位移与接近原版的逐帧移动跑一次。
let routes=0,walks=0,blocked=0;
function verify(a,b){
  const way=path(a,b);
  assert(way.length&&gap(way.at(-1),b)<.001,'路线应连接到原始点击点');
  routes++;
  let p=a;
  for(const q of way){
    assert(line(p,q)&&line(q,p),'路径拐角切进障碍');
    const m=g.move(p.x,p.y,q.x-p.x,q.y-p.y);
    assert(gap(m,q)<.001);
    p=q;
  }
  // 05 的自动移动在距下一路点不足 6 单位时转向。
  for(const step of [4.8,6.3,9.3,11]){
    let p=a,ticks=0;
    for(const q of way){
      while(gap(p,q)>=6){
        assert(++ticks<900,'寻路卡住 '+JSON.stringify([p,q]));
        const k=step/gap(p,q);
        p=g.move(p.x,p.y,(q.x-p.x)*k,(q.y-p.y)*k);
        assert(here(p),'逐帧位移越界');
      }
    }
    assert(gap(p,b)<6);
    walks++;
  }
}
const groups=[anchors.filter(p=>!g.deck(p.x,p.y)),anchors.filter(p=>g.deck(p.x,p.y)),streetSites,forgeSites,wharfSites];
for(const start of groups)for(const end of groups)for(const a of start)for(const b of end){
  if(a===b)continue;
  if(start===end)verify(a,b);
  else{
    assert.deepEqual(path(a,b),[]);
    assert(!line(a,b)&&!g.los(a.x,a.y,b.x,b.y));
    const p=g.move(a.x,a.y,b.x-a.x,b.y-a.y);
    assert(here(p));
    assert.equal(district(p),district(a),'大步位移跨区');
    assert.equal(g.zone(p.x,p.y)==='s13',g.zone(a.x,a.y)==='s13');
    blocked++;
  }
}

// 铁砧两侧、橇和犬的前后各走一次。不能直穿，也不能从两者之间的窄缝挤过。
for(const [a,b] of [[forge(207,125),forge(292,125)],[forge(579,181),forge(579,280)],
                    [forge(650,184),forge(650,275)],[forge(632,184),forge(632,275)]]){
  for(const [s,t] of [[a,b],[b,a]]){
    assert(safe(s)&&safe(t));
    assert(!line(s,t)&&!g.los(s.x,s.y,t.x,t.y));
    const hit=g.move(s.x,s.y,t.x-s.x,t.y-s.y);
    assert(here(hit)&&gap(hit,t)>20,'穿过镇上障碍');
    verify(s,t);
  }
}

// 同一实体要能绕行、挡视线、挡直冲。绕到背面以后仍可降落。
for(const [u,v,h] of [[-308,21,48],[229,145,31],[-887,234,28],[-2860,-349,29]]){
  const p=at(u,v);
  assert(!here(p)&&!g.landing(p.x,p.y)&&!g.deck(p.x,p.y));
  const a=at(u,v-h),b=at(u,v+h);
  for(const [s,t] of [[a,b],[b,a]]){
    assert(safe(s)&&safe(t));
    assert(!line(s,t)&&!g.los(s.x,s.y,t.x,t.y));
    const hit=g.move(s.x,s.y,t.x-s.x,t.y-s.y);
    assert(here(hit)&&(hit.y-p.y)*(s.y-p.y)>0,'大步位移穿透实体');
    verify(s,t);
  }
}

const walls=[
  [-390,15],[-206,-155],[-42,-160],[-412,15],[-412,108],[-1180,185],[-1083,146],
  [-1013,121],[-930,66],[-780,295],[-2000,-180],[-3030,-520],[-2820,-520],
  [-3369,-465],[-3030,-281],[-3412,-505],[-3412,-449],[-3412,-329],
  [5000,1000],[-5000,-1000],[NaN,0],[0,Infinity]
];
for(const [u,v] of walls){
  const p=at(u,v);
  assert(!here(p)&&!g.landing(p.x,p.y)&&!g.deck(p.x,p.y),'禁区可走 '+[u,v]);
  assert(safe(g.snap(p.x,p.y)),'吸附结果不可用');
}

// 验证完整网格只有五个正交连通区，且原两片步行区未缩减或扩张。
const {mask,point,cell,cols}=g.grid,seen=new Set();
const counts=[];
for(let start=0;start<mask.length;start++){
  if(!mask[start]||seen.has(start))continue;
  const queue=[start];seen.add(start);
  for(let j=0;j<queue.length;j++){
    const i=queue[j],p=point(i);
    assert.equal(i,cell(p.x,p.y));
    assert(safe(p));
    assert.equal(district(p),mask[i]===3?'street':mask[i]===4?'forge':mask[i]===5?'wharf':'');
    for(const n of [i+1,i-1,i+cols,i-cols]){
      if(!mask[n]||seen.has(n))continue;
      assert.equal(mask[n],mask[i]);
      assert(line(p,point(n)));
      seen.add(n);queue.push(n);
    }
  }
  counts.push(queue.length);
}
assert.equal(counts.length,5);
assert.deepEqual(counts.slice(0,2),[992,2410]);
// 湖岭 8 点、台面 6 点、三区各 8 点，另加 8 组障碍往返。
const within=4*8*7+6*5;
assert.equal(routes,within+8*2);
assert.equal(blocked,38*37-within);
console.log('幽都山几何通过',counts.join('+'),'格，',routes,'条路线，',walks,'次行进，',
  blocked,'条跨区阻断，',walls.length+townWalls,'处边界与异常坐标，',ground,'个街镇脚点');

'use strict';
// node tests/posts-ridge-corner.cjs index.html
// 原始点位来自幽都山法师 xueyi5 7/14。目标已在战斗中，战斗追击不经过据点传送脱困。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
run(async()=>{
  Date.now=()=>1798500000000;
  MRND=mkRng(50207);Math.random=MRND;
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','mage','验路');
  ch.lv=26;assert(addChar(ch));enterCity();
  for(let i=0;i<40;i++)await Promise.resolve();
  assert(await Journey.warp('youshan'));
  const geo=Ridge.QGeo;
  const start={x:1680.8940073827098,y:-2666.333681964171};
  const fox={x:1686.8836703479801,y:-2641.377526377164,id:280,combat:true};
  assert(geo.free(start.x,start.y)&&!geo.landing(start.x,start.y));
  assert(geo.landing(fox.x,fox.y));
  assert(!geo.clear(start.x,start.y,fox.x,fox.y),'不能直接穿过山壁');
  const path=geo.path(start.x,start.y,fox.x,fox.y);
  assert(path.length>=2,'贴壁战斗必须能走到出口再接回原路');
  let prev=start;
  for(const to of path){
    assert(geo.landing(to.x,to.y)&&geo.clear(prev.x,prev.y,to.x,to.y),'路径不得跨越障碍');
    prev=to;
  }
  assert.equal(prev.x,fox.x);assert.equal(prev.y,fox.y);
  assert.equal(geo.path(start.x-8,start.y,fox.x,fox.y).length,0,'受阻起点仍必须拒绝');
  const u={...start,target:fox.id},g={ridge:G.ridge,t:0};
  let n=0;
  while(n<90&&khFieldRoute(g,u,fox)){
    assert(u.togo>0,'不得原地等待');
    const step=Math.min(3,u.togo);
    const next=geo.move(u.x,u.y,step*u.mx,step*u.my);
    assert(geo.free(next.x,next.y)&&geo.clear(u.x,u.y,next.x,next.y));
    assert(Math.hypot(next.x-u.x,next.y-u.y)<=step+1e-6,'不得瞬移');
    Object.assign(u,next);g.t+=TICK;n++;
  }
  assert(n>0&&n<90&&geo.clear(u.x,u.y,fox.x,fox.y)&&u.fieldRoute===null);
  console.log('通过 · 法师贴壁追击玄狐，'+path.length+' 段可行路径，'+n+' 步恢复视线，无穿墙或瞬移');
}).catch(e=>{console.error(e.stack||e);process.exitCode=1});
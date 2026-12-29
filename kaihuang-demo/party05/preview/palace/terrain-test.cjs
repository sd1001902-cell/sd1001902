'use strict';
const run=require('./engine.cjs');
run(function terrain(){
 const g=start('mage'),q=g.tw;
 // 对导航实际采用的每格有效脚点做洪水填充，排查孤岛和隐形房间。
 const nx=Math.ceil(XW/14),ny=Math.ceil(XH/14),cells=new Set();
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const x=XL+(i+.5)*XW/nx,y=XT+(j+.5)*XH/ny;
   if(twFind(g,x,y)>=0)cells.add(j*nx+i)
 }
 const total=cells.size,seed=cells.values().next().value,stack=[seed];cells.delete(seed);
 while(stack.length){
   const i=stack.pop();
   for(const n of [i-nx,i+nx,i-1,i+1])if(cells.delete(n))stack.push(n)
 }
 check.equal(cells.size,0,'存在孤立的可走区域');
 const nodes=[...rooms.map(r=>r.at),...rooms.map(r=>r.center),...q.packs.flat().map(plane)];
 for(const e of q.packs.flat())if(e.xgPath){
   for(const [i,dest] of e.xgPath.entries()){
     if(!i)continue;
     nodes.push(plane(dest));
     check.ok(twFree(g,...plane(e.xgPath[i-1]),...plane(dest)),'巡逻原始路径不能穿墙')
   }
 }
 for(const [i,pack] of q.packs.entries())for(const [j,e] of pack.entries()){
   const [,x,y]=groups[i];
   const at=plane(e);
   const pt=e.mob==='jiuweihu'?[x,y-140*KY]:[x+(j-(pack.length-1)/2)*62,y+(pack.length===1?0:j%2?21:-16)];
   check.ok(Math.hypot(pt[0]-at[0],pt[1]-at[1])<.05,'出生脚点不可依赖碰撞挤出 '+i+'/'+j)
 }
 let routes=0;
 for(const from of rooms.map(r=>r.at))for(const dest of nodes){
   check.ok(twFind(g,...dest)>=0&&!xiongSolid(...dest),'脚点不可走 '+xiongUV(...dest));
   const path=xiongRoute(...from,...dest);check.ok(path.length>=2);
   for(let i=1;i<path.length;i++)check.ok(twFree(g,...path[i-1],...path[i]));
   routes++
 }
 const water=new Set();
 for(let x=511;x<741;x++){
   water.add(xiongDepthAt(x,739));
   if(x>=568&&x<=698)check.equal(xiongDepthAt(x,640),0)
 }
 check.equal(water.size,3);
 const line=(x,y,X,Y)=>twFree(g,...xiongXY(x,y),...xiongXY(X,Y));
 check.ok(line(534,641,715,641)&&!line(611,640,611,685)&&!line(621,640,621,578));
 for(const [x,y,w,h] of jadeWalls){
   check.equal(twFind(g,...xiongXY(x+w/2,y+h/2)),-1);
   for(let dx=0;dx<=w;dx+=3)for(let dy=0;dy<=h;dy+=3)check.ok(!xiongWet(x+dx,y+dy),'墙脚压水')
 }
 for(const [x,y] of Object.values(palaceSites))
   for(let i=-180;i<=180;i+=3)for(let j=-135;j<=135;j+=3)
     check.ok(!xiongWet(x+i,y+j)&&!jadeBlocked(x+i,y+j),'首领场内有水或碰撞');
 const patrol=g.units.filter(m=>m.xgPath),turned=new Set();
 for(let i=0;i<1800;i++){
   step();
   check.ok(!g.pull&&!g.ks.go,'宫门不能自动进战');
   for(const m of patrol){
     check.ok(twFind(g,...plane(m))>=0);
     if(m.xgDirection<0)turned.add(m)
   }
 }
 check.equal(turned.size,patrol.length);
 for(let i=0;i<rooms.length;i++){
   q.where=i;twRetryStage(g);step();
   check.equal(q.where,i,rooms[i].name+'重整地标跳变');check.ok(!g.pull);
   for(const u of g.party){
     check.ok(twFind(g,...plane(u))>=0&&xiongDepthAt(...xiongUV(...plane(u)))===0,'重整脚点应在陆地')
   }
 }
 console.log('连通格',total,'重整点到全图路径',routes,'地标',rooms.length,'巡逻折返',turned.size,'西桥、岸线、墙基和首领净空通过')
},{timeout:180000});

run(function pull(){
 // 宫门往左绕开守卫，青灯下方探头引化蛇。第二趟只多走几步，带上巡逻一起退墙。
 for(const double of [false,true]){
   const g=start('mage'),p=g.player,q=g.tw,e=q.packs[1][1],scout=q.packs[2][0];
   function move(x,y){
     xiongWalkTo(g,...xiongXY(x,y));
     for(let i=0;i<600&&q.destination;i++)step();
     check.ok(!q.destination)
   }
   move(230,997);move(241,887);move(300,830);move(367,817);
   check.ok(!g.pull&&jadeSight(g,p,e)&&!g.ks.sup);
   if(double){
     for(let j=0;j<130&&!scout.combat;j++){
       if(!q.destination)xiongWalkTo(g,...xiongXY(426,809));
       step()
     }
     check.ok(scout.combat&&!e.combat);move(417,780);
     check.ok(scout.combat&&e.combat)
   }else{
     xiongTarget(e);
     const shot=()=>g.proj.find(a=>a.s===p.id&&a.tid===e.id);
     for(let i=0;i<150&&!shot();i++)step();
     check.ok(shot()?.jadePull===e.id&&!g.pull)
   }
   xiongWalkTo(g,...xiongXY(312,777));
   let blind=0,back=false;
   for(let i=0;i<1650&&(!q.beaten[1]||g.pull);i++){
     const origin=plane(e),cast=e.bc;
     // AI 先于脚点更新。若本拍走出视线，在下一拍读条判定时必须取消。
     const lost=cast?.tid===p.id&&!jadeSight(g,p,e);
     step();
     if(lost)check.notEqual(e.bc,cast,'不能隔墙继续读条');
     check.ok(twFree(g,...origin,...plane(e)),'化蛇追击穿墙');
     if(e.alive&&e.combat){
       if(!jadeSight(g,p,e)){blind++;check.ok(!e.reset&&e.threat[p.id]>0,'失视应保留仇恨')}
       else if(blind>12)back=true
     }
   }
   check.ok(back&&!g.pull&&q.beaten[1]&&q.beaten[2]===double);
   check.equal(q.beaten.filter(Boolean).length,double?2:1);
   check.equal(g.ks.sup,double?3900:2000);check.equal(g.ks.deaths,0);
   console.log(double?'双拉六只':'单拉三只','守卫失视后绕回，失视帧数',blind,'镇压',g.ks.sup/100,'倒地',g.ks.deaths)
 }
});

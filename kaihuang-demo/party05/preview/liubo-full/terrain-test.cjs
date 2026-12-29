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
   const pt=[x+(j-(pack.length-1)/2)*62,y+(pack.length===1?0:j%2?21:-16)];
   check.ok(Math.hypot(pt[0]-at[0],pt[1]-at[1])<.05,'出生脚点不可依赖碰撞挤出 '+i+'/'+j)
 }
 let routes=0;
 for(const from of rooms.map(r=>r.at))for(const dest of nodes){
   check.ok(twFind(g,...dest)>=0&&!xiongSolid(...dest),'脚点不可走 '+xiongUV(...dest));
   const path=xiongRoute(...from,...dest);check.ok(path.length>=2);
   for(let i=1;i<path.length;i++)check.ok(twFree(g,...path[i-1],...path[i]));
   routes++
 }

 // 地标可穿行。整场自然潮不动导航、不修改战斗判定。
 check.equal(groups.length,21);check.equal(groups.filter(s=>s.patrol).length,6);
 for(const points of [1800,2000,2200])check.equal(groups.filter(s=>s[3]===points).length,6);
 check.equal(groups.slice(13,18).reduce((sum,row)=>sum+row[3],0),10400);
 for(const [x,y,w,h] of jadeWalls){
   check.equal(twFind(g,...xiongXY(x+w/2,y+h/2)),-1);
   check.ok(!twFree(g,...xiongXY(x+w/2,y-18),...xiongXY(x+w/2,y+h+18)))
 }
 for(const [x,y] of Object.values(seaSites)){
   for(let dx=-125;dx<=125;dx+=4)for(let dy=-90;dy<=90;dy+=4){
     check.ok(!jadeBlocked(x+dx,y+dy),'驻地机制区有障碍')
   }
 }
 for(const [i,r] of rooms.entries()){
   const pt=unproj(...r.at);
   check.equal(twRoom(pt),i,'重整点跨区 '+r.name);
   // 低潮到满潮间整段巡游，包含队友展开的位置。重整后不能落在感知圈中。
   twPlaceParty(g,i);
   for(const u of g.party){
     check.equal(twRoom(u),i,'队员重整点跨区 '+r.name);
     for(const m of q.packs.flat()){
       const [a,b]=m.xgPath||[m,m],dx=b.x-a.x,dy=b.y-a.y;
       const k=clamp(((u.x-a.x)*dx+(u.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
       const nearest=Math.hypot(u.x-a.x-dx*k,u.y-a.y-dy*k);
       check.ok(nearest>155,'重整点邻近怪群 '+[r.name,u.name,m.mob,Math.round(nearest)])
     }
   }
 }
 console.log(total,'个通行格连通，',routes,'条重整点、地标、怪群及巡游终点间路线无穿模')
});

'use strict';
// node preview/liubo-full/tide-route-test.cjs。只在出生点等到指定起始潮位，发出第一条点地指令后不等待。
const run=require('./engine.cjs');
run(function cross(){
 const phases=['低潮','涨潮','满潮','退潮'];
 // 只点地形，从桅杆西侧绕上岸，在高舷下沿从西往东穿过海沟。
 const clicks=[[175,759],[278,733],[335,673],[460,656],[598,637],[779,645],[840,681],[900,771],[954,851]];
 const flats=[[460,656],[954,851]];
 for(const [x,y] of flats){
   check.equal(xiongDepthAt(x,y,0),0,'潮坪退潮后应露出');
   check.equal(xiongDepthAt(x,y,24),2,'涨潮后应可游泳');
 }
 let baseline;
 for(const [i,phase] of phases.entries()){
   const g=start('mage'),p=g.player,q=g.tw,tracks=[],visits=[],depths=new Set();
   step(Math.round(i*12/TICK));
   const startAt=g.t;
   check.ok(!g.pull&&!q.aim&&khMode(g)===1);
   let bends=0,moving=0;
   for(const [x,y] of clicks){
     const pt=xiongXY(x,y),goal=unproj(...pt);
     check.ok(twFind(g,...pt)>=0);
     xiongWalkTo(g,...pt);
     const route=q.destination?.path;
     check.ok(route?.length>=2,'潮位封路 '+phase+' '+[x,y]);
     check.deepEqual(route.at(-1),pt,'目标被吸到别处');
     for(let j=1;j<route.length;j++)check.ok(twFree(g,...route[j-1],...route[j]));
     bends+=route.length-2;
     tracks.push(route);
     while(q.destination&&g.t-startAt<60){
       const at=plane(p);
       step();
       check.ok(!g.pull,'意外接战 '+phase+' '+xiongUV(...plane(p)));
       check.ok(twFree(g,...at,...plane(p)),'穿过实心区');
       const [a,b]=xiongUV(...plane(p));
       depths.add(xiongDepthAt(a,b,g.t));
       if(p.x!==p.px||p.y!==p.py)moving++;
     }
     check.ok(!q.destination&&dist(p,goal)<16,'点地未抵达 '+phase+' '+[x,y]);
     if(x===779||flats.some(f=>f[0]===x)){
       const [a,b]=xiongUV(...plane(p));
       visits.push([Math.round(a),Math.round(b)].join(',')+'/'+['陆','浅','深'][xiongDepthAt(a,b,g.t)]);
     }
   }
   const elapsed=g.t-startAt;
   console.log(phase,'出发',Math.round(startAt),'秒，实际脚点',visits.join(' → '),'寻路拐点',bends,'行走',moving,'帧，耗时',elapsed.toFixed(2),'秒');
   check.ok(!g.pull&&!g.ks.sup&&visits.length===3);
   check.equal(depths.size,3);
   if(!baseline)baseline={tracks,elapsed};
   check.deepEqual(tracks,baseline.tracks,'同样落脚点在潮位变化时被改道');
   check.ok(Math.abs(elapsed-baseline.elapsed)<TICK,'潮位变化导致停步或额外绕行');
 }
});

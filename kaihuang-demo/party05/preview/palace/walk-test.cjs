'use strict';
// 走法仅在测试里。按每个实点目标走路，接敌停步后等战斗结束再点。
// 基础自动负责技能。跳怪一局仅在尾王倒下之后切全自动。全程禁止构造击杀和传送。
const run=require('./engine.cjs');
const plans={
 bird:[7,12,15],
 fox:[12,7,15],
 north:[7,[576,260],[857,211],[1064,209],[1430,235],[1642,370],[1699,568],[1627,715],12,15],
 skip:[[457,1113],[779,1139],[1020,1118],[1310,1102],12,
   [1458,737],[1420,608],[1335,585],[1175,616],[952,614],[794,609],[773,386],[591,292],[490,259],7,15]
};
function walk(cls,name,plan,seed){
 const at=Date.now()+seed;Date.now=()=>at;
 const g=start(cls),q=g.tw,p=g.player,k=g.ks;
 check.equal(khMode(g),1);
 const history=[],expected=plan.filter(Number.isInteger),visited=new Set();
 let n=0,next=0,sup=0,tail=null,tEnd=0,extra=0,cross=false,cleared=0;
 while(g.state==='play'&&g.t<1100){
   const goal=plan[n];
   if(!g.pull&&p.alive&&!q.destination&&!q.aim&&!p.cast&&!jadePendingShot(g)&&g.t>=next){
     if(typeof goal==='number'){
       const i=q.bossGroups[goal];
       if(q.beaten[i])n++;
       else {xiongTarget(q.packs[i][0]);next=g.t+1}
     }else if(goal){
       const dest=unproj(...xiongXY(...goal));
       if(dist(p,dest)<18)n++;
       else{xiongWalkTo(g,...plane(dest));next=g.t+.4}
     }else if(name==='skip'){
       if(khMode(g)===1)khSetMode(2)
     }else{
       const near=jadeBestTarget(g);
       if(near){xiongTarget(near);next=g.t+1}
     }
   }
   const before=plane(p);
   const count=q.runLog?.length||0;
   step();twContext(g);
   check.ok(twFind(g,...plane(p))>=0&&twFree(g,...before,...plane(p)),'脚点穿过障碍');
   if(rooms[q.where].zone===15&&count===1){
     cross=true;check.ok(!q.packs[q.bossGroups[15]][0].combat,'期间穿过宫心误开尾王')
   }
   if(name==='skip'&&!count)check.notEqual(rooms[q.where].zone,6,'首战前意外进入西庭');
   if(tail!=null&&!g.pull)extra+=dist(p,unproj(...before));
   for(let i=0;i<groups.length;i++)if(q.beaten[i]&&!visited.has(i)){
     visited.add(i);
     const [,x,y,value,id]=groups[i];sup=Math.min(KS_NEED,sup+value);
     history.push((value?String.fromCharCode(65+i):id)+'/'+k.sup/100+'%');
     if(id==='yayu'){tail=k.sup/100;tEnd=g.t;cleared=visited.size-3}
   }
   check.equal(k.sup,sup);
   if(!k.done)check.ok(!k.paid&&!g.result)
 }
 console.log(cls,name,'战斗种子',g.seed,history.join(' '),'状态',g.result||g.state,
   '尾王时镇压',tail,'补组',visited.size-3-cleared,'补怪秒',Math.round(g.t-tEnd),'补怪战外步行',Math.round(extra),
   '计时秒',Math.round(ksTime(g)),'倒地',k.deaths,'穿过宫心',cross);
 check.equal(g.result,'win');
 check.deepEqual(q.runLog.map(a=>a.zone),expected);
 check.ok(k.done&&k.paid&&k.saved&&k.sup===KS_NEED&&k.res.inTime);
 if(name==='skip')check.ok(cross&&tail<KS_NEED/100&&khMode(g)===2,'跳怪后尚需补分');
 else check.ok(tail>=80&&tail<=100,'正常路线尾王时镇压应达 80% 至 100%');
 if(name==='north')check.ok(!cross,'北廊可绕过宫心');
 else if(name!=='skip')check.ok(visited.size-3-cleared<=1,'常见直点三王不应大范围补怪')
}
const chosen=process.argv[2];
for(const [name,plan] of Object.entries(plans)){
 if(chosen&&chosen!==name)continue;
 for(const cls of (name==='skip'||name==='north'?['mage']:['mage','warrior'])){
   const args=JSON.stringify([cls,name,plan,Number(process.argv[3]||0)]);
   run(new Function('('+walk+')(...'+args+')'),{timeout:240000})
 }
}

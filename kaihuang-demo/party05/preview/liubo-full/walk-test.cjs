'use strict';
// node preview/liubo-full/walk-test.cjs [kui|daxie|skip] [0|12|24|36]
// 全程只点怪、点地和切模式。先等指定起步潮位，途中不等潮，不移坐标、不模拟击杀。
const run=require('./engine.cjs');
const plans={
 kui:[7,12,15],
 daxie:[12,7,15],
 // 从龟背礁西侧上鼓台，两王前后都游到鲲背上，再点选鲲主动出手。
 skip:[[250,656],[188,606],[179,545],[246,451],7,[492,282],[788,269],[1002,262],[1180,253],
   [1122,535],[1103,693],[1162,789],12,[1103,693],[1122,535],[1180,253],15]
};
function walk(cls,name,plan,delay){
 const g=start(cls),q=g.tw,k=g.ks,p=g.player,kun=q.packs[q.bossGroups[15]][0];
 const expected=plan.filter(Number.isInteger),seen=new Set(),trace=[],extra=[],crossed=[];
 let j=0,next=0,sup=0,tail=null,end=0,distance=0;
 step(Math.round(delay/TICK));
 check.ok(khMode(g)===1&&!g.pull&&!k.go);
 while(g.state==='play'&&g.t<800){
   if(!g.pull&&p.alive&&!q.destination&&!q.aim&&!p.cast&&!jadePendingShot(g)&&g.t>=next){
     const goal=plan[j];
     if(typeof goal==='number'){
       const i=q.bossGroups[goal];
       if(q.beaten[i])j++;
       else{xiongTarget(q.packs[i][0]);next=g.t+.6}
     }else if(goal){
       const dest=unproj(...xiongXY(...goal));
       if(dist(p,dest)<18){
         if(goal[0]===seaSites.kun[0]){
           check.ok(kun.alive&&!kun.combat&&dist(p,kun)<18&&kun.hp===kun.hpMax);
           crossed.push(q.runLog.length);
           check.equal(xiongCanPull(g,kun),q.runLog.length===2)
         }
         j++
       }else{xiongWalkTo(g,...plane(dest));next=g.t+.4}
     }else if(khMode(g)===1)khSetMode(2)
   }
   const before=plane(p),pulled=g.pull;
   step();twContext(g);
   check.ok(twFind(g,...plane(p))>=0&&twFree(g,...before,...plane(p)),'脚点穿过障碍');
   if(tail!=null&&!pulled)distance+=dist(p,unproj(...before));
   for(const [i,done] of q.beaten.entries())if(done&&!seen.has(i)){
     seen.add(i);
     const [,,,value,id]=groups[i];sup=Math.min(KS_NEED,sup+value);
     trace.push((value?String.fromCharCode(65+i):id)+'/'+k.sup/100+'%');
     if(tail!=null)extra.push(i);
     if(id==='kun'){tail=k.sup/100;end=g.t}
   }
   check.equal(k.sup,sup);
   if(!k.done)check.ok(!k.paid&&!g.result,'提前结算')
 }
 console.log(cls,name,'起步',delay,'种子',g.seed,trace.join(' '),'尾王镇压',tail,'潮位',liuboTide(end).toFixed(2),
   '补组',extra.length,'补怪秒',Math.round(g.t-end),'补怪战外步行',Math.round(distance),
   '计时秒',Math.round(ksTime(g)),'倒地',k.deaths,'到鲲背时已击败',crossed,'结果',g.result||g.state);
 check.deepEqual(q.runLog.map(a=>a.zone),expected);
 check.ok(g.result==='win'&&k.done&&k.paid&&k.saved&&k.sup===KS_NEED&&!g.pull&&k.res.inTime);
 if(name==='skip'){
   check.deepEqual(crossed,[1,2]);
   check.ok(tail===0&&khMode(g)===2&&distance>0,'零镇压主动开鲲，尾王后全自动补齐');
   // 四群共 82%。低潮时沉船舱东游的旋龟有时比珊瑚北缘的驻守更近，均可再补一群。
   check.deepEqual(extra.slice(0,4).sort((a,b)=>a-b),[13,14,15,16]);
   check.ok(extra.length===5&&[2,17].includes(extra[4]),'蓝渊外缘后应在附近补满')
 }else check.ok(tail>=78&&extra.length<=1,'直点三王时应满镇压或只需补一群')
}
const [chosen,phase]=process.argv.slice(2);
if(chosen&&!Object.hasOwn(plans,chosen)||phase!==undefined&&![0,12,24,36].includes(Number(phase)))throw Error('请指定 kui、daxie 或 skip，可选 0、12、24、36 秒起步');
for(const [name,plan] of Object.entries(plans))if(!chosen||name===chosen){
 for(const delay of phase===undefined?[0,24]:[Number(phase)])for(const cls of name==='skip'?['mage']:['mage','warrior']){
   const args=JSON.stringify([cls,name,plan,delay]);
   run(new Function('('+walk+')(...'+args+')'),{timeout:240000})
 }
}

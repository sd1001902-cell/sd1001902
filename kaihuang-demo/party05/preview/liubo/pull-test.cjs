'use strict';
// node preview/liubo/pull-test.cjs。只发出点地、点怪与控制模式指令，不改坐标、仇恨或血量。
const run=require('./engine.cjs');
run(function coast(){
 const g=start('mage'),q=g.tw,p=g.player;
 const patrols=q.packs.flat().filter(e=>e.xgPath);
 check.equal(patrols.length,6);
 const dock=q.packs[4].filter(e=>e.mob==='lb_chi');
 check.equal(dock.length,2);
 for(const e of dock)check.ok(xiongWet(...xiongUV(...plane(e)),0),'断桅港赤鱬低潮露在干地上');
 const spawn=plane(p);
 let nearest=Infinity;
 for(let i=1;i<=Math.round(48/TICK);i++){
   const positions=patrols.map(plane);
   step();
   for(const [j,e] of patrols.entries()){
     check.ok(twFree(g,...positions[j],...plane(e)),'巡游穿过实心区');
     check.ok(Math.hypot(e.x-e.px,e.y-e.py)<4,'巡游不应瞬移');
   }
   nearest=Math.min(nearest,...q.packs.flat().map(e=>dist(p,e)));
   if(i===Math.round(24/TICK)||i===Math.round(48/TICK)){
     const high=i===Math.round(24/TICK);
     for(const e of patrols)check.ok(dist(e,e.xgPath[high?1:0])<15,'巡游未跟上水线');
   }
 }
 check.ok(nearest>155&&!g.pull&&!q.aim&&!q.destination,'出生点误接战');
 check.deepEqual(plane(p),spawn);
 console.log('完整潮汐往返，两群六只，出生最近敌距',Math.round(nearest));
 khSetMode(2);step();
 check.ok(q.aim,'全自动没有起步选择目标');
 xiongWalkTo(g,...xiongXY(175,519));
 check.ok(q.destination&&!q.aim);
 g.input.mx=-1;step();g.input.mx=0;
 check.ok(!q.aim&&!q.destination&&g.manual,'摇杆未接手');
 khSetMode(0);step();
 const rest=plane(p);step(45);
 check.ok(khMode(g)===0&&!g.pull&&!q.aim);
 check.deepEqual(plane(p),rest);
 console.log('全自动、点地、摇杆、手动接管通过');
});
run(function broadside(){
 for(const join of [false,true]){
   const g=start('mage'),p=g.player,q=g.tw,e=q.packs[0][1],turtle=q.packs[2][1];
   check.equal(e.mob,'lb_jiao');check.equal(turtle.mob,'lb_gui');
   const uv=u=>xiongUV(...plane(u));
   function walk(x,y){
     xiongWalkTo(g,...xiongXY(x,y));
     for(let i=0;q.destination&&i<500;i++)step();
     check.ok(!g.pull&&!q.destination&&dist(p,unproj(...xiongXY(x,y)))<16,'未经接战应能抵达 '+[x,y]);
   }
   // 从南面绕过两组，先到船舷背面，再从东头露出视线。
   walk(175,519);walk(476,495);walk(527,341);
   check.ok(!jadeSight(g,p,e)&&!jadeAllowed(g,p,e));
   check.ok(!liuboFinish(g),'不可提前结算');
   walk(571,244);
   check.ok(jadeSight(g,p,e));
   xiongTarget(e);
   const shot=()=>g.proj.some(a=>a.s===p.id&&a.jadePull===e.id);
   for(let i=0;!shot()&&!g.pull&&i<150;i++)step();
   check.ok(shot()&&!g.pull,'应为实弹起手');
   xiongWalkTo(g,...xiongXY(527,341));
   let joined=false,both=0,hidden=0,hit=false,east=false,regained=false,held=0;
   while(g.t<120&&g.state==='play'&&(!q.beaten[0]||join&&!q.beaten[2])){
     const from=plane(e);
     step();
     check.ok(!g.jadeOpening);
     if(!hit&&e.combat){hit=true;check.ok(e.hp<e.hpMax&&q.destination?.wasFighting)}
     for(const [i,pack] of q.packs.entries())if(i!==0&&(!join||i!==2))
       check.ok(!pack.some(m=>m.combat||!m.alive),'误拉旁组 '+i);
     if(e.alive&&hit){
       check.ok(e.combat&&!e.reset&&e.threat[p.id]>0,'失视丢失仇恨');
       check.ok(twFree(g,...from,...plane(e)),'鲛人追击穿舷');
       if(!jadeSight(g,p,e))hidden++;
       else if(hidden>0)regained=true;
       const [x,y]=uv(e);
       if(x>561&&y>273&&y<307)east=true;
     }
     if(!q.destination&&q.cover){
       held++;
       if(join&&!joined&&regained){
         check.ok(!turtle.combat&&jadeSight(g,p,turtle));
         xiongTarget(turtle);joined=true;
       }
     }
     if(q.packs[0].some(m=>m.alive&&m.combat)&&q.packs[2].some(m=>m.alive&&m.combat))both++;
   }
   check.ok(hit&&regained&&hidden>30&&east,'失视后须真实绕过东端再次看见玩家');
   check.ok(join?both>30:held>75,'单拉时守角，合拉时同时交战');
   check.ok(q.beaten[0]&&q.beaten[2]===join&&!g.pull);
   check.equal(g.ks.deaths,0);
   check.equal(g.ks.sup,join?4000:2000);
   console.log(join?'主动合拉旋龟':'单拉鲛人','失视绕舷',Math.round(hidden*TICK*10)/10,'秒，同时交战',
     Math.round(both*TICK*10)/10,'秒，镇压',g.ks.sup/100,'用时',g.t.toFixed(1),'倒地',g.ks.deaths);
 }
});

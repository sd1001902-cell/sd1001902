'use strict';
// node preview/liubo-full/auto-test.cjs [mage|warrior|controls|pull]
// 固定种子只启动一次全自动，技能与战斗照常执行。手动接管和绕舷另测，均用临时队。
const run=require('./engine.cjs'),chosen=process.argv[2];
if(chosen&&!['mage','warrior','controls','pull'].includes(chosen))throw Error('请指定 mage、warrior、controls 或 pull');
for(const cls of ['mage','warrior'])if(!chosen||chosen===cls){
 for(const pair of [[0,0],[45119,12],[132387,24]]){
   const args=JSON.stringify([cls,...pair]);
   run(new Function('('+automatic+')(...'+args+')'),{timeout:240000})
 }
}
if(!chosen||chosen==='controls'){run(controls);run(intercept)}
if(!chosen||chosen==='pull'){run(broadside);run(leash)}

function automatic(cls,offset,delay){
 const stamp=Date.now()+offset;
 Date.now=()=>stamp;
 const g=start(cls),q=g.tw,p=g.player,k=g.ks,spawn=plane(p);
 check.equal(g.dgId,'liubo');check.ok(jadeSightOn(g));
 check.equal(g.seed,stamp&0xfffffff);check.equal(khMode(g),1);
 check.equal(q.packs.length,21);
 step(Math.round(delay/TICK));
 check.ok(!g.pull&&!q.aim&&!q.destination&&!k.go,'基础自动不能代开');
 check.deepEqual(plane(p),spawn);
 const seen=new Set(),trace=[],bosses=[];
 let last=g.t,walking=0,after=0,tail=null,engagements=0,points=0;
 khSetMode(2);
 while((g.state==='play'||g.state==='wipe'&&q.autoRetryAt)&&g.t<800&&g.t-last<180){
   const pos=plane(p),pulled=g.pull,prior=q.wipes;
   step();
   check.equal(khMode(g),2);
   if(prior!==q.wipes)continue;
   if(!pulled){
     const distance=dist(p,unproj(...pos));
     walking+=distance;
     if(tail!=null)after+=distance;
     if(g.pull)engagements++
   }
   check.ok(twFind(g,...plane(p))>=0&&twFree(g,...pos,...plane(p)),'玩家穿过船舷或礁石');
   for(const [i,done] of q.beaten.entries())if(done&&!seen.has(i)){
     check.ok(q.packs[i].length&&q.packs[i].every(e=>!e.alive),'清组时仍有活怪');
     seen.add(i);last=g.t;
     const [,,,value,id]=groups[i];points=Math.min(KS_NEED,points+value);
     if(!value){bosses.push(id);if(id==='kun')tail=k.sup}
     trace.push((value?String.fromCharCode(65+i):id)+'@'+Math.round(g.t)+'/'+k.sup/100+'%')
   }
   check.equal(k.sup,points,'漏计、提前计分或重复加分');
   if(!k.done)check.ok(!k.paid&&!g.result,'提前结算')
 }
 console.log(cls,'全自动','种子',g.seed,'起步',delay,trace.join(' '),'计时秒',Math.round(ksTime(g)),
   '倒地',k.deaths,'尾王镇压',tail/100,'战外步行',Math.round(walking),'尾王后战外步行',Math.round(after),
   '接战',engagements,'重整',q.wipes||0,'结果',g.result||g.state);
 check.ok(engagements>0&&walking>0);
 check.deepEqual(bosses.slice(0,2).sort(),['daxie','kui']);
 check.ok(bosses.length===3&&bosses[2]==='kun'&&q.runLog.length===3);
 check.ok(g.result==='win'&&!g.pull&&k.done&&k.paid&&k.saved&&k.res.inTime);
 check.ok(k.sup===KS_NEED&&seen.size<groups.length)
}

function controls(){
 for(const cls of ['mage','warrior']){
   const g=start(cls),p=g.player,q=g.tw,spawn=plane(p);
   if(cls==='mage'){
     const patrols=q.packs.flat().filter(e=>e.xgPath),packs=groups.filter(s=>s[3]);
     check.equal(packs.length,18);check.equal(packs.filter(s=>s.patrol).length,6);
     for(const v of [18,20,22])check.equal(packs.filter(s=>s[3]===v*100).length,6);
     check.equal(patrols.length,21);
     const half=Math.round(24/TICK);
     for(let i=1;i<=2*half;i++){
       step();
       for(const e of patrols){
         const x=e.px+SX,y=e.py*KY+SY;
         check.ok(twFree(g,x,y,...plane(e)),'巡游穿过实体');
         check.ok(Math.hypot(e.x-e.px,e.y-e.py)<=72*TICK+.01,'巡游瞬移');
         if(i%half===0)check.ok(dist(e,e.xgPath[i===half?1:0])<15,'巡游未跟上水线')
       }
       check.ok(!g.pull&&!q.aim&&!q.destination&&!g.ks.go,'出生点误接战')
     }
     console.log('18 群分值、六群 21 只完整潮汐往返和出生点通过')
   }
   check.deepEqual(plane(p),spawn);
   const e=jadeBestTarget(g);
   check.ok(e&&xiongCanPull(g,e));
   khSetMode(2);step();check.ok(g.auto&&(q.autoAim||p.cast?.khAuto));
   xiongWalkTo(g,...plane(e));check.ok(q.destination&&!q.aim);
   g.input.mx=-1;step();g.input.mx=0;
   check.ok(!q.aim&&!q.destination&&g.manual,'摇杆未接手');
   khSetMode(0);step();
   const rest=plane(p);step(45);
   check.ok(khMode(g)===0&&!g.pull&&!q.aim);
   check.deepEqual(plane(p),rest);
   xiongTarget(e);check.equal(q.aim,e.id);
   const t=g.t;
   while(!g.pull&&g.t-t<20)step();
   check.ok(g.pull&&!g.auto,'手动点怪接战');
   khSetMode(2);xiongWalkTo(g,...spawn);
   check.ok(q.destination?.wasFighting&&q.cover);
   while(q.destination&&g.t-t<30)step();
   check.ok(!q.destination&&dist(p,unproj(...spawn))<16,'战中后撤');
   const until=q.cover.until;
   check.ok(until-g.t>=3&&Number.isFinite(until));
   while(g.t<until){
     step();
     if(g.t<until)check.ok(g.pull&&q.cover&&!p.dash,'守角期间不可自动突进')
   }
   khSetMode(1);step();
   check.ok(khMode(g)===1&&!q.cover&&!q.destination&&!q.aim);
   console.log(cls,'点地、摇杆、手动点怪、战中后撤和模式切换通过')
 }
 const g=start('mage'),p=g.player,q=g.tw;
 khSetMode(2);
 while(g.t<8&&!p.cast&&!g.pull)step();
 check.ok(p.cast?.khAuto&&!g.pull,'全自动未读条');
 khSetMode(0);
 const rest=plane(p);step(90);
 check.ok(!g.pull&&!p.cast&&!q.aim&&dist(p,unproj(...rest))<1,'切手动须停止自动起手与寻路');
 console.log('法师起手读条切手动通过')
}
function intercept(){
 const g=start('mage'),q=g.tw,p=g.player,b=q.packs[q.bossGroups[12]][0];
 xiongTarget(b);
 while(g.t<20&&!g.pull)step();
 step(2);
 check.ok(g.pull&&!q.aim&&!b.combat&&g.byId[p.target]?.combat,'途中接战不能径直拖怪见王');
 check.ok(!p.mx&&!p.my,'在第一组停下');
 xiongTarget(b);step(2);
 check.ok(g.pull&&q.aim===b.id&&(p.mx||p.my),'战中续点怪可继续往前拉');
 g.input.mx=-1;step();g.input.mx=0;
 check.ok(!q.aim&&!q.destination&&p.mx<0&&q.cover,'摇杆打断二次追击');
 while(g.t<70&&g.pull)step();
 const sup=g.ks.sup,done=q.beaten.slice(),t=g.ks.t0;
 check.ok(!g.pull&&sup>0);khRegroup();step(3);
 check.deepEqual(q.beaten,done);
 check.ok(g.ks.sup===sup&&g.ks.t0===t&&!q.aim&&!q.cover&&!q.track&&!q.destination);
 khSetMode(2);step(3);
 check.ok(q.autoAim&&!q.beaten[g.byId[q.autoAim].twIdx]);
 console.log('途中接战停步、续点合拉、摇杆接管、重整保留击杀与计时通过')
}
function broadside(){
 for(const join of [false,true]){
   const g=start('mage'),p=g.player,q=g.tw,e=q.packs[0][1],turtle=q.packs[2][1];
   check.equal(e.mob,'lb_jiao');check.equal(turtle.mob,'lb_gui');
   function walk(x,y){
     xiongWalkTo(g,...xiongXY(x,y));
     for(let i=0;q.destination&&i<500;i++)step();
     check.ok(!g.pull&&!q.destination&&dist(p,unproj(...xiongXY(x,y)))<16,'未经接战应能抵达 '+[x,y])
   }
   walk(250,656);walk(498,680);walk(752,616);
   check.ok(!jadeSight(g,p,e)&&!jadeAllowed(g,p,e));
   walk(796,519);check.ok(jadeSight(g,p,e));
   xiongTarget(e);
   const shot=()=>g.proj.some(a=>a.s===p.id&&a.jadePull===e.id);
   for(let i=0;!shot()&&!g.pull&&i<150;i++)step();
   check.ok(shot()&&!g.pull,'须为实弹起手');
   xiongWalkTo(g,...xiongXY(752,616));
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
       const [x,y]=xiongUV(...plane(e)),[a,b,w,h]=jadeWalls[0];
       if(x>a+w&&y>b&&y<b+h)east=true
     }
     if(!q.destination&&q.cover){
       held++;
       if(join&&!joined&&regained){
         check.ok(!turtle.combat&&jadeSight(g,p,turtle));
         xiongTarget(turtle);joined=true
       }
     }
     if(q.packs[0].some(m=>m.alive&&m.combat)&&q.packs[2].some(m=>m.alive&&m.combat))both++
   }
   check.ok(hit&&regained&&hidden>30&&east,'失视后须真实绕过东端再次看见玩家');
   check.ok(join?both>30:held>75,'单拉守角，合拉须同时交战');
   check.ok(q.beaten[0]&&q.beaten[2]===join&&!g.pull);
   check.equal(g.ks.deaths,0);check.equal(g.ks.sup,join?4000:2000);
   console.log(join?'主动合拉旋龟':'单拉鲛人','失视绕舷秒',(hidden*TICK).toFixed(1),
     '同时交战秒',(both*TICK).toFixed(1),'镇压',g.ks.sup/100,'用时',g.t.toFixed(1),'倒地',g.ks.deaths)
 }
}
function leash(){
 const g=start('mage'),q=g.tw,patrol=q.packs[1],e=patrol[1];
 for(const pt of [[250,656],[342,669]]){
   xiongWalkTo(g,...xiongXY(...pt));
   while(q.destination&&g.t<20)step();
   check.ok(!q.destination&&!g.pull)
 }
 xiongTarget(e);
 while(!jadePendingShot(g)&&!g.pull&&g.t<30)step();
 check.ok(jadePendingShot(g)&&!g.pull);
 xiongWalkTo(g,...xiongXY(111,806));
 let home,reset=false;
 while(g.t<27){
   const pos=plane(e);
   step();
   check.ok(twFree(g,...pos,...plane(e)),'追击或回位穿过实体');
   if(!home&&e.combat){
     check.ok(e.hp<e.hpMax&&patrol.every(m=>m.combat));
     home={x:e.hx,y:e.hy};check.ok(dist(home,e.xgPath[0])>100)
   }
   if(e.reset){
     reset=true;
     check.ok(home&&!g.pull&&!q.anchors[1]&&!xiongCanPull(g,e))
   }
 }
 check.ok(reset&&!g.pull&&!q.beaten[1]&&!g.ks.sup&&dist(e,home)>100);
 for(const m of patrol)check.ok(m.hp===m.hpMax&&!m.reset&&!m.combat&&dist(m,m.xgPath[1])<45);
 console.log('实弹拉巡游、全队远离、脱战回位、恢复满血跟上新潮位通过')
}

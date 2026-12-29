'use strict';
// node preview/palace/auto-test.cjs [mage|warrior [种子偏移毫秒] | controls | extra]
// 每局独立内存角色。六局标准实测只点一次全自动，不传送、不补血、不改伤害、不代选目标。
const run=require('./engine.cjs');
const which=process.argv[2],ms=process.argv[3];
if(which&&!['controls','extra','mage','warrior'].includes(which))throw Error('职业可填 mage 或 warrior，另有 controls、extra');
function simulate(cls,offset,east=false){
  // ksLaunch 从 Date.now 的低 28 位取种子，单改 Math.random 不能覆盖不同战斗分支。
  const args=JSON.stringify([cls,offset,east]);
  run(new Function('('+journey+')(...'+args+')'),{timeout:240000});
}
if(!which||which==='mage'||which==='warrior'){
  for(const cls of which?[which]:['mage','warrior']){
    for(const offset of ms?[Number(ms)]:[0,45119,132387])simulate(cls,offset)
  }
}
if(!which||which==='controls'){
  run(controls);
  run(intercept);
  run(retarget);
}
if(!which||which==='extra'){
  run(afterTail);
  simulate('mage',0,true);
}

function journey(cls,offset,east){
  const stamp=Date.now()+offset;
  Date.now=()=>stamp;
  const g=start(cls),q=g.tw,p=g.player,k=g.ks;
  check.equal(g.seed,stamp&0xfffffff);
  check.equal(khMode(g),1);
  if(east){
    xiongWalkTo(g,...xiongXY(894,1080));
    while(q.destination&&!g.pull&&g.t<25)step();
    check.ok(!g.pull&&!q.destination&&!k.sup&&rooms[q.where].name==='南浅滩');
    console.log('另测点地走到南浅滩后再开全自动，出发秒',Math.round(g.t))
  }
  khSetMode(2);
  const bosses=[],cleared=new Set(),trace=[];
  let last=0,points=0,distance=0,walking=0,after=0,tail=null,engagements=0;
  const locate=()=>xiongUV(...plane(p)).map(Math.round);
  while((g.state==='play'||g.state==='wipe'&&q.autoRetryAt)&&g.t<900&&g.t-last<180){
    const pos=plane(p),pulled=g.pull,prior=q.wipes;
    step();
    check.equal(khMode(g),2);
    if(prior!==q.wipes)continue;
    const length=Math.hypot(p.x+SX-pos[0],p.y-(pos[1]-SY)/KY);
    distance+=length;
    if(!pulled){
      walking+=length;
      if(tail!=null)after+=length;
      if(g.pull)engagements++
    }
    check.ok(twFind(g,...plane(p))>=0,'脚点越界');
    check.ok(twFree(g,...pos,...plane(p)),'移动穿过障碍 '+locate());
    for(const [i,done] of q.beaten.entries()){
      if(!done||cleared.has(i))continue;
      check.ok(q.packs[i].every(e=>!e.alive),'活怪未清');
      last=g.t;cleared.add(i);
      const [,,,value,id]=groups[i];
      points=Math.min(points+value,KS_NEED);
      if(!value){
        bosses.push(id);
        if(id==='yayu')tail=k.sup
      }
      trace.push((value?String.fromCharCode(65+i):id)+'@'+Math.round(g.t)+'/'+k.sup/100+'%');
    }
    check.equal(k.sup,points,'漏计、提前计分或重复加分');
    if(!k.done)check.ok(!k.paid&&!g.result,'提前结算')
  }
  const seconds=Math.round(ksTime(g));
  console.log(cls,'种子',g.seed,trace.join(' '),'实走秒',Math.round(g.t),'计时秒',seconds,
    '倒地',k.deaths,'尾王',tail==null?'未击败':tail/100+'%','战外步行',Math.round(walking),
    '尾王后战外步行',Math.round(after),'接战',engagements,'结果',g.result||g.state);
  if(!g.result)console.log('停点',locate(),q.aim,q.next,'战中',g.units.filter(e=>e.team===1&&e.combat&&e.alive).map(e=>[e.mob,e.hp]));
  check.ok(distance>walking&&walking>0);
  check.equal(bosses.length,3);
  check.equal(new Set(bosses).size,3);
  check.equal(bosses[2],'yayu');
  check.ok(tail>=KS_NEED*.8&&tail<=KS_NEED,'尾王倒下时镇压未达 80% 至 100%');
  if(east)check.equal(bosses[0],'jiuweihu');
  check.ok(g.result==='win'&&!g.pull&&k.done&&k.paid&&k.saved&&k.res.inTime);
  check.equal(k.sup,KS_NEED);
  check.ok(cleared.size<groups.length,'全自动无需清空全宫');
}

function afterTail(){
  // 只构造三王已倒、零镇压的起点。由药坛开始的一段全部实走，不再指定方向或目标。
  const g=start('mage'),q=g.tw,k=g.ks,p=g.player;
  for(const zone of [12,7,15]){
    const i=q.bossGroups[zone],e=q.packs[i][0];
    for(const u of g.party){u.x=u.px=e.x;u.y=u.py=e.y+80}
    p.target=e.id;engage(g,e,p);check.ok(e.combat);
    kill(g,e,p);step();
    check.ok(q.beaten[i]&&!g.pull&&!k.sup&&!k.done&&!k.paid)
  }
  const t0=g.t;
  const trace=[];
  let distance=0;
  khSetMode(2);
  while(g.state==='play'&&g.t-t0<280){
    const pos=plane(p),pulled=g.pull,sup=k.sup;
    step();
    check.ok(twFree(g,...pos,...plane(p)),'补分穿墙');
    if(!pulled)distance+=Math.hypot(p.x+SX-pos[0],p.y-(pos[1]-SY)/KY);
    if(k.sup>sup)trace.push(k.sup/100)
  }
  console.log('构造三王后0%起点，实际自动补至',trace,'秒',Math.round(g.t-t0),'战外步行',Math.round(distance),'倒地',k.deaths);
  check.ok(k.sup===KS_NEED&&k.paid&&k.saved&&!g.pull&&g.result==='win');
  check.ok(distance>0&&trace.length>1)
}

function intercept(){
  const g=start('mage'),q=g.tw,p=g.player,b=q.packs[q.bossGroups[7]][0];
  xiongTarget(b);
  while(g.t<20&&!g.pull)step();
  step(2);
  check.ok(g.pull&&!q.aim&&!b.combat&&g.byId[p.target]?.combat,'途中接战不能径直拖怪见王');
  check.ok(!p.mx&&!p.my,'在第一组停下');
  xiongTarget(b);step(2);
  check.ok(g.pull&&q.aim===b.id&&(p.mx||p.my),'战中点怪可继续往前拉');
  g.input.mx=-1;step();g.input.mx=0;
  check.ok(!q.aim&&!q.destination&&p.mx<0&&q.cover,'摇杆打断二次追击');
  console.log('远程点王被截停步、续点合拉与摇杆接管通过')
}

function retarget(){
  // 构造巡逻突然回位。此项与不干预的完整通关分开运行。
  const g=start('warrior'),q=g.tw,k=g.ks;
  khSetMode(2);
  let patrol;
  while(g.t<100&&g.state==='play'){
    step();
    const e=g.byId[q.autoAim];
    if(e?.xgPath&&dist(e,{x:e.hx,y:e.hy})>100){patrol=e;break}
  }
  check.ok(patrol,'未遇到移动中的巡逻');
  const before=k.sup,t0=k.t0;
  mobReset(g,patrol);step();
  check.ok(!g.pull&&q.autoAim&&g.byId[q.autoAim].twIdx!==patrol.twIdx,'回位时须改选其他组');
  const t=g.t;
  while(g.t-t<90&&g.state==='play'&&k.sup===before)step();
  check.ok(k.sup>before,'目标回位后自动打下一组');
  // 同原版主动撤回先切基础自动，重整后再由玩家启动。
  const sup=k.sup,done=q.beaten.slice();
  setAuto(false);g.khBasic=true;khRegroup();step(15);
  check.deepEqual(q.beaten,done);
  check.ok(k.t0===t0&&k.sup===sup&&!q.aim&&!q.cover&&!q.track&&!q.destination);
  khSetMode(2);step(3);
  check.ok(q.autoAim&&!q.beaten[g.byId[q.autoAim].twIdx],'重整后须选未清目标');
  console.log('巡逻回位改选、续战、主动重整保留镇压和重新启用自动通过')
}

function controls(){
  for(const cls of ['mage','warrior']){
    const g=start(cls),p=g.player,q=g.tw,pos={x:p.x,y:p.y};
    step(45);
    check.ok(!g.pull&&!q.aim&&!q.destination&&dist(p,pos)<1,'基础自动不可代开');
    const e=jadeBestTarget(g);
    check.ok(e&&xiongCanPull(g,e));
    khSetMode(2);step();
    check.ok(g.auto&&q.autoAim);
    xiongWalkTo(g,...plane(e));
    check.ok(q.destination&&!q.aim);
    g.input.mx=-1;step();g.input.mx=0;
    check.ok(!q.aim&&!q.destination&&g.manual,'摇杆接管');
    khSetMode(0);step();
    const rest={x:p.x,y:p.y};step(45);
    check.ok(khMode(g)===0&&dist(p,rest)<1&&!g.pull,'手动停步');
    xiongTarget(e);
    check.equal(q.aim,e.id);
    while(g.state==='play'&&!g.pull&&g.t<35)step();
    check.ok(g.pull&&!g.auto,'手动点怪接战');
    khSetMode(2);
    xiongWalkTo(g,...plane(pos));
    check.ok(q.destination?.wasFighting&&q.cover);
    const t=g.t;
    while(g.state==='play'&&q.destination&&g.t-t<10)step();
    check.ok(!q.destination&&dist(p,pos)<16,'战中点地后撤');
    const until=q.cover.until;
    check.ok(until-g.t>=3&&Number.isFinite(until));
    while(g.t<until){
      const prior={x:p.x,y:p.y};
      step();
      if(g.t>=until)break;
      check.ok(g.pull&&q.cover&&!p.dash,'掩体等待期间不可自动突进');
      if(!p.ai.dz&&!p.kb)check.ok(dist(p,prior)<1,'只允许离开危险区，不可自动追出')
    }
    khSetMode(1);step();
    check.ok(khMode(g)===1&&!q.cover&&!q.destination&&!q.aim);
    console.log(cls,'基础自动、点地、摇杆、手动点怪、战中后撤与模式切换通过')
  }

  const g=start('mage'),p=g.player,q=g.tw;
  khSetMode(2);
  while(g.t<8&&!p.cast&&!g.pull)step();
  check.ok(p.cast?.khAuto&&!g.pull,'全自动起手应真正开始施法');
  khSetMode(0);
  const rest={x:p.x,y:p.y};
  step(90);
  check.ok(!g.pull&&!p.cast&&!q.aim&&dist(p,rest)<1,'切手动须停止自动起手与寻路');
  console.log('法师起手读条切手动通过')
}

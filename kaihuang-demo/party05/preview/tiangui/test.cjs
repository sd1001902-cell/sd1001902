'use strict';
// node preview/tiangui/test.cjs [--auto | --walk | --packs] [--west] [--snow | --bridge] [--warrior] [--week=0..3]
// 三种实走均从谷口出发，不传送、不改伤害；无参数时另做含人工构造状态的规则检查。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const game=require('../../build.cjs').reference().match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(game,'未找到 05 入口');
const modules=['habitat.js','terrain.js','geometry.js','encounters.js','movement.js','focus.js','swim.js'].map(read).join('\n');
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},
  insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const disk=new Map();
const env={console,check,warrior:process.argv.includes('--warrior'),snow:process.argv.includes('--snow'),bridge:process.argv.includes('--bridge'),west:process.argv.includes('--west'),autoRun:process.argv.includes('--auto'),walk:process.argv.includes('--walk'),selectPacks:process.argv.includes('--packs'),performance:{now:()=>0},setTimeout,clearTimeout,
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
  document:{hidden:true,head:el(),createElement:el,querySelector:el,querySelectorAll(){return []}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){}};
// 跨周同时换随机种子，覆盖三层会出现的四种词缀。
const week=Number(process.argv.find(a=>a.startsWith('--week='))?.slice(7)??0);
check.ok(Number.isInteger(week)&&week>=0&&week<4,'--week 取 0 至 3');
const init=`Date.now=()=>Date.UTC(2026,11,${29+7*week},8);let seed=${371+week};Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);\n`;
const src=game.replace('/* party05-end */',()=>modules+'\n('+exercise.toString()+')();');
new vm.Script('((Math,Number,Date,Set,Array,Object)=>{'+init+src+'\n})(Math,Number,Date,Set,Array,Object)',{filename:'tiangui-engine.js'}).runInNewContext(env,{timeout:180000});

function exercise(){
  loadGame();
  const cls=warrior?'warrior':'mage',ch=newChar('star','zhong',cls,'天柜试行');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);
  {
    ch.eq={weapon:KH_LEGEND[cls]};
    for(const part of KH_WEAVE_PARTS.filter(Boolean))ch.eq[part]='set'+KH_TIERS.at(-1)+'_'+cls+'_'+part;
    khMountGrant(ch,'horse');
  }
  addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  const tally={};
  const events=()=>{
    for(const e of G.ev){
      const key=e.k==='m6still'?e.n:e.k;
      tally[key]=(tally[key]||0)+1
    }
    metaEvents();G.ev.length=0
  };
  const step=()=>{tickG(G);events()};
  const move=e=>{
    for(const u of G.party){u.x=u.px=e.x;u.y=u.py=e.y}
    G.player.target=e.id;
  };
  const start=()=>{
    CH.keystone={dg:'tiangui',lv:3,wk:weekKey(Date.now())};
    check.ok(ksStart());G.auto=false;G.manual=true;G.khBasic=true;
    check.equal(G.ks.limit,720);check.equal(rooms[G.tw.where].zone,2);
    return G;
  };
  // 地图点名、主动选怪和原生全自动分开。后者开启后不再输送任何指令。
  if(walk||autoRun||selectPacks){
    check.equal([walk,autoRun,selectPacks].filter(Boolean).length,1,'请只选一种模式');
    check.ok(!snow||!bridge,'过桥与走雪道分别验收');
    const g=start(),q=g.tw,k=g.ks,p=g.player,order=west?[7,12,15]:[12,7,15];
    // 计划内主动选组。额外碰见的巡逻照常接战和记账，不改变分值。
    const stages=west?[[[2,0],[5,0]],[[6,0],[9,0],[10,0]],[[11,0],[14,0]]]:
      [[[2,0],[3,0]],[[10,0],[8,0],[8,1],[6,0]],[[11,1],[13,0]]];
    const pickGroup=([zone,pack])=>groups.findIndex(s=>rooms[s[0]].zone===zone&&s.pack===pack);
    const wanted=stages.map(part=>part.map(pickGroup));
    khSetMode(2);
    const seen=new Set(),bosses=[],visited=new Set(),progress=[];
    let cmds=0,last=0,via=false,supplements=0;
    while(g.state==='play'&&g.t-last<240&&g.t<900){
      if(!autoRun&&!g.pull&&p.alive&&!p.cast&&!q.aim&&!q.destination){
        const z=order.find(z=>!q.beaten[q.bossGroups[z]]);
        if((snow||bridge)&&bosses.length===1&&!via){
          const [x,y]=tgUV(...plane(p));
          via=(snow?Math.abs(y-702)<58:Math.abs(y-1212)<30)&&Math.abs(x-768)<55;
          if(!via){tgWalkTo(g,...tgXY(768,snow?702:1212));cmds++}
        }
        if(z&&!q.destination){
          const i=selectPacks&&k.sup<KS_NEED?wanted[bosses.length].find(i=>!q.beaten[i]):null;
          const goal=q.packs[i??q.bossGroups[z]].find(e=>tgCanPull(g,e));
          // 退战归位的首领暂不可选，按原时间上限等它归位。其他不可达情况仍立即报错。
          if(goal){tgTarget(goal);g.input.target=goal.id;cmds++}
          else check.ok(q.packs[i??q.bossGroups[z]].some(e=>e.alive&&e.reset),'指定目标不可达 '+z+' / '+i)
        }
      }
      step();twContext(g);
      visited.add(rooms[q.where].zone);
      check.ok(twFind(g,...plane(p))>=0,'主角越界');
      if(g.boss?.mob==='tg_jiufeng')check.ok(tgSummitOpen(q),'提前开九凤');
      if(g.boss?.m6egg)check.ok(g.boss.alive&&!q.beaten[q.bossGroups[15]]&&!k.done,'火茧提前计胜');
      for(const [i,done] of q.beaten.entries())if(done&&!seen.has(i)){
        seen.add(i);last=g.t;
        const r=rooms[groups[i][0]];
        if(TW_BOSS_STAGE[r.zone]){bosses.push(r.zone);progress.push(k.sup/100)}
        else if(bosses.length===3)supplements++;
        console.log(Math.round(g.t),r.name,i,k.sup/100+'%',k.deaths)
      }
    }
    console.log(cls,g.result,g.state,k.aff.map(a=>KS_AFF[a].n).join(' '),'计时',Math.round(ksTime(g)),'倒地',k.deaths,'指令',cmds,'分区',[...visited],
      '三王进度',progress,'尾王后补',supplements,'组','火迹',tally.m6scorch,'九首环顾',tally['九首环顾'],'火茧',tally.m6egg);
    check.ok(g.result==='win'&&k.done&&k.paid&&k.saved&&k.res.time>0&&k.res.sup===KS_NEED,'未结算或未满镇压');
    check.ok(k.res.inTime,'测试队伍超时');
    check.equal(bosses.length,3);check.equal(bosses[2],15);
    check.ok(tally.m6egg>=1&&tally.m6scorch>=1&&tally['九首环顾']>=1);
    check.equal(tally.clear,3);check.equal(tally.ksDone,1);
    check.equal(tgNearbyPack(g),null);
    if(autoRun||selectPacks||walk&&(snow||bridge))check.ok(progress[2]>=80&&progress[2]<=100,'正常路线上九凤破茧时镇压应在 80% 至 100%');
    if(progress[2]<100)check.ok(supplements>0,'尾王后未补怪');
    if(autoRun)check.equal(cmds,0);
    else check.deepEqual(bosses,order);
    if(snow||bridge)check.ok(via&&visited.has(snow?8:9));
    return
  }
  const initial=start(),patrol=initial.units.filter(e=>e.xgPath);
  check.equal(rooms.length,14);check.equal(groups.length,26);
  check.equal(groups.reduce((n,g)=>n+g[3],0),33600);
  let paths=0;
  function route(a,b,label){
    for(const p of [a,b])check.ok(twFind(initial,...p)>=0&&!tgSolid(...p),label+' 脚点不可走');
    const path=tgRoute(...a,...b);
    check.ok(path.length>=2,label+' 不连通');
    for(let i=1;i<path.length;i++)check.ok(twFree(initial,...path[i-1],...path[i]),label+' 绕行穿障');
    paths++
  }
  const targets=rooms.map(r=>r.center).concat(groups.map(s=>s.slice(1,3)));
  for(const r of rooms)for(const [i,p] of targets.entries())route(r.at,p,r.name+' → '+i);
  for(const e of patrol)for(let j=1;j<e.xgPath.length;j++)
    route(plane(e.xgPath[j-1]),plane(e.xgPath[j]),'巡逻组 '+e.twIdx+' 第 '+j+' 段');
  const straight=(a,b)=>twFree(initial,...tgXY(...a),...tgXY(...b));
  check.ok(straight([564,1212],[972,1212]));
  check.ok(!straight([768,1212],[768,702])&&!straight([267,957],[1269,957]));
  check.ok(tgSolid(...tgXY(768,1170))&&tgSolid(...tgXY(768,1255)));
  const turned=new Set();
  for(let t=0;t<60/TICK;t++){
    step();
    check.ok(!initial.pull&&!initial.boss&&!initial.ks.go,'出生点误拉或提前计时');
    for(const e of patrol){
      check.ok(twFind(initial,...plane(e))>=0);
      if(e.xgDirection<0)turned.add(e)
    }
  }
  check.ok(turned.size>0);check.equal(turned.size,patrol.length,'巡逻折返');
  // 自动导航可以被摇杆和点地接手。手动与基础自动都不应自行拉下一组。
  khSetMode(2);step();check.ok(initial.tw.interest);
  initial.input.mx=1;step();check.ok(!initial.tw.interest&&initial.player.mx>0);
  initial.input.mx=0;tgWalkTo(initial,...rooms[0].at);step();check.ok(!initial.tw.interest);
  // 恢复目标即切回手动。多等两秒会走到谷口第一组的警戒范围里。
  for(let t=0;t<2/TICK&&!initial.tw.interest;t++)step();
  check.ok(initial.tw.interest);
  for(const mode of [1,0]){
    khSetMode(mode);const u=initial.player,x=u.x,y=u.y;
    for(let t=0;t<20;t++)step();
    check.ok(!initial.tw.interest&&!initial.pull&&Math.hypot(u.x-x,u.y-y)<1)
  }
  // 同一段海岸双向点地，实走浅、深水和干滩。骑乘选择保留，水中取消移速加成。
  initial.khRide='horse';
  for(const [y,deep] of [[1940,1],[1960,2],[1860,0]]){
    const p=initial.player;
    tgWalkTo(initial,...tgXY(768,y));
    for(let t=0;t<10/TICK&&initial.tw.destination;t++)step();
    check.ok(!initial.pull&&!initial.tw.destination&&!initial.ks.go);
    check.equal(tgDepth(initial,p,p.x,p.y),deep);
    check.equal(khRideSpeed(initial,p),deep?1:1.35);
    check.equal(khMountAvailable(initial),!deep)
  }
  for(let r=0;r<rooms.length;r++){
    initial.tw.where=r;retryStage(initial);
    for(const u of initial.party)check.ok(twFind(initial,...plane(u))>=0,rooms[r].name+' 重整落点');
    step();check.equal(initial.tw.where,r);check.ok(!initial.pull,rooms[r].name+' 重整后立即接战')
  }
  const ix=initial.tw.bossGroups[7],dead=initial.tw.packs[ix][0];
  move(dead);engage(initial,dead,initial.player);step();kill(initial,dead,initial.player);
  for(const p of initial.party)kill(initial,p,null);
  check.equal(initial.state,'wipe');initial.ev.length=0;retryStage(initial);
  check.ok(initial.tw.beaten[ix]&&!initial.tw.packs[ix].length,'同拍团灭复活了已清首领');
  console.log('寻路',paths,'巡逻',turned.size,'名，重整点',rooms.length,'处，水陆、接管和同拍团灭通过');
  // 人工构造进度。两王未齐即使已满镇压也不能用嘲讽、主动技能或近身接战九凤。
  for(const order of [[12,7],[7,12]]){
    const g=start(),k=g.ks,q=g.tw,b=q.bossGroups,first=z=>q.packs[b[z]][0];
    function locked(){
      const e=first(15),hp=e.hp;
      move(e);check.ok(!tgSummitOpen(q)&&!tgCanPull(g,e));
      if(!k.go)check.equal(castSk(g,g.player,CLS[g.player.cls].sk[0],true),'notarget');
      check.ok(ydPullBlocked(g,g.player,e));t2taunt(g,g.player,e,4);engage(g,e,g.player);
      check.equal(dealDmg(g,g.player,e,1e9,{raw:1}),0);
      step();check.equal(e.hp,hp);
      check.ok(!g.pull&&!g.boss&&!e.combat&&!e.m6egg&&!hasBuff(e,'taunt')&&!e.threat[g.player.id]);
    }
    locked();check.equal(k.go,false);
    const boss=first(order[0]);move(boss);engage(g,boss,g.player);step();
    check.ok(g.pull&&boss.combat&&g.boss===boss);
    check.ok(!tgCanPull(g,first(order[1])));
    check.equal(dealDmg(g,g.player,first(order[1]),1e9,{raw:1}),0);
    check.equal(g.tw.arena.id,boss.id);
    kill(g,boss,g.player);step();
    check.ok(q.beaten[b[order[0]]]&&!g.boss&&!g.stage.boss&&!k.done&&!k.paid);
    locked();
    const t0=k.t0,i=groups.findIndex((s,j)=>s[3]&&q.packs[j].length>1),n=q.packs[i].length;
    const e=q.packs[i][0];move(e);engage(g,e,g.player);kill(g,e,g.player);step();
    check.equal(k.sup,0,'整组清完才给镇压');
    for(const u of g.party)kill(g,u,null);
    check.equal(g.state,'wipe');g.ev.length=0;retryStage(g);
    check.equal(k.t0,t0);check.equal(q.packs[i].length,n-1);
    check.ok(!q.packs[b[order[0]]].length,'重整复活了已清首领');
    const fullFirst=order[0]===12;
    if(fullFirst){
      for(const [j,s] of groups.entries())if(s[3]&&k.sup<KS_NEED){
        move(q.packs[j][0]);engage(g,q.packs[j][0],g.player);
        for(const m of q.packs[j])if(m.alive)kill(g,m,g.player);
        step()
      }
      check.equal(k.sup,KS_NEED);check.ok(!k.done);locked()
    }
    const other=first(order[1]);move(other);engage(g,other,g.player);step();kill(g,other,g.player);step();
    const last=first(15);
    check.ok(tgSummitOpen(q)&&tgCanPull(g,last)&&!k.done);
    move(last);engage(g,last,g.player);step();
    check.equal(g.tw.arena.x,0);check.equal(g.tw.arena.y,0);
    kill(g,last,g.player);
    check.ok(last.alive&&last.m6egg&&!q.beaten[b[15]]&&!k.dead[last.ksKey]&&!k.done);
    check.equal(last.m6egg.t,15);
    if(fullFirst){
      // 构造错过首轮破茧窗口，检查重生、下一轮火茧递减和清战前不结算。
      const egg=last.m6egg.hp0;
      m6Egg(g,last.m6egg.t);
      check.ok(last.alive&&!last.m6egg&&last.m6re===1&&!k.done);
      kill(g,last,g.player);check.ok(last.m6egg.hp0<egg);
      const extra=q.packs.find((pack,j)=>groups[j][3]&&pack.some(m=>m.alive));
      for(const m of extra){m.x=m.hx=m.px=last.x+54;m.y=m.hy=m.py=last.y}
      engage(g,extra[0],g.player);check.ok(extra[0].combat);
      kill(g,last,g.player);step();
      check.ok(q.beaten[b[15]]&&g.pull&&!k.done,'拉着旁路怪提前结算');
      for(const m of extra)kill(g,m,g.player);
      step()
    }else{
      g.m6.fire.push({x:last.x,y:last.y,t:40,r:76});g.m6.fireAcc=1;
      const hits=tally.m6scorchHit;
      kill(g,last,g.player);step();
      check.equal(tally.m6scorchHit,hits,'击破火茧后残火伤人');
      check.ok(q.beaten[b[15]]&&!k.done&&!k.paid&&!g.pull&&!g.m6.fire.length);
      check.equal(k.sup,0);
      const elapsed=ksTime(g);step();check.ok(ksTime(g)>elapsed,'补怪时未继续计时');
      // 补怪阶段重整也不会让九凤或已清的前置首领复活。
      retryStage(g);check.ok(!q.packs[b[15]].length&&q.beaten[b[15]]);
      check.equal(k.t0,t0);
      g.t=t0+k.limit+1;
      while(g.state==='play'&&k.sup<KS_NEED){
        const unit=tgNearbyPack(g);
        check.ok(unit&&tgPlan(g)===unit,'未按可走距离选补怪目标');
        const pack=q.packs[unit.twIdx],before=k.sup;
        move(unit);engage(g,unit,g.player);
        for(const m of pack)if(m.alive)kill(g,m,g.player);
        step();check.ok(k.sup>before,'未按整组计分')
      }
    }
    check.ok(k.done&&k.paid&&k.saved&&g.result==='win');
    check.equal(k.res.deaths,5);check.equal(k.res.time,g.t-t0+25);
    check.equal(k.res.inTime,fullFirst);check.equal(k.res.sup,KS_NEED);
    const key={...CH.keystone},count=CH.bag.length;
    retryStage(g);ksPayNow(g);check.equal(CH.bag.length,count);check.deepEqual(CH.keystone,key);
    console.log([...order,15].join(' → '),fullFirst?'先满镇压、火茧重生、脱战结算':'九凤后重整补满、跨时限','解锁、罚时与防重复发奖通过')
  }
}

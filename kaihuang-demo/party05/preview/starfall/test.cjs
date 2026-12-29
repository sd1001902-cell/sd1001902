'use strict';
// node preview/starfall/test.cjs [--auto | --walk] [--west] [--direct] [--bridge | --reroute] [--warrior] [--week=0..3]
// --auto 可加 --branch=3、4、5 指定支路。实走均从广场出发，不传送、不改伤害。
// --walk --west 会点并封过洞。--walk --direct 按所选顺序只点首领，不点并封或沿途怪。
// 无参数时另做含人工构造状态的规则检查。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const game=require('../../build.cjs').reference().match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(game,'未找到 05 入口');
const modules=['habitat.js','terrain.js','geometry.js','encounters.js','movement.js','focus.js'].map(read).join('\n');
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},
  insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const disk=new Map();
const env={console,check,Math:Object.create(Math),warrior:process.argv.includes('--warrior'),bridge:process.argv.includes('--bridge'),
  branch:Number(process.argv.find(a=>a.startsWith('--branch='))?.slice(9)??0),
  direct:process.argv.includes('--direct'),west:process.argv.includes('--west'),autoRun:process.argv.includes('--auto'),walk:process.argv.includes('--walk'),
  reroute:process.argv.includes('--reroute'),performance:{now:()=>0},setTimeout,clearTimeout,
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
  document:{hidden:true,head:el(),createElement:el,querySelector:el,querySelectorAll(){return []}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){}};
// 跨周同时换随机种子，覆盖三层会出现的四种词缀。
const week=Number(process.argv.find(a=>a.startsWith('--week='))?.slice(7)??0);
check.ok(Number.isInteger(week)&&week>=0&&week<4,'--week 取 0 至 3');
const init=`Date.now=()=>Date.UTC(2026,11,${29+7*week},8);let seed=${371+week};Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);\n`;
const src=game.replace('/* party05-end */',()=>modules+'\n('+exercise.toString()+')();');
new vm.Script('((Math,Number)=>{'+init+src+'\n})(Math,Number)',{filename:'starfall-engine.js'}).runInNewContext(env,{timeout:480000});

function exercise(){
  loadGame();
  const cls=warrior?'warrior':'mage',ch=newChar('star','zhong',cls,'星陨试行');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);
  {
    ch.eq={weapon:KH_LEGEND[cls]};
    for(const part of KH_WEAVE_PARTS.filter(Boolean))ch.eq[part]='set'+KH_TIERS.at(-1)+'_'+cls+'_'+part;
    khMountGrant(ch,'horse');
  }
  addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneFiveMap=buildCity=paintLook=()=>{};
  const tally={},cleared=[];
  const events=()=>{
    for(const e of G.ev){
      if(e.k==='clear')cleared.push(e.boss);
      if(e.k==='twBreach')console.log('破壁',e.by,Math.round(G.t));
      const key=e.k==='adds'&&G.byId[e.by]?.mob==='badger'?'apeAdds':e.k;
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
    CH.keystone={dg:'ruins',lv:3,wk:weekKey(Date.now())};
    check.ok(ksStart());G.auto=false;G.manual=true;G.khBasic=true;
    check.equal(G.ks.limit,720);check.equal(rooms[G.tw.where].zone,2);
    return G;
  };
  if(walk||autoRun){
    check.ok(walk!==autoRun,'请只选一种模式');
    check.ok(!direct||walk&&!bridge,'--direct 只用于直接点三位首领');
    check.ok(!reroute||autoRun&&!bridge,'--reroute 用于全自动破墙后改走吊桥');
    const g=start(),q=g.tw,w=q.wall,k=g.ks,p=g.player,order=west?[7,12,15]:[12,7,15];
    const seen=new Set(),bosses=[],visited=new Set(),progress=[];
    let raw=0,tailAt=0;
    // --walk --bridge 逐组点图。东起先绕长阶侧卫，镇压满后直接去下一位首领。
    const chosen=west?[
      [[2,0],[2,1],[5,0],[5,1],[6,1],[6,0]],
      [[8,0],[8,1],[10,0],[10,1],[10,2],[11,0],[11,1]],
      [[13,1],[13,0],[14,1],[14,0]]
    ]:[
      [[2,0],[2,1],[13,0],[13,1],[13,2]],
      [[11,1],[11,0],[10,2],[10,1],[10,0],[8,1],[8,0]],
      [[6,0],[6,1],[14,0],[14,1],[14,3]]
    ];
    const wanted=chosen.map(stage=>stage.map(([z,j])=>groups.findIndex(s=>rooms[s[0]].zone===z&&s.pack===j)));
    let commands=0,last=0,kited=false,crossed=false,sawBridge=false,supplements=0;
    khSetMode(2);
    if(branch)check.ok(autoRun&&tgChooseBranch(g,branch));
    if(bridge)tgCrossing(g,10);
    while(g.state==='play'&&g.t-last<210&&g.t<1000){
      // --auto 单独使用时只开一次全自动。--reroute 额外模拟一次地图中途改道。
      if(reroute&&!g.pull&&w.open&&q.beaten[w.pack]&&q.crossing===9){
        // 近战可能在击杀并封的战斗中冲进过缺口。只检查改路指令之后的过河轨迹。
        tgCrossing(g,10);commands++;crossed=false
      }
      if(walk&&!g.pull&&p.alive&&!p.cast&&!q.aim&&!q.destination){
        const z=order.find(z=>!q.beaten[q.bossGroups[z]]);
        const viaCave=!direct&&west&&z===12&&!bridge&&!w.open;
        const i=bridge&&z&&k.sup<KS_NEED?wanted[bosses.length].find(j=>!q.beaten[j]):null;
        const e=viaCave?g.byId[w.id]:z&&q.packs[i??q.bossGroups[z]].find(m=>m.alive);
        if(e?.alive&&!e.reset){tgTarget(e);g.input.target=e.id;commands++}
      }
      step();twContext(g);
      const [x,y]=tgUV(...plane(p));
      // 只观测两王之间的过河选择。巨像后补怪可能沿另一条路回去。
      if(bosses.length<2&&x>970&&x<1078&&y>=135&&y<=215)sawBridge=true;
      // 插值得到这一拍与墙面的交点。走缺口边缘也应通过，不能只查到墙心的距离。
      const a=(p.px-w.x)*w.nx+(p.py-w.y)*w.ny,b=(p.x-w.x)*w.nx+(p.y-w.y)*w.ny;
      if(a<0&&b>=0){
        const f=a/(a-b),dx=p.px+(p.x-p.px)*f-w.x,dy=p.py+(p.y-p.py)*f-w.y;
        if(Math.abs(dy*w.nx-dx*w.ny)<=w.half*.66){
          check.ok(w.open,'穿过了未开的墙');crossed=true
        }
      }
      visited.add(rooms[q.where].zone);
      check.ok(twFind(g,...plane(p))>=0,'主角越界');
      if(g.boss?.fix?.orbit)kited=true;
      if(g.boss?.mob==='golem')check.ok(tgSummitOpen(q),'提前开巨像');
      for(const [i,done] of q.beaten.entries())if(done&&!seen.has(i)){
        seen.add(i);last=g.t;
        const r=rooms[groups[i][0]];
        raw+=groups[i][3];
        if(TW_BOSS_STAGE[r.zone]){
          bosses.push(r.zone);progress.push(k.sup/100);
          if(r.zone===15)tailAt=ksTime(g)
        }
        else if(bosses.length===3)supplements++;
        console.log(Math.round(g.t),r.name,i,k.sup/100+'%',k.deaths)
      }
    }
    check.equal(k.sup,Math.min(KS_NEED,raw),'整组镇压与清怪记录不符');
    console.log(cls,g.result,g.state,k.aff.map(a=>KS_AFF[a].n).join(' '),'计时',Math.round(ksTime(g)*10)/10,'倒地',k.deaths,
      '指令',commands,'分区',[...visited],'三王进度',progress,'驻防',q.relay,'补怪',supplements,'补时',Math.round((ksTime(g)-tailAt)*10)/10,'墙',w.by||'未破','过桥',sawBridge,
      '追猎',tally.fixate,'啸聚',tally.apeAdds,'冲撞',tally.pcharge,'撞柱',tally.pillar,'震地',tally.soaked,
      '充能',tally.pads,'踩晶',tally.padOk,'扫场',tally.beam,'核心暴露',tally.expose);
    check.ok(g.result==='win'&&k.done&&k.paid&&k.saved&&k.res.time>0,'未结算');
    check.equal(k.res.inTime,k.res.time<=k.limit,'限时标记');
    if(autoRun&&!reroute&&!branch&&!bridge)check.ok(k.res.inTime,'默认全自动超时');
    check.equal(bosses.length,3);check.equal(bosses[2],15);check.equal(k.res.sup,KS_NEED);
    if(branch)check.equal(q.relay,branch);
    if(progress[2]<100)check.ok(supplements>0);
    if(!reroute)check.ok(progress[2]>=80,'沿途镇压不足');
    if(walk)check.deepEqual(bosses,order);else check.equal(commands,reroute?1:0);
    check.deepEqual(cleared,bosses.map(z=>DUNGEON.ruins.stages[TW_BOSS_STAGE[z]].boss));
    check.ok(kited&&tally.fixate>0&&tally.apeAdds===2&&tally.soaked>0&&tally.pcharge>0&&tally.pillar>0);
    check.ok(tally.pads>0&&tally.padOk>0&&tally.beam>0&&tally.expose>0);
    check.equal(tally.ksDone,1);check.equal(tgNearbyPack(g),null);
    if(reroute){
      check.ok(sawBridge&&!crossed&&w.open&&tally.twBreach===1,'破墙后主动改走吊桥失败')
    }else if(bridge){
      check.ok(sawBridge&&!w.open&&!q.beaten[w.pack],'未走吊桥或误开墙')
    }else if(walk&&(!west||direct)){
      check.ok(!crossed&&!w.open&&!sawBridge,'直点三王应保持经观星殿的最短路')
    }else{
      check.ok(!sawBridge&&w.open&&crossed&&tally.twBreach===1,'未通过矿洞缺口');
      if(autoRun)check.equal(w.by,'charge','全自动没有引并封撞开裂墙')
    }
    return
  }
  // 人工构造的边界检查。不改变实走中的伤害、时间、怪群或导航。
  const g=start(),q=g.tw,w=q.wall,k=g.ks,patrol=g.units.filter(e=>e.xgPath);
  check.equal(rooms.length,14);check.equal(groups.length,40);
  check.equal(groups.reduce((n,s)=>n+s[3],0),22800);
  check.equal(g.pads.length,4);
  check.deepEqual(g.pads.map(p=>[p.x,p.y]),DUNGEON.ruins.stages[4].pads);
  check.equal(g.pillars.length,4);check.equal(patrol.length,4);
  const boss=z=>q.packs[q.bossGroups[z]][0],ram=()=>g.byId[w.id];
  const face=d=>({x:w.x+d*w.nx,y:w.y+d*w.ny});
  const westSide=plane(face(-95)),eastSide=plane(face(95));
  const through=()=>twFree(g,...westSide,...eastSide)&&twFree(g,...eastSide,...westSide);
  let paths=0;
  function route(a,b,label){
    const path=tgRoute(...a,...b);
    check.ok(path.length>=2,label+' 不连通');
    for(let j=1;j<path.length;j++)check.ok(twFree(g,...path[j-1],...path[j]),label+' 路线穿障');
    paths++
  }
  function network(){
    const targets=rooms.map(r=>r.center).concat(groups.map(s=>s.slice(1,3)));
    for(const r of rooms)for(const [i,p] of targets.entries())route(r.at,p,r.name+' → '+i);
    for(const e of patrol)route(...e.xgPath.map(plane),'桥面巡逻')
  }
  network();
  const detour=tgPathDistance(westSide,eastSide);
  check.ok(!w.open&&!through()&&detour>2000,'闭墙仍能直通过河');
  check.ok(twFree(g,...tgXY(800,175),...tgXY(1248,175)),'闭墙误挡吊桥');
  check.ok(!twFree(g,...tgXY(1024,175),...tgXY(970,516)),'穿越陨坑');
  const turned=new Set();
  for(let t=0;t<60/TICK;t++){
    step();check.ok(!g.pull&&!g.boss&&!k.go,'出生点误拉或提前起表');
    for(const e of patrol){
      check.ok(twFind(g,...plane(e))>=0);
      if(e.xgDirection<0)turned.add(e)
    }
  }
  check.equal(turned.size,patrol.length,'巡逻折返');
  khSetMode(2);step();check.ok(q.interest);
  g.input.mx=1;step();check.ok(!q.interest&&g.player.mx>0);
  g.input.mx=0;tgWalkTo(g,...rooms[0].at);step();check.ok(!q.interest);
  for(let t=0;t<2/TICK&&!q.interest;t++)step();
  check.ok(q.interest);
  for(const mode of [1,0]){
    khSetMode(mode);const u=g.player,x=u.x,y=u.y;
    for(let t=0;t<20;t++)step();
    check.ok(!q.interest&&!g.pull&&Math.hypot(u.x-x,u.y-y)<1)
  }
  for(let r=0;r<rooms.length;r++){
    q.where=r;retryStage(g);
    for(const u of g.party)check.ok(twFind(g,...plane(u))>=0,rooms[r].name+' 重整落点');
    step();check.equal(q.where,r);check.ok(!g.pull&&!k.go,rooms[r].name+' 重整误开怪')
  }
  function locked(){
    const e=boss(15),hp=e.hp;
    move(e);check.ok(!tgSummitOpen(q)&&!tgCanPull(g,e)&&ydPullBlocked(g,g.player,e));
    t2taunt(g,g.player,e,4);engage(g,e,g.player);
    check.equal(dealDmg(g,g.player,e,1e9,{raw:1}),0);
    step();check.equal(e.hp,hp);
    check.ok(!g.pull&&!g.boss&&!e.combat&&!hasBuff(e,'taunt')&&!e.threat[g.player.id]);
  }
  locked();check.ok(!k.go);
  // 从墙背点并封，不能隔墙伤害、嘲讽、开怪。队友与契兽也不能穿墙。
  move(face(95));
  const target=ram(),hp=target.hp;g.player.target=target.id;
  check.ok(ydPullBlocked(g,g.player,target));t2taunt(g,g.player,target,4);engage(g,target,g.player);
  check.equal(dealDmg(g,g.player,target,1e9,{raw:1}),0);check.equal(target.hp,hp);
  check.ok(!g.pull&&!target.combat&&!hasBuff(target,'taunt'));
  const cross=(a,b)=>{
    const u={...face(b),px:face(a).x,py:face(a).y};
    twClamp(g,u);return (u.x-w.x)*w.nx+(u.y-w.y)*w.ny
  };
  check.ok(cross(-95,95)<0&&cross(95,-95)>0);
  // 并封先死，整组尚未清。倒地重整、引信和原始时间戳均保留。
  move(target);engage(g,target,g.player);step();check.ok(k.go);const t0=k.t0;
  kill(g,target,g.player);step();
  const fuse=w.fuse;check.ok(!w.open&&Math.abs(fuse-g.t-6)<1e-6);
  for(const p of g.party)kill(g,p,null);
  check.equal(g.state,'wipe');g.ev.length=0;retryStage(g);
  check.equal(k.t0,t0);check.equal(w.fuse,fuse);check.equal(q.packs[w.pack].length,2);
  while(g.t<fuse-TICK-.00001)step();
  check.ok(!through()&&!w.open&&k.sup===0);
  for(let i=0;i<2&&!w.open;i++)step();
  check.ok(through()&&w.open&&w.by==='blast'&&Math.abs(w.broke-fuse)<TICK);
  check.ok(cross(-95,95)>90&&cross(95,-95)<-90);
  check.ok(tgPathDistance(westSide,eastSide)<191);
  check.equal(k.sup,0,'开墙赠送了镇压');
  retryStage(g);check.ok(through()&&q.wall.open);network();
  const pack=q.packs[w.pack];move(pack[0]);engage(g,pack[0],g.player);
  for(const e of pack)kill(g,e,g.player);
  step();check.equal(k.sup,800);retryStage(g);check.ok(q.beaten[w.pack]&&k.sup===800);
  console.log('寻路',paths,'巡逻',turned.size,'名，重整点',rooms.length,'处，闭墙绕路',Math.round(detour),'码，误杀后 6 秒炸开');
  // 先开东王。实际施放冲撞，验证四柱坐标、眩晕、易伤和恢复倒计时。
  const bull=boss(12),ape=boss(7),pillar=g.pillars[0];
  const dx=pillar.x-bull.x,dy=pillar.y-bull.y,d=Math.hypot(dx,dy);
  const behind={x:pillar.x+dx/d*56,y:pillar.y+dy/d*56};
  move(behind);engage(g,bull,g.player);
  check.ok(g.boss===bull&&g.tw.arena.id===bull.id&&!tgCanPull(g,ape));
  check.equal(dealDmg(g,g.player,ape,1e9,{raw:1}),0);
  const ab=bull.abil.find(s=>s.a.k==='pcharge');mobAbil(g,bull,ab,g.player,true);
  aimCharge(g,bull,bull.bc);check.equal(bull.bc.pil,0);
  mobCastDone(g,bull,bull.bc);bull.bc=null;
  check.equal(pillar.t,22);check.equal(bull.stun,5);check.equal(bull.vulnK,2);
  kill(g,bull,g.player);step();
  check.ok(q.beaten[q.bossGroups[12]]&&!g.boss&&!k.done&&!k.paid);
  locked();
  retryStage(g);check.ok(!boss(12)&&q.wall.open);
  const next=boss(7);move(next);engage(g,next,g.player);
  kill(g,next,g.player);step();
  const last=boss(15);check.ok(tgSummitOpen(q)&&tgCanPull(g,last)&&!k.done);
  move(last);engage(g,last,g.player);check.equal(q.arena.x,0);check.equal(q.arena.y,0);
  last.hp=last.hpMax*.49;
  mobAbil(g,last,last.abil.find(s=>s.a.k==='pads'),g.player,true);
  check.equal(g.pads.filter(p=>p.on).length,3,'半血后应亮三晶');
  for(const p of g.pads)if(p.on)p.on=TICK/2;
  const blasts=tally.padBoom;
  kill(g,last,g.player);step();
  check.ok(!g.pull&&!k.done&&!k.paid&&q.beaten[q.bossGroups[15]]);
  check.equal(tally.padBoom,blasts,'击败巨像后残留充能仍爆炸');
  check.ok(!g.beam&&!g.pads.some(p=>p.on));
  const elapsed=ksTime(g);step();check.ok(ksTime(g)>elapsed,'补怪未继续计时');
  retryStage(g);check.ok(!boss(15)&&q.wall.open);
  check.ok(g.pads.length===4&&!g.pads.some(p=>p.on),'重整后应保留熄灭的晶座');
  g.t=t0+k.limit+1;
  const clear=(game,i)=>{
    const group=game.tw.packs[i],m=group.find(x=>x.alive);
    move(m);engage(game,m,game.player);check.ok(m.combat);
    for(const e of group)if(e.alive)kill(game,e,game.player);
    step();check.ok(game.tw.beaten[i])
  };
  while(k.sup<KS_NEED){
    const unit=tgNearbyPack(g);
    check.ok(unit&&tgPlan(g)===unit,'巨像后未就近补怪');
    if(k.sup+groups[unit.twIdx][3]>=KS_NEED)break;
    clear(g,unit.twIdx)
  }
  const final=tgNearbyPack(g);move(final);engage(g,final,g.player);
  const side=q.packs.find((arr,i)=>i!==final.twIdx&&groups[i][3]&&arr.some(e=>e.alive));
  for(const m of side){m.x=m.hx=m.px=final.x+14;m.y=m.hy=m.py=final.y}
  engage(g,side[0],g.player);check.ok(side[0].combat);
  for(const e of q.packs[final.twIdx])kill(g,e,g.player);
  step();check.ok(k.sup===KS_NEED&&g.pull&&!k.done,'旁路怪未脱战提前结算');
  for(const e of side)kill(g,e,g.player);
  step();check.ok(k.done&&k.paid&&k.saved&&g.result==='win'&&!k.res.inTime);
  check.equal(k.res.deaths,5);check.equal(k.res.time,g.t-t0+25);
  check.equal(tally.ksDone,1);check.equal(tally.twBreach,1);
  const key={...CH.keystone},count=CH.bag.length;
  retryStage(g);ksPayNow(g);check.equal(CH.bag.length,count);check.deepEqual(CH.keystone,key);
  console.log('四柱命中、巨像锁定、三晶、补怪与超时去重通过');
  // 四局互相独立。驻防只改本局暗河，重整后按原组次与死亡表恢复。
  for(const chosen of [0,3,4,5]){
    const h=start(),t=h.tw;
    const indices=z=>groups.flatMap((s,i)=>rooms[s[0]].zone===z?[i]:[]);
    const river=indices(11),second=river[1],original=t.packs[second][0];
    const observe=()=>{
      check.equal(t.relay,chosen);
      check.equal(t.packs[second].length,chosen===4?4:5);
      for(const i of river)for(const m of t.packs[i]){
        if(m.mob==='shard')check.equal(!!m.def.burst,chosen!==3);
        if(m.mob==='zealot')check.equal(m.abil.some(s=>s.a.k==='frenzy'),chosen!==5)
      }
      check.ok(MOB.shard.burst&&MOB.zealot.abil.some(a=>a.k==='frenzy'))
    };
    check.equal(t.relay,null);check.equal(t.packs[second].length,5);
    if(!chosen){
      move(original);engage(h,original,h.player);
      check.equal(t.relay,0);check.equal(t.packs[second][0],original);
      retryStage(h)
    }else{
      const ids=indices(chosen);
      for(const i of ids){
        check.equal(t.relay,null);clear(h,i)
      }
      check.equal(h.ks.sup,1500);check.equal(tgBranch(h,chosen).reachable,false)
    }
    observe();
    for(const i of indices(chosen===4?3:4))clear(h,i);
    observe();retryStage(h);observe();
    const m=t.packs[second][0];move(m);engage(h,m,h.player);kill(h,m,h.player);
    retryStage(h);check.equal(t.packs[second].length,chosen===4?3:4);
    check.ok(!t.packs[second].some(e=>e.ksKey===m.ksKey));
    console.log('驻防',chosen,'首次锁定、后清不叠加与重整通过')
  }
}

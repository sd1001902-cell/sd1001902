'use strict';
// node preview/tiangui/test.cjs [--auto | --walk [--west]]。只用内存角色与 05 实战引擎，不启动网页或云同步。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const game=read('../../index.html').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(game,'未找到 05 入口');
const modules=['habitat.js','terrain.js','geometry.js','encounters.js','movement.js'].map(read).join('\n');
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},
  insertBefore(){},appendChild(){},replaceChildren(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const disk=new Map();
const env={console,check,warrior:process.argv.includes('--warrior'),snow:process.argv.includes('--snow'),bridge:process.argv.includes('--bridge'),west:process.argv.includes('--west'),autoRun:process.argv.includes('--auto'),walk:process.argv.includes('--walk'),performance:{now:()=>0},setTimeout,clearTimeout,
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},
  Image:class{set src(v){this.naturalWidth=this.naturalHeight=64;this.complete=true;this.onload?.()}},
  document:{hidden:true,head:el(),createElement:el,querySelector:el,querySelectorAll(){return []}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){}};
const init='Date.now=()=>Date.UTC(2026,11,29,8);let seed=371;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);\n';
const src=game.replace('/* party05-end */',()=>modules+'\n('+exercise.toString()+')();');
new vm.Script(init+src,{filename:'tiangui-engine.js'}).runInNewContext(env,{timeout:180000});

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
  const events=()=>{metaEvents();G.ev.length=0};
  const step=()=>{tickG(G);events()};
  const move=e=>{
    for(const u of G.party){u.x=u.px=e.x;u.y=u.py=e.y}
    G.player.target=e.id;
  };
  const start=()=>{
    CH.keystone={dg:'tiangui',lv:3,wk:weekKey(Date.now())};
    check.ok(ksStart());G.auto=false;G.manual=true;G.khBasic=true;
    return G;
  };
  // 地图点名和原生全自动分开。后者从桥中央开始，开启后不再输送任何指令。
  if(walk||autoRun){
    const g=start(),q=g.tw,k=g.ks,p=g.player,order=west?[7,12]:[12,7];
    check.equal(rooms[q.where].zone,9);
    khSetMode(2);
    const seen=new Set(),bosses=[],visited=new Set();
    let cmds=0,last=0,via=false;
    while(g.state==='play'&&g.t-last<200&&g.t<900){
      if(!autoRun&&!g.pull&&p.alive&&!p.cast&&!q.aim&&!q.destination){
        const z=order.find(z=>!q.beaten[q.bossGroups[z]]);
        if((snow||bridge)&&bosses.length===1&&!via){
          const [x,y]=tgUV(...plane(p));
          via=(snow?y<250:Math.abs(y-700)<30)&&Math.abs(x-768)<55;
          if(!via){tgWalkTo(g,...tgXY(768,snow?190:700));cmds++}
        }
        if(z&&!q.destination){
          const goal=q.packs[q.bossGroups[z]][0];
          tgTarget(goal);g.input.target=goal.id;cmds++
        }
      }
      step();twContext(g);
      visited.add(rooms[q.where].zone);
      check.ok(twFind(g,...plane(p))>=0,'主角越界');
      for(const [i,done] of q.beaten.entries())if(done&&!seen.has(i)){
        seen.add(i);last=g.t;
        const r=rooms[groups[i][0]];
        if(TW_BOSS_STAGE[r.zone])bosses.push(r.zone);
        console.log(Math.round(g.t),r.name,i,k.sup/100+'%',k.deaths)
      }
    }
    console.log(cls,g.result,g.state,'计时',Math.round(ksTime(g)),'倒地',k.deaths,'指令',cmds,'分区',[...visited]);
    check.ok(g.result==='win'&&k.done&&k.paid&&k.saved&&k.res.time>0);
    if(autoRun)check.equal(cmds,0);
    else check.deepEqual(bosses,order);
    if(snow||bridge)check.ok(via&&visited.has(snow?8:9));
    return
  }
  const initial=start(),patrol=initial.units.filter(e=>e.xgPath);
  check.equal(rooms.length,6);check.equal(groups.length,11);
  check.equal(groups.reduce((n,g)=>n+g[3],0),10400);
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
  check.ok(straight([564,700],[972,700]));
  check.ok(!straight([768,700],[768,190])&&!straight([267,445],[1269,445]));
  check.ok(tgSolid(...tgXY(768,658))&&tgSolid(...tgXY(768,743)));
  const turned=new Set();
  for(let t=0;t<46/TICK;t++){
    step();
    check.ok(!initial.pull&&!initial.boss&&!initial.ks.go,'出生点误拉或提前计时');
    for(const e of patrol){
      check.ok(twFind(initial,...plane(e))>=0);
      if(e.xgDirection<0)turned.add(e)
    }
  }
  check.ok(turned.size>0);check.equal(turned.size,patrol.length,'巡逻折返');
  for(let r=0;r<rooms.length;r++){
    initial.tw.where=r;retryStage(initial);
    for(const u of initial.party)check.ok(twFind(initial,...plane(u))>=0,rooms[r].name+' 重整落点');
    step();check.equal(initial.tw.where,r);check.ok(!initial.pull,rooms[r].name+' 重整后立即接战')
  }
  console.log('寻路',paths,'巡逻',turned.size,'名，重整点',rooms.length,'处');
  // 构造击杀只验流程。团灭保留已清首领、部分小怪与本趟计时。
  for(const order of [[12,7],[7,12]]){
    const g=start(),k=g.ks,q=g.tw,b=q.bossGroups,first=z=>q.packs[b[z]][0];
    const boss=first(order[0]);move(boss);engage(g,boss,g.player);step();
    check.ok(g.pull&&boss.combat&&g.boss===boss);
    check.ok(!tgCanPull(g,first(order[1])));
    check.equal(dealDmg(g,g.player,first(order[1]),1e9,{raw:1}),0);
    check.equal(g.tw.arena.id,boss.id);
    kill(g,boss,g.player);step();
    check.ok(q.beaten[b[order[0]]]&&!g.boss&&!g.stage.boss&&!k.done&&!k.paid);
    const t0=k.t0,i=groups.findIndex((s,j)=>s[3]&&q.packs[j].length>1),n=q.packs[i].length;
    const e=q.packs[i][0];move(e);engage(g,e,g.player);kill(g,e,g.player);step();
    check.equal(k.sup,0,'整组清完才给镇压');
    for(const u of g.party)kill(g,u,null);
    check.equal(g.state,'wipe');g.ev.length=0;retryStage(g);
    check.equal(k.t0,t0);check.equal(q.packs[i].length,n-1);
    check.ok(!q.packs[b[order[0]]].length,'重整复活了已清首领');
    if(order[0]===12){
      for(const [j,s] of groups.entries())if(s[3]){
        move(q.packs[j][0]);engage(g,q.packs[j][0],g.player);
        for(const m of q.packs[j])if(m.alive)kill(g,m,g.player);
        step()
      }
      check.equal(k.sup,KS_NEED);check.ok(!k.done);
    }else g.t=k.limit+1+t0;
    const last=first(order[1]);move(last);engage(g,last,g.player);step();kill(g,last,g.player);step();
    check.ok(k.done&&k.paid&&k.saved&&g.result==='win');
    check.equal(k.res.deaths,5);check.equal(k.res.inTime,order[0]===12);
    const key={...CH.keystone},count=CH.bag.length;
    retryStage(g);ksPayNow(g);check.equal(CH.bag.length,count);check.deepEqual(CH.keystone,key);
    console.log(order.join(' → '),'重整、镇压',k.sup/100+'%','结算与防重复发奖通过')
  }
}

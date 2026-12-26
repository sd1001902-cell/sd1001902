'use strict';
// node tests/five-map-test.cjs [index.html]。只用内存存档。手动路测缩短击杀，全自动跑完原战斗。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function exercise(){
  loadGame();
  CH=newChar('star','zhong','mage','巡路');
  CH.lv=LV_CAP; CH.qd.q11=1;
  CH.eq={weapon:KH_LEGEND.mage};
  for(const part of KH_WEAVE_PARTS.filter(Boolean)) CH.eq[part]='set'+KH_TIERS.at(-1)+'_mage_'+part;
  SAVE.chars=[CH];SAVE.cur=0;
  const ps=charStats(CH), ids=DG_LIST.filter(id=>!DUNGEON[id].raid);
  check.equal(ids.length,5);
  function runWhile(g,condition,n){
    for(let k=0;k<n && condition();k++)tickG(g);
    check.ok(!condition(),g.dgId+' '+g.stage.n+' 行走超时 '+[g.stageI,g.tw.where,g.tw.front,plane(g.player),plane(g.tank),g.pull,g.five.walk]);
  }
  // 黑水玄宫药光若无人拦截，两秒后换人。六职业按开放等级实打尾王。
  const keep=CH, times=[];
  for(const cls of CLS_LIST){
    CH=newChar('star','zhong',cls,'下玄宫');CH.lv=DUNGEON.xuangong.lv;
    CH.eq=khGuildStarter({c:cls},CH.lv);
    for(const j of [0,botSub(cls,0),1,2])for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)talAdd(CH,t.id);
    const g=G=newDungeon(charStats(CH),'xuangong',207,{auto:true});
    g.five.done=4;setupStage(g,4);
    const b=g.boss;
    const beam=g.m4.beam={e:b.id,x:340,y:-240,by:g.party[3].id,a:{tick:50},acc:0,t:9};
    const old=beam.by;
    m4Beam(g,2.01);check.ok(beam.by&&beam.by!==old,'连续漏药应改派他人');
    g.m4.beam=null;
    runWhile(g,()=>!g.cleared&&!g.result&&g.state!=='wipe',Math.floor(240/TICK));
    times.push(cls+' '+Math.round(g.t)+'秒 '+(g.state==='wipe'?'团灭':'打通'));
  }
  console.log('猰貐',times.join(' · '));CH=keep;
  // 手动与基础自动使用真实上下文按钮。寻路每次停在入口，另点开怪才会接敌。
  const button=text=>{
    slowTick();
    check.equal(HUD.ctxOn?.s,text,G.dgId+' '+G.stage.n+' 按钮 '+HUD.ctxOn?.s);
    HUD.ctxOn.fn()
  };
  const clear=g=>{
    for(const e of g.units)if(e.team===1&&e.alive)kill(g,e,g.player);
    if(g.boss?.m6egg&&g.boss.alive)kill(g,g.boss,g.player);  // 九凤化茧后才可真正击杀。
    dungeonTick(g,TICK);
    check.ok(g.cleared&&!g.pull,[g.dgId,g.stageI,g.pull,g.units.filter(u=>u.alive&&u.team).map(u=>u.mob)])
  };
  for(const id of ids)for(const basic of [false,true]){
    const g=G=newDungeon(ps,id,991,{}),p=g.player,F=g.five,q=g.tw;
    g.khBasic=basic;g.bar=CH.bar;
    check.ok(q&&!g.ks&&!g.big);
    check.equal(rooms.length,11);check.equal(groups.length,5);
    check.deepEqual(groups.map(s=>rooms[s[0]].zone),[2,7,10,12,15]);
    check.equal(twFind(g,...rooms[3].at),-1,'未开门不能绕过前哨');
    const template=JSON.stringify(g.dg.stages);
    for(let i=0;i<5;i++){
      if(i){
        button('自动寻路');
        if(i===1){
          tickG(g);check.ok(F.walk&&!F.order);
          g.input.mx=1;tickG(g);g.input.mx=0;
          check.ok(!F.walk);
          button('自动寻路')
        }
        runWhile(g,()=>F.walk,2200);
        check.equal(q.where,groups[i][0]);
        check.ok(!g.pull&&!F.order&&!g.cleared);
        check.ok(dist(p,unproj(...rooms[q.where].at))<18,'寻路要停在入口');
      }
      const start={x:p.x,y:p.y};
      for(let k=0;k<100;k++)tickG(g);
      check.ok(!g.pull&&!g.cleared&&dist(start,p)<.01&&g.party.every(u=>dist(u,p)<190),id+' 队友未到场或抢开怪');
      check.equal(g.stageI,i);
      const S=g.dg.stages[i],foes=g.units.filter(u=>u.team===1);
      check.deepEqual(foes.map(u=>u.mob),S.mobs.map(row=>row[0]));
      check.ok(foes.every(e=>!e.ksKey&&!e.twGuard&&!e.twHigh&&twFind(g,...plane(e))>=0));
      check.equal(g.boss?.mob,S.boss);
      if(i===1){
        // 沿路返回，场地不会重新刷怪。折返后指向同一个首领。
        const first=g.boss;
        for(let k=0;k<400&&q.where===q.front;k++){
          const to=twStep(g,...plane(p),...rooms[q.front-1].at);
          const t=unproj(to.tx,to.ty),len=dist(t,p)||1;
          g.input.mx=(t.x-p.x)/len;g.input.my=(t.y-p.y)/len;tickG(g)
        }
        g.input.mx=g.input.my=0;
        check.ok(q.where<q.front&&!g.pull,'未接敌允许回访');
        button('自动寻路');runWhile(g,()=>F.walk,640);check.equal(g.boss,first)
      }
      const pos={x:p.x,y:p.y};
      button('坦克开怪');check.ok(F.order);
      runWhile(g,()=>!g.pull,400);
      check.ok(!F.order&&dist(p,pos)<.01,'开怪时输出留在原地');
      if(i===1){
        // 强制位移不应把场内成员带回桥上。
        const floor=q.floor,origin=unproj(...twPackPoint(g,i));
        p.px=origin.x;p.py=origin.y;p.x=origin.x;p.y=origin.y+900;
        clampB(g,p);check.ok(twIn(floor,...plane(p)));
        for(const u of g.party)kill(g,u,g.boss);
        check.equal(g.state,'wipe');retryStage(g);
        check.equal(g.stageI,i);check.equal(F.done,i);
        check.ok(g.boss.alive&&!g.pull&&!F.walk&&!F.order);
        check.equal(g.boss.hp,g.boss.hpMax);check.ok(g.party.every(u=>u.alive&&u.hp===u.hpMax));
        button('坦克开怪');runWhile(g,()=>!g.pull,400)
      }
      clear(g);check.equal(F.done,i+1);
      if(id==='ruins'&&i===1){
        const xp=CH.xp,kills=CH.dg.badger||0,boxes=CH.khLoot?.length||0;
        khQueueLoot('badger',false);khQueueLoot('badger',false);
        check.equal(CH.dg.badger,kills+1);check.equal(CH.khLoot.length,boxes+1);
        check.equal(CH.khLoot.at(-1).first,kills===0);check.equal(CH.xp,xp)
      }
    }
    check.equal(g.result,'win');
    check.equal(g.ev.filter(e=>e.k==='clear').length,5);
    check.equal(JSON.stringify(g.dg.stages),template,'场地平移不能改写掉落用的原关卡表');
  }
  khCheckImport(JSON.parse(khReadDisk()));
  // 每本完整跑过十一分区，不改怪血或伤害，逐拍核对战斗和世界坐标。
  for(const id of ids){
    const g=G=newDungeon(ps,id,991,{auto:true}), F=g.five, clear=[], crossed=[];
    let wipes=0;const path=new Set([0]);
    for(let k=0;k<30*1000 && g.state!=='done';k++){
      const prev=g.stageI,old=g.party.map(u=>({x:u.x,y:u.y}));
      tickG(g);path.add(g.tw.where);
      if(g.state==='wipe'){
        check.equal(F.done,g.stageI);
        check.ok(++wipes<=3,id+' 多次团灭');
        retryStage(g);
      }
      if(prev!==g.stageI){
        check.equal(g.stageI,prev+1);
        check.ok(g.party.every((u,j)=>dist(u,old[j])<20),'进场不能瞬移');
        check.equal(g.ev.filter(e=>e.k==='fiveShift' && e.dy===0).length,1);
        check.ok(!g.ev.some(e=>e.k==='stage'));
        check.equal(F.done,g.stageI);
        crossed.push(g.stageI);
      }
      for(const e of g.ev)if(e.k==='clear')clear.push(e);
      if(k%30===0)check.ok(g.units.every(u=>[u.x,u.y,u.hp].every(Number.isFinite)));
      g.ev.length=0;
    }
    check.equal(g.result,'win',id+' 未通关');
    check.deepEqual(crossed,[1,2,3,4]);
    check.deepEqual([...path],rooms.map((r,i)=>i));
    check.ok(!g.ks&&!g.tw.chain);
    const ks=G=newDungeon(ps,id,991,{ks:{lv:8,trail:[5,10]}});
    check.ok(ks.ks&&ks.tw&&groups.length>5,'切回秘境应重建完整怪组');
    check.deepEqual(clear.map(e=>e.i),[0,1,2,3,4]);
    check.deepEqual(clear.map(e=>e.boss),g.dg.stages.map(s=>s.boss||''));
    check.equal(clear.filter(e=>e.last).length,1);
    check.equal(F.done,F.regions.length);
    console.log(id,'全程',Math.floor(g.t),'秒，重试',wipes,'次');
  }
  for(const id of DG_LIST.filter(id=>DUNGEON[id].raid)){
    const g=newDungeon(ps,id,991,{auto:true,done:[]});
    check.ok(g.big && g.raid && !g.five && !g.tw && !g.auto);
  }
}

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);
let seed=455;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={check:assert,console,Math:math,localStorage,performance:{now:()=>0},
  window:{addEventListener(){}},setInterval(){},document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
new Script(js.replace('/* party05-end */',()=>'('+exercise.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:90000});
console.log('通过 · 五人本十一分区五场战斗、跟随、指令、封门、回访、重试、分装去重、全自动通关与十人本分流');

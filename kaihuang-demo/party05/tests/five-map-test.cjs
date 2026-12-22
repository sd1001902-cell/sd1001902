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
    check.ok(!condition(),g.dgId+' '+g.stage.n+' 行走超时');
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
  // 手动和基础自动待命，指挥坦克开怪时站定。这里使用真实上下文按钮。
  for(const basic of [false,true]){
    const g=G=newDungeon(ps,'ruins',991,{}), p=g.player, F=g.five;
    g.khBasic=basic; g.bar=CH.bar;
    const start=p.y;
    for(let k=0;k<160;k++)tickG(g);
    check.ok(!g.pull && !g.cleared && p.y===start);
    const button=text=>{
      slowTick();
      check.equal(HUD.ctxOn?.s,text);
      HUD.ctxOn.fn();
    };
    button('坦克开怪');
    check.ok(F.order);
    runWhile(g,()=>!g.pull,150);
    check.ok(!F.order && p.y===start);
    const clear=()=>{
      for(const e of g.units) if(e.team===1 && e.alive)kill(g,e,p);
      dungeonTick(g,TICK);
      check.ok(g.cleared && !g.pull);
    };
    clear();
    check.equal(F.done,1);
    button('自动寻路');
    tickG(g);
    check.ok(F.walk && p.y<start);
    g.input.mx=1;tickG(g);g.input.mx=0;
    check.ok(!F.walk);
    // 北侧墙不能从侧面穿过，桥面不能横穿。
    p.x=360;p.y=-355;g.input.my=-1;
    for(let i=0;i<25;i++)tickG(g);
    check.equal(p.y,-400+p.r);
    p.x=0;
    runWhile(g,()=>p.y>-470,30);
    g.input.my=0;g.input.mx=1;
    for(let i=0;i<40;i++)tickG(g);
    check.equal(p.x,F.half-p.r);
    g.input.mx=0;
    // 贴桥栏跑进下一间，左右两侧队员都要跟上，不能在前一区桥口折返。
    g.input.my=-1;
    const party=g.party.slice();
    const worldY=u=>u.y+F.regions[g.stageI].y;
    while(g.stageI===0 && g.t<30){
      const before=party.map(worldY);tickG(g);
      for(const [i,u] of party.entries()) check.ok(Math.abs(worldY(u)-before[i])<12,'过桥时队员跳位');
    }
    check.equal(g.stageI,1);
    runWhile(g,()=>p.y>285,160);
    g.input.my=0;
    for(let k=0;k<90;k++)tickG(g);
    check.ok(!g.pull && p.y<=285 && g.party.every(u=>dist(u,p)<180),'队友未到场或抢开怪');
    const first=g.boss;
    // 接敌之前可原路返回。再走回来仍是同一个守卫。
    g.input.my=1;
    runWhile(g,()=>g.stageI===1,130);
    check.ok(g.cleared && !g.boss && !g.units.some(u=>u.team===1));
    g.input.my=0;
    button('自动寻路');
    runWhile(g,()=>F.walk,170);
    check.equal(g.boss,first);
    button('坦克开怪');
    runWhile(g,()=>!g.pull,150);
    check.equal(g.stageI,1);
    const h=400-p.r;
    // 已交战，强制位移也不能倒退到桥上或绕去后区。
    for(const y of [900,-900]){
      p.y=y;clampB(g,p);check.equal(p.y,Math.sign(y)*h);
    }
    for(const u of g.party)kill(g,u,g.boss);
    check.equal(g.state,'wipe');
    retryStage(g);
    check.equal(g.stageI,1);check.equal(F.done,1);
    check.ok(g.boss.alive && !g.pull && !F.walk && !F.order);
    check.equal(g.boss.hp,g.boss.hpMax);
    check.ok(g.party.every(u=>u.alive && u.hp===u.hpMax));
    button('坦克开怪');runWhile(g,()=>!g.pull,150);
    clear();
    const xp=CH.xp, kills=CH.dg.badger||0, boxes=CH.khLoot?.length||0;
    khQueueLoot('badger',false);
    khQueueLoot('badger',false);
    check.equal(CH.dg.badger,kills+1);check.equal(CH.khLoot.length,boxes+1);
    check.equal(CH.khLoot.at(-1).first,kills===0);check.equal(CH.xp,xp);
    check.equal(F.done,2);
    g.input.my=1; p.x=0;
    runWhile(g,()=>g.stageI===1,200);
    g.input.my=0;
    button('自动寻路');
    runWhile(g,()=>F.walk,430);
    check.equal(g.stageI,2);
    check.equal(g.ev.filter(e=>e.k==='clear' && e.boss==='badger').length,1);
    check.equal(CH.dg.badger,kills+1);
    check.ok(!g.units.some(u=>u.mob==='badger'));
  }
  khCheckImport(JSON.parse(khReadDisk()));
  // 每本完整跑进五区，不改怪血或伤害，逐拍核对战斗和世界坐标。
  for(const id of ids){
    const g=G=newDungeon(ps,id,991,{auto:true}), F=g.five, clear=[], crossed=[];
    let wipes=0;
    for(let k=0;k<30*1000 && g.state!=='done';k++){
      const prev=g.stageI;
      tickG(g);
      if(g.state==='wipe'){
        check.equal(F.done,g.stageI);
        check.ok(++wipes<=3,id+' 多次团灭');
        retryStage(g);
      }
      if(prev!==g.stageI){
        check.equal(g.stageI,prev+1);
        check.ok(g.player.y>570 && g.player.y<601);
        check.equal(g.ev.filter(e=>e.k==='fiveShift' && e.dy===F.gap).length,1);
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
    check.deepEqual(clear.map(e=>e.i),[0,1,2,3,4]);
    check.deepEqual(clear.map(e=>e.boss),g.dg.stages.map(s=>s.boss||''));
    check.equal(clear.filter(e=>e.last).length,1);
    check.equal(F.done,F.regions.length);
    console.log(id,'全程',Math.floor(g.t),'秒，重试',wipes,'次');
  }
  for(const id of DG_LIST.filter(id=>DUNGEON[id].raid)){
    const g=newDungeon(ps,id,991,{auto:true,done:[]});
    check.ok(g.big && g.raid && !g.five && !g.auto);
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
console.log('通过 · 五人本五区连续走图、跟随、指令、封门、回访、重试、分装去重、全自动通关与十人本分流');

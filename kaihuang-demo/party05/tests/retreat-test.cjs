'use strict';
// node tests/retreat-test.cjs [index.html]。临时角色和内存存档，跳过贴图与弹窗绘制。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function run(){
  loadGame();
  const ch=newChar('seal','human','mage','重整');
  ch.lv=LV_CAP;ch.pot=3;ch.bag.push('d1_hands');addChar(ch);
  SND_ON=false;LW=CSSW=640;LH=CSSH=400;
  sceneRaidMap=sceneFiveMap=buildCity=()=>{};
  let options;
  popup=(_,html,buttons)=>{options=buttons;uiShow('pop')};
  const assets=()=>JSON.stringify([CH.raid,CH.dg,CH.gold,CH.bag,CH.eq,CH.khStash,CH.khLoot,CH.pot]);
  function tap(){
    const b=HUD.retreat;
    check.ok(b&&b.w>0&&b.h>0,'缺少放弃按钮');
    for(const box of [HUD.basic,khMeterButton(G),khMeterLayout(G)]){
      check.ok(b.y>=box.y+box.h||b.y+b.h<=box.y||b.x>=box.x+box.w||b.x+b.w<=box.x,
        '放弃按钮覆盖统计或战斗模式');
    }
    options=null;
    onDown({clientX:b.x+b.w/2,clientY:b.y+b.h/2,pointerId:5,preventDefault(){}});
    check.ok(PAUSED&&!live()&&SCREEN==='pop','确认时战斗未暂停');
    check.deepEqual(options.map(b=>b.t),['继续战斗','撤回重整','放弃回城']);
    return options.map(b=>b.fn);
  }
  function fight(){
    const p=G.player,e=G.big?G.bossU[0]:G.units.find(u=>u.team===1);
    G.tick++;G.t+=TICK;
    p.x=e.x;p.y=e.y+40;p.target=e.id;
    engage(G,e,p);dungeonTick(G,TICK);
    if(G.big){
      khRecordsTick(G,CH);crewEvents(G);
      check.equal(G.khFight?.id,e.mob);
    }
    G.ev.length=0;G.t+=15;e.hp=Math.floor(e.hpMax*.36);
    check.ok(khCanRetreat(G));
    return e;
  }
  function testStage(id,i){
    const raid=!!DUNGEON[id].raid;
    if(raid&&i)raidMark(CH,raidBosses(id)[i-1]);
    G=newDungeon(charStats(CH),id,991,{from:raidFrom(CH,id),done:raidWeek(CH).done.slice()});
    const fallen=raid&&G.units.find(u=>u.pk);
    if(fallen){fallen.alive=false;fallen.hp=0}
    if(!raid){G.five.done=i;setupStage(G,i,false)}
    G.ev.length=0;G.bar=CH.bar;hudLayout();afterStage();khBeginControls();uiShow('');
    if(raid)crewRaidBind(G);else setAuto(true);
    check.ok(!khCanRetreat(G),'未开怪不应允许放弃');
    const e=fight(),p=G.player,start=assets(),stage=G.stageI;
    HUD.mapBig=true;check.ok(!khCanRetreat(G));HUD.mapBig=false;
    PEND={t:1};check.ok(!khCanRetreat(G));PEND=null;
    CH.khLoot=[{}];check.ok(!khCanRetreat(G));delete CH.khLoot;
    G.state='ending';check.ok(!khCanRetreat(G));G.state='play';
    const hp=e.hp,time=G.t,mode=khMode(G);
    KEYS.w=1;G.input.press.push(0);G.input.pot=1;
    const cancel=tap();
    check.ok(!KEYS.w&&!G.input.press.length&&!G.input.pot);
    cancel[0]();
    check.ok(live()&&e.combat&&p.target===e.id);
    check.deepEqual([G.t,e.hp,khMode(G),assets()],[time,hp,mode,start]);
    if(raid)check.ok(!CH.khBook[e.mob].retreats);
    // 团本主角倒下后仍可放弃。五人本北冥残留会在重整后立即拖全队进战。
    if(raid){
      p.alive=false;p.hp=0;
      ydPush(G,e,G.tank,200,.3,2);
    }else{
      p.flags.t_cap=1;tal2Init(G,p);
      tal2Do(G,p,'m_abyss',e,1);check.equal(p.t2z.length,1);
    }
    G.zones.push({});G.proj.push({});
    const retry=tap();
    cancel[2]();check.ok(PAUSED&&G&&SCREEN==='pop');
    retry[1]();
    check.ok(live()&&!PEND&&!khCanRetreat(G)&&G.party.every(u=>u.alive&&u.hp===u.hpMax));
    check.ok(!G.zones.length&&!G.proj.length);
    check.equal(G.stageI,stage);check.equal(assets(),start);
    if(raid){
      check.ok(!G.seal&&!G.khDuty&&!G.khFight&&!G.khCrew.target&&!G.khCrew.gain);
      check.ok(!e.combat&&e.hp===e.hpMax);
      check.ok(G.khWipe.retreat&&!JSON.stringify(G.khWipe.rows).includes('18 秒未操作'));
      check.ok(G.party.every(u=>!u.kb));
      if(fallen)check.ok(!fallen.alive,'撤回重整复活了已经清掉的小怪');
      check.equal(CH.khBook[e.mob].retreats,1);
    }else{
      check.equal(G.five.done,i);
      check.ok(!G.pull&&!G.auto&&khMode(G)===1,'全自动撤回后应等待手动开怪');
      check.equal(p.t2z.length,0,'北冥残留');
    }
    for(let j=0;j<120;j++){tickG(G);G.ev.length=0}
    check.ok(!khCanRetreat(G)&&G.state==='play',id+' 第 '+(i+1)+' 战重整后自动拉怪');
    if(raid){
      // 避免复活点附近的活怪立刻把队伍拖回战斗，玩家移动后必须恢复正常警戒。
      const mob=G.units.find(u=>u.pk&&u.alive);
      check.ok(G.khRegrouping&&mob);
      p.x=p.px=mob.x;p.y=p.py=mob.y;
      G.input.mx=1;tickG(G);G.input.mx=0;
      check.ok(!G.khRegrouping&&mob.combat,'移动后仍能穿过警戒区');
      G.ev.length=0;
      tap()[1]();
    }
    fight();
    if(raid)check.ok(!G.khRegrouping,'主动开怪未解除重整保护');
    const leave=tap();
    leave[2]();leave[2]();
    check.ok(!G&&SCREEN==='city'&&!PEND);
    loadGame();
    check.equal(assets(),start,'离开或重进改变了周锁或奖励');
    if(raid){
      const r=CH.khBook[e.mob];
      check.deepEqual([r.tries,r.retreats,r.wipes,r.wins],[2,2,0,0]);
      check.equal(DUNGEON[id].stages[raidFrom(CH,id)].boss,e.mob);
      if(i===0){
        // 再进同一场，原有超时撤退仍在 18 秒触发，不能误记成主动放弃。
        G=newDungeon(charStats(CH),id,991,{done:raidWeek(CH).done.slice()});
        fight();G.t=G.khDuty.last+18.1;G.tick++;
        khDutyTick(G);khRecordsTick(G,CH);
        check.ok(G.state==='wipe'&&G.khWipe.retreat&&JSON.stringify(G.khWipe.rows).includes('18 秒未操作'));
        check.deepEqual([r.tries,r.retreats,r.wipes],[3,3,0]);
      }
    }
  }
  for(const kind of ['field','arena','bg'])check.ok(!khCanRetreat({kind,state:'play',pull:true}));
  // 倒下三个以上、首领还剩四成多血，右边才给「撤退重来」。打满 60 秒熟练加一，不满和挂机撤回的不加
  for(const [secs,down,hp,idle,gain] of [[61,3,.6,0,1],[59,4,.6,0,0],[90,3,.41,0,1],[90,2,.6,0,-1],[90,5,.4,0,-1],[90,3,.6,1,0]]){
    CH.raid=undefined;CH.crewMem={};
    G=newDungeon(charStats(CH),'youdu',991,{done:[]});G.ev.length=0;G.bar=CH.bar;hudLayout();afterStage();khBeginControls();uiShow('');crewRaidBind(G);
    check.ok(!khRaidLost(G));
    const e=fight(),bots=G.party.filter(u=>u.kind==='bot'),xp=()=>bots.map(u=>khCrewLevel(u.khCrewXP?.[e.mob])),old=xp(),mem=JSON.stringify(CH.khRel||0);
    for(const u of bots.slice(0,down)){u.alive=false;u.hp=0}
    e.hp=Math.floor(e.hpMax*hp);G.t=G.khCrew.start+secs;
    check.equal(khRaidLost(G),gain>=0);
    const b=HUD.fall;options=null;
    for(const box of [HUD.map,HUD.buff,...HUD.btn]){
      const x0=box.r?box.x-box.r-5:box.x,y0=box.r?box.y-box.r-5:box.y,x1=box.r?box.x+box.r+5:box.x+box.w,y1=box.r?box.y+box.r+5:box.y+box.h;
      check.ok(b.x>=x1||b.x+b.w<=x0||b.y>=y1||b.y+b.h<=y0,'撤退键压到技能键或小地图');
    }
    if(gain>=0&&!idle){
      onDown({clientX:b.x+9,clientY:b.y+9,pointerId:6,preventDefault(){}});
      check.deepEqual(options.map(o=>o.t),['撤退重来','继续战斗','放弃回城']);
      const book=CH.khBook[e.mob];options[0].fn();
      check.ok(live()&&!khCanRetreat(G)&&G.party.every(u=>u.alive)&&book.retreats&&!book.wipes);
      check.equal(FX.feed.some(f=>f.s.includes('熟练度 +1')),!!gain);
    }else if(idle){G.khDuty.last=G.t-19;G.tick++;khDutyTick(G);crewRaidFinish(G,false)}
    check.deepEqual(xp(),old.map(n=>n+Math.max(0,gain)),secs+' 秒 '+down+' 人');
    check.equal(JSON.stringify(CH.khRel||0),mem,'撤退不结算队友关系');
    uiShow('');PAUSED=false;G=null;
  }
  CH.raid=undefined;delete CH.khBook;delete CH.khReview;CH.crewMem={};
  for(const id of DG_LIST){
    const stages=DUNGEON[id].raid?raidBosses(id):DUNGEON[id].stages;
    for(let i=0;i<stages.length;i++)testStage(id,i);
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 主程序');
const script=new Script(js.replace('/* party05-end */',()=>'('+run.toString()+')();'),{filename:file});
const disk=new Map();
script.runInNewContext({check:assert,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return {}},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}
},{timeout:12000});
console.log('通过 · 三团本 24 首领、五人本 25 区放弃、取消、重整保护、恢复警戒、回城读档、周锁与开荒册');

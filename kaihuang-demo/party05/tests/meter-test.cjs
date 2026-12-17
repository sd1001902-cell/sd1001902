'use strict';
// node tests/meter-test.cjs [index.html]。仅用本地可信构建、临时角色和内存存档。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function run(){
  loadGame();
  const ch=newChar('seal','human','mage','试剑');
  ch.lv=LV_CAP;addChar(ch);
  sfx=metIcon=()=>{};
  const words=[],noop=()=>{},c=new Proxy({
    fillText:t=>words.push(String(t)),createLinearGradient:()=>({addColorStop:noop})
  },{get:(o,k)=>o[k]??noop});
  const draw=()=>{words.length=0;drawMeter(c,G)};
  const tap=b=>{
    check.ok(b,'缺少操作热区');
    check.ok(khMeterTap({x:b.x+b.w/2,y:b.y+b.h/2}));draw();
  };
  const button=(k,v)=>MET.hits.find(h=>h.k===k&&(v===undefined||h.value===v));
  const toggle=()=>tap(HUD.meterToggle);
  function open(dg){
    G=newDungeon(charStats(CH),dg,991,{done:[]});
    G.bar=CH.bar;HUD.mapBig=false;PAUSED=false;
    hudLayout();khStageStart();meterSnap();draw();toggle();
    check.ok(MET.open&&words.includes('全程')&&!words.includes('本段'));
  }
  // 只注入已结算的战斗事件。来源、护盾、失误、名次、明细和点击均由正式逻辑计算。
  function hit(u,v,key){
    u.dmg+=v;G.led.at(u.id,key);ledBook(G,{k:'dmg',s:u.id,v});
  }
  function heal(u,v,ab){
    u.heal+=v;G.led.at(u.id,'pot');ledBook(G,{k:'heal',s:u.id,v});
    ledBook(G,{k:'dmg',t:u.id,v:0,abs:ab,pathAbs:ab});
  }
  const amounts=(u,mode,total,values)=>{
    const r=metRows(G,u,mode);
    check.equal(r.tot,total);
    check.deepEqual(Object.fromEntries(r.rows.map(x=>[x.k,x.v])),values);
  };
  const raw=()=>JSON.stringify([G.t,G.stageT,G.stageI,G.led,G.st,G.input,PAUSED,CH,
    G.party.map(u=>[u.id,u.dmg,u.heal,u.taken,u.mis,u.hp,u.target,crewScore(u,G)])]);
  const reset=()=>{
    const b=button('reset'),before=raw(),view=[MET.det,MET.page,HUD.meter];
    check.ok(b&&words.includes('清零'),'统计未提供清零按钮');
    check.ok(b.x+b.w<=HUD.basic.x||b.x>=HUD.basic.x+HUD.basic.w||
      b.y+b.h<=HUD.basic.y||b.y>=HUD.basic.y+HUD.basic.h,'清零覆盖战斗模式键');
    tap(b);
    check.ok(MET.open&&words.includes('已清零')&&words.includes('本段'));
    check.deepEqual([MET.det,MET.page,HUD.meter],view);
    check.equal(raw(),before,'清零改动了战斗、战报、评价或角色数据');
    for(const u of G.party){
      for(let m=0;m<3;m++)amounts(u,m,0,{});
      for(const k of ['hit','intr','die','gap','pull'])check.equal(khMeterMis(G,u)?.[k]||0,0);
    }
  };
  // 点阵或冲锋占用战场时，旧清零热区不能吞点击。统计照记，按原页和详情恢复。
  for(const width of [640,866]){
    LW=width;LH=400;open('night');
    const u=G.player;
    tap(button('tab',1));tap(button('detail',u.id));reset();
    const segment=MET.segment;
    G.night={};
    let dmg=0;
    for(const kind of ['stone','wolf','coffin','witch','horse','note','king','scale','breath','wing','bell']){
      const before=button('reset'),p={x:before.x+2,y:before.y+2};
      G.night.cast={kind};
      check.ok(!khMeterTap(p));
      draw();
      check.ok(MET.open&&!HUD.meterBox&&!MET.hits.length&&words.includes('待展开'));
      check.ok(!khMeterTap(p));check.equal(MET.det,u.id);
      G.t+=.5;hit(u,7,'pet');dmg+=7;
      G.night.cast=null;
      check.ok(!khMeterTap(p));
      draw();check.ok(HUD.meterBox&&button('reset'));
      check.equal(HUD.meter,1);check.equal(MET.det,u.id);check.equal(MET.segment,segment);
      amounts(u,1,dmg,{pet:dmg});
    }
    G.night.cast={kind:'coffin'};draw();toggle();
    check.ok(!MET.open&&!HUD.meterBox);
    G.night.cast=null;draw();check.ok(!MET.open&&!HUD.meterBox);
    G.night.cast={kind:'witch'};toggle();check.ok(MET.open&&!HUD.meterBox);
    G.night.cast=null;draw();check.ok(MET.open&&HUD.meterBox);
  }
  for(const dg of ['ruins','youdu']){
    LW=640;LH=400;open(dg);
    const u=G.player,bot=G.party.find(x=>x!==u);
    G.t=61;
    hit(u,1300,'pet');heal(u,100,70);u.heal+=11;
    hit(bot,500,'auto');heal(bot,120,30);
    u.mis={hit:4,intr:3,die:2,gap:5,pull:1};
    amounts(u,1,1300,{pet:1300});amounts(u,2,181,{pot:100,tal:70,other:11});
    draw();tap(button('detail',u.id));check.equal(MET.det,u.id);
    reset();
    hit(bot,1,'auto');tap(button('reset'));amounts(bot,1,0,{});
    G.t+=5;
    hit(u,215,'auto');heal(u,31,19);u.heal+=3;u.mis.hit++;
    for(let m=0;m<3;m++)check.equal(khMeterTime(G,m),5);
    amounts(u,0,215,{auto:215});amounts(u,1,215,{auto:215});amounts(u,2,53,{pot:31,tal:19,other:3});
    check.equal(khMeterMis(G,u).hit,1);
    toggle();check.ok(!MET.open&&!button('reset'));toggle();check.ok(MET.open);
    tap(button('tab',1));check.ok(words.includes('215')&&words.includes('43'));
    tap(button('tab',2));check.ok(words.includes('53')&&words.includes('11'));
    tap(button('tab',3));tap(button('detail',u.id));
    check.ok(words.includes('1 次')&&!words.includes('5 次'));
    // 新关重置本关起点，跨关统计仍从最近手动清零算起。
    G.stageT=G.t;khStageStart();meterSnap();draw();toggle();
    G.t+=2;hit(u,80,'auto');
    amounts(u,0,80,{auto:80});amounts(u,1,295,{auto:295});
    check.equal(khMeterTime(G,0),2);check.equal(khMeterTime(G,1),7);
    if(dg==='youdu'){tap(button('page'));check.equal(MET.page,1)}
    reset();
    crewSet(G,bot,botSheet(bot.cls,bot.lv,bot.fac,'新同伴'));bot.joinT=G.t;
    // 换人在同一个单位 id 上发生，第一笔只有护盾吸收，不能继承上个队友的治疗。
    G.t+=3;hit(bot,15,'pet');heal(bot,0,2);
    amounts(bot,2,2,{tal:2});
    heal(bot,7,0);
    amounts(bot,0,15,{pet:15});amounts(bot,1,15,{pet:15});amounts(bot,2,9,{pot:7,tal:2});
    check.equal(khMeterTime(G,2),3);
    // 多次清零只改变浮窗。通关按全程 71 秒、1595 伤害、145 治疗计算。
    let report='';
    popup=(_,html)=>{report=html};showResult();
    check.ok(report.includes('1 分 11 秒')&&report.includes('<u>22</u>')&&report.includes('<u>2</u>'));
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
console.log('通过 · 五人和十人统计清零、来源及吸收、失误、计时、换人、切关、永夜机关避让和原始战报保护');

'use strict';
// node tests/heroic-diary-test.cjs [index.html]。内存角色，模拟开战、团灭和结算事件。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function run(){
  loadGame();
  const ch=newChar('seal','human','mage','试阵');
  ch.lv=LV_CAP;addChar(ch);
  const raids=['youdu','tianqing','night'];
  const labels=[],noop=()=>{},panel={};
  const c=new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??noop});
  let popupTitle,html,actions,modes;
  sceneRaidMap=paintIcons=sfx=noop;
  banner=s=>labels.push(s);
  document.querySelector=s=>s==='#krPanel'?panel:{};
  document.querySelectorAll=s=>s==='#pbody [data-kr-mode]'?modes:[];
  popup=(title,h,buttons)=>{
    popupTitle=title;html=h;actions=buttons;
    modes=['normal','heroic'].map(krMode=>({dataset:{krMode}}));
  };
  function start(dg,heroic){
    G=newDungeon(charStats(CH),dg,793,{heroic,done:[]});
    const boss=G.bossU[0];
    G.t=boss.combatT=2;
    G.ev=[{k:'seal',u:boss.id}];khRecordsTick(G,CH);
    return boss;
  }
  function finish(b,seconds,win){
    G.tick++;G.t+=seconds;G.state=win?'play':'wipe';
    G.ev=[win?{k:'clear',boss:b.mob}:{k:'wipe'}];
    khRecordsTick(G,CH);khRecordsTick(G,CH);
  }
  function mapCheck(heroic){
    labels.length=0;
    raidAfterStage();
    drawRaidMap(c,G,{x:10,y:10,w:96,h:74},false,0);
    drawRaidMap(c,G,{x:10,y:10,w:420,h:260},true,0);
    const prefix=heroic?'英雄 · ':'';
    const start={night:'边境关卡',youdu:'押解狱门',tianqing:'伐木营'}[G.dgId];
    check.ok(labels.includes(prefix+G.dg.n+' · '+start));
    if(start){
      check.ok(labels.includes(prefix+start)&&labels.includes(G.dg.n));
      check.ok(labels.includes((heroic?'英雄':'普通')+'  ·  首领 0/8'));
    }else check.ok(labels.includes(prefix+G.region.n)&&labels.includes(prefix+G.dg.n));
  }
  // 先写一份只有普通记录的旧档。查看英雄空页也不能创建战绩。
  for(const dg of raids){const b=start(dg,false);mapCheck(false);finish(b,20,true)}
  G=null;saveGame();loadGame();
  const old=JSON.stringify(CH.khBook);
  khBook(noop,'youdu');
  check.ok(popupTitle.includes('普通')&&panel.innerHTML.includes('已击杀 1 次'));
  modes[1].onclick();
  check.ok(popupTitle.includes('英雄')&&panel.innerHTML.includes('尚未挑战'));
  check.ok(!CH.khHeroBook);
  for(const dg of raids){
    const b=start(dg,true),id=b.mob;
    mapCheck(true);
    b.hp=b.hpMax*.4;finish(b,27,false);
    const r=CH.khHeroBook[id];
    check.deepEqual([r.tries,r.wipes,r.wins,r.last.count],[1,1,0,1]);
    const wipe=khWipeHTML(G);
    check.ok(wipe.includes('英雄')&&wipe.includes('开荒最低 40.0%'));
    khBook(noop,dg);
    check.ok(popupTitle.includes('英雄')&&html.includes('data-kr-mode="heroic" aria-pressed="true"'));
    check.ok(panel.innerHTML.includes('data-view="last" aria-pressed="true"'));
    modes[0].onclick();
    check.ok(panel.innerHTML.includes('已击杀 1 次')&&popupTitle.includes('普通'));
    modes[1].onclick();actions[0].fn();
    check.ok(popupTitle.includes('英雄'));
    start(dg,true);G.khRetreat='manual';khRaidDiary.retreat(G);khRaidDiary.retreat(G);
    check.deepEqual([r.tries,r.retreats,r.wipes,r.last.count],[2,1,1,1]);
    const first=start(dg,true);G.player.name='首杀';finish(first,50,true);
    check.ok(khClearLine(G,id).includes('首次击杀'));
    finish(start(dg,true),33,true);
    check.ok(khClearLine(G,id).includes('刷新最快'));
    check.deepEqual([r.firstAt,r.tries,r.wins,r.opening,r.fast],[3,4,2,50,33]);
    check.ok(r.roster.some(row=>row[0]==='首杀'));
    check.equal(JSON.stringify(CH.khBook),old);
  }
  G=null;
  const heroic=JSON.stringify(CH.khHeroBook);
  saveGame();loadGame();
  check.equal(JSON.stringify(CH.khHeroBook),heroic);
  check.equal(JSON.stringify(CH.khBook),old);
  finish(start('youdu',false),15,true);
  check.equal(JSON.stringify(CH.khHeroBook),heroic);
  check.equal(CH.khBook[raidBosses('youdu')[0]].fast,15);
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
console.log('通过 · 三团本普通与英雄开荒册独立、首杀、最快、团灭、撤退、读档、切换和地图标识');

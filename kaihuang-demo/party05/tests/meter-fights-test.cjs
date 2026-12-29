'use strict';
// node tests/meter-fights-test.cjs [index.html]。正式战斗与 HUD，内存角色，不读写存档。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function run(){
  loadGame(); KS_ON=true;
  CH=newChar('seal','human','mage','逐场统计');CH.lv=LV_CAP;lvLearn(CH);addChar(CH);
  const words=[],noop=()=>{},ctx=new Proxy({fillText:s=>words.push(s),
    createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
  sfx=paintIcons=metIcon=sceneRaidMap=sceneFiveMap=uiShow=noop;
  const dom={};document.querySelector=k=>dom[k]??={style:{},appendChild:noop};
  document.createElement=()=>({});
  function start(dg,opts){
    G=newDungeon(charStats(CH),dg,991,opts);G.bar=CH.bar;
    LW=640;LH=400;HUD.mapBig=false;hudLayout();khStageStart();meterSnap();
    check.ok(!khMeterFight(G));
    return G.player;
  }
  const draw=()=>{words.length=0;drawMeter(ctx,G)};
  function tap(k,v){
    const b=k==='open'?HUD.meterToggle:MET.hits.find(h=>h.k===k&&(v==null||h.value===v));
    check.ok(b,'热区 '+k+' '+v);
    check.ok(khMeterTap({x:b.x+b.w/2,y:b.y+b.h/2}));draw();
  }
  function shoot(u,e,n){
    // 流波海墟的独立怪组可能隔着船壳。每次攻击前移动到敌人同侧，保留真实视线与伤害检查。
    if(!e.combat||khAtlas(G)){u.x=u.px=e.x;u.y=u.py=e.y;u.target=e.id}
    G.led.at(u.id,'m_bolt');
    const d=u.dmg;
    dealDmg(G,u,e,n,{nocrit:1,khFrom:'m_bolt'});
    check.ok(u.dmg>d,'应实际造成伤害');
    return u.dmg-d;
  }
  const current=(p,total)=>{
    check.equal(khMeterTotal(G,p,0),total);
    const r=metRows(G,p,0);
    check.equal(r.tot,total);
    check.equal(r.rows.reduce((a,b)=>a+b.v,0),total);
  };
  const p=start('liubo',{auto:false,ks:{lv:8,aff:['bifang']}});
  const foes=i=>G.units.filter(e=>e.twIdx===i&&e.alive);
  const e=foes(0)[0];
  G.t=8;
  const d1=shoot(p,e,500);
  current(p,d1);
  check.equal(khMeterFight(G).at,8);
  // 不脱战的第二组属于同一波。击杀最后一个敌人的伤害不能遗漏。
  G.t=12;
  if(!foes(1).length){twSpawn(G,1);G.tw.loaded.add(1)}
  engage(G,foes(1)[0],G.tank);
  check.equal(khMeterFight(G).n,1);
  for(const mob of [...foes(0),...foes(1)])shoot(p,mob,1e9);
  tickG(G);
  const finished=khMeterFight(G),first=p.dmg;
  check.ok(finished.end&&first>d1);
  check.ok(Math.abs(khMeterTime(G,0)-4-TICK)<.001);current(p,first);
  G.t+=55;check.equal(khMeterTime(G,1),G.t);check.ok(khMeterTime(G,0)<5);
  if(!foes(2).length){twSpawn(G,2);G.tw.loaded.add(2)}
  const second=shoot(p,foes(2)[0],350);
  check.equal(khMeterFight(G).n,2);current(p,second);
  check.equal(khMeterTotal(G,p,1),first+second);
  draw();tap('open');check.ok(words.includes('本场'));
  tap('fight',1);current(p,first);check.ok(words.includes('回看'));
  tap('detail',p.id);check.equal(MET.det,p.id);tap('back');
  tap('fight',2);current(p,second);
  G.t+=4;tap('reset');current(p,0);
  const extra=shoot(p,foes(2)[0],450);
  current(p,extra);check.equal(khMeterTotal(G,p,1),extra);
  G.t+=2;retryStage(G);meterSnap();
  check.equal(khMeterFight(G).reason,'撤退');
  current(p,second+extra);check.equal(khMeterTime(G,0),6);
  check.equal(khMeterTotal(G,p,1),extra,'清零只截取本段，封存记录保留全场');
  check.ok(khMeterReport(G).includes('逐场统计 · 2 场'));
  // 十人大地图从起点起一直 pull=true。正式开怪、阵亡及复活，重试时原场次和队友保留。
  const u=start('tianqing',{done:[]});
  const boss=G.bossU[0];check.ok(G.pull);
  const begin=()=>{
    G.t+=12;u.x=boss.x;u.y=boss.y+40;u.target=boss.id;
    engage(G,boss,u);check.ok(boss.combat);dungeonTick(G,TICK);
    current(u,0);
  };
  begin();
  const a=shoot(u,boss,2300),bot=G.party.find(x=>x!==u);
  bot.name='上场<成员>';bot.heal+=500;bot.mis={hit:3};
  ledBook(G,{k:'dmg',t:bot.id,v:0,abs:35,pathAbs:35});
  G.t+=17;
  for(const x of G.party)kill(G,x,boss);
  check.equal(G.state,'wipe');tickG(G);
  const wipe=khMeterFight(G);
  check.equal(wipe.reason,'团灭');check.equal(wipe.view.party.length,10);
  check.ok(wipe.name===boss.name);
  showWipe();
  const html=dom['#pbody'].innerHTML;
  check.ok(html.includes('kh-fight')&&html.includes('上场&lt;成员&gt;')&&html.includes('>535<'));
  check.ok(html.includes('秒伤')&&html.includes('秒疗'));
  const length=khMeterTime(G,0);
  G.t+=20;retryStage(G);G.stageT=G.t;khStageStart();meterSnap();
  current(u,a);check.equal(khMeterTime(G,0),length);
  bot.name='替补';bot.joinT=G.t;
  draw();tap('open');check.ok(words.includes('团灭'));tap('page');check.equal(MET.page,1);
  begin();
  const b=shoot(u,boss,900);current(u,b);check.equal(khMeterTotal(G,u,1),a+b);
  draw();tap('fight',1);current(u,a);check.equal(khMeterTime(G,0),length);
  check.ok(khMeterFight(G).view.byId[bot.id].name==='上场<成员>');
  tap('tab',2);check.equal(metRows(G,bot,2).tot,535);check.equal(khMeterTime(G,2),length);
  tap('tab',3);check.equal(khMeterMis(G,bot).hit,3);
  tap('tab',0);current(u,b);
  tap('tab',2);check.equal(metRows(G,u,2).tot,0);
  tap('tab',1);tap('tab',2);check.equal(khMeterTime(G,2),G.t);
  check.ok(!khMeterReport(G).includes('替补'));
  // 狂暴提前结束当前帧。失误快照也要包含最后的阵亡，不能写回队友评价。
  const bosses=raidBosses('tianqing'),enrageIndex=bosses.findIndex(id=>KH_HEROIC.enrage[id]);
  check.ok(enrageIndex>=0);
  const h=start('tianqing',{done:bosses.slice(0,enrageIndex),from:enrageIndex,heroic:true}),target=G.bossU.find(e=>e.mob===bosses[enrageIndex]);
  check.ok(target,'英雄团本缺少狂暴首领');
  for(const x of G.units)if(x.team===1&&x.pk)x.alive=false;
  G.party.forEach((x,i)=>{x.x=x.px=target.x+(i-5)*16;x.y=x.py=target.y+100+i*4});
  h.target=target.id;engage(G,target,h);check.ok(target.combat,target.mob+' 没有进入战斗');raidMapTick(G,TICK);
  const rage=G.khDuty.rage;
  G.ev.length=0;G.t=rage.start+rage.limit+KH_HEROIC.grace+2;
  tickG(G);check.equal(G.state,'wipe');
  const last=khMeterFight(G);
  check.ok(last.view.party.every(x=>x.mis.die===1));
  check.ok(G.party.every(x=>!x.mis?.die));
  start('ruins',{});check.equal(khMeterReport(G),'');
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
console.log('通过 · 秘境两组连拉、远程首尾击、脱战停表、清零、十人团灭复活、换人、重试及翻页回看');

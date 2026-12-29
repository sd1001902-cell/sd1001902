'use strict';
// 独立引擎中分别触发常规击杀和团灭补记，检查连续重整只判一次橙装。
const run=require('./engine.cjs');
for(const lv of [3,15,20])for(const wipe of [true,false])run(new Function("("+probe+")("+lv+","+wipe+")"),{timeout:180000});
function probe(lv,wipe){
  jadeCharacter('mage');CH.keystone.lv=lv;check.ok(ksStart());const g=G,q=g.tw,k=g.ks,p=g.player;
  const guards=g.units.filter(e=>e.twGuard);
  console.log('头领出现',JSON.stringify(guards.map(e=>({id:e.mob,group:String.fromCharCode(65+e.twIdx),room:rooms[groups[e.twIdx][0]].name}))));
  console.log('各王生命',JSON.stringify(g.units.filter(e=>e.kind==='boss').map(e=>[e.mob,e.hpMax])));
  console.log('总兵力',g.units.filter(e=>e.team===1&&e.kind!=='boss').reduce((n,e)=>n+e.hpMax,0));
  console.log('本趟层数',k.lv,'同帧团灭',wipe);
  check.equal(guards.length,lv<5?0:7);
  const oldRoll=khOrangeRoll,oldClear=khOrangeKsClear,rolls={},calls={};
  khOrangeRoll=function(ch,boss,ks,...rest){rolls[boss]=(rolls[boss]||0)+1;return oldRoll(ch,boss,ks,...rest)};
  khOrangeKsClear=function(ch,g,boss,...rest){calls[boss]=(calls[boss]||0)+1;return oldClear(ch,g,boss,...rest)};
  let missing=0;

  for(const z of [7,12,15]){
    const i=q.bossGroups[z],e=q.packs[i][0];
    for(const u of g.party){u.x=u.px=e.x;u.y=u.py=e.y+80}
    p.target=e.id;engage(g,e,p);step();check.ok(e.combat);
    kill(g,e,p);
    check.ok(!e.alive);
    if(wipe){for(const u of g.party)if(u.alive)kill(g,u,null);check.equal(g.state,'wipe')}
    else twTick(g,TICK);
    metaEvents();
    const clear=g.ev.filter(m=>m.k==='clear'&&m.boss===e.mob).length;g.ev.length=0;
    if(wipe){const show=PEND.fn;PEND=null;let buttons;ksResultPopup=(g,t,b,a)=>buttons=a;show();buttons.find(a=>a.t==='本区重整').fn()}
    khRegroup();step();check.equal(q.packs[i].length,0);
    const ok=clear===1&&k.khOr?.[e.mob]&&q.beaten[i]&&calls[e.mob]===1&&rolls[e.mob]===1;
    if(!ok)missing++;
    console.log(ok?'PASS':'FAIL',lv,wipe?'同帧团灭':'常规',e.mob,'clear',clear,'记账',+!!k.khOr?.[e.mob],'击败',+!!q.beaten[i],'khOrangeKsClear',calls[e.mob]||0,'roll',rolls[e.mob]||0);
  }
  check.equal(missing,0,'漏判或重复记账');
  console.log('三王漏判或重复',missing,'累计罚时',k.deaths*KS_DEATH_S)
}

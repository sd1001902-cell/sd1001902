'use strict';
// node tests/quick-lands-test.cjs index.html。构造各王临界状态，核实一键入口不会改变战况或替玩家处理个人机制。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
function test(){
 const unit=(id,x=250)=>({id,alive:true,x,y:0,r:12,kind:'bot',hp:100,hpMax:100,team:0,role:'dps'});
 const foe=id=>({...unit(id),team:1,kind:'mob',combat:true,spd:38});
 const [p,tank,off,heal,...dps]=Array.from({length:10},(_,i)=>unit(i+1));
 p.kind='player';tank.x=0;off.alive=false;heal.role='heal';
 const g={t:10,heroic:true,player:p,tanks:[tank,off],heals:[heal],party:[p,tank,off,heal,...dps],bounds:{t:'c',r:600}};
 const b=foe(50);b.kind='boss';b.x=0;
 let group,offers;
 function observe(id,data={},plan={}){
   g.bp={id,boss:b,start:0,rounds:1,landPlan:{phase:1,...plan},...data};
   const old=JSON.stringify(g);offers=[];
   group=khQuickLands(g,b,id,o=>offers.push(o));
   assert.equal(old,JSON.stringify(g),id+' 查询不能推进或修改状态');
   for(const o of offers){
     assert(o.token!=null&&(!o.end||o.end>g.t),id);
     assert(o.label.length<=5&&o.hint.length<=6,id);
     if(o.fill)assert(o.fill.players.every(u=>u!==p&&!g.tanks.includes(u)&&u.alive&&u.kind==='bot'),id);
   }
   return offers[0]
 }
 const watchers={
  t_fei: [{purge:{at:12},clean:[]},'guard'],
  t_taowu: [{post:{left:6},link:foe(11)},'focus'],
  t_tuo: [{brood:{team:[foe(12)]}},'focus'],
  t_qiongqi: [{chase:{team:[{...foe(13),huntAt:15}]}},'focus'],
  t_lei: [{wind:{seats:{},islands:[],at:12}},null],
  t_hundun: [{resonance:{at:12}},'guard'],
  t_yong: [{arid:{next:11}},'guard'],
  t_taotie: [{go:{until:12}},'hold'],
  tq_xiqu: [{},'burst'],
  tq_kunpeng: [{shake:{t:2}},'guard'],
  tq_xiangliu: [{song:{lead:foe(14),t:7}},'focus'],
  tq_chen: [{all:[{...foe(15),mob:'tq_chao'},b]},'focus'],
  tq_zhurong: [{used:1},'burst'],
  tq_ge: [{armor:4},'hold'],
  tq_chiyou: [{fog:{by:p,x:0,y:0,t:11},taken:new Set()},'fill'],
  tq_gonggong: [{ph:2,roar:1},'guard']
 };
 assert.equal(Object.keys(watchers).length,16);
 for(const [id,[st,kind]] of Object.entries(watchers)){
   b.vulnK=1.3;b.vulnT=kind==='burst'?8:0;
   const r=observe(id,st);
   if(id==='t_lei')assert(group&&!r);
   else assert.equal(r?.kind,kind,id);
   b.vulnT=0;
   const clock=id.startsWith('tq_')?{sky:{job:{name:TQ_RELAY[id][0],strike:12}}}:{cadence:{job:{at:12}}};
   assert.equal(observe(id,st,clock)?.kind,'guard',id+' 团伤预警')
 }
 const song={lead:foe(71),t:8},head=observe('tq_xiangliu',{song});
 assert(head.urgent&&head.target===song.lead&&head.end===18);
 song.lead.alive=false;assert(!observe('tq_xiangliu',{song}));
 const belly={mob:foe(72),end:25};
 assert(!observe('t_taotie',{belly}));p.belly=belly;
 assert.equal(observe('t_taotie',{belly}).target,belly.mob);p.belly=null;
 const drum={rupture:{r:{mode:'swap'},at:13}};
 dps.slice(0,4).forEach(v=>v.x=0);
 const rescue=observe('t_tuo',{},drum).fill;
 assert(rescue.heal&&rescue.need===4&&rescue.have===3&&rescue.players.includes(heal));
 heal.x=0;
 assert.equal(observe('t_tuo',{},drum).fill.have,5);
 const job={mode:'pair',broken:true,until:14,cover:{waves:1,next:10.7}};
 const cover=observe('tq_gonggong',{}, {sky:{job}});
 assert(cover.end===10.7&&cover.fill.need===3&&cover.fill.r===76);
 assert(Math.abs(cover.stayUntil-11.75)<1e-6,'提示下一震，站位命令保留到第三震');
 const water={wave:{places:{}}},event={start:8,at:12,r:175,need:4,points:[tank],name:'倒灌'};
 assert(!observe('tq_gonggong',water,{event})&&group);
 assert.equal(observe('tq_gonggong',{}, {event}).key,'landRing');
 const iron={duel:{id:p.id}};
 assert(!observe('tq_ge',iron,{event:{...event,skip:p.id}})&&group);
 b.vulnT=5;assert.equal(observe('tq_ge',{}).kind,'burst');
 console.log('幽都狱与天倾墟十六王 · 战术选择、分组、补位、失效目标与玩家职责通过')
}
const env={assert,console,window:{addEventListener(){}},setInterval(){},setTimeout(){},
 document:{querySelectorAll(){return []},querySelector(){return null},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=>';('+test+')()'),env,{timeout:20000});

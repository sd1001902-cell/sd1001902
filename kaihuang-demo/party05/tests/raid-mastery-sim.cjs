'use strict';
// node tests/raid-mastery-sim.cjs index.html 8 t_yong 24 T2 4500
// 独立满状态开怪，不带入其他场的复盘。只统计每次完整结算的队友中招，玩家位由脚本操作。
// repeat 表示同一人上一次和这一次同招都中，doubles 表示同一次施法内同一人中至少两跳。
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const root=path.resolve(__dirname,'..');
const [file='index.html',master='8',boss='t_yong',trials='24',gear='T2',start='4500',crewGear='']=process.argv.slice(2);
// 最后可附加队友配装 T0、T1、T2、T3 或 H3。未指定时用招募原装。
assert(['','T0','T1','T2','T3','H3'].includes(crewGear));
assert(['t_yong','t_hundun','t_taotie'].includes(boss));
assert(Number.isInteger(+master)&&+master>=0&&+master<=12);
assert(Number.isInteger(+trials)&&+trials>0&&Number.isSafeInteger(+start));
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const src=fs.readFileSync(path.join(root,'tests/heroic-gear-sim.cjs'),'utf8');
const suit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function sample(){
 loadGame();const ch=outfit(gear,'mage',0);addChar(ch);socWorld();
 const q={drafts:{},preferred:{},faces:new Map(),heroic:true};
 MEET.roster(q,'youdu',0);MEET.fill(q);
 for(const m of q.B)if(!m.self){
   m.x=.62;
   if(crewGear){
     const profile=khBotProfile(CH,m.id,m.n,m.c,m.r,40);
     const kit={eq:outfit(crewGear,m.c,m.sp).eq,lv:40,log:[],seen:[]};
     if(profile.key)(CH.khCrewGear||={})[profile.key]=kit;
     else profile.p.kit=kit;
   }
 }
 CH.meetStone={'10_0':q.B,pick10:0};
 const order=raidBosses("youdu");
 const xp=+master;
 assert(xp<=(typeof KH_MASTERY_CAP==="undefined"?8:KH_MASTERY_CAP));
 const totals={boss,gear,crewGear,il:charStats(ch).gear.il,xp,runs:+trials,win:0,enrage:0,timed:0,seconds:0,playerDeath:0,botMis:0,shocks:{},recentWipe:{},detail:{}};
 const empty=()=>({resolved:0,any:0,hits:0,repeat:0,multi:0,doubles:0,triples:0});
 const count=(a,k)=>a[k]=(a[k]||0)+1;
 for(let j=0;j<+trials;j++){
   CH.crewMem={}; delete CH.khReview;
   const seed=+start+j;
   const g=newDungeon(charStats(ch),'youdu',seed,{heroic:true,from:0,done:order.slice(0,order.indexOf(boss))});
   assert(meetApply(g));
   const p=g.player,b=g.bossU.find(u=>u.mob===boss);
   for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
   g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45;if(u!==p)u.khCrewXP[boss]=xp;});
   assert(g.party.filter(u=>u!==p&&u.skill===.62&&u.khCrewXP[boss]===xp).length===9);
   if(!j)totals.team=g.party.filter(u=>u!==p).map(u=>[u.name,u.cls,u.tree,u.il]);
   p.target=b.id;g.input.pull=1;
   const marks={},prev={},shocks=[];
   function mark(k,id){if(id!==p.id){const a=marks[k]??={};count(a,id)}}
   function end(k){
    const d=totals.detail[k]??=empty(),curr=marks[k]||{},n=Object.keys(curr).length;
    d.resolved++;if(n)d.any++; if(n>=3)d.multi++;
    for(const id in curr){
     d.hits+=curr[id];
     if(prev[k]?.[id])d.repeat++;
     if(curr[id]>=2)d.doubles++;
     if(curr[id]>=3)d.triples++;
    }
    prev[k]=curr; marks[k]={};
   }
   while(g.t<540&&g.state==='play'&&b.alive){
     if(p.alive&&b.combat){
      botAI(g,p,TICK);
      if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
      g.input.mx=p.mx;g.input.my=p.my;
     }
     tickG(g);
     if(g.ev.length&&g.state==='play'&&b.alive)crewEvents(g);
     for(const e of g.ev){
      switch(e.k){
       case 'khShockWarning':count(totals.shocks,e.reason);shocks.push([+g.t.toFixed(2),e.reason]);break;
       case 'ydGazeHit':mark('gaze',e.t);break;
       case 'ydGazeEnd':end('gaze');break;
       case 'ydScreamHit':mark('scream',e.t);break;
       case 'ydScreamEnd':end('scream');break;
       case 'inhaleHit':mark('inhale',e.t);break;
       case 'inhaleEnd':end('inhale');break;
       case 'danceHit':mark('dance',e.t);mark('beat',e.t);break;
       case 'danceBeat':end('beat');if(e.i===3)end('dance');break;
      }
     }
     g.ev.length=0;
   }
   assert(b.combatT>0&&g.t<540&&p.dmg>0);
   const win=!b.alive,sec=g.t-b.combatT;
   totals.seconds+=sec;totals.playerDeath+=+!p.alive;totals.botMis+=g.party.filter(u=>u!==p).reduce((a,m)=>a+(m.mis?.hit||0),0);
   if(win)totals.win++;
   else if(g.khDuty?.rage?.expired)totals.timed++;
   else if(b.enr)totals.enrage++;
   else if(shocks.length&&g.t-shocks.at(-1)[0]<24)count(totals.recentWipe,shocks.at(-1)[1]);
 }
 totals.seconds=+totals.seconds.toFixed(2);
 console.log(JSON.stringify(totals));
}
const body=js.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill')).replace('/* party05-end */',()=>suit+';globalThis.run='+sample+';');
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={boss,master,trials,gear,start,crewGear,assert,console,Math:math,Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(body,env);
env.run();

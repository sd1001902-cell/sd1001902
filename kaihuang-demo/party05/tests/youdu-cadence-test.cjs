'use strict';
// 从构建产物读取真实调度器，固定时钟和记录伤害出口，不调用跳关或改写伤害计算。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function run(){
 const keys=raidBosses('youdu');
 assert.deepEqual(Object.keys(KH_YD_CADENCE).sort(),keys.slice().sort());
 const check=(id,parts)=>{
   const units=[1,2,3,4,5].map(id=>({id,alive:true,name:'成员'+id}));
   const g={state:'play',opts:{},t:10,heroic:true,player:units[2],party:units,tanks:units.slice(0,2),r3:{},ev:[],yd:{}};
   const b={mob:id,target:1,alive:true},s=g.bp={boss:b,id},c=khRaidSequence(g,[.81,.52,.24],14,26);
   const a=s.landPlan={cadence:c,stats:{combos:0,crush:0}};
   const hits=[];
   units[3].belly=1;units[4].swal=2;
   const step=t=>{g.t=t;khYdComboTick(g,b,s,a,.19,(_,src,u,k,name)=>{assert(k>0&&k<=.95);hits.push({id:u.id,t:g.t,name})})};
   step(11);step(18);
   assert.deepEqual(c.queue,[0,1,2]);
   for(const prop of parts){s[prop]={};step(25);assert(!c.job,prop);delete s[prop]}
   g.khDuty={bolt:{},mob:id};step(26);assert(!c.job);
   g.khDuty.bolt=null;step(27);assert(c.job);
   assert(khYdOrderBlock(g)); assert.equal(c.job.tank.id,1);
   b.target=2;
   if(id==='t_lei'){g.yd.twin={end:32};step(30);assert(c.job.strike>=33.65);g.yd.twin=null}
   for(let i=0;i<=100*30;i++)step(30+i/30);
   assert.equal(a.stats.combos,3);assert.equal(a.stats.crush,3);
   assert.equal(c.queue.length,0);assert(!c.job&&!khYdOrderBlock(g));
   assert(!hits.some(q=>q.id===4||q.id===5));
   const warn=g.ev.filter(o=>o.k==='ydWarning');
   assert.deepEqual(warn.map(o=>o.phase),[1,2,3]);
   const locked=hits.filter(q=>q.name===KH_LAND_BEATS[id][2]);
   assert.deepEqual(locked.map(q=>q.id),[1,2,2]);
   const pulses=hits.filter(q=>q.name===KH_YD_CADENCE[id][0]&&q.id===3);
   assert.equal(pulses.length,3);
   for(let i=0;i<3;i++){
     assert(pulses[i].t<locked[i].t);
     if(i)assert(pulses[i].t-pulses[i-1].t>=25.96);
   }
   assert.equal(khRaidSequence(g,[.81,.52,.24],14,26).queue.length,0);
   g.heroic=false;s.drum={};assert(!khYdOrderBlock(g));
 };
 for(const id of keys)check(id,['drum','wind','dig','go','purge','resonance','scorch',...(id==='t_qiongqi'?['wave']:[])]);
}
const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+run+')()'),env,{timeout:20000});
console.log('通过 · 幽都八王跨阶段排队、恢复间隔、指令互斥、换坦锁定、双首错峰、腹内外隔离');

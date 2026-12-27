'use strict';
// 独立测试角色，记录从入口到八王掉落的每一次尝试。每帧只观察，保留真实路径和重整。
// RAID=tianqing|night KIT=N|H|H2|H3 SEED=45119 PREFIX=/tmp/raid node tests/raid23-audit.cjs index.html --heroic
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const raid=process.env.RAID,kit=process.env.KIT;
assert(['tianqing','night'].includes(raid));assert(['N','H','H2','H3'].includes(kit));
assert(process.env.PREFIX&&process.argv.includes('--heroic'));
process.env.GRADE=({N:'0',H:'0',H2:'1',H3:'2'})[kit];
const folder=__dirname,file=path.join(folder,(raid==='night'?'court':'land')+'-route.cjs');
let read=fs.readFileSync(file,'utf8');
// 只在 VM 内绑定同名的全局对象，加快帧循环，保留原随机数和时间源。
read=read.replace('vm.runInNewContext(body,env);', "vm.runInNewContext('(function(Math,Date,performance){'+body+String.fromCharCode(10)+'})(Math,Date,performance)',env);");
if(kit==='N'){
  const expr=raid==='night'?'grade+(heroic?1:0)':'base+grade-tier+(heroic?1:0)';
  assert(read.includes(expr));read=read.replace(expr,expr.split('+(heroic')[0]);
}
// 延长测试框架的重试上限，关内狂暴和失败条件均不变。
read=read.replace('tries>=4','tries>=12').replace('++tries<=4','++tries<=12').replace('30*8500','30*16000');
const sample=`
  const studyTeam=g.party.map(u=>({id:u.id,name:u.cls,role:roleOf(u),hp:u.hpMax,tank:g.tanks.includes(u),il:u===p?charStats(ch).il:u.il}));
  const watchMap=new Set(g.party.map(u=>u.id));
  const tape=[];
  function record(enc){
    if(!enc)return;
    let hit=tape.at(-1);
    if(!hit||hit.id!==enc.id||hit.start!==enc.start){
      const m=g.bossU.find(b=>b.mob===enc.id);
      hit={id:enc.id,name:m.name,start:enc.start,hp:m.hpMax,rows:[],events:[]};
      tape.push(hit)
    }
    const state=g.bp;
    if(state?.id===enc.id){
      hit.stats={...state.landPlan?.stats};hit.tasks={...state.front,...state.depthStats};
      hit.remaining=rnd(100*state.boss.hp/state.boss.hpMax)
    }
    const main=g.bossU.find(u=>u.mob===enc.id);
    if(main?.alive)hit.remaining=rnd(100*main.hp/main.hpMax);
    const court=g.night?.court;
    if(court?.stats)hit.stats={...court.stats};
    const k=hit.rows.length;
    const r=[rnd(g.t),...g.party.map(u=>u.alive?Math.max(1,Math.round(10000*u.hp/u.hpMax)):0)];
    hit.rows.push(r);
    for(const e of g.ev){
      if(e.k==='t2'&&e.e==='laststand'||e.k==='khOr'&&['dawn','spirit'].includes(e.kind))hit.events.push([k,'protect',e.u,e.e||e.kind]);else if(e.k==='dmg'&&watchMap.has(e.t))hit.events.push([k,'d',e.t,e.n||'',Math.round(e.v),Math.round(e.abs||0)]);
      else if(e.k==='die'&&watchMap.has(e.u))hit.events.push([k,'x',e.u,e.n||'']);
      else if((e.k==='heal'||e.k==='healing')&&watchMap.has(e.t)&&e.v>0)hit.events.push([k,'h',e.t,e.s,Math.round(e.v)]);
      else if(e.k!=='heal'&&e.k!=='dmg'&&e.k!=='dmg0'&&(e.n||e.msg||e.text||e.k==='wipe'||e.k==='strike'||e.why))hit.events.push([k,e.k,e.u||e.t||0,String(e.n||e.why||e.msg||e.text||e.reason||'').slice(0,70)]);
    }
    if(g.state==='wipe'||g.ev.some(e=>e.k==='die'&&watchMap.has(e.u))) {
      hit.details=hit.details||[];hit.details.push([k,g.state,g.bp?.strikes,g.wipeReason,g.failReason,g.night?.reason,g.ev.map(e=>[e.k,e.n||e.reason||e.why||e.txt||e.text||e.msg||'',e.u||e.t||0])])
    }
  }
`;
let out=read.replace('  const warnings={},stats={}',sample+'  const warnings={},stats={}').replace('tickG(g);','tickG(g);record(active);').replace('function dump(){','function dump(){ console.log("TAPE "+JSON.stringify({studyTeam,tape}));');
assert(out.includes('record(active)')&&out.includes('const tape=[]')&&out.includes('TAPE '));
const saved={...console,log(...a){if(typeof a[0]==='string'&&a[0].startsWith('TAPE ')){fs.writeFileSync(process.env.PREFIX+'.tape',a[0].slice(5));return;}console.log(...a);}};
new Function('require','__dirname','console',out)(require('node:module').createRequire(file),folder,saved)

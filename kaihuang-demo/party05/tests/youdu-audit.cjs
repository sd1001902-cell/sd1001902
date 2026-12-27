'use strict';
// KIT=N|H|H2|H3 SEED=45119 PREFIX=/tmp/yd node tests/youdu-audit.cjs index.html --heroic
// 只观察每个 tick 的游戏状态。普通毕业装通过关卡参数与装备档独立选择，不改首领或计时。
// 复用 land-route 原有寻路、职业 AI、技能、存档、掉落和重试断言。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const folder=__dirname,file=path.join(folder,'land-route.cjs');
assert(process.argv.includes('--heroic')&&process.env.PREFIX);
const kit=process.env.KIT||'H';
assert(['N','H','H2','H3'].includes(kit));
process.env.RAID='youdu';
process.env.GRADE=({N:'0',H:'0',H2:'1',H3:'2'})[kit];
let read=fs.readFileSync(file,'utf8');
if(kit==='N'){
 assert(read.includes('base+grade-tier+(heroic?1:0)'));
 read=read.replace('base+grade-tier+(heroic?1:0)','base+grade-tier');
}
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

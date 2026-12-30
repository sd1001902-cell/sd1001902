'use strict';
// 装备平权专项，仅在内存运行。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
function check(){
 loadGame();
 let rows=0,nf=0;const tm=[],W={seed:455},lead={command:80,tactics:80};
 for(const c of Object.keys(CLS))for(let ti=0;ti<TREE[c].length;ti++){
 const p={i:++rows,n:'测试'+rows,c,r:'human',f:'seal',skill:.8},lv=40,role=TREE[c][ti].role||'dps',row={p,lv,role,tree:ti};tm.push(row);
 const eq=khGuildStarter(p,lv),kit=p.kit={eq,path:{core:1}},ps=charStats(khPartyChar({cls:c,lv,name:p.n,fac:p.f,race:p.r},ti,kit,lv)),get=dg=>khAutoUnit(W,row,lead,dg),u=get('youdu');
 assert(u.max===ps.hpMax&&u.armor===ps.armor&&u.taken===ps.sec.taken&&u.dps>0&&((u.hps>0)===(role==='heal')));
 const ids=[...new Set(Object.values(eq))].filter(id=>ITEM[id]),old=ids.map(id=>ITEM[id].il);try{for(const id of ids)ITEM[id].il=79;for(const dg of ['youdu','tianqing','night',KH_TRAIN_DG[0]])assert.equal(JSON.stringify(get(dg)),JSON.stringify(u),c+ti+dg)}finally{ids.forEach((id,i)=>ITEM[id].il=old[i])}}
 const take=(r,n)=>tm.filter(x=>x.role===r).slice(0,n);for(const dg of DG_LIST)for(const id of socBosses(dg)){const n=DUNGEON[dg].raid?2:1;for(const heroic of n===2?[false,true]:[false]){const f=khAutoFight(W,[...take('tank',n),...take('heal',n),...take('dps',3*n)],dg,id,lead,mkRng(743+nf),heroic);assert(f.seconds>0&&f.stats.length===5*n&&f.stats.every(x=>Number.isFinite(x.dmg)&&Number.isFinite(x.heal)),id);nf++}}
 assert.equal(nf,63);assert.equal(rows,20);
 for(let i=0;i<=16;i++)for(let k=0;k<25;k++){const r=khTrainRun(i,.8,'vet',mkRng(367+k));assert(r.layer>=2&&r.layer<=Math.min(16,Math.max(2,i+1)))}
 console.log({specs:rows,encounters:nf})
}
const src=fs.readFileSync(__dirname+'/heroic-gear-sim.cjs','utf8');
const suit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill,dossier'))
  .replace('/* party05-end */',()=>suit+';globalThis.run='+check+';'),env);
env.run();

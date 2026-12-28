'use strict';
// 装备平权专项，仅在内存运行。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
// 默认保留原 15 层对照，传入第三个参数 20 可重复核对满层。
const ksLevel=Number(process.argv[3]||15);
assert([15,20].includes(ksLevel));
function check(){
 loadGame();addChar(outfit('T1','warrior',1));socWorld();
 const keys='lv role pow dmgK dmgP healP hpMax armor crit thr spd resRegen rageK sec flags mods sk'.split(' '),vals=u=>JSON.parse(JSON.stringify(keys.map(k=>u[k])));
 let n=0,j=0,b=0,native=0;
 for(const cls of ['warrior','paladin','hunter','rogue','priest','mage'])for(const ti of [0,1,2]){
 const who={c:cls,r:'human',n:'平权',f:'seal'},ch=outfit('T3',cls,ti),kit={eq:{...ch.eq},path:{core:1,common:1}};khPartyEquip(ch,ti,kit,40);const ps=charStats(ch);assert(ps.gear.il>51&&ps.flags.khOrT&&ps.flags.khOrComT);
 for(const map of [...KS_DG,"youdu","tianqing","night"])for(const type of KS_DG.includes(map)?(map===KS_DG[0]?[0,1,2]:[1,2]):[3,4]){
 const g=!type?newField(ps,'seal',45119):newDungeon(ps,map,45119,type>=3?{from:0,done:[],heroic:type===4}:type===1?{}:{ks:{lv:ksLevel,aff:[]}}),p=g.player,base=vals(p);g.rnd=()=>.99999;assert.equal(p.pow,ps.pow);
 if(type===2)assert.equal(g.ks.lv,ksLevel);
 if(type)for(const u of g.party.filter(v=>v.kind==='bot')){const c=khPartyChar(u,u.tree,{eq:u.gear.eq},u.lv);c.eq={...u.gear.eq};const s=charStats(c);for(const k of ['pow','hpMax','armor','crit'])assert.equal(u[k],s[k],map+' '+u.cls+' '+k);native++}
 let a;const bind=()=>khPartyBind(a,kit,ti,40,'test',who);
 if(type){a=mkHero(g,{...botSheet(cls,40,'seal','平权'),race:ch.race},p.x,p.y,false);const old=g.party.find(u=>u!==p&&u!==a&&u.role===p.role)||g.party.find(u=>u!==p&&u!==a);g.party.splice(g.party.indexOf(old),1);bind();bind();assert.deepEqual(a.gear.eq,ch.eq);assert.deepEqual(vals(a),base);b++}
 for(const il of [1,99,58.1]){const q={...ps,il,gear:{...ps.gear,il}};refreshHero(g,q);assert.deepEqual(vals(p),base);if(a){khApplyHeroStats(g,a,q);assert.deepEqual(vals(a),base)}j++}
 refreshHero(g,ps);if(a)bind();
 function hit(u){const t=mkUnit(g,{team:1,kind:'mob',hp:1e5,hpMax:1e5,armor:.18,combat:true,threat:{},x:p.x+8,y:p.y});u.hp=u.hpMax;u.target=t.id;
 const phy=dealDmg(g,u,t,237,{nocrit:1,melee:1,phys:1}),magic=dealDmg(g,u,t,271,{nocrit:1}),hp=u.hp,d=dealDmg(g,t,u,330,{nocrit:1,raw:1,melee:1,phys:1});assert.equal(hp-u.hp,d);u.hp=1;const h=healU(g,u,u,110);assert(phy>0&&magic>0&&d>0&&h>0);n++;return [phy,magic,d,h]}
 const v=hit(p);if(a)assert.deepEqual(hit(a),v,cls+ti+' mode '+type)
 }}console.log({ksLevel,probes:n,labels:j,bindings:b,native})
}
const src=fs.readFileSync(__dirname+'/heroic-gear-sim.cjs','utf8');
const suit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={ksLevel,assert,console,Math:math,Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill,dossier'))
  .replace('/* party05-end */',()=>suit+';globalThis.run='+check+';'),env);
env.run();

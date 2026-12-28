'use strict';
process.env.TZ='UTC';
// 用正式物品重建 58.1 装等守誓骑士。传入不同版本的 index.html 做前后对照。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
function check(){
  loadGame();
  const ch=outfit('T3','paladin',0);ch.race='elf';ch.eq={};for(const s of SLOTS){let it=Object.values(ITEM).find(i=>!i.setTier&&i.il===58&&khCanSlot(ch,i,s)&&!i.legend&&!i.khOrange);assert(it);ch.eq[s]=it.id}
const player=outfit('T1','warrior',1),ps=charStats(player);addChar(player);socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic:true};MEET.roster(q,'youdu',0);
  const m=q.pool.find(x=>x.c==='paladin'&&x.r==='elf'&&x.sp===0)||q.pool.find(x=>x.c==='paladin'&&x.sp===0);
const prof=khBotProfile(CH,m.id,m.n,m.c,m.r,40),kit={eq:ch.eq,lv:40,log:[],seen:[]};if(prof.key)(CH.khCrewGear||={})[prof.key]=kit;else prof.p.kit=kit;
q.B[0]=m;MEET.fill(q);CH.meetStone={'10_0':q.B,pick10:0};Object.assign(m,khGuildOutfit(m,40,false,true));
  let hint=MEET.dossier({...q,paint:[],slot:0,pick:null}).match(/本团强度[^<]*/)?.[0];
let g=newDungeon(ps,'youdu',45119,{from:0,heroic:true,done:[]});assert(meetApply(g));tickG(g);g.rnd=()=>.99999;
  const p=g.party[0],b=g.bossU[0];assert(p.gear.il===58.1&&p.kind==='bot');
  p.hp=p.hpMax;
  const loss=dealDmg(g,b,p,5000,{raw:1,nocrit:1});
  p.hp=1;doSkill(g,p,'pl_light',p);
  const heal=p.hp-1;doSkill(g,p,'pl_ward',p);
  const shield=Math.round(p.shield);
  p.hp=p.hpMax;b.combat=true;p.target=b.id;
  const hp=b.hp;doSkill(g,p,'pl_strike',b);assert.equal(p.gear.il,58.1);console.log(JSON.stringify({hint,loss,heal,shield,hit:hp-b.hp,max:p.hpMax,pow:p.pow}));
}
const src=fs.readFileSync(__dirname+'/heroic-gear-sim.cjs','utf8');
const suit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;
  const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill,dossier'))
  .replace('/* party05-end */',()=>suit+';globalThis.run='+check+';'),env);
env.run();

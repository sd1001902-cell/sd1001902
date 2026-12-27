'use strict';
// 幽都狱后四王的原有机制、英雄机制成功及失败分支，另可用 --fight 跑真实战斗。
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function expand(name){return read('src/'+name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=process.argv.includes('--source')?expand('game.js'):read('index.html').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const sim=read('tests/boss-sim.js').split('loadGame();')[0];
const src=read('tests/heroic-gear-sim.cjs'),kit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
const ids=['t_lei','t_hundun','t_yong','t_taotie'];
const legacy=ids.map(id=>id+':'+require('./boss/'+id+'.cjs')).join(',');
function run(){
 const ctx=new Proxy({measureText(txt){return {width:String(txt).length*12}}},{get(t,k){return t[k]??((...args)=>{for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),k+' 含非法坐标')})}});
 // 使用与手机相同的指针处理、屏幕旋转映射和技能命中测试。画布仅校验非有限坐标。
 function draw(g,b,s){
   SCREEN='play';SND_ON=false;CSSH=390;CSSW=844;LH=400;LW=LH*CSSW/CSSH;
   CAM.x=g.player.x;CAM.y=g.player.y;hudLayout();
   s.plan.ground(ctx,g,b,s,g.t);
   s.plan.draw(ctx,g,b,s,g.t);
   window.innerWidth=CSSH;
   for(ROT of [false,true]){
     const px=CSSH/LH;
     const touch=(pointerId,{x,y})=>({pointerId,pointerType:'touch',preventDefault(){},
       clientX:ROT?CSSH-y*px:x*px,clientY:ROT?x*px:y*px});
     onDown(touch(1,HUD.joy));onMove(touch(1,{x:HUD.joy.x+34,y:HUD.joy.y}));
     assert(g.input.mx>.99,'拖动摇杆应向右');
     const i=g.bar.findIndex(Boolean);
     onDown(touch(2,HUD.btn[i]));assert.equal(g.input.press.pop(),i);
     onUp({pointerId:2});assert(g.input.mx>.99,'多指点击技能不应中断摇杆');
     onUp({pointerId:1});assert.equal(g.input.mx,0)
   }
   ROT=false
 }
 const original=outfit;
 let hard=false;
 outfit=(key,cls,sp)=>{
   const ch=original(key,cls,sp);
   if(hard)for(const k of SLOTS)ch.eq[k]=khHeroItemId(ch.eq[k]);
   return ch
 };
 const blank=[...disk.entries()];
 const dg='youdu',key='T1';for(const heroic of [false,true]){
   if(mode!==undefined&&mode!==+heroic)continue;
   hard=heroic;
   for(const id of ids)for(const test of survey?['实战']:heroic?['兼容','机制']:['兼容']){
     if(filter&&!filter.includes(id))continue;
     disk.clear(); for(const [k,v]of blank)disk.set(k,v);
     reseed(455);G=null;loadGame();
     team(dg,{heroic,gear:key,crewGear:key,cls:'hunter',ti:0,skill:.82});
     reseed(roll);const g=startRaid(dg,id,roll,{heroic,master:11}),b=toBoss(g,id);
     g.bar=CH.bar;g.khPartyAt=socNow();khRelEnter(g);
     for(const u of g.party)if(u!==g.player){
       const v=khBotProfile(CH,u.soc,u.name,u.cls,u.race,u.lv);
       const kit={eq:outfit(key,u.cls,u.tree).eq,lv:40,log:[],seen:[]};
       khPartyBind(u,kit,u.tree,u.lv,v.key??v.p.i,v.p);
     }
     pull(g,b);for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
     assert(b.combat,'开怪失败 '+id);
     const s=g.bp;
     if(test==='实战'){
       const row=battle(g,b,{});
       assert(!row.err&&!row.nan,row.err||row.nan);
       console.log(id,+heroic,row.win?'OK':'FAIL',row.t,row.reason,g.bpWhy||'',JSON.stringify(s.depthStats));
       continue
     }
     for(let k=0;k<30;k++)tickG(g);
     for(const p of liveP(g)){p.hp=p.hpMax;p.shield=0}
     if(test==='兼容')old[id](g,b,s,assert);
     else if(id==='t_lei'){
       const w=ydWindBegin(g,b,s,1);
       assert(w.cross);assert.deepEqual(w.islands.map(f=>f.cap),[4,3,3]);
       for(const p of g.party)Object.assign(p,w.seats[p.id]);
       draw(g,b,s);
       g.t=w.at;ydWindTick(g,b,s);
       g.t=w.end;ydWindTick(g,b,s);
       assert.equal(s.depthStats.core,3);
       assert.equal(s.depthStats.miss,0);
       const v=ydWindBegin(g,b,s,-1);
       assert.equal(v.cross,-w.cross);assert.deepEqual(v.islands.map(f=>f.cap),[3,4,3]);
       for(const p of g.party)Object.assign(p,v.seats[g.player.id]);
       const f=v.islands.find(p=>dist(p,ydWindLand(g,g.player,v))<34);
       assert.equal(g.party.filter(p=>ydWindRoom(g,v,f,p)).length,f.cap);
       g.t=v.at;ydWindTick(g,b,s);g.t=v.end;ydWindTick(g,b,s);
       assert(s.depthStats.over>=6);assert(s.depthStats.miss>=6)
     }else if(id==='t_hundun'){
       ydFaceStart(g,b,s);ydFaceOpen(g,b,s,0,true);
       assert.equal(s.burstEnd,g.t+6);
       ydFaceStart(g,b,s);assert(s.dig.pair);draw(g,b,s);
       const i=s.dig.list.indexOf(s.dig.pair);
       g.player.x=b.x+(i?-84:84);
       assert.equal(ydFaceSelect(g,b,s,g.player),i);
       assert.equal(ydFaceSelect(g,b,s,g.tank),1-i);
       ydFaceOpen(g,b,s,i,true);
       assert.equal(s.burstEnd,g.t+10);assert.equal(s.depthStats.pair,1);
       ydFaceStart(g,b,s);ydFaceOpen(g,b,s,0,true);
       const r=s.resonance;assert(r);draw(g,b,s);
       b.stun=0;g.t=r.at;s.plan.tick(g,b,s,TICK);
       assert.equal(s.cast.k,r.first);ydFaceEnd(g,b,s);
       b.stun=0;g.t=r.at;s.plan.tick(g,b,s,TICK);
       assert.equal(s.cast.k,r.second)
     }else if(id==='t_yong'){
       ydWaterWave(g,b,s);
       const w=s.wells[0];assert(w);w.left=2;
       g.t=s.wave.fireAt;g.yd.gaze=null;g.yd.scream=null;
       Object.assign(g.tank,ydPolar(b,ydBearing(b,w),85));
       ydSunTick(g,b,s);assert(s.scorch);
       draw(g,b,s);
       const safe=s.wells.find(v=>!ydSunArc(s.scorch,v));if(safe)safe.left=1;
       const patient=g.player;patient.thirst=7;
       g.t=s.scorch.at;ydSunTick(g,b,s);
       if(safe)assert.equal(safe.left,2);
       const helper=s.wave.assist;assert.equal(s.wave.patient,patient);
       helper.x=patient.x;helper.y=patient.y;s.carry[helper.id]={until:g.t+11};
       ydWaterCarry(g,b,s,helper,s.carry[helper.id]);
       assert(!s.carry[helper.id]);assert.equal(patient.thirst,0);assert.equal(s.depthStats.served,1);
       assert.equal(w.left,0);assert(s.sleeping.includes(w));assert.equal(w.rise,g.t+6);
       s.wells=s.wells.filter(v=>v.left);
       g.t+=5.9;ydSunTick(g,b,s);assert(!s.wells.includes(w));draw(g,b,s);
       g.t=w.rise;ydSunTick(g,b,s);assert(s.wells.includes(w));assert.equal(w.left,1);
       ydSunTick(g,b,s);assert.equal(s.wells.filter(v=>v===w).length,1)
     }else{
       const oldTank=g.tank;
       b.bc=null;b.stun=0;b.hp=b.hpMax*.3;s.phase=3;
       ydTaoInhale(g,b,s);assert.equal(s.go.drag,oldTank);draw(g,b,s);
       for(const p of g.party)Object.assign(p,{x:b.x+270,y:b.y+270});
       for(const p of s.go.crew)Object.assign(p,{x:s.go.x,y:s.go.y});
       ydTaoEnter(g,b,s);
       const c=s.belly;assert(oldTank.belly);assert.equal(c.hold.u,g.tank);
       assert.equal(s.plan.heal(g,b,s,g.tank,g.tank,100),67);
       draw(g,b,s);
       g.t+=.3;ydTaoAcid(g,b,s,c);assert.equal(b.bc.n,'蚀骨涌酸');
       assert(tryIntr(g,g.tank,b));ydTaoAcid(g,b,s,c);
       assert(c.softened);assert.equal(s.depthStats.interrupts,1);
       g.t=c.hold.at;g.tank.x=c.hold.x;g.tank.y=c.hold.y;
       ydTaoAcid(g,b,s,c);assert.equal(s.depthStats.relief,1);
       assert.equal(s.plan.heal(g,b,s,g.tank,g.tank,100),100);
       // 成功撑颚六秒内，腹内持续酸伤减少。已打断时，外场残血队友也更容易救回。
       assert.equal(c.braceUntil,g.t+6);
       const outer=g.tank,base=outer.hp;
       outer.hp=outer.hpMax*.75;
       assert.equal(s.plan.heal(g,b,s,outer,outer,100),100);
       outer.hp--;
       assert.equal(s.plan.heal(g,b,s,outer,outer,100),125);
       assert.equal(s.plan.heal(g,b,s,outer,oldTank,100),0);
       const damage=s.plan.damage,ticks=[];
       s.plan.damage=function(g,b,s,src,tg,amt,o){
         if(tg===oldTank&&o.khN==='胃酸')ticks.push(amt/tg.hpMax);
         return damage(g,b,s,src,tg,amt,o)
       };
       try{
         ydTaoInside(g,b,s);
         g.t=c.braceUntil;ydTaoInside(g,b,s);
       }finally{s.plan.damage=damage}
       assert.equal(ticks.length,2);
       assert(Math.abs(ticks[0]-.0075)<1e-7&&Math.abs(ticks[1]-.010)<1e-7);
       assert.equal(s.plan.heal(g,b,s,outer,outer,100),100);outer.hp=base;
       oldTank.hp=Math.floor(oldTank.hpMax*.40);
       const before=oldTank.hp;
       c.mob.alive=false;ydTaoInside(g,b,s);assert(!oldTank.belly);assert.equal(s.depthStats.broken,1);
       assert.equal(oldTank.hp,before,'破结不自动回血');
       const hit=(v,n)=>damage(g,b,s,b,v,100,{khN:n});
       assert.equal(hit(oldTank,'饥饿'),35);assert.equal(hit(outer,'饥饿'),100);
       for(const n of ['饥渴撕裂','饥渴撕裂余波','噬盾','消化'])assert.equal(hit(oldTank,n),100);
       assert.equal(s.plan.heal(g,b,s,outer,oldTank,100),140);
       g.t+=3;assert.equal(hit(oldTank,'饥饿'),100);
       assert.equal(s.plan.heal(g,b,s,outer,oldTank,100),100);
       oldTank.hp=oldTank.hpMax;
       // 第二轮让玩家进腹，外场漏断、未撑颚，验证打断派发、胃酸、咬合及减疗。
       b.stun=0;b.bc=null;ydTaoInhale(g,b,s);
       const p=g.player;Object.assign(p,{x:s.go.x,y:s.go.y});
       ydTaoEnter(g,b,s);assert(p.belly);
       const d=s.belly;draw(g,b,s);
       g.t+=.3;ydTaoAcid(g,b,s,d);assert.equal(d.job.who,'bots');
       const hp=p.hp;b.bc.t=b.bc.dur-TICK/2;
       mobAI(g,b,TICK);ydTaoAcid(g,b,s,d);
       assert(p.hp<hp);assert.equal(s.depthStats.acid,1);
       const u=g.tank;u.x=d.hold.x+88;u.y=d.hold.y;
       const tankHP=u.hp;g.t=d.hold.at;ydTaoAcid(g,b,s,d);
       assert(u.hp<tankHP);assert(!d.braced);assert.equal(s.plan.heal(g,b,s,u,u,100),67);
       assert(!d.braceUntil);
       p.hp=p.hpMax;g.t=d.end;ydTaoInside(g,b,s);
       assert.equal(s.depthStats.failure,1);
       assert.equal(hit(p,'饥饿'),100,'胃结未破不能获得出腹保护');
       assert.equal(s.plan.heal(g,b,s,u,p,100),100);
       s.plan.reset(g,b,s);
       assert(!s.belly&&g.party.every(u=>!u.belly))
     }
     console.log(id,+heroic,test,'通过')
   }
 }
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={ARG:'',disk,assert,ids,survey:process.argv.includes('--fight'),roll:+(process.env.SEED||45119),filter:process.env.BOSSES?.split(','),mode:process.env.HARD?+process.env.HARD:undefined,console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
 window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now(){return 0}},
 document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
 localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>require('./meet-fill.cjs')('roster,fill'))
  .replace('/* party05-end */',()=>'(function(){'+kit+sim+';const old={'+legacy+'};globalThis.run='+run+';})();');
vm.runInNewContext(body,env);env.run();

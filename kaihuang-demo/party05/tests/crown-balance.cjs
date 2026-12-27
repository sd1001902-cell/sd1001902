'use strict';
// Q=1 SEED=45119 ROLE=hunter SPEC=0 PLAN=auto node tests/crown-balance.cjs [index.html] [--heroic]
// 测试限定的失误对照：OMIT=taunt 禁嘲讽、wall 禁坦克主动减伤、heals 禁治疗大招。
// late 首次两层碎甲时副坦迟接一口，early 落地后提前交团减。probe 时间从开怪起算。
// 仅在本次模拟中改变施法决策，不修改角色伤害、血量、时间和实际游戏技能。
// 记录各阶段实际时长、最大碎甲层数、危机次数与首个减员原因。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const args=process.argv.slice(2),file=args.find(v=>!v.startsWith('--'));
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function expand(name){return read('src/'+name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=file?fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
const src=read('tests/heroic-gear-sim.cjs'),kit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function run(){

  loadGame();const boss='nt_dragon'; 
  const key=heroic?'H3':'T3',ch=outfit(key,heroClass,heroSpec),order=raidBosses('night');
  SAVE.chars.length=0;addChar(ch);socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic};
  MEET.roster(q,'night',0);MEET.fill(q);
  for(const m of q.B)if(!m.self){
    m.x=.82;
    const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),gear={eq:outfit(key,m.c,m.sp).eq,lv:40,log:[],seen:[]};
    if(p.key)(CH.khCrewGear||={})[p.key]=gear;else p.p.kit=gear
  }
  CH.meetStone={'10_0':q.B,pick10:0};

  const seed=runseed, options={heroic,from:0,done:order.slice(0,order.indexOf(boss))};
  CH.crewMem={};delete CH.khReview;
  reseed(seed);let G=newDungeon(charStats(ch),'night',seed,options);
  assert(G.crown,'正式永夜王庭必须启用四阶段黑龙');
  assert(meetApply(G),'party');
  const g=G,b=this.b=g.bossU.find(u=>u.mob===boss),a=b.arena,p=g.player;
      for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
  let row=0;
  g.party.forEach(u=>{
    const i=row;
    if(u!==p){row++;u.khCrewXP[boss]=11}
    u.x=u.px=u===p?3970:3970-(76+72*Math.floor(i/2));
    u.y=u.py=u===p?-960:-960+(i%2?55:-55);
    u.face=0;
    if(u.pet){u.pet.x=u.pet.px=u.x;u.pet.y=u.pet.py=u.y}
  });
  g.r3.head=0;
  g.region=regionAt(g.map,p.x,p.y);ntDistrictTick(g,0,true);
  assert(crownBridgeOpen(g),'closed bridge');

  let arrival=null,pulled=false,last='',t0=0,notes=[],prev=0,stats=[],prevn,slots=[],low=1,lowT=1,danger=0,weak=0;
  const range=[],events=[],swaps=[],lowByStage={};
  const block=fault==='taunt'?['w_taunt','pl_taunt']:fault==='wall'?['w_wall','w_reflect','w_mount','w_fort','pl_ward','pl_keep','pl_shield']:['p_sanctuary','p_tide','p_bell','pl_beacon'];
  assert(['','taunt','wall','heals','late','early'].includes(fault));
  const sec=()=>+(g.t-b.combatT).toFixed(2);
  const probe=fault==='late'?{occurred:false,needAt:null,blockedAt:null,biteAt:null,retakeAt:null}:
    fault==='early'?{occurred:false,casts:[],roars:[]}:null;
  const defenses=['w_mount','pl_keep','p_sanctuary','p_bell'];
  if(fault==='late'){
    // 只略过接班者的嘲讽决策，包含自带群嘲的镇岳。仇恨变化、免疫和救场仍由战斗结算。
    const cast=castSk;
    castSk=function(game,u,id,...args){
      if(game===g&&u.id===probe.relief&&probe.biteAt===null&&['w_taunt','pl_taunt','w_mount'].includes(id)){
        probe.blockedAt??=sec();return 'cd';
      }
      return cast(game,u,id,...args);
    };
  }
  if(fault==='early'){
    // 在每次实际结算咆哮前检查保护，避免误把伤后触发的技能记作事先覆盖。
    // 分队后约好双翼出现 10 秒时一起开圣域，模拟两边把长减伤同时交掉。
    const roar=ntWyrmRoar,cast=castSk;
    castSk=function(game,u,id,...args){
      const z=game.night?.breach;
      if(game===g&&id==='p_sanctuary'&&z?.hitAt&&!z.landAt&&game.t-z.hitAt<10)return 'cd';
      return cast(game,u,id,...args);
    };
    ntWyrmRoar=function(game,boss,n,amount,number){
      if(game===g&&n.stage===2&&n.breach?.landAt&&number&&probe.roars.length<3){
        const active=[];
        for(const u of g.party)if(u.alive){
          const burst=khBurstKey(g,u);
          if(defenses.includes(burst))active.push([u.id,burst]);
          if(hasBuff(u,'mount'))active.push([u.id,'w_mount']);
          if(hasBuff(u,'bell'))active.push([u.id,'p_bell']);
        }
        probe.roars.push({at:sec(),active});
        probe.occurred=probe.casts.length>0&&probe.roars.length===3&&probe.roars.every(r=>!r.active.length);
      }
      return roar(game,boss,n,amount,number);
    };
  }
  let high=0,first=null,latest={};
  for(let i=0;i<9100&&g.state==='play';i++){
    const n=g.night;
    if(fault&&!probe)for(const u of fault==='heals'?g.heals:g.tanks)for(const id of block)u.cds[id]=1;
    if(fault==='early'&&n?.breach?.hitAt&&!probe.roars.length){
      const landed=n.breach.landAt,elapsed=g.t-(landed||n.breach.hitAt);
      for(const u of g.party)for(const id of defenses){
        if(!landed&&id!=='p_sanctuary')continue;
        // 长减伤交在试咬前，金钟交在下一次碎甲之前。只用真实可用的技能，不重置冷却。
        const lead=!landed?10:id==='p_bell'?11.8:1;
        if(elapsed<lead||elapsed>=lead+.6||!u.alive||!u.sk.includes(id)||u.cds[id]>0)continue;
        const old=u.ftarget;
        if(id==='p_bell')u.ftarget=g.byId[b.target]?.alive?b.target:g.tank.id;
        if(castSk(g,u,id)==='ok')probe.casts.push({at:sec(),by:u.id,id});
        u.ftarget=old;
      }
    }
   if(!b.combat&&!pulled){
     const dx=5850-p.x,dy=(p.x<5180?-960:-823)-p.y,d=Math.hypot(dx,dy);
     if(d>6&&arrival===null){
       g.input.mx=dx/d;g.input.my=dy/d;
     }else{
       g.input.mx=g.input.my=0;
       if(arrival===null)arrival=i;
       if(i-arrival>=28){
         if(raidPullTarget(g)!==b)throw Error('Dragon unavailable at '+JSON.stringify([p.x,p.y,g.t]));
         pulled=true;g.input.pull=1;g.input.ntPullId=b.id;HUD.ctxOn=null;
       }
     }
   }
         if(p.alive&&b.alive&&b.combat){
        if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);
        botAI(g,p,TICK);
        if(g.night&&g.tick%30===0&&(!n.breach||n.breach.landAt||n.cast?.kind==="wing"&&g.byId[p.target]?.ntSide&&g.byId[p.target]?.alive))g.input.press.push(0);
        if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(boss!=='nt_dragon'||n?.stage===1&&b.hp>b.hpMax*.86||n?.stage===4))
          g.input.press.push(SK_SLOTS);
        const chase=g.rideQuest?.phase==='run';g.input.mx=chase?0:p.mx;g.input.my=chase?0:p.my
      }


    if(n?.drake&&n.cast?.kind==='bell'&&n.cast.pick==null&&g.t-n.cast.t0>.65){
      ntDawnPick(g,(plan==='shield'||(plan==='auto'&&n.lights===0))?'ward':'pierce');
    }
    tickG(g);
    if(g.ev.length&&g.state==='play')crewEvents(g);
    for(const e of g.ev){
      const at=+(g.t-b.combatT).toFixed(2);
      if(fault==='late'){
        if(e.k==='swapNeed'&&e.n===2&&probe.needAt===null){
          probe.needAt=at;probe.tank=e.from;probe.relief=e.u;
        }
        if(e.k==='gnawHit'&&probe.needAt!==null&&probe.biteAt===null){
          probe.biteAt=at;probe.victim=e.t;probe.stacks=e.n;
          probe.occurred=probe.blockedAt!==null&&probe.tank===e.t&&e.n===3;
        }
        if(probe.biteAt!==null&&e.k==='sk'&&e.u===probe.relief&&e.t===b.id&&['w_taunt','pl_taunt'].includes(e.id))probe.retakeAt??=at;
      }
      if(e.k==='dmg'&&e.n&&e.v)latest[e.t]=e.n;
      if(e.k==='sk'&&(e.id==='w_taunt'||e.id==='pl_taunt')&&e.t===b.id)swaps.push([at,e.u]);
      if(e.k==='gnawHit')high=Math.max(high,e.n);
      if(e.k==='die'&&g.party.includes(g.byId[e.u])){
        const rec=[at,e.u,roleOf(g.byId[e.u]),n?.reason||latest[e.u]||''];
        if(!first)first=rec;
        if(!n?.reason)events.push(rec);
      }
    }
    g.ev.length=0;
    if(!b.combat&&!t0)continue;
    t0=t0||b.combatT;
    const time=g.t-t0,r=g.night||prevn;
    if(!r)continue;prevn=r;
    const hp=g.party.map(u=>Math.round(100*u.hp/u.hpMax)),h=hp.reduce((a,b)=>a+b)/10;
    low=Math.min(low,h/100);lowT=Math.min(lowT,...g.tanks.map(u=>u.hp/u.hpMax));
    if(h<50&&!weak){danger++;weak=1}if(h>73)weak=0;
    const stage=r.stage===1?'攀城':!r.breach?.landAt?'断桥':r.stage===2?'坠地':r.stage===3?'晨光':'龙心';
    if(!r.reason){
      const row=lowByStage[stage]??=[100,100,100];
      row[0]=Math.min(row[0],+h.toFixed(1));
      row[1]=Math.min(row[1],...g.tanks.map(u=>Math.round(u.hp/u.hpMax*100)));
      row[2]=Math.min(row[2],...g.heals.map(u=>Math.round(100*u.res/u.resMax)));
    }
    if(range.at(-1)?.[0]!==stage)range.push([stage,+time.toFixed(1)]);
    const label=[stage,r.strike?.kind,r.cast?.kind,r.goal,r.drake?.hint,r.breach?.grip?.hit,r.lights,g.party.filter(u=>u.alive).length].join(' ');
    if(!quiet&&(last!==label||g.t-prev>=3)){
      console.log(time.toFixed(1), (b.hp/b.hpMax*100).toFixed(2),label,hp.join(' '),g.tanks.map(u=>u.name).join('/'),r.cast?.parts&&Object.values(r.cast.parts).map(id=>Math.ceil(100*(g.byId[id]?.hp||0)/(g.byId[id]?.hpMax||1))));last=label;prev=g.t
    }
  }
  const r=prevn;
  console.log(JSON.stringify({heroic,seed,plan,time:+(g.t-t0).toFixed(2),win:!b.alive&&g.result==='win',range,hp:b.hp/b.hpMax,low,lowT,danger,living:g.party.filter(u=>u.alive).length,reason:r?.reason,miss:r?.miss,failure:r?.failure,stats:r?.drake?.stats,player:heroClass+heroSpec,fault,first,events,maxStacks:high,swaps,lowByStage,
      comp:g.party.map(u=>u.flags?.khForm||u.cls),...(probe?{probe}:{})}))
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={fault:process.env.OMIT||'',heroClass:process.env.ROLE||'hunter',heroSpec:Number(process.env.SPEC||0),runseed:Number(process.env.SEED||45119),plan:process.env.PLAN||'auto',quiet:!!process.env.Q,assert,console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  heroic:args.includes('--heroic'),window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>kit+';globalThis.run='+run+';');
vm.runInNewContext(body,env);env.run();

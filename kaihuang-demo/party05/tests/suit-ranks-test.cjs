'use strict';
// 只使用内存临时角色。隔离检查各档事件与自动触发窗口，真实战斗见 suits-test 和 suits-ai-test。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

function run(){
  loadGame();SND_ON=false;
  const parts=KH_WEAVE_PARTS.filter(Boolean),fired=new Map(),samples=new Map();
  check.equal(parts.length,6);
  const realEv=ev;ev=function(g,o){if(o.k==='khSu'){const k=o.key+':'+o.kind;fired.set(k,(fired.get(k)||0)+1);samples.set(o.kind,[g,o])}return realEv(g,o)};
  function hero(cls,ti,tiers=[3,3,3,3,3,3]){
    const ch=newChar('seal','human',cls,'套装'+cls+ti);ch.lv=40;
    for(const branch of botTrees(cls,ti))for(const t of TREE[cls][branch].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    check.ok(khMainSet(ch,ti));
    for(const s of SLOTS){const id=greenFor(cls,s,19);if(ITEM[id])ch.eq[s]=id}
    tiers.forEach((t,i)=>{if(t)ch.eq[parts[i]]='set'+t+'_'+cls+'_'+parts[i]});
    return ch;
  }
  // —— 木桩：手动代按和全自动各打一会儿 ——
  const realMob=mobAI,realBot=botAI;mobAI=()=>{};
  function stage(cls,ti,{auto=false,tiers,seed=45119,n=3}={}){
    const ch=hero(cls,ti,tiers),st=charStats(ch),g=baseG('field',seed,{auto});g.khBasic=false;g.pull=true;g.calm=0;g.manual=!auto;
    const p=mkHero(g,st,0,0,true),es=[0,1,2].slice(0,n).map(i=>{const e=mkMob(g,i?'tq_panzu':'t_fei',40,i*42,i*18,{face:0});e.combat=true;e.hp=e.hpMax=1e10;return e});
    p.target=es[0].id;g.boss=es[0];p.x=p.px=CLS[cls].auto?.melee?-(es[0].r+p.r+8):-200;
    return {g,p,es,ch};
  }

  const branches={warrior:['gate','pillar','demon'],paladin:['lamp','dawn','sunwheel'],hunter:['sun','herd','miasma'],rogue:['kill','hydra','debt'],priest:['baize','veil','banner'],mage:['wings','dragons','drum']};
  for(const [cls,all] of Object.entries(branches))for(const [ti,kind] of all.entries())for(const tier of [1,2,3]){
    const {g,p,es,ch}=stage(cls,ti,{tiers:Array(6).fill(tier)}),t=es[0];
    const state=khSuState(p);
    check.equal(state.key,cls+ti);
    const pv=charStats(ch,true);
    check.equal(pv.flags.khSu4,undefined);check.equal(pv.flags.khSu6,undefined);
    const original=khApplySets;khApplySets=()=>{};
    const base=charStats(ch);khApplySets=original;
    check.equal(pv.power,base.power);check.equal(pv.sta,base.sta);
    for(const mode of ['arena','bg','pvp']){g.mode=mode;check.ok(!khSuOn(g,p))}
    g.mode='';g.kind='dungeon';g.auto=true;
    check.equal(khSpecScale(g,p,'dmg'),khPathPower(p,ti).dmg);
    g.auto=false;g.t=10;p.hp=p.hpMax;p.res=0;
    const spell=KH_SU_STORE[kind]?.[0];
    if(spell){
      khSuHold(g,p,kind);
      if(tier>=2){
        check.equal(state.hold,kind);khSuRelease(g,p,'unused');check.equal(state.hold,kind);
        khSuRelease(g,p,spell);check.ok(!state.hold);
      }
      check.equal(state.until,18);
      if(kind==='veil')check.equal(khSuVeilNow(g,p),Math.round(p.hpMax*.1*KH_SU_K[tier]));
      if(tier>=2){
        khSuReset(g);g.t=30;khSuHold(g,p,kind);g.t=36;khSuTick(g,p);check.equal(p.khSu.until,44);
        khSuReset(g);g.t=55;g.auto=true;khSuHold(g,p,kind);check.equal(p.khSu.hold,kind);
        p.hp=p.hpMax*.3;khSuTick(g,p);check.equal(p.khSu.until,63);
      }
    }else{
      state.avg.hit=1000;t.x=320;state.until=18;
      for(const k of ['h_bite','p_ward','m_chain','m_blink','r_step','pl_ward','h_roll','pl_judge'])p.cds[k]=10;
      khSuPulse(g,p,t,kind);
      if(kind==='pillar')check.equal(state.late.length,+(tier===3));
      if(kind==='dragons')check.equal(p.cds.m_blink,tier===3?8:10);
      if(kind==='drum')check.equal(p.cds.m_chain,tier===3?8:10);
      if(kind==='hydra'||kind==='kill')check.equal(state.comboReturn||0,+(tier===3));
      if(kind==='banner')check.equal(state.soul||0,tier===3?2:0);
      if(kind==='herd')check.equal(p.cds.h_bite,tier===1?10:8.5);
      if(kind==='wings'||kind==='demon'){
        state.refunds=2;
        for(let i=0;i<4;i++)khSuRankHit(g,p,t,1000,true,{khFrom:'m_bolt',melee:true});
        check.equal(state.until,tier===3?19:18);
        if(kind==='wings'){
          check.equal(state.embers||0,tier===3?300:0);
          check.equal(state.refunds,tier>=2?0:2);
          g.t=20;khSuRankTick(g,p,state,t);khSuRankTick(g,p,state,t);
          check.equal(fired.get('mage0:embers')||0,+(tier===3));
        }
      }
    }
    khSuReset(g);check.ok(!p.khSu);
  }
  ev=realEv;mobAI=realMob;botAI=realBot;
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const disk=new Map();
let seed=151;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const context={check,console,Math:math,Date:class extends Date{static now(){return 1797408000000}},
  window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},requestAnimationFrame(){},
  document:{head:{insertAdjacentHTML(){}},querySelector:()=>({querySelectorAll(){return []},classList:{add(){},remove(){},toggle(){}}}),querySelectorAll:()=>[]},
  localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
new Script(js.replace('/* party05-end */',()=>'globalThis.result=('+run.toString()+')();'),{filename:file})
  .runInNewContext(context,{timeout:180000});
console.log('通过 · 18 主修三档六件、留招与自动释放、返蓝和余烬、自动系数、竞技场和战场排除属性及触发');

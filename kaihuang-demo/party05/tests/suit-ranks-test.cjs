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
    g.mode='';g.kind='dungeon';g.auto=true;g.led=ledNew();
    // 六件套不改变主修自身的自动系数。只折伤害，治疗和护盾不折。
    const basePower=khPathPower(p,ti),autoK=KH_AUTO_DMG[cls][ti];
    check.ok(autoK>0&&autoK<=1);
    // 五人本、秘境和团本的全自动照满伤害，野外挂机才打折。
    for(const [kind,k] of [['dungeon',1],['field',autoK]]){
      g.kind=kind;check.equal(khSpecScale(g,p,'dmg'),basePower.dmg*k,kind);
      for(const key of ['heal','ward'])check.equal(khSpecScale(g,p,key),basePower[key]);
    }
    g.kind='dungeon';g.auto=false;g.t=10;p.hp=p.hpMax;p.res=0;
    check.equal(khSpecScale(g,p,'dmg'),basePower.dmg);
    check.equal(pv.flags.khSu2,undefined);
    for(const r of [1,2,3])for(const n of [2,4,6])check.equal(khV2(p,r,n),r===tier);
    khV2Gauge(p,2,5,'测试');khV2Proc(g,p,t);
    const o=g.ev.at(-1),hud=khSuStates(g,p)[0];
    check.equal(o.kind,kind);check.equal(o.tier,tier);
    check.equal(o.title,khSuitLines(cls,ti,tier)[2].name);
    check.ok(hud.n.includes(o.title)&&hud.label==='测试'&&hud.value==='2/5'&&hud.hot);
    check.equal(khSuMul(g,p,t,{khEcho:1}),1);
    check.equal(khSuMul(g,p,t,{khOr:1}),1);
    check.equal(khSuMul(g,p,t,{khExtra:1}),1);
    const before=p.dmg,k=khSuitK(cls+ti,tier),extra=Math.round(177*k);
    khSuQueue(g,p,t,177,6);khOrFlush(g);
    check.equal(p.dmg-before,extra);check.equal(g.led.m[p.id].d.khsu6,extra);
    check.ok(!g.khOrBusy&&!g.khOrQ?.length);
    khSuVeil(g,p,p,100,6,'a');khSuVeil(g,p,p,80,6,'b');
    const shell=cls==='warrior'&&ti===0&&tier===3?1+.12*k:1;
    check.equal(khSuVeilNow(g,p),Math.round(100*k*shell)+Math.round(80*k*shell));
    ev(g,{k:'wipe'});check.equal(khSuVeilNow(g,p),0);check.equal(p.khSu,null)
  }
  {
    const {p,g,es}=stage('hunter',0);
    tickG(g);khSuState(p).moon=5;
    for(const e of es){e.combat=false;e.alive=false}
    p.target=0;g.calm=4.1;tickG(g);
    check.ok(!p.khSu?.moon,'脱战丢弃满层月华')
  }
  // 混搭同时吃两档或三档二件，且不借用未达门槛的六件效果。
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++)for(const tiers of [[1,1,2,2,3,3],[3,3,3,3,2,2],[2,2,2,2,3,3],[3,3,3,1,1,1]]){
    const {p,g}=stage(cls,ti,{tiers});
    for(const r of [1,2,3])for(const n of [2,4,6])check.equal(khV2(p,r,n),tiers.filter(x=>x===r).length>=n);
    check.ok(khSuStates(g,p).every(e=>e.k==='khSu4'),'没凑齐六件，不能显示六件的进度');
    g.led=ledNew();g.kind='dungeon';p.hp=p.hpMax-50;
    for(const n of [4,6]){
      if(p.flags['khSu'+n])continue;
      const t=g.byId[p.target],baseDmg=p.dmg;
      khSuQueue(g,p,t,200,n);khOrFlush(g);
      check.equal(p.dmg,baseDmg);
      check.equal(khSuHealTo(g,p,p,50,n),0);
      khSuVeil(g,p,p,100,5,'locked',n);check.equal(khSuVeilNow(g,p),0)
    }
    if(p.flags.khSu4){
      khSuVeil(g,p,p,100/khSuitK(cls+ti,p.flags.khSu4),4,'repair',4);check.ok(khSuVeilNow(g,p)>=100);khSuAbsorb(g,p,75);
      check.equal(g.led.m[p.id].h.khsu4,75);check.ok(!g.led.m[p.id].h.khsu6)
    }
  }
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
console.log('通过 · 54 套独立计件、72 种跨阶组合、竞技场和战场排除、进度与名称、护盾叠层、追加单次结算和团灭清理');

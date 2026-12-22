'use strict';
// node tests/suits-test.cjs [index.html]。团本套装：混穿计件、2 件属性、18 个天赋的 4 件和 6 件各自生效、竞技场不生效、掉档提示。
// 只用内存里的临时角色，不写真实存档。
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
  // —— 混着穿也算件数，第 2、4、6 件各看从高往低排的那一件 ——
  for(const [tiers,two,four,six] of [[[3,3,3,3,3,3],3,3,3],[[3,3,3,3,2,2],3,3,2],[[3,3,2,2,1,1],3,2,1],[[2,1,1,0,0,0],1,0,0],[[1,2,3,1,0,0],2,1,0],[[3,0,0,0,0,0],0,0,0]]){
    const ch=hero('mage',0,tiers),c=khSuitCounts(ch),st=charStats(ch);
    check.deepEqual([khSuitRank(c,2),khSuitRank(c,4),khSuitRank(c,6)],[two,four,six],tiers.join());
    check.equal(st.flags.khSu4||0,four);check.equal(st.flags.khSu6||0,six);
  }
  {
    const apply=khApplySets,ch=hero('warrior',1);khApplySets=()=>{};const bare=charStats(ch);khApplySets=apply;
    const st=charStats(ch);check.equal(st.power,Math.round(bare.power*1.04));check.equal(st.sta,Math.round(bare.sta*1.04));
    ch.lv=39;check.equal(charStats(ch).flags.khSu4,undefined,'39 级不生效');
  }
  // —— 文字：18 系三档都有，没有空值和坏小数 ——
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++)for(const t of [1,2,3]){
    const L=khSuitLines(cls,ti,t);check.deepEqual(L.map(x=>x.n),[2,4,6]);
    for(const x of L)check.ok(x.name&&x.text.length>8&&!/undefined|NaN|\d\.\d{2,}/.test(x.text),cls+ti+' '+x.text);
  }
  // —— 换下会掉什么 ——
  {
    const ch=hero('mage',0),plain=ITEM[greenFor('mage','head',19)];
    check.match(khSetLoss(ch,plain),/6 件/);check.match(khSetLoss(ch,'set2_mage_head'),/降到 T2/);check.equal(khSetLoss(ch,khHeroItemId('set3_mage_head')),'');
    check.equal(khSetInfo(ch,'set2_mage_head').next,6);check.ok(khSetTip(ch,'set3_mage_head').includes('6/6'));
  }
  // —— 木桩：手动代按和全自动各打一会儿 ——
  const realMob=mobAI,realBot=botAI;mobAI=()=>{};
  function stage(cls,ti,{auto=false,tiers,seed=45119,n=3}={}){
    const ch=hero(cls,ti,tiers),st=charStats(ch),g=baseG('field',seed,{auto});g.khBasic=false;g.pull=true;g.calm=0;g.manual=!auto;
    const p=mkHero(g,st,0,0,true),es=[0,1,2].slice(0,n).map(i=>{const e=mkMob(g,i?'tq_panzu':'t_fei',40,i*42,i*18,{face:0});e.combat=true;e.hp=e.hpMax=1e10;return e});
    p.target=es[0].id;g.boss=es[0];p.x=p.px=CLS[cls].auto?.melee?-(es[0].r+p.r+8):-200;
    return {g,p,es,ch};
  }
  function step(g,secs,drive){
    for(let i=0;i<secs/TICK;i++){
      if(drive&&!g.auto){soloAI(g,g.player,TICK);if(g.t>1&&!(g.player.cds[g.player.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);g.input.mx=g.player.mx;g.input.my=g.player.my}
      tickG(g);check.ok(Number.isFinite(g.player.hp)&&Number.isFinite(g.player.dmg));g.ev.length=0;
    }
  }
  const got=(g,p,h)=>{const L=g.led?.m[p.id]?.[h?'h':'d']||{};return [L.khsu4||0,L.khsu6||0]};
  const kinds={warrior1:'pillar',warrior2:'demon',paladin2:'sunwheel',hunter0:'sun',hunter1:'herd',hunter2:'miasma',rogue0:'kill',rogue1:'hydra',rogue2:'debt',priest2:'banner',mage0:'wings',mage1:'dragons',mage2:'drum'};
  const gain=[];
  for(const key in kinds){
    const cls=key.slice(0,-1),ti=+key.slice(-1);
    for(const auto of [false,true]){
      fired.clear();const {g,p}=stage(cls,ti,{auto});step(g,75,true);
      check.ok(fired.get(key+':'+kinds[key])>0,key+(auto?' 全自动':' 手动')+' 六件没触发');
    }
    // 套装关掉以后伤害应当变低
    const total=on=>[45119,47030,48941,50852].reduce((sum,seed)=>{const {g,p}=stage(cls,ti,{seed,n:1});if(!on){delete p.flags.khSu4;delete p.flags.khSu6}step(g,75,true);return sum+p.dmg},0);
    const k=total(true)/total(false);check.ok(k>1.02&&k<1.3,key+' 四件加六件 '+k.toFixed(3));gain.push(key+' '+((k-1)*100).toFixed(1));
  }
  console.log('四件加六件多打 %，单体木桩四种子',gain.join('  '));
  // —— 坦克 ——
  {
    fired.clear();const {g,p,es}=stage('warrior',0);step(g,.1,false);
    doSkill(g,p,'w_bash',es[0]);check.ok(khSuSure(g,p));
    let blocked=0;const old=khFrontBlock;khFrontBlock=function(...a){blocked++;return old.apply(this,a)};
    for(let i=0;i<10;i++){p.hp=p.hpMax;p.khSu.block=g.t+1;dealDmg(g,es[0],p,60,{melee:1,phys:1})}
    khFrontBlock=old;check.ok(blocked>=8,'门神应当格挡 '+blocked);
    check.ok(fired.get('warrior0:gate')>0);check.ok(Math.abs(khSuTaken(g,p)-.85)<1e-9);
  }
  {
    fired.clear();const {g,p}=stage('paladin',0);step(g,.1,false);p.hp=Math.round(p.hpMax*.5);
    for(let i=0;i<3;i++){doSkill(g,p,'pl_ground',p);step(g,2,false)}
    check.ok(fired.get('paladin0:lamp')>0&&got(g,p,true)[0]>0,'灯油回血、重泉灯');
  }
  // —— 治疗 ——
  botAI=()=>{};
  function ward(cls,ti){
    const s=stage(cls,ti);const low=[1,2].map(i=>{const u=mkHero(s.g,charStats(hero('hunter',0,[0,0,0,0,0,0])),40*i,60,false);u.hp=Math.round(u.hpMax*.3);return u});
    step(s.g,.1,false);return {...s,low};
  }
  for(const [cls,ti,spell,kind] of [['paladin',1,'pl_light','dawn'],['priest',0,'p_mend','baize'],['priest',1,'p_ward','veil']]){
    fired.clear();const {g,p,low,es}=ward(cls,ti);
    for(let i=0;i<14;i++){
      p.res=p.resMax;for(const u of low)u.hp=Math.round(u.hpMax*.3);
      doSkill(g,p,spell,low[0]);if(spell==='p_mend')doSkill(g,p,'p_prayer',p);
      if(spell==='p_ward')for(let k=0;k<60&&low[0].shield>0;k++)dealDmg(g,es[0],low[0],900,{raw:1});
      step(g,1.1,false);
    }
    check.ok(fired.get(cls+ti+':'+kind)>0,cls+ti+' 六件');check.ok(got(g,p,true)[0]>0,cls+ti+' 四件的治疗');
  }
  // —— 队友穿着同一套独立触发，竞技场不触发 ——
  {
    const {g,p}=stage('mage',0),mate=mkHero(g,charStats(hero('mage',0)),20,20,false);step(g,20,true);check.ok(mate.khSu&&p.khSu&&mate.khSu!==p.khSu);
    check.ok(khSuOn(g,p));for(const k of ['arena','bg']){g.kind=k;check.ok(!khSuOn(g,p)&&!khSuOn(g,mate))}
  }
  // —— 团灭、换装以后清干净 ——
  {
    const {g,p,ch}=stage('mage',0);step(g,30,true);check.ok(p.khSu);
    ch.eq.head=greenFor('mage','head',19);refreshHero(g,charStats(ch));check.equal(p.khSu,null);check.equal(p.flags.khSu6,undefined);
  }
  mobAI=realMob;botAI=realBot;ev=realEv;
  for(const [,[g,e]] of samples)khSuFX(g,e);
  check.ok(FX.rings.length>0&&FX.texts.length>0,'套装特效进了画面队列');
  return samples.size;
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
console.log('通过 · 团本套装：混穿计件、2 件属性、18 系文字、13 系输出手动与全自动、坦克与治疗、'+context.result+' 种画面事件、队友独立计算、竞技场不生效、换装清空');

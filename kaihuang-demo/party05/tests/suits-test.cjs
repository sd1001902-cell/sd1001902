'use strict';
// node tests/suits-test.cjs [index.html]。团本套装：4096 种混穿计件、2/4/6 件、18 个天赋的 4 件和 6 件各自生效、竞技场不生效、掉档提示。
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
  // 穷举六个槽位的无套装、T1、T2、T3，普通和英雄穿插。
  const mixed=hero('mage',0);
  for(let mask=0;mask<4096;mask++){
    const c=[0,0,0,0];
    parts.forEach((slot,i)=>{
      const tier=mask>>(i*2)&3;
      if(!tier){delete mixed.eq[slot];return}
      const id='set'+tier+'_mage_'+slot;
      mixed.eq[slot]=i%2?khHeroItemId(id):id;c[tier]++
    });
    check.deepEqual(khSuitCounts(mixed),c);
    const st=charStats(mixed);
    for(const n of [2,4,6]){
      const best=[3,2,1].find(t=>c[t]>=n)||0;
      check.equal(khSuitRank(c,n),best);
      check.equal(st.flags['khSu'+n]||0,best);
      for(const t of [1,2,3])check.equal(khV2(st,t,n),c[t]>=n)
    }
  }
  mixed.lv=39;check.equal(charStats(mixed).flags.khSu2,undefined);
  // —— 文字：20 系三档都有，没有空值和坏小数 ——
  for(const cls of CLS_ALL)for(let ti=0;ti<TREE[cls].length;ti++)for(const t of [1,2,3]){
    const L=khSuitLines(cls,ti,t);check.deepEqual(L.map(x=>x.n),[2,4,6]);
    for(const x of L)check.ok(x.name&&x.text.length>8&&!/undefined|NaN|\d\.\d{2,}/.test(x.text),cls+ti+' '+x.text);
  }
  // —— 换下会掉什么 ——
  {
    const ch=hero('mage',0),plain=ITEM[greenFor('mage','head',19)];
    check.match(khSetLoss(ch,plain),/6 件/);check.match(khSetLoss(ch,'set2_mage_head'),/T3 套装 6 件/);check.equal(khSetLoss(ch,khHeroItemId('set3_mage_head')),'');
    check.equal(khSetInfo(ch,'set2_mage_head').next,1);check.ok(khSetTip(ch,'set3_mage_head').includes('6/6'));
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
    const total=on=>[45119,47030,48941].reduce((sum,seed)=>{
      const {g,p}=stage(cls,ti,{seed,n:1});
      if(!on)for(const prop of ['khSuC','khSu2','khSu4','khSu6'])delete p.flags[prop];
      step(g,90,true);return sum+p.dmg
    },0);
    const k=total(true)/total(false);check.ok(k>1.1&&k<1.45,key+' T3 '+k.toFixed(3));gain.push(key+' '+((k-1)*100).toFixed(1));
  }
  console.log('完整 T3 相对同属性无套装提升 %，单体木桩三种子',gain.join('  '));
  // 坦克与治疗的吸收、减伤、有效治疗详见 suit-v2-holy / suit-v2-melee。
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
console.log('通过 · 团本套装：4096 种混穿计件、2/4/6 件、20 系文字、13 系输出手动与全自动、'+context.result+' 种画面事件、队友独立计算、竞技场不生效、换装清空');

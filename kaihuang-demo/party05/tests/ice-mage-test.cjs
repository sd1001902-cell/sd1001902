'use strict';
// node tests/ice-mage-test.cjs [index.html]。冰系主修：冰刺是主要伤害，爆发给五层玄霜、寒弹不再瞬发，全自动不比手动强，队友和对战不变。
// 只用内存里的临时角色，不写真实存档。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

function run(){
  loadGame();SND_ON=false;
  function hero(lv=40){
    const ch=newChar('seal','human','mage','冰法');ch.lv=lv;
    for(const b of [1,0])for(const t of TREE.mage[b].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    check.ok(khMainSet(ch,1));
    for(const s of SLOTS)ch.eq[s]=ITEM['set3_mage_'+s]?'set3_mage_'+s:greenFor('mage',s,19);
    return ch;
  }
  const realMob=mobAI;mobAI=()=>{};
  function stage(seed=45119,auto=false){
    const st=charStats(hero());delete st.flags.khSuC;delete st.flags.khSu2;delete st.flags.khSu4;delete st.flags.khSu6;
    const g=baseG('field',seed,{auto});g.khBasic=false;g.pull=true;g.calm=0;g.manual=!auto;g.led=ledNew();
    const p=mkHero(g,st,-200,0,true),e=mkMob(g,'t_fei',40,0,0,{face:0});e.combat=true;e.hp=e.hpMax=1e10;p.target=e.id;g.boss=e;
    return {g,p,e};
  }
  function step(g,secs){
    for(let i=0;i<secs/TICK;i++){
      if(!g.auto){soloAI(g,g.player,TICK);if(g.t>1&&!(g.player.cds[g.player.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS)}
      tickG(g);g.ev.length=0;
    }
  }
  const stacks=g=>khReady(g,'m_ice')?.stacks||0;
  // —— 爆发：五层玄霜，寒弹照常读条，打中必得一层 ——
  {
    const {g,p,e}=stage();tickG(g);check.equal(stacks(g),0);
    check.equal(castSk(g,p,p.sk[SK_SLOTS]),'ok');check.equal(stacks(g),5);
    for(let n=4;n>=2;n--){p.gcd=0;check.equal(castSk(g,p,'m_ice'),'ok');check.equal(stacks(g),n)}
    g.proj.length=0;addBuff(e,'chill',9);p.gcd=0;check.equal(castSk(g,p,'m_bolt'),'ok');check.ok(p.cast?.dur>.5,'爆发里寒弹仍要读条');
    const rnd=g.rnd;g.rnd=()=>.99;const had=stacks(g);dealDmg(g,p,e,1000,{raw:1,khFrom:'m_frostbolt'});check.equal(stacks(g),had+1,'爆发里寒弹必得一层');
    // 平时不掷骰子：每次命中攒三成，攒满给一层，十次正好三层。最多存两层
    g.khBurst=null;khClear(g,'m_ice');
    for(const luck of [.99,0]){
      g.rnd=()=>luck;khPath(g,p).s.fing=undefined;const at=[];
      for(let i=1;i<=20;i++){dealDmg(g,p,e,1000,{raw:1,khFrom:i%2?'m_frostbolt':'m_ice'});if(stacks(g)){at.push(i);khClear(g,'m_ice')}}
      check.equal(at.join(),'2,6,9,12,16,19','攒够就给，和运气无关');
      for(let i=0;i<20;i++)dealDmg(g,p,e,1000,{raw:1,khFrom:'m_frostbolt'});check.equal(stacks(g),2,'平时最多两层');khClear(g,'m_ice');
    }
    g.rnd=rnd;
  }
  // —— 木桩：冰刺占大头，全自动也放冰刺、不比手动强 ——
  const seeds=[45119,47030,48941,50852],sum={};
  for(const auto of [false,true]){
    let ice=0,bolt=0,dmg=0;
    for(const seed of seeds){const {g,p}=stage(seed,auto);step(g,90);const d=g.led.m[p.id].d;ice+=d.m_ice||0;bolt+=d.m_bolt||0;dmg+=p.dmg}
    sum[auto?'auto':'manual']={ice:ice/dmg,bolt:bolt/dmg,dps:dmg/90/seeds.length};
  }
  check.ok(sum.manual.ice>.5&&sum.manual.bolt<.4,'手动冰刺占比 '+sum.manual.ice.toFixed(2));
  check.ok(sum.auto.ice>.35,'全自动冰刺占比 '+sum.auto.ice.toFixed(2));
  check.ok(sum.auto.dps<sum.manual.dps*.98&&sum.auto.dps>sum.manual.dps*.75,'全自动 '+Math.round(sum.auto.dps)+' 手动 '+Math.round(sum.manual.dps));
  // —— 全自动照常触发主修，玩家伤害额外乘冰系自动系数。治疗和队友不乘 ——
  {
    const {g,p,e}=stage();const o=k=>({khFrom:k});
    const manual=heroMul(g,p,e,{}),heal=khSpecScale(g,p,'heal');
    const shot=heroMul(g,p,e,o('m_shatter'));
    check.equal(khSpecScale(g,p,'dmg'),.76);
    g.auto=true;
    check.ok(Math.abs(heroMul(g,p,e,{})/manual-.90)<1e-9,'冰系全自动伤害保留九成');
    check.ok(Math.abs(heroMul(g,p,e,o('m_shatter'))/shot-.90)<1e-9,'冰系强化伤害只乘一次自动系数');
    check.equal(khSpecScale(g,p,'heal'),heal);
    g.auto=false;
    const mate=mkHero(g,charStats(hero()),30,30,false);
    const teammate=heroMul(g,mate,e,{});g.auto=true;
    check.equal(heroMul(g,mate,e,{}),teammate);g.auto=false;
    check.ok(Math.abs(heroMul(g,mate,e,o('m_frostbolt'))/heroMul(g,mate,e,{})-1-.2*khSuitK('mage1',3))<1e-9,'队友仅吃 T3 两件寒弹增伤');check.ok(heroMul(g,p,e,o('m_shatter'))>heroMul(g,p,e,o('m_frostbolt'))*2);
  }
  // —— 自动寒弹快读完时按冰刺：寒弹先打出去，冰刺紧跟着放 ——
  {
    const {g,p}=stage();g.khBasic=true;tickG(g);for(let i=0;i<200&&!(p.cast?.khBasic&&p.cast.dur-p.cast.t<.3&&!(p.gcd>0));i++){khClear(g,'m_ice');p.gcd=Math.min(p.gcd,p.cast?p.cast.dur-p.cast.t-.25:p.gcd);tickG(g)}
    check.ok(p.cast?.khBasic,'自动寒弹在读条');p.cds.m_ice=0;khArcIce(g,p,khPath(g,p));g.ev.length=0;const seen=[];
    g.input.press.push(p.sk.indexOf('m_ice'));for(let i=0;i<40&&seen.length<2;i++){tickG(g);for(const e of g.ev)if(e.k==='sk'&&e.u===p.id)seen.push(e.id);g.ev.length=0}
    check.deepEqual(seen.slice(0,2).join(),'m_bolt,m_ice','寒弹先出手，冰刺紧跟着放：'+seen.join());
  }
  // —— 竞技场不吃主修系数，也不吃冰系倍率 ——
  {
    const {g,p,e}=stage();const field=heroMul(g,p,e,{khFrom:'m_shatter'});g.kind='arena';
    check.equal(heroMul(g,p,e,{khFrom:'m_shatter'}),heroMul(g,p,e,{}));check.equal(heroMul(g,p,e,{khFrom:'m_frostbolt'}),heroMul(g,p,e,{}));
    check.ok(Math.abs(field/heroMul(g,p,e,{})-.76*KH_ICE.shatter)<1e-9);check.equal(khSpecScale(g,p,'dmg'),1);
  }
  // —— 学了寒魄，图标、颜色、统计里的名字和读条手势都换成冰的；没学还是炎弹 ——
  {
    const f={t_frostbolt:1};
    check.ok(ICO.has('frostbolt')&&ICO.has('abyss'));check.equal(khBarArt('m_bolt',SK.m_bolt,f).ic,'frostbolt');
    check.equal(khBarArt('m_bolt',SK.m_bolt,{}),SK.m_bolt);check.equal(khBarArt('m_bolt',SK.m_bolt),SK.m_bolt);check.equal(khBarArt('m_ice',SK.m_ice,f),SK.m_ice);
    check.match(khSkAttr('m_bolt',f),/data-art="frostbolt"/);check.equal(khSkAttr('m_bolt',{}),'data-sk="m_bolt"');
    check.equal(khPoseId({flags:f},'m_bolt'),'m_frostbolt');check.equal(khPoseId({flags:{}},'m_bolt'),'m_bolt');check.equal(khPoseId({flags:f},'m_ice'),'m_ice');
    const r={t_firering:1};check.ok(ICO.has('firering'));check.equal(khBarArt('m_ring',SK.m_ring,r).ic,'firering');check.equal(khBarArt('m_ring',SK.m_ring,f),SK.m_ring);check.equal(khPoseId({flags:r},'m_ring'),'m_firering');check.equal(TAL.m19.ic,'firering');
    check.equal(SK.m_abyss.ic,'abyss');check.equal(SK.m_freeze.ic,'freeze');
  }
  mobAI=realMob;
  return '手动冰刺 '+Math.round(sum.manual.ice*100)+'%、寒弹 '+Math.round(sum.manual.bolt*100)+'%，全自动是手动的 '+Math.round(sum.auto.dps/sum.manual.dps*100)+'%';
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
  .runInNewContext(context,{timeout:120000});
console.log('通过 · 冰系主修：爆发五层玄霜、寒弹照常读条、队友独立计件。'+context.result);

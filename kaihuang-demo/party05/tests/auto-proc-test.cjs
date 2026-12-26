'use strict';
// node tests/auto-proc-test.cjs [index.html]。全自动照常触发主修强化，野外维持原有倍率，五人本与秘境按本人面板。
// 18 个主修各打一段木桩。手动、基础自动、团本、竞技场、战场和电脑队友不吃全自动的折扣。只用内存里的临时角色。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

function run(){
  loadGame();SND_ON=false;
  // 木桩单体的目标：全自动 ÷ 手动循环。原来就不止九成的保持原样
  const want={warrior:[.99,.9,.9],paladin:[.98,.96,.9],hunter:[.9,.9,1],rogue:[.9,.96,.98],priest:[.98,.9,.9],mage:[.92,.9,.95]};
  const roleAt=(cls,ti)=>TREE[cls][ti].role||'dps';
  function hero(cls,ti){
    const ch=newChar('seal','human',cls,'全自动');ch.lv=40;
    for(const b of botTrees(cls,ti))for(const t of TREE[cls][b].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    check.ok(khMainSet(ch,ti));
    for(const s of SLOTS){const id=ITEM['set1_'+cls+'_'+s]?'set1_'+cls+'_'+s:greenFor(cls,s,19);if(ITEM[id])ch.eq[s]=id}
    const core=khOrangeId(cls,ti);ch.eq[ITEM[core].slot]=core;ch.khOrT={[core]:1};
    return ch
  }
  const realMob=mobAI;
  function stage(cls,ti,mode,seed=45119){
    const auto=mode==='auto',g=baseG('field',seed,{auto});g.khBasic=mode==='basic';g.pull=true;g.calm=0;g.manual=!auto;
    const p=mkHero(g,charStats(hero(cls,ti)),0,0,true),b=mkMob(g,'t_fei',40,0,0,{face:0});
    b.combat=true;b.hp=b.hpMax=1e10;b.def={...b.def,prio:undefined};p.target=b.id;g.boss=b;
    p.x=p.px=CLS[cls].auto?.melee?-(b.r+p.r+8):cls==='hunter'?-280:-140;if(p.pet)p.pet.x=p.pet.px=p.x-30;
    for(const c of CLS_LIST)g.pb[CLS[c].buff]=999;
    return {g,p,b}
  }
  // hurt：坦克挨打、治疗的队友掉血（护佑还要盾被打破），才轮得到他们的强化。猎人逐风要走着射，木桩左右挪
  function fight(cls,ti,mode,seed,secs,hurt){
    mobAI=()=>{};
    const {g,p,b}=stage(cls,ti,mode,seed),role=roleAt(cls,ti),F=Math.round(secs/TICK),out={offer:0,use:0};
    const mates=hurt&&role==='heal'?[0,1,2].map(i=>{const m=mkHero(g,charStats(hero('warrior',1)),-60,40+i*30,false);m.dummy=1;return m}):[];
    for(let i=0;i<F;i++){
      b.hp=Math.round(b.hpMax*(1-i/F));
      if(mode==='manual'){soloAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my;if(g.t>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS)}
      if(hurt&&i%45===0){
        if(role==='tank'){p.hp=p.hpMax;dealDmg(g,b,p,p.hpMax*.3/(b.pow*b.dmgK),{melee:1,phys:1})}
        for(const [k,m] of mates.entries()){m.hp=Math.round(m.hpMax*(i%90?.9:[.4,.6,.7][k]));if(ti===1)dealDmg(g,b,m,m.hpMax*.3,{raw:1})}
        if(cls==='hunter'&&ti===2)b.x=b.px=i%90?0:700;
      }
      tickG(g);
      for(const e of g.ev)if(e.u===p.id){if(e.k==='khProc')out.offer++;if(e.k==='khProcUse')out.use++}
      g.ev.length=0
    }
    check.ok(Number.isFinite(p.dmg)&&p.dmg>0);
    return {...out,dmg:p.dmg,heal:p.heal}
  }
  const botAct0=botAI;botAI=(g,u,dt)=>{if(!u.dummy)botAct0(g,u,dt)};
  // —— 有强化的主修全自动都亮过、也都用掉了 ——
  const lines=[];
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
    const r=fight(cls,ti,'auto',45119,60,true);
    check.ok(r.offer>0&&r.use>0,cls+ti+' 全自动没触发主修强化：亮 '+r.offer+' 用 '+r.use);
  }
  // —— 木桩单体的比值 ——
  const seeds=[45119,47030,48941];
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
    const sum=mode=>seeds.reduce((n,s)=>n+fight(cls,ti,mode,s,100,roleAt(cls,ti)==='tank').dmg,0),k=sum('auto')/sum('manual');
    check.ok(Math.abs(k-want[cls][ti])<=.06&&k<1.03,cls+ti+' 全自动是手动的 '+k.toFixed(3)+'，应在 '+want[cls][ti]+' 上下');
    lines.push(cls+ti+' '+k.toFixed(2));
  }
  // —— 野外保留原倍率。普通五人本和秘境使用相同的自动与手动伤害倍率 ——
  for(const cls of CLS_LIST)for(let ti=0;ti<3;ti++){
    const {g,p,b}=stage(cls,ti,'manual'),mate=mkHero(g,charStats(hero(cls,ti)),p.x,p.y,false);
    mate.target=p.target; // 惩戒区分主副目标，猎人按距离计算。
    for(const kind of ['field','dungeon','arena','bg']){
      g.kind=kind;g.auto=false;const pve=kind==='field'||kind==='dungeon';
      const read=()=>[khSpecScale(g,p,'dmg'),khSpecScale(g,p,'heal'),khSpecScale(g,p,'ward'),heroMul(g,mate,b,{})],hand=read();
      const own=heroMul(g,p,b,{});g.auto=true;const now=read();
      check.deepEqual(now.slice(1),hand.slice(1),cls+ti+' '+kind+' 治疗、护盾或队友变了');
      check.ok(Math.abs(now[0]/hand[0]-(kind==='field'?KH_AUTO_DMG[cls][ti]:1))<1e-9);
      check.ok(Math.abs(heroMul(g,p,b,{})/own-(kind==='field'?KH_AUTO_DMG[cls][ti]:1))<1e-9);
      check.equal(khProcActor(g,p),pve);check.equal(khProcActor(g,mate),kind==='dungeon');
      if(kind==='dungeon')check.equal(heroMul(g,mate,b,{}),heroMul(g,p,b,{}),cls+ti);
    }
  }
  // 折扣改成一半：手动、基础自动、竞技场、战场、团本一点不变，只有全自动跟着变
  const play=(g,secs,drive)=>{
    mobAI=realMob;G=g;for(let i=0;i<secs/TICK&&g.state==='play';i++){if(drive){soloAI(g,g.player,TICK);g.input.mx=g.player.mx;g.input.my=g.player.my}tickG(g);g.ev.length=0}
    return g.units.map(u=>[u.id,u.dmg,u.heal,u.hp].join(':')).join('|')
  };
  const raid=DG_LIST.find(k=>DUNGEON[k].raid),modes={
    手动:(c,t)=>fight(c,t,'manual',7,20).dmg,基础自动:(c,t)=>fight(c,t,'basic',7,20).dmg,
    竞技场:(c,t,ch)=>{const g=newArena(arenaStats(ch),arenaFoe(ch,mkRng(9),{cls:'mage',tree:1,tier:3}).ps,33,{lvl:3,lvlP:1});g.auto=true;return play(g,30)},
    战场:(c,t,ch)=>{const T=bgTeams(ch,mkRng(8)),g=newBg(T.a,T.b,71,{});g.auto=true;return play(g,20)},
    团本:(c,t,ch)=>{const g=newDungeon(charStats(ch),raid,991,{auto:true,done:[]});check.ok(!g.auto);return play(g,15,true)},
    全自动:(c,t)=>fight(c,t,'auto',7,20).dmg};
  for(const cls of CLS_LIST){
    const ti=TREE[cls].findIndex((_,i)=>roleAt(cls,i)==='dps'),ch=hero(cls,ti);CH=ch;
    const all=()=>Object.fromEntries(Object.entries(modes).map(([n,f])=>[n,f(cls,ti,ch)])),was=all(),keep=KH_AUTO_DMG[cls][ti];
    KH_AUTO_DMG[cls][ti]=.5;const now=all();KH_AUTO_DMG[cls][ti]=keep;
    for(const n in modes)check[n==='全自动'?'notDeepEqual':'deepEqual'](now[n],was[n],cls+ti+' '+n);
  }
  return lines.join('、');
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
  .runInNewContext(context,{timeout:240000});
console.log('通过 · 全自动主修强化：18 个主修都会触发，治疗、护盾、队友和其他模式不变。全自动 ÷ 手动：'+context.result);

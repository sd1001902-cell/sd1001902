'use strict';
// node tests/suits-ai-test.cjs [index.html]。真实集合石名册、实穿与战斗逻辑，内存临时角色。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');

function run(){
  loadGame();SND_ON=false;
  const ch=newChar('seal','human','mage','套装队长');ch.lv=40;addChar(ch);
  const slots=KH_WEAVE_PARTS.filter(Boolean),full=[3,3,3,3,3,3];
  function kit(c,tiers=full){
    const eq=khGuildStarter({c},40);
    tiers.forEach((t,i)=>eq[slots[i]]='set'+t+'_'+c+'_'+slots[i]);
    return {lv:40,eq,seen:[],log:[]}
  }
  function table(m,tiers=full){
    const g=baseG('field',45119,{auto:false});
    g.khBasic=false;g.pull=true;g.pullT=0;g.calm=0;g.manual=true;g.kind='dungeon';g.dg={lv:40};g.dgId='tiangui';
    g.tank=mkHero(g,botSheet('warrior',40),-40,0,false);mkHero(g,botSheet('priest',40),-180,0,false);
    const p=mkHero(g,charStats(CH),-180,12,true);
    mkHero(g,botSheet('mage',40),-180,-30,false);mkHero(g,botSheet('hunter',40),-180,30,false);
    const B=['warrior','priest',null,'mage','hunter'].map((c,i)=>c?{c,r:'human',n:'伙伴'+i,x:.92,sp:0}:null);
    const r=TREE[m.c][m.sp].role||'dps',j=r==='tank'?0:r==='heal'?1:3;
    if(m.id===undefined)(CH.khCrewGear||={})[khCrewKey(m.n,m.c,m.r)]=kit(m.c,tiers);
    B[j]=m;CH.meetStone={'5_0':B};check.ok(MEET.apply(g),'集合石应套用该计划');
    const u=g.party[j];check.equal(u.name,m.n);check.equal(u.tree,m.sp);check.equal(khSuKey(u),m.c+m.sp);
    const e=mkMob(g,'t_fei',40,0,0,{face:0});
    g.kind='field';g.led=ledNew();e.combat=true;e.hp=e.hpMax=1e10;g.boss=e;e.target=g.tank.id;
    for(const v of g.party)v.target=e.id;
    u.x=u.px=CLS[m.c].auto?.melee?-(e.r+u.r+6):-180;
    return {g,u,e,p}
  }
  const fixed=(c,sp)=>({c,r:'human',n:'固定'+c+sp,sp,x:.98});
  // 同一位社交角色穿着混搭套装。不会因有旧名单、历史图鉴或重复绑定获得额外加成。
  {
    const W=socWorld(),person=W.P.find(x=>x.f===CH.fac&&x.c==='mage');
    Object.assign(person,{khHost:CH.id,L:40,g:0,kit:kit('mage',[3,3,2,2,1,1])});
    const club=guildNew(CH,'同行会',0,0);
    club.mem.push({i:person.i,j:socDayN(socNow()),t:socNow()-1000});
    const m={c:person.c,r:person.r,n:person.n,sp:2,x:.9,id:person.i};
    const {g,u}=table(m),before=[u.pow,u.hpMax,u.crit,u.armor];
    check.equal(u.soc,m.id);check.equal(u.flags.khSu4,2);check.equal(u.flags.khSu6,1);
    check.equal(khSuState(u).key,'mage2');
    khGuildBind(u,true);check.deepEqual([u.pow,u.hpMax,u.crit,u.armor],before);
    person.kit=kit('mage',[3,3,2,2]);khGuildBind(u,true);
    check.equal(u.flags.khSu6,undefined);check.equal(u.flags.khSu4,2);check.equal(u.khSu,null);
    person.kit=kit('mage',[3,3]);khGuildBind(u,true);
    check.equal(u.flags.khSu4,undefined);check.ok(!khSuOn(g,u));
    const a=khGuildEffect(person,40,person.kit.eq,'dps');
    check.equal(a.two,3);
    const saved=KH_SU_STAT[3];KH_SU_STAT[3]=0;
    const base=khGuildEffect(person,40,person.kit.eq,'dps');KH_SU_STAT[3]=saved;
    check.ok(Math.abs((a.pow+1)/(base.pow+1)-(1+saved))<1e-8);
    check.ok(Math.abs((a.hp+1)/(base.hp+1)-(1+saved))<1e-8);
    check.equal(khGuildEffect(person,39,person.kit.eq,'dps').two,0);
    check.equal(khGuildEffect(person,40,kit('rogue').eq,'dps').two,0);
  }
  for(const [tiers,four,six] of [[[1,1],0,0],[[1,2,3,3],1,0],[[3,3,2,2,1,1],2,1]]){
    const {g,u}=table(fixed('mage',1),tiers);
    check.equal(u.flags.khSu4||0,four);check.equal(u.flags.khSu6||0,six);
    check.equal(khSuOn(g,u),!!four);
  }
  const kinds={warrior0:'gate',warrior1:'pillar',warrior2:'demon',paladin0:'lamp',paladin1:'dawn',paladin2:'sunwheel',hunter0:'sun',hunter1:'herd',hunter2:'miasma',rogue0:'kill',rogue1:'hydra',rogue2:'debt',priest0:'baize',priest1:'veil',priest2:'banner',mage0:'wings',mage1:'dragons',mage2:'drum'};
  const realBot=botAI;
  mobAI=()=>{};botPos=()=>true;
  for(const key in kinds){
    const {g,u,e,p}=table(fixed(key.slice(0,-1),+key.slice(-1)));
    check.equal(u.flags.khSu6,3,key);
    botAI=(g,v,dt)=>{if(v===u)realBot(g,v,dt)};
    const fired=new Set(),casts={};
    for(let i=0;i<120/TICK;i++){
      if(roleOf(u)==='heal')for(const v of g.party){
        v.hp=Math.round(v.hpMax*.58);
        if(v.shield>0||khSuVeilNow(g,v))dealDmg(g,e,v,Math.min(v.hp*.4,2000),{raw:1});
      }
      if(u===g.tank&&i%8===0){u.hp=Math.round(u.hpMax*.7);dealDmg(g,e,u,60,{melee:1,phys:1})}
      tickG(g);check.ok(Number.isFinite(u.dmg)&&Number.isFinite(u.heal));
      for(const o of g.ev)if(o.u===u.id){
        if(o.k==='khSu'){check.equal(o.key,key);fired.add(o.kind)}
        if(o.k==='sk')casts[o.id]=(casts[o.id]||0)+1
      }
      g.ev.length=0;
    }
    const L=g.led.m[u.id]||{};
    check.ok(fired.has(kinds[key]),key+' 未使用六件套 '+kinds[key]+'，技能 '+JSON.stringify(casts));
    check.ok(Object.keys(casts).length>=2&&u.khSu!==p.khSu,key+' 应有自己的施法和计数');
    if(['hunter0','hunter1','hunter2','warrior2'].includes(key))check.ok(L.d?.khsu4>0,key+' 四件伤害');
    if(['warrior1','warrior2','paladin2','hunter0','hunter1','hunter2','rogue1','rogue2','priest2','mage0','mage1','mage2'].includes(key))
      check.ok(L.d?.khsu6>0,key+' 六件伤害');
    if(roleOf(u)==='heal')check.ok(L.h?.khsu4>0&&L.h?.khsu6>0,key+' 两档治疗量');
    if(key==='paladin0')check.ok(L.h?.khsu4>0,key+' 四件自疗');
  }
  botAI=realBot;
  // 两位牧师的天幕与橙装、普通盾同在时按实际吸收记账，过期和换人只撤掉对应来源。
  {
    const {g,u,e,p}=table(fixed('priest',1));
    const second=mkHero(g,botSheet('priest',40),p.x+10,p.y,false);
    second.flags={...second.flags,khBranch:2,khSu4:3,khSu6:3};
    khSuVeil(g,u,p,120,4);khSuVeil(g,u,p,140,4);khSuVeil(g,second,p,80,6);
    Object.assign(p,{khOrSh:50,khOrShT:g.t+8,khOrShBy:p.id,khOrShK:'lotus',shield:45,shU:p.id,shK:'p_ward'});
    check.equal(khSuVeilNow(g,p),220);
    g.led.at(p.id,'other');dealDmg(g,e,p,550,{raw:1});
    check.equal(g.led.m[u.id].h.khsu6,140);check.equal(g.led.m[second.id].h.khsu6,80);
    check.equal(u.heal,140);check.equal(second.heal,80);check.equal(p.heal,50);
    check.equal(p.khOrSh,0);check.equal(p.shield,0);check.equal(khSuVeilNow(g,p),0);
    check.equal(g.led.cu,p.id);check.equal(g.led.ck,'other');
    khSuVeil(g,u,p,140,4);khSuVeil(g,second,p,80,6);
    crewSet(g,u,botSheet('mage',40));check.equal(khSuVeilNow(g,p),80);check.equal(u.khSu,null);
    g.t+=6;check.equal(khSuVeilNow(g,p),0);
    khSuVeil(g,second,p,99);khSuState(second).n=2;ev(g,{k:'wipe'});
    check.equal(second.khSu,null);check.equal(khSuVeilNow(g,p),0);
  }
  // 两名坦克的相同光环按最高一层结算，各自的格挡计数和位置独立。
  {
    const {g,u,p}=table(fixed('warrior',0));
    const second=mkHero(g,botSheet('warrior',40),u.x+20,u.y,false);
    second.flags={...second.flags,khBranch:1,khSu4:2,khSu6:2};
    const a=khSuState(u),b=khSuState(second);
    khSuBlocked(g,u);check.equal(a.n,1);check.equal(b.n,0);
    a.until=b.until=g.t+5;
    check.equal(khSuTaken(g,u),1-KH_SU_V.warrior0.taken);
    check.equal(khSuTaken(g,p),1-KH_SU_V.warrior0.ally);
    u.x=999;check.equal(khSuTaken(g,p),1-KH_SU_V.warrior0.ally*khSu6(second));
    khSuReset(g,second);check.equal(khSuTaken(g,p),1);check.ok(u.khSu===a);
  }
  // 玩家和同主修队友同时出手，不能读取对方的层数、技能来源或追加伤害。
  {
    const {g,u,p,e}=table(fixed('mage',0));
    p.flags={...p.flags,khBranch:1,khSu4:3,khSu6:3};
    const a=khSuState(u),b=khSuState(p);
    a.n=0;b.n=0;
    for(let i=0;i<2;i++)ev(g,{k:'sk',u:u.id,id:'m_pyro',t:e.id});
    check.equal(b.n,0);check.ok(a.n!==0||a.until>g.t);
    a.until=b.until=g.t+4;
    for(const v of [p,u]){
      ledRun(g,v,'m_bolt',dealDmg,null,[g,v,e,300,{khFrom:'m_bolt',nocrit:1}],0);
      khOrFlush(g);
      const D=g.led.m[v.id].d;
      check.ok(D.khsu6>0&&D.m_bolt>0);
      check.equal(g.ev.filter(o=>o.k==='khSu'&&o.kind==='spark'&&o.u===v.id).length,1);
    }
    check.ok(!g.khOrQ?.length&&!g.khOrBusy);
    khSuReset(g,p);check.ok(u.khSu===a);check.equal(p.khSu,null);
  }
  // 冰法只消费本人获得的寒冰指，在走位时能触发连刺。
  {
    const {g,u,e}=table(fixed('mage',1));
    khSuTick(g,u);u.khSu.finger=g.t+3;
    u.mx=1;botAct(g,u,e,[e],false,true);
    check.equal(u.khSu.finger,0);check.ok(g.proj.some(q=>q.s===u.id&&q.khFrom==='m_shatter'));
    g.t+=2.7;u.gcd=u.cds.m_ice=0;botAct(g,u,e,[e],false,true);
    check.equal(u.khSu.chain,1);check.ok(khSuMul(g,u,e,{khFrom:'m_ice'})>1);
  }
  return Object.keys(kinds).length;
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
console.log('通过 · 集合石固定队、公会成员、混穿 2/4/6 件、'+context.result+' 系实战施法、双坦双牧、护盾归因、玩家与同主修 AI 同场、换人与团灭清空');

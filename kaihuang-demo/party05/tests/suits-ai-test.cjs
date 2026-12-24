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
    check.equal(u.soc,m.id);check.deepEqual(u.flags.khSuC,[0,2,2,2]);
    check.equal(u.flags.khSu2,3);check.equal(u.flags.khSu4,undefined);check.equal(u.flags.khSu6,undefined);
    const original=khSuState(u);check.equal(original.key,'mage2');
    khGuildBind(u,true);check.deepEqual([u.pow,u.hpMax,u.crit,u.armor],before);
    check.equal(khSuState(u),original);
    person.kit=kit('mage',[3,3,2,2,2,2]);khGuildBind(u,true);
    check.equal(u.flags.khSu6,undefined);check.equal(u.flags.khSu4,2);check.equal(u.khSu,null);
    person.kit=kit('mage',[3,3]);khGuildBind(u,true);
    check.equal(u.flags.khSu4,undefined);check.ok(khSuOn(g,u));
    const a=khGuildEffect(person,40,person.kit.eq,'dps');
    check.equal(a.two,3);
    check.equal(a.four,0);check.equal(a.six,0);
    person.kit=kit('mage',[3,2,1]);khGuildBind(u,true);
    check.ok(!khSuOn(g,u));check.equal(u.flags.khSuC,undefined);
    check.equal(khGuildEffect(person,39,person.kit.eq,'dps').two,0);
    check.equal(khGuildEffect(person,40,kit('rogue').eq,'dps').two,0);
  }
  for(const [tiers,two,four,six] of [
    [[1,1],1,0,0],[[1,2,3,3],3,0,0],[[3,3,2,2,1,1],3,0,0],
    [[1,1,1,1,3,3],3,1,0],[[3,3,3,3,2,2],3,3,0],[[1,2,3],0,0,0]
  ]){
    const {g,u}=table(fixed('mage',1),tiers);
    check.equal(u.flags.khSu2||0,two);check.equal(u.flags.khSu4||0,four);check.equal(u.flags.khSu6||0,six);
    check.equal(khSuOn(g,u),!!two);
  }
  const kinds={warrior0:'gate',warrior1:'pillar',warrior2:'demon',paladin0:'lamp',paladin1:'dawn',paladin2:'sunwheel',hunter0:'sun',hunter1:'herd',hunter2:'miasma',rogue0:'kill',rogue1:'hydra',rogue2:'debt',priest0:'baize',priest1:'veil',priest2:'banner',mage0:'wings',mage1:'dragons',mage2:'drum'};
  const realBot=botAI;
  mobAI=()=>{};botPos=()=>true;
  for(const key in kinds)for(let tier=1;tier<=3;tier++){
    const {g,u,e,p}=table(fixed(key.slice(0,-1),+key.slice(-1)),Array(6).fill(tier));
    check.equal(u.flags.khSu6,tier,key);
    botAI=(g,v,dt)=>{if(v===u)realBot(g,v,dt)};
    const fired=new Set(),casts={};
    for(let i=0;i<120/TICK;i++){
      if(roleOf(u)==='heal')for(const v of g.party){
        v.hp=Math.round(v.hpMax*.58);
        if(v.shield>0||khSuVeilNow(g,v)||i%30===0)dealDmg(g,e,v,Math.min(v.hp*.4,2000),{raw:1});
      }
      if(u===g.tank&&i%8===0){u.hp=Math.round(u.hpMax*.7);dealDmg(g,e,u,60,{melee:1,phys:1})}
      tickG(g);check.ok(Number.isFinite(u.dmg)&&Number.isFinite(u.heal));
      for(const o of g.ev)if(o.u===u.id){
        if(o.k==='khSu'&&o.tier){check.equal(o.key,key);check.equal(o.tier,tier);fired.add(o.kind)}
        if(o.k==='sk')casts[o.id]=(casts[o.id]||0)+1
      }
      g.ev.length=0;
    }
    const L=g.led.m[u.id]||{};
    check.ok(fired.has(kinds[key]),key+' T'+tier+' 未使用六件套 '+kinds[key]+'，技能 '+JSON.stringify(casts));
    check.ok(Object.keys(casts).length>=2&&u.khSu!==p.khSu,key+' 应有自己的施法和计数');
    const name=key+' T'+tier;
    if(roleOf(u)==='dps')check.ok(L.d?.khsu6>0,name+' 六件伤害');
    if(roleOf(u)==='heal')check.ok(L.h?.khsu6>0,name+' 六件治疗或吸收');
    if(['rogue0','rogue2','hunter2'].includes(key)||tier===2&&['warrior1','warrior2','hunter0','hunter1','rogue1','mage0','mage1','paladin2'].includes(key))
      check.ok(L.d?.khsu4>0,name+' 四件伤害');
    if(tier===1&&['warrior0','paladin0'].includes(key))check.ok(L.h?.khsu4>0&&L.h?.khsu6>0,name+' 四件自疗与六件吸收');
    if(tier===2&&key==='paladin1')check.ok(L.h?.khsu4>0,name+' 灯盏救急');
  }
  botAI=realBot;
  // 两位牧师的天幕与橙装、普通盾同在时按实际吸收记账，过期和换人只撤掉对应来源。
  {
    const {g,u,e,p}=table(fixed('priest',1));
    const second=mkHero(g,botSheet('priest',40),p.x+10,p.y,false);
    second.flags={...second.flags,khBranch:2,khSu4:3,khSu6:3};
    // 传入满力度的量，换算后仍是 120、140、80。
    const full=1/khSuitK('priest1',3);
    khSuVeil(g,u,p,120*full,4);khSuVeil(g,u,p,140*full,4);khSuVeil(g,second,p,80*full,6);
    Object.assign(p,{khOrSh:50,khOrShT:g.t+8,khOrShBy:p.id,khOrShK:'lotus',shield:45,shU:p.id,shK:'p_ward'});
    check.equal(khSuVeilNow(g,p),220);
    g.led.at(p.id,'other');dealDmg(g,e,p,550,{raw:1});
    check.equal(g.led.m[u.id].h.khsu6,140);check.equal(g.led.m[second.id].h.khsu6,80);
    check.equal(u.heal,140);check.equal(second.heal,80);check.equal(p.heal,50);
    check.equal(p.khOrSh,0);check.equal(p.shield,0);check.equal(khSuVeilNow(g,p),0);
    check.equal(g.led.cu,p.id);check.equal(g.led.ck,'other');
    khSuVeil(g,u,p,140*full,4);khSuVeil(g,second,p,80*full,6);
    crewSet(g,u,botSheet('mage',40));check.equal(khSuVeilNow(g,p),80);check.equal(u.khSu,null);
    g.t+=6;check.equal(khSuVeilNow(g,p),0);
    khSuVeil(g,second,p,99);khSuState(second).n=2;ev(g,{k:'wipe'});
    check.equal(second.khSu,null);check.equal(khSuVeilNow(g,p),0);
  }
  // 两名铁壁各自召唤山神，重叠的队友减伤只生效一份。
  {
    const {g,u,p,e}=table(fixed('warrior',0));
    const second=mkHero(g,botSheet('warrior',40),u.x+20,u.y,false);
    second.flags={...second.flags,khBranch:1,khSuC:[0,0,0,6],khSu2:3,khSu4:3,khSu6:3};
    const a=khSuState(u),b=khSuState(second);
    doSkill(g,u,'w_slash',e);check.equal(a.mountN,1);check.equal(b.mountN,undefined);
    for(let i=0;i<5;i++){
      if(i)doSkill(g,u,'w_slash',e);
      doSkill(g,second,'w_slash',e);
    }
    const hit=()=>khV2Receive(g,'guard',e,p,1000,{raw:1});
    check.ok(a.mountain>g.t&&b.mountain>g.t);
    const less=Math.round(1000*(1-.1*khSuitK('warrior0',3)));
    check.equal(hit(),less);
    u.x=999;check.equal(hit(),less);
    khSuReset(g,second);check.equal(hit(),1000);check.ok(u.khSu===a)
  }
  // 玩家和同主修队友同时出手。只按自己的焰心炎爆记次，巨型火球的来源不能串号。
  {
    const {g,u,p,e}=table(fixed('mage',0));
    p.flags={...p.flags,khBranch:1,khSuC:[0,0,0,6],khSu2:3,khSu4:3,khSu6:3};
    const a=khSuState(u),b=khSuState(p);
    function pyro(v){
      doSkill(g,v,'m_pyro',e,{data:{chain:1}});
      const q=g.proj.pop();
      check.equal(q.s,v.id);check.equal(q.khFrom,'m_pyro');
      ledRun(g,v,'m_pyro',khProjectileDamage,null,[g,v,e,q],0);khOrFlush(g)
    }
    pyro(u);pyro(u);check.equal(b.pyros,undefined);check.equal(a.pyros,2);
    pyro(p);pyro(p);pyro(p);check.ok(!g.led.m[u.id].d.khsu6);pyro(u);
    for(const v of [p,u]){
      const D=g.led.m[v.id].d;
      check.ok(D.khsu6>0&&D.m_pyro>0);
      check.equal(g.ev.filter(o=>o.k==='khSu'&&o.kind==='wings'&&o.tier===3&&o.u===v.id).length,1);
    }
    check.ok(!g.khOrQ?.length&&!g.khOrBusy);
    khSuReset(g,p);check.ok(u.khSu===a);check.equal(p.khSu,null);
  }
  // 冰法队友移动中使用本人的瞬发寒弹，不扣别人的充能。
  {
    const {g,u,e,p}=table(fixed('mage',1));
    khSuTick(g,u);u.khSu.instant=1;u.cds.m_ice=3;
    p.flags={...p.flags,khBranch:2,khSuC:[0,0,0,6],khSu2:3,khSu4:3,khSu6:3};khSuState(p).instant=2;
    u.mx=1;botAct(g,u,e,[e],false,true);
    check.equal(u.khSu.instant,0);check.equal(p.khSu.instant,2);
    check.ok(g.proj.some(q=>q.s===u.id&&q.khFrom==='m_frostbolt'));
  }
  return Object.keys(kinds).length*3;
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
console.log('通过 · 集合石固定队、公会成员、混穿 2/4/6 件、'+context.result+' 套实战施法、双坦双牧、护盾归因、玩家与同主修 AI 同场、换人与团灭清空');

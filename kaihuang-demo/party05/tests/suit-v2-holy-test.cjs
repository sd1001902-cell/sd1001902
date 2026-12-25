'use strict';
// node tests/suit-v2-holy-test.cjs [index.html]。只用内存中的战斗角色。
// k 是 khSuitK 取到的力度，期望值写满力度的数再乘 k。
const fs=require('node:fs'),vm=require('node:vm'),check=require('node:assert/strict');
function run(){
  function scene(cls,ti,tier,bot=false){
    function stats(name,tree,tiers){
      const ch=Object.assign(newChar('seal','human',name,'试装'),{lv:40});
      for(const branch of botTrees(name,tree))for(const t of TREE[name][branch].t)
        for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
      check(khMainSet(ch,tree));
      const parts=KH_WEAVE_PARTS.filter(Boolean);
      tiers.forEach((v,i)=>ch.eq[parts[i]]='set'+v+'_'+name+'_'+parts[i]);
      return charStats(ch)
    }
    const g=baseG('field',57,{}),other=stats('hunter',0,[]);
    g.pull=true;g.calm=0;g.led=ledNew();g.manual=true;g.rnd=()=>.99;
    const ps=stats(cls,ti,Array.isArray(tier)?tier:Array(6).fill(tier));
    const main=mkHero(g,bot?other:ps,0,0,true);
    const u=bot?mkHero(g,ps,10,0,false):main;
    const t=bot?main:mkHero(g,other,10,0,false);
    const mob=()=>{const b=mkMob(g,'t_fei',40,40,0);b.combat=true;b.hp=b.hpMax=1e8;return b};
    const e=mob();
    t.hpMax=t.hp=100000;u.hpMax=u.hp=100000;
    u.target=e.id;g.boss=e;e.target=u.id;u.ftarget=t.id;
    khSuTick(g,u);
    check(khSuOn(g,u));
    const s=u.khSu;
    const cast=(id,v,a)=>doSkill(g,u,id,v,a);
    const hit=(p,d)=>dealDmg(g,e,p,d,{raw:1});
    const step=n=>{for(let i=0;i<Math.round(n/TICK);i++){g.t+=TICK;g.tick++;khSuTick(g,u)}};
    function smite(v=e){
      cast('p_smite',v);
      const p=g.proj.pop();
      khProjectileDamage(g,u,v,p);khOrFlush(g)
    }
    const amount=(n=6,k='d')=>g.led.m[u.id]?.[k]?.['khsu'+n]||0;
    const k=Array.isArray(tier)?0:khSuitK(cls+ti,tier);
    return {g,u,t,e,mob,s,cast,hit,step,smite,amount,k}
  }
  {
    const {g,u,s,e,cast,amount,k}=scene('paladin',0,1);
    u.res=0;u.hp=50000;cast('pl_ground',u);
    for(let i=0;i<3;i++)cast('pl_strike',e);
    check.equal(s.embers,0);check(u.res>=24);check(amount()>0);
    check.equal(khSuVeilNow(g,u),10000*k);check.equal(amount(4,'h'),9000*k)
  }
  {
    const {g,u,e,s,cast,hit,step,k}=scene('paladin',0,2);
    u.cds.pl_ground=9;cast('pl_ground',u);
    check.equal(u.cds.pl_ground,7);check.equal(s.fire,0);
    hit(u,20000);const v=s.debts[0].left;
    check.equal(v,Math.round((v+100000-u.hp)*.3*k));check.equal(khSuVeilNow(g,u),0);cast('pl_strike',e);check.equal(s.fire,1);
    check.equal(s.debts[0].left,Math.round(v*.6));
    const hp=u.hp;step(5);check.equal(s.debts.length,0);check(Math.abs(hp-u.hp-v*.54)<3)
  }
  {
    const {g,u,t,e,s,cast,hit,k}=scene('paladin',0,3);
    const lost=()=>{const hp=u.hp;hit(u,5000);return hp-u.hp};
    cast('pl_ground',u);const first=lost();check(s.rescue);
    check.equal(first,Math.max(0,lost()-5000*k),'两秒内第二击不再抵消');
    for(let i=0;i<4;i++)cast('pl_strike',e);
    check(!s.rescue);check.equal(s.shared,20000*k);check.equal(s.personal,25000*k);
    t.hp=51000;hit(t,12000);const took=20000*k-s.shared;
    check(took>0);check.equal(took,Math.round((took+51000-t.hp)*.5*k));const left=s.shared;
    addBuff(t,'immune',3);hit(t,100000);check.equal(s.shared,left);
    for(let i=0;i<4;i++)cast('pl_strike',e);
    check.equal(s.shared,left);check(s.statueUntil>g.t)
  }
  {
    const {u,t,s,cast,step,amount}=scene('paladin',1,1);
    t.hp=20000;
    for(let i=0;i<3;i++)cast('pl_light',t);
    check(s.glows[t.id].double);check(amount(4,'h')>0);
    t.hp=t.hpMax;u.hp=10000;step(4);
    check(amount(6,'h')>0);check(!s.glows[t.id])
  }
  {
    const {u,t,s,cast,hit,step,amount}=scene('paladin',1,2,true);
    t.hp=15000;u.hp=30000;
    cast('pl_dawn',u);check.equal(s.lamps,1);
    for(let i=0;i<4;i++)cast('pl_light',t);
    check.equal(s.lamps,3);
    hit(t,100);hit(t,100);check.equal(s.lamps,2);
    step(1);hit(t,100);step(1);hit(t,100);
    check.equal(s.lamps,0);check(amount(6,'h')>0)
  }
  {
    const {g,u,t,s,cast,hit,step,amount,k}=scene('paladin',1,3);
    t.hp=15000;u.hp=12000;
    cast('pl_light',t);check(s.marks[t.id].until>g.t);
    hit(t,100);check.equal(amount(4,'h'),8000*k);
    for(let i=0;i<3;i++)cast('pl_dawn',u);
    check(s.until>g.t);t.hp=12000;hit(t,100);check(s.allNext>g.t);
    const next=s.allNext;step(1);check(amount(6,'h')>20000*k);
    for(let i=0;i<4;i++)cast('pl_dawn',u);
    check.equal(s.allNext,next)
  }
  {
    // 圣印按人分开：队友的满印不算满印审判，光锤也只叠自己的印
    const {u,t,e,s,cast,amount}=scene('paladin',2,1),mine=()=>hasBuff(e,'seal',u.id)?.n||0;
    addBuff(e,'seal',15,{by:t.id,n:3});cast('pl_judge',e);check(!s.charged);
    addBuff(e,'seal',15,{by:u.id,n:3});cast('pl_judge',e,{mult:1.4});
    check(s.charged);u.res=0;cast('pl_strike',e);
    check.equal(mine(),3);check.equal(hasBuff(e,'seal',t.id).n,3);check(!s.charged);check(u.res>=4);check(amount()>0)
  }
  {
    const {u,e,s,cast,step,amount}=scene('paladin',2,2);
    addBuff(e,'seal',15,{by:u.id,n:3});cast('pl_judge',e,{mult:1.4});
    const full=s.flame[e.id].v;check(full>0);check(hasBuff(e,'seal',u.id).n<3);
    cast('pl_judge',e);check(amount()>0);check(amount(4)>0);
    check(s.flame[e.id].v<full);step(4);check(!s.flame[e.id])
  }
  {
    const {u,e,s,cast,mob,amount,k}=scene('paladin',2,3,true);
    const t=mob();
    addBuff(e,'seal',15,{by:u.id,n:3});cast('pl_judge',e);check.equal(s.wheel,1);
    cast('pl_strike',t);check(amount(4)>0);
    addBuff(t,'seal',15,{by:u.id,n:3});cast('pl_judge',t);check.equal(s.wheel,0);
    // 转火保留日轮。命中当前目标和沿途的旧目标，审判本体只记一次。
    check(s.directHit>0);
    check.equal(amount(),Math.round(1.3*s.directHit*k)+Math.round(.8*s.directHit*k))
  }
  {
    const {u,t,s,cast,amount}=scene('priest',0,1);
    t.hp=20000;cast('p_hot',t);const hot=hasBuff(t,'hot',u.id),dur=hot.t;
    cast('p_ward',t);check.equal(s.buds,1);
    cast('p_mend',t);cast('p_mend',t);
    check(amount(4,'h')>0);check(amount(6,'h')>0);check.equal(hot.t,dur)
  }
  {
    const {g,u,t,s,cast,step,amount}=scene('priest',0,2);
    t.hp=10000;cast('p_hot',t);
    for(let i=0;i<4;i++){step(1);unitUpdate(g,t,1)}
    check.equal(s.drops,1);
    cast('p_prayer',u);check.equal(s.drops,0);check(amount(4,'h')>0);check(amount(6,'h')>0)
  }
  {
    const {g,u,t,s,cast,step,amount}=scene('priest',0,3);
    t.hp=10000;cast('p_hot',t);
    for(let i=0;i<3;i++){step(1);unitUpdate(g,t,1)}
    check.equal(khSuCast(g,u,'p_mend',1.5),0);
    cast('p_mend',t);check(!s.instant);check(amount(4,'h')>0);
    cast('p_bloom',u);t.hp=t.hpMax;step(3);check.equal(s.saved,2);
    t.hp=10000;step(1);check.equal(s.saved,0);check(amount(6,'h')>0)
  }
  {
    const {g,t,s,cast,hit,step,k}=scene('priest',1,1);
    cast('p_ward',t);const full=t.shield;
    hit(t,full*.25);const damaged=t.shield;step(1);check(Math.abs(t.shield-damaged-full*.2*k)<=1);
    hit(t,full*2);check(!s.wards[t.id]);
    check.equal(khSuVeilNow(g,t),Math.round(full*.45*k));
    step(1);check.equal(khSuVeilNow(g,t),Math.round(full*.45*k)+Math.round(full*.2*k))
  }
  {
    const {g,u,t,s,cast,hit,step,amount}=scene('priest',1,2);
    t.hp=30000;cast('p_prayer',u);check(t.shield>0);hit(t,10000);
    check(s.safe[t.id].until>g.t);
    u.cds.p_bell=15;cast('p_bell',t);
    check.equal(u.cds.p_bell,13);hit(t,3000);
    check(s.bell.amount>0);step(13);check(amount(6,'h')>0)
  }
  {
    const {g,u,t,s,cast,hit}=scene('priest',1,3);
    u.hp=20000;cast('p_ward',t);const full=t.shield;
    hit(t,100);check(!s.wards[t.id].first);hit(t,full*1.2);
    check(s.sky>0);check(khSuVeilNow(g,u)>0);
    const prev=s.sky;hit(t,100);check(s.sky<prev);
    cast('p_bell',t);const more=s.sky;cast('p_bell',t);
    check(more>prev);check.equal(s.sky,more)
  }
  {
    const {u,t,e,s,cast,smite,amount}=scene('priest',2,1);
    u.hp=40000;addBuff(e,'sear',8,{by:t.id,dps:70,acc:0});
    smite();check.equal(amount(4),0);
    for(let i=0;i<3;i++)smite();
    check.equal(s.ignited,1);cast('p_drain',e);
    check(amount(4)>0&&amount()>0&&amount(6,'h')>0)
  }
  {
    const {u,e,s,cast,smite,amount}=scene('priest',2,2,true);
    smite();cast('p_drain',e);cast('p_soulburn',e);
    check.equal(s.burns,2);smite();
    check.equal(s.burns,0);check.equal(hasBuff(e,'drain',u.id).t,6);check(amount()>0);
    cast('p_soulburn',e);cast('p_drain',e,{mult:1.4});
    const d=hasBuff(e,'drain',u.id),v=d.dps;
    smite();check.equal(d.dps,v);check.equal(d.t,8)
  }
  {
    const {u,e,s,cast,step,smite,amount,mob}=scene('priest',2,3);
    check.equal(s.souls,4);smite();cast('p_drain',e);step(1);check.equal(s.souls,5);
    u.cds.p_soulburn=4;u.res=0;smite();smite();check.equal(u.cds.p_soulburn,3);check.equal(u.res,2);
    const side=mob();u.res=0;
    cast('p_soulburn',e);check.equal(s.souls,0);check(amount()>0&&amount(4)>0);
    check.equal(u.res,10); // 5 缕加剩余双灼时间，按 10 缕封顶
    check(Math.abs(side.taken-.75*(amount()-side.taken))<=1);
    const prev=amount();cast('p_soulburn',e);
    check.equal(u.res,10);check(amount()>prev);
    check(Math.abs((amount()-prev)/prev-2.4/9.9)<.001)
  }
  {
    const {u,e,cast,smite,amount}=scene('priest',2,[2,2,3,3,3,3]);
    smite();cast('p_drain',e);u.res=0;
    cast('p_soulburn',e);check.equal(amount(),0);check.equal(u.res,0)
  }
  {
    const {u,s,e,cast,amount}=scene('paladin',2,[1,1,1,1,2,2]);
    addBuff(e,'seal',15,{by:u.id,n:3});cast('pl_judge',e);check(s.charged);
    u.res=0;cast('pl_strike',e);check.equal(u.res,10);check.equal(amount(),0)
  }
  // 走原有选择技能、读条、弹道和持续效果。定期制造伤口并补蓝，仅测效果能否由真实循环触发。
  mobAI=()=>{};botAI=()=>{};
  for(const bot of [false,true])for(const cls of ['paladin','priest'])for(let ti=0;ti<3;ti++)for(const tier of [1,2,3]){
    const {g,u,e,t,hit}=scene(cls,ti,tier,bot);
    g.tank=ti===0&&cls==='paladin'?u:t;
    let fired=0;
    for(let frame=0;frame<2400;frame++){
      if(frame%30===0){
        for(const p of [u,t]){
          p.hp=p.hpMax*(p===t?.25:.6);
          hit(p,10000)
        }
        u.res=u.resMax
      }
      botAct(g,u,e,[e],true);tickG(g);
      fired+=g.ev.filter(o=>o.u===u.id&&o.k==='khSu'&&o.tier===tier).length;
      g.ev.length=0
    }
    check(fired>0&&Number.isFinite(u.hp+u.heal+u.dmg),[cls,ti,tier,bot?'队友':'玩家'].join(' '))
  }
}
const file=process.argv[2]||'index.html';
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check(js);
vm.runInNewContext(js.replace('/* party05-end */',()=> '('+run.toString()+')()'),{
  check,console,window:{addEventListener(){}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},setInterval(){}
},{timeout:30000});
console.log('通过 · 骑士牧师 6 主修 × 3 档 × 玩家和队友 36 组实战循环，含混搭、转火、缓伤、破盾、触发计数和队友独立结算');

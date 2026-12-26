'use strict';
// node tests/war-attacks-test.cjs index.html。测试角色仅存在于 VM，不读存档。
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function run(){
  const {ok,equal:eq}=assert,execute='w_execute',rend='w_rend',tear='w_tear',deep='w_deep';
  const phase=ti=>KH_WAR_PHASE[ti+1],early=[1,1-phase(1).early/100,1-phase(2).early/100];      // 数从表里读，调数不用改测试
  assert.ok(phase(1).early>0&&phase(2).early>0,'斩杀期以外要压低');
  for(const ti of [1,2])assert.ok(phase(ti).execute.every((v,i,a)=>v>(i?a[i-1]:0)),'血越低斩杀越疼');
  mobAI=()=>{};
  function setup(ti=1,bot=false){
    const c=newChar('seal','human','warrior','试炼');
    c.lv=40;lvLearn(c);
    for(const talent of TREE.warrior[ti].t)while(talCan(c,talent.id))ok(talAdd(c,talent.id));
    ok(khMainSet(c,ti));
    const g=baseG(bot?'dungeon':'field',703,{auto:bot});
    g.khBasic=false;g.manual=true;g.calm=0;g.pull=true;g.led=ledNew();g.respawn=[];
    if(bot)mkHero(g,charStats(c),-200,0,true);
    const p=mkHero(g,charStats(c),0,0,!bot);
    p.crit=0;p.autoT=999;p.res=100;g.rnd=()=>.99;
    const mob=()=>{const t=mkMob(g,'t_fei',40,45,0);t.combat=true;t.hp=t.hpMax=1e8;return t};
    const t=mob();p.target=t.id;
    const cast=id=>castSk(g,p,id,!bot);
    const step=n=>{for(let i=0;i<n;i++)tickG(g)};
    const used=k=>g.ev.filter(e=>e.u===p.id&&e.k==='sk'&&e.id===k).length;
    const trigger=(n=.07999)=>{g.rnd=()=>n;dealDmg(g,p,t,10,{melee:1,phys:1,khAuto:1});g.rnd=()=>.99};
    return {g,p,t,mob,cast,step,used,trigger};
  }
  // 两次实战伤害都取整，容许基准取整后再乘系数的误差。
  function scaled(dmg,base,k){
    ok(base>0&&Math.abs(dmg-base*k)<=(k+1)/2+1e-6,`实际 ${dmg}，预期 ${base} × ${k}`);
  }
  for(const ti of [0,1,2])for(const bot of [false,true]){
    // 同面板普攻。恰好从 30% 跨线的这一击仍按高血结算，下一击恢复。
    function hit(hp,kind='boss',o={khAuto:1},mode){
      const {g,p,t}=setup(ti,bot);
      t.kind=kind;t.hp=hp;if(mode)g.mode=mode;
      return dealDmg(g,p,t,1000,{phys:1,melee:1,nocrit:1,...o});
    }
    const base=hit(9e7,'mob'),k=early[ti];
    eq(hit(1e7-1,'mob'),base);
    scaled(hit(9e7),base,k);scaled(hit(3e7),base,k);
    eq(hit(3e7-1),base);eq(hit(1e7-1),base);
    for(const mode of ['pvp','arena','bg']){
      eq(hit(9e7,'boss',undefined,mode),hit(9e7,'mob',undefined,mode));
      const o={khFrom:execute,khSkill:execute};
      eq(hit(1e7-1,'boss',o,mode),hit(1e7-1,'mob',o,mode));
    }
    // 额外伤害不能重复扣高血倍率，沿用斩杀来源的追击也不能再吃直击增益。
    for(const flag of ['khExtra','khOr','khWeapon','khEcho','khShatter','raw']){
      for(const [hp,id] of [[9e7,'w_slash'],[1e7-1,execute]]){
        const extra={khFrom:id,khSkill:id,[flag]:1};
        const normal=hit(hp,'mob',extra);
        ok(normal>0);eq(hit(hp,'boss',extra),normal);
      }
    }
    if(ti){
      function strike(kind){
        const {t,cast,used}=setup(ti,bot);t.kind=kind;
        eq(cast(rend),'ok');eq(used(rend),1);
        return t.hpMax-t.hp;
      }
      scaled(strike('boss'),strike('mob'),k);
    }
  }
  // 首领血量跨过 30% 后，已挂的撕裂和重伤从下一跳起恢复，不快照高血减伤。
  for(const id of [tear,deep]){
    function ticks(kind){
      const {g,p,t,cast,step}=setup();
      delete p.flags.sunder;t.kind=kind;
      if(id===tear)eq(cast(tear),'ok');
      else khWarHit(g,p,t,100,true,{melee:1});
      ok(hasBuff(t,id,p.id));
      const interval=id===tear?90:30;
      const before=t.taken;step(interval);
      const first=t.taken;t.hp=3e7-1;step(interval);
      return [first-before,t.taken-first];
    }
    const [high,low]=ticks('boss'),[base,again]=ticks('mob');
    eq(base,again);scaled(high,base,early[1]);eq(low,base);
  }
  for(const ti of [1,2]){
    // 裂锋按键在出手前判定。20 怒起步，50 封顶，保留零头，不占独立冷却。
    const sample=(rage,free=false,hp=3e7-1,kind='boss',bot=false)=>{
      const {g,p,t,cast,used,trigger}=setup(ti,bot);
      t.hp=3e7;eq(cast(execute),'notarget');eq(p.res,100);
      if(free){t.hp=9e7;trigger();ok(khWarSudden(g,p))}
      t.kind=kind;t.hp=hp;p.res=rage;
      const start=t.hp;
      eq(khSkillCost(g,p,rend),free?0:Math.max(20,Math.min(50,Math.floor(rage))));
      eq(cast(rend),!free&&rage<20?'res':'ok');
      if(!free&&rage<20){eq(p.res,rage);eq(t.hp,start);eq(p.gcd,0);return 0}
      eq(p.res,free?rage:rage-Math.min(50,Math.floor(rage)));
      eq(used(execute),1);eq(used(rend),0);ok(!p.cds[execute]&&!p.cds[rend]);
      eq(cast(rend),'gcd');ok(!khWarSudden(g,p));
      eq(g.led.m[p.id].d[execute],start-t.hp);
      return start-t.hp;
    };
    eq(sample(19),0);
    const a=sample(20),b=sample(36.5),c=sample(50);
    ok(c>b&&b>a&&a>0);eq(sample(97),c);eq(sample(0,true),c);
    // 猝死只免怒，高血仍按原 50 怒；低血和付费斩杀共用命中前的血线。
    const tiers=phase(ti).execute.map(v=>1+v/100);
    for(const bot of [false,true]){
      const base=sample(50,false,3e7-1,'mob',bot);
      eq(sample(50,false,1e7-1,'mob',bot),base);
      if(!bot){eq(sample(0,true,9e7),base);eq(sample(0,true,3e7),base)}
      for(const [hp,k] of [[3e7-1,tiers[0]],[2e7,tiers[0]],[2e7-1,tiers[1]],[1e7,tiers[1]],[1e7-1,tiers[2]]]){
        const paid=sample(50,false,hp,'boss',bot);
        scaled(paid,base,k);
        if(!bot)eq(sample(0,true,hp),paid);
      }
      scaled(sample(20,false,1e7-1,'boss',bot),sample(20,false,1e7-1,'mob',bot),tiers[2]);
    }
    // 竞技场和战场仍按原血线变招，无首领的普攻减伤或斩杀分档。
    for(const mode of ['arena','bg']){
      function duel(hp){
        const {g,p,cast,used}=setup(ti);
        g.kind=mode;p.side=0;
        const enemy=mkHero(g,botSheet('mage',40,'star'),45,0,false);
        Object.assign(enemy,{team:1,side:1,hitBy:{},hp,hpMax:1e8});
        p.target=enemy.id;
        const auto=dealDmg(g,p,enemy,1000,{phys:1,melee:1,khAuto:1,nocrit:1});
        enemy.hp=hp;p.res=50;eq(cast(rend),'ok');
        eq(used(execute),hp<3e7?1:0);
        ok(auto>0&&enemy.hp<hp);
        return {auto,damage:hp-enemy.hp};
      }
      const a=duel(3e7),b=duel(3e7-1),c=duel(1e7-1);
      eq(a.auto,b.auto);eq(b.auto,c.auto);eq(b.damage,c.damage);
    }
    const {p,t,cast,used}=setup(ti);t.hp=3e7;
    eq(cast(rend),'ok');eq(used(rend),1);eq(used(execute),0);
    ok(t.hp<3e7);p.gcd=0;eq(cast(rend),'ok');eq(used(execute),1);
    // 与血量无关的猝死。8% 边界、内置冷却、免费一次，换目标或超时不会误花怒气。
    {
      const {g,p,t,cast,trigger,step,used}=setup(ti);
      trigger(.08);ok(!khWarSudden(g,p));trigger();ok(khWarSudden(g,p));
      t.x=600;eq(cast(rend),'range');ok(khWarSudden(g,p));t.x=45;
      p.res=0;eq(cast(rend),'ok');eq(p.res,0);eq(used(execute),1);
      g.t=9.999;trigger();ok(!khWarSudden(g,p));g.t=10;trigger();ok(khWarSudden(g,p));
      g.t=17.8;t.hp=2e7;p.gcd=.4;p.khBasicGcd=true;p.res=80;
      eq(cast(rend),'queued');step(25);
      eq(p.res,80);eq(used(execute),1);ok(!p.queue);ok(!khWarSudden(g,p));
    }
    {
      const {g,p,t,mob,cast,trigger,step,used}=setup(ti);
      trigger();p.gcd=.3;p.khBasicGcd=true;
      eq(cast(rend),'queued');p.target=mob().id;step(15);
      eq(used(execute),0);ok(!p.queue);ok(khWarSudden(g,p));
      p.target=t.id;g.khBasic=true;step(120);
      eq(used(execute),0);eq(used(tear),0);ok(used('w_slash')>0);
      g.input.press.push(p.sk.indexOf(rend));step(40);eq(used(execute),1);
    }
    {
      // 野外和副本的全自动也能触发猝死。对战自动仍须隔离。
      const {g,p,t,trigger}=setup(ti);g.auto=true;trigger();
      eq(p.khSuddenUntil,g.t+8);ok(khWarSudden(g,p));
      for(const kind of ['arena','bg']){
        const duel=setup(ti);duel.g.auto=true;duel.g.kind=kind;duel.trigger();
        ok(!duel.p.khSuddenUntil&&!khWarSudden(duel.g,duel.p))
      }
      g.auto=false;g.t+=11;delete p.flags[ti===1?'t_warpath':'t_critdmg'];trigger();ok(!khWarSudden(g,p));
      p.sk[p.sk.indexOf(rend)]='';t.hp=2e7;ok(!khWarExecute(g,p,t));
    }
    for(const state of [{reset:true},{fly:true},{down:1},{swal:1},{m7down:1},{def:{sunk:true}}]){
      const {p,t,cast}=setup(ti);t.hp=1;Object.assign(t,state);
      eq(cast(execute),'notarget');if(ti===1)eq(cast(tear),'notarget');
      eq(p.res,100);eq(p.gcd,0);
    }
  }
  // 撕裂与重伤分别记账。补撕裂延长持续时间，不重置下一跳的时间。
  {
    const {p,t,cast,step,g}=setup();
    delete p.flags.sunder;p.res=14;eq(cast(tear),'res');p.res=15;eq(cast(tear),'ok');eq(p.res,0);
    const first=t.taken;ok(first>0);step(89);eq(t.taken,first);step(1);
    const tick=t.taken-first;ok(tick>0);step(360);eq(t.taken,first+tick*5);
    ok(!hasBuff(t,tear,p.id));eq(g.led.m[p.id].d[tear],t.taken);
  }
  {
    const {g,p,t,cast,step}=setup();eq(cast(tear),'ok');step(65);eq(cast(tear),'ok');
    p.crit=1;
    for(let i=1;i<=4;i++){
      dealDmg(g,p,t,10,{melee:1,phys:1});
      eq(hasBuff(t,deep,p.id).n,Math.min(i,3));
    }
    addBuff(t,deep,20,{by:999,n:1,dps:1,acc:0});
    eq(hasBuff(t,deep,p.id).n,3);
    const first=g.led.m[p.id].d[tear];
    g.rnd=()=>0;step(25);ok(g.led.m[p.id].d[tear]>first);
    ok(!g.led.m[p.id].d[deep]);step(5);
    const tick=g.led.m[p.id].d[deep];ok(tick>0);step(150);
    eq(g.led.m[p.id].d[deep],tick*6);ok(!hasBuff(t,deep,p.id));
    ok(hasBuff(t,deep,999)&&hasBuff(t,tear,p.id));ok(!khWarSudden(g,p));
  }
  {
    const {p,t,g}=setup();g.rnd=()=>0;
    for(const extra of ['khExtra','khOr','khShatter','khPeriodic','khWeapon','khEcho','raw']){
      khWarHit(g,p,t,100,true,{melee:1,[extra]:1});
    }
    ok(!hasBuff(t,deep)&&!khWarSudden(g,p));
  }
  for(const ti of [0,2]){
    const {g,p,t,trigger,cast}=setup(ti);
    p.crit=1;trigger();ok(!hasBuff(t,deep,p.id));eq(cast(tear),'unknown');
    if(ti===0){t.hp=1;ok(!khWarExecute(g,p,t));eq(cast(execute),'unknown')}
  }
}
const file=process.argv[2]||'index.html';
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
vm.runInNewContext(raw.replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},setInterval(){}
},{filename:file,timeout:20000});
console.log('通过 · 战士玩家与队友首领三档斩杀、普攻与技能跨线、30% 变招、耗怒、猝死概率与时限、预按、基础自动、双流血、追击和 PvP 隔离');

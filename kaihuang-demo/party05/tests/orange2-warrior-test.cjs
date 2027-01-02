'use strict';
// node tests/orange2-warrior-test.cjs index.html。战士三件核心橙装和通用橙装的战斗效果。测试角色仅存在于 VM，不读存档。
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function run(){
  const {ok,equal:eq}=assert,near=(a,b,d,why)=>ok(Math.abs(a-b)<=d,(why||'')+' '+a+' ≈ '+b);
  const slash='w_slash',bash='w_bash',wall='w_wall',rend='w_rend',exec='w_execute',cleave='w_cleave',tear='w_tear',blade='w_bloodblade',rage='w_rage';
  mobAI=()=>{};
  // 文字里的数字全部从物品说明里读，战斗结果逐个对上
  const text=(id,t)=>KH_ORANGE_UP[id][t-1].d;
  const read=(id,t,re)=>{const m=text(id,t).match(re);ok(m,id+' '+t+' 阶的说明里找不到 '+re);return {一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9}[m[1]]||+m[1]};
  const A={cut:read('khor_warrior_0',1,/缩短 (\d+) 秒/),dmg:read('khor_warrior_0',2,/提高 (\d+)%/)/100,back:read('khor_warrior_0',2,/多回 (\d+) 点/),
    max:read('khor_warrior_0',2,/最多叠 (\d+) 层/),cut3:read('khor_warrior_0',3,/缩短铁壁 (\d+) 秒/),long:read('khor_warrior_0',3,/多持续 (\d+) 秒/)};
  const B={need:read('khor_warrior_1',1,/命中 (\d+) 下/),back:read('khor_warrior_1',2,/返还 (\d+) 点/),need3:read('khor_warrior_1',3,/每 (\d+) 下/),shade:read('khor_warrior_1',2,/再打(.)成的伤害/)/10};
  const C={back:read('khor_warrior_2',1,/暴击回 (\d+) 点/),mul:1+read('khor_warrior_2',1,/提高 (\d+)%/)/100,side:read('khor_warrior_2',1,/各受(.)成/)/10,
    full:read('khor_warrior_2',2,/回 (\d+) 点/),mul3:1+read('khor_warrior_2',3,/提高 (\d+)%/)/100,spin:read('khor_warrior_2',2,/身边的敌人再挨 (\d+)%/)/100};
  const D={rage:read('khor_common_warrior',1,/每花 (\d+) 点/),heal:read('khor_common_warrior',1,/自身 (\d+)%/)/100,low:read('khor_common_warrior',2,/低于 (\d+)%/)/100,
    cap:read('khor_common_warrior',3,/最多 (\d+)%/)/100,keep:read('khor_common_warrior',3,/持续 (\d+) 秒/)};
  ok(text('khor_warrior_1',1).includes('普攻和技能都算'));ok(text('khor_common_warrior',2).includes('翻倍'));

  function sheet(ti){
    const c=newChar('seal','human','warrior','试炼');
    c.lv=40;lvLearn(c);
    for(const talent of TREE.warrior[ti].t)while(talCan(c,talent.id))ok(talAdd(c,talent.id));
    ok(khMainSet(c,ti));
    return charStats(c);
  }
  // 每场一名主角、一只打不死的首领。core、com 是阶位，0 为没穿。mates 名电脑队友与主角同主修、都带一阶
  function setup(ti,{core=1,com=0,mates=0,kind='field',auto=false}={}){
    const g=baseG(kind,703,{auto});
    g.khBasic=false;g.manual=!auto;g.calm=0;g.pull=true;g.led=ledNew();g.respawn=[];
    const st=sheet(ti);
    const p=mkHero(g,{...st,flags:{...st.flags,...(core?{khOrange:'warrior'+ti,khOrT:core}:{}),...(com?{khOrCom:'warrior',khOrComT:com}:{})}},0,0,true);
    const mob=(x=45,y=0,fight=true)=>{const e=mkMob(g,'t_fei',40,x,y);e.combat=fight;e.hp=e.hpMax=1e8;e.armor=0;return e};
    const t=mob();g.rnd=()=>.99;
    const bots=Array.from({length:mates},()=>{const s=sheet(ti);return mkHero(g,{...s,name:'队友',flags:{...s.flags,khOrange:'warrior'+ti,khOrT:1}},0,0,false)});
    for(const u of [p,...bots]){u.crit=0;u.autoT=999;u.res=100;u.target=t.id;u.pow=40;if(ti===0)u.role='tank'}      // 强度调高，免得取整盖掉比例
    if(ti===0)g.tank=p;
    khPath(g,p);      // 主修状态第一次建立时会清掉猝死，先建好
    const ready=u=>{u.gcd=0;for(const k in u.cds)if(k!==wall)u.cds[k]=0};
    const cast=(id,u=p)=>{ready(u);return castSk(g,u,id,u===p)};
    const hits=(n,u=p,at=t,o)=>{for(let i=0;i<n;i++)dealDmg(g,u,at,10,o||{melee:1,phys:1,khAuto:1})};
    const lost=(fn,at=t)=>{const h=at.hp;fn();return h-at.hp};
    const pulses=k=>g.ev.filter(e=>e.k==='khOr'&&e.kind===k);
    const lit=()=>g.ev.filter(e=>e.k==='t2'&&e.e==='warsudden').length;
    return {g,p,t,bots,mob,cast,hits,lost,pulses,lit,ready};
  }
  const S=u=>khOrState(u);

  // ———— 一、玄武背甲 ————
  for(const tier of [1,2,3]){
    const cut=tier===3?A.cut3:A.cut;
    {
      // 震一圈打中三只，只缩短一次。铁壁好着、只剩一点时都不会减成负数。
      const {g,p,cast,mob,pulses}=setup(0,{core:tier});
      ok(p.flags.t_bashaoe);mob(20,40);mob(20,-40);
      p.cds.w_wall=20;eq(cast(bash),'ok');eq(p.cds.w_wall,20-cut);
      eq(pulses('guardcd').length,1);eq(pulses('guardcd')[0].pts,cut);
      eq(g.ev.filter(e=>e.k==='dmg'&&e.s===p.id).length,3);
      p.cds.w_wall=1.5;cast(bash);eq(p.cds.w_wall,0);
      cast(bash);eq(p.cds.w_wall,0);eq(pulses('guardcd').length,2);
      // 铁壁自己也会放。三阶多持续一秒
      eq(cast(wall),'ok');eq(hasBuff(p,'wall').t,6+(tier===3?A.long:0));
    }
    {
      // 蓄甲：每层增伤和回怒，封顶，一次用光。一阶没有
      const base=setup(0,{core:0}),plain=base.lost(()=>base.cast(bash));
      for(let n=0;n<=A.max+1;n++){
        const {p,cast,lost}=setup(0,{core:tier}),k=tier>1?Math.min(n,A.max):0;
        for(let i=0;i<n;i++)eq(cast(slash),'ok');
        eq(S(p).n,k);p.res=40;
        const e=setup(0,{core:tier});      // 破甲会让伤害变高，用同样层数的破甲对照
        for(let i=0;i<n;i++)e.cast(slash);
        S(e.p).n=0;const bare=e.lost(()=>e.cast(bash));
        near(lost(()=>cast(bash))/bare,1+A.dmg*k,.002,tier+' 阶 '+n+' 层');
        near(p.res,40+A.back*k,1e-9);eq(S(p).n,0);
        if(!n)eq(bare,plain);
      }
    }
  }
  {
    // 自动：七成以下、挨着打才开。够血、没人打、已经有别的减伤时留着
    const want=(hp,o={},core=1)=>{
      const x=setup(0,{core,...o.set}),u=o.mate?x.bots[0]:x.p;
      u.hp=Math.round(u.hpMax*hp);x.t.target=o.idle?0:u.id;if(o.buff)addBuff(u,o.buff,4);u.res=0;
      if(o.set?.auto)x.g.manual=false;
      botAct(x.g,u,x.t,[x.t],true);return !!hasBuff(u,'wall');
    };
    const auto={set:{auto:true}},mate={set:{mates:1},mate:1};
    for(const o of [auto,mate]){
      ok(want(.65,o));ok(!want(.75,o));ok(!want(.65,{...o,idle:1}));ok(!want(.65,{...o,buff:'reflect'}));
    }
    ok(!want(.65,auto,0));ok(want(.4,auto,0));
  }

  // ———— 二、刑天战纹 ————
  for(const tier of [1,2,3]){
    const need=tier===3?B.need3:B.need;
    const {g,p,t,cast,hits,lit}=setup(1,{core:tier});
    // 流血、附加、反射、装备追击和橙装自己的伤害都不算数
    for(const extra of ['raw','khShatter','khExtra','khOr','khWeapon','khEcho','khPeriodic'])hits(3,p,t,{melee:1,phys:1,[extra]:1});
    ok(!p.khOr?.n);
    hits(need-1);eq(S(p).n,need-1);ok(!khWarSudden(g,p));eq(lit(),0);
    hits(1);ok(khWarSudden(g,p));eq(lit(),1);near(p.khSuddenUntil,g.t+8,1e-9);eq(S(p).n,0);
    // 亮着时继续攒，攒满就等着。用掉以后马上再亮，不会盖掉也不会丢
    hits(need+5);eq(lit(),1);eq(S(p).n,need);
    p.res=0;eq(cast(rend),'ok');eq(p.res,0);eq(g.ev.filter(e=>e.e==='warexec'&&e.free).length,1);
    eq(lit(),2);ok(khWarSudden(g,p));eq(S(p).n,0);
    // 八秒没用就灭，数从头攒
    g.t+=8.01;ok(!khWarSudden(g,p));hits(need-1);ok(!khWarSudden(g,p));hits(1);ok(khWarSudden(g,p));
  }
  {
    // 几率触发照旧，不清计数
    const {g,p,t,hits}=setup(1);
    hits(5);g.rnd=()=>.07;hits(1);g.rnd=()=>.99;
    ok(khWarSudden(g,p));eq(S(p).n,6);near(p.khSuddenNext,g.t+10,1e-9);
    p.khSuddenUntil=0;hits(B.need-6);ok(khWarSudden(g,p));near(p.khSuddenNext,10,1e-9);
  }
  {
    // 断岳横扫三只：命中算三下，回怒只有一次。一阶不回
    for(const tier of [1,2,3]){
      const {p,cast,mob}=setup(1,{core:tier});
      ok(p.flags.t_sweep);mob(35,30);mob(35,-30);
      const cost=khSkillCost(setup(1).g,p,cleave);
      eq(cast(cleave),'ok');eq(p.res,100-cost+(tier>1?B.back:0));eq(S(p).n,3);
    }
  }
  {
    // 斧影：断岳砍中的每个敌人晚一点再挨一成，不算直接命中、不暴击、不再回怒。一阶没有
    for(const tier of [1,2,3]){
      const {g,p,t,cast,mob,pulses}=setup(1,{core:tier}),all=[t,mob(35,30),mob(35,-30)],hp=all.map(e=>e.hp);
      g.led=ledNew();eq(cast(cleave),'ok');
      const first=all.map((e,i)=>hp[i]-e.hp),n=S(p).n,res=p.res;ok(first.every(v=>v>0));
      khOrTick(g);eq(pulses('axe').length,0);
      g.t+=.25;khOrTick(g);
      const more=all.map((e,i)=>hp[i]-e.hp-first[i]);
      if(tier===1){eq(more[0]+more[1]+more[2],0);eq(pulses('axe').length,0);continue}
      for(const i of [0,1,2])near(more[i],first[i]*B.shade,1,'斧影');
      eq(pulses('axe').length,1);eq(pulses('axe')[0].t,t.id);eq(S(p).n,n);eq(p.res,res);
      eq(g.led.m[p.id].d.khor_warrior_1,more[0]+more[1]+more[2]);
      g.t+=1;khOrTick(g);eq(pulses('axe').length,1);
      // 人倒了就不再劈
      cast(cleave);const h=t.hp;khOrReset(g,p);g.t+=1;khOrTick(g);eq(t.hp,h);
    }
  }
  {
    // 没点猝死天赋也必亮。没点天赋时几率那种手动和全自动都不亮，点了两边都能用，对战开自动不算
    const {g,p,t,hits,ready}=setup(1);delete p.flags.t_warpath;
    hits(B.need);ok(khWarSudden(g,p));
    g.auto=true;ok(khWarSudden(g,p));
    p.khSuddenOr=0;ok(!khWarSudden(g,p));g.auto=false;ok(!khWarSudden(g,p));
    p.flags.t_warpath=1;ok(khWarSudden(g,p));g.auto=true;ok(khWarSudden(g,p));g.kind='arena';ok(!khWarSudden(g,p));g.kind='field';
    const a=setup(1,{auto:true});a.hits(B.need);ok(khWarSudden(a.g,a.p));
    a.ready(a.p);a.p.res=0;botAct(a.g,a.p,a.t,[a.t],true);
    eq(a.g.ev.filter(e=>e.e==='warexec'&&e.free&&e.u===a.p.id).length,1);
  }
  {
    // 电脑队友自己攒、自己亮、自己用掉。两个同主修各数各的
    const {g,p,t,bots:[a,b],hits,ready,lost}=setup(1,{mates:2});
    hits(B.need,a);hits(4,b);hits(2);
    ok(khWarSudden(g,a));ok(!khWarSudden(g,b)&&!khWarSudden(g,p));
    eq(S(b).n,4);eq(S(p).n,2);
    ready(a);a.res=0;botAct(g,a,t,[t],true);
    eq(g.ev.filter(e=>e.e==='warexec'&&e.free&&e.u===a.id).length,1);
    ok(!khWarSudden(g,a));eq(S(a).n,1);eq(S(b).n,4);eq(S(p).n,2);
    // 队友那一记按六成算
    const strike=k=>{const x=setup(1,{mates:1}),u=x.bots[0],K=KH_OR_WAR.axe.mate;KH_OR_WAR.axe.mate=k;x.hits(B.need,u);u.res=0;
      const d=x.lost(()=>x.cast(rend,u));KH_OR_WAR.axe.mate=K;return d};
    near(strike(KH_OR_WAR.axe.mate)/strike(1),KH_OR_WAR.axe.mate,.002);
  }

  // ———— 三、蚩尤血环 ————
  // 血怒层数、暴击都摆成一样，再比强化血刃和普通血刃
  const strikeBlade=(tier,gift)=>{
    const x=setup(2,{core:tier}),{g,p,t}=x;
    if(gift)S(p).gift=true;
    p.stk={id:'fury',n:4,t:8};
    return {...x,dmg:x.lost(()=>eq(x.cast(blade),'ok'))};
  };
  for(const tier of [1,2,3]){
    const mul=tier===3?C.mul3:C.mul;
    near(strikeBlade(tier,true).dmg/strikeBlade(tier,false).dmg,mul,.002,tier+' 阶倍数');
    {
      // 血刃暴击回怒，不暴击不回
      const {g,p,cast}=setup(2,{core:tier}),cost=khSkillCost(g,p,blade);
      p.res=50;eq(cast(blade),'ok');eq(p.res,50-cost);
      p.crit=1;p.res=50;cast(blade);eq(p.res,50-cost+C.back);
      // 普攻、重斩暴击都不回
      p.res=50;dealDmg(g,p,g.boss||g.byId[p.target],10,{melee:1,phys:1,khAuto:1});eq(p.res,50);
    }
    {
      // 斩杀暴击换一记：立刻就绪、不花怒、只此一次。扫到身前交战的，身后、没开打、太远的都不挨
      const {g,p,t,cast,mob,lost,pulses}=setup(2,{core:tier});
      const l=mob(70,60),r=mob(70,-60),back=mob(-70,0),calm=mob(90,20,false),far=mob(330,0);
      t.hp=2e7;p.cds.w_bloodblade=5;p.gcd=0;
      eq(castSk(g,p,rend,true),'ok');ok(!S(p).gift);eq(p.cds.w_bloodblade,5);
      p.crit=1;p.gcd=0;p.res=100;eq(castSk(g,p,rend,true),'ok');
      ok(S(p).gift);eq(p.cds.w_bloodblade,0);eq(khSkillCost(g,p,blade),0);
      p.crit=0;p.gcd=0;p.res=0;g.ev.length=0;g.led=ledNew();
      const hp=[l,r,back,calm,far].map(e=>e.hp),stk=p.stk?.n;
      const main=lost(()=>eq(castSk(g,p,blade,true),'ok'));
      ok(main>0);eq(p.res,0);ok(!S(p).gift);ok(p.cds.w_bloodblade>0);
      const got=[l,r,back,calm,far].map((e,i)=>hp[i]-e.hp);
      for(const i of [0,1])near(got[i],main*C.side,1);
      eq(got[2]+got[3]+got[4],0);
      eq(pulses('wave').length,1);eq(pulses('wave')[0].pts,2);
      eq(g.led.m[p.id].d.khor_warrior_2,got[0]+got[1]);
      // 扫出去的伤害不暴击，也不再触发：没有新的强化、不叠血怒、不回怒
      ok(!g.ev.some(e=>e.k==='dmg'&&e.crit));eq(p.stk?.n,stk);ok(!S(p).gift);
      p.gcd=0;p.cds.w_bloodblade=0;p.res=100;g.ev.length=0;
      const h=l.hp;eq(castSk(g,p,blade,true),'ok');ok(p.res<100);eq(l.hp,h);eq(pulses('wave').length,0);
    }
    {
      // 血环多转一圈：晚一点，身边交战的全挨主目标那一下的 12%，身后的也算，太远和没开打的不算。一阶没有
      const {g,p,t,cast,mob,pulses,lost}=setup(2,{core:tier}),back=mob(-70,0),calm=mob(90,20,false),far=mob(330,0);
      const all=[t,back,calm,far];S(p).gift=true;g.led=ledNew();
      const main=lost(()=>eq(cast(blade),'ok')),hp=all.map(e=>e.hp),res=p.res;
      khOrTick(g);eq(pulses('whirl').length,0);g.t+=.31;khOrTick(g);
      const got=all.map((e,i)=>hp[i]-e.hp);
      if(tier===1){eq(got[0]+got[1],0);eq(pulses('whirl').length,0)}
      else{
        for(const i of [0,1])near(got[i],main*C.spin,1,'血环');
        eq(got[2]+got[3],0);eq(pulses('whirl').length,1);eq(pulses('whirl')[0].t,p.id);eq(p.res,res);
        // 普通血刃不转
        cast(blade);g.t+=1;khOrTick(g);eq(pulses('whirl').length,1);
      }
    }
    {
      // 开狂暴：回怒、血怒直接叠满
      const {g,p,cast}=setup(2,{core:tier});p.res=10;
      eq(cast(rage),'ok');
      if(tier===1){eq(p.res,10);ok(!p.stk)}
      else{eq(p.res,10+C.full);eq(p.stk.id,'fury');eq(p.stk.n,t2fury(p));eq(p.stk.t,8);ok(khReady(g,blade),'叠满应照常刷新血刃')}
    }
  }
  {
    // 溅出去的伤害带着 khOr，任何一件都不会再接着触发
    const {g,p,t}=setup(2,{com:3});p.crit=1;p.hp=1;
    khOrQueue(g,p,t,500,{s:S(p)});khOrFlush(g);
    ok(!S(p).gift);eq(p.hp,1);
    const x=setup(1);for(let i=0;i<30;i++)khOrQueue(x.g,x.p,x.t,50,{s:S(x.p)});khOrFlush(x.g);eq(S(x.p).n,0);
  }
  {
    // 套装按比例追加的伤害只看原来那一击，不跟着强化倍数再放大
    const {p,cast,lost}=setup(2),call=khV2Call,seen=[];
    Object.assign(p.flags,{khSu2:3,khSuC:[0,0,0,2]});S(p).gift=true;
    khV2Call=function(g,u,method,...a){if(method==='hit')seen.push(a[1]);return call.apply(this,arguments)};
    try{near(lost(()=>cast(blade))/seen[0],C.mul,.002)}finally{khV2Call=call}
    eq(seen.length,1);
  }
  for(const o of [{auto:true},{mates:1}]){
    // 全自动和队友：斩杀线下自己斩杀，暴击换来的血刃马上砍掉
    const x=setup(2,o),{g,t}=x,u=o.mates?x.bots[0]:x.p;
    t.hp=2e7;u.crit=1;u.res=60;x.ready(u);u.cds.w_slash=u.cds.w_quake=u.cds.w_rage=u.cds.w_bash=9;u.cds.w_bloodblade=6;
    botAct(g,u,t,[t],true);ok(S(u).gift,'没有斩杀');
    u.gcd=0;u.res=0;botAct(g,u,t,[t],true);
    ok(!S(u).gift,'强化血刃没有用掉');ok(g.ev.some(e=>e.k==='sk'&&e.u===u.id&&e.id===blade));
    if(o.mates)ok(!x.p.khOr?.gift);
  }
  {
    // 两个狂澜各攒各的
    const {g,t,bots:[a,b],cast}=setup(2,{mates:2});t.hp=2e7;a.crit=1;cast(exec,a);
    ok(S(a).gift&&!S(b).gift);eq(khSkillCost(g,a,blade),0);ok(khSkillCost(g,b,blade)>0);
  }

  // ———— 四、战神之心 ————
  for(const tier of [1,2,3]){
    // 铁壁免费还怒首波命中多个只回一份，落空不回，后两波也不再回。
    for(const miss of [false,true]){
      const {g,p,t,mob,cast}=setup(0,{core:1,com:tier}),side=mob(50);
      p.hp=Math.round(p.hpMax*.55);p.res=0;const initial=p.hp;
      if(miss)t.x=side.x=900;
      khRevenge(g,p,khPath(g,p));ok(khReady(g,'w_quake')?.free);
      eq(cast('w_quake'),'ok');eq(p.res,0);
      near(p.hp-initial,miss?0:p.hpMax*D.heal,1);const after=p.hp;
      t.x=side.x=45;
      while(p.t2s?.quake)tal2Quake(g,p);
      eq(p.hp,after);eq(p.res,0)
    }
    const heart=(hp,o={})=>{const x=setup(1,{core:0,com:tier,...o});x.p.hp=Math.round(x.p.hpMax*hp);return x};
    {
      // 撕裂一次 15 怒：零头留着，三次一共 45 怒回 4 份
      const {g,p,cast}=heart(.5),one=p.hpMax*D.heal,cost=khSkillCost(g,p,tear);
      const start=p.hp;let paid=0;
      for(let i=1;i<=3;i++){
        p.res=100;eq(cast(tear),'ok');paid+=cost;
        near(p.hp-start,Math.floor(paid/D.rage)*one,i);
      }
      near(khOrCState(p).sum,paid%D.rage,1e-6);
      near(g.led.m[p.id].h.khor_common_warrior,p.hp-start,1e-6);
    }
    {
      // 免费的不算，怒溢多耗的算
      const {g,p,t,cast}=heart(.5);p.khSuddenUntil=g.t+8;const h=p.hp;
      eq(cast(rend),'ok');eq(p.hp,h);
      p.res=100;warOverflow(g,p,t);near(p.hp-h,p.hpMax*D.heal*Math.floor(WAR_OVF.cost/D.rage),1);
    }
    {
      // 低血翻倍从二阶起，刚好在线上不翻
      for(const [hp,k] of [[D.low-.05,tier>1?2:1],[D.low+.01,1]]){
        const {p,cast}=heart(hp);khOrCState(p).sum=D.rage-15%D.rage;const h=p.hp;
        cast(tear);near(p.hp-h,p.hpMax*D.heal*2*k,1.5);
      }
    }
    {
      // 满血：三阶把多出来的存成盾，封顶，能挡伤害，到时间散掉
      const {g,p,t,cast,pulses}=heart(1),one=p.hpMax*D.heal,cap=p.hpMax*D.cap;
      const pay=()=>{khOrCState(p).sum=5;p.res=100;cast(tear)};
      pay();eq(p.hp,p.hpMax);
      if(tier<3){ok(!p.khOrSh);eq(pulses('bulwark').length,0);continue}
      near(p.khOrSh,one*2,1);near(p.khOrShT,g.t+D.keep,1e-9);eq(pulses('bulwark').length,1);
      for(let i=0;i<9;i++)pay();
      near(p.khOrSh,cap,1);eq(pulses('bulwark').length,1);
      const sh=p.khOrSh;p.res=0;
      dealDmg(g,t,p,100,{raw:1});eq(p.hp,p.hpMax);eq(p.khOrSh,sh-100);
      g.t+=D.keep+.01;khOrTick(g);ok(!p.khOrSh);
      // 差一点满血：先补满，剩下的才成盾
      p.hp=p.hpMax-Math.round(one*.5);pay();eq(p.hp,p.hpMax);near(p.khOrSh,one*1.5,2);
    }
  }
  {
    // 核心和通用同时穿，各走各的
    const {p,cast,hits}=setup(1,{core:3,com:2});p.hp=Math.round(p.hpMax*.5);const h=p.hp;
    cast(tear);eq(S(p).n,1);near(khOrCState(p).sum,5,1e-6);near(p.hp-h,p.hpMax*D.heal,1);
    hits(B.need3-1);ok(khWarSudden(setup(1).g,p));
  }

  // ———— 五、清进度、竞技场 ————
  {
    const full=ti=>{const x=setup(ti,{core:1,com:3,mates:1});
      for(const u of [x.p,x.bots[0]]){if(ti===1)x.hits(B.need+3,u);else S(u).gift=true}
      khOrCState(x.p).sum=7;return x};
    for(const ti of [1,2]){
      const lit=(x,u)=>ti===1?khWarSudden(x.g,u):!!u.khOr?.gift;
      // 倒下
      let x=full(ti);
      for(const u of [x.p,x.bots[0]]){
        ok(lit(x,u));kill(x.g,u,null);khOrTick(x.g);eq(u.khOr,null);
        u.alive=true;u.hp=u.hpMax;khOrTick(x.g);ok(!lit(x,u),'倒下后还留着');ok(!S(u).n);
      }
      eq(khOrCState(x.p).sum,0);
      // 换主修，队友的不受牵连
      x=full(ti);const st=sheet(3-ti);
      refreshHero(x.g,{...st,flags:{...st.flags,khOrange:'warrior'+(3-ti),khOrT:1}});
      ok(!lit(x,x.p));ok(!x.p.khOr?.n&&!x.p.khOr?.gift);
      // 脱下橙装
      x=full(ti);const bare={...x.p.flags};delete bare.khOrange;delete bare.khOrT;
      refreshHero(x.g,{...sheet(ti),flags:bare});khOrTick(x.g);ok(!lit(x,x.p),'脱下后还留着');eq(x.p.khOr,null);
      // 团灭
      x=full(ti);ev(x.g,{k:'wipe'});ok([x.p,x.bots[0]].every(u=>!u.khOr&&!lit(x,u)));
      // 升阶、换阶位重新数
      x=full(ti);x.p.flags.khOrT=3;eq(S(x.p).n,0);ok(!lit(x,x.p));
    }
  }
  for(const kind of ['arena','bg']){
    for(const ti of [0,1,2]){
      const {g,p,t}=setup(ti,{core:3,com:3});g.kind=kind;p.hp=100;p.cds.w_wall=20;
      if(ti===2)p.khOr={key:'warrior2',tier:3,gift:true,n:0,sum:0};
      eq(khOrBefore(g,p,ti?blade:bash,t,false),1);eq(khOrFold(g,p,'cost',20,blade),20);
      for(let i=0;i<20;i++)khOrHit(g,p,t,100,true,{melee:1,phys:1});
      khOrCall(g,p,'spend',tear,50);khOrCall(g,p,'after',rage,p,false);
      eq(p.hp,100);eq(p.cds.w_wall,20);ok(!khWarSudden(g,p));ok(!p.khOr?.n);ok(!p.khOrSh&&!p.stk);
      eq(khOrStatus(g,p),undefined);
    }
  }

  // ———— 六、状态条和发亮的按键 ————
  {
    const row=(x,com)=>{
      const h=khOrStatus(x.g,x.p,com);ok(h&&h.label&&h.value&&h.tip&&h.hue,'状态条缺东西');
      ok(h.fraction>=0&&h.fraction<=1+1e-9&&h.steps>=1);ok(!/undefined|NaN/.test(h.label+h.value+h.tip+h.fraction));
      return h;
    };
    const hot=x=>[...khOrHot(x.g,x.p)];
    for(const tier of [1,2,3]){
      let x=setup(0,{core:tier});
      eq(row(x).value,'就绪');eq(hot(x).length,0);
      x.p.cds.w_wall=11.2;eq(row(x).value,'12秒');ok(hot(x).includes(bash));
      x.p.cds.w_wall=0;x.p.hp=x.p.hpMax*.5;ok(hot(x).includes(wall));
      x.cast(wall);eq(row(x).value,'生效');ok(!hot(x).includes(wall));
      x.p.sk[x.p.sk.indexOf(wall)]='';eq(row(x).value,'没带');
      const need=tier===3?B.need3:B.need;
      x=setup(1,{core:tier});x.hits(3);
      eq(row(x).value,'3/'+need);eq(hot(x).length,0);ok(row(x).tip.includes(' '+(need-3)+' 下'));
      x.hits(need-3);eq(row(x).label,'猝死');eq(row(x).value,'8秒');ok(hot(x).includes(rend));
      x=setup(2,{core:tier});row(x);eq(hot(x).length,0);
      S(x.p).gift=true;eq(row(x).value,'×'+(tier===3?C.mul3:C.mul));ok(hot(x).includes(blade));
      x=setup(1,{core:0,com:tier});khOrCall(x.g,x.p,'spend',tear,7);
      eq(row(x,true).value,'7/'+D.rage);x.p.hp=1;eq(row(x,true).value,tier>1?'翻倍':'7/'+D.rage);
      if(tier===3){x.p.hp=x.p.hpMax;khOrCall(x.g,x.p,'spend',tear,50);ok(row(x,true).value.startsWith('盾'))}
    }
  }
}
const file=process.argv[2]||'index.html';
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
vm.runInNewContext(raw.replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},setInterval(){}
},{filename:file,timeout:30000});
console.log('通过 · 战士四件橙装一二三阶、说明里的数字、一次出手只算一次、全自动与队友触发、同主修互不影响、清进度、竞技场不生效、追加伤害不连锁、状态条与亮键');

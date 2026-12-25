'use strict';
// node tests/ret-attacks-test.cjs [index.html]。仅内存木桩，走实际输入、施法、冷却、命中与装备结算。橙武封存和打开各跑一遍。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');
const legend=require('./legend-switch.cjs');

function trial(){
  const blade='pl_blade',storm='pl_storm';
  // 圣印按人分开，不写是谁就算本场主角叠的
  let hero;
  const seals=(t,u=hero)=>{const b=hasBuff(t,'seal',u.id);return b?.t>0?b.n:0};
  const ratio=(hit,base,k)=>check.ok(base>0&&Math.abs(hit-base*k)<=2,hit+' / '+base+' 应为 '+k);
  mobAI=()=>{}; // 木桩不移动、不反击，避免自动接敌干扰边界判定。
  function scene(ti=2,mid=false){
    const ch=mid?khPaladinPreset('seal'):khLowPaladinPreset('seal');
    if(ti!==2)check.ok(khFitApply(ch,ti).ok);
    const g=baseG('field',45119,{auto:false});
    g.khBasic=false;g.manual=true;g.pull=true;g.calm=0;g.led=ledNew();g.respawn=[];
    const p=hero=mkHero(g,charStats(ch),0,0,true);
    p.autoT=999;p.crit=0;g.rnd=()=>.99;
    function mob(x,y=0,combat=true){
      const t=mkMob(g,'t_fei',40,x,y);
      t.combat=combat;t.hp=t.hpMax=1e8;
      return t;
    }
    const cast=id=>castSk(g,p,id,true);
    const wait=s=>{for(let i=0;i<Math.round(s/TICK);i++)tickG(g)};
    const damage=id=>g.led.m[p.id]?.d[id]||0;
    return {g,p,mob,cast,wait,damage};
  }
  for(const [id,cd] of [[blade,6],[storm,10]]){
    check.equal(SK[id].cast,0);check.equal(SK[id].cost,id===blade?12:0);check.equal(SK[id].cd,cd);
    for(const ti of [0,1]){
      const {p,cast}=scene(ti);
      check.ok(!p.sk.includes(id));check.equal(cast(id),'unknown');
    }
  }
  // 用斜向射线区分瞄准方向与地图横轴。直线穿过目标，旁观、偏离和身后的敌人不挨打。
  {
    const {g,p,mob,cast,damage}=scene();
    const ray=(d,w=0,on=true)=>mob(.6*d-.8*w,.8*d+.6*w,on);
    const t=ray(240),r=t.r,a=ray(90),b=ray(395,30+r-.5),outside=ray(160,30+r+.5);
    const back=ray(-100),far=ray(460),idle=ray(140,0,false);
    // 主修惩戒在野外和副本少耗法力，竞技场、战场照原价
    const cost=khSkillCost(g,p,blade);
    check.equal(cost,Math.round(SK[blade].cost*KH_THRIFT.paladin3));check.ok(cost<SK[blade].cost);
    for(const kind of ['arena','bg']){g.kind=kind;check.equal(khSkillCost(g,p,blade),SK[blade].cost);g.kind='field'}
    p.target=t.id;p.res=cost-1;check.equal(cast(blade),'res');check.ok(!p.cds[blade]&&!p.gcd);
    p.res=cost;g.input.mx=1;g.input.press.push(p.sk.indexOf(blade));
    applyInput(g,p,g.input);
    check.equal(p.cds[blade],6);check.equal(p.res,0);check.ok(!p.cast);
    check.equal(cast(blade),'cd');check.equal(seals(t),1);
    for(const v of [t,a,b])check.ok(v.taken>0);
    check.equal(seals(a)+seals(b),0);check.equal(damage(blade),t.taken+a.taken+b.taken);
    for(const v of [outside,back,far,idle])check.equal(v.taken,0);
    check.ok(!idle.combat);
  }
  {
    const {p,mob,cast}=scene();
    check.equal(cast(blade),'notarget');check.ok(!p.cds[blade]);
    const t=mob(450);p.target=t.id;t.x=400+t.r+.1;
    check.equal(cast(blade),'range');check.ok(!p.cds[blade]);
    t.x=400+t.r;check.equal(cast(blade),'ok');check.equal(seals(t),1);
  }
  for(const blocked of [{fly:true},{down:1},{m7down:true},{swal:1},{def:{sunk:true}}]){
    const {p,mob,cast}=scene(),t=Object.assign(mob(60),blocked);
    p.target=t.id;
    for(const id of [blade,storm]){
      check.equal(cast(id),'notarget');check.ok(!p.cds[id]&&!p.gcd);
    }
    check.equal(t.taken,0);check.equal(seals(t),0);
  }
  // 以本次命中前血量判定斩杀。30% 整仍为圣光之刃，不靠伤害把自身抬到斩杀倍率。
  function execute(hp,crit=0,roll=.99){
    const s=scene(),{g,p,mob,cast}=s,t=mob(330);
    t.hp=hp;p.target=t.id;p.crit=crit;g.rnd=()=>roll;
    check.equal(cast(blade),'ok');check.equal(seals(t),1);
    check.equal(g.ev.filter(e=>e.k==='dmg'&&e.t===t.id).length,1);
    check.equal(g.ev.find(e=>e.k==='dmg'&&e.t===t.id).crit,!!crit);
    return {...s,t};
  }
  {
    const normal=execute(3e7),hammer=execute(3e7-1,0,.1);
    ratio(hammer.t.taken,normal.t.taken,1.8);
    check.equal(hammer.p.cds[blade],6);check.equal(execute(3e7,1,.1).p.cds[blade],6);
    check.equal(execute(3e7-1,1,.35).p.cds[blade],6);
    const {p,cast,wait,t}=execute(3e7-1,1,.3499);
    check.ok(!p.cds[blade]);check.equal(cast(blade),'gcd');
    wait(1.5);check.equal(cast(blade),'ok');check.equal(p.cds[blade],6);
    check.equal(seals(t),2);
    wait(6.1);check.equal(cast(blade),'ok');check.ok(!p.cds[blade]);check.equal(seals(t),3);
    wait(1.5);check.equal(cast(blade),'ok');check.equal(seals(t),3);
  }
  {
    // 两次独立试验都在首锤刷新后停手。6 秒内不能连续刷新，超出窗口可再次刷新。
    for(const s of [5.9,6.1]){
      const {p,cast,wait}=execute(2e7,1,.1);
      wait(s);check.equal(cast(blade),'ok');check.equal(!p.cds[blade],s>6);
    }
    // 利用天赋对受审判目标的暴击加成，让只有路径上的次目标暴击。
    const {g,p,mob,cast}=scene(),t=mob(300),side=mob(150);
    t.hp=side.hp=2e7;addBuff(side,'judged',8);
    p.target=t.id;g.rnd=()=>.1;
    check.equal(cast(blade),'ok');check.equal(p.cds[blade],6);
    check.ok(g.ev.some(e=>e.k==='dmg'&&e.t===side.id&&e.crit));
    check.equal(seals(side),0);
  }
  // 被选中的远敌不能改变风暴中心。没有可命中的近敌时不吞冷却。
  {
    const {g,p,mob,cast,damage}=scene();
    const idle=mob(55,0,false),far=mob(320),outside=mob(0,135+idle.r+.1);
    p.target=far.id;p.res=0;
    check.equal(cast(storm),'notarget');check.ok(!p.cds[storm]&&!p.gcd);
    const a=mob(0,135+idle.r),b=mob(-55),c=mob(50,10);
    addBuff(b,'seal',15,{by:p.id,n:1});addBuff(c,'seal',15,{by:p.id,n:3});
    g.input.my=1;g.input.press.push(p.sk.indexOf(storm));applyInput(g,p,g.input);
    check.equal(p.cds[storm],10);check.equal(cast(storm),'cd');check.equal(p.res,0);check.ok(!p.cast);
    ratio(b.taken,a.taken,1.4);ratio(c.taken,a.taken,1.4);
    check.deepEqual([seals(a),seals(b),seals(c)],[0,1,3]);
    check.equal(damage(storm),a.taken+b.taken+c.taken);
    for(const v of [idle,far,outside])check.equal(v.taken,0);
    check.ok(!idle.combat);
  }
  // 满印发光、陨光保印、手动强化审判、橙武天罚与金甲神将，继而打出 T1 光锤或 T3 日光。
  for(const mid of [false,true]){
    const {g,p,mob,cast,wait,damage}=scene(2,mid),t=mob(42);
    p.target=t.id;addBuff(t,'seal',15,{by:p.id,n:2});p.cds.pl_judge=5;
    check.equal(cast(blade),'ok');check.equal(seals(t),3);check.equal(p.cds.pl_judge,0);
    check.equal(khReady(g,'pl_judge')?.mult,1.4);
    wait(1.5);check.equal(cast(storm),'ok');check.equal(seals(t),3);
    wait(1.5);check.equal(cast('pl_ray'),'ok');check.equal(seals(t),3);
    check.ok(khReady(g,'pl_judge'));check.ok(!p.khOr?.guard);
    wait(1.5);check.equal(cast('pl_judge'),'ok');check.equal(seals(t),2);
    check.ok(!khReady(g,'pl_judge'));check.equal(p.khOr.last,'pl_judge');
    check.equal(damage(KH_LEGEND.paladin)>0,KH_LEGEND_ON);
    wait(1.5);check.equal(cast(storm),'cd');
    check.equal(cast('pl_strike'),'ok');check.equal(seals(t),3);
    check.ok(damage(mid?'khsu4':'khsu6')>0);
  }
  for(const mid of [false,true]){
    const {g,p,mob,cast,wait,damage}=scene(2,mid),t=mob(42);
    p.target=t.id;addBuff(t,'seal',15,{by:p.id,n:3});khHolyJudge(g,p);
    check.equal(cast('pl_judge'),'ok');wait(1.5);
    check.equal(cast(blade),'ok');check.ok(damage(mid?'khsu4':'khsu6')>0);
    check.equal(seals(t),mid?2:3);
  }
  {
    const {p,mob,cast,wait}=scene(),t=mob(42);
    p.target=t.id;check.equal(cast('pl_verdict'),'ok');wait(1.5);
    check.equal(cast(blade),'ok');check.equal(seals(t),2);
  }
  // 两名惩戒打同一个首领：各叠、各引爆、各算加成，谁也不动谁的印。
  {
    const {g,p,mob}=scene(),t=mob(42),q=mkHero(g,charStats(khLowPaladinPreset('seal')),0,30,false);
    q.autoT=999;q.crit=0;q.target=p.target=t.id;
    // 每招都先清掉金甲神将令的互加窗口，只比圣印
    const use=(u,id)=>{u.gcd=0;u.cds[id]=0;u.res=u.resMax;u.khOr=null;const was=t.taken;check.equal(castSk(g,u,id),'ok',id);return t.taken-was};
    for(let i=1;i<=3;i++){use(q,'pl_strike');check.deepEqual([seals(t,q),seals(t,p)],[i,0])}
    // 队友满印时，自己的风暴、陨光照没有印算，自己有印才加
    khResetPaths(g);const bare=use(p,storm),ray=use(p,'pl_ray');
    addBuff(t,'seal',15,{by:p.id,n:1});ratio(use(p,storm),bare,1.4);
    ratio(use(p,'pl_ray'),ray,(T2K.ray[0]+T2K.ray[1])/T2K.ray[0]);
    // 自己只有一层，不刷新审判。引爆只吃自己的一层，队友的三层还在
    p.buffs.length=0;p.cds.pl_judge=5;check.ok(!khReady(g,'pl_judge'));
    const one=use(p,'pl_judge');check.deepEqual([seals(t,q),seals(t,p)],[3,0]);
    t.buffs=t.buffs.filter(b=>b.id==='seal'&&b.by===q.id);
    const none=use(p,'pl_judge');ratio(one,none,(200+130)/200);check.equal(seals(t,q),3);
    use(p,blade);check.deepEqual([seals(t,q),seals(t,p)],[3,1]);
    // 目标状态栏两枚各写各的：自己的写「你」，别人的写挂它的人
    const icons=stCollect(g,t,'tg').filter(e=>e.k.startsWith('seal:')).sort((a,b)=>b.own-a.own);
    check.deepEqual(icons.map(e=>[e.own,e.st]),[[true,1],[false,3]]);
    check.ok(icons[0].d.includes('你用审判引爆')&&icons[1].d.includes('挂它的人用审判引爆'));
    // 基础自动只认自己的满印
    g.khBasic=true;const focus=()=>{p.khFocus=null;let k;for(let i=0;i<4;i++)k=khBasicFocus(g,p,'pl_strike',t);return k};
    check.equal(focus(),1);hasBuff(t,'seal',p.id).n=3;check.ok(focus()>1);g.khBasic=false;
    // 队友引爆自己的三层，主角的印不动。审判溅到旁边时，也只叠出手人的印
    const side=mob(42,60);use(q,'pl_judge');check.deepEqual([seals(t,q),seals(t,p),seals(side,q),seals(side,p)],[0,3,1,0]);
    // 主目标以外打七成半，只管主角在野外和副本，队友、竞技场、战场不变
    const k=KH_SIDE.paladin3;check.ok(k<1);
    for(const e of [t,side])e.buffs.length=0;
    for(const [u,want] of [[p,k],[q,1]]){
      t.taken=side.taken=0;u.gcd=0;u.cds[storm]=0;u.khOr=null;check.equal(castSk(g,u,storm),'ok');ratio(side.taken,t.taken,want);
    }
    // 说明里写的成数：风暴主目标以外七成半，印爆、陨光溅到旁边不到四成
    check.equal(k,.75);check.ok(SK.pl_storm.d.includes('主目标以外的怪受七成半'));
    for(const [id,seal,texts] of [['pl_judge',3,[TAL.l37.d]],['pl_ray',0,[TAL.l3b.d,SK.pl_ray.d]]]){
      for(const e of [t,side])e.buffs.length=0;
      if(seal)addBuff(t,'seal',15,{by:p.id,n:seal});
      p.gcd=0;p.cds[id]=0;p.res=p.resMax;p.khOr=null;khResetPaths(g);g.ev.length=0;check.equal(castSk(g,p,id),'ok');
      // 只比技能本身那一下，不算橙武天罚追加的
      const hit=e=>Math.max(...g.ev.filter(x=>x.k==='dmg'&&x.t===e.id).map(x=>x.v));
      ratio(hit(side),hit(t),.5*k);check.ok(.5*k<.4&&texts.every(d=>d.includes('不到四成')),id);
    }
    check.equal(khIceMul(g,p,{},side),k);
    for(const kind of ['arena','bg']){g.kind=kind;check.equal(khIceMul(g,p,{},side),1,kind+' 照旧')}
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const env={check,window:{addEventListener(){}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},setInterval(){}};
for(const on of [false,true])new Script(legend(js,on).replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:12000});
console.log('通过 · 惩戒圣光之刃、天罚之锤和神圣风暴，范围、斩杀、暴击刷新、圣印各叠各的、耗蓝、旁边七成半与 T1/T3 装备联动');

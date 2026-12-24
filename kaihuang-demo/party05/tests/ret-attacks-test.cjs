'use strict';
// node tests/ret-attacks-test.cjs [index.html]。仅内存木桩，走实际输入、施法、冷却、命中与装备结算。橙武封存和打开各跑一遍。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const check=require('node:assert/strict');
const legend=require('./legend-switch.cjs');

function trial(){
  const blade='pl_blade',storm='pl_storm';
  const seals=t=>hasBuff(t,'seal')?.n||0;
  const ratio=(hit,base,k)=>check.ok(base>0&&Math.abs(hit-base*k)<=2,hit+' / '+base+' 应为 '+k);
  mobAI=()=>{}; // 木桩不移动、不反击，避免自动接敌干扰边界判定。
  function scene(ti=2,mid=false){
    const ch=mid?khPaladinPreset('seal'):khLowPaladinPreset('seal');
    if(ti!==2)check.ok(khFitApply(ch,ti).ok);
    const g=baseG('field',45119,{auto:false});
    g.khBasic=false;g.manual=true;g.pull=true;g.calm=0;g.led=ledNew();g.respawn=[];
    const p=mkHero(g,charStats(ch),0,0,true);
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
    p.target=t.id;p.res=11;check.equal(cast(blade),'res');check.ok(!p.cds[blade]&&!p.gcd);
    p.res=12;g.input.mx=1;g.input.press.push(p.sk.indexOf(blade));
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
    addBuff(b,'seal',15,{n:1});addBuff(c,'seal',15,{n:3});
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
    p.target=t.id;addBuff(t,'seal',15,{n:2});p.cds.pl_judge=5;
    check.equal(cast(blade),'ok');check.equal(seals(t),3);check.equal(p.cds.pl_judge,0);
    check.equal(khReady(g,'pl_judge')?.mult,1.4);
    wait(1.5);check.equal(cast(storm),'ok');check.equal(seals(t),3);
    wait(1.5);check.equal(cast('pl_ray'),'ok');check.equal(seals(t),3);
    check.ok(khReady(g,'pl_judge'));check.ok(!p.khOr?.guard);
    wait(1.5);check.equal(cast('pl_judge'),'ok');check.equal(seals(t),2);
    check.ok(!khReady(g,'pl_judge'));check.ok(p.khOr.guard);
    check.equal(damage(KH_LEGEND.paladin)>0,KH_LEGEND_ON);
    wait(1.5);check.ok(damage(khOrangeId('paladin',2))>0);
    check.equal(cast('pl_strike'),'ok');check.equal(seals(t),3);
    check.ok(damage(mid?'khsu4':'khsu6')>0);
  }
  for(const mid of [false,true]){
    const {g,p,mob,cast,wait,damage}=scene(2,mid),t=mob(42);
    p.target=t.id;addBuff(t,'seal',15,{n:3});khHolyJudge(g,p);
    check.equal(cast('pl_judge'),'ok');wait(1.5);
    check.equal(cast(blade),'ok');check.ok(damage(mid?'khsu4':'khsu6')>0);
    check.equal(seals(t),mid?2:3);
  }
  {
    const {p,mob,cast,wait}=scene(),t=mob(42);
    p.target=t.id;check.equal(cast('pl_verdict'),'ok');wait(1.5);
    check.equal(cast(blade),'ok');check.equal(seals(t),2);
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const env={check,window:{addEventListener(){}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},setInterval(){}};
for(const on of [false,true])new Script(legend(js,on).replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:12000});
console.log('通过 · 惩戒圣光之刃、天罚之锤和神圣风暴，范围、斩杀、暴击刷新、圣印与 T1/T3 装备联动');

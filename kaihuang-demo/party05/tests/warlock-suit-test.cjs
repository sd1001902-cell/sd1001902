'use strict';
// node tests/warlock-suit-test.cjs [index.html]。术士六套套装、三件橙装的触发次数和数值。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq}=assert,near=(a,b,e,w)=>ok(Math.abs(a-b)<=e,(w||'')+' '+a+' ≠ '+b);
  const scene=(ti,sets,orange={},n=1)=>{
    const c=newChar('seal','human','warlock','试魂');c.lv=40;
    for(const j of botTrees('warlock',ti))for(const t of TREE.warlock[j].t)while(talAdd(c,t.id));
    khMainSet(c,ti);CH=c;const s=charStats(c);if(sets)khApplySets(s,c,sets);Object.assign(s.flags,orange);
    const g=G=newDungeon(s,'ruins',37,{}),p=g.player;g.auto=false;g.khBasic=false;g.zones.length=0;g.rnd=()=>.99;
    for(const b of g.party)if(b!==p){b.alive=false;b.hp=0}
    for(const e of g.units)if(e.team===1)e.alive=false;
    const es=[];for(let i=0;i<n;i++){const e=mkMob(g,'wolf',40,p.x+i*40,p.y-150,{});e.hp=e.hpMax=1e9;e.pow=0;e.spd=0;e.combat=true;e.abil=[];es.push(e)}
    p.target=es[0].id;p.crit=0;p.res=0;return {g,p,e:es[0],es};
  };
  const step=(o,sec)=>{for(let i=0;i<Math.round(sec*30);i++){for(const e of o.es){e.combat=true;e.stun=9}
    unitUpdate(o.g,o.p,TICK);for(const e of o.es)if(e.alive)unitUpdate(o.g,e,TICK);khSuTick(o.g,o.p);khOrTick(o.g);
    for(let k=o.g.proj.length-1;k>=0;k--){const q=o.g.proj[k],t=o.g.byId[q.tid];o.g.proj.splice(k,1);if(t?.alive)khProjectileDamage(o.g,o.p,t,q)}
    o.g.t+=TICK;o.g.tick++}};
  const cast=(o,id)=>{o.p.gcd=0;eq(castSk(o.g,o.p,id,true),'ok',id)};
  const extra=(o,led,fn)=>{let n=0,d=0;const q=khOrFlush;khOrFlush=function(g){if(!g.khOrBusy&&!(g.khOrDepth>0)&&g.khOrQ)for(const x of g.khOrQ)if(x.u===o.p&&x.led===led){n++;d+=x.amt}return q.apply(this,arguments)};
    try{fn()}finally{khOrFlush=q}return [n,d]};
  const set=(t,n)=>{const a=[0,0,0,0];a[t]=n;return a};
  // 文案：两系三档三条，力度换算后没有花括号
  for(const key of ['warlock0','warlock1'])for(const t of [1,2,3])for(const n of [1,2,3])ok(!/[{}]/.test(khSuitText(key,t,n)));
  { // T1 折磨：四件剥魂后三跳，六件每三道
    const o=scene(0,set(1,6));cast(o,'wl_rot');cast(o,'wl_pain');
    let [n]=extra(o,'khsu4',()=>{khWlPeel(o.g,o.p,o.e);step(o,3)});eq(n,3,'剥魂后三跳');
    [n]=extra(o,'khsu6',()=>{khWlPeel(o.g,o.p,o.e);step(o,.1);khWlPeel(o.g,o.p,o.e);step(o,.1)});eq(n,1,'第三道招来灯鬼');
  }
  { // T2 折磨：三咒齐全抽魂多带一跳，每两道开沉渊六秒，近敌一半
    const o=scene(0,set(2,6),{},2);cast(o,'wl_rot');cast(o,'wl_pain');cast(o,'wl_drain');
    let [n]=extra(o,'khsu4',()=>step(o,2.05));eq(n,0,'缺一咒不触发');
    cast(o,'wl_soul');[n]=extra(o,'khsu4',()=>step(o,3.3));ok(n>=2);
    const q=scene(0,set(2,6),{},2);khWlPeel(q.g,q.p,q.e);[n]=extra(q,'khsu6',()=>step(q,2));eq(n,0);
    khWlPeel(q.g,q.p,q.e);let d;[n,d]=extra(q,'khsu6',()=>step(q,6.5));eq(n,12,'六秒两个目标');
  }
  { // T3 折磨：四道一次月蚀，开爆发立刻一次，咒都在；吞魂后八秒每跳更疼
    const o=scene(0,set(3,6));cast(o,'wl_rot');cast(o,'wl_pain');cast(o,'wl_soul');
    let [n]=extra(o,'khsu6',()=>{for(let i=0;i<4;i++){khWlPeel(o.g,o.p,o.e);step(o,.05)}});eq(n,1);for(const id of WL_IDS)ok(hasBuff(o.e,id,o.p.id));
    [n]=extra(o,'khsu6',()=>{eq(castSk(o.g,o.p,'wl_frenzy',true),'ok');step(o,.05)});eq(n,1,'爆发立刻月蚀');
    khV2Call(o.g,o.p,'devour',o.e);const w=khSuMul(o.g,o.p,o.e,{khFrom:'wl_rot',khPeriodic:'wl_rot'});step(o,8.1);
    near(w/khSuMul(o.g,o.p,o.e,{khFrom:'wl_rot',khPeriodic:'wl_rot'}),1+.12*khSuitK('warlock0',3),1e-9);
  }
  { // 召唤三档
    let o=scene(1,set(1,6)),n;[n]=extra(o,'khsu6',()=>{for(let i=0;i<3;i++){o.p.res=7;cast(o,'wl_order');step(o,1.4)}});eq(n,1,'三次号令一只鬼豹');
    [n]=extra(o,'khsu4',()=>step(o,3));ok(n>=1&&n<=3);
    o=scene(1,set(2,6));o.p.res=7;[n]=extra(o,'khsu6',()=>{cast(o,'wl_order');step(o,1.4)});eq(n,0,'不齐三兽没有回潮');
    cast(o,'wl_zheng');cast(o,'wl_bifang');o.p.res=7;[n]=extra(o,'khsu6',()=>{cast(o,'wl_order');step(o,1.4)});eq(n,1);
    o=scene(1,set(3,6));for(let i=0;i<3;i++){o.p.res=7;cast(o,'wl_order');step(o,1.4)}eq(o.p.khSu.flame,3);ok(!(o.p.khSu.night>o.g.t));
    o.p.res=7;cast(o,'wl_order');ok(o.p.khSu.night>o.g.t+7);[n]=extra(o,'khsu6',()=>step(o,4));ok(n>=2);step(o,13);eq(o.p.khSu.flame,0);
    o.p.cds.wl_king=0;eq(castSk(o.g,o.p,'wl_king',true),'ok');ok(o.p.khSu.night>o.g.t);
  }
  { // 橙装
    // 忘川骨笛跟着咒跳：只认当前目标，剥魂不再减冷却。二阶三咒齐跳一次，不连锁。三阶开着大招时延长，一次最多两秒
    const F=KH_WL.flute,open=(tier,hit=true)=>{const o=scene(0,null,{khOrange:'warlock0',khOrT:tier});cast(o,'wl_rot');cast(o,'wl_pain');cast(o,'wl_soul');o.g.rnd=()=>hit?0:.999;return o};
    const bite=(o,id='wl_rot',t=o.e)=>khWlBite(o.g,o.p,t,hasBuff(t,id,o.p.id),0),jumps=o=>{let n=0;const d=dealDmg;dealDmg=function(g,s,t,v,x={}){if(x.khPeriodic&&x.khPeriodic!=='wl_husk')n++;return d.apply(this,arguments)};return ()=>{dealDmg=d;return n}};
    let o=open(1);o.p.cds.wl_frenzy=o.p.cds.wl_king=50;khWlPeel(o.g,o.p,o.e);eq(o.p.cds.wl_frenzy,50,'剥魂不减');
    let n=jumps(o);bite(o);eq(n(),1);near(o.p.cds.wl_frenzy,50-F.cut,1e-9);eq(o.p.cds.wl_king,o.p.cds.wl_frenzy);
    o.p.cds.wl_frenzy=.7;bite(o);eq(o.p.cds.wl_frenzy,0);const was=o.p.khOr.n;bite(o);eq(o.p.khOr.n,was,'冷却好了一阶不触发');
    o=open(1,false);o.p.cds.wl_frenzy=50;for(let i=0;i<20;i++)bite(o);eq(o.p.cds.wl_frenzy,50,'没中不减');
    o=open(3);o.p.cds.wl_frenzy=50;o.p.target=0;bite(o);eq(o.p.cds.wl_frenzy,50,'不是当前目标不算');
    o=open(2);o.p.cds.wl_frenzy=50;n=jumps(o);bite(o);eq(n(),4,'本来一跳加三咒齐跳');near(o.p.cds.wl_frenzy,48,1e-9);
    o=open(3);o.g.rnd=()=>.999;eq(castSk(o.g,o.p,'wl_frenzy',true),'ok');const end=o.g.khBurst.until;o.g.rnd=()=>0;
    bite(o);near(o.g.khBurst.until,end+F.more,1e-9);for(let i=0;i<8;i++)bite(o);near(o.g.khBurst.until,end+F.max,1e-9,'封顶');
    o=open(2);o.g.rnd=()=>.999;eq(castSk(o.g,o.p,'wl_frenzy',true),'ok');const same=o.g.khBurst.until;o.g.rnd=()=>0;bite(o);eq(o.g.khBurst.until,same,'二阶不延长');
    o=scene(1,null,{khOrange:'warlock1',khOrT:3});o.p.res=7;cast(o,'wl_order');eq(o.p.res,0,'不齐不返');step(o,1.4);cast(o,'wl_zheng');cast(o,'wl_bifang');o.p.res=7;
    [n]=extra(o,'khor_warlock_1',()=>{cast(o,'wl_order');near(o.p.res,2,1e-9);step(o,1.4)});eq(n,1);
    o=scene(0,null,{khOrCom:'warlock',khOrComT:1});cast(o,'wl_drain');o.p.mx=1;o.p.spd=0;step(o,.1);ok(!o.p.cast,'没开护体走动会断');
    o.p.mx=0;eq(castSk(o.g,o.p,'wl_shell',true),'ok');near(o.p.cds.wl_shell,30,1e-9);cast(o,'wl_drain');o.p.mx=1;step(o,2);ok(o.p.cast?.chan,'护体期间边走边抽');step(o,7);ok(!o.p.cast);
    o=scene(0,null,{khOrCom:'warlock',khOrComT:3});eq(castSk(o.g,o.p,'wl_shell',true),'ok');near(o.p.cds.wl_shell,22,1e-9);
  }
  console.log('术士套装和橙装专项通过：六套触发、三件橙装三阶。');
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}},window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:60000});

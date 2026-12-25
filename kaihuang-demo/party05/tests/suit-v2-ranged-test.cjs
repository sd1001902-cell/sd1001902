'use strict';
// node tests/suit-v2-ranged-test.cjs [index.html]。只使用内存角色，按普通/强化技能实际出手和命中。
// up(幅度) 是满力度的幅度乘上 khSuitK 以后的倍数，改力度表不用改这里。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm');
const check=require('node:assert/strict');
function run(){
  loadGame();SND_ON=false;
  const close=(v,w)=>check.ok(Math.abs(v-w)<1e-7,v+' != '+w);
  const parts=KH_WEAVE_PARTS.filter(Boolean);
  const repeat=(n,fn)=>{for(let i=0;i<n;i++)fn(i)};
  function stage(key,tier,count=6,auto=false,bot=false){
    const cls=key.slice(0,-1),tree=+key.slice(-1),ch=newChar('seal','human',cls,'远程');
    ch.lv=40;
    for(const b of botTrees(cls,tree))for(const t of TREE[cls][b].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    check.ok(khMainSet(ch,tree));
    parts.slice(0,count).forEach((name,i)=>ch.eq[name]='set'+(tier[i]||tier)+'_'+cls+'_'+name);
    const ps=charStats(ch),g=baseG('field',4319,{auto});
    g.khBasic=false;g.pull=true;g.calm=0;g.manual=!auto;g.rnd=()=>.97;
    if(bot)mkHero(g,charStats(ch),0,0,true);
    const u=mkHero(g,ps,0,0,!bot);
    const spawn=(x=160,y=0)=>{
      const t=mkMob(g,'bibi',40,x,y);
      t.hp=t.hpMax=1e9;t.combat=true;return t;
    };
    const t=spawn();u.target=t.id;u.crit=0;u.res=0;
    const s=khSuState(u);check.equal(s.key,key);
    if(typeof tier==='number')check.equal(s.c[tier],count);
    const impact=p=>khProjectileDamage(g,u,g.byId[p.tid],p);
    const act=(id,a=false,z=t)=>{
      doSkill(g,u,id,z,a);
      const shots=g.proj.splice(0);
      for(const p of shots)if(p.k!=='meteor')impact(p);
      khOrFlush(g);
      return shots;
    };
    const mul=(id,o={})=>khSuMul(g,u,t,{khSkill:id,khFrom:id,...o});
    const got=n=>g.led?.m[u.id]?.d?.['khsu'+n]||0;
    const proc=()=>g.ev.filter(e=>e.k==='khSu'&&e.tier).length;
    const step=dt=>{g.t+=dt;khSuTick(g,u)};
    g.led=ledNew();
    const k=typeof tier==='number'?khSuitK(key,tier):0,up=v=>1+v*k;
    return {u,g,t,s,act,mul,got,proc,step,spawn,k,up};
  }
  {
    const {u,g,s,act,mul,got,up}=stage('hunter0',1);
    close(mul('h_quick'),up(.1));close(mul('h_aim'),1);
    close(mul('h_aim',{khV2Shot:{steady:true}}),up(.1));
    close(mul('h_quick',{khV2Shot:{precise:true}}),up(.1)*up(.5));
    u.crit=1;act('h_aim');check.equal(s.precise,1);
    repeat(4,()=>{const p=act('h_quick');check.ok(p[0].khV2Shot.precise);act('h_conc');act('h_aim')});
    check.ok(got(6)>0&&u.res>=20);check.equal(s.pairs,0);
  }
  {
    const {g,s,u,t,act,got,mul,step,spawn,up}=stage('hunter0',2);
    close(mul('h_pierce'),up(.25));check.equal(khV2Cost(g,u,'h_pierce',30),15);
    spawn(200);act('h_pierce');act('h_pierce');step(10);check.equal(s.wind,6);
    repeat(3,()=>act('h_aim'));check.equal(s.wind,3);check.ok(got(4)&&got(6));
  }
  {
    const {s,u,t,g,act,mul,got,up}=stage('hunter0',3);
    close(mul('h_aim'),up(.15)*up(.15));t.x=300;close(mul('h_aim'),up(.25)*up(.15));
    u.cds.h_pierce=60;repeat(6,()=>act('h_aim'));
    check.equal(s.moon,5);check.equal(s.star,1);check.equal(u.cds.h_pierce,0);
    act('h_pierce',{data:{lethal:true},mult:1.3});check.ok(got(6)>0);
    repeat(15,()=>act('h_aim'));check.equal(s.star,1);check.equal(s.moon,5);
  }
  {
    const {s,u,t,g,act,mul,got,step,up}=stage('hunter1',1);
    close(mul('pet',{khFang:1}),up(.15));check.equal(khV2Cost(g,u,'h_bite',20),15);
    act('h_bite');close(mul('h_quick'),up(.1));step(6);close(mul('h_quick'),1);
    repeat(4,()=>dealDmg(g,u,t,48,{khFang:1}));
    check.ok(s.rip);act('h_aim');check.ok(got(6)>0&&u.res>=12);
  }
  {
    const {s,u,t,g,act,mul,got,up}=stage('hunter1',2);
    close(mul('h_bite'),up(.2));close(mul('',{khPeriodic:'bleed'}),up(.2));
    addBuff(t,'bleed',12,{dps:100000,by:u.id+1,acc:0});
    act('h_bite');check.equal(got(2),0);act('h_bite');check.ok(got(2)>0&&got(2)<100000);
    repeat(2,()=>{act('h_aim');check.equal(s.strong,2);repeat(2,()=>dealDmg(g,u,t,48,{khFang:1}))});
    check.ok(got(4)>0&&got(6)>0);
  }
  {
    const {s,u,t,act,mul,got,step,up}=stage('hunter1',3);
    close(mul('h_aim'),up(.12));close(mul('pet',{khFang:1}),up(.2));
    repeat(3,()=>act('h_bite'));check.equal(s.joint,6);check.ok(got(4)>0&&got(6)>0);
    repeat(6,()=>act('h_aim'));check.equal(s.joint,0);check.equal(s.wolf.n,5);
    const m=got(6);step(8);check.ok(!s.wolf&&got(6)>m);
  }
  const trap={data:{trap:true,explosive:true}};
  {
    const {s,u,g,t,act,mul,got,step,up}=stage('hunter2',1);
    close(mul('',{khPeriodic:'poison'}),up(.12));check.equal(khV2Cost(g,u,'h_quick',12),8);
    act('h_bomb',trap);check.equal(s.hook,2);repeat(3,()=>act('h_quick'));check.ok(got(4)>0);
    check.equal(s.snakes[t.id].left,4);step(2);check.equal(s.snakes[t.id].left,2);
    const m=got(6);repeat(3,()=>act('h_quick'));check.ok(got(6)>m);
  }
  {
    const {s,u,t,g,act,mul,got,up}=stage('hunter2',2);
    close(mul('h_bomb'),up(.2));close(mul('h_tox'),up(.25));
    act('h_bomb',trap);check.equal(s.mines,2);act('h_locust');check.equal(s.mines,1);
    act('h_bomb',trap);check.ok(got(4)>0&&got(6)>0);check.equal(s.mines,2);
  }
  {
    const {s,u,t,g,act,mul,got,spawn,k,up}=stage('hunter2',3);
    for(const id of ['h_bomb','h_quick','h_locust'])close(mul(id),up(.18));
    spawn(170);addBuff(t,'poison',6,{by:u.id,dps:100,acc:0});
    act('h_bomb',trap);check.equal(s.field.n,2);check.equal(s.venom,2);
    act('h_quick');check.equal(s.venom,1);repeat(2,()=>act('h_aim'));
    check.equal(s.field.n,5);check.equal(got(6),0);
    const opt={khV2Base:true,khFrom:'h_quick',khSkill:'h_quick',phys:true,khThunder:false};
    const full=k*6*1.45*170*u.pow*(1+skb(u,'h_quick','dmg'))*(1-t.armor)*heroMul(g,u,t,opt);
    act('h_aim');check.ok(!s.field);
    check.equal(got(6),Math.round(full)+Math.round(full*.5));
    act('h_bomb',trap);check.ok(!s.field);act('h_bomb',trap);check.equal(s.field.n,2);
  }
  {
    const {s,u,g,act,mul,got,up}=stage('mage0',1);
    close(mul('m_pyro'),up(.1));close(mul('m_bolt',{khV2Shot:{candle:true}}),up(.2));check.equal(khV2Cost(g,u,'m_bolt',40),34);
    act('m_pyro');repeat(2,()=>act('m_bolt'));check.equal(s.flames,1);check.ok(u.res>=16);
    act('m_pyro');check.ok(got(6)>0);
  }
  {
    const {s,u,g,act,mul,step,got,up}=stage('mage0',2);
    close(mul('m_pyro'),up(.18));check.equal(khV2Cost(g,u,'m_pyro',40),34);
    act('m_pyro');step(1);act('m_bolt');act('m_pyro');check.equal(s.wave.n,1);check.equal(s.wave.end,7);
    repeat(2,()=>act('m_bolt'));check.ok(got(4)>0&&got(6)>0);check.ok(!s.wave);act('m_pyro');
    const prev=got(6);step(6);check.ok(got(6)>prev&&!s.wave);
  }
  for(const auto of [false,true]){
    const {u,s,g,t,act,got,mul,up}=stage('mage0',3,6,auto);
    close(mul('m_pyro'),up(.18));close(mul('m_bolt'),up(.18));
    check.equal(khV2Cost(g,u,'m_pyro',40),34);check.equal(khV2Cost(g,u,'m_bolt',40),34);
    // 手动不掷骰子：强化炎爆每次暴击攒七成，攒满再给一发，余数带到下一轮。全自动没有主修对象，仍按七成几率。两边每轮最多四发
    u.crit=1;act('m_bolt');check.equal(u.khPyroIcd,7);
    let n=0;
    const round=()=>{
      if(n){u.khPyroIcd=0;act('m_bolt')}
      let k=0;
      for(let a;a=khReady(g,'m_pyro');){
        check.equal(a.data.chain,++k);khProcTake(g,u,a);act('m_pyro',a);
        check.equal(s.pyros,++n%3);check.equal(got(6)>0,n>=3);
      }
      return k
    };
    for(const luck of [.65,.75]){
      g.rnd=()=>luck;if(!auto)khPath(g,u).s.luck=undefined;
      check.equal(Array.from({length:6},round).join(),auto?luck<.7?'4,4,4,4,4,4':'1,1,1,1,1,1':'2,4,1,3,3,4');
    }
    act('m_pyro');check.equal(s.pyros,n%3,'没强化的不计数');
  }
  {
    // 没有四件时每次攒一半：每暴击两次再给一发
    const {u,g,act}=stage('mage0',1);u.crit=1;const give=[];
    repeat(4,()=>{u.khPyroIcd=0;act('m_bolt');for(let a;a=khReady(g,'m_pyro');){khProcTake(g,u,a);act('m_pyro',a);give.push(+!!khReady(g,'m_pyro'))}});
    check.equal(give.join(),'1,0,1,0,1,0,1,0');
  }
  {
    const {u,s,g,t,act,mul,got,up}=stage('mage1',1);
    close(mul('m_ice'),up(.12));check.equal(khV2Cost(g,u,'m_bolt',40),34);
    repeat(3,()=>act('m_ice'));close(mul('m_ice'),up(.12)*up(.12));
    check.equal(khV2Receive(g,'guard',t,u,1000,{}),Math.round(1000*up(-.06)));
    act('m_ice');check.ok(got(6)>0&&u.res>=20);check.equal(s.crystal,1);
  }
  {
    const {s,u,t,g,act,mul,got,spawn,up}=stage('mage1',2);
    close(mul('m_ice'),up(.15));close(mul('m_frostbolt'),up(.15));
    act('m_ice');check.ok(got(4)>0);check.equal(s.eye,t.id);
    const other=spawn();repeat(2,()=>act('m_ice',false,other));check.ok(got(6)>0);
  }
  {
    const {s,u,t,g,act,mul,got,up}=stage('mage1',3);
    close(mul('m_ice'),up(.2));close(mul('m_frostbolt'),up(.2));close(mul('',{khPeriodic:'abyss'}),up(.2));
    act('m_abyss');repeat(3,()=>act('m_ice'));check.ok(got(6)>0);
    repeat(5,()=>act('m_ice'));check.equal(s.instant,3);check.ok(got(4)>0);
    u.res=u.resMax;check.equal(castSk(g,u,'m_bolt'),'ok');check.equal(s.instant,2);check.ok(!u.cast);
  }
  const charge=u=>{u.stk={id:'charge',n:t2charge(u),t:8};u.t2s.dis=1};
  // 混穿四件保留放电节奏，第三响不应拿到六件伤害。
  for(const bot of [false,true]){
    const {s,u,act,got}=stage('mage2',[3,3,3,3,2,2],6,false,bot);
    charge(u);act('m_chain');check.equal(u.stk.n,Math.ceil(t2charge(u)/2));
    charge(u);act('m_chain');check.equal(s.fill,1);
    act('m_bolt');check.equal(u.stk.n,t2charge(u));
    act('m_chain');check.equal(s.drum,0);check.equal(got(6),0)
  }
  {
    const {s,u,g,t,act,mul,got,up}=stage('mage2',1);
    close(mul('m_chain',{khThunder:false}),up(.12));close(mul('m_bolt',{khV2Shot:{rebound:true}}),up(.25));check.equal(khV2Cost(g,u,'m_bolt',40),34);
    charge(u);act('m_chain');check.equal(u.stk.n,1);check.equal(s.rebound,1);
    const [p]=act('m_bolt');check.ok(p.khV2Shot.rebound);
    charge(u);act('m_chain');check.ok(got(6)>0&&u.res>=25);
  }
  {
    const {s,u,t,g,act,mul,got,spawn,up}=stage('mage2',2);
    close(mul('m_chain',{khThunder:true}),up(.18));close(mul('m_chain',{khThunder:false}),1);
    close(mul('m_discharge'),up(.18));close(mul('m_bolt',{khV2Shot:{spike:true}}),up(.7));
    spawn(170);repeat(3,()=>act('m_chain'));check.equal(s.nails,3);
    charge(u);act('m_chain');check.equal(s.nails,0);check.equal(s.spike,1);check.ok(got(6)>0);
    const [p]=act('m_bolt');check.ok(p.khV2Shot.spike);
  }
  {
    const {s,u,t,g,act,mul,got,up}=stage('mage2',3);
    close(mul('m_bolt'),up(.18));close(mul('m_discharge'),up(.18));close(mul('m_chain',{khThunder:true}),up(.18)*up(.2));
    close(mul('m_chain',{khThunder:true,khV2Shot:{full:true}}),up(.18)*up(.5));
    const cap=t2charge(u);u.stk={id:'charge',n:cap-2,t:8};act('m_chain');
    check.ok(khReady(g,'m_chain'));check.equal(u.stk.n,cap);act('m_chain');
    check.equal(u.stk.n,Math.ceil(cap/2));check.equal(s.drum,1);
    charge(u);act('m_chain');check.equal(s.fill,1);act('m_bolt');
    check.equal(u.stk.n,cap);check.equal(u.t2s.dis,1);act('m_chain');
    check.equal(s.drum,0);check.ok(got(6)>0);
  }
  {
    // 返满充能引出的雷暴在技能放完以后才打，照样记在连环电名下，伤害统计里没有「其他」
    const {s,u,g,t,act}=stage('mage2',3);
    repeat(2,()=>{charge(u);act('m_chain')});check.equal(s.fill,1);
    const p=khPath(g,u);p.s.stormUntil=g.t+5;g.led=ledNew();u.dmg=0;
    doSkill(g,u,'m_bolt',t,false);      // 炎弹还在飞，先只看雷暴
    check.equal(p.s.stormUntil,0,'返满应引出雷暴');check.ok(u.dmg>0);
    check.equal(g.led.m[u.id].d.m_chain,u.dmg);check.ok(!g.led.m[u.id].d.other);
  }
  for(const bot of [false,true]){
    const {u,s,g,t,act,mul}=stage('hunter0',[1,1,2,2,3,3],6,false,bot);
    const at=(tier,v)=>1+v*khSuitK('hunter0',tier);
    close(mul('h_quick'),at(1,.1));close(mul('h_aim'),at(3,.15));close(mul('h_pierce'),at(3,.15)*at(2,.25));
    act('h_pierce');check.ok(!s.wind);g.kind='arena';close(mul('h_quick'),1);
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js);
new Script(js.replace('/* party05-end */',()=>'('+run.toString()+')()'),{filename:file}).runInNewContext({
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},window:{addEventListener(){}},
  setInterval(){},check,console
},{timeout:30000});
console.log('通过 · 猎人与法师 6 主修 × T1/T2/T3，强化、溢出、回收、混搭、队友与 PvP 隔离');

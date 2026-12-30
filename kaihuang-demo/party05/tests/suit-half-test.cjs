'use strict';
// node tests/suit-half-test.cjs [index.html]。套装力度：力度表取值、162 行文字换算、文字和实战一致、混穿各按各档、打法类数字不受影响。
// 只用内存里的临时角色。实战一栏从玩家看到的文字里取数，再和真实出手、挨打的结果比，允许差在取整以内。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),check=require('node:assert/strict');
function run(){
  loadGame();SND_ON=false;
  const eq=check.equal,ok=check.ok,R=x=>x<10?+x.toFixed(1):Math.round(x);
  const near=(a,b,d,m)=>ok(Math.abs(a-b)<=d,m+'：'+a+' 和 '+b);
  const parts=KH_WEAVE_PARTS.filter(Boolean),six=t=>Array(6).fill(t);
  const keys=CLS_ALL.flatMap(c=>TREE[c].map((_,i)=>c+i)),clsOf=k=>k.slice(0,-1),tiOf=k=>+k.slice(-1);
  const roleOfKey=k=>TREE[clsOf(k)][tiOf(k)].role||'dps';

  // —— 力度表 ——
  eq(KH_SUIT_K._,.5);
  for(const key in KH_SUIT_K)if(key!=='_'){
    ok(keys.includes(key)&&KH_SUIT_K[key].length===3,key);eq(roleOfKey(key),'dps',key+' 坦克和治疗不单独写');
    KH_SUIT_K[key].forEach((v,i)=>{ok(v>=.2&&v<=.7,key+' '+v);eq(khSuitK(key,i+1),v)})
  }
  for(const key of keys)if(!KH_SUIT_K[key])for(const t of [1,2,3])eq(khSuitK(key,t),.5);
  eq(khSuitK('warrior0'),.5);

  // —— 文字：圈住的数乘力度，四舍五入到整数，小于 1 的留一位，别的字一个不动 ——
  function shown(key,t,n){
    const raw=KH_V2_SETS[key][t-1][n/2],text=khSuitLines(clsOf(key),tiOf(key),t)[n/2-1].text;
    const src=[...raw.matchAll(/\{([\d.]+)\}/g)].map(m=>+m[1]),out=[];let at=0;
    raw.split(/\{[\d.]+\}/).forEach((s,i)=>{
      ok(text.startsWith(s,at),key+' T'+t+' '+n+' 件原文被改动 '+text);at+=s.length;
      if(i<src.length){const m=/^[\d.]+/.exec(text.slice(at))[0];out.push(+m);at+=m.length}
    });
    eq(at,text.length);ok(!/[{}]|undefined|NaN/.test(text),text);
    return {src,out}
  }
  let lines=0,marks=0;const plain=[];
  for(const key of keys)for(const t of [1,2,3])for(const n of [2,4,6]){
    const {src,out}=shown(key,t,n),k=khSuitK(key,t);lines++;marks+=src.length;
    if(!src.length)plain.push(key+'T'+t+'-'+n);
    src.forEach((v,i)=>eq(out[i],v*k<1?+(v*k).toFixed(1):R(v*k),key+' T'+t+' '+n+' 件'))
  }
  eq(lines,keys.length*9);
  check.deepEqual(plain.sort(),['mage0T3-4','paladin0T1-2','paladin1T1-6','warrior0T1-2','warrior1T1-4'],'只有这几条不带力度');

  function hero(key,tiers){
    const cls=clsOf(key),ti=tiOf(key),ch=newChar('seal','human',cls,'量尺');ch.lv=40;
    for(const b of botTrees(cls,ti))for(const t of TREE[cls][b].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    ok(khMainSet(ch,ti));tiers.forEach((t,i)=>ch.eq[parts[i]]='set'+t+'_'+cls+'_'+parts[i]);
    return ch
  }
  function room(key,tiers,bot=false){
    const ch=hero(key,tiers),g=baseG('field',4319,{});
    g.pull=true;g.calm=0;g.manual=true;g.rnd=()=>.99;g.led=ledNew();
    const mate=hero('hunter0',[]),u=mkHero(g,charStats(ch),6,0,!bot),ally=mkHero(g,charStats(mate),0,0,bot);
    const t=mkMob(g,'t_fei',40,44,0,{face:0});t.combat=true;t.hp=t.hpMax=1e9;g.boss=t;t.target=u.id;
    for(const v of [u,ally]){v.hp=v.hpMax=100000;v.crit=0}
    u.target=t.id;u.ftarget=ally.id;u.res=u.resMax;khSuTick(g,u);
    const s=khSuState(u);eq(s.key,key);
    const cast=(id,v=t,a)=>{
      doSkill(g,u,id,v,a);
      for(const p of g.proj.splice(0))if(p.s===u.id&&p.k!=='meteor')ledRun(g,u,p.khSkill||id,khProjectileDamage,null,[g,u,g.byId[p.tid],p],0);
      khOrFlush(g)
    };
    const book=(k,h)=>g.led.m[u.id]?.[h||'d']?.[k]||0;
    const guard=(v,d=100000,o={raw:1})=>100-khV2Receive(g,'guard',t,v,d,o)/d*100;
    const hurt=(v,d)=>dealDmg(g,t,v,d,{raw:1});
    const mul=o=>(khSuMul(g,u,t,o)-1)*100,skill=(id,o)=>mul({khSkill:id,khFrom:id,melee:1,...o});
    return {g,u,s,t,ally,cast,book,guard,hurt,mul,skill,ti:tiOf(key)}
  }

  // —— 文字和实战一致。每行 [套装, 档, 件, 第几个数, 类别, 实战里量出的数] ——
  const probes=[
    ['hunter0',1,2,0,'增伤',r=>r.skill('h_quick')],
    ['hunter0',1,4,0,'增伤',r=>{const a=r.skill('h_quick',{khV2Shot:{precise:true}}),b=r.skill('h_quick');return ((1+a/100)/(1+b/100)-1)*100}],
    ['rogue1',3,2,0,'增伤',r=>r.mul({khPoison:1,khPeriodic:'poison'})],
    ['warrior1',2,2,0,'增伤',r=>r.skill('w_cleave')],
    ['warrior2',1,2,0,'攻速',r=>(khV2Speed(r.g,r.u)-1)*100],
    ['warrior2',3,2,1,'暴击',r=>khV2Crit(r.g,r.u,r.t,{khAuto:1,khFrom:'auto'})*100],
    ['warrior1',1,6,0,'追加伤害',r=>{addBuff(r.t,'sunder',12,{by:r.u.id,n:t2cap(r.u)});r.cast('w_slash');return r.book('khsu6')/r.s.slash*100}],
    ['rogue2',1,4,0,'追加伤害',r=>{r.cast('r_step');r.cast('r_cut');return r.book('khsu4')/r.book('r_cut')*100}],
    ['mage1',2,4,0,'追加伤害',r=>{r.cast('m_ice');return r.book('khsu4')/r.book('m_ice')*100}],
    ['hunter2',3,4,0,'追加伤害',r=>{r.s.venom=1;r.cast('h_quick');return r.book('khsu4')/r.book('h_quick')*100}],
    ['paladin2',3,4,0,'追加伤害',r=>{r.s.sun=9;r.cast('pl_strike');return r.book('khsu4')/r.book('pl_strike')*100}],
    ['warrior0',1,4,0,'治疗',r=>{r.u.hp=50000;r.s.healReady=true;r.cast('w_slash');return r.book('khsu4','h')/1000}],
    ['paladin0',1,4,0,'治疗',r=>{r.u.hp=50000;r.cast('pl_ground',r.u);r.cast('pl_strike');return r.book('khsu4','h')/1000}],
    ['paladin1',3,4,1,'治疗',r=>{r.ally.hp=20000;r.cast('pl_light',r.ally);r.hurt(r.ally,100);return r.book('khsu4','h')/1000}],
    ['paladin1',2,2,0,'治疗',r=>(khV2Call(r.g,r.u,'healMul',r.ally,0,0,'pl_light')-1)*100],
    ['priest0',2,2,1,'治疗',r=>(khV2Call(r.g,r.u,'healMul',r.ally,1,1,'hot')-1)*100],
    ['priest1',3,2,0,'护盾',r=>(khSuWardMul(r.g,r.u,'p_ward')-1)*100],
    ['priest1',1,6,0,'护盾',r=>{r.cast('p_ward',r.ally);const full=r.ally.shield;r.hurt(r.ally,full*2);return khSuVeilNow(r.g,r.ally)/full*100}],
    ['paladin0',1,6,1,'护盾',r=>{r.cast('pl_ground',r.u);for(let i=0;i<3;i++)r.cast('pl_strike');return khSuVeilNow(r.g,r.u)/1000}],
    ['warrior0',1,6,1,'护盾',r=>{r.s.gate=4;r.cast('w_slash');return khSuVeilNow(r.g,r.u)/1000}],
    ['warrior0',2,4,0,'护盾',r=>{r.cast('w_slash');return r.s.plates[0]/1000}],
    ['warrior0',2,2,0,'减伤',r=>r.guard(r.u)],
    ['warrior0',3,6,1,'减伤',r=>{for(let i=0;i<5;i++)r.cast('w_slash');return r.guard(r.ally)}],
    ['paladin0',3,2,0,'减伤',r=>r.guard(r.u)],
    ['paladin0',2,4,0,'分摊',r=>{r.cast('pl_ground',r.u);r.u.khSuVeils=null;r.hurt(r.u,40000);const q=r.s.debts[0].left;return q/(q+100000-r.u.hp)*100/3}],
    ['paladin0',3,6,0,'分摊',r=>{r.s.statueUntil=9;r.s.personal=1e6;return 100-khV2Receive(r.g,'hurt',r.t,r.u,10000,{})/100}],
    ['priest1',2,4,0,'减伤',r=>{r.cast('p_ward',r.ally);r.hurt(r.ally,r.ally.shield*2);return r.guard(r.ally)}],
    ['priest1',3,6,2,'分摊',r=>{r.s.sky=1e6;return 100-khV2Receive(r.g,'hurt',r.t,r.ally,10000,{})/100}],
    ['mage1',1,4,1,'减伤',r=>{for(let i=0;i<3;i++)r.cast('m_ice');return r.guard(r.u)/3}]
  ];
  const kinds={};
  for(const [key,t,n,i,kind,fn] of probes)for(const bot of [false,true]){
    const name=key+' T'+t+' '+n+' 件'+(bot?'（队友）':'')+' '+kind,{src,out}=shown(key,t,n),got=fn(room(key,six(t),bot));
    near(got,src[i]*khSuitK(key,t),.06+src[i]*.002,name+' 实战与力度表');
    near(got,out[i],.56+src[i]*.002,name+' 实战与文字');
    kinds[kind]=(kinds[kind]||0)+1
  }
  ok(new Set(probes.map(p=>p[0]+p[1])).size>=8);
  for(const kind of ['增伤','追加伤害','治疗','护盾','减伤','分摊'])ok(kinds[kind]>1,kind);

  // —— 界面上读得到套装文字的几处都不带花括号 ——
  let html='';popup=(title,body)=>{html=body};
  for(const key of keys)for(const t of [1,2,3]){
    const ch=CH=hero(key,six(t)),{g,u}=room(key,six(t)),id='set'+t+'_'+clsOf(key)+'_head',bare=greenFor(clsOf(key),'head',19);
    khV2Gauge(u,1,3,'进度');
    const text=[khSuStates(g,u)[0].d,khSetTip(ch,id),khSetLoss(ch,ITEM[bare]),khSetDesc(ch,ITEM[id])];
    khSetsPage(()=>{},t,clsOf(key),'head',false,tiOf(key));text.push(html);
    const six6=khSuitLines(clsOf(key),tiOf(key),t)[2].text;
    for(const s of text)ok(s&&!/[{}]/.test(s),key+' T'+t+' 残留花括号 '+s);
    for(const i of [0,1,2,4])ok(text[i].includes(six6),key+' T'+t+' 第 '+i+' 处文字没换算')
  }

  // —— 混穿：两件、四件各取自己那一档。临时把三档写成不同的数，量完还原 ——
  const saved=JSON.stringify(KH_SUIT_K),alt=[.25,.5,.75];
  const pair={       // 三档两件都加在同一招上的主修，和各档满力度的幅度
    rogue0:[r=>r.skill('r_cut'),.12,.18,.18],rogue2:[r=>r.skill('r_cut'),.12,.18,.18],rogue1:[r=>r.mul({khPoison:1}),.12,.16,.2],
    mage0:[r=>r.skill('m_pyro'),.1,.18,.18],mage1:[r=>r.skill('m_ice'),.12,.15,.2],mage2:[r=>r.skill('m_discharge'),0,.18,.18],
    priest1:[r=>(khSuWardMul(r.g,r.u,'p_ward')-1)*100,.12,.16,.22]
  };
  for(const key of keys){
    KH_SUIT_K[key]=alt;
    for(const four of [1,2,3])for(const two of [1,2,3]){
      if(four===two)continue;
      const mix=[four,four,four,four,two,two],name=key+' 四件 T'+four+' 两件 T'+two;
      const r=room(key,mix),{g,u,t}=r,x=alt[four-1],shell=key==='warrior0'&&(four===3||two===3)?1+.12*alt[2]:1;
      khSuQueue(g,u,t,1000,4);khOrFlush(g);eq(r.book('khsu4'),1000*x,name+' 追加伤害');
      u.hp=50000;eq(khSuHealTo(g,u,u,1000,4),1000*x,name+' 追加治疗');
      khSuVeil(g,u,u,1000,5,'mix',4);eq(khSuVeilNow(g,u),R(1000*x*shell),name+' 护盾');
      khSuQueue(g,u,t,1000,6);eq(g.khOrQ.length,0,name+' 六件未激活');
      const p=pair[key];
      if(p)near(1+p[0](room(key,mix))/100,(1+p[four]*alt[four-1])*(1+p[two]*alt[two-1]),1e-9,name+' 两档增伤')
    }
    if(saved.includes('"'+key+'"'))KH_SUIT_K[key]=JSON.parse(saved)[key];else delete KH_SUIT_K[key]
  }
  {
    // T2 两件的旧流血结算，即使 T3 两件同时生效也按 T2 取。
    KH_SUIT_K.hunter1=alt;
    const r=room('hunter1',[3,3,3,3,2,2]),{g,u,t}=r;
    addBuff(t,'bleed',12,{dps:1000,by:u.id,acc:0});
    const old=.4*4*1000*heroMul(g,u,t,{khPeriodic:'bleed',khSkill:'h_bite'});
    r.cast('h_bite');near(r.book('khsu2'),old*alt[1],1,'旧流血按 T2 取');
    delete KH_SUIT_K.hunter1
  }
  eq(JSON.stringify(KH_SUIT_K),saved);

  // —— 打法类的数字不跟力度走：耗费、回复、层数、仇恨在低高两种力度下一样 ——
  const style=v=>{
    const keep=JSON.parse(saved),log=[];for(const k in KH_SUIT_K)delete KH_SUIT_K[k];KH_SUIT_K._=v;
    for(const key of keys)for(const t of [1,2,3]){
      const {g,u}=room(key,six(t));log.push(u.sk.map(id=>khV2Cost(g,u,id,40)).join())
    }
    let r=room('warrior0',six(1));r.u.res=0;r.cast('w_slash');log.push('怒气',r.u.res,'格',r.s.gate);
    const o={khFrom:'w_slash'};khSuMul(r.g,r.u,r.t,o);log.push('仇恨',o.thr);
    r=room('paladin0',six(1));r.u.res=0;r.cast('pl_strike');log.push('法力',r.u.res);
    r=room('hunter0',six(2));r.cast('h_pierce');log.push('风矢',r.s.wind);
    r=room('rogue1',six(2));r.u.cds.r_cloud=30;r.cast('r_cloud');log.push('冷却',r.u.cds.r_cloud);
    for(const k in KH_SUIT_K)delete KH_SUIT_K[k];Object.assign(KH_SUIT_K,keep);return log.join(' ')
  };
  eq(style(.2),style(.7));eq(JSON.stringify(KH_SUIT_K),saved);
  return {lines,marks,probes:probes.length,kinds:Object.keys(kinds).join('、')}
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
check.ok(js,'未找到游戏入口');
const context={check,console,window:{addEventListener(){}},performance:{now:()=>0},setInterval(){},requestAnimationFrame(){},
  document:{head:{insertAdjacentHTML(){}},querySelector:()=>null,querySelectorAll:()=>[]},
  localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};
new Script(js.replace('/* party05-end */',()=>'globalThis.result=('+run.toString()+')();'),{filename:file}).runInNewContext(context,{timeout:120000});
const r=context.result;
console.log('通过 · 套装力度：'+r.lines+' 行文字、'+r.marks+' 个换算数字、'+r.probes+' 处文字与实战一致（'+r.kinds+'，玩家和队友各一遍）、108 种 4+2 混穿各按各档、耗费回复层数仇恨不变');

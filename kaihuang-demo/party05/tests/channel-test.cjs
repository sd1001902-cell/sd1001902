'use strict';
process.env.TZ='UTC';
// node tests/channel-test.cjs index.html。只用内存存档和假时钟。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);let seed=4111;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const clock={now:new Date(2027,0,6,20,30).getTime()};      // 周三晚上八点半
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},textContent:'',innerHTML:'',
  insertBefore(){},appendChild(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const document={hidden:true,head:{appendChild(){},insertAdjacentHTML(){}},createElement:()=>el(),querySelector:()=>el(),querySelectorAll(){return []}};
const env={check:assert,console,Math:math,localStorage,clock,out:(...a)=>console.log(...a),performance:{now:()=>0},
  Date:class extends Date{constructor(...args){super(...(args.length?args:[clock.now]))}static now(){return clock.now}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},document};
const run=(fn,script=js)=>new Script(script.replace('/* party05-end */',()=>'('+fn.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
run(function channel(){
  loadGame();const ch=newChar('star','zhong','mage','阿豪');ch.lv=LV_CAP;ch.qd.q11=1;
  SND_ON=false;LW=CSSW=844;LH=CSSH=390;
  sceneFiveMap=buildCity=paintLook=()=>{};
  let last=null;
  popup=(title,html,btns)=>{last={title,html,btns};uiShow('pop')};
  addChar(ch);const W=socWorld(),g=guildNew(ch,'山海会',0,0),t=clock.now;
  const ready=ksOnline(W,t).map(a=>a.p);
  for(const p of ready.slice(0,14))khInviteAccept(ch,p.i);
  const p=ready.find(p=>ksRoleP(p)==='dps'&&khGuildOwn(ch,p)),war=ready.find(p=>p.c==='warrior');
  check.ok(p&&war);
  const heard=(x,chn='w')=>{
    SOC.q.length=0;socHear(chn,x);
    return SOC.q.map(m=>typeof m.x==='function'?m.x():m.x).join('|');
  };
  check.ok(SOC_GT.length>=60&&SOC_T.lfgR.length>=25);

  SOC.q=[];SOC.gSaid={};let messages=0;
  for(let i=0;i<200;i++)guildStarter(W);
  const senders=g.log.filter(m=>m.s>=0&&m.t===t).map(m=>m.s);
  check.equal(senders.length,new Set(senders).size);
  const testLine=x=>{check.doesNotMatch(x,/\{\w+\}|（五人副本）/);messages++};
  for(const [q,answers] of SOC_GT){
    testLine(socFill(q,p,W,{dg:'ruins',name2:ch.name}));
    for(const a of answers)testLine(socFill(a,p,W,{dg:'ruins',job:ROLE_N[ksRoleP(p)],tree:socSpecOf(p)}));
  }
  for(const q of SOC_T.lfgR)testLine(socFill(q,p,W,{dg:'ruins',job:ROLE_N[ksRoleP(p)]}));
  for(const hour of [1,9,13,16,20,23]){
    clock.now=new Date(2027,0,6,hour,30).getTime();
    for(let i=0;i<50;i++){
      const x=heard('大家好')+heard('你好','g')+socCityTalk(W,p,clock.now)+socQuickHtml('g');
      if(hour<18)check.doesNotMatch(x,/晚上好/);
      if(hour>=5&&hour<21)check.doesNotMatch(x,/晚安/);
      if(hour<11||hour>=21)check.doesNotMatch(x,/刚吃完饭/);
      if(hour===9)check.doesNotMatch(x,/今晚/);
      check.doesNotMatch(x,/去哪练级|早起练级/);
    }
  }
  clock.now=t;check.equal(socFits('求个公会',{g:true}),false);check.equal(socFits('今天挂机升了一级',{lv:LV_CAP}),false);
  check.doesNotMatch(heard('收【镇水战槌】'),/恭喜|大佬|羡慕/);
  const save=SOC.rnd;SOC.rnd=()=>.2;SOC.spoke={};SOC.q=[];
  const gap=socLfgAnswer(W,p,{dg:'ruins'},['tank'],[war],clock.now);
  check.equal(gap.length,0);check.equal(SOC.q[0].s,war.i);check.doesNotMatch(SOC.q.at(-1).x,/奶|差|缺/);
  SOC.q=[];
  check.deepEqual(socLfgAnswer(W,p,{dg:'ruins'},['tank','heal'],[war],clock.now),['heal']);
  check.equal(SOC.q.at(-1).x,'还差个'+ROLE_N.heal+'，有人来吗？');SOC.rnd=save;
  for(const [q,r] of [['这周什么词缀',KS_AFF[ksAffixes(5)[1]].n],['镇石怎么来','2 层'],['怎么升层','升 3 层'],['周宝箱怎么领','秘境碑']])check.ok(heard(q).includes(r),q);
  const dg='ruins',title=DUNGEON[dg].n;
  const raw=MEET.open;let plan=null;
  MEET.open=(dg,b,q)=>{plan=q};
  for(const answer of ['来','好','行','走','1']){
    socGSay(g,p.i,'@阿豪 来'+title+' 缺你一个');
    check.ok(heard(answer,'g').includes('去组队'),answer);
    check.equal(khChatLfg('w'),null);check.equal(khChatLfg('g').ids[0],p.i);
    khChatGo('g');check.ok(plan?.complete&&plan.dg===dg&&plan.ids.includes(p.i));plan=null;
    SOC.lfg=null;
  }
  MEET.open=raw;
  socSay(W,ch.fac,p.i,'@阿豪 来'+title+' 缺你一个');clock.now+=5*60e3+1;heard('来');check.equal(khChatLfg('w'),null);
  clock.now=t;ch.keystone={dg,lv:8,wk:weekKey(t)};
  check.ok(heard('+8 '+title+' 缺个奶').includes('+8'));
  const L=khChatLfg('w');check.ok(L.ks?.own&&L.ks.lv===8&&L.roles[0]==='heal');
  khChatGo('w');check.ok(last?.title.includes('8 层')&&!G);
  last.btns.find(b=>b.t==='开始').fn();check.equal(G?.dgId,dg);check.ok(G.ks.lv===8&&G.ks.team.includes(L.ids[0]));G=null;
  const key=JSON.stringify(CH.keystone);
  socGSay(g,p.i,'@阿豪 我开 +6 '+title+'，就缺你一个');
  check.ok(heard('走','g').includes('去组队'));check.equal(khChatLfg('g').ks.own,false);
  khChatGo('g');check.equal(G?.ks?.lv,6);check.ok(G.ks.team.includes(p.i)&&!G.ks.own);check.equal(JSON.stringify(CH.keystone),key);G=null;
  heard('+8 '+title+' 缺个奶');check.equal(khChatLfg('w'),null);
  check.equal(khChatLfg('g'),null);check.ok(!G);
  out('通过 · '+SOC_GT.length+' 组公会话头、'+SOC_T.lfgR.length+' 条招募接话、'+messages+' 条填词、6 个时段、4 组秘境答疑、5 个应约词与超时、缺位补齐、自己的 +8 和对方的 +6');
});

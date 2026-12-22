'use strict';
process.env.TZ='UTC';
// node tests/friends-test.cjs index.html [旧版 index.html]。只用内存存档和假时钟。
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
const oldFile=process.argv[3];
const old=oldFile?readFileSync(oldFile,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1]:js;
assert.ok(old);
const run=(fn,script=js)=>new Script(script.replace('/* party05-end */',()=>'('+fn.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
run(function fixture(){
  loadGame();
  const ch=newChar('star','zhong','mage','云行');
  ch.lv=LV_CAP;ch.qd.q11=1;addChar(ch);
  const W=socWorld(),pals=ksOnline(W,socNow()).map(a=>a.p);
  pals.push(...W.P.filter(p=>p.f===ch.fac&&!pals.includes(p)));
  check.ok(pals.length>=51);
  for(let i=0;i<20;i++)khRelChange(ch,pals[i],[20+i,0,0],'meet','一起打过本',clock.now-KH_MAIL_DAY);
  for(let i=0;i<24;i++)khLetterSend(ch,pals[i%20],'老消息 '+i,'chat','',clock.now-180e3-i*60e3);
  delete ch.khPals;delete ch.khPalAsk;
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
},old);
run(function migrate(){
  loadGame();
  const ch=CH,W=socWorld(),mail=khRel(ch).mail;
  check.equal(khPals().length,20);check.equal(mail.length,24);
  check.equal(ch.khPals[0],mail.find(m=>m.x==='老消息 19').i);
  check.ok(khLettersRead(mail[0].i));check.ok(mail.every(m=>m.read===(m.i===mail[0].i)));
  check.equal(khPalsValid({...ch,khPals:[0,0]},W),false);
  check.equal(khPalsValid({...ch,khPalAsk:[{i:ch.khPals[0],t:clock.now}]},W),false);
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
});
run(function readBack(){
  loadGame();khCheckImport(JSON.parse(khReadDisk()));
  check.equal(khRel().mail.length,24);check.ok(khRel().mail.every((m,j)=>m.x==='老消息 '+j));
  check.equal(khRel().mail.filter(m=>m.read).length,2);
},old);
run(function actions(){
  loadGame();
  const ch=CH,W=socWorld(),now=socNow(),mail=khRel(ch).mail,p=W.P[mail[0].i];
  SND_ON=false;LW=CSSW=844;LH=CSSH=390;
  sceneFiveMap=buildCity=paintLook=()=>{};
  let last=null;
  popup=(title,html,btns)=>{last={title,html,btns};uiShow('pop')};
  const back=()=>{},act=(m,k)=>khLetterAct(m,k,back);
  check.ok(khPalEdit(p,'remove'));check.ok(!khPals().includes(p.i)&&khRelPerson(ch,p));
  check.ok(khPalEdit(p));check.ok(khPals().includes(p.i));
  check.ok(khPalQuick(p,0)&&mail[0].sent==='在吗'&&mail[0].read);
  const close=khRelPerson(ch,p).close;
  for(const key of ['envy','guide']){
    const m=khLetterSend(ch,p,key==='envy'?'满级啦':'换衣服啦','share');
    act(m,key);check.ok(m.reply);
  }
  check.equal(khRelPerson(ch,p).close,close+1);
  const v=khLetterSend(ch,p,'谢谢带我','share'),before=ch.gold;v.gift=10;
  act(v,'take');act(v,'take');check.equal(ch.gold,before+10);
  const l=khLetterSend(ch,p,'明天去','invite','ruins',now-2*KH_MAIL_DAY);
  khLetterExpire(mail,now);check.equal(l.state,'expired');check.equal(khLetterActions(l).length,0);
  let plan=null;
  const open=MEET.open;
  MEET.open=(dg,b,x)=>{plan=x};
  const plain=khLetterSend(ch,p,'遗迹，走？','invite','ruins');
  act(plain,'go');check.ok(plan?.complete&&plan.ids.includes(p.i));check.ok(khLettersAttend(ch,p,plain.dg));
  MEET.open=open;
  ch.ksBest=Object.fromEntries(KS_DG.map(dg=>[dg,{lv:15,time:Math.floor(ksLimit(dg,15)*.8),inTime:true}]));
  ch.ksScore=ksScore(ch);ch.keystone={dg:'xuangong',lv:5,wk:weekKey(now)};
  const team=JSON.stringify([ch.meetStone,ch.meet,ch.crew]);
  const car=(own,dt)=>{
    clock.now+=own?864e5:3600e3;
    let m;
    if(own){
      check.equal(ksMail(ch,clock.now,()=>.5),1);m=mail[0];
      check.ok(m.ks?.own&&m.x.includes(ksDgN(ch.keystone.dg))&&m.x.includes('+5'));
      check.equal(m.ks.lv,ch.keystone.lv);check.equal(m.ks.dg,ch.keystone.dg);
    }else{
      const gr=ksGroups().find(g=>g.low&&g.miss.includes(roleOfChar(ch)));
      check.ok(gr);m=khLetterSend(ch,W.P[gr.lead],dt?'我这有车':'我开车','invite',gr.dg);
      m.ks={dg:gr.dg,lv:gr.lv,own:false};
    }
    const k=m.ks,stone=JSON.stringify(ch.keystone);
    check.ok(khLettersValid(ch.khRel,W));m.ks={...k,lv:0};check.ok(!khLettersValid(ch.khRel,W));m.ks=k;
    clock.now+=dt;
    act(m,'go');
    if(own){
      check.ok(!G&&last.title.includes(ksDgN(k.dg))&&last.title.includes(k.lv+' 层')&&last.html.includes(W.P[m.i].n)&&last.html.includes('限时'));
      last.btns.find(b=>b.t==='开始').fn();
    }
    check.equal(G?.dgId,k.dg);check.equal(G.ks.lv,k.lv);check.equal(!!G.ks.own,own);
    check.ok(G.ks.team.includes(m.i));check.equal(new Set(G.ks.team).size,4);
    if(!own)check.equal(JSON.stringify(ch.keystone),stone);
    check.equal(JSON.stringify([ch.meetStone,ch.meet,ch.crew]),team);G=null;
  };
  car(true,0);car(false,0);car(false,KS_SLOT_MS*2);
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
});
run(function again(){
  loadGame();khCheckImport(JSON.parse(khReadDisk()));check.equal(khRel().mail.length,24);
},old);
run(function seven(){
  loadGame();
  const ch=CH,W=socWorld(),texts=new Set(),counts=[];
  ch.khRel.mail=[];
  ch.keystone={dg:'xuangong',lv:5,wk:weekKey(clock.now)};
  let last=0;
  for(let d=0;d<7;d++){
    const sent={};let total=0;
    clock.now=new Date(2027,0,10+d).getTime();
    socDays(W,socDayN(clock.now));
    for(let j=0;j<96;j++){
      const t=clock.now;
      ksSync(ch);khLettersTick(W,t);ksMail(ch,t,()=>.2);khJourneyTick(W,t);
      for(const m of ch.khRel.mail.filter(m=>m.t===t)){
        check.ok(t-last>=45*60e3);last=t;
        check.ok(socOnline(W,W.P[m.i],t));
        check.ok(m.x.length<=30&&!texts.has(m.x),m.x);texts.add(m.x);
        check.ok((sent[m.i]=(sent[m.i]||0)+1)<=2);total++;
      }
      clock.now+=15*60e3;
    }
    check.ok(total>0&&total<=4);counts.push(total);
  }
  check.ok(ch.khRel.mail.length<=24);out('七天主动消息',counts.join(' / '),'条，无重复');
  for(const p of W.P){
    if(khPals().length>=50)break;
    if(p.f===CH.fac&&!ch.khPals.includes(p.i))check.ok(khPalEdit(p));
  }
  check.equal(khPals().length,50);
  check.equal(khPalEdit(W.P.find(p=>p.f===CH.fac&&!ch.khPals.includes(p.i))),false);
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
});
console.log('通过 · 好友名单迁移、旧版回读、分人已读、分享/赠礼、普通本和两种秘境（含换批）、七天消息及人数上限');

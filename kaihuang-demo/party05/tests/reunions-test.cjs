'use strict';
// Node 22+。独立临时角色，固定作息，真实的信件、师门、组队和备份入口。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js);
const source=js.replace('/* party05-end */',()=> 'globalThis.test=('+exercise.toString()+');');
const program=new Script(source,{filename:file});
function page(){
  const data=new Map(),localStorage={getItem(k){return data.get(k)??null},setItem(k,v){data.set(k,v)},removeItem(k){data.delete(k)}};
  const env={assert,localStorage,crypto,Blob,CompressionStream,DecompressionStream,TextEncoder,TextDecoder,atob,btoa,
    window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}}},setInterval(){}};
  program.runInNewContext(env,{timeout:5000});
  return env.test;
}
async function exercise(mode){
  let now=new Date(2026,11,16,13).getTime();
  Date.now=()=>now;Math.random=mkRng(4646);
  loadGame();addChar(newChar('seal','human','warrior','驿站测试'));
  CH.lv=LV_CAP;CH.qd.q11=1;
  const W=socWorld(),back=()=>{},minute=60000;
  const [p,q,v]=W.P.filter(a=>a.f===CH.fac&&a.n!==CH.name);
  for(const a of [p,q,v])Object.assign(a,{a:1,s:3,L:LV_CAP,g:0,u:-1});
  delete W.life;
  const r=khRelPerson(CH,p,true),mail=khRel().mail;
  // 近况排在约本后面。这里假装当天没人约得成，专看近况
  const quiet=fn=>{const a=khLetterTarget,b=khLetterKey;khLetterTarget=()=>'';khLetterKey=()=>null;try{return fn()}finally{khLetterTarget=a;khLetterKey=b}};
  const story=(style='高冷',direct=false)=>khReunionStory(W,p,r,style,now,direct);
  assert.equal(story(),null);
  assert.ok(khRelValid(CH,W));
  const life=khSagaStart(W,now);
  life.events=[];now+=minute;
  if(mode==='mount'){
    const a=life.actors[p.i]={};
    // 离线见闻、同伴事件、只有名字却未入收藏的坐骑均不得冒认。
    khSagaEvent(W,p,now+minute,'goal',p.n+' 还有新打算。');
    khSagaEvent(W,q,now,'ride',q.n+' 得到了鲲鹏。',p.i);
    khSagaEvent(W,p,now,'ride',p.n+' 想得到鲲鹏。');
    assert.equal(story(),null);
    assert.ok(khAimRide(W,p,a,now,'kunpeng','领到了缰绳'));
    assert.ok(story().x.includes('鲲鹏'));
    assert.notEqual(story('佛系').x,story('高冷').x);
    assert.ok(quiet(()=>khLettersTick(W,now)));
    const first=mail[0];
    assert.equal(first.topic,'horse');assert.equal(first.i,p.i);
    assert.equal(khLetterActions(first)[0].label,'让我也瞧瞧');
    khLetterAct(first,'reply',back);
    assert.ok(first.reply&&first.answer);
    assert.equal(story(),null);
    assert.ok(!CH.mounts?.kunpeng);
    const saved=await khUnpackSave(await khPackSave(SAVE));
    assert.equal(saved.chars[saved.cur].khRel.mail[0].topic,'horse');
    saved.chars[saved.cur].khRel.mail[0].topic='missing';
    assert.throws(()=>khCheckImport(saved),/故交/);
    // 玩家主动打招呼不能刷新伙伴的两封日额度，也不能把尚未赴约的信挤掉。
    for(let i=0;i<32;i++)khLetterSend(CH,p,'收到 '+i,'chat','',now);
    assert.ok(mail.includes(first));
    khRelPerson(CH,q,true);khRelPerson(CH,v,true);
    now+=74*minute;khLettersTick(W,now);
    assert.equal(mail.filter(m=>m.kind!=='chat').length,1);
    now+=minute;khLettersTick(W,now);assert.equal(mail.filter(m=>m.kind!=='chat').length,2);
    for(let i=0;i<32;i++)khLetterSend(CH,p,'多谢 '+i,'chat','',now);
    now+=76*minute;khLettersTick(W,now);
    assert.equal(mail.length,24);assert.equal(mail.filter(m=>m.kind!=='chat').length,2);
  }
  if(mode==='loss'){
    const boss=DUNGEON.ruins.stages.find(a=>a.boss).boss;
    khAimObserve(W,p,'loss',now,boss);
    khSagaEvent(W,p,now,'loss',p.n+' 在'+socBossName(boss)+'面前败下阵来。');
    assert.ok(quiet(()=>khLettersTick(W,now)));
    assert.equal(mail[0].dg,'ruins');assert.equal(mail[0].topic,'retry');
    assert.ok(!mail[0].x.includes('我们'));
    khLetterAct(mail[0],'later',back);
    assert.ok(khLetterPact(mail[0]));
    for(let i=0;i<32;i++)khLetterSend(CH,q,'来信 '+i,'chat','',now);
    assert.ok(mail.some(khLetterPact));
    assert.equal(khLettersAttend(CH,p,'ruins',now),true);
    assert.equal(khLettersAttend(CH,p,'ruins',now),false);
    now+=minute;
    khAimObserve(W,p,'win',now,boss);
    assert.equal(story().topic,'recover');
    assert.ok(khRelGreet(p));assert.equal(mail[0].topic,'recover');
    assert.equal(mail[0].kind,'chat');assert.equal(r.first,0);
  }
  if(mode==='lesson'){
    p.L=18;khJourneyAct(p,'teach',back);khJourneyAct(p,'lesson',back);
    now+=minute;p.L=20;khJourneyTick(W,now);
    assert.ok(story().x.includes('20 级'));
    assert.ok(story().x.includes(khJourneyTip(CH,p,khJourneyLesson(CH,p))));
    now+=minute;
    khRelRemember(r,'first','并肩拿下你的首次击杀 · 碎星巨像。',now);
    r.homeDay=socDayN(now);
    assert.equal(story().kind,'return');
    assert.ok(story().x.includes('碎星巨像'));
    khLetterSend(CH,p,story().x,'return','',now);
    now+=minute;
    life.kin.edges=[{a:p.i,b:q.i,k:'school',start:8,n:1,d:W.d}];
    khSagaEvent(W,p,now,'teach',p.n+' 收 '+q.n+' 为徒。',q.i);
    assert.equal(story().topic,'teach');assert.ok(story().x.includes(q.n));
    assert.ok(story().x.includes('师父'));
    assert.ok(!khReunionStory(W,q,null,'高冷',now));
  }
  assert.ok(khRelValid(CH,W));
}
(async()=>{
  for(const mode of ['mount','loss','lesson'])await page()(mode);
  console.log('PASS 故交近况 · 坐骑归属、节流、重逢、师徒、受挫赴约与再战、备份往返');
})().catch(e=>{console.error(e.stack.slice(0,800));process.exitCode=1});

'use strict';
// Node 22+。真实游戏闭包，独立内存盘和模拟时钟，无网络、无玩家数据。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const marker='/* party05-end */';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js);
const script=new Script(js.replace(marker,()=>`globalThis.test=(${scenario.toString()});`),{filename:file});
function page(){
  const disk=new Map(),localStorage={
    getItem(k){return disk.get(k)??null},
    setItem(k,v){
      if(this.full&&k==='kh_party05_save_v2')throw Error('模拟空间不足');
      disk.set(k,v);
    },
    removeItem(k){disk.delete(k)}
  };
  const env={assert,localStorage,crypto,TextEncoder,TextDecoder,atob,btoa,Blob,CompressionStream,DecompressionStream,
    window:{addEventListener(){}},document:{head:{insertAdjacentHTML(){}}},setInterval(){}};
  script.runInNewContext(env,{timeout:5000});
  return env.test;
}
async function scenario(incoming){
  let now=new Date(2026,11,16,14).getTime();
  Date.now=()=>now;
  Math.random=mkRng(1234);
  loadGame();
  const copy=v=>JSON.parse(JSON.stringify(v));
  if(incoming){
    const restored=await khUnpackSave(incoming.pack);
    assert.ok(khInstallSave(restored));
    assert.equal(CH,null); // 导入后先回到角色栏
    CH=SAVE.chars[0];
    assert.equal(JSON.stringify(CH.khRel),incoming.rel);
    assert.equal(JSON.stringify(CH.guild),incoming.guild);
    assert.equal(JSON.stringify(khRelTraits(SAVE.soc.P[incoming.friend])),incoming.style);
    assert.ok(khJourneyLesson(CH,SAVE.soc.P[incoming.friend]).done);
    return;
  }
  addChar(newChar('seal','human','warrior','测试旅人'));
  CH.lv=LV_CAP;CH.qd.q11=1;
  const W=socWorld(),back=()=>{};
  const [p,q,f]=W.P.filter(a=>a.f===CH.fac&&a.n!==CH.name);
  for(const a of [p,q,f])Object.assign(a,{a:1,s:3,L:LV_CAP,g:0,u:-1});
  p.L=15;
  assert.ok(socOnline(W,p,now));
  assert.equal(khRelProfile(p).rank,0);
  assert.equal(CH.khRel,undefined);
  assert.equal(new Set(khRelTraits(p)).size,3);
  assert.ok(saveGame());
  khJourneyAct(p,'teach',back);
  khJourneyAct(p,'lesson',back);
  khJourneyAct(p,'lesson',back);
  assert.equal(khJourneyLesson(CH,p).classes,1);
  const g={kind:'dungeon',dgId:'ruins',dg:DUNGEON.ruins,t:15,tick:60,
    party:[{kind:'bot',soc:p.i,name:p.n,cls:p.c,race:p.r}]};
  khRelEnter(g);khRelEnter(g);
  const boss=g.dg.stages.find(s=>s.boss).boss;
  khRelBattle(g,boss,false,false,3.2);khRelBattle(g,boss,false,false,3.2);
  const r=khRelPerson(CH,p);
  assert.equal(r.teams,1);assert.equal(r.wipes,1);assert.equal(r.retry.left,3.2);
  g.tick++;
  khRelBattle(g,boss,true,true);khRelBattle(g,boss,true,true);
  assert.equal(r.wins,1);assert.equal(r.first,1);assert.equal(r.retry,undefined);
  p.L=LV_CAP;khJourneyTick(W,now);
  assert.ok(khJourneyLesson(CH,p).done);
  const invite=khLetterSend(CH,q,'一起去吗？','invite','ruins');
  khLetterAct(invite,'later',back);
  assert.equal(invite.state,'later');
  assert.equal(khLettersAttend(CH,q,'ruins',now),true);
  assert.equal(khLettersAttend(CH,q,'ruins',now),false);
  assert.equal(invite.state,'met');
  const before=JSON.stringify(CH.khRel);
  localStorage.full=true;
  assert.equal(khRelGreet(f),false);
  assert.equal(JSON.stringify(CH.khRel),before);
  localStorage.full=false;
  assert.ok(khRelGreet(f));
  assert.equal(khRelGreet(f),false);
  guildNew(CH,'测试公会',0,0);
  assert.ok(khInviteAccept(CH,q.i));
  const card=key=>khAffCards().find(c=>c.actions.some(a=>a.key===key));
  const training=card('study0');
  assert.ok(training);
  khAffAct(training,'study0',back);khAffAct(training,'study0',back);
  assert.equal(khLifeMember(CH.guild,q).khDrill[0],1);
  const x={guildId:q.i,n:q.n,cls:q.c};
  const id=Object.keys(ITEM).find(id=>khGuildUpgrade(CH,{id},x));
  assert.ok(id);
  const row={id,rolls:[{me:true,choice:'need'},x],win:0,won:true,decided:true,kills:1};
  const box={boss,index:0,rolls:[row]};
  CH.khLoot=[box];
  const state=()=>JSON.stringify([q.kit,CH.khRel,CH.guild,row]);
  const old=state();
  localStorage.full=true;
  assert.equal(khGuildGrant(CH,box,row,x,true),false);
  assert.equal(state(),old);
  localStorage.full=false;
  assert.ok(khGuildGrant(CH,box,row,x,true));
  assert.equal(khGuildGrant(CH,box,row,x,true),false);
  assert.equal(khRelPerson(CH,q).gifts,1);
  CH.khLoot=[];
  khAffCase(CH.guild,q,ITEM[id],'wait',now);
  khAffAct(card('wait'),'wait',back);
  assert.equal(card('wait'),undefined);
  const duel=card('duel');
  assert.ok(duel);
  khAffAct(duel,'duel',back);
  assert.equal(card('duel'),undefined);
  khJourneyTick(W,now);khJourneyTick(W,now);
  assert.equal(khRelPerson(CH,q).mem.filter(m=>m.x.includes('加入了你的公会')).length,1);
  khCheckImport(copy(SAVE));
  const bad=copy(SAVE);
  bad.chars[0].khRel.people[p.i].trust=101;
  assert.throws(()=>khCheckImport(bad),/故交/);
  const output={friend:p.i,style:JSON.stringify(khRelTraits(p)),rel:JSON.stringify(CH.khRel),
    guild:JSON.stringify(CH.guild),pack:await khPackSave(SAVE)};
  // 在确定的日程内让旧识离线，再用当天的上线时段触发重逢。
  const lastDay=W.d;
  for(let i=1;i<=120;i++){
    now+=86400000;socDays(W,socDayN(now));
    // 同队不满七天不算久别（用户 2027-01-02：昨晚还一起打团，今天来信说好久不见）
    if(i<=7)Object.assign(p,{a:0,ya:0,lo:lastDay});
    if(i===8)Object.assign(p,{a:1,ya:0,lo:lastDay,s:3});
    khJourneyTick(W,now);khAffTick(W,now);khLettersTick(W,now);
    if(i===6)assert.equal(khRelPerson(CH,p).awayDay,undefined);
    if(i===7)assert.equal(khRelPerson(CH,p).awayDay,lastDay+1);
    if(i===8){
      const m=CH.khRel.mail.find(m=>m.kind==='return'&&m.i===p.i);
      assert.ok(m&&m.x.includes(khTalkName(boss))&&m.x.includes('首杀'));
      khLetterAct(m,'reply',back);
      assert.equal(m.state,'reply');
    }
    if(i%15===0)khCheckImport(copy(SAVE));
  }
  assert.ok(CH.khRel.news.length<=24&&CH.khRel.mail.length<=24);
  assert.ok(khRelPerson(CH,p).mem.some(m=>m.k==='first'));
  return output;
}
(async()=>{
  const result=await page()();
  await page()(result);
  console.log('PASS 故交：师徒、重试与首杀、赴约、赠装回滚、公会议事、跨设备还原、120 天模拟');
})().catch(e=>{console.error(e.stack.slice(0,950));process.exitCode=1});

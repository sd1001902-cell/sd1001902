'use strict';
process.env.TZ='UTC';
// node tests/world-growth-test.cjs index.html。只用内存存档和假时钟。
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
run(function limits(){
  loadGame();const ch=newChar('star','zhong','mage','山海同行');ch.lv=LV_CAP;ch.qd.q11=1;
  addChar(ch);const W=socWorld(),g=guildNew(ch,'同行会',0,0),d=W.d,t=clock.now;
  for(const n of [20,26,32,38,44,50]){
    const level=[20,26,32,38,44,50].indexOf(n);g.pts=GUILD_LV[level];check.equal(guildLimit(g),n);
    for(const p of W.P)if(p.f===ch.fac&&g.mem.length+1<n&&!khGuildOwn(ch,p))check.ok(khInviteAccept(ch,p.i));
    const p=W.P.find(p=>p.f===ch.fac&&p.u<0&&!khGuildOwn(ch,p));
    check.equal(g.mem.length,n-1);check.equal(khInviteInfo(khInviteRef(p)).code,'full');
    check.ok(!guildAccept(ch,p.i));guildDo(g,{k:'join',i:p.i,t});check.equal(g.mem.length,n-1);
    guildApps(W,g,ch.fac,d,8,Math.random);check.equal(g.app.list.length,0);
  }
  g.pts=0;guildDays(W,ch,d);check.equal(g.mem.length,49);
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
  g.pts=GUILD_LV.at(-1);const p=W.P[g.mem[0].i];check.ok(khPalEdit(p));
  const save=saveGame,raw=JSON.stringify(g);saveGame=()=>false;
  check.ok(!khGuildDismiss(g,p));check.equal(JSON.stringify(g),raw);saveGame=save;
  check.ok(khGuildDismiss(g,p));check.equal(g.mem.length,48);check.ok(khPals().includes(p.i));
  check.equal(khInviteInfo(khInviteRef(p)).code,'wait');check.ok(!guildAccept(ch,p.i));
  clock.now+=14*864e5-1;check.ok(!guildAccept(ch,p.i));clock.now++;check.ok(guildAccept(ch,p.i));
  const m=khLifeMember(g,p);
  m.trust=20;m.warnedAt=clock.now-864e5;
  khLifeKick(g,p,clock.now);
  check.ok(!khGuildOwn(ch,p));check.equal(khInviteInfo(khInviteRef(p)).code,'wait');
  clock.now+=14*864e5-1;check.ok(!guildAccept(ch,p.i));clock.now++;check.ok(guildAccept(ch,p.i));
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
  out('六档会长计入上限，旧会超员保留，主动请离、被踢退会、写盘失败回退、14 天限制通过');
});
disk.clear();
run(function stay(){
  loadGame();const ch=newChar('star','zhong','mage','同伴');ch.lv=LV_CAP;ch.qd.q11=1;addChar(ch);
  const W=socWorld(),g=guildNew(ch,'同伴会',0,0),p=ksOnline(W,clock.now)[0].p;
  check.ok(khInviteAccept(ch,p.i));
  khLifeChange(g,g.mem[0],p,-30,'测试',clock.now);
  check.ok((khPalUrgent(W,clock.now,[])||khPalShows(W,clock.now,[])));
  const m=khRel().mail[0];check.ok(m.issue.startsWith('mood'));
  khLetterAct(m,'stay',()=>{});
  check.equal(khLifeTrust(g.mem[0]),40);check.ok(m.reply&&m.read&&!khLetterActions(m).length);
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
});
disk.clear();
run(function raids(){
  loadGame();const ch=newChar('star','zhong','mage','试跑员');ch.lv=LV_CAP;ch.qd.q11=1;
  addChar(ch);const W=socWorld(),g=guildNew(ch,'试跑会',0,0),t=clock.now;
  const reserve=ksOnline(W,t).map(a=>a.p);
  for(const r of ['tank','tank','heal','heal','dps','dps','dps','dps']){
    const p=reserve.find(p=>!khGuildOwn(ch,p)&&khChatSpec(p,r)>=0);
    check.ok(p);check.ok(khInviteAccept(ch,p.i));
  }
  g.auto.first=true;
  const q=khAutoPlan(W,g,t),guests=q.team.filter(u=>u.guest);check.equal(q.why,'');
  check.ok(DUNGEON[q.dg].raid);check.equal(q.team.length,10);check.equal(guests.length,2);
  check.deepEqual(q.team.map(u=>u.role),['tank','tank','heal','heal','dps','dps','dps','dps','dps','dps']);
  check.ok(khAutoRun(W,g,t,q,true));
  check.equal(g.mem.length,8);const report=g.auto.reports[0];
  check.equal(report.team.filter(u=>u.guest).length,2);
  for(const {p} of guests){
    check.ok(!p.kit&&!p.autoLoot&&!khGuildOwn(ch,p));check.ok(!report.fights.some(f=>f.loot.some(a=>a.i===p.i)));
  }
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
  const p=W.P[g.mem[0].i],zones=new Set(),levels=new Set();
  for(let i=0;i<28;i++){
    clock.now+=864e5;socDays(W,socDayN(clock.now));
    if(p.train?.ks){zones.add(p.train.dg);levels.add(p.train.ks)}
  }
  check.equal(zones.size,KS_DG.length);check.ok(levels.size>=2&&Math.max(...levels)>4&&[...levels].every(l=>l>=2&&l<=16));
  check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));out('8 名会员加 2 名外援成团，轮换 '+zones.size+' 个秘境，随装等和历史选层');
});
disk.clear();
run(function turnover(){
  loadGame();const ch=newChar('star','zhong','mage','问天');ch.lv=LV_CAP;ch.qd.q11=1;addChar(ch);
  const W=socWorld(),g=guildNew(ch,'流沙会',0,0);khSagaStart(W,clock.now);
  const [a,b,c,d,e]=ksOnline(W,clock.now).map(x=>x.p);
  khPalEdit(a);khRelChange(ch,b,[1,1,1],'meet','一起打过本');khInviteAccept(ch,c.i);
  ch.meetStone={ks_1:[null,null,{id:d.i,n:d.n,c:d.c,r:d.r,sp:0},null,null]};
  const alt=newChar('star','zhong','mage','分身');alt.khPals=[e.i];SAVE.chars.push(alt);
  let swapped=0,full=0,night=0;
  for(let j=0;j<120;j++){
    const last=W.P.slice(),capped=last.length>=SOC_MAX;
    clock.now+=864e5;socDays(W,socDayN(clock.now));guildDays(W,ch,W.d);
    // 与在线的 socTick 一样消费已经到时的世界公告。
    W.ev=W.ev.filter(e=>{if(e.t>clock.now)return true;khSagaMilestone(W,e);return false});
    for(const m of g.app.list.slice())guildAccept(ch,m.i);
    check.ok(g.mem.length+1<=guildLimit(g));
    for(const p of [a,b,c,d,e])check.ok(W.P[p.i]===p);
    const fresh=W.P.filter(p=>last[p.i]&&last[p.i]!==p);
    if(capped){full++;check.ok(fresh.length>=1&&fresh.length<=2,'满员第 '+full+' 天轮换 '+fresh.length)}
    for(const p of fresh){
      const old=last[p.i];check.ok(old.n!==p.n&&old.L===LV_CAP&&p.L===1&&old.f===p.f&&!p.kit&&!p.train);
      swapped++;
    }
    for(const p of W.P){
      const killed=dg=>!!(p.fk>>DG_LIST.indexOf(dg)&1);
      if(killed('night')){night++;check.ok(killed('tianqing'))}
      if(killed('tianqing'))check.ok(killed('youdu'));
    }
    if(j%7===6){check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()))}
  }
  check.ok(full>=70&&night&&g.mem.length===49);check.ok(saveGame());khCheckImport(JSON.parse(khReadDisk()));
  out('120 天，满员 '+full+' 天内共换入 '+swapped+' 位新人，好友/固定队/关系/会员/分身安全，首杀依序，最终公会 '+(g.mem.length+1)+' 人');
});

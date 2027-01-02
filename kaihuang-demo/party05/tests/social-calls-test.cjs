'use strict';
// node tests/social-calls-test.cjs index.html。来信先约本、红点只亮要办的事、同队过不说好久不见、交情看得见、层数只写一个（用户 2027-01-02 定）。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  let now=new Date(2027,0,6,19,30).getTime();
  Date.now=()=>now;Math.random=MRND=mkRng(5150);
  boot();SND_ON=false;SAVE.set.snd=0;paintLook=()=>{};
  const ch=newChar('seal','human','mage','信使');ch.lv=40;ch.qd={q1:1,q11:1};ch.eq=khGuildStarter({c:'mage'},40);ch.gold=3000;
  for(const d of ['youdu','tianqing','night'])for(const k of raidBosses(d))ch.dg[k]=1;
  assert(addChar(ch));
  const W=socWorld(),DAY=86400000;
  const mates=W.P.filter(p=>p.f===ch.fac&&p.n!==ch.name&&socLv(W,p,socNow())>=LV_CAP).slice(0,9);assert.equal(mates.length,9);
  ch.khPals=mates.map(p=>p.i);
  for(const p of mates){const r=khRelPerson(ch,p,true);Object.assign(r,{close:80,trust:80,respect:75,teams:20,wins:30,first:4,wipes:3,t:now-40*DAY,last:now-DAY})}
  // ---- 三十天，每晚七点半上线一小时，天天和这九个人打本
  const first=[],all=[];let away=0,dots=0;
  for(let d=0;d<30;d++){
    now=new Date(2027,0,6+d,19,30).getTime();
    socWorld();socTick();
    const seen=new Set(khRel(ch).mail);let one=null;
    for(let m=0;m<60;m+=2){now+=120000;socTick();khRelTick(SAVE.soc,socNow());
      const fresh=khRel(ch).mail.filter(x=>!seen.has(x)&&x.kind!=='chat').sort((a,b)=>a.t-b.t);
      for(const x of fresh){seen.add(x);all.push(x);if(!one){one=x;first.push(x);
        assert.equal(khRelUnread(),khRel(ch).mail.some(y=>!y.read&&!y.state&&(y.issue||y.dg&&now-y.t<KH_MAIL_DAY)),'红点只跟要办的事走')}
        if(/好久不见/.test(x.x)&&mates.some(p=>p.i===x.i))away++;
        if(x.kind==='share'&&!x.dg)khLettersRead(x.i)}}
    if(khRelUnread())dots++;
    for(const m of khRel(ch).mail)khLettersRead(m.i);
    assert(!khRelUnread(),'看过就灭');
    for(const p of mates){const r=khRelPerson(ch,p);r.teams++;r.wins++;khRelChange(ch,p,[0,0,0],'win','一起又过了一晚。',now)}
  }
  const call=first.filter(m=>m.dg).length;
  assert(first.length>=25,'天天有信 '+first.length);assert(call>=first.length*.75,'第一封大多是约本 '+call+'/'+first.length);
  assert.equal(away,0,'昨晚刚同队，不说好久不见');
  // 晒装备只在当天没人约的时候发
  for(const m of all)if(m.kind==='share')assert(!all.some(x=>x.dg&&x.t<m.t&&socDayN(x.t)===socDayN(m.t)),'约过就不晒');
  // ---- 真的八天没见、没同队，才写好久不见
  const p=mates[0],r=khRelPerson(ch,p),d0=W.d;
  r.last=now-9*DAY;Object.assign(p,{a:0,ya:0,lo:d0-8});delete r.awayDay;delete r.homeDay;khJourneyObserve(ch,W,d0,now);assert.equal(r.awayDay,p.lo+1,'真走了几天会记');
  r.last=now;khJourneyObserve(ch,W,d0,now);assert.equal(r.awayDay,undefined,'同队一次就不算走远');
  // ---- 红点：晒装备、问好、公会日报都不亮，约本、问分装亮，过了一天的约不亮
  const box=khRel(ch);box.mail.length=0;ch.khPalAsk=[];
  const put=o=>box.mail.unshift({i:p.i,t:now,x:'一句话',kind:'hello',read:false,...o});
  put({});put({kind:'share'});assert(!khRelUnread());
  put({kind:'invite',dg:'xiong',t:now-DAY});assert(!khRelUnread(),'昨天的约过了');
  put({kind:'invite',dg:'xiong'});assert(khRelUnread());box.mail.length=0;
  put({issue:'mood1'});assert(khRelUnread());box.mail.length=0;
  assert(!khGuildAsks(null));assert(!khGuildAsks({auto:{reports:[{t:now}],read:0,pending:[]}}),'日报不亮');
  assert(khGuildAsks({app:{list:[{i:1}],d:socDayN(socNow())}}),'入会申请亮');
  // ---- 好友页：老战友写同队几次和往事，生人才打招呼。没有互助、见闻、师徒的入口
  khRelRemember(r,'first','并肩拿下你的首次击杀 · 共工。',now-5*DAY);Object.assign(r,{close:95,trust:95,respect:90,wipes:3});
  const ui=document.createElement('div');let html='';
  const make=document.createElement;
  document.createElement=tag=>{const e=make(tag);if(tag==='section'){const q=e.querySelector?.bind(e);Object.defineProperty(e,'innerHTML',{set(v){html=v},get(){return html},configurable:true});e.querySelector=()=>null;e.querySelectorAll=()=>[]}return e};
  try{khBondsOpen(p.i)}catch(e){if(!html)throw e}
  document.createElement=make;
  assert(html.includes('同队 '+r.teams+' 次'),html.slice(0,300));for(const word of ['生死之交','共工','填心愿单'])assert(html.includes(word),word+' 没写 '+khRelRank(r)+' · '+html.slice(-900));
  for(const word of ['打个招呼吧','互助','见闻','师徒']){const at=html.indexOf(word);assert(at<0,word+' · '+html.slice(Math.max(0,at-80),at+40))}
  // ---- 层数：跟你打的和他自己打的取高的那个，约本也按它
  const real=ksPeep;ksPeep=(...a)=>{const o=real(...a);return o&&Object.create(o,{best:{value:11}})};
  try{
    p.kit={...(p.kit||{eq:{...socEq(p,40)},lv:40,log:[],seen:[]}),path:{...(p.kit?.path||{}),best:17}};
    ch.ksBest=undefined;const score=ksScore;ksScore=()=>2600;
    try{const k=khLetterKey(W,p,now,[]);if(k)assert(k.ks.lv>11&&k.ks.lv<=17,'约本按高的 '+k.ks.lv)}finally{ksScore=score}
  }finally{ksPeep=real}
  console.log('通过 · 三十天第一封约本 '+call+'/'+first.length+'，来信 '+all.length+' 封，晒 '+all.filter(m=>m.kind==='share').length+' 封，红点亮 '+dots+' 天，好久不见 '+away+' 封')
}
sandbox(run).catch(e=>{console.error(e);process.exitCode=1});

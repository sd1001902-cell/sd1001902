'use strict';
// node tests/mobile-care-test.cjs index.html。独立内存档、伪时钟、离线消息桩和本地像素比较。
const assert=require('node:assert/strict');
const {Script}=require('node:vm');
const {readFileSync}=require('node:fs');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const html=readFileSync(process.argv[2]||'index.html','utf8');
const source=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(source);
const store=new Map(),nodes=new Map(),timeouts=new Map(),timers=[],posts=[];
const sw={goods:new Map(),kept:new Set(),bad:null,grabs:0,reply(m,say){      // 假的 sw.js：整包清单和逐张下载
  const left=[...sw.goods].filter(([u])=>!sw.kept.has(u)),sum=l=>l.reduce((a,[,n])=>a+n,0),all=sum([...sw.goods]);
  if(m.k==='pack')say({all,have:all-sum(left),left:m.brief?left.length:left});
  if(m.k==='grab'){sw.grabs++;const r=sw.bad?.(m.u);if(!r)sw.kept.add(m.u);say(r||{ok:1})}
}};
let timer=0;
const node=id=>{
  if(!nodes.has(id))nodes.set(id,{id,dataset:{},addEventListener(){},classList:{toggle(){}}});
  return nodes.get(id);
};
const serviceWorker=Object.assign(new EventTarget(),{
  controller:{postMessage(message){posts.push(message.k);if(message.id)sw.reply(message,r=>Promise.resolve().then(()=>serviceWorker.dispatchEvent(Object.assign(new Event('message'),{data:{k:'kh-pack',id:message.id,r}}))))}},
  register:async()=>({update:async()=>{},addEventListener(){}})
});
const document=Object.assign(new EventTarget(),{hidden:false,head:{insertAdjacentHTML(){}},
  createElement:()=>createCanvas(10,10),getElementById:node,querySelector:x=>node(x.replace(/^#/,'')),querySelectorAll:()=>[]});
const env={
  assert,console,nodes,timers,timeouts,posts,sw,soon:setImmediate,document,Path2D,createCanvas,Event,URLSearchParams,
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  location:{search:'',protocol:'https:'},navigator:{serviceWorker,onLine:true},
  window:new EventTarget(),setTimeout(fn,ms){timeouts.set(++timer,{fn,ms});return timer},
  setInterval(fn,ms){timers.push({fn,ms})},clearTimeout(id){timeouts.delete(id)},performance:{now:()=>10},
  crypto,TextEncoder,TextDecoder,btoa,atob,Blob,CompressionStream,DecompressionStream
};
async function check(){
  let now=new Date(2027,0,4,0,10).getTime();Date.now=()=>now;
  loadGame();
  const ch=CH=newChar('seal','human','mage','行路');
  ch.lv=8;assert.ok(!qAccept(ch,'q11'));G=fieldSample(charStats(ch),ch.fac,676);G.calm=6;assert(!Journey.canWarp('waste'));assert(Journey.canWarp('marsh'));
  assert.equal(dgWhy('ruins'),'');ch.lv=7;assert.equal(dgWhy('ruins'),'8 级开放');
  ch.lv=17;assert(dgWhy('xiong'));ch.lv=18;assert.equal(dgWhy('xiong'),'');
  ch.lv=LV_CAP;
  SAVE.chars=[ch];SAVE.cur=0;
  const W=socWorld(),g=guildNew(ch,'路友',0,0);
  const today=socDayN(now);
  khSagaStart(W,now);
  W.life.day=today+18;W.life.until=now+20*86400000;W.life.kin.day=today+19;
  W.d=today+20;g.gd=today+20;g.auto.day=today+20;g.auto.from=now+15*86400000;
  socWorld();
  assert.ok(khSagaValid(W));assert.equal(W.life.until,now);
  assert.equal(W.d,today);assert.equal(g.gd,today);
  assert.equal(g.auto.day,today);assert.equal(g.auto.from,now);
  const current=weekKey(now),boss=raidBosses('youdu')[0];
  raidMark(ch,boss);raidMark(ch,boss,true);
  ch.keystone={dg:'ruins',wk:current,lv:11};ch.ksWeekBest={wk:current,lv:10};
  now-=3600000; // 周一 00:10 → 上周日 23:10
  for(const heroic of [false,true])assert.ok(raidWeek(ch,heroic).done.includes(boss));
  ksSync(ch);assert.equal(ch.keystone.lv,11);assert.equal(ch.keystone.wk,current);
  assert.ok(!ch.ksChest);assert.equal(ch.ksWeekBest.lv,10);
  now+=3600000;ksSync(ch);assert.equal(ch.keystone.lv,11);
  now+=7*86400000;ksSync(ch);assert.equal(ch.keystone.lv,10);assert.equal(ch.ksChest.lv,10);
  assert.equal(raidWeek(ch).done.length,0);
  now-=21*86400000;ksSync(ch);
  assert.equal(raidWeek(ch).wk,weekKey(now));assert.equal(ch.keystone.wk,weekKey(now));
  assert.equal(ch.keystone.lv,10);
  console.log('通过 · 作息与公会日历回拨、跨年跨时区保留双周锁、正常换周降一次、远期时钟纠偏');
  const field=fieldSample(charStats(ch),ch.fac,674,false,true);
  assert(field.spawns.length>20);
  // 每个刷新点都有怪站着，落在能走到的地方
  for(const s of field.spawns){
    assert.ok(field.units.some(e=>e.mob===s.mob&&e.alive&&e.x===s.x&&e.y===s.y),s.mob+' 未生成 '+s.id);
    assert.ok(QGeo.free(s.x,s.y),s.mob+' 站在走不到的地方 '+s.id);
  }
  G=newDungeon(charStats(ch),'ruins',674,{});G.bar=ch.bar;
  slowTick();assert.equal(HUD.ctxOn.s,'自动寻路');HUD.ctxOn.fn();assert(G.tw.aim);
  G.input.pot=true;khFiveInput(G);G.input.pot=false;assert.equal(G.tw.aim,null,'喝药要能打断寻路');
  slowTick();assert.equal(HUD.ctxOn.s,'自动寻路');
  G.pull=true;slowTick();assert.equal(HUD.ctxOn,null);
  console.log('通过 · 8 级进入星陨遗迹、18 级进入凶水泽、青岚泽各区全物种、五人本门口打断后恢复寻路');
  const notices=[];toast=x=>notices.push(x);
  // 副本、野外停在弹窗或商人页锁屏 8 小时，仅积攒休息经验。弹窗正等着玩家选，只提示一句，不能盖掉它。
  {
    const real=popup;let shown='',take;ch.lv=18;
    popup=(title,_,btns)=>{shown=title;take=btns[0].fn;SCREEN='pop'};
    buildNpc=buildMenu=()=>{};
    const lock=screen=>{
      const gold=ch.gold,xp=ch.xp,count=ch.bag.length,rest=khRestLeft(ch);shown='';SCREEN=screen;PAUSED=true;
      khSuspendGame();now+=8*3600000;khResumeGame();
      assert.equal(ch.gold,gold);assert.equal(ch.lv,18);assert.equal(ch.bag.length,count);assert.equal(ch.xp,xp);
      const kept=khRestLeft(ch);
      assert.ok(kept>rest,screen+' 锁屏 8 小时没有积攒休息经验');
      khSuspendGame();khResumeGame();assert.equal(khRestLeft(ch),kept,'只结算一次');
    };
    lock('pop');
    assert.equal(SCREEN,'pop');assert.equal(shown,'','不能盖住分战利品、结算');
    assert.match(notices.pop(),/^休息经验 \+.*击杀享双倍/);
    for(const page of ['npc','menu']){lock(page);assert.equal(shown,'休息经验');take();assert.equal(SCREEN,page)}
    assert.equal(notices.length,0);
    assert.equal(khRestLeft(ch),khRestCap(ch));
    ch.lv=LV_CAP;delete ch.khRestXp;popup=real;PAUSED=false;G=null;
  }
  console.log('通过 · 副本弹窗、商人页、菜单锁屏 8 小时只积攒一次休息经验，不盖住弹窗');
  assert.equal(khQuality(),0);
  PERF.ema=33;
  for(let i=0;i<300;i++)khPaintCost(2);
  assert.ok(!FX.low,'系统 30 Hz 不应误降');
  PERF.ema=25;
  for(let i=0;i<300;i++)khPaintCost(19);
  assert.ok(FX.low);assert.equal(notices.length,1);
  khApplyQuality();assert.ok(!FX.low);
  SAVE.set.quality=1;PERF.ema=35;
  for(let i=0;i<300;i++)khPaintCost(32);
  assert.ok(!FX.low);SAVE.set.quality=2;khApplyQuality();assert.ok(FX.low);
  SAVE.set.quality=0;khApplyQuality();
  khPaintMode='city';PERF.active=100;
  assert.ok(!khCityQuiet(3099));assert.ok(khCityQuiet(3100));
  KEYS.d=1;assert.ok(!khCityQuiet(4000));delete KEYS.d;
  {
    // 野外站着没打架三秒后降到 30 帧。动一下、被怪盯上、拨摇杆都立刻恢复。永夜王庭的过场不降
    const held=G,foe={team:1,alive:true,combat:false},p={x:5,y:6};
    G={kind:'field',zone:{},player:p,units:[foe]};khPaintMode='play';JOY.on=false;PERF.px=5;PERF.py=6;PERF.active=100;
    assert.ok(!khCampQuiet(3099));assert.ok(khCampQuiet(3100));
    p.x=9;assert.ok(!khCampQuiet(3200));assert.ok(khCampQuiet(6200));
    foe.combat=true;assert.ok(!khCampQuiet(6300));foe.combat=false;assert.ok(khCampQuiet(9300));
    JOY.on=true;assert.ok(!khCampQuiet(9400));JOY.on=false;assert.ok(khCampQuiet(12400));
    G.kind='dungeon';assert.ok(!khCampQuiet(99999),'副本里一直六十次');G=held;
  }
  {
    // 野外全自动挂着没碰屏幕，六秒后半帧。碰一下、推摇杆、按键当帧恢复。基础自动、画质选正常、副本里都不降
    const held=G;G={kind:'field',auto:true,raid:null};khPaintMode='play';PERF.touch=100;
    assert.ok(!khHandsFree(6099));assert.ok(khHandsFree(6100));
    PERF.touch=7000;assert.ok(!khHandsFree(7001),'刚碰过屏幕');assert.ok(!khHandsFree(6990),'同一帧里触屏时间比帧时间晚一点');
    JOY.on=true;assert.ok(!khHandsFree(20000));JOY.on=false;assert.ok(!khHandsFree(25999));assert.ok(khHandsFree(26000));
    KEYS.d=1;assert.ok(!khHandsFree(30000));delete KEYS.d;assert.ok(khHandsFree(36000));
    SAVE.set.quality=1;assert.ok(!khHandsFree(99999));SAVE.set.quality=0;
    G.kind='dungeon';assert.ok(!khHandsFree(99999),'副本全自动也是六十次');G.kind='field';
    G.auto=false;G.khBasic=true;assert.ok(!khHandsFree(99999));G=held;
  }
  console.log('通过 · 30 Hz 低负载保持清晰、40 Hz 重负载自动降档、恢复与手动档、主城 3 秒闲置');
  const variants=['tq_manman','tq_hui','tq_shou','tq_yiji','tq_shuijing','ks_kunmiao'];
  for(const id of variants){
    const k=MOB[id].art[1],base=dySprite(k),variant=dySprite(k,id);
    assert.notEqual(base,variant);
    const get=cv=>cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
    const a=get(base.f[0]),b=get(variant.f[0]);let distinct=0;
    for(let i=0;i<a.length;i+=4)if(a[i+3]&&b[i+3]&&Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>20)distinct++;
    assert.ok(distinct>50,id+' 没有独立配色');
  }
  for(const id of ['t_fei','t_tuo','t_yong']){
    const cv=createCanvas(250,240);
    assert.ok(khBestiary.find(id));assert.ok(!MOB[id].art[3]);
    khBestiary.portrait(cv.getContext('2d'),khBestiary.find(id),250,240);
    assert.ok(cv.getContext('2d').getImageData(0,0,250,240).data.some(n=>n));
  }
  console.log('通过 · 六种小妖真实画布像素差异、三位幽都独立首领原画');
  SCREEN='home';khOfflineInit();await Promise.resolve();await Promise.resolve();
  window.dispatchEvent(new Event('online'));
  for(const t of timers.filter(t=>t.ms===15000))t.fn();
  assert.ok(posts.includes('status'));assert.ok(!posts.includes('warm'));
  assert.ok(!Array.from(timeouts.values()).some(t=>t.ms===15000));
  const before=posts.length;
  SCREEN='play';
  for(const t of timers.filter(t=>t.ms===15000))t.fn();
  assert.equal(posts.length,before);
  // 整包下载：打开存档页只看一眼多大，点了才下；能暂停、接着下，断网和存不下会停，更新以后只补变了的
  const settle=async()=>{for(let i=0;i<60;i++){await new Promise(soon);for(const [id,t] of [...timeouts])if(t.ms===700||t.ms===1000||t.ms===4000){timeouts.delete(id);t.fn()}}};
  const all=document.getElementById('khPackAll'),line=()=>document.getElementById('khOffline').textContent,tip=document.getElementById('khPackTip');
  for(let i=0;i<40;i++)sw.goods.set('u'+i,1e6);
  SCREEN='transfer';KH_SW.s={v:'abcdef123456',page:true};await khPackLook();
  assert.equal(all.textContent,'下载全部（约 40 MB，连 Wi-Fi）');assert.match(line(),/去过的地方断网也能玩 · 已存 0 \/ 40 MB/);assert.equal(sw.grabs,0,'只看不下');
  let stuck=true;sw.bad=u=>stuck&&+u.slice(1)>=10?{net:1}:null;      // 下到第 10 张网断了
  all.onclick();await settle();
  assert.ok(!KH_PACK.on);assert.equal(KH_PACK.have,10e6);assert.match(line(),/^网断了，停在这里 · 已存 10 \/ 40 MB/);assert.equal(all.textContent,'接着下（还差 30 MB）');assert.ok(!tip.hidden);assert.equal(tip.textContent,'离线下载停在 25%','半路断的，首页提醒');
  stuck=false;sw.bad=u=>u==='u30'?{full:1}:null;all.onclick();await settle();
  assert.match(line(),/^手机空间不够/);sw.bad=null;
  navigator.onLine=false;khOfflineRender();assert.ok(all.disabled);const n0=sw.grabs;all.onclick();await settle();assert.equal(sw.grabs,n0,'没网不下');navigator.onLine=true;
  all.onclick();assert.equal(all.textContent,'暂停');SCREEN='home';khOfflineRender();assert.match(tip.textContent,/^离线下载 \d+%$/);assert.ok(!tip.hidden,'首页看得到进度');SCREEN='transfer';
  all.onclick();await settle();assert.ok(!KH_PACK.on);assert.match(line(),/^已暂停/);assert.equal(all.textContent,'接着下（还差 10 MB）');assert.ok(tip.hidden,'自己暂停的，首页不催');
  sw.bad=u=>u==='u39'&&sw.grabs%2?{bad:'size'}:null;all.onclick();await settle();      // 个别一张没下成，后面几轮补上
  sw.bad=null;if(KH_PACK.have<KH_PACK.all){all.onclick();await settle()}
  assert.equal(sw.kept.size,40);assert.match(line(),/^全部下好了，断网随便玩/);assert.ok(all.hidden);assert.ok(tip.hidden);assert.equal(localStorage.getItem('kh_party05_pack'),'2');
  const g0=sw.grabs;sw.goods.delete('u0');sw.goods.set('new',3e6);await khPackLook();
  assert.equal(all.textContent,'补下更新（3 MB）');assert.equal(tip.textContent,'离线包有更新 · 3 MB');assert.ok(!tip.hidden);assert.equal(sw.grabs,g0,'更新以后不自己下');
  navigator.storage={estimate:async()=>({quota:5e6,usage:4e6}),persisted:async()=>false,persist:async()=>true};
  all.onclick();await settle();assert.match(line(),/^手机空间不够，先腾出 2 MB/);assert.equal(KH_PACK.keep,true,'点下载时请系统别清');
  navigator.storage.estimate=async()=>({quota:9e9,usage:0});all.onclick();await settle();
  assert.equal(sw.grabs,g0+1,'只补一张');assert.ok(all.hidden&&tip.hidden);delete navigator.storage;
  // 切走再回来：没等到回话的那几张重新要，不算断网
  sw.goods.set('late',1e6);const reply=sw.reply;let mute=true;sw.reply=(m,say)=>{if(m.k==='grab'&&mute)return;reply(m,say)};await khPackLook();
  all.onclick();await settle();assert.ok(KH_PACK.on);mute=false;document.dispatchEvent(new Event('visibilitychange'));await settle();
  assert.ok(!KH_PACK.on&&all.hidden,'回来以后接着下完');sw.reply=reply;
  console.log('通过 · 启动、恢复联网、定时检查都不自己下载；整包下载能看大小、暂停、续传，断网、空间不够、切走再回来都接得上，更新只补变了的');
  const label='继续游戏';$('#khGo').textContent=label;
  const meta=kcNew(kcRandom());meta.base=1;localStorage.setItem(KC_META,JSON.stringify(meta));
  khCloudSync=()=>new Promise(()=>{});
  kcInit();assert.ok($('#khGo').disabled);assert.match($('#khGo').textContent,/正在核对云存档/);
  const gate=[...timeouts.values()].find(t=>t.ms===6000);assert.ok(gate);
  gate.fn();assert.equal($('#khGo').disabled,false);assert.equal($('#khGo').textContent,label);
  khVer=()=> 'new';kcRpc=async()=>KC_TAG+'broken';
  await assert.rejects(kcRead({}, {id:1,ver:'other'}),/换上新版/);
  assert.ok(KC.upgrade);assert.equal(CH,ch);
  console.log('通过 · 首页等候文案与 6 秒上限、版本不兼容保留进度并提示更新');
}
new Script(require('./field-fixture.cjs')(source).replace('/* party05-end */',()=>`globalThis.test=(${check.toString()})`)).runInNewContext(env,{timeout:5000});
process.exitCode=1;
env.test().then(()=>process.exitCode=0).catch(e=>console.error(e.stack?.slice(0,1000)||e.message));

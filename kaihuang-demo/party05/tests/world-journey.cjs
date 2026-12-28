'use strict';
// node tests/world-journey.cjs [index.html]。Node 22+。正式入口、临时内存存档、模拟横屏 DOM。
// 用 gainXp 到达测试等级，用场景入口选取起点。验证衔接、存档和导航，不计为从头升级或实机测试。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../index.html'),'utf8');
const src=html.match(/<script>([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const noop=()=>{},mem=new Map(),style={paddingLeft:17,paddingRight:17,paddingBottom:0,paddingTop:0};
function dom(tag='div'){
 const sub=new Map(),children=[],classes=new Set();
 let markup='',cards=[];
 const o={tagName:tag.toUpperCase(),children,isConnected:true,hidden:false,style:{setProperty:noop,removeProperty:noop},dataset:{},
  classList:{toggle(k,b){if(b)classes.add(k);else classes.delete(k)},add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
  clientWidth:864,clientHeight:400,offsetWidth:184,offsetHeight:55,
  querySelector(q){if(!sub.has(q))sub.set(q,dom(['#cv','#sworld','canvas','.pt','.khTitleArt'].includes(q)?'canvas':'div'));return sub.get(q)},
  querySelectorAll(q){
   if(q==='#pbody .zc')return this.querySelector('#pbody').querySelectorAll('.zc');
   if(q==='.zc')return cards;
   if(q==='button'&&this===document.querySelector('#s-ql').querySelector('.qtools'))return [0,1,2,3].map(i=>this.querySelector('b'+i));
   return []
  },
  getElementById(q){return this.querySelector('#'+q)},addEventListener:noop,removeEventListener:noop,insertAdjacentHTML:noop,
  setAttribute:noop,remove:noop,appendChild(x){children.push(x);x.parentNode=this;return x},insertBefore(x){return this.appendChild(x)},
  replaceChildren(){children.length=0;sub.clear()},getBoundingClientRect(){return {x:0,y:0,left:0,top:0,width:864,height:400}},
  hasPointerCapture:()=>true,setPointerCapture:noop,releasePointerCapture:noop,
  get innerHTML(){return markup},set innerHTML(v){
   markup=String(v);this.replaceChildren();
   cards=[...markup.matchAll(/<button class="zc[^"]*" data-z="([^"]+)"/g)].map(m=>({dataset:{z:m[1]}}));
  },
  get firstChild(){return children[0]||this.querySelector('first')},get lastChild(){return children.at(-1)||this.querySelector('last')},
  get childElementCount(){return children.length}
 };
 if(tag==='canvas'){
  o.width=64;o.height=64;
  const grad=()=>({addColorStop:noop});
  const ctx=new Proxy({canvas:o,globalAlpha:1,measureText:s=>({width:String(s).length*10}),
      createRadialGradient:grad,createLinearGradient:grad,createPattern:grad,
      getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(t,k)=>k in t?t[k]:noop});
  o.getContext=()=>ctx
 }
 return o
}
function Picture(){
 const o=dom('canvas');o.naturalWidth=o.naturalHeight=64;o.complete=true;
 return Object.defineProperty(o,'src',{set(){this.onload?.()}})
}
const document=Object.assign(dom(),{createElement:dom,readyState:'loading',head:dom(),body:dom(),documentElement:dom()});
const window=Object.assign(dom(),{document,devicePixelRatio:1,innerWidth:864,innerHeight:400});
const env={window,document,Image:Picture,Path2D:class{constructor(){return new Proxy({},{get:()=>noop})}},noop,console,performance,URLSearchParams,assert,getComputedStyle:()=>style,
 navigator:{maxTouchPoints:5,userAgent:'Local test'},requestAnimationFrame:()=>1,cancelAnimationFrame:noop,
 queueMicrotask,setTimeout:(f,ms)=>{if(ms<=350)queueMicrotask(f);return 1},clearTimeout:noop,setInterval:noop,clearInterval:noop,
 location:{search:'',protocol:'file:'},localStorage:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}};
async function run(){
 const flush=async()=>{for(let i=0;i<24;i++)await Promise.resolve()};
 boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 const old=newChar('seal','human','hunter','北山');
 old.lv=40;old.gold=419;old.zone='zhuolu';old.qd.q11=1;old.qd.q1=1;
 assert(addChar(old));
 const snap=c=>JSON.stringify([c.id,c.fac,c.cls,c.race,c.name,c.lv,c.xp,c.gold,c.pot,c.eq,c.bag,c.bar,c.qd]);
 const ref=snap(old);
 const create=async fac=>{
  NEW.fac=fac;NEW.race=FAC[fac].races[0];NEW.cls='hunter';$('#cname').value=fac==='seal'?'西川':'东川';
  $('#cok').onclick();await flush();
  assert.equal(CH.fac,fac);
 };
 const frames=()=>{
  NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
  if(!(G.tick%6))slowTick();
  assert(!KH_FAULT.open,'运行异常');
  if(G.pine)assert(DT.free(G.pine.zone,G.pine.p.x,G.pine.p.y));
  if(G.ql)assert(QGeo.free(G.player.x,G.player.y,G.ql.sub));
 };
 const stepTo=level=>{
  let xp=-CH.xp;
  for(let l=CH.lv;l<level;l++)xp+=xpNeed(l);
  gainXp(CH,xp);assert.equal(CH.lv,level);assert(saveGame());
 };
 const city=async()=>{
  if(G?.ql)await qAction('hero','home');else await Journey.home();
  await flush();assert.equal(SCREEN,'city');assert.equal(G,null)
 };
 const choose=async zone=>{
  assert.equal(SCREEN,'city');
  $('#sp-gate').onclick();await flush();
  if(SCREEN==='pop'){
   const b=$$('#pbody .zc').find(b=>b.dataset.z===zone);
   assert(b?.onclick,'缺少出城入口 '+zone);
   b.onclick();await flush()
  }
 };
 const verify=()=>{
  assert(saveGame(),'主档写入失败');
  const disk=JSON.parse(localStorage.getItem('kh_party05_save_v2'));
  assert(khCheckImport(disk),'不会通过正式存档导入校验');
  assert.equal(snap(disk.chars[disk.cur]),snap(CH),'当前角色未正确写盘');
  assert.equal(snap(disk.chars[0]),ref,'既有满级角色遭改写');
  for(const key of ['kh_south_local_01','kh_guest_s6','shanhai.qinglan.journey.2','ql_demo_2'])assert.equal(localStorage.getItem(key),null);
  return disk.chars[disk.cur]
 };
 const reload=async zone=>{
  const ref=verify();
  await city();
  CH=null;loadGame();
  assert.equal(snap(CH),snap(ref),'读档后角色变化');
  await choose(zone);
  assert.equal(snap(CH),snap(ref),'重进后角色变化');
 };
 const qClick=async data=>{
  assert.equal(SCREEN,'ql');
  $('#s-ql').onclick({target:{closest:()=>({dataset:data})}});await flush()
 };
 const qAction=async(tab,action,v='')=>{
  QL.panel(tab);
  const el=$('#s-ql');assert(el.innerHTML.includes('data-action="'+action+'" data-v="'+v+'"'),'缺少操作 '+action);
  await qClick({action,v})
 };
 const checkMap=()=>{
  const sub=G.ql.sub;const m=HUD.map,el=$('#s-ql');
  const mob=G.units.find(e=>e.mob===(sub?'luoyu':'zhenyuan'));assert(mob);
  assert(QL.tap({clientX:m.x+m.w/2,clientY:m.y+m.h/2,preventDefault:noop}));
  assert.equal(SCREEN,'ql');assert(el.innerHTML.includes(sub?'水下全图':'地表全图'));
  const canvas=el.querySelector('.qframe').querySelector('canvas');
  const r=canvas.getBoundingClientRect(),b=sub?QDeep.lim:{x0:-QW/2,y0:-QH/2,x1:QW/2,y1:QH/2};
  for(const type of ['pointerdown','pointerup'])canvas['on'+type]({button:0,pointerId:1,type,preventDefault:noop,
   clientX:r.width*(mob.x-b.x0)/(b.x1-b.x0),clientY:r.height*(mob.y-b.y0)/(b.y1-b.y0)});
  assert.equal(SCREEN,'play');assert(G.ql.road?.length);
  assert.equal(G.ql.routeLabel,mob.name);
  const {x,y}=G.player;
  for(let i=0;i<7;i++)frames();
  assert(Math.hypot(G.player.x-x,G.player.y-y)>2);
  startJoy(234,{x:60,y:320});joyMove({x:100,y:320});
  assert(!G.ql.road&&!G.ql.dest&&G.input.mx>0);onUp({pointerId:234})
 };
 async function route(fac){
  const village=fac==='seal'?'pine':'peach',capital=fac==='seal'?'bell':'sun';
  await create(fac);
  assert.equal(G?.pine?.zone,village,'新角色应进入本阵营村庄');
  assert.equal(CH.lv,1);const id=CH.id;
  const d=G.pine;
  d.track();
  for(let i=0;i<180&&d.trip;i++)frames();
  assert(!d.trip,'出生点任务应可到达');
  const intro=d.controls().find(a=>a.id==='main');assert(intro,'缺少开场交互');
  intro.act();assert.equal(SCREEN,'pop');$('#pbtns').children[0].onclick();
  assert.equal(d.state.story.i,1);
  CH.gold+=fac==='seal'?32:56;
  await reload('wastes');
  assert.equal(G?.pine?.zone,village);assert.equal(G.pine.state.story.i,1);
  G.pine.change(capital,'plaza');assert.equal(G?.pine?.zone,capital);frames();
  G.pine.change('waste','toMarsh');assert.equal(G?.pine?.zone,'waste');
  G.pine.gate('marsh');await flush();assert.equal(G?.pine?.zone,'waste','未满 10 级应拦截');
  stepTo(10);
  const saved=snap(CH);
  G.pine.gate('marsh');await flush();assert.equal(G?.ql?.id,'bridge','归舟渡未进入南境长桥');
  assert.equal(CH.id,id);assert.equal(snap(CH),saved,'跨章财物或角色发生变化');
  assert.equal(CH.southV1.zone,'waste');
  assert.equal(QL.state.main,0);assert.equal(QL.state.part,0);
  checkMap();
  QL.panel('hero');assert(!/data-action="(?:cls|fac)"/.test($('#s-ql').innerHTML),'不得在地图里新建试玩角色');QL.close();
  for(const choice of [0,0,0,1]){
   const a=QStory.current(),t=QStory.target();
   QL.setup(a.area,t.pt);QL.status();QL.guide();await flush();
   await qClick({choice:String(choice)})
  }
  assert.equal(QL.state.main,2);
  QL.setup('reed',QStory.target().pt);QL.status();QL.guide();await flush();
  assert(G?.ql?.sub&&G.ql.room===0,'主线第一次潜水');
  checkMap();
  const relic=QStory.more().find(a=>a.key==='find0');
  QL.setup('sub',relic.pt);QL.status();QStory.track('find0');await qClick({choice:'0'});
  const disk=verify();assert.equal(disk.qlV1.main,2);assert(disk.qlV1.extras.find0);
  await reload('marsh');
  assert.equal(G?.ql?.id,'sub');assert.equal(G.ql.room,0);assert.equal(QL.state.main,2);
  const prior=snap(CH);QStory.extra('find0',0,'漂流瓶');assert.equal(snap(CH),prior,'秘藏奖励重复');
  await qAction('water','rise');assert.equal(G.ql.id,'reed');
  await qAction('water','well','0');assert(G.ql.sub&&G.ql.room===0);
  await qAction('water','rise');
  await Journey.north();await flush();assert(G?.ql,'未满 20 级应拦截');
  stepTo(18);
  const beforeFerry=snap(CH);
  QL.setup('altar',QL.smooth('altar',410,180));
  await qAction('journal','xiong');await qClick({choice:'0'});
  assert(QFerry.active()&&G.dgId==='xiong');assert.equal(G.party.length,5);
  enterCity();await flush();assert.equal(G?.ql?.id,'altar');
  assert.equal(snap(CH),beforeFerry,'离开凶水泽后角色改变');
  stepTo(20);
  const north=snap(CH);await qAction('hero','north');
  assert.equal(G?.zone?.id,'youshan');assert.equal(CH.zone,'youshan');assert.equal(snap(CH),north);
  verify();
  assert.equal(CH.id,id);assert.equal(SAVE.chars.length,fac==='seal'?2:3);
  console.log(fac,village,capital,'waste → bridge → sub → city → sub → reed → youshan OK');
  await city();toTitle();
 }
 for(const fac of ['seal','star'])await route(fac);
 loadGame();pickChar(0);enterCity();await flush();
 await choose('zhuolu');assert.equal(G?.zone?.id,'zhuolu');assert.equal(snap(CH),ref);
 assert(!CH.qlV1&&!CH.southV1,'未进入新图的旧角色不应被写入新进度');
 verify();
 console.log('正式主档 3 角色、旧角色涿鹿之野、南境与青岚泽进度、点怪寻路、摇杆接管、重复奖励检查通过');
}
const marker='/* party05-end */';
const program=src.replace(marker,()=>';globalThis.done=('+run.toString()+')();'+marker);
vm.runInNewContext(program,env,{timeout:90000,filename:'party05'});
env.done.catch(e=>{console.error(e.stack);process.exitCode=1});

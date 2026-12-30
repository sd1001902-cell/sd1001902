'use strict';
// node tests/world-journey.cjs [index.html]。Node 22+。正式入口、临时内存存档、模拟横屏 DOM。
// 用 gainXp 到达测试等级，用场景入口选取起点。验证衔接、存档和导航，不计为从头升级或实机测试。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../index.html'),'utf8');
const src=html.match(/<script>([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const noop=()=>{},mem=new Map(),style={paddingLeft:17,paddingRight:17,paddingBottom:0,paddingTop:0};
function dom(tag='div'){
 const sub=new Map(),children=[],classes=new Set();
 let markup='',buttons=[];
 const o={tagName:tag.toUpperCase(),children,isConnected:true,hidden:false,style:{setProperty:noop,removeProperty:noop},dataset:{},
  classList:{toggle(k,b){if(b)classes.add(k);else classes.delete(k)},add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
  clientWidth:864,clientHeight:400,offsetWidth:184,offsetHeight:55,
  querySelector(q){
   if(q.startsWith('#cbar '))return this.querySelector('#cbar').querySelector(q.slice(6));
   if(q.startsWith('[data-k="'))return this.querySelectorAll(q)[0]||null;
   if(!sub.has(q))sub.set(q,dom(['#cv','#mport','#sworld','canvas','.pt','.khTitleArt'].includes(q)?'canvas':'div'));
   return sub.get(q)
  },
  querySelectorAll(q){
   if(q==='#mtabs .tab')return this.querySelector('#mtabs').querySelectorAll('.tab');
   if(q==='#cbar .btn')return this.querySelector('#cbar').querySelectorAll('.btn');
   const key=q.match(/^\[data-k="([^"]+)"\]$/)?.[1];
   if(key)return buttons.concat(children).filter(b=>b.dataset.k===key);
   if(['.tab','.btn','.qc'].includes(q))return buttons.filter(b=>b.classList.contains(q.slice(1)));
   if(q==='[data-warp]')return buttons.filter(b=>b.dataset.warp);
   if(q==='[data-site]')return buttons.filter(b=>b.dataset.site!==undefined);
   if(q==='[data-fast]')return buttons.filter(b=>b.dataset.fast!==undefined);
   if(q==='[data-qing-key]')return buttons.filter(b=>b.dataset.qingKey!==undefined);
   if(q==='[data-qing-tab]')return buttons.filter(b=>b.dataset.qingTab);
   if(q==='button'&&this===document.querySelector('#s-region').querySelector('.ra-tools'))return buttons;
   return []
  },
  getElementById(q){return this.querySelector('#'+q)},addEventListener:noop,removeEventListener:noop,insertAdjacentHTML:noop,
  setAttribute:noop,remove:noop,before:noop,appendChild(x){children.push(x);x.parentNode=this;return x},insertBefore(x){return this.appendChild(x)},
  replaceChildren(){children.length=0;sub.clear()},getBoundingClientRect(){return {x:0,y:0,left:0,top:0,width:864,height:400}},
  hasPointerCapture:()=>true,setPointerCapture:noop,releasePointerCapture:noop,
  get innerHTML(){return markup},set innerHTML(v){
   markup=String(v);this.replaceChildren();
   buttons=[...markup.matchAll(/<button\b([^>]*)>/g)].map(([,attrs])=>{
    const b=dom('button');
    for(const k of (attrs.match(/class="([^"]+)"/)?.[1]||'').split(/\s+/))if(k)b.classList.add(k);
    for(const [,k,v]of attrs.matchAll(/data-([\w-]+)="([^"]*)"/g))b.dataset[k.replace(/-(\w)/g,(_,l)=>l.toUpperCase())]=v;
    return b
   });
   const tools=markup.match(/<div class="ra-tools"[^>]*>([\s\S]*?)<\/div>/);
   if(tools)this.querySelector('.ra-tools').innerHTML=tools[1];
   const sites=markup.match(/<div class="ra-sites[^"]*">([\s\S]*?)<\/div>\s*<div class="ra-tools"/);
   if(sites)this.querySelector('.ra-sites').innerHTML=sites[1];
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
 old.lv=40;old.gold=419;old.zone='zhuolu';old.qd={q1:1,q11:1};old.q={q2:{n:1}};old.khWayBack={id:'legacy-marsh'};
 assert(addChar(old));
 const snap=c=>JSON.stringify([c.id,c.fac,c.cls,c.race,c.name,c.lv,c.xp,c.gold,c.pot,c.eq,c.bag,c.bar]);
 const ref=snap(old);
 const create=async fac=>{
  NEW.fac=fac;NEW.sex=fac==='star'?'female':'male';NEW.cls='hunter';$('#cname').value=fac==='seal'?'西川':'东川';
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
 const tap=b=>onDown({clientX:b.x+(b.w||0)/2,clientY:b.y+(b.h||0)/2,pointerId:45,button:0,preventDefault:noop});
 const menu=()=>{
  const g=G,expected=hasDot()?(talLeft(CH)>0?'tal':'bag'):'char';
  tap(HUD.menu);
  assert.equal(SCREEN,'menu','点右上角应直接进原版菜单');
  assert.equal(MENU_TAB,expected);
  const tabs=$$('#mtabs .tab');
  assert.equal(tabs.map(b=>b.dataset.k).join(','),'char,bag,skill,tal,quest,set');
  for(const b of ['角色','背包','技能','天赋','任务','设置'])assert($('#mtabs').innerHTML.includes(b));
  tabs[1].onclick();assert.equal(MENU_TAB,'bag');
  assert($('#mbody').innerHTML.includes('行囊'),'应使用正式背包');
  if(g.ql){
   $$('#mtabs .tab')[4].onclick();
   const body=$('#mbody'),items=body.querySelectorAll('[data-qing-key]');
   assert(items.some(b=>b.dataset.qingKey===''),'缺少青岚泽主线');
   assert(items.some(b=>b.dataset.qingKey==='find0'),'缺少水下秘藏');
   assert(body.innerHTML.includes(QStory.names[QL.state.main]));
   body.querySelectorAll('[data-qing-tab]').find(b=>b.dataset.qingTab==='mates').onclick();
   assert.equal(SCREEN,'ql');
   const mates=$('#s-ql').innerHTML;
   assert(mates.includes('邀请同行'));
   assert(!/data-action="(?:cls|fac|bag|home|north)"|data-v="hero"/.test(mates),'不应显示试玩角色或重复旅行入口');
   QL.close()
  }else{
   $$('#mtabs .tab')[5].onclick();assert.equal(MENU_TAB,'set');
   closeMenu()
  }
  assert.equal(SCREEN,'play');assert(!PAUSED);assert(G===g,'关闭角色面板不应换图')
 };
 const inCity=()=>{
  assert.equal(SCREEN,'play');assert(!PAUSED);
  assert.equal(G?.pine?.zone,CH.fac==='seal'?'bell':'sun','应进入可行走的本阵营主城');
  assert(Capital.active());
  assert($('#s-city').classList.contains('capital'),'实体主城的工具栏必须可见');
  assert(DT.free(G.pine.zone,G.pine.p.x,G.pine.p.y));
  assert.equal($('#cbar').querySelectorAll('.btn').length,6);
  for(const k of ['chat','social','stone','char','bag','craft']){
   const items=$('#cbar').querySelectorAll('[data-k="'+k+'"]');
   assert.equal(items.length,1,'主城底栏应只有一个 '+k);
   assert.equal(typeof items[0].onclick,'function','底栏无法点击 '+k)
  }
 };
 const city=async()=>{
  await Journey.home();await flush();inCity()
 };
 const counter=async()=>{
  const g=G,d=g.pine,center=DT.maps[d.zone].points.plaza;
  const staff=Capital.locals(),ids=staff.map(n=>n.kind).sort();
  assert.equal(ids.join(','),'arena,battle,dungeon,keystone,market,quarter,reforge,shop,smith,style','广场不得重复底栏的坐骑与集合石');
  for(const n of staff)assert(dDist(n,center)>140,n.name+' 不应挤在出生广场');
  const names=staff.map(n=>n.name);
  assert.equal(new Set(names).size,10,'服务人员名称必须唯一');
  assert.equal(new Set(staff.map(n=>n.person)).size,10,'服务人员姓名不得重复');
  const locals=d.story.residents().filter(n=>n.name&&!n.station);
  assert(!locals.some(n=>names.includes(n.name)),'街区居民不应重复广场名牌');
  const points=DT.maps[d.zone].points,west=d.zone==='bell';
  const districts=west?['鸣锣台','星刻碑','巡守营']:['演武台','誓石台','战鼓营'];
  assert.deepEqual(['arena','stone','battle'].map(k=>points[k].n),districts);
  const service=a=>/^(guide-|market$|stone$|arena$|battle$|supplies$|mount$|tower$|tree$|dungeon$|keystone$|plaza$)/.test(a.id)||
    names.includes(a.label)||/城内事务|坐骑|集合石|交易|副本入口|秘境碑/.test(a.label);
  // 在原地标、居民与接待员脚点分别读取同一套实际交互，检查任务和服务有没有混在一起。
  const orig={x:d.p.x,y:d.p.y};
  const at=pt=>{
   d.p.x=pt.x;d.p.y=pt.y;
   const actions=d.controls(),labels=actions.map(a=>a.label);
   assert.equal(new Set(labels).size,labels.length,'重复交互 '+labels);
   return actions
  };
  try{
   for(const pt of [...Object.values(points),...locals]){
    assert(!at(pt).some(service),'街区重复提供广场服务 '+(pt.n||pt.name))
   }
   const tasks=west?{tower:'chime',battle:'sealPatrol',stone:'stars',port:'grain'}:{plaza:'day',arena:'oath',port:'roots'};
   for(const [id,quest] of Object.entries(tasks)){
    assert.equal(at(points[id]).filter(a=>a.id===quest).length,1,'缺少原街区交接 '+quest)
   }
   for(const n of staff){
    const actions=at(Capital.approach(n.kind)).filter(service);
    assert.equal(actions.length,1,'站前应仅有一项服务 '+n.name);
    assert.equal(actions[0].label,n.name)
   }
  }finally{Object.assign(d.p,orig)}
  const position=()=>Capital.locals().map(n=>[n.kind,n.x,n.y].join('/')).join(';');
  const layout=position();
  for(const [i,n] of staff.entries()){
   assert(DT.free(d.zone,n.x,n.y),n.name+' 应站在可达地面');
   assert(dDist(n,center)>=38,n.name+' 不应遮挡玩家和坐骑');
   for(const other of staff.slice(i+1))assert(dDist(n,other)>=30,n.name+' 与 '+other.name+' 站位过近')
  }
  for(let i=0;i<80;i++)frames();
  assert.equal(position(),layout,'服务 NPC 不应随时间走动');
  const shop=staff.find(n=>n.kind==='market');
  assert(Capital.tap(shop.x,shop.y-12));
  assert(d.trip&&SCREEN==='play');for(let t=0;t<2000&&d.trip;t++)frames();
  assert.equal(SCREEN,'npc','抵达拍卖师后应进入交易页');
  assert.equal(NPC_ON.id,'vendor');closeNpc();inCity();
  assert.equal(position(),layout,'交易后服务 NPC 应原位待命');
  Capital.service('mount');
  assert.equal(SCREEN,'pop');assert.match($('#ptitle').textContent,/坐骑/);
  $('#pbtns').children.find(b=>b.textContent==='返回').onclick();inCity();
  assert(!dgOpen(),'此处应仍为未解锁副本的新角色');
  for(const kind of ['dungeon','stone']){
   if(kind==='stone')$('#cbar [data-k="stone"]').onclick();
   else{
    const n=staff.find(a=>a.kind===kind);
    assert(Capital.tap(n.x,n.y-12));for(let t=0;t<2000&&d.trip;t++)frames();
    assert(!d.trip);await Promise.resolve() // 副本预览在主城事件派发后开启
   }
   assert.equal(SCREEN,'pop');
   assert.equal($('#ptitle').textContent,(kind==='stone'?'集合石':'副本')+' · 星陨遗迹','未解锁时应说明各自的用途');
   $('#pbtns').children.find(b=>b.textContent==='稍后').onclick();inCity()
  }
  tap(HUD.map);
  const sites=region().querySelector('.ra-sites').querySelectorAll('[data-site]');
  assert.equal(sites.filter(b=>b.dataset.site.startsWith('npc-')).length,10,'区域图必须有十个服务岗位入口');
  for(const n of staff)assert(sites.some(b=>b.dataset.site==='npc-'+n.kind),'缺少接待员寻路入口 '+n.name);
  for(const id of ['arena','stone','battle','market','port'])assert(sites.some(b=>b.dataset.site===id),'旧地标必须保留 '+id);
  sites.find(b=>b.dataset.site==='npc-dungeon').onclick();
  assert.equal(SCREEN,'play');
  assert(d.trip&&dDist(d.road.at(-1),Capital.approach('dungeon'))<10,'接待员寻路应停在服务台前');
  d.stop()
 };
 const ferryRoundTrip=()=>{
  const home=G.pine.zone,other=home==='bell'?'sun':'bell';
  G.pine.change(home,'port');
  for(const to of [other,home]){
   const actions=G.pine.controls().filter(a=>a.label==='渡船');
   assert.equal(actions.length,1,'码头应保留一个渡船入口');
   actions[0].act();assert.equal(SCREEN,'pop');
   const go=$('#pbtns').children.find(b=>b.textContent.includes(DZONE[to][0]));
   assert(go,'渡船没有目的地 '+to);
   go.onclick();assert.equal(G.pine.zone,to);assert(dDist(G.pine.p,dFocus(to,'port'))<1)
  }
  inCity()
 };
 const seen=new Set();
 const region=()=>{
  const g=G,el=$('#s-region');
  const key=g.ql?(g.ql.sub?'depths':'surface'):g.pine?.zone||g.zone.id;
  const name=g.ql?'青岚泽':g.pine?DZONE[key][0]:ZONES[key].n;
  assert.equal(SCREEN,'region',name+' 小地图必须先打开当前区域');
  assert(PAUSED&&!HUD.mapBig,'区域打开时暂停游戏，不能叠加旧地图');
  assert(el.innerHTML.includes(name),'区域标题不匹配 '+name);
  if(g.ql)assert(el.innerHTML.includes(g.ql.sub?'水下':'水面'),'青岚泽层级不匹配');
  assert(el.innerHTML.includes('世界地图')&&el.querySelector('.ra-world').onclick);
  assert(!/data-warp=|data-action="tab"|class="ssTabs"|class="qjournal"|邀请同行/.test(el.innerHTML),'不应把世界传送、其他章节和同伴页混入区域地图');
  assert(!$('#s-city').classList.contains('capital'),'区域图不应叠加主城底栏');
  const tools=el.querySelector('.ra-tools').querySelectorAll('button');
  assert.equal(tools.length,4,'各地图应有同样的缩放、复位和纯图工具');
  assert(tools.every(b=>typeof b.onclick==='function'));
  const sites=el.querySelector('.ra-sites').querySelectorAll('[data-site]');
  assert(sites.length&&sites.every(b=>typeof b.onclick==='function'),'缺少可点击的本地地标');
  if(g.ql){
    const keys=sites.map(b=>b.dataset.site);
    const active=g.ql.sub?QDeep.names.map((n,i)=>String(i)):QAll.map(a=>a.id);
    assert(active.every(k=>keys.includes(k)),'青岚泽本层地标不全');
    assert.equal(keys.includes('rise'),g.ql.sub);
    assert.equal(keys.includes('bridge'),!g.ql.sub)
  }
  seen.add(key);return el
 };
 const point=(canvas,type,x,y,i=1)=>{
  const r=canvas.getBoundingClientRect();
  canvas['on'+type]({button:0,pointerId:i,type,preventDefault:noop,clientX:r.left+r.width*x,clientY:r.top+r.height*y})
 };
 const cycle=()=>{
  const g=G,{x,y}=g.player;
  tap(HUD.map);
  const page=region(),tools=page.querySelector('.ra-tools').querySelectorAll('button');
  const canvas=page.querySelector('.ra-frame').querySelector('canvas');
  tools[1].onclick();
  point(canvas,'pointerdown',.3,.5);point(canvas,'pointermove',.43,.56);point(canvas,'pointerup',.43,.56);
  point(canvas,'pointerdown',.3,.5);point(canvas,'pointerdown',.6,.5,2);
  point(canvas,'pointermove',.79,.5,2);point(canvas,'pointerup',.79,.5,2);point(canvas,'pointerup',.3,.5);
  point(canvas,'pointerdown',.4,.45);point(canvas,'pointercancel',.4,.45);
  assert.equal(SCREEN,'region','拖动、双指缩放、取消触点不能触发寻路');
  for(const i of [0,2,3,3])tools[i].onclick();
  page.querySelector('.ra-world').onclick();assert.equal(SCREEN,'world');
  $('#s-world').querySelector('.wa-local').onclick();
  region().querySelector('.ra-close').onclick();
  assert.equal(SCREEN,'play');assert(!PAUSED);
  assert(G===g&&g.player.x===x&&g.player.y===y,'区域与世界切换不可改变地图或角色位置');
  if(Capital.active())inCity()
 };
 const choose=async(zone,locked=false)=>{
  const from=G;
  if(SCREEN!=='world'){
   tap(HUD.map);region().querySelector('.ra-world').onclick();
  }
  assert.equal(SCREEN,'world');
  const page=$('#s-world'),buttons=page.querySelectorAll('[data-warp]');
  for(const id of ['bell','pine','waste','peach','sun','marsh','youshan','zhuolu'])
   assert(buttons.some(b=>b.dataset.warp===id),'世界图缺少 '+id);
  assert(!/legacy-|旧任务地图|旧地图/.test(page.innerHTML));
  const b=buttons.find(b=>b.dataset.warp===zone);
  assert(b?.onclick,'缺少传送操作 '+zone);
  await b.onclick();await flush();
  if(locked){
   assert.equal(SCREEN,'world','受限传送应保留地图');
   assert.equal(G===from,true,'受限传送不能换图');
   assert(page.querySelector('.wa-hint').textContent,'缺少锁定原因');
   page.querySelector('.wa-close').onclick()
  }else{
   assert.equal(SCREEN,'play','传送后应可操作 '+zone);assert(!PAUSED)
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
  toTitle();loadGame();
  assert.equal(snap(CH),snap(ref),'读档后角色变化');
  enterCity();await flush();inCity();
  assert.equal(CH.khWayBack.id,zone);
  await choose('resume');
  if(zone!=='marsh'){
    assert.equal(G.pine.zone,zone);
    assert(dDist(G.pine.p,ref.southV1)<1,'继续探索应回到南境原地')
  }else{
    assert.equal(G.ql.id,ref.qlV1.id);
    assert(dDist(G.player,ref.qlV1)<1,'继续探索应回到青岚泽原地')
  }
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
  const sub=G.ql.sub;
  const mob=G.units.find(e=>e.mob===(sub?'luoyu':'zhenyuan'));assert(mob);
  tap(HUD.map);
  const canvas=region().querySelector('.ra-frame').querySelector('canvas');
  const b=sub?QDeep.lim:{x0:-QW/2,y0:-QH/2,x1:QW/2,y1:QH/2};
  for(const type of ['pointerdown','pointerup'])point(canvas,type,(mob.x-b.x0)/(b.x1-b.x0),(mob.y-b.y0)/(b.y1-b.y0));
  assert.equal(SCREEN,'play');assert(G.ql.road?.length);
  assert.equal(G.ql.routeLabel,mob.name);
  const {x,y}=G.player;
  for(let i=0;i<7;i++)frames();
  assert(Math.hypot(G.player.x-x,G.player.y-y)>2);
  startJoy(234,{x:60,y:320});joyMove({x:100,y:320});
  assert(!G.ql.road&&!G.ql.dest&&G.input.mx>0);onUp({pointerId:234})
 };
 const villageMap=()=>{
  const d=G.pine,m=DT.maps[d.zone],at=m.points.herb;
  tap(HUD.map);
  const el=region(),canvas=el.querySelector('.ra-frame').querySelector('canvas');
  el.querySelector('.ra-tools').querySelectorAll('button')[3].onclick();
  // 同时验横持、竖持下旋转 90 度后的触点。画布不占满整个视口。
  const x=at.x/m.w,y=at.y/m.h,old=ROT;
  ROT=d.zone==='pine';
  canvas.getBoundingClientRect=()=>({left:28,top:64,width:ROT?306:459,height:ROT?459:306});
  try{
   for(const type of ['pointerdown','pointerup'])point(canvas,type,ROT?1-y:x,ROT?x:y)
  }finally{ROT=old}
  assert.equal(SCREEN,'play','纯图仍应允许点击地面前往');
  assert(d.trip&&d.road.length&&dDist(d.road.at(-1),at)<=10,'出生村地图应按当前坐标寻路');
  startJoy(119,{x:70,y:340});joyMove({x:108,y:340});
  assert(!d.trip&&G.input.mx>0,'出生村摇杆应可接管');onUp({pointerId:119})
 };
 const ridgeMap=()=>{
  const {x,y}=G.player;
  tap(HUD.map);
  const sites=region().querySelector('.ra-sites').querySelectorAll('[data-site]');
  const list=sites.filter(b=>/^[gs]\d\d$/.test(b.dataset.site));assert.equal(list.length,18);
  list.find(b=>b.dataset.site!==G.ridge.id).onclick();
  assert.equal(SCREEN,'play');assert(G.ridge.road,'新版区域图地名应能寻路');
  for(let i=0;i<6;i++)frames();
  assert(Math.hypot(G.player.x-x,G.player.y-y)>2,'新版区域图寻路应实际移动');
  startJoy(88,{x:75,y:328});joyMove({x:105,y:328});
  assert(!G.ridge.road&&G.input.mx>0,'新版区域图应能用摇杆打断寻路');onUp({pointerId:88})
 };
 async function route(fac){
  const village=fac==='seal'?'pine':'peach',capital=fac==='seal'?'bell':'sun';
  await create(fac);
  assert.equal(G?.pine?.zone,village,'新角色应进入本阵营村庄');
  cycle();villageMap();menu();
  assert.equal(CH.lv,1);const id=CH.id;
  const d=G.pine;
  d.track();
  for(let i=0;i<180&&d.trip;i++)frames();
  assert(!d.trip,'出生点任务应可到达');
  const intro=d.controls().find(a=>a.id==='main');assert(intro,'缺少开场交互');
  intro.act();assert.equal(SCREEN,'play','开场对白不遮挡操作');
  assert(!PAUSED&&d.bubble?.body?.trim()&&d.bubble.body.length<=40,'开场对白应为不暂停的头顶短句');
  assert.equal(d.state.story.i,1);
  CH.gold+=fac==='seal'?32:56;
  await reload(village);
  assert.equal(G?.pine?.zone,village);assert.equal(G.pine.state.story.i,1);
  G.pine.change(capital,'plaza');assert.equal(G?.pine?.zone,capital);frames();inCity();menu();
  const scene=G;
  cycle();await counter();
  Capital.service('market');assert.equal(SCREEN,'npc');assert.equal(NPC_ON.id,'vendor');
  closeNpc();assert(G===scene);inCity();
  ferryRoundTrip();
  G.player.alive=false;await choose(village,true);G.player.alive=true;
  await choose('marsh',true);
  G.pine.change('waste','toMarsh');assert.equal(G?.pine?.zone,'waste');
  cycle();
  G.pine.gate('marsh');await flush();assert.equal(G?.pine?.zone,'waste','未满 10 级应拦截');
  stepTo(10);
  const saved=snap(CH);
  G.pine.gate('marsh');await flush();assert.equal(G?.ql?.id,'bridge','归舟渡未进入南境长桥');
  assert.equal(CH.id,id);assert.equal(snap(CH),saved,'跨章财物或角色发生变化');
  assert.equal(CH.southV1.zone,'waste');
  assert.equal(QL.state.main,0);assert.equal(QL.state.part,0);
  cycle();checkMap();
  menu();
  await qAction('mates','mate','priest');assert.equal(QL.state.mateClass,'priest');assert(G.ql.ally);QL.close();
  await qAction('mates','mate');assert(!QL.state.mates&&!G.ql.ally);QL.close();
  for(const choice of [0,0,0,1]){
   const a=QStory.current(),t=QStory.target();
   QL.setup(a.area,t.pt);QL.status();QL.guide();await flush();
   await qClick({choice:String(choice)})
  }
  assert.equal(QL.state.main,2);
  QL.setup('reed',QStory.target().pt);QL.status();QL.guide();await flush();
  assert(G?.ql?.sub&&G.ql.room===0,'主线第一次潜水');
  menu();
  QL.panel('map');region().querySelector('.ra-close').onclick();
  cycle();checkMap();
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
  await choose('youshan',true);
  const foe=G.units.find(u=>u.team===1&&u.alive&&!u.reset);
  assert(foe);foe.combat=true;
  await choose(capital,true);foe.combat=false;
  const ferrySnap=snap(CH);
  await choose(capital);inCity();await choose('marsh');
  assert.equal(G?.ql?.id,'bridge','传送青岚泽须落在南境长桥');
  assert(QL.state.extras.find0&&QL.state.main===2);assert.equal(snap(CH),ferrySnap);
  stepTo(18);
  const beforeFerry=snap(CH);
  QL.setup('altar',QL.smooth('altar',410,180));
  await qAction('journal','xiong');await qClick({choice:'0'});
  assert(QFerry.active()&&G.dgId==='xiong');assert.equal(G.party.length,5);
  RegionAtlas.open();assert.notEqual(SCREEN,'region','野外地图不能覆盖副本战术地图');
  WorldAtlas.open();assert.notEqual(SCREEN,'world','不能从副本直接传送');
  enterCity();await flush();assert.equal(G?.ql?.id,'altar');
  assert.equal(snap(CH),beforeFerry,'离开凶水泽后角色改变');
  stepTo(20);
  const north=snap(CH);await choose('youshan');
  assert.equal(G?.zone?.id,'youshan');assert.equal(CH.zone,'youshan');assert.equal(snap(CH),north);
  cycle();ridgeMap();menu();await choose('zhuolu',true);verify();
  assert.equal(CH.id,id);assert.equal(SAVE.chars.length,fac==='seal'?2:3);
  console.log(fac,village,capital,'waste → bridge → sub → city → sub → reed → youshan OK');
  await city();toTitle();
 }
 localStorage.setItem('kh_party05_tut_field','1');
 for(const fac of ['seal','star'])await route(fac);
 loadGame();pickChar(0);enterCity();await flush();
 inCity();assert.equal(CH.khWayBack.id,'marsh');assert.equal(Object.keys(CH.q).length,0);assert.equal(CH.qd.q11,1);assert.equal(snap(CH),ref,'旧角色进城不得改写财物');
 G.pine.change('bell','stone');const stop={x:G.pine.p.x,y:G.pine.p.y};
 assert(!G.pine.controls().some(a=>a.id==='keystone'||a.id==='dungeon'||a.id==='stone'),'旧石碑不重复提供组队与副本');
 $('#cbar [data-k="stone"]').onclick();assert.equal(SCREEN,'meet');assert(!G);
 const stone=$('#s-meet');assert(stone.innerHTML.includes('data-ms-act="back"'));
 stone.onclick({target:{closest:()=>({dataset:{msAct:'back'}})}});await flush();inCity();
 assert(dDist(stop,G.pine.p)<1,'离开集合石应回到原位置');
 await choose('zhuolu');assert.equal(G?.zone?.id,'zhuolu');assert.equal(snap(CH),ref);
 cycle();ridgeMap();
 assert(!CH.qlV1&&!CH.southV1.story.i,'旧角色进城不得自动完成新任务');
 assert(Journey.canWarp('legacy-wastes')&&Journey.canWarp('legacy-marsh'));
 assert.equal(CH.ridgeV1.main,20);
 const pos={x:G.player.x,y:G.player.y};
 assert(Journey.home());await flush();inCity();
 await choose('resume');assert(G.ridge&&G.zone.id==='zhuolu');
 assert(Math.hypot(G.player.x-pos.x,G.player.y-pos.y)<1);
 assert.equal(snap(CH),ref,'返程不应重置角色');
 verify();
 assert.deepEqual([...seen].sort(),[...DORDER,'surface','depths','youshan','zhuolu'].sort());
 console.log('正式主档 3 角色、两城各十岗、街区任务和渡船往返、老版菜单、9 张区域图与世界图切换、地图手势、传送限制、两层点怪寻路、摇杆接管、重复奖励检查通过');
}
const marker='/* party05-end */';
const program=src.replace(marker,()=>';globalThis.done=('+run.toString()+')();'+marker);
vm.runInNewContext(program,env,{timeout:90000,filename:'party05'});
env.done.catch(e=>{console.error(e.stack);process.exitCode=1});

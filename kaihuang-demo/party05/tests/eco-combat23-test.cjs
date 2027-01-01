'use strict';
// node tests/eco-combat23-test.cjs [index.html] [marsh|deep|snow]
// 与浏览器复用同一流程。无存档、无战斗替身，只预置职业、装备与已解锁的任务。
const fs=require('node:fs'),path=require('node:path');
async function main(){
 const tests=__dirname;
 const entry=process.argv[2]||path.join(tests,'../index.html');
 const fixture=fs.readFileSync(path.join(tests,'world-journey.cjs'),'utf8').split('async function run(){')[0]
   .replace('canvas:o,globalAlpha:1','canvas:o,getTransform:()=>({a:1,d:1}),globalAlpha:1');
 for(const mode of process.argv[3]?[process.argv[3]]:['marsh','deep','snow']){
   const {src,env,vm}=new Function('require','__dirname','process',fixture+'\nreturn {src,env,vm}')(require,tests,{argv:[0,0,entry]});
   env.DOMMatrix=class{};
   const mark='/* party05-end */';
   vm.runInNewContext(src.replace(mark,()=>';globalThis.runBattle=('+runBattle.toString()+');'+mark),env,{timeout:60000,filename:'party05'});
   const result=await env.runBattle(mode);
   const {records,...summary}=result;
   console.log(mode,JSON.stringify(summary))
 }
}
if(require.main===module)main().catch(e=>{console.error(e.stack);process.exitCode=1});
else module.exports=runBattle;

async function runBattle(mode,shot,low=false){
 const snow=mode==='snow',deep=mode==='deep',area=snow?'youshan':'marsh';
 const ensure=(ok,...args)=>{if(!ok)throw Error(mode+' '+args.join(' '))};
 const p=()=>G.player,q=()=>G.ql||G.ridge,api=()=>G.ql?QL:Ridge.QL;
 const geo=()=>G.ql?QGeo:Summit.QGeo,valid=u=>geo().free(u.x,u.y,!!G.ql?.sub);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),xy=a=>[Math.round(a.x),Math.round(a.y)];
 const receipts=new WeakMap(),adds=new Set(),engaged=new WeakSet(),records=[],seen=new Set();
 let frames=0,steps=0,hits=0,loot=0,skins=0,moves=0,extra=0,shaded=0;
 Date.now=()=>1798500000000+Math.round(frames*TICK*1000);
 Math.random=mkRng(32854);
 if(!shot){boot();$('#answer').after=()=>{}}
 SND_ON=false;SAVE.set.snd=0;FX.low=low;FDT=TICK;NOW=500;
 localStorage.setItem('kh_party05_tut_field','1');
 const ch=newChar('star','zhong','hunter','鹤雨');
 ch.lv=40;ch.pot=20;ch.zone=area;
 for(const s of SLOTS){const id=greenFor(ch.cls,s,tierOf(ch.lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
 eachSkillBar(ch,lvLearn);
 ch.qlV1={main:19,part:0,mode:0,mates:false,extras:{w_zhenyuan:1},depths:{}};
 ch.ridgeV1={main:12,id:'s01',mode:0,visits:{s10:true},last:{s:{id:'s01'}},rewards:{m11:1},mates:false,sides:{s02:1,s04:1,s06:1}};
 ensure(addChar(ch),'角色');enterCity();
 ensure(khEco.tx(ch,d=>{
   d.gather.skills=['skin','herb'];
   if(khEco.get('gather').progress){
     d.gather.legacy={};d.gather.trades=['leather'];d.gather.xp={skin:48,herb:72}
   }else d.gather.xp={skin:12,herb:12};
   return true
 }),'剥皮');
 ensure(snow?await Ridge.QL.enter(area):await QL.enter('bridge'),'入图');khSetMode(0);
 function tick(){
   if(p().hp<p().hpMax*.57&&p().potCd<=0)G.input.pot=1;
   frames++;NOW+=TICK;khEcoScene.tick(G,TICK);tickG(G);
   // 途中可能另杀同名怪。死亡、掉落按这一帧的事件顺序对号，不用进场后的第一张同名凭据。
   const dead=G.ev.filter(e=>e.k==='die').map(e=>G.byId[e.u]).filter(u=>u?.team===1&&!u.sumBy);
   const seq=ch.khCorpses?.seq||0;
   metaEvents();
   if(dead.length){
     const issued=rows().filter(r=>r.n>seq);
     for(const u of dead){
       const i=issued.findIndex(r=>r.mob===u.mob);
       if(i>=0)receipts.set(u,issued.splice(i,1)[0])
     }
   }
   drainEvents(G);G.ev.length=0;
   if(!(G.tick%6))slowTick();
   if(shot&&G.tick%18===0){
     FDT=.1;render(G,1);drawHud(CX,G);drawChatHud(CX,G)
   }
   ensure(!KH_FAULT.open&&p().alive&&live(),'战斗中断',SCREEN,frames,xy(p()));
   ensure(valid(p()),'角色踩入阻挡',xy(p()),q().id);
   if(p().moving)moves++;
   for(const e of G.units)if(e.team===1&&e.alive&&e.combat){
     hits++;engaged.add(e);
     if(e.sumBy&&e.mob==='heluo_s')adds.add(e.id);
     ensure(valid(e),'敌人踩入阻挡',e.name,xy(e),frames)
   }
 }
 // 行走走章节导航。被动遭遇时取消导航，以技能和方向输入拉开身位。
 const wait=n=>{for(let i=0;i<n;i++)tick()};
 function steer(to,r){
   api().cancel();
   for(let i=0;i<220&&dist(p(),to)>r;i++){
     const d=dist(p(),to);G.input.mx=(to.x-p().x)/d;G.input.my=(to.y-p().y)/d;tick()
   }
   G.input.mx=G.input.my=0
 }
 function walk(to,r=18,enemy){
   const a=xy(p());api().nav(to,'沿路',r);
   for(let i=0;i<4200&&q().road;i++){
     tick();
     if(enemy?.combat&&dist(p(),enemy)<185){api().cancel();steps++;return}
   }
   wait(5);steps++;
   ensure(!q().road&&dist(p(),to)<r+28,'未达',a,xy(p()),xy(to),q().id,p().combat,frames)
 }
 function frame(){
   CAM.x=p().x;CAM.y=p().y-16;FX.low=low;FDT=.077;
   render(G,1);drawHud(CX,G);drawChatHud(CX,G)
 }
 async function snap(key,desc){
   if(!shot)return;
   for(let j=0;j<6;j++)frame();
   await new Promise(resolve=>setTimeout(resolve,80));frame();
   await shot(key,desc)
 }
 function touch(u,dx=0,dy=0){
   const [sx,sy]=W2S(u.x,u.y),x=sx+dx,y=sy+dy,k=CSSH/LH;
   const ev={pointerId:48,pointerType:'touch',clientX:ROT?window.innerWidth-y*k:x*k,clientY:ROT?x*k:y*k,preventDefault(){}};
   onDown(ev);onUp(ev)
 }
 wait(20);
 if(deep){
   walk(QL.smooth('reed',168,321));QL.status();
   ensure(HUD.ctxOn?.s?.includes('潜入'),'潜点',HUD.ctxOn?.s);HUD.ctxOn.fn();
   for(let i=0;i<220&&!G.ql?.sub;i++)await (shot?new Promise(r=>setTimeout(r,20)):Promise.resolve());
   ensure(G.ql?.sub,'下潜');wait(18)
 }
 const all=()=>G.units.filter(e=>e.team===1&&e.alive);
 const subs=['rescue','wreck','pearl','bell','escort','eel'];
 const zone=e=>snow?e.zoneId:deep?subs[QDeep.at(e.x,e.y)]:G.spawns[e.spawnI]?.id||q().id;
 const post=e=>q().wild?.posts?.find(t=>t.uid===e.id);
 const source=new Set(snow?q().wild.posts.filter(t=>!t.road).map(t=>t.id).sort():all().filter(e=>!e.elite).map(zone));
 const beasts=new Set('fuzhu lushu xianyang lei zhujian youyan jufu d_shuima shuima changshe feiyi xuanshe ershu xuanhu chishu xuanbao wulie'.split(' '));
 const mat=snow?'skin3':'skin2';
 const rows=()=>ch.khCorpses?.rows||[];
 const btn=()=>{
   const box=Array.from($('#ui').children).find(el=>el.className==='khPick'&&!el.hidden);
   const bar=SCREEN==='pop'?$('#pbtns'):box?.querySelector('footer');
   return Array.from(bar?.children||[]).find(b=>b.textContent==='拾取')
 };
 // 场景中已有的林缘巡逻，使用实际遮挡轮廓选取附加战斗。
 const plants=deep?[]:snow?Summit.QLand.getWorld('s').plants:QProps;
 function crown(e){
   return plants.filter(a=>!a.layered&&Math.abs(a.x-e.x)*.85<a.w*.39&&(a.y-e.y)*.527>2&&(a.y-e.y)*.527<a.h*.86)
 }


 async function fight(e,key,story=false){
   ensure(e&&e.alive,'找敌',key);
   if(shot)console.log('到场',key,e.name,xy(e).join(','),frames);
   const home={x:e.x,y:e.y},id=zone(e),was=ch.khCorpses?.seq||0,slain=ch.kills;
   if(!story)walk(home,e.aggro?Math.max(29,e.aggro-14):82,e);
   if(story&&dist(e,p())>210)steer(e,147);
   if(!story&&dist(e,p())>177)walk({x:e.x,y:e.y},61,e);
   frame();if(p().target!==e.id)touch(e,0,-uz(e)*VIEW.z);
   ensure(G.input.target===e.id||p().target===e.id||(!e.alive&&ch.khCorpses?.seq>was),'选敌',key,G.input.target,e.id,xy(e),xy(p()),e.alive,e.hp,p().target,frames,SCREEN);
   let aggro=!e.alive||e.combat,covered=0,follow=0,open=false;
   for(let i=0;i<950&&e.alive;i++){
     const tide=q().tide;
     if(tide?.phase===3&&!tide.open&&!open){
       steer(tide.lock,24);wait(Math.ceil(1.15/TICK));open=true;
       if(e.alive){frame();touch(e,0,-uz(e)*VIEW.z)}
     }
     if(i%14===0&&!p().cast&&e.hp>0)G.input.press.push(e.elite&&i%28===0?1:0);
     tick();
     if(e.combat||p().combat)aggro=true;
     if(i===8&&e.alive&&aggro&&!story){
       const x=p().x-e.x,y=p().y-e.y,d=Math.hypot(x,y)||1;
       G.input.mx=x/d;G.input.my=y/d
     }
     if(i===21)G.input.mx=G.input.my=0;
     follow=Math.max(follow,dist(e,home));
     if(i%5===0){
       const props=crown(e);
       if(props.length){
         covered++;
         if(e.combat){
           const field=khEco.get('field23'),list=field.sight(G);
           ensure(list.includes(e)&&props.every(a=>field.cover(list,a)<1),'树冠压住目标',key);
           shaded++
         }
       }
     }
     if((key==='wreck-fish'||key==='w_eggs')&&G.units.some(t=>t.sumBy===e.id&&t.alive)&&!open){
       await snap(key+'-adds',e.name);open=true
     }
     if(i===14)await snap(key+'-fight',e.name)
   }
   G.input.mx=G.input.my=0;
   // 等级压得多时一箭就倒，来不及进入交战，那就看这一杀算没算到自己头上。
   ensure(!e.alive&&(aggro&&engaged.has(e)||ch.kills>slain),'击杀',key,e.hp,e.hpMax,xy(p()),xy(e),p().hp,G.input.target,aggro);
   const c={x:e.x,y:e.y};wait(5);
   const row=receipts.get(e);
   ensure(row&&row.n>was&&rows().includes(row),'无凭据',key,e.mob,rows().length,G.auto);
   walk(c,32);for(let i=0;i<460&&(p().combat||api().locked());i++)tick();
   let gold=ch.gold;frame();touch(c);
   let b=btn();
   // 优先留给活怪。先等巡逻走开，仍在脚边就打掉，再拾原目标。
   if(!b){
     console.log('让位',key,G.input.target);
     for(let j=0;j<45&&!b;j++){
       if(j===15&&G.byId[G.input.target]?.alive){
         const other=G.byId[G.input.target];
         console.log('清理贴身怪',other.name,xy(other));
         for(let f=0;f<500&&other.alive;f++){if(f%14===0&&!p().cast)G.input.press.push(0);tick()}
         wait(45)
       }
       if(j&&j%5===0)wait(15);
       const a=j*2.4;frame();touch(c,24*Math.sin(a),24*Math.cos(a)-5);b=btn()
     }
     extra++
   }
   ensure(b,'点尸体',key,xy(c),xy(p()),SCREEN,p().combat,G.input.target,rows().length);
   await snap(key+'-loot',e.name);b.onclick();
   if(rows().includes(row)){
     console.log('邻近掉落先拾',key,ch.gold-gold);
     gold=ch.gold;frame();touch(c);btn()?.onclick()
   }
   ensure(!rows().includes(row)&&ch.gold-gold===row.gold,'拾取',key);
   const stored=JSON.parse(localStorage.getItem('kh_party05_save_v2')).chars.find(v=>v.id===ch.id);
   ensure(stored.gold===ch.gold&&!stored.khCorpses.rows.some(v=>v.n===row.n),'读回拾取',key,row.n);
   loot++;
   const skin=beasts.has(e.mob);
   if(skin){
     const n=ch.khEco.mats[mat]||0;
     frame();await snap(key+'-skin',e.name);touch(c);
     if(ch.khEco.mats[mat]!==n+1)console.log('剥皮受阻',key,G.input.target,rows().map(t=>t.mob),FX.toast?.s,e.mob,JSON.stringify(ch.khEco.mats),api().locked());
     for(let j=0;j<100&&ch.khEco.mats[mat]!==n+1;j++){
       if(btn())btn().onclick();
       // 同窝的活怪站在尸体上时点到的是它，先打掉。
       const other=G.byId[G.input.target];
       if(j%4===3&&other?.alive){for(let f=0;f<500&&other.alive;f++){if(f%14===0&&!p().cast)G.input.press.push(0);tick()}wait(15)}
       wait(7);frame();touch(c)
     }
     ensure(ch.khEco.mats[mat]===n+1,'剥皮',key,n,p().combat,xy(p()),xy(c),FX.toast?.s,api().locked(),p().moving,JSON.stringify(ch.khEco.mats));
     skins++
   }
   const rec=[key,id,e.name,xy(c),Math.round(follow),covered,crown(c).length,row.gold,+skin];
   wait(12);records.push(rec);seen.add(id);if(shot)console.log('实战',JSON.stringify(rec))
 }
 if(deep){
   for(let i=0;i<6;i++){
     const key=subs[i];
     if(i<5)await fight(all().find(e=>zone(e)===key),key+'-fish');
     walk(QDeep.point(i,i===1?-125:10,12));
     const e=QTide.start(G,key);ensure(e,'触发',key);wait(29);
     await snap(key+'-cast',e.name);await fight(e,key,true);
     if(i===2){
       walk(QDeep.point(i,-152,-130));
       const a=QTide.start(G,'anchor');ensure(a,'断桅客');wait(26);
       await snap('anchor-cast',a.name);
       for(const arm of q().tide.arms){
         if(dist(arm,p())>228)steer(arm,141);
         frame();touch(arm,0,-uz(arm)*VIEW.z);
         for(let j=0;j<180&&arm.alive;j++){if(j%14===0&&!p().cast)G.input.press.push(0);tick()}
         ensure(!arm.alive,'锚腕')
       }
       await fight(a,'anchor',true)
     }
     if(i<5)await fight(all().find(e=>zone(e)===key&&e.spawnI===i*2+1),key+'-far')
   }
   await QDive.rise();ensure(!G.ql.sub,'上浮')
 }else if(snow){
   // 有怪的地点各打一只：先挑树冠底下的，再挑能剥皮的。路上巡逻的也打，树冠遮挡要在实战里碰到。
   // 离得远的怪走近了才放出来，所以先走到那一带。
   for(const id of source){
     walk(q().wild.posts.find(t=>t.id===id&&!t.road).home,150);
     const a=all().filter(e=>zone(e)===id&&!e.elite&&post(e));
     const score=e=>crown(e).length*10+Number(beasts.has(e.mob))*2+Number(!!e.aggro);
     await fight(a.sort((a,b)=>score(b)-score(a))[0],id);
     const lane=all().find(e=>post(e)?.road&&zone(e)===id&&crown(post(e).home).length);
     if(lane)await fight(lane,id+'-road')
   }
 }else{
   // 每个地点打一只，会分身的何罗鱼、能剥皮的和据点怪窝里的都要轮到。
   for(const id of source){
     const near=all().filter(e=>zone(e)===id&&!e.elite&&e.lv<=p().lv);
     const mob=['heluo','fuzhu','lei','xuanshe','changshe'].find(m=>near.some(e=>e.mob===m));
     await fight(near.find(e=>!mob||e.mob===mob),id+(mob?'-'+mob:''))
   }
   for(const a of QPosts.all.filter(a=>a.job.k==='kill').slice(-3)){
     const e=all().find(e=>G.spawns[e.spawnI]?.camp===a.job.id&&!engaged.has(e));
     await fight(e,a.job.id)
   }
 }
 for(const k of source)ensure(seen.has(k),'漏区',k);
 ensure(seen.size===(deep?6:source.size)&&seen.size>=(deep?6:10),'漏区',Array.from(seen));
 ensure(loot===records.length&&skins===(ch.khEco.mats[mat]||0),'结算');
 if(snow)ensure(shaded>0&&skins>0,'林缘实战覆盖');
 else ensure(adds.size>=2,'分身未触发');
 return {zones:seen.size,loot,skins,adds:adds.size,shaded,extra,hits,moves,steps,frames,records}
}

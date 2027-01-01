'use strict';
// 正式入口，独立内存角色。时钟只随游戏帧累加，队伍、战斗、冷却和副职结算用发行包。
const fs=require('node:fs'),path=require('node:path');
// node tests/eco-trail23-test.cjs [index.html] [--patrol | --learn]
const tests=__dirname;
const entry=process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(tests,'../index.html');
const fixture=fs.readFileSync(path.join(tests,'world-journey.cjs'),'utf8').split('async function run(){')[0]
 .replace('canvas:o,globalAlpha:1','canvas:o,getTransform:()=>({a:1,d:1}),globalAlpha:1');
async function trial(mode,run=route){
 const {src,env,vm}=new Function('require','__dirname','process',fixture+'\nreturn {src,env,vm}')(require,tests,{argv:[0,0,entry]});
 env.DOMMatrix=class{};
 const marker='/* party05-end */';
 vm.runInNewContext(src.replace(marker,()=>';globalThis.suite=(reel=>('+run.toString()+'))('+reel.toString()+');'+marker),env,{timeout:60000,filename:'party05'});
 return await env.suite(mode,process.argv.includes('--patrol'))
}
// 两条实采路径使用相同的收竿条件。读条版由调用方保留原等待时间。
function reel(n,step,tap){
 const gather=khEco.get('gather');
 if(n.skill!=='fish'||!gather.fishing)return false;
 const x=n.x+n.dx,y=n.y+n.dy,qty=()=>CH.khEco.mats['fish'+n.tier]||0,before=qty();
 for(let j=0;j<=Math.ceil(14/TICK)+2;j++){
   const cast=gather.fishing(G);
   assert(cast&&cast.id===n.id,'抛竿中断 '+n.id);
   assert.equal(qty(),before,'收竿前不可入包');
   if(cast.phase==='bite'){
     tap(x,y);assert.equal(gather.fishing(G),null,'收竿后仍在作钓');
     assert.equal(qty(),before+1,'收竿未入包');return true
   }
   assert(cast.phase==='cast'||cast.phase==='wait','未知作钓阶段 '+cast.phase);
   step();
   // 导师路线只推逻辑帧。抛竿后也要让实景镜头追上角色，否则断船的漂还留在摇杆区。
   if(j<30&&j%3===2){FDT=TICK*3;render(G,1);FDT=TICK}
 }
 throw Error('未等到咬钩 '+n.id)
}
async function route(mode,patrol){
 const snow=mode.startsWith('walk-snow')||['snow','high','cloud','snowwood'].includes(mode),cloud=['high','cloud'].includes(mode);
 const work=mode.endsWith('-ore')||['ore','cloud','snowwood'].includes(mode),skin=mode==='skin';
 const skills=work?['mine','wood']:skin?['skin','herb']:['herb','fish'];
 const skilled=mode.startsWith('walk')||cloud||mode==='deep'||skin;
 const bagged=[],visits=new Set();
 let frames=0,miss=0,again=0,stuck=0,cold=0,samples=0,overlap=0;
 const sweep=mode.startsWith('walk');
 const clock=()=>Math.round(frames*TICK*10)/10;
 Date.now=()=>1798500000000+Math.round(frames*TICK*1000);
 Math.random=mkRng(32854);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 localStorage.setItem('kh_party05_tut_field','1');$('#answer').after=()=>{};
 const ch=newChar('star','zhong','hunter','鹤雨');
 ch.lv=40;ch.zone=snow?'youshan':'marsh';
 for(const s of SLOTS){const id=greenFor(ch.cls,s,tierOf(ch.lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id}
 eachSkillBar(ch,lvLearn);khMountGrant(ch,'horse');if(snow||mode==='ore'||mode==='deep'||skin)khMountChoose(ch,'horse');
 const home=cloud?'s10':'s01';
 ch.ridgeV1={main:12,id:home,mode:0,visits:{s10:true},last:{s:{id:home}},rewards:{m11:1},mates:true,mateClass:'warrior'};
 ch.qlV1={main:19,part:0,mode:0,mates:true,mateClass:'warrior',extras:{w_zhenyuan:1},depths:{}};
 assert(addChar(ch));enterCity();
 // 学徒从零开始。熟手预设职业熟练度，原料包、成品和采集记录仍然全空。
 assert(khEco.tx(ch,d=>{
   d.gather.skills=skills;d.gather.legacy={};
   const trade={skin:'leather',low:'cook',high:'cook',ore:'forge',snow:'alchemy',snowwood:'joinery',cloud:'joinery'}[mode];
   if(trade)d.gather.trades=[trade];
   if(skilled){
     const advanced={mine:60,wood:66,herb:72,fish:42,skin:48};
     d.gather.xp=Object.fromEntries(skills.map(k=>[k,advanced[k]]));
     const recipe=khEco.get('craft').recipes[({skin:'patch2',high:'ration3',cloud:'grip3'})[mode]];
     const xp=recipe?{[recipe.job]:recipe.need}:{};
     if(Object.keys(xp).length)d.gather.work={xp,stock:{},buffs:{},orders:{},bag:0,seq:0,at:0}
   }
   return true
 }));
 assert.equal(Object.keys(ch.khEco.mats).length,0);
 for(const k of skills)assert.equal(khEco.get('gather').progress(ch,k).tier,skilled?3:1);
 assert(snow?await Ridge.QL.enter('youshan'):await QL.enter('bridge'));
 const api=()=>G.ql?QL:Ridge.QL,q=()=>G.ql||G.ridge,P=()=>G.player;
 const flush=async()=>{for(let i=0;i<96;i++)await Promise.resolve()};
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const tick=()=>{
   if(G.ql?.sub)visits.add(QDeep.at(P().x,P().y));
   frames++;NOW+=TICK;khEcoScene.tick(G,TICK);tickG(G);metaEvents();drainEvents(G);G.ev.length=0;if(!(G.tick%6))slowTick();
   if(KH_FAULT.open||!P().alive||!live())throw Error(mode+' 异常 '+SCREEN+' '+clock()+' '+[KH_FAULT.n,P().alive,PAUSED])
 };
 const wait=sec=>{for(let i=0;i<Math.ceil(sec/TICK);i++)tick()};
 const node=id=>{const a=khEco.nodes(G).find(n=>n.id==='field23_'+id);assert(a,id);return a};
 const travel=(to,stop=14)=>{
   if(typeof to==='string')to=node(to);
   const l=api();l.nav(to,'沿路',stop);
   for(let i=0;i<2700&&q().road;i++)tick();
   wait(.21);
   if(q().road||(!to.mob&&dist(to,P())>stop+22)){stuck++;throw Error('停步 '+JSON.stringify([to.id,to.x,to.y,P().x,P().y,clock(),q().road?.length,P().combat,api().locked()]))}
 };
 function frame(){
   CAM.x=P().x;CAM.y=P().y-16;render(G,1);drawHud(CX,G);drawChatHud(CX,G)
 }
 function touch(x,y){
   const [u,v]=W2S(x,y),k=CSSH/LH;
   const e={pointerId:41,pointerType:'touch',clientX:ROT?window.innerWidth-v*k:u*k,clientY:ROT?u*k:v*k,preventDefault(){}};
   onDown(e);onUp(e)
 }
 function take(id){
   const n=node(id);travel(n);
   const b=ch.khEco.gather,k=n.skill+n.tier;
   if(b.ready?.[n.id]>Date.now()){
     cold++;console.log('冷却',id,Math.ceil((b.ready[n.id]-Date.now())/1000));return false
   }
   const before=ch.khEco.mats[k]||0,xp=ch.khEco.gather.xp?.[n.skill]||0;
   if(patrol&&sweep){
     frame();
     // 角色留在现场让巡逻实际运行，每 6 个逻辑帧按正式触点半径复查。
     for(let j=0;j<900;j++){
       tick();if(j%6)continue;
       samples++;
       const e=G.units.find(u=>u.team===1&&u.alive&&!u.reset&&!u.def.sunk&&
         Math.hypot(n.x+n.dx-u.x,(n.y+n.dy-u.y)*KY+uz(u))*VIEW.z<52);
       if(e)overlap++
     }
   }
   for(let i=0;i<320&&(api().locked()||P().combat||P().moving);i++)tick();
   // 边上可能有据点的怪或游荡精英。点到怪、被怪打断，就像玩家那样先打完、拾完，走回来再采，最多三回。
   for(let tries=0;tries<4&&ch.khEco.mats[k]!==before+1;tries++){
     if(tries){
       const e=G.units.find(u=>u.team===1&&u.alive&&(u.combat||u.id===G.input.target||Math.hypot(u.x-n.x-n.dx,u.y-n.y-n.dy)<90));
       if(e){again++;G.input.target=e.id;for(let j=0;j<60/TICK&&e.alive;j++){if(j%14===0)G.input.press.push(j%28?1:0);if(P().hp<P().hpMax*.5)G.input.pot=1;tick()}}
       for(let i=0;i<440&&(api().locked()||P().combat);i++)tick();
       khEco.get('loot').recover(ch);G.input.target=0;travel(n)
     }
     frame();touch(n.x+n.dx,n.y+n.dy);
     if(!reel(n,tick,(x,y)=>{frame();touch(x,y)}))wait(n.skill==='fish'?2.77:2.05)
   }
   if(ch.khEco.mats[k]!==before+1){miss++;throw Error('未入包 '+id+' '+JSON.stringify({before,after:ch.khEco.mats[k],time:clock(),locked:api().locked(),ride:CH.khMounted,target:P().target,dist:dist(P(),n),s:SCREEN,mode:khMode(G),cam:[LW,LH,CSSW,CSSH]}))}
   assert(ch.khEco.gather.ready[n.id]>Date.now());
   assert.equal(ch.khEco.gather.xp[n.skill],xp+1);
   bagged.push(id);return true
 }
 async function flight(id){
   const press=k=>Ridge.QL.key(k,{preventDefault(){}});
   press('f');assert(Ridge.Flight.active);
   for(let i=0;i<1650&&Ridge.Flight.data?.auto;i++)tick();
   assert(Ridge.QL.inspect().canLand);press(' ');
   for(let i=0;i<70&&Ridge.Flight.active;i++)tick();
   assert(!Ridge.Flight.active);assert.equal(G.ridge.id,id)
 }
 async function gate(gate,id){
   const at=api().gates().find(a=>a.id===gate);assert(at,gate);api().walkTo(at);
   for(let i=0;i<1200&&q().road;i++)tick();
   api().status();assert.equal(api().inspect().offer,gate);HUD.ctxOn.fn();await flush();
   assert.equal(q().id,id)
 }
 const ride=()=>{if(!CH.khMounted){khMountToggle(G);assert(CH.khMounted)}};
 const start={x:P().x,y:P().y};
 khSetMode(0);wait(.4);if(snow&&ch.khMounted)khMountToggle(G);
 if(mode==='low'||snow)assert(!ch.khMounted);

 if(sweep){
   const all=()=>khEco.nodes(G).filter(n=>skills.includes(n.skill)).map(n=>n.id.slice(8));
   const layer=mode.split('-')[1];
   if(layer==='deep'){
     travel(QL.smooth('reed',168,321));QL.status();HUD.ctxOn.fn();await flush();assert(G.ql.sub)
   }
   for(const id of all())assert(take(id),id);
   if(patrol){
     assert.equal(samples,bagged.length*150);
     console.log(mode,'巡逻压住点位',overlap,'/',samples);
     assert.equal(overlap,0,mode+' 采集图像进入巡逻怪触区')
   }
   return bagged
 }

 function make(id){
   const craft=khEco.get('craft'),recipe=craft.recipes[id];
   for(const [mat,count] of recipe.input)assert((ch.khEco.mats[mat]||0)>=count,id+' '+mat);
   const plans=khEco.get('plans');
   if(plans&&recipe.t>1){
     // 熟练度达标仍不能直接制作。只在路线夹具给一张图纸，原料仍须实地采收。
     const key='plan-'+id,qty=()=>plans.count(khEco.read(ch),key),before=JSON.stringify(ch.khEco);
     assert(!craft.act(ch,{kind:'make',id,count:1,seq:ch.khEco.gather.work.seq}));
     assert.equal(JSON.stringify(ch.khEco),before);
     const n=qty();
     assert(khEco.tx(ch,d=>plans.change(d,key,1)));
     assert.equal(qty(),n+1);
     assert(plans.learn(ch,key),key);
     assert.equal(qty(),n);
     assert(!plans.learn(ch,key));
     assert.equal(qty(),n);
   }
   assert(craft.act(ch,{kind:'make',id,count:1,seq:ch.khEco.gather.work?.seq||0}),id);
   assert.equal(ch.khEco.gather.work.stock[id],1);console.log('成品',id)
 }
 if(skin){
   take('marsh_reed_herb');take('marsh_village_herb');take('marsh_bamboo_herb');
   for(const mob of ['fuzhu','lushu','xianyang']){
     const e=G.units.filter(e=>e.mob===mob&&e.alive&&!e.elite).sort((a,b)=>dist(a,P())-dist(b,P()))[0];assert(e,mob);
     travel(e,94);frame();
     touch(e.x,e.y);assert.equal(G.input.target,e.id,'活怪优先');
     for(let i=0;i<670&&e.alive;i++){if(i%14===0)G.input.press.push(0);tick()}
     assert(!e.alive,'击杀 '+mob);wait(.15);
     const corpse={x:e.x,y:e.y};
     travel(corpse,22);for(let j=0;j<440&&(P().combat||QL.locked());j++)tick();
     frame();touch(corpse.x,corpse.y);assert.equal(SCREEN,'play','拾取时保持战斗 '+mob);
     const panel=$('#ui').children.find(el=>el.className==='khPick'&&!el.hidden);
     assert(panel,'野兽应显示非暂停拾取小窗 '+mob);
     panel.querySelector('footer').children.find(b=>b.textContent==='拾取').onclick();
     assert(panel.hidden);
     frame();touch(corpse.x,corpse.y);
     assert.equal(ch.khEco.mats.skin2,['fuzhu','lushu','xianyang'].indexOf(mob)+1)
   }
   assert.equal(ch.khEco.mats.skin2,3);assert(await South.enter('bell'));make('patch2');return
 }
 if(mode==='deep'){
   travel(QL.smooth('reed',168,321));QL.status();assert(HUD.ctxOn.s.includes('潜入'));
   HUD.ctxOn.fn();await flush();assert(G.ql.sub);
   for(const id of ['0_herb','4_herb','5_herb'])take('deep_'+id);
   for(const i of [4,3,2,1])travel(QDeep.point(i));await QDive.rise();
   assert.equal(G.ql.id,'fog');take('marsh_gate_fish');assert.equal(visits.size,6);
   assert(take('marsh_shoal_fish'));return
 }
 for(let lap=1;lap<=2;lap++){
   const time=clock(),empty=cold,old=JSON.stringify(ch.khEco.mats);
   if(lap===2&&snow)ride();
   if(mode==='low'){
     if(lap===1){take('marsh_bridge_fish');take('marsh_reed_herb')}
     else {take('marsh_star_fish');take('marsh_deer_herb')}
   }else if(mode==='ore'){
     if(lap===1){take('marsh_bridge_wood');take('marsh_star_mine')}
     else{take('marsh_seal_wood');take('marsh_deer_mine')}
   }else if(mode==='snow'){
     if(lap===1){take('snow_s02_fish');take('snow_s02_herb')}
     else {take('snow_s04_herb');take('snow_s02_fish')}
   }else if(mode==='snowwood'){
     if(lap===1){take('snow_s01_wood');take('snow_s01_mine')}
     else {take('snow_s02_mine');take('snow_s05_wood')}
   }else if(cloud){
     if(lap===1){
       if(!work)take('snow_s10_fish');
       const saved=ch.khEco.gather.ready?.field23_snow_s10_fish;
       assert(await Ridge.cross());
       const lake={x:P().x,y:P().y};
       if(work){
         await gate('gateForge','forge');take('forge_forge_mine');await gate('gateLake','s10');
         take('lake_s04_wood')
       }else{
         take('lake_s10_fish');take('lake_s04_herb')
       }
       travel(Ridge.QPts.s04);await flight('s13');
       if(work)take('deck_s13_wood');
       await gate('gateStreet','street');if(!work)take('street_street_herb');
       await gate('gateSlope','wharf');if(!work)take('wharf_wharf_herb');await gate('shortDeck','s13');
       await flight('s10');travel(lake);assert(await Ridge.cross());
       if(!work){
         const n=node('snow_s10_fish');
         assert(saved>Date.now());assert.equal(ch.khEco.gather.ready[n.id],saved);
         assert(!khEco.get('gather').tap(G,...W2S(n.x+n.dx,n.y+n.dy)))
       }
     }else if(!work){take('snow_s06_fish');take('snow_s06_herb');take('snow_s05_herb')}
     else {take('snow_s04_wood');take('snow_s08_wood');take('snow_s07_mine')}
   }
   travel(start);assert.notEqual(old,JSON.stringify(ch.khEco.mats));
   console.log(mode,'第',lap,'圈',Math.round((clock()-time)*10)/10,'秒',ch.khEco.mats,'熟练度',ch.khEco.gather.xp,'冷却',cold-empty,'失误',miss,'受阻',stuck,'坐骑',!!ch.khMounted)
 }
 assert.equal(cold,mode==='snow'?1:0);
 assert.equal(miss+stuck,0);
 assert(await South.enter('bell'));
 make(({low:'ration1',ore:'stone1',snow:'tonic1',snowwood:'grip1',high:'ration3',cloud:'grip3'})[mode]);
 return bagged
}
// --learn 只在已经装配新版导师的入口上运行。摇杆轨迹取自横屏实走，职业和熟练度走拜师/采收流程。
// 每段是摇杆指向和持有帧数。采收时只认当前出现的场景动作，不读采集表或用寻路跟踪节点。
async function apprentice(mode){
 const snow=mode.endsWith('-snow'),work=mode.startsWith('tools-');
 let frames=0;
 Date.now=()=>1798500000000+Math.round(frames*TICK*1000);
 Math.random=MRND=mkRng(32854);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 localStorage.setItem('kh_party05_tut_field','1');
 const ch=newChar('seal','human','hunter','初行');
 ch.lv=snow?20:10;eachSkillBar(ch,lvLearn);
 // 断船岸边的钓点和矿点有据点耳鼠。保留新建角色装备，临时角色出发前按原价备两瓶药。
 if(snow){
   ch.gold=2*POT_PRICE;
   assert.equal(buyPot(ch,2),2);assert.equal(ch.gold,0)
 }
 assert(addChar(ch));enterCity();
 const gather=khEco.get('gather'),skills=work?['wood','mine']:['fish','herb'];
 const job=work?(snow?'joinery':'forge'):(snow?'alchemy':'cook');
 const advance=n=>{
   for(let i=0;i<n;i++){
     frames++;NOW+=TICK;FDT=TICK;khEcoScene.tick(G,TICK);tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
     if(!(G.tick%6))slowTick();
     assert(live()&&G.player?.alive&&!KH_FAULT.open,mode+' 帧 '+frames)
   }
 };
 function renderHere(){
   for(let i=0;i<32;i++){FDT=.08;khCamera(FDT)}
   FDT=TICK;render(G,1);drawHud(CX,G);drawChatHud(CX,G)
 }
 function button(title){
   const b=$('#pbtns').children.find(a=>a.textContent===title);
   assert(b?.onclick,title);b.onclick()
 }
 assert(gather.progress,'请传入已合并新版副职和导师的入口');
 advance(18);
 for(const k of skills)assert(!gather.progress(ch,k).learned&&!gather.progress(ch,k).xp);
 for(const key of [...skills,job]){
   const d=G.pine,n=Capital.tutors().find(t=>t.key===key);
   RegionAtlas.open();
   const items=$('#s-region').querySelector('.ra-sites').querySelectorAll('[data-site]');
   items.find(t=>t.dataset.site===n.id).onclick();
   for(let i=0;i<2400&&d.trip;i++)advance(1);
   assert(dDist({x:n.x+n.dx,y:n.y+n.dy},d.p)<1,'到达导师 '+key);assert.equal(HUD.ctxOn?.s,n.name);renderHere();
   const [x,y]=W2S(n.x*d.K,(n.y-12)*d.KY);
   PineField.tap(G,{x,y},true);assert.equal(SCREEN,'pop');
   button('学习'+n.name.slice(0,2));button('告辞')
 }
 assert.equal(ch.khEco.gather.skills.join(','),skills.join(','));
 assert.equal(ch.khEco.gather.trades.join(','),job);
 assert.equal(Object.keys(ch.khEco.mats).length,0);
 assert(await Journey.warp(snow?'youshan':'marsh'));khSetMode(0);advance(36);
 const start={x:G.player.x,y:G.player.y};
 if(snow&&work){
   khMountToggle(G);button('领取并骑乘');button('返回');
   assert(ch.khMounted);advance(10)
 }
 const touch=(x,y)=>({pointerId:77,pointerType:'touch',clientX:x,clientY:y,preventDefault(){}});
 function walk(dx,dy,ticks){
   const x=CSSW*.127,y=CSSH*.77;
   const p=touch(x+dx*65,y+dy*65);
   onDown(touch(x,y));onMove(p);assert(JOY.on);advance(ticks);onUp(p);advance(6)
 }
 const snowFish=[];
 function collect(skill){
   // 遇敌先原地清怪，使用不带位移的前两个技能，再等施法收尾。仍从同一站位点原采集键。
   if(snow&&Ridge.QL.locked()){
     for(let i=0;i<1800&&Ridge.QL.locked();i++){
       if(i%6===0){
         const e=G.units.find(u=>u.team===1&&u.alive&&u.combat&&!u.reset);
         if(e)G.input.target=e.id;
         G.input.press.push(i/6%2)
       }
       if(G.player.hp<G.player.hpMax*.6)G.input.pot=1;
       advance(1)
     }
     assert(!Ridge.QL.locked(),'采集前未脱战 '+skill);advance(45)
   }
   renderHere();
   const before=gather.progress(ch,skill);assert(before.learned);
   assert.equal(before.tier,1);
   assert(HUD.ctxOn?.s.startsWith(before.name+' · '),[mode,skill,HUD.ctxOn?.s,G.player.x,G.player.y].join(' '));
   const n=HUD.ctxOn.node,id=n.id;
   assert(!(ch.khEco.gather.ready?.[id]>Date.now()));
   const at=Date.now();
   const b=HUD.ctx,e=touch((b.x+b.w/2)*CSSW/LW,(b.y+b.h/2)*CSSH/LH);
   onDown(e);onUp(e);
   if(!reel(n,()=>advance(1),(x,y)=>{
     renderHere();const [u,v]=W2S(x,y),t=touch(u*CSSW/LW,v*CSSH/LH);
     onDown(t);onUp(t)
   }))advance(84);
   assert(ch.khEco.gather.ready[id]>Date.now());
   if(mode==='shore-snow'&&skill==='fish')snowFish.push({id,at,ready:ch.khEco.gather.ready[id]});
   renderHere();assert.notEqual(HUD.ctxOn?.node?.id,id,'冷却后不保留旧动作');
   assert.equal(gather.progress(ch,skill).xp,before.xp+1);
   assert.equal(ch.khEco.mats[skill+'1'],before.xp+1)
 }
 const circuits={
   'shore-marsh':[
      [[-1,-.8,20],'fish',[-1,0,57],[-1,0,40],[0,-1,62],[0,-1,62],[1,-.8,30],'herb',[-1,.705,26],
       [0,1,132],[1,.096,110]],
      [[1,0,109],[1,-.08,99],[1,-.66,90],[.73,-1,88],[-.15,-1,59],[-1,-.7,10],
       'fish',[0,1,85],[-.8,1,96],[-1,.36,93],[-1,-.02,183]]
   ],
   'shore-snow':[
      [[-.28,1,65],[-.15,1,72],[-.3,1,50],[-1,.1,64],[-1,-.48,45],[-.66,-1,15],
       'fish',[-1,.25,95],[-1,-.26,80],[-1,-1.2,53],'herb',[1,1.2,53],[1,.25,82],
       [1,-.065,103],[1,.26,32],[0,1,14],[1,0,43],[.18,-1,118],[.22,-1,78]],
      [[-.28,1,65],[-.15,1,72],[-.3,1,50],[-1,.1,64],[-1,-.3,69],[-1,.23,75],
       [-1,-.25,82],[-1,-1.2,52],[-1,.26,21],[-.5,-1,69],[-1,-1,79],[-1,-.73,43],
       [0,-1,53],[-1,0,48],[-.51,-1,85],[0,-1,51],'herb',[0,1,51],[.51,1,85],[1,0,48],
       [0,1,53],[1,.73,43],[1,1,79],[.5,1,69],[1,-.26,21],[1,1.2,52],[1,.25,82],
       // 第二圈绕到寒松岭再走到断船时，原来那处银鳞鱼已自然恢复，贴岸再下竿。
       [1,-.26,71],'fish',[1,.49,66],[1,0,42],[.18,-1,118],[.22,-1,78]]
   ],
   'tools-marsh':[
      [[-1,-.12,117],[-.64,-1,28],'wood',[.64,1,28],[1,.12,117]],
      [[1,0,109],[1,-.03,104],'mine',[-1,.03,104],[-1,0,109]]
   ],
   'tools-snow':[
      [[.3,-1,26],'wood',[1,0,28],[0,-1,46],[-1,-.11,43],[-1,.54,19],'mine',[1,-.54,19],
       [1,.11,43],[0,1,46],[-1,0,28],[-.26,1,16]],
      [[-.2,1,52],[-.17,1,50],[-.25,1,18],[-1,.17,39],'mine',[1,-.17,39],[.25,-1,18],
       [.17,-1,50],[.2,-1,52]]
   ]
 };
 for(const [index,steps] of circuits[mode].entries()){
   const then=frames;
   for(const step of steps)typeof step==='string'?collect(step):walk(...step);
   const left=Math.hypot(G.player.x-start.x,G.player.y-start.y);
   assert(left<60,mode+' 返程偏离 '+Math.round(left));
   console.log(mode,index+1,'圈',((frames-then)*TICK).toFixed(1),'秒',ch.khEco.mats)
 }
 if(mode==='shore-snow'){
   assert.equal(snowFish.length,2);
   const [first,next]=snowFish;
   assert.equal(next.id,first.id,'第二圈必须返回原钓点');
   assert(next.at>=first.ready,'不能在原钓点刷新前下竿');
   console.log('断船同一钓点',first.id,'冷却结束后',next.at-first.ready,'毫秒再次下竿')
 }
 for(const key of skills)assert.equal(gather.progress(ch,key).tier,1)
}
(async()=>{
 if(process.argv.includes('--learn')){
   for(const mode of ['shore-marsh','shore-snow','tools-marsh','tools-snow'])await trial(mode,apprentice);
   console.log('通过 · 新版主城导师、两章零熟练、摇杆往返八圈与双选职业实采');
   return
 }
 const fields=['marsh','deep','snow'].flatMap(k=>['ore','herb'].map(p=>'walk-'+k+'-'+p));
 const all=new Set();
 for(const mode of [...fields,'high','cloud','low','ore','snow','snowwood','deep','skin']){
   const got=await trial(mode);
   for(const id of got||[])all.add(id)
 }
 if(all.size!==68)throw Error('实走采集覆盖 '+all.size+'/68');
 console.log('通过 · 68 点步行或骑行到达并点按、六区回游、御风与过门冷却、连续双圈、战利品与剥皮、五门生产')
})().catch(e=>{console.error(e.stack);process.exitCode=1});

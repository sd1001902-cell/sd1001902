'use strict';
// 正式入口，独立内存角色。时钟只随游戏帧累加，队伍、战斗、冷却和副职结算用发行包。
const fs=require('node:fs'),path=require('node:path');
// node tests/eco-trail23-test.cjs [index.html] [--patrol]
const tests=__dirname;
const entry=process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(tests,'../index.html');
const fixture=fs.readFileSync(path.join(tests,'world-journey.cjs'),'utf8').split('async function run(){')[0]
 .replace('canvas:o,globalAlpha:1','canvas:o,getTransform:()=>({a:1,d:1}),globalAlpha:1');
async function trial(mode){
 const {src,env,vm}=new Function('require','__dirname','process',fixture+'\nreturn {src,env,vm}')(require,tests,{argv:[0,0,entry]});
 env.DOMMatrix=class{};
 const marker='/* party05-end */';
 vm.runInNewContext(src.replace(marker,()=>';globalThis.suite=('+route.toString()+');'+marker),env,{timeout:60000,filename:'party05'});
 return await env.suite(mode,process.argv.includes('--patrol'))
}
async function route(mode,patrol){
 const snow=mode.startsWith('walk-snow')||['snow','high','cloud','snowwood'].includes(mode),cloud=['high','cloud'].includes(mode);
 const work=mode.endsWith('-ore')||['ore','cloud','snowwood'].includes(mode),skin=mode==='skin';
 const skills=work?['mine','wood']:skin?['skin','herb']:['herb','fish'];
 const skilled=mode.startsWith('walk')||cloud||mode==='deep'||skin;
 const bagged=[],visits=new Set();
 let frames=0,miss=0,stuck=0,cold=0,samples=0,overlap=0;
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
     // 角色留在现场让巡逻实际运行，每 6 个逻辑帧按正式触点半径复查。
     for(let j=0;j<900;j++){
       tick();if(j%6)continue;
       samples++;
       const e=G.units.find(u=>u.team===1&&u.alive&&!u.reset&&!u.def.sunk&&
         Math.hypot((n.x+n.dx-u.x)*.85,(n.y+n.dy-u.y)*.527+uz(u)*.85)<52);
       if(e)overlap++
     }
   }
   for(let i=0;i<320&&(api().locked()||P().combat||P().moving);i++)tick();
   frame();touch(n.x+n.dx,n.y+n.dy);wait(n.skill==='fish'?2.77:2.05);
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
     const e=G.units.find(e=>e.mob===mob&&e.alive&&dist(e,QPts.deer)<440);assert(e,mob);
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
   travel(QDeep.point(4));travel(QDeep.point(1));await QStory.rise();
   assert.equal(G.ql.id,'fog');take('marsh_gate_fish');assert.equal(visits.size,6);
   // 放鱼脚点紧邻浅滩钓鱼点。追踪后走完任务三步，不能误点成钓鱼。
   const key=QWild.list().find(z=>z.n==='鱼群逆游').key,fish=ch.khEco.mats.fish2;
   QL.state.track=key;
   for(let i=0;i<3;i++){
     travel(QWild.focus(key));frame();QL.status();
     assert.equal(HUD.ctxOn?.s,QWild.hint(key));HUD.ctxOn.fn();await flush();
     if(!i){
       const el=$('#s-ql');assert(el.innerHTML.includes('张网分流'));
       el.onclick({target:{closest:()=>({dataset:{choice:'0'}})}});await flush()
     }
     wait(.35)
   }
   assert(QL.state.extras[key]);assert.equal(ch.khEco.mats.fish2,fish);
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
(async()=>{
 const fields=['marsh','deep','snow'].flatMap(k=>['ore','herb'].map(p=>'walk-'+k+'-'+p));
 const all=new Set();
 for(const mode of [...fields,'high','cloud','low','ore','snow','snowwood','deep','skin']){
   const got=await trial(mode);
   for(const id of got||[])all.add(id)
 }
 if(all.size!==68)throw Error('实走采集覆盖 '+all.size+'/68');
 console.log('通过 · 68 点步行或骑行到达并点按、六区回游、御风与过门冷却、连续双圈、战利品与剥皮、五门生产')
})().catch(e=>{console.error(e.stack);process.exitCode=1});

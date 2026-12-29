'use strict';
// node tests/level-qing.cjs index.html INPUT.json OUTPUT.json
// 经由正式传送、行记、追踪、自动战斗和掉落跑完整章。模拟点击无额外读字等待，不授予经验、不跳过战斗。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
async function simulate(data){
 const {ch,cls,tree,seed}=data,flush=async()=>{for(let j=0;j<32;j++)await Promise.resolve()};
 assert(ch&&ch.cls===cls&&ch.lv===10&&!ch.qlV1);
 const start=ch.last||1798500000000;
 let frames=0,kills=0,deaths=0,level=ch.lv,lastKill=0,xpBefore=ch.xp,gear=0,dialogs=0;
 const moving={story:0,hunt:0,free:0},counts={story:0,hunt:0,free:0},checkpoints=[];
 const clock=()=>Math.round(frames*TICK);
 Date.now=()=>start+Math.round(frames*TICK*1000);
 Math.random=MRND=mkRng(seed);boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 localStorage.setItem('kh_party05_tut_field','1');
 assert(addChar(ch));enterCity();await flush();
 assert(await Journey.warp('marsh'));
 const st=QL.state;
 const click=async dataset=>{assert.equal(SCREEN,'ql');$('#s-ql').onclick({target:{closest:()=>({dataset})}});await flush()};
 QL.panel('mates');await click({action:'mate',v:'hunter'});assert(G.ql.ally);QL.close();
 khSetMode(2);
 const prep=()=>{
   for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
   const n=equipBest(ch);gear+=n;
   if(ch.bag.length>=khBagCap(ch)-2)sellJunk(ch);
   syncHero()
 };
 prep();
 const describe=()=>[cls,clock()+'s','lv'+ch.lv,'main'+st.main+'.'+st.part,st.track,G.ql.id,G.ql.room,G.ql.routeLabel,Math.round(G.player.x),Math.round(G.player.y),G.player.alive,SCREEN,QTide.active(G),G.units.filter(e=>e.alive&&e.team===1&&e.combat&&!e.reset).map(e=>e.mob),QStory.target()?.label,kills,deaths].join(' ');
 const log=(...args)=>console.log(describe(),...args);
 const xp=()=>{let n=ch.xp;for(let i=10;i<ch.lv;i++)n+=xpNeed(i);return n};
 const tick=kind=>{
  const g=G;assert(g.ql&&g.auto&&!KH_FAULT.open&&SCREEN==='play',cls+' 运行异常 '+SCREEN);
  frames++;moving[kind]++;NOW+=TICK;tickG(g);
  for(const e of g.ev){
   if(e.k==='kill'&&!e.sum){kills++;counts[kind]++;lastKill=frames}
   if(e.k==='die'&&e.u===g.player.id)deaths++;
  }
  metaEvents();drainEvents(g);g.ev.length=0;
  if(!(g.tick%6))slowTick();
  if(level!==ch.lv){level=ch.lv;checkpoints.push({lv:level,seconds:clock(),kills,deaths});log('升级')}
  if(frames%9000===0)log(kind);
  if(clock()>=14000)throw Error('青岚泽超时 '+describe());
 };
 let lastPrep=-6000;
 const advance=(kind='story',n=12)=>{
   for(let k=0;k<n&&ch.lv<20;k++)tick(kind);
   if(!QL.locked()&&frames-lastPrep>=150){prep();lastPrep=frames}
 };
 async function navigate(kind='story'){
   if(SCREEN==='play'&&!G.ql.road&&!QL.locked()){QL.guide();await flush()}
   while(SCREEN==='ql'){
     const a=QStory.current(),html=$('#s-ql').innerHTML;
     let i=0;
     if(html.includes('data-choice="2"')&&html.includes('长光'))i=html.includes('长 · 长')?1:0;
     else if(!st.track&&a?.choices)i=a.correct;
     if(st.main===20)i=-1;
     if(++dialogs>150)throw Error('反复弹窗 '+describe()+html.slice(0,230));
     await click({choice:String(i)})
   }
   if(!G.auto)khSetMode(2);
   advance(kind)
 }
 const travel=async ({pt,label})=>{
   if(QL.locked()||G.ql.road)return;
   if(G.ql.sub){QStory.rise();await flush();if(!G.auto)khSetMode(2);return}
   if(dist(pt,G.player)>480)QL.nav(pt,label)
 };
 let ctx='',began=0,lastMove=0,swap=false,relocations=0;
 while(ch.lv<20){
   const i=Math.min(4,Math.floor(st.main/4));
   const milestone=[1,4,8,15,16][i],h=(st.extras['hunt'+i]?'huntB':'hunt')+i,find='find'+i;
   // 4、12 环主动选择就近练级。其余两处等级门槛和章末可选打怪或其他支线。
   const need=st.main&&st.main%4===0?10+st.main/2:0;
   const free=need>ch.lv,route=free?Math.floor((ch.lv-10)/2):i;
   const hunt=st.main>=milestone&&!st.extras[h]&&!free;
   const relic=G.ql.sub&&!st.extras[find]&&G.ql.room===i&&st.main>=i*4;
   const next=free?'free'+ch.lv:hunt?h:relic?find:st.main+'.'+st.part;
   if(ctx!==next){ctx=next;began=frames;swap=false;log(ctx)}
   if(frames-began>5400&&!free&&!hunt)throw Error('主线停滞 '+describe());
   if(free||hunt){
     const kind=free?'free':'hunt';
     if(hunt&&st.track!==h&&!QL.locked()){QStory.track(h);await flush()}
     if(!G.auto)khSetMode(2);
     // 一分钟没有击杀时，模拟玩家点「就近历练」的另一个营地，走过去的时间照计。
     if(probe.allowMove&&!G.ql.sub&&!QL.locked()&&!G.ql.road&&frames-Math.max(began,lastKill,lastMove)>1800){
       swap=!swap;lastMove=frames;relocations++;log('换猎场')
     }
     const site=QStory.ground(route,(free?ch.lv%2===1:!!st.extras['hunt'+i])!==swap);
     if(G.ql.sub||dist(site.pt,G.player)>1050||frames-lastKill>1800)await travel(site);
     advance(kind);
   }else if(relic){
     if(st.track!==find&&!QL.locked()){QStory.track(find);await flush()}
     await navigate()
   }else await navigate();
 }
 assert.equal(ch.lv,20);assert(!KH_FAULT.open);
 for(const [i,cap] of [12,12,14,14,16].entries())for(const k of ['hunt'+i,'huntB'+i]){
   const n=st.flags[k]||0;assert(n<=cap);assert.equal(n===cap,!!st.extras[k]);
 }
 QL.save();
 const {mainXP,sideXP}=probe;
 const killXP=xp()-xpBefore-mainXP-sideXP;
 assert(killXP>=0);
 const result={from:10,to:20,seconds:clock(),kills,deaths,relocations,main:st.main,extras:Object.keys(st.extras),dialogs,gear,
  byTime:Object.fromEntries(Object.entries(moving).map(([k,v])=>[k,Math.round(v*TICK)])),byKills:counts,checkpoints,xp:xp()-xpBefore,mainXP,sideXP,killXP};
 assert.equal(result.xp,mainXP+sideXP+killXP);
 data.segments.push(result);
 console.log('青岚泽完成',JSON.stringify(result));
 return data;
}
async function run(){
 const [html,save,out]=process.argv.slice(2);
 const js=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8');
 const {src,env,vm}=new Function('require','__dirname','process',js.slice(0,js.indexOf('async function run(){'))+'\nreturn {src,env,vm}')(require,__dirname,{argv:['node',__filename,html]});
 env.Math=Object.create(Math);env.Date=class extends Date{};
 // 只在任务结算完成处读取实授数值；战斗、角色、任务推进和寻路沿用原函数。
 const anchor="if(!a.up)toast(n+(a.v?'　经验 +'+num(a.v):'　金币 +12'));";
 assert.equal(src.split(anchor).length,2);
 const trace=src.replace(anchor,()=>anchor+"probe[n.startsWith('完成 · ')?'mainXP':'sideXP']+=a.v;");
 env.probe={mainXP:0,sideXP:0,allowMove:process.env.KH_QING_NO_SWAP!=='1'};
 vm.compileFunction(trace.replace('/* party05-end */',()=>';probe.play=('+simulate.toString()+');/* party05-end */'),Object.keys(env))(...Object.values(env));
 const data=await env.probe.play(JSON.parse(fs.readFileSync(save,'utf8')));
 fs.writeFileSync(out,JSON.stringify(data));
}
run().catch(e=>{console.error(e.stack);process.exitCode=1});

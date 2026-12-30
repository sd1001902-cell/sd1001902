'use strict';
// 全部使用同一套本地模拟设备，含加载按钮、实际任务结算和读档迁移。
const fs=require('node:fs'),path=require('node:path');
const fixture=fs.readFileSync(path.join(__dirname,'world-journey.cjs'),'utf8').split('async function run(){')[0];
const {src,env,vm}=new Function('require','__dirname','process',fixture+'\nreturn {src,env,vm}')(require,__dirname,process);
async function run(){
 const flush=async()=>{for(let i=0;i<64;i++)await Promise.resolve()};
 boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
 const ch=newChar('seal','human','hunter','测试');
 ch.lv=40;ch.gold=419;ch.qd.m1=1;ch.q={m1:{n:1},m2:{n:0}};
 ch.qlV1={main:1};ch.khTrail={wastes:1,youshan:1,zhuolu:1};
 let gold=419,gear=0;
 for(const id of Object.keys(khPastTasks)){
   if(id==='m1'||id==='m2')continue;
   const r=khPastGifts[id];
   ch.q[id]={n:Math.abs(khPastNeeds[id]),got:[0,1,2]};
   gold+=r.gold||0;
   if(r.bw||r.trk||r.slot)gear++
 }
 assert(addChar(ch));assert.equal(CH.gold,gold);assert.equal(CH.khStash.length,gear);
 assert.equal(CH.qd.m2,undefined);assert.equal(CH.qd.z15,1);
 assert(khMountOwned(CH,'deer'));
 enterCity();await flush();assert(Capital.active());
 assert(!CH.khReturnNote);
 // 换机码先在游戏里的小窗说明中转站和范围。没点同意不发，点了同意才发一次，开不出小窗就按没同意算。
 let asked=0,answer=0,sent=0;
 const cover=kcCover,post=khPost,pack=khPackSave,keys=khKeys,seal=khSealSave,code=khNewCode,find=document.getElementById;
 khPackSave=async()=>'';khKeys=async()=>({});khSealSave=async()=>'';khNewCode=()=>'0123456789ABCDEF';
 document.getElementById=()=>null;
 kcCover=(id,html)=>{
   assert(html.includes(KH_RELAY)&&html.includes('全部角色'));asked++;
   assert(html.indexOf('同意发送')<html.indexOf('>取消<'));
   const buttons=[{},{}];
   Promise.resolve().then(()=>buttons[answer].onclick());
   return {querySelectorAll:()=>buttons,remove(){}}
 };
 khPost=async kind=>{assert.equal(kind,'put');sent++;return {expires:Date.now()+1800000}};
 answer=1;await khCreateOffer();assert.equal(asked,1);assert.equal(sent,0);assert(!khOffering);
 answer=0;await khCreateOffer();assert.equal(asked,2);assert.equal(sent,1);assert(khOffering);khOffering=null;
 kcCover=()=>{};assert.equal(await khConfirmTransfer(),false);
 kcCover=cover;khPost=post;khPackSave=pack;khKeys=keys;khSealSave=seal;khNewCode=code;document.getElementById=find;
 const idx=SAVE.cur;
 pickChar(idx);assert.equal(CH.khStash.length,gear);assert.equal(CH.gold,gold);
 const id=CH.khStash[0].id,c=JSON.parse(JSON.stringify(SAVE));
 c.khLost=[{id,path:ch.id+'.bag'},{id,path:ch.id+'.eq.weapon'},{id,path:ch.id+'.fit.0.eq.weapon'},{id:'unknown_2',path:ch.id+'.bag'}];
 khRepair(c);khRepair(c);assert.equal(c.khLost.length,2);assert.equal(c.chars[idx].khStash.length,gear+2);
 const el=$('#qloading'),old=G,paused=PAUSED,Old=Image;
 el.replaceChildren=(...args)=>{el.children.splice(0,el.children.length,...args)};
 Image=class{set src(v){this.path=v}};
 const trip=Ridge.QL.enter('youshan');await flush();
 assert.equal(el.children[1].textContent,'返回原地');el.children[1].onclick();
 assert.equal(await trip,false);assert.equal(G,old);assert.equal(PAUSED,paused);assert(!ChapterArt.loading);
 Image=Old;
 for(const succeed of [true,false]){
   let i=0;
   const ok=await new Promise(resolve=>ChapterArt.request({set src(v){assert(v.includes('?v='));i++;if(i===2&&succeed){this.naturalWidth=100;this.onload()}else this.onerror()}},'art/pine.webp',null,resolve));
   assert.equal(ok,succeed);assert.equal(i,2)
 }
 assert(await Ridge.QL.enter('youshan'));CH.bag=Array(khBagCap(CH)).fill(id);
 // 满包时交据点任务：窗口走正式入口，装备进待领取，金币只给一次。
 const lv=CH.lv,road=KhPosts.chain('youshan',CH),i=road.findIndex(p=>p.waves[0].gift?.gear);assert(i>=0);
 CH.lv=road[i].lv[0];CH.posts={v:1,youshan:{i,w:0,on:1,n:Object.fromEntries(road[i].waves[0].jobs.map(j=>[j.id,j.n||1]))}};
 const prev=CH.gold,due=KhPosts.prize(KhPosts.view('youshan',CH),CH),page=KhPlate.page;let btns=[];
 assert(ITEM[due.item]&&due.gold>0);assert.equal(KhPosts.view('youshan',CH).phase,'turnin');
 KhPlate.page=(t,p,html,b)=>{btns=b};
 KhPosts.talk(KhPosts.here());const hand=btns.find(b=>b.big);assert.equal(hand.t,'交任务');hand.fn();hand.fn();
 KhPlate.page=page;PAUSED=false;CH.lv=lv;
 assert.equal(CH.gold,prev+due.gold);assert.equal(CH.khStash.length,gear+1);
 assert.equal(khQuestStore(CH,id,'青岚泽'),'full');assert.equal(CH.khStash.length,gear+2);
 const j=khJournalPlaces().byBoss;
 for(const boss of ['panmu','baisuo','zhenyuan','baishou','wulie','fengjun','e_shukui','e_heyu','e_mafu']){
   assert(ITEM[khFieldPrize(boss,CH.cls)],boss);
   assert(khJournalLoot(CH,j[boss]).rows.some(r=>r.id===khFieldPrize(boss,CH.cls)),boss)
 }
 assert.equal(j.e_shukui.n,'灰耳');assert.equal(j.e_mafu.n,'雷兕');
 // 游荡的精英要走近了才放出来。
 assert(await Ridge.QL.enter('zhuolu'));Ridge.QL.setup('g11',Ridge.QL.smooth('g11',1300,256));
 assert(G.units.some(m=>m.mob==='e_heyu'&&m.elite&&m.lv>=30&&m.lv<=CH.lv+1),'黑风河的精英没出来');
 console.log('通过 · 跨章历史已交、未达标、应补奖励、重复读档、实物恢复、旧号鹿、断网取消和重试、满包、旧装备与精英来源');
}
const marker='/* party05-end */';
vm.runInNewContext(src.replace(marker,()=>';globalThis.done=('+run.toString()+')();'+marker),env,{timeout:90000,filename:'party05'});
env.done.catch(e=>{console.error(e.stack);process.exitCode=1});

'use strict';
// 走完整条捎信路线，核对区域图和现场地标，不跳步、传送或写入游戏状态。
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.join(__dirname,'dist'),shots=path.join(root,'review');
fs.mkdirSync(shots,{recursive:true});
const pageURL=pathToFileURL(path.join(root,'youdu.html')).href+'#cloud';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'});
 const ctx=await browser.newContext({offline:true,serviceWorkers:'block',viewport:{width:1280,height:600}});
 const page=await ctx.newPage(),errors=[];
 const now=()=>page.evaluate(()=>window.youdu?.state());
 page.on('pageerror',e=>errors.push(e.message.slice(0,180)));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))});
 const click=(x,y)=>page.mouse.click(x,y),press=k=>page.keyboard.press(k);
 const wait=n=>page.waitForTimeout(n),snap=async k=>page.screenshot({path:path.join(shots,k+'.png')});
 async function until(label,check,ms=10000){
   const stop=Date.now()+ms;
   do{
     const s=await now();
     assert.deepEqual(errors,[]);
     assert.ok(!s?.fault,label);
     if(s&&check(s)){console.log(label,Math.round(s.u),Math.round(s.v));return s}
     await wait(82);
   }while(Date.now()<stop);
   throw Error('等待超时 · '+label);
 }
 async function talk(id,stage){
   await until('走近人物',s=>s.offer===id&&!s.route);
   await press('e');const b=page.locator('#answer');
   await b.waitFor({timeout:2000});await wait(330);
   await snap('talk-'+id+'-'+stage);
   await b.click();await until('对话结束',s=>s.letter===stage&&s.screen==='play');
 }
 async function site(id){
   await press('m');await wait(320);
   const b=page.locator('[data-site="'+id+'"]');
   await b.waitFor({timeout:2000});
   if(id==='s04')await snap('region');
   await b.click();await wait(240)
 }
 try{
   await page.goto(pageURL);
   await until('入场',s=>s.screen==='play',18000);await wait(2300);
   await snap('lake');
   for(const [key,z] of [['close',.95],['wide',.68],['standard',.85]]){
     await click(78,154);await wait(240);
     await page.locator('#pbtns button').filter({hasText:'视野'}).click({timeout:2200});
     const s=await until('切换镜头 '+key,s=>s.view===key&&Math.abs(s.zoom-z)<.001);
     assert.ok(Math.abs(s.v-42)<1e-6&&Math.abs(s.u)<1e-6);
     await wait(850);await snap('view-'+key)
   }
   await click(984,424);
   await until('松后让位',s=>s.u>200&&!s.route&&s.faded===1);
   await wait(450);await snap('occlusion');
   await page.keyboard.down('s');await wait(800);
   const stop=await now();
   await wait(400);await page.keyboard.up('s');
   assert.ok(stop.free&&stop.v<131&&stop.v>120&&stop.faded===1,'树干应挡住人物');
   assert.ok(Math.abs(stop.v-(await now()).v)<.2,'继续朝树干走也不能穿越');
   await press('v');await until('上马',s=>s.ride,2200);await wait(450);await snap('mount');
   await press('f');await until('起飞自动下马',s=>s.flying&&!s.ride,2200);
   await page.reload();
   await until('重开试玩',s=>s.screen==='play'&&s.view==='standard');await wait(1450);
   await site('s13');assert.equal((await now()).route,0);
   // 地面点选老五，收下手印信。
   await click(778,319);await talk('five',1);
   await site('s04');
   await until('西岸接缝',s=>s.u< -428);await snap('shore');
   await until('寒松岭',s=>!s.route&&Math.abs(s.u+1010)<24);await wait(1500);await snap('pass');
   await click(...(await now()).launch);
   await until('乘风',s=>s.up&&s.u< -1750);await snap('cloud');
   await until('台上悬停',s=>s.canLand&&!s.auto&&s.u< -3150,23000);
   await snap('hover');await press('Space');
   await until('到访',s=>s.visits===1&&!s.flying);await wait(3000);await snap('deck');
   await click(1192,158);
   await until('沿台前往',s=>s.route>0);
   await until('走到分信人',s=>s.u> -2880);await snap('wheel');
   await talk('sort',2);await press('f');
   await until('沿索下行',s=>s.flying&&s.u> -2500);
   await until('悬停湖面',s=>s.canLand&&!s.auto&&s.u> -48,35000);await press('Space');
   await until('回到湖面',s=>s.visits===1&&!s.flying&&s.zone==='s10'&&s.letter===2);
   await wait(1200);await click(1192,158);await talk('five',2);
   assert.equal((await now()).reported,true);
   await page.reload();
   await until('独立重开',s=>s.letter===0&&!s.reported&&s.visits===0&&s.zone==='s10');
   assert.deepEqual(errors,[])
 }catch(e){
   console.log(await now(),errors);await snap('fault');throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,300));process.exitCode=1});

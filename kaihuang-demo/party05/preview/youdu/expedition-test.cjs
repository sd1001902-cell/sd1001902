'use strict';
// 用实际按键、点按和区域图在未注入选区工具的试玩页上往返。探访只选地点，不向行记写通关。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const touch=process.argv.includes('--touch'),width=touch?958:1366,height=touch?448:676;
const dir=path.join(__dirname,'dist',touch?'tour-touch':'tour');
const url=pathToFileURL(path.join(__dirname,'dist/youdu.html')).href;
async function run(){
 fs.mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({channel:'chrome'});
 try{
   const ctx=await b.newContext({viewport:{width,height},offline:true,hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
   const page=await ctx.newPage(),errors=[];
   page.setDefaultTimeout(12000);page.setDefaultNavigationTimeout(35000);
   page.on('pageerror',e=>errors.push(e.stack?.slice(0,370)));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,185))});
   page.on('request',req=>{if(req.url()!==url)errors.push(req.url().slice(0,55))});
   const wait=ms=>page.waitForTimeout(ms);
   const tap=(x,y)=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
   const read=()=>page.evaluate(()=>window.youdu?.state());
   const press=k=>page.keyboard.press(k);
   const click=async loc=>{await wait(230);await (touch?loc.tap():loc.click())};
   const snap=async id=>{await wait(220);await page.screenshot({path:path.join(dir,id+'.png')})};
   let last;
   const until=async(fn,why,ms=10000)=>{
     const end=Date.now()+ms;
     while(Date.now()<end){
       last=await read();assert.deepEqual(errors,[]);assert(!last?.fault,why);
       if(last&&fn(last))return last;
       await wait(65)
     }
     throw Error(why+' 超时 '+JSON.stringify(last))
   };
   const at=id=>s=>s.world&&s.zone===id&&s.screen==='play'&&s.free;
   const visit=async id=>{
     await wait(255);await tap(...(await read()).map);
     await until(s=>s.screen==='region','区域图');
     if(id==='s02')await snap('atlas');
     const site=page.locator('[data-site="'+id+'"]');
     assert.equal(await site.count(),1);
     await click(site.locator('..').locator('[data-fast]'));
     const state=await until(at(id),'探访 '+id);
     assert.equal(state.main,1,id+' 不应替玩家完成下一步');
     await snap(id);
     console.log(id,state.name,state.seen,state.step)
   };
   try{
     await page.goto(url);await until(at('s01'),'松雪驿',30000);
     await wait(1800);await snap('s01');
     assert.equal(await page.evaluate(()=>[window.localStorage,window.sessionStorage].reduce((n,s)=>n+s.length,0)),0);
     await press('e');await until(s=>!s.route&&s.x<3490,'寻路到陆伯');await wait(240);await press('e');
     await click(page.locator('#answer'));await wait(320);await press('e');
     await until(s=>!s.route&&s.x<3370,'沿橇印查验断绳');await wait(240);await press('e');
     await click(page.locator('#answer'));await until(s=>s.main===1&&s.screen==='play','第一封行记');
     await wait(330);await press('v');await until(s=>s.ride,'上马');
     const before=await read();await page.keyboard.down('d');
     try{await until(s=>s.x>before.x+55,'骑马在雪驿移动')}finally{await page.keyboard.up('d')}
     await snap('ride');await press('v');await until(s=>!s.ride,'下马');
     for(let i=2;i<=18;i++){
       const id='s'+String(i).padStart(2,'0');await visit(id);
       if(i!==10)continue;
       const old=await read();
       await tap(...old.cross);
       await until(s=>!s.world&&s.zone==='s10'&&s.screen==='play'&&s.free,'上行信篮');
       await wait(520);await snap('cloud');
       const p=(await read()).points.five;
       await tap(...p);await until(s=>s.offer==='five'&&!s.route,'接近老五');
       await press('e');await click(page.locator('#answer'));await wait(325);
       const saved=await until(s=>s.letter===1&&s.screen==='play','领取手印信');
       await tap(...saved.cross);const now=await until(at(id),'返回冰湖');
       assert.deepEqual([old.x,old.y,old.main],[now.x,now.y,now.main]);
       assert.equal(now.letter,1);await wait(280);await press('t');
       await until(s=>!s.world&&s.letter===1&&s.free,'保留手印信');await wait(280);await press('t');
       await until(at(id),'回到主线')
     }
     assert.equal((await read()).seen,18);
     await wait(280);await press('f');await until(s=>s.flying,'大地图起飞');
     await wait(1450);await snap('glide');
     // 飞越树石时是红圈。等跟风停稳再收翼，绝不绕开落地净距。
     await until(s=>s.canLand&&!s.auto,'等候目标绿圈',45000);
     if(touch){const k=Math.min(width/640,height/400);await tap(width-71*k,height-65*k)}
     else await press('Space');
     await until(s=>s.free&&!s.flying,'大地图降落');
     await page.reload();const fresh=await until(at('s01'),'重新开局',30000);
     assert.equal(fresh.letter+fresh.main,0);assert.equal(fresh.seen,1);
     assert.equal(await page.evaluate(()=>window.localStorage.length+window.sessionStorage.length),0);
     // 从快捷入口首次进雪山时，雪山仍需解码。期间不应读取空的角色或串用湖面坐标。
     await page.goto(url+'#cloud');await page.reload();
     await until(s=>s.world===false&&s.zone==='s10'&&s.screen==='play','冰镜湖独立开场',30000);
     for(const world of [true,false]){
       await wait(300);await tap(...(await read()).cross);
       await until(s=>s.world===world&&s.zone===(world?'s01':'s10')&&s.screen==='play'&&s.free,'第一次换路',24000)
     }
     assert.deepEqual(errors,[]);console.log('全图往返通过',width,height,b.version());
   }catch(e){
     console.error('场景',last,errors);await snap('failure').catch(()=>{});throw e
   }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
// 只对离线成品点按 UI，使用全新浏览器上下文。测试不改时钟、人物位置、伤害或仇恨。
const {chromium}=require('playwright'),check=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{join}=require('node:path');
async function test(browser,role){
 const ctx=await browser.newContext({viewport:{width:1140,height:540},hasTouch:true});
 const p=await ctx.newPage(),errors=[],connections=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))connections.push(r.url())});
 const url=pathToFileURL(join(__dirname,'dist','liubo.html'));url.hash=role;
 const snap=(s)=>p.screenshot({path:join(__dirname,'dist',role+'-'+s+'.png')});
 try{
   await p.goto(url.href,{waitUntil:'load'});
   await p.waitForTimeout(3700);await snap('start');
   if(role==='mage'){
     await p.keyboard.press('m');await p.waitForTimeout(350);await snap('map');
     await p.keyboard.press('m');await p.waitForTimeout(250);
     await p.mouse.click(182,220)
   }else await p.touchscreen.tap(182,220);
   const goal=p.getByText('潮滩已平定',{exact:true});
   for(let n=0;n<50&&!await goal.isVisible();n++){
     await p.waitForTimeout(n?5000:1550);
     if(n<26||n%4===0)await snap(n)
   }
   await goal.waitFor({timeout:3500});await snap('complete');
   const text=await p.locator('body').innerText();
   check.match(text,/清理 5 组\s+镇压 100%/);
   console.log(role,text.replace(/\s+/g,' ').slice(0,92));
   if(role==='warrior'){
     await p.getByText('继续探索',{exact:true}).click();
     await p.waitForTimeout(600);await snap('resume');
     check.ok(!await goal.isVisible())
   }else{
     await p.getByText('结算',{exact:true}).click();
     await p.getByText('海湾重归宁静',{exact:true}).waitFor({timeout:12000});
     await snap('result')
   }
   check.deepEqual(errors,[]);check.deepEqual(connections,[]);
   console.log(role,'无脚本错误，无外部请求')
 }finally{if(errors.length)console.error(errors.slice(0,4));await ctx.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
   const results=await Promise.allSettled((process.argv[2]?[process.argv[2]]:['mage','warrior']).map(role=>test(b,role)));
   for(const r of results)if(r.status==='rejected')throw r.reason
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

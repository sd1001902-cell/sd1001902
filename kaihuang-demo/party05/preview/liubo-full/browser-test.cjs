'use strict';
// 用已构建的单文件、实际 HUD 与两个隔离的浏览器上下文。开局只按一次全自动。
// 结算从可见弹窗读回，不在页面内执行指令、改时钟、发战斗命令或介入选路。
const check=require('node:assert/strict'),{join}=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
async function verify(browser,role){
 const context=await browser.newContext({viewport:{width:1140,height:540},hasTouch:true});
 const page=await context.newPage(),errors=[],external=[];
 const capture=id=>page.screenshot({path:join(__dirname,'dist','sea-'+role+'-'+id+'.jpg'),quality:94});
 page.on('pageerror',e=>{if(!errors.length)console.error(role,e.message);errors.push(e.message)});
 page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(new URL(r.url()).hostname)});
 try{
   const url=pathToFileURL(join(__dirname,'dist','liubo.html'));
   url.hash=role;
   await page.goto(url.href,{waitUntil:'load'});
   await page.waitForTimeout(4800);
   await capture('gate');
   if(role==='mage'){
     await page.keyboard.press('m');await page.waitForTimeout(520);await capture('map');
     await page.keyboard.press('m');await page.waitForTimeout(300);
     await page.mouse.click(182,220)
   }
   else await page.touchscreen.tap(182,220);
   const win=page.getByText('沧海息潮',{exact:true});
   for(let n=0;n<74&&!await win.isVisible();n++){
     await win.waitFor({state:'visible',timeout:15000}).catch(e=>{if(e.name!=='TimeoutError')throw e});
     if(!await win.isVisible()){
       await capture(n);
       if(n%4===0)console.log(role,'浏览器运行秒数',(n+1)*15);
       check.deepEqual(errors,[])
     }
   }
   await capture('result');
   const msg=(await page.locator('body').innerText()).replace(/\s+/g,' ');
   check.ok(await win.isVisible(),msg);
   check.match(msg,/清理 \d+ 组 镇压 100%/);
   check.match(msg,/(?:夔 → 大蟹|大蟹 → 夔) → 鲲/);
   check.deepEqual(errors,[]);check.deepEqual(external,[]);
   console.log(role,msg.slice(0,142),'无脚本错误或外部请求')
 }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
   const done=await Promise.allSettled((process.argv[2]?[process.argv[2]]:['mage','warrior']).map(role=>verify(browser,role)));
   for(const r of done)if(r.status==='rejected')throw r.reason
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

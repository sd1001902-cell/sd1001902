'use strict';
// 用真实输出页面的按钮开全自动。浏览器内不注入走位、加速、伤害或读取角色存档的脚本。
const check=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {join}=require('node:path');
const {chromium}=require('playwright');
async function verify(browser,role){
  const context=await browser.newContext({viewport:{width:1140,height:540},hasTouch:true});
  const page=await context.newPage(),errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(new URL(r.url()).hostname)});
  try{
    const url=pathToFileURL(join(__dirname,'dist','jade.html'));
    url.hash=role;
    await page.goto(url.href,{waitUntil:'load'});
    await page.waitForTimeout(3800);
    if(role==='mage')await page.mouse.click(182,220);
    else await page.touchscreen.tap(182,220);
    await page.getByText('石庭重归宁静',{exact:true}).waitFor({timeout:210000});
    const msg=await page.locator('body').innerText();
    check.match(msg,/清理 5 组\s+镇压 100%/);
    check.deepEqual(errors,[]);check.deepEqual(external,[]);
    console.log(role,msg.replace(/\s+/g,' ').slice(0,46),'无脚本错误或外部请求')
  }finally{await context.close()}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const role of process.argv[2]?[process.argv[2]]:['mage','warrior'])await verify(browser,role)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

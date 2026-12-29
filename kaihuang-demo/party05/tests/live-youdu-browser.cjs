'use strict';
// node tests/live-youdu-browser.cjs index.html [截图父目录]。仅本地临时角色，正常镜头，真实按键与点按。
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
// 追加 --trek [--alt] 另跑战士两种救援顺序。到达本章时设 28 级，之后全程依靠游戏自身寻路、战斗与结算。
const entry=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'));
const trek=process.argv.includes('--trek')?require('../preview/youdu/trek-test.cjs'):null;
const root=path.dirname(entry),url='http://127.0.0.1/';
const plates=new Set(JSON.parse(fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/PLATES = new Set\((\[.*?\])\.map/)[1]));
const target=process.argv[3]?.startsWith('--')?'':process.argv[3];
const out=fs.mkdtempSync(path.join(path.resolve(target||os.tmpdir()),'youdu-'));
function fixture(){
 window.mountain={
   async start(walk){
     SND_ON=false;SAVE.set.snd=0;localStorage.setItem('kh_party05_tut_field','1');
     if(SAVE.chars.length){
       pickChar(0);enterCity();
       return
     }
     const ch=walk?newChar('seal','human','warrior','雪岭'):newChar('star','zhong','hunter','迎雪');
     ch.sex='female';ch.lv=27;ch.xp=125;ch.gold=417;ch.zone='youshan';ch.khWayBack={id:'youshan'};
     ch.ridgeV1={main:12,id:'s10',mode:0,visits:{s10:true},last:{s:{id:'s10'}},rewards:{m11:1}};
     if(walk){
       ch.sex='male';ch.lv=28;ch.xp=0;ch.ridgeV1={main:0,id:'s01',mode:0};
       khMountGrant(ch,'horse')
     }
     for(const slot of SLOTS){
       const id=greenFor(ch.cls,slot,tierOf(ch.lv));
       if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[slot]=id
     }
     eachSkillBar(ch,lvLearn);if(!addChar(ch))throw Error('测试角色创建失败');
     enterCity();if(!await Journey.warp('youshan'))throw Error('幽都山未载入 '+Journey.canWarp('youshan'))
   },
   resume:()=>Journey.warp('resume'),
   read(){
     const b=HUD.basic,cloud=!!G?.ridge?.cloud;
     return {screen:SCREEN,city:Capital.active(),name:CH?.name,id:CH?.id,zone:G?.ridge?.id,xp:CH?.xp,gold:CH?.gold,main:CH?.ridgeV1.main,
       fault:KH_FAULT.open||KH_FAULT.n,cloud,letter:CH?.ridgeV1?.cloud?.letter,mode:khSampleChoice(G),
       cross:[(b.x+b.w+45)*CSSW/LW,(b.y+b.h+25)*CSSH/LH],...(cloud?Ridge.QL.inspect():{})}
   }
 }
}
async function run(){
 const play=trek?'window.mountain.trek=('+trek.toString()+');':'';
 const html=fs.readFileSync(entry,'utf8').replace('/* party05-end */',()=>';('+fixture.toString()+')();'+play+'\n/* party05-end */');
 const browser=await chromium.launch({channel:process.env.KH_BROWSER_CHANNEL||'chrome',headless:true,chromiumSandbox:true,
   args:['--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
   const ctx=await browser.newContext({viewport:{width:1280,height:600},hasTouch:true,serviceWorkers:'block'});
   const errors=[],assets=new Set(),ground=new Set();
   await ctx.route('**/*',route=>{
     const href=route.request().url();
     if(!href.startsWith(url))return route.abort();
     const {pathname,search}=new URL(href);
     if(pathname==='/')return route.fulfill({contentType:'text/html;charset=utf-8',body:html});
     const file=path.resolve(root,'.'+decodeURIComponent(pathname));
     if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return route.abort();
     const mountain=pathname.startsWith('/preview/youdu/art/');
     if(mountain||pathname.startsWith('/art/ridge/')){
       const hash=require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,12);
       if(mountain?search!=='?v='+hash:!pathname.endsWith('-'+hash+'.webp'))errors.push('图层指纹不匹配 '+pathname);
       if(!plates.has(pathname.slice(1)+search))errors.push('离线清单缺少 '+pathname+search);
       (mountain?assets:ground).add(pathname)
     }
     return route.fulfill({path:file})
   });
   const page=await ctx.newPage();
   console.log(out);
   page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
   const read=()=>page.evaluate(()=>window.mountain.read());
   const wait=ms=>page.waitForTimeout(ms);
   const press=k=>page.keyboard.press(k);
   const tap=p=>page.touchscreen.tap(...p);
   const snap=async id=>{await wait(350);await page.screenshot({path:path.join(out,id+'.png')})};
   const until=async(label,fn,ms=20000)=>{
     const end=Date.now()+ms;let s;
     while(Date.now()<end){
       s=await read();assert.deepEqual(errors,[]);assert(!s.fault,label);
       if(fn(s))return s;
       await wait(90)
     }
     throw Error(label+' 超时 '+JSON.stringify(s))
   };
   const start=async()=>{
     await page.goto(url);await page.waitForFunction(()=>window.mountain&&!document.getElementById('load'));
     await page.evaluate(walk=>window.mountain.start(walk),!!trek)
   };
   try{
     await start();
     if(trek){
       await until('松雪驿',s=>!s.cloud&&s.zone==='s01'&&s.screen==='play');
       const stats=await page.evaluate(alt=>window.mountain.trek({alt,sides:true}),process.argv.includes('--alt'));
       assert.equal(stats.count,30);assert.equal(stats.regions.length,18);assert.deepEqual(errors,[]);
       await snap('finish');console.log('通过 · 正式幽都山实走',JSON.stringify(stats));return
     }
     const old=await until('冰镜湖',s=>!s.cloud&&s.zone==='s10'&&s.screen==='play');await snap('01-ice');
     await tap(old.cross);
     const lake=await until('上行信篮',s=>s.cloud&&s.zone==='s10'&&s.screen==='play');await snap('02-cloud');
     await tap(lake.points.five);await until('老五',s=>s.offer==='five'&&!s.route);
     await press('e');await page.locator('#answer').waitFor();await wait(250);await page.locator('#answer').click();
     await until('手印信',s=>s.screen==='play'&&s.letter===1);
     await press('f');await until('沿索飞行',s=>s.flying&&s.up);await snap('03-flight');
     await until('接篮台上空',s=>s.flying&&!s.auto&&s.canLand&&Math.abs(s.u+3180)<26,60000);
     await press('Space');await until('接篮台落地',s=>s.zone==='s13'&&s.free&&!s.flying&&s.visits===1);
     await snap('04-deck');await press('m');
     await until('区域地图',s=>s.screen==='region');
     assert.equal(await page.locator('#s-region .ra-world').count(),1);
     await snap('05-region');
     await page.locator('#s-region [data-site="shortWharf"]').click();
     await until('走近回信埠',s=>s.screen==='play'&&s.offer==='shortWharf'&&!s.route);
     await press('e');await until('抵达回信埠',s=>s.zone==='wharf'&&!s.passing);await snap('06-wharf');
     await start();await until('重读存档进城',s=>s.city);await page.evaluate(()=>window.mountain.resume());
     const restored=await until('恢复回信埠',s=>s.zone==='wharf'&&s.cloud&&s.letter===1);
     await tap(restored.cross);const back=await until('回到山下',s=>s.screen==='play'&&!s.cloud&&s.zone==='s10');
     for(const k of ['id','main','name','xp','gold','mode'])assert.equal(back[k],old[k],k);
     await snap('07-back');assert.equal(ground.size,21);assert.equal(assets.size,12);assert.deepEqual(errors,[]);
     console.log('通过 · 正常视野，正式存档上山、捎信、起飞、落台、区域/世界地图入口、回信埠重载续玩、返回雪山，实载雪山 '+ground.size+' 张、山街 '+assets.size+' 张，内容指纹与离线清单一致')
   }catch(e){await snap('error');throw e}
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

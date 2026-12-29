'use strict';
// node tests/live-youdu-upgrade.cjs <旧版本05目录> [截图父目录]
// 在回环地址从旧入口建立临时存档，保留原站点存储与缓存，注销旧 Worker 后换版。
// 本项检查读档与访问过的区域冷启离线续玩，不模拟后台热更新。
const fs=require('fs'),http=require('http'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
if(!process.argv[2])throw Error('请提供旧版本 05 目录');
const before=path.resolve(process.argv[2]),after=path.resolve(__dirname,'..');
const out=fs.mkdtempSync(path.join(path.resolve(process.argv[3]||require('node:os').tmpdir()),'youdu-sw-'));
function bootCheck(){
 window.probe={
   async seed(){
    localStorage.setItem('kh_party05_tut_field','1');SND_ON=false;SAVE.set.snd=0;
    const ch=newChar('star','zhong','hunter','暮雪');ch.sex='female';ch.lv=27;ch.xp=88;ch.gold=323;ch.zone='youshan';ch.khWayBack={id:'youshan'};
    ch.ridgeV1={main:11,last:{s:{id:'s10'}},mode:0,hunts:{m11:14},id:'s10',visits:{s10:true},rewards:{m10:1}};
    for(const slot of SLOTS){const id=greenFor(ch.cls,slot,tierOf(ch.lv));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[slot]=id}
    eachSkillBar(ch,lvLearn);
    if(!addChar(ch))throw Error('创建临时角色失败');enterCity();
    if(!await Journey.warp('resume'))throw Error('旧图加载失败');
    for(let i=0;i<2;i++){
      const t=Ridge.QL.active();if(t.key!=='m11')throw Error('旧版救援任务不符');
      Ridge.QL.setup(t.id,t);Ridge.QL.status();HUD.ctxOn.fn();$('#answer').onclick();
    }
    return saveGame()
   },
   async resume(){
    if(!SAVE.chars.length)throw Error('缺少旧档角色');
    pickChar(0);enterCity();await new Promise(r=>setTimeout(r,340));
    return Journey.warp('resume')
   },
   async cloud(){return Ridge.cross()},
   read(){
    const s=CH?.ridgeV1;
    return {stamp:JSON.stringify([CH.id,CH.name,CH.cls,CH.fac,CH.sex,CH.lv,CH.xp,CH.gold,CH.bag,CH.eq,s.main,s.rewards,s.last.s]),story:s.main,stage:s.cloud?.letter,
      cloud:!!G?.ridge?.cloud,zone:G?.ridge?.id,fault:KH_FAULT.n,screen:SCREEN,offer:Ridge.QL.inspect?.().offer,points:Ridge.QL.inspect?.().points}
   }
 }
}
function load(dir){
 const data=fs.readFileSync(path.resolve(dir,'index.html'),'utf8').replace('/* party05-end */',()=>';('+bootCheck.toString()+')();\n/* party05-end */');
 return {html:data,sw:fs.readFileSync(path.resolve(dir,'sw.js')),v:fs.readFileSync(path.resolve(dir,'ver.txt'),'utf8').trim(),dir}
}
const old=load(before),fresh=load(after);let version=old;
const server=http.createServer((req,res)=>{
 const n=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html',file=path.resolve(version.dir,n);
 if(!file.startsWith(version.dir+path.sep)||!fs.existsSync(file)||!/^((art|preview\/youdu\/art|maps)\/[\w/.-]+\.webp|apple-touch-icon\.png|index\.html|sw\.js|ver\.txt)$/.test(n)){res.writeHead(404);res.end();return}
 const content={'index.html':version.html,'sw.js':version.sw,'ver.txt':version.v}[n]||fs.readFileSync(file);
 res.setHeader('Content-Type',{html:'text/html;charset=utf-8',js:'application/javascript',txt:'text/plain',webp:'image/webp',png:'image/png'}[n.split('.').at(-1)]);
 res.setHeader('Cache-Control','no-store');res.end(content)
});
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 console.log(old.v,'->',fresh.v,out);assert.notEqual(old.v,fresh.v);
 const b=await chromium.launch({channel:process.env.KH_BROWSER_CHANNEL||'chrome',headless:true,chromiumSandbox:true,args:['--mute-audio','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
 try{
  const c=await b.newContext({serviceWorkers:'allow',viewport:{width:1280,height:600}});
  let p;
  const errors=[];
  const read=()=>p.evaluate(()=>window.probe.read());
  async function open(v,offline=false){
   p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(18000);
   const r=await p.goto(url+(offline?'?kh-offline-test=1':''));assert.equal(r.status(),200);
   await p.waitForFunction(()=>window.probe&&!document.getElementById('load'));
   assert.equal(await p.locator('meta[name=kh-ver]').getAttribute('content'),v);
   await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
   if(offline)assert(r.fromServiceWorker());
  }
  await open(old.v);assert(await p.evaluate(()=>probe.seed()));await p.waitForTimeout(500);
  const initial=await read();assert.equal(initial.story,12);assert(!initial.cloud);assert(!initial.fault);
  console.log(old.v,'原版救援和装备写入');
  await p.evaluate(async()=>Promise.all((await navigator.serviceWorker.getRegistrations()).map(r=>r.unregister())));
  await p.close();version=fresh;
  await open(fresh.v);assert(await p.evaluate(()=>probe.resume()));await p.waitForTimeout(500);
  const restored=await read();assert.equal(restored.stamp,initial.stamp);assert(!restored.fault);
  assert(await p.evaluate(()=>probe.cloud()));await p.waitForTimeout(700);const cloud=await read();assert(cloud.cloud);assert.equal(cloud.stamp,initial.stamp);
  await p.mouse.click(...cloud.points.five);await p.waitForFunction(()=>probe.read().offer==='five');
  await p.keyboard.press('e');await p.locator('#answer').waitFor();await p.waitForTimeout(250);await p.locator('#answer').click();
  await p.waitForFunction(()=>probe.read().stage===1);await p.waitForTimeout(700);
  const maps=await p.evaluate(async()=>(await (await caches.open('kh05-maps')).keys()).map(x=>x.url));
  const count=maps.filter(x=>x.includes('/art/ridge/')||x.includes('/preview/youdu/art/')).length;
  assert.equal(count,32);console.log(fresh.v,'旧档校验、收信和地形缓存通过',count);
  await p.close();await c.setOffline(true);server.closeAllConnections();server.close();
  await open(fresh.v,true);assert(await p.evaluate(()=>probe.resume()));await p.waitForTimeout(800);
  const cold=await read();assert(cold.cloud);assert.equal(cold.stage,1);assert.equal(cold.stamp,initial.stamp);assert(!cold.fault);
  await p.screenshot({path:path.resolve(out,'offline.png')});
  assert(await p.evaluate(()=>probe.cloud()));const back=await read();assert.equal(back.stamp,initial.stamp);assert.equal(back.zone,'s10');assert(!back.cloud);assert.deepEqual(errors,[]);
  await c.setOffline(false);await c.close();
  console.log('通过 · 旧版站内角色与奖励逐项一致，关闭本机服务器并离线重开，恢复云上捎信，返回原脚点')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{if(server.listening)server.close()});

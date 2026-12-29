'use strict';
// 独立内存角色与离线请求拦截。开启正常游戏 HUD，在实际首屏、地图和地标检查分片与输入。
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1/',out=fs.mkdtempSync(path.join(process.argv[2]||os.tmpdir(),'live-scenes-'));
const gear=fs.readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const suit=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('));
function fixture(){
  window.checkMaps={
    role(){
      if(SAVE.chars.length)throw Error('测试需要独立空存档');
      SND_ON=false;SAVE.set.snd=0;
      const ch=outfit('T3','hunter',0);
      ch.sex='female';ch.name='南川';lvLearn(ch);khMainBarRefresh(ch);
      if(!addChar(ch))throw Error('不能建角');
      enterCity()
    },
    launch(id){
      CH.keystone={dg:id,lv:3,wk:weekKey(Date.now())};
      if(!ksStart())throw Error('镇石进本失败');
      khSetMode(0)
    },
    state(){
      return {city:Capital.active(),id:G?.dgId,scene:SCENE.key,screen:SCREEN,loaded:khAtlas(G)?.loading===false,
        stage:G?.stage?.n,big:HUD.mapBig,zoom:VIEW.z,auto:G?.auto,px:G?.player?.x,py:G?.player?.y,
        who:CH?.name,stone:CH?.keystone?.lv,warn:KH_FAULT.open?khFaultText():'',dest:!!G?.tw?.destination}
    },
    landmark(zone){
      const r=rooms.find(o=>o.zone===zone);
      const a=unproj(...r.at);
      for(const u of G.party){u.x=u.px=a.x;u.y=u.py=a.y}
      CAM.x=a.x;CAM.y=a.y;CAM.sx=CAM.sy=0
    },
    exit(){enterCity()}
  }
}
async function main(){
  const marker='/* party05-end */',src=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const html=src.replace(marker,()=>';(()=>{const assert=Object.assign((ok,m)=>{if(!ok)throw Error(m)},{equal(a,b){if(a!==b)throw Error(a+"≠"+b)}});'+suit+'\n('+fixture.toString()+')()})();\n'+marker);
  const browser=await chromium.launch({channel:process.env.KH_BROWSER_CHANNEL||'msedge',headless:true,chromiumSandbox:true,args:['--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-gpu']});
  const errors=[],assets=new Set();
  let fail=false;
  console.log(out);
  try{
    const ctx=await browser.newContext({viewport:{width:1100,height:570},hasTouch:true,serviceWorkers:'block'});
    await ctx.route('**/*',route=>{
      const href=route.request().url();
      if(!href.startsWith(base))return route.abort();
      const name=new URL(href).pathname;
      if(name==='/')return route.fulfill({contentType:'text/html;charset=utf-8',body:html});
      const file=path.resolve(root,'.'+decodeURIComponent(name));
      if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
        if(name.startsWith('/art/')||name.startsWith('/preview/'))errors.push(name);
        return route.abort()
      }
      if(name.startsWith('/art/atlas/')){
        if(fail)return route.abort();
        assets.add(name)
      }
      return route.fulfill({path:file})
    });
    const page=await ctx.newPage();
    page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
    await page.goto(base);await page.waitForFunction(()=>window.checkMaps&&!document.getElementById('load'));
    await page.evaluate(()=>checkMaps.role());
    const state=()=>page.evaluate(()=>checkMaps.state());
    async function shot(label){
      await page.waitForTimeout(530);
      const s=await state();
      await page.screenshot({path:path.join(out,label+'.png')});
      console.log(label,s.screen,s.stage,s.zoom,assets.size);
      assert(!s.warn,s.warn);assert.equal(s.who,'南川');assert.equal(s.screen,'play');assert.deepEqual(errors,[]);
      return s
    }
    for(const id of ['xiong','liubo','ruins','tiangui','xuangong']){
      assets.clear();
      await page.evaluate(id=>checkMaps.launch(id),id);
      await page.waitForFunction(()=>{const s=checkMaps.state();return s.loaded||s.warn||s.city},null,{timeout:35000});
      const entry=await shot(id);
      assert.equal(entry.id,id);assert(entry.loaded);assert([...assets].every(n=>n.startsWith('/art/atlas/'+id+'/')));assert(assets.size>2);
      await page.keyboard.press('m');assert((await shot(id+'-map')).big);
      await page.keyboard.press('Escape');await page.waitForTimeout(200);
      await page.touchscreen.tap(648,278);await page.waitForTimeout(430);
      const s=await state();
      assert(!s.big);assert(s.dest||Math.hypot(s.px-entry.px,s.py-entry.py)>1,id+' 点地未响应');
      await page.keyboard.down('a');await page.waitForTimeout(180);await page.keyboard.up('a');
      assert(!(await state()).dest,id+' 手动接管失败');
      await shot(id+'-walk');
      await page.evaluate(()=>checkMaps.landmark(7));await shot(id+'-boss');
      await page.evaluate(()=>checkMaps.exit());await page.waitForTimeout(260);assert((await state()).city)
    }
    fail=true;
    await page.evaluate(()=>checkMaps.launch('xiong'));
    await page.waitForFunction(()=>checkMaps.state().city);
    assert.equal((await state()).stone,3,'首屏载入失败退还预扣');
    assert.deepEqual(errors,[]);console.log('五图连续进出、寻路、接管、地图、预扣恢复均通过')
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});

'use strict';
// 可选实机验收，需 playwright 和 Chrome。单独浏览器上下文，只读本地资源，所有网络请求均拦截。
// node tests/star-scenes-browser.cjs index.html [截图父目录]
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const entry=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'));
const root=path.dirname(entry),url='http://127.0.0.1/';
const out=fs.mkdtempSync(path.join(path.resolve(process.argv[3]||os.tmpdir()),'star-scenes-'));

// 仿照 world-sandbox 暴露临时角色、寻路和只读状态。不改镜头、绘制流程或 HUD。
function fixture(){
  window.trial={
    start(){
      if(SAVE.chars.length)throw Error('非空角色列表');
      SND_ON=false;SAVE.set.snd=0;localStorage.setItem('kh_party05_tut_field','1');
      const ch=newChar('seal','human','hunter','探星试行');
      if(!addChar(ch))throw Error('临时角色创建失败');
      ch.lv=8;ch.xp=0;ch.pot=5;
      for(const slot of SLOTS){
        const id=greenFor('hunter',slot,tierOf(ch.lv));
        if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[slot]=id
      }
      eachSkillBar(ch,lvLearn);
      South.enter('waste',MeteorSurface.at([780,500]));G.pine.state.story.i=12;G.pine.fresh=0
    },
    walk(x,y){const d=G.pine;return d.walk(d.zone,{x,y})},
    visit(z,p){const a=typeof p==='string'?DT.maps[z].points[p]:{x:p[0],y:p[1]};
      if(!DT.free(z,a.x,a.y))throw Error('无效脚点 '+JSON.stringify(p));South.enter(z,a)},
    use(id){const a=G.pine.controls().find(x=>x.id===id);if(!a)throw Error('不可交互 '+id);return a.act()},
    challenge(){
      khSetMode(2);
      const e=G.units.find(u=>u.mob==='hollow_guard'&&u.alive);
      if(!e)throw Error('转镜后找不到星下庭的守兽');
      return G.pine.fight.pick(e.pineActor.x,e.pineActor.y-10)
    },
    read(){
      const d=G?.pine,a=d?.nativeArt;
      const boss=G.units.find(u=>u.mob==='hollow_guard'&&u.alive);
      return {warning:!!boss&&G.zones.some(z=>z.s===boss.id&&z.t>.65),battle:d.fight.battle(),xp:CH.xp,zone:d?.zone,screen:SCREEN,ready:a?.ready&&PineView.percent()===100,walking:!!d?.trip,
        x:d?.p.x,y:d?.p.y,fault:KH_FAULT.open,action:HUD.ctxOn?.s,zoom:VIEW.z,
        h:d.state.hollow,voyage:!!d.voyage,faded:a?.props.filter(([o,v])=>v<.4).map(([o])=>o.t+o.id),saved:JSON.stringify(CH?.southV1)}
    }
  }
}
async function run(){
  const marker='/* party05-end */',src=fs.readFileSync(entry,'utf8');
  assert(src.includes(marker),'缺少游戏入口');
  const html=src.replace(marker,()=>';('+fixture.toString()+')();\n'+marker);
  const channel=process.env.KH_BROWSER_CHANNEL||'chrome';
  assert(['chrome','msedge'].includes(channel),'浏览器应为 chrome 或 msedge');
  const browser=await chromium.launch({channel,headless:true,chromiumSandbox:true,args:['--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  const errors=[],assets=new Set();
  try{
    const ctx=await browser.newContext({viewport:{width:1536,height:768},hasTouch:true,serviceWorkers:'block'});
    await ctx.route('**/*',route=>{
      const href=route.request().url();
      if(!href.startsWith(url))return route.abort();
      const pathname=new URL(href).pathname;
      if(pathname==='/')return route.fulfill({contentType:'text/html;charset=utf-8',body:html});
      const file=path.resolve(root,'.'+decodeURIComponent(pathname));
      if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return route.abort();
      if(pathname.startsWith('/art/'))assets.add(pathname);
      return route.fulfill({path:file})
    });
    const page=await ctx.newPage();
    console.log(out);page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
    await page.goto(url);
    await page.waitForFunction(()=>window.trial&&!document.getElementById('load'));
    await page.evaluate(()=>trial.start());
    const read=()=>page.evaluate(()=>trial.read()),key=k=>page.keyboard.press(k);
    const settle=zone=>page.waitForFunction(z=>{
      const s=trial.read();return s.zone===z&&s.screen==='play'&&s.ready&&!s.walking
    },zone,{timeout:16000}).catch(async e=>{const s=await read();delete s.saved;console.error(s);await page.screenshot({path:path.join(out,'failure.png')});throw e});
    async function shot(name,ms=750){
      await page.waitForTimeout(ms);
      const s=await read();
      assert(!s.fault&&s.ready,name+' 场景未正常载入');
      assert(!/starSand|starRiver/.test(s.saved),'样板坐标进入角色记录');
      await page.screenshot({path:path.join(out,name+'.png')});
      console.log(name,s.zone,s.screen,s.action||'',s.zoom);
      return s
    }
    async function walk(x,y){
      const z=(await read()).zone;
      assert(await page.evaluate(([x,y])=>trial.walk(x,y),[x,y]));
      await settle(z);
      const q=await read();
      assert(Math.hypot(q.x-x,q.y-y)<.5,'未到指定脚点 '+JSON.stringify([q.x,q.y,x,y]))
    }
    async function map(z){
      await key('m');await page.waitForFunction(()=>trial.read().screen==='region');
      await shot('map-'+z);await key('m');await settle(z)
    }
    const sand='waste',river='hollow';
    async function at(zone,p,name,ms=1300){
      await page.evaluate(([z,p])=>trial.visit(z,p),[zone,p]);
      await settle(zone);return shot(name,ms)
    }
    async function use(id){
      console.log('交互',id,(await read()).action);
      await page.evaluate(id=>trial.use(id),id);
      await page.waitForTimeout(220)
    }
    async function option(text){
      const button=page.locator('#pbtns').getByText(text,{exact:true});
      await button.waitFor({state:'visible'});await page.waitForTimeout(500);await button.tap({timeout:4000})
    }
    const quay=(x,y)=>[970+x*256/887,780+y*256/887];
    const bridge=(x,y)=>[512+x*256/887,350+y*256/887];
    await settle(sand);const start=await shot('quay',2450);await map(sand);
    assert(![...assets].some(a=>a.includes('/hollow/')),'提前载入地下切片');
    await walk(...quay(553,477));assert((await shot('post')).faded.includes('props1'));
    await walk(...quay(780,500));assert(!(await read()).faded.includes('props1'));
    await walk(...quay(1070,165));await shot('north');
    await walk(...quay(1070,505));await shot('well');
    const choices=(await read()).action?.includes(' · ');await key('f');
    if(choices)await option('沿井壁下去');
    await option('沿井壁下去');await settle(river);await shot('landing',2100);
    await map(river);
    await use('echo');await shot('echo');
    await at(river,'bones','bones');await use('bridge');
    await walk(...bridge(535,535));await shot('ribs',1600);
    await walk(...bridge(860,410));
    const deck=await shot('bridge',1800);assert.equal(deck.zoom,start.zoom);
    await walk(...bridge(1230,320));await shot('planks');await map(river);
    await at(river,[254,595],'fox');
    await at(river,[225,265],'market');await at(river,'port','port');await use('basket');await shot('basket');
    await at(river,'salt','salt');await use('mirror');
    await at(river,[768,104],'hanging-star');await at(river,'court','court');await use('shadow');await shot('constellation');
    await at(river,'bay','bay');await use('rope');await use('rope');await use('launch');
    await use('sail');await shot('crossing',3150);await page.waitForFunction(()=>!trial.read().voyage);
    const afterBoat=await read();
    assert(afterBoat.h.arrived===1&&Math.hypot(afterBoat.x-411,afterBoat.y-345)<2,'灯船靠岸没有落到千灯埠');await shot('return');
    await at(river,[1344,755],'hull');await at(river,[421,879],'turn');await at(river,'well','well-return');await use('ascend');await settle(sand);await shot('quay-return');
    for(const name of ['camp','wolves','boars','ruins','pit','crystal','arch','cult','north','toPine','toPeach'])await at(sand,name,'land-'+name);
    await at(sand,[1095,276],'land-stone');await at(sand,[495,277],'land-wood');await at(sand,[1602,277],'land-rope');
    await page.setViewportSize({width:844,height:390});
    await at(sand,quay(780,500),'mobile-quay',2000);
    await at(river,bridge(860,410),'mobile-bridge',2300);
    await walk(...bridge(944,480));
    const behind=await shot('lamp');assert(behind.faded.includes('props3'));
    await page.keyboard.down('a');
    try{await page.waitForFunction(x=>trial.read().x<x-32,behind.x)}
    finally{await page.keyboard.up('a')}
    await page.waitForFunction(()=>!trial.read().faded.includes('props3'));
    await page.setViewportSize({width:1536,height:768});
    const guard=await at(river,[867,137],'guard');
    assert(!guard.battle&&await page.evaluate(()=>trial.challenge()));
    await page.waitForFunction(()=>trial.read().warning);await shot('battle',30);
    await page.waitForFunction(()=>trial.read().h.boss===1,null,{timeout:120000});
    const cleared=await shot('victory',850);assert(!cleared.battle&&cleared.xp===guard.xp);
    assert([...assets].some(a=>a.includes('-open.webp'))&&[...assets].some(a=>a.includes('/art/waste/p')));
    assert.deepEqual(errors,[]);
    console.log('通过 · 原版镜头、两层往返、六区、机关、灯船、区域图、遮挡、键盘移动与首领战',out)
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

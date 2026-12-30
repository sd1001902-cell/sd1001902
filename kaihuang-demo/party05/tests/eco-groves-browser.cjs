'use strict';
// node tests/eco-groves-browser.cjs 证据目录 [旧版05目录] [--wide | --roots]
// 只读指定的本地 05 构建和各自的资源，两个版本各用全新浏览器上下文，不启动服务。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const here=path.resolve(__dirname,'..'),base='http://127.0.0.1:18507/';
const dirs=process.argv[3]&&!process.argv[3].startsWith('--')?[here,path.resolve(process.argv[3])]:[here];
const out=fs.mkdtempSync(path.resolve(process.argv[2],'groves-'));
const gear=fs.readFileSync(path.join(__dirname,'heroic-gear-sim.cjs'),'utf8');
const suit=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('));
const roots=process.argv.includes('--roots');
const footViews={
  ruins:[
    ['old-town',1073,1895],['plaza-left',968,1891],['plaza-full',1021,1909],
    ['gate-lip',598,730],['gate-paving',573,907],['avenue',466,1194],
    ['forest',633,1851],['gate-north',966,1632],['slope',468,1745],
    ['wagon',1421,1796],['west-stand',215,842],['west-bank',355,355],
    ['woods',160,1552],['shrine',170,1241],['east',1749,1530],['climb',1819,1167],
    ['plaza-side',1067,1929],['plaza-edge',952,1931],['court-east',1073,1895],['south',1022,1910]
  ],
  tiangui:[['south-rim',518,321],['rim',598,333],['snow',483,311],['outer-rim',561,321]]
};
const wide=!roots&&process.argv.includes('--wide');
const extra={
  ruins:[['west-far',332,365],['west-south',300,357],['west-left',289,343],['west-right',369,342],['west-cliff',286,337],['west-pair',354,353],['west-shelf',355,355],['west-view',312,356],['west-trail',305,355],['west-all',348,357],['west-land',298,347],['west-big',326,364],['west-young',365,348],['west-lower',327,370],['west-near',344,360],['south-turn',778,1440],['south-bank',763,1427],['silver',492,1752],['gold',473,1742],['golden',463,1747],['old-court',490,1741],['cart',1461,406]],
  tiangui:[['high-pass',336,769],['quay',770,1859],['fall',275,1216],['ridge',1133,1341],['low-pine',1083,1345],['whalebone',310,1221],['snow-rim',287,771]]
};
const sites={
  ruins:[
    ["altar",465,1753],
    ["avenue",466,1194],
    ["west-gate",288,836],
    ["bridge",803,1440],
    ["east-road",1824,1174],
    ["stall",1760,464],
    ["observatory",1032,1146],
    ["seal",1024,894],
    ["old-town",1073,1895],
    ["west-wall",295,352],
    ["west",305,335],
    ["maples",355,340],
    ["tree-shadow",328,322],
    ["ore",958,471],
    ["track",1417,419],
    ["river",1501,403],
    ["rail",1414,382],
    ["ginkgo",534,1764]],
  tiangui:[
    ["ship",781,1867],
    ["ice-spine",324,1191],
    ["ribs",301,1210],
    ["mountain",435,1331],
    ["snow-pine",1130,1354],
    ["gate",745,535],
    ["jade",1215,795],
    ["phoenix",768,319],
    ["shore",706,1574],
    ["cave",312,815],
    ["ice",350,758],
    ["pine",664,676],
    ["sunrise",518,739],
    ["cloud",1174,1362]]};
function fixture(){
  if(SAVE.chars.length)throw Error('非空测试存档');
  SND_ON=false;SAVE.set.snd=0;
  const ch=outfit('T3','hunter',0);ch.sex='female';ch.name='南川';lvLearn(ch);khMainBarRefresh(ch);
  if(!addChar(ch))throw Error('建角失败');
  enterCity();
  window.inspectScene={
    enter(id){
      CH.keystone={dg:id,lv:3,wk:weekKey(Date.now())};
      if(!ksStart())throw Error('开本失败');
      khSetMode(0)
    },
    move([x,y]){
      const a=unproj(...khAtlas(G).xy(x,y));
      for(const u of G.party){u.x=u.px=a.x;u.y=u.py=a.y}
      CAM.x=a.x;CAM.y=a.y;CAM.sx=CAM.sy=0
    },
    status(){
      return {time:G?.t,city:Capital.active(),ready:khAtlas(G)?.loading===false,id:G?.dgId,
        screen:SCREEN,zoom:VIEW.z,big:HUD.mapBig,err:KH_FAULT.open?khFaultText():''}
    },
    leave(){enterCity()}
  }
}
async function inspect(browser,root,tag){
  const marker='/* party05-end */',source=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const html=source.replace(marker,()=>';(()=>{const assert=Object.assign((ok,m)=>{if(!ok)throw Error(m)},{equal(a,b){if(a!==b)throw Error(a+"≠"+b)}});'+suit+'\nwindow.startTest='+fixture.toString()+'})();\n'+marker);
  const ctx=await browser.newContext({viewport:{width:1180,height:590},hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  try{
    await ctx.route('**/*',route=>{
      const url=route.request().url();
      if(!url.startsWith(base))return route.abort();
      const name=new URL(url).pathname;
      if(name==='/')return route.fulfill({contentType:'text/html;charset=utf-8',body:html});
      const file=path.resolve(root,'.'+decodeURIComponent(name));
      if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
        if(name.startsWith('/art/')||name.startsWith('/preview/'))errors.push(name);
        return route.abort()
      }
      return route.fulfill({path:file})
    });
    const page=await ctx.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base);await page.waitForFunction(()=>window.startTest&&!document.getElementById('load'));
    await page.evaluate(()=>startTest());
    for(const [id,points] of Object.entries(roots?footViews:sites)){
      await page.setViewportSize({width:1180,height:590});
      await page.evaluate(id=>inspectScene.enter(id),id);
      await page.waitForFunction(()=>{const s=inspectScene.status();return s.ready||s.err||s.city},null,{timeout:35000});
      const shot=async(label,big=false)=>{
        await page.waitForTimeout(510);
        const state=await page.evaluate(()=>inspectScene.status());
        assert.ok(!state.err,state.err);assert.equal(state.id,id);assert.equal(state.big,big);
        assert.equal(state.screen,'play');assert.ok(state.ready);assert.deepEqual(errors,[]);
        await page.screenshot({path:path.join(out,tag+'-'+label+'.png')})
      };
      await shot(id);
      await page.keyboard.press('m');await shot(id+'-map',true);
      await page.keyboard.press('Escape');
      const samples=wide?[...points,...extra[id]]:points;
      for(const [key,x,y] of samples){
        if(key===extra[id][0][0]||roots&&key==='south'){
          await page.setViewportSize({width:1720,height:650});await page.waitForTimeout(400)
        }
        await page.evaluate(p=>inspectScene.move(p),[x,y]);
        if(key==='west-far'||key==='high-pass')await page.waitForFunction(()=>inspectScene.status().time>=26,null,{timeout:75000});
        if(roots&&['plaza-left','gate-lip','gate-paving','avenue','plaza-side','south-rim','rim'].includes(key))await page.waitForTimeout(1450);
        if(['golden','low-pine','whalebone'].includes(key))await page.waitForTimeout(2600);
        if(['west-gate','west-wall','ice-spine','ice'].includes(key))await page.waitForTimeout(1900);
        await shot(key)
      }
      console.log(tag,id,samples.length,'处及入口、地图通过');
      await page.evaluate(()=>inspectScene.leave());await page.waitForTimeout(250);
      assert.ok(await page.evaluate(()=>inspectScene.status().city))
    }
  }finally{await ctx.close()}
}
(async()=>{
  console.log(out);
  const browser=await chromium.launch({channel:process.env.KH_BROWSER_CHANNEL||'msedge',headless:true,
    chromiumSandbox:true,args:['--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-gpu']});
  try{for(const [i,dir] of dirs.entries())await inspect(browser,dir,i?'before':'after')}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

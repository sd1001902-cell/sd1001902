'use strict';
// 与 night-input 使用同一套响应式屏幕、实际指针入口、战斗循环和正式构建。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
const dir=process.argv[3];
for(const kind of ['Regular','Bold']){
  const file='/usr/share/fonts/opentype/noto/NotoSansCJK-'+kind+'.ttc';
  if(fs.existsSync(file))GlobalFonts.registerFromPath(file,'Noto Sans SC');
}
function check(){
  SND_ON=false;SAVE.set.snd=0;
  initGlow();bakeVignette();
  let dg;
  let maps=0,walks=0;
  function fresh(done=[],heroic=true){
    resetPlay();CH=newChar('seal','human','mage','山海向导');CH.lv=40;lvLearn(CH);
    SAVE.chars=[CH];SAVE.cur=0;
    G=newDungeon(charStats(CH),dg,45119,{from:0,done,heroic});
    G.bar=CH.bar;khMountSync(G,CH);SCREEN='play';PAUSED=false;
    hudLayout();G.ev.length=0;khBeginControls();hudMeta();HUD.joyTip=0;
    return G;
  }
  for(const [w,h,a,b,bottom] of [[640,400,54,54,36],[568,320,0,0,0],[844,390,44,0,21],[390,844,0,44,21]]){
    window.innerWidth=w;window.innerHeight=h;ROT=w<h;CSSW=ROT?h:w;CSSH=ROT?w:h;
    const k=Math.min(CSSW/640,CSSH/400);
    LW=CSSW/k;LH=CSSH/k;PXS=2*k;
    SAFE.l=a;SAFE.r=b;SAFE.b=bottom;
    CV=canvas(CSSW*2,CSSH*2);CX=CV.getContext('2d');CX.scale(PXS,PXS);
    const event=(q,id=91)=>{
      const x=(q.x+q.w/2)*k,y=(q.y+q.h/2)*k;
      return {pointerId:id,preventDefault(){},clientX:ROT?w-y:x,clientY:ROT?x:y};
    };
    const tap=q=>{onDown(event(q));onUp(event(q))};
    for(dg of ['youdu','tianqing'])for(const heroic of [true,false]){
      const g=fresh([],heroic),p=g.player;
      tap(HUD.map);assert(HUD.mapBig);
      const l=ntAtlasLayout(g);
      assert.equal(l.points.length,16);
      for(const pt of l.points){
        assert(pt.w>46&&pt.h>=36&&pt.x>=SAFE.l&&pt.x+pt.w<=LW-SAFE.r);
        tap(pt);assert.equal(HUD.ntAtlas.id,pt.z.id);
        assert(!g.ntRoute&&!g.input.pull&&!JOY.on&&!g.input.press.length);
      }
      tap(l.action);assert(HUD.mapBig&&!g.ntRoute);
      tap(l.points[1]);assert(!ntAtlasLock(g,l.points[1].z));
      drawRaidMap(CX,g,raidBigMapRect(),true,0);
      if(heroic)save(dg+'-atlas-'+w,CV);
      const e=event(l.action);
      onDown(e);onMove(event(l.close));onUp(e);assert(!g.ntRoute);
      onDown(e);onUp({...e,type:'pointercancel'});assert(!g.ntRoute);
      onDown(e);onDown(event(l.points[3],93));onUp(e);onUp(event(l.points[3],93));
      assert(!g.ntRoute&&HUD.mapBig);
      tap(l.action);assert(!HUD.mapBig&&g.ntRoute);
      tap(l.action);assert(!g.input.press.length&&g.ntRoute,'重复确认误触技能');
      tickG(g);assert((p.x!==p.px||p.y!==p.py)&&!g.auto&&!g.input.mx);
      const joy={x:LW*.28,y:LH*.62,w:0,h:0};
      onDown(event(joy));onMove(event({...joy,x:joy.x+52}));
      assert(JOY.on&&!g.ntRoute&&g.input.mx>.9);onUp(event(joy));
      tap(HUD.map);tap(l.points[1]);tap(l.action);assert(g.ntRoute);
      tap(HUD.map);tap(l.action);assert(!g.ntRoute&&!HUD.mapBig);
      tap(HUD.map);tap(l.close);assert(!HUD.mapBig);
      // 关闭叉位于战斗菜单的触控范围内。快速再次点按时不能穿透到菜单。
      tap(l.close);assert(!HUD.mapBig&&SCREEN==='play'&&!PAUSED,'重复关闭误开菜单');
      tap(HUD.map);assert(HUD.mapBig,'相邻小地图仍能立即打开');tap(l.close);
      assert(ntAtlasStart(g,l.points[1].z));
      for(let j=0;j<900&&g.ntRoute;j++)tickG(g);
      assert(!g.ntRoute&&!g.seal&&!raidFighting(g),'带队不能自动开怪');
      walks++;maps+=l.points.length;
    }
  }
  return maps+' 个分区触控点、'+walks+' 次带队与取消通过';
}
const env={assert,Math,Date,Path2D,canvas:createCanvas,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
  save:(name,cv)=>{if(dir)fs.writeFileSync(require('node:path').join(dir,name+'.png'),cv.toBuffer('image/png'))}};
new vm.Script(raw.replace('/* party05-end */',()=> 'globalThis.check='+check.toString()+';')+'\nglobalThis.result=check();',{filename:'index.html'}).runInNewContext(env,{timeout:60000});
console.log('幽都狱和天倾墟横竖屏、寻路中断通过',env.result);

'use strict';
// node tests/view-budget-test.cjs [--source | path-to-index.html]
// Simulated frame costs and pauses. No actual GPU timing or saved characters.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
function expand(name){return fs.readFileSync(path.join(root,'src',name),'utf8').replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const infile=process.argv[2]||path.join(root,'index.html');
const raw=infile==='--source'?expand('game.js'):fs.readFileSync(infile,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(raw?.includes('function khSampleCost('));
function test(){
  const p=khSamplePerf;
  let resets=0,w=0,h=0;
  CV={get width(){return w},get height(){return h},set width(v){w=v;resets++},set height(v){h=v;resets++}};
  CSSW=852;CSSH=393;LH=400;LW=LH*CSSW/CSSH;CH={};FX.low=false;SAVE.set.quality=0;
  FDT=.05;NOW=1;
  function paint(cost,dt,n){
    for(let i=0;i<n;i++){NOW+=FDT;PERF.ema=dt;khPaintCost(cost);khSampleSync(true)}
  }
  function check(step,dpr){
    assert.equal(p.step,step);
    assert.equal(khSampleDpr(),dpr);
    assert.equal(w,Math.round(CSSW*dpr));assert.equal(h,Math.round(CSSH*dpr));
    assert.equal(PXS,CSSH/LH*dpr);
  }
  const maps=['youdu','tianqing','night','ruins','xiong','xuangong','liubo','tiangui','field','arena','bg','city'];
  for(const key of maps){
    SCREEN=key==='city'?'city':'play';
    SCENE.key=key;
    G=key==='city'?null:{kind:['field','arena','bg'].includes(key)?key:'dungeon',dgId:key,state:'play'};
    khSampleSync(true);assert.equal(p.mode,key);check(0,2);
    paint(3,60,40);check(0,2); // browser throttling
    if(key==='city'){
      const sizeChanges=resets;
      paint(28,54,95);check(0,2);assert.equal(resets,sizeChanges);
      paint(3,16,60);
    }
    paint(60,50,4);check(0,2);paint(60,50,1);check(2,1.35);
    const before=resets;
    for(const boss of [null,{},null,{}]){
      if(G)G.boss=boss;
      khSampleSync(true);check(2,1.35);
    }
    PAUSED=true;SCREEN='menu';khSampleSync(false);check(2,1.35);
    SCREEN=G?'play':'city';PAUSED=false;khSampleSync(true);assert.equal(resets,before);
    paint(65,50,80);check(3,1.35);assert.equal(resets,before);
    paint(3,16,430);check(0,2);assert.equal(FX.low,false);
  }
  SCREEN='title';khSampleSync(false);assert.equal(p.mode,'');check(0,2.5);
  SCREEN='play';G={kind:'bg',state:'play'};
  for(const q of [1,2]){
    SAVE.set.quality=q;FX.low=q===2;khSampleResetBudget();
    const before=resets;paint(80,65,200);
    assert.equal(resets,before);assert.equal(p.mode,'');assert.equal(p.step,0);
    assert.equal(khSampleDpr(),q===2?1.5:2.5);assert.equal(FX.low,q===2);
  }
  SAVE.set.quality=0;FX.low=false;window.devicePixelRatio=1;khSampleSync(true);
  paint(90,75,90);check(3,1);
  khPilotScene='arena';khPilotSheets[0]={cv:{width:10,height:10}};
  const old=khPilotSheets[0].cv;khPilotRelease();khPilotRelease();
  assert.equal(old.width,1);assert.equal(old.height,1);assert.equal(khPilotScene,'');
  console.log('PASS',maps.length,'scene keys, menu, combat, sustained load, recovery, DPR 1/3, manual quality, release');
}
const env={assert,console,window:{devicePixelRatio:3,addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+test+')()'),env,{timeout:60000});

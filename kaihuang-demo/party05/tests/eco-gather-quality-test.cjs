'use strict';
// node tests/eco-gather-quality-test.cjs index.html
// 用真实的按钮缓存和原生画布检验换档、变更、降级、释放。帧率另外用浏览器的实际时间戳验证。
const {createCanvas}=require('@napi-rs/canvas');
require('./world-sandbox.cjs')(async({createCanvas})=>{
  const check=(x,msg)=>{if(!x)throw Error(msg)};
  check(typeof khFieldHudBegin==='function','缺少野外跨档界面复用');
  const make=()=>createCanvas(1,1);
  document.createElement=make;window.devicePixelRatio=2;
  SAVE.set.quality=0;FX.low=false;CSSW=844;CSSH=390;LH=400;LW=CSSW*LH/CSSH;
  G={kind:'field',state:'play'};SCENE.key='pine';SCREEN='play';NOW=2;
  CV=createCanvas(1,1);CX=CV.getContext('2d');
  const owner={},pic={};let paints=0;
  function frame(step,ready=true){
    khSamplePerf.step=step;khSampleSync(true);
    const d=khSampleDpr();check(CV.width===Math.round(CSSW*d)&&CV.height===Math.round(CSSH*d),'主画布降档失效');
    CX.setTransform(PXS,0,0,PXS,0,0);CX.clearRect(0,0,LW,LH);
    CX.lineCap='round';CX.lineJoin='round';
    const h=khFieldHudBegin(CX,G);
    khPilotHudStamp(h,owner,khPilotHudScale(h,G),70,40,42,38,pic,'采集','#ff0',ready,q=>{
      paints++;q.fillStyle=ready?'#ff0000':'#0000ff';q.fillRect(72,42,36,34)
    });
    khFieldHudEnd(CX,h);
    const px=CX.getImageData(Math.round(90*PXS),Math.round(60*PXS),1,1).data;
    check(px[ready?0:2]>225&&px[3]>225,'降档后按钮错位或状态过期');
    check(Math.abs(CX.getTransform().a-PXS)<1e-5,'界面污染场景比例');
    return h
  }
  check(frame(0)===CX,'正常档不应增加合成层');
  const original=khPilotHudTiles.get(owner).cv;
  const low=frame(1);
  check(low!==CX&&low.canvas.width*low.canvas.height<=1600000,'界面尺寸超出上限');
  low.fillStyle='red';low.fillRect(1,1,4,4);
  check(frame(2)===low&&frame(3)===low,'低画质间切换重复分配');
  check(low.getImageData(4,4,1,1).data[3]===0,'上一帧出现残影');
  check(frame(1)===low&&frame(0)===CX,'恢复失败');
  check(paints===1&&original===khPilotHudTiles.get(owner).cv,'换档重画了未变化的按钮');
  frame(1,false);frame(2,false);frame(0,true);
  check(paints===3,'冷却或恢复后的按钮没有及时更新');
  frame(1);const inUse=khFieldHudBegin(CX,G);hudLayout();
  check(inUse===low&&inUse.canvas.width===1688,'队伍布局变化时丢失当前帧');
  khFieldHudEnd(CX,inUse);
  khPilotRelease();check(low.canvas.width===1&&low.canvas.height===1,'离图未释放界面层');
  frame(1);
  for(const kind of ['bg','dungeon','arena']){
    check(khFieldHudBegin(CX,{kind})===CX,'影响非野外场景 '+kind)
  }
  for(const quality of [1,2]){
    SAVE.set.quality=quality;check(khFieldHudBegin(CX,G)===CX,'影响手动画质')
  }
  SAVE.set.quality=0;khPilotRelease();CSSW=1600;CSSH=810;
  check(khFieldHudBegin(CX,G)===CX,'大画布未按上限回退');
  CSSW=844;CSSH=390;document.createElement=()=>({getContext:()=>null});
  check(khFieldHudBegin(CX,G)===CX,'内存紧张时未回退');
  console.log('通过 · 重排、画布真实降档和恢复、按钮对位与冷却、跨档复用、残影、手动模式、内存回退和离场释放')
},{createCanvas}).catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1});

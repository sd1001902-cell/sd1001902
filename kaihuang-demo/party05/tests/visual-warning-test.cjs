'use strict';
// node tests/visual-warning-test.cjs index.html。仅测画面，用独立场景和内存画布。
const fs=require('node:fs'),assert=require('node:assert/strict'),{Script}=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
function checkWarnings(){
  initGlow();SAVE.set.impact=1;SCREEN='play';SND_ON=false;
  LW=480;LH=400;PXS=VIEW.z=1;CAM.x=CAM.y=0;
  const cv=canvas(LW,LH),c=cv.getContext('2d'),pixel=(x,y)=>c.getImageData(x,y,1,1).data;
  const p={id:1,team:0,cls:'mage',alive:true,flags:{khOrange:'mage0'},x:-120,y:20,face:0};
  const b={id:2,x:0,y:0,alive:true,mob:'nt_dragon',def:MOB.nt_dragon},z={x:0,y:0,r:20};
  const g={kind:'dungeon',state:'play',t:5,byId:{1:p,2:b},boss:b,player:p,party:[p],zones:[],proj:[]};
  const shape=y=>({k:'strip',x:-140,y,a:0,hw:28,len:280});
  const first={at:7,shapes:[shape(0)]},next={at:9,shapes:[shape(48)]};
  const n={tr:{list:[{waves:[first,next],t0:g.t}]}};
  const danger=(n,y)=>NT_TERROR.danger(n,0,y,p.id);
  // 在交界像素验证混合先后，不能为了画面反排战斗数组。
  const before=JSON.stringify(n);
  NT_TERROR.ground(c,g,n,b,g.t);
  const hot=pixel(240,200),cold=pixel(240,Math.round(200+48*KY)),cross=pixel(240,Math.round(200+24*KY));
  assert.ok(hot[3]>108&&hot[3]<115&&cold[3]>28&&cold[3]<34,'先炸 .44，后炸 .12');
  assert.ok(cross[0]>200&&cross[2]<54,'先炸的红色盖住后炸的紫色');
  assert.ok(danger(n,0)&&!danger(n,48)&&khOrWarning({...g,night:n}));
  assert.equal(JSON.stringify(n),before,'预警时刻、形状和原顺序不变');
  first.done=true;assert.ok(danger(n,48)&&!danger(n,0));
  assert.ok(!danger({tr:{list:[{waves:[{shapes:[],soak:[z]}]}]}},0),'金圈不是危险区');
  for(const night of [{zones:[{...z,title:'陨星'}]},{zones:[{...z,title:'幽火'}]},{manor:{pools:[z]}}]){
    assert.ok(khOrWarning({...g,night})&&danger(night,20)&&!danger(night,21));
  }
  for(const sealed of [true,false]){
    c.clearRect(0,0,LW,LH);
    ntThroneGround(c,g,{cast:{sealed,kind:'king',guard:2,t0:2,until:10}},b,g.t);
    const color=pixel(240,200);
    assert.equal(color[0]>color[2],sealed,'王印破前金、破后紫');
  }
  const clear=()=>c.clearRect(0,0,LW,LH),opaque=()=>c.getImageData(0,0,LW,LH).data.some((a,i)=>i%4===3&&a);
  const pose=[240,200,160,94];
  fxReset();VIEW.z=1;
  g.night={zones:[{...z,x:390}]};
  khOrCanvas.pulse(g,{kind:'phoenix',u:1,t:2,x:0,y:0});
  g.t+=.24;khOrCanvas.back(c,g,1);clear();
  const frozen=JSON.stringify(g);
  khBossVeil(c,g,...pose);
  assert.ok(opaque(),'火凤在首领身上补画');
  assert.equal(FX.shake+FX.parts.length+LIGHTS.length,0,'补画不能再震屏、发光或发粒子');
  assert.equal(JSON.stringify(g),frozen);
  // 用实色替代羽毛，检查局部剪裁、透明度、头顶让路以及预警线最后绘制。
  const replay=khOrCanvas.replay;
  khOrCanvas.replay=ctx=>{ctx.fillStyle='#0044ff';ctx.fillRect(0,0,LW,LH)};
  clear();khBossVeil(c,g,...pose);
  assert.ok(pixel(240,150)[3]>=238&&pixel(240,150)[3]<=241,'补画整体透明度 .94');
  assert.ok(pixel(240,88)[3]&&!pixel(100,150)[3]&&!pixel(240,212)[3],'仅限身体、头顶');
  g.zones=[{kind:'circle',x:0,y:-110/KY,r:22},{kind:'circle',x:0,y:-50/KY,r:18}];
  clear();khBossVeil(c,g,...pose);
  assert.equal(pixel(240,88)[3],0,'头顶后面是红圈时不补画');
  assert.ok(pixel(258,150)[0]>120,'红圈轮廓在大招之上');
  khOrCanvas.replay=replay;khOrCanvas.clear();g.zones=[];
  const group={...g,night:null,party:Array(10).fill(p)};
  for(const kind of ['circle','cone','line','soak']){
    const warn={kind,x:0,y:-50/KY,r:60,w:32,len:60,a:0,half:.6,t:1,dur:2};
    group.zones=[warn];
    const shape=JSON.stringify(warn);
    clear();khBossVeil(c,group,...pose);
    const near=pixel(254,150),far=pixel(284,150);
    assert.ok(near[3]>far[3]&&far[3]>30&&near[3]<180,kind+' 透明底色随施法推进');
    assert.equal(near[1]>140,kind==='soak','分摊金色、危险橙红');
    assert.equal(pixel(310,150)[3],0,'边界外留空');
    assert.equal(JSON.stringify(warn),shape,'不得改判定参数');
  }
  group.zones=[{kind:'circle',x:0,y:-50/KY,r:180,dur:1,t:.5}];
  clear();khBossVeil(c,group,...pose);
  assert.equal(pixel(340,150)[3],0,'补色不能外溢出首领范围');
  for(const kind of ['pillar','debt']){
    khSuCanvas.clear();p.khSu={key:'warrior0'};g.night=null;
    khSuCanvas.pulse(g,{kind,u:1,t:2,x:0,y:0});g.t+=.26;
    clear();khSuCanvas.back(c,g,1,1);assert.ok(!opaque(),kind+' 不再固定压底');
    khSuCanvas.front(c,g,1);assert.ok(opaque());
    g.night=n;clear();khSuCanvas.back(c,g,1,1);assert.ok(opaque());
    clear();khSuCanvas.front(c,g,1);assert.ok(!opaque(),kind+' 不可盖住王庭预警');
    khBossReplay(c,g,...pose);assert.ok(opaque(),kind+' 裁剪到首领范围内补画');
  }
  console.log('通过 · 王庭先后道、脚下危险、王印变色、首领局部补画与预警优先');
}
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(raw.replace('/* party05-end */',()=> '('+checkWarnings.toString()+')()')).runInNewContext(env,{timeout:60000});

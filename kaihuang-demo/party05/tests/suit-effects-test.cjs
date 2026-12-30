'use strict';
// node tests/suit-effects-test.cjs index.html [全套战斗效果预览.png] [副本预警.png]
const {readFileSync,writeFileSync}=require('node:fs'),{Script}=require('node:vm');
const assert=require('node:assert/strict'),{createCanvas,Path2D}=require('@napi-rs/canvas');
function exercise(){
  initGlow();SAVE.set.impact=1;SCREEN='play';SND_ON=false;
  const out=canvas(1560,2016),ctx=out.getContext('2d');
  ctx.fillStyle='#171624';ctx.fillRect(0,0,out.width,out.height);
  const styles=[
    ['warrior','gate','pillar','demon'],['paladin','lamp','dawn','sunwheel'],
    ['hunter','sun','herd','miasma'],['rogue','kill','hydra','debt'],
    ['priest','baize','veil','banner'],['mage','wings','dragons','drum']
  ];
  let most=0;
  for(const [i,[cls,...list]] of styles.entries())for(const [j,k] of list.entries()){
    CH=newChar('seal','human',cls,'预览');CH.lv=40;lvLearn(CH);
    for(const part of KH_WEAVE_PARTS.filter(Boolean))CH.eq[part]='set3_'+cls+'_'+part;
    G=baseG('field',3521,{});const p=mkHero(G,charStats(CH),-39,0,true);
    const b=mkMob(G,'bibi',40,73,0);b.combat=true;p.target=b.id;p.face=0;
    fxReset();VIEW.z=1;CAM.x=CAM.y=0;CAM.sx=CAM.sy=0;G.t=7;
    p.flags.khBranch=j+1;p.flags.khSu6=3;
    const s=p.khSu={key:cls+j,gauge:{value:8},fxUntil:15};
    if(k==='veil')khSuVeil(G,p,p,1000);
    if(k==='debt')addBuff(p,'flurry',3);
    if(k==='lamp')G.fz=[{x:p.x,y:p.y,by:p.id,r:51,k:'holy'}];
    const burst=(kind,target=b)=>khSuFX(G,{u:p.id,key:s.key,kind,t:target.id,x:target.x,y:target.y,fx:p.x,fy:p.y,ids:[b.id,b.id]});
    burst(k);
    if(k==='sunwheel')burst('halo');
    if(k==='dawn')khSuCanvas.skill(G,p,p,'pl_light');
    if(k==='wings')burst('spark');
    if(k==='banner')burst('soul');
    if(k==='herd'){G.t+=.35;burst(k)}
    G.t+=k==='pillar'?.26:k==='sun'?56/Math.max(720,Math.hypot(LW,LH)):k==='herd'?.09:k==='dragons'?.42:k==='debt'?.29:.167;
    const cv=canvas(512,328),c=cv.getContext('2d');
    const x=({gate:272,pillar:146,demon:256,lamp:256,dawn:256,sunwheel:211,sun:61,herd:171,miasma:256,kill:152,hydra:112,debt:183,baize:281,veil:256,banner:220,wings:233,dragons:77,drum:116})[k];
    const z=k==='pillar'?1.37:k==='herd'?1.37:k==='dragons'||k==='drum'?1.54:1.78;
    const y=k==='pillar'||k==='dawn'?238:k==='miasma'||k==='herd'||k==='kill'||k==='debt'?202:224;
    const sky=c.createLinearGradient(0,0,0,320);sky.addColorStop(0,'#222337');sky.addColorStop(.7,'#332f3d');sky.addColorStop(1,'#232232');
    c.fillStyle=sky;c.fillRect(0,0,512,328);
    c.translate(x,y);c.scale(z,z);c.translate(-LW/2-p.x,-LH/2);
    const drawn=[],draw=c.drawImage.bind(c);
    c.drawImage=(im,...args)=>{if([...khSuArt.values()].includes(im))drawn.push(im);draw(im,...args)};
    function paint(){
      drawn.length=0;khSuCanvas.back(c,G,1,1);
      drawUnit(c,G,p,1,G.t,.01);
      khSuCanvas.shot(c,G,{k:'arrow',s:p.id},LW/2+36,LH/2-43,0,1);
      khSuCanvas.front(c,G,1);
      most=Math.max(most,drawn.length);
      assert.ok(drawn.length<=20,'贴图超限');
    }
    const roll=G.rnd;G.rnd=()=>{throw Error('画面消耗内核随机数')};
    const frozen=JSON.stringify(s);
    paint();assert.ok(drawn.length>0,k+' 未绘制');
    assert.equal(khSuCanvas.body(G,p),k==='demon'?1.2:1);
    ctx.drawImage(cv,j*520,i*336);ctx.fillStyle='#ead5ac';ctx.font='bold 23px "Noto Sans CJK SC", sans-serif';ctx.textAlign='center';
    ctx.fillText(KH_V2_SETS[s.key][2][0],j*520+256,i*336+303);
    const size=khSuArt.size;
    paint();assert.equal(size,khSuArt.size,'重复烘焙');
    G.zones=[{}];paint();assert.ok(drawn.length>0);
    const before=drawn.length;khSuCanvas.front(c,G,1);assert.equal(drawn.length,before,'预警时前景仍画特效');
    G.zones=[];assert.equal(JSON.stringify(s),frozen);
    G.rnd=roll;
    if(k==='wings'){
      burst('embers');G.t+=.28;paint();
      assert.ok(drawn.includes(khSuSprite('flare')),'余烬没有收束命中');
    }
    FX.low=true;paint();assert.equal(drawn.length,0);
    FX.low=false;navigator.connection.saveData=true;paint();assert.equal(drawn.length,0);
    navigator.connection.saveData=false;
    // 9 位队友同时触发，主角没有套装。队友仅短暂显示无声小像。
    delete p.khSu;p.khSuVeils=[];G.t+=10;fxReset();
    for(let n=50;n<59;n++){
      G.byId[n]={id:n,x:n,y:0,alive:true,khSu:{key:'mage0'}};
      khSuFX(G,{u:n,kind:'wings',t:n,x:n,y:0});
    }
    paint();assert.equal(drawn.length,3);assert.equal(FX.texts.length+FX.rings.length+FX.parts.length,0);
    G.t+=.9;paint();assert.equal(drawn.length,0)
  }
  assert.ok(most>=9);
  // 再走一次完整事件、镜头、副本、预警、人物及 HUD 链路，检查挂接没有脱落。
  CH=newChar('seal','human','mage','云随');CH.lv=LV_CAP;lvLearn(CH);
  for(const part of KH_WEAVE_PARTS.filter(Boolean))CH.eq[part]='set3_mage_'+part;
  for(const talent of TREE.mage[0].t)while(talCan(CH,talent.id))talAdd(CH,talent.id);
  SAVE.chars=[CH];SAVE.cur=0;
  G=newDungeon(charStats(CH),'ruins',991,{});
    khLeaveAtlas();G.tw=G.tk=null;Object.assign(SCENE,{kind:'five',key:'',g:{},props:[],lim:{x0:-2000,x1:2000,y0:-2000,y1:2000}});      // 只看特效，不要地形
  const p=G.player;G.bar=CH.bar;G.units=[p];
  const b=G.boss=mkMob(G,'jiuying',LV_CAP,111,-23);
  b.combat=true;p.target=b.id;p.x=p.px=-132;p.y=p.py=68;p.face=0;
  G.ev.length=0;PXS=2;CSSW=LW;CSSH=LH;
  CV=canvas(LW*PXS,LH*PXS);CX=CV.getContext('2d');
  bakeVignette();hudLayout();afterStage();hudMeta();
  NOW=1.32;FDT=0;VIEW.z=.96;CAM.x=-27;CAM.y=-40;
  G.t=15;G.zones=[{s:b.id,kind:'circle',x:-30,y:89,dur:2,t:.73,r:86}];
  const s=khSuState(p);s.fxUntil=G.t+6;
  assert.equal(p.flags.khSu6,3);assert.equal(s.key,'mage0');
  khSuPulse(G,p,b,'spark',{ids:[b.id,b.id]});metaEvents();drainEvents(G);G.t+=.15;
  const sprites=[],draw=CX.drawImage.bind(CX);
  CX.drawImage=(image,...args)=>{if(khSuArt.has('wing')&&image===khSuArt.get('wing'))sprites.push('wing');if(image===khSuArt.get('spark'))sprites.push('spark');draw(image,...args)};
  render(G,.5);
  assert.deepEqual(sprites,['wing','wing','spark','spark'],'实际副本事件、人物、预警叠加');
  globalThis.combat=CV;
  console.log('通过 · 18 主修套装战斗绘图，贴图种类',khSuArt.size,'单帧最多',most,'低画质与省流量回落，多队友限流，预警优先');
  return out
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
const env={canvas:createCanvas,assert,console,Path2D,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}}};
new Script(js.replace('/* party05-end */',()=> 'globalThis.suitTest='+exercise.toString()+';')+'\nglobalThis.sheet=suitTest();',{filename:file}).runInNewContext(env,{timeout:30000});
if(process.argv[3])writeFileSync(process.argv[3],env.sheet.toBuffer('image/png'));
if(process.argv[4])writeFileSync(process.argv[4],env.combat.toBuffer('image/png'));

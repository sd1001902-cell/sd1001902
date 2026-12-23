'use strict';
// node tests/orange-states-test.cjs index.html [状态栏.png]。只使用内存中的临时角色。
const {createCanvas,Path2D}=require('@napi-rs/canvas'),fs=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
function checkOrangeStates(){
  initGlow();SAVE.set.impact=1;SCREEN='play';SND_ON=false;
  CH=newChar('seal','human','mage','望舒');CH.lv=40;lvLearn(CH);
  for(const branch of [1,0])for(const talent of TREE.mage[branch].t)while(talCan(CH,talent.id))talAdd(CH,talent.id);
  assert.ok(khMainSet(CH,1));
  for(const part of KH_WEAVE_PARTS.filter(Boolean))CH.eq[part]='set3_mage_'+part;
  CH.eq.neck=khOrangeId('mage',1);
  SAVE.chars=[CH];SAVE.cur=0;
  G=newDungeon(charStats(CH),'ruins',991,{});
  const p=G.player;G.bar=CH.bar;G.units=[p];G.led=ledNew();
  const b=G.boss=mkMob(G,'jiuying',LV_CAP,145,18);b.combat=true;b.hp=b.hpMax=1e8;p.target=b.id;
  p.x=p.px=-148;p.y=p.py=40;p.face=0;
  G.ev.length=0;LW=844;LH=390;PXS=2;CSSW=LW;CSSH=LH;
  CV=canvas(LW*PXS,LH*PXS);CX=CV.getContext('2d');
  bakeVignette();hudLayout();afterStage();hudMeta();
  NOW=1.32;FDT=0;VIEW.z=.96;CAM.x=-27;CAM.y=-40;G.t=15;
  assert.equal(p.flags.khOrange,'mage1');assert.equal(p.flags.khOrT,1);
  const charge=()=>{G.led.at(p.id,'m_ice');khOrHit(G,p,b,8000,false,{khFrom:'m_ice'});khOrFlush(G)};
  const read=()=>khOrStatus(G,p);
  assert.equal(read().value,'0/10');
  for(let i=1;i<=9;i++){charge();assert.equal(read().value,i+'/10');G.ev.length=0}
  assert.match(read().d,/再命中 1 根/);
  G.zones=[{s:b.id,kind:'circle',x:-30,y:89,dur:2,t:.73,r:86}];
  render(G,.5);CX.setTransform(PXS,0,0,PXS,0,0);drawHud(CX,G);
  const hit=HUD.stHit.find(h=>h.e.k==='khOr:mage1');
  assert.equal(hit.e.value,'9/10');assert.ok(statusTap({x:hit.x-32,y:hit.y}));
  assert.equal(HUD.stTip.k,hit.e.k);drawStatusTip(CX,G);assert.ok(HUD.stTipBox);HUD.stTip=null;
  charge();assert.equal(read().value,'0/10');assert.ok(G.ev.some(e=>e.kind==='spike'));
  p.flags.khOrT=3;p.sk[SK_SLOTS]='m_winter';
  for(let i=0;i<8;i++)charge();
  G.khBurst={id:'m_winter',owner:p.id,until:G.t+6};
  assert.equal(read().value,'下一根');charge();assert.equal(read().value,'0/6');
  for(let i=1;i<=6;i++){charge();assert.equal(read().value,(i%6)+'/6')}
  G.khBurst=null;assert.equal(read().value,'0/10');
  for(const kind of ['arena','bg'])assert.equal(khOrStatus({...G,kind},p),undefined);
  const temp=canvas(800,360),ctx=temp.getContext('2d');
  for(const key in KH_OR_NAME){
    p.flags.khOrange=key;p.khOr=null;
    const row=read();assert.ok(row&&row.label&&row.d&&!/undefined|NaN/.test(row.value+row.d),key);
    assert.equal(p.khOr,null);
    khOrGauge(ctx,p,row,10,16,80);
  }
  p.flags.khOrange='mage1';p.khOr={key:'mage1',n:7,list:[]};
  p.khSu={key:'mage1',n:7,chain:3,last:G.t};p.stun=2;
  for(const [w,h,l,r] of [[844,390,47,47],[667,375,0,0],[600,340,34,34],[1180,820,0,0]]){
    LW=w;LH=h;SAFE.l=l;SAFE.r=r;NOW++;hudLayout();
    const v=HUD.vitals;
    stRowMe(ctx,G,p,v.x,v.y-2,v.w);
    const gauge=HUD.stHit.find(i=>i.e.k==='khOr:mage1');
    assert.equal(gauge.e.value,'7/10');
    assert.ok(gauge.x-gauge.half>HUD.joy.x+HUD.joy.r);
    assert.ok(gauge.x+gauge.half<HUD.pot.x-HUD.pot.r);
    for(const hit of HUD.stHit)if(hit!==gauge)assert.ok(Math.abs(hit.y-gauge.y)>=22||hit.x-hit.r>gauge.x+gauge.half);
  }
  delete p.flags.khOrange;assert.equal(read(),undefined);
  return CV
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(src.replace('/* party05-end */',()=> 'globalThis.preview=('+checkOrangeStates.toString()+')();'),{filename:'orange-test'}).runInNewContext(env,{timeout:60000});
if(process.argv[3])fs.writeFileSync(process.argv[3],env.preview.toBuffer('image/png'));
console.log('通过 · 18 系橙装状态、玄冥寒髓命中和归零、三阶爆发切换、四种横屏及点击详情');

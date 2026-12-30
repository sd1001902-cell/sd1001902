'use strict';
// node tests/war-fx-test.cjs [index.html]。用真实横屏画布检查变招、状态和落刃动作，不读取玩家存档。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
function check(){
  SCREEN='play';SND_ON=false;SAVE.set.impact=1;initGlow();
  CH=newChar('seal','human','warrior','试演');CH.lv=40;lvLearn(CH);
  for(const talent of TREE.warrior[1].t)while(talCan(CH,talent.id))talAdd(CH,talent.id);
  assert.ok(khMainSet(CH,1));SAVE.chars=[CH];SAVE.cur=0;
  G=newDungeon(charStats(CH),'ruins',991,{});
    khLeaveAtlas();G.tw=G.tk=null;Object.assign(SCENE,{kind:'five',key:'',g:{},props:[],lim:{x0:-2000,x1:2000,y0:-2000,y1:2000}});      // 只看特效，不要地形
  const p=G.player;G.bar=CH.bar;G.units=[p];G.led=ledNew();G.auto=false;
  const t=G.boss=mkMob(G,'jiuying',40,35,20);
  t.combat=true;t.hp=t.hpMax=1e8;
  p.target=t.id;p.res=50;p.x=p.px=-35;p.y=p.py=20;p.face=0;
  G.ev.length=0;LW=844;LH=390;PXS=2;CSSW=LW;CSSH=LH;
  CV=canvas(LW*PXS,LH*PXS);CX=CV.getContext('2d');
  bakeVignette();hudLayout();afterStage();hudMeta();
  NOW=1.32;FDT=0;G.t=10;G.auto=false;
  const slot=G.bar.indexOf('w_rend'),b=HUD.btn[slot],seen=[];
  assert.ok(b&&p.sk[slot]==='w_rend'&&p.sk.includes('w_tear'));
  const oldIcon=drawIcon,oldText=txt;
  drawIcon=(c,ic,x,y,...a)=>{if(x===b.x&&y===b.y)seen.push(ic);oldIcon(c,ic,x,y,...a)};
  txt=(c,s,x,y,...a)=>{if(x===b.x&&Math.abs(y-b.y)<b.r)seen.push(s);oldText(c,s,x,y,...a)};
  function wheel(execute,left,bonus){
    seen.length=0;NOW+=.05;
    const blit=CX.drawImage,tiles=[];
    CX.drawImage=function(im,...a){tiles.push(im);return blit.call(this,im,...a)};
    CX.setTransform(PXS,0,0,PXS,0,0);
    try{drawHud(CX,G)}finally{CX.drawImage=blit}
    const sk=SK[execute?'w_execute':'w_rend'];
    // 首次绘制及换招记录文字和图标。静态键重复出现时读取实际送屏的缓存。
    const tile=khPilotHudTiles.get(b);
    if(tile){assert.ok(tiles.includes(tile.cv),'战士技能缓存未绘制');assert.equal(tile.label,sk.n);assert.equal(tile.pic,sk.ic)}
    else assert.ok(seen.includes(sk.n)&&seen.includes(sk.ic),seen.join());
    assert.equal(seen.find(s=>s.startsWith('免费 ')),left?'免费 '+left:undefined);
    assert.equal(seen.find(s=>/^\+\d+%$/.test(s)),bonus?'+'+bonus+'%':undefined);
    assert.equal(G.bar[slot],'w_rend');
  }
  t.hp=3e7;wheel(false);
  // 三段加成读战士分段表，调数以后这里不用跟着改。
  const [low,mid,top]=KH_WAR_PHASE[2].execute;
  t.hp--;wheel(true,0,low);
  t.hp=2e7-1;wheel(true,0,mid);
  t.hp=1e7-1;wheel(true,0,top);
  t.kind='mob';wheel(true);t.kind='boss';
  p.target=0;wheel(false);
  t.hp=t.hpMax;p.target=t.id;
  G.rnd=()=>.01;
  for(let i=0;i<3;i++)khWarHit(G,p,t,100,true,{melee:1});
  p.res=0;p.gcd=.5;wheel(true,8);
  t.hp=1e7-1;wheel(true,8,top);t.hp=t.hpMax;
  assert.equal(stCollect(G,p,'me').find(x=>x.n==='猝死')?.t,8);
  G.t+=7.5;wheel(true,1);
  G.t+=.5;wheel(false);
  G.t+=.1;p.gcd=0;p.res=100;G.rnd=()=>.99;
  khWarHit(G,p,t,100,true,{melee:1});
  khWarStrike(G,p,'w_tear',t,1);
  const effects=stCollect(G,t,'tg');
  const deep=effects.find(q=>q.n==='重伤'),tear=effects.find(q=>q.n==='撕裂');
  assert.ok(deep?.st>0&&deep.st<=3&&tear?.t===15&&deep.ic!==tear.ic);
  assert.ok(ICO.has(deep.ic)&&ICO.has(tear.ic));
  tal2Events(G);
  assert.ok(FX.texts.some(f=>f.s.includes('免费斩杀')));
  assert.equal(rs(p).warCut.execute,false);
  assert.equal(rs(p).warCut.pin[3],t.id);
  const layer=canvas(LW,LH),ctx=layer.getContext('2d');
  CAM.x=t.x;CAM.y=t.y;VIEW.z=.91;
  function trace(){
    ctx.clearRect(0,0,LW,LH);khWarCutDraw(ctx,G,0);
    return ctx.getImageData(0,0,LW,LH).data;
  }
  G.t+=.14;assert.ok(trace().some(x=>x>0));
  for(const enabled of [false,true]){
    G.ev=[];FX.shake=0;FX.impact=enabled;
    G.ev.push({k:'t2',e:'warexec',u:p.id,t:t.id,x:t.x,y:t.y,fx:p.x,fy:p.y,rage:50,crit:true});
    tal2Events(G);
    assert.equal(FX.shake>0,enabled);
    const stamp=G.t;
    G.t=stamp+.11;const first=trace();
    G.t=stamp+.15;const second=trace();
    assert.ok(first.some(x=>x>0));
    assert.equal(first.every((v,i)=>v===second[i]),enabled);
    assert.equal(G.t,stamp+.15);
    G.t=stamp+.45;assert.ok(!trace().some(x=>x>0));
  }
  // 血线斩杀走真实技能入口，仍按原裂锋槽位，动作和命中轨迹均切换为斩杀。
  FX.impact=true;G.ev.length=0;p.crit=1;p.gcd=0;p.res=90;t.hp=1e7;
  assert.equal(castSk(G,p,'w_rend',true),'ok');
  drainEvents(G);
  assert.equal(p.act,'atk');assert.equal(rs(p).gesture.skill,'w_execute');
  G.t+=.11;const contact=khSkillPose(G,p,rs(p),0).p;
  G.t+=.04;assert.equal(khSkillPose(G,p,rs(p),0).p,contact);G.t-=.15;
  assert.equal(rs(p).warCut.execute,true);assert.equal(rs(p).warCut.crit,true);
  G.t+=.18;NOW+=.18;render(G,.5);wheel(true,0,top);
  assert.ok(KH_SWING.has('w_execute')&&khPoseHeavy.has('w_execute'));
}
const f=process.argv[2]||'index.html';
const raw=readFileSync(f,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(raw.replace('/* party05-end */',()=>';('+check.toString()+')();'),{filename:f}).runInNewContext(env,{timeout:30000});
console.log('通过 · 战士轮盘 30% 变招边界、猝死免费倒计时、双流血图标和斩杀暴击顿挫降噪');

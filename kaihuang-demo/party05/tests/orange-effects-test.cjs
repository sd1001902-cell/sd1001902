'use strict';
// node tests/orange-effects-test.cjs index.html [橙装战斗特效预览.png]
const {readFileSync,writeFileSync}=require('node:fs'),{Script}=require('node:vm');
const assert=require('node:assert/strict'),{createCanvas,Path2D}=require('@napi-rs/canvas');
function exercise(){
  initGlow();SAVE.set.impact=1;SCREEN='play';SND_ON=false;
  const out=canvas(1560,1800),ctx=out.getContext('2d');
  ctx.fillStyle='#141724';ctx.fillRect(0,0,out.width,out.height);
  const all=[
    ['warrior','战士',['turtle',.25],['axe',.25],['wave',.21,7]],
    ['paladin','圣骑士',['oath',.31],['sun',.30],['guard',.25,1]],
    ['hunter','猎人',['feather',.19,3],['cubcall',.29,3],['swamp',.43]],
    ['rogue','刺客',['shadow',.29],['egg',.37],['clone',.09]],
    ['priest','牧师',['lotus',.3],['lotusShield',.32],['lamp',.3]],
    ['mage','法师',['phoenix',.38],['spike',.265],['dragon',.25,1]]
  ];
  let total=0;
  for(const [i,[cls,name,...specs]] of all.entries())for(const [j,[kind,age,pts]] of specs.entries()){
    CH=newChar('seal','human',cls,'预览');CH.lv=40;lvLearn(CH);
    for(const part of KH_WEAVE_PARTS.filter(Boolean))CH.eq[part]='set3_'+cls+'_'+part;
    const item=ITEM[khOrangeId(cls,j)];CH.eq[item.slot]=item.id;
    G=baseG('field',3521,{});
    const p=mkHero(G,charStats(CH),-112,15,true),b=mkMob(G,'bibi',40,108,15);
    b.combat=true;p.target=b.id;p.face=0;G.boss=b;
    fxReset();VIEW.z=1;CAM.x=CAM.y=CAM.sx=CAM.sy=0;G.t=7;
    p.flags.khOrange=cls+j;p.flags.khOrT=1;
    const s=khOrState(p);
    if(kind==='guard')s.guard={until:15,next:7.6,tid:b.id};
    if(kind==='cubcall'){s.list=[15,16,17];p.pet={x:20,y:15,face:0}}
    if(kind==='swamp')s.list=[{x:b.x,y:b.y,until:13}];
    if(kind==='clone')s.until=13;
    const self=cls==='paladin'||kind==='clone',aim=self?p:kind==='cubcall'?p.pet:b;
    G.ev.length=0;
    khOrPulse(G,p,aim,kind,pts,{fx:p.x,fy:p.y,ids:[b.id]});
    assert.equal(G.ev[0].kind,kind);metaEvents();G.ev.length=0;
    G.t+=age;
    const cv=canvas(512,288),c=cv.getContext('2d');
    const draw=c.drawImage.bind(c);let calls=0;
    c.drawImage=(im,...args)=>{calls++;draw(im,...args)};
    const frozen=JSON.stringify(s);
    G.rnd=()=>{throw Error('特效消耗战斗随机数')};
    for(const low of [false,true]){
      FX.low=low;G.zones=[];
      c.save();
      const sky=c.createLinearGradient(0,0,0,288);
      sky.addColorStop(0,'#222638');sky.addColorStop(.66,'#323445');sky.addColorStop(1,'#222638');
      c.fillStyle=sky;c.fillRect(0,0,512,288);
      const x=self?269:kind==='cubcall'?182:110;
      c.translate(x,191);c.scale(self?1.72:1.28,self?1.72:1.28);c.translate(-LW/2-p.x,-LH/2-p.y);
      khOrCanvas.back(c,G,1);
      drawUnit(c,G,p,1,G.t,.01);
      if(!self&&kind!=='cubcall')drawUnit(c,G,b,1,G.t,.01);
      calls=0;khOrCanvas.front(c,G,1);
      assert.ok(calls>0,kind+' 前景缺少特效，低画质 '+low);
      c.restore();
      if(!low){
        ctx.drawImage(cv,j*520,i*300);ctx.fillStyle='#e9d7b5';ctx.font='bold 22px "Noto Sans CJK SC",sans-serif';ctx.textAlign='center';
        ctx.fillText(name+'  ·  '+item.n+'    '+(kind==='spike'?'巨型冰刺':KH_OR_NAME[s.key]),j*520+256,i*300+260);
      }
      for(const danger of ['zone','cast']){
        G.zones=danger==='zone'?[{}]:[];b.bc=danger==='cast'?{}:null;
        calls=0;khOrCanvas.back(c,G,1);assert.ok(calls>0,kind+' 预警下缺少特效');
        calls=0;khOrCanvas.front(c,G,1);assert.equal(calls,0,kind+' 遮挡预警');
      }
      b.bc=null;total++;
    }
    assert.equal(JSON.stringify(s),frozen,kind+' 绘制篡改了战斗状态');
    G.zones=[];G.t+=1.21;
    khOrCanvas.back(c,G,1);calls=0;khOrCanvas.front(c,G,1);assert.equal(calls,0,kind+' 动画超时残留');
    khOrCanvas.pulse(G,{u:p.id,key:s.key,kind,x:b.x,y:b.y,fx:p.x,fy:p.y});G.t+=age;
    p.khOr=null;calls=0;khOrCanvas.back(c,G,1);khOrCanvas.front(c,G,1);assert.equal(calls,0,kind+' 重置后残留');
  }
  assert.equal(total,36);
  console.log('通过 · 18 件天赋橙装，标准与低画质、施法与地面预警、超时清理、重置和内核状态隔离');
  return out
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
const env={canvas:createCanvas,assert,console,Path2D,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}}};
new Script(js.replace('/* party05-end */',()=> 'globalThis.orangeTest='+exercise.toString()+';')+'\nglobalThis.sheet=orangeTest();',{filename:file}).runInNewContext(env,{timeout:30000});
if(process.argv[3])writeFileSync(process.argv[3],env.sheet.toBuffer('image/png'));

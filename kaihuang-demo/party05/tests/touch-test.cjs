'use strict';
// node tests/touch-test.cjs [index.html]。不接触真实页面或存档，在 05 版 VM 中派发指针、旋转和捕获事件。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function target(){
  const listeners=new Map();
  return {
    addEventListener(k,fn){if(!listeners.has(k))listeners.set(k,[]);listeners.get(k).push(fn)},
    emit(k,e={}){for(const fn of listeners.get(k)||[])fn(e)}
  }
}
const capture=new Set();
const canvas={...target(),getContext(){return {}},remove(){},style:{setProperty(){}},
  hasPointerCapture:id=>capture.has(id),setPointerCapture:id=>capture.add(id),
  releasePointerCapture(id){if(capture.delete(id))this.emit('lostpointercapture',{pointerId:id})}};
const document={head:{insertAdjacentHTML(){}},...target(),querySelector:()=>canvas,querySelectorAll:()=>[],createElement:()=>canvas};
const window={...target(),innerWidth:568,innerHeight:320,devicePixelRatio:2};
let seed=151;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const env={window,document,Math:math,Date:class extends Date{static now(){return 1788015100000}},
  performance:{now:()=>42},getComputedStyle:()=>({}),requestAnimationFrame(){},setInterval(){},
  clearTimeout(){},setTimeout(fn){fn();return 1},verify:assert.ok,eq:assert.equal};
function run(){
  const nil=()=>{};
  loadGame=khAudioBoot=initGlow=bakeVignette=buildTitle=csInit=kcInit=sndInit=sfx=nil;
  SAVE={chars:[],set:{snd:0,khBasic:0},cur:0};boot();
  const errors=[];let passed=0;
  function viewport(width,height){
    window.innerWidth=width;window.innerHeight=height;window.emit('resize')
  }
  function point(kind,id,pos){
    const scale=CSSH/LH;
    const clientX=ROT?window.innerWidth-pos.y*scale:pos.x*scale;
    const clientY=ROT?pos.x*scale:pos.y*scale;
    CV.emit('pointer'+kind,{pointerId:id,pointerType:'touch',clientX,clientY,preventDefault(){}});
    if(kind==='up'||kind==='cancel')CV.releasePointerCapture(id)
  }
  function push(id){
    point('down',id,HUD.joy);
    point('move',id,{x:HUD.joy.x+54,y:HUD.joy.y});
    verify(JOY.on&&JOY.id===id&&G.input.mx>.99&&CV.hasPointerCapture(id),'摇杆未正常启动')
  }
  function step(){applyInput(G,G.player,G.input);unitUpdate(G,G.player,TICK)}
  function check(w,h,name,fn){
    try{
      khReleaseControls();viewport(w,h);
      CH=newChar('seal','human','mage','试镜');CH.lv=LV_CAP;
      CH.bar[0]='m_bolt';CH.bar[1]='m_ice';CH.bar[2]='m_pyro';
      G=fieldSample(charStats(CH),CH.fac,342);G.bar=CH.bar;
      khBeginControls();khMountSync(G,CH);SCREEN='play';PAUSED=false;hudLayout();
      const p=G.player,m=G.units.find(u=>u.team===1);
      CAM.x=p.x;CAM.y=p.y;CAM.sx=CAM.sy=0;VIEW.z=1;
      for(const u of G.units)if(u.team===1)u.x=p.x+3000;
      m.x=p.x+130;m.y=p.y;p.target=m.id;G.ev.length=0;
      fn(G.input,p,m);passed++
    }catch(e){errors.push(w+'×'+h+' '+name+' · '+e.message)}
  }
  for(const [w,h] of [[568,320],[844,390],[390,844]]){
    const test=(name,fn)=>check(w,h,name,fn);
    test('摇杆与第二指瞬发技能各自响应',(i,p)=>{
      push(10);point('down',11,HUD.btn[1]);eq(i.press.length,1);eq(i.press[0],1);
      point('cancel',11,HUD.btn[1]);verify(!PT.has(11)&&JOY.id===10&&i.mx>.99);
      step();step();
      eq(G.ev.filter(e=>e.k==='sk'&&e.u===p.id&&e.id==='m_ice').length,1);
      point('up',10,HUD.joy);verify(!JOY.on&&!PT.size&&!i.mx&&!i.my)
    });
    test('移动时点弧顶爆发，冷却不重放也不抢摇杆',(i,p,m)=>{
      const id=p.sk[SK_SLOTS];eq(id,khBurstId(CH));eq(SK[id].n,'十日并出');
      for(const b of HUD.btn)verify(Math.hypot(b.x-HUD.buff.x,b.y-HUD.buff.y)>=b.r+HUD.buff.r+10);
      m.combat=true;push(12);point('down',13,HUD.buff);point('up',13,HUD.buff);
      verify(JOY.on&&i.mx>.99);eq(i.press.length,1);eq(i.press[0],SK_SLOTS);
      step();verify(khBurstLeft(G)>0 && p.cds[id]>0);
      verify(stCollect(G,p,'me').some(v=>v.k==='burst:'+id && v.t>0));
      point('down',14,HUD.buff);point('up',14,HUD.buff);eq(i.press.length,0);
      point('up',12,HUD.joy);verify(!JOY.on&&!PT.size);
      eq(G.ev.filter(e=>e.k==='khBurst').length,1);
    });
    test('按 8 不打断炎爆，与触摸同拍只执行一次',(i,p,m)=>{
      m.combat=true;point('down',15,HUD.btn[2]);point('up',15,HUD.btn[2]);step();
      const cast=p.cast;eq(cast?.id,'m_pyro');
      window.emit('keydown',{key:'8'});window.emit('keydown',{key:'8',repeat:true});
      eq(i.press.length,1);eq(i.press[0],SK_SLOTS);
      point('down',16,HUD.buff);point('up',16,HUD.buff);eq(i.press.length,1);
      window.emit('keyup',{key:'8'});step();eq(p.cast,cast);
      eq(G.ev.filter(e=>e.k==='khBurst').length,1);
    });
    test('爆发与被动说明、三系预览和七个自由格互相独立',()=>{
      const before=JSON.stringify(CH.bar),id=khBurstId(CH);
      SKP.owner=CH.id;SKP.sel={k:'buff'};
      const html=skPageHtml(charStats(CH));
      eq((html.match(/data-slot=/g)||[]).length,SK_SLOTS);
      verify(html.includes(SK[id].d)&&html.includes('被动 · '+SK[CLS[CH.cls].buff].n));
      verify(!skpPut(0,id)&&!skpPut(0,CLS[CH.cls].buff));
      for(let ti=0;ti<3;ti++){
        const want=SK[khBurstId(CH,ti)];verify(khBurstPreview(ti).includes(want.d));
      }
      eq(khBurstId(CH),id);eq(JSON.stringify(CH.bar),before);
    });
    test('第二指误触不抢占已活动的摇杆',i=>{
      push(20);const second={x:HUD.joy.x+100,y:HUD.joy.y-30};
      point('down',21,second);point('move',20,{x:HUD.joy.x+54,y:HUD.joy.y-65});
      verify(JOY.id===20&&i.my<-.6,'原指上推失效');
      point('cancel',21,second);verify(JOY.on&&i.my<-.6);
      point('up',20,HUD.joy);verify(!PT.size&&!i.mx&&!i.my)
    });
    test('另一指仍可点击左侧敌人选中目标',(i,p,m)=>{
      push(25);p.target=0;m.x=p.x-100;
      const [x,y]=W2S(m.x,m.y);point('down',26,{x,y});eq(i.target,m.id);
      verify(JOY.on&&JOY.id===25);point('up',26,{x,y});verify(i.mx>.99)
    });
    test('拖出屏幕和系统取消后旧指不能继续控制',i=>{
      push(30);point('move',30,{x:-60,y:HUD.joy.y});verify(i.mx<-.99);
      point('cancel',30,HUD.joy);point('move',30,HUD.joy);
      verify(!JOY.on&&!PT.size&&!i.mx&&!i.my);
      push(31);CV.releasePointerCapture(31);verify(!PT.size&&!JOY.on&&!i.mx&&!i.my)
    });
    test('轻微尺寸变化不打断触控',i=>{
      push(40);viewport(w,h-12);verify(JOY.on&&i.mx>.99&&PT.has(40));
      point('down',41,HUD.btn[1]);eq(i.press[0],1)
    });
    test('旋转只结束物理触点，技能、读条和目标仍保留',(i,p,m)=>{
      point('down',49,HUD.btn[2]);point('up',49,HUD.btn[2]);step();
      const cast=p.cast;eq(cast?.id,'m_pyro');
      const queued=p.queue={id:'m_bolt',t:.6};
      window.emit('keydown',{key:'a'});push(50);point('down',51,HUD.btn[1]);eq(i.press.length,1);
      viewport(h,w);
      verify(!JOY.on&&!i.mx&&!i.my&&!PT.size&&!CV.hasPointerCapture(50),'旋转后触点残留');
      verify(KEYS.a&&p.cast===cast&&p.queue===queued&&p.target===m.id,'误清键盘或战斗状态');
      eq(i.press.length,1);eq(i.press[0],1);
      point('move',50,{x:0,y:30});point('up',51,HUD.btn[1]);verify(!i.mx&&!i.my);
      point('down',52,HUD.btn[0]);eq(i.press.length,2);eq(i.press[1],0);
      window.emit('keyup',{key:'a'})
    })
  }
  return {errors,passed}
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=> 'globalThis.runTouch='+run.toString()+';'),env,{filename:file,timeout:30000});
const {passed,errors}=vm.runInNewContext('runTouch()',env,{timeout:30000});
console.log(file,'touch',passed,'passed',errors.length,'failed');
for(const error of errors)console.error(error);
if(errors.length)process.exitCode=1;

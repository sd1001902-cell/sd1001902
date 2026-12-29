'use strict';
// node tests/aim-drag-test.cjs [index.html]。按住技能键往外拖选怪，以及怪物头顶小血条的排位。只用内存里的临时角色。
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
    CV.emit('pointer'+kind,{type:'pointer'+kind,pointerId:id,pointerType:'touch',clientX,clientY,preventDefault(){}});
    if(kind==='up'||kind==='cancel')CV.releasePointerCapture(id)
  }
  const near=(b,dx,dy)=>({x:b.x+dx,y:b.y+dy}),step=()=>{applyInput(G,G.player,G.input);unitUpdate(G,G.player,TICK)};
  // 摆三只在打的：右、右上、左下，另有一只没开打的站在正下方
  function check(w,h,name,fn){
    try{
      khReleaseControls();viewport(w,h);SAVE.set.khAim=1;
      CH=newChar('seal','human','mage','试拖');CH.lv=LV_CAP;
      CH.bar[0]='m_bolt';CH.bar[1]='m_ice';CH.bar[2]='m_freeze';
      G=fieldSample(charStats(CH),CH.fac,342,false,true);G.units=G.units.filter((u,n,L)=>u.team!==1||L.filter(v=>v.team===1&&v.kind!=='boss').indexOf(u)>=0&&L.filter(v=>v.team===1&&v.kind!=='boss').indexOf(u)<4);delete G.ql;G.bar=CH.bar;
      khBeginControls();khMountSync(G,CH);SCREEN='play';PAUSED=false;hudLayout();NOW=100;
      const p=G.player,es=G.units.filter(u=>u.team===1);eq(es.length,4);
      CAM.x=p.x;CAM.y=p.y;CAM.sx=CAM.sy=0;VIEW.z=1;
      for(const u of G.units)if(u.team===1)u.x=u.px=p.x+3000;
      const put=(u,x,y,c)=>{u.x=u.px=p.x+x;u.y=u.py=p.y+y;u.combat=c;u.reset=0;u.hp=u.hpMax};
      put(es[0],110,20,true);put(es[1],120,-110,true);put(es[2],-120,70,true);put(es[3],0,90,false);
      p.target=es[0].id;G.ev.length=0;
      fn(G.input,p,es);passed++
    }catch(e){errors.push(w+'×'+h+' '+name+' · '+e.message)}
  }
  // 按住、拖出去、停一会儿，返回高亮的那只
  function drag(id,b,dx,dy,hold=.3){
    point('down',id,b);verify(khAim,'没进入拖选');khAimTick(G);
    for(const k of [.4,.7,1]){NOW+=.03;point('move',id,near(b,dx*k,dy*k));khAimTick(G)}
    NOW+=hold;khAimTick(G);return khAim&&khAim.pick;
  }
  for(const [w,h] of [[568,320],[844,390],[390,844],[1180,820]]){
    const test=(name,fn)=>check(w,h,name,fn),k=()=>khAimK();
    test('附近只有一只时按下立刻放',(i,p,es)=>{
      es[1].x=es[2].x=p.x+3000;point('down',1,HUD.btn[0]);eq(i.press.length,1);verify(!khAim);point('up',1,HUD.btn[0]);eq(i.press.length,1)
    });
    test('怪多时轻点抬手才放，目标不变',(i,p,es)=>{
      point('down',1,HUD.btn[0]);eq(i.press.length,0);verify(khAim);NOW+=.08;point('up',1,near(HUD.btn[0],3,2));
      eq(i.press.length,1);eq(i.press[0],0);eq(i.target,0);step();eq(p.target,es[0].id);verify(!khAim&&!PT.size&&!i.hold[0])
    });
    test('往哪边拖就换到哪边那只，松手对它出招',(i,p,es)=>{
      eq(drag(1,HUD.btn[1],0,-40*k()),es[1].id);eq(i.press.length,0);point('up',1,near(HUD.btn[1],0,-40*k()));
      eq(i.target,es[1].id);eq(i.press[0],1);step();eq(p.target,es[1].id);
      eq(G.ev.filter(e=>e.k==='sk'&&e.u===p.id&&e.id==='m_ice').length,1,'没有出招');
      eq(drag(2,HUD.btn[0],-38*k(),34*k()),es[2].id);point('up',2,near(HUD.btn[0],-38*k(),34*k()));step();eq(p.target,es[2].id)
    });
    test('拖回键上松手就取消',(i,p,es)=>{
      drag(1,HUD.btn[0],0,-40*k());point('move',1,near(HUD.btn[0],2,1));khAimTick(G);eq(khAim.pick,0);
      point('up',1,near(HUD.btn[0],2,1));eq(i.press.length,0);eq(i.target,0);eq(p.target,es[0].id);verify(!khAim)
    });
    test('快手滑出去一点仍算轻点',(i,p,es)=>{
      point('down',1,HUD.btn[0]);NOW+=.05;point('move',1,near(HUD.btn[0],0,-20*k()));khAimTick(G);NOW+=.04;point('up',1,near(HUD.btn[0],0,-20*k()));
      eq(i.press.length,1);eq(i.target,0)
    });
    test('换目标键拖着只换人，轻点照旧轮换',(i,p,es)=>{
      eq(drag(1,HUD.cyc,0,-40*k()),es[1].id);point('up',1,near(HUD.cyc,0,-40*k()));eq(i.target,es[1].id);eq(i.press.length,0);eq(i.cycle,0);
      step();eq(p.target,es[1].id);point('down',2,HUD.cyc);NOW+=.06;point('up',2,HUD.cyc);eq(i.cycle,1);eq(i.press.length,0)
    });
    test('左手推着摇杆，右手照样拖',(i,p,es)=>{
      point('down',7,HUD.joy);point('move',7,near(HUD.joy,54,0));verify(JOY.on&&i.mx>.99);
      eq(drag(1,HUD.btn[0],0,-40*k()),es[1].id);verify(JOY.on&&i.mx>.99,'拖的时候人停了');point('up',1,near(HUD.btn[0],0,-40*k()));
      eq(i.target,es[1].id);verify(JOY.on);point('up',7,HUD.joy);verify(!JOY.on&&!PT.size)
    });
    test('第二根手指按别的键不会被拖选吞掉',(i,p,es)=>{
      drag(1,HUD.btn[0],0,-40*k());point('down',2,HUD.btn[1]);eq(i.press.length,1);eq(i.press[0],1);point('up',2,HUD.btn[1]);
      verify(khAim&&khAim.id===1);point('up',1,near(HUD.btn[0],0,-40*k()));eq(i.press.length,2);eq(i.press[1],0)
    });
    test('系统取消、锁屏和暂停都不出招',(i,p,es)=>{
      drag(1,HUD.btn[0],0,-40*k());point('cancel',1,HUD.btn[0]);eq(i.press.length,0);eq(i.target,0);verify(!khAim);
      drag(2,HUD.btn[0],0,-40*k());khReleaseControls();verify(!khAim);point('up',2,HUD.btn[0]);eq(i.press.length,0);eq(i.target,0);
      drag(3,HUD.btn[0],0,-40*k());PAUSED=true;khAimTick(G);verify(!khAim);PAUSED=false
    });
    test('打着的时候不选没开打的',(i,p,es)=>{
      eq(khAimFoes(G).length,3);for(let a=0;a<12;a++){const id=drag(20+a,HUD.btn[0],Math.cos(a*TAU/12)*40*k(),Math.sin(a*TAU/12)*40*k());verify(id!==es[3].id,'选到没开打的');point('cancel',20+a,HUD.btn[0])}
      for(const u of es)u.combat=false;eq(khAimFoes(G).length,4,'都没开打时应当全能选')
    });
    test('只打自己的技能和关掉开关以后都是按下就放',(i,p,es)=>{
      eq(khAimSkill(G,2),null);point('down',1,HUD.btn[2]);eq(i.press.length,1);verify(!khAim);point('up',1,HUD.btn[2]);
      SAVE.set.khAim=0;point('down',2,HUD.btn[0]);eq(i.press.length,2);verify(!khAim);point('up',2,HUD.btn[0]);SAVE.set.khAim=1
    });
    test('叠在一起的怪会摊开，每只都拖得到',(i,p,es)=>{
      for(const [n,u] of es.entries()){u.combat=true;u.x=u.px=p.x+100+n;u.y=u.py=p.y-30+n}
      point('down',1,HUD.btn[0]);for(let n=0;n<30;n++)khAimTick(G);
      const L=khAim.list;let low=1e9;for(const a of L)for(const b of L)if(a!==b)low=Math.min(low,Math.hypot(a.X-b.X,a.Y-b.Y));
      verify(low>KH_AIM.gap*Math.max(.8,k())*.85,'没摊开 '+low);point('cancel',1,HUD.btn[0]);
      const got=new Set();for(let a=0;a<24;a++){got.add(drag(40+a,HUD.btn[0],Math.cos(a*TAU/24)*42*k(),Math.sin(a*TAU/24)*42*k(),.5));point('cancel',40+a,HUD.btn[0])}
      for(const u of es)if(u.id!==p.target)verify(got.has(u.id),'拖不到 '+u.name)
    });
    test('起点那只死了光标不跳，选中的死了换旁边的',(i,p,es)=>{
      const id=drag(1,HUD.btn[0],0,-40*k()),x=khAim.ax,y=khAim.ay;es[0].alive=false;khAimTick(G);eq(khAim.pick,id);eq(khAim.ax,x);eq(khAim.ay,y);
      es[1].alive=false;khAimTick(G);eq(khAim.pick,es[2].id);point('cancel',1,HUD.btn[0])
    });
    test('够不着的看得出来',(i,p,es)=>{verify(khAimNear(G,0,es[1]));es[1].x=p.x+900;verify(!khAimNear(G,0,es[1]));verify(khAimNear(G,-1,es[1]))});
    test('怪物都有小血条，挤在一起也各占一行',(i,p,es)=>{
      const list=()=>G.units.map(u=>[u.y,1,u]);let out=khFoeBarLayout(G,list(),1,1);
      for(const u of es)verify(out.get(u.id),'没有血条 '+u.name);eq(out.has(p.id),false);
      for(const [n,u] of es.entries()){u.x=u.px=p.x+90+n*3;u.y=u.py=p.y-20}
      for(let n=0;n<60;n++)out=khFoeBarLayout(G,list(),1,1);
      const q=es.map(u=>out.get(u.id));for(const a of q)for(const b of q)if(a!==b&&Math.abs(a.x-b.x)<(a.w+b.w)/2)verify(Math.abs(a.top-b.top)>6.5,'血条叠了 '+Math.abs(a.top-b.top));
      // 互相穿过时行号不变，不来回跳
      const rows=q.map(a=>a.s.row);for(let n=0;n<40;n++){for(const [j,u] of es.entries())u.x=u.px=p.x+90+j*3+Math.sin(n/3+j)*6;out=khFoeBarLayout(G,list(),1,1)}
      eq(JSON.stringify(es.map(u=>out.get(u.id).s.row)),JSON.stringify(rows),'穿过时血条来回跳');
      es[0].alive=false;es[1].def={...es[1].def,sunk:1};es[2].x=es[2].px=p.x+4000;out=khFoeBarLayout(G,list(),1,1);
      verify(!out.has(es[0].id)&&!out.has(es[1].id)&&!out.has(es[2].id)&&out.has(es[3].id),'死了、钻地、屏幕外的还留着血条')
    });
  }
  return {errors,passed}
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=> 'globalThis.runAim='+run.toString()+';'),env,{filename:file,timeout:30000});
const {passed,errors}=vm.runInNewContext('runAim()',env,{timeout:30000});
console.log(file,'拖动选怪',passed,'项通过',errors.length,'项没过');
for(const error of errors)console.error(error);
if(errors.length)process.exitCode=1;

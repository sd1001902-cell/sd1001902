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
  const near=(b,dx,dy)=>({x:b.x+dx,y:b.y+dy}),step=()=>{const p=G.player,X=p.x,Y=p.y;applyInput(G,p,G.input);unitUpdate(G,p,TICK);p.x=p.px=X;p.y=p.py=Y};      // 样张地图小，人别被边界推走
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
  // 拇指离开键多少，准星才正好停在屏幕上的 (x, y)
  function thumb(b,x,y){
    const [sx,sy]=khAimSelf(G),u=khAimU(),[kx,ky]=khAimFit({x:b.x,y:b.y,u},x-sx,y-sy),ox=(x-sx)/kx,oy=(y-sy)/ky,r=Math.hypot(ox,oy)||1;
    const t=(-KH_AIM.k1+Math.sqrt(KH_AIM.k1**2+4*KH_AIM.k2*r))/2/KH_AIM.k2,l=(t+KH_AIM.dead)*u;return [ox/r*l,oy/r*l]
  }
  const body=u=>khAimFoes(G).find(q=>q.u===u);
  // 按住、拖出去、停一会儿，返回亮的那只
  function drag(id,b,dx,dy,hold=.3){
    point('down',id,b);verify(khAim,'没进入拖选');khAimTick(G);
    for(const k of [.4,.7,1]){NOW+=.03;point('move',id,near(b,dx*k,dy*k));khAimTick(G)}
    for(let n=0;n<12;n++){NOW+=hold/12;khAimTick(G)}return khAim&&khAim.pick;
  }
  // 把准星拖到这只怪身上
  const onto=(id,b,u,hold)=>{const q=body(u),v=thumb(b,q.x,q.y);return [drag(id,b,v[0],v[1],hold),near(b,v[0],v[1])]};
  for(const [w,h] of [[568,320],[844,390],[390,844],[1180,820]]){
    const test=(name,fn)=>check(w,h,name,fn),U=()=>khAimU();
    test('眼前只有一只时按下立刻放',(i,p,es)=>{
      es[1].x=es[2].x=es[3].x=p.x+3000;point('down',1,HUD.btn[0]);eq(i.press.length,1);verify(!khAim);point('up',1,HUD.btn[0]);eq(i.press.length,1)
    });
    test('怪多时轻点抬手才放，目标不变',(i,p,es)=>{
      point('down',1,HUD.btn[0]);eq(i.press.length,0);verify(khAim);NOW+=.08;point('up',1,near(HUD.btn[0],3,2));
      eq(i.press.length,1);eq(i.press[0],0);eq(i.target,0);step();eq(p.target,es[0].id);verify(!khAim&&!PT.size&&!i.hold[0])
    });
    test('准星从自己身上出来，方向和拇指一致',(i,p,es)=>{
      const [sx,sy]=khAimSelf(G);point('down',1,HUD.btn[0]);khAimTick(G);eq(khAim.pick,0);verify(Math.hypot(khAim.cx-sx,khAim.cy-sy)<.5,'没按在自己身上');
      point('move',1,near(HUD.btn[0],-30*U(),-22*U()));khAimTick(G,true);const dx=khAim.cx-sx,dy=khAim.cy-sy;
      verify(Math.abs(Math.atan2(dy,dx)-Math.atan2(-22,-30))<.01,'方向歪了');verify(Math.hypot(dx,dy)>1.6*Math.hypot(30,22),'准星走得太慢');point('cancel',1,HUD.btn[0])
    });
    test('准星压在哪只身上，松手就打哪只并锁住',(i,p,es)=>{
      let [id,at]=onto(1,HUD.btn[1],es[1]);eq(id,es[1].id);const q=body(es[1]);verify(Math.abs(khAim.cx-q.x)<=q.hw&&Math.abs(khAim.cy-q.y)<=q.hh,'准星不在它身上');
      eq(i.press.length,0,'还没松手就放了');point('up',1,at);eq(i.target,es[1].id);eq(i.press[0],1);step();eq(p.target,es[1].id);
      eq(G.ev.filter(e=>e.k==='sk'&&e.u===p.id&&e.id==='m_ice').length,1,'没有出招');
      [id,at]=onto(2,HUD.btn[0],es[2]);eq(id,es[2].id);point('up',2,at);step();eq(p.target,es[2].id)
    });
    test('没压在谁身上，打离准星最近的',(i,p,es)=>{
      const q=body(es[1]),v=thumb(HUD.btn[0],q.x+(p.x>es[1].x?-1:1)*(q.hw+16),q.y-6);eq(drag(1,HUD.btn[0],v[0],v[1]),es[1].id);point('cancel',1,HUD.btn[0])
    });
    test('手指直接拖到怪身上松手也认',(i,p,es)=>{
      const b=HUD.btn[0],q=body(es[2]);eq(drag(1,b,q.x-b.x,q.y-b.y),es[2].id);verify(khAim.finger&&Math.hypot(khAim.cx-q.x,khAim.cy-q.y)<1.5,'准星没跟着手指');
      point('up',1,{x:q.x,y:q.y});eq(i.target,es[2].id);eq(i.press.length,1)
    });
    test('拖回键上松手就取消',(i,p,es)=>{
      onto(1,HUD.btn[0],es[1]);point('move',1,near(HUD.btn[0],2,1));khAimTick(G);eq(khAim.pick,0);
      point('up',1,near(HUD.btn[0],2,1));eq(i.press.length,0);eq(i.target,0);eq(p.target,es[0].id);verify(!khAim)
    });
    test('快手滑出去一点仍算轻点',(i,p,es)=>{
      point('down',1,HUD.btn[0]);NOW+=.05;point('move',1,near(HUD.btn[0],0,-19*U()));khAimTick(G);NOW+=.04;point('up',1,near(HUD.btn[0],0,-19*U()));
      eq(i.press.length,1);eq(i.target,0)
    });
    test('一甩就松手，按手指最后的位置算',(i,p,es)=>{
      const q=body(es[1]),v=thumb(HUD.btn[0],q.x,q.y);point('down',1,HUD.btn[0]);khAimTick(G);NOW+=.05;point('move',1,near(HUD.btn[0],v[0]*.3,v[1]*.3));khAimTick(G);
      NOW+=.1;point('move',1,near(HUD.btn[0],...v));point('up',1,near(HUD.btn[0],...v));eq(i.target,es[1].id);eq(i.press.length,1)
    });
    test('换目标键拖着只换人，轻点照旧轮换',(i,p,es)=>{
      const [id,at]=onto(1,HUD.cyc,es[1]);eq(id,es[1].id);point('up',1,at);eq(i.target,es[1].id);eq(i.press.length,0);eq(i.cycle,0);
      step();eq(p.target,es[1].id);point('down',2,HUD.cyc);NOW+=.06;point('up',2,HUD.cyc);eq(i.cycle,1);eq(i.press.length,0)
    });
    test('左手推着摇杆，右手照样拖',(i,p,es)=>{
      point('down',7,HUD.joy);point('move',7,near(HUD.joy,54,0));verify(JOY.on&&i.mx>.99);
      const [id,at]=onto(1,HUD.btn[0],es[1]);eq(id,es[1].id);verify(JOY.on&&i.mx>.99,'拖的时候人停了');point('up',1,at);
      eq(i.target,es[1].id);verify(JOY.on);point('up',7,HUD.joy);verify(!JOY.on&&!PT.size)
    });
    test('第二根手指按别的键不会被拖选吞掉',(i,p,es)=>{
      const [,at]=onto(1,HUD.btn[0],es[1]);point('down',2,HUD.btn[1]);eq(i.press.length,1);eq(i.press[0],1);point('up',2,HUD.btn[1]);
      verify(khAim&&khAim.id===1);point('up',1,at);eq(i.press.length,2);eq(i.press[1],0)
    });
    test('系统取消、锁屏和暂停都不出招',(i,p,es)=>{
      onto(1,HUD.btn[0],es[1]);point('cancel',1,HUD.btn[0]);eq(i.press.length,0);eq(i.target,0);verify(!khAim);
      onto(2,HUD.btn[0],es[1]);khReleaseControls();verify(!khAim);point('up',2,HUD.btn[0]);eq(i.press.length,0);eq(i.target,0);
      onto(3,HUD.btn[0],es[1]);PAUSED=true;khAimTick(G);verify(!khAim);PAUSED=false
    });
    test('没开打的要准星压在身上才选得到',(i,p,es)=>{
      eq(khAimFoes(G).length,4);const [id]=onto(1,HUD.btn[0],es[3]);eq(id,es[3].id);point('cancel',1,HUD.btn[0]);
      const q=body(es[3]),r=body(es[2]),v=thumb(HUD.btn[0],q.x+(r.x-q.x)*.42,q.y+(r.y-q.y)*.42);eq(drag(2,HUD.btn[0],v[0],v[1]),es[2].id,'两只中间偏向没开打的那只');point('cancel',2,HUD.btn[0]);
      es[3].x=p.x+700;eq(khAimFoes(G).length,3,'很远的闲怪也算进来了')
    });
    test('只打自己的技能和关掉开关以后都是按下就放',(i,p,es)=>{
      eq(khAimSkill(G,2),null);point('down',1,HUD.btn[2]);eq(i.press.length,1);verify(!khAim);point('up',1,HUD.btn[2]);
      SAVE.set.khAim=0;point('down',2,HUD.btn[0]);eq(i.press.length,2);verify(!khAim);point('up',2,HUD.btn[0]);SAVE.set.khAim=1
    });
    test('叠在一起的怪每只都拖得到',(i,p,es)=>{
      for(const [n,u] of es.entries()){u.combat=true;u.x=u.px=p.x+100+n*2;u.y=u.py=p.y-30+(n%2)*3}
      const got=new Set(),q=body(es[1]);
      for(let x=-30;x<=30;x+=4)for(let y=-24;y<=24;y+=6){const v=thumb(HUD.btn[0],q.x+x,q.y+y);got.add(drag(100+got.size,HUD.btn[0],v[0],v[1],.15));point('cancel',100+got.size,HUD.btn[0]);khAim=null;PT.clear()}
      for(const u of es)verify(got.has(u.id),'拖不到 '+u.name);
      point('down',1,HUD.btn[0]);for(let n=0;n<20;n++)khAimTick(G);for(const a of khAim.list)verify(Math.hypot(a.mx-a.x,a.my-a.y)<=18.01,'错开太远');point('cancel',1,HUD.btn[0])
    });
    test('手指停稳后怪挤来挤去也不乱换，走远了才换',(i,p,es)=>{
      for(const [n,u] of es.entries()){u.combat=true;u.x=u.px=p.x+100+n*9;u.y=u.py=p.y-30}
      const [id]=onto(1,HUD.btn[0],es[1],.3);for(let n=0;n<60;n++){NOW+=1/60;for(const [j,u] of es.entries())u.x=u.px=p.x+100+j*9+Math.sin(n/5+j*2)*7;khAimTick(G);eq(khAim.pick,id,'乱跳了')}
      G.byId[id].x+=160;khAimTick(G);verify(khAim.pick!==id,'走远了还抓着');point('cancel',1,HUD.btn[0])
    });
    test('抬手时拇指滚一下，认亮着的那只',(i,p,es)=>{
      const [id,at]=onto(1,HUD.btn[0],es[1]);eq(id,es[1].id);point('move',1,near(at,3*U(),2*U()));point('up',1,near(at,3*U(),2*U()));eq(i.target,es[1].id)
    });
    test('亮着的那只死了，换成准星旁边的',(i,p,es)=>{
      const [id]=onto(1,HUD.btn[0],es[1]);eq(id,es[1].id);es[1].alive=false;khAimTick(G);verify(khAim.pick&&khAim.pick!==id);point('cancel',1,HUD.btn[0])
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

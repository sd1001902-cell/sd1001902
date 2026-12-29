'use strict';
// node tests/mount-fit-test.cjs [index.html]   仅在独立内存环境里运行可信的本地构建。
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {Script}=require('node:vm');
const {createHash}=require('node:crypto');
const {createCanvas,Path2D}=require('@napi-rs/canvas');

function exercise(){
  initGlow();
  const frame=canvas(260,188),close=canvas(440,360),mounts=KH_MOUNT_IDS;
  const skills={warrior:'w_slash',paladin:'pl_strike',rogue:'r_exec',hunter:'h_rain',priest:'p_prayer',mage:'m_meteor'};
  check(mounts.length===15&&new Set(mounts).size===15&&mounts.includes('starstag')&&mounts.includes('jukun')&&mounts.includes('kunpeng'),'坐骑表缺项');
  const city=canvas(232,183);
  let pairs=0,actions=0,swims=0;
  function shot(id,L,label,pose={}){
    const o={world:true,t:1.2,s:1.36,anchor:{},...pose};
    const cv=o.s*(o.riderScale||1)>1.6?close:frame,c=cv.getContext('2d');
    c.clearRect(0,0,cv.width,cv.height);
    const footX=cv.width/2,footY=cv.height-(o.s>1.6?56:30);
    const ring=FIG.h.castRing;
    let up,center;
    if(o.cue?.k==='cast')FIG.h.castRing=function(fx,k,t,sw,seat){
      const m=c.getTransform();
      center=[m.a*seat.x+m.c*seat.y+m.e,m.b*seat.x+m.d*seat.y+m.f];
      return ring(fx,k,t,sw,seat);
    };
    try{up=khDrawRider(c,footX,footY,L,o,id)}finally{FIG.h.castRing=ring}
    if(o.cue?.k==='cast')check(center&&Math.hypot(center[0]-footX,center[1]-footY)<.01,label+' 骑乘施法偏离地面圆心');
    const {seatX,seatScale}=o.anchor,dir=o.dir??(Math.cos(o.a||0)>=0?1:-1);
    const seatHeight=up/o.s+FIG.mountLeg(L)*FIG_K*seatScale;
    check(up>0&&seatHeight>22&&seatHeight<54,label+' 鞍高异常 '+up+' / '+seatHeight);
    check(seatX*dir<0&&Math.abs(seatX)<15*o.s,label+' 横向鞍点异常 '+seatX);
    if(o.world)check(seatScale===(o.riderScale||1),label+' 上马改变人物比例 '+seatScale);
    else check(seatScale>.55&&seatScale<1,label+' 立绘比例异常 '+seatScale);
    const {a,b,c:skew,d,e,f}=c.getTransform();
    check(a===1&&!b&&!skew&&d===1&&!e&&!f,label+' 坐骑绘制后坐标系未恢复');
    return {up,seatX,seatScale,seatHeight,...pixels(cv,label)};
  }
  for(const [fac,F] of Object.entries(FAC))for(const [r,race] of F.races.entries())for(const cls of CLS_LIST){
    const ch=newChar(fac,race,cls,'骑姿试装');
    if(r){
      ch.lv=LV_CAP;
      for(const part of [...KH_WEAVE_PARTS.filter(Boolean),'weapon'])ch.eq[part]='set3_'+cls+'_'+part;
      if(r===2)ch.eq.weapon=KH_LEGEND[cls];
    }
    const before=JSON.stringify(ch),look=heroLook(ch),gear=JSON.stringify(look.G);
    const name=fac+'/'+race+'/'+cls;
    const images=new Set();
    for(const [i,id] of mounts.entries()){
      const mark=name+'/'+id;
      const right=shot(id,look,mark,{dir:1}),left=shot(id,look,mark,{a:Math.PI});
      check(right.up===left.up&&right.seatX===-left.seatX&&right.seatScale===left.seatScale,mark+' 向左转身后鞍点偏移');
      check(right.hash!==left.hash&&Math.abs(left.x0+right.x1-frame.width+1)<3&&Math.abs(left.y0-right.y0)<3,mark+' 左右姿态轮廓不匹配');
      images.add(right.hash);pairs++;
      if(id==='jukun'){
        const phases=new Set(),cc=city.getContext('2d');
        for(let j=0;j<12;j++){
          cc.clearRect(0,0,232,183);
          khDrawRider(cc,116,165,look,{plaza:true,dir:1,t:j*TAU/12/2.55,s:1},id);
          phases.add(pixels(city,mark+' 主城游动 '+j).hash);
        }
        check(phases.size===12,mark+' 主城游动有重复帧');
        const low=FX.low;FX.low=true;
        const dive=shot(id,look,mark,{world:true,mv:1,t:2.0,s:2.7});
        FX.low=low;
        check(Math.abs(dive.seatHeight-right.seatHeight)>.1,mark+' 悬浮时骑手没有跟随');
        swims++;
      }else if(i!==((r*6+CLS_LIST.indexOf(cls))%13))continue;
      const moving={world:true,mv:1,walk:3.43,dir:r%2?-1:1};
      const npc=shot(id,look,mark,{...moving,passive:true});
      check(npc.seatScale===right.seatScale&&npc.seatX*moving.dir===right.seatX,mark+' 同体型队友与主角的骑姿比例或鞍点不一致');
      const zoom={...moving,s:2.7},run=shot(id,look,mark,zoom);
      const k=look.O.act,skill=skills[cls];
      check(skill&&['cast','slash','shoot'].includes(k),mark+' 动作信息缺失');
      const strike=shot(id,look,mark,{...zoom,cue:{skill,k,p:k==='cast'?.62:.5}});
      check(run.hash!==strike.hash&&run.up===strike.up&&run.seatX===strike.seatX,mark+' 骑乘技能静止或鞍点错位');
      if(cls==='warrior'){
        const buff=shot(id,look,mark,{...moving,riderScale:1.2});
        check(buff.seatX===npc.seatX&&Math.abs(buff.seatHeight-npc.seatHeight)<3,mark+' 战士强化改变了坐骑鞍位');
      }
      const idle=shot(id,look,mark,{world:false});
      check(idle.seatX===right.seatX&&Math.abs(idle.seatHeight-right.seatHeight)<3,mark+' 缓存帧鞍点偏移');
      check(shot(id,look,mark,{...moving,walk:6.21}).hash!==idle.hash,mark+' 步态无变化');
      actions++;
    }
    check(images.size===mounts.length,name+' 不同坐骑共用画面');
    check(JSON.stringify(ch)===before&&JSON.stringify(look.G)===gear,name+' 骑姿改动角色或装备');
  }
  // 同一队友同一时刻切换坐骑，靴边和持械姿势应随坐骑变化。复用缓存不能串色。
  function swap(id,trim,clearance){
    const c=frame.getContext('2d');
    c.clearRect(0,0,frame.width,frame.height);
    const pose={passive:true,t:2,s:1.45,dir:1,mv:0,ph:0,noShadow:true,riding:{id,trim,clearance}};
    check(khBrush4(c,130,146,look,pose),'未进入队友缓存');
    return pixels(frame,id).hash;
  }
  const look=mkLook('warrior','human','seal',2);
  const deer=swap('deer','#ffe3a0',1),boar=swap('boar','#e4bc7c',.25);
  check(deer!==boar&&deer===swap('deer','#ffe3a0',1),'同一帧换骑时队友仍用旧骑姿');
  check(pairs===540&&actions===72&&swims===36,'种族、职业或坐骑覆盖不全');
  return {pairs,actions,swims};
}

const file=process.argv[2]||join(__dirname,'..','index.html');
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'没有找到游戏程序');
let frames=0;
const forbid=()=>assert.fail('骑姿测试写入了本机存储');
const env={
  check:assert.ok,canvas:createCanvas,Path2D,
  window:{addEventListener(){}},setInterval(){},
  localStorage:{getItem(){return null},setItem:forbid,removeItem:forbid,clear:forbid},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
  pixels(cv,label){
    const w=cv.width,h=cv.height,data=cv.getContext('2d').getImageData(0,0,w,h).data;
    let x0=w,y0=h,x1=0,y1=0,count=0;
    for(let i=3;i<data.length;i+=4)if(data[i]>28){
      const j=i>>2,x=j%w,y=(j/w)|0;
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      count++;
    }
    assert.ok(count>420&&x0>0&&x1<w-1&&y0>0&&y1<h-1,label+' 未绘制或超出画布 '+[x0,y0,x1,y1]);
    frames++;
    return {x0,x1,y0,y1,hash:createHash('sha256').update(data).digest('hex')};
  }
};
const code=js.replace('/* party05-end */',()=> 'globalThis.testMounts='+exercise.toString()+';');
new Script(code+'\nglobalThis.result=testMounts();',{filename:file}).runInNewContext(env,{timeout:60000});
console.log('PASS '+env.result.pairs+' 组骑乘左右转向，'+env.result.swims+' 组主城游鲲与低特效，'+env.result.actions+' 组队友、变焦及技能对照，含同帧换骑缓存，共 '+frames+' 帧，无角色和存储写入');

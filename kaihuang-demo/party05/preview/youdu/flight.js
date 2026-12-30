'use strict';
// 仅独立试玩替换航线。沿用 05 的手感、滑翔翼、人物、降落判定提示、镜头和触控布局。
module.exports = function buildFlight(original) {
  const raw=original.replace(/\r\n/g,'\n');
  const section=(from,to)=>{
    const i=raw.indexOf(from),j=raw.indexOf(to,i);
    if(i<0||j<=i||i!==raw.lastIndexOf(from))throw Error('请复核 05 飞行片段 '+from);
    return raw.slice(i,j);
  };
  const parts={
    helpers:section(' const unit=n=>',' function targets('),
    lift:section('  p.px=p.x;p.py=p.y;p.target=', '  f.audio='),
    controls:section(' function announce()', ' function valid(')+section(' function touchDown()', ' function stop('),
    folding:section('  if(a.brake){','  const {mx,my}=g.input'),
    steering:section('  const {mx,my}=g.input','    const speed=Math.min(1,D/')+
      '    if(aim===a.aim&&D<4){p.x=aim.x;p.y=aim.y;a.vx=a.vy=0;a.auto=false}\n'+
      '    else {const k=1/Math.max(120,D);x=dx*k;y=dy*k}\n'+
      '  }\n  const speed=(held?385:315)*(.18+.82*soft(a.t/.72));\n'+
      section('  const k=1-Math.exp(-dt*','  p.x=clamp('),
    view:section(' function zoom()', ' function press(')
      .replace("c.fillStyle='#10243f64';","if(QGeo.free(p.x,p.y)){c.fillStyle='#10243f64';")
      .replace('if(z>.18){','}if(z>.18){'),
    overlay:section(' function overlay(', '   const info=')
      .replace('QPts[g.ridge.id].n','airZone(g)')+
      '   const info=hint(a,p,free);\n'+section('   label(info,',' return {cancel,')
  };
  parts.steering=parts.steering.replace('const aim=a.aim;', 'const aim=a.auto?QAir.guide(p,a.aim):a.aim;');
  const source=cableFlight.toString().replace(/\/\* 05:(\w+) \*\//g,(_,key)=>parts[key]);
  return 'const QAir=('+require('./airspace.cjs').toString()+')();\nconst Flight=('+source+')();\n';
};

function cableFlight(){
  /* 05:helpers */
  // 线路与原画同一投影。u,v 只用于定位，移动、落地、地图和手动输入仍走世界坐标。
  const point=(id,u,v,label,r)=>({id,x:u/.85,y:v/(.85*KY),label,r});
  const pass=point('s04',-1010,186,'山口索架',65);
  const wind=point('s04',-1160,-65,'上升气流',80);
  const upper=point('s13',-3180,-430,'接篮台',50);
  const lake=point('s10',0,42,'冰镜湖',50);
  const near=(p,q)=>Math.hypot((p.x-q.x)*.85,(p.y-q.y)*.85*KY)<q.r;
  function aimAt(goal){f.aim=goal;f.aims=[goal]}
  function start(){
    const g=G,p=g?.player;
    if(f||!g?.ridge||!p?.alive||QL.locked()||QGeo.district(p.x,p.y)||!QGeo.free(p.x,p.y))return false;
    QL.cancel();khReleaseControls();
    // 起飞按所在岛判断。走到台边仍能起飞，降落则另留四单位的净距。
    const down=QGeo.zone(p.x,p.y)==='s13';
    f={t:0,vx:0,vy:0,b:0,z:0,oldZ:0,dir:down?1:-1,steer:false,brake:null,
      auto:true,trail:[],warn:0,boundary:0,down,up:down,basket:down?.88:0};
    aimAt(down||near(p,pass)||p.x<pass.x?wind:pass);
    /* 05:lift */
    f.audio=airSound(14);
    return true;
  }
  /* 05:controls */
  function valid(x,y){
    if(!QAir.contains(x*.85,y*.85*KY,f.up))return false;
    if(G.npcs?.some(o=>Math.hypot(x-o.x,y-o.y)<36))return false;
    if(QGeo.zone(x,y)==='s13')return f.up&&QGeo.deck(x,y)&&QGeo.landing(x,y);
    return QGeo.free(x,y,false,4)&&QGeo.landing(x,y);
  }
  function stop(g){
    const p=g.player,q=g.ridge;
    p.face=f.dir>0?0:Math.PI;
    cancel();khReleaseControls();
    p.px=p.x;p.py=p.y;p.mx=p.my=0;
    for(const [o,dx,dy] of [[q.ally,-50,38],[p.pet,44,28]]){
      if(!o)continue;
      const at=QGeo.snap(p.x+dx,p.y+dy);
      o.x=o.px=at.x;o.y=o.py=at.y;
    }
    q.id=QGeo.zone(p.x,p.y);q.anchor=q.id;q.safe={x:p.x,y:p.y};
    CloudRun.arrived();
  }
  function follow(){
    if(!f||f.brake)return;
    f.auto=!f.auto;f.steer=false;f.warn=0;f.boundary=0;
    if(f.auto)khReleaseControls();
  }
  function press(p,e){
    if(dist(p,landBtn())<46)return touchDown();
    if(dist(p,guideBtn())<37)return follow();
    const m=HUD.map;
    if(p.x>=m.x-4&&p.x<=m.x+m.w+6&&p.y<m.y+m.h+9)return QL.panel('map');
    if(!JOY.on&&khJoyZone(p))startJoy(e.pointerId,p);
  }
  function tick(g,dt){
    const a=f,p=g.player;
    a.t+=dt;a.warn=Math.max(0,a.warn-dt);g.tick++;g.t+=dt;g.calm+=dt;QL.state.clock+=dt;
    p.px=p.x;p.py=p.y;a.oldZ=a.z;
    /* 05:folding */
    /* 05:steering */
    // 起飞时先抬到树梢上方。低空仍按原地形挡住树干、木桩和信筐。
    if(a.z<.45){
      const d=QGeo.move(p.x,p.y,a.vx*dt,a.vy*dt);
      a.vx=(d.x-p.x)/dt;a.vy=(d.y-p.y)/dt;
    }
    const blocked=QAir.travel(p,a,dt);
    a.boundary=blocked&&!a.auto?1.05:Math.max(0,a.boundary-dt);
    g.ridge.id=QGeo.zone(p.x,p.y);
    if(g.tick%2===0){
      a.trail.unshift({x:p.x,y:p.y,z:a.z});
      a.trail.length=Math.min(10,a.trail.length);
    }
    if(a.down){
      if(a.aim===wind&&(near(p,wind)||p.x>wind.x))aimAt(pass);
      if(a.aim===pass&&(near(p,pass)||p.x>pass.x))aimAt(lake);
    }else if(!a.up){
      if(a.aim===pass&&(near(p,pass)||p.x<pass.x))aimAt(wind);
      if(a.z>.5&&near(p,wind)){
        a.up=true;a.basket=.12;aimAt(upper);
      }
    }
    if(a.up)a.basket=unit(a.basket+(a.down?-1:1)*dt*.204);
    QL.quest?.air(a,dt);
  }
  function airZone(g){
    const p=g.player;
    return p.x*.85>=-1080||QGeo.overground(p.x,p.y)?QPts[QGeo.zone(p.x,p.y)].n:'云海';
  }
  function hint(a,p,free){
    if(a.brake)return '收翼着陆';
    if(a.warn>0)return '这里无法降落，跟风找落脚处';
    if(a.boundary>0)return !a.up&&p.x*.85<=-1279?'先借上升气流，再穿云':'已到飞行边界，转向或跟风';
    if(free&&near(p,a.aim)&&(a.aim===upper||a.aim===lake))return '已到'+a.aim.label+'，点降落收翼';
    if(!a.auto)return free?'可在这里降落，或点跟风续飞':'点跟风续飞，绿圈处可降落';
    if(a.aim===wind&&!a.down)return '沿索架前的雪旋借风上山';
    if(a.t<4)return '推摇杆接手，松开悬停';
    return a.down?'顺缆下山，飞回冰镜湖':a.up?'跟着信篮穿云，寻找接篮台':'跟着红绸飞向山口';
  }
  /* 05:view */
  /* 05:overlay */

  // 只烘一次软边云团。远、近两层随航线错开掠过，不覆盖滑翔翼和降落标志。
  let mist=null;
  function cloud(){
    if(mist)return mist;
    mist=document.createElement('canvas');mist.width=576;mist.height=256;
    const c=mist.getContext('2d');
    for(let i=0;i<38;i++){
      const side=rng(i+73)*2-1;
      const x=288+side*186,y=127+(rng(2*i+82)-.5)*68+side*24;
      const r=35+(1-Math.abs(side)*.65)*rng(i+27)*86;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba(247,249,252,.44)');g.addColorStop(.55,'rgba(225,234,243,.23)');
      g.addColorStop(1,'rgba(215,226,240,0)');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
    return mist;
  }
  function crossing(c,g){
    const u=g.player.x*.85,t=NOW;
    const fog=soft((-u-1190)/370)*soft((u+2900)/480);
    if(!fog)return;
    c.save();
    for(let i=0;i<9;i++){
      const scroll=-u*(i%2?.35:.72)+t*(11+i);
      const x=((scroll+i*317)%(LW+640))-320;
      const y=LH*(.05+.9*rng(i+2))+Math.sin(t*.46+i)*28;
      c.globalAlpha=fog*(i%2?.27:.5);
      c.drawImage(cloud(),x-330,y-128,660,256);
    }
    c.restore();
  }
  // 索、滑轮和索架共用地形坐标。只在山口原画的云团处渐隐，东端始终系在横梁上。
  function cable(c,[x1,y1],basket){
    const x0=-1190,y0=-110,sag=52;
    c.save();
    for(const [col,w] of [['#49392f',3.2],['#d5b88c',1.2]]){
      const tint=c.createLinearGradient(x0,0,x0-225,0);
      tint.addColorStop(0,col+'00');tint.addColorStop(.4,col+'50');tint.addColorStop(1,col+'f2');
      c.lineWidth=w;c.strokeStyle=tint;
      for(const offset of [-9.6,0]){
        c.beginPath();c.moveTo(x0,y0+offset);
        c.quadraticCurveTo((x0+x1)*.5,(y0+y1)*.5+sag+offset,x1,y1+offset);c.stroke();
      }
    }
    if(f?.up&&f.basket>0){
      const s=f.basket*.976;
      c.globalAlpha=soft(s/.18);
      // 轮心在两根绳之间，篮子在端架前停住，返程时红绸随风转向。
      c.translate(lerp(x0,x1,s),lerp(y0,y1,s)+2*s*(1-s)*sag-4.8);
      c.rotate(.044*Math.sin(NOW*2.1));
      c.scale(f.down?.21:-.21,.21);c.drawImage(basket,-233,-70);
    }
    c.restore();
  }
  return {
    start,tick,press,cancel,follow,touchDown,land:touchDown,announce,zoom,focus,snow,overlay,cable,airZone,
    floor(c,g){if(f.aim===lake||f.aim===upper)floor(c,g)},
    draw(c,g,al){crossing(c,g);draw(c,g,al)},
    get active(){return !!f},get data(){return f},get up(){return !!f?.up},
    get canLand(){return !!f&&valid(G.player.x,G.player.y)}
  };
}

/* 天赋橙装只读战斗事件。入队时冻结射线和命中坐标，移动、切目标不会改变已射出的方向。
   地面提示先绘制，空中轮廓在有首领预警时也让到预警下方。渲染不写角色和技能状态。
   贴图第一次用到时画成两倍大小存着，战斗里只移动、旋转、缩放、改透明度。
   KH_OR_ART：贴图名 → [宽, 高, 画法(c, 描一条路径)]，尺寸是战场上的码数。
   KH_OR_DRAW：事件 kind → [存在几秒（冰刺、小鲲、雷球再加上飞完 640 码的时间）, 画法(c, g, 事件, 缩放, 过了几秒, 要不要减量, 亮一团光), 是不是小图形]。 */
const KH_OR_ART=Object.create(null),KH_OR_DRAW=Object.create(null),khOrBaked=new Map();
const khOr01=v=>v<0?0:v>1?1:v,khOrOut=v=>1-(1-khOr01(v))**3;
function khOrArt(id){
  let cv=khOrBaked.get(id);if(cv)return cv;
  const [w,h,paint]=KH_OR_ART[id];
  cv=mkCv(w*2,h*2);
  const c=cv.getContext('2d');
  c.scale(2,2);c.translate(w/2,h/2);c.lineJoin=c.lineCap='round';
  paint(c,(d,fill,edge,lw=2)=>{
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge){c.strokeStyle=edge;c.lineWidth=lw;c.stroke(p)}
  });
  khOrBaked.set(id,cv);
  return cv
}
function khOrStamp(c,id,x,y,s,a=1,rad=0,sx=1,sy=1){
  if(!(a>.01)||!s||!sx||!sy||!Number.isFinite(x+y+s+a+rad+sx+sy))return;
  const im=khOrArt(id),w=im.width/2,h=im.height/2;
  c.save();c.translate(x,y);if(rad)c.rotate(rad);c.scale(s*sx,s*sy);c.globalAlpha*=a>1?1:a;
  c.drawImage(im,-w/2,-h/2,w,h);c.restore()
}
// 打中那一下的亮星：先涨后收，不留灰底
function khOrGlint(c,x,y,s,v,rad=0){
  if(v>0&&v<1)khOrStamp(c,'star',x,y,s*(v<.22?.35+v/.22*.65:1-(v-.22)/.78),1,rad)
}
// 地上一圈光，r 是码数乘缩放，压扁成地面的样子
function khOrRing(c,x,y,r,w,col,a,from=0,to=TAU){
  if(!(a>.01)||!(r>0)||!(w>0))return;
  c.save();c.globalAlpha*=a>1?1:a;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';
  c.beginPath();c.ellipse(x,y,r,r*KY,0,from,to);c.stroke();c.restore()
}
// 打在敌人身上多高（码）
const khOrHigh=(g,q)=>{const u=g.byId?.[q.t];return u?.def?.art?Math.min(94,utop(u)*.47):36};
// 自己身上的画面跟着人走。al 是这一帧在两拍之间的位置，由 khOrCanvas.back 记下
let khOrAl=1;
function khOrSelf(g,q){
  const p=g.player;
  return q.t===p.id?W2S(lerp(p.px??p.x,p.x,khOrAl),lerp(p.py??p.y,p.y,khOrAl)):W2S(q.x,q.y)
}
// 到点只做一次的事：震屏、崩出去的粒子
function khOrBeat(q,t,shake,n,col,sp,up,z=34){
  if(t<0||q.beat)return;
  q.beat=1;
  if(!khFxEnabled()||q.under)return;
  FX.shake=Math.max(FX.shake,shake);
  burst(q.x,q.y,z,n,col,sp,5,.55,up)
}
// 王庭压场招式、陨星、幽火和血池都不在普通 zones 里。
const khOrWarning=g=>!!(g.zones?.length||g.boss?.bc||g.bossU?.some(b=>b.alive&&b.bc)||
  g.night&&(g.night.cast||g.night.tr?.list?.length||g.night.zones?.length||g.night.manor?.pools?.length));
/* @include render/orange-magic.js */
/* @include render/orange-guard.js */
/* @include render/orange-hunt.js */
/* @include render/orange-marks.js */
/* @include render/orange-warlock.js */
const khOrCanvas=(()=>{
  const shots=[],plumes=[],MAX=8;
  let scene,stage,core,com,layer,low,flown,soul=0,pace=900;
  function clear(){scene=stage=core=com=null;shots.length=plumes.length=0;layer=0;flown=-9;soul=0}
  // 换场景、换关、重打、换装：两件橙装任何一件的进度换了新的一份，画面跟着清掉
  function sync(g){
    const p=g.player,a=p.khOr||null,b=p.khOrC||null;
    if(scene!==g||stage!==g.stage||core&&core!==a||com&&com!==b){clear();scene=g;stage=g.stage}
    core=a;com=b
  }
  const node=(g,x,y,id)=>{const u=g.byId[id];return {x,y,t:id,h:u?.def?.art?Math.min(84,utop(u)*.46):38}};
  function pulse(g,e){
    const p=g.player,draw=KH_OR_DRAW[e.kind];
    if(!draw||!khOrReady(g,p)||p.swal||e.u!==p.id)return;
    sync(g);
    if(draw[2]&&shots.some(s=>s.kind===e.kind&&g.t-s.at<.5))return;
    const q={...e,px:p.x,py:p.y,fx:e.fx??p.x,fy:e.fy??p.y,face:p.face,at:g.t,life:draw[0]};
    // 圣光锤的几跳、圣击的几道回光各合成一份，只占一个名额
    if(e.kind==='bounce'||e.kind==='atone'){
      // 圣击的路径首点是敌人，后面最多还有七个治疗目标。
      const old=shots.find(s=>s.kind===e.kind&&s.path.length<8&&(e.kind==='bounce'?g.t-s.at<s.end+.1:g.t-s.at<.05));
      const to=node(g,q.x,q.y,e.t),hop=.15;
      if(e.kind==='atone'){
        if(old)old.path.push(to);
        else{q.path=[node(g,q.fx,q.fy,e.from||p.target),to];shots.push(q)}
      }else{
        const s=old||q;
        if(!old){
          s.path=[Object.assign(node(g,p.x,p.y,p.id),{e:0})];s.end=0;shots.push(s);
          if(len2(q.fx-p.x,q.fy-p.y)>50)s.path.push(Object.assign(node(g,q.fx,q.fy,p.target),{s:0,e:s.end=hop*.8}))
        }
        to.s=Math.max(s.end,g.t-s.at);to.e=s.end=to.s+hop;s.path.push(to);s.life=s.end+.5
      }
    }else{
      if(e.kind==='phoenix'&&g.t-flown<.12)q.flown=1;
      // 冰刺、雷球和内核里那一下走得一样快：目标三分之一秒内挨上，再穿到 640 码外。小鲲跟着刚才那根冰刺的速度
      if(e.kind==='spike'||e.kind==='orb'||e.kind==='echo'){
        if(e.kind!=='echo')pace=Math.max(720,Math.min(len2(q.x-q.fx,q.y-q.fy),640)/.33);
        q.speed=pace;q.life=640/pace+draw[0]
      }
      if(e.kind==='spirit')soul=g.t+(e.pts>0&&e.pts<=60?e.pts:10);
      if(e.kind==='rise')soul=0;
      shots.push(q)
    }
    // 满了先挤掉小图形，再挤最早的
    if(shots.length>MAX)shots.splice(Math.max(0,shots.findIndex(s=>KH_OR_DRAW[s.kind][2])),1)
  }
  const glow=(x,y,r,col,a)=>{if(layer===2&&!low&&a>.02)LIGHTS.push({x,y,r,c:col,a})};
  function paint(c,g,z,replay=false){
    for(const q of shots){
      c.save();
      q.under=layer===1;
      if(q.under&&!replay)c.globalAlpha*=.68;
      KH_OR_DRAW[q.kind][1](c,g,q,z,g.t-q.at,low,glow);
      c.restore()
    }
  }
  function rune(c,g,p,z){
    if(p.flags.khOrange!=='warrior1'||p.khOr?.sud!==p.khSuddenUntil||!khWarSudden(g,p))return;
    // 仅刑天战纹触发才显示。靠首领另一侧贴近头顶，避免让大体型挡住。
    const [x,y]=khOrSelf(g,{t:p.id}),left=p.khSuddenUntil-g.t,aim=g.byId[p.target];
    const b=aim?.kind==='boss'?aim:g.boss,side=b?.alive&&b.x!==p.x?Math.sign(p.x-b.x):Math.cos(p.face)<0?1:-1;
    const open=khOr01((KH_OR_WAR.axe.keep-left)*4),X=x+side*(32+6*open)*z,Y=y-73*z;
    khOrStamp(c,'warRune',X,Y,z*(.65+.22*Math.sin(open*PI)),.94,side*.19);
    if(!low&&layer===2)khOrGlint(c,X+side*8*z,Y-12*z,z*.65,(g.t*1.8)%1,.2)
  }
  function back(c,g,z,al=1){
    const p=g.player;khOrAl=al;
    if(!khOrReady(g,p)||p.swal){if(scene)clear();return}
    sync(g);
    low=FX.low||!KH_DETAIL||!khFxEnabled()||(typeof navigator!=='undefined'&&!!navigator.connection?.saveData);
    for(let i=shots.length-1;i>=0;i--){const age=g.t-shots[i].at;if(age<0||age>=shots[i].life)shots.splice(i,1)}
    plumes.length=0;layer=khOrWarning(g)?1:2;
    if(p.cls==='mage'){
      khOrMageCharge(c,g,z,low||layer===1);
      // 火凤是实弹道，不能等深度排序后再盖住地面预警。
      if(layer===1)for(const proj of g.proj){
        if(proj.s!==p.id||!proj.khBoost?.khPlume||proj.k!=='fire')continue;
        const [wx,wy,h,ang]=khFxShot(g,proj,al),[x,y]=W2S(wx,wy);
        plumes.push([x,y-h*z,ang]);
        shot(c,g,proj,x,y-h*z,ang,z,true)
      }
    }
    if(layer===1)rune(c,g,p,z);
    khOrGhostRing(c,g,p,z,low);
    if(layer===1){khOrGhostLotus(c,g,p,z,true);paint(c,g,z)}
  }
  function front(c,g,z){if(scene===g&&layer===2){khOrGhostLotus(c,g,g.player,z,low);paint(c,g,z);rune(c,g,g.player,z)}}
  // 仍为下层状态，补画不追加光源、粒子、震屏，也不重复触发弹道事件。
  function covered(g){return scene===g&&layer===1&&(shots.length||plumes.length)}
  function replay(c,g,z){
    if(!covered(g))return;
    for(const [x,y,a] of plumes)khOrMageFlight(c,g,x,y,a,z,true);
    paint(c,g,z,true)
  }
  // 带着凤羽的炎爆飞在路上就是一只火凤，命中后不用再俯冲一次
  function shot(c,g,p,x,y,ang,z,under=false){
    if(!p.khBoost?.khPlume||p.s!==g.player.id)return false;
    if(!khOrReady(g,g.player)||g.player.swal)return true;
    sync(g);
    if(!under&&layer===1)return true;
    flown=g.t;
    c.save();
    if(under)c.globalAlpha*=.68;
    khOrMageFlight(c,g,x,y,ang,z,under||low||FX.low);
    c.restore();
    if(!under&&!low)LIGHTS.push({x,y,r:52*z,c:'fire',a:.7});
    return true
  }
  return {pulse,back,front,shot,covered,replay,clear,has:kind=>shots.some(q=>q.kind===kind),hasMark:()=>shots.some(q=>KH_OR_DRAW[q.kind][2]),spirit:()=>soul}
})();

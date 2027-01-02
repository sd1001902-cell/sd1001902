/* 南境五图在原版 render() 内只交付地表、景物和剧情。相机、角色、坐骑、目标圈、
   移动插值、技能动画和战斗反馈都用同一套战场管线。地图原画已经有纵深。 */
function pineScene(g){
  const d=g.pine,{w,h}=DT.maps[d.zone];
  // 地块四边均烘了 96 的延展，留出手指和姓名的空间，给震屏再留 12。
  Object.assign(SCENE,{kind:'field',key:d.zone,g:null,tile:null,tint:null,props:[],
    lim:{x0:-84*d.K,x1:(w+84)*d.K,y0:-84*d.KY,y1:(h+84)*d.KY}});
  d.nativeArt={people:[],props:[],ready:false,woodNotes:d.zone==='pine'?[]:null};
  if(typeof Image!=='undefined'){PineView.prime(d.p,d.zone);DArt.preload(d.zone)}
}
const PineRender=(()=>{
  function transform(c,a){
    c.save();c.translate(a.ox,a.oy);c.scale(a.sx,a.sy)
  }
  function terrain(c,g){
    const d=g.pine,a=d.nativeArt,cam=d.cam||(d.cam={}),z=VIEW.z;
    [a.ox,a.oy]=W2S(0,0);
    a.sx=z*d.K;a.sy=z*KY*d.KY;
    cam.k=a.sx;cam.ky=a.sy;cam.x=-a.ox/a.sx;cam.y=-a.oy/a.sy;
    const x=cam.x,y=cam.y,w=LW/a.sx,h=LH/a.sy,p=d.p;
    a.people.length=a.props.length=0;
    if(a.woodNotes)a.woodNotes.length=0;
    const hollow=d.zone==='hollow',small=hollow?HollowLand.image():DArt.preload(d.zone),m=DT.maps[d.zone],waste=d.zone==='waste';
    const detailed=PineView.ready(d.zone);
    a.ready=true;
    if(!detailed){
      DArt.rect(c,0,0,LW,LH,waste?'#444650':'#223632');
      if(small.naturalWidth&&small.complete!==false)c.drawImage(small,a.ox,a.oy,a.sx*m.w,a.sy*m.h);
      else txt(c,'正在前往'+g.zone.n,LW*.5,LH*.36,'600 16px '+FONT,'#f8e8bd','center',3);
    }
    // 边缘的大图块比整图多出一圈延展地表。在其下载完成前预填，防止出现黑边。
    if(x<0||x+w>m.w||y<0||y+h>m.h)DArt.rect(c,0,0,LW,LH,waste?'#595850':hollow?'#0d1f23':'#344c2b');
    transform(c,a);
    c.imageSmoothingEnabled=true;
    const f=d.fight.info();
    a.battle=f.battle;
    if(hollow&&detailed){
      PineView.land(c,x,y,w,h);
      HollowLand.draw(c,d,()=>HollowScene.boat(c,d));
      PineView.objects(c,d,f,x,y,w,h,a.props);
      d.fight.drawHollow?.(c)
    }else if(detailed){
      PineView.land(c,x,y,w,h);PineView.runWater(c,d,x,y,w,h);
      PineView.objects(c,d,f,x,y,w,h,a.props)
    }
    const q=d.q||d.quest.info();
    const aim=dGoal(d,q?.zone,q?.at);
    if(!d.weak&&!waste&&!hollow){
      for(let i=0;i<34;i++){
        const tx=(i*357.21+d.t*5)%m.w,ty=(269.41*i+d.t*7)%m.h;
        if(tx>x-5&&tx<x+w+5&&ty>y-5&&ty<y+h+5)DArt.oval(c,tx+Math.sin(d.t+i)*6,ty,1.5,.82,d.zone==='peach'?'#ffd8efed':d.zone==='pine'?'#fff8bfa6':'#ede0c085')
      }
    }
    if(d.trip&&d.roadIdx<d.road.length){
      c.save();c.beginPath();c.moveTo(p.x,p.y);
      for(let i=d.roadIdx;i<d.road.length;i++)c.lineTo(d.road[i].x,d.road[i].y);
      c.setLineDash([2,5]);c.lineDashOffset=-d.t*20;c.strokeStyle='#532d08ad';c.lineWidth=2.7;c.stroke();
      c.strokeStyle='#ffed88';c.lineWidth=1.55;c.stroke();c.restore()
    }
    if(aim&&!f.battle)DArt.oval(c,aim.x,aim.y,9+Math.sin(d.t*4),4.5,'#fbce5a38','#fff39f',1);
    if(d.events){c.save();d.events.draw(c);c.restore()}
    d.quest.draw(c);
    if(waste)HollowScene.well(c,d);
    c.restore();
    if(!hollow)d.quest.ground(c)
  }
  function resident(d,n,show){
    const side=n.station||n.moving?n.face:d.p.x>n.x?1:-1;
    d.nativeArt.people.push({
      x:n.x*d.K,y:n.y*d.KY,face:side<0?PI:0,ph:n.x*.02,
      station:n.station?n.name:'',post:n.station?n:null,n:show&&!n.station?n.name:'',mark:'',
      L:mkLook(n.cls,n.race,FAC.star.races.includes(n.race)?'star':'seal',0),pineWalk:!!n.moving
    })
  }
  function actors(c,g,list,vis){
    const d=g.pine,a=d.nativeArt;
    if(!a.ready)return;
    // 把村民和房屋等加入战斗的同一个纵深列表，人与树不再固定分成前后两层。
    if(d.voyage&&HollowLand.open)list.push([2048*d.KY,42,{bridge:true}]);
    for(const [o,opacity] of a.props)list.push([o.y*d.KY,42,{o,opacity}]);
    for(const n of a.people){
      if(!vis(n.x,n.y,110))continue;
      // 新岗位与原场景物件共走脚点排序。其他居民及导师保留原人形画笔。
      if(n.post&&CityArt.has(n.post))list.push([n.y,42,{staff:n}]);
      else list.push([n.y,3,n]);
      const [x,y]=W2S(n.x,n.y),r=16*VIEW.z;
      DArt.oval(c,x,y+1,r,r*KY,'rgba(0,0,0,.34)');
      if(n.station)DArt.oval(c,x,y+1,r+2,(r+2)*KY,'rgba(191,142,67,.1)','rgba(255,222,139,.79)',1)
    }
    for(const u of g.units){
      const h=u.pineActor;
      if(!h?.villager||!h.travel)continue;
      h.travel.alpha=!h.ally&&a.props.some(([o,alpha])=>alpha>.8&&PineView.covers(o,h,false))?0:1
    }
  }
  // 用技能的完整外圈与树木现有的 64×64 轮廓相交。坐标还原到战斗平面，
  // 不随填充动画缩小，也不重复应用镜头缩放和纵向压缩。
  function coversRing(d,o,z){
    if(z.kind!=='circle'||!(z.r>0))return false;
    const w=o.w*d.K,h=o.h*d.KY,x=o.x*d.K-z.x,y=o.y*d.KY-z.y;
    const pad=2.7/(VIEW.z*KY); // 最亮时描边宽 5.4，取半宽。
    if(Math.abs(x)>w/2+z.r+pad||y < -z.r-pad||y-h>z.r+pad)return false;
    const mask=PineMasks.tree[o.id],sx=w/64,sy=h/64;
    const margin=pad+Math.hypot(sx,sy)/2;
    const inner=Math.max(0,z.r-margin)**2,outer=(z.r+margin)**2;
    for(let row=0;row<64;row++){
      const yy=(y-h+(row+.5)*sy)**2;
      if(yy>outer)continue;
      for(let col=0;col<64;col++){
        if(!(mask[row*2+(col>>5)]&(1<<(col&31))))continue;
        const xx=x+(o.mirror?31.5-col:col-31.5)*sx;
        const r2=xx*xx+yy;
        if(r2>=inner&&r2<=outer)return true
      }
    }
    return false
  }
  function ringOpacity(g,o,base){
    const d=g.pine,a=d.nativeArt;
    if(d.zone!=='pine'||o.t!=='tree'||o.id>=4)return base;
    // 同一棵树仍只画一次。起手立即让开，收招后用 0.2 秒恢复到人物遮挡所需的透明度。
    const faint=.14;
    for(const z of g.zones)if(coversRing(d,o,z)){
      (a.ringTrees??=new Map()).set(o,d.t);
      return Math.min(base,faint)
    }
    const last=a.ringTrees?.get(o);
    if(last===undefined)return base;
    const t=clamp((d.t-last)/.2,0,1);
    if(t===1)a.ringTrees.delete(o);
    return Math.min(base,faint+(1-faint)*t*t*(3-2*t))
  }
  function prop(c,g,item){
    const d=g.pine;
    if(item.staff){
      const n=item.staff,[x,y]=W2S(n.x,n.y);
      c.save();c.translate(x,y);CityArt.draw(c,d,n,VIEW.z);c.restore();
      return
    }
    transform(c,d.nativeArt);
    if(item.bridge)HollowLand.cover(c,d);
    else PineView.paint(c,item.o,d,ringOpacity(g,item.o,item.opacity));
    c.restore()
  }
  // 仅接收本帧的松木文字和进度。树桩、角色和挥斧动画仍按原有纵深绘制。
  function woodNotes(c,g){
    const notes=g.pine.nativeArt.woodNotes;
    if(!notes?.length)return;
    c.save();
    try{
      c.textBaseline='middle';
      for(const paint of notes)paint(c)
    }finally{notes.length=0;c.restore()}
  }
  function water(c,g,u,al){
    if(!u.alive||g.pine.zone==='hollow')return;
    const d=g.pine,x=lerp(u.px,u.x,al)/d.K,y=lerp(u.py,u.y,al)/d.KY;
    if((u===g.player&&d.ride)||!SouthLayouts.get(d.zone,DT.maps[d.zone].points).shallow(x,y))return;
    transform(c,d.nativeArt);PineView.wade(c,d,{x,y,moving:u.moving});c.restore()
  }
  function marks(c,g){
    const d=g.pine,a=d.nativeArt;
    if(!a.ready)return;
    const pct=PineView.percent();
    if(pct<100)txt(c,(navigator.onLine===false?'离线简图':'场景载入 '+pct+'%'),LW/2,SAFE.t+16,'600 12px '+FONT,'#ffedb8','center',3);
    const t=d.t;
    if(d.zone!=='hollow')d.quest.marks(c);
    // 同一侧按脚底弧线对齐姓名。与地图、触摸都使用同一组接待坐标。
    if(!a.battle)for(const n of a.people){
      if(!n.station)continue;
      const [x,y]=W2S(n.x,n.y);
      const top=y-78*VIEW.z,person=n.post.person||n.post.who;
      if(x<-44||x>LW+44||top<-24||top>LH+35)continue;
      txt(c,n.station,x,top-(person?14:0),'700 12.5px '+FONT,'#ffe59f','center',3);
      if(person)txt(c,person,x,top,'700 11.5px '+FONT,d.zone==='sun'?'#ffe2df':'#c6f5fc','center',3)
      // 金币有富余、绿字还没洗好，铸造大师名牌右上角亮个小红点
      if(n.post.kind==='reforge'&&khReforgeDue())DArt.oval(c,x+32,top-(person?25:11),4.2,4.2,'#e0452f','#ffe9b8',1.3)
    }
    // 导向箭头只保留原生 HUD.mark，小路标仅在出口附近出现。
    if(!a.battle&&g.player.alive)for(const key of Object.keys(DT.maps[d.zone].points).filter(k=>/^to[A-Z]/.test(k))){
      const exit=DT.maps[d.zone].points[key],dist=dDist(d.p,exit);
      if(dist>225||dist<34)continue;
      const [x,y]=W2S(exit.x*d.K,exit.y*d.KY);
      if(x<SAFE.l+32||x>LW-SAFE.r-32||y<92||y>LH-30)continue;
      txt(c,exit.n,x+(exit.x<DT.maps[d.zone].w*.5?55:-55),y-29,'700 13px '+FONT,'#ffedac','center',3)
    }
    if(d.zone==='waste'){
      for(const u of g.units){
        const h=u.pineActor;if(!u.alive||!h?.rival&&!(h?.mob&&h.claim&&h.rare))continue;
        const [x,y]=W2S(u.x,u.y);if(x<0||x>LW||y<0||y>LH)continue;
        const friend=h.claim===d.ch.fac;
        const label=h.mob?(friend?'我方先手':'对方先手'):(u.team===1?'⚔ ':'◇ ')+h.name+' · AI';
        txt(c,label,x,y-(h.mob?utop(u)+27:93)*VIEW.z,'700 11px '+FONT,h.mob?(friend?'#9ef8b6':'#ffd398'):u.team===1?'#ff9583':'#f9d894','center',3)
      }
    }
    if(d.fxs?.length){
      c.save();d.fxs=d.fxs.filter(f=>t-f.t<.96);
      d.fxs.forEach((f,i)=>{
        const age=t-f.t,[x,y]=W2S(f.x*d.K,f.y*d.KY);
        c.globalAlpha=clamp(3.4-age*3.5,0,1);
        txt(c,f.text,x+Math.sin(i*8)*17,y-34-age*49-10*(i%3),'700 14px '+FONT,f.color,'center',3)
      });
      c.restore()
    }
  }
  return {terrain,resident,actors,prop,water,woodNotes,marks}
})();

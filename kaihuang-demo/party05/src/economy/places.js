// 市集、沙场和裂星原只有地表装饰。绘在人物、名牌与技能提示下方，不参加采集。
khEco.add('places',(()=>{
  const tiles=new Map();
  function path(c,d,fill,stroke,w=.55){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  function dot(c,x,y,w,h,color,angle=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fillStyle=color;c.fill()
  }
  function haze(c,x,y,size,color){
    const tint=c.createRadialGradient(x,y,0,x,y,size);
    tint.addColorStop(0,color);tint.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=tint;c.fillRect(x-size,y-size,size*2,size*2)
  }
  function visible(v,x,y,w,h=w){
    return x+w>=v.left&&x-w<=v.right&&y+h>=v.top&&y-h<=v.bottom
  }
  // 仅烘当前镜头实际用到的小物。键只认固定样式，不随位置、时间或玩家数量扩张。
  function stamp(v,x,y,w,h,key,bake,res=2){
    if(!visible(v,x,y,w,h))return;
    let cv=tiles.get(key);
    if(!cv){
      cv=mkCv(w*2*res,h*2*res);
      const c=cv.getContext('2d');
      c.setTransform(res,0,0,res,w*res,h*res);c.lineJoin='round';c.lineCap='round';
      bake(c);tiles.set(key,cv)
    }
    v.c.drawImage(cv,x-w,y-h,w*2,h*2)
  }
/* @include economy/places/towns.js */
/* @include economy/places/contest.js */
  function draw(c,g){
    const d=g?.pine,city=d?.zone==='bell'||d?.zone==='sun';
    if(!city&&g?.kind!=='bg'&&g?.kind!=='arena')return;
    if(city&&!d.nativeArt?.ready)return;
    const z=VIEW.z,[ox,oy]=W2S(0,0);
    const sx=z*(city?d.K:1),sy=z*KY*(city?d.KY:1);
    const v={c,left:-ox/sx,top:-oy/sy,right:(LW-ox)/sx,bottom:(LH-oy)/sy,
      low:FX.low,t:city?d.t:NOW};
    // khEcoScene 为本层成对执行 save 和 restore。主城点位来自南境原画，竞技地图用战斗世界坐标。
    c.translate(ox,oy);c.scale(sx,sy);
    if(city)town(v,d.zone);
    else if(g.kind==='bg')front(v);
    else duel(v)
  }
  return {draw}
})());

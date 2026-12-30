// 高景物按地面脚点进入原战斗绘制队列，人物在前时遮住景物，在后时让出视线。
// 切片只含地砖和投影，低清回退也用无景物底图，避免首帧双影。
const tgScenery=(()=>{
  const sprites='@@TG_STANDS@@';
  const ready=Object.values(sprites).map(row=>{
    const img=new Image();img.src='data:image/webp;base64,'+row[3];row[3]=img;
    return img.decode()
  });
  const items=tgStands.map(([kind,u,v,w,flip])=>{
    const [a,b,ratio,img]=sprites[tgSprite(kind,u,w)],h=w*ratio;
    const {x,y}=unproj(...tgXY(u,v));
    return {kind,x,y,a,b,img,w:w*XSCALE,h:h*XSCALE,flip}
  });
  function queue(list){
    for(const p of items){
      const [x,y]=W2S(p.x,p.y),w=p.w*VIEW.z,h=p.h*VIEW.z;
      if(x+w<0||x-w>LW||y+h*.25<0||y-h>LH)continue;
      list.push([p.y,58,p])
    }
  }
  function draw(c,g,p,z,t){
    const [X,Y]=W2S(p.x,p.y),{w,h,a,b,flip,kind}=p;
    // 灯笼两边的飘带和牌楼中间的门洞并不挡人，不能按整张矩形预先淡出。
    const slim=kind==='lamp'||kind==='moon'||kind==='standard';
    // 按根部偏移分别算左右冠幅。风折枫长枝一侧约占画幅四分之三。
    const pivot=flip?1-a:a;
    let alpha=1;
    for(const unit of g.units){
      if(!unit.alive||unit.y>=p.y)continue;
      const delta=unit.x-p.x,dx=Math.abs(delta),dy=(p.y-unit.y)*KY;
      const reach=w*(slim?.24:Math.max(.19,(delta<0?pivot:1-pivot)-.06))+17;
      if(dx>reach||dy>h*b)continue;
      if(kind==='arch'&&dx<w*.16&&dy<h*.46-65)continue;
      const cover=clamp((reach-dx)/29,0,1)*clamp((h*b-dy)/Math.min(48,h*.4),0,1);
      const amount=unit===g.player?(slim?.52:.73):unit.team===g.player.team?.36:.43;
      alpha=Math.min(alpha,1-cover*amount)
    }
    c.save();c.globalAlpha*=alpha;c.translate(X,Y);c.scale(flip?-z:z,z);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(p.img,-w*a,-h*b,w,h);
    if(kind==='lamp'||kind==='moon'||kind==='arch'){
      const warm=kind!=='moon',col=warm?'255,155,49':'84,241,255';
      const r=kind==='arch'?w*.103:w*.55;
      const y=h*((kind==='arch'?.535:kind==='lamp'?.432:.378)-b);
      c.globalCompositeOperation='lighter';
      for(const x of kind==='arch'?[-w*.337,w*.343]:[0]){
        const glow=c.createRadialGradient(x,y,0,x,y,r);
        glow.addColorStop(0,'rgba('+col+','+(.32+.036*Math.sin(t*4+p.x))+')');
        glow.addColorStop(1,'rgba('+col+',0)');
        c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r)
      }
    }
    c.restore()
  }
  return {ready,queue,draw}
})();

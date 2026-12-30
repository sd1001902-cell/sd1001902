// 生活物料和战利品的画笔。局部画稿为 100 × 100，逻辑屏幕坐标以图形中心为原点。
// 静态部分按物料缓存，同一图不随视角、坐标和时间追加。显隐、距离和回收由调用方管理。
khEco.add('art',(()=>{
  const ink='#2c202a', ivory='#fff6d9', brass='#edb854';
  const paths=new Map(), tiles=new Map(), bodies=new Map();
  const tau=Math.PI*2;
  const quiet=()=>typeof FX!=='undefined'&&(FX.low||FX.impact===false);
  const time=t=>Number.isFinite(t)?t:0;
  const wave=t=>t-Math.floor(t);
  function paint(c,d,fill,line=ink,width=3.6){
    // 只缓存固定路径。使用 Path2D，不清空调用方尚未描边的路径。
    let p=paths.get(d);
    if(!p){p=new Path2D(d);paths.set(d,p)}
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
  }
  function flat(c,d,col){paint(c,d,col,null)}
  function stroke(c,d,col,width){paint(c,d,null,col,width)}
  function oval(c,x,y,rx,ry,col){
    c.save();c.translate(x,y);c.scale(rx,ry);
    flat(c,'M-1 0A1 1 0 1 0 1 0A1 1 0 1 0 -1 0Z',col);c.restore()
  }
  function star(c,x,y,r,col){
    c.save();c.translate(x,y);c.scale(r,r);
    flat(c,'M0 -1Q.11 -.1 .82 0Q.11 .1 0 1Q-.11 .1 -.82 0Q-.11 -.1 0 -1Z',col);
    c.restore()
  }
  function setup(c){
    c.lineJoin=c.lineCap='round';
    if(c.setLineDash)c.setLineDash([])
  }
  function place(c,x,y,size,fn,a,b,d,e,f){
    if(!c||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(size)||size<=0)return false;
    c.save();
    try{
      c.translate(x,y);c.scale(size/100,size/100);setup(c);
      fn(c,a,b,d,e,f);return true
    }finally{c.restore()}
  }
  function tile(c,cache,id,make,arg,px=128){
    let cv=cache.get(id);
    if(!cv){
      if(typeof document==='undefined'||!document.createElement||!c.drawImage)return make(c,arg);
      cv=document.createElement('canvas');
      if(!cv?.getContext||!c.canvas||cv.constructor!==c.canvas.constructor)return make(c,arg);
      cv.width=cv.height=px;
      const g=cv.getContext('2d');
      if(!g)return make(c,arg);
      g.translate(px/2,px/2);g.scale(px/100,px/100);setup(g);
      make(g,arg);
      // 尸体只保留最近用到的画稿，不让长途换区累积上百块画布。
      if(cache===bodies&&cache.size>=24)cache.delete(cache.keys().next().value);
      cache.set(id,cv)
    }
    c.drawImage(cv,-50,-50,100,100)
  }
/* @include economy/art/materials.js */
/* @include economy/art/nodes.js */
/* @include economy/art/actions.js */
/* @include economy/art/worker.js */
/* @include economy/art/rest-fit.js */
/* @include economy/art/remains.js */
/* @include economy/art/saddle.js */
/* @include economy/art/landing.js */
  function icon(c,id,x,y,size){
    const m=typeof id==='string'&&khEco.catalog[id];
    return !!m&&place(c,x,y,size,showIcon,m)
  }
  function node(c,skill,tier,x,y,size,t){
    const m=typeof skill==='string'&&Number.isInteger(tier)&&khEco.catalog[skill+tier];
    return !!m&&m.skill===skill&&place(c,x,y,size,showNode,m,time(t))
  }
  function action(c,skill,x,y,size,t,target=null){
    const m=typeof skill==='string'&&khEco.catalog[skill+'1'];
    if(!m||m.skill!==skill)return false;
    // 有实际目标时把这一帧交给人物画笔，避免在身后重复画工具。六参仍能独立绘制。
    if(target)return {skill,x:target.x,y:target.y,elapsed:t,total:target.total};
    return place(c,x,y,size,work,skill,time(t))
  }
  function corpse(c,kind,x,y,size,t,glow,source=null){
    if(kind!=='normal'&&kind!=='elite'&&kind!=='boss')return false;
    return place(c,x,y,size,source?.world?landed:remains,kind,time(t),glow,source,size)
  }
  return {node,icon,action,corpse,activity,worker,transfer,vault,fall,falling}
})());

// 旧副本新原画。每位首领有自己的局部坐标，脚点与原技能判定分离。
// 图鉴一次绘制矢量原稿，进入战斗才为关节建立透明贴图。缓存以像素数限制。
const khBestiary=(()=>{
  const book=Object.create(null),paths=new Map(),layers=new Map(),aliases={xg_huan:'jiuweihu'};
  const ink='#161421',gold='#ebb866',ivory='#ffedc2',white='#fffaf0',pairs=[-1,1];
  let c=null,owner=null,useCache=false,pixels=0,ss=2;
  const {sin,cos,min,max,PI}=Math;
  const add=(id,w,h,painter)=>{book[id]={id,w,h,painter}};
  function find(id){return KH_BRUSH4 && (book[id]||book[aliases[id]])}
  function p(d,fill,width=0,col=ink){
    let path=paths.get(d);
    if(!path){
      path=new Path2D(d);
      if(paths.size>=1750)paths.delete(paths.keys().next().value);
      paths.set(d,path)
    }
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke(path)}
  }
  function oval(x,y,rx,ry,f,w=0,col=ink){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);
    if(f){c.fillStyle=f;c.fill()}
    if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  }
  function at(x,y,a=0,w=1,h=w){c.save();c.translate(x,y);if(a)c.rotate(a);if(w!==1||h!==1)c.scale(w,h)}
  function end(){c.restore()}
  function line(x,y,u,v,w,col=ink){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  function gem(x,y,r,col,light=ivory){
    at(x,y,0,r*.1);
    p('M0 -13L9 0L0 13L-9 0Z',col,2.8);
    p('M0 -12L8 0L0 -3L-8 0Z',light);p('M0 12L8 0L0 -3Z','#1f16365c');end();
  }
  function shine(x,y,r,col=ivory){
    at(x,y,0,r*.1);p('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12Z',col);end()
  }
  function glow(x,y,r,col,alpha=.5){
    if(!(r>0&&alpha>0))return;
    const grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,'transparent');
    c.save();c.globalAlpha*=min(1,alpha);c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
  }
  function tile(key,x,y,w,h,draw){
if(G?.tw&&(owner.id==="badger"||owner.id==="golem"))draw=twBossArt[owner.id][key]||draw;
    if(!useCache){c.save();draw();c.restore();return}
    const name=(G?.tw?"ks/":"")+owner.id+'/'+ss+'/'+key;
    let a=layers.get(name);
    if(!a){
      const cv=document.createElement('canvas'),margin=3;
      cv.width=Math.ceil(ss*(w+2*margin));cv.height=Math.ceil(ss*(h+2*margin));
      const bytes=cv.width*cv.height;
      const prev=c;c=cv.getContext('2d');
      c.scale(ss,ss);c.translate(margin-x,margin-y);c.lineJoin=c.lineCap='round';
      try{draw()}finally{c=prev}
      const cap=ss===2?3538944:1572864;
      while(layers.size&&pixels+bytes>cap){
        const old=layers.keys().next().value,z=layers.get(old).cv;
        pixels-=z.width*z.height;layers.delete(old);z.width=z.height=1;
      }
      pixels+=bytes;a={cv,x:x-margin,y:y-margin,w:cv.width/ss,h:cv.height/ss};
    }else layers.delete(name);
    layers.set(name,a);c.drawImage(a.cv,a.x,a.y,a.w,a.h)
  }
  function paint(g,x,y,d,k,dir,o,cache){
    c=g;owner=d;useCache=cache;ss=o.low?1.25:2;
    c.save();c.translate(x,y);c.scale(dir*k*(1+.06*o.dead),k*(1-.48*o.dead));
    c.lineJoin=c.lineCap='round';
    try{
      if(G?.tw&&(d.id==="badger"||d.id==="golem"))twBossArt.contact(o,d.id);
d.painter(o);
      if(o.hit&&!o.low&&o.dead<.1){shine(.09*d.w,-.55*d.h,8,white)}
    }finally{c.restore();c=null;owner=null;useCache=false}
  }
  function portrait(c,d,W,H){
    const k=min(.88*W/d.w,.79*H/d.h);
    paint(c,W*.5,H*.88,d,k,1,{t:1.18,walk:0,mv:0,bite:0,cast:0,hit:0,dead:0,rage:0,actor:null,bs:{},low:false},false);
  }
  function unit(g,x,y,d,u,r,an,t,at,dead,hit,z){
    const bs=an?.bs||{},a=u.act||'',prep=!!u.bc||/^(?:cast|raise|charge|roar|breath)$/.test(a);
    const dt=max(0,(an?.an?an.t:at)||0),dur=an?.an?(an.an.W||.22):(u.bc?.dur||u.wind||.36);
    const f=an?.an?dt-dur+.22:dt;
    const strike=(an?.an||/^(?:atk|swing|bite|slam|hit|claw|attack|spin)$/.test(a))&&f>=0&&f<.54?sin(f*PI/.54):0;
    const cast=prep?min(1,.42+.58*(u.bc?(u.bc.t||0)/max(.01,u.bc.dur||dur):dt/max(.01,dur))):an?.an?.W>0&&dt<dur?min(1,dt/dur+.22):0;
    const bite=min(1,max(0,bs.mouth||0,an?.mouth||0,strike));
    const base=khBossHeight(u),h=base-(u.def.art[4]?.lift||0),w=khBossWidth(u,1);
    const k=z*min(h/d.h,max(h*.85/d.h,w*1.17/d.w));
    paint(g,x,y,d,k,an?.dir||r.dir||1,{t,actor:u,bs,mv:an?.run?1:min(1,r.mv||0),walk:an?.run?t*16:u.walk||0,
      bite,cast,hit,dead,rage:u.enr?1:0,low:!!FX.low},true)
  }
  return {add,find,p,oval,line,at,end,gem,shine,glow,tile,ink,gold,ivory,white,pairs,unit,portrait,
    get ctx(){return c},get count(){return Object.keys(book).length},get px(){return pixels}};
})();


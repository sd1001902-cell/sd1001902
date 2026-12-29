// 与青岚泽相同的固定世界网格、按镜头预取、共边取整与近物遮挡。
// 试玩数据随页面携带，浏览器只解码当前画面及邻区，不注册缓存、不请求网络。
const xiongLand=(()=>{
 const ground=xiongTiles(@@XIONG_TILES@@),grove=new Image();
 grove.src='data:image/webp;base64,@@XIONG_GROVE@@';
 const fringe=new Image();
 fringe.src='data:image/webp;base64,@@FRINGE@@';
 // 树干和石根的脚点是原图底部向上 10% 的位置，与栅格、阴影和小地图共用。
 const pieces=xiongProps.map(p=>({...p,z:p.y,y:p.y+.1*p.h}));
 const cover=jadeCover((c,p)=>{
   c.save();if(p.flip)c.scale(-1,1);
   c.drawImage(grove,...xiongGroveRects[p.t],-p.w/2,-p.h,p.w,p.h);c.restore()
 });
 const grid=XW/9;
 function each(x,y,w,h,fn){
   const i=Math.max(0,Math.floor(x/grid)),j=Math.max(0,Math.floor(y/grid));
   for(let b=j;b<6&&b*grid<y+h;b++)for(let a=i;a<9&&a*grid<x+w;a++)fn(a,b)
 }
 async function load(){
   const tasks=[xiongArt.decode(),grove.decode(),fringe.decode(),ground.load()];
   const [x,y]=xiongXY(699,833);
   each(x-XL-1140,y-XT-680,2280,1360,(i,j)=>tasks.push(ground.prime(j*9+i)));
   await Promise.all(tasks)
 }
 function draw(c,g,ox,oy,z){
   const d=c.getTransform().a||1,s=n=>Math.round(n*d)/d;
   const x=-ox/z,y=-oy/z,w=LW/z,h=LH/z;
   xiongFringe(c,fringe,ox,oy,z);
   each(x-360,y-360,w+720,h+720,(i,j)=>ground.near(j*9+i));
   each(x,y,w,h,(i,j)=>{
     const a=s(ox+i*grid*z),b=s(oy+j*grid*z);
     const right=s(ox+(i+1)*grid*z),bottom=s(oy+(j+1)*grid*z);
     c.drawImage(ground.tiles[j*9+i],a,b,right-a,bottom-b)
   });
   const f=XSCALE*z;
   cover.begin();
   for(const p of pieces){
     const px=ox+p.x*f,py=oy+p.y*f,pw=p.w*f,ph=p.h*f;
     if(px+pw/2<0||px-pw/2>LW||py<0||py-ph>LH)continue;
     cover.add(p)
   }
 }
 return {load,draw,cover}
})();

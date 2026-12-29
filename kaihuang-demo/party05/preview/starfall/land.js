// 近景与同源小地图。按视口提前解码，未到位的切片用同一局部的地形过渡。
const tgLand=(()=>{
  const tiles='@@TG_TILES@@',cache=new Map(),side=XW/12,sky=new Image(),ground=new Image();
  ground.src='data:image/webp;base64,@@TG_GROUND@@';
  sky.src='data:image/webp;base64,@@TG_SKY@@';
  function get(i,j){
    const id=j*12+i;
    let img=cache.get(id);
    if(!img){
      img=new Image();img.decoding='async';img.src='data:image/webp;base64,'+tiles[id];
    }else cache.delete(id);
    cache.set(id,img);return img
  }
  function each(x,y,w,h,fn){
    const i=Math.max(0,Math.floor(x/side)),j=Math.max(0,Math.floor(y/side));
    for(let b=j;b<12&&b*side<y+h;b++)for(let a=i;a<12&&a*side<x+w;a++)fn(a,b)
  }
  async function load(){
    const todo=[tgArt.decode(),sky.decode(),ground.decode(),...tgScenery.ready];
    const [x,y]=tgXY(tgSites[0][4],tgSites[0][5]);
    each(x-XL-1120,y-XT-640,2240,1280,(i,j)=>todo.push(get(i,j).decode()));
    await Promise.all(todo)
  }
  function draw(c,g,ox,oy,z){
    const d=c.getTransform().a||1,snap=n=>Math.round(n*d)/d;
    const x=-ox/z,y=-oy/z,w=LW/z,h=LH/z;
    if(x<0||y<0||x+w>XW||y+h>XH){
      // 宽屏贴边时，按烘焙比例把谷底延伸到取景框外，地形仍以导航边界为准。
      const k=XSCALE*z/.54,v=XSCALE*z/.405;
      c.drawImage(sky,ox-214*k,oy-94*v,1536*k,1024*v);
      c.fillStyle='rgba(21,13,43,.26)';c.fillRect(0,0,LW,LH)
    }
    each(x-330,y-330,w+660,h+660,get);
    each(x,y,w,h,(i,j)=>{
      const a=snap(ox+i*side*z),b=snap(oy+j*side*z);
      const right=snap(ox+(i+1)*side*z),bottom=snap(oy+(j+1)*side*z);
      const tile=get(i,j);
      if(tile.complete&&tile.naturalWidth)c.drawImage(tile,a,b,right-a,bottom-b);
      else c.drawImage(ground,i*2048/12,j*2048/12,2048/12,2048/12,a,b,right-a,bottom-b)
    });
    while(cache.size>24)cache.delete(cache.keys().next().value)
  }
  return {load,draw}
})();

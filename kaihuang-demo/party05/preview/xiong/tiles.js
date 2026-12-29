// 四张独立试玩共用。进场前让浏览器读完内嵌 WebP，只有首屏和临近分片主动解码。
// 每块地只创建一个图像源。浏览器可回收远处的解码缓存，折返时仍直接画原片。
function xiongTiles(sources){
 const tiles=[],warm=new Set();
 function load(){
   return Promise.all(sources.map((src,i)=>{
     if(!src)return;
     return new Promise((resolve,reject)=>{
       const im=tiles[i]=new Image();
       im.decoding='sync';
       im.onload=()=>resolve();
       im.onerror=()=>reject(Error('地表分片无法加载 '+i));
       im.src='data:image/webp;base64,'+src
     })
   }))
 }
 function prime(i){
   const im=tiles[i];
   if(!im||warm.has(i))return;
   warm.add(i);
   return im.decode()
 }
 function near(i){
   // 临时内存紧张时交给 drawImage 按需解码，避免每一帧重新申请。
   prime(i)?.catch(()=>{})
 }
 return {load,prime,near,tiles}
}

// 只补镜头越出地表的部分。使用和离线烘焙相同的林带原点、密度和共边舍入。
function xiongFringe(c,im,ox,oy,z){
 const w=XW*z,h=XH*z;
 if(ox<=0&&oy<=0&&ox+w>=LW&&oy+h>=LH)return;
 const d=c.getTransform().a||1,s=n=>Math.round(n*d)/d,step=240*XSCALE*z;
 c.save();c.beginPath();c.rect(0,0,LW,LH);
 c.rect(s(ox),s(oy),s(ox+w)-s(ox),s(oy+h)-s(oy));c.clip('evenodd');
 for(let j=Math.floor(-oy/step);oy+j*step<LH;j++)for(let i=Math.floor(-ox/step);ox+i*step<LW;i++){
   const x=ox+i*step,y=oy+j*step;
   if(x>=ox&&y>=oy&&x+step<=ox+w&&y+step<=oy+h)continue;
   c.drawImage(im,0,0,im.naturalWidth,im.naturalHeight,s(x),s(y),s(x+step)-s(x),s(y+step)-s(y))
 }
 c.restore()
}

'use strict';
// 地表坐标沿用 1536 × 2048 图集。悬链栈调用时已平移 (0,512)，门阶和桥头用全图坐标。
module.exports=async function roads({c,createCanvas,load,field,water,sat,dot,line,rect,gradient,shadow,random}){
  const [heaven,jade,props]=await Promise.all(['heaven','jade','props'].map(load));
  // 仅保留画中的路面。薄雪压住外圈，边缘随岩面起伏，在崖沿之前退净。
  function path(art,crop,box,mask){
    const [x,y,w,h]=box;
    const a=createCanvas(w*6,h*6),ctx=a.getContext('2d');
    ctx.imageSmoothingQuality='high';ctx.drawImage(art,...crop,0,0,a.width,a.height);
    const image=ctx.getImageData(0,0,a.width,a.height),rgba=image.data;
    for(let j=0;j<a.height;j++)for(let i=0;i<a.width;i++){
      const u=x+(i+.5)/6,v=y+(j+.5)/6;
      const drift=Math.sin(u*.28+v*.16)*1.6+Math.cos(v*.51-u*.14)*.85+.41*Math.sin(u*1.37+v)
        +2.9*Math.sin(u*.084-v*.115)+1.8*Math.cos(v*.183+u*.067);
      rgba[(j*a.width+i)*4+3]=255*mask(u,v,drift)
    }
    ctx.putImageData(image,0,0);c.drawImage(a,x,y,w,h)
  }
  function threshold(){
    // 天门关两柱底座中点为 (754,483)，柱间连线决定斜阶朝向。
    const angle=Math.atan2(-54,150),cos=Math.cos(angle),sin=Math.sin(angle);
    c.save();c.translate(754,483);c.rotate(angle);
    path(heaven,[253,0,1030,1024],[-65,-55,130,214],(u,v,n)=>{
      const s=field(754+u*cos-v*sin,483+u*sin+v*cos);
      const end=sat((v+44+n*1.5)/31)*sat((144-v+n*2)/56);
      const bank=sat((64-Math.abs(u))/8)*sat((64-Math.abs(u)+n*1.4)/18);
      return .95*end*bank*sat((-s-5)/14)
    });
    c.restore()
  }
  function stonework(){
    // 取螭蟠台石环左右下弧，按桥口宽度接入栈板。越靠近山腹，露出的雕纹越少。
    for(const side of [-1,1]){
      const pivot=768+side*194;
      const box=[side<0?pivot-178:pivot-3,1070,181,178];
      path(jade,[side<0?20:735,470,730,554],box,(x,y,n)=>{
        const dx=(x-pivot)*side,dy=y-1070,r=Math.hypot(dx,dy);
        const depth=sat((-field(x,y)-3)/10),bank=sat((32-Math.abs(r-142)+n*.7)/13);
        const snow=sat((dy-22+n*2)/110);
        return .89*depth*bank*snow
      })
    }
    for(let i=0;i<35500;i++){
      const x=random()*1536,y=random()*2048;
      if(x>561&&x<975&&Math.abs(y-1212)<44||y>1230&&water(x,y)<3)continue;
      const d=field(x,y);
      if(d>-2.8||d< -10&&random()<.75)continue;
      const a=random()*(d> -10?1.76:.81)+.1;
      // 崖边是嵌在雪里的细砾，用不规则侧面取代醒目的圆白帽。
      const rise=.38+.19*Math.cos(x*1.4-y),lean=.32*Math.sin(x+y*2.1);
      dot(x+.3,y+.24,a*1.1,a*.59,'#1a2e3e51');
      c.beginPath();c.moveTo(x-a,y);c.lineTo(x-a*.31,y-a*rise);
      c.lineTo(x+a*.58,y-a*.38);c.lineTo(x+a,y+a*lean);
      c.lineTo(x+a*.33,y+a*.41);c.lineTo(x-a*.55,y+a*.3);
      c.closePath();c.fillStyle='#4c667b9c';c.fill();
      line([[x-a,y],[x-a*.31,y-a*rise],[x+a*.58,y-a*.38]],d> -10?'#a5bbc9b0':'#91a2b185',a*.29)
    }
  }
  const lamp=createCanvas(347,489),b=lamp.getContext('2d');
  b.drawImage(props,84,515,347,489,0,0,347,489);
  const image=b.getImageData(0,0,347,489),rgba=image.data;
  for(let i=3;i<rgba.length;i+=4)rgba[i]=255*sat((rgba[i]-83)/144);
  b.putImageData(image,0,0);
  function bridge(prop,deck){
    const left=574,len=388,bay=len/8;
    c.save();c.lineJoin='round';c.lineCap='round';
    // 下承索只在桥面下方露出，挂杆上端收在护板背后。
    for(const sag of [31,24]){
      const chain=[];
      for(let k=0;k<=80;k++){
        const t=k/80;chain.push([left+t*len,735+4*sag*t*(1-t)])
      }
      line(chain,'#122231',3.1);line(chain,'#69665f',1.97);
      line(chain.map(([x,y])=>[x,y-.57]),'#aea89b',.48)
    }
    for(let k=1;k<16;k++){
      const t=k/16,x=left+t*len,y=735+124*t*(1-t);
      line([[x,734],[x,y]],'#172736',1.47);line([[x-.24,734],[x-.24,y]],'#928572',.53)
    }
    for(const x of [left,left+len])shadow(x,701,13,49);
    rect(left,668,len,70,'#16202d');
    rect(left,735,len,4,gradient(0,735,0,739,['#182635','#58483f','#211b1a']));
    // 桥面与通行带均为 66。只使用一枚双凤纹章，每条拼缝都藏在原画的铆钉铜带下。
    for(let k=0;k<8;k++){
      if(k===4)continue;
      const x=left+k*bay;
      if(k===3)c.drawImage(deck,x,667,bay*2,66);
      else c.drawImage(deck,k%2?1084:0,0,451,1024,x,667,bay,66)
    }
    rect(left,667,len,66,gradient(0,667,0,733,['#0c131787','#1a282b20','#63533611','#1d30471a','#0c1f3a91']));
    for(let k=0;k<=8;k++){
      if(k===4)continue;
      c.save();c.translate(left+k*bay,667);c.rotate(Math.PI/2);
      c.drawImage(deck,0,0,978,44,0,-1.65,66,3.3);c.restore()
    }
    for(const y of [666,734]){
      const north=y===666;
      rect(left,y-1.3,len,2.6,'#18212e');
      for(let j=0;j<8;j++){
        const x=left+bay*j;
        c.drawImage(deck,0,0,783,42,x,y-1.2,bay,2.4);
        // 迎风短幡挂在奇数桩；偶数灯座代替立柱，链头分别落在灯颈和桩箍。
        const height=k=>north?(k%2?14:8):8;
        const start=height(j),end=height(j+1),sag=north?5:4;
        for(let k=0;k<16;k++){
          const t=(k+.5)/16,Y=y-start+(start-end)*t+4*sag*t*(1-t);
          c.save();c.translate(x+bay*t,Y);
          c.rotate(Math.atan((start-end+4*sag*(1-2*t))/bay));
          c.beginPath();c.ellipse(0,0,2.27,k%2?.59:1.26,0,0,Math.PI*2);
          c.lineWidth=1.27;c.strokeStyle='#17212f';c.stroke();
          c.lineWidth=.56;c.strokeStyle=k%2?'#978976':'#c7b58e';c.stroke();c.restore()
        }
      }
      for(let j=0;j<=8;j++){
        const x=left+j*bay;
        if(north?j%2===0:j===0||j===8){
          shadow(x,y,6.8,2);
          c.drawImage(lamp,x-7,y-17.2,14,19.73)
        }else{
          const h=north?18:11;
          rect(x-2.66,y-h,5.32,h+1,'#172132');
          c.drawImage(deck,50,65,56,298,x-2.33,y-h,4.66,h);
          for(const off of [0,3,h-2])c.drawImage(deck,182,1,129,40,x-3,y-h+off,6,1.9);
          dot(x,y-h,2.96,1.23,'#90acba');dot(x-.22,y-h-.39,2.55,.89,'#e1e9eb')
        }
      }
    }
    c.restore()
  }
  return {stonework,threshold,bridge}
};

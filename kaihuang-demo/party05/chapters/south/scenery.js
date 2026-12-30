// 五张实景底图逐张解码。导航、小地图和战斗以同一美术坐标为基准。 
const DArt=(()=>{
 const images=new Map();
 function preload(z){
    if(!images.has(z))images.set(z,new Image());
    const img=ChapterArt.background(images.get(z),'art/'+z+'.webp',true);
    return img.naturalWidth?img:ChapterArt.preview(z)||img
 }
 const labels=new Map();
 function bubble(c,s,x,y,size,color,align='center',stroke=true){
    const key=s+'|'+size+'|'+color+'|'+Number(stroke);
    if(typeof s==='string'&&s.length<30&&!/^[-+0-9].*(?:\/|[0-9])/.test(s)){
      let box=labels.get(key);
      if(!box){
        const f=size<=10?3:2;
        c.font='700 '+size+'px '+FONT;
        const w=Math.ceil(c.measureText(s).width)+6,h=Math.ceil(size*1.6+4);
        const pic=stamp(key,w*f,h*f,k=>{k.scale(f,f);textPaint(k,s,w/2,h/2,size,color,'center',stroke)});
        if(labels.size>=150)labels.delete(labels.keys().next().value);
        box={pic,w,h};labels.set(key,box)
      }
      c.drawImage(box.pic,x-(align==='left'?3:align==='right'?box.w-3:box.w/2),y-box.h/2,box.w,box.h);
      return
    }
    textPaint(c,s,x,y,size,color,align,stroke)
 }
 function textPaint(c,s,x,y,size,color,align,stroke){
    c.textAlign=align;c.textBaseline='middle';c.font='700 '+size+'px '+FONT;
    c.lineJoin='round';if(stroke){c.lineWidth=Math.max(1.4,size*.24);c.strokeStyle='#04151bf2';c.strokeText(s,x,y)}
    c.fillStyle=color;c.fillText(s,x,y)
 }
 function oval(c,x,y,r,h,fill,edge,w=1){
    c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function stamp(key,w,h,render){
    const e=document.createElement('canvas');e.width=w;e.height=h;
    const c=e.getContext('2d');c.save();render(c);c.restore();return e
 }
 return {preload,bubble,rect,oval}
})();

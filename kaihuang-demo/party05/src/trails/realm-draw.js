// 每个秘境只保留一套装载中的底图。所有图沿用同一个世界坐标系和镜头。
let twRealmArt=null;
const twSkin={
 xiong:{deck:[.36,.36],at:[0,1,2,1,2,3,4,5,6,4,5,6,4,7],tint:['#361c16','#112e32']},
 xuangong:{deck:[.34,.33],at:[0,1,0,2,2,3,4,5,6,4,5,6,4,7],tint:['#0e2331','#20192e']},
 liubo:{deck:[.36,.37],at:[0,1,2,0,1,3,4,4,5,6,4,5,6,7],tint:['#102e3b','#092238']},
 tiangui:{deck:[.32,.34],at:[0,1,2,2,1,3,4,5,6,4,5,6,4,7],tint:['#122139','#1d293e']}
};
function twFadeRect(c,w,h,wx,wy){
 c.save();c.globalCompositeOperation='destination-out';
 for(const [x,y,d] of [[w,0,wx],[0,h,wy]])if(d){
   const a=c.createLinearGradient(0,0,x,y);
   for(const [u,v] of [[0,1],[d*.58,.34],[d,0],[1-d,0],[1-d*.58,.34],[1,1]])a.addColorStop(u,'rgba(0,0,0,'+v+')');
   c.fillStyle=a;c.fillRect(0,0,w,h)
 }
 c.restore()
}
function twPaintRealm(id,images){
 const m=twSkin[id],src=images[8],w=src.width/2,h=src.height/2;
 const floors=images.slice(0,8).map((im,i)=>{
    const out=mkCv(im.width,im.height),c=out.getContext('2d');
    c.drawImage(im,0,0);
    if(id==='liubo'&&i<3){c.fillStyle='#18263232';c.fillRect(0,0,out.width,out.height)}
    twFadeRect(c,out.width,out.height,.081,.098);return out
 });
 const spans=[],sky=[];
 for(let k=0;k<2;k++){
   const back=mkCv(648,562),c=back.getContext('2d');
   c.drawImage(src,w*k+6,h+6,w-12,h-12,0,0,648,562);
   c.fillStyle=m.tint[k]+'6e';c.fillRect(0,0,648,562);sky.push(back);
   const sheet=mkCv(w-12,h-12),s=sheet.getContext('2d');
   s.drawImage(src,w*k+6,6,w-12,h-12,0,0,w-12,h-12);
   twFadeRect(s,sheet.width,sheet.height,(1-m.deck[k]*1.45)*.5,0);spans.push(sheet)
 }
 return {id,floors,spans,sky}
}
// 桥面会被切片反复取用，先转成静态位图，避免重复复制离屏画布。
async function twFreezeSpans(art){
 if(typeof createImageBitmap==='function'){
   for(let i=0;i<art.spans.length;i++){
     try{art.spans[i]=await createImageBitmap(art.spans[i])}catch(_){}
   }
 }
 return art
}
// 沿可走区中心线铺桥。在短转角平滑法线，避免把斜向道路画成一截截直角。
function twRoadSprite(road,k){
 const pts=road.points,span=twRealmArt.spans[k],width=road.width/twSkin[twRealm].deck[k];
 const knots=[0],last=pts.length-1;
 for(let i=1;i<=last;i++)knots.push(knots[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 const len=knots[last],loops=Math.max(1,Math.round(len/width));
 const pos=s=>{
   let j=1;while(j<last&&s>knots[j])j++;
   const t=(s-knots[j-1])/(knots[j]-knots[j-1]),a=pts[j-1],b=pts[j];
   return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 };
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const x=Math.min(...xs)-width/2,y=Math.min(...ys)-width/2;
 const w=Math.max(...xs)-x+width/2,h=Math.max(...ys)-y+width/2;
 const scale=.82,frame=mkCv(w*scale,h*scale),c=frame.getContext('2d');
 c.scale(scale,scale);c.translate(-x,-y);
 // 每条桥只在进入视野时烘焙一次，横切片重叠消除转角漏底。
 for(let s=0;s<len;s+=1.8){
   const [X,Y]=pos(s),[l,t]=pos(s-85),[r,b]=pos(s+85);
   const progress=s/len*loops,v=(Math.floor(progress)%2?1-progress%1:progress%1);
   const a=Math.min(1,s/75,(len-s)/78);
   c.save();c.translate(X,Y);c.rotate(Math.atan2(r-l,t-b));
   c.globalAlpha=a*a;c.drawImage(span,0,clamp((1-v)*(span.height-4),0,span.height-4),span.width,4,-width/2,-2.35,width,4.8);
   c.restore()
 }
 // 斜桥的切片还带着两侧海水或悬崖。整桥烘焙完再沿实际可走平台裁掉，
 // 连续的两块同名平台也各用自己的边界。只在平台外缘做短渐变。
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='destination-out';
 c.lineJoin='round';c.fillStyle=c.strokeStyle='#000';
 for(const p of twPlates){
   if(p.y+p.h/2<y||p.y-p.h/2>y+h||p.x+p.w/2<x||p.x-p.w/2>x+w)continue;
   c.beginPath();for(const [a,b] of p.rim)c.lineTo((a-x)*scale,(b-y)*scale);c.closePath();
   c.fill();
   for(let i=6;i>=1;i--){
     c.lineWidth=i*5*scale;c.globalAlpha=1/i;c.stroke()
   }
   c.globalAlpha=1
 }
 return {x,y,w,h,frame}
}
function twRealmGround(c,g,L,T,R,B){
 const art=twRealmArt;
 if(!art||art.id!==g.dgId)return;
 const m=twSkin[g.dgId],z=(T+B)/2,blend=clamp((-z-1980)/818,0,1);
 for(let k=0;k<2;k++){
   if(k===0&&blend===1||k===1&&!blend)continue;
   const bg=art.sky[k],w=1280,h=916,dx=L*.21,dy=T*.18;
   for(let j=Math.floor((T-dy)/h);j*h+dy<B;j++)for(let i=Math.floor((L-dx)/w);i*w+dx<R;i++){
     c.save();if(k)c.globalAlpha=blend;
     c.translate(dx+(i+(i&1))*w,dy+(j+(j&1))*h);
     c.scale(i&1?-1:1,j&1?-1:1);c.drawImage(bg,0,0,w+1,h+1);c.restore()
   }
 }
 for(const [i,p] of twPlates.entries()){
   const boss=!!TW_BOSS_STAGE[p.zone];
   const w=p.w*(boss?1.25:1.26),h=p.h*(boss?1.34:1.39),x=p.x-w/2,y=p.y-h*.51;
   if(x+w<L||x>R||y+h<T||y>B)continue;
   // 岔路有两个不同落脚点，汇合后复用该地貌的地表。
   const second=twPlates[i-1]?.zone===p.zone;
   const tile=second?(p.zone<6?(m.at[p.zone-2]+1)%3:4+(m.at[p.zone-2]-3)%3):m.at[p.zone-2];
   c.save();
   if(second||p.zone===12||p.zone===14){c.translate(2*p.x,0);c.scale(-1,1)}
   c.drawImage(art.floors[tile],x,y,w,h);c.restore()
 }
 for(const [i,r] of twRoads.entries()){
   const a=r.points[0],b=r.points[r.points.length-1];
   if(a[1]<T-340||b[1]>B+340)continue;
   if(i===4&&g.tw.front<4||i===9&&g.tw.front<8||i===11&&g.tw.front<10)continue;
   const {x,y,w,h,frame}=r.sprite||(r.sprite=twRoadSprite(r,i<4?0:1));
   if(x+w>=L&&x<=R&&y+h>=T&&y<=B)c.drawImage(frame,x,y,w,h)
 }
 if(!FX.low&&!g.pull){
   const cold=g.dgId==='tiangui',fire=g.dgId==='xiong'&&blend<.5;
   c.save();c.fillStyle=cold?'#dcf6ff':fire?'#ffc06b':'#a4fff4';
   for(let i=0;i<18;i++){
     const a=NOW*.48+i*2.3,x=L+(i*196.8-L*.9+16280+Math.cos(a)*19)%(R-L+22),y=T+((i*291+NOW*(cold?22:-11)-T*.86)%(B-T+28)+B-T+28)%(B-T+28)-12;
     c.globalAlpha=.3+.2*Math.cos(a*2);c.beginPath();c.ellipse(x,y,fire?3:1.75,1.1,a,0,TAU);c.fill()
   }c.restore()
 }
}

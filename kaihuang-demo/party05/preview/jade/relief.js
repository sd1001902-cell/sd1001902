// 组景只做一次。缩略地图和战斗镜头共用同一座断墙、同一棵树。
const jadeBoxes=[
 [233,0,1070,552],[57,733,561,219],[722,575,98,443],[973,648,170,348],[1288,648,169,348],
 [2,0,512,529],[520,0,503,529],[1027,43,504,437],[26,570,477,421],[519,619,478,306],[1032,534,480,476]
];
const jadeDecor=(()=>{
 const items=[];
 // x,y 是素材底边中点。近身时仅淡化墙檐，墙基另有明确的地面石痕。
 function place(t,x,y,w,h,flip=false,z=y){
   const a=jadeBoxes[t];items.push({t,x,y,w,h:h||w*a[3]/a[2],flip,z})
 }
 place(0,382,86,226);
 for(const [x,y,w,h] of jadeWalls){
   const cx=x+w/2,foot=y+h;
   if(w>h*1.7){
     const n=Math.ceil(w/110);
     for(let i=0;i<n;i++)place(1,x+w*(i+.5)/n,foot,w/n+.3,h+14,false,foot-2);
     for(const side of [1,-1])place(4,cx+side*(w*.5-9),foot+1,22,45)
   }else if(h>w*1.7){
     const n=Math.ceil(h/161);
     for(let i=0;i<n;i++)place(2,cx,y+h*(i+1)/n,w*1.14,h/n+11,false,y+h*(i+1)/n-2);
     if(x!==412)place(3,cx,y+15,w*.92,w*1.63);
     place(4,cx,foot+1,w*.87,w*1.76)
   }else place(3,cx,foot,w*1.05,w*1.98)
 }
 for(let [x,y,a,b,t] of jadeProps){
   if(t===2)place(3,x,y+b*.56,a*1.97,a*4.36);
   else {
     // 树冠可以伸出树穴，根部与全宫相同，按图集偏心和翻转方向校准。
     const flip=x<400;
     place(t+5,x+(flip?-1:1)*a*(t?.19:.31),y+b*.58,a*(t?2.78:2.98),a*3.23,flip)
   }
 }
 return items.sort((a,b)=>a.z-b.z)
})();
function jadeDrawPiece(c,images,p){
 const image=images[p.t>=5?1:0];
 c.save();c.translate(p.x,p.y);if(p.flip)c.scale(-1,1);
 c.drawImage(image,...jadeBoxes[p.t],-p.w*.5,-p.h,p.w,p.h);c.restore()
}

// 大地图和战斗场共用图集与落点。素材锚点一律是底边中点，遮挡只淡化上层。
const jadeBoxes=[
 [233,0,1070,552],[57,733,561,219],[722,575,98,443],[973,648,170,348],[1288,648,169,348],
 [2,0,512,529],[520,0,503,529],[1027,43,504,437],[26,570,477,421],[519,619,478,306],[1032,534,480,476]
];
const jadeDecor=(()=>{
 const items=[];
 function place(t,x,y,w,h,flip=false,z=y,lightX=x){
   const a=jadeBoxes[t];
   const warm=lightX>1090&&y<400||y>900&&lightX<500||lightX>1280&&y>660;
   items.push({t,x,y,w,h:h||w*a[3]/a[2],flip,z,warm})
 }
 // 殿门在外缘，穿过檐下即可看清边界，正殿外的游廊不封闭。
 place(0,1427,68,237);
 for(const [x,y,w,h] of jadeWalls){
   const cx=x+w/2,foot=y+h;
   if(h===10){
     for(const side of [1,-1])place(4,cx+side*(w*.5-6),foot,12,22);
   }else if(w>h*1.7){
     const n=Math.ceil(w/110);
     // 横墙取实色石面宽度，分段交界留出亚像素重叠，避免看见障碍后的地面。
     for(let i=0;i<n;i++)place(1,x+w*(i+.5)/n,foot,w/n+.3,h+14,false,foot-2);
     // 同一段墙的灯色按墙心选，避免一对檐灯分属两个庭院。
     for(const side of [1,-1])place(4,cx+side*(w*.5-9),foot+1,22,45,false,foot+1,cx)
   }else if(h>w*1.7){
     const n=Math.ceil(h/161);
     for(let i=0;i<n;i++)place(2,cx,y+h*(i+1)/n,w*1.11,h/n+11,false,y+h*(i+1)/n-2);
     if(x!==324)place(3,cx,y+15,w*.92,w*1.63);
     place(4,cx,foot+1,w*.87,w*1.76)
   }else place(3,cx,foot,w*1.05,w*1.98)
 }
 for(const [x,y,a,b,t] of jadeProps){
   if(t>=3)continue;
   // 宫门石础低于初始队形，不让右侧同伴看起来站在柱顶。
   // 西渠这处树穴原本嵌在墙中。沿用同一脚印，在墙根前铺一簇低矮的苔石。
   if(x===499&&y===929)place(7,x-2,y+b,24,12);
   else if(t===2)place(3,x,y+b*.56,a*1.97,a*(y>1100?2.54:4.36));
   else {
     // 树根偏向图集左侧，翻转和缩放后仍应落在各自的圆形树穴中。
     const lowMaple=x===735&&y===1122;
     const flip=x<400||x>1340||lowMaple;
     place(t+5,x+(flip?-1:1)*a*(t?.19:.31),y+b*.58,a*(t?2.78:2.98),a*(lowMaple?2.66:3.23),flip)
   }
 }
 return items.sort((a,b)=>a.z-b.z)
})();
function jadeDrawPiece(c,images,p){
 const image=images[p.t>=5?1:0];
 c.save();c.translate(p.x,p.y);if(p.flip)c.scale(-1,1);
 c.drawImage(image,...jadeBoxes[p.t],-p.w*.5,-p.h,p.w,p.h);
 // 北殿、南门的火灯和西庭的青灯能隔墙辨向。
 if(p.t===4&&p.warm){
   c.scale(p.w/22,p.h/45);
   const light=c.createLinearGradient(0,-31,0,-19);
   light.addColorStop(0,'#c76724');light.addColorStop(.5,'#fffaa0');light.addColorStop(1,'#e98628');
   c.fillStyle=light;c.fillRect(-3.68,-29.1,7.3,9.15);
   c.fillStyle='#ebb855';c.fillRect(-6.1,-29.4,1.5,9.1);c.fillRect(4.3,-29.4,1.6,9.1)
 }
 c.restore()
}

// 近景与地图上三个地标使用相同的底边、大小和图集分格。
const palaceCells=[[36,21,483,464],[536,4,465,481],[1051,0,450,484],[123,500,283,491],[526,515,471,456],[1034,510,468,471]];
const palaceMonuments=jadeProps.filter(p=>p[4]>=3).map(([x,y,,ry,k])=>{
 const w=k===3?61:62;
 return {x,y:y+ry*.58,w,h:k===3?69:72,type:k-3}
});

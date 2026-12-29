// 图面坐标，地面只留投影。船、帆和礁石与人物共用脚点排序，海图单独绘全景。
const liuboDecor=(()=>{
 const box=[[12,0,1523,328],[38,330,713,385],[767,423,766,249],[5,716,497,302],[536,675,442,349],[1025,680,499,344]];
 const pieces=[],cover=jadeCover(sprite);
 let sprites;
 function add(i,x,y,w,h,flip=false,foot=x,span=w,set=pieces){
   set.push({i,x,y,w,h:h||w*box[i][3]/box[i][2],flip,foot,span})
 }
 // 画面中桅根在图宽的约 18% 处。将根放进船体碰撞区，旗面允许悬在可走区域上空。
 for(const [x,y,w,h] of jadeWalls){
   const small=w<100;
   add(1,small?x+w-41:x+63,y+h*.55,small?81:123,small?56:72,small,0,0);
   add(small?2:0,x+w/2,y+h,small?w+2:w+12,small?35:47)
 }
 for(const [x,y,w,h,type] of jadeProps){
   if(x===104||x===145){add(1,x+32,y+h*.7,100,71,false,x,w*2);continue}
   if([235,344,548,747,1078,447].includes(x)){add(5,x,y+h*.72,w*2.06,h*3.06,x!==235);continue}
   const coral=(type===1&&y>440&&x>600)||[1364,1392,1449,1028,239,638,847,1239].includes(x);
   add(coral?4:3,x,y+h*(coral?.8:.7),w*(coral?2.26:1.97),h*(coral?3.85:2.25),x%3===0)
 }
 // 远处轮廓的根部完全落在可走边界之外。
 const far=[];
 for(const [x,y,w,i] of [[51,118,72,3],[137,88,52,3],[431,39,47,3],[536,57,63,3],[601,77,67,3],
   [901,30,45,4],[1100,25,55,3],[1462,71,79,4],[1554,129,63,3],[1566,442,60,3],
   [1571,775,62,4],[1523,998,78,4],[1343,1096,86,3],[1167,1098,45,4],[775,1109,78,3],
   [543,1107,113,2],[212,1112,97,3],[61,1069,89,3],[18,966,69,3],[15,708,57,3],
   [29,403,61,3],[20,370,38,4]]){
   add(i,x,y,w,0,x%2===0,x,w,far)
 }
 pieces.sort((a,b)=>a.y-b.y);
 function sprite(c,item,g,atlas){
   const {w,h,i,x}=item;
   c.save();
   if(item.flip)c.scale(-1,1);
   if(i===1){
     // 帆尖和下一行的红珊瑚在图集中错开，裁掉帆布右下空角。
     c.beginPath();c.moveTo(-w/2,-h);c.lineTo(w/2,-h);c.lineTo(w/2,-h*.16);
     c.lineTo(w*.305,-h*.085);c.lineTo(w*.14,0);c.lineTo(-w/2,0);c.closePath();c.clip()
   }
   c.drawImage(sprites,...box[i],-w*.5,-h,w,h);
   if(i===5&&!atlas){
     const r=8+Math.sin(g.t*2.4+x)*.65;
     const light=c.createRadialGradient(w*.27,-h*.67,0,w*.27,-h*.67,r);
     light.addColorStop(0,'#ffd777cf');light.addColorStop(1,'#ff982000');
     c.fillStyle=light;c.fillRect(w*.27-r,-h*.67-r,r*2,r*2)
   }
   c.restore()
 }
 function ground(c,g,im,x0,y0,x1,y1,atlas){
   sprites=im;
   if(!atlas)liuboUndertow(c,g,x0,y0,x1,y1);
   if(!atlas)cover.begin();
   for(const set of [far,pieces])for(const item of set){
     const {x,y,w,h,span,foot,i}=item;
     if(x+w*.6<x0||x-w*.6>x1||y+6<y0||y-h>y1)continue;
     if(span){
       c.save();c.translate(foot,y);c.scale(1,Math.max(3,i===0||i===2?h*.36:span*.19)/(span*.58));
       const shade=c.createRadialGradient(0,-1,0,0,-1,span*.58);
       shade.addColorStop(0,'#170d0c9b');shade.addColorStop(.67,'#170d0c6c');shade.addColorStop(1,'#170d0c00');
       c.fillStyle=shade;c.fillRect(-span*.6,-span*.61,span*1.2,span*1.2);c.restore()
     }
     if(atlas||set===far){
       c.save();c.translate(x,y);sprite(c,item,g,atlas);c.restore()
     }else cover.add(item)
   }
 }
 ground.cover=cover;
 return ground
})();
const jadeOcclusion=liuboDecor.cover;

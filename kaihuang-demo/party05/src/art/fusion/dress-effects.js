
// 时装演出只读姿势、战斗时钟与预警。用角色脚点作局部原点，预警期间压低亮度并收起宽尾迹。
// 大地图三套衣服共用六种柔光和四种绸带。按固定颜色缓存，不按坐标或动作时间追加。
const fieldLights=new Map();
function dressLight(col,strip){
 const key=(strip?'s':'r')+col;
 let tile=fieldLights.get(key);
 if(!tile){
   tile=strip?mkCv(128,4):mkCv(112,112);
   const b=tile.getContext('2d',{willReadFrequently:true});
   const shade=strip?b.createLinearGradient(0,0,128,0):b.createRadialGradient(56,56,0,56,56,56);
   shade.addColorStop(0,col);shade.addColorStop(strip?.7:.4,col+(strip?'a1':'88'));shade.addColorStop(1,col+'00');
   b.fillStyle=shade;b.fillRect(0,0,tile.width,tile.height);
   fieldLights.set(key,tile)
 }
 return tile
}
function dressGlow(c,x,y,L,o,s,g){
 const n=silkDressId(L.dress);
 if(!n||o.riding||o.qsw?.swim||L.skyHarness||o.effects===false)return;
 const cap=(x,min,max)=>Math.min(max,Math.max(min,x));
 const t=o.t||0,v=cap(o.mv||0,0,1),ph=o.walk||0;
 const q=o.cue,charge=q?.charging?cap(q.p*1.9,0,1):0,sw=q&&!q.charging?Math.sin(q.p*Math.PI):0;
 const hit=cap(o.hit||0,0,1);
 const hot=g?.player&&g.zones?.some(z=>inZone(z,g.player.x,g.player.y,6));
 const e=cap(.27+v*.56+sw*.94+charge*.79+hit,0,1.2),energy=e*(hot?.64:1);
 const sin=Math.sin,cos=Math.cos,pulse=.5+.5*sin(3.5*t);
 const a=1+energy*.14,b=.8*energy+v*.28;
 const ink=[null,['#10e9c9','#bcffd2','#fff2a2','#177b6d'],['#ff5e20','#ffe066','#fffacf','#dc2727'],['#648cff','#89faff','#fff7cf','#a261ff']][n];
 const [base,light,white,dark]=ink;
 c.save();c.translate(x,y);c.scale((o.dir||1)*s,s);
 c.lineCap='round';c.lineJoin='round';
 // 战场和团本留出队友轮廓，脚下有预警时进一步收窄并压低亮度。
 const field=g?.kind==='field'&&typeof document!=='undefined';
 const group=hot||g?.raid||g?.kind==='bg'||g?.party?.length>5;
 const alpha=c.globalAlpha*(hot?.26:group?.66:1);
 function path(d,fill,line,width,k=1){
   const p=path05(d);c.globalAlpha=k*alpha;
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
 }
 function round(X,Y,R,col,k){
   c.globalAlpha=k*alpha;
   if(field){
     if(R>0)c.drawImage(dressLight(col,false),X-R,Y-R,2*R,2*R);
     return
   }
   const g=c.createRadialGradient(X,Y,0,X,Y,R);
   g.addColorStop(0,col);g.addColorStop(.4,col+'88');g.addColorStop(1,col+'00');
   c.fillStyle=g;c.fillRect(X-R,Y-R,R*2,R*2)
 }
 function xf(x,y,angle,sx,sy,draw){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy);draw();c.restore()
 }
 function spark(x,y,r,col,k=1){
   xf(x,y,.11,r,r,()=>path('M0 -1.5 Q.05 -.1 1.11 0 Q.1 .09 0 1.5 Q-.1 .1 -1.11 0 Q-.08 -.09 0 -1.5',col,null,0,k))
 }
 function leaf(x,y,angle,r,k){
   xf(x,y,angle,r,r,()=>{
     path('M-6 0 Q-1 -3 5 0 Q3 2 -6 0',base,light,.22,k);
     path('M-5 0 Q2 .35 5 0 Q3 2 -5 0',white,null,0,k)
   })
 }
 function ribbon(x,y,dx,dy,arch,w,k,col,lit){
   c.beginPath();c.moveTo(x,y);
   c.bezierCurveTo(x+dx*.37,y+arch-w,x+dx*.59,y+dy-arch-w,x+dx,y+dy);
   c.bezierCurveTo(x+dx*.57,y+dy-arch+w,x+dx*.37,y+arch+w,x,y);
   c.globalAlpha=alpha*k;
   if(field){
     c.save();c.clip();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
     c.drawImage(dressLight(col,true),0,-36,Math.hypot(dx,dy),72);c.restore()
   }else{
     const shade=c.createLinearGradient(x,y,x+dx,y+dy);
     shade.addColorStop(0,col);shade.addColorStop(.7,col+'a1');shade.addColorStop(1,col+'00');
     c.fillStyle=shade;c.fill()
   }
   c.beginPath();c.moveTo(x,y);
   c.bezierCurveTo(x+dx*.37,y+arch,x+dx*.59,y+dy-arch,x+dx*.91,y+dy);
   c.globalAlpha=alpha*k*.88;c.lineWidth=.72;c.strokeStyle=lit;c.stroke()
 }
 const cy=-34+v*sin(ph*2)*1.8;
 if(group){
   const limit=hot?.49:.58;
   c.translate(0,cy);c.scale(n===2?limit:limit*.79,.62);c.translate(0,-cy);
 }
 c.globalCompositeOperation='screen';
 round(-17,cy,32+12*energy,base,.27+.35*energy);
 round(0,-49,23,light,.25+.12*pulse);
 if(n===1){
   // 青篁，长短两道风绸和卷叶。积蓄与出手时浮现一笔竹枝。
   ribbon(-10,cy,-50-61*b,-1+10*sin(5*t),18*sin(4*t),6,.84,base,light);
   ribbon(-13,cy+7,-44-45*b,9+7*cos(t*4),-13+8*cos(t*5),2.7,.63,light,white);
   // 迎风的玉燕在跑动、蓄力时展翅，冲撞预警时收回。
   const flock=cap(.55*v+.78*charge+sw,0,1);
   if(!hot&&flock>.025){
     const X=-54-14*v+5*sin(4*t),Y=cy-16+6*cos(3*t);
     const tilt=-.12+.2*sin(4*t);
     xf(X,Y,tilt,.66+.21*flock,.66+.18*flock,()=>{
       const wing=.38+.67*sin(12*t);
       round(0,0,17,base,.6*flock);
       c.globalCompositeOperation='source-over';
       xf(-1,0,-.16,1,.8-wing*.33,()=>path('M-1 1Q-5 -8 -14 -18Q0 -13 5 0Z',base,light,.46,.77*flock));
       path('M-20 4 L-5 -1 L4 -2 Q8 -7 12 -3 L17 -2 L11 -1 Q7 4 -2 2 L-17 10 L-10 3Z',light,white,.4,flock);
       xf(0,0,.06,1,wing,()=>{path('M5 0Q-2 -9 -22 -23L-16 -9L-18 -11Q-8 5 5 0Z',base,white,.75,flock);
         path('M3 0L-20 -20L-11 -5Z',light,null,0,flock)});
       path('M4 -1L9 -4L12 -3Z','#ff9b41',white,.45,flock);
       c.globalCompositeOperation='screen';
       spark(9,-3,1.7,white,flock);spark(-20,4,2,light,flock)
     })
   }
   const bloom=.21+.51*charge+sw*.73;
   xf(-20,cy-2,-.22+.055*sin(t*3),a,a,()=>{
     path('M3 9 Q-13 -20 -49 -29 M-18 -11 Q-30 -24 -24 -39',null,light,.54,bloom);
     for(let i=0;i<8;i++)leaf([-19,-24,-26,-32,-35,-41,-44,-27][i],[-19,-29,-35,-24,-19,-27,-22,-22][i],i%2?.92:-.8,i%3?.84:1.22,bloom)
   });
   for(let i=0;i<13;i++){
     const f=(i*.618+t*(.56+.44*v)+.04*sin(t*2+i))%1;
     const X=-14-(35+72*b)*f,Y=cy+13*sin(i*9+f*5+t*.85)-27*f*(.34+sin(i*3.5));
     leaf(X,Math.min(-8,Y),.58*cos(t*6+i)+f*.93,(.5+.35*sin(i*36))*sin(f*Math.PI),.94);
     if(i%3===0)spark(X+6,Y-3,1.6,white,sin(f*Math.PI))
   }
 }else if(n===2){
   // 赤帝，火羽从肩胛依次张开，羽心的亮色随发力升起。
   const open=cap(.33+v*.28+charge*.66+sw*.87,0,1.16);
   round(-36,cy-12,32+sw*10,base,.52*open);
   xf(-16,cy+2,.22+.19*sin(t*4)-open*.29,.56+open*.64,.52+.57*open,()=>{
     for(let j=4;j>=0;j--){
       xf(0,0,.52-.219*j+.04*sin(t*8+j),1-.079*j,1-j*.056,()=>{
        const tail=sin(t*8-j)*4;
        path('M0 5 Q-31 8 -61 '+(-17+tail)+' L-49 -14 Q-61 -21 -69 '+(-37+tail)+' Q-55 -22 -39 -21 Q-9 -16 0 5',dark,base,.67,.88);
        path('M-1 4 Q-21 3 -51 -14 L-39 -13 Q-56 -20 -61 '+(-29+tail)+' Q-46 -18 -37 -18 Q-22 -17 -1 4',base,light,.48,.82);
        path('M-5 3 Q-17 1 -36 -10 L-26 -7 Q-40 -14 -46 -19 Q-19 -12 -5 3',light,null,0,.93)
       })
     }
   });
   for(let i=0;i<21;i++){
     const u=(i*.618+t*(.7+i%5*.15))%1,k=sin(u*Math.PI);
     const X=-18-32*(i%5)*.21-(16+52*v)*u+4*sin(t*6+i),Y=-13-i%4*6-u*(32+23*open);
     xf(X,Y,-.5-.18*sin(t*3+i)-v*.62,k,k,()=>{
       path('M0 -6 Q-4 -2 -.2 1 Q2 1 1 -3 L-.1 -2Z',i%4?base:light,null,0,k);
       path('M0 -3 L1 1 -1 0Z',white,null,0,.91)
     })
   }
 }else{
   // 司命，倾转的双轨和三枚彗星。仅用上半身轨迹，避免出现类似范围技能的地圈。
   const orbit=30+8*energy;
   for(let j=0;j<2;j++){
     const k=j===0?1:-1;
     xf(-4,cy-5,k*(.64+.13*sin(t*.85)),1,1,()=>{
       c.beginPath();c.ellipse(0,0,orbit+4,12,0,0,Math.PI*2);
       c.lineWidth=.59;c.strokeStyle=j?white:light;c.globalAlpha=.58*alpha;c.stroke();
       for(let l=0;l<2;l++){
         const u=t*(1.75+j*.27)+l*Math.PI+j*1.14;
         const X=cos(u)*(orbit+4),Y=sin(u)*12;
         c.beginPath();c.ellipse(0,0,orbit+4,12,0,u-.8,u);
         c.globalAlpha=alpha;c.lineWidth=1.48;c.strokeStyle=j?light:'#a392ff';c.stroke();
         round(X,Y,7.5,j?light:base,.79);spark(X,Y,3.7,white)
       }
     })
   }
   ribbon(-12,cy+3,-53-58*b,2+11*sin(4*t),-17*cos(t*3),7,.71,dark,light);
   ribbon(-17,cy,-46-47*b,17*sin(2*t),8*sin(4.9*t),3.2,.68,light,white);
   let last;
   for(let j=0;j<13;j++){
      const f=(j*.618+t*(.47+.39*v))%1, X=-15-(38+56*b)*f,Y=cy+16*sin(j*9.7+f*3)-10*f;
      if(last&&j%3&&Math.abs(X-last[0])<42){
        c.beginPath();c.moveTo(...last);c.lineTo(X,Y);c.lineWidth=.45;c.strokeStyle=light;c.globalAlpha=alpha*.42;c.stroke()
      }
      const r=(1+2.75*(j%4===0))*sin(f*Math.PI);
      spark(X,Y,r,j%2?white:light);
      round(X,Y,r*2.2,base,.72);last=[X,Y]
   }
 }
 // 射出、挥砍和读条结束的短光弧。弧面留在人物后方，箭头和怪物模型由原渲染器绘制。
 if(charge>.02||sw>.01||hit>.01){
   const k=Math.max(charge*.48,sw,hit),rot=sw*.32-.2;
   xf(0,cy,rot,a,a,()=>{
     c.strokeStyle=light;c.lineWidth=.94;c.globalAlpha=.78*k*alpha;
     c.beginPath();c.arc(0,0,26+12*k,2.24,5.21);c.stroke();
     for(let i=0;i<7;i++){
       const ang=i*.47+2.21+.18*sin(t*5),d=25+10*k+3*sin(t*4+i),X=cos(ang),Y=sin(ang);
       c.beginPath();c.moveTo(X*d,Y*d);c.lineTo(X*(d+6*k),Y*(d+6*k));c.stroke();
       spark(X*d,Y*d,.7+k,white,k)
     }
   });
   if(!hot&&sw>.08){
     round(21,cy+1,16,base,sw*.76);
     spark(24,cy,6*sw,white);
     for(let i=0;i<4;i++)ribbon(23,cy,(13+sw*21),(-11+i*7)*sw,0,1,.59*sw,base,light)
   }
 }
 c.restore()
}

// 十八幅地标的近景。坐标沿用 QXY 的 864 × 400 构图，山路与碰撞由原章管理。
// 送药的事已经了结：绳梯放下、铁炉烧着、雪驿亮灯，画面停在这时候。
const MountainLife=(()=>{
 const X=.85,Y=X*.62,ink='#382c30',gold='#d9ac66',snow='#efefff',rope='#a97a51';
 const {sin,cos,PI}=Math,clamp01=x=>Math.max(0,Math.min(1,x));
 const front=[],looks=new Map();
 let scene;
 function stand(x,y,w,h,paint,id=scene){
   const p=QXY(id,x,y);
   front.push({x:p.x,y:p.y,w,h,paint})
 }
 function add(list){for(const o of front)list.push([o.y,54,o])}
 function prop(c,o){
   const z=VIEW.z/X,[x,y]=W2S(o.x,o.y);
   if(x< -o.w*z||x>LW+o.w*z||y< -16||y>LH+o.h*z)return;
   const p=G.player,dx=Math.abs(p.x-o.x)*X,dy=(o.y-p.y)*Y;
   c.save();c.translate(x,y);c.scale(z,z);c.lineJoin=c.lineCap='round';
   if(!Flight.active&&dy>=0&&dy<o.h&&dx<o.w/2)
     c.globalAlpha*=1-.7*clamp01(Math.min((o.h-dy)/12,(o.w/2-dx)/14));
   o.paint(c);c.restore()
 }
 function draw(c,g){
   front.length=0;
   if(!/^s\d\d$/.test(g?.ridge?.id))return;
   const z=VIEW.z/X;
   for(const p of QAll){
     const paint=places[p.id];if(!paint)continue;
     const [x,y]=W2S(p.x,p.y);
     if(x< -478*z||x>LW+478*z||y< -249*z||y>LH+249*z)continue;
     scene=p.id;
     c.save();c.translate(x-432*z,y-200*z);c.scale(z,z);
     c.lineCap=c.lineJoin='round';paint(c,NOW);c.restore()
   }
   passCable(c,NOW,z)
 }
 // 画笔尺寸为设计像素。索、木、红绸和冰都用原画上的受力点或落脚点。
 function dot(c,x,y,rx,ry,fill,edge,w=1,a=0){
   c.beginPath();c.ellipse(x,y,rx,ry,a,0,2*PI);c.fillStyle=fill;c.fill();
   if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 function path(c,points,color,w=1,fill){
   c.beginPath();c.moveTo(points[0],points[1]);
   for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(color){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 }
 function glow(c,x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function cord(c,x,y,a,b,d=5,size=3){
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+a)*.5,(y+b)*.5+d*2,a,b);
   c.lineWidth=size+1.4;c.strokeStyle=ink;c.stroke();c.lineWidth=size;c.strokeStyle=rope;c.stroke();
   c.lineWidth=size*.38;c.strokeStyle='#efd49e';c.stroke()
 }
 function post(c,x,y,h=31){
   path(c,[x,y,x,y-h],ink,10);path(c,[x,y,x,y-h],'#845333',8);
   path(c,[x-2,y-2,x-2,y-h],'#bc8751',1.5);
   for(let i=4;i<=9;i+=2.5)path(c,[x-4,y-h+i,x+4,y-h+i-.6],gold,1.8);
   dot(c,x,y-h,5.4,2.6,snow,ink)
 }
 function ribbon(c,x,y,w,t,h=5){
   const up=[],down=[];
   for(let i=0;i<=12;i++){
     const f=i/12,u=x+w*f,v=y+f*(7+4*sin(t*2)+6*sin(t*4-f*5));
     up.push(u,v);down.unshift(u,v+h*(1-f*.53))
   }
   path(c,up.concat(down),'#783327',1,'#b44232');path(c,up,'#ef8a5b',.9)
 }
 function ladder(c,x,y,h,t,step=13){
   const points=[];
   for(let i=0;i<=h;i+=step){
     const u=x+sin(t*1.7+i*.017)*i*.027;
     points.push([u,y+i]);if(i===0)continue;
     const [a,b]=points[points.length-2];
     for(const d of [-12,12])cord(c,a+d,b,u+d,y+i,0,2);
     path(c,[u-14,y+i,u+14,y+i-.6],ink,5);
     path(c,[u-14,y+i-1,u+14,y+i-1.6],'#c29260',2.6)
   }
 }
 function wisps(c,x,y,h,t,r=11,drift=10){
   c.save();
   for(let i=0;i<12;i++){
     const k=(t*.45+i/12)%1,a=x+k*(drift+r*sin(5*k+t+i*.13)),b=y-h*k;
     c.globalAlpha=sin(PI*k)*.42;glow(c,a,b,r*(.5+k),'#fff9ede6')
   }
   c.restore()
 }
 function flame(c,x,y,r,t){
   glow(c,x,y-r*.28,r*(2.2+.14*sin(t*11)),'#ff731e6b');
   for(let i=-2;i<=2;i++){
     const u=x+i*r*.28,h=r*(.9-.1*Math.abs(i)+.27*sin(t*10+i));
     c.beginPath();c.moveTo(u-r*.21,y);c.quadraticCurveTo(u-r*.3,y-h*.34,u+.18*r*sin(i+t*8),y-h);
     c.quadraticCurveTo(u+r*.22,y-h*.3,u+r*.17,y);
     c.fillStyle=i%2?'#ffc242cc':'#fd8630dc';c.fill();
     dot(c,u,y-3,r*.13,h*.21,'#ffe785c7')
   }
 }
 function ripple(c,x,y,r,t){
   const k=t-Math.floor(t);
   c.save();c.globalAlpha*=sin(PI*k)*.85;
   c.beginPath();c.ellipse(x,y,r*(.6+k),r*(.6+k)*.34,0,.24,2.88);
   c.strokeStyle='#e0f7ff';c.lineWidth=1.5-k*.8;c.stroke();c.restore()
 }
 function tracks(c,x,y,a,b,step=17,scale=1){
   const d=Math.hypot(a-x,b-y),angle=Math.atan2(b-y,a-x);
   c.save();c.translate(x,y);c.rotate(angle);
   for(let i=0;i<d;i+=step){
     const v=(Math.floor(i/step)%2?1:-1)*4.1;
     dot(c,i,v,5.2*scale,2.8*scale,'#4950687a','#e7efffc4',1.5);
     dot(c,i-5*scale,v,1.1*scale,2*scale,'#4753717a')
   }
   c.restore()
 }
 function packageBox(c,x,y,w=34){
   c.save();c.translate(x,y);c.scale(w/36,w/36);
   dot(c,0,-1,20,4,'#31243a45');
   path(c,[-18,-3,-17,-15,-11,-20,12,-20,18,-15,17,-3,11,0,-12,0],ink,1.6,'#3b5575');
   path(c,[-16,-14,-10,-19,10,-19,16,-14],null,0,'#768dac');
   for(const u of [-10,10])path(c,[u+3,-19,u,-14,u,-1],gold,2);
   path(c,[-7,-12,7,-13,7,-4,-7,-3],ink,.8,'#eddaab');
   dot(c,0,-8,2.7,1.7,'#a33c2b');c.restore()
 }
 function person(c,name,t,dir,moving,feature){
   if(!looks.has(name)){
     const base=FIG.look('zhong','plain');
     base.O={...base.O,body:'tunic',c1:name==='驿卒 老五'?'#536287':'#617876',c2:'#27304d',c3:'#ceb287'};
     looks.set(name,KH_FUSION.companion(base,name))
   }
   const L=looks.get(name);
   L.mittens=feature==='mittens';
   drawHuman(c,0,0,L,{passive:true,s:X,t,dir,mv:moving?1:0,walk:t*8,act:''})
 }
 // 镇上、溪口和驿站用同一辆药橇与坐犬。按原图边缘裁切，图外没有底板。
 function freight(c){
   const im=IMAGES.qforge;
   if(!im)return;
   dot(c,0,-4,44,7,'#30203445');
   c.save();c.scale(.50,.50);c.translate(-1235,-525);
   c.beginPath();c.moveTo(1144,479);c.quadraticCurveTo(1148,458,1170,458);c.lineTo(1179,465);
   c.lineTo(1184,447);c.quadraticCurveTo(1190,430,1214,431);
   c.lineTo(1264,424);c.quadraticCurveTo(1305,424,1309,450);
   c.lineTo(1311,476);c.lineTo(1330,502);c.lineTo(1211,526);
   c.quadraticCurveTo(1185,525,1178,504);c.quadraticCurveTo(1141,507,1144,479);
   c.lineTo(1157,476);c.quadraticCurveTo(1160,496,1177,492);c.lineTo(1182,482);
   c.lineTo(1169,471);c.lineTo(1157,476);c.closePath();
   c.clip('evenodd');c.drawImage(im,0,0,1840,855);c.restore()
 }
 function dog(c,t,bell,run=false){
   dot(c,0,0,17,4,'#40345042');
   if(!run&&IMAGES.qforge){
     c.save();c.scale(.55,.55);c.translate(-1385,-506);
     c.beginPath();c.moveTo(1371,441);c.lineTo(1377,447);c.lineTo(1387,438);
     c.quadraticCurveTo(1390,449,1391,455);c.lineTo(1403,480);
     c.quadraticCurveTo(1426,486,1409,505);c.lineTo(1364,506);c.lineTo(1371,478);
     c.lineTo(1367,463);c.lineTo(1359,452);c.lineTo(1369,448);c.closePath();
     c.clip();c.drawImage(IMAGES.qforge,0,0,1840,855);c.restore()
   }else{
     for(const k of [-1,1])for(const s of [-1,1]){
       const x=k*10,d=sin(t*13+s*1.57+k)*5;
       path(c,[x,-14,x+d*.45,-7,x+d,-Math.max(0,sin(t*13+k)*s*4)],ink,5);
       path(c,[x,-14,x+d*.45,-7,x+d,-1-Math.max(0,sin(t*13+k)*s*4)],s<0?'#92512d':'#f0cf94',3)
     }
     c.save();c.translate(0,-Math.abs(sin(t*13))*2);
     path(c,[11,-17,19,-20,21,-25+sin(t*8)*2,17,-28],ink,6);
     path(c,[11,-17,19,-20,21,-25+sin(t*8)*2,17,-28],'#edb56d',4);
     dot(c,1,-15,15,7,'#b4753f',ink,1.4);
     path(c,[-23,-22,-17,-24,-16,-31,-11,-26,-6,-30,-5,-19,-10,-11,-17,-14],ink,1.5,'#d99751');
     path(c,[-22,-22,-14,-21,-11,-17,-6,-19,-9,-11,-17,-15],null,0,'#fae1b9');
     dot(c,-15,-23,1.2,1.3,ink);dot(c,-23,-22,1.5,1.2,ink);c.restore()
   }
   path(c,[-9,-19,1,-23],'#752d21',2.2);
   if(bell)dot(c,-8+sin(5*t)*.9,-17,2.4,2.8,'#ffdb76',ink,.9)
 }
 function rig(c,x,y){
   for(const d of [-1,1]){
     dot(c,x+d*28,y,14,4,'#43384f49');post(c,x+d*28,y,84);
     path(c,[x+d*28,y-47,x+d*6,y-76],ink,8);
     path(c,[x+d*28,y-47,x+d*6,y-76],'#93603a',5)
   }
   path(c,[x-39,y-80,x+39,y-80],ink,12);
   path(c,[x-39,y-81,x+39,y-81],'#895035',8);
   path(c,[x-39,y-85,x+39,y-85],snow,4);
   dot(c,x,y-78,10,10,'#412f2a',ink,2);dot(c,x,y-78,6,6,'#98714d',gold,1.6);
   dot(c,x,y-78,2.2,2.2,'#edcd8c')
 }
 function basket(c,x,y,t){
   c.save();c.translate(x,y);c.rotate(.09*sin(t*2.2));
   for(const d of [-1,1]){
     cord(c,0,1,d*16,27,0,1.7);
     ribbon(c,d*7,43,37+d*4,t+d,4)
   }
   dot(c,0,0,7,7,'#704326',ink,2);dot(c,0,0,3,3,gold);
   path(c,[-19,27,-16,44,-8,47,9,47,16,44,19,27],ink,1.8,'#aa6c36');
   for(let i=-13;i<=14;i+=5)path(c,[i,30,i*.88,45],'#694027',1.8);
   for(let y=32;y<=43;y+=4)path(c,[-16,y,16,y],'#ebbd75',1.6);
   path(c,[-20,29,-15,22,-7,20,10,20,19,25,20,31,-18,31],ink,1.5,'#435e79');
   path(c,[-15,24,-6,21,8,21],'#a0c2d7',1.3);
   for(const dx of [-10,10])path(c,[dx,21,dx,45],gold,1.9);
   c.restore()
 }
 function passCable(c,t,z){
   // 两条长途主路在此交会。架脚错开山口的通行带，篮子沿同一条索上升。
   const [x,y]=W2S(1328,565);
   if(x< -124*z||x>LW+335*z||y< -60*z||y>LH+435*z)return;
   c.save();c.translate(x,y);c.scale(z,z);c.lineJoin=c.lineCap='round';
   const shade=c.createLinearGradient(0,-74,-268,-379);
   shade.addColorStop(0,'#433330');shade.addColorStop(.64,'#514544bb');shade.addColorStop(1,'#655c5800');
   for(const d of [0,-9])path(c,[0,-78+d,-279,-388+d],shade,2.5);
   stand(432+(1328-QPts.s04.x)*X,200+(565-QPts.s04.y)*Y,80,90,g=>rig(g,0,0),'s04');
   {
     const k=(t%8)/8;
     c.save();c.globalAlpha=clamp01(Math.min(k*12,(1-k)*5));basket(c,-279*k,-78-310*k,t);c.restore();
     for(let i=0;i<5;i++){
       const a=t*1.65+i*1.3,u=-65+76*cos(a),v=-143+23*sin(a)-i*15,h=4*sin(9*t+i);
       path(c,[u-8,v-h,u,v,u+8,v-h-2],'#323748',1.8)
     }
   }
   c.restore()
 }
 const places={
   s01(c,t){
     glow(c,108,109,37+2*sin(3*t),'#ff884c6e');
     stand(516,280,44,42,g=>dog(g,t,true));
     tracks(c,637,241,807,216,12,.68);
     ribbon(c,251,118,22,t,2.7)
   },
   s02(c,t){
     for(const [x,y,w] of [[188,43,24],[366,69,18],[510,50,28],[680,79,20],[802,34,17]])
       ripple(c,x,y,w,t*.37+x*.013);
     // 铜铃原本绘在岸石上。取走后以相邻的细砾和雪泥覆盖，不改变船舷。
     {
       const im=IMAGES.s02;
       const edge=[155,175,177,154,196,144,209,131,221,134,222,151,244,166,283,165,286,181,
         253,187,256,194,270,207,256,214,218,193,200,202,170,196];
       for(let i=2;i>=0;i--){
         c.save();c.globalAlpha=1/(1+i);
         path(c,edge.map((n,j)=>n+(n-(j%2?172:218))*i*.053),null);c.clip();
         c.drawImage(im,515,191,200,122,132,120,174,104);c.restore()
       }
       tracks(c,203,188,282,190,18,.85)
     }
   },
   s03(c,t){
     glow(c,229,48,24+2*sin(t*3),'#ffc36566');
     ladder(c,585,234,117,t*.65);
     stand(467,276,40,41,g=>dog(g,t,false));
     tracks(c,738,221,700,146,14,.8);
     stand(128,179,36,23,g=>packageBox(g,0,0,32))
   },
   s04(c,t){
     tracks(c,364,299,113,234,19);tracks(c,344,245,268,142,19);
     tracks(c,278,165,85,232,17,.85)
   },
   s05(c,t){
     path(c,[471,130,518,91],ink,7);path(c,[471,129,518,90],'#976539',4);
     tracks(c,513,142,706,227);
     stand(407,143,39,25,g=>packageBox(g,0,0));
     for(let i=0;i<1;i++){
       const u=249+18*i+sin(t*2+i),v=141-8*i;
       dot(c,u,151-8*i,13,3,'#47506055');
       for(const d of [-1,1])dot(c,u+5*d,149-8*i,3.1,8,'#5e8174','#405c57',1,.94*d);
       path(c,[250+18*i,151-8*i,u,v],'#395342',2);
       for(let j=-2;j<=2;j++)dot(c,u+j*2.2,v,3,i?7:4.6,'#fefff1','#8797b4',.7,j*.42);
       dot(c,u,v,2,1.6,'#efbe55')
     }
   },
   s06(c,t){
     for(const [x,y] of [[195,183],[275,209],[356,202],[477,189],[555,209],[641,192]])
       ripple(c,x,y,14,t*.67+x);
     for(let j=0;j<3;j++){
       const x=50+j*17,y=289-j*14;
       if(j)cord(c,x-17,y-4,x,y-18,2,2.2);
       post(c,x,y,23)
     }
     tracks(c,131,185,10,203,14)
   },
   s07(c,t){
     glow(c,61,204,82+6*sin(4*t),'#ff5e1768');
     for(let i=0;i<7;i++){
       const k=(t*.22+i*.17)%1;
       const x=63-32*k+11*sin(k*11),y=112+k*165;
       path(c,[x,y,x-3,y+7,x+1,y+12],'#ffdb7777',1.6)
     }
     wisps(c,784,180,89,t,20,30);
     path(c,[503,62,511,90],ink,6);path(c,[503,62,511,90],'#889aa8',3);
     dot(c,511,90,4,5,'#566476','#c2ccd0',2);
     stand(650,105,37,60,g=>person(g,'管道工',t,-1,false))
   },
   s08(c,t){
       flame(c,328,80,21,t);glow(c,324,102,75+sin(t*5)*4,'#ff8a3555');
       const hit=(t*1.6)%1;
       stand(341,183,51,53,g=>{
         dot(g,0,0,20,4,'#2a172650');
         path(g,[-13,0,-7,-15,10,-15,13,0],ink,1.4,'#6e5151');
         path(g,[-17,-12,-19,-21,18,-21,13,-14],ink,1.5,'#787c87');
         path(g,[-16,-22,14,-22],'#ffd786',2);
         g.save();g.translate(-25,-29);g.rotate(.24-Math.abs(sin(hit*PI))*.95);
         path(g,[0,0,26,0],'#713d21',4);path(g,[25,-6,25,2],ink,10);
         path(g,[25,-6,25,2],'#878792',7);g.restore();
         if(hit<.33)for(let i=0;i<7;i++){
           const x=hit*(i-2)*19,y=-22-hit*(45+i*8)+hit*hit*140;
           path(g,[x,y,x+2,y-2],'#ffca59',1.6)
         }
       })
     stand(555,246,96,52,freight);
     stand(497,247,42,59,g=>{
       person(g,'驿卒 老五',t,1,false,'mittens');
       txt(g,'驿卒 老五',0,-57,'600 10.5px '+FONT,'#e8d8ac','center',2.8)
     })
   },
   s09(c,t){
     for(const x of [143,709]){
       wisps(c,x,157,39,t,18,x>300?-12:13);
       for(let i=0;i<9;i++){
         const u=x+(i-4)*5.8,v=11+((t*88+19*i)%112);
         path(c,[u,v,u-1,v+18,u,v+26],'#c6ecff68',1+i%3*.6)
       }
     }
     // 绳从洞门下方绕行，留出正中的石阶和副本门。
     const line=[[550,249],[451,271],[340,267],[222,236],[148,205],[120,166]];
     for(let i=1;i<line.length;i++)cord(c,...line[i-1],...line[i],i===1?4:1.4,2.4);
     ladder(c,670,140,131,t)
   },
   s10(c,t){
     const wheel=IMAGES.qwheel;
     if(wheel){
       // 红补丁是远在云上的倒影，镜面始终留着冰纹。
       c.save();c.translate(415,139);c.scale(1,-.72);c.rotate(.215*t+.08*sin(t*.7)-.16);
       c.globalAlpha=.11+.10*(.5+.5*cos(t*.56));
       c.drawImage(wheel,934,48,779,784,-130,-130,260,260);c.restore()
     }
     ripple(c,123,229,11,t*.4);
     const u=579,v=239;
     // 从原画钓孔取冰壁和水面的质地，两条细裂纹接到围绳外侧的旧冰。
     const rim=[508,233,520,232,528,227,543,229,552,223,569,227,586,227,590,237,602,242,
       581,247,574,253,555,250,547,256,533,251,516,254,520,245];
     for(const crack of [[465,209,498,227,510,227,528,239],[573,243,598,241,617,248,647,247]]){
       path(c,crack,'#305366cc',2);path(c,crack,'#d0f0febb',.8)
     }
     c.save();path(c,rim,'#4e7280',3,'#39718c');c.clip();
     c.drawImage(IMAGES.s10,113,254,62,28,505,222,100,36);c.restore();
     for(let i=0;i<rim.length;i+=2){
       const x=rim[i],y=rim[i+1],r=3+i%4;
       path(c,[x-r,y,x-r*.5,y-r*.5,x+r*.4,y-2,x+r,y,x,y+2],'#90afb9',.7,'#dde8f5')
     }
     for(let i=0;i<4;i++)ripple(c,u+i*4-6,v,6,t*.69+i*.25);
     {
       const ring=[[506,236],[525,223],[583,219],[612,243],[572,269],[517,266],[506,236]];
       for(let i=1;i<ring.length;i++){
         const [x,y]=ring[i],[a,b]=ring[i-1];
         cord(c,a,b-17,x,y-17,4,2);post(c,x,y,24)
       }
       ribbon(c,517,248,22,t);tracks(c,481,240,343,192,15,.9)
     }
   },
   s11(c,t){
     // 轮毂、绕索和弧形的飞轮把手共用原画绞盘的中心。
     const a=t*.92,x=116+29*cos(a),y=124+33*sin(a);
     path(c,[116,124,x,y],ink,6);path(c,[116,124,x,y],'#b17c41',3);
     dot(c,x,y,5.4,5.4,gold,ink,1.4);
     const drop=(t*.65)%1;
     for(let j=0;j<2;j++){
       const u=418+j*32,k=(drop+.4*j)%1;
       dot(c,u,79+k*k*31,2,3.2,'#efa41b','#99511c',1);
       dot(c,u,111,4,1.6,'#eba438')
     }
     stand(451,231,96,52,freight)
   },
   s12(c,t){
     for(let i=0;i<3;i++){
       const a=t*(.9+i%4*.15)+i*1.8,x=103+i%3*94+50*sin(a)+18*cos(3*a);
       const y=85+22*sin(a*2)+38*(1+cos(a))*.5;
       c.save();c.translate(x,y);if(cos(a)<0)c.scale(-1,1);
       dot(c,-1,-3,3.3,1.5+Math.abs(sin(t*26+i))*2,'#eef5ffd6','#47546b',.7,-.65);
       dot(c,0,0,4,2.1,'#ecad2d',ink,1);
       path(c,[0,-1,0,1],ink,1.7);dot(c,3.3,0,1.5,1.5,ink);c.restore()
     }
     {
       ladder(c,687,42,117,t);
       const k=(t%12)/12;
       if(k<.8){
         const y=158-k*126;
         stand(687,y,38,58,g=>{
           g.globalAlpha*=clamp01(Math.min(k,.8-k)*14);
           person(g,'背篓药农',t,-1,true);packageBox(g,11,-11,22)
         })
       }
     }
   },
   s13(c,t){
     glow(c,586,54,29+sin(t*4)*2,'#ffcd6b68');
     for(let j=0;j<6;j++){
       const a=126+j*10+sin(t*2+j)*2;
       path(c,[124+j*10,110,a,141+j%3*5],'#899344',1.7)
     }
     {
       for(let i=0;i<3;i++){
         const x=65+i*52;
         dot(c,x,233,25,9,'#39233269');
         dot(c,x,230,24,9,'#936338','#57362b',1.5);
         dot(c,x,227,24,9,'#8e5530','#e5b677',1.6);
         for(let j=0;j<31;j++){
           const a=j*2.4;
           dot(c,x+cos(a)*Math.sqrt(j)*3.6,225+sin(a)*Math.sqrt(j)*1.06,3.8,1.55,
             ['#d05c33','#88a240','#eed78b'][i],['#a33c2c','#526827','#d09e57'][i],.75,a)
         }
       }
     }
     stand(250,216,45,33,g=>packageBox(g,0,0));
     wisps(c,716,159,47,t,9,14)
   },
   s14(c,t){
     // 风压弯枝头、松雪先散后落，奔袭后在岩石对面留下退回林间的一行脚印。
     const k=(t%5)/5;
     if(k<.53){
       c.save();c.globalAlpha=clamp01((.53-k)*9);
       for(let i=0;i<12;i++){
         const f=Math.max(0,k-i*.009),u=154+cos(i*3.8)*28+26*f,v=51+f*f*500;
         dot(c,u,v,2+i%4,1.6+i%3,'#f7fcffdb')
       }
       c.restore()
     }
     tracks(c,587,160,698,211,13,.66)
   },
   s15(c,t){
     tracks(c,132,186,186,61,17,.77);tracks(c,207,61,496,57,22,.67);
     cord(c,168,254,281,257,4,3);
     ribbon(c,240,257,31,t,4)
   },
   s16(c,t){
     for(const [i,[x,y]] of [[273,304],[638,311],[663,119],[211,87]].entries()){
       const r=40+7*sin(t*3-i*1.4);
       glow(c,x,y,r,'#ffd4658e')
     }
     {
       for(const x of [251,652])ribbon(c,x,29,81,t*.85+x,5);
       const k=(t*.45)%1;
       c.save();c.globalAlpha=sin(k*PI)*.46;
       for(const side of [-1,1]){
         const u=432+side*(26+k*72),v=252-k*57;
         path(c,[u-side*16,v+8,u,v,u+side*8,v-11],'#fff5b7',2.6)
       }
       c.restore()
     }
   },
   s17(c,t){
     flame(c,725,137,20,t);glow(c,425,150,65+3*sin(t*3),'#ffbc554b');
     const a=.035*sin(t*2);
     c.save();c.translate(585,61);c.rotate(a);cord(c,0,0,0,17,0,2);
     path(c,[-11,36,-7,23,-3,18,4,18,8,23,12,36],ink,1.8,'#bf873e');
     dot(c,0,36,12,3,'#56351e',gold,2);dot(c,1,39,3,3,gold,ink);ribbon(c,0,17,24,t,3);c.restore();
     stand(393,202,50,54,g=>{
       dot(g,0,-1,26,5,'#3928374c');
       for(const x of [-16,16])path(g,[x,0,x,-15],ink,5);
       path(g,[-23,-17,23,-17],'#613524',8);path(g,[-23,-19,23,-19],'#c88c58',4);
       path(g,[-12,-30,-7,-21,6,-21,12,-30],ink,1.3,'#fce8cb');
       dot(g,0,-30,12,3.3,'#754421','#fff0c7',1.7);
       wisps(g,0,-31,26,t,7,5)
     })
   },
   s18(c,t){
     // 关外的兽道必须留空，只有门内干草和风向在动。
     for(const [x,y] of [[283,34],[586,30]])glow(c,x,y,28+4*cos(t*3+x),'#ffd37673');
     for(let i=0;i<8;i++){
       const x=71+i*6,y=231+4*cos(i);
       path(c,[x,y,x-6+4*sin(3*t+i),y-9],'#dec480',1.3)
     }
     {
       for(let i=0;i<6;i++){
         const k=(t*.16+i/6)%1,x=143+k*226,y=242+24*sin(i+k*3.1);
         c.save();c.globalAlpha=sin(PI*k);path(c,[x,y,x+8,y+3*sin(k*20)],'#c7ab6a',1.6);c.restore()
       }
     }
   }
 };
 return {draw,add,prop}
})();

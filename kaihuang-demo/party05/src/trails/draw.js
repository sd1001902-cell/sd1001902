// 场地与人物共用 W2S 和原有 VIEW.z，不改变镜头。
const twArt=[],twTiles=[];
let twMist=null;
function twBake(img,i){
 if(i>=14)return twBakeRoad(img,i);
 const [w,h]=twArtSize[i],k=i<4?1:Math.min(1,img.width/w);
 const cv=mkCv(w*k,h*k),c=cv.getContext('2d');
 c.scale(cv.width/w,cv.height/h);
 c.drawImage(img,0,0,w,h);
 const fade=(x,y,X,Y,a,b,W,H)=>{let m=c.createLinearGradient(x,y,X,Y);m.addColorStop(0,'rgba(0,0,0,1)');m.addColorStop(.55,'rgba(0,0,0,.36)');m.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=m;c.fillRect(a,b,W,H)};
 c.globalCompositeOperation='destination-out';
 fade(0,0,95,0,0,0,95,h);fade(w,0,w-98,0,w-98,0,98,h);
 fade(0,0,0,90,0,0,w,90);fade(0,h,0,h-89,0,h-89,w,89);
 if(i===2){
 c.fillStyle='#000';c.beginPath();c.moveTo(311,849);c.lineTo(689,849);c.lineTo(757,1000);c.lineTo(243,1000);c.closePath();c.fill()
}
 c.globalCompositeOperation='source-over';twTiles[i]=cv;twJoin(i,img);
 if(i===1){
 const bg=mkCv(1050,580),d=bg.getContext('2d');
 d.drawImage(img,318,2,680,261,0,0,1050,580);d.fillStyle='#0f1b37ac';d.fillRect(0,0,1050,580);
 let gr=d.createLinearGradient(0,0,0,580);gr.addColorStop(0,'#152342b5');gr.addColorStop(.48,'#1b2c4c22');gr.addColorStop(1,'#101831a8');d.fillStyle=gr;d.fillRect(0,0,1050,580);twMist=bg
 }
}
function twPath(c,pts,fill,s,w=1){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
// 接桥使用原画中同一段栈道的桥板、木桩与缆绳。只在装载时烘焙一次。
let twJoins=[];
function twJoin(i,img){
 if(i===1){
 const t=mkCv(608,450),c=t.getContext('2d');
 c.translate(86,240);c.transform(1.01,-.254,.032,1.02,0,0);c.translate(-680,-360);
 c.beginPath();
 const clip=[[673,353],[670,329],[670,314],[695,314],[698,329],[777,318],[777,296],[804,296],[805,312],[887,302],[887,283],[916,283],[917,298],[980,288],[980,271],[1011,271],[1011,284],[1030,279],[1033,301],[1054,309],[1120,417],[1108,447],[1090,453],[1090,492],[1071,500],[1071,454],[1013,470],[1008,481],[986,481],[986,472],[934,481],[913,499],[897,500],[891,489],[835,495],[834,502],[815,503],[811,498],[784,501],[731,489],[713,456]];
 clip.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.clip();
 c.drawImage(img,0,0,1743,831);twJoins[0]=[t,1239,-161]
 }else if(i===2){
 const strip=(w,h,top,bot,src,sw,dx,dy,stone=false)=>{const d=mkCv(w,h),c=d.getContext('2d');
 for(let j=0;j<h;j++){
 const [v,srcw]=src(j),a=lerp(top,bot,j/(h-1)),b=sw(j);
 c.drawImage(img,(500-srcw/2)*img.width/1000,v*img.height/1000,srcw*img.width/1000,img.height/1000*b,(w-a)/2, j,a,1);
 }
 if(stone){const a=c.createLinearGradient(0,0,0,h);a.addColorStop(0,"#000");a.addColorStop(.13,"#0000");a.addColorStop(.7,"#0000");a.addColorStop(1,"#000");c.globalCompositeOperation="destination-out";c.fillStyle=a;c.fillRect(0,0,w,h)}twJoins.push([d,dx,dy])};
 // 下缘保留上岸处的石台，向下收窄桥板，与栈道出口相接。
 strip(438,297,353,173,j=>{const y=847+j*.99%151;return [y,338+(y-847)*.65]},()=>1,3079,-783);
 // 门洞后的小径接入巢穴。
 strip(340,198,226,268,j=>{const y=3+j*.7;return [y,219+y*.48]},()=>.8,3128,-1724,true)
 }
}

function twGround(c,g){
 const z=VIEW.z,[X,Y]=W2S(-SX,-SY/KY),L=-X/z,R=(LW-X)/z,T=-Y/z,B=(LH-Y)/z;
 c.save();c.translate(X,Y);c.scale(z,z);
 c.lineCap=c.lineJoin='round';
 if(twArtId!==g.dgId)twFallback(c,g,L,T,R,B);
 else if(g.dgId!=='ruins')twRealmGround(c,g,L,T,R,B);else{
 c.fillStyle='#23314b';c.fillRect(L-1,T-1,R-L+3,B-T+3);
 if(twMist){
 const xx=(L+R)*.5*.84-840,yy=(T+B)*.5*.93-570;
 for(let j=-1;j<3;j++)for(let k=-1;k<3;k++){
 const x=xx+k*1680,y=yy+j*1140;if(x>R||x+1680<L||y>B||y+1140<T)continue;
 c.save();c.translate(x+(k%2?1680:0),y+(j%2?1140:0));c.scale(k%2?-1:1,j%2?-1:1);c.drawImage(twMist,0,0,1682,1141);c.restore()
 }}
 for(let {tex:i,art,flip} of twPlates){
 let [x,y,w,h]=art;if(x>R||x+w<L||y>B||y+h<T)continue;
 if(flip){c.save();c.translate(2*x+w,0);c.scale(-1,1)}
 c.drawImage(twTiles[i],x,y,w,h);if(flip)c.restore()
 }
 c.lineCap=c.lineJoin='round';
 for(let [t,x,y] of twJoins)if((twA===5||x>2600)&&x<R&&x+t.width>L&&y<B&&y+t.height>T)c.drawImage(t,x,y);
 twDress(c,g,L,T,R,B);
 }
 const guide=twHeading(g);
 if(guide&&guide.distance>4&&Math.hypot(guide.gx-guide.x,guide.gy-guide.y)>242){
 const {x,y,angle:rad}=guide;
 // 北向指路纹会穿过主角头标。按视距折算屏幕间隔，骑乘时再让出鞍座高度。
 const lift=rs(g.player).rise||0;
 const step=Math.max(93+Math.sin(NOW*3)*4,Math.sin(rad)<-.9?82+(lift+44)/z:0);
 c.save();c.translate(x+Math.cos(rad)*step,y+Math.sin(rad)*step);c.rotate(rad);
 for(let i of [-7,3]){for(let [s,w] of [['#35231d99',6],['#ffdf94',3.4]])twPath(c,[[i-6,-10],[i,0],[i-6,10]],null,s,w)}
 c.restore()
 }
 c.restore()
}
function twHint(c,g){
 if(g.pull||twBlast(g)||HUD.mapBig||g.state!=='play'||FX.banner)return;
 let q=g.tw,stage=groups[q.next][0];
 const goal=rooms[stage].name;
 if(q.where===stage&&(!g.ks||TW_BOSS_STAGE[rooms[stage].zone]&&g.boss))return;
 let t=q.where===stage?goal+' · 第'+(groups[q.next].pack+1)+'组':('前往'+goal);
 if(groups[q.next].extra||q.skipped[q.next])t='补足镇压 · '+goal;
 if(g.five.walk)t+=' · 寻路中';
 else if(g.ks&&(q.where===0||q.where===4)&&!g.auto)t+='　·　点小地图选路';
 txt(c,t,LW/2,74,'600 13px '+FONTS,'#f3e5bc','center',3)
}

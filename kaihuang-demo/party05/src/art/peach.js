// 限定时装按需加载。图集尚未到齐或暂时离线时仍画原角色。
const khPeach=(()=>{
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
let ticket=null,loaded=false,retryAt=0;
function load(){
 if(loaded)return Promise.resolve(true);
 if(ticket)return ticket;
 if(typeof Image==='undefined'||Date.now()<retryAt)return Promise.resolve(false);
 ticket=preload().then(()=>loaded=true,()=>{retryAt=Date.now()+5000;return false}).finally(()=>{ticket=null});
 return ticket
}
function ready(){if(!loaded&&!ticket&&Date.now()>=retryAt)load();return loaded}
// 限定外观沿用定妆画稿与动作图集。月晕、花枝等不进入角色勾边缓存。
const sin=Math.sin,cos=Math.cos,pi=Math.PI, tau=2*pi;

function line(c,d,f,s,w=1){
 const path=new Path2D(d);
 if(f){c.fillStyle=f;c.fill(path)}
 if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(path)}
}
function stops(g,a){a.forEach((color,i)=>g.addColorStop(i/(a.length-1),color));return g}
function dot(c,x,y,r,fill,edge=null,w=1){
 c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function shine(c,x,y,r,col,k=1){
 c.save();c.globalAlpha*=k;
 dot(c,x,y,r,stops(c.createRadialGradient(x,y,0,x,y,r),[col+'ee',col+'59',col+'12',col+'00']));
 c.restore()
}
function twinkle(c,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r,r);line(c,'M0 -1.4Q.08 -.1 1 0Q.08 .12 0 1.45Q-.09 .12 -1 0Q-.09 -.12 0 -1.4',col);c.restore()
}
function fall(c,x,y,r,a,k){
 c.save();c.translate(x,y);c.rotate(a);c.globalAlpha*=k;c.scale(r,r);
 line(c,'M-1 0Q-.6 -1 1 -.26L.83 -.06L1 .14Q-.26 .95 -1 0',stops(c.createLinearGradient(-1,0,1,0),['#ef799d','#ffb5ce','#fff0e0']));
 c.restore()
}
function bud(c,x,y,r,a,k=1){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);c.globalAlpha*=k;
 const g=stops(c.createLinearGradient(0,-1,0,0),['#fff3e9','#f799af','#d44879']);
 for(let i=0;i<5;i++){
   c.rotate(tau/5);
   line(c,'M0 .05C-.47 -.11 -.68 -.83 -.22 -1Q-.04 -1 0 -.85Q.2 -1.19 .42 -.77Q.62 -.34 0 .05',g,'#ffdfdd',.029);
   line(c,'M0 0L.13 -.49M0 0L-.1 -.38',null,'#ffd394',.052)
 }
 dot(c,0,0,.21,'#ffd293','#fff7d9',.05);c.restore()
}
function bloom(c,x,y,o,s){
 const q=o.act,hot=G?.player&&G.zones?.some(z=>inZone(z,G.player.x,G.player.y,6));
 const amp=q?Math.max(0,sin(pi*q.p))**1.7:0;
 const k=o.mv||0,t=o.t,dir=o.dir||1;
 c.save();c.translate(x,y);c.scale(dir*s,s);
 c.globalAlpha*=hot?.29:.91;
 if(amp>.04){
   c.save();c.globalAlpha*=amp*.9;
   const cx=-12,cy=-38;
   shine(c,cx,cy,58,'#ff73b3',.6);
   dot(c,cx,cy,33,null,'#ffefbcad',.49);
   dot(c,cx,cy,30.5,null,'#fff1d6b5',.8);
   line(c,'M-11 -69C-49 -57 -38 -6 3 -11C-24 1 -55 -27 -39 -53Q-31 -68 -11 -69',stops(c.createLinearGradient(-40,-60,-20,-10),['#fff6c8','#ffbac1','#ffd6a5']),'#ffe7a0',.45);
   for(let i=0;i<8;i++){
     const a=i*.49+1.87-.17*amp;
     const X=cx+32*cos(a),Y=cy+32*sin(a);
     if(i<5)bud(c,X,Y,(i%2===0?4.7:2.65)*(.62+.38*amp),a);else twinkle(c,X,Y,1.45,'#fffce4')
   }
   c.restore()
 }
 const strength=.23+.68*k+.55*amp;
 for(let i=0;i<19;i++){
   const f=(i*.618+t*(.49+.08*(i%4)))%1;
   const X=-18-(21+57*strength)*f,Y=-16-(22+i%5*4)*f+7*sin(i+5*f);
   const d=sin(f*pi);
   if(i%4===0){twinkle(c,X,Y,1.85*d,'#ffe9b5');shine(c,X,Y,5,'#ff9a96',d*.72)}
   else fall(c,X,Y,(2.1+.78*sin(i))*d,sin(t*4+i),.77*d)
 }
 c.restore()
}
// 每帧依次记录图集、裁切框、落脚点、身高基准、晶石坐标。相位取自原有位移和技能读条。
const poses=[
 [0,0,0,1159,1358,650,1312,1266,1001,132],
 [1,0,0,441,441,260,416,393,390,54],
 [1,444,0,442,441,697,421,393,835,55],
 [1,887,0,442,441,1139,413,393,1281,47],
 [1,1331,0,443,441,1583,404,393,1728,43],
 [1,0,444,441,443,265,856,393,399,498],
 [1,444,444,442,443,699,861,393,844,501],
 [1,887,444,442,443,1144,858,393,1285,501],
 [1,1331,444,443,443,1584,852,393,1728,495],
 [2,20,0,440,504,269,487,458,386,57],
 [2,548,0,412,504,782,487,458,876,70],
 [2,1056,0,445,504,1293,487,458,1437,34],
 [2,0,514,480,510,243,999,458,456,565],
 [2,481,514,552,510,752,999,458,992,591],
 [2,1040,514,485,510,1293,999,458,1447,588]
];
const sprites=[],small=[];

async function preload(){
 const urls=['peach-moon','run','cast'].map(name=>ChapterArt.url('art/peach/'+name+'.webp'));
 await Promise.all(urls.map(async (url,i)=>{
   const img=new Image();
   await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail;img.src=url});
   const w=img.naturalWidth,h=img.naturalHeight;
   if(!poses.filter(f=>f[0]===i).every(([,x,y,a,b])=>x+a<=w&&y+b<=h))throw Error('动作图集尺寸不符');
   if(!i){sprites[i]=img;return}
   // 初始化时剔除格间的极浅半透明底雾。后续每帧直接使用已解码的贴图。
   const layer=mkCv(w,h),g=layer.getContext('2d');
   g.drawImage(img,0,0);
   const pixels=g.getImageData(0,0,w,h),d=pixels.data;
   for(let j=3;j<d.length;j+=4){
     const v=cap((d[j]-(i===2?116:36))/(i===2?102:171),0,1);
     d[j]=255*v*v*(3-2*v)
   }
   g.putImageData(pixels,0,0);sprites[i]=layer
 }));
 // 小屏预缩图仅在穿上这件时装后生成，避免点击采集时才缩放整张图集。
 for(let j=0;j<poses.length;j++){
   const [a,x,y,w,h,,,base]=poses[j],k=56*3.5/base;
   const tile=mkCv(Math.ceil(w*k),Math.ceil(h*k));
   const ctx=tile.getContext('2d',{willReadFrequently:true});
   ctx.imageSmoothingQuality='high';ctx.drawImage(sprites[a],x,y,w,h,0,0,tile.width,tile.height);
   small[j]=tile
 }
 prepareIdle()
}
// 大地图待机时保留掌中蝶。把透明区和两翼一次性裁好，手动下马第一帧不用再裁整幅画。
let idle;
const wings=[];
function prepareIdle(){
 const im=small[0],W=im.width,H=im.height;
 idle=mkCv(W,H);
 const ctx=idle.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(im,0,0);ctx.scale(W/1159,H/1358);
 ctx.globalCompositeOperation='destination-out';
 line(ctx,'M295 211L469 211L454 332L379 325L295 309Z','#000');
 for(const side of [-1,1]){
   const wing=mkCv(32,22),g=wing.getContext('2d',{willReadFrequently:true});
   g.scale(32/163,22/112);g.translate(89,78);
   g.beginPath();g.moveTo(-2*side,-12);g.lineTo(18-2*side,-83);g.lineTo(98*side,-83);
   g.lineTo(98*side,51);g.lineTo(-14*side,51);g.closePath();g.clip();
   g.drawImage(sprites[0],301,210,163,112,-89,-78,163,112);wings.push(wing)
 }
}
function fieldIdle(c,k,t){
 c.save();c.translate((-260+24*sin(t*2.2))*k,(-1043-17*cos(t*2.8)-16*(1-cos(t*1.3)))*k);
 c.rotate(.14*sin(t*2.6));
 for(let i=0;i<2;i++){
   c.save();c.rotate(.31);c.scale(.3+.7*Math.abs(cos(t*7.3+(2*i-1)*.11)),1);c.rotate(-.31);
   c.drawImage(wings[i],-89*k,-78*k,163*k,112*k);c.restore()
 }
 c.restore()
}
function petals(c,t,move){
 const reach=34+38*move;
 for(let i=0;i<12;i++){
   const f=(i*.618+t*(.49+.08*(i%4)))%1,d=sin(f*pi);
   const x=-17-reach*f,y=-16-(22+i%5*4)*f+7*sin(i+5*f);
   if(i%4===0)twinkle(c,x,y,1.85*d,'#ffe9b5');
   else{
     c.save();c.globalAlpha*=d*.78;c.translate(x,y);c.rotate(sin(t*4+i));
     line(c,'M-2 0Q-1 -2 2 -.5L1.6 0L2 .3Q-.5 2 -2 0',i%2?'#ffb7ca':'#ffebdb');c.restore()
   }
 }
}
function sample(act,move,ph){
 if(act&&act.k==='cast'){
   const p=act.p;
   if(p<.09||p>.975)return 0;
   if(p<.18)return 9;
   if(p<.37)return 10;
   if(p<.54)return 11;
   if(p<.61)return 12;
   if(p<.765)return 13;
   if(p<.84)return 12;
   return p<.93?14:9
 }
 return move>.26?1+Math.floor((ph/tau%1+1)%1*8):0
}
function anchor(x,y,u,r,al){
 const q=khSkillPose(G,u,r,al);
 const f=poses[sample(q||{k:'cast',p:.62},r.mv||0,u.walk||0)];
 const mark=khSampleMark(G,x,y);
 const k=56*(mark?.scale||1)/f[7];
 const dir=r.dir||(cos(u.face||0)>=0?1:-1);
 return [x+dir*(f[8]-f[5])*k,y,(f[6]-f[9])*k]
}
// 翅膀由左右两片围绕蝶身开合，落在原画的掌心。衣裙、鞋和眉眼沿用定妆稿。
function rest(c,img,t){
 c.save();
 c.beginPath();c.rect(0,0,1159,1358);
 c.moveTo(295,211);c.lineTo(469,211);c.lineTo(454,332);
 c.lineTo(379,325);c.lineTo(295,309);c.closePath();c.clip('evenodd');
 c.drawImage(img,0,0);c.restore();
 const x=390+24*sin(t*2.2),y=269-17*cos(t*2.8)-16*(1-cos(t*1.3));
 c.save();c.translate(x,y);c.rotate(.14*sin(t*2.6));shine(c,0,0,95,'#ffc7dc',.36);
 for(const sign of [-1,1]){
   c.save();c.rotate(.31);c.scale(.3+.7*Math.abs(cos(t*7.3+sign*.11)),1);c.rotate(-.31);
   c.beginPath();c.moveTo(-2*sign,-12);c.lineTo(18-2*sign,-83);
   c.lineTo(98*sign,-83);c.lineTo(98*sign,51);c.lineTo(-14-2*sign,51);
   c.closePath();c.clip();c.drawImage(img,301,210,163,112,-89,-78,163,112);c.restore()
 }
 c.restore();
 for(const [a,b,n] of [[590,117,1],[577,271,2],[752,661,1.8],[719,505,3.8]]){
   const spark=cap((sin(t*2+n)-.72)*3.6,0,1);
   if(spark>0)twinkle(c,a,b,12*spark,'#fff6d8')
 }
}
// 骑行与采集使用同一批小图，定妆和大图预览仍用原图。鞍上留出侧坐的膝、裙摆和垂穗。
function saddle(c,x,y,s,o){
 const m=o.riding.mix??1,arc=sin(pi*m),k=56/1266,t=o.t||0,im=small[0];
 const [,,,w,h,px,py]=poses[0],fold=cap((m-.08)*1.65,0,1);
 const sw=sin(t*3.4)*.82+arc*1.6;
 c.save();c.translate(x,y);c.scale((o.dir||1)*s,s);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
 c.translate(2,-33);c.rotate(arc*.105);c.translate(-2,33);
 // 上身只画一次。起身时先展开裙摆，再由落地动作接手。
 const hem=.483;
 if(fold<1){
   c.save();c.globalAlpha*=1-fold;
   c.drawImage(im,0,hem*im.height,im.width,im.height*(1-hem),-px*k,(hem*h-py)*k,w*k,h*k*(1-hem));c.restore()
 }
 if(fold>0){
   c.save();c.globalAlpha*=fold;
   c.save();c.translate(-5,-32);c.rotate(.04*sw);
   line(c,'M0 0Q-13 -2 -20 9Q-15 6 -11 7Q-19 9 -21 15C-13 11 -7 16 4 2Z','#d43e76','#852344',.48);
   line(c,'M-18 13Q-10 10 -1 4M-17 6Q-10 0 0 1',null,'#ffc8ad',.59);c.restore();
   line(c,'M12 -39L9 -7','#fff3ce','#6e3429',1.18);line(c,'M12 -39L9 -7',null,'#ffc573',.55);
   c.save();c.translate(10,-17);c.rotate(-.05*sw);
   line(c,'M-4 -4L4 -4L2.7 6Q7 7 5 9Q3 10 -2 9Z','#ffbdba','#812549',.68);
   line(c,'M-2 5Q0 7 4 6L6 8Q6 10 -2 9Z','#b92559','#752239',.45);
   line(c,'M-2 8Q3 10 5 8',null,'#ffdfa0',.62);c.restore();
   line(c,'M-7 -35L8 -35C10 -31 15 -29 16 -24L13 -13Q8 -15 2 -11Q-6 -9 -19 -15Q-10 -17 -7 -35Z','#d74f81','#862548',.64);
   line(c,'M4 -33Q13 -28 15 -24L12 -16Q8 -16 5 -13Q-3 -12 -6 -14Q3 -17 4 -33Z','#ffbbca');
   line(c,'M6 -31Q8 -20 1 -14L9 -17L13 -23Z','#fff1e6');
   line(c,'M-6 -33L5 -32Q1 -22 -13 -16Q-10 -23 -6 -33Z','#f67ba5');
   line(c,'M-15 -15Q-3 -19 4 -32Q6 -24 13 -22M-16 -14Q-6 -11 1 -12Q7 -16 12 -14',null,'#ffdc9d',.69);
   line(c,'M-12 -33L-4 -34Q-3 -24 -17 -19Q-13 -25 -12 -33Z','#ffa5c1','#ffdaaf',.52);
   for(let i=0;i<3;i++)dot(c,4+i*.7+sw*i*.28,-30+3*i,.76,'#ffcd75','#ce5673',.25);
   c.restore()
 }
 c.drawImage(im,0,0,im.width,im.height*hem,-px*k,-py*k,w*k,h*k*hem);
 twinkle(c,15.6,-52.2,1+.4*cos(t*3),'#fff8dc');
 c.restore();return true
}
function draw(c,x,y,s,o){
 if(o.qsw||o.riding&&!o.riding.id||!ready())return false;
 if(o.riding)return saddle(c,x,y,s,o);
 const t=o.t||0,fid=sample(o.act,o.mv,o.ph);

 const [atlas,u,v,w,h,px,py,base,tipX,tipY]=poses[fid],k=56/base;
 if((o.work||o.battle&&!o.act&&G?.kind==='field')&&small[fid]){
   c.save();c.translate(x,y);c.scale((o.dir||1)*s,s);
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
   if(!o.work&&o.effects!==false&&!FX.low)petals(c,t,o.mv||0);
   const flutter=!o.work&&!fid;
   c.drawImage(flutter?idle:small[fid],(u-px)*k,(v-py)*k,w*k,h*k);
   if(flutter)fieldIdle(c,k,t);
   twinkle(c,(tipX-px)*k,(tipY-py)*k,1+.4*cos(t*3),'#fff8dc');
   c.restore();return true
 }
 const cast=o.act?.k==='cast',p=cast?o.act.p:0;
 const power=cast?Math.pow(sin(pi*p),2):0;
 if(o.battle&&o.effects!==false&&!FX.low)bloom(c,x,y,o,s);
 c.save();c.translate(x,y);c.scale((o.dir||1)*s,s);
 const air=fid===4||fid===8;
 c.save();c.scale(air?11:15,air?2.6:2.9);
 dot(c,0,0,1,stops(c.createRadialGradient(0,0,0,0,0,1),[air?'#230b216e':'#1d102aa0','#24132066','#1d102a00']));c.restore();
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality=o.battle?'medium':'high';
 c.scale(k,k);c.translate(-px,-py);
 if(!fid)rest(c,sprites[0],t);
 else c.drawImage(sprites[atlas],u,v,w,h,u,v,w,h);
 // 法杖晶石与发射位置使用同一个动作帧的坐标。
 c.translate(tipX,tipY);c.scale(1/k,1/k);
 shine(c,0,0,5+7*power,'#ff5394',.28+.1*sin(3*t)+power*.55);
 twinkle(c,0,0,.83+.33*cos(t*4)+.8*power,'#fff7e6');
 if(cast&&power>.05){
   c.globalAlpha*=power;
   for(let i=0;i<9;i++){
     const a=i*tau/9+t*1.6,d=4+4*sin(p*pi)+cos(i+5*t);
     twinkle(c,d*cos(a),d*sin(a),.8+.38*cos(t*4+i),'#fff7bf')
   }
 }
 c.restore()
 return true;
}
 function bolt(c,p,x,y,angle,z){
   if(!G?.player||p.s!==G.player.id||!['fire','ice','bolt'].includes(p.k))return false;
   if(heroLook(G.player).dress!==4||!ready()||FX.low||FX.impact===false)return false;
   c.save();c.translate(x,y);c.rotate(angle);c.scale(z,z);
   const t=NOW*15;
   shine(c,0,0,18,'#ff5695',.77);
   for(const sign of [-1,1]){
     c.save();c.scale(1,sign);
     line(c,'M7 0Q-4 -6 -18 -3Q-11 0 -30 4Q-17 -1 -10 4Z','#ff94bf9c');
     c.scale(1,.68+.3*cos(t));
     line(c,'M-1 0Q-1 -7 7 -10Q8 -4 4 -2Q1 -1 -1 0 M-1 -.6Q-6 -7 -7 -4Q-7 -1 -1 0',
       stops(c.createLinearGradient(0,-9,0,0),['#fff8de','#ffb3cd','#fb357e']),'#ffe6d5',.48);
     c.restore()
   }
   for(let i=0;i<6;i++)fall(c,-8-i*4.1,sin(i*3.1+t*.46)*i*1.6,1.6+.57*sin(t+i),t*.2+i,.96-i*.11);
   twinkle(c,0,0,3,'#fffaed');c.restore();return true
 }
return {ready,load,draw,anchor,bolt};
})();

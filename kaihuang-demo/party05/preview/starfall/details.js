// 落叶和矿尘按相机附近取样。留在地表层，别盖过脚点、嘲讽和技能预警。
function tgDetails(c,g,inView,t){
  const [cx,cy]=tgUV(...plane(g.player)),s=XSCALE*VIEW.z;
  c.save();
  function glow(x,y,r,rgb,alpha){
    if(!inView(x,y,r*s+1))return;
    const tint=c.createRadialGradient(x,y,0,x,y,r);
    tint.addColorStop(0,'rgba('+rgb+','+alpha+')');
    tint.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=tint;c.fillRect(x-r,y-r,r*2,r*2)
  }
  c.globalCompositeOperation='lighter';
  for(const [x,y] of [[480,290],[633,570],[619,183],[1346,232],[1383,554],[471,320],[653,320],
    [791,125],[907.5,125],[1024,125],[1140.5,125],[1257,125],[1396,756],[1670,756]]){
    glow(x,y,21+2*Math.sin(t*2.3+x),'255,136,48',.26+.03*Math.sin(t*7+y));
    glow(x,y,5,'255,196,79',.39)
  }
  for(const [x,y] of [[628,300],[713,100],[767,237],[1290,106],[766,406],[933,411],[1011,580],
    [1031,433],[1344,442],[1095,444],[690,333],[489,425]]){
    glow(x,y,36+4*Math.sin(t*1.1+x),'113,56,251',.25)
  }
  c.globalCompositeOperation='source-over';
  // 吊桥两侧的幡带随风摆动，风向和落叶共用。
  const gust=Math.sin(t*.67)+Math.cos(t*.98);
  for(let i=1;i<8;i+=2){
    const x=791+58.25*i;
    if(!inView(x,116,135))continue;
    for(let j=0;j<2;j++){
      c.beginPath();c.moveTo(x,117+j*3);
      const flap=k=>117+j*2+k*.56+Math.sin(t*3.2-k*.66+x)*k*.27+gust*k*.3;
      for(let k=0;k<=10;k++)c.lineTo(x-k*(j?1.39:2.02),flap(k));
      for(let k=9;k>=0;k--)c.lineTo(x-k*(j?1.39:2.02),flap(k)+3.3-k*.12);
      c.closePath();c.fillStyle=j?'#96262b':'#c03b25';c.fill();
      c.lineWidth=.25;c.strokeStyle='#ffc064';c.stroke()
    }
  }
  const sx=LW/(2*s)+91,sy=LH/(2*s)+92;
  for(let i=Math.floor((cx-sx)/34);i*34<cx+sx;i++)for(let j=Math.floor((cy-sy)/30);j*30<cy+sy;j++){
    const n=Math.sin(i*177.28+j*53.9)*499.37,phase=(t*(.135+.053*Math.cos(n))+n%1+2)%1;
    const west=i<16||i<21&&j>19;
    const x=i*34+15*Math.cos(n*3)-phase*30+Math.sin(phase*7+n)*5+gust*1.2;
    const y=j*30+13*Math.sin(n*1.34)+(west?1:-1)*37*phase;
    if(!inView(x,y,10))continue;
    c.globalAlpha=Math.sin(phase*PI)**2*(g.pull?.31:.78);
    if(west){
      const a=n+phase*5;
      c.save();c.translate(x,y);c.rotate(a);
      c.beginPath();c.moveTo(0,-1.7);c.lineTo(1,-.1);c.lineTo(1.25,.92);c.lineTo(0,.5);
      c.lineTo(-1.1,1.25);c.lineTo(-.74,-.2);c.closePath();
      c.fillStyle=n<0?'#ec7037':'#f4ab53';c.fill();
      c.strokeStyle='#803320';c.lineWidth=.19;c.stroke();c.restore()
    }else{
      const light=n>0?'#d6abff':'#9aebff';
      c.fillStyle=x>1360?'#ffe498':light;
      c.fillRect(x,y,.45,.68);
      if(n%1>.46){c.fillRect(x-.7,y+.12,1.84,.22);c.fillRect(x+.16,y-.6,.19,1.94)}
    }
  }
  c.restore()
}

// 铜带与铆钉在门柱正面绘制，开墙后嵌石由紫转青。
function tgRivets(c,u,open){
  c.save();c.translate(u,-24);
  for(const flip of [-1,1]){
    c.save();c.scale(flip,1);
    c.beginPath();c.moveTo(17,-15);c.lineTo(22,-15);c.lineTo(22,10);c.lineTo(17,10);
    c.fillStyle='#766052';c.fill();c.lineWidth=1.2;c.strokeStyle='#3c2932';c.stroke();
    for(const y of [-13,11]){
      c.beginPath();c.arc(19.5,y,3,0,TAU);
      c.fillStyle='#e7bf7a';c.fill();c.stroke()
    }
    c.restore()
  }
  const light=c.createRadialGradient(0,0,2,0,0,19);
  light.addColorStop(0,open?'#2dfed6b8':'#da8affbd');light.addColorStop(1,'#ddadff00');
  c.fillStyle=light;c.fillRect(-19,-19,38,38);
  c.restore()
}

// 实际裂墙仍由引擎 twEncounterDraw 按世界坐标绘制。这里给两根门柱加足迹阴影，
// 开墙时碎屑沿冲撞方向飞入暗河一侧，不新增透明碰撞体。
function tgMechanisms(c,g){
  const w=g.tw.wall;
  if(!w)return;
  const z=VIEW.z,[x,y]=W2S(w.x,w.y);
  if(x< -290||x>LW+290||y< -270||y>LH+270)return;
  c.save();c.translate(x,y);c.scale(z,z);
  for(const h of [-w.half*.83,w.half*.83]){
    c.fillStyle='#100e2399';c.beginPath();
    c.ellipse(-w.ny*h,w.nx*h*KY,41,14,Math.atan2(w.nx*KY,-w.ny),0,TAU);c.fill()
  }
  const t=g.t-w.broke;
  if(w.open&&t<1.45&&t>=0){
    for(let i=0;i<42;i++){
      const phase=t/(.83+.62*Math.abs(Math.cos(i*37)));
      if(phase>1)continue;
      const a=i*2.399,b=(.18+Math.abs(Math.sin(i*13)))*155*phase;
      const r=1+3*Math.abs(Math.cos(51*i)),u=Math.cos(a)*b,v=Math.sin(a)*b;
      c.globalAlpha=1-phase*phase;c.fillStyle=i%3?'#fff2b6':'#d48636';
      c.fillRect(u+51*phase,KY*v-150*phase*(1-phase),r,r*.71)
    }
  }
  c.restore()
}
// 沿用动态石柱原先的排序和重建计时。铜箍贴合实际柱身，破碎时只剩原来的碎石。
const tgPillarBase=drawPillar;
drawPillar=function(c,p,t){
  tgPillarBase(c,p,t);
  if(p.t>0)return;
  const [x,y]=W2S(p.x,p.y),z=VIEW.z;
  c.save();c.translate(x,y);c.scale(z,z);
  for(const h of [-77,-68,-15]){
    c.beginPath();c.ellipse(0,h,21.4,6.8,0,0,PI);
    c.strokeStyle='#352129';c.lineWidth=5.2;c.stroke();
    c.strokeStyle='#d29c50';c.lineWidth=2.3;c.stroke()
  }
  c.beginPath();c.moveTo(0,-60);c.lineTo(9,-39);c.lineTo(0,-17);c.lineTo(-9,-39);c.closePath();
  c.fillStyle='#274b4e';c.fill();c.lineWidth=1.7;c.strokeStyle='#cfa55b';c.stroke();
  c.fillStyle='#fed897';c.beginPath();c.ellipse(0,-39,3,5,0,0,TAU);c.fill();
  c.restore()
};

// 仅在地表层绘制，人物、目标圈和技能预警始终在其上。灯笼锚点与 bake.cjs 一致。
function tgDetails(c,g,inView,t){
  c.save();
  const gust=Math.sin(t*.81)+Math.cos(t*.37);
  const glow=(x,y,r,fill)=>{
    const a=c.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,fill);a.addColorStop(1,'rgba(255,180,89,0)');
    c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r)
  };
  c.lineCap='round';
  // 迎风的短幡拴在北侧链桩，不占据木板。
  for(let i=0;i<=8;i++){
    const x=574+48.5*i;
    if(!inView(x,660,220))continue;
    if(i%2===0){
      glow(x,658,24+Math.sin(t*3.5+i)*1.6,'rgba(255,181,68,.37)');
      glow(x,657,6,'#ffdf8bbb')
    }else{
      const wave=(k,j)=>Math.sin(t*3.8-i-k*.74+j)*k*.35+gust*k*.18;
      for(let j=0;j<2;j++){
        c.beginPath();c.moveTo(x-1,652+j*2);
        for(let k=1;k<=9;k++)c.lineTo(x-1-k*(1.94-j*.67),652+j*2-k*.76+wave(k,j));
        c.lineTo(x-14+j*5,649+wave(6,j));
        for(let k=9;k>=0;k--)c.lineTo(x-1-k*(1.94-j*.67),655+j*2-k*.76+wave(k,j));
        c.closePath();c.fillStyle=j?'#902d25':'#b34231';c.fill();
        c.lineWidth=.28;c.strokeStyle='#fbb066';c.stroke()
      }
    }
  }
  if(inView(267,445,1150)){
    for(const [x,y] of [[132,352],[236,315],[91,481],[375,341]]){
      const a=c.createRadialGradient(x,y,0,x,y,37);
      a.addColorStop(0,'rgba(93,209,252,'+(.15+.065*Math.sin(t+x))+')');a.addColorStop(1,'#5dd5ff00');
      c.fillStyle=a;c.fillRect(x-37,y-37,74,74)
    }
  }
  // 稀薄横雪，进洞后换成冰屑，战斗中减淡。用可见格裁剪，避免全图逐粒扫描。
  const [px,py]=tgUV(...plane(g.player)),sx=LW/(VIEW.z*XSCALE)/2+120,sy=LH/(VIEW.z*XSCALE)/2+115;
  const firstX=Math.floor((px-sx)/45),firstY=Math.floor((py-sy)/41);
  const endX=Math.ceil((px+sx)/45),endY=Math.ceil((py+sy)/41);
  for(let i=firstX;i<=endX;i++)for(let j=firstY;j<=endY;j++){
    const n=Math.sin(74.4*i+j*972.28)*267.275,v=(t*(.23+.08*Math.sin(n))+n%1+2)%1;
    const x=i*45+22*Math.cos(n*39.2)-31*v+gust*1.9,y=j*41+19*Math.sin(n*78)+19*v;
    if(!inView(x,y,8))continue;
    const cave=(x-267)**2/40000+(y-445)**2/24025<1;
    c.globalAlpha=Math.sin(v*PI)**2*(g.pull?.28:.72);
    c.strokeStyle=cave?'#96efff':'#f0f9ff';c.lineWidth=.31+.21*Math.cos(n);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+(cave?.24:1.9+gust*.44),y-.8);c.stroke()
  }
  c.restore()
}

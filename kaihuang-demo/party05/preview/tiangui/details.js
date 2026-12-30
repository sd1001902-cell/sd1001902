// 冰屑、潮水和固定灯火位于地表，可遮挡的灯具在 scenery.js 内随脚点绘制。
function tgDetails(c,g,inView,t){
  c.save();
  const gust=Math.sin(t*.81)+Math.cos(t*.37);
  const glow=(x,y,r,fill)=>{
    const a=c.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,fill);a.addColorStop(1,'rgba(255,180,89,0)');
    c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r)
  };
  c.lineCap='round';
  c.save();c.translate(0,512);
  // 迎风的短幡拴在北侧链桩，不占据木板。
  for(let i=0;i<=8;i++){
    const x=574+48.5*i;
    if(!inView(x,1172,220))continue;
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
  // 南侧只有两盏桥头灯，坐标随桥面的 512 偏移。
  for(const x of [574,962]){
    if(!inView(x,1238,120))continue;
    glow(x,725.7,17+1.5*Math.sin(t*3.5+x),'rgba(255,181,68,.34)');
    glow(x,725.7,5,'#ffdf8b99')
  }
  c.restore();
  // 冷光跟随冰晶根部，移走冰晶后不再在空雪地上闪烁。
  for(const [kind,x,y,w] of tgStands){
    if((kind!==2&&kind!==13&&kind!==14)||!inView(x,y,w*XSCALE*VIEW.z))continue;
    const r=w*(kind===2?.84:.59),Y=y-w*(kind===2?.23:.11);
    const a=c.createRadialGradient(x,Y,0,x,Y,r);
    a.addColorStop(0,'rgba(93,209,252,'+(.13+.04*Math.sin(t+x))+')');
    a.addColorStop(1,'rgba(93,209,252,0)');
    c.fillStyle=a;c.fillRect(x-r,Y-r,r*2,r*2)
  }
  // 门灯随风闪动。云台只在外圈飘火星，中央留给九凤火迹和茧的倒计时。
  for(const [x,y] of [[1043,436],[1223,436],[569,114],[768,34],[967,114]]){
    if(!inView(x,y,130))continue;
    glow(x,y,14+Math.sin(t*3.36+y)*2,'rgba(255,156,53,.32)')
  }
  if(inView(768,220,1430)){
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<142;i++){
      const a=i*2.39996,r=.82+.17*Math.sin(i*87),v=(i*.071+t*(.18+.04*Math.cos(i)))%1;
      const x=768+215*r*Math.cos(a)-v*13+2*Math.sin(v*9+i),y=220+164*r*Math.sin(a)-24*v;
      if(!inView(x,y,10))continue;
      c.globalAlpha=Math.sin(v*PI)*(g.pull?.32:.81);
      glow(x,y,1.2+r,'#fd5a139e');
      c.fillStyle='#ffd575';c.fillRect(x-.17,y-.31,.45,.78)
    }
    c.restore()
  }
  // 稀薄横雪，进洞后换成冰屑，战斗中减淡。用可见格裁剪，避免全图逐粒扫描。
  const [px,py]=tgUV(...plane(g.player)),sx=LW/(VIEW.z*XSCALE)/2+120,sy=LH/(VIEW.z*XSCALE)/2+115;
  // 潮水的碎光和白沫沿斜岸推进，接近水沿后消退。
  if(py+sy>1400){
    c.save();
    for(let i=Math.floor((px-sx)/16);i*16<px+sx;i++)for(let j=Math.floor((py-sy)/9);j*9<py+sy;j++){
      const a=Math.sin(43*i+j*72)*127.13,v=(2+a%1+t*(.31+.11*Math.cos(a)))%1;
      const x=i*16+8*Math.cos(a*6)+v*2,y=j*9+4*Math.sin(a*1.9)-v*6;
      if(!inView(x,y,25))continue;
      const z=-tgWater(x,y);
      if(z<1)continue;
      const surf=z<13;
      c.globalAlpha=Math.sin(v*PI)**2*(surf?.75:.39);
      c.strokeStyle=surf?'#e3fffd':'#affbff';c.lineWidth=surf?.55:.34;
      const w=Math.min(z,2.6+1.9*Math.sin(a)),m=.45*Math.cos(a+v*3);
      c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y+m);c.lineTo(x+w*.82,y-.27);c.stroke()
    }
    c.restore()
  }
  const firstX=Math.floor((px-sx)/45),firstY=Math.floor((py-sy)/41);
  const endX=Math.ceil((px+sx)/45),endY=Math.ceil((py+sy)/41);
  for(let i=firstX;i<=endX;i++)for(let j=firstY;j<=endY;j++){
    const n=Math.sin(74.4*i+j*972.28)*267.275,v=(t*(.23+.08*Math.sin(n))+n%1+2)%1;
    const x=i*45+22*Math.cos(n*39.2)-31*v+gust*1.9,y=j*41+19*Math.sin(n*78)+19*v;
    if(!inView(x,y,8)||y>1520&&n%1<.43)continue;
    const cave=(x-267)**2/40000+(y-957)**2/24025<1;
    c.globalAlpha=Math.sin(v*PI)**2*(g.pull?.28:.72);
    c.strokeStyle=cave?'#96efff':'#f0f9ff';c.lineWidth=.31+.21*Math.cos(n);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+(cave?.24:1.9+gust*.44),y-.8);c.stroke()
  }
  c.restore()
}

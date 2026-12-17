/* 棋盘和弩机按逻辑屏幕绘制。每一枚棋子与点击共用 ntEdictRect。 */
function ntEdictDraw(c,g,j){
  const n=g.night,mid=ntThroneCenter(),y=ntEdictRect(j,0).y,w=j.signs.length*65+12;
  const inks={'斩':'#fe886f','泉':'#70e6bc','盾':'#96d5ff','渊':'#cf9cff'};
  c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
  rr(c,mid-w*.5,y-68,w,118,10);c.fillStyle='#130f1af2';c.fill();
  c.lineWidth=1.5;c.strokeStyle='#b69054';c.stroke();
  c.font='bold 12px '+FONT;c.fillStyle='#ffe3a2';
  c.fillText('窃星棋局  ·  '+j.echo.name,mid,y-55,w-16);
  for(let i=0;i<j.signs.length;i++){
    const {x}=ntEdictRect(j,i),s=j.signs[i],col=inks[s],id=j.pieces[i],u=g.byId[id];
    const good=s==='斩'?id===n.b:s==='渊'?!id:false;
    const active=j.picked===i;
    c.save();c.translate(x,y);
    rr(c,-29,-42,58,85,5);c.fillStyle=active?'#634523':good?'#1b4840':'#2b2331';c.fill();
    c.lineWidth=active?2.5:1;c.strokeStyle=active?'#fff5b6':good?'#a5f7d9':'#685462';c.stroke();
    c.fillStyle=col;c.font='bold 18px '+FONT;c.fillText(s,0,-28);
    c.fillStyle=col+'77';c.fillRect(-20,-16,40,1);
    c.save();
    if(j.swapped?.includes(i)&&g.t<j.swapT+.2){
      const other=j.swapped[0]===i?j.swapped[1]:j.swapped[0],q=clamp((g.t-j.swapT)*5,0,1);
      c.translate((other-i)*65*(1-q),Math.sign(other-i)*Math.sin(PI*q)*11);
    }
    if(active)c.translate(0,-3);
    c.strokeStyle=id===n.b?'#ffd688':u?'#c3ebf6':'#ada2b6';
    c.fillStyle=id===n.b?'#763329':u?'#214359':'#161222';c.lineWidth=1.5;
    c.beginPath();c.arc(0,4,15,0,TAU);c.fill();c.stroke();
    if(id===n.b){
      c.fillStyle='#ffda88';c.beginPath();c.moveTo(-11,-3);c.lineTo(-5,2);c.lineTo(0,-6);c.lineTo(5,2);c.lineTo(11,-3);c.lineTo(8,10);c.lineTo(-8,10);c.closePath();c.fill();
      c.fillStyle='#bb2c35';c.fillRect(-2,4,4,4);
    }else{
      c.font='bold 13px '+FONT;c.fillStyle='#ebf8ff';
      c.fillText(!u?'空':roleOf(u)==='tank'?'坦':roleOf(u)==='heal'?'疗':'攻',0,5);
    }
    c.fillStyle=c.strokeStyle;c.font='bold 11px '+FONT;
    c.fillText(id===n.b?'伪王':u?(u===g.player?'自己':u.name):'空位',0,28,51);
    if(u&&id!==n.b){c.fillStyle='#544559';c.fillRect(-21,36,42,3);c.fillStyle='#83e0ae';c.fillRect(-21,36,42*clamp(u.hp/u.hpMax,0,1),3)}
    c.restore();c.restore();
  }
}
function ntBallistaDraw(c,g,j){
  const [ax,ay]=W2S(j.pin.x,j.pin.y),dy=ay-51*VIEW.z;
  const cx=ntThroneCenter(),cy=LH/2+43,v=ntAim(g,j),ready=Math.abs(v-j.aim)<=j.width&&g.t>=j.reload;
  const glow=ready||j.hit?'#9affcf':'#ffdb80';
  c.lineJoin='round';c.lineCap='round';
  c.beginPath();c.arc(ax,dy,14,0,TAU);c.moveTo(ax,dy-21);c.lineTo(ax,dy+21);c.moveTo(ax-21,dy);c.lineTo(ax+21,dy);
  c.strokeStyle='#140f18';c.lineWidth=4;c.stroke();c.strokeStyle=glow;c.lineWidth=2;c.stroke();
  if(j.fire&&g.t-j.fire<.32){
    const k=(g.t-j.fire)/.32,tx=j.hit?ax:ax+j.side*72;
    c.beginPath();c.moveTo(lerp(cx,tx,Math.max(0,k-.24)),lerp(cy,dy,Math.max(0,k-.24)));
    c.lineTo(lerp(cx,tx,k),lerp(cy,dy,k));c.strokeStyle='#fff1ae';c.lineWidth=4;c.stroke();
  }
  c.translate(cx,cy);
  rr(c,-107,-29,214,58,9);c.fillStyle='#161220ef';c.fill();c.lineWidth=1.5;c.strokeStyle=glow;c.stroke();
  c.fillStyle='#4a3940';c.fillRect(-94,-16,188,9);
  c.fillStyle=ready?'#59db9a':'#e1a743';c.fillRect(94*(j.aim-j.width),-16,188*j.width,9);
  c.fillStyle='#fffdeb';c.fillRect(94*v-1.6,-21,3.2,19);
  c.font='bold 13px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillStyle=glow;
  c.fillText(j.hit?'破鳞！':g.t<j.reload?'重新上弦':(ready?'命中区 · 发弩':'点此发弩')+'   '+j.shots+' / 2',0,12);
}
function ntGaleDraw(c,g,n,j,b){
  c.save();const [x,y]=W2S(b.x,b.y),z=VIEW.z;
  if(j.kind==='wing'){
    for(const m of j.marks){
      const [tx,ty]=W2S(m.x,m.y);
      c.beginPath();c.moveTo(x+m.sign*78*z,y-105*z);c.lineTo(tx,ty);
      c.lineWidth=4;c.strokeStyle='#131727';c.stroke();c.lineWidth=2;c.strokeStyle=m.line.solid?'#ffde83':'#c9e3f5';c.stroke();
    }
    if(j.wind){
      const s=Math.sign(j.wind);
      for(let i=0;i<(FX.low?8:18);i++){
        const xx=x+((i*71)%337-169)*z*2, yy=y+((i*97+g.t*j.wind*2+1e5)%300-150);
        c.strokeStyle='#b7eaff9c';c.lineWidth=1.5;
        c.beginPath();c.moveTo(xx,yy);c.lineTo(xx,yy+s*23);c.lineTo(xx-4,yy+s*17);c.stroke();
      }
    }
  }else{
    const fill=clamp((g.t-j.t0)/4,0,1);
    c.beginPath();c.ellipse(x,y,510*z,510*z*KY,0,0,TAU);
    for(const m of j.walls){const [wx,wy]=W2S(m.x,m.y);c.moveTo(wx+m.r*z,wy);c.ellipse(wx,wy,m.r*z,m.r*z*KY,0,0,TAU)}
    c.globalAlpha=.08+fill*.26;c.fillStyle='#ff641c';c.fill('evenodd');
  }
  c.restore();
}

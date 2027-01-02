/* 团长号令的样子（raid/orders.js）。喊出去那一下从首领脚边荡开一圈，接着八秒里全团每个人脚下一圈光、身上往上冒光丝。
   爆发是赤金，团减是冰蓝。只读时钟，不造粒子，省得手机发烫。 */
const KH_RALLY_INK={burst:['255,138,72','255,214,120'],guard:['96,190,255','206,240,255']};
function khRallyGround(c,g,t){
  for(const k of ['burst','guard']){
    const left=khRallyLeft(g,k);if(!(left>0))continue;
    const [a,b]=KH_RALLY_INK[k],age=KH_RALLY.span-left,Z=VIEW.z,fade=Math.min(1,left/1.2),p=g.player;
    c.save();c.globalCompositeOperation='lighter';
    if(age<.8){
      const q=age/.8,[x,y]=W2S(p.x,p.y),r=(40+430*q)*Z;
      c.beginPath();c.ellipse(x,y,r,r*KY,0,0,TAU);c.lineWidth=9*(1-q)+1.5;c.strokeStyle='rgba('+b+','+(.75*(1-q)).toFixed(3)+')';c.stroke()
    }
    for(const u of g.party){
      if(!u.alive||u.swal>0)continue;
      const [x,y]=W2S(u.x,u.y),r=(u.r+(k==='guard'?17:12))*Z,pu=.78+.22*Math.sin(t*6+u.id);
      c.beginPath();c.ellipse(x,y,r,r*KY,0,0,TAU);
      c.fillStyle='rgba('+a+','+(.26*fade*pu).toFixed(3)+')';c.fill();
      c.lineWidth=2.6;c.strokeStyle='rgba('+b+','+(.9*fade*pu).toFixed(3)+')';c.stroke()
    }
    c.restore()
  }
}
function khRallyTop(c,g,t){
  for(const k of ['burst','guard']){
    const left=khRallyLeft(g,k);if(!(left>0))continue;
    const [a,b]=KH_RALLY_INK[k],Z=VIEW.z,fade=Math.min(1,left/1.2);
    c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
    for(const u of g.party){
      if(!u.alive||u.swal>0)continue;
      const [x,y]=W2S(u.x,u.y);
      if(x<-40||x>LW+40||y<-20||y>LH+90)continue;
      for(let i=0;i<5;i++){
        const q=(t*(k==='burst'?1.25:.8)+i*.2+u.id*.37)%1,s=(i/4-.5)*34*Z,w=Math.sin(t*5+i*2+u.id)*3*Z,h=(8+66*q)*Z,l=(k==='burst'?17:11)*Z*(1-q*.5);
        c.beginPath();c.moveTo(x+s+w,y-h);c.lineTo(x+s*.9+w*.6,y-h-l);
        c.lineWidth=(k==='burst'?3.2:2.4)*Z*(1-q)+.5;c.strokeStyle='rgba('+(i%2?a:b)+','+(.85*fade*(1-q)).toFixed(3)+')';c.stroke()
      }
    }
    c.restore()
  }
}
// 喊出去的那一下：一句大字、一声号角。
function khRallyEvent(g,e){
  banner(e.key==='burst'?'全队爆发！八秒伤害 +10%':'全队减伤！八秒受伤 −10%',e.key==='burst'?'#ffb070':'#a8e0ff',2.2);
  sfx('roar',.5);FX.shake=Math.max(FX.shake,e.key==='burst'?3:1.5)
}

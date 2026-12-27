/* @include render/wyrm-dawn.js */
/* 王座两战的标记都以实际单位或战场坐标为锚。桥面裂口、龙鳞和钟塔只在相应阶段绘制。 */
function ntThroneGem(c,x,y,r,col){
  c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.65,y);c.lineTo(x,y+r);
  c.lineTo(x-r*.65,y);c.closePath();c.fillStyle=col;c.fill();
  c.lineWidth=1.5;c.strokeStyle='#190f1e';c.stroke();
  c.beginPath();c.moveTo(x,y-r*.65);c.lineTo(x+r*.35,y);c.lineTo(x,y);
  c.fillStyle='#fff8d9';c.fill();
}
function ntThroneGround(c,g,n,b,t){
  if(n.drake)ntDrakeFloor(c,g,n,b);
  const j=n.cast,z=VIEW.z,[x,y]=W2S(b.x,b.y);
  c.save();c.lineJoin='round';c.lineCap='round';
  if(j?.kind==='king'){
    const q=g.byId[j.guard];
    if(q?.alive){
      const [a,d]=W2S(q.x,q.y);
      const frac=clamp((g.t-j.t0)/(j.until-j.t0),0,1);
      c.save();c.translate(a,d);c.scale(z,z*KY);
      const gold=j.sealed;
      c.fillStyle=gold?'#e4a52b66':'#8d4fa846';c.strokeStyle=gold?'#ffe185':'#b58bd6';c.lineWidth=5;
      c.beginPath();c.arc(0,0,66,0,TAU);c.fill();c.stroke();
      c.beginPath();c.arc(0,0,66,-PI/2,TAU*frac-PI/2);
      c.strokeStyle=gold?'#fff8d1':'#e6ccff';c.lineWidth=3;c.stroke();
      c.rotate(t*.7);
      for(let i=0;i<8;i++){c.rotate(PI/4);ntThroneGem(c,0,-55,8,gold?'#ffc64e':'#d28cff')}
      c.restore();
    }
  }
  if(n.split&&!g.crown){
    c.save();c.translate(x,y);c.scale(z,z*KY);
    c.beginPath();
    for(const k of [-1,1]){
      for(let i=-13;i<=13;i++){
        const dx=k*(15+7*Math.sin(i*3.2+k)+4*Math.cos(i*.7)),dy=k*i*44;
        if(i===-13&&k===-1)c.moveTo(dx,dy);else c.lineTo(dx,dy);
      }
    }
    c.closePath();c.fillStyle='#0e0918';c.fill();c.lineWidth=3;c.strokeStyle='#c66235';c.stroke();
    for(let i=0;i<(FX.low?7:16);i++){
      const h=((t*46+i*77)%990)-495;
      c.fillStyle='#ffa94a';c.fillRect(7*Math.sin(h),h,2,6);
    }
    c.restore();
    if(j?.kind==='wing')for(const side of [1,2]){
      const q=g.byId[j.parts[side]];if(!q?.alive)continue;
      const [a,d]=W2S(q.x,q.y),s=side===1?-1:1;
      c.beginPath();c.moveTo(x+s*49*z,y-57*z);
      c.quadraticCurveTo(a+s*24*z,d-151*z,a,d-10*z);
      c.quadraticCurveTo(a-s*38*z,d-43*z,x+s*49*z,y-57*z);
      c.fillStyle='#652434bc';c.fill();c.lineWidth=3;c.strokeStyle='#e79453';c.stroke();
    }
  }
  if(j?.kind==='breath'){
    const fill=clamp((g.t-j.t0)/4.6,0,1);
    c.beginPath();
    if(n.pillars){
      for(const [dx,dy] of CROWN_FOOT)c.lineTo(x+dx*z,y+(dy+230)*z*KY);
      c.closePath()
    }else c.ellipse(x,y,b.arena.r*z,b.arena.r*z*KY,0,0,TAU);
    for(const m of j.walls){
      const [wx,wy]=W2S(m.x,m.y);
      c.moveTo(wx+m.r*z,wy);c.ellipse(wx,wy,m.r*z,m.r*z*KY,0,0,TAU);
    }
    c.save();c.globalAlpha=n.pillars?.045+fill*.165:.09+fill*.29;c.fillStyle='#ff601b';c.fill('evenodd');c.restore();
    for(const m of j.walls){
      const [a,d]=W2S(m.x,m.y);
      c.save();c.translate(a,d);c.scale(z,z*KY);
      c.beginPath();c.arc(0,0,m.r,0,TAU);c.fillStyle=m.damaged?"#ff9c2546":"#65ffbf46";c.fill();c.strokeStyle=m.damaged?"#ffc077":"#89ffd7";c.lineWidth=3;c.stroke();
      c.rotate(Math.atan2(b.y-m.y,b.x-m.x));
      for(let i=-2;i<=2;i++){
        const k=m.r*.78-i*i*4;
        c.beginPath();c.moveTo(k,i*20-12);c.lineTo(k+22,i*20);c.lineTo(k,i*20+12);c.lineTo(k-10,i*20);c.closePath();
        c.fillStyle='#433448';c.fill();c.strokeStyle='#ffc178';c.lineWidth=2;c.stroke();
      }
      c.restore();
    }
  }
  if(!g.crown&&b.mob==='nt_dragon'&&n.stage>=3){
    for(let i=0;i<4;i++){
      const a=x+(i%2?1:-1)*221*z,d=y+(i<2?-1:1)*179*z*KY;
      const lit=i<n.lights;
      c.beginPath();c.ellipse(a,d,28*z,28*z*KY,0,0,TAU);
      c.fillStyle=lit?'#f7b84c68':'#171225bf';c.fill();
      c.strokeStyle=lit?'#ffe4a3':'#a57558';c.lineWidth=2;c.stroke();
      ntThroneGem(c,a,d-4*z,lit?11:7,lit?'#ffbc37':'#786984');
    }
  }
  c.restore();
}
function ntThroneTop(c,g,n,b,t){
  if(n.drake)ntDrakeTop(c,g,n);
  const j=n.cast,z=VIEW.z;
  c.save();c.lineJoin='round';c.lineCap='round';
  if(j?.kind==='king'||j?.kind==='scale'||j?.kind==='wing'){
    const q=ntThroneTarget(g,b,n,g.player);
    if(q?.alive&&q!==b){
      const [x,y]=W2S(q.x,q.y);
      c.save();c.translate(x,y-34*z);
      if(j.kind==='king'){
        c.beginPath();c.moveTo(-14,-6);c.lineTo(-7,0);c.lineTo(0,-9);c.lineTo(7,0);
        c.lineTo(14,-6);c.lineTo(10,6);c.lineTo(-10,6);c.closePath();
        c.fillStyle='#f8bc56';c.fill();c.strokeStyle='#361837';c.lineWidth=2;c.stroke();
        ntThroneGem(c,0,1,5,'#b752f1');
      }else{
        c.scale(z,z);c.rotate(.08*Math.sin(t*4));
        for(let i=-1;i<=1;i++){
          c.save();c.translate(i*17,Math.abs(i)*8);c.rotate(-i*.41);
          c.beginPath();c.moveTo(0,-25);c.lineTo(14,-5);c.lineTo(0,16);c.lineTo(-14,-5);c.closePath();
          c.fillStyle=i?'#4c3746':'#733c31';c.fill();c.strokeStyle='#ffd080';c.lineWidth=2;c.stroke();
          ntThroneGem(c,0,-5,9,'#ff754c');c.restore();
        }
      }
      c.restore();
      const ay=y-86*z-7+Math.sin(t*6)*2;
      c.beginPath();c.moveTo(x-7,ay);c.lineTo(x+7,ay);c.lineTo(x,ay+9);c.closePath();
      c.fillStyle='#ffda79';c.fill();c.lineWidth=1.5;c.strokeStyle='#1e1120';c.stroke();
    }
  }
  if(j?.kind==='bell'&&j.light){
    const [x,y]=W2S(j.light.x,j.light.y);
    c.beginPath();c.moveTo(x-3,y-110);c.lineTo(x+3,y-110);c.lineTo(x+15,y);c.lineTo(x-15,y);
    c.fillStyle='#ffd56870';c.fill();
    ntThroneGem(c,x,y-22+2*Math.cos(t*5),9,'#ffd974');
  }
  if(n.stage===4){
    const [x,y]=W2S(b.x,b.y);
    if(!n.breach&&n.sunHits&&g.t-n.sunAt<.65){
      const i=n.sunHits-1;
      const a=x+(i%2?1:-1)*221*z,d=y+(i<2?-1:1)*179*z*KY;
      c.beginPath();c.moveTo(a,d);c.lineTo(x,y-54*z);
      c.save();c.globalAlpha*=1-(g.t-n.sunAt)/.65;
      c.strokeStyle='#ff9f3a88';c.lineWidth=9;c.stroke();
      c.strokeStyle='#fff4b1';c.lineWidth=2;c.stroke();c.restore();
    }
    if(!g.crown)ntThroneGem(c,x,y-54*z,(17+3*Math.sin(t*10))*z,n.perfect?'#ffcc3c':'#ff6060');
  }
  c.restore();
}

// 地面预警使用与战斗逻辑相同的圆心、半径和模拟时钟。
function ntDrakeFloor(c,g,n,b){
  const d=n.drake,t=g.t,z=VIEW.z;
  function ring(p,r,a,color,fill,dash=0){
    const [x,y]=W2S(p.x,p.y);
    c.save();c.translate(x,y);c.scale(1,KY);
    c.beginPath();c.arc(0,0,r*z,0,TAU);
    c.fillStyle=fill;c.fill();if(dash)c.setLineDash([5,3]);
    c.lineWidth=1.5;c.strokeStyle=color;c.stroke();c.setLineDash([]);
    if(a>0){c.beginPath();c.arc(0,0,r*z-3,-PI/2,-PI/2+TAU*clamp(a,0,1));c.lineWidth=3;c.stroke()}
    c.restore()
  }
  function aim(from,to,col){
    const [x,y]=W2S(from.x,from.y),[u,v]=W2S(to.x,to.y);
    const len=Math.hypot(u-x,v-y);if(len<28)return;
    c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));c.fillStyle=col;
    for(let x=13+(t*45)%17;x<len-10;x+=17){
      c.beginPath();c.moveTo(x,-4);c.lineTo(x+6,0);c.lineTo(x,4);c.lineTo(x+2,0);c.fill();
    }
    c.restore();
  }
  if(d.bait){
    const m=d.bait,u=g.byId[m.by];
    if(u){
      ring(m,58,(m.until-t)/2.8,'#ffde78','#eab24148');
      ring(u,124,0,'#ff9454','#ff602225',1);aim(u,m,'#ffe698')
    }
  }
  for(const m of d.fires){
    const u=g.byId[m.by];if(!u?.alive)continue;
    ring(u,108,1-(m.until-t)/3.6,'#ff8654','#93173465');
    if(u===g.player){ring(m,44,0,'#ffeab9','#ff923333',1);aim(u,m,'#ffe395')}
  }
  if(d.grip)ring(d.grip,67,(t-d.grip.t0)/1.2,'#ffcd7d','#ee3b2444');
  const since=t-(d.scorch-2.7);
  if(since>=0&&since<1.48){
    const point=n.breach?.hitAt&&!n.breach.landAt?b.arena:b;
    c.save();
    for(const delay of [0,.13,.32,1.05]){
      const p=(since-delay)/.68;
      if(p<0||p>=1)continue;
      c.globalAlpha=.64*(1-p);
      ring(point,85+760*p,0,delay===0?'#ffbf6f':'#fc8a65','#ff3c1207');
    }
    c.restore()
  }
  if(d.wardEnd>t)for(const u of liveP(g))if(ntDayWard(g,u))ring(u,36,0,'#92ecf9','#4ad9e72d');
}
function ntDrakeTop(c,g,n){
  const d=n.drake,j=d.grip,t=g.t;
  for(const m of d.fires){
    const u=g.byId[m.by];if(!u?.alive)continue;
    const [x,y]=W2S(u.x,u.y);
    ntThroneGem(c,x,y-43+Math.sin(t*8)*2,8,'#ff6a46');
    txt(c,'黑焰',x,y-57,'700 11px '+FONT,'#ffb39a','center',3)
  }
  if(j){
    const q=g.byId[j.part],v=g.byId[j.by];
    if(v?.alive){
      const [x,y]=W2S(j.x,j.y);
      if(q?.alive){
        rr(c,x-36,y-49,72,9,3);c.fillStyle='#261620';c.fill();
        c.fillStyle='#ffb14d';c.fillRect(x-34,y-47,68*q.hp/q.hpMax,5);
        txt(c,'镇压龙爪',x,y-58,'700 11px '+FONT,'#ffeab9','center',3)
      }else ntThroneGem(c,x,y-41,9,'#ff455d');
    }
  }

}
function ntDawnOptions(){
  const w=clamp(HUD.vitals.x-166,88,112),y=LH-96;
  return ['ward','pierce'].map((k,i)=>({k,w,x:HUD.vitals.x-w-14,y:y+39*i,h:34}));
}
function ntDawnTouch(g,p){
  if(g.night?.cast?.kind!=='bell'||!g.night.drake||g.night.cast.pick)return false;
  for(const b of ntDawnOptions())if(p.x>=b.x-3&&p.x<=b.x+b.w+3&&p.y>=b.y-4&&p.y<=b.y+b.h+4){
    if(ntDawnPick(g,b.k))sfx('click');
    return true;
  }
  return false;
}
function ntDawnHud(c,g){
  const n=g.night,j=n.cast;
  if(j?.kind!=='bell'||!g.player.alive||j.pick&&g.t>j.pickedAt+.46)return;
  c.save();c.textAlign='center';c.textBaseline='middle';
  for(const b of ntDawnOptions()){
    const ward=b.k==='ward',on=j.pick===b.k,fade=!!j.pick&&!on;
    const color=ward?'#9cf2f7':'#ffcc75';
    c.globalAlpha=fade?.32:.98;
    rr(c,b.x,b.y,b.w,b.h,5);
    const bg=c.createLinearGradient(0,b.y,0,b.y+b.h);
    bg.addColorStop(0,ward?'#225573':'#82381c');bg.addColorStop(1,'#17151f');
    c.fillStyle=bg;c.fill();c.strokeStyle=on?'#fff3d6':color;c.lineWidth=on?2:1;c.stroke();
    const x=b.x+16,y=b.y+16.5;
    c.beginPath();c.moveTo(x,y-9);c.lineTo(x+8,y-6);c.lineTo(x+6,y+4);c.lineTo(x,y+10);c.lineTo(x-6,y+4);c.lineTo(x-8,y-6);c.closePath();
    c.strokeStyle=color;c.lineWidth=1.5;c.stroke();
    if(ward){c.fillStyle=color;c.fillRect(x-1,y-5,2,10);c.fillRect(x-5,y-1,10,2)}
    else{c.beginPath();c.moveTo(x+4,y-11);c.lineTo(x-3,y-1);c.lineTo(x+2,y);c.lineTo(x-4,y+11);c.lineWidth=2;c.stroke()}
    c.fillStyle=on?'#fff9db':color;c.font='700 13px '+FONT;
    c.fillText((on?'✓ ':'')+(ward?'晨光守护':'龙心破甲'),b.x+b.w*.59,y,b.w-30);
    c.fillStyle=color;c.fillRect(b.x+3,b.y+b.h-2,(b.w-6)*j.light.hold,2);
  }
  c.restore();
}

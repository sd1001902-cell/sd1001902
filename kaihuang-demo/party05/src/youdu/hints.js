// 路标和行动键同为屏幕坐标。两者太近时优先保留行动键，小地图仍然画出路线。
function ydArrowClear(x,y){
 const b=HUD.ctx;
 return !HUD.ctxOn||!b||x<b.x-16||x>b.x+b.w+16||y<b.y-16||y>b.y+b.h+16
}
function ydInfo(c,g){
 if(HUD.mapBig||g.state!=='play'||SCREEN!=='play'||FX.banner||g.boss?.combat)return;
 const p=g.player,active=raidFighting(g),note=g.ydBrief?.end>g.t?g.ydBrief.s:'';
 const next=g.ydPath?.[0],dest=g.ydDest;
 const rest=g.auto&&!active&&g.calm<2&&g.ydKills.length&&g.party.some(u=>u.buffs.some(b=>b.fei));
 const area=ydRegion(p.x,p.y),forward=area<4&&g.gates[area]?g.map.regions[area].n:'';
 const progress='首领 '+g.ydKills.length+'/'+g.map.arenas.length;
 const info=note||(rest?'疫气消退后继续前进':'')||(active?'':dest?'前往'+ydNodes[dest][2]+'　·　摇杆接管':g.t<14?'点小地图选路　·　每区两王顺序不限':(forward?'前往'+forward:g.stage.n)+'　·　'+progress);
 c.save();
 if(info)txt(c,info,LW/2,35,'700 '+(LW<710?12:13)+'px '+FONT,note?'#ffce85':'#ffebba','center',3);
 if(!active&&p.alive&&!(g.auto&&g.calm<2)){
   // 标记只在仓内靠近粮索时出现，进入交互半径后由原版行动键接替。
   if(ydStoreReady(g)){
    const [sx,sy]=ydNodes.store,d=Math.hypot(p.x-sx,p.y-sy);
    if(d>175&&d<=500){
     const [X,Y]=W2S(sx,sy);
     if(X>SAFE.l+65&&X<LW-SAFE.r-76&&Y>78&&Y<LH-80){
      c.save();c.textBaseline='middle';
      txt(c,'粮索',X,Y-22,'700 13px '+FONT,'#ffdf92','center',3);
      c.beginPath();c.moveTo(X,Y-12);c.lineTo(X+5,Y-7);c.lineTo(X,Y-2);c.lineTo(X-5,Y-7);c.closePath();
      c.lineWidth=2;c.strokeStyle='#26180e';c.stroke();c.fillStyle='#ffdf92';c.fill();c.restore()
     }
    }
   }
   const key=next||((g.ydStartReg||1)===1&&g.t<15&&p.y>=1500?'bridge':null);
   if(key){
    const [x,y]=ydNodes[key],a=Math.atan2((y-p.y)*KY,x-p.x),[X,Y]=W2S(p.x,p.y);
    // 正北方向的双箭头给本人的金色头标留出空间。读取同一帧的标记位置，骑乘也适用。
    const r=rs(p),dx=Math.cos(a),dy=Math.sin(a);
    let ax=X+dx*68,ay=Y-12+dy*65;
    if(dy<0&&Math.abs(ax-r.khBeaconX)<29&&ay>r.khBeaconTop-36){
      ay=r.khBeaconTop-36;
      ax=X+dx*(ay-Y+12)/dy;
    }
    if(ay>53&&ydArrowClear(ax,ay)){
     c.translate(ax,ay);c.rotate(a);
     c.lineCap=c.lineJoin='round';c.beginPath();for(let k of [0,8]){c.moveTo(k-6,-7);c.lineTo(k,0);c.lineTo(k-6,7)}
     c.lineWidth=5;c.strokeStyle='#19151ab0';c.stroke();c.lineWidth=2.8;c.strokeStyle='#ffda82';c.stroke()
    }
   }
 }
 c.restore()
}

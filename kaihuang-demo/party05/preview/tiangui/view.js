// 北极天柜三地连行。实景、地图与点按共用投影平面，始终以北为上。
twScene=function(g){
  STAGE_G=null;SCENE.kind='five';SCENE.key='five_tiangui';SCENE.g={};SCENE.props=[];
  SCENE.lim={x0:XL-SX,x1:XL+XW-SX,y0:(XT-SY)/KY,y1:(XT+XH-SY)/KY}
};
twGround=function(c,g){
  const z=VIEW.z,[ox,oy]=W2S(XL-SX,(XT-SY)/KY),s=z*XSCALE,t=NOW;
  c.save();c.fillStyle='#243747';c.fillRect(0,0,LW,LH);
  tgLand.draw(c,g,ox,oy,z);
  c.translate(ox,oy);c.scale(s,s);
  const inView=(x,y,w=30)=>x*s+ox>-w&&x*s+ox<LW+w&&y*s+oy>-w&&y*s+oy<LH+w;
  tgDetails(c,g,inView,t);
  c.restore();
  const d=g.tw.destination;
  if(!d)return;
  const x=ox+(d.x-XL)*z,y=oy+(d.y-XT)*z;
  c.save();
  for(const u of [0,t%1]){
    const r=(23+15*u)*z;
    c.globalAlpha=1-u;c.beginPath();c.ellipse(x,y,r,r*.52,0,0,TAU);
    c.strokeStyle='#49301e';c.lineWidth=3.4;c.stroke();
    c.strokeStyle='#ffedac';c.lineWidth=1.6;c.stroke()
  }
  c.globalAlpha=1;
  twPath(c,[[x,y-5],[x+6,y-15],[x-6,y-15]],'#ffe394','#513826',1.4);
  c.restore()
};

const tgBosses=[7,12];
function tgBossCount(q){return tgBosses.filter(zone=>q.beaten[q.bossGroups[zone]]).length}
function tgBossName(zone){return twBossName('tiangui',zone)}
// 小横屏下聊天气泡位于全图边缘，打开地图时让出这块视野。
const tgChatHud=drawChatHud;
drawChatHud=function(c,g){if(!HUD.mapBig)tgChatHud(c,g)};
twHint=function(c,g){
  if(g.pull||HUD.mapBig||FX.banner||g.state!=='play'||!g.player.alive)return;
  const q=g.tw;
  if(q.destination||q.aim||g.auto)return;
  const done=tgBossCount(q);
  let msg='';
  if(done===1){
    msg=q.beaten[q.bossGroups[7]]?'巴蛇已败　·　向东挑战龙螭':'龙螭已败　·　向西挑战巴蛇'
  }else if(!g.ks.go&&g.t<22){
    msg=g.t<11?'西行战巴蛇　·　东行战龙螭':'点地移动　·　点右上小地图选路'
  }
  if(!msg)return;
  c.save();c.font='600 13px '+FONTS;
  const w=c.measureText(msg).width+32;
  rr(c,(LW-w)/2,40,w,26,6);c.fillStyle='rgba(12,25,38,.86)';c.fill();
  txt(c,msg,LW/2,58,c.font,'#ffedc6','center',1.6);c.restore()
};

// 只供绘图。复用路径并按行进距离更新，避免闯入战斗、悬崖或巡逻变向时指示直穿山体。
let tgMapRect=null,tgTrailCache=null;
function tgMapTrail(g){
  const q=g.tw,d=q.destination,e=g.byId[q.aim||q.interest];
  if(!d&&(!e?.alive||g.pull||e.reset))return null;
  const [x,y]=plane(g.player),[X,Y]=d?[d.x,d.y]:plane(e);
  let old=tgTrailCache;
  if(!old||old.q!==q||old.destination!==d||Math.abs(old.X-X)+Math.abs(old.Y-Y)>50||
     Math.abs(old.x-x)+Math.abs(old.y-y)>68||old.path.length<2||!twFree(g,x,y,...old.path[1])){
    const path=d?.path?.length>1&&old?.destination!==d&&twFree(g,x,y,...d.path[1])?d.path:tgRoute(x,y,X,Y);
    old=tgTrailCache={q,x,y,X,Y,path,destination:d}
  }
  return old.path.length>1?[[x,y],...old.path.slice(1)]:null
}
function tgAtlas(c,g,x,y,w,h,big){
  const q=g.tw,p=plane(g.player),k=big?w/XW:Math.min(w/1890,h/1300);
  const ox=big?x:x+w/2-clamp((p[0]-XL)*k,w/2,XW*k-w/2);
  const oy=big?y:y+h/2-clamp((p[1]-XT)*k,h/2,XH*k-h/2);
  const point=([X,Y])=>[ox+(X-XL)*k,oy+(Y-XT)*k];
  c.save();rr(c,x,y,w,h,6);c.clip();c.drawImage(tgArt,ox,oy,XW*k,XH*k);
  c.fillStyle='rgba(5,18,34,.24)';c.fillRect(x,y,w,h);
  const path=tgMapTrail(g);
  if(path){
    const line=path.map(point);
    c.save();twPath(c,line,null,'#291f1ddd',big?3.8:2.5);
    c.setLineDash(big?[5,3]:[3,2]);twPath(c,line,null,'#ffe498',big?2:1.35);c.restore();
    twDisc(c,...line.at(-1),big?4:3,'#ffe498','#241c17',1)
  }
  for(const [i,s] of groups.entries()){
    const zone=rooms[s[0]].zone,pack=q.packs[i];
    if(!TW_BOSS_STAGE[zone]){
      for(const e of pack){
        if(!e.alive)continue;
        const [X,Y]=point(plane(e));
        twDisc(c,X,Y,big?3.1:2.1,e.combat?'#fff296':s.patrol?'#ffac51':'#ff675e','#442326',1.1);
        if(big)tgMapRect.hits.push({x:X,y:Y,unit:e,r:10})
      }
      continue
    }
    const [X,Y]=point([s[1],s[2]]),done=q.beaten[i],col=done?'#a1ebc7':'#ffda8b',r=big?13:7;
    twPath(c,[[X,Y-r],[X+r,Y],[X,Y+r],[X-r,Y]],done?'#14433f':'#552d22',col,1.45);
    if(big){
      txt(c,done?'✓':'王',X,Y+4,'bold 11px '+FONT,col,'center',1);
      txt(c,rooms[s[0]].name,X,Y-20,'bold 14px '+FONTS,col,'center',4);
      tgMapRect.hits.push({x:X,y:Y,zone,r:17});
      tgMapRect.hits.push({x:X,y:Y-24,zone,r:22})
    }
  }
  if(big){
    for(const [i,r] of rooms.entries()){
      if(TW_BOSS_STAGE[r.zone])continue;
      const [a,b]=point(r.center),seen=q.discovered.has(i);
      const Y=b+(r.zone===8?-25:r.zone===9?27:32);
      txt(c,r.name,a,Y,(seen?'bold ':'')+(w>450?14:13)+'px '+FONTS,seen?'#ffedaf':'#e2edf2','center',4);
      tgMapRect.labels.push({x:a,y:Y-5,room:r})
    }
  }
  for(const u of g.party)if(u.alive&&u!==g.player)twDisc(c,...point(plane(u)),big?3:2,'#b7f5ef','#112c38',1);
  const [px,py]=point(p);twDisc(c,px,py,big?7:5,'#123142','#fff7df',1.4);
  twDisc(c,px,py,big?4.5:3,'#59eae4');
  c.restore();rr(c,x,y,w,h,6);c.strokeStyle='#c8af7f';c.lineWidth=1.25;c.stroke()
}

twMini=function(c,g,big){
  const m=HUD.map,q=g.tw;
  c.save();c.lineJoin=c.lineCap='round';
  if(!big){
    tgAtlas(c,g,m.x,m.y,m.w,m.h,false);
    txt(c,rooms[q.where].name,m.x+m.w/2,m.y+m.h-5,'600 11px '+FONTS,'#fff5d3','center',3.5);
    c.restore();return
  }
  const left=SAFE.l+16,right=SAFE.r+16,bottom=(SAFE.b||0)+14;
  const side=158,gap=13,h=Math.min(LH-51-bottom,(LW-left-right-side-gap)/1.5,420),w=h*1.5;
  const x=left+(LW-left-right-w-gap-side)/2,y=51+(LH-51-bottom-h)/2,rx=x+w+gap;
  tgMapRect={x,y,w,h,hits:[],labels:[]};twMapButtons=[];
  c.fillStyle='#030b17cf';c.fillRect(0,0,LW,LH);
  rr(c,x-10,y-44,w+side+gap+20,h+54,10);c.fillStyle='#101e2afc';c.fill();
  c.strokeStyle='#a8946e';c.lineWidth=1.2;c.stroke();
  txt(c,'北极天柜',x+2,y-16,'bold 18px '+FONTS,'#f6dea8','left',1);
  txt(c,'已发现 '+q.discovered.size+' / '+rooms.length,x+95,y-16,'13px '+FONT,'#bfced8','left',1);
  function button(id,X,Y,W,H,title){
    const b={id,x:X,y:Y,w:W,h:H};twMapButtons.push(b);
    rr(c,X,Y,W,H,5);c.fillStyle='#213342';c.fill();c.strokeStyle='#7b7968';c.lineWidth=1;c.stroke();
    txt(c,title,X+W/2,Y+H/2+4.5,'600 13px '+FONTS,'#f5e6c1','center',1)
  }
  button('help',rx,y-38,93,31,'说明与重开');
  button('close',rx+100,y-38,side-100,31,'关闭 ×');
  tgAtlas(c,g,x,y,w,h,true);
  const line=(s,Y,col='#d0dce6',size=12)=>txt(c,s,rx+3,y+Y,'600 '+size+'px '+FONT,col,'left',1);
  const rightText=(s,Y,col)=>txt(c,s,rx+side-3,y+Y,'600 12px '+FONT,col,'right',1);
  line('首领  '+tgBossCount(q)+' / 2',17,'#ffe2a5',15);
  rightText('任选先后',17,'#c2d3dd');
  tgBosses.forEach((z,i)=>{
    const j=q.bossGroups[z],done=q.beaten[j],active=q.activeBoss===j,Y=27+i*41;
    const busy=q.activeBoss!=null&&!active;
    const col=done?'#a6e5cc':active?'#ffb09b':busy?'#bdc8cd':'#ffdb9a';
    if(!done&&!busy)twMapButtons.push({id:'boss',zone:z,x:rx,y:y+Y,w:side,h:36});
    rr(c,rx,y+Y,side,36,5);c.fillStyle=done?'#163638':'#352e29';c.fill();
    c.strokeStyle=done?'#50837c':'#9c8056';c.lineWidth=1;c.stroke();
    line('  '+(i?'东':'西')+' · '+tgBossName(z),Y+23,col,14);
    rightText(done?'已击败  ':active?'交战中  ':busy?'待脱战  ':'前往 ›  ',Y+22,col)
  });
  const fr=clamp(g.ks.sup/KS_NEED,0,1);
  line('镇压  '+Math.floor(fr*100)+'%',129,'#a4e7d9',13);
  rightText('选做',129,'#bdd0dc');
  rr(c,rx+3,y+138,side-6,5,2);c.fillStyle='#324654';c.fill();
  if(fr>0){c.fillStyle='#75cebb';c.fillRect(rx+3,y+138,(side-6)*fr,5)}
  if(h>=270){
    line('●  你的位置',169,'#89eee9');
    line('●  驻守',191,'#ff908a');rightText('●  巡逻　',191,'#ffbb78')
  }
  if(h>=311){
    line('用时 '+ksMMSS(ksTime(g)),221,'#c3d5df');rightText('倒地 '+g.ks.deaths+' 次',221,'#c3d5df')
  }
  if(h>=224){
    line('点地寻路，点怪出手',h-27,'#f6e7c1');
    line('摇杆或方向键可接管',h-6,'#afc8d6')
  }
  c.restore()
};

twMapTap=function(p){
  const r=tgMapRect,b=twMapHit(p);
  HUD.mapBig=false;khReleaseControls(true);
  if(!r||b?.id==='close')return true;
  if(b?.id==='help'){tgHelp();return true}
  const inside=p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
  if(!inside&&!b)return true;
  let nearest=null,best=Infinity;
  for(const a of r.hits){
    const d=Math.hypot(p.x-a.x,p.y-a.y);
    if(d<=a.r&&d<best){best=d;nearest=a}
  }
  const zone=b?.zone||nearest?.zone;
  const boss=zone&&G.tw.packs[G.tw.bossGroups[zone]]?.find(e=>e.alive);
  const unit=boss||nearest?.unit;
  if(unit?.alive){
    if(unit.combat||tgCanPull(G,unit)){
      tgTarget(unit);G.input.target=unit.id
    }else toast('暂时无法接战');
    return true
  }
  const label=r.labels.find(a=>Math.abs(p.x-a.x)<32&&Math.abs(p.y-a.y)<12);
  const center=zone?rooms.find(a=>a.zone===zone).center:label?.room.center;
  if(center)tgWalkTo(G,...center);
  else tgWalkTo(G,XL+(p.x-r.x)/r.w*XW,XT+(p.y-r.y)/r.h*XH);
  return true
};

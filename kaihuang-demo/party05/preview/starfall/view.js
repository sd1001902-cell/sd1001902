// 星陨遗迹三片连行。实景、地图与点按共用投影平面，始终以北为上。
twScene=function(g){
  STAGE_G=null;SCENE.kind='five';SCENE.key='five_ruins';SCENE.g={};SCENE.props=[];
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
  tgMechanisms(c,g);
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
function tgBossName(zone){return twBossName('ruins',zone)}
function tgPercent(k){return clamp(Math.floor(k.sup*100/KS_NEED),0,100)}
// 远程跟队时裂墙可能刚好在右上角。只在冲撞和破壁瞬间给墙面让出视野，
// 保留原点按范围，展开的大地图不受影响。
function tgCornerAlpha(g,m){
  const w=g.tw?.wall;
  if(!w||HUD.mapBig)return 1;
  const cast=g.byId[w.id]?.bc,age=g.t-w.broke;
  const fade=w.open?clamp((1.05-age)/.35,0,1):
    cast?.id==='line'?clamp(cast.t/.18,0,1):0;
  if(!fade)return 1;
  const [x,y]=W2S(w.x,w.y);
  const cover=Math.min(x-m.x+82,m.y+m.h+118-y,LW+120-x,y+90);
  return 1-.97*fade*clamp(cover/55,0,1)
}
// 复用计时条第一行的留白，战斗中也能同时看到两王进度、镇压和裂墙状态。
const tgClockHud=ksHud;
ksHud=function(c,g,m){
  if(!g.tw)return tgClockHud(c,g,m);
  c.save();c.globalAlpha*=tgCornerAlpha(g,m);
  tgClockHud(c,g,m);
  const n=tgBossCount(g.tw);
  txt(c,'首领 '+n+'/2',m.x+78,m.y+m.h+22,'600 11px '+FONT,n===2?'#9de5d0':'#f4d7a1','center',1.8);
  const w=g.tw.wall;
  if(w)txt(c,tgWallLabel(g,true),m.x+86,m.y+m.h+47,'600 10px '+FONT,w.open?'#9ce4c3':'#ffd498','center',1.6);
  c.restore()
};
// 小横屏下聊天气泡位于全图边缘，打开地图时让出这块视野。
const tgChatHud=drawChatHud;
drawChatHud=function(c,g){if(!HUD.mapBig)tgChatHud(c,g)};
function tgWallLabel(g,brief=false){
  const w=g.tw.wall;
  if(w.open)return brief?'墙已开':'捷径已通';
  if(w.fuse){
    const n=Math.max(1,Math.ceil(w.fuse-g.t));
    return brief?'爆破 '+n+'秒':n+' 秒后爆破'
  }
  return brief?'墙未开':'裂墙未开'
}
function tgBridgePatrol(q){
  return groups.some((s,i)=>rooms[s[0]].zone===10&&s.patrol&&q.packs[i].some(e=>e.alive))
}
twHint=function(c,g){
  if(HUD.mapBig||FX.banner||g.state!=='play'||!g.player.alive)return;
  const q=g.tw,w=q.wall,zone=rooms[q.where].zone,ram=g.byId[w.id];
  // 墙边的世界文字容易被小地图、队员和名牌遮住。并封接战时固定在目标读条下方。
  const locked=ram?.bc?.id==='line';
  let msg='';
  if(!w.open&&w.fuse){
    msg='并封已倒　·　'+tgWallLabel(g)
  }else if(!w.open&&ram?.combat){
    if(locked)msg=FX.toast?.s==='它要冲过来了，往旁边闪！'?'破壁冲撞　·　方向已锁定':'红线已锁定 · 横移';
    else msg=g.tank===g.player&&!g.auto?'站在并封与裂墙之间':'引并封撞开裂墙'
  }else if(g.pull)return;
  else if(!w.open&&zone===9){
    msg=g.tank===g.player&&!g.auto?'站在并封与裂墙之间　·　红线锁定后横移':'引并封撞开裂墙'
  }else if(q.destination||q.aim||g.auto)return;
  else if(zone===10&&tgBridgePatrol(q)){
    msg='桥上有巡逻　·　可在桥头稍候'
  }else if(tgBossCount(q)===1){
    msg=q.beaten[q.bossGroups[7]]?'朱厌已败　·　东行挑战诸怀':'诸怀已败　·　西行挑战朱厌'
  }else if(!g.ks.go&&g.t<25){
    msg=g.t<10?'西崖战朱厌　·　东坡战诸怀':g.t<18?'北走吊桥　·　矿洞可引并封破墙':'点小地图选路　·　按 G 切换模式'
  }
  if(!msg)return;
  c.save();c.font='600 13px '+FONTS;
  const mw=c.measureText(msg).width+32,y=g.pull?72:40;
  rr(c,(LW-mw)/2,y,mw,26,6);c.fillStyle=locked?'rgba(62,23,22,.93)':'rgba(24,20,30,.89)';c.fill();
  txt(c,msg,LW/2,y+18,c.font,locked?'#ffce99':'#ffedc6','center',1.6);c.restore()
};

// 只供绘图。复用路径并按行进距离更新，避免闯入战斗、悬崖或巡逻变向时指示直穿山体。
let tgMapRect=null,tgTrailCache=null;
function tgMapTrail(g){
  const q=g.tw,d=q.destination,e=g.byId[q.aim||q.interest];
  if(!d&&(!e?.alive||g.pull||e.reset))return null;
  const [x,y]=plane(g.player),[X,Y]=d?[d.x,d.y]:plane(e);
  const open=q.wall.open,via=!d&&!q.aim&&g.auto&&tgBridgeVia(g,g.player,e);
  let old=tgTrailCache;
  if(!old||old.q!==q||old.open!==open||!!old.via!==!!via||old.destination!==d||Math.abs(old.X-X)+Math.abs(old.Y-Y)>50||
     Math.abs(old.x-x)+Math.abs(old.y-y)>68||old.path.length<2||!twFree(g,x,y,...old.path[1])){
    // 自动选吊桥时，开墙后的短路也不能把虚线从桥面拉回矿洞。
    const path=via?tgRoute(x,y,...via).concat(tgRoute(...via,X,Y).slice(1)):tgRoute(x,y,X,Y);
    old=tgTrailCache={q,x,y,X,Y,path,destination:d,open,via}
  }
  return old.path.length>1?[[x,y],...old.path.slice(1)]:null
}
function tgAtlas(c,g,x,y,w,h,big){
  const q=g.tw,p=plane(g.player),k=big?w/XW:Math.min(w/1890,h/1300);
  const ox=big?x:x+w/2-clamp((p[0]-XL)*k,w/2,XW*k-w/2);
  const oy=big?y:y+h/2-clamp((p[1]-XT)*k,h/2,XH*k-h/2);
  const point=([X,Y])=>[ox+(X-XL)*k,oy+(Y-XT)*k];
  c.save();rr(c,x,y,w,h,6);c.clip();c.drawImage(tgArt,ox,oy,XW*k,XH*k);
  c.fillStyle='rgba(19,12,27,.26)';c.fillRect(x,y,w,h);
  const path=tgMapTrail(g);
  if(path){
    const line=path.map(point);
    c.save();twPath(c,line,null,'#291f1ddd',big?3.8:2.5);
    c.setLineDash(big?[5,3]:[3,2]);twPath(c,line,null,'#ffe498',big?2:1.35);c.restore();
    twDisc(c,...line.at(-1),big?4:3,'#ffe498','#241c17',1)
  }
  // 断墙方向取碰撞线的切向量。开墙后只标出两端，空出的中央与路线相通。
  const wall=q.wall;
  const at=a=>point([SX+wall.x-a*wall.ny,SY+(wall.y+a*wall.nx)*KY]);
  const tips=[at(-wall.half),at(wall.half)],[mx,my]=at(0);
  const mark=wall.open?'#8debc0':'#ffc47d';
  if(!wall.open){
    twPath(c,tips,null,'#34171b',big?7:4);
    twPath(c,tips,null,'#ff9661',big?4:2)
  }
  for(const end of tips)twDisc(c,...end,big?3.6:2.2,mark,'#351e20',1.2);
  if(big){
    const Y=my-21;
    txt(c,wall.open?'捷径':wall.fuse?'爆破':'裂墙',mx+7,Y,'bold 12px '+FONTS,mark,'center',3.5);
    tgMapRect.hits.push({x:mx+7,y:Y-4,zone:9,r:15});
    tgMapRect.hits.push({x:mx,y:my,zone:9,r:8})
  }
  for(const [i,s] of groups.entries()){
    const zone=rooms[s[0]].zone,pack=q.packs[i];
    if(!TW_BOSS_STAGE[zone]){
      if(s.patrol&&pack.some(e=>e.alive)){
        const ends=s.patrol.map(point);
        c.save();c.setLineDash(big?[3,3]:[2,2]);
        twPath(c,ends,null,'#e8ab61',big?1.7:1.15);c.restore();
        if(big)for(const end of ends)twDisc(c,...end,2.4,'#51352a','#ffcc83',1.25)
      }
      for(const e of pack){
        if(!e.alive)continue;
        const [X,Y]=point(plane(e)),ram=e.id===wall.id;
        const col=ram?'#dab4ff':e.combat?'#fff296':s.patrol?'#ffac51':'#ff726a';
        twDisc(c,X,Y,ram?(big?4.6:3):big?3:2.1,col,'#442326',1.1);
        if(big){
          tgMapRect.hits.push({x:X,y:Y,unit:e,r:9});
          if(ram){
            txt(c,'并封',X+9,Y+25,'bold 12px '+FONTS,col,'center',3.5);
            tgMapRect.hits.push({x:X+9,y:Y+20,unit:e,r:13})
          }
        }
      }
      continue
    }
    const [X,Y]=point([s[1],s[2]]),done=q.beaten[i];
    const col=done?'#a1ebc7':'#ffda8b',r=big?12:7;
    twPath(c,[[X,Y-r],[X+r,Y],[X,Y+r],[X-r,Y]],done?'#14433f':'#552d22',col,1.45);
    if(big){
      txt(c,done?'✓':'王',X,Y+4,'bold 11px '+FONT,col,'center',1);
      txt(c,rooms[s[0]].name,X,Y-17,'bold 14px '+FONTS,col,'center',3.5);
      tgMapRect.hits.push({x:X,y:Y,zone,r:15});
      tgMapRect.labels.push({x:X,y:Y-22,room:rooms[s[0]]})
    }
  }
  if(big){
    const off={6:[-2,32],8:[-8,-30],9:[-22,27],10:[0,-15],11:[5,-27],13:[-17,32]};
    for(const [i,r] of rooms.entries()){
      if(TW_BOSS_STAGE[r.zone])continue;
      const [a,b]=point(r.center),seen=q.discovered.has(i);
      const [dx,dy]=off[r.zone]||[0,18],X=a+dx,Y=b+dy;
      txt(c,r.name,X,Y,'600 13px '+FONTS,seen?'#ffedaf':'#e2edf2','center',3.5);
      tgMapRect.labels.push({x:X,y:Y-5,room:r})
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
    c.globalAlpha*=tgCornerAlpha(g,m);
    tgAtlas(c,g,m.x,m.y,m.w,m.h,false);
    txt(c,rooms[q.where].name,m.x+m.w/2,m.y+m.h-5,'600 11px '+FONTS,'#fff5d3','center',3.5);
    c.restore();return
  }
  const left=SAFE.l+16,width=LW-left-SAFE.r-16,bottom=(SAFE.b||0)+14,gap=12;
  const side=clamp(width*.24,158,182);
  const h=Math.min((width-side-gap)*XH/XW,LH-51-bottom-72,328),w=h*XW/XH;
  const x=left+(width-w-side-gap)/2,y=51+(LH-51-bottom-h-72)/2,rx=x+w+gap;
  tgMapRect={x,y,w,h,hits:[],labels:[]};twMapButtons=[];
  c.fillStyle='#080916cf';c.fillRect(0,0,LW,LH);
  rr(c,x-10,y-44,rx+side-x+20,h+126,10);c.fillStyle='#191b29fc';c.fill();
  c.strokeStyle='#a8946e';c.lineWidth=1.2;c.stroke();
  txt(c,'星陨遗迹',x+2,y-16,'bold 18px '+FONTS,'#f6dea8','left',1);
  txt(c,'已发现 '+q.discovered.size+' / '+rooms.length,x+90,y-16,'13px '+FONT,'#bfced8','left',1);
  txt(c,'点地寻路　·　点怪接战',x+w-3,y-16,'13px '+FONTS,'#edddbc','right',1);
  function button(id,X,Y,W,H,title,zone,tag,accent){
    const tone=accent==='green'?['#183d3d','#69ad9e','#aeefcf']:
      accent==='gold'?['#392d26','#9c8056','#ffdb9a']:['#262c3e','#64687a','#f1e5cb'];
    twMapButtons.push({id,x:X,y:Y,w:W,h:H,zone});
    rr(c,X,Y,W,H,5);c.fillStyle=tone[0];c.fill();c.strokeStyle=tone[1];c.lineWidth=1;c.stroke();
    txt(c,title,tag?X+10:X+W/2,Y+H/2+4.5,'600 '+(tag?14:13)+'px '+FONTS,tone[2],tag?'left':'center',1);
    if(tag)txt(c,tag,X+W-9,Y+H/2+4,'600 12px '+FONT,tone[2],'right',1)
  }
  button('help',rx,y-38,side-64,31,'说明与重开');
  button('close',rx+side-58,y-38,58,31,'关闭 ×');
  tgAtlas(c,g,x,y,w,h,true);
  const legend=[['●  你的位置','#8eeae5'],['●  驻守','#ff8b80'],['●  巡逻','#ffbd71'],['●  并封','#dbbcff']];
  legend.forEach(([s,col],i)=>txt(c,s,x+(i+.5)*w/4,y+h+21,'600 12px '+FONT,col,'center',1));
  const bw=(w-18)/4;
  [6,8,11,13].forEach((z,i)=>{
    const r=rooms.find(r=>r.zone===z);
    button('site',x+i*(bw+6),y+h+31,bw,40,r.name,z,null,r===rooms[q.where]?'green':null)
  });

  const line=(s,Y,col='#d0dce6',size=12)=>txt(c,s,rx+3,y+Y,'600 '+size+'px '+FONT,col,'left',1);
  const right=(s,Y,col='#c2d3dd')=>txt(c,s,rx+side-3,y+Y,'600 12px '+FONT,col,'right',1);
  const extra=Math.max(0,h-215),bh=34+Math.min(6,extra*.1),stride=bh+6;
  line('首领  '+tgBossCount(q)+' / 2',17,'#ffe2a5',15);right('任选先后',17);
  tgBosses.forEach((z,i)=>{
    const j=q.bossGroups[z],done=q.beaten[j],active=q.activeBoss===j;
    const busy=q.activeBoss!=null&&!active;
    const tag=done?'已击败':active?'交战中':busy?'待脱战':'前往 ›';
    button('boss',rx,y+26+i*stride,side,bh,(i?'东':'西')+' · '+tgBossName(z),z,tag,done?'green':busy?null:'gold')
  });
  const top=26+2*stride+18+extra*.08,patrol=tgBridgePatrol(q);
  line('北壁选路',top,'#ffe2a5',14);right(g.auto?'自动偏好':'点击前往',top);
  for(const [i,z] of [9,10].entries()){
    const selected=g.auto&&q.crossing===z;
    const tag=i?(patrol?'巡逻中':'巡逻已清'):tgWallLabel(g);
    button('cross',rx,y+top+9+i*stride,side,bh,(selected?'◆ ':'')+(i?'走吊桥':'走矿洞'),z,tag,selected?'green':null)
  }
  const w0=q.wall;
  line(w0.open?'矿洞捷径可双向通行':w0.fuse?'并封已倒，稍候通行':'引并封冲撞矿洞裂墙',top+2*stride+21,w0.open?'#9fe8c7':'#f3d7ad');
  if(h>238)line(patrol?'桥头可等巡逻走远':'吊桥可直接通过',top+2*stride+41);
  line('镇压  '+tgPercent(g.ks)+'%',h+41,'#a4e7d9',13);right('选做',h+41);
  line('用时 '+ksMMSS(ksTime(g)),h+65);right('倒地 '+g.ks.deaths+' 次',h+65);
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
  const label=r.labels.find(a=>Math.abs(p.x-a.x)<a.room.name.length*7&&Math.abs(p.y-a.y)<10);
  const zone=b?.zone||nearest?.zone||(!nearest&&label?.room.zone);
  if(zone===9||zone===10){
    tgCrossing(G,zone);return true
  }
  const boss=TW_BOSS_STAGE[zone]&&G.tw.packs[G.tw.bossGroups[zone]]?.find(e=>e.alive);
  const unit=boss||nearest?.unit;
  if(unit?.alive){
    if(unit.combat||tgCanPull(G,unit)){
      tgTarget(unit);G.input.target=unit.id
    }else toast('暂时无法接战');
    return true
  }
  if(zone)tgWalkTo(G,...rooms.find(a=>a.zone===zone).center);
  else tgWalkTo(G,XL+(p.x-r.x)/r.w*XW,XT+(p.y-r.y)/r.h*XH);
  return true
};

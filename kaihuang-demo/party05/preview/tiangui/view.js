// 北极天柜五区连行。实景、地图与点按共用投影平面，始终以北为上。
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

// 九凤的翼根会盖住站在身后的近战。先合成完整的羽翼，再在被挡的人身边
// 柔化羽色。脚点、预警、头标和火茧仍由原来的图层绘制。
;(()=>{
  const active=u=>G?.tw&&u.mob==='tg_jiufeng'&&u===G.boss&&u.alive&&u.combat&&!u.m6egg;
  // 动作画稿准备好前后都保留遮挡处理，沿用各自的脚点和缩放。
  const paint=khBestiary.unit;
  khBestiary.unit=function(c,x,y,d,u,r,an,t,at,dead,hit,z){
    if(!active(u))return paint(...arguments);
    return compose(c,x,y,u,an,z,(ctx,X,Y)=>paint(ctx,X,Y,d,u,r,an,t,at,dead,hit,z))
  };
  if(typeof khBeastMotion!=='undefined'){
    const animate=khBeastMotion.unit;
    khBeastMotion.unit=function(c,v,x,y,u,r,an,t,at,z){
      if(!active(u))return animate(...arguments);
      return compose(c,x,y,u,an,z,(ctx,X,Y)=>animate(ctx,v,X,Y,u,r,an,t,at,z))
    }
  }
  let layer;
  function compose(c,x,y,u,an,z,draw){
    const bx=an?.X??x,by=an?.Y??y,h=khBossHeight(u)*z;
    const behind=[],al=clamp(ACC/TICK,0,1);
    let close=0;
    for(const p of G.party){
      if(!p.alive||p.swal>0)continue;
      const [px,py]=W2S(lerp(p.px,p.x,al),lerp(p.py,p.y,al));
      const dx=px-bx,dy=py-by;
      if(Math.abs(dx)>h*.86||dy<-h)continue;
      // 贴脸时略抬主面具，头顶读条区没有余量时保持原位。
      close=Math.max(close,clamp((92*z-Math.hypot(dx,dy+22*z))/(42*z),0,1));
      if(dy<=(an?.up||0)*z)behind.push({p,dx,dy})
    }
    const lift=Math.min(40*z*close,Math.max(0,by-h-52));
    if(!behind.length)return draw(c,x,y-lift);
    const scale=clamp(PXS,1.5,2),ox=Math.ceil(Math.max(h*.86,khBossWidth(u,z)*.62)),oy=Math.ceil(h*1.24);
    const w=2*ox,height=oy+Math.ceil(h*.18),W=Math.ceil(w*scale),H=Math.ceil(height*scale);
    if(!layer||layer.width<W||layer.height<H)
      layer=mkCv(Math.ceil(W/64)*64,Math.ceil(H/64)*64);
    const m=layer.getContext('2d');
    if(!m)return draw(c,x,y-lift);
    m.clearRect(0,0,W,H);m.save();m.scale(scale,scale);
    draw(m,ox,oy);
    // 抵消 anBegin 的探身和转动，让柔化区域始终跟人，不跟挥动的翅膀。
    m.translate(ox+(an?.pvx||0),oy+lift);
    if(an){m.scale(1/an.sx,1/an.sy);m.rotate(-an.th);m.translate(-an.pvx,0)}
    m.globalCompositeOperation='destination-out';
    for(const {dx,dy} of behind){
      m.save();m.translate(dx,dy-34*z);m.scale(38*z,62*z);
      const fade=m.createRadialGradient(0,0,0,0,0,1);
      fade.addColorStop(0,'rgba(0,0,0,.88)');fade.addColorStop(.52,'rgba(0,0,0,.76)');fade.addColorStop(1,'transparent');
      m.fillStyle=fade;m.fillRect(-1,-1,2,2);m.restore()
    }
    // 只补原先被首领遮罩隐去的姓名。让出主面具、本人和重叠队员的头顶。
    const mx=lerp(u.px,u.x,al)+(an?.ox||0),my=lerp(u.py,u.y,al)+(an?.oy||0);
    m.globalCompositeOperation='source-over';
    if(G.player.alive&&dist(G.player,u)<730)for(const {p,dx,dy} of behind){
      if(p===G.player||p.y>=my||(my-p.y)*KY+76>=h/z||Math.abs(p.x-mx)>=khBossWidth(u,1)*.44)continue;
      const top=dy-76*z;
      if(by+top<64||Math.abs(dx)<30*z&&Math.abs(top+h*.5+lift)<22*z)continue;
      if(G.party.some(q=>q!==p&&q.alive&&Math.abs(q.x-p.x)*z<32&&Math.abs(q.y-p.y)*KY*z<(q===G.player?90:14)))continue;
      txt(m,p.name,dx,top,'10px '+FONT,'rgba(226,218,200,.82)','center',2.6)
    }
    m.restore();
    c.drawImage(layer,0,0,w*scale,height*scale,x-ox,y-lift-oy,w,height)
  }
})();

const tgBosses=[7,12,15];
function tgBossCount(q){return tgBosses.filter(zone=>q.beaten[q.bossGroups[zone]]).length}
function tgBossName(zone){return twBossName('tiangui',zone)}
function tgPercent(k){return clamp(Math.floor(k.sup*100/KS_NEED),0,100)}
// 复用计时条第一行的留白，战斗中也能同时看到三王进度和镇压。
const tgClockHud=ksHud;
ksHud=function(c,g,m){
  tgClockHud(c,g,m);
  if(!g.tw)return;
  const n=tgBossCount(g.tw);
  txt(c,'首领 '+n+'/3',m.x+78,m.y+m.h+22,'600 11px '+FONT,n===3?'#9de5d0':'#f4d7a1','center',1.8)
};
// 小横屏下聊天气泡位于全图边缘，打开地图时让出这块视野。
const tgChatHud=drawChatHud;
drawChatHud=function(c,g){if(!HUD.mapBig)tgChatHud(c,g)};
twHint=function(c,g){
  if(g.pull||HUD.mapBig||FX.banner||g.state!=='play'||!g.player.alive)return;
  const q=g.tw;
  const done=tgBossCount(q);
  let msg='';
  if(done===3&&g.tk.sup<KS_NEED){
    msg='三王已败　·　还差 '+(100-tgPercent(g.tk))+'% 镇压'+(g.auto?'':'　·　打开地图补怪')
  }else if(rooms[q.where].zone===15&&!tgSummitOpen(q)){
    msg='九凤未解锁　·　请先击败巴蛇和龙螭'
  }else if(q.destination||q.aim||g.auto)return;
  else if(done===2){
    msg='两王已败　·　登顶挑战九凤'
  }else if(done===1){
    msg=q.beaten[q.bossGroups[7]]?'巴蛇已败　·　向东挑战龙螭':'龙螭已败　·　向西挑战巴蛇'
  }else if(!g.tk.go&&g.t<22){
    msg=g.t<11?'西行战巴蛇　·　东行战龙螭':'点右上小地图选路　·　按 G 切换模式'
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
        twDisc(c,X,Y,big?2.6:2.1,e.combat?'#fff296':s.patrol?'#ffac51':'#ff675e','#442326',1.1);
        if(big)tgMapRect.hits.push({x:X,y:Y,unit:e,r:8})
      }
      continue
    }
    const [X,Y]=point([s[1],s[2]]),done=q.beaten[i],locked=zone===15&&!tgSummitOpen(q);
    const col=done?'#a1ebc7':locked?'#cbd8e5':'#ffda8b',r=big?11:7;
    twPath(c,[[X,Y-r],[X+r,Y],[X,Y+r],[X-r,Y]],done?'#14433f':locked?'#203047':'#552d22',col,1.45);
    if(big){
      txt(c,done?'✓':locked?'锁':'王',X,Y+4,'bold 11px '+FONT,col,'center',1);
      txt(c,rooms[s[0]].name,X,Y-15,'bold 13px '+FONTS,col,'center',3.5);
      tgMapRect.hits.push({x:X,y:Y,zone,r:14});
      tgMapRect.labels.push({x:X,y:Y-20,room:rooms[s[0]],zone})
    }
  }
  if(big){
    const off={2:[0,20],3:[0,26],4:[0,33],5:[0,26],6:[-20,25],9:[0,17],10:[20,25],13:[-23,-11],14:[23,-11]};
    for(const [i,r] of rooms.entries()){
      if(TW_BOSS_STAGE[r.zone])continue;
      const [a,b]=point(r.center),seen=q.discovered.has(i);
      const [dx,dy]=off[r.zone]||[0,18],X=a+dx,Y=b+dy;
      txt(c,r.name,X,Y,(seen?'bold ':'')+'12px '+FONTS,seen?'#ffedaf':'#e2edf2','center',3.5);
      tgMapRect.labels.push({x:X,y:Y-5,room:r})
    }
  }
  for(const u of g.party)if(u.alive&&u!==g.player)twDisc(c,...point(plane(u)),big?3:2,'#b7f5ef','#112c38',1);
  khMendBotDot(c,g,o=>point(plane(o)),big);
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
  const left=SAFE.l+16,width=LW-left-SAFE.r-16,bottom=(SAFE.b||0)+14,gap=12;
  const h=Math.min(LH-51-bottom,420,(width-296-gap*2)*XH/XW),w=h*XW/XH;
  const side=Math.min(176,(width-w)/2-gap),x=left+(width-w)/2,y=51+(LH-51-bottom-h)/2;
  const lx=x-side-gap,rx=x+w+gap;
  tgMapRect={x,y,w,h,hits:[],labels:[]};twMapButtons=[];
  c.fillStyle='#030b17cf';c.fillRect(0,0,LW,LH);
  rr(c,lx-10,y-44,rx+side-lx+20,h+54,10);c.fillStyle='#101e2afc';c.fill();
  c.strokeStyle='#a8946e';c.lineWidth=1.2;c.stroke();
  txt(c,'北极天柜',lx+2,y-16,'bold 18px '+FONTS,'#f6dea8','left',1);
  txt(c,'已发现 '+q.discovered.size+' / '+rooms.length,lx+87,y-16,'13px '+FONT,'#bfced8','left',1);
  txt(c,'点地寻路　·　点怪出手',x+w/2,y-16,'13px '+FONTS,'#edddbc','center',1);
  function button(id,X,Y,W,H,title,room){
    const here=room===rooms[q.where],seen=room&&q.discovered.has(room.gate);
    if(id)twMapButtons.push({id,x:X,y:Y,w:W,h:H,room});
    rr(c,X,Y,W,H,5);
    c.fillStyle=here?'#174947':id?'#213342':'#192a32';c.fill();
    c.strokeStyle=here?'#73cdc5':room&&!seen?'#435768':'#7b7968';c.lineWidth=1;c.stroke();
    txt(c,title,X+W/2,Y+H/2+4.5,'600 13px '+FONTS,here?'#94efe4':room&&!seen?'#ccdae6':'#f5e6c1','center',1)
  }
  const lite=g.tk.lite;
  button('help',rx,y-38,side-64,31,lite?'怎么走':'说明与重开');
  button('close',rx+side-58,y-38,58,31,'关闭 ×');
  tgAtlas(c,g,x,y,w,h,true);

  // 纵向图集缩到手机横屏后，保留一套与地图同向、可独立点选的地名。
  const blocks=[['峰顶天门',[13,14],[11]],['山腰峡谷',[8,9],[6,10]],['南麓海口',[5,3],[2,4]]];
  const span=(h-26)/3,bh=Math.min(39,(span-32)/2);
  blocks.forEach(([name,...rows],i)=>{
    const top=y+i*span;
    txt(c,name,lx+3,top+16,'bold 14px '+FONTS,'#ead5ac','left',1);
    c.fillStyle='#33444e';c.fillRect(lx+69,top+10,side-71,1);
    rows.forEach((zones,j)=>zones.forEach((z,a)=>{
      const r=rooms.find(r=>r.zone===z),bw=(side+6)/zones.length-6;
      button('site',lx+a*(bw+6),top+23+j*(bh+5),bw,bh,r.name,r)
    }))
  });
  txt(c,'所在  ·  '+rooms[q.where].name,lx+3,y+h-6,'600 13px '+FONT,'#94e5de','left',1);

  const line=(s,Y,col='#d0dce6',size=12)=>txt(c,s,rx+3,y+Y,'600 '+size+'px '+FONT,col,'left',1);
  const rightText=(s,Y,col)=>txt(c,s,rx+side-3,y+Y,'600 12px '+FONT,col,'right',1);
  const ready=tgSummitOpen(q),count=tgBossCount(q),sup=tgPercent(g.tk);
  line('首领  '+count+' / 3',17,'#ffe2a5',15);
  rightText(count===3?'三王已败':ready?'九凤可战':'两翼任选',17,'#c2d3dd');
  tgBosses.forEach((z,i)=>{
    const j=q.bossGroups[z],done=q.beaten[j],active=q.activeBoss===j,Y=25+i*39;
    const busy=q.activeBoss!=null&&!active,locked=z===15&&!ready;
    const col=done?'#a6e5cc':active?'#ffb09b':busy||locked?'#bdc8cd':'#ffdb9a';
    twMapButtons.push({id:'boss',zone:z,x:rx,y:y+Y,w:side,h:34});
    rr(c,rx,y+Y,side,34,5);c.fillStyle=done?'#163638':locked?'#1d2b39':'#352e29';c.fill();
    c.strokeStyle=done?'#50837c':locked?'#536470':'#9c8056';c.lineWidth=1;c.stroke();
    line('  '+['西','东','北'][i]+' · '+tgBossName(z),Y+22,col,14);
    rightText(done?'已击败  ':active?'交战中  ':locked?'未解锁  ':busy?'待脱战  ':'前往 ›  ',Y+21,col)
  });
  line(!ready?'可先登顶，击败两王解锁':count<3?'打破火茧，阻止涅槃':lite?'打通了':sup<100?'下山清怪，补满镇压':'脱战后通关',155,'#e4d7b9');
  if(lite){
    line('路上的小怪可以绕开',182);line('倒地 '+g.tk.deaths+' 次',206,'#c3d5df')
  }else{
  line('镇压  '+sup+'%',182,'#a4e7d9',14);
  rightText(sup===100?'已达成':'还差 '+(100-sup)+'% ',182,'#bdd0dc');
  rr(c,rx+3,y+191,side-6,5,2);c.fillStyle='#324654';c.fill();
  if(sup>0){c.fillStyle='#75cebb';c.fillRect(rx+3,y+191,(side-6)*sup/100,5)}
  button(sup<100?'near':null,rx,y+205,side,32,sup<100?'就近补怪  ›':'镇压已满');
  line('用时 '+ksMMSS(ksTime(g)),259,'#c3d5df');rightText('倒地 '+g.tk.deaths+' 次',259,'#c3d5df');
  }
  if(h>=310){
    line('●  你的位置',h-28,'#89eee9');
    line('●  驻守',h-6,'#ff908a');rightText('●  巡逻　',h-6,'#ffbb78')
  }
  c.restore()
};

twMapTap=function(p){
  const r=tgMapRect,b=twMapHit(p);
  HUD.mapBig=false;khReleaseControls(true);
  if(!r||b?.id==='close')return true;
  if(b?.id==='help'){tgHelp();return true}
  if(b?.room){tgWalkTo(G,...b.room.center);return true}
  const inside=p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
  if(!inside&&!b)return true;
  let nearest=null,best=Infinity;
  for(const a of r.hits){
    const d=Math.hypot(p.x-a.x,p.y-a.y);
    if(d<=a.r&&d<best){best=d;nearest=a}
  }
  const label=r.labels.find(a=>Math.abs(p.x-a.x)<a.room.name.length*6.5&&Math.abs(p.y-a.y)<8);
  const zone=b?.zone||nearest?.zone||label?.zone;
  const boss=zone&&G.tw.packs[G.tw.bossGroups[zone]]?.find(e=>e.alive);
  const unit=b?.id==='near'?tgNearbyPack(G):boss||nearest?.unit;
  if(unit?.alive){
    if(unit.combat||tgCanPull(G,unit)){
      tgTarget(unit);G.input.target=unit.id
    }else toast(zone===15&&!tgSummitOpen(G.tw)?'请先击败巴蛇和龙螭':'暂时无法接战');
    return true
  }
  if(b?.id==='near'){toast('附近没有可补的怪群');return true}
  const center=zone?rooms.find(a=>a.zone===zone).center:label?.room.center;
  if(center)tgWalkTo(G,...center);
  else tgWalkTo(G,XL+(p.x-r.x)/r.w*XW,XT+(p.y-r.y)/r.h*XH);
  return true
};

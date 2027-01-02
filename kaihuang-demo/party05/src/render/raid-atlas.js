// 三团本展开地图。分区只按场地定界，不随玩家、选点或镜头移动。
// 静态房间、守卫、队伍和点按投影共用同一套变换。全图绘卷和附近跟随保留各自的尺度。
const khDistrict=(()=>{
  const gold='#ffe0a2',jade='#90ebdf',soft='#bdccd7',ivory='#f5ead2';
  const ink='#101e2a',edge='#a58e64',cache=new WeakMap();
  function active(g){
    return g.ydRaid?['all','zone','near'].includes(g.ydMapMode):!!khAtlasSheet(g)&&['all','region','near'].includes(HUD.ntAtlas?.mode)
  }
  function project(g,b,reg,area){
    const r=g.map.regions[reg-1];
    const [l,t,R,B]=area?[area.x-area.w/2,area.y-area.h/2,area.x+area.w/2,area.y+area.h/2]:[r.x0,r.y0,r.x1,r.y1];
    const tall=(B-t)>(R-l)*1.4,wide=(R-l)>(B-t)*2;
    const W=area?350:wide?756:378,H=area?350:wide?g.khLand?189:240:378;
    const mx=tall?W*.245:area?22:17,my=wide?Math.max(25,(H-W/(R-l)*(B-t)*1.07)/2):area?33:22;
    const sx=b.w*(W-2*mx)/W/(R-l),sy=b.h*(H-2*my)/H/(B-t);
    const X=v=>b.x+b.w*mx/W+(v-l)*sx,Y=v=>b.y+b.h*(my+(wide?8:area?7:4))/H+(v-t)*sy;
    return {X,Y,sx,sy,l,t,R,B,tall,wide}
  }
/* @include render/raid-overview.js */
  function layout(g){
    const yd=g.ydRaid,p=g.player,M=g.map,here=yd?null:ntAtlasHere(g);
    const focus=yd?null:M.zones[(HUD.ntAtlas?.id||here?.id||1)-1];
    const current=yd?ydRegion(p.x,p.y):here?.reg||g.region?.id||1;
    const mode=yd?g.ydMapMode:HUD.ntAtlas?.mode,nearby=mode==='near';
    const reg=nearby?current:yd?g.ydMapReg||current:focus.reg,title=M.regions[reg-1].n;
    const area=yd?(ydAtlasGeometry||(ydAtlasGeometry=ydAtlasLayout()))[reg]:null;
    const rooms=yd?area.rooms:M.zones.filter(z=>z.reg===reg);
    const h=Math.min(456,LH-SAFE.b-12),w=Math.min(868,LW-SAFE.l-SAFE.r-16);
    const x=SAFE.l+(LW-SAFE.l-SAFE.r-w)/2,y=(LH-SAFE.b-h)/2;
    const side=Math.min(176,Math.max(116,Math.round(w*.224))),gap=w<640?7:12;
    const left=x+gap,right=x+w-gap-side;
    const b={x:left+side+gap,y:y+44,w:right-left-side-2*gap,h:h-54};
    const wide=!yd&&(g.dgId==='night'||reg===1||reg===3);
    const full=b.h;
    if(wide){b.w+=side+gap;b.h-=105}
    // 附近只在同一幅画里放大，靠边停住，不把相邻分区的画面卷进来。
    let sheet=b;
    if(nearby){
      const k=wide?2.14:1.88,pr=project(g,b,reg,area);
      const pan=(v,a,h)=>a-clamp((v-a)*k-h/2,0,(k-1)*h);
      sheet={x:pan(pr.X(p.x),b.x,b.w),y:pan(pr.Y(p.y),b.y,b.h),w:b.w*k,h:b.h*k}
    }
    const pr=project(g,sheet,reg,area),{X,Y}=pr;
    const visible=(x,y,pad)=>x>=b.x+pad&&x<=b.x+b.w-pad&&y>=b.y+pad&&y<=b.y+b.h-pad;
    const hits=[],buttons=[],tabs=[],labels=[],marks=[];
    const hit=(key,x,y,w,h)=>{const box={key,x,y,w,h};hits.push(box);return box};
    const btn=(key,s,x,y,w,h,state='',sub='')=>{
      const a={...hit(key,x,y,w,h),s,state,sub};buttons.push(a);return a
    };
    const mid=x+w/2,col=clamp((w-2*side-4*gap)/3,48,67);
    for(let i=0;i<3;i++){
      const key=yd?['all','zone','near'][i]:['view:all','view:region','view:near'][i];
      tabs.push(btn(key,['全图','分区','附近'][i],mid+col*(i-1.5)+1,y+5,col-2,33,i===(mode==='all'?0:nearby?2:1)?'active':''))
    }
    const close=btn('close','关闭 ×',right+side-65,y+5,65,33);
    const upper=b.y+21,row=Math.max(32,Math.min(39,(full-116)/6));
    for(let i=0;i<4;i++)btn((yd?'reg':'region:')+(i+1),g.dgId==='night'?['外城','西翼','东翼','王宫'][i]:M.regions[i].n,left+i%2*(side+5)/2,upper+(i>>1)*(row+4),(side-5)/2,row,i+1===reg?'active':'');
    const section=upper+2*(row+4)+11,list=section+12;
    const step=(b.y+full-27-list)/rooms.length;
    const location=yd?ydRoomName(p):here?.n||M.regions[current-1].n;
    const key=z=>yd?z.key:z.id;
    const flags=yd?null:g.khLand?khLandFlags(g):ntLifeFlags(g);
    const done=z=>z.boss&&(yd?g.ydKills.includes(z.boss):flags[g.khLand?z.boss:z.boss.slice(3)])||
      z.boss&&g.bossU.some(e=>e.mob===z.boss&&!e.alive);
    const lock=z=>yd?!ydUnlocked(g,z.reg)||z.reg<(g.ydStartReg||1):!!ntAtlasLock(g,z);
    const count=(yd?ydRooms:M.zones).filter(done).length;
    const bosses=rooms.filter(a=>a.boss);
    for(const [i,z] of rooms.entries()){
      const marked=yd?z.n===location:z===focus;
      btn(key(z),z.n,left,list+i*step,side,Math.min(42,step-3),marked?'active':lock(z)?'dim':'');
      if(z.boss){
        const e=g.bossU.find(u=>u.mob===z.boss&&u.alive);
        const cx=X(e?.x??z.x),cy=Y(e?.y??z.y);
        const state=done(z)?'done':lock(z)?'dim':'boss';
        const name=crewBossName(z.boss);
        const status=done(z)?'已击败':lock(z)?'未解锁':yd?'前往':'选路';
        const rowY=wide?b.y+b.h+13+bosses.indexOf(z)*44:upper+bosses.indexOf(z)*(row+6);
        btn(key(z),name,right,rowY,side,wide?38:row+2,state,status).boss=z.boss;
        const guide='guide:'+(yd?z.boss:z.id);
        marks.push({cx,cy,state,z,guide});
        if(visible(cx,cy,10))hit(guide,clamp(cx-16,b.x,b.x+b.w-32),clamp(cy-16,b.y,b.y+b.h-32),32,32)
      }
    }
    const low=b.y+full,infoY=wide?low-81:upper+2*(row+6)+10;
    let hint='',detail='',action;
    if(yd){
      const skipped=reg<(g.ydStartReg||1),open=ydUnlocked(g,reg)&&!skipped,exit=ydLocks.find(a=>a.reg===reg);
      const moving=g.ydPath?.length||g.auto;
      hint=skipped?'本次已略过':!open?'先击败'+M.regions[reg-2].n+'两位首领':'点地名寻路，点王标看攻略';
      if(g.ydMapHint?.until>g.t)hint=g.ydMapHint.text;
      if(open){
        btn(['','bypass','detour2','detour3','detour4'][reg],['','栈道绕至枯疫牢','走风眼去风巢','经镜井去舞殿','绕粮车去大宴'][reg],right,infoY+35,side,33);
        if(exit)btn(exit.b,'前往'+M.regions[reg].n,right,infoY+73,side,33,ydUnlocked(g,reg+1)?'boss':'dim')
      }
      if(moving)btn('stop','停止寻路',right,Math.min(low-85,infoY+111),side,32,'boss');
    }else{
      const goal=ntAtlasGoal(g,focus),running=g.ntRoute?.zone===focus;
      hint=focus.n;
      detail=goal.lock||(g.khLand?focus.tip:khSpireTip(g,focus,here))||'点地名选路，点王标看攻略';
      action=btn('go',running?'停止寻路':goal.lock?'尚未解锁':goal.near?'已抵达':goal.available?'带队前往  ›':'暂时无法前往',wide?right-114:right,wide?low-94:low-99,wide?102:side,38,running||goal.available?'boss':'dim')
    }
    // 窄长廊的地名上下错列，首领入口和地名的触点各自独立。
    for(const [i,z] of rooms.entries()){
      const ww=Math.min(b.w-6,Math.max(40,13*z.n.length+10)),cx=X(z.x),cy=Y(z.y);
      if(nearby&&!visible(cx,cy,8))continue;
      let dx=0,dy=z.boss?-34:0;
      if(pr.wide){
        const mark=marks.find(q=>q.z===z);
        const dir=mark&&Math.abs(cy-mark.cy)>10?Math.sign(cy-mark.cy):i%2?-1:1;
        dy=dir*Math.min(56,b.h*.22)
      }
      else if(pr.tall){dx=(i%2?1:-1)*b.w*.295;dy=-5}
      else if(!z.boss)dy=-25;
      const u=clamp(cx+dx,b.x+ww/2,b.x+b.w-ww/2);
      let v=clamp(cy+dy,b.y+17,b.y+b.h-17);
      const conflict=(a,d)=>Math.abs(u-a)<ww/2+15&&Math.abs(v-d)<33;
      for(const q of marks)if(conflict(q.cx,q.cy))v=q.cy+(q.cy>b.y+b.h*.5?-34:34);
      if(current===reg&&Math.abs(u-X(p.x))<ww/2+9&&Math.abs(v-Y(p.y))<16){
        const alt=Y(p.y)+(v<Y(p.y)?-18:18);
        if(alt>b.y+15&&alt<b.y+b.h-15&&!marks.some(a=>Math.abs(a.cy-alt)<33&&Math.abs(a.cx-u)<ww/2+15))v=alt
      }
      labels.push({z,u,v,ww,selected:yd?z.n===location:focus===z,off:lock(z)});
      hit(key(z),u-ww/2,v-16,ww,32)
    }
    const m={district:true,wide,full,sheetBox:sheet,mode:nearby?'near':'region',x,y,w,h,reg,title,area,rooms,pr,b,left,right,side,location,current,focus,section,hits,buttons,tabs,close,action,marks,labels,infoY,hint,detail,count};
    return mode==='all'?spreadLayout(g,m):m
  }
  function hit(m,p){
    const inside=o=>p.x>=o.x&&p.y>=o.y&&p.x<=o.x+o.w&&p.y<=o.y+o.h;
    return inside(m)?m.hits.find(inside)?.key:'close'
  }
  // 地图只烘焙本区的小画布，复用场景原画和真实桥梁画笔，不建立第二套战斗图块。
  function prison(c,m){
    const {area,rooms,pr,reg}=m,{roads}=area,{sx,sy,l,t,R,B}=pr,span=ydArt.span;
    // 与场景共用同一组桥面、压边石和分区铺装。路口最后统一铺平，内侧栏杆不穿过岔路。
    function deck(pad,dy,tint){
      ydDeckPath(c,pad,dy,roads,[]);c.fillStyle=tint;c.fill()
    }
    deck(60,124,'#060816b8');deck(54,84,'#211f2a');deck(52,52,'#473e40');
    deck(54,22,'#171720');deck(50,0,'#a08769');
    if(span)for(const w of roads)ydTrim(c,w);
    deck(27,0,'#1b1721');deck(22,0,'#4e4850');
    const light=(x,y,k)=>{
      if(!span)return;
      c.save();c.translate(x,y);c.scale(k,k*sx/sy);
      c.fillStyle='#100e18a1';c.beginPath();c.ellipse(0,8,51,22,0,0,TAU);c.fill();
      c.drawImage(span,70,126,91,191,-38,-142,76,159);
      ydGlow(c,0,-68,159,'255,136,40',.45);c.restore()
    };
    if(span){
      c.save();ydDeckPath(c,23,0,roads,[]);c.clip();
      for(const w of roads){
        for(const [x,y] of [[w.x,w.y],[w.X,w.Y]]){
          const r=w.r+24;
          c.drawImage(span,174,10,684,684,x-r,y-r,2*r,2*r)
        }
      }
      for(const w of roads){
        c.save();c.translate(w.x,w.y);c.rotate(-Math.atan2(w.dx,w.dy));
        const n=Math.max(1,Math.round(w.l/895)),d=w.l/n;
        for(let j=0;j<n;j++)c.drawImage(span,174,0,684,1536,-w.r-24,j*d,w.r*2+48,d+1);
        c.restore()
      }
      c.restore();ydLayRoads(c,l,t,R,B,roads,rooms);
      for(const w of roads)if(w.l>770){
        const d=(w.r+38)/w.l,s=w.dx<0?-d:d;
        light((w.x+w.X)/2+w.dy*s,(w.y+w.Y)/2-w.dx*s,.88)
      }
    }
    // 四座殿共用一个微缩画布，作为门洞和墙脚的遮罩。不会触发大场景地砖或房间缓存。
    if(!rooms.some(h=>ydArt[h.key]?.width)){
      ydDeckPath(c,24,0,[],rooms);c.fillStyle='#424352';c.fill();return
    }
    const tile=document.createElement('canvas');
    tile.width=408;tile.height=276;
    const q=tile.getContext('2d');
    for(const h of rooms){
      const img=ydArt[h.key];
      if(!img?.width){ydDeckPath(c,24,0,[],[h]);c.fillStyle='#424352';c.fill();continue}
      const [a,b,r,d]=h.box,[u,v,U,V]=ydMapPaving[h.key],w=(r-a+30)/(U-u);
      const x=h.x+a-u*w-15,y=h.y+b-15,H=d-b+30,iw=img.width,ih=img.height;
      const roof=Math.min(37/sy,ih*w/iw*sx/sy*v),foot=150;
      const top=y-roof,bottom=y+H,A=x+22,D=x+w-22,L=h.x+a,T=h.y+b,E=h.x+r,F=h.y+d;
      const scale=Math.min(tile.width/(w+96),tile.height/(roof+H+foot+96));
      q.clearRect(0,0,tile.width,tile.height);
      q.save();q.scale(scale,scale);q.translate(48-x,48-top);
      // 上部沿城垛逐级收肩，下部用殿基斜切角，避开原图四周的直边。
      function outline(dy){
        const cut=h.boss?128:94;
        q.beginPath();
        const corners=[
          [A,y+34],[A+30,top+109],[A+108,top+109],[A+108,top+57],
          [A+213,top+57],[A+213,top+26],[L+365,top+26],[L+387,top+2],
          [E-366,top+2],[E-349,top+34],[D-180,top+34],[D-180,top+76],
          [D-63,top+76],[D-63,top+116],[D-25,top+116],[D,y+19],
          [E+72,bottom-cut],[E-cut+48,bottom+26],[L+cut-48,bottom+26],[L-72,bottom-cut]
        ];
        q.moveTo(corners[0][0],corners[0][1]+dy);
        for(let i=1;i<corners.length;i++)q.lineTo(corners[i][0],corners[i][1]+dy);
        q.closePath()
      }
      for(const [dy,color] of [[116,'#070910b8'],[83,'#191825'],[58,'#443736'],[39,'#17141e'],[24,'#ac8557'],[0,'#252332']]){
        outline(dy);q.fillStyle=color;q.fill()
      }
      q.save();outline(0);q.clip();
      q.drawImage(img,0,0,iw,ih*v,x,top,w,roof+2);
      q.drawImage(img,0,ih*v,iw,ih*(V-v),x,y,w,H+1);
      q.drawImage(img,0,ih*V,iw,ih*(1-V),x,bottom,w,Math.max(28,Math.min(110,ih*w/iw*(1-V))));
      const tone=q.createLinearGradient(0,y,0,bottom);
      tone.addColorStop(0,'#0c0a185e');tone.addColorStop(.26,'#06071a00');tone.addColorStop(.78,'#24141900');tone.addColorStop(1,'#0b091879');
      q.fillStyle=tone;q.fillRect(x,y,w,H);
      q.restore();
      if(span){
        for(const left of [L-60,E+9]){
          for(let j=0;j<4;j++)q.drawImage(span,876,333,68,243,left,y+j*(H-88)/4,48,(H-88)/4+1);
          for(const y0 of [y,bottom-137])q.drawImage(span,68,310,98,61,left-19,y0-32,89,78)
        }
        q.save();q.translate(L+58,bottom+67);q.rotate(-Math.PI/2);
        const n=Math.round((E-L-116)/190),step=(E-L-116)/n;
        for(let j=0;j<n;j++)q.drawImage(span,876,333,68,243,0,j*step,44,step+1);
        q.restore()
      }
      // 只把通路穿过的外墙擦开，内侧保留整块地坪，通行与点按仍走原坐标。
      q.save();q.beginPath();q.rect(x-48,top-48,w+96,roof+H+foot+96);q.rect(L,T,E-L,F-T);q.clip('evenodd');
      for(const [pad,alpha] of [[53,.44],[29,.72],[19,1]]){
        ydDeckPath(q,pad,0,roads,[]);q.globalCompositeOperation='destination-out';q.globalAlpha=alpha;q.fill()
      }
      q.restore();q.restore();
      c.drawImage(tile,x-48,top-48,tile.width/scale,tile.height/scale);
      // 由真实路段与墙脚的交点定门槛和两侧石墩，不能把横梁画到别的桥面上。
      if(span)for(const road of roads){
        const sign=road.a===h.key?1:road.b===h.key?-1:0;
        if(!sign)continue;
        const x0=sign>0?road.x:road.X,y0=sign>0?road.y:road.Y;
        const dx=sign*road.dx,dy=sign*road.dy;
        const step=Math.min(dx?((dx>0?E:L)-x0)/dx:Infinity,dy?((dy>0?F:T)-y0)/dy:Infinity);
        if(step<0||step>=1)continue;
        const r=road.r+28;
        c.save();c.translate(x0+dx*step,y0+dy*step);c.rotate(-Math.atan2(dx,dy));
        c.fillStyle='#0c0d1699';c.fillRect(-r,-33,2*r,78);
        c.drawImage(span,171,8,683,95,-r,-25,2*r,50);
        for(const k of [-r,r]){
          c.fillStyle='#261f28';c.fillRect(k-44,-36,88,91);
          c.drawImage(span,68,310,98,61,k-40,-40,80,62)
        }
        c.restore()
      }
    }
    tile.width=tile.height=1;
    // 门槛与两侧灯柱只属于实景层，开闭文字由上层按本局门锁绘制。
    for(const gate of ydLocks)if(reg===gate.reg||reg===gate.reg+1){
      const {x,y}=gate,east=gate.reg===2;
      c.save();c.translate(x,y);if(east)c.rotate(Math.PI/2);
      for(const dy of [-69,59]){
        c.fillStyle='#19151f';c.fillRect(-216,dy-12,432,27);
        c.fillStyle='#bb8a54';c.fillRect(-210,dy-5,420,10)
      }
      c.restore();
      for(const s of [-215,215])light(x+(east?0:s),y+(east?s:0),1.35)
    }
  }
  function crag(c,g,m,arts){
    const {rooms,reg,pr}=m,pal=KH_CRAG_PAL[reg-1];
    for(const w of g.map.cragWays){
      if(!rooms.some(z=>z.id===w.a||z.id===w.b))continue;
      c.save();c.translate(w.x,w.y);c.rotate(Math.atan2(w.dy,w.dx));
      khCragFloor(c,w,pal,w.a<5,null,w.a);c.restore()
    }
    for(const [i,z] of rooms.entries()){
      const [l,t,r,b]=z.box,x=z.x+l,y=z.y+t,w=r-l,h=b-t;
      const art=arts[i],path=dy=>{c.beginPath();for(const [a,d] of z.rim)c.lineTo(z.x+a,z.y+d+dy);c.closePath()};
      for(const [d,col] of [[98,'#101623'],[65,pal.wall],[20,pal.brass],[0,pal.stone]]){
        path(d);c.fillStyle=col;c.fill()
      }
      if(!art)continue;
      const {img,sx,sy,sw,sh,cut}=art;
      const roof=Math.min(pr.wide?52:pr.tall?16:37,cut*w*pr.sx/sw)/pr.sy;
      c.save();c.translate(z.x,z.y);khCragWall(c,z,pal,art);c.restore();
      c.save();path(0);c.clip();c.drawImage(img,sx,sy+cut,sw,sh-cut,x,y,w,h);c.restore();
      c.save();c.beginPath();c.moveTo(x,y+z.cut);c.lineTo(x+z.cut,y-roof);
      c.lineTo(x+w-z.cut,y-roof);c.lineTo(x+w,y+z.cut);c.closePath();c.clip();
      c.drawImage(img,sx,sy,sw,cut,x,y-roof,w,roof+1);c.restore();
      c.save();c.translate(z.x,z.y);khCragCoping(c,z,pal,art);khCragLandings(c,z,pal,art);c.restore()
    }
  }
  function court(c,g,m,arts,bg){
    const {pr,rooms,reg}=m,{l,t,R,B,sx,sy}=pr;
    const deck=g.map.decks.find(d=>d.reg===reg);
    const height=B-t;
    for(const [i,z] of rooms.entries()){
      const x=z.x-z.w/2,img=arts[i],w=z.w;
      if(z.id===2)continue;
      c.save();
      if(z.id===17&&deck?.dome){
        const a=deck.dome;
        c.beginPath();c.ellipse(a.x,deck.y,a.w,a.h,0,0,TAU);c.clip()
      }
      c.fillStyle=['','#35394b','#47383e','#3f3b48','#483838'][reg];c.fillRect(x,t,w,height);
      if(img&&g.crown&&img===khRaidTile(g,CROWN_PLATE[z.id]||(z.id===17?'dome':''))){
        const span=z.id===4?2062:z.id===13?1540:1920;
        const v=z.id===4?-142:z.id===13?150:0;
        if(z.id===17){
          const a=deck.dome;
          c.drawImage(img,a.x-a.w,deck.y-a.h,2*a.w,2*a.h)
        }else c.drawImage(img,x,t+v,w+1,span)
      }else if(img){
        const [u,v,W,H,cut]=ntSpireLayer(g,z,img),roof=Math.min(50,cut*w*sx/W*1.3)/sy;
        c.drawImage(img,u,v,W,cut,x,t-roof,w+1,roof+1);
        c.drawImage(img,u,v+cut,W,H-cut,x,t,w+1,height);
      }
      if(z.id!==17){
        c.fillStyle='#0a121d88';c.fillRect(x,t,w,36);c.fillRect(x,B-42,w,68);
        c.fillStyle='#ba967590';c.fillRect(x,B-35,w,10);
        if(i&&rooms[i-1].id!==2){
          const shade=c.createLinearGradient(x-65,0,x+65,0);
          shade.addColorStop(0,'#12131a00');shade.addColorStop(.5,'#12131aaa');shade.addColorStop(1,'#12131a00');
          c.fillStyle=shade;c.fillRect(x-65,t,130,height)
        }
      }
      c.restore()
    }
    if(deck){
      const span=reg===1&&khRaidTile(g,'span01');
      if(span){
        const left=deck.x0,right=deck.x1;
        c.drawImage(span,left,deck.y-1240,right-left,2640)
      }
      ntSpireSpan(c,g,deck,l,R,bg)
    }
    for(const a of g.map.islands)if(a.reg===reg&&SCENE.tiles)ntSpireIsland(c,g,a)
  }
  // 每幅底画按原地图定界。宽窄屏只改变显示尺寸，分区世界坐标不因屏幕或贴图切换改变。
  const plates={
    youdu:'@@base64(art/lands/district/youdu.webp)@@',
    tianqing:'@@base64(art/lands/district/tianqing.webp)@@',
    night:'@@base64(art/lands/district/night.webp)@@'
  };
  const pages=new WeakMap();
  function districtArt(g){
    if(typeof Image!=='function'||!plates[g.dgId])return null;
    let page=pages.get(g);
    if(!page||page.retry&&NOW>=page.retry){
      const img=new Image();
      page={img};pages.set(g,page);
      img.decoding='async';img.onerror=()=>page.retry=NOW+15;
      img.src=plates[g.dgId]
    }
    return page.img.complete&&page.img.naturalWidth?page.img:null
  }
  function bridgeJoins(ctx,g,m,img){
    if(!g.ydRaid||m.reg===2)return;
    const {reg,pr,area}=m,w=area.roads.find(z=>z.b===(reg===1?'east':reg===3?'blind':'rib'));
    if(!w)return;
    // 同张底画左上狱门区取样，先补外廊转角石肩，再按真实桥向收边。
    const {r,l}=w,k=(img.naturalWidth/2-2)/700;
    const stone=(x,y,u,v,left,right,from,to)=>ctx.drawImage(img,1+x*k,1+y*k,u*k,v*k,left*r,from,(right-left)*r,to-from);
    ctx.save();ctx.translate(pr.X(w.x),pr.Y(w.y));ctx.scale(pr.sx,pr.sy);
    if(reg===1)stone(279,514,45,39,-1.57,.88,-.45*r,1.57*r);
    ctx.rotate(-Math.atan2(w.dx,w.dy));
    if(reg===1)stone(297,314,38,80,-1.47,1.17,-1.23*r,.50*l);
    if(reg===3){ctx.transform(1,0,-.075,1,.28*r,0);stone(310,279,32,100,-1,1.11,.27*l,.90*l)}
    if(reg===4)stone(294,269,33,140,-1.12,1,.035*l,.86*l);
    ctx.restore()
  }
  function districtBase(ctx,g,m,img){
    const {sheetBox:b,reg,pr}=m,i=reg-1;
    const src=g.ydRaid?[i%2*.5,(i>>1)*.5,.5,.5]:g.khLand?
      [[0,0,1,.25],[0,.5,.5,.5],[0,.25,1,.25],[.5,.5,.5,.5]][i]:[0,i*.25,1,.25];
    if(g.dgId==='night'&&(reg===2||reg===3)){
      const art=relief(g);
      if(art){
        const dy=art.naturalHeight/2;
        ctx.drawImage(art,1,(reg-2)*dy+1,art.naturalWidth-2,dy-2,b.x,b.y,b.w,b.h);
        return
      }
    }
    const [l,t,w,h]=src,W=img.naturalWidth,H=img.naturalHeight;
    if(g.ydRaid&&reg===1){
      // 狱门长桥按真实闸位对齐，左右两翼保留外沿。结合处重叠半像素，避免非整数倍率透底。
      const split=.449,mid=b.w*.464;
      ctx.drawImage(img,1,1,(W*w-2)*split,H*h-2,b.x,b.y,mid+.5,b.h);
      ctx.drawImage(img,1+(W*w-2)*split,1,(W*w-2)*(1-split),H*h-2,b.x+mid,b.y,b.w-mid,b.h)
    }else ctx.drawImage(img,l*W+1,t*H+1,w*W-2,h*H-2,b.x,b.y,b.w,b.h);
    if(g.ydRaid)bridgeJoins(ctx,g,m,img);
    if(g.dgId==='night'&&reg===4){
      const d=g.map.decks.find(d=>d.reg===4);
      ctx.save();ctx.translate(pr.X(0),pr.Y(0));ctx.scale(pr.sx,pr.sy);
      ntSpireSpan(ctx,g,d,pr.l,pr.R,khRaidTile(g,5));ctx.restore()
    }
  }
  // 只留当前区两位首领的图鉴像，绘制时隔离战场光源队列。
  const faces=new WeakMap();
  function face(g,id){
    if(typeof Image!=='function'||!MOB[id])return null;
    let bank=faces.get(g);
    if(!bank){bank=new Map();faces.set(g,bank)}
    if(!bank.has(id)){
      if(bank.size>=2)bank.clear();
      const cv=mkCv(112,104),lights=LIGHTS.slice();
      try{paintMob(cv,id)}
      finally{LIGHTS.length=0;LIGHTS.push(...lights)}
      bank.set(id,cv)
    }
    return bank.get(id)
  }
  function terrain(ctx,g,m){
    const img=districtArt(g);
    if(img)return districtBase(ctx,g,m,img);
    // 底图解码前只复用已解码的场景原画。放大时继续复用固定分辨率的分区底图。
    if(m.mode==='near'){
      const {b,sheetBox:s,reg,area}=m;
      ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.w/b.w,s.h/b.h);ctx.translate(-b.x,-b.y);
      terrain(ctx,g,{...m,mode:'region',pr:project(g,b,reg,area),sheetBox:b});
      ctx.restore();return
    }
    const {reg,b,rooms,pr}=m,{x,y,w,h}=b,{X,Y,sx,sy}=pr;
    const yd=g.ydRaid,tq=g.khLand;
    const bg=yd?ydArt.abyss:khRaidTile(g,tq?'void':5);
    const arts=rooms.map(z=>{
      if(yd)return ydArt[z.key];
      if(tq)return khCragSource(g,z,true,khRaidTile);
      const name=NT_SPIRE_PANELS[z.id]?.[0]||CROWN_PLATE[z.id]||(z.id===17?'dome':null);
      return g.crown&&name&&khRaidTile(g,name)||khRaidTile(g,Math.ceil(z.id/4))
    });
    const layers=[bg,...arts.map(a=>a?.img||a),yd&&ydArt.span];
    const stamp=[reg,x,y,w,h,g.ntLower==null?0:1+Math.min(11,Math.floor((g.t-g.ntLower)*10))].join(',');
    let tile=cache.get(g);
    if(!tile||tile.stamp!==stamp||layers.some((a,i)=>a!==tile.layers[i])){
      const cv=tile?.cv||document.createElement('canvas');
      cv.width=Math.ceil(w*2);cv.height=Math.ceil(h*2);
      const c=cv.getContext('2d');
      c.save();c.scale(cv.width/w,cv.height/h);
      c.fillStyle='#17263a';c.fillRect(0,0,w,h);
      if(bg?.width){
        if(yd||tq)c.drawImage(bg,0,0,w,h);
        else ntSpireDraw(c,bg,1,0,0,w,h);
        c.fillStyle=yd?'#0c142895':'#07142877';c.fillRect(0,0,w,h)
      }
      c.lineCap=c.lineJoin='round';
      c.translate(X(0)-x,Y(0)-y);c.scale(sx,sy);
      if(yd)prison(c,m);else if(tq)crag(c,g,m,arts);else court(c,g,m,arts,bg);
      c.restore();
      tile={cv,stamp,layers};cache.set(g,tile)
    }
    ctx.drawImage(tile.cv,x,y,w,h)
  }
  function draw(c,g){
    const m=layout(g),{x,y,w,h,b,side,left,right,reg,current,pr,location,infoY}=m;
    if(g.ydRaid)g.ydAtlas={X:x,Y:y,R:x+w,B:y+h,hits:m.hits};
    const {X,Y}=pr,low=b.y+m.full,p=g.player,yd=g.ydRaid,wide=m.wide;
    const text=(s,u,v,n,col,a='center',max=340,bold=600,halo=0)=>{
      c.font=bold+' '+n+'px '+FONT;c.textAlign=a;
      if(halo){c.lineWidth=halo;c.strokeStyle='#040c15';c.strokeText(s,u,v,max)}
      c.fillStyle=col;c.fillText(s,u,v,max)
    };
    const dot=(u,v,r,col,border='#14202e',width=1.2)=>{
      c.beginPath();c.arc(u,v,r,0,TAU);c.fillStyle=col;c.fill();c.strokeStyle=border;c.lineWidth=width;c.stroke()
    };
    const frame=(x,y,w,h,bg,bd,r=5)=>{
      rr(c,x,y,w,h,r);if(bg){c.fillStyle=bg;c.fill()}
      if(bd){c.strokeStyle=bd;c.lineWidth=1;c.stroke()}
    };
    c.save();c.lineCap=c.lineJoin='round';c.textBaseline='middle';
    c.fillStyle='#030b17b8';c.fillRect(0,0,LW,LH);
    const fade=(v,H,a,d)=>{
      const gr=c.createLinearGradient(0,v,0,v+H);
      gr.addColorStop(0,a);gr.addColorStop(1,d);return gr
    };
    frame(x,y,w,h,fade(y,h,'#172b38','#0c1926'),edge,10);
    frame(x+3,y+3,w-6,h-6,null,'#c8aa7133',8);
    const bar=c.createLinearGradient(x,0,x+w,0);
    for(const [k,v] of [[0,'#d0ac6300'],[.25,'#cfb57955'],[.5,'#cfb57999'],[.75,'#cfb57955'],[1,'#d0ac6300']])bar.addColorStop(k,v);
    c.fillStyle=bar;c.fillRect(x+6,y+40,w-12,1);
    const heading=(s,v)=>{
      text(s,left+2,v,14,gold,'left',side-4);
      const start=left+s.length*14+12;
      if(start<left+side){c.fillStyle='#304450';c.fillRect(start,v,left+side-start,1)}
    };
    text(g.dg.n,left+2,y+22,19,gold,'left',side*.59,700);
    text(m.title.split(' · ')[0],left+side-1,y+23,13,soft,'right',side*.45,500);
    const animating=zoomPage(c,g,m,frame);
    if(!animating&&m.mode!=='all'){
      heading('分区',b.y+9);heading(yd?'地点寻路':'目的地',m.section);
      text('所在  ·  '+location,left+2,low-10,13,jade,'left',side-4)
    }
    text((g.heroic?'英雄':'普通')+(wide?' · 首领 '+m.count+'/8':''),right+2,y+22,13,wide?gold:soft,'left',side-73);
    if(!animating&&!wide)text('首领  '+m.count+'/8',right+1,b.y+9,15,gold,'left');
    if(!animating&&!wide)text('本区 '+m.marks.filter(a=>a.state==='done').length+'/'+m.marks.length,right+side-1,b.y+9,12,soft,'right');
    for(const a of m.buttons){
      if(animating&&!m.tabs.includes(a)&&a!==m.close)continue;
      const {x:u,y:v,w:W,h:H,state:s,sub}=a;
      if(m.tabs.includes(a)){
        const on=s==='active';
        if(on){
          c.fillStyle=fade(v,H,'#dbba7010','#dbba7036');c.fillRect(u,v,W,H);
          c.fillStyle=gold;c.fillRect(u,v+H-1,W,1.6);
          c.save();c.translate(u+W/2,v+H);c.rotate(Math.PI/4);c.fillRect(-2.5,-2.5,5,5);c.restore()
        }
        text(a.s,u+W/2,v+H/2,15,on?gold:soft,'center',W-4,on?700:500);continue
      }
      const [fill,bd,col]=s==='active'?['#154844','#60c5b6',jade]:
        s==='boss'?['#382f27','#ac8858',gold]:s==='done'?['#163b39','#43746e',jade]:
        s==='dim'?['#1c2b39','#3c4e5b','#b4c1c8']:['#223140','#495c6b','#dae4eb'];
      const shine=s==='boss'?'#54402c':s==='active'?'#235d58':s==='dim'?'#22313e':'#2a3e50';
      if(sub){
        frame(u,v,W,H,fade(v,H,shine,fill),bd);
        const cv=face(g,a.boss),size=Math.min(H-4,38);
        if(cv)c.drawImage(cv,u+1,v+(H-size)/2,size,size);
        const tx=u+size+5;
        text(a.s,tx,v+H*.35,14,col,'left',W-size-17,650);
        text(sub,tx,v+H*.75,11,s==='boss'?gold:soft,'left',W-size-15,500);
        if(s==='boss')text('›',u+W-12,v+H*.5,20,col);
        continue
      }
      if(u===left&&W===side&&v>m.section){
        if(s==='active'){
          frame(u,v,W,H,fade(v,H,shine,fill),bd);
          c.fillStyle=jade;c.fillRect(u+1,v+5,2,H-10)
        }else{
          c.fillStyle='#91a9ba30';c.fillRect(u+2,v+H,W-4,1)
        }
        text(a.s,u+10,v+H/2,14.5,col,'left',W-29,550);
        text('›',u+W-11,v+H/2,17,s==='active'?jade:'#8396a6');
        continue
      }
      frame(u,v,W,H,fade(v,H,shine,fill),bd);
      text(a.s,u+W/2,v+H*.5,14,col,'center',W-8,550)
    }
    if(animating){c.restore();return}
    if(m.mode==='all'){
      drawOverview(c,g,m,{text,dot,frame,fade});c.restore();return
    }
    const lines=(s,Y,limit,col,x=right,max=side)=>{
      let line='',n=0;c.font='500 12.5px '+FONT;
      for(const a of s){
        if(line&&c.measureText(line+a).width>max-3){
          text(line,x+1,Y+17*n++,12.5,col,'left',max-2,500);line='';
          if(n>=limit)return
        }
        line+=a
      }
      if(line)text(line,x+1,Y+17*n,12.5,col,'left',max-2,500)
    };
    if(yd)lines(m.hint,infoY+3,2,ivory);
    else if(wide){
      text(m.hint,b.x+1,infoY,15,jade,'left',right-b.x-127);
      lines(m.detail,infoY+23,2,ivory,b.x,right-b.x-125);
    }else{
      text(m.hint,right+1,infoY+1,14,jade,'left',side-2);
      lines(m.detail,infoY+22,Math.max(1,Math.floor((m.action.y-infoY-13)/17)),ivory)
    }
    for(const [i,col,name] of [[0,'#70eeea','你的位置'],[1,'#ff8881','驻守'],[2,'#ffb95b','巡逻']]){
      const u=wide?b.x+6+[0,Math.min(99,(right-b.x)*.37),Math.min(179,(right-b.x)*.67)][i]:right+6+(i===2?side*.55:0);
      const v=low-(!wide&&!i?33:10);
      dot(u,v,5,col);text(name,u+12,v,12,col,'left')
    }
    c.save();rr(c,b.x,b.y,b.w,b.h,6);c.clip();
    terrain(c,g,m);
    c.fillStyle='#071e3017';c.fillRect(b.x,b.y,b.w,b.h);
    const shade=c.createRadialGradient(b.x+b.w/2,b.y+b.h/2,b.h*.23,b.x+b.w/2,b.y+b.h/2,Math.max(b.w,b.h)*.61);
    shade.addColorStop(0,'#03112200');shade.addColorStop(1,'#03112250');
    c.fillStyle=shade;c.fillRect(b.x,b.y,b.w,b.h);
    const inside=(u,v,pad=3)=>u>=b.x+pad&&u<=b.x+b.w-pad&&v>=b.y+pad&&v<=b.y+b.h-pad;
    const belongs=u=>yd?ydRegion(u.x,u.y)===reg:u.x>=pr.l&&u.x<=pr.R&&u.y>=pr.t&&u.y<=pr.B;
    if(yd){
      if(g.ydPath?.length){
        c.beginPath();c.moveTo(X(p.x),Y(p.y));
        for(const k of g.ydPath)c.lineTo(X(ydNodes[k][0]),Y(ydNodes[k][1]));
        c.strokeStyle=gold;c.lineWidth=2;c.stroke()
      }
      for(const q of ydLocks)if(reg===q.reg||reg===q.reg+1){
        const open=ydUnlocked(g,q.reg+1),u=X(q.x),v=Y(q.y);
        text(open?'通':'锁',u,v,12,open?jade:gold,'center',18,700,3)
      }
    }
    if(!yd){
      for(const wall of g.map.walls){
        const gate=wall.gate;
        if(!gate?.link?.includes(reg))continue;
        const other=gate.link.find(q=>q!==reg),open=g.khLand?g.gates[gate.r]:ntGateOpen(g,gate);
        const name=g.khLand?g.map.regions[other-1].n:['','外城','西翼','东翼','王宫'][other];
        const a=wall.a==='h',u=X(a?gate.c:wall.at),v=Y(a?wall.at:gate.c);
        if(!inside(u,v,0))continue;
        const dx=a?0:u<b.x+b.w*.5?-1:1,dy=a?v<b.y+b.h*.5?-1:1:0;
        const col=open?jade:'#ffcb81',label=(open?'通往':'锁 · ')+name;
        const U=clamp(u,b.x+36,b.x+b.w-36),V=clamp(v+dy*16,b.y+10,b.y+b.h-(dx?26:10));
        c.beginPath();c.moveTo(u-dy*9,v-dx*9);c.lineTo(u+dy*9,v+dx*9);
        c.lineWidth=3;c.strokeStyle=col;c.stroke();
        text(label,U,V+(dx?15:0),11,col,'center',64,600,3)
      }
      if(g.ntRoute?.zone.reg===reg)dot(X(g.ntRoute.x),Y(g.ntRoute.y),5,'#704627',gold,2)
    }
    for(const e of g.units){
      if(g.ntLife&&e.pk?.after&&!g.ntLife.flags[e.pk.after]||yd&&ydLockedMob(g,e))continue;
      if(e.team!==1||!e.alive||e.arena||e.reset||e.m7dd||e.def?.sunk||!belongs(e))continue;
      const u=X(e.x),v=Y(e.y);
      if(inside(u,v))dot(u,v,3.05,e.pk?.pat?'#ffb454':'#ff7973','#341827',1)
    }
    for(const u of g.party)if(u!==p&&u.alive&&belongs(u))dot(X(u.x),Y(u.y),2.4,'#a0dad4');
    khMendBotDot(c,g,o=>[X(o.x),Y(o.y)],true,(x,y)=>inside(x,y));
    for(const {cx,cy,state} of m.marks){
      if(!inside(cx,cy,10))continue;
      const dim=state==='dim',ok=state==='done',col=dim?'#c9d4df':ok?jade:gold;
      c.save();c.translate(cx,cy);c.rotate(Math.PI/4);
      c.fillStyle=dim?'#2e3e53':ok?'#18504e':'#592f22';c.fillRect(-8,-8,16,16);
      c.strokeStyle=col;c.lineWidth=1.4;c.strokeRect(-8,-8,16,16);c.restore();
      text(dim?'锁':ok?'✓':'王',cx,cy,12,col)
    }
    for(const {z,u,v,ww,off,selected} of m.labels){
      text(z.n,u,v,13,selected?gold:off?'#d3dfea':z.boss?gold:'#f2f6fe','center',ww-3,650,3.5)
    }
    if(reg===current){
      const u=X(p.x),v=Y(p.y);
      dot(u,v,12,'#6efaf42b','#61e9e780',1);
      dot(u,v,8,'#11232a','#fff8e1',1.8);dot(u,v,5.4,'#59f8ed','#0f2933',.75);
      if(yd&&reg===1&&location===ydNodes.entry[2])text(location,u,Math.min(low-9,v+17),12.5,gold,'center',80,650,3)
    }
    c.restore();frame(b.x,b.y,b.w,b.h,null,'#c9ad73',6);
    c.restore()
  }
  // 缩略图保持当前战斗的投影和视野。特殊追骑场景、地图未就绪时交由原场景画笔处理。
  function miniature(c,g,pr,view){
    if(g.rideQuest&&g.rideQuest.phase!=='yard')return false;
    const img=districtArt(g);if(!img)return false;
    const p=g.player,reg=g.ydRaid?ydRegion(p.x,p.y):regionAt(g.map,p.x,p.y)?.id;
    if(!reg)return false;
    const area=g.ydRaid?(ydAtlasGeometry||(ydAtlasGeometry=ydAtlasLayout()))[reg]:null;
    const unit=project(g,{x:0,y:0,w:1,h:1},reg,area);
    const w=pr.sx/unit.sx,h=pr.sy/unit.sy;
    const sheetBox={x:pr.X(0)-w*unit.X(0),y:pr.Y(0)-h*unit.Y(0),w,h};
    districtBase(c,g,{pr:{...pr,l:unit.l,R:unit.R},sheetBox,reg,area},img);
    // 靠近外沿时，用窄雾带衔接背景。留出入口及可行路面，不把下一幅分区图带进来。
    if(view){
      const {x,y,w:W,h:H}=view,u=sheetBox.x,v=sheetBox.y;
      const mist=(a,b,dx,dy)=>{
        const fog=c.createLinearGradient(a-dx,b-dy,a+dx,b+dy);
        fog.addColorStop(0,'#10233500');fog.addColorStop(.5,'#102335');fog.addColorStop(1,'#10233500');
        c.fillStyle=fog;c.fillRect(a-Math.abs(dx),b-Math.abs(dy),dx?2*dx:W,dy?2*dy:H)
      };
      if(u>x-4)mist(u,y,5,0);
      if(u+w<x+W+4)mist(u+w,y,5,0);
      if(v>y-4)mist(x,v,0,4);
      if(v+h<y+H+4)mist(x,v+h,0,4)
    }
    return true
  }
  return {active,layout,hit,draw,miniature,turnPage,zooming,reset:g=>bookmarks.delete(g)}
})();

/* 钟塔城与扶桑营。只在展示时请求该城的指纹图，断网或图片未到时仍有手绘底景。
   虚拟坐标是 1881 × 836，场景、火盆、门、镜头和人物脚下的位置都从同一坐标变换取得。 */
const khCityArt = (() => {
  const art = {seal:"@@base64(art/images/seal.webp)@@",star:"@@base64(art/images/star.webp)@@"}, assets = {}, aw = 1881, ah = 836;
  function get(fac,request=true){
    if(!KH_DETAIL || !art[fac] || typeof Image==='undefined')return null;
    if(!request)return assets[fac]?.ready?assets[fac].img:null;
    if(!assets[fac]||assets[fac].retry&&Date.now()>=assets[fac].retry){
      const img=new Image(), a=assets[fac]={img,ready:false};
      img.decoding='async';
      img.onerror=()=>{a.retry=Date.now()+30000};
      img.onload=()=>{
        if(!img.width||!img.height)return img.onerror();
        a.ready=true;
        for(const cv of $$('canvas[data-city="'+fac+'"]'))paintCityThumb(cv,fac);
      };
      img.src=art[fac];
    }
    return assets[fac].ready?assets[fac].img:null;
  }
  const tour = {on:false, zoom:1, x:.5, y:.5, drag:null};
  const seals={
    seal:{center:[914,662],market:[424,580],fire:[178,471],stone:[1596,407]},
    star:{center:[918,659],market:[385,575],fire:[208,433],stone:[1525,387]}
  };
  let buffer=null;
  // 单张街景底片只在换阵营、转屏或进入观景时重绘。移动角色不再触发整幅底片重新缩放。
  function frame(W,H,mode=false,walk=true){
    const z=CITY_L.z||1,limit=Math.max(SAFE.l,SAFE.r)/z;
    let k=Math.max(W/aw,Math.min((W-2*(limit+34))/1350,(H-33)/ah));
    if(mode){
      k=tour.zoom===1?Math.min(W/aw,H/ah):Math.max(W/aw,H/ah)*tour.zoom;
      if(tour.zoom!==1)return {k,x:clamp(W*.5-aw*k*tour.x,W-aw*k,0),y:clamp(H*.5-ah*k*tour.y,H-ah*k,0)};
    }else if(walk){
      // 固定整条街的投影。两侧保留可行走范围，底部避开聊天条和角色工具栏。
      // 近景在窄屏按能容纳两侧地标的距离封顶。观景模式另用原图的缩放和拖动。
      const edge=clamp((SAFE.b||0)/z-8,0,13);
      const maxK=Math.min((W-(SAFE.l+SAFE.r)/z-72)/(1640-267),(H-180-edge)/400);
      const choice=khSampleChoice();
      k=Math.min(k,maxK/1.05);
      k=Math.min(maxK,k*(choice==='close'?.95/.85:choice==='wide'?.68/.85:1));
      const x=clamp((W-aw*k)/2,SAFE.l/z+36-267*k,W-SAFE.r/z-36-1640*k);
      return {x,y:Math.min((H-ah*k)*.4,H-89-edge-694*k),k};
    }
    const y0=H-k*ah;
    return {x:(W-aw*k)/2,y:mode?y0/2:y0<0?Math.max(y0*.53,Math.min(y0*.28,H-66-693*k)):y0*.40,k}
  }
  function anchor(fac,W,H,what){
    const [a,b]=seals[fac][what], r=frame(W,H);
    return [r.x+a*r.k,r.y+b*r.k];
  }
  function still(img,fac,W,H,r,mode,Z,sky){
    const {x,y,k}=r,w=aw*k,h=ah*k,ww=Math.round(W*Z),hh=Math.round(H*Z);
    const key=sky?.key||0;
    if(buffer && buffer.img===img && buffer.Z===Z && buffer.ww===ww && buffer.hh===hh && buffer.x===x && buffer.y===y && buffer.k===k && buffer.mode===mode && buffer.key===key)return buffer.cv;
    const cv=buffer?.cv||document.createElement('canvas');
    if(cv.width!==ww)cv.width=ww;
    if(cv.height!==hh)cv.height=hh;
    const ctx=cv.getContext('2d');ctx.setTransform(Z,0,0,Z,0,0);
    ctx.fillStyle='#120f0e';ctx.fillRect(0,0,W,H);
    if(mode){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()}
    if(!mode&&(y>0||y+h<H||x>0||x+w<W)){
      // 战术视角仅延伸两边的墙面、檐顶和路沿。火盆、路标与可行走区仍按同一坐标等比绘制。
      const a=112,b=706,top=Math.round((y+a*k)*Z)/Z,foot=Math.round((y+b*k)*Z)/Z;
      const left=x>0?144:0,right=x+w<W?144:0;
      const x0=Math.round((x+left*k)*Z)/Z,x1=Math.round((x+w-right*k)*Z)/Z;
      function band(sy,sh,dy,dh){
        if(left)ctx.drawImage(img,0,sy,left,sh,0,dy,x0,dh);
        ctx.drawImage(img,left,sy,aw-left-right,sh,x0,dy,x1-x0,dh);
        if(right)ctx.drawImage(img,aw-right,sy,right,sh,x1,dy,W-x1,dh);
      }
      const start=Math.min(0,y);
      band(0,a,start,top-start);
      band(a,b-a,top,foot-top);
      band(b,ah-b,foot,Math.max(y+h,H)-foot);
    }else ctx.drawImage(img,x,y,w,h);
    if(key)khAtmosphere.grade(ctx,img,fac,r,W,H,sky);
    if(mode)ctx.restore();
    if(!mode){
      const g=ctx.createLinearGradient(0,0,0,H);
      for(const [p,a]of [[0,.82],[.053,.48],[Math.max(.14,(y+15)/H),0],[.71,0],[.84,.18],[.935,.68],[1,.91]])g.addColorStop(clamp(p,0,1),'rgba(18,13,14,'+a+')');
      ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    }
    buffer={cv,img,ww,hh,x,y,k,mode,key,Z};
    return cv;
  }
  function draw(c,fac,t,hero,V){
    const img=get(fac,!!hero||SCREEN==='city');if(!img)return false;
    const {w:W,h:H,z}=V,Z=z*PXS, mode=SCREEN==='city'&&tour.on, walk=hero&&!mode;
    const r=walk?khPlaza.view(hero,W,H):frame(W,H,mode,false);
    c.setTransform(1,0,0,1,0,0); c.globalAlpha=1;c.globalCompositeOperation='source-over';
    const sky=hero||mode?khAtmosphere.sample(fac):null;
    c.drawImage(still(img,fac,W,H,r,mode,Z,sky),0,0);
    c.setTransform(Z,0,0,Z,0,0);
    if(!mode && SCREEN==='city'&&!FX.low && GLOW.fire){
      const [fx,fy]=seals[fac].fire;
      c.save();c.globalCompositeOperation='lighter';
      c.globalAlpha=.19+.042*Math.sin(t*6)+.028*Math.sin(t*8);
      c.drawImage(GLOW.fire,r.x+(fx-76)*r.k,r.y+(fy-74)*r.k,152*r.k,148*r.k);
      c.restore();
    }
    if(sky&&SCREEN==='city')khAtmosphere.animate(c,fac,r,t,V,sky,mode);
    if(walk)khPlaza.draw(c,hero,r,t,V);
    c.setTransform(PXS,0,0,PXS,0,0);return true;
  }
  function leave(){
    if(tour.on)khAtmosphere.reset();
    tour.drag=null;tour.on=false;
    $('#s-city').classList.toggle('tour',false);
    const btn=$('#khVista');if(btn)btn.textContent='观景';
  }
  function bind(sc,W,H){
    if(!KH_DETAIL)return;
    khPlaza.bind(sc,CH);
    const top=$('#ctop');
    const toggle=document.createElement('button');toggle.id='khVista';toggle.textContent='观景';
    toggle.onclick=()=>{
      if(tour.on){leave();return}
      if(!get(CH.fac))return;
      tour.on=true;tour.zoom=1;tour.x=.5;tour.y=.46;tour.drag=null;
      sc.classList.toggle('tour',true);toggle.textContent='返回';
      $('#khLens').textContent='拉近';
      khAtmosphere.reset();
    };
    top.appendChild(toggle);
    if(!sc.dataset.khVista){
      const lens=document.createElement('button'); lens.id='khLens';lens.textContent='拉近';
      lens.onclick=()=>{
        tour.zoom=tour.zoom===1?1.50:1;
        tour.x=.5;tour.y=.46;tour.drag=null;
        lens.textContent=tour.zoom===1?'拉近':'全景';
      };
      sc.appendChild(lens);sc.dataset.khVista='1';
      khAtmosphere.bind(sc);
      const pos=e=>{const p=toLog(e);return [p.x/CITY_L.z,p.y/CITY_L.z]};
      sc.addEventListener('pointerdown',e=>{
        if(!tour.on||e.target!==sc||tour.drag)return;
        const [x,y]=pos(e);
        tour.drag={x,y,id:e.pointerId};
        sc.setPointerCapture(e.pointerId)
      });
      sc.addEventListener('pointermove',e=>{
        const d=tour.drag;if(!tour.on||!d||d.id!==e.pointerId)return;
        const [x,y]=pos(e), w=CITY_L.w,h=CITY_L.h;
        if(tour.zoom===1){
          if(Math.abs(d.x-x)+Math.abs(d.y-y)<6)return;
          tour.zoom=1.5;$('#khLens').textContent='全景';
          const r=frame(w,h,true);
          tour.x=(w/2-r.x)/(r.k*aw);tour.y=(h/2-r.y)/(r.k*ah);
        }
        const r=frame(w,h,true),kx=r.k*aw,ky=r.k*ah;
        tour.x=clamp((w/2-r.x+d.x-x)/kx,w/(2*kx),1-w/(2*kx));
        tour.y=clamp((h/2-r.y+d.y-y)/ky,h/(2*ky),1-h/(2*ky));
        d.x=x;d.y=y;
      });
      const end=e=>{if(tour.drag?.id===e.pointerId)tour.drag=null};
      for(const n of ['pointerup','pointercancel','lostpointercapture'])sc.addEventListener(n,end);
    }
    leave();
    const available=W-(SAFE.l+SAFE.r)/CITY_L.z-28;
    const r=frame(W,H),east=CH.fac==='star', [gate,,stone]=khPlaza.state.npcs;
    let gateY;
    for(const [n,y]of [[gate,east?271:252],[stone,east?306:330]]){
      const spot=$('#sp-'+n.id),edge=Math.max(SAFE.r/CITY_L.z+37,37);
      spot.style.setProperty('--mark-x',clamp(r.x+n.x*r.k,46,W-edge)+'px');
      let markY=Math.max(95,r.y+y*r.k);
      if(n===gate)gateY=markY;
      else if((stone.x-gate.x)*r.k<72)markY=Math.max(markY,gateY+42);
      spot.style.setProperty('--mark-y',markY+'px');
    }
    sc.style.setProperty('--safeCity',Math.min(13,Math.max(0,SAFE.b/CITY_L.z-8))+'px');
    sc.classList.toggle('slim',available<655);
    sc.style.setProperty('--city-card',clamp(available*.183,132,156)+'px');
  }
  return {get,anchor,draw,bind,leave,tour,frame};
})();

/* 两座主城共享一套世界坐标。大门连接长桥和台阶，街上有商人、竞技场和集合石。
   不写角色存档。点击路径或按住拖动、WASD 都会移动，镜头、行人及交互点统一投影。 */
/* @include render/street-life.js */
const khPlaza = (() => {
  let state=null, anchor=null, panel=null, suppress=0;
  const places=['gate','shop','dg','arena','bg'], names=['出城','商人','副本','竞技场','战场'];
  const street=(fac)=>fac==='star'?{x:1282,base:545,gate:457}:{x:1371,base:575,gate:471};
  function initial(ch) {
    const east=ch.fac==='star', lane=street(ch.fac), me={x:920,y:671,dir:1,mv:0,step:0};
    const S={owner:ch,fac:ch.fac,lane,me,cx:me.x,cy:me.y,route:[],aim:null,near:null,stick:null,npcs:[],marks:[],people:[],sync:-1,nextTalk:NOW+3,welcome:ch.lv===1?NOW+4:0};
    const xy=[[lane.x,lane.gate],[east?377:427,east?571:610],[east?1527:1592,lane.base+4],[east?636:677,lane.base+5],[east?1068:1112,lane.base+8]];
    const roles=[null,'shop',null,'cap','cap'];
    for(let i=0;i<5;i++){
      const [x,y]=xy[i], n=roles[i]&&NPC[ch.fac].find(q=>q.id===roles[i]),title=i===1?(east?'货郎':'军需官'):names[i];
      S.npcs.push({x,y,title,id:places[i],idx:i,dir:x>940?-1:1,
        look:n&&mkLook(i===4?'paladin':n.look,n.race,ch.fac,i===1?0:1,i===4?null:n.id)});
    }
    return S;
  }
  function current(ch) { if(!state || state.owner!==ch || state.fac!==ch.fac) state=initial(ch); return state }
  function bounds(S,x,y){
    const L=S.lane;
    y=clamp(y,L.gate,694);
    const half=34+140*Math.pow(Math.max(0,(y-L.gate)/(L.base-L.gate)),1.3);
    return {x:y<L.base?clamp(x,L.x-half,L.x+half):clamp(x,S.left||288,S.right||1660),y};
  }
  function plan(S,x,y,poi) {
    const P=S.me,L=S.lane; S.route.length=0;
    if(poi){
      x=poi.x+(poi.look||poi.id==='dg'?poi.dir*82:0);y=poi.id==='dg'?L.base+7:poi.y+(poi.id==='gate'?7:18);
    }
    // 从侧翼上桥，先走到阶前。点侧边商铺同样从桥中央走下，不能穿栏杆。
    if(y<L.base&&P.y>=L.base&&Math.abs(P.x-L.x)>120)S.route.push({x:L.x,y:L.base+13});
    if(P.y<L.base&&y>=L.base&&Math.abs(x-L.x)>120)S.route.push({x:L.x,y:L.base+13});
    S.aim=poi||null;S.welcome=0;S.route.push(bounds(S,x,y));
  }
  // 以街道和屋檐为参照，固定平视。无论走到哪家店，路标和镜头都不跟着变大。
  function cam(S,W,H){return khCityArt.frame(W,H)}
  const project=(r,q)=>[r.x+q.x*r.k,r.y+q.y*r.k];
  const hScale=(q,r)=>r.k*clamp(1.44+(q.y-470)*.0041,1.37,2.56);
  // 六件套保留待机动画，低画质与普通着装静止时只缓存一个姿势。换装和换坐骑时只丢弃自己的图块。
  function portrait(c,a,x,y,size,ride,me,t){
    // 游鲲待机也有独立的悬浮周期，游动与静止共享同一圈图块，省电档只留八帧。
    const look=me?heroLook(CH):a.look;
    const peachReady=me&&!ride&&look.dress===4&&khPeach.ready();
    const kun=ride==='jukun', phases=FX.low||peachReady?8:12, walk=me && a.mv>.08;
    const gleam=me&&!kun&&!walk&&!FX.low&&!peachReady&&KH_FUSION.progress(look).rank===6;
    // 桃夭待机的蝴蝶独立于套装进度。只刷新一张图块，不为连续时钟分配新图。
    const butterfly=peachReady&&!walk&&!FX.low;
    const step=kun?Math.floor((t*2.55%TAU)*phases/TAU):walk?1+Math.floor((a.step%TAU)*phases/TAU):gleam?13+Math.floor((t%TAU)*16/TAU):0;
    const zoom=FX.low?1.25:clamp(PXS*CITY_L.z*(me?1.28:1.07),1.48,2.55);
    const bpWear=me?bpTrim(CH):'';
    // 走动和六件套发光共用画布。转向、换装只使姿态失效，不再抛弃整组位图。
    if(!a.stamps||a.mounted!==ride||a.zoom!==zoom||a.phases!==phases){
      a.stamps=[];a.mounted=ride;a.zoom=zoom;a.phases=phases;
    }
    if(a.sign!==a.dir||a.outfit!==look||a.bpWear!==bpWear||a.slowStep!==a.slow||a.peachReady!==peachReady){
      a.sign=a.dir;a.outfit=look;a.bpWear=bpWear;a.slowStep=a.slow;a.peachReady=peachReady;
      for(const item of a.stamps)if(item)item.step=-1;
    }
    const slot=step>=13?step-12:step;
    let stamp=a.stamps[slot];
    const w=ride?232:156,h=ride?183:154;
    if(!stamp){
      const cv=document.createElement('canvas');cv.width=Math.ceil(w*zoom);cv.height=Math.ceil(h*zoom);
      stamp=a.stamps[slot]={cv,cc:cv.getContext('2d'),step:-1};
    }
    const tick=butterfly?Math.floor(t*12):step;
    if(stamp.step!==tick){
      const {cc,cv}=stamp;
      cc.save();cc.clearRect(0,0,cv.width,cv.height);cc.scale(zoom,zoom);
      if(kun)khDrawRider(cc,w/2,h-18,look,{bpWear,plaza:true,dir:a.dir,t:step*TAU/phases/2.55,s:1},ride);
      else if(me)khDrawRider(cc,w/2,h-18,look,{bpWear,a:a.dir>0?.5:PI-.5,dir:a.dir,walk:walk?(step-1)*TAU/phases:0,stepCycle:walk?(step-1)/phases:0,pace:a.slow?0:1,mv:walk?1:0,t:butterfly?t:walk?step*.08:gleam?(step-13)*TAU/16:.4,s:1},ride);
      else drawHuman(cc,w/2,h-18,a.look,{t:.45+a.idx,s:1,dir:a.dir,noShadow:true,passive:true});
      cc.restore();stamp.step=tick;
    }
    c.drawImage(stamp.cv,x-size*w/2,y-(h-18)*size,w*size,h*size);
    if(me)khOrCity(c,CH,x,y,size,t,a.dir,ride);
  }
  function tick(S,dt){
    const P=S.me,L=S.lane,d=S.stick,step=(khRideOf(CH)?502:365)*dt;
    let dx=(KEYS.d||KEYS.arrowright||0)-(KEYS.a||KEYS.arrowleft||0),dy=(KEYS.s||KEYS.arrowdown||0)-(KEYS.w||KEYS.arrowup||0), v=1;
    if(d?.move){dx=d.u;dy=d.v;v=Math.min(1,Math.hypot(dx,dy)/34)}
    const manual=!!(dx||dy);
    if(manual){S.aim=null;S.route.length=0;S.welcome=0}
    const Q=S.route[0],oldX=P.x,oldY=P.y;
    if(Q){dx=Q.x-P.x;dy=(Q.y-P.y)*2.3}
    const dist=Math.hypot(dx,dy);
    if(Q&&dist<=step){P.x=Q.x;P.y=Q.y;S.route.shift()}
    else if(dist>.001){
      const u=v*step/dist;
      let x=P.x+dx*u, y=P.y+dy*u/2.3;
      if(P.y>=L.base&&y<L.base&&Math.abs(x-L.x)>169)y=L.base;
      const p=bounds(S,x,y);P.x=p.x;P.y=p.y;
    }
    const len=Math.hypot(P.x-oldX,(P.y-oldY)*2.3);
    if(len>.01){
      // 轻推摇杆使用步行图块。跨过两个阈值才换挡，防止临界处来回切换。
      const riding=khRideOf(CH);
      P.slow=!riding&&v<(P.slow?.61:.48);
      P.step+=len*(riding?.038:P.slow?.088:.051);
      if(Math.abs(P.x-oldX)>.2) P.dir=(P.x>oldX?1:-1);
    }
    P.mv=clamp(P.mv+dt*(len>.01?8:-7),0,1);
    S.cx+=(P.x-S.cx)*(1-Math.exp(-8*dt));S.cy+=(P.y-S.cy)*(1-Math.exp(-9*dt));
    let closest=null,best=115;
    for(const n of S.npcs){const v=Math.hypot(n.x-P.x,2*(n.y-P.y));if(v<best){best=v;closest=n}}
    if(!S.route.length&&S.aim){P.dir=S.aim.x>P.x?1:-1; S.aim=null}
    if(S.near!==closest){S.near=closest;updateAction(S)}
  }
  function updateAction(S){
    if(!anchor)return;
    const n=S.near;
    anchor.style.display=n?'flex':'none';
    if(!n)return;
    const src=$('#sp-'+n.id);
    anchor.textContent=n.id==='shop'?'与'+n.title+'交谈':n.id==='gate'?'走出城门':n.id==='dg'?'进入副本':'前往'+n.title;
    if(src?.classList.contains('lock'))anchor.textContent+=' · 未解锁';
  }
  function select(n){
    if(!n||SCREEN!=='city'||khCityArt.tour.on)return;
    const b=$('#sp-'+n.id);if(!b)return;
    b.onclick?.();
    if(SCREEN==='city'&&b.classList.contains('lock')){state.locked=b.querySelector('small')?.textContent;state.lockUntil=NOW+3}
  }
  function target(S,x,y) {
    if(!S.frame)return;
    const r=S.frame, k=r.k, L=S.lane;
    const q=S.marks.find(m=>Math.abs(x-m.x)<m.w && y>m.top && y<m.bottom);
    if(q){if(q.n===S.near)select(q.n);else plan(S,q.n.x,q.n.y,q.n);return}
    const wx=(x-r.x)/k,wy=(y-r.y)/k;
    if(wy<L.base&&Math.abs(wx-L.x)<120) {
      if(wy<L.gate){plan(S,L.x,L.gate,S.npcs[0]);return}
      plan(S,wx,wy);return
    }
    if(wx<510&&wy<L.base){const n=S.npcs[1];plan(S,n.x,n.y,n);return}
    plan(S,wx,Math.max(wy,L.base+15));
  }
  function bind(sc,hero){
    const S=current(hero);S.resync=true;S.stick=null;S.aim=null;S.route.length=0;
    S.frame=null;S.marks.length=0;SOCU.folkHit=[];
    if(!sc.dataset.khWalk){
      sc.dataset.khWalk='1';
      const btn=(id,caption)=>{const el=document.createElement('button');el.id=id;el.textContent=caption;sc.appendChild(el);return el};
      panel=btn('khItinerary','城内');panel.title='商人、战场和竞技场';
      anchor=btn('khApproach','');anchor.onclick=()=>{if(state)select(state.near)};
      panel.onclick=()=>{const on=!sc.classList.contains('expanded');sc.classList.toggle('expanded',on);panel.textContent=on?'收起':'城内';if(state){state.route=[];state.stick=null}};
      const xy=e=>{const p=toLog(e);return [p.x/CITY_L.z,p.y/CITY_L.z]};
      const ready=()=>state&&SCREEN==='city'&&!khCityArt.tour.on;
      sc.addEventListener('pointerdown',e=>{
        if(!ready()||e.target!==sc||state.stick||e.button>0)return;
        if(sc.classList.contains('expanded')){sc.classList.toggle('expanded',false);panel.textContent='城内';return}
        const [x,y]=xy(e);
        state.stick={id:e.pointerId,x,y,u:0,v:0,move:false};
        sc.setPointerCapture?.(e.pointerId)
      });
      sc.addEventListener('pointermove',e=>{
        const d=state?.stick;if(!ready()||!d||d.id!==e.pointerId)return;
        const [x,y]=xy(e);d.u=x-d.x;d.v=y-d.y;
        if(Math.hypot(d.u,d.v)>8)d.move=true;
      });
      const end=e=>{
        const d=state?.stick;if(!d||d.id!==e.pointerId)return;
        state.stick=null;
        if(!ready()||e.type!=='pointerup')return;
        suppress=performance.now()+320;
        if(d.move)return;
        const [x,y]=xy(e),z=CITY_L.z;
        const hit=SOCU.folkHit.find(f=>x*z>=f.x0&&x*z<=f.x1&&y*z>=f.y0&&y*z<=f.y1);
        if(hit&&!state.marks.some(m=>Math.abs(x-m.x)<m.w&&y>m.top&&y<m.bottom)){
          sfx('click');socCard(hit.i);
          // 触屏在抬手后还会给刚出现的资料卡补发一次 click。下一次按下即可正常操作。
          const card=$('#soc-card');
          if(card&&e.pointerType==='touch'){
            const clear=()=>{
              card.removeEventListener('click',echo,true);
              card.removeEventListener('pointerdown',clear,true)
            };
            const echo=ev=>{
              clear();
              if(performance.now()<suppress&&Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<10)ev.stopImmediatePropagation()
            };
            card.addEventListener('pointerdown',clear,true);
            card.addEventListener('click',echo,true);
          }
          return
        }
        target(state,x,y)
      };
      for(const n of ['pointerup','pointercancel','lostpointercapture'])sc.addEventListener(n,end);
      sc.addEventListener('click',e=>{if(e.target===sc&&performance.now()<suppress)e.stopImmediatePropagation()},true);
      // 快捷键收起了二级说明。等级或任务未达标时，沿用入口原有的解锁提示。
      sc.addEventListener('click',e=>{
        if(!ready())return;
        const locked=e.target.closest?.('.spot.lock');
        if(locked){state.locked=locked.querySelector('small')?.textContent;state.lockUntil=NOW+3}
      });
      window.addEventListener('keydown',e=>{
        if(!ready()||e.repeat||/^(?:INPUT|TEXTAREA)$/.test(e.target?.tagName))return;
        if(e.key==='f'||e.key==='F'){select(state.near);e.preventDefault()}
      });
      window.addEventListener('blur',()=>{if(state)state.stick=null;for(const k of ['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright']) KEYS[k]=0});
    }
    sc.classList.toggle('expanded',false);panel.textContent='城内';updateAction(S);
  }
  function floor(c,x,y,w,h,fill){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
  }
  function selfMark(c,x,y,s,ride,title,bodies,W,H,z){
    // 主角标记最后绘制。正上方是城门或副本牌时，头标让到一侧，点击范围仍在原地。
    const top=y-(ride?108:83)*s;
    let hx=x,hy=top;
    if(bodies.some(b=>hx+12>b[0]&&hx-12<b[2]&&hy>b[1]&&hy-18<b[3]))hx-=36;
    hy=Math.max(96,hy);
    c.save();c.lineJoin='round';c.lineCap='round';
    const ring=Math.min(49,(ride?45:22)*s);
    c.beginPath();c.ellipse(x,y+2,ring,ride?10:7,0,.29,1.29);
    c.moveTo(x+ring*Math.cos(1.85),y+2+(ride?10:7)*Math.sin(1.85));
    c.ellipse(x,y+2,ring,ride?10:7,0,1.85,2.85);
    c.strokeStyle='#09191f';c.lineWidth=4;c.stroke();
    c.strokeStyle='#77ffe5';c.lineWidth=2;c.stroke();
    c.beginPath();c.moveTo(hx-10,hy-11);c.lineTo(hx,hy-8);c.lineTo(hx+10,hy-11);c.lineTo(hx,hy);c.closePath();
    c.lineWidth=4;c.strokeStyle='#09191f';c.stroke();
    c.fillStyle='#ffbf45';c.fill();c.strokeStyle='#fff4bf';c.lineWidth=1;c.stroke();
    c.beginPath();c.moveTo(hx,hy-18);c.lineTo(hx+3,hy-15);c.lineTo(hx,hy-12);c.lineTo(hx-3,hy-15);c.closePath();
    c.strokeStyle='#09191f';c.lineWidth=2;c.stroke();c.fillStyle='#77ffe5';c.fill();
    if(title){
      const font='600 11px '+FONT;c.font=font;
      const w=c.measureText(title).width/2+4;
      const tx=clamp(x,SAFE.l/z+w,W-SAFE.r/z-w),ty=hy>115?hy-24:Math.min(H-107,y+24);
      txt(c,title,tx,ty,font,'#ffe3a0','center',3);
      bodies.push([tx-w,ty-11,tx+w,ty+3]);
    }
    c.restore();bodies.push([hx-12,hy-20,hx+12,hy+2])
  }
  function draw(c,S,r,t,V){
    const {w:W,h:H,z}=V, P=S.me,L=S.lane, east=S.fac==='star',time=SCREEN==='city',
      dt=time?Math.min(.09,FDT||.016):0, id=khRideOf(CH), k=r.k;
    if(time)khStreet.step(S,t,dt,id);
    S.budget=2;
    S.marks.length=0;S.frame=r;
    const [x0,y0]=project(r,P);
    const yP=hScale(P,r),pS=clamp(1.10*yP*(id?.88:1.13),id?.47:.6,id?1.35:1.72);
    CITY_L.hero={x:x0,y:y0,s:pS,u:yP};
    const field=[P,...S.npcs,...S.people];
    if(CH.guild&&guildLv(CH.guild)>=3)field.push({banner:true,x:east?783:741,y:L.base+19});
    field.sort((a,b)=>a.y-b.y||(a===P?1:b===P?-1:0));
    if(S.route.length){
      const q=S.route[S.route.length-1],[x,y]=project(r,q);
      c.save();c.strokeStyle='#ffe3a0';
      for(let j=0;j<2;j++){
        const f=(t*1.15+j*.5)%1;c.globalAlpha=.95-f*.75;c.lineWidth=1.6;c.beginPath();c.ellipse(x,y,5+f*16,2+f*5,0,0,TAU);c.stroke()
      }c.restore()
    }
    const tags=[],bodies=[];
    SOCU.folkHit=[];
    for(const a of field){
      const [X,Y]=project(r,a);
      if(X<-115||X>W+115||Y<-20||Y>H+160)continue;
      if(a.banner){socBanner(c,X,Y,clamp(k*1.8,.76,1.19),t,CH.guild);continue}
      if(a===P){
        floor(c,X,Y+2,(id?58:25)*pS,(id?9:6)*pS,'#0b09186d');
        portrait(c,P,X,Y,pS,id,true,t);
        continue;
      }
      if(a.role==='folk'){
        khStreet.folk(c,S,a,X,Y,clamp(hScale(a,r)*.79,.22,1.24),t,z,tags,bodies);
        continue
      }
      let size=clamp(hScale(a,r)*.87,.62,1.18), head=Y;
      if(a.look){
        head=Y-(FIG.height(a.look.B)+FIG.top(a.look))*FIG_K*size;
        floor(c,X,Y+1,18*size,5*size,'#100a2080');
        const cover=Y>y0&&Math.abs(X-x0)<(id?56:32)*pS&&Y-y0<54*size;
        if(cover){c.save();c.globalAlpha=.42}
        portrait(c,a,X,Y,size,null,false,t);
        if(cover)c.restore();
      }
      if(a.id==='dg')head=r.y+(east?321:345)*k;
      if(a.id==='gate')head=r.y+(east?287:269)*k;
      const near=S.near===a, gold=near||a.id==='dg'||a.id==='gate',ny=head-8-2*Math.cos(t*2+a.idx);
      S.marks.push({n:a,x:X,top:ny-18,bottom:Y+10,w:Math.max(27,k*(a.look?56:89))});
      if(a.id==='gate'||a.id==='dg'){bodies.push([X-32,ny-16,X+32,ny+15]);continue}
      if(!near&&a.id!=='shop'&&Math.abs(X-x0)>100)continue;
      if(X<30+SAFE.l/z||X>W-30-SAFE.r/z||ny<49||ny>H-51)continue;
      const label=a.title,clr=near?'#ffec95':gold?'#fff2c9':'#b9f4a3';
      c.save();c.font='600 12px '+FONT;c.textAlign='center';c.fillStyle=clr;c.lineWidth=3.7;c.strokeStyle='#120e1c';c.lineJoin='round';
      c.strokeText(label,X,ny);c.fillText(label,X,ny);
      c.restore();bodies.push([X-22,ny-16,X+22,Y+6]);
    }
    SOCU.folkHit.reverse();
    selfMark(c,x0,y0,pS,id,CH.ksDress?.title?ksHonorTitle(CH):bpLatestTitle(CH),bodies,W,H,z);
    if(id==='jukun')bodies.push([x0-(P.dir<0?87:112)*pS,y0-98*pS,x0+(P.dir<0?112:87)*pS,y0]);
    else bodies.push([x0-(id?53:27)*pS,y0-(id?94:72)*pS,x0+(id?53:27)*pS,y0]);
    if(tags.length)khStreet.labels(c,tags,bodies,W,H,z);
    const d=S.stick;
    if(d?.move){
      const mag=Math.hypot(d.u,d.v),sc=34/Math.max(mag,34);
      c.save();floor(c,d.x,d.y,38,38,'#13162455');c.strokeStyle='#ecd19799';c.lineWidth=1.5;c.stroke();floor(c,d.x+d.u*sc,d.y+d.v*sc,14,14,'#f8d69d99');c.restore();
    }
    if(time&&S.welcome>t&&!S.near&&!S.locked) {
      c.save();c.globalAlpha=clamp(S.welcome-t,0,1);
      txt(c,'点地面行走   ·   按住拖动控制方向',W/2,H-68-Math.min(13,Math.max(0,SAFE.b/z-8)),'600 11px '+FONT,'#fff3c9','center',3);
      c.restore();
    }
    if(S.locked && S.lockUntil>t) txt(c,S.locked,W/2,68,'600 13px '+FONT,'#ffe79f','center',4)
  }
  function view(ch,W,H){
    const S=current(ch),r=cam(S,W,H);
    S.left=Math.max(267,((SAFE.l/CITY_L.z+31)-r.x)/r.k);
    S.right=Math.min(1640,(W-SAFE.r/CITY_L.z-31-r.x)/r.k);
    if(SCREEN==='city')tick(S,Math.min(.09,FDT||.016));
    return r
  }
  return {view,draw:(c,ch,r,t,V)=>draw(c,current(ch),r,t,V),bind,get state(){return state}};
})();

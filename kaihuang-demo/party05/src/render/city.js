/* 钟塔城与扶桑营。原景保留给原画开关和解码中的首帧。每座城按需解码，不走额外网络请求。
   虚拟坐标是 1881 × 836，场景、火盆、门、镜头和人物脚下的位置都从同一坐标变换取得。 */
const khCityArt = (() => {
  const art = {seal:"@@base64(art/images/seal.webp)@@",star:"@@base64(art/images/star.webp)@@"}, assets = {}, aw = 1881, ah = 836;
  function get(fac){
    if(!KH_DETAIL || !art[fac] || typeof Image==='undefined')return null;
    if(!assets[fac]){
      const img=new Image(), a=assets[fac]={img,ready:false};
      img.decoding='async';
      img.onload=()=>{
        if(!img.width||!img.height)return;
        a.ready=true;
        for(const cv of $$('canvas[data-city="'+fac+'"]'))paintCityThumb(cv,fac);
      };
      img.src='data:image/webp;base64,'+art[fac];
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
  function frame(W,H,mode=false){
    const limit=Math.max(SAFE.l,SAFE.r)/(CITY_L.z||1);
    let k=Math.max(W/aw,Math.min((W-2*(limit+34))/1350,(H-33)/ah));
    if(mode){
      k=tour.zoom===1?Math.min(W/aw,H/ah):Math.max(W/aw,H/ah)*tour.zoom;
      if(tour.zoom!==1)return {k,x:clamp(W*.5-aw*k*tour.x,W-aw*k,0),y:clamp(H*.5-ah*k*tour.y,H-ah*k,0)};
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
    if(buffer && buffer.img===img && buffer.ww===ww && buffer.hh===hh && buffer.x===x && buffer.y===y && buffer.k===k && buffer.mode===mode && buffer.key===key)return buffer.cv;
    const cv=buffer?.cv||document.createElement('canvas');
    if(cv.width!==ww)cv.width=ww;
    if(cv.height!==hh)cv.height=hh;
    const ctx=cv.getContext('2d');ctx.setTransform(Z,0,0,Z,0,0);
    ctx.fillStyle='#120f0e';ctx.fillRect(0,0,W,H);
    if(mode){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()}
    if(!mode&&y>0){
      // 高屏只延伸檐顶和石板路。钟面、路标、人物所在的中段保持等比，不重复屋顶。
      const a=112,b=706,top=Math.round((y+a*k)*Z)/Z,foot=Math.round((y+b*k)*Z)/Z;
      ctx.drawImage(img,0,0,aw,a,x,0,w,top);
      ctx.drawImage(img,0,a,aw,b-a,x,top,w,foot-top);
      ctx.drawImage(img,0,b,aw,ah-b,x,foot,w,H-foot);
    }else ctx.drawImage(img,x,y,w,h);
    if(key)khAtmosphere.grade(ctx,img,fac,r,W,H,sky);
    if(mode)ctx.restore();
    if(!mode){
      const g=ctx.createLinearGradient(0,0,0,H);
      for(const [p,a]of [[0,.82],[.053,.48],[Math.max(.14,(y+15)/H),0],[.71,0],[.84,.18],[.935,.68],[1,.91]])g.addColorStop(clamp(p,0,1),'rgba(18,13,14,'+a+')');
      ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    }
    buffer={cv,img,ww,hh,x,y,k,mode,key};
    return cv;
  }
  function draw(c,fac,t,hero,V){
    const img=get(fac);if(!img)return false;
    const {w:W,h:H,z}=V,Z=z*PXS, mode=SCREEN==='city'&&tour.on, walk=hero&&!mode;
    const r=walk?khPlaza.view(hero,W,H):frame(W,H,mode);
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
    for(const [n,y]of [[gate,east?271:252],[stone,east?306:330]]){
      const spot=$('#sp-'+n.id),edge=Math.max(SAFE.r/CITY_L.z+37,37);
      spot.style.setProperty('--mark-x',clamp(r.x+n.x*r.k,46,W-edge)+'px');
      spot.style.setProperty('--mark-y',Math.max(95,r.y+y*r.k)+'px');
    }
    sc.style.setProperty('--safeCity',Math.min(13,Math.max(0,SAFE.b/CITY_L.z-8))+'px');
    sc.classList.toggle('slim',available<655);
    sc.style.setProperty('--city-card',clamp(available*.183,132,156)+'px');
  }
  return {get,anchor,draw,bind,leave,tour,frame};
})();

/* 两座主城共享一套世界坐标。大门连接长桥和台阶，街上有商人、竞技场和集合石。
   不写角色存档。点击路径或按住拖动、WASD 都会移动，镜头、行人及交互点统一投影。 */
const khPlaza = (() => {
  let state=null, anchor=null, panel=null, suppress=0;
  const places=['gate','shop','dg','arena','bg'], names=['出城','商人','副本','竞技场','战场'];
  const street=(fac)=>fac==='star'?{x:1282,base:545,gate:457}:{x:1371,base:575,gate:471};
  function initial(ch) {
    const east=ch.fac==='star', lane=street(ch.fac), me={x:920,y:671,dir:1,mv:0,step:0};
    const S={owner:ch,fac:ch.fac,lane,me,cx:me.x,cy:me.y,route:[],aim:null,near:null,stick:null,npcs:[],marks:[],people:[],sync:-1,nextTalk:NOW+7,welcome:ch.lv===1?NOW+4:0};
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
  // 角色静止时缓存一个姿势；跑步用真实步态分帧。换装和换坐骑时只丢弃自己的图块。
  function portrait(c,a,x,y,size,ride,me,t){
    const walk=me && a.mv>.08, step=walk?1+Math.floor((a.step%TAU)*12/TAU):0;
    const zoom=FX.low?1.25:clamp(PXS*CITY_L.z*(me?1.28:1.07),1.48,2.55);
    if(me && a.vanity!==CH.vanity){a.vanity=CH.vanity;a.stamps=null}
    if(!a.stamps || a.mounted!==ride || a.zoom!==zoom || a.sign!==a.dir){
      a.stamps=[];a.mounted=ride;a.zoom=zoom;a.sign=a.dir
    }
    let frame=a.stamps[step];
    const w=ride?232:156,h=ride?183:154;
    if(!frame){
      frame=document.createElement('canvas');frame.width=Math.ceil(w*zoom);frame.height=Math.ceil(h*zoom);
      const cc=frame.getContext('2d');cc.scale(zoom,zoom);
      if(me)khDrawRider(cc,w/2,h-18,heroLook(CH),{a:a.dir>0?.5:PI-.5,dir:a.dir,walk:walk?(step-1)*TAU/12:0,mv:walk?1:0,t:walk?step*.08:.4,s:1},ride);
      else drawHuman(cc,w/2,h-18,a.look,{t:.45+a.idx,s:1,dir:a.dir,noShadow:true,passive:true});
      a.stamps[step]=frame;
    }
    c.drawImage(frame,x-size*w/2,y-(h-18)*size,w*size,h*size);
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
      P.step+=len*(khRideOf(CH)?.038:.051);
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
    const S=current(hero);S.stick=null;S.me.stamps=null;S.aim=null;S.route.length=0;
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
        if(hit&&!state.marks.some(m=>Math.abs(x-m.x)<m.w&&y>m.top&&y<m.bottom)){sfx('click');socCard(hit.i);return}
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
  function crowd(S,t,dt){
    const world=SAVE.soc;if(!world||!world.P)return;
    if(t>=S.sync){
      S.sync=t+4;
      const when=socNow(),all=socOnlineList(world,S.fac,when);
      S.people=S.people.filter(p=>world.P[p.i]&&socOnline(world,world.P[p.i],when));
      const count=FX.low?1:3;S.people.length=Math.min(count,S.people.length);
      const spawn=[[1230,657],[552,665],[S.lane.x+19,S.lane.base+12],[1029,621]];
      for(const member of all) {
        if(S.people.length>=count)break;
        if(S.people.some(p=>p.i===member.i))continue;
        const slot=spawn.find(([x,y])=>!S.people.some(a=>Math.abs(a.x-x)<60&&Math.abs(a.y-y)<35));
        if(!slot)break;
        const [x,y]=slot;
        S.people.push({role:'folk',i:member.i,x,y,speed:69+member.i%25,lv:socLv(world,member,when),stop:t+(member.i%22)*.19,dir:x>S.lane.x?-1:1,mv:0,step:0,seed:mkRng(76787+member.i*8363)});
      }
    }
    if(t>S.nextTalk&&S.people.length&&!FX.low){
      S.nextTalk=t+10+(Math.floor(t)%7);
      const m=S.people[Math.floor(t)%S.people.length], p=world.P[m.i];
      if(p)m.say={text:socFill(SOC_CITY_SAY[Math.floor(t*.75)%SOC_CITY_SAY.length],p,world),until:t+3}
    }
    for(const m of S.people){
      if(!m.goal&&m.stop<t){
        let dest=null;
        for(let j=0;j<8&&!dest;j++) {
          const lane=S.lane;
          const q=m.y<lane.base?{x:lane.x+40,y:lane.base+22}:
            Math.abs(m.x-lane.x)<100&&m.seed()<.3?{x:lane.x+4,y:lane.gate+32}:
            {x:368+1070*m.seed(),y:lane.base+26+(685-lane.base)*m.seed()};
          if(![...S.npcs,...S.people,S.me].some(a=>a!==m&&Math.abs(a.x-q.x)<90&&Math.abs(a.y-q.y)<52))dest=q;
        }
        m.goal=dest;m.stop=t+4+m.seed()*7;
      }
      if(!m.goal){m.mv=Math.max(m.mv-dt*7,0);continue}
      const x=m.goal.x-m.x,y=m.goal.y-m.y,d=Math.hypot(x,y*2.3),v=m.speed*dt;
      if(v>=d){m.goal=null;m.stop=t+4+4*m.seed();continue}
      m.x+=v*x/d; m.y+=v*y/d;
      if(Math.abs(x)>2)m.dir=x>0?1:-1;
      m.mv=Math.min(1,m.mv+dt*7);m.step+=v*.066;
    }
  }
  function floor(c,x,y,w,h,fill){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
  }
  function draw(c,S,r,t,V){
    const {w:W,h:H,z}=V, P=S.me,L=S.lane, east=S.fac==='star',time=SCREEN==='city',
      dt=time?Math.min(.09,FDT||.016):0, id=khRideOf(CH), k=r.k;
    if(time)crowd(S,t,dt);
    S.marks=[];S.frame=r;
    const [x0,y0]=project(r,P);
    const yP=hScale(P,r),pS=clamp(yP*(id?.88:1.13),id?.47:.6,id?1.35:1.72);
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
        c.save();c.strokeStyle='rgba(255,219,117,'+(.79+.16*Math.sin(t*2.8))+')';c.lineWidth=1.5;c.beginPath();c.ellipse(X,Y+1,(id?49:23)*pS,(id?11:7)*pS,0,0,TAU);c.stroke();c.restore();
        portrait(c,P,X,Y,pS,id,true,t);
        continue;
      }
      if(a.role==='folk'){
        const info=SAVE.soc.P[a.i]; if(!info)continue;
        const s=clamp(hScale(a,r)*.79,.22,1.24);
        const tile=socFolkSpr(info,a.lv,1.32), sc=s/1.32;
        const frame=a.mv>.5?1+(Math.floor(a.step*8/TAU)%8):0, img=tile.frames[frame]||socFolkBake(tile,frame);
        floor(c,X,Y+1,16*s,4*s,'#110d2180');
        c.save();c.translate(X,Y);c.scale(a.dir,1);c.drawImage(img,-tile.bx*sc,-tile.by*sc,tile.w*sc,tile.h*sc);c.restore();
        const ny=Y-tile.hh*sc-5;
        SOCU.folkHit.push({x0:(X-16*s)*z,x1:(X+16*s)*z,y0:(ny-6)*z,y1:(Y+4)*z,i:a.i});
        if(s>.6 && !FX.low && !S.route.length && !S.stick && (a.say?.until>t || CH.guild?.mem?.some(m=>m.i===a.i))){
          const mine=CH.guild?.mem?.some(m=>m.i===a.i), guild=socGuildOf(info);
          tags.push({X,Y,ny,n:info.n,mine,g:mine&&guild?'〈'+guild.n+'〉':'',say:a.say})
        }
        continue;
      }
      let size=clamp(hScale(a,r)*.87,.62,1.18), head=Y;
      if(a.look){
        head=Y-(FIG.height(a.look.B)+FIG.top(a.look))*FIG_K*size;
        floor(c,X,Y+1,18*size,5*size,'#100a2080');
        portrait(c,a,X,Y,size,null,false,t);
      }
      if(a.id==='dg')head=r.y+(east?321:345)*k;
      if(a.id==='gate')head=r.y+(east?287:269)*k;
      const near=S.near===a, gold=near||a.id==='dg'||a.id==='gate',ny=head-8-2*Math.cos(t*2+a.idx);
      S.marks.push({n:a,x:X,top:ny-18,bottom:Y+10,w:Math.max(27,k*(a.look?56:89))});
      if(a.id==='gate'||a.id==='dg'){bodies.push([X-32,ny-16,X+32,Y+6]);continue}
      if(!near&&a.id!=='shop'&&Math.abs(X-x0)>100)continue;
      if(X<30+SAFE.l/z||X>W-30-SAFE.r/z||ny<49||ny>H-51)continue;
      const label=a.title,clr=near?'#ffec95':gold?'#fff2c9':'#b9f4a3';
      c.save();c.font='600 12px '+FONT;c.textAlign='center';c.fillStyle=clr;c.lineWidth=3.7;c.strokeStyle='#120e1c';c.lineJoin='round';
      c.strokeText(label,X,ny);c.fillText(label,X,ny);
      c.restore();bodies.push([X-32,ny-16,X+32,Y+6]);
    }
    SOCU.folkHit.reverse();
    bodies.push([x0-(id?53:27)*pS,y0-(id?94:72)*pS,x0+(id?53:27)*pS,y0]);
    for(const q of tags.reverse()){
      const {X,Y,ny,n,mine,g,say}=q;
      const line=say&&say.until>t?say.text:n, f=line===n && g?1:0;
      const w=5.6*Math.max(line.length,f?g.length:0)+6;
      if(ny<60||ny>H-91||Math.abs(X-x0)<65 || X<w+SAFE.l/z||X>W-w-SAFE.r/z||bodies.some(([l,top,r,b])=>X+w>l&&X-w<r&&ny+4+f*12>top&&ny-14<b))continue;
      bodies.push([X-w,ny-16,X+w,ny+5+f*12]);
      txt(c,line,X,ny,'600 10px '+FONT,line!==n?'#ffde8f':mine?'#a9f4a2':'#fff5dd','center',2.6);
      if(f)txt(c,g,X,ny+11,'9px '+FONT,'#b5ec9e','center',2.5)
    }
    const d=S.stick;
    if(d?.move){
      const mag=Math.hypot(d.u,d.v),sc=34/Math.max(mag,34);
      c.save();floor(c,d.x,d.y,38,38,'#13162455');c.strokeStyle='#ecd19799';c.lineWidth=1.5;c.stroke();floor(c,d.x+d.u*sc,d.y+d.v*sc,14,14,'#f8d69d99');c.restore();
    }
    if(time&&S.welcome>t&&!S.near&&!S.locked) {
      c.save();c.globalAlpha=clamp(S.welcome-t,0,1);
      txt(c,'点地面行走   ·   按住拖动控制方向',W/2,H-64,'600 11px '+FONT,'#fff3c9','center',3);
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


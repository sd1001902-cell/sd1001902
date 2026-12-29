// 五张实景底图逐张解码。导航、小地图和战斗以同一美术坐标为基准。 
const DArt=(()=>{
 const images=new Map(),looks=new Map(),frames=new Map(),mobs=new Map(),faceCache=new Map();
 function preload(z){
    if(!images.has(z))images.set(z,new Image());
    const img=ChapterArt.background(images.get(z),'art/'+z+'.webp',true);
    return img.naturalWidth?img:ChapterArt.preview(z)||img
 }
 const labels=new Map();
 function bubble(c,s,x,y,size,color,align='center',stroke=true){
    const key=s+'|'+size+'|'+color+'|'+Number(stroke);
    if(typeof s==='string'&&s.length<30&&!/^[-+0-9].*(?:\/|[0-9])/.test(s)){
      let box=labels.get(key);
      if(!box){
        const f=size<=10?3:2;
        c.font='700 '+size+'px '+FONT;
        const w=Math.ceil(c.measureText(s).width)+6,h=Math.ceil(size*1.6+4);
        const pic=stamp(key,w*f,h*f,k=>{k.scale(f,f);textPaint(k,s,w/2,h/2,size,color,'center',stroke)});
        if(labels.size>=150)labels.delete(labels.keys().next().value);
        box={pic,w,h};labels.set(key,box)
      }
      c.drawImage(box.pic,x-(align==='left'?3:align==='right'?box.w-3:box.w/2),y-box.h/2,box.w,box.h);
      return
    }
    textPaint(c,s,x,y,size,color,align,stroke)
 }
 function textPaint(c,s,x,y,size,color,align,stroke){
    c.textAlign=align;c.textBaseline='middle';c.font='700 '+size+'px '+FONT;
    c.lineJoin='round';if(stroke){c.lineWidth=Math.max(1.4,size*.24);c.strokeStyle='#04151bf2';c.strokeText(s,x,y)}
    c.fillStyle=color;c.fillText(s,x,y)
 }
 function oval(c,x,y,r,h,fill,edge,w=1){
    c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill()}if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 function tag(c,x,y,s,hot=false){
   c.font='600 8px '+FONT;const w=c.measureText(s).width+12;
   c.fillStyle=hot?'#532409ed':'#0c2029d4';c.strokeStyle=hot?'#ffd267':'#edcf91ab';c.lineWidth=.65;c.beginPath();
   c.moveTo(x-w/2,y);c.lineTo(x-w/2+4,y-6.3);c.lineTo(x+w/2-4,y-6.3);c.lineTo(x+w/2,y);c.lineTo(x+w/2-4,y+6.3);c.lineTo(x-w/2+4,y+6.3);c.closePath();c.fill();c.stroke();
   bubble(c,s,x,y,8,hot?'#fff3a8':'#ffecc1','center',false);
 }
 function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function bar(c,x,y,w,h,val,color){rect(c,x-1,y-1,w+2,h+2,'#09161ad6');rect(c,x,y,w,h,'#251d19');rect(c,x,y,w*clamp(val),h,color)}
 function stamp(key,w,h,render){
    const e=document.createElement('canvas');e.width=w;e.height=h;
    const c=e.getContext('2d');c.save();render(c);c.restore();return e
 }
 function outfit(ch){
    if(ch.sex)return heroLook(ch);
    const sig=ch.id+'|'+Object.values(ch.eq).join('|');let a=looks.get(sig);
    if(!a){a=WEAR.look(ch.cls,ch.race,ch.fac,ch.eq,ch);if(looks.size>16)looks.clear();looks.set(sig,a)}return a
 }
 function face(ch){const look=outfit(ch);if(!faceCache.has(look)){if(faceCache.size>10)faceCache.clear();faceCache.set(look,stamp('',116,116,c=>paintLook(c.canvas,look,true)))}return faceCache.get(look)}
 // 用战斗里的关节姿势烘成透明小画布。重复的跑步和呼吸帧直接复用。
 const ids=new WeakMap();let ident=0;
 function human(c,x,y,L,o,scale=1){
   let n=ids.get(L);if(!n){n=++ident;ids.set(L,n)}
   const act=o.act||'',moving=o.mv>.1,phase=act?Math.floor((act==='cast'?o.cp:o.at)*10):moving?Math.floor((o.walk||0)*1.59)%10:Math.floor(o.t*2)%6;
   const key=n+'-'+act+'-'+(moving?1:0)+'-'+phase+'-'+(o.ride||'');
   let e=frames.get(key);
   if(!e){
    const ax=o.ride?136:102,ay=o.ride?160:135;
    e=stamp(key,ax*2,ay+39,k=>{
     const u=KH_FUSION.frame(L,43,36,false).s*3;
     const spec={...o,dir:1,s:u/FIG_K,noShadow:true,passive:false,walk:moving?phase*.628:0};
     if(o.ride)khDrawRider(k,ax,ay,L,{...spec,s:u},o.ride);else drawHuman(k,ax,ay,L,spec);
     LIGHTS.length=0
    });
    if(frames.size>106)frames.delete(frames.keys().next().value);
    frames.set(key,e)
   }
   oval(c,x,y+1,8.4*scale,2.65*scale,'#0d111455');
   c.save();c.translate(x,y);c.scale((o.dir||1)*scale/3,scale/3);c.drawImage(e,-e.width/2,39-e.height);c.restore()
 }
 function person(c,x,y,cls,race,face=1,moving=false,scale=1){
   const fac=FAC.star.races.includes(race)?'star':'seal',L=mkLook(cls||'warrior',race||'human',fac,0);
   human(c,x,y,L,{t:NOW,dir:face,mv:moving?1:0,walk:NOW*12},scale)
 }
 function monster(c,u,o){
    const m=u.mob,art=MOB[m]?.art||['dy','heju'],big=!!u.elite||MOB[m]?.elite,f=big?1.32:.87;
    const x=u.x,y=u.y;
    if(art[0]==='human'&&LOOK[art[1]]){human(c,x,y,LOOK[art[1]],o,f);return}
    oval(c,x,y+1,11*f,3.7*f,'#0c121e62');
    if(art[0]==='shard'){drawShard(c,x,y,{...o,s:.78*f,mother:m==='shardmom',idx:2});return}
    if(art[0]==='dy'){
      const frame=KH_BRUSH4&&khFrame4[art[1]],bb=frame?null:dySprite(art[1],m).bb;
      const k=Math.min(37/(frame?frame[0]:bb[2]),31/(frame?frame[1]:bb[3]))/DY_K;
      drawDy(c,x,y,art[1],{...o,s:k*f,variant:m});return
    }
    const book=khBestiary.find(m);
    if(book){
       if(!mobs.has(m))mobs.set(m,stamp(m,126,114,a=>khBestiary.portrait(a,book,126,114)));
       c.save();c.translate(x,y);c.scale(o.dir*f,f);c.drawImage(mobs.get(m),-21,-34+Math.sin(o.walk)*o.mv*1.2,42,38);c.restore();
    }else drawBeast(c,x,y,art[1],{...o,a:o.dir===1?0:3.14,s:f*.61})
 }
 function actor(c,u,d,f){
    if(u.villager&&d.friends){
      d.friends.draw(c,u,human,outfit,bubble,bar);
      if(d.zone==="pine"&&u.ally)PineView.wade(c,d,u);
      return
    }
    const x=u.x,y=u.y,me=u===d.p,sel=f.target?.id===u.id&&!me&&u.id!=null,t=d.t;
    const cast=me?f.cast:u.cast,atk=me?(u.attacking||f.attacking||0):u.attacking;
    const o={dir:u.face<0?-1:1,t,mv:u.moving?1:0,walk:me?d.anim:t*12,act:cast?'cast':atk>0?'atk':'',at:atk>0?clamp(.37-atk,0,.36):9,cp:cast?1-cast.t/(cast.dur||1):0};
    if(sel)oval(c,x,y,13,5.8,'#d2301436','#ff8359',1.05);
    if(me){
       o.ride=d.ride;
       oval(c,x,y+1,12,5.2,'#22ee9940','#142a2bd1',2.6);
       oval(c,x,y+1,12,5.2,null,'#87ffdc',1.3);
       if(f.dead)c.globalAlpha=.58;
       human(c,x,y,outfit(d.ch),o,d.zone==='pine'?PineLayout.personScale:1.12);c.globalAlpha=1;
       const top=y-(d.ride?45:d.zone==='pine'?36:39)+Math.sin(t*3)*1.2;
       c.beginPath();c.moveTo(x-4.2,top-4);c.lineTo(x,top);c.lineTo(x+4.2,top-4);c.strokeStyle='#12352e';c.lineWidth=3.7;c.stroke();c.strokeStyle='#95ffcd';c.lineWidth=2;c.stroke();
       if(u.hp<u.max*.997||f.battle)bar(c,x-12,y+6,24,1.9,u.hp/u.max,'#7df6b2')
    }else {
      if(u.mob)monster(c,u,o);
      else human(c,x,y,mkLook(u.cls||'warrior',u.race||'human',u.fac||'seal',0),o,.94);
      let yy=y-(u.elite?43:u.mob?29:33);
      const ally=!u.enemy&&u.cls,enemy=u.cls&&u.enemy;
      if(sel||u.hp<u.max||u.elite||u.story||u.cls)bar(c,x-12,yy,24,1.65,u.hp/u.max,ally?'#75e7ee':u.claim===d.ch.fac?'#f8c76d':'#ff6955');
      if(u.story||u.elite||sel||u.cls||dDist(d.p,u)<59){
         const name=(u.elite?'◆ ':'')+(u.cls?(u.fac==='star'?'逐 ':'封 '):'')+u.name;
         bubble(c,name,x,yy-5.8,7.2,ally?'#a3f3ef':enemy?'#ffada3':u.elite?'#ffce69':'#ffeed5')
      }
    }
 }
 // 景别只受玩家选择影响。掉帧降低像素比，不缩小人物。
 function camera(p,k,w,h,z='pine'){
    const m=DT.maps[z];
    const bound=(q,b,pad)=>clamp(q,Math.min(0,pad[0]),b+Math.max(0,pad[1]));
    return {k,z,x:bound(p.x-w*.5/k,m.w-w/k,[p.x-140/k,p.x-m.w+140/k]),
      y:bound(p.y-h*.56/k,m.h-h/k,[p.y-130/k,p.y-m.h+110/k])}
 }
 function scene(c,d,f,s,width,height){
    if(d.cam.z!==d.zone)d.cam=camera(d.p,d.cam.k,width,height,d.zone);
    const p=d.p,z=d.zone,cam=d.cam,k=cam.k,t=d.t,W=width/k,H=height/k,a=preload(z);
    const left=cam.x,top=cam.y,m=DT.maps[z];
    if(!a.naturalWidth){rect(c,0,0,width,height,'#0e2028');bubble(c,'正在前往'+DZONE[z][0],width/2,height/2,19,'#f8d68f');return}
    // 边界附近预留操作空间，补边只作虚化延伸，不增加可走区域。
    const detailed=typeof PineView!=='undefined'&&PineView.ready(z);
    const sx=a.naturalWidth/m.w,sy=a.naturalHeight/m.h;
    if(!detailed&&(left<0||top<0||left+W>m.w||top+H>m.h)){
      rect(c,0,0,width,height,'#10242b');c.save();c.globalAlpha=.42;
      if(top<0)c.drawImage(a,left*sx,0,W*sx,3,0,0,width,1-top*k);
      if(top+H>m.h)c.drawImage(a,left*sx,a.naturalHeight-3,W*sx,3,0,(m.h-top)*k-1,width,(top+H-m.h)*k+1);
      if(left<0)c.drawImage(a,0,top*sy,3,H*sy,0,0,1-left*k,height);
      if(left+W>m.w)c.drawImage(a,a.naturalWidth-3,top*sy,3,H*sy,(m.w-left)*k-1,0,(left+W-m.w)*k+1,height);
      c.restore()
    }
    if(!detailed)c.drawImage(a,left*sx,top*sy,W*sx,H*sy,0,0,width,height);
    c.save();c.scale(k,k);c.translate(-left,-top);
    if(detailed){
      PineView.land(c,left,top,W,H);PineView.runWater(c,d,left,top,W,H);
      PineView.objects(c,d,f,left,top,W,H)
    }
    const on=(u,pad=40)=>u.x>=left-pad&&u.y>=top-pad&&u.x<left+W+pad&&u.y<top+H+pad;
    if(!d.weak&&z!=='waste'){
      for(let i=0;i<34;i++){
        const xx=(i*357.21+t*5)%m.w,yy=(269.41*i+t*7)%m.h;
        if(on({x:xx,y:yy}))oval(c,xx+Math.sin(t+i)*6,yy,1.5,.82,z==='peach'?'#ffb2d4e5':'#fff8bfa6')
      }
    }
    const aim=dGoal(d,s?.zone,s?.at);
    if(d.trip&&d.roadIdx<d.road.length){
      c.beginPath();c.moveTo(p.x,p.y);
      for(let i=d.roadIdx;i<d.road.length;i++)c.lineTo(d.road[i].x,d.road[i].y);
      c.setLineDash([2,5]);c.lineDashOffset=-t*20;c.strokeStyle='#532d08ad';c.lineWidth=2.7;c.stroke();c.strokeStyle='#ffed88';c.lineWidth=1.55;c.stroke();c.setLineDash([])
    }
    if(aim&&on(aim)&&!f.battle)oval(c,aim.x,aim.y,9+Math.sin(t*4),4.5,'#fbce5a38','#fff39f',1);
    for(const [key,a] of Object.entries(DT.maps[z].points)){
      if(!on(a)||f.battle||dDist(a,p)<31||dDist(a,aim)<15)continue;
      const exit=/^to[A-Z]/.test(key);
      if(exit||dDist(a,p)<145)tag(c,a.x,a.y-22,a.n,exit)
    }
    LIGHTS.length=0;
    if(detailed&&d.events){c.save();d.events.draw(c);c.restore()}
    c.save();d.story.draw(c);c.restore();
    c.save();d.fight.draw(c);c.restore();
    // 人群靠拢时优先露出玩家，头顶箭头与脚下光圈不受前景遮挡。
    for(const u of f.units.filter(x=>on(x,56)).sort((a,b)=>a.y-b.y))actor(c,u,d,f);
    actor(c,p,d,f);
    if(detailed)PineView.wade(c,d,p);
    LIGHTS.length=0;
    if(aim&&!f.battle){
       const dist=dDist(p,aim);
       if(dist>31){
        const vx=aim.x-p.x,vy=aim.y-p.y;
        const r=Math.min(1,(W*.24)/Math.max(1,Math.abs(vx)),(H*.24)/Math.max(1,Math.abs(vy)));
        const ax=p.x+r*vx,ay=p.y+r*vy;
        if(r<1){
          c.save();c.translate(ax,ay);c.rotate(Math.atan2(vy,vx));c.fillStyle='#ffdf77';c.strokeStyle='#613812';c.lineWidth=1.2;c.beginPath();c.moveTo(6,0);c.lineTo(-6,5);c.lineTo(-3,0);c.lineTo(-6,-5);c.closePath();c.fill();c.stroke();c.restore()
        }else if(!d.trip){bubble(c,'◆',aim.x,aim.y-15+Math.sin(t*3.5)*1.5,10,'#ffdc62')}
       }
    }
    d.fxs=d.fxs.filter(a=>t-a.t<.96);
    d.fxs.forEach((a,i)=>{const age=t-a.t;c.globalAlpha=clamp(3.4-age*3.5);bubble(c,a.text,a.x+Math.sin(i*8)*9,a.y-17-age*25-5*(i%3),8,a.color)});
    c.restore()
 }
 return {scene,camera,preload,person,bubble,rect,oval,bar,face,outfit}
})();

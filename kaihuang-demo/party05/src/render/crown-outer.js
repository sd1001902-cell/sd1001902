// 永夜外城。只观察战斗事件，不取战斗随机数，也不往存档、怪物或技能对象写状态。
const CrownOutskirts=(()=>{
  const {cos,sin,abs,max,min,atan2}=Math;
  const views=new WeakMap(),GARGOYLE='nt_gargoyle',TWIN='nt_twin',WOLF='nt_wolf';
  const step=x=>clamp(x,0,1),smooth=x=>(x=step(x),x*x*(3-2*x));
  function state(g){
    let s=views.get(g);
    if(!s||g.t<s.last){s={holes:[],last:g.t};views.set(g,s)}
    s.last=g.t;
    return s;
  }
  function poly(c,xy,fill,line,width=1){
    c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
  }
  function oval(c,x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
  }
  function fog(c,x,y,w,h,col,a){
    c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=a;
    const gr=c.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,col);gr.addColorStop(1,col+'00');
    c.fillStyle=gr;c.fillRect(-1,-1,2,2);c.restore()
  }
  function chip(c,x,y,r,a){
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r/KY);
    poly(c,[-1,-.3,-.25,-.91,.93,-.55,.64,.5,-.24,.86],'#4d4c5b','#201e2b',.11);
    poly(c,[-1,-.3,-.25,-.91,.93,-.55,.17,-.1],'#9992a1');
    poly(c,[.17,-.1,.93,-.55,.64,.5,-.24,.86],'#35354a');
    c.restore()
  }
  // 起跳、命中、坠崖共用抛物线。边缘碎石越过栏杆后加速下坠，隐入云层。
  function burst(c,x,y,t,fall,size=1){
    if(t<0||t>1.5)return;
    c.save();c.translate(x,y);c.scale(size,size);
    const n=FX.low?7:16;
    for(let i=0;i<n;i++){
      const f=t*(1+(i%6)*.1),a=i*2.4;
      if(f>=1.4)continue;
      const dx=cos(a)*(20+f*134),dy=sin(a)*(20+78*f),
            up=f*(f*(fall?458:275)-(120+i%4*40));
      c.save();c.globalAlpha*=step((1.4-f)*3);
      // 北面断口下的碎石很快被近侧桥面遮挡。
      if(fall&&y<0)c.globalAlpha*=step((-dy-up+32)/60);
      chip(c,dx,dy+(fall?up:min(0,up)),(4+i%5*2)*(fall?1-.5*f:1),a+f*5);c.restore()
    }
    fog(c,0,-t*55,134+80*t,95+60*t,'#e5d5ba',.52*step(1-t));
    c.restore()
  }
  // 裂纹推进到桥面中部即停；崩落区域只能在可行走甲板以外。
  function fissure(c,x,y,dir,seed,k){
    c.save();c.translate(x,y);c.scale(1,-dir);
    const path=[0,0];
    for(let i=0;i<k*10;i++){
      const h=min(1,k*10-i),a=path.at(-2),b=path.at(-1);
      const u=a+h*(sin(i*5+seed)*41+cos(seed)*12),v=b+h*(22+i%3*7);
      path.push(u,v);
      if(i%3===2)poly(c,[u,v,u+22,v+13,u+19,v+27,u+45,v+36],null,'#1c1728bb',2);
    }
    c.translate(1,3);poly(c,path,null,'#fae5c57a',5);c.translate(-1,-3);
    poly(c,path,null,'#171528ed',6);poly(c,path,null,'#342734',2);
    c.restore()
  }
  // 用同一座桥的断口替换被击中的栏段，保留原画的断面、光照和透视。
  function railing(c,g,x,y,t){
    const img=khVistaPic(g,'span01'),top=y<0;
    const u=top?222:211,v=top?64:224,w=top?87:48,h=top?77:56;
    if(img){
      c.save();c.translate(x,y);
      c.globalAlpha*=smooth(t*4.5);
      const outline=top?[-93,9,-78,-40,-90,-107,-76,-140,-87,-211,-68,-312,-2,-376,47,-309,
        67,-220,84,-198,76,-105,98,-70,84,4,21,-9,-38,10]:
        [-75,-13,-32,-19,-6,-2,38,-20,86,-24,89,32,81,97,70,135,42,175,-45,154,-76,104,-91,45];
      poly(c,outline);c.closePath();c.clip();
      c.drawImage(img,img.naturalWidth*u/780,img.naturalHeight*v/386,img.naturalWidth*w/780,
        img.naturalHeight*h/386,-102,v*2640/386-1240-y,204,h*2640/386);
      c.restore()
    }
    burst(c,x,y,t,true);fissure(c,x,y,Math.sign(y),x,step(t*4)*.45)
  }
  const rail=[[-444,-355],[-90,363],[-56,-355],[419,363],[-531,363],[421,-355]];
  function bridge(c,g,z,s,f){
    const n=g.night?.type===GARGOYLE?g.night:null,t=g.t;
    if(n&&s.bridge!==n){s.bridge=n;s.holes=[];s.brokenAt=null;s.win=0;s.impact=null;s.hit=null}
    if(n){
      const b=g.byId[n.b],q=g.byId[n.twin],j=n.cast;
      if(b&&q){
        s.exit={x:b.x-z.x,y:b.y-z.y,u:q.x-z.x,v:q.y-z.y};
        if(j?.kind==='stone')s.impact={x:b.x-z.x,y:b.y-z.y,dx:j.dx||0,dy:j.dy||0}
      }
      if(n.won>s.win){
        s.win=n.won;
        const point=s.impact||n.debris?.at(-1);
        const x=s.impact?.x??((point?.x??z.x)-z.x),y=s.impact?.y??((point?.y??z.y)-z.y);
        const hit={t:n.success,x,y};s.hit=hit;
        let score=Infinity,index=-1;
        rail.forEach(([u,v],i)=>{
          const d=Math.hypot(u-x-(point?.dx||0)*380,v-y-(point?.dy||0)*380);
          if(!s.holes[i]&&d<score){score=d;index=i}
        });
        if(index>=0)s.holes[index]=hit;
      }
      if((n.half||n.stage===2)&&s.brokenAt==null)s.brokenAt=t
    }else if(!f.gargoyle){s.holes=[];s.brokenAt=null;s.exit=null;s.hit=null}
    const since=t-(g.ntCross??-100);
    for(const dir of [-1,1]){
      for(let i=0;i<(FX.low?2:4);i++){
        const x=((t*(15+i*3)+i*456+250)%2160)-1080;
        fog(c,x,dir*(555+52*sin(i+t*.24)),363,195,'#a5c5ef',.20)
      }
      if(s.brokenAt!=null){
        const age=t-s.brokenAt;
        fissure(c,-dir*42,358*dir,dir,3*dir,step(age*1.9));
        fissure(c,dir*300,354*dir,dir,dir-2,step(age-.32)*.77)
      }
    }
    rail.forEach(([x,y],i)=>{
      const hit=s.holes[i],half=i>=4&&s.brokenAt!=null;
      const at=hit&&half?min(hit.t,s.brokenAt):hit?.t??s.brokenAt;
      if(hit||half)railing(c,g,x,y,t-at)
    });
    if(s.hit){
      const a=t-s.hit.t;burst(c,s.hit.x,s.hit.y,a,false,1.3);
      if(a<.36)rqGlow(c,s.hit.x,s.hit.y,180,'#ffbf79',step(1-a*3));
    }
    if(n){
      for(const [id,offset] of [[n.b,.66],[n.twin,.96]]){
        const u=g.byId[id];if(u)burst(c,u.x-z.x,u.y-z.y,t-n.t0-offset,false,.73)
      }
    }
    if(f.gargoyle&&s.exit&&since>=0&&since<2){
      const {x,y,u,v}=s.exit;
      burst(c,x,y,since,false,1.45);
      const a=step(since/1.26),side=v<0?-1:1;
      const fx=u+96*a,fy=lerp(v,side*430,smooth(a*1.55))-sin(PI*a)*148+170*a*a;
      c.save();c.translate(fx,fy);c.scale(1-a*.65,(1-a*.65)/KY);
      c.rotate(a*3.7);c.globalAlpha*=step((1-a)*3);
      ntDrawMonster(c,0,0,TWIN,{s:1,t,actor:{ntPose:'down'}});c.restore();
      burst(c,u+64,side*415,since-.74,true)
    }
    // 门闩随首领死亡升起，给后方进城的车队让道。
    const lift=f.gargoyle?smooth(since/1.65):0;
    if(lift<1){
      c.save();c.globalAlpha*=step(3-lift*3);c.translate(z.w/2-40,-lift*430);
      for(const d of [-1,1]){
        c.beginPath();c.moveTo(-9*d,-390);c.quadraticCurveTo(30*d,20,9*d,390);
        c.strokeStyle='#211b27';c.lineWidth=11;c.stroke();c.strokeStyle='#a38962';c.lineWidth=4;
        c.setLineDash([9,5]);c.stroke();c.setLineDash([])
      }
      poly(c,[-19,-12,0,-48,19,-12,17,18,0,42,-17,18],'#423643','#c39853',4);
      rqGlow(c,0,0,64,'#fc8b46',.6);c.restore()
    }
  }
  // 溪道中心线逐段对应底图。动态反光与足下涟漪使用同一条线，避免在旱地溅水。
  const brook=[[-433,593],[-327,463],[-284,450],[-246,274],[-185,182],[-145,159],
    [-99,52],[-33,-22],[73,-55],[158,-143],[254,-256],[319,-292],[404,-536],
    [494,-638],[615,-694],[719,-779],[900,-724]];
  function stream(y){
    for(let i=1;i<brook.length;i++){
      const [y1,x1]=brook[i-1],[y2,x2]=brook[i];
      if(y>=y1&&y<=y2)return lerp(x1,x2,(y-y1)/(y2-y1))
    }
    return Infinity
  }
  function water(c,t){
    c.save();c.lineCap='round';
    for(let i=0;i<(FX.low?15:42);i++){
      const p=(t*.079+i*.618)%1;
      const y=lerp(-403,754,p),x=stream(y)+sin(i*5.54)*24;
      c.globalAlpha=sin(p*PI)*(.28+.14*cos(i+t*4));
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+11,y+6*sin(t*3+i),x+21+6*cos(i),y-1);
      c.lineWidth=i%5?1.5:3;c.strokeStyle='#b2f9ff';c.stroke()
    }
    c.restore()
  }
  function splash(c,x,y,k,large){
    if(k<0||k>=1)return;
    c.save();c.translate(x,y);
    const r=(large?119:47)*(.15+k);c.globalAlpha*=1-k;
    c.beginPath();c.ellipse(0,0,r,.65*r,0,0,TAU);c.strokeStyle='#c2f5ff';c.lineWidth=large?3:1.6;c.stroke();
    for(let i=0;i<(large?15:5);i++){
      const v=sin(i*3.5),h=(large?135:48)*k*(1-k)*(2+i%3);
      oval(c,cos(i*3.5)*r,v*r*.65-h,large?3.2:1.8,large?6:3.5,'#d0f8ff')
    }
    c.restore()
  }
  const eyes=[[-526,273],[399,-291],[365,319],[-339,-190],[545,-12],[-336,372],[32,-336],[133,394]];
  function hunt(c,g,z,s,f){
    const n=g.night?.type===WOLF?g.night:null,t=g.t;
    if(n!==s.hunt){s.hunt=n;s.darkAt=null;s.jump=null;s.prev=null;s.track=new Map()}
    if(n?.stage===2&&s.darkAt==null)s.darkAt=t;
    const dark=s.darkAt==null?0:smooth((t-s.darkAt)/2);
    if(dark){
      const grad=c.createRadialGradient(0,0,136,0,0,762);
      grad.addColorStop(0,'#140b3019');grad.addColorStop(.68,'#120b38a9');grad.addColorStop(1,'#140b3000');
      c.save();c.globalAlpha*=dark;c.fillStyle=grad;c.fillRect(-770,-770,1540,1540);c.restore()
    }
    if(!f.wolf&&!FX.low)rqGlow(c,-117,77,420,'#88bcf7',.2*(1-dark),1.4);
    if(!FX.low){
      rqGlow(c,-676,-337,152,'#fc8522',.44+.095*sin(t*13),1.5);
      for(let i=0;i<7;i++){
        const p=(.53*t+.46*i)%1;
        c.save();c.globalAlpha*=1-p;oval(c,-676+sin(3*p+i)*34,-333-p*157,2,4,'#fed478');c.restore()
      }
    }
    water(c,t);
    if(n){
      const b=g.byId[n.b],j=n.cast;
      if(!s.track)s.track=new Map();
      for(const id of n.pack){
        if(!s.track.has(id)&&g.byId[id]){
          const u=g.byId[id],a=atan2(u.y-z.y,u.x-z.x);
          s.track.set(id,{t,x:z.x+430*cos(a),y:z.y+389*sin(a)})
        }
      }
      if(b){
        if(s.prev&&Math.hypot(b.x-s.prev.x,b.y-s.prev.y)>70)s.jump={t,x:b.x-z.x,y:b.y-z.y};
        s.prev={x:b.x,y:b.y};
        if(s.jump){
          const h=s.jump;if(abs(h.x-stream(h.y))<100)splash(c,h.x,h.y,(t-h.t)*1.3,true)
        }
      }
      // 猎索两端接到原本的桩。滑轮和绳结贴地，序号、判定线和箭头仍由技能层绘制。
      if(j?.kind==='wolf'){
        for(const d of j.gates){
          for(const sign of [-1,1]){
            const x=d.x-z.x-sign*63*d.dy,y=d.y-z.y+sign*63*d.dx;
            c.save();c.translate(x,y);c.rotate(atan2(d.dy,d.dx));
            oval(c,0,0,23,16,'#17112680');
            for(const h of [-1,1]){
              const u=h*21,v=sign*26;
              poly(c,[0,0,u,v],null,'#21191d',5);poly(c,[0,0,u,v],null,d.sprung?'#798276':'#c1945b',2);
              oval(c,u,v,5,5,'#352333');oval(c,u,v-1,3,3,'#bf966f')
            }
            c.restore()
          }
        }
      }
    }
    for(const u of g.units){
      if(!u.alive||!u.moving)continue;
      const x=u.x-z.x,y=u.y-z.y;
      if(abs(x-stream(y))<48)splash(c,x,y,(t*2+u.id*.371)%1,u.mob===WOLF)
    }
    if(!f.wolf){
      eyes.forEach(([x,y],i)=>{
        const q=n?t-n.t0:0;
        const k=n?step((q-i*.087)*3):.22;
        if(k===0)return;
        c.save();c.globalAlpha*=k*(.83+.15*sin(t*3+i));
        fog(c,x,y,46,32,'#0b0c29',.92);
        const blink=step(abs(sin(t*.86+i*9))*14),col=dark>.55?'#ffb085':'#fff3a9';
        for(const d of [-1,1]){
          c.save();c.translate(d*8+x,y);c.rotate(-d*.65);
          if(!FX.low)rqGlow(c,0,0,12,col,.53*blink,1.3);
          oval(c,0,0,4.8,2.7*blink,col);c.restore()
        }
        c.restore()
      })
    }
  }
  function market(c,g){
    // 灯芯及水柱按原画 780 × 386 的采样位置定位，和背景一起上移到喷泉实体。
    const t=g.t;c.save();c.translate(0,-142);
    const lamps=[[110,188],[180,71],[204,71],[299,109],[349,59],[378,57],[413,79],[517,80],[675,95],[702,216],[749,236]];
    for(let i=0;i<lamps.length;i++){
      const [px,py]=lamps[i],x=(px-390)*2.5,y=(py-193)*4.975;
      rqGlow(c,x,y,63,'#ff9129',.46+.09*sin(t*3+i)+.05*sin(t*11+i*3.3),1.6);
      if(FX.low)continue;
      const p=(t*.39+i*.754)%1;
      c.save();c.globalAlpha*=sin(PI*p)*.78;
      oval(c,x+12*sin(5*p+i),y-93*p,1.9,3,'#ffdb86');c.restore()
    }
    for(const d of [-1,1]){
      const x=d===1?79:-72;
      rqGlow(c,x,57,48,'#79d2ff',.32+.09*cos(3*t+d));
      for(let i=0;i<4;i++){
        const p=(t*1.1+i*.25)%1;
        c.save();c.globalAlpha*=.7*(1-p);c.strokeStyle='#caf7ff';c.lineWidth=2;
        c.beginPath();c.ellipse(x,57,10+p*23,9+p*14,0,0,TAU);c.stroke();c.restore();
        const k=(t*2+i*.25)%1;
        oval(c,x-d*(1-k)*8,-33+90*k*k,1.6,3.2,'#d4ffffbb')
      }
    }
    c.restore()
  }
  // 借用雕像底座、山石画幅，脚底锚点与起跳位置共用。开怪后只留下空座。
  const perch={
    nt_gargoyle:{x:-382,y:-91,dir:1,delay:.14,dur:.52},
    nt_twin:{x:313,y:-112,dir:-1,delay:.38,dur:.58},
    nt_wolf:{x:310,y:-119,dir:-1,delay:.24,dur:.51}
  };
  function stand(c,g,id){
    const p=perch[id],wolf=id===WOLF;
    c.save();c.translate(p.x,p.y);c.scale(.88,.88);
    if(wolf){
      oval(c,0,96,151,58,'#1011247d');
      rqShaftSprite(c,g,8,-154,-67,308,253)
    }else{
      const img=khVistaPic(g,'props');
      if(img){
        const sw=img.naturalWidth/4,sh=img.naturalHeight/3;
        oval(c,0,125,83,31,'#1918268d');
        c.drawImage(img,sw*1.236,sh*.584,sw*.546,sh*.4,-87,-12,174,160)
      }
    }
    c.restore()
  }
  function character(c,g,id,u,x,y,z,t,k,wind,dir){
    const wolf=id===WOLF,scale=z*(.91+.09*smooth(k))*(u?khBossSize(u)*(u.def.art[2]||1):1);
    c.save();c.translate(x,y);
    c.scale(scale*(1+wind*.03),scale*(1-wind*.055));
    if(wolf)c.rotate(wind*.1);
    ntDrawMonster(c,0,0,id,{s:1,t,dir,actor:{ntPose:k>0?'dive':wolf?'':'stone'},act:wind&&wolf?'atk':'',at:.24});
    if(!wolf&&wind){
      for(const off of [-7,17]){
        rqGlow(c,off*dir*1.5,-114,23,id===GARGOYLE?'#78ffce':'#f7abff',wind*.9)
      }
    }
    c.restore()
  }
  function idle(c,g,z,id){
    const wolf=id===WOLF,p=perch[id];
    const active=wolf?g.night?.type===WOLF:g.night?.type===GARGOYLE;
    const done=wolf?g.ntLife?.flags.wolf:g.ntLife?.flags.gargoyle;
    if(!wolf&&(active||done)){
      const elapsed=done?10:g.t-g.night.t0-p.delay;
      const k=smooth(elapsed/.35);
      if(k<1){
        c.save();c.translate(0,(p.y+117)*k*.82);c.scale(1,1-k*.82);
        c.globalAlpha*=1-k;stand(c,g,id);c.restore()
      }
      burst(c,p.x,p.y+78,elapsed,false,.65);
      for(let i=0;i<6;i++)chip(c,p.x+53*cos(i*3.4),p.y+109+sin(i*4)*24,5+i,i*.7)
    }else{
      c.save();
      // 森林石台在背后淡出，让走进树林的角色仍能看清脚下。
      if(wolf&&active&&g.t-g.night.t0>1){
        let a=1;
        for(const u of g.units)if(u.alive)a=min(a,step((Math.hypot(u.x-z.x-p.x,u.y-z.y-p.y-65)-40)/135));
        c.globalAlpha*=.28+.72*a
      }
      stand(c,g,id);c.restore()
    }
    if(active||done)return;
    const near=step(1-Math.hypot(g.player.x-z.x,g.player.y-z.y)/595);
    c.save();c.translate(p.x,p.y);c.scale(1,1/KY);
    character(c,g,id,null,0,0,1,wolf?g.t:0,0,wolf?0:near,p.dir);c.restore()
  }
  function shadow(g,u){
    if(!u.alive)return false;
    if(u.mob==='nt_whelp'&&g.night?.type===WOLF){
      const pup=views.get(g)?.track?.get(u.id);return !!pup&&g.t-pup.t<.58
    }
    const p=perch[u.mob];
    return !!p&&(g.night?.type!==(u.mob===WOLF?WOLF:GARGOYLE)||g.t-g.night.t0<p.delay+p.dur)
  }
  function entry(c,g,u,al,t){
    const id=u.mob;
    if(id!=='nt_whelp'&&!perch[id])return false;
    const s=state(g),pup=id==='nt_whelp'&&g.night?.type===WOLF&&s.track?.get(u.id);
    if(!pup&&!perch[id])return false;
    const wolf=id===WOLF||pup,active=g.night?.type===(wolf?WOLF:GARGOYLE);
    if(!active)return !u.alive&&!wolf?!!s.exit:!!u.alive;
    if(!u.alive)return false;
    const p=pup?{x:pup.x,y:pup.y,delay:0,dur:.58}:perch[id];
    const age=g.t-(pup?pup.t:g.night.t0),k=step((age-p.delay)/p.dur);
    if(k>=1)return false;
    const arena=g.byId[g.night.b]?.arena;
    if(!arena)return false;
    const x=lerp(pup?p.x:arena.x+p.x,lerp(u.px,u.x,al),smooth(k));
    const y=lerp(pup?p.y:arena.y+p.y,lerp(u.py,u.y,al),smooth(k));
    const [X,Y]=W2S(x,y),lift=sin(k*PI)*(pup?20:wolf?62:83);
    const dir=pup?(u.x>x?1:-1):k<.65?p.dir:cos(u.face)>=0?1:-1;
    if(pup){
      ntDrawMonster(c,X,Y-lift*VIEW.z,id,{s:VIEW.z,dir,t,mv:1});
    }else{
      const wind=k>0?0:step(age/p.delay);
      character(c,g,id,u,X,Y-lift*VIEW.z,VIEW.z,t,k,wind,dir);
    }
    return true
  }
  function draw(c,g,z,x0,y0,x1,y1){
    if(z.id<2||z.id>4)return;
    const s=state(g),f=g.ntLife?.flags||{};
    c.save();c.translate(z.x,z.y);
    if(z.id===2){
      bridge(c,g,z,s,f);idle(c,g,z,GARGOYLE);idle(c,g,z,TWIN)
    }else if(z.id===3){
      hunt(c,g,z,s,f);idle(c,g,z,WOLF)
    }else if(z.id===4)market(c,g);
    c.restore()
  }
  function front(c,g){
    if(FX.low||g.district>4||g.rideQuest)return;
    const t=g.t,bridge=g.district===2;
    c.save();
    for(let i=0;i<13;i++){
      const p=(t*(.089+.004*(i%5))+i*.618)%1;
      const x=LW*((.371*i+p*.21)%1),y=LH*(.98-p*.97)+sin(i+4*t)*9;
      if(y>LH*.74||y<LH*.06||x<LW*.1||x>LW*.88)continue;
      c.save();c.translate(x,y);c.rotate(t*.76+i);
      c.globalAlpha*=.45*sin(PI*p);
      oval(c,0,0,bridge?6:3.7,1.35,bridge?'#cee9fc':'#f8c578');c.restore()
    }
    c.restore()
  }
  return {draw,entry,front,shadow}
})();
function crownOuter(c,g,z,x0,y0,x1,y1){CrownOutskirts.draw(c,g,z,x0,y0,x1,y1)}
function crownOuterEntry(c,g,u,al,t){return CrownOutskirts.entry(c,g,u,al,t)}
function crownOuterFront(c,g){CrownOutskirts.front(c,g)}
function crownOuterShadow(g,u){return CrownOutskirts.shadow(g,u)}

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
      // 营地移到北沿的林间，余烬跟随篝火，不在空地上单独发亮。
      rqGlow(c,-600,-1010,152,'#fc8522',.44+.095*sin(t*13),1.5);
      for(let i=0;i<7;i++){
        const p=(.53*t+.46*i)%1;
        c.save();c.globalAlpha*=1-p;oval(c,-600+sin(3*p+i)*34,-1010-p*157,2,4,'#fed478');c.restore()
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
    const img=khVistaPic(g,'market01');
    if(!img)return;
    // 池沿以实际岛心和半径为准。池后的队员经过时让出立柱，水面和底座不消失。
    const t=g.t,p=g.map.islands.find(a=>a.reg===1&&a.prop==null);
    if(!p)return;
    c.save();c.translate(p.x+875,p.y-960);
    const a=Math.max(.48,ntStreetAlpha(g,{x:p.x,y:p.y-p.r*.58},45,172));
    c.fillStyle='#080c1c80';c.beginPath();c.ellipse(4,10,p.r*1.04,p.r,0,0,TAU);c.fill();
    const piece=(top,points)=>{
      c.save();c.scale(p.r/70,p.r/39);c.translate(-321,-171);
      c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.clip();
      if(top)c.globalAlpha*=a;
      c.drawImage(img,0,0,640,317);c.restore()
    };
    piece(false,[[244,185],[249,162],[262,149],[276,139],[286,144],[309,138],[337,138],[359,144],[370,139],[378,152],[396,164],[394,193],[369,204],[331,212],[287,207],[264,200]]);
    piece(true,CROWN_JET);
    for(const d of [-1,1]){
      const x=d===1?67:-64;
      rqGlow(c,x,0,48,'#79d2ff',.32+.09*cos(3*t+d));
      c.save();c.translate(0,-57);
      for(let i=0;i<4;i++){
        const p=(t*1.1+i*.25)%1;
        c.save();c.globalAlpha*=.7*(1-p);c.strokeStyle='#caf7ff';c.lineWidth=2;
        c.beginPath();c.ellipse(x,57,10+p*23,9+p*14,0,0,TAU);c.stroke();c.restore();
        const k=(t*2+i*.25)%1;
        oval(c,x-d*(1-k)*8,-33+90*k*k,1.6,3.2,'#d4ffffbb')
      }
      c.restore()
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
  // 桥口以岸线为零，横向朝桥心，纵向与世界同向。按 ntSpan 反求扇形坡肩，
  // 砌体全在不可走的外侧，两侧引道由大石逐行咬合到桥面的小青砖。
  const landings=new WeakMap(),back=259,span=607;
  function abutment(img,d,east,meadow){
    const cv=mkCv(span,1920*KY),c=cv.getContext('2d'),rng=mkRng(east?6098:6091);
    c.scale(1,KY);c.translate(back,960);c.lineJoin='round';
    const slope=(ntSpan(d,d.x0)-d.half)/d.ramp;
    const lip=v=>d.ramp-(v-d.half)/slope;
    const pick=(a,b)=>a+Math.floor(rng()*b);
    const image=(x,y,w,h,u,v,a,b)=>c.drawImage(img,x*img.naturalWidth/1774,y*img.naturalHeight/887,
      w*img.naturalWidth/1774,h*img.naturalHeight/887,u,v,a,b);
    // 主桥中段青砖以原排距和原位置接到岸坡。只取实心路面，桥洞和栏杆不能混进脚下。
    const dy=2640/887,pitch=11*dy,dx=1950/1774;
    const shore=y=>east?-11+17*sin(y*.016)+12*sin(y*.025)-83*Math.exp(-((y+19)**2)/42700):
      -58+Math.min(148,y*y*.00039);
    const edges=[];
    c.save();c.beginPath();
    for(let i=-31;i<=30;i++){
      const y=(424+i*11)*dy-1240;
      const l=shore(y)+pick(-15,33);
      const tip=max(l+4,abs(y)>d.half?lip(abs(y))+18:d.ramp+6);
      edges.push([l,y,tip]);
      c.lineTo(l,y);c.lineTo(l,y+pitch)
    }
    for(let i=edges.length-1;i>=0;i--){
      const [l,y,tip]=edges[i];
      c.lineTo(tip,y+pitch);c.lineTo(tip,y)
    }
    c.closePath();c.clip();
    c.fillStyle='#212637';c.fillRect(-back,-960,span,1920);
    // 东桥口坐标反转，仍按原砖序绘制。出原图后另起一段，不能整排突然跳到别处取样。
    if(east)c.scale(-1,1);
    for(let j=-3;j<=3;j++){
      const sy=j?392:320,rows=j?87:204;
      const y=(j<0?320+j*87:j>0?524+(j-1)*87:320)*dy-1240;
      image(0,sy,1774,rows,east?-1850:-100,y,1950,rows*dy+.32);
      if(east)image(848,sy,165,rows,100,y,165*dx,rows*dy+.32);
      else image(848,sy,76,rows,-182,y,76*dx,rows*dy+.32)
    }
    c.fillStyle='#12193024';c.fillRect(-span,-960,2*span,1920);c.restore();
    const rock=(x,y,r)=>{
      c.save();c.translate(x,y);c.scale(r,r);c.rotate((rng()-.5)*1.1);
      poly(c,[-1,.16,-.71,-.45,.12,-.86,.98,.13,.5,.6,-.3,.75],'#151a22bf');
      poly(c,[-1,.03,-.78,-.59,.24,-1,.75,-.42,.34,.25,-.5,.23],east?'#545449':'#555f6e');
      poly(c,[-1,.03,-.77,-.58,.27,-.91,-.4,-.41],'#b5ac8c9c');c.restore()
    };
    function tuft(x,y){
      c.save();c.translate(x,y);
      const k=.56+rng()*.49;c.scale(rng()>.25?k:-k,k);
      poly(c,[-17,4,-8,-3,17,-1,24,5,7,9,-9,7],'#1019216c');
      for(let i=0;i<9;i++){
        const a=pick(-12,23),w=pick(2,4),h=pick(8,24),lean=a-10-rng()*12;
        poly(c,[a-w,4,a-2,-h*.39,lean,-h,a+2,-h*.38,a+w,3],i%2?'#32422b':'#47562f');
        poly(c,[a,0,a-1,-h*.47,lean,-h,a+1,-h*.54],i%3?'#73783e':'#8f8d4c')
      }
      c.restore()
    }
    for(const [l,y,tip] of edges){
      if(abs(y)>819||tip-l<34)continue;
      const soil=east?'#4737287a':'#2427368b';
      for(let j=0;j<24;j++){
        const x=l+pick(-32,72),v=y+rng()*pitch;
        poly(c,[x,v,x+3,v-5,x+pick(6,13),v-3,x+7,v+2],j%3?soil:'#85876f38')
      }
      if(rng()<.46)rock(l+pick(-19,27),y,3+rng()*6);
      if(east&&abs(y)>153&&rng()<.28)tuft(l+pick(-67,81),y+6)
    }
    if(east){
      // 林道先是压实的灰褐土和残留铺石。车辙随坡转弯，越靠近草甸越浅。
      const center=x=>11*sin(x*.013)-.00063*x*x;
      const earth=mkRng(5609);
      if(meadow){
        const stamp=mkCv(188,104),p=stamp.getContext('2d');
        const u=meadow.naturalWidth/640,v=meadow.naturalHeight/317;
        p.drawImage(meadow,169*u,145*v,93*u,40*v,0,0,188,104);
        p.globalCompositeOperation='destination-in';p.scale(94,52);
        const g=p.createRadialGradient(1,1,.17,1,1,1);
        g.addColorStop(0,'#000');g.addColorStop(.48,'#000');g.addColorStop(1,'#0000');
        p.fillStyle=g;p.fillRect(0,0,2,2);
        for(let i=0;i<43;i++){
          const y=i*39-832;
          c.save();c.translate(shore(y)+7,y);
          c.rotate((earth()-.5)*.65);c.scale(earth()>.45?-1:1,1);
          c.globalAlpha=.31+earth()*.31;c.drawImage(stamp,-87,-88,177,160);c.restore()
        }
        c.save();c.scale(-1,1);c.globalAlpha=.5;c.drawImage(stamp,-51,-158,294,310);
        c.drawImage(stamp,8,-193,231,313);c.restore();khPilotFree(stamp)
      }
      for(let i=0;i<300;i++){
        const x=earth()*340-248,y=center(x)+(earth()-.5)*339;
        const lip=shore(y),a=smooth((x+251)/90)*smooth((lip+173-x)/114)*smooth((171-abs(y-center(x)))/66);
        if(a<.03)continue;
        c.globalAlpha=a*(.09+earth()*.085);
        oval(c,x,y,min(x+back-4,8+earth()*34),4+earth()*22,['#484438','#655742','#746146','#44493a','#635646'][i%5])
      }
      c.globalAlpha=1;
      for(let j=-22;j<=22;j++){
        const y=j*32-9,l=shore(y),path=abs(y)<156;
        for(let i=0;i<12;i++){
          const x=l+(earth()+earth()-1)*(path?135:88),t=y+earth()*34;
          const a=path?'#7a6953':'#475033';
          c.globalAlpha=.14+earth()*.3;
          oval(c,x,t,earth()*13+4,earth()*5+2,i%3?a:'#292f26')
        }
        c.globalAlpha=1;
        if(abs(y)>299)continue;
        for(let i=0;i<5;i++){
          const x=l+earth()*107-63,t=y+earth()*18;
          if(i<2&&earth()>.68){
            const w=10+earth()*18,h=10+earth()*9;
            c.save();c.translate(x,t);c.rotate((earth()-.5)*.54);
            const pts=[-w*.5+4,-h*.5,w*.5-5,-h*.5,w*.51,1,w*.5-3,h*.5,-w*.4,h*.5-1,-w*.51,-2];
            poly(c,pts,'#2a3028','#212a2ab7',1.4);c.closePath();c.clip();
            image(730+earth()*214,401+earth()*62,20,9,-w*.54,-h*.5,w*1.1,h);
            c.fillStyle='#78704e6a';c.fillRect(-w*.54,-h*.5,w*1.1,h);
            c.fillStyle='#d8cea266';c.fillRect(-w*.5,-h*.5,w,2);c.restore()
          }else rock(x,t,1.5+earth()*5)
        }
        if(abs(y)>151&&earth()<.72)tuft(l+earth()*78-23,y+7)
      }
      for(let j=0;j<1560;j++){
        const x=earth()*369-249,t=(earth()-.5)*365,l=shore(t);
        const a=smooth((x+249)/84)*smooth((l+169-x)/111)*smooth((185-abs(t))/57);
        if(a<.04)continue;
        const y=t+center(x),track=abs(abs(t)-74)<11;
        c.globalAlpha=a*(track?.56:.28);
        c.fillStyle=track?(j%4?'#493a2c':'#99744c'):['#221e1c','#aea277','#886447','#ac9163','#343225'][j%5];
        c.fillRect(x,y,1+earth()*(track?17:7),1+earth()*3)
      }
      c.globalAlpha=1
    }
    if(east){
      // 林道上的最后几排砖并不齐线，按原桥面砖的排距留下风化的残段，泥土压住断砖的一端。
      const worn=mkRng(2931);
      for(const [l,y] of edges){
        if(Math.abs(y)>246)continue;
        const n=worn()<.3?1:2+Math.floor(worn()*2);
        for(let k=0;k<n;k++){
          if(k>0&&worn()<.27)continue;
          const w=24+worn()*10,x=l+47-28*k,y0=y+worn()*5-2;
          c.save();c.translate(x,y0);c.rotate((worn()-.5)*.23);
          const size=pitch-2-worn()*5;
          c.globalAlpha=.87-.20*k;
          poly(c,[-2,-1,w-3,0,w,3,w,size-2,w-5,size,2,size,-1,size-4],'#161d21bc');
          c.closePath();c.clip();
          image(689+Math.floor(worn()*130),390+Math.floor(worn()*42),22,8,0,0,w,size);
          c.fillStyle=khVistaBand(c,0,0,w,size,'#7876589e','#20243611');
          c.fillRect(-1,-1,w+2,size+2);
          c.fillStyle='#c5b69e66';c.fillRect(3,2,w*.68,2);c.restore()
        }
      }
    }
    if(east&&meadow){
      for(const [x,y,w,k] of [[7,-620,185,0],[8,-353,103,1],[25,-273,99,3],[-37,-215,151,0],[-100,-168,98,1],[-124,-23,195,4],[-62,133,83,2],[0,203,142,1],[-7,231,90,2],[23,373,178,0],[-27,534,118,3]]){
        crownRoadShoulder(c,meadow,x,y,w,k)
      }
    }
    if(!east){
      // 西岸沿桥拱的起券石铺两列楔石。以相邻的弧端点砌砖，整石托住斜砌路和桥面小砖。
      const arc=y=>-58+Math.min(148,y*y*.00039);
      const bed=mkRng(251);
      for(let band=0;band<2;band++){
        for(let i=-11;i<=11;i++){
          const y=i*64+band*32,v=y+64;
          if(Math.abs(y)>651)continue;
          const X=arc(y)+band*44-34,D=arc(v)-arc(y);
          c.save();c.transform(1,0,D/64,1,X,y);
          c.fillStyle='#161a2a';c.fillRect(-1,-1,46,66);
          c.beginPath();c.moveTo(1,4);c.lineTo(5,0);c.lineTo(39,0);
          c.lineTo(44,5);c.lineTo(44,60);c.lineTo(39,64);
          c.lineTo(2,64);c.lineTo(0,59);c.closePath();c.clip();
          if(meadow){
            const [l,t,u,v]=[[1108,741,30,17],[1148,740,41,22],[1234,774,61,23],[1315,779,57,26],[1235,847,60,26]][Math.floor(bed()*5)];
            c.drawImage(meadow,l,t,u,v,0,0,44,64)
          }else{c.fillStyle='#3b4257';c.fillRect(0,0,44,64)}
          c.fillStyle=bed()<.5?'#65637668':'#847b7755';c.fillRect(0,0,44,64);
          c.fillStyle='#b4bdcf76';c.fillRect(1,1,42,2.8);c.fillRect(2,1,2.2,62);
          c.fillStyle='#13172b8f';c.fillRect(41,1,3,63);c.fillRect(0,58,44,6);
          c.restore()
        }
      }
    }
    // 只有一列护墙。斜坡在桥肩终止并接回原画的立柱，不再沿横向另贴带天空的拱栏。
    for(const side of [-1,1]){
      const a=d.half-9,b=984;
      const band=(u,v,w,h)=>[lip(u)+w,side*u,lip(u)+h,side*u,lip(v)+h,side*v,lip(v)+w,side*v];
      c.save();
      if(side<0){
        // 顶部转角的石缝藏进柱础下方，避免切断原桥蓝旗。
        poly(c,[-45,-b,355,-b,263,-a-105,258,-a,-45,-a]);c.closePath();c.clip()
      }
      poly(c,band(a,b,-6,86),'#101426','#090e19',4);
      for(let j=0;j<8;j++){
        const u=a+j*80,v=u+80,t=side===1?u:v;
        c.save();c.transform(1,0,-side/slope,1,lip(t),side*t);
        image(642,630+pick(0,37),49,41,34,0,52,81);
        c.fillStyle='#11152457';c.fillRect(35,0,51,80);
        image(j%2?780:813,547,26,13,0,0,50,81);
        c.fillStyle='#26304e4c';c.fillRect(0,0,50,80);c.restore();
        poly(c,band(u+2,v-1,0,50),'#15203930','#0b1224',2.6);
        poly(c,band(u+4,v-4,3,7),'#c4d5de85');
        poly(c,band(u+4,v-2,39,47),'#2b354e8a')
      }
      c.restore();
      if(side>0){
        // 原画南侧桥栏比北侧多出一层拱托，转角先砌一块接榫石再落柱。
        c.save();c.translate(246,a+5);
        image(651,628,46,58,-20,54,66,122);
        image(644,596,58,28,-21,0,84,59);
        image(773,542,65,22,-20,-8,85,41);
        c.fillStyle='#0e162e52';c.fillRect(-20,24,84,29);
        c.restore()
      }
      for(const dist of [a+367,a+(side===1?119:-17)]){
        const center=lip(max(dist,a))+(dist>a+300?35:side===1?44:13),y=side*dist,l=center-38;
        oval(c,center,y+3,53,19,'#080a1a89');
        image(756,293,42,16,l-9,y-24,94,26);
        c.fillStyle='#141826bc';c.fillRect(l-9,y-3,94,7);
        c.save();poly(c,[l,y-23,l+6,y-43,l+6,y-142,l,y-146,l,y-175,l+13,y-184,l+64,y-184,
          l+76,y-174,l+76,y-147,l+70,y-142,l+70,y-43,l+76,y-23,l+76,y-12,l,y-12]);
        c.closePath();c.clip();image(751,216,56,98,l,y-184,76,173);c.restore()
      }
    }
    return cv
  }
  function land(c,g,x0,y0,x1,y1){
    const d=g.map.decks[0];
    if(y1<d.y-960||y0>d.y+960||x1<d.x0-back||x0>d.x1+back)return;
    for(let i=0;i<2;i++){
      const x=i?d.x1:d.x0,left=x-(i?span-back:back);
      if(x1<left||x0>left+span)continue;
      const img=khVistaPic(g,'span01');if(!img)return;
      let pair=landings.get(img);
      if(!pair)landings.set(img,pair=[]);
      const meadow=khVistaPic(g,i?'hunt01':'gateWall');
      if(!pair[i]||pair[i].meadow!==meadow){
        if(pair[i])khPilotFree(pair[i].tile);
        pair[i]={tile:abutment(img,d,i,meadow),meadow}
      }
      const tile=pair[i].tile;
      c.save();c.translate(x,d.y);if(i)c.scale(-1,1);
      c.drawImage(tile,-back,-960,span,1920);c.restore()
    }
  }
  return {draw,entry,front,shadow,land}
})();
const CROWN_JET=[[302,141],[310,136],[301,123],[305,118],[314,120],[322,99],[331,120],[340,119],[344,124],[336,137],[339,141]];
function crownBridgeLandings(c,g,x0,y0,x1,y1){CrownOutskirts.land(c,g,x0,y0,x1,y1)}
function crownOuter(c,g,z,x0,y0,x1,y1){CrownOutskirts.draw(c,g,z,x0,y0,x1,y1)}
function crownOuterEntry(c,g,u,al,t){return CrownOutskirts.entry(c,g,u,al,t)}
function crownOuterFront(c,g){
  CrownOutskirts.front(c,g);
  if(typeof ntPondFore==='function')ntPondFore(c,g)
}
function crownOuterShadow(g,u){return CrownOutskirts.shadow(g,u)}

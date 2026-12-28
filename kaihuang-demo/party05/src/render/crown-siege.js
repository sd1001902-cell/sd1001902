// 攀城。前景墙沿、藏在城外的躯干以及掠过队伍的主动攻击分开画。
// 横向取世界坐标，竖向投影只作用于地面距离，不压缩离地高度。
const crownSiege=(()=>{
  const active=g=>!!g.crownClimb&&!g.crownClimb.dome&&g.byId[g.crownClimb.id]?.alive&&!(g.night?.type==='nt_dragon'&&g.night.stage>1);
  const soft=(v,start,end)=>rqSoft((v-start)/(end-start));
  const wave=(v,a,b,c,d)=>soft(v,a,b)*(1-soft(v,c,d));
  function piece(c,s,i,x,y,w,h){
    if(!s)return;
    const W=s.naturalWidth*.5,H=s.naturalHeight*.5;
    c.drawImage(s,i%2*W+5,(i>>1)*H+5,W-10,H-10,x,y,w,h)
  }
  function oval(c,x,y,w,h,col){
    c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=col;c.fill()
  }
  const cues=new WeakMap();
  function sound(job,at,key,vol){
    if(at<0||at>.2||!AC||!SND_ON||AC.state!=='running')return;
    let seen=cues.get(job);if(!seen)cues.set(job,seen=new Set());
    if(seen.has(key))return;seen.add(key);
    sfx(key,vol)
  }
  function tremor(g){
    if(CAM.y>0||CAM.x<4300)return;
    const q=g.crownClimb,t=q.time,s=g.night?.strike;
    function knock(age,a){
      if(age<0||age>.42)return;
      const v=a*(1-age/.42)**2;
      CAM.sy+=v*Math.cos(age*43);CAM.sx+=v*.56*Math.sin(age*69)
    }
    if(q.phase==='climb'){
      knock(t-1.49,5);knock(t-2.22,6);knock(t-4.29,3);
      sound(q,t-.06,'shock',.78);sound(q,t-1.49,'smash',1.2);
      sound(q,t-2.22,'boom',1.2);sound(q,t-3.99,'roar',1.28);
      sound(q,t-4.27,'quake',.8)
    }
    if(!s)return;
    const h=g.t-s.hit;
    if(s.kind==='smash'){knock(h,7);sound(s,h,'quake',1.35);sound(s,h-.035,'clang',.7)}
    if(s.kind==='bite'){knock(h,2.3);sound(s,h+.23,'swing',.96);sound(s,h,'smash',.97)}
    if(s.kind==='sweep'){knock(h,3);sound(s,h+.42,'shock',.95);sound(s,h-.01,'swing',1)}
    if(s.kind==='breath'){knock(h+.83,3);sound(s,h+1.24,'roar',.86);sound(s,h+.87,'fire',1);sound(s,h+.52,'shock',.85);sound(s,h,'boom',1)}
  }
  // 后坐蓄力与冲击由躯干带动，双爪维持在城墙的接触点。
  function brace(g,b,s){
    const d=s?g.t-s.hit:4;
    const bite=s?.kind==='bite',claw=s?.kind==='smash'||s?.kind==='sweep';
    const coil=bite?wave(d,-1.3,-.46,-.25,.02):0;
    const dash=bite?wave(d,-.31,.04,.13,1.03):0;
    const load=claw?wave(d,-1.86,-.54,-.23,.05):0;
    const fall=claw?wave(d,-.23,.02,.09,.67):0;
    const side=s?.side||1;
    return {
      x:side*(27*load-18*fall)+(bite?clamp((s.x-b.x)*.32,-58,58)*(coil*.4+dash):0),
      y:-37*coil+49*dash-19*load+36*fall,a:side*(-.087*load+.058*fall+.032*coil)
    }
  }
  // 翅膜在城墙背后。升起时是肩关节先抬，翼梢滞后。两臂负重时翼骨舒展。
  function back(c,g,b,q){
    const t=g.t,h=q.time;
    if(h<2.04)return;
    const v=soft(h,2.12,4.09),flap=wave(h,2.78,4.02,4.15,5.63);
    const s=g.night?.strike,d=s?t-s.hit:4;
    const inhale=s?.kind==='breath'?wave(d,-4.5,-1.4,-.83,.5):0;
    const lift=flap*49+inhale*21;
    const y=440*(1-v)-86-lift+Math.sin(t*2)*6;
    const old=khVistaPic(g,'wyrm'),hands=khVistaPic(g,'grasp');
    const root=brace(g,b,s);c.save();c.translate(b.x,b.y);c.scale(1,1/KY);c.translate(root.x,root.y);c.rotate(root.a);
    for(const side of [-1,1]){
      const swing=(s?.kind==='sweep'||s?.kind==='smash')&&side===s.side?wave(d,-1.85,-.48,-.22,.68):0;
      c.save();c.scale(-side,1);c.translate(-108,y-5-swing*19);
      c.rotate(.003+Math.sin(1.38*t+side*.16)*.044+flap*.24+inhale*.115+swing*.064);
      piece(c,old,1,-570,-185,600,270+flap*89+inhale*25);
      c.restore()
    }
    piece(c,old,3,-226,y-93,452,358);
    for(const side of [-1,1]){
      c.save();c.scale(-side,1);c.translate(-187,y-5);
      piece(c,hands,3,-121,-95,235,196);c.restore()
    }
    c.restore()
  }
  function ground(c,g){
    const b=g.byId[g.crownClimb.id],q=g.crownClimb;
    const img=khVistaPic(g,'citadel');
    if(!img)return;
    back(c,g,b,q);
    terrace(c,g,img)
  }
  function terrace(c,g,img=khVistaPic(g,'citadel')){
    if(!img)return;
    // (950,280) 是城外沿的龙颚锚点，三处尖角与行走碰撞线一一对应。
    c.save();c.translate(5850,-1190);c.scale(1.18,2.96);c.translate(-950,-280);
    if(khSampleMode(g)!=='dragon'||!khPilotPan(c,1,img,0,0,1839,855))c.drawImage(img,0,0,1839,855);
    for(const [x,y] of [[206,281],[425,211],[1486,243],[1654,261],[231,685],[595,737],[952,770],[1301,751],[1610,689]]){
      c.save();c.translate(x,y);c.scale(1,.68);
      crownFire(c,0,0,54+Math.sin(g.t*9+x)*8,'#ff951a6b');
      for(let i=0;i<5;i++){
        const p=(g.t*.86+i*.28+x*.238)%1;
        c.fillStyle='rgba(255,192,67,'+(1-p)+')';c.fillRect(8*Math.sin(p*6+i+x),-37*p,2,3)
      }c.restore()
    }
    c.restore()
  }
  function arrival(c,h){
    if(h<.01||h>1.4)return;
    // 两翼的影子斜掠过石板，末端沉入城下。
    c.save();c.translate(lerp(-1270,1220,h/1.4),320-h*243);c.rotate(-.22);
    c.scale(.95,.47+.3*Math.sin(PI*h/1.4));c.fillStyle='#09091dd4';
    c.beginPath();
    for(const side of [1,-1]){
      c.save();c.scale(1,side);
      c.moveTo(347,0);c.lineTo(258,54);c.lineTo(176,29);c.lineTo(70,75);
      c.quadraticCurveTo(192,345,277,610);c.quadraticCurveTo(19,503,-300,683);
      c.quadraticCurveTo(-100,468,-372,448);c.quadraticCurveTo(-144,348,-312,256);
      c.quadraticCurveTo(-120,255,-138,62);c.quadraticCurveTo(-330,25,-630,4);c.lineTo(-110,0);c.restore()
    }
    c.globalAlpha=wave(h,0,.32,1.13,1.4)*.77;c.fill();c.restore()
  }
  function debris(c,x,y,h){
    if(h<0||h>1.08)return;
    c.save();c.translate(x,y);
    for(let i=0;i<31;i++){
      const a=(i*2.4),p=h*(.96+(i%7)*.11),r=2+(i*5%9);
      if(p>=1)continue;
      const xx=Math.cos(a)*(54+99*p),yy=18*Math.sin(a)+p*(73+38*Math.sin(a));
      c.globalAlpha=1-p;
      if(i%3===0){oval(c,xx,yy-24*p,16+30*p,5+20*p,'#baac9670');continue}
      c.save();c.translate(xx,yy-(1-p)*p*(140+(i%6)*68));c.rotate(p*8+i);
      c.fillStyle='#423d4a';c.fillRect(-r*.65,-r,r*1.3,r*2);c.fillStyle='#edba76';c.fillRect(-r*.65,-r,r*1.3,2);c.restore()
    }c.restore()
  }
  // 位置取肩、肘、腕三个关节，手腕会锁定墙沿，落爪和横扫时才脱离。
  function segment(c,img,x,y,u,v,d){
    const l=Math.hypot(x-u,y-v);
    c.save();c.translate(u,v);c.rotate(Math.atan2(y-v,x-u));
    // 长距离伸爪时靠两段重叠臂甲保持肘腕厚度。
    const scale=clamp((l-90)/122,0,1);
    if(l>133){
      piece(c,img,2,-31,-d*.67,.76*l+46,d*1.26);
      piece(c,img,2,.37*l-25,-d*.59,.63*l+58,d*1.16)
    }else piece(c,img,2,-29,-d*(.62+.07*scale),l+62,d*(1.14+.15*scale));
    c.restore()
  }
  function arm(c,g,b,q,s,hand,side,front){
    const age=q.time-(side<0?1.49:2.22);
    if(age<-.57)return;
    const strike=s&&s.side===side?s:null,sm=strike?.kind==='smash',sw=strike?.kind==='sweep';
    const h=strike?g.t-s.hit:3;
    const moving=(sm||sw)&&h>=-2&&h<.86;
    if(front!==moving)return;
    const climb=soft(q.time,2.12,4),grip=soft(age,-.57,-.22);
    let dx=295,dy=-29,roll=0,rise=0,cut=0;
    if(age<0){
      rise=96*wave(age,-.57,-.19,-.18,0);
      dx+=32*(1-grip);dy+=185*(1-grip);roll=-.18*(1-grip)
    }
    if(moving&&sm){
      const up=wave(h,-1.9,-.7,-.29,.01),aim=wave(h,-1.71,-.26,.25,.87);
      dx=lerp(dx,Math.abs(s.x-b.x),aim)+66*up;
      dy=lerp(dy,(s.y-b.y)*KY-24,aim);rise=up*272;roll=.38*up;
      dy+=13*wave(h,-.04,.03,.07,.25)
    }
    if(moving&&sw){
      const aim=wave(h,-1.96,-.46,.16,.84),p=soft(g.t,s.start,s.finish);
      const a=lerp(s.fromA,s.toA,p);
      dx=lerp(dx,side*Math.cos(a)*337+33,aim);
      dy=lerp(dy,Math.sin(a)*337*KY-7,aim);
      rise=wave(h,-1.82,-.76,-.58,-.11)*135+wave(h,.15,.39,.42,.84)*65;
      cut=aim;roll=-.31*aim+1.07*aim*p
    }
    c.save();c.scale(side,1);
    const root=brace(g,b,s);
    const elbowX=273+side*root.x*.45+(dx-295)*.36+44*cut,elbowY=-108+root.y*.63+(dy+29)*.47-rise*.58+(1-climb)*95;
    const v=dy-rise;
    if(age<-.146){
      c.beginPath();c.rect(-560,-700,1120,694);c.clip()
    }
    if(grip>.2)oval(c,dx,dy+30,81+cut*14,19,moving?'#160c2966':'#150f21ad');
    c.save();
    if(climb<1){c.beginPath();c.moveTo(-600,-636);c.lineTo(610,-636);c.lineTo(610,-63);c.lineTo(275,-23);c.lineTo(110,-3);c.lineTo(-600,0);c.closePath();c.clip()}
    segment(c,hand,elbowX,elbowY,91+side*root.x,-111+root.y+191*(1-climb),147);
    piece(c,hand,3,elbowX-85,elbowY-93,166,162);
    segment(c,hand,elbowX,elbowY,dx+(cut>.45?36:0),v-21,122);
    c.restore();
    c.save();c.translate(dx,v);c.rotate(roll);
    if(cut>.45)piece(c,hand,1,-147,-94,217,190);
    else piece(c,hand,0,-97,-128,194,199);
    c.restore();
    if(sw&&moving&&h>-.45&&h<.35){
      c.save();c.scale(1,KY);c.globalAlpha=wave(h,-.45,-.2,.08,.35);
      const a=lerp(.09,1.71,soft(h,-.48,.14));
      for(let k=0;k<3;k++){
        const r=322+k*43;
        c.beginPath();c.arc(0,0,r,Math.max(.09,a-.99),a);
        c.strokeStyle='#ff63275e';c.lineWidth=21;c.stroke();
        c.strokeStyle='#ffe6a9';c.lineWidth=4;c.stroke()
      }c.restore()
    }
    if(sm&&moving)debris(c,dx,(s.y-b.y)*KY,h);
    debris(c,dx,0,age);c.restore()
  }
  function face(g,b,q,s){
    const h=q.time,t=g.t,d=s?t-s.hit:2;
    const inAir=wave(h,3.14,4.12,4.42,5.68),v=soft(h,2.37,3.86);
    const jaw=wave(h,3.54,4.08,4.66,5.43);
    let x=11*Math.sin(1.8*t)+56*(1-v),y=253*(1-v)-149-29*inAir+Math.cos(2.21*t)*6;
    let a=Math.sin(t*1.7)*.04,gape=jaw,heat=.8*jaw,lean=0,reach=0;
    if(s?.kind==='bite'){
      const load=wave(d,-1.18,-.4,-.28,0),p=wave(d,-.28,0,.14,.86);
      x=lerp(x+(s.x-b.x)*.4*load,s.x-b.x,p);y=lerp(y-48*load,(s.y-b.y)*KY-66,p);
      reach=p;gape=wave(d,-.82,-.27,-.091,.035)+wave(d,.16,.26,.31,.56)*.47;
      a-=clamp((s.x-b.x)*.003,-.46,.46)*wave(d,-1,-.24,.09,.75)
    }
    if(s?.kind==='smash'||s?.kind==='sweep'){
      const wait=wave(d,-1.88,-.56,-.41,.17),go=wave(d,-.42,.02,.12,.88);
      x+=s.side*(wait*46-go*42);y+=go*27-wait*19;
      a-=s.side*(.18*wait-.17*go);gape=go*.87
    }
    if(s?.kind==='breath'){
      const charge=wave(d,-4.6,-1.33,-1.09,-.62);
      const sweep=wave(d,-1.38,-.9,.27,.74),u=soft(d,-.93,.11);
      lean=(1-u*2)*s.side*sweep;
      x+=lean*69;y-=charge*37-sweep*29;a-=.42*lean;
      heat=wave(d,-4.57,-1.09,.05,.67);gape=wave(d,-3.8,-1.18,.1,.57)
    }
    const root=brace(g,b,s);
    return {x,y,a,gape,heat,lean,v,reach,baseX:root.x,baseY:root.y}
  }
  // 用同一条颈椎链贯穿攀城、俯冲、侧咬、仰首、倒地。相邻鳞片互相压住，
  // 头转到身体侧面时根部也跟肩胛转动，不把头直接贴在胸甲上。
  function spine(c,skin,sx,sy,dx,dy,k,bend){
    const span=Math.hypot(dx-sx,dy-sy);
    const n=Math.max(2,Math.ceil(span/39));
    const w=skin.naturalWidth*.5,h=skin.naturalHeight*.5;
    for(let j=0;j<n;j++){
      const q=j/n,v=(j+1)/n;
      const x=lerp(sx,dx,q)+bend*Math.sin(q*PI),y=lerp(sy,dy,q);
      const u=lerp(sx,dx,v)+bend*Math.sin(v*PI),z=lerp(sy,dy,v);
      const r=(112-32*q)*k,L=Math.hypot(u-x,z-y);
      c.save();c.translate(x,y);c.rotate(Math.atan2(u-x,y-z));
      c.drawImage(skin,w+8,h*(1.54-q*.37),w-16,h*.44,-r,-L-42,r*2,L+78);c.restore()
    }
  }
  function neck(c,skin,f,t){
    spine(c,skin,f.baseX,-95+f.baseY,f.x,f.y,1,14*Math.sin(1.4*t))
  }
  // 以龙口为发射点。每道火舌按自己的飞行时间取首尾方向，掩体在喷流里留下暗区。
  function flames(c,n,b,f,s,t){
    const age=t-s.hit;
    if(age<-.99||age>.48)return;
    const force=wave(age,-.99,-.78,.03,.48),lite=typeof G!=='undefined'&&!!G&&khSampleMode(G)==='dragon';
    const mx=f.x+f.lean*46,my=f.y+53;
    c.save();
    c.beginPath();c.rect(-1024,-550,2048,1400);
    const walls=n.cast?.kind==='breath'?n.cast.walls:null;
    for(const p of walls||n.pillars){
      if(walls?p.damaged:p.broken)continue;
      const x=p.x-b.x,y=(p.y+(walls?0:76)-b.y)*KY;
      c.moveTo(x+p.r,y);c.ellipse(x,y,p.r,p.r*KY,0,0,TAU)
    }
    c.clip('evenodd');c.globalCompositeOperation='lighter';
    c.globalAlpha=.8*force;
    const end=soft(age,-.99,-.64);
    for(let k=0;k<11;k++){
      const a=(k-5)*.046;
      c.beginPath();c.moveTo(mx,my);
      for(let i=1;i<=26;i++){
        const p=end*i/26;
        const tilt=(1-2*soft(age-p*.16,-.97,.12))*s.side;
        const theta=(tilt*1.02+a)+Math.sin(k*75+i*.86-34*t)*.025;
        const dist=(438+93*Math.sin(k*93)+62*Math.cos(t*18+k))*p;
        const x=mx+dist*Math.sin(theta),y=my+dist*Math.cos(theta)*KY+71*p;
        c.lineTo(x,y)
      }
      c.lineJoin='round';c.lineCap='round';
      for(const [w,col] of [[80,'#d7210713'],[35,'#ff56091d'],[14,'#ffa13439']]){
        c.lineWidth=w;c.strokeStyle=col;c.stroke()
      }
    }
    // 火焰分成明亮的内焰、带暗边的火团及脱落的碎焰，向两侧席卷。
    for(let i=0;i<(FX.low?44:lite?82:125);i++){
      const p=(t*2.34+i*.418)%1,rnd=Math.sin(i*47.11);
      const a=(1-2*soft(age-p*.28,-.97,.12))*s.side*1.09+Math.sin(i*58.4)*(.15+p*.4);
      const r=p*end*(538+102*Math.cos(i*4.7));
      const x=mx+r*Math.sin(a),y=my+r*Math.cos(a)*KY+47*p+29*Math.sin(p*6+i);
      c.globalCompositeOperation=i%3?'source-over':'lighter';
      c.globalAlpha=force*Math.sin(PI*p)*.63;
      const w=(15+37*p)*(1+rnd*.33);
      crownFire(c,x,y,w*1.81,i%3?'#f33a06e4':'#ffa519dd');
      crownFire(c,x-w*.18,y-w*.25,w,i%4?'#ffba36ff':'#fff693ff');
    }
    c.globalCompositeOperation='lighter';
    for(let i=0;i<(FX.low?40:lite?67:123);i++){
      const p=(t*2.94+i*.383)%1;
      const a=(1-2*soft(age-p*.34,-.97,.12))*s.side*1.13+Math.sin(i*54.12)*.37;
      const r=p*end*(642+123*Math.sin(i*48));
      const x=mx+r*Math.sin(a),y=my+r*Math.cos(a)*KY+69*p-50*p*p;
      c.globalAlpha=force*(1-p)*.9;
      crownFire(c,x,y,(17+p*63)*(1+.3*Math.sin(47*i+t*20)),i%4?'#ef4103cf':'#ffa413ea')
    }
    c.globalAlpha=force*.95;
    for(let i=0;i<24;i++){
      const p=(t*2+i*.791)%1,phi=i*2.42;
      oval(c,Math.cos(phi)*p*480,Math.sin(phi)*p*89+113,1+p,5*p,'#fff992')
    }
    c.restore()
  }
  function head(c,g,b,n,s,q,f,front){
    const skin=khVistaPic(g,'maw'),classic=khVistaPic(g,'wyrm');
    if(!skin||!classic||!f.v)return;
    if(front!==(f.reach>.07))return;
    c.save();
    if(f.v<.93){c.beginPath();c.rect(-366,-675,732,669);c.clip()}
    if(f.v>.69)neck(c,skin,f,g.t);
    c.save();c.translate(f.x,f.y);c.rotate(f.a);
    const w=282+f.reach*33+11*f.heat;
    const half=w*.5;
    // 咬合用合口、露齿、完全张开三幅独立原画。转向扫火时露出侧脸。
    if(Math.abs(f.lean)>.56){
      c.scale(-Math.sign(f.lean),1);piece(c,skin,2,-half,-half,w,w)
    }else if(f.gape>.67){
      piece(c,classic,0,-half,-half,w,w)
    }else piece(c,skin,f.gape>.24?1:0,-half,-half,w,w);
    if(f.heat>.04){
      c.globalCompositeOperation='lighter';c.globalAlpha=f.heat;
      const tx=Math.abs(f.lean)>.56?-59:0;
      crownFire(c,tx,54,88,'#ff4903d9');crownFire(c,tx,54,27+5*Math.sin(g.t*17),'#ffba36ff')
    }
    c.restore();c.restore()
  }
  // 伤害判定存下的坐标不会追踪已经撤走的玩家。
  function pressure(c,g,b,n){
    const d=n?.drake;if(!d)return;
    const event=d.scratch;
    const dt=event?g.t-event.t:-1;
    if(dt>=0&&dt<.39){
      const p=dt/.39;
      c.save();c.translate(event.x-b.x,(event.y-b.y)*KY-32);
      c.rotate(event.x<b.x?-.36:.36);c.globalAlpha=Math.sin(PI*Math.sqrt(p))*.86;
      c.lineCap='round';
      for(let i=-1;i<=1;i++){
        const q=i*22;
        c.beginPath();c.moveTo(q-46+61*p,-82+146*p*p);
        c.quadraticCurveTo(q,-16+64*p,q+14+23*p,-1+89*p);
        c.lineWidth=13;c.strokeStyle='#9d060680';c.stroke();
        c.lineWidth=5;c.strokeStyle='#ffd786';c.stroke();
        c.lineWidth=2;c.strokeStyle='#fff9d6';c.stroke()
      }
      c.restore()
    }
    const echo=g.t-d.roarAt;
    if(echo>=0&&echo<1.64){
      c.save();c.scale(1,KY);
      for(let i=0;i<3;i++){
        const p=(echo-[0,.15,1.05][i])/.58;
        if(p<0||p>=1)continue;
        c.globalAlpha=(1-p)*.65;
        c.beginPath();c.arc(0,5,62+p*673,0,TAU);
        c.lineWidth=29*(1-p);c.strokeStyle='#ff5b1347';c.stroke();
        c.lineWidth=5;c.strokeStyle='#ffb777';c.stroke();
      }
      c.restore()
    }
  }
  function paint(c,g,b,front){
    if(!b||CAM.y>0||CAM.x<3930)return;
    const q=g.crownClimb,t=g.t,h=q.time;
    const n=g.night?.type==='nt_dragon'?g.night:null;
    const s=n?.strike?.end>=t?n.strike:null;
    const [x,y]=W2S(b.x,b.y),hand=khVistaPic(g,'grasp');
    if(!front)crownPillars(c,g,b,n);
    if(!h||!hand)return;
    c.save();c.translate(x,y);c.scale(VIEW.z,VIEW.z);
    const f=face(g,b,q,s);
    if(!front){
      arrival(c,h);pressure(c,g,b,n);
      const d=g.t-n?.drake?.roarAt;if(d>=0){
        const roar=wave(d,0,.096,.22,.72)*(1-f.reach);
        f.gape=Math.max(f.gape,roar);f.heat=Math.max(f.heat,roar*.81);f.y-=roar*28
      }
    }
    for(const side of [-1,1])arm(c,g,b,q,s,hand,side,front);
    head(c,g,b,n,s,q,f,front);
    if(!front){
      if(n?.cast?.kind==='scale'){
        const scale=g.byId[n.cast.scale];
        if(scale?.alive){
          const u=scale.x-b.x,v=(scale.y-b.y)*KY;
          c.beginPath();c.moveTo(f.x+n.cast.side*75,f.y+54);c.lineTo(u,v-10);
          c.strokeStyle='#7c4625';c.lineWidth=19;c.stroke();
          crownFire(c,u,v-17,74,'#ffbd2cf1');ntThroneGem(c,u,v-14,36,'#c14712');ntThroneGem(c,u,v-14,21,'#ffdf88')
        }
      }
      if(s?.kind==='breath'){
        const k=soft(t-s.t0,0,.58);
        if(k<1){
          const u=lerp(105,250,k)*s.side,v=lerp(28,140,k)-452*k*(1-k);
          crownFire(c,u,v,48,'#ffda71c8');ntThroneGem(c,u,v,31-14*k,'#fda947')
        }
        flames(c,n,b,f,s,t)
      }
      if(f.heat>.1||h>4.1){
        c.save();c.globalCompositeOperation='lighter';
        for(let i=0;i<27;i++){
          const p=(t*(.38+.09*(i%4))+i*.39)%1;
          c.fillStyle=i%3?'#ff8435':'#ffeab0';c.globalAlpha=Math.sin(p*PI)*.81;
          c.fillRect((i%2?-1:1)*(120+(i*77)%199+27*Math.sin(p*5+i)),24-174*p,3+i%3,4+i%4)
        }c.restore()
      }
    }
    c.restore()
  }
  return {piece,spine,pressure,segment,debris,sound,active,ground,paint,tremor,terrace}
})();

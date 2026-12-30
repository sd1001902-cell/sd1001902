/*QL_RIG_BEGIN
// Build-time joint injection. All unmodified characters keep their original FK and materials.
function hook(before,after){
  const k=src.indexOf(before);
  if(k<0 || src.indexOf(before,k+1)!==-1)throw new Error('QSwim pose hook: '+before);
  src=src.slice(0,k)+after+src.slice(k+before.length)
}
hook("cue:khSkillPose(G,u,r,al),", "cue:khSkillPose(G,u,r,al),qsw:r.qsw,");
hook("const ride=khRider(G,u);","const ride=r.qsw?'':khRider(G,u);");
hook("if(selfMark)khSampleHero(c,selfMark,X,Y,L,o);","if(selfMark&&!r.qsw?.surface)khSampleHero(c,selfMark,X,Y,L,o);else if(selfMark)drawHuman(c,X,Y,L,{...o,s:o.s*selfMark.scale});");
hook("drawDy(c, X, Y, 'tiangou', { s: Z * .82 * (p.sz || 1),", "QSwim.pet(c,G,p,X,Y,{ s: Z * .82 * (p.sz || 1),");
hook("drawHuman(c, X, Y, o.L, { passive:true,s: Z, a: o.face,", "QSwim.npc(c,G,o,X,Y,o.L,{ passive:true,s: Z,a:o.face,");
hook("const pose = { riding:o.riding,", "const pose = { qsw:o.qsw,riding:o.riding,");
hook("if(!khBrush4(c,x,y,L,pose)) FIG.draw", "if(o.qsw||!khBrush4(c,x,y,L,pose)) FIG.draw");
hook("if(riding)A.saddle=o.riding;", "if(riding)A.saddle=o.riding;else if(o.qsw?.swim)QSwim.rig(A,o.qsw);");
hook("if(!o.noShadow)A.E(0,.85,", "if(!o.noShadow&&!o.qsw)A.E(0,.85,");
hook("const pivot=roll?129:96;", "if(A.wet)return QSwim.spine(A,x,y,turn,hit,roll);const pivot=roll?129:96;");
hook("A.X(hx,hy,rot,()=>portrait(", "A.X(hx,hy,rot-(A.wet?.head||0),()=>portrait(");
// Plate legs. Preserve the original equipment layers from hip to toe.
hook("if(!move&&!ride){","if(!move&&!ride&&!A.wet){");
hook("if(ride||move){","if(ride||move||A.wet){const fin=A.wet&&QSwim.leg(A.wet,side,side*15,-107,49,60);");
hook("const kx=ride?24:side*(31-20*move)","const kx=fin?fin.kx:ride?24:side*(31-20*move)");
hook("const ky=ride?-96:-62-16*lift+move*2;","const ky=fin?fin.ky:ride?-96:-62-16*lift+move*2;");
hook("theta=ride?.38-.03*ruffle:","theta=fin?fin.a:ride?.38-.03*ruffle:");
hook("at(x,y,theta,side===1||ride||move>.32?", "at(x,y,theta,side===1||ride||A.wet||move>.32?");
// Shield and weapon track separate wrists. Two-handed grips remain rigid.
hook("const elbowX=47+","const wet=A.wet,elbowX=(wet?wet.ex:0)+47+");
hook("elbowY=-130-","elbowY=(wet?wet.ey:0)-130-");
hook(":65+9*lift+31*extend",":(wet?wet.fx:0)+65+9*lift+31*extend");
hook(":-111-47*lift+4*ready",":(wet?wet.fy:0)-111-47*lift+4*ready");
hook("const angle=two?.88", "const angle=(wet?-.42*wet.lean:0)+(two?.88");
hook("(.53+.53*clear)*extend:0);", "(.53+.53*clear)*extend:0));");
hook("const shieldX=two?", "const shieldX=(wet&&!two?wet.nx:0)+(two?");
hook("+43*brace-10*pray;", "+43*brace-10*pray);");
hook("const shieldY=two?", "const shieldY=(wet&&!two?wet.ny:0)+(two?");
hook("-6*brace+19*pray;", "-6*brace+19*pray);");
hook(":-48+7*bless+6*stride",":(wet?.bx||0)-48+7*bless+6*stride");
hook(":-134-7*draw;",":(wet?.by||0)-134-7*draw;");
hook("if(bare||thrust||brace||two||dual||wand)limb", "if(wet||bare||thrust||brace||two||dual||wand)limb");
// Leather and bows use joint paper patterns for the thigh, shin, ankle, elbow and bowstring.
hook("if(ride||hunter||run>.025){","if(A.wet||ride||hunter||run>.025){");
hook("const ax=ride?13:-sign*side", "const fin=A.wet&&QSwim.leg(A.wet,-sign,sx,sy,46,48),ax=fin?fin.x:ride?13:-sign*side");
hook("const ay=ride?-39:-14", "const ay=fin?fin.y:ride?-39:-14");
hook("const kx=ride?38:hunter", "const kx=fin?fin.kx:ride?38:hunter");
hook("const ky=ride?-75:hunter", "const ky=fin?fin.ky:ride?-75:hunter");
hook("X(ax,ay,ride?.1:rise*.53*run", "X(ax,ay,fin?fin.a+.92:ride?.1:rise*.53*run");
hook("X(kx,ky,ride?.24:stride*.28*run","X(kx,ky,fin?fin.a:ride?.24:stride*.28*run");
hook("const angle=((crossbow?", "const wet=A.wet,angle=(wet?-.88*wet.lean:0)+((crossbow?");
hook("const bx=70+(crossbow?", "const bx=(wet?.fx||0)+70+(crossbow?");
hook("const by=-104-(rain?", "const by=(wet?.fy||0)-104-(rain?");
hook("const handMotion=run>.025||up>.001;", "const handMotion=wet||run>.025||up>.001;");
hook("const farX=68+(finish?", "const farX=(wet?.fx||0)+68+(finish?");
hook("const farY=-107-(finish?", "const farY=(wet?.fy||0)-107-(finish?");
hook("let nearX=-49+(quick?", "let nearX=(wet?.nx||0)-49+(quick?");
hook("let nearY=-74-(quick?", "let nearY=(wet?.ny||0)-74-(quick?");
hook("const elbow=-48+49*up", "const elbow=(wet?.bx||0)-48+49*up");
hook("nearX=(-39+12*stride)", "nearX=((wet?.nx||0)-39+12*stride)");
hook("nearY=-74*(1-up)", "nearY=((wet?.ny||0)-74)*(1-up)");
hook("elbow,-105-(rain?", "elbow,(wet?.by||0)-105-(rain?");
hook("sleeve(26,-136,46+(rain?", "sleeve(26,-136,(wet?.ex||0)+46+(rain?");
// Clothing follows the hips, but the two shoes move independently beneath the robe.
hook("}else if(mv>.025){", "}else if(A.wet){for(let s=1;s>=-1;s-=2){const f=QSwim.leg(A.wet,s,s*12,-93,39,61);boot(f.x,f.y,f.a,1)}}else if(mv>.025){");
hook("X(42,-112,-lift+", "X(42,-112,(A.wet?.farRot||0)-lift+");
hook("if(priest)X(-55,-111,.05*flow", "if(priest)X(-55,-111,(A.wet?.nearRot||0)+.05*flow");
hook("else X(-44,-114,.05*flow", "else X(-44,-114,(A.wet?.nearRot||0)+.05*flow");
hook("const bootX=s*(foot+19*stride), bootY=-(s>0?4:0)-lift;", "const fin=A.wet&&QSwim.leg(A.wet,s,s*15,-88,43,48),bootX=fin?fin.x:s*(foot+19*stride),bootY=fin?fin.y:-(s>0?4:0)-lift;");
hook("const dx=bootX-s*15, dy=bootY+49;", "const dx=(fin?fin.kx:bootX)-s*15,dy=fin?fin.ky+88:bootY+49;");
hook("X(bootX,bootY,.048*step,", "X(bootX,bootY,fin?fin.a:.048*step,");
hook("const right=plain?43-stride*14:", "const right=plain?(A.wet?.fx||0)+43-stride*14:");
hook("const wrist=plain?-84:", "const wrist=plain?(A.wet?.fy||0)-84:");
hook("plain?-44+14*stride:", "plain?(A.wet?.nx||0)-44+14*stride:");
hook("plain?-86:-89-6*cut", "plain?(A.wet?.ny||0)-86:-89-6*cut");
return src;
QL_RIG_END*/
const QSwim=(()=>{
  const {sin,cos,PI,hypot,min,max,exp,atan2}=Math,tau=2*PI;
  const states=new WeakMap();
  // Rendering only. Hip, shoulder and fin clocks are independent of the grounded stride.
  function state(u,t,dt,depth,moving){
    let s=states.get(u);
    if(!s){
      const seed=(+u.id||u.ph||0)*2.01;
      s={phase:seed+t*3,last:t,move:moving?1:0,seed,x:u.x,y:u.y,a:u.face||0,sub:depth===3};
      states.set(u,s)
    }
    const delta=min(.07,max(.0001,t-s.last||dt)),dx=u.x-s.x,dy=u.y-s.y;
    s.last=t;s.x=u.x;s.y=u.y;
    const d=hypot(dx,dy);
    if(d>.03&&d<80)s.a=atan2(dy,dx);
    else if(moving)s.a=u.mx||u.my?atan2(u.my,u.mx):u.face||0;
    s.move+=((moving||d>.26&&d<15?1:0)-s.move)*(1-exp(-delta*10));
    s.delta=delta;s.phase+=delta*(2.72+3.33*s.move);
    s.surface=depth!==3;s.swim=depth>1;s.sub=depth===3;
    s.level=depth;s.dash=!!u.dash;
    return s;
  }
  function rig(A,s){
    // Sculling and the forward recovery make an ellipse. Arms release to the original attack on contact.
    const m=s.move,ph=s.phase,p=A.p;
    const striking=A.act?min(1,p*8,(1-p)*5):0;
    s.guard=(s.guard||0)+(striking-(s.guard||0))*(1-exp(-24*s.delta));
    const attack=s.guard;
    const f=(.41+.59*m)*(1-attack),pull=sin(ph),sweep=cos(ph);
    const tilt=s.sub? .88+.34*m+.15*sin(s.a)*m+.041*sin(2*ph):.11+.115*m;
    const lean=s.dash?1.29:tilt*(1-attack*.44);
    const wet=A.wet={s,lean,head:lean*.79,farRot:f*(.54*sweep-.38),nearRot:f*(.73*pull+.24),
      fx:f*(12*pull-4),fy:f*(-37+41*sweep),ex:f*(10*pull+3),ey:f*(-12+18*sweep),
      nx:f*(41*pull+11),ny:f*(-10-30*sweep),bx:f*(21*pull+8),by:f*(-10-17*sweep)};
    if(A.role==='hunter'){wet.fx+=f*7;wet.fy-=f*17;wet.nx+=f*8}
    A.move=A.stride=0;A.phase=ph;
  }
  function spine(A,x,y,turn,hit,roll){
    const w=A.wet,s=w.s;
    const tilt=w.lean+turn-(hit||0)*.23;
    const hip=s.sub?122+6*cos(s.phase*2)+5*sin(s.phase*.5):96;
    const px=s.sub?-12*sin(w.lean):0;
    A.c.translate((x+px)*A.sx,(y-hip)*A.sy);
    A.c.rotate(tilt);A.c.scale(A.sx,A.sy);A.c.translate(0,96);
  }
  function leg(w,sign,x,y,l1,l2){
    // Two flutter beats per arm cycle. The ankle follows the knee with a phase lag.
    const s=w.s,ph=2*s.phase+(sign>0?0:PI),m=.51+.49*s.move;
    const kick=(s.dash?.23:m)*(.51*sin(ph)-.11*cos(2*ph));
    const thigh=.115+kick-.05*(1-m)+.36*s.guard,a=thigh+.29+.30*cos(ph)*m;
    const kx=x-l1*sin(thigh),ky=y+l1*cos(thigh);
    return {kx,ky,a,x:kx-l2*sin(a),y:ky+l2*cos(a)};
  }
  function arc(c,x,y,r,h,a,b,col,width){
    c.beginPath();c.ellipse(x,y,r,h,0,a,b);c.lineWidth=width;c.strokeStyle=col;c.stroke()
  }
  function spot(c,x,y,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
  }
  function pearl(c,x,y,r){
    spot(c,x,y,r,'rgba(101,227,240,.15)');
    arc(c,x,y,r,r,0,tau,'rgba(175,238,246,.65)',.6);
    spot(c,x-r*.31,y-r*.33,r*.33,'rgba(249,255,255,.88)')
  }
  function bubbles(c,x,y,s,t,z,dir,mob){
    const n=FX.low?2:mob?3:7;
    for(let j=0;j<n;j++){
      const q=(t*(.66+.09*(j%3))+j*.382+s.seed)%1;
      const a=q<.07?q/.07:q>.68?(1-q)/.32:1;
      c.globalAlpha=a;
      const u=x+(dir*(mob?0:24+6*s.move)+6*sin(j*3.1+4.2*q+s.seed)-s.move*28*cos(s.a)*q)*z,
            v=y-((mob?22:33)+q*(mob?45:62)+3*sin(j*1.6)+s.move*12*sin(s.a)*q)*z;
      pearl(c,u,v,z*(1.38+1.58*(.5+.5*sin(2.3*j)))*(.68+.48*q))
    }
    c.globalAlpha=1;
  }
  function foam(c,x,y,s,z,r,mob){
    const moving=s.move,ph=s.phase;
    c.save();c.translate(x,y);c.scale(z,z*.63);
    const w=r+4+1.5*sin(ph*1.8);
    if(moving>.12){
      c.save();c.rotate(s.a);
      c.lineCap='round';
      for(let i=0;i<(FX.low?3:6);i++){
        const d=(i+ph*1.56)%6;
        const line=8+d*8,k=r*.69+d*3.7;
        c.globalAlpha=moving*(1-d/6)*.89;
        c.beginPath();
        for(let side=-1;side<2;side+=2){
          c.moveTo(-line+8,k*side);c.quadraticCurveTo(-line,k*side*1.35,-line-10,(k+5)*side);
        }
        c.lineWidth=2.2-d*.19;c.strokeStyle='#bcfff5';c.stroke()
      }
      c.restore()
    }
    for(let k=0;k<(FX.low?2:3);k++){
      const v=w*(.83+.29*k);
      for(let j=0;j<3;j++){
        const a=j*2.094+.53*cos(ph*.83+2.1*k)+.18;
        arc(c,0,3,v,v*.60,a,a+1.32,k===0?'#cfffeecc':k===1?'#92eae9aa':'#c2ffed60',1.52-k*.33)
      }
    }
    c.restore()
  }
  function surface(c,x,y,z,s,r,h,mob,draw){
    // Only clip the actual sprite at the moving surface. Never redraw the scene or affect danger zones.
    const ph=s.phase,deep=s.level===2,surf=y-z*(mob?2:deep?2:4);
    const dy=surf-y+h*z+(deep?sin(ph*1.3)*z:0);
    c.save();c.lineCap='round';foam(c,x,surf,s,z,r,mob);
    c.save();c.beginPath();c.moveTo(x-169*z,surf-207*z);c.lineTo(x-169*z,surf);
    for(let j=-49;j<51;j+=3)c.lineTo(x+j*z,surf+(.86*sin(.26*j+ph)+.42*sin(j*.7))*z);
    c.lineTo(x+169*z,surf);c.lineTo(x+169*z,surf-207*z);c.closePath();c.clip();
    c.translate(0,dy);draw();c.restore();
    c.translate(x,surf);c.scale(z,z);
    c.fillStyle=deep?'rgba(2,78,85,.38)':'rgba(89,187,168,.27)';
    c.beginPath();c.ellipse(0,2,r,3.2,0,0,tau);c.fill();
    arc(c,0,-1,r,4.1,.19,2.94,'#c2fffa',1.35);
    arc(c,0,1,r+4,5,.84,2.22,'#f5fffa',.8);
    for(let i=0;i<3;i++){
      const a=-r+2*r*i/3;
      c.beginPath();c.moveTo(a,.94*sin(ph+i));c.quadraticCurveTo(a+r*.29,.8*cos(ph*.83+i)+1,a+r*.49,.38*sin(i+ph));
      c.lineWidth=1.28;c.strokeStyle=i===1?'#f4fffc':'#99e4db';c.stroke()
    }
    const count=FX.low?4:s.move>.2?12:6;
    for(let j=0;j<count;j++){
      const f=(ph*.67+j*.36)%1,side=j%2?1:-1;
      spot(c,side*(r*(.77+.48*f)+3*sin(j)),1-4*f*(1-f)*(2.8+7*s.move),.63+.49*sin(j*1.66),'#e3fffa')
    }
    c.restore()
  }
  function unit(c,g,u,al,t,dt,selfMark){
    const sub=!!g.ql?.sub,wx=lerp(u.px,u.x,al),wy=lerp(u.py,u.y,al);
    const dep=sub?3:g.ql?QGeo.water(wx,wy):0;
    // 骑着蹚浅水：只湿马蹄，人和坐骑照常画。刚踩进深水、还没收起坐骑的那一瞬也按浅水画。
    const ride=!!g.ql&&!sub&&u.team===0&&u.alive&&!!khRider(g,u),wet=ride?min(1,dep):dep;
    if(!wet||!u.alive)return drawUnit(c,g,u,al,t,dt,selfMark);
    const [x,y]=W2S(wx,wy),z=VIEW.z,r=rs(u),mob=u.team===1;
    const s=state(u,t,dt,wet,u.moving);
    const previous=r.qsw;
    if(!mob&&!ride)r.qsw=s;
    try{
      if(sub){
        c.save();
        if(mob)c.translate(0,z*(-4+2.2*sin(s.phase)));
        drawUnit(c,g,u,al,t,dt,selfMark);
        bubbles(c,x,y,s,t,z,r.dir||1,mob);
        c.restore();
        if(selfMark)selfMark.top+=z*(.5+7*s.move-7*(s.guard||0));
      }else{
        const h=mob?(u.mob==='zhenyuan'||u.mob==='shuima'?10:u.mob==='heluo_s'?1:3):wet===2?20:8;
        const w=mob?max(10,u.r*1.23):ride?33:wet===2?18:16;
        surface(c,x,y,z,s,w,h,mob,()=>drawUnit(c,g,u,al,t,dt,selfMark));
        if(selfMark&&!ride){selfMark.tile=null;selfMark.top=y-z*(wet===2?57:70)}
      }
    }finally{if(!mob&&!ride)r.qsw=previous}
  }
  function pet(c,g,u,x,y,o){
    const dep=g?.ql?.sub?3:g?.ql?QGeo.water(u.x,u.y):0;
    if(!dep)return drawDy(c,x,y,'tiangou',o);
    const s=state(u,o.t,.016,dep,u.mv>.2),z=VIEW.z;
    if(dep===3){
      // The hunter companion paddles independently instead of standing on the lake bed.
      c.save();c.translate(x,y+z*(-14+2.7*sin(s.phase)));c.rotate(o.dir*(.12*cos(s.phase)-.12));
      o.walk=s.phase*1.42;o.mv=1;drawDy(c,0,0,'tiangou',o);c.restore();
      bubbles(c,x,y,s,o.t,z,o.dir,true)
    }else surface(c,x,y,z,s,14,dep===2?13:6,true,()=>drawDy(c,x,y,'tiangou',o))
  }
  function npc(c,g,u,x,y,L,o){
    const dep=g?.ql?.sub?3:g?.ql?QGeo.water(u.x,u.y):0;
    if(!dep)return drawHuman(c,x,y,L,o);
    const s=state(u,o.t,.016,dep,!!o.mv);
    o.qsw=s;
    if(dep===3){
      drawHuman(c,x,y,L,o);bubbles(c,x,y,s,o.t,o.s,cos(o.a)<0?-1:1,false)
    }else surface(c,x,y,o.s,s,17,dep===2?20:8,false,()=>drawHuman(c,x,y,L,o))
  }
  function water(c,g,t){
    if(!g.ql?.sub)return;
    c.save();
    // Sparse suspended motes, drawn before all telegraphs and nameplates.
    const n=FX.low?12:29,z=VIEW.z;
    for(let i=0;i<n;i++){
      const x=((i*103.413+sin(i+t*.72)*9-CAM.x*z*.61)%LW+LW)%LW;
      const y=((i*61.891-t*(5+i%9)-CAM.y*z*.43)%LH+LH)%LH;
      c.globalAlpha=.42+.19*cos(t*.77+i*7);
      if(i%6===0)pearl(c,x,y,1.74);
      else spot(c,x,y,.65+i%3*.24,'#c3fafa')
    }
    c.restore()
  }
  return {unit,water,npc,pet,leg,spine,rig};
})();

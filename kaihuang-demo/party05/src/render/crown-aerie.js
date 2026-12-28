// 断桥到破晓。基准固定在城台中心，龙颚才是移动的战斗锚点。
// 以下的点都用投影后的场地单位，只有地面 y 要乘 KY。
const crownAerie=(()=>{
  const active=g=>!!(g.crownClimb&&(g.night?.breach||g.crownFallen?.breach));
  const {piece,segment,sound,debris}=crownSiege;
  const {sin,cos,abs,max,min}=Math, ax=5850,ay=-960;
  const ease=(d,l=0,h=1)=>rqSoft((d-l)/(h-l)),age=(t,s)=>s?t-s:-100;
  const pulse=(d,a,b,c,e)=>ease(d,a,b)*(1-ease(d,c,e));
  const scene=g=>(g.crownFallen||g.night).breach;
  function camera(g,x,y){
    const t=g.t,m=scene(g),a=t-m.start,fly=ease(a,0,1.1);
    const out=ease(age(t,m.breakAt),.15,2.3),land=ease(age(t,m.fallAt),.93,3.2);
    const heart=ease(age(t,m.heartAt),0,1.25),dead=ease(age(t,g.crownFallen?.t),.6,2.8);
    const z=min(.398-.063*fly+.027*out+.052*land+.027*heart-.072*dead,LW/(1910+340*fly-355*land),LH/(990+174*fly-224*land));
    const base=lerp(-1140+(y+925)*.12,-1254,fly)+out*108+land*148-76*heart-54*dead;
    const fx=5850+(x-ax)*(.21-.12*fly-.046*land);
    return [clamp(fx,x-.18*LW/z,x+.20*LW/z),max(base,y-LH*.267/(z*KY)),z]
  }
  function tremor(g){
    const t=g.t,m=scene(g);
    function impact(obj,d,v,key,k=1){
      if(!obj||d<0||d>.54)return;
      const q=v*(1-d/.54)**2;
      CAM.sy+=q*cos(d*46);CAM.sx+=q*.53*sin(d*59);
      sound(obj,d,key,k)
    }
    impact(m,t-m.start-.44,2,'roar');
    impact(m,age(t,m.breakAt),8,'quake',1.3);
    impact(m,age(t,m.hitAt),3,'smash');
    for(let i=0;i<2;i++)impact(m.broken,age(t,m.broken[i]),4,i?'boom':'clang',1.17);
    impact(m,age(t,m.fallAt),1,'shock');
    impact(m.broken,age(t,m.landAt),9,'quake',1.4);
    impact(m.palm,age(t,m.palm?.hit),5,'smash',1.2);
    impact(m.grip,age(t,m.grip?.hit),4,'smash',1.1);
    impact(m.bite,age(t,m.bite?.t),2,'swing');
    for(const o of m.sweep)impact(o,t-o.hit,1,'shock');
    for(const o of m.bells||[])impact(o,age(t,o?.t),2,'clang',.87);
    impact(m.bells,age(t,m.heartAt),5,'roar');
    impact(g.crownFallen,age(t,g.crownFallen?.t),7,'boom',1.4);
    impact(g.crownFallen,age(t,g.crownFallen?.t)-1.38,5,'quake')
  }
  function light(c,g,n,x0,y0,x1,y1){
    const m=n.breach,t=g.t;
    // 起飞时龙腹仍在城墙后。爪子松开且下缘彻底越过垛口才移至前景。
    if(t-m.start<1.03){
      const k=pose(g,g.byId[g.crownClimb.id],m);
      c.save();c.translate(ax,ay);c.scale(1,1/KY);
      c.translate(k.x,k.y);c.rotate(k.angle);c.scale(k.size,k.size);
      for(const s of [-1,1])wing(c,g,n,s,k);
      haunch(c,g,k);chest(c,g,k);c.restore()
    }
    const fire=ease(age(t,m.landAt),.24,2.3),rage=ease(age(t,m.rageAt),0,2.7);
    const heart=ease(age(t,m.heartAt),0,1.1),dawn=ease(age(t,g.crownFallen?.t),0,2.45);
    c.save();c.globalCompositeOperation='screen';
    c.globalAlpha=(fire*.37+rage*.33+heart*.25)*(1-dawn);
    crownFire(c,ax,ay-264,1260,heart?'#fa2b1dea':'#ed5428af');
    if(rage){
      c.globalAlpha=rage*.68;
      for(const s of [-1,1])crownFire(c,ax+s*768,ay-620,690,'#ff933c91')
    }
    if(dawn){
      c.globalAlpha=dawn*.87;const L=c.createLinearGradient(0,y0,0,ay);
      L.addColorStop(0,'#ffd986');L.addColorStop(1,'#ffc08a00');c.fillStyle=L;c.fillRect(x0,y0,x1-x0,ay-y0)
    }
    c.restore()
  }
  // 断裂的碎片各自有抛物线和角速度，溅起后受重力回落。
  function burst(c,x,y,d,r,cold=false){
    if(d<0||d>1.44)return;
    c.save();c.translate(x,y);
    c.globalAlpha*=1-ease(d,0,.68);
    crownFire(c,0,0,r*1.45,cold?'#fff6b8fc':'#ff4703f8');
    crownFire(c,0,0,r*.74,'#fff9bbf5');
    c.restore();c.save();c.translate(x,y);
    for(let i=0;i<(FX.low?23:57);i++){
      const p=d*(.72+(i*17%15)/20);if(p>=1)continue;
      const a=i*2.399,u=r*(.54+(i*31%17)/16),l=(3+i%6)*(1-p);
      c.save();c.translate(u*p*cos(a),u*p*(sin(a)-.72)+r*1.07*p*p);
      c.globalAlpha*=1-p*p;c.rotate(a+p*(i%15));
      c.fillStyle=i%4===0?'#2e172d':i%3?'#ff9c20':'#fff8b8';
      c.beginPath();c.moveTo(-l,0);c.lineTo(0,-l*(1+i%5));c.lineTo(l,1);c.lineTo(-l,l);c.fill();
      c.restore()
    }
    c.restore()
  }
  function shock(c,x,y,d,r){
    if(d<0||d>.82)return;
    c.save();c.translate(x,y);c.scale(1,KY);
    for(let i=0;i<2;i++){
      const p=(d-i*.15)/.67;if(p<0||p>=1)continue;
      c.globalAlpha=.78*(1-p);c.beginPath();c.arc(0,0,35+r*p,0,TAU);
      c.strokeStyle='#fe560683';c.lineWidth=37*(1-p);c.stroke();
      c.strokeStyle='#ffe391';c.lineWidth=6*(1-p);c.stroke()
    }
    c.restore()
  }
  function wind(c,m,t){
    for(const s of m.sweep){
      const d=t-s.hit,windup=ease(t-s.t0,0,1.68);
      if(d>.43)continue;
      c.save();c.translate(s.x-ax,(s.y-ay)*KY);c.scale(s.side,1);
      const x=clamp((d+.09)/.38,0,1)*s.len;
      c.globalAlpha=windup*(1-ease(d,.18,.4));
      for(let i=-1;i<=1;i++){
        const a=i*16+(d<-.09?sin(t*15+i)*4:0);
        c.beginPath();c.moveTo(x-44+a,-70);c.quadraticCurveTo(x+85+a,0,x-60+a,54);
        c.quadraticCurveTo(x+61+a,0,x-44+a,-70);c.fillStyle=i?'#90eff8ac':'#edffff';c.fill()
      }
      c.restore()
    }
  }
  // 所有抓地/扣城动作先把世界坐标转换回胸骨空间。翼根钉在城垛时，
  // 身体可以独立平移、旋转，承担位移的是肩和翼肘之间的两节翼骨。
  function local(k,x,y){
    const dx=(x-k.x)/k.size,dy=(y-k.y)/k.size;
    return [dx*cos(k.angle)+dy*sin(k.angle),dy*cos(k.angle)-dx*sin(k.angle)]
  }
  function wing(c,g,n,s,k){
    const m=n.breach,t=g.t,d=age(t,m.broken[s<0?0:1]),snap=ease(d,.02,.78);
    const {a,grip,fly,drop,flap,rage,die,br}=k;
    const tuck=ease(a,4.25,5.2)*(1-ease(br,.17,1.13));
    const slack=ease(k.death,.78+(s+1)*.14,1.92+(s+1)*.15);
    const [gx,gy]=local(k,370*s,-83*KY-18);
    const strike=m.sweep.find(o=>o.side===s),blade=strike?pulse(t-strike.hit,-1.7,-.26,-.09,.42):0;
    const pinned=grip*(1-snap);
    const x=lerp(166+26*fly+15*drop+36*slack,gx*s,pinned);
    const y=lerp(-19-43*tuck+21*snap+18*drop+18*slack+5*flap,gy,pinned);
    const row=khVistaPic(g,'grasp'),bare=khVistaPic(g,'wyrm'),torn=khVistaPic(g,'torn');
    const flex=sin(t*1.52+s*.38)*(.038-.025*snap)*(1-die);
    const slam=age(t,m.slamAt);
    const strikeDown=pulse(slam,0,.097,.16,.46)*pinned;
    const lift=flap*(.53+.27*k.air)+tuck*.46+blade*.45-strikeDown*.37;
    const rip=sin(snap*PI)*.24, loose=s<0?.055:-.068;
    const hinge=flex+lift+.065*pinned+rip+snap*(-.734+loose+.085*rage+.17*k.howl)-slack*.29;
    const w=553+102*fly-172*pinned-172*snap-77*drop-220*tuck-73*slack;
    const h=218+93*fly+25*pinned+47*flap-80*snap-18*drop-52*tuck-64*slack;
    c.save();c.scale(s,1);
    // 翼膜图集最末的骨节位于 92%,85% 处，禁止绕图框中心转动。
    c.save();c.translate(x,y);c.scale(-1,1);c.rotate(hinge);
    piece(c,d>=.08&&torn?torn:bare,1,-w*.92,-h*.85,w,h);
    c.restore();
    const root=108,ry=-16;
    const ex=lerp(root,x,.56)+14,ey=lerp(ry,y,.51)-63-22*blade+36*snap;
    const hull=c.createLinearGradient(x,y,root,ry);
    hull.addColorStop(0,'#301425');hull.addColorStop(.28,'#661a29');hull.addColorStop(.59,'#41192b');hull.addColorStop(1,'#1a1020');
    c.beginPath();c.moveTo(root,ry-4);c.lineTo(ex,ey);c.lineTo(x+3,y-11);
    c.quadraticCurveTo(x-38,y+49,150,92);c.lineTo(root,ry);c.fillStyle=hull;c.fill();
    // 膜内骨纹从近端向外收束。使用原翼膜纹理并裁在受力弧线上。
    if(bare&&pinned>0&&x>root+46){
      c.save();c.clip();
      const W=bare.naturalWidth*.5,H=bare.naturalHeight*.5;
      c.globalAlpha*=pinned*.83;
      c.drawImage(bare,W*1.50,H*.39,W*.262,H*.29,root,ey,x-root+5,Math.max(y+56,105)-ey);
      c.restore()
    }
    segment(c,row,ex,ey,root,ry,147);
    segment(c,row,x,y,ex,ey,122);
    piece(c,row,3,ex-82,ey-73,167,153);
    piece(c,row,3,x-62,y-71,133,133);
    if(d>.08&&d<2.1){
      c.save();c.globalAlpha*=1-ease(d,.13,2.1);
      crownFire(c,x,y,78,'#ef4705c0');c.restore()
    }
    c.restore()
  }
  // 腰胯、后腿与尾巴共用一张原画，与胸甲在髋骨处交叠。
  // 俯冲收腿，冲断桥面后下身沉入断口，绝不让胸甲的尖端悬浮在空中。
  function haunch(c,g,k){
    const loose=ease(k.a,.49,1.23)*(1-ease(k.drop,.33,.81));
    if(!loose)return;
    const tuck=ease(k.a,4.28,5.34),hang=ease(k.br,.25,1.4);
    const w=(718+159*k.air-55*tuck)*(1-.24*k.drop);
    const h=242+470*k.air+224*hang+78*k.high-123*k.drop;
    const base=30+10*k.air+14*tuck-42*hang+32*k.drop;
    c.save();c.globalAlpha*=loose;
    c.translate(0,base);
    c.rotate(-k.angle*.56+.085*sin(3.96*k.t)*k.air-.083*k.lean);
    c.scale(w,h);c.translate(-.5,-.36);
    c.beginPath();c.moveTo(.27,.427);c.lineTo(.73,.427);c.lineTo(.73,.71);
    c.lineTo(.84,.82);c.lineTo(.84,1);c.lineTo(.19,1);c.lineTo(.19,.71);c.lineTo(.27,.61);c.closePath();c.clip();
    piece(c,khVistaPic(g,'torn'),0,0,0,1,1);c.restore()
  }
  function joint(c,g,n,s,k){
    const t=g.t,m=n.breach,d=age(t,m.broken[s<0?0:1]),u=g.byId[n.cast?.parts?.[s<0?1:2]];
    const x=370*s,y=-83*KY-18;
    if(u?.alive&&n.cast.kind==='wing'){
      c.save();c.translate(x,y);
      const heat=.5+.5*cos(t*8);
      crownFire(c,0,0,92+heat*20,'#ff501add');
      ntThroneGem(c,0,0,47+3*heat,'#ffd575');ntThroneGem(c,0,0,34,'#b50e19');
      c.lineWidth=6;c.strokeStyle='#2c1522';c.beginPath();c.arc(0,0,51,0,TAU);c.stroke();
      c.lineWidth=4;c.strokeStyle='#ffbf4b';c.beginPath();c.arc(0,0,51,-PI/2,-PI/2+TAU*u.hp/u.hpMax);c.stroke();
      c.restore()
    }
    const force=age(t,m.slamAt);
    if(u?.alive&&n.cast.kind==='wing'&&force>=0&&force<.46)shock(c,x,y,force*1.75,126);
    burst(c,x,y,d,203);if(d>=0&&d<.85)shock(c,x,y,d,201)
  }
  function pose(g,b,m){
    const t=g.t,a=t-m.start,br=age(t,m.breakAt),fall=age(t,m.fallAt),land=age(t,m.landAt);
    const rage=age(t,m.rageAt),heart=age(t,m.heartAt),death=age(t,g.crownFallen?.t);
    const fly=ease(a,.28,1.59),dive=ease(a,4.37,5.4),up=ease(br,0,1.16),grip=ease(br,.9,2.4);
    const drop=ease(fall,.05,2.5),high=pulse(fall,.01,.96,.98,2.5);
    const beat=age(t,m.beatAt),bite=age(t,m.bite?.t);
    const air=fly*(1-dive),roar=pulse(a,.1,.53,.83,1.43);
    const l=ease(age(t,m.broken[0]),0,.65),r=ease(age(t,m.broken[1]),0,.65);
    const lean=(l-r)*(1-drop),chest=ease(rage,0,1.52),core=ease(heart,0,1.05);
    const tired=ease(land,1.33,3.68),die=ease(death,.24,1.49);
    const flap=(pulse(a,.05,.48,.48,.94)*.49+(1-dive)*fly*(.086+.49*sin(6.45*a-1.56))+.24*pulse(a,4.8,5.36,5.4,5.86)
       +up*(1-grip)*.38+high*.24);
    const bank=pulse(a,1.13,2.13,2.24,3.31)-pulse(a,3.22,4.22,4.39,5.34);
    const live=1-die;
    const inhale=pulse(bite,-1.21,-.39,-.23,.045)*live;
    const lung=pulse(bite,-.24,.023,.15,.94)*live;
    const howl=(pulse(rage,0,.6,.85,1.83)+pulse(heart,0,.52,.81,1.77)+pulse(beat,-.28,.035,.2,.9))*live;
    const lift=pulse(death,0,.31,.42,1.32),crash=ease(death,.7,1.375);
    const stagger=pulse(land,.04,.13,.22,.94);
    const latch=pulse(age(t,m.chain?.latched),0,.14,.21,.91);
    const force=m.crushAt?pulse(t-m.crushAt,-1.25,-.25,-.18,.22)*lean:0;
    const arms=[m.palm,m.grip].reduce((sum,q)=>q?sum+q.side*pulse(t-q.hit,-1.79,-.44,-.27,.21):sum,0)*live;
    const x=air*451*bank+lean*(59-37*latch)+high*65*sin(fall*3)
      -force*27+arms*23+lung*clamp(((m.bite?.x||ax)-ax)*.32,-38,38)+tired*live*16*sin(t*.83)-39*crash;
    const launch=148*pulse(a,.29,1.04,1.18,2.11)-17*pulse(a,0,.19,.22,.52);
    const y=KY*(b.y-ay)-86+sin(t*2)*(6+3*tired)*live-launch+air*(-57+22*sin(a*4.34))+
      104*dive-177*up+94*grip-169*high-70*drop-42*tired-12*chest+
      28*stagger-25*howl-27*inhale+41*lung-26*abs(arms)-19*abs(force)+11*latch
      -28*lift+55*crash+14*pulse(death,1.25,1.38,1.45,1.74);
    const angle=bank*-.38+lean*(.176-.124*latch)+.216*high*cos(fall*3)-.041*stagger
      +.035*sin(t*1.38)*tired*live-.097*arms-.106*crash;
    const size=1-.426*fly+.426*dive-.13*up+.13*grip-.17*high+.08*drop+.055*stagger+.027*lung;
    return {x,y,a,t,air,angle,size,br,fly,grip,land,drop,flap,rage:chest,core,roar,beat,bite,tired,
      die,death,heart,fall,high,rise:rage,lean,hit:age(t,m.hitAt),howl,inhale,lung,lift,crash,stagger}
  }
  function claws(c,g,m,k,s,front){
    const {a,t,air,fly,grip,land,drop,y,death,die}=k;
    const img=khVistaPic(g,'grasp');
    const hold=m.grip?.side===s&&t>=m.grip.t0&&t<m.grip.end+.86;
    const p=hold?m.grip:m.palm?.side===s?m.palm:null;
    const h=p?t-p.hit:-100;
    const reach=(hold?pulse(t,p.t0,p.hit,p.end,p.end+.85):pulse(h,-1.75,-.24,.23,.93))*(1-die);
    if(front!==!!reach)return;
    const slap=pulse(a,4.52,5.4,5.56,6.54);
    const fold=ease(a,.38,1.18);
    const load=pulse(h,hold?p.t0-p.hit:-1.85,hold?-.32:-.48,-.25,0)*(1-die);
    const knock=pulse(h,-.14,.03,.06,.54)*(1-die);
    const slip=ease(death,.22+.12*s,1.37+.09*s);
    const hook=pulse(k.fall,.23,1.31,1.39,2.5);
    const [wx,wy]=local(k,(178+89*slip)*s,57+34*slip);
    const [px,py]=p?local(k,p.x-ax,(p.y-ay)*KY):[0,0];
    const clawX=295-95*fold-65*slap+39*grip-54*hook;
    const w=194-40*fold+34*slap-5*drop+39*reach-(hold?31*reach:0);
    const x=lerp(lerp(clawX,wx*s,drop),s*px,reach)+load*63;
    const elbow=237+54*slip;
    let v=lerp(57-sin(t*2)*6,83-42*grip-102*hook+57*slap,fold);
    v=lerp(v,wy-33,drop);
    v=lerp(v,py-(hold?74:45),reach)-218*load+16*knock;
    const ex=lerp(273,elbow,fold)+reach*(x-elbow)*.38,ey=lerp(-22,v*.4,drop)+reach*46-hook*68-49*load;
    c.save();c.scale(s,1);
    segment(c,img,ex,ey,101,-25,145-drop*25);
    piece(c,img,3,ex-83,ey-86,166,166);
    segment(c,img,ex,ey,x,v-34,121-drop*15);
    c.save();c.translate(x,v);c.rotate(load*.57-.173*fold+.15*slap-.69*slip);
    piece(c,img,0,-w*.5,-w*.66,w,w*1.03);c.restore();c.restore()
  }
  function chest(c,g,k){
    const {t,grip,drop,rage,core,heart,death,die}=k;
    const beat=(.5+.5*sin(t*8))**3;
    const torso=khVistaPic(g,'wyrm'),plate=khVistaPic(g,'grasp'),shattered=khVistaPic(g,'torn');
    const w=452-42*drop,h=358-44*grip+20*drop-68*ease(k.a,1.02,1.62)*(1-grip)-103*k.crash;
    const cy=47-33*grip-6*drop+19*core;
    c.save();c.translate(0,cy);
    if(core<1||die>0||!shattered)piece(c,torso,3,-w/2,-h*.39,w,h);
    if(core>0){
      c.save();c.globalAlpha*=core*(1-die);
      const w2=w*(1+.042*beat*(1-die));
      piece(c,shattered,3,-w2*.5,-h*.42,w2,h);
      c.globalCompositeOperation='lighter';
      c.globalAlpha*=(1-die)*(.4+.5*beat);
      crownFire(c,0,-1,126,'#ff3501e9');crownFire(c,0,-8,35,'#fff79fff');
      c.restore()
    }
    if(die){
      c.save();c.globalAlpha*=die;
      crownFire(c,0,-25,128,'#120f1aff');c.restore()
    }
    c.restore();
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      const x=187-51*drop+19*core;
      c.translate(x,-5-13*core);
      c.rotate(-.18*rage-.31*core);
      piece(c,plate,3,-117,-95,235-43*drop,196);c.restore()
    }
    return cy
  }
  function head(c,g,m,k){
    const {t,a,fly,drop,grip,land,rage,core,high,die,death,bite,beat,lung,howl,inhale}=k;
    const skin=khVistaPic(g,'maw'),old=khVistaPic(g,'wyrm');
    // 低速加载或切回游戏时，等颈部与头部贴图都可用再绘制，下一帧会继续尝试。
    if(!skin||!old)return;
    const bruise=age(t,max(0,g.night?.sunAt||0,...(m.bells||[]).map(q=>q?.t||0)));
    const [tx,ty]=m.bite?local(k,m.bite.x-ax,((m.bite.y||ay)-ay)*KY):[0,0];
    const turn=clamp(tx*.008,-1,1)*pulse(bite,-1.2,-.29,.21,.94);
    const swing=s=>s&&t<s.hit+.85?pulse(t-s.hit,-1.8,-.32,.06,.81)*s.side:0;
    const reel=pulse(bruise,0,.28,.31,.86),snap=pulse(bite,-.37,-.17,-.082,.037)+.48*pulse(bite,.13,.23,.28,.45);
    const gaze=turn*.77+.57*(swing(m.palm)+swing(m.grip))+.26*sin(t*1.34)*grip+.61*k.lean;
    const roar=k.roar+pulse(a,4.21,5.3,5.8,6.63)+howl+snap+high+inhale*.44+
      pulse(k.hit,-.27,.03,.23,.61)+reel+abs(k.lean)*.46+pulse(death,0,.19,.39,.76);
    const size=282-38*grip+27*drop-27*rage-28*core+26*lung+11*min(1,roar)+25*die;
    const ox=12*sin(1.8*t)+68*gaze+79*core;
    const oy=-63+cos(2.21*t)*6-24*k.roar+fly*21+grip*19+26*drop+23*k.tired
      -91*rage-44*core-20*howl-22*reel-30*inhale-36*k.lift;
    const dx=lerp(lerp(ox,clamp(tx,-194,194),lung),-66,die);
    const dy=lerp(lerp(oy,clamp(ty-size*.31,13,166),lung),73,die);
    c.save();
    crownSiege.spine(c,skin,core*48,-22,dx,dy,1.14+.095*lung,26*sin(t*.86)*(1-die)+16*core);
    c.translate(dx,dy);c.rotate((-gaze*.33+.038*sin(t*1.7))*(1-die)+.08*core+.57*die);
    const broken=death>.45&&khVistaPic(g,'torn');
    if(broken)piece(c,broken,2,-size/2,-size/2,size,size);
    else if(abs(gaze)>.81&&roar>.6){
      c.scale(-Math.sign(gaze),1);piece(c,skin,2,-size/2,-size/2,size,size)
    }else piece(c,roar>.61?old:skin,roar>.23&&roar<=.61?1:0,-size/2,-size/2,size,size);
    if(roar>.2&&death<.45){
      c.globalCompositeOperation='lighter';c.globalAlpha*=min(1,roar);
      crownFire(c,0,size*.18,67,'#ff590ec3');
      crownFire(c,0,size*.18,26,'#ffa224ec')
    }
    c.restore()
  }
  function paint(c,g,b,n,front){
    // 翼膜、前爪和颈甲分图并行请求，缺图时保留原地面和机制预警。
    const body=khVistaPic(g,'wyrm'),neck=khVistaPic(g,'maw'),claw=khVistaPic(g,'grasp');
    khVistaPic(g,'torn');
    const m=n.breach,k=pose(g,b,m),{t,air,a,br,death,land,fall,grip,rage,core}=k;
    const [x,y]=W2S(ax,ay);c.save();c.translate(x,y);c.scale(VIEW.z,VIEW.z);
    if(!front){
      c.save();c.translate(k.x*.64,47*air-105*(1-air));
      c.fillStyle='rgba(12,6,28,'+(.28*air)+')';
      c.beginPath();c.ellipse(0,0,461-178*air,78,0,0,TAU);c.fill();c.restore();
      shock(c,0,5,br,598);shock(c,0,56,land,679);
      if(n.drake){
        c.save();c.translate(b.x-ax,(b.y-ay)*KY);crownSiege.pressure(c,g,b,n);c.restore()
      }else shock(c,0,46,k.beat,621);
      if(m.palm)shock(c,m.palm.x-ax,(m.palm.y-ay)*KY,t-m.palm.hit,184);
      if(m.grip)shock(c,m.grip.x-ax,(m.grip.y-ay)*KY,t-m.grip.hit,109);
      if(rage)shock(c,0,0,k.rise,635);
      if(k.drop){
        c.save();c.globalAlpha*=k.drop;
        c.fillStyle='#160f1dc7';
        for(const s of [-1,1]){
          const spread=ease(k.death,.23+.12*s,1.39+.09*s);
          const hand=s*(178+spread*89);
          const raised=m.palm?.side===s&&abs(t-m.palm.hit+.47)<.63;
          c.save();if(raised)c.globalAlpha*=.41;
          c.beginPath();c.ellipse(hand,55+34*spread,89,22,0,0,TAU);c.fill();c.restore();
          c.save();c.globalAlpha*=.46;
          c.beginPath();c.ellipse(s*404,79+21*spread,134,25,s*.22,0,TAU);c.fill();c.restore();
        }
        c.restore()
      }
      if(k.drop){c.save();c.globalAlpha*=1-k.die;crownFire(c,0,-118,402+44*cos(t*2.56),core?'#ff171577':'#fe470e67');c.restore()}
    }
    if(!body||!neck||!claw){c.restore();return}
    let cy=0;
    c.save();c.translate(k.x,k.y);c.rotate(k.angle);c.scale(k.size,k.size);
    if(!front){
      if(a>=1.03)for(const s of [-1,1])wing(c,g,n,s,k);
      if(a>=1.03)haunch(c,g,k);
      if(a>=1.03)cy=chest(c,g,k)
    }
    for(const s of [-1,1])claws(c,g,m,k,s,front);
    if(!front){
      head(c,g,m,k);
      // 胸甲最后一层留到四钟齐鸣。光锁的四个结与实际接光进度对应。
      if(n.stage===3&&b.hp<=ntFloor(n,b)&&n.lights<4){
        c.save();c.translate(0,cy+61);c.scale(.89,.72);
        for(let i=0;i<4;i++){
          c.save();c.rotate(PI*.5*i+t*.48);
          c.beginPath();c.arc(0,0,83,.075,PI/2-.075);
          c.lineWidth=6;c.strokeStyle=m.bells[i]?'#ffdb57':'#6dcbff';c.stroke();
          ntThroneGem(c,0,-83,15,m.bells[i]?'#ffc126':'#4384c6');c.restore()
        }
        c.restore()
      }
    }
    c.restore();
    if(!front){
      // 毒牙合拢时只在实际落口点出现一小圈冲击。
      if(m.bite&&k.bite>=0&&k.bite<.4){
        const bx=m.bite.x-ax,by=((m.bite.y||ay)-ay)*KY;
        shock(c,bx,by,k.bite*2,94)
      }
      for(const s of [-1,1])joint(c,g,n,s,k);
      wind(c,m,t);
      const heartY=k.y+(cy+61*(1-core))*k.size;
      if(m.rageAt)crownChimes(c,g,n,heartY);
      burst(c,0,heartY,k.heart,316);
      if(death>=0){
        burst(c,0,heartY,death,484,true);burst(c,-89,heartY,death-.13,295);
        shock(c,0,heartY,death,834);shock(c,0,40,death-1.37,524);
        for(const s of [-1,1])debris(c,116*s,46,death-1.38)
      }
      if(land>=0)for(const s of [-1,1])debris(c,s*130,62,land);
      if(grip>0)for(const s of [-1,1])debris(c,s*370,-69,k.hit)
    }else if(m.palm)debris(c,m.palm.x-ax,(m.palm.y-ay)*KY,t-m.palm.hit);
    c.restore()
  }
  return {active,camera,tremor,light,paint}
})();

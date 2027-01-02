// 使用本次采集的实际读条比例。肩、肘和双手与工具共用一副坐标，地面脚点不动。
// lean 绕髋转，dip 屈膝，grip 为近手，angle 从正上方顺时针量。只传递绘制数据。
function workPose(skill,p){
  const span=(a,b)=>ease((p-a)/(b-a));
  const bell=(a,b,c,d)=>span(a,b)-span(c,d);
  let lean=0,dip=0,shift=0,nod=0,gx=0,gy=0,angle=0,gap=0,free,hit=-1,cast=0,tug=0;
  if(skill==='mine'||skill==='wood'){
    // 第一击探点，第二击落得更深。伐木平肩切入，采矿高举过肩。
    const wood=skill==='wood',second=p>=.47,u=second?(p-.47)/.53:p/.47;
    const lift=ease(u/.34),down=ease((u-.34)/.218),recover=ease((u-.65)/.35);
    const prep=lift-down,strike=down-recover,follow=ease((u-.54)/.12)-recover;
    const load=second?1:.86;
    lean=.05-(wood?.145:.19)*prep+(.32*load+.05)*strike+.055*follow;
    dip=4-5*prep+(wood?14:21)*load*strike+6*follow;
    shift=3-9*prep+12*strike-4*follow;
    nod=.045+.1*prep-.092*strike;
    gx=39+(wood?15:21)*prep+14*strike-7*follow;
    gy=-104-(wood?39:65)*prep+(wood?7:16)*strike+4*follow;
    angle=.52+(wood?-.26:-.49)*prep+(wood?.97:1.04)*strike+.04*follow;
    gap=33+13*prep-9*strike;
    hit=(u-.535)/.39
  }else if(skill==='herb'){
    // 一手拨开叶片，另一手兜住茎根。切断后再向胸前提起。
    const crouch=bell(.02,.33,.68,.99),reach=bell(.15,.46,.54,.84),pull=bell(.5,.76,.8,1);
    lean=.03+.39*crouch+.17*reach-.09*pull;
    dip=38*crouch+4*reach;shift=-4*crouch+12*reach;
    nod=.16*crouch-.13*pull;
    gx=19+30*reach+10*pull;gy=-92+16*crouch-22*pull;
    angle=.81-.22*reach-.28*pull;
    free=[57+35*reach,-85+4*crouch-50*pull];hit=(p-.53)/.38
  }else if(skill==='skin'){
    const brace=bell(0,.265,.74,1),slide=bell(.26,.43,.45,.57)+bell(.59,.76,.79,.99);
    lean=.04+.5*brace-.145*slide;
    dip=40*brace-6*slide;shift=7*brace-10*slide;
    nod=.09*brace+.045*slide;
    gx=25+30*brace-43*slide;gy=-91+25*brace-12*slide;
    angle=.72+.36*brace-.4*slide;
    free=[47+33*brace,-90+21*brace];hit=p<.57?(p-.29)/.23:(p-.62)/.23
  }else if(skill==='search'){
    // 摸首领的尸体。蹲低身子，两手轮流往里掏三下，末了攥着东西提起来。
    const crouch=bell(0,.17,.8,1),dig=crouch*Math.sin(p*19),lift=bell(.76,.9,.94,1);
    lean=.05+.56*crouch-.24*lift;
    dip=50*crouch-12*lift;shift=9*crouch-6*lift;
    nod=.14*crouch-.1*lift;
    gx=27+33*crouch+13*dig-10*lift;gy=-90+34*crouch+9*dig-44*lift;
    angle=.9;
    free=[49+36*crouch-13*dig-16*lift,-88+34*crouch-9*dig-20*lift];hit=(p-.74)/.25
  }else{
    // 后摆、甩竿、等漂、扬竿收线。漂的位置在目标水面，不随手腕晃动。
    const wind=bell(0,.1,.11,.21),load=bell(.11,.24,.69,.855),pull=bell(.705,.83,.885,1);
    const breathe=load*Math.sin(p*27);
    cast=span(.135,.282)-span(.73,.97);tug=bell(.625,.704,.715,.797);
    lean=.02-.18*wind+.15*load-.21*pull+.045*tug;
    shift=7*load-9*pull;dip=5*load+9*tug+2*breathe;
    nod=.093*load-.08*pull;
    gx=26+14*wind+12*load;gy=-104-44*wind-17*load-42*pull+3*breathe+9*tug;
    angle=.55-.49*wind+.62*load-.46*pull+.13*tug+.025*breathe;
    gap=27
  }
  return {skill,p,lean,dip,shift,nod,gx,gy,angle,gap,free,hit,cast,tug,spine,workHands}
}
function spine(A){
  const w=A.work,{lean,shift:x,dip:y}=w,{sx,sy,c}=A;
  const co=Math.cos(lean),si=Math.sin(lean);
  function foot(u,v){
    const dx=u-x,dy=v-y+96;
    return [co*dx+si*dy*sy/sx,co*dy-si*dx*sx/sy-96]
  }
  A.pose={female:!!A.heroFace?.female,step:0,swing:0,breath:0,wind:0,strike:0,recover:0,energy:0,lean,x,y,pivot:96,foot};
  c.translate(x*sx,(y-96)*sy);c.rotate(lean);c.scale(sx,sy);c.translate(0,96)
}
// 运动中的铠袖、皮护腕和布袖各用对应职业的衣料，并继续接受原来的装备染色。
function workArm(A,x,y,u,v,near){
  const {c,role,X,P,L,E,part}=A;
  const plate=role==='warrior'||role==='paladin',cloth=role==='priest'||role==='mage';
  const fill=plate?(role==='paladin'?'#9ba2aa':'#526788'):cloth?(role==='mage'?'#427d95':'#ebddbb'):role==='hunter'?'#526544':'#3f455e';
  const edge=cloth?'#d8a747':plate?'#e7be75':'#c8925c',dark=plate?'#31394c':cloth?'#49405a':'#403038';
  const dx=u-x,dy=v-y,d=Math.hypot(dx,dy)||1;
  // 两节各约 49 个画稿单位。外侧肘在上举时外展，内侧肘随收柄向腰间折回。
  const bend=Math.sqrt(Math.max(0,49*49-d*d*.25))*(near?.90:.71);
  const ex=(x+u)/2-dy/d*bend,ey=(y+v)/2+dx/d*bend;
  function joint(x0,y0,x1,y1,front){
    X(x0,y0,Math.atan2(x0-x1,y1-y0),()=>{
      part(front?'hands':'chest');
      P(front&&cloth?'M-13 -5L12 -5L18 28L13 43L-14 43L-20 29Z':'M-12 -6Q0 -13 13 -6L12 35L8 44L-10 44L-15 24Z',front&&!cloth?(plate?'#818a9c':'#905539'):fill,ink,3);
      P('M-11 1L-3 6L-4 34L5 41L-9 41L-13 22Z',dark,null);
      if(front){
        P('M-14 24L13 22L13 31L-13 34Z',edge,ink,2.4);
        L('M-7 27L9 26',ivory,1.7);
        if(!A.low)E(4,14,2.8,3,edge,ink,1.6)
      }else L('M9 1L8 14',plate?'#ccd9df':edge,2.7);
      part('')
    },1,Math.hypot(x1-x0,y1-y0)/42)
  }
  c.save();
  if(!near)c.globalAlpha*=.94;
  joint(x,y,ex,ey,false);joint(ex,ey,u,v,true);c.restore()
}
function fist(A,x,y,angle){
  A.X(x,y,angle,()=>{
    A.part('hands');
    A.P('M-12 -5L-5 -11L7 -10L12 -4L10 6L3 10L-9 8Z','#854830',ink,3);
    A.P('M-10 -5L-4 -9L5 -8L10 -4L4 0L-2 -2L-7 2Z','#e5a56c',null);
    A.L('M-5 1L-5 6M1 1L1 7M6 0L6 5',ink,2);A.part('')
  })
}
function workHands(A){
  const w=A.work,{c,role}=A,{gx:x,gy:y,gap,angle:a,skill:k,hit}=w;
  const [u,v]=w.free||[x+Math.sin(a)*gap,y-Math.cos(a)*gap];
  const armY=role==='hunter'?-142:role==='rogue'?-130:-145;
  workArm(A,25,armY,u,v,false);
  if(k==='skin'){
    // 远手绷起皮料，近手贴着皮面刮取。仍保留地面原怪的残影。
    c.save();c.translate(u-21,v+18);c.rotate(-.19);c.scale(1.08,.74);hide(c,1);c.restore()
  }
  workArm(A,-28,armY,x,y,true);
  c.save();setup(c);
  if(k==='fish'){
    const [tx,ty]=target(A,w);
    rod(c,w,tx-18,ty-30)
  }else if(k!=='search'){
    c.save();c.translate(x,y);c.rotate(a);
    if(k==='herb'){
      c.scale(1.88,2.42);sickle(c)
    }else if(k==='skin'){
      c.rotate(-2.24);c.scale(1.54,1.81);c.translate(0,17);knife(c)
    }else{
      c.scale(2.34,2.81);chopTool(c,k==='wood')
    }
    c.restore()
  }
  fist(A,u,v,w.free ? .18 : a);fist(A,x,y,a);
  if(k==='search'&&hit>0&&hit<1)star(c,x+4,y-16,26*Math.sin(hit*Math.PI),'#ffe7a2');
  else if(!w.low&&hit>0&&hit<1){
    const [tx,ty]=target(A,w);
    c.save();c.translate(tx,ty);c.rotate(-w.lean);
    if(k==='mine'||k==='wood'){
      c.scale(2.1,2.1);debris(c,0,0,hit,k==='wood')
    }else{
      c.globalAlpha*=1-hit*hit;
      if(k==='herb'){
        leaf(c,hues.herb[0],-16*hit,-72*hit,2.2*hit,.95);
        leaf(c,hues.herb[0],25*hit,-48*hit,-1.8*hit,.68)
      }else stroke(c,'M-32 4Q-8 3 19 -13M-16 12L-9 10','#ffedbd',3);
      star(c,-20*hit,-18*hit,17*Math.sin(hit*Math.PI),ivory)
    }
    c.restore()
  }
  c.restore()
}
function target(A,w){
  return A.pose?A.pose.foot(w.dx/A.sx,w.dy/A.sy):[105,-62]
}
function rod(c,w,tx,ty){
  const {gx,gy,angle:a,tug,cast}=w;
  const bend=21+42*tug+12*cast;
  const vx=143*Math.sin(a)+bend*Math.cos(a),vy=-143*Math.cos(a)+bend*Math.sin(a);
  c.save();c.translate(gx,gy);c.rotate(a);
  c.save();c.scale(1.7,1.9);handle(c,36);c.restore();
  c.beginPath();c.moveTo(0,-37);c.quadraticCurveTo(0,-113,bend,-143);
  c.lineWidth=8;c.strokeStyle=ink;c.stroke();c.lineWidth=4;c.strokeStyle='#ffd281';c.stroke();
  oval(c,-11,3,11,11,ink);oval(c,-11,3,7,7,brass);oval(c,-11,3,3,3,'#534351');
  c.restore();
  const x=gx+vx,y=gy+vy;
  const dx=x+(tx-x)*cast,dy=y+49+(ty-y-49)*cast+tug*11+Math.sin(w.p*34)*3;
  c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo((dx+x)*.5-10,(dy+y)*.5+17*(1-tug),dx,dy);
  c.strokeStyle='#243646';c.lineWidth=6;c.stroke();c.strokeStyle='#fff1cd';c.lineWidth=3;c.stroke();
  c.save();c.translate(dx,dy);c.rotate(-w.lean);
  if(cast>.93&&!w.low){
    c.globalAlpha*=.85;
    stroke(c,'M-30 7Q-19 15 8 12M20 10Q37 4 22 1','#b6faff',3);
    if(tug>.25)stroke(c,'M-14 -3L-26 -17M19 -8L25 -22M27 0L40 -9',ivory,4)
  }
  stroke(c,'M0 -16V14',ink,4);oval(c,0,0,7,11,'#ef5741');oval(c,0,5,6,6,ivory);
  c.restore()
}
// m 是采集组当帧提供的只读目标与时长。消费命中、打断、移动、熟练度仍由原流程负责。
function activity(m,x,y,facing,scale){
  if(!m||!Number.isFinite(m.x)||!Number.isFinite(m.y)||!Number.isFinite(m.elapsed)||
      !Number.isFinite(m.total)||m.total<=0||m.elapsed<0||m.elapsed>=m.total||!(scale>0)||
      m.skill!=='search'&&!khEco.catalog[m.skill+'1'])return null;
  const w=workPose(m.skill,m.elapsed/m.total);
  w.dir=Math.abs(m.x-x)>1?Math.sign(m.x-x):facing<0?-1:1;
  w.dx=(m.x-x)*w.dir/(scale*FIG_K);w.dy=(m.y-y)/(scale*FIG_K);
  w.low=quiet()||typeof khSamplePerf!=='undefined'&&khSamplePerf.step>=2;
  return w
}
// 桃夭的整身图里连着月杖。取收臂帧，沿肩和袖口裁掉杖头，持竿的双手另画。
function peachFish(c,x,y,s,o){
  const w=o.work,unit=.2,k=FIG_K*unit,a=w.angle+w.lean*.6;
  c.save();c.translate(x,y);c.scale(w.dir*s,s);setup(c);
  c.save();c.rotate(w.lean*.42);
  c.beginPath();c.moveTo(-34,-62);c.lineTo(4.6,-62);c.lineTo(4.6,-36);
  c.lineTo(8,-30);c.lineTo(13,2);c.lineTo(-34,2);c.closePath();c.clip();
  const drawn=khPeach.draw(c,0,0,1,{...o,dir:1,act:{k:'cast',p:.24},effects:false});
  c.restore();
  if(!drawn){c.restore();return false}
  // 握点跟着后摆和提竿升降。袖口对准腕部，竿身、钓线和鱼漂共用普通钓竿画笔。
  const gx=2+w.gx*.125+w.lean*13,gy=-36+(w.gy+118)*.144+w.dip*.12;
  const gap=w.gap*k,u=gx+gap*Math.sin(a),v=gy-gap*Math.cos(a);
  function sleeve(bx,by,hx,hy){
    c.save();c.translate(bx,by);c.rotate(Math.atan2(hy-by,hx-bx));
    c.scale(Math.hypot(hx-bx,hy-by)/12,1);
    paint(c,'M-1 -1Q1 -3 5 -1.9Q9 -2 11 -1.4L11 1.3C8 3 8 7 1 9Q2 7 -3 10Q1 5 -1 -1Z','#f69aba','#a74464',.44);
    flat(c,'M0 -1Q5 -2 10 -1L9 1Q5 0 1 5Q2 3 0 -1Z','#fff0df');
    flat(c,'M1 6Q3 2 8 1Q6 5 1 6Z','#ffcccb');
    stroke(c,'M8 -1.7Q11 1 6 5Q4 7 1 7M0 1Q3 -1 5 0','#ffdc95',.57);c.restore()
  }
  sleeve(2,-39,u,v);sleeve(-4+w.lean*15,-41,gx,gy);
  c.scale(k,k);
  rod(c,{...w,gx:gx/k,gy:gy/k,angle:a,lean:0},w.dx/unit,w.dy/unit-11);
  function grip(hx,hy){
    c.save();c.translate(hx/k,hy/k);c.rotate(a);
    paint(c,'M-8 -5Q-5 -11 5 -8L8 -4L6 6Q0 9 -8 5Z','#ffe0c0','#802944',2);
    stroke(c,'M1 -3L6 -2M1 1L6 2','#c57164',1.4);c.restore()
  }
  grip(gx,gy);grip(u,v);
  c.restore();return true
}
function worker(c,x,y,look,scale,t,w,qsw){
  const opts={s:scale*FIG_K,dir:w.dir,battle:true,t,work:w,qsw,noShadow:true};
  if(look.dress===4&&typeof khPeach!=='undefined'){
    if(w.skill==='fish'){
      if(peachFish(c,x,y,scale,opts))return
    }else if(khPeach.draw(c,x,y,scale,{...opts,act:{k:'cast',p:w.p},effects:false})){
      if(w.skill!=='search')action(c,w.skill,x+w.dir*28*scale,y-14*scale,37*scale,w.p*1.72);return
    }
  }
  KH_FUSION.draw(c,x,y,look,opts)
}

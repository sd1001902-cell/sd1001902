// 每个职业的整步距离和持械幅度。沿用各自男女原画的肩、髋、握点及横纵比例。
// 战斗步程取自角色已有的 walk 计数。主城缓存传入整圈相位，避免末帧跨回首帧跳步。
const strides05={
  warrior:{walk:36,jog:62,carry:.34,drive:.225,lean:.023,pitch:.044,dip:1.4,load:1.14},
  paladin:{walk:34,jog:60,carry:.29,drive:.21,lean:.019,pitch:.042,dip:1.46,load:1.05},
  mage:   {walk:33,jog:58,carry:.31,drive:.185,lean:.017,pitch:.037,dip:1.1,load:1.02},
  priest: {walk:32,jog:56,carry:.27,drive:.16,lean:.015,pitch:.035,dip:1,load:.92},
  hunter: {walk:34,jog:59,carry:.32,drive:.19,lean:.021,pitch:.049,dip:1.22,load:1.09},
  rogue:  {walk:36,jog:62,carry:.39,drive:.25,lean:.035,pitch:.062,dip:1.43,load:1.17}
};
function heroGait(M,o,move){
  const p=strides05[M.role],armor=M.role==='warrior'||M.role==='paladin';
  const leather=M.role==='hunter'||M.role==='rogue';
  const run=Number.isFinite(o.pace)?clamp(o.pace):1;
  const length=p.walk+(p.jog-p.walk)*run;
  const stance=.608-.201*run;
  const distance=Number.isFinite(o.travel)?o.travel:(o.ph||0)/.11;
  const turns=Number.isFinite(o.stepCycle)?o.stepCycle:distance/length;
  const cycle=turns-Math.floor(turns);
  // 手臂与异侧腿同相，略落后于脚。
  const phase=Math.PI*2*(cycle-stance*.5)+Math.PI-.105;
  const stride=Math.sin(phase)*move*(p.carry+p.drive*run);
  const load=Math.cos(4*Math.PI*(cycle-.098+.024*run));
  const dip=move*(p.dip+1.1*run+p.load*(1+1.07*run)*load);
  const inclination=move*(p.lean+p.pitch*run);
  return {armor,leather,run,cycle,stance,length,phase,stride,dip,inclination,move}
}

// 支撑脚的水平位移抵消同段步程。先绕鞋跟着地，后绕前掌蹬离。
// 三类原画的鞋底支点在不同的局部坐标下，板甲还单独缩放了腿部。
function heroFoot(A,side){
  const {stance,length,cycle,run,armor,leather}=A.gait;
  const t=(cycle+(side<0?.5:0))%1;
  const smooth=u=>u<0?0:u>1?1:u*u*(3-2*u);
  const v=Math.max(0,(t-stance)/(1-stance));
  const along=length*(stance*.5-t+smooth(v));
  const heel=.105+.022*run,toe=.18+.18*run;
  // 先提跟，膝盖前送，放下脚尖，最后伸踝。两脚不同时屈伸。
  const tilt= v>0 ? toe+(.078+.105*run)*Math.sin(v*2*Math.PI)*(1-v)-(toe+heel)*smooth((v-.29)/.56)
                  : toe*smooth((t/stance-.67)/.33)-heel*(1-smooth(t/stance/.22));
  const height=(armor?9+14*run:leather?10+14*run:8+11*run)*Math.sin(Math.PI*v)**2*(1+.37*Math.cos(v*Math.PI));
  const ax=armor?1.06:1,ay=armor?.875:1;
  const sx=A.sx*ax,sy=A.sy*ay;
  const sxsy=sx/sy;
  const scale=armor||leather||side>0?1:1.08;
  const u=leather?(tilt>=0?28:-14):(tilt>=0?(armor?26:22):-10)*scale;
  const w=leather?14:(armor?-2:tilt>=0?-3:-1)*scale;
  const baseline=leather?(side>0?-17:-14):(side>0?-3.6:-.35);
  const b=Math.sin(tilt),a=1-Math.cos(tilt);
  const x=along/(sx*1.14)+(armor||leather?0:1)+side*(armor||leather?3:1.5)+u*a+w*b/sxsy;
  const y=baseline-height/ay-u*b*sxsy+w*a;
  const foot=A.pose.foot(x*ax,y*ay);
  return {x:foot[0]/ax,y:foot[1]/ay,angle:tilt-A.pose.lean,ratio:sxsy,scale}
}

// 板甲护胫与靴子各绕自己的关节旋转，沿用现有护腿和靴子图案。
function plateKnee(A,side,hip,hipY,shoe){
  const ratio=shoe.ratio;
  const length=42,ankle=18;
  const x=shoe.x+Math.sin(shoe.angle)*ankle/ratio,y=shoe.y-Math.cos(shoe.angle)*ankle;
  const dx=(hip-x)*ratio,dy=y-hipY;
  const r=Math.hypot(dx,dy);
  const flex=94-r;
  const alpha=Math.min(1.13,.141*Math.sqrt(.5*(flex+Math.hypot(flex,2.8))));
  const mix=Math.min(1,2.5*A.gait.move);
  const angle=shoe.angle+(Math.atan2(dx,dy)+alpha-shoe.angle)*mix*mix*(3-2*mix);
  const kneeX=x+Math.sin(angle)*length/ratio,kneeY=y-Math.cos(angle)*length;
  return {x,y,kneeX,kneeY,angle,ankle}
}
function turnJoint(c,x,y,angle,ratio){
  const b=Math.sin(angle),a=Math.cos(angle);
  c.transform(a,b*ratio,-b/ratio,a,x,y)
}
function placeGreave(c,shoe,knee,sole){
  c.save();
  turnJoint(c,knee.x,knee.y,sole?shoe.angle:knee.angle,shoe.ratio);
  c.translate(0,knee.ankle);
  c.beginPath();
  if(sole)c.rect(-35,-24,76,32);
  else c.rect(-35,-96,76,82);
  c.clip()
}

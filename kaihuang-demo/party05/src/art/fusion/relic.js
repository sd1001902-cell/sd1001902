// 普通装备和第三阶职业套装沿用融合原稿。专属散件、前两阶套装和传说
// 复用图鉴的原画与配色；这里仅根据掌心、动作和画布比例定位。
function relic(A,x,y,rotation,scale=1,off=false){
  const s=A.item('weapon');
  if(A.look.ksGlint&&s&&!off){
    A.X(x,y,rotation,()=>{
      const {P,E,L}=A,spin=Math.sin(A.time*3);
      E(0,-10,23,40,'rgba(76,239,229,.21)');
      L('M-11 -44Q17 -31 5 -9Q-5 4 -15 8','#8ae5e3',3.7);
      L('M8 -46Q27 -25 5 -4L-6 5','#ffdb89',2);
      for(let j=0;j<3;j++)A.X(17-j*16,-19-j*10+spin*7,0,()=>P('M0 -11L3 -2L8 0L2 3L0 10L-2 2L-7 0L-2 -2Z',j===1?'#fff1af':'#baffff',null,0));
    },scale,scale)
  }
  if(!s||(!s.legend&&!s.u)||wlSetStaffOf(s)||s.id.startsWith('set3_')||(off&&!s.off))return false;
  const c=A.c,fac=s.E?'star':'seal',u=s.u;
  if(s.k==='bow'||s.k==='jiaogong'){
    // 原画握把偏右，羽翼弓另留出羽尖的空间。先按融合版姿势画弓，
    // 再把弦的两端换回同一个掌心坐标系，交给前景手臂。
    const k=scale*(s.khForm==='hunter2'?2.91:s.khForm==='hunter0'?3.36:u==='r2_bow'||u==='q2_bow'?2.58:u==='b_y8_bow'||u==='tg3_bow'?3.56:3.14);
    const grip=s.legend?1.5:4;
    c.save();
    try{
      c.translate(x,y);c.rotate(rotation);if(A.east)c.scale(1,.94);
      const ok=WEAR.weaponOnly(c,-grip*k,0,s,A.role,fac,k,0,A.time,0,A.low,false,A);
      A.bowTipX=(A.bowTipX-grip)*k;
      A.bowTipY*=k;
      return ok;
    }finally{c.restore()}
  }
  let k;
  if(off&&s.off!=='dagger')k=4.26;
  else if(s.khForm==='rogue1')k=2.97;
  else if(s.khForm==='rogue2')k=3.36;
  else if(s.khForm==='warrior2'||s.k==='dagger')k=3.18;
  else if(s.legend==='mage'&&s.khForm)k=s.khForm==='mage1'?3.67:3.73;
  else if(s.khForm==='paladin1')k=3.55;
  else if(s.k==='sword'||s.k==='dao')k=3.42;
  else if(s.k==='hammer'||s.k==='gua')k=u==='q1_mace'?2.88:3.17;
  else k=u==='q5_staff'||u==='r6_staff'?3.51:3.91;
  const focus=A.act==='cast'||A.act==='slash'?Math.sin(Math.PI*A.p)**2:0;
  return WEAR.weaponOnly(c,x,y,s,A.role,fac,k*scale,rotation,A.time,focus,A.low,off);
}

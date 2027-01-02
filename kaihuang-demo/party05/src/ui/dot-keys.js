// 持续伤害还剩几秒，写在自己的技能键上（用户 2027-01-02：不知道首领身上的流血什么时候断、什么时候补）。
// 画法沿用术士的咒：键外一圈是剩余时间，角上写秒数，三秒内变红闪，断了留一圈虚线并写「补」。
// mark 目标身上的标记，fz 自己放在地上的区域，keep 断了就该补，ally 看的是治疗目标。
const KH_DOT_KEY={
  w_tear:{mark:'w_tear',T:15,keep:1},
  r_poison:{mark:'poison',T:12,keep:1},
  p_smite:{mark:'sear',T:8,keep:1,flag:'sear'},
  p_drain:{mark:'drain',T:6},
  p_hot:{mark:'hot',T:8,ally:1},
  h_quick:{mark:'poison',T:6,keep:1,flag:'venomshot'},
  h_bite:{mark:'bleed',T:8},
  m_pyro:{mark:'pyro',T:6},
  pl_ground:{fz:'holy',T:8},
  h_rain:{fz:'rain',T:4},
  r_cloud:{fz:'cloud',T:8}
};
// 这个键现在该显示什么：left 剩几秒，T 满时长，due 断了该补
function khDotState(G,P,id){
  const d=KH_DOT_KEY[id];
  if(!d||d.flag&&!P.flags?.[d.flag])return null;
  if(d.fz){
    const z=G.fz?.findLast(z=>z.k===d.fz&&z.by===P.id);
    return z?.t>0?{left:z.t,T:Math.max(d.T,z.t)}:null
  }
  let on=G.byId[d.ally?P.ftarget:P.target];
  if(d.ally&&(!on?.alive||on.team!==P.team))on=P;
  if(!on?.alive||!d.ally&&on.team===P.team)return null;
  const b=hasBuff(on,d.mark,P.id);
  if(b?.t>0)return {left:b.t,T:Math.max(d.T,b.t)};
  return d.keep&&on.combat&&!on.def?.sunk?{due:1,big:on.kind==='boss'||!!on.elite}:null
}
function khDotKey(c,G,P,id,x,y,r,t,cd,ink){
  const s=khDotState(G,P,id);
  if(!s)return;
  const col=SK[id].col,R=r+4.2,side=G.khBasic&&!G.auto&&id===khBasicId(P)?1:-1,X=x+side*r*.86,Y=y-r*.7;
  if(s.due){
    c.save();c.setLineDash([3,4.5]);c.beginPath();c.arc(x,y,R,0,TAU);c.strokeStyle=col;c.globalAlpha=.75;c.lineWidth=2;c.stroke();c.restore();
    if(s.big&&!(cd>0))khWlTag(c,'补',X,Y,col,ink,true);
    return
  }
  const late=s.left<=3;
  khWlRing(c,x,y,R,s.left/s.T,col,late,t,true);
  khWlTag(c,String(Math.ceil(s.left)),X,Y,col,ink,late)
}

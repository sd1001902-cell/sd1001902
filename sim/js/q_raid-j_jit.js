// 抖动和原地跑：每个队友每拍的位移方向反复掉头、或摆着跑步动作却没走动
const JT={};const JS=new Map();
{const t0=tickG;tickG=function(g){const b=g.boss;const r=t0.apply(this,arguments);if(b&&b.combat&&b.alive&&g.state==='play'){
 const k=b.mob,q=JT[k]||(JT[k]={sec:0,rev:0,run:0,ctx:{},ex:[]});
 for(const u of g.party){if(u===g.player||!u.alive||u.dash||u.kb||u.stun>0||u.swal>0)continue;
  let s=JS.get(u);if(!s||s.g!==g){s={g,x:u.x,y:u.y,dx:0,dy:0,rv:[],x0:u.x,y0:u.y,t0:g.t,mv:0};JS.set(u,s);continue}
  const dx=u.x-s.x,dy=u.y-s.y,d=Math.hypot(dx,dy);if(d>.6&&Math.hypot(s.dx,s.dy)>.6&&dx*s.dx+dy*s.dy<0)s.rv.push(g.t);
  if(d>.05||Math.hypot(u.mx||0,u.my||0)>.3){s.dx=dx;s.dy=dy}s.x=u.x;s.y=u.y;if(u.moving)s.mv++;
  if(g.t-s.t0>=1){const n=s.rv.length,gone=Math.hypot(u.x-s.x0,u.y-s.y0);q.sec++;const bp=g.bp||{},c=bp.fog?'雾':bp.wind?'风':bp.drum?'鼓':bp.wave?'波':bp.ram?'撞':bp.duel?'斗':bp.eddy?'涡':g.night?.cast?.kind||'平';
   if(n>=5){q.rev++;(q.ctx[c]||(q.ctx[c]=[0,0]))[0]++;if(q.ex.length<6)q.ex.push([+(g.t-b.combatT).toFixed(1),u.cls+roleOf(u)[0],c,n,Math.round(gone)])}
   else if(s.mv>20&&gone<12){q.run++;(q.ctx[c]||(q.ctx[c]=[0,0]))[1]++}
   s.rv.length=0;s.x0=u.x;s.y0=u.y;s.t0=g.t;s.mv=0}}}
 return r}}

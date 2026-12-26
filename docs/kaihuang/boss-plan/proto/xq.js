/* 犀渠「斗牛」最小原型：最后 LOCK 秒瞄线锁死，锁死后闪开就撞树晕。真人当斗牛士，反应 = REACT ± .1 秒 */
const A0=JSON.parse(ARG||'{}');let LOCK=.7,REACT=.35,ON=1;let S;
const g0=m7Gore;m7Gore=function(G,dt){
  const M=G.m7,R=M.gore,e=R&&G.byId[R.s];if(!ON||!R||!e||e.mob!=='tq_xiqu'||R.go||!e.alive||e.reset)return g0(G,dt);
  if(R.c!==G.player.id&&G.player.alive){R.c=G.player.id}
  if(R.warn>LOCK)return g0(G,dt);
  if(!R.lk){R.lk=G.t;R.rt=REACT+(G.rnd()-.5)*.2;const A=m7Arena(G,e);const a=datan2(R.ty-e.y,R.tx-e.x);R.x0=e.x;R.y0=e.y;let L=60;while(L<1200&&len2(e.x+dcos(a)*L-A.cx,e.y+dsin(a)*L-A.cy)<A.r-e.r)L+=10;R.tx=e.x+dcos(a)*L;R.ty=e.y+dsin(a)*L;R.L=L}
  R.warn-=dt;if(R.warn>0)return;
  const dx=(R.tx-R.x0)/R.L,dy=(R.ty-R.y0)/R.L;
  const inn=G.party.filter(p=>{if(!p.alive)return false;const px=p.x-R.x0,py=p.y-R.y0,al=px*dx+py*dy;return al>e.r*.4&&al<R.L+60&&Math.abs(px*dy-py*dx)<R.a.w/2+p.r}).sort((a,b)=>dist(b,e)-dist(a,e));
  S.n++;const me=inn.includes(G.player);if(me)S.me++;S.oth+=inn.filter(p=>p!==G.player).length;
  for(const p of inn){dealDmg(G,e,p,p.hpMax*(isTank(G,p)?.55:p===G.player?1.05:.3)*m7K(e),{raw:1,khN:'抵角'});if(G.state!=='play'){M.gore=null;return}}
  if(!me){S.ok++;R.crash=1;e.vulnT=8;e.vulnK=1.2;S.stun=1}
  R.go={t:0,dur:clamp(R.L/1500,.15,.5),x0:e.x,y0:e.y,x1:R.x0+dx*(R.L-10),y1:R.y0+dy*(R.L-10)};e.act='charge';e.actT=0;if(!me)S.want=e.id;
};
const t0=mech7Tick;mech7Tick=function(G,dt){t0(G,dt);if(S&&S.want&&G.m7&&!G.m7.gore){const e=G.byId[S.want];S.want=0;if(e&&e.alive)e.stun=Math.max(e.stun||0,4)}};
const d0=mech7Duty;mech7Duty=function(G,u){const R=G.m7&&G.m7.gore;
  if(ON&&R&&R.lk&&!R.go&&u===G.player){const dx=(R.tx-R.x0)/R.L,dy=(R.ty-R.y0)/R.L;if(G.t-R.lk<R.rt){u.mx=u.my=0;return 1}const sg=((u.x-R.x0)*dy-(u.y-R.y0)*dx)>=0?1:-1;dutyHold(u);moveTo(u,u.x+dy*90*sg,u.y-dx*90*sg,4);return 1}
  return d0(G,u)};
for(const c of A0.cfg||[[0,0,0],[.7,.35,1],[.9,.35,1],[1.1,.35,1],[.9,.5,1]])for(let i=0;i<(A0.n||2);i++){
  [LOCK,REACT,ON]=c;S={n:0,ok:0,me:0,oth:0,want:0};
  const {r}=run2({boss:'tq_xiqu',gear:'T2',heroic:true,cls:A0.cls||'mage',ti:A0.ti??1,i});
  out(JSON.stringify({c,i,win:r.win,t:r.t,hp:r.hp,dead:r.deaths,pd:r.pdead,why:r.reason,err:r.err&&r.err.slice(0,200),n:S.n,ok:S.ok,me:S.me,oth:S.oth}));
}

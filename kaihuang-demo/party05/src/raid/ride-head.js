/* 无头骑士 · 墓园核心招「断首归身」。
   断首从最远的那座坟里飞出来，一直朝身子飘。两个坦克各管一边：一个拖着身子绕场跑，
   一个嘲讽断首，把它往反方向拽。拽一次比一次短，输出得赶在拽不住之前把头打碎。
   头会停下来连一条魂线给身子回血，要有人站到线上挡，越挡越疼，得轮着来。
   头碰到身子就合体，算一次关键失误；头碎了，骑士跪地易伤，过一阵再长一颗。
   状态全挂在 g.rideQuest 上（head、joins、sever），重整时随 rqReset 一起丢掉。 */
// 墓园里能跑的圆。四座坟都在圆内，out 是谁也走不出去的外圈。
const RH_YARD={x:4770,y:985,r:470,out:600};
const RH_CFG={
  // join 是合体当下和两秒半后的重击各多少。
  // first 首次、gap 头碎后到下一颗；v0→v1 在 ramp 秒内加速，再往后每秒快 rush；solo 只剩一个坦克时的速度折扣。
  normal:{first:15,gap:17,hp:.070,v0:90,v1:124,ramp:10,rush:20,kneel:7,weak:1.4,pull:112,grip:[4,3,2,1.2],solo:.78,heal:.006,burn:[.022,.013],join:[.50,.60],bump:.38},
  heroic:{first:13,gap:15,hp:.075,v0:96,v1:132,ramp:10,rush:32,kneel:6,weak:1.45,pull:112,grip:[4,3,2,1.2],solo:.78,heal:.0078,burn:[.030,.018],join:[.56,.46],bump:.50}
};
const RH_TOUCH=66,RH_NEAR=190,RH_LINK={warn:1.6,on:5,first:4.2,again:15,w:22};
const rhCfg=g=>g.heroic?RH_CFG.heroic:RH_CFG.normal;
const rhHead=g=>{const h=g.rideQuest?.head,u=h&&g.byId[h.id];return u?.alive?u:null};
// 墓园落点。走位、站位、魂线都用它，不能用首领自带的演武场边界。
function rhSpot(x,y,pad=0){
  const a=RH_YARD,dx=x-a.x,dy=y-a.y,d=len2(dx,dy),r=a.r-pad;
  return d>r?{x:a.x+dx*r/d,y:a.y+dy*r/d}:{x,y}
}
// 进了墓园就不再出圈。掉在桥上的人照常往里走。
function rhBound(u){
  const a=RH_YARD,r=a.out-(u.r||0),dx=u.x-a.x,dy=u.y-a.y,d=len2(dx,dy);
  if(d<=r||u.px==null||len2(u.px-a.x,u.py-a.y)>r+1)return;
  u.x=a.x+dx*r/d;u.y=a.y+dy*r/d
}
// 归身期间别的层都让路：锁魂、横贯、斩魂、回斩、折马斩一律往后推。
function rhHush(g,b,n,t){
  const q=g.rideQuest,s=n.court;
  if(q.next)q.next=Math.max(q.next,g.t+t);
  if(s){s.next=Math.max(s.next,g.t+t);if(s.clock)s.clock.cool=Math.max(s.clock.cool,g.t+t)}
  for(const a of b.abil)a.t=Math.max(a.t,t)
}
function rhBusy(g,b,n){
  const s=n.court;
  return !!(n.cast||g.rideQuest.danger||b.bc||b.stun>0||g.khDuty?.wave||g.khDuty?.bolt||s&&(s.trial||s.event||s.echo||s.support||s.crush)||
    g.zones.some(z=>z.s===b.id&&z.team===0))
}
// 墓园里两个坦克忙着把头和身子拉开，「亡骑回斩」只留在城门外，落马后不再来。
// 换了场子，城门外的失误也一笔勾销：合体两次灭团（普通三次）从零数起。
function rhCourt(n){
  n.faults=0;
  const c=n.court?.clock;if(!c)return;
  c.marks=c.marks.slice(0,c.index);c.queue=[]
}
// 画面和声音要看的一瞬间，留最近几条。
function rhFlash(g,k,u){
  const f=g.rideQuest.fx??=[];
  f.push({k,t:g.t,x:u.x,y:u.y});if(f.length>6)f.shift()
}
const rhSolo=g=>g.tanks.filter(u=>u.alive).length<2;
function rhSpeed(g,h){
  const c=rhCfg(g),one=rhSolo(g),t=g.t-h.go-h.held,late=Math.max(0,t-c.ramp-(one?5:0));
  return lerp(c.v0,c.v1,clamp(t/c.ramp,0,1))*(one?c.solo:1)+late*c.rush
}
function rhStart(g,b,n){
  const q=g.rideQuest,c=rhCfg(g);
  let pick=0,far=-1;
  q.tombs.forEach((p,i)=>{const d=dist(p,b)-(i===q.tomb?130:0);if(d>far){far=d;pick=i}});
  q.tomb=pick;q.round=(q.round||0)+1;
  const p=q.tombs[pick],u=ntSpawn(g,b,'nt_head',p);
  u.name='断首';u.r=20;u.khFirm=1;u.prio=2;u.combat=true;
  u.hp=u.hpMax=Math.round(b.hpMax*c.hp);
  const j=ntJob(g,b,'sever',90);n.until=0;
  q.head={id:u.id,t0:g.t,go:g.t+1.3,held:0,gap:dist(u,b),low:1e9,pulls:0,pulled:0,grip:null,daze:0,links:0,link:null,hit:{},job:j};
  n.title='断首归身';
  b.swing=null;b.bc=null;
  // 归身期间身子不吃减速和定身。不然法师一放冰封，等于自己人把身子绊住，等着头追上来。
  b.khFirm=1;rmBuff(b,'slow');rmBuff(b,'root');
  const me=g.player,tank=isTank(g,me);
  ntSay(g,tank?b.target===me.id||rhSolo(g)?'断首飞出 · 你拖着身子跑':'断首飞出 · 你去嘲讽断首':roleOf(me)==='heal'?'断首飞出 · 看好拖怪的坦克':'断首飞出 · 快打碎它',g.t+4);
  rhFlash(g,'rise',p)
}
function rhClear(g,n){
  const q=g.rideQuest,h=q.head;if(!h)return;
  q.head=null;delete g.byId[n.b]?.khFirm;
  const u=g.byId[h.id];
  if(u?.alive)ntDismiss(g,h.id);
  for(const p of g.party)if(p.target===h.id)p.target=n.b;
  if(n.cast===h.job)ntDrop(g)
}
// 头碎。骑士跪地，这几秒是全场最大的输出窗口。
function rhBreak(g,b,n){
  const q=g.rideQuest,c=rhCfg(g);
  rhFlash(g,'break',g.byId[q.head.id]||b);
  rhClear(g,n);
  q.sever=g.t+c.kneel+c.gap;
  q.kneel=g.t+c.kneel;
  b.stun=c.kneel;b.ntPose='down';b.swing=null;
  n.weak=q.kneel;n.weakK=c.weak;
  rhHush(g,b,n,c.kneel+1.6);
  // 站起来以后几招错开来，不在同一刻砸给坦克。
  for(const a of b.abil)a.t=c.kneel+6;
  if(n.court)n.court.next=Math.max(n.court.next,g.t+c.kneel+9);
  if(q.next)q.next=g.t+c.kneel+2.2;
  ntResult(g,true,'断首碎了 · 全力打骑士');
}
// 合体和魂线都直接扣血。毕业装一身护盾和减伤，照常结算只剩零头，挡线的人站满五秒都不疼，也就没人用换。
// 铁壁、金钟、圣盾照样管用。spare 是留一口气。
function rhTear(g,b,u,k,name,spare){
  if(hasBuff(u,'immune'))return;
  if(hasBuff(u,'bell'))k*=.4;
  if(hasBuff(u,'wall'))k*=.5;
  const v=Math.min(u.hp-(spare?1:0),Math.round(u.hpMax*k));
  if(v<=0)return;
  u.hp-=v;u.taken+=v;u.hitT=.2;
  ev(g,{k:'dmg',s:b.id,t:u.id,v,abs:0,pathAbs:0,crit:false,av:0,n:name});
  if(u.hp<=0)kill(g,u,b)
}
// 合体。英雄走现成的关键失误（两次灭团），普通自己数三次。
function rhJoin(g,b,n){
  const q=g.rideQuest,c=rhCfg(g);
  rhClear(g,n);
  q.joins=(q.joins||0)+1;q.sever=g.t+c.gap+5;
  rhHush(g,b,n,4.5);
  rhFlash(g,'join',b);
  const d=g.khDuty;
  if(d){d.wave=null;d.waveCd=0}
  NT_HERO_FAULT.join[1]=c.join[1];
  if(!g.heroic&&q.joins>=3){ntWipe(g,'头身合体 · 第三次，永夜吞没全团');return}
  // 合体当下先掉五成多血，2.6 秒后关键失误的重击再补一下，合起来六七成。中间留给治疗抬人。
  for(const u of g.party)if(u.alive&&!(u.swal>0))rhTear(g,b,u,c.join[0]*(isTank(g,u)?.7:1),'头身合体',true);
  ntPlanFail(g,'chase','头身合体 · 快开团减');
  ntFaultWave(g,'join')
}
/* 身子往哪拖：贴着外圈绕场，头抄近路追不上。
   靠里就往外走，太靠边就往里收；头追近了，再添一份直接背着它走的力。s 是顺时针还是逆时针。 */
function rhFlow(x,y,hx,hy,s){
  const a=RH_YARD,R=a.r-85;
  let rx=x-a.x,ry=y-a.y;
  const ro=len2(rx,ry),gap=len2(x-hx,y-hy)||1,ax=(x-hx)/gap,ay=(y-hy)/gap;
  if(ro<30){rx=ax;ry=ay}else{rx/=ro;ry/=ro}
  const t=clamp(ro/170,.15,1)*s,k=clamp((360-gap)/170,0,1.3);
  // 已经贴边时，头从里面逼过来也别再往外顶，顺着边跑才甩得掉。
  const out=(ax*rx+ay*ry)*k,o=clamp((R-ro)/120,-1.3,1.1)-Math.max(0,out)*clamp((ro-R+60)/90,0,1);
  return datan2(rx*t+ry*o+ay*k,-ry*t+rx*o+ax*k)
}
// 顺着这个方向拖十秒，头最近能追到多近。它被拽着、连着线的那会儿先不动，松开才追，越追越快。
// 坦克要绕着身子转向，掉头那一两秒身子走不快。
function rhTrial(g,b,h,s){
  const u=g.byId[h.id],cur=g.byId[b.target],c=rhCfg(g),age=g.t-h.go-h.held,v0=rhSpeed(g,h),
    rest=h.link?h.link.end+1-g.t:h.grip?h.grip.end-g.t:0;
  let x=b.x,y=b.y,hx=u.x,hy=u.y,f=cur?datan2(cur.y-b.y,cur.x-b.x):b.face,low=1e9;
  for(let i=0;i<50;i++){
    const t=i*.2-rest,w=t<0?0:v0+Math.max(0,Math.min(t,age+t-c.ramp))*c.rush;
    const d=angDiff(f,rhFlow(x,y,hx,hy,s)),v=b.spd*.2*(Math.abs(d)>.9?.15:1),k=len2(x-hx,y-hy)||1;
    f+=clamp(d,-.24,.24);x+=dcos(f)*v;y+=dsin(f)*v;
    hx+=(x-hx)/k*w*.2;hy+=(y-hy)/k*w*.2;
    const q=len2(x-hx,y-hy);low=Math.min(low,q);
    if(q<=RH_TOUCH)return i*.2-100      // 早晚要被追上，就比谁拖得久
  }
  return low
}
// 两边都推一遍，挑头追不上的那边，认准了就绕到底。看着要被堵住才掉头；头还在老远，掉头不吃亏，哪边好就走哪边。
function rhWay(g,b,h){
  const w=h.way||(h.way={s:0,next:0,t:-1,a:0});
  if(w.t===g.t)return w;
  if(g.t>=w.next){
    w.next=g.t+.4;
    const l=rhTrial(g,b,h,-1),r=rhTrial(g,b,h,1);
    if(!w.s)w.s=r>=l?1:-1;
    else{
      const now=w.s>0?r:l,gain=(w.s>0?l:r)-now,far=h.gap>430;
      if(now<105&&(gain>45||now<0&&gain>(far?.5:1.5)))w.s=-w.s
    }
  }
  const u=g.byId[h.id];
  w.a=rhFlow(b.x,b.y,u.x,u.y,w.s);w.t=g.t;
  return w
}
// 领着身子走：停在它够不着的地方，它跟上来再往前。要掉头就带着它兜个弯，不从它身上穿过去，也不贴着它转。
function rhLead(g,b,h,u){
  const now=datan2(u.y-b.y,u.x-b.x),f=now+clamp(angDiff(now,rhWay(g,b,h).a),-1.05,1.05),r=b.r+u.r+78;
  return ntWalkTo(g,u,rhSpot(b.x+dcos(f)*r,b.y+dsin(f)*r,-80),6)
}
function rhTaunt(g,b,u){
  const k=TANK_TAUNT[u.cls];
  if(!k||u.cds[k]>0||dist(u,b)-b.r>SK[k].range-8)return false;
  const t=u.target,one=u.m7one;
  u.target=b.id;u.m7one=1;
  const ok=castSk(g,u,k)==='ok';
  u.target=t;u.m7one=one;
  return ok
}
function rhTankDuty(g,b,n,u,h){
  u.target=b.id;dutyHold(u);
  const one=rhSolo(g),cur=g.byId[b.target],head=g.byId[h.id];
  if(b.target===u.id)return rhLead(g,b,h,u);
  // 身子追着别人，或只剩我一个：先抢回来再拖。
  if(one||!cur?.alive||!isTank(g,cur)){
    if(rhTaunt(g,b,u))return 2;
    return ntWalkTo(g,u,b,b.r+u.r+22)
  }
  return rhHoldDuty(g,b,n,u,h,head)
}
/* ---- 拽断首 ----
   不在拖身子的那个坦克嘲讽断首，它就掉头追他，往哪走跟到哪。越拽越短，到点又朝身子飞。
   拖身子的坦克嘲讽没用：头跟着他走，等于往身子上带。 */
const rhHolder=(g,b,h)=>{const u=h.grip&&g.byId[h.grip.u];return u?.alive&&isTank(g,u)&&u.id!==b.target?u:null};
function rhGrip(g,b,h,a){
  const t=hasBuff(a,'taunt'),by=t&&g.byId[t.by];
  if(h.grip&&(g.t>=h.grip.end||!rhHolder(g,b,h)))h.grip=null;
  if(!by||h.link||g.t<h.go)return;
  rmBuff(a,'taunt');
  if(!by.alive||!isTank(g,by))return;
  if(by.id===b.target){if(by===g.player)ntSay(g,'你拖身子 · 断首让另一个坦克拽',g.t+2);return}
  const c=rhCfg(g).grip,t0=c[Math.min(h.pulls,c.length-1)];
  h.pulls++;h.grip={u:by.id,t0:g.t,end:g.t+t0,all:t0};rhFlash(g,'grip',a);
  if(by===g.player)ntSay(g,'拽住了 · 往反方向跑',g.t+2)
}
// 把头往哪拽：身子对面的场边。身子在场中就直接背着它走。
function rhFar(b,a){
  const c=RH_YARD,x=b.x-c.x,y=b.y-c.y,d=len2(x,y),g=dist(a,b)||1;
  if(d<130)return rhSpot(a.x+(a.x-b.x)/g*260,a.y+(a.y-b.y)/g*260,40);
  return {x:c.x-x/d*(c.r-50),y:c.y-y/d*(c.r-50)}
}
function rhHoldDuty(g,b,n,u,h,a){
  u.target=a.id;
  if(h.grip?.u===u.id){
    // 领着它走，只比它快一步。
    const p=rhFar(b,a),d=dist(p,a)||1,k=Math.min(d,a.r+u.r+70);
    return ntWalkTo(g,u,{x:a.x+(p.x-a.x)/d*k,y:a.y+(p.y-a.y)/d*k},8)
  }
  // 省着用：头还远就不急着嘲讽，逼近了再拽。
  const r=ntReacts(g,u,h.hold??={});
  if(!h.link&&g.t>h.go+1+r.late&&h.gap<380&&rhTaunt(g,a,u))return 2;
  const d=dist(a,b)||1,m=a.r+u.r+10;
  return ntWalkTo(g,u,{x:a.x+(a.x-b.x)/d*m,y:a.y+(a.y-b.y)/d*m},12)
}
// 头身各归一个坦克。群嘲、弹射这类溅到的不算，玩家亲手点的照算。
function rhPairKeep(g,u,e){
  const h=g.rideQuest.head,b=g.byId[g.rideQuest.b];
  if(!isTank(g,u)||e.id!==h.id&&e.id!==b.id||rhSolo(g)||u===g.player&&u.target===e.id)return false;
  const cur=g.byId[b.target];
  return e.id!==(b.target===u.id||!cur?.alive||!isTank(g,cur)?b.id:h.id)
}
/* ---- 魂线 ---- */
function rhLinkStart(g,b,n,h){
  const k=h.links++;
  h.link={k,t0:g.t,on:g.t+RH_LINK.warn,end:g.t+RH_LINK.warn+RH_LINK.on,tick:g.t+RH_LINK.warn+.5,n:{},by:0,nx:0,order:null,slot:-1,
    blk:0,leak:0,held:0,bare:0};
  rhPick(g,b,h);
  n.until=h.link.on;
  const me=g.player,mine=h.link.by===me.id;
  ntSay(g,mine?'魂线要连上 · 你去挡':isTank(g,me)?'魂线 · 你别挡，接着拖':'魂线要连上 · 有人去挡',h.link.on)
}
// 挡线的排班：by 正在挡，nx 先站到线边等着，随时补上。单数次先叫玩家，再远程、近战，治疗垫底；坦克不去。
function rhPick(g,b,h){
  const L=h.link,u=g.byId[h.id];
  const pick=skip=>{
    let best=null,low=1e9;
    for(const p of g.party){
      if(!p.alive||isTank(g,p)||p.stun>0||p.swal>0||skip.includes(p.id))continue;
      const melee=CLS[p.cls].auto?.melee,role=roleOf(p),hp=p.hp/p.hpMax,me=p===g.player;
      // 没挡过的、血厚的、站得近的先上。实在没人，血少的和挡过的也得顶上去。
      const s=dist(p,u)+(role==='heal'?520:melee?190:0)+(1-hp)*240+(hp<.5?900:0)+(L.n[p.id]||0)*260+
        (me&&role==='dps'&&L.k%2===0&&!L.by?-2000:me?700:0);
      if(s<low){low=s;best=p}
    }
    return best?.id||0
  };
  const old=L.by,nx=g.byId[L.nx];
  L.by=nx?.alive&&!(nx.stun>0)&&nx.id!==old?nx.id:pick([old]);
  L.nx=pick([old,L.by]);
  L.slot=(L.slot+1)%4;
  L.order={t:g.t,k:'soul'};
}
// 线上离头最近的那个人替身子吃。along 是离头多远。
function rhOnLine(u,a,b){
  const dx=b.x-a.x,dy=b.y-a.y,d=len2(dx,dy)||1,c=dx/d,s=dy/d,x=u.x-a.x,y=u.y-a.y;
  const along=x*c+y*s,off=Math.abs(-x*s+y*c);
  return off<=RH_LINK.w+u.r&&along>a.r*.6&&along<d-b.r*.6?along:0
}
const RH_SLOTS=[136,106,78,52];
function rhBlockSpot(g,b,h,u){
  const a=g.byId[h.id],L=h.link,d=dist(a,b)||1;
  let k=RH_SLOTS[L.slot];
  const blk=g.byId[L.blk];
  if(blk&&blk!==u)k=Math.min(k,Math.max(a.r+u.r+4,rhOnLine(blk,a,b)-26));
  k=Math.min(k,Math.max(a.r+u.r+4,d-b.r-40));
  return {x:a.x+(b.x-a.x)/d*k,y:a.y+(b.y-a.y)/d*k}
}
function rhLinkTick(g,b,n,h,dt){
  const L=h.link,u=g.byId[h.id],c=rhCfg(g);
  let blk=null,near=1e9;
  for(const p of g.party)if(p.alive){const k=rhOnLine(p,u,b);if(k&&k<near){near=k;blk=p}}
  L.blk=blk?.id||0;
  const by=g.byId[L.by],on=g.t>=L.on;
  // 派去的人倒了、晕了、迟迟没到，换下一个。线上的人扛不住了，也先把下一个叫来。
  if(by&&(!by.alive||by.stun>0)||!by)rhPick(g,b,h);
  else if(on){
    L.bare=blk?0:L.bare+dt;
    if(L.bare>.55){L.bare=-.5;rhPick(g,b,h)}
    else if(blk&&blk.id===L.by&&((L.n[blk.id]||0)>=(blk===g.player?5:4)||blk.hp<blk.hpMax*.42)&&L.end-g.t>.6)rhPick(g,b,h)
  }
  if(!on)return;
  if(!L.said){L.said=1;n.until=L.end;
    ntSay(g,L.by===g.player.id?'站在魂线上 · 疼了就换人':isTank(g,g.player)?'魂线回血中 · 接着拖':'魂线回血中 · 轮着挡',L.end)}
  if(g.t>=L.tick){
    L.tick+=.5;
    if(blk){
      const k=L.n[blk.id]||0;L.n[blk.id]=k+1;L.held++;
      rhTear(g,b,blk,c.burn[0]+c.burn[1]*k,'魂线灼身');
      if(g.state!=='play')return
    }else{
      const v=Math.min(b.hpMax-b.hp,Math.round(b.hpMax*c.heal));
      L.leak++;b.hp+=v;ev(g,{k:'mheal',t:b.id,v})
    }
  }
  if(g.t>=L.end){
    (g.rideQuest.soul??=[]).push([L.held,L.leak]);
    // 线断了先缓一缓，给挡线的人让路的工夫。
    h.daze=g.t+1;h.held+=g.t-L.t0+1;h.link=null;n.until=0;n.goal=''
  }
}
function rhBlockDuty(g,b,n,u,h){
  const L=h.link;
  if(!L||L.by!==u.id&&L.nx!==u.id)return 0;
  const r=ntReacts(g,u,L.nx===u.id?L.ready??={k:'soul'}:L.order);
  if(r.forgot)return 0;
  u.target=h.id;dutyHold(u);
  const p=rhBlockSpot(g,b,h,u);
  if(L.by===u.id)return g.t<L.order.t+r.late?0:ntWalkTo(g,u,p,7);
  // 替补站在线边上，离线一步远，不抢着挨烧。
  const a=g.byId[h.id],d=dist(a,b)||1,nx=-(b.y-a.y)/d,ny=(b.x-a.x)/d,side=(u.x-a.x)*nx+(u.y-a.y)*ny>=0?58:-58;
  return ntWalkTo(g,u,{x:p.x+nx*side,y:p.y+ny*side},10)
}
/* ---- 每拍 ---- */
function rhTick(g,b,n,dt){
  const q=g.rideQuest,h=q.head,c=rhCfg(g);
  if(q.kneel&&g.t>=q.kneel){q.kneel=0;b.ntPose='foot'}
  if(!h){
    if(!q.burstAt)return;
    q.sever??=q.burstAt+c.first;
    if(g.t<q.sever-3||b.hp<=b.hpMax*.03)return;
    // 快到点就不再起新招，等场上收干净再放头。
    rhHush(g,b,n,1.6);
    // 坦克全倒了断首照样来，没人拖就是一次次合体，不能靠没坦克躲掉这招慢慢磨。
    if(g.t>=q.sever&&!rhBusy(g,b,n))rhStart(g,b,n);
    return
  }
  const u=g.byId[h.id];
  if(!u?.alive)return rhBreak(g,b,n);
  rhHush(g,b,n,2.4);
  u.stun=0;
  rhGrip(g,b,h,u);
  // 玩家自己拖的时候，脚下的箭头和电脑坦克走的是同一条路。
  if(b.target===g.player.id&&isTank(g,g.player))rhWay(g,b,h);
  const gap=h.gap=dist(u,b);
  if(h.link)rhLinkTick(g,b,n,h,dt);
  else if(g.t>=h.go){
    const age=g.t-h.go-h.held;
    if(!h.grip&&gap>250&&(h.links===0&&age>=RH_LINK.first||h.links===1&&age>=RH_LINK.again))rhLinkStart(g,b,n,h);
    else if(h.grip){
      // 被拽着走，追到脸上就停。
      const p=g.byId[h.grip.u],d=dist(u,p),step=clamp(d-u.r-p.r-6,0,c.pull*dt);
      if(step>0){u.x+=(p.x-u.x)/d*step;u.y+=(p.y-u.y)/d*step;u.moving=1;u.walk+=step*.11}
      h.pulled+=dt
    }
    else if(g.t>=h.daze){
      const step=Math.min(rhSpeed(g,h)*dt,gap),k=step/(gap||1),cx=(b.x-u.x)*k,cy=(b.y-u.y)*k;
      u.x+=cx;u.y+=cy;u.moving=1;u.walk+=step*.11;
      // 拦在头前面的人会被撞。从后面追着打没事，坦克皮厚不算。
      for(const p of g.party)if(p.alive&&!isTank(g,p)&&!(h.hit[p.id]>g.t)&&dist(p,u)<u.r+p.r+5&&(p.x-u.x)*cx+(p.y-u.y)*cy>0){
        h.hit[p.id]=g.t+2.5;q.bumps=(q.bumps||0)+1;
        raidHit(g,b,p,c.bump/b.khRaidTune[2],'断首撞击');
        rhFlash(g,'bump',p);
        if(g.state!=='play')return
      }
    }
  }
  if(g.state!=='play'||q.head!==h)return;
  {const to=rhHolder(g,b,h)||b;u.face=datan2(to.y-u.y,to.x-u.x)}
  h.gap=dist(u,b);h.low=Math.min(h.low,h.gap);
  if(h.gap<=RH_TOUCH&&g.t>h.go)rhJoin(g,b,n)
}
/* ---- 分工 ---- */
function rhDuty(g,b,n,u){
  const h=g.rideQuest?.head,a=rhHead(g);
  if(!h||!a)return 0;
  if(isTank(g,u))return rhTankDuty(g,b,n,u,h);
  const job=rhBlockDuty(g,b,n,u,h);
  if(job)return job;
  const C=CLS[u.cls],heal=roleOf(u)==='heal';
  u.target=a.id;
  // 头往身子那边飞，前头这一条谁都别站。
  const d=dist(a,b)||1,cx=(b.x-a.x)/d,cy=(b.y-a.y)/d,x=u.x-a.x,y=u.y-a.y,on=x*cx+y*cy,off=-x*cy+y*cx;
  const r=ntReacts(g,u,h),late=g.t<h.t0+.4+r.late;
  const melee=C.auto?.melee&&!heal;
  if(!late&&!h.link&&on>-8&&on<98&&Math.abs(off)<u.r+a.r+13){
    dutyHold(u);u.mx=u.my=0;
    const k=off>=0?1:-1,w=melee?-.55:0;
    moveTo(u,u.x+(-cy*k+cx*w)*60,u.y+(cx*k+cy*w)*60,2);
    return 1
  }
  if(melee){
    // 近战追在头的侧后方，几个人错开站。
    const k=g.party.indexOf(u)%2?1:-1,f=datan2(-cy,-cx)+k*.75,m=a.r+u.r+9;
    const w=ntWalkTo(g,u,{x:a.x+dcos(f)*m,y:a.y+dsin(f)*m},9);
    return d&&dist(u,a)-a.r<=u.r+MELEE_R-3?2:w      // 够得着就边跟边打
  }
  // 远程和治疗站到场子当中，头和坦克都够得着，不跟着满场跑。
  const tank=g.byId[b.target],far=dist(u,a)-a.r>C.rng-28||heal&&tank?.alive&&dist(u,tank)>HEAL_RANGE-25;
  const c=RH_YARD,i=g.party.indexOf(u),p={x:c.x+dcos(i*2.4)*(70+i%3*42),y:c.y+dsin(i*2.4)*(70+i%3*42)};
  if(!far&&dist(u,c)<235||dist(u,p)<16)return dutyStand(g,u);
  return ntWalkTo(g,u,p,14)
}
function rhTarget(g,u){
  const a=rhHead(g);
  return a&&!isTank(g,u)?a:null
}
// 打头不亏：伤害照记在自己名下，骑士同时掉同样多的血。身子没了头，砍上去只有三成。
function rhDamage(g,b,src,tg,d,o){
  const h=g.rideQuest?.head;
  if(!h||o.ntMirror)return d;
  if(tg.id===h.id){
    if(src?.team===0)dealDmg(g,null,b,Math.min(d,Math.max(0,tg.hp))*1.15,{raw:1,khEcho:1,nocrit:1,ntMirror:1});
    return b.alive?d:0
  }
  return tg===b&&src?.team===0&&!o.khEcho?d*.3:d
}
function rhStatus(g,b,n){
  const q=g.rideQuest,h=q.head,a=rhHead(g),me=g.player;
  if(!h||!a)return '';
  const L=h.link,gap=Math.max(0,Math.round(h.gap-RH_TOUCH));
  if(L){
    if(L.by===me.id)return L.blk===me.id?'你在挡魂线 · 已扛 '+(L.n[me.id]||0)+' 下':'去挡魂线 · 站到线上';
    if(L.n[me.id]&&L.blk!==me.id)return '有人接上了 · 退开';
  }
  if(isTank(g,me)){
    if(b.target===me.id||rhSolo(g))return '拖着身子跑 · 头还差 '+gap;
    return h.grip?.u===me.id?'拽住 '+Math.max(0,h.grip.end-g.t).toFixed(1)+' 秒 · 往反方向跑':'嘲讽断首 · 往反方向拽'
  }
  return '打碎断首 '+Math.ceil(a.hp/a.hpMax*100)+'% · 离身子 '+gap
}

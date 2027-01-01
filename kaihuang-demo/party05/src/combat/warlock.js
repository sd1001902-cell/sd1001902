/* ================= 术士：折磨与召唤 =================
   状态只挂在单位身上（u.wl），不进存档。玩家、电脑队友、对战共用这一份。
   折磨三咒是普通的减益（OWN_BUFF 按施法者分开），逐跳结算在 khWlTick。生魂是目标身上的 wl_husk，记每道的到期时刻。
   咒永远不会被消耗或清空，会被吃掉的只有生魂和苦痛的层数（combat/warlock-ring.js）。加速只让跳得更勤，剩余时间照常走。
   召唤的三只兽是 u.wl.beasts，每种最多一只，所以每名术士同时最多三只。主兽 left 为 0 表示常驻。 */
const WL_CURSE={wl_rot:KH_WL.rot,wl_pain:KH_WL.pain,wl_soul:KH_WL.soul};
const WL_IDS=Object.keys(WL_CURSE);
KH_PROCS_WL();
function KH_PROCS_WL(){
  khRegister('warlock',[
    { name:'三咒成环',id:'wl_drain',color:'#c9a6ff',skills:['wl_rot','wl_pain','wl_soul','wl_drain'],
      steps:['抽魂会点亮蚀骨咒，攒齐三道生魂点亮噬魂咒，苦痛涨满点亮苦痛咒。哪个亮按哪个，顺带把那道咒续满。',
        '可以点绵延不绝，抽魂给最短的一道咒续时间。','可以点恶咒传承，苦痛咒传染、搬走时带着已经涨上去的层数。',
        '可以点三魂俱裂和三项强化。强化一共最多 8 点。'] },
    { name:'异兽共鸣',id:'wl_order',color:'#ffc46b',skills:['wl_bolt','wl_zheng','wl_bifang','wl_order','wl_pounce'],
      steps:['三兽合击后共鸣，8 秒内选狰打单体或毕方打群怪，再接强化突袭。万兽之王期间首次三兽合击必亮。',
        '可以点长契，每次号令让副兽多待 3 秒。','可以点凶威，突袭过的目标多挨异兽 15% 伤害。',
        '可以点上古凶神和三项强化。强化一共最多 8 点。'] }
  ]);
}
/* 给伤害事件带的标记，只给画面用：诅咒是咒的编号，异兽是哪一只，号令里的前面加 order: */
const khWlMark=o=>o.khWlLit?'lit:'+o.khWlLit:o.khBeast?(o.khFrom==='wl_order'||o.khWlFollow?'order:':'')+o.khBeast:WL_CURSE[o.khPeriodic]||o.khPeriodic==='wl_husk'?o.khPeriodic:'';
const khWlFrom=(u,ti)=>!!u?.wl&&u.wl.ti===ti;
const khWlN=(u,key)=>u.flags?.[key]||0;
function khWlInit(G,u){
  const ti=u.flags?.wl_ti===2?1:0;
  if(!u.wl)u.wl={ti,beasts:[],combo:[],hits:0,again:null,hold:0,holdT:0,reap:-99,war:false,warT:-99,prey:0,preyT:0};
  const s=u.wl;
  if(s.ti!==ti){s.ti=ti;s.again=s.rip=s.last=null;s.combo.length=0;s.hold=0;if(u.cast?.chan)u.cast=null}
  if(ti===1){
    if(!s.beasts.some(b=>b.k==='qi'))s.beasts.unshift(khWlBeast(u,'qi',0));
  }else s.beasts.length=0;
}
function khWlGain(u,v){ if(u.alive)u.res=Math.min(u.resMax,u.res+v) }
/* 换图、复活、下坐骑：异兽回到主人身边 */
function khWlRecall(u){
  for(const b of u.wl?.beasts||[]){const [x,y]=khWlSeat(u,b);b.x=b.px=x;b.y=b.py=y;b.tid=0;b.leap=null}
}
function khWlDown(u){
  const s=u.wl;if(!s)return;
  s.combo.length=0;s.again=s.rip=s.last=null;s.hold=s.dry=0;s.preyT=0;s.war=false;
  s.beasts=s.beasts.filter(b=>b.k==='qi');khWlRecall(u);
}
/* 被击杀的敌人算谁的：余魂 */
function khWlKill(G,u){
  if(khWlN(u,'wl_reap')&&G.t-u.wl.reap>=5){u.wl.reap=G.t;khWlGain(u,1)}
}
/* 光靠身上的咒，几秒内就会倒下的小怪。野外全自动据此提前去找下一只 */
function khWlDoomed(u,t,sec=5){
  if(t.kind==='boss'||t.elite)return false;
  let sum=0;for(const id of WL_IDS){const b=hasBuff(t,id,u.id);if(b?.last)sum+=b.last*Math.floor(Math.min(sec,b.t))}
  return sum*.92>=t.hp;
}
const khWlTaken=u=>1-.02*khWlN(u,'wl_guard');
function khWlCost(G,u,id){
  if(id!=='wl_order')return SK[id].cost||0;
  return khBurstKey(G,u)==='wl_king'?KH_WL.order.cost:KH_WL.need;
}
/* ---------- 折磨 ---------- */
function khWlCurse(G,u,t,id){
  const D=WL_CURSE[id],had=hasBuff(t,id,u.id);
  engage(G,t,u);
  // 续咒只加时间，快到的下一跳不往后推，苦痛涨上去的也留着
  const b=addBuff(t,id,Math.max(D.dur,had?.t||0),{by:u.id,dur:D.dur});
  if(!had)Object.assign(b,{acc:0,g:0,cnt:0});
  b.sp=0;
  if(id==='wl_rot')khWlBite(G,u,t,b,0);
}
function khWlHusks(G,t,by){
  const h=hasBuff(t,'wl_husk',by);
  return h?h.ends.filter(e=>e>G.t+1e-6).length:0;
}
function khWlPeel(G,u,t){
  const D=KH_WL.husk,h=hasBuff(t,'wl_husk',u.id),ends=(h?.ends||[]).filter(e=>e>G.t+1e-6);
  const full=ends.length>=D.max;
  if(full)ends.splice(ends.indexOf(Math.min(...ends)),1);
  ends.push(G.t+D.dur);
  addBuff(t,'wl_husk',D.dur,{by:u.id,ends,n:ends.length,dur:D.dur});
  khV2Call(G,u,'peel',t);
  ev(G,{k:'wlPeel',u:u.id,t:t.id,n:ends.length,full});
}
/* 一跳。extra：0 正常，1 噬魂追加，2 三魂俱裂连跳 */
function khWlBite(G,u,t,b,extra){
  if(!t.alive||t.reset)return;
  const D=WL_CURSE[b.id];
  let k=1+.03*khWlN(u,'wl_curse');
  if(b.id==='wl_pain'){k*=(1+D.grow*(b.g||0))*(1+skb(u,'wl_pain','dmg'));if(extra!==2)b.g=Math.min(D.cap,(b.g||0)+1)}
  if(b.sp)k*=1+.05*khWlN(u,'wl_wide');
  if(G.led)G.led.at(u.id,b.id);
  const was=u.dmg;
  dealDmg(G,u,t,D.dmg*k*u.pow*u.dmgK,{raw:1,khFrom:b.id,khPeriodic:b.id});
  const d=u.dmg-was;
  if(!(d>0))return;
  b.last=d;
  if(extra!==2)khWlGain(u,u.target===t.id?KH_WL.biteQi:KH_WL.sideQi);
  const n=t.alive?khWlHusks(G,t,u.id):0;
  if(n){
    if(G.led)G.led.at(u.id,'wl_husk');
    dealDmg(G,u,t,d*n*khWlBack(G,u),{raw:1,khEcho:1,khExtra:1,nocrit:1,khPeriodic:'wl_husk'});
  }
  if(extra!==2&&t.alive)khOrCall(G,u,'bite',t);
  if(!extra&&b.id!=='wl_soul'&&t.alive){
    const q=hasBuff(t,'wl_soul',u.id);
    if(q&&q.t>0&&++q.cnt>=KH_WL.soul.every){q.cnt=0;khWlBite(G,u,t,q,1)}
  }
}
/* 减益每帧走一次（tick.js）。施术者的急速让咒跳得更快，持续时间不变（用户 2026-12-31 定）。加速时一帧里可能攒够不止一跳 */
function khWlTick(G,t,b,dt){
  const u=G.byId[b.by];
  if(!u?.wl||t.reset){b.t=0;return}
  if(b.id==='wl_husk'){b.n=khWlHusks(G,t,b.by);return}
  b.acc+=dt*(khBurstKey(G,u)==='wl_frenzy'?KH_WL.fast:1)/(u.sec?.speed||1);
  while(b.acc>=1-1e-7&&t.alive){b.acc-=1;khWlBite(G,u,t,b,0)}
}
function khWlSpreadOf(u,t){ return WL_IDS.map(id=>hasBuff(t,id,u.id)).filter(b=>b&&b.t>0) }
function khWlSpread(G,u,t){
  khWlHaul(G,u,t);if(!t.alive)return;
  const src=khWlSpreadOf(u,t),heir=khWlN(u,'wl_heir');
  // 用户 2026-12-31 定：没交战的也传，传到就开打。已交战的先处理，再按远近。
  // 走正常开怪那条路，隔着墙的、没解封的、团本里没开打的首领传不到。电脑队友只传已交战的，免得替玩家多拉怪。
  const war=e=>e.combat||khPvpG(G)?1:0,near=[];
  const all=G.units.filter(e=>e!==t&&khWlFoe(G,u,e)&&dist(e,t)-e.r<=KH_WL.spread.r&&(!G.pine||G.pine.fight.canHit(u,e)))
    .sort((a,b)=>war(b)-war(a)||dist(a,t)-dist(b,t));
  for(const e of all){
    if(!war(e)){if(u!==G.player)continue;engage(G,e,u,null,true);if(!e.combat)continue}
    near.push(e)
  }
  for(const e of near)for(const b of src){
    const o=hasBuff(e,b.id,u.id),g=heir&&b.id==='wl_pain'?b.g||0:0;
    // 只复制剩下的时间，更长的不覆盖。来回互传也只会越传越短
    if(!o)addBuff(e,b.id,b.t,{by:u.id,dur:WL_CURSE[b.id].dur,acc:b.acc,g,cnt:0,sp:1});
    else{ if(o.t<b.t){o.t=b.t;o.sp=1} o.g=Math.max(o.g||0,g) }
  }
  ev(G,{k:'wlSpread',u:u.id,t:t.id,ids:near.map(e=>e.id)});
}
/* 引导时一满七魄就剥魂，不等下一拍 */
function khWlFull(G,u){
  const c=u.cast,t=c?.chan&&G.byId[c.tid];
  if(t?.alive&&u.res>=KH_WL.need-1e-7){u.res=Math.max(0,u.res-KH_WL.need);khWlPeel(G,u,t)}
}
const khWlBeat=(G,u)=>KH_WL.drain.beat*(u.sec?.speed||1)*(G.ks?ksSwift(G):1);
/* 抽魂的一拍（finishCast 调）。引导一直在读条格里循环，移动、眩晕、目标没了都按读条的老规矩断 */
function khWlDrain(G,u,c,t){
  if(dist(u,t)-t.r>SK.wl_drain.range+40)return cancelCast(G,u);
  const s=u.wl,D=KH_WL.drain;
  if(G.raid&&u===G.player&&!c.khBasic)G.khSwingUntil=G.t+6;
  if(!t.combat&&t.team===1)engage(G,t,u);
  if(G.led)G.led.at(u.id,'wl_drain');
  dealDmg(G,u,t,khWlDrainDmg(G,u),{khFrom:'wl_drain'});
  khV2Call(G,u,'beat',t);
  khWlLure(G,u);
  if(u.cast!==c)return;
  khWlGain(u,D.gain);
  if(s.holdT!==t.id){s.holdT=t.id;s.hold=0}
  s.hold+=c.dur;
  if(khWlN(u,'wl_long')&&s.hold>=3-1e-6){
    s.hold-=3;
    let low=null;for(const b of khWlSpreadOf(u,t))if(!low||b.t<low.t)low=b;
    if(low)low.t+=3;
  }
  khWlFull(G,u);
  if(!t.alive){u.cast=null;u.act='';return}
  c.t=0;c.dur=khWlBeat(G,u);u.act='cast';u.actId='wl_drain';
}
/* ---------- 召唤 ---------- */
/* @include combat/warlock-resonance.js */
const WL_SEAT={qi:[-38,20],zheng:[-30,-26],bi:[-54,-4]},WL_SPD={qi:225,zheng:265,bi:250};
function khWlSeat(u,b){
  const [f,s]=WL_SEAT[b.k],c=dcos(u.face),n=dsin(u.face);
  return [u.x+c*f-n*s,u.y+n*f+c*s];
}
function khWlBeast(u,k,left){
  const b={k,left,x:u.x,y:u.y,px:u.x,py:u.y,t:.6,tid:0,face:u.face,act:'',actT:9,walk:0,mv:0,leap:null,born:0};
  const [x,y]=khWlSeat(u,b);b.x=b.px=x;b.y=b.py=y;return b;
}
const khWlHas=(u,k)=>u.wl?.beasts.find(b=>b.k===k)||null;
function khWlFoe(G,u,t){return !!t&&t.alive&&t.team!==u.team&&!t.reset&&!t.fly&&!(t.down>0)&&!t.m7down&&!t.def?.sunk}
/* 兽打一下。kind：'auto' 普攻，'enter' 入场，'order' 号令，'pounce' 突袭 */
function khWlHit(G,u,b,t,amt,kind,all,quake){
  if(!khWlFoe(G,u,t))return false;
  let k=1;
  if(b.k==='qi'){k*=1+.04*khWlN(u,'wl_god');if(kind==='auto')k*=1+.08*khWlN(u,'wl_claw')}
  else k*=(1+.06*khWlN(u,'wl_pack'))*(1+.05*khWlN(u,'wl_twin'));
  if(kind==='order')k*=(1+.08*khWlN(u,'wl_rule'))*(all?1+.05*khWlN(u,'wl_choir'):1);
  if(u.wl.prey===t.id&&u.wl.preyT>G.t)k*=1.15;
  const follow=kind==='wl_zheng'||kind==='wl_bifang'||kind==='rush';
  const from=kind==='order'?'wl_order':kind==='pounce'||kind==='rush'?'wl_pounce':
    kind==='enter'?(b.k==='bi'?'wl_bifang':'wl_zheng'):follow?kind:'wl_beast';
  if(G.led)G.led.at(u.id,from);
  const was=u.dmg;
  dealDmg(G,u,t,amt*k,{khBeast:b.k,khFrom:from,khWlFollow:follow,khWlAll:all,khWlQuake:quake});
  return u.dmg>was;
}
function khWlFire(G,u,b,t,amt,kind,all){
  const list=G.units.filter(e=>e!==t&&t2ok(u,e)&&(e.combat||khPvpG(G))&&dist(e,t)-e.r<=KH_WL.bi.r);
  const hit=khWlHit(G,u,b,t,amt,kind,all);
  for(const e of list)khWlHit(G,u,b,e,amt*KH_WL.bi.side,kind,all);
  return hit;
}
function khWlSummon(G,u,k,t,quiet){
  let b=khWlHas(u,k);
  if(b)b.left=Math.max(b.left,KH_WL.life);
  else{b=khWlBeast(u,k,KH_WL.life);u.wl.beasts.push(b)}
  b.born=G.t;
  if(khWlFoe(G,u,t)){
    b.tid=t.id;khWlLeap(G,b,t);b.t=k==='bi'?KH_WL.bi.iv:KH_WL.zheng.iv;
    if(!quiet)engage(G,t,u);
    if(k==='bi')khWlFire(G,u,b,t,KH_WL.bi.enter,'enter');else khWlHit(G,u,b,t,KH_WL.zheng.enter,'enter');
  }
  ev(G,{k:'wlSummon',u:u.id,b:k,x:b.x,y:b.y});
}
/* 扑过去：0.18 秒滑到目标边上，伤害照出手那一刻算 */
function khWlLeap(G,b,t){
  const a=datan2(b.y-t.y,b.x-t.x),d=t.r+(b.k==='bi'?34:24);
  b.leap={t:0,d:.18,x0:b.x,y0:b.y,x1:t.x+dcos(a)*d,y1:t.y+dsin(a)*d};
  b.act='atk';b.actT=0;b.face=datan2(t.y-b.y,t.x-b.x);
}
/* 号令：一次排好整段出手。毕方俯冲、狰三连咬、穷奇跃砸，约 1.2 秒 */
function khWlOrder(G,u,t){
  const s=u.wl,all=!!khWlHas(u,'zheng')&&!!khWlHas(u,'bi');
  engage(G,t,u);
  for(const b of s.beasts)if(b.left>0){
    if(khWlN(u,'wl_bond'))b.left+=3;
    b.left=Math.max(b.left,1.4);      // 听了令就打完这一轮再走
  }
  const row=[];
  if(khWlHas(u,'bi'))row.push(['bi',.15]);
  if(khWlHas(u,'zheng'))row.push(['zheng',.45],['zheng',.62],['zheng',.79]);
  row.push(['qi',row.length?1.15:.35]);
  const king=all&&khBurstKey(G,u)==='wl_king'?khBurstState(G,u):null;
  s.combo.push({t:0,tid:t.id,row,all,king,x:t.x,y:t.y});
  khV2Call(G,u,'order',t);khOrCall(G,u,'order',t,all);
  ev(G,{k:'wlOrder',u:u.id,t:t.id,all});
}
function khWlNext(G,u,b,x,y){
  let best=null,bd=300;
  for(const e of G.units)if(khWlFoe(G,u,e)&&(e.combat||khPvpG(G))){const d=len2(e.x-x,e.y-y)-e.r;if(d<bd){bd=d;best=e}}
  return best;
}
function khWlCombo(G,u,dt){
  const s=u.wl,O=KH_WL.order;
  for(let i=s.combo.length-1;i>=0;i--){
    const o=s.combo[i];o.t+=dt;
    while(o.row.length&&o.t>=o.row[0][1]-1e-7){
      const [k]=o.row.shift(),b=khWlHas(u,k);if(!b)continue;
      let t=G.byId[o.tid];
      if(!khWlFoe(G,u,t)){t=khWlNext(G,u,b,o.x,o.y);if(!t)continue;o.tid=t.id}
      o.x=t.x;o.y=t.y;khWlLeap(G,b,t);
      if(o.echo)khWlEchoStep(G,u,b,t,o.echo);
      else if(k==='bi')khWlFire(G,u,b,t,O.bi,'order',o.all);
      else if(k==='zheng')khWlHit(G,u,b,t,O.zheng,'order',o.all);
      else{
        khWlHit(G,u,b,t,O.qi,'order',o.all);
        const quake=o.all&&khWlN(u,'wl_elder');
        if(quake)for(const e of G.units.filter(e=>t2ok(u,e)&&(e.combat||khPvpG(G))&&len2(e.x-o.x,e.y-o.y)-e.r<=O.r))khWlHit(G,u,b,e,O.quake,'order',true,true);
        ev(G,{k:'wlSlam',u:u.id,x:o.x,y:o.y,all:o.all,quake:!!quake});
        if(o.all)khWlResonate(G,u,o.king);
      }
    }
    if(!o.row.length)s.combo.splice(i,1);
  }
}
function khWlPounce(G,u,t,rush){
  const s=u.wl,b=khWlHas(u,'qi');if(!b)return;
  engage(G,t,u);
  if(khWlN(u,'wl_dread')){s.prey=t.id;s.preyT=G.t+6}
  for(const x of s.beasts){x.tid=t.id;if(x!==b)x.t=Math.min(x.t,.25)}
  khWlLeap(G,b,t);khWlHit(G,u,b,t,KH_WL.pounce*(rush?KH_WL.echo.rush:1),'pounce');
  if(rush){
    khWlGain(u,KH_WL.echo.gain);
    for(const x of s.beasts)if(x!==b&&khWlFoe(G,u,t)){
      khWlLeap(G,x,t);khWlHit(G,u,x,t,KH_WL[x.k].dmg,'rush');
    }
  }
  ev(G,{k:'wlSlam',u:u.id,x:t.x,y:t.y,rush});
}
function khWlKing(G,u){
  const t=G.byId[u.target],on=khWlFoe(G,u,t)&&t.combat&&dist(u,t)-t.r<=SK.wl_zheng.range+60?t:null;
  for(const k of ['bi','zheng'])khWlSummon(G,u,k,on,true);
  u.res=u.resMax;
}
/* 兽能不能动手：跟契兽同一套规矩，不替玩家开怪 */
function khWlOn(G,u,t){
  return khWlFoe(G,u,t)&&(khPvpG(G)||t.combat)&&(!ksPullHoldDps(G,u)||(u.mx||u.my)&&ksPullSafe(G,u,t));
}
function khWlMove(G,u,b,t,dt){
  const fast=khBurstKey(G,u)==='wl_king'?1.25:1;
  let gx,gy,stop;
  if(t){gx=t.x;gy=t.y;stop=t.r+(b.k==='bi'?52:26)}else{[gx,gy]=khWlSeat(u,b);stop=8}
  let dx=gx-b.x,dy=gy-b.y,d=len2(dx,dy),detour=false;
  if(!t&&d>420){[b.x,b.y]=khWlSeat(u,b);b.mv=0;return false}
  // 栈道转角直线不通时，走地上的绕桥，毕方直接飞过去
  if(G.tw&&b.k!=='bi'&&d<=900&&!twFree(G,...plane(b),gx+SX,gy*KY+SY)){
    const step=twStep(G,...plane(b),gx+SX,gy*KY+SY,stop);
    dx=step.tx-SX-b.x;dy=(step.ty-SY)/KY-b.y;d=len2(dx,dy);stop=step.stop;detour=true;
  }
  if(d>stop){
    const st=Math.min(d-stop,WL_SPD[b.k]*fast*dt);b.x+=dx/d*st;b.y+=dy/d*st;b.walk+=st*.11;b.mv=1;b.face=datan2(dy,dx);
  }else b.mv=0;
  return !detour&&d<=stop+16;
}
function khWlBeasts(G,u,dt){
  // 过关、传送以后离主人太远，直接回到身边
  if(u.wl.beasts.some(b=>len2(b.x-u.x,b.y-u.y)>760))khWlRecall(u);
  const s=u.wl,rate=khOrFold(G,u,'rate',(khBurstKey(G,u)==='wl_king'?KH_WL.haste:1)/(u.sec?.speed||1));
  for(let i=s.beasts.length-1;i>=0;i--){
    const b=s.beasts[i];
    b.px=b.x;b.py=b.y;b.actT+=dt;
    if(b.left>0&&(b.left-=dt)<=0){
      khClear(G,b.k==='bi'?'wl_bifang':'wl_zheng',u);
      ev(G,{k:'wlGone',u:u.id,b:b.k,x:b.x,y:b.y});s.beasts.splice(i,1);continue
    }
    let t=G.byId[u.target];
    if(!khWlOn(G,u,t)){t=G.byId[b.tid];if(!khWlOn(G,u,t)||dist(u,t)>560)t=null}
    if(!t&&s.beasts.length&&u.alive){const e=khWlNext(G,u,b,b.x,b.y);t=khWlOn(G,u,e)?e:null}
    if(t&&khSaddled(G,u))t=null;      // 主人骑着，异兽只跟着跑
    b.tid=t?t.id:0;
    if(b.leap){
      const L=b.leap;L.t+=dt;const p=Math.min(1,L.t/L.d);
      b.x=L.x0+(L.x1-L.x0)*p;b.y=L.y0+(L.y1-L.y0)*p;b.mv=0;if(p>=1)b.leap=null;
      b.t-=dt*rate;continue;
    }
    const near=khWlMove(G,u,b,t,dt);
    b.t-=dt*rate;
    // 团本里玩家停手太久，兽也停，跟契兽一样
    if(!t||!near||b.t>0||G.raid&&u===G.player&&!(G.khSwingUntil>G.t))continue;
    const D=KH_WL[b.k];b.t=D.iv;b.act='atk';b.actT=0;b.face=datan2(t.y-b.y,t.x-b.x);
    const hit=b.k==='bi'?khWlFire(G,u,b,t,D.dmg,'auto'):khWlHit(G,u,b,t,D.dmg,'auto');
    if(hit&&++s.hits>=KH_WL.every){s.hits=0;khWlGain(u,1)}
  }
}
/* ---------- 每帧、出手 ---------- */
function khWlUpdate(G,u,dt){
  const s=u.wl;
  // 先机：上一场打完 3 秒以后再进战才算新的一场
  const war=G.units.some(e=>e.team!==u.team&&e.alive&&!e.reset&&(e.combat||khPvpG(G)));
  if(war){if(!s.war&&G.t-s.warT>3&&khWlN(u,'wl_first'))khWlGain(u,1);s.warT=G.t}
  s.war=war;
  if(s.ti===1){khWlBeasts(G,u,dt);if(s.combo.length)khWlCombo(G,u,dt);return}
  khWlFull(G,u);
  khWlSync(G,u);
  // 抽魂途中放了别的咒，公共冷却一转完自动接回去
  const a=s.again;if(!a)return;
  a.t-=dt;
  if(a.t<=0||(u.mx||u.my)&&!khOrSkate(G,u,'wl_drain')||u.target!==a.tid||u.stun>0){s.again=null;return}
  if(u.cast||u.queue||u.gcd>0)return;
  s.again=null;
  const r=castSk(G,u,'wl_drain',false,a.basic);
  if(r==='ok'&&a.auto&&u.cast)u.cast.khAuto=true;
}
/* 引导中放得出别的技能时，把引导放到一边 */
function khWlPause(G,u,id){
  const c=u.cast;u.cast=null;
  u.wl.again=id==='wl_drain'?null:{tid:c.tid,t:2.5,basic:!!c.khBasic,auto:!!c.khAuto};
}
function khWlDo(G,u,id,t,m,lit){
  if(lit&&WL_LIT[id]&&khWlReap(G,u,id,t))return true;
  if(lit?.data?.wlEcho){khWlEchoStart(G,u,t,id);return true}
  switch(id){
    case 'wl_rot': case 'wl_pain': case 'wl_soul': khWlCurse(G,u,t,id);break;
    case 'wl_plague': khWlSpread(G,u,t);break;
    case 'wl_hush': engage(G,t,u);tryIntr(G,u,t);break;
    case 'wl_shell': {
      // 三道生魂齐着就一起喂进去，盾厚一大截。想拿它们打，就先按噬魂咒
      const foe=G.byId[u.target],eat=khWlFed(G,u),v=u.hpMax*(KH_WL.shell.k+(eat?KH_WL.ring.eat:0))*(1+.1*khWlN(u,'wl_shellk'));
      if(u.shield<v){
        if(eat&&khWlEat(G,u,foe))ev(G,{k:'wlReap',u:u.id,t:foe.id,id});
        u.khWardSource=null;u.t2ward=0;u.shU=u.id;u.shK=id;u.wardBy=0;u.shield=v;u.shieldT=KH_WL.shell.dur}
    } break;
    case 'wl_bolt': addProj(G,u,t,'vbolt',760,{dmg:KH_WL.bolt.dmg*m*u.pow*u.dmgK,khFrom:id,wlGain:KH_WL.bolt.gain});break;
    case 'wl_zheng': khWlSummon(G,u,'zheng',t);break;
    case 'wl_bifang': khWlSummon(G,u,'bi',t);break;
    case 'wl_order': khWlOrder(G,u,t);break;
    case 'wl_pounce': khWlPounce(G,u,t,lit?.data?.wlRush);break;
    default: return false;
  }
  return true;
}
/* 放之前的检查，返回失败原因 */
function khWlBlock(G,u,id,t){
  if(SK[id].wl!==undefined&&SK[id].wl!==u.wl?.ti)return 'unknown';
  if(WL_ECHO_KEYS[id]&&khReady(G,id,u)?.data.wlEcho&&!khWlHas(u,WL_ECHO_KEYS[id].k))return 'cd';
  if(id==='wl_plague'&&!khWlSpreadOf(u,t).length&&!khWlCarry(G,u,t))return 'nocurse';
  return '';
}

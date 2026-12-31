/* ================= 折磨 · 三咒成环（用户 2026-12-31 定） =================
   抽魂是自动放的底子，只负责点亮别的键：
     抽魂 → 夜哭（蚀骨咒亮）→ 多拿魄 → 三道生魂 → 吞魂（噬魂咒亮）→ 苦痛猛涨 → 痛极（苦痛咒亮）→ 再送一次夜哭。
   亮着的键按下去顺带把那道咒续满。夜哭跟着人走，能存两次。吞魂和痛极看当前目标身上攒够没有，换了目标就灭。
   点亮走共用的 khOffer，所以要在野外或副本、主修满 5 点、三道咒都在技能栏上才成环。
   竞技场、战场、还没主修的新号不成环，抽魂和生魂照老数算，伤害不吃亏。 */
const WL_LIT={
  wl_rot:{n:'夜哭',led:'wl_cry',d:'抽魂勾出一声夜哭。蚀骨咒打出一记重击，多得 1 魄，顺带续满。能存两次，留着走路时用。'},
  wl_soul:{n:'吞魂',led:'wl_devour',d:'三道生魂攒齐。噬魂咒把它们一口吞下，打出最重的一击，苦痛咒立刻再涨 4 层，顺带续满。'},
  wl_pain:{n:'痛极',led:'wl_agony',d:'苦痛涨到头了。苦痛咒把疼痛一次结清，从头再涨，并送一次夜哭，顺带续满。'}
};
const khWlLoop=(G,u)=>u.wl?.ti===0&&WL_IDS.every(id=>u.sk.includes(id))&&!!khPath(G,u);
const khWlDrainDmg=(G,u)=>(khWlLoop(G,u)?KH_WL.ring.drain:KH_WL.drain.dmg)*(1+skb(u,'wl_drain','dmg'));
/* 一道生魂反馈多少，离魂和橙装加的都算上 */
const khWlBack=(G,u)=>khOrFold(G,u,'husk',(khWlLoop(G,u)?KH_WL.ring.back:KH_WL.husk.back)+KH_WL.husk.rip*khWlN(u,'wl_rip'));

function khWlLight(G,u,id,o){
  const L=WL_LIT[id];return khOffer(G,u,{id,name:L.n,color:SK[id].col,desc:L.d,...o});
}
function khWlCry(G,u){
  const R=KH_WL.ring;u.wl.dry=0;
  khWlLight(G,u,'wl_rot',{dur:R.keep,stacks:Math.min(R.store,(khReady(G,'wl_rot',u)?.stacks||0)+1)});
}
/* 抽魂一拍：有几率勾出夜哭，连着几拍没有就必出一次 */
function khWlLure(G,u){
  const R=KH_WL.ring;if(!khWlLoop(G,u))return;
  u.wl.dry=(u.wl.dry||0)+1;
  if(u.wl.dry>=R.sure||G.rnd()<R.cry+R.cryUp*khWlN(u,'wl_lure'))khWlCry(G,u);
}
/* 吞魂、痛极每帧照目标身上的实数点亮或熄灭，圈里走的就是还能按多久 */
function khWlLamp(G,u,id,left){
  const a=khReady(G,id,u);
  if(!(left>.05)){if(a)khClear(G,id,u);return}
  if(a)a.until=G.t+left;else khWlLight(G,u,id,{dur:left});
}
function khWlSync(G,u){
  const s=u.wl,t=G.byId[u.target],on=khWlFoe(G,u,t);
  if(on){      // 记下最近一个中咒的目标，移咒要用。人倒了咒就清掉，所以每帧存一份
    const list=khWlSpreadOf(u,t);
    if(list.length)s.last={tid:t.id,at:G.t,rows:list.map(b=>({id:b.id,g:b.g||0}))};
  }
  if(s.rip)khWlRip(G,u);
  if(!khWlLoop(G,u))return;
  const h=on&&hasBuff(t,'wl_husk',u.id),b=on&&hasBuff(t,'wl_pain',u.id);
  khWlLamp(G,u,'wl_soul',h&&khWlHusks(G,t,u.id)>=KH_WL.husk.max?Math.min(...h.ends.filter(e=>e>G.t+1e-6))-G.t:0);
  khWlLamp(G,u,'wl_pain',b&&b.g>=KH_WL.pain.cap?b.t:0);
}
/* 现在按魂魄护体会不会吃魂 */
const khWlFed=(G,u)=>khWlLoop(G,u)&&khWlFoe(G,u,G.byId[u.target])&&khWlHusks(G,G.byId[u.target],u.id)>=KH_WL.husk.max;
/* 吃掉目标身上的三道生魂，不够三道不动 */
function khWlEat(G,u,t){
  const h=khWlFoe(G,u,t)&&hasBuff(t,'wl_husk',u.id);
  if(!h||khWlHusks(G,t,u.id)<KH_WL.husk.max)return false;
  h.ends=[];h.n=0;h.t=0;return true;
}
function khWlSmite(G,u,t,id,dmg){
  if(!t.alive)return;
  if(G.led)G.led.at(u.id,WL_LIT[id].led);
  dealDmg(G,u,t,dmg*(1+.04*khWlN(u,'wl_into'))*u.pow*u.dmgK,{raw:1,khFrom:id,khWlLit:id});
}
/* 按下亮着的咒。返回 false 表示条件已经不在了，照普通的咒放 */
function khWlReap(G,u,id,t){
  const R=KH_WL.ring;
  if(id==='wl_soul'&&khWlHusks(G,t,u.id)<KH_WL.husk.max)return false;
  if(id==='wl_pain'&&!(hasBuff(t,id,u.id)?.g>=KH_WL.pain.cap))return false;
  khWlCurse(G,u,t,id);
  ev(G,{k:'wlReap',u:u.id,t:t.id,id});
  if(id==='wl_rot'){khWlGain(u,R.cryQi);khWlSmite(G,u,t,id,R.cryDmg);return true}
  const b=hasBuff(t,'wl_pain',u.id);
  if(id==='wl_pain'){
    const v=KH_WL.pain.dmg*(1+KH_WL.pain.grow*b.g)*(1+skb(u,id,'dmg'))*R.pain;
    b.g=0;khWlCry(G,u);khWlSmite(G,u,t,id,v);return true;
  }
  khWlEat(G,u,t);
  if(b&&b.t>0)b.g=Math.min(KH_WL.pain.cap,(b.g||0)+R.push);
  if(khWlN(u,'wl_split'))u.wl.rip={tid:t.id,n:R.rip,at:G.t+.15};
  khWlSmite(G,u,t,id,R.soul);
  khV2Call(G,u,'devour',t);
  return true;
}
/* 三魂俱裂：吞魂之后三种咒各连跳三次，咒都留着。不回魄，不涨苦痛，也不推进噬魂的计数 */
function khWlRip(G,u){
  const r=u.wl.rip,t=G.byId[r.tid];
  if(!khWlFoe(G,u,t)){u.wl.rip=null;return}
  if(G.t<r.at)return;
  for(const id of WL_IDS){const b=hasBuff(t,id,u.id);if(b&&b.t>0&&t.alive)khWlBite(G,u,t,b,2)}
  ev(G,{k:'wlRip',u:u.id,t:t.id});
  r.at+=.2;if(--r.n<=0)u.wl.rip=null;
}
/* 移咒：这个目标缺哪几道，就从上一个目标搬哪几道过来，时间从头算。上一个倒下 10 秒内也行 */
function khWlCarry(G,u,t){
  const l=u.wl?.last;
  if(!t||!l||l.tid===t.id)return null;
  const q=G.byId[l.tid];
  const rows=(q?.alive?khWlSpreadOf(u,q):G.t-l.at<=KH_WL.ring.recall?l.rows:[]).filter(b=>!(hasBuff(t,b.id,u.id)?.t>0));
  return rows.length?rows:null;
}
function khWlHaul(G,u,t){
  const rows=khWlCarry(G,u,t);if(!rows)return false;
  const from=u.wl.last.tid,heir=khWlN(u,'wl_heir');
  for(const r of rows.map(b=>({id:b.id,g:b.g||0}))){
    khWlCurse(G,u,t,r.id);if(!t.alive)break;
    if(r.id==='wl_pain'&&heir)hasBuff(t,r.id,u.id).g=r.g;
  }
  ev(G,{k:'wlCarry',u:u.id,t:t.id,from});
  return true;
}

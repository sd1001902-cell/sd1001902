// 穷奇 · 恶赏。分组与结算使用相同的未进食条件，圈内贪食者照样受伤。
MOB.t_qiongqi.abil=[];
/* 普通、英雄的窗口和后果，只有这张表分两档。
   gather 噬义从亮圈到结算几秒，relay 第几秒叫两人换圈，share 一圈的总伤害（按几管血算，圈里的人平分），
   hunt 缺人以后追来的狡几秒内要杀掉，catch 没杀掉全团掉几成，early/land 腾空那两只没杀掉各掉几成，pounce 扑食没接住掉几成，
   chase、wing 这两种狡的血是穷奇的几成。pack 每轮分摊完固定追来几只，缺人再多一只。 */
const KH_FEAST={
  normal:{gather:6,relay:2.85,share:1.6,hunt:8,catch:.32,early:.30,land:.24,pounce:.45,chase:.008,wing:.009,pack:0},
  heroic:{gather:5,relay:2.4,share:2.4,hunt:6,catch:.65,early:.45,land:.36,pounce:.60,chase:.016,wing:.009,pack:1}
};
const khFeast=g=>KH_FEAST[g.heroic?'heroic':'normal'];
// 漏分摊的追兵和腾空的伏兵均可选中、嘲讽、击杀。只结算仍然存活的敌人。
function ydMeatHunt(g,b,s,prey,fly,many=1,short=true){
  const team=[],off=g.rnd()*TAU;
  for(let i=0;i<(fly?2:many);i++){
    const p=ydPolar(b,off+PI*i,207);
    const u=mkMob(g,'t_jiao',b.lv,p.x,p.y,{sumBy:b.id,dmgK:b.pow/lvK(b.lv)});
    clampB(g,u);u.px=u.x;u.py=u.y;u.hx=b.hx;u.hy=b.hy;
    u.hp=u.hpMax=Math.round(b.hpMax*khFeast(g)[fly?'wing':'chase']);
    u.huntAt=g.t+(fly?(i?12:5.5):khFeast(g).hunt);
    u.combat=true;u.combatT=g.t;u.stun=.85;u.prio=3;
    if(prey?.alive)addThreat(u,prey,150);
    team.push(u)
  }
  g.addsT=g.t;s.chase={team,end:g.t+(fly?12:khFeast(g).hunt),fly};
  s.front.summoned+=team.length;
  if(!fly)khCall(g,'hunt',(short?'噬义缺人 · ':'狡追来了 · ')+Math.ceil(khFeast(g).hunt)+' 秒内杀掉'+(many>1?many+' 只狡':short?'追来的狡':'它'))
}
function ydMeatCheck(g,b,s){
  const h=s.chase;if(!h)return;
  for(const u of h.team)if(u.alive&&g.t>=u.huntAt){
    const early=u.huntAt<h.end;
    kill(g,u,null);u.huntScored=true;s.front.missed++;
    s.rest=g.t+2;      // 全团刚掉一截血，等两秒再起「猎群长啸」，不叠成一下（raid/cadence.js 看这个）
    const n=early?'狡群先扑':h.fly?'落地扑杀':'狡群追击';
    for(const p of liveP(g))raidHit(g,b,p,khFeast(g)[early?'early':h.fly?'land':'catch']/(b.khRaidTune?.[2]||1),n);
    if(early&&h.team.some(a=>a.alive))khCall(g,'hunt','先扑未阻止 · 立即转另一只狡',-1)
  }
  for(const u of h.team)if(!u.alive&&!u.huntScored){
    u.huntScored=true;
    s.front.killed++;if(!h.fly)khCall(g,'saved','已击杀追兵 · 化解追击')
  }
  if(h.team.some(u=>u.alive))return;
  s.chase=null
}
function ydMeatWave(g,b,s,fly){
  bpRound(g);
  const n=fly?6:3,off=g.rnd()*TAU;
  s.wave={at:g.t,fly,items:[],eat:0,until:g.t+8,share:g.t+(fly?12:10),assigned:{},
    // 上一份肉还叼着、来不及再抢的，这一轮算吃到。
    mine:s.fed[g.player.id]>g.t+6};
  for(let i=0;i<n;i++){
    const p=ydPolar(b,off+TAU*i/n,fly?212:157);
    p.r=38;p.hold={};clampB(g,p);s.wave.items.push(p)
  }
  if(fly){
    if(g.heroic)ydMeatHunt(g,b,s,g.tanks.find(u=>u!==g.tank&&u.alive),true);
    s.flew=true;s.wave.feather=g.t+1;
    b.swing=null;b.bc={id:'wingFeast',n:'腾空',t:0,dur:12,intr:0,hard:1,ab:{}};b.wind=12
  }
  khCall(g,'meat',fly?(g.heroic?'腾空 · 先杀五秒半的狡，再杀十二秒的狡':'腾空 · 六份肉，落地分摊'):'抢肉增伤，吃了会被它扑')
}
function ydMeatShare(g,b,s,w){
  const list=liveP(g).filter(p=>p!==g.tank&&!(s.fed[p.id]>g.t));
  const parties=w.parties=[];
  for(let j=0;j<2&&list.length;j++){
    const u=list.splice((g.rnd()*list.length)|0,1)[0];
    parties.push({mark:u,home:splitSpot(g,{s:b.id,side:j===0?1:-1}),group:[u],need:0})
  }
  if(parties.length===2&&dist(parties[0].home,parties[1].home)<210){
    const F=fightBox(g);parties.forEach((q,i)=>{q.home={x:F.cx+(i?160:-160),y:F.cy}})
  }
  for(const p of list){
    const a=parties[0],d=parties[1];
    (a.group.length<d.group.length||a.group.length===d.group.length&&dist(p,a.home)<=dist(p,d.home)?a:d).group.push(p)
  }
  w.end=g.t+khFeast(g).gather;
  if(g.heroic&&(w.fly||b.hp<=b.hpMax*.5||s.rounds%2===0)&&parties.length===2&&parties.every(q=>q.group.length>1)){
    // 两名非队长临时换圈，不改变两圈的人数要求。
    w.relayAt=g.t+khFeast(g).relay
  }
  for(const q of parties)q.need=q.group.length;
  khCall(g,'mercy',w.relayAt?'噬义 · 先分两圈，随后两人换位':'噬义 · 没吃肉的分两圈')
}
// 吃肉的代价：分摊前它扑向叼肉最多的人。主坦三秒内嘲讽就转去扑主坦，没接住那人挨一口。
function ydMeatPounce(g,b,s,w){
  w.pounced=true;
  const u=liveP(g).filter(p=>s.fed[p.id]>g.t&&!isTank(g,p)).sort((x,y)=>(s.ate[y.id]||0)-(s.ate[x.id]||0)||s.fed[y.id]-s.fed[x.id])[0];
  if(!u)return;
  // 电脑主坦越熟越少漏接。反应时间留到半秒以后，让人看得清它先扑谁、再被拉走。
  const t=g.tank,bot=t?.kind==='bot';
  s.pounce={id:u.id,at:g.t,end:g.t+3,react:g.t+.6+g.rnd()*.9,skip:bot&&g.rnd()<Math.max(.05,.26-.018*khCrewMastery(g,t))};
  if(!w.fly){b.swing=null;b.bc={id:'pounce',n:'扑食',t:0,dur:3,intr:0,hard:1,ab:{}};b.wind=3}
  // 只提醒接的人和被盯的人，别人看连线就够。
  if(g.player===t)khCall(g,'pounce','它要扑人，快嘲讽');
  else if(u===g.player)khCall(g,'pounce','它盯上你了，等主坦嘲讽')
}
function ydMeatPounceTick(g,b,s){
  const v=s.pounce,u=g.byId[v.id],t=g.tank;
  const by=g.byId[hasBuff(b,'taunt')?.by],held=by?.alive&&isTank(g,by);
  if(!held&&t?.alive){
    if(t===g.player){if(u.alive)b.target=u.id}
    else if(!v.skip&&g.t>=v.react){const k=t.target;t.target=b.id;castSk(g,t,TANK_TAUNT[t.cls]);t.target=k}
  }
  if(!held&&u.alive&&g.t<v.end)return;
  s.pounce=null;
  if(b.bc?.id==='pounce'){b.bc=null;b.wind=0}
  if(held){ev(g,{k:'buff',t:by.id,n:'接住扑食'});return}
  if(!u.alive)return;
  const q=ydPolar(u,ydBearing(u,b),b.r+u.r+3);
  b.x=q.x;b.y=q.y;clampB(g,b);
  if(t===g.player)khReviewFault(g,s.id);
  // 写的是真正掉的血，团本机制倍率先除掉。
  raidHit(g,b,u,khFeast(g).pounce/(b.khRaidTune?.[2]||1),'扑食')
}
function ydMeatRelay(g,s,w){
  w.relayAt=0;
  const [a,b]=w.parties;
  const pick=q=>q.group.filter(u=>u!==q.mark&&u.alive).sort((x,y)=>dist(x,q.mark)-dist(y,q.mark))[0];
  const x=pick(a),y=pick(b);if(!x||!y)return;
  a.group[a.group.indexOf(x)]=y;b.group[b.group.indexOf(y)]=x;
  w.movers=[x,y];s.front.relays++;
  khCall(g,'relay',w.movers.includes(g.player)?'你被点名 · 跟线换圈':'两人换圈 · 其余站稳')
}
// 站在交叠区最多计作一人，哪怕两个标记压在一起也不能两边都算。
function ydMeatInside(g,w,q,u){
  if(dist(u,q.mark)>95)return false;
  if(!g.heroic||!w?.parties)return true;
  // 换位者原地不动不能凑数。可由另一名没吃肉的队友临时补位。
  if(w.movers?.includes(u)&&!q.group.includes(u))return false;
  const first=w.parties.slice().sort((a,b)=>dist(u,a.mark)-dist(u,b.mark))[0];
  return first===q
}
function ydMeatHits(g,b,s,w){
  // 两圈同时取样，防止第一圈死亡改变第二圈分母。
  const hits=[];
  for(const q of w.parties){
    const near=liveP(g).filter(u=>ydMeatInside(g,w,q,u)),n=near.filter(u=>!(s.fed[u.id]>g.t)).length;
    if(q.group.includes(g.player)&&!near.includes(g.player)||s.fed[g.player.id]>g.t&&near.includes(g.player)){khReviewFault(g,s.id);s.hard=false}
    for(const p of near)hits.push([p,(khFeast(g).share+(q.debt||0))/Math.max(n,1)])
  }
  return hits
}
function ydMeatEnd(g,b,s,w){
  // 英雄：同一人连续逃避两轮分摊，只有缺员的那一圈继续加重。回来分摊后清零。
  if(g.heroic)for(const q of w.parties){
    const actual=liveP(g).filter(u=>ydMeatInside(g,w,q,u)&&!(s.fed[u.id]>g.t));
    if(actual.length<q.need)w.short=true;
    for(const u of q.group){
      if(actual.length>=q.need||actual.includes(u)){s.miss[u.id]=0;continue}
      const n=s.miss[u.id]=(s.miss[u.id]||0)+1;
      if(n>=2){
        q.debt=Math.max(q.debt||0,Math.min(1.25,.62*(n-1)));
        // 连续漏掉两次才反噬缺席者，正确分摊或按计划吃肉均可清零。
        if(u.alive)raidHit(g,b,u,(n===2?.38:.57)/(b.khRaidTune?.[2]||1),'噬义反噬')
      }
    }
    if(q.debt)khCall(g,'shortage','噬义 · 连续缺员，分摊加重')
  }
  // 该分摊却站在圈外的人。先记名单，结算时有人倒下也不改变这一招做没做成。
  const away=w.parties.flatMap(q=>q.group).filter(u=>u.alive&&!(u.swal>0)&&!w.parties.some(q=>ydMeatInside(g,w,q,u)));
  for(const [p,pct] of ydMeatHits(g,b,s,w))if(p.alive)raidHit(g,b,p,Math.min(1.15,pct)/(b.khRaidTune?.[2]||1),'噬义');
  s.wave=null;
  if(g.heroic){
    s.front.shares++;
    if(w.short){
      s.front.short++;
      // 少一名同伴仍可补救。需本人进圈却缺席或两人缺席，才使用首领的两次失误规则。
      if(!bpMissed(g,away)||!bpStrike(g,'噬义缺人'))ydMeatHunt(g,b,s,away[0]||g.tank,false,1+khFeast(g).pack)
    }else if(khFeast(g).pack){
      // 分摊做齐了也有狡追来，盯着一个不是坦克的人。副坦接住，输出转火。
      const list=liveP(g).filter(u=>!isTank(g,u));
      ydMeatHunt(g,b,s,list[(g.rnd()*list.length)|0]||g.tank,false,khFeast(g).pack,false)
    }
  }else if(bpMissed(g,away))bpStrike(g,'噬义缺人')
}
// 肉的判定始终在原地。能完整看见时留在地面，碰到操作区的只画一枚带方向的肉标。
function ydMeatClear(x,y,r,keys,quick){
  const {vitals:v,map:m,retreat:f}=HUD;
  if(x<SAFE.l+r||x>LW-SAFE.r-r||y<82+r||y>LH-SAFE.b-r)return false;
  if(f&&x<SAFE.l+172+r&&y<f.y+f.h+r)return false;
  if(m&&x>m.x-r&&y<Math.max(145,m.y+m.h)+r)return false;
  if(v&&x>v.x-5-r&&x<v.x+v.w+5+r&&y>v.y-58-r)return false;
  if(quick&&x>quick.x-r&&x<quick.x+quick.w+r&&y>quick.y-r)return false;
  for(const k of keys)if(k&&(x-k.x)**2+(y-k.y)**2<(k.r+r+5)**2)return false;
  return true
}
const ydMeatLast=new WeakMap();
function ydMeatPlan(g,items,ground=false){
  const h=HUD,keys=[...h.btn,h.buff,h.cyc,h.pot,h.joy,h.mount,h.wear];
  const quick=khQuickUse.isOpen()?khQuickUse.layout().edit:null;
  const [px,py]=W2S(g.player.x,g.player.y),z=VIEW.z;
  const [bx,by]=W2S(g.boss.x,g.boss.y),top=by-khBossHeight(g.boss)*z-12;
  const map=items.map(p=>{
    const [x,y]=W2S(p.x,p.y);
    // 分开检验肉和骨柄的整个浮动范围，避免中心在键外但仍裁掉半截。
    const bare=ydMeatClear(x+4,y-4,21,keys,quick)&&ydMeatClear(x-18,y+15,11,keys,quick);
    const behind=Math.abs(x-bx)<76*z&&y<by&&y>top-14;
    return {p,x,y,pin:!bare||behind}
  });
  if(ground)return map;
  const taken=map.filter(q=>!q.pin);
  const bar=khFoeLast.get(g.boss.id),faces=[],hazards=[];
  for(const u of liveP(g))if(u!==g.player){
    const [x,y]=W2S(u.x,u.y);faces.push({x,y:y-52*z})
  }
  for(const zone of g.zones)if(zone.kind==='circle'&&zone.t>0){
    const [x,y]=W2S(zone.x,zone.y);hazards.push({x,y,r:zone.r*z})
  }
  for(const q of map)if(q.pin){
    const {p,x,y}=q,old=ydMeatLast.get(p);
    // 沿真实方向先投到可见边缘，再找附近的空位。不给准星、角色头身和红圈中心挂牌。
    const a=LW/2,b=LH*.46,dx=x-a,dy=y-b,scale=Math.max(1,Math.abs(dx)/a,Math.abs(dy)/b);
    const u=a+dx/scale,v=b+dy/scale;
    let score=Infinity;
    function offer(X,Y){
      const d=(X-u)**2+(Y-v)**2;
      if(d>=score||!ydMeatClear(X,Y,26,keys,quick))return;
      if(Math.abs(X-px)<40&&Y>py-84*z-39&&Y<py+28)return;
      if(bar&&Math.abs(X-bar.x)<bar.w/2+26&&Y>bar.top-26&&Y<bar.top+bar.h+26)return;
      for(const m of taken)if((m.x-X)**2+(m.y-Y)**2<42*42)return;
      let cost=d;
      if(Math.abs(X-bx)<99*z+17&&Y>top-17&&Y<by+21)cost+=19000;
      if(faces.some(f=>(f.x-X)**2+(f.y-Y)**2<31*31))cost+=85000;
      if(hazards.some(h=>Math.abs(X-h.x)<h.r+16&&Math.abs(Y-h.y)<h.r*KY+16))cost+=25000;
      if(old&&Math.abs(X-u-old.dx)+Math.abs(Y-v-old.dy)>6)cost+=1500;
      if(cost<score){score=cost;q.x=X;q.y=Y}
    }
    if(old)offer(u+old.dx,v+old.dy);
    const angle=Math.atan2(b-v,a-u);
    for(let d=32;d*d<score&&d<LW+LH;d+=11){
      for(let j=0;j<32;j++){
        const t=angle+j*PI/16;
        offer(u+d*Math.cos(t),v+d*Math.sin(t))
      }
    }
    if(score===Infinity){q.pin=false;q.fallback=true;continue}
    q.dir=Math.atan2(y-q.y,x-q.x);
    ydMeatLast.set(p,{dx:q.x-u,dy:q.y-v});
    taken.push(q)
  }
  return map
}
function ydMeatDraw(c,g,items){
  if(!items.length)return;
  for(const q of ydMeatPlan(g,items)){
    if(!q.pin){
      if(q.fallback)ydMeatIcon(c,q.p,0,1.2);
      continue
    }
    c.save();c.translate(q.x,q.y);c.rotate(q.dir);
    c.strokeStyle='#2d170e';c.lineWidth=3;c.lineJoin='round';
    c.fillStyle='#ffd475';c.beginPath();c.moveTo(24,0);c.lineTo(13,-8);c.lineTo(13,8);c.closePath();c.stroke();c.fill();
    c.beginPath();c.arc(0,0,15.5,0,TAU);c.fillStyle='#251611ed';c.fill();c.stroke();
    c.lineWidth=1.5;c.strokeStyle='#ffcb66';c.stroke();c.restore();
    ydMeatIcon(c,q.p,0,.78,q.x,q.y)
  }
}
function ydMeatIcon(c,p,h,a,x,y){
  const pin=x!=null;
  if(!pin){[x,y]=W2S(p.x,p.y);y+=h}
  c.save();c.translate(x,y);c.scale(a,a);
  c.strokeStyle='#3b1613';c.lineWidth=8;c.beginPath();c.moveTo(-4,4);if(pin)c.lineTo(-13,11);else c.lineTo(-16,14);c.stroke();
  c.strokeStyle='#fff2cc';c.lineWidth=5;c.stroke();
  c.beginPath();c.ellipse(3,-3,13,10,-.6,0,TAU);c.fillStyle='#bd4020';c.fill();c.strokeStyle='#ffc36a';c.lineWidth=2;c.stroke();
  c.beginPath();c.ellipse(6,-5,5,3,-.6,0,TAU);c.fillStyle='#ffcd8f';c.fill();c.restore()
}
// 圈里能分摊的人数，两层都要用。
const ydMeatFull=(g,s,q)=>liveP(g).filter(p=>ydMeatInside(g,s.wave,q,p)&&!(s.fed[p.id]>g.t)).length;
khPlan('t_qiongqi',{
  name:'恶赏',deadly:1,title:'来者不拒',hardTip:'每轮自己抢到一份肉，吃完不进分摊圈',
  fault:'噬义错位',
  init(g,b,s){s.next=g.t+12;s.fed={};s.miss={};s.ate={};if(g.heroic)s.front={summoned:0,killed:0,missed:0,shares:0,short:0,relays:0}},
  tick(g,b,s,dt){
    ydMeatCheck(g,b,s);
    const fly=!s.flew&&b.hp<=b.hpMax*.5;
    if(!s.wave&&!s.chase&&(fly||g.t>=s.next)){ydMeatWave(g,b,s,fly);s.next=g.t+30}
    const w=s.wave;
    if(s.pounce)ydMeatPounceTick(g,b,s);
    if(!w)return;
    if(!w.pounced&&g.t>=w.share-3.1)ydMeatPounce(g,b,s,w);
    if(w.fly&&g.t<w.share&&g.t>=w.feather){
      w.feather+=4.5;
      const list=liveP(g);
      for(let i=0;i<2&&list.length;i++){
        const p=list.splice((g.rnd()*list.length)|0,1)[0];
        addZone(g,{kind:'circle',x:p.x,y:p.y,r:62,t:1.6,dmg:1400*b.pow*b.dmgK,s:b.id,n:'羽刃'})
      }
    }
    if(!w.closed&&g.t>=w.until){
      w.closed=true;
      b.hp=Math.min(b.hpMax,b.hp+b.hpMax*w.items.length*(g.heroic?.001:.00075));
      w.items=[];if(!w.mine)s.hard=false
    }
    for(const p of [...w.items])for(const u of liveP(g)){
      if(s.fed[u.id]>g.t||dist(u,p)>p.r){p.hold[u.id]=0;continue}
      if((p.hold[u.id]=(p.hold[u.id]||0)+dt)<.5-1e-7)continue;
      w.items.splice(w.items.indexOf(p),1);s.fed[u.id]=g.t+20;w.eat++;s.miss[u.id]=0;s.ate[u.id]=(s.ate[u.id]||0)+1;
      if(u===g.player)w.mine=true;else w.helpers=(w.helpers||0)+1;
      ev(g,{k:'buff',t:u.id,n:'恶赏'});break
    }
    if(!w.parties&&g.t>=w.share)ydMeatShare(g,b,s,w);
    if(w.relayAt&&g.t>=w.relayAt&&g.t<w.end)ydMeatRelay(g,s,w);
    if(w.parties&&g.t>=w.end)ydMeatEnd(g,b,s,w)
  },
  damage(g,b,s,u,v,amt){
    if(v===b&&s.wave?.fly&&g.t<s.wave.share)return 0;
    if(isTank(g,v)&&s.fed[v.id]>g.t)return amt*.85;
    return u?.team===0&&u.cls&&roleOf(u)==='dps'&&s.fed[u.id]>g.t?amt*1.35:amt
  },
  heal(g,b,s,u,v,amt){return u?.cls&&roleOf(u)==='heal'&&s.fed[u.id]>g.t?amt*1.35:amt},
  task(g,b,s,u){return s.wave?.movers?.includes(u)?s.wave.movers:s.wave?.parties||s.wave||s.chase},
  target(g,b,s,u,tg,foes){
    if(!s.chase||roleOf(u)==='heal'||u===g.tank&&!s.chase.fly)return;
    const pick=bpChoice(g);
    if(pick&&s.chase.team.includes(pick))return pick;
    return s.chase.team.filter(e=>e.alive&&foes.includes(e)).sort((a,d)=>a.huntAt-d.huntAt||a.hp-d.hp)[0]
  },
  duty(g,b,s,u){
    const w=s.wave;if(!w||u===g.tank)return 0;
    if(w.parties){
      const q=w.parties.find(q=>q.group.includes(u));
      if(q)return ydAim(g,u,u===q.mark?q.home:q.mark,u===q.mark?10:46,b);
      if(w.parties.some(q=>dist(q.mark,u)<120))return ydAim(g,u,gatherSpot(g,b),14);
      return 0
    }
    if(!w.items.length||s.fed[u.id]>g.t||isTank(g,u))return 0;
    const limit=s.strategy!=null?Number(s.strategy):2;
    if(w.eat>=limit+(s.strategy==null&&w.mine?1:0))return 0;
    const auto=liveP(g).filter(p=>p!==g.player&&!isTank(g,p)&&!(s.fed[p.id]>g.t)&&roleOf(p)==='dps');
    const count=auto.some(p=>khCrewMastery(g,p)>=8)&&liveP(g).every(p=>p.hp>=.8*p.hpMax)?2:1;
    const self=u===g.player;
    if(self){
      // 演练三份时，玩家等两位队友拿完，再决定是否拿最后一份。
      if(s.strategy==null||!limit||limit===3&&w.eat<2&&g.t-w.at<5.6)return 0
    }else{
      // 真人吃的是额外一份。以前真人吃了队友就少吃，几份都一样快。
      const helpers=s.strategy!=null?Math.min(2,Math.max(0,limit-1)):count;
      if(g.t-w.at<2||(w.helpers||0)>=helpers||u!==auto[0])return 0
    }
    const meat=w.items.slice().sort((p,q)=>dist(u,p)-dist(u,q))[0];
    return ydAim(g,u,meat,10,b)
  },
  ground(c,g,b,s){
    const w=s.wave,v=s.pounce,prey=v&&g.byId[v.id];
    for(const u of s.chase?.team||[])if(u.alive)ydDisc(c,u,33,'#ff9c72','#cb482332');
    // 圈随时间收紧，爪痕和字在上层。
    if(prey?.alive)ydDisc(c,prey,30+58*(v.end-g.t)/3,'#ff8a5a','#d23a2430',3);
    if(!w)return;
    if(w.items.length)for(const q of ydMeatPlan(g,w.items,true)){
      ydDisc(c,q.p,q.p.r,'#ffce66','#ed65284a',2);
      if(!q.pin)ydMeatIcon(c,q.p,dsin(g.t*5)*3,1.2)
    }
    for(const q of w.parties||[]){
      const ok=ydMeatFull(g,s,q)>=q.need;
      ydDisc(c,q.mark,95,ok?'#92f3c5':'#ffc467',ok?'#39937127':'#cf59283b')
    }
  },
  draw(c,g,b,s,t){
    const w=s.wave;
    if(s.chase){
      const list=s.chase.team.filter(e=>e.alive);
      ydGuideMarks(c,list,'狡','#ffc46e');
      for(const u of list)ydSign(c,u,'狡 · '+(u.huntAt-g.t).toFixed(1)+'秒',u.huntAt-g.t<4?'#ff8f6e':'#ffc46e',-57)
    }
    for(const u of liveP(g))if(s.fed[u.id]>g.t)ydMeatIcon(c,u,-78,.65);
    const v=s.pounce,prey=v&&g.byId[v.id];
    if(prey?.alive){
      // 一条爪痕从它指到猎物。
      ydPathInk(c,[b,prey],'#ff8a5a',3);
      ydSign(c,prey,prey===g.player?'它盯上你 '+Math.ceil(v.end-g.t):'扑食 '+Math.ceil(v.end-g.t),'#ffc09a',-98)
    }
    if(!w)return;
    ydMeatDraw(c,g,w.items);
    for(const q of w.parties||[]){
      const n=ydMeatFull(g,s,q),a=q.group.includes(g.player);
      // 只写自己该去的那圈。两圈都写，被点的人站得近时字会叠在一起。
      if(a){
        const lead=g.heroic&&q.mark===g.player,goal=lead?q.home:q.mark;
        if(g.heroic)ydGuideMarks(c,[goal],'摊','#ffdd90');
        if(lead)ydDisc(c,goal,34,'#ffdc91','#ffbb4a26');
        ydPathInk(c,[g.player,goal],'#ffe3a9');
        ydSign(c,q.mark,(lead?'带队':w.movers?.includes(g.player)?'换圈':'我')+' · 噬义 '+(w.end-g.t).toFixed(1),'#fff1be',-92)
      }
      for(let i=0;i<q.need;i++)ydDisc(c,{x:q.mark.x+(i-(q.need-1)*.5)*17,y:q.mark.y+65},6,'#ffdda1',i<n?'#72edbc':'#270f0c')
    }
  }
});

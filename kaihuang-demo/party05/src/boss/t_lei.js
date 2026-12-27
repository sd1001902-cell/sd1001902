// 鸓 · 乘风。预览和实际击飞都使用同一个投影，包含首领碰撞圈和场边裁切。
MOB.t_lei.abil=MOB.t_lei.abil.filter(a=>a.k==='twin');
// 三岛一轮只记一次重大失守，交剪先留出补位时间。单人落岛失误只受原有焚风。
function ydWingFault(g,b,s,reason){
  if(!g.heroic||s.id!=='t_lei'||g.state!=='play'||g.t<(s.lastWingFault??-99)+5)return;
  s.lastWingFault=g.t;
  s.wingFault=(s.wingFault||0)+1;s.depthStats.fractures=s.wingFault;
  if(s.wingFault>=2){bpWipe(g,b,reason+' · 羽阵两次失守');return}
  khCall(g,'wingFault',reason+' · 再失守一次羽阵崩塌',-1)
}
function ydWindLand(g,u,w){
  const a=ydBearing(w,u)+(w.cross||0),r=Math.max(w.r+u.r+1,dist(w,u)+w.dir*160);
  const q={...ydPolar(w,a,r),r:u.r};
  clampB(g,q);return q
}
function ydWindBegin(g,b,s,dir,delay=3.4,echo=false){
  const F=fightBox(g),start=dist(b,{x:F.cx,y:F.cy})>105?datan2(F.cy-b.y,F.cx-b.x):g.rnd()*TAU;
  const w=s.wind={x:b.x,y:b.y,r:b.r,dir,at:g.t+delay,seats:{},islands:[],echo};
  // 横风只作用于鸓本体。预报、队友预站和实际落点共用偏转角，反刍仍为直风。
  if(g.heroic&&!echo){
    const m=s.depthStats;
    m.wind++;if(dir<0)m.inner++;
    w.cross=(m.wind%2?1:-1)*.20;
    w.large=(m.wind-1)%3
  }
  for(let i=-1;i<=1;i++){
    // 首领贴墙时把三座岛转向场内，保证预告的三个落点实际可达。
    let a=start+i*TAU/3;
    const want=dir>0?320:310;
    for(let j=0;j<9&&boxReach(F,b.x,b.y,a,45)<want;j++)a-=i*.14;
    const d=dir>0?Math.min(340,boxReach(F,b.x,b.y,a,39)):Math.min(162,boxReach(F,b.x,b.y,a,19)-160);
    w.islands.push({...ydPolar(w,a,d),d,a,n:0,cap:w.cross&&w.large!==i+1?3:4})
  }
  const order=liveP(g).sort((x,y)=>(y===g.player)-(x===g.player));
  for(const p of order){
    let chosen,score=Infinity,pt;
    for(const f of w.islands){
      if(f.n>=f.cap)continue;
      const offset=p===g.player||w.cross&&!f.n?0:[.145,-.145,.187,-.187][f.n];
      const angle=f.a-(w.cross||0)+offset*(dir===1?1:2);
      const r=Math.max(b.r+p.r+8,f.d-dir*160-(dir===1?0:9));
      const q=ydPolar(w,angle,r),v=dist(q,p)+f.n*26;
      if(v<score){score=v;chosen=f;pt=q}
    }
    if(chosen){chosen.n++;w.seats[p.id]=pt}
  }
  b.wind=delay;b.swing=null;b.bc={id:'rideWind',n:dir===1?'赤翅向外':'黑翅向内',t:0,dur:delay,intr:0,hard:1,ab:{}};
  khCall(g,'rideWind',w.cross?(dir===1?'赤翅外推':'黑翅内吸')+(w.cross>0?' · 顺风偏右':' · 逆风偏左')+'，金羽护岛':dir===1?'赤翅外推，把落点对准羽岛':'黑翅内吸，站到羽岛外侧');
  return w
}
function ydWindTick(g,b,s){
  const w=s.wind;if(!w||g.t+1e-6<w.at)return;
  if(!w.flying){
    w.flying=true;w.end=g.t+14*TICK;w.shadows={};
    for(const u of liveP(g)){
      const q=w.shadows[u.id]=ydWindLand(g,u,w);
      u.kb={vx:(q.x-u.x)/(14*TICK),vy:(q.y-u.y)/(14*TICK),t:14*TICK-.001,wall:0,stun:0,s:b.id};
      u.stun=Math.max(u.stun,14*TICK);cancelCast(g,u);u.dash=null
    }
    return
  }
  if(g.t+.0001<w.end)return;
  const safe=new Set(),gold=new Set(),me=g.player;
  s.burns??={};
  for(const p of liveP(g)){
    const q=w.shadows[p.id];if(q){p.x=q.x;p.y=q.y;p.kb=null}
  }
  for(const f of w.islands){
    const group=liveP(g).filter(p=>dist(p,f)<=90&&!safe.has(p.id)).sort((p,q)=>dist(p,f)-dist(q,f));
    for(const p of group.slice(0,f.cap))safe.add(p.id);
    if(w.cross){
      s.depthStats.over+=Math.max(0,group.length-f.cap);
      // 中心必须由一人压住。即使该岛没人，也会让未拦住的风冲向其他两岛。
      if(group.length&&dist(group[0],f)<=34)s.depthStats.core++;
      else for(const u of group.length?group.slice(0,f.cap):liveP(g)){
        if(u.alive)raidHit(g,b,u,(group.length?.27:.12)/(b.khRaidTune?.[2]||1),'失羽')
      }
    }
    if(group.length&&dist(group[0],f)<=34)gold.add(group[0].id)
  }
  for(const p of liveP(g)){
    if(!safe.has(p.id)){
      if(w.cross)s.depthStats.miss++;
      if(p===g.player)khReviewFault(g,s.id);
      const burns=s.burns[p.id]=(s.burns[p.id]||0)+1;
      raidHit(g,b,p,(g.heroic?.45+.44*(burns-1):.30)*b.dmgK,'焚风')
    }
    if(safe.has(p.id))s.burns[p.id]=0;
    if(gold.has(p.id))s.feather[p.id]=g.t+8
  }
  if(w.cross&&g.state==='play'&&(gold.size<2||liveP(g).filter(u=>!safe.has(u.id)).length>=3))
    ydWingFault(g,b,s,gold.size<2?'两岛未压金羽':'三人未落岛');
  // 金羽一岛只给一人，队友抢先半步不该算真人没踩准，按自己离岛心多远算。
  if(!w.echo&&!(me.alive&&w.islands.some(f=>dist(me,f)<=34)))s.hard=false;
  s.wind=null;
  if(g.state==='play'&&w.again)ydWindBegin(g,b,s,-1,3)
}
function ydWindDuty(g,b,s,u){
  const w=s.wind;
  if(!w)return 0;
  if(w.flying||u.kb)return 1;
  const q=w.seats[u.id];
  // 近战算好路程再走，多打一两秒。队友一见预告就全散开，普通难度就是这样被拖长的。
  if(q&&u!==g.player&&CLS[u.cls].auto?.melee&&w.at-g.t>dist(u,q)/u.spd+1.5)return 0;
  return q?ydAim(g,u,q,6,b):0
}
// 比较预测落点和离岛心更近的队员，不能把超员的第五人标成安全。
function ydWindRoom(g,w,f,p){
  let n=0;
  const q=w.shadows?.[p.id]||ydWindLand(g,p,w),d=dist(q,f);
  if(d>90)return false;
  // 同一落点按队列顺序处理，与结算的稳定排序保持一致。
  let after=false;
  for(const u of liveP(g)){
    if(u===p){after=true;continue}
    const r=dist(w.shadows?.[u.id]||ydWindLand(g,u,w),f);
    if(r<d||r===d&&!after)n++;
  }
  return n<f.cap
}
function ydWindGround(c,g,b,s){
  const w=s.wind;if(!w)return;
  const p=g.player,col=w.dir===1?'#ff7955':'#b3a2ff';
  for(const f of w.islands){
    ydDisc(c,f,90,f.cap===3?'#d6b0fa':'#7ee6ee','#0e9fa64d');
    ydDisc(c,f,34,'#ffca56','#e8b13c55',1.2);
    // 羽轴与斜羽枝
    const a={x:f.x-11,y:f.y+18};
    ydPathInk(c,[a,{x:f.x+11,y:f.y-18}],'#ffe192',3);
    for(let i=-1;i<=1;i++){
      const x=f.x+i*5,y=f.y-i*8;
      ydPathInk(c,[{x:x-4,y:y-11},{x,y},{x:x+12,y:y-1}],'#ffe192',2)
    }
    for(let i=0;i<3;i++){
      const h=ydPolar(w,f.a,f.d-w.dir*(76-i*18));
      ydPathInk(c,[ydPolar(h,f.a+2.4,w.dir*13),h,ydPolar(h,f.a-2.4,w.dir*13)],col)
    }
  }
  if(p.alive){
    const land=w.shadows?.[p.id]||ydWindLand(g,p,w),ok=w.islands.some(f=>w.cross?ydWindRoom(g,w,f,p):dist(f,land)<=90);
    ydDisc(c,land,24,ok?'#91ffb4':'#ffc9b1',ok?'#0db562ad':'#c63732ac',3)
  }
}
function ydWindDraw(c,g,b,s){
  const w=s.wind;if(!w)return;
  const p=g.player,land=w.shadows?.[p.id]||ydWindLand(g,p,w);
  const col=w.dir===1?'#ff7955':'#b3a2ff';
  c.save();
  const k=w.dir,[x,y]=W2S(b.x,b.y);
  c.save();c.translate(x,y-38);c.scale(k,1);
  for(let i=0;i<4;i++){
    c.beginPath();c.moveTo(8,-5);c.quadraticCurveTo(20,-26,31+i*6,-35+i*9);
    c.quadraticCurveTo(24,-2,8,0);c.fillStyle=k===1?'#cf493b':'#252437';c.fill();
    c.strokeStyle=col;c.lineWidth=1.7;c.stroke()
  }
  c.restore();
  if(p.alive){
    const ok=w.islands.some(f=>w.cross?ydWindRoom(g,w,f,p):dist(f,land)<=90);
    c.setLineDash([5,5]);ydPathInk(c,[p,land],ok?'#8affae':'#ffc39a');c.setLineDash([])
  }
  if(w.cross){
    for(const f of w.islands){
      const group=liveP(g).filter(u=>dist(w.shadows?.[u.id]||ydWindLand(g,u,w),f)<=90);
      ydSign(c,f,'预落 '+group.length+'/'+f.cap,group.length>f.cap?'#ff987c':'#fff3cf',-29,11)
    }
    const q=w.seats[p.id];
    if(q&&!w.flying&&p.alive){ydDisc(c,q,11,'#f1fff4','#74cc9199');ydSign(c,q,'建议起跳','#b9ffd8',20,11)}
  }
  ydGuideMarks(c,w.islands,'羽','#ffd675');
  c.restore()
}
khPlan('t_lei',{
  name:'乘风',notes:['两坦合接齐啄，乘风看落点','落地先救岛外队友','赤翅外推，黑翅内吸，瞄准金羽'],
  title:'御风',hardTip:'每次乘风，自己都落在岛心金圈里',fault:['落在岛外','按预落人数分岛，金圈压羽，落稳清灼伤'],
  init(g,b,s){s.next=s.start+9;s.feather={};s.depthStats={wind:0,inner:0,miss:0,over:0,core:0}},
  tick(g,b,s){
    if(!s.wind&&g.t>=s.next&&!b.bc&&!g.yd.twin){
      const twice=b.hp<=b.hpMax*.5;
      bpRound(g);s.next=g.t+24;
      ydWindBegin(g,b,s,twice||s.rounds%2?1:-1).again=twice
    }
    ydWindTick(g,b,s)
  },
  duty:ydWindDuty,task(g,b,s){return s.wind},
  damage(g,b,s,src,tg,v){return s.feather[src?.id]>g.t?v*1.25:v},
  heal(g,b,s,src,tg,v){return s.feather[src?.id]>g.t?v*1.25:v},
  ground:ydWindGround,draw:ydWindDraw
});

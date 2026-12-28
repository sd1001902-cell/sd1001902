// 鼍 · 记鼓点。每一拍的颜色、符号和鼓音来自同一个序列，半血后只反转敲击顺序。
const ydDrumBrood=MOB.t_tuo.abil.find(x=>x.k==='brood');
MOB.t_tuo.abil=MOB.t_tuo.abil.filter(x=>x.k==='cone');
const ydDrums=[['#ff7857','▲',185],['#70e9ff','◆',254],['#ffd365','●',329],['#acfa94','■',414]];
const ydDrumLast=new WeakMap();
// 复用实体小鼍的移动、定身、击杀与吞食，倒计时只预估到达时间。
function ydDrumSpawn(g,b,s){
  const a={...ydDrumBrood,cnt:2,beats:1,pct:.04,eat:.008,buff:.025};
  if(!ydAbil(g,b,{a},g.tank,false))return;
  const team=g.units.filter(u=>u.broodA===a);
  for(const u of team){
    u.spd=38;u.hp=u.hpMax=Math.round(b.hpMax*.003)
  }
  s.brood={team,prior:b.ydEat||0};
  s.front.spawned+=team.length;
  if(isTank(g,g.player))khCall(g,'return','小鼍回巢 · 拉开距离，争取转火时间')
}
function ydDrumResolve(g,b,s){
  const w=s.brood;
  if(!w||w.team.some(u=>u.alive))return;
  const fed=(b.ydEat||0)-w.prior;
  s.front.fed+=fed;s.front.stopped+=w.team.length-fed;
  if(!fed){ydVulnerable(b,1.5,6);khCall(g,'caught','全数截住 · 六秒易伤')}
  else khCall(g,'caught','吞食 '+fed+' 只 · 鼍回血并变强');
  s.brood=null
}
function ydDrumBegin(g,b,s,echo=false){
  const n=echo?3:b.hp/b.hpMax>.7?3:!g.heroic||b.hp/b.hpMax>.35?4:5;
  const rev=!echo&&b.hp<=b.hpMax*.5,seq=[];
  // 相邻两拍至多转九十度，反敲后仍然有同样的走位时间。红鼓恰好一次。
  const red=Math.floor(g.rnd()*n),delta=g.rnd()<.5?1:-1;
  for(let i=0;i<n;i++){
    const d=i-red,j=Math.abs(d);
    seq.push((4+delta*Math.sign(d)*(j>2?j===3?1:2:j))%4)
  }
  const gap=g.heroic?1.9:2.2,flash=g.heroic?.65:.8;
  const d=s.drum={x:b.x,y:b.y,t0:g.t,seq,rev,beat:0,task:{},gap,flash,miss:0,total:0,bad:{},
    at:g.t+n*flash+1.2,echo};
  d.q=seq[rev?n-1:0];
  b.wind=n*flash+1.2+(n-1)*gap;b.swing=null;
  b.bc={id:'drum',n:rev?'倒着敲':'记鼓点',t:0,dur:b.wind,intr:0,hard:1,ab:{}};
  khCall(g,'drum',rev?'倒着走，红鼓护坦':'记住鼓点，红鼓护坦')
}
function ydDrumTick(g,b,s){
  const d=s.drum;if(!d||g.t+1e-6<d.at)return;
  for(const p of liveP(g)){
    d.total++;
    if(!danceIn(d,p.x,p.y)){
      const mine=p===g.player;
      d.miss++;d.bad[p.id]=(d.bad[p.id]||0)+1;
      if(!d.echo&&mine){s.hard=false;khReviewFault(g,s.id)}
      // 错拍逐人计数。玩家和同伴按相同的连错规则承伤，互不代罚。
      const repeated=g.heroic&&!d.echo&&s.offbeat?.[p.id]>0;
      const wrong=Math.min(2,d.bad[p.id]-1);
      raidHit(g,b,p,(g.heroic?.35+wrong*(repeated?.47:.22):.25)*b.dmgK,'错拍')
    }
  }
  if(!d.q&&g.tank?.alive)raidHit(g,b,g.tank,.60*b.dmgK,'红鼓');
  ev(g,{k:'danceBeat',u:b.id,i:d.beat+1,n:d.miss,x:d.x,y:d.y,q:d.q});
  if(++d.beat<d.seq.length){
    d.at+=d.gap;d.task={};d.q=d.seq[d.rev?d.seq.length-1-d.beat:d.beat];return
  }
  s.drum=null;
  if(d.echo)return;
  s.anger=d.miss*20>d.total*3;
  s.offbeat=d.bad;
  s.streak=s.anger?Math.min(3,(s.streak||0)+1):0;
  if(!s.anger){s.shattered=g.t+6;ydVulnerable(b,g.heroic?1.25:1.35,6,6)}
  else if(g.heroic&&s.streak>1)khCall(g,'tempo','连续失拍 · 鼍怒 '+s.streak+' 层');
  s.rhythm={};
  for(const u of liveP(g))if(!d.bad[u.id])s.rhythm[u.id]=g.t+8
}
function ydDrumDuty(g,b,s,u){
  const d=s.drum;
  if(!d)return 0;
  if(d.q===0&&d.at-g.t<1.8){
    if(u===g.tank&&u.hp>.35*u.hpMax)castSk(g,u,u.cls==='warrior'?'w_wall':'pl_ward');
    if(u.ai.heal==='tank'&&g.tank?.alive&&u.sk.includes('p_ward')){u.ftarget=g.tank.id;castSk(g,u,'p_ward')}
  }
  // 熟手也只能提前约半秒动身。第一次记忆期可先靠近场心，后续每拍重新判反应。
  if(d.at-g.t>.64&&u!==g.player){
    if(dist(u,d)>98)return ydAim(g,u,d,88);
    return 2
  }
  const pos=ydPolar(d,d.q*PI/2+clamp(u.ai.slot||0,-1,1)*.21,b.r+u.r+7);
  return ydAim(g,u,pos,9,b)
}
// 亮的那面是落脚处。场外压暗，扇内踩一串脚印，用浅色而不用鼓色，免得红鼓看着像危险。
function ydDrumStep(c,q,a){
  const pts=[q];
  for(let i=0;i<=22;i++)pts.push(ydPolar(q,a+PI/4*(i/11-1),215));
  c.beginPath();c.rect(-LW,-LH,LW*3,LH*3);
  for(let i=0;i<pts.length;i++){const [x,y]=W2S(pts[i].x,pts[i].y);if(i)c.lineTo(x,y);else c.moveTo(x,y)}
  c.closePath();c.fillStyle='#0a081470';c.fill('evenodd');
  ydPathInk(c,[...pts,q],'#f4ffe6',2.4,'#e9ffd42e');
  const turn=datan2(dsin(a)*KY,dcos(a)),z=VIEW.z;
  c.fillStyle='#fbffef';
  for(let i=0;i<8;i++){
    const m=ydPolar(q,a,62+(i>>1)*40+(i&1)*20),[x,y]=W2S(m.x+dcos(a+PI/2)*(i&1?15:-15),m.y+dsin(a+PI/2)*(i&1?15:-15));
    c.save();c.translate(x,y);c.rotate(turn);
    c.beginPath();c.ellipse(4*z,0,6*z,3.8*z,0,0,TAU);c.fill();
    c.beginPath();c.ellipse(-6*z,0,3.4*z,3*z,0,0,TAU);c.fill();c.restore()
  }
}
// 两层共用同一份「现在亮哪面鼓」。
function ydDrumNow(g,b,s){
  const d=s.drum,broken=s.shattered>g.t;if(!d&&!broken)return null;
  const q=d||b,dt=d?g.t-d.t0:0,index=d?Math.floor(dt/d.flash):0;
  const show=d&&index<d.seq.length,hit=d&&d.at-g.t<.58;
  return {d,broken,q,dt,index,show,on:show?d.seq[index]:hit?d.q:-1}
}
function ydDrumFace(c,q,i,hot,broken){
  const color=ydDrums[i][0],spot=ydPolar(q,i*PI/2,162),[x,y]=W2S(spot.x,spot.y),r=hot?18:13;
  c.beginPath();c.arc(x,y,r+3,0,TAU);c.fillStyle='#211d29';c.fill();
  c.lineWidth=hot?3:1.5;c.strokeStyle=color;
  if(hot){c.shadowBlur=14;c.shadowColor=color}
  c.stroke();c.shadowBlur=0;
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=hot?color:color+'44';c.fill();
  if(broken)ydPathInk(c,[{x:spot.x-9,y:spot.y-24},spot,{x:spot.x-6,y:spot.y+5},{x:spot.x+9,y:spot.y+24}],'#17121d',3)
}
function ydDrumGround(c,g,b,s){
  for(const u of s.brood?.team||[])if(u.alive){
    ydPathInk(c,[b,u],'#ff985995',2);
    ydDisc(c,u,31,'#ffbd75','#da722033')
  }
  const v=ydDrumNow(g,b,s);if(!v)return;
  if(v.on!==-1)ydDrumStep(c,v.q,v.on*PI/2);
  for(let i=0;i<3;i++)ydDrumFace(c,v.q,i,v.on===i,v.broken)
}
function ydDrumDraw(c,g,b,s){
  if(s.brood){
    const live=s.brood.team.filter(u=>u.alive);
    ydGuideMarks(c,live,'截','#ffce80');
    for(const u of live){
      const eta=Math.max(0,(dist(u,b)-b.r-u.r-10)/u.spd)+u.stun;
      ydSign(c,u,hasBuff(u,'root')?'已定身':'截 · 约'+Math.ceil(eta)+'秒',eta<3?'#ff7657':'#ffd286',-50)
    }
  }
  const v=ydDrumNow(g,b,s);if(!v)return;
  const {d,broken,q,dt,index,show,on}=v;
  if(on!==-1&&AC&&SND_ON){
    const stamp=show?index:10+d.beat;
    if(ydDrumLast.get(d)!==stamp){
      ydDrumLast.set(d,stamp);const f=ydDrums[on][2];
      tone(f,f*.36,.24,'sine',.27);tone(f*2,f,.075,'triangle',.08)
    }
  }
  c.save();
  // 正上方那面鼓在鼍的身后，画在地面层会被它挡住，记拍子时就看不见了。
  ydDrumFace(c,q,3,on===3,broken);
  if(!broken)for(let i=0;i<4;i++){
    const [color,glyph]=ydDrums[i],hot=on===i;
    ydSign(c,ydPolar(q,i*PI/2,162),glyph,hot?'#fff':color,0,hot?21:15)
  }
  if(d&&d.rev)ydSign(c,q,'↶', '#ffe49d',-44,24);
  if(d&&g.player.alive&&(show||dt>=d.seq.length*d.flash))
    ydSign(c,g.player,show?'记 '+(index+1)+'/'+d.seq.length:'第 '+(d.beat+1)+'/'+d.seq.length+' 拍',show?'#ffe49d':'#f4ffe6',-96,15);
  c.restore()
}
khPlan('t_tuo',{
  name:'记鼓点',notes:['拉回场心，红鼓前开减伤','红鼓前一拍护住主坦','跟鼓点走，连错加重，半血后倒序'],
  fault:['错拍','提前靠近场心，半血后倒着走'],title:'一拍不漏',hardTip:'每一轮鼓点，自己拍拍都踩对',
  init(g,b,s){s.next=s.start+14;if(g.heroic)s.front={spawned:0,stopped:0,fed:0}},
  tick(g,b,s){
    if(g.t>=s.next&&!s.drum&&!b.bc){
      bpRound(g);s.next+=28;s.anger=false;ydDrumBegin(g,b,s)
    }
    const old=s.drum;
    ydDrumTick(g,b,s);
    if(g.heroic){
      ydDrumResolve(g,b,s);
      if(old&&!old.echo&&!s.drum&&!s.brood&&s.rounds%2)ydDrumSpawn(g,b,s)
    }
  },
  duty(g,b,s,u){
    if(!s.drum&&u===g.tank&&s.next-g.t<4&&b.arena&&dist(b,b.arena)>70)return ydAim(g,u,b.arena,20);
    return ydDrumDuty(g,b,s,u)
  },
  task(g,b,s){return s.drum?.task||s.brood},
  damage(g,b,s,src,tg,v){return v*(src===b&&s.anger?1+.08*(g.heroic?s.streak:1):src&&s.rhythm?.[src.id]>g.t?(g.heroic?1.15:1.10):1)},
  heal(g,b,s,src,tg,v){return v*(src&&s.rhythm?.[src.id]>g.t?(g.heroic?1.15:1.10):1)},
  ground:ydDrumGround,draw:ydDrumDraw
});

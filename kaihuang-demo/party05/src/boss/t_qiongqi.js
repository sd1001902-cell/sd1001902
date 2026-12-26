// 穷奇 · 恶赏。分组与结算使用相同的未进食条件，圈内贪食者照样受伤。
MOB.t_qiongqi.abil=[];
function ydMeatWave(g,b,s,fly){
  bpRound(g);s.hard=false;
  const n=fly?6:3,off=g.rnd()*TAU;
  s.wave={at:g.t,fly,items:[],eat:0,until:g.t+8,share:g.t+(fly?12:10),assigned:{}};
  for(let i=0;i<n;i++){
    const p=ydPolar(b,off+TAU*i/n,fly?212:157);
    p.r=38;p.hold={};clampB(g,p);s.wave.items.push(p)
  }
  if(fly){
    s.flew=true;s.wave.feather=g.t+1;
    b.swing=null;b.bc={id:'wingFeast',n:'腾空',t:0,dur:12,intr:0,hard:1,ab:{}};b.wind=12
  }
  khCall(g,'meat',fly?'腾空 · 六份肉，落地分摊':'抢肉增伤，吃过不能分摊')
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
  w.end=g.t+6;
  for(const q of parties)q.need=q.group.length;
  khCall(g,'mercy','噬义 · 没吃肉的分两圈')
}
function ydMeatHits(g,b,s,w){
  // 两圈同时取样，防止第一圈死亡改变第二圈分母。
  const hits=[];
  for(const q of w.parties){
    const near=liveP(g).filter(u=>dist(u,q.mark)<=95),n=near.filter(u=>!(s.fed[u.id]>g.t)).length;
    if(q.group.includes(g.player)&&!near.includes(g.player)||s.fed[g.player.id]>g.t&&near.includes(g.player))khReviewFault(g,s.id);
    for(const p of near)hits.push([p,(1.6+(q.debt||0))/Math.max(n,1)])
  }
  return hits
}
function ydMeatEnd(g,b,s,w){
  // 英雄：同一人连续逃避两轮分摊，只有缺员的那一圈继续加重。回来分摊后清零。
  if(g.heroic)for(const q of w.parties){
    const actual=liveP(g).filter(u=>dist(u,q.mark)<=95&&!(s.fed[u.id]>g.t));
    for(const u of q.group){
      if(actual.length>=q.need||w.parties.some(t=>dist(u,t.mark)<=95)){s.miss[u.id]=0;continue}
      const n=s.miss[u.id]=(s.miss[u.id]||0)+1;
      if(n>=2){
        q.debt=Math.max(q.debt||0,Math.min(2.4,1.14*(n-1)));
        // 连续漏掉两次才反噬缺席者，正确分摊或按计划吃肉均可清零。
        if(u.alive)raidHit(g,b,u,n===2?.68:1.05,'噬义反噬')
      }
    }
    if(q.debt)khCall(g,'shortage','噬义 · 连续缺员，分摊加重')
  }
  for(const [p,pct] of ydMeatHits(g,b,s,w))if(p.alive)raidHit(g,b,p,pct,'噬义');
  s.wave=null
}
function ydMeatIcon(c,p,h,a){
  const [x,y]=W2S(p.x,p.y);c.save();c.translate(x,y+h);c.scale(a,a);
  c.strokeStyle='#3b1613';c.lineWidth=8;c.beginPath();c.moveTo(-4,4);c.lineTo(-16,14);c.stroke();
  c.strokeStyle='#fff2cc';c.lineWidth=5;c.stroke();
  c.beginPath();c.ellipse(3,-3,13,10,-.6,0,TAU);c.fillStyle='#bd4020';c.fill();c.strokeStyle='#ffc36a';c.lineWidth=2;c.stroke();
  c.beginPath();c.ellipse(6,-5,5,3,-.6,0,TAU);c.fillStyle='#ffcd8f';c.fill();c.restore()
}
khPlan('t_qiongqi',{
  name:'恶赏',title:'来者不拒',notes:['主坦拉稳，副坦不吃肉去分摊','肉增疗25%，少一人分摊','吃肉增伤25%，没吃去分摊，别连续缺席'],
  fault:['噬义错位','没吃的各分一圈，吃过的避开两圈'],
  init(g,b,s){s.next=g.t+12;s.fed={};s.miss={};s.base=g.st.deaths;s.hard=false},
  tick(g,b,s,dt){
    const fly=!s.flew&&b.hp<=b.hpMax*.5;
    if(!s.wave&&(fly||g.t>=s.next)){ydMeatWave(g,b,s,fly);s.next=g.t+30}
    const w=s.wave;
    if(g.st.deaths!==s.base||g.party.some(u=>!u.alive)){s.lost=true;s.hard=false}
    if(!w)return;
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
      w.items=[];if(w.eat<3)s.lost=true;
      s.hard=!s.lost
    }
    for(const p of [...w.items])for(const u of liveP(g)){
      if(s.fed[u.id]>g.t||dist(u,p)>p.r){p.hold[u.id]=0;continue}
      if((p.hold[u.id]=(p.hold[u.id]||0)+dt)<.5-1e-7)continue;
      w.items.splice(w.items.indexOf(p),1);s.fed[u.id]=g.t+20;w.eat++;s.miss[u.id]=0;
      if(u!==g.player)w.helpers=(w.helpers||0)+1;
      if(w.eat>=3)s.hard=!s.lost;
      ev(g,{k:'buff',t:u.id,n:'恶赏'});break
    }
    if(!w.parties&&g.t>=w.share)ydMeatShare(g,b,s,w);
    if(w.parties&&g.t>=w.end)ydMeatEnd(g,b,s,w)
  },
  damage(g,b,s,u,v,amt){
    if(v===b&&s.wave?.fly&&g.t<s.wave.share)return 0;
    if(isTank(g,v)&&s.fed[v.id]>g.t)return amt*.85;
    return u?.team===0&&u.cls&&roleOf(u)==='dps'&&s.fed[u.id]>g.t?amt*1.25:amt
  },
  heal(g,b,s,u,v,amt){return u?.cls&&roleOf(u)==='heal'&&s.fed[u.id]>g.t?amt*1.25:amt},
  task(g,b,s){return s.wave?.parties||s.wave},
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
    if(w.eat>=limit)return 0;
    const auto=liveP(g).filter(p=>p!==g.player&&!isTank(g,p)&&!(s.fed[p.id]>g.t)&&roleOf(p)==='dps');
    const count=auto.some(p=>khCrewMastery(g,p)>=8)&&liveP(g).every(p=>p.hp>=.8*p.hpMax)?2:1;
    const self=u===g.player;
    if(self){
      // 演练三份时，玩家等两位队友拿完，再决定是否拿最后一份。
      if(s.strategy==null||!limit||limit===3&&w.eat<2&&g.t-w.at<5.6)return 0
    }else{
      const helpers=s.strategy!=null?Math.min(2,Math.max(0,limit-1)):Math.max(0,count-(s.fed[g.player.id]>g.t?1:0));
      if(g.t-w.at<2||(w.helpers||0)>=helpers||u!==auto[0])return 0
    }
    const meat=w.items.slice().sort((p,q)=>dist(u,p)-dist(u,q))[0];
    return ydAim(g,u,meat,10,b)
  },
  draw(c,g,b,s,t){
    const w=s.wave;
    for(const u of liveP(g))if(s.fed[u.id]>g.t)ydMeatIcon(c,u,-78,.65);
    if(!w)return;
    for(const p of w.items){ydDisc(c,p,p.r,'#ffce66','#ed65284a',2);ydMeatIcon(c,p,dsin(t*5)*3,1.2)}
    ydGuideMarks(c,w.items,'肉','#ffce73');
    for(const q of w.parties||[]){
      const n=liveP(g).filter(p=>dist(p,q.mark)<=95&&!(s.fed[p.id]>g.t)).length,ok=n>=q.need;
      ydDisc(c,q.mark,95,ok?'#92f3c5':'#ffc467',ok?'#39937127':'#cf59283b');
      const a=q.group.includes(g.player);
      if(a)ydPathInk(c,[g.player,q.mark],'#ffe3a9');
      ydSign(c,q.mark,(a?'我 · ':'')+'噬义 '+(w.end-g.t).toFixed(1),'#fff1be',-92);
      for(let i=0;i<q.need;i++)ydDisc(c,{x:q.mark.x+(i-(q.need-1)*.5)*17,y:q.mark.y+65},6,'#ffdda1',i<n?'#72edbc':'#270f0c')
    }
  }
});
bpTune('t_qiongqi',[1.21,1.2,1.27],[1.34,1.16,1.26]);

/* 猩红伯爵。飞血走真实坐标，只做接触判定，不占目标列表。 */
const NT_SIP={drops:[5,7]};      // 每轮飞几滴血：普通、英雄
(()=>{
  function start(g,b,n){
    NT_MANOR.start(g,b,n);
    Object.assign(n.manor,{rage:{},drops:[],returnAt:g.t+10,casts:0,drain:0,fat:false});
    n.title='拦血';
  }
  // 一次只叫真人做一件事：身上在沸腾就等血池落地再飞血，血滴还在飞就先不点沸腾。
  const busy=(g,m)=>g.player.alive&&m.drops.some(z=>z.id===g.player.id);
  function launch(g,b,n,m){
    const prey=liveP(g).sort((a,c)=>dist(b,c)-dist(b,a));
    if(!prey.length)return;
    const wait=m.burn.find(h=>h.u===g.player&&h.u.alive);
    if(wait){m.returnAt=wait.end+.3;return}
    bpRound(g);
    m.warn=g.t;m.returnAt=g.t+(n.stage===3?17:22);
    m.batch={};m.taken={};m.failed=0;
    const reserved=bpLeader(g),count=NT_SIP.drops[g.heroic?1:0];
    const seats={};
    for(let i=0;i<count;i++){
      const a=prey[i%prey.length],d=dist(a,b)||1;
      const z={x:a.x,y:a.y,from:a.id,fly:g.t+1.2};
      const x=a.x+(b.x-a.x)*.44,y=a.y+(b.y-a.y)*.44;
      const list=prey.filter(u=>u!==reserved&&(seats[u.id]||0)<3&&!m.burn.some(h=>h.u===u)&&
        dist(u,{x,y})<156*(1.15+d/90)).sort((a,c)=>dist(a,{x,y})-dist(c,{x,y}));
      const take=i<2?reserved:list[0];
      if(take){z.id=take.id;seats[z.id]=(seats[z.id]||0)+1}
      m.drops.push(z)
    }
    ntSay(g,g.heroic?'迎向亮血滴 · 拦血得血怒':'接两滴 · 全队接齐压血能',g.t+4);
  }
  function caught(g,b,m,z,u){
    const a=m.rage[u.id]??={end:0};
    a.k=Math.min(5,(a.end>g.t?a.k:0)+1);a.end=g.t+15;
    a.x=z.x;a.y=z.y;a.hit=g.t;
    if(a.k===5&&!m.bite)m.bite=u.id;
    m.taken[u.id]=(m.taken[u.id]||0)+1;
    u.hp=Math.min(u.hpMax,u.hp+Math.round(u.hpMax*.05));
    // 一轮五滴散接也能回血、叠血怒。只有带队者接到两滴且全队零漏才给整轮的压能奖励。
    // 第五滴仍在数组里，按这一刻的全队接取数结算，与带队者第几滴接到无关。
    if(!g.heroic&&m.moon)return;
    const full=!g.heroic&&m.drops.length===1&&!m.failed&&m.taken[bpLeader(g)?.id]>=2;
    const cost=g.heroic?11:full?61:1;
    // 溢出最多抵掉 36 点自然增长，不能抵扣漏血或血池。
    m.drain=Math.min(36,m.drain+Math.max(0,cost-m.energy));
    NT_MANOR.feed(b,m,-cost)
  }
  function advance(g,b,n,m,dt){
    for(let i=m.drops.length-1;i>=0;i--){
      const z=m.drops[i];if(g.t<z.fly)continue;
      const d=dist(z,b)||1,s=Math.min(d,dt*90);
      z.x+=(b.x-z.x)*s/d;z.y+=(b.y-z.y)*s/d;
      let nearest=null,best=28;
      for(const u of g.party){
        if(!u.alive||u.kind==='bot'&&m.taken[u.id]>=3)continue;
        if(z.from===u.id&&g.t-z.fly<.4)continue;
        // 真人那两滴一路要从人堆里穿过，队友不抢，快到伯爵跟前了才补接。
        if(z.id===g.player.id&&u!==g.player&&g.player.alive&&d>b.r+62)continue;
        const reach=dist(u,z);
        if(reach<=best){nearest=u;best=reach}
      }
      if(nearest)caught(g,b,m,z,nearest);
      else if(d-s<=21||g.t-z.fly>12){NT_MANOR.feed(b,m,7);m.failed++}
      else continue;
      m.drops.splice(i,1);
      if(!m.drops.length){
        if(!(m.taken[g.player.id]>=2))g.bp.hard=false;
        // 漏一两滴很平常，血能条自己会涨。漏三滴以上才出声。
        if(m.failed>2)ntPlanFail(g,'sip','漏血 '+m.failed+' 滴 · 血能 +'+7*m.failed,false);
        else if(m.failed){n.miss++;khReviewFault(g,'sip')}
      }
    }
  }
  function tick(g,b,n,dt){
    const m=n.manor,old=m.claw,e=m.energy;
    if(g.t>=m.boil&&busy(g,m))m.boil=g.t+.5;
    const mine=m.burn.find(h=>h.u===g.player),pools=m.pools.length;
    NT_MANOR.blood(g,b,n,m,dt);
    if(!b.alive||g.state!=='play')return;
    // 自己的池子排在里圈，挑战就断了。普通没有金线，按同样远近算。
    if(mine&&!m.burn.includes(mine)&&m.pools.length>=pools&&dist(b.arena,g.player)<b.arena.r*.64)g.bp.hard=false;
    if(m.drain>0&&!m.moon&&m.energy>=e&&m.energy-e<=dt*4.36){
      const k=Math.min(m.drain,m.energy-e);m.drain-=k;m.energy-=k;
    }
    if(m.bite&&old!==m.claw){
      const u=g.byId[m.bite];m.bite=0;
      if(u?.alive&&m.rage[u.id].end>g.t)raidHit(g,b,u,.25,'血怒撕咬')
    }
    if(m.energy>50)m.fat=true;
    if(g.t>=m.returnAt)launch(g,b,n,m);
    advance(g,b,n,m,dt);
    if(m.energy>50)m.fat=true;
    if(!m.starved&&n.stage===3&&g.bp.hard&&!m.fat){
      m.starved=b.def;b.def={...b.def,iv:b.def.iv/1.2};ntSay(g,'饥饿狂暴 · 伯爵攻速提升',g.t+2.6)
    }
  }
  function duty(g,b,n,u){
    const res=NT_MANOR.duty(g,b,n,u);
    if(res)return res;
    const m=n.manor;
    if(!m.drops.length||m.taken[u.id]>=3)return 0;
    const z=m.drops.find(z=>z.id===u.id);
    if(!z)return 0;
    const r=ntReacts(g,u,m.batch);
    if(r.forgot||g.t<m.warn+r.late)return 0;
    const k=Math.min(.62,Math.max(40,dist(u,z)*.35)/Math.max(1,dist(z,b)));
    const to={x:z.x+(b.x-z.x)*k,y:z.y+(b.y-z.y)*k};
    if(m.pools.some(p=>dist(p,to)<p.r+5))return 0;
    return ntWalkTo(g,u,to,7)
  }
  function boost(g,b,s,src,tg,d){
    const a=g.night?.manor?.rage[src?.id];return a?.end>g.t?d*(1+a.k*.04):d
  }
  function top(c,g,n,b){
    NT_MANOR.top(c,g,n,b);
    const m=n.manor;
    c.save();
    for(const z of m.drops){
      const own=z.id===g.player.id;
      const [x,y]=W2S(z.x,z.y),a=datan2((b.y-z.y)*KY,b.x-z.x),r=clamp(12*VIEW.z,6.4,12.8)*(own?1.55:1);
      // 自己那两滴画大、套金圈，别人的压暗。圈的大小就是接得到的范围。
      if(own){ntDisk(c,z,28,'#3a1210',null,6);ntDisk(c,z,28,'#ffe671','#ffcf4a33',3)}
      c.globalAlpha=own?1:.62;
      c.strokeStyle='#ffd3ab90';c.lineWidth=1.4;
      if(z.fly>g.t){c.setLineDash([4,5]);c.beginPath();c.moveTo(x,y);c.lineTo(...W2S(b.x,b.y));c.stroke();c.setLineDash([])}
      c.save();c.translate(x,y);c.rotate(a);
      c.strokeStyle='#ff53628a';c.lineWidth=.66*r;c.lineCap='round';
      c.beginPath();c.moveTo(-2.25*r,0);c.lineTo(-.6*r,0);c.stroke();
      c.fillStyle='#e82346';c.strokeStyle=own?'#ffe671':'#ffdfc4';c.lineWidth=own?3:1.7;
      c.beginPath();c.arc(0,0,r*.87,0,TAU);c.fill();c.stroke();
      c.fillStyle='#ffe9d6';c.beginPath();c.arc(.3*r,-r*.29,r*.22,0,TAU);c.fill();
      // 亮面和短箭头朝向伯爵，尾焰留在远端，避免被误解成往外跑。
      c.beginPath();c.moveTo(1.03*r,-.52*r);c.lineTo(1.74*r,0);c.lineTo(1.03*r,.52*r);
      c.lineWidth=2;c.stroke();c.restore()
    }
    c.globalAlpha=1;
    for(const id in m.rage){
      const a=m.rage[id],k=1-(g.t-a.hit)/.42;if(k<=0)continue;
      const u=g.byId[id];ntDisk(c,u,39*k,'#ffbeb4','#ff264859')
    }
    c.restore()
  }
  ntPlan('nt_count',{
    name:'拦血',title:'血月披风',hardTip:'每轮亲手接两滴血，自己的血池排到外圈',remove:['血蔷薇'],
    notes:['撕裂两层换坦，拖离血池，贴脸拦血','接血增疗，盛宴读条时抬满血','外圈排池，接两滴且全队不漏能压血能'],
    heroNotes:['撕裂两层换坦，拖离血池，贴脸拦血','接血增疗，满五层会吃撕咬','越过金线排血池，走到亮血滴上拦血'],
    fault:['鲜血失守','接血滴压住血能，血池要排外圈'],
    task:g=>g.night?.manor?.batch,damage:boost,heal:boost,
    area:{...NT_MANOR,start,tick,duty,top,reset(g,b,n){if(n.manor.starved)b.def=n.manor.starved},
      status(g,b,n){
        const m=n.manor,a=m.rage[g.player.id];
        return NT_MANOR.status(g,b,n)+(a?.end>g.t?' · 血怒 '+a.k+'/5':'')
      }}
  })
})();

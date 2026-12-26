/* 蚀月狼王。位置按极角顺序分配，再试所有循环偏移以缩短全团跑路。 */
(()=>{
  // 自己那格画大一圈，守得也宽一点。扑下来的判定仍按原来的大小，不会多挨打。
  const OWN=40;
  const limit=g=>g.heroic?2:3;
  const seat=(g,j,z,u)=>dist(z,u)<=(z===j.main&&u===g.player?OWN:31);
  function arrange(g,j,live){
    const c=j.center,L=live.length;
    const seats=live.map(u=>({u,a:datan2(u.y-c.y,u.x-c.x)})).sort((a,b)=>a.a-b.a);
    let best=Infinity;
    for(let k=0;k<L;k++){
      let cost=0;
      const cells=seats.map(({u},i)=>{
        const a=(k+i)*TAU/L,z={x:c.x+105*dcos(a),y:c.y+105*dsin(a),a,id:u.id};
        cost+=dist(u,z);return z
      });
      if(cost<best){j.cells=cells;best=cost}
    }
    j.main=j.cells.find(z=>z.id===g.player.id)||j.cells[0];
    j.queue=j.cells.filter(z=>z!==j.main)
  }
  function begin(g,b,n){
    const L=liveP(g);if(!L.length)return;
    const j=ntJob(g,b,'ring',12);
    let x=0,y=0;for(const u of L){x+=u.x/L.length;y+=u.y/L.length}
    j.center=ntNear(b,x,y,168);arrange(g,j,L);
    j.wave=0;j.count=g.heroic?4:3;j.next=g.t+3;j.misses=0;j.lost=[];
    bpRound(g);n.ring=g.t+42;
    ntSay(g,'结阵 · 守住亮格，红爪按技能',j.next)
  }
  function show(g,j){
    const gold=++j.wave===j.count;
    const w=j.attack={gold,t:g.t,end:g.t+1.2,cells:[]};
    // 英雄第三爪仍落在自己这格。只守一爪的话，站不站位都一样。
    if(gold||j.wave===1||g.heroic&&j.wave===3)w.cells.push(j.main);
    if(!gold){
      const count=Math.min(j.cells.length,g.heroic||j.wave%2?3:2);
      while(w.cells.length<count){
        if(!j.queue.length)j.queue=j.cells.filter(z=>!w.cells.includes(z));
        w.cells.push(j.queue.splice(Math.floor(g.rnd()*j.queue.length),1)[0])
      }
    }
    j.next+=7.8/(j.count-1);
    if(w.cells.includes(j.main))ntSay(g,gold?'金狼头 · 引来就让开':'红爪 · 按任意技能',w.end)
  }
  function defend(g,u,n){
    const w=n.cast?.attack;
    if(!w||w.gold||w.end<g.t||!u.alive||u.stun>0)return;
    const z=w.cells.find(p=>!p.guarded&&seat(g,n.cast,p,u));
    if(z)z.guarded=u.id
  }
  function resolve(g,b,n,j){
    const w=j.attack,L=j.cells.length;
    for(const p of w.cells){
      if(!w.gold&&p===j.main&&p.guarded!==g.player.id)g.bp.hard=false;
      if(w.gold){
        const hit=g.party.find(u=>u.alive&&dist(p,u)<=31);
        if(w.bait!==g.player.id||hit===g.player)g.bp.hard=false;
        ntDrop(g);
        if(hit){raidHit(g,b,hit,.45,'金狼扑击');if(g.state==='play')ntPlanFail(g,'ring','金狼扑击 · 下次让开')}
        else if(!w.bait){n.miss++;khReviewFault(g,'ring');ntNote(g,false,'金格没人引 · 狼王没扑空')}
        else{
          b.x=j.center.x;b.y=j.center.y;b.act='down';b.stun=2;b.swing=null;
          n.weak=g.t+8;n.weakK=1.4;ntNote(g,true,'狼王栽倒 · 易伤八秒')
        }
        return
      }
      if(p.guarded){
        if(isTank(g,g.byId[p.guarded])){
          const wolf=bridgePack(g,n).find(u=>!(u.stun>0));if(wolf)wolf.stun=2
        }
        ev(g,{k:'boom',x:p.x,y:p.y,r:25});
        dealDmg(g,null,b,b.hpMax*.005,{raw:1,khEcho:1,nocrit:1,ntMirror:1});
        if(!b.alive)return;
      }else{
        const across=j.cells[(j.cells.indexOf(p)+Math.floor(L/2))%L];
        const u=g.byId[across.id];
        if(u.alive)raidHit(g,b,u,.30,'漏守穿阵');
        if(g.state!=='play')return;
        bridgeCallPack(g,b,n,1);j.misses++;j.lost.push(p.id);
      }
    }
    for(const p of w.cells)delete p.guarded;
    j.attack=null;
    if(j.misses>=limit(g)){
      // 漏的全是同一个人的格，群嚎照挨，但不算全团的关键失误，免得一个人站错就团灭。
      const solo=j.lost.every(id=>id===j.lost[0]);
      ntDrop(g);ntPlanFail(g,'ring','漏守'+(g.heroic?'两':'三')+'格 · 群嚎',false);
      n.solo=solo;n.howl=g.t;n.snared=false;bridgeWolfCycle(g,b,n);n.solo=false
    }
  }
  function tick(g,b,n,dt){
    if(!g.heroic&&g.bp.rounds===2&&b.hp<=b.hpMax*.25&&n.ring-g.t<=16)n.ring=g.t;
    if(!n.cast&&g.t>=n.ring-1e-6)begin(g,b,n);
    const j=n.cast;
    if(j?.kind!=='ring'){
      NT_BRIDGE.tick(g,b,n,dt);
      if(!j&&n.cast?.kind==='wolf'){
        n.next=g.t+42;n.maul=n.next-10;n.wave=n.next-6
      }
      return
    }
    bridgeWolfCycle(g,b,n);
    const live=liveP(g);if(!live.length)return;
    // 伤亡发生在扑击过程中时，先结算亮出的格子再重排，预警与命中判定不能错位。
    if(!j.attack&&j.cells.length!==live.length)arrange(g,j,live);
    if(!j.attack&&g.t>=j.next-1e-6)show(g,j);
    // 金爪要有人在格里引，落下前再走开，狼王才会扑空栽倒。
    if(j.attack?.gold&&!j.attack.bait){
      const p=g.player,z=j.main,u=p.alive&&seat(g,j,z,p)?p:g.party.find(u=>u.alive&&dist(z,u)<=31);
      if(u)j.attack.bait=u.id
    }
    if(j.attack&&g.t>=j.attack.end-1e-6)resolve(g,b,n,j)
  }
  function duty(g,b,n,u){
    const j=n.cast;
    if(j?.kind!=='ring')return NT_BRIDGE.duty(g,b,n,u);
    const d=j.cells.find(z=>z.id===u.id);if(!d)return 0;
    const r=ntReacts(g,u,j);
    if(g.t<j.t0+r.late+(r.forgot?.85:0))return 0;
    const w=j.attack;
    if(w?.cells.includes(d)){
      const q=ntReacts(g,u,w);
      if(!q.forgot&&g.t>=w.t+q.late){
        if(w.gold)return ntWalkTo(g,u,ntNear(b,d.x+72*dcos(d.a),d.y+72*dsin(d.a),22),6);
        // 队友与全自动玩家同样发出一次真实技能请求，即使在公共冷却内按下也算。
        if(!d.guarded&&dist(u,d)<=31){
          const id=u.sk.find(k=>SK[k]?.gcd&&!SK[k].burst);
          if(id){castSk(g,u,id,false);defend(g,u,n)}
        }
      }
    }
    return ntWalkTo(g,u,d,7)
  }
  function ground(c,g,n,b,t){
    NT_BRIDGE.ground(c,g,n,b,t);
    const j=n.cast;if(j?.kind!=='ring')return;
    ntDisk(c,j.center,105,'#84cce7ad','#34538738',1.5);
    for(const z of j.cells){
      const lit=j.attack?.cells.includes(z),own=z===j.main;
      const col=z.guarded?'#7dffd1':lit?(j.attack.gold?'#ffcf54':'#ff5654'):own?'#e2ffff':'#96bee3';
      ntDisk(c,z,own?OWN:29,col,col+(lit?'86':own?'55':'2c'),own?5:1.5)
    }
  }
  function glyph(c,gold,x,y){
    c.save();c.translate(x,y);c.lineWidth=1.5;c.strokeStyle=gold?'#ffeb7a':'#ff9a83';
    c.fillStyle='#251c2b';c.beginPath();c.arc(0,0,13,0,TAU);c.fill();c.stroke();
    c.fillStyle=gold?'#ffc43f':'#ff6957';
    if(gold){
      c.beginPath();c.moveTo(-8,-9);c.lineTo(-3,-5);c.lineTo(3,-5);c.lineTo(8,-9);c.lineTo(7,2);c.lineTo(0,10);c.lineTo(-7,2);c.closePath();c.fill();
      c.fillStyle='#352238';for(const i of [-1,1])c.fillRect(3*i-1,0,2.5,2.5)
    }else{
      for(let i=-1;i<=1;i++){c.beginPath();c.ellipse(i*6,-5+Math.abs(i)*2,2.4,3.7,.2*i,0,TAU);c.fill()}
      c.beginPath();c.ellipse(0,5,6,4,0,0,TAU);c.fill()
    }
    c.restore()
  }
  function top(c,g,n,b,t){
    NT_BRIDGE.top(c,g,n,b,t);
    const j=n.cast;if(j?.kind!=='ring')return;
    for(const z of j.attack?.cells||[]){
      const [x,y]=W2S(z.x,z.y);
      if(z.guarded)txt(c,'✓',x,y+10,'bold 16px '+FONT,'#9bffc3','center',2);
      else glyph(c,j.attack.gold,x,y+8)
    }
    // 自己那格头上悬一个箭头，十个格子里一眼找到。
    if(g.player.alive&&j.main.id===g.player.id&&!j.main.guarded){
      const [x,y]=W2S(j.main.x,j.main.y),h=y-(j.attack?.cells.includes(j.main)?30:16)-3*dsin(t*6);
      c.beginPath();c.moveTo(x-9,h-13);c.lineTo(x+9,h-13);c.lineTo(x,h);c.closePath();
      c.fillStyle='#e4fff9';c.fill();c.lineWidth=2;c.strokeStyle='#1c2a3a';c.stroke()
    }
    if(!j.attack?.cells.includes(j.main))ntDisk(c,j.main,OWN,'#e4fff9',null,3)
  }
  ntPlan('nt_wolf',{
    name:'结阵',title:'驯狼人',hardTip:'自己格的红爪全守住，金爪引来再躲开',remove:['追迹'],
    notes:['结阵各守一格，挡红爪能震晕幼狼','血痕抬过八成，红爪按治疗也算','守住自己的格，红爪按技能，金狼头引来再让开'],
    fault:['狼群破阵','红爪按任意技能。金狼头先站着引，落下前让开'],
    task:g=>g.night?.cast?.attack||g.night?.cast,
    block(g,u,id,loud,basic,n){if(loud&&!basic&&u===g.player)defend(g,u,n)},
    used(g,u,id,basic,n){if(!basic&&u===g.player&&khPlayerControl(g))defend(g,u,n)},
    area:{...NT_BRIDGE,start(g,b,n){NT_BRIDGE.start(g,b,n);n.ring=g.t+20;n.next=g.t+35},tick,duty,top,ground,
      status(g,b,n){return n.cast?.kind==='ring'?'结阵 · 漏守 '+n.cast.misses+'/'+limit(g):NT_BRIDGE.status(g,b,n)}}
  })
})();

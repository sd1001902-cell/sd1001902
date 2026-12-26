/* 双生石像鬼。冲撞角度以升空时石翼相对本体的实际方位为准。 */
(()=>{
  // 队友先拆角和腿，翅膀留到最后。翅膀一掉石翼风暴就停，先拆它后半场没事做。
  const pieces=['horn','leg','wing'],color={wing:'#87e8c2',horn:'#ffb765',leg:'#aea9ff'};
  function start(g,b,n){
    NT_BRIDGE.start(g,b,n);
    n.debris=[];n.facing=b.face;b.ntBroken=n.broken={};
    n.half=false;n.misses=0;n.missedBy={};n.plan={part:pieces[0]};
  }
  function begin(g,b,n,late){
    const q=g.byId[n.twin],turn=++n.bridgeTurns;
    const p=turn%2&&g.player.alive?g.player:ntBuddy(g,null)||bpLeader(g);
    if(!p||!q?.alive)return;
    const j=ntJob(g,b,'stone',6.75),base=ntNear(b,b.x,b.y,178);
    const a=datan2(q.y-b.y,q.x-b.x),d=clamp(dist(q,b),200,300),cos=dcos(a-b.face);
    const origin=ntNear(b,base.x+d*dcos(a),base.y+d*dsin(a),38);
    const side=turn%2?1:-1;
    Object.assign(j,{stone:b.id,parts:true,late,base,origin,old:{x:b.x,y:b.y},from:{x:q.x,y:q.y},
      sx:-side*dsin(a),sy:side*dcos(a),part:cos>.64?'horn':cos<-.64?'wing':'leg',facing:b.face});
    j.marks.push({x:p.x,y:p.y,r:18,by:p.id});
    j.lockAt=g.t+clamp(3.6+(late?.45:0)+dist(p,base)/900,3.6,4.5);j.until=j.lockAt+2.25;
    b.ntPose='stone';q.ntPose='dive';q.act='raise';q.actT=0;
    bpRound(g);ntSay(g,p===g.player?'让石躯挡住俯冲':'让开俯冲线',j.lockAt);
  }
  function end(g,b,n,j,ok){
    // 不让别人引对一次就清掉自己累计的失误。连续三次撞空或同一引导者连错三次均触发一次。
    const id=j.marks[0].by;
    if(id===g.player.id&&(!ok||j.hit))g.bp.hard=false;
    if(!ok){
      const miss=n.missedBy[id]=(n.missedBy[id]||0)+1;
      const layer=Math.min(3,Math.max(++n.misses,miss));
      if(g.heroic)n.cracks=layer;
      n.shell.hp=Math.round(b.hpMax*(g.heroic?.043+(layer-1)*.032:.021+(layer-1)*.011));
      if(layer===3){n.misses=0;n.missedBy={};ntPulse(g,b,.52,'石甲迸裂')}
      return
    }
    n.misses=n.missedBy[id]=0;
    const q=g.byId[n.twin];
    if(!n.broken[j.part]){
      n.broken[j.part]=true;
      n.debris.push({x:q.x,y:q.y,k:j.part});
      n.plan={part:pieces.find(k=>!n.broken[k])};
      if(j.part==='horn')n.rock=Infinity;
      if(j.part==='wing')n.claw=Infinity;
    }
    if(n.broken.leg){b.stun=q.stun=3.85;n.rise=g.t+3.85}
  }
  function tick(g,b,n,dt){
    if(!n.half&&b.hp<=b.hpMax*.5){
      n.half=true;
      // 普通一轮 24 秒，半血前只来得及拆两块。
      if(pieces.filter(k=>n.broken[k]).length<(g.heroic?3:2))g.bp.hard=false;
    }
    NT_BRIDGE.tick(g,b,n,dt);
  }
  function duty(g,b,n,u){
    const q=g.byId[n.twin];
    if(n.cast||!q?.alive||!isTank(g,u)||g.t<n.rise)return NT_BRIDGE.duty(g,b,n,u);
    const a=b.arena;
    if(u===g.tank){
      u.target=b.id;
      return ntWalkTo(g,u,{x:a.x-72,y:a.y},20)
    }
    u.target=q.id;
    if(q.target!==u.id&&!hasBuff(q,'taunt'))castSk(g,u,TANK_TAUNT[u.cls]);
    const part=n.plan.part||pieces[0],face=b.face+(part==='wing'?PI:part==='horn'?0:PI/2);
    const dest=ntNear(b,b.x+317*dcos(face),b.y+317*dsin(face),36);
    return ntWalkTo(g,u,dest,12)
  }
  function ground(c,g,n,b,t){
    NT_BRIDGE.ground(c,g,n,b,t);
    const [x,y]=W2S(b.x,b.y),angle=n.cast?.facing??b.face;
    c.save();c.translate(x,y);c.scale(VIEW.z,VIEW.z*KY);c.lineWidth=9;
    for(const [k,a,w] of [['horn',0,.84],['wing',PI,.84],['leg',PI/2,.66],['leg',-PI/2,.66]]){
      c.strokeStyle=n.broken[k]?'#64585777':color[k];
      c.beginPath();c.arc(0,0,83,angle+a-w,angle+a+w);c.stroke()
    }
    c.restore();
    for(const d of n.debris){
      const [X,Y]=W2S(d.x,d.y);c.save();c.translate(X,Y);c.fillStyle='#424756';c.strokeStyle=color[d.k];c.lineWidth=1;
      for(const [x,y] of [[0,0],[12,3],[-6,6]]){
        c.beginPath();c.moveTo(x-5,y);c.lineTo(x-2,y-8);c.lineTo(x+4,y-5);c.lineTo(x+6,y+1);c.closePath();c.fill();c.stroke()
      }
      c.restore()
    }
  }
  ntPlan('nt_gargoyle',{
    name:'拆石翼',title:'石墩挂件',hardTip:'半血前拆三块（普通两块），自己引撞不失手',notes:['副坦控石翼方向，主坦控石躯朝向','照看双坦共鸣，被点也要引撞','让石躯挡在中间，锁线后横移'],
    fault:['俯冲撞偏','对准三色弧，锁线后侧闪，撞空先拆石甲'],
    area:{...NT_BRIDGE,start,tick,duty,ground,reset(g,b,n){delete b.ntBroken}},
    begin,end,terror:['stoneGale'],pause:(g,b,n)=>n.broken.wing,
    task:g=>g.night?.cast||g.night?.plan,
    speed(g,b,s,u){return g.night?.broken?.leg&&(u===b||u.id===g.night.twin)?.7:1},
    reset(g,b){delete b.ntBroken}
  })
})();

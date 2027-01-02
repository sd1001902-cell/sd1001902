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
  // 只嘲自己那只。够不着先追过去，别站在远处干等冷却。
  function grab(g,u,q){
    if(q.target===u.id||hasBuff(q,'taunt'))return 0;
    const k=TANK_TAUNT[u.cls],far=dist(u,q)-q.r>300;
    if(!(u.cds[k]>0)&&!far){const old=u.m7one;u.m7one=1;castSk(g,u,k);u.m7one=old}
    return q.target===u.id?0:ntWalkTo(g,u,q,q.r+u.r+26)
  }
  // 从石躯往外找一块够远的空地，正后方是墙就往两边偏。
  function away(b,a,r){
    let best,score=-1e9;
    for(let i=0;i<=16;i++){
      const k=(i+1>>1)*(i%2?1:-1)*.2,p=ntNear(b,b.x+r*dcos(a+k),b.y+r*dsin(a+k),36),v=Math.min(dist(p,b),r)-Math.abs(k)*46;
      if(v>score+1){score=v;best=p}
    }
    return best
  }
  // 领着石翼走：永远只比它快一步，它跟上来再往前，绝不丢下它先跑。
  function lead(g,u,q,to){
    const dx=to.x-q.x,dy=to.y-q.y,d=len2(dx,dy)||1,step=Math.min(d,q.r+u.r+74);
    return ntWalkTo(g,u,{x:q.x+dx/d*step,y:q.y+dy/d*step},10)
  }
  function duty(g,b,n,u){
    const q=g.byId[n.twin];
    if(n.cast||!q?.alive||!isTank(g,u)||g.tanks.filter(v=>v.alive).length<2)return NT_BRIDGE.duty(g,b,n,u);
    const a=b.arena,main=u===g.tank,own=main?b:q,d=dist(q,b);
    u.target=own.id;
    const run=grab(g,u,own);
    if(run)return run;
    const out=d>8?datan2(q.y-b.y,q.x-b.x):datan2(u.y-b.y,u.x-b.x)+(main?PI:0);
    // 撞完两只叠在一起。趁它们没起身先站到外侧，一起身就各自往两头带。
    if(d<205){
      if(main)return lead(g,u,b,ntNear(b,b.x-230*dcos(out),b.y-230*dsin(out),36));
      return lead(g,u,q,away(b,out,330))
    }
    // 撞中哪一块只看石翼在石躯的哪一面。石翼拉远后不用再绕大圈，主坦围着石躯转半圈就能把要拆的那块对过去。
    if(!main)return d<262?lead(g,u,q,away(b,out,335)):ntWalkTo(g,u,{x:q.x+(q.r+u.r+10)*dcos(out),y:q.y+(q.r+u.r+10)*dsin(out)},14);
    const part=n.plan.part||pieces[0],now=datan2(u.y-b.y,u.x-b.x);
    let face=part==='wing'?out+PI:part==='horn'?out:out+PI/2;
    if(part==='leg'&&Math.abs(angDiff(now,out-PI/2))<Math.abs(angDiff(now,face)))face=out-PI/2;
    // 先把石躯带回场中，给石翼留地方。离下一次冲撞不到九秒就专心对准。
    if(n.next-g.t>9&&dist(b,a)>125)return ntWalkTo(g,u,{x:a.x+(b.r+u.r)*dcos(face),y:a.y+(b.r+u.r)*dsin(face)},16);
    return ntWalkTo(g,u,ntNear(b,b.x+(b.r+u.r+12)*dcos(face),b.y+(b.r+u.r+12)*dsin(face),24),12)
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

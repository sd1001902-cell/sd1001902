/* 镜中女巫。镜片就掉在带队者这一侧，自己走过去踩。
   原来要看着倒影反着推摇杆，电脑算得来，真人左右不分（用户 2027-01-01）。倒影现在只是画面。 */
(()=>{
  function image(j,u){
    const x=j.x-u.x,d=Math.abs(x);
    return {x:u.x+x*(d>150?300/d:2),y:u.y}
  }
  function guide(g){return g.player.alive?g.player:ntBuddy(g,null)||bpLeader(g)}
  // 点到线段有多远。
  function gap(z,a,c){
    const x=c.x-a.x,y=c.y-a.y,k=clamp(((z.x-a.x)*x+(z.y-a.y)*y)/(x*x+y*y||1),0,1);
    return dist(z,{x:a.x+x*k,y:a.y+y*k})
  }
  function begin(g,b,n){
    const p=guide(g);if(!p)return;
    bpRound(g);n.next=g.t+30;
    const j=ntJob(g,b,'mirror',9),h=g.rnd()<.5?1:-1;
    // 近战照镜时镜子贴着女巫立，隔开 156 码：再近会多开一个黑洞，坦克还得把她拖走，近战就够不着了。
    // 镜子立在他站的那一侧，镜片就不用绕过女巫去捡。
    const melee=CLS[p.cls].auto?.melee,s=(melee?p.x>=b.x:b.arena.x>=p.x)?1:-1;
    const mirror=melee?ntNear(b,b.x+s*clamp(Math.abs(p.x-b.x)+60,156,240),b.y+clamp(p.y-b.y,-40,40),202):ntNear(b,p.x+s*130,p.y,202);
    Object.assign(j,mirror,{owner:p.id,found:0,swapped:false});
    const local=(x,y)=>({x:j.x+x*s,y:j.y+y*h});
    // 三片围着人站的地方摆开。上下收在一百出头，再低那片会落到血条后面。
    j.shards=[local(-70,108),local(-165,-45),local(-45,-112)].map(pt=>({x:pt.x,y:pt.y,pt}));
    // 黑洞守在镜子两边。从人到镜片、从镜片到镜片，直着走都碰不到，挡路的位置就换下一个。
    const pts=[{x:p.x,y:p.y},...j.shards],free=z=>pts.every((a,i)=>pts.slice(i+1).every(c=>gap(z,a,c)>74));
    const spots=[local(16,66),local(22,-74),local(78,-4),local(84,104),local(84,-108),local(150,30)].filter(free);
    j.holes=spots.splice(0,g.heroic?2:1);
    // 黑洞离女巫近了，可能正好开在脚下，先给一秒走开。
    for(const z of j.holes)z.next=g.t+1;
    j.extra=spots[0];j.check=j.extra?g.t+2:Infinity;
    // 银镜立在女巫另一侧、伸手就到的地方。原来隔两百多码，近战来回跑掉一成多输出。
    const spot=ntNear(b,b.x-84*s,b.y-h*72);
    const u=ntMinion(g,b,'nt_image',spot,'nt_choir','银镜',{hpK:g.heroic?4.1:3.1});
    u.def={...u.def,art:['dyb','nt_witch',.52],ranged:900,spd:0};
    u.spd=0;u.r=22;u.prio=4;
    u.abil=[{a:{k:'cast',n:'镜刺',cast:2.2,dmg:540,eff:'bolt',cd:4.9},t:2.25}];
    n.manor.adds=[{u,end:j.until}];
    ntSay(g,'地上三片镜片 · 走过去踩上就收',j.until);
  }
  function finish(g,b,n,j){
    if(j.found<3||j.owner!==g.player.id)g.bp.hard=false;
    for(const a of n.manor.adds)if(a.u.alive)ntDismiss(g,a.u.id);
    n.manor.adds=[];ntDrop(g);
    if(j.found===3){
      n.weak=g.t+7;n.weakK=1.30;ntNote(g,true,'镜甲已碎 · 七秒易伤')
    }else{
      if(!j.found)ntPlanBrand(g,b,'mirror');
      ntPlanFail(g,'mirror','漏收 '+(3-j.found)+' 片碎镜',false);
      // 这里给的是每片最终生命比例，原始伤害进入引擎时再应用一次机制倍率。
      ntPulse(g,b,(g.heroic?.10:.07)*(3-j.found)/(b.khRaidTune?.[2]||1),'漏收镜片')
    }
  }
  function tick(g,b,n,dt){
    const t=g.t,m=n.manor;
    if(b.hp*2<=b.hpMax)n.stage=2;
    for(const id in m.debt){
      const u=g.byId[id],pct=m.debt[id];delete m.debt[id];m.reflect[id]=t+2;
      if(u?.alive)raidHit(g,b,u,pct,'镜甲反伤')
    }
    if(g.state!=='play')return;
    if(!n.cast&&t>=n.next-1e-6)begin(g,b,n);
    const j=n.cast;
    if(!j){
      if(n.next-t>4||m.read)NT_MANOR.cast(g,b,n,m);
      return
    }
    m.adds=m.adds.filter(a=>a.u.alive);
    let u=g.byId[j.owner];
    if(!u.alive){u=guide(g);if(!u)return;j.owner=u.id;j.route=null}
    if(t>=j.check){
      j.check=Infinity;
      if(dist(b,j)<140){j.holes.push(j.extra);j.route=null}
    }
    for(const z of j.holes)if(dist(u,z)<55&&!(z.next>t)){
      z.next=t+1.4;raidHit(g,b,u,.18,'黑镜洞');
      if(!u.alive||g.state!=='play')return
    }
    if(!j.swapped&&u===g.player&&dist(j,u)<17){
      const pos=image(j,u);u.x=pos.x;u.y=pos.y;
      j.swapped=true;n.outside=t+10;g.bp.swapped=true;
      ntSay(g,'镜外人 · 十秒伤害提高三成',j.until)
    }
    for(const q of j.shards)if(!q.done&&dist(q,u)<30){
      q.done=true;j.found++;j.route=null;ev(g,{k:'boom',x:q.x,y:q.y,r:30});
      dealDmg(g,null,b,b.hpMax*.016,{raw:1,khEcho:1,nocrit:1,ntMirror:1});
      if(!b.alive)return
    }
    if(t>=j.until||j.found===3)finish(g,b,n,j)
  }
  // 以洞外缘为拐点求一条短路。每次拾取、接手或增洞才重算，禁用穿洞直线。
  function path(b,j,u){
    const targets=j.shards.filter(q=>!q.done).map(q=>q.pt);
    const obstacles=[...j.holes.map(z=>({...z,r:56})),{x:j.x,y:j.y,r:21}];
    const nodes=[u,...targets];
    for(const z of obstacles)for(let i=0;i<10;i++){
      const a=TAU*i/10,r=z.r+18,p=ntNear(b,z.x+dcos(a)*r,z.y+dsin(a)*r,25);
      if(!obstacles.some(v=>dist(v,p)<v.r+6))nodes.push(p)
    }
    function clear(a,c){
      const x=c.x-a.x,y=c.y-a.y,d=x*x+y*y||1;
      for(const z of obstacles){
        const k=clamp(((z.x-a.x)*x+(z.y-a.y)*y)/d,0,1);
        if(dist(z,{x:a.x+x*k,y:a.y+y*k})<z.r&&!(a===u&&dist(a,z)<z.r&&k===0))return false
      }
      return true
    }
    const costs=[0],prev=[],done=[];
    for(let i=0;i<nodes.length;i++){
      let best=Infinity,k=-1;
      for(let h=0;h<nodes.length;h++)if(!done[h]&&costs[h]<best){k=h;best=costs[h]}
      if(k<0)break;
      if(k&&k<=targets.length){
        const route=[];for(;k>0;k=prev[k])route.unshift(nodes[k]);return route
      }
      done[k]=1;
      for(let h=1;h<nodes.length;h++)if(!done[h]){
        const cost=best+dist(nodes[k],nodes[h]);
        if(!(cost>=costs[h])&&clear(nodes[k],nodes[h])){costs[h]=cost;prev[h]=k}
      }
    }
    return targets
  }
  function duty(g,b,n,u,crew){
    const j=n.cast;if(!j)return 0;
    if(u.id===j.owner){
      const r=ntReacts(g,u,j);
      if(g.t<j.t0+r.late+(r.forgot?1:0))return 0;
      j.route??=path(b,j,u);
      while(j.route.length>1&&dist(u,j.route[0])<6)j.route.shift();
      return j.route.length?ntWalkTo(g,u,j.route[0],4):0
    }
    if(u.id===b.target&&isTank(g,u)&&dist(b,j)<152){
      const angle=datan2(b.y-j.y,b.x-j.x);
      return ntWalkTo(g,u,ntNear(b,b.x+350*dcos(angle),b.y+350*dsin(angle)),10)
    }
    return NT_MANOR.duty(g,b,n,u,crew)
  }
  function ground(c,g,n,b,t){
    NT_MANOR.ground(c,g,n,b,t);const j=n.cast;if(!j)return;
    c.save();
    for(const d of j.holes){
      ntDisk(c,d,55,'#ac7cf8','#0b061ae6',2);ntDisk(c,d,42,'#522c88','#06050c');
      ntDisk(c,d,22,'#1f1537','#05040a')
    }
    ntDisk(c,j,17,'#fff5db','#7ee1ff84');
    const [x,y]=W2S(j.x,j.y),r=26*VIEW.z;
    c.fillStyle='#71ceff70';c.strokeStyle='#ecdfbd';c.lineWidth=2;
    c.beginPath();c.ellipse(x,y-r,r*.53,r*1.4,0,0,TAU);c.fill();c.stroke();
    // 要踩的镜片画在脚下，圈就是判定的大小。虚线从自己指到最近的一片。
    const u=g.byId[j.owner],left=j.shards.filter(q=>!q.done),near=left.slice().sort((p,q)=>dist(p,u)-dist(q,u))[0];
    if(near&&u===g.player){
      c.setLineDash([7,6]);c.lineDashOffset=-t*22;c.beginPath();c.moveTo(...W2S(u.x,u.y));c.lineTo(...W2S(near.x,near.y));
      c.strokeStyle='#7aefffb0';c.lineWidth=2;c.stroke();c.setLineDash([])
    }
    for(const q of left)ntDisk(c,q,30,'#7aefff','#3ad0e63d',q===near?3:1.8);
    c.restore()
  }
  function top(c,g,n,b,t){
    const j=n.cast;if(!j)return;
    const u=g.byId[j.owner],v=image(j,u),[x,y]=W2S(v.x,v.y);
    // 倒影淡淡一个，只当景看。
    c.save();c.globalAlpha=.4;
    drawHuman(c,x,y,heroLook(u),{s:VIEW.z*1.25,a:PI-u.face,walk:u.walk,mv:u.moving,t,act:u.act,at:u.actT,noShadow:true});
    c.restore();
    c.save();
    for(const q of j.shards)if(!q.done){
      const [a,h]=W2S(q.x,q.y);
      // 镜片落到屏幕外或血条后面时，在边上画个箭头指过去。
      const low=(HUD.vitals?.y||LH)-16,ex=clamp(a,26,LW-26),ey=clamp(h,70,low);
      if(ex!==a||ey!==h){
        c.save();c.translate(ex,ey);c.rotate(Math.atan2(h-ey,a-ex));
        c.beginPath();c.moveTo(-9,-9);c.lineTo(8,0);c.lineTo(-9,9);c.lineTo(-4,0);c.closePath();
        c.fillStyle='#7aefff';c.fill();c.lineWidth=2;c.strokeStyle='#123';c.stroke();c.restore()
      }
      c.save();c.translate(a,h);c.fillStyle='#7aefff';c.strokeStyle='#f8ffff';c.lineWidth=2;c.shadowColor='#76ceff';c.shadowBlur=6;
      c.beginPath();c.moveTo(-8,-4);c.lineTo(5,-11);c.lineTo(8,1);c.lineTo(-4,12);c.closePath();c.fill();c.stroke();c.restore()
    }
    c.restore()
  }
  ntPlan('nt_witch',{
    name:'拾镜',ask:'倒影(?!反刺)|镜片|照镜',title:'镜外人',hardTip:'每面镜子亲自集齐三片，并穿过一次镜心',remove:['碎镜'],terror:['prism'],
    // 回响该读了就让它先读。原来镜子一收，棱光和回响同一拍出来，要躲光又要断法。
    pause:(g,b,n)=>n.manor.cast<=g.t+.1||n.next-g.t<4.5,
    notes:['将女巫拉离镜面，防止多出黑镜洞','预留团疗应对漏片，打断万镜回响','地上三片镜片自己走过去踩。其他人优先打银镜'],
    fault:['镜片未收齐','镜片就在身边，踩到一片马上去下一片'],
    task:g=>g.night?.cast,reset(g,b,s){if(!s.swapped)s.hard=false},
    damage(g,b,s,src,tg,d){
      const n=g.night,j=n?.cast;
      if(src===g.player&&n?.outside>g.t)d*=1.30;
      if(j&&src?.id===j.owner&&dist(image(j,src),b)<=150)d*=1.25;
      return d
    },
    area:{...NT_MANOR,start(g,b,n){NT_MANOR.start(g,b,n);n.next=g.t+14;n.manor.cast=g.t+25;n.manor.spawn=Infinity},
      tick,duty,ground,top,
      status(g,b,n){return n.cast?'拾镜 '+n.cast.found+'/3 · '+Math.ceil(n.cast.until-g.t)+'秒':
        n.outside>g.t?'镜外人 · 增伤 '+Math.ceil(n.outside-g.t)+'秒':n.weak>g.t?'镜甲已碎 · 集火':'打断万镜回响'}
    }
  });
})();

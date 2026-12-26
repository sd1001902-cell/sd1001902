/* 铁骑围猎接操场追赶。轨道、刀面、拦截与跟速使用同一个局部坐标系。 */
(()=>{
  const half=160,r=200,lap=4*half+TAU*r;
  function track(a,d){
    d=(d%lap+lap)%lap;
    if(d<2*half)return {x:a.x-half+d,y:a.y+r,f:0};
    d-=2*half;
    if(d<PI*r){
      const t=PI/2-d/r;
      return {x:a.x+half+dcos(t)*r,y:a.y+dsin(t)*r,f:t-PI/2,bend:true}
    }
    d-=PI*r;
    if(d<2*half)return {x:a.x+half-d,y:a.y-r,f:PI};
    const t=-PI/2-(d-2*half)/r;
    return {x:a.x-half+dcos(t)*r,y:a.y+dsin(t)*r,f:t-PI/2,bend:true}
  }
  function local(b,u){
    const dx=u.x-b.x,dy=u.y-b.y,c=dcos(b.face),s=dsin(b.face);
    return {f:dx*c+dy*s,l:dy*c-dx*s,d:len2(dx,dy)}
  }
  function start(g,b,n){
    n.horse=true;n.head=0;n.sweep=0;n.blow=g.t+4.5;n.next=g.t+7;n.title='铁骑围猎';
    ntSay(g,'躲亮起的道，再贴身追击',n.next)
  }
  function begin(g,b,n){
    const j=n.cast;
    j.wave=null;j.kind='chase';
    let d=0,best=Infinity;
    for(let a=0;a<lap;a+=32){
      const t=dist(track(b.arena,a),b);
      if(t<best){d=a;best=t}
    }
    const go=g.t+1.5;
    n.chase={d,t:g.t,from:{x:b.x,y:b.y},go,end:go+14,hp:100,next:go+2.2,icd:go+1,
      intercepts:0,mine:0,run:0,by:0,stop:0,slow:{},fire:{},side:{},last:0};
    b.swing=null;b.ntHorse=true;
    b.bc={id:'ntRide',n:'纵马狂奔',dur:16,t:0,intr:0,hard:1};
    j.until=go+14;ntSay(g,'贴侧面追击 · 坦克截马',j.until);
    bpRound(g)
  }
  function finish(g,b,n,ok){
    const cuts=n.chase.intercepts;
    // 只认真人自己截的。每次追马都要亲自截到，整场还要凑出一回三截。
    if(cuts>=3&&n.chase.mine)g.bp.triple=true;
    if(!ok||!n.chase.mine)g.bp.hard=false;
    n.chase=null;b.bc=null;delete b.ntHorse;b.ntPose='';ntDrop(g);n.blow=g.t+4;
    if(!ok){
      ntPulse(g,b,.22,'甩开');ntPlanFail(g,'chase','甩开 · 跟紧内圈',false);return
    }
    const h=ntSpawn(g,b,'nt_head',ntNear(b,(b.x+b.arena.x)*.5,(b.y+b.arena.y)*.5,30));
    h.hp=h.hpMax=b.hpMax;
    n.head=h.id;n.wake=g.t+8;b.ntPose='down';b.stun=8;
    if(g.heroic&&n.stage===2)n.returnAt=g.t+1.8;
    ntMark(g,'head',h,37,'转火',8);ntResult(g,true,'截停 · 打头','horse');
    ntBacklash(g,b,cuts>=2?.045:.024)
  }
  function chase(g,b,n,dt){
    const q=n.chase;
    b.swing=null;b.ntPose='dive';b.mx=b.my=0;
    for(const a of b.abil)a.t=Math.max(a.t,2.5);
    const prev=track(b.arena,q.d);
    if(g.t<q.go){
      const k=clamp((g.t-q.t)/1.5,0,1);
      b.x=lerp(q.from.x,prev.x,k);b.y=lerp(q.from.y,prev.y,k);b.face=prev.f;return
    }
    q.v=g.t<q.stop?0:prev.bend?150:205;
    q.d+=q.v*dt;
    const next=track(b.arena,q.d);
    b.x=next.x;b.y=next.y;b.face=next.f;b.moving=1;
    let front;
    for(const u of liveP(g)){
      const z=local(b,u);
      if(z.d<=220)q.hp-=.75*dt;
      if(z.d<190&&z.f>0&&Math.abs(z.l)<z.f*.62&&(!front||front!==g.player&&(u===g.player||u.id===q.by||isTank(g,u)&&!isTank(g,front))))front=u;
      if(z.f<0&&Math.abs(z.l)<-z.f*.45&&z.d<200&&g.t>=(q.fire[u.id]||0)){
        q.fire[u.id]=g.t+1;raidHit(g,b,u,.05,'蹄火')
      }
    }
    q.run=front&&q.v&&front.id===q.by?q.run+dt:0;q.by=front?.id||0;
    if(q.run>=.4&&g.t>=q.icd){
      q.hp-=14;q.stop=g.t+.9;q.icd=g.t+3.2;q.intercepts++;q.run=0;
      if(front===g.player)q.mine++;
      raidHit(g,b,front,isTank(g,front)?.10:.18,'截马')
    }
    if(!q.blade&&g.t>=q.next){
      const side=q.last&&q.rep?-q.last:g.rnd()<.5?1:-1;
      q.rep=side===q.last;q.last=side;
      q.blade={side,t:g.t,at:g.t+(g.heroic?1.3:1.6)};q.next=g.t+3.6;
      for(const u of liveP(g))ntReacts(g,u,q.blade)
    }
    if(q.blade&&g.t>=q.blade.at){
      for(const u of liveP(g)){
        const z=local(b,u);
        if(z.d<=230&&z.l*q.blade.side>0){
          raidHit(g,b,u,.34,'马上斩');q.slow[u.id]=g.t+1.2;
          if(u===g.player)khReviewFault(g,'chase')
        }
        if(g.state!=='play')return
      }
      q.blade=null
    }
    if(q.hp<=0||g.t>=q.end)finish(g,b,n,q.hp<=0)
  }
  function tick(g,b,n,dt){
    if(n.chase)return chase(g,b,n,dt);
    const wave=n.cast?.wave;
    if(wave&&!wave.back&&g.t>=wave.end)return begin(g,b,n);
    const noJob=!n.cast;
    NT_CHAPEL.tick(g,b,n,dt);
    if(noJob&&n.cast?.wave&&!n.cast.wave.back)n.next=g.t+24
  }
  function duty(g,b,n,u){
    const q=n.chase;
    if(!q)return NT_CHAPEL.duty(g,b,n,u);
    u.target=b.id;dutyHold(u);u.mx=u.my=0;
    if(q.blade&&g.t>=q.blade.t+ntReacts(g,u,q.blade).late)q.side[u.id]=-q.blade.side;
    const side=q.side[u.id]||-1,z=local(b,u),i=g.party.indexOf(u);
    const tanks=g.tanks.filter(p=>p.alive),first=tanks[q.intercepts%tanks.length],second=tanks[(q.intercepts+1)%tanks.length];
    // 真人已经跑到马头前，坦克就让开，不抢这一截。
    const me=local(b,g.player),yours=u!==g.player&&g.player.alive&&me.f>60&&me.d<230&&Math.abs(me.l)<me.f*.62;
    const turn=!yours&&(g.t>=q.icd-1.55&&u===first||u===second&&g.t>=q.icd+2);
    let f,l;
    if(turn){f=131;l=0}
    else if(z.l*side<-10&&z.d<275){f=isTank(g,u)?128:-111;l=side*50}
    else{
      const melee=CLS[u.cls]?.auto?.melee;
      f=(melee?[-28,9,-40,18]:[-50,12,-68,27])[i%4];
      l=side*(melee?65:[116,141,154][i%3])
    }
    f+=.23*(q.v||0);
    const c=dcos(b.face),s=dsin(b.face),to=ntNear(b,b.x+c*f-s*l,b.y+s*f+c*l,23);
    const d=dist(to,u);
    if(d>7){u.mx=(to.x-u.x)/Math.max(d,45);u.my=(to.y-u.y)/Math.max(d,45);u.togo=d}
    return 2
  }
  function ground(c,g,n,b,t){
    const q=n.chase;if(!q)return;
    c.lineJoin='round';c.setLineDash([8,7]);c.beginPath();
    for(let i=0;i<=80;i++){
      const p=track(b.arena,i*lap/80),[x,y]=W2S(p.x,p.y);
      if(!i)c.moveTo(x,y);else c.lineTo(x,y)
    }
    c.lineWidth=2;c.strokeStyle='#ffdea296';c.stroke();c.setLineDash([]);
    if(!q.blade)return;
    const a=b.face,k=q.blade.side;
    c.beginPath();c.moveTo(...W2S(b.x,b.y));
    for(let i=0;i<=28;i++)c.lineTo(...W2S(b.x+230*dcos(a+k*i*PI/28),b.y+230*dsin(a+k*i*PI/28)));
    c.closePath();c.fillStyle='#f1354578';c.strokeStyle='#ff776e';c.fill();c.stroke()
  }
  function top(c,g,n,b){
    const q=n.chase;if(!q)return;
    const [px,py]=W2S(b.x,b.y);
    c.translate(px,py);c.scale(VIEW.z,VIEW.z*KY);c.rotate(b.face);
    c.beginPath();c.moveTo(132,-16);c.lineTo(150,0);c.lineTo(132,16);
    c.lineWidth=6;c.strokeStyle='#fbe3a2';c.stroke()
  }
  ntPlan('nt_rider',{
    name:'上马追',title:'无头马',hardTip:'每次追马亲自截一回，并打出一次三截',notes:['绕到马头前，另一坦迟到就补截','跟着内圈跑，马上能读条','贴侧面输出，抬刀换边，落马打头'],
    fault:['没跟上骑士','贴身走内圈，换边避刀，双坦轮流截停'],
    area:{...NT_CHAPEL,start,tick,duty,ground,top,
      reset(g,b,n){delete b.ntHorse;n.chase=null;NT_CHAPEL.reset(g,b,n)},
      status(g,b,n){return n.chase?'马力 '+Math.ceil(n.chase.hp):n.head?'落马 · 攻击头颅':'离开亮道'}
    },
    reset(g,b,s){if(!s.triple)s.hard=false},
    // 追马时近战跟着跑，出手总被拉断，给一段加速补回来。
    // 破阵吃亏最多：流血挂在马上，落马打头又要从头叠，所以落马那八秒也加速。
    haste(g,b,s,u){
      const n=g.night,q=n?.chase;
      if(roleOf(u)!=='dps'||!CLS[u.cls].auto?.melee)return 1;
      const tear=u.cls==='warrior'&&u.flags?.khBranch===2;
      if(n?.head)return tear?1.45:1;
      return q&&g.t>=q.go&&dist(u,b)<=220?tear?1.45:1.12:1
    },
    task:g=>g.night?.chase?.blade||g.night?.cast,
    damage(g,b,s,src,tg,d){
      if(!g.night?.chase||tg!==b||src?.team!==0)return d;
      return d*(dist(src,b)>220?.35:1)*(src.cls==='mage'?.90:src.cls==='rogue'?1.1:1)
    }
  });
  // 骑阵失守的真实倒数不能被追马覆盖。把马力和行动提示借位到现有的首领读条。
  const hud=drawHud;
  drawHud=function(c,g){
    const q=g.night?.chase,b=g.boss,cast=b?.bc;
    if(!q||cast?.id!=='ntRide')return hud(c,g);
    const action=q.blade?'抬刀换边':g.t<q.stop?'截停 · 贴身打':isTank(g,g.player)?'绕到马头截停':'贴近马侧追击';
    b.bc={...cast,t:cast.dur*clamp(q.hp/100,0,1),n:g.khDuty?.wave?'马力 '+Math.ceil(q.hp)+' · '+action:'纵马狂奔'};
    try{return hud(c,g)}finally{b.bc=cast}
  };
  const riding=(g,u)=>g?.bp?.id==='nt_rider'&&g.night?.chase&&u?.alive&&u.team===0;
  const skate=khOrSkate,ride=khRideSpeed,mount=khRider,paint=khDrawRider,back=behind,input=applyInput;
  khOrSkate=(g,u,id)=>riding(g,u)?!(u.stun>0||u.kb||u.dash):skate(g,u,id);
  khRideSpeed=(g,u)=>riding(g,u)?1.7*(g.night.chase.slow[u.id]>g.t?.55:1):ride(g,u);
  khRider=(g,u)=>riding(g,u)?u===g.player?(g.khRide||'horse'):u.khSteed||KH_RIDE_COMPANIONS[u.id%KH_RIDE_COMPANIONS.length]:mount(g,u);
  khDrawRider=function(c,x,y,L,o,id){
    if(!G?.night?.chase||!o.world||o.anchor===rs(G.player))return paint(c,x,y,L,o,id);
    c.save();c.globalAlpha*=.44;
    try{return paint(c,x,y,L,o,id)}finally{c.restore()}
  };
  behind=(u,b)=>b.ntHorse&&u.team===0?local(b,u).f<.56*dist(u,b):back(u,b);
  applyInput=function(g,p,I){
    input(g,p,I);
    if(!riding(g,p))return;
    const b=g.bp.boss,q=g.night.chase;
    // 摇杆顺着马跑才帮着贴速。斜着推、或马被截停时放手，不然真人永远跑不到马头前，截不了。
    if(dist(p,b)>220||g.t<q.go||!q.v||p.mx*dcos(b.face)+p.my*dsin(b.face)<dcos(28*PI/180)*len2(p.mx,p.my))return;
    const k=(q.v||0)/Math.max(1,p.spd*khRideSpeed(g,p));
    p.mx=dcos(b.face)*k;p.my=dsin(b.face)*k
  }
})();

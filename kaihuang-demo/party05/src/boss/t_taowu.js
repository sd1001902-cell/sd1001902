// 断链是附在首领身边的可选目标。松链保留进度，不生成巡逻怪，也不掉装备。
MOB.t_taowu.abil=MOB.t_taowu.abil.filter(a=>a.k!=='quake3');
MOB.yd_link={n:'绷紧的铁链',art:['shard'],hp:1,dmg:0,iv:999,spd:0,r:18,aggro:0,noauto:1,abil:[]};
function ydLockSpread(g,b,s){
  const a=g.r3.spread;
  if(!g.heroic||!a||a.s!==b.id||a.scar)return;
  // 凶顽初始脚点留下锁印，站到结算时仍未离开，铁链会把人钉住。
  a.scar={};
  for(const u of liveP(g))if(!isTank(g,u))a.scar[u.id]={x:u.x,y:u.y};
  khCall(g,'scar','凶顽 · 至少四人走出锁印再散开')
}
// 碎骨三层后的交接以真实仇恨为准。控制与断链昏迷时首领不能换目标，暂停计时。
function ydLockPass(g,b,s){
  const t=g.byId[b.target],j=s.pass;
  if(!j){
    if(!t?.alive||!isTank(g,t)||!(hasBuff(t,'gnaw')?.n>=3))return;
    const seconds=s.bones>g.t?5:3.5;
    s.pass={from:t,at:g.t+seconds,pulses:0};
    khCall(g,'lockPass','碎骨三层 · '+seconds+'秒内换坦，中断锁喉');
    return
  }
  if(!j.from.alive||!(hasBuff(j.from,'gnaw')?.n>=3)){s.pass=null;return}
  if(t?.alive&&t!==j.from&&isTank(g,t)){
    s.front.swaps++;s.pass=null;
    if(j.pulses)khCall(g,'lockPass','补嘲成功 · 锁喉解除',1);
    return
  }
  if(b.stun>0){j.at+=TICK;return}
  if(g.t<j.at)return;
  if(!j.pulses++)s.front.missedSwaps++;
  raidHit(g,b,j.from,Math.min(.9,.38+.18*(j.pulses-1))/(b.khRaidTune?.[2]||1),'锁喉');
  j.at=g.t+1.6;
  khCall(g,'lockPass',j.pulses<3?'锁喉第三跳起减疗 · 副坦立即接手':'锁喉减疗 '+Math.min(80,(j.pulses-2)*20)+'% · 补嘲解除',-1)
}
function ydLockEnd(g,b,s,cut){
  const post=s.post;
  if(!post)return;
  if(s.link){s.link.alive=false;s.link.combat=false;s.link.hp=0;s.link=null}
  post.broken=g.t;s.spark=ydPolar(b,ydBearing(b,post),90);
  s.times.push(g.t);s.post=null;s.next=g.t+8;
  // 抢在队友跟手的血线之前断掉才算早断：易伤更重、多两秒，代价是它提早加伤。拖到最后只拿原来的易伤。
  if(cut)ydVulnerable(b,post.early?1.8:1.5,post.early?8:6,6);
  else for(const p of liveP(g))raidHit(g,b,p,(g.heroic?.42:.25*b.dmgK)/(b.khRaidTune?.[2]||1),'挣断');
  if(g.heroic){
    s.front[cut?'cut':'broken']++;
    if(cut){
      // 回响由最后打断的铁桩决定。交替断链让两种保护短暂并存。
      const alt=s.lastWard&&s.lastWard!==post.ward;
      if(alt){s.front.alternated++;s[s.lastWard]=Math.max(s[s.lastWard],g.t+17)}
      s.lastWard=post.ward;s[post.ward]=g.t+38;
      khCall(g,'ward',alt?'交替断链 · 双护十七秒':post.ward==='bones'?'蓝链已断 · 护坦':'金链已断 · 抵御凶顽')
    }else s.lastWard=null
  }
  // 狠打法：四根都由真人亲手打过，前后不超过五十秒。
  if(!cut||!post.mine)s.miss=true;
  if(s.times.length===4)s.hard=!s.miss&&g.t-s.times[0]<=50;
  for(const ab of b.abil)if(ab.a.k==='cone')ab.a={...ab.a,range:190+25*s.times.length};
  if(g.player.alive&&!g.byId[g.player.target]?.alive)g.player.target=b.id;
  s.task=null
}
function ydLockPoint(g,b,post){
  const q=ydPolar(b,ydBearing(b,post),90);q.r=18;clampB(g,q);return q
}
// 队友自己动手断链的血线。
function ydLockLine(s){return .83-.2*s.times.length}
function ydLockTight(g,b,s){
  const post=s.post,taut=!g.r3.spread&&dist(b,post)>430;
  let t=s.link;
  if(t&&!t.alive){post.early=b.hp/b.hpMax>ydLockLine(s);ydLockEnd(g,b,s,true);return}
  if(!taut){
    if(t){
      post.hp=t.hp;t.alive=t.combat=false;s.link=null;
      if(g.player.target===t.id)g.player.target=b.id
    }
    post.tight=0;return
  }
  if(!post.tight)post.tight=g.t;
  if(g.heroic){
    // 仅绷紧时走秒。重复同色留给转火的时间更短，松链不重置。
    if(post.left==null){
      post.left=s.lastWard===post.ward?6:9;
      khCall(g,'taut',(post.left===6?'同色 · ':'')+post.left+'秒内转火断链')
    }
    post.left-=TICK;
    if(post.left<=0){
      s.front.timeouts++;khReviewFault(g,s.id);ydLockEnd(g,b,s,false);return
    }
  }
  const q=ydLockPoint(g,b,post);
  if(!t){
    t=s.link=mkMob(g,'yd_link',b.lv,q.x,q.y,{sumBy:b.id,pack:b.pack});
    t.hpMax=Math.round(b.hpMax*.008);t.hp=post.hp||t.hpMax;
    t.stun=999;t.combat=true;t.combatT=g.t;t.prio=-1;t.threat={};
    if(!g.heroic)khCall(g,'chain','铁链绷紧，可转火')
  }
  t.x=t.px=q.x;t.y=t.py=q.y
}
function ydLockFollow(g,b,s){
  const t=s.link;
  return !!(t&&(bpChoice(g)===t||s.direct===t.id||s.post?.left<=4.5||b.hp/b.hpMax<=ydLockLine(s)))
}
function ydLockChain(c,g,b,q,hot){
  const d=dist(q,b),n=Math.max(2,Math.round(d/21)),a=ydBearing(q,b);
  for(let i=0;i<n;i++){
    const u=ydPolar(q,a,d*i/n),[x,y]=W2S(u.x,u.y),r=VIEW.z;
    c.save();c.translate(x,y+(hot?dsin(g.t*34+i)*1.7:12*dsin(PI*i/n)));
    c.rotate(datan2(dsin(a)*KY,dcos(a)));
    c.beginPath();c.ellipse(0,0,13*r,(i%2?4:7)*r,0,0,TAU);
    c.lineWidth=3;c.strokeStyle='#1e1726';c.stroke();c.lineWidth=1.6;c.strokeStyle=hot?'#ff6a47':'#9d9897';c.stroke();c.restore()
  }
}
function ydLockGround(c,g,b,s){
  for(const q of s.posts){
    if(!q.broken&&!(q===s.post&&s.link))ydLockChain(c,g,b,q,false);
    if(!q.broken&&q.ward){
      const col=q.ward==='bones'?'#92d7ff':'#ffe693';
      ydSign(c,q,(s.post===q?'断 · ':'')+(q.ward==='bones'?'护坦':'护团'),col,-37,13);
      if(s.post===q)ydDisc(c,q,39,col,col+'30')
    }
    ydDisc(c,q,20,'#d9ae74','#423739');
    const [x,y]=W2S(q.x,q.y);
    c.fillStyle='#604331';c.strokeStyle='#cea975';c.lineWidth=2;
    c.fillRect(x-5,y-22,10,22);c.strokeRect(x-5,y-22,10,22);
  }
  const p=g.r3.spread?.scar?.[g.player.id];
  if(p)ydDisc(c,p,63,'#ff865c','#b833153c')
}
// 松着的铁链拖在地上。绷紧的那根是要转火的目标，连同「断」圈留在上层，不然会被梼杌的身子压住。
function ydLockDraw(c,g,b,s){
  c.save();
  if(g.heroic&&s.post&&!s.link)ydGuideMarks(c,[s.post],s.post.ward==='bones'?'坦':'团',s.post.ward==='bones'?'#92d7ff':'#ffe693');
  if(g.heroic&&(s.bones>g.t||s.roar>g.t)){
    const labels=[];
    if(s.bones>g.t)labels.push('护坦 '+Math.ceil(s.bones-g.t)+'秒');
    if(s.roar>g.t)labels.push('护团 '+Math.ceil(s.roar-g.t)+'秒');
    ydSign(c,b,labels.join(' · '),'#ffefb7',-68,12)
  }
  if(s.pass){
    const j=s.pass;
    ydSign(c,j.from,(j.pulses?'锁喉 · 补嘲 ':'换坦 ')+Math.max(0,j.at-g.t).toFixed(1)+'秒','#ff956c',-114);
    ydDisc(c,j.from,32,'#ffc27d','#d852313b')
  }
  if(g.heroic&&b.bc?.id==='gnaw'){
    const u=g.byId[b.bc.tid],n=(hasBuff(u,'gnaw')?.n||0)+1;
    ydSign(c,u,'碎骨 '+n+'层 · '+(n>=3?'换坦':'护坦'),s.bones>g.t?'#8be0ff':'#ffae8a',-91)
  }
  if(s.link&&s.post&&!s.post.broken)ydLockChain(c,g,b,s.post,true);
  for(const q of s.posts)if(q.broken&&s.spark&&g.t-q.broken<.65)for(let i=0;i<12;i++){
    const r=128*(g.t-q.broken),a=i*TAU/12;
    ydPathInk(c,[ydPolar(s.spark,a,r),ydPolar(s.spark,a,r+15)],'#ffe592')
  }
  if(s.link){ydDisc(c,s.link,31,'#ffbd51','#dc391b55');ydSign(c,s.link,g.heroic?'断 · '+s.post.left.toFixed(1)+'秒':'断','#ffdf81',-22)}
  c.restore()
}
khPlan('t_taowu',{
  name:'断链',title:'脱缰',hardTip:'四根铁链都亲手打过，五十秒内全断',notes:['背向铁桩拉直，碎骨三层换坦','早断链后注意坦克血量','早点转火红链，易伤更高'],
  fault:['铁链挣断','每掉两成血前断链，凶顽时走开再散'],
  init(g,b,s){
    s.times=[];s.next=g.t+12;s.scars={};s.hard=false;
    s.posts=Array.from({length:4},(_,i)=>ydPolar(b.arena,PI/4+i*PI/2,b.arena.r-38));
    if(g.heroic){
      s.front={cut:0,broken:0,alternated:0,gnaw:0,late:0,timeouts:0,swaps:0,missedSwaps:0};s.bones=s.roar=0;
      s.posts.forEach((q,i)=>q.ward=i%2?'roar':'bones');
      for(const ab of b.abil)if(ab.a.k==='gnaw')ab.a={...ab.a,wind:1.9}
    }
  },
  tick(g,b,s){
    if(g.heroic)ydLockPass(g,b,s);
    ydLockSpread(g,b,s);
    const a=g.r3.spread;
    if(a?.scar&&a.t<=TICK*1.05&&!a.fired){
      a.fired=true;let cleared=0;
      for(const u of liveP(g))if(a.scar[u.id]){
        if(dist(u,a.scar[u.id])>63){cleared++;s.scars[u.id]=0;continue}
        const n=s.scars[u.id]=(s.scars[u.id]||0)+1;
        if(u===g.player)khReviewFault(g,s.id);
        u.stun=Math.max(u.stun,1.2);raidHit(g,b,u,n===1?.33:n===2?.78:1.08,'锁印')
      }
      // 四根铁桩各需一道移开的足印。一次漏印后尚有下一轮清掉的机会。
      if(cleared>=4)s.sealed=0;
      else if(g.state==='play'&&g.t>=(s.lastSeal??-99)+5){
        // 多个锁印可在同一拍结算，一轮凶顽只记一次团队失误。
        s.lastSeal=g.t;
        s.sealed=(s.sealed||0)+1;s.front.sealed=(s.front.sealed||0)+1;
        if(s.sealed>=2){bpWipe(g,b,'凶顽连续两轮不足四人脱印');return}
        khCall(g,'marks','四印未解 · 下一轮至少四人走开',-1)
      }
    }
    if(s.times.length===4)return;
    if(g.heroic&&!s.post&&g.t>=s.next-5&&s.warned!==s.next){
      s.warned=s.next;khCall(g,'post',s.lastWard?'最远桩上链 · 建议选'+(s.lastWard==='bones'?'金链':'蓝链')+'，同色只给六秒':'最远铁桩上链 · 蓝护坦，金护团')
    }
    if(g.t<s.next)return;
    if(!s.post){
      const v=s.posts.filter(q=>!q.broken);
      s.post=v.sort((a,z)=>dist(b,z)-dist(b,a))[0];s.task={};bpRound(g)
    }
    ydLockTight(g,b,s);
    if(s.post&&b.hp/b.hpMax<=.80-.2*s.times.length){
      khReviewFault(g,s.id);ydLockEnd(g,b,s,false)
    }
  },
  task(g,b,s){return g.r3.spread||s.task},
  duty(g,b,s,u){
    const a=g.r3.spread,p=a?.scar?.[u.id];
    if(p&&(!a.spots[u.id]||dist(a.spots[u.id],p)<85)){
      // 旧分散点默认把玩家当作固定点。主动避开锁印，同时仍与其他分散点错开。
      const spots=Object.values(a.spots),F=fightBox(g);
      for(let j=0;j<20;j++){
        const q=ydPolar(p,ydBearing(b,p)+j*2.4,135);
        if(!inBox(F,q.x,q.y,20)||spots.some(t=>dist(t,q)<98)||dist(q,b)<96)continue;
        a.spots[u.id]=q;break
      }
    }
    if(g.heroic&&b.bc?.id==='gnaw'){
      const t=g.byId[b.bc.tid];
      if(hasBuff(t,'gnaw')?.n>=2){
        if(u===t)castSk(g,u,u.cls==='warrior'?'w_wall':'pl_ward');
        if(u.ai.heal==='tank'&&u.sk.includes('p_ward')){
          const prev=u.ftarget;u.ftarget=t.id;castSk(g,u,'p_ward');u.ftarget=prev
        }
      }
    }
    if(!s.post||a||g.r3.swap?.by===u.id)return 0;
    if(u===g.tank){
      if(dist(b,s.post)<475)return ydAim(g,u,ydPolar(b.arena,ydBearing(s.post,b.arena),204),12);
      if(s.post.tight&&g.t-s.post.tight<3)return dutyStand(g,u)
    }
    if(s.link&&!isTank(g,u)&&roleOf(u)==='dps'&&ydLockFollow(g,b,s)){
      u.target=s.link.id;
      if(CLS[u.cls].auto?.melee&&dist(u,s.link)>u.r+s.link.r+24)return ydAim(g,u,s.link,42,b)
    }
    return 0
  },
  target(g,b,s,u){
    if(!s.link||isTank(g,u)||roleOf(u)==='heal')return b;
    if(u===g.player&&s.strategy==='early')return s.link;
    if(ydLockFollow(g,b,s)&&(!skLate(g,u)||g.t-s.link.combatT>1.7))return s.link;
    return b
  },
  damage(g,b,s,src,tg,v,o){
    if(s.link&&tg===s.link&&src?.team===0){
      if(src.target!==tg.id)return 0;
      if(src===g.player){s.direct=tg.id;s.post.mine=true}
    }
    if(src!==b)return v;
    if(g.heroic&&o?.khN==='碎骨'){
      // 第三口应有活口交接；真正漏换的第四口才陡增。先还原技能的旧叠层。
      const n=hasBuff(tg,'gnaw')?.n||0;
      s.front.gnaw++;if(n>=3)s.front.late++;
      return v*(1+.18*n+.65*Math.max(0,n-2))/(1+.72*n)*(s.bones>g.t?.8:1)
    }
    if(s.roar>g.t&&(o?.khN==='凶顽'||o?.khN==='锁印'))return v*.73;
    return v*(1+s.times.length*.07)
  },
  ground:ydLockGround,draw:ydLockDraw,
  reset(g,b,s){
    if(s.link)s.link.alive=s.link.combat=false;
    for(const a of b.abil)if(a.a.k==='cone'||a.a.k==='gnaw')a.a=b.def.abil.find(x=>x.k===a.a.k)
  }
});

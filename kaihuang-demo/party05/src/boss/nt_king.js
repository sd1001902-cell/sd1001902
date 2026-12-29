/* 窃星伪王：键位不挪动，冷却仍在后台走。王冠只盖住真正被锁的那个键。 */
(()=>{
  const key=id=>id==='w_execute'?'w_rend':id;
  function stealable(p,id){
    return id!==CLS[p.cls].sk[0]&&ntCanCount(id)&&SK[id].cd>0&&p.sk.includes(id)
  }
  function used(g,u,id,basic,n){
    if(u!==g.player||basic)return;
    if(g.t>=n.next-2&&g.t<n.next&&SK[id]?.burst){
      const a=g.khBurst;
      if(a?.id===id){n.gift={...a,duration:a.until-g.t};a.until=g.t}
    }else if(stealable(u,key(id))){n.recent=key(id);n.log[key(id)]=g.t}
  }
  // 专挑 12 秒内用过、冷却最长的那招。总偷两三秒冷却的小招，被锁了也没感觉。
  function favourite(g,n){
    let best='';
    for(const id in n.log)if(g.t-n.log[id]<=12&&(!best||SK[id].cd>SK[best].cd||SK[id].cd===SK[best].cd&&n.log[id]>n.log[best]))best=id;
    return best
  }
  // 献星开始或处理中正在扛王，都允许队友解救。碎冠仍要求本人夺回。
  const needSelf=(g,j)=>g.heroic&&g.player.alive&&!j.main&&g.tank!==g.player&&!j.mine;
  function take(g,b,n){
    const p=g.player,gift=n.gift;
    const id=gift?.id||favourite(g,n)||n.recent||(p.sk.includes('r_exec')?'r_exec':p.sk.find(k=>stealable(p,k)))||
      p.sk.find(k=>k!==CLS[p.cls].sk[0]&&ntCanCount(k));
    if(!id){n.next=g.t+18;return}
    bpRound(g);
    n.gift=null;n.ready=false;n.next=g.t+(b.hp*2<=b.hpMax?18:24);
    const aim=datan2(p.y-b.y,p.x-b.x)+(n.cycle%2?1:-1)*1.08;
    const spot=ntNear(b,b.x+214*dcos(aim),b.y+214*dsin(aim));
    const q=ntThronePart(g,b,'nt_star_guard',spot,'影卫',g.heroic?.035:.023);
    q.bc={id:'shadow',t:0,dur:9,intr:1,n:'献星 · '+SK[id].n};q.act='cast';q.actT=0;
    const j=ntJob(g,b,'king',9);
    Object.assign(j,{guard:q.id,id,gift,chain:ntLine(g,q,b,'#dd9bfe'),age:0,mine:false,main:g.tank===p});
    n.lock={id,until:j.until};
    ntSay(g,'你的'+SK[id].n+'被偷了 · '+(needSelf(g,j)?'亲手打影卫夺回':'控制或击杀影卫'),j.until);
    if(gift)n.fury=g.t+9;
    else if(isTank(g,p))j.toll='armor';
    else if(SK[id].tg==='ally'||id==='p_prayer'&&!p.flags.t_hexflame)j.toll='heal';
    else {n.echo=g.t;n.shots=2}
  }
  function tick(g,b,n,dt){
    const p=g.player,t=g.t;
    if(t>=n.beat){n.beat=t+12;ntPulse(g,b,.2,'全团震荡');if(g.state!=='play')return}
    if(!n.ready&&t>=n.next-2){n.ready=true;ntSay(g,'伪王抬手 · 下一招将被窃取',n.next)}
    if(!n.cast&&t>=n.next)take(g,b,n);
    if(n.shots>0&&t>=n.echo){
      const u=bpLeader(g);
      if(u)addZone(g,{kind:'circle',x:u.x,y:u.y,r:90,t:1.6,dmg:p.hpMax*.30,s:b.id,n:'窃星回响'});
      n.echo=t+2;n.shots--
    }
    const j=n.cast;if(!j)return;
    const q=g.byId[j.guard];
    j.chain.ex=b.x;j.chain.ey=b.y;
    j.age+=dt*(dist(q,b)<118?1.65:1);
    if(p.alive&&p.target===q.id)j.mine=true;
    if(q.bc)q.bc.t=Math.min(j.age,9);
    const broke=!q.alive||!q.bc||q.stun>0||hasBuff(q,'root');
    if(!broke&&j.age<9&&t<j.until-1e-6)return;
    // 英雄：被偷的人自己没碰过影卫，队友破了也不算夺回。人倒了就由队友代劳。
    const ok=broke&&!needSelf(g,j);
    const scar={x:q.x,y:q.y};
    ntDismiss(g,j.guard);ntDrop(g);
    if(ok){
      if(!j.mine)g.bp.hard=false;
      n.lock=null;n.streak=0;n.won++;n.flash={id:j.id,until:t+1.5};
      p.cds[j.id]=0;
      if(j.gift){
        g.khBurst={...j.gift,until:t+2*j.gift.duration,next:t+2};
        g.bp.claimed=true
      }else n.prize={id:j.id,until:t+8};
      ntNote(g,true,SK[j.id].n+(j.gift?'归还 · 持续翻倍':'归还 · 下一发强化'));
      // 抢回来首领也要疼一下，不然夺不夺只有自己知道。
      ntBacklash(g,b,.03)
    }else{
      n.lock.until=t+8;
      if(j.toll==='armor')n.armor=Math.round(b.hpMax*.05);
      if(j.toll==='heal')b.hp=Math.min(b.hpMax,b.hp+Math.round(b.hpMax*.038));
      // 碎冠要求每次都亲手夺回，普通技能被偷时也不能让队友代打。
      ntPlanFail(g,'king',broke?'没亲手夺回 · 技能继续封锁 8 秒':'献星 · 技能继续封锁 8 秒');
      // 英雄走失误计数，不再叠一次震荡，免得头一回就把人震死。
      n.streak++;
      if(g.heroic)ntFaultWave(g,'king');
      else ntPulse(g,b,n.streak>=2?.42:.22,'献星');
      if(g.state==='play')ntHazard(g,b,scar,75,'陨星',12)
    }
  }
  function duty(g,b,n,u){
    const j=n.cast,q=g.byId[j?.guard];
    if(!q?.alive)return 0;
    if(u===g.tank){
      if(dist(b,q)>145)return 0;
      const a=datan2(b.y-q.y,b.x-q.x);
      return ntWalkTo(g,u,ntNear(b,b.x+dcos(a)*151,b.y+dsin(a)*151),14)
    }
    const r=ntReacts(g,u,j);
    if(!r.forgot&&g.t>=j.t0+(u===g.player?r.late:Math.max(r.late,(needSelf(g,j)?6.4:4.2)+u.id%3*.3))){
      u.target=q.id;
      const intr=u.sk.find(k=>SK[k]?.intr&&!u.cds[k]);
      if(intr)castSk(g,u,intr);
    }
    return 0
  }
  function power(g,u,id,basic,n){
    if(u===g.player&&!basic&&n.prize?.id===key(id)&&n.prize.until>g.t){n.prize=null;return 2.2}
    return 1
  }
  function damage(g,b,s,src,tg,d,o){
    if(src===g.player&&g.night?.cast?.guard===tg.id)g.night.cast.mine=true;
    if(src===b&&tg.team===0){
      if(o.khN==='窃星回响')d=tg.hpMax*.30;
      if(g.night?.fury>g.t)d*=1.5
    }
    return ntSpokenPower(g,b,s,src,tg,d)
  }
  function top(c,g,n,b){
    const j=n.cast;
    // 贴脸打的人，脚下圈会被首领的身子盖住。边线和倒数在身子上面再描一遍。
    for(const z of g.zones)if(z.s===b.id&&z.n==='窃星回响'){
      ntDisk(c,z,z.r,'#2b1020',null,5);ntDisk(c,z,z.r,'#ff7a5c','#ff3b3b1c',2.5);
      ntDisk(c,z,z.r*clamp(z.t/1.6,0,1),'#ffd9a0',null,1.5)
    }
    const flash=n.flash?.until>g.t?n.flash:null;
    if(!j&&!n.ready&&!flash)return;
    const [cx,y]=W2S(b.x,b.y),h=Math.max(102,y-b.r*VIEW.z*2.5-19);
    const x=clamp(cx+(y<177?b.r*VIEW.z+31:0),153,LW-161);
    c.save();c.fillStyle='#201a32';c.lineWidth=2.5;c.strokeStyle='#ffd879';
    c.beginPath();c.arc(x,h,15,0,TAU);c.fill();c.stroke();
    if(j||flash){
      const sk=SK[(j||flash).id];drawIcon(c,sk.ic,x,h,.92,sk.col);
      if(!j)txt(c,'夺回 '+sk.n,x,h+28,'bold 11px '+FONT,'#ffe27c','center',2.5)
    }
    else txt(c,'!',x,h+6,'bold 18px '+FONT,'#ffcb6b','center',2);
    c.restore()
  }
  ntPlan('nt_king',{
    name:'偷招',title:'碎冠',hardTip:'每次亲手打影卫夺回，并献出过一次大招',
    notes:['把伪王拖离影卫，拖近会加快献星','治疗技能被窃会让伪王回血，迅速打断影卫','躲两次脚下圈，打断或击杀影卫抢回技能'],
    heroNotes:['把伪王拉离影卫，靠近会加快献星','技能被偷后先亲自选中影卫，别让献星读完','躲两次脚下圈，选中影卫后打断、控制或击杀它'],
    fault:['影卫献星','先选中影卫，再打断、眩晕、定身或击杀它'],
    used,power,damage,heal:ntSpokenPower,task:g=>g.night?.cast,
    block(g,u,id,loud,basic,n){if(u===g.player&&n.lock?.id===key(id)&&n.lock.until>g.t)return 'cd'},
    reset(g,b,s){if(!s.claimed)s.hard=false},
    area:{
      start(g,b,n){n.next=g.t+25;n.beat=g.t+12;n.title='偷招';n.log={}},
      tick,duty,top,rest:(g,b,n,e)=>!!e.ntPart,
      // 英雄里队友先等被偷的人出手，最多等到第六秒，免得抢在前面把影卫打没。
      target(g,b,n,u){return u===g.tank||u!==g.player&&n.cast&&g.t<n.cast.t0+(needSelf(g,n.cast)?6:3)?b:g.byId[n.cast?.guard]||b},
      status(g,b,n){
        if(n.cast)return '献星 '+Math.max(0,9-n.cast.age).toFixed(1)+'秒 · 破影卫';
        if(n.prize?.until>g.t)return SK[n.prize.id].n+' ×2.2 · '+Math.ceil(n.prize.until-g.t)+'秒';
        return n.armor>0?'王盾 '+Math.ceil(n.armor):n.fury>g.t?'窃取爆发 · 伤害提高五成':'留控制给影卫'
      }
    }
  });
  const hud=drawHud;
  drawHud=function(c,g){
    const r=hud(c,g),n=g.night;
    if(n?.type!=='nt_king')return r;
    const locked=n.lock?.until>g.t,a=locked?n.lock:n.prize?.until>g.t?n.prize:n.flash;
    if(!a||a.until<=g.t)return r;
    const button=SK[a.id].burst?HUD.buff:HUD.btn[g.bar.indexOf(a.id)];
    if(!button)return r;
    const {x,y}=button,R=button.r;
    c.save();c.translate(x,y);c.strokeStyle='#ffde79';c.lineWidth=3;
    c.beginPath();c.arc(0,0,R+1,0,TAU);c.stroke();
    if(locked){
      c.fillStyle='#3c2347';c.fill();c.scale(R/22,R/22);c.lineWidth=1;
      c.beginPath();c.moveTo(-10,3);c.lineTo(-13,-10);c.lineTo(-5,-5);c.lineTo(0,-14);c.lineTo(5,-5);c.lineTo(13,-10);c.lineTo(10,3);c.closePath();
      c.fillStyle='#f9ba4d';c.fill();c.stroke();txt(c,Math.ceil(a.until-g.t)+'秒',0,15,'bold 10px '+FONT,'#fff6ca','center',2)
    }else{c.shadowColor='#ffcb54';c.shadowBlur=8;c.stroke()}
    c.restore();return r
  }
})();

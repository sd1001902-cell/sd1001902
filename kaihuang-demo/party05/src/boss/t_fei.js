// 蜚 · 枯地。只让中心被疫云盖住的草地复原，绝不按剩余时间删地。
// 牢房半径四百，枯地太小就永远不缺落脚处，站位和清地都没有意义。
const YD_FEI_R=125,YD_CLOUD_MAX=.6;
function ydFeiCover(s,p,pad=0,early=false){
  return s.fields.some(f=>(early||f.dead)&&dist(f,p)<f.r+pad)
}
function ydFeiPull(g,b,s){
  const F=fightBox(g),c={x:F.cx,y:F.cy};let best,low=Infinity;
  for(const r of [F.r-65,F.r-220,55]){
    for(let i=0;i<24;i++){
      const p=ydPolar(c,i*TAU/24,r),d=dist(b,p);if(d<YD_FEI_R+56)continue;
      const gap=Math.min(...s.fields.map(f=>dist(f,p)-f.r));
      const v=d+(F.r-r)*.95+Math.max(0,90-gap)*15+Math.max(0,gap-100)*.2;
      if(v<low){best=p;low=v}
    }
  }
  return best
}
function ydFeiJobs(g,b,s){
  const affected=liveP(g).filter(u=>hasBuff(u,'dot')?.fei===b.id);
  const picked=affected.map(u=>hasBuff(u,'dot').ydJob).filter(Boolean);
  affected.sort((x,y)=>khMeleeDps(y)-khMeleeDps(x));
  for(const u of affected){
    const dot=hasBuff(u,'dot');
    if(!dot.ydJob){
      const patch=s.fields.find(p=>p.dead&&!picked.some(q=>q.patch===p));
      const boss=!picked.some(q=>q.boss)&&khMeleeDps(u);
      dot.ydJob={start:g.t,boss:boss||!patch,patch:boss?null:patch};picked.push(dot.ydJob)
    }
    const j=dot.ydJob;
    if(j.boss){
      const a=ydBearing(b,u),d=angDiff(b.face,a);
      j.q=ydPolar(b,Math.abs(d)<1.25?b.face+(d>=0?1.45:-1.45):a,140);
      j.q.r=u.r;clampB(g,j.q)
    }else j.q=ydPolar(j.patch,ydBearing(j.patch,u),Math.min(63,dist(u,j.patch)));
    if(dist(j.q,u)<25)j.ready=true
  }
}
function ydFeiCloud(g,b,s,z){
  // 英雄疫云的携带者原地再中，会留下新的病根。及时离开便能截断传染。
  const u=g.player,mine=z.kh==='cloud';
  if(g.heroic&&s.id==='t_fei'&&z.kh==='cloud'&&u.alive){
    if(dist(u,z)>z.r)s.relapse=0;
    else{
      s.relapse=(s.relapse||0)+1;
      const a=b.def.abil.find(q=>q.k==='plague');
      if(s.relapse>=2){
        plagueSpread(g,u,{fei:b.id,a,pct:a.pct*b.dmgK});
        khCall(g,'relapse','反复沾疫 · 传染两人')
      }
      s.blight={x:z.x,y:z.y,r:YD_FEI_R,dead:true,at:g.t}
    }
  }
  if(dist(b,z)<=z.r+b.r)ydVulnerable(b,1.25,8);
  const old=s.fields;
  s.fields=old.filter(f=>{
    if(f.dead&&dist(z,f)<=z.r){
      // 狠打法只看真人自己的疫云，队友清地不算在真人头上。
      if(mine)s.hard=false;
      if(s.clean){
        // 只认真实净化的中心。瘟风已经点亮的草地保留到第三跳结束。
        s.clean.push({x:f.x,y:f.y,r:110,until:g.t+21});
        s.front.cleared++
      }
      s.green.push({...f,until:g.t+1.4});return false
    }
    return true
  })
  if(s.blight){
    s.fields.push(s.blight);s.blight=null
  }
}
// 疫云最多炸掉六成血。几朵同时炸开也合起来算，满血的人不会被一下带走。
// 团本倍率和队友的天赋补正在这之后才乘，先除掉，封顶才是真正掉的血。
function ydCloudCap(g,b,s,u,amt,o){
  const top=u.hpMax*YD_CLOUD_MAX/(b.khRaidTune?.[o.raw?2:1]||1),q=s.burst[u.id];
  const used=q&&g.t-q.at<.6?q.sum:0,v=Math.min(amt,top-used);
  s.burst[u.id]={at:used?q.at:g.t,sum:used+Math.max(0,v)};
  return v
}
function ydFeiRefuge(s,u){
  let best,score=Infinity;
  for(const p of s.clean){
    const cost=dist(p,u)+(ydFeiCover(s,p,25,true)?400:0);
    if(cost<score){score=cost;best=p}
  }
  return best
}
function ydFeiWind(g,b,s){
  if(!s.clean)return;
  if(!s.purge)s.clean=s.clean.filter(p=>p.until>g.t);
  if(g.t>=s.windAt){
    s.windAt+=28;s.purge={at:g.t+4.5,left:3};s.front.winds++;
    khCall(g,'blight',s.clean.length?'瘟风将至 · 除主坦外回绿地':'瘟风将至 · 快净化枯地，准备群疗')
  }
  const w=s.purge;
  if(!w||g.t<w.at)return;
  for(const u of liveP(g)){
    const ok=u===g.tank||s.clean.some(p=>dist(u,p)<=p.r&&!ydFeiCover(s,u));
    s.front[ok?'protected':'struck']++;
    raidHit(g,b,u,(ok?.065:.245)/(b.khRaidTune?.[2]||1),'瘟风')
  }
  w.at+=1;if(!--w.left)s.purge=null
}
function ydFeiDuty(g,b,s,u){
  if(u===g.tank&&s.pull){
    const d=dist(b,s.pull);
    if(d<=50){s.pull=null;return 0}
    if(!b.bc)return ydAim(g,u,ydPolar(b,ydBearing(b,s.pull),b.r+u.r+Math.min(d,90)),8)
  }
  const j=hasBuff(u,'dot')?.ydJob;
  if(j?.q&&u!==g.tank)return ydAim(g,u,j.q,16,b);
  if(s.purge&&u!==g.tank&&s.clean.length){
    const p=ydFeiRefuge(s,u);
    if(!ydFeiCover(s,p,5,true))return ydAim(g,u,p,54,b)
  }
  if(u===g.tank||!ydFeiCover(s,u,u.r*.5,true))return 0;
  const F=fightBox(g),melee=CLS[u.cls].auto?.melee||isTank(g,u);
  let best,low=Infinity;
  for(const r of melee?[b.r+u.r+16,114,190]:[230,315,145]){
    for(let i=0;i<20;i++){
      const a=TAU*i/20,q=ydPolar(b,a,r);
      if(!inBox(F,q.x,q.y,u.r+6)||ydFeiCover(s,q,u.r,true))continue;
      const v=dist(q,u)+(Math.abs(angDiff(a,b.face))<1?290:0)+(melee?r:0);
      if(v<low){low=v;best=q}
    }
  }
  if(!best)return 0;
  if(!melee)u.ai.goal=best;
  return ydAim(g,u,best,7,b)
}
function ydFeiGround(c,g,b,s){
  for(const p of s.clean||[])ydDisc(c,p,p.r,'#8cffbd',s.purge?'#32da8d65':'#3cc75a2b',s.purge?3:1);
  for(const f of s.fields.concat(s.green)){
    const color=f.until?'#86f495':f.dead?'#bd9861':'#ffda58';
    ydDisc(c,f,f.r,color,f.until?'#3cc75a50':f.dead?'#130f18a8':'#f8ca365e',1.8);
    for(let i=0;i<32;i++){
      const q=ydPolar(f,i*2.4,f.r*Math.sqrt(i/33)),d=f.until?1-(f.until-g.t)/1.4:1;
      ydPathInk(c,[{x:q.x-6,y:q.y-6*d},q,{x:q.x+3,y:q.y-14*d}],color+'a3',1.3)
    }
  }
}
// 病气冒在人头上，枯地铺在脚下。
function ydFeiDraw(c,g,b,s,t){
  c.save();
  if(s.clean){
    const job=hasBuff(g.player,'dot')?.ydJob;
    if(job?.q){
      ydGuideMarks(c,[job.q],job.boss?'炸':'净','#ffd864');
      ydPathInk(c,[g.player,job.q],'#ffd864',2);
      ydSign(c,job.q,job.boss?'炸蜚':'净化','#ffe595',-16)
    }else if(s.purge){
      const p=ydFeiRefuge(s,g.player);
      if(p&&g.player!==g.tank){ydGuideMarks(c,[p],'归','#98ffbe');ydPathInk(c,[g.player,p],'#98ffbe',2)}
      const safe=g.player===g.tank||s.clean.some(q=>dist(g.player,q)<=q.r&&!ydFeiCover(s,g.player));
      ydSign(c,g.player,(safe?'已避风':'瘟风')+' '+Math.ceil(s.purge.at-g.t)+'秒 · '+s.purge.left+'跳',safe?'#afffbd':'#ff9e6c',-92)
    }
  }
  for(const u of liveP(g))if(hasBuff(u,'dot')?.fei===b.id){
    const [x,y]=W2S(u.x,u.y);
    for(let i=0;i<5;i++){
      const a=(t+i*.2)%1;c.beginPath();c.arc(x+dsin(t*3+i)*10,y-26-36*a,3+a*4,0,TAU);
      c.fillStyle='#a2ff89';c.globalAlpha=.78-a*.68;c.fill()
    }
  }
  c.restore()
}
khPlan('t_fei',{
  name:'枯地',title:'寸草不生',hardTip:'英雄，疫云不清枯地也不久站，主坦别让它踩枯地',notes:['贴边拖，黄地变黑前离开','等疫潮站好再净化','近战疫云炸蜚，远程炸枯地中心'],
  fault:['久站枯地','离开疫云，久站枯地伤害会加重'],
  init(g,b,s){
    s.hard=g.heroic;s.next=s.start+5;s.fields=[];s.green=[];s.pulse=g.t+1;s.stay={};s.burst={};
    if(g.heroic){s.clean=[];s.windAt=g.t+18;s.front={cleared:0,winds:0,protected:0,struck:0}}
  },
  tick(g,b,s){
    if(g.t>=s.next){
      bpRound(g);s.next+=g.heroic?8:9;
      // 疫潮不点主坦，主坦的狠打法看拉位：新枯地冒出来时，蜚不能还踩在旧的里面。
      if(g.player===g.tank&&ydFeiCover(s,b))s.hard=false;
      s.task={x:b.x,y:b.y,r:YD_FEI_R*(ydFeiCover(s,b)?1.35:1),at:g.t+3.5};
      s.fields.push(s.task);s.pull=ydFeiPull(g,b,s)
    }
    for(const f of s.fields)if(g.t>=f.at)f.dead=true;
    if(g.t>=s.pulse){
      s.pulse+=1;
      for(const u of liveP(g)){
        if(!ydFeiCover(s,u)){s.stay[u.id]=0;continue}
        const dwell=s.stay[u.id]=(s.stay[u.id]||0)+1;
        if(u===g.player&&dwell===2)khReviewFault(g,s.id);
        // 第四秒起枯地才加重，狠打法也从这一下算久站。
        if(u===g.player&&dwell>3)s.hard=false;
        const rot=g.heroic?Math.max(0,dwell-3)*.018:0;
        raidHit(g,b,u,((g.heroic?.025:.02)+rot)*b.dmgK,'枯地')
      }
    }
    for(const z of g.zones)if(z.s===b.id&&z.n==='疫云'&&!z.regrown&&z.t<=TICK*1.05){
      z.regrown=true;ydFeiCloud(g,b,s,z)
    }
    while(s.green.length&&s.green[0].until<=g.t)s.green.shift();
    ydFeiJobs(g,b,s);ydFeiWind(g,b,s)
  },
  task(g,b,s,u){return hasBuff(u,'dot')?.ydJob||s.purge||s.task},
  damage(g,b,s,u,v,amt,o){return u===b&&v.team===0&&o.khN==='疫云'?ydCloudCap(g,b,s,v,amt,o):amt},
  duty:ydFeiDuty,ground:ydFeiGround,draw:ydFeiDraw
});

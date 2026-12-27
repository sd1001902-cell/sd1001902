// 浑沌 · 凿窍。开眼前只凭距离找人；各窍的独立时钟共用一个读条，避免互相覆盖。
MOB.t_hundun.abil=[];
const ydFaceList=['eye','mouth','ear','nose'];
const ydFaceInfo={eye:['眼',14,'#82ecff'],ear:['耳',12,'#e9a7fa'],nose:['鼻',11,'#8ef2ba'],mouth:['口',15,'#ff9d76']};
{
  const old=pickTarget;
  pickTarget=function(g,e){
    const s=g.bp;
    if(s?.id!=='t_hundun'||e!==s.boss||s.open.eye)return old(g,e);
    let best=null,d=Infinity;
    for(const p of liveP(g)){const r=dist(e,p);if(r<d){d=r;best=p}}
    if(best)e.target=best.id;
    return best
  }
}
function ydFaceStart(g,b,s,extra=false){
  const pool=ydFaceList.filter(k=>!s.open[k]);
  if(!pool.length)return;
  const pull=()=>pool.splice((g.rnd()*pool.length)|0,1)[0];
  const fixed=!s.rounds&&!g.heroic;
  const list=extra?[pool[0]]:fixed?['eye','eye']:[pull(),pull()];
  // 新一轮破窍优先于尚未施放的连招，跨阶段不积压。
  s.resonance=null;
  // 前一窍决定配对。始终把尚未开启的互补窍放进本轮选项，左右仍要现场辨认。
  const pair={eye:'ear',ear:'eye',nose:'mouth',mouth:'nose'}[s.lastSense];
  if(g.heroic&&!extra&&pair&&!s.open[pair]&&!list.includes(pair))list[s.rounds%2]=pair;
  const q=s.dig={pair:g.heroic&&pair&&list.includes(pair)?pair:null,at:g.t,until:g.t+9,list,extra,dmg:[0,0],need:b.hpMax*(g.heroic?.018:.010)};
  if(!extra)bpRound(g);
  b.swing=null;b.bc={id:'dig',n:'凿窍 · '+list.map(k=>ydFaceInfo[k][0]).join(' / '),t:0,dur:9,intr:0,hard:1,ab:{}};b.wind=9;
  khCall(g,'dig',q.pair?'配对凿'+ydFaceInfo[q.pair][0]+'可延长易伤，另一侧触发连招':extra?'最后一窍 · 凿开会流血':'站在想凿的一侧打')
}
function ydFaceOpen(g,b,s,i,win){
  const q=s.dig,k=q.list[i];
  b.wind=0;b.bc=null;s.dig=null;
  if(q.extra&&!win)return;
  s.open[k]=g.t+ydFaceInfo[k][1];
  if(g.heroic){
    const prior=s.lastSense,paired=win&&q.pair===k;
    s.lastSense=k;
    s.depthStats.opened++;
    // 配对成功延长易伤并推后上一窍。不同组则先处理上一次的技能，再接新窍。
    if(win){
      const dur=paired?10:6;
      ydVulnerable(b,paired?1.38:1.22,dur,4);
      s.burstEnd=g.t+dur;s.depthStats.burst++;
      if(paired){s.open[prior]=g.t+17;s.depthStats.pair++}
    }
    if(prior&&!paired&&!q.extra){
      s.resonance={first:prior,second:k,at:g.t+6.4,step:0};s.depthStats.chain++
    }
  }
  if(win){if(!g.heroic)ydVulnerable(b,1,4,4)}
  else{khReviewFault(g,s.id);bpStrike(g,'没凿开窍')}
  if(q.extra){s.hard=true;s.bleed=g.t+1}
  khCall(g,'faceOpen','开'+ydFaceInfo[k][0]+'窍'+(win?g.heroic?' · 易伤'+(q.pair===k?'十':'六')+'秒':' · 晕四秒':''))
}
function ydFaceSelect(g,b,s,u){
  const a=s.dig.list;
  if(a.length===1)return 0;
  // 自动领队按场上的连窍标记走。真人在场时，队友仍跟随真人站边，允许选择异窍。
  if(s.dig.pair&&!s.strategy&&(u===g.player||!g.player.alive))return a.indexOf(s.dig.pair);
  if(!g.player.alive)return ydFaceList.indexOf(a[0])<ydFaceList.indexOf(a[1])?0:1;
  if(s.strategy&&a.includes(s.strategy)&&a[0]!==a[1])return a[0]===s.strategy?1:0;
  return g.player.x>=b.x?1:0
}
function ydFaceCast(g,b,s,k){
  const alive=liveP(g);
  if(!alive.length)return;
  s.open[k]=g.t+ydFaceInfo[k][1];
  const v=s.cast={k,at:g.t,end:g.t+2,angle:b.face,x:b.x,y:b.y};
  const rank=p=>p.dmg+p.heal-(s.old[p.id]||0);
  if(k==='ear'){
    const u=alive.sort((x,y)=>rank(y)-rank(x))[0];v.x=u.x;v.y=u.y;v.mark=u
  }else if(k==='nose'){
    v.mark=alive.sort((x,y)=>x.hp/x.hpMax-y.hp/y.hpMax)[0]
  }else if(k==='mouth')v.mark=g.tank?.alive?g.tank:pickTarget(g,b);
  b.swing=null;b.bc={id:'sense',n:{eye:'怒视',ear:'闻声',nose:'嗅血',mouth:'张口'}[k],t:0,dur:2,intr:0,hard:1,ab:{}};b.wind=2
}
function ydFaceEnd(g,b,s){
  const v=s.cast;s.cast=null;b.wind=0;b.bc=null;
  const hit=(p,n,name)=>{
    if(p===g.player&&p!==g.tank)khReviewFault(g,s.id);
    // 闻声未躲开又站在原处，下一次听得更准。主动换位可消掉追声。
    if(g.heroic&&v.k==='ear'){
      const old=s.noise[p.id],chain=old&&g.t-old.at<27&&dist(p,old)<=90?old.chain+1:1;
      s.noise[p.id]={x:p.x,y:p.y,at:g.t,chain};
      if(chain>1){n+=Math.min(1,.48*(chain-1));khCall(g,'noise','闻声 · 原地再中伤害加重')}
    }
    if(v.link)s.depthStats.comboHit++;
    raidHit(g,b,p,n,name)
  };
  // 扑空、砸空只顿一下。原来晕太久，留着鼻窍和耳窍等于白送控制，先凿哪个都一样。
  if(v.k==='eye'){
    const seen=liveP(g).filter(p=>Math.abs(angDiff(v.angle,ydBearing(v,p)))<=PI/3);
    for(const p of seen)hit(p,.4,'怒视');
    if(bpMissed(g,seen.filter(p=>!isTank(g,p))))bpStrike(g,'怒视')
  }else if(v.k==='ear'){
    const hurt=liveP(g).filter(p=>dist(v,p)<=90);
    if(hurt.length){for(const p of hurt)hit(p,.6,'闻声');if(bpMissed(g,hurt))bpStrike(g,'闻声没躲开')}
    else ydVulnerable(b,1,.8,.8)
  }else if(v.k==='nose'){
    const p=liveP(g).sort((x,y)=>x.hp/x.hpMax-y.hp/y.hpMax)[0];
    if(p&&p.hp<=.7*p.hpMax){
      const q=ydPolar(p,ydBearing(p,b),b.r+p.r+3);
      b.x=q.x;b.y=q.y;clampB(g,b);hit(p,.45,'嗅血')
    }else ydVulnerable(b,1,1,1)
  }else if(v.mark?.alive)hit(v.mark,.65,'张口')
}
const ydFaceSide=(b,i)=>ydPolar(b,i?0:PI,86);
function ydFaceGround(c,g,b,s){
  if(s.last&&!s.extra&&!s.dig)ydDisc(c,s.last,36,'#ffd671','#df83334b');
  if(s.dig)s.dig.list.forEach((k,i)=>ydDisc(c,ydFaceSide(b,i),34,ydFaceInfo[k][2],'#321d37c2'));
  const v=s.cast;
  if(v?.k==='eye')ydTurnBow(c,v,v.angle,PI/3,660,'#ff8355','#d641273b');
  if(v?.k==='ear'){ydDisc(c,v,90,'#ff8074','#e24e4255');ydDisc(c,v,90*(v.end-g.t)/2,'#ffb96a',null)}
  if(v?.k==='mouth')ydTurnBow(c,b,v.angle,PI/3,135,'#ffda85','#d9882f42')
}
function ydFaceDraw(c,g,b,s,t){
  c.save();
  const [x,y]=W2S(b.x,b.y);
  // 用随场上首领移动的墨面盖住面部，再随开启的窍绘制眼、耳、鼻和口。
  const scale=khBossHeight(b)*VIEW.z/155;
  c.save();c.translate(x,y-85*scale+dsin(t*3)*2);c.scale(1.35*scale,1.35*scale);
  const oval=(x,y,w,h,color,angle=0)=>{c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fillStyle=color;c.fill()};
  oval(0,1,25,20,'#281528db');oval(-1,0,23,19,'#622135b0');
  for(const side of [-1,1]){
    if(s.open.ear){oval(side*23,-2,6,11,'#e98cba',side*.42);oval(side*23,-2,3,7,'#52203e',side*.42)}
    if(s.open.eye){oval(side*10,-6,7,4,'#d6ffff',-side*.27);oval(side*10,-6,2,4,'#23647f')}
    if(s.open.nose)oval(side*3,2,2,3,'#abedbd',side*.5)
  }
  if(s.open.mouth){oval(0,11,10,6,'#e46557');oval(0,10,8,4,'#270c21');oval(0,8,6,1.5,'#ffe9bb')}
  c.restore();
  if(s.last&&!s.extra&&!s.dig)ydSign(c,s.last,'站稳开末窍','#ffe099',-30);
  // 首领在屏幕上方时，多个头顶标签会被安全区钳在同一行。合并倒计时避免重叠。
  const hints=[],r=s.resonance;
  if(s.burstEnd>g.t&&b.vulnK>1)hints.push('易伤 '+(s.burstEnd-g.t).toFixed(1)+'秒');
  if(r)hints.push((r.step?'追击 '+ydFaceInfo[r.second][0]:'连招 '+ydFaceInfo[r.first][0]+' → '+ydFaceInfo[r.second][0])+' '+Math.max(0,r.at-g.t).toFixed(1));
  if(s.cast?.k==='mouth')hints.push('正面伤害 ×1.5');
  if(hints.length)ydSign(c,b,hints.join(' · '),r?'#ffaf88':'#ffd279',-109,12);
  if(s.dig)s.dig.list.forEach((k,i)=>{
    const v=ydFaceSide(b,i),co=ydFaceInfo[k][2],n=Math.floor(Math.min(1,s.dig.dmg[i]/s.dig.need)*100);
    ydSign(c,v,ydFaceInfo[k][0]+' '+n+'%',co,-3,13);
    if(s.dig.pair)ydSign(c,v,k===s.dig.pair?'连窍 · 易伤':'异窍 · 追击',k===s.dig.pair?'#a6ffcc':'#ffb996',17,11)
  });
  const v=s.cast;
  if(v?.k==='nose'&&v.mark){ydPathInk(c,[b,v.mark],'#9ef5ac',3);ydSign(c,v.mark,'嗅血 · 抬过七成','#9dfda8',-82)}
  c.restore()
}
khPlan('t_hundun',{
  name:'凿窍',deadly:1,title:'七窍成',hardTip:'最后两成血自己踩金印，凿开末窍',notes:['开眼前贴到最近，开眼后背对人群','扑击前抬过七成，张口护主坦','站一侧凿窍，英雄眼耳、鼻口配对可延长易伤'],
  fault:['凿窍或躲避失误','集火一侧，躲开闻声和怒视'],
  init(g,b,s){Object.assign(s,{depthStats:{opened:0,burst:0,pair:0,chain:0,comboHit:0},hard:false,open:{},noise:{},log:[],old:{},sample:g.t})},
  tick(g,b,s,dt){
    if(g.t>=s.sample){
      s.sample=g.t+.25;
      const now={};for(const u of g.party)now[u.id]=u.dmg+u.heal;s.log.push({at:g.t,v:now});
      while(s.log.length&&s.log[0].at<=g.t-4)s.old=s.log.shift().v
    }
    if(s.bleed&&g.t>=s.bleed){b.hp=Math.max(1,b.hp-.005*b.hpMax);s.bleed++}
    if(s.dig){
      if(g.t>=s.dig.until)ydFaceOpen(g,b,s,(g.rnd()*s.dig.list.length)|0,false);
      return
    }
    if(s.cast){if(g.t>=s.cast.end)ydFaceEnd(g,b,s);return}
    if(b.stun>0)return;
    if(!s.rounds&&g.t>=s.start+15||s.rounds===1&&b.hp<=b.hpMax*.7||s.rounds===2&&b.hp<=b.hpMax*.4){ydFaceStart(g,b,s);return}
    if(!s.extra&&s.rounds===3&&b.hp<=b.hpMax*.2){
      if(!s.last){s.last=ydPolar(b,PI,172);s.last.r=36;clampB(g,s.last);khCall(g,'last','可选 · 踩金印凿开末窍')}
      s.hold=g.player.alive&&dist(g.player,s.last)<36?(s.hold||0)+dt:0;
      if(s.hold>=.7){s.extra=true;ydFaceStart(g,b,s,true);return}
    }
    if(s.resonance){
      const r=s.resonance;
      if(g.t>=r.at){
        ydFaceCast(g,b,s,r.step?r.second:r.first);
        if(s.cast)s.cast.link=true;
        if(r.step)s.resonance=null;
        else{r.step++;r.at=g.t+3.6}
      }
      return
    }
    const k=ydFaceList.filter(k=>s.open[k]<=g.t).sort((x,y)=>s.open[x]-s.open[y])[0];
    if(k)ydFaceCast(g,b,s,k)
  },
  hit(g,b,s,u,v,amt){
    if(!s.dig||v!==b||u?.team!==0||!amt)return;
    const i=s.dig.extra?0:+(u.x>=b.x);
    if((s.dig.dmg[i]+=amt)>=s.dig.need)ydFaceOpen(g,b,s,i,true)
  },
  damage(g,b,s,u,v,amt,o){
    if(!s.open.eye&&u===b&&o.melee)return amt*.6;
    if(v===b&&s.cast?.k==='mouth'&&u&&Math.abs(angDiff(s.cast.angle,ydBearing(b,u)))<=PI/3)return amt*1.5;
    return amt
  },
  task(g,b,s){return s.dig||s.cast},
  duty(g,b,s,u){
    if(s.dig){
      if(u!==g.player&&g.t<s.dig.at+.45)return 0;
      const i=ydFaceSelect(g,b,s,u),q=ydPolar(b,(i?0:PI)+((u.id%7)-3)*.17,CLS[u.cls].auto?.melee?75:152);
      q.r=u.r;clampB(g,q);return ydAim(g,u,q,17,b)
    }
    const v=s.cast;
    if(v?.k==='ear'&&dist(u,v)<108){
      const q=ydPolar(v,ydBearing(v,u),132);q.r=u.r;clampB(g,q);return ydAim(g,u,q,8)
    }
    if(v?.k==='eye'&&u!==g.tank&&Math.abs(angDiff(v.angle,ydBearing(b,u)))<1.16)return ydAim(g,u,ydPolar(b,v.angle+PI,94),16,b);
    if(v?.k==='mouth'&&u!==g.tank&&roleOf(u)==='dps'&&Math.abs(angDiff(v.angle,ydBearing(b,u)))>PI/3){
      const q=ydPolar(b,v.angle+((u.id%5)-2)*.24,CLS[u.cls].auto?.melee?77:122);
      if(dist(q,u)<(v.end-g.t)*128)return ydAim(g,u,q,16,b)
    }
    if(!s.open.eye){
      if(u===g.tank)return ydAim(g,u,b,b.r+u.r+2);
      if(CLS[u.cls].auto?.melee&&dist(u,b)<b.r+u.r+18)return ydAim(g,u,ydPolar(b,ydBearing(b,u),b.r+u.r+23),3)
    }
    return 0
  },
  ground:ydFaceGround,draw:ydFaceDraw
});

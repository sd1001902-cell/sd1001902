// 颙 · 端水。水量按喝/捧分别扣除；预留座位只影响寻路，不阻拦玩家。
MOB.t_yong.abil=MOB.t_yong.abil.filter(a=>a.k==='gaze'||a.k==='scream');
// 狠打法：真人每轮送到一捧水。主坦走不开，拉稳首领、一眼泉都没踩干就算他的那一捧。
function ydWaterDone(g,s){
  const a=s.wave;
  if(a&&!a.mine&&(g.player!==g.tank||a.ruined))s.hard=false
}
// 泉水持续二十秒，多给两秒让最后一捧送到。自己喝、喂给别人按解渴者去重。
// 交给颙的水另算一份，缺员时可以牺牲输出多跑一趟。连漏时蒸干加重，成功一次清层。
function ydSpringScore(a){return (a.fresh?.size||0)+(a.pour||0)}
function ydSpringCheck(g,b,s){
  const a=s.wave;
  if(!a?.fresh)return;
  const left=a.at+22-g.t,score=ydSpringScore(a);
  if(left>0&&left<=8&&!a.told&&score<7){
    a.told=true;khCall(g,'spring','还差 '+(7-score)+' 份 · 送水或泼颙')
  }
  if(left<=0&&!a.closed){
    a.closed=true;
    if(score>=7){
      if(s.drought)khCall(g,'relief','水脉复苏 · 旱灾清除',1);
      s.drought=0;s.depthStats.flows=(s.depthStats.flows||0)+1
    }else{
      s.drought=(s.drought||0)+1;
      s.depthStats.shortage=(s.depthStats.shortage||0)+1;
      s.arid={next:g.t+2,left:3};
      khCall(g,'drought','缺水 · 三次蒸干，下一轮送够七份清层',-1)
    }
  }
  const x=s.arid;
  if(x&&g.t>=x.next){
    const k=Math.min(.9,.29+.22*(s.drought-1)+Math.max(0,6-score)*.065);
    for(const u of liveP(g)){
      raidHit(g,b,u,k/(b.khRaidTune?.[2]||1),'蒸干');
      if(g.state!=='play')break
    }
    x.next=g.t+1.45;if(!--x.left)s.arid=null
  }
}
function ydWaterWave(g,b,s){
  ydWaterDone(g,s);
  bpRound(g);
  s.wells=springSpots(g,b,3,46);
  const F=fightBox(g);
  for(let i=0;i<24&&s.wells.length<3;i++){
    const p=ydPolar({x:F.cx,y:F.cy},i*TAU/24,F.r*.72);
    if(dist(p,b)>180&&!s.wells.some(q=>dist(p,q)<155))s.wells.push(p)
  }
  for(const w of s.wells)Object.assign(w,{left:3,hold:{},at:g.t});
  const carriers=liveP(g).filter(u=>u!==g.player&&u!==g.tank&&roleOf(u)==='dps').sort((x,y)=>khCrewMastery(g,y)-khCrewMastery(g,x));
  s.wave={at:g.t,feeder:carriers[0],assist:carriers[1],pour:0,done:{},seats:{}};
  if(g.heroic){
    s.wave.fresh=new Set();
    if(s.rounds===1)khCall(g,'spring','泉开 · 七人解渴，或端水泼颙补足');
    s.wave.fireAt=g.t+1.4;
    s.sleeping=[];
  }
  if(s.rounds<3)khCall(g,'water','踩泉喝水，站稳端给主坦')
}
// 真人这一轮还没送过水：先给他留两口，一口解渴、一口捧走。十秒不来就让给队友。
const ydWaterKeep=(g,s,u)=>u===g.player&&!s.wave.mine&&g.t-s.wave.at<10;
// 主坦渴到八层，替补也改去喂主坦，不等喂手下一轮。
const ydWaterFeeds=(g,a,u)=>u!==g.player&&(u===a.feeder||u===a.assist&&g.tank?.thirst>=8);
function ydWaterSeats(g,s){
  const a=s.wave;if(!a)return;
  const seats=a.seats={},stock=s.wells.map(w=>w.left);
  const need=liveP(g).filter(u=>u!==g.tank&&!s.carry[u.id]&&!a.done[u.id]&&(u.thirst>=2||u===a.feeder||a.help&&u===a.assist||ydWaterKeep(g,s,u)));
  const priority=u=>(u===a.feeder?100:u===g.player?25:u===a.assist&&a.help?50:0)+u.thirst-u.hp/u.hpMax;
  need.sort((p,q)=>priority(q)-priority(p));
  for(const u of need){
    const count=(u===a.feeder||u===a.assist&&a.help||ydWaterKeep(g,s,u))&&u.thirst>=2?2:1;
    let j=-1,low=Infinity,take=count;
    const look=()=>{
      for(let k=0;k<stock.length;k++)if(stock[k]>=take){
        const w=s.wells[k],v=dist(u,w);
        if(v<low){j=k;low=v}
      }
    };
    look();
    // 哪眼泉都凑不出两口，至少给真人留一口解渴。
    if(j<0&&take>1&&u===g.player){take=1;look()}
    if(j>=0){seats[u.id]=s.wells[j];stock[j]-=take}
  }
}
// 烈日瞄准当前坦克。前两秒随坦克移动，之后保留地面预告，连同落点一起锁定。
const ydSunArc=(f,u)=>dist(f,u)<=f.r&&Math.abs(angDiff(ydBearing(f,u),f.a))<=f.half;
function ydSunTick(g,b,s){
  const a=s.wave;
  if(!a)return;
  for(const w of s.sleeping||[])if(!w.back&&g.t>=w.rise){
    if(g.t-w.at>=20||dist(b,w)<=160)continue;
    w.left=1;w.hold={};w.back=true;s.wells.push(w);s.depthStats.restored++
  }
  if(g.t>=a.fireAt&&!g.yd.gaze&&!g.yd.scream){
    a.fireAt=Infinity;
    s.scorch={x:b.x,y:b.y,a:b.face,half:.4,r:520,lock:g.t+2,at:g.t+3.65};
    khCall(g,'hotSpring','坦克引开烈日，扇面锁定后横移')
  }
  const f=s.scorch;if(!f)return;
  if(g.t<f.lock){
    const p=g.tank?.alive?g.tank:pickTarget(g,b);
    f.x=b.x;f.y=b.y;if(p)f.a=ydBearing(b,p)
  }
  if(g.t<f.at)return;
  s.scorch=null;s.depthStats.fire++;
  // 只消耗现有库存。避开灼泉且尚有水的泉眼会回一口，不能无限蓄水。
  let n=0;
  for(const w of s.wells)if(w.left){
    if(ydSunArc(f,w)){
      w.left=0;w.rise=g.t+6;w.back=false;s.sleeping.push(w);
      s.depthStats.dried++;a.ruined=true;n++
    }else{
      w.left=Math.min(3,w.left+1);s.depthStats.saved++
    }
  }
  for(const p of liveP(g))if(ydSunArc(f,p)){
    p.thirst+=2;
    raidHit(g,b,p,.48/(b.khRaidTune?.[2]||1),'烈日灼泉');
    if(p===g.player)bpFail(g,p)
  }
  khCall(g,'wells',n?'泉眼灼干 · 六秒后回一口':'护泉成功 · 活泉回一口',n?-1:1);
  // 已经送过主坦，仍有人远离泉眼又缺水时，让第二位送水者接力。
  if(a.assist?.alive&&!s.carry[a.assist.id]){
    a.patient=liveP(g).filter(u=>u!==a.assist&&u!==a.feeder&&u!==g.tank&&u.thirst>=4&&!s.carry[u.id])
      .sort((u,v)=>v.thirst-u.thirst||u.hp/u.hpMax-v.hp/v.hpMax)[0];
    if(a.patient){a.help=true;delete a.done[a.assist.id]}
  }
}
function ydSunDuty(g,b,s,u){
  const f=s.scorch;
  if(g.t<f.lock&&u===g.tank){
    // 找没有泉眼、可站立的最近朝向。锁定前不盲跑到场边。
    const here=ydBearing(b,u);
    let best,low=Infinity;
    for(let i=0;i<24;i++){
      const angle=i*TAU/24,h={...f,a:angle},q=ydPolar(b,angle,u.r+b.r+10);
      q.r=u.r;clampB(g,q);
      if(dist(q,b)<u.r+b.r)continue;
      const cost=Math.abs(angDiff(here,angle))+10*s.wells.filter(w=>ydSunArc(h,w)).length;
      if(cost<low){low=cost;best=q}
    }
    if(best)return ydAim(g,u,best,7,b)
  }
  if(ydSunArc(f,u)&&(u!==g.tank||g.t>=f.lock)){
    const d=dist(f,u),dir=angDiff(f.a,ydBearing(f,u))>=0?1:-1;
    const q=ydPolar(f,f.a+dir*(f.half+.36),Math.max(b.r+u.r+14,Math.min(260,d)));
    q.r=u.r;clampB(g,q);return ydAim(g,u,q,6,b)
  }
  return 0
}
function ydWaterCarry(g,b,s,u,c){
  const a=s.wave;
  if(!u.alive||u.stun>0||g.t>=c.until){
    delete s.carry[u.id];if(u===g.player){khReviewFault(g,s.id);s.hard=false}
    return
  }
  if(g.t<c.until-11.65)return;
  const drink=t=>{a.fresh?.add(t.id);s.depthStats.served++;delete s.carry[u.id];ev(g,{k:'ydDrink',t:t.id,n:t.thirst,x:u.x,y:u.y});t.thirst=0;if(u===g.player)a.mine=true};
  if(ydWaterFeeds(g,a,u)&&g.tank?.alive){
    if(g.tank.thirst>0&&dist(g.tank,u)<=g.tank.r+u.r+18)drink(g.tank);
    return
  }
  if(g.heroic&&u===a.assist&&a.patient?.alive&&a.patient.thirst>0){
    if(dist(u,a.patient)<=a.patient.r+u.r+18)drink(a.patient);
    return
  }
  if(dist(u,b)<=b.r+u.r+12){
    delete s.carry[u.id];
    s.stacks=Math.min(3,(s.steam>g.t?s.stacks:0)+1);s.steam=g.t+8;s.puff=g.t+1.1;
    if(++a.pour===3){s.nextThirst+=12;khCall(g,'waterStop','三捧满 · 焦渴暂停十二秒')}
    if(u===g.player)a.mine=true;
    if(u===g.player&&a.assist){a.help=true;delete a.done[a.assist.id]}
    return
  }
  const ally=liveP(g).filter(p=>p!==u&&p.thirst>0&&dist(p,u)<=p.r+u.r+5).sort((x,y)=>y.thirst-x.thirst)[0];
  if(ally)drink(ally)
}
function ydWaterDuty(g,b,s,u){
  if(g.yd.gaze||g.yd.scream)return 0;
  if(s.scorch){const v=ydSunDuty(g,b,s,u);if(v)return v}
  const a=s.wave;if(!a||u===g.tank)return 0;
  if(s.carry[u.id]){
    const dest=ydWaterFeeds(g,a,u)&&g.tank?.alive?g.tank:u===a.assist&&a.patient?.alive&&a.patient.thirst?a.patient:b;
    return ydAim(g,u,dest,dest.r+u.r-1)
  }
  const seat=a.seats[u.id];
  if(seat&&seat.left&&g.t-a.at<20)return ydAim(g,u,seat,20,b);
  return 0
}
khPlan('t_yong',{
  name:'端水',title:'滴水不漏',hardTip:'每轮亲手送到一捧水不洒，主坦护住泉眼',notes:['远离泉眼，烈日引离泉水后横移','自号停读条，四目转身，十层后治疗变弱','踩泉喝水，站稳一秒二端水，喂人或泼颙'],
  fault:['焦渴或洒水','四目背身，自号停手，高层焦渴及时踩泉'],
  init(g,b,s){
    Object.assign(s,{depthStats:{fire:0,dried:0,saved:0,restored:0,served:0},next:g.t+12,nextThirst:g.t+6,pulse:g.t+1,carry:{},wells:[],seat:g.t});
    for(const u of g.party)u.thirst=0
  },
  tick(g,b,s,dt){
    if(g.t>=s.nextThirst){
      s.nextThirst+=6;let n=0;
      for(const u of liveP(g))n=Math.max(n,++u.thirst);
      // 每六秒就弹一次焦渴，字盖满屏。只在刚该喝水和后面每四层各提醒一次。
      if(g.player.thirst%4===0)ev(g,{k:'ydThirst',n})
    }
    if(g.t>=s.next){ydWaterWave(g,b,s);s.next+=30}
    if(g.t>=s.pulse){
      s.pulse++;
      for(const u of liveP(g))if(u.thirst){
        const dry=g.heroic?Math.max(0,u.thirst-10):0;
        raidHit(g,b,u,(.0071*u.thirst+Math.min(.24,dry*.013))*b.dmgK,'焦渴');
        if(u===g.player&&dry>0&&!s.warned){
          s.warned=true;khReviewFault(g,s.id);khCall(g,'thirst','焦渴超过十层 · 治疗减弱')
        }
        if(u===g.player&&!dry)s.warned=false
      }
    }
    for(const u of g.party)if(s.carry[u.id])ydWaterCarry(g,b,s,u,s.carry[u.id]);
    const a=s.wave;if(!a)return;
    if(g.heroic){ydSunTick(g,b,s);ydSpringCheck(g,b,s);if(g.state!=='play')return}
    if(!a.feeder?.alive&&a.assist?.alive)a.feeder=a.assist;
    if(!a.help&&a.assist&&g.tank?.thirst>=8){a.help=true;delete a.done[a.assist.id]}
    for(const w of s.wells){
      if(dist(b,w)<=160||g.t-w.at>=20){
        if(g.t-w.at<20)a.ruined=true;
        w.left=0
      }
      for(const u of g.party){
        if(!w.left)break;
        if(!u.alive||u.stun>0||s.carry[u.id]||dist(w,u)>46){delete w.hold[u.id];continue}
        if(w.hold[u.id]==null){
          w.hold[u.id]=0;
          if(u.thirst>=2){
            ev(g,{k:'ydDrink',t:u.id,n:u.thirst,x:w.x,y:w.y});
            a.fresh?.add(u.id);u.thirst=0;w.left--;
            if(u!==a.feeder&&!(a.help&&u===a.assist))a.done[u.id]=true
          }
        }
        // 没派到活的队友喝完就走，别顺手把真人要捧的那口端掉。
        if(u.kind==='bot'&&u!==a.feeder&&!(a.help&&u===a.assist))continue;
        if(w.left&&(w.hold[u.id]+=dt)>=1.2-1e-7){
          w.left--;s.carry[u.id]={until:g.t+12};a.done[u.id]=true
        }
      }
    }
    s.wells=s.wells.filter(w=>w.left>0);
    if(g.t>=s.seat){s.seat=g.t+.33;ydWaterSeats(g,s)}
  },
  task(g,b,s){return g.yd.gaze||g.yd.scream||s.scorch||s.wave},
  duty:ydWaterDuty,
  speed(g,b,s,u){return s.carry[u.id]?.until>g.t?.8:1},
  // 被四目、自号打中的人会洒水。英雄还会加深焦渴，捧水与抬血需要配合。
  damage(g,b,s,u,v,amt,o){
    if(u===b&&v.team===0&&(o?.khN==='四目'||o?.khN==='自号')){
      if(g.heroic)v.thirst=(v.thirst||0)+3;
      if(s.carry[v.id]){delete s.carry[v.id];if(v===g.player){khReviewFault(g,s.id);s.hard=false}}
    }
    return v===b&&s.steam>g.t?amt*(1+.1*s.stacks):amt
  },
  heal(g,b,s,u,v,amt){
    if(!g.heroic||!(v.thirst>10))return amt;
    return amt*Math.max(.45,1-.055*(v.thirst-10))
  },
  ground(c,g,b,s,t){
    if(s.scorch){
      const f=s.scorch;
      ydTurnBow(c,f,f.a,f.half,f.r,g.t>=f.lock?'#ff8356':'#ffdb7a',g.t>=f.lock?'#e13f264f':'#ffb52b38')
    }
    for(const w of s.sleeping||[])if(!w.back&&g.t-w.at<20){
      ydDisc(c,w,46,'#ff9c72','#7d432787');
      ydSign(c,w,'回泉 '+Math.max(0,w.rise-g.t).toFixed(1),'#ffe1ad',-24,12)
    }
    for(const w of s.wells){
      for(let k=0;k<6;k++){
        const a=k*TAU/6;ydPathInk(c,[ydPolar(w,a,46),ydPolar(w,a+.12,60),ydPolar(w,a-.06,79)],'#4a2d1d8a',2)
      }
      ydDisc(c,w,46,'#9bf6ff','#379fd27d',2);ydDisc(c,w,26+dsin(t*4)*7,'#dcffffac',null,1);
      // 剩几口画成几滴水，不写字。
      for(let i=0;i<3;i++){const q=ydPolar(w,-PI/2,62);q.x+=(i-1)*15;ydDisc(c,q,6,'#d8ffff',i<w.left?'#5fc8f4':'#1c2c38a0',1.4)}
    }
  },
  draw(c,g,b,s,t){
    c.save();
    if(s.scorch){
      const f=s.scorch,lock=g.t>=f.lock;
      ydSign(c,b,(lock?'已锁定 · 横移 ':'避开泉眼 ')+Math.max(0,(lock?f.at:f.lock)-g.t).toFixed(1),'#ffcd85',-96,13)
    }
    const a=s.wave;
    if(a?.fresh&&!a.closed&&!s.scorch){
      const v=ydSpringScore(a);
      ydSign(c,b,'水脉 '+Math.min(7,v)+'/7 · '+Math.ceil(Math.max(0,a.at+22-g.t))+'秒',v>=7?'#87edba':'#ffcf80',-101,12)
    }
    // 只指最近的一眼泉，三枚同样的小标挤在边上反而看不清。
    const p=g.player;
    if(p.alive&&!s.carry[p.id])ydGuideMarks(c,s.wells.slice().sort((x,y)=>dist(p,x)-dist(p,y)).slice(0,1),'泉','#a0fbff');
    for(const u of liveP(g))if(s.carry[u.id]){
      const q={x:u.x+18,y:u.y-38};ydDisc(c,q,10,'#bff8ff','#329fe6cc');
      for(let i=0;i<4;i++){const d=(i*.25+t*1.4)%1;ydDisc(c,{x:q.x+dsin(i*7)*6,y:q.y+d*40},3-d*2,'#9bffff','#aeeaff')}
      if(u===g.player){
        const [x,y]=W2S(q.x,q.y);
        c.beginPath();c.arc(x,y,15,-PI/2,-PI/2+TAU*clamp((s.carry[u.id].until-g.t)/12,0,1));
        c.lineWidth=3;c.strokeStyle='#e6ffff';c.stroke()
      }
    }
    if(s.steam>g.t)for(let i=0;i<s.stacks;i++)ydDisc(c,{x:b.x+(i-(s.stacks-1)/2)*18,y:b.y-150},7,'#e4ffff','#5fc8f4',1.6);
    if(s.puff>g.t)for(let i=0;i<9;i++){
      const d=1-(s.puff-g.t)/1.1,p={x:b.x+dsin(i*3.2+d)*41,y:b.y-90*d-i*4};
      c.globalAlpha=1-d;ydDisc(c,p,10+20*d,'#ffffff48','#fdfdfd80')
    }
    c.restore()
  },
  reset(g,b,s){
    // 泉眼都干了还没送到，最后一轮也算漏掉。
    if(s.wave&&g.t-s.wave.at>=20&&!s.carry[g.player.id])ydWaterDone(g,s);
    for(const u of g.party)u.thirst=0
  }
});

// 颙 · 端水。水量按喝/捧分别扣除；预留座位只影响寻路，不阻拦玩家。
MOB.t_yong.abil=MOB.t_yong.abil.filter(a=>a.k==='gaze'||a.k==='scream');
function ydWaterWave(g,b,s){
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
  khCall(g,'water','踏泉喝水，站稳端水喂主坦')
}
function ydWaterSeats(g,s){
  const a=s.wave;if(!a)return;
  const seats=a.seats={},stock=s.wells.map(w=>w.left);
  const need=liveP(g).filter(u=>u!==g.tank&&!s.carry[u.id]&&!a.done[u.id]&&(u.thirst>=2||u===a.feeder||a.help&&u===a.assist));
  const priority=u=>(u===a.feeder?100:u===g.player?25:u===a.assist&&a.help?50:0)+u.thirst-u.hp/u.hpMax;
  need.sort((p,q)=>priority(q)-priority(p));
  for(const u of need){
    const count=(u===a.feeder||u===a.assist&&a.help)&&u.thirst>=2?2:1;
    let j=-1,low=Infinity;
    for(let k=0;k<stock.length;k++)if(stock[k]>=count){
      const w=s.wells[k],v=dist(u,w);
      if(v<low){j=k;low=v}
    }
    if(j>=0){seats[u.id]=s.wells[j];stock[j]-=count}
  }
}
function ydWaterCarry(g,b,s,u,c){
  const a=s.wave;
  if(!u.alive||u.stun>0||g.t>=c.until){
    delete s.carry[u.id];if(u===g.player)khReviewFault(g,s.id);return
  }
  if(g.t<c.until-11.65)return;
  const drink=t=>{delete s.carry[u.id];ev(g,{k:'ydDrink',t:t.id,n:t.thirst,x:u.x,y:u.y});t.thirst=0;if(t===g.player)s.hard=false};
  if(u===a.feeder&&u!==g.player&&g.tank?.alive){
    if(g.tank.thirst>0&&dist(g.tank,u)<=g.tank.r+u.r+18)drink(g.tank);
    return
  }
  if(dist(u,b)<=b.r+u.r+12){
    delete s.carry[u.id];
    s.stacks=Math.min(3,(s.steam>g.t?s.stacks:0)+1);s.steam=g.t+8;s.puff=g.t+1.1;
    if(++a.pour===3){s.nextThirst+=12;khCall(g,'waterStop','三捧满 · 焦渴暂停十二秒')}
    if(u===g.player&&a.assist){a.help=true;delete a.done[a.assist.id]}
    return
  }
  const ally=liveP(g).filter(p=>p!==u&&p.thirst>0&&dist(p,u)<=p.r+u.r+5).sort((x,y)=>y.thirst-x.thirst)[0];
  if(ally){
    delete s.carry[u.id];ev(g,{k:'ydDrink',t:ally.id,n:ally.thirst,x:u.x,y:u.y});ally.thirst=0;if(ally===g.player)s.hard=false
  }
}
function ydWaterDuty(g,b,s,u){
  if(g.yd.gaze||g.yd.scream)return 0;
  const a=s.wave;if(!a||u===g.tank)return 0;
  if(s.carry[u.id]){
    const dest=u===a.feeder&&g.tank?.alive?g.tank:b;
    return ydAim(g,u,dest,dest.r+u.r-1)
  }
  const seat=a.seats[u.id];
  if(seat&&seat.left&&g.t-a.at<20)return ydAim(g,u,seat,20,b);
  return 0
}
khPlan('t_yong',{
  name:'端水',title:'滴水不沾',notes:['离泉一百六十，队友会端水过来','自号停读条，四目转身，十层后治疗变弱','踩泉喝水，站稳一秒二端水，喂人或泼颙'],
  fault:['焦渴或洒水','四目背身，自号停手，高层焦渴及时踩泉'],
  init(g,b,s){
    Object.assign(s,{next:g.t+12,nextThirst:g.t+6,pulse:g.t+1,carry:{},wells:[],seat:g.t});
    for(const u of g.party)u.thirst=0
  },
  tick(g,b,s,dt){
    if(g.t>=s.nextThirst){
      s.nextThirst+=6;let n=0;
      for(const u of liveP(g))n=Math.max(n,++u.thirst);
      ev(g,{k:'ydThirst',n})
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
    for(const w of s.wells){
      if(dist(b,w)<=160||g.t-w.at>=20)w.left=0;
      for(const u of g.party){
        if(!w.left)break;
        if(!u.alive||u.stun>0||s.carry[u.id]||dist(w,u)>46){delete w.hold[u.id];continue}
        if(w.hold[u.id]==null){
          w.hold[u.id]=0;
          if(u.thirst>=2){
            ev(g,{k:'ydDrink',t:u.id,n:u.thirst,x:w.x,y:w.y});
            u.thirst=0;w.left--;if(u===g.player)s.hard=false;
            if(u!==a.feeder&&!(a.help&&u===a.assist))a.done[u.id]=true
          }
        }
        if(w.left&&(w.hold[u.id]+=dt)>=1.2-1e-7){
          w.left--;s.carry[u.id]={until:g.t+12};a.done[u.id]=true
        }
      }
    }
    s.wells=s.wells.filter(w=>w.left>0);
    if(g.t>=s.seat){s.seat=g.t+.33;ydWaterSeats(g,s)}
  },
  task(g,b,s){return g.yd.gaze||g.yd.scream||s.wave},
  duty:ydWaterDuty,
  speed(g,b,s,u){return s.carry[u.id]?.until>g.t?.8:1},
  // 被四目、自号打中的人会洒水。英雄还会加深焦渴，捧水与抬血需要配合。
  damage(g,b,s,u,v,amt,o){
    if(u===b&&v.team===0&&(o?.khN==='四目'||o?.khN==='自号')){
      if(g.heroic)v.thirst=(v.thirst||0)+3;
      if(s.carry[v.id]){delete s.carry[v.id];if(v===g.player)khReviewFault(g,s.id)}
    }
    return v===b&&s.steam>g.t?amt*(1+.1*s.stacks):amt
  },
  heal(g,b,s,u,v,amt){
    if(!g.heroic||!(v.thirst>10))return amt;
    return amt*Math.max(.45,1-.055*(v.thirst-10))
  },
  draw(c,g,b,s,t){
    c.save();
    for(const w of s.wells){
      for(let k=0;k<6;k++){
        const a=k*TAU/6;ydPathInk(c,[ydPolar(w,a,46),ydPolar(w,a+.12,60),ydPolar(w,a-.06,79)],'#4a2d1d8a',2)
      }
      ydDisc(c,w,46,'#9bf6ff','#379fd27d',2);ydDisc(c,w,26+dsin(t*4)*7,'#dcffffac',null,1);
      ydSign(c,w,'泉 · '+w.left,'#bdffff',-27,13)
    }
    ydGuideMarks(c,s.wells,'泉','#a0fbff');
    for(const u of liveP(g))if(s.carry[u.id]){
      const q={x:u.x+18,y:u.y-38};ydDisc(c,q,10,'#bff8ff','#329fe6cc');
      for(let i=0;i<4;i++){const d=(i*.25+t*1.4)%1;ydDisc(c,{x:q.x+dsin(i*7)*6,y:q.y+d*40},3-d*2,'#9bffff','#aeeaff')}
      if(u===g.player)ydSign(c,u,'捧水 '+Math.ceil(s.carry[u.id].until-g.t),'#b4f3ff',-85)
    }
    if(s.steam>g.t)ydSign(c,b,'泼水 ×'+s.stacks,'#b7ffff',-108);
    if(s.puff>g.t)for(let i=0;i<9;i++){
      const d=1-(s.puff-g.t)/1.1,p={x:b.x+dsin(i*3.2+d)*41,y:b.y-90*d-i*4};
      c.globalAlpha=1-d;ydDisc(c,p,10+20*d,'#ffffff48','#fdfdfd80')
    }
    c.restore()
  },
  reset(g,b,s){for(const u of g.party)u.thirst=0}
});

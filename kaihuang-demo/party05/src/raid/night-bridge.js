// 雾门长桥。石像共用生命，各自有仇恨和攻击目标。狼群用存活头数结算嚎叫。
// 走位箭头只提供方向，实际撞击和触网均按每一拍的世界坐标判定。
function bridgeTank(g){
  return g.tanks.find(u=>u!==g.tank&&u.alive)||(g.tank?.alive?g.tank:liveP(g)[0]);
}
function bridgeBack(g){
  return g.heals.find(u=>u.alive)||g.party.find(u=>u.alive&&!isTank(g,u))||liveP(g)[0];
}
function bridgePack(g,n){
  return n.pack.map(id=>g.byId[id]).filter(u=>u?.alive);
}
function bridgeCallPack(g,b,n,count){
  const victim=g.byId[n.wound?.id];
  const prey=victim?.alive?victim:bridgeBack(g);
  if(!prey)return;
  const live=bridgePack(g,n);
  n.pack=live.map(u=>u.id);
  for(let i=0;i<count&&n.pack.length<5;i++){
    const a=datan2(prey.y-b.y,prey.x-b.x)+(i%2?1:-1)*(1.16+i*.13);
    const spot=ntNear(b,prey.x+188*dcos(a),prey.y+188*dsin(a));
    const pup=ntSpawn(g,b,'nt_whelp',spot,{hpK:g.heroic?1.25:1,dmgK:b.pow/lvK(b.lv)*.79});
    pup.threat={};pup.target=prey.id;addThreat(pup,prey,650);
    pup.stun=.65;pup.prio=2;n.pack.push(pup.id);
  }
  g.addsT=g.t;
  ev(g,{k:'adds',by:b.id});
}
function bridgeFall(g,b,n){
  const targets=pickMarks3(g,b,n.stage>1?3:2,'ntFall');
  for(const u of targets)addZone(g,{kind:'circle',s:b.id,n:'崩石',x:u.x,y:u.y,r:61,t:2.2,dmg:b.pow*1370,stun:.45});
}
function bridgeGuide(g,skip){
  return g.player.alive && roleOf(g.player)==='dps' && !khMeleeDps(g.player) && g.player!==skip ? g.player :
    ntBuddy(g,skip)||liveP(g).find(u=>u!==skip);
}
// 双生石像一坦一只。撞完两只叠在一起，群嘲和弹射会把搭档那只也抢过来，这里拦掉。
// 搭档倒了不拦。玩家亲手点的那只不拦，只拦溅到的。
function ntPairKeep(g,u,e){
  const n=g.night;
  if(g.rideQuest?.head)return rhPairKeep(g,u,e);
  if(!n?.twin||!isTank(g,u)||e.id!==n.twin&&e.id!==n.b||g.tanks.filter(v=>v.alive).length<2)return false;
  if(u===g.player&&u.target===e.id)return false;
  return e.id!==(u===g.tank?n.b:n.twin);
}
function bridgePair(g,b,n){
  const q=g.byId[n.twin];
  return n.cast?.stone===q?.id?[q,b]:[b,q];
}
function bridgeFinish(g,b,n,j,ok,reason){
  const stone=j.kind==='stone';
  const [anchor,mover]=stone?bridgePair(g,b,n):[b,b];
  const t=g.t;
  ntDrop(g);
  n.reform=t+5;
  if(anchor)anchor.ntPose='';
  if(mover)mover.ntPose='';
  if(ok){
    n.shell=null;
    const clean=stone&&!j.hit;
    if(stone&&g.heroic)n.cracks=0;
    n.weak=t+(stone?(clean?9:5):7);
    n.weakK=stone?1.44:1.32;
    if(mover){mover.ntPose='down';mover.stun=1.85;mover.swing=null}
    if(stone&&anchor){anchor.ntPose='down';anchor.stun=1.85;anchor.swing=null}
    n.rise=t+1.85;
    if(!stone){
      // 英雄猎索只能压下狼王自己的嚎声。漏杀的幼狼仍会在读秒结束后合嚎。
      if(g.heroic)n.snared=true;
      else n.howl=0;
      for(const w of bridgePack(g,n))w.stun=2.8;
    }
  }else if(stone&&anchor){
    // 连续撞空会加厚石甲。下次撞对就清掉层数，转火仍能抢救本轮。
    if(g.heroic)n.cracks=Math.min(3,(n.cracks||0)+1);
    const k=g.heroic?.029+(n.cracks-1)*.009:.013;
    n.shell={id:anchor.id,hp:Math.round(b.hpMax*k),until:t+(g.heroic?8:11)};
  }else if(!stone){
    if(g.heroic)n.snared=false;
    n.howl=t+4;
    bridgeCallPack(g,b,n,1);
  }
  if(j.parts)NT_PLANS.nt_gargoyle.end(g,b,n,j,ok);
  ntResult(g,ok,reason,stone?'stone':'wolf');
  if(ok&&stone&&b.alive)ntBacklash(g,b,g.heroic?(j.hit?.01:.035):(j.hit?.019:.033));
  if(g.heroic&&stone&&j.late&&b.alive){
    // 引导者刚侧闪过的落脚点被崩石锁定，继续移步即可躲避。不给两圈叠伤。
    const guide=g.byId[j.marks[0]?.by];
    if(guide?.alive){
      const r=98;
      const rock=u=>addZone(g,{kind:'circle',s:b.id,n:'碎岩余震',ntShock:'rock',x:u.x,y:u.y,r,t:1.9,dmg:b.pow*2100});
      rock(guide);
      const other=g.party.find(u=>u.alive&&!isTank(g,u)&&dist(u,guide)>r*2+30);
      if(other)rock(other);
      n.rock=Math.max(n.rock,t+5);
      ntSay(g,ok?'碎岩余震 · 移出红圈再爆发':'躲开余震 · 转火金甲',t+2.3);
    }
  }
}
function bridgeStoneCycle(g,b,n,dt){
  const s=g.byId[n.twin], t=g.t;
  if(!s?.alive)return;
  s.hp=b.hp;
  if(n.shell&&t>=n.shell.until){
    n.shell=null;ntPulse(g,b,g.heroic?.36+.08*(n.cracks-1):.18,'石甲炸裂');
    ntNote(g,false,'石甲炸裂 · 下轮转火护甲');
    if(!n.broken||n.cracks>=2)ntFaultWave(g,'stone');
  }
  // 双坦各守桥的一侧。俯冲结束有五秒重新拉开的时间。
  if(!n.cast&&t>=n.reform&&dist(s,b)<140){
    n.link+=dt;
    if(n.link>=(g.heroic&&n.stage===2?2.5:3)){
      ntPulse(g,b,g.heroic?(n.stage===2?.21:.145):.105,'双翼共鸣');n.link=0;
      if(!n.linkWarn)ntSay(g,'双翼共鸣 · 两坦向两侧拉开',t+3);
      n.linkWarn=true;
    }
  }else{n.link=0;n.linkWarn=false}
  if(t>=n.claw&&!n.cast&&t>=n.rise){
    const target=g.byId[s.target]?.alive?g.byId[s.target]:bridgeTank(g);
    if(target){
      const a=datan2(target.y-s.y,target.x-s.x);
      addZone(g,{kind:'cone',x:s.x,y:s.y,r:184,a,half:.77,t:1.55,dmg:b.pow*1530*b.dmgK,s:s.id,n:'逆翼斩',phys:1});
      s.face=a;s.act='cleave';s.actT=0;
    }
    n.claw=t+9;
  }
  if(t>=n.rock&&!n.cast&&t>=n.rise&&n.next-t>2.75){
    bridgeFall(g,b,n);n.rock=t+(n.stage===1?11:8);
  }
}
function bridgeWolfCycle(g,b,n){
  const t=g.t;
  if(t>=n.maul&&!n.cast){
    const pool=g.party.filter(u=>u.alive&&!isTank(g,u));
    if(pool.length){
      const u=pool[(g.rnd()*pool.length)|0];
      n.wound={id:u.id,start:t,tick:t+1,until:t+8};
      raidHit(g,b,u,.41,'血痕');
      // 血痕在那人脚下有红圈和字，只提醒要抬血的人。
      if(n.hero==='heal')ntSay(g,'血痕 · 抬'+u.name+'到八成',t+8);
    }
    n.maul=Infinity;
  }
  const w=n.wound;
  if(w){
    const u=g.byId[w.id];
    if(u?.alive&&t-w.start>=1.5&&u.hp>=u.hpMax*.8){
      n.wound=null;
    }else if(!u?.alive||t>=w.until){
      n.wound=null;bridgeCallPack(g,b,n,1);
      ntNote(g,false,'血腥引狼 · 拦截后排');
    }else if(t>=w.tick){w.tick++;raidHit(g,b,u,.034,'血痕')}
  }
  if(t>=n.wave){
    bridgeCallPack(g,b,n,n.stage===1?2:3);
    n.wave=Infinity;
    ntSay(g,'狼群扑后排 · 先杀幼狼',t+4);
  }
  if(n.howl && t>=n.howl){
    const alive=bridgePack(g,n).length;
    n.howl=0;
    if(!g.heroic){
      ntPulse(g,b,.135+.063*alive,'群嚎');
      if(alive>=2&&!n.lone)ntFaultWave(g,'wolf');
      ntNote(g,!alive,alive?'群嚎 · '+alive+'只幼狼助阵':'群嚎 · 狼群已散');
      return;
    }
    const pct=(n.snared?0:.32)+alive*.135,bad=(!n.snared||alive>=2)&&!n.lone;
    if(pct){
      // 每多一只幼狼多疼一点，顶值 85%。同时要吃失误震荡的，顶值压到四成五，满血能扛过第一次。
      const k=b.khRaidTune?.[2]||1;
      ntPulse(g,b,Math.min(bad?.33+.03*alive:.85,pct*k)/k,'群嚎');
    }
    if(bad)ntFaultWave(g,'wolf');
    if(pct)ntNote(g,false,alive?'群嚎 · '+alive+'只幼狼助阵':'狼王挣脱 · 群嚎');
    n.snared=false;
  }
}
function bridgeOut(g,b,n,u){
  const tank=u===g.tank, q=tank?b:g.byId[n.twin], other=tank?g.byId[n.twin]:b;
  if(!q?.alive||!other?.alive)return 0;
  if(u!==g.tank&&q.target!==u.id&&!hasBuff(q,'taunt')){
    u.target=q.id;
    castSk(g,u,u.cls==='warrior'?'w_taunt':'pl_taunt');
  }
  if(n.cast||g.t<n.rise||dist(q,other)>190)return 0;
  const a=b.arena,dx=q.x-other.x,dy=q.y-other.y;
  const d=len2(dx,dy), side=tank?-1:1;
  const goal=ntNear(b,a.x+(d>45?dx/d:side)*178,a.y+(d>45?dy/d:0)*178,65);
  return dist(q,other)<145||dist(u,goal)>55?bridgeMove(g,b,n,u,goal,28):0;
}
function bridgeMove(g,b,n,u,to,r){
  const target=NT_BRIDGE.target(g,b,n,u,g.byId[u.target]);
  u.target=target?.id||b.id;
  dutyHold(u);
  return moveTo(u,to.x,to.y,r)?2:1;
}
const NT_BRIDGE={
  start(g,b,n){
    const t=g.t,stone=b.mob==='nt_gargoyle';
    Object.assign(n,{pack:[],next:t+(stone?11:14),maul:t+3,wave:t+6,claw:t+3,rock:t+6,
      link:0,reform:t+5,rise:0,howl:0,shell:null,bridgeTurns:0});
    if(stone){
      const q=ntSpawn(g,b,'nt_twin',ntNear(b,b.x+200,b.y-25));
      // 独立的副坦目标，沿用同一套仇恨及普通近战判定，不新增首领结算。
      q.def={...q.def,noauto:0,ranged:0,dmg:860,iv:2.2,spd:108};
      q.spd=q.def.spd;q.pow=b.pow;
      q.hp=q.hpMax=b.hpMax;q.khFirm=1;n.twin=q.id;
      n.title='双翼分守';
      ntSay(g,isTank(g,g.player)?'分拉双翼 · 背对队友':'避开双翼正面与崩石',t+5);
    }else{
      n.title='血痕';
      ntSay(g,'八成止血 · 小狼先杀',t+3);
    }
  },
  tick(g,b,n,dt){
    const t=g.t;
    if(n.stage===1&&b.hp*2<=b.hpMax){
      n.stage=2;n.title=n.twin?'碎岩风暴':'蚀月围猎';
      if(!n.cast)ntSay(g,n.twin?'崩石加密 · 看清石化方向':'三索围猎 · 小心增援',t+3);
    }
    if(n.rise&&t>=n.rise){
      n.rise=0;b.ntPose='';
      if(n.twin&&g.byId[n.twin])g.byId[n.twin].ntPose='';
    }
    if(n.twin)bridgeStoneCycle(g,b,n,dt);
    else bridgeWolfCycle(g,b,n);
    if(g.state!=='play'||!b.alive)return;
    if(!n.cast&&t>=n.next&&!b.bc){
      n.next=t+(n.twin?(n.stage===1?24:20):(n.stage===1?25:22));
      if(!n.twin&&g.heroic){
        // 后半场血痕延续至追猎，漏抬会在带索时多出一只幼狼。
        n.maul=n.next-(n.stage===1?10:5);n.wave=n.next-(n.stage===1?6:2);
        n.snared=false;n.howl=t+8.75;
      }else if(!n.twin){n.maul=n.next-11;n.wave=n.next-8;n.howl=t+10}
      ntBridgeBegin(g,b,n);
    }
    if(n.cast)ntBridgeTick(g,b,n,n.cast,dt);
  },
  duty(g,b,n,u){
    const j=n.cast,m=j?.marks[0];
    if(m?.by===u.id)return bridgeMove(g,b,n,u,m,9);
    if(n.twin&&isTank(g,u))return bridgeOut(g,b,n,u);
    if(!n.twin&&isTank(g,u)&&u!==g.tank){
      const next=bridgePack(g,n).find(w=>w.target!==u.id&&!isTank(g,g.byId[w.target])&&!hasBuff(w,'taunt'));
      if(next){
        u.target=next.id;
        castSk(g,u,u.cls==='warrior'?'w_taunt':'pl_taunt');
      }
    }
    if(j?.kind==='stone'&&j.locked){
      const dx=u.x-j.origin.x,dy=u.y-j.origin.y;
      const along=dx*j.dx+dy*j.dy,cross=dy*j.dx-dx*j.dy;
      if(along>=j.reach-12&&along<=j.range+12&&Math.abs(cross)<57){
        const d=(cross<0?-92:92)-cross;
        return bridgeMove(g,b,n,u,ntNear(b,u.x-d*j.dy,u.y+d*j.dx,25),8);
      }
    }
    if(j?.kind==='wolf'&&CLS[u.cls]?.auto?.melee&&!bridgePack(g,n).length){
      const last=j.gates.at(-1);
      return bridgeMove(g,b,n,u,last,40);
    }
    return 0;
  },
  target(g,b,n,u,tg){
    const tank=isTank(g,u);
    if(n.twin){
      const q=g.byId[n.twin];
      if(tank)return u===g.tank?b:q;
      if(n.shell)return g.byId[n.shell.id];
      return n.cast?.kind==='stone'?g.byId[n.cast.stone]:b;
    }
    if(tank&&u===g.tank)return b;
    const pack=bridgePack(g,n);
    return pack.length?pack[0]:b;
  },
  damage(g,b,n,src,tg,d,o){
    if(!n.twin||o.ntMirror)return d;
    const twin=tg.id===n.twin;
    // 同一发顺劈不能把共享血量扣两次；转伤保留在原目标的仇恨表。
    if(twin){
      if(!src||src.team!==0||src.target!==tg.id)return 0;
      addThreat(tg,src,d*src.thr*(o.thr||1));
      tg.hitT=.2;
    }else if(src?.target===n.twin)return 0;
    if(n.shell&&tg.id===n.shell.id){
      const shell=n.shell;
      shell.hp-=d;
      if(shell.hp<=0){n.shell=null;ntNote(g,true,'击破石甲 · 恢复攻势')}
      d=Math.max(0,-shell.hp);
    }else if(n.shell)d*=.66;
    if(!twin)return d;
    if(!o.khEcho&&g.t<n.weak)d*=n.weakK;
    if(d>0){
      dealDmg(g,src,b,d,{raw:1,khEcho:1,nocrit:1,ntMirror:1,thr:1e-9});
      tg.hp=b.hp;
    }
    return 0;
  },
  status(g,b,n){
    if(n.twin){
      if(n.shell)return '转火石甲'+(g.heroic?' '+Math.ceil(n.shell.until-g.t)+'秒':'')+' · '+Math.ceil(n.shell.hp);
      if(n.link>0)return '共鸣 · 向两边拉开';
      return n.weak>g.t?'石甲碎裂 · 爆发':'双坦分拉 · 躲正面';
    }
    const w=g.byId[n.wound?.id];
    if(w?.alive)return w.name+' · 血痕 '+Math.round(w.hp/w.hpMax*100)+'%';
    const count=bridgePack(g,n).length;
    if(n.howl)return (n.snared?'残嚎 ':'群嚎 ')+Math.ceil(n.howl-g.t)+'秒 · 幼狼 '+count;
    return n.weak>g.t?'困狼 · 集火狼王':'场上幼狼 '+count+' · 护住后排';
  },
  ground(c,g,n,b){
    const q=g.byId[n.twin];
    if(q&&n.link){
      const x=W2S(b.x,b.y),y=W2S(q.x,q.y);
      c.save();c.beginPath();c.moveTo(...x);c.lineTo(...y);
      c.strokeStyle='#fb7343';c.lineWidth=2+n.link*1.5;c.setLineDash([6,4]);c.stroke();c.restore();
    }
    ntBridgeDraw(c,g,n,n.cast,b);
  },
  top(c,g,n,b){
    const u=g.byId[n.wound?.id||n.shell?.id];
    if(u?.alive){
      const [x,y]=W2S(u.x,u.y),r=clamp((u.r+12)*VIEW.z,15,40);
      c.save();c.lineWidth=3;c.strokeStyle=n.shell?'#ffd76c':'#fb5a6b';
      c.beginPath();c.ellipse(x,y,r,r*KY,0,0,TAU);c.stroke();
      txt(c,n.shell?'破甲':'血痕',x,y+r*KY+13,'700 12px '+FONT,c.strokeStyle,'center',0);c.restore();
    }
    ntBridgeTop(c,g,n,n.cast,b);
  }
};
function ntBridgeBegin(g,b,n) {
  const stone=b.mob==='nt_gargoyle', late=b.hp<=b.hpMax*.5;
  if(stone&&NT_PLANS.nt_gargoyle)return NT_PLANS.nt_gargoyle.begin(g,b,n,late);
  const j=ntJob(g,b,stone?'stone':'wolf',stone?6:late?8:6.8);
  const p=bridgeGuide(g);
  if(!p){ntDrop(g);return}
  j.late=late;
  j.marks.push({x:p.x,y:p.y,r:18,by:p.id});
  if(stone)j.stone=++n.bridgeTurns%2?b.id:n.twin;
  if(stone)ntStoneSet(g,b,n,j,p);
  else ntHuntSet(g,b,n,j,p);
}
function ntBridgeTick(g,b,n,j,dt) {
  const m=j.marks[0];if(!m)return ntDrop(g);
  let p=g.byId[m.by];
  if(!p?.alive){
    delete j.orders[m.by];
    p=bridgeGuide(g);if(!p)return;
    m.by=p.id;
    // 队友需自己赶路；不把阵亡点和替补位置连成一条可触发猎索的线。
    if(j.kind==='wolf'){
      j.last={x:p.x,y:p.y};
      j.until+=1.5;n.until=j.until;
      if(n.howl)n.howl+=1.5;
    }else if(!j.locked){
      j.lockAt+=1.5;j.until+=1.5;n.until=j.lockAt;
    }
  }
  if(j.kind==='stone')ntStoneTick(g,b,n,j,p);
  else ntHuntTick(g,b,n,j,p);
}

function ntStoneSet(g,main,n,j,p){
  const [b,q]=bridgePair(g,main,n),s=n.cycle%2?1:-1;
  if(!q?.alive)return bridgeFinish(g,main,n,j,false,'石翼已离开');
  b.ntPose='stone';q.ntPose='dive';q.act='raise';q.actT=0;
  // 即便主坦把石躯拖到了封场边，也要给身后引线和侧闪留路。
  const base=ntNear(main,b.x,b.y,209);
  const a=datan2(p.y-base.y,p.x-base.x)+s*(1.12+.11*(n.cycle%3));
  const x=dcos(a),y=dsin(a);
  const origin=ntNear(main,base.x-218*x,base.y-218*y,43);
  Object.assign(j,{base,origin,from:{x:q.x,y:q.y},old:{x:b.x,y:b.y},sx:-s*y,sy:s*x});
  j.lockAt=g.t+Math.max(3.55,dist(base,p)/151+1.32)+(j.late?.45:0);
  j.until=j.lockAt+2.25;
  ntSay(g,p!==g.player?'队友引撞 · 躲开冲锋线':j.late?'石躯会横移 · 跟线修正':'引石翼撞本体 · 让线穿过石躯',j.lockAt);
}
function ntStoneTick(g,main,n,j,p){
  const t=g.t,age=t-j.t0,[b,q]=bridgePair(g,main,n),o=j.origin,m=j.marks[0];
  if(!q?.alive)return bridgeFinish(g,main,n,j,false,'石翼已离开');
  if(!j.locked){
    const slide=j.late?clamp((age-1.05)/.85,0,1)*77:0, k=clamp(age/.65,0,1);
    b.x=lerp(j.old.x,j.base.x,k)+j.sx*slide;
    b.y=lerp(j.old.y,j.base.y,k)+j.sy*slide;
    q.x=lerp(j.from.x,o.x,k);q.y=lerp(j.from.y,o.y,k);
    const d=dist(b,o)||1;
    const far=j.parts&&CLS[p.cls]?.auto?.melee?78:125;
    const goal=ntNear(main,b.x+far*(b.x-o.x)/d,b.y+far*(b.y-o.y)/d);
    m.x=goal.x;m.y=goal.y;
    const aim=datan2(p.y-o.y,p.x-o.x);
    q.face=aim;
    j.dx=dcos(aim);j.dy=dsin(aim);
    const dx=b.x-o.x,dy=b.y-o.y;
    j.along=dx*j.dx+dy*j.dy;
    j.cross=dx*j.dy-dy*j.dx;
    const f={cx:main.arena.x,cy:main.arena.y,r:main.arena.r,court:main.arena};
    // 瞄准玩家背后少许距离，刻意贴住石躯正面不能白拿一次破甲。
    const reach=dist(p,o);
    j.range=Math.min(548,reach+64,boxReach(f,o.x,o.y,aim,37));
    j.radius=b.r+q.r*.82;
    j.lined=j.along>0&&reach>=j.along+32&&j.along<=j.range&&Math.abs(j.cross)<=j.radius;
    if(age>.7&&p===g.player)n.goal=j.lined?'已对准 · 等锁线再闪':'绕到石躯背面 · 让线穿过它';
    if(t+1e-6<j.lockAt)return;
    j.anchor={x:b.x,y:b.y};j.swept={};j.locked=true;j.launch=t+1.16;j.reach=0;
    ntSay(g,j.lined?'锁线！横移躲开碎石':'偏离石躯！快闪开',j.launch);
    // 标出就近的一侧，另一侧同样安全。续走比折返回石躯更安全。
    const left=ntNear(main,p.x-j.dy*122,p.y+j.dx*122,30);
    const right=ntNear(main,p.x+j.dy*122,p.y-j.dx*122,30);
    const space=a=>Math.abs((a.x-o.x)*j.dy-(a.y-o.y)*j.dx)+dist(a,b)*.15;
    const side=space(left)>space(right)?left:right;
    m.x=side.x;m.y=side.y;
  }
  b.x=j.anchor.x;b.y=j.anchor.y;
  if(t<j.launch){q.x=o.x;q.y=o.y;return}
  // 石翼实际冲到碰撞面，石屑继续沿锁定方向射出。扫过的区间每拍只判一次。
  const last=j.reach;
  j.reach=Math.min(j.range,(t-j.launch)*620);
  const stop=j.lined?j.along-Math.sqrt(Math.max(0,j.radius*j.radius-j.cross*j.cross)):j.range;
  const travel=Math.min(j.reach,stop);
  q.x=o.x+travel*j.dx;q.y=o.y+travel*j.dy;
  q.moving=+(j.reach<stop);
  if(j.lined&&j.reach>=stop&&!j.crack){
    j.crack=t;
    ev(g,{k:'boom',x:q.x,y:q.y,r:70});
    q.ntPose='down';
  }
  // 其余队友站在红线上同样会被碎屑擦伤，每人每轮只中一次。
  for(const u of g.party){
    if(!u.alive||u===p||j.swept[u.id])continue;
    const dx=u.x-o.x,dy=u.y-o.y,d=dx*j.dx+dy*j.dy;
    if(d>=last-12&&d<=j.reach+12&&Math.abs(dx*j.dy-dy*j.dx)<=47){
      j.swept[u.id]=true;raidHit(g,main,u,.12,'俯冲');
      if(g.state!=='play')return;
    }
  }
  const x=p.x-o.x,y=p.y-o.y,along=x*j.dx+y*j.dy;
  if(!j.hit&&along>=last-20&&along<=j.reach+20&&Math.abs(x*j.dy-y*j.dx)<=47){
    j.hit=true;
    raidHit(g,main,p,j.parts?.12:g.heroic?.48:.28,'俯冲');
    if(p.alive)ydPush(g,q,p,98,.08,.38);
    if(g.state!=='play')return;
  }
  if(j.reach<j.range&&t<j.until)return;
  // 被碎石扫中仍能破甲，代价是击退、掉血和更短的输出时间。
  bridgeFinish(g,main,n,j,j.lined,j.lined?(j.hit?'石甲已破 · 下次横移躲碎石':'双翼相撞 · 石甲崩裂'):'撞空 · 转火金甲目标');
}

// 每轮择一条折线，从玩家处出发；半血后反折第三道索。端点也要在桥面内。
function ntHuntSet(g,b,n,j,p){
  b.ntPose='dive';
  const count=j.late?3:2;
  j.snarePct=g.heroic?(n.hero==='dps'?1.8:2.6):1.4;
  let best=-Infinity;
  for(let h=0;h<24;h++)for(const s of [1,-1]){
    let start={x:p.x,y:p.y},score=0;
    const gates=[];
    for(let i=0;i<count;i++){
      const a=h*TAU/24+s*(i%2?1.43:0);
      const dx=dcos(a),dy=dsin(a),len=i===0?138:174;
      const m={x:start.x+dx*len,y:start.y+dy*len,dx,dy};
      gates.push(m);
      const d=dist(m,b.arena);
      score-=Math.max(0,d-b.arena.r+105)*20+d*.12;
      if(!ntRoomHas(b.arena,m.x,m.y,70))score-=10000;
      // 追猎首步不可让狼挡住玩家。
      if(!i){
        const along=(b.x-p.x)*dx+(b.y-p.y)*dy;
        if(along>0&&along<185&&Math.abs((b.x-p.x)*dy-(b.y-p.y)*dx)<60)score-=650;
        score+=Math.min(200,dist(b,m))*.4;
      }
      start=m;
    }
    const exit={x:start.x+start.dx*92,y:start.y+start.dy*92};
    score-=Math.max(0,dist(exit,b.arena)-b.arena.r+40)*16;
    if(!ntRoomHas(b.arena,exit.x,exit.y,34))score-=5000;
    // 中央起跑时也轮换折向，避免连续几轮同一线路。
    score+=s*(n.cycle%2?1:-1)*18+28*dsin(h*TAU/24+n.cycle*2);
    if(score>best){best=score;j.gates=gates;j.exit=exit}
  }
  j.i=0;j.sprung=0;j.bites=0;j.from={x:b.x,y:b.y};
  j.last={x:p.x,y:p.y};j.trail=[];j.delay=1.38;
  ntHuntGuide(g,j);
}
function ntHuntGuide(g,j){
  const n0=g.night;
  const gate=j.gates[j.i],m=j.marks[0];
  if(gate){
    // 路标在索后，避免 AI 到索前就停下。
    m.x=gate.x+gate.dx*25;m.y=gate.y+gate.dy*25;
    // 金索上有序号，第几道不用念。
    ntSay(g,m.by!==g.player.id?'队友带索 · 掩护后排':'按序号穿过金索 · 别回头',j.until);
  }else{
    m.x=j.exit.x;m.y=j.exit.y;
    n0.goal='';n0.until=j.until;
  }
}
function ntHuntTick(g,b,n,j,p){
  const t=g.t,s=j.last,m=j.gates[j.i];
  const pos={x:p.x,y:p.y,t};
  if(m){
    const a=(s.x-m.x)*m.dx+(s.y-m.y)*m.dy;
    const z=(p.x-m.x)*m.dx+(p.y-m.y)*m.dy;
    // 必须穿过两根灯桩之间的有限线段。跑过头可回穿，瞬移越索无效。
    if(a*z<=0&&a!==z&&dist(p,s)<85){
      const f=a/(a-z);
      const x=lerp(s.x,p.x,f)-m.x,y=lerp(s.y,p.y,f)-m.y;
      if(Math.abs(x*m.dy-y*m.dx)<=63){
        m.armed=t;pos.trigger=m;
        j.i++;ntHuntGuide(g,j);

      }
    }
    // 从灯桩外绕过时，向反面引导补穿同一条索，不能再把人指向同侧。
    if(!m.armed){
      const side=z>0?-25:25;
      j.marks[0].x=m.x+m.dx*side;j.marks[0].y=m.y+m.dy*side;
    }
  }
  j.last=pos;j.trail.push(pos);
  // 延时重走每一拍足迹，触网和扑咬也使用狼王真身坐标。
  const age=t-j.t0,trail=j.trail;
  let dest=trail[0];
  if(age<j.delay){
    const k=age/j.delay;
    dest={x:lerp(j.from.x,dest.x,k),y:lerp(j.from.y,dest.y,k)};
  }else{
    while(trail.length>1&&trail[1].t<=t-j.delay+1e-6)trail.shift();
    dest=trail[0];
  }
  const d=dist(dest,b);
  if(d>.1){
    b.face=datan2(dest.y-b.y,dest.x-b.x);
    b.walk+=d*.11;b.moving=1;
  }
  const spot=ntNear(b,dest.x,dest.y,b.r);
  b.x=spot.x;b.y=spot.y;
  if(dest.trigger&&!dest.trigger.sprung){
    dest.trigger.sprung=t;j.sprung++;
    ev(g,{k:'trap',x:b.x,y:b.y});
    // 只在狼身踏过时反伤一次；按血量上限结算，不吃暴击、易伤及爆发倍率。
    ntBacklash(g,b,j.snarePct/100);
    if(!b.alive||g.state!=='play')return;
    if(j.sprung===j.gates.length){
      j.marks[0].x=b.x;j.marks[0].y=b.y;
      return bridgeFinish(g,b,n,j,true,'狼王入网 · 倒地易伤');
    }
  }
  if(age>=j.delay&&dist(p,b)<59&&t>=(j.nextBite||0)){
    b.act='atk';b.actT=0;j.bites++;j.nextBite=t+1.7;
    raidHit(g,b,p,g.heroic?.33:.22,'追扑');
    if(g.state!=='play')return;
    if(j.bites===2)return bridgeFinish(g,b,n,j,false,'两次被扑 · 狼群赶到');
    ntSay(g,'被扑！拉开距离再穿索',j.until);
  }
  if(t>=j.until-1e-6)return bridgeFinish(g,b,n,j,false,'猎索未合 · 幼狼扑向后排');
}

// 预警线与猎索在演员脚下；箭头与序号在演员上层，窄屏也能向画外目标跑。
function ntBridgeDraw(c,g,n,j,b){
  if(!j?.marks[0])return;
  const z=VIEW.z,t=g.t;
  c.save();c.lineJoin='round';c.lineCap='round';
  if(j.kind==='stone'){
    if(j.dx==null){c.restore();return}
    const [x,y]=W2S(j.origin.x,j.origin.y);
    c.translate(x,y);c.scale(z,z*KY);c.rotate(Math.atan2(j.dy,j.dx));
    const l=j.range,k=j.locked?'#ff9875':j.lined?'#8af7cd':'#ffcb79';
    c.fillStyle=j.locked?'#fc422446':j.lined?'#4cdbc72c':'#ffc86d24';
    c.fillRect(0,-47,l,94);
    if(j.reach){c.fillStyle='#ffb55b57';c.fillRect(Math.max(0,j.reach-84),-44,Math.min(84,j.reach),88)}
    c.beginPath();
    for(const s of [-47,47]){c.moveTo(0,s);c.lineTo(l,s)}
    c.strokeStyle='#2c1919de';c.lineWidth=6;c.stroke();
    c.lineWidth=3;c.strokeStyle=k;c.stroke();
    if(!j.locked)c.setLineDash([13,10]);
    c.beginPath();c.moveTo(0,0);c.lineTo(l,0);
    c.lineWidth=3;c.stroke();c.setLineDash([]);
    if(!FX.low){
      for(let h=(t*95)%72;h<l;h+=72){
        c.beginPath();c.moveTo(h-14,-17);c.lineTo(h,0);c.lineTo(h-14,17);
        c.lineWidth=5;c.strokeStyle='#352324bf';c.stroke();
        c.lineWidth=3;c.strokeStyle=k;c.stroke();
      }
    }
    if(j.crack){
      const f=clamp((g.t-j.crack)*2.5,0,1);
      for(let i=0;i<(FX.low?5:13);i++){
        const h=j.along+f*(90+(i*57)%205),v=(i%2?1:-1)*f*((i*13)%44);
        c.beginPath();c.moveTo(h,v);c.lineTo(h-22,v-3);c.lineTo(h-15,v+5);c.closePath();
        c.fillStyle=i%2?'#fff3b7':'#c78d66';c.fill();
      }
    }
  }else if(j.kind==='wolf'){
    const trail=j.trail;
    if(trail.length){
      c.beginPath();
      for(const pt of trail){const [x,y]=W2S(pt.x,pt.y);c.lineTo(x,y)}
      c.strokeStyle='#361a24b8';c.lineWidth=5;c.stroke();
      c.setLineDash([4,6]);c.strokeStyle='#ffa298';c.lineWidth=2;c.stroke();c.setLineDash([]);
      if(!FX.low)for(let i=1;i<trail.length;i+=7){
        const a=trail[i],u=trail[i-1];if(dist(a,u)<1)continue;
        const [x,y]=W2S(a.x,a.y);
        c.save();c.translate(x,y);c.rotate(Math.atan2((a.y-u.y)*KY,a.x-u.x));
        c.translate(0,(i%2?1:-1)*5);c.fillStyle='#ffe1c5';
        c.beginPath();c.arc(0,0,2.2,0,TAU);c.fill();
        for(let h=-1;h<=1;h++){c.beginPath();c.arc(4-Math.abs(h),h*2.8,1.15,0,TAU);c.fill()}
        c.restore();
      }
    }
    for(const [i,d] of j.gates.entries()){
      const [x,y]=W2S(d.x,d.y);
      const on=i===j.i,col=d.sprung?'#afe49e':d.armed?'#83e2e3':on?'#ffd670':'#958ca5';
      c.save();c.translate(x,y);c.scale(z,z*KY);c.rotate(Math.atan2(d.dy,d.dx));
      c.beginPath();
      for(const dx of [-5,5]){
        c.moveTo(dx,-63);c.quadraticCurveTo(dx+(d.armed?12:0),0,dx,63);
      }
      c.strokeStyle='#171520';c.lineWidth=6;c.stroke();c.strokeStyle=col;c.lineWidth=3;c.stroke();
      if(!d.sprung&&!FX.low){
        c.beginPath();c.moveTo(-5,-60);
        for(let h=0;h<=12;h++)c.lineTo((h%2?1:-1)*5,10*h-60);
        c.lineWidth=1.7;c.stroke();
      }
      if(on){
        c.beginPath();c.moveTo(-14,-14);c.lineTo(1,0);c.lineTo(-14,14);
        c.lineWidth=8;c.strokeStyle='#261e25';c.stroke();c.lineWidth=5;c.strokeStyle='#fff0ac';c.stroke();
      }
      c.restore();
      for(const s of [-63,63]){
        const [X,Y]=W2S(d.x-d.dy*s,d.y+d.dx*s);
        c.save();c.translate(X,Y);const scale=clamp(z,.56,1.05);c.scale(scale,scale);
        c.fillStyle='#504861';c.strokeStyle='#171521';c.lineWidth=2;
        c.beginPath();c.moveTo(-9,1);c.lineTo(-5,-7);c.lineTo(-5,-18);
        c.lineTo(-9,-24);c.lineTo(0,-35);c.lineTo(9,-24);
        c.lineTo(5,-18);c.lineTo(5,-7);c.lineTo(9,1);c.closePath();c.fill();c.stroke();
        c.fillStyle=col;
        c.beginPath();c.moveTo(-6,-24);c.lineTo(0,-31);c.lineTo(6,-24);c.lineTo(0,-16);c.closePath();c.fill();
        c.fillRect(-6,-8,12,2);
        c.restore();
      }
    }
  }
  c.restore();
}
function ntBridgeTop(c,g,n,j,b){
  const m=j?.marks[0];if(!m)return;
  const p=g.byId[m.by];if(!p?.alive)return;
  const [x,y]=W2S(p.x,p.y),[tx,ty]=W2S(m.x,m.y);
  c.save();c.lineJoin='round';c.lineCap='round';
  if(j.kind==='wolf'){
    for(const [i,d] of j.gates.entries()){
      if(d.sprung)continue;
      const [gx,gy]=W2S(d.x,d.y),on=i===j.i;
      const col=d.armed?'#8ee3e9':on?'#ffe18b':'#c0bacc';
      if(on){
        // 透过狼身和队伍仍能看清当前猎索两端与需要穿越的线段。
        const a=W2S(d.x+63*d.dy,d.y-63*d.dx),b=W2S(d.x-63*d.dy,d.y+63*d.dx);
        c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
        c.strokeStyle='#211a24bd';c.lineWidth=4;c.stroke();
        c.strokeStyle=col;c.lineWidth=1.6;c.stroke();
        c.beginPath();
        for(const [xx,yy] of [a,b]){c.moveTo(xx+3,yy);c.arc(xx,yy,3,0,TAU)}
        c.fillStyle=col;c.fill();
      }
      c.beginPath();c.arc(gx,gy-17,on?10:8,0,TAU);
      c.fillStyle='#1c1625';c.fill();c.lineWidth=1.7;c.strokeStyle=col;c.stroke();
      if(d.armed){
        c.beginPath();c.moveTo(gx-4,gy-17);c.lineTo(gx-1,gy-14);c.lineTo(gx+4,gy-20);
        c.lineWidth=2;c.stroke();
      }else txt(c,String(i+1),gx,gy-13,'700 12px '+FONTN,col,'center',0);
    }
  }
  const ready=j.kind==='stone'&&!j.locked&&j.lined;
  const col=j.locked?'#ffab8b':ready?'#9bffc8':'#ffe595';
  if(j.kind==='stone'&&j.dx!=null){
    const [bx,by]=W2S(g.byId[j.stone].x,g.byId[j.stone].y);
    const r=clamp(54*VIEW.z,21,51);
    c.beginPath();
    for(let i=0;i<4;i++){
      const a=i*PI/2+.18;
      c.moveTo(bx+r*Math.cos(a),by+r*KY*Math.sin(a));
      c.ellipse(bx,by,r,r*KY,0,a,(i+1)*PI/2-.18);
    }
    // 画出缺口准星，锁定时与地面的红线同色。
    c.strokeStyle='#19181e';c.lineWidth=4;c.stroke();c.strokeStyle=col;c.lineWidth=2;c.stroke();
  }
  if(!ready&&dist(p,m)>m.r){
    const d=Math.hypot(tx-x,ty-y);
    c.translate(x,y);c.rotate(Math.atan2(ty-y,tx-x));
    c.translate(Math.min(d,32+2*Math.sin(g.t*8)),0);
    for(let i=0;i<(d>80?2:1);i++){
      c.beginPath();c.moveTo(-5,-7);c.lineTo(5,0);c.lineTo(-5,7);c.lineTo(-2,0);c.closePath();
      c.fillStyle=col;c.fill();c.strokeStyle='#271c1a';c.lineWidth=1.6;c.stroke();
      c.translate(10,0);
    }
  }
  c.restore();
}

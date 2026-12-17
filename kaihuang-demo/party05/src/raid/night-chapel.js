/* 失声大教堂 · 路径、碰撞、祷词均由战斗帧判定。所有绘制仅取场中坐标。 */
const NT_CHAPEL=(()=>{
  function start(g,b,n){
    n.horse=b.mob==='nt_rider';
    n.title=n.horse?'铁骑围猎':'安魂咏叹';
    n.head=0;n.next=g.t+(n.horse?7:6);
    n.sisters=[];n.hush=[];n.sweep=0;
    n.blow=g.t+4.5;
    ntSay(g,n.horse?'避开幽骑 · 引冲锋撞金柱':'断祷词，杀修女留静音区',n.next);
  }
  function tick(g,b,n,dt){
    if(n.stage===1&&b.hp<=b.hpMax*.5){
      n.stage=2;n.title=n.horse?'交叉骑阵':'双重合唱';
      if(g.heroic)ntNote(g,true,n.horse?'交叉骑阵 · 落马后幽骑折返':'双修女 · 合唱中途跟青圈走');
      else ntNote(g,true,n.horse?'两路幽骑 · 留神纵向冲锋':'双修女入场 · 末段多一轮回响');
    }
    if(n.horse)rider(g,b,n,dt);else siren(g,b,n);
  }
  function target(g,b,n,u,tg){
    if(n.head&&roleOf(u)==='dps')return g.byId[n.head];
    if(!n.horse && u!==g.tank){
      const s=n.sisters.find(q=>g.byId[q.id]?.alive);
      if(s)return g.byId[s.id];
    }
    return b;
  }
  function damage(g,b,n,src,tg,d,o){
    if(!n.head)return d;
    if(tg.id===n.head){
      // 仅主目标伤害传回，避免一次群攻重复命中本体和头颅。
      if(src?.team===0&&src.target===tg.id&&!o.ntMirror)
        dealDmg(g,src,b,d*2.4,{raw:1,nocrit:1,khEcho:1,ntMirror:1});
      return 0;
    }
    return tg===b&&!o.khEcho?Math.round(d*.26):d;
  }
  function walk(u,m,r){
    dutyHold(u);u.mx=u.my=0;
    return moveTo(u,m.x,m.y,r)?2:1;
  }
  function duty(g,b,n,u){
    const j=n.cast;
    if(!j)return 0;
    const tg=target(g,b,n,u);
    if(tg?.alive)u.target=tg.id;
    if(!n.horse){
      if(!n.hush.length||g.t<j.first-3)return 0;
      const m=n.hush.reduce((a,h)=>dist(u,a)<dist(u,h)?a:h);
      if(dist(u,m)<m.r*.78)return dutyStand(g,u);
      return walk(u,m,m.r*.6);
    }
    if(j.wave){
      const q=j.wave;
      // 骑阵已从身前掠过就可以回头打，近战不用在场边等整条骑阵跑完。
      if(q.back&&(q.pos-u[q.lane])*q.dir>40)return 0;
      if(Math.abs(u[q.cross]-q.track)<q.radius+26)return walk(u,ntCavalryExit(b,u,q),9);
      return dutyStand(g,u);
    }
    if(!j.lock&&u.id===j.by)return walk(u,j.behind,10);
    if(!j.lock)return 0;
    if(inZone(j.path,u.x,u.y,18)){
      const normal={x:-dsin(j.path.a),y:dcos(j.path.a)};
      const dot=normal.x*(u.x-j.path.x)+normal.y*(u.y-j.path.y);
      let dest;
      for(const sign of dot>=0?[1,-1]:[-1,1]){
        dest=ntNear(b,u.x+sign*normal.x*105,u.y+sign*normal.y*105,32);
        if(!inZone(j.path,dest.x,dest.y,30))break;
      }
      return walk(u,dest,8);
    }
    return dutyStand(g,u);
  }
  /* 骑阵横扫时，骑士仍在和坦克近战；穿过同一骑阵只受一次践踏。 */
  function cavalry(g,b,n,j){
    const a=b.arena,p=g.player.alive?g.player:g.tank;
    const lane=(n.sweep++%2)?'y':'x',cross=lane==='x'?'y':'x',dir=n.sweep%4<2?1:-1;
    const q=j.wave={lane,cross,dir,track:p[cross],start:g.t,ride:g.t+1.65,end:g.t+3.05,hit:{},radius:58};
    if(n.head)q.back=true;
    q.from=a[lane]-dir*(a.r+55);q.to=a[lane]+dir*(a.r+55);q.pos=q.from;
    ntSay(g,(q.back?'折返':'幽骑')+(lane==='x'?'横冲 · 上下避让':'纵冲 · 左右避让'),q.end);
  }
  function rider(g,b,n,dt){
    const j=n.cast;
    if(n.head){
      const h=g.byId[n.head];
      if(h?.alive)h.hp=b.hp;
      if(g.t>=n.wake){
        if(j?.wave)ntDrop(g);
        ntDismiss(g,n.head);n.head=0;b.ntPose='';n.goal='';n.until=0;
        n.blow=g.t+2;
        return;
      }
      // 沿用骑阵的整条红道，瞄准开始时玩家站位，落马八秒不会因走位而延长。
      if(!j){
        if(n.returnAt&&g.t>=n.returnAt){
          n.returnAt=0;
          cavalry(g,b,n,ntJob(g,b,'horse',3.05));
        }
        return;
      }
    }
    if(!j){
      if(g.t>=n.next){
        const a=ntJob(g,b,'horse',17);
        a.waves=n.stage;a.tries=0;
        cavalry(g,b,n,a);n.next=g.t+(n.stage===2?24:25);
      }else if(g.t>=n.blow&&!b.bc){
        const tank=g.byId[b.target];
        if(tank?.alive){
          raidHit(g,b,tank,n.stage===2?.22:.17);
          if(tank.alive&&tank.hp<tank.hpMax*.5){
            ntNote(g,false,'斩落伤者 · 抬稳当前坦克');
            addZone(g,{s:b.id,kind:'circle',x:tank.x,y:tank.y,r:79,t:1.9,n:'追斩',dmg:1220*b.pow});
          }
        }
        n.blow=g.t+10;
      }
      return;
    }
    const q=j.wave;
    if(q){
      if(g.t<q.ride)return;
      const prev=q.pos;
      q.pos=lerp(q.from,q.to,clamp((g.t-q.ride)/(q.end-q.ride),0,1));
      for(const u of liveP(g)){
        if(q.hit[u.id]||Math.abs(u[q.cross]-q.track)>q.radius||
           u[q.lane]<Math.min(prev,q.pos)-24||u[q.lane]>Math.max(prev,q.pos)+24)continue;
        q.hit[u.id]=true;
        if(q.back){
          cancelCast(g,u);
          if(u===g.player)ntFaultWave(g,'returnRide');
        }
        raidHit(g,b,u,q.back?.36:.17);
        if(g.state!=='play')return;
      }
      if(g.t>=q.end){
        if(q.back){
          ntDrop(g);
          ntSay(g,'继续转火头颅',n.wake);
          return;
        }
        j.wave=null;
        if(--j.waves>0)cavalry(g,b,n,j);
      }
      return;
    }
    if(!j.pillar){
      if(!b.bc)aim(g,b,n,j);
      return;
    }
    if(!j.lock){
      const p=g.byId[j.by];
      if(!p?.alive){aim(g,b,n,j);return}
      const a=datan2(p.y-b.y,p.x-b.x);
      const diff=angDiff(a,datan2(j.pillar.y-b.y,j.pillar.x-b.x));
      j.lined=dist(b,p)>dist(b,j.pillar)+12&&Math.abs(dsin(diff))*dist(b,j.pillar)<=45&&dcos(diff)>0;
      b.face=a;
      j.path={kind:'line',x:b.x,y:b.y,a,w:88,len:j.lined?dist(b,j.pillar):Math.min(550,dist(p,b)+75)};
      if(g.t<j.at)return;
      j.lock=true;j.launch=g.t+1.25;j.finish=j.launch+.44;
      const end=ntNear(b,b.x+dcos(a)*j.path.len,b.y+dsin(a)*j.path.len,42);
      j.path.len=dist(b,end);j.end=end;j.hit={};
      ntSay(g,j.lined?'冲锋已锁 · 横移避让':'撞偏了 · 避开冲锋',j.launch);
      return;
    }
    if(g.t<j.launch)return;
    const k=clamp((g.t-j.launch)/.44,0,1),path=j.path;
    const travel={...path,x:b.x,y:b.y,len:Math.max(0,path.len*k-dist(path,b))};
    b.x=lerp(path.x,j.end.x,k);b.y=lerp(path.y,j.end.y,k);b.ntPose='dive';
    for(const u of liveP(g))if(!j.hit[u.id]&&inZone(travel,u.x,u.y,4)){
      j.hit[u.id]=1;raidHit(g,b,u,isTank(g,u)?.13:.29);
      if(g.state!=='play')return;
    }
    if(k<1)return;
    b.bc=null;b.ntPose='';
    if(j.lined){
      ntDrop(g);
      const h=ntSpawn(g,b,'nt_head',ntNear(b,b.x+dsin(path.a)*93,b.y-dcos(path.a)*93,30));
      h.hp=h.hpMax=b.hpMax;
      n.head=h.id;n.wake=g.t+8;b.ntPose='down';b.stun=8;
      if(g.heroic&&n.stage===2)n.returnAt=g.t+1.8;
      ntMark(g,'head',h,37,'转火',8);
      ntResult(g,true,'撞柱落马 · 攻击头颅','horse');
      n.goal=n.returnAt?'转火头颅 · 提防折返':'转火头颅 · 伤害 ×2.4';n.until=n.wake;
      if(g.heroic)ntBacklash(g,b,j.tries===1?.045:.024);
    }else if(j.tries===1){
      ntPulse(g,b,.095);
      if(g.state==='play')aim(g,b,n,j);
    }else{
      ntDrop(g);ntHazard(g,b,b,75,'幽火',11);ntPulse(g,b,g.heroic&&n.stage===2?.34:.16);
      ntResult(g,false,'冲锋未挡 · 避开幽火','horse');
    }
  }
  function aim(g,b,n,j){
    let p=g.player.alive?g.player:ntBuddy(g)||liveP(g)[0];
    if(!p)return;
    j.by=p.id;j.tries++;j.path=null;j.lock=false;j.lined=false;
    let score=Infinity;
    // 英雄首轮排除点名者正前方的柱位。回马允许就近补救，路远时仍按跑速补足预警。
    const turn=g.heroic&&j.tries===1,reach=turn?dist(p,b):0;
    // 选玩家可及、后方有余量的柱位；正对柱仍必须越过柱心才算成功。
    for(let i=0;i<16;i++){
      const ang=i*TAU/16,dx=dcos(ang),dy=dsin(ang);
      if(turn&&(p.x-b.x)*dx+(p.y-b.y)*dy>reach*.82)continue;
      const behind={x:b.x+245*dx,y:b.y+245*dy};
      if(dist(behind,b.arena)>b.arena.r-42)continue;
      const v=dist(p,behind)+((i+n.cycle)%5)*18;
      if(v>=score)continue;
      score=v;j.behind=behind;j.pillar={x:b.x+155*dx,y:b.y+155*dy};
    }
    j.at=g.t+Math.max(j.tries>1?3:3.65,dist(p,j.behind)/Math.max(120,p.spd)+1.1);
    j.until=j.at+1.69;
    // 冲锋蓄力是可见的瞄准读条，其余队员可以持续攻击、治疗。
    b.swing=null;b.bc={id:'ntRide',n:'夺首冲锋',dur:j.until-g.t+.15,t:0,intr:0,hard:1};
    b.act='charge';b.actT=0;
    ntSay(g,(j.tries>1?'回马 · ':'')+(p===g.player?'拉到金柱背后':'让开冲锋线'),j.at);
  }
function ntCavalryExit(b,u,q){
  const prefer=u[q.cross]>=q.track?1:-1;
  let best;
  for(const side of [prefer,-prefer]){
    const v={x:u.x,y:u.y};
    v[q.cross]=q.track+side*(q.radius+60);
    const m=ntNear(b,v.x,v.y,38);
    if(Math.abs(m[q.cross]-q.track)>=q.radius+28)return m;
    best=m;
  }
  return best;
}
function ntCavalryDraw(c,g,q){
  const xAxis=q.lane==='x',z=VIEW.z,waiting=g.t<q.ride;
  const pt=(along,side)=>xAxis?W2S(along,q.track+side):W2S(q.track+side,along);
  const [x,y]=pt(q.from,0),[ex,ey]=pt(q.to,0);
  const span=Math.hypot(ex-x,ey-y),w=q.radius*z*(xAxis?KY:1);
  const frac=clamp((g.t-q.start)/(q.ride-q.start),0,1);
  c.save();c.translate(x,y);c.rotate(Math.atan2(ey-y,ex-x));
  // 交错箭头标明实际推进方向。双边高亮条由外向内收窄。
  c.fillStyle='rgba(183,37,52,.31)';c.fillRect(0,-w,span,2*w);
  for(const s of [-1,1]){
    c.fillStyle='#ffab81';c.fillRect(0,s*w-1,span,2);
    c.fillStyle='rgba(255,106,73,.30)';c.fillRect(0,s*w*(1-frac),span,s*w*frac);
  }
  c.strokeStyle='#ffd2aa';c.lineWidth=2;c.globalAlpha=.87;
  for(let i=(g.t*58)%62;i<span-9;i+=62){
    c.beginPath();c.moveTo(i,-7);c.lineTo(i+9,0);c.lineTo(i,7);c.stroke();
  }
  if(!waiting){
    const at=span*(q.pos-q.from)/(q.to-q.from);
    c.fillStyle='rgba(104,246,239,.3)';c.fillRect(at-68,-w,68,w*2);
    c.fillStyle='#eaffea';c.fillRect(at-1.5,-w,3,w*2);
  }
  c.restore();
  if(waiting)return;
  for(const row of [-1,1]){
    const [hx,hy]=pt(q.pos,q.radius*.52*row);
    c.save();c.globalAlpha=.80;
    ntDrawMonster(c,hx,hy,'nt_rider',{t:g.t+.23*row,s:.32*z,dir:xAxis?q.dir:row,mv:1});
    c.restore();
  }
}
  function sheltered(n,u){
    return n.hush.some(m=>dist(u,m)<=m.r);
  }
  // 双重合唱的前两次伤害在原地结算。第二次之后青圈横移，第三次到达箭头终点。
  // 只移动已存在的圈，晚杀的修女仍可就地补圈。画面、静音与寻路共用坐标。
  function glide(g,b,j,h){
    if(!j.duet||g.t>j.first+1.55)return;
    const dx=h.x>b.arena.x?-1:1;
    h.from=h.x;
    h.to=h.x+dx*182;
    const span=Math.sqrt(Math.max(0,(b.arena.r-40)**2-(h.y-b.arena.y)**2));
    h.to=clamp(h.to,b.arena.x-span,b.arena.x+span);
  }
  function siren(g,b,n){
    const j=n.cast;
    if(!j){
      if(g.t<n.next)return;
      const song=ntJob(g,b,'note',9+(n.stage+1)*1.55);
      if(g.heroic&&n.stage===2)song.duet=true;
      song.left=n.stage+2;song.first=song.beat=g.t+9;
      song.verses=0;song.cover=0;song.singers=n.stage;
      for(let i=0;i<n.stage;i++){
        const p=ntNear(b,b.x+(i?1:-1)*160,b.y+55);
        const s=ntSpawn(g,b,'nt_choir',p,{hpK:2});
        // 向仇恨目标靠拢。首个静音区也是副坦克处理第二只修女的位置。
        s.def={...s.def,ranged:55};
        s.abil=[{a:{...s.abil[0].a,cast:2.7,cd:99},t:.55+i*3.6}];
        n.sisters.push({id:s.id,x:p.x,y:p.y});
      }
      n.next=g.t+23;
      ntSay(g,'断祷词 · 集火修女留下青圈',song.first);
      return;
    }
    for(const q of n.sisters){
      if(q.dead)continue;
      const s=g.byId[q.id];
      if(s){q.x=s.x;q.y=s.y}
      if(q.cast&&s?.bc!==q.cast){
        if(q.cast.t>=q.cast.dur){
          j.verses++;ntNote(g,false,'漏断祷词 · 合唱增强');
        }
        q.cast=null;
      }
      if(!s?.alive){
        q.dead=true;
        const h={x:q.x,y:q.y,r:115};
        glide(g,b,j,h);
        n.hush.push(h);
        ntSay(g,h.to!=null?'进青圈 · 两次后跟圈走':'进青圈避合唱 · 抬血过半',j.beat);
      }
    }
    for(const h of n.hush)if(h.to!=null)
      h.x=lerp(h.from,h.to,clamp((g.t-j.first-1.55)/1.55,0,1));
    j.singers=0;
    for(const q of n.sisters){
      if(q.dead)continue;
      const s=g.byId[q.id];
      if(sheltered(n,s)){
        if(s.bc?.intr){s.bc=null;s.act='';q.cast=null}
        if(s.abil[0])s.abil[0].t=Math.max(.25,s.abil[0].t);
      }else{
        j.singers++;
        if(s.bc?.intr)q.cast=s.bc;
      }
    }
    if(g.t<j.beat)return;
    for(const u of liveP(g)){
      const safe=sheltered(n,u),low=!safe&&u.hp<u.hpMax*.5;
      if(u===g.player&&safe)j.cover++;
      if(low){
        u.ntMuteUntil=g.t+1.05;
        cancelCast(g,u);
      }
      const echo=j.duet&&j.left<=2&&!safe?.13:0;
      raidHit(g,b,u,(.107+.038*j.singers+.029*j.verses)*(safe?.32:1)+(low?.05:0)+echo);
      if(g.state!=='play')return;
    }
    if(--j.left){
      j.beat+=1.55;n.until=j.beat;
      n.goal=!n.hush.length?'集火修女 · 交团减':j.duet&&j.left>=2?'跟紧青圈 · 躲回响':'青圈减伤 · 抬血过半';
      return;
    }
    const win=!j.singers&&((!g.heroic&&!g.player.alive)||j.cover>=(j.duet?3:2));
    if(win&&!j.verses){n.weak=g.t+5;n.weakK=1.2}
    for(const q of n.sisters)ntDismiss(g,q.id);
    n.hush=[];n.sisters=[];ntDrop(g);
    ntResult(g,win,win?'合唱平息':j.singers?'修女仍在合唱':'合唱时进入青圈','note');
    if(win&&g.heroic)ntBacklash(g,b,(j.duet?.0425:.0525)-.005*j.verses);
  }
  function ground(c,g,n,b,t){
    const j=n.cast;
    if(!j)return;
    if(j.wave)return ntCavalryDraw(c,g,j.wave);
    c.save();
    const z=VIEW.z;
    function ring(pos,r,col,fill){
      const [x,y]=W2S(pos.x,pos.y);
      c.beginPath();c.ellipse(x,y,r*z,r*z*KY,0,0,TAU);
      if(fill){c.fillStyle=fill;c.fill()}
      c.lineWidth=2;c.strokeStyle=col;c.stroke();
    }
    if(n.horse&&j.pillar){
      const col=j.lined?'#ffdb79':'#ff7456',path=j.path;
      if(path){
        c.beginPath();
        for(const [d,k] of [[0,-44],[path.len,-44],[path.len,44],[0,44]]){
          const [x,y]=W2S(path.x+dcos(path.a)*d-dsin(path.a)*k,path.y+dsin(path.a)*d+dcos(path.a)*k);
          if(!d&&k<0)c.moveTo(x,y);else c.lineTo(x,y);
        }
        c.closePath();c.lineWidth=2;c.strokeStyle=col;c.fillStyle=col+(j.lock?'94':'4c');c.fill();c.stroke();
      }
      if(!j.lock)ring(j.behind,26,'#ffed94','#fbbc2445');
      ring(j.pillar,41,'#ffda6b','#a35d31b0');
      const [x,y]=W2S(j.pillar.x,j.pillar.y);
      c.translate(x,y);c.scale(z,z);
      for(const side of [-1,1]){
        c.fillStyle=side<0?'#b08b46':'#674528';c.fillRect(0,-59,side*16,59);
        c.fillStyle=side<0?'#ffeba2':'#e3a64e';
        for(const dy of [-64,-54,-6])c.fillRect(0,dy,side*22,5);
      }
      c.fillStyle='#fff7c1';c.fillRect(-2,-42,4,26);c.fillRect(-7,-33,14,4);
    }else if(!n.horse){
      const [bx,by]=W2S(b.x,b.y);
      for(const q of n.sisters){
        if(q.dead||sheltered(n,q))continue;
        const [sx,sy]=W2S(q.x,q.y);
        c.beginPath();c.moveTo(sx,sy);c.lineTo(bx,by);c.strokeStyle='#ff86df';c.lineWidth=q.cast?4:1.5;c.stroke();
      }
      const progress=1-clamp((j.beat-g.t)/1.55,0,1);
      if(progress>0)ring(b,40+progress*420,'#f59ce0');
      for(const h of n.hush){
        ring(h,h.r,'#74ffe9','#13bda657');
        ring(h,h.r-12,'#379e99');
        ring(h,20+progress*60,'#aaffeb');
        if(h.to!=null&&Math.abs(h.to-h.x)>26){
          const [x,y]=W2S(h.x,h.y),[end]=W2S(h.to,h.y),dir=Math.sign(end-x);
          c.lineWidth=3;c.strokeStyle='#b5fff4';
          c.beginPath();c.moveTo(x,y);c.lineTo(end,y);
          for(const k of [-1,1]){c.moveTo(end,y);c.lineTo(end-10*dir,y+k*7)}
          c.stroke();
        }
      }
    }
    c.restore();
  }
  function status(g,b,n){
    const j=n.cast;
    if(n.head)return j?.wave?'离开红道 · 继续打头':'落马 · 头颅伤害 ×2.4';
    if(!j)return n.horse?'半血以下提防追斩':'抬血过半免失声';
    if(n.horse)return j.wave?'幽骑践踏 · 离开红道':j.lock?'方向锁定 · 横移':j.lined?'已对准 · 保持至锁定':'引到金柱后方';
    return '合唱 ×'+j.left+' · 修女 '+j.singers+' · 祷词 '+j.verses;
  }
  function reset(g,b,n){
    if(b.bc?.id==='ntRide')b.bc=null;
    if(n.head)b.stun=0;
  }
  return {start,tick,duty,target,damage,ground,status,reset,rest:(g,b,n,e)=>e.id===n.head};
})();

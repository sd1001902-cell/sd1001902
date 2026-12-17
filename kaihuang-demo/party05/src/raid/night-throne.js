/* 王座的棋局与断桥之战。触碰只改变本次施法，下一拍统一结算。 */
function ntEncounterTap(g,p) {
  const n=g.night,j=n?.cast,b=g.byId[n?.b],u=g.player;
  if(!j||g.state!=='play'||!b?.alive||!b.combat||!u.alive||u.stun>0||g.t>=j.until)return false;
  const x=CAM.x+(p.x-LW/2-CAM.sx)/VIEW.z, y=CAM.y+(p.y-LH/2-CAM.sy)/(KY*VIEW.z);
  let used=false;
  switch(j.kind){
    case 'coffin':case 'witch':used=ntManorTap(g,b,n,j,x,y,p);break;
    case 'horse':case 'note':used=ntChapelTap(g,b,n,j,x,y,p);break;
    case 'king':used=ntEdictTap(g,j,p);break;
    case 'scale':used=ntBallistaTap(g,j,p);break;
  }
  if(used&&g.khDuty)khRaidActive(g);
  return !!used;
}
function ntEdict(g,b,n){
  const late=b.hp*2<=b.hpMax,j=ntJob(g,b,'king',late?9:7.5);
  b.ntPose='cast';
  j.echo=n.memory||{name:'暗星',role:'dps',power:1};
  n.memory=null;n.echoName=j.echo.name;
  const team=liveP(g).slice().sort((a,b)=>a.hp/a.hpMax-b.hp/b.hpMax||a.id-b.id);
  // 王、伤者、护卫、空位。王冠拷贝的招式只有通过换位才能打回去。
  j.pieces=[b.id,team[0]?.id||0,team.at(-1)?.id===team[0]?.id?0:team.at(-1)?.id||0];
  j.signs=['斩','泉','盾'];if(late){j.pieces.push(0);j.signs.push('渊')}
  for(let i=j.signs.length-1;i>0;i--){
    const k=Math.floor(g.rnd()*(i+1));
    [j.signs[i],j.signs[k]]=[j.signs[k],j.signs[i]];
  }
  if(j.signs[0]==='斩')[j.signs[1],j.signs[0]]=[j.signs[0],j.signs[1]];
  if(late&&j.signs[3]==='渊')[j.signs[1],j.signs[3]]=[j.signs[3],j.signs[1]];
  j.picked=-1;j.swapT=-1;
  ntSay(g,late?'点两枚换位 · 王进斩，渊留空':'点两枚换位 · 王进斩，伤者入泉',j.until);
}
function ntThroneCenter(){return (LW+SAFE.l-SAFE.r)*.5-8}
function ntEdictRect(j,i){
  return {x:ntThroneCenter()+(i-(j.signs.length-1)*.5)*65,y:LH*.47};
}
function ntEdictTap(g,j,p){
  for(let i=0;i<j.signs.length;i++){
    const q=ntEdictRect(j,i);
    if(Math.abs(p.x-q.x)>32||Math.abs(p.y-q.y)>47)continue;
    if(j.lock)return true;
    if(j.picked<0){j.picked=i;return true}
    const k=j.picked;
    j.picked=-1;
    if(k===i)return true;
    [j.pieces[i],j.pieces[k]]=[j.pieces[k],j.pieces[i]];
    j.swapped=[k,i];j.swapT=g.t;
    const hit=j.pieces[j.signs.indexOf('斩')]===g.night.b;
    const hole=j.signs.indexOf('渊');
    const clear=hole<0||!j.pieces[hole];
    if(hit&&clear){
      j.lock=g.t+.55;
      g.night.goal='王冠易主 · '+j.echo.name+'反噬';
    }else g.night.goal=hit?'已对准伪王 · 让深渊留空':'把伪王换到斩令下';
    return true;
  }
  return false;
}
function ntEdictTick(g,b,n,j){
  if(g.t<(j.lock||j.until)&&g.t<j.until)return;
  const victim=s=>g.byId[j.pieces[j.signs.indexOf(s)]];
  const king=victim('斩'),voidU=victim('渊'),spring=victim('泉'),shield=victim('盾');
  const yes=king===b&&!voidU;
  if(spring?.alive&&spring.team===0)healU(g,null,spring,spring.hpMax*.38,1);
  if(shield?.alive&&shield.team===0)addBuff(shield,'bell',5);
  if(king?.alive&&king.team===0)raidHit(g,b,king,.31);
  if(voidU?.alive&&voidU.team===0)raidHit(g,b,voidU,.32);
  if(g.state==='play')ntClose(g,b,yes,yes?j.echo.name+'反噬伪王':king===b?'深渊吞没了人质':'斩令落错，王冠释放');
}
// 破鳞弩有两发。弩星往返扫过准线，命中后留下同侧的宽掩体。
function ntBallista(g,b,n){
  const j=ntJob(g,b,'scale',6);
  j.side=n.shards%2===0?-1:1;
  j.aim=j.side*.42;j.width=g.heroic?.235:.29;
  j.shots=2;j.reload=0;
  j.pin=ntMark(g,'scaleAim',{x:b.x+j.side*72,y:b.y+5},18,'',6);
  n.breath=g.t+6.2;n.breathSide=j.side;n.cover=0;
  ntSay(g,(j.side<0?'左颚':'右颚')+' · 准星进金槽时点发弩',j.until);
}
function ntAim(g,j){
  const k=((g.t-j.t0)/1.89)%2;
  return (k<1?2*k-1:3-2*k)*-j.side;
}
function ntBallistaTap(g,j,p){
  if(Math.abs(p.x-ntThroneCenter())>107||Math.abs(p.y-(LH*.5+43))>32)return false;
  if(j.hit||g.t<j.reload||!j.shots)return true;
  j.shots--;j.fire=g.t;j.reload=g.t+.6;
  j.hit=Math.abs(ntAim(g,j)-j.aim)<=j.width;
  g.night.goal=j.hit?'命中 · 鳞片落地成墙':j.shots?'偏了 · 等准星回扫再发弩':'弩箭耗尽 · 准备躲息';
  return true;
}
function ntBallistaTick(g,b,n,j){
  if(!g.player.alive && g.t-j.t0>3 && !j.fire){j.hit=true;j.fire=g.t}
  if(j.fire && g.t>=j.fire+.32 && (j.hit||!j.shots)||g.t>=j.until){
    n.cover=j.hit?j.side:0;
    ntClose(g,b,!!j.hit,j.hit?'颚鳞击碎 · 借墙避息':'射失 · 赶往断墙避息');
  }
}
// 断桥裂开，两队各拉一根绞索。玩家侧要对抗横风，队友会拉紧另一端。
function ntWinch(g,b,n,side){
  const j=ntJob(g,b,'wing',7.5),p=g.player;
  const k=n.split[1].includes(p.id)?1:2;
  for(const z of [k,3-k]){
    const carrier=(z===k&&p.alive)?p:ntBuddy(g,null,z)||g.party.find(u=>u.alive&&n.split[z].includes(u.id));
    if(!carrier)continue;
    const sign=z===1?-1:1;
    const m=ntMark(g,'light',{x:b.x+sign*135,y:b.y+side*117},60,sign<0?'左索':'右索',7.5,carrier);
    m.side=z;m.line=ntLine(g,carrier,m);m.sign=sign;j.marks.push(m);
    if(carrier!==p)ntOrder(g,carrier,m);
  }
  j.pull=0;j.wind=0;j.dir=side;
  ntSay(g,'拉住本侧绞索 · 逆风推摇杆',j.until);
}
function ntWinchTick(g,b,n,j,dt){
  const d=g.t-j.t0;
  j.wind=d<1.15?0:j.dir*(d<3.45?1:-1)*(g.heroic?82:64);
  let taut=j.marks.length===2;
  for(const m of j.marks){
    let u=g.byId[m.by];
    if(!u?.alive){
      delete j.orders[m.by];
      u=g.party.find(q=>q.alive&&n.split[m.side].includes(q.id));
      if(!u){taut=false;continue}
      m.by=u.id;ntOrder(g,u,m);
    }
    if(u===g.player && j.wind){
      const q=ntNear(b,u.x,u.y+j.wind*dt,24);u.y=q.y;
    }
    m.line.x=u.x;m.line.y=u.y;
    m.line.solid=dist(u,m)<=m.r;
    if(!m.line.solid)taut=false;
  }
  j.pull=clamp(j.pull+(taut?dt:-dt*.38),0,1.55);
  for(const m of j.marks)m.hold=j.pull/1.55;
  if(d>=1.15){
    const mine=j.marks[0];
    const steer=mine?.by===g.player.id&&!mine.line.solid?'跟箭头回到金索':j.wind>0?'风往下，向上顶':'风往上，向下顶';
    n.goal=steer+' · 绳力 '+Math.round(j.pull/1.55*100)+'%';
  }
  if(j.pull>=1.55||g.t>=j.until)ntClose(g,b,j.pull>=1.55,j.pull>=1.55?'双索绷紧 · 龙翼折断':'绳力不足，断桥坍塌');
}

/* 永夜王庭。机关只走战斗模拟时钟，渲染读取 G.night。光印按真实坐标与停步时长结算。 */
DG_TALK.night=2.25;
DG_TALD.night=[1.1,1.30];
// 龙心只有 15 秒。坦克、治疗由玩家负责时，六个输出皆为 AI，补偿少一名手动爆发的差距。
const NT_HEART={dps:1.34,tank:1.44,heal:1.49};
const NT_PERFECT_BONUS=15;
const NT_CLOCK={
  nt_gargoyle:['双生石像鬼', 8,23,.215],
  nt_wolf:['蚀月狼王', 10,22,.235],
  nt_count:['猩红伯爵', 13,24,.255],
  nt_witch:['镜中女巫', 9,22,.275],
  nt_rider:['无头骑士', 8,24,.295],
  nt_siren:['唱诗女妖', 10,21,.25],
  nt_king:['窃星伪王', 25,25,.34],
  nt_dragon:['永夜黑龙', 6,16,.172]
};
function ntReset(g) {
  const n=g.night;
  if(n){
    const b=g.byId[n.b];
    if(b)b.ntPose='';
    for(const e of g.units)if(e.sumBy===n.b && e.alive)m7Gone(e);
  }
  g.night=null;
}
function ntMark(g,k,pos,r,title,dur,by,active=true){
  const m={kind:k,x:pos.x,y:pos.y,r,title,t0:g.t,until:g.t+dur,by:by?.id||0,active,hold:0};
  g.night.marks.push(m);return m;
}
function ntLine(g,a,b,col='#ffd477',solid=false){
  const l={x:a.x,y:a.y,ex:b.x,ey:b.y,col,solid};
  g.night.lines.push(l);return l;
}
function ntNear(b,x,y,pad=52) {
  const a=b.arena, dx=x-a.x,dy=y-a.y,d=len2(dx,dy);
  if(d>a.r-pad){x=a.x+dx*(a.r-pad)/d;y=a.y+dy*(a.r-pad)/d}
  return {x,y};
}
function ntSpawn(g,b,key,p,extra){
  const q=mkMob(g,key,b.lv,p.x,p.y,Object.assign({sumBy:b.id},extra));
  q.combat=true;q.combatT=g.t;q.ntOwner=b.id;
  const tk=g.tanks.find(u=>u!==g.tank && u.alive)||g.tank;
  if(tk){q.target=tk.id;addThreat(q,tk,4500)}
  return q;
}
function ntSay(g,text,time){
  const n=g.night;
  n.goal=text;n.until=time;
  khCall(g,'night'+n.b,text);
}
function ntNote(g,yes,text) {
  const n=g.night;
  if(yes)n.success=g.t;
  else{n.fail=g.t;n.failure||=text}
  khCall(g,'night'+n.b,text,yes?1:-1);
}
function ntWipe(g,why) {
  if(g.state!=='play')return;
  ntNote(g,false,why);
  g.night.reason=why; g.night.goal=why;
  for(const p of g.party)if(p.alive)kill(g,p,g.byId[g.night.b]);
}
function ntPulse(g,b,pct){
  for(const u of g.party)if(u.alive && g.state==='play')raidHit(g,b,u,pct);
}
function ntStart(g,b) {
  const type=b.mob, def=NT_CLOCK[type];
  const n=g.night={b:b.id,type,stage:1,title:def[0],goal:'',until:0,failure:'',marks:[],lines:[],
    next:g.t+def[1],beat:g.t+12,bite:g.t+10,cycle:0,streak:0,lights:0,final:0,add:[],zones:[],
    success:-99,fail:-99,weak:0,hero:roleOf(g.player),armor:0,won:0,miss:0,shards:0,wing:0,lit:0};
  if(type==='nt_gargoyle'){
    const t=ntSpawn(g,b,'nt_twin',ntNear(b,b.x+190,b.y-40));
    t.hp=t.hpMax=b.hpMax;n.twin=t.id;
  }
  if(type==='nt_dragon'){b.ntPose='ground';n.title='破鳞';n.beat=g.t+11}
  const msg={
    nt_gargoyle:'金环中停稳，照破石皮',nt_wolf:'灯间停步，让狼撞进光网',
    nt_count:'找逆飞花瓣，点棺开盖',nt_witch:'让晨光穿过镜中倒影',
    nt_rider:'引马落地，转火头颅',nt_siren:'跟随三道音符，守最后一窗',
    nt_king:'王冠会复制你的强化',nt_dragon:'破两侧颚鳞，断墙挡龙息'
  };
  khCall(g,'nightOpen',msg[type]);
}
/* 特殊造型不执行普通怪物的巡逻或攻击。 */
function ntRest(g,e){
  const n=g.night;
  if(e.ntOwner===n.b && (e.mob==='nt_twin'||e.mob==='nt_head'||e.mob==='nt_coffin'))return true;
  return e.id===n.b && !e.bc && (n.cast?.freeze || e.ntPose==='down');
}
function ntTarget(g,u,tg){
  const n=g.night,b=g.byId[n.b];
  if(!b?.alive)return null;
  if(n.head && g.byId[n.head]?.alive && roleOf(u)==='dps')return g.byId[n.head];
  if(n.twin && isTank(g,u) && u!==g.tank)return g.byId[n.twin];
  if(n.cast?.kind==='coffin' && g.khDuty?.plan?.key==='coffin' && khReviewKnows(g,u) && roleOf(u)==='dps'){
    const bat=g.units.find(p=>p.mob==='nt_bat' && p.alive && p.ntOwner===b.id);
    if(bat)return bat;
  }
  if(tg?.mob==='nt_coffin'||tg?.mob==='nt_twin')return b;
  return null;
}
function ntSteal(g,u,a) {
  const n=g.night;
  if(n.type!=='nt_king'||u!==g.player||!a?.info)return;
  // 只记录已消费的流派强化。用技能自身的倍率、层数和投入衡量可反噬的威力。
  const p=g.khPathState, rank=p?.rank||1;
  n.memory={name:a.info.name,skill:a.info.id,role:roleOf(u),path:u.cls+'.'+p?.ti,
    power:clamp((a.mult||1)*(.88+.12*rank)+.05*((a.stacks||1)-1),1,2.2),t:g.t};
}
function ntFloor(n,b) {
  if(n.stage===1)return Math.ceil(b.hpMax*.70);
  if(n.stage===2)return Math.ceil(b.hpMax*.35);
  if(n.stage===3)return Math.ceil(b.hpMax*.10);
  return 0;
}
function ntDamage(g,src,tg,d,o) {
  const n=g.night,b=g.byId[n.b];
  if(!b?.alive||!d)return d;
  if(tg.ntOwner===b.id){
    if(tg.mob==='nt_coffin'){
      if(src===g.player && src.target===tg.id && n.cast?.kind==='coffin' && !n.cast.choice)n.cast.choice=tg.id;
      return 0;
    }
    if(tg.mob==='nt_twin'||tg.mob==='nt_head'){
      if(src?.team===0 && src.target===tg.id)
        dealDmg(g,src,b,d*(tg.mob==='nt_head'?2.4:1),{raw:1,khEcho:1,nocrit:1,ntMirror:1});
      return 0;
    }
  }
  if(tg!==b)return d;
  if(n.cast?.kind==='coffin')return 0;
  // 余烬复制的是已生效的伤害，保留阶段血线和护盾，不再叠乘同一增减伤。
  if(n.head && !o.khEcho)d*=.26;
  if(n.weak>g.t && !o.khEcho)d*=1.38;
  if(n.armor>0){const abs=Math.min(n.armor,d);n.armor-=abs;d-=abs}
  if(b.mob==='nt_dragon'){
    if(n.stage===3 && !o.khEcho)d*=1.22;
    if(n.stage===4 && !o.khEcho)d*=(NT_HEART[n.hero]||NT_HEART.dps)*(n.perfect?1+NT_PERFECT_BONUS/100:1);
    return Math.max(0,Math.min(Math.round(d),b.hp-ntFloor(n,b)));
  }
  return Math.max(0,Math.round(d));
}
function ntBuddy(g,skip,side=0){
  const n=g.night;
  const pool=g.party.filter(u=>u.alive && u!==g.player && u!==skip && !(u.stun>0) &&
    (!side||n.split[side].includes(u.id)));
  return pool.find(u=>roleOf(u)==='dps'&&!CLS[u.cls]?.auto?.melee) || pool.find(u=>roleOf(u)==='dps') || pool[0];
}
function ntOrder(g,u,m) {
  if(!u||!m)return;
  const j=g.night.cast;
  j.orders[u.id]=m;
}
function ntDuty(g,u) {
  const n=g.night,j=n.cast,b=g.byId[n.b];if(!b?.alive||u===g.player)return 0;
  let m=j?.orders[u.id];
  if(m && m.done)m=null;
  if(!m && j?.kind==='wolf'){dutyHold(u);return 2}
  if(!m && n.split){
    const sign=n.split[1].includes(u.id)?-1:1;
    if((u.x-b.x)*sign<40){
      m={x:b.x+sign*(CLS[u.cls]?.auto?.melee?62:130),y:b.y+50,r:22};
    }
  }
  if(!m && n.zones.length)for(const z of n.zones)if(dist(u,z)<z.r+10){
    const dx=u.x-z.x,dy=u.y-z.y,d=len2(dx,dy)||1;
    m={x:z.x+dx/d*(z.r+36),y:z.y+dy/d*(z.r+36),r:12};break;
  }
  if(!m)return 0;
  const want=ntTarget(g,u,g.byId[u.target]);
  if(want?.alive)u.target=want.id;
  if(!g.byId[u.target]?.alive)u.target=b.id;
  dutyHold(u);
  // 窗口很短时先在环内停稳；没有领任务的人照常走位。
  const drilled=j && j.orders[u.id]===m && j.kind===g.khDuty?.plan?.key && khReviewKnows(g,u);
  return moveTo(u,m.x,m.y,Math.max(8,m.r*(drilled ? .76 : .45)))?2:1;
}
function ntSpot(g,b,actor,sign=0,r=138) {
  // 沿场内可走的弧选点。避免金环压进首领脚下或在结界外生成。
  let goal=null,best=1e9;
  for(let i=0;i<12;i++){
    const a=(i+g.night.cycle*5)*TAU/12,dx=dcos(a)*r,dy=dsin(a)*r;
    if(sign && sign*dx<r*.59)continue;
    const p=ntNear(b,b.x+dx,b.y+dy);
    if(dist(p,b)<b.r+37)continue;
    const d=dist(p,actor);
    const score=Math.abs(d-167)+(dy<0?12:0)+(Math.abs(dx)<65?18:0)+
      (g.night.zones.some(z=>dist(p,z)<z.r+40)?220:0);
    if(score<best){best=score;goal=p}
  }
  return goal||ntNear(b,b.arena.x,b.arena.y+140);
}
function ntJob(g,b,kind,dur) {
  const n=g.night;
  const j=n.cast={kind,t0:g.t,until:g.t+dur,orders:{},marks:[],freeze:true};
  n.cycle++;n.until=j.until;n.goal='';
  return j;
}
function ntRing(g,b,j,text,opts={}) {
  const n=g.night,P=g.player,hero=P.alive && !(P.stun>0) && !opts.bot;
  const heal=hero && n.hero==='heal' && !opts.personal;
  const side=opts.side||0;
  let carrier=hero&&!heal?P:ntBuddy(g,null,side);
  if(!carrier)carrier=liveP(g)[0];
  if(!carrier)return;
  const spot=opts.pos||ntSpot(g,b,carrier,opts.sign||0,opts.r||138);
  const m=ntMark(g,opts.kind||'light',spot,opts.radius||42,opts.label||'引光',j.until-g.t,carrier);
  m.side=side;m.at=opts.at||g.t;m.need=opts.need||.6;m.heal=heal;j.marks.push(m);
  const l=ntLine(g,carrier,m);m.line=l;
  if(carrier!==P)ntOrder(g,carrier,m);
  if(heal) {
    raidHit(g,b,carrier,b.mob==='nt_dragon'?.42:.48);
    n.lightId=carrier.id;
    text='护住'+carrier.name+' · 血盾七成';
  } else if(hero && n.hero==='tank' && !opts.personal) {
    const off=g.tanks.find(a=>a!==P&&a.alive);
    if(off && !hasBuff(b,'taunt')){addBuff(b,'taunt',3.5,{by:off.id});b.target=off.id}
    text=opts.tank||text;
  }
  if(!opts.silent)ntSay(g,text,j.until);
  return m;
}
function ntProcessRing(g,b,j,m,dt) {
  if(m.done)return true;
  let u=g.byId[m.by];
  if(!u?.alive||u.stun>0){
    if(j.orders[m.by]===m)delete j.orders[m.by];
    const q=ntBuddy(g,u,m.side);if(!q)return false;
    m.by=q.id;u=q;ntOrder(g,u,m);m.hold=0;
    if(m.heal)g.night.lightId=q.id;
  }
  const l=m.line;l.x=u.x;l.y=u.y;
  const heal=!m.heal || u.hp+khShieldNow(u,g)>=u.hpMax*.70;
  const on=dist(u,m)<=m.r && !u.moving && !u.dash && heal && g.t>=m.at;
  m.hold=on?Math.min(1,m.hold+dt/m.need):0;
  if(m.hold>=1-1e-8){m.done=true;m.doneAt=g.t;m.hold=1;l.solid=true;return true}
  return false;
}
function ntDrop(g) {
  const n=g.night;
  n.marks=n.marks.filter(m=>m.kind==='scar'||m.kind==='hazard'||m.kind==='head');
  n.lines.length=0;n.cast=null;n.lightId=0;n.clone=null;n.goal='';n.until=0;n.echoName='';
}
function ntHazard(g,b,p,r,title,dur=12){
  const n=g.night,z=ntMark(g,'hazard',p,r,title,dur);
  z.tick=g.t+.95;n.zones.push(z);
}
function ntZones(g,b,n){
  for(let i=n.zones.length-1;i>=0;i--){
    const z=n.zones[i];
    if(g.t>z.until){n.zones.splice(i,1);n.marks=n.marks.filter(m=>m!==z);continue}
    if(g.t>=z.tick){
      z.tick+=1;
      for(const p of g.party)if(p.alive && dist(p,z)<=z.r)raidHit(g,b,p,.12);
    }
  }
}
function ntDismiss(g,id){
  const e=g.byId[id];if(!e)return;
  if(e.alive)m7Gone(e);
  for(const p of g.party)if(p.target===id)p.target=g.night.b;
}
function ntCrash(g,b,p){
  const dx=p.x-b.x,dy=p.y-b.y,a=datan2(dy,dx);
  addZone(g,{kind:'line',x:b.x,y:b.y,a,w:94,len:Math.max(250,len2(dx,dy)+60),s:b.id,n:'碎石俯冲',t:1.6,dmg:b.pow*2500});
}
function ntClose(g,b,yes,why) {
  const n=g.night,j=n.cast,t=g.t;
  if(yes){n.won++;n.weak=t+6;n.streak=0}
  else {n.miss++;n.streak++}
  if(!yes && g.khDuty?.review)khReviewFault(g,j.kind);
  ntNote(g,yes,why);
  ntDrop(g);
  b.ntPose='';
  if(b.mob==='nt_dragon')b.ntPose=['','ground','fly','rage','heart'][n.stage];
  if(j.kind==='coffin')for(const id of j.coffins)ntDismiss(g,id);
  if(j.kind==='stone'){
    const q=g.byId[n.twin];
    if(q)q.ntPose=yes?'down':'';
    if(yes){b.ntPose='down';n.wake=t+3}
    else{
      b.hp=Math.min(b.hpMax,b.hp+Math.round(b.hpMax*.08));
      ntCrash(g,q||b,g.player);
      if(n.streak>=2)ntCrash(g,b,g.party.find(p=>p.alive&&p!==g.player)||g.player);
    }
  }
  if(j.kind==='wolf'){
    const m=j.marks[0],q=yes?m:(j.track||g.player);
    const spot=ntNear(b,q.x,q.y);
    b.x=spot.x;b.y=spot.y;
    if(yes){b.ntPose='down';n.wake=t+2.3}
    else {
      const p=liveP(g).find(u=>roleOf(u)==='heal')||g.player;
      for(const k of [-1,1])ntSpawn(g,b,'nt_whelp',ntNear(b,p.x+k*75,p.y),{hpK:.64});
    }
  }
  if(j.kind==='witch'&&!yes)ntHazard(g,b,j.marks[0],90,'封路');
  if(j.kind==='horse'){
    if(yes){
      const m=j.marks[0],h=ntSpawn(g,b,'nt_head',m);
      h.hp=h.hpMax=b.hpMax;
      n.head=h.id;n.wake=t+8;b.ntPose='down';n.weak=t+8;
      ntMark(g,'head',h,37,'转火',8);ntSay(g,'转火落马头颅',n.wake);
    }else ntHazard(g,b,j.marks[0],78,'断椅',105);
  }
  if(j.kind==='coffin'&&!yes)b.hp=Math.min(b.hpMax,b.hp+Math.round(b.hpMax*.10));
  if(j.kind==='king'){
    const echo=j.echo;
    if(yes){
      const k=Math.min(.048,.018*echo.power);
      dealDmg(g,g.player,b,b.hpMax*k,{raw:1,nocrit:1,khEcho:1,ntMirror:1});
    }else if(echo.role==='heal')b.hp=Math.min(b.hpMax,b.hp+Math.round(.062*b.hpMax));
    else if(echo.role==='tank')n.armor=Math.round(.055*b.hpMax);
    else if(g.player.alive)raidHit(g,b,g.player,.39);
  }
  if(j.kind==='scale' && yes)n.shards++;
  if(j.kind==='wing'){
    if(yes)n.wing++;
    else {
      const side=n.miss%2?1:-1;
      ntHazard(g,b,{x:b.x+side*(285-30*Math.min(n.miss,5)),y:b.y+80},99,'塌桥',90);
    }
  }
  if(j.kind==='bell' && yes)n.lights++;
  if(!yes && g.state==='play'){
    const base={stone:.24,wolf:.33,coffin:.39,witch:.42,horse:.46,note:.38,king:.48,scale:.39,wing:.45,bell:.20}[j.kind]||.35;
    ntPulse(g,b,base);
    if(j.kind==='note')for(const u of liveP(g)){cancelCast(g,u);u.gcd=Math.max(2,u.gcd)}
    if(n.streak>=2){
      n.shock=3;n.shockAt=g.t+.7;n.shockPct=j.kind==='stone'?.17:j.kind==='wolf'?.30:.31;
    }
    if(j.kind==='stone' && n.streak>=4)ntWipe(g,'双翼连续俯冲 · 石桥碎裂');
    if(j.kind==='wolf' && n.streak>=4)ntWipe(g,'两盏石灯熄灭 · 狼群扑向全队');
    if(b.mob==='nt_dragon' && n.stage<3 && n.streak>=3)ntWipe(g,n.stage===1?'三次未破鳞 · 龙焰灭团':'三次未折翼 · 断桥坍塌');
  }
}
function ntBegin(g,b){
  const n=g.night,P=g.player,side=n.cycle%2?1:-1;
  n.next=g.t+NT_CLOCK[b.mob][2];
  if(b.mob==='nt_gargoyle'){
    const j=ntJob(g,b,'stone',5),q=g.byId[n.twin],off=g.tanks.find(u=>u!==g.tank&&u!==P&&u.alive);
    b.ntPose='stone';q.ntPose='dive';
    const m=ntRing(g,b,j,'进金环停稳，破掉石皮',{tank:'引石像转向金环，停稳',sign:side});
    if(off){
      const spot=ntNear(b,b.x-side*195,b.y+90);
      ntOrder(g,off,{...spot,r:30});ntLine(g,q,spot,'#9cdbed');
      ntCrash(g,q,spot);
    }
  }
  if(b.mob==='nt_wolf'){
    const j=ntJob(g,b,'wolf',5);
    b.ntPose='dive';
    const m=ntRing(g,b,j,'跑到两灯之间，停步',{label:'停步',personal:true});
    if(!m)return;
    for(const s of [-1,1])ntMark(g,'trap',ntNear(b,m.x+s*56,m.y),15,'',5);
  }
  if(b.mob==='nt_count'){
    const j=ntJob(g,b,'coffin',6);
    b.ntPose='hide';j.coffins=[];j.real=Math.floor(g.rnd()*3);
    const p=P.alive?P:liveP(g)[0];if(!p)return;
    for(let i=0;i<3;i++){
      // 三棺围绕使用者，保留画面上点选所需的间隙。
      const x=p.x+(i-1)*64,y=p.y+(i===1?-54:28);
      const q=ntSpawn(g,b,'nt_coffin',ntNear(b,x,y,24));
      j.coffins.push(q.id);
      if(i===j.real){j.realId=q.id;j.trueMark=ntMark(g,'coffin',q,q.r,'',6)}
    }
    for(const s of [-1,1])ntSpawn(g,b,'nt_bat',ntNear(b,b.x+s*170,b.y-50));
    ntSay(g,'点选花瓣逆飞的石棺',j.until);
  }
  if(b.mob==='nt_witch'){
    const j=ntJob(g,b,'witch',5);
    b.ntPose='cast';
    const m=ntRing(g,b,j,'进金环，让光穿过倒影',{r:192,label:'折光'});
    if(!m)return;
    n.clone=ntMark(g,'echo',{x:(m.x+b.x)/2,y:(m.y+b.y)/2},23,'',5);
    j.l1=ntLine(g,g.byId[m.by],n.clone,'#9cdbed');j.l2=ntLine(g,n.clone,b,'#9cdbed');
    ntSpawn(g,b,'nt_choir',ntNear(b,b.x+side*180,b.y-25),{hpK:.78});
  }
  if(b.mob==='nt_rider'){
    const j=ntJob(g,b,'horse',5);
    const m=ntRing(g,b,j,'点亮彩窗，等骑士落马',{label:'彩窗',r:127});
    const off=g.tanks.find(u=>u.alive&&u!==P&&u!==g.tank)||g.tanks.find(u=>u.alive&&u!==P);
    if(m&&off){
      const p=ntNear(b,2*m.x-b.x,2*m.y-b.y);
      ntOrder(g,off,{...p,r:48});j.off=off.id;j.aim=p;
      ntLine(g,b,p,'#9cdbed');
    }
  }
  if(b.mob==='nt_siren'){
    const j=ntJob(g,b,'note',6);
    b.ntPose='cast';j.i=0;
    const center=ntNear(b,b.x,b.y+114,200),x=center.x,y=center.y;
    const slots=[0,1,2];
    for(let i=2;i>0;i--){const k=Math.floor(g.rnd()*(i+1));[slots[k],slots[i]]=[slots[i],slots[k]]}
    const disp=['一','二','三'],staff=[];
    for(let i=0;i<3;i++){
      const pos={x:x+(slots[i]-1)*137,y:y+(slots[i]===1?26:0)};
      if(i===2){
        const m=ntRing(g,b,j,'听前两音，守住第三窗',{kind:'note',pos,label:'三',at:g.t+4,personal:true,need:.38});
        if(m)m.active=false;
      }else{
        const bot=ntBuddy(g,staff[0]);staff.push(bot);if(!bot)continue;
        const m=ntMark(g,'note',pos,42,disp[i],i?4:2.7,bot,!i);
        m.need=.2;m.at=g.t+(i?2.7:1.5);m.line=ntLine(g,bot,m);
        j.marks.push(m);ntOrder(g,bot,m);
      }
    }
  }
  if(b.mob==='nt_king'){
    const j=ntJob(g,b,'king',6);
    b.ntPose='cast';
    j.echo=n.memory||{name:'暗星',role:'dps',power:1};
    n.echoName=j.echo.name;n.memory=null;
    const m=ntRing(g,b,j,'引冠入光 · '+n.echoName,{personal:true,r:168});
    if(m)j.crown=ntMark(g,'crown',g.byId[m.by],21,n.echoName,6);
  }
  if(b.mob==='nt_dragon'){
    if(n.stage===1){
      const j=ntJob(g,b,'scale',5),left=n.shards%2===0;
      j.side=left?-1:1;
      ntRing(g,b,j,left?'左墙引光，击碎颚鳞':'右墙引光，击碎颚鳞',{label:left?'左颚':'右颚',pos:{x:b.x+j.side*138,y:b.y+105}});
      n.breath=g.t+6.2;n.breathSide=j.side;
    }else if(n.stage===2){
      const j=ntJob(g,b,'wing',6),k=n.split[1].includes(P.id)?1:2,sy=side*114;
      for(const z of [k,3-k]){
        const pos={x:b.x+(z===1?-130:130),y:b.y+sy};
        ntRing(g,b,j,'守本侧金环，四秒内合光',{side:z,bot:z!==k,silent:z!==k,pos,label:z===1?'左翼':'右翼',at:g.t+1.2});
      }
    }
  }
}
function ntTickCast(g,b,n,j,dt) {
  const t=g.t,P=g.player,main=j.marks[0],expired=t+1e-6>=j.until;
  if(j.kind==='coffin'){
    const e=g.byId[j.realId];
    if(e){j.trueMark.x=e.x;j.trueMark.y=e.y}
    // 自动普攻、宠物或技能只解玩家选中的棺；控制失效时替补接力。
    if(!P.alive||P.stun>0){if(t-j.t0>2)j.choice=j.realId}
    if(j.choice||expired){
      const yes=j.choice===j.realId;
      ntClose(g,b,yes,yes?'晚宴打断 · 抓紧爆发':j.choice?'误开假棺，伯爵汲血':'未打断晚宴，伯爵汲血');
    }
    return;
  }
  if(j.kind==='breath'){
    if(!expired)return;
    let hit=0;
    for(const u of liveP(g))if(!j.walls.some(m=>dist(m,u)<=m.r)){hit++;raidHit(g,b,u,.66)}
    const pos={x:b.x-j.side*130,y:b.y+100};
    if(hit && g.khDuty?.review)khReviewFault(g,'breath');
    ntDrop(g);ntHazard(g,b,pos,74,'龙焰',7);
    b.ntPose='ground';if(hit)ntNote(g,false,'龙息灼伤 '+hit+' 人');
    return;
  }
  if(!main){if(expired)ntClose(g,b,false,'无人接光');return}
  if(j.kind==='wolf'){
    const u=g.byId[main.by];
    if(u?.alive && u.moving)j.track={x:u.x,y:u.y,id:u.id};
    if(t-j.t0<1.1)return;
  }
  if(j.kind==='witch'){
    const u=g.byId[main.by],m=n.clone;
    m.x=(main.x+b.x)*.5-(u.x-main.x)*.32;
    m.y=(main.y+b.y)*.5+(u.y-main.y)*.32;
    j.l1.x=u.x;j.l1.y=u.y;j.l1.ex=j.l2.x=m.x;j.l1.ey=j.l2.y=m.y;
    j.l1.solid=j.l2.solid=dist(main,u)<=main.r;
  }
  if(j.kind==='king'){
    const u=g.byId[main.by];
    j.crown.x=u.x;j.crown.y=u.y;
  }
  if(j.kind==='note'){
    const ix=t<j.t0+2.7?0:t<j.t0+4?1:2;
    if(ix!==j.i){
      for(const [i,m] of j.marks.entries())m.active=i===ix;
      j.i=ix;ntSay(g,ix===1?'第二窗 · 准备接光':'第三窗 · 现在停稳',j.until);
    }
  }
  let done=true;
  for(const m of j.marks){
    if(j.kind==='note'&&m.until<t&&!m.done&&m!==j.marks.at(-1)){done=false;continue}
    if(!ntProcessRing(g,b,j,m,dt))done=false;
  }
  if(j.kind==='wolf' && j.track?.id!==main.by && P.alive)done=false;
  if(j.kind==='horse'&&j.off&&g.byId[j.off]?.alive&&dist(g.byId[j.off],j.aim)>56)done=false;
  if(j.kind==='wing'){
    const first=j.marks.find(m=>m.done);
    if(first&&t-first.doneAt>4+1e-5){ntClose(g,b,false,'两翼合光超时，断桥坍塌');return}
    done=done&&j.marks.length===2;
  }
  if(!done && !expired)return;
  const texts={
    stone:['石皮破裂 · 双翼坠地','未破石皮，双翼俯冲'],
    wolf:['狼王撞进光网','脚印偏离，狼群扑向后排'],
    witch:['双环合拢 · 镜面破碎','折射失败，走廊封锁'],
    horse:['骑士落马 · 转火头颅','暗窗碎裂，远离断椅'],
    note:['终曲截断','漏音失声，第二次将引发合唱'],
    king:[j.echo?.name+'反噬伪王',j.echo?.name+'未破，王冠释放'],
    scale:['颚鳞碎裂 · 准备躲息','颚鳞仍在，接好下一束'],
    wing:['折断龙翼','两翼未合光，断桥坍塌'],
    bell:['接光成功 · '+(n.lights+1)+'/4','漏接第'+j.number+'束晨光']
  };
  ntClose(g,b,done,texts[j.kind][done?0:1]);
}
function ntSplit(g,b,n) {
  n.split={1:[],2:[]};
  const pairs=[g.tanks,g.heals,g.party.filter(p=>!isTank(g,p)&&!g.heals.includes(p))];
  for(const pool of pairs)for(const [i,p] of pool.entries()){
    const k=i%2?2:1;
    n.split[k].push(p.id);
    if(!p.alive)continue;
    const x=b.x+(k===1?-1:1)*(CLS[p.cls]?.auto?.melee?73:161),y=b.y+(i%3-1)*53;
    ev(g,{k:'blink',u:p.id,ox:p.x,oy:p.y});p.dash=null;
    p.x=p.px=x;p.y=p.py=y;
  }
  ntMark(g,'scar',b,14,'',600);
}
function ntAdvance(g,b,n,to) {
  ntDrop(g);
  n.stage=to;n.next=g.t+3;n.breath=0;
  n.marks.length=n.zones.length=0;
  if(to===2){
    b.ntPose='fly';n.title='折翼';ntSplit(g,b,n);
    ntNote(g,true,'桥断 · 五人一侧，配合折翼');
  }
  if(to===3){
    n.split=null;b.ntPose='rage';n.title='第十三响';
    n.final=g.t+45;n.count=0;n.lights=0;n.beat=g.t+5;
    ntNote(g,true,g.heroic?'前四束晨光全接，龙心易伤 +'+NT_PERFECT_BONUS+'%':'四钟依次响起 · 抢下四束晨光');
  }
  if(to===4){
    b.ntPose='heart';n.title='龙心';n.until=n.final+15;
    // 第五束补接仍可通关，只有前四束全中才奖励英雄龙心易伤。
    n.perfect=g.heroic && n.count===4 && n.lights===4;
    n.weak=0;n.goal=n.perfect?'四钟全亮 · 龙心易伤 +'+NT_PERFECT_BONUS+'%':'龙心暴露 · 全力爆发';n.beat=g.t+5;
    ntNote(g,true,n.perfect?n.goal:'击碎龙心，否则长夜降临');
  }
}
function ntDragon(g,b,n,dt) {
  const t=g.t;
  if(b.hp<=ntFloor(n,b)){
    if(n.stage===1 && n.shards>=2)ntAdvance(g,b,n,2);
    else if(n.stage===2 && n.wing>=1)ntAdvance(g,b,n,3);
    else if(n.stage===3 && t>=n.final-10){
      for(const a of Object.values(g.khPathState?.active||{}))if(a.until>t)a.until+=dt;
    }
  }
  if(n.stage===2){
    for(let k=1;k<=2;k++)for(const id of n.split[k]){
      const p=g.byId[id],sign=k===1?-1:1;
      if(p?.alive && (p.x-b.x)*sign<18)p.x=b.x+18*sign;
    }
  }
  if(t>=n.bite&&n.stage<4){
    const ts=g.tanks.filter(a=>a.alive);
    if(ts.length){
      const u=ts.find(q=>q.id!==n.lastBite)||ts[0];
      raidHit(g,b,u,n.lastBite===u.id?.53:.28);
      if(u.alive){addBuff(b,'taunt',3,{by:u.id});b.target=u.id}
      n.lastBite=u.id;
    }
    n.bite=t+12;
  }
  if(n.stage<3){
    if(n.breath && t>=n.breath && !n.cast){
      n.breath=0;
      const j=ntJob(g,b,'breath',4);
      j.side=n.breathSide;j.walls=[];n.cycle--;
      b.ntPose='breath';
      for(const s of [-1,1])j.walls.push(ntMark(g,'wall',{x:b.x+s*174,y:b.y-70},90,'避息',4));
      for(const u of g.party)if(u!==g.player&&u.alive)ntOrder(g,u,j.walls[u.x<b.x?0:1]);
      ntSay(g,'龙息将至 · 躲到断墙内',j.until);
    }
    return;
  }
  if(n.stage===3){
    if(n.cast && n.cast.until<=t+1e-6)ntTickCast(g,b,n,n.cast,dt);
    if(t>=n.final-1e-6){
      if(n.lights!==4)return ntWipe(g,'四塔缺光 · 只接住 '+n.lights+' 束');
      if(b.hp>ntFloor(n,b))return ntWipe(g,'胸甲未破 · 黑龙还剩 '+Math.ceil(100*b.hp/b.hpMax)+'%');
      ntAdvance(g,b,n,4);return;
    }
    const elapsed=t-(n.final-45);
    if(!n.cast && n.count<5 && elapsed>=[5,15,25,35,37][n.count] && n.lights<4){
      n.count++;
      const j=ntJob(g,b,'bell',Math.min(5,n.final-t));
      const bot=n.count===1||n.count===3;
      j.number=n.count;
      const title=bot?'队友引光 · 保持输出':n.count===5?'补接最后一束光':'轮到你引光 · 停稳';
      ntRing(g,b,j,title,{label:'钟 '+Math.min(n.count,4),bot,personal:true,r:141});
    }
  }else if(n.stage===4 && t>=n.final+15){
    ntWipe(g,'龙心未碎 · 龙心剩余 '+Math.ceil(b.hp*1000/b.hpMax)+'%');
  }
}
function ntTick(g,dt) {
  const b=g.boss;
  if(!b || !b.alive || !b.combat || b.reset || !NT_CLOCK[b.mob]){
    if(g.night && g.state==='play')ntReset(g);
    return;
  }
  if(!g.night || g.night.b!==b.id)ntStart(g,b);
  const n=g.night,t=g.t;
  if(!g.heroic && b.enr && t-b.combatT>b.def.enrage+8){ntWipe(g,'狂暴 · 永夜吞没全团');return}
  if(n.twin && g.byId[n.twin])g.byId[n.twin].hp=b.hp;
  if(n.head && g.byId[n.head])g.byId[n.head].hp=b.hp;
  if(n.wake && t>=n.wake){
    if(n.head){ntDismiss(g,n.head);n.head=0;n.marks=n.marks.filter(m=>m.kind!=='head');n.goal='';n.until=0}
    b.ntPose='';n.wake=0;
    if(n.twin && g.byId[n.twin])g.byId[n.twin].ntPose='';
  }
  if(n.zones.length)ntZones(g,b,n);
  if(n.shock && t>=n.shockAt){ntPulse(g,b,n.shockPct);n.shock--;n.shockAt=t+.8}
  if(g.state!=='play')return;
  if(t>=n.beat){
    const pct=NT_CLOCK[b.mob][3];
    ntPulse(g,b,pct*(n.stage>=3?1.32:1));
    n.beat=t+(n.stage>=3?7:11);
  }
  if(g.state!=='play')return;
  if(b.mob==='nt_dragon')ntDragon(g,b,n,dt);
  if(g.state!=='play')return;
  if(!n.cast && n.stage<3 && t>=n.next && !b.bc)ntBegin(g,b);
  if(n.cast)ntTickCast(g,b,n,n.cast,dt);
}


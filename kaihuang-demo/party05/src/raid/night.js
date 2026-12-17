/* 永夜王庭。地形、召唤物、读条和队员的动作共享战斗时钟。
   战区自行调度多个技能。cast 只描述当前需要避让的读条，不暂停首领常规 AI。 */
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

function ntArea(id){
  switch(id){
    case 'nt_gargoyle':case 'nt_wolf':return NT_BRIDGE;
    case 'nt_count':case 'nt_witch':return NT_MANOR;
    case 'nt_rider':case 'nt_siren':return NT_CHAPEL;
    case 'nt_king':case 'nt_dragon':return NT_THRONE;
  }
}
function ntReset(g){
  const n=g.night;if(!n)return;
  const b=g.byId[n.b];
  if(b){
    ntArea(n.type)?.reset?.(g,b,n);
    b.ntPose='';
    for(const e of g.units)if(e.ntOwner===n.b&&e.alive)m7Gone(e);
  }
  for(const p of g.party)delete p.ntMuteUntil;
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
// 首领因自身招式受到的伤害只扣首领血量，不给任一队员增加仇恨、伤害统计或吸血。
function ntBacklash(g,b,pct){
  if(b.alive&&g.state==='play'&&pct>0)
    dealDmg(g,null,b,b.hpMax*pct,{raw:1,khEcho:1,nocrit:1,ntMirror:1});
}
function ntPulse(g,b,pct){
  for(const u of g.party)if(u.alive && g.state==='play')raidHit(g,b,u,pct);
}

// 召唤物借用已加载的原画和基础动作，始终归属本场首领，不写入掉落或周进度。
function ntMinion(g,b,key,p,base,name,extra){
  if(!MOB[key]){
    const template=MOB[base];
    MOB[key]={...template,n:name,boss:0,raid:0,art:template.art.slice()};
  }
  const e=ntSpawn(g,b,key,p,extra);
  e.def={...e.def,n:name};e.name=name;
  return e;
}
function ntResult(g,yes,text,key){
  const n=g.night;
  if(yes){n.won++;n.streak=0}
  else{
    n.miss++;n.streak++;
    if(key)khReviewFault(g,key);
  }
  ntNote(g,yes,text);
}
function ntStart(g,b){
  if(g.night)ntReset(g);
  const type=b.mob,def=NT_CLOCK[type];
  const n=g.night={type,b:b.id,t0:g.t,stage:1,title:def[0],hero:roleOf(g.player),
    goal:'',until:0,marks:[],lines:[],zones:[],cast:null,cycle:0,streak:0,
    won:0,miss:0,failure:'',success:-99,fail:-99,weak:0,armor:0,add:[],
    next:g.t+def[1],lights:0,shards:0,wing:0,final:0};
  ntArea(type).start(g,b,n);
}
function ntRest(g,e){
  const n=g.night;
  if(!n||e.id!==n.b&&e.ntOwner!==n.b)return false;
  return ntArea(n.type)?.rest?.(g,g.byId[n.b],n,e)||false;
}
function ntTarget(g,u,tg){
  const n=g.night,b=g.byId[n.b];
  if(!b?.alive)return null;
  const next=ntArea(n.type).target?.(g,b,n,u,tg);
  if(next?.alive)return next;
  return tg?.ntOwner===b.id&&!tg.alive?b:null;
}
function ntSteal(g,u,a) {
  const n=g.night;
  if(n.type!=='nt_king'||u!==g.player||!a?.info)return;
  // 只记录已消费的流派强化。用技能自身的倍率、层数和投入衡量可反噬的威力。
  const p=g.khPathState, rank=p?.rank||1;
  n.memory={name:a.info.name,skill:a.info.id,role:roleOf(u),path:u.cls+'.'+p?.ti,
    power:clamp((a.mult||1)*(.88+.12*rank)+.05*((a.stacks||1)-1),1,2.2),t:g.t};
}

function ntDamage(g,src,tg,d,o={}){
  const n=g.night,b=g.byId[n.b];
  if(!b?.alive||!d||tg!==b&&tg.ntOwner!==b.id)return d;
  const custom=ntArea(n.type).damage;
  if(custom)d=custom(g,b,n,src,tg,d,o);
  if(!(d>0)||!b.alive)return 0;
  if(tg===b&&n.type!=='nt_dragon'){
    if(n.weak>g.t&&!o.khEcho)d*=n.weakK||1.38;
    if(n.armor>0){const absorbed=Math.min(n.armor,d);n.armor-=absorbed;d-=absorbed}
  }
  return Math.max(0,Math.round(d));
}
function ntBuddy(g,skip,side=0){
  const n=g.night;
  const pool=g.party.filter(u=>u.alive && u!==g.player && u!==skip && !(u.stun>0) &&
    (!side||n.split[side].includes(u.id)));
  return pool.find(u=>roleOf(u)==='dps'&&!CLS[u.cls]?.auto?.melee) || pool.find(u=>roleOf(u)==='dps') || pool[0];
}

function ntDuty(g,u){
  const n=g.night,b=g.byId[n.b];
  if(!b?.alive||!u.alive)return 0;
  const duty=ntArea(n.type).duty?.(g,b,n,u);
  if(duty)return duty;
  const m=n.cast?.orders?.[u.id];
  if(m&&!m.done){
    dutyHold(u);
    return moveTo(u,m.x,m.y,Math.max(8,m.r*.5))?2:1;
  }
  for(const z of n.zones){
    const d=dist(u,z);
    if(d>=z.r+8)continue;
    const dx=d?(u.x-z.x)/d:1,dy=d?(u.y-z.y)/d:0;
    const pos=ntNear(b,z.x+dx*(z.r+36),z.y+dy*(z.r+36),18);
    dutyHold(u);return moveTo(u,pos.x,pos.y,6)?2:1;
  }
  return 0;
}
function ntJob(g,b,kind,dur) {
  const n=g.night;
  const j=n.cast={kind,t0:g.t,until:g.t+dur,orders:{},marks:[]};
  n.cycle++;n.until=j.until;n.goal='';
  return j;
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

function ntTick(g,dt){
  const b=g.boss;
  if(!b?.alive||!b.combat||b.reset||!NT_CLOCK[b.mob]){
    if(g.night&&g.state==='play')ntReset(g);
    return;
  }
  if(g.night?.b!==b.id)ntStart(g,b);
  const n=g.night;
  if(!g.heroic&&b.enr&&g.t-b.combatT>b.def.enrage+8){
    ntWipe(g,'狂暴 · 永夜吞没全团');return;
  }
  if(n.until>0&&g.t>=n.until){n.until=0;n.goal=''}
  if(n.zones.length)ntZones(g,b,n);
  if(g.state!=='play')return;
  ntArea(n.type).tick(g,b,n,dt);
  if(g.night!==n)return;
  for(let i=n.marks.length-1;i>=0;i--){
    if(n.marks[i].until<=g.t)n.marks.splice(i,1);
  }
}

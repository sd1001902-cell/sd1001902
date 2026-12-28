// 五人秘境 15 层起，每张图一条走位规则，三场首领沿用。18 层尾王在半血附近再来一次，20 层前两王在空档补一轮，持续追踪位移的巴蛇除外。
// 只给当前地图里的首领实例排招，避免把技能冷却改进公共怪物模板。
const TW_HIGH_RULES={
  ruins:['聚星','三人进金圈'],
  xiong:['落羽','躲开火圈'],
  xuangong:['镜裂','离开紫带'],
  liubo:['回潮','贴近首领'],
  tiangui:['冰崩','退出冰圈']
};
function twHighSpawn(g,e,zone){
  if(!g.tw||!g.ks||e.kind!=='boss'||e.sumBy||!TW_HIGH_RULES[g.dgId])return;
  // 正确挡药要连续承受 18 跳。消去重复的层数加成，保留首领倍率、职业减伤和漏挡回血。
  if(e.mob==='yayu'){
    const m4=e.def.m4.map(a=>a.k==='elixir'?{...a,burn:a.burn/g.ks.dmgK}:a);
    e.def={...e.def,m4}
  }
  if(g.ks.lv<15)return;
  if(e.mob!=='gu')e.twHigh={zone,round:0,cast:null};
  const skill={tusk:'soak',bifang:'los',jiuweihu:'mirror',daxie:'shell',tg_dashe:'trail',tg_longchi:'seal'}[e.mob];
  if(!skill)return;
  const earlier=a=>{
    if(a.k!==skill)return a;
    const tuned={...a,first:a.first-5,cd:a.cd*.65};
    // 幻象爆炸按生命比例扣血，不能再叠层数把一次误击放大到满血致死。
    if(skill==='mirror')tuned.pop=a.pop/g.ks.dmgK;
    return tuned
  };
  for(const ab of e.abil)if(ab.a.k===skill){ab.a=earlier(ab.a);ab.t=ab.a.first}
  for(const field of ['m4','m5','m6'])if(e.def[field])e.def={...e.def,[field]:e.def[field].map(earlier)};
}
function twHighArena(g,p){
  const a=g.tw.arena;
  if(!a||g.boss?.mob!=='tg_jiufeng')return;
  p.x=clamp(p.x,a.x-a.w/2+p.r,a.x+a.w/2-p.r);
  p.y=clamp(p.y,a.y-a.h/2+p.r,a.y+a.h/2-p.r)
}
function twHighHit(g,e,p,pct){
  // av 会触发旧五人本的破绽叠层。先按独立百分比结算，再将实际损失列入地面招复盘。
  const hp=p.hp;
  dealDmg(g,e,p,p.hpMax*pct,{raw:1,ksAff:1,nocrit:1});
  ksReviewHurt(g,p,hp-p.hp,{av:1},e,hp)
}
function twHighWavePct(g){return .58+.024*clamp(g.ks.lv-15,0,5)}
function twHighTail(g,dt){
  // 沿用原扇形判定与预警。在通用地面结算前取走到期的摆尾，避免重复伤害。
  const i=g.zones.findIndex(z=>z.twTail&&z.t<=dt);
  if(i<0)return;
  const [z]=g.zones.splice(i,1),e=g.byId[z.s];
  if(!e?.alive||e.reset||!e.combat)return;
  ev(g,{k:'boom',x:z.x,y:z.y,r:z.r,kind:z.kind,a:z.a,half:z.half});
  for(const p of g.party)if(p.alive&&inZone(z,p.x,p.y,0))twHighHit(g,e,p,twHighWavePct(g))
}
// 巴蛇的路径由相接的小段组成。一次冲锋共享受击表，站在接缝上只扣一次血。
function twHighTrail(g,dt){
  for(let i=g.zones.length-1;i>=0;i--){
    const z=g.zones[i];
    if(!z.twTrailHits||z.t>dt)continue;
    g.zones.splice(i,1);
    const e=g.byId[z.s];if(!e?.alive||!e.combat||e.reset)continue;
    ev(g,{k:'boom',x:z.x,y:z.y,r:z.len,kind:z.kind,a:z.a,len:z.len,w:z.w});
    for(const p of g.party)if(p.alive&&!z.twTrailHits[p.id]&&inZone(z,p.x,p.y,0)){
      z.twTrailHits[p.id]=1;ev(g,{k:'m6trailHit',t:p.id,u:e.id});
      twHighHit(g,e,p,twHighWavePct(g));
      if(g.state!=='play')return
    }
  }
}
function twHighBusy(g,e){
  const m=g.m4,s=g.m5,v=g.m6;
  return e.bc||e.stun>0||e.swing||e.chain||e.fix||e.veil||e.addsN>0||
    g.twins?.some(p=>p.bc||p.down>0)||g.half||g.marks.length||g.beam||g.pads.some(p=>p.on)||
    m&&(m.grab||m.mir||m.charm||m.beam||m.chain||m.dive)||
    s&&(s.ring||s.bone||s.shell||s.foam.length||s.mark||s.tide)||
    v&&(v.still||v.seal||v.trail)||g.zones.some(z=>z.team===0)||g.ks.fire;
}
// 结算与预警共用完全相同的图形。圆心和紫带在首领起手时锁定，不追玩家。
function twHighSafe(p,a,margin=0){
  if(a.key==='xiong')return a.points.every(q=>dist(p,q)>a.r+margin);
  if(a.key==='xuangong')return Math.abs(p.x-a.x)>a.r+margin;
  if(a.key==='tiangui')return dist(p,a)>a.r+margin;
  return dist(p,a)<=a.r-margin
}
function twHighSpot(g,u,a){
  if(twHighSafe(u,a,6)&&!(g.m6&&m6InFire(g.m6,u.x,u.y,u.r)))return null;
  const test=p=>twHighSafe(p,a,12)&&twFree(g,...plane(u),...plane(p))&&
    !(g.m6&&m6InFire(g.m6,p.x,p.y,u.r+8))&&!g.ks.pools.some(q=>dist(p,q)<q.r+u.r)&&
    !g.zones.some(z=>z.team===0&&inZone(z,p.x,p.y,12));
  if(a.key==='ruins'||a.key==='liubo'){
    const l=dist(u,a)||1,k=(a.r-28)/l;
    const p={x:a.x+(u.x-a.x)*k,y:a.y+(u.y-a.y)*k};
    if(test(p))return p;
    if(test(a))return {x:a.x,y:a.y}
  }
  // 先取最近的安全点。入口桥可通行，但不将队友引回上一间。
  const start=datan2(u.y-a.y,u.x-a.x);
  for(const r of [54,92,135,186,245,310,370])for(let i=0;i<16;i++){
    const t=start+(i%2?-1:1)*Math.ceil(i/2)*TAU/16,p={x:u.x+r*dcos(t),y:u.y+r*dsin(t)};
    if(twRoom(p)===g.tw.where&&test(p))return p
  }
  return null
}
function twHighStart(g,e,h){
  const key=g.dgId,round=++h.round,dur=round===1?3.2:2.8;
  const live=g.party.filter(p=>p.alive),focus=live.find(p=>p===g.player)||live[0];
  const a=h.cast={key,round,x:e.x,y:e.y,dur,end:g.t+dur,react:{},spots:{},
    r:{ruins:130,xiong:86,xuangong:80,liubo:172,tiangui:158}[key]};
  if(key==='ruins'){
    const near=live.find(p=>p!==g.tank&&dist(e,p)<230)||e;
    a.x=near.x;a.y=near.y
  }else if(key==='xiong'){
    const others=live.filter(p=>p!==focus).sort((p,q)=>dist(q,focus)-dist(p,focus));
    a.points=[focus,...others.slice(0,round)].map(p=>({x:p.x,y:p.y}))
  }else if(key==='xuangong')a.x=focus.x;
  for(const p of live){
    const xp=khPartyAuto(g,p)?khPartyFamiliarity(g,p):6;
    a.react[p.id]=g.t+.85-.05*xp+g.rnd()*.4;
    if(khPartyAuto(g,p)&&g.rnd()<.19*(1-khCrewReduction(xp)/100))a.react[p.id]=a.end+1
  }
  // 普通读条共用引擎计时，预警不覆盖原机制。双禽只结算一次。
  for(const m of g.twins||[e]){
    m.bc={id:'twHigh',n:TW_HIGH_RULES[key][0],t:0,dur,intr:0,hard:1};
    m.act='cast';m.actT=0
  }
  ev(g,{k:'ksHigh',u:e.id,key,round})
}
function twHighTick(g,dt){
  const e=g.boss,h=e?.twHigh;
  // 挡药期间必须留在光束上。龙首噬等光束结束、队员有时间离开正面后再出。
  if(g.tw&&g.ks&&g.m4?.beam&&e?.mob==='yayu'&&e.alive&&e.combat&&!e.reset){
    const cone=e.abil.find(ab=>ab.a.k==='cone');
    if(cone)cone.t=Math.max(cone.t,g.m4.beam.t+1.5)
  }
  if(!h||!g.tw||g.state!=='play')return;
  if(!e.alive||!e.combat||e.reset||e.down>0||e.m6egg){
    h.cast=null;
    if(!e.combat||e.reset){h.round=0;h.end=0}
    return
  }
  const a=h.cast;
  if(!a){
    const next=h.round===0?g.t-e.combatT>=1.5:
      h.round===1&&e.hp<=e.hpMax*.55&&g.t-h.end>=8&&
      (h.zone===15?g.ks.lv>=18:g.ks.lv>=20&&e.mob!=='tg_dashe'&&e.hp>e.hpMax*.30);
    if(next&&!twHighBusy(g,e)&&g.party.some(p=>p.alive))twHighStart(g,e,h);
    return
  }
  if(g.t+1e-7<a.end)return;
  h.cast=null;h.end=g.t;
  const live=g.party.filter(p=>p.alive),outside=live.filter(p=>!twHighSafe(p,a));
  const stack=a.key==='ruins',ok=stack?live.length-outside.length>=Math.min(3,live.length):!outside.length;
  if(ok){
    // 原有冲撞、换羽、破壳、镇龙等更强增益优先，不能被短易伤覆盖。
    if(!g.twins&&!(e.vulnT>0)){e.vulnT=5;e.vulnK=1.12}
    h.good=g.t+1.2
  }else{
    // 18、19、20 层仅对失误逐层加罚，不叠加层伤或刑天。落羽、镜裂、回潮与冰崩只罚站错的人。
    const hurt=stack?live:outside,pct=(a.round===1?.33:.43)+.06*clamp(g.ks.lv-17,0,3);
    for(const p of hurt)twHighHit(g,e,p,pct)
  }
  ev(g,{k:'ksHighResult',u:e.id,key:a.key,round:a.round,ok,fail:ok?0:outside.length})
}
function twHighMove(g,u,foes){
  if(!g.tw||!(g.ks?.lv>=15)||u===g.player&&(!g.auto||g.manual))return false;
  const e=g.boss,a=e?.twHigh?.cast;
  // 潜渊躲开后继续停在圈外，不能冲锋或影步跳回去。
  if(g.m4?.dive){
    dutyHold(u);
    if(dutyStand(g,u)===1&&u.cast)cancelCast(g,u);
    return true
  }
  if(!a||!(g.t>=a.react[u.id])||!e.alive||!e.combat)return false;
  dutyHold(u);u.ai.goal=null;
  let p=a.spots[u.id];
  if(!p||p.at<=g.t)p=a.spots[u.id]={goal:twHighSpot(g,u,a),at:g.t+.2};
  const goal=p.goal,moving=goal&&!moveTo(u,goal.x,goal.y,5);
  if(moving&&u.cast&&!khMgDodge(g,u))cancelCast(g,u);
  const t=g.byId[u.target];
  if(t?.alive&&t.team===1&&t.combat)botAct(g,u,t,foes,!moving,true);
  return true
}
function twHighGround(c,g){
  const e=g.boss,a=e?.twHigh?.cast;
  if(!a||!e.alive||!e.combat)return;
  const good=a.key==='ruins'||a.key==='liubo',color=good?'#ffe08b':a.key==='xuangong'?'#e5a2ff':a.key==='tiangui'?'#95dbff':'#ff8963';
  c.save();c.strokeStyle=color;c.fillStyle=color+'42';c.lineWidth=2.5;
  if(a.key==='xuangong'){
    const x=W2S(a.x,a.y)[0],r=a.r*VIEW.z;
    c.fillRect(x-r,0,r*2,LH);c.strokeRect(x-r,-3,r*2,LH+6)
  }else for(const p of a.points||[a]){
    const [x,y]=W2S(p.x,p.y),r=a.r*VIEW.z;
    c.beginPath();c.ellipse(x,y,r,r*KY,0,0,TAU);c.fill();c.stroke();
    c.lineWidth=1.4;c.setLineDash([6,5]);
    c.beginPath();c.ellipse(x,y,r*.9,r*.9*KY,0,0,TAU);c.stroke();c.setLineDash([]);c.lineWidth=2.5
  }
  c.restore()
}
function twHighDraw(c,g){
  const e=g.boss,h=e?.twHigh,a=h?.cast;
  if(!h||!e.combat||!e.alive||HUD.mapBig||g.state!=='play')return;
  if(!a&&!(h.good>g.t))return;
  const safe=!a||twHighSafe(g.player,a),color=safe?'#90f4bd':'#ffd88d';
  const line=a?TW_HIGH_RULES[a.key][1]+'  '+Math.max(0,a.end-g.t).toFixed(1)+'秒':'化解成功';
  c.save();txt(c,line,LW/2,86,'700 14px '+FONT,color,'center',3.5);c.restore()
}

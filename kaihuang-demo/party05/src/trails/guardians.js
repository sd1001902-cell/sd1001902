// 每段通往首领的路上，只在一组现有驻军中指定头领。不按存活顺序补选，跳过后回头也不会换人。
function twGuardIndex(g,i){
  const s=groups[i];
  if(!g.tw||!g.ks||g.ks.lv<5||!s||s.extra)return -1;
  const zone=rooms[s[0]].zone;
  if(!((zone===6||zone===11)&&s.pack===1||zone===14&&s.pack===0))return -1;
  const ids=s[4].split(' ');
  // 优先已有精英，再选生命较高的近战，尽量不占用治疗怪的施法时间。
  let best=-1,value=-Infinity;
  for(const [j,id] of ids.entries()){
    const m=MOB[id];
    if(m.boss)continue;
    const score=(m.elite?1e6:0)+(m.ranged?0:1e5)+m.hp;
    if(score>value){value=score;best=j}
  }
  return best
}
function twGuardSpawn(g,e,i,slot){
  if(e.twGuard||slot!==twGuardIndex(g,i))return;
  const fraction=(g.ks.lv-5)/15;
  e.twGuard={wait:4.4-fraction,period:15-4*fraction,pct:.24+.21*fraction};
  e.elite=1;e.ksBig=1;e.name='头领·'+e.name;
  e.hp=e.hpMax=Math.round(e.hpMax*(1.12+.18*fraction));
  // 只放大当前单位的画稿，碰撞、施法距离、普通本模板都不变。
  const art=e.def.art.slice(),k=art[0]==='shard'?1:2;
  art[k]=(art[k]||1)*1.18;e.def={...e.def,art};
}
function twGuardTick(g,dt){
  if(!g.tw||!g.ks||g.ks.lv<5||!g.pull||g.state!=='play')return;
  for(const e of g.units){
    const a=e.twGuard;
    if(!a||!e.alive||!e.combat||e.reset)continue;
    a.wait-=dt;
    if(a.wait>0||e.bc||e.stun>0||e.swing||e.lock>0||g.units.some(m=>m.alive&&m.combat&&m.bc?.intr))continue;
    // 沿用现有可打断的全队读条。打断后眩晕、易伤和仇恨处理都由原技能路径执行。
    const dur=2.6;
    e.bc={id:'ks_jy',ks:1,twGuard:1,n:'怒号',t:0,dur,intr:1};
    e.act='cast';e.actT=0;e.wind=dur;a.wait=a.period;
    // 同场其他打断条晚一点起手，不抢同一个打断提示。
    for(const m of g.units)if(m.team===1&&m.alive&&m.combat&&m!==e)
      for(const ab of m.abil)if(ab.a.intr)ab.t=Math.max(ab.t,dur+.5);
    setIntrDuty(g,e);ev(g,{k:'ksGuardCast',u:e.id});
  }
}
function twGuardHit(g,e,c){
  ksReviewCast(g,c.n,false);ev(g,{k:'ksGuardHit',u:e.id});
  for(const u of g.party)if(u.alive)ksAffHit(g,e,u,e.twGuard.pct);
}
function twGuardDraw(c,g){
  if(!g.tw||!g.ks||g.ks.lv<5||HUD.mapBig||g.state!=='play')return;
  for(const e of g.units){
    if(!e.twGuard||!e.alive||e.reset)continue;
    const [x,foot]=W2S(e.x,e.y),y=foot-(utop(e)+8)*VIEW.z;
    if(x<10||x>LW-10||foot<8||y>LH-8)continue;
    // 从画面上沿进场时，把标记移到血条旁，避开顶部的目标与状态栏。
    const nearTarget=Math.abs(x-LW/2)<132&&g.byId[g.player.target]?.team===1;
    const ceiling=nearTarget?48:2;
    c.save();
    if(e.bc?.twGuard){
      const left=clamp(x-35,2,LW-72),top=y-19>=ceiling?y-19:Math.max(ceiling,y+7);
      rr(c,left,top,70,16,4);c.fillStyle='#22152e';c.fill();
      c.strokeStyle='#ffd570';c.lineWidth=1.5;c.stroke();
      c.fillStyle='#9a55cf';c.fillRect(left+2,top+2,66*e.bc.t/e.bc.dur,12);
      txt(c,'断怒号',left+35,top+12,'700 11px '+FONT,'#fff','center',2);
    }else{
      const cy=e.stun>0?y-22:y-11;
      if(cy<ceiling+7)c.translate(x+(x<LW/2?35:-35),Math.max(ceiling+7,y+2));
      else c.translate(x,cy);
      c.beginPath();c.moveTo(-8,-4);c.lineTo(-3,0);c.lineTo(0,-6);c.lineTo(3,0);
      c.lineTo(8,-4);c.lineTo(6,5);c.lineTo(-6,5);c.closePath();
      c.fillStyle='#ffda65';c.fill();c.strokeStyle='#512817';c.lineWidth=1.6;c.stroke();
      c.fillStyle='#c54326';c.fillRect(-1.5,0,3,3);
    }
    c.restore();
  }
}

/* 出手、飞行和落刃全取自本帧收到的事件及弹道。只把短暂的轨迹记到渲染缓存 RS。 */
const KH_OR_CONTACT={shadow:.235,knife:.15,return:.17,lamp:.28};
function khContactTimes(g){
  const me=g.player.id,events=g.ev;
  let beats;
  for(let i=0;i<events.length;i++){
    const a=events[i];
    if(a.k!=='khOr'||a.u!==me||!KH_OR_CONTACT[a.kind])continue;
    // 魂灯在伤害后才报，其他三件在伤害前报。只匹配同一目标的第一击，不延后普攻、毒或溅射。
    const step=a.kind==='lamp'?-1:1;
    for(let j=i+step;j>=0&&j<events.length;j+=step){
      const e=events[j];
      if(e.k==='sk'&&e.u===me&&e.id!=='p_soulburn')break;
      if(e.k!=='dmg'||e.s!==me||e.t!==a.t)continue;
      beats??=new Map();
      // 三影和飞刃会加强同一次处决，只出一个数，等最后一刀到。
      beats.set(e,Math.max(beats.get(e)||0,g.t+KH_OR_CONTACT[a.kind]));
      break
    }
  }
  return beats
}

// 复用轮廓，飞行中沿原弹道转向。火凤、巨型冰刺和普通炎弹、寒弹仍走各自的画法。
const KH_TRAIL_PATHS=new Map();
function khTrailPath(c,d,col,edge){
  let path=KH_TRAIL_PATHS.get(d);
  if(!path){path=new Path2D(d);KH_TRAIL_PATHS.set(d,path)}
  c.fillStyle=col;c.fill(path);
  if(edge){c.strokeStyle=edge;c.lineWidth=1.25;c.stroke(path)}
}
function khTrailBolt(c,p,x,y,a,z,under){
  const fire=p.k==='fire',full=!FX.low&&KH_DETAIL&&!under;
  c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);c.lineJoin='round';
  if(under)c.globalAlpha*=.75;
  if(fire){
    // 火舌围着炽白内核向后卷，尾焰随飞行轻摆。
    c.scale(1,1+Math.sin(NOW*23)*.07);
    khTrailPath(c,'M12 0Q9 -14 -7 -12L-24 -16L-16 -9Q-37 -11 -49 -4L-32 -2L-42 5Q-25 3 -19 9L-25 13Q10 17 12 0Z','#e94718','#702313');
    khTrailPath(c,'M10 -2Q4 -14 -12 -8L-6 -5L-31 -5L-15 1L-22 6Q6 16 10 -2Z','#ffad1c');
    khTrailPath(c,'M8 0Q6 -9 -8 -5L-2 -2L-15 1Q4 11 8 0Z','#fff6b1');
    if(full)khTrailPath(c,'M-20 -10L-38 -15L-29 -10ZM-31 8L-48 13L-34 12Z','#ffc949')
  }else{
    // 冰刺保留晶体棱面；玄霜的碎裂形态再多两片翼刺。
    if(p.khFrom==='m_shatter'){
      khTrailPath(c,'M3 0L-30 -13L-18 0L-30 13Z','#6cb9ff','#214b8c');
      khTrailPath(c,'M0 0L-27 -11L-13 -3ZM0 0L-27 11L-13 3Z','#eaffff')
    }
    khTrailPath(c,'M20 0L-11 -7L-22 -2L-15 6L-6 7Z','#398ad8','#123e78');
    khTrailPath(c,'M20 0L-11 -7L-8 -1L-15 6Z','#75dbff');
    khTrailPath(c,'M20 0L-11 -7L-21 -2L-10 -4ZM-10 -1L14 0L-13 3Z','#f0ffff');
    if(full)khTrailPath(c,'M-11 -6L-38 -10L-26 -6ZM-20 -1L-46 0L-26 1ZM-14 5L-36 10L-23 5Z','#8ee2ffe0')
  }
  c.restore();
  if(full)LIGHTS.push({x,y,r:(fire?42:28)*z,c:fire?'fire':'ice',a:.66})
}
function khIsTrailBolt(p){
  return p.k==='fire'&&p.khFrom==='m_pyro'&&!p.khBoost?.khPlume ||
    p.k==='ice'&&(p.khFrom==='m_ice'||p.khFrom==='m_shatter')
}

// 穿云箭是即时直线攻击。只在已有的 pierce 事件上画出一支出弦后穿透整条线的箭。
function khPierceTrail(g,e){
  const u=g.byId[e.u],mine=u===g.player;
  if(!u||!Number.isFinite(e.a)||!mine&&FX.low)return;
  const r=rs(g.player),shots=r.pierce||(r.pierce=[]);
  if(shots.length>=4){
    const i=shots.findIndex(q=>!q.mine);
    if(i<0&&!mine)return;
    shots.splice(Math.max(0,i),1)
  }
  const [x,y,h]=khFxAnchor(u,1,31,true);
  shots.push({x,y,h,dx:u.x+540*dcos(e.a)-x,dy:(u.y+540*dsin(e.a)-y)*KY,mine,start:g.t,stage:g.stage})
}
function khDrawPierce(c,q,t,z){
  const [X,Y]=W2S(q.x,q.y),L=Math.hypot(q.dx,q.dy),tip=L*Math.min(1,t/.14);
  const tail=L*Math.max(0,(t-.065)/.23);
  c.save();c.translate(X,Y-q.h*z);c.rotate(Math.atan2(q.dy,q.dx));c.scale(z,z);
  c.globalAlpha*=(q.mine?1:.32)*Math.min(1,(.29-t)*8);
  c.beginPath();c.moveTo(tail,0);c.lineTo(tip,-3);c.lineTo(tip,3);c.closePath();
  c.fillStyle='#54c5ffab';c.fill();c.beginPath();c.moveTo(tail,0);c.lineTo(tip,0);
  c.strokeStyle='#e9ffff';c.lineWidth=1.15;c.stroke();
  c.translate(tip,0);c.lineJoin='round';
  khTrailPath(c,'M11 0L-17 -9L-11 -2L-36 -2L-44 -6L-40 0L-44 6L-36 2L-11 2L-17 9Z','#76d8ff','#123b67');
  khTrailPath(c,'M10 0L-14 -7L-8 -1L-38 0L-7 1L-14 7Z','#ffffff');
  c.restore()
}

// 方向、长度、弧度、刃光色。战士斩杀、撕裂沿用单独的落刃和停顿。
const KH_TRAIL_EDGE={
  w_slash:[.68,86,14,'#efa467'],w_bash:[-.2,52,17,'#ffcd6a'],
  w_cleave:[1.08,109,19,'#ff9039'],w_rend:[-.83,83,12,'#ff8762'],w_bloodblade:[.32,98,22,'#ff7052'],
  pl_strike:[.95,80,16,'#ffdb60'],
  r_cut:[-.63,74,10,'#cfacff'],r_poison:[.39,57,14,'#9dda59'],r_kick:[-.15,55,9,'#ffd884'],
  r_exec:[.72,81,14,'#e796ed'],r_stab:[-.23,74,4,'#b8adff']
};
function khBladeTrail(g,id,target){
  const spec=KH_TRAIL_EDGE[id];
  if(!spec||!target||target.team===g.player.team)return;
  // 远程处决、三影有自己的收刀时刻，不提前在敌人身上补刀光。
  if(id==='r_exec'&&g.ev.some(e=>e.u===g.player.id&&e.k==='khOr'&&(e.kind==='knife'||e.kind==='shadow')))return;
  const p=g.player,r=rs(p),dir=target.x===p.x?r.dir||1:target.x<p.x?-1:1;
  const beat=khPoseQuick.has(id)?.069:FX.impact&&KH_SWING.has(id)?.186:.115;
  r.edge={spec,dir,pin:khFxLink(target),start:g.t,stage:g.stage,beat,cross:id==='r_exec'}
}
function khDrawEdge(c,g,q,t,al,z,under){
  if(t<q.beat*.36)return;
  const [a,length,w,col]=q.spec,[x,y,h]=khFxEndpoint(g,q.pin,al),[X,Y]=W2S(x,y);
  const p=clamp((t/q.beat-.36)/.92,0,1),fade=clamp((q.beat+.19-t)/.16,0,1);
  const cut=(angle,k)=>{
    c.save();c.rotate(angle);c.scale(k,k);c.translate(-length*.46,0);
    const end=length*(1-(1-p)**2),start=length*(1-fade)*.46,mid=(start+end)*.5;
    c.beginPath();c.moveTo(start,0);c.quadraticCurveTo(mid,-w*1.85,end,0);
    c.quadraticCurveTo(mid,-w*.46,start,0);c.fillStyle=under?'#ffd98a':col;c.fill();
    c.beginPath();c.moveTo(start,0);c.quadraticCurveTo(mid,-w*1.8,end,0);
    c.quadraticCurveTo(mid,-w*1.2,start,0);c.fillStyle='#fff8d9';c.fill();c.restore()
  };
  c.save();c.translate(X,Y-h*z);c.scale(q.dir*z,z);c.globalAlpha*=fade;
  cut(a,1);
  if(q.cross&&!FX.low)cut(-a,.87);
  c.restore()
}
function khSkillTrails(c,g,z,al,under){
  const r=rs(g.player),edge=r.edge,arrows=r.pierce,now=g.t+(g.state==='play'?al*TICK:0);
  if(edge){
    const age=now-edge.start;
    if(age<0||age>=edge.beat+.19||edge.stage!==g.stage)r.edge=null;
    else khDrawEdge(c,g,edge,age,al,z,under)
  }
  if(arrows)for(let i=arrows.length-1;i>=0;i--){
    const q=arrows[i],age=now-q.start;
    if(age<0||age>=.29||q.stage!==g.stage)arrows.splice(i,1);
    else khDrawPierce(c,q,age,z)
  }
}

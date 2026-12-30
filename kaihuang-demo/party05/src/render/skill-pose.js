/* 技能姿态跟随渲染事件。普攻也会写 atk/shoot，且会遗留上一次 actId。
   因此只认当前读条与 sk 事件。动作的长短不进入战斗时钟或技能队列。 */
const khPoseQuick=new Set(['h_quick','h_conc','r_cut','r_kick','w_bash','m_counter','r_step','m_blink']);
const khPoseHeavy=new Set(['w_quake','w_cleave','w_execute','w_army','w_wall','pl_ground','pl_storm','pl_ward','pl_hammer','r_exec','h_rain','h_locust','m_meteor','m_pyro','p_prayer','p_bloom']);
const khPoseMagic=new Set(['pl_light','pl_dawn','pl_corona','pl_ray','pl_bless','pl_ward','w_wall','w_reflect','w_mount','pl_shield','w_shout','w_taunt','pl_taunt','w_rage']);
function khGestureKind(cls,id){
  return cls==='hunter'?'shoot':cls==='priest'||cls==='mage'||cls==='warlock'||khPoseMagic.has(id)?'cast':'slash';
}
// 学了寒魄，寒弹的手势和手里的光用冰的。学了炎环，用火的
const khPoseId=(u,id)=>id==='m_bolt'&&u.flags?.t_frostbolt?'m_frostbolt':id==='m_ring'&&u.flags?.t_firering?'m_firering':id;
function khArmCue(G,u,id,target){
  if(!u.cls||!SK[id])return;
  const r=rs(u);
  const k=khGestureKind(u.cls,id);
  const read=r.reading===id;
  const dir=read&&target&&Math.abs(target.x-u.x)>1?Math.sign(target.x-u.x):0;
  if(dir)r.dir=dir;
  r.reading='';
  r.gesture={skill:khPoseId(u,id),k,start:G.t,read,dir,duration:read?.34:khPoseQuick.has(id)?.32:khPoseHeavy.has(id)?.55:.45};
}
function khSkillPose(G,u,r,al){
  if(!u.alive||u.act==='stag'||u.act==='die'||u.stun>0)return null;
  if(u.cast?.id){
    const cp=Math.min(1,Math.max(0,u.cast.t/Math.max(.001,u.cast.dur)));
    const bow=u.cls==='hunter';
    return {skill:khPoseId(u,u.cast.id),k:bow?'shoot':'cast',p:bow?.08+.414*cp:.08+.53*cp,charging:true}
  }
  const q=r.gesture;
  if(!q)return null;
  const dt=G.t-q.start+(G.state==='play'?al*TICK:0);
  if(dt<0||dt>=q.duration){r.gesture=null;return null}
  // 同一帧到达的普攻不能打断技能。读条完毕从松弦/施放帧续上，不二次蓄力。
  const k=q.k,contact=k==='cast'?.62:.5;
  let p;
  if(q.read)p=contact+(1-contact)*dt/q.duration;
  else{
    const stop=u===G.player&&k==='slash'&&q.duration>=.45&&FX.impact&&r.strikeUntil>NOW&&(u.act==='atk'||u.act==='bash');
    const beat=stop?.186:khPoseQuick.has(q.skill)?.069:k==='shoot'?.088:k==='cast'?.124:.115;
    const now=stop?khSwingTime(u,r,dt):dt;
    const at=now<beat ? now/beat : (now-beat)/(q.duration-beat);
    p=now<beat ? .10+(contact-.10)*at : contact+(1-contact)*at;
  }
  return {skill:q.skill,k,p:Math.min(1,p)}
}

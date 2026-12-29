/* 05 怪物显示。一个形态只有一份等比缩放，四个动作共用，禁止再套旧图框和 KH_BOSS_SIZE。 */
const khBeastMotion = (() => {
/* @include art/beasts/roster.js */
  const clamp01 = x => Math.max(0, Math.min(1, x));
  function pick(u) {
    if (!KH_DETAIL || !u?.mob || u.def?.sunk || u.team===0) return null;
    let id=u.mob;
    // 留给原机制的不可选中、替身与舞台演出。石像鬼进入战斗时 ntBroken 已是空对象。
    if (id==='nt_count' && u.ntPose==='hide') return null;
    if (id==='nt_rider' && u.rqFoot) id='nt_rider_foot';
    if (id==='nt_gargoyle' || id==='nt_twin') {
      if (u.ntPose==='stone') id+='_stone';
      else if (id==='nt_gargoyle' && u.ntBroken?.wing) id+='_broken';
    }
    const v=roster[id];
    return v && khBeastArt.ready(v) ? v : null;
  }
  function lift(u,v) {
    if (u.mob==='t_tuo' || u.ntPose==='stone' || u.ntPose==='down') return 0;
    return u.def?.art?.[4]?.lift ?? (v.fly ? Math.max(7, v.h*.135) : 0);
  }
  function floor(v,p) {
    if (!v.floor) return v.bottom+(v.dead-v.bottom)*clamp01((p-.13)/.50);
    const f=v.floor,a=p*(f.length-1),i=Math.min(f.length-2,Math.floor(a));
    return f[i]+(f[i+1]-f[i])*(a-i);
  }
  function action(v,u,r,an,t,at) {
    if (!u.alive) return ['death',clamp01(r.dead/.87)];
    if (u.ntPose==='stone') return ['idle',0];
    // 画稿在 60% 处击中。用当前招式的实际蓄力和收招时钟，忽略试演表的秒数。
    if (an?.an && !an.run) {
      const {W,R}=an.an, dt=an.t;
      return ['attack',dt<W ? .6*clamp01(dt/W) : .6+.4*clamp01((dt-W)/Math.max(.01,R))];
    }
    if (u.bc?.dur>0) return ['attack',.6*clamp01(u.bc.t/u.bc.dur)];
    // 普通远程在设置 shoot 的同一拍发射。没有独立 an 时，从出手帧开始收招。
    if (u.act==='shoot' && at<.32) return ['attack',.6+.4*clamp01(at/.32)];
    // act 可能一直保留到下一招，招式计时结束后仍须恢复走路或待机。
    if (/^(cast|raise|charge|roar|breath|cleave|atk|swing|bite|slam|claw|attack|spin)$/.test(u.act)) {
      const wind=/^(cast|raise|charge|roar|breath|cleave)$/.test(u.act) ? u.wind||.36 :
        (u.kind==='boss' && u.act==='atk' ? .42 : .22);
      if (at<wind+.32) return ['attack',at<wind ? .6*clamp01(at/wind) : .6+.4*clamp01((at-wind)/.32)];
    }
    if (an?.run || u.moving || r.mv>.36) {
      const distance=(u.walk||0)/.11;
      return ['move',an?.run&&!u.moving ? (t/v.move)%1 : (distance/v.step)%1];
    }
    return ['idle', (t/v.idle)%1];
  }
  function paint(c,v,x,y,k,dir,a,p,parts) {
    c.save();
    try {
      c.translate(x,y);
      c.scale(k*dir,k);
      c.translate(-v.cx,-(a==='death'?floor(v,p):v.bottom));
      c.lineCap=c.lineJoin='round';
      khBeastArt.draw(c,v,a,p,1,parts);
    } finally {c.restore()}
  }
  function unit(c,v,x,y,u,r,an,t,at,z) {
    const [a,p]=action(v,u,r,an,t,at);
    let up=lift(u,v);
    if (up && u.def.art[4]?.bob) up+=Math.sin(t*2.2)*4;
    if (a==='death') up*=1-clamp01((p-.13)/.50);
    c.save();
    if (u.ntPose==='down'&&!u.rqFoot) {
      c.translate(x,y);c.scale(1,.72);c.rotate(.11);c.translate(-x,-y);
    }
    paint(c,v,x,y-up*z,z*v.scale,an?.dir||r.dir||1,a,p,u.ntBroken);
    c.restore();
  }
  function portrait(c,id,w,h) {
    const v=pick({mob:id});
    if (!v) return false;
    const k=v.scale*Math.min(w*.84/v.w,h*.76/v.h);
    paint(c,v,w*.5,h*.87,k,1,'idle',0);
    return true;
  }
  return {pick,lift,action,unit,portrait};
})();

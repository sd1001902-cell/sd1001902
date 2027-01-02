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
  /* —— 小怪的小图（野外、五人本、秘境、团本）——
     身体只由怪种、动作和相位决定，所以一个动作分成几十格，每格第一次用到时照上面的画法画一次，以后直接贴。
     小图和当前镜头一比一，平时对齐到像素点贴，不发糊。首领、残躯照旧现画。
     一帧最多新画三格，没轮到的那只照旧现画。装满了只换掉几秒没用过的，换不出来也照旧现画。 */
/* @include art/beasts/bounds.js */
  const ACTS=['idle','move','attack','death'],ROOM=7500000,FRESH=3,tiles=new Map();
  let used=0,dens=0,want=0,wantAt=0,made=0,madeAt=-1;
  // 待机每秒十五格，走一步三十六格，出招三十一格（第十九格正好是击中），倒下二十一格。
  const cells=(v,a)=>a==='idle'?Math.max(16,Math.ceil(v.idle*15)):a==='move'?36:a==='attack'?31:21;
  function cell(v,a,p) {
    const n=cells(v,a),ring=a==='idle'||a==='move';
    return ring?[Math.round(p*n)%n,n]:[Math.round(clamp01(p)*(n-1)),n-1]
  }
  function drop(key,q) {used-=q.cv.width*q.cv.height;tiles.delete(key);q.cv.width=q.cv.height=1}
  function release() {for(const [key,q] of tiles)drop(key,q);used=0;dens=want=0}
  function stale(q) {return Math.abs(q.d-dens)>dens*.002}
  function tile(v,a,p,d) {
    // 镜头或清晰度刚变时先拿旧图顶着，稳住三分之一秒再按新尺寸重画。
    if (!dens) dens=want=d;
    else if (Math.abs(d-want)>want*.002) {want=d;wantAt=NOW}
    else if (dens!==want&&(NOW-wantAt>.34||NOW<wantAt)) dens=want;
    const [i,n]=cell(v,a,p),key=v.id+'/'+a+'/'+i;
    let q=tiles.get(key);
    if (q&&(NOW-q.at>.5||NOW<q.at)) {
      // 手机收走画布时小图会变空，重画一张。
      if (q.g.isContextLost?.()) {drop(key,q);q=null}
      else {q.at=NOW;tiles.delete(key);tiles.set(key,q)}
    }
    if (q&&!stale(q)) return q;
    if (madeAt!==NOW) {madeAt=NOW;made=0}
    if (made>=FRESH||Math.abs(d-dens)>dens*.002) return q&&q.d>d*.8&&q.d<d*1.25?q:null;
    const box=bounds[v.id][ACTS.indexOf(a)],ax=Math.ceil(-box[0]*d)+2,ay=Math.ceil(-box[1]*d)+2;
    const w=ax+Math.ceil(box[2]*d)+2,h=ay+Math.ceil(box[3]*d)+2;
    if (q) drop(key,q);
    for (const [old,o] of tiles) {
      if (used+w*h<=ROOM) break;
      if (NOW-o.at<4&&NOW>=o.at) return null;
      drop(old,o)
    }
    const cv=mkCv(w,h),g=cv.getContext('2d');
    if (!g) {cv.width=cv.height=1;return null}
    made++;used+=w*h;
    const s=d*v.scale,step=i/n;
    g.setTransform(s,0,0,s,ax,ay);
    g.translate(-v.cx,-(a==='death'?floor(v,step):v.bottom));
    g.lineCap=g.lineJoin='round';
    khBeastArt.draw(g,v,a,step);
    q={cv,g,ax,ay,d,at:NOW};tiles.set(key,q);return q
  }
  function stamp(c,v,x,y,z,dir,a,p) {
    const m=c===CX&&Object.hasOwn(bounds,v.id)&&typeof document!=='undefined'&&c.getTransform?.();
    if (!m) return false;
    const q=tile(v,a,p,z*PXS),flip=dir<0?-1:1;if (!q) return false;
    c.save();
    if (!m.b&&!m.c&&Math.abs(m.a-PXS)<1e-4&&Math.abs(m.d-PXS)<1e-4&&Math.abs(z*PXS-q.d)<q.d*.002) {
      c.setTransform(flip,0,0,1,Math.round(x*m.a+m.e),Math.round(y*m.d+m.f));c.drawImage(q.cv,-q.ax,-q.ay)
    } else {
      // 出招时整个身子在前扑、后仰，跟着变形贴。
      const k=z/q.d;c.translate(x,y);c.scale(flip*k,k);c.drawImage(q.cv,-q.ax,-q.ay)
    }
    c.restore();return true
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
    const dir=an?.dir||r.dir||1;
    if (!((G?.kind==='field'||G?.kind==='dungeon')&&u.kind!=='boss'&&!u.ntPose&&!u.ntBroken&&stamp(c,v,x,y-up*z,z,dir,a,p)))
      paint(c,v,x,y-up*z,z*v.scale,dir,a,p,u.ntBroken);
    c.restore();
  }
  function portrait(c,id,w,h) {
    const v=pick({mob:id});
    if (!v) return false;
    const k=v.scale*Math.min(w*.84/v.w,h*.76/v.h);
    paint(c,v,w*.5,h*.87,k,1,'idle',0);
    return true;
  }
  return {pick,lift,action,unit,portrait,paint,release,cell,box:id=>bounds[id],get room(){return [used,tiles.size]}};
})();

// 击杀当帧只取画面所需字段。下面的记录随场景销毁，不持有单位、场景或存档。
// 死亡中的前景只画一次。末帧到地面层后，人物和预警自然盖在它上面。
const fallingUnits=new WeakMap();
function fall(e,g){
  if(!e||typeof e.mob!=='string')return null;
  // 掉落凭据为轻量事件，不等于场景实体。仅在死亡这一拍按击杀坐标对应一次。
  const u=g?.units?.find(v=>v.team===1&&!v.alive&&v.mob===e.mob&&v.x===e.x&&v.y===e.y&&
    !fallingUnits.has(v))||e;
  const b=u.ntBroken,parts=b?{wing:!!b.wing,horn:!!b.horn,leg:!!b.leg}:null;
  const dir=(typeof RS!=='undefined'&&RS.get(u.id)?.dir)||(Math.cos(u.face)<0?-1:1);
  const s={mob:u.mob,dir,world:true,rqFoot:!!u.rqFoot,ntPose:u.ntPose,ntBroken:parts,
    age:0,last:0,done:false};
  fallingUnits.set(u,s);
  return s
}
function falling(u,r){
  const s=fallingUnits.get(u);
  if(!s||s.age>2)return false;
  if(s.ground)return 'ground';
  s.dir=r.dir||s.dir;s.last=s.age;
  if(r.dead>=.87)s.done=true;
  return true
}
function legacyPose(c,s,z){
  // 非新版图册里的野外变种继续走该物种的原画笔，保留诸如枯骨猲狙、披甲狌狌的区别。
  const key=s.mob,def=typeof MOB!=='undefined'&&Object.hasOwn(MOB,key)&&MOB[key];
  if(!def?.art||def.sunk)return false;
  const [type,id,mul]=def.art,dir=s.dir<0?-1:1;
  const u={mob:key,team:1,def,kind:def.boss?'boss':'mob',act:'die',r:def.r};
  const book=khBestiary.find(key);
  if(book){
    khBestiary.unit(c,0,0,book,u,{dir,mv:0},null,0,1,1,0,z);
    return true
  }
  if(type!=='dy'&&type!=='dyb')return false;
  const draw=type==='dy'?drawDy:drawDyBoss;
  draw(c,0,0,id,{variant:key,actor:u,s:(mul||1)*z*khBossSize(u),dir,act:'die',dead:1,t:0,at:1});
  return true
}
function landed(c,kind,t,glow,s,size){
  s.age=t;
  // 离屏、换阶段或当拍移除的单位不会继续走前景动画，留短暂宽限后直接显示终态。
  const stopped=t-s.last>.14;
  if(!s.done&&!stopped)return;
  s.ground=true;
  const v=khBeastMotion.pick(s),fit=v&&restFit[v.id];
  const z=typeof VIEW!=='undefined'&&VIEW.z>0?VIEW.z:1;
  const p=drops[kind],low=quiet();
  c.save();
  try{
    c.scale(100/size,100/size);
    if(fit){
      const [cx,cy,w,h]=fit,unit=z*v.scale;
      const floor=v.floor?.[v.floor.length-1]??v.dead;
      c.save();
      // 按原画笔的脚点和等比倍率反算缓存位置。不能再把宽翼、长尾和首领塞进标记框。
      if(s.dir<0)c.scale(-1,1);
      if(s.ntPose==='down'&&!s.rqFoot){c.scale(1,.72);c.rotate(.11)}
      const span=unit*Math.max(w/.91,h/.56);
      oval(c,(cx-v.cx)*unit,1,w*unit*.43,Math.min(10,h*unit*.13),'#17152966');
      c.translate((cx-v.cx)*unit,(cy-floor)*unit);c.scale(span/100,span/100);
      const b=s.ntBroken,mask=b?1+(b.wing?1:0)+(b.horn?2:0)+(b.leg?4:0):0;
      c.globalAlpha*=.91;
      tile(c,bodies,'field-'+v.id+'-'+mask,deadTile,{key:v.id,v,parts:b},kind==='boss'?352:192);
      c.restore()
    }else if(!legacyPose(c,s,z)){
      c.scale(size/100,size/100);deadPose(c,p,s);c.scale(100/size,100/size)
    }
    if(glow){
      // 标记沿短光束升到背线，保持在原脚点的点按范围内。
      const lift=fit?Math.max(0,Math.min(kind==='boss'?38:23,fit[3]*v.scale*z*.83)-size*(.21+.05*p.level)):0;
      // 暗托与亮边把标记从金甲、白羽和辉光中分离出来。
      const n=p.level,cy=-lift-size*(.21+.05*n),pulse=low?0:Math.sin(t*3.3);
      oval(c,0,cy,size*(.142+.05*n),size*(.13+.022*n),'#21152bc4');
      if(!low){
        oval(c,0,cy,size*(.20+.07*n+.02*pulse),size*(.19+.034*n),p.shade+'44');
        oval(c,0,0,size*.31,size*.06,p.shade+'77');
        c.fillStyle=p.glint+'99';c.fillRect(-.5-n*.2,cy,1+n*.4,-cy)
      }
      c.translate(0,-lift);c.scale(size/100,size/100);
      if(typeof glow==='number')c.globalAlpha*=Math.min(1,Math.max(0,glow));
      gleam(c,p,t,low)
    }
  }finally{c.restore()}
}

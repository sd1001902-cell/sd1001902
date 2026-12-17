/* 蔷薇内庭。幻棺和转镜是投向玩家视野的幻术，不进入仇恨表。
   只由战斗时钟推进。点选命中与绘制共用下方的投影原点，缩放、震屏都不改变机关。 */
function ntManorBegin(g,b,n){
  const p=g.player,late=b.hp<=b.hpMax*.50;
  if(b.mob==='nt_count'){
    // 第一轮两次换位，至少一次带动真棺。相邻双棺走不同弧线，中途绝不重叠。
    const swaps=late?4:g.heroic||n.cycle?3:2;
    const span=late?.76:swaps===3?.88:1.04;
    const j=ntJob(g,b,'coffin',1.5+span*swaps+3.4);
    j.coffins=[];j.cards=[-1,0,1].map((slot,id)=>({id,x:84*slot,y:0}));
    j.heart=Math.floor(g.rnd()*3);
    j.hide=g.t+1.5;j.ready=j.hide+span*swaps;
    j.pairs=[];j.span=span;j.step=0;j.broken=-1;
    const row=[0,1,2];
    let which=g.rnd()<.5?0:1;
    for(let i=0;i<swaps;i++){
      const a=row[which],d=row[which+1];
      j.pairs.push({a,d,left:which-1,arc:g.rnd()<.5?-1:1});
      row[which]=d;row[which+1]=a;which=i===0?1-which:g.rnd()<.5?0:1;
    }
    b.ntPose='hide';
    for(const s of [-1,1])ntSpawn(g,b,'nt_bat',ntNear(b,b.x+s*170,b.y-50),{hpK:.64});
    ntSay(g,'看清红心 · 记住这具棺',j.until);
    return;
  }
  // 直角镜阵。方向随机翻转，两次以上的镜阵可以预先调整还没照亮的镜子。
  const count=late?3:g.heroic||n.cycle?2:1;
  const sx=g.rnd()<.5?1:-1,sy=g.rnd()<.5?1:-1;
  const j=ntJob(g,b,'witch',4.4+count*1.15);
  const at=(x,y)=>({x:x*sx,y:y*sy});
  j.sun=at(-101,-33);j.dx=sx;
  j.eye=count===1?at(0,33):count===2?at(91,33):at(55,-33);
  j.mirrors=[at(count===3?-34:0,-33)];
  if(count>1)j.mirrors.push(at(count===3?-34:0,33));
  if(count>2)j.mirrors.push(at(55,33));
  for(const m of j.mirrors)m.slope=g.rnd()<.5?-1:1;
  ntManorRay(j);
  if(j.lit){
    j.mirrors[Math.floor(g.rnd()*count)].slope*=-1;
    ntManorRay(j);
  }
  // 复用失误后原有的封路惩罚。镜阵本身不要求站定。
  j.marks.push(ntNear(b,p.x,p.y));
  b.ntPose='cast';
  ntSpawn(g,b,'nt_choir',ntNear(b,b.x+180*sx,b.y-25),{hpK:.78});
  ntSay(g,'点斜镜转光 · 照亮紫眼',j.until);
}
// 沿当前方向找最近交点，镜面斜率 ±1 时交换两轴，再按斜率取符号。
function ntManorRay(j){
  let o=j.sun,dx=j.dx,dy=0;
  const objects=[...j.mirrors,j.eye];
  j.ray=[o];j.lit=false;
  for(let i=0;i<=j.mirrors.length;i++){
    let next=null,near=Infinity;
    for(const m of objects){
      const x=m.x-o.x,y=m.y-o.y,d=dx*x+dy*y;
      if(dx*y===dy*x && d>0 && d<near){near=d;next=m}
    }
    if(!next){
      j.ray.push({x:dx?dx*116:o.x,y:dy?dy*62:o.y});
      return;
    }
    j.ray.push(next);
    if(next===j.eye){j.lit=true;return}
    o=next;[dx,dy]=[dy*o.slope,dx*o.slope];
  }
}
function ntManorShuffle(g,j){
  const elapsed=(g.t-j.hide)/j.span;
  if(elapsed<0)return;
  // 直接跳过完整的拍子，低帧率也不会改变最终顺序。
  while(j.step<j.pairs.length && elapsed+1e-7>=j.step+1){
    const {a,d,left}=j.pairs[j.step++];
    j.cards[a].x=(left+1)*84;j.cards[d].x=left*84;
    j.cards[a].y=j.cards[d].y=0;
  }
  if(j.step===j.pairs.length)return;
  const {a,d,left,arc}=j.pairs[j.step],k=clamp(elapsed-j.step,0,1);
  const f=(1-dcos(k*PI))*.5,h=arc*dsin(k*PI)*32;
  j.cards[a].x=(left+f)*84;j.cards[d].x=(left+1-f)*84;
  j.cards[a].y=h;j.cards[d].y=-h;
}
function ntManorTick(g,b,n,j,dt){
  const t=g.t,p=g.player,coffin=j.kind==='coffin';
  if(j.winAt){
    if(t+1e-6>=j.winAt)ntClose(g,b,true,coffin?'红心击破 · 晚宴中断':'镜光反噬 · 乘隙输出');
    return;
  }
  if(coffin){
    ntManorShuffle(g,j);
    if(t>=j.ready && !j.still){
      j.still=true;ntSay(g,'棺已停 · 点出藏红心的棺',j.until);
    }else if(t>=j.hide && t<j.ready)n.goal='看清换位 · 停下再点';
  }
  // 无法操作时才允许伙伴代替。能行动的玩家始终自己点选。
  if(!p.alive || p.stun>0){
    j.unable=(j.unable||0)+dt;
    if(j.unable>=1.2 && (!coffin||j.still) && liveP(g).some(u=>u!==p&&!(u.stun>0))){
      ntClose(g,b,true,coffin?'队友接应 · 红心击破':'队友接应 · 镜光反噬');return;
    }
  }else j.unable=0;
  if(g.t+1e-6>=j.until || j.busted){
    ntClose(g,b,false,coffin?'晚宴完成 · 伯爵汲血':'镜光失控 · 远离碎片');return;
  }
  if(!coffin && j.mirrors.length>1 && !j.burn){
    if(t>=j.until-2){
      j.burn=true;
      ntSay(g,'暗光灼伤 · 还能转镜',j.until);
      if(p.alive)raidHit(g,b,p,.12);
    }else if(t>=j.until-3.6)n.goal='暗光将至 · 尽快照亮紫眼';
  }
}
function ntManorCenter(){
  return {x:(LW+SAFE.l-SAFE.r)*.5,y:Math.max(174,LH*.41)};
}
function ntManorTap(g,b,n,j,x,y,p){
  if(!j||g.state!=='play'||n.cast!==j||!b.alive)return false;
  const o=ntManorCenter(),pt=p?[p.x,p.y]:W2S(x,y);
  x=pt[0]-o.x;y=pt[1]-o.y;
  const coffin=j.kind==='coffin';
  const hit=(coffin?j.cards:j.mirrors).find(m=>Math.hypot(x-m.x,y-m.y)<=32);
  if(!hit)return false;
  if(g.t>=j.until||j.winAt||j.busted||!g.player.alive||g.player.stun>0||g.t<j.wait)return true;
  if(coffin){
    if(!j.still||hit.id===j.broken)return true;
    if(hit.id!==j.heart){
      if(j.broken!==-1){j.busted=true;return true}
      j.broken=hit.id;j.wait=g.t+.35;
      j.until=Math.max(g.t+1.7,j.until);
      ntSay(g,'假棺反噬 · 还能再选一次',j.until);
      raidHit(g,b,g.player,.15);
      return true;
    }
  }else{
    hit.slope*=-1;hit.flash=g.t+.25;
    j.wait=g.t+.1;
    ntManorRay(j);
    if(!j.lit)return true;
  }
  j.winAt=g.t+.34;
  n.goal=coffin?'抓住了 · 破棺':'紫眼贯穿';
  return true;
}
// 视野中的幻象保持固定尺寸，最小横屏下也保留直径 51 CSS 像素的点选区。
function ntManorDraw(c,g,n,j,b){
  const o=ntManorCenter(),t=g.t,ink='#180e1d',ivory='#fff2c5',gold='#ffc773';
  function trace(x,y,X,Y,col,w){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function poly(points,col,edge,w=1.5){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let k=2;k<points.length;k+=2)c.lineTo(points[k],points[k+1]);
    c.closePath();c.fillStyle=col;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  }
  function ring(x,y,r,col,edge,w=1.5){
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(col){c.fillStyle=col;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  }
  function flare(x,y,r,col){
    c.save();c.translate(x,y);c.scale(r,r);
    poly([0,-1,.18,-.2,.86,0,.18,.2,0,1,-.18,.2,-.86,0,-.18,-.2],col);
    c.restore();
  }
  function heart(){
    const k=1+.09*Math.cos(12*t);
    c.save();c.scale(k,k);
    ring(0,0,20,'#ff315f80','#ffd275',1);
    c.beginPath();c.moveTo(0,11);c.bezierCurveTo(-28,-8,-6,-18,0,-8);
    c.bezierCurveTo(6,-18,28,-8,0,11);c.fillStyle='#ff2548';c.fill();
    c.strokeStyle='#fff5ba';c.lineWidth=2.3;c.stroke();flare(-7,-6,3,'#fff');
    c.restore();
  }
  function coffin(m){
    c.save();c.translate(m.x,m.y);
    if(m.id===j.broken){
      ring(0,0,19,'#260f1dd6','#872b48');
      for(const s of [-1,1])trace(-8,-8*s,8,8*s,'#ff8298',3);
      c.restore();return;
    }
    const marked=(t<j.hide||j.winAt)&&m.id===j.heart;
    if(j.still||marked){
      const r=29+Math.sin(t*7);
      ring(0,0,r,'#421327bc',marked?ivory:gold,1.8);
      for(const k of [-1,1])flare(k*r,0,5,ivory);
    }else ring(0,0,29,'#140d19b5');
    poly([-12,24,-19,-13,-10,-25,10,-25,19,-13,12,24],'#603449',ink,4);
    poly([-10,22,-17,-13,-9,-23,9,-23,17,-13,10,22],'#531931','#dfa465',2);
    poly([-7,18,-13,-12,-7,-19,7,-19,13,-12,7,18],'#300f24','#ab5466');
    poly([-2,-15,2,-15,2,-7,9,-7,9,-3,2,-3,2,11,0,15,-2,11,-2,-3,-9,-3,-9,-7,-2,-7],gold);
    ring(0,-5,3,'#c52c47',ivory,1);
    if(marked){
      heart();
      if(!FX.low)for(let i=0;i<6;i++){
        const q=(i/6+t*.85)%1;
        flare((i%2?1:-1)*(20+Math.sin(7*q+i)*4),20-q*59,4,'#ff92a3');
      }
    }
    c.restore();
  }
  function mirrors(){
    const mcol=j.lit?'#9cffe1':'#90eaff';
    const eye=j.eye,sun=j.sun;
    for(let i=1;i<j.ray.length;i++){
      const a=j.ray[i-1],d=j.ray[i],end=!j.lit&&i===j.ray.length-1;
      trace(a.x,a.y,d.x,d.y,ink,8);
      trace(a.x,a.y,d.x,d.y,end?'#ff8571':gold,4.5);
      trace(a.x,a.y,d.x,d.y,ivory,1.8);
      const k=(t*1.6)%1;
      flare(lerp(a.x,d.x,k),lerp(a.y,d.y,k),6,'#fff');
      if(end)for(const s of [-1,1])trace(d.x-4,d.y-4*s,d.x+4,d.y+4*s,'#ff746c',2.8);
    }
    ring(sun.x,sun.y,15,'#60394a',ivory,1.6);
    flare(sun.x,sun.y,25,gold);ring(sun.x,sun.y,6,ivory,gold);
    for(const m of j.mirrors){
      const hit=j.ray.includes(m),k=m.slope;
      c.save();c.translate(m.x,m.y);
      ring(0,0,25,ink,hit?gold:'#bab1ed',1.8);
      ring(0,0,20,hit?'#3e3859':'#24213e','#756a9d',1);
      c.rotate(k*PI/4);
      poly([-22,0,-14,-5,14,-5,22,0,14,5,-14,5],mcol,'#f1fdff',1.8);
      trace(-14,2,14,2,'#5082aa',2);
      if(t<m.flash)ring(0,0,29,null,ivory,2);
      c.restore();
    }
    c.save();c.translate(eye.x,eye.y);
    ring(0,0,23,'#2a1738eb','#d3b0ff',1.6);
    c.beginPath();c.moveTo(-19,0);c.quadraticCurveTo(0,-23,19,0);
    c.quadraticCurveTo(0,23,-19,0);c.fillStyle='#eedaff';c.fill();
    ring(0,0,10,j.lit?'#8effd4':'#9f51df',ink);
    poly([0,-9,4,0,0,9,-4,0],ink);
    flare(-4,-5,4,'#fff');c.restore();
  }
  c.save();c.translate(o.x,o.y);c.lineCap='round';c.lineJoin='round';
  if(j.kind==='coffin'){
    trace(-112,0,112,0,'#3316259c',6);
    trace(-112,0,112,0,'#d99e84',1.4);
    for(const m of j.cards)coffin(m);
  }else mirrors();
  if(j.winAt){
    const p=j.eye||j.cards[j.heart],[x,y]=W2S(b.x,b.y),k=clamp(1-(j.winAt-t)/.34,0,1);
    const tx=lerp(p.x,x-o.x,k),ty=lerp(p.y,y-o.y-36,k);
    trace(p.x,p.y,tx,ty,'#faad67a0',10);trace(p.x,p.y,tx,ty,ivory,3);
    flare(tx,ty,20,'#fff');
  }
  c.restore();
}

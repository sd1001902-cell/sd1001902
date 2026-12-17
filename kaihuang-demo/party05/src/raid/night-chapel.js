/* 永夜 · 教堂。幽骑的判定跟随马头扫过的线段。闸链与彩窗固定在触控安全区，
   避免拉远镜头、屏幕震动、boss走位让按钮突然滑出手指。 */
const NT_CHIMES=['日','月','星'];
const NT_GLASS=['#ffbf58','#7ce8ff','#dd9aff'];
function ntChapelCue(i){
  if(typeof AC==='undefined'||!AC||!SND_ON||AC.state!=='running')return;
  if(i<0){sfx(i===-1?'clang':'warn',.55);return}
  const f=[523.25,659.26,783.99][i],route=KHS.route;
  try{
    KHS.route=KHS.cue;
    tone(f,f,.46,'sine',.23);
    tone(f*2,f*2,.21,'sine',.058,.015);
  }finally{KHS.route=route}
}
function ntChapelBegin(g,b,n){
  const late=b.hp<=b.hpMax*.5;
  if(b.mob==='nt_rider'){
    const j=ntJob(g,b,'horse',11);
    j.late=late;j.sweeps=0;j.hits=0;j.round=0;
    // ntClose 在这处召出头颅，错过两闸则留下断椅。
    j.marks.push({x:b.x,y:b.y});
    b.ntPose='dive';
    ntCavalry(g,b,j);
    return;
  }
  b.ntPose='cast';
  const j=ntJob(g,b,'note',late?9:7.8);
  j.seq=[0,1,2];j.reverse=late;j.index=0;j.listen=-1;j.bad=0;
  for(let i=2;i>0;i--){
    const k=Math.floor(g.rnd()*(i+1));
    [j.seq[i],j.seq[k]]=[j.seq[k],j.seq[i]];
  }
  // 残血加入回音。相邻音不同，逆奏与原旋律必然不同。
  if(late)j.seq.push(j.seq[0]);
  j.step=.71;j.first=g.t+.48;j.reply=j.first+j.seq.length*j.step+.18;
  ntSay(g,late?'记四声，随后倒序点彩窗':'记三声，随后依次点彩窗',j.reply);
}
function ntCavalry(g,b,j){
  const p=g.player.alive?g.player:ntBuddy(g)||b, a=b.arena;
  const lane=(j.sweeps===0)!==j.late?'x':'y', cross=lane==='x'?'y':'x';
  const wait=j.late?1.08:1.32, run=j.late?1.16:1.36;
  const q=j.wave={lane,cross,track:p[cross],dir:(g.night.cycle+j.sweeps)%2?1:-1,
    start:g.t,ride:g.t+wait,end:g.t+wait+run,hit:{},radius:j.late?67:56};
  j.sweeps++;
  q.from=a[lane]-q.dir*(a.r+55);
  q.to=a[lane]+q.dir*(a.r+55);
  q.pos=q.from;
  j.orders={};
  for(const u of g.party){
    if(!u.alive||u===g.player||Math.abs(u[cross]-q.track)>q.radius+20)continue;
    const safe=ntCavalryExit(b,u,q);
    ntOrder(g,u,{...safe,r:16});
  }
  ntSay(g,(lane==='x'?'上下躲横骑':'左右躲纵骑')+' · '+j.sweeps+'/2',q.end);
}
// 优先走较近的一边。靠墙时改选另一侧，投影回场内后仍判实际距离。
function ntCavalryExit(b,u,q){
  const prefer=u[q.cross]>=q.track?1:-1;
  let best;
  for(const side of [prefer,-prefer]){
    const v={x:u.x,y:u.y};
    v[q.cross]=q.track+side*(q.radius+60);
    const m=ntNear(b,v.x,v.y,38);
    if(Math.abs(m[q.cross]-q.track)>=q.radius+28)return m;
    best=m;
  }
  return best;
}
function ntGateStart(g,b,j){
  j.round++;j.wave=null;j.orders={};
  const a=b.arena,o={x:b.x,y:b.y};
  // 真身从当前地点冲过铁索，失败后沿原路回马。两端都在封场内。
  let end=j.gate?.origin;
  if(!end){
    const speed=g.night.cycle%2?1:-1;
    const ux=(a.x-o.x)*.8+speed*130,uy=(a.y-o.y)*.8+85;
    const d=len2(ux,uy)||1;
    end=ntNear(b,o.x+ux*300/d,o.y+uy*300/d,65);
    if(dist(o,end)<195)end=ntNear(b,o.x-speed*270,o.y-120,65);
  }
  const dur=j.late?2.3:2.72;
  j.gate={origin:o,end,start:g.t,stop:g.t+dur,
    x:(o.x+end.x)/2,y:(o.y+end.y)/2,progress:0,cut:false};
  j.until=j.gate.stop;
  b.face=datan2(end.y-o.y,end.x-o.x);
  ntSay(g,j.round===1?'铁链亮金时点断绳':'回马补救 · 金色再断绳',j.until);
}
function ntGateOpen(j){return j.gate.progress>=.27&&j.gate.progress<=.73&&!j.gate.cut}
function ntChapelTick(g,b,n,j,dt){
  const t=g.t;
  if(j.kind==='note'){
    const i=Math.floor((t-j.first)/j.step);
    if(i>=0&&i<j.seq.length&&i!==j.listen){
      j.listen=i;ntChapelFlash(g,j,j.seq[i],.52);
    }
    if(t>=j.reply&&!j.answering){
      j.answering=true;
      ntSay(g,j.reverse?'从末音倒着点彩窗':'按刚才的顺序点彩窗',j.until);
    }
    if(j.result||t>=j.until-1e-6){
      const yes=j.result===1;
      ntClose(g,b,yes,yes?'回奏破咒 · 抓紧爆发':j.bad>=2?'两次错音 · 全团失声':'漏音失声 · 没有奏完');
    }else if(!g.player.alive&&j.answering&&t>=(j.nextAid||j.reply+.8)&&ntBuddy(g)){
      // 阵亡后由仍能行动的同伴继续，不替存活玩家答题。
      ntChapelPress(g,j,ntNextChime(j));j.nextAid=t+.52;
    }
    return;
  }
  const q=j.wave;
  if(q){
    if(t<q.ride)return;
    const prev=q.pos;
    q.pos=lerp(q.from,q.to,clamp((t-q.ride)/(q.end-q.ride),0,1));
    for(const u of g.party){
      if(!u.alive||q.hit[u.id]||Math.abs(u[q.cross]-q.track)>q.radius||
         u[q.lane]<Math.min(prev,q.pos)-24||u[q.lane]>Math.max(prev,q.pos)+24)continue;
      q.hit[u.id]=1;
      if(u===g.player){
        j.hits++;
        ntSay(g,'遭幽骑践踏 · 快离开红道',q.end);
      }
      raidHit(g,b,u,u===g.player?.23:.105);
      if(g.state!=='play')return;
    }
    if(t>=q.end){
      if(j.sweeps===1)ntCavalry(g,b,j);
      else ntGateStart(g,b,j);
    }
    return;
  }
  const h=j.gate;
  if(!g.player.alive&&ntBuddy(g)&&ntGateOpen(j)&&h.progress>=.6)h.caught=true;
  if(h.caught){
    const drop=ntNear(b,b.x,b.y+54,38);
    Object.assign(j.marks[0],drop);
    ntClose(g,b,true,'铁索绊马 · 转火头颅');
    return;
  }
  const before=ntGateOpen(j);
  h.progress=clamp((t-h.start)/(h.stop-h.start),0,1);
  b.x=lerp(h.origin.x,h.end.x,h.progress);
  b.y=lerp(h.origin.y,h.end.y,h.progress);
  if(!before&&ntGateOpen(j))ntChapelCue(-2);
  if(t>=h.stop-1e-6){
    if(j.round===1){ntGateStart(g,b,j);return}
    Object.assign(j.marks[0],{x:h.x,y:h.y});
    ntClose(g,b,false,'错过两闸 · 避开断椅');
  }
}
function ntChapelFlash(g,j,i,dur){
  j.flash=i;j.flashEnd=g.t+dur;
  ntChapelCue(i);
}
function ntNextChime(j){return j.seq[j.reverse?j.seq.length-1-j.index:j.index]}
function ntChapelPress(g,j,i){
  if(i!==ntNextChime(j)){
    j.bad++;j.error=g.t+.62;
    if(j.bad>=2){j.result=-1;return}
    ntSay(g,'错一音 · 跟随亮窗补回',j.until);
    ntChapelFlash(g,j,ntNextChime(j),.7);
    return;
  }
  ntChapelFlash(g,j,i,.25);j.error=0;j.index++;
  if(j.index===j.seq.length)j.result=1;
  else g.night.goal=(j.reverse?'倒奏':'顺奏')+' · 已奏 '+j.index+'/'+j.seq.length;
}
function ntChapelPane(){
  return {x:(LW+SAFE.l-SAFE.r)*.5-9,y:LH-133-Math.max(0,SAFE.b-21)};
}
function ntChapelTap(g,b,n,j,x,y,p){
  if(!j||g.state!=='play'||n.cast!==j||!b.alive||!g.player.alive||g.player.stun>0)return false;
  const h=ntChapelPane();
  if(!p){const [sx,sy]=W2S(x,y);p={x:sx,y:sy}}
  const dx=p.x-h.x,dy=p.y-h.y;
  if(j.kind==='horse'){
    if(!j.gate||Math.abs(dx)>59||Math.abs(dy)>30)return false;
    if(j.gate.cut||j.gate.caught)return true;
    if(ntGateOpen(j)){
      j.gate.caught=true;
      ntChapelCue(-1);
    }else{
      j.gate.cut=true;
      ntSay(g,j.round===1?'断绳落空 · 等待回马':'断绳落空 · 开减伤',j.until);
    }
  }else if(j.kind==='note'){
    const i=Math.round(dx/72)+1;
    if(i<0||i>2||Math.abs(dx-72*(i-1))>33||Math.abs(dy)>36)return false;
    if(!j.answering||j.result||g.t>=j.until||g.t-j.lastKey<.10)return true;
    j.lastKey=g.t;
    ntChapelPress(g,j,i);
  }else return false;
  if(g.khDuty)khRaidActive(g);
  return true;
}

function ntChapelDraw(c,g,n,j,b){
  if(!j||!b.alive)return;
  c.save();
  c.lineJoin=c.lineCap='round';c.textAlign='center';c.textBaseline='middle';
  if(j.kind==='horse'){
    if(j.wave)ntCavalryDraw(c,g,j.wave);
    else if(j.gate)ntGateDraw(c,g,j);
  }else if(j.kind==='note')ntChoirDraw(c,g,j);
  c.restore();
}
function ntCavalryDraw(c,g,q){
  const xAxis=q.lane==='x',z=VIEW.z,waiting=g.t<q.ride;
  const pt=(along,side)=>xAxis?W2S(along,q.track+side):W2S(q.track+side,along);
  const [x,y]=pt(q.from,0),[ex,ey]=pt(q.to,0);
  const span=Math.hypot(ex-x,ey-y),w=q.radius*z*(xAxis?KY:1);
  const frac=clamp((g.t-q.start)/(q.ride-q.start),0,1);
  c.save();c.translate(x,y);c.rotate(Math.atan2(ey-y,ex-x));
  // 交错箭头标明实际推进方向。双边高亮条由外向内收窄。
  c.fillStyle='rgba(183,37,52,.31)';c.fillRect(0,-w,span,2*w);
  for(const s of [-1,1]){
    c.fillStyle='#ffab81';c.fillRect(0,s*w-1,span,2);
    c.fillStyle='rgba(255,106,73,.30)';c.fillRect(0,s*w*(1-frac),span,s*w*frac);
  }
  c.strokeStyle='#ffd2aa';c.lineWidth=2;c.globalAlpha=.87;
  for(let i=(g.t*58)%62;i<span-9;i+=62){
    c.beginPath();c.moveTo(i,-7);c.lineTo(i+9,0);c.lineTo(i,7);c.stroke();
  }
  if(!waiting){
    const at=span*(q.pos-q.from)/(q.to-q.from);
    c.fillStyle='rgba(104,246,239,.3)';c.fillRect(at-68,-w,68,w*2);
    c.fillStyle='#eaffea';c.fillRect(at-1.5,-w,3,w*2);
  }
  c.restore();
  if(waiting)return;
  for(const row of [-1,1]){
    const [hx,hy]=pt(q.pos,q.radius*.52*row);
    c.save();c.globalAlpha=.80;
    ntDrawMonster(c,hx,hy,'nt_rider',{t:g.t+.23*row,s:.32*z,dir:xAxis?q.dir:row,mv:1});
    c.restore();
  }
}
function ntGateDraw(c,g,j){
  const h=j.gate,ready=ntGateOpen(j),col=h.cut?'#ee876f':ready?'#ffda72':'#abe9f0';
  const dx=h.end.x-h.origin.x,dy=h.end.y-h.origin.y,d=len2(dx,dy)||1;
  const [x,y]=W2S(h.x,h.y),ax=-dy*99/d*VIEW.z,ay=dx*99/d*VIEW.z*KY;
  const [ox,oy]=W2S(h.origin.x,h.origin.y),[tx,ty]=W2S(h.end.x,h.end.y);
  c.save();c.strokeStyle='#9be5fb';c.lineWidth=2;
  c.setLineDash([6,6]);c.beginPath();c.moveTo(ox,oy);c.lineTo(tx,ty);c.stroke();c.restore();
  if(!h.cut){
    c.beginPath();c.moveTo(x-ax,y-ay-12);c.quadraticCurveTo(x,y+8,x+ax,y+ay-12);
    c.strokeStyle='#171a26';c.lineWidth=5;c.stroke();
    c.save();c.setLineDash([4,3]);c.strokeStyle=col;c.lineWidth=3;c.stroke();c.restore();
  }
  for(const s of [-1,1]){
    const px=x+s*ax,py=y+s*ay;
    c.fillStyle='#202238';c.fillRect(px-5,py-20,10,21);
    c.strokeStyle='#b88b50';c.lineWidth=1.6;c.strokeRect(px-5,py-20,10,21);
    c.beginPath();c.moveTo(px,py-29);c.lineTo(px+6,py-19);c.lineTo(px,py-10);c.lineTo(px-6,py-19);
    c.closePath();c.fillStyle=col;c.fill();c.stroke();
  }
  // 进度针与世界坐标使用同一插值，灰色阶段误切会失去本次机会。
  const pane=ntChapelPane();
  c.translate(pane.x,pane.y);
  rr(c,-60,-29,120,58,10);c.fillStyle=ready?'#5a341c':'#161e30';c.fill();
  c.strokeStyle=col;c.lineWidth=ready?2.5:1.3;c.stroke();
  c.fillStyle='#475167';c.fillRect(-48,-17,96,6);
  c.fillStyle='#ffcf58';c.fillRect(-48+96*.27,-17,96*.46,6);
  const ix=-48+96*h.progress;
  c.beginPath();c.moveTo(ix,-23);c.lineTo(ix+5,-15);c.lineTo(ix,-6);c.lineTo(ix-5,-15);c.closePath();
  c.fillStyle='#fff8dd';c.fill();c.strokeStyle='#251224';c.lineWidth=1;c.stroke();
  c.fillStyle=col;c.font='700 15px '+FONT;
  c.fillText(h.cut?'断绳落空':ready?'点此断绳':h.progress>.73?'错过闸门':'等亮金',0,9);
}
function ntChoirDraw(c,g,j){
  const pane=ntChapelPane();
  c.translate(pane.x,pane.y);
  const reply=j.answering,red=g.t<j.error;
  // 灯带显示当前拍和成功回奏的音数。播放结束后不保留答案。
  rr(c,-104,-60,208,99,10);c.fillStyle='rgba(16,16,35,.91)';c.fill();
  c.lineWidth=1.5;c.strokeStyle=red?'#ff8474':'#b7955e';c.stroke();
  c.font='700 12px '+FONT;c.fillStyle=red?'#ffaf93':'#ffe4ab';
  c.fillText(red?'补音':(reply?'点奏':'聆听')+(j.reverse?' · 倒序':' · 顺序'),-50,-47);
  for(let i=0;i<j.seq.length;i++){
    const x=18+i*21,active=!reply&&i===j.listen;
    c.beginPath();c.arc(x,-47,active?5.4:3.8,0,TAU);
    c.fillStyle=reply?(i<j.index?'#81ebbf':'#534d67'):active?NT_GLASS[j.seq[i]]:'#726284';
    c.fill();
  }
  for(let i=0;i<3;i++){
    c.save();c.translate((i-1)*72,1);
    const on=j.flash===i&&g.t<j.flashEnd,tint=NT_GLASS[i];
    if(on)c.translate(0,-3);
    c.beginPath();c.moveTo(-26,28);c.lineTo(-26,-8);
    c.quadraticCurveTo(-26,-23,0,-33);c.quadraticCurveTo(26,-23,26,-8);
    c.lineTo(26,28);c.closePath();
    c.fillStyle=on?tint:'#292440';c.fill();
    c.strokeStyle=on?'#fffbd7':reply?tint:'#827296';c.lineWidth=on?3:1.6;c.stroke();
    c.save();c.clip();c.strokeStyle=on?'#543a67':tint;c.globalAlpha=.34;c.lineWidth=1.4;
    c.beginPath();c.moveTo(-25,10);c.lineTo(0,-29);c.lineTo(25,10);
    c.moveTo(-25,-24);c.lineTo(0,14);c.lineTo(25,-24);c.stroke();c.restore();
    c.fillStyle=c.strokeStyle=on?'#1e1735':tint;c.lineWidth=1.8;
    c.beginPath();
    if(i===0){
      c.arc(0,-8,6,0,TAU);c.fill();c.beginPath();
      for(let k=0;k<8;k++){
        const v=k*TAU/8,dx=Math.cos(v),dy=Math.sin(v);
        c.moveTo(dx*9,-8+dy*9);c.lineTo(dx*12,-8+dy*12);
      }
      c.stroke();
    }else if(i===1){
      c.moveTo(5,-19);c.bezierCurveTo(-16,-19,-11,10,10,-4);
      c.bezierCurveTo(1,-1,-5,-12,5,-19);c.fill();
    }else{
      for(let k=0;k<10;k++){
        const v=k*PI/5-PI/2,r=k%2?5:12;
        c.lineTo(Math.cos(v)*r,-8+Math.sin(v)*r);
      }
      c.closePath();c.fill();
    }
    c.font='700 15px '+FONT;c.fillText(NT_CHIMES[i],0,15);
    c.restore();
  }
}

/* ================= 术士的战斗界面 =================
   七格魄画在血条下面。三咒、生魂、副兽的剩余时间直接画在各自的技能键上，换了键位也跟着走。
   只读战斗状态，不改任何数。竞技场和战场没有状态栏，靠的就是键上这几圈。 */
// 引导没有终点，进度条一直是满的
const khCastFrac=q=>q.chan?1:q.t/q.dur;

/* 七格魄：每格一魄，正在攒的那一格按小数填。能剥魂、能下令时整条亮起来，没开打就只是满着 */
function khWlMeter(c,G,P,x,y,w,h,t,ink){
  const max=KH_WL.need,gap=2,one=(w-gap*(max-1))/max,v=Math.max(0,Math.min(max,P.res)),order=P.wl.ti===1;
  const need=order?khWlCost(G,P,'wl_order'):max,hot=v>=need-1e-6&&P.wl.war,pulse=.5+.5*Math.sin(t*7);
  c.save();
  c.fillStyle='#0c0a11';c.fillRect(x,y,w,h);
  for(let i=0;i<max;i++){
    const X=x+i*(one+gap),f=Math.max(0,Math.min(1,v-i)),lit=f>=1-1e-6;
    c.fillStyle='#2b2238';c.fillRect(X,y,one,h);
    if(f>0){c.fillStyle=hot&&lit?'#d6a8ff':lit?'#a56bf0':'#7449ae';c.fillRect(X,y,one*f,h)}
    if(f>0){c.fillStyle='rgba(255,250,255,.26)';c.fillRect(X,y,one*f,h*.38)}
    if(f>0&&!lit){c.fillStyle='#e9d4ff';c.fillRect(X+one*f-1,y,1.4,h)}
  }
  // 爆发期间只要 4 魄，在第四格后面立一道金线
  if(need<max){c.fillStyle='#ffd766';c.fillRect(x+need*(one+gap)-gap-.4,y-1.5,2.8,h+3)}
  if(hot){
    c.strokeStyle='rgba(255,226,255,'+(.55+.45*pulse)+')';c.lineWidth=1.4;c.strokeRect(x-.6,y-.6,w+1.2,h+1.2);
    ink(c,order?'可以下令':'七魄已满',need<max?x+w*(need+max)/2/max:x+w/2,y+h-.6,'700 8.5px '+FONT,'#fff6ff','center',2.4)
  }else if(v<.05&&!P.cast?.chan)ink(c,'七魄',x+w/2,y+h-.6,'600 8.5px '+FONT,'#b9a6d2','center',2);
  c.restore()
}

/* 抽魂的引导条：整条常亮，光往自己这边流，一秒一股。没有读到头这回事 */
function khChanBar(c,P,x,y,w,h,t,ink){
  const col=SK[P.cast.id].col,flow=(P.cast.t/P.cast.dur)%1;
  c.save();
  rr(c,x,y,w,h,3);c.fillStyle='rgba(14,13,12,.9)';c.fill();c.strokeStyle='#b793e6';c.lineWidth=1.2;c.stroke();
  c.beginPath();c.rect(x+1,y+1,w-2,h-2);c.clip();
  c.fillStyle='#6a45a4';c.fillRect(x+1,y+1,w-2,h-2);
  for(let i=0;i<4;i++){
    const X=x+w*(i+1-flow)/3,g=c.createLinearGradient(X-w*.16,0,X+w*.1,0);
    g.addColorStop(0,col+'00');g.addColorStop(.42,col);g.addColorStop(1,col+'00');
    c.fillStyle=g;c.fillRect(X-w*.16,y+1,w*.26,h-2)
  }
  c.restore();
  ink(c,khOrCastName(P).n+' · 引导中',x+w/2,y+10.5,'600 10.5px '+FONT,'#fff','center',2.5)
}
function khChanRing(c,x,y,r,t){
  c.save();c.lineCap='round';
  c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle='rgba(192,140,255,.4)';c.lineWidth=2.4;c.stroke();
  c.strokeStyle='#f0dcff';c.lineWidth=2.6;
  for(let i=0;i<2;i++){const a=-t*3.4+i*PI;c.beginPath();c.arc(x,y,r,a,a+.9);c.stroke()}
  c.restore()
}

// 键外一圈剩余时间。快断时变红一闪一闪
function khWlRing(c,x,y,r,frac,col,late,t,thin){
  c.save();
  c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle='rgba(12,8,16,.88)';c.lineWidth=thin?4:5;c.stroke();
  if(thin&&!late)c.globalAlpha=.62;
  c.beginPath();c.arc(x,y,r,-PI/2,-PI/2+TAU*Math.max(.02,Math.min(1,frac)));
  c.strokeStyle=late&&Math.sin(t*13)>0?'#fff0e0':late?'#ff5a48':col;c.lineWidth=thin&&!late?2.2:3.2;c.stroke();
  c.restore()
}
// 键角上的小圆牌：写剩几秒，或者苦痛涨了几成
function khWlTag(c,s,x,y,col,ink,late,hot){
  c.save();c.font='700 10px '+FONTN;
  const w=Math.max(16,c.measureText(s).width+7);
  rr(c,x-w/2,y-7.5,w,15,7.4);c.fillStyle=late?'rgba(96,20,14,.96)':hot?'rgba(84,58,16,.96)':'rgba(16,11,22,.95)';c.fill();
  c.lineWidth=1.2;c.strokeStyle=late?'#ff8a70':hot?'#ffd766':col;c.stroke();
  ink(c,s,x,y+3.7,'700 10.5px '+FONTN,late?'#ffe2d6':hot?'#fff0b8':'#fff','center',0);
  c.restore()
}
/* 三咒成环的亮键：白芯粗圈，外面一层同色光一涨一缩 */
function khWlFlare(c,x,y,r,t,col){
  const k=.5+.5*Math.sin(t*7);
  c.save();c.strokeStyle=col;
  c.globalAlpha=.2+.22*k;c.lineWidth=12+4*k;c.beginPath();c.arc(x,y,r+3,0,TAU);c.stroke();
  c.globalAlpha=1;c.lineWidth=6;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
  c.strokeStyle='#fffbe8';c.globalAlpha=.7+.3*k;c.lineWidth=2.2;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
  c.restore()
}
function khWlGlow(c,x,y,r,t,rgb){
  const k=.5+.5*Math.sin(t*7);
  c.save();
  c.beginPath();c.arc(x,y,r+1,0,TAU);c.strokeStyle='rgba('+rgb+','+(.22+.2*k)+')';c.lineWidth=8;c.stroke();
  c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle='rgba('+rgb+','+(.75+.25*k)+')';c.lineWidth=2.6;c.stroke();
  c.restore()
}
// 亮键的名字等所有键画完再写，免得被旁边那个键的光盖住
const WL_TOP=[];
function khWlTop(c){for(const a of WL_TOP)khWlTag(c,...a);WL_TOP.length=0}
/* 一个术士技能键上的附加读数。foe 是自己当前的目标，换目标立刻换成那一个的 */
function khWlKey(c,G,P,id,x,y,r,t,ready,ink){
  const foe=G.byId[P.target],on=foe?.alive&&foe.team!==P.team?foe:null,R=r+4.2,col=SK[id].col;
  if(WL_CURSE[id]){
    if(!on)return;
    const b=hasBuff(on,id,P.id);
    if(!(b?.t>0)){      // 没挂上：留一圈虚线，提醒这个目标还缺这一道
      if(!on.combat)return;
      c.save();c.setLineDash([3,4.5]);c.beginPath();c.arc(x,y,R,0,TAU);c.strokeStyle=col;c.globalAlpha=.6;c.lineWidth=1.8;c.stroke();c.restore();
      return
    }
    // 亮着：不画倒计时，整圈发光，键顶写这一下叫什么。没亮的那圈细一些、暗一些，两种一眼分得开
    const lit=khReady(G,id,P);
    if(lit){
      khWlFlare(c,x,y,R,t,col);
      WL_TOP.push([WL_LIT[id].n+(lit.stacks>1?'×'+lit.stacks:''),x,y-r-4,col,ink,false,true]);
      return
    }
    const late=b.t<=3;
    khWlRing(c,x,y,R,b.t/WL_CURSE[id].dur,col,late,t,true);
    khWlTag(c,String(Math.ceil(b.t)),x-r*.86,y-r*.7,col,ink,late);
    if(id==='wl_pain'&&b.g>0)khWlTag(c,'+'+Math.round(KH_WL.pain.grow*100*b.g)+'%',x+r*.86,y-r*.72,col,ink,false,b.g>=KH_WL.pain.cap);
    return
  }
  if(id==='wl_plague'){      // 新目标缺咒、上一个目标的还能搬：提醒按它
    if(ready&&on?.combat&&(khWlCarry(G,P,on)?.length||0)>1){khWlGlow(c,x,y,R,t,'143,220,106');khWlTag(c,'搬咒',x,y-r-3,col,ink)}
    return
  }
  if(id==='wl_shell'){      // 三道生魂齐着，护体会把它们吃掉
    if(ready&&khWlFed(G,P))khWlTag(c,'吃魂',x,y-r-3,col,ink);
    return
  }
  if(id==='wl_drain'){
    const h=on&&hasBuff(on,'wl_husk',P.id),ends=(h?.ends||[]).filter(e=>e>G.t+1e-6).sort((a,b)=>b-a),max=KH_WL.husk.max;
    if(P.res>=KH_WL.need-1e-6&&!P.cast?.chan&&on&&P.wl.war)khWlGlow(c,x,y,R,t,'214,168,255');      // 魄满了没在抽，提醒接着抽
    if(!ends.length)return;
    const low=ends[ends.length-1]-G.t,late=low<=1.5,full=ends.length>=max,seg=TAU/max,cut=.13;
    c.save();
    for(let i=0;i<max;i++){
      const a=-PI/2+cut/2+i*seg+.32,left=ends[i]?Math.min(1,(ends[i]-G.t)/KH_WL.husk.dur):0;
      c.beginPath();c.arc(x,y,R,a,a+seg-cut);c.strokeStyle='rgba(12,8,16,.9)';c.lineWidth=6;c.stroke();
      if(left>0){c.beginPath();c.arc(x,y,R,a,a+(seg-cut)*Math.max(.06,left));c.strokeStyle=full?'#fff0c4':'#d9c4ff';c.lineWidth=4;c.stroke()}
    }
    c.restore();
    khWlTag(c,ends.length+'道 '+Math.ceil(low)+'秒',x,y-r-3,'#d9c4ff',ink,late,full&&!late);
    return
  }
  const k=id==='wl_zheng'?'zheng':id==='wl_bifang'?'bi':'';
  if(k||id==='wl_pounce'){
    const a=khReady(G,id,P);
    if(a?.data?.wlEcho||a?.data?.wlRush){
      // 变招借用原键，仍占公共冷却。外圈显示触发倒计时，副兽在场秒数移到左侧。
      if(P.gcd>0){
        c.save();c.beginPath();c.moveTo(x,y);c.arc(x,y,r,-PI/2,-PI/2+TAU*Math.min(1,P.gcd/GCD));c.closePath();
        c.fillStyle='rgba(0,0,0,.34)';c.fill();c.restore()
      }
      const hint=k==='zheng'?'单体':k==='bi'?'群攻':'追击',left=a.until-G.t;
      WL_TOP.push([hint+' '+Math.ceil(left),x,y-r+1,a.info.color,ink,left<=2,true]);
      const b=k&&khWlHas(P,k);
      if(b?.left>0)WL_TOP.push([String(Math.ceil(b.left)),x-r*.96,y-r*.27,col,ink,b.left<=4]);
      return
    }
  }
  if(k){
    const b=khWlHas(P,k);if(!(b?.left>0))return;
    const late=b.left<=4;
    khWlRing(c,x,y,R,b.left/KH_WL.life,col,late,t);
    khWlTag(c,String(Math.ceil(b.left)),x-r*.86,y-r*.7,col,ink,late);
    return
  }
  if(id==='wl_order'&&ready&&P.wl.war)khWlGlow(c,x,y,R-.6,t,'255,196,107')
}

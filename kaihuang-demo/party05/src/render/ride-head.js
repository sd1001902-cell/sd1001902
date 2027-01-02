/* 断首归身的画面。头到身子的虚线、魂线、挡线站位、身子往哪拖，全照 raid/ride-head.js 的真实状态画。
   距离分三档：青色还远，橙色该跑快点，红色快碰上了。除了颜色，线也越来越粗、身子脚下的圈开始跳。 */
const RH_INK='#0b0f18c8';
const rhTone=d=>d>330?['#86f7e6','#2fd6c033',4]:d>RH_NEAR?['#ffc65c','#f5a02a3d',5.5]:['#ff6350','#f0301f55',7.5];
function rhChevron(c,x,y,f,s,col,a=1){
  c.save();c.translate(x,y);c.scale(1,KY);c.rotate(f);c.globalAlpha*=a;
  c.beginPath();c.moveTo(-s,-s);c.lineTo(s*.5,0);c.lineTo(-s,s);
  c.lineJoin='round';c.lineWidth=s*.95;c.strokeStyle=RH_INK;c.stroke();
  c.lineWidth=s*.52;c.strokeStyle=col;c.stroke();c.restore()
}
function rhStroke(c,x,y,X,Y,w,col,dash,off=0){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);
  c.lineCap='round';c.lineWidth=w+4;c.strokeStyle=RH_INK;c.stroke();
  if(dash){c.setLineDash(dash);c.lineDashOffset=off}
  c.lineWidth=w;c.strokeStyle=col;c.stroke();c.setLineDash([])
}
function rhGround(c,g,b,t){
  const q=g.rideQuest,h=q?.head,a=rhHead(g),z=VIEW.z;
  if(q?.kneel>g.t){
    // 跪地那几秒脚下一圈金线往里收，收完就站起来。
    const k=(q.kneel-g.t)/rhCfg(g).kneel;
    ntDisk(c,b,b.r+46,'#ffdf7a','#f6b73a2e',3);ntDisk(c,b,b.r+8+38*k,'#fff3c0',null,2)
  }
  if(!h||!a)return;
  const d=dist(a,b)||1,cx=(b.x-a.x)/d,cy=(b.y-a.y)/d,L=h.link;
  const [col,fill,w]=rhTone(d),[x0,y0]=W2S(a.x+cx*24,a.y+cy*24),[x1,y1]=W2S(b.x-cx*RH_TOUCH,b.y-cy*RH_TOUCH);
  const beat=d<RH_NEAR?.5+.5*Math.sin(t*13):0;
  // 身子脚下这一圈就是碰上的距离。
  ntDisk(c,b,RH_TOUCH+beat*7,col,fill,2.5+beat*2.5);
  const hold=rhHolder(g,b,h);
  if(!L&&!hold&&g.t>h.go){
    // 头前面这一截会撞人。
    const wide=a.r+15,far=Math.min(98,d-RH_TOUCH),P=(u,v)=>W2S(a.x+cx*u-cy*v,a.y+cy*u+cx*v);
    if(far>20){
      c.beginPath();c.moveTo(...P(8,-wide));c.lineTo(...P(far,-wide*.5));c.lineTo(...P(far,wide*.5));c.lineTo(...P(8,wide));c.closePath();
      c.fillStyle='#ff4b3a4a';c.fill();c.lineWidth=1.6;c.strokeStyle='#ff8d78';c.stroke()
    }
  }
  if(d>RH_TOUCH+40&&!(L&&g.t>=L.on)){
    rhStroke(c,x0,y0,x1,y1,w,col,[13,10],-t*46);
    const n=Math.max(1,Math.min(4,Math.round(d/190))),f=datan2(cy,cx);
    for(let i=0;i<n;i++){
      const k=((i+t*.55)%n+.35)/n;if(k>1)continue;
      rhChevron(c,lerp(x0,x1,k),lerp(y0,y1,k),f,(8+w)*Math.max(.8,z*1.5),col)
    }
  }
  if(L){
    const u=g.byId[L.by],blk=g.byId[L.blk],me=g.player;
    if(g.t>=L.on){
      const to=blk?.alive?blk:b,[X,Y]=W2S(to.x-cx*(to===b?30:8),to.y-cy*(to===b?30:8)),green=to===b;
      // 没人挡是绿的，一路流进身子；有人挡就断在他身上，变成金的。
      rhStroke(c,x0,y0,X,Y,10+2*Math.sin(t*17),green?'#54e87a':'#ffc44d');
      rhStroke(c,x0,y0,X,Y,3.4,'#fbfff0',[16,12],-t*120);
      if(green)for(let i=0;i<3;i++){
        const k=(t*.9+i/3)%1,x=lerp(x0,X,k),y=lerp(y0,Y,k);
        c.strokeStyle='#0f3a1c';c.lineWidth=6;c.beginPath();c.moveTo(x-7,y);c.lineTo(x+7,y);c.moveTo(x,y-7);c.lineTo(x,y+7);c.stroke();
        c.strokeStyle='#d5ffd9';c.lineWidth=2.8;c.stroke()
      }
    }
    if(u?.alive&&L.blk!==u.id){
      const p=rhBlockSpot(g,b,h,u),mine=u===me,[X,Y]=W2S(p.x,p.y);
      ntDisk(c,p,24+3*Math.sin(t*9),mine?'#ffe066':'#cfe9ff',mine?'#ffcf3f66':'#9fd0ff26',mine?4:2);
      if(mine){
        const [ux,uy]=W2S(me.x,me.y);
        if(len2(X-ux,Y-uy)>26)rhStroke(c,ux,uy,X,Y,3,'#ffe066',[7,7],-t*40);
        txt(c,'站这里挡',X,Y+24*z+15,'700 13px '+FONT,'#ffeb9c','center',3.5)
      }
    }
  }
  if(hold){
    // 拽着它的坦克和头之间一条金链，剩多少时间链子就有多粗。
    const [X,Y]=W2S(hold.x,hold.y),k=clamp((h.grip.end-g.t)/h.grip.all,0,1);
    rhStroke(c,...W2S(a.x,a.y),X,Y,2.5+4*k,'#ffd766',[7,6],-t*30)
  }
  // 自己管哪一边，脚下三道箭头就指着该往哪带。
  const mine=g.player.alive&&(b.target===g.player.id?h.way&&g.t-h.way.t<.2?[b,h.way.a]:null:hold===g.player?[a,(p=>datan2(p.y-a.y,p.x-a.x))(rhFar(b,a))]:null);
  if(mine){
    const [o,f]=mine;
    for(let i=0;i<3;i++){
      const k=82+((i+t*1.5)%3)*30,[x,y]=W2S(o.x+dcos(f)*k,o.y+dsin(f)*k);
      rhChevron(c,x,y,f,11*Math.max(.8,z*1.5),'#ffe27a',clamp((k-76)/26,.2,1))
    }
  }
}
// 固定镜头要照顾到的那一头：拖身子的看断首在哪，拽断首的看身子在哪，去挡线的看站位，其他人看断首。
function rhSight(g,p,b){
  const h=g.rideQuest.head,a=rhHead(g);
  if(!a)return;
  if(h.link?.by===p.id)return rhBlockSpot(g,b,h,p);
  return isTank(g,p)&&b.target!==p.id&&!rhSolo(g)?b:a
}
function rhTop(c,g,b,t){
  const q=g.rideQuest,h=q?.head,a=rhHead(g),z=VIEW.z;
  for(const f of q?.fx||[])rhFx(c,g,f);
  if(!h||!a)return;
  const [ax,y]=W2S(a.x,a.y),d=dist(a,b),[col]=rhTone(d),top=Math.max(112,y-62*z-12),k=clamp(a.hp/a.hpMax,0,1),W=78;
  // 右上角有「集火断首」按钮，头飞到那边时，血条贴着按钮左边画。
  const x=top<160?Math.min(ax,LW-310):ax;
  // 头上的血条单独画大，和首领血条分得开。
  c.fillStyle='#0c0e16e0';c.fillRect(x-W/2-2,top-2,W+4,10);
  c.fillStyle='#4b2a2a';c.fillRect(x-W/2,top,W,6);c.fillStyle=col;c.fillRect(x-W/2,top,W*k,6);
  const hold=rhHolder(g,b,h),dazed=g.t<h.daze&&!h.link,hit=d<RH_NEAR&&!h.link,
    duty=!hold&&!h.link&&g.t>h.go&&isTank(g,g.player)&&g.player.alive&&b.target!==g.player.id&&!rhSolo(g);
  txt(c,hold?'拽住了 '+Math.max(0,h.grip.end-g.t).toFixed(1):duty?'嘲讽它，往外拽':dazed?'愣住了':(hit?'快碰上了 ':'断首 ')+Math.ceil(k*100)+'%',x,top-6,'700 13px '+FONT,hold?'#ffe38a':dazed?'#bff6ff':hit||duty?'#ff9c86':'#fff1cf','center',3.5);
  const L=h.link;
  if(!L)return;
  const blk=g.byId[L.blk],left=Math.max(0,(g.t<L.on?L.on:L.end)-g.t).toFixed(1),mid=W2S((a.x+b.x)/2,(a.y+b.y)/2);
  txt(c,g.t<L.on?'魂线 '+left:blk?'挡住了 '+left:'没人挡 · 在回血 '+left,mid[0],mid[1]-13,'700 13px '+FONT,g.t<L.on?'#ffe9a8':blk?'#ffd675':'#8dffa6','center',3.5);
  if(blk?.alive&&g.t>=L.on){
    const [X,Y]=W2S(blk.x,blk.y),n=L.n[blk.id]||0,hot=n>=4,me=blk===g.player;
    txt(c,(me?'你在挡 ':'挡线 ')+(hot?'· 快换人':'×'+n),X,Y-56*z-8,'700 '+(me?14:12)+'px '+FONT,hot?'#ff8a72':'#ffe7a0','center',3.5)
  }
}
// 碎、合体、拽住、撞人各一小段，按发生的时刻算，不进粒子池。
const RH_FX={break:1,join:1.25,grip:.6,bump:.45,rise:.9};
function rhFx(c,g,f){
  const age=g.t-f.t,life=RH_FX[f.k];
  if(!(age>=0&&age<life))return;
  const k=age/life,z=VIEW.z,[x,y]=W2S(f.x,f.y);
  c.save();c.globalAlpha*=1-k*k;
  if(f.k==='join'||f.k==='break'||f.k==='rise'){
    const bad=f.k==='join',R=(bad?620:f.k==='rise'?120:210)*z*rqSoft(k);
    c.lineWidth=(bad?15:9)*(1-k)+2;c.strokeStyle=bad?'#ff4b38':'#8efbe8';
    c.beginPath();c.ellipse(x,y,R,R*KY,0,0,TAU);c.stroke();
    if(f.k==='break'){
      for(let i=0;i<14;i++){
        const a=i*2.4,v=(60+i*13%90)*z*rqSoft(k),s=(4+i%4*2)*(1-k*.5);
        c.save();c.translate(x+Math.cos(a)*v,y+Math.sin(a)*v*KY-46*z*Math.sin(k*PI));c.rotate(a+k*7);
        c.fillStyle=i%3?'#a9c0cc':'#6ff5e2';c.fillRect(-s,-s*.6,s*2,s*1.2);c.restore()
      }
    }
    txt(c,bad?'头身合体！':f.k==='break'?'碎了 · 全力打骑士':'断首飞出',x,y-96*z-24*k,'700 '+(bad?21:16)+'px '+FONT,bad?'#ff8b78':'#c9fff3','center',4)
  }else{
    c.lineWidth=5*(1-k)+1;c.strokeStyle=f.k==='bump'?'#ff7a5e':'#c8f7ff';
    const R=(f.k==='bump'?46:64)*z*(.4+k);c.beginPath();c.ellipse(x,y-16*z,R,R*KY,0,0,TAU);c.stroke()
  }
  c.restore()
}

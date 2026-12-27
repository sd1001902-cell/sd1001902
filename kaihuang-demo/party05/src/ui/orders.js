// 轮盘沿用逻辑画布和 PT。点开、点选，或按住划到按钮松手。标点另需一次战场轻点。
// 指针归属互斥，取消事件、失焦、换局、回拖都不会发令。
const KH_ORDER_KEYS=[
  ['focus','集火','#ffad87'],['gather','集合','#75eed8'],['spread','分散','#92d6ff'],
  ['guard','团减','#f8dc95'],['hold','留爆发','#dcb3ff'],['burst','爆发','#ff9679']
];
function khWheelLayout(g){
  // 指挥位置固定。减员时撤退仍使用左侧旗帜。
  const R=LW-SAFE.r,x=R-233,y=161-Math.max(0,SAFE.b-7);
  const btn={x:R-48,y:122};
  const keys=KH_ORDER_KEYS.map(([key,label,color],i)=>{
    const a=(i-1.5)*PI/3;
    return {key,label,color,x:x+dcos(a)*84,y:y+dsin(a)*78};
  });
  keys.push({x,y,key:'cancel',label:'撤令',color:'#f5e5cf'});
  return {x,y,btn,keys};
}
function khWheelHit(p,layout){
  return layout.keys.find(v=>Math.abs(p.x-v.x)<=34&&Math.abs(p.y-v.y)<=22)?.key;
}
function khWheelState(g){
  if(g.khWheel&&(HUD.mapBig||!khOrderReady(g)||g.t>=g.khWheel.end))g.khWheel=null;
  return g.khWheel;
}
function khWheelPress(g,p,e,phase){
  const w=g.khWheel;
  PT.set(e.pointerId,{role:'orders',phase,w,x:p.x,y:p.y});
  w.pointer=e.pointerId;
  try{CV.setPointerCapture(e.pointerId)}catch{}
}
function khOrderDown(g,p,e){
  if(!khOrderReady(g))return false;
  const w=khWheelState(g),l=khWheelLayout(g);
  if(Math.abs(p.x-l.btn.x)<=40&&Math.abs(p.y-l.btn.y)<=20){
    if(w){g.khWheel=null;return true}
    g.khWheel={end:g.t+6};
    khWheelPress(g,p,e,'open');
    return true;
  }
  if(!w||w.pick||w.pointer!=null)return false;
  if(p.x<SAFE.l+160&&p.y>LH-165)return false;
  w.hover=khWheelHit(p,l);
  if(!w.hover){
    g.khWheel=null;
    // 轻点空白处只关轮盘。另一个手指仍可移动和施放技能。
    return ![...HUD.btn,HUD.cyc,HUD.pot,HUD.buff].some(q=>Math.hypot(q.x-p.x,q.y-p.y)<=q.r+5);
  }
  khWheelPress(g,p,e,'choose');
  return true;
}
function khOrderPointDown(g,p,e){
  const w=khWheelState(g);
  if(!w?.pick||w.pointer!=null)return false;
  if(p.x<SAFE.l+160&&p.y>LH-165)return false;
  khWheelPress(g,p,e,'point');
  return true;
}
function khOrderPointerMove(g,r,p){
  if(r.w!==g.khWheel)return;
  if(Math.hypot(p.x-r.x,p.y-r.y)>14)r.drag=true;
  if(r.phase!=='point')r.w.hover=khWheelHit(p,khWheelLayout(g));
}
function khOrderPointerUp(g,r,e){
  if(!g||r.w!==khWheelState(g))return;
  const w=r.w;
  g.khWheel=null;
  if(!live()||e.type!=='pointerup')return;
  const p=toLog(e),tap=!r.drag&&Math.hypot(p.x-r.x,p.y-r.y)<=14;
  if(r.phase==='open'&&tap){delete w.pointer;g.khWheel=w;return}
  if(r.phase==='point'){
    if(!tap)return;
    const [x,y]=bpTurn(p.x-LW/2,p.y-LH/2,-bpAngle(g));
    khRaidOrder(g,'gather',{x:CAM.x+(x-CAM.sx)/VIEW.z,y:CAM.y+(y-CAM.sy)/(VIEW.z*KY)});
    return;
  }
  const layout=khWheelLayout(g),key=khWheelHit(p,layout);
  if(!key||r.phase==='choose'&&(!tap||key!==khWheelHit(r,layout))||key==='cancel'&&r.phase!=='choose')return;
  if(key==='gather'&&raidFighting(g)){g.khWheel={pick:true,end:g.t+6};return}
  khRaidOrder(g,key);
}
function khOrderMark(c,g,q,label,col){
  const [sx,sy]=W2S(q.x,q.y),[dx,dy]=bpTurn(sx-LW/2,sy-LH/2,bpAngle(g)),x=LW/2+dx,y=LH/2+dy;
  if(x<SAFE.l||x>LW-SAFE.r||y<55||y>LH-35)return;
  c.beginPath();c.ellipse(x,y,23,15,0,0,TAU);
  c.strokeStyle='#141313';c.lineWidth=4;c.stroke();c.strokeStyle=col;c.lineWidth=2;c.stroke();
  txt(c,label,x,y-20,'700 13px '+FONT,col,'center',3);
}
function khDrawOrders(c,g){
  const w=khWheelState(g);
  if(!khOrderReady(g)||HUD.mapBig)return;
  const a=g.khOrder,l=khWheelLayout(g),b=l.btn;
  const parts=[];
  const add=(o,name)=>{if(o)parts.push(name+Math.max(1,Math.ceil(o.end-g.t))+'s')};
  add(a?.focus,'集火');
  add(a?.move,a?.move?.job?'补位':a?.move?.key==='spread'?'分散':'集合');
  add(a?.rescue,a?.rescue?.key==='tank'?'保T':'群疗');
  add(a?.offense,a?.offense?.key==='hold'?'留':'爆发'+(a?.offense?.used||0)+'人 ');
  add(a?.guard,a?.guard?.cast?'团减':'待命');
  c.save();
  if(a?.move?.key==='gather')khOrderMark(c,g,a.move,'集合','#75eed8');
  if(a?.focus&&g.byId[a.focus.id]?.alive)khOrderMark(c,g,g.byId[a.focus.id],'集火','#ffad87');
  function box(o,width,height,label,col,active){
    rr(c,o.x-width/2,o.y-height/2,width,height,8);
    c.fillStyle=active?'#64482b':'rgba(23,22,27,.94)';c.fill();
    c.lineWidth=active?2:1;c.strokeStyle=active?'#fff0c1':col;c.stroke();
    txt(c,label,o.x,o.y+5,'700 14px '+FONT,col,'center',2);
  }
  box(b,76,34,w?'取消':'指挥','#f2d08e',!!w||!!parts.length);
  if(w&&!w.pick){
    c.beginPath();c.arc(l.x,l.y,96,0,TAU);
    c.fillStyle='rgba(15,13,19,.8)';c.fill();c.strokeStyle='#c69b61';c.lineWidth=1;c.stroke();
    for(const k of l.keys)box(k,64,38,k.label,k.color,k.key===w.hover);
  }else{
    const cells=khTacticCells(g);
    for(const o of cells)if(o.pick)khTacticDraw(c,g,o);
    const rows=[];
    if(w?.pick)rows.push('轻点地面 · 标记集合点');
    else if(a?.note)rows.push(a.note.msg);
    if(parts.length)rows.push(parts.slice(0,2).join('  '));
    if(parts.length>2)rows.push(parts.slice(2,4).join('  '));
    if(parts.length>4)rows.push(parts.slice(4).join('  '));
    if(cells.length)rows.splice(1);
    const x=b.x-(cells.length?85:45);
    c.font='700 12px '+FONT;c.textAlign='right';c.textBaseline='middle';
    rows.forEach((s,i)=>{
      const y=cells.length?156:b.y+(i-(rows.length-1)/2)*17,len=Math.min(148,c.measureText(s).width+10);
      rr(c,x-len,y-8,len,17,3);c.fillStyle='rgba(12,13,18,.86)';c.fill();
      c.fillStyle=i===0?'#ffe2a6':'#ffefd4';c.fillText(s,x-5,y,138);
    });
  }
  c.restore();
}

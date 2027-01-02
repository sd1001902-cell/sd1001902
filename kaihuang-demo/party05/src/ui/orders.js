// 轮盘沿用逻辑画布和 PT。点开、点选，或按住划到按钮松手。标点另需一次战场轻点。
// 指针归属互斥，取消事件、失焦、换局、回拖都不会发令。
const KH_ORDER_KEYS=[
  ['focus','集火','#ffad87'],['gather','集合','#75eed8'],['spread','分散','#92d6ff'],
  ['guard','团减','#8fd8ff'],['burst','爆发','#ff9679']
];
// 秘境沿用同一个盘：拉几组、绕行、集火、跟我走。
const KS_ORDER_KEYS=[
  ['pull1','拉一组','#ffe0a0'],['pull2','拉两组','#ffd08a'],['pull3','拉三组','#ffb877'],
  ['skip','绕行','#92d6ff'],['focus','集火','#ffad87'],['follow','跟我走','#75eed8']
];
// 玩家自己当坦克，「跟我走」没有意义，换成去打首领。
const KS_TANK_KEYS=KS_ORDER_KEYS.map(k=>k[0]==='follow'?['boss','打首领','#ff9a7c']:k);
const KH_ORDER_ART={focus:'tx_h1b',gather:'tx_p13',spread:'tx_h39',guard:'sx_guard',burst:'m_ignite'};
function khWheelLayout(g){
  // 指挥位置固定。减员时撤退仍使用左侧旗帜。
  const R=LW-SAFE.r,x=R-233,y=161-Math.max(0,SAFE.b-7);
  const btn={x:R-48,y:122};
  const ks=!!g?.ks;
  if(ks)btn.y=ksInfoSide()?103:130;      // 贴着小地图。平板上秘境信息在中间，再往下让一格
  const keys=(ks?khLeadMine(g)?KS_TANK_KEYS:KS_ORDER_KEYS:KH_ORDER_KEYS).map(([key,label,color],i)=>{
    const a=ks?(i-1.5)*PI/3:-PI/2+i*TAU/5;
    return {key,label,color,x:x+dcos(a)*84,y:y+dsin(a)*78};
  });
  keys.push({x,y,key:'cancel',label:'撤令',color:'#f5e5cf'});
  return {x,y,btn,keys};
}
function khWheelHit(p,layout){
  return layout.keys.find(v=>Math.abs(p.x-v.x)<=34&&Math.abs(p.y-v.y)<=22)?.key;
}
function khWheelState(g){
  if(g.khWheel&&(HUD.mapBig||!khOrderOn(g)||g.t>=g.khWheel.end))g.khWheel=null;
  return g.khWheel;
}
function khWheelPress(g,p,e,phase){
  const w=g.khWheel;
  PT.set(e.pointerId,{role:'orders',phase,w,x:p.x,y:p.y});
  w.pointer=e.pointerId;
  try{CV.setPointerCapture(e.pointerId)}catch{}
}
function khOrderDown(g,p,e){
  if(!khOrderOn(g))return false;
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
  if(!g.ks&&key==='gather'&&raidFighting(g)){g.khWheel={pick:true,end:g.t+6};return}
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
  if(!khOrderOn(g)||HUD.mapBig)return;
  const a=g.khOrder,l=khWheelLayout(g),b=l.btn;
  const parts=[];
  const add=(o,name)=>{if(o)parts.push(name+Math.max(1,Math.ceil(o.end-g.t))+'s')};
  add(a?.focus,'集火');
  add(a?.move,a?.move?.job?'补位':a?.move?.key==='spread'?'分散':'集合');
  add(a?.rescue,a?.rescue?.key==='tank'?'保T':'群疗');
  // 号令在走就写还剩几秒。单叫的技能照旧写「待命」「几人」。
  const rally=k=>khRallyLeft(g,k)>0;
  for(const k of ['burst','guard'])if(rally(k))parts.push(KH_RALLY.name[k]+' '+Math.ceil(khRallyLeft(g,k))+'s');
  if(!rally('burst'))add(a?.offense,'爆发'+(a?.offense?.used||0)+'人 ');
  if(!rally('guard'))add(a?.guard,a?.guard?.cast?'团减':'待命');
  if(g.ks&&g.tw.skip?.size){
    parts.push('绕 '+g.tw.skip.size+' 组');
    for(const i of g.tw.skip){const e=khLeadPack(g,i).sort((a,b)=>dist(a,g.player)-dist(b,g.player))[0];if(e)khOrderMark(c,g,e,'绕行','#92d6ff')}
  }
  c.save();
  if(a?.move?.key==='gather')khOrderMark(c,g,a.move,'集合','#75eed8');
  if(a?.focus&&g.byId[a.focus.id]?.alive)khOrderMark(c,g,g.byId[a.focus.id],'集火','#ffad87');
  // 乌木牌铜边，跟小窗的按钮一个料子。按着的那块换成朱漆。
  function box(o,width,height,label,col,active,face){
    const x=o.x-width/2,y=o.y-height/2,wood=c.createLinearGradient(0,y,0,y+height);
    for(const [k,v] of active?[[0,'#a5532d'],[.75,'#772919'],[1,'#843a23']]:[[0,'#4a3a2b'],[.72,'#241b15'],[1,'#36281d']])wood.addColorStop(k,v);
    rr(c,x-1.5,y-1.5,width+3,height+3,6);c.fillStyle='rgba(12,8,6,.92)';c.fill();
    rr(c,x,y,width,height,5);c.fillStyle=wood;c.fill();
    c.lineWidth=active?2:1.2;c.strokeStyle=active?'#ffe2a0':'#b58c54';c.stroke();
    c.beginPath();c.moveTo(x+5,y+1.6);c.lineTo(x+width-5,y+1.6);c.lineWidth=1;c.strokeStyle='rgba(255,241,190,.2)';c.stroke();
    if(!face){txt(c,label,o.x,o.y+5,'700 14px '+FONT,col,'center',2);return}
    const icon=KH_ORDER_ART[o.key],iy=y+13.5;
    const pull=/^pull(\d)/.exec(o.key)?.[1];
    if(pull||o.key==='skip'||o.key==='follow'||o.key==='boss')ksOrderArt(c,o.key,o.x,iy,+pull);
    else if(icon)drawSkillTile(c,icon,o.x,iy,.86,'#e8d8ac');
    else{
      // 撤令画一个叉。
      c.beginPath();c.arc(o.x,iy,10.5,0,TAU);c.fillStyle='#3a1812';c.fill();c.lineWidth=1.3;c.strokeStyle='#e8d8ac';c.stroke();
      c.beginPath();for(const k of [-1,1]){c.moveTo(o.x-4.6*k,iy-4.6);c.lineTo(o.x+4.6*k,iy+4.6)}
      c.lineCap='round';c.lineWidth=3.4;c.strokeStyle='#ff9a80';c.stroke();
    }
    txt(c,label,o.x,y+height-5,'700 13px '+FONT,active?'#fff2cc':col,'center',2.4);
    if(!KH_RALLY.name[o.key])return;
    // 号令正在走：牌子边上一圈亮边慢慢走完。没好：压暗，中间写还要几秒。
    const on=khRallyLeft(g,o.key),wait=khRallyWait(g,o.key);
    if(on>0){
      rr(c,x-1,y-1,width+2,height+2,6);c.lineWidth=3;c.strokeStyle=col;c.stroke();
      c.fillStyle=col;c.fillRect(x+4,y+height-3.4,(width-8)*on/KH_RALLY.span,2.4);
      txt(c,Math.ceil(on)+'',x+width-9,y+14,'700 14px '+FONTN,'#fff6d8','center',3)
    }else if(wait>0){
      rr(c,x,y,width,height,5);c.fillStyle='rgba(8,7,6,.66)';c.fill();
      txt(c,Math.ceil(wait)+'秒',o.x,y+height/2+6,'700 16px '+FONTN,'#f4e6c4','center',3)
    }
  }
  box(b,76,34,w?'取消':'指挥','#f2d08e',!!w||!!parts.length);
  if(w&&!w.pick){
    const silk=c.createRadialGradient(l.x,l.y,20,l.x,l.y,96);
    silk.addColorStop(0,'rgba(46,34,25,.9)');silk.addColorStop(1,'rgba(16,12,10,.82)');
    c.beginPath();c.arc(l.x,l.y,96,0,TAU);
    c.fillStyle=silk;c.fill();c.strokeStyle='#1a100a';c.lineWidth=4;c.stroke();c.strokeStyle='#b58c54';c.lineWidth=1.6;c.stroke();
    c.beginPath();c.arc(l.x,l.y,91,0,TAU);c.strokeStyle='rgba(181,140,84,.35)';c.lineWidth=1;c.stroke();
    for(const k of l.keys)box(k,66,42,k.label,k.color,k.key===w.hover||g.ks&&k.key==='pull'+khLeadCount(),true);
  }else{
    const cells=g.ks?[]:khTacticCells(g);
    for(const o of cells)if(o.pick)khTacticDraw(c,g,o);
    const rows=[];
    let tone='#ffe2a6';
    if(g.ks){const n=a?.note?{s:a.note.msg,col:'#ffe2a6'}:ksOrderNote(g);if(n){rows.push(n.s);tone=n.col}}
    else if(w?.pick)rows.push('轻点地面 · 标记集合点');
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
      c.fillStyle=i===0?tone:'#ffefd4';c.fillText(s,x-5,y,138);
    });
  }
  c.restore();
}

// 秘境盘上的小图：一组怪画成一颗红点团，绕行是绕开红点的箭头，跟我走是脚印后面跟着人。
function ksOrderArt(c,key,x,y,n){
  c.save();
  c.beginPath();c.arc(x,y,10.5,0,TAU);c.fillStyle=key==='skip'?'#12283a':key==='follow'?'#0f2f2a':'#3a1410';c.fill();c.lineWidth=1.3;c.strokeStyle='#e8d8ac';c.stroke();
  const mob=(a,b,r)=>{c.beginPath();c.arc(a,b,r,0,TAU);c.fillStyle='#ff5a44';c.fill();c.lineWidth=.9;c.strokeStyle='#ffd2b0';c.stroke()};
  c.lineCap='round';c.lineJoin='round';
  if(n){const at=n===1?[[0,0]]:n===2?[[-4,0],[4,0]]:[[0,-3.8],[-4.2,3],[4.2,3]];for(const [a,b] of at)mob(x+a,y+b,n===1?4.2:3.2)}
  else if(key==='boss'){
    // 一颗带角的大头。
    c.beginPath();c.moveTo(x-7.2,y-7);c.quadraticCurveTo(x-5.6,y-2.6,x-3.4,y-2.4);c.lineTo(x+3.4,y-2.4);c.quadraticCurveTo(x+5.6,y-2.6,x+7.2,y-7);c.quadraticCurveTo(x+6.6,y+1,x+4.8,y+3);c.quadraticCurveTo(x,y+9.4,x-4.8,y+3);c.quadraticCurveTo(x-6.6,y+1,x-7.2,y-7);c.closePath();
    c.fillStyle='#ff5a44';c.fill();c.lineWidth=.9;c.strokeStyle='#ffd2b0';c.stroke();
    c.fillStyle='#ffe9a8';for(const k of [-1,1]){c.beginPath();c.ellipse(x+k*2.5,y+1,1.5,.9,k*.4,0,TAU);c.fill()}
  }
  else if(key==='skip'){
    mob(x,y+2.4,2.9);
    c.beginPath();c.moveTo(x-7,y+4);c.quadraticCurveTo(x-6,y-6.4,x+.6,y-6);c.quadraticCurveTo(x+6,y-5.4,x+6.6,y+1);c.strokeStyle='#bfe6ff';c.lineWidth=2.2;c.stroke();
    c.beginPath();c.moveTo(x+3.6,y-.6);c.lineTo(x+6.8,y+3.4);c.lineTo(x+9.2,y-1.4);c.closePath();c.fillStyle='#bfe6ff';c.fill()
  }else{
    const man=(a,b,k,col)=>{c.fillStyle=col;c.beginPath();c.arc(x+a,y+b-3.4*k,2*k,0,TAU);c.fill();c.beginPath();c.moveTo(x+a-3*k,y+b+4*k);c.quadraticCurveTo(x+a,y+b-4*k,x+a+3*k,y+b+4*k);c.fill()};
    man(3.4,.6,1.15,'#a8f6e2');man(-4,1.6,.85,'#8fb8ff')
  }
  c.restore()
}
// 命令牌左边那行字：平时写拉几组，拉怪时写进度。玩家自己当坦克就换成对他说的话。
function ksOrderNote(g){
  if(g.state!=='play')return null;
  const a=g.tw?.pullCue,n=khLeadCount(),c=g.tw?.chain,boss=g.boss?.alive&&g.boss.combat,mine=khLeadMine(g);
  if(a&&g.t<a.until&&!boss&&a.id===g.tank?.id&&g.tank.alive){
    const s=g.t<a.show?'plan':a.stage,N=a.count===3?'三':'两';
    if(s==='gather'&&mine){const k=c?.ids?c.ids.length-c.count:0;return {s:k>0?'还差 '+k+' 组，接着走':'站住，等怪聚过来',col:'#ffdc91'}}
    if(s==='plan'&&c?.wild&&c.ids.length<c.want)return {s:'附近只够得着 '+c.ids.length+' 组',col:'#b9e2ff'};
    return s==='plan'?{s:'这波拉'+N+'组'+(mine?'':'，跟上'),col:'#b9e2ff'}:s==='gather'?{s:'聚怪中，先留爆发',col:'#ffdc91'}:
      s==='stop'?{s:'不再拉了，原地打',col:'#ffbd97'}:{s:mine?'聚好了，原地打':a.burst?'聚好了，开爆发':'聚好了，集火',col:'#a6f2bd'}
  }
  if(!khLeadOn(g)||boss)return null;
  if(c?.wild&&c.rush&&c.phase==='plan')return {s:khLeadAhead(g)?'进度够了，绕开小怪找首领':'去开首领',col:'#b9e2ff'};
  if(c?.wild&&c.phase==='plan'&&c.ids.length<c.want)return {s:'附近只够得着 '+c.ids.length+' 组',col:'#b9e2ff'};
  if(g.tw?.pullNext)return {s:'打完就拉 '+g.tw.pullNext+' 组',col:'#b9e2ff'};
  return {s:(g.pull?'下波拉 ':'一次拉 ')+n+' 组',col:'#e9dcbd'}
}

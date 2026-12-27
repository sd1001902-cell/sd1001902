// 固定在指挥左侧的两个槽。晨光与战术互斥，摇杆、技能盘及指挥键永远不用给它们让位。
function khTacticSlot(i){
  const w=110;
  return {x:LW-SAFE.r-96-w-i*(w+7),y:95,w,h:50}
}
function khTacticCells(g){
  if(!khOrderReady(g)||HUD.mapBig||g.khWheel)return [];
  if(g.night?.drake&&g.night.cast?.kind==='bell'&&!g.night.cast.pick)
    return ntDawnOptions().map(o=>({...o,dawn:g.night.cast}));
  return khTacticChoices(g).map((pick,i)=>({...khTacticSlot(i),pick}));
}
function khTacticHit(b,p){
  return p.x>=b.x-2&&p.y>=b.y-3&&p.x<=b.x+b.w+2&&p.y<=b.y+b.h+3;
}
function khTacticDown(g,p,e){
  const b=khTacticCells(g).find(v=>khTacticHit(v,p));
  if(!b)return false;
  for(const held of PT.values())if(held.role==='tactic')return true;
  PT.set(e.pointerId,{role:'tactic',g,b,x:p.x,y:p.y});
  try{CV.setPointerCapture(e.pointerId)}catch{}
  return true;
}
function khTacticUp(g,r,e){
  if(!live()||g!==r.g||e.type!=='pointerup'||r.drag)return;
  const p=toLog(e),b=r.b;
  if(!khTacticHit(b,p)||Math.hypot(p.x-r.x,p.y-r.y)>16)return;
  // 只认按下时的目标与事件。按住期间换人、转阶段、失焦、重开都不会改点新按钮。
  const now=khTacticCells(g).find(o=>o.x===b.x&&o.y===b.y);
  if(!now)return;
  if(b.dawn){
    if(now.dawn===b.dawn&&now.k===b.k&&ntDawnPick(g,b.k))sfx('click');
  }else if(now.pick?.ticket===b.pick.ticket&&khTacticUse(g,b.pick))sfx('click');
}
const KH_TACTIC_INK={focus:'#ffbc91',select:'#ffbc91',guard:'#ffda85',tank:'#ffd17a',heal:'#84f3c0',
  fill:'#88ebf1',burst:'#ff9b88',hold:'#dcbcff'};
function khTacticDraw(c,g,cell){
  const {pick:q,x,y,w,h}=cell,col=KH_TACTIC_INK[q.kind],left=Math.max(0,q.end-g.t);
  let down=false;
  for(const v of PT.values())if(!v.drag&&v.b?.pick?.ticket===q.ticket)down=true;
  c.save();
  const gr=c.createLinearGradient(x,y,x,y+h);
  gr.addColorStop(0,down?'#514339':'#263344');gr.addColorStop(1,'#111622');
  rr(c,x,y,w,h,9);c.fillStyle=gr;c.fill();
  c.strokeStyle=down?'#fff':col;c.lineWidth=down?2.5:1.4;c.stroke();
  c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=col;c.font='bold 16px '+FONT;c.fillText(q.label,x+w/2,y+15,w-10);
  const count=q.fill?' '+q.fill.have+'/'+q.fill.need:'';
  const time=q.ticket.expire?'':(' '+(left>=10?Math.ceil(left):left.toFixed(1))+'s');
  c.font='bold 12px '+FONT;c.fillStyle='#f4f3e9';
  c.fillText((q.hint||'')+count+time,x+w/2,y+34,w-9);
  if(!q.ticket.expire){
    const bar=w-14;c.fillStyle='#384456';c.fillRect(x+7,y+h-6,bar,3);
    c.fillStyle=left<1?'#ff8662':col;c.fillRect(x+7,y+h-6,bar*Math.min(1,left/(q.ticket.span||5)),3);
  }
  c.restore();
}

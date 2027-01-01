// 装备耐久预警（用户 2027-01-01：耐久不够了自己却不知道）。身上任何一件低于 50%，菜单键下面就亮一个裂开的胸甲，
// 野外、副本、团本、主城都在同一个地方。黄色是低于 50%，橙色是只剩两成，红色是有装备归零、绿字已经失效。
const KH_WEAR_LOW=50,KH_WEAR_BAD=20;
let khWearMemo={at:-9,ch:null,s:null},khWearSeen={ch:null,lv:0,at:-9},khWearGo=null;
function khWearRead(ch){
  const q=ch&&khEco.get('repair')?.quote('city',ch);
  if(!q||q.min>=KH_WEAR_LOW)return null;
  const rows=q.rows.filter(p=>p.dur<KH_WEAR_LOW).sort((a,b)=>a.dur-b.dur),off=rows.filter(p=>!p.dur).length;
  return {min:q.min,cost:q.cost,rows,off,lv:off?3:q.min<=KH_WEAR_BAD?2:1}
}
// 一秒看一次就够，耐久两分钟才掉一点。
function khWearState(now){
  if(khWearMemo.ch!==CH||now-khWearMemo.at>=1||now<khWearMemo.at)khWearMemo={at:now,ch:CH,s:khWearRead(CH)};
  return khWearMemo.s
}
const khWearScene=g=>!!g&&(g.kind==='field'||g.kind==='dungeon');
const khWearFight=g=>g.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset);
// 每跨过一档说一句，打着的时候先不说。修好以后重新算。
function khWearSpeak(g,s,t){
  if(khWearSeen.ch!==CH)khWearSeen={ch:CH,lv:0,at:-9};
  const lv=s?.lv||0;
  if(lv<=khWearSeen.lv){khWearSeen.lv=lv;return}
  if(g.state!=='play'||khWearFight(g))return;
  khWearSeen.lv=lv;khWearSeen.at=t;
  const go=khTownField(g)||khWearTools(g).length?'点右上角的胸甲图标就能修':'记得回主城修';
  toast(lv>2?s.off+' 件装备耐久归零，绿字失效，'+go:lv>1?'装备耐久只剩 '+s.min+'%，归零后绿字失效，'+go:'装备耐久只剩 '+s.min+'%，'+go)
}
function khWearPaint(c,b,s){
  const {x,y,r}=b,[hi,lo]=s.lv>2?['#ff7a66','#a32a20']:s.lv>1?['#ffa568','#b04c1e']:['#ffdc8a','#b07a22'];
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle='rgba(22,14,10,.9)';c.fill();c.lineWidth=1.6;c.strokeStyle=hi;c.stroke();
  c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
  const steel=c.createLinearGradient(0,-9,0,9);steel.addColorStop(0,hi);steel.addColorStop(1,lo);
  c.beginPath();c.moveTo(-9,-6.5);c.lineTo(-4.2,-8.6);c.quadraticCurveTo(0,-4.2,4.2,-8.6);c.lineTo(9,-6.5);
  c.lineTo(8.2,-1.2);c.lineTo(6.2,-.4);c.lineTo(6.4,6.2);c.quadraticCurveTo(0,10,-6.4,6.2);c.lineTo(-6.2,-.4);c.lineTo(-8.2,-1.2);c.closePath();
  c.fillStyle=steel;c.fill();c.lineWidth=1.1;c.strokeStyle='#1b0e08';c.stroke();
  c.beginPath();c.moveTo(1.4,-5.6);c.lineTo(-1.8,-1.8);c.lineTo(1.9,.8);c.lineTo(-1.2,4);c.lineTo(.6,7.6);
  c.lineWidth=2;c.strokeStyle='#1b0e08';c.stroke();
  c.beginPath();c.moveTo(1.9,.8);c.lineTo(4.6,-.8);c.moveTo(-1.8,-1.8);c.lineTo(-4.4,-.6);c.lineWidth=1.2;c.stroke();
  c.restore();
  txt(c,s.lv>2?'失效':s.min+'%',x,y+r+9,'700 '+(s.lv>2?'10.5px '+FONT:'11px '+FONTN),s.lv>1?'#ff9a80':'#ffdf94','center',3)
}
function khWearDraw(c,g,t){
  if(!khWearScene(g)){HUD.wearOn=null;return}
  const s=khWearState(t),b=HUD.wear;
  HUD.wearOn=s;khWearSpeak(g,s,t);
  if(khWearGo){
    // 从野外点「回主城去修」过来的，落地就把维修摊开
    if(khWearGo.ch!==CH||t-khWearGo.at>90)khWearGo=null;
    else if(khTownField(g)&&live()&&!khTownBusy(g)){khWearGo=null;setTimeout(()=>{if(g===G&&live())khWearOpen(g)},0)}
  }
  if(!s||!b)return;
  const d=khPilotHudScale(c,g),R=b.r+7;
  if(d)khPilotHudStamp(c,'wear',d,b.x-R,b.y-R,R*2,R*2+8,'wear',s.min,s.lv,s.off,q=>khWearPaint(q,b,s));
  else khWearPaint(c,b,s);
  // 刚亮起来的几秒往外荡两圈，两成以下一直缓缓地闪
  const age=t-khWearSeen.at,k=age>=0&&age<3.6?age%1.2/1.2:s.lv>1?t%2/2:1;
  if(k<1){
    c.save();c.globalAlpha=(1-k)*.8;c.beginPath();c.arc(b.x,b.y,b.r+1+k*(age<3.6?10:6),0,TAU);
    c.lineWidth=2;c.strokeStyle=s.lv>1?'#ff7a5c':'#ffd06a';c.stroke();c.restore()
  }
}
function khWearTap(g,p){
  const b=HUD.wear;
  if(!HUD.wearOn||!b||!khWearScene(g)||Math.abs(p.x-b.x)>26||p.y<40||p.y>83)return false;
  sfx('click');khWearOpen(g);return true
}
// 机器人已在场时优先共用，避免额外消耗个人箱。可用性在确认前再查一次。
function khWearTools(g){
  const r=khGearRepair;
  if(r.canOpen('robot',g)&&r.robot(g))return [['使用机器人','robot']];
  const options=[];
  if(r.canOpen('box',g)&&r.stock('box'))options.push(['个人修理箱','box']);
  if(r.canOpen('robot',g)&&r.stock('robot'))options.push(['放机器人','robot']);
  return options
}
function khWearOpen(g){
  khWearMemo.at=-9;const s=khWearState(NOW),ch=CH;
  if(!s)return;
  if(khWearFight(g)||g.player.combat)return toast(s.off?s.off+' 件装备耐久归零，打完回主城修':'装备耐久最低 '+s.min+'%，打完回主城修');
  const resume=m=>{if(G!==g||CH!==ch)return;syncHero();PAUSED=false;ACC=0;uiShow('');if(typeof m==='string')toast(m)};
  PAUSED=true;khReleaseControls();
  if(khTownField(g)&&khRepairPanel('city',resume)!==false)return;
  const wild=g.kind==='field'&&!khTownField(g),btns=[{t:'知道了',fn:()=>resume()}];
  if(wild)btns.unshift({t:'回主城去修',big:1,fn:()=>{
    if(G!==g||CH!==ch)return;
    if(g.calm<4&&g.player.alive)return resume('还在打，脱战了再回');
    PAUSED=false;ACC=0;khWearGo={ch,at:NOW};enterCity()
  }});
  const tools=khWearTools(g);
  for(const [t,mode] of tools)btns.unshift({t,fn:()=>{
    if(ch!==CH||g!==G)return;
    if(!khRepairPanel(mode,resume))resume('请脱战后再试')
  }});
  popup('装备耐久低了',khPlateBeside({bg:'forge',cap:'主城铁匠'},
    '<div class="khMendSum">低于一半 <b>'+s.rows.length+'</b> 件 · 全身修满要 <b>'+num(s.cost)+'</b> 金<small class="'+(ch.gold<s.cost?'bad':'')+'">持有 '+num(ch.gold)+' 金</small></div>'+
    '<div class="ktSilk khMends">'+khMendRows(s.rows)+'</div><div class="note">耐久归零的装备，绿字失效，修好就恢复。'+(wild||tools.length?'':'打完这一趟，回主城点同一个图标就能修。')+'</div>'),btns)
}

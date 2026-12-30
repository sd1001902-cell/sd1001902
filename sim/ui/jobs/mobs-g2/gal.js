(()=>{
const D2=()=>{};
window.__quiet=()=>{const f=()=>{};[drawHud,drawChatHud,khDrawOrders,khObjective,ydInfo]=[f,f,f,f,f];toast=()=>{};banner=()=>{};return 1};
window.__stage=(dg)=>{dgWhy=()=>'';G=null;uiShow('');enterDungeon(dg||'ruins');PAUSED=false;__quiet();
  const P=G.player;window.__AI=window.__AI||mobAI;window.__SAVE=saveGame;saveGame=()=>true;
  metaEvents=()=>{};showRoll=()=>{};showResult=()=>{};
  return [G.units.length,Math.round(P.x),Math.round(P.y)]};
window.__clear=()=>{const P=G.player;for(const u of G.units)if(u!==P)delete G.byId[u.id];G.units.length=0;G.units.push(P);G.party.length=0;G.party.push(P);G.tank=P;G.zones.length=0;G.proj.length=0;G.fz.length=0;G.traps.length=0;G.boss=null;G.beam=null;G.respawn.length=0;G.cleared=false;
  FX.parts.length=FX.texts.length=FX.decals.length=FX.rings.length=FX.beams.length=0;FX.banner=null;P.alive=true;P.hpMax=1e8;P.hp=1e8;P.buffs.length=0;P.target=0;P.stun=0;P.bc=null;P.cast=null;P.dash=null;P.chase=null;P.act='';G.khBasic=false;G.auto=false;G.manual=true;G.state='play';G.calm=0;
  P.x=P.px=window.__X||-2350;P.y=P.py=window.__Y||15160;return P};
/* 一格：从画布上剪一块。w、h 是逻辑像素（一倍镜头） */
window.__cut=(c,cx,cy,cw,ch,x,y,wx,wy,w,h,up,label)=>{ // 世界点 (wx,wy) 放在格子里，up 是脚点到格子底的距离
  const [X,Y]=W2S(wx,wy),z=VIEW.z/.9,W=w*z,H=h*z,sx=(X-W/2)*PXS,sy=(Y-H+up*z)*PXS;
  c.save();c.beginPath();c.rect(x,y,cw,ch);c.clip();c.imageSmoothingQuality='high';c.fillStyle='#000';c.fillRect(x,y,cw,ch);
  c.drawImage(CV,sx,sy,W*PXS,H*PXS,x,y,cw,ch);
  if(label){c.font='600 13px sans-serif';const m=c.measureText(label).width;c.fillStyle='rgba(0,0,0,.72)';c.fillRect(x,y+ch-17,m+6,17);c.fillStyle='#ffe9b0';c.fillText(label,x+3,y+ch-4)}
  c.strokeStyle='#111';c.lineWidth=1;c.strokeRect(x+.5,y+.5,cw-1,ch-1);c.restore()};
window.__redraw=()=>{const f=FDT;FDT=0;try{render(G,1)}finally{FDT=f}};
window.__act=(e)=>{const v=khBeastMotion.pick(e),r=RS.get(e.id);if(!r)return ['?',0];const at=e.actT;if(!v){const an=r.an;return [an?('旧·'+an.k):(e.act||'idle'),an?+(G.t-an.t0).toFixed(2):0]}
  const an=r.an?{an:r.an,t:G.t-r.an.t0}:null;const q=khBeastMotion.action(v,e,r,an,NOW,at);return [q[0],+q[1].toFixed(2)]};
/* 量身子：透明画布上只画这一只，返回相对脚点的上下左右（逻辑像素，0.9 倍镜头），和描边粗细 */
let off=null;
window.__box=(e,opt={})=>{const big=e.kind==="boss"||(khBeastMotion.pick(e)?.w||60)>130,S=1,W=opt.W||(big?900:380),H=opt.H||(big?640:330);if(!off||off.width!==W*S||off.height!==H*S){off=document.createElement('canvas');off.width=W*S;off.height=H*S}
  const c=off.getContext('2d',{willReadFrequently:true});c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,off.width,off.height);
  const o=[LW,LH,CAM.x,CAM.y,CAM.sx,CAM.sy,VIEW.z,PXS];LW=W;LH=H;CAM.sx=0;CAM.sy=0;VIEW.z=.9;PXS=S;CAM.x=e.x;CAM.y=e.y-(H*.5-110)/(.9*KY)*1;
  CAM.y=e.y-(H/2-110)/(.9*KY);
  const proto=CanvasRenderingContext2D.prototype,st=proto.stroke;const lw=[];if(opt.lw)proto.stroke=function(...a){const m=this.getTransform();lw.push(this.lineWidth*Math.hypot(m.a,m.b)/S);return st.apply(this,a)};
  const L=LIGHTS.length;let t0=performance.now();
  try{c.setTransform(S,0,0,S,0,0);c.lineJoin=c.lineCap='round';drawUnit(c,G,e,1,NOW,0)}finally{proto.stroke=st;[LW,LH,CAM.x,CAM.y,CAM.sx,CAM.sy,VIEW.z,PXS]=o;LIGHTS.length=L}
  const ms=performance.now()-t0;c.setTransform(1,0,0,1,0,0);
  const d=c.getImageData(0,0,off.width,off.height).data;let l=1e9,r=-1,t=1e9,b=-1,n=0,sum=0;const X0=W*S/2,Y0=(H-110)*S;
  let lowSum=0,lowN=0;
  for(let y=0,i=3;y<off.height;y++)for(let x=0;x<off.width;x++,i+=4)if(d[i]>60){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;b=y;n++;sum+=(d[i-3]*.3+d[i-2]*.59+d[i-1]*.11)}
  if(r<0)return null;
  for(let y=Math.max(0,b-10);y<=b;y++)for(let x=l;x<=r;x++)if(d[(y*off.width+x)*4+3]>60){lowSum+=x;lowN++}
  lw.sort((a,b)=>a-b);
  return {l:+((l-X0)/S).toFixed(1),r:+((r-X0)/S).toFixed(1),t:+((Y0-t)/S).toFixed(1),b:+((Y0-b)/S).toFixed(1),n:Math.round(n/S/S),lum:Math.round(sum/n),foot:+((lowSum/lowN-X0)/S).toFixed(1),clip:(l<2||r>off.width-3||t<2||b>off.height-3)?1:0,ms:+ms.toFixed(1),lw:lw.length?[lw.length,+lw[lw.length>>1].toFixed(2),+lw[Math.floor(lw.length*.9)].toFixed(2),+lw[lw.length-1].toFixed(2)]:null}};
window.__shadow=e=>{const beast=e.kind==='boss'&&khBeastMotion.pick(e);return +((beast?clamp(beast.w*.35,e.r*.9,beast.h*.62):(e.mob==='golem'?62:e.r+4)*khBossSize(e))*.9).toFixed(1)};
window.__mk=(id,dx,dy,o={})=>{const P=G.player,D=MOB[id];const e=mkMob(G,id,o.lv||40,P.x+dx,P.y+dy,{face:dx>0?PI:0});e.hpMax=e.hp=o.hp||1e9;e.px=e.x;e.py=e.y;e.hx=e.x;e.hy=e.y;if(D.boss)G.boss=e;return e};
return 1})()

// 橙装的状态条和技能键提示，内容由每件自己的 hud 给（combat/orange-<职业>.js）。只读：还没攒过的用一份空进度去问，不写回角色。
function khOrHud(g,p,common){
  const f=p?.flags,key=common?f?.khOrCom&&f.khOrCom+'C':f?.khOrange;
  if(!key||!KH_ORX[key]?.hud||!khOrReady(g,p)||/^(arena|bg|pvp)$/i.test(g.mode))return null;
  const tier=(common?f.khOrComT:f.khOrT)||1,s=common?p.khOrC:p.khOr;
  // 魂灯第一次读取会补出两次可用次数。初始化由战斗负责，绘制只在副本上推算。
  const state=s?.key===key&&s.tier===tier?s:khOrFresh(key,tier);
  return KH_ORX[key].hud(g,p,key==='priest2'&&!state.lit?{...state}:state)||null
}
// 玩家状态行里的一条。核心和通用各一条，没话说的那件不画
function khOrStatus(g,p,common=false){
  const h=khOrHud(g,p,common);if(!h)return;
  const key=common?p.flags.khOrCom+'C':p.flags.khOrange,it=ITEM[khOrKeyId(key)];
  if(!it?.khOrange)return;
  const tip=h.tip?String(h.tip):'';
  return {k:'khOr:'+key,n:it.n,good:true,ic:'gem',core:!common,label:String(h.label??''),value:String(h.value??''),
    fraction:Math.max(0,Math.min(1,+h.fraction||0)),steps:Math.max(1,Math.min(16,Math.round(+h.steps||1))),
    t:h.t>0?+h.t:0,tip,hue:h.hue||'#e3b470',
    d:tip+KH_ORANGE_UP[it.id].slice(0,common?p.flags.khOrComT||1:p.flags.khOrT||1).map((r,i)=>(i?r.n+'：':'')+r.d).join('')}
}
// 技能键上的提示：hot 要发亮的技能，swap 换了名字的技能。两件一起算
function khOrKeys(g,p){
  const hot=new Set(),swap=Object.create(null),hues=Object.create(null);
  if(khOrHas(p))for(const common of [false,true]){
    const h=khOrHud(g,p,common);if(!h)continue;
    for(const id of h.hot||[]){hot.add(id);hues[id]??=h.hue}
    for(const id in h.swap)if(h.swap[id]?.n){swap[id]=h.swap[id];hues[id]=h.hue}
  }
  return {hot,swap,hues}
}
const khOrHot=(g,p)=>khOrKeys(g,p).hot;
// 读条上的名字。橙装变招把名字写在 u.cast.sk 上，和技能原名、天赋换过的名字都不同才算变招
function khOrCastName(p){
  const q=p.cast,own=q.sk?.n,base=khBarName(q.id,SK[q.id]||q.sk,p.flags);
  return own&&own!==SK[q.id]?.n&&own!==base?{n:own,alt:true}:{n:base}
}
// 键外一圈流动的橙光。born 是刚亮起来的时刻，头半秒往外荡一圈。只画圈，键位和图标不动
function khOrKeyGlow(c,x,y,r,t,born,tone='#fff4c9'){
  const pulse=.5+.5*Math.sin(t*6),since=t-born,R=r+3.2;
  c.save();c.lineCap='round';
  c.beginPath();c.arc(x,y,R,0,TAU);c.strokeStyle='rgba(255,122,32,'+(.3+.12*pulse)+')';c.lineWidth=5.5;c.stroke();
  c.beginPath();c.arc(x,y,R-.6,0,TAU);c.strokeStyle='#ff9c3e';c.lineWidth=1.6;c.stroke();
  for(let k=0;k<(FX.low?1:2);k++){
    const head=t*2.65+k*PI,n=FX.low?2:4;
    c.beginPath();c.arc(x,y,R-1.7,head-1.32,head+.13);c.strokeStyle=tone;c.lineWidth=1.8;c.stroke();
    for(let i=n;i>0;i--){c.beginPath();c.arc(x,y,R,head-i*.26,head-(i-1)*.26);c.strokeStyle='rgba(255,226,150,'+(1-i/(n+1))+')';c.lineWidth=1.6+2.2*(1-i/n);c.stroke()}
    c.save();c.translate(x+Math.cos(head)*R,y+Math.sin(head)*R);c.rotate(head);
    c.beginPath();c.moveTo(-3,0);c.lineTo(0,-5);c.lineTo(3,0);c.lineTo(0,5);c.closePath();
    c.fillStyle='#fff9dc';c.fill();c.strokeStyle=tone;c.lineWidth=1;c.stroke();c.restore()
  }
  if(since>=0&&since<.5){
    const f=since/.5;c.beginPath();c.arc(x,y,R+13*f,0,TAU);c.strokeStyle='rgba(255,196,110,'+(1-f)+')';c.lineWidth=3.4*(1-f)+.6;c.stroke();
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle='rgba(255,186,96,'+.3*(1-f)+')';c.fill()
  }
  c.restore()
}
// 变招的角标：图标右上一小块橙色菱形
function khOrKeyMark(c,x,y,r){
  const X=x+r*.7,Y=y-r*.7;
  c.save();c.translate(X,Y);c.lineJoin='round';
  c.beginPath();c.moveTo(0,-7);c.lineTo(7,0);c.lineTo(0,7);c.lineTo(-7,0);c.closePath();
  c.fillStyle='#ff8f2e';c.fill();c.strokeStyle='#2a1206';c.lineWidth=2;c.stroke();
  c.beginPath();c.moveTo(0,-3.6);c.lineTo(3.4,0);c.lineTo(0,3.4);c.lineTo(-3.4,0);c.closePath();c.fillStyle='#ffe9b8';c.fill();
  c.restore()
}
// 刚亮起来的时刻记在界面上，熄了就忘掉。变招亮起时轻响一声
function khOrKeyBorn(keys,t){
  const was=HUD.orKey||(HUD.orKey=Object.create(null));
  for(const id in was)if(!keys.hot.has(id)&&!keys.swap[id]||was[id]>t)delete was[id];
  for(const id of [...keys.hot,...Object.keys(keys.swap)])if(was[id]===undefined){was[id]=t;if(keys.swap[id])sfx('holy',.35)}
  return was
}
function khOrGauge(c,p,e,x,y,w){
  const tone=e.hue,h=21;
  c.save();
  rr(c,x+.5,y-h/2,w-1,h,5);c.fillStyle='rgba(12,16,26,.95)';c.fill();
  c.strokeStyle=tone;c.lineWidth=1;c.stroke();
  // 同色的技能键、进度刻度与刻印。核心为实心，通用为空心，色弱也能辨认。
  c.save();c.clip();c.globalAlpha=.13;c.fillStyle=tone;c.fillRect(x,y-h/2,w*e.fraction,h);
  c.globalAlpha=.44;c.fillStyle='#fff1c9';c.fillRect(x+5,y-h/2+1,w-10,1);c.restore();
  c.beginPath();c.moveTo(x+1,y-6);c.lineTo(x+4,y-2);c.lineTo(x+1,y+2);c.lineTo(x-2,y-2);c.closePath();
  c.fillStyle=e.core?tone:'#171623';c.fill();c.lineWidth=1;c.strokeStyle=e.core?'#271b16':tone;c.stroke();
  c.textBaseline='alphabetic';
  // 名字在左、数字在右，挤的时候先缩名字
  c.font='700 13px '+FONT;const vw=Math.min(c.measureText(e.value).width,w*.56);
  c.font='600 11.5px '+FONT;const room=w-15-vw,lw=c.measureText(e.label).width,size=lw>room?Math.max(9,11.5*room/lw):11.5;
  c.font='600 '+size.toFixed(1)+'px '+FONT;c.textAlign='left';c.fillStyle=tone;c.fillText(e.label,x+6,y+2.5,room);
  c.font='700 13px '+FONT;c.fillStyle='#fff6e6';c.textAlign='right';c.fillText(e.value,x+w-6,y+3,vw+.5);
  // 一格一层，没有层数的只有一长条
  const span=(w-9)/e.steps;
  for(let i=0;i<e.steps;i++){
    const f=Math.min(1,Math.max(0,e.steps*e.fraction-i));
    c.fillStyle='#49515f';c.fillRect(x+5+i*span,y+5.5,span-1.5,2.5);
    if(f){
      const a=x+5+i*span,d=(span-1.5)*f;
      c.fillStyle=tone;c.fillRect(a,y+5.5,d,2.5);
      c.fillStyle='#fff7d3';c.fillRect(a+d-Math.min(d,1),y+5.5,Math.min(d,1),2.5)
    }
  }
  c.restore();
  HUD.stHit.push({x:x+w/2,y,r:12,half:w/2,e,u:p.id,mode:'me'});
}

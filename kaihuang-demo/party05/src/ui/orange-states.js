// 橙装单列在玩家状态行，内容由每件自己的 hud 给（combat/orange-<职业>.js）。绘制不创建蓄力，不改变冷却或战斗状态。
function khOrStatus(g,p,common=false){
  const key=common?p?.flags?.khOrCom&&p.flags.khOrCom+'C':p?.flags?.khOrange;
  if(!key||!khOrReady(g,p)||/^(arena|bg|pvp)$/i.test(g.mode))return;
  const it=ITEM[khOrKeyId(key)],h=KH_ORX[key]?.hud?.(g,p,common?khOrCState(p):khOrState(p));
  if(!it?.khOrange||!h)return;
  return {k:'khOr:'+key,n:it.n,good:true,label:'',value:'',fraction:0,steps:1,tip:'',hue:'#e3b470',...h,d:(h.tip||'')+it.effect}
}
// 橙装让哪几个技能键发亮
function khOrHot(g,p){
  const out=new Set();
  if(!khOrHas(p)||!khOrReady(g,p))return out;
  for(const common of [false,true]){
    const key=common?p.flags.khOrCom&&p.flags.khOrCom+'C':p.flags.khOrange;
    const h=key&&KH_ORX[key]?.hud?.(g,p,common?khOrCState(p):khOrState(p));
    for(const id of h?.hot||[])out.add(id)
  }
  return out
}
function khOrGauge(c,p,e,x,y,w){
  const tone=e.hue,h=21;
  c.save();
  rr(c,x+.5,y-h/2,w-1,h,5);c.fillStyle='rgba(12,18,28,.94)';c.fill();
  c.strokeStyle=tone;c.lineWidth=1;c.stroke();
  c.textBaseline='alphabetic';
  txt(c,e.label,x+6,y+2.5,'600 11.5px '+FONT,tone);
  c.font='700 13px '+FONT;
  c.fillStyle='#fff6e6';c.textAlign='right';c.fillText(e.value,x+w-6,y+3,w-38);
  // 一阶、二阶各五格。每根冰刺填半格，三阶凛冬期间只需三格。
  const span=(w-9)/e.steps;
  for(let i=0;i<e.steps;i++){
    const f=Math.min(1,Math.max(0,e.steps*e.fraction-i));
    c.fillStyle='#49515f';c.fillRect(x+5+i*span,y+5.5,span-1.5,2.5);
    if(f){c.fillStyle=tone;c.fillRect(x+5+i*span,y+5.5,(span-1.5)*f,2.5)}
  }
  c.restore();
  HUD.stHit.push({x:x+w/2,y,r:12,half:w/2,e,u:p.id,mode:'me'});
}

// 夔牛战鼓（用户 2027-01-02：敲了全队一起加速，开爆发的时候用，打着就能敲）。
// 装了鼓，红药左边多一个鼓键，点一下就响。全队脚下一圈是剩余时间，身后有火光；自己的剩余秒数占核心那一条的一格。
// 规则在 economy/craft50/crew.js，数值在 combat/engine.js 的 KH_DRUM。
const khDrumShown=()=>!!(CH?.khEco?.gather?.work?.kit?.drum4&&G&&(G.kind==='field'||G.kind==='dungeon')&&!khTownField(G));
function khDrumPlace(at){HUD.drum=khDrumShown()?at:null;return HUD.drum}
function khDrumTap(){
  const c=khEco.get('craft'),why=c.drumWhy(CH);
  if(why)return toast(why,'pot');
  if(!c.beat(CH))toast('没敲响，请再点一次','pot')
}
// 核心那一条里的一格。和层数、套装并排，响着的时候多放一格，不顶掉别的。
function khDrumCue(p){
  const b=hasBuff(p,'khDrum');
  return b?.t>0?{k:'khDrum',n:'夔牛战鼓',label:'战鼓',value:Math.ceil(b.t)+'秒',good:true,core:true,craft:'drum4',hue:'#ffa04e',t:b.t,T:KH_DRUM.sec,
    steps:1,fraction:Math.min(1,b.t/KH_DRUM.sec),hot:true,d:'全队急速 +'+Math.round(KH_DRUM.haste*100)+'%：普攻、读条、公共冷却都更快。'}:null
}
function khDrumKey(c,t,faded){
  const b=HUD.drum;
  if(!b)return;
  const e=khEco.get('craft'),rest=e.drumWait(CH)/1000,skins=e.drumSkins(CH),on=hasBuff(G.player,'khDrum')?.t||0,ready=!rest&&skins>0&&G.player.alive;
  c.beginPath();c.arc(b.x,b.y,b.r,0,TAU);c.fillStyle=faded?'rgba(20,18,16,.13)':'rgba(20,18,16,.8)';c.fill();
  c.lineWidth=1.4;c.strokeStyle=ready?'#d98b3f':'#5a5246';c.stroke();
  c.save();c.translate(b.x,b.y);c.scale(b.r/19,b.r/19);c.globalAlpha=ready||on?1:.42;khQuickUse.glyph(c,'drum4',0,0);c.restore();
  // 首领打起来、鼓又能敲：亮一圈
  if(ready&&G.boss?.combat&&G.boss.alive){const k=.5+.5*Math.sin(t*5);c.beginPath();c.arc(b.x,b.y,b.r+2.5+k*1.6,0,TAU);c.strokeStyle='rgba(255,166,78,'+(.45+.4*k)+')';c.lineWidth=2;c.stroke()}
  if(on>0){c.beginPath();c.arc(b.x,b.y,b.r,-PI/2,-PI/2+TAU*on/KH_DRUM.sec);c.strokeStyle='#ffa04e';c.lineWidth=2.6;c.stroke()}
  const s=on>0?Math.ceil(on)+'':rest?rest>=60?Math.ceil(rest/60)+'分':Math.ceil(rest)+'':'×'+skins;
  txt(c,s,b.x+b.r*.95,b.y+b.r*.95,'700 11px '+FONTN,on>0?'#ffd9a0':ready?'#f6d89a':'#c9bda6','right',2.6)
}
// 火光只烤一次存成小图，十个人每帧只贴图，不给手机添热。
let khDrumLight=null;
function khDrumSprite(){
  if(khDrumLight)return khDrumLight;
  const cv=document.createElement('canvas');cv.width=128;cv.height=160;
  const c=cv.getContext('2d'),g=c.createRadialGradient(64,64,6,64,64,62);
  g.addColorStop(0,'rgba(255,170,70,.54)');g.addColorStop(.6,'rgba(255,120,40,.2)');g.addColorStop(1,'rgba(255,90,20,0)');
  c.scale(1,1.25);c.fillStyle=g;c.fillRect(0,0,128,128);
  return khDrumLight=cv
}
// 每个人脚下一圈剩余时间，身后一团火光往上冒。画在地面那一层，不盖住人和预警。
function khDrumGlow(c,g){
  const a=Math.min(1,ACC/TICK),z=VIEW.z,t=NOW;
  for(const u of g.party||[]){
    const b=u.alive&&hasBuff(u,'khDrum');
    if(!b||!(b.t>0))continue;
    const [X,Y]=W2S(lerp(u.px??u.x,u.x,a),lerp(u.py??u.y,u.y,a));
    if(X<-60||X>LW+60||Y<-20||Y>LH+90)continue;
    const fade=b.t<3?.45+.55*Math.abs(Math.sin(t*6)):1,beat=.5+.5*Math.sin(t*6.4);
    c.save();c.translate(X,Y);c.scale(z,z);c.globalAlpha=fade;
    c.globalAlpha=fade*(.78+.22*beat);c.drawImage(khDrumSprite(),-42,-84,84,105);c.globalAlpha=fade;
    c.beginPath();c.ellipse(0,0,25,25*KY,0,0,TAU);c.lineWidth=5;c.strokeStyle='rgba(255,120,40,.3)';c.stroke();
    c.lineWidth=1.4;c.strokeStyle='rgba(60,24,8,.7)';c.stroke();
    c.beginPath();c.ellipse(0,0,25,25*KY,0,-PI/2,-PI/2+TAU*Math.min(1,b.t/KH_DRUM.sec));c.lineWidth=3;c.strokeStyle='#ffb45c';c.stroke();
    if(!FX.low){
      c.lineCap='round';c.lineWidth=2;c.strokeStyle='#ffd08a';
      for(let i=0;i<3;i++){const f=(t*1.1+i/3+u.id*.13)%1,x=(i-1)*17;c.globalAlpha=fade*Math.sin(f*PI)*.8;c.beginPath();c.moveTo(x,-8-f*34);c.lineTo(x,-17-f*34);c.stroke()}
    }
    c.restore()
  }
}
function khDrumBeat(g,e){
  const u=g.byId[e.u],own=u===g.player;
  banner((own?'你':u?.name||'队友')+'敲响战鼓 · 全队加速 '+KH_DRUM.sec+' 秒','#ffb45c',2);
  sfx('quake',1);sfx('roar',.5);FX.shake=Math.max(FX.shake,4);
  if(u){ring(u.x,u.y,20,260,.6,'255,160,70',6);ring(u.x,u.y,10,150,.45,'255,214,140',3)}
  if(u&&!own)SAYS.set(u.id,{s:'擂鼓！跟上！',t:0,life:2.8});
  for(const m of g.party)if(m.alive)burst(m.x,m.y,30,8,'fire',80,5,.5,70)
}
// 队友开打前的动静：谁摆了席、谁吃了饭，头顶冒一句，左下记一行。
function khCrewLaid(g,e){
  const u=g.byId[e.u],n=khEco.get('craft').recipes[e.id].name;
  if(!u)return;
  SAYS.set(u.id,{s:{banquet4:'我摆了一桌，都来吃！',soup4:'煮了锅热的，趁热！',pot4:'药鼎架好了，别怕掉血'}[e.id],t:0,life:3.6});
  feed(u.name+' 摆出'+n,'#ffd9a0');sfx('open',.6)
}
function khCrewFed(g,e){
  for(const id of e.ids){const u=g.byId[id];if(u)ftext(u.x,u.y,86,'补给好了','#ffe2a8',12.5,{vx:0})}
  feed(e.ids.length+' 个队友吃好抹好了','#d9c9a0')
}

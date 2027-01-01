// 橙装的状态条和技能键提示，内容由每件自己的 hud 给（combat/orange-<职业>.js）。只读：还没攒过的用一份空进度去问，不写回角色。
function khOrHud(g,p,common){
  const f=p?.flags,key=common?f?.khOrCom&&f.khOrCom+'C':f?.khOrange;
  if(!key||!KH_ORX[key]?.hud||!khOrReady(g,p)||/^(arena|bg|pvp)$/i.test(g.mode))return null;
  const tier=(common?f.khOrComT:f.khOrT)||1,s=common?p.khOrC:p.khOr;
  // 魂灯第一次读取会补出两次可用次数。初始化由战斗负责，绘制只在副本上推算。
  const state=s?.key===key&&s.tier===tier?s:khOrFresh(key,tier);
  return KH_ORX[key].hud(g,p,key==='priest2'&&!state.lit?{...state}:state)||null
}
// 这七格平时只报技能冷却。技能键已经在计时，详情保留原值，格内只留名字和独立的蓄力。
const KH_OR_IDLE_NAME={mageC:'瞬步',warrior0:'铁壁',paladin0:'圣盾',rogue0:'影步',rogue2:'疾风',hunter0:'贯日',hunter2:'游击'};
// 玩家状态行里的一条。核心和通用各一条，没话说的那件不画
function khOrStatus(g,p,common=false){
  const h=khOrHud(g,p,common);if(!h)return;
  const key=common?p.flags.khOrCom+'C':p.flags.khOrange,it=ITEM[khOrKeyId(key)];
  if(!it?.khOrange)return;
  const tip=h.tip?String(h.tip):'';
  // 疾风生效时名字不变，但五段计的是剩余增伤时间。飞刃期间用刻印的位置显示额外连击点。
  const quiet=KH_OR_IDLE_NAME[key]===h.label&&(h.value==='就绪'||/^\d+秒$/.test(h.value))&&!(key==='rogue2'&&h.steps>1);
  const reserve=key==='rogueC'&&h.label==='飞刃'?{n:khComboSpare(g,p),max:khComboRoom(g,p)}:null;
  return {k:'khOr:'+key,n:it.n,good:true,ic:'gem',core:!common,quiet,reserve,label:String(h.label??''),value:String(h.value??''),
    fraction:Math.max(0,Math.min(1,+h.fraction||0)),steps:Math.max(1,Math.min(16,Math.round(+h.steps||1))),
    t:h.t>0?+h.t:0,tip,swap:!!h.hot?.some(id=>h.swap?.[id]?.n),hue:h.hue||'#e3b470',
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
  khCueKeys(g,p,hot,hues);
  // 共鸣复用召唤键。只切换轮盘显示，召唤本身的冷却继续走。
  if(p.wl?.ti===1&&g.khProc){
    for(const id of ['wl_zheng','wl_bifang','wl_pounce']){
      const a=khReady(g,id,p);
      if(a?.data?.wlEcho||a?.data?.wlRush){
        swap[id]={n:a.info.name,proc:true};
        hues[id]=a.info.color;
      }
    }
  }
  return {hot,swap,hues}
}
// 主修该按的那几下也亮，有没有橙装都算。只在野外和副本，冷却好、资源够、眼前有目标才亮，按下去一定有反应。
function khCueKeys(g,p,hot,hues){
  const t=g.byId[p.target],f=p.flags,b=f?.khBranch;
  if(!b||p!==g.player||khPvpG(g)||!t?.alive||t.team===p.team||t.reset)return;
  const lit=(id,hue)=>{
    if(p.sk.includes(id)&&!(p.cds[id]>0)&&p.res>=khSkillCost(g,p,id)){hot.add(id);hues[id]??=hue}
  };
  if(p.cls==='rogue'){
    // 连击点满了收尾，没满先把毒补上。影步好了、上一次的影袭也过了就再影步
    const next=khRogueNext(p,t);
    if(next)lit(next,next==='r_exec'?'#dca6ff':'#9fe08a');
    if(!hasBuff(p,'shcrit'))lit('r_step','#b9a8ff');
    lit('r_flurry','#c9b8ff');lit('r_cloud','#9fe08a')
  }else if(p.cls==='hunter'&&b===3){
    // 游猎的主力是速射、陷阱和飞蝗，瞄射交给基础自动
    lit('h_quick','#c8e07a');
    lit('h_bomb','#ffb060');lit('h_locust','#c8e07a')
  }else if(p.cls==='priest'&&b===3&&!hasBuff(t,'drain',p.id))lit('p_drain','#d09cff')
}
// 亮着的键这一刻按不按得动。变招和无视冷却的强化照旧算能按
const khKeyLive=(g,p,id,proc,swap)=>p.alive&&(swap||(proc?.bypass||!(p.cds[id]>0))&&p.res>=khSkillCost(g,p,id));
// 亮了却还按不动：只留一圈细线，不转不闪
function khKeyWait(c,x,y,r,hue,frac=1){
  c.save();c.beginPath();c.arc(x,y,r+2.4,-PI/2,-PI/2+TAU*Math.max(0,Math.min(1,frac)));c.globalAlpha=.55;c.strokeStyle=hue;c.lineWidth=1.3;c.stroke();c.restore()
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
  // 主修触发已有 khProc 提示音，两枚共鸣键同时亮时不再各响一次。
  for(const id of [...keys.hot,...Object.keys(keys.swap)])if(was[id]===undefined){was[id]=t;if(keys.swap[id]&&!keys.swap[id].proc)sfx('holy',.35)}
  return was
}
// 主修、橙装和套装共用一条底板，只有一格时缩短。只给真正可按的变招加金边。
function khOrStrip(c,p,bars,cx,y,w){
  const n=bars.length,width=n>1?w:Math.min(108,w),x=cx-width/2,one=width/n;
  c.save();
  rr(c,x-2,y-10,width+4,20,4);
  const bg=c.createLinearGradient(x,y-10,x,y+10);
  bg.addColorStop(0,'rgba(34,35,43,.94)');bg.addColorStop(1,'rgba(11,14,21,.96)');
  c.fillStyle=bg;c.fill();
  c.strokeStyle='#8b7650';c.lineWidth=.8;c.stroke();
  c.fillStyle='rgba(210,186,133,.58)';
  for(let i=1;i<n;i++)c.fillRect(x+one*i-.5,y-6,1,12);
  c.restore();
  bars.forEach((e,i)=>khOrGauge(c,p,e,x+one*i+(i?1:0),y,one-(i?1:0)-(i<n-1?1:0)))
}
// 一格：刻印、名字、数字，底下一排进度。放不下时先收刻印，再收名字，数字一定留着。橙装的刻印是菱形，套装是六角
function khOrGauge(c,p,e,x,y,w){
  const ready=e.value==='就绪',tone=e.swap?'#ffda7e':e.hue,mid=x+w/2,pad=w<74?2:5;
  const track=(!e.quiet||e.steps>1)&&e.k!=='khOr:paladin0',base=track?y-1.5:y;
  c.save();
  if(e.swap||e.hot){
    rr(c,x,y-9,w,18,3);c.fillStyle=e.swap?'rgba(174,91,15,.44)':'rgba(255,240,200,.13)';c.fill();
    c.strokeStyle=tone;c.lineWidth=1.2;c.stroke()
  }
  const vf='700 11.5px '+FONT,lf='600 11px '+FONT,value=ready||e.quiet?'':e.value;
  c.font=vf;let vw=value?Math.min(c.measureText(value).width,w-2*pad):0;
  c.font=lf;const own=c.measureText(e.label).width,room=()=>w-2*pad-lead-gap-vw;
  let lead=e.quiet?0:ready||w>=74?13:0,gap=vw?w<74?3:7:0,label=e.label;
  if(e.reserve)lead=9;
  if(room()<own&&gap)gap=3;
  if(!e.reserve&&room()<own)lead=0;
  if(vw&&room()<own){
    // 窄格让名字和状态等比收窄，避免全角的「可以走」挤掉「时空」。
    const scale=(w-2*pad-lead-gap)/(own+vw);
    if(scale>=.75)vw*=scale;
    else if(!e.reserve){label='';gap=0;if(room()>=13)lead=13}
  }
  const lw=label?Math.min(own,Math.max(1,room())):0,left=mid-(lead+lw+gap+vw)/2;
  if(e.reserve){
    const {n,max}=e.reserve;
    for(let i=0;i<max;i++){
      c.beginPath();c.arc(left+2.5,base+(i-(max-1)/2)*6,2.1,0,TAU);
      c.fillStyle=i<n?'#ff9cc8':'#372833';c.fill();c.strokeStyle=e.hue;c.lineWidth=.8;c.stroke()
    }
  }else if(lead){
    const a=left+4;
    c.beginPath();
    if(e.suit)for(let i=0;i<6;i++)c.lineTo(a+4.1*Math.sin(i*PI/3),base-4.1*Math.cos(i*PI/3));
    else{c.moveTo(a,base-4.6);c.lineTo(a+3.7,base);c.lineTo(a,base+4.6);c.lineTo(a-3.7,base)}
    c.closePath();
    c.fillStyle=e.core||e.k==='khSu6'||e.k==='khMain'?tone:'#12161b';c.fill();c.lineWidth=1.15;c.strokeStyle=tone;c.stroke()
  }
  c.textBaseline='alphabetic';c.textAlign='left';c.fillStyle=e.quiet?'#b7bccb':tone;
  if(label)c.fillText(label,left+lead,base+3.8,lw);
  if(value){
    c.font=vf;c.fillStyle='#fff8e7';
    c.fillText(value,left+lead+lw+gap,base+4,vw||1)
  }
  const side=w<74?3:6,span=(w-2*side)/e.steps,bar=span-Math.min(1.5,span*.22);
  const fading=e.k==='khMain'&&e.t>0&&e.T>=4&&e.t<Math.min(3,e.T*.4)&&Math.sin(NOW*14)<0;
  for(let i=0;track&&i<e.steps;i++){
    const f=Math.min(1,Math.max(0,e.steps*e.fraction-i)),a=x+side+i*span;
    c.fillStyle='#434958';c.fillRect(a,y+5.2,bar,2.4);
    // 血怒满层后继续计下一轮。充能等临近消散时只闪格内进度。
    if(f){c.fillStyle=i<e.over?'#fff8db':tone;c.globalAlpha=fading?.35:1;c.fillRect(a,y+5.2,bar*f,2.4);c.globalAlpha=1}
  }
  c.restore();
  HUD.stHit.push({x:mid,y,r:11,half:w/2,e,u:p.id,mode:'me'})
}

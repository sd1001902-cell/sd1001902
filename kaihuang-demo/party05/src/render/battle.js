/* ================= 战场绘制 + 把内核的事件变成特效和声音 ================= */
let CV = null, CX = null, LW = 866, LH = 400, PXS = 2, NOW = 0, FDT = 1 / 60, VIG = null;
const VIEW = { z: .9 }, CAM = { x: 0, y: 200, sx: 0, sy: 0 };
const FX = { impact: true, jolt: -1, nextJolt: 0, wave: 0, parts: [], texts: [], decals: [], rings: [], beams: [], feed: [], shake: 0, flash: 0, flashC: '255,255,255', banner: null, toast: null, hint: {}, low: false };
const RS = new Map();
// 05 版首领画幅。只用于画面、选取和镜头。技能、距离与碰撞一直读 u.r。
const KH_BOSS_SIZE = Object.freeze({
  // 遗迹的开战点纵深最大。只收紧这三张立绘和点选轮廓，跑位时不改变首领大小。
  badger:.94, tusk:1, golem:1.06,
  bifang:1.38, qinpi:1.32, gu:1.32, jiuying:1.36,
  gudiao:1.48, jiuweihu:1.32, yayu:1.49,
  kui:1.38, daxie:1.29, kun:1.45,
  tg_dashe:1.58, tg_longchi:1.32, tg_jiufeng:1.31,
  t_fei:1.36, t_taowu:1.55, t_tuo:1.46, t_qiongqi:1.43,
  t_lei:1.31, t_hundun:1.47, t_yong:1.25, t_taotie:1.60,
  tq_xiqu:1.23, tq_kunpeng:1.19, tq_xiangliu:1.14,
  tq_chen:1.40, tq_xing:1.40, tq_chao:1.40,
  tq_zhurong:1.08, tq_ge:1.56, tq_chiyou:1.46, tq_gonggong:1.21
});
function khBossSize(u) {
  if(KH_BRUSH4&&u.mob==='xg_huan')return KH_BOSS_SIZE.jiuweihu;
  return u.kind==='boss' && !u.def.sunk ? KH_BOSS_SIZE[u.mob] || 1 : 1;
}
// 一些原画的头盔、羽翼、冠饰超出动作锚框。修正外轮廓，单独保留动作旋转支点。
const KH_CROWN={badger:1.04,gudiao:1.09,yayu:1.06,kui:1.12,daxie:1.06,kun:1.05,
  tg_dashe:1.47,tg_longchi:1.03,tg_jiufeng:1.10,t_taowu:1.06,t_tuo:1.24,t_qiongqi:1.10,
  t_hundun:1.05,t_taotie:1.23,tq_kunpeng:1.10,tq_xiangliu:1.09,
  tq_chen:1.32,tq_xing:1.18,tq_chao:1.13,tq_ge:1.33,tq_chiyou:1.04};
function khBossHeight(u){return utop(u)*(khBeastMotion.pick(u)?1:KH_CROWN[u.mob]||1)}
const KH_SHOULDER={badger:1.68,bifang:1.32,qinpi:1.12,tg_dashe:1.12,t_taotie:1.1,
  tq_chen:2.8,tq_xing:2.05,tq_chao:2.35,tq_ge:2.58,tq_gonggong:1.47,tq_chiyou:1.18};
function khBossWidth(u,z){const v=khBeastMotion.pick(u);return v ? v.w*z : anDim(u,z)[0]*(KH_SHOULDER[u.mob]||1)}
// 以脚底锚点留出读条区。远程在纵深方向拉开时才缓慢拉远镜头。
function khBossView(G,P,B,tg,x,y,dt,lens=khRaidLens(G)) {
  const land=G.ydRaid||G.dgId==='tianqing'&&G.map?.cragWays;
  const preview=!lens&&land&&P.alive&&!B?.combat&&!tg?.combat&&khLandApproach(G,x,y);
  const b=preview||(tg&&tg.kind==='boss'&&tg.alive&&tg.combat?tg:B);
  const near = G.kind==='dungeon' && P.alive && b && b.alive && (b.combat||preview) && !b.def.sunk && !b.reset;
  let z=.9, top=0, weight=0;
  // 读条职业在下方多留出一行位置，上下拉开到最远施法距离时要同时保住双方。
  const limit=LH-77-Math.max(0,SAFE.b-21);
  const bottom=CLS[P.cls]?.auto?.melee ? limit : Math.min(limit,(HUD.vitals?.y || LH-50)-46);
  if(near) {
    weight=clamp((730-Math.hypot(x-b.x,y-b.y))/190,0,1);
    top=khBossHeight(b);
    const span=Math.max(top,(b.y-y)*KY+82)+Math.max(0,y-b.y)*KY;
    const needed=clamp((bottom-87)/span,G.big ? .405 : .60,.9);
    z=lerp(.9,needed,weight);
  }
  // 黑龙张翼时给两侧翼根和断墙都留出空间，尤其避开窄屏底部的血条和读条。
  if(!lens||lens==='dragon'||khRaidCut(G)){
    if(G.night?.type==='nt_dragon' && G.night.stage<4)z=Math.min(z,.61);
    const yard=ntYardWeight(G,x,y);
    if(yard)z=lerp(z,Math.min(z,ntYardScale(G,x,y)),yard);
    if(G.rideQuest)z=rqZoom(G,z,x,y);
    if(G.crown)z=crownZoom(G,x,y,z,near);
    if(land)z=Math.min(z,clamp(LH/600,.60,.71));
  }
  // 进图首帧直接采用用户档位，避免每次切场都从 0.9 重新拉近或拉远。
  const enter=lens&&!G.raid&&khSampleRecord(G).last<0;
  z=khSampleZoom(G,P,b,z,x,y,dt,lens);
  VIEW.z=enter?z:lerp(VIEW.z,z,1-Math.exp(-dt*4.8));
  if(Math.abs(VIEW.z-z)<.0005) VIEW.z=z;
  return weight>0 ? {b,weight,top,bottom,preview} : null;
}
function khBossFocus(fy,py,f) {
  if(!f)return fy;
  const k=VIEW.z*KY, y0=LH*.5;
  const head=Math.min(y0+(f.b.y-fy)*k-f.top*VIEW.z,y0+(py-fy)*k-82*VIEW.z);
  const slack=f.bottom-(y0+(Math.max(py,f.b.y)-fy)*k);
  const dy=clamp((f.preview?34:87)-head,0,Math.max(0,slack));
  return fy-f.weight*dy/k;
}
// 点击大体型时按画面椭圆，贴脸出现的召唤物保留点选优先权。
function khBossPick(u,dx,dy) {
  const z=VIEW.z, h=khBossHeight(u)*z, w=khBossWidth(u,z);
  const r=Math.hypot(dx/Math.max(31,w*.52+6),(dy+h*.5)/(h*.5+8));
  return r<=1 ? 17+14*r : 31+(r-1)*Math.min(w,h)*.5;
}
// 团本里首领召出来的小目标（铁链、蛇头、影卫……）常贴着首领。手指离它三十四像素以内就算点它，
// 从脚下到头顶都行，不和首领的大身子比远近。
function khSmallPick(g,x,y){
  if(!g.raid)return null;
  const z=VIEW.z;let best=null,low=Infinity;
  for(const u of g.units){
    if(u.team!==1||!u.alive||u.reset||u.kind==='boss'||u.def.sunk||!u.sumBy&&!u.combat)continue;
    const [X,Y]=W2S(u.x,u.y),d=Math.hypot(x-X,y-clamp(y,Y-utop(u)*z,Y));
    if(d<=Math.max(34,(u.r+8)*z)&&d<low){low=d;best=u}
  }
  return best
}
// 只对被首领挡住的大招补一遍。用同一块可复用小画布合成，整张只乘一次 .94，
// 避免叠了几片翅膀后变成不透明。头顶可画到身外，但背后有预警就收回。
let khBossPatch;
function khBossHeadBlocked(g,x,y,w,h,extra){
  const z=VIEW.z,wx=CAM.x+(x-LW/2-CAM.sx)/z,wy=CAM.y+(y-h-extra/2-LH/2-CAM.sy)/(z*KY);
  const pad=Math.hypot(w*.53,extra/(2*KY))/z;
  return g.zones.some(q=>inZone(q,wx,wy,pad))||NT_TERROR.danger(g.night,wx,wy,0,pad,true)||
    g.night?.marks?.some(m=>m.active&&len2(wx-m.x,wy-m.y)<m.r+pad)
}
function khBossReplay(c,g,x,y,w,h){
  if(!khOrCanvas.covered(g)&&!khSuCanvas.covered(g))return;
  const z=VIEW.z,extra=Math.min(76*z,h*.46),above=khBossHeadBlocked(g,x,y,w,h,extra)?0:extra;
  const scale=Math.min(2,PXS),left=x-w*.53,top=y-h-above,width=w*1.06,height=h+above;
  const W=Math.ceil(width*scale),H=Math.ceil(height*scale);
  if(!(W>0&&H>0))return;
  if(!khBossPatch||khBossPatch.width<W||khBossPatch.height<H)
    khBossPatch=mkCv(Math.max(khBossPatch?.width||0,Math.ceil(W/64)*64),Math.max(khBossPatch?.height||0,Math.ceil(H/64)*64));
  const ctx=khBossPatch.getContext('2d');
  ctx.clearRect(0,0,W,H);
  ctx.save();ctx.scale(scale,scale);ctx.translate(-left,-top);
  khSuCanvas.replay(ctx,g,z);
  khOrCanvas.replay(ctx,g,z);
  ctx.restore();
  c.save();c.beginPath();
  c.ellipse(x,y-h*.5,w*.53,h*.5,0,0,TAU);
  if(above)c.rect(left,top,width,above+h*.5);
  c.clip();c.globalAlpha*=.94;
  c.drawImage(khBossPatch,0,0,width*scale,height*scale,left,top,width,height);
  c.restore()
}
// 大体型遮住地面时，多人副本同时补回透明底色和读条进度，轮廓压在队友之上。
function khBossVeil(c,G,x,y,w,h,tiles=null) {
  khBossReplay(c,G,x,y,w,h);
  const raid=G.kind==='dungeon'&&G.party?.length>=5;
  // 先补扇形、直线和圆形底色，再透出队友，最上层保留连续的安全边界。
  const clip=()=>{c.save();c.beginPath();c.ellipse(x,y-h*.46,w*.53,h*.56,0,0,TAU);c.clip()};
  if(raid&&G.zones.length){
    clip();
    for(const z of G.zones)khRaidCover.fill(c,z);
    c.restore()
  }
  if(tiles)khRaidCover.mates(c,tiles,x,y,w,h);
  clip();
  const n=G.night;
  if(n){
    NT_TERROR.ground(c,G,n,G.boss,G.t,true);
    const edge=(v,col)=>{
      const [X,Y]=W2S(v.x,v.y),r=v.r*VIEW.z;
      c.beginPath();c.ellipse(X,Y,r,r*KY,0,0,TAU);
      if(raid){c.fillStyle=col+'40';c.fill()}
      c.strokeStyle='rgba(26,9,5,.7)';c.lineWidth=4;c.stroke();
      c.strokeStyle=col;c.lineWidth=2;c.stroke()
    };
    for(const v of n.zones||[])edge(v,'#ff8864');
    for(const v of n.manor?.pools||[])edge(v,'#ff5c7b');
    if(n.cast?.sealed&&n.cast.seal)edge(n.cast.seal,'#ffe185')
  }
  for(const z of G.zones) {
    if(raid){khRaidCover.edge(c,z);continue}
    const soak=z.kind==='soak';
    zonePath(c,z,1);
    c.strokeStyle='rgba(26,9,5,.46)'; c.lineWidth=3.6; c.stroke();
    c.strokeStyle=soak?'rgba(255,223,119,.92)':'rgba(255,134,77,.86)';
    if(soak)c.setLineDash([10,6]);
    c.lineWidth=1.9; c.stroke();
    if(soak)c.setLineDash([]);
  }
  c.restore();
}
// 目标靠近两边时给左右面板留空间，也保证自己留在可操作区。
function khBossSide(fx,px,f) {
  const z=VIEW.z, mid=LW/2, reach=mid-135;
  const side=Math.min(76,khBossWidth(f.b,z)*.28);
  const x=mid+(f.b.x-fx)*z;
  const safeX=clamp(x,SAFE.l+155+side,LW-SAFE.r-156-side);
  const desired=fx+(x-safeX)/z;
  return lerp(fx,clamp(desired,px-reach/z,px+reach/z),f.weight);
}

function rs(u) { let r = RS.get(u.id); if (!r) { r = { a: u.face, mv: 0, dead: 0 }; RS.set(u.id, r) } return r }
const W2S = (wx, wy) => [(wx - CAM.x) * VIEW.z + LW / 2 + CAM.sx, (wy - CAM.y) * VIEW.z * KY + LH / 2 + CAM.sy];
/* @include render/suit-effects.js */
/* @include render/skill-trails.js */
/* @include render/orange-effects.js */
function fxReset() { khReleaseMateTiles(); CROWN_PALACE.release(); khPilotHeroDrop(); khOrCanvas.clear(); khSuCanvas.clear(); khWlCanvas.clear(); VIEW.z=.9; FX.parts.length = FX.texts.length = FX.decals.length = FX.rings.length = FX.beams.length = FX.feed.length = 0; FX.shake = FX.flash = 0; FX.banner = FX.toast = null; FX.hint = {}; RS.clear(); LIGHTS.length = 0; CAM.sx = CAM.sy = 0; FX.jolt = -1; FX.nextJolt = FX.wave = 0; ANQ.zk.clear(); ANQ.fx.length = ANQ.tall.length = 0 }
function part(o) { if (FX.parts.length >= (FX.low ? 160 : 420)) return; const p = Object.assign({ z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: .5, r: 3, c: 'white', drag: 0 }, o); p.max = p.life; p.add = !!GLOW[p.c]; FX.parts.push(p) }
function burst(x, y, z, n, c, sp, r, life, up) { if (FX.low) n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.35 + Math.random() * .65); part({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vz: (up || 0) * (.4 + Math.random() * .8), g: up ? 260 : 0, life: life * (.6 + Math.random() * .6), r: r * (.6 + Math.random() * .7), c, drag: 2.2 }) } }
function ftext(x, y, z, s, col, size, o) {
  const a = FX.texts;
  if (a.length >= 26) {
    // 满屏时先让最旧的数字退场，给打断、躲避和机制提示留位置。
    const old = a.findIndex(f => f.type);
    if (old < 0 && o && o.type) return;
    a.splice(Math.max(0,old),1);
  }
  a.push(Object.assign({ x, y, z, s: String(s), col, size, t: 0, life: .95, vx: (Math.random() - .5) * 26, vz: 46 }, o));
}
function ring(x, y, r0, r1, life, col, w) { FX.rings.push({ x, y, r0, r1, t: 0, life, col, w: w || 3 }) }
function beam(a, b, col, life) { FX.beams.push({ a, b, col, t: 0, life: life || .3 }) }
// 世界坐标的挂点。只在贴到画布时使用 W2S，镜头缩放、震动和纵深各计一次。
function khFxBodyScale(r,look){
  return (r.rise?r.seatScale||1:1)*FIG.mountLeg(look)/(96*.205)
}
function khFxAnchor(u,al=1,height=34,emit=false){
  const x=lerp(u.px??u.x,u.x,al),y=lerp(u.py??u.y,u.y,al);
  if(!u.cls||!CLS[u.cls])return [x,y,uz(u)];
  const r=rs(u),ride=!!r.rise,z=VIEW.z;
  const look=heroLook(u),s=khFxBodyScale(r,look);
  const seat=ride?(r.seatX||0)/z:0,rise=ride?r.rise/z:0;
  if(emit&&look.dress===4&&!ride&&!r.qsw&&!r.peachWater&&khPeach.ready())return khPeach.anchor(x,y,u,r,al);
  let dx=0;
  if(emit){
    // 施法者的亮点在左掌，弓、锤和近战动作伸向前手。
    const dir=r.dir||(Math.cos(u.face||0)>=0?1:-1);
    dx=dir*(u.cls==='mage'||u.cls==='warlock'?-21:u.cls==='priest'?-18:u.cls==='hunter'?21:16);
  }
  return [x+seat+dx*s,y,rise+height*s]
}
// 普通三元组仍是固定落点。单位连线只记 ID，单位离场时保留最后一帧。
function khFxLink(u,emit=false,height=34){
  const pin=khFxAnchor(u,1,height,emit);
  pin.push(u.id,emit,height);
  return pin
}
function khFxEndpoint(G,pin,al){
  const u=pin.length>3&&G.byId[pin[3]];
  if(!u)return pin;
  const a=khFxAnchor(u,al,pin[5],pin[4]);
  pin[0]=a[0];pin[1]=a[1];pin[2]=a[2];return pin
}
// 只缓存离手瞬间的模型偏移，不改弹道数据。离手后角色转身、下马不再拖动飞弹。
const khLaunchPins=new WeakMap();
function khFxShot(G,p,al){
  const u=G.byId[p.s],t=G.byId[p.tid];
  let start=khLaunchPins.get(p);
  if(!start){
    const a=u&&!p.t2bird?khFxAnchor(u,1,u.cls==='hunter'?31:36,true):null;
    const h=p.t2bird?74+Math.sin(NOW*3)*6:a?a[2]:34;
    start={x:p.px,y:p.py,dx:a?a[0]-u.x:0,h};
    khLaunchPins.set(p,start);
  }
  const x=lerp(p.px,p.x,al),y=lerp(p.py,p.y,al);
  const target=t?khFxAnchor(t,al):null;
  const tx=target?target[0]:p.x,ty=target?target[1]:p.y,tz=target?target[2]:34;
  const dx=target?tx-lerp(t.px??t.x,t.x,al):0;
  const done=Math.hypot(x-start.x,y-start.y);
  const left=Math.max(0,Math.hypot(tx-dx-x,ty-y)-(t?.r||0)*.6);
  const k=done/Math.max(.001,done+left),wx=x+lerp(start.dx,dx,k),h=lerp(start.h,tz,k);
  const ang=Math.atan2((ty-y)*KY+h-tz,tx-wx);
  return [wx,y,h,ang]
}
function banner(s, col, life) { FX.banner = { s, col: col || '#f0e6d0', t: 0, life: life || 2.2 } }
function toast(s, key) { if (key) { if (FX.hint[key] && NOW - FX.hint[key] < 1.8) return; FX.hint[key] = NOW } if(!G||SCREEN!=='play'){if(khPanelToast(s)){FX.toast=null;return}} FX.toast = { s, t: 0, life: 1.9 } }
function feed(s, col) { FX.feed.push({ s, col: col || '#d8cfbd', t: 0 }); if (FX.feed.length > 5) FX.feed.shift() }
const uz = u => u.kind === 'boss' ? utop(u)*.49 : u.team === 1 ? 18 + u.r * .6 : 34;      // 打在身上大概多高
function utop(u) {
  if (u.team === 0) return 76;
  const v=khBeastMotion.pick(u);
  if (v) return v.h+khBeastMotion.lift(u,v);
  const [kind, id, scale, , pose] = u.def.art;
  if (kind === 'golem') return 188*khBossSize(u);
  if (kind === 'shard') return 40 * (id || 1);
  // 妖物第二项是画名，身高按画稿脚点和缩放计算，不能拿画名乘数字。
  if (kind === 'dy' || kind === 'dyb') {
    const box = khPins4[id], h = box ? box[3] : khFrame4[id] ? khFrame4[id][1] : 32;
    return h * DY_K * (scale || 1) * khBossSize(u) + (pose && pose.lift || 0);
  }
  return (kind === 'human' ? 74 : 36) * (scale || 1) * khBossSize(u);
}
const khFxEnabled = () => typeof khImpactOn !== 'function' || khImpactOn();
const KH_NUM = { hit:['','#f4efe4',14,1], crit:['','#ffd766',19,1], heal:['+','#7fe08a',14,-1], block:['挡 ','#e0d8b0',12,-1], loss:['-','#ff7964',15,1], avoid:['-','#ff5a48',19,1] };
const KH_POISON_TEXT='#a4ff56';
// 不是自己亲手打出来的伤害换个颜色：术士的咒和生魂是紫字，术士的异兽和猎人的强化契兽是红橙字，绿字只留给毒伤。字体、字号、合并照旧，暴击只是字更大。
const KH_NUM_DYE={curse:'#cda2ff',beast:'#ff8f4a'};
const khNumTint=c=>c==='#8fe581'?KH_NUM_DYE.beast:c;      // 狰啸的招式色是绿的，跳字换成召唤兽的红橙
const khNumDye=e=>e.khPoisonText||(e.wl&&!e.wl.startsWith('lit:')?e.wl.startsWith('wl_')?'curse':'beast':false);      // 亮着的咒打出来的算亲手一击，跳字带招式色
// 右上角的小地图和它下面那块计时牌会盖住数字，飘字只在快钻进去的时候往左收住，别的照原来的冒法
// （用户 2027-01-01：先是说老跑到小地图底下，压低换边以后又说从中间和下面冒出来很违和，要原来的样子）。
function khNumRight(y,px){
  const m=HUD.map;
  return m&&y-px*.8<m.y+m.h+(G.ks?64:G.tk?50:6)?m.x-8:LW-SAFE.r-4
}
function khNumFit(x,y,h,px,slope){
  const [a,b]=khSamplePoint(x,y,slope),X=Math.min(a,khNumRight(b,px)-h);
  if(X===a)return x;
  return slope?LW/2+bpTurn(X-LW/2,b-LH/2,-slope)[0]:X
}
function khNumber(u, kind, n, allyHeal, tint, power, showAt=0, poison=false, compact=false) {
  // 短时间同类数字合并，毒伤、诅咒、异兽和亲手打的分开，暴击单列，保留第一次的起点和寿命。
  const [base,color,sz,side] = KH_NUM[kind], a = FX.texts, Z = VIEW.z;
  const lit=tint && !allyHeal && khFxEnabled(),prefix=lit?'✦'+base:base;
  const col=KH_NUM_DYE[poison]||(poison?KH_POISON_TEXT:lit?tint:color);
  // 单次出手按自身强度折算分量。普攻和小跳维持原字号，每翻倍大约增四号。
  const weight=power>0?Math.max(0,Math.log2(n/(235*power))):0;
  const size=Math.min(36,sz+(lit?2:0)+Math.round(4.5*weight));
  // 多人战斗吃紧时只延长普通跳字的累加窗口，暴击、强化和定时命中保持原节奏。
  const group = compact && !lit && !showAt;
  const until = allyHeal ? (group ? .50 : .38) : kind === 'heal' ? (group ? .34 : .20) : group && kind === 'hit' ? .30 : .14;
  for (let i = a.length-1; i >= 0; i--) {
    const f = a[i];
    if (f.uid !== u.id || f.type !== kind || f.poison!==poison || !!f.boost!==!!lit || f.showAt!==showAt) continue;
    if (f.t < until) {
      f.amount += n; f.s = prefix + Math.round(f.amount); f.size=Math.max(f.size,size);return;
    }
    // 团疗一名队友只占一行，避免十人连跳挤走主角的数字。
    if (allyHeal) a.splice(i,1);
    break;
  }
  const z = u.kind === 'boss' ? utop(u)*.62 : utop(u) + (u.team === 0 ? 9 : 20);
  let dx = (u.team === 0 ? 28 : u.kind === 'boss' ? clamp(khBossWidth(u,Z)*.46,41,142) : 12) * side;
  // 出字时只在相邻几行找空位。坐标定下来后一起往上飘，逐帧不再测字、挪行。
  const label = prefix + Math.round(n), y0 = (u.y*KY - z)*Z;
  const top = (u.y-CAM.y)*KY*Z + LH/2 - z*Z;
  let dy = 0;
  if (top+z*Z < -20 || Math.abs((u.x-CAM.x)*Z) > LW*.5+80) return;
  if (top < 62) { dx += 32*side; dy = 62-top }
  // 右边最多到哪：按它飘到最高时会不会碰到小地图来算，一开始就站对，不在半路上跳
  const half=label.length*size*.34,room=y=>khNumRight(y-40*Z,size)-half-11*Z-(u.x-CAM.x)*Z-LW/2,wide=size*label.length*.67+9;
  if(side>0)dx=Math.min(dx,room(top+dy));
  const first=dx;let low=0;
  for (let row = 0; row < 3; row++) {
    let busy = false;
    for (const f of a) {
      if (!f.type || f.t > .55) continue;
      if (Math.abs((f.x+f.vx*f.t-u.x)*Z + f.dx-dx) > (f.s.length*f.size + label.length*size)*.34+6) continue;
      if (Math.abs((f.y*KY-f.z-f.vz*f.t)*Z + f.dy - y0-dy) < (size+f.size)*.55+3) { busy = true; break }
    }
    if (!busy) break;
    const step=Math.max(22,size+3);
    if (!low && top+dy >= 62+step) { dy -= step; if(side>0)dx=Math.min(dx,room(top+dy)); continue }
    // 头顶没地方就往右排，再往右要进小地图了，才挪到下一行
    if (side<0 || dx+wide <= room(top+dy)) dx += side*wide;
    else if (low<2) { low++; dy+=step; dx=Math.min(first,room(top+dy)) }
    else break;
  }
  ftext(u.x, u.y, z, label, col, size, {uid:u.id, type:kind, poison, boost:!!lit, amount:n, showAt, dx, dy, vx:side*12, life:.86});
}
// 近战只改本地姿势采样，按键、位移和命中判定仍按原时间。落刃停约 50ms，再收势。
const KH_SWING = new Set(['w_slash','w_rend','w_execute','w_tear','w_cleave','w_bloodblade','w_army','w_bash','pl_strike','r_exec']);
function khSwingTime(u,r,at) {
  if (!FX.impact || !(r.strikeUntil > NOW) || (u.act !== 'atk' && u.act !== 'bash') || at >= .45) return at;
  if (at < .055) return at * (.077/.055);
  if (at < .108) return .077 + (at-.055) * (.109/.053);
  if (at < .158) return .186;
  const p = (at-.158)/.292;
  return .186 + .264 * p * (1.7-.7*p);
}
function khContact(G,t,e) {
  const src = G.player;
  if (t.team !== 1 || t.def.sunk) return;
  const r = rs(t), heavy = e.crit || !t.alive || e.v >= 235*src.pow;
  if (r.kick && NOW-r.kick.start < .16 && (r.kick.heavy || !heavy)) return;
  const boss = t.kind === 'boss', mass = boss ? .29 : t.elite ? .55 : clamp(18/t.r,.52,1);
  const swing = (src.act === 'atk' || src.act === 'bash') && src.actT < .1;
  const dir = Math.abs(t.x-src.x) > 4 ? Math.sign(t.x-src.x) : (Math.cos(src.face) >= 0 ? 1 : -1);
  r.kick = { start:NOW + (swing ? .085 : 0), dx:dir*mass*(heavy ? 4.8 : 2.3), heavy };
  if (heavy && swing) rs(src).strikeUntil = NOW+.45;
  if (heavy && (t.id === src.target || !src.target) && NOW-FX.jolt > .28) {
    FX.nextJolt = r.kick.start || Number.EPSILON; FX.jolt = NOW;
  }
}
function khCamera(dt) {
  FX.impact = khFxEnabled();
  if (!FX.impact) FX.shake = FX.flash = FX.nextJolt = 0;
  if (FX.nextJolt && NOW >= FX.nextJolt) {
    FX.shake = Math.max(FX.shake,2.5); FX.nextJolt = FX.wave = 0;
  }
  if (FX.shake <= .15) { CAM.sx = CAM.sy = FX.shake = FX.wave = 0; return }
  // 有限幅度、按秒衰减，不随帧率随机乱跳。最大位移约两像素。
  const a = Math.min(2,FX.shake*.30), w = FX.wave || 0;
  CAM.sx = Math.cos(w)*a*.8;
  CAM.sy = Math.cos(w*.82+.5)*a*.6;
  FX.wave = w + dt*76; FX.shake *= Math.exp(-dt*15);
}
function drainEvents(G) {
  const P = G.player, me = P.id, role = CLS[P.cls].role;
  const beats=khContactTimes(G);
  const compact = G.kind === 'dungeon' && G.party.length >= 5 && (P.combat || G.boss?.combat) &&
    (FX.low || typeof khSamplePerf !== 'undefined' && khSamplePerf.step > 0 ||
      typeof PERF !== 'undefined' && PERF.ema > 22 && PERF.draw > 15);
  FX.impact = khFxEnabled();
  tal2Events(G);      /* 天赋第二层以后的事件（42_tal2fx.js） */
  if (G.kind === 'dungeon') crewEvents(G);      /* 子：队友犯了错头顶冒一句（67_party.js） */
  if (G.m6) for (const e of G.ev) mech6Events(G, e);      /* 第五个小副本的大字和声音（45_mech6.js） */
  if (G.m7) for (const e of G.ev) mech7Events(G, e);
  if (G.ks) for (const e of G.ev) ksEvents(G, e);      /* 山海秘境的大字和播报（ui/keystone.js） */      /* 第二个团本「天倾墟」的大字和声音（45_mech7.js） */
  for (const e of G.ev) switch (e.k) {
    default: mech2Events(G, e); break;      // 第二个副本的事件（在文件末尾）
    case 'khCrossfire': {
      const t=G.byId[e.t];if(!t)break;
      burst(...khFxAnchor(t),FX.low?2:5,'red',90,4,.26,0);
      if(e.recoil||t.landElite||P.target===e.t)ftext(t.x,t.y,utop(t),(e.recoil?'逆转 ':'交火 ')+e.v,'#ffcd87',13);
    } break;
    case 'dmg': {
      const t = G.byId[e.t]; if (!t) break;
      const mine = e.s === me, total = e.v + (e.abs || 0);
      if (e.wl?.startsWith('order:') && total > 0) khWlCanvas.strike(G,e,t);
      // 诅咒的小跳、异兽溅到旁边的，不让怪跟着抖，也不溅火花。跳字和别的职业同一套
      const soft = !!e.wl && t !== P && (e.wl.startsWith('wl_') || mine && t.id !== P.target);
      if (mine && total > 0) {
        // 生魂反馈跟着诅咒同一刻到，并进那一跳里
        khNumber(t,e.crit?'crit':'hit',total,false,e.wl==='wl_husk'?'':khNumTint(e.khTint),P.pow,beats?.get(e),khNumDye(e),compact);
        if (FX.impact && e.v > 0 && !soft && (!e.wl || /^(order|lit):/.test(e.wl))) khContact(G,t,e);
      }
      if (soft) break;
      if (t === P) {
        if (e.v > 0) khNumber(t,e.av ? 'avoid' : 'loss',e.v);
        else if (e.abs > 0) khNumber(t,'block',e.abs);
        if (e.av && e.v > 0) { FX.flash = Math.max(FX.flash, .28); FX.flashC = '255,50,30'; FX.shake = Math.max(FX.shake, 5) }
      }
      if (e.v > 0 && e.s) {
        // 队友集火同一目标时共用一簇火花，自己造成或承受的打击照常显示。
        const local = mine || t === P;
        if (compact && !local) {
          const r = rs(t);
          if (NOW-r.allySparkAt < .12) break;
          r.allySparkAt = NOW;
        }
        burst(...khFxAnchor(t), local ? 4 : compact ? 1 : 2, t.team === 0 ? 'red' : t.def.art[0] === 'shard' || t.mob === 'golem' ? 'cyan' : 'red', 60, 3.5, .25, 0);
      }
    } break;
    case 'heal': {
      const t = G.byId[e.t]; if (!t || e.v <= 0) break;
      const own = e.s === me || t === P;
      if (own) khNumber(t,'heal',e.v,t !== P && G.party.length > 5,e.khTint,0,0,false,compact);
      const r = rs(t);
      const sparse = compact && !own;
      if (NOW-r.healAt < (sparse ? .24 : .09)) break;
      r.healAt = NOW;
      for (let i = 0; i < (FX.low || sparse ? 1 : t === P ? 3 : 2); i++) part({ x: t.x + (Math.random() - .5) * 22, y: t.y + (Math.random() - .5) * 8, z: 8 + Math.random() * 30, vz: 40 + Math.random() * 30, life: .7, r: 4.5, c: 'green' });
    } break;
    case 'mheal': { const t = G.byId[e.t]; if (t) { ftext(t.x, t.y, utop(t), '+' + e.v, '#7fe08a', 14); burst(t.x, t.y, 20, 10, 'green', 60, 5, .6, 50); sfx('heal', .5) } } break;
    case 'miss': { const t = G.byId[e.t]; if (t) ftext(t.x, t.y, 62, e.khGuard==='parry'?'招架':e.khGuard==='dodge'?'闪避':'躲开', '#c0d0e0', 12) } break;
    case 'sk': {
      const u = G.byId[e.u], t = G.byId[e.t], mine = e.u === me, v = mine ? 1 : .32; if (!u) break;
      khArmCue(G,u,e.id,t);
      if(mine)khBladeTrail(G,e.id,t);
      if(khWlCanvas.cast(G,u,t,e.id,mine,v))break;
      if(mine&&u.khSu&&e.id==='pl_light')khSuCanvas.skill(G,u,t,e.id);
      // 天赋已在实际落点发出专属效果。别在施法者脚下再画原技能的范围。
      const f=u.flags||{};
      if((e.id==='m_ring'&&f.t_firering)||
         (e.id==='pl_ground'&&f.t_holyspring)||
         (e.id==='p_prayer'&&(f.t_hexflame||f.t_prayershield))||
         (e.id==='w_quake'&&f.t_tripquake)||
         (e.id==='w_taunt'&&f.t_throwtaunt))break;
      if(e.id==='p_ward'&&f.t_sprout){
        if(t)ring(t.x,t.y,12,31,.32,'154,227,139',3);
        sfx('heal',v*.7);break
      }
      if (mine && FX.impact && KH_SWING.has(e.id)) rs(u).strikeUntil = NOW+.45;
      switch (e.id) {
        case 'w_slash': case 'r_cut': case 'pl_strike': case 'r_exec': sfx('swing', v); sfx('hit', v * .8); if (e.id === 'pl_strike' && t) burst(t.x, t.y, uz(t), 6, 'gold', 80, 4, .3, 0); if (e.id === 'r_exec' && t) burst(t.x, t.y, uz(t), 10, 'red', 120, 5, .35, 0); break;
        case 'w_bash': case 'r_kick': case 'pl_hammer': sfx('clang', v); if (e.id === 'pl_hammer' && t) beam(khFxLink(u,true,36), khFxLink(t), '255,232,150', .2); break;
        case 'w_taunt': case 'pl_taunt': sfx('taunt', v); ring(u.x, u.y, 10, 130, .4, '216,88,60', 3); if (t) ftext(t.x, t.y, utop(t) + 10, '！', '#ff7050', 24, { vx: 0 }); break;
        case 'w_quake': sfx('quake', v); ring(u.x, u.y, 20, 135, .35, '200,150,90', 6); burst(u.x, u.y, 2, 16, 'gold', 150, 5, .5, 90); FX.shake = Math.max(FX.shake, mine ? 4.5 : 2); break;
        case 'w_wall': case 'pl_ward': case 'p_ward': sfx('shield', v); { const q = t || u; ring(q.x, q.y, 44, 20, .3, e.id === 'w_wall' ? '170,190,210' : '255,236,170', 3) } break;
        case 'w_charge': sfx('rush', v); break;
        case 'pl_ground': sfx('fire', v); ring(u.x, u.y, 20, 105, .4, '255,214,120', 5); break;
        case 'm_bolt': sfx(f.t_frostbolt?'ice':'fire', v); break; case 'm_ice': sfx('ice', v); break; case 'p_smite': sfx('holy', v * .7); break;
        case 'm_counter': sfx('intr', v * .6); if (t) beam(khFxLink(u,true,36), khFxLink(t), '181,140,240', .22); break;
        case 'h_conc': sfx('bow', v); if (t) beam(khFxLink(u,true,31), khFxLink(t), '224,184,96', .18); break;
        case 'm_ring': sfx('ice', v); ring(u.x, u.y, 20, 150, .4, '150,215,245', 6); burst(u.x, u.y, 4, 16, 'ice', 180, 5, .45, 0); break;
        case 'm_meteor': sfx('fire', v); break;
        case 'p_mend': case 'pl_light': sfx('heal', v); if (t) { if (t !== u) beam(khFxLink(u,true,36), khFxLink(t), '255,232,150', .3); burst(...khFxAnchor(t), 6, 'gold', 55, 5, .5, 60) } break;
        case 'p_hot': sfx('heal', v * .7); if (t) burst(...khFxAnchor(t,1,20), 7, 'green', 40, 4.5, .6, 50); break;
        case 'p_prayer': sfx('holy', v); ring(u.x, u.y, 30, 320, .6, '255,232,150', 4); break;
        case 'p_purify': sfx('holy', v * .7); if (t) burst(...khFxAnchor(t), 12, 'white', 70, 4, .5, 40); break;
        case 'h_aim': case 'h_quick': case 'h_rain': sfx('bow', v); break;
        case 'h_trap': sfx('clang', v * .6); break;
        case 'r_poison': sfx('poison', v); if (t) burst(t.x, t.y, uz(t), 8, 'green', 60, 4, .5, 20); break;
        case 'r_evade': sfx('blink', v * .7); ring(u.x, u.y, 30, 12, .3, '192,208,224', 3); break;
      }
    } break;
    case 'wlPeel': case 'wlReap': case 'wlRip': case 'wlCarry': case 'wlSpread': case 'wlSummon': case 'wlGone': case 'wlOrder': case 'wlSlam': khWlCanvas.event(G,e); break;
    case 'pierce': khPierceTrail(G,e); break;
    case 'chain': {
      // 九婴的九首连啼也叫 chain，只有玩家技能事件携带实际跳跃顺序。
      if(!Array.isArray(e.ids)){mech2Events(G,e);break}
      let prev=G.byId[e.u];
      for(const id of e.ids){
        const next=G.byId[id];
        if(prev&&next)beam(khFxLink(prev,prev.id===e.u,36),khFxLink(next),'196,167,255',.26);
        prev=next
      }
      if(e.ids.length&&!e.echo)sfx('shock',e.u===me?.8:.28);
    } break;
    case 'swing': sfx('swing', e.u === me ? .7 : .2); break;
    case 'shoot': { const u = G.byId[e.u]; sfx(u && u.cls === 'hunter' ? 'bow' : 'holy', e.u === me ? .45 : .16) } break;
    case 'cancel': case 'cast': {
      const unit=G.byId[e.u];
      if(unit){
        const r=rs(unit);
        r.reading=e.k==='cast'?e.id:'';r.gesture=null
      }
      if(e.k==='cast'&&e.u===me)sfx('cast',.8)
    } break;
    case 'khPyroHint': {
      const hint=e.u===me && CH && khPyroTip(CH);
      if(hint)toast(hint,'proc');
      break;
    }
    case 'proc': if (e.u === me) { toast('连珠 · 下一发炎爆瞬发', 'proc'); sfx('holy', .6) } break;
    case 'pot': sfx('heal', 1); burst(...khFxAnchor(P), 12, 'red', 60, 5, .6, 60); break;
    case 'hit': {
      const t=G.byId[e.t];
      if(!t||t.reset||t.fly||t.down>0||t.m7down||t.swal>0||t.def?.sunk)break;
      const [x,y,z]=khFxAnchor(t);
      if(e.p==='fire'){sfx('fireHit',.7);burst(x,y,z,12,'fire',120,7,.4,30)}
      else if(e.p==='ice')burst(x,y,z,9,'ice',110,4.5,.35,0);
      else if(e.p==='holy')burst(x,y,z,5,'gold',70,4,.3,0);
      else if(e.p==='vbolt'){burst(x,y,z,10,'violet',110,6,.4,0);sfx('fireHit',t===P?.6:.25)}
      else sfx('hit',.18)
    } break;
    case 'trap': sfx('ice', 1); ring(e.x, e.y, 10, e.boom ? 110 : 50, .35, '150,215,245', 5); burst(e.x, e.y, 6, e.boom ? 22 : 12, 'ice', 160, 5, .45, 60); break;
    case 'boom':
      if (e.fire) { sfx('boom', .9); burst(e.x, e.y, 6, 26, 'fire', 220, 10, .6, 120); ring(e.x, e.y, 20, e.r, .35, '255,150,70', 5); FX.decals.push({ x: e.x, y: e.y, r: e.r * .8, t: 0, life: 7 }); FX.shake = Math.max(FX.shake, 3) }
      else if (e.kind === 'cone') { sfx('smash', 1); FX.shake = Math.max(FX.shake, 5); FX.rings.push({ x: e.x, y: e.y, r0: e.r * .45, r1: e.r, t: 0, life: .3, col: '255,225,200', w: 10, a: e.a, half: e.half }); for (let i = 0; i < 14; i++) { const a = e.a + (Math.random() - .5) * 2 * e.half, d = e.r * (.4 + Math.random() * .6); part({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, z: 4, vx: Math.cos(a) * 60, vy: Math.sin(a) * 40, vz: 50 + Math.random() * 50, g: 240, life: .55, r: 3.5, c: 'rgba(130,120,104,.75)' }) } }
      else if (e.kind === 'line') { sfx('smash', .8); FX.shake = Math.max(FX.shake, 4); for (let i = 0; i < 16; i++) { const d = Math.random() * e.len, sd = (Math.random() - .5) * e.w; part({ x: e.x + Math.cos(e.a) * d - Math.sin(e.a) * sd, y: e.y + Math.sin(e.a) * d + Math.cos(e.a) * sd, z: 3, vz: 40 + Math.random() * 60, g: 240, life: .6, r: 4, c: 'rgba(130,120,104,.75)' }) } }
      else if (e.star) { sfx('star', .9); burst(e.x, e.y, 6, 20, 'cyan', 190, 8, .55, 110); burst(e.x, e.y, 6, 8, 'violet', 120, 9, .5, 70); ring(e.x, e.y, 10, e.r, .3, '150,210,255', 5); FX.decals.push({ x: e.x, y: e.y, r: e.r * .75, t: 0, life: 6 }); FX.shake = Math.max(FX.shake, 2.5) }
      else { sfx('smash', .7); burst(e.x, e.y, 4, 14, 'rgba(130,120,104,.75)', 150, 4.5, .5, 90); ring(e.x, e.y, 10, e.r, .3, '255,200,150', 5); FX.shake = Math.max(FX.shake, 2.5) } break;
    case 'smash': { const t = G.byId[e.t], u = G.byId[e.u]; sfx(u && u.kind === 'boss' ? 'smash' : 'hit', u && u.kind === 'boss' ? .7 : t === P ? .5 : .16); if (t && u && u.kind === 'boss') { burst(t.x, t.y, 4, 8, 'rgba(130,120,104,.75)', 90, 3.5, .4, 60); FX.shake = Math.max(FX.shake, t === P ? 3 : 1.2) } } break;
    case 'rush': { const u = G.byId[e.u]; sfx('rush', 1); if (u) for (let i = 0; i < 12; i++) { const k = i / 12; part({ x: lerp(e.ox, u.x, k), y: lerp(e.oy, u.y, k), z: 6, vz: 30 + Math.random() * 30, life: .5, r: 6, c: 'rgba(130,120,104,.6)' }) } } break;
    case 'mcast': {
      const u = G.byId[e.u]; if (!u) break; const boss = u.kind === 'boss', can = P.alive && INTR_SK[P.cls] && P.sk.indexOf(INTR_SK[P.cls]) >= 0, duty = can && G.intr && G.intr.eid === u.id && G.intr.who === 'player';
      if (e.eff === 'shock') { sfx('alarm', 1); banner(duty ? e.n + '——该你打断！' : can ? e.n + '——这次队友打断' : e.n + '——队友会打断', duty ? '#ffd766' : '#d8cfe8', 2.6) }
      else if (e.intr) { if (boss || G.kind === 'field') sfx('warn', .5); if (duty && G.kind === 'dungeon') toast(u.name + ' 在读「' + e.n + '」——打断它', 'intr') }
      else if (e.id === 'summon') { sfx('roar', 1); if (boss) banner(u.mob === 'golem' ? '巨像崩解——星骸裂片要爬出来了' : u.name.split(' · ').pop() + '：「' + e.n + '」', '#9fd8ff', 2.4) }
      else if (e.id === 'circleT') { sfx('warn', .6); for (const z of G.zones) if (z.s === u.id && inZone(z, P.x, P.y, 0)) { toast('脚下有圈，走出去！', 'star'); break } }
      else { sfx(e.id === 'line' ? 'growl' : 'warn', .8); for (const z of G.zones) if (z.s === u.id && inZone(z, P.x, P.y, 0)) { toast(e.id === 'line' ? '它要冲过来了，往旁边闪！' : '红色范围，走出去！', 'zone'); break } }
    } break;
    case 'intr': { const b = G.byId[e.t]; sfx('intr', 1); if (b) { ftext(b.x, b.y, utop(b) + 14, '打断！', '#ffffff', b.kind === 'boss' ? 22 : 15, { life: 1.2, vx: 0 }); burst(b.x, b.y, uz(b), 14, 'white', 150, 5, .35, 0) } if (e.by === me && b && b.kind === 'boss') banner('断得好', '#ffd766', 1.2); else if (FX.banner && b && b.kind === 'boss') FX.banner.life = Math.min(FX.banner.life, FX.banner.t + .35) } break;
    case 'shock': { const u = G.byId[e.u]; sfx('shock', 1); FX.flash = .5; FX.flashC = '150,190,255'; FX.shake = 7; if (u) ring(u.x, u.y, 40, 640, .7, '150,200,255', 10); banner((e.n || '震荡') + '没打断——全队掉血，首领变强', '#ff8a70', 2.4) } break;
    case 'adds': { const u = G.byId[e.by]; if (u && u.kind === 'boss') banner(u.def.abil.some(a => a.guard) ? '帮手活着它打不动——先杀小的！' : role === 'tank' ? '小怪出来了——把它们拉住' : role === 'heal' ? '小怪出来了——盯紧被咬的队友' : '小怪出来了——先杀小怪', '#9fd8ff', 3); sfx('roar', .6); for (const a of G.units) if (a.sumBy === e.by && a.alive) burst(a.x, a.y, 10, 12, u && u.mob === 'golem' ? 'cyan' : 'rgba(130,120,104,.75)', 120, 6, .5, 80) } break;
    case 'dot': if (e.t === me) toast(P.cls === 'priest' ? '你中了「' + e.n + '」，按净化' : G.party.length > 1 ? '你中了「' + e.n + '」，牧师会净化' : '你中了「' + e.n + '」', 'dot'); else if (P.cls === 'priest') toast('有人中了「' + e.n + '」，按净化', 'dot'); break;
    case 'frenzy': { const u = G.byId[e.u]; if (u) { ftext(u.x, u.y, utop(u) + 10, '发狂', '#ff7050', 14, { vx: 0 }); sfx('growl', .8) } } break;
    case 'die': {
      const u = G.byId[e.u]; if (!u) break;
      if (u.kind === 'boss') { if (FX.impact && u.mob !== 'golem' && !u.def.sunk) rs(u).fall = true; sfx('boom', 1); FX.flash = .6; FX.flashC = u.mob === 'golem' ? '170,220,255' : '255,230,200'; FX.shake = 8; banner(u.name.split(' · ').pop() + '倒下了', '#ffd766', G.rideQuest&&u.mob==='nt_rider'?1.65:3) }
      else if (u.team === 1) {
        if (u.def.art[0] === 'shard') { burst(u.x, u.y, 14, 16, 'cyan', 160, 6, .5, 90); sfx('ice', .7) }
        else sfx(G.kind==='field' && u.kind==='mob' && !u.elite && !u.sumBy ? 'fieldDie' : 'die', .45)
      }
      else { sfx('die', 1); if (u === P) banner('你倒下了', '#ff5a48', 3); else toast(u.name + '（' + clsN(u.cls, u.fac) + '）倒下了') }
    } break;
    case 'khBurst': {
      const sk=SK[e.id];
      if(e.u!==me || !sk?.burst)break;
      const [x,y,h]=khFxAnchor(P,1,66);
      ftext(x,y,h,sk.n,sk.col,14,{title:true,vx:0,vz:26,life:.88});
      if(FX.impact){
        const rgb=[1,3,5].map(i=>parseInt(sk.col.slice(i,i+2),16)).join(',');
        ring(x,y,12,50,.42,rgb,3);
        burst(x,y,h*.36,10,sk.col,76,3,.53,128);
      }
      sfx('holy',.6);
    } break;
    case 'pbuff': if (e.u === P.id) { toast(SK[e.id].n + '：' + SK[e.id].d.replace('，持续 10 分钟。', '')); sfx('holy', .6) } break;
    case 'fixate': { const me = e.t === P.id, f = G.byId[e.t]; banner(me ? '它盯上你了——绕着跑，别让它追上！' : '它在追' + (f ? f.name : '队友') + '——趁现在打它！', me ? '#ff5a48' : '#ffd766', 3); sfx('growl', .9) } break;
    case 'pcharge': { const me = e.t === P.id; banner(me ? '它瞄着你——躲到柱子后面！' : '它要冲了——别站在线上', me ? '#ff5a48' : '#ffb040', 2.6); sfx('growl', .9) } break;
    case 'pillar': banner('撞在柱子上了——晕 5 秒，全力打！', '#ffd766', 3); sfx('roar', .8); break;
    case 'soak': banner('金圈：大家站进去，一起分摊！', '#ffd766', 3); sfx('warn', .8); break;
    case 'soaked': if (!e.n) banner('没人站进金圈，全队都挨了一下', '#ff5a48', 2.4); break;
    case 'pads': banner(G.pads.some(p => p.on > 0 && p.me) && !G.auto ? '水晶亮了——写着「你来踩」的那块归你！' : '水晶亮了——站上去踩灭它！', '#8fe2ff', 3.2); sfx('warn', .8); break;
    case 'padOk': sfx('quest', .5); break;
    case 'padBoom': banner('有水晶没踩灭，炸了！', '#ff5a48', 2.4); sfx('roar', .8); break;
    case 'beam': banner('光束要转了——赶在它前面跑！', '#8fe2ff', 3.2); sfx('warn', .9); break;
    case 'expose': banner('核心露出来了——全力打！', '#ffd766', 3.2); sfx('levelup', .6); break;
    // 英雄倒数走侧栏，不抢走位、分摊和打断的中央提示。
    case 'khRageWarn':
      if(G.heroic){feed('狂暴预警 · '+e.left+' 秒',e.left<=10?'#ff8971':'#ffd492');sfx('warn',e.left<=10 ? .9 : .55)}
      break;
    case 'enrage':
      if(G.heroic)feed('首领狂暴 · 伤害 ×2.5','#ff8971');
      else banner(G.byId[e.u]?.mob==='yayu'?'猰貐狂暴！不死药的回复量开始下降':'首领狂暴了！', '#ff5a48', 3);
      sfx('roar', 1); break;
    case 'pull': if (G.kind === 'dungeon') { sfx('pull', 1); if (G.boss) banner('开打', '#f0e6d0', 1.1) } break;
    case 'blink': { const u = G.byId[e.u]; sfx('blink', e.u === me ? 1 : .4); const col = e.roll ? 'rgba(130,120,104,.6)' : 'violet'; burst(e.ox, e.oy, e.roll ? 6 : 30, 12, col, 80, 6, .4, 0); if (u && !e.roll) burst(u.x, u.y, 30, 12, col, 80, 6, .4, 0) } break;
    case 'fail': { const rn = CLS[P.cls].res.n, m = { mute: '失声中，先用瞬发技能', range: '太远了，靠近点', res: rn + '不够', moving: '读条要站定，先停下', nodot: '没有人中持续伤害', nocurse: '目标身上没有你的咒', fox: '先点中脚下有青火的真身', notarget: '没有目标', close: '太近了，冲不起来' }[e.why]; if (m) { toast(m, e.why); sfx('fail', .7) } HUD.shake = { id: e.id==='w_execute'?'w_rend':e.id, t: NOW } } break;
  }
  for (const e of G.ev) mech4Events(G, e);      /* 第三个小副本的事件（45_mech4.js）：放在大 switch 后面，它的大字压过前面的 */
  for (const e of G.ev) mech5Events(G, e);      /* 第四个小副本的事件（45_mech5.js）：放在大 switch 后面，它的大字压过前面的 */
  G.ev.length = 0;
}
function zonePath(c, z, k) {
  const [X, Y] = W2S(z.x, z.y), Z = VIEW.z; c.beginPath();
  if (z.kind === 'line') { const ca = Math.cos(z.a), sa = Math.sin(z.a), L = z.len * k, w = z.w / 2, pt = (al, pe) => [X + (al * ca - pe * sa) * Z, Y + (al * sa + pe * ca) * Z * KY], p = [pt(0, -w), pt(L, -w), pt(L, w), pt(0, w)]; c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < 4; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); return }
  const rx = z.r * Z * k, ry = rx * KY;
  if (z.kind === 'circle' || z.kind === 'soak') c.ellipse(X, Y, rx, ry, 0, 0, TAU); else { c.moveTo(X, Y); c.ellipse(X, Y, rx, ry, 0, z.a - z.half, z.a + z.half); c.closePath() }
}
function drawFlame(c, X, Y, s, t, ph) {
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const w = (9 - i * 2.4) * s, h = (24 - i * 5.5) * s * (1 + Math.sin(t * (9 + i * 3) + ph + i) * .13), sw = Math.sin(t * (6 + i * 2) + ph * 2 + i) * 3 * s; c.fillStyle = ['rgba(200,70,20,.8)', 'rgba(245,140,40,.8)', 'rgba(255,228,150,.85)'][i]; c.beginPath(); c.moveTo(X - w, Y); c.quadraticCurveTo(X - w * 1.1, Y - h * .5, X + sw, Y - h); c.quadraticCurveTo(X + w * 1.1, Y - h * .5, X + w, Y); c.quadraticCurveTo(X, Y + w * .5, X - w, Y); c.fill() }
  c.globalCompositeOperation = 'source-over';
}
/* 一个人长什么样：按身上实际穿的一件件画（WEAR.look，29b_wear.js）。
   u 可以是场上的单位（u.gear.eq）、存档里的角色（ch.eq）；电脑队友和对手没有装备，按职业、等级、名字配一身（u.gear.look 是 2 就当他穿得好）。 */
const BOT_EQ = {};
function heroEq(u) { if (u.gear && u.gear.eq) return u.gear.eq; if (u.eq) return u.eq; const hint = u.gear ? u.gear.look || 0 : 0, k = u.cls + '|' + (u.name || '') + '|' + (u.lv || 1) + '|' + hint; return BOT_EQ[k] || (BOT_EQ[k] = WEAR.botEq(u.cls, u.lv || 1, u.name, hint)) }
// 角色和战斗单位共用装备外观时，也不能把玩家时装写入队友的画笔缓存。
const khDressViews=new WeakMap();
function heroLook(u) {
  if(!CLS[u.cls])return mkLook(u.cls,u.race||'human',u.fac||'seal',u.gear?.look||0);
  const eq=heroEq(u);
  // 存档角色也有社交记录 soc。只有队员的 soc 为数字编号，不能把玩家当成故交。
  if(u.kind==='bot'||(!u.kind && Number.isInteger(u.soc))){
    const L=WEAR.look(u.cls,u.race||'human',u.fac||'seal',eq);
    return KH_FUSION.companion(L,u.name)
  }
  const base=ksRegalia(khVanityHero(u,eq),u);
  if(!CH||u!==CH&&u!==G?.player)return base;
  const dress=khDressId(CH);
  if(!dress)return base;
  let look=khDressViews.get(base);
  if(look?.dress!==dress){look={...base,dress};khDressViews.set(base,look)}
  return look
}
// 首领失力、触地、回弹三段。只有收到倒下事件才扬尘，读档或换房不会重播。
function khFall(u, r, dt) {
  if (u.alive) { r.dead = 0; r.fall = false; return 0 }
  const before = r.dead, fall = FX.impact && r.fall;
  r.dead = Math.min(1,before+dt/(u.mob === 'golem' ? 1.7 : fall ? 1.06 : .5));
  if (!fall) return r.dead;
  const p = r.dead;
  if (before < .54 && p >= .54) {
    const radius = clamp(u.r*1.4,42,88);
    burst(u.x,u.y,3,12,'rgba(180,160,128,.62)',radius*1.8,4,.46,50);
    ring(u.x,u.y,radius*.3,radius,.27,'192,172,144',2);
    FX.shake = Math.max(3.8,FX.shake);
  }
  if (p < .14) return .06*p/.14;
  if (p < .54) return .06+.94*((p-.14)/.40)**2;
  return p < .74 ? 1-.065*Math.sin((p-.54)*PI/.20) : 1;
}
function khSpark(c,u,r,X,Y,an) {
  const k = r.kick;
  if (!FX.impact || !k || !k.heavy || FX.low || NOW < k.start || NOW-k.start > .14) return;
  const Z = VIEW.z, dx = Math.sign(k.dx)*Math.min(22,u.r*.5)*Z;
  fxStar(c,(an ? an.X : X)-dx,(an ? an.Y : Y)-Math.min(uz(u),utop(u)*.55)*Z,NOW-k.start,12*Z,ANC.gold,.14);
}
function drawUnit(c, G, u, al, t, dt, selfMark) {
  if(G.crown&&u.team===1&&(crownCustom(G,u)||crownOuterEntry(c,G,u,al,t)))return;
  const r = rs(u), wx = lerp(u.px, u.x, al), wy = lerp(u.py, u.y, al), [X, Y] = W2S(wx, wy), Z = VIEW.z;
  r.a += angDiff(r.a, u.face) * (1 - Math.exp(-dt * (u.kind === 'boss' ? 30 : 15))); r.mv += ((u.moving ? 1 : 0) - r.mv) * (1 - Math.exp(-dt * 12));
  if(u===G.player && u.cls==='rogue' && G.khPathState?.ti===2)khDrawShade(c,G,t);
  const down = khFall(u,r,dt);
  { const ca = Math.cos(r.a); r.dir = ca > .24 ? 1 : ca < -.24 ? -1 : (r.dir || 1) }      // 人是侧身画的：只分朝左朝右，正上正下时保持原来那边，免得来回翻
  // 目标穿过施法者时，收招仍朝原目标的实际方向。战斗朝向和凝视判定不变。
  if(r.gesture?.dir&&G.t-r.gesture.start<r.gesture.duration&&!u.cast)r.dir=r.gesture.dir;
  const actT = u.actT + (G.state === 'play' ? al * TICK : 0);
  const at = u === G.player ? khSwingTime(u,r,actT) : actT;
  let hit = u.hitT > (u.team === 1 ? .13 : 0) && (FX.impact || u.team === 0) ? 1 : 0;
  if (u.team === 1) {
    const art = u.def.art, k = art[0], bodyZ = Z*khBossSize(u);
    // 独立于命中点和地圈，轻怪退得远，首领只受一点冲力。
    let jx = 0;
    if (FX.impact && r.kick) {
      const age = NOW-r.kick.start;
      if (age < .07) hit = age >= 0 ? 1 : 0;
      if (age >= .18) r.kick = null;
      else if (age >= 0) jx = r.kick.dx*Z*(age < .036 ? age/.036 : ((.18-age)/.144)**2);
    }
    const sprite=khBestiary.find(u.mob), beast=khBeastMotion.pick(u);
    if (k === 'golem' && !sprite && !beast) { drawGolem(c, X + jx, Y, { s: bodyZ, a: r.a, t, act: u.act, at, mv: r.mv, walk: u.walk, bc: u.bc, dead: down, enr: u.enr, wind: 1.4 }); if (u.bc && u.bc.id === 'cast' && !FX.low) { const a = Math.random() * TAU, d = 110 + Math.random() * 60; part({ x: wx + Math.cos(a) * d, y: wy + Math.sin(a) * d, z: 40 + Math.random() * 90, vx: -Math.cos(a) * d * 1.6, vy: -Math.sin(a) * d * 1.6, life: .55, r: 5, c: 'violet' }) } if (r.kick) khSpark(c,u,r,X+jx,Y,null); return }
    if (r.dead >= 1) return;
    const retained=!u.alive&&khEco.get('art')?.falling?.(u,r);
    if(retained==='ground')return;
    c.globalAlpha = retained?1:r.fall && FX.impact ? Math.min(1,(1-r.dead)/.44) : 1-r.dead;
    if(u.m7down)c.globalAlpha*=.35; // 沉祝倒下后留下半透明水影，兼容不支持画布滤镜的手机。
    const an = anBegin(c, G, u, al, X + jx, Y);      /* 攻击动作（41_anim.js）：按这一刻的姿势把画布挪好；anArg 关掉自带的「往前一探」；anEnd 收回来再叠特效 */
    if (beast) {
      khBeastMotion.unit(c,beast,X+jx,Y,u,r,an,t,at,Z);
    } else if (sprite) {
      const fly=art[4]&&u.mob!=='t_tuo',fallen=r.fall&&FX.impact;
      if(fly||fallen){
        const lift=fly?((art[4].lift||0)+(art[4].bob?Math.sin(t*2.2)*4:0)):0;
        c.save();c.translate(X+jx,Y-(lift*(1-down)+u.r*.12*down)*Z);
        if(fallen)c.rotate(.18*down*r.dir);
        c.translate(-X-jx,-Y)
      }
      khBestiary.unit(c,X+jx,Y,sprite,u,r,an,t,at,fallen?down*.66:down,hit,Z);
      if(fly||fallen)c.restore();
    } else {
    const collapse = r.fall && FX.impact && (k === 'dy' || k === 'dyb');
    if (collapse) {
      // 缩身适可而止，保留轮廓。飞行首领先落地，重心再顺着脸朝的方向扑倒。
      const pose = art[4], lift = pose ? (pose.lift || 0)+(pose.bob ? Math.sin(t*2.2)*4 : 0) : 0;
      const tilt = ((pose && pose.tilt || 0)*(1-down)+.18*down)*r.dir;
      c.save(); c.translate(X+jx,Y-(lift*(1-down)+u.r*.12*down)*Z); c.rotate(tilt); c.translate(-X-jx,-Y);
    }
    else if (art[4]) bossPose(c, art[4], X + jx, Y, r.dir, t);      /* 换姿态：抬头、离地、飘（46_raid2.js） */
    if (k === 'dy') drawDy(c, X + jx, Y, art[1], anArg(an, { variant:u.mob, s: bodyZ * (art[2] || 1), dir: r.dir, t, walk: u.walk, mv: r.mv, act: u.act, at, hit, dead: collapse ? down*.60 : down }));
    else if (k === 'dyb') drawDyBoss(c, X + jx, Y, art[1], anArg(an, { actor:u,royal:u.kind==='boss', s: bodyZ * (art[2] || 1), dir: r.dir, t, walk: u.walk, mv: r.mv, act: u.act, at, hit, dead: collapse ? down*.60 : down }));
    else if (k === 'shard') drawShard(c, X + jx, Y, { s: Z * (art[1] || 1), t, mv: r.mv, walk: u.walk, idx: u.id, mother:u.mob==='shardmom', stun: u.stun > 0 });
    else if (k === 'beast') { const sc = Z * (art[2] || 1); if (down > 0) { c.save(); c.translate(X, Y); c.scale(1, 1 - down * .5); drawBeast(c, 0, 0, art[1], { s: sc, a: r.a, t: 0, walk: u.walk, mv: 0, act: 'stag', at: .6 }); c.restore() } else drawBeast(c, X + jx, Y, art[1], { s: sc, a: r.a, t, walk: u.walk, mv: r.mv, act: u.act, at, wind: u.bc ? u.bc.dur : u.wind || 1.2, idx: u.id }) }
    else {
      const sc = bodyZ * (art[2] || 1), L = LOOK[art[1]]; let a = r.a; if (u.act === 'spin' && u.wind && at > u.wind && at < u.wind + .5) a += (at - u.wind) * 26;
      const o = { passive:!an && !down,s: sc, a, dir: r.dir, cp: u.bc ? u.bc.t / u.bc.dur : 0, walk: u.walk, mv: r.mv, t, act: u.act, at, hit: hit ? u.hitT / .2 * .6 : 0, wind: u.wind || 1.3 }; anArg(an, o);
      if (down > 0) { c.save(); c.translate(X, Y); c.rotate(down * PI / 2 * (u.id % 2 ? 1 : -1)); o.act = ''; o.mv = 0; drawHuman(c, 0, -2 * down, L, o); c.restore() } else drawHuman(c, X + jx, Y, L, o);
    }
    if (art[4] || collapse) c.restore();
    }
    anEnd(c, G, u, an);
    c.globalAlpha = 1;
    if (r.kick) khSpark(c,u,r,X+jx,Y,an);
    if (u.alive && (hasBuff(u, 'root') || hasBuff(u, 'slow'))) { c.strokeStyle = 'rgba(160,225,255,.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, (u.r + 6) * Z, (u.r + 6) * Z * KY, 0, 0, TAU); c.stroke() }
    if (u.alive && hasBuff(u, 'poison') && Math.random() < dt * 6) part({ x: wx + (Math.random() - .5) * 16, y: wy, z: 10 + Math.random() * 20, vz: 30, life: .6, r: 3.5, c: 'green' });
    return;
  }
  if (u.swal > 0) return;      /* 团本：被饕餮吞进肚子了，不画 */
  const L = heroLook(u), o = { cue:khSkillPose(G,u,r,al), passive:u!==G.player && u.alive,s: Z, a: r.a, dir: r.dir, cp: u.cast ? u.cast.t / u.cast.dur : 0, walk: u.walk, mv: r.mv, t, act: u.act, at, hit: hit ? u.hitT / .2 * .6 : 0 };
  if (!u.alive) { r.khBoard=null;c.save(); c.translate(X, Y); c.rotate(r.dead * PI / 2 * (u.id % 2 ? 1 : -1)); c.globalAlpha = 1 - r.dead * .3; o.act = ''; o.mv = 0; drawHuman(c, 0, -2 * r.dead, L, o); c.restore(); c.globalAlpha = 1; return }
  if (hasBuff(u, 'evade')||khOrGhost(G,u)) c.globalAlpha = .55;      /* 闪避、牧师的灵体（render/orange-guard.js）：人变淡 */
  if(u===G.player&&CH?.khBossWear)o.bpWear=bpTrim(CH);
  const ride=khRider(G,u);
  // 水面画笔结束即还原 qsw，帧外发射点仍应和这一帧显示的游泳姿势一致。
  if(L.dress===4)r.peachWater=!!o.qsw;
  const body=u.khSu?khSuCanvas.body(G,u):1;
  const job=u===G.player&&khEco.get(G.kind==='field'?'gather':'corpse')?.motion?.(G);
  const focus=u===G.player&&G.kind==='field'&&!o.qsw;
  const painter=(job||focus)&&khEco.get('art'),zoom=body*Z*(selfMark?.scale||1);
  if(!focus&&r.khBoard)r.khBoard=null;
  const phase=focus&&painter?.transfer?.(r,ride,job,dt);
  const midway=phase?.seated>0&&phase.seated<1;
  const steed=midway?phase.id:ride;
  const delay=phase?.delay||0;
  // 副本里全队一起上下马，脚边扬一小团尘土，免得坐骑凭空换掉
  if(!focus&&r.khSat!==undefined&&r.khSat!==!!steed)for(let i=0;i<(FX.low?2:6);i++)part({x:wx+(Math.random()-.5)*46,y:wy+(Math.random()-.5)*12,z:3+Math.random()*9,vx:(Math.random()-.5)*70,vz:16+Math.random()*26,life:.42,r:5.5,c:'rgba(206,190,160,.5)'});
  r.khSat=!!steed;
  let motion=job;
  if(job&&delay){
    // 慢钓传的是动作进度，只有抛竿段借时离鞍。等漂、咬钩和提竿保持原相位。
    if(!job.castTime)motion={...job,elapsed:Math.max(0,job.elapsed-delay),total:job.total-delay};
    else if(job.elapsed<job.castEnd){
      const f=delay/job.castTime;
      motion={...job,elapsed:Math.max(0,job.elapsed-f*job.castEnd)/(1-f)}
    }
  }
  const work=motion&&!midway&&painter?.activity?.(motion,X,Y,r.dir,zoom);
  if(work){
    r.rise=0;r.seatX=0;
    painter.worker(c,X,Y,L,zoom,t,work,o.qsw)
  }else if(steed){
    if(midway)o.board=phase;
    if(selfMark)o.s*=selfMark.scale;
    o.world=true;o.riderScale=body;o.run=khRideSpeed(G,u)>1;o.anchor=r;
    r.rise=khDrawRider(c,X,Y,L,o,steed);
  }else{
    r.rise=0;r.seatX=0;
    o.s*=body;
    if((G.kind==='dungeon'||G.kind==='bg'||G.kind==='arena')&&u!==G.player&&u.team===G.player.team&&u.kind==='bot'){
      o.raidPose=r;o.raidId=u.id;o.raidLite=true
    }
    if(u===G.player&&L.dress&&!FX.low&&FX.impact!==false&&!rqQuiet(G))
      KH_FUSION.dressGlow(c,X,Y,L,o,o.s*(selfMark?.scale||1),G);
    if(selfMark)khSampleHero(c,selfMark,X,Y,L,o);else drawHuman(c,X,Y,L,o)
  }
  c.globalAlpha = 1;
  if(rqQuiet(G))return;
  // 贴身法术跟随骑手的鞍位、朝向和体型。地圈仍以角色碰撞点为中心。
  const off=steed?r.seatX||0:0,baseX=X+off,baseY=Y-r.rise;
  const bodyScale=khFxBodyScale(r,L)*(selfMark?.scale||1),bodyZ=bodyScale*Z;
  const fxX=wx+off/Z,lift=r.rise/Z;
  if(u.khSu)khSuCanvas.eyes(c,G,u,baseX,baseY,bodyZ,r.dir);
  if (u.shield > 0 || u.khShell>0&&u.khUntil>G.t || khPathWallNow(G,u)>0 || u.khOrSh>0&&u.khOrShT>G.t) { c.strokeStyle = u.khShell>0&&u.khUntil>G.t?'rgba(114,234,212,.65)':'rgba(255,236,170,.55)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(baseX, baseY - 33 * bodyZ, 21 * bodyZ, 40 * bodyZ, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,236,170,.07)'; c.fill() }
  if (hasBuff(u, 'wall')) { c.strokeStyle = 'rgba(190,210,235,.75)'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(baseX, baseY - 33 * bodyZ, 23 * bodyZ, 42 * bodyZ, 0, 0, TAU); c.stroke() }
  if (hasBuff(u, 'dot')) { for (let i = 0; i < 2; i++) { const a = t * 3.2 + i * PI; LIGHTS.push({ x: baseX + Math.cos(a) * 15 * bodyZ, y: baseY - (26 + Math.sin(a) * 9) * bodyZ, r: 11 * Z, c: 'violet', a: .9 }) } }
  if (hasBuff(u, 'hot') && Math.random() < dt * 5) part({ x: fxX + (Math.random() - .5) * 20, y: wy, z: lift+(6 + Math.random() * 20)*bodyScale, vz: 36, life: .7, r: 3.5, c: 'green' });
  if (u.cast && u.cls === 'mage' && Math.random() < dt * 24) part({ x: fxX + (Math.random() - .5) * 26, y: wy + (Math.random() - .5) * 10, z: lift+(30 + Math.random() * 30)*bodyScale, vz: 30, life: .4, r: 3.5, c: u.cast.id==='m_bolt' && u.flags?.t_frostbolt?'ice':'fire' });
  if (u.hot && Math.random() < dt * 20) part({ x: fxX + (Math.random() - .5) * 20, y: wy, z: lift+(40 + Math.random() * 20)*bodyScale, vz: 40, life: .4, r: 4, c: 'fire' });
}
/* @include render/five-map.js */
/* @include render/art-read.js */
// 野外只合成地砖和地表色。树木、任务对象、角色和战斗提示每帧独立投影。
// 缓冲尺寸含少量行走余量。缩放、旋转、换区和内存不足时直接走原地砖绘制。
function khFieldLayer(c,hw,hh,Z){
  if(!c.getTransform||typeof document==='undefined'||!(Z>0))return false;
  const m=c.getTransform(),pad=64,w=c.canvas.width+pad*2,h=c.canvas.height+pad*2;
  if(w*h>2000000||m.a!==m.d||m.a<=0||m.b||m.c||m.e||m.f)return false;
  const d=m.a, rec=khPilotSheets[0],src=SCENE.tile,tint=SCENE.tint;
  const x=(CAM.sx-CAM.x*Z)*d,y=(CAM.sy-CAM.y*Z*KY)*d;
  if(rec.src!==src||rec.tint!==tint||rec.sw!==w||rec.sh!==h||rec.scale!==d||Math.abs(rec.z-Z)*w>.07){
    if(rec.cv&&(rec.sw!==w||rec.sh!==h)){khPilotFree(rec.cv);rec.cv=rec.buf=null}
    Object.assign(rec,{src,tint,scale:d,sw:w,sh:h,z:Z,ready:false});return false
  }
  let dx=Math.round(x-rec.x),dy=Math.round(y-rec.y);
  if(!rec.ready||Math.max(Math.abs(dx),Math.abs(dy))>pad-2){
    if(!rec.cv){
      const sheet=khTryLayer(w,h);if(!sheet)return false;
      rec.cv=sheet.cv;rec.buf=sheet.ctx
    }
    const b=rec.buf;if(!b||b.isContextLost?.()){khPilotFree(rec.cv);rec.cv=rec.buf=null;rec.ready=false;return false}
    b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,w,h);b.setTransform(d,0,0,d,pad,pad);
    const more=(pad/d+Math.abs(CAM.sx)+Math.abs(CAM.sy)+2)/Z;
    khFieldFloor(b,hw+more,hh+more/KY,Z);
    Object.assign(rec,{x,y,z:Z,ready:true});dx=dy=0
  }
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(rec.cv,dx-pad,dy-pad);c.restore();
  return true
}
function khFieldFloor(c,hw,hh,Z){
    const T = SCENE.tile, TW = TILE_W, x0 = Math.floor((CAM.x - hw - 10) / TW), x1 = Math.floor((CAM.x + hw + 10) / TW), y0 = Math.floor((CAM.y - hh - 10) / TW), y1 = Math.floor((CAM.y + hh + 10) / TW), w = TW * Z + .6, h = TW * Z * KY + .6;
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const [X, Y] = W2S(i * TW, j * TW); c.drawImage(T, X, Y, w, h) }
    const zn = ZONE, tn = SCENE.tint, K = tn.width / zn.w, wx0 = Math.max(-zn.w / 2, CAM.x - hw - 20), wx1 = Math.min(zn.w / 2, CAM.x + hw + 20), wy0 = Math.max(-zn.h / 2, CAM.y - hh - 20), wy1 = Math.min(zn.h / 2, CAM.y + hh + 20);      // 只贴看得见的那一块
    if (wx1 > wx0 && wy1 > wy0) { const [X, Y] = W2S(wx0, wy0); c.drawImage(tn, (wx0 + zn.w / 2) * K, (wy0 + zn.h / 2) * K * KY, (wx1 - wx0) * K, (wy1 - wy0) * K * KY, X, Y, (wx1 - wx0) * Z, (wy1 - wy0) * Z * KY) }
}
function drawGround(c, hw, hh) {
  if (SCENE.kind === 'five') return drawFiveGround(c, G, hw, hh);
  if (SCENE.kind === 'big') { drawBigGround(c, hw, hh); return }      /* 团本大地图（36_raidmap.js） */
  const Z = VIEW.z;
  if (SCENE.kind === 'field') {
    if(!khFieldLayer(c,hw,hh,Z))khFieldFloor(c,hw,hh,Z);
    return;
  }
  drawRoomGround(c, SCENE.g, hw, hh);
}
// 裁出镜头内的一块。五人本相邻底图在两地中线拼接，避免覆盖彼此的地面。
function drawRoomGround(c, G0, hw, hh, dy=0, top=-Infinity, bottom=Infinity) {
  const Z = VIEW.z, bs = G0.bs, g = G0.cv, gw = LW / Z * bs, gh = LH / Z * bs;
  const gx = (CAM.x - hw + G0.ox) * bs - CAM.sx / Z * bs, gy = (CAM.y - dy - hh + G0.oy) * KY * bs - CAM.sy / Z * bs;
  // 五人本和秘境只在完全处于同一室内时复用当前倍率的静态底图。
  // 临近桥、换区或接缝仍按真实边界裁切。路线、机关和词缀预警不进入底图。
  if(SCENE.kind==='five'&&gx>=0&&gx+gw<=g.width&&gy>=Math.max(0,(top+G0.oy)*KY*bs)&&
      gy+gh<=Math.min(g.height,(bottom+G0.oy)*KY*bs)&&
      khPilotPan(c,0,g,-gx*LW/gw,-gy*LH/gh,g.width*LW/gw,g.height*LH/gh))return;
  const x0 = Math.max(0, gx), y0 = Math.max(0, gy, (top + G0.oy) * KY * bs), x1 = Math.min(g.width, gx + gw), y1 = Math.min(g.height, gy + gh, (bottom + G0.oy) * KY * bs); if (x1 > x0 && y1 > y0) c.drawImage(g, x0, y0, x1 - x0, y1 - y0, (x0 - gx) / gw * LW, (y0 - gy) / gh * LH, (x1 - x0) / gw * LW, (y1 - y0) / gh * LH);
}
function render(G, al) {
  const c = CX, P = G.player, t = NOW, dt = FDT, B = G.boss;
  // 镜头：跟着自己，往目标那边偏一点，好让两边都在画面里
  const pxw = lerp(P.px, P.x, al), pyw = lerp(P.py, P.y, al), tg = G.byId[P.target]; let fx = pxw, fy = pyw;
  const lens=khRaidLens(G), scripted=!lens||lens==='dragon'||khRaidCut(G);
  if (P.alive && tg && tg.alive && tg.combat && (!lens||tg.team===1)) { fx += clamp((tg.x - pxw) * .42, -170, 170); fy += clamp((tg.y - pyw) * .42, -175, 175) } else if (!P.alive && B) { fx = B.x; fy = B.y + 70 }
  const focus=khBossView(G,P,B,tg,pxw,pyw,dt,lens), Z=VIEW.z;
  if(focus?.preview)fx+=clamp((focus.b.x-pxw)*.54,-155,155)*focus.weight;
  if(focus)fx=khBossSide(fx,pxw,focus);
  fy=khBossFocus(fy-16,pyw,focus); const hw = LW / 2 / Z, hh = LH / 2 / (Z * KY), lm = SCENE.lim;
  fx = hw * 2 >= lm.x1 - lm.x0 ? (lm.x0 + lm.x1) / 2 : clamp(fx, lm.x0 + hw, lm.x1 - hw); fy = hh * 2 >= lm.y1 - lm.y0 ? (lm.y0 + lm.y1) / 2 : clamp(fy, lm.y0 + hh, lm.y1 - hh);
  // 入口在地图边缘时给队伍留出空间，避免队长落在技能键或选路按钮下面。
  if(!focus&&P.alive&&(G.khLand||G.ks?.star)){
    if(G.khLand)fx=clamp(fx,pxw-.13*LW/Z,pxw+.22*LW/Z);
    fy=Math.max(fy,pyw-(LH*.12)/(Z*KY));
  }
  // 把玩家与必须转火的近处目标一起留在技能栏上方。
  if(scripted&&G.night&&P.alive){
    const j=G.night.cast;
    const marked=G.byId[j?.guard||j?.scale||G.night.head];
    if(marked?.alive){
      const floor=HUD.vitals.y-55;
      const eye=marked.y-(floor-LH*.5)/(Z*KY);
      const upper=pyw+(LH*.5-105)/(Z*KY);
      fy=Math.min(Math.max(fy,eye),Math.max(upper,fy),lm.y1-hh);
    }
  }
  if(scripted){
    const yard=ntYardWeight(G,pxw,pyw);
    if(yard&&P.alive)[fx,fy]=ntYardView(G,pxw,pyw,fx,fy,yard,Z);
    if(G.rideQuest)[fx,fy]=rqFocus(G,pxw,pyw,fx,fy,Z);
    if(G.crown)[fx,fy]=crownFocus(G,pxw,pyw,fx,fy,Z);
  }
  if(lens)[fx,fy]=khSampleFocus(G,pxw,pyw,fx,fy,Z,lens,focus);
  const kf = 1 - Math.exp(-dt * 5); CAM.x += (fx - CAM.x) * kf; CAM.y += (fy - CAM.y) * kf;
  khCamera(dt);
  if(G.crown&&crownSiege.active(G))crownSiege.tremor(G);
  if(crownAerie.active(G))crownAerie.tremor(G);
  c.setTransform(PXS, 0, 0, PXS, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#060607'; c.fillRect(0, 0, LW, LH);
  // 遮挡由上层断口和下层地面共同决定，坠落时只画这一遍队员和契兽。
  if(G.rideQuest?.phase==='fall'){
    rqSFX(G,G.rideQuest);
    RQ_SHAFT.pass(c,G,hw,hh);
    if(VIG)c.drawImage(VIG,0,0,LW,LH);
    return
  }
  const selfMark=khSampleMark(G,pxw,pyw,lens), pilot=!!selfMark;
  const slope=bpAngle(G);
  if(slope){
    c.save();c.translate(LW/2,LH/2);c.rotate(slope);c.translate(-LW/2,-LH/2);
    drawGround(c,hw+hh*Math.abs(dsin(slope)),hh+hw*Math.abs(dsin(slope)));
  }else drawGround(c, hw, hh);
  khEcoScene.draw(c,G);khWalk.draw(c,G);
  if(G.crown){crownBridgeDraw(c,G);crownWyrm(c,G)}
  if(G.rideQuest){
    rqWorldFX(c,G);
    rqFallGround(c,G,G.rideQuest)
  }
  const samplePaint=!slope&&pilot;
  const vis = (x, y, m) => { const dx = (x - CAM.x) * Z, dy = (y - CAM.y) * Z * KY; return dx > -LW / 2 - m && dx < LW / 2 + m && dy > -LH / 2 - m * .5 && dy < LH / 2 + m * 1.6 };
  for (let i = FX.decals.length - 1; i >= 0; i--) { const d = FX.decals[i]; d.t += dt; if (d.t >= d.life) { FX.decals.splice(i, 1); continue } const [X, Y] = W2S(d.x, d.y); if(samplePaint&&(X+d.r*Z<0||X-d.r*Z>LW||Y+d.r*Z<0||Y-d.r*Z>LH))continue; c.fillStyle = 'rgba(0,0,0,' + .42 * (1 - d.t / d.life) + ')'; c.beginPath(); c.ellipse(X, Y, d.r * Z, d.r * Z * KY, 0, 0, TAU); c.fill() }
  // 己方铺在地上的：圣骑士的灼地、猎人的箭雨和冰夹
  for (const f of G.fz) {
    const [X, Y] = W2S(f.x, f.y), rx = f.r * Z, pu = .5 + .5 * Math.sin(t * 7);
    const ally=f.by!==P.id&&G.byId[f.by]?.team===P.team;
    // 灼地仍执行原有粒子生成逻辑。箭雨包含从上方飘落的箭矢。
    if(samplePaint&&f.k!=='holy'&&(X+rx+32<0||X-rx-32>LW||Y+rx+32<0||Y-rx-175>LH))continue;
    if(f.k==='cloud'){
      // 毒云和箭雨共用范围判定，毒云显示青绿色雾气，不再飘落箭矢。
      c.save();if(ally)c.globalAlpha*=.4;c.beginPath();c.ellipse(X,Y,rx,rx*KY,0,0,TAU);
      c.fillStyle='rgba(127,188,87,.13)';c.fill();c.strokeStyle='rgba(168,211,113,.75)';c.lineWidth=1.5;c.stroke();
      if(!FX.low&&!(samplePaint&&ally))for(let j=0;j<5;j++){
        const a=t*.65+j*2.4+f.id,d=rx*(.25+j*.09);
        c.beginPath();c.ellipse(X+Math.cos(a)*d,Y+Math.sin(a)*d*KY,rx*.25,rx*.11,a*.1,0,TAU);
        c.fillStyle='rgba(165,219,92,.12)';c.fill()
      }
      c.restore();continue
    }
    c.beginPath(); c.ellipse(X, Y, rx, rx * KY, 0, 0, TAU);
    if (f.k === 'holy') {
      c.fillStyle=ally?'rgba(255,200,90,.05)':'rgba(255,200,90,' + (.13 + pu * .05) + ')';c.fill();
      c.strokeStyle=ally?'rgba(255,220,130,.22)':'rgba(255,220,130,.7)';c.lineWidth=2;c.stroke();
      LIGHTS.push({ x: X, y: Y, r: rx * 1.1, c: 'gold', a: ally?.1:.25 });
      if (!FX.low && Math.random() < dt * (ally?12:30)) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * f.r; part({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, z: 2, vz: 50 + Math.random() * 40, life: .6, r: 4, c: 'gold' }) }
    } else {
      c.save(); if(ally)c.globalAlpha*=.4;
      c.fillStyle = 'rgba(200,190,150,.1)'; c.fill(); c.strokeStyle = 'rgba(216,200,144,.6)'; c.lineWidth = 1.6; c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]); c.strokeStyle = 'rgba(220,210,180,.8)'; c.lineWidth = 1.2; for (let i = 0; i < (samplePaint&&ally?4:9); i++) { const sd = i * 12.9898 + Math.floor(t * 9) * 78.233, a = (Math.sin(sd) * 43758.5453 % 1) * TAU, d = Math.abs(Math.sin(sd * 1.7) * 9731.1 % 1) * f.r, ph = (t * 3 + i * .37) % 1, x2 = X + Math.cos(a) * d * Z, y2 = Y + Math.sin(a) * d * Z * KY - (1 - ph) * 90; c.beginPath(); c.moveTo(x2 + 4, y2 - 16); c.lineTo(x2, y2); c.stroke() }
      c.restore()
    }
  }
  for (const tr of G.traps) {
    const ally=tr.by!==P.id&&G.byId[tr.by]?.team===P.team;
    c.save();if(ally)c.globalAlpha*=.4;
    const [X, Y] = W2S(tr.x, tr.y); c.strokeStyle = 'rgba(160,225,255,.85)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, Y, 15 * Z, 15 * Z * KY, 0, 0, TAU); c.stroke(); c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .3; c.moveTo(X + Math.cos(a) * 9 * Z, Y + Math.sin(a) * 9 * Z * KY); c.lineTo(X + Math.cos(a) * 15 * Z, Y + Math.sin(a) * 15 * Z * KY - 4) } c.stroke(); LIGHTS.push({ x: X, y: Y, r: 22 * Z, c: 'ice', a: ally?.2:.5 });c.restore()
  }
  // 洪流不铺红色地面，不遮盖首领机制的警示圈。
  const sea=P.khSoul?.surge;
  if(sea&&sea.until>G.t) {
    const [x,y]=W2S(sea.x,sea.y);
    c.save();c.strokeStyle='#74e4ff';c.lineWidth=1.7;
    for(let i=0;i<2;i++){
      const f=(G.t*1.15+i*.5)%1,r=(.2+.8*f)*138*Z;
      c.globalAlpha=(1-f)*.65;c.beginPath();c.ellipse(x,y,r,r*KY,0,0,TAU);c.stroke()
    }
    c.restore()
  }
  if(P.flags?.khForm)khWeaponGround(c,G,Z);
  if(P.flags?.khOrT>=2)khOrTerrain(c,G,Z);
  khSuCanvas.back(c,G,Z,al);
  khOrCanvas.back(c,G,Z,al);
  const trailUnder=khOrWarning(G);
  if(trailUnder){
    khSkillTrails(c,G,Z,al,true);
    for(const p of G.proj)if(khIsTrailBolt(p)&&vis(p.x,p.y,150)){
      const [wx,wy,h,ang]=khFxShot(G,p,al),[x,y]=W2S(wx,wy);
      khTrailBolt(c,p,x,y-h*Z,ang,Z,true)
    }
  }
  khWlCanvas.ground(c,G,al,Z,t);      // 术士的咒印、裂地（render/warlock.js）
  tal2Ground(c, G, t);      /* 天赋第二层以后铺在地上的：圣泉、灵木、北冥、火遁的火（42_tal2fx.js） */
  if (G.kind === 'dungeon') drawMech(c, G, t);
  if (G.kind === 'arena') drawArena(c, G, t);      // 竞技场：对手铺在地上的东西描红（65_arena.js）
  if (G.kind === 'bg') drawBg(c, G, t);      /* 战场：据点的圈、对面铺在地上的东西（66_bg.js） */
  if (G.ks) ksDraw(c, G, t);      /* 山海秘境：毒滩、火圈、狂怒红光 */
  if(G.bp)bpGround(c,G,t);      // 团本首领画在地上的圈和物件（boss/common.js）
  // 地上的危险区：全场最显眼的红
  let inDanger = P.alive && NT_TERROR.danger(G.night,pxw,pyw,P.id);
  const darkEdge=G.boss?.mob==='nt_rider'||G.boss?.mob==='t_yong';
  for (const z of G.zones) {
    const p = 1 - z.t / z.dur, pulse = .5 + .5 * Math.sin(t * 14), hot = p > .72 ? 1 : 0;
    if (z.kind === 'soak') {      // 分摊：金圈，要人站进来
      const [X, Y] = W2S(z.x, z.y), n = G.party.filter(u => u.alive && len2(u.x - z.x, u.y - z.y) <= z.r + 6).length;
      zonePath(c, z, 1); c.fillStyle = 'rgba(255,200,60,' + (.16 + .06 * pulse) + ')'; c.fill(); zonePath(c, z, Math.max(.05, p)); c.fillStyle = 'rgba(255,214,102,.26)'; c.fill();
      zonePath(c, z, 1); c.strokeStyle = 'rgba(255,224,130,.98)'; c.lineWidth = 2.6 + hot * pulse * 1.4; c.setLineDash([10, 6]); c.stroke(); c.setLineDash([]);
      txt(c, '分摊 · 站进来', X, Y - 4, '700 13px ' + FONT, '#ffe9a8', 'center', 3); txt(c, n + ' 人在圈里', X, Y + 12, '11px ' + FONT, n >= 3 ? '#9fe08a' : '#ffb090', 'center', 3); continue;
    }
    if (P.alive && inZone(z, pxw, pyw, 0)) inDanger = true;
    zonePath(c, z, 1); c.fillStyle = 'rgba(215,36,20,' + (.2 + .07 * pulse + hot * .1) + ')'; c.fill();
    zonePath(c, z, Math.max(.05, p)); c.fillStyle = 'rgba(255,84,40,' + (.3 + hot * .14) + ')'; c.fill();
    zonePath(c, z, 1);
    if(darkEdge){c.strokeStyle='rgba(33,11,9,.76)';c.lineWidth=5+hot*pulse*1.4;c.stroke()}
    c.strokeStyle = 'rgba(255,' + (120 + hot * 90) + ',70,.96)'; c.lineWidth = 2.4 + hot * pulse * 1.4; c.stroke();
    if (z.star && z.t < .5) { const [X, Y] = W2S(z.x, z.y), h = z.t / .5 * 330 * Z; c.strokeStyle = 'rgba(170,225,255,.9)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(X + h * .25, Y - h - 60 * Z); c.lineTo(X, Y - h); c.stroke(); LIGHTS.push({ x: X, y: Y - h, r: 46 * Z, c: 'cyan', a: 1 }); LIGHTS.push({ x: X, y: Y - h, r: 18 * Z, c: 'white', a: 1 }) }
  }
  for (let i = FX.rings.length - 1; i >= 0; i--) { const r = FX.rings[i]; r.t += dt; if (r.t >= r.life) { FX.rings.splice(i, 1); continue } const k = r.t / r.life, rr = lerp(r.r0, r.r1, 1 - (1 - k) * (1 - k)) * Z, [X, Y] = W2S(r.x, r.y); if(samplePaint&&(X+rr+r.w<0||X-rr-r.w>LW||Y+rr+r.w<0||Y-rr-r.w>LH))continue; c.strokeStyle = 'rgba(' + r.col + ',' + (1 - k) * .85 + ')'; c.lineWidth = r.w * (1 - k * .6); c.beginPath(); if (r.half) c.ellipse(X, Y, rr, rr * KY, 0, r.a - r.half, r.a + r.half); else c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.stroke() }
  // 影子、脚下的圈
  anGround(c, G, al);      /* 攻击动作落在地上的那部分：裂地、震波、尘土（41_anim.js） */
  let list = [];
  for (const u of G.units) { const ap = anPose(G, u, al), ux = lerp(u.px, u.x, al) + (ap ? ap.ox : 0), uy = lerp(u.py, u.y, al) + (ap ? ap.oy : 0); if (!vis(ux, uy, u.kind==='boss'?225:Math.min(170,62+(u.r*2.1+30)*Z))) continue; list.push([uy + (u.alive ? 0 : -6), 1, u]); if ((!u.alive && u.mob !== 'golem') || G.night?.cast?.unlit === u.id || (G.crown && u.team===1 && (crownCustom(G,u)||crownOuterShadow(G,u)))) continue; const [X, Y] = W2S(ux, uy), beast = u.kind==='boss' && khBeastMotion.pick(u), rr = beast ? clamp(beast.w*.35,u.r*.9,beast.h*.62)*Z : (u.mob === 'golem' ? 62 : u.r + 4) * Z * khBossSize(u); c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(X, Y + 1, rr, rr * KY, 0, 0, TAU); c.fill() }
  if (G.npcs) for (const n of G.npcs) if (vis(n.x, n.y, 120)) { list.push([n.y, 3, n]); const [X, Y] = W2S(n.x, n.y); c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(X, Y + 1, 16 * Z, 16 * Z * KY, 0, 0, TAU); c.fill() }
  if (G.relics) for (const q of G.relics) if (!q.got && vis(q.x, q.y, 60)) list.push([q.y, 4, q]);
  if (tg && tg.alive && P.alive&&!rqQuiet(G)&&!(G.crownClimb?.id===tg.id&&(crownSiege.active(G)||crownAerie.active(G)))) { const [X, Y] = W2S(lerp(tg.px, tg.x, al), lerp(tg.py, tg.y, al)), rr = (tg.r + 9) * Z; c.strokeStyle = 'rgba(255,86,62,.9)'; c.lineWidth = 2; c.setLineDash([9, 7]); c.lineDashOffset = -t * 22; c.beginPath(); c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]) }
  const ft = G.byId[P.ftarget]; if (ft && ft.alive && ft !== P&&!rqQuiet(G)) { const [X, Y] = W2S(lerp(ft.px, ft.x, al), lerp(ft.py, ft.y, al)), rr = (ft.r + 8) * Z; c.strokeStyle = 'rgba(127,224,138,.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.stroke() }
  if (P.alive&&!rqQuiet(G)) { const [X, Y] = W2S(pxw, pyw), rr = (P.r + 7) * Z, col = inDanger ? '255,70,50' : '255,214,120', pu = inDanger ? .5 + .5 * Math.sin(t * 18) : 0; c.fillStyle = 'rgba(' + col + ',' + (.14 + pu * .2) + ')'; c.beginPath(); c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(' + col + ',.98)'; c.lineWidth = 2.2 + pu * 1.5; c.stroke(); for (const u of G.party) if (hasBuff(u, 'burn') && u.alive) { const [x2, y2] = W2S(lerp(u.px, u.x, al), lerp(u.py, u.y, al)); c.strokeStyle = 'rgba(255,150,60,.7)'; c.lineWidth = 1.4; c.setLineDash([3, 4]); c.beginPath(); c.ellipse(x2, y2, (u.r + 2) * Z, (u.r + 2) * Z * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]) } }
  // 按远近排着画：景物、人、怪、飞行物
  for (const p of SCENE.props) if (vis(p.x, p.y, 200)) list.push([p.y, 0, p]); for (const p of G.pillars) if (vis(p.x,p.y,200)) list.push([p.y, 5, p]); for (const u of G.party) if (u.pet && u.alive && vis(u.pet.x,u.pet.y,110)) list.push([u.pet.y, 6, u]); for (const p of G.proj) if (vis(p.x,p.y,p.k === 'meteor' ? 420 : 150)) list.push([p.y + 4, 2, p]);
  khWlCanvas.list(G,list,al,vis);      // 术士的异兽和生魂。竞技场、战场的对手也在这里
  if(G.dgId==='night')ntDistrictCast(G,list,vis);
  else if(G.khLand)khLandProps(G,list,vis);
  anList(list);      /* 攻击动作里立着的特效（晶刺、水柱、落羽）和打在人身上的（咬、爪痕），跟人一起按远近排（41_anim.js） */
  let behindBoss=false, mask=null;
  const paintedMates=G.kind==='dungeon'&&G.party.length>=5?[]:null;
  list.sort((a, b) => a[0] - b[0]);
  const readability=khArtRead.prepare(G,list,al,Z);
  if(readability)list=readability.order;
  for (const [, k, o] of list) {
    if(k===48&&readability?.rocks.has(o)){khArtRead.rock(c,G,o,Z,al,readability);continue}
    if((k===1||k===6)&&readability?.front.has(k===6?o.pet:o)){
      khArtRead.foot(c,o,k===6,al,Z);
      if(k===1)rs(o).khReadTime=t
    }
    if(k===66){khWlCanvas.actor(c,G,o,al,Z,t);continue}
    if(k===41){rqProp(c,G,o,Z);continue}
    if(k===38){khLandProp(c,G,o,Z);continue}
    if(k===37){ntDrawCitizen(c,G,o,Z,t);continue}
    if (k === 0) {
      const [X, Y] = W2S(o.x, o.y), sp = o.sp, sz = Z * (o.sc || 1), hide = o.k === 'tree' && o.y > pyw && o.y - pyw < 190 && Math.abs(o.x - pxw) < 70;      // 树挡住自己的时候让它变淡
      if (hide) c.globalAlpha = .3; c.drawImage(sp.cv, X - sp.ax * sz, Y - sp.ay * sz, sp.w * sz, sp.h * sz); c.globalAlpha = 1;
      if (o.k === 'brazier') { const s = o.big ? 1.5 : 1; drawFlame(c, X, Y - 41 * Z, Z * s, t, o.ph); LIGHTS.push({ x: X, y: Y - 46 * Z, r: (118 * s + Math.sin(t * 11 + o.ph) * 8) * Z, c: 'fire', a: .55 }); if (!FX.low && Math.random() < dt * 5) part({ x: o.x + (Math.random() - .5) * 12, y: o.y, z: 52, vx: (Math.random() - .5) * 18, vz: 40 + Math.random() * 40, life: 1 + Math.random(), r: 2.2, c: 'fire' }) }
      else if (o.k === 'crystal') LIGHTS.push({ x: X, y: Y - o.sp.top * Z, r: 90 * o.s * Z, c: 'cyan', a: .42 + Math.sin(t * 1.4 + o.ph) * .1 });
      else if (o.glow) LIGHTS.push({ x: X, y: Y - o.glow[1] * Z, r: (o.glow[2] + Math.sin(t * 1.7 + (o.ph || 0)) * 5) * Z, c: o.glow[0], a: o.glow[3] || .45 });      // 景物自带的一团光：[颜色, 多高, 多大, 多亮]
      else if (o.k === 'totem') LIGHTS.push({ x: X, y: Y - 58 * Z, r: 44 * Z, c: 'cyan', a: .4 + Math.sin(t * 2 + o.ph) * .12 });
      else if (o.k === 'gate') { LIGHTS.push({ x: X, y: Y - 50 * Z, r: 150 * Z, c: 'cyan', a: .5 + Math.sin(t * 1.6) * .1 }); if (!FX.low && Math.random() < dt * 8) part({ x: o.x + (Math.random() - .5) * 80, y: o.y + 4, z: 10 + Math.random() * 70, vz: 30, life: 1.2, r: 3, c: 'cyan' }) }
    } else if (k === 1) {
      drawUnit(c, G, o, al, t, dt, o===P?selfMark:null);
      if(paintedMates&&o.kind==='bot'&&o.team===P.team&&o!==P&&o.alive&&!(o.swal>0)){
        const tile=RS.get(o.id)?.mateTile;
        if(tile?.paintT===t)paintedMates.push(tile)
      }
      if(!rqQuiet(G)&&o===P&&P.flags?.khOrT>=2)khOrTrail(c,G,...W2S(pxw,pyw),Z,t);
      if(o.kind==='boss' && o.alive && !o.def.sunk) {
        const ap=anPose(G,o,al), x=lerp(o.px,o.x,al)+(ap?ap.ox:0), y=lerp(o.py,o.y,al)+(ap?ap.oy:0);
        const h=khBossHeight(o), w=khBossWidth(o,1);
        if(focus && o===focus.b)mask={x,y,h,w};
        if(P.alive && !P.swal && pyw<=y && (y-pyw)*KY<h+8 && Math.abs(pxw-x)<w*.55+16)behindBoss=true;
        const lift=paintedMates?.length&&o.combat&&!o.m7down&&!(G.crown&&crownCustom(G,o));
        const warning=khOrWarning(G);
        if(lift||warning) {
          const [bx,by]=W2S(x,y);
          if(warning)khBossVeil(c,G,bx,by,w*Z,h*Z,lift?paintedMates:null);
          else khRaidCover.mates(c,paintedMates,bx,by,w*Z,h*Z);
        }
      }
    }
    else if (k === 5) drawPillar(c, o, t);
    else if (k === 6) { const p = o.pet, [X, Y] = W2S(lerp(p.px, p.x, al), lerp(p.py, p.y, al)); c.strokeStyle = rqQuiet(G)?'transparent':'rgba(140,220,140,.7)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(X, Y, 13 * Z, 13 * Z * KY, 0, 0, TAU); c.stroke(); drawDy(c, X, Y, 'tiangou', { s: Z * .82 * (p.sz || 1), dir: Math.cos(p.face) >= 0 ? 1 : -1, t, walk: p.walk, mv: p.mv, act: p.act, at: p.actT }) }      // 猎人的契兽
    else if (k === 7) anTall(c, o);      /* 41_anim.js */
    else if (k === 3) { const [X, Y] = W2S(o.x, o.y); drawHuman(c, X, Y, o.L, { passive:true,s: Z, a: o.face, walk: 0, mv: 0, t: t + o.ph, act: '' }) }
    else if (k === 4) { const [X, Y] = W2S(o.x, o.y), sp = o.spr && PIC_SPR[o.spr] ? spr('pic_' + o.spr, PIC_SPR[o.spr]) : spr('relic', () => bakeRelic(2)); c.drawImage(sp.cv, X - sp.ax * Z, Y - sp.ay * Z, sp.w * Z, sp.h * Z); LIGHTS.push({ x: X, y: Y - 12 * Z, r: (30 + Math.sin(t * 3 + o.x) * 6) * Z, c: 'gold', a: .7 }); if (Math.random() < dt * 4) part({ x: o.x + (Math.random() - .5) * 14, y: o.y, z: 6, vz: 40, life: .8, r: 2.5, c: 'gold' }) }
    else {
      const p = o;
      if (p.k === 'meteor') { const [X, Y] = W2S(p.x, p.y), h = p.t / .5 * 300 * Z; c.fillStyle = '#ffe2a8'; c.beginPath(); c.arc(X + h * .2, Y - h, 9 * Z, 0, TAU); c.fill(); LIGHTS.push({ x: X + h * .2, y: Y - h, r: 60 * Z, c: 'fire', a: 1 }); if (!FX.low) part({ x: p.x + h * .2 / Z, y: p.y, z: h / Z, vz: 60, life: .35, r: 10, c: 'fire' }); continue }
      if(trailUnder&&khIsTrailBolt(p))continue;
      const [wx,wy,height,ang]=khFxShot(G,p,al),[X,Y0]=W2S(wx,wy),Y=Y0-height*Z;
      if(khPeach.bolt(c,p,X,Y,ang,Z))continue;
      if(khIsTrailBolt(p)){khTrailBolt(c,p,X,Y,ang,Z,false);continue}
      if(p.k==='arrow'&&P.khSu)khSuCanvas.shot(c,G,p,X,Y,ang,Z);
      if(p.k==='fire'&&khOrCanvas.shot(c,G,p,X,Y,ang,Z))continue;
      if (p.k === 'fire') { c.fillStyle = '#ffe2a8'; c.beginPath(); c.arc(X, Y, 4.2 * Z, 0, TAU); c.fill(); LIGHTS.push({ x: X, y: Y, r: 30 * Z, c: 'fire', a: .95 }); if (!FX.low) part({ x: wx, y: wy, z: height, vx: (Math.random() - .5) * 20, vz: (Math.random() - .5) * 20, life: .28, r: 6.5, c: 'fire' }) }
      else if (p.k === 'ice') { c.save(); c.translate(X, Y); c.rotate(ang); c.fillStyle = '#d8f4ff'; c.beginPath(); c.moveTo(9 * Z, 0); c.lineTo(0, 3.2 * Z); c.lineTo(-7 * Z, 0); c.lineTo(0, -3.2 * Z); c.closePath(); c.fill(); c.restore(); LIGHTS.push({ x: X, y: Y, r: 20 * Z, c: 'ice', a: .9 }) }
      else if (p.k === 'holy') { c.fillStyle = '#fff4c8'; c.beginPath(); c.arc(X, Y, 3 * Z, 0, TAU); c.fill(); LIGHTS.push({ x: X, y: Y, r: 20 * Z, c: 'gold', a: .85 }) }
      else if (p.k === 'vbolt') { c.fillStyle = '#e8dcff'; c.beginPath(); c.arc(X, Y, 3.6 * Z, 0, TAU); c.fill(); LIGHTS.push({ x: X, y: Y, r: 26 * Z, c: 'violet', a: .95 }); if (!FX.low) part({ x: wx, y: wy, z: height, life: .25, r: 5, c: 'violet' }) }
      else { const l = (p.big ? 22 : 16) * Z, dx = Math.cos(ang), dy = Math.sin(ang); c.strokeStyle = '#0a0908'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(X - dx * l, Y - dy * l); c.lineTo(X, Y); c.stroke(); c.strokeStyle = '#d2c9b2'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(X - dx * l, Y - dy * l); c.lineTo(X, Y); c.stroke(); if (p.big) LIGHTS.push({ x: X, y: Y, r: 16 * Z, c: 'gold', a: .7 }) }
    }
  }
  // 自己站到大个子身后被挡住了：再描一遍自己，不然找不到人
  if(crownAerie.active(G))crownAerie.paint(c,G,G.byId[G.crownClimb.id],G.crownFallen||G.night,true);
  if(G.crown&&crownSiege.active(G))crownSiege.paint(c,G,G.byId[G.crownClimb.id],true);
  khSuCanvas.front(c,G,Z);
  khOrCanvas.front(c,G,Z);
  khWlCanvas.front(c,G,al,Z,t);
  if(!trailUnder)khSkillTrails(c,G,Z,al,false);
  if(P.cls==='warrior')khWarCutDraw(c,G,al);
  if (G.kind === 'dungeon') drawMechTop(c, G, t);
  if (G.kind === 'arena') drawArenaTop(c, G, t, al);      // 竞技场：对手的护盾和状态、倒计时
  if (G.kind === 'bg') drawBgTop(c, G, t, al);      /* 战场：头顶的名字和血条、烽火、倒计时（66_bg.js） */
  drawSys(c, G, t);
  tal2Draw(c, G, t);      /* 天赋第二层以后：朱雀、镇岳、头顶的状态字（42_tal2fx.js） */
  if (!khSampleLift(c,selfMark,behindBoss)&&behindBoss) { const r = rs(P), [X, Y] = W2S(pxw, pyw); c.globalAlpha = khOrGhost(G,P)?.5:.85; khDrawRider(c, X, Y, heroLook(P), { cue:khSkillPose(G,P,r,al),world:true,riderScale:P.khSu?khSuCanvas.body(G,P):1,run:khRideSpeed(G,P)>1,s: Z*(selfMark?.scale||1), a: r.a, dir: r.dir, cp: P.cast ? P.cast.t / P.cast.dur : 0, walk: P.walk, mv: r.mv, t, act: P.act, at: khSwingTime(P,r,P.actT+(G.state === 'play' ? al*TICK : 0)) },khRider(G,P)); c.globalAlpha = 1; c.strokeStyle = inDanger?'#ff5141':'#ffdc7b'; c.lineWidth = inDanger?3.4:2; c.beginPath(); c.ellipse(X, Y, (P.r + 7) * Z, (P.r + 7) * Z * KY, 0, 0, TAU); c.stroke() }
  if(G.khProc&&P.alive&&!(P.swal>0))khHeroFlare(c,G,P,al,t);
  for(let i=FX.beams.length-1;i>=0;i--){
    const b=FX.beams[i];b.t+=dt;
    if(b.t>=b.life){FX.beams.splice(i,1);continue}
    const k=1-b.t/b.life,a=khFxEndpoint(G,b.a,al),v=khFxEndpoint(G,b.b,al);
    const p0=W2S(a[0],a[1]),p1=W2S(v[0],v[1]);
    const y0=p0[1]-a[2]*Z,y1=p1[1]-v[2]*Z;
    if(b.chain){      // 锁链：深色描底，亮环一节一节往坦克这头流
      const al=Math.min(1,k*2.2);
      c.beginPath();c.moveTo(p0[0],y0);c.lineTo(p1[0],y1);
      if(b.chain===2){      // 守誓是两股金光
        c.strokeStyle='rgba(120,70,10,'+al*.5+')';c.lineWidth=7;c.stroke();
        c.strokeStyle='rgba('+b.col+','+al+')';c.lineWidth=3.6;c.stroke();
        c.setLineDash([14,10]);c.lineDashOffset=b.t*190;c.strokeStyle='rgba(255,252,232,'+al+')';c.lineWidth=2;c.stroke()
      }else{
        c.strokeStyle='rgba(34,18,8,'+al*.9+')';c.lineWidth=3;c.stroke();
        c.lineDashOffset=b.t*120;
        c.setLineDash([10,5]);c.strokeStyle='rgba(34,18,8,'+al+')';c.lineWidth=9;c.stroke();
        c.strokeStyle='rgba(222,158,88,'+al+')';c.lineWidth=6.4;c.stroke();
        c.lineDashOffset=b.t*120-2.5;c.setLineDash([5,10]);c.strokeStyle='rgba(60,30,12,'+al+')';c.lineWidth=2.4;c.stroke()
      }
      c.setLineDash([]);c.lineDashOffset=0;continue
    }
    c.strokeStyle='rgba('+b.col+','+k*.8+')';c.lineWidth=3*k+1;
    c.beginPath();c.moveTo(p0[0],y0);
    const mid=(p0[1]+p1[1])*.5-70*Z;
    c.quadraticCurveTo((p0[0]+p1[0])*.5,b.a.length>3||b.b.length>3?(y0+y1)*.5-30*Z:mid,p1[0],y1);
    c.stroke()
  }
  // 光
  c.globalCompositeOperation = 'lighter';
  for (const L of LIGHTS) { if (L.x+L.r<0 || L.x-L.r>LW || L.y+L.r<0 || L.y-L.r>LH || L.a<=0) continue; const g = GLOW[L.c] || GLOW.white; c.globalAlpha = Math.min(1, Math.max(0, L.a)); c.drawImage(g, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2) }
  LIGHTS.length = 0;
  for (let i = FX.parts.length - 1; i >= 0; i--) {
    const p = FX.parts[i]; p.life -= dt; if (p.life <= 0) { FX.parts[i] = FX.parts[FX.parts.length - 1]; FX.parts.pop(); continue }
    const dk = p.drag ? Math.exp(-p.drag * dt) : 1; p.vx *= dk; p.vy *= dk; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= p.g * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz *= -.3 }
    if (!p.add) continue; const [X, Y] = W2S(p.x, p.y), k = p.life / p.max, r = p.r * Z * (.5 + k * .5) * 2.2; if (X+r<0 || X-r>LW || Y-p.z*Z+r<0 || Y-p.z*Z-r>LH) continue; c.globalAlpha = Math.min(1, k * 1.4); c.drawImage(GLOW[p.c], X - r, Y - p.z * Z - r, r * 2, r * 2);
  }
  c.globalCompositeOperation = 'source-over';
  for (const p of FX.parts) { if (p.add) continue; const [X, Y] = W2S(p.x, p.y), k = p.life / p.max; if(samplePaint&&(X+p.r*Z<0||X-p.r*Z>LW||Y+(p.r-p.z)*Z<0||Y-(p.r+p.z)*Z>LH))continue; c.globalAlpha = Math.min(1, k * 1.5); c.fillStyle = p.c; c.beginPath(); c.arc(X, Y - p.z * Z, p.r * Z, 0, TAU); c.fill() }
  c.globalAlpha = 1;
  // 头顶：怪的血条和读条、队友的名字、营地的人、自己的箭头
  const mateNames=[],occupied=[];
  const foeBars = rqQuiet(G) ? null : readability?.bars||khFoeBarLayout(G, list, al, Z);
  const blocks=readability?[...readability.bars.values()]:null;
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  for (const [, k, u] of list) {
    if (k === 3) { const [X, Y] = W2S(u.x, u.y), yy = Y - (FIG.height(u.L.B) + FIG.top(u.L) * .3 - 1) * Z * FIG_K; /* 名字和任务记号放在头顶：0.4 换新画法后这里一直按旧的身高算，算出来是空的，名字和 ！？ 都没画出来 */ c.font = '600 10.5px ' + FONT; c.lineWidth = 2.8; c.strokeStyle = 'rgba(0,0,0,.8)'; c.strokeText(u.n, X, yy); c.fillStyle = '#e8d8ac'; c.fillText(u.n, X, yy); if (u.mark) { const by = yy - 16 + Math.sin(t * 4) * 2; c.font = '900 27px ' + FONTS; c.lineWidth = 4.5; c.strokeText(u.mark, X, by); c.fillStyle = u.mark === '…' ? '#9a9488' : '#ffd766'; c.fillText(u.mark, X, by); if (u.mark !== '…') LIGHTS.push({ x: X, y: by - 7, r: 22, c: 'gold', a: .5 }) } continue }
    if (k !== 1 || !u.alive || u.swal > 0 || rqQuiet(G)) continue; const [X, Y] = W2S(lerp(u.px, u.x, al), lerp(u.py, u.y, al));
    if (u.team === 1) {
      const bar = foeBars.get(u.id); if (!bar) continue; khFoeBar(c, bar, P); if (bar.boss) continue;      /* 小血条谁都有（render/foe-bars.js）；首领的读条在上方大血条下面 */
      const show = u.combat || u.id === P.target || u.hp < u.hpMax, top = bar.top;
      if (show) { if (u.stun > 0) { c.font = '600 10px ' + FONT; c.fillStyle = '#ffd766'; c.fillText('晕', X + bar.w / 2 + 9, top + 6) } else if (u.reset) { c.font = '10px ' + FONT; c.fillStyle = '#a89f8c'; c.fillText('脱战', X + bar.w / 2 + 14, top + 6) }
        if (u.bc && u.bc.id === 'cast') { const p = u.bc.t / u.bc.dur, ok = u.bc.intr; c.fillStyle = 'rgba(0,0,0,.75)'; c.fillRect(X - 26, top + 7, 52, 7); c.fillStyle = ok ? '#8a62d8' : '#6a6258'; c.fillRect(X - 25, top + 8, 50 * p, 5); c.font = '600 9px ' + FONT; c.lineWidth = 2.4; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(u.bc.n, X, top + 23); c.fillStyle = ok ? '#e8dcff' : '#c8c0b0'; c.fillText(u.bc.n, X, top + 23) } }
      else if (G.kind === 'field' && Math.abs(X - LW / 2) < 300) { const d = u.lv - P.lv; khFoeName(c, (u.elite ? '精英 ' : '') + u.name + ' ' + u.lv + ' 级', X, top - 5, (u.elite ? '600 ' : '') + '9.5px ' + FONT, u.elite ? '#f0c060' : d >= 3 ? '#e06a58' : d >= 1 ? '#e0b060' : d <= -4 ? '#8a8478' : '#d8cfbd', 2.4, 'rgba(0,0,0,.75)', .82) }
    }
    else if (u === P) { if(selfMark)continue; const PL = heroLook(P), r=rs(P), yy = Y - (r.rise||0) - (r.rise?r.seatScale:1) * (FIG.height(PL.B) + FIG.top(PL) * .3 + 12) * Z * FIG_K + Math.sin(t * 4) * 2; /* 自己头顶的金箭头：0.4 换画法后按旧身高算成空的，一直没画出来 */ c.fillStyle = '#ffd766'; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X - 5.5, yy - 7); c.lineTo(X + 5.5, yy - 7); c.lineTo(X, yy); c.closePath(); c.fill(); c.stroke() }
    else {
      // 隐去被首领挡住的普通队友姓名，点名、减益等机制标记仍单独绘制。
      const r=rs(u),sx=r.rise?r.seatX:0,sy=76*Z+(r.rise||0);
      const dy=mask?(mask.y-u.y)*KY+sy/Z:0;
      const hidden=mask && u.y<mask.y && dy>0 && dy<mask.h && Math.abs(mask.x-u.x-sx/Z)<mask.w*.44;
      const nearJaw=G.crownClimb&&crownSiege.active(G)&&G.crownClimb.phase!=='waiting'&&u.y<-985&&Math.abs(u.x-5850)<370;
      if((!hidden||readability?.marked.has(u.id))&&!nearJaw&&!(crownAerie.active(G)&&Math.abs(u.x-5850)<485&&u.y<-615))mateNames.push({id:u.id,name:u.name,x:X+sx,y:Y-sy});
      if(hasBuff(u,'dot')){
        c.font='10px '+FONT;c.fillStyle='#b58cf0';c.fillText('中毒',X+sx,Y-sy-12*Z);
        occupied.push({x:X+sx,y:Y-sy-12*Z,half:12})
      }
    }
  }
  // 按固定人物顺序避让，穿过彼此时不因前后排序变化而反复交换姓名。
  c.font='10px '+FONT;c.lineWidth=2.6;c.strokeStyle='rgba(0,0,0,.75)';c.fillStyle='rgba(226,218,200,.82)';
  for(const label of mateNames.sort((a,b)=>a.id-b.id)){
    const {name,x}=label,half=c.measureText(name).width/2+2;
    if(readability&&khArtRead.title(c,label,half,readability,occupied,blocks,selfMark,Z))continue;
    const y=readability?khArtRead.name(x,label.y,half,readability.faces,occupied,blocks,selfMark):label.y;
    if(y===null)continue;
    if(khSampleAvoid(selfMark,x,y,half))continue;
    if(occupied.some(q=>Math.abs(q.y-y)<14&&Math.abs(q.x-x)<q.half+half))continue;
    occupied.push({x,y,half});c.strokeText(name,x,y);c.fillText(name,x,y)
  }
  if(pilot&&khPilotNumbers.size)khPilotTrim();
  for (let i = FX.texts.length - 1; i >= 0; i--) {
    const f=FX.texts[i];
    if(f.showAt>G.t&&G.state==='play')continue;
    f.t += dt; if (f.t >= f.life) { FX.texts.splice(i, 1); continue } const k = f.t / f.life, [X, Y] = W2S(f.x + f.vx * f.t, f.y), pop = k < .12 ? .6 + k / .12 * .55 : 1.15 - Math.min(.15, (k - .12) * .6);
    const px=Math.min(f.title?14:36,Math.round(f.size*pop));
    c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.85)';const yy = Y - (f.z + f.vz * f.t) * Z + (f.dy || 0);let xx = khSampleFloat(selfMark,X+(f.dx||0),yy,f,px);
    if(f.type)xx=khNumFit(xx,yy,f.s.length*px*.31,px,slope);
    if(!(pilot&&f.type&&khPilotNumber(c,f,xx,yy,px))){
      c.font='700 '+px+'px '+FONTN;c.strokeText(f.s,xx,yy);c.fillStyle=f.col;c.fillText(f.s,xx,yy)
    }
  }
  c.globalAlpha = 1;
  if (G.kind === 'dungeon'&&!rqQuiet(G)) drawSays(c, G, al);      /* 子：队友头顶的话（67_party.js） */
  if(G.bp)bpTop(c,G,t);
  if(slope)c.restore();
  if(G.bp)bpGuides(c,G,slope);
  if(G.rideQuest){
    rqFront(c,G);rqFallFront(c,G,G.rideQuest)
  }
  if(G.crown){crownOuterFront(c,G);crownPalaceFront(c,G)}
  if(G.crownTransfer?.kind==='prison')prisonTripDraw(c,G,al);
  else if(G.crownTransfer?.kind==='cloud')cloudTripDraw(c,G,al);
  else if(G.crownTransfer)crownTransitDraw(c,G,al);
  if (VIG) {
    // 野外保留原始暗角小图，避免每次调档重建整屏贴图，给界面留出一层的预算。
    if(pilot&&!(G.kind==='field'&&!khTownField(G)&&khSamplePerf.mode))khPilotShade(c);
    else c.drawImage(VIG,0,0,LW,LH);
  }
  if (P.alive && P.hp < P.hpMax * .3) { const a = (.3 - P.hp / P.hpMax) / .3 * (.25 + .12 * Math.sin(t * 6)); const g = c.createRadialGradient(LW / 2, LH / 2, LH * .35, LW / 2, LH / 2, LW * .6); g.addColorStop(0, 'rgba(160,0,0,0)'); g.addColorStop(1, 'rgba(160,0,0,' + a + ')'); c.fillStyle = g; c.fillRect(0, 0, LW, LH) }
  if (FX.impact && FX.flash > .01) { FX.flash = Math.min(.14,FX.flash); c.fillStyle = 'rgba(' + FX.flashC + ',' + FX.flash + ')'; c.fillRect(0, 0, LW, LH); FX.flash *= Math.exp(-dt * 10) }
  if(selfMark)khSampleBeacon(c,G,selfMark,slope,inDanger);
  if(G.m5?.mark&&khSeaRead.active(G,'liubo'))khSeaRead.tide(c,G,G.m5.mark,occupied);
  if (RS.size > 400) for (const [id,r] of RS) if (!G.byId[id]) {if(r.mateTile)khPilotFree(r.mateTile.im);RS.delete(id)}
}
// 暗角随主画布大小变化。只保留一张定尺图，按设备像素原位绘制，避免逐帧把小纹理放大到全屏。
// 跳字的数值或颜色一变就重画。字号动画仍按原时间逐帧缩放，每个事件只保留一个字形。
// 每个活动事件占一个槽，淘汰和合并的事件也能归还。上限外直接沿用原文字绘制。
const khPilotNumbers=new Map(),khPilotSpare=[];
let khPilotScene='',khPilotRetry=0;
function khPilotTrim(){
 for(const [event,item] of khPilotNumbers){
   if(!FX.texts.includes(event)){
     khPilotNumbers.delete(event);khPilotSpare.push(item)
   }
 }
}
function khPilotFree(im){if(im){im.width=1;im.height=1}}
function khPilotHeroDrop(){
 if(khSampleTile){khPilotFree(khSampleTile.im);khPilotFree(khSampleTile.mask);khSampleTile=null}
}
function khPilotNumber(c,f,x,y,px){
  if(typeof document==='undefined'||!f.size||!px||f.size>36||String(f.s).length>9)return false;
  const d=Math.min(PXS,2.5);
  let stamp=khPilotNumbers.get(f);
  if(!stamp||stamp.size!==f.size||stamp.text!==f.s||stamp.col!==f.col||stamp.d!==d){
    const unit=24,k=f.size/unit;
    // 首次遇到不同字号也共用一个字体规格。按最宽全角字预留空间，不在主画布强制测字。
    const half=Math.ceil(f.size*.58*String(f.s).length+5);
    const top=Math.ceil(f.size*1.08)+4,w=2*half,h=top+Math.ceil(f.size*.34)+4;
    if(w*d>640||h*d>192)return false;
    if(NOW<khPilotRetry||(!stamp&&khPilotNumbers.size>=26))return false;
    if(!stamp)stamp=khPilotSpare.pop();
    const W=Math.ceil(w*d),H=Math.ceil(h*d);
    const im=stamp?.im||mkCv(W,H);
    if(im.width<W)im.width=W;
    if(im.height<H)im.height=H;
    const q=im.getContext('2d');
    if(!q){khPilotNumbers.delete(f);khPilotFree(im);khPilotRetry=NOW+1;return false}
    q.setTransform(1,0,0,1,0,0);
    q.clearRect(0,0,im.width,im.height);
    q.translate(half*d,top*d);q.scale(d*k,d*k);q.textAlign='center';q.textBaseline='alphabetic';q.font='700 24px '+FONTN;
    q.lineWidth=3/k;q.lineJoin=c.lineJoin;q.strokeStyle='rgba(0,0,0,.85)';q.fillStyle=f.col;
    q.strokeText(f.s,0,0);q.fillText(f.s,0,0);
    stamp={im,half,top,W,H,text:f.s,size:f.size,col:f.col,d};
    khPilotNumbers.set(f,stamp);
  }
  const r=px/stamp.size;
  c.drawImage(stamp.im,0,0,stamp.W,stamp.H,x-r*stamp.half,y-r*stamp.top,r*stamp.W/d,r*stamp.H/d);
  return true;
}
let khPilotVignette=null;
// 飘尘、火星、花瓣：一种颜色一张小圆图，贴图比每帧描几十条路径省。拿不到画布时照旧描。
const khMoteTiles=new Map();
function khMote(c,color,x,y,rx,ry,turn=0){
  let im=khMoteTiles.get(color);
  if(!im&&typeof document!=='undefined'&&khMoteTiles.size<40){
    im=mkCv(24,24);const g=im.getContext('2d');
    if(g?.arc){g.fillStyle=color;g.beginPath();g.arc(12,12,11,0,TAU);g.fill();khMoteTiles.set(color,im)}else im=null
  }
  if(!im){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,turn,0,TAU);c.fill();return}
  const w=rx*12/11,h=ry*12/11;
  if(turn){c.save();c.translate(x,y);c.rotate(turn);c.drawImage(im,-w,-h,w*2,h*2);c.restore()}
  else c.drawImage(im,x-w,y-h,w*2,h*2)
}
// 某张地图自己的整层缓存。离开这张图时一起还掉内存。
const khLayerDrops=new Set();
function khReleaseMateTiles(){
  for(const r of RS.values())if(r.mateTile){
    khPilotFree(r.mateTile.im);khPilotFree(r.mateTile.rim?.cv);r.mateTile=null;
  }
  khMatePaint.time=-1;khMatePaint.used=khMatePaint.debt=0;
}
function khPilotRelease(){
  khReleaseMateTiles();khBeastMotion.release();khFoeNameDrop();
  khPilotScene='';khPilotRetry=0;
  khPilotHeroDrop();khPilotHudDrop();khFieldHudDrop();khHudLayerDrop();khFiveTileDrop();ntWagonDrop();
  for(const drop of khLayerDrops)drop();
  khLayerDrops.clear();
  for(const item of khPilotNumbers.values())khPilotFree(item.im);
  for(const item of khPilotSpare)khPilotFree(item.im);
  khPilotNumbers.clear();khPilotSpare.length=0;
  khFloorWash.release?.();
  if(khPilotVignette)khPilotVignette.width=khPilotVignette.height=1;
  khPilotVignette=null;
  for(let i=0;i<khPilotSheets.length;i++){
    const item=khPilotSheets[i];
    if(item.cv)item.cv.width=item.cv.height=1;
    khPilotSheets[i]={}
  }
}
function khPilotShade(c){
  const w=c.canvas?.width,h=c.canvas?.height;
  if(!w||!h||w*h>2600000||typeof document==='undefined'){c.drawImage(VIG,0,0,LW,LH);return}
  let shade=khPilotVignette;
  if(!shade||shade.width!==w||shade.height!==h){
    if(shade){shade.width=1;shade.height=1}
    if(NOW<khPilotRetry){khPilotVignette=null;c.drawImage(VIG,0,0,LW,LH);return}
    shade=mkCv(w,h);
    const d=shade.getContext('2d');
    if(!d){khPilotFree(shade);khPilotRetry=NOW+1;khPilotVignette=null;c.drawImage(VIG,0,0,LW,LH);return}
    d.drawImage(VIG,0,0,w,h);
    khPilotVignette=shade;
  }
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(shade,0,0);c.restore();
}
function bakeVignette() { VIG = mkCv(256, 128); const g = VIG.getContext('2d'), gr = g.createRadialGradient(128, 60, 30, 128, 64, 150); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.55, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128) }


// 全图共用原有本机视角偏好。沿用旧键，角色数据和云档不变。
const KH_SAMPLE_CHOICES={standard:'标准',close:'沉浸',wide:'战术'};
const KH_RAID_ZOOM={standard:.68,close:.85,wide:.60};
let khSamplePref=null,khSampleLoaded=false;
function khSampleChoice(g){
  if(!khSampleLoaded){
    khSampleLoaded=true;
    try{const s=localStorage.getItem('kh05.raidView');if(Object.hasOwn(KH_SAMPLE_CHOICES,s))khSamplePref=s}catch{}
  }
  // 首次打十人首领时优先显示战术落点，手动选择（包括标准）始终优先。
  const b=g?.bp?.boss||g?.boss;
  return khSamplePref||(g?.raid&&b?.combat&&b.alive&&!b.reset?'wide':'standard');
}
function khSampleSet(k){
  if(!Object.hasOwn(KH_SAMPLE_CHOICES,k))return;
  khSamplePref=k;khSampleLoaded=true;
  try{localStorage.setItem('kh05.raidView',k)}catch{}
}
function khSampleSelect(){
  const choice=khSampleChoice();
  return '<div class="ln" style="align-items:center;gap:6px"><b style="color:#dcc292;margin-right:5px">游戏视角</b>'+
    Object.entries(KH_SAMPLE_CHOICES).map(([key,name])=>'<button class="btn" data-kh-view="'+key+'" aria-pressed="'+(key===choice)+'"'+
       (key===choice?' style="border-color:#dfb269;color:#ffe9b0;background:#503827"':'')+'>'+name+'</button>').join('')+'</div>'+
    '<div class="dim" style="line-height:1.45">未选择时，十人首领战默认战术视角。手动选择后全地图共用，保存在本机。跑图、进房和常规战斗保持所选距离。关键机制和剧情会临时调整镜头。</div>';
}

// 只读战斗状态，过渡记录随这趟副本一起释放。
const khSampleViews = new WeakMap();
function khSampleRecord(g) {
  let v = khSampleViews.get(g);
  if (!v) {
    v = { scan:-1, hold:-1, mode:'', z:0, last:-1, relax:-1 };
    khSampleViews.set(g,v);
  }
  return v;
}
// 三处专属构图和素材处理保留独立判定。通用缓存与分辨率预算覆盖全地图。
function khSampleMode(g) {
  if (!g?.raid || g.ks || g.kind!=='dungeon' || g.state!=='play' || !g.player?.alive || g.player.swal>0) return '';
  if (g.dgId==='night') return g.crown && g.night?.type==='nt_dragon' && g.byId[g.night.b]?.alive ? 'dragon' : '';
  if (g.dgId==='tianqing') {
    const b=g.bp?.boss || g.boss;
    return b?.mob==='tq_gonggong' && b.alive && b.combat && !b.reset ? 'gong' : '';
  }
  if (g.dgId!=='youdu' || !g.ydRaid || !g.landForces) return '';
  const v=khSampleRecord(g), t=g.t;
  // 封场与撤退优先。收尾只剩一只时不反复切换绘制缓存。
  if (g.seal || g.boss?.combat || g.khRegrouping) { v.hold=v.scan=-1; return '' }
  if (t<v.scan || t-v.scan>=.10 || v.scan<0) {
    if (t<v.scan) v.hold=-1;
    v.scan=t;
    const p=g.player, range=t<v.hold?435:360;
    guard: for (const pk of g.landForces.post) {
      for (const e of pk.team) {
        if (!e.alive || e.reset) continue;
        if (e.combat) { v.hold=t+1.65; break guard }
        const dx=e.x-p.x, dy=e.y-p.y;
        if (dx*dx+dy*dy<range*range && !ydLockedMob(g,e) && ydFree(p.x,p.y,e.x,e.y,0)) {
          v.hold=Math.max(v.hold,t+.70);
          break;
        }
      }
    }
  }
  return t<v.hold ? 'pack' : '';
}
function khRaidLens(g){
  if(g?.state!=='play'||!g.player?.alive||g.player.swal>0)return '';
  if(g.kind==='field')return g.zone?'world':'';
  if(g.kind==='arena'||g.kind==='bg')return g.kind;
  if(g.kind!=='dungeon')return '';
  if(g.five&&!g.raid)return g.tk?'ks':'five';
  if(!g.raid||g.ks||g.dgId!=='youdu'&&g.dgId!=='tianqing'&&g.dgId!=='night')return '';
  return khSampleMode(g)||'raid';
}
function khRaidCut(g){
  return g.crownClimb?.phase==='climb'||g.crownFallen?.breach||g.rideQuest?.phase==='break'||rqQuiet(g);
}
// 只看本人当前需要去的地方。怪物个头、仇恨目标、场地大小都不参与缩放。
function khRaidPoint(g,p,b,mode){
  if(!b?.alive||!b.combat||b.reset)return;
  const s=g.bp;
  if(mode==='gong'){
    const seat=s?.wave?.places?.[p.id],ram=s?.ram;
    if(seat)return seat;
    if(ram)return (isTank(g,p)?ram.gold:ram.blue)||ram.pole;
  }
  if(s?.landPlan?.event)return khSampleTask(g,mode)?.[0];
  if(g.rideQuest?.phase==='run')return b;
  if(g.rideQuest?.head)return rhSight(g,p,b);
}
function khSampleZoom(g,p,b,z,x,y,dt,mode=khRaidLens(g)) {
  if (!mode||khRaidCut(g)) return z;
  const choice=khSampleChoice(g);
  if (mode==='dragon'&&choice==='wide') return z;
  const v=khSampleRecord(g), close=choice==='close', floor=(HUD.vitals?.y||LH-46)-42;
  let wish=KH_RAID_ZOOM[choice];
  // 仅读取已公开的落点，不调用会移动人物、修改目标或分配 AI 的机制逻辑。
  v.task=(mode==='ks'||mode==='five')&&g.pull?khFiveViewTask(g,p):null;
  v.point=g.raid?(mode==='dragon'?null:khRaidPoint(g,p,b,mode)):v.task?.[0];
  if(v.point){
    const dx=Math.abs(v.point.x-x),dy=(v.point.y-y)*KY;
    // 先平移；玩家和落点实在放不下才放宽，最大缩小 14%，更远由屏边指路。
    const spanY=Math.abs(dy)+Math.abs(g.bp?.tilt||0)*dx+(dy<0?58:119);
    const fit=Math.min((LW*.64-Math.max(SAFE.l,SAFE.r)-195)/(dx+1),(floor-75)/spanY);
    wish=clamp(fit,wish*.86,wish);
  }
  if (mode==='dragon') {
    const n=g.night, m=n.breach, boss=g.byId[n.b];
    // 攀城、飞跃断口和失衡坠地沿用演出镜头。双翼可攻击后再同时框住左右翼根。
    if (m && !m.landAt && (!m.hitAt || m.fallAt)) { v.mode=''; return z }
    if (m && !m.landAt) {
      wish=Math.max(z,Math.min(close?.545:.485,(LW-SAFE.l-SAFE.r-188)/935));
    } else {
      // 龙颚的世界坐标是碰撞锚点。额外高度只用于照顾头、角和落地后的龙心。
      const crown=!m?255:n.stage===4?335:n.stage===3?309:240;
      const reach=(floor-(close?45:62))/(crown+Math.max(0,y-boss.y)*KY);
      wish=Math.max(z,Math.min(close?.635:.555,reach,(LW-SAFE.l-SAFE.r-160)/(close?930:1050)));
    }
  }
  // 关键落点出现时优先让出空间，结束后再缓慢恢复。外层 VIEW.z 继续统一插值。
  if (v.mode!==mode || g.t<v.last || g.t-v.last>.35 || v.choice!==choice) {
    v.z=wish; v.relax=-1;
  } else if (wish<v.z-.004) {
    v.z=Math.max(wish,v.z-dt*.39); v.relax=g.t+.27;
  } else if (g.t>v.relax && (wish>v.z+.012 || !v.point&&wish>v.z)) {
    v.z=Math.min(wish,v.z+dt*.17);
  }
  v.mode=mode; v.last=g.t; v.choice=choice;
  return v.z;
}
// 北境两图：按原构图预估小怪的脚点。只移动取景中心，投影、点选、技能与原镜头共用坐标。
// 与当前 CAM 无关，避免避让后判为无遮挡而反复回弹。
function khNorthPackView(g,x,y,z,dx,dy){
  const w=LW*.5,h=LH*.5,key=HUD.btn[4],pot=HUD.pot;
  // 额外留出按键的触控扩边和怪物半身。左侧同时保留队长与手动键的间距。
  const hero=HUD.basic.x+HUD.basic.w+37,bottom=pot.y-pot.r-6-12;
  // 交战后还需框住小怪脚下的地面警示。
  const right=key.x-key.r-5-(g.pull?Math.max(24,62*z):24);
  let shift=0,lift=0,extra=0;
  for(const e of g.units){
    if(e.team!==1||!e.alive||e.reset||e.def.sunk||e.kind==='boss'||e.fly||e.swal>0||
       (g.pull&&!e.combat))continue;
    const u=e.x-x,v=e.y-y;
    if(u<=0||u*u+v*v>=550*550)continue;
    const sx=w+dx+u*z,sy=h+dy+v*KY*z;
    if(sx<=right||sy<=HUD.buff.y-HUD.buff.r)continue;
    // 随距离及画面边缘连续淡入，沿用 render 的平滑跟随。屏外远怪不牵动镜头。
    const weight=clamp(Math.min((550-Math.hypot(u,v))/125,(sy-HUD.buff.y+HUD.buff.r)/75,
      (LW+60-sx)/80,(LH+56-sy)/80),0,1);
    // 极窄近景才动用左侧最后 20 的余量，优先保住整群可点。
    extra=Math.max(extra,(hero+u*z-key.x+8)*weight);
    shift=Math.max(shift,(sx-right)*weight);
    lift=Math.max(lift,(sy-bottom)*weight*clamp((sx-right)/32,0,1));
  }
  if(!shift)return [dx,dy];
  let left=Math.max(hero-Math.min(extra,20)-w,-LW*.26);
  // 和下方的镜头限位一样给角色头顶保留 91，再留 5 的跟随余量。
  let top=Math.max(96+75*z-h,-LH*.138);
  // 另一侧若有已锁定的交战目标，不让新进入镜头的小怪把它挤出去。
  const aim=g.byId[g.player.target];
  if(aim?.alive&&aim.combat&&!aim.reset){
    left=Math.max(left,SAFE.l+116-w-(aim.x-x)*z);
    top=Math.max(top,95-h-(aim.y-y)*KY*z)
  }
  const wantX=dx-clamp(dx-left,0,shift),wantY=dy-clamp(dy-top,0,lift);
  // 水平限位和边缘淡入会把另一只怪送进圆键。核对移位后的点选中心及下方 9 像素。
  // 只在有遮挡时求补偿，所有偏移均相对原始构图，不读上一帧 CAM。
  const buttons=[...HUD.btn,HUD.cyc,HUD.buff,pot],targets=[];
  for(const e of g.units){
    if(e.team!==1||!e.alive||e.reset||e.def.sunk||e.kind==='boss'||e.fly||e.swal>0||
       (g.pull&&!e.combat)||e.x<=x||dist(g.player,e)>=550)continue;
    targets.push([w+(e.x-x)*z,h+((e.y-y)*KY-uz(e))*z])
  }
  // 找不到整组都能避让的位置时，保持当前取景，不突然退回屏幕中心。
  // 额外补偿最多为一个含触控余量的大技能键直径。
  let anchorX=wantX,anchorY=wantY,bestX=wantX,bestY=wantY,cost=(HUD.btn[0].r*2+16)**2;
  function fit(row,pad){
    // 保留中心向下 9 的点选范围，另外给手指在中心附近的偏差留出一圈余量。
    const bands=[];
    for(const [px,py] of targets)for(const b of buttons){
      const r=b.r+pad,mid=b.x-px;
      if(mid-r>dx||mid+r<Math.min(dx,left))continue;
      const v=py+row-b.y,lower=Math.max(0,Math.abs(v+4.5)-4.5);
      const width2=Math.max(r*r-v*v,(b.r+8)**2-lower*lower);
      if(width2<=0)continue;
      const half=Math.sqrt(width2);
      bands.push([mid-half,mid+half])
    }
    function consider(a,b){
      if(a>b)return;
      const col=clamp(anchorX,a,b),d=(col-anchorX)**2+(row-anchorY)**2;
      if(d<cost){bestX=col;bestY=row;cost=d}
    }
    let lo=Math.min(dx,left);
    for(const [a,b] of bands.sort((a,b)=>a[0]-b[0])){
      consider(lo,Math.min(a,dx));lo=Math.max(lo,b);
      if(lo>dx)return
    }
    consider(lo,dx)
  }
  const ceiling=Math.min(dy,top);
  fit(wantY,8);
  if(cost>0){
    for(const row of [ceiling,dy,wantY-14,wantY+14,wantY-28,wantY+28])
      if(row>=ceiling&&row<=dy&&(row-wantY)**2<cost)fit(row,8)
  }
  // 在原避让位置附近微调，不因按键扩边挪到另一组间隙。
  anchorX=bestX;anchorY=bestY;cost=14**2;
  fit(anchorY,14);
  for(let i=2;i*i<cost;i+=2){
    if(anchorY-i>=ceiling)fit(anchorY-i,14);
    if(anchorY+i<=dy)fit(anchorY+i,14)
  }
  return [bestX,bestY]
}
// 天倾墟小怪。以未加避让的构图估计落脚点，不让镜头挪开后立即判成没有遮挡。
function khCragPackView(g,x,y,z,dx,dy,v,enabled){
  let state=v.crag;
  if(!enabled&&!state)return [dx,dy];
  if(!state||g.t<state.last||g.t-state.last>.35||state.w!==LW)
    state=v.crag={last:g.t,w:LW,scan:-1,sx:0,sy:0,x:0,y:0};
  state.last=g.t;
  // 云幕内为铸火坊和战壕初抵视野留出操作区。队伍没动时复用这一帧，不追逐巡逻怪。
  if(enabled&&g.crownTransfer?.kind==='cloud'&&g.crownTransfer.arrived&&
     (g.district===9||g.district===13)){
    const forge=g.district===9,narrow=LW<800;
    const left=forge?(narrow?Math.max(-168,56-270*z):Math.min(0,96-228*z)):0;
    const up=forge?Math.max(-48,93+75*z-LH/2):narrow?-35:-24;
    state.berth={x,y,z,dx:Math.max(SAFE.l+174-LW*.5,left),dy:up}
  }
  if(state.berth){
    const b=state.berth;
    if(enabled&&Math.abs(z-b.z)<.01&&Math.hypot(x-b.x,y-b.y)<1&&!raidFighting(g)){
      state.sx=state.x=b.dx-dx;state.sy=state.y=b.dy-dy;
      return [b.dx,b.dy]
    }
    delete state.berth;state.x=state.y=0;state.scan=-1
  }
  const moving=Math.hypot(x-state.px,y-state.py)>FDT*15;
  state.px=x;state.py=y;
  const k=1-Math.exp(-5*FDT),panX=(x-CAM.x)*z-state.sx,panY=(y-CAM.y)*z*KY-state.sy;
  // 取当前视野与跟随终点的中间位置。只在临近技能圈时搜索附近空隙。
  const px=LW/2+panX+(dx-panX)*.6,py=LH/2+panY+(dy-panY)*.6;
  if(!enabled){
    // 进房、重整及展开地图时只释放存量偏移，沿用正常跟随的衰减，仍遵守限速。
    state.x=state.y=0;state.scan=-1;
    if(Math.hypot(state.sx,state.sy)<.01){v.crag=null;return [dx,dy]}
  }else if(g.t>=state.scan){
    state.scan=g.t+.066;
    const targets=[],buttons=[...HUD.btn,HUD.cyc,HUD.buff,HUD.pot];
    // 限制本人左右余量及读条空间，锁定的交战目标优先于远端守军。
    let loX=Math.max(-125,SAFE.l+172-px),hiX=Math.min(12,LW-SAFE.r-185-px),loY=Math.max(-55,93+75*z-py),hiY=Math.min(16,HUD.vitals.y-53-py),need=false;
    loX=Math.min(0,loX);hiX=Math.max(0,hiX);loY=Math.min(0,loY);hiY=Math.max(0,hiY);
    for(const e of g.units){
      if(e.team!==1||!e.alive||e.reset||e.def?.sunk||e.kind==='boss'||e.fly||e.swal>0||e.m7down)continue;
      let a=px+(e.x-x)*z,b=py+((e.y-y)*KY-uz(e))*z;
      // 换目标键紧贴底边。怪物刚入画时缩短预判，避免提前平移反而将其推到该键上。
      if(b>HUD.cyc.y-32&&Math.abs(a-HUD.cyc.x)<80){
        a-=(dx-panX)*.4;b-=(dy-panY)*.4
      }
      // 屏幕边缘的守军也在取景内。保留少许入画余量，不能靠推出屏幕躲开技能。
      if(a>=-36&&a<=LW+36&&b>=-36&&b<=LH+36){
        loX=Math.max(loX,Math.min(0,24-a));hiX=Math.min(hiX,Math.max(0,LW-24-a));
        loY=Math.max(loY,Math.min(0,24-b));hiY=Math.min(hiY,Math.max(0,LH-24-b))
      }
      if(e.combat&&e.id===g.player.target){
        loX=Math.max(loX,Math.min(0,SAFE.l+141-a));hiX=Math.min(hiX,Math.max(0,LW-SAFE.r-64-a));
        loY=Math.max(loY,Math.min(0,95-b));hiY=Math.min(hiY,Math.max(0,HUD.vitals.y-43-b))
      }
      if(a<LW-320||b<LH-280||a>LW+160||b>LH+76)continue;
      targets.push({a,b,m:e.combat?6:1});
      if(a<=LW+8&&b<LH+16&&HUD.btn.some(q=>(q.x-a)**2+(q.y-b)**2<(q.r+45)**2))need=true
    }
    let X=0,Y=0,cost=Infinity;
    if(need){
      // 沉浸档视野更窄，优先稳定已有构图。底边刚入画的目标提前留出走动余量。
      const close=z>.75;
      // 近处粗选后只在最佳位置旁细调。惩罚换向、出屏和交战中被挡。
      function check(u,r){
        let c=(u*u+r*r*1.6)*.02+((u-state.x)**2+(r-state.y)**2)*(close ? .7 : .5);
        for(const {a,b,m} of targets){
          const xx=a+u,yy=b+r;
          const edge=Math.max(0,xx-Math.max(a,LW-16),yy-Math.max(b,LH-24));
          c+=edge*edge*18*m;
          for(const q of buttons){
            const vx=xx-q.x,vy=yy-q.y,rr=q.r+(q===HUD.cyc||q===HUD.buff||q===HUD.pot?9:close&&b<HUD.cyc.y-32?10:16);
            if(Math.abs(vx)>=rr||Math.abs(vy)>=rr)continue;
            const d=rr-Math.sqrt(vx*vx+vy*vy);
            if(d>0)c+=d*d*16*m
          }
          if(c>=cost)return
        }
        if(c<cost){cost=c;X=u;Y=r}
      }
      check(0,0);check(clamp(state.x,loX,hiX),clamp(state.y,loY,hiY));
      for(let u=loX;u<=hiX;u+=10)for(let r=loY;r<=hiY;r+=10)check(u,r);
      const a=X,b=Y;
      for(let u=Math.max(loX,a-8);u<=Math.min(hiX,a+8);u+=3)for(let r=Math.max(loY,b-8);r<=Math.min(hiY,b+8);r+=3)check(u,r)
    }
    state.x=X;state.y=Y
  }
  // 只约束额外平移，每秒最多 180 逻辑像素，停步避让减至 18。主角的正常跟随仍走外层缓动。
  const a=state.x-state.sx,b=state.y-state.sy;
  const s=Math.min(enabled?1-Math.exp(-14*FDT):k,FDT*(enabled&&!moving?18:180)/(Math.sqrt(a*a+b*b)||1));
  const u=state.sx,r=state.sy;
  state.sx+=a*s;state.sy+=b*s;
  return [dx+u+a*s/(k||1),dy+r+b*s/(k||1)]
}
function khSampleFocus(g,x,y,fx,fy,z,mode=khRaidLens(g),focus) {
  if (!mode||khRaidCut(g)||mode==='dragon'&&khSampleChoice(g)==='wide')return [fx,fy];
  const v=khSampleRecord(g), w=LW*.5, h=LH*.5;
  const button=!g.raid&&HUD.ctxOn&&HUD.ctx;
  const floor=Math.min((HUD.vitals?.y||LH-46)-47,button?button.y-18:Infinity);
  // 从脚下相对于屏幕中心的偏移反算镜头。限制右手技能区和左手摇杆侵入。
  let dx=(x-fx)*z, dy=(y-fy)*KY*z, low=LH*.235;
  if (mode!=='dragon') {
    // 清怪、行走、进房、开战用同一跟随规则，清怪后不再对准房间中心或预览首领。
    dx*=.61; dy=dy*.62+14;
    if(!v.point&&(!g.raid||focus)){
      // 远程职业拉开距离时，优先平移让首领的脸避开血条，保持固定倍率。
      // 转火、分摊、跑位和剧情的优先级更高，不能为了框住首领遮住本人目标。
      const target=g.byId[g.player.target];
      const enemy=target?.alive&&target.team===1&&target.combat&&!target.reset?target:focus?.b;
      if(enemy?.alive&&enemy.combat&&!enemy.reset){
        const qx=(enemy.x-x)*z,qy=(enemy.y-y)*KY*z;
        if(!g.raid){
          const side=enemy.kind==='boss'?152:116;
          dx=clamp(dx,SAFE.l+side-w-qx,w-SAFE.r-side-qx);
          dy=clamp(dy,95-h-qy,floor-h-qy);
        }
        if(enemy===focus?.b){
          const aim=Math.min(floor,54+focus.top*z*.82);
          dy=lerp(dy,Math.max(dy,aim-h-qy),focus.weight);
          low=LH*.27;
        }
      }
    }
    if(v.point){
      const qx=(v.point.x-x)*z,qy=(v.point.y-y)*KY*z;
      const margin=30+Math.abs(g.bp?.tilt||0)*Math.abs(qx);
      dx=clamp(dx,SAFE.l+163-w-qx,w-SAFE.r-173-qx);
      dy=clamp(dy,75+margin-h-qy,floor-margin-h-qy);
    }
  } else {
    const n=g.night, m=n.breach;
    if (m && !m.landAt && (!m.hitAt || m.fallAt)) return [fx,fy];
    const boss=g.byId[n.b];
    // 断桥保留两翼，落地阶段逐步把构图交还给玩家，龙颚始终在上方。
    dx*=m&&!m.landAt?.90:.68;
    if (m && !m.landAt) {
      const margin=Math.max(0,w-104-429*z);
      dx=(x-boss.x)*z+clamp(dx-(x-boss.x)*z,-margin,margin);
      dy=dy*.65+19;
    } else {
      const eye=!m?149:n.stage===4?296:n.stage===3?246:154;
      const jaw=128-h+((y-boss.y)*KY+eye)*z;
      dy=Math.max(dy*.72+14,jaw);
    }
  }
  // 战场边缘允许角色适度偏离中心，留给场内更多空间，避开摇杆和技能盘。
  const edge=mode==='bg'||mode==='world',side=edge?.26:.165;
  dx=clamp(dx,Math.max(SAFE.l+170-w,-LW*side),Math.min(w-SAFE.r-205,LW*(edge?.26:.155)));
  dy=clamp(dy,Math.max(104+86*z-h,-LH*.138),Math.min(floor-h,low));
  if(mode==='ks'&&g.tw&&g.tw.activeBoss==null&&!focus&&!v.point&&
     (g.dgId==='ruins'||g.dgId==='tiangui')&&typeof khAtlas==='function'&&khAtlas(g))
    [dx,dy]=khNorthPackView(g,x,y,z,dx,dy);
  if(mode==='raid'&&g.dgId==='tianqing'&&g.map?.cragWays&&!focus){
    const enabled=!g.seal&&!g.boss?.combat&&!v.point&&!g.khRegrouping&&!HUD.mapBig&&
      HUD.btn?.length&&HUD.cyc&&HUD.pot&&HUD.buff&&HUD.vitals;
    [dx,dy]=khCragPackView(g,x,y,z,dx,dy,v,enabled);
  }else if(v.crag)v.crag=null;
  // 四柱开场。先尝试在药品键左侧收住右侧两柱；空间不够时利用圆键之间的竖缝。
  // 用档位判定容纳宽度，不用插值中的倍率来回切槽。仅改跟随终点，实际镜头仍由外层缓动。
  if(mode==='gong'&&g.dgId==='tianqing'&&g.bp?.id==='tq_gonggong'&&!v.point&&!HUD.mapBig){
    const s=g.bp,cols=s.cols;
    if(cols?.length===4&&s.ph===1&&!s.count&&!s.blocked&&!s.ram&&!s.wave&&!s.tilt&&s.cd>3&&s.cd<12){
      const right=cols.find(q=>q.dx>0&&q.dy>0),left=cols.find(q=>q.dx<0&&q.dy>0);
      const [main,alt]=HUD.btn,pot=HUD.pot,cycle=HUD.cyc;
      if(right&&left&&main&&alt&&pot&&cycle){
        const scale=KH_RAID_ZOOM[khSampleChoice(g)],span=(right.x-left.x)*scale;
        const clear=pot.x-pot.r-29*scale-6,inner=(cycle.x+cycle.r+alt.x-alt.r)*.5;
        const at=clear-span>=SAFE.l+141?clear:inner-span>=SAFE.l+141?inner:
          (alt.x+alt.r+main.x-main.r)*.5;
        const goalX=at-w-(right.x-x)*z,goalY=LH-18-h-(right.y-y)*KY*z;
        // 先保留自身、读条与预警视野。开场缓入，首个机制之前平滑交还取景。
        const a=clamp(Math.min((12-s.cd)/1.1,(s.cd-3)/1.6),0,1),weight=a*a*(3-2*a);
        const ox=clamp(goalX,Math.max(SAFE.l+170-w,-LW*side),Math.min(w-SAFE.r-205,LW*.155));
        const oy=clamp(goalY,Math.max(104+86*z-h,-LH*.138),Math.min(floor-h,low));
        dx+=weight*clamp(ox-dx,-94,94);
        // 沉浸档的四柱总高超过可视高度。只横向让键，避免把共工面部推到血条下面。
        if(scale<=.7)dy+=weight*clamp(oy-dy,-68,18)
      }
    }
  }
  // 冲锋、击退、换边浪的瞬时位移会越过缓动跟随。仅在画面即将遮住
  // 玩家时纠正缓动起点，避免落点被读条或技能栏遮住。保留正常的追随惯性。
  const pad=Math.abs(g.bp?.tilt||0)*LW*.20;
  CAM.x=clamp(CAM.x,x-(w-SAFE.r-162)/z,x+(w-SAFE.l-143)/z);
  CAM.y=clamp(CAM.y,y-(floor+(button?2:15)-pad-h)/(z*KY),y+(h-91-75*z-pad)/(z*KY));
  return [x-dx/z,y-dy/(KY*z)];
}

// 角色识别只读取本帧的插值落点，既不写角色，也不改目标选择与预警判定。
let khSampleTile = null;
function khSampleMark(G,px,py,mode=khRaidLens(G)){
  const P=G.player;
  if(!P.alive||P.swal>0||G.crownTransfer||rqQuiet(G))return null;
  if(!mode)return null;
  const [x,y]=W2S(px,py);
  return {mode,x,y,top:y-74*VIEW.z,scale:1.10,tile:null};
}
// 将一份实际动作画进两个常驻小画布。轮廓用透明度遮罩，避免滤镜或在全屏画布逐像素取色。
function khSampleHero(c,tag,X,Y,L,o){
  const s=o.s*tag.scale;
  tag.top=Y-(FIG.height(L.B)+FIG.top(L)*.34+5)*s*FIG_K;
  if(typeof document==='undefined'||!KH_BRUSH4){drawHuman(c,X,Y,L,{...o,s});return}
  const d=Math.min(2.5,Math.max(.75,PXS)),w=184,h=148,ox=w/2,oy=119;
  if(!khSampleTile||khSampleTile.d!==d){
    khPilotHeroDrop();
    if(NOW<khPilotRetry){drawHuman(c,X,Y,L,{...o,s});return}
    const im=mkCv(w*d,h*d),mask=mkCv(w*d,h*d);
    khSampleTile={im,mask,g:im.getContext('2d'),m:mask.getContext('2d'),d};
  }
  const {im,mask,g,m}=khSampleTile,now=o.t||0,key=[o.act,o.dir,o.hit>0,o.cue?.k,o.cue?.skill,o.riding,o.qsw?.level].join();
  if(!g||!m){khPilotHeroDrop();khPilotRetry=NOW+1;drawHuman(c,X,Y,L,{...o,s});return}
  // 出手和走路一秒画三十次，站着喘气十五次就够看，落点照旧逐帧走。换招、转身、挨打、换装、镜头缩放马上重画。
  const T=khSampleTile,fresh=T.L!==L||T.key!==key||T.s!==s||now<T.at||now-T.at>=(o.act||o.cue||o.mv>.1||o.qsw||o.hit>0?.03:.06);
  if(fresh){
  Object.assign(T,{L,key,s,at:now,drawn:NOW});
  g.clearRect(0,0,im.width,im.height);
  g.save();
  try{drawHuman(g,ox*d,oy*d,L,{...o,s:s*d})}finally{g.restore()}
  m.globalCompositeOperation='copy';m.drawImage(im,0,0);
  m.globalCompositeOperation='source-in';m.fillStyle='#baffef';m.fillRect(0,0,mask.width,mask.height);
  m.globalCompositeOperation='source-over';
  }
  // 主角轮廓和身体共享设备像素锚点。地形倾斜时沿用世界投影。
  // 泡在水里时画布会整体往下挪一点，落点跟着当前画布算。
  const at=o.qsw&&c.getTransform?.(),native=d===PXS&&!bpAngle(G);
  const left=Math.round((X-ox)*d+(at?at.e:0)),top=Math.round((Y-oy)*d+(at?at.f:0));
  tag.tile={im,mask,x:X-ox,y:Y-oy,w,h,alpha:c.globalAlpha,native,left,top};
  // 不改受击、套装和护盾特效的绘制次序。重叠时稍后再用这一帧已画好的姿势。
  if(native){
    c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(im,left,top);c.restore()
  }else c.drawImage(im,X-ox,Y-oy,w,h);
}
// 镜子、水面里的主角。用刚画好的那张姿态贴，不为每面镜子重画一整个人。flip 是左右翻。
function khHeroStamp(c,x,y,s,flip,o){
  const T=khSampleTile;
  if(!T||!(NOW-T.drawn<=.25&&NOW>=T.drawn)||T.maskWidth>184)return drawHuman(c,x,y,heroLook(G.player),o);
  const k=s/T.s,w=T.im.width/T.d*k,h=T.im.height/T.d*k;
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(T.im,-w/2,-119*k,w,h);c.restore()
}
function khSampleLift(c,tag,behind){
  if(!tag?.tile)return false;
  const {x,y,w,h,im,mask,alpha}=tag.tile;
  if(alpha<1&&!behind)return true; // 灵体、闪避不重复叠亮。
  c.save();
  const k=behind?1.6:1.2;
  c.globalAlpha=alpha*(behind?.92:.72);
  if(tag.tile.native){
    const {left,top}=tag.tile,offset=Math.max(1,Math.round(k*PXS));
    c.setTransform(1,0,0,1,0,0);
    c.drawImage(mask,left-offset,top);c.drawImage(mask,left+offset,top);
    c.drawImage(mask,left,top-offset);c.drawImage(mask,left,top+offset);
    c.globalAlpha=alpha;c.drawImage(im,left,top);c.restore();return true
  }
  c.drawImage(mask,x-k,y,w,h);c.drawImage(mask,x+k,y,w,h);
  c.drawImage(mask,x,y-k,w,h);c.drawImage(mask,x,y+k,w,h);
  c.globalAlpha=alpha;c.drawImage(im,x,y,w,h);
  c.restore();
  return true;
}
function khSampleAvoid(tag,x,y,half){
  return tag&&Math.abs(x-tag.x)<half+19&&y>tag.top-19&&y<tag.y+16;
}
// 在数字与主角相交时才留白，伤害和治疗数值都保留。按生成方向选边，避免左右跳动。
function khSampleFloat(tag,x,y,f,px){
  if(!tag||y<tag.top-18||y>tag.y+px+12)return x;
  const w=Math.min(90,px*(String(f.s).length*.34+.25));
  if(Math.abs(x-tag.x)>=w+20)return x;
  const dir=Math.sign(f.dx||f.vx||x-tag.x)||1;
  return tag.x+dir*(20+w);
}
// 五人本和秘境使用同一组世界坐标。镜裂、落羽等躲避型机制不把镜头朝危险中心拉。
function khFiveViewTask(g,p){
  const b=g.boss;
  if(!b?.alive||!b.combat||b.reset)return;
  const high=b.twHigh?.cast;
  if(high&&high.end>g.t){
    if(high.key==='ruins'||high.key==='liubo')return [high,high.key==='ruins'?'聚星':'回潮','#ffdf8b'];
    return;
  }
  const pad=g.pads.find(t=>t.on>0&&t.by===p.id);
  if(pad)return [pad,'踩印','#ffdf8b'];
  if(p!==g.tank||g.ks?.lv>=15&&b.mob==='tusk'){
    const q=g.zones.find(t=>t.kind==='soak'&&t.t>0);
    if(q)return [q,'分摊','#ffdf8b'];
  }
  const cast=b.bc;
  if(cast?.id==='los'||cast?.id==='pcharge'&&cast.tid===p.id){
    let best,near=Infinity;
    for(const pillar of g.pillars){
      if(pillar.t>0)continue;
      const d=dist(pillar,b);
      if(d<=b.r+pillar.r+24)continue;
      const k=(pillar.r+30)/d;
      const x=pillar.x+(pillar.x-b.x)*k,y=pillar.y+(pillar.y-b.y)*k;
      const gap=Math.hypot(x-p.x,y-p.y);
      if(gap<near){best={x,y};near=gap}
    }
    if(best)return [best,'躲柱','#a2efc4'];
  }
  const charm=g.m4?.charm,beam=g.m4?.beam;
  if(charm?.by===p.id&&g.byId[charm.v]?.alive)return [g.byId[charm.v],'救人','#b0f8f4'];
  if(beam?.by===p.id&&g.byId[beam.e]?.alive)return [m4BeamSpot(beam,g.byId[beam.e]),'挡药','#b0f8f4'];
  if(g.m5){
    const r=m5Water(g);
    if(r&&Math.hypot(p.x-g.m5.cx,p.y-g.m5.cy)>r)return [{x:g.m5.cx,y:g.m5.cy},'回圈','#b0f8f4'];
  }
  const seal=g.m6?.seal;
  if(seal&&p===g.tank)return [seal,'引龙','#b0f8f4'];
}
// 仅标出此刻需要自己处理的一个目标。共工挡柱、放柱与换边浪沿用 bpGuides。
function khSampleTask(G,mode){
  const p=G.player;
  if(!G.raid){
    const task=khSampleViews.get(G)?.task;
    if(task)return task;
    const t=G.byId[p.target];
    if(t?.alive&&t.team===1&&t.combat&&!t.reset&&!t.def?.sunk)return [t,'目标','#ffbc89'];
    const b=G.boss;
    if(b?.alive&&b.combat&&!b.reset&&!b.def.sunk)return [b,'首领','#ffbc89'];
    return;
  }
  if(mode==='gong'||mode==='raid'){
    const s=G.bp,q=s?.landPlan?.event;
    if(!q||s.ram||s.wave||s.eddy&&dist(s.eddy,p)<s.eddy.r+8||!q.need||q.avoid||p===G.tank||q.skip===p.id)return;
    const seat=q.points[0];
    if(!seat||dist(p,seat)<=q.r)return;
    if(q.shelter&&!q.shelter.includes(p)&&q.shelter.filter(u=>u.alive&&!u.swal).length>=q.need&&
      (q.at>G.t+2||G.party.filter(u=>u.alive&&!u.swal&&dist(u,seat)<=q.r).length>=q.need))return;
    return [seat,'分摊','#ffe397'];
  }
  if(mode==='pack'){
    const u=G.byId[p.target];
    if(u?.alive&&u.combat&&u.team===1)return [u,'目标','#ffbc89'];
    return;
  }
  const n=G.night,d=n?.drake,j=n?.cast,h=n?.breach?.chain;
  if(!n)return;
  const fire=d?.fires?.find(f=>f.by===p.id&&f.until>G.t);
  if(fire)return [fire,'放火','#ffb079'];
  if(h?.by===p.id&&!h.latched&&!h.missed)return [h,'拉链','#9beaff'];
  if(j?.light?.by===p.id)return [j.light,'接光','#ffe598'];
  if(d?.bait?.by===p.id&&d.bait.until>G.t)return [d.bait,'引爪','#ffb079'];
  if(j?.kind==='breath'&&j.walls?.length){
    const side=G.party.indexOf(p)%2?1:-1;
    const wall=j.walls.find(w=>!w.damaged&&Math.sign(w.x-G.boss.x)===side)||j.walls.find(w=>!w.damaged);
    if(wall)return [wall,'避息','#a0f3f9'];
  }
  const target=G.boss&&ntThroneTarget(G,G.boss,n,p);
  if(target?.alive&&target!==G.boss)return [target,'转火','#ffcb8a'];
}
function khSamplePoint(x,y,slope){
  if(!slope)return [x,y];
  const [dx,dy]=bpTurn(x-LW/2,y-LH/2,slope);
  return [dx+LW/2,dy+LH/2];
}
function khSampleGuide(c,G,mode,slope,px,py){
  const v=khSampleTask(G,mode);
  if(!v)return;
  const [u,label,col]=v,[tx,ty]=W2S(u.x,u.y),[x,y]=khSamplePoint(tx,ty,slope);
  // 遗迹最远开打点有时只能看到首领脚底。血条遮住大半立绘时也视为出屏。
  const edge=!G.raid&&(mode==='five'||mode==='ks');
  const topCut=edge?(u.kind==='boss'?32+khBossHeight(u)*VIEW.z*.45:60):6;
  const bottomCut=edge?(HUD.vitals?.y||LH-46)-34:LH-SAFE.b-5;
  if(x>=SAFE.l+4&&x<=LW-SAFE.r-4&&y>=topCut&&y<=bottomCut)return;
  const range=dist(u,G.player);
  if(!(range>Math.max(50,u.r||0)))return;
  const lo=SAFE.l+213,hi=LW-SAFE.r-247,top=107,bot=(HUD.vitals?.y||LH-46)-67;
  if(hi-lo<126||bot-top<75)return;
  const ax=(lo+hi)/2,ay=(top+bot)/2;
  const f=Math.min((hi-lo)/Math.max(1,Math.abs(x-ax)*2),(bot-top)/Math.max(1,Math.abs(y-ay)*2));
  let a=clamp(ax+(x-ax)*f,lo,hi),b=clamp(ay+(y-ay)*f,top,bot);
  if(Math.abs(px-a)<62&&b>py-109&&b<py+32){
    if(px+74<=hi)a=px+74;
    else if(px-74>=lo)a=px-74;
    else return;
  }
  const angle=Math.atan2(y-py,x-px),dx=Math.cos(angle),dy=Math.sin(angle);
  c.save();c.translate(a,b);
  rr(c,-36,-10,72,20,5);c.fillStyle='#10191cf0';c.fill();
  c.strokeStyle=col;c.lineWidth=1;c.stroke();
  c.font='600 11px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;
  c.fillText(label+' '+Math.round(range)+'码',0,0,65);
  const k=1/Math.max(Math.abs(dx)/39,Math.abs(dy)/13);
  c.translate(dx*k,dy*k);c.rotate(angle);
  c.beginPath();c.moveTo(8,0);c.lineTo(0,-5);c.lineTo(0,5);c.closePath();
  c.lineWidth=2;c.strokeStyle='#10191c';c.stroke();c.fill();c.restore();
}
function khSampleBeacon(c,G,tag,slope,inDanger){
  if(!tag||HUD.mapBig)return;
  const P=G.player,r=rs(P),[x,y]=khSamplePoint(tag.x,tag.y,slope);
  let top=tag.top;
  if(r.rise){
    const L=heroLook(P);
    top=tag.y-r.rise-r.seatScale*(FIG.height(L.B)+FIG.top(L)*.34+5)*VIEW.z*tag.scale*FIG_K;
  }
  const [hx,hy]=khSamplePoint(tag.x,top,slope);
  // 本轮 HUD 和画布使用相同的插值与镜头倾角。只留渲染记录，不写角色状态。
  r.khBeaconX=x;r.khBeaconY=y;r.khBeaconTop=hy;
  const e=G.bp?.eddy;
  const hot=inDanger||e&&e.warn<=0&&dist(P,e)<e.r||
    G.night?.zones?.some(q=>G.t<=q.until&&dist(P,q)<=q.r);
  c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';
  c.setLineDash([]);c.lineJoin='round';c.lineCap='round';
  khSampleGuide(c,G,tag.mode,slope,x,y);
  // 脚下双弧有断口，避开靴子及地圈中心。青色专指本人，原有危险红优先。
  c.translate(x,y);
  const ink='#08171d',key=hot?'#ff7050':'#77ffe5',radius=17.5;
  c.beginPath();
  c.ellipse(0,0,radius,8.5,0,-.91,1.12);
  c.moveTo(radius*Math.cos(Math.PI-1.12),8.5*Math.sin(Math.PI-1.12));
  c.ellipse(0,0,radius,8.5,0,Math.PI-1.12,Math.PI+.91);
  c.strokeStyle=ink;c.lineWidth=4.6;c.stroke();
  c.lineWidth=hot?2.8+.4*Math.sin(NOW*18):2.25;c.strokeStyle=key;c.stroke();
  c.beginPath();c.moveTo(-4,9);c.lineTo(0,12);c.lineTo(4,9);
  c.lineWidth=4;c.strokeStyle=ink;c.stroke();
  c.lineWidth=2;c.strokeStyle=hot?'#ffb28b':'#dcfff6';c.stroke();
  // 头标有深色屏障、象牙白镶边和金色折面。大小与视距无关，不跟随战场倾斜。
  c.translate(hx-x,Math.max(16,hy)-y);
  c.beginPath();c.moveTo(-11,-12);c.lineTo(0,-8.5);c.lineTo(11,-12);c.lineTo(0,0);c.closePath();
  c.lineWidth=4.4;c.strokeStyle=ink;c.stroke();
  c.fillStyle='#ffbf45';c.fill();c.strokeStyle='#fff5be';c.lineWidth=1.2;c.stroke();
  c.beginPath();c.moveTo(-9,-10.5);c.lineTo(0,-7.5);c.lineTo(0,-1.5);c.closePath();c.fillStyle='#fff0a6';c.fill();
  c.beginPath();c.moveTo(0,-18);c.lineTo(3.5,-14.5);c.lineTo(0,-11);c.lineTo(-3.5,-14.5);c.closePath();
  c.lineWidth=2.4;c.strokeStyle=ink;c.stroke();c.fillStyle=key;c.fill();
  c.restore();
}

// 顶部留给首领读条、战术和点名，短提示撞到角色时移到操作区内侧。
function khSampleToast(c,G,b){
  if(!khRaidLens(G)||G.crownTransfer||rqQuiet(G)||HUD.mapBig)return false;
  const r=rs(G.player),x=r.khBeaconX,y=HUD.ctxOn?HUD.ctx.y-12:HUD.vitals.y-63;
  if(!Number.isFinite(x))return false;
  const lo=SAFE.l+153,hi=LW-SAFE.r-215,spaceL=x-30-lo,spaceR=hi-x-30;
  if(r.khHint!==b){
    r.khHint=b;r.khSide=0;
  }
  if(!r.khSide){
    if(y<r.khBeaconTop-21||y>r.khBeaconY+32)return false;
    r.khSide=spaceL>=spaceR?-1:1;
  }
  if(r.khSide<0&&spaceL<105&&spaceR>spaceL+30)r.khSide=1;
  else if(r.khSide>0&&spaceR<105&&spaceL>spaceR+30)r.khSide=-1;
  const w=Math.max(75,Math.min(225,r.khSide<0?spaceL:spaceR));
  const cx=r.khSide<0?lo+w*.5:hi-w*.5;
  c.save();c.font='600 12px '+FONT;
  c.fillStyle='#fff1c7';c.textAlign='center';c.textBaseline='alphabetic';
  c.strokeStyle='#100e0eed';c.lineWidth=3.5;c.lineJoin='round';
  const len=c.measureText(b.s).width,rows=len>w*1.18?2:1;
  for(let i=0;i<rows;i++){
    const line=b.s.slice(Math.ceil(i*b.s.length/rows),Math.ceil((i+1)*b.s.length/rows));
    const row=y-(rows-1-i)*16;
    c.strokeText(line,cx,row,w);c.fillText(line,cx,row,w);
  }
  c.restore();
  return true;
}

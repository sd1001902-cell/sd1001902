/* ================= 画：人、首领、小怪 =================
   全部用代码画，没有图片。画风：暗色、低饱和、正常人体比例；光从左上来。
   人是一副三维骨架：按朝向转过去再投到画面上，所以任何方向都是同一套画法，左右手拿的东西不会镜像。 */
const INK = 'rgba(8,7,6,.82)';
function hx(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
function mul(h, k) { const [r, g, b] = hx(h); return 'rgb(' + Math.min(255, r * k | 0) + ',' + Math.min(255, g * k | 0) + ',' + Math.min(255, b * k | 0) + ')' }
function pal(h, dk, lk) { return { b: h, d: mul(h, dk || .58), l: mul(h, lk || 1.38) } }
const LIGHTS = [];      // 这一帧要叠上去的光：{x,y,r,c,a}
function limb(c, x1, y1, x2, y2, w1, w2, col, hi) {
  const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a), co = Math.cos(a);
  c.beginPath(); c.moveTo(x1 - s * w1, y1 + co * w1); c.lineTo(x2 - s * w2, y2 + co * w2); c.arc(x2, y2, w2, a + PI / 2, a - PI / 2, true); c.lineTo(x1 + s * w1, y1 - co * w1); c.arc(x1, y1, w1, a - PI / 2, a + PI / 2, true); c.closePath();
  c.fillStyle = col; c.fill(); c.stroke();
  if (hi) { const lw = c.lineWidth, ss = c.strokeStyle; c.strokeStyle = hi; c.lineWidth = Math.max(.5, (w1 + w2) * .3); c.beginPath(); c.moveTo(x1 - w1 * .32, y1 - w1 * .32); c.lineTo(x2 - w2 * .32, y2 - w2 * .32); c.stroke(); c.lineWidth = lw; c.strokeStyle = ss }
}
function seg(c, p, q, w, col) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke() }
/* —— 人：画法在 29_fig.js（FIG，三头身、侧身、勾线平涂）。这里只是接口，别处照旧调 mkLook / drawHuman / LOOK —— */
const CYE = '#8fe2ff', FIG_K = 1.14, LOOKC = {}, CLS_OUT = { warrior: 'war', paladin: 'pal', hunter: 'hun', rogue: 'rog', priest: 'pri', mage: 'mag', warlock: 'mag' };
/* mkLook(职业, 种族, 阵营, 档次)：阵营 seal = 西方行头，star = 东方行头；档次 0 普通 / 1 精良 / 2 高阶，跟着装备走 */
function mkLook(cls, race, fac, tier, localId) {
  const key = cls + '|' + race + '|' + fac + '|' + (tier || 0) + (localId ? '|' + localId : ''); if (LOOKC[key]) return LOOKC[key];
  const L = FIG.look(race, CLS_OUT[cls] ? (fac === 'star' ? 'e_' : 'w_') + CLS_OUT[cls] : cls, tier || 0); L.seed = (key.length * 7 + key.charCodeAt(0)) % 9; if (cls === 'warlock') L.wl = 1; return LOOKC[key] = localId ? KH_FUSION.local(L,fac,localId) : L;
}
/* 敌人里的人形 */
const LOOK = { robber: FIG.look('bandit', 'robber'), xbow: FIG.look('bandit', 'xbow'), zealot: FIG.look('cultist', 'zealot'), acolyte: FIG.look('cultist', 'acolyte'), hpriest: FIG.look('cultist', 'hpriest'), hook: FIG.look('brute', 'hook'), badger: FIG.look('brute', 'badger'), plain: FIG.look('human', 'plain') };
/* 内核里的动作（atk / bash / shoot / cast / skill / stag…）换成画法里的三种：劈、射、施法。
   内核是出手那一刻才置动作，所以劈和射从半截开始放，看着才跟得上伤害数字。 */
/* 小尺寸队友的待机与行走复用上一张姿势。站位仍逐帧更新，主角、施法、挥击、受创和转向的第一帧直接绘制。
   同一套外观最多跟踪 64 个最近的姿态，不保存角色、背包或战斗实例。 */
const KH_BRUSH4=typeof KH_DETAIL==='undefined'||KH_DETAIL;
const khTiles4=new Map(), khLooks4=new WeakMap();
let khNext4=0;
function khBrush4(c,x,y,L,o){
  const s=o.s,step=o.mv>.13,small=typeof FX!=='undefined'&&FX.low;
  if(!KH_BRUSH4 || !o.passive || o.act || o.hit || !(s>0&&s<=2.35) || typeof document==='undefined')return false;
  let idx=khLooks4.get(L);if(!idx){idx=++khNext4;khLooks4.set(L,idx)}
  const r=small?1.5:2, w=r*128,h=r*116,u=r*60,v=r*102;
  const id=idx*16+(o.riding?8:0)+(small?4:0)+(step?2:0)+(o.dir<0?1:0);
  // 骑行队友的腿固定在鞍上，步态由坐骑逐帧驱动；只为眨眼、披风和手部刷新缓存。
  const ph=step?o.ph:0, age=o.riding?1/(small?6:9):step?1/(small?12:15):1/(small?5:8);
  const slot=Math.floor(o.t/age+(idx*.618033989)%1);
  let rec=khTiles4.get(id);
  if(!rec){
    if(khTiles4.size>=64){
      const key=khTiles4.keys().next().value;
      rec=khTiles4.get(key);khTiles4.delete(key);
      if(rec.im.width!==w)rec=null;
    }
    if(!rec){
      const im=document.createElement('canvas');im.width=w;im.height=h;const g=im.getContext('2d');
      if(!g)return false;
      rec={im,g};
    }
    rec.slot=null;rec.time=-100;khTiles4.set(id,rec);
  }
  if(o.t<rec.time || rec.slot!==slot || rec.mount!==o.riding?.id || Math.abs(ph-rec.ph)>(o.riding?2.8:1.02) || Math.abs(o.mv-rec.mv)>.32){
    const g=rec.g;g.clearRect(0,0,w,h);
    g.save();try{FIG.draw(g,u,v,L,{t:o.t,s:r,dir:1,mv:o.mv,ph:o.ph,hit:0,riding:o.riding,noShadow:o.noShadow,battle:true})}finally{g.restore()}
    rec.slot=slot;rec.time=o.t;rec.ph=ph;rec.mv=o.mv;rec.mount=o.riding?.id;
  }
  if(o.dir<0){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(rec.im,-60*s,-102*s,128*s,116*s);c.restore()}
  else c.drawImage(rec.im,x-60*s,y-102*s,128*s,116*s);
  return true
}

// 队伍里每位队友只在当前场景的渲染记录里留一张小图。身体错帧重绘，
// 起手、出手、转身、换装、受击立即更新；位置和身体以外的效果仍逐帧绘制。
// 慢帧会一次跨过几个队友的时间片。合并非关键请求，最长只等下一帧。
// 为上帧等候的姿态预留名额，避免绘制顺序靠前的队友总是占满。
const khMatePaint={time:-1,used:0,debt:0};
const khMateFrame={w:168,h:144,ox:84,oy:114};
function khRaidBrush(c,x,y,L,pose,record,id,lite){
  const {s,t,act,mv,dir,hit,effects}=pose;
  if(!KH_BRUSH4||!(s>0&&s<=2.35)||typeof document==='undefined')return false;
  // 只调整队友姿态缓存。站位和强制刷新的出手、受击、转向仍逐帧判定。
  // 1.625 倍正好盖住手机副本镜头的一比一，不用再拉大一点点贴糊。
  const low=FX.low,scale=lite?(low?1.25:1.625):(low?1.5:2),{w,h,ox,oy}=khMateFrame;
  let tile=record.mateTile;
  if(!tile||tile.scale!==scale){
    const im=mkCv(w*scale,h*scale),g=im.getContext('2d');
    if(!g)return false;
    if(tile){khPilotFree(tile.im);khPilotFree(tile.rim?.cv)}
    tile=record.mateTile={im,g,scale}
  }
  const moving=mv>.13,active=!!(act||hit),phase=act?.p||0;
  // 多人副本首领交战、秘境全程只减队友中间帧。沿用画质档位，避免单次慢帧引发频繁切换。
  const raid=lite&&c===CX&&G?.kind==='dungeon'&&G.party.length>=5&&(G.boss?.combat||G.bp?.boss?.combat||G.ks);
  const busy=raid&&khRaidPressure(G);
  // 手机上队友走路、出手要看着连贯。原来副本里只有九张、七张，像在跳帧（用户 2027-01-02）。
  const fps=busy?(active?12:moving?12:3):raid?(active?16:moving?16:4):
    lite?(active?16:moving?16:4):(active?(low?12:16):moving?(low?10:14):(low?5:7));
  const slot=Math.floor(t*fps+(id*.618033989)%1);
  // 强制刷新刚发生时，避免下一个时间片再次重画相同姿势。时间片编号仍按角色错开。
  const due=tile.slot!==slot&&(!lite||t-tile.time>=(raid ? .8 : .45)/fps);
  const tilt=lite&&c===CX?bpAngle(G):0;
  const steadyTilt=tilt&&G.bp?.tilt===G.bp?.destTilt&&Math.abs(tilt)<=.14;
  const target=lite&&c===CX&&(!tilt||steadyTilt)?s*PXS:0;
  const turn=steadyTilt&&target>=.65&&target<=scale*.90?tilt:0;
  const wet=pose.qsw?.level||0;
  const urgent=(tile.turn||0)!==turn||(tile.wet||0)!==wet||tile.look!==L||t<tile.time||dir!==tile.dir||moving!==tile.moving||
     busy!==tile.busy||effects!==tile.effects||!!hit!==tile.hit||tile.kind!==act?.k||tile.skill!==act?.skill||
     tile.charging!==act?.charging||phase<tile.phase||phase>=.5&&tile.phase<.5||
     lite&&act?.k==='cast'&&phase>=.62&&tile.phase<.62;
  let paint=urgent||due;
  if(lite){
    const frame=khMatePaint;
    if(frame.time!==t){frame.used=t>frame.time&&t-frame.time<.25?frame.debt:0;frame.debt=0;frame.time=t}
    const limit=raid?3:typeof FDT==='number'&&FDT<.024?3:4;
    // 首次绘制、出手、受击、转向、施法释放以及上一帧已等候的姿态直接画。
    // 采用当前动作参数，不补画错过的中间帧。脚点、护盾和预警每帧照旧。
    if(urgent||tile.waiting&&tile.waitAt!==t){
      paint=true;
    }else if(due&&frame.used>=limit){
      if(!tile.waiting)frame.debt++;
      tile.waiting=true;tile.waitAt=t;paint=false
    }
    if(paint){if(!tile.waiting)frame.used++;tile.waiting=false}
  }
  // 队友按当前设备像素生成姿态，避免每帧缩放九张半透明图。镜头变化时沿用同一姿态并校正投影。
  const native=turn||!tilt?target:0;
  if(paint){
    const g=tile.g;
    tile.unit=native>=.65&&native<=scale?native:scale;
    g.clearRect(0,0,tile.im.width,tile.im.height);
    g.save();
    tile.turn=turn;
    if(turn){g.translate(ox*scale,oy*scale);g.rotate(turn);g.translate(-ox*scale,-oy*scale)}
    try{FIG.draw(g,ox*scale,oy*scale,L,{...pose,s:tile.unit,effects:!busy&&effects})}finally{g.restore()}
    tile.rev=(tile.rev||0)+1;
    Object.assign(tile,{look:L,wet,busy,slot,time:t,dir,moving,effects,hit:!!hit,kind:act?.k,skill:act?.skill,charging:act?.charging,phase});
  }
  // 泡在水里的不进首领身前那层补画，不然腿会露出水面。
  tile.native=native;tile.poseScale=s;tile.paintT=wet?-1:t;tile.px=x;tile.py=y;
  if(lite&&!wet&&record.khReadTime===t&&khArtRead.active(G))khArtRead.outline(c,tile,x,y,s);
  khStampMate(c,tile,x,y,s,tile.im,wet&&c.getTransform?.());
  return true
}
// 同尺寸轮廓复用本帧贴图的镜头投影、脚点和像素取整，不再调用 FIG.draw。
function khStampMate(c,tile,x,y,s,im=tile.im,at=null){
  const {turn,native,scale}=tile,{w,h,ox,oy}=khMateFrame;
  if(turn){
    const m=c.getTransform(),u=x*m.a+y*m.c+m.e,v=x*m.b+y*m.d+m.f;
    c.save();c.setTransform(1,0,0,1,0,0);
    if(Math.abs(native-tile.unit)<.0005)c.drawImage(im,Math.round(u-ox*scale),Math.round(v-oy*scale));
    else{
      const factor=native*scale/tile.unit;
      c.drawImage(im,u-ox*factor,v-oy*factor,w*factor,h*factor)
    }
    c.restore()
  }else if(native&&Math.abs(native-tile.unit)<.0005){
    c.save();c.setTransform(1,0,0,1,0,0);
    c.drawImage(im,Math.round(x*PXS-ox*scale+(at?at.e:0)),Math.round(y*PXS-oy*scale+(at?at.f:0)));c.restore()
  }else{
    const f=s*scale/tile.unit;
    c.drawImage(im,x-ox*f,y-oy*f,w*f,h*f)
  }
}
function drawHuman(c, x, y, L, o) {
  const at = o.at === undefined ? 9 : o.at, a = o.act || '', kind = L.O.act || 'slash', cp = Math.max(0, Math.min(1, o.cp || 0)); let act = null, hit = o.hit || 0;
  if(o.cue&&a!=='die')act=o.cue;
  else if (a === 'cast' || a === 'raise') act = kind === 'shoot' ? { k: 'shoot', p: .1 + cp * .38 } : { k: 'cast', p: .2 + (a === 'raise' ? Math.min(1, at / (o.wind || 1.3)) : cp) * .4 };
  else if (a === 'stag') hit = Math.max(hit, 1 - at / .4);
  else if (a && a !== 'die' && at < .45) {
    if (kind === 'shoot') act = { k: 'shoot', p: .44 + at / .45 * .56 };
    else if (kind === 'cast' || a === 'skill') act = { k: 'cast', p: .6 + at / .45 * .4 };
    else act = { k: 'slash', p: .18 + at / .45 * .82 };
  }
  const pose = { riding:o.riding, passive:o.passive, t: o.t || 0, s: (o.s || 1) * FIG_K, dir: o.dir || (Math.cos(o.a === undefined ? 0 : o.a) >= 0 ? 1 : -1), mv: o.mv || 0, ph: o.walk || 0, stepCycle:o.stepCycle, pace:o.pace, act, hit, noShadow:o.noShadow, battle:true, effects:FX.impact!==false };
  if(L.dress===4&&!pose.qsw&&khPeach.draw(c,x,y,o.s??1,pose))return;
  if(o.bpWear)bpRegalia(c,x,y,L,pose,o.bpWear,false);
  if(o.raidPose&&khRaidBrush(c,x,y,L,pose,o.raidPose,o.raidId,o.raidLite))return;
  if(!khBrush4(c,x,y,L,pose)) FIG.draw(c,x,y,L,pose);
  if(o.bpWear)bpRegalia(c,x,y,L,pose,o.bpWear,true);
}
/* —— 首领：碎星巨像（重画：跟人物一个画法——墨线勾边、平涂、两三层明暗）——
   一尊封印用的石像：碎岩垒成的身子，胸口嵌着一块发光的星骸，裂缝里透着光；肩背上长出晶簇；腕上箍着金环，腰间挂着朱红的封条。
   侧身朝右画，朝左翻过来（跟人一样只分左右）。动作：出拳（atk）、横扫（cleave，先往后抡再扫出去）、读条（cast：震荡是双臂举过头、光束是挺胸、崩解是蹲下抱紧）、
   充能（raise：举一只拳）、被打断（stag：往后仰、光暗下去）、倒下（dead 0→1：垮成一堆）、狂暴（enr：眼和裂缝变红）。 */
const GOL = { K: '#17110d', st: '#63616f', stL: '#8c8a98', stD: '#413f4c', far: '#4a4856', farL: '#63616f', farD: '#33313c', cr: '#4f44b0', crM: '#6f8cf0', crL: '#a8e8ff', gold: '#dcae4c', goldD: '#9a7430', verm: '#b8392b', vermD: '#86281f' };
let GOLEM_DIR = 1;
function drawGolem(c, x, y, o) {
  const detail = (typeof KH_DETAIL === 'undefined' || KH_DETAIL);
  const S = o.s || 1, t = o.t || 0, act = o.act, at = o.at === undefined ? 9 : o.at, mv = o.mv || 0, ph = (o.walk || 0) * .55, dead = Math.max(0, Math.min(1, o.dead || 0)), enr = !!o.enr, G0 = GOL, K = G0.K;
  { const ca = Math.cos(o.a === undefined ? 0 : o.a); if (ca > .24) GOLEM_DIR = 1; else if (ca < -.24) GOLEM_DIR = -1 } const dir = o.dir || GOLEM_DIR;
  const ez = k => k * k * (3 - 2 * k), cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  /* 姿势：两条胳膊各一个肩角（0 垂着，正的往前往上抡）和肘弯；身子前倾 lean、下蹲 sink；胸口的光 glow */
  let nA = .02 + Math.sin(t * 1.3) * .03, nE = .34, fA = -.12 - Math.sin(t * 1.3) * .03, fE = .3, lean = Math.sin(t * 1.3) * .012, sink = 0, glow = .62 + Math.sin(t * 2.1) * .1, shake = 0, sweep = 0, ring = -1, chips = 0, eye = 1;
  { const sw = Math.sin(ph) * mv; nA += sw * .34; fA -= sw * .34 }
  if (act === 'atk' && at < .8) { const p = at / .8; if (p < .45) { const e = ez(p / .45); nA = lerp(.1, 2.75, e); nE = lerp(.3, .8, e); lean = -.1 * e } else if (p < .6) { const e = (p - .45) / .15; nA = lerp(2.75, .95, e); nE = lerp(.8, .05, e); lean = lerp(-.1, .16, e); sweep = e * .6 } else { const e = ez((p - .6) / .4); nA = lerp(.95, .1, e); nE = lerp(.05, .3, e); lean = lerp(.16, 0, e) } }
  else if (act === 'cleave') { const W = o.wind || 1.4; if (at < W) { const e = ez(cl01(at / W * 1.6)); nA = lerp(.1, -1.35, e); nE = lerp(.3, .1, e); fA = lerp(-.12, -1.05, e); lean = -.14 * e; glow = .6 + at / W * .35; shake = Math.sin(t * 44) * .6 * e } else if (at < W + .55) { const e = cl01((at - W) / .16), k = 1 - cl01((at - W - .16) / .39); nA = lerp(-1.35, 1.75, e); nE = .08; fA = lerp(-1.05, 1.35, e); fE = .1; lean = lerp(-.14, .2, e) * (.4 + .6 * k); sweep = k } }
  else if (act === 'cast' && o.bc) { const p = cl01(o.bc.t / o.bc.dur), id = o.bc.id;
    if (id === 'summon') { const e = ez(cl01(p * 3)); sink = e * 15; nA = lerp(.1, .75, e); nE = lerp(.3, 1.7, e); fA = lerp(-.12, .6, e); fE = lerp(.3, 1.6, e); lean = .1 * e; glow = .45 + Math.abs(Math.sin(t * 16)) * .6; shake = Math.sin(t * 50) * 1.3 * e; chips = p }
    else if (id === 'beam') { const e = ez(cl01(p * 6)); nA = lerp(.1, -.75, e); fA = lerp(-.12, -.6, e); nE = fE = .5; lean = .09 * e; glow = .9 + Math.sin(t * 20) * .12 + e * .3 }
    else { const e = ez(cl01(p * 4)); nA = lerp(.1, 2.55, e) + Math.sin(t * 13) * .03; fA = lerp(-.12, 2.3, e) - Math.sin(t * 13) * .03; nE = fE = .55; lean = -.05 * e; glow = .7 + p * .6; ring = p; shake = Math.sin(t * 46) * .5 * p } }
  else if (act === 'raise' && at < .9) { const e = Math.sin(cl01(at / .9) * PI); nA = lerp(.1, 2.9, e); nE = lerp(.3, .12, e); lean = -.05 * e; glow = .65 + e * .45 }
  else if (act === 'stag' && at < 1.3) { const e = Math.sin(cl01(at / 1.3) * PI); lean = -.24 * e; nA = .1 - e * 1; fA = -.12 - e * .8; nE = fE = .3 + e * .5; glow = .22; eye = Math.sin(t * 30) > 0 ? .3 : .8; shake = Math.sin(t * 40) * e }
  if (enr) glow += .25;
  if (dead > 0) { const d = ez(dead); sink = d * 40; lean = d * .78; nA = lerp(nA, .5, d); nE = lerp(nE, .5, d); fA = lerp(fA, .9, d); fE = lerp(fE, .2, d); glow = Math.max(0, .5 - dead * .9); eye = Math.max(0, 1 - dead * 2.2); shake = dead < .5 ? Math.sin(t * 40) * (1 - dead * 2) : 0; sweep = 0; ring = -1; chips = 0 }
  const gl = cl01(glow), GC = enr ? '255,150,96' : '130,216,255', CRL = enr ? '#ffc8a0' : G0.crL, lightC = enr ? 'fire' : 'cyan';
  const bob = (Math.cos(ph * 2) - 1) * 1.4 * mv + Math.sin(t * 1.3) * .8, PX = 0, PY = -56 + sink - bob * .4, sl = Math.sin(lean), cs = Math.cos(lean);
  /* 身子上的点：绕着胯转 lean */
  const T = (px, py) => { const dx = px - 0, dy = py + 56; return [PX + dx * cs - dy * sl + shake, PY + dx * sl + dy * cs - bob * .6] };
  const TP = a => { const r = []; for (let i = 0; i < a.length; i += 2) { const q = T(a[i], a[i + 1]); r.push(q[0], q[1]) } return r };
  const Wd = q => [x + dir * S * q[0], y + S * q[1]];
  c.save(); c.translate(x, y); c.scale(dir * S, S); c.lineJoin = 'round'; c.lineCap = 'round';
  const pth = a => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]) };
  const P = (a, fill, lw) => { pth(a); c.closePath(); if (fill) { c.fillStyle = fill; c.fill() } if (lw !== 0) { c.strokeStyle = K; c.lineWidth = lw || 2; c.stroke() } };
  const Ln = (a, col, lw) => { pth(a); c.strokeStyle = col; c.lineWidth = lw; c.stroke() };
  const vein = (a, w) => { Ln(a, K, w + 2); Ln(a, 'rgba(' + GC + ',' + (.25 + gl * .75) + ')', w) };
  /* 一截石头肢体：一头粗一头细的四边形，朝光的一侧压一条亮面，背光压一条暗面 */
  const seg = (ax, ay, bx, by, w1, w2, col, colL, colD) => { const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a);
    P([ax + nx * w1, ay + ny * w1, bx + nx * w2, by + ny * w2, bx - nx * w2, by - ny * w2, ax - nx * w1, ay - ny * w1], col, 0);
    P([ax - nx * w1, ay - ny * w1, bx - nx * w2, by - ny * w2, bx - nx * w2 * .45, by - ny * w2 * .45, ax - nx * w1 * .45, ay - ny * w1 * .45], ny > 0 ? colL : colD, 0);
    P([ax + nx * w1, ay + ny * w1, bx + nx * w2, by + ny * w2, bx + nx * w2 * .5, by + ny * w2 * .5, ax + nx * w1 * .5, ay + ny * w1 * .5], ny > 0 ? colD : colL, 0);
    P([ax + nx * w1, ay + ny * w1, bx + nx * w2, by + ny * w2, bx - nx * w2, by - ny * w2, ax - nx * w1, ay - ny * w1], null, 2) };
  /* 一根晶刺：底、尖、半宽。一面深一面亮 */
  const cry = (bx, by, tx, ty, w) => { const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w, mx = bx + dx * .24, my = by + dy * .24;
    if (detail) {
      // 顺着晶刺的长轴切出尖面和钝根。根部藏进石头，亮边只落在向光面上。
      const a = mx - nx, b = my - ny, u = mx + nx, v = my + ny;
      const rx = mx - nx * .18 + dx * .12, ry = my - ny * .18 + dy * .12;
      const base = [bx + nx * .6, by + ny * .6, u,v, tx,ty, a,b, bx - nx * .6, by - ny * .6];
      P(base, G0.cr, 0);
      P([a,b, tx,ty, bx + dx * .06, by + dy * .06, bx - nx * .6, by - ny * .6], G0.crM, 0);
      P([rx,ry, tx,ty, u,v], G0.crM, 0);
      c.globalAlpha = .45 + gl * .55;
      P([a,b, tx,ty, rx,ry, bx + dx * .06, by + dy * .06], CRL, 0);
      c.globalAlpha = 1;
      P(base, null, 1.6);
      return;
    }
    P([bx + nx * .6, by + ny * .6, mx + nx, my + ny, tx, ty, mx - nx, my - ny, bx - nx * .6, by - ny * .6], G0.cr, 0); c.globalAlpha = .45 + gl * .55; P([bx - nx * .6, by - ny * .6, mx - nx, my - ny, tx, ty, bx + dx * .1, by + dy * .1], CRL, 0); c.globalAlpha = 1; P([mx + nx, my + ny, tx, ty, bx + nx * .6, by + ny * .6], G0.crM, 0);
    P([bx + nx * .6, by + ny * .6, mx + nx, my + ny, tx, ty, mx - nx, my - ny, bx - nx * .6, by - ny * .6], null, 1.6); Ln([bx + dx * .1, by + dy * .1, tx, ty], 'rgba(23,17,13,.55)', .9) };
  const armPts = (sh, A, E) => { const e = [sh[0] + Math.sin(A + lean) * 32, sh[1] + Math.cos(A + lean) * 32], h = [e[0] + Math.sin(A + E + lean) * 38, e[1] + Math.cos(A + E + lean) * 38]; if (h[1] > -15) { h[1] = -15 } if (e[1] > -14) e[1] = -14; return { s: sh, e, h } };
  const drawArm = (A, far) => { const col = far ? G0.far : G0.st, cL = far ? G0.farL : G0.stL, cD = far ? G0.farD : G0.stD, s = A.s, e = A.e, h = A.h, a = Math.atan2(h[1] - e[1], h[0] - e[0]), ux = Math.cos(a), uy = Math.sin(a);
    seg(s[0], s[1], e[0], e[1], 11.5, 10.5, col, cL, cD); seg(e[0], e[1], h[0], h[1], 11, 14.5, col, cL, cD);
    P([e[0] - 8, e[1] - 9, e[0] + 7, e[1] - 10, e[0] + 11, e[1] + 2, e[0] + 4, e[1] + 10, e[0] - 9, e[1] + 7], cD, 1.8);      // 肘上一块碎岩
    if (detail) {
      c.save(); c.translate(e[0], e[1]);
      P([-7,-8, 6,-9, 8,0, 3,5, -8,2], col, 0);
      P([-7,-8, 6,-9, 1,-5, -7,-2], cL, 0);
      c.restore();
    }
    if (!far) vein([e[0] + ux * 9, e[1] + uy * 9, e[0] + ux * 17 - uy * 4, e[1] + uy * 17 + ux * 4, e[0] + ux * 25, e[1] + uy * 25], 1.8);
    { const bx = e[0] + ux * 27, by = e[1] + uy * 27, nx = -uy * 15.5, ny = ux * 15.5; P([bx + nx, by + ny, bx + nx + ux * 6.4, by + ny + uy * 6.4, bx - nx + ux * 6.4, by - ny + uy * 6.4, bx - nx, by - ny], far ? G0.goldD : G0.gold, 1.8); if (!far) Ln([bx + nx * .7 + ux * 1.8, by + ny * .7 + uy * 1.8, bx + nx * .1 + ux * 1.8, by + ny * .1 + uy * 1.8], '#f6e09a', 1.6) }      // 腕上的金箍
    { const X = h[0] + ux * 6, Y = h[1] + uy * 6, R = 17; P([X - R, Y - R * .45, X - R * .35, Y - R, X + R * .7, Y - R * .78, X + R, Y + R * .1, X + R * .55, Y + R * .9, X - R * .5, Y + R, X - R * .95, Y + R * .4], col, 0); P([X - R, Y - R * .45, X - R * .35, Y - R, X + R * .7, Y - R * .78, X + R * .2, Y - R * .3, X - R * .5, Y - R * .1], cL, 0); P([X + R, Y + R * .1, X + R * .55, Y + R * .9, X - R * .5, Y + R, X - R * .95, Y + R * .4, X - R * .1, Y + R * .35, X + R * .5, Y + R * .1], cD, 0);
      if (detail) {
        // 拳背在上，三块指骨向掌心收。暗面相连，缩小时仍是完整的一拳。
        c.save(); c.translate(X, Y);
        P([3,-5, 11.9,-13.26, 17,1.7, 9.35,15.3, 6,8], cD, 0);
        P([-16,2, -9,5, 8,2, 16,0, 10,9, 3,12, -10,12, -16,6], far ? '#221f2e' : G0.farD, 0);
        P([-16,-6, -9,-2, -10,5, -13,7, -16,4], cD, 0);
        P([-9,-2, 3,-5, 3,2, -2,6, -9,5], cL, 0);
        P([-8,1, 3,-2, 3,3, -1,6, -9,5], col, 0);
        P([4,-5, 11,-11, 14,-3, 10,2, 5,2], col, 0);
        Ln([-10,-2, -10,5, -5,7, 3,5, 4,-5], K, 1.5);
        Ln([-6,8, -4,13, -1,16], K, 1.3);
        Ln([5,4, 4,10, 7,15], K, 1.3);
        c.restore();
      }
      P([X - R, Y - R * .45, X - R * .35, Y - R, X + R * .7, Y - R * .78, X + R, Y + R * .1, X + R * .55, Y + R * .9, X - R * .5, Y + R, X - R * .95, Y + R * .4], null, 2);
      if (!detail) { Ln([X + R * .3, Y - R * .2, X + R * .1, Y + R * .3, X + R * .4, Y + R * .7], 'rgba(23,17,13,.6)', 1.1); Ln([X - R * .3, Y + R * .05, X - R * .35, Y + R * .6], 'rgba(23,17,13,.6)', 1.1) }
    } };
  const leg = (hx, fx, lift, far) => { const col = far ? G0.far : G0.st, cL = far ? G0.farL : G0.stL, cD = far ? G0.farD : G0.stD, hy = -56 + sink * .9 - bob * .3, kx = (hx + fx) / 2 + 4 + sink * .25, ky = (hy - 14 - lift) / 2 - 2;
    seg(hx, hy, kx, ky, 14, 12.5, col, cL, cD); seg(kx, ky, fx, -13 - lift, 12, 13.5, col, cL, cD);
    P([kx - 9, ky - 8, kx + 8, ky - 9, kx + 12, ky + 3, kx + 2, ky + 9, kx - 10, ky + 6], cL, 1.8);
    if (detail) {
      c.save(); c.translate(kx, ky);
      P([-8,-2, 7,-8, 11,2, 1,8, -9,5], col, 0);
      P([7,-8, 11,2, 1,8, -9,5, 5,1], cD, 0);
      P([-10,-6,1,-12,10,-6,9,3,0,9,-8,5],col,1.8);
      P([-9,-5,1,-11,8,-6,-2,-3],cL,0);P([-7,-2,1,1,7,-3,6,1,0,6],cD,0);
      c.restore();
      c.save(); c.translate(fx, -lift);
      P([-17,0, -15,-14, 10,-16, 23,-7, 24,0], col, 0);
      P([-15,-14, 10,-16, 23,-7, 5,-6], cL, 0);
      P([-17,0, -15,-14, -8,-11, -7,-4, 5,-3, 23,-5, 24,0], cD, 0);
      P([5,-6, 11,-11, 16,-8, 23,-7], col, 0);
      Ln([4,-6, 3,-1], K, 1.2);
      P([-17,0, -15,-14, 10,-16, 23,-7, 24,0], null, 2);
      c.restore(); return;
    }
    P([fx - 17, -lift, fx - 15, -14 - lift, fx + 10, -16 - lift, fx + 23, -7 - lift, fx + 24, -lift], col, 0); P([fx - 15, -14 - lift, fx + 10, -16 - lift, fx + 23, -7 - lift, fx - 14, -8 - lift], cL, 0); P([fx - 17, -lift, fx - 15, -14 - lift, fx + 10, -16 - lift, fx + 23, -7 - lift, fx + 24, -lift], null, 2); Ln([fx + 6, -15 - lift, fx + 8, -8 - lift], 'rgba(23,17,13,.6)', 1.1) };
  /* 肩、臂的位置 */
  const shN = T(-24, -116), shF = T(32, -120), AN = armPts(shN, nA, nE), AF = armPts(shF, fA, fE);
  const stp = Math.sin(ph) * 9 * mv, lfN = Math.max(0, Math.cos(ph)) * 5 * mv, lfF = Math.max(0, -Math.cos(ph)) * 5 * mv;
  /* 远的那条胳膊、远的那条腿 */
  { const q = T(34, -128); P(TP([18, -118, 22, -136, 38, -142, 52, -132, 54, -116, 40, -108]), G0.far, 2); cry(q[0] + 4, q[1] - 6, q[0] + 16 + sl * 20, q[1] - 30, 5) }
  drawArm(AF, 1); leg(15, (detail?22:17) - stp, lfF, 1); leg(-13, (detail?-21:-15) + stp, lfN, 0);
  /* 背上的晶簇 */
  { const a = T(-40, -124), b = T(-30, -132), d = T(-46, -110); cry(d[0], d[1], d[0] - 20 + sl * 10, d[1] - 16, 5); cry(a[0], a[1], a[0] - 17 + sl * 26, a[1] - 34, 6.4); cry(b[0], b[1], b[0] - 4 + sl * 30, b[1] - 30, 5.4); LIGHTS.push({ x: Wd(a)[0], y: Wd(a)[1] - 20 * S, r: 40 * S, c: lightC, a: gl * .26 }) }
  /* 身子：上宽下窄的一大块，顶上一片亮面，肚子一片暗面 */
  P(TP([-30, -50, -36, -76, -50, -112, -41, -133, -14, -141, 16, -139, 42, -129, 52, -104, 39, -72, 31, -50]), G0.st, 0);
  P(TP([-50, -112, -41, -133, -14, -141, 16, -139, 42, -129, 30, -119, -8, -122, -38, -110]), G0.stL, 0);
  P(TP([-36, -76, -28, -84, 6, -70, 39, -72, 31, -50, -30, -50]), G0.stD, 0); P(TP([52, -104, 39, -72, 30, -78, 42, -106, 42, -129]), G0.stD, 0);
  if (detail) {
    // 头往肩内收，胸腔向前凸。肩下留一整片阴影。
    P(TP([-10,-134, 30,-133, 39,-129, 25,-124, 3,-125]), G0.stD, 0);
    P(TP([-43,-112, -16,-133, -2,-131, 7,-115, 1,-96, -13,-84, -27,-84]), G0.stD, 0);
    P(TP([-10,-91, 3,-99, 21,-77, 36,-83, 29,-71, 5,-70]), G0.far, 0);
    P(TP([24,-121, 42,-129, 42,-106, 35,-110]), G0.stL, 0);
    P(TP([8,-71, 29,-74, 25,-65, 4,-65]), G0.far, 0);
  }
  P(TP([-30, -50, -36, -76, -50, -112, -41, -133, -14, -141, 16, -139, 42, -129, 52, -104, 39, -72, 31, -50]), null, 2.2);
  Ln(TP([-38, -110, -30, -96, -34, -84]), 'rgba(23,17,13,.7)', 1.3); Ln(TP([-8, -122, -12, -108]), 'rgba(23,17,13,.7)', 1.3); Ln(TP([6, -70, 2, -58]), 'rgba(23,17,13,.7)', 1.3); Ln(TP([-28, -84, -18, -76]), 'rgba(23,17,13,.7)', 1.3);
  /* 腰间的封条：朱红的布，上面几道金字，随着晃 */
  { const sw = (Math.sin(t * 2.4) * 2.4 + lean * 30) * (1 - dead), a = T(-26, -62), b = T(34, -60); P(TP([-33, -66, 36, -64, 35, -54, -31, -55]), G0.verm, 1.8); Ln([a[0] + 4, a[1] + 2.4, b[0] - 4, b[1] + 2.4], G0.gold, 1.4);
    if (detail) {
      P(TP([26,-63, 35,-63, 34,-55, 23,-55]), G0.vermD, 0);
      P(TP([-29,-58, 13,-58, 16,-55, -29,-56]), G0.vermD, 0);
    }
    for (const [px, w, l0, k] of [[14, 12, 30, 1], [-10, 9, 22, -.6]]) { const l = l0 * (1 - dead * .75); const q = T(px, -55), q2 = T(px + w, -55); P([q[0], q[1], q2[0], q2[1], q2[0] + sw * k * .6, q2[1] + l * .55, q2[0] + sw * k, q2[1] + l, (q[0] + q2[0]) / 2 + sw * k, q[1] + l - 5, q[0] + sw * k, q[1] + l, q[0] + sw * k * .6, q[1] + l * .55], k > 0 ? G0.verm : G0.vermD, 1.6);
      if (detail && l > 12) {
        // 布的折边和印记跟着布一起摆，倒地后随布缩进腰下。
        c.save(); c.transform(q2[0] - q[0], q2[1] - q[1], sw * k, l, q[0], q[1]);
        P([.08,.04, .92,.04, .92,.92, .69,.82, .77,.18, .1,.23], k > 0 ? G0.vermD : G0.verm, 0);
        c.scale(1 / w, 1 / l);
        const mid = w / 2;
        Ln([2.6,l*.22, w-2.6,l*.22], G0.gold, 1.3);
        Ln([mid,l*.32, w-2.7,l*.44, mid,l*.56, 2.7,l*.44, mid,l*.32, mid,l*.64], G0.gold, 1.3);
        c.restore();
      } else if (!detail) for (let i = 0; i < 3 && 12 + i * 6 < l; i++) Ln([q[0] + 2.6 + sw * k * (.2 + i * .2), q[1] + 6 + i * 6, q2[0] - 2.6 + sw * k * (.2 + i * .2), q2[1] + 6 + i * 6], G0.gold, 1.3)
    } }
  if(detail){
    // 颈下的石甲向两侧错开，让肩和胸有前后关系。
    P(TP([-23,-130,-9,-140,3,-136,20,-130,40,-137,48,-125,38,-115,21,-119,9,-117,-9,-125]),G0.stD,1.86);
    P(TP([-17,-132,-8,-137,14,-129,21,-127,39,-135,45,-128,23,-123,8,-126]),G0.stL,0);
    P(TP([-4,-125,6,-129,19,-123,26,-124,38,-130,41,-125,30,-118,21,-117,4,-121]),G0.goldD,1.62);
    Ln(TP([2,-126,17,-121,26,-121,37,-126]),G0.gold,1.97);
    P(TP([14,-127,21,-133,28,-126,22,-119]),G0.gold,1.75);
    P(TP([17,-126,21,-130,25,-126,21,-122]),G0.vermD,0);
    P(TP([-16,-82,-8,-80,5,-75,22,-73,34,-78,31,-69,6,-67,-12,-71]),G0.farD,1.7);
    Ln(TP([-12,-78,3,-72,16,-71]),G0.stL,1.58)
  }
  /* 胸口：裂缝往四周爬，中间嵌着星骸 */
  { const C0 = T(20, -100), X = C0[0], Y = C0[1];
    if (detail) {
      // 星骸挤开的石缝在末端收尖。用沿裂口的明暗小面刻出深度。
      P(TP([-8,-75, -5,-87, 7,-96, 10,-90, -2,-84]), G0.stL, 0);
      P(TP([18,-79, 23,-84, 31,-79, 22,-70]), G0.stD, 0);
      P(TP([32,-109, 40,-115, 45,-124, 41,-111, 35,-104]), G0.stD, 0);
      P(TP([37,-111, 40,-114, 48,-107]), K, 0);
      P(TP([2,-86, -9,-89, -2,-85]), K, 0);
      P(TP([17,-77, 10,-71, 18,-75]), K, 0);
      for (const a of [[9,-109, -2,-117, -12,-126], [31,-108, 40,-113, 44,-121], [9,-92, -4,-86, -8,-75], [30,-91, 37,-84, 35,-76], [20,-84, 17,-76, 21,-68]]) {
        const [x0,y0,x1,y1,x2,y2] = a, dx = (y2-y0)*.13, dy = (x0-x2)*.13;
        P(TP([x0+dx,y0+dy, x1+dx*.9,y1+dy*.9, x2,y2, x1-dx*.9,y1-dy*.9, x0-dx,y0-dy]), K, 0);
        P(TP([x0+dx*.45,y0+dy*.45, x1+dx*.35,y1+dy*.35, x1+(x2-x1)*.76,y1+(y2-y1)*.76, x1-dx*.35,y1-dy*.35, x0-dx*.45,y0-dy*.45]), 'rgba(' + GC + ',' + (.25 + gl * .75) + ')', 0);
      }
      P(TP([20,-122, 35,-115, 42,-100, 35,-85, 20,-78, 5,-85, -2,-100, 5,-115]), G0.stD, 0);
      P(TP([-2,-100, 5,-115, 20,-122, 35,-115, 21,-108, 3,-93]), G0.stL, 0);
    } else for (const a of [[9, -109, -2, -117, -12, -126], [31, -108, 40, -113, 44, -121], [9, -92, -4, -86, -8, -75], [30, -91, 37, -84, 35, -76], [20, -84, 17, -76, 21, -68]]) vein(TP(a), 2);
    if (chips > 0) for (const a of [[-22, -120, -30, -100], [0, -132, 10, -122], [44, -98, 36, -88], [-20, -92, -14, -80]]) vein(TP(a), 1.6 + chips * 1.6);
    P(TP([20, -119, 33, -113, 39, -100, 33, -87, 20, -81, 7, -87, 1, -100, 7, -113]), '#221f2e', 2);
    if (detail) {
      P(TP([2.5,-100, 8,-112, 20,-117.5, 32,-112, 37.5,-100, 29,-108, 15,-111]), '#15121a', 0);
      P(TP([2.5,-100, 12,-91, 20,-87, 31,-91, 37.5,-100, 32,-88, 20,-82.5, 8,-88]), G0.stD, 0);
      P(TP([20,-87, 31,-91, 37.5,-100, 32,-88, 20,-82.5]), G0.st, 0);
    }
    const st = k => { const r = []; for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2 + lean, rr = (i % 2 ? 5.2 : i % 4 === 0 ? 15.5 : 11) * k; r.push(X + Math.cos(a) * rr, Y + Math.sin(a) * rr) } return r };
    P(st(1), dead >= 1 ? '#3a3560' : G0.crM, 1.6); c.globalAlpha = .3 + gl * .7; P(st(.68), CRL, 0); c.globalAlpha = gl; P(st(.36), '#f4fcff', 0); c.globalAlpha = 1;
    if (detail) {
      c.globalAlpha = gl;
      P(TP([20,-115.5, 20,-100, 9,-100, 16.35,-103.65]), CRL, 0);
      P(TP([20,-84.5, 20,-100, 31,-100, 23.65,-96.35]), CRL, 0);
      P(st(.48), '#f4fcff', 0);
      c.globalAlpha = 1;
    }
    if (ring >= 0) for (let i = 0; i < 2; i++) { const f = (ring * 2.2 + i * .5) % 1; c.beginPath(); c.arc(X, Y, 16 + f * 46, 0, TAU); c.strokeStyle = 'rgba(' + GC + ',' + (1 - f) * .7 + ')'; c.lineWidth = 2.4; c.stroke() }
    const w = Wd(C0); LIGHTS.push({ x: w[0], y: w[1], r: (40 + glow * 44) * S, c: lightC, a: Math.min(1, glow * .5) }); if (glow > .8) LIGHTS.push({ x: w[0], y: w[1], r: (16 + glow * 18) * S, c: 'white', a: Math.min(.6, (glow - .8) * .6) }) }
  /* 头：缩在两肩之间的一块方石，一道眼缝；倒下时往前栽 */
  { const d = ez(dead), hx = d * 14, hy = d * 20, H = (px, py) => { const q = T(px + hx, py + hy); return q }, HP = a => { const r = []; for (let i = 0; i < a.length; i += 2) { const q = H(a[i], a[i + 1]); r.push(q[0], q[1]) } return r };
    if(detail){
      // 楔形石面有一条连通的眼缝。侧脸的碎片由金扣咬合，跟着上身倾斜。
      P(HP([-1,-137,-6,-151,-1,-161,12,-167,30,-164,41,-154,39,-143,32,-131,18,-128,5,-131]),G0.stD,2.3);
      P(HP([-4,-152,1,-160,13,-166,29,-163,38,-155,15,-155,6,-150]),G0.stL,0);
      P(HP([-3,-150,4,-155,13,-151,13,-136,5,-133]),G0.far,0);
      P(HP([8,-156,29,-159,40,-154,39,-148,33,-138,16,-139,12,-145]),'#151320',1.62);
      P(HP([9,-156,17,-164,29,-163,40,-154,32,-155,27,-150]),G0.st,1.23);
      P(HP([17,-163,29,-162,35,-157,22,-159,13,-157]),'#bbc2d5',0);
      P(HP([9,-158,26,-153,29,-149,21,-150,12,-153]),G0.farD,1.1);
      P(HP([13,-142,24,-139,32,-141,36,-139,32,-132,21,-129,14,-132]),G0.st,1.7);
      P(HP([16,-139,24,-137,33,-139,29,-134,21,-133]),G0.farD,0);
      Ln(HP([25,-137,28,-133,28,-130]),K,1.28);
      P(HP([3,-158,0,-166,6,-164,9,-170,13,-163,19,-162,12,-154,8,-149]),G0.gold,1.67);
      P(HP([4,-161,9,-165,11,-161,8,-156]),G0.vermD,1);
      P(HP([2,-151,8,-154,11,-150,9,-143,4,-141,1,-146]),G0.goldD,1.67);
      P(HP([3,-149,7,-152,9,-149,7,-145]),G0.gold,0);
      c.globalAlpha=cl01((.42+gl*.6)*eye);
      P(HP([15,-150,26,-146,36,-150,34,-144,27,-143,19,-144]),enr?'#ff7138':'#67dafa',0);
      P(HP([22,-147,28,-146,31,-147,27,-143]),'#fffceb',0);
      c.globalAlpha=1;
    }else{
    P(HP([4, -136, 2, -154, 13, -163, 30, -160, 37, -147, 32, -135]), G0.st, 0); P(HP([2, -154, 13, -163, 30, -160, 24, -152, 8, -150]), G0.stL, 0); P(HP([4, -136, 2, -154, 13, -163, 30, -160, 37, -147, 32, -135]), null, 2);
    if (detail) {
      P(HP([3.3,-153, 13,-150, 16,-140, 11,-136.7, 5,-137]), G0.stD, 0);
      P(HP([8,-150, 29.6,-159, 34,-151, 18,-148]), G0.st, 0);
      P(HP([14,-142, 36,-147, 31,-136, 20,-136.5]), G0.far, 0);
      P(HP([19,-141, 34,-141, 31.5,-136.5, 24,-136.5]), G0.st, 0);
      P(HP([12,-152, 36,-149.6, 35,-143, 17,-141.5, 13,-145]), '#15121a', 1.4);
      P(HP([11,-155, 28,-155, 33,-151.2, 12,-153]), G0.stL, 0);
      c.globalAlpha = cl01((.4 + gl * .6) * eye);
      P(HP([16,-149, 34,-147.5, 33,-145.1, 19,-144.7]), enr ? '#ff8a60' : '#b4ecff', 0);
      P(HP([24,-148.3, 29,-147.9, 28,-144.7, 25,-144.7]), '#f4fcff', 0);
      c.globalAlpha = 1;
    } else {
      P(HP([14, -151, 36, -150, 35, -143, 15, -143]), '#15121a', 1.4); const e0 = H(18, -147), e1 = H(33, -146.6); c.globalAlpha = cl01((.4 + gl * .6) * eye); Ln([e0[0], e0[1], e1[0], e1[1]], enr ? '#ff8a60' : '#b4ecff', 3); c.globalAlpha = 1;
    }
    P(HP([10, -160, 14, -168, 19, -161]), G0.gold, 1.4);
    }
    if (eye > .2) { const w = Wd(H(26, -147)); LIGHTS.push({ x: w[0], y: w[1], r: 20 * S, c: enr ? 'fire' : 'cyan', a: Math.min(1, gl * .5 * eye) }) } }
  /* 近的肩：一大块碎岩压在胳膊上，上面长着晶刺 */
  drawArm(AN, 0);
  { const q = shN, X = q[0], Y = q[1] - 6; P([X - 23, Y + 4, X - 19, Y - 13, X - 4, Y - 21, X + 15, Y - 17, X + 24, Y - 3, X + 19, Y + 12, X + 2, Y + 17, X - 15, Y + 14], G0.st, 0); P([X - 23, Y + 4, X - 19, Y - 13, X - 4, Y - 21, X + 15, Y - 17, X + 8, Y - 8, X - 10, Y - 4], G0.stL, 0); P([X + 24, Y - 3, X + 19, Y + 12, X + 2, Y + 17, X - 15, Y + 14, X - 4, Y + 8, X + 12, Y + 4], G0.stD, 0); P([X - 23, Y + 4, X - 19, Y - 13, X - 4, Y - 21, X + 15, Y - 17, X + 24, Y - 3, X + 19, Y + 12, X + 2, Y + 17, X - 15, Y + 14], null, 2.2);
    if (detail) {
      c.save(); c.translate(X,Y);
      P([-22,4, -10,-4, -5,7, -14,12], G0.far, 0);
      P([8,-8, 15,-15, 23,-3, 12,4], G0.far, 0);
      P([-14,13, -4,8, 12,4, 22,-2, 12,9, 2,15], G0.farD, 0);
      P([-14,-12, -4,-16, 9,-15, 1,-10, -10,-9], G0.far, 0);
      P([-16,-8, -10,-5, -7,1, -1,3, -6,3, -6,8, -11,-3], K, 0);
      P([-8,-3, 8,-8, 0,-3], G0.stL, 0);
      P([-26,0,-20,-13,-10,-17,4,-13,13,2,9,13,-7,18,-24,10],G0.far,2);
      P([-24,-1,-18,-12,-10,-15,5,-9,-8,-7],G0.stL,0);
      P([-22,2,-9,-7,2,-8,9,4,-5,12,-19,9],G0.st,0);
      P([-21,7,-16,5,-8,9,7,1,11,6,-5,16,-21,10],G0.goldD,1.54);
      Ln([-18,8,-7,12,4,7],G0.gold,2.1);
      P([-16,-3,-10,-10,-2,-6,4,1,-7,9,-16,4],G0.stD,1.61);
      P([-13,-2,-9,-7,1,1,-7,5],K,0);
      P([-10,1,-9,-5,-1,1,-7,3],CRL,0);
      c.restore();
    } else Ln([X - 10, Y - 4, X - 6, Y + 6], 'rgba(23,17,13,.65)', 1.2);
    cry(X - 9, Y - 15, X - 16 + sl * 22, Y - 42, 5.6); cry(X + 4, Y - 18, X + 6 + sl * 22, Y - 37, 4.6);
    const w = Wd([X - 6, Y - 30]); LIGHTS.push({ x: w[0], y: w[1], r: 30 * S, c: lightC, a: gl * .24 }) }
  /* 横扫、砸拳的那一道弧光 */
  if (sweep > 0) { const X = shN[0], Y = shN[1] + 6; c.globalAlpha = sweep * .75; c.beginPath(); c.arc(X, Y, 84, -1.25, .95); c.arc(X - 14, Y + 4, 66, .85, -1.1, true); c.closePath(); c.fillStyle = enr ? '#ffd0b0' : '#d8f4ff'; c.fill(); c.globalAlpha = 1 }
  /* 崩解：碎石往外蹦 */
  if (chips > 0) for (let i = 0; i < 5; i++) { const a = i * 1.3 + .4, d = 52 + chips * 34 + (i % 2) * 10, q = T(8 + Math.cos(a) * d, -100 - Math.abs(Math.sin(a)) * d * .7); P([q[0] - 4, q[1] + 1, q[0], q[1] - 4.4, q[0] + 4.6, q[1], q[0] + 1, q[1] + 4], i % 2 ? G0.stL : G0.st, 1.4) }
  if (enr && dead <= 0) { const w = Wd(T(10, -100)); LIGHTS.push({ x: w[0], y: w[1], r: 110 * S, c: 'red', a: .22 + Math.sin(t * 6) * .06 }) }
  c.restore();
  return { fistR: Wd(AN.h), fistL: Wd(AF.h), top: Wd(T(14, -165)) };
}
/* —— 小怪：星骸裂片（重画）。一块会爬的碎岩，背上顶着一簇晶刺，两只发光的小眼，螃蟹似的四条腿 —— */
function drawShard(c, x, y, o) {
  const detail = (typeof KH_DETAIL === 'undefined' || KH_DETAIL);
  const S = o.s || 1, t = o.t || 0, mv = o.mv || 0, ph = o.walk || 0, id = o.idx || 0, hop = Math.abs(Math.sin(ph * 1.4)) * 2.6 * mv + Math.sin(t * 3 + id) * 1, st = o.stun ? .35 : 1, K = GOL.K;
  c.save(); c.translate(x, y); c.scale(S, S); c.lineJoin = 'round'; c.lineCap = 'round';
  const pth = a => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]) };
  const P = (a, fill, lw) => { pth(a); c.closePath(); if (fill) { c.fillStyle = fill; c.fill() } if (lw !== 0) { c.strokeStyle = K; c.lineWidth = lw || 1.5; c.stroke() } };
  const by = -9 - hop;
  /* 腿：两节，尖脚，走起来前后划 */
  for (let i = 0; i < 4; i++) { const sx = i < 2 ? -1 : 1, k = i % 2, sw = Math.sin(ph * 1.4 + i * 1.7) * 2.6 * mv, kx = sx * (11 + k * 3.4), ky = by - 3 + k * 3.6, fx = sx * (14.5 + k * 5.4) + sw, fy = k ? 1 : -1.6;
    if (detail) {
      P([sx*6,by, kx,ky-1.6, kx+sx*2,ky, fx+sx,fy+1, fx-sx,fy, kx-sx,ky+1.8, sx*6,by+3], k ? GOL.st : GOL.stD, 1.5);
      if (k) P([sx*9,by+1, kx,ky-.8, kx+sx,ky, kx-sx,ky+1.2], GOL.stL, 0);
    } else { pth([sx * 6, by + 1.5, kx, ky, fx, fy]); c.strokeStyle = K; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = k ? '#565462' : '#413f4c'; c.lineWidth = 2.2; c.stroke() }
  }
  /* 晶簇 */
  const cry = (bx, tx, ty, w) => { const yy = by - 4, h = yy - (yy - ty) * .3;
    const edge = [bx - w, yy, bx - w * .8, h, tx, ty, bx + w * .8, h, bx + w, yy];
    P(edge, GOL.cr, 0);
    if (detail) {
      P([bx-w,yy, bx-w*.8,h, tx,ty, bx+w*.8,h, bx-w*.12,h-1.8, bx,yy], GOL.crM, 0);
      c.globalAlpha = st;
      P([bx-w*.8,h, tx,ty, bx-w*.12,h-1.8, bx,yy], GOL.crL, 0);
      c.globalAlpha = 1;
    } else {
      c.globalAlpha = st; P([bx - w, yy, bx - w * .8, h, tx, ty, bx, yy], GOL.crL, 0); c.globalAlpha = 1; P([bx + w * .8, h, tx, ty, bx + w, yy, bx + w * .3, yy], GOL.crM, 0);
    }
    P(edge, null, 1.4)
  };
  if(detail){
    cry(-6,-13,by-18,3.76);cry(6,13,by-17,3.46);cry(0,.6,by-26.55,5.1);
    if(o.mother){cry(-4,-6.4,by-24,2.6);cry(5,7.4,by-21,2.27)}
    for(const s of [-1,1]){
      c.save();c.translate(s*12,by);c.scale(s,1);c.rotate(-.08+Math.sin(t*4+id)*.071);
      P([-2,3,0,-3,5,-8,8,-7,11,-3,8,2,7,-2,4,1,4,5,2,7,-1,6],GOL.far,1.43);
      P([.27,-2,5,-7,8,-6,2,0],GOL.stL,0);
      P([1,.3,5,-2,2.2,4],o.mother?'#efba53':GOL.crM,0);c.restore()
    }
  }else{cry(-6, -9.4, by - 19, 3); cry(6.4, 10, by - 16, 2.8); cry(0, .6, by - 27, 3.8)}
  /* 身子：一块碎岩 */
  P([-11, by + 3, -9.4, by - 5, -3, by - 8, 5, by - 7.4, 11, by - 2.4, 10, by + 5, 3, by + 8, -6, by + 7.4], GOL.st, 0); P([-11, by + 3, -9.4, by - 5, -3, by - 8, 5, by - 7.4, 2, by - 2.6, -6, by - 1], GOL.stL, 0); P([11, by - 2.4, 10, by + 5, 3, by + 8, -6, by + 7.4, -2, by + 4, 6, by + 2], GOL.stD, 0);
  P([-11, by + 3, -9.4, by - 5, -3, by - 8, 5, by - 7.4, 11, by - 2.4, 10, by + 5, 3, by + 8, -6, by + 7.4], null, 1.6);
  /* 眼：两道发光的缝；晕了就暗下去 */
  if (detail) {
    c.translate(0,by);
    P([-10,3, -6,-1, -4,3, 2,5, -5,6.6], GOL.far, 0);
    P([5,-6.5, 10,-2, 9.3,4, 7,2, 2,-2.6], GOL.far, 0);
    P([-5,-5.5, -1,-5.8, 2,-4, -.5,-4.4, -2,-2], GOL.stD, 0);
    P([-10,-1,-7,-7,-1,-8.5,8,-6,11,-2,5,-2,0,1],GOL.st,1.22);
    P([-9,-2,-6,-6,0,-7,5,-5,-1,-5,-3,-3],GOL.stL,0);
    P([-3,-5,0,-9,3,-5,.2,-1],o.mother?'#ffc666':GOL.crM,1.11);
    P([-1,-5,.1,-7.5,1,-4.9,-.3,-4],GOL.crL,0);
    P([-7,-1.4, 0,0, 7,-1.4, 6,3, 2,4.4, 0,3.3, -2,4.4, -6,3], '#15121a', 0);
    c.globalAlpha = st;
    P([-5.6,.2, -1.7,1, -2.7,2.9, -5,2], '#c4f0ff', 0);
    P([5.6,.2, 1.7,1, 2.7,2.9, 5,2], '#c4f0ff', 0);
    c.globalAlpha = 1;
  } else {
    c.fillStyle = '#15121a'; c.beginPath(); c.ellipse(-3.6, by + 1.6, 2.5, 2, 0, 0, TAU); c.ellipse(3.8, by + 1.6, 2.5, 2, 0, 0, TAU); c.fill(); c.globalAlpha = st; c.fillStyle = '#c4f0ff'; c.beginPath(); c.ellipse(-3.6, by + 1.6, 1.5, 1.1, 0, 0, TAU); c.ellipse(3.8, by + 1.6, 1.5, 1.1, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  }
  c.restore();
  LIGHTS.push({ x, y: y + (by - 12) * S, r: 24 * S, c: 'cyan', a: .45 * st });
}

/* —— 四条腿的：荒原狼、刺鬃野猪、晶化野猪。和人一样是一副骨架按朝向转过去再投影 —— */
const BEAST = {
  wolf: { len: 14.5, sh: 21.5, hip: 19.5, w: 4.5, chest: 6.2, head: 4.5, snout: 8.5, leg: 2, tail: 14, ear: 5, neck: 5.5, fur: pal('#615d58', .56, 1.32), under: '#8d877c', eye: '#ffd060' },
  boar: { len: 16, sh: 19.5, hip: 17, w: 7.2, chest: 8.8, head: 6.4, snout: 7, leg: 2.5, tail: 5, ear: 3, fur: pal('#54402f', .56, 1.3), under: '#6e5946', eye: '#e06a48', tusk: 1, mane: '#2a2018' },
  cboar: { len: 16, sh: 19.5, hip: 17, w: 7.2, chest: 8.8, head: 6.4, snout: 7, leg: 2.5, tail: 5, ear: 3, fur: pal('#443f50', .56, 1.35), under: '#5a556a', eye: CYE, tusk: 1, mane: '#24222c', cry: 3 },
  bigboar: { len: 16.5, sh: 20.5, hip: 18, w: 7.8, chest: 9.6, head: 6.8, snout: 7, leg: 2.8, tail: 5, ear: 3, fur: pal('#3d3948', .56, 1.38), under: '#565166', eye: CYE, tusk: 2, mane: '#201e28', cry: 5 },
};
function drawBeast(c, x, y, kind, o) {
  const B = BEAST[kind], S = o.s || 1, a = o.a, ca = Math.cos(a), sa = Math.sin(a), t = o.t || 0, ph = (o.walk || 0) * 1.25, mv = o.mv || 0, act = o.act, at = o.at === undefined ? 9 : o.at, W = o.wind || 1.2;
  let lunge = 0, dip = 0, crouch = 0, rear = 0, shake = 0;
  if (act === 'atk' && at < .36) { lunge = Math.sin(at / .36 * PI) * 6; dip = -lunge * .2 }
  else if (act === 'charge') { if (at < W) { const e = Math.min(1, at / .35); crouch = e * 3.5; dip = e * 4; shake = Math.sin(t * 40) * .6 * e } else if (at < W + .3) lunge = 5 }
  else if (act === 'spin' || act === 'cast') { if (at < W) rear = Math.min(1, at / (W * .7)); else if (at < W + .25) { rear = 0; crouch = 3 * (1 - (at - W) / .25) } }
  else if (act === 'raise' && at < .6) { crouch = Math.sin(at / .6 * PI) * 4; dip = crouch }
  else if (act === 'stag' && at < 1.2) { shake = Math.sin(t * 30) * 1.2; dip = 3 }
  const bob = Math.sin(ph * 2) * .9 * mv + Math.sin(t * 2 + (o.idx || 0)) * .3 * (1 - mv) - crouch;
  const P = (f, r, u) => [x + shake + (f * ca - r * sa) * S, y + ((f * sa + r * ca) * KY - Math.max(0, u)) * S, f * sa + r * ca];
  const hipF = -B.len + lunge * .4, shF = B.len * .78 + lunge, hipU = B.hip + bob, shU = B.sh + bob + rear * 9, hdF = shF + B.head + 3 + lunge * .3, hdU = shU + (B.neck === undefined ? -1 : B.neck) - dip + rear * 5;
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .9 * S;
  const legs = [[shF - 1.5, 1, 0, shU], [shF - 1.5, -1, PI, shU], [hipF + 1.5, 1, PI, hipU], [hipF + 1.5, -1, 0, hipU]].map(([f, sd, p0, top], i) => {
    const p = ph + p0, front = i < 2, sw = Math.sin(p) * 6 * mv, lift = Math.max(0, Math.cos(p)) * 4.5 * mv + (front ? rear * 10 : 0), r = sd * B.w * .78;
    return { top: P(f, r, top - B.chest * .5), mid: P(f + sw * .4 + (front ? 1.2 : -3.6), r, (top - B.chest * .5) * .5 + lift * .6), foot: P(f + sw + (front ? rear * 3 : 0), r, lift), z: f * sa + r * ca };
  });
  const drawLeg = g => { limb(c, g.top[0], g.top[1], g.mid[0], g.mid[1], B.leg * 1.5 * S, B.leg * S, B.fur.d); limb(c, g.mid[0], g.mid[1], g.foot[0], g.foot[1], B.leg * S, B.leg * .8 * S, B.fur.d) };
  const hip = P(hipF, 0, hipU), mid = P((hipF + shF) / 2, 0, (hipU + shU) / 2 - .6), sh = P(shF, 0, shU), hd = P(hdF, 0, hdU), sn = P(hdF + B.snout, 0, hdU - 2.6 - dip * .3);
  const drawTail = () => { const sway = Math.sin(t * 3 + ph) * 2.5; if (B.tail > 8) { const t1 = P(hipF - B.tail * .55, sway * .5, hipU - 3 - mv * 2), t2 = P(hipF - B.tail, sway, hipU - 9 + mv * 4); limb(c, hip[0], hip[1], t1[0], t1[1], 2.2 * S, 2.6 * S, B.fur.b); limb(c, t1[0], t1[1], t2[0], t2[1], 2.6 * S, 1 * S, B.fur.b, B.fur.l) } else { const t1 = P(hipF - B.tail, sway, hipU + 3); seg(c, hip, t1, 1.6 * S, INK); seg(c, hip, t1, .9 * S, B.fur.b); c.strokeStyle = INK; c.lineWidth = .9 * S } };
  const drawBody = () => {
    limb(c, hip[0], hip[1], mid[0], mid[1], B.w * S, B.w * 1.05 * S, B.fur.b, B.fur.l); limb(c, mid[0], mid[1], sh[0], sh[1], B.w * 1.05 * S, B.chest * S, B.fur.b, B.fur.l);
    c.fillStyle = 'rgba(0,0,0,.24)'; c.beginPath(); c.ellipse(mid[0] + 1 * S, mid[1] + B.w * .55 * S, (Math.abs(ca) * B.len * .8 + 3) * S, B.w * .5 * S, 0, 0, TAU); c.fill();
    if (B.mane) { c.fillStyle = B.mane; for (let i = 0; i < 7; i++) { const k = i / 6, q = P(lerp(hipF + 3, shF + 2, k), 0, lerp(hipU, shU, k) + lerp(B.w, B.chest, k) - 1), h = (3 + k * 3.5 + Math.sin(i * 2.1) * .8) * S; c.beginPath(); c.moveTo(q[0] - 1.8 * S, q[1] + 1 * S); c.lineTo(q[0] - ca * 1.5 * S, q[1] - h); c.lineTo(q[0] + 1.8 * S, q[1] + 1 * S); c.closePath(); c.fill() } }
    if (B.cry) for (let i = 0; i < B.cry; i++) { const k = (i + .5) / B.cry, q = P(lerp(hipF + 2, shF, k), (i % 2 ? 1 : -1) * B.w * .3, lerp(hipU, shU, k) + lerp(B.w, B.chest, k) - 1.5), h = (8 + (i * 37 % 7)) * S, w = (2.4 + (i % 3) * .5) * S, dx = ((i * 13) % 5 - 2) * .7 * S; c.beginPath(); c.moveTo(q[0] - w, q[1]); c.lineTo(q[0] + dx, q[1] - h); c.lineTo(q[0] + w, q[1]); c.closePath(); c.fillStyle = '#4a3f8c'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(q[0] - w, q[1]); c.lineTo(q[0] + dx, q[1] - h); c.lineTo(q[0] - w * .1, q[1]); c.closePath(); c.fillStyle = '#8fd8ff'; c.fill(); if (i % 2 === 0) LIGHTS.push({ x: q[0], y: q[1] - h * .6, r: 15 * S, c: 'cyan', a: .5 }) }
  };
  const drawHead = () => {
    limb(c, sh[0], sh[1] - B.chest * .25 * S, hd[0], hd[1], B.chest * .78 * S, B.head * S, B.fur.b, B.fur.l); limb(c, hd[0], hd[1], sn[0], sn[1], B.head * .86 * S, B.head * (B.tusk ? .56 : .36) * S, B.fur.b, B.fur.l);
    c.beginPath(); c.arc(sn[0], sn[1], B.head * (B.tusk ? .34 : .22) * S, 0, TAU); c.fillStyle = '#16120f'; c.fill();
    for (const sd of [1, -1]) {
      const e0 = P(hdF - 1.5, sd * B.head * .62, hdU + B.head * .7), e1 = P(hdF - 3, sd * B.head * .9, hdU + B.head * .7 + B.ear); c.beginPath(); c.moveTo(e0[0] - 1.6 * S, e0[1] + 1 * S); c.lineTo(e1[0], e1[1]); c.lineTo(e0[0] + 1.6 * S, e0[1] + 1 * S); c.closePath(); c.fillStyle = B.fur.d; c.fill(); c.stroke();
      const ey = P(hdF + 2.4, sd * B.head * .6, hdU + 1.2); if (ey[2] - hd[2] > -B.head * .5 || Math.abs(ca) > .5) { c.fillStyle = B.eye; c.beginPath(); c.arc(ey[0], ey[1], 1.05 * S, 0, TAU); c.fill(); if (B.cry) LIGHTS.push({ x: ey[0], y: ey[1], r: 6 * S, c: 'cyan', a: .8 }) }
      if (B.tusk) { const k0 = P(hdF + B.snout * .6, sd * B.head * .5, hdU - 3.4), k1 = P(hdF + B.snout * .9, sd * B.head * .8, hdU + (B.tusk > 1 ? 3 : 1)); seg(c, k0, k1, 2 * S, INK); seg(c, k0, k1, 1.1 * S, B.cry ? '#bfeaff' : '#e8e0cc'); c.strokeStyle = INK; c.lineWidth = .9 * S }
    }
  };
  for (const g of legs) if (g.z < 0) drawLeg(g);
  if (sa >= -.15) { drawTail(); drawBody(); for (const g of legs) if (g.z >= 0) drawLeg(g); drawHead() } else { drawHead(); drawBody(); for (const g of legs) if (g.z >= 0) drawLeg(g); drawTail() }
}

/* —— 山海经的妖物和凶兽：画法在 28_dy.js（DY，从《山海荡妖录》搬来）。这里把妖物烤成四帧小图、对齐到脚底，加出手、挨打、倒下的样子；凶兽每帧现画 —— */
const DYS = {}, DYB = {}, DY_SS = 3, DY_W = 64, DY_H = 60, DY_K = 1.5;
function dyBox(cv, ss, W, H) { const w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 70) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } if (x1 < x0) return [-10, -10, 20, 20]; return [x0 / ss - W / 2, y0 / ss - H / 2, (x1 - x0) / ss, (y1 - y0) / ss] }
const khPins4={"xingxing":[-9.333333333333332,-16.666666666666664,21.333333333333332,29.333333333333332],"guanguan":[-12.666666666666668,-12,24,15.333333333333334],"chiru":[-15.333333333333332,-10,25.333333333333332,15.333333333333334],"lushu":[-19.333333333333336,-12,37.333333333333336,28],"xuangui":[-18.666666666666664,-10.666666666666668,38,20],"lei":[-18,-14.666666666666666,34,27.333333333333332],"xianyang":[-18,-16,35.333333333333336,29.333333333333332],"feiyi":[-12.666666666666668,-10,37.333333333333336,19.333333333333332],"haozhi":[-13.333333333333332,-16.666666666666664,31.333333333333332,28.666666666666668],"tulou":[-13.333333333333332,-16,33.333333333333336,29.333333333333332],"min":[-10,-12,21.333333333333332,15.333333333333334],"jiao":[-19.333333333333336,-15.333333333333334,39.333333333333336,29.333333333333332],"menghuai":[-12.666666666666668,-15.333333333333334,31.333333333333332,26.666666666666668],"ershu":[-17.333333333333336,-7.333333333333332,30,14.666666666666666],"zhujian":[-22,-19.333333333333336,39.333333333333336,32.666666666666664],"changshe":[-16,-8,44,12],"youyan":[-9.333333333333332,-16.666666666666664,21.333333333333332,29.333333333333332],"nafu":[-23.333333333333336,-20,44,34],"heluo":[-18,-10.666666666666668,28,22],"heluo_s":[-9.333333333333332,-6,15.333333333333334,9.333333333333334],"zhubie":[-15.333333333333332,-10,25.333333333333332,20.666666666666668],"zhuru":[-20.666666666666664,-12.666666666666668,39.333333333333336,25.333333333333332],"heyu":[-20,-15.333333333333334,39.333333333333336,28.666666666666668],"luoyu":[-12,-10,20,14.666666666666666],"qiuyu":[-26.666666666666668,-10.666666666666668,44.666666666666664,22],"zaochi":[-10,-19.333333333333336,20.666666666666668,32.666666666666664],"mafu":[-19.333333333333336,-15.333333333333334,36,28.666666666666668],"mingshe":[-12.666666666666668,-10,37.333333333333336,14],"fuzhu":[-13.333333333333332,-16,32.666666666666664,32.666666666666664],"jiaochong":[-10.666666666666668,-12,18.666666666666668,16],"juru":[-14,-12.666666666666668,28.666666666666668,20.666666666666668],"tiangou":[-18,-14.666666666666666,34,27.333333333333332],"shengyu":[-14,-12.666666666666668,26,17.333333333333332],"huan":[-20,-11.333333333333332,35.333333333333336,24],"jufu":[-9.333333333333332,-16.666666666666664,21.333333333333332,31.333333333333332],"qitu":[-14,-13.333333333333332,28,18.666666666666668],"aoye":[-20.666666666666664,-17.333333333333336,42,30.666666666666668],"huashe":[-28,-16,47.333333333333336,28.666666666666668],"jiegou":[-14,-12,26.666666666666668,15.333333333333334],"geyu":[-15.333333333333332,-10,25.333333333333332,18],"yu":[-8.666666666666668,-10.666666666666668,23.333333333333332,17.333333333333332],"suanyu":[-12,-10,36,19.333333333333332],"bingfeng":[-20,-12,39.333333333333336,24.666666666666668],"yiji":[-18.666666666666664,-12.666666666666668,38,25.333333333333332],"bibi":[-18,-14,34,23.333333333333332],"shangao":[-19.333333333333336,-15.333333333333334,38.666666666666664,28],"chishu":[-12,-12.666666666666668,24.666666666666668,22],"yonghe":[-9.333333333333332,-16.666666666666664,21.333333333333332,31.333333333333332],"xuanshe":[-14,-4,40,8],"xuanhu":[-19.333333333333336,-10.666666666666668,34.666666666666664,19.333333333333332],"qique":[-14,-15.333333333333334,29.333333333333332,26.666666666666668],"xuanbao":[-19.333333333333336,-14.666666666666666,36,27.333333333333332],"heju":[-18.666666666666664,-12.666666666666668,38,25.333333333333332],"xuanhuT":[-20.666666666666664,-15.333333333333334,38.666666666666664,28.666666666666668],"ranyi":[-15.333333333333332,-10,25.333333333333332,18.666666666666668],"xixi":[-12,-10,20,14],"tiaoyu":[-12.666666666666668,-12.666666666666668,28,22],"lingyu":[-15.333333333333332,-10,25.333333333333332,20.666666666666668],"shuima":[-21.333333333333336,-19.333333333333336,39.333333333333336,35.333333333333336],"longgui":[-18.666666666666664,-10.666666666666668,38,20],"gudiao":[-45,-36,84,58],"bifang":[-37,-42,64,58],"jiuweihu":[-71,-62,114,82],"zhuyan":[-29,-54,64,84],"taowu":[-57,-40,104,60],"qiongqiB":[-61,-60,106,78],"zhuhuai":[-63,-56,118,94],"jiuying":[-59,-70,116,86],"taotieB":[-53,-42,106,60],"fei":[-53,-48,98,70],"kui":[-39,-36,84,60],"kunpengB":[-57,-54,102,70],"gonggong":[-47,-52,66,80],"chiyou":[-35,-54,70,72],"hundunB":[-49,-36,96,72],"qinpi":[-45,-58,84,72],"gu":[-45,-58,92,70],"yayu":[-43,-42,114,68],"dashe":[-41,-20,108,36],"tuo":[-45,-10,106,40],"xiangliu":[-91,-64,174,102],"yong":[-33,-60,74,70],"lei2":[-47,-58,86,68],"zhurong":[-73,-72,148,124],"xiqu":[-65,-56,122,92],"longchi":[-41,-48,96,84],"jiufeng":[-61,-64,126,88],"daxie":[-71,-46,142,78],"kun":[-67,-44,134,80]};
const khSmallLast4=new Map();
function dySprite(id,variant) {
  const version=KH_BRUSH4&&variant&&DY.variant?DY.variant(variant):'';
  const name=version?id+':'+version:id;
  if (DYS[name]) {khSmallLast4.delete(name);khSmallLast4.set(name,1);return DYS[name]}
  if (khSmallLast4.size>=20) {const drop=khSmallLast4.keys().next().value;delete DYS[drop];khSmallLast4.delete(drop)}
  khSmallLast4.set(name,1);
  const f = [];
  for (let i = 0; i < 4; i++) { const cv = document.createElement('canvas'); cv.width = DY_W * DY_SS; cv.height = DY_H * DY_SS; const g = cv.getContext('2d'); g.translate(cv.width / 2, cv.height / 2); g.scale(DY_SS, DY_SS); DY.mon(g,id,i/4*(TAU/10)+.01,version); f.push(cv) }
  const fl = document.createElement('canvas'); fl.width = f[0].width; fl.height = f[0].height; { const g = fl.getContext('2d'); g.drawImage(f[0], 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,240,220,.7)'; g.fillRect(0, 0, fl.width, fl.height) }
  return DYS[name] = { f, fl, bb: KH_BRUSH4 && khPins4[id] || dyBox(f[0], DY_SS, DY_W, DY_H) };
}
/* o: { s, dir, t, walk, mv, act, at, hit, dead } */
function drawDy(c, x, y, id, o) {
  const S = dySprite(id,o.variant), k = (o.s || 1) * DY_K, bb = S.bb, dir = o.dir || 1, at = o.at === undefined ? 9 : o.at;
  const fr = o.hit ? S.fl : o.mv > .2 ? S.f[Math.floor((o.walk || 0) * 1.6) & 3] : S.f[Math.floor((o.t || 0) * 1.6 + id.length) & 1];
  let lunge = 0, tip = 0; if (o.act && o.act !== 'die' && o.act !== 'stag' && o.act !== 'cast' && at < .34) { const p = at / .34; lunge = Math.sin(p * PI) * 9; tip = Math.sin(p * PI) * .16 }
  if (o.act === 'cast' || o.act === 'raise') tip = -.1 + Math.sin((o.t || 0) * 18) * .03;      // 蓄力：身子往后压，微微发抖
  c.save(); c.translate(x + lunge * dir * k, y); c.scale(dir * k, k); if (o.dead > 0) { c.globalAlpha *= 1 - o.dead * .55; c.scale(1 + o.dead * .1, 1 - o.dead * .6) } c.rotate(tip);
  c.drawImage(fr, -DY_W / 2 - (bb[0] + bb[2] / 2), -DY_H / 2 - (bb[1] + bb[3]), DY_W, DY_H); c.restore();
}
function dyBossBox(id) {
  if(id && id.startsWith('nt_'))return ntArtBox(id);
  if(KH_BRUSH4&&khPins4[id])return khPins4[id];
  // 重绘试样固定旧锚点，保留镜像、动作支点和角色位置。
  if (typeof KH_DETAIL!=='undefined' && KH_DETAIL) {
    if (id==='chiyou') return DYB[id] || (DYB[id]=[-35,-54,70,72]);
    if (id==='zhuyan') return DYB[id] || (DYB[id]=[-29,-54,64,84]);
  }
  if (DYB[id]) return DYB[id]; const W = 190, H = 160, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.translate(W / 2, H / 2); DY.boss(g, id, 1.2); return DYB[id] = dyBox(cv, 1, W, H) }
function drawDyBoss(c, x, y, id, o) {
  if(id && id.startsWith('nt_'))return ntDrawMonster(c,x,y,id,o);
  const bb = dyBossBox(id), k = (o.s || 1) * DY_K, dir = o.dir || 1, at = o.at === undefined ? 9 : o.at; let lunge = 0, tip = 0;
  if (o.act && o.act !== 'die' && o.act !== 'stag' && o.act !== 'cast' && o.act !== 'raise' && at < .4) { const p = at / .4; lunge = Math.sin(p * PI) * 12; tip = Math.sin(p * PI) * .1 }
  if (o.act === 'cast' || o.act === 'raise' || o.act === 'charge') tip = -.07 + Math.sin((o.t || 0) * 16) * .025;
  c.save(); c.translate(x + lunge * dir * k, y); c.scale(dir * k, k); if (o.dead > 0) { c.globalAlpha *= 1 - o.dead * .5; c.scale(1 + o.dead * .08, 1 - o.dead * .5) } c.rotate(tip);
  c.translate(-(bb[0] + bb[2] / 2), -(bb[1] + bb[3])); if (typeof KH_DETAIL!=='undefined' && KH_DETAIL && (o.mv>.2 || o.dead || o.act==='cast' || o.act==='raise' || o.act==='stag' || o.act==='charge')) {
    const st=o.dead?'dead':o.act==='stag'?'stun':o.act==='charge'?'charge':o.act==='cast'||o.act==='raise'?'cast':'run';
    DY.boss(c,id,o.t||0,Object.assign({brood:o.actor?.def?.brood||o.variant==='t_tuozi',royal:o.royal,flinch:o.hit?1:0,st},o.bs||{},o.mv>.2?{move:true}:null));
  } else DY.boss(c, id, o.t || 0, Object.assign({brood:o.actor?.def?.brood||o.variant==='t_tuozi',royal:o.royal,flinch:o.hit?1:0},o.bs)); c.restore();      /* o.bs：攻击动作要的状态（俯冲、落地、张嘴……各凶兽的画法里认的 st，见 41_anim.js） */
}

// 只给画像和图鉴留边。战斗位置仍取原有脚点。
const khFrame4={"heju":[40,31],"shangao":[43,30],"bingfeng":[42,32],"juru":[31,23],"zhuru":[43,30],"huashe":[48,30],"zaochi":[30,39],"mingshe":[47,20],"xingxing":[36,33],"suanyu":[49,26],"bibi":[36,27],"yonghe":[36,33],"shengyu":[30,21],"qitu":[31,23],"shuima":[46,38],"xuangui":[40,24],"heluo":[32,28],"ranyi":[31,21],"tiaoyu":[32,25],"chiru":[30,21],"luoyu":[24,16],"guanguan":[26,19],"geyu":[30,25],"jiegou":[30,19],"fuzhu":[34,40],"lushu":[44,34],"xianyang":[43,32],"lei":[39,32],"zhujian":[46,38],"youyan":[36,34],"jufu":[38,33],"zhubie":[36,22],"heluo_s":[20,11],"lingyu":[32,23],"changshe":[54,18],"feiyi":[50,26],"xuanshe":[50,21],"yu":[26,21],"aoye":[50,37],"longgui":[41,28],"ershu":[31,18],"xuanhu":[37,23],"min":[26,19],"xixi":[24,16],"huan":[39,28],"yiji":[40,31],"chishu":[28,25],"jiaochong":[22,20],"qique":[32,30],"xuanbao":[41,32],"xuanhuT":[44,33],"haozhi":[36,31],"tulou":[37,36],"jiao":[44,34],"menghuai":[38,30],"nafu":[50,38],"heyu":[44,32],"qiuyu":[45,23],"mafu":[41,33],"gudiao":[94,77],"bifang":[94,59],"jiuweihu":[112,81],"taowu":[118,67],"qiongqiB":[126,93],"zhuhuai":[138,93],"jiuying":[122,88],"taotieB":[118,62],"fei":[104,74],"kui":[96,71],"kunpengB":[112,86],"gonggong":[90,82],"hundunB":[92,77],"qinpi":[95,77],"gu":[95,75],"yayu":[129,75],"dashe":[115,45],"tuo":[113,51],"xiangliu":[181,113],"yong":[77,69],"lei2":[93,73],"zhurong":[147,129],"xiqu":[121,95],"longchi":[103,89],"jiufeng":[133,99],"daxie":[137,85],"kun":[145,81],"zhuyan":[120,92],"chiyou":[88,80]};

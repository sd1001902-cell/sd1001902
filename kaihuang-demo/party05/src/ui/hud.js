/* ================= 战斗界面：血条、技能盘、摇杆、小地图、任务（都画在画布上） ================= */
const FONT = '"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif', FONTN = '"Avenir Next Condensed","DIN Condensed","Arial Narrow","PingFang SC",system-ui,sans-serif', FONTS = '"Songti SC","STSong","Noto Serif SC","Source Han Serif SC",serif';
// 右下角双弧，三枚近手键、三枚外圈键，流派爆发在弧顶。技能配置页沿用同一坐标。
const SK_WHEEL = [[0,0,32], [-76,5,25], [-58,-57,25], [3,-79,25], [-137,-33,23], [-111,-94,24], [-52,-131,24]];
const SK_BOON = { x:4, y:-143, r:22 }, SK_GROW = 1.35;      // 技能盘最多按手机的几倍画
const HUD = { btn: [], frames: [], menu: null, cyc: null, pot: null, ctx: null, map: null, down: Array(SK_SLOTS+1).fill(0), shake: null, ctxOn: null, track: [], mark: null, xp: null }, SAFE = { l: 0, r: 0, b:0 };
const JOY = { on: false, id: -1, ox: 0, oy: 0, kx: 0, ky: 0, at: 0, tap: null }, JR = 34, JDEAD = 7;
// 摇杆只认左下角这一块：往左往下一直到屏幕边，往右往上只到圈外一小段，右上那个角是圆的。
// 按在这块里，摇杆就出现在手指底下，推起来以后手指可以出去。别处点的是怪、人和路，不会变成走路
function khJoyZone(p) { const j = HUD.joy; return Math.hypot(Math.max(0, p.x - j.x), Math.max(0, j.y - p.y)) <= j.r + HUD.joyPad }
function hudCtxLayout(w) {
  const b = HUD.ctx, lo = HUD.joy.x + HUD.joy.r + 12, hi = khQuickUse.isOpen()?khQuickUse.layout().edit.x-10:HUD.btn[4].x-HUD.btn[4].r-14;
  b.w = Math.min(hi - lo, Math.max(144, w + 32));
  b.x = Math.max(lo, Math.min(hi - b.w, (LW - b.w) / 2));
}
function khTownField(g){return g?.pine?.zone==='bell'||g?.pine?.zone==='sun'}
// 有场景的两座主城和已暂离场景的城市服务都允许安全事务，野外、副本和城内战斗不允许。
function khTownBusy(g){
  return !!g&&(!khTownField(g)||!g.player?.alive||g.player.combat||!!g.pine.fight?.info?.().battle)
}
function hudLayout() {
  khPilotHudDrop();
  // 平板上画面放大一倍多，技能盘照样放大拇指就够不着。整个盘朝右下角收，最多比手机大三成半
  const R = LW - SAFE.r, floor = LH - Math.max(0, (SAFE.b||0) - 7), s = Math.min(1, SK_GROW * LH / CSSH || 1);
  const mx = R - 45 * s, my = floor - 59 * s, at = (dx, dy, r) => ({ x: mx + dx * s, y: my + dy * s, r: r * s });
  HUD.btn = SK_WHEEL.map(q => at(...q));
  HUD.cyc = at(-132, 24, 19);
  HUD.pot = at(-183, 8, 19);
  HUD.buff = at(SK_BOON.x, SK_BOON.y, SK_BOON.r);
  HUD.menu = { x:R - 22, y:22, r:16 };
  HUD.wear = { x:R - 22, y:57, r:14 };
  HUD.map = { x:R - 138, y:6, w:96, h:74 };
  HUD.joy = { x: SAFE.l + 97, y:LH - 92, r:46 };
  HUD.mount = { x: SAFE.l + 26, y: LH - 90, r: 18 };
  HUD.joyPad = 64 * s;      // 圈外往右往上再宽一指半，平板上跟技能盘一起收，不跟着画面放大
  // 血条、状态、读条和开怪键共享中间的可用空间，避让两侧触控区和底部手势条。
  const lo = HUD.joy.x + HUD.joy.r + 12, hi = HUD.pot.x - HUD.pot.r - 12;
  // 核心增益那一条和血条一样宽，三格要排得开。居中放得下就到 240，放不下照旧 216
  const w = Math.min(Math.max(216, Math.min(240, LW - 2 * lo, 2 * hi - LW)), hi - lo), x = Math.max(lo, Math.min(hi - w, (LW - w) / 2));
  HUD.vitals = { x, y:floor - 46, w };
  // 操作按钮下沿另有 6px 可点，留出核心格和小图标的触控范围。提示增减时按钮不跳动。
  HUD.ctx = { x:0, y:floor - 141, w:144, h:30 };
  if(khTownField(G)){
    HUD.joy.y=LH-137-(SAFE.b||0);HUD.mount.y=HUD.joy.y;
    HUD.ctx.y=LH-100-(SAFE.b||0)
  }
  const bh = Math.min(LH - 76, (LW - 40) * ZONE.h / ZONE.w), bw = bh * ZONE.w / ZONE.h;
  HUD.bigMap = { x: LW / 2 - bw / 2, y: LH / 2 - bh / 2, w: bw, h: bh };
  hudCtxLayout(0);
  HUD.frames = [];
  const g = typeof G !== 'undefined' && G, n = g && g.party ? g.party.length : 1;
  if (n>5) raidFrameLayout();
  else for (let i=0;i<5;i++) HUD.frames.push({x:SAFE.l+8,y:8+i*(g?.kind==='dungeon'?28:33),w:g?.kind==='dungeon'?111:132,h:g?.kind==='dungeon'?24:29});
  const f = HUD.frames[Math.min(n,10)-1] || HUD.frames[0], dg = g && g.kind === 'dungeon';
  // 五人队伍：统计和战斗模式合成一条，左右跟队伍栏对齐。团队栏有两列宽，照旧分两块。
  HUD.dock = dg && n<6 ? { x:f.x, w:f.w, cut:47 } : null;
  HUD.basic = { x: HUD.dock?f.x+47:SAFE.l+(dg?102:8), y:g?.kind==='bg'?127:f.y+f.h+6, w:dg?64:88, h:g?.ridge||g?.ql||g?.pine?34:28 };
  // 居中排在统计与战斗模式下方，左边让出聊天气泡，右边让出统计浮窗。
  HUD.retreat = HUD.dock ? { x:f.x+f.w-78, y:HUD.basic.y+33, w:78, h:28 } : { x:SAFE.l+48, y:HUD.basic.y+35, w:78, h:31 };
}
function khRetreatChip(c,box=HUD.retreat,label='放弃') {
  const {x,y,w,h}=box;
  c.save();
  rr(c,x+.5,y+.5,w-1,h-1,6);
  c.fillStyle='rgba(53,28,24,.94)';c.fill();
  c.lineWidth=1;c.strokeStyle='#bb8061';c.stroke();
  // 折旗
  const fy=y+(h-15)/2;
  c.fillStyle='#edb090';
  c.fillRect(x+15,fy,1.5,16);
  c.beginPath();c.moveTo(x+16,fy);c.lineTo(x+29,fy);c.lineTo(x+25,fy+4.5);
  c.lineTo(x+29,fy+9);c.lineTo(x+16,fy+9);c.fill();
  txt(c,label,(x+w+22+x)/2,y+h/2+4.5,'600 13px '+FONT,'#ffcfaa','center',2);
  c.restore();
}
// 金色双翼表示可用，流派色外弧与秒数表示生效，灰色遮罩表示冷却。
// 和触控、技能页共用坐标。倒计时跟随战斗时钟，切后台与暂停不会偷走时长。
function khBurstDial(c,g,t,ink=txt,side=0) {
  const p=g.player, id=p.sk[SK_SLOTS], sk=SK[id];
  if(!sk?.burst)return;
  const left=khBurstLeft(g), cd=p.cds[id]||0, active=left>0;
  const ready=!active && cd<=0 && p.alive && !(p.stun>0 || p.swal>0 || p.dash || p.kb);
  const b=HUD.buff, x=b.x, y=b.y, r=b.r*(HUD.down[SK_SLOTS] && t-HUD.down[SK_SLOTS]<.13 ? .9 : 1);
  const gold='#ffda85', col=active?sk.col:ready?gold:'#776955';
  c.save();
  c.beginPath();c.arc(x,y,r+3,0,TAU);c.fillStyle=side?'rgba(13,10,8,.12)':'rgba(13,10,8,.9)';c.fill();
  c.strokeStyle=col;c.lineWidth=1.25;c.stroke();
  drawIcon(c,sk.ic,x+side*r*.52,y-(side?r*.42:0),r/(side?27:13.4),active||ready?sk.col:'#6a645a');
  if(active || cd>0){
    const frac=Math.min(1,active?left/khOrFold(g,p,'dur',sk.dur,id):cd/(khOrFold(g,p,'cd',sk.cd,id)||1));      // 橙装会改爆发的时长和冷却
    c.beginPath();c.moveTo(x,y);c.arc(x,y,r,-PI/2,-PI/2+TAU*(active?1:frac));c.closePath();
    c.fillStyle=side?'rgba(5,6,8,.1)':active?'rgba(19,10,6,.50)':'rgba(5,6,8,.68)';c.fill();
    c.lineWidth=3;c.lineCap='round';c.strokeStyle=active?sk.col:'#b9ada0';
    c.beginPath();c.arc(x,y,r+.5,-PI/2,-PI/2+TAU*frac);c.stroke();
    ink(c,Math.ceil(active?left:cd)+'',x+side*r*.62,y+(side?5:2),(side?'700 13px ':'700 16px ')+FONTN,active?'#ffecb4':'#e5e2dd','center',3);
  }
  if(ready||active){
    c.strokeStyle=col;c.fillStyle=gold;c.lineWidth=1.6;
    for(const side of [-1,1]){
      const k=x+side*(r+3);
      c.beginPath();c.moveTo(k-side*2,y-10);c.lineTo(k+side*4,y-5);
      c.lineTo(k+side*1,y+6);c.lineTo(k-side*2,y+10);c.stroke();
    }
    c.globalAlpha=active ? .95 : .68+.25*Math.sin(t*3);
    const h=y-r-3;
    c.beginPath();c.moveTo(x,h-4);c.lineTo(x+4,h);c.lineTo(x,h+4);c.lineTo(x-4,h);c.fill();
    c.globalAlpha=1;
  }
  ink(c,active?'生效中':cd>0?'冷却':sk.n,x,y+r*.72,'700 10px '+FONT,active?gold:ready?'#fff2ce':'#d3c9b9','center',3);
  // 忘川骨笛触发：键上飘出这一下减了几秒冷却，或者大招多撑了几秒
  const f=HUD.flute,age=f?t-f.t:9;
  if(age>=0&&age<.9&&id==='wl_frenzy'){
    const k=age/.9;c.globalAlpha=k<.6?1:(1-k)/.4;
    ink(c,f.s,x,y-r*(.52+.62*Math.min(1,k*1.8)),'800 '+(age<.12?18:15.5)+'px '+FONT,f.s[0]==='+'?'#ffd97a':'#e2ccff','center',3.6)
  }
  c.restore();
}
// 队伍栏下面那一条的左半格或右半格。两半同一种底和边，只在中间留一道缝。
function khDockHalf(c,x,y,w,h,right,tint){
  const r=6;
  c.beginPath();
  if(right){c.moveTo(x,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x,y+h)}
  else{c.moveTo(x+w,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.lineTo(x+w,y)}
  c.fillStyle='rgba(20,18,16,.9)';c.fill();
  if(tint){c.fillStyle=tint;c.fill()}
  c.lineWidth=1;c.strokeStyle='#6f6148';c.stroke();
  if(right){c.fillStyle='rgba(231,210,160,.28)';c.fillRect(x-.5,y+6,1,h-12)}
}
// 一次点击切换下一个模式。下沿标记可选数量，团本只绘制两段。
function khBasicChip(c,g) {
  const b=HUD.basic,mode=khMode(g),count=g.raid?2:3;
  const missing=mode===1 && !g.player.sk.includes(khBasicId(g.player));
  const col=missing?'#ffb698':mode===2?'#ffda89':mode===1?'#a1e6c9':'#ebdcc0';
  const x=b.x+b.w/2, y=b.y+b.h/2-2.2, label=KH_MODES[mode];
  if(HUD.dock)khDockHalf(c,b.x,b.y+.5,b.w-.5,b.h-1,true,mode===2?'rgba(150,98,24,.34)':mode===1?'rgba(38,112,88,.3)':'');
  else{
  rr(c,b.x+.5,b.y+.5,b.w-1,b.h-1,6);
  c.fillStyle=mode===2?'rgba(61,40,14,.94)':mode===1?'rgba(15,39,33,.93)':'rgba(23,20,16,.91)';c.fill();
  c.lineWidth=1;c.strokeStyle=mode===2?'#d8ad62':mode===1?'#568e79':'#887755';c.stroke();
  }
  const iconX=x-label.length*5.45-3;
  if(missing)txt(c,'!',iconX,y+4,'bold 12px '+FONT,col,'center');
  else drawUiIcon(c,'auto',iconX,y,.49,col);
  txt(c,label,x+6,y+3.7,'600 10.8px '+FONT,col,'center');
  for(let i=0;i<count;i++){
    c.fillStyle=i===mode?col:'rgba(231,221,188,.25)';
    rr(c,x+(i-(count-1)/2)*12-4.5,b.y+b.h-7,9,2.3,1);c.fill();
  }
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath() }
function txt(c, s, x, y, font, col, al, ol) { c.font = font; c.textAlign = al || 'left'; if (ol) { c.lineWidth = ol; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(s, x, y) } c.fillStyle = col; c.fillText(s, x, y) }
/* 技能图标：画成一张张圆牌（画法在 33_icon.js 的 ICO.skill）。调用方式没变：drawIcon(c, 代号, x, y, 大小, 颜色)。
   颜色传那几种灰（ICON_DIM）就是灰着画；只有「菜单」「换目标」两个界面记号还是线条。 */
function drawIcon(c, ic, x, y, s, col) {
  if ((ic === 'menu' || ic === 'target') && ICO.hasUi('h_' + ic)) { drawUiTile(c, 'h_' + ic, x, y, s * 1.4, col); return }      /* 「菜单」「换目标」也画成图（33_icon.js 的 UIP） */
  if (ic !== 'menu' && ic !== 'target') { drawSkillTile(c, ic, x, y, s, col); return }
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
  const L = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke() };
  if (ic === 'menu') { c.lineWidth = 2.4; L(-8, -6, 8, -6); L(-8, 0, 8, 0); L(-8, 6, 8, 6) }
  else { c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.stroke(); L(0, -10, 0, -3); L(0, 3, 0, 10); L(-10, 0, -3, 0); L(3, 0, 10, 0) }
  c.restore();
}
const ROLE_COL = { tank: '#6f8fb8', heal: '#d8c070', dps: '#b85a48' };
/* @include economy/resource-map.js */
/* 地图：小的常驻右上角，点一下放大（HUD.mapBig），大的上面写地名、标精英和任务 */
function drawMap(c, G, m, big, t) {
  if (G.kind === 'bg') return drawBgMap(c, G, m, big, t);      /* 战场的地图（66_bg.js） */
  const P = G.player, Z = ZONE, kx = m.w / Z.w, ky = m.h / Z.h, mp = (x, y) => [m.x + (x + Z.w / 2) * kx, m.y + (y + Z.h / 2) * ky], k = big ? 1.7 : 1;
  if (big) { c.fillStyle = 'rgba(6,5,4,.55)'; c.fillRect(0, 0, LW, LH) }
  rr(c, m.x - 2, m.y - 2, m.w + 4, m.h + 4, 4); c.fillStyle = 'rgba(14,13,12,.94)'; c.fill(); c.strokeStyle = big ? '#b89a5a' : '#5a4f3c'; c.lineWidth = big ? 1.6 : 1; c.stroke();
  c.fillStyle = '#25231f'; c.fillRect(m.x, m.y, m.w, m.h); c.globalAlpha = big ? 1 : .9; c.drawImage(SCENE.tint, m.x, m.y, m.w, m.h); c.globalAlpha = 1;
  if (G.pine && !big) khResourceMap.mini(G,c,m,m.h,m.x,m.y,kx,ky);
  if (khTownField(G) && !big && khMiniOn('place')) {
    c.save();c.lineWidth=1.1;c.fillStyle='#ffce6a';c.strokeStyle='#422d1a';
    for (const p of Capital.locals(G.pine.zone)) {
      c.beginPath();c.arc(m.x+p.x*G.pine.K*kx,m.y+p.y*G.pine.KY*ky,2.3,0,TAU);c.fill();c.stroke()
    }
    c.restore()
  }
  if (big) {
    for (const a of Z.areas) { const [x, y] = mp(a.x, a.y); c.strokeStyle = 'rgba(232,216,172,.22)'; c.lineWidth = 1; c.setLineDash([4, 5]); c.beginPath(); c.ellipse(x, y, a.r * kx, a.r * ky, 0, 0, TAU); c.stroke(); c.setLineDash([]); txt(c, a.n, x, y - 2, '600 11px ' + FONTS, 'rgba(240,228,196,.92)', 'center', 2.6); txt(c, a.lv[0] + '–' + a.lv[1] + ' 级', x, y + 11, '9.5px ' + FONTN, 'rgba(200,190,168,.85)', 'center', 2.4) }
    for (const e of Z.elites) { const [x, y] = mp(e.x, e.y); c.fillStyle = '#d86a58'; c.strokeStyle = '#000'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 5, y); c.lineTo(x, y + 6); c.lineTo(x - 5, y); c.closePath(); c.fill(); c.stroke(); txt(c, '精英 ' + MOB[e.mob].n.split(' · ').pop(), x, y + 17, '9.5px ' + FONT, '#f0b0a0', 'center', 2.4) }
    for (const f of ['seal', 'star']) if (f !== CH.fac) { const [x, y] = mp(Z.camp[f][0], Z.camp[f][1]); txt(c, '对面的营地', x, y + 4, '9.5px ' + FONT, 'rgba(200,190,168,.6)', 'center', 2.4) }
  }
  if (khMiniOn('place')) { const [x, y] = mp(G.camp[0], G.camp[1]); c.fillStyle = '#e8d8ac'; c.beginPath(); c.moveTo(x - 4 * k, y + 3 * k); c.lineTo(x, y - 4 * k); c.lineTo(x + 4 * k, y + 3 * k); c.closePath(); c.fill(); if (big) txt(c, '营地', x, y + 17, '600 10.5px ' + FONT, '#f0e4c4', 'center', 2.6) }
  if (Z.gate && khMiniOn('place')) { const [x, y] = mp(Z.gate[0], Z.gate[1]); c.fillStyle = '#8fe2ff'; c.fillRect(x - 2.5 * k, y - 2.5 * k, 5 * k, 5 * k); if (big) txt(c, Z.gateN || '副本', x, y + 17, '600 11px ' + FONT, '#bfeeff', x>m.x+m.w-80?'right':x<m.x+80?'left':'center', 2.6) }
  if (big && Z.spotN) for (const id in Z.spotN) { const [x, y] = mp(Z.spots[id][0], Z.spots[id][1]); c.fillStyle = '#9fe0c8'; c.fillRect(x - 3, y - 3, 6, 6); txt(c, Z.spotN[id], x, y + 17, '600 11px ' + FONT, '#c8f0e0', x>m.x+m.w-80?'right':x<m.x+80?'left':'center', 2.6) }
  if (HUD.mark && khMiniOn('quest')) { const [x, y] = mp(HUD.mark[0], HUD.mark[1]), pu = .5 + .5 * Math.sin(t * 5), tag = KhPosts.badge(); if (tag) KhPosts.pin(c, x, y - 5 * k, tag, 16 * k); else { c.strokeStyle = 'rgba(255,215,102,' + (.5 + pu * .5) + ')'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, (4 + pu * 2.5) * k, 0, TAU); c.stroke(); c.fillStyle = '#ffd766'; c.beginPath(); c.arc(x, y, 2 * k, 0, TAU); c.fill() } if (big) txt(c, '任务', x, y - 10, '600 10.5px ' + FONT, '#ffd766', 'center', 2.6) }
  if (khMiniOn('me')) { const [x, y] = mp(P.x, P.y), a = Math.atan2(Math.sin(P.face) * KY, Math.cos(P.face)); c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 1; c.beginPath(); c.moveTo(5, 0); c.lineTo(-3.5, 3.5); c.lineTo(-1.5, 0); c.lineTo(-3.5, -3.5); c.closePath(); c.fill(); c.stroke(); c.restore(); if (big) txt(c, '你', x, y - 10, '600 10.5px ' + FONT, '#fff', 'center', 2.6) }
  if (big) { txt(c, Z.n, m.x + 12, m.y + 20, '700 15px ' + FONTS, '#f0e4c4', 'left', 3); txt(c, '点一下收起', m.x + m.w - 10, m.y + m.h - 9, '10px ' + FONT, 'rgba(232,216,172,.7)', 'right', 2.4) }
  else txt(c, Z.n, m.x + m.w / 2, m.y + m.h - 4, '9.5px ' + FONTS, 'rgba(232,216,172,.8)', 'center', 2.4);
}
// 显示当前技能实际生效的变体，沿用原来的槽位、冷却和输入。
function khBarName(id,sk,f={},target){
  if(id==='pl_blade'&&khHammerPhase(target))return '天罚之锤';
  if((id==='w_taunt'||id==='pl_taunt')&&khBindArmed(G))return KH_BIND_NAME[G.player.cls];
  if(id==='w_taunt'&&f.t_throwtaunt)return '回旋盾';
  if(id==='w_cleave'&&f.t_sweep)return '横岳';
  if(id==='p_bloom'&&f.t_grove)return '灵木';
  if(id==='r_cut'&&f.t_windblade)return '风刃';
  if(id==='m_ring'&&f.t_firering)return '炎环';
  if(id==='m_bolt'&&f.t_frostbolt)return '寒弹';
  if(id==='m_counter'&&f.t_thunderlock)return '雷锁';
  if(id==='p_prayer')return f.t_hexflame?'咒焰':f.t_prayershield?'众护':sk.n;
  if(id==='p_ward'&&f.t_sprout)return '春芽';
  if(id==='pl_ground'&&f.t_holyspring)return '圣泉';
  return sk.n
}
// 名字变了的技能，图标和颜色跟着换。没变就用原来的。
function khBarArt(id,sk,f={},target){
  if(id==='pl_blade'&&khHammerPhase(target))return {ic:'sunhammer',col:'#ff9e43'};
  if(id==='m_bolt'&&f.t_frostbolt)return {ic:'frostbolt',col:'#8fd0f0'};
  if(id==='m_ring'&&f.t_firering)return {ic:'firering',col:'#f08a3c'};
  if(id==='p_bloom'&&f.t_grove)return {ic:'grove',col:'#98dfad'};
  if(id==='p_prayer'&&f.t_hexflame)return {ic:'hexflame',col:'#dd83ff'};
  if(id==='p_prayer'&&f.t_prayershield)return {ic:'prayershield',col:'#8fdffa'};
  if(id==='p_ward'&&f.t_sprout)return {ic:'sprout',col:'#9ddb88'};
  if(id==='pl_ground'&&f.t_holyspring)return {ic:'holyspring',col:'#91f4f5'};
  if(id==='r_cut'&&f.t_windblade)return {ic:'windblade',col:'#c3e6ff'};
  if(id==='m_counter'&&f.t_thunderlock)return {ic:'thunderlock',col:'#c6a3ff'};
  if((id==='w_taunt'||id==='pl_taunt')&&khBindArmed(G))return G.player.cls==='paladin'?{ic:'pl_bind',col:'#ffd873'}:{ic:'w_bind',col:'#f0b36a'};
  if(id==='w_taunt'&&f.t_throwtaunt)return {ic:'tx_w19',col:'#edac64'};
  if(id==='w_cleave'&&f.t_sweep)return {ic:'tx_w29',col:'#ff9847'};
  return sk
}
function khSkAttr(id,f){
  const a=khBarArt(id,SK[id],f);
  return 'data-sk="'+id+'"'+(a===SK[id]?'':' data-art="'+a.ic+'" data-tone="'+a.col+'"')
}
// 斩杀沿用裂锋的按键。猝死的金弧按战斗时间递减，公共冷却期间也能看到免费窗口。
// 处决键左上方五格是实际可花的连击点。避开右上飞刃刻印，能否出手仍由亮键指示。
function khComboDial(c,x,y,r,points){
  const step=.385, radius=r+1, width=Math.max(3.6,r*.15);
  c.save();c.lineCap='butt';
  for(let i=0;i<5;i++){
    const start=-3.08+i*step;
    c.beginPath();c.arc(x,y,radius,start,start+step-.038);
    c.strokeStyle='#191319';c.lineWidth=width+2.6;c.stroke();
    c.beginPath();c.arc(x,y,radius,start+.021,start+step-.059);
    c.strokeStyle=i<points?(points>=5?'#fff3a6':'#ffc05b'):'#655859';
    c.lineWidth=width;c.stroke();
  }
  c.restore()
}
function khExecuteRing(c,x,y,r,ready,left,t,bonus){
  if(!ready)return;
  c.beginPath();c.arc(x,y,r+1,0,TAU);c.lineWidth=2.5;
  c.strokeStyle='rgba(255,54,64,'+(.8+.2*Math.sin(t*7))+')';c.stroke();
  if(bonus>0)txt(c,'+'+bonus+'%',x,left>0?y+3:y-r+10,'700 10px '+FONTN,'#ffdf93','center',3);
  if(!(left>0))return;
  c.beginPath();c.arc(x,y,r+2,-PI/2,TAU*Math.min(1,left/8)-PI/2);
  c.strokeStyle='#ffdc7c';c.lineWidth=2;c.stroke();
  rr(c,x-16,y-r-2,32,13,4);c.fillStyle='#791127';c.fill();
  txt(c,'免费 '+Math.ceil(left-1e-7),x,y-r+8,'700 10px '+FONT,'#fff2c5','center',2);
}
// 同一场战斗共用计时，三祝换目标、转阶段和暂停都不重新起算。
function khHeroRageHud(c,clock,t,right,y) {
  const left=clock.limit+(clock.held||0)-((clock.holdAt??t)-clock.start);
  const sec=Math.max(0,Math.ceil(left+(clock.active?KH_HEROIC.grace:0)-1e-6));
  const urgent=clock.active||sec<=30;
  const label=clock.holdAt!=null?'追逐暂停':clock.active?'灭团 '+sec+' 秒':'狂暴 '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  // 带安全区的窄屏将倒计时收进首领血条，给右侧百分比留空。
  const inside=right+78>HUD.map.x, x=inside?right-114:right+7;
  rr(c,x,y+(inside?0:-1),68,inside?18:20,4);
  c.fillStyle=clock.active?'#982617':urgent?'#511b14':'rgba(24,18,12,.90)';c.fill();
  c.strokeStyle=urgent?'#ff7959':'#937245';c.lineWidth=1;c.stroke();
  txt(c,label,x+34,y+13.5,'700 12px '+FONTN,clock.active?'#fff7dc':urgent?'#ffac91':'#ffdf9f','center',2);
}
// 多首领同场（2026-12-18 玩家反馈：三祝只有一条血条，不知道在打谁）。沉渊三祝按击杀顺序列出三个祝；
// 其他团本若有两只以上首领同时在战斗中且离得近，也分开列。双首领五人本仍用 drawTwinHud。
const KH_GROUP_ORDER = { tq_chao: 0, tq_xing: 1, tq_chen: 2 };
function khBossGroup(G, B) {
  if (!B || G.twins || G.kind !== 'dungeon' || G.night?.cast?.unlit) return null;      // 女巫三影只留一条血，分开列会露底
  const main = B.m7c ? B : B.m7main ? G.byId[B.m7main] : null;
  let L;
  if (main && main.m7c && typeof m7Council === 'function') L = m7Council(G, main);
  else L = G.units.filter(u => u.team === 1 && u.alive && u.kind === 'boss' && u.combat && !u.reset && (u === B || len2(u.x - B.x, u.y - B.y) < 1400));
  if (L.length < 2) return null;
  return L.slice().sort((a, b) => (KH_GROUP_ORDER[a.mob] ?? 9) - (KH_GROUP_ORDER[b.mob] ?? 9));
}
function khBossGroupName(u) { const n = u.name || u.def.n, a = n.split(' · '); return a.length > 1 && KH_GROUP_ORDER[u.mob] !== undefined ? a[0] : a.pop() }
// 点多首领血条直接选中那个首领（沉水、已倒的不选）。
function khBossBarTap(G, p) {
  const L = HUD.bossBars; if (!L) return false;
  for (const b of L) if (p.x >= b.x - 3 && p.x <= b.x + b.w + 3 && p.y >= b.y - 4 && p.y <= b.y + b.h + 4) {
    const u = G.byId[b.id]; if (u && u.alive && !u.m7down) { G.input.target = u.id; HUD.lastPick = u.id; sfx('click', .6) } return true }
  return false;
}
function drawBossGroupHud(c, G, L) {
  const P = G.player, n = L.length, gap = 8, y = 8, t = NOW;
  const kc = G.heroic && G.khDuty?.rage ? 80 : 0, kl = SAFE.l + 146, kr = (G.big ? HUD.map.x : LW - SAFE.r - 170) - 6 - kc, w = Math.min(200, (kr - kl - gap * (n - 1)) / n), x0 = kl + ((kr - kl) - (w * n + gap * (n - 1))) / 2;
  let low = 0; HUD.bossBars = [];
  L.forEach((u, i) => {
    const x = x0 + i * (w + gap); HUD.bossBars.push({ x, y, w, h: 18, id: u.id });
    const dead = !u.alive, sunk = !dead && u.m7down, live = !dead && !sunk, fr = live ? Math.max(0, u.hp / u.hpMax) : 0;
    const mine = live && P.target === u.id, link = live && u.m7link && G.byId[u.m7link] && G.byId[u.m7link].alive;
    rr(c, x - 2, y - 2, w + 4, 22, 4); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill();
    c.strokeStyle = mine ? 'rgba(255,214,102,' + (.75 + .25 * Math.sin(t * 6)) + ')' : u.enr ? '#e0503a' : '#5a4f3c'; c.lineWidth = mine ? 2 : 1.2; c.stroke();
    c.fillStyle = '#1a0c0a'; c.fillRect(x, y, w, 18); c.fillStyle = !live ? '#4a4640' : u.enr ? '#d84a2e' : link ? '#7a4a8a' : '#a8362a'; c.fillRect(x, y, w * fr, 18); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, y, w * fr, 6);
    const tag = dead ? '  已倒' : sunk ? '  沉水' : link ? '  同源' : '';
    txt(c, khBossGroupName(u) + tag, x + 6, y + 13.5, '600 12px ' + FONTS, dead || sunk ? '#a89f8c' : link ? '#e4c0ff' : '#f4ead4', 'left', 2.5);
    if (live) txt(c, Math.ceil(fr * 100) + '%', x + w - 5, y + 13.5, '700 12px ' + FONTN, '#f4ead4', 'right', 2.5);
    const sh = live ? stRowTarget(c, G, u, x, y + 20, w) : 0;
    if (live && u.bc) { const p = u.bc.t / u.bc.dur, yy = y + 25 + sh, ok = u.bc.intr; rr(c, x + 6, yy, w - 12, 13, 3); c.fillStyle = 'rgba(14,13,12,.9)'; c.fill(); c.strokeStyle = ok ? '#ffd766' : '#5a5650'; c.lineWidth = ok ? 1.4 : 1; c.stroke(); c.fillStyle = ok ? '#7a56c8' : '#8a4a3a'; c.fillRect(x + 7, yy + 1, (w - 14) * p, 11); txt(c, u.bc.n, x + w / 2, yy + 10.5, '600 10px ' + FONT, '#fff', 'center', 2.5); low = Math.max(low, sh + 14) }
    else if (live && u.stun > 0 && u.act === 'stag') txt(c, '已打断', x + w / 2, y + 36 + sh, '600 10.5px ' + FONT, '#ffd766', 'center', 2.5);
  });
  const right = x0 + n * w + (n - 1) * gap, B = L.find(u => u.m7c) || L[0], clock = G.heroic && G.khDuty?.rage;
  if (clock) khHeroRageHud(c, clock, G.t, right, y);
  else if (B.combatT > 0 && L.some(u => u.alive && u.combat)) {
    const ft = G.t - B.combatT, left = G.raid?Infinity:B.def.enrage - ft, timer = left < 60 && !B.enr ? '狂暴 ' + Math.max(0, Math.ceil(left)) + ' 秒' : Math.floor(ft / 60) + ':' + ('0' + Math.floor(ft % 60)).slice(-2);
    c.font = '600 11px ' + FONTN; const fit = right + 17 + c.measureText(timer).width < (G.big ? HUD.map.x : LW - SAFE.r - 170);
    txt(c, timer, fit ? right + 10 : LW - SAFE.r - 8, fit ? y + 13.5 : G.big ? HUD.map.y + HUD.map.h + 15 : 55, c.font, left < 60 ? '#ff8a70' : '#d4cbae', fit ? 'left' : 'right', 2.5);
  }
  return low;
}

// 团队框和技能底牌只复用连续帧中没有变化的内容，血量、读条、冷却遮罩均在原层逐帧绘制。
// 缓存依附本次布局的格子。缩放和屏幕旋转后按设备像素重建，贴回时不做二次缩放。
// 野外自动降档只缩小场景。界面仍按进图时的像素密度逐帧画，保留技能图块和字形。
// 正常档直接用主画布。降档最多分配一层，尺寸过大、上下文丢失或分配失败时走原路径。
let khFieldHud=null,khFieldHudRetry=0;
function khFieldHudDrop(){
  if(khFieldHud)khPilotFree(khFieldHud.canvas);
  khFieldHud=null;khFieldHudRetry=0
}
function khFieldHudBegin(c,g){
  if(g?.kind!=='field'||khTownField(g)||!khSamplePerf.mode||!khSamplePerf.step||
      FX.low||khQuality()!==0||typeof document==='undefined'||NOW<khFieldHudRetry)return c;
  const d=Math.min(window.devicePixelRatio||1,2),scale=CSSH/LH*d;
  const w=Math.round(CSSW*d),h=Math.round(CSSH*d);
  if(PXS>=scale||!w||!h||w*h>1600000)return c;
  if(khFieldHud&&(khFieldHud.canvas.width!==w||khFieldHud.canvas.height!==h))khFieldHudDrop();
  if(!khFieldHud){
    try{khFieldHud=mkCv(w,h).getContext('2d')}catch{}
  }
  const q=khFieldHud;
  if(!q||q.isContextLost?.()){
    khFieldHudDrop();khFieldHudRetry=NOW+2;return c
  }
  q.save();q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);
  q.setTransform(scale,0,0,scale,0,0);
  q.lineJoin=c.lineJoin;q.lineCap=c.lineCap;q.textBaseline=c.textBaseline;
  return q
}
function khFieldHudEnd(c,q){
  if(q===c)return;
  q.restore();
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
  c.drawImage(q.canvas,0,0,c.canvas.width,c.canvas.height);c.restore()
}
const khPilotHudTiles=new Map();
function khPilotHudDrop(){
  for(const tile of khPilotHudTiles.values())khPilotFree(tile.cv);
  khPilotHudTiles.clear()
}
function khPilotHudScale(c,g){
  if(!khViewScene(g)||typeof document==='undefined'||!c.getTransform||document.fonts?.status==='loading')return 0;
  const m=c.getTransform();
  return m.a===m.d&&m.a>0&&m.a<=3&&!m.e&&!m.f&&!m.b&&!m.c ? m.a : 0;
}
function khPilotHudStamp(c,owner,d,x,y,w,h,pic,label,tone,state,paint){
  let tile=khPilotHudTiles.get(owner);
  if(!tile||tile.d!==d||tile.x!==x||tile.y!==y||tile.w!==w||tile.h!==h){
    if(tile){khPilotFree(tile.cv);khPilotHudTiles.delete(owner)}
    if(NOW<khPilotRetry||khPilotHudTiles.size>=24){paint(c);return}
    const l=Math.floor(d*x),t=Math.floor(d*y),cv=mkCv((x+w)*d-l,(y+h)*d-t);
    const ctx=cv.getContext('2d');
    if(!ctx){khPilotFree(cv);khPilotRetry=NOW+1;paint(c);return}
    tile={d,x,y,w,h,cv,ctx,l,t,fresh:true};
    khPilotHudTiles.set(owner,tile)
  }
  const {ctx,cv,l,t}=tile;
  if(tile.fresh||tile.pic!==pic||tile.label!==label||tile.tone!==tone||tile.state!==state||tile.join!==c.lineJoin||tile.cap!==c.lineCap){
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,cv.width,cv.height);
    ctx.setTransform(d,0,0,d,-l,-t);
    ctx.lineJoin=c.lineJoin;ctx.lineCap=c.lineCap;ctx.textBaseline=c.textBaseline;
    paint(ctx);
    Object.assign(tile,{pic,label,tone,state,cap:c.lineCap,join:c.lineJoin,fresh:false})
  }
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(cv,l,t);c.restore()
}
// 团本右上角的小地图一秒换八次画面，中间贴同一张：几十笔线和点每帧重画，团本发烫有它一份（用户 2027-01-01）。
function khRaidMini(c,g,t){
  const m=HUD.map,d=khPilotHudScale(c,g);
  if(!d||g.crownTransfer||g.rideDemo&&!g.crown)return drawRaidMap(c,g,m,false,t);
  if(khHasAtlas(g)&&!g.ydRaid)ntAtlasGuide(c,g);
  khPilotHudStamp(c,'raidMini',d,m.x-5,1,m.w+10,m.y+m.h+(g.ntRoute?28:4),g.dgId,'',g.region?.id||0,Math.floor(NOW*8),q=>{
    HUD.miniStill=1;try{drawRaidMap(q,g,m,false,t)}finally{HUD.miniStill=0}
  })
}
function khPilotPlate(c,f,role,me,sel,u,bust){
    rr(c, f.x, f.y, f.w, f.h, 3); c.fillStyle = 'rgba(14,13,12,.84)'; c.fill(); c.lineWidth = sel ? 2 : 1; c.strokeStyle = sel ? '#7fe08a' : me ? '#d8b464' : '#3d3832'; c.stroke();
    c.fillStyle = ROLE_COL[role] || '#888'; c.fillRect(f.x + 1, f.y + 2, 2.5, f.h - 4);
    c.save(); c.beginPath(); c.arc(f.x + 12, f.y + f.h / 2, 7.7, 0, TAU); c.fillStyle = '#1c1915'; c.fill(); c.clip(); c.globalAlpha = u.alive ? 1 : .35; c.drawImage(bust, f.x + 3.5, f.y + f.h / 2 - 8.5, 17, 17); c.restore(); c.globalAlpha = 1;
    c.strokeStyle = me ? '#ffd766' : 'rgba(90,79,60,.9)'; c.lineWidth = 1; c.beginPath(); c.arc(f.x + 12, f.y + f.h / 2, 7.7, 0, TAU); c.stroke();
}
function khPilotButton(c,x,y,r,ready,art,label,lock,sk,side=0){
    if(side&&!lock){
      c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle='rgba(14,12,10,.12)';c.fill();
      c.lineWidth=3.5;c.strokeStyle='rgba(9,7,6,.82)';c.stroke();
      c.lineWidth=1.5;c.strokeStyle=ready?'#f8d690':'#928675';c.stroke();
      drawIcon(c,art.ic,x+side*r*.52,y-r*.42,r/27,art.col);
      txt(c,label,x,y+r*.8,'600 '+(r>30?11:9.5)+'px '+FONT,ready?'#fff3cf':'#d8cdb6','center',3);
      return
    }
    c.beginPath(); c.arc(x, y, r + 2.5, 0, TAU); c.fillStyle = 'rgba(6,6,6,.78)'; c.fill();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = ready ? '#24211d' : '#191715'; c.fill(); c.lineWidth = 2; c.strokeStyle = ready ? '#8f7d58' : '#4a443a'; c.stroke();
    if (lock) { c.globalAlpha = .3; drawIcon(c, art.ic, x, y, r / 13.4, '#b8b0a0'); c.globalAlpha = 1; txt(c, sk.lv + ' 级学', x, y + r * .7, '9.5px ' + FONT, '#8a8272', 'center', 2.2); return }
    c.beginPath(); c.arc(x, y - r * .1, r * .86, PI * 1.15, PI * 1.85); c.strokeStyle = 'rgba(255,240,210,.1)'; c.lineWidth = 1.4; c.stroke();
    c.globalAlpha = ready ? 1 : .45; drawIcon(c, art.ic, x, y, r / 13.4, art.col); c.globalAlpha = 1;
    txt(c, label, x, y + r * .8, '600 ' + (r > 30 ? 11 : 9.5) + 'px ' + FONT, ready ? '#f4ecd8' : '#8a8274', 'center', 3);
}
/* @include ui/quick-use.js */
/* @include ui/battle-read.js */
/* 小地图下面的任务栏。HUD.track 每行 {txt, id, head 据点名, done 做完, on 正在做, dim 淡一点, mark '!' 或 '?'}。
   带编号的行（据点任务）由 KhPosts.track 画，别的提示照旧是两三行小字。
   画的时候记下每行的位置，点按用 khTrackHit(p) 认出是哪一行，没点中返回 null。 */
function khTrackDraw(c,R){
  const top=HUD.map.y+HUD.map.h,posts=typeof KhPosts==='undefined'?null:KhPosts;
  if(posts&&HUD.track[0]?.id){
    // 字没变就贴上回画好的。刚变的一秒多里那一行在发亮，照旧现画；两秒重画一回，晚到的小图标能补上。
    const draw=g=>{HUD.trackBox=posts.track(g,R,HUD.track,top)},d=khPilotHudScale(c,G),L=HUD.trackBox;
    const key=[R,LW,LH,top,HUD.buff?.y,HUD.track.map(q=>[q.txt,q.id,q.head,q.on,q.done,q.dim,q.mark].join('/'))].join('|');
    if(HUD.trackKey!==key){HUD.trackKey=key;HUD.trackAt=NOW}
    const x=L?.length?Math.min(...L.map(q=>q.x))-8:0;
    if(!d||!x||NOW-HUD.trackAt<1.3||NOW<HUD.trackAt)draw(c);
    else khPilotHudStamp(c,'posts',d,x,top-5,LW-x,L.at(-1).y1-top+14,key,'',0,Math.floor(NOW/2),draw)
  }
  else{
    let y=top+18;const box=HUD.trackBox=[];
    for(const q of HUD.track){
      txt(c,q.txt,R-8,y,'600 11px '+FONT,q.done?'#7fe08a':'#f6ecce','right',3);
      box.push({y0:y-13,y1:y+7,x:R-184,row:q});y+=15
    }
  }
  posts?.tickDraw(c)
}
function khTrackHit(p){
  const r=LW-SAFE.r,box=HUD.trackBox,b=HUD.buff;
  if(!box?.length||p.x>r||p.y<HUD.map.y+HUD.map.h||p.y<box[0].y0||p.y>box.at(-1).y1)return null;
  if(b&&!khTownField(G)&&Math.hypot(p.x-b.x,p.y-b.y)<b.r+6)return null;
  const mid=q=>Math.abs(p.y-(q.y0+q.y1)/2),hit=box.reduce((a,q)=>mid(q)<mid(a)?q:a);
  return p.x<hit.x?null:hit.row
}
// 两端闸扉或云层完全遮镜时切换。王庭的追骑、吊桥和渡船仍用原界面。
function khTripHud(tr){
  return (tr?.kind==='prison'||tr?.kind==='cloud') && Math.min(tr.t,tr.duration-tr.t)>=.47
}
function khDrawMenuButton(c) { const b = HUD.menu; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = 'rgba(20,18,16,.84)'; c.fill(); c.strokeStyle = HUD.dotMenu ? '#ffd766' : '#5a5246'; c.lineWidth = 1.4; c.stroke(); drawIcon(c, 'menu', b.x, b.y, .62, '#d0c6b0'); if (HUD.dotMenu) { c.fillStyle = '#ffd766'; c.beginPath(); c.arc(b.x + 11, b.y - 11, 4, 0, TAU); c.fill() } }
function khDrawTripHud(c,g){
  HUD.ctxOn=null;HUD.skyBottom=0;
  c.save();c.textBaseline='alphabetic';c.globalAlpha=1;
  khDrawMenuButton(c);
  khRaidMini(c,g,NOW);
  c.restore()
}
function drawHud(c, G) {
  HUD.skyBottom=0;
  const pilotDpr=khPilotHudScale(c,G);
  if(G.night)drawNightTop(c,G,NOW);
  const P = G.player, B = G.boss, t = NOW, C = CLS[P.cls], R = LW - SAFE.r, dg = G.kind === 'dungeon'; c.textBaseline = 'alphabetic'; c.globalAlpha = 1;
  const fighting=khDungeonFighting(G), retreat=khCanRetreat(G,fighting);
  // 城内保留导航、移动、坐骑和对话。战斗控件连同热区一同收起。
  const inTown=khTownField(G);
  if(!inTown){
  // —— 左上：自己和队友的血条 ——
  if (G.party.length > 5) drawRaidFrames(c, G, pilotDpr); else      /* 团本：十个人两列小格 */
  for (let i = 0; i < G.party.length; i++) {
    const u = G.party[i], f = HUD.frames[i], me = u === P, sel = P.ftarget === u.id, UC = CLS[u.cls];
    rr(c, f.x, f.y, f.w, f.h, 4); c.fillStyle = 'rgba(14,13,12,.84)'; c.fill(); c.lineWidth = sel ? 2 : 1; c.strokeStyle = sel ? '#7fe08a' : me ? '#b89a55' : '#3d3832'; c.stroke();
    c.fillStyle = ROLE_COL[UC.role]; c.fillRect(f.x + 1.5, f.y + 2, 3.5, f.h - 4);
    const slim=f.h<29;
    if(!slim) txt(c, (me ? u.lv + ' 级 ' + u.name : u.name + ' · ' + clsN(u.cls, u.fac)), f.x + 9, f.y + 11.5, (me ? '600 ' : '') + '10.5px ' + FONT, u.alive ? (me ? '#f0dca8' : '#e2d9c6') : '#6a645a');
    if (!u.alive) { if(slim) txt(c, u.name, f.x+8,f.y+11,'10px '+FONT,'#a49c8f'); txt(c, '倒下', f.x + f.w - 6, f.y + f.h-6, '10px ' + FONT, '#8a4a40', 'right'); continue }
    const bx = f.x + 9, bw = f.w - 15, fr = u.hp / u.hpMax; c.fillStyle = '#0a0a0a'; c.fillRect(bx, f.y + (slim?13:15), bw, slim?5:7); c.fillStyle = fr > .5 ? '#4e9a48' : fr > .25 ? '#c89a30' : '#c0402e'; c.fillRect(bx, f.y + (slim?13:15), bw * fr, slim?5:7);
    if (khShieldNow(u,G) > 0) { c.fillStyle = 'rgba(255,240,190,.85)'; c.fillRect(bx + bw * fr, f.y + (slim?13:15), Math.min(bw * (1 - fr), bw * khShieldNow(u,G) / u.hpMax), slim?5:7); c.fillRect(bx, f.y + (slim?13:15), bw * Math.min(fr, khShieldNow(u,G) / u.hpMax), 2) }
    if (u.resMax) { c.fillStyle = '#0a0a0a'; c.fillRect(bx, f.y + f.h-5, bw, slim?2:2.6); c.fillStyle = UC.res.col; c.fillRect(bx, f.y + f.h-5, bw * u.res / u.resMax, slim?2:2.6) }
    let ix = f.x + f.w - 7; const dot = (col, s) => { c.fillStyle = col; c.beginPath(); c.arc(ix - 4, f.y + 8, 4.5, 0, TAU); c.fill(); if (s) txt(c, s, ix - 4, f.y + 11, '700 8px ' + FONTN, '#111', 'center'); ix -= 11 };
    if (dg && B && G.pull && B.alive && B.target === u.id) { c.fillStyle = '#e0503a'; c.beginPath(); c.moveTo(ix - 4, f.y + 3.5); c.lineTo(ix + .5, f.y + 8); c.lineTo(ix - 4, f.y + 12.5); c.lineTo(ix - 8.5, f.y + 8); c.closePath(); c.fill(); ix -= 12 }
    if (hasBuff(u, 'dot')) dot('#b58cf0', '毒'); const bn = hasBuff(u, 'burn'); if (bn) dot('#f0903c', String(bn.n)); if (hasBuff(u, 'hot')) dot('#7fe08a'); if (hasBuff(u, 'wall')) dot('#b8cce0'); if (hasBuff(u, 'evade')) dot('#c0d0e0', '闪');
    { const sc = hasBuff(u, 'scar'); if (sc) dot('#ff6a50', String(sc.n)) }      /* 前四个五人本的「破绽」层数（24_cost.js） */
    if (slim) {
      const w=ix-f.x-10, full=me?u.lv+' 级 '+u.name:u.name+' · '+clsN(u.cls,u.fac);
      c.font=(me?'600 ':'')+'10px '+FONT;c.textAlign='left';c.fillStyle=me?'#f0dca8':'#e2d9c6';
      c.fillText(c.measureText(full).width<=w+6?full:u.name,f.x+8,f.y+10.6,Math.max(8,w));
    }
    if (u.cast) { c.fillStyle = 'rgba(255,214,120,.85)'; c.fillRect(bx, f.y + f.h - 1.5, bw * khCastFrac(u.cast), 1.5) }
  }
  // —— 左边：刚捡到的、刚得的经验 ——
  { const bar=retreat?HUD.retreat:HUD.basic;
    let y = bar.y+bar.h+16; for (let i = FX.feed.length - 1; i >= 0; i--) { const f = FX.feed[i]; f.t += FDT; if (f.t > 4.5) { FX.feed.splice(i, 1); continue } } for (const f of FX.feed) { c.globalAlpha = Math.min(1, f.t / .15, (4.5 - f.t) / .6); txt(c, f.s, SAFE.l + (dg?49:12), y, '600 11px ' + FONT, f.col, 'left', 3); y += 15 } c.globalAlpha = 1 }
  // —— 顶上：目标（首领是大血条，别的怪是小血条） ——
  const tg = G.byId[P.target], top = B && B.alive ? B : null;
  const group = top && khBossGroup(G, B); if (!group) HUD.bossBars = null;
  if (G.twins && (G.twins[0].alive || G.twins[1].alive)) drawTwinHud(c, G);      // 第二个副本的双首领：两条血条并排
  else if (group) drawBossGroupHud(c, G, group);      // 团本多首领同场（沉渊三祝）：每个首领一条血条
  else if (top) {
    const w = Math.min(310, LW - 440), x = LW / 2 - w / 2, y = 8, fr = Math.max(0, B.hp / B.hpMax), D = B.def;
    rr(c, x - 2, y - 2, w + 4, 22, 4); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = B.enr ? '#e0503a' : '#5a4f3c'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#1a0c0a'; c.fillRect(x, y, w, 18); c.fillStyle = B.enr ? '#d84a2e' : '#a8362a'; c.fillRect(x, y, w * fr, 18); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, y, w * fr, 6);
    txt(c, B.name, x + 7, y + 13.5, '600 12px ' + FONTS, '#f4ead4', 'left', 2.5); txt(c, Math.ceil(fr * 100) + '%', x + w - 6, y + 13.5, '700 12px ' + FONTN, '#f4ead4', 'right', 2.5);
    khStrikeHud(c,G,x-15,y+9,t);
    const clock=G.heroic && G.khDuty?.rage;
    if (clock) khHeroRageHud(c,clock,G.t,x+w,y);
    else if (B.combat) {
      const ft=G.t-B.combatT, left=G.raid?Infinity:D.enrage-ft;
      const timer=left<60&&!B.enr?'狂暴 '+Math.max(0,Math.ceil(left))+' 秒':Math.floor(ft/60)+':'+('0'+Math.floor(ft%60)).slice(-2);
      c.font='600 11px '+FONTN;
      const fit=x+w+17+c.measureText(timer).width < (G.big||G.five?HUD.map.x:R-170);
      txt(c,timer,fit?x+w+10:R-8,fit?y+13.5:G.big||G.five?HUD.map.y+HUD.map.h+15+(G.ks?60:G.tk?46:0):55,c.font,left<60?'#ff8a70':'#d4cbae',fit?'left':'right',2.5);
    }
    const kbc = B.bc || (B.stun > 0 && B.act === 'stag') ? 18 : 0, sh = stRowTarget(c, G, B, x, y + 20 + kbc, w);      /* 乙：血条下面一行状态栏（52_status.js），读条、已打断往下让 */
    if (B.bc) { const p = B.bc.t / B.bc.dur, yy = y + 23, ok = B.bc.intr; rr(c, x + 20, yy, w - 40, 14, 3); c.fillStyle = 'rgba(14,13,12,.9)'; c.fill(); c.strokeStyle = ok ? '#ffd766' : '#5a5650'; c.lineWidth = ok ? 1.6 : 1; c.stroke(); c.fillStyle = ok ? '#7a56c8' : '#8a4a3a'; c.fillRect(x + 21, yy + 1, (w - 42) * p, 12); txt(c, B.bc.n + (ok ? '（可打断）' : ''), LW / 2, yy + 11, '600 10.5px ' + FONT, '#fff', 'center', 2.5) }
    else if (B.stun > 0 && B.act === 'stag') txt(c, '已打断', LW / 2, y + 34, '600 11px ' + FONT, '#ffd766', 'center', 2.5);
  } else if (tg && tg.alive && tg.team === 1) {
    const w = 190, x = LW / 2 - w / 2, y = 8, fr = Math.max(0, tg.hp / tg.hpMax), d = tg.lv - P.lv;
    rr(c, x - 2, y - 2, w + 4, 20, 4); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = tg.elite ? '#d8a030' : '#5a4f3c'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#1a0c0a'; c.fillRect(x, y, w, 16); c.fillStyle = tg.elite ? '#b8802a' : '#a8362a'; c.fillRect(x, y, w * fr, 16); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, y, w * fr, 5);
    txt(c, (tg.elite ? '精英 ' : '') + tg.name, x + 6, y + 12, '600 11px ' + FONTS, '#f4ead4', 'left', 2.5); txt(c, tg.lv + ' 级', x + w - 6, y + 12, '700 11px ' + FONTN, d >= 3 ? '#ff8a70' : d >= 1 ? '#f0c060' : '#f4ead4', 'right', 2.5);
    stRowTarget(c, G, tg, x, y + 18, w);      /* 乙：小血条下面一行状态栏（52_status.js） */
  }
  }
  // —— 右上：菜单、小地图、任务 ——
  khDrawMenuButton(c);
  khWearDraw(c,G,t);
  if (G.kind === 'arena') drawArenaHud(c, G, t);      // 竞技场：这里不画小地图，画时间和对手的读条（65_arena.js）
  else if (G.kind === 'bg') drawBgHud(c, G, t);      /* 战场：比分、据点、小地图、队友、击杀播报（66_bg.js） */
  else if (!dg) {
    drawMap(c, G, HUD.map, false, t);
    // 任务指向：目标不在画面里时，在屏幕边上给个箭头
    if (HUD.mark) { const [X, Y] = W2S(HUD.mark[0], HUD.mark[1]); if (X < 30 || X > LW - 30 || Y < 50 || Y > LH - 40) { const a = Math.atan2(Y - LH / 2, X - LW / 2), ex = LW / 2 + Math.cos(a) * Math.min(LW / 2 - 150, 230), ey = LH / 2 - 10 + Math.sin(a) * 105, d = Math.round(len2(HUD.mark[0] - P.x, HUD.mark[1] - P.y) / 30); c.save(); c.translate(ex, ey); c.rotate(a); c.fillStyle = 'rgba(255,215,102,.9)'; c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(11, 0); c.lineTo(-5, 7); c.lineTo(-1, 0); c.lineTo(-5, -7); c.closePath(); c.fill(); c.stroke(); c.restore(); txt(c, d + ' 米', ex - Math.cos(a) * 20, ey - Math.sin(a) * 20 + 4, '10px ' + FONTN, '#f4e6c0', 'center', 2.6) } }
    khTrackDraw(c,R);
  } else if (G.big) khRaidMini(c, G, t);      /* 团本大地图：右上角是小地图 */
  else if (G.five) drawFiveMap(c,G,false);
  else {
    txt(c, G.dg.n + ' · ' + G.stage.n, R - 46, 20, '600 11.5px ' + FONTS, '#e8d8ac', 'right', 3);
    for (let i = 0; i < G.dg.stages.length; i++) { const x = R - 46 - (G.dg.stages.length - 1 - i) * 14, on = i < G.stageI || (i === G.stageI && G.cleared); c.beginPath(); if (G.dg.stages[i].boss) { c.moveTo(x, 27); c.lineTo(x + 5, 32); c.lineTo(x, 37); c.lineTo(x - 5, 32); c.closePath() } else c.arc(x, 32, 3.5, 0, TAU); c.fillStyle = on ? '#ffd766' : i === G.stageI ? '#d86a58' : 'rgba(90,82,70,.9)'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 1; c.stroke() }
  }
  if (G.tk) ksHud(c, G, HUD.map);      /* 山海秘境：小地图下面的倒计时、镇压度、词缀（ui/keystone.js） */
  const orKeys=inTown?null:khOrKeys(G,P), orBorn=inTown?null:khOrKeyBorn(orKeys,t);      /* 橙装让哪几个键发亮、换名字（ui/orange-states.js） */
  const cue=inTown?null:khBattleRead(G),ink=cue?.text||txt,bodies=inTown?null:khBattleBodies(G);
  if(!inTown){
  // —— 底下正中：自己的血、能量、读条 ——
  { const {x,y,w}=HUD.vitals, cx=x+w/2, fr=Math.max(0,Math.min(1,P.hp/P.hpMax)),shield=khShieldNow(P,G);
    rr(c,x-2,y-2,w+4,24,4);c.fillStyle='#101217';c.fill();c.strokeStyle='#9f8656';c.lineWidth=.9;c.stroke();
    hudMeterFill(c,x,y,w,12,fr,fr>.5?'#45994f':fr>.25?'#c89a30':'#c0402e');
    if (shield>0) { c.fillStyle='rgba(255,240,190,.9)'; c.fillRect(x,y,w*Math.min(1,shield/P.hpMax),2.5) }
    ink(c, Math.max(0, Math.ceil(P.hp)) + ' / ' + P.hpMax, cx, y + 9.7, '700 10px ' + FONTN, '#fff', 'center', 2.2);
    if (P.wl) khWlMeter(c,G,P,x,y+13,w,7.5,t,ink);
    else if (P.resMax) {
      hudMeterFill(c,x,y+13,w,7.5,P.res/P.resMax,C.res.col);
      ink(c,C.res.n+' '+Math.floor(P.res),cx,y+20,'700 8.5px '+FONTN,'#fff8e6','center',2)
    }
    stRowMe(c, G, P, x, y - 2, w);
    if (P.cast?.chan) khChanBar(c,P,x+18,y+22.5,w-36,13,t,ink);
    else if (P.cast) { const p = P.cast.t / P.cast.dur, yy = y + 22.5; rr(c, x + 18, yy, w - 36, 13, 3); c.fillStyle = 'rgba(14,13,12,.9)'; c.fill(); c.strokeStyle = '#8a7a58'; c.stroke(); const own=khOrCastName(P); c.fillStyle = own.alt?'#ff9c3e':khBarArt(P.cast.id,P.cast.sk,P.flags).col; c.globalAlpha = .85; c.fillRect(x + 19, yy + 1, (w - 38) * p, 11); c.globalAlpha = 1; ink(c, own.n, cx, yy + 10.5, '600 10.5px ' + FONT, '#fff', 'center', 2.5) } }
  // —— 最底下一条：经验 ——
  if (HUD.xp) {
    const fr=HUD.xp.fr,rest=khRestLeft(CH);
    c.fillStyle='rgba(0,0,0,.7)';c.fillRect(0,LH-5,LW,5);
    if(rest){
      // 浅蓝段仅标示本级还可获得多少额外经验，实际进度不预支。
      const span=Math.min(1-fr,rest/xpNeed(CH.lv));
      c.fillStyle='#22577c';c.fillRect(LW*fr,LH-4,LW*span,3);
      c.fillStyle='#8de6ff';c.fillRect(Math.min(LW-2,LW*(fr+span)),LH-5,2,5)
    }
    c.fillStyle=rest?'#4dc0ff':'#8a62d8';c.fillRect(0,LH-4,LW*fr,3);
    for(let i=1;i<10;i++){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(LW*i/10,LH-5,1,5)}
  }
  // —— 右下：技能盘 ——
  let needIntr = false; if (P.alive) for (const u of G.units) if (u.team === 1 && u.alive && u.bc && u.bc.intr && (u.kind === 'boss' || u.id === P.target || G.kind === 'field')) { needIntr = true; break }
  for (let i = 0; i < SK_SLOTS; i++) {
    const id = G.bar[i], sk = SK[id], b = HUD.btn[i], swap = orKeys.swap[id];
    if (!sk) {
      c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = 'rgba(18,16,14,.65)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#695a41'; c.stroke();
      txt(c, '＋', b.x, b.y + 1, '17px ' + FONT, '#af996f', 'center', 2);
      txt(c, '空位', b.x, b.y + 14, '9.5px ' + FONT, '#af996f', 'center', 2); continue;
    }
    const lock = !P.sk[i];
    const activeProc=G.khProc && khProcView(G,id),back=activeProc&&id==='r_step';
    const cdMax = khOrCd(G, P, id) || 1, cost = khSkillCost(G,P,id), cd = back||swap?0:P.cds[id] || 0, gcd = sk.gcd&&!swap ? P.gcd : 0, noRes = P.res < cost && !(swap && P.cds[id]>0), dead = !P.alive, pr = t - HUD.down[i] < .12 ? .93 : 1, sh = HUD.shake && HUD.shake.id === id && t - HUD.shake.t < .25 ? Math.sin((t - HUD.shake.t) * 60) * 3 : 0, x = b.x + sh, y = b.y, r = b.r * pr, ready = cd <= 0 && !noRes && !dead && !lock;
    const aim=G.byId[P.target],shown=!lock&&id==='w_rend'&&khWarExecute(G,P,aim)?'w_execute':id;
    const art=khBarArt(shown,SK[shown],P.flags,aim);
    const label=lock?'':back?'影返':swap?swap.n:khBarName(shown,SK[shown],P.flags,aim);
    const side=bodies?.get(b)||0;
    if(!side&&pilotDpr&&!lock&&!sh&&pr===1&&label&&label.length<=6){
      const pad=Math.max(r+5,44);
      khPilotHudStamp(c,b,pilotDpr,x-pad,y-r-5,pad*2,r*2+13,art.ic,label,art.col,ready,
        q=>khPilotButton(q,x,y,r,ready,art,label,false,sk));
    }else khPilotButton(c,x,y,r,ready,art,label,lock,sk,side);
    if(lock)continue;
    if(ready&&art.ic==='sunhammer'){
      c.beginPath();c.arc(x,y,r+1,0,TAU);c.lineWidth=2;
      c.strokeStyle='rgba(255,174,66,'+(.7+.25*Math.sin(t*7))+')';c.stroke();
    }
    if (cd > 0) {
      const end=-PI/2+TAU*Math.min(1,cd/cdMax);
      c.beginPath();c.moveTo(x,y);c.arc(x,y,r,-PI/2,end);c.closePath();
      c.fillStyle=side?'rgba(0,0,0,.10)':'rgba(0,0,0,.6)';c.fill();
      if(side){
        c.beginPath();c.arc(x,y,r-1,-PI/2,end);c.strokeStyle='#e7d5ae';c.lineWidth=2;c.stroke()
      }
      if(cd>.9)ink(c,cd>=9.5?Math.ceil(cd):cd.toFixed(1),x+side*r*.62,y+(side?5:3),'700 '+(side?13:r>30?17:14)+'px '+FONTN,'#fff','center',3)
    }
    else if (gcd > 0 && !noRes) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, -PI / 2, -PI / 2 + TAU * Math.min(1, gcd / GCD), false); c.closePath(); c.fillStyle = side?'rgba(0,0,0,.09)':'rgba(0,0,0,.34)'; c.fill() }
    if (noRes && cd <= 0) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = side?'rgba(24,40,100,.12)':'rgba(24,40,100,.42)'; c.fill() }
    if(shown==='w_execute')khExecuteRing(c,x,y,r,ready,khWarSudden(G,P)?P.khSuddenUntil-G.t:0,t,khWarBossPhase(G,P,aim));
    if (P.cast?.chan && P.cast.id === id) khChanRing(c,x,y,r+1,t);
    else if (P.cast && P.cast.id === id) { c.beginPath(); c.arc(x, y, r + 1, -PI / 2, -PI / 2 + TAU * P.cast.t / P.cast.dur); c.strokeStyle = id==='m_bolt' && P.cast.khBasic ? '#8bb6ca' : '#ffd766'; c.lineWidth = 3; c.stroke() }
    const live=khKeyLive(G,P,shown,G.khProc&&khReady(G,id),swap||back);
    if(activeProc){
      if(live)khProcHalo(c,b,activeProc,t);else khKeyWait(c,b.x,b.y,b.r,activeProc.color,activeProc.left/activeProc.dur);
      if((activeProc.stacks>1||id==='m_ice')&&!P.wl)txt(c,'×'+(activeProc.stacks||1),x+r*.45,y-r*.45,'bold 12px '+FONTN,'#fff','center',3);
    }
    if(!dead&&!live&&!activeProc&&(orKeys.hot.has(id)||orKeys.hot.has(shown)))khKeyWait(c,b.x,b.y,b.r,orKeys.hues[id]??orKeys.hues[shown]);
    if(!dead&&live&&(swap||orKeys.hot.has(id)||orKeys.hot.has(shown)))khOrKeyGlow(c,b.x,b.y,b.r+(activeProc?3.4:0),t,orBorn[id]??orBorn[shown],orKeys.hues[id]??orKeys.hues[shown]);
    // 冰法六件的格位看龙息，四件的瞬发库存跟着寒弹键。冰刺次数仍归冰刺键。
    if(!dead&&id==='m_bolt'&&P.flags.t_frostbolt&&P.flags.khSu6===3&&P.khSu?.key==='mage1'&&P.khSu.instant>0&&khSuOn(G,P))
      txt(c,'×'+P.khSu.instant,x+r*.45,y-r*.45,'bold 12px '+FONTN,'#a3eaff','center',3);
    if(id==='r_exec'&&P.cls==='rogue'&&!dead)khComboDial(c,b.x,b.y,b.r,P.cp||0);
    if(swap)khOrKeyMark(c,b.x,b.y,b.r);
    if (id === 'm_pyro' && P.hot) { c.beginPath(); c.arc(x, y, r + 4, 0, TAU); c.strokeStyle = 'rgba(255,170,70,' + (.6 + .4 * Math.sin(t * 12)) + ')'; c.lineWidth = 3; c.stroke() }
    if(P.wl&&!dead)khWlKey(c,G,P,id,x,y,r,t,ready,ink);
    else if(!dead&&!lock)khDotKey(c,G,P,id,x,y,r,t,cd,ink);
    if (G.khBasic && !G.auto && (id===khBasicId(P) || id===khBasicHealId(P))) {
      const ax=x-r*.67, ay=y-r*.67;
      c.beginPath(); c.arc(ax,ay,8,0,TAU); c.fillStyle='#102d24'; c.fill();
      c.lineWidth=1; c.strokeStyle='#82c8a6'; c.stroke(); drawUiIcon(c,'auto',ax,ay,.54,'#b7f1cf');
    }
    if (needIntr && sk.intr && cd <= 0) { const pu = .5 + .5 * Math.sin(t * 12); c.beginPath(); c.arc(x, y, r + 5 + pu * 4, 0, TAU); c.strokeStyle = 'rgba(255,215,102,' + (.6 + pu * .4) + ')'; c.lineWidth = 3; c.stroke(); rr(c,x-16,y+r-10,32,13,4); c.fillStyle='#55330c'; c.fill(); txt(c,'打断',x,y+r+.4,'700 11px '+FONT,'#ffe093','center',2) }
  }
  if(P.wl)khWlTop(c);
  { const b = HUD.cyc; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = bodies?.has(b)?'rgba(20,18,16,.13)':'rgba(20,18,16,.8)'; c.fill(); c.strokeStyle = '#5a5246'; c.lineWidth = 1.4; c.stroke(); drawIcon(c, 'target', b.x, b.y - 2.5, .55, '#d0c6b0'); ink(c, '换目标', b.x, b.y + 12, '8px ' + FONT, '#a89f8c', 'center', 2) }
  { const b = HUD.pot, ok = P.pot > 0 && P.potCd <= 0 && P.alive; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = bodies?.has(b)?'rgba(20,18,16,.13)':'rgba(20,18,16,.8)'; c.fill(); c.strokeStyle = ok && P.hp < P.hpMax * .4 ? '#e06a58' : '#5a5246'; c.lineWidth = 1.4; c.stroke(); c.globalAlpha = ok ? 1 : .4; drawIcon(c, 'potion', b.x, b.y, b.r / 13.4, '#e06a58'); c.globalAlpha = 1; if (P.potCd > 0 && P.pot > 0) { c.beginPath(); c.moveTo(b.x, b.y); c.arc(b.x, b.y, b.r, -PI / 2, -PI / 2 + TAU * P.potCd / 45); c.closePath(); c.fillStyle = bodies?.has(b)?'rgba(0,0,0,.1)':'rgba(0,0,0,.55)'; c.fill() } ink(c, '×' + P.pot, b.x + 10, b.y + 14, '700 10.5px ' + FONTN, P.pot ? '#f4e6c0' : '#c86a5a', 'center', 3) }
  if(G.kind==='field'||G.kind==='dungeon')khQuickUse.arrow(c,HUD.pot);
  khBasicChip(c,G);
  }
  // —— 摇杆 ——
  if (P.alive) { const on = JOY.on, J = on ? { x: JOY.ox, y: JOY.oy, r: HUD.joy.r } : HUD.joy, a0 = on ? 1 : .55;      // 按在左下角哪儿，摇杆就出现在哪儿；没按的时候淡淡地画一个，告诉人在这一块按
    c.beginPath(); c.arc(J.x, J.y, J.r, 0, TAU); c.fillStyle = 'rgba(0,0,0,' + (on ? .3 : .12) + ')'; c.fill(); c.strokeStyle = 'rgba(255,255,255,' + (on ? .4 : .16) + ')'; c.lineWidth = 1.6; c.stroke();
    for (let i = 0; i < 4; i++) { const a = i * PI / 2, x = J.x + Math.cos(a) * (J.r - 9), y = J.y + Math.sin(a) * (J.r - 9); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(255,255,255,' + (.38 * a0) + ')'; c.beginPath(); c.moveTo(4, 0); c.lineTo(-2, 4); c.lineTo(-2, -4); c.closePath(); c.fill(); c.restore() }
    c.beginPath(); c.arc(J.x + (on ? JOY.kx : 0), J.y + (on ? JOY.ky : 0), 18, 0, TAU); c.fillStyle = 'rgba(255,255,255,' + (on ? .4 : .16) + ')'; c.fill();
    if (HUD.joyTip && !on) txt(c, '按住这里走路', J.x, J.y - J.r - 8, '11px ' + FONT, 'rgba(255,255,255,.6)', 'center', 2.4) }
  if (typeof khMountAvailable === "function" && khMountAvailable(G) && !HUD.mapBig) khMountBadge(c, G);
  // —— 正中偏下：这会儿能做的事（对话、进门、指挥坦克或自动寻路） ——
  if (HUD.ctxOn) { const b = HUD.ctx, pu = .5 + .5 * Math.sin(t * 5); c.font = '600 14px ' + FONTS; hudCtxLayout(c.measureText(HUD.ctxOn.s).width); rr(c, b.x, b.y, b.w, b.h, 5); const g = c.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, '#8a3024'); g.addColorStop(1, '#5c1d16'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(232,200,130,' + (.7 + pu * .3) + ')'; c.lineWidth = 1.6; c.stroke(); // 窄屏优先保留操作名称，完整提示能放下就显示。
    let label = HUD.ctxOn.s;
    if (c.measureText(label).width > b.w - 12) label = label.split('（')[0].split(' · ')[0];
    const x = b.x + b.w / 2;
    c.textAlign = 'center'; c.lineWidth = 2.5; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(label, x, b.y + 20, b.w - 12);
    c.fillStyle = '#f4e6c0'; c.fillText(label, x, b.y + 20, b.w - 12);
  }
  if(cue||bodies)khBurstDial(c,G,t,ink,bodies?.get(HUD.buff));
  else if(!inTown)khBurstDial(c,G,t);
  if(!inTown&&P.alive&&orKeys.hot.has(P.sk[SK_SLOTS]))khOrKeyGlow(c,HUD.buff.x,HUD.buff.y,HUD.buff.r+2,t,orBorn[P.sk[SK_SLOTS]],orKeys.hues[P.sk[SK_SLOTS]]);
  cue?.paint(c);
  if (G.raid) drawRaidHud(c, G, t);
  if(G.night)drawNightHud(c,G,t);      /* 团本：该你嘲讽了的提示 */
  if (HUD.mapBig && !dg) drawMap(c, G, HUD.bigMap, true, t);
  // —— 提示：大字横幅、小字提示 ——
  if (G.five) fiveHint(c,G);
  else if (dg && !G.pull && G.state === 'play' && !G.cleared) { const s = C.role === 'tank' ? '你是坦克：走过去开怪' + (P.sk.indexOf('w_charge') >= 0 ? '，或者按「冲锋」' : '') : '等坦克开怪……先别动手'; txt(c, s, LW / 2, 74, '600 14px ' + FONT, '#e6dcc8', 'center', 3.5) }
  if (FX.banner) { const b = FX.banner; b.t += FDT; if (b.t >= b.life) FX.banner = null; else { const a = Math.min(1, b.t / .15, (b.life - b.t) / .3), sc = b.t < .12 ? 1.25 - b.t / .12 * .25 : 1; c.globalAlpha = a; khBannerText(c,G,b,sc); c.globalAlpha = 1 } }
  if (FX.toast) { const b = FX.toast; b.t += FDT; if (b.t >= b.life) FX.toast = null; else { c.globalAlpha = Math.min(1, b.t / .1, (b.life - b.t) / .3); if(!khSampleToast(c,G,b))txt(c, b.s, LW / 2, HUD.ctxOn ? HUD.ctx.y - 12 : HUD.vitals.y - 63, '600 13px ' + FONT, '#f4e6c0', 'center', 3.5); c.globalAlpha = 1 } }
  if (!P.alive && G.state === 'play') txt(c, dg ? '你倒下了，看队友能不能打完' : '你倒下了，马上回营地……', LW / 2, LH - 120, '13px ' + FONT, '#d8a090', 'center', 3.5);
  if (dg) drawMeter(c,G,fighting);
  if (retreat) khRetreatChip(c,HUD.retreat,khRaidLost(G)?'撤退':'放弃');
  if (G.five && HUD.mapBig) drawFiveMap(c,G,true);
  if(G.big&&khHasAtlas(G)&&HUD.mapBig)return drawRaidMap(c,G,raidBigMapRect(),true,t);
  khQuickUse.paint(c);
  drawStatusTip(c, G);      /* 乙：点了状态图标弹的小卡（52_status.js） */
}
/* ================= 团本（幽都狱）的界面：十个人的两列小格、该你嘲讽了 =================
   一格一个人：头像 + 血条（+ 资源细条），看图不看字。坦克的格子上有「碎骨」层数，被首领打着的有红菱形，被吞了的格子写「吞」。点格子照样是指定治疗目标（70_main.js 按 HUD.frames 对 G.party）。 */
const RF_W = 65, RF_H = 19, RF_BUST = new Map();
function raidFrameLayout() { HUD.frames = []; for (let i = 0; i < 10; i++) HUD.frames.push({ x: SAFE.l + 6 + Math.floor(i / 5) * (RF_W + 4), y: 8 + (i % 5) * (RF_H + 4), w: RF_W, h: RF_H }) }
function raidBust(u) {      // 头像烤成小图存着（按长相），每帧只贴图
  const L=heroLook(u);let cv=RF_BUST.get(L);
  if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 44; try { paintLook(cv, L, true) } catch (er) { } RF_BUST.set(L, cv); if (RF_BUST.size > 40) RF_BUST.delete(RF_BUST.keys().next().value) } return cv;
}
function drawRaidFrames(c, G, pilotDpr=0) {
  const P = G.player, B = G.boss, R = G.r3 || {}, t = NOW;
  for (let i = 0; i < G.party.length && i < HUD.frames.length; i++) {
    const u = G.party[i], f = HUD.frames[i], me = u === P, sel = P.ftarget === u.id, role = roleOf(u), sw = u.swal > 0;
    const portrait=raidBust(u);
    if(pilotDpr){
      const flags=(me?1:0)|(sel?2:0)|(u.alive?4:0);
      khPilotHudStamp(c,f,pilotDpr,f.x-2,f.y-2,f.w+4,f.h+4,portrait,role,ROLE_COL[role],flags,
        q=>khPilotPlate(q,f,role,me,sel,u,portrait));
    }else khPilotPlate(c,f,role,me,sel,u,portrait);
    const bx = f.x + 22, bw = f.w - 25, by = f.y + 3;
    if (!u.alive) { txt(c, '倒', bx + bw / 2, f.y + 13.5, '600 11px ' + FONT, '#8a4a40', 'center'); continue }
    const fr = Math.max(0, u.hp / u.hpMax); c.fillStyle = '#0a0a0a'; c.fillRect(bx, by, bw, 8); c.fillStyle = fr > .5 ? '#4e9a48' : fr > .25 ? '#c89a30' : '#c0402e'; c.fillRect(bx, by, bw * fr, 8);
    if (khShieldNow(u,G) > 0) { c.fillStyle = 'rgba(255,240,190,.9)'; c.fillRect(bx, by, bw * Math.min(1, khShieldNow(u,G) / u.hpMax), 2) }
    if (u.habs > 0) { c.fillStyle = 'rgba(176,96,224,.85)'; const w2 = bw * Math.min(1, u.habs / u.hpMax); c.fillRect(bx + bw - w2, by, w2, 8); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = .8; for (let x = bx + bw - w2; x < bx + bw; x += 4) { c.beginPath(); c.moveTo(x, by + 8); c.lineTo(x + 3, by); c.stroke() } }      // 噬心：紫色斜纹是被吃掉的治疗
    if (u.resMax) { c.fillStyle = '#0a0a0a'; c.fillRect(bx, by + 9, bw, 2.5); c.fillStyle = CLS[u.cls].res.col; c.fillRect(bx, by + 9, bw * u.res / u.resMax, 2.5) }
    if (u.cast) { c.fillStyle = 'rgba(255,214,120,.85)'; c.fillRect(bx, f.y + f.h - 3, bw * khCastFrac(u.cast), 1.5) }
    let ix = f.x + f.w - 4; const tag = (s, col, fg) => { c.font = '700 8.5px ' + FONTN; const w = Math.max(9, c.measureText(s).width + 4); c.fillStyle = col; rr(c, ix - w, f.y + f.h - 9.5, w, 9, 2); c.fill(); txt(c, s, ix - w / 2, f.y + f.h - 2.3, '700 8.5px ' + FONTN, fg || '#111', 'center'); ix -= w + 2 };
    const gb = hasBuff(u, 'gnaw'); if (gb) tag(String(gb.n), gb.n >= (gb.drake?2:3) ? '#e0503a' : '#e0a050');      // 碎骨层数
    if (B && B.alive && B.combat && B.target === u.id && !sw) { c.fillStyle = '#e0503a'; c.beginPath(); c.moveTo(ix - 4, f.y + f.h - 10); c.lineTo(ix, f.y + f.h - 5.5); c.lineTo(ix - 4, f.y + f.h - 1); c.lineTo(ix - 8, f.y + f.h - 5.5); c.closePath(); c.fill(); ix -= 11 }
    if (hasBuff(u, 'dot')) tag('毒', '#b58cf0');
    if (role === 'heal' && u.ai && u.ai.heal) { c.fillStyle = u.ai.heal === 'tank' ? '#6f8fb8' : '#d8c070'; c.beginPath(); c.arc(f.x + 19, f.y + 4, 3, 0, TAU); c.fill() }      // 治疗分工：蓝点管坦克、金点管全团
    if (sw) { c.fillStyle = 'rgba(120,20,10,.72)'; c.fillRect(bx, by - 1, bw, 13); txt(c, '吞 ' + Math.ceil(u.swal), bx + bw / 2, by + 9.5, '700 10px ' + FONT, '#ffd0b0', 'center', 2) }
    const mk = (R.splits || []).some(m => m.id === u.id) || (R.gather && R.gather.id === u.id); if (mk) { c.strokeStyle = 'rgba(255,214,102,' + (.6 + .4 * Math.sin(t * 9)) + ')'; c.lineWidth = 2; rr(c, f.x - 1, f.y - 1, f.w + 2, f.h + 2, 4); c.stroke() }
  }
}
/* 英雄卡点首领的失误格，画在首领血条左边。错一次亮一格，剩最后一格时外圈一闪一闪。 */
function khStrikeHud(c,G,x,y,t){
  // 前七王的三次容错只扩展显示，不改变队友原先的决策逻辑。
  const courtNight=G.night;
  const q=bpStrikes(G)||(G.heroic&&G.state==='play'&&courtNight?.court?.clock?{n:courtNight.faults||0,cap:ntFaultCap(G,courtNight)}:null);if(!q)return;
  c.save();
  for(let i=0;i<q.cap;i++){
    const X=x-i*17,used=i<q.n,last=q.n>0&&i===q.cap-1;
    c.beginPath();c.arc(X,y,6.6,0,TAU);
    c.fillStyle=used?'#c8321f':'rgba(14,13,12,.86)';c.fill();
    c.lineWidth=last?2:1.4;c.strokeStyle=last?'rgba(255,150,110,'+(.55+.45*Math.sin(t*7))+')':used?'#ffb39a':'#a08a62';c.stroke();
    if(used){
      c.beginPath();c.moveTo(X-2.8,y-2.8);c.lineTo(X+2.8,y+2.8);c.moveTo(X+2.8,y-2.8);c.lineTo(X-2.8,y+2.8);
      c.lineWidth=2;c.strokeStyle='#fff0dc';c.stroke()
    }
  }
  c.restore()
}
/* 该你嘲讽了：嘲讽键套一圈闪的金环，上面写「嘲讽！」（跟打断的提示一个样子） */
function khRaidNoteWidth() {
  return Math.min(LW-2*(SAFE.l+168), 2*(HUD.map.x-LW/2-6));
}
function khRaidNote(c,s,y,col) {
  const w=Math.min(c.measureText(s).width+22,khRaidNoteWidth());
  rr(c,LW/2-w/2,y,w,17,4); c.fillStyle='rgba(14,13,12,.85)'; c.fill(); c.strokeStyle='rgba(120,100,70,.8)'; c.lineWidth=1; c.stroke();
  c.textAlign='center'; c.fillStyle=col; c.fillText(s,LW/2,y+12.5,w-10);
}
// 三祝「同源」连着五秒没拉开，直接告诉坦克把自己手里这只往哪边拉。
function khBondPull(g){
  const p=g.player,M=g.m7,hold=isTank(g,p)&&M?.us.find(u=>u.alive&&!u.m7down&&u.m7link&&u.target===p.id),o=hold&&g.byId[hold.m7link];
  if(!o?.alive){if(M)M.khBond=0;return ''}
  M.khBond||=g.t;
  if(g.t-M.khBond<5)return '';
  return '把'+hold.name.split(' · ').pop()+'往'+khDir(o,hold)+'拉 · 现在伤害只算 '+Math.round(hold.m7k*100)+'%'
}
function khSkyHint(c,G){
  const B=G.boss,M=G.m7,main=B&&(B.m7c?B:B.m7main?G.byId[B.m7main]:null);
  /* —— 首领血条下面一行：现在在走哪样机制（乙：有状态栏时往下让 HUD.stH） —— */
  if (!B || !B.alive || !B.combat || !B.def.m7) return; let s = '', col = '#ffd766';
  // 只读本次首领的实际状态，避免把已撤销的减伤和固定击杀顺序显示给队伍。
  const phase=G.bp;
  if (B.m7h && phase?.id==='tq_xiangliu') {
    const n=m7HeadN(G,B),lead=phase.song?.lead;
    const cue=lead?.alive?'先杀金色领唱':lead?'领唱已断 · 齐啸减半':
      phase.necks.length?'踩断颈封头 · 离开养头':B.hp<=Math.ceil(B.hpMax*.25)?'转火本体':'砍头削血';
    s=n+' 头 · '+cue;col=lead?.alive?'#ffe578':n>=4?'#ff8a70':'#c8f0a0';
  } else if (phase?.id==='tq_chen' && main?.m7c) {
    const cues=[];
    if(phase.back)cues.push('回流离坛');
    if(phase.red)cues.push('染血用群疗');
    if(phase.deep)cues.push('沉水走动');
    s=cues.join(' · ')||(phase.lost.size?'留意承咒':'分开拉 · 选目标集火');
    const pull=khBondPull(G);if(pull){s=pull;col='#ffa68b'}
  } else if (phase?.id==='tq_ge') {
    if(B.m7arm)s='铁甲 · 装弩破甲 '+Math.ceil(B.m7arm.t)+'秒';
    else if(phase.duel)s=phase.duel.id===G.player.id?'横扫退 · 直刺闪 · 后撤追':'保护单挑者 · 坦克接亲卫';
    else if(phase.armor>0)s='准备装弩';
  } else if (phase?.id==='tq_chiyou') {
    const n=phase.posts.length-phase.taken.size;
    if(phase.open>0){s='破防 · 伤害全吃 '+Math.ceil(phase.open)+'秒';col='#ffe578'}
    else s=phase.bare?'兵器全碎 · 放开打':'铜头铁额 · 只吃'+Math.round(B.guardK*100)+'% · 剩 '+n+' 件兵器';
  }
  if (!s || B.m7c && !main) return; c.font = '600 11.5px ' + FONT; const y = (main && main.m7c ? 72 + (B.bc ? 18 : 0) : B.bc || (B.stun > 0 && B.act === 'stag') ? 50 : 32) + (HUD.stH || 0); khRaidNote(c,s,y,col);HUD.skyBottom=y+17;
}
function drawRaidHud(c, G, t) {
  if(G.landForces&&!G.seal&&!HUD.mapBig)khForceStrip(c,G);
  if(G.courtMarch&&!G.seal&&!G.night&&!HUD.mapBig)ntCourtStrip(c,G);
  if(G.m7&&!FX.banner&&!HUD.mapBig)khSkyHint(c,G);
  const R = G.r3, P = G.player, B = G.boss; if (!R) return;
  if (G.big && !khHasAtlas(G) && HUD.mapBig) drawRaidMap(c, G, raidBigMapRect(), true, t);      /* 点小地图放大 */
  if (B && B.alive && B.combat && !B.bc) {      // 首领血条底下一行：飞着、饿疯了、肚子里有人（首领飞上墙时镜头里看不见它）
    const s = B.fly ? (B.fly.land ? '要落下来了！' : '腾空 · 打不到 · 先打小怪 ' + Math.max(0, Math.ceil(B.fly.t))) : R.swal && R.swal.s === B.id ? '肚子里：' + (G.byId[R.swal.id] === P ? '你' : (G.byId[R.swal.id] || {}).name || '') + ' ' + Math.ceil(R.swal.t) : R.hunger && R.hunger.s === B.id ? '饥饿 · 全团越来越疼' : '';
    if (s) txt(c, s, LW / 2, 40 + (HUD.stH || 0), '700 12px ' + FONT, B.fly ? '#9fd8ff' : '#ff9a80', 'center', 3);
  }
  if (!P.alive) return;
  // 该按的那个键套一圈闪的环，下面写一个词。嘲讽是金环，减伤是蓝环。
  const press = (i, label, rgb, ink) => {
    const b = HUD.btn[i], pu = .5 + .5 * Math.sin(t * 12); if (i < 0 || !b) return;
    c.beginPath(); c.arc(b.x, b.y, b.r + 6 + pu * 5, 0, TAU); c.strokeStyle = 'rgba(' + rgb + ',' + (.6 + pu * .4) + ')'; c.lineWidth = 3.5; c.stroke(); rr(c,b.x-16,b.y+b.r-10,32,13,4); c.fillStyle='#55330c'; c.fill(); txt(c,label,b.x,b.y+b.r+.4,'700 11px '+FONT,ink,'center',2);
  };
  if (R.tauntMe) press(G.bar.findIndex(id => id === 'w_taunt' || id === 'pl_taunt'), '嘲讽', '255,215,102', '#ffe093');
  else press(khBraceKey(G, P), '减伤', '140,214,255', '#d8f2ff');
}
// 重击正冲着自己来，身上还没有减伤和盾：铁壁、圣佑哪个好了就圈哪个。
function khBraceKey(g, p) {
  if (!isTank(g, p) || p.shield > 0 || hasBuff(p,'wall') || hasBuff(p,'reflect') || hasBuff(p,'immune') || !khHeavyOn(g, p)) return -1;
  return g.bar.findIndex(id => (id === 'w_wall' || id === 'pl_ward' || id === 'pl_shield') && !(p.cds[id] > .4));
}


/* 马蹄印与摇杆保留 10 像素间隔。它在角色左手边，不占用技能、爆发或自动键。 */
function khMountBadge(c,g){
  const b=HUD.mount,on=khRider(g,g.player),blocked=khMountHalt(g);
  const status=!blocked&&g.kind==='field'&&khSelectedRide(CH)&&RS.get(g.player.id)?.khBoard?.caption;
  const ink=blocked?'#8b8172':on?'#ffe3a2':status?'#97ead7':'#d7c9aa';
  c.save();c.translate(b.x,b.y);c.globalAlpha=blocked?.58:JOY.on?.54:.9;
  c.fillStyle=on?'#392c1cdc':'#15120fd9';c.strokeStyle=on?'#b69968':'#726249';c.lineWidth=1.3;
  c.beginPath();c.arc(0,0,b.r,0,TAU);c.fill();c.stroke();
  c.beginPath();c.lineWidth=3.9;c.lineCap='square';c.strokeStyle=ink;
  c.moveTo(-6.6,2.1);c.bezierCurveTo(-11,-16,11,-16,6.6,2.1);c.stroke();
  c.fillStyle='#4c3822';for(let q=-1;q<=1;q+=2){c.fillRect(q*7-1,-3,1.7,1.7);c.fillRect(q*5-1,-9,1.7,1.7)}
  c.textBaseline='alphabetic';txt(c,status||blocked||(on?'下马':khSelectedRide(CH)?'上马':'坐骑'),0,status?12:14,'600 10px '+FONT,ink,'center',2.4);
  c.restore()
}

// 战斗显示只读取内核事件。传说护盾和普通盾分别计时，队伍框显示合计。
function khShieldNow(u,g) {return (g.night?.drake?ntDayWard(g,u):0)+khPathWallNow(g,u)+(u.shield||0)+(u.khUntil>g.t?u.khShell||0:0)+(u.khOrShT>g.t?u.khOrSh||0:0)}
function khLegendFX(g,e) {
  const p=g.player,t=g.byId[e.t]||p;
  if(p.flags?.khForm){
    if(e.key!==p.flags.khForm)return;
    if(e.kind!=='ward'&&e.kind!=='dawn')return khWeaponEvent(g,e,p,t)
  }
  if(e.kind==='charge'){
    const name=p.cls==='mage'?'潮汐':p.cls==='hunter'?'日炎':'山岳';
    ftext(p.x,p.y,utop(p)+13,name+' · '+e.pts,'#ffd592',12,{life:.68});
    return
  }
  const it=khLegendView(ITEM[p.flags?.khWeapon||KH_LEGEND[p.cls]],p);
  if(!it)return;
  const rgb=({ward:'137,244,213',dawn:'255,196,104',sun:'255,164,72',shade:'213,148,241',sea:'97,210,240'})[e.kind];
  if(!rgb)return;
  if(e.kind==='ward'){
    for(const u of g.party)if(u.alive&&u.khUntil>g.t){
      ring(u.x,u.y,42,20,.58,rgb,2);
      if(!FX.low&&u!==p)beam([p.x,p.y,35],[u.x,u.y,32],rgb,.22)
    }
  }else if(e.kind==='sea'){
    ring(e.x,e.y,138,20,.73,rgb,4);
    ring(e.x,e.y,10,138,.92,rgb,2);
    burst(e.x,e.y,10,16,'cyan',96,5,.8,76)
  }else{
    if(p!==t)beam([p.x,p.y,36],[e.x,e.y,utop(t)*.52],rgb,.29);
    ring(e.x,e.y,15,65,.46,rgb,3);
    burst(e.x,e.y,20,9,e.kind==='shade'?'violet':'gold',80,4,.54,35)
  }
  ftext(e.x,e.y,utop(t)+15,it.n,'#ffbc61',15,{life:1.2});
  sfx(e.kind==='ward'?'shield':e.kind==='dawn'?'heal':e.kind==='sea'?'ice':'hit',.68)
}

/* ================= 状态栏：首领 / 目标血条下面一行、主角血条上面一行（帮手「乙」，2026-12-15） =================
   玩家：「Boss 受到什么状态，看不到，应该在怪物血条下面，加一个状态栏。」「主角状态也应该有一个状态栏。」
   · 目标那行（stRowTarget，50_hud.js 首领大血条、野外小血条，40_render.js 双首领各一行）：
     左边是它自己的增益（狂暴、更凶 ×n、震怒 ×n、发狂、减伤、缩壳、鳞甲、腾空、火茧、盯上谁……，描金边），
     右边是挂在它身上的减益（破甲、毒、圣印、审判、减速、定身、冰寒、被嘲讽、眩晕、露出破绽……）：自己挂的亮，别人挂的暗一截（OWN_BUFF 以后 by 分得清）。
   · 主角那行（stRowMe，主角血条正上方）：左边增益（血怒 ×n、狂暴、圣盾、护盾、天赋的触发状态……，描金边），右边减益（描红边：中毒、减速、定身、破绽 ×n、
     碎骨、各种首领点名……；能驱散的右上角一个白点）。全队长期的增益（战吼、猎号、祝福……十分钟的）缩成最左边一个小图标，点开看全部。
   · 每个状态一个小圆牌（33_icon.js：技能、天赋自己的状态用原来那张画，名字跟技能、天赋里叫的一样；没有画的是 sx_ 开头的新画），
     右下角是层数，外圈一道亮弧是还剩的时间（总时长按见过的最长剩余时间算），最后 3 秒闪。一边放不下，最后一格折成「+n」。
   · 点一下图标：弹一张小卡（名字、层数、还剩几秒、谁挂的、一句说明）；再点同一个、点小卡、点别处都收起（点别处照常生效，不吞操作）。
     图标的点击范围只比图标大 3 像素，两行都在技能盘、摇杆够不着的地方（70_main.js 的 onDown 一行 statusTap）。
   · 只是画面：不改内核、不掷随机数，指纹不变。竞技场、战场有自己的一套提示（对手头顶的字、晕住了几秒），这里不画。 */
const ST_SZ = { tg: 19, me: 17 }, ST_GAP = 5;
const ST_TOT = new WeakMap(), ST_SHT = new WeakMap();      // 增减益对象 → 见过的最长剩余时间（当总时长画那道弧）；护盾按人记
function stTot(o, t, map) { const M = map || ST_TOT; if (!o || typeof o !== 'object') return t; const m = Math.max(M.get(o) || 0, t); M.set(o, m); return m }
const ST_TALC = {};
function stTal(flag) { if (flag in ST_TALC) return ST_TALC[flag]; let r = null; for (const id in TAL) if (TAL[id].flag === flag) { r = TAL[id]; break } return (ST_TALC[flag] = r) }
const stTN = (flag, def) => { const t = stTal(flag); return t ? t.n : def }, stTD = (flag, def) => { const t = stTal(flag); return t ? t.d : def || '' }, stTI = (flag, def) => { const t = stTal(flag); return t && ICO.has('tx_'+t.id) ? 'tx_'+t.id : t && t.ic ? t.ic : def };
const stSN = (id, def) => SK[id] ? SK[id].n : def, stSI = (id, def) => SK[id] && SK[id].ic ? SK[id].ic : def;
const stSD = id => { const s = SK[id]; return s && s.d ? s.d.split('。')[0] : '' };
const stR = v => Math.round(v), stPct = v => { const x = v * 100; return (Math.abs(x - Math.round(x)) < .05 ? Math.round(x) : x.toFixed(1)) + '%' };
function stWho(G, id) { if (!id) return ''; if (G.player && id === G.player.id) return '你'; const u = G.byId[id]; return u ? u.name.split(' · ').pop() : '' }
function stFlag(G, id, f) { const u = G.byId[id]; return u && u.flags ? u.flags[f] || 0 : 0 }
/* 毒的施法者带的天赋：蚀骨（挨他的伤害 +4%）、虚脱（它打人 −4%） */
function stPoisonX(G, b) { let x = ''; const a = stFlag(G, b.by, 't_venomdmg'), w = stFlag(G, b.by, 't_weaken'); if (a) x += '；挂毒的人打它 +' + 4 * a + '%'; if (w) x += '；它打人 −' + 4 * w + '%'; return x }
/* 首领身上某个机制的名字（找它数据里 k 对得上的那一条的 n） */
function stAbN(G, sid, ks, def) { const e = G.byId[sid]; if (e && e.def) for (const key in e.def) { const v = e.def[key]; if (Array.isArray(v)) for (const a of v) if (a && ks.indexOf(a.k) >= 0 && a.n) return a.n } return def }
/* 机制挂的毒（瘴气、疫气……）有的没记是谁的招：找场上活着的、会这一招的怪 */
function stDotN(G) { for (const e of G.units) if (e.alive && e.team === 1 && e.def && e.def.abil) for (const a of e.def.abil) if (a.k === 'dot' && a.n) return a.n; return '剧毒' }
/* —— 挂在 u.buffs 里的：名字、图标、增益还是减益、一句说明（b 是那一份，u 是身上挂着的人） —— */
const ST_BUFF = {
  khIgnite:{n:'余火',ic:'m_ignite',d:b=>'还将造成约 '+stR(b.pool)+' 点灼烧伤害。再次命中会累加剩余伤害。'},
  poison: { n: (b, u, G) => { const s = G.byId[b.by]; return s && s.cls === 'rogue' ? stSN('r_poison', '淬毒') : s && s.cls === 'hunter' ? stTN('venomshot', '毒箭') : '中毒' }, ic: 'poison', d: (b, u, G) => '每秒约 ' + stR(b.dps) + ' 点毒伤' + (b.n > 1 ? '（' + b.n + ' 层叠在一起算）' : '') + stPoisonX(G, b) },
  bleed: { n: '流血', ic: 'bite', d: b => '契兽撕开的口子：每秒约 ' + stR(b.dps) + ' 点伤害' },
  w_tear: { n:'撕裂', ic:'wartear', d:'持续流血 15 秒，每 3 秒受到一次物理伤害。可与重伤同时生效。' },
  w_deep: { n:'重伤', ic:()=>stTI('t_sunder5','wartear'), st:1, d:b=>'重伤 '+b.n+' 层，每秒受到物理伤害。直接暴击可叠加到 3 层。' },
  sear: { n: () => stTN('sear', '灼痕'), ic: () => stSI('p_smite', 'smite'), d: b => '圣火烧着：每秒约 ' + stR(b.dps) + ' 点伤害' },
  drain: { n: () => stSN('p_drain', '灼魂'), ic: () => stSI('p_drain', 'drain'), d: b => '每秒约 ' + stR(b.dps) + ' 点伤害，一半回到施法的人身上' },
  pyro: { n: '炎爆灼烧', ic: () => stSI('m_pyro', 'pyro'), d: b => '炎爆留下的火：每秒约 ' + stR(b.dps) + ' 点伤害' },
  t_burn: { n: () => stTN('t_firering', '炎环') + '灼烧', ic: 'firering', d: b => '炎环点着的火：每秒约 ' + stR(b.dps) + ' 点伤害' },
  sunder: { n: () => stTN('sunder', '破甲'), ic: 'sx_sunder', st: 1, d: (b, u, G) => b.n + ' 层：' + (G.player && b.by === G.player.id ? '你' : '挂它的人') + '对它的伤害 +' + 5 * b.n + '%；断岳每层再 +20%' },
  seal: { n: () => stTN('seal', '圣印'), ic: 'sx_seal', st: 1, d: (b, u, G) => b.n + ' 层（最多 3 层）：' + (G.player && b.by === G.player.id ? '你' : '挂它的人') + '用审判引爆，每层多打一截' },
  judged: { n: () => stSN('pl_judge', '审判'), ic: () => stSI('pl_judge', 'judge'), d: '刚挨了审判：受到的伤害 +8%' },
  root: { n: '定身', ic: 'sx_root', d: (b, u) => u.team === 0 ? '脚被缠住，走不动（还能放技能）' : '脚被缠住，走不动' },
  slow: { n: '减速', ic: 'sx_slow', d: (b, u) => u.team === 0 ? '走路慢四成' : '走路慢四成，跑不掉' },
  chill: { n: '冰寒', ic: 'ice', d: '身上结了一层霜：法师的碎冰、冰心打它更疼' },
  taunt: { n: '被嘲讽', ic: 'taunt', d: (b, u, G) => '只能打' + (stWho(G, b.by) || '嘲讽它的人') },
  hot: { n: (b, u, G) => { const s = G.byId[b.by]; return s && s.cls === 'priest' && b.hps < 100 * (s.pow || 1) ? stSN('p_bloom', '回春') : stSN('p_hot', '抚慰') }, ic: 'hot', good: 1, d: b => '每秒回约 ' + stR(b.hps) + ' 点血' },
  t_sprout: { n: () => stTN('t_sprout', '春芽'), ic: 'bloom', good: 1, d: b => '每秒回约 ' + stR(b.hps) + ' 点血，到时候再冒一口约 ' + stR(b.pop || 0) + ' 点' },
  evade: { n: () => stSN('r_evade', '闪避'), ic: 'evade', good: 1, d: '近身攻击打不中你' },
  wl_rot: { n: (b, u, G) => stWlN(G, b), ic: 'wl_rot', d: '持续掉血，命中那一下也疼。急速越高跳得越快。' },
  wl_pain: { n: (b, u, G) => stWlN(G, b), ic: 'wl_pain', d: (b, u, G) => '持续掉血，现在已经涨到 +' + Math.round(KH_WL.pain.grow * 100 * (b.g || 0)) + '%，最多 +' + Math.round(KH_WL.pain.grow * 100 * KH_WL.pain.cap) + '%。断之前续上就不会掉。' },
  wl_soul: { n: (b, u, G) => stWlN(G, b), ic: 'wl_soul', d: (b, u, G) => '持续掉血，蚀骨、苦痛合计跳 4 次就多跳 1 次。' },
  wl_husk: { n: (b, u, G) => (b.by === G.player.id ? '' : stWho(G, b.by) + '的') + '生魂', ic: 'wl_husk', st: 1, d: (b, u, G) => '剥下 ' + khWlHusks(G, u, b.by) + ' 道，最多 3 道，各待 8 秒。每道把这里受到的诅咒伤害再反馈 ' + stPct(khWlBack(G, G.byId[b.by] || G.player)) + '。' },
  wall: { n: () => stSN('w_wall', '铁壁'), ic: () => stSI('w_wall', 'wall'), good: 1, d: '受到的伤害减半' },
  reflect: { n: () => stSN('w_reflect', '盾反'), ic: () => stSI('w_reflect', 'reflect'), good: 1, d: '近身挨的打减半，这一半弹回去' },
  khFrenzy: { n:'狂乱', ic:'flame', good:1, d:'连续两次直接暴击，普通攻击速度提高 25%。' },
  berserk: { n: () => stSN('w_rage', '狂暴'), ic: () => stSI('w_rage', 'rage'), good: 1, d: '攻击快三成、暴击 +30%' },
  immune: { n: () => stSN('pl_shield', '圣盾'), ic: () => stSI('pl_shield', 'aegis'), good: 1, d: '不受任何伤害' },
  flurry: { n: () => stSN('r_flurry', '疾风'), ic: () => stSI('r_flurry', 'flurry'), good: 1, d: (b, u) => '技能不耗能量' + (u.flags && u.flags.t_windshadow ? '；伤害 +12%，每一刀先绕到背后' : '') },
  bell: { n: () => stSN('p_bell', '金钟'), ic: () => stSI('p_bell', 'bell'), good: 1, d: '受到的伤害 −60%' },
  shcrit: { n: () => stTN('shcrit', '影袭'), ic: 'shadow', good: 1, d: '影步后 4 秒内提高暴击率' },
  mount: { n: () => stSN('w_mount', '镇岳'), ic: () => stSI('w_mount', 'wall'), good: 1, d: '身边队友挨的打三成转到你身上，你自己只挨六成' },
  t_war: { n: '战意', ic: 'shout', good: 1, d: (b, u) => '引爆了破甲：伤害 +' + 3 * ((u.flags && u.flags.t_warpath) || 1) + '%' },
  t_storm: { n: () => stSN('m_storm', '九霄'), ic: () => stSI('m_storm', 'chain'), good: 1, d: () => stSD('m_storm') },
  t_ray: { n: () => stSN('pl_ray', '陨光'), ic: () => stSI('pl_ray', 'judge'), good: 1, d: '裁决伤害 +40%、每下叠两层圣印' },
  t_locust: { n: () => stSN('h_locust', '飞蝗'), ic: () => stSI('h_locust', 'rain'), good: 1, d: '朝目标那一片不停放箭，能边走边放' },
  t_harm: { n: () => stTN('t_holyarmor', '圣甲'), ic: 'st_arm', good: 1, st: 1, d: (b, u) => b.n + ' 层：受到的伤害 −' + b.n * ((u.flags && u.flags.t_holyarmor) || 1) + '%' },
  t_glide: { n: () => stTN('t_shadowenergy', '掠影'), ic: 'st_regen', good: 1, d: (b, u) => '伤害 +' + 5 * ((u.flags && u.flags.t_shadowenergy) || 1) + '%' },
  t_frenzy: { n: '契兽狂咬', ic: 'paw', good: 1, d: '契兽咬得快一倍' },
  t_corona: { n: () => stSN('pl_corona', '日冕'), ic: () => stSI('pl_corona', 'dawn'), good: 1, d: '圣疗不用读条、不耗法力，每一下溅给身边的队友' },
  t_bguard: { n: () => stTN('t_blinkguard', '雷遁'), ic: () => stTI('t_blinkguard', 'blink'), good: 1, d: (b, u) => '受到的伤害 −' + 8 * ((u.flags && u.flags.t_blinkguard) || 1) + '%' },
  t_bastion: { n: () => stTN('t_bastion', '砺盾'), ic: 'bash', good: 1, d: (b, u) => '受到的伤害 −' + 4 * ((u.flags && u.flags.t_bastion) || 1) + '%' },
  t_army: { n: () => stSN('w_army', '破军'), ic: () => stSI('w_army', 'army'), good: 1, d: '断岳不耗怒气' },
  t_snake: { n: () => stTN('t_snake', '蛇行'), ic: 'roll', good: 1, d: (b, u) => '受到的伤害 −' + 8 * ((u.flags && u.flags.t_snake) || 1) + '%' },
  dot: { n: (b, u, G) => (b.a && b.a.n) || stDotN(G), ic: 'sx_plague', disp: 1, d: b => '每秒掉 ' + stPct(b.pct) + ' 的血；牧师的「' + stSN('p_purify', '净化') + '」' + (b.fei ? '、治疗圣骑士的「' + stSN('pl_light', '圣疗') + '」能解。解完脚下冒疫云，不解会传给身边两人' : '能驱散') },
  burn: { n: '星火灼烧', ic: 'sx_burn', st: 1, d: b => b.n + ' 层：再踩进星火里，挨的伤害 ×' + (1 + b.n) },
  gnaw: { n: b=>b.drake?'碎甲':'碎骨', ic: 'sx_gnaw', st: 1, d: b => b.drake?b.n+' 层。两层换坦，三层撕裂，四层仍在扛龙时受到的治疗降低 75%。':b.n + ' 层：首领每口越咬越疼——层数高了该换另一个坦克接' },
  scar: { n: '破绽', ic: 'sx_scar', st: 1, d: b => b.n + ' 层：一分钟里再吃该躲的，第四下起每多一层多挨一截（60 秒散）' },
};
// 同一个目标上可能有好几个术士的咒。别人的写明是谁的，图标也暗一截（stIcon）
const stWlN = (G, b) => (b.by === G.player.id ? '' : (stWho(G, b.by) || '别的术士') + '的') + SK[b.id].n;
const stV = (v, b, u, G) => typeof v === 'function' ? v(b, u, G) : v;
/* 叠层的状态（u.stk，一个人同时只有一种） */
const ST_STK = { fury: ['fury', 'flame'], charge: ['charge', 'quick'], glow: ['t_glow', 'dawn'], spring: ['t_spring', 'hot'], bond: ['t_bond', 'paw'] };
// 只在实际装上且已解锁的键能接管提示时收起副本和野外的重复提示。
function stKeyShown(g,id){
  const i=g.bar?.indexOf(id);
  return i>=0&&i<SK_SLOTS&&g.player.sk?.[i]===id&&!khPvpG(g)
}
const stMineStack=e=>e.own&&(e.k.startsWith('sunder:')||e.k.startsWith('seal:'));
/* —— 收集：一个人身上现在的状态。mode 'tg'（顶上的目标）或 'me'（主角） —— */
function stCollect(G, u, mode) {
  const P = G.player, L = [], add = e => { if (e.t > 0) e.T = Math.max(e.T || 0, e.t); L.push(e) };
  if(mode==='me' && u===P && G.khProc){
    const addProc=(q)=>{if(q)add({k:'khProc:'+q.id,n:q.name+(q.id==='r_step'?'':' · '+SK[q.id].n),ic:SK[q.id].ic,t:q.left,T:q.dur,good:true,st:q.stacks,stk:q.stacks>1,d:q.desc})};
    const stock=G.khPathState?.active;
    if(stock){for(const id in stock)addProc(khProcView(G,id))}else addProc(khProcView(G));
  }
  for (const b of u.buffs) {
    const D = ST_BUFF[b.id]; if (!D) continue; const own = b.by === undefined || b.by === P.id;
    add({ k: b.id + ':' + (b.by || 0), n: stV(D.n, b, u, G), ic: stV(D.ic, b, u, G), good: mode === 'me' ? !!D.good : false, st: b.n || 0, stk: D.st, t: b.t, T: stTot(b, b.t), own, by: b.by, d: stV(D.d, b, u, G), disp: D.disp });
  }
  if (u.stun > 0 && !u.fly && !u.m6egg && !(u.down > 0)) add({ k: 'stun', n: u.act === 'stag' ? '失衡' : '眩晕', ic: 'sx_stun', good: false, t: u.stun, T: stTot(u, u.stun, ST_STUNT), own: true, d: u.team === 0 ? '晕住了，动不了、放不了技能' : '晕住了，动不了、读不了条——趁机打' });
  if (mode === 'me') stCollectMe(G, u, add); else stCollectFoe(G, u, add);
  return L;
}
const ST_STUNT = new WeakMap();
/* 主角：叠层、护盾、天赋触发、怒溢、首领点名、全队长期增益 */
/* @include ui/orange-states.js */
/* @include ui/core-states.js */
function stCollectMe(G, u, add) {
  if(u.cls==='warrior'&&khWarSudden(G,u))add({k:'khSudden',n:'猝死',ic:'warexec',good:true,t:u.khSuddenUntil-G.t,T:8,
    d:'手动按下斩杀，无视目标血量，按 50 怒气结算且不消耗怒气。'});
  const main=khCollectCore(G,u,add);
  if(!main&&u.cls==='rogue'&&u.cp>0&&u.lv>=SK.r_exec.lv&&!stKeyShown(G,'r_exec'))
    add({k:'combo',n:'连击点',ic:'exec',good:true,st:u.cp,stk:1,d:'处决会花光连击点，花得越多伤害越高。'});
  for(const e of khPathBits(G,u))add(e);
  const id=u.sk?.[SK_SLOTS], burst=SK[id], left=burst?.burst && khBurstLeft(G);
  if(left>0)add({k:'burst:'+id,n:burst.n+' · 爆发',ic:burst.ic,good:true,t:left,T:burst.dur,d:burst.d});
  if(G.night?.drake){
    const d=G.night.drake;
    if(d.scorch>G.t)add({k:'ntScorch',n:'咆哮灼伤',ic:'flame',good:false,t:d.scorch-G.t,T:2.7,d:'受到的治疗降低 28%。'});
    if(ntDayWard(G,u)>0)add({k:'ntSunWard',n:'晨光守护',ic:'ward',good:true,t:d.wardEnd-G.t,T:9,d:'剩余吸收量 '+stR(ntDayWard(G,u))+'。'});
  }
  if(khPathWallNow(G,u)>0){const w=u.khPathWall;add({k:'khPathWall',n:w.name,ic:'ward',good:true,t:w.until-G.t,T:w.dur,d:'还能吸收 '+stR(w.amount)+' 点伤害，先于普通护盾结算。'})}
  if(u.khShell>0&&u.khUntil>G.t)add({k:'khShell',n:'传说护盾',ic:'ward',good:true,t:u.khUntil-G.t,T:6,d:'还可吸收 '+stR(u.khShell)+' 点伤害，普通护盾在其后结算。'});
  if(u.flags?.khForm)khWeaponStatus(G,u,add);
  const soul=u.flags?.khForm?null:u.khSoul;
  if(soul?.points&&u.flags?.khLegend){
    const cls=u.flags.khLegend,it=ITEM[KH_LEGEND[cls]],time=cls==='mage'?Math.max(0,soul.last+5-G.t):0;
    add({k:'khCharge',n:it.n,ic:cls==='hunter'?'aim':cls==='mage'?'gem':'ward',good:true,st:soul.points,stk:true,t:time,T:time?5:0,d:it.legendText})
  }
  if(soul?.cd>G.t&&u.flags?.khLegend){
    const it=ITEM[KH_LEGEND[u.flags.khLegend]];
    add({k:'khRest',n:it.n+' · 冷却',ic:'sx_stun',good:true,t:soul.cd-G.t,T:12,d:it.legendText})
  }
  if (u.wl?.preyT > G.t) add({ k: 'wlPrey', n: '凶威', ic: 'wl_pounce', good: true, t: u.wl.preyT - G.t, T: 6, d: '自己的异兽打突袭过的那个目标，伤害提高 15%。' });
  if (u.stk && u.stk.n > 0 && main?.n !== stkName(u.stk.id)) { const S = ST_STK[u.stk.id] || [u.stk.id, 'gem']; add({ k: 'stk:' + u.stk.id, n: typeof stkName === 'function' && stkName(u.stk.id) || stTN(S[0], u.stk.id), ic: stTI(S[0], S[1]), good: true, st: u.stk.n, stk: 1, t: u.stk.t, T: stTot(u.stk, u.stk.t), d: stTD(S[0]) }) }
  if (u.shield > 0) add({ k: 'shield', n: '护盾', ic: 'ward', good: true, t: u.shieldT, T: stTot(u, u.shieldT, ST_SHT), d: '还能挡约 ' + stR(u.shield) + ' 点伤害' });
  if (u.hot && u.flags && u.flags.hotstreak) add({ k: 'hotstreak', n: stTN('hotstreak', '连珠'), ic: stSI('m_pyro', 'pyro'), good: true, d: '下一发炎爆无需读条。' });
  if (u.steady && u.flags && u.flags.steady) add({ k: 'steady', n: stTN('steady', '蓄势'), ic: 'aim', good: true, d: stTD('steady') });
  if (u.cls === 'warrior' && u.role === 'dps' && u.lv >= WAR_OVF.lv && u.res >= WAR_OVF.at) add({ k: 'overflow', n: '怒溢', ic: 'sx_overflow', good: true, d: '怒气 ' + WAR_OVF.at + ' 以上：普通攻击自动多耗 ' + WAR_OVF.cost + ' 怒气、多砍一截' });
  stMarks(G, u, add);
  const pb = G.pb || {}; for (const k in pb) if (pb[k] > 0 && SK[k]) add({ k: 'pb:' + k, n: SK[k].n, ic: SK[k].ic, good: true, long: true, t: pb[k], T: Math.max(600, pb[k]), d: stSD(k) });
}
/* 首领点了谁（各个副本、团本的机制各存各的，找 u 的 id） */
function stMarks(G, u, add) {
  const id = u.id, mk = (k, n, t, dur, d, ic) => add({ k: 'mk:' + k, n, ic: ic || 'sx_mark', good: false, t: t > 0 ? t : 0, T: dur || t || 0, mark: 1, d });
  for (const m of G.marks || []) if (m.id === id) mk('marks', m.n || '点名', m.t, m.dur, '点名了：带着它跑开，别炸到身边的人');
  const R = G.r3; if (R) {
    for (const m of R.splits || []) if (m.id === id) mk('split', stAbN(G, m.s, ['split3'], '噬义'), m.t, m.dur, '站到首领身边该站的那一侧，等队友过来分摊');
    if (R.gather && R.gather.id === id) mk('gather', R.gather.n || '坍缩', R.gather.t, R.gather.dur, '走到首领背后，全团跟过来一起分摊');
    if (R.eat && R.eat.id === id) mk('eat', R.eat.n || '噬心', R.eat.t, R.eat.dur, '治疗加在你身上会被吃掉一部分');
    if (R.swal && R.swal.id === id) mk('swal', R.swal.n || '吞噬', R.swal.t, R.swal.dur, '被吞进肚子里：每秒掉血，等队友把它打吐出来', 'sx_swal');
  }
  const M4 = G.m4; if (M4) {
    if (M4.chain && (M4.chain.a === id || M4.chain.b === id)) mk('chain', (M4.chain.A && M4.chain.A.n) || '桎梏', M4.chain.t, M4.chain.dur, '跟另一个人锁在一起：往相反的方向拉开', 'sx_chain');
    if (M4.dive && M4.dive.v === id) mk('dive', (M4.dive.a && M4.dive.a.n) || '潜渊', 0, 0, '它从水下冲你来了：快让开');
    if (M4.charm && M4.charm.v === id) mk('charm', (M4.charm.a && M4.charm.a.n) || '媚眼', M4.charm.t, 0, '被迷住了：会慢慢走过去被吸一口——队友贴着你就醒', 'sx_charm');
    if (M4.grab && M4.grab.v === id) mk('grab', (M4.grab.a && M4.grab.a.n) || '擒拿', M4.grab.t, M4.grab.dur, '被抓住了：队友打够它的血就放开', 'sx_swal');
  }
  const M5 = G.m5; if (M5 && M5.bone && M5.bone.h === id) mk('bone', (M5.bone.a && M5.bone.a.n) || '雷骨', M5.bone.t, 0, '雷骨在你手上：拿久了越来越疼，传给下一个人');
  const M6 = G.m6; if (M6 && M6.trail && M6.trail.id === id) mk('trail', (M6.trail.a && M6.trail.a.n) || '循迹', 0, 0, '它盯着你的脚印追过来：带着它绕开人群', 'sx_eye');
  const M7 = G.m7; if (M7) {
    for (const T of M7.teth || []) if (T.a === id || T.b === id) mk('teth', (T.ab && T.ab.n) || '羽线', T.t, T.dur, '跟另一个人连着线：按线的颜色拉开或靠拢', 'sx_chain');
    if (M7.gore && M7.gore.id === id) mk('gore', (M7.gore.a && M7.gore.a.n) || '抵角', 0, 0, '它要冲你撞过来：让被派去的人挡在前面', 'sx_eye');
    if (M7.gore && M7.gore.c === id) mk('gorec', '接' + ((M7.gore.a && M7.gore.a.n) || '抵角'), 0, 0, '派你去挡：站到它和被盯的人中间');
    if (M7.duel && M7.duel.id === id) mk('duel', (M7.duel.a && M7.duel.a.n) || '单挑', M7.duel.t, M7.duel.dur, '被拉进圈里单挑：它这会儿更凶');
  }
  const Y = G.yd; if (Y) {
    if (Y.sludge && Y.sludge.id === id) mk('sludge', Y.sludge.n || '喷泥', Y.sludge.t, Y.sludge.dur, '点名了：站到首领背后，等全队进线分摊');
    if (Y.twin && Y.twin.id === id) mk('twin', stAbN(G, Y.twin.s, ['twin'], '点名'), Math.max(0, Y.twin.end - G.t), 0, '两只头冲你来：别站在别人身边');
  }
  for (const w of G.units) if (w.alive && w.team === 1 && w.def && w.def.orb && w.orbT === id) mk('orb' + w.id, (w.name || '').split(' · ').pop() + '追着你', 0, 0, '它追着你：带到首领身边去打爆，别撞到人群里', 'sx_eye');
  for (const e of G.units) if (e.alive && e.fix && e.fix.id === id) mk('fix' + e.id, (e.fix.a && e.fix.a.n) || '盯上', e.fix.t, e.fix.a && e.fix.a.t, '被' + (e.name || '').split(' · ').pop() + '盯上了：它追着你打——风筝它，别站着挨', 'sx_eye');
}
// 狂暴以后多久全团倒下，状态图标和屏幕中间的大字共用。团本只有英雄八个首领有时钟，规则在 raid/duties.js。
function khEnrageNote(G){return G.raid?KH_HEROIC.grace+' 秒内打不死，全团倒下':''}
/* 首领、精英自己的状态（狂暴、更凶、减伤……）：不在 buffs 里，散在单位的字段和各个机制里 */
function stCollectFoe(G, e, add) {
  const g = (k, n, ic, d, o) => add(Object.assign({ k, n, ic, good: true, own: true, d }, o || {})), b = (k, n, ic, d, o) => add(Object.assign({ k, n, ic, good: false, own: true, d }, o || {}));
  if (e.enr) {
    const note=khEnrageNote(G);
    g('enr', '狂暴', 'sx_enrage', '时间到了：打人伤害 ×2.5'+(note?'。'+note:''));
  }
  if (e.stacks > 0) g('wail', '震怒', 'sx_wail', e.stacks + ' 层：每层打人 +6%（一共 +' + stR((Math.pow(1.06, e.stacks) - 1) * 100) + '%）', { st: e.stacks, stk: 1 });
  { const k = (e.dmgK || 1) / (e.enr ? 2.5 : 1) / Math.pow(1.06, e.stacks || 0); if (k > 1.005) g('fierce', '更凶', 'sx_fierce', '打人更疼：伤害 ×' + k.toFixed(2) + '（没处理好的机制、倒下的同伴、单挑……让它越打越凶）', { badge: '×' + (k >= 1.95 ? k.toFixed(1) : k.toFixed(2).replace(/0$/, '')) }) }
  if (e.frz) g('frz', '发狂', 'sx_frenzy', '血量到线发狂了：攻击快五成');
  if (e.fly) g('fly', '腾空', 'sx_fly', e.fly.land ? '要落下来了！落点会砸一圈' : '飞上去了，打不到——先打小怪');
  if (e.m6egg) g('egg', '火茧', 'sx_egg', '化成了火茧：时间到之前把它打破，不然它带着更多血重生', { t: e.m6egg.t, T: e.m6egg.dur });
  if (e.down > 0) g('down', '垂死', 'sx_down', '打不动了：另一只也倒下才真死', { t: e.down });
  if (e.guardK > 0 && e.khArmor) g('guard', e.khArmor, 'sx_guard', '受到的伤害只算 ' + stPct(e.guardK) + '——捅碎他的兵器就松一层');
  else if (e.guardK > 0) { const tw = G.twins && G.twins.indexOf(e) >= 0, n = tw ? '护羽' : e.veil ? (e.veil.a && e.veil.a.n) || '护幕' : '有帮手护着', why = tw ? '先打另一只' : e.veil ? '把护着它的' + e.veil.n + ' 个东西打掉' : '先打死身边的帮手'; g('guard', n, 'sx_guard', '受到的伤害只算 ' + stPct(e.guardK) + '——' + why, e.veil ? { t: e.veil.t, T: e.veil.dur } : null) }
  if (e.m5k > 0) g('shell', '缩壳', 'sx_shell', '缩进壳里：只挨 ' + stPct(e.m5k) + '，打它的人挨回一半——先停手', e.bc && e.bc.id === 'm5shell' ? { t: Math.max(0, e.bc.dur - e.bc.t), T: e.bc.dur } : null);
  if (e.m6fl) g('scale', '鳞甲', 'sx_scale', '一身鳞甲只露一面：打在鳞甲上只算三成半——绕到鳞缝那一面打');
  if (e.m7k > 0 && e.m7k < 1) g('m7k', e.m7c ? '同源' : '首护身', 'sx_guard', '受到的伤害只算 ' + stPct(e.m7k) + (e.m7c ? '——把三个祝拉开' : '——先打它的头'));
  if (e.fix) { const t = G.byId[e.fix.id]; g('fix', (e.fix.a && e.fix.a.n) || '盯上', 'sx_eye', '盯着' + (t ? (t === G.player ? '你' : t.name) : '一个人') + '追打，别的人它不理', { t: e.fix.t, T: e.fix.a && e.fix.a.t }) }
  { const R = G.r3; if (R && R.hunger && R.hunger.s === e.id) g('hunger', '饥饿', 'sx_hunger', '饿疯了：全团挨的打越来越疼——快打死它') }
  if (e.vulnT > 0 && e.vulnK > 1) b('vuln', '露出破绽', 'sx_vuln', '受到的伤害 ×' + e.vulnK + '——趁现在打', { t: e.vulnT, T: stTot(e, e.vulnT, ST_VULT) });
}
const ST_VULT = new WeakMap();
/* —— 画 —— */
function stBegin() { if (HUD.stF !== NOW) { HUD.stF = NOW; HUD.stHit = []; HUD.stH = 0 } }
const stOn = G => G && G.kind !== 'arena' && G.kind !== 'bg';
/* 一个图标：小圆牌、边（增益金、主角的减益红、目标的减益墨色）、外圈剩余时间的亮弧、右下角层数 */
function stIcon(c, e, x, y, sz, mode) {
  const dim = mode === 'tg' && !e.good && !e.own, R = sz / 2 + .6;      // 别人挂的：暗一截
  c.globalAlpha = dim ? .5 : 1;
  drawSkillTile(c, e.ic || 'gem', x, y, sz / 27, '#e8d8ac');
  const base = e.good ? 'rgba(170,130,50,.95)' : mode === 'me' ? 'rgba(150,40,28,.95)' : 'rgba(10,8,6,.95)', hi = e.good ? '#ffd766' : mode === 'me' ? '#ff6a50' : '#f4ead4';
  c.beginPath(); c.arc(x, y, R, 0, TAU); c.lineWidth = 2; c.strokeStyle = base; c.stroke();
  if (!e.quiet && e.t > 0 && e.T > 0) { const f = Math.max(0, Math.min(1, e.t / e.T)), blink = e.T >= 4 && e.t < 3 && Math.sin(NOW * 14) < 0; if (!blink) { c.beginPath(); c.arc(x, y, R, -PI / 2, -PI / 2 + TAU * f); c.lineWidth = 2; c.strokeStyle = hi; c.stroke() } }
  else { c.beginPath(); c.arc(x, y, R, 0, TAU); c.lineWidth = 1.2; c.strokeStyle = hi; c.globalAlpha *= .75; c.stroke(); c.globalAlpha = dim ? .5 : 1 }
  const s = e.badge || (e.st > 1 || (e.st > 0 && e.stk) ? String(e.st) : '');
  if (s) txt(c, s, x + sz / 2 + 2, y + sz / 2 + 2, '700 ' + (sz >= 17 ? 10.5 : 9.5) + 'px ' + FONTN, e.good ? '#ffe9a8' : '#fff', 'right', 2.6);
  if (e.disp) { c.beginPath(); c.arc(x + sz / 2 - 1, y - sz / 2 + 1, 2.6, 0, TAU); c.fillStyle = '#f4f8ff'; c.fill(); c.lineWidth = 1; c.strokeStyle = '#2a4a8a'; c.stroke() }
  c.globalAlpha = 1;
}
/* 一行：增益从左往右、减益从右往左；全队长期增益缩成最左边一个小图标；放不下的那一边最后一格折成「+n」。返回这一行占的高度（没有状态是 0） */
function stRow(c, G, u, L, x, yc, w, mode) {
  const sz = ST_SZ[mode], slot = sz + ST_GAP, longs = L.filter(e => e.long), goods = L.filter(e => e.good && !e.long), bads = L.filter(e => !e.good);
  if (!L.length) return 0;
  if (mode === 'tg') {
    const priority=e=>stMineStack(e)?2:e.own?1:e.k.startsWith('wl_')?-1:0;      // 别的术士的咒排到最后，先折进 +n
    bads.sort((a,b)=>priority(b)-priority(a))
  }
  else {
    const priority=e=>e.mark?2:e.disp?1:0;
    bads.sort((a,b)=>priority(b)-priority(a));
    // 按实际可见格数居中。长期增益合占一格，溢出折成 +n 后不留半格空隙。
    const slots=Math.min(goods.length+bads.length+(longs.length?1:0),Math.floor((w+ST_GAP)/slot));
    const width=slots*slot-ST_GAP;
    x+=(w-width)/2;w=width;
  }
  const cap = Math.max(2, Math.floor((w + ST_GAP) / slot)) - (longs.length ? 1 : 0), half = Math.ceil(cap / 2);
  // 点名和可驱散效果排在折叠格之前，优先占用普通增益的位置。
  const urgent=mode==='me'?bads.filter(e=>e.mark||e.disp).length:0;
  const nb=Math.min(bads.length,Math.max(half,cap-goods.length,Math.min(cap-(goods.length?1:0),urgent+1))),ng=Math.min(goods.length,cap-nb);
  const hit = (e, hx, list) => HUD.stHit.push({ x: hx, y: yc, r: sz / 2 + 3, e, u: e.focus??u.id, mode:e.focus!=null?'tg':mode, list });
  let lx = x + sz / 2;
  if (longs.length) {      // 全队长期增益：小一号，右下角写个数
    const e = longs[0], s2 = sz * .78; c.globalAlpha = .9; drawSkillTile(c, e.ic, lx, yc, s2 / 27, '#e8d8ac'); c.beginPath(); c.arc(lx, yc, s2 / 2 + .5, 0, TAU); c.lineWidth = 1.4; c.strokeStyle = 'rgba(216,180,100,.8)'; c.stroke(); c.globalAlpha = 1;
    if (longs.length > 1) txt(c, String(longs.length), lx + s2 / 2 + 2, yc + s2 / 2 + 2, '700 9px ' + FONTN, '#ffe9a8', 'right', 2.4);
    hit({ k: 'pblist', n: '全队增益 · 自动续期', good: true, long: true, d: '' }, lx, longs); lx += slot;
  }
  const fold = (list, shown, hx) => { const rest = list.slice(shown); c.beginPath(); c.arc(hx, yc, sz / 2, 0, TAU); c.fillStyle = 'rgba(20,18,16,.88)'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(200,190,170,.7)'; c.stroke(); txt(c, '+' + rest.length, hx, yc + 3.6, '700 10px ' + FONTN, '#f0e6d0', 'center'); hit({ k: 'more:' + (rest[0].good ? 'g' : 'b'), n: '还有 ' + rest.length + ' 个', good: rest[0].good, d: '' }, hx, rest) };
  for (let i = 0; i < ng; i++) { const hx = lx + i * slot; if (i === ng - 1 && goods.length > ng) { fold(goods, ng - 1, hx); break } stIcon(c, goods[i], hx, yc, sz, mode); hit(goods[i], hx) }
  for (let i = 0; i < nb; i++) { const hx = x + w - sz / 2 - i * slot; if (i === nb - 1 && bads.length > nb) { fold(bads, nb - 1, hx); break } stIcon(c, bads[i], hx, yc, sz, mode); hit(bads[i], hx) }
  return sz + 6;
}
/* 顶上目标那一行：y 是血条框的下沿。返回占的高度，也记在 HUD.stH（读条、机制提示往下让） */
function stRowTarget(c, G, u, x, y, w) {
  stBegin(); if (!stOn(G) || !u || !u.alive) return 0;
  const h = stRow(c, G, u, stCollect(G, u, 'tg'), x, y + 3 + ST_SZ.tg / 2, w, 'tg'); HUD.stH = Math.max(HUD.stH || 0, h); return h;
}
// 完整状态仍供详情和战斗查询，绘制时只留一份。猝死的免费计时只在可按时才画在斩杀键上。
function stOnDial(g,p,e,used){
  if(e.k.startsWith('burst:'))return true;
  if(e.k.startsWith('khProc:'))return stKeyShown(g,e.k.slice(7));
  if(e.k==='hotstreak')return stKeyShown(g,'m_pyro');
  if(e.k==='khSudden'){
    for(const cell of used)if(cell.k==='khOr:warrior1'&&cell.label==='猝死')return true;
    return stKeyShown(g,'w_rend')&&khWarExecute(g,p,g.byId[p.target])&&khKeyLive(g,p,'w_rend');
  }
  return false
}
/* 主角状态以血条为中线。核心增益固定贴着血条，日常的小圆圈单独居中排在它上面，圆圈增减不会推走核心。 */
function stRowMe(c, G, P, x, y, w) {
  stBegin(); if (!stOn(G) || !P || !P.alive) return 0;
  const list=stCollect(G,P,'me'),{up,used}=khCoreStates(c,P,list,x+w/2,y,w);
  const icons=list.filter(e=>!used.has(e)&&!stOnDial(G,P,e,used));
  // 首领血条固定在顶部时，转火小怪可能看不到自己的破甲、圣印。只补当前目标缺的那一个，点击仍查看该目标。
  const foe=G.byId[P.target],id=P.cls==='warrior'?'sunder':P.cls==='paladin'?'seal':null;
  if(id&&foe?.alive&&foe.team!==P.team&&hasBuff(foe,id,P.id)?.t>0){
    const k=id+':'+P.id;
    if(!HUD.stHit.some(h=>h.mode==='tg'&&h.u===foe.id&&h.e.k===k)){
      const e=stCollect(G,foe,'tg').find(e=>e.k===k);
      if(e)icons.unshift({...e,good:true,focus:foe.id})
    }
  }
  return up+stRow(c,G,P,icons,x,y-3-ST_SZ.me/2-up,w,'me');
}
/* @include ui/warlock-hud.js */
/* @include ui/dot-keys.js */
// 只让亮面覆盖实际血量与资源，末端空槽保持暗色。
function hudMeterFill(c,x,y,w,h,f,color){
  const filled=w*Math.max(0,Math.min(1,f));
  c.save();
  rr(c,x,y,w,h,2);c.clip();
  c.fillStyle='#23232a';c.fillRect(x,y,w,h);
  c.fillStyle=color;c.fillRect(x,y,filled,h);
  const light=c.createLinearGradient(x,y,x,y+h);
  light.addColorStop(0,'rgba(255,255,220,.22)');
  light.addColorStop(.45,'rgba(255,255,220,.03)');
  light.addColorStop(1,'rgba(0,0,0,.23)');
  c.fillStyle=light;c.fillRect(x,y,filled,h);
  c.restore()
}
/* —— 点一下看说明 —— */
function statusTap(p) {
  if (!stOn(G)) return false;
  for (const h of HUD.stHit || []) if (h.half ? Math.abs(p.x-h.x)<=h.half&&Math.abs(p.y-h.y)<=h.r : Math.hypot(p.x - h.x, p.y - h.y) <= h.r) {
    const T = HUD.stTip; HUD.stTip = T && T.k === h.e.k && T.u === h.u ? null : { k: h.e.k, u: h.u, mode: h.mode, x: h.x, y: h.y, at: NOW, snap: h.e, list: h.list || null }; sfx('click', .5); return true;
  }
  if (HUD.stTip) { const B = HUD.stTipBox; HUD.stTip = null; if (B && p.x >= B.x && p.x <= B.x + B.w && p.y >= B.y && p.y <= B.y + B.h) return true }
  return false;
}
const ST_PUN = '，。；：、）」！？… ';      // 这些字不放在一行的开头：挤回上一行
function stWrap(c, s, w) { const out = []; let line = ''; for (const ch of s) { if (line && c.measureText(line + ch).width > w && ST_PUN.indexOf(ch) < 0) { out.push(line); line = ch } else line += ch } if (line) { if (line.length === 1 && out.length) { const q = out[out.length - 1]; out[out.length - 1] = q.slice(0, -1); line = q.slice(-1) + line } out.push(line) } return out }      // 最后一行只剩一个字：从上一行挪一个字下来陪它
const stSec = t => t >= 60 ? Math.ceil(t / 60) + ' 分' : t >= 9.5 ? Math.ceil(t) + ' 秒' : t.toFixed(1) + ' 秒';
function drawStatusTip(c, G) {
  const T = HUD.stTip; HUD.stTipBox = null; if (!T || !stOn(G)) return;
  if (NOW - T.at > 6) { HUD.stTip = null; return }
  const u = G.byId[T.u]; let e = T.snap, gone = false;
  if (!T.list) { const L = u && u.alive ? stCollect(G, u, T.mode) : []; const now = L.find(x => x.k === T.k); if (now) { e = now; T.snap = now } else gone = true }
  const W = 214, F1 = '600 12px ' + FONT, F2 = '11px ' + FONT, lines = [];
  const core=!T.list && (e.minor || khCoreCell(e));      // 核心增益的数字写在第二行
  let head = e.n; if (!T.list && !core && (e.st > 1 || (e.st > 0 && e.stk))) head += '  ' + e.st + ' 层'; if (e.badge) head += '  ' + e.badge;
  let sub = '';
  if (T.list) { c.font = F2; for (const x of T.list) lines.push(x.n + (x.st > 1 ? ' ' + x.st + ' 层' : '') + (x.t > 0 ? '  ' + stSec(x.t) : '')) }
  else {
    if (gone) sub = '已经没了'; else if (core) sub = (e.label===e.n?'现在 ':e.label+' · ')+e.value+(e.t>0&&!/秒/.test(e.value)?' · 还剩 '+stSec(e.t):'');
    else if (e.t > 0) sub = '还剩 ' + stSec(e.t);
    if (T.mode === 'tg' && e.by !== undefined && !e.good) sub += (sub ? ' · ' : '') + stWho(G, e.by) + '挂的';
    if (e.disp) sub += (sub ? ' · ' : '') + '能驱散';
    c.font = F2; for (const l of stWrap(c, e.d || '', W - 16)) lines.push(l);
  }
  const H = 24 + (sub ? 15 : 0) + lines.length * 15 + 4, top = T.mode === 'tg', bx = Math.max(SAFE.l + 6, Math.min(LW - SAFE.r - W - 6, T.x - W / 2)), by = top ? T.y + ST_SZ.tg / 2 + 8 : T.y - ST_SZ.me / 2 - 8 - H;
  rr(c, bx, by, W, H, 6); c.fillStyle = 'rgba(14,13,12,.94)'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = e.good ? '#b89a55' : '#a8483a'; c.stroke();
  c.fillStyle = 'rgba(14,13,12,.94)'; c.beginPath(); if (top) { c.moveTo(T.x - 6, by + .5); c.lineTo(T.x, by - 6); c.lineTo(T.x + 6, by + .5) } else { c.moveTo(T.x - 6, by + H - .5); c.lineTo(T.x, by + H + 6); c.lineTo(T.x + 6, by + H - .5) } c.fill();
  txt(c, head, bx + 9, by + 17, F1, e.good ? '#ffe2a0' : '#ffb8a8');
  let yy = by + 17; if (sub) { yy += 15; txt(c, sub, bx + 9, yy, F2, gone ? '#8a8272' : '#c8bea8') }
  for (const l of lines) { yy += 15; txt(c, l, bx + 9, yy, F2, '#ece4d2') }
  HUD.stTipBox = { x: bx, y: by, w: W, h: H };
}


function khBannerText(c,g,b,sc) {
  const side=HUD.frames[Math.min(g.party.length,10)-1]||HUD.frames[0], mid=LW/2;
  const max=Math.max(96,2*Math.min(mid-side.x-side.w-10,(g.big||g.five||g.kind==='field'?HUD.map.x:LW-SAFE.r-60)-mid-10));
  let lines=[b.s],size=19;
  c.font='700 19px '+FONTS;
  if(c.measureText(b.s).width>max || b.s.length>22) {
    const split=[...b.s.matchAll(/：|——|，| · |！/g)].map(m=>m.index+m[0].length).filter(i=>i>=2&&i<b.s.length-1).sort((x,y)=>Math.abs(x-b.s.length/2)-Math.abs(y-b.s.length/2))[0]||Math.ceil(b.s.length/2);
    lines=[b.s.slice(0,split),b.s.slice(split)];
  }
  b.tall=lines.length>1;
  const w0=Math.max(1,...lines.map(x=>c.measureText(x).width));
  size=Math.min(size*sc,19*max/w0,lines.length>1?17:21);
  c.font='700 '+size.toFixed(2)+'px '+FONTS;
  const w=w0*size/19+32,grad=c.createLinearGradient(mid-w/2,0,mid+w/2,0);
  grad.addColorStop(0,'#0000');grad.addColorStop(.12,'#000a');grad.addColorStop(.88,'#000a');grad.addColorStop(1,'#0000');
  c.fillStyle=grad;c.fillRect(mid-w/2,66,w,lines.length===2?47:29);
  lines.forEach((line,i)=>txt(c,line.trim(),mid,86+i*21,c.font,b.col,'center',3.5));
}

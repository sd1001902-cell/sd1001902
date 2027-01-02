/* @include ui/scroll.js */
/* ================= 页面：选角色、建角色、主城、角色面板、对话、掷点（网页元素，叠在画布上面） =================
   规矩：能画出来的不写字。人有立绘，怪有画像，装备、技能、天赋、属性都有图标；说明文字只在点了以后出现在底下那一条里。 */
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
let UI_T = 0, SCREEN = 'title', SEL = 0, MENU_TAB = 'char', ITEM_SEL = null, SK_SEL = 0, TAL_SEL = '', Q_SEL = '', NPC_ON = null, DEL_ARM = 0;
const NEW = { fac: 'seal', sex: 'male', cls: 'warrior' };
function uiShow(id) {
  if(id)khRollYield();
  KH_FLOW=null;
  if(id&&SCREEN==='play'&&G){
    khReleaseControls(id==='guide');
    if(khTownField(G))$('#khToast')?.classList?.remove('visible')
  }
  if((id||'play')!==SCREEN)khPaintMode='';
  for(const e of $$('.scr'))e.classList.toggle('on',e.id==='s-'+id);
  if((id||'play')!==SCREEN)UI_T=performance.now();
  SCREEN=id||'play'
}
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
function flushLights(c) { c.globalCompositeOperation = 'lighter'; for (const l of LIGHTS) { c.globalAlpha = Math.min(1, l.a); c.drawImage(GLOW[l.c] || GLOW.white, l.x - l.r, l.y - l.r, l.r * 2, l.r * 2) } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; LIGHTS.length = 0 }
/* 立绘：不带 bust 是全身（种族的高矮看得出来），bust 是半身 */
function paintLook(cv, L, bust, a, glow) {
  khDressRepaint(cv,L,()=>paintLook(cv,L,bust,a,glow));
  const c = cv.getContext('2d'), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H);
  if (glow) { const g = c.createRadialGradient(W / 2, H * .5, 10, W / 2, H * .5, H * .7); g.addColorStop(0, 'rgba(78,70,58,.9)'); g.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H) }
  const {x,y,s}=KH_FUSION.frame(L,W,H,bust);
  if(L.dress===4&&khPeach.draw(c,x,y,s,{t:1.2,portrait:true,dir:1}))return;
  FIG.draw(c,x,y,L,{t:1.2,portrait:true,s,dir:1,noShadow:bust});
}
function paintPortrait(cv, L) { paintLook(cv, L, false, undefined, true) }
/* 怪的画像 */
function paintMob(cv, id) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, art = MOB[id].art, k = art[0]; c.clearRect(0, 0, W, H); LIGHTS.length = 0;
  const g = c.createRadialGradient(W / 2, H * .6, 4, W / 2, H * .6, H * .8); g.addColorStop(0, 'rgba(84,70,56,.85)'); g.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(W / 2, H * .86, W * .3, H * .07, 0, 0, TAU); c.fill();
  if(khBeastMotion.portrait(c,id,W,H))return;
  const portrait=khBestiary.find(id);
  if(portrait)khBestiary.portrait(c,portrait,W,H);
  else if (k === 'dy') { const bb = (KH_BRUSH4 && khPins4[art[1]] || dySprite(art[1],id).bb), box=KH_BRUSH4&&khFrame4[art[1]],u=(box?Math.min(W*.88/box[0],H*.76/box[1]):Math.min(W*.78/bb[2],H*.7/bb[3]))/DY_K; drawDy(c, W / 2, H * .86, art[1], { variant:id,s: u, dir: 1, t: 1 }) }
  else if (k === 'dyb') { const bb = dyBossBox(art[1]), box=KH_BRUSH4&&khFrame4[art[1]],u=(box?Math.min(W*.86/box[0],H*.74/box[1]):Math.min(W*.84/bb[2],H*.74/bb[3]))/DY_K; drawDyBoss(c, W / 2, H * .88, art[1], { variant:id,s: u, dir: 1, t: 1.2 }) }
  else if (k === 'beast') drawBeast(c, W * .47, H * .84, art[1], { s: Math.min(W / 60, H / 46), a: .42, t: 1, walk: .6, mv: 0 });
  else if (k === 'shard') drawShard(c, W / 2, H * .86, { s: Math.min(W / 46, H / 50), t: 1,mother:id==='shardmom', idx: 1 });
  else if (k === 'golem') drawGolem(c, W / 2, H * .94, { s: KH_BRUSH4?Math.min(H*.88/175,W*.88/146):H * .9 / 165, a: PI / 2 - .3, t: 1, act: '', at: 9 });
  else { const L = LOOK[art[1]], u = Math.min(H * .8 / (FIG.height(L.B) + FIG.top(L) - L.B.hd), W / (KH_BRUSH4?86:44)); FIG.draw(c, W / 2 - 2 * u, H * .88, L, { t: 1, s: u, dir: 1, noShadow: 1 }) }
  flushLights(c);
}
/* 装备图标：每件装备一张小图（画法在 33_icon.js 的 ICO.item；it 是整件装备的数据）。调用方式没变 */
function drawItemIcon(c, it, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); ICO.item(c, it); c.restore() }
/* 界面上的小图标：属性、按钮、提示 */
const UI_COL = { hp: '#d85a4a', pow: '#e0b860', arm: '#9fb2c6', crit: '#f0d060', il: '#58c060', gold: '#e8c860', xp: '#a882f0', day: '#f0a050', pot: '#e06a58', gate: '#e8d8ac', dg: '#8fe2ff', shop: '#e8c860', mark: '#ffd766', zone: '#ff6040' };
function drawUiIcon(c, k, x, y, s, col) {
  if (ICO.hasUi(k)) { c.save(); c.translate(x, y); c.scale(s, s); ICO.ui(c, k, col || UI_COL[k], !!ICON_DIM[col]); c.restore(); return }      /* 画成跟技能图标一套的小图（33_icon.js 的 UIP）；下面的线条记号留着当兜底 */
  c.save(); c.translate(x, y); c.scale(s, s); col = col || UI_COL[k] || '#d8cfbd'; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
  const L = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke() }, soft = f => { c.globalAlpha *= .3; f(); c.fill(); c.globalAlpha /= .3; f(); c.stroke() };
  switch (k) {
    case 'hp': soft(() => { c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-14, 0, -10, -12, 0, -4); c.bezierCurveTo(10, -12, 14, 0, 0, 10); c.closePath() }); break;
    case 'pow': c.lineWidth = 2.4; L(-9, 9, 8, -8); L(9, 9, -8, -8); c.lineWidth = 1.8; L(-10, 3, -4, 9); L(10, 3, 4, 9); break;
    case 'arm': soft(() => { c.beginPath(); c.moveTo(-9, -9); c.lineTo(9, -9); c.lineTo(9, 1); c.quadraticCurveTo(8, 8, 0, 12); c.quadraticCurveTo(-8, 8, -9, 1); c.closePath() }); break;
    case 'crit': c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(1.6, -1.6, 12, 0); c.quadraticCurveTo(1.6, 1.6, 0, 12); c.quadraticCurveTo(-1.6, 1.6, -12, 0); c.quadraticCurveTo(-1.6, -1.6, 0, -12); c.fill(); break;
    case 'il': soft(() => { c.beginPath(); c.moveTo(-11, -5); c.lineTo(8, -5); c.lineTo(11, -1); c.lineTo(3, 1); c.lineTo(3, 6); c.lineTo(8, 10); c.lineTo(-8, 10); c.lineTo(-3, 6); c.lineTo(-3, 1); c.lineTo(-11, -1); c.closePath() }); break;
    case 'gold': case 'shop': soft(() => { c.beginPath(); c.arc(0, 0, 10, 0, TAU) }); c.lineWidth = 1.6; c.strokeRect(-3.2, -3.2, 6.4, 6.4); break;
    case 'xp': soft(() => { c.beginPath(); c.moveTo(0, -11); c.lineTo(10, 1); c.lineTo(4, 1); c.lineTo(4, 10); c.lineTo(-4, 10); c.lineTo(-4, 1); c.lineTo(-10, 1); c.closePath() }); break;
    case 'day': c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); for (let i = 0; i < 8; i++) { const a = i * PI / 4; L(Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 11.5, Math.sin(a) * 11.5) } break;
    case 'char': c.beginPath(); c.arc(0, -6, 4.6, 0, TAU); c.fill(); soft(() => { c.beginPath(); c.moveTo(-9, 11); c.quadraticCurveTo(-9, 0, 0, 0); c.quadraticCurveTo(9, 0, 9, 11); c.closePath() }); break;
    case 'bag': soft(() => { c.beginPath(); c.moveTo(-9, -3); c.lineTo(9, -3); c.lineTo(10, 10); c.lineTo(-10, 10); c.closePath() }); c.beginPath(); c.arc(0, -3, 5.5, PI, TAU); c.stroke(); L(-3, 3, 3, 3); break;
    case 'skill': soft(() => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 5 : 11.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r) } c.closePath() }); break;
    case 'tal': L(0, 11, 0, 0); L(0, 0, -8, -6); L(0, 0, 8, -6); for (const [px, py] of [[0, 11], [-8, -7], [8, -7], [0, -1]]) { c.beginPath(); c.arc(px, py, 2.8, 0, TAU); c.fill() } break;
    case 'quest': soft(() => { c.beginPath(); c.moveTo(-7, -11); c.lineTo(7, -11); c.lineTo(7, 9); c.quadraticCurveTo(4, 12, 0, 9); c.quadraticCurveTo(-4, 6, -7, 9); c.closePath() }); c.lineWidth = 1.5; L(-3.5, -5, 3.5, -5); L(-3.5, -1, 3.5, -1); L(-3.5, 3, 1, 3); break;
    case 'set': c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.stroke(); c.lineWidth = 2.6; for (let i = 0; i < 8; i++) { const a = i * PI / 4; L(Math.cos(a) * 8.5, Math.sin(a) * 8.5, Math.cos(a) * 11.5, Math.sin(a) * 11.5) } break;
    case 'gate': soft(() => { c.beginPath(); c.moveTo(-9, 11); c.lineTo(-9, -3); c.quadraticCurveTo(0, -14, 9, -3); c.lineTo(9, 11); c.closePath() }); c.lineWidth = 1.5; L(0, -8, 0, 11); L(-4.5, -6, -4.5, 11); L(4.5, -6, 4.5, 11); break;
    case 'dg': soft(() => { c.beginPath(); c.moveTo(-10, 11); c.lineTo(-8, -6); c.lineTo(-3, -11); c.lineTo(4, -11); c.lineTo(9, -5); c.lineTo(10, 11); c.closePath() }); c.beginPath(); c.moveTo(-3.5, 11); c.lineTo(-3.5, 1); c.quadraticCurveTo(0, -4, 3.5, 1); c.lineTo(3.5, 11); c.closePath(); c.fill(); break;
    case 'joy': c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.stroke(); c.beginPath(); c.arc(3, -3, 5, 0, TAU); c.fill(); break;
    case 'btn': c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.stroke(); L(-5, 5, 5, -5); L(2, -5, 5, -5, 5, -2); break;
    case 'cast': c.strokeRect(-11, -4, 22, 8); c.fillRect(-11, -4, 13, 8); break;
    case 'mark': c.lineWidth = 3.4; L(0, -11, 0, 3); c.beginPath(); c.arc(0, 9, 2.2, 0, TAU); c.fill(); break;
    case 'zone': c.globalAlpha *= .35; c.beginPath(); c.ellipse(0, 2, 11, 7, 0, 0, TAU); c.fill(); c.globalAlpha /= .35; c.beginPath(); c.ellipse(0, 2, 11, 7, 0, 0, TAU); c.stroke(); L(0, -11, 0, -3); L(-3, -6, 0, -3, 3, -6); break;
    case 'five': for (const [px, py, r] of [[0, -5, 4], [-8, 1, 3.2], [8, 1, 3.2]]) { c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill() } c.beginPath(); c.moveTo(-6, 11); c.quadraticCurveTo(-6, 2, 0, 2); c.quadraticCurveTo(6, 2, 6, 11); c.closePath(); c.fill(); break;
    case 'dice': c.strokeRect(-9, -9, 18, 18); for (const [px, py] of [[-4, -4], [4, 4], [0, 0], [4, -4], [-4, 4]]) { c.beginPath(); c.arc(px, py, 1.7, 0, TAU); c.fill() } break;
    case 'skull': soft(() => { c.beginPath(); c.arc(0, -2, 9, PI * .85, PI * 2.15); c.lineTo(5, 10); c.lineTo(-5, 10); c.closePath() }); c.beginPath(); c.arc(-3.5, -2, 2.2, 0, TAU); c.arc(3.5, -2, 2.2, 0, TAU); c.fill(); break;
    case 'time': soft(() => { c.beginPath(); c.moveTo(-7, -11); c.lineTo(7, -11); c.lineTo(0, 0); c.lineTo(7, 11); c.lineTo(-7, 11); c.lineTo(0, 0); c.closePath() }); break;
    case 'auto': c.beginPath(); c.arc(0, 0, 9, .5, PI * .9); c.stroke(); c.beginPath(); c.arc(0, 0, 9, PI + .5, PI * 1.9); c.stroke(); L(-8, 5, -9, 9, -4, 8); L(8, -5, 9, -9, 4, -8); break;
    case 'pot': drawIcon(c, 'potion', 0, 0, 1, col); break;
  }
  c.restore();
}
function paintIcons(root) {
  for (const cv of root.querySelectorAll('canvas[data-it]')) {
    const base=ITEM[cv.dataset.it], it=cv.dataset.formTi!=null?khLegendFormView(base,+cv.dataset.formTi):khLegendView(base,CH);
    if(cv.khOrGleam){cv.khOrGleam.cancel();cv.khOrGleam=null}
    if(!it)continue;
    const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);
    drawItemIcon(c,it,cv.width/2,cv.height/2,cv.width/28);
    // 三阶藏器在面板打开时亮两次。小格子、低画质和升阶演出保留静态图。
    if(it.khOrange&&CH?.cls===it.setCls&&khOrTier(CH,it.id)===3&&cv.width>=56&&cv.animate&&
      !SAVE.set.low&&SAVE.set.quality!==2&&!FX.low&&KH_DETAIL&&!cv.closest?.('.jOrRise')&&!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){
      const soft='brightness(1) drop-shadow(0 0 0 transparent)',hot='brightness(1.18) drop-shadow(0 0 3px '+it.look.pal[3]+'88)';
      cv.khOrGleam=cv.animate([{filter:soft},{filter:hot,offset:.38},{filter:soft}],{duration:1750,easing:'ease-in-out',iterations:2});
    }
  }
  for (const cv of root.querySelectorAll('canvas[data-sk]')) { const sk = SK[cv.dataset.sk], c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawIcon(c, cv.dataset.art || sk.ic, cv.width / 2, cv.height / 2, cv.width / 28, cv.dataset.col || cv.dataset.tone || sk.col) }
  for (const cv of root.querySelectorAll('canvas[data-ic]')) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawIcon(c, cv.dataset.ic, cv.width / 2, cv.height / 2, cv.width / 28, cv.dataset.col || '#e8d8ac') }
  for (const cv of root.querySelectorAll('canvas[data-ui]')) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); drawUiIcon(c, cv.dataset.ui, cv.width / 2, cv.height / 2, cv.width / 30, cv.dataset.col) }
  for (const cv of root.querySelectorAll('canvas[data-mob]')) paintMob(cv, cv.dataset.mob);
  /* data-look="职业|种族|阵营" 后面可以再跟一段：|me 是玩家自己（按身上的装备画）；|b等级:名字 是电脑队友（按等级配的那一身，跟场上一个样） */
  for (const cv of root.querySelectorAll('canvas[data-look]')) { const [k, r, f, w] = cv.dataset.look.split('|'), L = w === 'me' && CH ? heroLook(CH) : w && w[0] === 'b' ? heroLook({ kind: 'bot', cls: k, race: r, fac: f, lv: parseInt(w.slice(1)) || 1, name: w.slice(w.indexOf(':') + 1) }) : w?.startsWith('n:') ? mkLook(k,r,f,0,w.slice(2)) : mkLook(k,r,f); paintLook(cv, L, cv.dataset.bust === '1', undefined, cv.dataset.glow === '1') }
  /* data-wear="装备 id"：玩家换上这一件的样子（掉落牌上用） */
  for (const cv of root.querySelectorAll('canvas[data-wear]')) { const it = ITEM[cv.dataset.wear]; if (!it || !CH) continue; const eq = Object.assign({}, CH.eq); eq[it.slot] = it.id; const L = WEAR.look(CH.cls, CH.race, CH.fac, eq, CH); paintLook(cv,L,it.slot==='head') }
  for (const cv of root.querySelectorAll('canvas[data-city]')) paintCityThumb(cv, cv.dataset.city);
  for (const cv of root.querySelectorAll('canvas[data-spr]')) { const c = cv.getContext('2d'), sp = cv.dataset.spr === 'gate' ? spr('gate', () => bakeGate(1.6)) : PIC_SPR[cv.dataset.spr] ? spr('pic_' + cv.dataset.spr, PIC_SPR[cv.dataset.spr]) : spr('relic', () => bakeRelic(2)), k = Math.min(cv.width / sp.cv.width, cv.height / sp.cv.height) * .92; const g = c.createRadialGradient(cv.width / 2, cv.height * .6, 4, cv.width / 2, cv.height * .6, cv.height * .8); g.addColorStop(0, 'rgba(84,70,56,.85)'); g.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(sp.cv, (cv.width - sp.cv.width * k) / 2, (cv.height - sp.cv.height * k) / 2, sp.cv.width * k, sp.cv.height * k) }
}
const cvs = (attr, w, h, cls) => '<canvas ' + attr + ' width="' + w * 2 + '" height="' + (h || w) * 2 + '" style="width:' + w + 'px;height:' + (h || w) + 'px"' + (cls ? ' class="' + cls + '"' : '') + '></canvas>';
const tile = (ui, label, val, cls) => '<div class="tile' + (cls ? ' ' + cls : '') + '">' + cvs('data-ui="' + ui + '"', 20) + '<span><small>' + label + '</small><b>' + val + '</b></span></div>';
const itName = id => '<span class="q' + ITEM[id].q + '">' + khLegendView(ITEM[id],CH).n + '</span>';
function itStats(it) { return khItemLines(it,CH) }
function itDesc(it) { return khGearInfo(CH,it) }
const itTile = (id, sm) => '<span class="rw q' + ITEM[id].q + '">' + cvs('data-it="' + id + '"', sm ? 20 : 26) + khLegendView(ITEM[id],CH).n + '</span>';
/* 空位用装备与坐骑的原画作预览。点击预选图中的阵营、性别和职业，创建时都可切换。 */
const KH_TITLE_RIDERS=[
 ['warrior','male','seal','horse','#793f2d','#ffc566'],
 ['mage','female','star','kunpeng','#23465f','#80deff'],
 ['hunter','female','seal','deer','#275043','#e7e39a'],
 ['priest','male','star','fox','#643349','#ffc7c0'],
 ['paladin','female','seal','baize','#77572c','#ffe09a'],
 ['rogue','male','star','nightwolf','#453360','#c9acff'],
 ['warlock','male','seal','starstag','#33264f','#c8a2ff'],
 ['warrior','female','star','emberwing','#6c332b','#ffa886']
];
function khTitlePortrait(cv,i) {
  if(!cv?.getContext)return;
  const c=cv.getContext('2d'),[cls,sex,fac,ride,bg,light]=KH_TITLE_RIDERS[i];
  const w=cv.width,h=cv.height,rand=mkRng(863+i);
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#151315');sky.addColorStop(.54,bg);sky.addColorStop(1,'#151211');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.save();c.scale(w/340,h/374);
  const moonX=194+rand()*39,moonY=91+rand()*16;
  const halo=c.createRadialGradient(moonX,moonY,12,moonX,moonY,191);
  halo.addColorStop(0,light+'62');halo.addColorStop(1,light+'00');c.fillStyle=halo;c.fillRect(0,0,340,365);
  c.fillStyle=light+'88';c.beginPath();c.arc(moonX,moonY,47,0,TAU);c.fill();
  for(let j=0;j<48;j++){
    const x=rand()*340,y=rand()*160;
    c.fillStyle=light+(j%3===1?'98':'5b');c.fillRect(x,y,1.6,1.6);
    if(j%11===0){c.fillRect(x+.4,y-4,.9,9);c.fillRect(x-3,y+.4,7,.9)}
  }
  for(let j=0;j<4;j++){
    c.fillStyle=['#19141e58','#1b1821a1','#11151eda','#131318'][j];
    c.beginPath();c.moveTo(-5,350);
    for(let x=-5;x<382;x+=18+rand()*25)c.lineTo(x,132+j*47+rand()*48-Math.abs(x-170)*.26);
    c.lineTo(360,365);c.lineTo(-5,365);c.fill()
  }
  c.fillStyle='#362924';c.beginPath();c.ellipse(168,311,190,38,0,0,TAU);c.fill();
  c.fillStyle=light+'24';c.beginPath();c.ellipse(168,305,158,24,0,0,TAU);c.fill();
  // 没有套装的职业穿普通装备，不借别人的专属外观
  const gear=KH_PATTERN[cls]?{weapon:KH_LEGEND[cls]||'set3_'+cls+'_weapon'}:WEAR.setEq(cls,2,24);
  if(KH_PATTERN[cls])for(const s of KH_WEAVE_PARTS)if(s)gear[s]='set'+(i%2+1)+'_'+cls+'_'+s;
  const L=WEAR.look(cls,khBodyRace(fac),fac,gear,{sex});
  khDrawRider(c,164,301,L,{dir:1,t:1.2,s:2.28,walk:1.2},ride);
  const fog=c.createLinearGradient(0,311,0,374);fog.addColorStop(0,'#18141000');fog.addColorStop(1,'#181410');
  c.fillStyle=fog;c.fillRect(0,311,340,63);
  c.restore()
}
/* —— 选角色 —— */
function buildTitle() {
  khRestoreButton();
  const box = $('#slots'); box.innerHTML = ''; if (SEL >= SAVE.chars.length) SEL = Math.max(0, SAVE.chars.length - 1); DEL_ARM = 0;
  // 存档中角色的顺序不变。空栏优先展示尚未创建的职业，点开仍可自由选职。
  const count=SAVE.chars.length,slots=Math.max(count,CHAR_MAX);
  const owned=new Set(SAVE.chars.map(ch=>ch.cls));
  const previews=[],alternates=[];
  KH_TITLE_RIDERS.forEach(([cls],i)=>{
    (owned.has(cls)?alternates:previews).push(i);
    owned.add(cls);
  });
  previews.push(...alternates);
  for (let i = 0; i < slots; i++) {
    const ch = SAVE.chars[i], d = document.createElement('button');
    if (ch) { d.className = 'card' + (i === SEL ? ' sel' : ''); d.innerHTML = '<canvas class="pt" width="260" height="380"></canvas><div class="cn">' + esc(ch.name) + '</div><div class="cs">' + ch.lv + ' 级 ' + (khHasSex(ch) ? khSexLabel(ch) + ' · ' : '') + clsN(ch.cls, ch.fac) + '<br><span style="color:' + FAC[ch.fac].col2 + '">' + FAC[ch.fac].n + '</span>' + '</div>'; d.onclick = () => { sndInit(); sfx('click'); SEL = i; buildTitle() } }
    else {
      const preview=previews[i-count], [cls,sex,fac]=KH_TITLE_RIDERS[preview];
      d.className='card empty khNew';
      d.innerHTML='<canvas class="khTitleArt" width="340" height="374"></canvas><span class="khCall">＋ 新建角色</span><small>'+clsN(cls,fac)+' · '+CLS[cls].roleN+'</small>';
      khTitlePortrait(d.querySelector('.khTitleArt'),preview);
      d.onclick=()=>{sndInit();sfx('click');Object.assign(NEW,{cls,sex,fac});openCreate()}
    }
    box.appendChild(d); if (ch) paintPortrait(d.querySelector('.pt'), khDressPreview(ch,heroLook(ch)));
  }
  const ch = SAVE.chars[SEL]; $('#tgo').disabled = false; $('#tgo').textContent=ch?(khHasSex(ch)?'进入游戏':'选择形象'):'创建角色'; $('#tdel').style.display = ch ? '' : 'none'; $('#tdel').textContent = '删除角色';
  $('#tnote').textContent=count>CHAR_MAX?'已保留旧档全部 '+count+' 人。少于 '+CHAR_MAX+' 人时可再新增。':
    '角色栏 '+count+' / '+CHAR_MAX+(count<CHAR_MAX?'　点空位新建，职业可自选。':'　角色栏已满。');
}
const NAMES = ['阿烈', '苍石', '白鸦', '铁眉', '青禾', '北辰', '霜刃', '乌云', '赤焰', '寒川', '灰羽', '石心', '长风', '夜雨', '星野', '荒牙', '木槿', '断河', '云起', '孤山'];
// 旧档逐角色确认。不提前 pickChar / saveGame，以免取消时改档或覆盖离线起点。
function khChooseSex(i) {
  const ch=SAVE.chars[i];
  if(!ch||khHasSex(ch)||khOtherSave())return;
  function choose(sex){
    if(SCREEN!=='pop'||SAVE.chars[i]!==ch||khHasSex(ch)||khOtherSave())return;
    ch.sex=sex;
    if(!khWriteDisk()){
      delete ch.sex;
      toast('形象未保存，请腾出空间后重试');
      return;
    }
    pickChar(i);
    khReturnFromRest();
  }
  const head=esc(ch.name)+' · '+ch.lv+' 级'+clsN(ch.cls,ch.fac);
  KhPlate.page('选择角色形象',{bg:'arch-'+ch.fac,seal:'形貌'},'<div class="khSexPick">'+
    ['male','female'].map(sex=>'<span>'+cvs('id="khOld'+sex+'"',118,176)+'<i>'+khSexLabel({sex})+'</i></span>').join('')+
    '</div><div class="note"><b>'+head+'</b><br>等级、装备和进度保留，原种族加成取消。<br>男女属性相同，选择后固定。</div>',[
    {t:'选男性',big:1,fn:()=>choose('male')},
    {t:'选女性',big:1,fn:()=>choose('female')},
    {t:'返回',fn:()=>{buildTitle();uiShow('title')}}
  ],'khSexPage');
  for(const sex of ['male','female']){
    const cv=$('#khOld'+sex);
    if(cv?.getContext)paintPortrait(cv,khDressPreview(ch,heroLook({...ch,sex})));
  }
}
function openCreate() { NEW.fac = NEW.fac || 'seal'; $('#cname').value = NAMES[Math.floor(Math.random() * NAMES.length)]; buildCreate(); uiShow('create') }
/* 建角色右边那张：现在的样子站前面，后面站着以后穿上精良装、高阶装的样子 */
function paintCreate(cv) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H);
  const g = c.createRadialGradient(W / 2, H * .5, 10, W / 2, H * .5, H * .7); g.addColorStop(0, 'rgba(78,70,58,.9)'); g.addColorStop(1, 'rgba(20,18,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  /* 前面：新角色穿的那身白装；后面两个小的：十级、二十级打完副本能穿成什么样 */
  for (const [t,x,y,k] of [[1,.81,.43,.36],[2,.81,.90,.36],[0,.335,.93,.65]]) {
    const L=WEAR.look(NEW.cls,khBodyRace(NEW.fac),NEW.fac,t===0?WEAR.setEq(NEW.cls,0):WEAR.setEq(NEW.cls,2,t===1?14:24),NEW);
    const {s}=KH_FUSION.frame(L,W*k,H*(t?.46:.94),false);
    FIG.draw(c,W*x,H*y,L,{t:1.2,portrait:true,s,dir:1});
  }
  c.textAlign = 'center'; c.font = '600 ' + Math.round(H * .059) + 'px ' + FONT; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.7)'; for (const [s2, y, col] of [['十级', .49, 'rgba(232,216,172,.95)'], ['二十级', .965, '#ffd766']]) { c.strokeText(s2, W * .8, H * y); c.fillStyle = col; c.fillText(s2, W * .8, H * y) }
}
function buildCreate() {
  if(!khHasSex(NEW)) NEW.sex='male';
  $('#cfac').innerHTML = Object.keys(FAC).map(k => '<button class="opt fc' + (k === NEW.fac ? ' on' : '') + '" data-k="' + k + '">' + cvs('data-city="' + k + '"', 150, 54) + '<b style="color:' + FAC[k].col2 + '">' + FAC[k].n + '<small>' + FAC[k].city + '</small></b><span>' + FAC[k].d + '</span></button>').join('');
  $('#csex').innerHTML = ['male','female'].map(sex => '<button class="opt' + (sex===NEW.sex?' on':'') + '" data-k="' + sex + '" aria-pressed="' + (sex===NEW.sex) + '">' + cvs('data-sexpic="'+sex+'"',70,66) + '<b>'+khSexLabel({sex})+'</b></button>').join('');
  $('#ccls').innerHTML = CLS_ALL.map(k => '<button class="opt pc' + (k === NEW.cls ? ' on' : '') + '" data-k="' + k + '">' + cvs('data-classpic="' + k + '"', 50, 62) + '<b>' + clsN(k, NEW.fac) + '</b><i class="role r-' + CLS[k].role + '">' + CLS[k].roleN + '</i></button>').join('');
  for (const [id, key] of [['#cfac', 'fac'], ['#csex', 'sex'], ['#ccls', 'cls']]) for (const b of $$(id + ' .opt')) b.onclick = () => { sfx('click'); NEW[key] = b.dataset.k; buildCreate() };

  const C = CLS[NEW.cls]; paintCreate($('#cport'));
  $('#cinfo').innerHTML = '<div class="cnm"><b>' + khSexLabel(NEW) + ' · ' + clsN(NEW.cls, NEW.fac) + '</b><span>' + AT_N[C.at] + ' · ' + C.roleN + '</span></div><div class="csk">' + C.sk.map(id => '<span>' + cvs('data-sk="' + id + '"', 26) + '<i' + (SK[id].n.length > 3 ? ' class="two"' : '') + '>' + SK[id].n + '</i></span>').join('') + '</div><p>' + C.intro + '</p>';
  paintIcons($('#s-create'));
  const base=khBodyRace(NEW.fac);
  for(const cv of $$('#csex canvas[data-sexpic]')){
    const sex=cv.dataset.sexpic;
    paintLook(cv,WEAR.look(NEW.cls,base,NEW.fac,WEAR.setEq(NEW.cls,0),{sex}),true,undefined,true);
  }
  for(const cv of $$('#ccls canvas[data-classpic]')){
    const cls=cv.dataset.classpic;
    paintLook(cv,WEAR.look(cls,base,NEW.fac,WEAR.setEq(cls,0),NEW));
  }
}
/* —— 主城 —— */
function hasDot() { return CH && (talLeft(CH) > 0 || CH.bag.some(id => isUp(CH, id))) }
// 副本只看等级，8 级开放。
function dgOpen() { return !!CH && CH.lv >= 8 }
/* @include ui/map-filters.js */
/* @include ui/menu-art/icons.js */
/* @include ui/menu-art/settings.js */
const TABS = [['char', '角色'], ['bag', '背包'], ['skill', '技能'], ['tal', '天赋'], ['quest', '任务'], ['set', '设置']];
function tabDot(k) { return k === 'tal' ? talLeft(CH) > 0 : k === 'bag' ? !!CH.khStash?.length || CH.bag.some(id => isUp(CH, id)) : false }
function buildCity() {
  const F = FAC[CH.fac], S = CITY_SPOT[CH.fac], cap = CH.lv >= LV_CAP;
  $('#ctop').innerHTML = '<b>' + esc(CH.name) + '</b><span>' + CH.lv + ' 级　' + khSexLabel(CH) + ' · ' + clsN(CH.cls, CH.fac) + '</span>' + (cap ? '<span class="dim">已满级</span>' : '<span class="xp"><i style="' + (khRestLeft(CH)?'background:#287cce;':'') + 'width:' + (CH.xp / xpNeed(CH.lv) * 100).toFixed(1) + '%"></i><em>' + num(CH.xp) + ' / ' + num(xpNeed(CH.lv)) + '</em></span>') + '<span class="rw gold">' + cvs('data-ui="gold"', 16) + num(CH.gold) + '</span><span id="cname2" style="color:' + F.col2 + '">' + F.n.split(' · ').pop() + ' · ' + F.city + '</span>';      /* 一行排开：经验数字写在条里，阵营只写「逐星 · 扶桑营」（61_city.js 的样式） */
  const pos = (id, p) => { const e = $(id); e.style.left = (p[0] * 100) + '%'; e.style.top = (p[1] * 100) + '%' };
  pos('#sp-gate', S.gate); pos('#sp-dg', S.dg); pos('#sp-shop', S.shop);
  $('#sp-gate').innerHTML = cvs('data-ui="gate"', 26) + '<span>出城<small>' + gateLabel(CH) + '</small></span>'+(CH.lv===1&&!Object.values(CH.qd||{}).some(Boolean)?'<i class="kh-first-gate">先从这里出城<br>找头上有「！」的队长<b>↓</b></i>':'');
  const open = dgOpen(), dgs = DG_LIST.filter(id => !dgWhy(id)); $('#sp-dg').className = 'spot' + (open ? '' : ' lock'); $('#sp-dg').innerHTML = cvs('data-ui="dg"' + (open ? '' : ' data-col="#8a8272"'), 26) + '<span>副本<small>' + (open ? (dgs.length > 1 ? DUNGEON[dgs[dgs.length - 1]].n + ' 等 ' + dgs.length + ' 个' : '五人 · ' + dgs.map(id => DUNGEON[id].n).join('')) : '8 级开放') + '</small></span>';      /* 小字一行写得下：能进的多了只写最新那个和个数 */      // 点开是选副本的牌（openDgPick）
  $('#sp-shop').innerHTML = cvs('data-ui="shop"', 26) + '<span>商人<small>药水 · 卖东西</small></span>';
  $('#cbar').innerHTML = '<button class="btn cb meet-gate" data-k="stone">'+cvs('data-ui="dg"',22)+'集合石</button>'+TABS.map(([k, n]) => '<button class="btn cb' + (tabDot(k) ? ' dot' : '') + '" data-k="' + k + '">' + cvs('data-ui="' + k + '"', 22) + n + '</button>').join('');
  for (const b of $$('#cbar .btn')) b.onclick = () => { sfx('click'); if(b.dataset.k==='stone')openMeetStone(null,()=>{buildCity();uiShow('city')});else openMenu(b.dataset.k) };
  arenaSpot();      // 竞技场的热点（65_arena.js）
  bgSpot();      /* 战场的热点（66_bg.js） */
  ksSpot();      /* 山海秘境的秘境碑（ui/keystone.js），没开放时不出现 */
  cityWeek();      /* 左上角的这周进度（ui/city.js） */
  socialCity();      /* 聊天、公会两个键，最新消息那一条（66_social.js） */
  cityLay();      /* 排版：热点牌、自己站哪、大屏不放大（61_city.js） */
  paintIcons($('#s-city'));
}
/* —— 面板：角色、背包、技能、天赋、任务、设置 —— */
function khBasicHint() {
  const s=charStats(CH), id=khBasicId(CH);
  const when=s.cls==='rogue'?'满星时':s.cls==='paladin'?'三印时':s.cls==='warrior'?'怒气达到 80 点时':'';
  const note=khBasicBonus(s)?'野外和副本连续攻击同一目标，第 4 次起'+when+'提高主目标直伤。手动出招、换目标或停手超过 3 秒后重计。':'';
  const heal=khBasicHealId(s);
  return (heal?'基础自动在交战后先看队友，有人低于七成血就放「'+khBarName(heal,SK[heal],s.flags)+'」补血最少的那个，没人掉血才放「'+khBarName(id,SK[id],s.flags)+'」。你锁定的队友优先。':
    '基础自动在交战后只施放「'+khBarName(id,SK[id],s.flags)+'」。')+note+'其他技能、强化和走位由你控制。';
}
function openMenu(tab) { if (tab) MENU_TAB = tab; ITEM_SEL = null; KH_TAL_BACK = SKP.undo = null; if (G) { PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0) } buildMenu(); uiShow('menu') }
function closeMenu() { saveGame(); if (G) { syncHero(); PAUSED = false; ACC = 0; uiShow('') } else { buildCity(); uiShow('city') } }
const TAL_IC = { arm: 'st_arm', crit: 'st_crit', thr: 'st_thr', spd: 'st_spd', regen: 'st_regen', rage: 'st_rage', pet: 'paw', exec: 'slash', lifecrit: 'mend', bigground: 'ground', wardheal: 'ward', hotstreak: 'flame', boomtrap: 'trap', venom: 'poison' };
const talIc = t => ICO.has('tx_'+t.id)?'tx_'+t.id:t.stat === 'pet' ? 'paw' : t.ic || (t.learn ? SK[t.learn].ic : t.sk && SK[t.sk] ? SK[t.sk].ic : TAL_IC[t.stat || t.flag] || 'gem'), talCol = t => t.learn ? SK[t.learn].col : t.sk && SK[t.sk] ? SK[t.sk].col : '#e8d8ac';      // 技能名写错的天赋不至于把整页弄崩
function qPic(Q, w, h) { const o = Q.obj, n = NPC[CH.fac].find(x => x.id === Q.npc); return o.k === 'relic' ? cvs('data-spr="' + (o.spr || 'relic') + '"', w, h) : o.k === 'reach' ? cvs('data-spr="' + (o.spr || 'gate') + '"', w, h) : o.k === 'talk' ? cvs('data-look="' + n.look + '|' + n.race + '|' + CH.fac + '|n:' + n.id + '" data-bust="1" data-glow="1"', w, h) : cvs('data-mob="' + (o.mob || o.mobs[0]) + '"', w, h) }
function qObj(Q) { const o = Q.obj, nm = id => MOB[id].n.split(' · ').pop(); return o.k === 'kill' ? '杀 ' + o.n + ' 只' + o.mobs.map(nm).join('、') : o.k === 'collect' ? '收集 ' + o.n + ' ' + (o.u || '张') + o.item : o.k === 'relic' ? '捡 ' + o.n + ' ' + (o.u || '件') + o.item : o.k === 'elite' ? '打倒精英「' + nm(o.mob) + '」' : o.k === 'reach' ? o.txt || '找到遗迹的入口' : o.k === 'boss' ? '进副本打倒「' + nm(o.mob) + '」' : '去报个到' }
function rewardHtml(Q) { const r = Q.rew, it = qRewardItem(CH, Q); return '<div class="rws">' + (r.xp ? '<span class="rw">' + cvs('data-ui="xp"', 18) + num(khQuestXp(CH, Q)) + '</span>' : '') + (r.gold ? '<span class="rw gold">' + cvs('data-ui="gold"', 18) + r.gold + '</span>' : '') + (r.pot ? '<span class="rw">' + cvs('data-ui="pot"', 18) + '×' + r.pot + '</span>' : '') + (it ? itTile(it, 1) : '') + '</div>' }
function buildMenu() {
  $('#mtabs').innerHTML = TABS.map(([k, n]) => '<button class="tab' + (k === MENU_TAB ? ' on' : '') + (tabDot(k) ? ' dot' : '') + '" data-k="' + k + '">' + khMenuArt.icon(k) + n + '</button>').join('');
  for (const b of $$('#mtabs .tab')) b.onclick = () => { sfx('click'); MENU_TAB = b.dataset.k; ITEM_SEL = null; buildMenu() };
  const B = $('#mbody'), C = CLS[CH.cls], st = charStats(CH), up = CH.bag.some(id => isUp(CH, id)); let h = '';
  if (MENU_TAB === 'char') {
    h = khFitCharPage(st);
  } else if (MENU_TAB === 'bag') {
    h = khFitBagPage(st,up);
  } else if (MENU_TAB === 'skill') {
    h = skPageHtml(st);      /* 技能页：左边跟战斗里一样的轮盘，右边会的技能，点选、拖拽放进格子（61_skpage.js） */
  } else if (MENU_TAB === 'tal') {
    h = talPageHtml();      /* 天赋页：每一系一张牌 + 摊开一系的六层（42_tal2fx.js） */
  } else if (MENU_TAB === 'quest') {
    const act = Object.keys(CH.q).map(id => QBY[id]), av = QUEST.filter(Q => qState(CH, Q) === 'avail'), dn = Object.keys(CH.qd).length, all = act.concat(av), S = QBY[Q_SEL] && all.indexOf(QBY[Q_SEL]) >= 0 ? QBY[Q_SEL] : all[0];
    h = '<div class="qcs scroll">' + (all.length ? all.map(Q => { const s = CH.q[Q.id], nd = qNeed(Q), done = s && s.n >= nd; return '<button class="qc' + (Q === S ? ' on' : '') + (s ? '' : ' av') + '" data-id="' + Q.id + '">' + qPic(Q, 132, 78) + '<b>' + Q.n + '</b><span>' + qObj(Q) + '</span>' + (s ? '<div class="pb' + (done ? ' ok' : '') + '"><i style="width:' + (s.n / nd * 100) + '%"></i><u>' + (done ? '回去交' : nd > 1 ? s.n + ' / ' + nd : '进行中') + '</u></div>' : '<div class="pb new"><u>去营地接</u></div>') + '</button>' }).join('') : '<div class="dim" style="margin:auto">手上没有任务' + (dn >= QUEST.length ? '，这一版的任务做完了' : '。出城就是营地，头上有「！」的人有任务') + '</div>') + '</div>' +
      '<div id="idet"><div class="tx">' + (S ? '<b style="font:700 14px var(--serif);letter-spacing:1px;color:#f0e4c4">' + S.n + '</b>　<span class="dim">' + NPC[CH.fac].find(n => n.id === S.npc).n + '</span><br>' + (CH.fac === 'seal' ? S.s : S.t) + rewardHtml(S) : '<span class="dim">已完成 ' + dn + ' / ' + QUEST.length + ' 个任务</span>') + '</div></div>';
  } else {
    h = khSettingsPage();
  }
  B.classList.toggle('khFitMenu',MENU_TAB==='char'||MENU_TAB==='bag');
  B.innerHTML = h; kcRender(); paintIcons($('#s-menu')); const P0 = $('#mport'); if (P0) khFitPortrait(P0, heroLook(CH));
  for (const b of B.querySelectorAll('[data-goset]')) b.onclick = () => { sfx('click'); khSetsPage(() => { buildMenu(); uiShow('menu') }, +b.dataset.goset, CH.cls, b.dataset.slotname, !!ITEM[CH.eq[b.dataset.slotname]]?.heroic) };
  if (MENU_TAB === 'char' || MENU_TAB === 'bag') khFitBind(B);
  for (const b of B.querySelectorAll('.skb')) b.onclick = () => { sfx('click'); SK_SEL = +b.dataset.i; buildMenu() };
  for (const b of B.querySelectorAll('[data-swap]')) b.onclick = () => { const sp = knownSkills(CH).filter(x => CH.bar.indexOf(x) < 0), id = CH.bar.concat(sp)[SK_SEL]; if (!id) return; barSwap(CH, +b.dataset.swap, id); SK_SEL = +b.dataset.swap; sfx('quest', .6); saveGame(); if (G) syncHero(); buildMenu() };
  for (const b of B.querySelectorAll('.tn')) b.onclick = () => { sfx('click'); TAL_SEL = b.dataset.id; buildMenu() };
  if (MENU_TAB === 'tal' || MENU_TAB === 'skill') khPathBind(B);
  talPageBind(B);      /* 天赋页换系（42_tal2fx.js） */
  skPageBind(B);      /* 技能页的点选、拖拽（61_skpage.js） */
  for (const b of B.querySelectorAll('.qc')) b.onclick = () => { sfx('click'); Q_SEL = b.dataset.id; buildMenu() };
  const on = (id, f) => { const e = $(id); if (e) e.onclick = f };
  on('#tadd', () => { if (canSetSkills() && khPathRoleOK('add', TAL_SEL) && talAdd(CH, TAL_SEL)) { khChime('talent'); khFollowOrange(); saveGame(); if (G) syncHero(); buildMenu() } else sfx('fail', .6) });
  on('#tcut', () => { if (KH_TAL_BACK?.ch === CH && canSetSkills() && talDrop(CH, TAL_SEL)) { sfx('click'); khTalDone() } else sfx('fail', .6) });
  on('#treset',khResetPrompt);on('#tfill',()=>khTalFill(+$('#tfill').dataset.ti));on('#tback',khTalUndo);
  on('#khmix',khMixPanel);on('#meet2',()=>openMeetStone(null,()=>openMenu('set')));on('#khrec',()=>khBook(()=>openMenu('set')));
  on('#khGiftMenu',khGiftDialog);
  on('#marchPace',khMarchMenu);
  on('#courtPace',ntCourtPaceMenu);
  for(const key of $$('#mbody [data-kh-view]'))key.onclick=()=>{khSampleSet(key.dataset.khView);sfx('click',.6);buildMenu()};
  on('#ssnd', () => { SND_ON = !SND_ON; SAVE.set.snd = SND_ON ? 1 : 0; khSoundSwitch(); sfx('click'); buildMenu() }); on('#slow', () => { SAVE.set.quality=(khQuality()+1)%3;SAVE.set.low=Number(SAVE.set.quality===2);khApplyQuality();saveGame();buildMenu() });
  on('#stut', () => showTut(G?.dgId==='night' ? 'night' : G?.big ? 'raid' : G && G.kind === 'dungeon' ? 'dg' : 'field', () => { buildMenu(); uiShow('menu') }));
  on('#khAimSet',()=>{SAVE.set.khAim=khAimOn()?0:1;saveGame();sfx('click');buildMenu()});
  on('#khFaultCopy',khCopyFaults);on('#sback',khAskExit); on('#khSaveMenu',khPortalOpen); on('#sswitch', () => { sfx('click'); if(saveGame())toTitle() });
}
/* —— 通用弹窗 —— */
function popup(title, html, btns, cls) {
  if(/\blose\b/.test(cls||'')&&G?.kind==='dungeon'&&G.state==='wipe')html+=khMeterReport(G,true);
  $('#ptitle').textContent = title; $('#ptitle').className = cls || ''; $('#ptitle').style.display = title ? '' : 'none'; $('#pbody').innerHTML = html; $('#pbody').scrollTop=0; paintIcons($('#pbody'));
  const B = $('#pbtns'); B.innerHTML = ''; for (const b of btns) { const e = document.createElement('button'); e.className = b.big ? 'big' : 'btn'; e.textContent = b.t; e.onclick = () => { if(B.contains&&(SCREEN!=='pop'||!B.contains(e)))return; sfx('click'); b.fn() }; B.appendChild(e) }
  uiShow('pop'); $('#pbody').scrollTop=0;      // 藏着的时候归不了零，露面以后再归一次
}
function showTut(kind, done) {
  // 一格一张图，下面只留一句话；点哪格，底下才出那一格的细说明
  const heroicNight=kind==='night' && G?.heroic;
  const C = CLS[CH.cls], rows = kind==='night' ? [
    ['hp','黑龙攀城','护柱避息，分队折翼','把爪击引离守火柱，打碎颚鳞，在完好的柱后避息。碎甲两层换坦。七成血时分队打本侧翼根，先折翼的一队去后廊拉住锁链 1 秒，给另一队多争取 4 秒。'],
    ['skull','永夜破晓','救队友，接光破龙心','咆哮前开减伤，黑焰放外侧，转火龙爪救人。35% 血起，'+khDrakeLimit(G).armor+' 秒内接齐四束光并打到 10%。'+(heroicNight?'跟圈走满 1.5 秒，再躲余焰。':'跟圈走到进度蓄满。')+'守护回血加盾，破甲每层让龙心多受 12% 伤害。龙心最多暴露 '+khDrakeLimit(G).heart+' 秒。没有全程狂暴。']
  ] : kind === 'raid' ? [
    ['five','十人团本','主动开怪与走位','手动开怪。'+khBasicHint()+'首领破防时点轮盘顶端开爆发。点队伍下方可切换手动、基础自动，也可展开统计。自动施法不计操作，持续 '+KH_IDLE.out+' 秒未操作会撤退。'],
    ['zone','你的任务','看清职责再行动','每位首领都有专属分工。留意战场标记、队友喊话与上方提示，队友也会失误，能补救时及时接手。'],
    ['hp','阵容','两坦两疗六输出','城里点集合石，招募队友并调整职业与主修。固定队可以保存，下次换人不用重新排全队。'],
    ['dice','掷点','先摸尸体再掷点','首领倒下后走到金光边摸一下尸体，掷点窗才打开。没摸就离开，回城会补给你。需求优先于贪婪，职业不符的自动贪婪，同档点数最高者获得，平点加掷。'],
    ['arm','职业套装','幽都 T1 · 天倾 T2 · 王庭 T3','头、肩、胸、手、腿、脚可跨阶混穿，2、4、6 件按各自门槛激活。队友也可触发。主城点副本里的职业套装查看每件来源。'],
    ['skull','开荒册','团灭复盘再试','复盘先看哪一招倒的人最多、没完成的职责和首领剩余血量。进度按周保存，团灭后可在复活点重整。']
  ] : kind === 'dg' ? [
    ['five', '五人小队', '点哪走哪', '一坦、一疗、三输出。点地面或右上角小地图，小队就走过去，点怪就开打。点「自动寻路」去下一处，切到全自动会自己走、自己打。前两个首领先打哪个都行，都打掉了才能打最后一个。'],
    ['zone', '红圈', '圈满前走出去', '地上的红色范围到点就炸，圈满之前走出去。首领各有各的招：金圈要大家站进去，被盯上要跑，被瞄着躲柱子，水晶要踩——出招时屏幕中间有大字告诉你。'],
    C.role === 'tank' ? ['arm', '坦克', '你先开怪', '你先开怪。首领面前是扇形横扫，把它的脸转开别对着队友；小怪出来用群体技能和嘲讽拉住。'] : C.role === 'heal' ? ['hp', '治疗', '盯左上血条', '盯着左上的血条。点一下血条能指定加给谁，再点一下取消；不点就自动加给血最少的。'] : ['cast', '打断', '亮了就按', '怪读条时技能键会亮「打断！」，按你的打断技能。首领的大招一半归你断，一半归队友断。'],
    ['dice', '掷点', '全自动可代掷', '手动和基础自动逐件选，职业不符的自动贪婪。全自动优先需求，不能需求就选贪婪。赢得的物品进背包，满包转待领取。通关可查掷点明细。'],
    ['skull', '团灭', '从本区重整', '全队倒下后，在当前区域重新集结。已经打掉的小怪和首领不会再站起来。'],
    ['auto','战斗模式','点队伍下方切换','手动、基础自动、全自动依次切换'+(typeof navigator!=='undefined'&&navigator.maxTouchPoints?'':'（或按 G）')+'。'+khBasicHint()+'全自动会代开爆发，仅本场有效。推摇杆可暂时接手。'],
  ] : [
    ['joy', '左手', '拖动走路', '按住左下角拖动，就是走路；松手就停。有坐骑时点坐骑键'+(typeof navigator!=='undefined'&&navigator.maxTouchPoints?'':'（或按 V）')+'上下马，脱战后跑得更快。'],
    ['btn', '右手', '按下就放', '点怪选目标，右下角按技能。怪多时按住技能键往外拖，准星压到哪只怪身上，松手就打哪只，拖回来就取消。脱战后点空位或进技能页，拖动调整七格，切换日常和副本方案。3 级起全队增益自动施放。'+(typeof navigator!=='undefined'&&navigator.maxTouchPoints?'':'键盘 1 到 7 放技能，')+'点轮盘顶端'+(typeof navigator!=='undefined'&&navigator.maxTouchPoints?'':'或按 8')+' 开启主修爆发。'],
    ['cast', '读条', '站着别动', '要读条的技能得站着不动，一走就断。'],
    ['mark', '任务', '找头上有「！」的人', '营地里头上有「！」的人有任务，走过去点「对话」。右上的小地图上黄点是任务要去的地方。'],
    ['zone', '红线', '走出去', '怪要放大招时地上会出红色范围，走出去就打不着你。血少了点药水，脱战几秒会自己回血。'],
    ['auto','战斗模式','点队伍下方切换','手动、基础自动、全自动依次切换'+(typeof navigator!=='undefined'&&navigator.maxTouchPoints?'':'（或按 G）')+'。'+khBasicHint()+'全自动会代开爆发，仅本场有效。推摇杆可暂时接手。'],
  ];
  if(kind==='night'||kind==='raid'){
    const ids=raidBosses(kind==='night'?'night':G.dgId).filter(id=>KH_PLANS[id]);
    if(kind==='night')for(const r of rows)r[4]='nt_dragon';
    rows.unshift(kind==='night'?['zone','王庭路线','清两翼，进王宫','击败狼王后，从集市坐船去东西两翼。两翼都打完，坐升降台进王宫。到王座下方点「开打」，击败伪王后等吊桥落稳，再过桥迎战黑龙。']:['zone','带队诀窍','点目标，带队友转火','打中目标或点头像，三秒后队友跟进，目标脚下的金圈就是进度。站位决定的机关看你的脚下。至少完成三轮，满足首领挑战条件可获称号或外观，条件写在开荒册的「团本挑战」里。'],
      ...ids.map(id=>{const q=khBookQa(id,!!G.heroic).qa[0][1],n=khDutyNotes(id,!!G.heroic);return ['skull',khTalkName(id),KH_PLANS[id].name,q+'坦克：'+n[0]+'。治疗：'+n[1]+'。输出：'+n[2]+'。',id]}))
  }
  // 左边一格一张图，右边一页纸写细说明。首领格用首领的像。
  const many=rows.length>7, art=(r,w,h)=>r[4]?cvs('data-mob="'+r[4]+'"',w,h):cvs('data-ui="'+r[0]+'"',Math.round(h*(w>90?.72:.9)));
  const leaf=r=>'<div class="tdArt">'+art(r,140,92)+'</div><div class="tdText"><b>'+r[1]+'</b><em>'+r[2]+'</em><p>'+r[3]+'</p></div>';
  popup(heroicNight ? '英雄永夜王庭 · 远征手记' : kind === 'night' ? '永夜王庭 · 远征手记' : kind === 'raid' ? '十人团本 · 手动开荒' : kind === 'dg' ? '副本怎么打' : '怎么玩', '<div class="tbook"><div class="tgrid'+(many?' many':'')+'">' + rows.map((r, i) => '<button class="tg' + (i ? '' : ' on') + (r[4]&&r[2].length<6?' boss':'') + '" data-i="' + i + '">' + (many?art(r,52,38):art(r,64,46)) + '<b>' + r[1] + '</b><span>' + r[2] + '</span></button>').join('') + '</div><div class="tdesc ktLeaf" id="tdesc">' + leaf(rows[0]) + '</div></div>', [{ t: '知道了', big: 1, fn: () => { try { localStorage.setItem('kh_party05_tut_' + kind, heroicNight?NT_HERO_GUIDE:kind==='night'?NT_GUIDE:kind==='raid'?'3':'2') } catch (e) { } done() } }]);
  for (const b of $$('#pbody .tg')) b.onclick = () => { sfx('click'); for (const o of $$('#pbody .tg')) o.classList.toggle('on', o === b); const d = $('#tdesc'); d.innerHTML = leaf(rows[+b.dataset.i]); d.scrollTop = 0; paintIcons(d) };
}
/* —— 营地里的人：任务、买卖 —— */
function openNpc(n) { NPC_ON = n; PAUSED = true; JOY.on = false; G.input.mx = G.input.my = 0; G.input.hold.fill(0); buildNpc(''); uiShow('npc'); sfx('open') }
function closeNpc() { NPC_ON = null; saveGame(); if (G) { syncHero(); PAUSED = false; ACC = 0; uiShow('') } else { buildCity(); uiShow('city') } }
/* @include ui/city-services.js */
function buildNpc(msg) {
  if(NPC_ON?.station)return khCityDesk(NPC_ON.station,msg);
  const n = NPC_ON, vend = n.id === 'vendor', qs = vend ? [] : qAt(CH, n.id), seal = CH.fac === 'seal', D = NPC[CH.fac].find(x => x.id === (vend ? 'shop' : n.id));
  let h = '<div class="nport">' + cvs('data-look="' + D.look + '|' + D.race + '|' + CH.fac + '|n:' + D.id + '" data-bust="1" data-glow="1"', 118, 150) + '<b>' + n.n + '</b></div><div class="nqs">';
  if (msg) h += '<div class="nq ok">' + msg + '</div>';
  for (const { Q, st } of qs) {
    const s = CH.q[Q.id], nd = qNeed(Q);
    h += '<div class="nq">' + qPic(Q, 66, 66) + '<div><h4>' + Q.n + '<em' + (st === 'on' ? '' : ' class="y"') + '>' + (st === 'ready' ? '可以交了' : st === 'avail' ? '新任务' : nd > 1 ? s.n + ' / ' + nd : '进行中') + '</em><span>' + qObj(Q) + '</span></h4><p>' + (st === 'ready' ? '办妥了？好。' : seal ? Q.s : Q.t) + '</p><div class="act">' + rewardHtml(Q) +
      (st === 'ready' ? '<button class="big" data-turn="' + Q.id + '">交任务</button>' : st === 'avail' ? '<button class="big" data-acc="' + Q.id + '">接下</button>' : '') + '</div></div></div>';
  }
  if (n.id === 'shop' || D.shop || vend) {
    const junk = CH.bag.filter(x => isJunk(CH,x)), jg = junk.reduce((a, x) => a + ITEM[x].price, 0), room = POT_MAX - CH.pot;
    h += '<div class="nq">' + cvs('data-ui="pot"', 66) + '<div><h4>治疗药水<span>恢复三成半生命，45 秒能喝一瓶</span></h4><div class="rws"><span class="rw gold">' + cvs('data-ui="gold"', 18) + POT_PRICE + ' 一瓶</span><span class="rw">' + cvs('data-ui="pot"', 18) + '你有 ' + CH.pot + ' / ' + POT_MAX + '</span><span class="rw gold">' + cvs('data-ui="gold"', 18) + '你有 ' + num(CH.gold) + '</span></div><div class="act"><button class="btn" data-buy="1"' + (room >= 1 && CH.gold >= POT_PRICE ? '' : ' disabled') + '>买 1 瓶</button><button class="btn" data-buy="5"' + (room >= 5 && CH.gold >= POT_PRICE * 5 ? '' : ' disabled') + '>买 5 瓶</button><button class="btn" data-sell="1"' + (junk.length ? '' : ' disabled') + '>卖掉背包里用不上的' + (junk.length ? '（' + junk.length + ' 件，+' + jg + '）' : '') + '</button></div></div></div>';
  }
  if (!qs.length && n.id !== 'shop' && !D.shop && !vend) { const nx = QUEST.find(Q => Q.npc === n.id && !CH.qd[Q.id] && qState(CH, Q) === 'locked'); h += '<div class="nq dim">' + (nx && (!nx.pre || CH.qd[nx.pre]) ? '你还得再练练。' + nx.lv + ' 级再来找我。' : nx ? '先把手上的事办完。' : '这边没事了。往北看看吧。') + '</div>' }
  const B = $('#nbody'); B.innerHTML = h + '</div>'; paintIcons(B);
  for (const b of B.querySelectorAll('[data-acc]')) b.onclick = () => { const id = b.dataset.acc, Q = QBY[id]; qAccept(CH, id); sfx('quest'); if (Q.obj.k === 'talk') { const r = qTurnIn(CH, id); afterTurnIn(Q, r); buildNpc(turnMsg(Q, r)) } else buildNpc('接下了：' + Q.n) };
  for (const b of B.querySelectorAll('[data-turn]')) b.onclick = () => { const id = b.dataset.turn, Q = QBY[id], r = qTurnIn(CH, id); if (r) { afterTurnIn(Q, r); buildNpc(turnMsg(Q, r)) } };
  for (const b of B.querySelectorAll('[data-buy]')) b.onclick = () => { if (buyPot(CH, +b.dataset.buy)) sfx('coin'); buildNpc('') };
  for (const b of B.querySelectorAll('[data-sell]')) b.onclick = () => { const r = sellJunk(CH); sfx('coin'); buildNpc('卖了 ' + r.n + ' 件，得 ' + r.g + ' 金币。') };
}
function turnMsg(Q, r) { return '<div class="rws"><span>交了「' + Q.n + '」</span>' + (r.xp ? '<span class="rw">' + cvs('data-ui="xp"', 18) + '+' + num(r.xp) + '</span>' : '') + (r.gold ? '<span class="rw gold">' + cvs('data-ui="gold"', 18) + '+' + r.gold + '</span>' : '') + (r.pot ? '<span class="rw">' + cvs('data-ui="pot"', 18) + '+' + r.pot + '</span>' : '') + (r.item ? itTile(r.item, 1) + (r.worn ? '<span>已换上</span>' : r.held?'<span>背包满了，已放进「待领取」</span>':'')+(r.sold?'<span>背包满了，卖掉一件杂物腾位 +'+r.sold+' 金币</span>':'') : '') + '</div>' + (r.up ? '<b class="gold">升到 ' + CH.lv + ' 级！</b>' + levelNote() : '') }
function levelNote() {
  const skill=knownSkills(CH).filter(id=>SK[id].lv===CH.lv).map(id=>SK[id].n);
  const burst=SK[khBurstId(CH)], passive=SK[CLS[CH.cls].buff];
  const news=burst.lv===CH.lv?'点轮盘顶端开启「'+burst.n+'」，「'+passive.n+'」自动施放。':'';
  return (skill.length?'学会新技能「'+skill.join('、')+'」。':'')+news+(CH.lv>=2?'得到 1 点天赋。':'');
}
function afterTurnIn(Q, r) { sfx(r.up ? 'levelup' : 'loot'); if (r.up && G) { syncHero(); G.player.hp = G.player.hpMax } }
/* —— 副本：掷点、通关、团灭 —— */
function statChips(it) { const a = []; for (const [k, ic, suf] of [['pow', 'pow', ''], ['sta', 'hp', ''], ['arm', 'arm', '%'], ['crit', 'crit', '%']]) if (it[k]) a.push('<span class="rw">' + cvs('data-ui="' + ic + '"', 16) + '+' + it[k] + suf + '</span>'); return a.join('') }
// 保留原弹窗和装备画稿。每次只展示一件，所有人的点数在选择后公开。
function rollHtml(q,fresh) { return khRollPanel(q,undefined,fresh) }
function showRoll(boss,done) {
  if (!CH.khLoot?.length && boss && !G?.khCredited?.[boss]) khQueueLoot(boss,false);
  return khRunLoot(done,boss);
}
/* 结算窗左边那幅画：副本实景里站着尾王，打通了背后有金光。画和朱印的样子在 styles/plate.css，宽窄在 styles/dungeon.css 的 .pbWin */
const pbWinPic = (dg, boss, cap, seal, win) => KhPlate.pic({ bg: 'dg-' + dg, mob: boss, cap }).replace('plPic', 'plPic' + (win ? ' pbRays' : ' pbDusk')) + KhPlate.seal(seal);
const pbTiles = list => '<div class="pbTiles">' + list.map(([ic, name, val, cls]) => '<div class="' + (cls || '') + '">' + cvs('data-ui="' + ic + '"', 26) + '<span><small>' + name + '</small><b>' + val + '</b></span></div>').join('') + '</div>';
// 这一趟到手的装备，排成一行图标。
const pbGains = ids => ids?.length ? '<div class="pbGains">' + ids.filter(id => ITEM[id]).map(id => '<span class="pbGain" style="--glow:' + QCOL[ITEM[id].q] + '">' + cvs('data-it="' + id + '"', 38) + '<span>' + itName(id) + '<small>装等 ' + ITEM[id].il + '</small></span></span>').join('') + '</div>' : '';
function showResult() {
  khPalFinish(G);
  crewAfterRun(G);      /* 子：记住每个队友这趟打得怎么样（67_party.js） */
  const P = G.player, t = G.khWon||G.t, mm = Math.floor(t / 60) + ' 分 ' + Math.floor(t % 60) + ' 秒', md = Math.max(1, ...G.party.map(u => u.dmg)), mh = Math.max(1, ...G.party.map(u => u.heal));
  const rows = '<div class="rh"><span></span><span>队员</span><span>每秒伤害</span><span>每秒治疗</span><span style="text-align:right">挨的伤害</span></div>' + G.party.map(u => '<div class="rr' + (u === P ? ' me' : '') + '">' + cvs('data-look="' + u.cls + '|' + u.race + '|' + u.fac + (u === P ? '|me' : '|b' + u.lv + ':' + u.name) + '" data-bust="1"', 28, 26) + '<span class="nm"><span>' + (u === P ? '你' : esc(u.name)) + ' · ' + clsN(u.cls, u.fac) + '</span>' + khPalButton(G,u) + '</span><span class="bar"><b class="d" style="width:' + (u.dmg / md * 100).toFixed(1) + '%"></b><u>' + Math.round(u.dmg / Math.max(1, t)) + '</u></span><span class="bar"><b class="h" style="width:' + (u.heal / mh * 100).toFixed(1) + '%"></b><u>' + (u.heal > 0 ? Math.round(u.heal / Math.max(1, t)) : '') + '</u></span><span class="tk">' + num(u.taken) + '</span></div>').join('');
  const q = G.dgId === 'ruins' && CH.q.q12 && CH.q.q12.n >= 1; saveGame(); sfx('win');
  popup((G.heroic?'英雄 · ':'') + G.dg.n + ' · 打通了', '<div class="pbWin">' + pbWinPic(G.dgId, raidBosses(G.dgId).pop(), G.dg.n, '通关', 1) +
    pbTiles([['time', '用时', mm], ['skull', '倒下', G.st.deaths ? '倒了 ' + G.st.deaths + ' 人次' : '没人倒下'], ['zone', '红圈', G.st.hitZone ? '你吃了 ' + G.st.hitZone + ' 次' : '一次没吃'], ['gold', '通关奖励', '+40 金币']]) +
    pbGains(G.khGains) + khFiveLootSummary(G.five) + (q ? '<div class="note ok">任务「看守者」做完了，回营地找队长交。</div>' : '') +
    '<div class="ktSilk pbRank">' + (G.party.length > 5 ? raidResultRows(G) : rows) + '</div>' + khMeterReport(G) + '</div>', G.dg.raid ? [{ t: '回主城', big: 1, fn: enterCity }] : [{ t: '回主城', big: 1, fn: enterCity }, { t: '再打一趟', fn: () => enterDungeon(G.dgId) }], 'win');
  khPalWire(G);
  ksNormalNote(G);      /* 满级打通五人本：第一次给镇石（ui/keystone.js） */
}
function khRegroup() {
  if(G.tw){
    if(G.ks?.done||G.ks?.paid)return;
    PEND=null;HUD.mapBig=false;khReleaseControls();
  }
  // 手动撤退不报团灭，倒过的队友也要修。团灭那次已经修满，不会重复收费。
  khGearRepair.mendParty(G);
  // 撤回时队员可能还活着，不能依赖阵亡来清除北冥等延迟伤害。
  for(const u of G.party){
    if(u.t2s)t2EndEffects(u);
    u.stk=u.kb=u.chase=u.queue=u.ai.flee=null;
    u.khWardSource=u.khPathWall=null;
    u.wardBy=u.t2ward=0;
  }
  retryStage(G);
  G.stageT=G.t;
  G.ev.length=0;
  afterStage();
  PAUSED=false; ACC=0; uiShow('');
}
function khRetreatPrompt(lost=false) {
  if(!live() || !khCanRetreat(G))return;
  const g=G, ch=CH;
  PAUSED=true;
  const name=(g.heroic?'英雄 · ':'')+(g.boss?.name || g.region?.n || g.stage.n);
  const alive=g.party.filter(u=>u.alive).length;
  const hint=g.ks
    ? '撤回本区入口重整，计时不停，已经清掉的怪不会回来。<br>放弃回城，这把就不算。'+ksLeaveTip(g)+(g.tw&&g.auto?'<br>重整后切回基础自动，等你开怪。':'')
    : g.big
    ? '撤回本区复活点重整，已击败的敌人不会复活。<br>回城后，本周可在同一难度从未击败的首领继续。'
    : '撤回本区重整，打掉的怪不会再站起来。<br>回城后再进副本，需要从头开始。'+(g.auto?'<br>重整后切回基础自动，等你开怪。':'');
  const html='<div class="plLine"><b>'+esc(name)+'</b><em>存活 '+alive+' / '+g.party.length+'</em></div>'+
    '<div class="note">'+hint+'</div><div class="note ok">已获得的奖励保留，放弃不计团灭。'+
    (!g.big||!g.khCrew?.target?'':g.t-g.khCrew.start>=60?'已打满 60 秒，队友熟练照涨。':'打满 60 秒再撤，队友熟练才涨。')+'</div>';
  // 弹窗只处理一次。撤退不触发击杀、发装、团灭复盘和队友关系结算。
  let handled=false;
  function choose(action) {
    if(handled || G!==g || CH!==ch || SCREEN!=='pop' || !PAUSED)return;
    handled=true;
    if(action==='continue' || !khCanRetreat(g)){
      PAUSED=false; ACC=0; uiShow('');
      return;
    }
    if(g.big){
      g.khRetreat='manual';
      khRaidDiary.retreat(g);
      crewRaidFinish(g,false);
    }
    if(action==='leave')return enterCity();
    // 全自动若仍开着，刚回到入口就会再次拉怪。只切换本趟的模式。
    if(g.five && g.auto){setAuto(false);g.khBasic=true}
    khRegroup();
    if(g.big&&g.khCrew?.progress)feed(g.khCrew.progress,'#a8d4b4');
  }
  if(lost)return KhPlate.page('撤退重来？',{view:1,cap:khPlaceName(),seal:'重整'},html,[
    {t:'撤退重来',big:1,fn:()=>choose('regroup')},
    {t:'继续战斗',fn:()=>choose('continue')},
    {t:'放弃回城',fn:()=>choose('leave')}
  ]);
  KhPlate.page('放弃本次战斗？',{view:1,cap:khPlaceName(),seal:'撤退'},html,[
    {t:'继续战斗',big:1,fn:()=>choose('continue')},
    {t:'撤回重整',fn:()=>choose('regroup')},
    {t:'放弃回城',fn:()=>choose('leave')}
  ]);
}
// 团灭弹窗里报一句：队友的装备已经各自修好。
function khMendLine(g){
  const q=g?.khMend;
  return q?'<div class="note khMendDone">队友已自费修好装备 · '+q.n+' 人，共 '+num(q.cost)+' 金'+(q.off?'，其中 '+q.off+' 人有装备归零':'')+'</div>':''
}
function showWipe() { if (G.big) return showRaidWipe(); if (G.ks) return ksWipe();      /* 团本大地图：在复活点站起来 */
  PAUSED = true; sfx('lose'); KhPlate.page('团灭', { view: 1, cap: G.stage.n, seal: '败退' }, '<div class="note">倒在了「' + G.stage.n + '」。<br>可以在本区重新集结，打掉的怪不会再站起来。</div>'+khMendLine(G), [{ t: '本区重试', big: 1, fn: khRegroup }, { t: '离开副本', fn: enterCity }], 'lose pbFall') }
function showIdle(r, done) {
  const minutes=Math.round(r.h*60), h=Math.floor(minutes/60),m=minutes%60;
  const time=(h?h+' 小时':'')+(m?' '+m+' 分钟':'');
  KhPlate.page('休息经验', {bg:'hall',look:KhPlate.me(),cap:'歇脚',seal:'养神'},
    '<div class="note">休息 '+time+'，攒下一份额外经验。</div>'+
    '<div class="plLine">积攒<em>+'+num(r.added)+' 点</em></div>'+
    '<div class="plLine">双倍经验剩余<em>'+num(r.total)+(r.total===r.cap?' · 已攒满':'')+'</em></div>'+
    '<div class="note plWhy">击杀野怪和五人本首领时，额外获得等量经验。只扣额外部分，任务奖励不翻倍。</div>',
    [{ t:'继续冒险', big:1, fn:done }])
}

/* —— 选副本（主城的副本热点点开）：一个副本一张牌——最后那个首领的大画像、其余首领的小像、建议等级；没到等级的灰掉 —— */
function dgWhy(id,heroic=false) {      // 能进返回空串，不能进返回一句原因
  const D = DUNGEON[id]; if (CH.lv < D.min) return D.min + ' 级开放';
  if (!dgOpen()) return '8 级开放';
  { const w7 = raidNeedWhy(id); if (w7) return w7 }      /* 第二个团本：要打倒过幽都狱最后一个首领，或者平均装等够（45_mech7.js） */
  if (D.raid && raidFrom(CH,id,heroic) < 0) return '本周打完了 · 周一重置';      /* 团本：每周一次 */
  return '';
}
function openDgPick(heroic=false) {
  const nD = DG_LIST.length, W = nD > 4 ? 136 : nD > 3 ? 140 : nD > 2 ? 186 : 216, H = Math.round(W * 118 / 216), fw = W < 180 ? 38 : 50, fh = W < 180 ? 32 : 42;      /* 三张牌以上缩小一点；四张再小；五张以上排两行（.dgs.two），一屏放得下 */
  const h = '<div class="dg-mode" role="group" aria-label="十人团本难度"><b>十人团本</b>'+
    '<button data-raid-mode="normal">普通</button><button data-raid-mode="heroic">英雄</button><span></span>'+
    (khEco.get('repair')?.open?'<button class="gold" data-entry-repair style="white-space:nowrap;padding:0 7px">维修 +20%</button>':'')+'</div>'+
    '<div class="dgs' + (nD > 3 ? ' sm' : '') + (nD > 4 ? ' two' : '') + (nD > 6 ? ' many' : '') + '">' + DG_LIST.map(id => {
    const D = DUNGEON[id], f = dgFaces(id), last = f[f.length - 1], why = D.raid?'':dgWhy(id), n = CH.dg[last] || 0, low = CH.lv < D.lv;
    return '<button class="dgc' + (why ? ' lock' : '') + '" data-id="' + id + '" style="width:' + (W + 16) + 'px"><div class="dgp" style="width:' + W + 'px;height:' + H + 'px">' + cvs('data-mob="' + last + '"', W, H) + '<div class="dgf">' + f.slice(0, -1).map(m => cvs('data-mob="' + m + '"', fw, fh)).join('') + '</div><i class="dgl' + (low && !why ? ' low' : '') + '">' + D.min + '<small>级</small></i></div>' +
      '<b>' + D.n + '</b><span class="dgt' + (why ? ' bad' : n ? ' ok' : '') + '">' + (why || (D.raid ? '' : n ? '打通 ' + n + ' 次' : low ? '建议 ' + D.lv + ' 级再来' : '五人 · 自选队伍')) + '</span></button>';
  }).join('') + '</div>';
  const back=()=>openDgPick(heroic);
  popup('副本', h, [...(ksOpen(CH) ? [{ t: '山海秘境', fn: () => ksPanel(back) }] : []), { t: '集合石', fn: () => openMeetStone(null,openDgPick,heroic) }, { t: '开荒册', fn: () => khBook(back,undefined,heroic) }, {t:'职业套装',fn:()=>khSetsPage(back,1,CH.cls,-1,heroic)}, {t:'掉落手册',fn:()=>khCollectionPage(back,'boss',heroic?'youdu':'',heroic)}, { t: '返回', fn: () => { buildCity(); uiShow('city') } }]);
  const modes=$$('#pbody [data-raid-mode]'), cards=$$('#pbody .dgc');
  // 切换难度只更新团本的进度与锁定状态，复用刚画好的首领画像。
  function refresh(){
    for(const b of modes)b.setAttribute('aria-pressed',String((b.dataset.raidMode==='heroic')===heroic));
    $('#pbody .dg-mode span').textContent=heroic?khHeroRaidHint('all')+' · 周进度独立':'普通与英雄的周进度独立，五人本固定为普通难度';
    for(const b of cards){
      const id=b.dataset.id;
      if(!DUNGEON[id].raid)continue;
      const why=dgWhy(id,heroic), tag=b.querySelector('.dgt');
      b.classList.toggle('lock',!!why);
      b.classList.toggle('dg-hero',heroic);
      tag.className='dgt'+(why?' bad':'');
      tag.textContent=why.startsWith('本周')?raidTag(id,heroic)+' · 完成':why||raidTag(id,heroic);
    }
  }
  for(const b of modes)b.onclick=()=>{sfx('click');heroic=b.dataset.raidMode==='heroic';refresh()};
  const repair=$('#pbody [data-entry-repair]'),owner=CH;
  if(repair)repair.onclick=()=>{
    if(CH!==owner||!repair.isConnected||SCREEN!=='pop')return;
    sfx('click');khEco.get('repair').open('entry',()=>{if(CH===owner)back()})
  };
  for(const b of cards)b.onclick=()=>{
    const id=b.dataset.id, mode=heroic&&!!DUNGEON[id].raid;
    if(dgWhy(id,mode)){sfx('fail');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');return}
    sfx('click');openMeetStone(id,openDgPick,heroic);
  };
  refresh();
}
/* —— 团本（幽都狱）：选副本牌上的「本周 2/4」、十个人的结算表（两列） —— */
function raidTag(id,heroic=false) {
  const all=raidBosses(id), done=raidWeek(CH,heroic).done.filter(b=>all.includes(b)).length;
  return (id==='night'?'T3':id==='youdu'?'T1':'T2')+' · '+(heroic?'英雄':'普通')+' · '+done+'/'+all.length;
}
function raidResultRows(G) {
  const P = G.player, t = Math.max(1, G.khWon||G.t), md = Math.max(1, ...G.party.map(u => u.dmg)), mh = Math.max(1, ...G.party.map(u => u.heal));
  return '<div class="rres">' + G.party.map(u => '<div class="rr2' + (u === P ? ' me' : '') + '">' + cvs('data-look="' + u.cls + '|' + u.race + '|' + u.fac + (u === P ? '|me' : '') + '" data-bust="1"', 24, 22) + '<span class="nm"><span>' + (u === P ? '你' : esc(u.name)) + '</span>' + khPalButton(G,u) + '</span>' +
    '<span class="bar"><b class="d" style="width:' + (u.dmg / md * 100).toFixed(1) + '%"></b><u>' + Math.round(u.dmg / t) + '</u></span><span class="bar"><b class="h" style="width:' + (u.heal / mh * 100).toFixed(1) + '%"></b><u>' + (u.heal > 0 ? Math.round(u.heal / t) : '') + '</u></span></div>').join('') + '</div>';
}
/* 团本大地图团灭：在这个区域的复活点站起来；打倒的首领、清掉的小怪不复活 */
function showRaidWipe() {
  PAUSED = true; sfx('lose');
  const rage=G.khDuty?.rage;
  let reason=rage?.expired?'狂暴超时 · 提升装备、减少倒地，留好爆发技能。':G.bpWhy||G.night?.reason||G.night?.failure;
  // 统计表会把正文挤到下面，炸团的那一招写进标题。
  const slip=!rage?.expired&&/次失误/.test(reason||'')?reason.split(' · ')[0]:'';
  // 坦克开打一分钟内就被普攻打倒，别的都先不说。
  if(!rage?.expired&&!slip)reason=crewTankLine(G,raidCrewId(G.khTankFall?.id))||reason;
  const shot=Tale.view(G);
  popup(G.khRetreat?'撤退':rage?.expired?'狂暴灭团':slip?'炸团 · '+slip:'团灭', '<div class="pbWin pbFall">'+KhPlate.pic({cap:G.khWipe?.region||G.region?.n||G.dg.n})+KhPlate.seal(G.khRetreat?'撤退':'败退')+(reason && !G.khRetreat ? '<div class="pbWhy">'+esc(reason)+'</div>' : '')+khMendLine(G)+khWipeHTML(G)+'</div>', [{ t: G.khRetreat?'在复活点重整':'在复活点站起来', big: 1, fn: khRegroup }, { t:'开荒册', fn:()=>khBook(showRaidWipe,G.dg.map) }, { t: '离开团本', fn: enterCity }], 'lose');
  Tale.hang($('#pbody'),shot) }

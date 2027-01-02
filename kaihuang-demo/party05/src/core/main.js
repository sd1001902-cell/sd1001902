/* ================= 启动、主循环、操作、几个场景之间怎么切 ================= */
let G = null, ACC = 0, LAST = 0, ROT = false, CSSW = 0, CSSH = 0, PAUSED = false, SLOWT = 0, SAVET = 0, PEND = null;
const KEYS = {}, PT = new Map(), PERF = { ema: 16, draw: 0, bad: 0, active: 0, touch: 0 }, SKEY = { j: 0, k: 1, l: 2, u: 3, i: 4, o: 5, p: 6, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6 };
// 主城和可操作场景的自动画质。先降像素负载，再按需限帧。手动正常、手动省电不变。
// 只在开画前切换画布分辨率，不改变触摸换算、HUD 坐标、物理时钟或存档。
const khSamplePerf={mode:'',step:0,stress:0,easy:0,hold:0,borrowed:false,over:0};
function khSampleResetBudget(){
  const s=khSamplePerf;
  s.mode='';s.borrowed=false;s.step=s.stress=s.easy=s.hold=s.over=0;
}
function khSampleDpr(){
  const s=khSamplePerf;
  return Math.min(window.devicePixelRatio||1,FX.low?1.5:s.mode?[2,1.65,1.35,1.35][s.step]:2.5);
}
// 每次换图才重置预算。脱战、过桥、切换首领、主角倒下或短暂打开菜单不重设分辨率。
function khViewScene(g){
  if(!g)return CH&&SCREEN==='city'?'city':'';
  if(g.kind==='field')return SCENE.key||'field';
  if(g.kind==='dungeon')return g.dgId||'dungeon';
  return g.kind==='bg'||g.kind==='arena'?g.kind:'';
}
function khSampleSync(on,scene=khViewScene(G)){
  const s=khSamplePerf;
  // 同场战斗打开菜单只暂停采样，避免进出菜单反复重建画布。
  if(!on&&s.mode&&khQuality()===0&&((G&&PAUSED&&G.state==='play')||
      (!G&&CH&&s.mode==='city'&&SCREEN!=='title'&&SCREEN!=='create')))return;
  const mode=on&&khQuality()===0?scene:'';
  if(!mode&&!s.mode)return;
  if(mode!==s.mode){
    // 旧模式已自动省电时，入场从最低档开始尝试恢复。离场归还旧状态，手动省电不参与。
    const borrowed=s.borrowed||FX.low&&khQuality()===0;
    khSampleResetBudget();s.mode=mode;
    if(borrowed&&khQuality()===0){
      FX.low=!mode;
      if(mode){s.borrowed=true;s.step=3}
    }
    PERF.bad=0;PERF.draw=0;PERF.ema=16;
  }
  const d=khSampleDpr(),width=Math.round(CSSW*d),height=Math.round(CSSH*d);
  if(CV.width!==width||CV.height!==height){
    CV.width=width;CV.height=height;PXS=CSSH/LH*d;
  }
}
function khSampleCost(ms){
  const s=khSamplePerf;
  if(!s.mode)return false;
  PERF.draw+=(Math.min(100,Math.max(0,ms))-PERF.draw)*.08;
  const t=NOW, elapsed=Math.max(0,Math.min(.10,FDT));
  if(t<s.hold)return true;
  // 只有连续五次绘制超过 55ms 且刷新间隔也偏高，才直接走到已有的第二档。
  // 一次性素材加载、大地图或单独的计时器节流不会触发。手动正常和省电绕过此处。
  s.over=ms>55?s.over+1:0;
  if(s.step===0&&s.over>=5&&PERF.ema>26){
    s.step=2;s.hold=t+.75;s.stress=s.easy=s.over=0;return true;
  }
  // 主城地景已预合成。轻负载下降分辨率可能增加浏览器合成成本，保持原有清晰度。
  // 仅在主城的绘制本身也持续超过 35ms 时降档。战斗、野外沿用原阈值。
  const slow=s.mode==='city'?PERF.ema>35&&PERF.draw>35:PERF.ema>22&&PERF.draw>15;
  const light=PERF.ema<19.2 && PERF.draw<(s.step===3?23:10.8);
  s.stress=slow?s.stress+elapsed:Math.max(0,s.stress-elapsed*1.5);
  s.easy=light?s.easy+elapsed:Math.max(0,s.easy-elapsed*2);
  // 始终慢于每帧 40ms 才走快速路径。短暂解码和单次卡顿仍走原有缓冲。
  const severe=PERF.ema>34&&PERF.draw>40;
  const wait=s.step===2?2.5:severe?.42:.95;
  if(s.stress>=wait&&s.step<3){
    s.step++;s.hold=t+(severe?.4:.75);s.stress=s.easy=0;
  }else if(s.easy>=(s.step===3?3:6)&&s.step>0){
    s.step--;s.hold=t+1.5;s.stress=s.easy=0;
  }
  return true;
}

// 自动模式只在刷新间隔和绘制耗时都持续偏高时降低画质。系统主动限制刷新率不会触发。
function khQuality(){
  const q=SAVE.set.quality;
  return q===0||q===1||q===2?q:SAVE.set.low?2:0;
}
function khApplyQuality(){
  const scaled=!!khSamplePerf.mode;khSampleResetBudget();
  const was=FX.low;
  FX.low=khQuality()===2;
  PERF.ema=16;PERF.draw=PERF.bad=0;
  if((scaled||was!==FX.low)&&CV)resize();
}
function khPaintCost(ms){
  if(khSampleCost(ms))return;
  if(khQuality()!==0||FX.low)return;
  PERF.draw+=(Math.min(100,Math.max(ms,0))-PERF.draw)*.05;
  if(PERF.ema>22&&PERF.draw>15)PERF.bad++;
  else PERF.bad=Math.max(0,PERF.bad-2);
  if(PERF.bad<120)return;
  FX.low=true;PERF.bad=0;
  if(CV)resize();
  toast('画面有点卡，已自动切到省电画质。回城后会恢复。');
}
function khCityQuiet(now){
  const s=khPlaza.state;
  const moving=khTownField(G)?khPaintMode!=='play'||G.pine.trip||G.pine.p?.moving||JOY.on||G.player.moving||G.player.combat:
    khPaintMode!=='city'||s?.route?.length||s?.stick||s?.me?.mv>.01||khCityArt.tour.drag;
  if(moving||
     KEYS.a||KEYS.w||KEYS.s||KEYS.d||KEYS.arrowleft||KEYS.arrowright||KEYS.arrowup||KEYS.arrowdown)PERF.active=now;
  return now-PERF.active>=3000;
}
// 野外站着没打架，三秒后一秒画三十次。走路、出手、怪冲过来、坐船坐鸢立刻回到六十次。
// 五人本、秘境、团本一直六十次（用户 2027-01-02：帧数明显变低，发热也没好）。
function khCampQuiet(now){
  if(G.kind!=='field'||khTownField(G))return false;
  const p=G.player;
  if(khPaintMode!=='play'||JOY.on||p.moving||p.combat||p.cast||p.dash||p.x!==PERF.px||p.y!==PERF.py||khAim||
     KEYS.a||KEYS.w||KEYS.s||KEYS.d||KEYS.arrowleft||KEYS.arrowright||KEYS.arrowup||KEYS.arrowdown||
     G.units.some(u=>u.team===1&&u.alive&&u.combat))PERF.active=now;
  PERF.px=p.x;PERF.py=p.y;
  return now-PERF.active>=3000;
}
// 野外全自动挂着、手没碰屏幕，六秒后一秒画三十次。手指一落下、推摇杆或按键，当帧回到六十次。
// 战斗照旧每秒算三十拍。画质选「正常」时一直六十次。副本里不降。
function khHandsFree(now){
  if(G.kind!=='field'||khQuality()!==0||khMode(G)!==2)return false;
  if(JOY.on||khAim||PT.size||khPaintMode!=='play'||
     KEYS.a||KEYS.w||KEYS.s||KEYS.d||KEYS.arrowleft||KEYS.arrowright||KEYS.arrowup||KEYS.arrowdown)PERF.touch=now;
  return now-PERF.touch>=6000;
}
function resize() {
  khQuickUse.close();
  khEco.get('loot')?.dismiss?.();
  khPaintMode='';
  const vw = window.innerWidth, vh = window.innerHeight;
  // 旋转后旧触点的坐标系已经失效。只松开指针，保留键盘、技能预按和读条。
  if (ROT !== (vh > vw)) for (const pointerId of PT.keys()) {
    onUp({pointerId});
    try { if (CV?.hasPointerCapture?.(pointerId)) CV.releasePointerCapture(pointerId) } catch {}
  }
  ROT = vh > vw; CSSW = ROT ? vh : vw; CSSH = ROT ? vw : vh;      // 竖着拿也照样横着画：整块转 90 度，手机转过来就是正的
  const app = $('#app'); app.style.width = CSSW + 'px'; app.style.height = CSSH + 'px'; app.style.left = ROT ? vw + 'px' : '0'; app.style.transform = ROT ? 'rotate(90deg)' : 'none';
  const k = Math.min(CSSH / 400, CSSW / 640); LH = CSSH / k; LW = CSSW / k;
  const dpr = khSampleDpr(); PXS = k * dpr; CV.width = Math.round(CSSW * dpr); CV.height = Math.round(CSSH * dpr);
  const ui = $('#ui'); ui.style.width = LW + 'px'; ui.style.height = LH + 'px'; ui.style.transform = 'scale(' + k + ')';
  const cs = getComputedStyle($('#probe')), sl = parseFloat(cs.paddingLeft) || 0, sr = parseFloat(cs.paddingRight) || 0, st = parseFloat(cs.paddingTop) || 0, sb = parseFloat(cs.paddingBottom) || 0;
  SAFE.b = Math.min(36,(ROT ? sr : sb) / k); SAFE.l = Math.min(54, (ROT ? st : sl) / k); SAFE.r = Math.min(54, (ROT ? sb : sr) / k); ui.style.setProperty('--sb', SAFE.b + 'px'); ui.style.setProperty('--sl', SAFE.l + 'px'); ui.style.setProperty('--sr', SAFE.r + 'px');
  khFieldHudDrop();hudLayout();
  if(khTownField(G))Capital.refresh();
}
const toLog = e => { const k = CSSH / LH; return ROT ? { x: e.clientY / k, y: (window.innerWidth - e.clientX) / k } : { x: e.clientX / k, y: e.clientY / k } };
const live = () => G && SCREEN === 'play' && !PAUSED;
/* 野外开着地图、任务窗口时游戏照常走。窗口打开后用 khKeepRolling 登记，换页或关掉就失效。
   角色自己不动（没有摇杆），怪、队友和自动战斗照常。阵亡或别的界面要弹出来时，先把这个窗口收好。 */
let KH_FLOW=null,KH_FLOWING=false;
function khKeepRolling(close){KH_FLOW=G?.kind==='field'?{screen:SCREEN,game:G,close}:null}
function khRollWindow(){
  if(!G||G.kind!=='field'||KH_FAULT.open||khSuspended)return null;
  if(KH_FLOW)return KH_FLOW.game===G&&KH_FLOW.screen===SCREEN&&PAUSED?KH_FLOW:null;
  return SCREEN==='menu'&&MENU_TAB==='quest'&&PAUSED?{screen:'menu',game:G,close:closeMenu}:null
}
function khRollYield(fallen){
  const w=KH_FLOWING&&khRollWindow();
  if(!w)return;
  KH_FLOW=null;KH_FLOWING=false;w.close();
  if(!fallen)PAUSED=true      // 后面跟着要弹别的界面，由那个界面自己解开
}
// 地图和行记盖住了场景，挨打时屏幕四边闪一下红
let khHurtHp=0,khHurtOff=0;
function khRollHurt(roll,now){
  const el=$('#ui')?.classList,hp=roll&&G?.player.alive?G.player.hp:0;
  if(!el?.toggle)return;
  if(hp&&hp<khHurtHp-.5&&now>khHurtOff-120){khHurtOff=now+420;el.toggle('khHurt',true)}
  else if(khHurtOff&&now>khHurtOff){khHurtOff=0;el.toggle('khHurt',false)}
  khHurtHp=hp
}
// 主角倒下后，队友仍在作战时也能撤回。等待分装或胜负结算时不能打断流程。
function khDungeonFighting(g) {
  return g?.kind==='dungeon' && g.state==='play' && (g.big ? raidFighting(g) : g.pull && !g.cleared);
}
function khCanRetreat(g, fighting=khDungeonFighting(g)) {
  return !!fighting && !HUD.mapBig && !PEND && (CH?.khLoot||[]).every(q=>khEco.get('corpse').holds(g,q));
}
// 团本倒下三个以上、首领还剩四成多血，这把基本翻不回来，左侧旗帜改为优先「撤退重来」
function khRaidLost(g) {
  return !!g?.raid && g.party.filter(u=>!u.alive).length>=3 && khRaidDiary.left(g)>40;
}
function press(i) {
  if (!live() || G.state !== 'play') return;
  if (!G.bar[i]) {
    if (canSetSkills()) { SKP.owner = CH.id; SKP.last = -1; SKP.sel = { k: 'slot', i }; openMenu('skill') }
    else toast('脱战后可在技能页配置空位', 'skillSlot');
    return;
  }
  G.input.press.push(i); if (!G.raid && G.khBasic === undefined) G.input.hold[i] = 1; HUD.down[i] = NOW;
}
// 弧顶的爆发键只在按下瞬间生效，和普通技能一样走下一战斗拍，不注册长按。
function khPressBurst(){
  if(!live() || G.state!=='play')return;
  const p=G.player, id=p.sk[SK_SLOTS];
  if(!SK[id]?.burst || !p.alive)return;
  HUD.down[SK_SLOTS]=NOW;
  const left=khBurstLeft(G);
  if(left>0||p.cds[id]>0){
    const msg=left>0?'生效中 · 还剩 '+Math.ceil(left):'冷却中 · 还剩 '+Math.ceil(p.cds[id]);
    toast(SK[id].n+msg+' 秒','khBurstWait');
    return;
  }
  if(p.stun>0 || p.swal>0 || p.dash || p.kb){
    toast('暂时无法开启「'+SK[id].n+'」','khBurstStop');
    return;
  }
  if(!G.input.press.includes(SK_SLOTS))G.input.press.push(SK_SLOTS);
  sfx('click',.6);
}
// 北境秘境和天倾墟按场景分别让出圆外扩边，圆内始终按原键响应。
// 用与下方点选相同的实际画面坐标。贴近身体才让位，空地仍然保留按键容错。
function khMobAtKeyEdge(g,p,b){
  const north=(g.dgId==='ruins'||g.dgId==='tiangui')&&g.ks&&g.tw&&g.tw.activeBoss==null&&
    khRaidLens(g)==='ks'&&typeof khAtlas==='function'&&khAtlas(g);
  if(!north&&!(khCragSkillOverlap(g)&&HUD.btn.includes(b)))return false;
  for(const u of g.units){
    if(u.team!==1||!u.alive||u.reset||u.def.sunk||u.kind==='boss'||u.fly||u.swal>0)continue;
    // 碰撞半径外给尖角和翅膀留 5，最多覆盖中心 16 个逻辑像素。
    const [x,y]=W2S(u.x,u.y);
    if(Math.hypot(p.x-x,p.y-(y-uz(u)*VIEW.z))<=Math.min(16,(u.r+5)*VIEW.z))return true;
  }
  return false
}
function onDown(e) {
  khEco.get('loot')?.dismiss?.();
  e.preventDefault(); sndInit(); if (!live()) return; const p = toLog(e), I = G.input;
  const hit = (b, m) => {
    const d=Math.hypot(p.x-b.x,p.y-b.y);
    return d<=b.r || (d<=b.r+m && (b===HUD.menu || !khMobAtKeyEdge(G,p,b)));
  };
  if(G.crownTransfer?.kind&&!hit(HUD.menu,10))return;
  if(khQuickUse.down(e,p))return;
  if((G.raid||G.ks)&&!HUD.mapBig&&khOrderDown(G,p,e))return;
  if(G.raid&&!HUD.mapBig&&khTacticDown(G,p,e))return;
  if(!HUD.mapBig&&khHasAtlas(G)&&ntAtlasRepeat(G,p))return;
  if (HUD.mapBig) {
    if(khHasAtlas(G))return ntAtlasDown(G,p,e);
    if(G.tw){if(twMapTap(p,e))return}
    HUD.mapBig = false; sfx('click', .6); return
  }
  if (G.kind==='dungeon') {
    const b=HUD.retreat;
    if (b && p.x>=b.x && p.x<=b.x+b.w && p.y>=b.y && p.y<=b.y+b.h && khCanRetreat(G)) {
      khRetreatPrompt(khRaidLost(G));
      return;
    }
    if (khMeterTap(p)) return;
  }
  const inTown=khTownField(G);
  if(!inTown){
    const b=HUD.basic;
    if (p.x>=b.x-2 && p.x<=b.x+b.w+2 && p.y>=b.y-2 && p.y<=b.y+b.h+2) {
      khCycleMode();
      return;
    }
    if(khEco.get('loot')?.switchTap?.(G,p))return;
  }
  if (khMountTap(G,p)) return;
  if (khWearTap(G,p)) return;
  if (G.kind === 'arena' && arenaDown(p)) return;      // 竞技场：菜单键是认输，药水键不能用（65_arena.js）
  if (G.kind === 'bg' && bgDown(p)) return;      /* 战场：菜单键是离开、药水不能用、点小地图、点队友（66_bg.js） */
  if (!inTown&&chatDown(p)) return;      /* 左边的聊天小气泡（66_social.js） */
  if (!inTown&&statusTap(p)) return;      /* 乙：点状态栏的图标看说明（52_status.js）；点别处只收起小卡、照常往下走 */
  if (G.kind === 'dungeon' && khBossBarTap(G, p)) return;      /* 多首领同场：点血条选中那个首领（ui/hud.js） */
  if (G.kind === 'field' || G.big || G.five) { const m = HUD.map; if (p.x >= m.x - 6 && p.x <= m.x + m.w + 6 && p.y >= m.y - 4 && p.y <= m.y + m.h + 6) { if(khHasAtlas(G))return ntAtlasOpen(G); HUD.mapBig = true; sfx('open'); return } }
  if(khRateTap(p.x,p.y))return;
  if (hit(HUD.menu, 10)) { sfx('click'); openMenu(hasDot() ? (talLeft(CH) > 0 ? 'tal' : 'bag') : 'char'); return }
  if (HUD.ctxOn) { const b = HUD.ctx; if (p.x >= b.x - 6 && p.x <= b.x + b.w + 6 && p.y >= b.y - 6 && p.y <= b.y + b.h + 6) { sfx('click'); HUD.ctxOn.fn(); return } }
  if(!inTown){
  for (let i = 0; i < SK_SLOTS; i++) if (hit(HUD.btn[i], 5)) { if (khAimable(G, i)) return khAimBegin(G, e, p, i); press(i); if (live()) PT.set(e.pointerId, { role: 'btn', i }); return }
  if (hit(HUD.cyc, 6)) { if (khAimable(G, -1)) return khAimBegin(G, e, p, -1); I.cycle = 1; sfx('click', .6); return }
  if (G.player.sk[SK_SLOTS] && hit(HUD.buff, 5)) { khPressBurst(); return }
  if (HUD.drum && hit(HUD.drum, 5)) { sfx('click', .6); khDrumTap(); return }
  if (hit(HUD.pot, 6)) return khQuickUse.begin(e);
  if (G.kind === 'dungeon' && crewTap(p)) return;      /* 子：不在打的时候点队友的格子：他的小卡、踢人、招人（67_party.js） */
  for (let i = 0; i < G.party.length; i++) { const f = HUD.frames[i]; if (p.x >= f.x - 4 && p.x <= f.x + f.w + 4 && p.y >= f.y - 2 && p.y <= f.y + f.h + 2) { I.ftarget = G.party[i].id; sfx('click', .6); return } }
  }
  if(G.raid&&G.khWheel&&khOrderPointDown(G,p,e))return;
  /* 摇杆只认左下角一块（khJoyZone），框里按哪儿哪儿就是摇杆。框里也点得到怪：按下去先看手指底下有没有怪——有就是选它；按住拖开一点才变成摇杆 */
  const slope=bpAngle(G);
  const [worldX,worldY]=slope?bpTurn(p.x-LW/2,p.y-LH/2,-slope):[0,0];
  const touchX=slope?worldX+LW/2:p.x,touchY=slope?worldY+LH/2:p.y;
  const left = khJoyZone(p); let best = null, bd = left ? 44 : 52; for (const u of G.units) if (u.team === 1 && u.alive && !u.reset && !u.def.sunk) {
    const [X,Y]=W2S(u.x,u.y), d=u.kind==='boss' ? khBossPick(u,touchX-X,touchY-Y) : Math.hypot(touchX-X,touchY-(Y-uz(u)*VIEW.z)); if (d < bd) { bd = d; best = u } }
  if(!best&&!left&&khWalk.nearKeys(p))return;
  // 章节构建在 khSmallPick 后插入南境点地寻路。先让活怪和摇杆占位，再派发地面交互。
  if(G.pine&&!best&&!left&&khEcoScene.tap(G,touchX,touchY))return;
  best=khSmallPick(G,touchX,touchY)||best;
  if(!G.pine&&!best&&!left&&khEcoScene.tap(G,touchX,touchY))return;
  if (best) { I.target = best.id; HUD.lastPick = best.id; sfx('click', .5) }
  if(!best&&!left&&khWalk.tap(G,touchX,touchY))return;
  if (left && !JOY.on) { if (best) { PT.set(e.pointerId, { role: 'tap', x: p.x, y: p.y }); try { CV.setPointerCapture(e.pointerId) } catch (er) { } } else startJoy(e.pointerId, p) }
}
function startJoy(id, p) { khWalk.stop();JOY.at=NOW;JOY.tap={x:p.x,y:p.y};if(G?.ydRaid)G.ydPath=G.ydDest=null; if(G?.ntRoute)ntAtlasStop(G); JOY.on = true; JOY.id = id; JOY.ox = p.x; JOY.oy = p.y; JOY.kx = JOY.ky = 0; HUD.joyTip = 0; PT.set(id, { role: 'joy' }); try { CV.setPointerCapture(id) } catch (er) { } }
function onMove(e) {
  if (!live()) return; const r = PT.get(e.pointerId);
  if(r?.role==='quick')return khQuickUse.move(r,e);
  if(r?.role==='tactic'){const q=toLog(e);if(Math.hypot(q.x-r.x,q.y-r.y)>16)r.drag=true;return}
  if(r?.role==='aim')return khAimMove(toLog(e));
  if(r?.role==='orders')return khOrderPointerMove(G,r,toLog(e));
  if(r?.role==='ntMap'||r?.role==='twGuide'){
    const p=toLog(e);if(Math.hypot(p.x-r.x,p.y-r.y)>13)r.cancel=true;
    return;
  }
  if (r && r.role === 'tap' && !JOY.on) { const p = toLog(e); if (khJoyZone(r) && Math.hypot(p.x - r.x, p.y - r.y) > 14) { startJoy(e.pointerId, r); joyMove(p) } return }      // 在左下角按到怪或空地、又拖开了：还是要走路
  if (!JOY.on || e.pointerId !== JOY.id) return; joyMove(toLog(e));
}
function joyMove(p) {
  let dx = p.x - JOY.ox, dy = p.y - JOY.oy; const l = Math.hypot(dx, dy);
  if (l > JR) { const k = (l - JR) / l; JOY.ox += dx * k; JOY.oy += dy * k; dx -= dx * k; dy -= dy * k }      // 底座跟着手指走：一推就全速，回拉一小段就掉头
  const l2 = Math.hypot(dx, dy); if (l2 > JDEAD) { JOY.tap = null; G.input.mx = dx / l2; G.input.my = dy / l2 } else { G.input.mx = G.input.my = 0 } JOY.kx = dx; JOY.ky = dy;
}
function onUp(e) {
  const r = PT.get(e.pointerId); PT.delete(e.pointerId);
  if(r?.role==='quick')return khQuickUse.up(r,e);
  if(r?.role==='tactic')return khTacticUp(G,r,e);
  if(r?.role==='aim')return khAimUp(G,e);
  if(r?.role==='orders')return khOrderPointerUp(G,r,e);
  if(r?.role==='ntMap')return ntAtlasUp(r,e);
  if (r && r.role === 'btn' && G) { let still = false; for (const v of PT.values()) if (v.role === 'btn' && v.i === r.i) still = true; if (!still) G.input.hold[r.i] = 0 }
  const spot=JOY.on&&e.pointerId===JOY.id&&e.type==='pointerup'&&live()&&khWalk.quick()&&JOY.tap;
  if (JOY.on && e.pointerId === JOY.id) { JOY.on = false; if (G) { G.input.mx = G.input.my = 0 } }
  if(spot&&!G.pine&&!G.ql&&!G.tw)khEco.get('corpse').tap(G,spot.x,spot.y)||khWalk.tap(G,spot.x,spot.y);
}
// 锁屏、失焦和暂停都可能没有 pointerup 或 keyup。只撤销还没执行的指令，保留读条、目标和冷却。
function khReleaseControls(keepMap=false){
  khQuickUse.close();
  khEco.get('loot')?.dismiss?.();
  if(G?.khWheel)G.khWheel=null;
  khAim=khAimLock=null;
  // 翻攻略时暂停寻路，返回后仍是刚才选中的地图和路线。blur 传入的是事件对象。
  if(keepMap!==true&&SCREEN!=='guide'){
    if(G?.ntRoute)ntAtlasStop(G);
    if(HUD.ntAtlas||G?.ydRaid&&HUD.mapBig)ntAtlasClose();
  }
  for(const k of Object.keys(KEYS))delete KEYS[k];
  for(const id of PT.keys()){
    try{if(CV?.hasPointerCapture?.(id))CV.releasePointerCapture(id)}catch{}
  }
  PT.clear();
  JOY.on=false;JOY.id=-1;JOY.kx=JOY.ky=0;
  khWalk.stop();
  HUD.down.fill(0);
  if(!G)return;
  const i=G.input,p=G.player;
  if(i){
    if(khHasAtlas(G))i.ntPullId=i.pull=0;
    i.press.length=0;i.hold.fill(0);
    i.mx=i.my=i.pot=i.cycle=i.target=0;i.ftarget=-1
  }
  if(p){
    p.queue=p.chase=null;p.mx=p.my=0
  }
}
function keyInput() { if (JOY.on || !G) return; const x = (KEYS.d || KEYS.arrowright ? 1 : 0) - (KEYS.a || KEYS.arrowleft ? 1 : 0), y = (KEYS.s || KEYS.arrowdown ? 1 : 0) - (KEYS.w || KEYS.arrowup ? 1 : 0), l = Math.hypot(x, y) || 1; G.input.mx = x / l; G.input.my = y / l }
/* —— 战斗模式。开着的时候电脑替你出手；摇杆一动就归你，手一松又接回去。野外只在开开关的地方附近打，不会满地图跑 —— */
const AUTO_R = 1100, AUTO_RMAX = 2000;      /* 自动战斗找怪的范围（以开自动的地方为中心）；附近一只能打的都没有时慢慢放大到 AUTO_RMAX */
function autoAnchor() { const P = G.player; if (G.kind !== 'field') return; const O = G.autoOpt || (G.autoOpt = { r: AUTO_R, mobs: null, hold: false }); O.ax = P.x; O.ay = P.y; O.r = AUTO_R }
/* 附近一只能打的怪都没有（被清光了、刚好没刷）：范围一档档放大，找到了就不再放大；重新定点（推摇杆、重开自动）时回到 AUTO_R */
function autoWiden(G, P, O) { if (O.hold || P.combat || O.r >= AUTO_RMAX) return; for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && !e.elite && e.lv <= P.lv + 2 && len2(e.x - O.ax, e.y - O.ay) <= O.r) return; O.r = Math.min(AUTO_RMAX, O.r + 300) }
// 按钮、快捷键与入场共用一套状态。全自动只在本场有效，手动和基础自动可跨场记忆。
const KH_MODES=['手动','基础自动','全自动'];
function khMode(g){return g.auto && !g.raid?2:g.khBasic?1:0}
function setAuto(on) {
  const next=!!on && !G.raid;
  G.auto=next;
  G.manual=!next || Math.abs(G.input.mx)>.05 || Math.abs(G.input.my)>.05;
  G.player.pick=0;
  if(next){
    G.khBasic=false;
    autoAnchor();
    if(G.autoOpt){G.autoOpt.hold=false;G.autoOpt.stay=false}
  }
}
function khBeginControls(){
  setAuto(false);
  G.khBasic=SAVE.set.khBasic!==0;
}
function khSetMode(mode){
  if(!G || G.state!=='play' || !Number.isInteger(mode) || mode<0 || mode>(G.raid?1:2))return;
  const p=G.player,I=G.input;
  if(p.cast?.khBasic || (G.auto && p.cast?.khAuto))cancelCast(G,p);
  // 停止旧模式的走位、排队与自动前进，保留实际冷却、当前目标和正在操作的摇杆。
  if(G.ntRoute)ntAtlasStop(G);
  if(G.ydRaid)G.ydPath=G.ydDest=null;
  if(G.five){G.five.walk=false;G.five.order=false}
  if(G.ks?.star){G.ks.star.order=null;G.ks.star.pull=0}
  p.chase=null;p.queue=null;p.mx=I.mx;p.my=I.my;
  if(G.tw)twResetAI(p);
  I.hold.fill(0);I.press.length=0;I.pot=0;
  setAuto(mode===2);
  G.khBasic=mode===1;
  const id=khBasicId(p);
  const hint=mode===0?'手动 · 技能和走位由你控制':
    mode===1?(p.sk.includes(id)?'基础自动 · 交战后只施放「'+khBarName(id,SK[id],p.flags)+'」':'请先把「'+SK[id].n+'」放上技能栏'):
    G.five?'全自动 · 自动掷点，满包转待领取':'全自动 · 推动摇杆可暂时接手';
  toast(hint);sfx('click',.65);
  // 全自动不写入存档，下一场回到基础自动。
  if(SAVE.set.khBasic!==Number(mode!==0)){
    SAVE.set.khBasic=Number(mode!==0);
    saveGame();
  }
}
function khCycleMode(){
  if(G)khSetMode((khMode(G)+1)%(G.raid?2:3));
}
/* —— 场景 —— */
function resetPlay() {
  khEco.get('loot')?.recover(CH);
  if(khPilotScene)khPilotRelease();
  if(SCENE.tiles?.vista){
    for(const room of SCENE.tiles.vista.values())khPilotFree(room.cv);
    SCENE.tiles.vista.clear()
  }
  if(ydPending.size||ydArt.abyss||SCENE.key==='big_youdu')ydReleaseArt();
  // 离开五人本即释放底图、石桥与场景物件的引用，避免回城后占用画布内存。
  if(SCENE.kind==='five'){SCENE.g=null;SCENE.props=[];SCENE.kind=SCENE.key=''}
  HUD.mapBig = false; fxReset(); ACC = 0; PAUSED = false; khReleaseControls(); PEND = null; HUD.ctxOn = null; HUD.track = []; HUD.mark = null; SLOWT = 0 }
function toTitle() { khReleaseControls(); G = null; CH = null; buildTitle(); uiShow('title') }
// 仅登录和锁屏唤醒按上次在线时间积攒。在线逛城、打开菜单、打完副本回城不会产生休息经验。
let khRestArrival=null;
function khReturnFromRest(){khRestArrival=CH;enterCity()}
function khWakeRest(){
  const r=idleCalc(CH,Date.now());
  if(r)saveGame();  // 先存后提示，切走或关闭提示时也不会重算。
  return r&&r.h>=.15?r:null
}
function enterCity(after) {
  if(khEco.get('corpse').farewell(G))return;
  // 秘境续队返回集合石时，先处理跨日、战利品和离线结算，再打开目标页。
  let news='';
  // 结算完先执行续队或返回遗迹的回调。它们需要尚未加载其他场景的角色。
  const readyCity=()=>{
    if(typeof after==='function')after();else uiShow('city');
    if(news){toast(news);news=''}
  };
  if(G)kcUrgent();
  if(G?.ks?.done&&G.ks.res)ksPayNow(G);
  if(G)khApplyQuality();
  if (G && G.ks) { ksAbandon(CH, G); ksRunEnd(G) }      // 山海秘境没打完就回城：这把结束，镇石不升
  khAutoOccupied(CH?.guild,socNow());
  if(khAutoCatch(()=>enterCity(after)))return;
  news=[ksRunBack(CH),khOrangeNews(CH)].filter(Boolean).join('　');      // 镇石退回（ui/keystone.js）、通用橙装补发（gear/orange.js），进了城说一声
  G = null; resetPlay();
  const rest=khRestArrival===CH?idleCalc(CH,Date.now()):null;
  khRestArrival=null;
  const r=rest&&rest.h>=.15?rest:null;
  saveGame(); buildCity();
  const back = () => {
    buildCity();
    const points = Number(CH.talBack);
    if (!(points > 0)) return readyCity();
    const close = go => { delete CH.talBack; saveGame(); if (go) openMenu('tal'); else readyCity() };
    KhPlate.page('天赋点已退回',{bg:'altar',look:KhPlate.me(),cap:'重新修习',seal:'退回'},
      '<div class="note">现在可以点满一系，'+(TREE[CH.cls].length>2?'另外两系':'另一系')+'最多点到第二层。请到天赋页重新分配。</div><div class="plLine">已退回<em>'+points+' 点</em></div>',
      [{t:'去天赋页',big:1,fn:()=>close(true)},{t:'稍后再点',fn:()=>close(false)}]);
  };
  const ready = () => r ? showIdle(r,back) : back();
  if (CH.khLoot?.length) khRunLoot(ready); else if (r || CH.talBack) ready(); else readyCity();
}
function syncHero() { if (!G) return; if (G.kind === 'arena') arenaSync(); else if (G.kind === 'bg') bgSync(); else refreshHero(G, charStats(CH)); G.bar = CH.bar; khMountSync(G,CH); HUD.dotMenu = hasDot(); hudMeta() }
function hudMeta() {
  HUD.xp = CH.lv >= LV_CAP ? null : { fr: CH.xp / xpNeed(CH.lv) }; HUD.dotMenu = hasDot(); if (!G || G.kind !== 'field') return;
  const here = Q => qZone(Q) === ZONE.id;      // 指引只管这张图上的任务
  HUD.track = qTrack(CH, ZONE.id); let m = null; const act = Object.keys(CH.q).map(id => QBY[id]).filter(here), on = act.find(Q => qState(CH, Q) === 'on'), rd = act.find(Q => qState(CH, Q) === 'ready'), av = QUEST.find(Q => here(Q) && qState(CH, Q) === 'avail');
  if (on) m = qWhere(CH, on); else if (rd) m = qWhere(CH, rd); else if (av) m = qWhere(CH, av); HUD.mark = m;
  for (const n of G.npcs) { const qs = qAt(CH, n.id); n.mark = qs.some(q => q.st === 'ready') ? '？' : qs.some(q => q.st === 'avail') ? '！' : qs.length ? '…' : '' }
  const rq = act.find(Q => Q.obj.k === 'relic' && CH.q[Q.id].n < qNeed(Q)), rs = rq && CH.q[rq.id]; G.relics = rq && ZONE.relics ? ZONE.relics.map(([x, y], i) => ({ x, y, i, qid: rq.id, spr: ZONE.relicSpr || '', got: rs.got.indexOf(i) >= 0 })) : null;      // 地上能捡的东西：这张图上正在做的那个「捡」任务
}
function enterField(at, zid) {      // zid：去哪张图；不写就去上次去的那张（等级不够或者没去过，按等级挑）
  zid = zid || (CH.zone && ZONES[CH.zone] && zoneOpen(CH, CH.zone) ? CH.zone : zoneFor(CH)); CH.zone = zid;
  sndInit(); resetPlay(); G = newField(charStats(CH), CH.fac, Date.now() & 0xfffffff, at ? { at, zone: zid } : { zone: zid }); G.bar = CH.bar; khMountSync(G,CH); hudLayout(); sceneField(CH.fac);
  const cp = G.camp; G.npcs = NPC[CH.fac].filter(n => (n.zone || 'wastes') === ZONE.id).map((n, i) => ({ id: n.id, n: n.n, x: cp[0] + n.dx, y: cp[1] + n.dy, face: PI / 2 + (n.dx > 0 ? .5 : n.dx < 0 ? -.5 : 0), ph: i * 2.3, L: mkLook(n.look, n.race, CH.fac, 0, n.id), mark: '' }));
  CAM.x = G.player.x; CAM.y = G.player.y - 40; hudMeta(); HUD.joyTip = 1; khBeginControls(); uiShow('');
  let seen = false; try { seen = !!localStorage.getItem('kh_party05_tut_field') } catch (e) { } if (!seen) { PAUSED = true; showTut('field', () => { uiShow(''); PAUSED = false; ACC = 0 }) }
}
function khStageStart(){
  HUD.ctxOn = null;
  HUD.mBase = {};
  for(const u of G.party)HUD.mBase[u.id] = u.dmg;
}
function afterStage() {
  if(G.big)return raidAfterStage();
  khStageStart();
  if(G.five)sceneFiveMap(G);
  else if(G.stage.room==='seal')sceneSeal();
  else sceneHall(G.stage.th ?? G.stageI);
  fxReset(); CAM.x = G.player.x; CAM.y = G.player.y - 90;
  if(G.stage.boss)banner(G.stage.bn || MOB[G.stage.boss].n, '#f0e6d0', 2.4);
  else banner(G.stage.n, '#d8cfbd', 1.8);
}
function enterDungeon(id='ruins',heroic=false) {      // id：哪个副本（DUNGEON 的键）；不传就是第一个「星陨遗迹」——野外那扇门走的就是这个
  if(!CH || !Object.hasOwn(DUNGEON,id))return;
  heroic=!!DUNGEON[id].raid && heroic===true;
  const why=dgWhy(id,heroic);
  if(why){toast(why);return}
  sndInit(); resetPlay(); G = newDungeon(charStats(CH), id, Date.now() & 0xfffffff, { heroic, from: raidFrom(CH,id,heroic),
    ...(id==='night'?{courtOwner:CH,courtLive:true}:{}),
    ...((id==='youdu'||id==='tianqing')?{landOwner:CH,landLive:true}:{}),
    khLandVisit:id==='youdu'||id==='tianqing'?raidWeek(CH,heroic).khLandVisit?.[id]:null, ntVisit:id==='night'?raidWeek(CH,heroic).ntVisit:null, done: DUNGEON[id].raid ? raidWeek(CH,heroic).done.slice() : [] }); G.bar = CH.bar; khMountSync(G,CH); hudLayout(); G.ev.length = 0; afterStage(); hudMeta(); HUD.joyTip = 0; khBeginControls(); uiShow('');
  G.khPartyAt=socNow();
  if (!meetApply(G)) { socialParty(G); crewApply(G) }
  khRelEnter(G);
  khGearRepair.mendParty(G);
  const guide=id==='night'?'night':G.big?'raid':'dg';
  // 五人本不弹说明页，只在顶上走一句话（live/engine.js 的 khLevelHint）
  if(G.tk?.lite)return twLevelTeach(G);
  let seen = false; try { const done=localStorage.getItem('kh_party05_tut_'+guide); seen=guide==='night'?(done===NT_HERO_GUIDE||(!G.heroic&&done===NT_GUIDE)):guide==='raid'?done==='3':!!done } catch (e) { } if (!seen) { PAUSED = true; showTut(guide, () => { uiShow(''); PAUSED = false; ACC = 0 }) }
}
/* —— 内核报上来的事：杀了怪、过了关、团灭……在这里结算经验、掉落、任务 —— */
function onLevelUp() { syncHero(); const P = G.player; P.hp = P.hpMax; if (CLS[P.cls].res.start !== 0) P.res = P.resMax; banner('升到 ' + CH.lv + ' 级！', '#ffd766', 2.6); sfx('levelup'); burst(P.x, P.y, 30, 30, 'gold', 160, 6, .9, 120); ring(P.x, P.y, 10, 160, .6, '255,215,102', 5); const s = levelNote(); if (s) feed(s, '#ffd766'); { const zn = zoneNote(CH); if (zn) feed(zn[0], zn[1]) } }      /* 新地图、副本能进了、满级以后干什么（75_zone2.js） */
function metaEvents() {
  // 击杀与团灭同拍时，战斗循环可能在末尾结算前返回。
  if(G.landProgress?.pending.length)khLandSaveMarch(G);
  if(G.courtProgress?.pending.length)ntCourtRecord(G);
  khMountEvents(G,CH);
  if (G.big) khRecordsTick(G,CH);
  khStageEvents(G);
  if (G.kind === 'arena') return arenaMeta();      // 竞技场：没有杀怪和掉落，另算（65_arena.js）
  if (G.kind === 'bg') return bgMeta();      /* 战场：占点、击杀、复活、打完，另算（66_bg.js） */
  const P = G.player, dg = G.kind === 'dungeon'; let dirty = false, storeDrops = false;
  for (const e of G.ev) switch (e.k) {
    case 'khLegend': khLegendFX(G,e); break;
    case 'khDrum': khDrumBeat(G,e); break;
    case 'khLaid': khCrewLaid(G,e); break;
    case 'khFed': khCrewFed(G,e); break;
    case 'khMendBot': khMendBotFloat(G,e);feed('队友用机器人修好了装备 · '+e.n+' 人 · '+num(e.cost)+' 金','#a9e2a0'); break;
    case 'khOr': khOrFX(G,e); break;      // 橙装（ui/orange.js）
    case 'khSu': khSuFX(G,e); break;      // 团本套装（ui/suits.js）
    case 'kill': {
      const r = e.landKey?e.landAward:e.courtKey?e.courtAward:onKill(CH,e,dg,G);
      if(!r)break;
      if(r.pending||!dg&&e.elite)storeDrops=true;
      if(e.landKey||e.courtKey)khEco.get('loot')?.trace(G,e);
      const nm = e.landName||e.courtName||MOB[e.mob].n.split(' · ').pop(); dirty = true;
      if(r.gold&&(e.courtKey||e.landKey)&&(r.items.length||r.khFind))feed(nm+'　金币 +'+r.gold,'#e8c860');
      if (!dg) feed(nm + (r.xp ? '　经验 +' + r.xp + (r.bonus?'（含休息 +'+r.bonus+'）':'') : '') + (r.pending?'　待拾取':r.gold?'　金币 +' + r.gold:''), '#c8b8f0'); else if (e.boss&&r.gold) feed(nm + '　金币 +' + r.gold, '#e8c860');
      for (const id of r.items) { const up = isUp(CH, id); feed('得到 【' + ITEM[id].n + '】' + (up ? ' ↑ 比身上的好' : ''), QCOL[ITEM[id].q]); khChime('gear',ITEM[id].q) }
      if(r.sold)feed('背包已满，自动出售 +'+r.sold+' 金币','#dcbe84');
      if(r.khFind){
        if(r.khFind.mount) {
          const m=KH_MOUNTS[r.khFind.mount];
          feed('驯服坐骑 · '+m.n, QCOL[m.q]);khChime('first');
          banner('获得坐骑 · '+m.n,'#ffdc94',2.2)
        }
        if(r.khFind.held)feed(ITEM[r.khFind.item].n+' 已保留，去背包「待领取」收取','#e4c790');
        saveGame()
      }
      for (const q of r.q) { feed(q.Q.n + (q.need > 1 ? ' ' + q.n + ' / ' + q.need : '') + (q.done ? '　做完了，回去交' : ''), q.done ? '#7fe08a' : '#f0e2b8'); if (q.done) sfx('quest') }
      if (r.up) onLevelUp();
    } break;
    case 'respawn': toast('回到营地了。脱战几秒会自己回血'); CAM.x = P.x; CAM.y = P.y; break;
    case 'stage': afterStage(); break;
    case 'twBreach':banner(e.by==='charge'?'裂墙崩塌 · 捷径已开':'爆破完成 · 道路已通','#f8cf82',2);break;
    case 'twEnter':banner(e.place,'#ffe3a9',1.55);break;
    case 'fiveShift':
      // 过桥只切换本区的统计基准，镜头、行走和全程战绩连续。
      khStageStart(); meterSnap();
      break;
    case 'clear':
      if(G.rideDemo && !G.crown && e.boss==='nt_rider')break;
      dirty = true;
      if (e.last && !G.ks) khPostClear(G);
      // 秘境只保留逐王核心橙装和整趟结算，不能从尸体再开一箱。
      if (G.ks) { if (e.boss) khOrangeKsClear(CH, G, e.boss); break }
      if (e.boss) khQueueLoot(e.boss, !!e.last);
      // 团本先摸尸体再掷点（economy/corpse.js），没东西可摸才照旧排掷点窗。
      if (e.boss && !khEco.get('corpse').hold(G,e) && !e.last) PEND = { boss:e.boss, t: G.crown&&e.boss==='nt_rider'?4.3:1.8, fn: () => showRoll(e.boss, () => { PAUSED = false; ACC = 0; uiShow('') }) };
      break;
    case 'ksDone': dirty = true; khPostClear(G); break;      // 秘境以整趟打通为准，进度没满时打倒尾王不算
    case 'wipe':
      if(dg&&!G.khRetreat&&!e.retreat){
        const w=G.big?G.khWipe:null;
        khRelBattle(G,w?.id||G.stage?.boss||'',false,false,w?.left);
        dirty=true;
      }
      if(dg){G.khMend=khGearRepair.mendParty(G);if(G.khMend)dirty=true}
      PEND = { t: 1.6, fn: showWipe }; break;
  }
  if (P.pot !== CH.pot) CH.pot = P.pot;
  if(G.ks?.done&&G.ks.res&&!G.ks.paid)ksPayNow(G);
  if(G.ks?.run&&ksTime(G)>G.ks.limit)ksRunEnd(G);
  // 同拍多杀只写一次。掉落和任务一起落盘，失败时保留凭据并沿用原存档重试。
  if (dirty) { hudMeta(); SAVET = storeDrops&&saveGame()?20:Math.min(SAVET,1) }
}
/* 每隔一小会儿看一眼：旁边有没有能对话的人、遗迹的门、地上的遗物；副本里这一关清完了没有 */
function khCanResumeWalk(g){
  return g?.five&&!g.pull&&!g.auto&&!g.five.walk&&!g.five.order&&!PEND&&g.state==='play'&&
    (g.cleared||g.player.y>(g.stage?.fork?510:g.tank===g.player?285:330));
}
function khCanOrderTank(g){
  return g.five && !g.auto && !g.pull && !g.cleared && !g.five.order && !g.five.walk &&
    g.tank !== g.player && g.tank?.alive && g.player.y <= 330 && g.state === 'play' && !PEND;
}
function slowTick() {
  if(G.tw)return twContext(G);
  const P = G.player; HUD.ctxOn = null; if (!P.alive) return;
  if (G.big) { raidCtx(); return }      /* 团本大地图：附近有怪就出「开怪」 */
  if (G.kind === 'field' && G.auto) { const O = G.autoOpt; if (G.manual) autoAnchor(); const inCamp = len2(P.x - G.camp[0], P.y - G.camp[1]) < 340; if (G.manual && inCamp) O.stay = true; if (!inCamp) O.stay = false; O.hold = inCamp && O.stay; autoWiden(G, P, O); O.mobs = []; for (const id in CH.q) { const o = QBY[id].obj, s = CH.q[id]; if ((o.k === 'kill' || o.k === 'collect') && s.n < qNeed(QBY[id])) for (const m of o.mobs) O.mobs.push(m) } }
  if (G.kind === 'field') {
    for (const n of G.npcs) if (len2(P.x - n.x, P.y - n.y) < 74) { HUD.ctxOn = { s: '对话 · ' + n.n, fn: () => openNpc(n) }; break }
    const gd = ZONE.gate ? len2(P.x - ZONE.gate[0], P.y - ZONE.gate[1]) : 1e9;
    fieldSpots(P);      // 「探路」任务：走到地方就算（75_zone2.js）
    fieldGate(P);      /* 别的图的副本门：青岚泽的古祭坛 → 凶水泽，幽都山的幽都之门（75_zone2.js） */
    if (gd < 170 && (ZONE.dg || 'ruins') === 'ruins') { const b = qBump(CH, 'q11'); if (b) { feed('找到了遗迹的门　回去告诉队长', '#7fe08a'); sfx('quest'); hudMeta() } if (!HUD.ctxOn) {
      const why=dgWhy('ruins');
      HUD.ctxOn=why?{s:'星陨遗迹 · '+why,fn:()=>toast(why)}:
        {s:'进入 星陨遗迹'+(CH.lv<10?'（建议 10 级）':''),fn:()=>{saveGame();enterDungeon()}};
    } }
    if (G.relics) for (const q of G.relics) if (!q.got && len2(P.x - q.x, P.y - q.y) < 36) { q.got = true; CH.q[q.qid].got.push(q.i); const b = qBump(CH, q.qid); sfx('loot'); burst(q.x, q.y, 10, 12, 'gold', 90, 5, .6, 80); if (b) feed(QBY[q.qid].obj.item + ' ' + b.n + ' / ' + b.need + (b.done ? '　做完了，回去交' : ''), b.done ? '#7fe08a' : '#f0e2b8'); hudMeta(); break }
  } else if(G.stage?.fork&&!G.cleared&&!G.pull&&!G.ks.star.order&&G.state==='play'&&!PEND&&!G.auto){
    HUD.ctxOn={s:ksStarArmed(G.ks,G.stageI)?'拉出口守卫':'选路开怪',fn:()=>{
      if(!G.stage?.fork||G.cleared||G.pull)return;
      if(ksStarArmed(G.ks,G.stageI))ksStarOrder(G,G.stageI,G.ks.star.plan[G.stageI]);
      else HUD.mapBig=true;
      HUD.ctxOn=null;
    }};
  } else if (khCanOrderTank(G)) {
    HUD.ctxOn = { s: '坦克开怪', fn: () => {
      if(khCanOrderTank(G))G.five.order = true;
      HUD.ctxOn = null;
    }};
  } else if (khCanResumeWalk(G)) {
    // 手动与基础自动均可点一次走到下一处，途中推摇杆即可接管。
    HUD.ctxOn = { s: '自动寻路', fn: () => {
      if(khCanResumeWalk(G))G.five.walk = true;
      HUD.ctxOn = null;
    }};
  }
}
// 遮罩后的场景降低刷新率。菜单、装备预览、音乐和实际战斗仍用各自的时钟。
let khPaintAt=-100,khPaintMode='',khPaintNext=0;
let khSuspended=false,khSuspendedAt=0,khWaitResume=false;
/* —— 出错兜底：坏掉的那一拍跳过去，事件不重复结算；连着出错就停下来，先存档，再让玩家选怎么走。错误记在本机，设置页可以一键复制 —— */
const KH_FAULT={key:'kh_party05_faults',rows:null,n:0,t0:0,open:false};
function khFaults(){
  if(!KH_FAULT.rows){try{KH_FAULT.rows=JSON.parse(localStorage.getItem(KH_FAULT.key)||'[]')}catch(e){}if(!Array.isArray(KH_FAULT.rows))KH_FAULT.rows=[]}
  return KH_FAULT.rows
}
function khFault(where,e,soft){      // soft：声音这类不影响打的，只记不停
  const text=String(e&&e.stack||e&&e.message||e).replace(/https?:\/\/[^\s)]+/g,'[网页]').slice(0,900),v=khVer(),L=khFaults();
  let r=L.find(x=>x.text===text&&x.where===where&&x.v===v);
  if(r){r.n++;r.t=Date.now()}
  else{
    r={t:Date.now(),n:1,v,where,scr:SCREEN,at:G?(G.dgId||G.zone&&G.zone.id||G.kind):'',boss:G&&G.boss&&G.boss.mob||'',hero:!!(G&&G.heroic),sec:G?Math.round(G.t):0,who:CH?CH.cls+' '+CH.lv+' 级':'',text};
    L.unshift(r);if(L.length>20)L.length=20;
  }
  if(r.n===1||r.n%100===0)try{localStorage.setItem(KH_FAULT.key,JSON.stringify(L))}catch(err){}
  if(soft)return;
  if(NOW-KH_FAULT.t0>6||NOW<KH_FAULT.t0){KH_FAULT.n=0;KH_FAULT.t0=NOW}
  if(++KH_FAULT.n>=12)khFaultStop();
}
function khFaultText(){
  return '开荒05 错误记录 '+new Date().toLocaleString('zh-CN')+' '+navigator.userAgent+'\n'+khFaults().map(r=>[new Date(r.t).toLocaleString('zh-CN'),'版本'+r.v,'×'+r.n,r.where,r.scr,r.at,r.boss,r.hero?'英雄':'',r.sec+'秒',r.who].filter(Boolean).join(' | ')+'\n'+r.text).join('\n\n')
}
function khFaultStop(){
  if(KH_FAULT.open||!G)return;
  KH_FAULT.open=true;PAUSED=true;khReleaseControls();
  const saved=CH?saveGame():true,done=fn=>()=>{KH_FAULT.open=false;KH_FAULT.n=0;fn()};
  const b=[{t:'回主城',big:1,fn:done(()=>{try{enterCity()}catch(e){khFault('回城',e,1);G=null;resetPlay();buildCity();uiShow('city')}})},{t:'复制错误信息',fn:khCopyFaults}];
  if(G.kind==='dungeon'&&!G.ks?.done&&G.state!=='done')b.splice(1,0,{t:'重整再打',fn:done(khRegroup)});
  // 画面可能正是出错的地方，这里用底图，不重画实景。
  KhPlate.page('这一场出了点问题',{bg:'bell',cap:'停一停',seal:'故障'},'<div class="note">'+(saved?'进度已经保存。':'进度没存上，请先去「存档与换机」导出备份。')+'可以重整再打，或者回主城。<small>把错误信息发给开发者能更快修好。</small></div>',b);
}
function frame(now){
  requestAnimationFrame(frame);
  try{khFrame(now)}catch(e){khFault('frame',e)}
}
// 市场自行分帧推进。按帧时钟判断间隔，系统时间回拨不会反复触发。
const khMarketChecks=new WeakMap();
function khPrepareEconomy(now){
  if(!CH||SAVE.chars[SAVE.cur]!==CH||!Array.isArray(SAVE.soc?.P)||!SAVE.soc.P.length)return;
  const last=khMarketChecks.get(SAVE);
  if(last?.id===CH.id&&now>=last.at&&now-last.at<60000)return;
  const market=khEco.get('market');
  if(!market?.prepare||khBadEconomy.has(SAVE)||khLostFocus||khDiskFailed||khWorking||khDraft||khOffering||
     KH_AUTO_BUSY||KC.leaving||KC.review||KC.checking||KC.applying||KH_FAULT.open)return;
  khMarketChecks.set(SAVE,{id:CH.id,at:now});
  const failed=e=>khFault('市场结算',e,1);
  try{market.prepare()?.catch?.(failed)}catch(e){failed(e)}
}
function khFrame(now) {
  if(khSuspended||document.hidden){LAST=now;khPaintMode='';return}
  khRateBeat(now);
  const dt = Math.min(.1, (now - LAST) / 1000 || 0); LAST = now; FDT = dt; NOW += dt; if(AC)try{khSoundTick(dt)}catch(e){khFault('声音',e,1)}
  if(khPilotScene&&(!G||SCREEN==='home'||SCREEN==='transfer'))khPilotRelease();
  if(SCREEN==='home'||SCREEN==='transfer')return;
  khPrepareEconomy(now);
  // 暂停时保留遮罩下的最后一帧。切页、旋转和回到前台会让底图失效。
  const roll=khRollWindow();khRollHurt(roll,now);
  if(G&&!roll&&(PAUSED||SCREEN==='guide')&&SCREEN!=='play'&&khPaintMode===SCREEN)return;
  if(KH_FAULT.open)return;
  const on = live()||!!roll;
  if (on) {
    KH_FLOWING=!!roll;
    khEcoScene.tick(G,dt);
    ACC += dt; let n = 0;const tickAt=khRateClock();
    while (ACC >= TICK && n++ < 6) { ACC -= TICK;      // 先扣时间：抛错以后不会原地重来
      if(!roll)keyInput();
      const input=G.input, slope=bpAngle(G);
      const mx=input.mx,my=input.my;
      if(slope)[input.mx,input.my]=bpTurn(mx,my,-slope);
      const led=!roll&&khWalk.step(G);
      try{tickG(G)}catch(e){khFault('tick',e)}
      finally{if(slope||led){input.mx=mx;input.my=my}}
      try{metaEvents()}catch(e){khFault('meta',e)}
      try{if(G)drainEvents(G)}catch(e){khFault('fx',e)}finally{if(G)G.ev.length=0}      // 不管成不成，这一拍的事只结算一次
      if(!G||KH_FAULT.open)break;
      if (G.state === 'done' && !PEND) { PEND = { t: 0, fn: G.ks ? ksShowResult : () => { const b = G.stage.boss; showRoll(b, showResult) } }; break } if (!live()&&!(roll&&khRollWindow())) break }
    khRate.cpu+=khRateClock()-tickAt;
    if(KH_FAULT.open)return;
    if (n >= 6) ACC = 0;
    SLOWT -= dt; if (SLOWT <= 0 && G) { SLOWT = .2; slowTick() }
    SAVET -= dt; if (SAVET <= 0) { SAVET = 20; if(!khTownField(G))saveGame() }
    if (PEND && G) { PEND.t -= dt; if (PEND.t <= 0) { const f = PEND.fn; PEND = null; f() } }
    PERF.ema += (dt * 1000 - PERF.ema) * .03;
    if(roll&&khRollWindow()&&G&&!G.player.alive)khRollYield(true);
    KH_FLOWING=false;
  }
  // 跳过多余的绘制，不跳过战斗、输入、音效或存盘。主城与战斗共用正常和省电两档。
  const city=!G&&SCREEN==='city'&&!!CH;
  const still=(city||on&&khTownField(G))?khCityQuiet(now):!!(on&&G)&&khCampQuiet(now),free=!!(on&&G)&&khHandsFree(now);
  const resting=still||free;
  // 站着不动又一分钟没碰屏幕，多半是放着没看，一秒画十五次就够。
  const doze=still&&khQuality()!==1&&now-PERF.touch>=60000;
  // 静止时主动限帧，不能把空闲间隔当成绘制超时。主城的实际互动另行计费。
  if(city&&!resting)PERF.ema+=(dt*1000-PERF.ema)*.03;
  if(SCREEN==='city'||SCREEN==='play'){
    const span=1000/(FX.low||(on||city)&&khSamplePerf.step===3||resting?doze?15:30:60);
    if(khPaintMode!==SCREEN||now<khPaintAt)khPaintNext=now;
    else{
      if(now+.8<khPaintNext)return;
      if(now-khPaintNext>=span)khPaintNext=now;
      // 镜头、光效和提示按两次实际绘制的间隔走，卡顿后不补画过期画面。
      FDT=clamp((now-khPaintAt)/1000,0,.1);
    }
    khPaintNext+=span;
  }else if(roll&&khPaintMode===SCREEN){
    // 整屏地图和行记底下不用画，对话和任务页后面的场景每秒画三十次。
    if(!khRollSeen())return;
    if(now-khPaintAt<32)return;
    FDT=clamp((now-khPaintAt)/1000,0,.1)
  }else if(khPaintMode===SCREEN&&now-khPaintAt<(G?75:165))return;
  khPaintAt=now;khPaintMode=SCREEN;khRate.rest=resting?doze?2:1:0;
  const scene=khViewScene(G);
  khSampleSync(!!live()||city,scene);
  const sampleScene=G?scene:'';
  if(khPilotScene&&khPilotScene!==sampleScene)khPilotRelease();
  khPilotScene=sampleScene;
  const drawStart=(live()||city&&!resting)&&typeof performance!=='undefined'?performance.now():null;
  if (!G && CH && typeof Capital!=='undefined' && Capital.suspended()) {
    if(SCREEN==='arena'||SCREEN==='bg'){CX.fillStyle='#171b21';CX.fillRect(0,0,LW,LH)}
    return;
  }
  if (!G) { paintCity(CX, CH ? CH.fac : 'seal', NOW, SCREEN === 'city' || SCREEN === 'menu' || SCREEN === 'npc' || SCREEN === 'pop' ? CH : null); if (SCREEN !== 'city') { CX.fillStyle = SCREEN === 'title' || SCREEN === 'create' ? 'rgba(8,7,6,.74)' : 'rgba(8,7,6,.6)'; CX.fillRect(0, 0, LW, LH) } if(drawStart!==null)khSampleCost(performance.now()-drawStart); return }
  try{render(G, on ? ACC / TICK : 1)}catch(e){khFault('render',e);if(CX.reset)CX.reset();else CV.width=CV.width;CX.setTransform(PXS,0,0,PXS,0,0)}
  const ui=khFieldHudBegin(CX,G);
  try{
    if(khTripHud(G.crownTransfer))khDrawTripHud(ui,G);
    else{
      khEco.get('corpse').note(ui,G);
      drawHud(ui, G);
      khEco.get('loot')?.drawSwitch?.(ui,G);
      if(!(khHasAtlas(G)&&HUD.mapBig)){
        if(G.big && !(G.night && nightHasGoal(G)) && (G.khNotice||G.khDuty?.warned||G.khDuty?.wave) && SCREEN==='play')khObjective(ui,G);
        if(G.ydRaid&&!G.crownTransfer)ydInfo(ui,G);
        if(SCREEN==='play'&&(G.raid||G.ks))khDrawOrders(ui,G);
        if(!khTownField(G))drawChatHud(ui, G);      /* 左边一条很淡的最新消息（66_social.js） */
      }
    }
    khRateDraw(ui)
  }finally{khFieldHudEnd(CX,ui)}
  if((khAim||khAimLock)&&SCREEN==='play')khAimDraw(CX,G);      /* 拖着选怪的线和小牌盖在最上面 */
  if(drawStart!==null){const ms=performance.now()-drawStart;khRate.paint++;khRate.draw+=ms;khPaintCost(ms)}
  if (SCREEN !== 'play') { CX.fillStyle = roll?'rgba(8,7,6,.3)':'rgba(8,7,6,.66)'; CX.fillRect(0, 0, LW, LH) }
}
function khRollSeen(){return SCREEN==='pop'||SCREEN==='menu'||SCREEN==='ql'&&!!$('#s-ql').querySelector?.('.ktBox')}
function khSuspendGame(){
  khReleaseControls();
  khPaintMode='';
  if(khSuspended)return;
  khSuspended=true;khSuspendedAt=Date.now();
  if(khOtherSave())return;
  if(KH_AUTO_BUSY){khWriteDisk();return}
  if(G?.ks?.done&&G.ks.res&&!G.ks.paid)ksPayNow(G);
  // 回来还在核对云档、休息经验没结算就又锁屏：只存进度，不动上次在线的时间。
  if(CH)KC.checking?khWriteDisk():saveGame();
  if(live()){khWaitResume=true;PAUSED=true}
  else if($('#khCountdown')?.isConnected&&SCREEN==='pop'){khWaitResume=true;khPauseToken++}
}
function khResumeGame(){
  if(document.hidden||!khSuspended)return;
  khSuspended=false;khPaintMode='';LAST=performance.now();ACC=0;
  if(khOtherSave()||KH_AUTO_BUSY||!CH)return;
  if(!G){
    // 离开满 9 分钟再弹出休息说明。开着背包、商人、好友锁屏也先回主城结算，不然一关页面就把上次在线的时间盖掉了。
    const due=Date.now()-CH.last>=540000;
    const inCity=()=>SCREEN==='city'||due&&!['home','title','create','transfer'].includes(SCREEN);
    if(inCity()){
      const back=()=>{if(!document.hidden&&!khSuspended&&!G&&CH&&inCity())khReturnFromRest()};
      if(due||Date.now()-khSuspendedAt>=30000)kcBeforeResume(back,due?6000:3000);else back();
    }else if(!due&&!['home','title','create','transfer'].includes(SCREEN)){
      // 短暂离开只更新额度，保留眼前页面。
      khWakeRest()
    }
    return
  }
  if(khTownField(G)&&!khTownBusy(G)&&khWaitResume&&SCREEN==='play'&&!G.pine.ui?.open?.()){
    const town=G,owner=CH,due=Date.now()-CH.last>=540000;
    const back=()=>{
      if(document.hidden||khSuspended||G!==town||CH!==owner||KC.leaving||khOtherSave())return;
      khWaitResume=false;
      const finish=()=>{if(G===town&&CH===owner){PAUSED=false;LAST=performance.now();ACC=0;uiShow('')}};
      const reward=khWakeRest();
      if(reward){
        syncHero();
        showIdle(reward,finish)
      }else finish();
    };
    if(due||KC.checking||Date.now()-khSuspendedAt>=30000)kcBeforeResume(back,due?6000:3000);else back();
    return
  }
  if(khWaitResume){
    khWaitResume=false;
    const r=khWakeRest();
    const show=()=>{const btns=$('#pbtns');if(btns?.style)btns.style.visibility='';khPauseCard()};
    if(r)showIdle(r,()=>{syncHero();show()});else show();
    return;
  }
  const r=khWakeRest();
  if(!r)return;
  const back=SCREEN;
  if(back!=='menu'&&back!=='npc'&&!live()){
    // 分配战利品或查看结算时不覆盖当前页面。
    toast('休息经验 +'+num(r.added)+' · 击杀享双倍');
    return;
  }
  showIdle(r,()=>{
    syncHero();
    if(back==='menu'){buildMenu();uiShow('menu')}
    else if(back==='npc'){buildNpc('');uiShow('npc')}
    else{PAUSED=false;ACC=0;uiShow('')}
  })
}
window.addEventListener('error',e=>{if(e.error)khFault('页面',e.error,1)});
window.addEventListener('unhandledrejection',e=>khFault('异步',e.reason,1));
function boot() {
  CV = $('#cv'); CX = CV.getContext('2d'); loadGame();khAudioBoot(); CH = null; SND_ON = SAVE.set.snd !== 0; FX.low = khQuality()===2; initGlow(); bakeVignette(); resize(); SEL = Math.max(0, SAVE.cur); buildTitle(); uiShow('title');
  // 手指按在画面上弹出一页时，同一下点击别落到新页面的按钮上（不然刚打开就被关掉）
  document.addEventListener('click', e => { if (performance.now() - UI_T < 140) { e.stopPropagation(); e.preventDefault() } }, true); CV.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  CV.addEventListener('pointerdown', onDown); CV.addEventListener('pointermove', onMove); CV.addEventListener('pointerup', onUp); CV.addEventListener('pointercancel', onUp); CV.addEventListener('lostpointercapture', onUp);
  window.addEventListener('keydown', e => { if (e.repeat || khSuspended || document.hidden || e.target?.tagName === 'INPUT') return; const k = e.key.toLowerCase(); if(SCREEN==='guide'){if(k==='escape')khMapGuideClose();return}if(k==='escape' && (SCREEN==='transfer'||SCREEN==='title')){if(!khWorking)khPortalHome();return} if(HUD.mapBig&&khHasAtlas(G)&&live()){
    if(k==='escape')ntAtlasClose();
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
      ntAtlasStop(G);ntAtlasClose();KEYS[k]=1;e.preventDefault();
    }
    if(k==='tab'||k===' ')e.preventDefault();
    return;
  }
  if(SCREEN==='region'){if(k==='escape'||k==='m')RegionAtlas.close();return}
  if(k==='escape'&&khEco.get('loot')?.dismiss?.()){e.preventDefault();return}
  if(k==='m'&&live()&&G.kind==='field'){e.preventDefault();Journey.localMap();return}
  if(SCREEN==='world'){if(k==='escape'||k==='m')WorldAtlas.close();return}
  if(khTownField(G)&&live()&&(k in SKEY||k==='8'||k==='tab'))return;
  if(live()&&G.crownTransfer?.kind&&k!=='escape'&&k!=='b')return;
  if (KEYS[k]) return; KEYS[k] = 1; if (k in SKEY && live()) press(SKEY[k]); if (k === '8') khPressBurst(); if (k === 'tab' && live()) { G.input.cycle = 1; e.preventDefault() } if (k === 'q' && live()) G.input.pot = 1; if (k === 'v' && live()) khMountToggle(G); if (k === 'r' && live() && !G.raid) khSetMode(G.auto?1:2); if (k==='g' && live()) khCycleMode(); if ((k === 'f' || k === ' ') && live() && HUD.ctxOn) { HUD.ctxOn.fn(); e.preventDefault() } if (k === 'escape' || k === 'b') { if (SCREEN==='city'&&khCityArt.tour.on)khCityArt.leave(); else if (SCREEN === 'menu') closeMenu(); else if (SCREEN === 'npc') closeNpc(); else if (live() || SCREEN === 'city') openMenu() } });
  window.addEventListener('keyup', e => { const k = e.key.toLowerCase(); KEYS[k] = 0; if (k in SKEY && G) G.input.hold[SKEY[k]] = 0 });
  $('#tgo').onclick = () => {
    if(khBadEconomy.has(SAVE)){
      khPortalOpen();khVaultNotice('本机交易或物品记录异常，已暂停写入。请先导出备份，再导入正常存档。',true);return
    }
    sndInit();sfx('click');
    if(!SAVE.chars[SEL])openCreate();else if(!khHasSex(SAVE.chars[SEL]))khChooseSex(SEL);else{pickChar(SEL);khReturnFromRest()}
  };
  $('#tdel').onclick = khAskDelete;
  $('#cback').onclick = () => { sfx('click'); buildTitle(); uiShow('title') }; $('#crand').onclick = () => { sfx('click'); $('#cname').value = NAMES[Math.floor(Math.random() * NAMES.length)] };
  $('#cok').onclick = () => { sndInit(); const nm = khPlain($('#cname').value || '').trim().slice(0, 6) || NAMES[0], ch = newChar(NEW.fac, khBodyRace(NEW.fac), NEW.cls, nm); ch.sex=NEW.sex; if (!addChar(ch)) return; sfx('quest'); SEL = SAVE.cur; enterCity() };
  $('#sp-gate').onclick = () => { sfx('click'); leaveCity() };      // 能去的图不止一张就先选（75_zone2.js）
  $('#sp-dg').onclick = () => { if (dgOpen()) { sfx('open'); openDgPick() } else { sfx('fail'); $('#sp-dg').querySelector('small').textContent = '8 级开放，建议 10 级' } };
  $('#sp-shop').onclick = () => { NPC_ON = { id: 'vendor', n: CH.fac === 'seal' ? '城里的商人' : '营里的货郎' }; buildNpc(''); uiShow('npc'); sfx('open') };
  $('#mx').onclick = () => { sfx('click'); closeMenu() }; $('#nclose').onclick = () => { sfx('click'); closeNpc() };
  // 标题页没有正在游玩的角色，关闭它不应写档。跨页更新后由玩家选择在哪一页继续。
  window.addEventListener('storage', e=>{
    if(e.key!==SAVE_KEY&&e.key!==KH_GUARD_KEY)return;
    if(!document.hidden && e.newValue!==khDiskRaw)khOtherSave();
  });
  window.addEventListener('blur',khReleaseControls);
  document.addEventListener('pointerdown',()=>{PERF.active=PERF.touch=performance.now()},true);
  document.addEventListener('keydown',()=>{PERF.touch=performance.now()},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)khSuspendGame();else khResumeGame()});
  window.addEventListener('pagehide',()=>{
    // 部分浏览器只派发 pagehide。已经存过同一帧时不再推进修订号。
    if(!khSuspended){khSuspendGame();return}
    if(khDiskRaw&&khDiskText(SAVE)===khDiskRaw)return;
    if(KH_AUTO_BUSY||CH)khWriteDisk() // 上次在线停在切到后台那一刻，挂几小时再关页也不丢休息经验。
  });
  window.addEventListener('pageshow',khResumeGame);
  let rt = 0; const rz = () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (SCREEN === 'city') buildCity() }, 80) }; window.addEventListener('resize', rz); window.addEventListener('orientationchange', rz);
  document.addEventListener('contextmenu',e=>{if(e.target?.tagName!=='INPUT')e.preventDefault()}); document.addEventListener('pointerdown', () => sndInit(), { once: true });
  csInit();
  try{kcInit()}catch(e){KC.active=false;kcMessage('仅本机 · 请检查浏览器存储','warn');kcRender()}
  $('#load').remove(); LAST = performance.now(); requestAnimationFrame(frame);
}
if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);


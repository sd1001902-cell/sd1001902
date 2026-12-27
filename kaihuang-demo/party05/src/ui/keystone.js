/* ============================================================
   山海秘境的界面：主城的「秘境碑」、面板、周宝箱、开本、
   战斗里右上角的计时条、地上的毒滩和火圈、结算和团灭弹窗。
   规则和数值在 raid/keystone.js；这里只管画和点。
   ============================================================ */
function ksCss() {
  if ($('#ks-css')) return;
  const st = document.createElement('style'); st.id = 'ks-css';
  st.textContent = `
#s-city.vista.lay:not(.tour) #sp-ks{display:none}
#s-city.vista.lay.expanded:not(.tour) #sp-ks{display:flex;z-index:3;position:absolute;left:auto!important;right:var(--way);top:276px!important;width:160px;height:43px;border-radius:5px;background:#11111bea;box-shadow:0 2px 8px #0c09166b;padding-left:8px}
.ksa{display:flex;flex-wrap:wrap;gap:6px}
.ksx{display:flex;align-items:center;gap:6px;flex:1 1 230px;padding:4px 8px 4px 4px;border-radius:5px;background:#16131ccc;border:1px solid #3b3446}
.ksx i{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--c);color:#14100c;font:700 15px var(--serif);font-style:normal;box-shadow:0 0 6px var(--c)}
.ksx b{font:600 13px var(--serif);color:#f3e6c8;white-space:nowrap}.ksx em{font-style:normal;font-size:11.5px;color:#b8ad98;line-height:1.3}
.ksx.off{opacity:.55}.ksx.off b::after{content:' 5层起';font-size:10px;color:#9a8e78}
.kss{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.kss button{height:38px;font:600 13px var(--serif)}
#s-city .spot.ks-red::after,#s-city .meet-gate.ks-red::after{content:"";position:absolute;right:1px;top:1px;width:9px;height:9px;border-radius:50%;background:#ed4a3a;box-shadow:0 0 0 1px #ffc394}

.ks-report{margin:6px auto;max-width:510px;border:1px solid #5f513c;border-radius:4px;text-align:left;font:12px/1.48 var(--serif);color:#c8b9a0;background:#141312;padding:0 10px}
.ks-report summary{cursor:pointer;font-weight:bold;color:#9fdbd6;line-height:2.55}
.ks-report div{display:flex;justify-content:space-between;gap:5px;padding:3px 0;border-top:1px solid #393328}
.ks-report b{font-weight:500;color:#f1debc}
.ks-report p{margin:0 0 6px;color:#ffe0a0}
.ks-report small,.ks-honors small{display:block;padding:5px 0;line-height:1.55;color:#b1a68e;font-size:11px}
.ks-frame .ms-ksstat .ks-record-btn{display:flex;flex-direction:column;justify-content:center;text-align:left;min-width:88px;max-width:144px;height:38px;font:12px/1.4 var(--serif);color:#ffdb95;padding:0 6px;background:#201d18;border:1px solid #776042;border-radius:3px}
.ks-record-btn small{display:block;max-width:100%;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;color:#a6d4d1;font-size:10px}
.ms-frame .ks-honors>div{box-sizing:border-box;max-height:95%;min-height:0;display:flex;flex-direction:column;text-align:left}
.ms-frame .ks-honors{grid-template-rows:minmax(0,1fr)}
.ms-frame .ks-honors header span{margin-left:7px}.ks-honors .ks-scroll{overflow:auto;min-height:0;touch-action:pan-y}
.ks-honor-row{display:grid;align-items:center;grid-template-columns:12% 24% 1fr 24%;min-height:38px;border-bottom:1px solid #53463277;font:13px var(--serif);color:#a29480}
.ks-honor-row b,.ks-honor-row small,.ks-honor-row button{text-align:center}
.ks-honor-row.earned strong,.ks-honor-row.earned b{color:#ffd688}
.ks-honor-row.earned span{color:#decaa8}
.ms-frame .ks-honor-row button{font-size:12px;min-height:30px;height:30px}
.ks-honor-hint{font:12px/1.65 var(--serif);color:#bfddd5}
.ks-dg-best{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;margin:5px 0 7px}
.ks-dg-best>div{display:grid;text-align:center;padding:5px 0;background:#161715;font:11px/1.55 var(--serif);color:#b6ac92}
.ks-dg-best b{color:#eddbb9}
.ks-dg-best strong{color:#90d5cd}
@media(max-width:780px){.ks-frame .ms-ksstat .ks-record-btn{width:116px;font-size:11px}.ks-frame .ms-ksstat>span{display:none}.ks-honors header span{letter-spacing:0;font-size:11px}}
.ksres .ks-outcome{font:700 28px var(--serif);color:#ffe9b0;text-align:center}
.ksres .ksit{display:flex;align-items:center;gap:8px;justify-content:center;margin:6px 0}
.ksres .ksit b,.ksres .ksit span{white-space:nowrap;writing-mode:horizontal-tb}   /* 别跟背包格子的 .it 撞名，不然装备名会竖着排 */
.ksr{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;font:700 11px var(--serif);font-style:normal;color:#14100c;background:var(--c)}
.ksr.miss{background:transparent;color:var(--c);border:1.5px dashed var(--c)}
.ksr.me{box-shadow:0 0 0 2px #ffe9b0}
.kstag{font-size:10.5px;padding:0 5px;border-radius:8px;background:#3a3020;color:#f0d79a}
.kstag.new{background:#203a2a;color:#9fe0b0}.kstag.vet{background:#3a2420;color:#f0a890}.kstag.fav,.kstag.friend{background:#20304a;color:#a8c8f0}.kstag.sorry{background:#33284a;color:#c8b0f0}
.ksq{font-size:11.5px;color:#cfc3a8;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ksq.no{color:#f08a70}.ksq.ok{color:#9fe0a0}
.ksdots{display:inline-flex;gap:3px;vertical-align:middle}.ksdots i{width:12px;height:12px;border-radius:50%;background:var(--c);display:inline-block}`;
  document.head.appendChild(st);
}
const ksMMSS = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) };

/* —— 自己当坦克又没点群体嘲讽的天赋：进本时提示在第几层（秘境小怪一波一波来，单体挑衅拉不住） —— */
function ksTankTip(G) {
  const P = G && G.player; if (!P || roleOf(P) !== 'tank') return;
  const f = P.flags || {};
  const tip = P.cls === 'warrior' && !f.t_bashaoe && !f.t_throwtaunt ? '秘境小怪多：点铁壁第四层「震怒」或第五层「回旋盾」，能一次拉一群'
    : P.cls === 'paladin' && !f.t_masstaunt ? '秘境小怪多：点守誓第五层「号令」，能一次拉一群' : '';
  if (tip) toast(tip, 'kstank');
}

/* —— 满级第一次看到秘境：补一块 2 层镇石并存档，提示去集合石开组 —— */
function ksGift() {
  const k = ksEnsure(CH); if (!k) return null;
  saveGame(); toast('拿到一块' + ksDgN(k.dg) + ' 2 层镇石，去集合石的「秘境」开组');
  return k;
}

/* —— 主城的秘境碑（buildCity 每次叫一下；没开放就拿掉）—— */
function ksSpot() {
  let e = $('#sp-ks');
  if (!ksOpen(CH)) { if (e) e.remove(); return }
  ksCss(); ksSync(CH); ksGift();
  if (!e) { e = document.createElement('button'); e.id = 'sp-ks'; e.className = 'spot'; $('#s-city').insertBefore(e, $('#cbar')); e.onclick = () => { sfx('click'); ksPanel() } }
  e.className='spot'+(CH.ksChest?' ks-red':'');
  $('#cbar .meet-gate')?.classList?.toggle?.('ks-red',!!CH.ksChest);
  const k = CH.keystone, S = CITY_SPOT[CH.fac], p = S.dg;
  e.style.left = p[0] * 100 + '%'; e.style.top = (p[1] * 100 + 14) + '%';
  const line=ksScore(CH)>=1700?'刻名 · '+esc(CH.name):k?ksDgN(k.dg)+' '+k.lv+' 层':'还没有镇石';
  e.innerHTML=cvs('data-ui="dg" data-col="#9fd8e0"',26)+'<span>秘境碑<small>'+line+'</small></span>';
  const fresh=ksRivalSync(CH,socWorld());
  if (ksMail(CH)||fresh) saveGame();      // 秘境分高了有人私信求带（一天最多三封）
}

/* —— 秘境碑：不再单独弹一页，主城秘境碑和副本页的入口都打开集合石里的「秘境」一类（raid/recruit.js 的 MEET） —— */
function ksAffChip(a, on) { const A = KS_AFF[a]; return '<span class="ksx' + (on ? '' : ' off') + '" style="--c:' + A.col + '"><i>' + A.n[0] + '</i><span><b>' + A.n + '</b><br><em>' + A.d + '</em></span></span>' }
function ksPanel(back) {
  if (!CH) return;
  openMeetKs(back || (() => { buildCity(); uiShow('city') }));
}
function ksChestPick(back) {
  const c = CH.ksChest; if (!c) return ksPanel(back);
  popup('周宝箱 · 挑一个部位', '<div class="note">待领 '+ksChests(CH).length+' 箱，最多保留最近 3 箱。先领 '+c.wk+' 那周的 ' + c.lv + ' 层，装等 ' + ksIl(ksLootLv(c.lv, false)) + '。</div><div class="kss">' + KS_CHEST_SLOTS.map(s => '<button class="btn" data-slot="' + s + '">' + SLOT_N[s] + '</button>').join('') + '</div>', [{ t: '返回', fn: () => ksPanel(back) }]);
  for (const b of $$('#pbody [data-slot]')) b.onclick = () => {
    if(CH.ksChest!==c)return;
    sfx('click'); const r = ksChestOpen(CH, b.dataset.slot); if (!r) { sfx('fail'); return }
    saveGame(); sfx('loot');
    popup('周宝箱', '<div class="ksres"><div class="ksit">' + cvs('data-it="' + r.id + '"', 34) + '<b style="color:' + QCOL[ITEM[r.id].q] + '">' + ITEM[r.id].n + '</b><span>装等 ' + ITEM[r.id].il + '</span></div>' + (r.got === 'hold' ? '<div class="note">背包满了，已放进背包的「待领取」。</div>' : '') + '</div>', [{ t: '好', big: 1, fn: () => ksPanel(back) }]);
  };
}

/* —— 秘境打到一半网页被系统关掉：进本时记下这一把，结算、离开、超时就划掉。下次进城还留着，就把镇石退回原层。
   只记在这台设备，不进存档。分不清网页是谁关的，所以每周最多退两次 —— */
const KS_RUN=SAVE_KEY+'_ksrun',KS_BACK_MAX=2;
function ksRunBook(){try{return JSON.parse(localStorage.getItem(KS_RUN))||{}}catch{return {}}}
function ksRunNote(wk,n,run){try{localStorage.setItem(KS_RUN,JSON.stringify({wk,n,run}))}catch{}}
function ksRunEnd(g){
  if(!g?.ks?.run)return;
  g.ks.run=false;const b=ksRunBook();ksRunNote(b.wk,b.n);
}
function ksRunBack(ch){
  const b=ksRunBook(),r=b.run,k=ch?.keystone,now=weekKey(Date.now());
  if(!r||r.id!==ch?.id)return '';
  const fresh=khWeekChanged(b.wk,now),wk=fresh?now:b.wk,n=fresh?0:b.n;
  // 镇石还是进本时降过的样子才退。在别的设备上又打过，就以那边为准。
  if(!k||k.dg!==r.dg||k.wk!==r.wk||k.lv!==r.lv-1){ksRunNote(wk,n);return ''}
  if(n>=KS_BACK_MAX){ksRunNote(wk,n);return '上一把秘境没打完，网页就关了。本周已退过 '+KS_BACK_MAX+' 次，镇石停在 '+k.lv+' 层'}
  ksRunNote(wk,n+1);k.lv=r.lv;ksSync(ch);
  return '上一把秘境没打完，网页就关了。镇石退回 '+k.lv+' 层';
}

/* —— 开本：带自己的镇石进本；进本先降一层并存档，半路退出不会白捡 —— */
// 自组读取角色保存的秘境队，保留旧世界队员编号入口供演练。
function ksStart(team,again) {
  if (!CH || !ksOpen(CH)) return; ksSync(CH); ksGift();
  const k = CH.keystone; if (!k || !Object.hasOwn(DUNGEON, k.dg)) { toast('还没有镇石'); return }
  const lv = k.lv, dg = k.dg, aff = ksAffixes(lv);
  k.lv = Math.max(KS_MIN, lv - 1);
  if (!saveGame()) { k.lv = lv; return false }
  const b=ksRunBook(),run=k.lv<lv;      // 2 层不会再降，不用记
  if(run)ksRunNote(b.wk,b.n,{id:CH.id,dg,lv,wk:k.wk});
  ksLaunch(dg, lv, { aff, own: true, pre: true }, Array.isArray(team) ? team : null,again);
  G.ks.run=run;
  return true;
}
function ksLaunch(dg, lv, ks, team,again) {
  sndInit(); resetPlay();
  G = newDungeon(charStats(CH), dg, Date.now() & 0xfffffff, { ks: Object.assign({ lv }, ks) });
  G.bar = CH.bar; khMountSync(G, CH); hudLayout(); G.ev.length = 0; afterStage(); hudMeta(); HUD.joyTip = 0; khBeginControls(); uiShow('');
  G.khPartyAt = socNow();
  ksTankTip(G);
  if (!(team && team.length && ksTeamApply(G, team)) && !meetApply(G,again)) { socialParty(G); crewApply(G) }
  G.socDone = 1;      // 秘境打完的话由 ksSocialAfter 说，不走普通五人本的那套
  khRelEnter(G);
  banner(ksDgN(dg) + ' · ' + lv + ' 层' + (ks.host ? ' · ' + ks.host + '的车' : ''), '#9fe0e8', 2.6);
}
// 进别人的车：用队长的镇石，自己的镇石不动
function ksJoin(gr) {
  if (!gr || !ksCanJoin(gr)) return false;
  const team = ksGroupTeam(gr);
  if (team.length !== 4) return false;
  const W = socWorld(), L = W && W.P[gr.lead]; if (!CH || !ksOpen(CH) || !L) return;
  ksSync(CH); if (!saveGame()) return false;
  ksLaunch(gr.dg, gr.lv, { aff: gr.aff, own: false, host: L.n }, team);
  return true;
}

/* —— 找队伍、组人用的小零件：位置圆点、词缀圆点 —— */
const KS_ROLE_C = { tank: '#7fa8e0', heal: '#8fe08a', dps: '#e09070' }, KS_ROLE_G = { tank: '坦', heal: '奶', dps: '输' };
const ksRoleChip = (r, cls) => '<i class="ksr' + (cls ? ' ' + cls : '') + '" style="--c:' + KS_ROLE_C[r] + '">' + KS_ROLE_G[r] + '</i>';
const ksAffDots = aff => '<span class="ksdots">' + aff.map(a => '<i style="--c:' + KS_AFF[a].col + '" title="' + KS_AFF[a].n + '"></i>').join('') + '</span>';

// 不写聊天记录，也不抢机制大字。每次合拉只占坦克队伍框旁一个气泡。
function ksPullCue(g,tank,stage,count){
  const q=g.tw;
  if(!q||!g.ks)return;
  if(stage==='clear'){q.pullCue=null;return}
  if(tank!==g.tank||tank?.kind!=='bot'||!tank.alive||g.state!=='play')return;
  const prev=q.pullCue,now=g.t;
  if(stage!=='stop'&&!(count>=2))return;
  if(prev?.stage===stage&&prev.count===count&&prev.until>now)return;
  // 第一只怪过近时，仍给玩家留一秒看组数。停拉和就位应立即盖掉旧提示。
  const show=stage==='gather'&&prev?.stage==='plan'?Math.max(now,prev.show+1):now;
  const p=g.player,id=p.sk?.[SK_SLOTS];
  const burst=roleOf(p)==='dps'&&SK[id]?.burst&&!(p.cds[id]>0)&&!khBurstLeft(g);
  const life=stage==='gather'?(q.chain?.eta??5)+5:stage==='plan'?4:2;
  q.pullCue={id:tank.id,stage,count,show,burst,until:show+life};
}
function ksDrawPullCue(c,g){
  const a=g.tw?.pullCue,tank=g.tank;
  if(!a||g.t>=a.until||g.state!=='play'||HUD.mapBig||!tank?.alive||tank.id!==a.id||g.boss?.alive&&g.boss.combat)return;
  const f=HUD.frames[g.party.indexOf(tank)];
  if(!f)return;
  const stage=g.t<a.show?'plan':a.stage;
  const x=f.x+f.w+8,y=f.y+f.h/2,maxW=LW/2-100-x;
  if(maxW<36)return;
  const n=a.count===3?'三':'两',col=stage==='ready'?'#a6f2bd':stage==='stop'?'#ffbd97':stage==='gather'?'#ffdc91':'#b9e2ff';
  const short=stage==='plan'?'拉'+n+'组':stage==='gather'?'聚怪中':stage==='stop'?'原地打':'聚好了';
  const full=stage==='plan'?'这波拉'+n+'组，跟上':stage==='gather'?'聚怪中，先留爆发':
    stage==='stop'?'不再拉了，原地打':a.burst?'聚好了，开爆发':'聚好了，集火';
  c.save();
  c.font='600 12px '+FONT;
  const msg=c.measureText(full).width+14<=maxW?full:short;
  const w=Math.min(maxW,Math.ceil(c.measureText(msg).width)+14);
  c.globalAlpha=Math.min(1,(a.until-g.t)/.25);
  rr(c,x,y-11,w,22,6);c.fillStyle='rgba(12,20,26,.94)';c.fill();
  c.strokeStyle=col;c.lineWidth=1;c.stroke();
  c.fillStyle=col;c.beginPath();c.moveTo(x-5,y);c.lineTo(x+1,y-4);c.lineTo(x+1,y+4);c.fill();
  c.textAlign='center';c.fillText(msg,x+w/2,y+4,w-8);c.restore();
}

/* —— 右上角小地图下面：倒计时、死亡、镇压度、词缀 —— */
function ksHud(c, G, m) {
  const K = G.ks; if (!K) return;
  ksDrawPullCue(c,G);
  if(G.tw){twGuardDraw(c,G);twHighDraw(c,G)}
  const x = m.x, y = m.y + m.h + 6, w = Math.min(132, LW - SAFE.r - 6 - x), h = 52, left = K.limit - ksTime(G), over = left < 0;
  rr(c, x, y, w, h, 5); c.fillStyle = 'rgba(14,13,12,.84)'; c.fill(); c.strokeStyle = over ? '#b84a3a' : '#4f6f6a'; c.lineWidth = 1; c.stroke();
  txt(c, (over ? '+' : '') + ksMMSS(Math.abs(left)), x + 7, y + 17, '700 15px ' + FONTN, over ? '#ff8a70' : left < K.limit * .2 ? '#f0c060' : '#e8f4ec', 'left', 2);
  txt(c, K.lv + ' 层', x + w - 7, y + 15, '600 11px ' + FONTS, '#9fe0e8', 'right', 2);
  if (K.deaths) { txt(c, '倒 ' + K.deaths, x + w - 7, y + 27, '600 10px ' + FONT, '#e8907a', 'right', 2) }
  const fr = Math.min(1, K.sup / KS_NEED), bx = x + 7, by = y + 24, bw = w - (K.deaths ? 44 : 14);
  c.fillStyle = '#0a0a0a'; c.fillRect(bx, by, bw, 6); c.fillStyle = fr >= 1 ? '#e8c060' : '#5ab8a8'; c.fillRect(bx, by, bw * fr, 6);
  txt(c, K.go ? '镇压 ' + Math.min(100, Math.floor(K.sup / 100)) + '%' : '开怪或出区计时', bx, by + 17, '600 9.5px ' + FONT, fr >= 1 ? '#f0d488' : '#bfe0d8', 'left', 2);
  let ax = x + w - 10;
  for (let i = K.aff.length - 1; i >= 0; i--) { const A = KS_AFF[K.aff[i]]; c.beginPath(); c.arc(ax, by + 13, 7, 0, TAU); c.fillStyle = A.col; c.fill(); txt(c, A.n[0], ax, by + 16.5, '700 9px ' + FONT, '#140f0a', 'center'); ax -= 17 }
}

/* —— 地上：相柳的毒滩、毕方的火圈、刑天狂怒的红光 —— */
function ksDraw(c, G, t) {
  const K = G.ks; if (!K) return; const Z = VIEW.z;
  if(G.tw)twHighGround(c,G);
  const ell = (wx, wy, r) => { const [X, Y] = W2S(wx, wy); c.beginPath(); c.ellipse(X, Y, r * Z, r * Z * KY, 0, 0, TAU) };
  for (const p of K.pools) { const a = Math.min(1, p.t / 1.2); ell(p.x, p.y, p.r); c.fillStyle = 'rgba(110,190,70,' + (.22 * a) + ')'; c.fill(); c.strokeStyle = 'rgba(150,230,90,' + (.55 * a) + ')'; c.lineWidth = 1.6; c.stroke() }
  const F = K.fire && G.byId[K.fire.u];
  if (F && F.alive) { ell(F.x, F.y, 100); c.fillStyle = 'rgba(255,130,40,' + (.1 + .05 * Math.sin(t * 9)) + ')'; c.fill(); c.setLineDash([8, 6]); c.strokeStyle = 'rgba(255,170,70,.9)'; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
    const [X, Y] = W2S(F.x, F.y); txt(c, String(Math.max(1, Math.ceil(K.fire.end - G.t))), X, Y - (utop(F) + 20) * Z, '700 17px ' + FONT, '#ffd08a', 'center', 3) }
  for(const e of G.units)if(e.ksSoftUntil>G.t && e.alive){
    ell(e.x,e.y,e.r+9);c.strokeStyle='#eec4ff';c.lineWidth=2;c.stroke();
  }
  for (const e of G.units) if (e.ksRage && e.alive) { ell(e.x, e.y, e.r + 14); c.strokeStyle = 'rgba(255,70,50,' + (.5 + .3 * Math.sin(t * 7)) + ')'; c.lineWidth = 3; c.stroke() }
}

/* —— 战斗里的大字和播报 —— */
function ksEvents(G, e) {
  const P = G.player, u = e.u && G.byId[e.u], nm = u ? (u === P ? '你' : u.name) : '';
  switch (e.k) {
    case 'ksFull': banner('镇压度够了', '#9fe0c8', 2); sfx('quest'); break;
    case 'ksBreach': banner('断壁崩塌 · 捷径已开', '#f8cf82', 2);sfx('warn',.45);break;
    case 'ksWave': banner(e.star?'出口守卫现身 · 镇压 20%':'第二波冲进来了', '#f0c890', 1.6); sfx('warn', .5); break;
    case 'ksDeath': feed(nm + '倒下 · 计时加 ' + KS_DEATH_S + ' 秒', '#ff9a80'); break;
    case 'ksFire': if (u === P) toast('被点燃了，四秒内离开队友', 'ksfire'); else feed(nm + ' 被毕方点着了', '#f0a050'); sfx('warn', .5); break;
    case 'ksRage': feed(nm + ' 狂怒，开爆发收掉', '#ff9370'); break;
    case 'ksGuardHit': feed('怒号没断住，全队掉血','#ff9570'); break;
    case 'ksBroken': feed(u?.twGuard?'怒号打断 · '+nm+' 易伤30%':'九婴啼断了','#deb2f0'); break;
    case 'ksKun': banner('小鲲出来了 · 十秒内杀掉', '#7fb0f0', 1.6); sfx('warn', .6); break;
    case 'ksKunBack': feed('小鲲归海，' + nm + ' 回血了', '#7fb0f0'); break;
    case 'ksBoom': if (e.n) { feed('毕方炸开，晕了 ' + e.n + ' 人', '#ff9a50'); sfx('warn', .6) } break;
    case 'ksCast': toast('九婴啼：快打断！', 'ksjy'); break;
    case 'ksScream': feed('九婴啼没断住，全队掉血，怪回血', '#c890f0'); break;
    case 'ksMiss': if (e.a==='xingtian'&&(!FX.ksMissT || NOW - FX.ksMissT > 6)) { FX.ksMissT=NOW; feed(nm+' 未在狂怒时开减伤','#d8b890') } break;
    case 'ksDone': banner(e.inTime ? '限时打通！' : '打通了，可惜超时', e.inTime ? '#ffd766' : '#e8b090', 2.6); break;
  }
}

/* —— 结算：记录、镇石、一件装备 —— */
function ksPayNow(g){
  const k=g?.ks;
  if(!k?.done||!k.res||k.paid||!CH)return k?.out;
  k.out=ksApply(CH,g);ksRunEnd(g);
  try{
    if(k.out){khPalFinish(g);crewAfterRun(g);k.soc=ksSocialAfter(CH,g,k.out)}
  }finally{
    kcUrgent();k.saved=saveGame();
  }
  return k.out;
}
function ksShowResult() {
  const out=ksPayNow(G),soc=G.ks.soc;
  if (typeof SOC !== 'undefined') SOC.run = null;      // 这把的队友名单用完了（普通本由 socRunDone 收走）
  if (!out) return enterCity();
  sfx(out.inTime ? 'win' : 'lose');
  const up = out.own ? (out.inTime ? '镇石升 ' + out.up + ' 层' : '超时，镇石降一层') : '用的' + (G.ks.host || '别人') + '的镇石，你的不变';
  let html = '<div class="ksres"><div class="ks-outcome">' + (out.inTime ? '限时打通' : '超时打通') + '</div>' +
    '<div class="rws" style="justify-content:center"><span class="rw">' + cvs('data-ui="time"', 18) + ksMMSS(out.time) + ' / ' + ksMMSS(out.limit) + '</span>' +
    '<span class="rw">' + cvs('data-ui="skull"', 18) + (out.deaths ? '倒 ' + out.deaths + ' 次 · +' + out.deaths * KS_DEATH_S + ' 秒' : '没人倒下') + '</span>' +
    '<span class="rw">' + cvs('data-ui="zone"', 18) + '镇压 ' + Math.min(100, Math.floor(out.sup / 100)) + '%</span></div>';
  const unlocked=KS_MEDALS.filter(([n])=>n>out.score0&&n<=out.score1);
  if(unlocked.length)html+='<div class="note ok">秘境碑解锁 · '+unlocked.map(x=>x[3]).join('、')+'　点集合石「秘境分」穿戴</div>';
  if(out.rival)html+='<div class="note gold">新纪录 · 已超过 '+esc(out.rival)+'</div>';
  if (out.item) html += '<div class="ksit">' + cvs('data-it="' + out.item + '"', 34) + '<b style="color:' + QCOL[ITEM[out.item].q] + '">' + ITEM[out.item].n + '</b><span>装等 ' + ITEM[out.item].il + '</span></div>' + (out.got === 'hold' ? '<div class="note">背包满了，已放进背包的「待领取」。</div>' : '');
  html += '<div class="rws" style="justify-content:center"><span class="rw">' + cvs('data-ui="dg" data-col="#9fd8e0"', 18) + up + (out.key ? ' · 现在 ' + ksDgN(out.key.dg) + ' ' + out.key.lv + ' 层' : '') + '</span>' +
    '<span class="rw gold">' + cvs('data-ui="crit"', 18) + '秘境分 ' + out.score0 + ' → ' + out.score1 + (out.best ? ' · 新纪录' : '') + '</span></div>';
  if (soc && soc.carry.length) html += '<div class="rws" style="justify-content:center"><span class="rw">' + cvs('data-ui="char"', 18) + '带人 ' + soc.carry.length + ' 位 · 共 ' + soc.n + ' 次</span>' +
    (soc.gold ? '<span class="rw gold">' + cvs('data-ui="gold"', 18) + '谢礼 ' + soc.gold + '</span>' : '') + (soc.fav.length ? '<span class="rw">' + esc(soc.fav.join('、')) + ' 欠你一个人情</span>' : '') + '</div>';
  if (soc && soc.title) html += '<div class="note ok">带人通关五十次，得到称号「' + soc.title + '」。</div>';
  if(out.crown)html+='<div class="note ok">20 层限时，获得称号「'+out.crown+'」。</div>';
  if(out.weekShards)html+='<div class="note ok">本周首次限时达标 · 晨星碎片 +'+out.weekShards+'</div>';
  if(out.orTrial)html+='<div class="note gold">'+esc(out.orTrial)+'</div>';
  if (out.shard) html += '<div class="note ok">额外得到一块晨星碎片。</div>';
  if(out.crew?.length){
    const found=out.crew.slice(0,2).map(x=>esc(x.name)+(x.pity?' · 保底 ':' ')+SLOT_N[x.slot]+' '+x.old+' → '+x.il);
    html+='<div class="note ok">队友收获　'+found.join('　')+(out.crew.length>2?'　等 '+out.crew.length+' 人':'')+'</div>';
  }
  html+=khMeterReport(G)+ksReportView(G,false);
  if (out.learn) html += '<div class="note">队友对这周的词缀更熟了，下次少犯错。</div>';
  html+='<div class="kp-party">'+G.party.filter(u=>u.kind==='bot').map(u=>'<span>'+esc(u.name)+khPalButton(G,u)+'</span>').join('')+'</div>';
  const g=G, k=g.ks,ch=CH, title=ksDgN(out.dg)+' · '+out.lv+' 层';
  const buttons=[];
  if(!k.saved){
    html+='<div class="note bad">本次收获尚未保存，请腾出空间后重试。不会重复发奖。</div>';
    buttons.push({t:'重试保存',big:1,fn:()=>{kcUrgent();k.saved=saveGame();ksShowResult()}});
  }else{
    buttons.push({t:'回城',fn:enterCity});
    const full=ch.bag.length>=khBagCap(ch);
    if(full){
      if(out.got!=='hold')html+='<div class="note">背包已满，后续战利品会进入待领取。</div>';
      buttons.push({t:ch.khStash?.length?'去待领取':'整理背包',fn:()=>ksStopFor('bag')});
    }
    if(ksNewWeek(g))html+='<div class="note">新的一周开始了，请回集合石查看词缀。</div>';
    const label=!out.own?'再找一辆':ksNewWeek(g)||!out.key?'回集合石':'下一把 · '+out.key.lv+' 层 '+ksDgN(out.key.dg);
    buttons.push({t:label,big:1,fn:()=>ksAgain(g)});
  }
  ksResultPopup(g,title,html+'</div>',buttons,out.inTime?'win':'');
  if(k.saved)khPalWire(g);
}
// 普通五人本打通：满级第一次给镇石，在结算里提一句
function ksNormalNote(g) {
  const k = ksAfterNormal(CH, g); if (!k) return;
  saveGame();
  const b = $('#pbody'); if (!b) return;
  const h = '<div class="note ok">得到一块镇石：' + ksDgN(k.dg) + ' ' + k.lv + ' 层。去主城的秘境碑开启山海秘境。</div>';
  if (b.insertAdjacentHTML) b.insertAdjacentHTML('afterbegin', h); else b.innerHTML = h + (b.innerHTML || '');   // 测试里的假页面没有 insertAdjacentHTML
}
// 没打完就走，自己的镇石会怎样。从集合石进的本，进门时已经先降过一层（pre），这里照实说从几层到几层
function ksLeaveTip(g) {
  const K = g.ks, k = CH && CH.keystone;
  if (!K.own || !k) return '用的是' + esc(K.host || '别人') + '的镇石，你的不掉层。';
  const to = K.pre ? k.lv : Math.max(KS_MIN, k.lv - 1);
  return to < K.lv ? '镇石从 ' + K.lv + ' 层掉到 ' + to + ' 层。' : KS_MIN + ' 层是最低的，镇石不会再掉。';
}
function ksWipe() {
  PAUSED = true; sfx('lose');
  // 重试和放弃互斥，已处理过的旧按钮不能再把新一局送回城。
  const show=G.tw?ksResultPopup.bind(null,G):popup;
  show('团灭', '<div class="lhead">' + cvs('data-ui="skull" data-col="#d86a58"', 54) + '</div><div class="note">倒在了「' + G.stage.n + '」。计时不停，已经清掉的怪不会回来。放弃的话，' + ksLeaveTip(G) + '</div>'+ksReportView(G,true), [{ t: '本区重来', big: 1, fn: khRegroup }, { t: '放弃秘境', fn: enterCity }], 'lose');
}

// 弹窗重新打开、切号或进入下一局后，旧按钮全部失效。存盘失败仅重试写入。
function ksResultPopup(g,title,body,buttons,style){
  const ch=CH,k=g.ks,token={};k.action=token;
  popup(title,body,buttons.map(b=>({...b,fn:()=>{
    if(G!==g||CH!==ch||k.action!==token||khOtherSave())return;
    k.action=null;
    b.fn();
  }})),style);
}
function ksStopFor(dest){
  const ch=CH;
  enterCity(()=>{
    if(G||CH!==ch)return;
    if(dest==='bag'){
      const bag=()=>openMenu('bag');
      if(CH.khStash?.length)khStashOpen(bag);else bag();
    }else{
      openMeetKs(()=>{buildCity();uiShow('city')},dest==='find');
    }
  });
}
function ksNewWeek(g){
  return g.ks.wk!==weekKey(Date.now())||g.ks.out?.key?.wk!==weekKey(Date.now());
}
function ksAgain(g){
  const k=g.ks;
  if(!k.saved||!k.paid||!k.out)return ksShowResult();
  if(!k.own)return ksStopFor('find');
  const key=k.out.key;
  const stale=()=>!key||ksNewWeek(g)||CH.keystone?.lv!==key.lv||CH.keystone.dg!==key.dg;
  if(stale())return ksStopFor('apps');
  const W=SAVE.soc,used=new Set([...(W?.P||[]).map(p=>p.n),...g.party.map(u=>u.name)]);
  const changes=[],now=socNow();
  const plan=g.party.map(u=>{
    if(u.kind!=='bot')return null;
    const c=u.cls,n=u.name,r=u.race,id=u.soc,sp=u.tree??botTree(c,n),slot=u.ai.slot;
    if(id!==undefined){
      const p=khGuildPerson(id,n,c);
      if(!p||p.r!==r||!socOnline(W,p,now)){
        const m=crewPerson(crewName(MRND,used),c);
        changes.push(esc(n)+' 已下线，'+esc(m.n)+' 临时补位 · '+TREE[c][sp].n);
        return {...m,sp,slot};
      }
    }
    return {n,c,r,id,sp,slot,x:u.skill,rep:u.rep,src:id===undefined?'gen':'world'};
  });
  const launch=()=>{
    if(stale())return ksStopFor('apps');
    khAutoOccupied(CH.guild,socNow());
    if(!ksStart(null,plan)){
      k.saved=false;ksShowResult();return;
    }
    // 重置旧结算页的事件闭包，避免连续开本时留住前一局的场景。
    $('#pbody')?.replaceChildren?.();$('#pbtns')?.replaceChildren?.();
  };
  if(!changes.length)return launch();
  ksResultPopup(g,'临时补位','<div class="note">'+changes.join('<br>')+'<br>固定队保留原阵容。</div>',[
    {t:'去集合石',fn:()=>ksStopFor('apps')},{t:'继续出发',big:1,fn:launch}
  ]);
}

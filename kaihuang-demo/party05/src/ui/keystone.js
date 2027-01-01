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
.kss{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:9px}
#pbody .kss button{display:flex;align-items:center;gap:7px;min-width:0;height:56px;padding:0 8px;font:600 15px var(--serif);letter-spacing:1px;color:#f0dfb8;border:1px solid #8a6a40;border-radius:4px;background:radial-gradient(circle at 26px 50%,#6b4f2e88,transparent 62%),linear-gradient(#33271c,#1d1610);box-shadow:inset 0 1px #fff1be24,0 2px 0 #0f0a07}
#pbody .kss button canvas{flex:none;filter:drop-shadow(0 2px 2px #0009)}
#pbody .kss button:active{border-color:#ffd27c;filter:brightness(1.2)}
.ksPick .ktPic svg{position:absolute;left:50%;bottom:34px;width:82%;transform:translateX(-50%);filter:drop-shadow(0 5px 6px #000a)}
.ksBox :is(.lit,.back){opacity:0}
.ksStage{position:relative;height:172px;width:min(430px,70vw);margin:auto;overflow:hidden;border:1px solid #b58c54;border-radius:4px;background-size:cover;background-position:50% 34%;box-shadow:inset 0 0 50px 12px #0a0604e6}
.ksStage:before{content:"";position:absolute;left:50%;top:60%;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;background:radial-gradient(circle,#fff0b8aa,transparent 26%),repeating-conic-gradient(#ffe39a00 0,#ffe39aa6 5deg,#ffe39a00 10deg 18deg);-webkit-mask:radial-gradient(#000 12%,transparent 62%);mask:radial-gradient(#000 12%,transparent 62%);animation:ksRays 26s linear infinite,ksFade .5s .55s both}
.ksStage:after{content:"";position:absolute;left:50%;top:38%;width:190px;height:190px;margin:-95px 0 0 -95px;border-radius:50%;background:radial-gradient(circle,var(--glow) 0,transparent 66%);opacity:.7;animation:ksGlow .5s .55s both}
.ksOpen .ksBox{position:absolute;z-index:1;left:50%;bottom:4px;width:128px;margin-left:-64px;animation:ksShake .5s}
.ksOpen .lid{transform-origin:70px 56px;animation:ksLid .16s .45s ease-in both}
.ksOpen .back{opacity:1;transform-origin:70px 58px;animation:ksBack .3s .6s cubic-bezier(.2,1.6,.5,1) both}
.ksOpen .lit{opacity:.95;animation:ksLit .4s .6s both}
.ksOpen .lock{animation:ksDrop .3s .45s both}
.ksRise{position:absolute;z-index:2;left:50%;top:6px;width:84px;height:84px;margin-left:-42px;animation:ksRise .6s .6s cubic-bezier(.2,1.3,.4,1) both}
.ksRise canvas{filter:drop-shadow(0 4px 6px #000b)}
@keyframes ksRays{to{transform:rotate(360deg)}}
@keyframes ksFade{from{opacity:0}}
@keyframes ksGlow{from{opacity:0;transform:scale(.3)}}
@keyframes ksShake{25%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}75%{transform:rotate(-2deg)}}
@keyframes ksLid{to{transform:scaleY(.04);opacity:0}}
@keyframes ksBack{from{opacity:0;transform:scaleY(.05)}}
@keyframes ksLit{from{opacity:0}}
@keyframes ksDrop{to{opacity:0;transform:translateY(8px)}}
@keyframes ksRise{from{opacity:0;transform:translateY(64px) scale(.3)}}
@container pop (max-width:580px){.kss{grid-template-columns:repeat(3,1fr);gap:6px}#pbody .kss button{height:52px}}
@media (prefers-reduced-motion:reduce){.ksStage:before,.ksStage:after,.ksOpen *{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}}
#s-city .spot.ks-red::after,#s-city .meet-gate.ks-red::after{content:"";position:absolute;right:1px;top:1px;width:9px;height:9px;border-radius:50%;background:#ed4a3a;box-shadow:0 0 0 1px #ffc394}

.ks-report{margin:8px 0 0;border:1px solid #7a5c38;border-radius:4px;text-align:left;font:13px/1.5 var(--serif);color:#d6c8ad;background:var(--kt-silk,#141312);padding:0 11px}
.ks-report summary{cursor:pointer;font-weight:bold;color:#9fdbd6;line-height:2.55}
.ks-report div{display:flex;justify-content:space-between;gap:5px;padding:3px 0;border-top:1px solid #393328}
.ks-report b{font-weight:500;color:#f1debc}
.ks-report p{margin:0 0 6px;color:#ffe0a0}
.ks-report small,.ks-honors small{display:block;padding:5px 0;line-height:1.55;color:#b1a68e;font-size:11px}
.ks-report small{font-size:12px}
.pop:has(.ktPage) .ks-report{color:var(--kt-ink);background:#c98a3a1c;border-color:#a87c4866}
.pop:has(.ktPage) .ks-report :is(summary,b){color:var(--kt-title)}.pop:has(.ktPage) .ks-report div{border-color:#a87c4855}
.pop:has(.ktPage) .ks-report p{color:#8f5a08}.pop:has(.ktPage) .ks-report small{color:var(--kt-soft)}
.ks-frame .ms-ksstat .ks-record-btn{display:flex;flex-direction:column;justify-content:center;text-align:left;min-width:88px;max-width:144px;height:38px;font:12px/1.4 var(--serif);color:#ffdb95;padding:0 6px;background:#201d18;border:1px solid #776042;border-radius:3px}
.ks-record-btn small{display:block;max-width:100%;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;color:#a6d4d1;font-size:10px}
.ms-frame .ks-honors>div{box-sizing:border-box;max-height:95%;min-height:0;display:flex;flex-direction:column;text-align:left}
.ms-frame .ks-honors{grid-template-rows:minmax(0,1fr)}
.ms-frame .ks-honors header span{margin-left:7px}.ks-honors .ks-scroll{overflow:auto;min-height:0;touch-action:pan-x pan-y}
.ks-honors .ks-scroll{padding:1px 4px 2px 1px}
.ks-honors .ks-scroll>small.ktSilk{padding:7px 12px}
.ks-honors .ks-scroll>small{font-size:13px;color:#d2c4a8}
.ks-prizes{margin:8px 0 4px;padding:0 10px}
.ks-honor-row{display:grid;align-items:center;grid-template-columns:62px 58px 88px 1fr 104px;min-height:50px;border-bottom:1px solid #53463277;font:14px var(--serif);color:#b9ac95}
.ks-honor-row:last-child{border-bottom:0}
.ks-honor-row canvas{width:56px;height:46px;object-fit:contain}
.ks-seal{justify-self:center;width:38px;height:38px;display:grid;place-content:center;box-sizing:border-box;font:700 15px/1.05 var(--serif);text-align:center;color:#fbe6c4;background:#b0301e;border-radius:4px;box-shadow:inset 0 0 0 1.5px #b0301e,inset 0 0 0 2.5px #f3d2a6cc}
.ks-honor-row:not(.earned) :is(canvas,.ks-seal){filter:grayscale(.75) brightness(.7)}
.ks-honor-row strong{font-size:15px}
.ks-honors .ks-honor-row small{font-size:13px;color:#cbbb9f}
.ks-honor-row b,.ks-honor-row small,.ks-honor-row button{text-align:center}
.ks-honor-row.earned strong,.ks-honor-row.earned b{color:#ffd688}
.ks-honor-row.earned span{color:#decaa8}
.ms-frame .ks-honor-row button{font-size:14px;min-height:36px;height:36px;border:1px solid #796044;border-radius:4px;color:#ebdab9;background:var(--kt-plank)}
.ks-honor-hint{font:600 14px/1.7 var(--serif);color:#c9e6de;padding:5px 12px}
.ks-dg-best{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:8px 0}
.ks-dg-best>div{display:grid;align-content:end;text-align:center;height:104px;box-sizing:border-box;padding:0 2px 5px;border:1px solid #8a6236;border-radius:4px;font:13px/1.5 var(--serif);color:#eadfc8;text-shadow:0 1px 2px #000,0 0 3px #000;box-shadow:inset 0 -62px 34px -14px #120a06e6}
.ks-dg-best b{color:#ffe6b4;font-size:14px}
.ks-dg-best strong{color:#a8eae2;font-size:14px}
@media(max-width:780px){.ks-frame .ms-ksstat .ks-record-btn{width:116px;font-size:11px}.ks-frame .ms-ksstat>span{display:none}.ks-honors header span{letter-spacing:0;font-size:11px}}
.ksres .ks-outcome{margin:-2px 0 6px;font:700 30px/1.15 var(--serif);letter-spacing:8px;text-indent:8px;color:#d8c3a4;text-align:center;text-shadow:0 2px 3px #000}
.ksres .ks-outcome.win{color:#ffe08a;background:linear-gradient(#fff6cf 18%,#ffd268 52%,#c9822c 86%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 2px 2px #000) drop-shadow(0 0 9px #e0952a77)}
.ksres .ksit{display:flex;align-items:center;gap:8px;justify-content:center;margin:6px 0}
.ksOpen .ksit{flex-direction:column;gap:1px;margin:9px 0 0}.ksOpen .ksit b{font:700 19px var(--serif);letter-spacing:1px}.ksOpen .ksit span{font:600 14px var(--serif);color:#d8c8a6}
.pbWin .ksit{justify-content:flex-start;gap:12px;margin:8px 0 0;padding:8px 14px;border:1px solid #a8814d;border-radius:4px;background:radial-gradient(circle at 34px 50%,color-mix(in srgb,var(--glow) 55%,transparent),transparent 74px),var(--kt-silk)}
.pbWin .ksit b{font:700 17px var(--serif)}.pbWin .ksit span{margin-left:auto;font:600 15px var(--serif);color:#ecd9ac}
.ksNotes{margin-top:8px;padding:3px 12px}
.ksNotes>div{display:flex;align-items:center;gap:8px;min-height:32px;font:600 14px/1.45 var(--serif);color:#dccbaa;border-top:1px solid #7a5c3855}
.ksNotes>div:first-child{border-top:0}.ksNotes canvas{flex:none}.ksNotes .gold{color:#ffd88c}.ksNotes .ok{color:#a5dc9a}.ksNotes .bad{color:#ff9c82}
.pbWin .kp-party{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:6px;margin-top:8px}
.pbWin .kp-party>span{gap:6px;padding:4px 6px;border:1px solid #6b5334;border-radius:4px;background:var(--kt-silk);font-size:13px}
.pbWin .kp-party canvas{flex:none;border-radius:50%;background:#2a2119;box-shadow:0 0 0 1px #8a6a40}
.pbWin .kp-party>span>i{flex:1;min-width:0;font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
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
// 宝箱。.lid 是合着的盖，.back 是掀开以后立在后面的盖里子，开箱时由样式换过去。
const KS_CHEST_ART='<svg class="ksBox" viewBox="0 0 140 112" aria-hidden="true"><defs><linearGradient id="ksWood" x2="0" y2="1"><stop stop-color="#a8622f"/><stop offset="1" stop-color="#5e2f18"/></linearGradient><linearGradient id="ksGold" x2="0" y2="1"><stop stop-color="#ffe9a0"/><stop offset=".5" stop-color="#e0a23a"/><stop offset="1" stop-color="#8f5417"/></linearGradient></defs>'+
  '<g stroke="#1c0f08" stroke-width="3" stroke-linejoin="round"><ellipse cx="70" cy="104" rx="56" ry="7" fill="#0007" stroke="none"/>'+
  '<g class="back"><path d="M20 58L12 30Q14 16 32 14H108Q126 16 128 30L120 58Z" fill="url(#ksGold)"/><path d="M27 56L20 32Q22 22 35 21H105Q118 22 120 32L113 56Z" fill="#4a2412"/><path d="M42 21L45 56M98 21L95 56" stroke="#2a130a" stroke-width="2.4"/></g><path class="lit" d="M24 60Q30 40 70 38Q110 40 116 60Z" fill="#ffe9a4" stroke="none"/>'+
  '<g class="lid"><path d="M16 54V38Q16 14 42 14H98Q124 14 124 38V54Z" fill="url(#ksWood)"/><path d="M19 34Q22 18 42 17H98Q118 18 121 34" fill="none" stroke="#d98b4a" stroke-width="2.4"/><path d="M34 15H46V54H34ZM94 15H106V54H94Z" fill="url(#ksGold)"/><path d="M16 46H124V54H16Z" fill="url(#ksGold)"/></g>'+
  '<path d="M18 60H122L118 102H22Z" fill="url(#ksWood)"/><path d="M22 76H118M21 88H119" stroke="#4a2412" stroke-width="2"/><path d="M34 60H46L48 102H36ZM94 60H106L104 102H92Z" fill="url(#ksGold)"/><path d="M18 58H122V66H18Z" fill="url(#ksGold)"/>'+
  '<g class="lock"><path d="M60 52H80V72Q70 82 60 72Z" fill="url(#ksGold)"/><circle cx="70" cy="62" r="4" fill="#2a130a" stroke="none"/><path d="M70 62V70" stroke="#2a130a"/></g></g></svg>';
// 挑部位的格子用这个职业能开到的一件画部位图标。
const ksSlotArt = s => KS_DG.flatMap(d => KS_BASE[d]).find(id => canUse(CH.cls, ITEM[id]) && khSlotBase(ITEM[id].slot) === s);
function ksChestPick(back) {
  const c = CH.ksChest; if (!c) return ksPanel(back);
  ksCss();
  popup('周宝箱 · 挑一个部位', '<div class="pbWin ksPick">' + KhPlate.pic({ bg: 'altar', cap: '待领 ' + ksChests(CH).length + ' 箱' }).replace('<figcaption>', KS_CHEST_ART + '<figcaption>') +
    '<div class="note">先领 ' + c.wk + ' 那周的 ' + c.lv + ' 层，<b class="gold">装等 ' + ksIl(ksLootLv(c.lv, false)) + '</b>。最多保留最近 3 箱。</div><div class="kss">' + KS_CHEST_SLOTS.map(s => '<button class="btn" data-slot="' + s + '">' + cvs('data-it="' + ksSlotArt(s) + '"', 36) + '<span>' + SLOT_N[s] + '</span></button>').join('') + '</div></div>', [{ t: '返回', fn: () => ksPanel(back) }]);
  for (const b of $$('#pbody [data-slot]')) b.onclick = () => {
    if(CH.ksChest!==c)return;
    sfx('click'); const r = ksChestOpen(CH, b.dataset.slot); if (!r) { sfx('fail'); return }
    saveGame(); sfx('loot');
    const it = ITEM[r.id];
    popup('周宝箱', '<div class="ksres ksOpen" style="--glow:' + QCOL[it.q] + '"><div class="ksStage plPic pl-altar">' + KS_CHEST_ART + '<div class="ksRise">' + cvs('data-it="' + r.id + '"', 84) + '</div></div><div class="ksit"><b style="color:' + QCOL[it.q] + '">' + it.n + '</b><span>' + SLOT_N[it.slot] + ' · 装等 ' + it.il + '</span></div>' + (r.got === 'hold' ? '<div class="note">背包满了，已放进背包的「待领取」。</div>' : '') + '</div>', [{ t: '好', big: 1, fn: () => ksPanel(back) }]);
  };
}

/* —— 秘境打到一半网页被系统关掉：进本时记下这一把，结算、离开、超时就划掉。下次进城还留着，就把镇石退回原层。
   只记在这台设备，不进存档。分不清网页是谁关的，所以每周最多退两次 —— */
const KS_RUN=SAVE_KEY+'_ksrun',KS_BACK_MAX=2;
// 仅在本机保存本周已用的补偿次数。中断标志单独移除也不会重置次数。
const KS_BUDGET=KS_RUN+'_budget';
function ksRunBook(){
  try{return JSON.parse(localStorage.getItem(KS_RUN)||localStorage.getItem(KS_BUDGET))||{}}catch{return {}}
}
function ksRunNote(wk,n,run){
  try{
    if(run)localStorage.setItem(KS_BUDGET,JSON.stringify({wk,n}));
    localStorage.setItem(KS_RUN,JSON.stringify({wk,n,run}));
    return true
  }catch{return false}
}
function ksRunConfirm(wk,n){
  if(ksRunNote(wk,n))return true;
  try{
    localStorage.setItem(KS_BUDGET,JSON.stringify({wk,n}));
    localStorage.removeItem(KS_RUN);
    return true
  }catch{return false}
}
function ksRunEnd(g){
  if(!g?.ks?.run)return;
  // 主动放弃或结算后不能按断线退款。满盘时移除本局记录，沿用开局前已存的次数。
  const b=ksRunBook();
  if(!ksRunNote(b.wk,b.n)){
    try{localStorage.removeItem(KS_RUN)}catch{return}
  }
  g.ks.run=false;
}
function ksRunBack(ch){
  const b=ksRunBook(),r=b.run,k=ch?.keystone,now=weekKey(Date.now());
  if(!r||r.id!==ch?.id)return '';
  const fresh=khWeekChanged(b.wk,now),wk=fresh?now:b.wk,n=fresh?0:b.n;
  if(r.refunding&&k?.dg===r.dg&&k.wk===r.wk&&k.lv===r.lv){
    ksRunConfirm(wk,fresh?0:n+1);return ''
  }
  // 镇石还是进本时降过的样子才退。在别的设备上又打过，就以那边为准。
  if(!k||k.dg!==r.dg||k.wk!==r.wk||k.lv!==r.lv-1){ksRunNote(wk,n);return ''}
  if(r.voided){
    // 地图连首屏都未载入。只撤销本角色这笔预扣，不扣每周的断线补偿。
    k.lv=r.lv;
    if(!saveGame()){k.lv--;return '地图未载入，镇石待退回，请腾出空间后回城重试'}
    ksRunConfirm(wk,n);
    ksSync(ch);
    return '上一把秘境未能载入，镇石退回 '+k.lv+' 层'
  }
  if(n>=KS_BACK_MAX){ksRunNote(wk,n);return '上一把秘境没打完，网页就关了。本周已退过 '+KS_BACK_MAX+' 次，镇石停在 '+k.lv+' 层'}
  // 两个本机键无法同时落盘。先记住待补的一局，再保存镇石，最后确认次数。
  // 断在第二步和第三步之间时，下次以已经保存的层数收尾，不再发一次。
  if(!ksRunNote(wk,n,{...r,refunding:true}))return '未能保存断线补偿次数，腾出空间后回城重试';
  const oldLevel=k.lv;
  k.lv=r.lv;
  if(!saveGame()){
    k.lv=oldLevel;
    ksRunNote(b.wk,b.n,r);
    return '未能保存补偿后的镇石，腾出空间后回城重试';
  }
  ksRunConfirm(wk,n+1);
  ksSync(ch);
  return '上一把秘境没打完，网页就关了。镇石退回 '+k.lv+' 层';
}

/* —— 开本：带自己的镇石进本；进本先降一层并存档，半路退出不会白捡 —— */
// 自组读取角色保存的秘境队，保留旧世界队员编号入口供演练。
function ksStart(team,again) {
  if (!CH || !ksOpen(CH)) return;
  if(G?.ks?.run||khOtherSave())return false;
  // 同一设备共用断线次数。选角后先开另一个角色，仍要按旧局的主人核对再登记。
  const prior=ksRunBook();
  if(prior.run){
    const owner=SAVE.chars.find(c=>c?.id===prior.run.id);
    if(owner)ksRunBack(owner);
    else ksRunNote(prior.wk,prior.n);
    if(ksRunBook().run){
      toast('上次补偿仍待保存，请腾出空间并回城后再试');return false
    }
  }
  ksSync(CH); ksGift();
  const k = CH.keystone; if (!k || !Object.hasOwn(DUNGEON, k.dg)) { toast('还没有镇石'); return }
  const lv = k.lv, dg = k.dg, aff = ksAffixes(lv);
  const b=ksRunBook(),run=lv>KS_MIN;
  // 先确认本机能登记，再预扣。若主存档写入失败，撤销这次登记。
  if(run&&!ksRunNote(b.wk,b.n,{id:CH.id,dg,lv,wk:k.wk,voided:0})){
    toast('无法登记本次秘境，请先腾出存储空间');return false
  }
  k.lv = Math.max(KS_MIN, lv - 1);
  if (!saveGame()) { k.lv=lv;if(run)ksRunNote(b.wk,b.n,b.run);return false }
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
// 坦克头像旁的气泡。平时写一次拉几组，点一下换；拉怪时换成进度，同一个位置。
function ksDrawPullCue(c,g){
  const a=g.tw?.pullCue,tank=g.tank;HUD.haul=null;
  if(g.state!=='play'||HUD.mapBig||!tank?.alive)return;
  const cue=a&&g.t<a.until&&tank.id===a.id&&!(g.boss?.alive&&g.boss.combat),pick=khLeadOn(g);
  if(!cue&&!pick)return;
  const f=HUD.frames[g.party.indexOf(tank)];
  if(!f)return;
  const x=f.x+f.w+8,y=f.y+f.h/2,h=f.h,maxW=LW/2-100-x;
  if(maxW<36)return;
  const now=khLeadCount();
  let col='#e9dcbd',edge='#6f6148',full='一次拉 '+now+' 组',short='拉 '+now+' 组',al=1;
  if(cue){
    const stage=g.t<a.show?'plan':a.stage,n=a.count===3?'三':'两';
    edge=col=stage==='ready'?'#a6f2bd':stage==='stop'?'#ffbd97':stage==='gather'?'#ffdc91':'#b9e2ff';
    short=stage==='plan'?'拉'+n+'组':stage==='gather'?'聚怪中':stage==='stop'?'原地打':'聚好了';
    full=stage==='plan'?'这波拉'+n+'组，跟上':stage==='gather'?'聚怪中，先留爆发':
      stage==='stop'?'不再拉了，原地打':a.burst?'聚好了，开爆发':'聚好了，集火';
    if(!pick)al=Math.min(1,(a.until-g.t)/.25)
  }else if(g.pull)full='下波拉 '+now+' 组';
  c.save();
  c.font='600 12px '+FONT;
  const msg=c.measureText(full).width+16<=maxW?full:short;
  const w=Math.min(maxW,Math.ceil(c.measureText(msg).width)+16);
  c.globalAlpha=al;
  // 气泡和尖角一笔画成，边线不断开。
  const t=y-h/2+.5,b=y+h/2-.5,r=6;
  c.beginPath();c.moveTo(x+r,t);c.lineTo(x+w-r,t);c.quadraticCurveTo(x+w,t,x+w,t+r);c.lineTo(x+w,b-r);c.quadraticCurveTo(x+w,b,x+w-r,b);
  c.lineTo(x+r,b);c.quadraticCurveTo(x,b,x,b-r);c.lineTo(x,y+4);c.lineTo(x-5,y);c.lineTo(x,y-4);c.lineTo(x,t+r);c.quadraticCurveTo(x,t,x+r,t);c.closePath();
  c.fillStyle='rgba(20,18,16,.92)';c.fill();c.strokeStyle=edge;c.lineWidth=1;c.stroke();
  c.fillStyle=col;c.textAlign='center';c.fillText(msg,x+w/2,y+(pick?2:4),w-8);
  // 三道短杠跟战斗模式那格一个意思：点一下换下一档。
  if(pick)for(let i=0;i<3;i++){
    c.fillStyle=i===now-1?col:'rgba(231,221,188,.25)';
    rr(c,x+w/2+(i-1)*12-4.5,b-5.2,9,2.3,1);c.fill()
  }
  c.restore();
  if(pick)HUD.haul={x:x-5,y:t,w:w+5,h:h-1}
}
function khHaulTap(p){
  const b=HUD.haul;
  if(!b||!khLeadOn(G)||p.x<b.x-2||p.x>b.x+b.w+8||p.y<b.y-10||p.y>b.y+b.h+12)return false;
  const n=khLeadCount()%3+1;
  khLeadSet(n);sfx('click');
  toast((G.pull?'下波':'坦克')+(n>1?'一次拉 '+n+' 组，拉齐再开爆发':'一组一组打'),'khhaul');
  return true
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

/* —— 地上：相柳的毒滩、毕方的火圈、刑天狂怒的红光、小鲲和九婴啼的倒计时圈 —— */
// 头顶短字借飘字那一层，盖得住人堆和血条。一个单位只留一份，逐帧跟着走，停更后两成秒淡掉。
const ksTags = new WeakMap();
function ksTag(u, s, col, size, z) {
  let f = ksTags.get(u);
  if (!f || !FX.texts.includes(f)) { ftext(u.x, u.y, z, s, col, size, { life: .4, vx: 0, vz: 0 }); f = FX.texts[FX.texts.length - 1]; ksTags.set(u, f) }
  f.x = u.x; f.y = u.y; f.z = z; f.s = s; f.col = col; f.size = size; f.t = .2;
}
function ksDraw(c, G, t) {
  const K = G.ks; if (!K) return; const Z = VIEW.z, P = G.player;
  if(G.tw)twHighGround(c,G);
  const ell = (wx, wy, r) => { const [X, Y] = W2S(wx, wy); c.beginPath(); c.ellipse(X, Y, r * Z, r * Z * KY, 0, 0, TAU) };
  // 圈边就是倒计时：深色底圈上，亮的一段越来越短
  const clock = (u, r, f, col, w) => { const [X, Y] = W2S(u.x, u.y); ell(u.x, u.y, r); c.strokeStyle = 'rgba(16,10,8,.65)'; c.lineWidth = w + 2; c.stroke(); c.beginPath(); c.ellipse(X, Y, r * Z, r * Z * KY, 0, -PI / 2, -PI / 2 + TAU * clamp(f, 0, 1)); c.strokeStyle = col; c.lineWidth = w; c.stroke() };
  const glow = (u, r, col, a) => { const [X, Y] = W2S(u.x, u.y); LIGHTS.push({ x: X, y: Y - uz(u) * Z, r: r * Z, c: col, a }) };
  for (const p of K.pools) { const a = Math.min(1, p.t / 1.2); ell(p.x, p.y, p.r); c.fillStyle = 'rgba(110,190,70,' + (.22 * a) + ')'; c.fill(); c.strokeStyle = 'rgba(150,230,90,' + (.55 * a) + ')'; c.lineWidth = 1.6; c.stroke() }
  // 毕方：圈里还有队友是橙红，没人了变绿
  const F = K.fire && G.byId[K.fire.u];
  if (F && F.alive) {
    const left = K.fire.end - G.t, n = Math.max(1, Math.ceil(left)), me = F === P;
    let near = false; for (const p of G.party) if (p !== F && p.alive && dist(p, F) <= 100) { near = true; break }
    ell(F.x, F.y, 100); c.fillStyle = near ? 'rgba(255,90,30,' + (.2 + .07 * Math.sin(t * 9)) + ')' : 'rgba(130,220,120,.13)'; c.fill();
    clock(F, 100, left / KS_FUSE, near ? '#ff8a3a' : '#9be88a', 4); glow(F, 46, 'fire', .5);
    ksTag(F, (me ? near ? '离队 ' : '安全 ' : '') + n, near ? '#ffb45a' : '#b4f0a0', me ? 24 : 21, -24);      // 写在脚下的圈里，头顶留给招式名和掉血
  }
  let wet = null, calm = K.has.xingtian ? ksHeld(G) : 0;
  for (const e of G.units) {
    if (e.team !== 1 || !e.alive) continue;
    if(e.ksSoftUntil>G.t){ell(e.x,e.y,e.r+9);c.strokeStyle='#eec4ff';c.lineWidth=2;c.stroke()}
    // 相柳：泡在毒池里的怪发绿，字只标一只，先标正在打的
    if (K.pools.length && ksWet(G, e)) {
      ell(e.x, e.y, e.r + 8); c.strokeStyle = '#b4f060'; c.lineWidth = 3; c.stroke(); glow(e, 34, 'green', .6);
      if (!wet || e.id === P.target) wet = e;
    }
    // 刑天：没人开爆发是红圈闪、写「狂怒」。压住了红圈就收掉，数字是还能压几秒
    if (e.ksRage) {
      const boss = e.kind === 'boss', z = boss ? uz(e) : utop(e) + 22, k = .5 + .5 * Math.sin(t * 7);
      if (calm) ksTag(e, '压住 ' + Math.ceil(calm), '#ffe08a', boss ? 22 : 15, z);
      else { ell(e.x, e.y, boss ? Math.max(e.r + 14, khBossWidth(e, 1) * .55) : e.r + 14); c.strokeStyle = 'rgba(255,70,50,' + (.55 + .45 * k) + ')'; c.lineWidth = 4; c.stroke(); glow(e, boss ? 100 : 40, 'red', .3 + .25 * k); ksTag(e, '狂怒', '#ff7a5a', boss ? 24 : 16, z) }
    }
    // 鲲化：虚线朝首领流，圈和数字是还剩几秒
    if (e.ksKun) {
      const left = KS_KUN_BACK - (G.t - e.ksBorn), b = G.byId[e.sumBy], hot = left <= 3;
      if (b && b.alive) { const [X, Y] = W2S(e.x, e.y), [A, B] = W2S(b.x, b.y); c.setLineDash([10, 8]); c.lineDashOffset = -t * 40; c.beginPath(); c.moveTo(X, Y); c.lineTo(A, B); c.strokeStyle = hot ? 'rgba(255,140,110,.9)' : 'rgba(120,200,255,.8)'; c.lineWidth = 2.5; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0 }
      clock(e, e.r + 12, left / KS_KUN_BACK, hot ? '#ff9a78' : '#8fd4ff', 4);
      ksTag(e, String(Math.max(1, Math.ceil(left))), hot ? '#ff9a78' : '#b0e0ff', 20, utop(e) + 20);
    }
    // 九婴啼：人堆里找得到是哪只在读（头领的怒号另有标记）
    if (e.bc && e.bc.id === 'ks_jy' && !e.bc.twGuard) { clock(e, e.r + 16, 1 - e.bc.t / e.bc.dur, '#d08cff', 4); glow(e, 40, 'violet', .5); ksTag(e, '打断它', '#eac8ff', 17, utop(e) + 22) }
  }
  if (wet && !(wet.ksRage || wet.bc)) ksTag(wet, '更耐打', '#c0f480', 15, utop(wet) + 22);
}

/* —— 战斗里的大字和播报 —— */
function ksEvents(G, e) {
  const P = G.player, u = e.u && G.byId[e.u], nm = u ? (u === P ? '你' : u.name) : '';
  switch (e.k) {
    case 'ksFull': banner('镇压度够了', '#9fe0c8', 2); sfx('quest'); break;
    case 'ksBreach': banner('断壁崩塌 · 捷径已开', '#f8cf82', 2);sfx('warn',.45);break;
    case 'ksWave': banner(e.star?'出口守卫现身 · 镇压 20%':'第二波冲进来了', '#f0c890', 1.6); sfx('warn', .5); break;
    case 'ksDeath': feed(nm + '倒下 · 计时加 ' + KS_DEATH_S + ' 秒', '#ff9a80'); break;
    case 'ksFire': if (u === P) toast(e.pass ? '火传给你了，快离开队友' : '被点燃了，快离开队友', 'ksfire'); else feed(e.pass ? '火传给了' + nm : nm + ' 被毕方点着了', '#f0a050'); sfx('warn', .5); break;
    case 'ksRage': feed(nm + ' 狂怒，开爆发压住', '#ff9370'); break;
    case 'ksGuardHit': feed('怒号没断住，全队掉血','#ff9570'); break;
    case 'ksBroken': feed(u?.twGuard?'怒号打断 · '+nm+' 易伤30%':'九婴啼断了','#deb2f0'); break;
    case 'ksKun': banner('小鲲出来了 · 十秒内杀掉', '#7fb0f0', 1.6); sfx('warn', .6); break;
    case 'ksKunDelay': feed('小鲲双杀 · 下一轮推迟 '+e.delay+' 秒','#96e0b2'); break;
    case 'ksKunBack': if (FX.ksKunT !== NOW) { FX.ksKunT = NOW; feed('小鲲归海，' + nm + (e.healed>0?' 回血了':' 未回血'), '#7fb0f0'); sfx('warn', .5) }
      if (u) { burst(e.x, e.y, 20, 10, 'cyan', 90, 5, .5, 60); ring(u.x, u.y, 150, 30, .5, '120,200,255', 6); ftext(u.x, u.y, uz(u), e.healed>0?'回血 '+e.healed:'未回血', '#8fd4ff', 20, { vx: 0, life: 1.4, dx: e.x < u.x ? -58 : 58 }) } break;
    case 'ksBoom': if (u) { ring(u.x, u.y, 24, 100, .45, '255,150,60', e.n ? 9 : 4); if (e.n) burst(u.x, u.y, 30, 22, 'fire', 170, 7, .5, 40) }
      if (e.n) { feed('毕方炸开，晕了 ' + e.n + ' 人', '#ff9a50'); sfx('warn', .6) } break;
    case 'ksHeal': if (u) burst(u.x, u.y, uz(u), 5, 'green', 45, 5, .6, 70); break;
    case 'ksFeast': if (u) { ring(u.x, u.y, 14, 160, .5, '232,96,70', 5); ftext(u.x, u.y, 26, '怪回血', '#ff9a80', 15, { vx: 0 }) } break;
    case 'ksCast': toast('九婴啼：快打断！', 'ksjy'); break;
    case 'ksScream': feed('九婴啼没断住，全队掉血，怪回血', '#c890f0'); sfx('warn', .6); if (u) ring(u.x, u.y, 30, 420, .7, '190,110,255', 10); FX.flash = .14; FX.flashC = '140,60,200'; break;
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
    kcUrgent();k.saved=saveGame()&&!k.run;
  }
  return k.out;
}
function ksShowResult() {
  const out=ksPayNow(G),soc=G.ks.soc;
  if (typeof SOC !== 'undefined') SOC.run = null;      // 这把的队友名单用完了（普通本由 socRunDone 收走）
  if (!out) return enterCity();
  sfx(out.inTime ? 'win' : 'lose');
  const up = out.own ? (out.inTime ? '镇石升 ' + out.up + ' 层' : '超时，镇石降一层') : '用的' + (G.ks.host || '别人') + '的镇石，你的不变';
  const row = (icon, text, cls, col) => '<div' + (cls ? ' class="' + cls + '"' : '') + '>' + cvs('data-ui="' + icon + '"' + (col ? ' data-col="' + col + '"' : ''), 20) + '<span>' + text + '</span></div>';
  let html = '<div class="ksres pbWin">' + pbWinPic(out.dg, ksLastBoss(out.dg), ksDgN(out.dg), out.inTime ? '通关' : '超时', out.inTime) + '<div class="ks-outcome' + (out.inTime ? ' win' : '') + '">' + (out.inTime ? '限时打通' : '超时打通') + '</div>' +
    pbTiles([['time', '用时 / 限时', ksMMSS(out.time) + ' / ' + ksMMSS(out.limit), out.inTime ? '' : 'bad'], ['skull', '倒地', out.deaths ? out.deaths + ' 次 · +' + out.deaths * KS_DEATH_S + ' 秒' : '没人倒下'], ['zone', '镇压', Math.min(100, Math.floor(out.sup / 100)) + '%']]);
  if (out.item) html += '<div class="ksit" style="--glow:' + QCOL[ITEM[out.item].q] + '">' + cvs('data-it="' + out.item + '"', 46) + '<b style="color:' + QCOL[ITEM[out.item].q] + '">' + ITEM[out.item].n + '</b><span>装等 ' + ITEM[out.item].il + '</span></div>' + (out.got === 'hold' ? '<div class="note">背包满了，已放进背包的「待领取」。</div>' : '');
  html += '<div class="ktSilk ksNotes">' + row('dg', up + (out.key ? ' · 现在 ' + ksDgN(out.key.dg) + ' ' + out.key.lv + ' 层' : ''), '', '#9fd8e0') + row('crit', '秘境分 ' + out.score0 + ' → ' + out.score1 + (out.best ? ' · 新纪录' : ''), 'gold');
  const unlocked=KS_MEDALS.filter(([n])=>n>out.score0&&n<=out.score1);
  if(unlocked.length)html+=row('mark','秘境碑解锁 · '+unlocked.map(x=>x[3]).join('、')+'　点集合石「秘境分」穿戴','ok');
  if(out.rival)html+=row('xp','新纪录 · 已超过 '+esc(out.rival),'gold');
  if (soc && soc.carry.length) html += row('five', '带人 ' + soc.carry.length + ' 位 · 共 ' + soc.n + ' 次' + (soc.gold ? '　<b class="gold">谢礼 ' + soc.gold + ' 金币</b>' : '') + (soc.fav.length ? '　' + esc(soc.fav.join('、')) + ' 欠你一个人情' : ''));
  if (soc && soc.title) html += row('char', '带人通关五十次，得到称号「' + soc.title + '」。', 'ok');
  if(out.crown)html+=row('char','20 层限时，获得称号「'+out.crown+'」。','ok');
  if(out.weekShards)html+=row('skill','本周首次限时达标 · 晨星碎片 +'+out.weekShards,'ok');
  if(out.orTrial)html+=row('tal',esc(out.orTrial),'gold');
  if (out.shard) html += row('skill', '额外得到一块晨星碎片。', 'ok');
  if(out.crew?.length){
    const found=out.crew.slice(0,2).map(x=>esc(x.name)+(x.pity?' · 保底 ':' ')+SLOT_N[x.slot]+' '+x.old+' → '+x.il);
    html+=row('bag','队友收获　'+found.join('　')+(out.crew.length>2?'　等 '+out.crew.length+' 人':''));
  }
  if (out.learn) html += row('quest', '队友对这周的词缀更熟了，下次少犯错。');
  html+='</div><div class="kp-party">'+G.party.filter(u=>u.kind==='bot').map(u=>'<span>'+cvs('data-look="'+u.cls+'|'+u.race+'|'+u.fac+'|b'+u.lv+':'+esc(u.name)+'" data-bust="1"',28,26)+'<i>'+esc(u.name)+'</i>'+khPalButton(G,u)+'</span>').join('')+'</div>';
  html+=khMeterReport(G)+ksReportView(G,false);
  const g=G, k=g.ks,ch=CH, title=ksDgN(out.dg)+' · '+out.lv+' 层';
  const buttons=[];
  if(!k.saved){
    html+='<div class="note bad">本次收获尚未保存，请腾出空间后重试。不会重复发奖。</div>';
    buttons.push({t:'重试保存',big:1,fn:()=>{kcUrgent();ksRunEnd(g);k.saved=saveGame()&&!k.run;ksShowResult()}});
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
  const k=G.ks,stone=CH?.keystone;
  const to=k.own&&stone?(k.pre?stone.lv:Math.max(KS_MIN,stone.lv-1)):k.lv;
  const abandon=to<k.lv?'放弃 · 掉到 '+to+' 层':'放弃 · 不掉层';
  const body='<div class="note">倒在了「' + G.stage.n + '」。计时不停，已经清掉的怪不会回来。</div><div class="plLine"><span>放弃的话</span><em>' + ksLeaveTip(G) + '</em></div>'+ksReportView(G,false);
  const buttons=[{ t: '本区重来', big: 1, fn: khRegroup }, { t: abandon, fn: enterCity }],plate={view:1,cap:G.stage.n,seal:'败退'};
  if(G.tw)ksResultPopup(G,'团灭',body,buttons,'lose pbFall',plate);
  else KhPlate.page('团灭',plate,body,buttons,'lose pbFall');
}

// 弹窗重新打开、切号或进入下一局后，旧按钮全部失效。存盘失败仅重试写入。
function ksResultPopup(g,title,body,buttons,style,plate){
  const ch=CH,k=g.ks,token={};k.action=token;
  const list=buttons.map(b=>({...b,fn:()=>{
    if(G!==g||CH!==ch||k.action!==token||khOtherSave())return;
    k.action=null;
    b.fn();
  }}));
  if(plate)KhPlate.page(title,plate,body,list,style);
  else popup(title,body,list,style);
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
  ksResultPopup(g,'临时补位','<div class="note">'+changes.join('<br>')+'<small>固定队保留原阵容。</small></div>',[
    {t:'继续出发',big:1,fn:launch},{t:'去集合石',fn:()=>ksStopFor('apps')}
  ],'',{bg:'stone',cap:'集合石',seal:'补位'});
}

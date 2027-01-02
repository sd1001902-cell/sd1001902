/* 每个角色只留最近一场有效团灭的记录。参战者用社交编号、职业、名字核对；
   进本和换队友都会重用场上 id，不能把战术传给没见过这两次团灭的替补。 */
const khReviewId = u => (Number.isInteger(u.soc)?u.soc:'-')+'|'+u.cls+'|'+u.name;
// 个人记忆只在实际参战者之间传递。旧档没有 practice，仍可用原有的团队复盘。
function khSavedPractice(last,id,u) {
  if (!id || last?.boss!==id || !last.practice) return [];
  const keys=last.practice[khReviewId(u)];
  return Array.isArray(keys) ? keys.filter(k=>typeof k==='string' && Object.hasOwn(KH_REVIEW,k)) : [];
}
function khCrewFocusText(g,u) {
  const last=CH?.khReview, id=crewBossFocus(g);
  const keys=khCrewNotes(g,u) || khSavedPractice(last,id,u);
  if (keys.length) return '重点练习 · '+khBookFixShort(id,keys[keys.length-1],g.heroic);
  if (id && last?.boss===id && Object.hasOwn(KH_REVIEW,last.key) && last.ready?.includes(khReviewId(u)))
    return '这次调整 · '+khBookFixShort(id,last.key,g.heroic);
  return '';
}
function khReviewStart(g,id) {
  const d=g.khDuty, last=CH?.khReview;
  if(!d||raidCrewId(d.mob)!==id)return;
  d.review={};
  if (last?.boss===id) for (const u of g.party) {
    if (u.kind==='bot') for (const k of khSavedPractice(last,id,u)) khCrewLearn(g,u,k);
  }
  if(last?.boss!==id||!Object.hasOwn(KH_REVIEW,last.key)||!Array.isArray(last.ready))return;
  const team=g.party.filter(u=>u.kind==='bot'&&last.ready.includes(khReviewId(u)));
  if(!team.length)return;
  d.plan={key:last.key,by:Object.fromEntries(team.map(u=>[u.id,{name:u.name,soc:u.soc,cls:u.cls}]))};
  if(typeof feed==='function')feed('复盘 · '+khBookFixShort(id,last.key,g.heroic),'#a8d4b4');
}
function khReviewFinish(g,bots,id,win){
  const d=g.khDuty, last=CH.khReview;
  if(win){delete CH.khReview;return ''}
  // 倒人最多的那一下排第一，它多半早在收尾之前。其余只看收尾前 24 秒里的实际失误，重复命中只记一次，不推测别的原因。
  const faults=raidCrewId(d?.mob)===id&&d?.review;
  const worst=faults&&raidCrewId(g.khWorst?.id)===id ? g.khWorst.keys.filter(k=>Object.hasOwn(KH_REVIEW,k)) : [];
  const keys=faults ? [...worst,...Object.keys(faults).filter(k=>!worst.includes(k)&&g.t-faults[k]<=24).sort((a,b)=>faults[b]-faults[a])] : [];
  // 本人的实际中招可在本战直接纠错，有效团灭后同一队员继续练。与末段团灭原因分开记录。
  const practice={};
  if (raidCrewId(d?.mob)===id) for (const u of bots) {
    const seen=khCrewNotes(g,u);
    if (seen?.length) practice[khReviewId(u)]=seen.slice();
  }
  if(!keys.length && !Object.keys(practice).length){delete CH.khReview;return ''}
  const ids=bots.map(khReviewId);
  const ready=last?.boss===id&&Array.isArray(last.ids)?ids.filter(x=>last.ids.includes(x)):[];
  const key=ready.length&&Array.isArray(last.keys)?keys.find(k=>last.keys.includes(k)):'';
  CH.khReview={boss:id,keys,ids,key:key||'',ready:key?ready:[],practice};
  if(!key)return worst.length?'下把：'+khBookFix(id,worst[0],g.heroic):'';
  const cause=KH_REVIEW[key];
  if(CH.guild&&typeof khLifeLog==='function'){
    const members=bots.filter(u=>ready.includes(khReviewId(u))&&khGuildOwn(CH,khGuildPerson(u.soc,u.name,u.cls)));
    if(members.length)khLifeLog(CH.guild,khTalkName(id)+' · 连续两次'+cause+'。下把'+khBookFixShort(id,key,g.heroic)+'。',members.map(u=>u.soc));
  }
  return '连续两次'+cause+'。下把：'+khBookFix(id,key,g.heroic);
}

/* 副本战斗统计。默认只画队伍框下的一枚开关，名单与个人详情共用同一块区域。
   24_led.js 负责记账。这里只读数，既不暂停，也不改变选中目标。 */
const MET = { g: null, open: false, combat: false, selected: 0, byFight: false, det: 0, page: 0, snap: {}, segment: null, hits: [] };
const MET_TAB = ['本场', '全程', '治疗', '失误'];
const MET_MISS = [['hit','吃招'], ['intr','漏断'], ['die','倒下'], ['gap','发呆']];
// 五人本、秘境和团本的队友按玩家同一套自动战斗出手，不会发呆，这一项不显示。
const khMissOn = (g,k) => k!=='gap' || !khPveParty(g);
const MET_NM = { w_deep: '重伤', auto: '普攻', pet: '契兽', tal: '天赋', pot: '药水', other: '其他', rest: '其余', khsu2: '套装 2 件', khsu4: '套装 4 件', khsu6: '套装 6 件' };
/* 护盾吸收（算挂盾那个人的治疗） */
function ledAb(G, u) { const A = G.led && G.led.m[u.id]; return A ? A.ab : 0 }
const metFmt = v => v < 1e4 ? String(Math.round(v)) : v < 1e6 ? (v / 1e4).toFixed(1) + '万' : Math.round(v / 1e4) + '万';
// 清零只截取读数。通关战报、队友评价及还在生效的技能仍使用整场原始数据。
function khMeterReset(g) {
  const base=ledSnapshot(g), log=ledRuns.get(g);
  MET.segment = { at:g.t, base, live:log?.live?.n, after:log?.seq };
  MET.selected=0;
  MET.snap = base;
}
// 默认跟随最新战斗。手动翻到旧记录时，姓名、读数和技能明细都取自当时的队伍。
function khMeterFight(g) {
  const log=ledRuns.get(g);
  if (!log) return null;
  if (MET.selected) {
    const old=log.history.find(f=>f.n===MET.selected);
    if(old)return old;
  }
  if(!log.live&&MET.segment?.after===log.seq&&!MET.segment.live)return null;
  return log.live||log.history[log.history.length-1];
}
// 治疗与失误跟随最后选择的范围。浅金色下划线标明当前查看的是单场还是全程。
const khMeterSingle=mode=>mode===0||mode>=2&&MET.byFight;
const khMeterView=(g,mode)=>khMeterSingle(mode)&&khMeterFight(g)?.view||g;
function khMeterStart(g,mode) {
  if(!khMeterSingle(mode))return MET.segment;
  const f=khMeterFight(g);
  if (!f) return {base:MET.snap,at:Math.max(g.stageT||0,MET.segment?.at||0)};
  return f.end==null&&MET.segment?.live===f.n ? MET.segment : f;
}
function khMeterTime(g,mode) {
  const end=khMeterSingle(mode)?khMeterFight(g)?.end:null;
  return Math.max(1,(end??g.t)-(khMeterStart(g,mode)?.at??0));
}
function khMeterBase(g,u,mode) {
  const b=khMeterStart(g,mode)?.base?.[u.id];
  // 补位会复用队伍框和单位 id，不能扣掉上一个队员的读数。
  return b && b.joined===u.joinT ? b : null;
}
function khMeterTotal(g,u,mode) {
  const view=khMeterView(g,mode);
  u=view.byId[u.id]||u;
  const b=khMeterBase(g,u,mode);
  return mode===2 ? Math.max(0,u.heal-(b?.heal||0))+Math.max(0,ledAb(view,u)-(b?.ab||0))
    : Math.max(0,u.dmg-(b?.dmg||0));
}
function khMeterMis(g,u) {
  u=khMeterView(g,3).byId[u.id]||u;
  const before=khMeterBase(g,u,3)?.mis;
  if(!before)return u.mis||{};
  const mis={};
  for(const k in u.mis)mis[k]=Math.max(0,u.mis[k]-(before[k]||0));
  return mis;
}
function khMeterMember(g,u) {
  const start=khMeterStart(g,3);
  return start?{mis:khMeterMis(g,u),joinT:Math.max(u.joinT||0,start.at)}:u;
}
/* 明细和排名共用总量与计时。治疗包含护盾吸收，未记来源的部分归入其他。 */
function metRows(G,u,mode) {
  const view=khMeterView(G,mode);
  const key=mode===2?'h':'d', source=view.led?.m[u.id]?.[key], base=khMeterBase(G,view.byId[u.id]||u,mode)?.[key];
  const tot=khMeterTotal(G,u,mode), rows=[];
  let sum=0;
  for (const k in source) {
    const v=source[k]-(base?.[k]||0);
    if(v>0){rows.push({k,v});sum+=v}
  }
  if(tot-sum>.5){
    const other=rows.find(r=>r.k==='other');
    if(other)other.v+=tot-sum;
    else rows.push({k:'other',v:tot-sum});
  }
  rows.sort((a,b)=>b.v-a.v);
  return {rows,tot};
}
/* 来源的小图标 */
function metIcon(c, k, x, y, sz, f) {
  const sk = SK[k] && khBarArt(k,SK[k],f);
  if (sk) { drawIcon(c, sk.ic, x, y, sz / 28, sk.col); return }
  if (k === 'pet') { drawIcon(c, 'bite', x, y, sz / 28, '#d8a060'); return }
  drawUiIcon(c, k === 'auto' ? 'pow' : k === 'tal' ? 'tal' : k === 'pot' ? 'pot' : 'mark', x, y, sz / 30, k === 'auto' ? '#e8dcc0' : k === 'tal' ? '#c0a0f0' : k === 'pot' ? '#e06a58' : '#8a8272');
}
function khMeterClose(reset) {
  MET.open = false; MET.selected=0; MET.det = 0; MET.page = 0; MET.hits.length = 0;
  HUD.meterBox = null; HUD.mRows = [];
  if (reset) { HUD.meter = 0; MET.byFight=false }
}
/* 底边取真实队伍框。左下给聊天和摇杆，右边给基础操作键。 */
function khMeterButton(G) {
  let bottom = 0;
  for (let i = 0; i < G.party.length; i++) {
    const f = HUD.frames[i]; if (f) bottom = Math.max(bottom, f.y + f.h);
  }
  return { x: SAFE.l + 8, y: bottom + 6, w: HUD.dock ? HUD.dock.cut : 88, h: 28 };
}
function khMeterBadge(c, b, waiting) {
  const {x,y,w,h} = b, on = MET.open, gold = on ? '#ffdc89' : '#e7c689';
  if (HUD.dock) {
    khDockHalf(c,x+.5,y+.5,w-.5,h-1,false,on?'rgba(150,98,24,.34)':'');
    const my=y+h/2;
    if(!waiting){c.fillStyle=gold;c.fillRect(x+7,my+1,2.6,4.5);c.fillRect(x+11,my-5,2.6,10.5);c.fillRect(x+15,my-2,2.6,7.5)}
    txt(c,waiting?'待展开':on?'收起':'统计',waiting?x+w/2:x+32,my+4.2,'600 '+(waiting?10.8:11.5)+'px '+FONT,'#f6e4c1','center',2);
    return
  }
  rr(c, x, y, w, h, 6);
  const g = c.createLinearGradient(0, y, 0, y+h);
  g.addColorStop(0, on ? '#674723' : '#38312a'); g.addColorStop(1, on ? '#302315' : '#151412');
  c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = on ? '#e1ae59' : '#927746'; c.stroke();
  rr(c,x+2,y+2,w-4,h-4,4); c.strokeStyle = 'rgba(255,219,150,.11)'; c.stroke();
  const cy = y + h / 2;
  c.fillStyle = gold;
  c.fillRect(x+10,cy+1,3,5); c.fillRect(x+15,cy-6,3,12); c.fillRect(x+20,cy-2,3,8);
  c.fillStyle = '#ffedbb'; c.fillRect(x+15,cy-6,3,2);
  txt(c, waiting ? '待展开' : on ? '收起' : '统计', x+46, cy+4.5, '700 13px '+FONT, '#f6e4c1', 'center', 2);
  const d = on ? -1 : 1;
  c.beginPath(); c.moveTo(x+73-2*d,cy-4); c.lineTo(x+73+2*d,cy); c.lineTo(x+73-2*d,cy+4);
  c.lineWidth = 1.8; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = gold; c.stroke();
}
/* 给右下技能的打断提示、增益列、副本操作按钮和右上地图留出空间。
   窄屏的十人团分两页，各显示五位，点排名范围切换。 */
function khMeterLayout(G) {
  const x = SAFE.l + (HUD.dock ? 127 : 172);
  let w = Math.min(222, HUD.map.x - x - 10);
  let end = HUD.ctx.y - 9;
  for (const b of HUD.btn) if (b.y-b.r-24 < end) w = Math.min(w, b.x-b.r-9-x);
  if (x + w > HUD.buff.x - 36) end = Math.min(end, HUD.buff.y - 64);
  // 目标状态、读条和机制提示到 y=94。保留最少五行和下方操作区。
  const y = Math.min(96, end - 143), available = end - y - 53;
  const count = G.party.length > 5 && available < G.party.length * 18 ? 5 : G.party.length;
  const rh = Math.min(25, Math.floor(available / count));
  return { x, y, w, h: 53 + rh * count, count, rh };
}
function khMeterHit(b, k, value) {
  MET.hits.push({ ...b, k, value });
}
function khMeterText(c, s, x, y, max, color, size = 11, align = 'left') {
  c.font = '600 ' + size + 'px ' + FONT; c.textAlign = align; c.fillStyle = color;
  c.fillText(s, x, y, max);
}
function meterTabs(c, x, y, w, mode) {
  const narrow=w<196, rw=narrow?36:46, close=narrow?24:28;
  const cw = (w - close - rw - 4) / 4;
  for (let i = 0; i < 4; i++) {
    const on = mode === i, xx = x + 3 + cw * i, accent = i === 3 ? '#ffab91' : i === 2 ? '#ace5b1' : '#ffdb8a';
    if (on) {
      rr(c, xx+1, y+4, cw-2, 22, 4); c.fillStyle = i === 3 ? '#59342d' : i === 2 ? '#244633' : '#554126'; c.fill();
      c.fillStyle = accent; c.fillRect(xx+9, y+25, cw-18, 1.5);
    }
    if(mode>=2&&i===(MET.byFight?0:1)){
      c.fillStyle='#b9955b';c.fillRect(xx+8,y+25,cw-16,1.5);
    }
    const f=i===0&&khMeterFight(MET.g);
    const label=f?.end!=null?(MET.selected?'回看':f.reason==='团灭'?'团灭':'上场'):i===1&&MET.segment?'本段':MET_TAB[i];
    khMeterText(c,label,xx+cw/2,y+19,cw-3,on?accent:'#cec3ae',narrow?11:12,'center');
    khMeterHit({ x:xx, y, w:cw, h:29 }, 'tab', i);
  }
  const rx=x+w-close-rw, recent=MET.segment && MET.g.t-MET.segment.at<1.2;
  rr(c,rx+2,y+4,rw-4,21,4);
  c.fillStyle=recent?'#214637':'#3b2b1c'; c.fill();
  c.strokeStyle=recent?'#619678':'#946b3e'; c.lineWidth=1; c.stroke();
  khMeterText(c,recent?'已清零':'清零',rx+rw/2,y+19,rw-7,recent?'#bcf3cd':'#ffda95',11,'center');
  khMeterHit({x:rx,y,w:rw,h:29},'reset');
  const cx = x+w-close/2, cy = y+15;
  c.beginPath(); c.moveTo(cx-4,cy-4); c.lineTo(cx+4,cy+4); c.moveTo(cx+4,cy-4); c.lineTo(cx-4,cy+4);
  c.strokeStyle = '#decbaa'; c.lineWidth = 1.8; c.stroke();
  khMeterHit({ x:x+w-close, y, w:close, h:29 }, 'close');
}
function khMeterRanking(c, G, m, mode, T) {
  const {x,y,w,count,rh} = m, miss = mode === 3, heal = mode === 2;
  const f=khMeterSingle(mode)&&khMeterFight(G), view=f?.view||G;
  const list = view.party.map(u => {
    const member=miss?khMeterMember(G,u):u;
    return {u,member,v:miss?crewScore(member,view):khMeterTotal(G,u,mode)};
  }).sort((a,b)=>b.v-a.v);
  const pages = Math.ceil(list.length/count), small = w<196, gap = small ? 26 : 31;
  const cols = MET_MISS.filter(([k])=>khMissOn(G,k)), at = j => right-10-(cols.length-1-j)*gap;
  if (MET.page >= pages) MET.page = 0;
  const first = MET.page * count, visible = list.slice(first,first+count);
  const hi = Math.max(1,list[0].v), col = '#c2b9a7', labelY = y+43, right = x+w-10;
  HUD.mRows = visible.map(r=>r.u.id);
  const aff=view.ks && mode<2 ? view.ks.affDamage-(khMeterStart(G,mode)?.base?.affDamage||0):0;
  // 记录翻页只占原有标题栏，窄屏十人榜仍可点右侧切换成员。
  if (f&&!miss) {
    const log=ledRuns.get(G), cur=log.seq, left=x+3, width=w-(pages>1?55:81);
    const prev=f.n>(log.history[0]?.n??f.n), next=f.n<cur;
    for(const [back,on] of [[true,prev],[false,next]]){
      const bx=back?left:left+width-23;
      if(on){
        khMeterText(c,back?'‹':'›',bx+11,labelY+1,18,'#ffdf92',18,'center');
        khMeterHit({x:bx,y:y+29,w:23,h:20},'fight',back?f.n-1:f.n+1);
      }
    }
    const caption='#'+f.n+' '+(f.reason==='团灭'?'灭 · ':'')+f.name;
    khMeterText(c,caption,left+width/2,labelY,width-42,'#ffdf92',10.5,'center');
    if(pages>1){
      khMeterText(c,(MET.page+1)+'/'+pages+'  ›',right,labelY,44,'#ead3a9',11,'right');
      khMeterHit({x:left+width,y:y+29,w:50,h:20},'page',(MET.page+1)%pages);
    }
  } else if (pages > 1) {
    const pw = small ? 46 : 61;
    rr(c,x+6,y+31,pw,16,4); c.fillStyle = '#443520'; c.fill();
    const label = f ? '#'+f.n+'  '+(MET.page+1)+'/'+pages+' ›' : small ? (MET.page+1)+'/'+pages+'  ›' : (first+1)+'–'+(first+visible.length)+' 名  ›';
    txt(c, label, x+6+pw/2, labelY, '700 11px '+FONT, '#ffe0a2', 'center');
    khMeterHit({x,y:y+29,w:pw+11,h:20},'page', (MET.page+1)%pages);
  } else if(aff>0)khMeterText(c,'词缀 '+metFmt(aff),x+10,labelY,w-104,'#b4e7c0',10.5);
  else txt(c, f?'#'+f.n:miss ? '成员' : '成员  ›', x+11, labelY, '10.5px '+FONT, col);
  if (miss) {
    cols.forEach((a,j)=>txt(c,a[1],at(j),labelY,'10.5px '+FONT,col,'center'));
  } else if (!f||pages===1) {
    txt(c,heal ? f?'治疗':'治疗与吸收' : '伤害',right-49,labelY,'10.5px '+FONT,col,'right');
    txt(c,'每秒',right,labelY,'10.5px '+FONT,col,'right');
  }
  visible.forEach(({u,member,v},i)=>{
    const yy = y+49+i*rh, cy = yy+(rh-2)/2, me = u===view.player, role = roleOf(u);
    const color = role==='tank'?'#466486':role==='heal'?'#886c30':'#924632';
    rr(c,x+5,yy,w-10,rh-2,3); c.fillStyle = me ? '#3a3020' : i%2?'#201e1a':'#29251f'; c.fill();
    if (!miss) {
      c.fillStyle = heal ? '#316645' : color; c.fillRect(x+6,yy+1,(w-12)*v/hi,rh-4);
    }
    if (me) { c.strokeStyle = '#dbaf62'; c.lineWidth = 1; c.stroke() }
    const nm = me ? '你' : u.name;
    if (miss) {
      const verdict = crewVerdict(member,view);
      c.fillStyle = verdict.k==='bad' ? verdict.col : ROLE_COL[role] || '#aaa';
      c.fillRect(x+8,yy+3,2.5,rh-8);
      khMeterText(c,nm,x+15,cy+4,w-27-cols.length*gap,me?'#ffe2a1':'#f4ead7');
      cols.forEach(([k],j)=>{
        const n = member.mis?.[k] || 0;
        khMeterText(c,String(n),at(j),cy+4,29,n ? '#ffcbab' : '#979080',11,'center');
      });
    } else {
      khMeterText(c,small?nm:nm+' · '+clsN(u.cls,u.fac),x+11,cy+4,w-122,me?'#fff0be':'#faf0db');
      khMeterText(c,metFmt(v),right-49,cy+4,57,'#f8ead3',11,'right');
      khMeterText(c,metFmt(v/T),right,cy+4,44,'#fff',11,'right');
    }
    khMeterHit({x,y:yy,w,h:rh},'detail',u.id);
  });
}
/* 详情原位展开，保留四个页签。返回时按刚才查看的排名区间显示。 */
function drawMeterDet(c,G,m,u,mode,T) {
  const {x,y,w,h} = m, small = w<196, right = x+w-9, heal = mode===2;
  HUD.mRows = [];
  khMeterHit({x,y:y+29,w,h:h-29},'back');
  const who = '‹ '+(u.id===G.player.id?'你':u.name)+(small?'':' · '+clsN(u.cls,u.fac));
  if (mode===3) {
    const member=khMeterMember(G,u), verdict=crewVerdict(member,khMeterView(G,mode));
    khMeterText(c,who,x+9,y+45,w-80,'#ffdc96',12);
    khMeterText(c,verdict.n,right,y+45,62,verdict.col,11,'right');
    const list = [['hit','未躲开机制'],['intr','漏掉打断'],['die','倒下'],['gap','发呆'],['pull','抢先开怪']].filter(([k])=>khMissOn(G,k));
    const rh = (h-53)/list.length;
    list.forEach(([k,n],i)=>{
      const yy = y+49+rh*i, v = member.mis?.[k] || 0;
      c.fillStyle = i%2 ? '#201e1a' : '#29251f'; c.fillRect(x+6,yy,w-12,rh-2);
      khMeterText(c,n,x+12,yy+rh/2+3,w-70,'#eadfce',11);
      khMeterText(c,v+' 次',right-3,yy+rh/2+3,55,v?'#ffcbab':'#979080',11,'right');
    });
    return;
  }
  const R = metRows(G,u,mode);
  const n = Math.max(1, Math.min(7, Math.floor((h-57)/15)));
  let rows = R.rows;
  if (rows.length>n) {
    const rest = rows.slice(n-1);
    rows = rows.slice(0,n-1).concat({k:'rest',v:rest.reduce((s,r)=>s+r.v,0),n:rest.length});
  }
  khMeterText(c,who,x+9,y+45,w-120,'#ffdc96',12);
  khMeterText(c,metFmt(R.tot),right-51,y+45,54,heal?'#a8f0b8':'#ffe2a0',11,'right');
  khMeterText(c,metFmt(R.tot/T)+'/秒',right,y+45,48,'#fff',10,'right');
  if (!rows.length) {
    txt(c,heal?'暂无治疗与吸收':'暂无伤害',x+w/2,y+30+h/2,'11px '+FONT,'#c5baa5','center');
    return;
  }
  const rh = Math.min(23,Math.floor((h-57)/rows.length));
  rows.forEach((r,i)=>{
    const yy = y+52+i*rh, cy = yy+(rh-2)/2, sh = R.tot>0?r.v/R.tot:0;
    c.fillStyle = '#29251f'; c.fillRect(x+24,yy,w-30,rh-2);
    c.fillStyle = heal ? '#316645' : '#753e2e'; c.fillRect(x+24,yy,(w-30)*Math.min(1,sh),rh-2);
    if (r.k!=='rest') metIcon(c,r.k,x+14,cy,Math.min(16,rh-2),u.flags);
    const nm = r.k==='rest'?'其余'+r.n+'项':MET_NM[r.k] || (SK[r.k] && khBarName(r.k,SK[r.k],u.flags)) || khLegendView(ITEM[r.k],u)?.n || r.k;
    khMeterText(c,nm,x+27,cy+3.5,w-(small?144:156),'#faf0db',10);
    khMeterText(c,metFmt(r.v),right-(small?71:81),cy+3.5,small?39:46,'#eee2cc',10,'right');
    khMeterText(c,(sh*100).toFixed(sh<.1?1:0)+'%',right-(small?40:47),cy+3.5,small?29:32,'#fff',10,'right');
    khMeterText(c,metFmt(r.v/T)+'/秒',right,cy+3.5,small?38:44,'#d8d1c2',9.5,'right');
  });
}
function khMeterYield(g){
  const n=g.night;
  return !!(n?.cast||n?.tr?.list?.length||n?.manor?.beam||n?.manor?.burn.length||n?.head);
}
function drawMeter(c,G,fighting=khDungeonFighting(G)) {
  if (MET.g !== G) { MET.g = G; MET.selected=0; MET.snap = {}; MET.segment = null; MET.combat = false; khMeterClose(true) }
  if (MET.combat && !fighting) khMeterClose(false);
  MET.combat = fighting;
  if (HUD.mapBig) { HUD.meterToggle = null; khMeterClose(false); return }
  c.save();
  HUD.meterToggle = khMeterButton(G);
  // 永夜的冲锋、分队、转火和被点名时必须看清场地。临时让出中间区域，保留原页、详情和统计起点。
  const waiting = MET.open && khMeterYield(G);
  khMeterBadge(c,HUD.meterToggle,waiting);
  if (waiting) {
    if (HUD.meterBox) { HUD.meterBox=null; HUD.mRows=[]; MET.hits.length=0 }
  } else if (MET.open) {
    const m = HUD.meterBox = khMeterLayout(G), {x,y,w,h} = m, mode = HUD.meter || 0;
    const T = khMeterTime(G,mode);
    const view=khMeterView(G,mode);
    const u = MET.det && view.byId[MET.det];
    MET.hits.length = 0;
    rr(c,x,y,w,h,7); c.fillStyle = 'rgba(17,16,14,.96)'; c.fill();
    c.strokeStyle = '#97774a'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#5d4b34'; c.fillRect(x+6,y+28,w-12,1);
    meterTabs(c,x,y,w,mode);
    if (u && view.party.includes(u)) drawMeterDet(c,G,m,u,mode,T);
    else { MET.det = 0; khMeterRanking(c,G,m,mode,T) }
  }
  c.restore();
}
/* onDown 的统一入口。面板外的触摸交给原操作，详情收回名单。 */
function khMeterTap(p) {
  if (!G || G.kind!=='dungeon' || G!==MET.g || HUD.mapBig) return false;
  const inBox = b=>b && p.x>=b.x && p.x<=b.x+b.w && p.y>=b.y && p.y<=b.y+b.h;
  if (inBox(HUD.meterToggle)) {
    if (MET.open) khMeterClose(false); else MET.open = true;
    sfx('click',.6); return true;
  }
  // 战斗与绘制并非同时推进。开始及结束之间的旧热区也不能吞掉战斗操作。
  if (khMeterYield(G) || !HUD.meterBox) return false;
  if (!MET.open || !inBox(HUD.meterBox)) { MET.det = 0; return false }
  const hit = MET.hits.find(inBox);
  if (!hit) return true;
  if (hit.k==='reset') khMeterReset(G);
  if (hit.k==='close') khMeterClose(false);
  if (hit.k==='tab') {
    if(HUD.meter<2)MET.byFight=HUD.meter===0&&!!khMeterFight(G);
    HUD.meter=hit.value;
    if(HUD.meter<2)MET.selected=0;
    if (HUD.meter===3) MET.det = 0;
    if (!MET.det) MET.page = 0;
  }
  if (hit.k==='fight') {
    MET.selected=hit.value===ledRuns.get(G)?.seq?0:hit.value;
    MET.page=MET.det=0;
  }
  if (hit.k==='page') MET.page = hit.value;
  if (hit.k==='detail') MET.det = hit.value;
  if (hit.k==='back') MET.det = 0;
  MET.hits.length = 0;
  sfx('click',.6); return true;
}
function missMeterTap(p) { return khMeterTap(p) }
/* 换区与复活只更新未开战时的读数，保留本趟战斗记录。 */
function meterSnap() {
  if(MET.g!==G)MET.segment=null;
  MET.g = G; MET.selected=0; MET.combat = false; MET.snap = {}; HUD.meterToggle = null;
  khMeterClose(true);
  if (!G) return;
  if(G.ks)MET.snap.affDamage=G.ks.affDamage;
  for (const u of G.party) {
    MET.snap[u.id]={joined:u.joinT,dmg:HUD.mBase?.[u.id]??u.dmg,d:{...G.led?.m[u.id]?.d}};
  }
}
if (typeof afterStage === 'function') { const f = afterStage; afterStage = function () { const r = f.apply(this, arguments); meterSnap(); return r } }
if (typeof raidAfterStage === 'function') { const f = raidAfterStage; raidAfterStage = function () { const r = f.apply(this, arguments); meterSnap(); return r } }


// 结算和团灭共用同一份封存记录。整趟战报保留原本的计时及统计口径。
function khMeterReport(g,wipe=false) {
  const history=ledRuns.get(g)?.history;
  if(!history?.length)return '';
  const fights=history.slice().reverse();
  const block=(f,open)=>{
    const v=f.view, seconds=Math.max(1,f.end-f.at);
    const rows=v.party.map(u=>{
      const b=f.base[u.id]?.joined===u.joinT?f.base[u.id]:null;
      const damage=Math.max(0,u.dmg-(b?.dmg||0));
      const healing=Math.max(0,u.heal-(b?.heal||0))+Math.max(0,ledAb(v,u)-(b?.ab||0));
      const name=(u===v.player?'你':u.name)+' · '+clsN(u.cls,u.fac);
      return {name,damage,healing,me:u===v.player};
    }).sort((a,b)=>b.damage-a.damage);
    const aff=(v.ks?.affDamage||0)-(f.base.affDamage||0);
    const caption='#'+f.n+'　'+f.name+' · '+Math.round(seconds)+' 秒'+(f.reason==='脱战'?'':' · '+f.reason);
    return '<details class="kh-fight"'+(open?' open':'')+'><summary>'+esc(caption)+'</summary>'+
      '<table><thead><tr><th>队员</th><th>总伤害</th><th>秒伤</th><th>治疗含盾</th><th>秒疗</th></tr></thead><tbody>'+
      rows.map(r=>'<tr'+(r.me?' class="gold"':'')+'><td>'+esc(r.name)+'</td><td>'+metFmt(r.damage)+'</td><td>'+Math.round(r.damage/seconds)+'</td><td>'+metFmt(r.healing)+'</td><td>'+Math.round(r.healing/seconds)+'</td></tr>').join('')+
      '</tbody></table>'+(aff>0?'<small>词缀伤害 '+metFmt(aff)+'</small>':'')+'</details>';
  };
  const latest=wipe?block(fights.shift(),true):'';
  return latest+(fights.length?'<details class="kh-fight"><summary>'+(wipe?'此前战斗':'逐场统计')+' · '+fights.length+' 场</summary>'+
    fights.map((f,i)=>block(f,!i)).join('')+'</details>':'');
}

// 只有已经注册的十人首领使用本表。每次拉怪创建一份状态，不存储战斗中的引用。
const KH_PLANS=Object.create(null);
const BP_HOLD=3;      // 真人选满三秒，队友才跟着转火
const bpName=id=>MOB[id].n.split('·').pop().trim();
function khPlan(id,plan){
  if(id==='nt_dragon'||!MOB[id]||KH_PLANS[id])throw Error('首领方案重复或未知 '+id);
  KH_PLANS[id]=plan;
  if(plan.notes){
    KH_DUTIES[id]=plan.notes;
    if(id.startsWith('nt_'))NT_HERO_DUTIES[id]=plan.heroNotes||plan.notes;
    const label=plan.name, n=plan.notes, boss=bpName(id);
    const qa=[[boss+'的'+label+'怎么打',plan.tip||n[2],label+'|机制|走位'],
      ['坦克要做什么',n[0],'坦克|主坦|副坦|拉怪|换坦'],
      ['治疗怎么看',n[1],'奶|治疗|加血'],['没做好怎么办',plan.fault?.[1]||n[2],'躲|失误|失败']];
    // 王庭的队友支招直接取自问答，挑战条件不能混进去。
    if(plan.hardTip&&!id.startsWith('nt_'))qa.push([boss+'的「'+plan.title+'」怎么拿',plan.hardTip,plan.title+'|称号|挑战']);
    SOC_MECH[id]={qa,moves:qa,c:[boss+'那场，'+n[2],boss+'的坦克听好，'+n[0],boss+'的治疗注意，'+n[1]]};
    // 团灭后队友出的主意跟着方案走，招式改了不会再教旧打法。
    CREW_RAID_TIPS[id]=[...new Set([plan.fault?.[1]||n[2],n[2],'坦克'+n[0],'治疗'+n[1]])];
  }
  if(plan.fault)KH_REVIEW[id]=plan.fault;
}
function bpLeader(g){
  const p=g.player;
  if(p.alive&&!p.swal)return p;
  let best=null;
  for(const u of g.party)if(u!==p&&u.alive&&!u.swal&&(!best||khCrewMastery(g,u)>khCrewMastery(g,best)))best=u;
  return best;
}
function bpChoice(g){
  const s=g.bp,u=s&&g.byId[s.choice];
  return g.player.alive&&!g.player.swal&&u?.alive&&!u.reset&&!u.m7down&&u.combat?u:null;
}
function bpSelect(g,tg){
  const s=g.bp;
  if(!s||!tg||!tg.alive||tg.team!==1||tg.reset||tg.m7down||s.focus===tg.id)return;
  // 开场本来就在打首领，不必画。从小怪叫回首领时才画进度。
  const old=bpChoice(g);
  s.calling=tg!==s.boss||!!old&&old!==s.boss;
  s.focus=tg.id;s.since=g.t;
}
function bpRound(g){
  const s=g.bp;if(!s)return;
  if(!s.rounds)s.first=g.t-s.start;
  s.rounds++;
}
function bpFail(g,u){
  const s=g.bp;if(!s)return;
  s.hard=false;
  if(!u||u===g.player)khReviewFault(g,s.id);
}
/* 英雄卡点首领的强机制：第一次没做好，全团重伤；第二次炸团。
   按生命比例结算，装备高一档也躲不掉。只看整招有没有做成，差一个队友还能硬扛。普通难度每次只震掉四成血，不会炸团。 */
const BP_STRIKE={cap:2,pct:.60,normal:.42,gap:7};
// 方案可以自己写 cap:[普通,英雄] 和 pct:[普通,英雄]。没写的照旧：英雄两次炸团，普通只受震不炸团。
const bpCap=(hero,plan)=>plan.cap?plan.cap[hero?1:0]:hero?BP_STRIKE.cap:0;
const bpMissed=(g,list)=>list.includes(g.player)||list.length>=2;
function bpStrike(g,why){
  const s=g.bp,b=s?.boss;
  if(!s?.plan.deadly||!b.alive||!b.combat||g.state!=='play'||g.t<(s.strikeAt??-99)+BP_STRIKE.gap)return false;
  s.strikeAt=g.t;s.strikes=(s.strikes||0)+1;s.hard=false;
  const cap=bpCap(g.heroic,s.plan),last=cap>0,left=cap-s.strikes;
  khReviewFault(g,s.id);
  if(last&&left<=0){bpWipe(g,b,why+' · 第'+(cap===2?'二':'三')+'次失误，全团覆灭');return true}
  const d=g.khDuty;if(!d)return true;
  const warn=last?' · 再错'+(left===1?'一':'两')+'次炸团':'';
  d.wave={reason:why+(warn||' · 全团受震'),pct:(s.plan.pct?.[g.heroic?1:0]??(last?BP_STRIKE.pct:BP_STRIKE.normal))/3,beats:3,at:g.t+1.4};
  d.waveCd=g.t+6.5;
  ev(g,{k:'khShockWarning',u:b.id,reason:why,beats:3});
  khCall(g,'strike',why+(warn||' · 下次补上'),-1);
  return true
}
function bpWipe(g,b,why){
  g.bpWhy=why;      // 团灭弹窗用，下次开打清掉
  ev(g,{k:'bpWipe',u:b.id,why});
  for(const u of g.party)if(u.alive)kill(g,u,b);
}
// 普通王庭也会因失误灭团的三位，各数各的账，都是第三次灭。骑士只数头身合体。
const NT_SOFT={nt_witch:g=>g.night.faults,nt_siren:g=>g.night.faults,nt_rider:g=>g.rideQuest?.joins};
// 首领条旁边的失误格：几格、已经用掉几格。没有炸团规则的首领返回空。
function bpStrikes(g){
  if(!g||g.state!=='play')return null;
  const n=g.night;
  if(!g.heroic){
    if(n){const count=NT_SOFT[n.type];return count?{n:count(g)||0,cap:3}:null}
    return g.bp?.plan.cap?{n:g.bp.strikes||0,cap:g.bp.plan.cap[0]}:null
  }
  if(n)return NT_DEADLY.has(n.type)?{n:n.faults||0,cap:ntFaultCap(g,n)}:null;
  if(g.bp?.id==='t_tuo')return {n:g.bp.landPlan?.stats.drumBreaches||0,cap:2};
  return g.bp?.plan.deadly?{n:g.bp.strikes||0,cap:bpCap(true,g.bp.plan)}:null
}
function bpBegin(g,b){
  const plan=KH_PLANS[b.mob];
  if(!plan||!g.big||!g.raid||!b.arena||g.bp?.boss===b)return;
  if(g.bp)bpEnd(g,false);
  g.bpWhy='';
  const s=g.bp={id:b.mob,boss:b,start:g.t,plan,rounds:0,first:null,hard:true,focus:0,choice:0,since:g.t};
  plan.init?.(g,b,s);
}
function bpEnd(g,won){
  const s=g.bp;if(!s)return;
  s.plan.reset?.(g,s.boss,s,won);
  if(won&&s.hard&&s.rounds>=3&&g.player.alive&&s.plan.title){
    ev(g,{k:'bpHonor',boss:s.id});
  }
  for(const u of g.party){
    delete u.bpHaste;
    if(u.ai?.sk?.d?.bpJob)delete u.ai.sk.d;
  }
  g.bp=null;
}
function bpTick(g,dt){
  const s=g.bp,b=s.boss,p=g.player;
  if(!b.combat||!b.alive||b.reset||g.state!=='play'){bpEnd(g,!b.alive);return}
  if(!p.alive){s.focus=s.choice=0;s.hard=false}
  else{
    const i=g.input;
    if(i.target)bpSelect(g,g.byId[i.target]);
    if(s.focus&&g.t-s.since>=BP_HOLD-1e-7)s.choice=s.focus;
  }
  s.plan.tick?.(g,b,s,dt);
  if(s.plan.haste&&g.bp===s)for(const u of g.party)u.bpHaste=s.plan.haste(g,b,s,u)||1;
}
function bpTarget(g,u,tg,foes){
  const s=g.bp;
  const pick=s.plan.target?.(g,s.boss,s,u,tg,foes);
  if(pick?.alive)return pick;
  const a=bpChoice(g);
  return a&&a!==s.boss&&u!==g.player&&!isTank(g,u)&&foes.includes(a)?a:tg;
}
function bpAngle(g){
  const s=g?.bp;
  return s?.plan.angle?.(g,s.boss,s)||0;
}
function bpTurn(x,y,a){
  const c=dcos(a),d=dsin(a);
  return [c*x-d*y,d*x+c*y];
}
function bpHonor(ch,id){
  const plan=KH_PLANS[id];
  if(!ch||!plan?.title||ch.khBossHonors?.[id])return;
  (ch.khBossHonors??={})[id]=1;
  SAVET=Math.min(SAVET,1);toast('挑战达成 · '+(BP_TRIM[id]||plan.title)+'。开荒册或坐骑页点「团本挑战」换上');
}
function bpLatestTitle(ch){
  if(!ch?.khBossHonors||ch.khBossTitle==='')return '';
  if(ch.khBossHonors[ch.khBossTitle])return KH_PLANS[ch.khBossTitle]?.title||'';
  const ids=Object.keys(ch.khBossHonors).filter(id=>!BP_TRIM[id]||id==='tq_xiqu');
  for(let i=ids.length-1;i>=0;i--)if(ch.khBossHonors[ids[i]]===1&&KH_PLANS[ids[i]]?.title)return KH_PLANS[ids[i]].title;
  return '';
}
// 数组保留为副本默认值，只有本次注册的首领写入单独的普通和英雄倍率。
function bpTune(id,normal,heroic){
  if(!KH_PLANS[id]&&id!=='nt_dragon')throw Error('未注册首领 '+id);
  const rows=KH_RAID_BALANCE[id.startsWith('nt_')?'night':id.startsWith('tq_')?'tianqing':'youdu'];
  [normal,heroic].forEach((v,i)=>{
    if(!v)return;
    if(Array.isArray(rows[i]))rows[i]={_:rows[i]};
    rows[i][id]=v;
    // 三祝共战时两位副首领走同档，召唤物不读这张表。
    if(id==='tq_chen')rows[i].tq_xing=rows[i].tq_chao=v;
  });
}

/* 方案的画面分两层，写法都是 (c,g,b,s,t)：
   ground 画在人和首领下面：圈、扇面、直线、地上的物件；
   draw 画在人和首领上面：头顶的字、罩住全屏的雾、举在手里的东西。
   没写 ground 的首领，draw 照旧整个画在上面。 */
function bpFootRing(c,u,pad,col,width,k=1,dash){
  const [x,y]=W2S(u.x,u.y),r=(u.r+pad)*VIEW.z;
  c.beginPath();c.ellipse(x,y,r,r*KY,0,-PI/2,-PI/2+TAU*k);
  if(dash)c.setLineDash(dash);
  c.strokeStyle=col;c.lineWidth=width;c.stroke();c.setLineDash([])
}
// 真人正在叫的目标。k 是三秒进度，done 是满了以后过去的秒数。
function bpCall(g){
  const s=g.bp,u=s?.calling&&g.byId[s.focus];
  if(!u||!g.player.alive||!u.alive||u.reset||u.m7down)return null;
  const held=g.t-s.since;
  return {u,k:clamp(held/BP_HOLD,0,1),done:held-BP_HOLD+1e-7}
}
function bpGround(c,g,t){
  const s=g.bp;if(!s)return;
  if(s.plan.ground){c.save();s.plan.ground(c,g,s.boss,s,t);c.restore()}
  c.save();
  // 破绽圈套在首领脚下，原先画在上层会横穿人和首领。
  for(const e of g.units)if(e.team===1&&e.alive&&e.vulnT>0)
    bpFootRing(c,e,30,'rgba(255,214,102,'+(.75+.2*dsin(t*9))+')',3,1,[8,6]);
  const q=bpCall(g);if(q&&q.u===s.boss)bpCallRing(c,q);
  c.restore()
}
function bpCallRing(c,q){
  if(q.done<0){
    bpFootRing(c,q.u,26,'#120f0cc9',8);
    bpFootRing(c,q.u,26,'#ffe07a',5,Math.max(.02,q.k))
  }else bpFootRing(c,q.u,26,'#8effb0',q.done<.4?7:3)
}
function bpTop(c,g,t){
  const s=g.bp;if(!s)return;
  if(s.plan.draw){c.save();s.plan.draw(c,g,s.boss,s,t);c.restore()}
  const q=bpCall(g);
  // 铁链、蛇头常被首领的身子压住，小目标的进度圈放在上层才看得见。
  if(q&&q.u!==s.boss){c.save();bpCallRing(c,q);c.restore()}
  if(q&&q.done>=0&&q.done<2){
    const [x,y]=W2S(q.u.x,q.u.y);
    c.save();c.globalAlpha=Math.min(1,(2-q.done)*2);
    // 大个子的头顶可能在顶栏后面，压到顶栏下沿。
    txt(c,'全队转火',x,Math.max(136,y-(utop(q.u)+24)*VIEW.z),'700 15px '+FONT,'#a8ffbf','center',3.5);
    c.restore()
  }
}
/* 出屏的交互物在屏边补一枚指路小标。幽都狱的首领在 draw 里自己画；
   天倾墟查下表，方案里写了 guide(g,b,s) 的以方案为准。每项是 [地点,一个字,颜色]，只指这个人此刻该去的地方。 */
const BP_GUIDES={
  tq_xiqu(g,b,s){return s.ram?.to&&!s.ram.from?[[[b],'牛','#ffcd75']]:[]},
  tq_kunpeng(g,b,s){
    const q=s.dive?.locked&&s.dive.q;if(!q)return [];
    const a=b.arena,p=[-1,1].map(k=>tqPlanKit.pt(a,q.a+k*(q.half+.21),215)).filter(p=>!m7InSea(g.m7,p.x,p.y,12));
    return [[p,'浪','#7afad2']]
  },
  tq_xiangliu(g,b,s){
    const h=s.song?.lead;
    return h?.alive?[[[h],'唱','#ffdb58']]:[[s.necks||[],'颈','#a6fb7a']]
  },
  tq_chen(g,b,s){
    return [['tq_chao','潮','#4de6da'],['tq_xing','腥','#ff8086'],['tq_chen','沉','#86b0ff']]
      .map(([k,n,col])=>[(s.all||[]).filter(u=>u.mob===k&&tqPlanKit.alive(u)),n,col])
  },
  tq_zhurong(g,b,s){
    const all=s.forges||[],hot=all.filter(q=>q.ready>0);
    if(hot.length)return [[hot,'兵','#ffe177']];
    return g.player.id===b.target&&g.m7?.cores.length?[[g.m7.cores,'核','#ff9a46']]:[[all.filter(q=>!(q.cd>0)),'砧','#ffcf97']]
  },
  tq_ge(g,b){return b.m7arm?[[g.m7.balls.filter(q=>q.s===b.id),'弩','#ffd766']]:[]},
  tq_gonggong(g,b,s){
    const r=s.ram,seat=s.wave?.places?.[g.player.id];
    if(seat)return [[[seat],'避','#e9ffff']];
    return r?[isTank(g,g.player)?[[r.gold],'挡','#ffdd82']:[[r.blue],'放','#acf1ff']]:[]
  }
};
function bpGuides(c,g,slope){
  const s=g.bp;if(!s||!g.player.alive||g.player.swal>0)return;
  const list=s.plan.guide||BP_GUIDES[s.id];if(!list)return;
  // 共工那场整个画面是斜的，按键不斜。先换算成斜过去以后在屏幕上的位置。
  const far=p=>dist(p,g.player)>90;      // 已经走到跟前的不再指
  const z=VIEW.z,at=p=>{
    if(!slope)return p;
    const [x,y]=W2S(p.x,p.y),[dx,dy]=bpTurn(x-LW/2,y-LH/2,slope);
    return {x:CAM.x+(dx-CAM.sx)/z,y:CAM.y+(dy-CAM.sy)/(z*KY)}
  };
  for(const [points,label,color] of list(g,s.boss,s)){
    const p=points.filter(far);
    if(p.length)ydGuideMarks(c,p.map(at),label,color)
  }
}

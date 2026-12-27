// 一键战术仅使用这一场已经出现的机制。评估不消耗随机数，不给角色按技能，也不推进首领时钟。
/* @include raid/quick-lands.js */
/* @include raid/quick-night.js */
/* @include raid/quick-rescue.js */
function khTacticBoss(g){
  const b=g.khDuty&&g.byId[g.khDuty.id];
  return b?.alive&&b.combat&&!b.reset&&khOrderReady(g)?b:null
}
function khTacticFill(g,q,move){
  const f=q.fill,old=move?.slots||{},slots={};
  const stay=u=>khOrderBot(g,u)&&!isTank(g,u)&&!(u.stun>0||u.dash||u.kb)&&(!f.valid||f.valid(u))&&ntSameBank(g,u,f);
  // 已站进圈的继续守到本轮结算。只补还缺的名额，不滥叫全团。
  for(const v of Object.keys(old)){
    const u=g.byId[v];
    if(u&&stay(u)&&dist(u,f)<=f.r)slots[v]=dist(old[v],f)<f.r?old[v]:{x:u.x,y:u.y};
  }
  let n=f.need-f.have,heal=f.heal;
  const weight=u=>(heal&&roleOf(u)==='heal'?-5000:0)+(old[u.id]?-1800:0)+dist(u,f);
  if(n>0)for(const u of f.players.filter(stay).sort((a,b)=>weight(a)-weight(b))){
    if(slots[u.id]||heal&&n===1&&roleOf(u)!=='heal')continue;
    // 靠圈内沿停步，避免与坦克完全重叠，走位仍经过真实导航与避险。
    const a=datan2(u.y-f.y,u.x-f.x),r=Math.max(0,f.r-28);
    const v={x:f.x+dcos(a)*r,y:f.y+dsin(a)*r};
    if(!khOrderSpot(g,u,v.x,v.y))continue;
    if(q.end&&dist(u,v)>u.spd*(q.end-g.t)+u.r+22)continue;
    slots[u.id]=v;
    if(roleOf(u)==='heal')heal=false;
    if(--n<=0)break;
  }
  if(!Object.keys(slots).length)return;
  return {key:'fill',slots,inside:g.player.belly?.mob?.id,end:q.stayUntil??q.end,job:q.key,token:q.token};
}
function khTacticOffense(g,keep){
  return g.party.some(u=>{
    if(!khOrderBot(g,u)||roleOf(u)!=='dps')return false;
    const id=u.sk[SK_SLOTS];
    return SK[id]?.burst&&!khBurstLeft(g,u)&&!(u.cds[id]>(keep?29:4.5));
  })
}
function khTacticLegal(g,q){
  const a=g.khOrder,u=q.target;
  switch(q.kind){
    case 'focus':case 'select':
      return !g.m7?.duel&&khOrderFoe(g,u)&&(q.kind==='select'?g.player.target!==u.id:a?.focus?.id!==u.id||g.player.target!==u.id);
    case 'guard':return !a?.guard&&!khOrderProtected(g)&&!!khOrderGuard(g);
    case 'burst':case 'hold':return a?.offense?.key!==q.kind&&khTacticOffense(g,q.kind==='hold');
    case 'tank':case 'heal':return !a?.rescue;
    case 'fill':return !a?.move?.job&&q.fill.have<q.fill.need&&!!khTacticFill(g,q);
  }
  return false;
}
function khTacticScan(g,b){
  const all=[],offer=q=>{if(q.end==null||q.end>g.t)all.push(q)};
  const split=(g.dgId==='night'?khQuickNight:khQuickLands)(g,b,b.mob,offer);
  const dawn=g.night?.drake&&g.night.cast?.kind==='bell'&&!g.night.cast.pick;
  if(!dawn)khQuickRescue(g,b,b.mob,offer);
  // 斩杀与稳团必须都有可用资源。无人能群救时，可用真实团减应对已出现的龙心压力。
  if(all.some(q=>q.key==='heart')&&g.party.filter(u=>u.alive&&u.hp<u.hpMax*.65).length>=3&&
    !all.some(q=>q.kind==='guard'||q.kind==='heal'||q.kind==='tank'))
    offer({key:'heartWard',kind:'guard',priority:65,label:'开启团减',hint:'团队减伤',token:g.night.final});
  return {all,split,dawn}
}
function khTacticSame(a,b){
  return a.key===b.key&&a.kind===b.kind&&a.target?.id===b.target?.id&&
    (a.token===b.token||typeof a.token==='number'&&typeof b.token==='number'&&Math.abs(a.token-b.token)<.12);
}
function khTacticTick(g,force=false){
  const b=khTacticBoss(g),t=g.t;
  let s=g.khTips;
  if(!b){
    if(s){g.khTips=null;if(g.khOrder?.move?.job)delete g.khOrder.move;if(g.khOrder?.rescue)delete g.khOrder.rescue}
    return;
  }
  if(!s||s.duty!==g.khDuty){
    const last=['t_taotie','tq_gonggong','nt_dragon'].includes(b.mob);
    g.khTips=s={duty:g.khDuty,next:t,live:[],show:[],count:0,limit:last?6:g.heroic?({youdu:3,tianqing:4,night:5})[g.dgId]:2,
      quiet:0,wait:{},serial:0};
  }
  if(!force&&t<s.next)return;
  s.next=t+.1;
  const a=g.khOrder,{all,split,dawn}=khTacticScan(g,b);
  s.split=!!split;
  // 强制分组或转场时只清除冲突的一路，不能让旧本体集火压过救人。
  if(a?.move?.job){
    const f=all.find(q=>q.kind==='fill'&&q.key===a.move.job&&q.token===a.move.token);
    const keep=f&&khTacticFill(g,f,a.move);
    if(keep)a.move=keep;else delete a.move;
  }else if(a?.move&&split)delete a.move;
  const must=all.find(q=>q.urgent&&q.target&&khOrderFoe(g,q.target));
  if(a?.focus&&must&&a.focus.id!==must.target.id&&a.focus.id===b.id){
    delete a.focus;
    if(a.note?.msg.startsWith('集火'))delete a.note;
  }
  if(a?.focus?.job&&!all.some(q=>q.key===a.focus.job&&q.target?.id===a.focus.id))delete a.focus;
  // 同一件事只发一次，忽略也不追着玩家反复询问。两次检测之间的同一张卡不换身份。
  const old=s.live;
  s.live=all.map(q=>{
    const prev=old.find(o=>khTacticSame(q,o));
    const ticket=prev?.ticket||{id:++s.serial,start:t};
    if(q.end==null)q.end=ticket.expire??(ticket.expire=t+6);
    return {...q,ticket}
  });
  if(dawn||g.m7?.duel?.id===g.player.id||g.player.swal>0||t<s.quiet){s.show=[];return}
  const list=s.live.filter(q=>{
    if(q.ticket.done||q.end<=t||(!q.ticket.open&&q.end-t<.4))return false;
    if(!q.ticket.open){
      const aid=q.kind==='tank'||q.kind==='heal';
      const lastStand=['landCover','last','fang','seal'].includes(q.key);
      // 个人必点、不同阶段首次出现的关键转火、单坦合挡和龙心不被普通提示挤掉。
      const firstTask=q.urgent&&!s.wait[q.key];
      const crucial=lastStand||firstTask||q.kind==='select'||q.key==='heart'||q.key==='heartWard'||q.key==='reserve'||q.key==='claw';
      const afterHold=q.kind==='burst'&&a?.offense?.key==='hold';
      if(aid){
        // 先让常规救治疗效落地，消除一帧内抬满的假警报。
        const urgent=all.some(v=>v.kind==='tank'&&v.priority>=85);
        if(!urgent&&t-q.ticket.start<.19||t<(s.wait[q.kind]||0))return false;
      }else if(!lastStand){
        if(!afterHold&&t<(s.wait[q.key]||0))return false;
        if(!crucial&&!afterHold&&(s.count>=s.limit||t<(s.wait.general||0)))return false;
        if(q.kind==='guard'&&q.key!=='heartWard'&&t<(s.wait.guard||0))return false;
        if(q.key==='roar'&&s.wait.roar&&g.night.stage<3)return false;
      }
    }
    return khTacticLegal(g,q);
  }).sort((x,y)=>y.priority-x.priority);
  const first=list[0],pair=[];
  if(first){
    pair.push(first);
    const tank=list.find(q=>q.kind==='tank'),heal=list.find(q=>q.kind==='heal');
    const heart=list.find(q=>q.key==='heart');
    if(heart&&(first===heart||first===heal||first===tank)){
      const safe=heal||tank||list.find(q=>q.kind==='guard');
      if(safe)pair.splice(0,1,{...heart,label:'极限斩杀'},{...safe,label:'稳住团队'});
    }else if(tank&&heal&&(first===tank||first===heal))pair.splice(0,1,tank,heal);
  }
  for(const q of pair)if(!q.ticket.open){
    q.ticket.open=true;q.ticket.span=q.end-t;
    if(q.kind==='heal'||q.kind==='tank')s.wait[q.kind]=t+42;
    else{
      s.count++;s.wait.general=t+17;
      if(q.kind==='guard')s.wait.guard=t+44;
      s.wait[q.key]=t+(q.kind==='select'?16:q.key==='claw'?20:41);
    }
  }
  s.show=pair;
}
function khTacticChoices(g){
  const s=g.khTips;
  if(!s||s.duty!==g.khDuty||!khTacticBoss(g)||g.khWheel||
    g.night?.drake&&g.night.cast?.kind==='bell'&&!g.night.cast.pick)return [];
  return s.show.filter(q=>q.end>g.t)
}
function khTacticUse(g,pick){
  if(!pick||!khTacticBoss(g)||g.khWheel)return false;
  khTacticTick(g,true);
  const list=khTacticChoices(g),q=list.find(v=>v.ticket===pick.ticket&&v.label===pick.label);
  if(!q||!khTacticLegal(g,q))return false;
  const s=g.khTips,key=q.kind,u=q.target;
  if(key==='focus'||key==='select'){
    if(key==='focus'){
      if(!khRaidOrder(g,'focus',u.id))return false;
      g.khOrder.focus.job=q.key;
      if(!q.ticket.expire)g.khOrder.focus.end=Math.min(q.end,g.khOrder.focus.end);
    }
    // 等同点选敌人。读条、玩家技能、机关及晨光选择一律留给玩家。
    g.input.target=u.id;g.input.cycle=0;
    khOrderNote(g,(key==='select'?'锁定 · ':'集火 · ')+u.name);
  }else if(key==='tank'||key==='heal'){
    khOrderNote(g,key==='tank'?'优先保护 · '+u.name:'优先群疗');
    g.khOrder.rescue={key,id:u?.id||0,end:g.t+5};
  }else if(key==='fill'){
    const m=khTacticFill(g,q);
    if(!m)return false;
    khOrderNote(g,'已调派补位 · '+Object.keys(m.slots).length+'人');
    g.khOrder.move=m;
  }else if(!khRaidOrder(g,key))return false;
  for(const v of list)v.ticket.done=true;
  g.khOrder.combat=true;
  if(g.khDuty)khRaidActive(g);
  s.show=[];s.quiet=g.t+.75;
  return true;
}

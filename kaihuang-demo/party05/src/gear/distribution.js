/* 首领战利品。保存物品、意向和每一轮点数，切页或重进不会重掷。
   五人本全自动可收进背包或暂存。换装和出售仍需手动，存档不引用战斗对象。 */
// 未签发的装备没有单件编号。只预告本次获得方式，不创建装备或消耗绿字随机序列。
function khDropBindLabel(it,source){
  return source==='wild'&&khGearTransferable(it)?'装备绑定 · 可拍卖':'拾取绑定 · 不可拍卖'
}
const KH_CHOICE = {need:'需求',greed:'贪婪',pass:'放弃'};
// 写盘失败的队列按当前页面跟踪。仅当队友的装备需要补发时，在本轮记录待处理标记。
const khLootUnsaved=new WeakSet();
function khQueueLoot(boss,last) {
  if (!G || G.kind!=='dungeon' || !CH || !boss || !DROP[boss]?.length || !KH_LOOT_RULE[boss] || !G.dg.stages.some(s=>s.boss===boss)) return;
  const paid = G.khCredited || (G.khCredited={});
  const heroic=!!(G.heroic && G.raid && DROP_N[boss]);
  if (paid[boss] || DROP_N[boss] && raidWeek(CH,heroic).done.includes(boss)) return;
  const first = !CH.dg[boss], rolls = rollLoot(CH,boss,G.party,MRND,heroic);
  paid[boss] = 1;
  khRelBattle(G,boss,true,first);
  const xp = khBossXp(G,CH,boss,last);
  if (last) CH.gold += 40;
  if (rolls.length) {
    khGuildTag(CH,G.party,rolls);
    khRelOffer(CH,G,rolls);
    khCrewCredit(CH,G,boss,heroic,socNow(),rolls);
    // 先为本次整箱掉落确定资格，再锁定会员本周的出勤。领取拖到下周也不会占用新一周。
    if(DROP_N[boss]&&CH.guild)for(const v of rolls[0].rolls){
      const p=khGuildPerson(v.guildId,v.n,v.cls);
      if(!v.khLocked&&khGuildOwn(CH,p))khAutoLock(p,boss,socNow(),heroic);
    }
    const title = (G.stage?.boss===boss && G.stage.bn) || (G.tk?.lite && G.dg.stages.find(s=>s.boss===boss)?.bn) || MOB[boss]?.n.split(' · ').pop() || boss;
    const looks=G.party.map(u=>({cls:u.cls,race:u.race,fac:u.fac,eq:{...heroEq(u)}}));
    const q={boss,title,first,last,index:0,rolls,looks,xp};
    // 待分配箱独立保存难度，退回主城或换设备后也无需从当前副本推断。
    if(heroic){q.heroic=true;q.title='英雄 · '+title}
    if(heroic&&['t_taotie','tq_gonggong','nt_dragon'].includes(boss)){
      const message=khOrTrial(CH,0,true,G.player?.flags);
      if(message)q.orTrial=message;
    }
    // 沿用本局和本周的首领结算锁。碎片与战利品一起存盘，回看或重试不补发。
    if(KH_KUN_BOSSES.includes(boss)&&!khMountOwned(CH,'jukun')){
      const have=CH.khKunScales||0;
      if(have<KH_KUN_COST){
        if(boss==='tq_kunpeng'&&G.m7?.kunEcho)q.kunEcho=1;
        q.kunGain=Math.min(q.kunEcho?2:1,KH_KUN_COST-have);
        CH.khKunScales=have+q.kunGain;
      }
    }
    const plan=khEco.get('loot')?.bossDrop?.(G,q);
    if(plan)q.plan=plan;
    (CH.khLoot || (CH.khLoot=[])).push(q);
    // 会话内只认本次击杀生成的对象，重进后继续手动处理未分完的旧奖励。
    if(G.five)G.five.loot=q;
    khEco.get('loot')?.link(G,q);
  }
  if(G.big)kcUrgent();
  if(!saveGame()&&CH.khLoot?.length)khLootUnsaved.add(CH.khLoot[0]);
}
function khClaimRoll(ch,r,how,confirmed=false) {
  if (!r?.decided || !r.won || r.claim || !['wear','bag','sell','hold'].includes(how)) return false;
  const it=ITEM[r.id]; if(!it)return false;
  if(r.rolls?.length && !r.rolls[r.win]?.me)return false;
  const slot=khEquipSlot(ch,it),old=ch.eq[slot],space=ch.bag.length<khBagCap(ch);
  if (how==='hold') {
    if(space)return false;
    khStashPut(ch,r);
  } else if (how==='sell') {
    if(khSealed(it)||it.khOrange||it.q===4&&!confirmed)return false;
    ch.gold+=it.price;r.sold=true;
  } else if (how==='wear') {
    if (old===r.id || khGearLocked(ch)) return false;
    if (khOrangeClash(ch,it,slot)) {
      if(!khOrangeWear(ch,r.id,slot,-1,{gearSource:'dungeon'}))return false;
    } else {
      if(!khCanSlot(ch,it,slot) || old&&!space)return false;
      const gear=khGearEnsure(ch);
      if(gear.eq[slot]?.pending)return false;
      if(old){ch.bag.push(old);gear.bag.push(gear.eq[slot])}
      ch.eq[slot]=r.id;
      gear.eq[slot]=khGearCreate(ch,r.id,{gearSource:'dungeon'});
    }
    r.worn=true;
  } else {
    if(!space)return false;
    const gear=khGearEnsure(ch);
    ch.bag.push(r.id);gear.bag.push(khGearCreate(ch,r.id,{gearSource:'dungeon'}));
  }
  r.claim=how;
  if(how!=='hold'){
    khRemember(ch,r.id,{boss:r.boss,kills:r.kills,roll:r});
    if (!r.sold && it.q===3 && !it.legend && !ch.khEpic) { ch.khEpic=it.id; r.firstEpic=true }
  }
  // 第一件核心橙装连着给通用橙装，记在这一行，分配结果里一起列出来
  if(it.khOrange){const extra=khOrangeGrant(ch);if(extra)r.orGift=extra}
  return true;
}
function khStashOpen(back) {
  const ch=CH;
  function draw() {
    const list=ch.khStash||[];
    if (!list.length) {back();return}
    const room=Math.max(0,khBagCap(ch)-ch.bag.length),ups=khUps(ch).stash;
    const rows=list.map((r,i)=>{
      const it=ITEM[r.id],foe=MOB[r.boss]?.n.split(' · ').pop()||ch.khFinds?.[r.id]?.source||'旧藏';
      return '<div class="ktSilk khKeep" style="--tone:'+QCOL[it.q]+'">'+cvs('data-it="'+it.id+'"',42)+'<div><b>'+itName(it.id)+(ups.has(r)?' <i class="ok">↑</i>':'')+'</b><small>装等 '+it.il+' · '+khDropBindLabel(it,khStashSource(r))+'</small>'+
        '<span>'+esc(foe)+(r.kills?' · 第 '+r.kills+' 次击杀':'')+(r.roll?'　'+KH_CHOICE[r.choice]+' '+r.roll+' 点':'')+'</span></div>'+
        '<button class="ktPlank" data-stash="'+i+'"'+(room?'':' disabled')+'>领取</button></div>';
    }).join('');
    const take=entries=>{
      if(CH!==ch)return;
      let n=0;
      for(const row of entries)if(khStashTake(ch,row))n++;
      if(!n)return;
      saveGame();sfx('loot');toast('已收下 '+n+' 件装备');draw();
    };
    const actions=[];
    // 按钮闭包绑定实际物品，同一页连点不能领到下一件。
    const order=list.slice();
    if(room>0&&list.length>1)actions.push({t:'领取 '+Math.min(list.length,room)+' 件',big:1,fn:()=>take(order.slice(0,room))});
    actions.push({t:'返回背包',fn:back});
    popup('待领取 · '+list.length,khPlateBeside({bg:'stone',cap:'替你收着'},'<div class="khKeepTip">'+
      (room>0?'背包剩余 '+room+' 格，可选择领取。':'<b class="bad">请先返回背包腾出空位。</b>')+'这里的装备会一直为你保留。'+(ups.size?'带 ↑ 的比身上的好，回背包点「换上更好的」会自动领出来穿上。':'')+'</div>'+rows),actions);
    for(const b of $('#pbody').querySelectorAll('[data-stash]')){
      const row=order[+b.dataset.stash];b.onclick=()=>take([row]);
    }
  }
  draw();
}
// 一格一项：写掉落这件的数，后面跟着比身上的涨了多少、跌了多少。两件都没有的不列。
function khLootCompare(it,old) {
  it=khGearView(it,CH);old=khGearView(old,CH);
  const main=canUse(CH.cls,it)?khMainName(CH.cls,roleOfChar(CH)):'主属性';
  const chip=(name,v,was,cls='')=>{
    const d=Math.round((v-was)*10)/10;
    return v||was?'<span class="lrChip '+(d>0?'up':d<0?'down':'same')+cls+'"><b>'+name+' '+v+'</b><i>'+(d>0?'▲ '+d:d<0?'▼ '+-d:'持平')+'</i></span>':'';
  };
  const dps=gear=>gear?.wspd?Math.round((gear.wmin+gear.wmax)/2/gear.wspd*10)/10:0;
  const heads=[['il','装等'],['pow',main],['sta','耐力'],['arm','护甲']].map(([k,name])=>chip(name,it[k]||0,old?.[k]||0,' lrMain')).join('')+
    chip('秒伤',dps(it),dps(old),' lrMain');
  const greens=[...new Set([...Object.keys(it.green||{}),...Object.keys(old?.green||{})])].map(k=>
    chip(KH_GREEN_N[k],it.green?.[k]||0,old?.green?.[k]||0)).join('');
  const weapon=it.wspd?'<div class="khl-hint">'+it.wmin+'–'+it.wmax+' 伤害　速度 '+it.wspd+'</div>':'';
  return '<div class="lrChips">'+heads+'</div>'+(greens?'<div class="lrChips">'+greens+'</div>':'')+weapon+
    (it.effect?'<div class="khl-hint">'+esc(it.effect)+'</div>':'');
}
// 骰子。没掷是五点朝上；掷过写点数。刚掷出的那一回，点数从上往下滚到位，靠样式动，不占定时器。
function khLootDie(p,i,decided,fresh) {
  if(!decided)return '<span class="lrDie wait"></span>';
  if(!p.v)return '<span class="lrDie none"><b>—</b></span>';
  const spin=fresh?[...Array(7)].map((_,k)=>'<u>'+((i*37+k*29+p.v*13)%100+1)+'</u>').join(''):'';
  return '<span class="lrDie '+p.choice+(fresh?' go" style="--d:'+i*70+'ms':'')+'"><i>'+spin+'<b>'+p.v+'</b></i></span>';
}
function khLootRoster(r,fresh) {
  if(r.personal)return '<div class="khl-roster lrOwn">'+cvs('data-ui="gold" data-col="#ffd98a"',26)+'<span><b>个人掉落</b>'+(ITEM[r.id]?.khOrange?khOrangeKind(ITEM[r.id])+'只为你掉落，直接归你所有，无需掷点。':'精英战利品直接归你所有，无需掷点。')+'</span></div>';
  const decided=r.decided;
  const seats=r.rolls.map((p,i)=>{
    const who=p.me?'你':esc(p.n);
    const portrait=cvs('data-khl="'+i+'"'+(p.me?' data-khl-me="1"':''),44,40);
    const won=decided&&i===r.win;
    const cls=(p.me?' me':'')+(won?' won':decided&&p.choice==='pass'?' pass':'');
    const skip=p.khSkip==='owned'?'已有同款':p.khSkip==='lower'?'无提升':'';
    const role=p.khYield?'<small class="greed">为你让装</small>':p.khLocked?'<small>本周已打</small>':skip&&p.choice==='pass'?'<small>'+skip+'</small>':decided ? '<small class="'+p.choice+'">'+KH_CHOICE[p.choice]+'</small>' : '<small>'+esc(clsN(p.cls,p.fac))+'</small>';
    return '<div class="khl-member lrSeat'+cls+'">'+portrait+khLootDie(p,i,decided,fresh)+'<span class="lrWho"><b>'+who+'</b>'+role+'</span>'+(won?'<em>得</em>':'')+'</div>';
  }).join('');
  const kind=r.rolls.find(p=>p.khYield);
  const rerolls=decided ? r.rolls.filter(p=>p.dice.length>1).map(p=>(p.me?'你':esc(p.n))+' '+p.dice.join(' → ')).join('　') : '';
  return (kind?'<div class="khl-yield">'+esc(kind.n)+' 记得这是你的心愿，让给你了</div>':'')+'<div class="khl-roster lrTeam'+(fresh?' go':'')+(r.rolls.length>5?' many':'')+'">'+seats+'</div>'+
    (rerolls?'<div class="khl-hint">同点加掷　'+rerolls+'</div>':'');
}
// 左边那幅画：刚打倒的首领站在副本实景里，身前摆着这一件。
const khLootPlace=boss=>Object.keys(DUNGEON).find(k=>DUNGEON[k].stages?.some(s=>s.boss===boss));
function khLootPic(q,front,glow,cap) {
  const dg=khLootPlace(q.boss);
  return '<figure class="ktPic plPic lrPic pl-'+(dg?'dg-'+dg:KhPlate.side('stage'))+'" style="--glow:'+glow+'">'+
    (MOB[q.boss]?.art?'<span class="lrFoe">'+cvs('data-mob="'+q.boss+'"',150,132)+'</span>':'')+front+'<figcaption>'+esc(cap||(dg?DUNGEON[dg].n:q.title))+'</figcaption></figure>';
}
function khLootHeader(q) {
  const line=G?.big ? khClearLine(G,q.boss) : '';
  const ride=q.index===0&&q.rolls[0]?.mount;
  const amount=q.rolls[0]?.shards;
  const reward=amount?'<span class="ok">晨星碎片 +'+amount+' · 共 '+CH.khShards+' 枚</span>':ride?'<span class="ok">坐骑入藏 · '+esc(KH_MOUNTS[ride].n)+'</span>':'';
  const scales=q.kunGain?'<div class="khl-hint" style="color:#91e1d5">'+(q.kunEcho?'北冥回响达成 · ':'')+
    '巨鲲碎片 +'+(q.kunGain===2?2:1)+'　'+esc(CH.khKunScales||0)+' / '+KH_KUN_COST+
    (CH.khKunScales>=KH_KUN_COST?' · 回城后可在坐骑页兑换':'')+'</div>':'';
  return '<div class="khl-top">'+cvs('data-ui="dice"',23)+'<strong>'+esc(q.title)+'</strong>'+(q.xp?'<span class="ok">经验 +'+q.xp+'</span>':'')+(reward||line||(q.first?'<span class="gold">首次击杀</span>':''))+
    '<span class="gold">'+(q.index<q.rolls.length?'战利品　'+(q.index+1)+' / '+q.rolls.length:'分配完毕')+'</span></div>'+scales+
    (q.orTrial?'<div class="khl-hint ok">'+esc(q.orTrial)+'</div>':'')+
    (q.plan?khEco.get('loot').bossPlan(q):'');
}
function khRollPanel(q,view,fresh) {
  const index=view ?? q.index, r=q.rolls[index], it=khGearView(ITEM[r.id],CH), baseline=r.gear ? {...CH,eq:r.gear} : CH;
  const slot=r.slot||khEquipSlot(baseline,it), old=khGearView(ITEM[r.before??baseline.eq[slot]],baseline);
  const use=khCanNeed(CH,it), type=it.setCls?clsN(it.setCls,CH.fac):it.at?AT_N[it.at]:it.wt?WT_N[it.wt]:'';
  const tryOn=use && ['weapon','head','shoulder','hands','legs','feet','chest','back'].includes(it.slot)?'<span class="lrTry">'+cvs('data-wear="'+it.id+'"',46,52)+'<small>穿上</small></span>':'';
  const prev='<span class="lrOld">'+(view!==undefined?'原来穿':'比身上的')+(old?cvs('data-it="'+old.id+'"',18)+itName(old.id):'　空着')+'</span>';
  const tip=khSetTip(baseline,it),loss=use?khSetLoss(baseline,it):'',swap=view===undefined&&r.won&&!r.claim?khOrangeSwapLine(CH,it,slot,-1):'';
  const plain=!it.legend&&!it.khOrange&&!it.setCls,suit=view===undefined&&use?khSetUp(CH,it.id):0,wait=view===undefined&&use?khSetWait(CH,it):0;
  const [label,mood]=view!==undefined?['掷点时对比','']:!use?[canUse(CH.cls,it)?'等级不足':'职业不符','bad']:!mayEquip(CH,it)?[it.lv+' 级可穿戴','']:hasItem(CH,it.id)?['已拥有同款','bad']:
    suit?[suit===6?'可凑齐 T'+it.setTier+' 六件':'可配成 T'+it.setTier+' '+suit+' 件','good']:isUp(CH,it.id)?['属性提升','good']:wait?['攒套装，还差 '+wait+' 件','']:plain&&old?['不如身上的','bad']:['',''];
  const shade=it.legend&&!khSealed(it)?' khl-gold':it.khRare?' khl-rare':'';
  const quality=it.khRare?'稀有史诗':khOrangeKind(it)||QN[it.q];
  const glow=['#d8d0c0','#8fe08a','#7fb4ff','#d79cff','#ffb45c','#8ff5e6'][it.q]||'#ffe2a0';
  const leaf='<div class="ktLeaf lrLeaf"><div class="lrName"><div><strong class="q'+it.q+'">'+esc(it.n)+(khWished(CH,it.id)?'　<em>心愿</em>':'')+'</strong><small>'+[quality,SLOT_N[slot],type,khDropBindLabel(it,'dungeon')].filter(Boolean).join(' · ')+prev+'</small></div>'+
    (label?'<i class="lrTag '+mood+'">'+label+'</i>':'')+'</div>'+
    '<div class="lrSide"><div>'+(swap?'<div class="khl-hint">'+swap+'</div>':'')+khLootCompare(it,old)+'</div>'+tryOn+'</div>'+
    (tip?'<div class="khl-hint">'+tip+'</div>':'')+(loss?'<div class="khl-loss">'+esc(loss)+'</div>':'')+'</div>';
  const gem='<span class="lrGem'+shade+'">'+cvs('data-it="'+it.id+'"',66)+'</span>';
  const note=view!==undefined?'':!r.decided?it.legend&&use&&!mayEquip(CH,it)?'本职业可以需求。达到 '+it.lv+' 级后即可装备。':'需求优先，贪婪次之。同档掷 1–100 点，最高同点加掷。':
    r.won?(CH.bag.length>=khBagCap(CH)?'背包已满，选择「稍后领取」可在背包中取回。':!mayEquip(CH,it)?'暂时无法穿戴，收下后放入背包。':old?.id===r.id?'身上已有同款，收下后放入背包。':'这件归你了，换不换上自己定。'):'';
  const say=(r.decided&&!r.personal?'<b class="'+(r.won?'won':'')+'">'+khLootOutcome(r)+'</b>':'')+(note?'<span>'+note+'</span>':'');
  return '<div class="khl lrBox'+(fresh?' go':'')+(q.plan||q.kunGain||q.orTrial?' tight':'')+'">'+khLootHeader(q)+'<div class="lrDeck">'+khLootPic(q,gem,glow)+leaf+'</div>'+khLootRoster(r,fresh)+
    '<div class="khl-foot">'+(say||'<span></span>')+'<span class="dim">背包 '+CH.bag.length+' / '+khBagCap(CH)+'</span></div></div>';
}
function khLootOutcome(r) {
  if(r.khStored)return esc(r.rolls[r.win].n)+' 存入备用';
  if(r.khBotAward)return esc(r.rolls[r.win].n)+' 已换上';
  if(r.guildAward)return (r.guildAward.gift?'赠予 ':'')+esc(r.guildAward.n)+' 已换上';
  if(r.claim==='hold')return '已暂存 · 背包待领取';
  if (r.sold) return '已出售　+'+ITEM[r.id].price+' 金币';
  if (r.worn) return '已换上';
  if (r.claim==='bag') return '已放入背包';
  const w=r.rolls[r.win];
  return w ? (w.me?'你':esc(w.n)+' ')+'以'+KH_CHOICE[w.choice]+' '+w.v+' 点获得' : '全队放弃';
}
function khLootRecap(q) {
  const rows=q.rolls.map((r,i)=>{
    const w=!r.personal&&r.rolls[r.win];
    return '<button class="khl-log'+(r.won?' mine':'')+'" data-review="'+i+'">'+cvs('data-it="'+r.id+'"',34)+'<span class="lrGot">'+itName(r.id)+'<small>'+[SLOT_N[ITEM[r.id].slot],'装等 '+ITEM[r.id].il,khDropBindLabel(ITEM[r.id],'dungeon')].filter(Boolean).join(' · ')+'</small></span>'+
      '<span class="lrTo '+(r.won?'ok':'dim')+'">'+khLootOutcome(r)+'</span>'+
      (w?cvs('data-khl="'+r.win+'"'+(w.me?' data-khl-me="1"':''),32,30)+khLootDie(w,0,true):'')+(r.personal?'':'<span class="lrMore">点数 ›</span>')+'</button>'+
      (ITEM[r.orGift]?'<div class="khl-log mine">'+cvs('data-it="'+r.orGift+'"',34)+'<span class="lrGot">'+itName(r.orGift)+'<small>'+khDropBindLabel(ITEM[r.orGift],'reward')+'</small></span><span class="lrTo ok">'+khOrangeKind(ITEM[r.orGift])+'，一起到手</span></div>':'');
  }).join('');
  const kept=q.rolls.filter(r=>r.won&&!r.sold&&r.claim!=='hold'&&r.claim!=='guild');
  const ride=q.rolls[0]?.mount,m=KH_MOUNTS[ride];
  const steed=m?'<div class="khPrize">'+cvs('data-khlride="'+ride+'"',72,49)+'<div><strong class="q'+m.q+'">'+esc(m.n)+'</strong>　<span class="gold">个人坐骑</span><br>已收入坐骑图鉴，无需掷点。</div></div>':'';
  const wing=q.rolls[0]?.teamMount;
  const team=wing?'<button class="khl-log" data-wing>'+cvs('data-khlride="emberwing"',52,34)+'<strong class="q4">烬翼幼龙</strong><span>'+khLootOutcome(wing)+'</span><span class="dim">查看点数 ›</span></button>':'';
  return '<div class="khl lrBox">'+khLootHeader(q)+team+steed+khDropCard(kept,q.before||{})+'<div class="ktLeaf lrList">'+rows+'</div>'+
    (q.rolls.some(r=>!r.personal&&!canUse(CH.cls,ITEM[r.id])&&r.rolls.find(x=>x.me)?.choice==='greed')?'<div class="khl-hint">职业不符的已自动贪婪。</div>':'')+
    (q.last?'<div class="khl-hint">通关奖励　+40 金币</div>':'')+'</div>';
}
// 只保留本趟的战报，避免把整份队员快照或已发放物品再次写入存档。
function khFiveReceipts(five,q){
  const log=five.receipts || (five.receipts=[]);
  const rows=q.rolls.map(r=>{
    const me=r.rolls.find(x=>x.me),winner=r.rolls[r.win];
    return {id:r.id,choice:me.choice,points:me.v,who:winner.n,winChoice:winner.choice,winPoints:winner.v,claim:r.claim};
  });
  const mount=q.rolls[0]?.mount;
  const plan=q.plan&&khEco.get('loot').planLabel(khEco.get('plans').catalog[q.plan]);
  log.push({title:q.title,rows,mount,plan});
  if(!q.last){
    const held=rows.filter(r=>r.claim==='hold').length;
    feed('自动掷点 · 入包 '+rows.filter(r=>r.claim==='bag').length+' 件'+(held?' · 待领取 '+held+' 件':''),'#ffda97');
    if(mount)feed('获得坐骑 · '+KH_MOUNTS[mount].n,'#ffda97');
    if(plan)feed('获得图纸 · '+plan,'#ffda97');
  }
}
function khFiveLootSummary(five){
  if(!five?.receipts?.length)return '';
  let bag=0,held=0;
  const rows=five.receipts.map(q=>{
    const lines=q.rows.map(r=>{
      if(r.claim==='bag')bag++;
      if(r.claim==='hold')held++;
      const out=r.claim==='hold'?'背包待领取':r.claim==='bag'?'已入包':
        esc(r.who)+' '+KH_CHOICE[r.winChoice]+' '+r.winPoints+' 点获得';
      return '<div class="pbRoll">'+cvs('data-it="'+r.id+'"',22)+'<span>'+itName(r.id)+'<br><small>'+khDropBindLabel(ITEM[r.id],'dungeon')+'</small></span><span>'+KH_CHOICE[r.choice]+' '+r.points+' 点</span><span>'+out+'</span></div>';
    });
    if(q.mount)lines.push('<div class="gold">坐骑入藏 · '+esc(KH_MOUNTS[q.mount].n)+'</div>');
    if(q.plan)lines.push('<div class="ok">已收取 · '+esc(q.plan)+' ×1</div>');
    return '<section><b>'+esc(q.title)+'</b>'+lines.join('')+'</section>';
  });
  return '<details class="pbRolls"><summary>自动掷点 · 入包 '+bag+' 件'+
    (held?' · 待领取 '+held+' 件':'')+'　查看明细</summary>'+rows.join('')+'</details>';
}
function khRunLoot(done,boss) {
  const q=CH.khLoot?.[0];
  if (!q) { done(); return [] }
  khEco.get('loot')?.unlink(G,q);
  PAUSED=true;
  let auto=!!(boss && q.boss===boss && G?.kind==='dungeon' && G.five?.loot===q &&
    G.auto && !G.raid && !q.rolls.some(r=>r.teamMount));
  let box, page=0,skipWeak=false,halt=null,thrown=null;
  // 每次重画使旧回调失效，连点或已移除的按钮不能再次结算。
  function panel(html,buttons) {
    if(!box){box=$('#s-pop .pop');box.classList.add('khLootBox')}
    const stamp=++page, active=()=>stamp===page && CH?.khLoot?.[0]===q;
    popup('',html,buttons.map(b=>({...b,fn:()=>{if (!b.disabled && active()) b.fn()}})));
    const el=$('#pbody');el.scrollTop=0;
    for (const cv of el.querySelectorAll('canvas[data-khl]')) {
      const u=q.looks?.[+cv.dataset.khl];
      // 老存档的队伍快照没有性别。按掷点席位认出玩家，仍使用当时的装备。
      if (u) paintLook(cv,heroLook(cv.dataset.khlMe?{...CH,eq:u.eq}:u),true);
    }
    for(const cv of el.querySelectorAll('canvas[data-khlride]')){
      khMountPortrait(cv.getContext('2d'),cv.dataset.khlride,cv.width/2,cv.height/2,cv.width*.85,0);
    }
    const nodes=$('#pbtns').querySelectorAll('button');
    buttons.forEach((b,i)=>{if (nodes[i] && b.disabled) nodes[i].disabled=true});
    return fn=>()=>{if (active()) fn()};
  }
  // 没有写入前不开放下一步。重试只写入已产生的点数和奖励，不再投骰、发奖或移动游标。
  function retry(fn){
    khLootUnsaved.add(q);
    panel('<div class="note" id="khPendingLoot">战利品尚未保存。当前结果仍在本页，请留在这里，腾出存储空间后重试。</div>',
      [{t:'重试保存',big:true,fn}]);
  }
  function commit(next){
    if(!saveGame()){retry(()=>commit(next));return}
    khLootUnsaved.delete(q);
    next();
  }
  function settle(r,reveal){
    const winner=r.rolls[r.win];
    delete r.khGuildPending;
    if(!r.won&&khGuildGrant(CH,q,r,winner,false)){
      khLootUnsaved.delete(q);reveal();return;
    }
    // 队友分装写入失败会撤回装备。若切后台时自动保存了点数，重进时仍需补完这一笔。
    if(!r.won&&!r.claim&&!r.guildAward&&!r.khBotAward&&khRollUpgrade(CH,q,r,winner)){
      r.khGuildPending=true;
      retry(()=>settle(r,reveal));return;
    }
    commit(reveal);
  }
  function finish() {
    const wing=q.rolls[0]?.teamMount;
    if (CH.khLoot?.[0]!==q||q.index<q.rolls.length || wing&&!wing.decided) return;
    const queue=CH.khLoot;
    queue.shift();if(!queue.length)delete CH.khLoot;
    // 在原箱出队时一并交付个人图纸。交易失败时草稿作废，队列复原且不重新生成。
    const ok=q.plan?khEco.tx(CH,d=>khEco.get('loot').validBossPlan(q)&&khEco.get('plans').change(d,q.plan,1)):saveGame();
    if(!ok){
      queue.unshift(q);CH.khLoot=queue;
      retry(finish);return;
    }
    page++;khLootUnsaved.delete(q);box?.classList.remove('khLootBox');
    // 这一趟到手的装备，结算窗摆图标用，不进存档。
    if(G?.kind==='dungeon')G.khGains=[...(G.khGains||[]),...q.rolls.filter(r=>r.won&&!r.sold&&r.claim!=='guild').map(r=>r.id)];
    if(G?.five?.loot===q){
      delete G.five.loot;
      if(auto)khFiveReceipts(G.five,q);
    }
    // 别的首领还躺在地上等着摸，不跟着这一箱一起弹。
    if (CH.khLoot?.length&&!khEco.get('corpse').holds(G,CH.khLoot[0])) {khRunLoot(done);return}
    if (G) syncHero(); else PAUSED=false;
    done();
  }
  function wingPanel(r,fresh){
    const owned=khMountOwned(CH,r.id),m=KH_MOUNTS[r.id];
    const pic=khLootPic(q,'<span class="lrGem ride khl-gold">'+cvs('data-khlride="'+r.id+'"',128,88)+'</span>','#ffb45c');
    const action=r.decided?[{t:'返回分配结果',fn:recap}]:['need','pass'].map(choice=>({
      t:KH_CHOICE[choice],big:choice==='need'&&!owned,disabled:choice==='need'&&owned,
      fn:()=>{
        if(!khAwardWing(CH,r,choice))return;
        commit(()=>{sfx('dice');recap()});
      }
    }));
    const tip=r.decided?khLootOutcome(r):owned?'你已经拥有这只坐骑，请将机会留给队友。':'全团掷点，最高者获得烬翼幼龙。坐骑不占背包格。';
    panel('<div class="khl lrBox'+(fresh?' go':'')+'"><div class="lrDeck">'+pic+'<div class="ktLeaf lrLeaf"><div class="lrName"><div><strong class="q4">'+m.n+'</strong><small>全团坐骑 · 仅一只</small></div></div><p>'+m.d+'</p><p class="gold">'+tip+'</p></div></div>'+khLootRoster(r,fresh)+'</div>',action);
  }
  function recap() {
    const guard=panel(khLootRecap(q),[{t:'继续',big:1,fn:finish}]);
    const wing=$('#pbody [data-wing]');if(wing)wing.onclick=guard(()=>wingPanel(q.rolls[0].teamMount));
    for (const b of $('#pbody').querySelectorAll('[data-review]')) b.onclick=guard(()=>panel(khRollPanel(q,+b.dataset.review),[{t:'返回分配结果',fn:recap}]));
  }
  function manage() {
    const rows=CH.bag.map((id,i)=>'<div class="khl-sell">'+cvs('data-it="'+id+'"',31)+'<div>'+itName(id)+'<br><small class="dim">装等 '+ITEM[id].il+' · '+khGearBindFor(CH,khGearTrade.bagAt(CH,i))+'</small></div>'+(khSealed(id)?'<span class="dim">封存中</span>':khIsOrange(id)?'<button class="btn" disabled>橙装不能卖</button>':khFitProtected(CH,id)&&!khFitSpares(CH,id)?'<span class="gold">已存入换装方案</span>':'<button class="btn" data-sell="'+i+'">出售　'+ITEM[id].price+' 金</button>')+'</div>').join('');
    const guard=panel('<div class="khl">'+rows+'</div>',[{t:'返回战利品',fn:draw}]);
    for (const b of $('#pbody').querySelectorAll('[data-sell]')) b.onclick=guard(()=>{
      const idx=+b.dataset.sell, id=CH.bag[idx];
      confirmSale(id,()=>{ if (CH.bag[idx]===id) sellAt(CH,idx,true); commit(draw) },()=>manage(),khGearTrade.bagAt(CH,idx));
    });
  }
  function confirmSale(id,fn,cancel,piece) {
    const it=ITEM[id];
    panel('<div class="khl"><div class="khl-itemhead">'+cvs('data-it="'+id+'"',52)+'<div>'+(piece?khGearInfo(CH,it,{piece,preview:true}):itDesc(it)+khDropBindLabel(it,'dungeon'))+'</div></div><div class="note">确认出售 '+itName(id)+'，获得 '+it.price+' 金币？</div></div>',
      [{t:'返回',fn:cancel},{t:'确认出售',big:1,fn}]);
  }
  function draw() {
    const r=q.rolls[q.index];if (!r) {
      const wing=q.rolls[0]?.teamMount;
      if(auto)finish();
      else if(wing&&!wing.decided)wingPanel(wing);else recap();
      return;
    }
    // 05 旧版未分完的奖励在队列外层记录首领，恢复来源且保留旧点数。
    r.boss ||= q.boss; r.kills ??= CH.dg[q.boss];
    if(r.decided&&r.khGuildPending){settle(r,draw);return}
    khRecheckNeeds(CH,q,r);
    const it=ITEM[r.id], use=khCanNeed(CH,it), slot=khEquipSlot(CH,it), old=CH.eq[slot], full=CH.bag.length>=khBagCap(CH);
    const loss=old&&use&&old!==r.id?khSetLoss(CH,it):'', caution=loss||(ITEM[old]?.legend&&!khSealed(old)?'原传说装备的特效将失效。':'')||khOrangeCaution(CH,it);
    // 同类橙装已经穿着一件时，看哪件对得上主修，不比属性
    const same=it.khOrange&&khOrangeWorn(CH,it.khOrange.common);
    const gain=use&&!caution&&(same?khOrangeFits(CH,it):khSingleUp(CH,it.id));
    // 会跟着整套换上的、正在攒的新套装，掷点时也先推荐需求
    const want=gain||use&&!same&&!hasItem(CH,it.id)&&(isUp(CH,it.id)||khSetWait(CH,it)>0);
    if(!r.announced&&(it.legend&&!khSealed(it)||it.khOrange||r.mount)){
      r.announced=true;khChime('relic',it.q);
    }
    // 两种模式共用投骰、同点加掷、公会分装与存盘。自动领取后与下一次决定或出队一起保存。
    // 职业不符的自动贪婪，赢了收进背包，不停在结果页，最后的分配结果里都看得到。没办成就停下来问
    const quiet=!auto&&halt!==r&&khMayGreed(CH,r);
    const btn=[], next=()=>{ q.index++;if(auto||quiet)draw();else commit(draw) };
    if (!r.decided) {
      const choose=choice=>{
        if (!khDecideRoll(CH,r,choice)){
          if(auto||quiet){auto=false;halt=r;draw()}
          return;
        }
        q.before ||= {...CH.eq}; r.gear={...CH.eq}; r.before=old||''; r.slot=slot;
        settle(r,()=>{
          if(G)socialLoot([r],q.boss);
          if(!auto&&!quiet){sfx('dice');thrown=r}
          draw();
        });
      };
      if(auto)return choose(use?'need':'greed');
      if(quiet)return choose('greed');
      if(skipWeak&&khMayPass(CH,r))return choose('pass');
      for (const choice of ['need','greed','pass']) btn.push({
        t:KH_CHOICE[choice], big:choice===(want?'need':khOtherSuit(CH,r.id)?'pass':'greed'), disabled:choice==='need' && !use,
        fn:()=>choose(choice)
      });
    } else if (r.won && !r.claim) {
      const take=how=>{
        if (!khClaimRoll(CH,r,how,how==='sell')) {auto=false;halt=r;draw();return}
        if (auto&&r.orGift) feed(khOrangeGot(CH,r.orGift),'#ffae4a');      // 全自动不出分配结果页，在这里说
        if (how!=='sell'&&how!=='hold') khChime(r.firstEpic||it.legend&&!khSealed(it)?'relic':'gear',it.q);
        next();
      };
      if(auto||quiet)return take(full?'hold':'bag');
      const canWear=!khGearLocked(CH) && old!==r.id && (khOrangeClash(CH,it,slot)?!!khOrangePlan(CH,r.id,slot,-1):khCanSlot(CH,it,slot) && (!full || !old));
      const wear={t:'换上',big:gain,fn:()=>caution?panel('<div class="note">'+(old?'换下 '+itName(old)+'，':'')+'穿上 '+itName(r.id)+'。<br><span class="bad">'+caution+'</span></div>',[{t:'取消',fn:draw},{t:'确认更换',big:true,fn:()=>take('wear')}]):take('wear')};
      if(canWear&&gain)btn.push(wear);
      if (!full) btn.push({t:'收下',big:!btn.length,fn:()=>take('bag')});
      else {
        btn.push({t:'稍后领取',big:!btn.length,fn:()=>take('hold')});
        btn.push({t:'整理背包',fn:()=>manage()});
        if(!khSealed(it))btn.push(it.khOrange?{t:'橙装不能卖',disabled:true}:{t:'出售掉落',fn:()=>confirmSale(r.id,()=>take('sell'),draw)});
      }
      if(canWear&&!gain)btn.push(wear);
      if(CH.guild&&!khSealed(it)&&khGuildChoices(CH,r).length)btn.push({t:'赠予会员',fn:()=>khGuildGivePanel(q,r,panel,draw,next)});
    } else if(auto||quiet||r.rolls.find(x=>x.me)?.choice==='pass')return next();      // 自己放弃的不用再看谁拿了，最后一起列
    else btn.push({t:q.index+1<q.rolls.length?'下一件':q.rolls[0]?.teamMount?'坐骑掷点':'分配结果',big:true,fn:next});
    const n=skipWeak?0:q.rolls.slice(q.index).filter(x=>khMayPass(CH,x)&&!khMayGreed(CH,x)).length;
    // 剩下用不上的一下放弃，别的职业的套装也算。自己职业的套装、心愿、稀有装备和橙装还是逐件问
    if(n>1)btn.push({t:'放弃用不上的 ×'+n,fn:()=>{skipWeak=true;draw()}});
    const fresh=thrown===r;thrown=null;
    panel(rollHtml(q,fresh),btn);
  }
  if(khLootUnsaved.has(q))commit(draw);else draw();
  return q.rolls;
}


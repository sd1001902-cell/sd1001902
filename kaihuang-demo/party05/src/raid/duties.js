/* 按模拟时钟判断，暂停、切出、阵亡、被吞和失控都不占用操作窗口。 */
function khRaidActive(G) {
  const D = G.khDuty;
  D.last = G.t;
  if (D.warned) { D.warned = 0; if (G.khNotice && G.khNotice.task === 'idle') G.khNotice = null }
}
// 封场主身持有唯一时钟。三祝换目标、决斗、转阶段和控制都不会重开计时。
function khHeroRageTick(g) {
  const d=g.khDuty, r=d?.rage;
  if(!r||r.expired||g.state!=='play')return;
  const b=g.byId[d.id];
  if (!b?.alive || !b.combat || b.reset || g.seal?.b!==b.id) return;
  // 强制乘骑追逐时本体不可攻击。只暂停不可输出的这段游戏时钟，切目标或倒地不会重置。
  if(!r.active&&b.mob==='nt_rider'&&g.rideQuest?.phase==='run'){
    if(r.holdAt==null)r.holdAt=g.t;
    return
  }
  if(r.holdAt!=null){r.held+=g.t-r.holdAt;delete r.holdAt}
  const left=r.start+r.limit+(r.held||0)-g.t;
  if (left>1e-7) {
    if (r.warn && left<=r.warn+1e-7) {
      const seconds=left<=10+1e-7?10:30;
      r.warn=seconds===30?10:0;
      ev(g,{k:'khRageWarn',u:b.id,left:seconds});
    }
    return;
  }
  if (!r.active) {
    r.active=true;
    for (const u of b.m7c ? m7Council(g,b) : [b]) {
      if (!u?.alive || u.enr) continue;
      u.enr=1;
      u.dmgK*=2.5;
      // 斩将结束会还原决斗前的伤害值。
      if (g.m7?.duel?.s===u.id) g.m7.duel.dk0*=2.5;
    }
    ev(g,{k:'enrage',u:b.id});
  }
  if (left+KH_HEROIC.grace>1e-7) return;
  r.expired=true;
  ev(g,{k:'khHeroTimeout',u:b.id});
  for (const p of g.party) if (p.alive) kill(g,p,b);
}
// 交接的金圈与强制站位优先。仅检查当前首领的战斗对象，重整后不留旧的预警。
function khRelayBlock(g){
  if(!g.heroic||!g.raid||g.ks)return false;
  if(g.dgId==='tianqing')return !!g.bp?.landPlan?.sky?.job;
  if(g.dgId!=='night')return false;
  const n=g.night,c=n?.court,d=n?.drake;
  return !!(c?.trial||c?.event||c?.echo||c?.support||n?.split||d?.relay||d?.grip||d?.fires?.length||n?.cast?.light)
}
// 每轮首领战共用一个落雷计时。红圈锁定脚下位置，不跟随角色或跨阶段追击。
function khHeroBolt(g,d,p) {
  if (!d.bolt && g.t<d.nextBolt) return;
  const b=g.boss, r=g.r3, y=g.yd, m=g.m7, n=g.night, cfg=KH_HEROIC.bolt;
  // 必须站定或分摊的机制优先，已经预警但尚未炸开的落雷也让路。
  const forced=khYdOrderBlock(g)||khRelayBlock(g)||r.gather || r.splits.length || r.inhale || r.swal || y.sludge || y.shel || y.twin || y.flap ||
    m && (m.duel || m.fog || m.ram || m.sink || m.teth.length) ||
    n && (n.cast || n.tr?.list?.length || n.type==='nt_dragon' && n.stage>=3 || n.breath);
  if (d.bolt) {
    const i=g.zones.indexOf(d.bolt);
    if (i<0) d.bolt=null;
    else if (forced || p.kb || p.stun>0) {
      g.zones.splice(i,1);
      d.bolt=null;
      d.nextBolt=g.t+4;
    }
    return;
  }
  if (forced || !b?.alive || !b.combat || b.reset || b.fly || b.bc || d.warned || d.wave ||
      !p.alive || p.swal>0 || p.stun>0 || p.kb || p.dash || r3Busy(g) || ydBusy(g) ||
      m && m7Big(m) || n && n.next>g.t && n.next-g.t<=cfg.warning) return;
  // 坦克生命较高，避免其脚下的红圈对脆弱队友造成过量伤害。
  const hp=g.party.reduce((v,u)=>u.alive?Math.min(v,u.hpMax):v,p.hpMax);
  d.bolt=addZone(g,{kind:'circle',s:b.id,n:'英雄落雷',x:p.x,y:p.y,r:cfg.radius,t:cfg.warning,dmg:hp*cfg.pct});
  d.nextBolt=g.t+cfg.interval;
  khCall(g,'heroBolt','英雄落雷，'+cfg.warning+' 秒内走出脚下红圈');
}
function khDutyTick(G) {
  const D = G.khDuty, P = G.player;
  if(D.wave){khAftershockTick(G,D); if(G.state!=='play')return}
  // 幽都狱此前狂暴只提高招式伤害，残局可能只剩治疗无限自保。天倾墟有独立的狂暴脉冲。
  if (!G.heroic && (G.map===RAID_MAP.youdu||G.ydRaid) && G.boss?.enr && G.boss.id===D.id && G.boss.alive && G.boss.combat && !G.boss.reset) {
    const b=G.boss, beat=Math.floor((G.t-b.combatT-b.def.enrage)/2);
    if (beat>(D.rageBeat||0)) {
      D.rageBeat=beat;
      const pct=Math.min(.8,.08+.06*(beat-1));
      ev(G,{k:'ydRage',u:b.id,pct:Math.round(pct*100)});
      for (const p of G.party) if (p.alive && !(p.swal>0)) {
        raidHit(G,b,p,pct,'狂暴');
        if (G.state!=='play') return;
      }
    }
  }
  if (!P.alive) khRaidActive(G);
  else if (P.swal > 0 || P.stun > 0 || P.kb || (P.cast && !P.cast.khBasic) || P.dash) D.last += TICK;
  if (G.t - D.last >= 18) {
    G.khRetreat = 1; G.state = 'wipe'; ev(G, { k: 'wipe', retreat: 1 });
    return;
  }
  if (!D.warned && G.t - D.last >= 10) {
    D.warned = 1; khCall(G, 'idle', '再过8秒全队撤退，移动或放技能继续');
  }
  if (G.t < D.poll) return;
  D.poll = G.t + .12;
  if (G.heroic) khHeroBolt(G,D,P);
  if (!P.alive) { D.ball = D.dispel = D.taunt = D.mud = D.brood = 0; return }
  if (D.dispel) {
    const q = G.byId[D.dispel];
    if (!q || !q.alive || !hasBuff(q, 'dot')) D.dispel = 0;
    else if (G.t >= D.dispelEnd) { D.dispel = 0; khCall(G, 'purify', '疫潮还没解，趁扩散前补上', -1) }
  }
  if (D.taunt) {
    const B = G.byId[D.id];
    if (B && B.target === P.id) { D.taunt = 0; khCall(G, 'taunt', '已接稳首领，背对人群', 1) }
    else if (!G.r3.tauntMe || !B || B.fly || P.swal > 0) D.taunt = 0;
    else if (G.t >= D.taunt) { D.taunt = 0; khCall(G, 'taunt', '换坦慢了，靠近首领立即嘲讽', -1) }
  }
  if (D.mud && G.t >= D.mud) { D.mud = 0; khCall(G, 'mud', '鼍还在泥里回血，再往外拉', -1) }
  if (D.ball && !khBallMine(G)) {
    if (G.t >= D.ball) khCall(G, 'ball', '破甲慢了，队友来帮忙，弩车还能用', -1);
    D.ball = 0;
  }
  if (D.brood && G.t >= D.brood) {
    D.brood = 0;
    if (G.units.some(e => e.alive && e.mob === 't_tuozi')) khCall(G, 'brood', '没及时转火，先拦小鼍', -1);
  }
}
// 分给玩家解的疫潮：牧师用净化，主修圣疗的圣骑士用圣疗
function khCureSay(G, P) {
  const who = G.khDuty.dispel === P.id ? '自己' : G.byId[G.khDuty.dispel].name;
  return P.sk.includes('p_purify') ? '净化' + who : '给' + who + '放圣疗';
}
/* 只在出手、点名和机制结算时触发。伤害和治疗的高频事件不进此处。 */
function khDutyEvent(G, o) {
  const D = G.khDuty, P = G.player;
  khReviewEvent(G,o);
  if (!P.alive) return;
  const tk = D.role === 'tank', heal = D.role === 'heal', dps = D.role === 'dps';
  switch (o.k) {
    case 'tauntMe': {
      if (!tk || D.taunt || (G.m7 && G.m7.duel) || (o.why === 'loose' && G.tank !== P && G.tank && G.tank.alive)) break;
      const sk = P.sk.find(id => id === 'w_taunt' || id === 'pl_taunt');
      if (!sk) { khCall(G, 'taunt', '首领换目标了，靠近抢回仇恨'); break }
      // 首领已经在打输出或治疗，队友副坦只等两秒，再加反应正好三秒内接住。换坦照旧多等。
      const hit = G.byId[G.byId[D.id]?.target], loose = hit?.alive && !isTank(G, hit);
      D.taunt = G.t + (loose ? 2 : Math.max(5, (P.cds[sk] || 0) + 2));
      khCall(G, 'taunt', (o.why === 'swap' ? (o.relay?o.relay+'换坦':G.night?.drake?'碎甲换坦':'碎骨换坦') : o.why === 'swal' ? '队友被吞' : '首领转头了') + '，用「' + SK[sk].n + '」接住');
      break;
    }
    case 'plague': {
      if (heal && (P.sk.includes('p_purify') || khLightCures(P)) && o.ids.length) {
        D.dispel = o.ids.includes(P.id) ? P.id : o.ids[0]; D.dispelEnd = G.t + (D.mob === 't_taotie' ? 8.5 : 6.5);
        if (D.mob !== 't_taotie') khCall(G, 'purify', khCureSay(G, P) + '，解完躲疫云');
      } else if (D.mob !== 't_taotie' && o.ids.includes(P.id)) khCall(G, 'plague', '你中了疫潮，先离队，解掉后躲疫云');
      break;
    }
    case 'plagueBurst':
      if (D.dispel === o.t) D.dispel = 0;
      if (o.t === P.id && !heal) khCall(G, 'cloud', '疫云在脚下，立刻走出去');
      break;
    case 'spread3': {
      const S = G.r3.spread; if (!S || P.swal > 0) break;
      addZone(G, { kind: 'circle', x: P.x, y: P.y, r: 58, t: S.t, dmg: P.hpMax * .20, s: o.u, n: '凶顽余震', kh: 'spread' });
      khCall(G, 'spread', '凶顽，离开脚下红圈，别和队友重叠');
      break;
    }
    case 'ydMudIn': if (tk && G.tank === P) { D.mud = G.t + 6; khCall(G, 'mud', '泥潭会回血，把鼍拉出泥潭') } break;
    case 'ydMudOut': if (D.mud) { D.mud = 0; khCall(G, 'mud', '已将鼍拉出泥潭', 1) } break;
    case 'ydBrood':
      if (dps) { D.brood = G.t + 5.5; khCall(G, 'brood', '转火小鼍，先打快爬到的那只') }
      else if (heal) khCall(G, 'drum', D.mob==='t_tuo'&&G.heroic?'回巢鼓响，预备群疗':'鼍鼓连震三次，准备群疗');
      break;
    case 'ydSludge':
      if (!tk) khCall(G, 'sludge', D.mob === 't_taotie' ? '先分摊喷泥，再散开解疫潮' : o.t === P.id ? '喷泥点你，靠向大队后站稳' : '喷泥，全队站进直线分摊');
      break;
    case 'ydSludgeBoom':
      if (!tk && !o.me) khCall(G, 'sludge', '喷泥漏分摊，要站进直线', -1);
      else if (!tk && o.n >= o.need) khCall(G, 'sludge', '喷泥分摊到位', 1);
      if (D.dispel) khCall(G, 'purify', '现在' + khCureSay(G, P) + '，解完躲疫云');
      else if (D.mob === 't_taotie' && hasBuff(P, 'dot')) khCall(G, 'plague', '疫潮点你，立刻散开躲疫云');
      break;
    case 'split3':
      if (!tk) { D.split = o.ids.includes(P.id) ? P.id : o.ids[1]; khCall(G, 'split', D.split === P.id ? '噬义点你，和另一个圈分开' : '到' + G.byId[D.split].name + '的圈里分摊') }
      break;
    case 'splitBoom':
      if (D.split === o.u) {
        D.split = 0;
        if (len2(P.x - o.x, P.y - o.y) > o.r) khCall(G, 'split', '噬义要分两组，每圈至少四人', -1);
        else if (o.n >= o.need) khCall(G, 'split', '噬义分摊到位', 1);
      }
      break;
    case 'fly': if (dps) khCall(G, 'fly', '穷奇上墙，改打小怪'); break;
    case 'ydTwin': if (tk) khCall(G, 'twin', '双首齐啄，和另一名坦克重叠'); break;
    case 'ydTwinHit':
      if (tk && o.t !== P.id && o.tk < 2 && len2(P.x - o.x, P.y - o.y) > o.r + P.r) khCall(G, 'twin', '漏接双首齐啄，下次靠近另一个坦克', -1);
      break;
    case 'ydShelter': {
      const S = G.yd.shel, f = S.fs.reduce((a, b) => dist(P, a) < dist(P, b) ? a : b);
      khCall(G, 'shelter', '焚风，去' + khDir(P, f) + '侧羽圈，最多四人，漏人伤全团'); break;
    }
    case 'ydShelterBoom': khCall(G, 'shelter', o.me ? '已躲过焚风' : '没躲过焚风，羽圈最多四人', o.me ? 1 : -1); break;
    case 'eat': if (heal) { D.heart = o.t; D.mended = 0; khCall(G, 'heart', '噬心，全力治疗' + G.byId[o.t].name + '破盾') } break;
    case 'eatEnd':
      if (D.heart === o.t) {
        D.heart = 0;
        if (o.left) khCall(G, 'heart', '噬心还剩' + o.left + '%，快补坦血', -1);
        else if (D.mended) khCall(G, 'heart', '噬心已破，补全团血量', 1);
      }
      break;
    case 'gather': if (!tk) khCall(G, 'gather', o.t === P.id ? '坍缩点你，到人群中站稳' : '进' + G.byId[o.t].name + '的圈，全队分摊'); break;
    case 'gatherBoom': if (!tk && len2(P.x - o.x, P.y - o.y) > o.r) khCall(G, 'gather', '坍缩没进圈，分摊少一人', -1); break;
    case 'dance': D.dance = 1; khCall(G, 'dance', '乱舞，跟安全区转，连中三拍伤全团'); break;
    case 'danceHit': if (o.t === P.id && D.dance) { D.dance = 0; khCall(G, 'dance', '踩到乱舞，跟紧下一块安全区', -1) } break;
    case 'ydGaze': D.gaze = 1; khCall(G, 'gaze', '四目快背身，看着它会重伤晕住'); break;
    case 'ydGazeHit': if (o.t === P.id) { D.gaze = 0; khCall(G, 'gaze', '被四目定住，下次提前背身', -1) } break;
    case 'ydGazeEnd': if (D.gaze) { D.gaze = 0; khCall(G, 'gaze', '躲过四目，可以回头了', 1) } break;
    case 'ydScreamHit': if (o.t === P.id) khCall(G, 'scream', '自号打断了你，读完前要停手', -1); break;
    case 'ydSprings': if (P.thirst >= 2) khCall(G, 'spring', '焦渴已叠' + P.thirst + '层，快踩泉，每十层伤全团'); break;
    case 'inhale': D.inhale = 1; khCall(G, 'inhale', '饕餮吸气，持续往外跑'); break;
    case 'inhaleHit': if (o.t === P.id && D.inhale) { D.inhale = 0; khCall(G, 'inhale', '被吸进嘴边，继续往外跑', -1) } break;
    case 'm7gore': if (o.boss) khCall(G, 'gore', o.c === P.id ? o.n + '由你接，跑到离它最远处' : o.n + '，别站最远，侧身让开路线'); break;
    case 'm7hit':
      if (o.t !== P.id) break;
      if (o.w === 'gore' || o.w === 'gorePath') khCall(G, 'gore', o.w === 'gore' ? '站得太远，被冲撞点中' : '挡在了冲撞路上', -1);
      if (o.w === 'sea') khCall(G, 'sea', '脚下塌陷，及时撤回岸上', -1);
      break;
    case 'm7lanes': if (o.boss) { D.lanes = 1; khCall(G, 'lanes', o.n + '瞄准脚下，向侧面躲开') } break;
    case 'm7teth': {
      const i = o.ids.indexOf(P.id); if (!o.boss || i < 0) break;
      const pal = G.byId[o.ids[i ^ 1]]; if (!pal) break;
      khCall(G, 'tether', o.mode === 'near' ? '金线，主动靠近' + pal.name : '青线，远离' + pal.name);
      break;
    }
    case 'm7tethOk': case 'm7tethHit':
      if (o.a === P.id || o.b === P.id) khCall(G, 'tether', o.k === 'm7tethOk' ? '连线已解' : o.mode === 'near' ? '金线没靠拢' : '青线没分开', o.k === 'm7tethOk' ? 1 : -1);
      break;
    case 'm7cut': {
      const M = G.m7, S = M.stumps[M.stumps.length - 1];
      if (!dps || !S || S.kind !== 'neck' || M.stumps.some(s => s.khMine)) break;
      S.khMine = true; S.by = P.id;
      khCall(G, 'neck', '去' + khDir(P, S) + '侧断颈，站满' + S.need + '秒');
      break;
    }
    case 'm7sealOk': if (o.mine) khCall(G, 'neck', '封住断颈，转火下一颗蛇首', 1); break;
    case 'm7regrow': if (o.mine) khCall(G, 'neck', '没封住断颈，优先清蛇首', -1); break;
    case 'm7pyre': if (tk && G.tank === P) { D.core = 1; khCall(G, 'core', '绕到熔核后方，让炎吐扫过熔核') } break;
    case 'm7coreOk': if (D.core && !G.m7.cores.length) { D.core = 0; khCall(G, 'core', '炎吐已清掉熔核', 1) } break;
    case 'm7coreBoom': if (D.core) { D.core = 0; khCall(G, 'core', '熔核炸了，下次把炎吐引过去', -1) } break;
    case 'm7kindle':
      if (o.boss && heal) { D.kindle = o.ids[0]; D.saved = 0; khCall(G, 'kindle', '焚心，先把' + G.byId[D.kindle].name + '抬到八成血') }
      else if (o.ids.includes(P.id)) khCall(G, 'kindle', '焚心点你，分散并留在治疗范围内');
      break;
    case 'm7kindleOff': case 'm7kindleBoom':
      if (o.t === D.kindle) {
        D.kindle = 0;
        if (o.k === 'm7kindleBoom') khCall(G, 'kindle', '焚心炸了，快救点名队友', -1);
        else if (D.saved) khCall(G, 'kindle', '焚心已解，继续救其他人', 1);
      }
      break;
    case 'm7armor':
      if (dps && !(G.m7.duel && G.m7.duel.id === P.id)) { D.ball = G.t + 10 + 1e-6; khCall(G, 'ball', '弩车等你 · 十秒内站满 2.5 秒，这十秒队友不上') }
      break;
    case 'm7duel':
      if (o.t === P.id) { D.ball = 0; khCall(G, 'duel', '斩将点你，留在圈内自保') }
      else if (heal) khCall(G, 'duel', '斩将，保住' + G.byId[o.t].name);
      break;
    case 'm7ballista': if (D.ball) { D.ball = 0; khCall(G, 'ball', '铁甲已破，集中爆发', 1) } break;
    case 'm7fog': D.fog = 1; khCall(G, 'fog', '六秒内进亮圈，跟紧指南车'); break;
    case 'm7fogEnd': if (D.fog) { D.fog = 0; khCall(G, 'fog', '雾散了，已跟上指南车', 1) } break;
    case 'm7ram':
      D.ram = o.c === P.id;
      if (D.ram) khCall(G, 'ram', '触柱由你接，去' + khDir(P, o) + '侧柱前金圈');
      else if (heal && o.c) khCall(G, 'ram', '触柱，提前保护' + G.byId[o.c].name);
      else khCall(G, 'ram', '让开柱前路线，别挡接撞的坦克');
      break;
    case 'm7ramBlock': if (D.ram && o.t === P.id) khCall(G, 'ram', '已挡住触柱，回到首领身边', 1); D.ram = false; break;
    case 'm7ramBreak': if (D.ram) khCall(G, 'ram', '没挡住触柱，远离洪水', -1); D.ram = false; break;
  }
}

/* 部分首领招式有后续团伤。只依据真实的命中/场地状态，不读取玩家评分。
   每个首领同一轮只结算一次，队伍能用群疗和减伤缓冲；首领倒下或重开即清空。 */
function khAftershock(g, boss, reason, pct, beats=3, chain=null) {
  if(g.bp&&g.dgId==='youdu')return;
  const d=g.khDuty;
  if(!g.raid||!d||boss?.id!==d.id||!boss.alive||!boss.combat||boss.reset||g.state!=='play'||d.wave||d.waveCd>g.t)return;
  // 同一种机制短期反复失败，后续余震加剧。按实际成波记录，重叠圈和冷却内不叠。
  if (chain) {
    const history=d.repeats || (d.repeats={});
    const prev=history[reason], n=prev && prev.until>g.t ? Math.min(3,prev.n+1) : 1;
    history[reason]={n,until:g.t+chain[0]};
    if (n>1) {
      pct=chain[n-1];
      reason+=n===2?' · 再犯加重':' · 三连危急';
    }
  }
  d.wave={reason,pct:pct/beats,beats,at:g.t+2.6};
  d.waveCd=g.t+6.5;
  ev(g,{k:'khShockWarning',u:boss.id,reason,beats});
}
function khAftershockTick(g,d) {
  const w=d.wave, boss=g.byId[d.id];
  if(!boss?.alive || !boss.combat || boss.reset || g.state!=='play') { d.wave=null; return }
  if(g.t<w.at)return;
  w.beats--; w.at+=.85;
  ev(g,{k:'khShockHit',u:boss.id,reason:w.reason,left:w.beats});
  // 写的是真正掉的血。首领的机制倍率先除掉，否则第一次失误就把满血的人震死，谈不上补救。
  const k=boss.khRaidTune?.[2]||1;
  for(const p of g.party) if(p.alive && !(p.swal>0)){
    raidHit(g,boss,p,w.pct/k,w.reason.split(' · ')[0]);
    if(g.state!=='play')break;
  }
  if(!w.beats)d.wave=null;
}

/* 团队复盘只取机制的实际结算。UI 发给玩家的倒计时、提醒、超时交接都不单独记错。 */
const KH_REVIEW={
  bolt:['落雷中招','看到落雷立即出圈'],
  front:['没躲开正面','下次提前侧移躲开正面'],
  interrupt:['漏断','轮到我们就提前打断，你盯好自己的读条'],
  cloud:['踩到疫云','净化后立刻出圈'],
  purify:['疫气传开了','治疗先解队友，分给你的那个仍留给你'],
  spread:['凶顽没散开','点名就分散，先离开原地'],
  split:['噬义没站够人','两组提前到位，每圈至少四人'],
  gather:['坍缩没凑齐七人','点名就往圈里靠'],
  sludge:['喷泥分摊少人','提前进线，一起分摊'],
  brood:['小鼍回巢','先集火最快到首领身边的小鼍'],
  twin:['双首齐啄漏接','两坦提前靠拢，大团让开'],
  shelter:['焚风漏人','见羽就走，每圈至多四人'],
  gaze:['四目有人被定住','提前背对首领'],
  scream:['自号断了读条','提前收手，等自号结束'],
  flap:['振翅撞墙','振翅时提前靠拢'],
  dance:['没跟上乱舞','提早跟着安全区走'],
  inhale:['被吸到嘴边','吸气就往外跑'],
  heart:['噬心没奶满','治疗优先帮坦克破盾'],
  lanes:['被直线扫中','看到长条就提前侧移'],
  gore:['冲撞伤到队友','接冲的提前跑远，其他人让路'],
  fog:['没跟上指南车','起雾就跟车走'],
  ram:['触柱没挡住','接撞的坦克提前进金圈'],
  core:['熔核炸了','主坦提前站到熔核后'],
  neck:['断颈再生','负责封颈的人提前踩圈'],
  ball:['铁甲没破','轮到我们就提前上弩车'],
  near:['金线没靠拢','金线一出就向中间靠'],
  far:['青线没拉开','青线一出就分开跑'],
  sea:['有人坠海','地面一裂就往岸上走'],
  kindle:['焚心炸了','治疗先救焚心点名'],
  stone:['双翼没能破甲','两坦分拉，瞄准线穿过石躯后横移，撞偏就转火石甲'],
  wolf:['狼群追上了','穿过金索后继续拉远，先杀幼狼，血痕抬到八成'],
  coffin:['伯爵吸到了鲜血','血池排在外圈，拦下回巢血蝠，留打断给鲜血虹吸'],
  witch:['镜甲还在','转火银镜化身，引光穿过化身，锁定后横移'],
  horse:['幽骑冲锋命中','躲开亮道，松开摇杆跟骑过桥，落马后躲锁魂'],
  note:['合唱压垮了团队','打断祷词，杀修女留青圈，进圈扛合唱，抬血过半'],
  king:['影卫献星成功','英雄先亲自选中影卫，再打断、眩晕、定身或击杀'],
  scale:['颚鳞未破','转火亮起的颚鳞，破鳞后找掩体避龙息'],
  wing:['双翼未断','先打本侧翼根，先折翼的一队去后廊拉住锁链'],
  bell:['漏接晨光','被点名就跟住晨光蓄满进度，队友接光时也要选用途'],
  breath:['有人吃到龙息','把龙爪引离守火柱，破鳞后躲到完好的柱后']
};
function khReviewFault(g,key) {
  if(g.khDuty?.review && Object.hasOwn(KH_REVIEW,key))g.khDuty.review[key]=g.t;
}
const KH_REVIEW_EVENTS={
  khUnstopped:'interrupt',ydEat:'brood',ydBurn:'shelter',ydWall:'flap',
  ydGazeHit:'gaze',ydScreamHit:'scream',danceHit:'dance',inhaleHit:'inhale',
  m7ramBreak:'ram',m7coreBoom:'core',m7kindleBoom:'kindle',m7armorEnd:'ball'
};
function khReviewEvent(g,e){
  let key=KH_REVIEW_EVENTS[e.k];
  switch(e.k){
    case 'plagueSpread': if(e.ids?.length)key='purify';break;
    case 'spreadBoom': if(e.bad)key='spread';break;
    case 'splitBoom': if(e.n<e.need)key='split';break;
    case 'gatherBoom': if(e.n<7)key='gather';break;
    case 'ydSludgeBoom': if(e.n<e.need)key='sludge';break;
    case 'ydTwinHit': if(e.tk<2)key='twin';break;
    case 'eatEnd': if(e.left>0)key='heart';break;
    case 'm7regrow': if(e.n>0)key='neck';break;
    case 'm7hit': if(e.w==='sea')key='sea';else if(e.w==='gore'||e.w==='gorePath')key='gore';break;
    case 'm7tethHit':
      key=e.mode;
      khCrewLearn(g,g.byId[e.a],key);
      khCrewLearn(g,g.byId[e.b],key);
      break;
  }
  if(!key)return;
  // 只给确实漏断或被点名命中的队员记错，不把全团伤害归到每个人头上。
  if (e.k==='khUnstopped' && g.intr?.eid===e.u && g.intr.who==='bots')
    khCrewLearn(g,g.byId[g.intr.skW],'interrupt');
  else if (e.t!==undefined && (key==='gaze'||key==='scream'||key==='shelter'||key==='flap'||
           key==='dance'||key==='inhale'||key==='sea'||key==='gore')) khCrewLearn(g,g.byId[e.t],key);
  khReviewFault(g,key);
}
function khReviewKnows(g,u){
  const who=g.khDuty?.plan?.by[u.id];
  return !!who && u.kind==='bot' && u.name===who.name && u.soc===who.soc && u.cls===who.cls;
}
function khReviewAct(g,u,still){
  const k=g.khDuty.plan.key,j=g.night?.cast;
  const night=j && j.kind===k;
  // 在接光点站定，避免冲锋或影步离开自己的圈。玩家的手动机制不由队友代劳。
  if(night&&j.orders?.[u.id]&&!j.orders[u.id].done)return true;
  if(roleOf(u)!=='heal'||u.cast||u.gcd>0)return false;
  let p;
  if(k==='heart')p=g.byId[g.r3?.eat?.id];
  else if(k==='kindle')p=g.party.find(a=>a.alive && a.m7kin && a.hp<a.hpMax*.8);
  else if(k==='purify'&&u.cls==='priest'){
    p=g.party.find(a=>a.alive && hasBuff(a,'dot') && !khReserved(g,a) && dist(a,u)<=HEAL_RANGE);
    if(!p)return false;
    u.ftarget=p.id;
    return castSk(g,u,'p_purify')==='ok';
  }else if(night){
    const m=j.marks?.find(q=>!q.done && !q.heal && q.by);
    if(m)p=g.byId[m.by];
    if(p && p.hp+p.shield>=p.hpMax*.86)return false;
  }
  if(!p?.alive||p.swal>0||dist(p,u)>HEAL_RANGE)return false;
  u.ftarget=p.id;
  if(u.cls==='priest'){
    if(still && castSk(g,u,'p_mend')==='ok')return true;
    return !hasBuff(p,'hot') && castSk(g,u,'p_hot')==='ok';
  }
  return u.cls==='paladin' && still && castSk(g,u,'pl_light')==='ok';
}


// 只在单坦救场时进入。先站稳，之后逐次读取圈内活人，支援者可以换班。
// 返回 0 仍在召集（原追击继续），1 正在承伤，2 成功，-1 中途散开。
function khLastTankCover(g,q,tank,near,hit){
  const t=g.t;
  if(!tank)return 0;
  const v=q.cover??={waves:0};
  v.n=near.length;
  if(!v.waves){
    if(v.n<3){delete v.since;return 0}
    v.since??=t;
    if(t-v.since<1-1e-6)return 0;
    khCall(g,'lastStand','站稳三震 · 更多人进圈可分担')
  }
  if(t<(v.next??0))return 1;
  if(v.n<3){
    hit(tank,1.42,q.name+'破阵');
    khCall(g,'lastStand','替挡缺人 · 保护最后一坦',-1);
    return -1
  }
  v.waves++;v.next=t+1.05;
  const force=(3.20+.20*v.waves)/v.n;
  for(const p of near)hit(p,force,q.name+'替挡');
  hit(tank,.62+.10*v.waves,q.name+'余震');
  return v.waves===3?2:1
}
function khLastTankHint(q,t){
  const v=q.cover;
  if(!v)return '';
  if(v.waves)return '替挡 '+v.waves+'/3 · 圈内'+v.n+'人';
  return v.n<3?'靠坦 '+v.n+'/3':'站稳 '+Math.max(0,1-t+v.since).toFixed(1)+'秒'
}

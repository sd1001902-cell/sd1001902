/* ---------- 放技能 ---------- */
const khBiteBleed = (u,m) => 60 * m * u.pow * u.pet.k * (1 + .1 * (u.flags.t_bitebleed || 0));
function skv(u, id, k) {
  let v = SK[id][k]; const m = u.mods && u.mods[id]; if (!m) return v;
  if (k === 'cd') { if (m.cdSet !== undefined) v = m.cdSet; return Math.max(0, v + (m.cd || 0)) }
  if (k === 'cast') { if (v <= 0) return 0; return Math.max(.3, v + (m.cast || 0)) }
  if (k === 'cost') return Math.floor(v * (1 + (m.cost || 0)) + .5);
  return v;
}
// 守誓在野外和副本：裁决更勤，每下轻一点，总伤害、仇恨和耗蓝不变
const KH_QUICK={cut:.6,k:.7};
const khQuick=(G,u)=>(u===G.player||khPartyUnit(G,u))&&u.cls==='paladin'&&u.flags?.khBranch===1&&!khPvpG(G);
function khOrCd(G,u,id){const c=Math.max(0,skv(u,id,'cd')-(id==='pl_strike'&&khQuick(G,u)?KH_QUICK.cut:0));return khOrHas(u)?Math.max(0,khOrFold(G,u,'cd',c,id)):c}      /* 橙装改冷却（combat/orange.js） */
const skb = (u, id, k) => { const m = u.mods && u.mods[id]; return m && m[k] ? m[k] : 0 };
// 九尾幻身、女巫三影：真身要自己认。没点中之前手上空着，基础自动和按键都不替人挑最近的一只，那多半是幻象。
const khFoxHide = (G, u) => !!(G.m4?.mir || G.night?.cast?.kind === 'veil' && !G.night.cast.found) && u === G.player && !G.auto;
function nearestEnemy(G, u, eng) { let best = null, bd = 1e9; for (const e of G.units) if (e.team !== u.team && e.alive && !e.reset && (!eng || e.combat)) { const d = dist(u, e) - e.r; if (d < bd) { bd = d; best = e } } return best }
function pickAlly(G, u, id) {
  const inR = p => p.alive && dist(u, p) <= HEAL_RANGE && (!G.night?.drake||ntSameBank(G,u,p)), ft = G.byId[u.ftarget];
  let best = null, bv = 9;
  if (id === 'p_purify') {
    if (ft && inR(ft) && hasBuff(ft, 'dot') && (u === G.player || !khReserved(G, ft))) return ft;
    const mine = u === G.player && G.khDuty && G.byId[G.khDuty.dispel];
    if (mine && inR(mine) && hasBuff(mine, 'dot')) return mine;
    for (const p of G.party) if (inR(p) && hasBuff(p, 'dot') && (u === G.player || !khReserved(G, p))) { const v = p.hp / p.hpMax; if (v < bv) { bv = v; best = p } } return best }
  if (ft && ft.team === 0 && inR(ft)) return ft;
  for (const p of G.party) if (inR(p)) { let v = p.hp / p.hpMax; if (id === 'p_hot' && hasBuff(p, 'hot')) v += .5; if ((id === 'p_ward' || id === 'pl_ward') && p.shield > 0) v += .5; if (p === G.tank) v -= .001; if (v < bv) { bv = v; best = p } }
  return best;
}
function setIntrDuty(G, e) {
  const P = G.player, can = P.alive && !!INTR_SK[P.cls] && P.sk.indexOf(INTR_SK[P.cls]) >= 0; G.castN++;
  // 团本指定打断只交给来得及出手的玩家，队友不替他断。其余副本沿用原分工。
  const mine = can && (G.party.length === 1 || G.castN % 2 === 1) && (!G.raid || khCanInterrupt(G, e));
  G.intr = { eid: e.id, who: mine ? 'player' : 'bots', at: .3 + G.rnd() * .35, backup: mine && !G.raid ? (G.rnd() < .6 ? .87 : 0) : 0, done: 0 };
  if (G.khDuty && mine && e.arena) {
    e.bc.khMine = true;
    khCall(G, 'interrupt', '对' + e.name.split(' · ')[0] + '用「' + SK[INTR_SK[P.cls]].n + '」打断' + e.bc.n);
  }
}
function tryIntr(G, u, tg) {
  if (G.kind === 'arena') return arenaIntr(G, u, tg);               // 竞技场：断的是英雄的读条
  if (G.kind === 'bg') return bgIntr(G, u, tg);                     /* 战场：断的是英雄的读条（23_bg.js） */
  if (tg.bc && tg.bc.intr) {
    if(G.ks&&!tg.bc.ks)ksReviewCast(G,tg.bc.n,true);
    if (G.khDuty && tg.bc.khMine && u === G.player) khCall(G, 'interrupt', '已打断' + tg.bc.n, 1);
    const ks=G.ks && tg.bc.ks && tg.bc.id==='ks_jy';
    if(ks){G.ks.reviewCasts.kick++;if(tg.bc.twGuard)tg.ksSoftUntil=G.t+5;ev(G,{k:'ksBroken',u:tg.id})}
    const n = tg.bc.n; const hold=ks&&tg.bc.twGuard; tg.bc = null; tg.stun = hold ? 3 : 1.3; tg.act = 'stag'; tg.actT = 0; G.st.intr++; if (G.intr && G.intr.eid === tg.id) G.intr.done = 1; ev(G, { k: 'intr', by: u.id, t: tg.id, n }); return true }
  return false;
}
function cancelCast(G, u) {
  if(!u.cast)return;
  // 读条末尾重复按下同一招，移动打断后不能在松手时自动重读。
  if(u===G.player && u.queue?.id===u.cast.id)u.queue=null;
  u.cast=null;u.act='';ev(G,{k:'cancel',u:u.id})
}
// 基础技只接当前已交战的目标。玩家不标 combat，交战状态在敌人身上。
function khManualPve(G) {
  return typeof G.khBasic === 'boolean' && !G.auto && (G.kind === 'field' || G.kind === 'dungeon') && !/^(pvp|arena|bg)$/i.test(G.mode);
}
// 竞技场与战场使用相同的手动/基础自动输入，但原有 PvE 的流派与仇恨规则不扩展到对战。
function khPlayerControl(G){
  return khManualPve(G) || (typeof G.khBasic==='boolean' && !G.auto && (G.kind==='arena' || G.kind==='bg'));
}
// 刺客这会儿该按哪一下：连击点满了收尾，没满先把毒补上。发亮的键和基础自动攒能量都看它
function khRogueNext(u,t){
  if(u.cp>=5)return 'r_exec';
  const z=t&&hasBuff(t,'poison',u.id);
  return !z||z.t<2||(z.n||1)<t2pcap(u)?'r_poison':''
}
// 亮着的强化差多少资源：在它熄掉之前攒得够，才值得让基础技停手
function khSaveFor(G,u,ids,id){
  return ids.some(k=>{
    const cost=khSkillCost(G,u,k),left=khReady(G,k).until-G.t;
    return u.res<cost+khSkillCost(G,u,id)&&u.res+u.resRegen*1.1*Math.max(0,left)>=cost
  })
}
// 基础技是职业的第一招。术士两系不同：折磨接着抽魂，召唤读摄魂弹
const khBasicId=u=>u.cls==='warlock'?(u.wl?u.wl.ti:khWlTi(u))?'wl_bolt':'wl_drain':CLS[u.cls].sk[0];
// 自动寻路开怪的起手：职业第一招。召唤术士不会蚀骨咒，用摄魂弹
const khOpenId=u=>u.wl?.ti===1?'wl_bolt':CLS[u.cls].sk[0];
// 这会儿能不能替玩家出手。打怪和奶人共用同一套条件。
function khBasicFree(G,u){
  // 点「坦克开怪」后的短途跟随不能因自动读条而掉队。手动输入已在 khFiveInput 交还控制权。
  if(G.tw?.chain?.follow&&ksPullGathering(G))return false;
  return G.khBasic===true && khPlayerControl(G) && G.state==='play' && u===G.player && u.alive && !(u.stun>0) && !u.dash && !u.kb &&
    !(u.swal>0) && !u.chase && (!(u.mx||u.my)||khOrSkate(G,u)) && !G.yd?.gaze && !G.yd?.scream
}
/* 治疗主修的基础自动（用户 2027-01-02）：交战时有人低于七成血，先补血最少的那个，没人掉血才打怪。
   玩家自己锁定的队友低于七成，就先补他。只用一招读条治疗，不换玩家选中的目标，不打断正在读的条。 */
const KH_BASIC_LOW=.7;
const khBasicHealId=u=>roleOf(u)!=='heal'?'':u.cls==='priest'?'p_mend':u.cls==='paladin'?'pl_light':'';
function khBasicPatient(G,u){
  const id=khBasicHealId(u);
  if(!id||!u.sk.includes(id)||u.cds[id]>0||!khBasicFree(G,u)||!G.units.some(e=>e.team!==u.team&&e.alive&&e.combat&&!e.reset))return null;
  const ok=p=>p.hp<p.hpMax*KH_BASIC_LOW&&khRescueNear(G,u,p)&&dist(u,p)<=HEAL_RANGE&&!khRescueMarked(G,p);
  const mine=G.byId[u.ftarget];
  if(mine?.team===0&&ok(mine))return mine;
  let best=null;
  for(const p of G.party)if(ok(p)&&(!best||p.hp/p.hpMax<best.hp/best.hpMax))best=p;
  return best
}
function khBasicHeal(G,u,p){
  const old=u.ftarget;
  u.ftarget=p.id;
  const r=castSk(G,u,khBasicHealId(u),false,true);
  u.ftarget=old;
  return r
}
// 只补职业基础技。换槽不改变选择，卸下后停用，满印和连击点留给玩家。
function khBasicReady(G, u, id, tid) {
  if (!khBasicFree(G,u) || !u.sk.includes(id)) return false;
  // 治疗读到一半，那人已经被别人抬满、倒下或跑远，就收手。
  if (id === khBasicHealId(u)) { const p = G.byId[tid]; return !!p?.alive && p.team === u.team && p.hp < p.hpMax * .95 && dist(u,p) <= HEAL_RANGE + 40 }
  if (id !== khBasicId(u) || tid !== u.target) return false;
  if(u.cls==='mage' && khReady(G,'m_pyro') && u.res<khSkillCost(G,u,'m_pyro')+khSkillCost(G,u,id))return false;
  // 咒系亮着的强化、刺客攒满的处决：资源不够时先攒着，别让基础技抢走
  if(u.role==='dps' && u.cls==='priest' && khSaveFor(G,u,['p_drain','p_prayer','p_soulburn'].filter(k=>khReady(G,k)),id))return false;
  if(u.cls==='rogue'){
    const k=khRogueNext(u,G.byId[tid]);
    if(k && !(u.cds[k]>0) && u.sk.includes(k) && u.res<khSkillCost(G,u,k)+khSkillCost(G,u,id))return false
  }
  if(u.role==='heal' && u.cls==='priest' && khReady(G,'p_prayer') && u.res<khSkillCost(G,u,'p_prayer')+khSkillCost(G,u,id))return false;
  if(khOrHas(u) && khOrCall(G,u,'basic',id,G.byId[tid])===false)return false;      /* 橙装（combat/orange.js） */
  const tg = G.byId[tid], sk = SK[id];
  return !!(sk?.tg === 'enemy' && tg?.alive && tg.team === 1 && tg.combat && !tg.reset && !tg.fly && !(tg.down > 0) && !tg.m7down &&
    dist(u, tg) - tg.r <= khOrFold(G, u, 'range', sk.range === 'melee' ? u.r + MELEE_R : sk.range, id));
}
// 仅野外和副本的基础自动。同一目标连续四次才加强基础技的主目标直伤。
// 爆发、手动用技或停手三秒后重新算，不消耗强化、满印或连击点，也不作用于溅射和持续伤害。
function khBasicBonus(u){
  const b=u.flags.khBranch;
  if(!b||!(u.lv>15))return 0;
  if(u.cls==='rogue')return 2.5;
  if(u.cls==='paladin'&&b===3)return 2.55;
  if(u.cls==='warrior'&&b===2)return .85;
  if(u.cls==='hunter')return b===2 ? .95 : .22;
  if(u.cls==='priest'&&b===3)return .18;
  if(u.cls==='mage'&&b!==3)return .08;
  return 0
}
function khBasicFocus(g,u,id,t){
  const bonus=khBasicBonus(u);
  if(!bonus||!g.khBasic||!khManualPve(g)||u!==g.player||!t?.combat||
     id!==CLS[u.cls].sk[0]||khBurstKey(g,u)||roleOf(u)!=='dps'){
    u.khFocus=null;
    return 1
  }
  const branch=u.flags.khBranch;
  let s=u.khFocus;
  if(!s||s.tid!==t.id||s.branch!==branch||g.t-s.last>3)s=u.khFocus={tid:t.id,branch,n:0};
  s.last=g.t;
  if(++s.n<4)return 1;
  if(id==='r_cut'&&!(u.cp>=5)||id==='pl_strike'&&hasBuff(t,'seal',u.id)?.n!==3||id==='w_slash'&&u.res<80)return 1;
  const add=id==='h_aim'&&u.pet?.tid!==t.id ? .22 : bonus;
  return 1+add*clamp((u.lv-15)/25,0,1)
}
// 炎系主修的两招在野外和副本少耗一成法力，咒、惩戒、冰、雷主修所有技能少耗四分之一，咒焰先按 40 算。技能页也使用这个静态值。
const KH_THRIFT={priest3:.75,paladin3:.75,mage2:.75,mage3:.75};
function khFireCost(u,id,base){
  if(id==='pl_strike'&&u.flags?.khBranch===1)return Math.round(base*KH_QUICK.k);
  const khT=KH_THRIFT[u.cls+(u.flags?.khBranch||0)];if(khT)return Math.round((id==='p_prayer'&&u.flags.t_hexflame?base*4/7:base)*khT);
  if(u.cls!=='mage'||u.flags?.khBranch!==1)return base;
  if(id==='m_pyro'||(id==='m_bolt'&&!u.flags.t_frostbolt))return Math.round(base*.9);
  return base;
}
// 焰心（2026-12-18 玩家反馈：暴击高时一直炎爆，蓝撑不住）。原来几乎每发炎弹暴击都接全价炎爆，
// 英雄团本 180 秒里有 110 多秒低于一成蓝，冰、雷法只有几秒。现在焰心炎爆只收四成法力，
// 炎弹暴击给焰心每 8 秒最多一次（连环爆燃的追加不受限），增伤由 50% 改为 25%，木桩伤害和冰法接近。
const KH_PYRO_PROC_COST = .4, KH_PYRO_PROC_DMG = 1.25, KH_PYRO_PROC_ICD = 8;
function khSkillCost(G,u,id) {
  const c=khSkillCostBare(G,u,id);
  return khOrHas(u)?Math.max(0,Math.round(khOrFold(G,u,'cost',c,id))):c;      /* 橙装（combat/orange.js） */
}
function khSkillCostBare(G,u,id) {
  if(id==='w_execute'||(id==='w_rend'&&khWarExecute(G,u,G.byId[u.target])))
    return khWarSudden(G,u)?0:Math.max(20,Math.min(50,Math.floor(u.res)));
  if(u.wl)return khWlCost(G,u,id);
  const a=khReady(G,id,u);
  if(a?.free||hasBuff(u, 'flurry'))return 0;
  if(a && id==='m_pyro' && u.cls==='mage')return Math.round(khSkillCost0(G,u,id,a)*KH_PYRO_PROC_COST);
  return khSkillCost0(G,u,id,a);
}
function khLightCostK(u) {
  return u.cls==='paladin' && u.flags.khBranch===2 ? 1-.10*clamp(((u.lv||1)-15)/25,0,1) : 1;
}
function khSkillCost0(G,u,id,a) {
  let base=u.t2 ? tal2Cost(G,u,id) : skv(u,id,'cost');
  if((u===G.player || khPartyUnit(G,u)) && (G.kind==='field'||G.kind==='dungeon') && !/^(arena|bg|pvp)$/i.test(G.mode))
    base=khFireCost(u,id,base);
  const k=id==='pl_light'&&(u===G.player||khPartyUnit(G,u))&&(G.kind==='field'||G.kind==='dungeon')&&!/^(arena|bg|pvp)$/i.test(G.mode) ? khLightCostK(u) : 1;
  const cost=k===1&&!a?.data?.costK?base:Math.round(base*k*(a?.data?.costK??1));
  return khV2Cost(G,u,id,cost,a);
}
// 自动基础技占用期间预按的敌对技能锁定当时的目标，死亡、脱战、切目标时不能补到另一只怪上。
function khPreValid(G,u,q) {
  if(q.id==='w_execute'&&q.sudden&&!khWarSudden(G,u))return false;
  if (!q.tid) return true;
  const tg = G.byId[q.tid];
  return !!(u.target === q.tid && tg?.alive && !tg.reset && tg.team !== u.team && (!q.engaged || tg.combat));
}
function releaseSkill(G, u, id, tg, basic, empowered = false) {
  // 带怪开首领需要明确的敌对技。范围残留、自动基础技和召唤物不会走这条入口。
  if(G.big&&u===G.player&&!basic&&tg?.arena&&!tg.combat&&raidFighting(G))engage(G,tg,u,null,true);
  if (khOrHas(u)) {      /* 橙装（combat/orange.js）：放之前给倍数，放完再报一次 */
    const was = u.khOrK, k = khOrBefore(G, u, id, tg, empowered);
    u.khOrK = k === 1 ? 0 : k;
    try { if (khOrCall(G, u, 'release', id, tg, empowered) !== true) releaseBare(G, u, id, tg, basic, empowered) } finally { u.khOrK = was }
    khOrCall(G, u, 'after', id, tg, empowered); khOrFlush(G);
    return;
  }
  releaseBare(G, u, id, tg, basic, empowered);
}
function releaseBare(G, u, id, tg, basic, empowered) {
  if (!basic) {
    doSkill(G, u, id, tg, empowered);
    if (khBurstKey(G,u)) khBurstAfter(G,u,id,tg);
    return;
  }
  u.khBasicAct = true;
  try { doSkill(G, u, id, tg); if(khBurstKey(G,u))khBurstAfter(G,u,id,tg) }
  finally { u.khBasicAct = false }
}
// 只有学了咒焰的牧师把群愈变为敌对读条；沿用圣击的射程与通用锁敌、失效取消规则。
const T2_HEX = { ...SK.p_prayer, n: '咒焰', tg: 'enemy', range: SK.p_smite.range };
const T2_FIRE_RING = { ...SK.m_ring, n:'炎环', tg:'enemy', range:460 };
// 自动读条只剩这么几秒就读完了：强化技等它打出去再接，不白白吃掉一发。
const KH_LET_FINISH=.35;
// 只在非基础自动的技能成功起手后清掉连击。失败或仅加入预按队列不算出手。
function khManualCastResult(u,result){
  if(result==='ok'&&u.khFocus)u.khFocus=null;
  return result
}
// 冲锋、箭雨等技能会先拉怪再结算伤害。已选中的守卫在起手和读条结束时都需可达。
function ydPullBlocked(G,u,tg){
  return G.ydRaid&&tg.pk&&!tg.combat&&(ydLockedMob(G,tg)||!ydFree(u.x,u.y,tg.x,tg.y,0));
}
function castSk(G, u, id, loud, basic = false) {
  if(id==='w_rend'&&khWarExecute(G,u,G.byId[u.target]))id='w_execute';
  const execute=id==='w_execute';
  const hex = id === 'p_prayer' && u.flags?.t_hexflame;
  // 炎环没有锁敌时仍可原地施放，已经选敌就不能静默改为脚下。
  const fireLock = id === 'm_ring' && u.flags?.t_firering && u.target;
  const sk = hex ? T2_HEX : fireLock ? T2_FIRE_RING : SK[id], fail = why => { if (loud && u === G.player) ev(G, { k: 'fail', why, id }); return why };
  if (!u.alive) return 'dead';
  if (!u.sk.includes(execute?'w_rend':id)) return 'unknown';
  if (u.stun > 0 || u.dash) return fail('stun');
  // 双生石像一坦一只，电脑坦克不去嘲搭档手里那只。
  if (id===TANK_TAUNT[u.cls] && u!==G.player && u.target && ntPairKeep(G,u,{id:u.target})) return 'skip';
  if (!basic && khOrHas(u)) {      /* 橙装（combat/orange.js）：先问它要不要自己处理 */
    const r = khOrCall(G, u, 'use', id, !!loud); if (typeof r === 'string') return khManualCastResult(u,r);
    if (!loud && u.queue?.id !== id && khOrCall(G, u, 'skip', id) === true) return 'cd';
  }
  if(execute||id==='w_tear'){
    if(basic||!khWarDps(u)||(id==='w_tear'&&u.flags.khBranch!==2))return fail('unknown');
    const aim=G.byId[u.target];
    if(!khWarTarget(u,aim)||(execute&&!khWarExecute(G,u,aim)))return fail('notarget');
  }
  if (u.kind==='bot' && G.r3 && (ydMeleeHold(G,u,id) || leapHot(G,u,id))) return 'moving';
  if (u.kind==='bot' && G.ks?.lv>=15 && G.boss?.mob==='tusk' && ksTuskLeap(G,u,id)) return 'moving';
  if (G.ks?.fire && !loud && khPartyAuto(G,u) && ksFireLeap(G,u,id)) return 'moving';      /* 毕方：点着火别跳回人堆，玩家自己按的不拦 */
  if(G.night && u.ntMuteUntil>G.t && sk.cast>0)return fail('mute');
  if(sk.burst)return khManualCastResult(u,khBurstOpen(G,u,id,fail));
  if(sk.buff)return 'unknown';
  if((id==='pl_blade'||id==='pl_storm')&&(u.cls!=='paladin'||u.flags.khBranch!==3))return fail('unknown');
  const use=basic?null:khReady(G,id,u);
  if (!use?.bypass && (u.cds[id] || 0)>0) return fail('cd');
  const path=khPath(G,u);
  if(path && path.d.check?.(G,u,path,id,use)===false)return fail('notarget');
  if (hex || fireLock) {
    const target = G.byId[u.target];
    if (!t2ok(u,target) || target.fly || target.down > 0 || target.m7down || target.def?.sunk) return fail('notarget');
  }
  // 自动正在给这个人读同一招，这时自己按下去就算自己的，不从头再读。
  if(loud && !basic && u===G.player && u.cast?.khBasic && u.cast.id===id && sk.tg==='ally' && pickAlly(G,u,id)?.id===u.cast.tid){u.cast.khBasic=false;return 'ok'}
  // 治疗主修按救人的键，正在自动读的那发让路。只剩最后一口气的照样放完
  if(loud && !basic && u===G.player && u.role==='heal' && u.cast?.khBasic && sk.tg!=='enemy' && !hex && (sk.gcd||sk.cast>0) &&
     u.cast.dur-u.cast.t>KH_LET_FINISH && u.res>=khSkillCost(G,u,id) && (sk.tg!=='ally'||pickAlly(G,u,id)))cancelCast(G,u);
  // 强化技可以接管自动读条，但仍需遵守公共冷却、目标、距离和资源检查。
  const takeBasic=use && u.cast?.khBasic && !(u.gcd>0) && u.cast.dur-u.cast.t>KH_LET_FINISH;
  // 自动基础技占用的整段读条和公共冷却都接受手动预按。瞬发打断等不占公共冷却的技能仍立即执行。
  if (!takeBasic && loud && u === G.player && ((sk.gcd && u.khBasicGcd && u.gcd > 0) || (u.cast?.khBasic && !u.cast.chan && (sk.gcd || sk.cast > 0)))) {
    const wait = Math.max(u.gcd, u.cast ? u.cast.dur - u.cast.t : 0);
    const q = { id, t: wait + .7, khPre: true }; if(use)q.khProc=use;
    if(execute)q.sudden=khWarSudden(G,u);
    if ((!use?.self || hex || fireLock) && sk.tg === 'enemy') {
      if (!u.target) return fail('notarget');
      q.tid = u.target; q.engaged = !!G.byId[q.tid]?.combat;
      if (!khPreValid(G,u,q)) return fail('notarget');
    }
    u.queue = q;
    return 'queued';
  }
  if (sk.gcd && u.gcd > 0) { if (loud && u.gcd <= .45) khProcQueue(G,u,id,use); return fail('gcd') }
  const chan=u.cast?.chan?u.cast:null;      // 抽魂可以被别的咒插进来，放完自己接回去（combat/warlock.js）
  if (chan && chan.id===id && chan.tid===u.target) return 'busy';
  if (!takeBasic && u.cast && !chan && (sk.gcd || sk.cast > 0)) { if (loud && u.cast.dur - u.cast.t <= .45) khProcQueue(G,u,id,use); return fail('busy') }
  const cost = basic && !hasBuff(u,'flurry') ? khSkillCost0(G,u,id,null) : khSkillCost(G,u,id); if (u.res < cost) return fail('res');
  let tg = null;
  if(use?.self && !hex && !fireLock)tg=u;
  else if (sk.tg === 'enemy') {
    if(use && u.target && !khPreValid(G,u,{tid:u.target}))return fail('notarget');
    tg = G.byId[u.target]; if ((!tg || !tg.alive || tg.team === u.team || tg.reset) && khFoxHide(G, u)) return fail('fox'); if (!tg || !tg.alive || tg.team === u.team || tg.reset) { tg = nearestEnemy(G, u, true) || (G.big ? raidNear(G, u) : nearestEnemy(G, u)); if (tg) u.target = tg.id }      /* 团本大地图：不去追墙那边、别的首领场地里的怪（21_raidmap.js） */
    if (!tg || (use && (tg.down>0 || tg.m7down || tg.fly || tg.reset)) || ydPullBlocked(G,u,tg) ||
        (G.big && tg.arena && !tg.combat && !raidCanPull(G, tg, u))) return fail('notarget');
    const d = dist(u, tg) - tg.r, rg = khOrFold(G, u, 'range', sk.range === 'melee' ? u.r + MELEE_R : sk.range, id);
    if (d > rg) return !G.raid && !khPlayerControl(G) && sk.range === 'melee' && u === G.player && d < rg + 340 ? 'range' : fail('range');
  } else if (sk.tg === 'ally') { tg = pickAlly(G, u, id); if (!tg) return fail(id === 'p_purify' ? 'nodot' : 'notarget') }
  if(sk.wl!==undefined){const why=khWlBlock(G,u,id,tg);if(why)return fail(why)}
  if(id==='pl_storm'&&!khStormTargets(G,u).length)return fail('notarget');
  if(id==='pl_blade'&&!khBladeTarget(u,tg))return fail('notarget');
  const streak=u.hot && (id==='m_pyro' || (id==='m_bolt' && khBotStreak(G,u)));
  let ct = skv(u, id, 'cast'); if (streak) ct = 0; if (id === 'h_aim' && u.steady) ct *= .5; if (id === 'h_bite' && !u.pet) return fail('notarget');
  if (u.t2) ct = tal2Cast(G, u, id, ct);      /* 天赋第二层以后：哪些时候不用读条（21_tal2.js） */
  const form=!use&&!streak&&khOrHas(u)?khOrCall(G,u,'read',id,tg):0;      /* 橙装变招有自己的读条秒数，只吃急速（combat/orange.js） */
  if (form>0) ct = form;
  else if (ct>0 && khSuOn(G,u)) ct = khSuCast(G,u,id,ct);      /* 团本套装（combat/suits.js） */
  if(use){
    ct=0;
    if(takeBasic&&!chan)cancelCast(G,u);      // 抽魂不掐断，下面 khWlPause 收着，放完接回去
  }
  if(ct>0 && !(form>0) && khBurstKey(G,u))ct=khBurstCast(G,u,id,tg,ct);
  if(ct>0&&u.sec)ct*=u.sec.speed;
  if(ct>0 && G.ks)ct*=ksSwift(G);
  if(ct>0&&khOrHas(u))ct=Math.max(0,khOrFold(G,u,'ct',ct,id,tg));      /* 橙装（combat/orange.js） */
  const ice=(khOrHas(u)||G.night?.chase||G.rideQuest?.phase==='run')&&khOrSkate(G,u,id);
  if (ct > 0 && !ice && (u.mx !== 0 || u.my !== 0)) return fail('moving');
  if(u!==G.player&&G.kind==='field'&&sk.tg!=='ally'&&khSaddled(G,u))return fail('busy');
  // 打怪必须下马：主角一放技能就下来，副本里队友对怪出手也一样，全队一起
  if(G.khRide&&(u===G.player||sk.tg==='enemy'&&u.team===0&&G.kind==='dungeon'))khDismount(G);
  if(chan&&(sk.gcd||ct>0))khWlPause(G,u,id);
  if(!basic&&u.khFocus)u.khFocus=null;
  if (tg && tg !== u) u.face = datan2(tg.y - u.y, tg.x - u.x);
  if (sk.gcd) { u.gcd = GCD * (u.sec?.speed||1) * (G.ks?ksSwift(G):1); if (basic || u.khBasicGcd) u.khBasicGcd = basic }
  if (ct > 0) {
    u.cast = { id, sk, t: 0, dur: ct, tid: tg ? tg.id : 0, cost };
    if (sk.chan) u.cast.chan = true;
    if (basic) u.cast.khBasic = true;
    else if(G.auto && u===G.player && !loud)u.cast.khAuto=true;
    u.act = 'cast'; u.actT = 0; u.actId = id; ev(G, { k: 'cast', u: u.id, id });
    if (khOrHas(u)) khOrCall(G,u,'start',id,u.cast);
  } else {
    if(use)khProcTake(G,u,use);
    if(streak&&u.khSu)u.khSu.hotId=id;
    if(streak)u.hot=0;
    if(execute){
      u.khSpent=cost;
      if(!cost)u.khSuddenUntil=0;
    }
    u.res-=cost; if(cost>0&&khOrHas(u))khOrCall(G,u,'spend',id,cost); if(!use?.bypass)u.cds[id]=use?.info?.reset && khReady(G,id,u)?0:khOrCd(G,u,id); releaseSkill(G,u,id,tg,basic,use||false);
    if(execute)u.khSpent=0;
  }
  return 'ok';
}
function finishCast(G, u) {
  const c = u.cast, tg = c.tid ? G.byId[c.tid] : null;
  // 读条锁定起手目标。结算前敌人可能回位、潜入或转阶段，不能改打新目标。
  if (c.tid && (!tg?.alive || (c.sk.tg === 'enemy' && (
    tg.team === u.team || tg.reset || tg.fly || tg.down > 0 || tg.m7down || tg.def?.sunk ||
    ydPullBlocked(G,u,tg) || (G.big && tg.arena && !tg.combat && !raidCanPull(G, tg, u))
  )))) return cancelCast(G, u);
  if (c.chan) return khWlDrain(G, u, c, tg);
  u.cast = null;
  if (u.res < c.cost) {      // 读条途中又花掉了，读满才发现不够：自己按的那一下要说一声，不然像按键失灵
    u.act = '';
    if (u === G.player && !c.khBasic && !c.khAuto) ev(G, { k: 'fail', why: 'res', id: c.id });
    return;
  }
  // 正在读条时刚飞到的炎弹可能点燃下一发，保留刚获得的清冷却。
  u.res -= c.cost; if(c.cost>0&&khOrHas(u))khOrCall(G,u,'spend',c.id,c.cost); u.cds[c.id] = khReady(G,c.id,u)?.info?.reset ? 0 : khOrCd(G,u,c.id); releaseSkill(G, u, c.id, tg, c.khBasic);
}
function stunMob(e, t) { if (e.kind === 'mob' && e.alive && !e.khFirm) { e.stun = Math.max(e.stun, t); if (e.bc && !e.bc.hard) e.bc = null } }
function khBodySkill(G, u, id, tg, empowered=false) {
  if(id==='r_exec'&&u.flags?.khForm==='rogue0'&&khLegendReady(G,u))khLegendState(u).hit=0;
  if (G.raid && u === G.player && !u.khBasicAct) { G.khSwingUntil = G.t + 6; if (G.khDuty) khRaidActive(G) }

  if (u.flags.charge && !SK[id].buff) addStk(u, 'charge', 4 + (u.flags.t_chargemax || 0), 4);
  const bk=khBurstKey(G,u);
  const talentK=(id==='r_cut'||id==='r_stab') ? 1+.04*(u.flags.t_cutpower||0) :
    id==='m_ice' && empowered ? 1+.15*(u.flags.t_iceshard||0) :
    id==='m_chain' && u.stk?.id==='charge' ? 1+.08*(u.flags.t_conduct||0) : 1;
  const burstK=id==='p_ward' && bk==='p_sanctuary'?1.5:id==='pl_judge' && bk==='pl_verdict'?1.55:1;
  u.act = 'skill'; u.actT = 0; u.actId = id; const m = talentK * burstK * (1 + skb(u, id, 'dmg')) * (id==='p_ward' ? khSpecScale(G,u,'ward') : 1) * (empowered?.legacy?khProcScale(id):(empowered?.mult||1)), foes = r => G.units.filter(e => e.team === 1 && e.alive && !e.reset && dist(u, e) - e.r <= r);
  const focus=u.khBasicAct?khBasicFocus(G,u,id,tg):1;
  if(empowered?.legacy && id==='h_quick')addProj(G,u,tg,'arrow',735,{dmg:170*m*u.pow,phys:1});
  if(id==='w_taunt'||id==='pl_taunt'){khTauntCast(G,u,tg);khBindPress(G,u)}
  if (u.wl && khWlDo(G, u, id, tg, m, empowered)) { ev(G, { k: 'sk', u: u.id, id, t: tg ? tg.id : 0 }); return }      /* 术士（combat/warlock.js） */
  if ((u.t2 || SK[id].t2) && tal2Do(G, u, id, tg, m, empowered,focus)) { tal2After(G, u, id, tg); ev(G, { k: 'sk', u: u.id, id, t: tg ? tg.id : 0 }); return }      /* 天赋第二层以后改了用法的技能、招牌技能（21_tal2.js） */
  switch (id) {
    case 'w_slash': dealDmg(G, u, tg, 180 * m * focus * (u.flags.exec && tg.hp < tg.hpMax * .3 ? 1.5 : 1), { phys: 1, melee: 1, thr: 1.5, khFrom:id }); gainRes(u, 10 * (u.rageK || 1)); if ((u.flags.sunder || bk==='w_break') && tg.alive) { khFrontSunder(G, u, tg, 1, 3) } u.act = 'atk'; break;
    case 'w_bash': dealDmg(G, u, tg, 70 * m, { phys: 1, melee: 1, thr: 2 }); tryIntr(G, u, tg); u.act = 'bash'; break;
    case 'w_taunt': case 'pl_taunt': { addBuff(tg, 'taunt', 5, { by: u.id }); let mx = 0; for (const k in tg.threat) if (tg.threat[k] > mx) mx = tg.threat[k]; tg.threat[u.id] = mx * 1.2 + 400; tg.target = u.id; engage(G, tg, u) } break;
    case 'w_quake': for (const e of foes(135)) { dealDmg(G, u, e, 260 * m, { phys: 1, khWarDirect:1, thr: empowered?.data?.threat || 3 }); stunMob(e, 2) } break;
    case 'w_wall': addBuff(u, 'wall', 6); break;
    case 'w_charge': u.dash = { tid: tg.id, t: 0 }; gainRes(u, 20 * (u.rageK || 1)); engage(G, tg, u); break;
    case 'pl_strike': dealDmg(G, u, tg, 190 * m * focus * (khQuick(G,u)?KH_QUICK.k:1), { melee: 1, thr: 1.6, khFrom:id }); if ((u.flags.seal || bk==='pl_verdict') && tg.alive) { const b = hasBuff(tg, 'seal', u.id); addBuff(tg, 'seal', 15, { by:u.id, n: Math.min(3, (b ? b.n : 0) + (bk==='pl_verdict'?2:1)) }) } u.act = 'atk'; break;
    case 'pl_light': if(empowered?.data?.wall)tg=u; khHolyLight(G,u,tg,m,empowered); khLightCure(G,u,tg); break;
    case 'pl_hammer': dealDmg(G, u, tg, 120 * m, { thr: 2 }); tryIntr(G, u, tg); stunMob(tg, 2); u.act = 'bash'; break;
    case 'pl_ground': G.fz.push({ id: G.nid++, k: 'holy', x: u.x, y: u.y, r: u.flags.bigground ? 137 : 105, t: 8, acc: 0, dmg: (khPvpG(G)?55:72) * m, thr: 3, by: u.id }); break;
    case 'pl_ward': tg.khWardSource=null; tg.t2ward=0; tg.shU=u.id; tg.shK=id; tg.shield = 900 * u.pow; tg.shieldT = 8; tg.wardBy = 0; break;
    case 'p_smite': addProj(G, u, tg, 'holy', 700, { dmg: 330 * m * focus * u.pow, khDot:u.flags.sear?'sear':null, khDps:70*m*u.pow }); break;
    case 'p_mend': {
      const low=tg.hp<tg.hpMax*.5;
      if(healU(G,u,tg,620*m)>0 && low)khProcOffer(G,u);
    } break;
    case 'p_purify': khCleanse(G, u, tg); break;
    case 'p_hot': addBuff(tg, 'hot', 8 + skb(u, id, 'dur'), { hps: 120 * m * u.pow, by: u.id, acc: 0 }); break;
    case 'p_ward': tg.khWardSource=null; tg.t2ward=u.flags.khForm==='priest1'&&khLegendReady(G,u)?u.id:0; tg.shU=u.id; tg.shK=id; tg.shield = 700 * m * u.pow * khSuWardMul(G,u,id); tg.shieldT = 12; tg.wardBy = 0; if (u.flags.wardmend) healU(G, u, tg, tg.hpMax * .08, 1); break;
    case 'p_prayer': for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) healU(G, u, p, 380 * m); break;
    case 'm_bolt': addProj(G, u, tg, 'fire', 620, { dmg: 560 * m * focus * u.pow, khFrom:id, hs: u.flags.hotstreak ? 1 : 0 }); break;
    case 'm_counter': tryIntr(G, u, tg); engage(G, tg, u); break;
    case 'm_ice': addProj(G, u, tg, 'ice', 780, { dmg: 190 * m * u.pow, slow: 3, khFrom:empowered?.data?.shatter?'m_shatter':id, khBurst:!!empowered?.data?.burst }); break;
    case 'm_ring': for (const e of foes(150)) { dealDmg(G, u, e, 180 * m, {}); if (e.kind === 'mob' && e.alive) addBuff(e, 'root', 3) } break;
    case 'm_blink': case 'h_roll': {
      let dx = u.mx, dy = u.my; const L = id === 'h_roll' ? 150 : 175;
      if (dx === 0 && dy === 0) { dx = dcos(u.face); dy = dsin(u.face); if (id === 'h_roll') { dx = -dx; dy = -dy } }
      const ox = u.x, oy = u.y; u.x += dx * L; u.y += dy * L; clampB(G, u); rmBuff(u, 'slow'); u.px = u.x; u.py = u.y; ev(G, { k: 'blink', u: u.id, ox, oy, roll: id === 'h_roll' ? 1 : 0 });
    } break;
    case 'm_meteor': G.proj.push({ id: G.nid++, k: 'meteor', x: tg.x, y: tg.y, px: tg.x, py: tg.y, t: .5, s: u.id, tid: tg.id, dmg: 1250 * m * u.pow }); engage(G, tg, u); break;
    case 'h_aim': addProj(G, u, tg, 'arrow', 950, { dmg: 360 * m * focus * u.pow, phys: 1, big: 1, khFrom:id }); u.steady = 0; u.act = 'shoot'; break;
    case 'h_quick': addProj(G, u, tg, 'arrow', 950, { dmg: 170 * m * u.pow, phys: 1, khDot:u.flags.venomshot?'poison':null, khDps:80*m*u.pow }); if (u.flags.steady) u.steady = 1; u.act = 'shoot'; break;
    case 'h_trap': G.traps.push({ id: G.nid++, x: u.x, y: u.y, r: 46, t: 20, by: u.id, root: 4 + skb(u, id, 'dur'), dmg: 100 * u.pow, boom: u.flags.boomtrap ? 300 * u.pow : 0 }); break;
    case 'h_conc': dealDmg(G, u, tg, 80 * m, { phys: 1 }); tryIntr(G, u, tg); if (tg.kind === 'mob' && tg.alive) addBuff(tg, 'slow', 3); u.act = 'shoot'; break;
    case 'h_rain': G.fz.push({ id: G.nid++, k: 'rain', x: tg.x, y: tg.y, r: 110, t: 3, acc: 0, dmg: 130 * m, thr: 1, by: u.id }); engage(G, tg, u); u.act = 'shoot'; break;
    case 'r_cut': dealDmg(G, u, tg, 98 * m * focus, { phys: 1, melee: 1, khFrom:id }); khComboAdd(G, u, 1); u.act = 'atk'; if (u.flags.venom && tg.alive && G.rnd() < .3) { const pz = hasBuff(tg, 'poison', u.id); if (pz) dealDmg(G, u, tg, pz.dps, { raw: 1, khPoison:1 }) } break;
    case 'r_poison': addBuff(tg, 'poison', 12 + skb(u, id, 'dur'), { dps: 60 * m * u.pow, by: u.id, acc: 0 }); engage(G, tg, u); khComboAdd(G, u, 1); u.act = 'atk'; break;
    case 'r_kick': dealDmg(G, u, tg, 50 * m, { phys: 1, melee: 1 }); tryIntr(G, u, tg); u.act = 'atk'; break;
    case 'r_step': { if (u.flags.shcrit || u.flags.t_shadowcrit) addBuff(u, 'shcrit', 4); if(G.crown&&G.night?.type==='nt_dragon')break; const ox = u.x, oy = u.y, d = tg.r + u.r + 6; u.x = tg.x - dcos(tg.face) * d; u.y = tg.y - dsin(tg.face) * d; clampB(G, u); if(!G.night?.drake){ u.px = u.x; u.py = u.y } u.face = tg.face; ev(G, { k: 'blink', u: u.id, ox, oy }) } break;
    case 'r_evade': addBuff(u, 'evade', 4 + skb(u, id, 'dur')); break;
    case 'r_exec': { const n = Math.max(1, u.cp || 0); u.cp = 0; khFrontExec(G, u, tg, m, n, empowered); ev(G, { k: 'finish', u: u.id, n }); u.act = 'atk' } break;
    /* —— 天赋学到的 —— */
    case 'w_reflect': addBuff(u, 'reflect', 4); break;
    case 'w_cleave': { khFrontCleave(G, u, tg, m, empowered); u.act = 'atk' } break;
    case 'w_rage': addBuff(u, 'berserk', 10); break;
    case 'pl_shield': addBuff(u, 'immune', 3); break;
    case 'pl_dawn': for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) healU(G, u, p, 420 * m); break;
    case 'pl_judge': { const b = hasBuff(tg, 'seal', u.id), n = b ? b.n : 0, khVerdict = b?.t>0 && n>=3; if (b) b.t = 0; dealDmg(G, u, tg, (200 + 130 * n) * m, {khVerdict}); if (tg.alive) addBuff(tg, 'judged', 8) } break;
    case 'h_pierce': { const a = datan2(tg.y - u.y, tg.x - u.x), cs = dcos(a), sn = dsin(a); for (const e of G.units) if (e.team === 1 && e.alive && !e.reset) { const dx = e.x - u.x, dy = e.y - u.y, al = dx * cs + dy * sn, pe = Math.abs(-dx * sn + dy * cs); if ((empowered && e===tg) || (al > 0 && al < 540 && pe < 26 + e.r)) dealDmg(G, u, e, 450 * m, { phys: 1, crit: empowered?.data?.lethal }) } ev(G, { k: 'pierce', u: u.id, a }); u.act = 'shoot' } break;
    case 'h_bite': { const p = u.pet; if(!(G.crown&&G.night?.type==='nt_dragon')){ p.x = tg.x - dcos(u.face) * (tg.r + 20); p.y = tg.y - dsin(u.face) * (tg.r + 20); } p.act = 'atk'; p.actT = 0; p.tid = tg.id; const wild=empowered?.data?.bite; let khBit=dealDmg(G, u, tg, 220 * m * p.k * (wild?1.5:1), { phys: 1, khFrom:id }); if(khBit<0)khBit=-khBit-1; if((u===G.player||khPartyUnit(G,u))&&khBit>0&&!khPvpG(G))for(const e of t2foes(G,u,tg.x,tg.y,160))if(e!==tg&&e.combat)dealDmg(G,u,e,khBit*.8,{raw:1,khEcho:1,khExtra:1,khOr:1,nocrit:1}); if (tg.alive) addBuff(tg, 'bleed', wild?12:8, { dps: khBiteBleed(u,m), by: u.id, acc: 0 }) } break;
    case 'h_bomb': if(empowered?.data?.trap){khArcTrap(G,u,tg,m,empowered);break} G.proj.push({ id: G.nid++, k: 'meteor', x: tg.x, y: tg.y, px: tg.x, py: tg.y, t: 1, s: u.id, tid: tg.id, dmg: 520 * m * u.pow }); engage(G, tg, u); u.act = 'shoot'; break;
    case 'r_stab': dealDmg(G, u, tg, 235 * m, { phys: 1, melee: 1, crit: behind(u, tg) ? 1 : 0 }); khComboAdd(G, u, 2); u.act = 'atk'; break;
    case 'r_cloud': G.fz.push({ id: G.nid++, k: 'cloud', x: tg.x, y: tg.y, r: 110, t: 8, acc: 0, dmg: 78 * m, thr: 1, by: u.id }); engage(G, tg, u); break;
    case 'r_flurry': addBuff(u, 'flurry', 8); break;
    case 'p_bloom': for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) addBuff(p, 'hot', 10, { hps: 60 * m * u.pow, by: u.id, acc: 0 }); break;
    case 'p_bell': addBuff(tg, 'bell', 5); break;
    case 'p_drain': addBuff(tg, 'drain', 6, { dps: 150 * m * u.pow, by: u.id, acc: 0, leech: .5 }); engage(G, tg, u); break;
    case 'm_pyro': addProj(G, u, tg, 'fire', 620, { dmg: 1300 * m * u.pow * (empowered?.data?.pyro||(empowered?.legacy?KH_PYRO_PROC_DMG:1)), hs: u.flags.hotstreak ? 1 : 0, big: 1, khFrom:id, khDot:'pyro', khDps:60*m*u.pow }); break;
    case 'm_freeze': for (const e of foes(170)) { dealDmg(G, u, e, 420 * m, {}); if (e.kind === 'mob' && e.alive) addBuff(e, 'root', 4); else if (e.alive) addBuff(e, 'slow', 4) } break;
    case 'm_chain': { let cur = tg; const hit = []; for (let i = 0; i < 4 && cur; i++) { dealDmg(G, u, cur, 285 * m, {khThunder:i===0}); hit.push(cur.id); let nx = null, bd = 220; for (const e of G.units) if (e.team === 1 && e.alive && !e.reset && hit.indexOf(e.id) < 0) { const d = dist(cur, e); if (d < bd) { bd = d; nx = e } } cur = nx } ev(G, { k: 'chain', u: u.id, ids: hit }); if(empowered?.data?.echo)khArcEcho(G,u,hit,m) } break;
  }
  if (u.t2) tal2After(G, u, id, tg);      /* 天赋第二层以后：放完技能顺手的事（21_tal2.js） */

  ev(G, { k: 'sk', u: u.id, id, t: tg ? tg.id : 0 });
}

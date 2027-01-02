/* ================= 技能页（帮手「庚」第四轮，2026-12-15） =================
   玩家：「可以让我直接进行技能的选择，可以安排放在相应位置的那种。现在调整，我都不知道技能放在哪个格子。」
   左边画一个跟战斗里一模一样的轮盘（位置照 50_hud.js 的 hudLayout：HUD.btn 七格、HUD.buff 流派爆发，按比例缩小），每格是现在放的技能；
   右边是会的技能：「轮盘上」（小轮盘标着在哪格）、「没带上」、「没学会」（灰的，写几级学 / 天赋哪一系第几层）。下面一条是选中技能的说明。
   操作：点右边一个技能 → 轮盘上的格子亮起来 → 点一格放进去（原来那格的退回「没带上」；本来就在轮盘另一格就两格对调）；
   先点轮盘上的格子、再点右边的技能，也是换进这一格；也能拖：右边拖到格子上，轮盘里格子之间拖着对调。流派爆发固定，不参与换。
   换技能都走 25_char.js 的 barSwap（自己换下的裂锋、挑衅记 lvOff / tkOff，自动上栏的规矩不受影响）。 */
let SKP = { sel: null, t: 0, last: -1 };      // sel：{ k: 'list', id } 选了右边一个技能；{ k: 'slot', i } 选了轮盘一格；{ k: 'buff' } 选了流派爆发。t：刚拖完的时间（拖完松手时浏览器还会补一个点击，这一下不算）。last：刚放进去的那一格（只亮一下、说明写它，不算选中——免得接着点右边又把它换掉）
// 以菜单实际可用宽度计算，兼容旋屏、刘海与小平板。
const skpW = () => LW - SAFE.l - SAFE.r, skpK = () => skpW() >= 800 ? 1 : skpW() >= 700 ? .86 : skpW() >= 615 ? .74 : .66;
function skpWheel() {
  return { cells: SK_WHEEL.map(([x, y, r]) => ({ x, y, r })), buff: SK_BOON };
}
function canSetSkills() {
  if (!G) return true;
  if (G.kind !== 'field' && G.kind !== 'dungeon') return false;
  const p = G.player;
  return G.state === 'play' && p.alive && G.calm >= 4 && !p.cast && !p.queue && !p.chase && !p.dash &&
    !G.seal && !G.input.pull && !G.units.some(e => e.team === 1 && e.alive && e.combat);
}
function skpCommit() {
  SKP.sel = SKP.undo = null;
  if (G) { G.input.press.length = 0; G.input.hold.fill(0); syncHero() }
  sfx('quest', .6); saveGame(); buildMenu();
}
function skpPreset(idx) {
  if (SKD || !canSetSkills() || !selectSkillBar(CH, idx)) return false;
  SKP.last = -1; skpCommit(); return true;
}
function skpFillMain() {
  if (SKD || !canSetSkills()) return false;
  const plan = khMainBarPlan(CH);
  if (!plan.length) return false;
  for (const {slot,id} of plan) barSwap(CH,slot,id);
  SKP.last = plan[0].slot; skpCommit(); return true;
}
/* 每个主修手按的招，从最常按的排起。次数照木桩和三目标的出手统计，输出招后面接位移、打断、保命。
   基础技自己会放，留在主键。近手的是 1、2、3 号格，前三招放那里。 */
const KH_SKILL_USE = {
  warrior: ['w_quake w_bash w_taunt w_charge w_mount w_wall w_reflect', 'w_rend w_cleave w_tear w_charge w_bash w_army', 'w_bloodblade w_rend w_quake w_charge w_bash w_rage'],
  paladin: ['pl_ground pl_hammer pl_light pl_taunt pl_shield pl_ward', 'pl_light pl_dawn pl_ground pl_corona pl_hammer pl_ward', 'pl_judge pl_blade pl_storm pl_ground pl_ray pl_hammer'],
  hunter: ['h_quick h_pierce h_rain h_roll h_conc h_trap', 'h_quick h_bite h_roll h_rain h_conc h_trap', 'h_quick h_bomb h_roll h_locust h_conc h_trap'],
  rogue: ['r_exec r_step r_poison r_phantom r_kick r_stab', 'r_exec r_poison r_step r_cloud r_kick r_evade', 'r_step r_exec r_poison r_flurry r_kick r_evade'],
  priest: ['p_ward p_mend p_prayer p_bloom p_purify p_hot', 'p_ward p_prayer p_mend p_purify p_hot p_bell', 'p_drain p_soulburn p_prayer p_mend p_purify p_hot'],
  mage: ['m_pyro m_ring m_blink m_phoenix m_counter m_ice', 'm_ice m_freeze m_blink m_abyss m_counter m_ring', 'm_chain m_storm m_blink m_counter m_ice m_ring'],
  warlock: ['wl_rot wl_pain wl_soul wl_drain wl_plague wl_hush wl_shell', 'wl_bolt wl_zheng wl_bifang wl_order wl_pounce wl_hush wl_shell']      // 两套栏的推荐位置，一键一格
};
// 出招顺序的一句话。按键写的是推荐位置（1–4 主键，5 天赋键，8 爆发）
const KH_SKILL_HOW = {
  warlock: ['小怪一咒就抽魂。首领挂齐 1、2、3 再按 4，之后哪个亮按哪个，2、3 一起亮先按 2，1 留一次走路时打。换目标按 5 搬咒。',
    '先按 2、3 召副兽，5 突袭，1 攒魄，满了按 4 下令。按 8 之后直接接 4。共鸣时两键选一个，2 打单体，3 打群怪，再按亮起的 5 追击回 2 魄。']
};
const khSkillHow = (ch, ti = khSpec(ch)?.ti ?? (ch.cls === 'warlock' ? khWlTi(ch) : -1)) => KH_SKILL_HOW[ch.cls]?.[ti] || '';
// 除了这一系还有几系，说明里都用这个叫法
const khSideN = cls => TREE[cls].length > 2 ? '其他两系' : '另一系';
// 当前这套栏按常用排好的样子，只算不改。表里没有的招跟在后面，空位放最后
function khBarOrder(ch) {
  if (ch.cls === 'warlock') {      // 推荐位置是固定的，没学会的那格留空
    const want = KH_SKILL_USE.warlock[khWlTi(ch)].split(' ').map(id => ch.bar.includes(id) ? id : '');
    return ch.bar.every(id => !id || want.includes(id)) ? want : ch.bar.slice();
  }
  const use = (KH_SKILL_USE[ch.cls]?.[khSpec(ch)?.ti] || '').split(' '), base = CLS[ch.cls].sk[0];
  if (use.length < 2) return ch.bar.slice();
  const rank = id => !id ? 99 : id === base ? -1 : use.includes(id) ? use.indexOf(id) : 50;
  return ch.bar.map((id, i) => [id, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(x => x[0]);
}
function skpSortBar() {
  if (SKD || !canSetSkills()) return false;
  const want = khBarOrder(CH), old = khTalCopy(CH);
  if (want.join() === CH.bar.join()) return false;
  want.forEach((id, i) => { if (id && CH.bar[i] !== id) barSwap(CH, i, id) });
  SKP.last = -1; skpCommit(); SKP.undo = old; buildMenu(); return true;
}
function skpUndoBar() {
  if (SKD || !canSetSkills() || !SKP.undo) return false;
  khTalPut(CH, SKP.undo); SKP.last = -1; skpCommit(); return true;
}
/* 小轮盘：右边「轮盘上」的技能角上标着它在哪一格 */
function skpMini(i) {
  const { cells } = skpWheel(), k = .087, ox = 19, oy = 14;
  return '<svg class="skm" viewBox="0 0 26 18" width="31" height="21">' + cells.map((c, j) => '<circle cx="' + (ox + c.x * k).toFixed(1) + '" cy="' + (oy + c.y * k).toFixed(1) + '" r="' + (c.r * k * (j === i ? 1.25 : 1)).toFixed(1) + '" fill="' + (j === i ? '#ffd766' : 'rgba(232,216,172,.28)') + '"' + (j === i ? ' stroke="#3a2a10" stroke-width=".6"' : '') + '/>').join('') + '</svg>';
}
/* 还没学会的写什么：基础技能、等级技能写几级；天赋技能写哪一系第几层（主修规矩锁着的加一把锁） */
function skpNotYet(id) {
  if (id==='w_tear') return { s:'主修破阵', l:'破阵投入至少 5 点并设为主修后学会', lock:true };
  if (CH.cls === 'warlock' && SK[id].wl !== undefined && SK[id].wl !== khWlTi(CH)) { const n = TREE.warlock[SK[id].wl].n; return { s:'主修'+n, l:'主修'+n+'后换成这一套，格子位置不变' } }
  if (KH_RET_SKILLS.includes(id)) return { s:'主修惩戒', l:'惩戒投入至少 5 点并设为主修后学会', lock:true };
  const t = TAL_LEARN[CH.cls + ':' + id];
  if (t) { const ly = '第' + TAL_LAYER_N[t.row || 0] + '层'; return { s: TREE[CH.cls][t.tree].n + ' ' + ly.replace('第', ''), l: '天赋：' + TREE[CH.cls][t.tree].n + ' ' + ly, lock: (typeof talRuleLock === 'function' ? talRuleLock : () => false)(CH, t) } }
  return { s: SK[id].lv + ' 级', l: SK[id].lv + ' 级学会' };
}
function skpLists() {
  const C = CLS[CH.cls], known = knownSkills(CH).filter(id => SK[id].lv <= CH.lv), onBar = CH.bar.slice();
  const spare = known.filter(id => onBar.indexOf(id) < 0);
  const all = C.sk.concat(LV_SK[CH.cls] || []); for (const id in TAL) { const t = TAL[id]; if (t.cls === CH.cls && t.learn && all.indexOf(t.learn) < 0) all.push(t.learn) }
  if (CH.cls === 'paladin') all.push(...KH_RET_SKILLS);
  if (CH.cls === 'warrior') all.push('w_tear');
  if (CH.cls === 'warlock') {      // 两系各一套：先列这一系还差的，再列另一系那五招
    const ti = khWlTi(CH);
    return { onBar, spare, no: KH_WL_KIT[ti].concat(KH_WL_BASE).filter(id => known.indexOf(id) < 0).concat(KH_WL_KIT[1 - ti]), known };
  }
  const no = all.filter(id => known.indexOf(id) < 0);
  return { onBar, spare, no, known };
}
/* 说明那一条：读条、冷却、耗多少、能不能打断，再一句话；最后一行是现在能干什么 */
// 技能页预览无临时增益、无连携触发的手动 PvE 数值。用独立状态，不能消耗战斗中的叠层。
function skpSkillText(id,st) {
  const f=st.flags, d=SK[id].d.replace(/^读条 [\d.]+ 秒，/,'');
  // 护盾写实得的数：装等加成进战斗才乘，护佑套装的护盾加成也算上，写法照 khV2MenuCost
  const pow=st.pow, u={...st,alive:true};
  const ward=(key='p_ward')=>700*(1+skb(st,'p_ward','dmg'))*pow*khSuWardMul({kind:'field',state:'play',player:u,byId:{}},u,key)*(f.khBranch?khPathPower(st,f.khBranch-1).ward:1);
  switch(id){
    case 'pl_strike': if(f.khBranch===1)return d+'主修守誓时，野外和副本中出手更勤，每下伤害只有七成。';break;
    case 'w_slash': return '近身一刀，涨 '+ +(10*(1+st.rageK)).toFixed(1)+' 点怒气，很招仇恨。'+(f.sunder?'命中叠一层破甲。':'');
    case 'w_charge': return '冲到目标面前，涨 '+ +(20*(1+st.rageK)).toFixed(1)+' 点怒气。'+(f.t_chargesunder&&f.sunder?'撞上后叠两层破甲。':'');
    case 'w_bash': return (f.t_bashaoe?TAL.w17.d+'。':d)+(f.t_bastion?'命中后 6 秒减伤 '+4*f.t_bastion+'%。':'');
    case 'w_taunt': case 'pl_taunt': {
      const own=id==='w_taunt'&&f.t_throwtaunt?TAL.w19.d+'。':d;
      return f.khBranch===1?own+'当坦克时，副本和团本里每 20 秒一次变成「'+KH_BIND_NAME[st.cls||CH.cls]+'」：460 码内已开打的小怪全部拽到身前，打你 6 秒。团本首领开打后不聚。':own
    }
    case 'w_quake': if(f.t_tripquake)return TAL.w39.d+'。';break;
    case 'w_rend': {
      const rule=KH_WAR_PHASE[f.khBranch];
      return '近身一刀，只占公共冷却。'+(f.sunder?'叠 1 层破甲。':'')+(f.fury?'暴击率提高 10%。':'')+
      (rule?SK.w_execute.d+'首领生命 ≥30% 时，常规攻击和流血伤害降低 '+rule.early+'%，猝死斩杀不减。低于 30% / 20% / 10% 时，常规伤害恢复，斩杀直接伤害分别提高 '+rule.execute.join('% / ')+'%，只取最高档。':'主修破阵或狂澜后，裂锋可变为斩杀。')+
      (st.role==='dps'&&st.lv>=WAR_OVF.lv?'怒溢在怒气至少 '+WAR_OVF.at+' 时让普攻额外消耗 '+WAR_OVF.cost+' 怒气追加一击。':'');
    }
    case 'w_cleave': if(f.t_sweep)return TAL.w29.d+'。';break;
    case 'pl_ward': return '给自己或队友一层护盾，吸收 '+Math.round(900*pow)+' 伤害，持续 8 秒。';
    case 'pl_light': return d+(f.khBranch===2?'每 '+KH_LIGHT_CURE+' 秒一次，顺手解掉目标身上的疫潮。':'')+(f.t_overflow?TAL.l27.d+'。':'');
    case 'pl_ground': if(f.t_holyspring)return '在指定队友或生命比例最低者脚下涌出圣泉，泉中的队友持续回血 8 秒。';if(f.t_followground)return '圣火跟随你移动 8 秒，范围内的敌人持续受伤。';break;
    case 'pl_judge': return d+(f.t_sealburst?TAL.l37.d+'。':'');
    case 'pl_taunt': if(f.t_masstaunt)return '喝令周围敌人和当前目标攻击你 5 秒，仇恨拉到最高。';break;
    case 'pl_shield': if(f.t_returnlight)return TAL.l1b.d+'。';break;
    case 'p_prayer':
      if(f.t_hexflame)return '对目标周围 150 码内的敌人造成伤害，留下持续 8 秒的灼痕。';
      if(f.t_prayershield)return '为附近队友各套一层护盾，吸收 '+Math.round(ward('p_prayer')*.4)+' 伤害，持续 12 秒。';
      return d+(f.t_rebirth?TAL.p17.d+'。':'');
    case 'p_ward':
      if(f.t_sprout)return '种下春芽，持续回血 12 秒。队友生命低于一半时立即绽开，恢复大量生命。';
      return '给队友一层护盾，吸收 '+Math.round(ward())+' 伤害，持续 12 秒。'+(f.t_massward?'每第 5 次施放，附近其他队友各得六成护盾。':'');
    case 'p_bloom': if(f.t_grove)return '种下灵木，200 码内队友持续回血 12 秒，每秒攒一层春意。';break;
    case 'p_hot': return (8+skb(st,id,'dur'))+' 秒内持续回血，走位时也能放。';
    case 'p_bell': return d+(f.t_massbell?TAL.p2b.d+'。':'');
    case 'm_pyro': return d+(f.t_chase?TAL.m17.d+'。':'');
    case 'm_ring': if(f.t_firering)return '在 460 码内的目标处引爆炎环，无目标时在脚下施放。范围内敌人灼烧 4 秒。'+(f.hotstreak?'可触发焰心。':'');break;
    case 'm_bolt': if(f.t_frostbolt)return '发射寒弹，命中附带寒气，并使小怪减速 3 秒。伤害不高，主要用来攒玄霜。';if(f.khBranch===3)return '主修雷系时，野外和副本中伤害只有七成，主要用来叠充能。';break;
    case 'm_counter': if(f.t_thunderlock)return '打断并降雷，定住小怪 3 秒，对首领改为减速。'+(f.charge?'断掉读条时立即叠满充能。':'');break;
    case 'm_blink': return d+(f.t_firetrail?'原地留火 4 秒。':f.t_blinkguard?'接下来 3 秒减伤 '+8*f.t_blinkguard+'%。':'');
    case 'm_ice': return d+(f.t_frostbolt&&f.khBranch===2?'寒魄让它的伤害提高六成，带着玄霜时翻倍。':'')+(f.t_iceshard?'强化冰刺伤害提高 '+15*f.t_iceshard+'%。':'')+(f.t_icesplit?TAL.m27.d+'。':'');
    case 'm_chain': return d+(f.t_conduct?'带有充能时伤害提高 '+8*f.t_conduct+'%。':'');
    case 'h_aim': return d+(f.t_hundred?TAL.h1b.d+'。':'');
    case 'h_quick': if(f.t_twinshot)return TAL.h39.d+'。';break;
    case 'h_conc': if(f.t_petintr)return TAL.h29.d+'。';break;
    case 'h_bite': return d+(f.t_beastking?'附近敌人也会流血。':'')+(f.t_bitebleed?'流血伤害提高 '+10*f.t_bitebleed+'%。':'');
    case 'h_roll': return d+(f.t_rollshot?'下一发瞄射瞬发。':'');
    case 'h_rain': if(f.t_followrain)return '箭雨跟随目标移动，持续 4 秒。';break;
    case 'h_bomb': return d+(f.t_toxicburst?TAL.h37.d+'。':'');
    case 'r_cut': if(f.t_windblade)return '攻击身前所有敌人，获得 1 个连击点。';if(f.t_backcut)return d+'背后出手多得 1 个连击点。';break;
    case 'r_exec': return d+(f.t_windblade||f.t_backcut?'溅射附近最多 3 个交战目标，各五成基础伤害。':'');
    case 'r_step': return d+(khShadowCrit(f)?'4 秒内暴击率提高 '+Math.round(khShadowCrit(f)*100)+'%。':'')+(f.t_poisonstep?'给目标和周围敌人叠一层毒。':'');
    case 'r_evade': return (4+skb(st,id,'dur'))+' 秒内躲开所有近身攻击。';
    case 'r_cloud': if(f.t_plaguebody)return '随身毒雾持续 8 秒，对范围内敌人持续造成伤害并叠毒。';break;
    case 'r_flurry': if(f.t_windshadow)return '12 秒内技能不耗能量，伤害提高 12%。近战必定暴击，手动出招会绕背。';break;
  }
  return d;
}
function skpDesc(id, st, note, hint) {
  const C = CLS[CH.cls], sk = SK[id]; if (!sk) return '<div class="skd skpd"><div><h4>空位</h4><p>' + hint + '。升级或点天赋学会新技能后，也能放进空位。</p></div></div>';
  if(sk.burst) {
    const passive=SK[C.buff], ready=CH.lv>=sk.lv, tr=TREE[CH.cls][sk.ti];
    const detail=passive.d;
    return '<div class="skd skpd khBurstDesc">'+cvs('data-sk="'+id+'"'+(ready?'':' data-col="#6a645a"'),48)+
      '<div><h4>'+sk.n+'<em>'+tr.n+'系爆发 · '+(ready?'轮盘顶端 / 8':sk.lv+' 级解锁')+' · '+sk.dur+' 秒 · 冷却 '+sk.cd+' 秒</em></h4>'+
      '<p>'+sk.d+'</p><p class="khBurstAura"><b>被动 · '+passive.n+'</b> '+detail+(ready?'自动续期。':passive.lv+' 级自动生效。')+
      ' <button class="khSkillRead" data-khfocus="1">查看各系爆发 〉</button></p></div></div>';
  }
  const ct=tal2Cast(null,{flags:st.flags,t2s:{},buffs:[]},id,skv(st,id,'cast'))*(st.sec?.speed||1);
  const cd=skv(st,id,'cd')-(id==='pl_strike'&&st.flags.khBranch===1?KH_QUICK.cut:0), co=khV2MenuCost(st,id,Math.round(khFireCost(st,id,skv(st,id,'cost'))*(id==='pl_light'?khLightCostK(st):1)));
  return '<div class="skd skpd">' + cvs(khSkAttr(id,st.flags) + (note ? ' data-col="#6a645a"' : ''), 52) + '<div><h4>' + khBarName(id,sk,st.flags) + (note ? '<em>' + note + '</em>' : '') + '</h4><div class="rws">' +
    '<span class="rw">' + cvs('data-ui="cast"', 16) + (ct ? '读条 ' + +ct.toFixed(2) + ' 秒' : '瞬发') + '</span>' + (cd ? '<span class="rw">' + cvs('data-ui="time"', 16) + '冷却 ' + +cd.toFixed(1) + ' 秒</span>' : '') +
    (co ? '<span class="rw">' + cvs('data-ui="pot" data-col="' + C.res.col + '"', 16) + co + ' ' + (CH.cls === 'warlock' ? '魄' : C.res.n) + '</span>' : '') + (sk.intr ? '<span class="rw gold">' + cvs('data-ic="counter" data-col="#ffd766"', 16) + '能打断</span>' : '') +
    (hint ? '<span class="skph">' + hint + '</span>' : '') + '</div><p>' + skpSkillText(id,st) + khPathSkillDesc(id) + '</p></div></div>';
}
function skPageHtml(st) {
  const C = CLS[CH.cls], { cells, buff } = skpWheel(), L = skpLists(), k = Math.min(skpK(),(LH-234)/197), editable = canSetSkills();
  if (SKP.owner !== CH.id) { SKP.owner = CH.id; SKP.sel = SKP.undo = null; SKP.last = -1 }
  const S = SKP.sel;
  const pickId = editable && S && S.k === 'list' && L.known.indexOf(S.id) >= 0 && !SK[S.id].buff ? S.id : '', slotSel = S && S.k === 'slot' ? S.i : -1;
  /* 轮盘：外框按七格加爆发算出来 */
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of cells.concat([buff])) { x0 = Math.min(x0, c.x - c.r); x1 = Math.max(x1, c.x + c.r); y0 = Math.min(y0, c.y - c.r); y1 = Math.max(y1, c.y + c.r) }
  const pad = 8, W = (x1 - x0) * k + pad * 2, H = (y1 - y0) * k + pad * 2 + 6, px = c => (c.x - x0) * k + pad, py = c => (c.y - y0) * k + pad;
  const cell = (c, i) => { const id = CH.bar[i], sk = SK[id], d = c.r * 2 * k, on = sk && sk.lv <= CH.lv, tgt = pickId && CH.bar[i] !== pickId;
    return '<button class="whc' + (!sk ? ' empty' : '') + (i === 0 ? ' big' : '') + (slotSel === i ? ' on' : '') + (tgt ? ' tgt' : '') + (pickId && CH.bar[i] === pickId ? ' cur' : '') + (!S && SKP.last === i ? ' just' : '') + '" data-slot="' + i + '" style="left:' + (px(c) - d / 2) + 'px;top:' + (py(c) - d / 2) + 'px;width:' + d + 'px;height:' + d + 'px">' +
      (sk ? cvs(khSkAttr(id,st.flags) + (on ? '' : ' data-col="#6a645a"'), Math.round(d)) + '<b>' + khBarName(id,sk,st.flags) + '</b>' + (on ? '' : '<i>' + sk.lv + '级</i>') : '<i>空位</i>') + '</button>' };
  const bid = khBurstId(CH), bd = buff.r * 2 * k;
  const sets = '<div class="sksets">' + ['日常', '副本'].map((name, i) =>
    '<button data-preset="' + i + '" aria-pressed="' + ((CH.barSet || 0) === i) + '"' + (editable ? '' : ' disabled') + '>' + name + '</button>').join('') +
    (!editable ? '<span>脱战后可调</span>' : SKP.undo ? '<button data-unsort>撤回</button>' : khBarOrder(CH).join() !== CH.bar.join() ? '<button data-sortbar>按常用排</button>' : '<span>技能方案</span>') + '</div>';
  const wheel = '<div class="whl" style="width:' + W + 'px;height:' + H + 'px">' + cells.map(cell).join('') +
    (bid ? '<button class="whc fix' + (S && S.k === 'buff' ? ' on' : '') + '" data-buff="1" aria-label="主修爆发 · ' + SK[bid].n + '" style="left:' + (px(buff) - bd / 2) + 'px;top:' + (py(buff) - bd / 2) + 'px;width:' + bd + 'px;height:' + bd + 'px">' + cvs('data-sk="' + bid + '"' + (SK[bid].lv <= CH.lv ? '' : ' data-col="#6a645a"'), Math.round(bd)) + '<b>' + (CH.lv<SK[bid].lv?SK[bid].lv+'级':SK[bid].n) + '</b></button>' : '') + '</div>';
  const need = khPathNeed(khSpec(CH));
  const tile = (id, kind) => { const sk = SK[id], ny = kind === 'no' ? skpNotYet(id) : null, i = CH.bar.indexOf(id);
    return '<button class="skt ' + (kind === 'on' ? 'placed' : kind) + (need.ids.includes(id) ? ' khCore' : '') + (pickId === id || (S && S.k === 'list' && S.id === id) ? ' on' : '') + '" data-id="' + id + '"' + (kind !== 'no' ? ' data-drag="1"' : '') + '>' + cvs(khSkAttr(id,st.flags) + (kind === 'no' ? ' data-col="#6a645a"' : ''), 34) + '<b>' + khBarName(id,sk,st.flags) + '</b>' +
      (kind === 'on' ? skpMini(i) : kind === 'spare' ? '<i>没带上</i>' : '<i>' + (ny.lock ? cvs('data-ui="lock"', 10) : '') + ny.s + '</i>') + '</button>' };
  const grp = (n, ids, kind) => ids.length ? '<div class="skg ' + kind + '"><h6>' + n + '</h6><div class="skl">' + ids.map(id => tile(id, kind)).join('') + '</div></div>' : '';
  const list = '<div class="skr">' + khPathStrip(need) + grp('轮盘上', L.onBar.filter(id => SK[id] && SK[id].lv <= CH.lv), 'on') + grp('没带上', L.spare, 'spare') + grp('没学会', L.no.filter(id => CH.bar.indexOf(id) < 0 || SK[id].lv > CH.lv).filter((id, j, a) => a.indexOf(id) === j), 'no') + '</div>';
  /* 说明：选了什么就说什么；什么都没选就说主键 */
  let did = CH.bar[0], note = '', hint = '';
  if (S && S.k === 'list' && SK[S.id]) { did = S.id; if (L.known.indexOf(did) < 0) note = skpNotYet(did).l; else hint = '点轮盘上亮的格子放进去，或者直接拖过去' }
  else if (slotSel >= 0) { did = CH.bar[slotSel]; hint = '点右边的技能，换进这一格'; if (SK[did] && SK[did].lv > CH.lv) note = SK[did].lv + ' 级学会' }
  else if (S && S.k === 'buff') { did = bid }
  else if (SKP.undo) hint = '最常按的三招挪到拇指边上了，不顺手就撤回';
  else if (SKP.last >= 0 && SK[CH.bar[SKP.last]]) { did = CH.bar[SKP.last]; hint = '放好了。接着点右边的技能再点格子，或者直接拖' }
  else hint = '点右边的技能再点格子，或者直接拖过去';
  if (!editable) hint = '战斗中仅可查看，脱战后可调整技能或切换方案';
  else if (slotSel >= 0) hint = '按键 ' + (slotSel + 1) + ' / ' + 'JKLUIOP'[slotSel] + ' · ' + hint;
  return '<div class="skp' + (skpW() < 760 ? ' narrow' : '') + '"><div class="skw">' + sets + wheel + '</div>' + list + '</div>' + skpDesc(did, st, note, hint);
}
/* 放进去：id 放到第 i 格（本来在轮盘另一格就两格对调），存档、同步到战斗里，选中那一格 */
function skpPut(i, id) {
  if (!canSetSkills() || !SK[id] || SK[id].buff || i < 0 || i >= CH.bar.length) return false;
  if (CH.bar[i] === id) { SKP.sel = null; SKP.last = i; buildMenu(); return false }
  if (!barSwap(CH, i, id)) return false;
  SKP.last = i; skpCommit(); return true;
}
function skPageBind(B) {
  if (MENU_TAB !== 'skill') return;
  const fresh = () => !SKP.t || performance.now() - SKP.t > 200, editable = canSetSkills();
  for (const b of B.querySelectorAll('[data-preset]')) b.onclick = () => { if (fresh()) skpPreset(+b.dataset.preset) };
  for (const b of B.querySelectorAll('[data-fillmain]')) b.onclick = () => { if (fresh()) skpFillMain() };
  for (const b of B.querySelectorAll('[data-sortbar]')) b.onclick = () => { if (fresh()) skpSortBar() };
  for (const b of B.querySelectorAll('[data-unsort]')) b.onclick = () => { if (fresh()) skpUndoBar() };
  for (const b of B.querySelectorAll('.whc[data-slot]')) b.onclick = () => { if (!fresh()) return; const i = +b.dataset.slot, S = SKP.sel;
    if (editable && S && S.k === 'list' && SK[S.id] && knownSkills(CH).indexOf(S.id) >= 0 && SK[S.id].lv <= CH.lv && !SK[S.id].buff) { skpPut(i, S.id); return }
    sfx('click'); SKP.last = -1; SKP.sel = S && S.k === 'slot' && S.i === i ? null : { k: 'slot', i }; buildMenu() };
  for (const b of B.querySelectorAll('[data-buff]')) b.onclick = () => { if (!fresh()) return; sfx('click'); SKP.last = -1; SKP.sel = { k: 'buff' }; buildMenu() };
  for (const b of B.querySelectorAll('.skt')) b.onclick = () => { if (!fresh()) return; const id = b.dataset.id, S = SKP.sel;
    if (editable && S && S.k === 'slot' && b.dataset.drag) { skpPut(S.i, id); return }
    sfx('click'); SKP.last = -1; SKP.sel = S && S.k === 'list' && S.id === id ? null : { k: 'list', id }; buildMenu() };
  if (editable) for (const b of B.querySelectorAll('.skt[data-drag], .whc[data-slot]')) b.onpointerdown = e => skpDragStart(e, b);
}
/* —— 拖：按下记起点，挪开 8 像素以上才算拖；拖着的图跟着手指（竖屏时整块转了 90 度，换成 #app 里的坐标），松手在哪一格就放哪一格 —— */
let SKD = null;
const skpLocal = e => ROT ? { x: e.clientY, y: window.innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
function skpDragStart(e, b) {
  if (SKD || (e.button !== undefined && e.button > 0)) return;
  const slot = b.dataset.slot !== undefined ? +b.dataset.slot : -1, id = slot >= 0 ? CH.bar[slot] : b.dataset.id; if (!SK[id] || SK[id].lv > CH.lv) return;
  SKD = { pid: e.pointerId, x: e.clientX, y: e.clientY, slot, id, on: false, ghost: null, over: -1 };
  window.addEventListener('pointermove', skpDragMove); window.addEventListener('pointerup', skpDragEnd); window.addEventListener('pointercancel', skpDragEnd);
}
function skpOver(e) { const el = document.elementFromPoint(e.clientX, e.clientY), c = el && el.closest ? el.closest('.whc[data-slot]') : null; return c ? +c.dataset.slot : -1 }
function skpDragMove(e) {
  const D = SKD; if (!D || e.pointerId !== D.pid) return;
  if (!D.on) { if (Math.hypot(e.clientX - D.x, e.clientY - D.y) < 8) return; D.on = true;
    const g = document.createElement('div'); g.className = 'skghost'; g.innerHTML = cvs(khSkAttr(D.id,charStats(CH).flags), 46) + '<b>' + khBarName(D.id,SK[D.id],charStats(CH).flags) + '</b>'; paintIcons(g); $('#app').appendChild(g); D.ghost = g;
    const W = $('.whl'); if (W) { W.classList.add('drag'); for (const c of W.querySelectorAll('.whc[data-slot]')) if (+c.dataset.slot !== D.slot) c.classList.add('tgt') } }
  e.preventDefault(); const p = skpLocal(e); D.ghost.style.left = p.x + 'px'; D.ghost.style.top = p.y + 'px';
  const o = skpOver(e); if (o !== D.over) { for (const c of document.querySelectorAll('.whc.hov')) c.classList.remove('hov'); const c = o >= 0 ? document.querySelector('.whc[data-slot="' + o + '"]') : null; if (c && o !== D.slot) c.classList.add('hov'); D.over = o }
}
function skpDragEnd(e) {
  const D = SKD; if (!D || e.pointerId !== D.pid) return; SKD = null;
  window.removeEventListener('pointermove', skpDragMove); window.removeEventListener('pointerup', skpDragEnd); window.removeEventListener('pointercancel', skpDragEnd);
  if (!D.on) return;
  SKP.t = performance.now(); if (D.ghost) D.ghost.remove();
  const o = e.type === 'pointerup' ? skpOver(e) : -1;
  if (MENU_TAB !== 'skill' || SCREEN !== 'menu') return;
  if (o >= 0 && o !== D.slot && SK[D.id].lv <= CH.lv) skpPut(o, D.id); else buildMenu();
}
if (typeof document !== 'undefined') document.head.insertAdjacentHTML('beforeend', '<style id="skpcss">' +
  '.skp{flex:1;min-height:0;display:flex;gap:10px}' +
  '.skw{flex:0 0 auto;display:flex;flex-direction:column;gap:3px;align-items:center;justify-content:center;border:1px solid #3a342c;border-radius:3px;background:radial-gradient(ellipse at 70% 70%,rgba(184,154,85,.1),rgba(10,9,8,.45) 70%);padding:0 6px}' +
  '.sksets{display:flex;align-items:center;gap:4px}.sksets span{font-size:10px;margin-left:4px;color:#a89f8c}.sksets button{padding:3px 11px;min-height:28px;background:#171410;border:1px solid #504332;border-radius:3px;color:#bfb29a;font:600 13px var(--serif);letter-spacing:2px}.sksets button[aria-pressed=true]{background:#382b17;border-color:#b89a55;color:#f6d58b}.sksets button:disabled{opacity:.7}.sksets :is([data-sortbar],[data-unsort]){margin-left:4px;padding:3px 8px;font-size:12px;letter-spacing:0;color:#ffdf94;border-color:#af8d4a}.whl .whc.empty{background:#191715;border:1px dashed #695a41}' +
  '.whl{position:relative}.whl .whc{position:absolute;padding:0;border:0;background:none;border-radius:50%;touch-action:none;-webkit-user-select:none;user-select:none}' +
  '.whc canvas{display:block;border-radius:50%;pointer-events:none}.whc b{position:absolute;left:50%;bottom:-2px;transform:translateX(-50%);white-space:nowrap;font:700 10.5px var(--serif);color:#fff6dc;text-shadow:0 0 2px #000,0 0 3px #000,0 1px 2px #000;pointer-events:none}.whc.big b{font-size:12px;bottom:0}' +
  '.whc i{position:absolute;left:0;right:0;top:36%;text-align:center;font:700 10px var(--num);font-style:normal;color:#d8cdb4;text-shadow:0 0 3px #000;pointer-events:none}' +
  '.whc[data-slot]::after{content:"";position:absolute;inset:-6px;border-radius:50%}' +      /* 点的范围比圆大一圈，小屏上不难点 */
  '.whc.fix b{color:#ffe3a2}.whc.fix::after{content:"";position:absolute;inset:-2px;border-radius:50%;border:1px solid #dbaa5a;box-shadow:0 0 6px #ba7e3440}' +
  '.whc.on::before{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid #ffd766;box-shadow:0 0 10px rgba(255,214,102,.6)}' +
  '.whc.tgt::before{content:"";position:absolute;inset:-5px;border-radius:50%;border:2px solid rgba(255,214,102,.85);box-shadow:0 0 12px rgba(255,214,102,.55);animation:skpu 1s ease-in-out infinite}' +
  '.whc.cur::before{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px dashed #b89a55}' +
  '.whc.hov::before{inset:-7px;border-color:#fff3b8;box-shadow:0 0 18px rgba(255,236,160,.95);animation:none}' +
  '.whc.just::before{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(160,230,140,.9);box-shadow:0 0 12px rgba(160,230,140,.55);animation:skpj 1.2s ease-out forwards}@keyframes skpj{0%{transform:scale(1.25);opacity:1}100%{transform:scale(1);opacity:.35}}' +
  '@keyframes skpu{0%,100%{opacity:.55}50%{opacity:1}}' +
  '.skr{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;overflow-y:auto;overflow-x:hidden}' +
  '.skg{display:flex;align-items:stretch;gap:5px}.skg h6{flex:0 0 14px;margin:0;writing-mode:vertical-rl;font:600 10.5px var(--serif);letter-spacing:2px;color:#8a8272;text-align:center;border-right:1px solid #3a342c;padding-right:2px}' +
  '.skg.on h6{color:#d8b464}.skl{flex:1;display:flex;flex-wrap:wrap;gap:4px}' +
  '.skt{position:relative;width:54px;height:64px;padding:4px 0 0;display:flex;flex-direction:column;align-items:center;gap:1px;border:1px solid #3a342c;border-radius:3px;background:rgba(10,9,8,.45);color:#e8d8ac;font:inherit;touch-action:none;-webkit-user-select:none;user-select:none}' +
  '.skt canvas{pointer-events:none}.skt b{font:600 11px var(--serif);white-space:nowrap;pointer-events:none}.skt i{font-size:9.5px;font-style:normal;color:#8a8272;white-space:nowrap;display:flex;align-items:center;gap:1px;pointer-events:none}' +
  '.skt.spare{border-style:dashed}.skt.spare i{color:#d8b464}.skt.no{opacity:.7;touch-action:pan-x pan-y}.skt.no b{color:#8a8272}' +
  '.skp.narrow .skt{width:49px}.skp.narrow .skg h6{flex-basis:12px;font-size:10px}.skp.narrow .skl{gap:3px}' +
  '.skg.on .skl{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));align-content:start}.skp .skg.on .skt{min-width:0;width:100%;max-width:54px}.skg.on b{max-width:100%;overflow:hidden;text-overflow:ellipsis}' +
  '.skt.on{border-color:#ffd766;background:rgba(60,48,20,.7);box-shadow:0 0 8px rgba(255,214,102,.4)}' +
  '.skt .skm{position:absolute;right:1px;top:1px;pointer-events:none}' +
  '.skpd{flex:0 0 auto;max-height:98px;overflow-y:auto;touch-action:pan-x pan-y;align-items:flex-start;margin-top:6px;padding:6px 12px;gap:12px;font-size:12px}.skpd h4{font-size:16px;margin-bottom:3px}.skpd p{margin:4px 0 0;line-height:1.45}.skph{margin-left:auto;color:#d8b464;font-size:11.5px}' +
  '.skghost{position:absolute;z-index:99;pointer-events:none;transform:translate(-50%,-60%);display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 4px 8px rgba(0,0,0,.7))}.skghost canvas{border-radius:50%;box-shadow:0 0 0 2px #ffd766}.skghost b{font:700 11px var(--serif);color:#fff6dc;text-shadow:0 0 3px #000}' +
  '.whl.drag .whc.tgt::before{animation-duration:.6s}' +
  '</style>');

/* 流派说明只在打开菜单或换页时生成。查看的树不等于生效主系。 */
const KH_PATH_UI = { ch:null, read:false };
function khPathOwner() {
  if (KH_PATH_UI.ch===CH) return;
  KH_PATH_UI.ch=CH; KH_PATH_UI.read=false; TAL_TREE=-1; TAL_SEL='';
}
function khPathName(main) {
  return main ? TREE[CH.cls][main.ti].n+' · '+main.d.name : CH.cls==='warlock' ? TREE.warlock[khWlTi(CH)].n+' · 未定主修' : '职业 · '+khProcInfo(CH.cls).name;
}
/* 五人本和团本都在入场时分配职责。用同一套自动选系规则预判，绝不先改真档再撤销。 */
function khPathRoleOK(action,value) {
  if (G?.kind!=='dungeon') return true;
  const trial={cls:CH.cls,tal:CH.tal,khMain:CH.khMain};
  if (action==='reset') {trial.tal={}; delete trial.khMain}
  else if (action==='fill') Object.assign(trial,{tal:value.tal,khMain:value.khMain});
  else if (action==='add') trial.tal={...CH.tal,[value]:(CH.tal[value]||0)+1};
  else if (!khMainSet(trial,value)) return false;
  return roleOfChar(trial)===roleOf(G.player);
}
function khPathPartyTip() {
  if (G?.kind!=='dungeon' || !TREE[CH.cls].some(t=>t.role && t.role!==roleOf(G.player))) return '';
  return '本次副本担任'+ROLE_N[roleOf(G.player)]+'。脱战可切同职责主修，改换职责请先回城。';
}
// 刚点满的那一次。没离开菜单前能整个撤回，也能一点点减掉再加，都不另花钱
let KH_TAL_BACK=null;
// 看着哪一系就点满哪一系。主修已经点到头了就不出这个键
function khTalFillButton(main,editable) {
  if (KH_TAL_BACK?.ch===CH) return '<button id="tback" class="btn sm khSetMain">撤回</button>';
  const ti=talTreeNow(), plan=khTalPlan(CH,ti);
  if (!plan || main?.ti===ti && !talLeft(CH) && talSpent({cls:CH.cls,tal:plan.kit.tal},ti)===talSpent(CH,ti)) return '';
  const lack=plan.cost-CH.gold, ok=editable && lack<=0 && khPathRoleOK('fill',plan.kit);
  return '<button id="tfill" class="btn sm khSetMain" data-ti="'+ti+'"'+(ok?'':' disabled')+'>一键点满'+TREE[CH.cls][ti].n+
    (lack>0?' · 差 '+lack+' 金':plan.cost?' · '+plan.cost+' 金':'')+'</button>';
}
function khTalFill(ti) {
  const plan=canSetSkills() && khTalPlan(CH,ti);
  if (!plan || CH.gold<plan.cost || !khPathRoleOK('fill',plan.kit)) return sfx('fail');
  const old={ch:CH,cost:plan.cost,kit:khTalCopy(CH)};
  CH.gold-=plan.cost; khTalPut(CH,plan.kit); KH_TAL_BACK=old;
  TAL_TREE=ti; TAL_SEL=''; khChime('talent'); khTalDone();
}
function khTalUndo() {
  const old=KH_TAL_BACK;
  if (old?.ch!==CH || !canSetSkills() || !khPathRoleOK('fill',old.kit)) return sfx('fail');
  CH.gold+=old.cost; khTalPut(CH,old.kit); KH_TAL_BACK=null;
  TAL_TREE=-1; TAL_SEL=''; sfx('coin'); khTalDone();
}
function khTalDone() {
  khFollowOrange(); saveGame();
  if (G) { G.input.press.length=0; G.input.hold.fill(0); syncHero() }
  buildMenu();
}
function khPathHead(main,editable) {
  const role=roleOfChar(CH), cost=respecCost(CH), read=KH_PATH_UI.read, reset=khPathRoleOK('reset');
  return '<div class="khPathHead"><div><button data-khread="0" aria-pressed="'+!read+'">天赋加点</button><button data-khread="1" aria-pressed="'+read+'">主修与爆发</button></div>'+
    '<span class="role r-'+role+'">'+ROLE_N[role]+'</span><span class="khPathNow">'+(main ? (talDeepTree(CH)>=0?'':main.manual?'指定':'自动')+'主修 · '+TREE[CH.cls][main.ti].n : khPathName(main))+'</span>'+
    '<span class="gold">余点 <b>'+talLeft(CH)+'</b></span><button id="treset" class="btn sm"'+(editable && reset && talSpent(CH) && CH.gold>=cost?'':' disabled')+'>'+(reset?'洗点 '+cost+' 金':'回城洗点')+'</button>'+khTalFillButton(main,editable)+'</div>';
}
function khPathCard(ti,main) {
  const d=khPathDef(CH.cls,ti), on=main?.ti===ti;
  return '<span class="khPathTag" style="color:'+d.color+'">'+d.name+(on?'<strong>主修</strong>':'')+'</span>';
}
function khPathPeek(ti,main) {
  const d=khPathDef(CH.cls,ti), n=talSpent(CH,ti);
  const status=talDeepTree(CH)>=0 && main?.ti!==ti?'洗点后可换':n<5?'差 '+(5-n)+' 点':main?.ti===ti?'点满 '+main.rank*5+' 点':'可改主修';
  return '<button class="khPeek" data-khread="1" style="color:'+d.color+'">'+d.name+' · '+status+' 〉</button>';
}
function khPyroTip(ch){
  if(talDeepTree(ch)>0)return '洗点后主修炎系，学会并装备炎爆才能触发焰心';
  if(!ch.tal.m14){
    if(talSpent(ch,0)<5)return '炎系先投入 5 点，再点亮「炎爆」才能触发焰心';
    return ch.lv<7?'升到 7 级，再点亮「炎爆」即可触发焰心':'在炎系天赋中点亮「炎爆」才能触发焰心';
  }
  if(!ch.bar.includes('m_pyro'))return '把「炎爆」放上当前技能栏才能触发焰心';
  if(khSpec(ch)?.ti!==0)return '将炎系设为主修才能触发焰心';
  return '';
}
function khPathHint(ti,main) {
  const back=KH_TAL_BACK?.ch===CH && KH_TAL_BACK;
  if (back && main) return '<span class="ok">已点满'+TREE[CH.cls][main.ti].n+'系'+(back.cost?'，花了 '+back.cost+' 金':'')+'，技能栏一起换好了。</span><br>想调整就点选天赋减一点再加。离开这页前可以撤回'+(back.cost?'，钱全退':'')+'。';
  const d=khPathDef(CH.cls,ti), n=talSpent(CH,ti), name=TREE[CH.cls][ti].n;
  const intro=CH.lv<2?'2 级起每升一级得 1 点。':'点选天赋，再点「加一点」。';
  const source=main?.ti===ti?'当前主修':CH.cls==='warlock'?'这一系的打法':'触发预览';
  const hint=!talLeft(CH) && main?.ti===ti ? '' : talDeepTree(CH)>=0 && main?.ti!==ti ? '副修最多点到第二层，洗点后可换主修。' : intro+name+'系'+(n<5?(CH.cls==='warlock'?'投满 5 点就能设为主修，还差 '+(5-n)+' 点。':'还差 '+(5-n)+' 点解锁触发。'):'已点满 '+Math.min(4,Math.floor(n/5))*5+' 点。')+
    '先点到第三层的成为主修，'+khSideN(CH.cls)+'最多点到第二层。';
  const top=khPathPartyTip()||(CH.lv>=2 && d.id==='m_pyro' && khPyroTip(CH) && intro+khPyroTip(CH))||hint;
  return (top?top+'<br>':'')+'<span style="color:'+d.color+'">'+source+' · '+d.name+'</span>　'+d.steps[0];
}
/* 副系可能直接改写主系依赖的技能。加点前和换系前都提示影响。 */
function khPathConflict(d,tal) {
  if (d.id==='m_pyro' && tal.m29) return '寒魄将炎弹改为寒弹，寒弹无法触发焰心。';
  if (d.id==='pl_light' && d.ti===0 && tal.l29) return '圣泉替换灼地，站在泉中无法触发圣光壁垒。';
  if (d.id==='p_ward' && tal.p19) return '春芽替换庇护，无法触发圣盾回响。';
  if (d.id==='p_prayer' && (tal.p29||tal.p39)) return (tal.p39?'咒焰':'众护')+'替换群愈，回响无法触发春回大地。';
  return '';
}
function khPathTalentNote(t,main) {
  if (talCan(CH,t.id) && !khPathRoleOK('add',t.id)) return ' <span class="khPathWarn">这点会改变副本职责，请回城后再加。</span>';
  if (!main) return '';
  const note=khPathConflict(main.d,{[t.id]:1});
  return note?' <span class="khPathWarn">'+note+'</span>':'';
}
/* 关键招式只由注册表指定。已学未带和等级未到必须分别提示。 */
function khPathNeed(main) {
  const wl=CH.cls==='warlock',d=main ? main.d : wl ? khPathDef(CH.cls,khWlTi(CH)) : khProcInfo(CH.cls);
  const ids=main ? khMainSkills(CH,main) : wl ? d.skills : [CH.cls==='priest'?'p_mend':CLS[CH.cls].sk[0], d.id];
  const known=knownSkills(CH);
  const flags=charStats(CH).flags;
  const list=ids.map(id=>{
    const sk=SK[id], t=TAL_LEARN[CH.cls+':'+id], learnt=sk.lv<=CH.lv && known.includes(id);
    const off=wl && SK[id].wl!==khWlTi(CH);
    const on=learnt && CH.bar.includes(id);
    const action=on?'已带':learnt?'去装备':off?'主修后换上':t?'看天赋':id==='w_tear'?'主修破阵':KH_RET_SKILLS.includes(id)?'主修惩戒':sk.lv+' 级';
    return {id, t:!learnt && t, on, action, name:khBarName(id,sk,flags)};
  });
  // 跳过第二层核心被动时，单独指出联动依赖，避免装备齐全却仍触发不了。
  const id=main && ({w_cleave:'w23',w_bloodblade:'w33',pl_judge:'l33',p_drain:'p33',m_chain:'m33',h_bomb:'h33'})[d.id];
  if (id && !CH.tal[id]) list.unshift({t:TAL[id],on:false,action:'看天赋',name:TAL[id].n});
  return {d,main,ids,list,note:main?khPathConflict(d,CH.tal):''};
}
function khPathLink(k,brief=false) {
  const go=k.t?'data-khtal="'+k.t.id+'"':'data-khskill="'+k.id+'"';
  return '<button class="khPathLink'+(k.on?'':' miss')+'" '+go+'>'+k.name+(k.on && brief?'':' <span>'+k.action+'</span>')+'</button>';
}
// 使用实际流派表生成预览。切换左侧分支时只改预览，确认主系后才换上战斗按钮。
function khBurstPreview(ti){
  const id=khBurstId(CH,ti), sk=SK[id], current=khBurstId(CH)===id;
  const note=current?(CH.lv>=sk.lv?'已装备':sk.lv+' 级解锁'):talDeepTree(CH)>=0?'洗点后可换':'设为主修后启用';
  return '<div class="khBurstPreview">'+cvs('data-sk="'+id+'"',30)+
    '<div><b>爆发 · '+sk.n+'</b>　'+sk.dur+' 秒 · 冷却 '+sk.cd+' 秒　<span>'+note+'</span><br>'+sk.d+'</div></div>';
}
function khPathSheet(ti,main,editable) {
  const d=khPathDef(CH.cls,ti), tr=TREE[CH.cls][ti], n=talSpent(CH,ti);
  const on=main?.ti===ti, pinned=on && main.manual, rank=Math.min(4,Math.floor(n/5));
  const need=khPathNeed({d,ti}), cap=tr.t.find(t=>t.row===5);
  const choice=pinned?-1:ti, sameRole=khPathRoleOK('main',choice);
  const locked=talDeepTree(CH)>=0;
  const cta=locked ? '<button class="btn sm" disabled>'+(on?'主修已锁定':'洗点后可换')+'</button>' : n<5 ? '<button class="btn sm" data-khread="0">'+(editable?'去加点':'看天赋')+'</button>' :
    '<button class="btn sm'+(on?'':' khSetMain')+'" data-khmain="'+choice+'"'+(editable && sameRole?'':' disabled')+'>'+
      (!sameRole?'回城切换':pinned?'恢复自动':on?'固定主修':'设为主修')+'</button>';
  const state=locked&&!on?'副修 · 最多两层':n<5?'还差 '+(5-n)+' 点':(on?'主修':'可选')+' · 点满 '+rank*5+' 点';
  const how=khSkillHow(CH,ti);
  const rows=(how?'<div class="khPathRow'+(on?' on':'')+'"><b>打法</b><span>'+how+'</span></div>':'')+d.steps.map((s,j)=>{
    const status=(!locked || on) && j<rank ? on?' on':' open' : '';
    return '<div class="khPathRow'+status+'"><b>'+(j+1)*5+' 点</b><span>'+s+'</span></div>';
  }).join('');
  const capLink=cap && !CH.tal[cap.id] && n>=20 && !d.skills.includes(cap.learn)
    ? '<button class="khPathLink miss" data-khtal="'+cap.id+'">'+cap.n+' <span>第六层未点</span></button>' : '';
  const note=need.note?'<span class="khPathWarn">'+need.note+'</span>':CH.cls==='warlock'?'主修一换，技能栏每一格原地换成对应的招。第六层三项强化共用 '+KH_ENH_MAX+' 点。':'满 5 点后只触发主修，保留副修天赋。野外和副本可开基础自动，强化技能自己按。';
  const tips=khPathPartyTip() || (editable ? '第三层起锁定主修，'+khSideN(CH.cls)+'最多点到第二层。洗点后可换。' : '战斗中仅可查看，脱战后再调整主修、天赋和轮盘。');
  return '<div class="khPathSheet" style="--ink:'+d.color+'"><div class="khPathTitle">'+cvs('data-sk="'+d.id+'"',34)+
    '<b>'+tr.n+' · '+d.name+'</b><span>'+state+'</span>'+cta+'</div><div class="khPathRows scroll">'+khBurstPreview(ti)+rows+'</div>'+
    '<div class="khPathLinks"><small>关键技能</small>'+need.list.map(k=>khPathLink(k)).join('')+capLink+'</div></div></div>'+
    '<div id="idet" class="khPathFoot"><div class="tx">'+tips+'<br>'+note+'</div></div>';
}
function khPathStrip(need) {
  const {main,d,list}=need;
  const plan=main && canSetSkills() ? khMainBarPlan(CH,main) : [];
  const fill=plan.length ? '<button data-fillmain class="khPathLink miss" aria-label="仅补齐当前方案的主修技能"><span>补主修 · '+
    plan.map(k=>khBarName(k.id,SK[k.id],charStats(CH).flags)).join('、')+'</span></button>' : '';
  const id=khBurstId(CH), sk=SK[id];
  const burst='<button class="khBurstLink" data-buff="1" aria-pressed="'+(SKP.sel?.k==='buff')+'">'+
    cvs('data-sk="'+id+'"',20)+'爆发 · '+sk.n+'</button>';
  return '<div class="khPathStrip">'+fill+burst+'<button data-khfocus="1" style="color:'+d.color+'">'+khPathName(main)+' 〉</button>'+
    (need.note?'<button class="khPathWarn" data-khfocus="1">天赋冲突 〉</button>':'')+list.map(k=>khPathLink(k,true)).join('')+'</div>';
}
function khPathSkillDesc(id) {
  const main=khSpec(CH);
  const tip=CH.cls==='mage' && (id==='m_pyro' || (id==='m_bolt' && (!main || main.ti===0))) && khPyroTip(CH);
  const warn=tip?'<br><span class="khPathWarn">'+tip+'。</span>':'';
  if (!main) return warn+khProcLearn(id,CH.cls);
  const d=main.d;
  const need=khPathNeed(main);
  if (!need.ids.includes(id)) return warn;
  return warn+'<br><button class="khSkillRead" data-khfocus="1" style="color:'+d.color+'">'+d.name+' · 点满 '+main.rank*5+' 点 〉</button>'+
    (need.note?'<span class="khPathWarn">'+need.note+'</span>':'')+(CH.cls==='warlock'?khSkillHow(CH):d.steps.slice(0,main.rank).join(' '));
}
// 主修变了，核心橙装跟着换，通用橙装不动。背包放不下就保留原样，写明原因
function khFollowOrange() {
  const r=khOrangeFollow(CH);
  if (r) toast(r.full?'背包满了，先腾一格再换上核心橙装「'+ITEM[r.id].n+'」':'核心橙装换成「'+ITEM[r.id].n+'」');
}
function khPathBind(B) {
  const hook=(attr,act)=>{
    for (const b of B.querySelectorAll('[data-'+attr+']')) b.onclick=()=>{
      if (SKD || !act(b.dataset[attr])) return;
      sfx('click'); buildMenu();
    };
  };
  hook('khread',value=>{ KH_PATH_UI.read=value==='1'; return true });
  hook('khmain',value=>{
    if (!canSetSkills() || !khPathRoleOK('main',+value) || !khMainSet(CH,+value)) return false;
    if (+value===-1) { TAL_TREE=-1; TAL_SEL='' }
    khFollowOrange();
    if (G) { G.input.press.length=0; G.input.hold.fill(0); syncHero() }
    saveGame(); return true;
  });
  hook('khfocus',()=>{
    khPathOwner(); TAL_SEL=''; TAL_TREE=khSpec(CH)?.ti ?? -1;
    KH_PATH_UI.read=true; MENU_TAB='tal'; return true;
  });
  hook('khtal',id=>{
    if (TAL[id]?.cls!==CH.cls) return false;
    khPathOwner(); TAL_SEL=id; TAL_TREE=TAL[id].tree;
    KH_PATH_UI.read=false; MENU_TAB='tal'; return true;
  });
  hook('khskill',id=>{
    if (!SK[id]) return false;
    SKP.owner=CH.id; SKP.last=-1; SKP.sel={k:'list',id}; MENU_TAB='skill'; return true;
  });
}
if (typeof document!=='undefined') document.head.insertAdjacentHTML('beforeend',`<style id="khPathsCss">
.khPathHead,.khPathTitle,.khPathLinks,.khPathStrip{display:flex;align-items:center;gap:8px;flex:none}
.khPathHead #treset{order:-1;margin-right:4px}
.khPathHead{font-size:12px;white-space:nowrap;margin-bottom:6px}
.khPathHead>div{display:flex;background:#171410;border:1px solid #5a4f3c;border-radius:3px;overflow:hidden}
.khPathHead [data-khread]{min-height:31px;padding:0 12px;font:600 13px var(--serif);letter-spacing:1px;color:#bdb19b}
.khPathHead button[aria-pressed=true]{background:linear-gradient(#4b391e,#2c2417);color:#ffe6a8;box-shadow:inset 0 -2px #c8a86a}
.khPathHead b{font:700 16px var(--num)}
.khPathHead .btn,.khPathTitle .btn{min-height:31px}
.khPathNow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;color:#cfbf9d}
.khPaths .tcard .tci{gap:3px}
.khPaths .tcard .role{padding:2px 4px}
.khPaths .tcard b{white-space:nowrap}
.khPathTag{display:flex;align-items:center;line-height:16px;font-size:11.5px;white-space:nowrap}
.khPathTag strong{margin-left:auto;font:600 10.5px/14px var(--serif);padding:0 4px;background:#4b3920;border:1px solid #967941;border-radius:2px;color:#ffdf94}
.khPaths.narrow .tcards{flex-basis:145px}
.khPaths.narrow .tcard{padding:2px 6px;gap:5px}
.khPaths.narrow .tcard canvas{width:31px!important;height:31px!important}
.khPaths.narrow .tch{gap:3px}
.khPaths.narrow .tch b{letter-spacing:1px;font-size:14px}
.khPaths.narrow .tlk{flex-basis:4px}
.khPaths.narrow .tly h5{letter-spacing:0}
.khPaths .tlh{align-items:center}
.khPaths .tlh small{font-size:11.5px;color:#b7a88b}
.khPeek{min-height:28px;font-size:12px;white-space:nowrap}
.khPaths + #idet{min-height:47px;margin-top:5px;padding-top:4px}
.khPaths + #idet .tx{max-height:57px;overflow-y:auto;touch-action:pan-x pan-y}
.khPaths .tly .lk{pointer-events:none;font-size:10px;line-height:11px}
.khPaths .tly.lock .tns{padding-bottom:21px}
.khPaths .tly .tns{gap:4px}
.khPathSheet{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;gap:4px;padding:5px 10px;border-radius:3px;border:1px solid #53452e;background:radial-gradient(ellipse at 5% 0%,rgba(160,117,59,.13),transparent 65%),rgba(10,9,8,.5)}
.khPathTitle{color:#c5b697;font-size:11.5px;white-space:nowrap}
.khPathTitle canvas{border-radius:50%;box-shadow:0 0 0 1px var(--ink)}
.khPathTitle b{color:var(--ink);font:700 16px var(--serif);letter-spacing:1px}
.khPathTitle .btn{margin-left:auto}
.khPathTitle .khSetMain{color:#ffdf94;border-color:#af8d4a;background:linear-gradient(#44351c,#271d10)}
.khBurstLink{display:flex;align-items:center;gap:5px;flex:none;min-height:30px;padding:2px 7px 2px 4px;border:1px solid #8d6735;border-radius:3px;background:#312413;color:#ffe6ae;font:600 12px var(--serif)}
.khBurstLink[aria-pressed=true]{border-color:#ffd766;background:#4d3418}
.khBurstPreview{display:flex;flex:none;align-items:center;gap:10px;padding:5px 3px;border-bottom:1px solid #4c3a24;background:linear-gradient(100deg,#91632920,transparent);font:12px/1.5 var(--num);color:#dfd2b9}
.khBurstPreview b,.khBurstDesc .khSkillRead{color:#ffda8a}
.khBurstPreview span,.khBurstAura b{color:#a9d9b9}
.khBurstPreview canvas,.khBurstDesc canvas{flex:none}
.skd.khBurstDesc p{margin:2px 0;color:#ece1cb}.skd.khBurstDesc h4{font-size:16px;margin:0 0 2px}.skd.khBurstDesc .khBurstAura{color:#c6bda8}
.khPathRows{flex:1;min-height:0;display:flex;flex-direction:column;border-block:1px solid #463b2c}
.khPathRow{flex:1 0 auto;display:flex;align-items:center;gap:12px;min-height:32px;padding:3px 0;font:12.5px/1.45 "PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;color:#ac9f89}
.khPathRow+.khPathRow{border-top:1px solid #2b251d}
.khPathRow b{display:flex;gap:9px;align-items:center;flex:0 0 52px;padding-left:4px;font:600 12px var(--num);white-space:nowrap;color:#ab987a}
.khPathRow b:before{content:'';width:6px;height:6px;transform:rotate(45deg);border:1px solid #816c46}
.khPathRow.open,.khPathRow.on{color:#f0e4cc}
.khPathRow.open b,.khPathRow.on b{color:var(--ink)}
.khPathRow.open b:before,.khPathRow.on b:before{border-color:var(--ink);background:var(--ink)}
.khPathRow.on b:before{box-shadow:0 0 7px var(--ink)}
.khPathLinks,.khPathStrip{gap:5px;overflow-x:auto;touch-action:pan-x pan-y;white-space:nowrap;color:#bcb092;font-size:12px}
.khPathWarn{color:#ffb66d}
.khPaths.narrow .khPathLinks{gap:4px}
.khPaths.narrow .khPathLink{padding:2px 5px}
.khPaths.narrow .khPathRow{gap:8px;font-size:12px;line-height:1.35}
.khPathLinks small{font-size:11px;margin-right:4px}
.khPathLink{flex:none;min-height:31px;padding:2px 8px;color:#e0d1b1;background:#211d17;border:1px solid #524635;border-radius:3px}
.khPathLink span{color:#99c995;font-size:11px}
.khPathLink.miss{border-color:#8f5933}
.khPathLink.miss span{color:#ffb66d}
.khPathStrip{padding-bottom:3px;border-bottom:1px solid #403628}
.khPathStrip [data-khfocus]{min-height:30px;text-align:left;font:700 13px var(--serif);padding-left:3px}
.khPathStrip .khPathLink{font-size:11.5px;min-height:30px;padding:1px 6px}
.khPathStrip [data-fillmain]{min-height:34px;font-size:13px;touch-action:manipulation}
.khSkillRead{font-weight:600;padding:3px 0}
.skt.khCore:before{content:'';position:absolute;left:4px;top:4px;width:5px;height:5px;background:#f4cf7d;transform:rotate(45deg);box-shadow:0 0 4px #ce9953;pointer-events:none}
.skr{touch-action:pan-x pan-y}
</style>`);


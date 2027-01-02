/* ================= 天赋第二层以后的内核（2026-12-15，帮手「庚」） =================
   天赋数据在 13_talents.js 的 TREE_MORE；这里按 flag 名字（都以 t_ 开头）找效果。多点的 flag 值就是点了几点（f.t_xxx = 1 / 2 / 3）。
   挂进旧流程的地方（20_sim.js、22_arena.js）都是单独一行，没点这些天赋的人（u.t2 为假）一行都不走，原来的指纹不变：
     heroExtra → tal2Init      有没有点（u.t2）、身上的状态（u.t2s）、内置冷却（u.t2c）、自己放在地上的东西（u.t2z）
     heroMul   → tal2Mul       伤害加成              critChance → tal2Crit   暴击（返回 2 = 必定暴击）
     dealDmg   → tal2Taken     挨打的一方：减伤、转伤（arenaDmg 里也有）     tal2CritDmg  暴击伤害
               → tal2Hit       打完以后：暴击回血、要命时不倒、毒传开、庇护碎了……（arenaDmg 里也有）
     healU     → tal2HealPre / tal2HealPost
     castSk    → tal2Cost 耗多少、tal2Cast 读多久
     doSkill   → tal2Do        改了用法的技能、招牌技能（返回 true = 这一招这里放完了，原来那段不走）
               → tal2After     放完技能顺手的事
     unitUpdate→ tal2Tick      每一拍：地上的东西、连震、朱雀、自动保命……
     飞行物打中 → tal2Proj      （t2p 是正在打中的那一个）
     botAct    → tal2Bot       电脑（队友、开自动的玩家、竞技场的对手）怎么用这些技能
   确定性照旧：随机数只用 G.rnd，三角函数只用 dsin / dcos / datan2。
   T2K 是要调的数（每秒伤害对齐用），改了跑 node test/builds.js（README「天赋补到满级」一节）。 */
const T2K_PVP={army:200,locust:200,phantom:235,hex:240,abyss:150,quake:.6};
const khPvpG=G=>G.kind==='arena'||G.kind==='bg'||/^(arena|bg|pvp)$/i.test(G.mode),t2v=(G,k)=>khPvpG(G)?T2K_PVP[k]:T2K[k];
const T2K = {
  shatter: 55,       // 崩甲：每层破甲引爆打多少（重斩是 180）
  army: 1200,         // 破军砸地
  sea: [80, 12],     // 怒海：狂暴结束炸开 = 底数 + 每次暴击
  quake: 1,         // 三叠浪每下是震地的几成
  ray: [640, 190],   // 陨光：底数 + 每层圣印
  sealburst: .5,     // 印爆溅射几成
  locust: 360,       // 飞蝗每箭
  phantom: 700,      // 无影每刀
  soulburn: 2.5,       // 焚魄：剩下的持续伤害乘几
  hex: 700,          // 咒焰
  phoenix: .25,      // 朱雀每团火是炎弹的几成
  abyss: 300,        // 北冥每秒
  storm: [130, 30],  // 九霄每道雷 = 底数 + 每层充能
  discharge: 90,     // 放电每层充能
  firering: 1,     // 炎环比霜环疼多少
  burn: 50,          // 炎环、火遁烧的每秒
  spring: 110,       // 圣泉每秒
  grove: 70,         // 灵木每秒
  thunderlock: 300,  // 雷锁
  pstack: .3,       // 叠毒：多出来的每层是一层毒伤的几成
  envenom: 1.9, envenomPvP: 1.2,        // 蚀心：处决打出毒几秒的伤害
  wave: .1,          // 血浪：第二刀几成（血浪已撤，w37 改成「血刃」；这段留着不生效）
  kindle: .01,       // 薪火：每点每层多少暴击
  chase: .2,         // 追焰：主目标
  chaseSpread: .75,  // 追焰：分击不留余火，按本次炎爆的基础伤害结算
  frostbolt: 1.25,      // 寒魄：寒弹是炎弹的几成伤害
  twinsear: .25,     // 双灼：圣击多几成
  searproc: .05,     // 燎魂：每点每秒几率
  tox: 1,            // 毒爆：剩下的毒伤乘几
};
const t2n = (u, k) => (u.flags && u.flags[k]) || 0;      // 这个天赋点了几点
const t2ok = (u, e) => e && e.alive && !e.reset && e.team !== u.team;
// 秘境岔路上的震怒、弹射和溅射只波及已进战敌人，主动点选的首目标另行处理。
function t2foes(G, u, x, y, r) { const out = []; for (const e of G.units) if (e.team !== u.team && e.alive && !e.reset && ((!u.khBasicAct && !G.stage?.fork) || e.combat) && len2(e.x - x, e.y - y) - e.r <= r) out.push(e); return out }
function t2cone(G, u, a, r, half) { const out = []; for (const e of G.units) if (e.team !== u.team && e.alive && !e.reset) { const dx = e.x - u.x, dy = e.y - u.y, d = len2(dx, dy); if (d - e.r <= r && (d < e.r + u.r || Math.abs(angDiff(a, datan2(dy, dx))) <= half + e.r / Math.max(30, d))) out.push(e) } return out }
function t2taunt(G, u, e, t) {
  if(G.tw&&e.team===1&&!e.combat&&(u!==G.player||!G.manual||u.target!==e.id))return;
  // 天倾墟的群嘲和弹射遵守守军接战规则，未接战的邻队不能先吃嘲讽或仇恨。
  if(G.khLand&&e.pk?.land&&!e.combat&&
     (u!==G.player||u.target!==e.id||!khLandCanEngage(G,e)||!khForceCanPull(G,e,khOwnPull(G,e,u))))return;
  if (!e.threat || ntPairKeep(G, u, e)) return; khTauntCast(G, u, e); addBuff(e, 'taunt', t, { by: u.id }); let mx = 0; for (const k in e.threat) if (e.threat[k] > mx) mx = e.threat[k]; e.threat[u.id] = mx * 1.2 + 400; e.target = u.id; engage(G, e, u) }
function t2behind(G, u, tg) {      // 闪到目标背后（不算影步）
  if(G.crown&&G.night?.type==='nt_dragon')return;
  const ox = u.x, oy = u.y, d = tg.r + u.r + 6; u.x = tg.x - dcos(tg.face) * d; u.y = tg.y - dsin(tg.face) * d; clampB(G, u); u.px = u.x; u.py = u.y; u.face = tg.face; ev(G, { k: 'blink', u: u.id, ox, oy });
}
const t2cap = u => 3 + t2n(u, 't_sunder5');                 // 破甲最多几层
const t2fury = u => 5 + t2n(u, 't_furymax');                // 血怒最多几层
const t2charge = u => 4 + t2n(u, 't_chargemax');            // 充能最多几层
const t2pcap = u => 1 + t2n(u, 't_poisonstack');            // 淬毒最多几层
function t2poison(G, u, e, add) {      // 给 e 叠 add 层淬毒（刺客的）
  const b = hasBuff(e, 'poison', u.id), mine = !!b, n = Math.min(t2pcap(u), (mine ? b.n || 1 : 0) + add), base = 60 * (1 + skb(u, 'r_poison', 'dmg')) * u.pow;
  addBuff(e, 'poison', Math.max(khV2(u,3,4)&&khSuKey(u)==='rogue1'&&khSuOn(G,u)?b?.t||0:0,12 + skb(u, 'r_poison', 'dur')), { dps: base * (1 + T2K.pstack * (n - 1)), by: u.id, acc: mine ? b.acc : 0, n });
}
/* 没点第二层以后天赋的人也会走到 tal2Do / tal2After（等级技能裂锋、血刃带 t2）：身上的状态、内置冷却、地上的东西三样一起建，免得以后点了天赋 tal2Init 以为建过了 */
function t2state(u) { u.t2s = {}; u.t2c = u.t2c || {}; u.t2z = u.t2z || []; return u.t2s }
function tal2Init(G, u, ps) {
  let on = false; for (const k in u.flags) if (k.charCodeAt(0) === 116 && k[1] === '_') { on = true; break }
  u.t2 = on; if (!on) return; G.t2on = 1;
  if (!u.t2s) { u.t2s = {}; u.t2c = {}; u.t2z = [] }
  if (u.pet && u.flags.t_beastking) { u.pet.k *= 1.2; u.pet.sz = 1.35 } else if (u.pet) u.pet.sz = 1;
}
/* ---------- 伤害、暴击 ---------- */
function tal2Mul(G, u, tg, o) {
  const f = u.flags; let k = 1, b;
  if (f.t_warpath && hasBuff(u, 't_war')) k *= 1 + .03 * f.t_warpath;
  if (u.t2sk === 'pl_strike' && hasBuff(u, 't_ray')) k *= 1.4;
  if (f.t_eagle && dist(u, tg) > 260) k *= 1 + .06 * f.t_eagle;
  if (f.t_bond && u.stk && u.stk.id === 'bond') k *= 1 + .01 * f.t_bond * u.stk.n;
  if ((f.t_venomdmg || f.t_rot) && (b = hasBuff(tg, 'poison', u.id))) { if (f.t_venomdmg) k *= 1 + .04 * f.t_venomdmg; if (f.t_rot && u.t2sk === 'r_cut') k *= 1 + .02 * f.t_rot * (b.n || 1) }
  if (f.t_shadowheart) { let n = 0; for (const id of ['sear', 'drain']) if (hasBuff(tg, id, u.id)) n++; k *= 1 + .03 * f.t_shadowheart * n }
  if (f.t_frozenheart && hasBuff(tg, 'chill')) k *= 1 + .06 * f.t_frozenheart;
  if (f.t_stormheart && u.stk && u.stk.id === 'charge') k *= 1 + .01 * f.t_stormheart * u.stk.n;
  if (f.t_shadowenergy && hasBuff(u, 't_glide')) k *= 1 + .05 * f.t_shadowenergy;
  if (f.t_windshadow && hasBuff(u, 'flurry')) k *= 1.12;
  return k;
}
function tal2Crit(G, u, tg, o) {
  const f = u.flags, S = u.t2s, p = u.t2p; let c = 0;
  if (f.t_windshadow && o.melee && hasBuff(u, 'flurry')) return 2;
  if (p && p.t2big) return 2;                                                        // 穿杨
  if (f.t_kindling && p?.khFrom === 'm_bolt') c += T2K.kindle * f.t_kindling * (S.kin || 0);
  if (f.t_judgecrit && hasBuff(tg, 'judged')) c += .12 * f.t_judgecrit;
  if (f.t_scorchlow && tg.hp < tg.hpMax * .3) c += .07 * f.t_scorchlow;
  return c;
}
const tal2CritDmg = u => .03 * t2n(u, 't_critdmg') + (u.flags.t_shadowloop && hasBuff(u, 'shcrit') ? .2 : 0);
/* ---------- 挨打的一方（tg 是英雄）：减伤、镇岳转伤、还光记账 ---------- */
function tal2Taken(G, src, tg, amt, o) {
  if (o.t2r) return amt;
  const S = tg.t2s;
  if (S && S.rl && hasBuff(tg, 'immune')) { S.rl.acc += o.raw ? amt : amt * (src ? src.pow * src.dmgK : 1); return amt }      // 还光：圣盾期间记账（圣盾照样挡掉）
  if (hasBuff(tg, 'immune') || (o.melee && hasBuff(tg, 'evade'))) return amt;
  // 镇岳：三成转给立地的那个人，只替同队挡。竞技场、战场轮到谁出手就换边，G.party 可能是出手的那一边。
  if (G.t2mount && !hasBuff(tg, 'mount')) for (const p of G.bg ? G.bg.sides[tg.side] : G.party) if (p !== tg && p.team === tg.team && p.alive && hasBuff(p, 'mount') && len2(p.x - tg.x, p.y - tg.y) <= 160) {
    const part = amt * .3; amt -= part; dealDmg(G, src, p, o.raw ? part : part * (src ? src.pow * src.dmgK : 1), { raw: 1, t2r: 1, phys: o.phys, nocrit: 1 }); break;
  }
  const f = tg.flags || {}; let k = 1, b;
  if (f.t_bastion && hasBuff(tg, 't_bastion')) k *= 1 - .04 * f.t_bastion;
  if (f.t_ragearmor && tg.cls === 'warrior') k *= 1 - .01 * f.t_ragearmor * Math.floor(tg.res / 20);
  if (hasBuff(tg, 'mount')) k *= .6;
  if (f.t_holyground) for (const z of G.fz) if (z.by === tg.id && z.k === 'holy' && len2(tg.x - z.x, tg.y - z.y) <= z.r) { k *= 1 - .04 * f.t_holyground; break }
  if (f.t_holyarmor && (b = hasBuff(tg, 't_harm'))) k *= 1 - .01 * f.t_holyarmor * b.n;
  if (f.t_guardian && tg.pet) k *= 1 - .05 * f.t_guardian;
  if (f.t_snake && hasBuff(tg, 't_snake')) k *= 1 - .08 * f.t_snake;
  if (f.t_blinkguard && hasBuff(tg, 't_bguard')) k *= 1 - .08 * f.t_blinkguard;
  if (f.t_selfhot && hasBuff(tg, 'hot')) k *= 1 - .05 * f.t_selfhot;
  if (f.t_a_guard && tg.shield > 0) k *= 1 - .03 * f.t_a_guard;
  if (f.t_icearmor) { k *= 1 - .03 * f.t_icearmor; if (o.melee && src && src.alive && src.team !== tg.team) addBuff(src, 'chill', 3) }
  if (src && src.team !== tg.team) {      // 别人的天赋罩着我：炽壤（怪站在灼地里，战场只认自己这边铺的）、虚脱（怪中了毒）
    for (const z of G.fz) if (z.k === 'holy' && len2(src.x - z.x, src.y - z.y) <= z.r + src.r) { const w = G.byId[z.by]; if (w && w.flags && w.flags.t_scorch && (!G.bg || w.side === tg.side)) { k *= .85; break } }
    // 毒按施加者共存。虚脱取最高一份，不因上毒顺序漏算或叠加。
    let weaken = 0;
    for (const p of src.buffs) if (p.id === 'poison') weaken = Math.max(weaken, G.byId[p.by]?.flags?.t_weaken || 0);
    if (weaken) k *= 1 - .04 * weaken;
  }
  if (tg.shield > 0 && tg.t2ward) { const w = G.byId[tg.t2ward]; if (w && w.flags && w.flags.t_faith) k *= 1 - .04 * w.flags.t_faith }      // 坚信：套着庇护
  return amt * k;
}
/* ---------- 打完一下以后（src 打 tg，d 是掉的血，abs 是盾挡掉的） ---------- */
function tal2Hit(G, src, tg, d, crit, o, abs) {
  if (tg.t2) {
    const f = tg.flags, C = tg.t2c;
    if (tg.hp <= 0 && f.t_laststand && !(C.ls > 0)) { tg.hp = Math.round(tg.hpMax * .1); addBuff(tg, 'wall', 4); C.ls = [120, 90, 60][f.t_laststand - 1]; ev(G, { k: 't2', e: 'laststand', u: tg.id }) }      // 不退
  }
  if (abs > 0 && tg.shield <= 0 && tg.hp > 0 && tg.flags?.t_a_break) tal2Mend(G, tg, tg, .01 * tg.flags.t_a_break);
  if (abs > 0 && tg.shield <= 0 && tg.t2ward) { const w = G.byId[tg.t2ward]; tg.t2ward = 0; if (w && w.alive && w.flags.t_wardbreak && tg.hp > 0) { healU(G, w, tg, tg.hpMax * .03 * w.flags.t_wardbreak, 1); ev(G, { k: 't2', e: 'wardbreak', u: tg.id }) } }      // 反哺
  if (!src || !src.t2 || src.team === tg.team) return;
  const f = src.flags, S = src.t2s;
  if (crit) {
    if (f.t_lifecrit) healU(G, src, src, src.hpMax * .01 * f.t_lifecrit, 1);
    if (f.t_ragesea && S.bz) { const b = hasBuff(src, 'berserk'); S.bzCrit++; if (b && S.bzExt < 2.5) { b.t += .5; S.bzExt += .5 } }
    if (f.t_shadowloop && hasBuff(src, 'shcrit')) { khStepSoon(G, src, tg); gainRes(src, 4) }
    if (f.t_ruthless && o.melee && G.rnd() < .2 * f.t_ruthless) khComboAdd(G, src, 1);
  }
  if (f.t_leech && o.raw && !('phys' in o) && d > 0 && src.cls === 'priest') healU(G, src, src, d * .1 * f.t_leech, 1);      // 饮魂：持续伤害每跳回血
}
// 影返：暴击让影步早 1 秒好。影袭本来就管 4 秒，对首领更快没有用，只会白按，所以至少隔 4 秒。小怪和对战不限
function khStepSoon(G,u,t){
  const cd=u.cds.r_step;if(!(cd>0))return;
  const rest=t.kind==='boss'&&!khPvpG(G)&&u.khStepAt!==undefined?Math.max(0,u.khStepAt+4-G.t):0;
  u.cds.r_step=Math.min(cd,Math.max(rest,cd-1))
}
// 蛊身在怪物真正倒下时由毒的主人触发，不要求他打出最后一击。
function t2Spread(G, tg) {
  for (const b of tg.buffs) if (b.id === 'poison') {
    const owner = G.byId[b.by];
    if (!owner?.flags?.t_plaguebody || owner.team === tg.team) continue;
    const near = t2foes(G, owner, tg.x, tg.y, 260).filter(e => e !== tg)
      .sort((a,c) => dist(a,tg) - dist(c,tg)).slice(0,2);
    for (const e of near) t2poison(G, owner, e, b.n || 1);
    if (near.length) ev(G, { k:'t2', e:'spread', x:tg.x, y:tg.y, ids:near.map(e=>e.id) });
  }
}
/* ---------- 治疗 ---------- */
function t2Sprout(G, u, tg, b) {
  if (tg.hp <= 0 || tg.hp >= tg.hpMax * .5) return false;
  healU(G, u, tg, b.pop, 1, true,false,'sproutPop');
  rmBuff(tg, 't_sprout', u.id);
  ev(G, { k: 't2', e: 'sprout', u: tg.id });
  return true;
}
function tal2HealPre(G, u, tg, amt, raw) {
  const f = u.flags;
  if (f.t_rescue && tg.hp < tg.hpMax * .35) amt *= 1 + .1 * f.t_rescue;
  if (f.t_nourish && raw && tg.hp < tg.hpMax * .5 && (hasBuff(tg, 'hot') || hasBuff(tg, 't_sprout'))) amt *= 1 + .15 * f.t_nourish;
  return amt;
}
function tal2HealPost(G, u, tg, v, raw) {
  const f = u.flags;
  if (f.t_selfheal && tg !== u && u.alive) healU(G, null, u, v * .1 * f.t_selfheal, 1);
  if (f.t_spring && raw && tg !== u && u.cls === 'priest' && (hasBuff(tg, 'hot') || hasBuff(tg, 't_sprout'))) addStk(u, 'spring', 10, 30);
  else if (f.t_spring && raw && tg === u && hasBuff(u, 'hot')) addStk(u, 'spring', 10, 30);
}
/* ---------- 放技能：耗多少、读多久 ---------- */
function tal2Cost(G, u, id) {
  if (id === 'w_cleave' && hasBuff(u, 't_army')) return 0;
  if (id === 'pl_light' && hasBuff(u, 't_corona')) return 0;
  if (id === 'h_aim' && u.steady && u.flags.t_steadydmg) return Math.max(0, skv(u, id, 'cost') - 8 * u.flags.t_steadydmg);
  return skv(u, id, 'cost');
}
function tal2Cast(G, u, id, ct) {
  const f = u.flags, S = u.t2s;
  switch (id) {
    case 'pl_light': if (hasBuff(u, 't_corona')) { S.inst = 'corona'; return 0 } if (f.t_overflow && u.stk && u.stk.id === 'glow' && u.stk.n >= 5) { S.inst = 'glow'; return 0 } S.inst = ''; return ct;
    case 'h_aim': if (S.rollshot) return 0; if (f.t_hundred && (S.aimN || 0) % 3 === 2) return ct * .5; return ct;
    case 'p_prayer': if (f.t_hexflame) return 1.5; if (f.t_prayershield) return 0; if (f.t_rebirth && u.stk && u.stk.id === 'spring' && u.stk.n >= 10) return 0; return ct;
    case 'p_smite': return S.fast ? 0 : ct;
    case 'm_bolt': if (f.t_frostbolt && ct > 0) ct = Math.max(.3, ct - .2); if (u.hot && f.t_chase && khBotStreak(G,u)) S.hsNow = 1; return ct;
    case 'm_pyro': if (u.hot && f.t_chase) S.hsNow = 1; return ct;
  }
  return ct;
}
// 斩杀按命中前的主目标生命判断。共享原槽位的冷却、按键、战报和刷新限制。
function khHammerPhase(t){return !!t?.alive && t.hp<t.hpMax*.30}
function khBladeTarget(u,t){
  return t2ok(u,t)&&!t.fly&&!t.m7down&&!(t.down>0)&&!(t.swal>0)&&!t.def?.sunk;
}
function khStormTargets(g,u){
  return t2foes(g,u,u.x,u.y,135).filter(t=>t.combat&&khBladeTarget(u,t));
}
function khRetBlade(g,u,t,m){
  const hammer=khHammerPhase(t),base=260*m;
  const dx=t.x-u.x,dy=t.y-u.y,len=Math.hypot(dx,dy);
  const cx=len?dx/len:dcos(u.face),cy=len?dy/len:dsin(u.face);
  const dealt=dealDmg(g,u,t,base*(hammer?1.8:1),{khFrom:'pl_blade'});
  let refresh=false;
  if(hammer&&dealt<0&&!(u.khHammerUntil>g.t)&&g.rnd()<.35){
    u.khHammerUntil=g.t+6;u.cds.pl_blade=0;refresh=true;
  }
  if(dealt&&khBladeTarget(u,t)){
    const b=hasBuff(t,'seal',u.id),prev=b?.t>0?b.n:0;
    const n=Math.min(3,prev+(khBurstKey(g,u)==='pl_verdict'?2:1));
    addBuff(t,'seal',15,{by:u.id,n});
    if(prev<3&&n===3)khHolyJudge(g,u);
  }
  for(const e of g.units){
    if(e===t||!e.combat||!khBladeTarget(u,e))continue;
    const x=e.x-u.x,y=e.y-u.y,h=x*cx+y*cy;
    if(h>0&&h<=400&&Math.abs(x*cy-y*cx)<=30+e.r)dealDmg(g,u,e,base*.32,{});
  }
  ev(g,{k:'t2',e:'sunblade',u:u.id,x:u.x,y:u.y,dx:cx,dy:cy,tx:t.x,ty:t.y,hammer,refresh});
}
/* ---------- 放技能：改了用法的、招牌的。返回 true = 这里放完了 ---------- */
function tal2Do(G, u, id, tg, m, empowered=false,focus=1) {
  const f = u.flags, S = u.t2s || t2state(u); u.t2sk = id;
  if (id === 'm_blink') { S.bx = u.x; S.by = u.y }
  if (!u.khBasicAct && f.t_windshadow && tg && t2ok(u, tg) && SK[id].range === 'melee' && hasBuff(u, 'flurry') && !behind(u, tg) && !khKnifeFar(u)) t2behind(G, u, tg);      // 风影的绕背位移只跟随手动出招
  switch (id) {
    /* —— 战士 —— */
    case 'w_slash': {
      if (!(f.t_sunder5 || f.t_shatter || f.t_furywave)) return false;
      const cap = t2cap(u), b0 = hasBuff(tg, 'sunder', u.id), n0 = b0 ? b0.n : 0;
      dealDmg(G, u, tg, 180 * m * focus * (f.exec && tg.hp < tg.hpMax * .3 ? 1.5 : 1), { phys: 1, melee: 1, thr: 1.5, khFrom:id }); gainRes(u, 10 * (u.rageK || 1));
      if (f.sunder && tg.alive) {
        if (f.t_shatter && n0 >= cap) { b0.n = Math.floor(n0 / 2); dealDmg(G, u, tg, T2K.shatter * n0 * m, { khShatter:1, phys: 1, melee: 1, thr: 2 }); stunMob(tg, 1.5); if (f.t_warpath) addBuff(u, 't_war', 8); ev(G, { k: 't2', e: 'shatter', u: u.id, t: tg.id, n: n0 }) }
        else { khFrontSunder(G, u, tg, 1, cap) }
      }
      if (f.t_furywave && f.fury && u.stk && u.stk.id === 'fury' && u.stk.n >= t2fury(u) && tg.alive) { dealDmg(G, u, tg, 180 * m * T2K.wave, { phys: 1, melee: 1, thr: 1.5 }); u.stk.t = 8; ev(G, { k: 't2', e: 'wave', u: u.id, t: tg.id }) }
      u.act = 'atk'; return true;
    }
    case 'w_bash': {
      if (!f.t_bashaoe) return false;
      const ks = !!G.ks, hit = t2foes(G, u, u.x, u.y, ks ? KS_TANK.bashR : 120); if (hit.indexOf(tg) < 0) hit.push(tg);      /* 山海秘境：震怒范围更大、嘲讽更久 */
      for (const e of hit) { dealDmg(G, u, e, 70 * m, { phys: 1, melee: 1, thr: 2 }); tryIntr(G, u, e); if (e.alive && e.kind === 'mob') t2taunt(G, u, e, ks ? KS_TANK.bashT : 3) }
      ev(G, { k: 't2', e: 'bashring', u: u.id }); u.act = 'bash'; return true;
    }
    case 'w_taunt': {
      if (!f.t_throwtaunt || u.m7one) return false;      // 三祝分拉时只要单体挑衅（见 raid/sky.js）
      const hit = [tg]; let cur = tg; t2taunt(G, u, tg, 5); dealDmg(G, u, tg, 60 * m, { phys: 1, thr: 2 });
      const nb = G.ks ? KS_TANK.bounce : 2, br = G.ks ? KS_TANK.bounceR : 230;      /* 山海秘境：回旋盾多弹两下 */
      for (let i = 0; i < nb; i++) { let nx = null, bd = br; for (const e of t2foes(G, u, cur.x, cur.y, br)) if (hit.indexOf(e) < 0) { const d = dist(cur, e); if (d < bd) { bd = d; nx = e } } if (!nx) break; hit.push(nx); t2taunt(G, u, nx, 5); dealDmg(G, u, nx, 60 * m, { phys: 1, thr: 2 }); cur = nx }
      ev(G, { k: 't2', e: 'bounce', u: u.id, ids: hit.map(e => e.id) }); return true;
    }
    case 'w_quake': {
      if (!f.t_tripquake) return false;
      S.quake = { n: 3, t: 0, m, threat: empowered?.data?.threat || 3 }; tal2Quake(G, u); return true;
    }
    case 'w_cleave': {
      if (!f.t_sweep) return false;
      const a = datan2(tg.y - u.y, tg.x - u.x); u.face = a; const hit = t2cone(G, u, a, u.r + MELEE_R + 50, 1.05); if (hit.indexOf(tg) < 0) hit.push(tg);
      for (const e of hit) { khFrontCleave(G, u, e, m, empowered, e===tg) }
      ev(G, { k: 't2', e: 'sweep', u: u.id, a, r: u.r + MELEE_R + 50 }); u.act = 'atk'; return true;
    }
    case 'w_army': {
      const ox = u.x, oy = u.y, a = datan2(u.y - tg.y, u.x - tg.x), d = tg.r + u.r + 8; u.x = tg.x + dcos(a) * d; u.y = tg.y + dsin(a) * d; clampB(G, u); u.px = u.x; u.py = u.y; u.face = a + PI;
      for (const e of t2foes(G, u, u.x, u.y, 150)) { dealDmg(G, u, e, t2v(G,'army') * m, { phys: 1, khWarDirect:1, thr: 2 }); if (e.alive && f.sunder) khFrontSunder(G, u, e, 0, t2cap(u)) }
      addBuff(u, 't_army', 6); gainRes(u, 20); ev(G, { k: 'blink', u: u.id, ox, oy, roll: 1 }); ev(G, { k: 't2', e: 'army', u: u.id, x: u.x, y: u.y }); u.act = 'atk'; return true;
    }
    case 'w_execute':case 'w_tear': khWarStrike(G,u,id,tg,m);return true;
    case 'w_rend': {      // 裂锋：耗怒的单体一刀。破甲叠一层；血怒（狂澜）这一刀暴击 +20%
      const ck = f.fury ? WAR_K.rendCrit : 0; u.crit += ck; dealDmg(G, u, tg, WAR_K.rend * m, { phys: 1, melee: 1, thr: 1.5 }); u.crit -= ck;
      if (f.sunder && tg.alive) { khFrontSunder(G, u, tg, 1, t2cap(u)) }
      u.act = 'atk'; return true;
    }
    case 'w_bloodblade': {      // 血刃：血怒每层多一成五伤害、多 5% 暴击
      const n = u.stk && u.stk.id === 'fury' ? u.stk.n : 0, ck = .05 * n; u.crit += ck; dealDmg(G, u, tg, WAR_K.blade * m * (1 + WAR_K.bladeN * n), { phys: 1, melee: 1, thr: 1.5 }); u.crit -= ck;
      if (n >= 5) ev(G, { k: 't2', e: 'bblade', u: u.id, t: tg.id, n }); u.act = 'atk'; return true;
    }
    case 'w_mount': {
      addBuff(u, 'mount', 10); G.t2mount = 1; for (const e of t2foes(G, u, u.x, u.y, 160)) if (e.kind === 'mob' || e.kind === 'boss') t2taunt(G, u, e, 3);
      ev(G, { k: 't2', e: 'mount', u: u.id }); return true;
    }
    /* —— 圣骑士 —— */
    case 'pl_taunt': {
      if (!f.t_masstaunt || u.m7one) return false;      // 三祝分拉时只要单体喝令（见 raid/sky.js）
      const hit = t2foes(G, u, u.x, u.y, G.ks ? KS_TANK.massR : 220); if (hit.indexOf(tg) < 0) hit.push(tg); for (const e of hit) t2taunt(G, u, e, G.ks&&e.kind==='mob'&&!e.sumBy?KS_TANK.massT:5);      /* 山海秘境：号令范围更大 */
      ev(G, { k: 't2', e: 'masstaunt', u: u.id }); return true;
    }
    case 'pl_shield': {
      if (!f.t_returnlight) return false;
      addBuff(u, 'immune', 5); S.rl = { acc: 0 }; ev(G, { k: 't2', e: 'rlon', u: u.id }); return true;
    }
    case 'pl_ground': {
      const r = f.bigground ? 137 : 105;
      if (f.t_holyspring) {
        const ft = G.byId[u.ftarget];
        let at = u;
        if (ft?.alive && ft.team === u.team && dist(u, ft) <= HEAL_RANGE) at = ft;
        else for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE && p.hp / p.hpMax < at.hp / at.hpMax) at = p;
        u.t2z.push({ k:'spring', x:at.x, y:at.y, r, t:8, dur:8, acc:0, v:T2K.spring*m });
        ev(G, { k:'t2', e:'spring', u:u.id, x:at.x, y:at.y });
        return true;
      }
      if (f.t_followground) { G.fz.push({ id: G.nid++, k: 'holy', x: u.x, y: u.y, r, t: 8, acc: 0, dmg: (khPvpG(G)?55:72) * m, thr: 3, by: u.id, follow: u.id }); S.follow = 1; return true }
      return false;
    }
    case 'pl_dawn': {
      if (!f.t_glow) return false;
      const n = u.stk && u.stk.id === 'glow' ? u.stk.n : 0, k = 1 + .08 * f.t_glow * n; if (n) u.stk = null;
      for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) healU(G, u, p, 420 * m * k);
      if (n) ev(G, { k: 't2', e: 'glowburst', u: u.id, n }); return true;
    }
    case 'pl_judge': {
      if (!f.t_sealburst) return false;
      const b = hasBuff(tg, 'seal', u.id), n = b ? b.n : 0, khVerdict = b?.t>0 && n>=3; if (b) b.t = 0; dealDmg(G, u, tg, (200 + 130 * n) * m, {khVerdict}); if (tg.alive) addBuff(tg, 'judged', 8);
      if (n >= 3) { for (const e of t2foes(G, u, tg.x, tg.y, 130)) if (e !== tg) { dealDmg(G, u, e, (200 + 130 * n) * m * T2K.sealburst, {}); if (e.alive && f.seal) { const c = hasBuff(e, 'seal', u.id), prev=c?.n||0; addBuff(e, 'seal', 15, { by:u.id, n: Math.min(3, prev+1) }); if(prev===2)khHolyJudge(G,u) } } ev(G, { k: 't2', e: 'sealburst', u: u.id, x: tg.x, y: tg.y }) }
      return true;
    }
    case 'pl_corona': addBuff(u, 't_corona', 10); ev(G, { k: 't2', e: 'corona', u: u.id }); return true;
    case 'pl_blade': khRetBlade(G,u,tg,m);return true;
    case 'pl_storm': {
      for(const e of khStormTargets(G,u)){
        const marked=hasBuff(e,'seal',u.id)?.t>0;
        dealDmg(G,u,e,200*m*(marked?1.4:1),{});
      }
      ev(G,{k:'t2',e:'sunstorm',u:u.id,x:u.x,y:u.y});return true;
    }
    case 'pl_ray': {
      const b = hasBuff(tg, 'seal', u.id), n = b ? b.n : 0, v = (T2K.ray[0] + T2K.ray[1] * n) * m; dealDmg(G, u, tg, v, {});
      for (const e of t2foes(G, u, tg.x, tg.y, 110)) if (e !== tg) dealDmg(G, u, e, v * .5, {});
      addBuff(u, 't_ray', 8); ev(G, { k: 't2', e: 'ray', u: u.id, x: tg.x, y: tg.y }); return true;
    }
    /* —— 猎人 —— */
    case 'h_aim': {
      if (!(f.t_steadydmg || f.t_chainstring || f.t_rollshot || f.t_hundred)) return false;
      const st = u.steady, k = 1 + (st && f.t_steadydmg ? .12 * f.t_steadydmg : 0); S.aimN = (S.aimN || 0) + 1;
      if (f.t_hundred && S.aimN % 3 === 0) {      // 穿杨：打穿一条线，必定暴击
        const a = datan2(tg.y - u.y, tg.x - u.x), cs = dcos(a), sn = dsin(a);
        for (const e of G.units) if (e.team !== u.team && e.alive && !e.reset) { const dx = e.x - u.x, dy = e.y - u.y, al = dx * cs + dy * sn, pe = Math.abs(-dx * sn + dy * cs); if (e === tg || (al > 0 && al < 600 && pe < 26 + e.r)) dealDmg(G, u, e, 360 * m * k * (e===tg?focus:1), { phys: 1, crit: 1, khFrom:e===tg?id:null }) }
        ev(G, { k: 'pierce', u: u.id, a }); ev(G, { k: 't2', e: 'hundred', u: u.id, a });
      } else addProj(G, u, tg, 'arrow', 950, { dmg: 360 * m * k * focus * u.pow, phys: 1, big: 1, khFrom:id });
      if (st && f.t_chainstring) { u.cds.h_quick = 0; gainRes(u, 10) }
      u.steady = 0; S.rollshot = 0; u.act = 'shoot'; return true;
    }
    case 'h_quick': {
      if (!f.t_twinshot) return false;
      let a2 = tg, bd = 230; for (const e of t2foes(G, u, tg.x, tg.y, 230)) if (e !== tg) { const d = dist(e, tg); if (d < bd) { bd = d; a2 = e } }
      for (const e of [tg, a2]) { addProj(G, u, e, 'arrow', 950, { dmg: 170 * m * .6 * u.pow, phys: 1, khDot:f.venomshot?'poison':null, khDps:80*m*u.pow }) }
      if (f.steady) u.steady = 1; u.act = 'shoot'; return true;
    }
    case 'h_rain': {
      if (!f.t_followrain) return false;
      G.fz.push({ id: G.nid++, k: 'rain', x: tg.x, y: tg.y, r: 110, t: 4, acc: 0, dmg: 130 * m, thr: 1, by: u.id, followT: tg.id }); S.follow = 1; engage(G, tg, u); u.act = 'shoot'; return true;
    }
    case 'h_conc': {
      if (!f.t_petintr) return false;
      const p = u.pet; if (p) { if(!(G.crown&&G.night?.type==='nt_dragon')){ p.x = tg.x - dcos(u.face) * (tg.r + 18); p.y = tg.y - dsin(u.face) * (tg.r + 18); } p.act = 'atk'; p.actT = 0; p.tid = tg.id }
      dealDmg(G, u, tg, 160 * m, { phys: 1 }); const ok = tryIntr(G, u, tg); if (tg.kind === 'mob' && tg.alive) addBuff(tg, 'slow', 3);
      if (ok && p) { addBuff(u, 't_frenzy', 4); ev(G, { k: 't2', e: 'frenzy', u: u.id }) } u.act = 'shoot'; return true;
    }
    case 'h_locust': addBuff(u, 't_locust', 4); S.loc = { acc: 0, m, tid: tg.id }; ev(G, { k: 't2', e: 'locust', u: u.id }); u.act = 'shoot'; return true;
    /* —— 刺客 —— */
    case 'r_cut': {
      if (!(f.t_backcut || f.t_windblade)) return false;
      const hit = f.t_windblade ? t2cone(G, u, datan2(tg.y - u.y, tg.x - u.x), u.r + MELEE_R + 30, 1) : [tg]; if (hit.indexOf(tg) < 0) hit.push(tg);
      const bk = behind(u, tg); for (const e of hit) dealDmg(G, u, e, 98 * m * (e===tg?focus:1), { phys: 1, melee: 1, khFrom:e===tg?id:null });
      khComboAdd(G, u, 1 + (f.t_backcut && bk ? 1 : 0)); u.act = 'atk';
      if (f.venom && tg.alive && G.rnd() < .3) { const pz = hasBuff(tg, 'poison', u.id); if (pz) dealDmg(G, u, tg, pz.dps, { raw: 1, khPoison:1 }) }
      if (hit.length > 1) ev(G, { k: 't2', e: 'sweep', u: u.id, a: datan2(tg.y - u.y, tg.x - u.x), r: u.r + MELEE_R + 30 }); return true;
    }
    case 'r_poison': {
      if (!f.t_poisonstack) return false;
      t2poison(G, u, tg, 1); engage(G, tg, u); khComboAdd(G, u, 1); u.act = 'atk'; return true;
    }
    case 'r_exec': {
      if (!(f.t_chainkill || f.t_envenom)) return false;
      const n = Math.max(1, u.cp || 0), bk = behind(u, tg) && !khKnifeFar(u); u.cp = 0;
      khFrontExec(G, u, tg, m, n, empowered); ev(G, { k: 'finish', u: u.id, n }); u.act = 'atk';
      if (f.t_envenom && tg.alive) { const pz = hasBuff(tg, 'poison', u.id); if (pz) { dealDmg(G, u, tg, pz.dps * ((G.kind==='arena'||G.kind==='bg') ? T2K.envenomPvP : T2K.envenom), { raw: 1, khPoison:1 }); ev(G, { k: 't2', e: 'envenom', u: u.id, t: tg.id }) } }
      if (f.t_chainkill && n >= 5 && bk) { u.cp = 3; ev(G, { k: 't2', e: 'chainkill', u: u.id }) }
      return true;
    }
    case 'r_cloud': {
      if (!f.t_plaguebody) return false;
      G.fz.push({ id: G.nid++, k: 'cloud', x: u.x, y: u.y, r: 150, t: 8, acc: 0, dmg: 78 * m, thr: 1, by: u.id, follow: u.id, pacc: 0 }); S.follow = 1; return true;
    }
    case 'r_phantom': {
      const list = [tg].concat(t2foes(G, u, u.x, u.y, 300).filter(e => e !== tg).sort((a, b) => dist(u, a) - dist(u, b))).slice(0, 3); while (list.length < 3) list.push(tg);
      for (const e of list) if (e.alive) { t2behind(G, u, e); dealDmg(G, u, e, t2v(G,'phantom') * m, { phys: 1, melee: 1, crit: 1 }) }
      if (tg.alive) t2behind(G, u, tg); khComboFill(G, u); ev(G, { k: 't2', e: 'phantom', u: u.id }); u.act = 'atk'; return true;
    }
    /* —— 牧师 —— */
    case 'p_smite': {
      if (!f.t_twinsear) return false;
      const s = hasBuff(tg, 'sear', u.id), d = hasBuff(tg, 'drain', u.id), both = !!(s && d);
      addProj(G, u, tg, 'holy', 700, { dmg: 330 * m * focus * u.pow * (both ? 1 + T2K.twinsear : 1), big: both ? 1 : 0, khDot:f.sear?'sear':null, khDps:70*m*u.pow }); return true;
    }
    case 'p_prayer': {
      if (f.t_hexflame) {
        if (!t2ok(u, tg)) return true;
        // 原群愈是自身技能，不经过普通敌对技能的首领开怪入口。
        engage(G, tg, u);
        for (const e of t2foes(G, u, tg.x, tg.y, 150)) {
          if (G.big && e.arena && !e.combat) continue;
          if (khStatusHit(G, u, e, t2v(G,'hex') * m, {})) addBuff(e, 'sear', 8, { dps: 70 * (1 + skb(u, 'p_smite', 'dmg')) * u.pow, by: u.id, acc: 0 });
        }
        ev(G, { k: 't2', e: 'hexflame', u: u.id, x: tg.x, y: tg.y }); return true;
      }
      if (f.t_prayershield) {
        const ids=[],v=700*khSuWardMul(G,u,id)*(1+skb(u,'p_ward','dmg'))*khSpecScale(G,u,'ward')*u.pow*.4*(empowered?.legacy?1.25:empowered?.mult||1);
        for(const p of G.party)if(p.alive&&dist(u,p)<=HEAL_RANGE&&p.shield<v){
          p.khWardSource=null;p.shU=u.id;p.shK=id;p.shield=v;p.shieldT=12;p.wardBy=0;p.t2ward=u.id;ids.push(p.id)
        }
        ev(G,{k:'t2',e:'massward',u:u.id,ids});return true
      }
      if (!(f.t_spring || f.t_rebirth)) return false;
      const n = u.stk && u.stk.id === 'spring' ? u.stk.n : 0, k = 1 + .04 * (f.t_spring || 0) * n, full = f.t_rebirth && n >= 10; if (n) u.stk = null;
      for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) { healU(G, u, p, 380 * m * k); if (full) addBuff(p, 'hot', 8 + skb(u, 'p_hot', 'dur'), { hps: 120 * (1 + skb(u, 'p_hot', 'dmg')) * u.pow, by: u.id, acc: 0 }) }
      if (n) ev(G, { k: 't2', e: 'springburst', u: u.id, n }); return true;
    }
    case 'p_ward': {
      if (f.t_sprout) {
        const b = addBuff(tg, 't_sprout', 12, { hps: 75 * m * u.pow, by: u.id, acc: 0, pop: 620 * (1 + skb(u, 'p_mend', 'dmg')) * .8 * u.pow });
        t2Sprout(G, u, tg, b);
        return true;
      }
      if (!(f.t_massward || f.t_wardbreak || f.t_faith)) return false;
      S.wardN = (S.wardN || 0) + 1; const all = f.t_massward && S.wardN % 5 === 0;
      const ids=all?[]:null;
      for (const p of all ? G.party : [tg]) if (p.alive && (p === tg || dist(u, p) <= HEAL_RANGE) && (!G.night?.drake||ntSameBank(G,u,p))) {
        if(all)ids.push(p.id);
        p.khWardSource=null; p.shU=u.id; p.shK=id; p.shield = 700 * m * u.pow * khSuWardMul(G,u,id) * (p === tg ? 1 : .6); p.shieldT = 12; p.wardBy = 0; p.t2ward = u.id; if (f.wardmend) healU(G, u, p, p.hpMax * .08, 1) }
      if (all) ev(G, { k: 't2', e: 'massward', u: u.id, ids }); return true;
    }
    case 'p_bloom': {
      if (!f.t_grove) return false;
      u.t2z.push({ k: 'grove', x: u.x, y: u.y, r: 200, t: 12, dur: 12, acc: 0, v: T2K.grove * m }); ev(G, { k: 't2', e: 'grove', u: u.id, x: u.x, y: u.y }); return true;
    }
    case 'p_soulburn': {
      let tot = 0; for (const k of ['sear', 'drain']) { const b = hasBuff(tg, k, u.id); if (b) { tot += b.dps * Math.max(0, b.t); b.t = 0 } }
      dealDmg(G, u, tg, tot * T2K.soulburn + 200 * m * u.pow, { raw: 1 });
      for (const e of t2foes(G, u, tg.x, tg.y, 160)) addBuff(e, 'sear', 8, { dps: 70 * (1 + skb(u, 'p_smite', 'dmg')) * u.pow, by: u.id, acc: 0 });
      ev(G, { k: 't2', e: 'soulburn', u: u.id, x: tg.x, y: tg.y }); return true;
    }
    /* —— 法师 —— */
    case 'm_bolt': {
      if (f.t_frostbolt) { addProj(G, u, tg, 'ice', 760, { dmg: 560 * m * focus * u.pow * T2K.frostbolt * (1 + .04 * (f.t_frostrune || 0)), slow: 3, big: 1, khFrom:'m_frostbolt' }); S.hsNow = 0; return true }
      if (!S.hsNow) return false;
      addProj(G, u, tg, 'fire', 620, { dmg: 560 * m * focus * u.pow, khFrom:id, hs: f.hotstreak ? 1 : 0, t2hs: 1 }); S.hsNow = 0; return true;
    }
    case 'm_pyro': {
      if (!S.hsNow && !(empowered && f.t_chase)) return false;
      addProj(G, u, tg, 'fire', 620, { dmg: 1300 * m * u.pow * (empowered?.data?.pyro||(empowered?.legacy?KH_PYRO_PROC_DMG:1)), hs: f.hotstreak ? 1 : 0, big: 1, t2hs: 1, khFrom:id, khDot:'pyro', khDps:60*m*u.pow }); S.hsNow = 0; return true;
    }
    case 'm_ring': {
      if (!f.t_firering) return false;
      const at = tg || u;
      if (at !== u) engage(G, at, u);
      for (const e of t2foes(G, u, at.x, at.y, 150)) { if (khStatusHit(G, u, e, 180 * m * T2K.firering, {})) addBuff(e, 't_burn', 4, { dps: T2K.burn * m * u.pow, by: u.id, acc: 0 }) }
      if (f.hotstreak) {
        if (khProcActor(G,u)) khArcFire(G,u,1);
        else khOldStreak(G,u);
      }
      ev(G, { k: 't2', e: 'firering', u: u.id, x: at.x, y: at.y }); return true;
    }
    case 'm_counter': {
      if (!f.t_thunderlock) return false;
      const khCut = !!tg.bc?.intr; tryIntr(G, u, tg); engage(G, tg, u); dealDmg(G, u, tg, T2K.thunderlock * m, {}); if (tg.alive) { if (tg.kind === 'mob') addBuff(tg, 'root', 3); else addBuff(tg, 'slow', 3) }
      if (f.charge && (khCut||khPvpG(G))) u.stk = { id: 'charge', n: t2charge(u), t: f.t_stormheart ? 8 : 4 }; ev(G, { k: 't2', e: 'thunder', u: u.id, x: tg.x, y: tg.y }); return true;
    }
    case 'm_phoenix': S.phx = { t: 12, acc: .5, m, a: u.face }; ev(G, { k: 't2', e: 'phoenix', u: u.id }); return true;
    case 'm_abyss': u.t2z.push({ k: 'abyss', x: tg.x, y: tg.y, r: 160, t: 8, dur: 8, acc: .5, v: t2v(G,'abyss') * m }); engage(G, tg, u); ev(G, { k: 't2', e: 'abyss', u: u.id, x: tg.x, y: tg.y }); return true;
    case 'm_storm': addBuff(u, 't_storm', 10); ev(G, { k: 't2', e: 'storm', u: u.id }); return true;
  }
  return false;
}
function tal2Quake(G, u) {      // 三叠浪：震一下
  const Q = u.t2s.quake; for (const e of t2foes(G, u, u.x, u.y, 135)) dealDmg(G, u, e, 260 * Q.m * t2v(G,'quake'), { phys: 1, khWarDirect:1, thr: Q.threat || 3 });
  if (u.flags.fury) khFrontFury(G, u, t2fury(u)); ev(G, { k: 't2', e: 'quake', u: u.id, x: u.x, y: u.y });
  Q.n--; Q.t = .6; if (Q.n <= 0) u.t2s.quake = null;
}
/* ---------- 惩戒、咒主修的副系天赋（data/talents.js 的 alt，flag 都以 t_a_ 开头） ---------- */
const tal2Mend = (G, u, t, k) => { if (t?.alive && t.hp < t.hpMax && k > 0) healU(G, u, t, t.hpMax * k, 1) };      // 按对方最大生命回几成，满血不回
function tal2AltLow(G, u) {
  let low = null;
  for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE && (!low || p.hp / p.hpMax < low.hp / low.hpMax)) low = p;
  return low
}
function tal2AltAfter(G, u, id) {
  const f = u.flags, S = u.t2s;
  if (id === 'pl_strike') tal2Mend(G, u, u, .005 * (f.t_a_strike || 0) * (f.t_a_brave && u.hp < u.hpMax * .5 ? 2 : 1));
  else if (id === 'pl_judge') { if (f.t_a_judge) tal2Mend(G, u, tal2AltLow(G, u), .005 * f.t_a_judge) }
  else if (id === 'p_drain') {
    if (f.t_a_give) tal2Mend(G, u, tal2AltLow(G, u), .01 * f.t_a_give);
    if (f.t_a_flow) S.flow = 6;
    const v = 100 * (f.t_a_shell || 0) * u.pow;
    if (v && u.shield < v) { u.khWardSource = null; u.t2ward = 0; u.shU = u.id; u.shK = id; u.shield = v; u.shieldT = 8; u.wardBy = 0 }
  } else if (id === 'p_soulburn' && f.t_a_rain) for (const p of G.party) if (p.alive && dist(u, p) <= HEAL_RANGE) tal2Mend(G, u, p, .01 * f.t_a_rain);
}
function tal2AltTick(G, u) {      // 余荫：快不行了自动套一层庇护，挡多少和自己按的一样
  const f = u.flags, C = u.t2c;
  if (!f.t_a_ward || C.awp > 0 || u.shield > 0 || u.hp >= u.hpMax * .4) return;
  C.awp = 45;
  u.khWardSource = null; u.t2ward = f.t_wardbreak ? u.id : 0; u.shU = u.id; u.shK = 'p_ward';
  u.shield = 700 * (1 + skb(u, 'p_ward', 'dmg')) * u.pow; u.shieldT = 12; u.wardBy = 0;
  if (f.wardmend) healU(G, u, u, u.hpMax * .08, 1);
  ev(G, { k: 't2', e: 'altward', u: u.id })
}
function tal2AltSec(G, u) {
  const f = u.flags, S = u.t2s;
  if (f.t_a_ground && G.fz.some(z => z.by === u.id && z.k === 'holy' && len2(u.x - z.x, u.y - z.y) <= z.r)) tal2Mend(G, u, u, .01);
  if (S.flow > 0) { S.flow--; tal2Mend(G, u, u, .005 * f.t_a_flow) }
}
/* ---------- 放完技能顺手的事（原来那段和上面 tal2Do 放完都走这里） ---------- */
function tal2After(G, u, id, tg) {
  const f = u.flags, S = u.t2s || t2state(u), m = 1 + skb(u, id, 'dmg'), foe = t2ok(u, tg) ? tg : null; u.t2sk = '';
  if (f.khBranch === 3 && (u.cls === 'paladin' || u.cls === 'priest') && u.t2s) tal2AltAfter(G, u, id);
  switch (id) {
    case 'w_bash': if (f.t_bastion) addBuff(u, 't_bastion', 6); break;
    case 'w_charge': if (f.t_chargesunder && f.sunder && foe) { khFrontSunder(G, u, foe, 2, t2cap(u)) } break;
    case 'w_rage': if (f.t_ragesea) { S.bz = 1; S.bzExt = 0; S.bzCrit = 0 } break;
    case 'pl_strike':
      if (foe && f.seal && ((f.t_sealx && G.rnd() < .2 * f.t_sealx) || hasBuff(u, 't_ray'))) { const b = hasBuff(foe, 'seal', u.id); if (b) b.n = Math.min(3, b.n + 1) }
      if (f.t_holyarmor) { const b = hasBuff(u, 't_harm'); addBuff(u, 't_harm', 10, { n: Math.min(5, (b ? b.n : 0) + 1) }) }
      break;
    case 'pl_judge': if (f.t_sealward) { const v = 200 * f.t_sealward * u.pow; if (u.shield < v) { u.khWardSource=null; u.t2ward=0; u.shU=u.id; u.shK='pl_judge'; u.shield = v; u.shieldT = 8; u.wardBy = 0 } } break;
    case 'pl_light': {
      if (S.inst === 'glow' && u.stk && u.stk.id === 'glow') {      // 满溢：用掉光蕴，溅给血最少的另一个人
        u.stk = null; let low = null, lv = 2; for (const p of G.party) if (p.alive && p !== tg && dist(u, p) <= HEAL_RANGE && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p }
        if (low) healU(G, u, low, 520 * m); ev(G, { k: 't2', e: 'overflow', u: u.id });
      } else if (f.t_glow) addStk(u, 'glow', 5, 30);
      if (hasBuff(u, 't_corona')) for (const p of G.party) if (p.alive && p !== tg && dist(u, p) <= HEAL_RANGE) healU(G, u, p, 520 * m * .2);
      S.inst = ''; break;
    }
    case 'h_quick': if (f.t_echo && foe && u.pet) { const p = u.pet; p.act = 'atk'; p.actT = 0; p.tid = foe.id; p.face = datan2(foe.y - p.y, foe.x - p.x); if (dealDmg(G, u, foe, 48 * p.k, { phys: 1, nocrit: 1, khFang:1 })) khArcBite(G,u,foe); t2petBite(G, u, foe) } break;
    case 'h_roll': if (f.t_rollshot) S.rollshot = 1; if (f.t_snake) addBuff(u, 't_snake', 4); break;
    case 'h_bite': if (f.t_beastking && foe) for (const e of t2foes(G, u, foe.x, foe.y, 120)) if (e !== foe) addBuff(e, 'bleed', khArcBeastBleed(G,u), { dps: khBiteBleed(u,m), by: u.id, acc: 0 }); break;
    case 'h_bomb': if (f.t_toxicburst && foe && !khArcDetonated(G,u)) u.t2z.push({ k: 'tox', x: foe.x, y: foe.y, r: 95, t: 1, dur: 1 }); break;
    case 'r_step':
      u.khStepAt=G.t;
      if (f.t_ghost) addBuff(u, 'evade', Math.max(t2n(u, 't_ghost'), (hasBuff(u, 'evade') || { t: 0 }).t));
      if (f.t_daze && foe) stunMob(foe, .3 * f.t_daze);
      if (f.t_shadowenergy) { gainRes(u, 15 * f.t_shadowenergy); addBuff(u, 't_glide', 6) }
      if (f.t_poisonstep && foe) { for (const e of t2foes(G, u, foe.x, foe.y, 120)) t2poison(G, u, e, 1); ev(G, { k: 't2', e: 'poisonstep', u: u.id, x: foe.x, y: foe.y }) }
      break;
    case 'r_flurry': if (f.t_windshadow) { const b = hasBuff(u, 'flurry'); if (b) b.t += 4 } break;
    case 'p_smite': S.fast = 0; break;
    case 'p_bell': if (f.t_massbell && tg) { for (const p of G.party) if (p !== tg && p.alive && dist(p, tg) <= 200) { const b = hasBuff(p, 'bell'); if (!b || b.t < 3) addBuff(p, 'bell', 3) } ev(G, { k: 't2', e: 'massbell', u: tg.id }) } break;
    case 'm_blink': if (f.t_firetrail && S.bx !== undefined) u.t2z.push({ k: 'flame', x: S.bx, y: S.by, r: 90, t: 4, dur: 4, acc: 0, v: T2K.burn * 1.2 }); if (f.t_blinkguard) addBuff(u, 't_bguard', 3); break;
  }
  if (SK[id].buff) return;
  if (f.t_stormheart && u.stk && u.stk.id === 'charge') u.stk.t = 8;
  if (f.t_discharge && f.charge) {      // 放电：叠满以后再出手的那一下放出去
    if (S.dis) { S.dis = 0; const c = foe || G.byId[u.target], n = u.stk && u.stk.id === 'charge' ? u.stk.n : t2charge(u); if (t2ok(u, c)) { for (const e of t2foes(G, u, c.x, c.y, 120)) dealDmg(G, u, e, T2K.discharge * n, {khSkill:"m_discharge"}); ev(G, { k: 't2', e: 'discharge', u: u.id, t:c.id,n, x: c.x, y: c.y }) } u.stk = null }
    else if (u.stk && u.stk.id === 'charge' && u.stk.n >= t2charge(u)) S.dis = 1;
  }
  if (hasBuff(u, 't_storm') && id !== 'm_storm') { const c = foe || G.byId[u.target]; if (t2ok(u, c)) { dealDmg(G, u, c, T2K.storm[0] + T2K.storm[1] * (u.stk && u.stk.id === 'charge' ? u.stk.n : 0), {}); ev(G, { k: 't2', e: 'bolt', u: u.id, x: c.x, y: c.y }) } }
}
/* 怒溢：输出战士怒气 80 以上，普攻之后多耗 20 怒气多砍一截（不占公共冷却）。破甲每层多一成，血怒必定暴击 */
const WAR_K = { rend: 260, rendCrit: .1, blade: 170, bladeN: .1, dump: 90, dumpGap: 70, gap: .5 };      // 裂锋、血刃的伤害（强度 100% 时）、裂锋给狂澜加的暴击、血刃每层血怒加几成；电脑：怒气到 dump 先按裂锋，重斩在冷却时到 dumpGap 就按，重斩还要等 gap 秒以上时裂锋补空档
function warOverflow(G, u, tg) {
  u.res -= WAR_OVF.cost; if (khOrHas(u)) khOrCall(G, u, 'spend', 'auto', WAR_OVF.cost); const sd = u.flags.sunder ? hasBuff(tg, 'sunder', u.id) : null, k = 1 + (sd ? .1 * sd.n : 0);
  const ck = u.flags.fury ? .3 : 0; u.crit += ck; dealDmg(G, u, tg, WAR_OVF.dmg * k, { phys: 1, melee: 1 }); u.crit -= ck; ev(G, { k: 't2', e: 'ovf', u: u.id, t: tg.id });
}
/* 契兽咬了一口以后：同心叠层、兽王溅射 */
function t2petBite(G, u, tg) {
  const f = u.flags; if (!tg) return;
  if (f.t_bond) addStk(u, 'bond', 5, 6);
  if (f.t_beastking) for (const e of t2foes(G, u, tg.x, tg.y, 90)) if (e !== tg && (e.combat || u !== G.player || !khManualPve(G))) dealDmg(G, u, e, (khPvpG(G)?24:48) * u.pet.k, { khSkill:'pet_splash', phys: 1, nocrit: 1 });
}
/* ---------- 飞行物打中以后 ---------- */
function tal2Proj(G, u, tg, p, r) {
  const f = u.flags, S = u.t2s; u.t2p = null;
  if (f.t_kindling && p.khFrom === 'm_bolt' && r) S.kin = r < 0 ? 0 : (S.kin || 0) + 1;
  if (p.t2hs && f.t_chase && p.khLanded && tg.alive) {
    // 追焰不经过套装的直伤结算，按本次出手完整的焰心伤害分击。
    const base=p.khBoost?.data?.pyroOnHit?p.dmg*KH_PYRO_PROC_DMG:p.dmg;
    const dmg=base*T2K.chase;
    addProj(G,u,tg,'fire',720,{dmg,t2sub:1});
    // 炎系副修不再能学连环电。追焰额外分击已交战目标，脱战时取消，不再触发强化。
    if(p.khFrom==='m_pyro'&&(G.kind==='field'||G.kind==='dungeon')){
      let n=0;
      for(const e of t2foes(G,u,tg.x,tg.y,130))if(e!==tg&&e.combat){
        addProj(G,u,e,'fire',720,{dmg:base*T2K.chaseSpread,t2sub:1,khExtra:1,khBasic:1});
        if(++n===6)break;
      }
    }
  }
  if (p.k === 'ice' && f.t_icesplit && r < 0 && hasBuff(tg, 'chill')) { for (const e of t2foes(G, u, tg.x, tg.y, 130)) if (e !== tg) { if (khStatusHit(G, u, e, p.dmg * .3, { raw: 1 })) addBuff(e, 'chill', 5) } ev(G, { k: 't2', e: 'icesplit', x: tg.x, y: tg.y }) }
}
/* ---------- 每一拍 ---------- */
function t2EndEffects(u) {
  const S = u.t2s;
  u.t2z.length = 0;
  S.quake = S.phx = S.rl = S.loc = null;
  S.bz = S.dis = S.flow = 0;
}
function tal2Tick(G, u, dt) {
  const f = u.flags, S = u.t2s, C = u.t2c;
  if (S.stg===undefined)S.stg=G.stageI;
  if (S.stg !== G.stageI) { S.stg = G.stageI; t2EndEffects(u) }
  for (const k in C) if (C[k] > 0) C[k] -= dt;
  const P = u.pet; if (P && P.act === 'atk' && P.actT === 0) { if (f.t_petspeed) P.t -= .1 * f.t_petspeed; if (hasBuff(u, 't_frenzy')) P.t *= .5; t2petBite(G, u, G.byId[P.tid]) }      // 契兽这一拍刚咬了一口
  if (f.t_autoward && u.hp < u.hpMax * .35 && !(C.aw > 0) && u.shield <= 0) { u.khWardSource=null; u.t2ward=0; u.shU=u.id; u.shK='tal'; u.shield = 900 * u.pow; u.shieldT = 8; u.wardBy = 0; C.aw = [90, 70, 50][f.t_autoward - 1]; ev(G, { k: 't2', e: 'autoward', u: u.id }) }
  tal2AltTick(G, u);
  if (f.t_vanish && u.hp < u.hpMax * .4 && !(C.vn > 0)) { addBuff(u, 'evade', 3); C.vn = [90, 70, 50][f.t_vanish - 1]; ev(G, { k: 't2', e: 'vanish', u: u.id }) }
  if (f.t_autobell && u.hp < u.hpMax * .4 && !(C.ab > 0)) { addBuff(u, 'bell', 5); C.ab = [90, 70, 50][f.t_autobell - 1]; ev(G, { k: 't2', e: 'autobell', u: u.id }) }
  if (S.follow) { let any = false; for (const z of G.fz) if (z.by === u.id) { if (z.follow) { z.x = u.x; z.y = u.y; any = true } else if (z.followT) { const t = G.byId[z.followT]; if (t && t.alive) { z.x = t.x; z.y = t.y } any = true }
      if (z.pacc !== undefined && f.t_plaguebody) { z.pacc += dt; if (z.pacc >= 1) { z.pacc -= 1; for (const e of t2foes(G, u, z.x, z.y, z.r)) t2poison(G, u, e, 1) } } }
    if (!any) S.follow = 0 }
  if (S.quake) { S.quake.t -= dt; if (S.quake.t <= 0) tal2Quake(G, u) }
  if (G.led) G.led.at(u.id, S.bz ? S.bzK : 0);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
  if (S.bz && !hasBuff(u, 'berserk')) { S.bz = 0; for (const e of t2foes(G, u, u.x, u.y, 160)) dealDmg(G, u, e, T2K.sea[0] + T2K.sea[1] * S.bzCrit, { phys: 1 }); ev(G, { k: 't2', e: 'sea', u: u.id, x: u.x, y: u.y, n: S.bzCrit }) }      // 怒海：狂暴结束炸开
  if (G.led) G.led.at(u.id, S.rl && S.rl.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
  if (S.rl && !hasBuff(u, 'immune')) {      // 还光：圣盾结束，记下的伤害一半治疗、一半圣火
    const v = S.rl.acc * .5, al = G.party.filter(p => p.alive && dist(u, p) <= 300), fs = t2foes(G, u, u.x, u.y, 160); S.rl = null;
    if (v > 0) { for (const p of al) healU(G, u, p, v / al.length, 1); for (const e of fs) dealDmg(G, u, e, v, { raw: 1, thr: 2, khReturned: 1 }) } ev(G, { k: 't2', e: 'rloff', u: u.id, v: Math.round(v) });
  }
  if (G.led) G.led.at(u.id, S.loc && S.loc.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
  if (S.loc) {      // 飞蝗
    if (!hasBuff(u, 't_locust')) S.loc = null;
    else { S.loc.acc += dt; if (S.loc.acc >= .5) { S.loc.acc -= .5; const c = G.byId[S.loc.tid], at = t2ok(u, c) ? c : G.byId[u.target]; if (t2ok(u, at)) { for (const e of t2foes(G, u, at.x, at.y, 200)) { if (!S.loc || !u.alive) break; if (khStatusHit(G, u, e, t2v(G,'locust') * S.loc.m, { khSkill:'h_locust', phys: 1 })) addBuff(e, 'poison', 6, { dps: 80 * (1 + skb(u, 'h_quick', 'dmg')) * u.pow, by: u.id, acc: 0 }) } ev(G, { k: 't2', e: 'volley', u: u.id, x: at.x, y: at.y }) } } }
  }
  if (S.phx) {      // 朱雀：绕着飞，每秒吐一团火
    const B = S.phx; B.t -= dt; B.a += dt * 2.2; B.acc -= dt;
    if (B.t <= 0) S.phx = null;
    else if (B.acc <= 0) { B.acc += 1; const c = G.byId[u.target]; if (t2ok(u, c) && dist(u, c) < 560) { const bx = u.x + dcos(B.a) * 42, by = u.y + dsin(B.a) * 26; G.proj.push({ id: G.nid++, k: 'fire', x: bx, y: by, px: bx, py: by, tid: c.id, s: u.id, spd: 640, dmg: 560 * T2K.phoenix * B.m * u.pow, phys: 0, slow: 0, hs: f.hotstreak ? 1 : 0, t2bird: 1, khFrom:'m_phoenix' }); if (c.threat && !c.combat) engage(G, c, u) } }
  }
  if (hasBuff(u, 't_storm') && u.stk && u.stk.id === 'charge' && u.stk.t < 1) u.stk.t = 1;      // 九霄：充能不散
  if ((f.t_searproc || f.t_plague || f.t_scorch || f.t_a_ground || f.t_a_flow) && (S.sec = (S.sec || 0) + dt) >= 1) {      // 每秒算一次的：燎魂、百毒、炽壤、燎原、绵长
    S.sec -= 1; tal2AltSec(G, u);
    let pz = 0;      /* 百毒：只要有怪中着我的毒就掷一次（以前是每只中毒的怪各掷一次——一群怪全中毒时爆裂陷阱几乎每秒都好，跟毒爆一起无限循环） */
    for (const e of G.units) if (e.team !== u.team && e.alive && !e.reset) {
      if (f.t_searproc && !S.fast) { const b = hasBuff(e, 'sear', u.id); if (b && G.rnd() < T2K.searproc * f.t_searproc) { S.fast = 1; ev(G, { k: 't2', e: 'searproc', u: u.id }) } }
      if (f.t_plague && !pz && hasBuff(e, 'poison', u.id)) pz = 1;
      if (f.t_scorch) for (const z of G.fz) if (z.by === u.id && z.k === 'holy' && len2(e.x - z.x, e.y - z.y) <= z.r + e.r) { gainRes(u, 6); break }
    }
    if (pz && u.cds.h_bomb > 0 && G.rnd() < .1 * f.t_plague) { u.cds.h_bomb = 0; ev(G, { k: 't2', e: 'plague', u: u.id }) }
  }
  /* 挂在怪身上、由我来跳的：炎环、火遁的灼烧（t_burn）；挂在队友身上的春芽 */
  for (const e of G.units) { if (!e.alive) continue; const b = e.buffs.length ? hasBuff(e, e.team === u.team ? 't_sprout' : 't_burn', u.id) : null; if (!b) continue;
    if (G.led) G.led.at(u.id, b.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    if (b.id === 't_sprout' && t2Sprout(G, u, e, b)) continue;
    b.acc += dt; if (b.acc < 1) continue; b.acc -= 1;
    if (b.id === 't_burn') dealDmg(G, u, e, b.dps, { raw: 1, khPeriodic:b.id });
    else healU(G, u, e, b.hps, 1, true,false,'t_sprout');
  }
  /* 自己放在地上的：圣泉、灵木、北冥、火遁留下的火、毒爆的定时 */
  for (let i = u.t2z.length - 1; i >= 0 && u.alive; i--) {
    const z = u.t2z[i]; z.t -= dt;
    if (G.led) G.led.at(u.id, z.lsk);      /* 伤害统计按来源记账：这一下算谁的哪一招（24_led.js，寅） */
    if (z.k === 'tox') { if (z.t <= 0) { u.t2z.splice(i, 1); tal2Tox(G, u, z) } continue }
    z.acc -= dt; if (z.acc <= 0) { z.acc += z.k === 'flame' ? .5 : 1;
      if (z.k === 'spring' || z.k === 'grove') { for (const p of G.party) if (p.alive && len2(p.x - z.x, p.y - z.y) <= z.r) healU(G, u, p, z.v,0,false,false,z.k); if (z.k === 'grove' && f.t_spring) addStk(u, 'spring', 10, 30) }
      else for (const e of t2foes(G, u, z.x, z.y, z.r)) { dealDmg(G, u, e, z.v, { nocrit: z.k === 'flame' ? 1 : 0, khPeriodic:z.k }); if (z.k === 'abyss' && e.alive) { addBuff(e, 'chill', 1.5); if (e.kind === 'mob') addBuff(e, 'slow', 1.5) } }
    }
    if (z.t <= 0) u.t2z.splice(i, 1);
  }
}
function tal2Tox(G, u, z) {      // 毒爆：爆裂陷阱落地那一下，引爆中毒的（剩下的毒伤一下打出来，毒就散了）、没中毒的染上毒
  const base = 80 * (1 + skb(u, 'h_quick', 'dmg')) * u.pow; let n = 0;      /* 引爆完不再给它续一整份新毒：以前炸完马上又挂满 6 秒，陷阱一好就再炸一整份，毒伤翻了好几倍 */
  for (const e of t2foes(G, u, z.x, z.y, z.r)) { const b = hasBuff(e, 'poison', u.id); if (b) { dealDmg(G, u, e, b.dps * Math.max(0, b.t) * T2K.tox, { khSkill:'h_tox',raw: 1 }); rmBuff(e, 'poison', u.id); n++; gainRes(u, 5) } else if (e.alive) addBuff(e, 'poison', 6, { dps: base, by: u.id, acc: 0 }) }
  ev(G, { k: 't2', e: 'tox', u:u.id, x: z.x, y: z.y, n });
}
/* 山海秘境里的坦克：有小怪没在打自己就先拉。
   铁壁战士：三只以上跑掉先立镇岳，身边两只以上盾击震一圈（震怒），再把回旋盾扔向跑得最远的那只。
   守誓圣骑：号令以跑得最远、还够得着的那只为目标（秘境号令按圣骑身边 320 码算，目标本身一定被拉回来）。 */
function tal2KsPull(G, u, tg, foes, f, ready, go) {
  const loose = foes.filter(e => e.kind === 'mob' && e.alive && e.combat && e.target !== u.id); if (!loose.length) return false;
  const reach = loose.filter(e => dist(u, e) - e.r <= 330), far = (reach.length ? reach : loose).slice().sort((a, b) => dist(u, b) - dist(u, a))[0];
  const aim = id => { const t0 = u.target; u.target = far.id; const ok = go(id); u.target = t0; return ok };
  if (u.cls === 'paladin') return !!(f.t_masstaunt && ready('pl_taunt') && aim('pl_taunt'));
  const nearL = loose.filter(e => dist(u, e) - e.r <= KS_TANK.bashR).length;
  if (f.t_cap && ready('w_mount') && loose.length >= 3 && go('w_mount')) return true;
  if (f.t_bashaoe && ready('w_bash') && nearL >= 2 && dist(u, tg) - tg.r <= u.r + MELEE_R && go('w_bash')) return true;
  return !!(f.t_throwtaunt && ready('w_taunt') && aim('w_taunt'));
}
/* ---------- 电脑怎么用（botAct 里：原来 want 表那一圈之后、按职业出手之前）。返回 true = 这一下出手了 ---------- */
function tal2Bot(G, u, tg, foes, still, near, hurt) {
  const f = u.flags, S = u.t2s || {}, has = id => u.sk.indexOf(id) >= 0, ready = id => has(id) && !((u.cds[id] || 0) > 0), go = id => castSk(G, u, id) === 'ok';
  const big = tg.kind === 'boss' || foes.length >= 2 || G.kind === 'arena';
  switch (u.cls) {
    case 'warrior':
      if (roleOf(u) === 'dps' && u.gcd <= 0 && !u.cast && dist(u, tg) - tg.r <= u.r + MELEE_R) {      // 输出战士：怒气快满先用裂锋泄掉，再打体系（血刃 / 断岳），重斩好了先按重斩（不要钱还涨怒气），重斩还要等一阵时裂锋补空档
        const keep = (has('w_cleave') && !(u.cds.w_cleave > 1.5) ? skv(u, 'w_cleave', 'cost') : 0) + (has('w_bloodblade') && !(u.cds.w_bloodblade > 1.5) ? 20 : 0);
        if (near(135) >= 2 && ready('w_quake') && u.res >= 40 && go('w_quake')) return true;      /* 身边两只以上：先震地 */
        if (ready('w_rend') && (u.res >= WAR_K.dump || (u.res >= WAR_K.dumpGap && (u.cds.w_slash || 0) > 0)) && go('w_rend')) return true;      /* 怒气快满：先泄（重斩好了的时候等更满一点再泄） */
        if (ready('w_bloodblade') && (!f.fury || (u.stk && u.stk.id === 'fury' && u.stk.n >= 3)) && go('w_bloodblade')) return true;
        if (ready('w_rend') && (u.cds.w_slash || 0) > WAR_K.gap && u.res >= 30 + keep && go('w_rend')) return true;      /* 重斩还要等一阵：裂锋补空档（只差一点就等重斩，重斩不要钱还涨怒气） */
      }
      if (ready('w_mount') && big && (u === G.tank || G.party.length === 1) && (u.hp < u.hpMax * .6 || hurt(.6) >= 2)) go('w_mount');
      if (ready('w_army') && big && dist(u, tg) - tg.r < 400 && go('w_army')) return true;
      if (f.t_tripquake && !S.quake && u.res >= 40 && near(135) >= 1 && go('w_quake')) return true;
      if (f.t_throwtaunt && (u === G.tank) && ready('w_taunt')) { let loose = 0; for (const e of foes) if (e.target !== u.id && e.kind === 'mob') loose++; if (loose >= 2) { go('w_taunt') } }
      break;
    case 'paladin': {
      const r = roleOf(u);
      if (ready('pl_corona') && (hurt(.55) >= 2 || (G.party.length === 1 && u.hp < u.hpMax * .5))) go('pl_corona');
      if (r === 'heal') {
        if (hasBuff(u, 't_corona')) { let low = null, lv = .95; for (const p of G.party) if (p.alive && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p } if (low) { u.ftarget = low.id; if (go('pl_light')) return true } }
        if (f.t_holyspring && ready('pl_ground') && hurt(.8) >= 1 && go('pl_ground')) return true;
        if (f.t_glow && ready('pl_dawn') && u.stk && u.stk.id === 'glow' && u.stk.n >= 5 && hurt(.8) >= 2 && go('pl_dawn')) return true;
        if (f.t_overflow && still && u.stk && u.stk.id === 'glow' && u.stk.n >= 5 && hurt(.75) >= 1) { let low = null, lv = 2; for (const p of G.party) if (p.alive && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p } u.ftarget = low.id; if (go('pl_light')) return true }
      }
      if (ready('pl_ray') && go('pl_ray')) return true;
      if (f.t_masstaunt && u === G.tank && ready('pl_taunt')) { let loose = 0; for (const e of foes) if (e.target !== u.id && e.kind === 'mob') loose++; if (loose >= (G.ks ? 1 : 2)) go('pl_taunt') }      /* 山海秘境：跑掉一只就号令 */
      break;
    }
    case 'hunter':
      if (ready('h_locust') && go('h_locust')) return true;
      if (f.steady && !u.steady && still && !u.cast && u.gcd <= 0 && ready('h_quick') && go('h_quick')) return true;      // 蓄势：先速射，下一发瞄射读条减半
      if (f.t_rollshot && S.rollshot && go('h_aim')) return true;
      break;
    case 'rogue':
      if (ready('r_phantom') && big && go('r_phantom')) return true;
      if (f.t_windshadow && ready('r_flurry') && big && dist(u, tg) - tg.r < 120) castSk(G, u, 'r_flurry');      // 风影：疾风成了爆发，好了就开
      if (f.t_poisonstep && ready('r_step') && foes.length >= 2 && dist(u, tg) - tg.r < 300) castSk(G, u, 'r_step');
      if ((f.t_ghost || f.t_daze) && ready('r_step') && tg.target === u.id && (f.t_daze || u.hp < u.hpMax * .8) && dist(u, tg) - tg.r < 200) castSk(G, u, 'r_step');      // 绕后、鬼影：被怪盯着打就影步到它背后（愣住、躲几秒）
      if (f.t_poisonstack && u.gcd <= 0 && tg.hp > 500 * tg.pow) { const b = hasBuff(tg, 'poison', u.id); if ((!b || (b.n || 1) < t2pcap(u) || b.t < 4) && (u.cp || 0) < 5 && go('r_poison')) return true }
      break;
    case 'priest': {
      if (roleOf(u) === 'dps') {      // 咒系当输出：别把公共冷却全花在加血上（原来的牧师那段是按治疗写的）
        if (u.cast || u.gcd > 0) return true;
        if (u.hp < u.hpMax * .4 && u.shield <= 0) { u.ftarget = u.id; if (go('p_ward')) return true }
        if (G.party.length === 1 && u.hp < u.hpMax * .5) { u.ftarget = u.id; if (!hasBuff(u, 'hot') && go('p_hot')) return true; if (still && u.hp < u.hpMax * .35 && go('p_mend')) return true }      // 一个人练级：自己顶一顶
        if (ready('p_soulburn')) { const s = hasBuff(tg, 'sear', u.id), d = hasBuff(tg, 'drain', u.id); if (s && d && d.t < 3.5 && go('p_soulburn')) return true }
        if (has('p_drain') && !hasBuff(tg, 'drain', u.id) && tg.hp > 600 * tg.pow && go('p_drain')) return true;
        if (f.t_hexflame && still && ready('p_prayer') && khHexPack(G,u,tg,foes) && go('p_prayer')) return true;
        if (G.party.length > 1 && hurt(.35) >= 1) { let low = null, lv = 2; for (const p of G.party) if (p.alive && p.hp / p.hpMax < lv) { lv = p.hp / p.hpMax; low = p } if (low && !hasBuff(low, 'hot')) { u.ftarget = low.id; if (go('p_hot')) return true } }
        if (still || S.fast) go('p_smite');
        return true;
      }
      if (f.t_rebirth && u.stk && u.stk.id === 'spring' && u.stk.n >= 10 && hurt(.85) >= 2 && go('p_prayer')) return true;
      if (f.t_prayershield && ready('p_prayer') && foes.length) { let bare = 0; for (const p of G.party) if (p.alive && p.shield <= 0) bare++; if (bare >= 3 && go('p_prayer')) return true }
      if (f.t_massbell && ready('p_bell') && hurt(.6) >= 3) { const tk = G.tank && G.tank.alive ? G.tank : u; u.ftarget = tk.id; go('p_bell') }
      break;
    }
    case 'mage':
      if (ready('m_storm') && big) go('m_storm');
      if (ready('m_phoenix') && big && go('m_phoenix')) return true;
      if (ready('m_abyss') && (tg.hp > 1500 * tg.pow || foes.length >= 3) && go('m_abyss')) return true;
      if (f.t_firering && ready('m_ring') && go('m_ring')) return true;
      break;
  }
  return false;
}


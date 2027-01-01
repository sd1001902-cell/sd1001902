/* ---------- 仇恨：谁最招恨打谁 ---------- */
function pickTarget(G, e) {
  const tb = hasBuff(e, 'taunt'); if (tb) { const t = G.byId[tb.by]; if (t && t.alive) { e.target = t.id; return t } }
  if (e.khPull) {
    const q = G.byId[e.khPull];
    if (q && q.alive && G.t - e.combatT < 2.5) return q;
    e.khPull = 0;
  }
  let cur = G.byId[e.target]; if (cur && (!cur.alive || cur.team === e.team)) cur = null;
  let best = null, bv = -1; for (const p of G.party) if (p.alive) { const v = e.threat[p.id] || 0; if (v > bv) { bv = v; best = p } }
  if (!best) return null;
  if (bv <= 0) { let bd = 1e9; for (const p of G.party) if (p.alive) { const d = dist(e, p); if (d < bd) { bd = d; best = p } } }
  if (!cur) { e.target = best.id; return best }
  if (best !== cur && bv > (e.threat[cur.id] || 0) * 1.15 + 60) { e.target = best.id; return best }
  return cur;
}
/* ---------- 怪：闲逛、被惊动、追人、放招、脱战回家 ---------- */
function spawnAdds(G, e, a) {
  const P = G.player;
  for (let i = 0; i < a.cnt; i++) {
    const ang = e.face + PI + (i - (a.cnt - 1) / 2) * 1.15, ad = mkMob(G, a.mob, e.lv, e.x + dcos(ang) * (e.r + 90), e.y + dsin(ang) * (e.r + 90), { hpK: a.hpK || 1, dmgK: e.pow / lvK(e.lv), sumBy: e.id, face: ang });
    ad.stun = .9; ad.idx = i; ad.prio = 2; clampB(G, ad); ad.px = ad.x; ad.py = ad.y; ad.hx = e.hx; ad.hy = e.hy; ad.combat = true; ad.combatT = G.t;
    const pool = G.party.filter(p => p.alive && p !== G.tank), p = i === 0 && P.alive && P !== G.tank ? P : pool.length ? pool[Math.floor(G.rnd() * pool.length)] : G.party.find(q => q.alive); if (p) addThreat(ad, p, 150);
  }
  G.addsT = G.t; ev(G, { k: 'adds', by: e.id });
}
function mobCastDone(G, e, c) {
  if (c.ks) return ksCastDone(G, e, c);      /* 山海秘境：九婴啼 */
  if(G.ks&&c.intr)ksReviewCast(G,c.n,false);
  if (G.big && c.intr) {
    ev(G, { k: 'khUnstopped', u: e.id, n: c.n });
    if (c.khMine && G.player.alive) khCall(G, 'interrupt', '漏断' + c.n + '，下一轮提前留技能', -1);
  }
  const a = c.ab;
  if (c.el) return eliteCastDone(G, e, c);      /* 精英的新招：跃扑、飞钩（16_anim.js） */
  if (c.id === 'pcharge') {      // 冲出去：路上有柱子就撞在柱子上，晕、露破绽，柱子碎一阵子
    const ox = e.x, oy = e.y, L = Math.max(0, c.len - e.r); e.x += dcos(c.ang) * L; e.y += dsin(c.ang) * L; clampB(G, e); ev(G, { k: 'rush', u: e.id, ox, oy });
    if (c.pil >= 0) { const p = G.pillars[c.pil]; p.t = 22; e.stun = a.stun; e.vulnT = a.stun; e.vulnK = a.vuln; e.swing = null; e.act = 'stag'; e.actT = 0; ev(G, { k: 'pillar', u: e.id, x: p.x, y: p.y }) }
  }
  else if (c.id === 'line') { if(G.tw&&e.twRam)twRamCrash(G,e,c);else if(e.starRam)ksStarCrash(G,e,c); const ox = e.x, oy = e.y; e.x += dcos(c.ang) * (a.len - e.r); e.y += dsin(c.ang) * (a.len - e.r); clampB(G, e); ev(G, { k: 'rush', u: e.id, ox, oy }) }
  else if (c.id === 'cast') {
    if (a.eff === 'bolt') { const t = G.byId[c.tid]; if (t && t.alive) addProj(G, e, t, 'vbolt', 560, { dmg: a.dmg * e.pow * e.dmgK }) }
    else if (G.raid && a.eff === 'raidShock') {
      G.st.shock++; if (c.khMine) G.st.miss++;
      ev(G, { k:'shock', u:e.id, n:a.n });
      for(const p of G.party) if(p.alive && !(p.swal>0)){
        raidHit(G,e,p,a.pct,a.n);
        if(G.state!=='play')return;
      }
      khAftershock(G,e,a.n+'未打断',a.wave,3,[50,1.03,1.31]);
    }
    else if (a.eff === 'shock') { G.st.shock++; if (G.intr && !G.intr.done && G.intr.who === 'player') G.st.miss++; ev(G, { k: 'shock', u: e.id, n: a.n }); for (const p of G.party) if (p.alive) dealDmg(G, e, p, p.hpMax * a.pct * e.dmgK, { raw: 1, khN: a.n }); e.stacks++; e.dmgK *= 1.08 }
    else if (a.eff === 'heal') { let low = null, lv = 1; for (const m of (e.landKey?e.pk.team:G.units)) if (m.team === 1 && m.alive && m.hp / m.hpMax < lv) { lv = m.hp / m.hpMax; low = m } if (low) { const v = Math.min(low.hpMax - low.hp, Math.round(low.hpMax * a.pct)); low.hp += v; ev(G, { k: 'mheal', t: low.id, v }) } }
  } else if (c.id === 'summon') spawnAdds(G, e, a);
  else if (c.id === 'los' || c.id === 'chain') mech2CastDone(G, e, c);
  else if (G.raid) mech3CastDone(G, e, c);      /* 团本的读条 */
}
function mobAbil(G, e, ab, tg, reach) {
  const a = ab.a, K = e.pow * e.dmgK, P = G.player; e.wind = a.wind || a.cast || 1.2;
  if (ELITE_K[a.k]) return eliteAbil(G, e, ab, tg);      /* 精英的新招：跃扑、飞钩、裂地（16_anim.js） */
  switch (a.k) {
    case 'cone': if (!reach) return false; e.bc = { id: 'cone', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1 }; addZone(G, { kind: 'cone', x: e.x, y: e.y, r: a.range, a: e.face, half: a.half, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n }); e.act = 'cleave'; break;
    case 'pbaoe': if (!reach) return false; e.bc = { id: 'pbaoe', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1 }; addZone(G, { kind: 'circle', x: e.x, y: e.y, r: a.r, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n }); e.act = 'spin'; break;
    case 'circleT': {
      let pool = G.party.filter(p => p.alive && (a.self || p.id !== e.target)); if (!pool.length) pool = G.party.filter(p => p.alive); if (!pool.length) return false; e.starN++;
      const n = Math.min(pool.length, a.cnt + (a.more && G.rnd() < a.more ? 1 : 0) + (a.star && e.sumI > 0 ? 1 : 0));
      for (let i = 0; i < n; i++) { const j = i + Math.floor(G.rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t }
      if (e.starN % 2 === 1 && P.alive && (a.self || P.id !== e.target) && pool.indexOf(P) >= n) pool[0] = P;      // 隔一次必点玩家一次
      for (let i = 0; i < n; i++) addZone(G, { kind: 'circle', x: pool[i].x, y: pool[i].y, r: a.r, t: a.delay + i * .12, dmg: a.dmg * K, s: e.id, n: a.n, star: a.star ? 1 : 0 });
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'mcast', id: 'circleT', u: e.id, n: a.n }); return true;
    }
    case 'line': {
      let t = tg; if (a.pick === 'far') { let bd = -1; for (const p of G.party) if (p.alive) { const d = dist(e, p); if (d > bd) { bd = d; t = p } } }
      const ang = datan2(t.y - e.y, t.x - e.x); e.face = ang; e.bc = { id: 'line', n: a.n, t: 0, dur: a.wind, intr: 0, hard: 1, ang, ab: a };
      addZone(G, { kind: 'line', x: e.x, y: e.y, a: ang, len: a.len, w: a.w, t: a.wind, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n, stun: a.stun || 0 }); e.act = 'charge';
    } break;
    case 'cast':
      if (a.eff === 'heal') { let need = false; for (const m of (e.landKey?e.pk.team:G.units)) if (m.team === 1 && m.alive && m.hp < m.hpMax * .7) need = true; if (!need) { ab.t = 1.5; return false } }
      if (khCastWait(G, e, a)) { ab.t = .35 + G.rnd() * .5; return false }
      e.bc = { id: 'cast', n: a.n, t: 0, dur: a.cast, intr: a.intr || (G.big && e.mob === 'tq_chao') ? 1 : 0, ab: a, tid: tg.id };
      if (e.bc.intr) setIntrDuty(G, e); e.act = 'cast'; break;
    case 'dot': { const pool = G.party.filter(p => p.alive && p.id !== e.target && !hasBuff(p, 'dot')); if (!pool.length) return false; const p = pool[Math.floor(G.rnd() * pool.length)]; addBuff(p, 'dot', a.t, { pct: a.pct, acc: 0 }); ev(G, { k: 'dot', t: p.id, n: a.n }); return true }
    case 'fixate': {      // 追猎：隔一次必盯玩家一次（玩家是坦克就不盯）
      const pool = G.party.filter(p => p.alive && p !== G.tank); if (!pool.length) return false; e.fixN = (e.fixN || 0) + 1;
      let t = pool[Math.floor(G.rnd() * pool.length)]; if (e.fixN % 2 === 1 && P.alive && P !== G.tank) t = P;
      e.fix = { id: t.id, t: a.t, a }; e.spd *= a.spdK; e.vulnT = a.t; e.vulnK = a.vuln; e.act = 'raise'; e.actT = 0; ev(G, { k: 'fixate', u: e.id, t: t.id, n: a.n }); return true;
    }
    case 'pcharge': {     // 冲撞：先瞄，瞄的时候线跟着人转；最后半秒锁死
      let pool = G.party.filter(p => p.alive && p !== G.tank); if (!pool.length) pool = G.party.filter(p => p.alive); if (!pool.length) return false; e.pcN = (e.pcN || 0) + 1;
      let t = pool[Math.floor(G.rnd() * pool.length)]; if (e.pcN % 2 === 1 && P.alive && P !== G.tank) t = P;
      const ang = datan2(t.y - e.y, t.x - e.x); e.face = ang; e.bc = { id: 'pcharge', n: a.n, t: 0, dur: a.aim, intr: 0, hard: 1, ang, ab: a, tid: t.id, len: a.len, pil: -1 };
      addZone(G, { kind: 'line', x: e.x, y: e.y, a: ang, len: a.len, w: a.w, t: a.aim, dmg: a.dmg * K, phys: 1, s: e.id, n: a.n, stun: 1.5, pc: 1 }); e.act = 'charge'; e.actT = 0; ev(G, { k: 'pcharge', u: e.id, t: t.id, n: a.n }); return true;
    }
    case 'soak': {
      const pool = G.party.filter(p => p.alive && p !== G.tank), t = pool.length ? pool[Math.floor(G.rnd() * pool.length)] : G.party.find(p => p.alive); if (!t) return false;
      addZone(G, { kind: 'soak', x: t.x, y: t.y, r: a.r, t: a.delay, dmg: a.dmg * K, s: e.id, n: a.n }); e.act = 'raise'; e.actT = 0; ev(G, { k: 'soak', u: e.id, n: a.n }); return true;
    }
    case 'pads': {
      const free = G.pads.filter(p => !(p.on > 0)); if (free.length < a.cnt) return false; const n = a.cnt + (e.hp < e.hpMax * .5 ? 1 : 0), lit = [];
      for (let i = 0; i < n && free.length; i++) { const p = free.splice(Math.floor(G.rnd() * free.length), 1)[0]; p.on = p.dur = a.t; p.p = 0; p.need = a.need; p.pct = a.pct * e.dmgK; p.by = 0; p.me = 0; p.s = e.id; lit.push(p) }
      if (P.alive && P !== G.tank) { let b = lit[0]; for (const p of lit) if (len2(p.x - P.x, p.y - P.y) < len2(b.x - P.x, b.y - P.y)) b = p; b.me = 1 }      // 离玩家最近的那块留给玩家
      e.act = 'raise'; e.actT = 0; ev(G, { k: 'pads', u: e.id, n: a.n }); return true;
    }
    case 'beam': G.beam = { x: e.x, y: e.y, a: e.face, om: a.om * (G.rnd() < .5 ? 1 : -1), half: a.half, len: a.len, warm: a.warm, t: a.t, pct: a.pct * e.dmgK, acc: 0, s: e.id }; e.bc = { id: 'beam', n: a.n, t: 0, dur: a.warm + a.t, intr: 0, hard: 1, ab: a }; e.act = 'cast'; ev(G, { k: 'beam', u: e.id }); break;
    default: return mech2Abil(G, e, ab, tg);      // 第二个副本的机制
  }
  e.actT = 0; ev(G, { k: 'mcast', id: a.k, u: e.id, n: a.n, eff: a.eff || '', intr: e.bc && e.bc.intr ? 1 : 0 });
  return true;
}
function mobReset(G, e) {
  if (G.heroic && e.kind==='boss') { e.enr=0; e.dmgK=1 }
  if(G.bp?.boss===e)bpEnd(G,false);
  e.combat = false; e.threat = {}; e.reset = true; e.bc = null; e.swing = null; e.target = 0; e.buffs.length = 0; e.sumI = 0; e.frz = 0; e.atkK = 1; if (e.fix) { e.spd /= e.fix.a.spdK; e.fix = null } e.vulnT = 0; e.addsN = 0; e.guardK = 0; if (e.kind === 'boss') { G.beam = null; for (const p of G.pads) p.on = 0 }
  if (e.kind === 'boss' && G.marks) mech2Reset(G, e);
  if (e.kind === 'boss' && G.raid) mech3Reset(G, e);
  if (e.kind === 'boss') mech4Reset(G, e);      /* 第三个小副本 */
  if (e.kind === 'boss') mech5Reset(G, e);      /* 第四个小副本 */
  if (G.m6) mech6Reset(G, e);      /* 第五个小副本（23_mech6.js） */
  if (G.m7) mech7Reset(G, e);      /* 天倾墟（23_mech7.js） */
  for (let i = G.zones.length - 1; i >= 0; i--) if (G.zones[i].s === e.id) G.zones.splice(i, 1);
  for (const ab of e.abil) ab.t = ab.a.first !== undefined ? ab.a.first : ab.a.cd ? ab.a.cd * .5 : 0;
  if (e.sumBy) kill(G, e, null);
}

/* ================= 天赋第二层以后的画面（2026-12-15，帮手「庚」） =================
   挂进 40_render.js 的只有四处，都是单独一行（或一个小改动）：
     drainEvents 开头 → tal2Events(G)        内核报的 {k:'t2', e:…} 事件和新技能的声音、特效、大字
     地上那一段（灼地、箭雨、兽夹之后）→ tal2Ground(c, G, t)   圣泉、灵木、北冥、火遁留下的火、毒爆的落点
     drawSys 之后 → tal2Draw(c, G, t)        朱雀、镇岳的山影、头顶的状态字、春芽
     drawSys 的层数字 → stkName(id)；契兽的大小 → p.sz（兽王长大一圈）
   画法照旧：深色墨线（#17110d）勾边、平涂、两三层明暗，点一点金和朱红；光用 LIGHTS。 */
const STK_N = { fury: '血怒', charge: '充能', glow: '光蕴', spring: '春意', bond: '同心' };
const stkName = id => STK_N[id] || '';
const T2_BUFF_N = [['mount', '镇岳'], ['t_corona', '日冕'], ['t_army', '破军'], ['t_storm', '九霄'], ['t_locust', '飞蝗'], ['t_frenzy', '契兽狂咬'], ['t_glide', '掠影']];
function tal2Events(G) {
  const P = G.player, me = P.id;
  for (const e of G.ev) {
    if (e.k === 'sk' && (e.id === 'w_rend' || e.id === 'w_bloodblade')) { const t = G.byId[e.t], b = e.id === 'w_bloodblade'; if (t) burst(t.x, t.y, uz(t), b ? 12 : 7, 'red', b ? 150 : 110, 5, .3, 0); if (e.u === me) sfx('hit', .8) }      /* 裂锋、血刃：刀口迸红 */
    if (e.k === 'sk' && SK[e.id] && SK[e.id].t2) { const u = G.byId[e.u], v = e.u === me ? 1 : .35; if (u) { const s = { w_mount: 'shield', w_army: 'quake', pl_corona: 'holy', pl_ray: 'holy', h_locust: 'bow', r_phantom: 'blink', w_rend: 'swing', w_bloodblade: 'smash', p_soulburn: 'fire', m_phoenix: 'fire', m_abyss: 'ice', m_storm: 'shock' }[e.id]; if (s) sfx(s, v) } continue }
    if (e.k !== 't2') continue;
    const u = G.byId[e.u], mine = e.u === me, at = (x, y) => [x === undefined ? (u ? u.x : 0) : x, y === undefined ? (u ? u.y : 0) : y];
    switch (e.e) {
      case 'shatter': { const t = G.byId[e.t]; if (t) { burst(t.x, t.y, uz(t), 16, 'red', 170, 6, .45, 30); ring(t.x, t.y, 10, 60 + t.r, .35, '255,120,80', 6); if (mine) ftext(t.x, t.y, utop(t) + 10, '崩甲 ×' + e.n, '#ff9a60', 17, { vx: 0 }) } sfx('smash', mine ? .8 : .3); FX.shake = Math.max(FX.shake, mine ? 3 : 1) } break;
      case 'ovf': { const t = G.byId[e.t]; if (t) { burst(t.x, t.y, uz(t), 6, 'fire', 100, 4, .25, 0); if (mine) ftext(t.x, t.y, utop(t) + 6, '怒溢', '#ff8a50', 13, { vx: 0 }) } sfx('hit', mine ? .6 : .15) } break;      /* 怒溢：怒气快满，普攻多砍一截 */
      case 'bblade': { const t = G.byId[e.t]; if (t) { ring(t.x, t.y, 10, 50 + t.r, .3, '255,60,40', 5); if (mine) ftext(t.x, t.y, utop(t) + 12, '血刃 ×' + e.n, '#ff5040', 16, { vx: 0 }) } if (mine) FX.shake = Math.max(FX.shake, 2) } break;      /* 血刃：血怒 5 层以上砍出去，报层数 */
      case 'wave': { const t = G.byId[e.t]; if (t) burst(t.x, t.y, uz(t), 8, 'red', 120, 5, .3, 0); sfx('swing', mine ? .7 : .2) } break;
      case 'bashring': if (u) { ring(u.x, u.y, 14, 120, .35, '224,184,96', 6); burst(u.x, u.y, 4, 12, 'rgba(130,120,104,.75)', 140, 4, .4, 60) } sfx('clang', mine ? 1 : .3); break;
      case 'bounce': { let a = u; for (const id of e.ids) { const b = G.byId[id]; if (a && b) beam([a.x, a.y, 40], [b.x, b.y, uz(b)], '232,208,150', .35); if (b) burst(b.x, b.y, uz(b), 6, 'gold', 80, 4, .3, 0); a = b } sfx('clang', mine ? 1 : .3) } break;
      case 'quake': ring(e.x, e.y, 20, 135, .3, '240,120,80', 5); burst(e.x, e.y, 2, 10, 'rgba(130,120,104,.75)', 130, 4.5, .45, 80); sfx('quake', mine ? .8 : .25); FX.shake = Math.max(FX.shake, mine ? 2.5 : 1); break;
      case 'sweep': if (u) FX.rings.push({ x: u.x, y: u.y, r0: e.r * .4, r1: e.r, t: 0, life: .28, col: '255,190,130', w: 9, a: e.a, half: 1.05 }); break;
      case 'army': ring(e.x, e.y, 10, 150, .4, '240,160,96', 8); burst(e.x, e.y, 3, 22, 'rgba(130,120,104,.8)', 200, 6, .6, 120); burst(e.x, e.y, 10, 10, 'fire', 150, 6, .4, 60); FX.shake = Math.max(FX.shake, mine ? 6 : 2); if (mine) banner('破军——断岳 6 秒不耗怒气', '#f0a060', 1.8); break;
      case 'mount': if (u) { ring(u.x, u.y, 20, 160, .6, '255,214,102', 6); if (mine) banner('镇岳——身边队友的伤害三成归你扛', '#ffd766', 2.2) } break;
      case 'masstaunt': if (u) ring(u.x, u.y, 20, 220, .5, '216,88,60', 6); sfx('taunt', mine ? 1 : .3); break;
      case 'rlon': if (u) ring(u.x, u.y, 50, 20, .4, '255,240,176', 4); if (mine) toast('还光：圣盾里挨的伤害都记下来了', 'rl'); break;
      case 'rloff': if (u) { ring(u.x, u.y, 20, 300, .6, '255,232,150', 8); burst(u.x, u.y, 30, 24, 'gold', 220, 6, .7, 100); if (e.v > 0) ftext(u.x, u.y, 96, '还光 ' + e.v, '#ffe890', 18, { vx: 0 }) } sfx('holy', mine ? 1 : .3); break;
      case 'spring': ring(e.x, e.y, 10, 110, .5, '150,220,240', 5); burst(e.x, e.y, 4, 14, 'ice', 90, 5, .6, 80); sfx('heal', mine ? .7 : .2); break;
      case 'grove': ring(e.x, e.y, 10, 200, .6, '130,230,140', 5); burst(e.x, e.y, 10, 16, 'green', 100, 5, .8, 90); sfx('heal', mine ? .9 : .3); break;
      case 'glowburst': if (u) ring(u.x, u.y, 20, 470, .7, '255,232,150', 6); if (mine) ftext(u.x, u.y, 96, '光蕴 ×' + e.n, '#ffe890', 16, { vx: 0 }); break;
      case 'overflow': if (u && mine) ftext(u.x, u.y, 96, '满溢', '#fff4c8', 15, { vx: 0 }); break;
      case 'springburst': if (u) ring(u.x, u.y, 20, 470, .7, '150,230,150', 6); if (mine) ftext(u.x, u.y, 96, '春意 ×' + e.n, '#9fe08a', 16, { vx: 0 }); break;
      case 'sealburst': ring(e.x, e.y, 10, 130, .4, '255,214,102', 6); burst(e.x, e.y, 30, 16, 'gold', 160, 5, .45, 40); break;
      case 'corona': if (u) { ring(u.x, u.y, 60, 20, .5, '255,244,200', 5); burst(u.x, u.y, 60, 18, 'gold', 120, 5, .6, 80) } if (mine) banner('日冕——10 秒圣疗不用读条', '#fff4c8', 1.8); break;
      case 'ray': beam([e.x, e.y, 520], [e.x, e.y, 0], '255,236,160', .45); ring(e.x, e.y, 10, 110, .4, '255,236,160', 7); burst(e.x, e.y, 4, 20, 'gold', 200, 6, .6, 120); FX.shake = Math.max(FX.shake, mine ? 3 : 1); break;
      case 'hundred': if (mine) { ftext(P.x, P.y, 100, '穿杨', '#9fd8ff', 18, { vx: 0 }); FX.shake = Math.max(FX.shake, 2) } break;
      case 'frenzy': if (u && u.pet) ftext(u.pet.x, u.pet.y, 50, '狂咬', '#ffb040', 14, { vx: 0 }); break;
      case 'locust': if (mine) toast('飞蝗：边走边射', 'loc'); break;
      case 'volley': for (let i = 0; i < 10; i++) { const a = Math.random() * TAU, d = Math.random() * 190; part({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, z: 90 + Math.random() * 40, vz: -260, g: 0, life: .35, r: 2.4, c: 'rgba(230,220,180,.9)' }) } sfx('bow', mine ? .5 : .15); break;
      case 'tox': ring(e.x, e.y, 10, 95, .4, '170,230,110', 6); burst(e.x, e.y, 6, 14 + e.n * 4, 'green', 160, 5, .5, 60); sfx('poison', mine ? 1 : .3); break;
      case 'spread': for (const id of e.ids) { const b = G.byId[id]; if (b) beam([e.x, e.y, 20], [b.x, b.y, uz(b)], '150,220,90', .4) } break;
      case 'envenom': { const t = G.byId[e.t]; if (t) burst(t.x, t.y, uz(t), 12, 'green', 130, 5, .45, 20) } break;
      case 'chainkill': if (mine) ftext(P.x, P.y, 90, '连杀 +3', '#ff9a60', 14, { vx: 0 }); break;
      case 'phantom': if (u) burst(u.x, u.y, 30, 18, 'violet', 160, 6, .5, 40); break;
      case 'poisonstep': ring(e.x, e.y, 10, 120, .35, '150,220,90', 5); break;
      case 'hexflame': ring(e.x, e.y, 10, 150, .4, '192,144,255', 7); burst(e.x, e.y, 10, 22, 'violet', 180, 7, .55, 90); sfx('fire', mine ? .8 : .25); break;
      case 'massward': for (const p of G.party) if (p.alive && p.shield > 0) ring(p.x, p.y, 44, 20, .35, '255,236,170', 3); sfx('shield', mine ? .8 : .3); break;
      case 'massbell': if (u) ring(u.x, u.y, 20, 200, .5, '255,214,102', 5); break;
      case 'soulburn': burst(e.x, e.y, 30, 26, 'violet', 220, 7, .6, 80); ring(e.x, e.y, 10, 160, .4, '208,144,255', 6); FX.shake = Math.max(FX.shake, mine ? 3 : 1); break;
      case 'firering': ring(e.x, e.y, 10, 150, .4, '255,150,70', 7); burst(e.x, e.y, 6, 20, 'fire', 190, 7, .5, 80); sfx('fire', mine ? .9 : .3); break;
      case 'thunder': case 'bolt': case 'discharge': beam([e.x + 30, e.y, 480], [e.x, e.y, 10], '210,180,255', .3); burst(e.x, e.y, 10, e.e === 'discharge' ? 22 : 12, 'violet', 180, 5, .4, 60); if (e.e === 'discharge') ring(e.x, e.y, 10, 120, .35, '200,170,255', 6); sfx('shock', mine ? .5 : .15); break;
      case 'phoenix': if (mine) banner('朱雀来了', '#ff9a50', 1.6); break;
      case 'storm': if (u) ring(u.x, u.y, 60, 20, .5, '208,176,255', 5); if (mine) banner('九霄——放一个技能落一道雷', '#d0b0ff', 1.8); break;
      case 'abyss': ring(e.x, e.y, 10, 160, .5, '150,215,245', 6); sfx('ice', mine ? 1 : .3); break;
      case 'icesplit': burst(e.x, e.y, 20, 16, 'ice', 170, 5, .4, 20); ring(e.x, e.y, 10, 130, .3, '170,225,255', 5); break;
      case 'laststand': if (u) { ring(u.x, u.y, 20, 90, .5, '200,215,230', 8); if (mine) banner('不退！', '#e0eaf4', 1.6) } sfx('shield', 1); break;
      case 'autoward': case 'autobell': case 'vanish': if (u) ftext(u.x, u.y, 96, { autoward: '护持', autobell: '守身', vanish: '遁形' }[e.e], '#e0eaf4', 15, { vx: 0 }); if (mine) sfx('shield', .7); break;
      case 'sprout': if (u) { burst(u.x, u.y, 30, 14, 'green', 90, 5, .6, 70); ftext(u.x, u.y, 70, '春芽', '#9fe08a', 14, { vx: 0 }) } break;
      case 'wardbreak': if (u) burst(u.x, u.y, 30, 6, 'gold', 60, 4, .4, 40); break;
      case 'searproc': if (mine) toast('燎魂：下一发圣击不用读条', 'sear'); break;
      case 'plague': if (mine) toast('百毒：爆裂陷阱好了', 'plague'); break;
      case 'sea': ring(e.x, e.y, 20, 160, .45, '255,90,60', 8); burst(e.x, e.y, 10, 18, 'red', 200, 6, .5, 80); if (mine) ftext(P.x, P.y, 96, '怒海 ×' + e.n, '#ff7050', 17, { vx: 0 }); FX.shake = Math.max(FX.shake, mine ? 4 : 1); break;
    }
  }
}
/* 地上：圣泉（水）、灵木（树）、北冥（寒潮）、火遁的火、毒爆落点 */
function tal2Ground(c, G, t) {
  const Z = VIEW.z;
  for (const u of G.units) { if (!u.t2z || !u.t2z.length) continue;
    for (const z of u.t2z) {
      const [X, Y] = W2S(z.x, z.y), rx = z.r * Z, ry = rx * KY, fade = Math.min(1, z.t / .5, (z.dur - z.t) / .3 + .2);
      c.save(); c.globalAlpha = Math.max(0, fade);
      if (z.k === 'spring') {
        c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.fillStyle = 'rgba(80,170,200,.22)'; c.fill(); c.strokeStyle = 'rgba(160,230,245,.8)'; c.lineWidth = 2; c.stroke();
        for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; c.beginPath(); c.ellipse(X, Y, rx * k, ry * k, 0, 0, TAU); c.strokeStyle = 'rgba(200,245,255,' + (1 - k) * .6 + ')'; c.lineWidth = 1.4; c.stroke() }
        LIGHTS.push({ x: X, y: Y, r: rx, c: 'ice', a: .25 });
      } else if (z.k === 'grove') {
        c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.fillStyle = 'rgba(90,170,90,.16)'; c.fill(); c.setLineDash([8, 6]); c.strokeStyle = 'rgba(150,230,140,.75)'; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
        const s = Z * 1.1, sw = Math.sin(t * 1.6) * 2;      // 一棵灵木：墨线勾边、平涂两层绿、点几粒金
        c.lineJoin = 'round'; c.strokeStyle = '#17110d'; c.lineWidth = 2 * s;
        c.beginPath(); c.moveTo(X - 5 * s, Y); c.quadraticCurveTo(X - 3 * s, Y - 26 * s, X - 2 * s + sw * .3, Y - 46 * s); c.lineTo(X + 3 * s + sw * .3, Y - 46 * s); c.quadraticCurveTo(X + 4 * s, Y - 24 * s, X + 6 * s, Y); c.closePath(); c.fillStyle = '#6a4a30'; c.fill(); c.stroke();
        for (const [dx, dy, r, col] of [[-16, -54, 17, '#3f8a4a'], [15, -56, 16, '#3f8a4a'], [0, -70, 20, '#5aa85a'], [-6, -60, 12, '#78c070']]) { c.beginPath(); c.arc(X + (dx + sw) * s, Y + dy * s, r * s, 0, TAU); c.fillStyle = col; c.fill(); c.stroke() }
        c.fillStyle = '#ffd766'; for (const [dx, dy] of [[-10, -66], [8, -74], [14, -52]]) { c.beginPath(); c.arc(X + (dx + sw) * s, Y + dy * s, 1.8 * s, 0, TAU); c.fill() }
        LIGHTS.push({ x: X, y: Y - 50 * s, r: 70 * s, c: 'green', a: .35 });
        if (!FX.low && Math.random() < .25) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * z.r; part({ x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, z: 4, vz: 40 + Math.random() * 30, life: .8, r: 3.5, c: 'green' }) }
      } else if (z.k === 'abyss') {
        c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.fillStyle = 'rgba(40,80,130,.3)'; c.fill(); c.strokeStyle = 'rgba(170,225,255,.85)'; c.lineWidth = 2.2; c.stroke();
        for (let i = 0; i < 4; i++) { const a0 = t * 1.4 + i * PI / 2; c.beginPath(); c.ellipse(X, Y, rx * .7, ry * .7, 0, a0, a0 + 1.1); c.strokeStyle = 'rgba(220,245,255,.55)'; c.lineWidth = 2; c.stroke() }
        LIGHTS.push({ x: X, y: Y, r: rx, c: 'ice', a: .3 });
        if (!FX.low && Math.random() < .5) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * z.r; part({ x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, z: 60, vz: -40, life: .9, r: 2.6, c: 'ice' }) }
      } else if (z.k === 'flame') {
        c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.fillStyle = 'rgba(200,80,30,.22)'; c.fill(); c.strokeStyle = 'rgba(255,160,80,.7)'; c.lineWidth = 2; c.stroke();
        LIGHTS.push({ x: X, y: Y, r: rx, c: 'fire', a: .4 });
        if (!FX.low && Math.random() < .6) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * z.r; part({ x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d, z: 3, vz: 60 + Math.random() * 40, life: .45, r: 5, c: 'fire' }) }
      } else if (z.k === 'tox') {
        c.setLineDash([5, 5]); c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.strokeStyle = 'rgba(170,230,110,.8)'; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
      }
      c.restore();
    }
  }
}
/* 朱雀：一团火做的鸟，绕着法师飞（墨线勾边、平涂，翅膀扇） */
function drawPhoenix(c, x, y, a, t, s) {
  const fl = Math.sin(t * 13) * .5 + .5, dir = Math.cos(a + PI / 2) >= 0 ? 1 : -1, w = Math.sin(t * 2.3) * 2;
  c.save(); c.translate(x, y); c.scale(dir * s, s); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#17110d'; c.lineWidth = 1.5;
  for (const [dy, len, col] of [[3, 34, '#b3392b'], [-1, 30, '#e05a2a'], [6, 26, '#f0a050']]) { c.beginPath(); c.moveTo(-6, 0); c.bezierCurveTo(-16, dy + w, -24, dy + 8 - w, -6 - len, dy + 10 + w); c.bezierCurveTo(-22, dy + 2, -14, dy - 2, -6, -3); c.closePath(); c.fillStyle = col; c.fill(); c.stroke() }      // 三根尾羽
  c.beginPath(); c.moveTo(-3, -3); c.quadraticCurveTo(-14, -14 - fl * 10, -20, -24 - fl * 10); c.quadraticCurveTo(-6, -18 - fl * 4, 6, -6); c.closePath(); c.fillStyle = '#e05a2a'; c.fill(); c.stroke();      // 后翅
  c.beginPath(); c.ellipse(0, 0, 11, 6.5, -.25, 0, TAU); c.fillStyle = '#f08a3c'; c.fill(); c.stroke();      // 身子
  c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(-8, -16 - fl * 12, -10, -28 - fl * 8); c.quadraticCurveTo(2, -20 - fl * 4, 9, -5); c.closePath(); c.fillStyle = '#ffb050'; c.fill(); c.stroke();      // 前翅
  c.beginPath(); c.moveTo(-4, -2); c.quadraticCurveTo(-6, -10 - fl * 6, -7, -16 - fl * 5); c.strokeStyle = '#ffd766'; c.lineWidth = 1.2; c.stroke(); c.strokeStyle = '#17110d'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(8, -6); c.quadraticCurveTo(14, -14, 16, -8); c.quadraticCurveTo(15, -3, 10, -2); c.closePath(); c.fillStyle = '#ffd766'; c.fill(); c.stroke();      // 头
  c.beginPath(); c.moveTo(11, -11); c.quadraticCurveTo(10, -20, 5, -21); c.moveTo(13, -12); c.quadraticCurveTo(15, -21, 11, -24); c.strokeStyle = '#d8452e'; c.lineWidth = 1.6; c.stroke(); c.strokeStyle = '#17110d'; c.lineWidth = 1.5;      // 冠羽
  c.beginPath(); c.moveTo(16, -9); c.lineTo(21, -7); c.lineTo(16, -5); c.closePath(); c.fillStyle = '#f0c040'; c.fill(); c.stroke();      // 喙
  c.fillStyle = '#17110d'; c.beginPath(); c.arc(13.5, -8.5, 1.1, 0, TAU); c.fill();
  c.restore();
}
function tal2Draw(c, G, t) {
  const Z = VIEW.z, P = G.player;
  for (const u of G.units) { if (!u.t2 || !u.alive) continue; const S = u.t2s;
    if (S.phx) { const B = S.phx, bx = u.x + Math.cos(B.a) * 42, by = u.y + Math.sin(B.a) * 26, [X, Y] = W2S(bx, by), h = (74 + Math.sin(t * 3) * 6) * Z; drawPhoenix(c, X, Y - h, B.a, t, Z * 1.6); LIGHTS.push({ x: X, y: Y - h, r: 60 * Z, c: 'fire', a: .9 }); if (!FX.low && Math.random() < .5) part({ x: bx, y: by, z: h / Z, vz: -10, life: .4, r: 5, c: 'fire' }) }
    if (hasBuff(u, 'mount')) { const [X, Y] = W2S(u.x, u.y); c.save(); c.setLineDash([10, 7]); c.strokeStyle = 'rgba(255,214,102,.55)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, 160 * Z, 160 * Z * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      c.globalAlpha = .55; c.fillStyle = '#7a6a48'; c.strokeStyle = '#17110d'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X - 26 * Z, Y + 2); c.lineTo(X - 12 * Z, Y - 22 * Z); c.lineTo(X - 4 * Z, Y - 12 * Z); c.lineTo(X + 8 * Z, Y - 30 * Z); c.lineTo(X + 26 * Z, Y + 2); c.closePath(); c.fill(); c.stroke(); c.restore() }      // 脚下一座山影
  }
  for (const p of G.party) if (p.alive && hasBuff(p, 't_sprout')) { const [X, Y] = W2S(p.x, p.y); c.fillStyle = '#7fe08a'; c.strokeStyle = '#17110d'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(X - 9 * Z, Y - 2, 5 * Z, 2.4 * Z, -.5, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(X - 3 * Z, Y - 4, 5 * Z, 2.4 * Z, .5, 0, TAU); c.fill(); c.stroke() }      // 春芽：脚下两片芽
  if (P.alive && P.t2) { for (const [id, s] of T2_BUFF_N) if (hasBuff(P, id)) { const [X, Y] = W2S(P.x, P.y); txt(c, s, X, Y - (uz(P) + 100) * Z, '700 12px ' + FONT, '#ffd766', 'center', 3); break } }
}
/* ================= 天赋页（60_ui.js 的天赋那一格调这里） =================
   一屏放不下三系 × 六层，改成「左边三张系的牌 + 右边点开那一系的六层」：
     左边每张牌：这一系的招牌图、名字、位置、投了几点，底下六小格是开到第几层；点一下换到这一系。
     右边从左到右是第一层到第六层，每层一两个天赋（图标圈 + 投了几点），还没开的层灰着、写「投满 10 点开」。
     点一个天赋，底下一行出说明和「加一点」。 */
let TAL_TREE = -1;      // 右边摊开的是哪一系（-1：看选中的天赋，没选就看投得最多的那一系）
const TAL_LAYER_N = ['一', '二', '三', '四', '五', '六'];
function talTreeNow() {
  const T = TAL[TAL_SEL] && TAL[TAL_SEL].cls === CH.cls ? TAL[TAL_SEL] : null; if (T) return T.tree;
  if (TAL_TREE >= 0) return TAL_TREE; let best = 0, bn = -1; TREE[CH.cls].forEach((tr, i) => { const n = talSpent(CH, i); if (n > bn) { bn = n; best = i } }); return best;
}
function talPageHtml() {
  const left = talLeft(CH), spent = talSpent(CH), T = TAL[TAL_SEL] && TAL[TAL_SEL].cls === CH.cls ? TAL[TAL_SEL] : null, cur = talTreeNow(), trs = TREE[CH.cls];
  const node = t => { const n = CH.tal[t.id] || 0, can = talCan(CH, t.id); return '<button class="tn' + (can ? ' can' : '') + (n ? ' has' : '') + (n >= t.max ? ' max' : '') + (T === t ? ' on' : '') + (t.row === 5 ? ' cap' : '') + '" data-id="' + t.id + '"><span class="ring">' + cvs('data-ic="' + talIc(t) + '" data-col="' + (n || can ? t.col || talCol(t) : '#6a645a') + '"', 40) + '<i>' + n + '/' + t.max + '</i></span><b>' + t.n + '</b></button>' };
  const card = (tr, i) => { const n = talSpent(CH, i), cap = tr.t[tr.t.length - 1];
    return '<button class="tcard' + (i === cur ? ' on' : '') + '" data-tree="' + i + '">' + cvs('data-ic="' + talIc(cap) + '" data-col="' + (n ? cap.col || talCol(cap) : '#8a8272') + '"', 38) + '<span class="tci"><span class="tch"><b>' + tr.n + '</b>' + (tr.role ? '<i class="role r-' + tr.role + '">' + ROLE_N[tr.role] + '</i>' : '') + '<em>' + n + '</em></span><span class="seg">' + TAL_NEED.map(g => '<i' + (n >= g ? ' class="on"' : '') + '></i>').join('') + '</span></span></button>' };
  const tr = trs[cur], got = talSpent(CH, cur);
  const layers = TAL_NEED.map((g, r) => { const ts = tr.t.filter(t => (t.row || 0) === r), open = got >= g;
    return (r ? '<div class="tlk' + (open ? ' on' : '') + '"></div>' : '') + '<div class="tly' + (open ? '' : ' lock') + (r === 5 ? ' top' : '') + '"><h5>' + (r === 5 ? '招牌' : '第' + TAL_LAYER_N[r] + '层') + (g ? '<i>' + g + '</i>' : '') + '</h5><div class="tns">' + ts.map(node).join('') + '</div>' + (open ? '' : '<div class="lk">这一系<br>投满 ' + g + ' 点开</div>') + '</div>' }).join('');
  const per = t => t.max > 1 && t.d.indexOf('每点') < 0 && t.d.indexOf(' / ') < 0 ? '（每点）' : '';
  return '<div class="bagtop"><span>' + (CH.lv < 2 ? '<span class="dim">2 级开始，每升一级给一点天赋</span>' : '<span class="rw gold">' + cvs('data-ui="tal" data-col="#e8c860"', 18) + '能用的点：<b style="font:700 15px var(--num)">' + left + '</b></span>') + (trs.some(t => t.role) ? '<span class="rw" style="margin-left:14px">进副本的位置：<b class="role r-' + roleOfChar(CH) + '" style="font-style:normal;font-size:11px;padding:1px 6px">' + ROLE_N[roleOfChar(CH)] + '</b></span>' : '') + '</span><span style="flex:1"></span><button class="btn sm" id="treset"' + (spent && CH.gold >= respecCost(CH) ? '' : ' disabled') + '>全部重置（' + respecCost(CH) + ' 金币）</button></div>' +
    '<div class="tal2"><div class="tcards">' + trs.map(card).join('') + '</div><div class="tlayers"><div class="tlh"><b>' + tr.n + '</b><small>' + tr.d + '</small></div><div class="tlr">' + layers + '</div></div></div>' +
    '<div id="idet"><div class="tx">' + (T ? '<b style="font:700 14px var(--serif);letter-spacing:1px;color:#f0e4c4">' + T.n + '</b>　' + (CH.tal[T.id] || 0) + ' / ' + T.max + '　<span class="dim">' + (T.row === 5 ? '招牌' : '第' + TAL_LAYER_N[T.row || 0] + '层') + (talNeed(T) ? '，这一系先投 ' + talNeed(T) + ' 点' : '') + '</span><br>' + T.d + per(T) : '<span class="dim">左边点一系，右边是它的六层：越往右越深，要这一系先投够点数才开（3 / 5 / 10 / 15 / 20）。点一个天赋看说明，再点「加一点」。满级的点数只够点满一系、再点半系。</span>') + '</div>' + (T ? '<button class="big" id="tadd"' + (talCan(CH, T.id) ? '' : ' disabled') + '>加一点</button>' : '') + '</div>';
}
function talPageBind(B) { for (const b of B.querySelectorAll('.tcard')) b.onclick = () => { sfx('click'); TAL_TREE = +b.dataset.tree; TAL_SEL = ''; buildMenu() } }
if (typeof document !== 'undefined') document.head.insertAdjacentHTML('beforeend', '<style id="tal2css">' +
  '.tal2{display:flex;gap:8px;flex:1;min-height:0}' +
  '.tcards{flex:0 0 172px;display:flex;flex-direction:column;gap:6px;min-height:0}' +
  '.tcard{flex:1;min-height:0;display:flex;align-items:center;gap:8px;border:1px solid #3a342c;border-radius:3px;background:rgba(10,9,8,.4);padding:3px 8px;color:#8a8272;text-align:left;font:inherit}' +
  '.tcard.on{border-color:#b89a55;background:rgba(44,36,22,.75);color:#f0e4c4;box-shadow:inset 3px 0 0 #b89a55}' +
  '.tcard .tci{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.tcard .tch{display:flex;align-items:center;gap:6px}' +
  '.tcard b{font:700 15px var(--serif);letter-spacing:2px}.tcard .role{font-style:normal;font-size:10px;padding:0 5px;border-radius:2px}.tcard em{margin-left:auto;font:700 16px var(--num);font-style:normal;color:#ffd766}' +
  '.tcard .seg{display:flex;gap:3px}.tcard .seg i{flex:1;height:4px;border-radius:1px;background:#2a2620}.tcard .seg i.on{background:#b89a55}' +
  '.tlayers{flex:1;min-width:0;display:flex;flex-direction:column;border:1px solid #3a342c;border-radius:3px;background:rgba(10,9,8,.4);padding:4px 6px 4px}' +
  '.tlh{display:flex;align-items:baseline;gap:8px;margin-bottom:2px}.tlh b{font:700 14px var(--serif);letter-spacing:3px;color:#e8d8ac}.tlh small{flex:1;min-width:0;font-size:10.5px;color:#8a8272;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.tlr{flex:1;min-height:0;display:flex;align-items:stretch}' +
  '.tly{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;position:relative;border-radius:3px;padding-top:2px}' +
  '.tly h5{margin:0;font:600 10.5px var(--serif);letter-spacing:1px;color:#a89a7a;white-space:nowrap}.tly h5 i{font:700 10px var(--num);font-style:normal;color:#8a8272;margin-left:3px;border:1px solid #3a342c;border-radius:6px;padding:0 3px}' +
  '.tly .tns{flex:1;display:flex;flex-direction:column;justify-content:center;gap:6px}' +
  '.tly.top{background:radial-gradient(ellipse at 50% 55%,rgba(255,214,102,.08),transparent 70%)}' +
  '.tly.lock .tns{opacity:.38;filter:grayscale(.6)}.tly .lk{position:absolute;left:0;right:0;bottom:2px;font-size:10px;line-height:1.2;color:#a08f70;text-align:center}' +
  '.tlk{flex:0 0 8px;align-self:center;height:2px;margin-top:10px;background:#3a342c}.tlk.on{background:#b89a55}' +
  '.tal2 .tn .ring{width:44px;height:44px}.tal2 .tn b{font-size:11.5px}.tn.cap .ring{border-color:#7a6a48;box-shadow:0 0 0 2px rgba(255,214,102,.12)}.tn.cap.has .ring{box-shadow:0 0 10px rgba(255,214,102,.5)}' +
  '</style>');

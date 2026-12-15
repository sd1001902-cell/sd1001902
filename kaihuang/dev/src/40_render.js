/* ================= 战场绘制 + 把内核的事件变成特效和声音 ================= */
let CV = null, CX = null, LW = 866, LH = 400, PXS = 2, NOW = 0, FDT = 1 / 60, VIG = null;
const VIEW = { z: .9 }, CAM = { x: 0, y: 200, sx: 0, sy: 0 };
const FX = { parts: [], texts: [], decals: [], rings: [], beams: [], feed: [], shake: 0, flash: 0, flashC: '255,255,255', banner: null, toast: null, hint: {}, low: false };
const RS = new Map();
function rs(u) { let r = RS.get(u.id); if (!r) { r = { a: u.face, mv: 0, dead: 0 }; RS.set(u.id, r) } return r }
const W2S = (wx, wy) => [(wx - CAM.x) * VIEW.z + LW / 2 + CAM.sx, (wy - CAM.y) * VIEW.z * KY + LH / 2 + CAM.sy];
function fxReset() { FX.parts.length = FX.texts.length = FX.decals.length = FX.rings.length = FX.beams.length = FX.feed.length = 0; FX.shake = FX.flash = 0; FX.banner = FX.toast = null; FX.hint = {}; RS.clear(); LIGHTS.length = 0 }
function part(o) { if (FX.parts.length > (FX.low ? 160 : 420)) return; const p = Object.assign({ z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: .5, r: 3, c: 'white', drag: 0 }, o); p.max = p.life; p.add = !!GLOW[p.c]; FX.parts.push(p) }
function burst(x, y, z, n, c, sp, r, life, up) { if (FX.low) n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.35 + Math.random() * .65); part({ x, y, z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vz: (up || 0) * (.4 + Math.random() * .8), g: up ? 260 : 0, life: life * (.6 + Math.random() * .6), r: r * (.6 + Math.random() * .7), c, drag: 2.2 }) } }
function ftext(x, y, z, s, col, size, o) { FX.texts.push(Object.assign({ x, y, z, s: String(s), col, size, t: 0, life: .95, vx: (Math.random() - .5) * 26, vz: 46 }, o)); if (FX.texts.length > 26) FX.texts.shift() }
function ring(x, y, r0, r1, life, col, w) { FX.rings.push({ x, y, r0, r1, t: 0, life, col, w: w || 3 }) }
function beam(a, b, col, life) { FX.beams.push({ a, b, col, t: 0, life: life || .3 }) }
function banner(s, col, life) { FX.banner = { s, col: col || '#f0e6d0', t: 0, life: life || 2.2 } }
function toast(s, key) { if (key) { if (FX.hint[key] && NOW - FX.hint[key] < 1.8) return; FX.hint[key] = NOW } FX.toast = { s, t: 0, life: 1.9 } }
function feed(s, col) { FX.feed.push({ s, col: col || '#d8cfbd', t: 0 }); if (FX.feed.length > 5) FX.feed.shift() }
const uz = u => u.kind === 'boss' ? (u.mob === 'golem' ? 85 : 60) : u.team === 1 ? 18 + u.r * .6 : 34;      // 打在身上大概多高
const utop = u => u.team === 0 ? 76 : u.mob === 'golem' ? 150 : u.def.art[0] === 'human' ? 74 * (u.def.art[2] || 1) : u.def.art[0] === 'beast' ? 36 * (u.def.art[2] || 1) : 40 * (u.def.art[1] || 1);
function drainEvents(G) {
  const P = G.player, me = P.id, role = CLS[P.cls].role;
  tal2Events(G);      /* 天赋第二层以后的事件（42_tal2fx.js） */
  if (G.kind === 'dungeon') crewEvents(G);      /* 子：队友犯了错头顶冒一句（67_party.js） */
  if (G.m6) for (const e of G.ev) mech6Events(G, e);      /* 第五个小副本的大字和声音（45_mech6.js） */
  if (G.m7) for (const e of G.ev) mech7Events(G, e);      /* 第二个团本「天倾墟」的大字和声音（45_mech7.js） */
  for (const e of G.ev) switch (e.k) {
    default: mech2Events(G, e); break;      // 第二个副本的事件（在文件末尾）
    case 'dmg': {
      const t = G.byId[e.t]; if (!t) break; const big = t.kind === 'boss', z = uz(t);
      if (e.s === me && e.v + e.abs > 0) ftext(t.x + (Math.random() - .5) * (big ? 56 : 16), t.y, z + 24, e.v + e.abs, e.crit ? '#ffd766' : '#f4efe4', e.crit ? 19 : 14);
      if (e.t === me) { if (e.v > 0) ftext(t.x, t.y, 60, '-' + e.v, '#ff5a48', e.av ? 21 : 15, { vx: 0 }); else if (e.abs > 0) ftext(t.x, t.y, 60, '挡 ' + e.abs, '#e0d8b0', 12); if (e.av && e.v > 0) { FX.flash = Math.max(FX.flash, .28); FX.flashC = '255,50,30'; FX.shake = Math.max(FX.shake, 5) } }
      if (e.v > 0 && e.s) burst(t.x, t.y, z, e.s === me || t === P ? 4 : 2, t.team === 0 ? 'red' : t.def.art[0] === 'shard' || t.mob === 'golem' ? 'cyan' : 'red', 60, 3.5, .25, 0);
    } break;
    case 'heal': { const t = G.byId[e.t]; if (!t || e.v <= 0) break; if (e.s === me || e.t === me) ftext(t.x, t.y, 62, '+' + e.v, '#7fe08a', 14); for (let i = 0; i < 3; i++) part({ x: t.x + (Math.random() - .5) * 22, y: t.y + (Math.random() - .5) * 8, z: 8 + Math.random() * 30, vz: 40 + Math.random() * 30, life: .7, r: 4.5, c: 'green' }) } break;
    case 'mheal': { const t = G.byId[e.t]; if (t) { ftext(t.x, t.y, utop(t), '+' + e.v, '#7fe08a', 14); burst(t.x, t.y, 20, 10, 'green', 60, 5, .6, 50); sfx('heal', .5) } } break;
    case 'miss': { const t = G.byId[e.t]; if (t) ftext(t.x, t.y, 62, '躲开', '#c0d0e0', 12) } break;
    case 'sk': {
      const u = G.byId[e.u], t = G.byId[e.t], mine = e.u === me, v = mine ? 1 : .32; if (!u) break;
      switch (e.id) {
        case 'w_slash': case 'r_cut': case 'pl_strike': case 'r_exec': sfx('swing', v); sfx('hit', v * .8); if (e.id === 'pl_strike' && t) burst(t.x, t.y, uz(t), 6, 'gold', 80, 4, .3, 0); if (e.id === 'r_exec' && t) burst(t.x, t.y, uz(t), 10, 'red', 120, 5, .35, 0); break;
        case 'w_bash': case 'r_kick': case 'pl_hammer': sfx('clang', v); if (e.id === 'pl_hammer' && t) beam([u.x, u.y, 42], [t.x, t.y, uz(t)], '255,232,150', .2); break;
        case 'w_taunt': case 'pl_taunt': sfx('taunt', v); ring(u.x, u.y, 10, 130, .4, '216,88,60', 3); if (t) ftext(t.x, t.y, utop(t) + 10, '！', '#ff7050', 24, { vx: 0 }); break;
        case 'w_quake': sfx('quake', v); ring(u.x, u.y, 20, 135, .35, '200,150,90', 6); burst(u.x, u.y, 2, 16, 'gold', 150, 5, .5, 90); FX.shake = Math.max(FX.shake, mine ? 4.5 : 2); break;
        case 'w_wall': case 'pl_ward': case 'p_ward': sfx('shield', v); { const q = t || u; ring(q.x, q.y, 44, 20, .3, e.id === 'w_wall' ? '170,190,210' : '255,236,170', 3) } break;
        case 'w_charge': sfx('rush', v); break;
        case 'pl_ground': sfx('fire', v); ring(u.x, u.y, 20, 105, .4, '255,214,120', 5); break;
        case 'm_bolt': sfx('fire', v); break; case 'm_ice': sfx('ice', v); break; case 'p_smite': sfx('holy', v * .7); break;
        case 'm_counter': sfx('intr', v * .6); if (t) beam([u.x, u.y, 42], [t.x, t.y, uz(t)], '181,140,240', .22); break;
        case 'h_conc': sfx('bow', v); if (t) beam([u.x, u.y, 42], [t.x, t.y, uz(t)], '224,184,96', .18); break;
        case 'm_ring': sfx('ice', v); ring(u.x, u.y, 20, 150, .4, '150,215,245', 6); burst(u.x, u.y, 4, 16, 'ice', 180, 5, .45, 0); break;
        case 'm_meteor': sfx('fire', v); break;
        case 'p_mend': case 'pl_light': sfx('heal', v); if (t) { if (t !== u) beam([u.x, u.y, 44], [t.x, t.y, 34], '255,232,150', .3); burst(t.x, t.y, 30, 6, 'gold', 55, 5, .5, 60) } break;
        case 'p_hot': sfx('heal', v * .7); if (t) burst(t.x, t.y, 20, 7, 'green', 40, 4.5, .6, 50); break;
        case 'p_prayer': sfx('holy', v); ring(u.x, u.y, 30, 320, .6, '255,232,150', 4); break;
        case 'p_purify': sfx('holy', v * .7); if (t) burst(t.x, t.y, 30, 12, 'white', 70, 4, .5, 40); break;
        case 'h_aim': case 'h_quick': case 'h_rain': sfx('bow', v); break;
        case 'h_trap': sfx('clang', v * .6); break;
        case 'r_poison': sfx('poison', v); if (t) burst(t.x, t.y, uz(t), 8, 'green', 60, 4, .5, 20); break;
        case 'r_evade': sfx('blink', v * .7); ring(u.x, u.y, 30, 12, .3, '192,208,224', 3); break;
      }
    } break;
    case 'swing': sfx('swing', e.u === me ? .7 : .2); break;
    case 'shoot': { const u = G.byId[e.u]; sfx(u && u.cls === 'hunter' ? 'bow' : 'holy', e.u === me ? .45 : .16) } break;
    case 'cast': if (e.u === me) sfx('cast', .8); break;
    case 'proc': if (e.u === me) { toast('连珠！下一发炎弹不用读条', 'proc'); sfx('holy', .6) } break;
    case 'pot': sfx('heal', 1); burst(P.x, P.y, 30, 12, 'red', 60, 5, .6, 60); break;
    case 'hit': { const t = G.byId[e.t]; if (!t) break; const z = uz(t); if (e.p === 'fire') { sfx('fireHit', .7); burst(t.x, t.y, z, 12, 'fire', 120, 7, .4, 30) } else if (e.p === 'ice') burst(t.x, t.y, z, 9, 'ice', 110, 4.5, .35, 0); else if (e.p === 'holy') burst(t.x, t.y, z, 5, 'gold', 70, 4, .3, 0); else if (e.p === 'vbolt') { burst(t.x, t.y, z, 10, 'violet', 110, 6, .4, 0); sfx('fireHit', t === P ? .6 : .25) } else sfx('hit', .18) } break;
    case 'trap': sfx('ice', 1); ring(e.x, e.y, 10, e.boom ? 110 : 50, .35, '150,215,245', 5); burst(e.x, e.y, 6, e.boom ? 22 : 12, 'ice', 160, 5, .45, 60); break;
    case 'boom':
      if (e.fire) { sfx('boom', .9); burst(e.x, e.y, 6, 26, 'fire', 220, 10, .6, 120); ring(e.x, e.y, 20, e.r, .35, '255,150,70', 5); FX.decals.push({ x: e.x, y: e.y, r: e.r * .8, t: 0, life: 7 }); FX.shake = Math.max(FX.shake, 3) }
      else if (e.kind === 'cone') { sfx('smash', 1); FX.shake = Math.max(FX.shake, 5); FX.rings.push({ x: e.x, y: e.y, r0: e.r * .45, r1: e.r, t: 0, life: .3, col: '255,225,200', w: 10, a: e.a, half: e.half }); for (let i = 0; i < 14; i++) { const a = e.a + (Math.random() - .5) * 2 * e.half, d = e.r * (.4 + Math.random() * .6); part({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, z: 4, vx: Math.cos(a) * 60, vy: Math.sin(a) * 40, vz: 50 + Math.random() * 50, g: 240, life: .55, r: 3.5, c: 'rgba(130,120,104,.75)' }) } }
      else if (e.kind === 'line') { sfx('smash', .8); FX.shake = Math.max(FX.shake, 4); for (let i = 0; i < 16; i++) { const d = Math.random() * e.len, sd = (Math.random() - .5) * e.w; part({ x: e.x + Math.cos(e.a) * d - Math.sin(e.a) * sd, y: e.y + Math.sin(e.a) * d + Math.cos(e.a) * sd, z: 3, vz: 40 + Math.random() * 60, g: 240, life: .6, r: 4, c: 'rgba(130,120,104,.75)' }) } }
      else if (e.star) { sfx('star', .9); burst(e.x, e.y, 6, 20, 'cyan', 190, 8, .55, 110); burst(e.x, e.y, 6, 8, 'violet', 120, 9, .5, 70); ring(e.x, e.y, 10, e.r, .3, '150,210,255', 5); FX.decals.push({ x: e.x, y: e.y, r: e.r * .75, t: 0, life: 6 }); FX.shake = Math.max(FX.shake, 2.5) }
      else { sfx('smash', .7); burst(e.x, e.y, 4, 14, 'rgba(130,120,104,.75)', 150, 4.5, .5, 90); ring(e.x, e.y, 10, e.r, .3, '255,200,150', 5); FX.shake = Math.max(FX.shake, 2.5) } break;
    case 'smash': { const t = G.byId[e.t], u = G.byId[e.u]; sfx(u && u.kind === 'boss' ? 'smash' : 'hit', u && u.kind === 'boss' ? .7 : t === P ? .5 : .16); if (t && u && u.kind === 'boss') { burst(t.x, t.y, 4, 8, 'rgba(130,120,104,.75)', 90, 3.5, .4, 60); FX.shake = Math.max(FX.shake, t === P ? 3 : 1.2) } } break;
    case 'rush': { const u = G.byId[e.u]; sfx('rush', 1); if (u) for (let i = 0; i < 12; i++) { const k = i / 12; part({ x: lerp(e.ox, u.x, k), y: lerp(e.oy, u.y, k), z: 6, vz: 30 + Math.random() * 30, life: .5, r: 6, c: 'rgba(130,120,104,.6)' }) } } break;
    case 'mcast': {
      const u = G.byId[e.u]; if (!u) break; const boss = u.kind === 'boss', can = P.alive && INTR_SK[P.cls] && P.sk.indexOf(INTR_SK[P.cls]) >= 0, duty = can && G.intr && G.intr.eid === u.id && G.intr.who === 'player';
      if (e.eff === 'shock') { sfx('alarm', 1); banner(duty ? e.n + '——该你打断！' : can ? e.n + '——这次队友打断' : e.n + '——队友会打断', duty ? '#ffd766' : '#d8cfe8', 2.6) }
      else if (e.intr) { if (boss || G.kind === 'field') sfx('warn', .5); if (duty && G.kind === 'dungeon') toast(u.name + ' 在读「' + e.n + '」——打断它', 'intr') }
      else if (e.id === 'summon') { sfx('roar', 1); if (boss) banner(u.mob === 'golem' ? '巨像崩解——星骸裂片要爬出来了' : u.name.split(' · ').pop() + '：「' + e.n + '」', '#9fd8ff', 2.4) }
      else if (e.id === 'circleT') { sfx('warn', .6); for (const z of G.zones) if (z.s === u.id && inZone(z, P.x, P.y, 0)) { toast('脚下有圈，走出去！', 'star'); break } }
      else { sfx(e.id === 'line' ? 'growl' : 'warn', .8); for (const z of G.zones) if (z.s === u.id && inZone(z, P.x, P.y, 0)) { toast(e.id === 'line' ? '它要冲过来了，往旁边闪！' : '红色范围，走出去！', 'zone'); break } }
    } break;
    case 'intr': { const b = G.byId[e.t]; sfx('intr', 1); if (b) { ftext(b.x, b.y, utop(b) + 14, '打断！', '#ffffff', b.kind === 'boss' ? 22 : 15, { life: 1.2, vx: 0 }); burst(b.x, b.y, uz(b), 14, 'white', 150, 5, .35, 0) } if (e.by === me && b && b.kind === 'boss') banner('断得好', '#ffd766', 1.2); else if (FX.banner && b && b.kind === 'boss') FX.banner.life = Math.min(FX.banner.life, FX.banner.t + .35) } break;
    case 'shock': { const u = G.byId[e.u]; sfx('shock', 1); FX.flash = .5; FX.flashC = '150,190,255'; FX.shake = 7; if (u) ring(u.x, u.y, 40, 640, .7, '150,200,255', 10); banner('震荡放出来了——全队掉血，首领变强', '#ff8a70', 2.4) } break;
    case 'adds': { const u = G.byId[e.by]; if (u && u.kind === 'boss') banner(u.def.abil.some(a => a.guard) ? '帮手活着它打不动——先杀小的！' : role === 'tank' ? '小怪出来了——把它们拉住' : role === 'heal' ? '小怪出来了——盯紧被咬的队友' : '小怪出来了——先杀小怪', '#9fd8ff', 3); sfx('roar', .6); for (const a of G.units) if (a.sumBy === e.by && a.alive) burst(a.x, a.y, 10, 12, u && u.mob === 'golem' ? 'cyan' : 'rgba(130,120,104,.75)', 120, 6, .5, 80) } break;
    case 'dot': if (e.t === me) toast(P.cls === 'priest' ? '你中了「' + e.n + '」，按净化' : G.party.length > 1 ? '你中了「' + e.n + '」，牧师会净化' : '你中了「' + e.n + '」', 'dot'); else if (P.cls === 'priest') toast('有人中了「' + e.n + '」，按净化', 'dot'); break;
    case 'frenzy': { const u = G.byId[e.u]; if (u) { ftext(u.x, u.y, utop(u) + 10, '发狂', '#ff7050', 14, { vx: 0 }); sfx('growl', .8) } } break;
    case 'die': {
      const u = G.byId[e.u]; if (!u) break;
      if (u.kind === 'boss') { sfx('boom', 1); FX.flash = .6; FX.flashC = u.mob === 'golem' ? '170,220,255' : '255,230,200'; FX.shake = 8; banner(u.name.split(' · ').pop() + '倒下了', '#ffd766', 3) }
      else if (u.team === 1) { if (u.def.art[0] === 'shard') { burst(u.x, u.y, 14, 16, 'cyan', 160, 6, .5, 90); sfx('ice', .7) } else sfx('die', .45) }
      else { sfx('die', 1); if (u === P) banner('你倒下了', '#ff5a48', 3); else toast(u.name + '（' + clsN(u.cls, u.fac) + '）倒下了') }
    } break;
    case 'pbuff': if (e.u === P.id) { toast(SK[e.id].n + '：' + SK[e.id].d.replace('，持续 10 分钟。', '')); sfx('holy', .6) } break;
    case 'fixate': { const me = e.t === P.id, f = G.byId[e.t]; banner(me ? '它盯上你了——绕着跑，别让它追上！' : '它在追' + (f ? f.name : '队友') + '——趁现在打它！', me ? '#ff5a48' : '#ffd766', 3); sfx('growl', .9) } break;
    case 'pcharge': { const me = e.t === P.id; banner(me ? '它瞄着你——躲到柱子后面！' : '它要冲了——别站在线上', me ? '#ff5a48' : '#ffb040', 2.6); sfx('growl', .9) } break;
    case 'pillar': banner('撞在柱子上了——晕 5 秒，全力打！', '#ffd766', 3); sfx('roar', .8); break;
    case 'soak': banner('金圈：大家站进去，一起分摊！', '#ffd766', 3); sfx('warn', .8); break;
    case 'soaked': if (!e.n) banner('没人站进金圈，全队都挨了一下', '#ff5a48', 2.4); break;
    case 'pads': banner(G.pads.some(p => p.on > 0 && p.me) && !G.auto ? '水晶亮了——写着「你来踩」的那块归你！' : '水晶亮了——站上去踩灭它！', '#8fe2ff', 3.2); sfx('warn', .8); break;
    case 'padOk': sfx('quest', .5); break;
    case 'padBoom': banner('有水晶没踩灭，炸了！', '#ff5a48', 2.4); sfx('roar', .8); break;
    case 'beam': banner('光束要转了——赶在它前面跑！', '#8fe2ff', 3.2); sfx('warn', .9); break;
    case 'expose': banner('核心露出来了——全力打！', '#ffd766', 3.2); sfx('levelup', .6); break;
    case 'enrage': banner('首领狂暴了！', '#ff5a48', 3); sfx('roar', 1); break;
    case 'pull': if (G.kind === 'dungeon') { sfx('pull', 1); if (G.boss) banner('开打', '#f0e6d0', 1.1) } break;
    case 'blink': { const u = G.byId[e.u]; sfx('blink', e.u === me ? 1 : .4); const col = e.roll ? 'rgba(130,120,104,.6)' : 'violet'; burst(e.ox, e.oy, e.roll ? 6 : 30, 12, col, 80, 6, .4, 0); if (u && !e.roll) burst(u.x, u.y, 30, 12, col, 80, 6, .4, 0) } break;
    case 'fail': { const rn = CLS[P.cls].res.n, m = { range: '太远了，靠近点', res: rn + '不够', moving: '读条要站定，先停下', nodot: '没有人中持续伤害', notarget: '没有目标', close: '太近了，冲不起来' }[e.why]; if (m) { toast(m, e.why); sfx('fail', .7) } HUD.shake = { id: e.id, t: NOW } } break;
  }
  for (const e of G.ev) mech4Events(G, e);      /* 第三个小副本的事件（45_mech4.js）：放在大 switch 后面，它的大字压过前面的 */
  for (const e of G.ev) mech5Events(G, e);      /* 第四个小副本的事件（45_mech5.js）：放在大 switch 后面，它的大字压过前面的 */
  G.ev.length = 0;
}
function zonePath(c, z, k) {
  const [X, Y] = W2S(z.x, z.y), Z = VIEW.z; c.beginPath();
  if (z.kind === 'line') { const ca = Math.cos(z.a), sa = Math.sin(z.a), L = z.len * k, w = z.w / 2, pt = (al, pe) => [X + (al * ca - pe * sa) * Z, Y + (al * sa + pe * ca) * Z * KY], p = [pt(0, -w), pt(L, -w), pt(L, w), pt(0, w)]; c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < 4; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); return }
  const rx = z.r * Z * k, ry = rx * KY;
  if (z.kind === 'circle' || z.kind === 'soak') c.ellipse(X, Y, rx, ry, 0, 0, TAU); else { c.moveTo(X, Y); c.ellipse(X, Y, rx, ry, 0, z.a - z.half, z.a + z.half); c.closePath() }
}
function drawFlame(c, X, Y, s, t, ph) {
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const w = (9 - i * 2.4) * s, h = (24 - i * 5.5) * s * (1 + Math.sin(t * (9 + i * 3) + ph + i) * .13), sw = Math.sin(t * (6 + i * 2) + ph * 2 + i) * 3 * s; c.fillStyle = ['rgba(200,70,20,.8)', 'rgba(245,140,40,.8)', 'rgba(255,228,150,.85)'][i]; c.beginPath(); c.moveTo(X - w, Y); c.quadraticCurveTo(X - w * 1.1, Y - h * .5, X + sw, Y - h); c.quadraticCurveTo(X + w * 1.1, Y - h * .5, X + w, Y); c.quadraticCurveTo(X, Y + w * .5, X - w, Y); c.fill() }
  c.globalCompositeOperation = 'source-over';
}
/* 一个人长什么样：按身上实际穿的一件件画（WEAR.look，29b_wear.js）。
   u 可以是场上的单位（u.gear.eq）、存档里的角色（ch.eq）；电脑队友和对手没有装备，按职业、等级、名字配一身（u.gear.look 是 2 就当他穿得好）。 */
const BOT_EQ = {};
function heroEq(u) { if (u.gear && u.gear.eq) return u.gear.eq; if (u.eq) return u.eq; const hint = u.gear ? u.gear.look || 0 : 0, k = u.cls + '|' + (u.name || '') + '|' + (u.lv || 1) + '|' + hint; return BOT_EQ[k] || (BOT_EQ[k] = WEAR.botEq(u.cls, u.lv || 1, u.name, hint)) }
function heroLook(u) { return CLS[u.cls] ? WEAR.look(u.cls, u.race || 'human', u.fac || 'seal', heroEq(u)) : mkLook(u.cls, u.race || 'human', u.fac || 'seal', u.gear ? u.gear.look || 0 : 0) }
function drawUnit(c, G, u, al, t, dt) {
  const r = rs(u), wx = lerp(u.px, u.x, al), wy = lerp(u.py, u.y, al), [X, Y] = W2S(wx, wy), Z = VIEW.z;
  r.a += angDiff(r.a, u.face) * (1 - Math.exp(-dt * (u.kind === 'boss' ? 30 : 15))); r.mv += ((u.moving ? 1 : 0) - r.mv) * (1 - Math.exp(-dt * 12));
  if (!u.alive) r.dead = Math.min(1, r.dead + dt / (u.mob === 'golem' ? 1.7 : .5)); else r.dead = 0;
  { const ca = Math.cos(r.a); r.dir = ca > .24 ? 1 : ca < -.24 ? -1 : (r.dir || 1) }      // 人是侧身画的：只分朝左朝右，正上正下时保持原来那边，免得来回翻
  const at = u.actT + (G.state === 'play' ? al * TICK : 0), hit = u.hitT > 0 ? 1 : 0;
  if (u.team === 1) {
    const art = u.def.art, k = art[0], jx = hit ? (Math.random() - .5) * 1.5 : 0;
    if (k === 'golem') { drawGolem(c, X + jx, Y, { s: Z, a: r.a, t, act: u.act, at, mv: r.mv, walk: u.walk, bc: u.bc, dead: r.dead, enr: u.enr, wind: 1.4 }); if (u.bc && u.bc.id === 'cast' && !FX.low) { const a = Math.random() * TAU, d = 110 + Math.random() * 60; part({ x: wx + Math.cos(a) * d, y: wy + Math.sin(a) * d, z: 40 + Math.random() * 90, vx: -Math.cos(a) * d * 1.6, vy: -Math.sin(a) * d * 1.6, life: .55, r: 5, c: 'violet' }) } return }
    if (r.dead >= 1) return; c.globalAlpha = 1 - r.dead;
    const an = anBegin(c, G, u, al, X + jx, Y);      /* 攻击动作（41_anim.js）：按这一刻的姿势把画布挪好；anArg 关掉自带的「往前一探」；anEnd 收回来再叠特效 */
    if (art[3]) c.filter = art[3];      /* 换配色（团本里放大了当首领的凶兽，跟小副本里缩小当精英的分开） */
    if (art[4]) bossPose(c, art[4], X + jx, Y, r.dir, t);      /* 换姿态：抬头、离地、飘（46_raid2.js） */
    if (k === 'dy') drawDy(c, X + jx, Y, art[1], anArg(an, { s: Z * (art[2] || 1), dir: r.dir, t, walk: u.walk, mv: r.mv, act: u.act, at, hit, dead: r.dead }));
    else if (k === 'dyb') drawDyBoss(c, X + jx, Y, art[1], anArg(an, { s: Z * (art[2] || 1), dir: r.dir, t, walk: u.walk, mv: r.mv, act: u.act, at, hit, dead: r.dead }));
    else if (k === 'shard') drawShard(c, X + jx, Y, { s: Z * (art[1] || 1), t, mv: r.mv, walk: u.walk, idx: u.id, stun: u.stun > 0 });
    else if (k === 'beast') { const sc = Z * (art[2] || 1); if (r.dead > 0) { c.save(); c.translate(X, Y); c.scale(1, 1 - r.dead * .5); drawBeast(c, 0, 0, art[1], { s: sc, a: r.a, t: 0, walk: u.walk, mv: 0, act: 'stag', at: .6 }); c.restore() } else drawBeast(c, X + jx, Y, art[1], { s: sc, a: r.a, t, walk: u.walk, mv: r.mv, act: u.act, at, wind: u.bc ? u.bc.dur : u.wind || 1.2, idx: u.id }) }
    else {
      const sc = Z * (art[2] || 1), L = LOOK[art[1]]; let a = r.a; if (u.act === 'spin' && u.wind && at > u.wind && at < u.wind + .5) a += (at - u.wind) * 26;
      const o = { s: sc, a, dir: r.dir, cp: u.bc ? u.bc.t / u.bc.dur : 0, walk: u.walk, mv: r.mv, t, act: u.act, at, hit: hit ? u.hitT / .2 * .6 : 0, wind: u.wind || 1.3 }; anArg(an, o);
      if (r.dead > 0) { c.save(); c.translate(X, Y); c.rotate(r.dead * PI / 2 * (u.id % 2 ? 1 : -1)); o.act = ''; o.mv = 0; drawHuman(c, 0, -2 * r.dead, L, o); c.restore() } else drawHuman(c, X + jx, Y, L, o);
    }
    if (art[4]) c.restore();
    anEnd(c, G, u, an);
    if (art[3]) c.filter = 'none';
    c.globalAlpha = 1;
    if (u.alive && (hasBuff(u, 'root') || hasBuff(u, 'slow'))) { c.strokeStyle = 'rgba(160,225,255,.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, (u.r + 6) * Z, (u.r + 6) * Z * KY, 0, 0, TAU); c.stroke() }
    if (u.alive && hasBuff(u, 'poison') && Math.random() < dt * 6) part({ x: wx + (Math.random() - .5) * 16, y: wy, z: 10 + Math.random() * 20, vz: 30, life: .6, r: 3.5, c: 'green' });
    return;
  }
  if (u.swal > 0) return;      /* 团本：被饕餮吞进肚子了，不画 */
  const L = heroLook(u), o = { s: Z, a: r.a, dir: r.dir, cp: u.cast ? u.cast.t / u.cast.dur : 0, walk: u.walk, mv: r.mv, t, act: u.act, at, hit: hit ? u.hitT / .2 * .6 : 0 };
  if (!u.alive) { c.save(); c.translate(X, Y); c.rotate(r.dead * PI / 2 * (u.id % 2 ? 1 : -1)); c.globalAlpha = 1 - r.dead * .3; o.act = ''; o.mv = 0; drawHuman(c, 0, -2 * r.dead, L, o); c.restore(); c.globalAlpha = 1; return }
  if (hasBuff(u, 'evade')) c.globalAlpha = .55;
  drawHuman(c, X, Y, L, o); c.globalAlpha = 1;
  if (u.shield > 0) { c.strokeStyle = 'rgba(255,236,170,.55)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, Y - 33 * Z, 21 * Z, 40 * Z, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,236,170,.07)'; c.fill() }
  if (hasBuff(u, 'wall')) { c.strokeStyle = 'rgba(190,210,235,.75)'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(X, Y - 33 * Z, 23 * Z, 42 * Z, 0, 0, TAU); c.stroke() }
  if (hasBuff(u, 'dot')) { for (let i = 0; i < 2; i++) { const a = t * 3.2 + i * PI; LIGHTS.push({ x: X + Math.cos(a) * 15 * Z, y: Y - (26 + Math.sin(a) * 9) * Z, r: 11 * Z, c: 'violet', a: .9 }) } }
  if (hasBuff(u, 'hot') && Math.random() < dt * 5) part({ x: wx + (Math.random() - .5) * 20, y: wy, z: 6 + Math.random() * 20, vz: 36, life: .7, r: 3.5, c: 'green' });
  if (u.cast && u.cls === 'mage' && Math.random() < dt * 24) part({ x: wx + (Math.random() - .5) * 26, y: wy + (Math.random() - .5) * 10, z: 30 + Math.random() * 30, vz: 30, life: .4, r: 3.5, c: 'fire' });
  if (u.hot && Math.random() < dt * 20) part({ x: wx + (Math.random() - .5) * 20, y: wy, z: 40 + Math.random() * 20, vz: 40, life: .4, r: 4, c: 'fire' });
}
function drawGround(c, hw, hh) {
  if (SCENE.kind === 'big') { drawBigGround(c, hw, hh); return }      /* 团本大地图（36_raidmap.js） */
  const Z = VIEW.z;
  if (SCENE.kind === 'field') {
    const T = SCENE.tile, TW = TILE_W, x0 = Math.floor((CAM.x - hw - 10) / TW), x1 = Math.floor((CAM.x + hw + 10) / TW), y0 = Math.floor((CAM.y - hh - 10) / TW), y1 = Math.floor((CAM.y + hh + 10) / TW), w = TW * Z + .6, h = TW * Z * KY + .6;
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const [X, Y] = W2S(i * TW, j * TW); c.drawImage(T, X, Y, w, h) }
    const zn = ZONE, tn = SCENE.tint, K = tn.width / zn.w, wx0 = Math.max(-zn.w / 2, CAM.x - hw - 20), wx1 = Math.min(zn.w / 2, CAM.x + hw + 20), wy0 = Math.max(-zn.h / 2, CAM.y - hh - 20), wy1 = Math.min(zn.h / 2, CAM.y + hh + 20);      // 只贴看得见的那一块
    if (wx1 > wx0 && wy1 > wy0) { const [X, Y] = W2S(wx0, wy0); c.drawImage(tn, (wx0 + zn.w / 2) * K, (wy0 + zn.h / 2) * K * KY, (wx1 - wx0) * K, (wy1 - wy0) * K * KY, X, Y, (wx1 - wx0) * Z, (wy1 - wy0) * Z * KY) }
    return;
  }
  const G0 = SCENE.g, bs = G0.bs, g = G0.cv, gw = LW / Z * bs, gh = LH / Z * bs, gx = (CAM.x - hw + G0.ox) * bs - CAM.sx / Z * bs, gy = (CAM.y - hh + G0.oy) * KY * bs - CAM.sy / Z * bs;
  const x0 = Math.max(0, gx), y0 = Math.max(0, gy), x1 = Math.min(g.width, gx + gw), y1 = Math.min(g.height, gy + gh); if (x1 > x0 && y1 > y0) c.drawImage(g, x0, y0, x1 - x0, y1 - y0, (x0 - gx) / gw * LW, (y0 - gy) / gh * LH, (x1 - x0) / gw * LW, (y1 - y0) / gh * LH);
}
function render(G, al) {
  const c = CX, P = G.player, Z = VIEW.z, t = NOW, dt = FDT, B = G.boss;
  // 镜头：跟着自己，往目标那边偏一点，好让两边都在画面里
  const pxw = lerp(P.px, P.x, al), pyw = lerp(P.py, P.y, al), tg = G.byId[P.target]; let fx = pxw, fy = pyw;
  if (P.alive && tg && tg.alive && tg.combat) { fx += clamp((tg.x - pxw) * .42, -170, 170); fy += clamp((tg.y - pyw) * .42, -175, 175) } else if (!P.alive && B) { fx = B.x; fy = B.y + 70 }
  fy -= 16; const hw = LW / 2 / Z, hh = LH / 2 / (Z * KY), lm = SCENE.lim;
  fx = hw * 2 >= lm.x1 - lm.x0 ? (lm.x0 + lm.x1) / 2 : clamp(fx, lm.x0 + hw, lm.x1 - hw); fy = hh * 2 >= lm.y1 - lm.y0 ? (lm.y0 + lm.y1) / 2 : clamp(fy, lm.y0 + hh, lm.y1 - hh);
  const kf = 1 - Math.exp(-dt * 5); CAM.x += (fx - CAM.x) * kf; CAM.y += (fy - CAM.y) * kf;
  if (FX.shake > .15) { CAM.sx = (Math.random() - .5) * FX.shake; CAM.sy = (Math.random() - .5) * FX.shake; FX.shake *= Math.exp(-dt * 14) } else { CAM.sx = CAM.sy = 0; FX.shake = 0 }
  c.setTransform(PXS, 0, 0, PXS, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#060607'; c.fillRect(0, 0, LW, LH);
  drawGround(c, hw, hh);
  const vis = (x, y, m) => { const dx = (x - CAM.x) * Z, dy = (y - CAM.y) * Z * KY; return dx > -LW / 2 - m && dx < LW / 2 + m && dy > -LH / 2 - m * .5 && dy < LH / 2 + m * 1.6 };
  for (let i = FX.decals.length - 1; i >= 0; i--) { const d = FX.decals[i]; d.t += dt; if (d.t >= d.life) { FX.decals.splice(i, 1); continue } const [X, Y] = W2S(d.x, d.y); c.fillStyle = 'rgba(0,0,0,' + .42 * (1 - d.t / d.life) + ')'; c.beginPath(); c.ellipse(X, Y, d.r * Z, d.r * Z * KY, 0, 0, TAU); c.fill() }
  // 己方铺在地上的：圣骑士的灼地、猎人的箭雨和冰夹
  for (const f of G.fz) { const [X, Y] = W2S(f.x, f.y), rx = f.r * Z, pu = .5 + .5 * Math.sin(t * 7); c.beginPath(); c.ellipse(X, Y, rx, rx * KY, 0, 0, TAU); if (f.k === 'holy') { c.fillStyle = 'rgba(255,200,90,' + (.13 + pu * .05) + ')'; c.fill(); c.strokeStyle = 'rgba(255,220,130,.7)'; c.lineWidth = 2; c.stroke(); LIGHTS.push({ x: X, y: Y, r: rx * 1.1, c: 'gold', a: .25 }); if (!FX.low && Math.random() < dt * 30) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * f.r; part({ x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, z: 2, vz: 50 + Math.random() * 40, life: .6, r: 4, c: 'gold' }) } } else { c.fillStyle = 'rgba(200,190,150,.1)'; c.fill(); c.strokeStyle = 'rgba(216,200,144,.6)'; c.lineWidth = 1.6; c.setLineDash([6, 6]); c.stroke(); c.setLineDash([]); c.strokeStyle = 'rgba(220,210,180,.8)'; c.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const sd = i * 12.9898 + Math.floor(t * 9) * 78.233, a = (Math.sin(sd) * 43758.5453 % 1) * TAU, d = Math.abs(Math.sin(sd * 1.7) * 9731.1 % 1) * f.r, ph = (t * 3 + i * .37) % 1, x2 = X + Math.cos(a) * d * Z, y2 = Y + Math.sin(a) * d * Z * KY - (1 - ph) * 90; c.beginPath(); c.moveTo(x2 + 4, y2 - 16); c.lineTo(x2, y2); c.stroke() } } }
  for (const tr of G.traps) { const [X, Y] = W2S(tr.x, tr.y); c.strokeStyle = 'rgba(160,225,255,.85)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(X, Y, 15 * Z, 15 * Z * KY, 0, 0, TAU); c.stroke(); c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .3; c.moveTo(X + Math.cos(a) * 9 * Z, Y + Math.sin(a) * 9 * Z * KY); c.lineTo(X + Math.cos(a) * 15 * Z, Y + Math.sin(a) * 15 * Z * KY - 4) } c.stroke(); LIGHTS.push({ x: X, y: Y, r: 22 * Z, c: 'ice', a: .5 }) }
  tal2Ground(c, G, t);      /* 天赋第二层以后铺在地上的：圣泉、灵木、北冥、火遁的火（42_tal2fx.js） */
  if (G.kind === 'dungeon') drawMech(c, G, t);
  if (G.kind === 'arena') drawArena(c, G, t);      // 竞技场：对手铺在地上的东西描红（65_arena.js）
  if (G.kind === 'bg') drawBg(c, G, t);      /* 战场：据点的圈、对面铺在地上的东西（66_bg.js） */
  // 地上的危险区：全场最显眼的红
  let inDanger = false;
  for (const z of G.zones) {
    const p = 1 - z.t / z.dur, pulse = .5 + .5 * Math.sin(t * 14), hot = p > .72 ? 1 : 0;
    if (z.kind === 'soak') {      // 分摊：金圈，要人站进来
      const [X, Y] = W2S(z.x, z.y), n = G.party.filter(u => u.alive && len2(u.x - z.x, u.y - z.y) <= z.r + 6).length;
      zonePath(c, z, 1); c.fillStyle = 'rgba(255,200,60,' + (.16 + .06 * pulse) + ')'; c.fill(); zonePath(c, z, Math.max(.05, p)); c.fillStyle = 'rgba(255,214,102,.26)'; c.fill();
      zonePath(c, z, 1); c.strokeStyle = 'rgba(255,224,130,.98)'; c.lineWidth = 2.6 + hot * pulse * 1.4; c.setLineDash([10, 6]); c.stroke(); c.setLineDash([]);
      txt(c, '分摊 · 站进来', X, Y - 4, '700 13px ' + FONT, '#ffe9a8', 'center', 3); txt(c, n + ' 人在圈里', X, Y + 12, '11px ' + FONT, n >= 3 ? '#9fe08a' : '#ffb090', 'center', 3); continue;
    }
    if (P.alive && inZone(z, pxw, pyw, 0)) inDanger = true;
    zonePath(c, z, 1); c.fillStyle = 'rgba(215,36,20,' + (.2 + .07 * pulse + hot * .1) + ')'; c.fill();
    zonePath(c, z, Math.max(.05, p)); c.fillStyle = 'rgba(255,84,40,' + (.3 + hot * .14) + ')'; c.fill();
    zonePath(c, z, 1); c.strokeStyle = 'rgba(255,' + (120 + hot * 90) + ',70,.96)'; c.lineWidth = 2.4 + hot * pulse * 1.4; c.stroke();
    if (z.star && z.t < .5) { const [X, Y] = W2S(z.x, z.y), h = z.t / .5 * 330 * Z; c.strokeStyle = 'rgba(170,225,255,.9)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(X + h * .25, Y - h - 60 * Z); c.lineTo(X, Y - h); c.stroke(); LIGHTS.push({ x: X, y: Y - h, r: 46 * Z, c: 'cyan', a: 1 }); LIGHTS.push({ x: X, y: Y - h, r: 18 * Z, c: 'white', a: 1 }) }
  }
  for (let i = FX.rings.length - 1; i >= 0; i--) { const r = FX.rings[i]; r.t += dt; if (r.t >= r.life) { FX.rings.splice(i, 1); continue } const k = r.t / r.life, rr = lerp(r.r0, r.r1, 1 - (1 - k) * (1 - k)) * Z, [X, Y] = W2S(r.x, r.y); c.strokeStyle = 'rgba(' + r.col + ',' + (1 - k) * .85 + ')'; c.lineWidth = r.w * (1 - k * .6); c.beginPath(); if (r.half) c.ellipse(X, Y, rr, rr * KY, 0, r.a - r.half, r.a + r.half); else c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.stroke() }
  // 影子、脚下的圈
  anGround(c, G, al);      /* 攻击动作落在地上的那部分：裂地、震波、尘土（41_anim.js） */
  const list = [];
  for (const u of G.units) { const ap = anPose(G, u, al), ux = lerp(u.px, u.x, al) + (ap ? ap.ox : 0), uy = lerp(u.py, u.y, al) + (ap ? ap.oy : 0); if (!vis(ux, uy, 170)) continue; list.push([uy + (u.alive ? 0 : -6), 1, u]); if (!u.alive && u.mob !== 'golem') continue; const [X, Y] = W2S(ux, uy), rr = (u.mob === 'golem' ? 62 : u.r + 4) * Z; c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(X, Y + 1, rr, rr * KY, 0, 0, TAU); c.fill() }
  if (G.npcs) for (const n of G.npcs) if (vis(n.x, n.y, 120)) { list.push([n.y, 3, n]); const [X, Y] = W2S(n.x, n.y); c.fillStyle = 'rgba(0,0,0,.42)'; c.beginPath(); c.ellipse(X, Y + 1, 16 * Z, 16 * Z * KY, 0, 0, TAU); c.fill() }
  if (G.relics) for (const q of G.relics) if (!q.got && vis(q.x, q.y, 60)) list.push([q.y, 4, q]);
  if (tg && tg.alive && P.alive) { const [X, Y] = W2S(lerp(tg.px, tg.x, al), lerp(tg.py, tg.y, al)), rr = (tg.r + 9) * Z; c.strokeStyle = 'rgba(255,86,62,.9)'; c.lineWidth = 2; c.setLineDash([9, 7]); c.lineDashOffset = -t * 22; c.beginPath(); c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]) }
  const ft = G.byId[P.ftarget]; if (ft && ft.alive && ft !== P) { const [X, Y] = W2S(lerp(ft.px, ft.x, al), lerp(ft.py, ft.y, al)), rr = (ft.r + 8) * Z; c.strokeStyle = 'rgba(127,224,138,.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.stroke() }
  if (P.alive) { const [X, Y] = W2S(pxw, pyw), rr = (P.r + 7) * Z, col = inDanger ? '255,70,50' : '255,214,120', pu = inDanger ? .5 + .5 * Math.sin(t * 18) : 0; c.fillStyle = 'rgba(' + col + ',' + (.14 + pu * .2) + ')'; c.beginPath(); c.ellipse(X, Y, rr, rr * KY, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(' + col + ',.98)'; c.lineWidth = 2.2 + pu * 1.5; c.stroke(); for (const u of G.party) if (hasBuff(u, 'burn') && u.alive) { const [x2, y2] = W2S(lerp(u.px, u.x, al), lerp(u.py, u.y, al)); c.strokeStyle = 'rgba(255,150,60,.7)'; c.lineWidth = 1.4; c.setLineDash([3, 4]); c.beginPath(); c.ellipse(x2, y2, (u.r + 2) * Z, (u.r + 2) * Z * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]) } }
  // 按远近排着画：景物、人、怪、飞行物
  for (const p of SCENE.props) if (vis(p.x, p.y, 200)) list.push([p.y, 0, p]); for (const p of G.pillars) list.push([p.y, 5, p]); for (const u of G.party) if (u.pet && u.alive) list.push([u.pet.y, 6, u]); for (const p of G.proj) list.push([p.y + 4, 2, p]);
  anList(list);      /* 攻击动作里立着的特效（晶刺、水柱、落羽）和打在人身上的（咬、爪痕），跟人一起按远近排（41_anim.js） */
  list.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of list) {
    if (k === 0) {
      const [X, Y] = W2S(o.x, o.y), sp = o.sp, sz = Z * (o.sc || 1), hide = o.k === 'tree' && o.y > pyw && o.y - pyw < 190 && Math.abs(o.x - pxw) < 70;      // 树挡住自己的时候让它变淡
      if (hide) c.globalAlpha = .3; c.drawImage(sp.cv, X - sp.ax * sz, Y - sp.ay * sz, sp.w * sz, sp.h * sz); c.globalAlpha = 1;
      if (o.k === 'brazier') { const s = o.big ? 1.5 : 1; drawFlame(c, X, Y - 41 * Z, Z * s, t, o.ph); LIGHTS.push({ x: X, y: Y - 46 * Z, r: (118 * s + Math.sin(t * 11 + o.ph) * 8) * Z, c: 'fire', a: .55 }); if (!FX.low && Math.random() < dt * 5) part({ x: o.x + (Math.random() - .5) * 12, y: o.y, z: 52, vx: (Math.random() - .5) * 18, vz: 40 + Math.random() * 40, life: 1 + Math.random(), r: 2.2, c: 'fire' }) }
      else if (o.k === 'crystal') LIGHTS.push({ x: X, y: Y - o.sp.top * Z, r: 90 * o.s * Z, c: 'cyan', a: .42 + Math.sin(t * 1.4 + o.ph) * .1 });
      else if (o.glow) LIGHTS.push({ x: X, y: Y - o.glow[1] * Z, r: (o.glow[2] + Math.sin(t * 1.7 + (o.ph || 0)) * 5) * Z, c: o.glow[0], a: o.glow[3] || .45 });      // 景物自带的一团光：[颜色, 多高, 多大, 多亮]
      else if (o.k === 'totem') LIGHTS.push({ x: X, y: Y - 58 * Z, r: 44 * Z, c: 'cyan', a: .4 + Math.sin(t * 2 + o.ph) * .12 });
      else if (o.k === 'gate') { LIGHTS.push({ x: X, y: Y - 50 * Z, r: 150 * Z, c: 'cyan', a: .5 + Math.sin(t * 1.6) * .1 }); if (!FX.low && Math.random() < dt * 8) part({ x: o.x + (Math.random() - .5) * 80, y: o.y + 4, z: 10 + Math.random() * 70, vz: 30, life: 1.2, r: 3, c: 'cyan' }) }
    } else if (k === 1) drawUnit(c, G, o, al, t, dt);
    else if (k === 5) drawPillar(c, o, t);
    else if (k === 6) { const p = o.pet, [X, Y] = W2S(lerp(p.px, p.x, al), lerp(p.py, p.y, al)); c.strokeStyle = 'rgba(140,220,140,.7)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(X, Y, 13 * Z, 13 * Z * KY, 0, 0, TAU); c.stroke(); drawDy(c, X, Y, 'tiangou', { s: Z * .82 * (p.sz || 1), dir: Math.cos(p.face) >= 0 ? 1 : -1, t, walk: p.walk, mv: p.mv, act: p.act, at: p.actT }) }      // 猎人的契兽
    else if (k === 7) anTall(c, o);      /* 41_anim.js */
    else if (k === 3) { const [X, Y] = W2S(o.x, o.y); drawHuman(c, X, Y, o.L, { s: Z, a: o.face, walk: 0, mv: 0, t: t + o.ph, act: '' }) }
    else if (k === 4) { const [X, Y] = W2S(o.x, o.y), sp = o.spr && PIC_SPR[o.spr] ? spr('pic_' + o.spr, PIC_SPR[o.spr]) : spr('relic', () => bakeRelic(2)); c.drawImage(sp.cv, X - sp.ax * Z, Y - sp.ay * Z, sp.w * Z, sp.h * Z); LIGHTS.push({ x: X, y: Y - 12 * Z, r: (30 + Math.sin(t * 3 + o.x) * 6) * Z, c: 'gold', a: .7 }); if (Math.random() < dt * 4) part({ x: o.x + (Math.random() - .5) * 14, y: o.y, z: 6, vz: 40, life: .8, r: 2.5, c: 'gold' }) }
    else {
      const p = o;
      if (p.k === 'meteor') { const [X, Y] = W2S(p.x, p.y), h = p.t / .5 * 300 * Z; c.fillStyle = '#ffe2a8'; c.beginPath(); c.arc(X + h * .2, Y - h, 9 * Z, 0, TAU); c.fill(); LIGHTS.push({ x: X + h * .2, y: Y - h, r: 60 * Z, c: 'fire', a: 1 }); if (!FX.low) part({ x: p.x + h * .2 / Z, y: p.y, z: h / Z, vz: 60, life: .35, r: 10, c: 'fire' }); continue }
      const wx = lerp(p.px, p.x, al), wy = lerp(p.py, p.y, al), [X, Y0] = W2S(wx, wy), tg2 = G.byId[p.tid], Y = Y0 - (tg2 ? Math.min(60, uz(tg2) + 14) : 34) * Z, ang = Math.atan2((p.y - p.py) * KY, p.x - p.px);
      if (p.k === 'fire') { c.fillStyle = '#ffe2a8'; c.beginPath(); c.arc(X, Y, 4.2 * Z, 0, TAU); c.fill(); LIGHTS.push({ x: X, y: Y, r: 30 * Z, c: 'fire', a: .95 }); if (!FX.low) part({ x: wx, y: wy, z: 34, vx: (Math.random() - .5) * 20, vz: (Math.random() - .5) * 20, life: .28, r: 6.5, c: 'fire' }) }
      else if (p.k === 'ice') { c.save(); c.translate(X, Y); c.rotate(ang); c.fillStyle = '#d8f4ff'; c.beginPath(); c.moveTo(9 * Z, 0); c.lineTo(0, 3.2 * Z); c.lineTo(-7 * Z, 0); c.lineTo(0, -3.2 * Z); c.closePath(); c.fill(); c.restore(); LIGHTS.push({ x: X, y: Y, r: 20 * Z, c: 'ice', a: .9 }) }
      else if (p.k === 'holy') { c.fillStyle = '#fff4c8'; c.beginPath(); c.arc(X, Y, 3 * Z, 0, TAU); c.fill(); LIGHTS.push({ x: X, y: Y, r: 20 * Z, c: 'gold', a: .85 }) }
      else if (p.k === 'vbolt') { c.fillStyle = '#e8dcff'; c.beginPath(); c.arc(X, Y, 3.6 * Z, 0, TAU); c.fill(); LIGHTS.push({ x: X, y: Y, r: 26 * Z, c: 'violet', a: .95 }); if (!FX.low) part({ x: wx, y: wy, z: 30, life: .25, r: 5, c: 'violet' }) }
      else { const l = (p.big ? 22 : 16) * Z, dx = Math.cos(ang), dy = Math.sin(ang); c.strokeStyle = '#0a0908'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(X - dx * l, Y - dy * l); c.lineTo(X, Y); c.stroke(); c.strokeStyle = '#d2c9b2'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(X - dx * l, Y - dy * l); c.lineTo(X, Y); c.stroke(); if (p.big) LIGHTS.push({ x: X, y: Y, r: 16 * Z, c: 'gold', a: .7 }) }
    }
  }
  // 自己站到大个子身后被挡住了：再描一遍自己，不然找不到人
  if (G.kind === 'dungeon') drawMechTop(c, G, t);
  if (G.kind === 'arena') drawArenaTop(c, G, t, al);      // 竞技场：对手的护盾和状态、倒计时
  if (G.kind === 'bg') drawBgTop(c, G, t, al);      /* 战场：头顶的名字和血条、烽火、倒计时（66_bg.js） */
  drawSys(c, G, t);
  tal2Draw(c, G, t);      /* 天赋第二层以后：朱雀、镇岳、头顶的状态字（42_tal2fx.js） */
  if (P.alive && B && B.alive && B.r > 30 && pyw < B.y && B.y - pyw < B.r * 5 && Math.abs(pxw - B.x) < B.r * 1.8) { const r = rs(P), [X, Y] = W2S(pxw, pyw); c.globalAlpha = .62; drawHuman(c, X, Y, heroLook(P), { s: Z, a: r.a, dir: r.dir, cp: P.cast ? P.cast.t / P.cast.dur : 0, walk: P.walk, mv: r.mv, t, act: P.act, at: P.actT }); c.globalAlpha = 1; c.strokeStyle = 'rgba(255,214,120,.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, (P.r + 7) * Z, (P.r + 7) * Z * KY, 0, 0, TAU); c.stroke() }
  for (let i = FX.beams.length - 1; i >= 0; i--) { const b = FX.beams[i]; b.t += dt; if (b.t >= b.life) { FX.beams.splice(i, 1); continue } const k = 1 - b.t / b.life, p0 = W2S(b.a[0], b.a[1]), p1 = W2S(b.b[0], b.b[1]); c.strokeStyle = 'rgba(' + b.col + ',' + k * .8 + ')'; c.lineWidth = 3 * k + 1; c.beginPath(); c.moveTo(p0[0], p0[1] - b.a[2] * Z); c.quadraticCurveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - 70 * Z, p1[0], p1[1] - b.b[2] * Z); c.stroke() }
  // 光
  c.globalCompositeOperation = 'lighter';
  for (const L of LIGHTS) { const g = GLOW[L.c] || GLOW.white; c.globalAlpha = Math.min(1, Math.max(0, L.a)); c.drawImage(g, L.x - L.r, L.y - L.r, L.r * 2, L.r * 2) }
  LIGHTS.length = 0;
  for (let i = FX.parts.length - 1; i >= 0; i--) {
    const p = FX.parts[i]; p.life -= dt; if (p.life <= 0) { FX.parts[i] = FX.parts[FX.parts.length - 1]; FX.parts.pop(); continue }
    const dk = Math.exp(-p.drag * dt); p.vx *= dk; p.vy *= dk; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= p.g * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz *= -.3 }
    if (!p.add) continue; const [X, Y] = W2S(p.x, p.y), k = p.life / p.max, r = p.r * Z * (.5 + k * .5) * 2.2; c.globalAlpha = Math.min(1, k * 1.4); c.drawImage(GLOW[p.c], X - r, Y - p.z * Z - r, r * 2, r * 2);
  }
  c.globalCompositeOperation = 'source-over';
  for (const p of FX.parts) { if (p.add) continue; const [X, Y] = W2S(p.x, p.y), k = p.life / p.max; c.globalAlpha = Math.min(1, k * 1.5); c.fillStyle = p.c; c.beginPath(); c.arc(X, Y - p.z * Z, p.r * Z, 0, TAU); c.fill() }
  c.globalAlpha = 1;
  // 头顶：怪的血条和读条、队友的名字、营地的人、自己的箭头
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  for (const [, k, u] of list) {
    if (k === 3) { const [X, Y] = W2S(u.x, u.y), yy = Y - (FIG.height(u.L.B) + FIG.top(u.L) * .3 - 1) * Z * FIG_K; /* 名字和任务记号放在头顶：0.4 换新画法后这里一直按旧的身高算，算出来是空的，名字和 ！？ 都没画出来 */ c.font = '600 10.5px ' + FONT; c.lineWidth = 2.8; c.strokeStyle = 'rgba(0,0,0,.8)'; c.strokeText(u.n, X, yy); c.fillStyle = '#e8d8ac'; c.fillText(u.n, X, yy); if (u.mark) { const by = yy - 16 + Math.sin(t * 4) * 2; c.font = '900 27px ' + FONTS; c.lineWidth = 4.5; c.strokeText(u.mark, X, by); c.fillStyle = u.mark === '…' ? '#9a9488' : '#ffd766'; c.fillText(u.mark, X, by); if (u.mark !== '…') LIGHTS.push({ x: X, y: by - 7, r: 22, c: 'gold', a: .5 }) } continue }
    if (k !== 1 || !u.alive || u.swal > 0) continue; const [X, Y] = W2S(lerp(u.px, u.x, al), lerp(u.py, u.y, al));
    if (u.team === 1) {
      if (u.kind === 'boss') continue; const show = u.combat || u.id === P.target || u.hp < u.hpMax, top = Y - (utop(u) + 8) * Z;
      if (show) { const w = u.elite ? 46 : 34; c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(X - w / 2 - 1, top - 1, w + 2, 6); c.fillStyle = u.elite ? '#d8a030' : '#c0402e'; c.fillRect(X - w / 2, top, w * u.hp / u.hpMax, 4); if (u.stun > 0) { c.font = '600 10px ' + FONT; c.fillStyle = '#ffd766'; c.fillText('晕', X, top - 4) } else if (u.reset) { c.font = '10px ' + FONT; c.fillStyle = '#a89f8c'; c.fillText('脱战', X, top - 4) }
        if (u.bc && u.bc.id === 'cast') { const p = u.bc.t / u.bc.dur, ok = u.bc.intr; c.fillStyle = 'rgba(0,0,0,.75)'; c.fillRect(X - 26, top + 7, 52, 7); c.fillStyle = ok ? '#8a62d8' : '#6a6258'; c.fillRect(X - 25, top + 8, 50 * p, 5); c.font = '600 9px ' + FONT; c.lineWidth = 2.4; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(u.bc.n, X, top + 23); c.fillStyle = ok ? '#e8dcff' : '#c8c0b0'; c.fillText(u.bc.n, X, top + 23) } }
      else if (G.kind === 'field' && Math.abs(X - LW / 2) < 300) { const d = u.lv - P.lv; c.font = (u.elite ? '600 ' : '') + '9.5px ' + FONT; c.lineWidth = 2.4; c.strokeStyle = 'rgba(0,0,0,.75)'; const s = (u.elite ? '精英 ' : '') + u.name + ' ' + u.lv + ' 级'; c.strokeText(s, X, top + 4); c.fillStyle = u.elite ? '#f0c060' : d >= 3 ? '#e06a58' : d >= 1 ? '#e0b060' : d <= -4 ? '#8a8478' : '#d8cfbd'; c.globalAlpha = .82; c.fillText(s, X, top + 4); c.globalAlpha = 1 }
    }
    else if (u === P) { const PL = heroLook(P), yy = Y - (FIG.height(PL.B) + FIG.top(PL) * .3 + 6) * Z * FIG_K + Math.sin(t * 4) * 2; /* 自己头顶的金箭头：0.4 换画法后按旧身高算成空的，一直没画出来 */ c.fillStyle = '#ffd766'; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X - 5.5, yy - 7); c.lineTo(X + 5.5, yy - 7); c.lineTo(X, yy); c.closePath(); c.fill(); c.stroke() }
    else { c.font = '10px ' + FONT; c.lineWidth = 2.6; c.strokeStyle = 'rgba(0,0,0,.75)'; c.strokeText(u.name, X, Y - 76 * Z); c.fillStyle = 'rgba(226,218,200,.82)'; c.fillText(u.name, X, Y - 76 * Z); if (hasBuff(u, 'dot')) { c.fillStyle = '#b58cf0'; c.fillText('中毒', X, Y - 88 * Z) } }
  }
  for (let i = FX.texts.length - 1; i >= 0; i--) {
    const f = FX.texts[i]; f.t += dt; if (f.t >= f.life) { FX.texts.splice(i, 1); continue } const k = f.t / f.life, [X, Y] = W2S(f.x + f.vx * f.t, f.y), pop = k < .12 ? .6 + k / .12 * .55 : 1.15 - Math.min(.15, (k - .12) * .6);
    c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; c.font = '700 ' + (f.size * pop).toFixed(1) + 'px ' + FONTN; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.85)'; const yy = Y - (f.z + f.vz * f.t) * Z; c.strokeText(f.s, X, yy); c.fillStyle = f.col; c.fillText(f.s, X, yy);
  }
  c.globalAlpha = 1;
  if (G.kind === 'dungeon') drawSays(c, G, al);      /* 子：队友头顶的话（67_party.js） */
  if (VIG) c.drawImage(VIG, 0, 0, LW, LH);
  if (P.alive && P.hp < P.hpMax * .3) { const a = (.3 - P.hp / P.hpMax) / .3 * (.25 + .12 * Math.sin(t * 6)); const g = c.createRadialGradient(LW / 2, LH / 2, LH * .35, LW / 2, LH / 2, LW * .6); g.addColorStop(0, 'rgba(160,0,0,0)'); g.addColorStop(1, 'rgba(160,0,0,' + a + ')'); c.fillStyle = g; c.fillRect(0, 0, LW, LH) }
  if (FX.flash > .01) { c.fillStyle = 'rgba(' + FX.flashC + ',' + FX.flash + ')'; c.fillRect(0, 0, LW, LH); FX.flash *= Math.exp(-dt * 7) }
  if (RS.size > 400) for (const id of RS.keys()) if (!G.byId[id]) RS.delete(id);
}
function bakeVignette() { VIG = mkCv(256, 128); const g = VIG.getContext('2d'), gr = g.createRadialGradient(128, 60, 30, 128, 64, 150); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.55, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.72)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128) }

/* —— 首领机制的画面（0.5）：柱子、水晶、光束；头顶的记号（被追、被瞄、有帮手、破绽） —— */
function drawPillar(c, p, t) {
  const [X, Y] = W2S(p.x, p.y), Z = VIEW.z, r = p.r * Z;
  if (p.t > 0) {      // 撞碎了：一堆石块，过一阵子重新立起来
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(X, Y, r * 1.2, r * .5, 0, 0, TAU); c.fill();
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + p.x, x = X + Math.cos(a) * r * .7, y = Y + Math.sin(a) * r * .3; c.fillStyle = i % 2 ? '#5a554c' : '#484440'; c.beginPath(); c.moveTo(x - 7 * Z, y); c.lineTo(x - 2 * Z, y - 9 * Z); c.lineTo(x + 6 * Z, y - 5 * Z); c.lineTo(x + 7 * Z, y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 1; c.stroke() }
    return;
  }
  const h = 92 * Z; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(X, Y + 2, r * 1.25, r * .5, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(X - r, 0, X + r, 0); g.addColorStop(0, '#3e3a34'); g.addColorStop(.45, '#8a8272'); g.addColorStop(1, '#4a463e');
  c.fillStyle = g; c.strokeStyle = '#17110d'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X - r * .8, Y); c.lineTo(X - r * .8, Y - h); c.lineTo(X + r * .8, Y - h); c.lineTo(X + r * .8, Y); c.ellipse(X, Y, r * .8, r * .32, 0, 0, PI); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; for (const k of [-.4, 0, .4]) { c.beginPath(); c.moveTo(X + r * k, Y + (k ? 2 : 6) * Z); c.lineTo(X + r * k, Y - h); c.stroke() }
  c.strokeStyle = '#17110d'; c.lineWidth = 1.4; c.fillStyle = '#6e685c'; c.beginPath(); c.ellipse(X, Y - h, r, r * .4, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#857e6e'; c.beginPath(); c.ellipse(X, Y - h - 3 * Z, r * .8, r * .3, 0, 0, TAU); c.fill();
}
function drawMech(c, G, t) {
  drawMech2(c, G, t);      // 第二个副本的（在文件末尾）
  if (G.raid) drawMech3(c, G, t);      /* 团本的（在文件末尾） */
  drawMech4(c, G, t);      /* 第三个小副本（45_mech4.js） */
  drawMech5(c, G, t);      /* 第四个小副本（45_mech5.js） */
  drawMech6(c, G, t);      /* 第五个小副本（45_mech6.js） */
  drawMech7(c, G, t);      /* 第二个团本「天倾墟」（45_mech7.js） */
  const Z = VIEW.z;
  for (const p of G.pads) {
    const [X, Y] = W2S(p.x, p.y), r = p.r * Z, on = p.on > 0;
    c.lineWidth = on ? 2.4 : 1.2; c.strokeStyle = on ? 'rgba(120,225,255,' + (.75 + .25 * Math.sin(t * 8)) + ')' : 'rgba(120,160,180,.22)'; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.stroke();
    c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + (on ? t * .8 : 0), x = X + Math.cos(a) * r * .62, y = Y + Math.sin(a) * r * .62 * KY; i ? c.lineTo(x, y) : c.moveTo(x, y) } c.closePath(); c.stroke();
    if (!on) continue;
    c.fillStyle = 'rgba(90,200,255,.16)'; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.fill(); LIGHTS.push({ x: X, y: Y, r: r * 2.2, c: 'cyan', a: .5 + .2 * Math.sin(t * 8) });
    c.strokeStyle = '#ffd766'; c.lineWidth = 4; c.beginPath(); c.ellipse(X, Y, r * .8, r * .8 * KY, 0, -PI / 2, -PI / 2 + TAU * Math.min(1, p.p / p.need)); c.stroke();           // 踩了多少（金）
    c.strokeStyle = 'rgba(255,90,60,.9)'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(X, Y, r * 1.18, r * 1.18 * KY, 0, -PI / 2, -PI / 2 + TAU * (p.on / p.dur)); c.stroke();      // 还剩多久（红）
    const mine = p.me && !G.auto; txt(c, mine ? '你来踩' : '踩灭它', X, Y - r * KY - 9, '700 ' + (mine ? 14 : 12) + 'px ' + FONT, mine ? '#ffd766' : '#bfeeff', 'center', 3); txt(c, Math.ceil(p.on) + '', X, Y + 5, '700 15px ' + FONTN, '#fff', 'center', 3);
  }
  const b = G.beam; if (b) {
    const [X, Y] = W2S(b.x, b.y), L = b.len * Z, ex = X + Math.cos(b.a) * L, ey = Y + Math.sin(b.a) * L * KY, a1 = b.a + (b.om > 0 ? 1 : -1);
    c.fillStyle = 'rgba(255,90,50,' + (b.warm > 0 ? .1 + .05 * Math.sin(t * 14) : .09) + ')'; c.beginPath(); c.moveTo(X, Y); c.ellipse(X, Y, L, L * KY, 0, Math.min(b.a, a1), Math.max(b.a, a1)); c.closePath(); c.fill();      // 光马上要扫到的那一片
    if (b.warm > 0) { c.setLineDash([9, 7]); c.strokeStyle = 'rgba(255,130,90,' + (.6 + .4 * Math.sin(t * 16)) + ')'; c.lineWidth = 3; c.beginPath(); c.moveTo(X, Y); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]) }
    else { c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (const [w, col] of [[30, 'rgba(70,170,255,.22)'], [13, 'rgba(140,220,255,.6)'], [4.5, 'rgba(255,255,255,.95)']]) { c.strokeStyle = col; c.lineWidth = w * Z; c.beginPath(); c.moveTo(X, Y); c.lineTo(ex, ey); c.stroke() } c.restore(); LIGHTS.push({ x: (X + ex) / 2, y: (Y + ey) / 2, r: 120 * Z, c: 'cyan', a: .5 }) }
    for (let i = 0; i < 3; i++) { const a = b.a + (b.om > 0 ? 1 : -1) * (.22 + i * .2), ax = X + Math.cos(a) * L * .55, ay = Y + Math.sin(a) * L * .55 * KY, ta = Math.atan2(Math.cos(a) * KY * (b.om > 0 ? 1 : -1), -Math.sin(a) * (b.om > 0 ? 1 : -1)); c.save(); c.translate(ax, ay); c.rotate(ta); c.fillStyle = 'rgba(255,170,120,' + (.75 - i * .2) + ')'; c.beginPath(); c.moveTo(9, 0); c.lineTo(-5, 7); c.lineTo(-1, 0); c.lineTo(-5, -7); c.closePath(); c.fill(); c.restore() }      // 往哪边转
  }
}
function drawMechTop(c, G, t) {
  const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9);
  const mark = (u, s, col) => { const [X, Y] = W2S(u.x, u.y), y = Y - (uz(u) + 86) * Z - pu * 3; c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, y + 13); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.closePath(); c.fill(); c.stroke(); txt(c, s, X, y - 5, '700 13px ' + FONT, col, 'center', 3) };
  for (const e of G.units) if (e.team === 1 && e.alive) {
    const [X, Y] = W2S(e.x, e.y);
    if (e.fix) { const f = G.byId[e.fix.id]; if (f && f.alive) { const [X1, Y1] = W2S(f.x, f.y); c.setLineDash([6, 6]); c.strokeStyle = 'rgba(255,70,50,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y - 20 * Z); c.lineTo(X1, Y1 - 20 * Z); c.stroke(); c.setLineDash([]); mark(f, f === G.player ? '盯上你了 · 跑' : '被追', '#ff5a48') } }
    if (e.bc && e.bc.id === 'pcharge') { const f = G.byId[e.bc.tid]; if (f && f.alive) mark(f, f === G.player ? '瞄着你 · 躲柱子' : '被瞄', '#ffb040') }
    if (e.kind !== 'boss') continue;
    if (e.guardK > 0 && !e.def.twin && !e.veil) { c.strokeStyle = 'rgba(120,190,255,' + (.6 + .3 * pu) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y - 30 * Z, (e.r + 44) * Z, (e.r + 56) * Z, 0, 0, TAU); c.stroke(); txt(c, '帮手活着 · 打不动', X, Y - (e.r * 2 + 96) * Z, '700 12px ' + FONT, '#9fd0ff', 'center', 3) }
    if (e.vulnT > 0 && !e.def.twin) { c.strokeStyle = 'rgba(255,214,102,' + (.55 + .4 * pu) + ')'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.ellipse(X, Y, (e.r + 30) * Z, (e.r + 30) * Z * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]); txt(c, '破绽 ' + Math.ceil(e.vulnT), X, Y - (e.r * 2 + 96) * Z, '700 14px ' + FONT, '#ffd766', 'center', 3) }
  }
  drawMechTop2(c, G, t);
  if (G.raid) drawMechTop3(c, G, t);
  drawMechTop4(c, G, t);      /* 第三个小副本 */
  drawMechTop5(c, G, t);      /* 第四个小副本 */
  drawMechTop6(c, G, t);      /* 第五个小副本（45_mech6.js） */
  drawMechTop7(c, G, t);      /* 第二个团本「天倾墟」（45_mech7.js） */
}

/* —— 天赋体系的记号（0.6）：自己脚下的连击点 / 层数，目标头上的破甲、圣印 —— */
function drawSys(c, G, t) {
  const P = G.player, Z = VIEW.z; if (!P.alive) return; const [X, Y] = W2S(P.x, P.y);
  if (P.cls === 'rogue') { const n = P.cp || 0; for (let i = 0; i < 5; i++) { const x = X + (i - 2) * 9, y = Y + 17 * Z; c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + 3.6, y); c.lineTo(x, y + 4); c.lineTo(x - 3.6, y); c.closePath(); c.fillStyle = i < n ? (n >= 4 ? '#ff6a48' : '#ffd766') : 'rgba(0,0,0,.5)'; c.fill(); c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1; c.stroke() } }
  if (P.stk) txt(c, stkName(P.stk.id) + ' ' + P.stk.n, X, Y + 21 * Z, '700 11px ' + FONT, P.stk.id === 'fury' ? '#ff8a60' : '#b58cf0', 'center', 3);
  for (const [id, s] of [['berserk', '狂暴'], ['flurry', '疾风'], ['shcrit', '必暴击'], ['reflect', '盾反'], ['immune', '圣盾']]) if (hasBuff(P, id)) { txt(c, s, X, Y - (uz(P) + 84) * Z, '700 12px ' + FONT, '#ffd766', 'center', 3); break }
  if (P.hot) txt(c, '连珠 · 瞬发', X, Y - (uz(P) + 84) * Z, '700 12px ' + FONT, '#ffb060', 'center', 3);
  const tg = G.byId[P.target]; if (tg && tg.alive && tg.team === 1) { const sd = hasBuff(tg, 'sunder', P.id), sl = hasBuff(tg, 'seal'), b = sd ? ['破甲', sd.n] : sl ? ['圣印', sl.n] : null; if (b) { const [TX, TY] = W2S(tg.x, tg.y); txt(c, b[0] + ' ' + b[1], TX, TY + 16 * Z, '700 11px ' + FONT, '#ffd766', 'center', 3) } }
}

/* —— 第二个副本「凶水泽」的机制画面：火引的火圈、焚天时石柱背后的安全区、同命鸟的护羽、水火分界、水幕和火婴 —— */
function drawTwinHud(c, G) {      // 两只同命的鸟：顶上并排两条血条，哪只披着护羽、哪只该打一眼看得出
  const tw = G.twins, w = Math.min(190, (LW - 470) / 2), y = 8, t = NOW;
  tw.forEach((B, i) => {
    const x = LW / 2 + (i ? 6 : -w - 6), fr = B.alive ? Math.max(0, B.hp / B.hpMax) : 0, down = B.down > 0, shut = B.guardK > 0 && !down, open = B.alive && !down && !shut && B.combat;
    rr(c, x - 2, y - 2, w + 4, 22, 4); c.fillStyle = 'rgba(14,13,12,.86)'; c.fill(); c.strokeStyle = open ? 'rgba(255,214,102,' + (.7 + .3 * Math.sin(t * 8)) + ')' : shut ? '#6aa0d8' : '#5a4f3c'; c.lineWidth = open ? 2 : 1.2; c.stroke();
    c.fillStyle = '#1a0c0a'; c.fillRect(x, y, w, 18); c.fillStyle = !B.alive || down ? '#4a4640' : shut ? '#4a6a94' : '#a8362a'; c.fillRect(x, y, w * fr, 18); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x, y, w * fr, 6);
    txt(c, B.name.split(' · ').pop() + (down ? '  垂死 ' + Math.ceil(B.down) : shut ? '  护羽' : open ? '  打这只' : ''), x + 6, y + 13.5, '600 12px ' + FONTS, down ? '#ffd766' : shut ? '#bcd8ff' : '#f4ead4', 'left', 2.5); txt(c, Math.ceil(fr * 100) + '%', x + w - 5, y + 13.5, '700 12px ' + FONTN, '#f4ead4', 'right', 2.5);
    const sh = stRowTarget(c, G, B, x, y + 20, w);      /* 乙：两只鸟各自血条下面一行状态栏（52_status.js），读条往下让 */
    if (B.alive && B.bc) { const p = B.bc.t / B.bc.dur, yy = y + 25 + sh; rr(c, x + 8, yy, w - 16, 12, 3); c.fillStyle = 'rgba(14,13,12,.9)'; c.fill(); c.fillStyle = '#8a4a3a'; c.fillRect(x + 9, yy + 1, (w - 18) * p, 10); txt(c, B.bc.n, x + w / 2, yy + 10, '600 10px ' + FONT, '#fff', 'center', 2.5) }
  });
  const B = tw[0], ft = B.combat ? G.t - B.combatT : 0, left = B.def.enrage - ft; if (B.combat && B.alive) txt(c, left < 60 && !B.enr ? '狂暴 ' + Math.max(0, Math.ceil(left)) + ' 秒' : (Math.floor(ft / 60) + ':' + ('0' + Math.floor(ft % 60)).slice(-2)), LW / 2 + w + 16, y + 13.5, '11px ' + FONTN, left < 60 ? '#ff8a70' : '#a89f8c', 'left', 2.5);
}
function drawMech2(c, G, t) {
  const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player, S = G.stage;
  if (S.tint) { c.fillStyle = S.tint === 'fire' ? 'rgba(255,96,30,.075)' : 'rgba(40,130,220,.1)'; c.fillRect(0, 0, LW, LH) }      // 这一关的色调：火巢偏红，水潭偏蓝
  const h = G.half; if (h) {      // 水火分界：要烧的那半边铺红，分界线上一排箭头指着安全的那边
    const nx = Math.cos(h.a), ny = Math.sin(h.a), L = 1500, pt = (al, d) => W2S(h.x - ny * al + nx * d, h.y + nx * al + ny * d), q = [pt(-L, 0), pt(L, 0), pt(L, L), pt(-L, L)], warm = h.warm > 0, B = G.bounds;
    c.save(); c.beginPath(); if (B.t === 'c') { const [X, Y] = W2S(0, 0); c.ellipse(X, Y, B.r * Z, B.r * Z * KY, 0, 0, TAU) } else { const a = W2S(-B.w / 2, -B.h / 2), b = W2S(B.w / 2, B.h / 2); c.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]) } c.clip();
    c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); c.fillStyle = warm ? 'rgba(255,70,30,' + (.13 + .1 * pu) + ')' : 'rgba(255,84,24,' + (.3 + .06 * pu) + ')'; c.fill();
    c.strokeStyle = warm ? 'rgba(255,200,110,.95)' : 'rgba(255,236,170,.98)'; c.lineWidth = warm ? 2.6 : 3.4; if (warm) c.setLineDash([12, 8]); c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.stroke(); c.setLineDash([]);
    for (let al = -560; al <= 560; al += 140) { const a0 = pt(al, -26 - pu * 10), a1 = pt(al - 13, -8 - pu * 10), a2 = pt(al + 13, -8 - pu * 10); c.fillStyle = 'rgba(150,236,150,.9)'; c.beginPath(); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.lineTo(a2[0], a2[1]); c.closePath(); c.fill() }
    c.restore();
    const d0 = W2S(h.x + nx * 150, h.y + ny * 150), s0 = W2S(h.x - nx * 150, h.y - ny * 150);
    txt(c, warm ? '要起火 ' + Math.ceil(h.warm) : '烧着 ' + Math.ceil(h.t), d0[0], d0[1], '700 17px ' + FONT, '#ffb090', 'center', 3.5); txt(c, '站这边', s0[0], s0[1], '700 15px ' + FONT, '#a8f0a8', 'center', 3.5);
    if (!warm) { LIGHTS.push({ x: d0[0], y: d0[1], r: 260 * Z, c: 'fire', a: .35 }); if (!FX.low) for (let i = 0; i < 2; i++) { const wx = CAM.x + (Math.random() - .5) * LW / Z, wy = CAM.y + (Math.random() - .5) * LH / (Z * KY); if ((wx - h.x) * nx + (wy - h.y) * ny > 0) part({ x: wx, y: wy, z: 2, vz: 60 + Math.random() * 50, life: .6, r: 5, c: 'fire' }) } }
  }
  for (const m of G.marks) {      // 火引：带火的人脚下一个火圈——圈里有队友就变红
    const u = G.byId[m.id]; if (!u || !u.alive) continue; const [X, Y] = W2S(u.x, u.y), r = m.r * Z, bad = G.party.some(p => p.alive && p !== u && len2(p.x - u.x, p.y - u.y) <= m.r), k = Math.max(0, m.t / m.dur);
    c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.fillStyle = bad ? 'rgba(255,60,30,' + (.2 + .1 * pu) + ')' : 'rgba(255,150,50,.13)'; c.fill(); c.strokeStyle = bad ? 'rgba(255,90,60,.98)' : 'rgba(255,190,90,.9)'; c.lineWidth = bad ? 3 : 2.2; c.setLineDash([9, 6]); c.lineDashOffset = -t * 30; c.stroke(); c.setLineDash([]);
    c.beginPath(); c.ellipse(X, Y, r * k, r * k * KY, 0, 0, TAU); c.strokeStyle = 'rgba(255,230,160,.8)'; c.lineWidth = 1.6; c.stroke(); LIGHTS.push({ x: X, y: Y - 30 * Z, r: 50 * Z, c: 'fire', a: .6 + .3 * pu });
  }
  for (const e of G.units) if (e.team === 1 && e.alive) {
    if (e.bc && e.bc.id === 'los') {      // 焚天：火从它身上往外铺；每根石柱背后一块绿色的安全区
      const [X, Y] = W2S(e.x, e.y), p = e.bc.t / e.bc.dur, R = (60 + p * 760) * Z;
      c.beginPath(); c.ellipse(X, Y, R, R * KY, 0, 0, TAU); c.fillStyle = 'rgba(255,84,24,' + (.07 + .1 * p) + ')'; c.fill(); c.strokeStyle = 'rgba(255,170,80,' + (.5 + .4 * pu) + ')'; c.lineWidth = 3; c.stroke(); LIGHTS.push({ x: X, y: Y - 40 * Z, r: (120 + p * 160) * Z, c: 'fire', a: .5 + .4 * p });
      for (const pl of G.pillars) { if (pl.t > 0) continue; const dx = pl.x - e.x, dy = pl.y - e.y, l = len2(dx, dy); if (l < e.r + pl.r + 24) continue; const ux = dx / l, uy = dy / l, tn = (pl.r + 8) / Math.sqrt(Math.max(1, l * l - (pl.r + 8) * (pl.r + 8))), w = D => D * tn, D1 = l + 8, D2 = l + 250;
        const q = [[D1, -1], [D2, -1], [D2, 1], [D1, 1]].map(([D, sd]) => W2S(e.x + ux * D - uy * w(D) * sd, e.y + uy * D + ux * w(D) * sd));
        c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); c.fillStyle = 'rgba(110,230,140,' + (.2 + .08 * pu) + ')'; c.fill(); c.strokeStyle = 'rgba(160,245,170,.9)'; c.lineWidth = 2; c.stroke();
        const m = W2S(pl.x + ux * (pl.r + 46), pl.y + uy * (pl.r + 46)); txt(c, '躲这里', m[0], m[1] + 4, '700 13px ' + FONT, '#c8ffd0', 'center', 3) }
    }
    if (e.veil) {      // 水幕：九婴脚下一圈——火婴要飘进这一圈再打爆
      const [X, Y] = W2S(e.x, e.y), r = (e.r + e.veil.a.r) * Z; c.beginPath(); c.ellipse(X, Y, r, r * KY, 0, 0, TAU); c.fillStyle = 'rgba(90,190,255,.07)'; c.fill(); c.strokeStyle = 'rgba(140,220,255,' + (.6 + .3 * pu) + ')'; c.lineWidth = 2.2; c.setLineDash([10, 7]); c.lineDashOffset = t * 24; c.stroke(); c.setLineDash([]);
      txt(c, '火婴进了这一圈再打爆', X, Y + r * KY + 14, '700 12px ' + FONT, '#bfeeff', 'center', 3);
    }
    if (e.def.orb) { const [X, Y] = W2S(e.x, e.y); LIGHTS.push({ x: X, y: Y - 14 * Z, r: (40 + 6 * pu) * Z, c: 'fire', a: .8 }); if (!FX.low && Math.random() < .3) part({ x: e.x + (Math.random() - .5) * 14, y: e.y, z: 8 + Math.random() * 16, vz: 44, life: .45, r: 3.5, c: 'fire' }) }      // 火婴：裹着一团火
    if (e.def.orb) { const f = G.byId[e.orbT]; if (f && f.alive) { const a = W2S(e.x, e.y), b = W2S(f.x, f.y); c.setLineDash([5, 6]); c.strokeStyle = f === P ? 'rgba(255,110,60,.95)' : 'rgba(255,170,90,.6)'; c.lineWidth = f === P ? 2.4 : 1.6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]) } }
  }
  const tw = G.twins; if (tw && tw[0].alive && tw[1].alive) { const a = W2S(tw[0].x, tw[0].y), b = W2S(tw[1].x, tw[1].y); c.setLineDash([3, 7]); c.strokeStyle = 'rgba(255,214,102,.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]) }      // 同命：一条线牵着
}
function drawMechTop2(c, G, t) {
  const Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player;
  const mark = (u, s, col, big) => { const [X, Y] = W2S(u.x, u.y), y = Y - (uz(u) + 86) * Z - pu * 3; c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, y + 13); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.closePath(); c.fill(); c.stroke(); txt(c, s, X, y - 5, '700 ' + (big ? 14 : 12) + 'px ' + FONT, col, 'center', 3) };
  for (const m of G.marks) { const u = G.byId[m.id]; if (u && u.alive) mark(u, u === P ? '你带着火 · 离开队友 ' + Math.ceil(m.t) : '带火 ' + Math.ceil(m.t), '#ff8a48', u === P) }
  const h = G.half; if (h && P.alive && (P.x - h.x) * Math.cos(h.a) + (P.y - h.y) * Math.sin(h.a) > 0) mark(P, h.warm > 0 ? '这半边要烧 · 过线' : '你在火里 · 过线！', '#ff5a48', 1);
  for (const e of G.units) if (e.team === 1 && e.alive) {
    const [X, Y] = W2S(e.x, e.y);
    if (e.bc && e.bc.id === 'los' && P.alive) { const ok = losSafe(G, e, P); mark(P, ok ? '躲好了' : '躲到石柱后面！', ok ? '#9fe08a' : '#ff5a48', !ok) }
    if (e.def.orb) { const f = G.byId[e.orbT], B = G.byId[e.sumBy], inR = B && B.alive && dist(e, B) - B.r <= e.orbA.r; if (f && f.alive) mark(f, f === P ? '火婴追你 · 贴着九婴站' : '被火婴追', '#ffb040', f === P); if (inR) txt(c, '打爆它！', X, Y - 62 * Z, '700 13px ' + FONT, '#ffd766', 'center', 3) }
    if (e.veil) { c.strokeStyle = 'rgba(120,200,255,' + (.6 + .3 * pu) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y - 34 * Z, (e.r + 50) * Z, (e.r + 62) * Z, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(90,180,255,.08)'; c.fill(); txt(c, '水幕 ×' + e.veil.n + ' · 打不动', X, Y - (e.r * 2 + 104) * Z, '700 13px ' + FONT, '#9fd8ff', 'center', 3) }
    if (e.def.twin && e.combat) {
      const top = Y - (e.r * 2 + 96) * Z;
      if (e.down > 0) txt(c, '垂死 ' + Math.ceil(e.down) + ' · 快打另一只', X, top, '700 13px ' + FONT, '#ffd766', 'center', 3);
      else if (e.guardK > 0) { c.strokeStyle = 'rgba(120,190,255,' + (.6 + .3 * pu) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y - 30 * Z, (e.r + 40) * Z, (e.r + 52) * Z, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(120,190,255,.07)'; c.fill(); txt(c, '护羽 · 打不动', X, top, '700 12px ' + FONT, '#9fd0ff', 'center', 3) }
      else { c.strokeStyle = 'rgba(255,214,102,' + (.55 + .4 * pu) + ')'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.ellipse(X, Y, (e.r + 28) * Z, (e.r + 28) * Z * KY, 0, 0, TAU); c.stroke(); c.setLineDash([]); txt(c, '打这只', X, top, '700 14px ' + FONT, '#ffd766', 'center', 3) }
    }
  }
}
/* 第二个副本的事件 → 屏幕中间的大字、声音、特效。认得的返回 true */
function mech2Events(G, e) {
  const P = G.player, nm = id => { const u = G.byId[id]; return u ? u.name.split(' · ').pop() : '' };
  switch (e.k) {
    case 'brand': { const me = e.ids.indexOf(P.id) >= 0; banner(me ? '你带着火——跑开，离队友远点！' : '有人带着火——别挨着他', me ? '#ff5a48' : '#ffb040', 3.2); sfx('warn', .9) } return true;
    case 'brandBoom': sfx('boom', .8); burst(e.x, e.y, 6, 22, 'fire', 220, 9, .6, 120); ring(e.x, e.y, 20, e.r, .35, '255,150,70', 6); FX.shake = Math.max(FX.shake, 3); if (e.n) banner(e.u === P.id ? '你身上的火炸到队友了' : '火炸到旁边的人了', '#ff5a48', 2.2); return true;
    case 'los': banner('焚天——躲到石柱后面！', '#ff5a48', 3.8); sfx('alarm', 1); return true;
    case 'losDone': { const u = G.byId[e.u]; sfx('boom', 1); FX.flash = .5; FX.flashC = '255,150,70'; FX.shake = 7; if (u) ring(u.x, u.y, 40, 760, .7, '255,150,70', 10); if (e.me) banner('没躲到石柱后面，挨了一下狠的', '#ff5a48', 2.4) } return true;
    case 'losHit': return true;
    case 'swap': banner(nm(e.g) + '披上护羽——转火打' + nm(e.o) + '！', '#ffd766', 2.8); sfx('warn', .7); return true;
    case 'twinDown': banner(nm(e.u) + '垂死——' + e.t + ' 秒内打倒' + nm(e.o) + '！', '#ffd766', 3.6); sfx('roar', .8); FX.shake = 5; return true;
    case 'twinUp': banner(nm(e.u) + '又站起来了——两只都回了血', '#ff5a48', 3.2); sfx('growl', .9); return true;
    case 'half': banner('半边场地要起火——站到箭头指的那边！', '#ff5a48', 3.4); sfx('alarm', .9); return true;
    case 'halfOn': sfx('fire', 1); FX.shake = Math.max(FX.shake, 4); return true;
    case 'halfHit': if (e.t === P.id) toast('你站在火里——过线！', 'half'); return true;
    case 'orbs': { const me = e.ids.indexOf(P.id) >= 0; banner(me ? '火婴追你——贴到九婴身边，在那儿打爆！' : '水幕起来了——火婴飘到九婴身边再打', me ? '#ffb040' : '#8fe2ff', 4); sfx('warn', .9) } return true;
    case 'orbBoom': sfx('boom', .7); burst(e.x, e.y, 8, 20, 'fire', 200, 8, .55, 110); ring(e.x, e.y, 16, e.r, .35, e.near ? '150,220,255' : '255,150,70', 6); if (e.hit) toast('火婴撞到人了', 'orb'); else if (!e.near) toast('火婴离九婴太远，水幕没炸到', 'orb'); return true;
    case 'veilHit': banner('水幕炸掉一层——还剩 ' + e.left + ' 层', '#8fe2ff', 2.4); sfx('ice', .9); return true;
    case 'veilBreak': banner('水幕炸穿了——全力打！', '#ffd766', 3.2); sfx('levelup', .6); FX.flash = .35; FX.flashC = '150,220,255'; return true;
    case 'veilEnd': if (e.left) banner('水幕没炸穿，白挨了这么久', '#ff5a48', 2.4); return true;
    case 'chain': sfx('alarm', 1); return true;
    case 'wailCast': banner(e.mine ? '九首连啼 ' + e.i + '/' + e.cnt + '——这一声归你打断！' : e.i === 1 ? '九首连啼——三声都要打断' : '九首连啼 ' + e.i + '/' + e.cnt + '——队友打断', e.mine ? '#ffd766' : '#d8cfe8', 2.2); if (e.i > 1) sfx('warn', .6); return true;
    case 'wail': { const u = G.byId[e.u]; banner('漏了一声——全队掉血，它更凶了', '#ff5a48', 2.2); sfx('shock', 1); FX.flash = .4; FX.flashC = '255,130,90'; FX.shake = 6; if (u) ring(u.x, u.y, 40, 640, .7, '255,150,110', 10) } return true;
    case 'chainEnd': if (!e.miss) toast('三声全断了，漂亮', 'chain'); return true;
  }
  return G.raid ? mech3Events(G, e) : e.k === 'dgRage' ? dgRageEv(G, e) : false;      /* 团本的事件；前四个五人本「吃了机制，首领更凶」（24_cost.js） */
}

/* —— 团本「幽都狱」的机制画面（首领的机制（三））：地上的圈和扇面在 drawMech3，头顶的记号和旋风在 drawMechTop3，大字在 mech3Events —— */
const TINT3 = { dusk: 'rgba(110,60,150,.08)', wind: 'rgba(70,150,140,.08)', void: 'rgba(24,14,44,.16)', blood: 'rgba(150,30,20,.09)' };
function ringAt(c, x, y, r, fill, stroke, lw, dash, off) { const [X, Y] = W2S(x, y), Z = VIEW.z; c.beginPath(); c.ellipse(X, Y, r * Z, r * Z * KY, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill() } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; if (dash) { c.setLineDash(dash); c.lineDashOffset = off || 0 } c.stroke(); c.setLineDash([]) } return [X, Y] }
function drawMech3(c, G, t) {
  const R = G.r3, S = G.stage, Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player; if (S.tint3 && TINT3[S.tint3]) { c.fillStyle = TINT3[S.tint3]; c.fillRect(0, 0, LW, LH) } if (!R) return;
  for (const e of G.units) if (e.team === 1 && e.alive && e.def.aura === 'plague' && Math.abs(e.x - CAM.x) < 900 && Math.abs(e.y - CAM.y) < 700) { const [X, Y] = W2S(e.x, e.y), g = c.createRadialGradient(X, Y, 0, X, Y, (e.r + 90) * Z); g.addColorStop(0, 'rgba(150,210,90,.22)'); g.addColorStop(1, 'rgba(150,210,90,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, (e.r + 90) * Z, (e.r + 90) * Z * KY, 0, 0, TAU); c.fill(); if (!FX.low && Math.random() < .25) part({ x: e.x + (Math.random() - .5) * 120, y: e.y + (Math.random() - .5) * 60, z: 4, vz: 22 + Math.random() * 20, life: 1.2, r: 5, c: 'green' }) }      /* 蜚身边一团疫雾 */
  const F = fightBox(G), clipRoom = () => { c.save(); c.beginPath(); if (F.r) { const [X, Y] = W2S(F.cx, F.cy); c.ellipse(X, Y, F.r * Z, F.r * Z * KY, 0, 0, TAU) } else { const a = W2S(F.cx - F.hw, F.cy - F.hh), b = W2S(F.cx + F.hw, F.cy + F.hh); c.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]) } c.clip() };
  if (G.big) drawSeal(c, G, t);      /* 大地图：首领场地封住的光墙 */
  drawYd(c, G, t);      /* 幽都狱第二步：泥潭、泥浆线、御火羽、泉眼……（46_raid2.js） */
  const D = R.dance; if (D) {      // 乱舞：三块红、一块绿，绿块边上一支箭头指着下一拍往哪转
    clipRoom(); const k = 1 - D.w / D.wd;
    for (let q = 0; q < 4; q++) { const a0 = q * PI / 2 - PI / 4, safe = q === D.q; c.beginPath(); const [X0, Y0] = W2S(D.x, D.y); c.moveTo(X0, Y0); for (let i = 0; i <= 6; i++) { const a = a0 + i * PI / 12, [X, Y] = W2S(D.x + dcos(a) * 1500, D.y + dsin(a) * 1500); c.lineTo(X, Y) } c.closePath();
      c.fillStyle = safe ? 'rgba(110,230,140,' + (.13 + .06 * pu) + ')' : 'rgba(255,70,30,' + (.08 + .22 * k + (k > .75 ? .08 * pu : 0)) + ')'; c.fill(); c.strokeStyle = safe ? 'rgba(160,245,170,.9)' : 'rgba(255,140,90,.55)'; c.lineWidth = safe ? 2.4 : 1.2; c.stroke() }
    c.restore();
    const sa = D.q * PI / 2, sp = W2S(D.x + dcos(sa) * 190, D.y + dsin(sa) * 190); txt(c, '站这块', sp[0], sp[1], '700 15px ' + FONT, '#b8ffc0', 'center', 3.5);
    if (D.beat < D.beats) { const na = sa + D.dir * PI / 2; c.strokeStyle = 'rgba(200,255,200,.75)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 10; i++) { const a = sa + (na - sa) * i / 10 * .8, [X, Y] = W2S(D.x + dcos(a) * 300, D.y + dsin(a) * 300); i ? c.lineTo(X, Y) : c.moveTo(X, Y) } c.stroke(); const ea = sa + (na - sa) * .8, [X1, Y1] = W2S(D.x + dcos(ea) * 300, D.y + dsin(ea) * 300); txt(c, '下一拍 →', X1, Y1 - 6, '600 11px ' + FONT, '#d8ffd8', 'center', 3) }
    const [CX0, CY0] = W2S(D.x, D.y); txt(c, '乱舞 ' + D.beat + '/' + D.beats + '  ' + Math.ceil(D.w), CX0, CY0 + 40, '700 13px ' + FONT, '#ffd0b0', 'center', 3);
  }
  const S3 = R.spread; if (S3) { const k = Math.max(0, S3.t / S3.dur);      // 凶顽：每个人脚下一个圈，挨着别人就变红
    for (const u of G.party) if (u.alive && !(u.swal > 0)) { const bad = G.party.some(v => v !== u && v.alive && !(v.swal > 0) && len2(v.x - u.x, v.y - u.y) <= S3.r); ringAt(c, u.x, u.y, S3.r, bad ? 'rgba(255,50,30,' + (.16 + .1 * pu) + ')' : 'rgba(255,150,60,.08)', bad ? 'rgba(255,90,60,.95)' : 'rgba(255,190,110,.75)', bad ? 2.6 : 1.6, [7, 5], -t * 24); ringAt(c, u.x, u.y, S3.r * k, null, 'rgba(255,230,170,.6)', 1.2) } }
  for (const m of R.splits) { const u = G.byId[m.id]; if (!u || !u.alive) continue;      // 噬义：被点的人身边一个金圈，写着圈里几个人
    const n = G.party.filter(p => p.alive && !(p.swal > 0) && len2(p.x - u.x, p.y - u.y) <= m.r).length, ok = n >= m.need, [X, Y] = ringAt(c, u.x, u.y, m.r, 'rgba(255,200,60,' + (.12 + .05 * pu) + ')', ok ? 'rgba(160,240,150,.95)' : 'rgba(255,214,102,.95)', 2.6, [10, 6], t * 20);
    ringAt(c, u.x, u.y, m.r * Math.max(.05, 1 - m.t / m.dur), 'rgba(255,214,102,.18)'); txt(c, n + '/' + m.need + ' 人', X, Y + 5, '700 14px ' + FONTN, ok ? '#b8ffb0' : '#ffd0a0', 'center', 3) }
  const Ga = R.gather; if (Ga) { const u = G.byId[Ga.id]; if (u && u.alive) {      // 坍缩：大金圈，箭头往里指
    const n = G.party.filter(p => p.alive && !(p.swal > 0) && len2(p.x - u.x, p.y - u.y) <= Ga.r).length, [X, Y] = ringAt(c, u.x, u.y, Ga.r, 'rgba(255,200,60,' + (.14 + .06 * pu) + ')', 'rgba(255,224,130,.98)', 3, [12, 6], t * 26);
    ringAt(c, u.x, u.y, Ga.r * Math.max(.05, 1 - Ga.t / Ga.dur), 'rgba(255,214,102,.2)');
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 + t * .4, r0 = Ga.r + 34 + 10 * pu, r1 = Ga.r + 10, [x0, y0] = W2S(u.x + dcos(a) * r0, u.y + dsin(a) * r0), [x1, y1] = W2S(u.x + dcos(a) * r1, u.y + dsin(a) * r1); c.strokeStyle = 'rgba(255,224,130,.9)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() }
    txt(c, n + ' 人', X, Y + 5, '700 15px ' + FONTN, n >= 7 ? '#b8ffb0' : '#ffd0a0', 'center', 3) } }
  for (const w of R.gales) {      // 风旋：起刮前地上一条虚线路线（带箭头），刮的时候脚下一圈影子
    if (w.warm > -.01) { const a = W2S(w.x, w.y), b = W2S(w.x + w.dx * 1500, w.y + w.dy * 1500), wd = w.r * 2 * Z; clipRoom(); c.strokeStyle = 'rgba(200,235,230,' + (.35 + .3 * pu) + ')'; c.lineWidth = wd; c.globalAlpha = .35; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.globalAlpha = 1; c.setLineDash([10, 8]); c.lineDashOffset = -t * 40; c.lineWidth = 2; c.strokeStyle = 'rgba(220,250,245,.9)'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]); c.restore() }
    ringAt(c, w.x, w.y, w.r, 'rgba(0,0,0,.28)', 'rgba(200,235,230,.7)', 1.6);
  }
  const I = R.inhale; if (I) { const e = G.byId[I.s]; if (e && e.alive) {      // 吞噬：嘴边一圈红，四周的风线往里收
    const on = e.bc && e.bc.t > I.a.warn; ringAt(c, e.x, e.y, e.r + I.a.r, 'rgba(255,40,20,' + (.14 + .08 * pu) + ')', 'rgba(255,90,60,.95)', 2.6);
    c.strokeStyle = 'rgba(230,220,200,' + (on ? .55 : .25) + ')'; c.lineWidth = 1.6; for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + .2, ph = (t * (on ? 1.4 : .5) + i * .37) % 1, r0 = 460 - ph * 330, r1 = r0 - 60, [x0, y0] = W2S(e.x + dcos(a) * r0, e.y + dsin(a) * r0), [x1, y1] = W2S(e.x + dcos(a) * r1, e.y + dsin(a) * r1); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke() } } }
  const B = G.boss; if (B && B.alive && B.fly && B.fly.land) { const L = B.fly.land, [X, Y] = W2S(L.x, L.y); txt(c, '它要落在这儿', X, Y + 5, '700 13px ' + FONT, '#ffd0b0', 'center', 3) }
}
function drawMechTop3(c, G, t) {
  const R = G.r3, Z = VIEW.z, pu = .5 + .5 * Math.sin(t * 9), P = G.player; if (!R) return;
  const mark = (u, s, col, big) => { const [X, Y] = W2S(u.x, u.y), y = Y - (uz(u) + 86) * Z - pu * 3; c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(X, y + 13); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.closePath(); c.fill(); c.stroke(); txt(c, s, X, y - 5, '700 ' + (big ? 14 : 12) + 'px ' + FONT, col, 'center', 3) };
  for (const w of R.gales) {      // 旋风：一摞转着的椭圆，墨线勾边
    const [X, Y] = W2S(w.x, w.y), ph = t * 9 + w.dx * 3; c.lineWidth = 1.3;
    for (let i = 0; i < 6; i++) { const h = i * 17 * Z, rw = (10 + i * 7) * Z, sx = Math.sin(ph + i * .9) * (3 + i * 1.6) * Z; c.beginPath(); c.ellipse(X + sx, Y - h - 6 * Z, rw, rw * .32, 0, 0, TAU); c.fillStyle = 'rgba(215,235,230,' + (w.warm > 0 ? .16 : .3) + ')'; c.fill(); c.strokeStyle = 'rgba(23,17,13,' + (w.warm > 0 ? .35 : .7) + ')'; c.stroke() }
    c.strokeStyle = 'rgba(240,250,248,.8)'; c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const a = ph * 1.3 + i * 2.1, h = (20 + i * 26) * Z; c.beginPath(); c.ellipse(X, Y - h, (16 + i * 12) * Z, (5 + i * 3) * Z, 0, a, a + 1.6); c.stroke() }
  }
  for (const u of G.tanks || []) { const b = hasBuff(u, 'gnaw'); if (b && u.alive && !(u.swal > 0)) { const [X, Y] = W2S(u.x, u.y); txt(c, '碎骨 ×' + b.n, X, Y + 18 * Z, '700 12px ' + FONT, b.n >= 3 ? '#ff7050' : '#f0b060', 'center', 3) } }
  if (R.tauntMe && P.alive) mark(P, '该你嘲讽了！', '#ffd766', 1);
  for (const m of R.splits) { const u = G.byId[m.id]; if (u && u.alive) mark(u, u === P ? '噬义 · 等人过来 ' + Math.ceil(m.t) : '噬义 ' + Math.ceil(m.t), '#ffd766', u === P) }
  if (R.gather) { const u = G.byId[R.gather.id]; if (u && u.alive) mark(u, u === P ? '坍缩 · 去首领背后 ' + Math.ceil(R.gather.t) : '坍缩 · 都过去 ' + Math.ceil(R.gather.t), '#ffd766', 1) }
  if (R.spread && P.alive && !(P.swal > 0)) { const bad = G.party.some(v => v !== P && v.alive && !(v.swal > 0) && len2(v.x - P.x, v.y - P.y) <= R.spread.r); mark(P, bad ? '凶顽 · 离开别人 ' + Math.ceil(R.spread.t) : '凶顽 · 站好了', bad ? '#ff5a48' : '#9fe08a', bad) }
  if (R.dance && P.alive && !(P.swal > 0) && !danceIn(R.dance, P.x, P.y)) mark(P, '站到绿色那块！', '#ff5a48', 1);
  if (R.inhale && P.alive) { const e = G.byId[R.inhale.s]; if (e && dist(e, P) - P.r <= e.r + R.inhale.a.r + 30) mark(P, '往外走！', '#ff5a48', 1) }
  const E = R.eat; if (E) { const u = G.byId[E.id], e = G.byId[E.s]; if (u && u.alive && e) {      // 噬心：首领嘴里一条紫链子拴着主坦，主坦身上一层紫泡
    const a = W2S(e.x, e.y), b = W2S(u.x, u.y); c.setLineDash([4, 5]); c.lineDashOffset = -t * 30; c.strokeStyle = 'rgba(190,120,240,.85)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(a[0], a[1] - 50 * Z); c.lineTo(b[0], b[1] - 30 * Z); c.stroke(); c.setLineDash([]);
    if (u.habs > 0) { c.strokeStyle = 'rgba(190,120,240,' + (.6 + .3 * pu) + ')'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(b[0], b[1] - 33 * Z, 23 * Z, 42 * Z, 0, 0, TAU); c.stroke(); c.fillStyle = 'rgba(176,96,224,.1)'; c.fill() }
    mark(u, u.habs > 0 ? '噬心 ' + Math.ceil(u.habs / u.habsMax * 100) + '%' : '噬心 奶穿了', u.habs > 0 ? '#d8a8ff' : '#9fe08a', u === P) } }
  const B = G.boss; if (B && B.alive) { const [X, Y] = W2S(B.x, B.y), top = Y - (B.r * 2 + 104) * Z;
    if (B.fly) txt(c, B.fly.land ? '落下来了！' : '腾空 · 先打小怪 ' + Math.max(0, Math.ceil(B.fly.t)), X, top, '700 14px ' + FONT, '#9fd8ff', 'center', 3);
    if (R.swal && R.swal.s === B.id) { const u = G.byId[R.swal.id]; if (u) txt(c, '肚子里：' + (u === P ? '你' : u.name) + ' ' + Math.ceil(R.swal.t), X, top, '700 14px ' + FONT, '#ffb090', 'center', 3) } }
  drawYdTop(c, G, t);      /* 幽都狱第二步（46_raid2.js） */
}
/* 团本的事件 → 大字、声音、特效。认得的返回 true */
function mech3Events(G, e) {
  const P = G.player, R = G.r3 || {}, nm = id => { const u = G.byId[id]; return u ? (u === P ? '你' : u.name) : '' }, heal = roleOf(P) === 'heal';
  switch (e.k) {
    case 'gnaw': sfx('growl', .5); return true;
    case 'gnawHit': { const u = G.byId[e.t]; sfx('smash', 1); FX.shake = Math.max(FX.shake, u === P ? 5 : 2.5); if (u) { burst(u.x, u.y, 20, 12, 'rgba(130,120,104,.75)', 120, 4.5, .45, 80); ftext(u.x, u.y, 96, '碎骨 ×' + e.n, e.n >= 3 ? '#ff7050' : '#f0b060', 14, { vx: 0 }) } } return true;
    case 'swapNeed': if (e.u === P.id) banner('碎骨 ' + e.n + ' 层——该你嘲讽了！', '#ffd766', 3); else if (e.from === P.id) banner('你身上 ' + e.n + ' 层碎骨——等副坦嘲讽接手', '#ffb040', 2.6); else toast('主坦 ' + e.n + ' 层碎骨，副坦接手', 'swap'); sfx('warn', .7); return true;
    case 'swapped': sfx('taunt', .8); if (e.o === P.id) banner('副坦接手了——你先站在旁边', '#9fe08a', 2.2); else if (e.u === P.id) toast('接住了，现在它打你', 'swap'); return true;
    case 'tauntMe': banner(e.why === 'swal' ? '它吞了主坦——快嘲讽！' : e.why === 'swap' ? '该你嘲讽了！' : '首领在打别人——嘲讽！', '#ffd766', 3); sfx('alarm', .8); return true;
    case 'taunt3': return true;
    case 'spread3': banner('凶顽——所有人散开，别挨着别人！', '#ff5a48', 3.4); sfx('alarm', 1); return true;
    case 'spreadBoom': sfx('boom', .9); FX.shake = Math.max(FX.shake, 5); for (const u of G.party) if (u.alive && !(u.swal > 0)) { burst(u.x, u.y, 6, 10, 'fire', 150, 6, .5, 80); ring(u.x, u.y, 10, R.spread ? R.spread.r : 75, .35, '255,150,70', 4) } if (e.bad) banner('有人挤在一起，炸到别人了', '#ff5a48', 2.2); return true;
    case 'quake3': banner(heal ? '震狱——马上要连着掉五下血，准备群疗！' : '震狱——全团要连着掉血，治疗顶住', '#ff8a70', 3.2); sfx('alarm', 1); return true;
    case 'quakeHit': { const u = G.byId[e.u]; sfx('quake', .9); FX.shake = Math.max(FX.shake, 4); if (u) { ring(u.x, u.y, 30, 620, .6, '200,150,90', 8); burst(u.x, u.y, 4, 14, 'rgba(130,120,104,.75)', 220, 5, .6, 100) } } return true;
    case 'split3': { const me = e.ids.indexOf(P.id) >= 0; banner(me ? '噬义点了你——站到首领侧面，等一半人过来分摊' : '噬义——分成两组，站进一个金圈（每圈要 4 个人）', '#ffd766', 3.4); sfx('warn', .9) } return true;
    case 'splitBoom': sfx('boom', .7); burst(e.x, e.y, 6, 18, 'gold', 180, 7, .55, 100); ring(e.x, e.y, 16, e.r, .35, '255,214,102', 6); if (e.n < e.need) banner('金圈里人不够，挨得很疼', '#ff5a48', 2.2); return true;
    case 'gale': banner('风旋——看地上的路线，躲开！', '#bfeee8', 3); sfx('warn', .8); return true;
    case 'galeHit': { const u = G.byId[e.t]; sfx('rush', u === P ? 1 : .4); if (u) burst(u.x, u.y, 20, 10, 'rgba(220,240,235,.8)', 160, 5, .45, 60); if (u === P) toast('被旋风刮到了', 'gale') } return true;
    case 'fly': banner('穷奇腾空了——先打小怪！', '#9fd8ff', 3.4); sfx('roar', 1); FX.shake = 6; return true;
    case 'feather': sfx('bow', .5); return true;
    case 'flyLand': banner('穷奇要落下来了——躲开红圈！', '#ff8a70', 2.6); sfx('growl', 1); return true;
    case 'flyEnd': { const u = G.byId[e.u]; sfx('smash', 1); FX.shake = 8; if (u) { ring(u.x, u.y, 20, 180, .5, '255,200,150', 8); burst(u.x, u.y, 4, 24, 'rgba(130,120,104,.75)', 240, 6, .6, 120) } banner(e.left ? '没杀完的小怪被它吃了——它更凶了' : '穷奇落地了——接着打', e.left ? '#ff5a48' : '#ffd766', 2.6) } return true;
    case 'eat': { const me = e.t === P.id, mine = heal && P.ai && P.ai.heal === 'tank'; banner(me ? '噬心——你身上的盾会吃掉治疗' : heal ? (mine ? '噬心——你管坦克：把它身上的紫盾奶穿！' : '噬心——你管全团，另一个治疗管坦克') : '噬心——全团跟着掉血', '#d8a8ff', 3.4); sfx('shock', .7) } return true;
    case 'habsOff': toast('噬心的盾奶穿了', 'habs'); sfx('holy', .6); return true;
    case 'eatEnd': if (e.left > 0) banner('噬心没奶穿——' + nm(e.t) + '挨了一下狠的', '#ff5a48', 2.4); return true;
    case 'songHit': { const u = G.byId[e.u]; if (u) ring(u.x, u.y, 30, 520, .5, '190,120,240', 5); sfx('shock', .3) } return true;
    case 'gather': { const me = e.t === P.id; banner(me ? '坍缩点了你——走到首领背后，全团都会过来' : '坍缩——全团挤进金圈一起分摊！', '#ffd766', 3.4); sfx('warn', .9) } return true;
    case 'gatherBoom': sfx('boom', 1); FX.shake = 6; burst(e.x, e.y, 6, 26, 'violet', 200, 8, .6, 110); ring(e.x, e.y, 16, e.r, .4, '200,150,255', 8); if (e.n < 7) banner('挤过去的人太少，挨得很疼', '#ff5a48', 2.2); return true;
    case 'dance': banner('乱舞——跟着绿色那块走，一共三拍！', '#b8ffc0', 3.2); sfx('alarm', .9); return true;
    case 'danceBeat': sfx('quake', .8); FX.shake = Math.max(FX.shake, 5); ring(e.x, e.y, 30, 700, .5, '255,140,90', 8); return true;
    case 'danceHit': if (e.t === P.id) toast('站错块了', 'dance'); return true;
    case 'inhale': banner('吞噬——它在往嘴里吸，往外走！', '#ff8a70', 3.2); sfx('roar', 1); return true;
    case 'inhaleHit': { const u = G.byId[e.t]; if (u) burst(u.x, u.y, 30, 8, 'red', 90, 4, .4, 40); if (e.t === P.id) toast('被咬了——往外走', 'inhale') } return true;
    case 'inhaleEnd': return true;
    case 'swallow': sfx('growl', 1); return true;
    case 'swallowed': { const u = G.byId[e.t]; sfx('smash', 1); FX.shake = 6; if (u) burst(u.x, u.y, 30, 14, 'red', 120, 5, .5, 60); if (e.t === P.id) banner('你被吞进肚子了——撑住 7 秒', '#ff5a48', 3); else if (e.by !== P.id) banner('它吞了' + nm(e.t) + '——副坦接手', '#ffb040', 2.6); else if (G.auto && !G.manual) banner('它吞了主坦——你来接手（自动）', '#ffd766', 2.4) } return true;
    case 'spit': { const u = G.byId[e.t]; sfx('rush', .8); if (u) burst(u.x, u.y, 20, 16, 'rgba(130,120,104,.75)', 160, 5, .5, 80); if (e.t === P.id) toast('被吐出来了', 'spit') } return true;
    case 'region': banner(G.dg.n + ' · ' + e.n, '#f0e6d0', 2.4); sfx('open', .6); return true;
    case 'seal': banner('首领开打了——3 秒内进场，场地要封住！', '#ffd766', 2.6); sfx('alarm', .8); return true;
    case 'sealClose': sfx('shield', 1); FX.shake = Math.max(FX.shake, 3); return true;
    case 'unseal': return true;
    case 'gateOpen': { const r = G.map.regions[e.r]; banner(r ? '门开了——往「' + r.n + '」走' : '幽都狱打通了', '#9fe08a', 3.2); sfx('levelup', .6) } return true;
    case 'revive': { const u = G.byId[e.u]; if (u) { burst(u.x, u.y, 20, 10, 'gold', 70, 4, .6, 60); if (u === P) toast('被队友扶起来了', 'revive') } } return true;
    case 'respawn3': banner('在「' + e.n + '」的复活点站起来了——再来', '#f0e6d0', 3); sfx('quest', .6); return true;
    case 'plague': { const me = e.ids.indexOf(P.id) >= 0; banner(me ? '你染了疫潮——等治疗驱散，驱散完脚下冒疫云，快走开' : P.cls === 'priest' ? '疫潮——用净化驱散（被驱散的人脚下会冒疫云）' : '疫潮——治疗会驱散，被驱散的人快走开', '#a8e08a', 3.2); sfx('poison', .9) } return true;
    case 'plagueBurst': { const u = G.byId[e.t]; sfx('poison', .7); burst(e.x, e.y, 10, 16, 'green', 120, 6, .6, 60); if (u === P) toast('驱散了——脚下冒疫云，快走开！', 'plague') } return true;
    case 'plagueSpread': banner('疫潮没驱散，传给旁边的人了', '#ff5a48', 2.4); return true;
    case 'hunger': banner('饕餮饿疯了——全团越来越疼，快打死它！', '#ff5a48', 3.6); sfx('roar', 1); FX.shake = 6; return true;
    case 'hungerHit': FX.flash = Math.max(FX.flash, .12); FX.flashC = '200,30,20'; return true;
  }
  return ydEvents(G, e);      /* 幽都狱第二步（46_raid2.js） */
}


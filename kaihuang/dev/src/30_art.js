/* ================= 画：人、首领、小怪 =================
   全部用代码画，没有图片。画风：暗色、低饱和、正常人体比例；光从左上来。
   人是一副三维骨架：按朝向转过去再投到画面上，所以任何方向都是同一套画法，左右手拿的东西不会镜像。 */
const INK = 'rgba(8,7,6,.82)';
function hx(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255] }
function mul(h, k) { const [r, g, b] = hx(h); return 'rgb(' + Math.min(255, r * k | 0) + ',' + Math.min(255, g * k | 0) + ',' + Math.min(255, b * k | 0) + ')' }
function pal(h, dk, lk) { return { b: h, d: mul(h, dk || .58), l: mul(h, lk || 1.38) } }
const LIGHTS = [];      // 这一帧要叠上去的光：{x,y,r,c,a}
function limb(c, x1, y1, x2, y2, w1, w2, col, hi) {
  const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a), co = Math.cos(a);
  c.beginPath(); c.moveTo(x1 - s * w1, y1 + co * w1); c.lineTo(x2 - s * w2, y2 + co * w2); c.arc(x2, y2, w2, a + PI / 2, a - PI / 2, true); c.lineTo(x1 + s * w1, y1 - co * w1); c.arc(x1, y1, w1, a - PI / 2, a + PI / 2, true); c.closePath();
  c.fillStyle = col; c.fill(); c.stroke();
  if (hi) { const lw = c.lineWidth, ss = c.strokeStyle; c.strokeStyle = hi; c.lineWidth = Math.max(.5, (w1 + w2) * .3); c.beginPath(); c.moveTo(x1 - w1 * .32, y1 - w1 * .32); c.lineTo(x2 - w2 * .32, y2 - w2 * .32); c.stroke(); c.lineWidth = lw; c.strokeStyle = ss }
}
function seg(c, p, q, w, col) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke() }
/* —— 六个职业、几种敌人的长相 —— */
const SKIN = pal('#b08a70', .62, 1.2), STEEL = pal('#6f7882', .55, 1.5), WOOD = pal('#4a3828', .6, 1.4), BRASS = pal('#a68639', .6, 1.35);
const BONE = pal('#d8d0b8', .6, 1.15), FUR = pal('#6a5238', .58, 1.35);
/* 六个职业一眼要分得开：
   战士——深色重甲、带角的盔、带刺的肩甲、大盾；圣骑士——不戴盔、金发箍、象牙白的甲、白披风、战锤和圆盾；
   猎人——插翎毛的帽子、皮毛披肩、绿斗篷、长弓；刺客——兜帽蒙面、红围巾拖在身后、压低身子、双匕；
   牧师——白兜帽、金色圣带、太阳杖；法师——宽檐尖帽、深蓝长袍、水晶杖。 */
const LOOK = {
  warrior: { s: 1.04, sh: 8.9, ch: 5.7, wa: 6.6, hip: 6, seed: 1, body: pal('#565d68', .55, 1.5), arm: pal('#4d545e', .55, 1.5), fore: pal('#5e6670', .55, 1.5), leg: pal('#3e434c', .6, 1.4), boot: pal('#2b2e34'), belt: '#241c16', tab: pal('#6e2a22', .6, 1.3),
    cape: pal('#5a211b', .55, 1.3), capeLen: 17, helm: 1, horns: 1, shell: pal('#606873', .55, 1.5), faceCol: SKIN.b, crest: pal('#8e2f25', .6, 1.3), pauldron: 1, pauK: 1.3, spike: 1, rh: 'sword', lh: 'shield', shieldK: 1.3, shield: pal('#2f3b4c', .6, 1.4), glove: '#4a515a', fac: 1 },
  paladin: { s: 1.03, sh: 8.4, ch: 5.4, wa: 6.2, hip: 5.8, seed: 6, body: pal('#b8b2a0', .6, 1.2), arm: pal('#aaa493', .6, 1.2), fore: pal('#c0baa6', .6, 1.2), leg: pal('#7c7868', .6, 1.3), boot: pal('#4a463a'), belt: '#a68639', tab: pal('#d2ccb8', .64, 1.12),
    cape: pal('#c8c1ac', .62, 1.12), capeLen: 7, bare: 1, hair: '#b8904a', circlet: 1, shell: pal('#b8904a', .6, 1.25), faceCol: SKIN.b, pauldron: 1, pauK: 1.2, pauCol: BRASS, rh: 'hammer', lh: 'shield', shieldRound: 1, shield: pal('#b89a4a', .62, 1.3), glove: '#8a8474', fac: 2 },
  hunter: { s: 1, sh: 7.4, ch: 4.8, wa: 5.6, hip: 5.4, seed: 4, body: pal('#6a5a3c', .58, 1.38), arm: pal('#5c4e34', .58, 1.38), fore: pal('#3d3626', .6, 1.4), leg: pal('#4a4430', .6, 1.35), boot: pal('#2c261c'), belt: '#231c14', strap: '#2a2218',
    cape: pal('#3a5230', .55, 1.35), capeLen: 15, hat: 'cap', hatCol: pal('#40602e', .58, 1.35), feather: '#d8482e', mantle: FUR, bare: 1, hair: '#4a3626', shell: pal('#4a3626', .6, 1.3), faceCol: SKIN.b, lh: 'bow', quiver: 1, glove: '#3d3626' },
  rogue: { s: .98, sh: 7, ch: 4.4, wa: 5.1, hip: 5.1, seed: 5, crouch: .8, body: pal('#2b2930', .55, 1.6), arm: pal('#252329', .55, 1.6), fore: pal('#38353e', .55, 1.5), leg: pal('#222026', .6, 1.5), boot: pal('#17161a'), belt: '#8a2a30', strap: '#6a2228',
    scarf: pal('#b0303a', .6, 1.25), cowl: 1, hood: pal('#26242a', .6, 1.6), shell: pal('#26242a', .6, 1.6), faceCol: SKIN.b, hoodShade: 1, mask: '#17161a', rh: 'dagger', lh: 'dagger', daggerK: 1.35, glove: '#252329' },
  priest: { s: .98, sh: 6.9, ch: 4.6, wa: 5.4, hip: 5.5, seed: 2, body: pal('#d0c9b6', .64, 1.12), arm: pal('#c6bfac', .64, 1.12), fore: pal('#d0c9b6', .64, 1.12), leg: pal('#5a5648'), boot: pal('#4a4436'), belt: '#b89a44', robe: 1, cloth: pal('#c6bfac', .64, 1.12), trim: '#c8a64a', stole: '#c8a240',
    cowl: 1, hood: pal('#dcd6c4', .64, 1.1), shell: pal('#dcd6c4', .64, 1.1), faceCol: SKIN.b, hoodShade: 1, rh: 'staff', staffHead: 'sun', glove: SKIN.b },
  mage: { s: 1, sh: 6.9, ch: 4.5, wa: 5.3, hip: 5.4, seed: 3, body: pal('#2c3470', .55, 1.5), arm: pal('#283064', .55, 1.5), fore: pal('#2c3470', .55, 1.5), leg: pal('#1e2244'), boot: pal('#1a1a24'), belt: '#8a7440', robe: 1, cloth: pal('#283064', .55, 1.5), trim: '#8f9ce8',
    mantle: pal('#3d4688', .6, 1.4), hat: 'wizard', hatCol: pal('#28306a', .58, 1.5), bare: 1, hair: '#8a857c', shell: pal('#8a857c', .6, 1.25), faceCol: SKIN.b, rh: 'staff', staffHead: 'gem', glove: SKIN.b },
};
/* 选种族时用的素衣：不戴帽子不戴盔，脸看得清 */
LOOK.plain = { s: 1, sh: 7.4, ch: 4.8, wa: 5.6, hip: 5.4, seed: 9, body: pal('#6a6050', .58, 1.3), arm: pal('#625848', .58, 1.3), fore: pal('#625848', .58, 1.3), leg: pal('#3e3a30', .6, 1.35), boot: pal('#2c261c'), belt: '#2a211a', strap: '#3a2c1e', bare: 1, hair: '#5a4030', shell: pal('#5a4030', .6, 1.25), faceCol: SKIN.b, glove: SKIN.b };
const PALE = pal('#9a908a', .62, 1.2), CYE = '#8fe2ff', PLAIN = { scarf: null, crouch: 0, hat: null, horns: 0, stole: null, circlet: 0, spike: 0, pauK: 1, shieldK: 1, shieldRound: 0, daggerK: 1, bare: 0, hair: null, feather: null };
LOOK.robber = Object.assign({}, LOOK.rogue, PLAIN, { seed: 11, sh: 7.5, body: pal('#4a3d2c', .58, 1.4), arm: pal('#43372a', .58, 1.4), fore: pal('#5a4a36', .58, 1.4), leg: pal('#3a3226', .6, 1.4), boot: pal('#241c14'), belt: '#2a1d12', strap: '#2a1d12', cape: null, hood: pal('#4f4030', .58, 1.4), shell: pal('#4f4030', .58, 1.4), mask: '#3a2c20', rh: 'club', lh: null, glove: '#5a4a36' });
LOOK.xbow = Object.assign({}, LOOK.hunter, PLAIN, { seed: 12, body: pal('#473c2e', .58, 1.4), arm: pal('#3f3528', .58, 1.4), fore: pal('#2f281e', .6, 1.4), leg: pal('#383026', .6, 1.4), cape: null, mantle: null, cowl: 1, hoodShade: 1, hood: pal('#3d3428', .58, 1.4), shell: pal('#3d3428', .58, 1.4), mask: '#3a2c20' });
LOOK.zealot = { s: 1, sh: 7.7, ch: 4.9, wa: 5.6, hip: 5.4, seed: 13, body: pal('#3b3350', .55, 1.5), arm: PALE, fore: pal('#2c2740', .55, 1.5), leg: pal('#2a2638', .6, 1.45), boot: pal('#1c1a22'), belt: '#6a8fb0', tab: pal('#2f2a48', .6, 1.4), shell: PALE, faceCol: PALE.b, skin: PALE, eyes: CYE, rh: 'sword', glove: '#2c2740' };
LOOK.acolyte = Object.assign({}, LOOK.mage, PLAIN, { seed: 14, body: pal('#3a2f52', .55, 1.5), arm: pal('#342a4a', .55, 1.5), fore: pal('#3a2f52', .55, 1.5), cloth: pal('#342a4a', .55, 1.5), trim: '#6fc4e8', mantle: null, cowl: 1, hood: pal('#2c2440', .58, 1.5), shell: pal('#2c2440', .58, 1.5), hoodShade: 1, eyes: CYE, skin: PALE, faceCol: PALE.b, glove: PALE.b });
LOOK.hpriest = Object.assign({}, LOOK.priest, PLAIN, { seed: 15, s: 1.04, body: pal('#6a6480', .58, 1.3), arm: pal('#625c78', .58, 1.3), fore: pal('#6a6480', .58, 1.3), cloth: pal('#625c78', .58, 1.3), trim: CYE, stole: CYE, hood: pal('#746e8c', .58, 1.3), shell: pal('#746e8c', .58, 1.3), mantle: pal('#4a4468', .6, 1.4), eyes: CYE, skin: PALE, faceCol: PALE.b, glove: PALE.b, staffHead: 'gem' });
LOOK.hook = Object.assign({}, LOOK.robber, { seed: 16, sh: 8.6, ch: 5.5, wa: 6.4, lw: 1.2, body: pal('#5a3028', .58, 1.35), arm: SKIN, fore: pal('#3d3224', .58, 1.4), cowl: 0, hood: null, shell: SKIN, hoodShade: 0, mask: null, beard: '#2a2018', rh: 'hook', strap: '#1e1610' });
LOOK.badger = { s: 1, sh: 9.2, ch: 6.5, wa: 7.8, hip: 6.8, lw: 1.3, seed: 17, body: pal('#5a4a34', .58, 1.35), arm: SKIN, fore: pal('#3d3224', .58, 1.4), leg: pal('#3a3226', .6, 1.4), boot: pal('#241c14'), belt: '#1e1610', strap: '#2a1d12', tab: pal('#4a3a26', .6, 1.3), shell: SKIN, faceCol: SKIN.b, beard: '#8a8478', rh: 'shovel', glove: '#3d3224', lantern: 1 };
const LONG = { sword: 1, mace: 1, club: 1, shovel: 1, hook: 1, hammer: 1 };
/* 种族也要一眼分得开：
   矮人——矮、宽、一把垂到胸口的大胡子；亡灵——骷髅脸、细胳膊细腿、佝偻；兽人——绿皮、大獠牙、粗壮、光着小臂；
   精灵——高瘦、长耳朵、一头长发；半巨人——比人高出一大截、灰皮、脸上一道蓝纹、光着小臂。
   阵营：战士和圣骑士的披风、战袍、盔缨换颜色（封星蓝，逐星红）。 */
const RACE_LOOK = {
  human: { skin: '#b08a70' },
  dwarf: { skin: '#b98a68', s: .76, w: 1.32, lw: 1.32, hs: 1.26, beard: '#a0522a', beardLen: 2, hair: '#a0522a' },
  undead: { skin: '#cfc8b2', s: .97, w: .88, lw: .7, eyes: '#9fecff', skull: 1, hunch: 1, bareArm: 1, hair: 0 },
  orc: { skin: '#6f8a4e', s: 1.1, w: 1.24, lw: 1.24, hs: 1.04, tusk: 1.7, hunch: .5, bareArm: 1, hair: '#1e1a16' },
  elf: { skin: '#d2b094', s: 1.09, w: .88, lw: .84, hs: .94, ears: 1, hairLong: '#dcd6c2', hair: '#dcd6c2' },
  giant: { skin: '#8f8478', s: 1.3, w: 1.2, lw: 1.26, hs: .8, paint: '#3f78a8', bareArm: 1, hair: '#2a2622' },
};
const LOOKC = {};
function mkLook(cls, race, fac) {
  const key = cls + '|' + race + '|' + fac; if (LOOKC[key]) return LOOKC[key];
  const B = LOOK[cls], R = RACE_LOOK[race] || RACE_LOOK.human, sk = pal(R.skin, .62, 1.2), w = R.w || 1;
  const L = Object.assign({}, B, { s: B.s * (R.s || 1), sh: B.sh * w, ch: B.ch * w, wa: B.wa * w, hip: B.hip * w, lw: (B.lw || 1) * (R.lw || 1), hs: R.hs || 1, skin: sk, ears: R.ears, tusk: R.tusk, eyes: R.eyes || B.eyes, beard: R.beard || B.beard, beardLen: R.beardLen || 1, skull: R.skull, hunch: R.hunch || 0, paint: R.paint, hairLong: R.hairLong ? pal(R.hairLong, .62, 1.12) : null });
  if (B.faceCol === SKIN.b) L.faceCol = sk.b; if (B.glove === SKIN.b) L.glove = sk.b; if (B.arm === SKIN) L.arm = sk; if (B.shell === SKIN) L.shell = sk;
  if (R.bareArm) { L.fore = sk; L.glove = sk.b }      // 光着小臂：隔着兜帽也认得出是谁
  if (B.bare) L.shell = R.hair === 0 ? sk : pal(R.hair || B.hair, .6, 1.25);      // 不戴盔不戴兜帽的，头发按种族
  if (B.fac) { const col = fac === 'seal' ? '#2b4470' : '#74281f'; if (B.fac === 1) { L.cape = pal(fac === 'seal' ? '#22365a' : '#5a211b', .55, 1.3); L.tab = pal(col, .6, 1.3); L.crest = pal(fac === 'seal' ? '#3f65a8' : '#8e2f25', .6, 1.3); L.shield = pal(fac === 'seal' ? '#2f3b4c' : '#4c2f2a', .6, 1.4) } else L.trimCol = fac === 'seal' ? '#3f65a8' : '#a8382a' }
  return LOOKC[key] = L;
}
function drawHuman(c, x, y, L, o) {
  const S = L.s * (o.s || 1), a = o.a, ca = Math.cos(a), sa = Math.sin(a), mv = o.mv || 0, ph = o.walk || 0, t = o.t || 0, act = o.act, at = o.at === undefined ? 9 : o.at;
  const absS = Math.abs(sa), absC = Math.abs(ca), Wm = L.lw || 1, SKc = L.skin || SKIN, cr = L.crouch || 0;
  const bob = (Math.cos(ph * 2) - 1) * .55 * mv + Math.sin(t * 1.7 + L.seed) * .28 * (1 - mv) - cr * 3;
  let lean = mv * 1.5 - (o.hit || 0) * 7 + cr * 2.6 + (L.hunch || 0) * 2.4, lunge = 0, swordA = .22, bowDraw = 0, trail = 0;
  const P = (f, r, u) => [x + (f * ca - r * sa) * S, y + ((f * sa + r * ca) * KY - u) * S, f * sa + r * ca];
  const swR = Math.sin(ph) * mv, armR = { th: .12 - swR * .55, el: .4 + mv * .35, ab: .14 }, armL = { th: .12 + swR * .55, el: .4 + mv * .35, ab: .14 };
  if (LONG[L.rh]) { armR.th = .4 - swR * .2; armR.el = .95 }
  if (L.rh === 'staff') { armR.th = .5 - swR * .12; armR.el = 1; armR.ab = .2 }
  if (L.rh === 'dagger') { armR.th = .1 - swR * .5; armR.el = .55 }
  if (L.lh === 'shield') { armL.th = .7; armL.el = 1.2; armL.ab = .3 }
  if (L.lh === 'dagger') { armL.th = .1 + swR * .5; armL.el = .55 }
  if (L.lh === 'bow') { armL.th = .35 + swR * .2; armL.el = .55 }
  if (act === 'atk' && at < .42) {
    const p = at / .42, e = p < .35 ? p / .35 : 1, k = p < .35 ? 0 : (p - .35) / .65, q = 1 - (1 - k) * (1 - k);
    armR.th = p < .35 ? lerp(.4, 2.7, e) : lerp(2.7, .75, q); armR.el = p < .35 ? lerp(.95, .5, e) : lerp(.5, .25, q); swordA = p < .35 ? lerp(.22, -.9, e) : lerp(-.9, 2, q); lunge = Math.sin(p * PI) * 2.5; trail = p > .35 && p < .9 ? q : 0;
    if (L.lh === 'dagger') { armL.th = lerp(1.7, .5, p); armL.el = .4 }
  } else if (act === 'bash' && at < .35) { const e = Math.sin(at / .35 * PI); armL.th = .7 + e * .8; armL.el = 1.2 - e * .9; lunge = e * 4 }
  else if ((act === 'cleave' || act === 'spin') && LONG[L.rh]) { const W = o.wind || 1.3; if (at < W) { const e = Math.min(1, at / W * 1.6); armR.th = lerp(.4, 2.8, e); armR.el = lerp(.95, .45, e); swordA = lerp(.22, -1, e); lean -= e } else if (at < W + .35) { const q = (at - W) / .35; armR.th = lerp(2.8, .7, q); armR.el = lerp(.45, .25, q); swordA = lerp(-1, 2, q); lunge = Math.sin(q * PI) * 3; trail = 1 - q } }
  else if (act === 'raise' && at < .7) { const e = Math.sin(at / .7 * PI); armL.th = lerp(armL.th, 2.6, e); armL.el = .2 }
  else if (act === 'stag' && at < 1.2) { const e = Math.sin(at / 1.2 * PI); lean -= e * 5; armL.th = .3 + e }
  else if (act === 'cast') { const w = Math.sin(t * 10) * .06; armL.th = 1.45 + w; armL.el = .35; armL.ab = .25; if (L.rh === 'staff') { armR.th = .95; armR.el = .8 } else { armR.th = 1.3 - w; armR.el = .45 } }
  else if (act === 'skill' && at < .4) { const e = Math.sin(at / .4 * PI); armL.th = lerp(armL.th, 1.6, e); armL.el = lerp(armL.el, .2, e); if (L.rh === 'staff') { armR.th = lerp(armR.th, 1.5, e); armR.el = lerp(armR.el, .5, e) } }
  else if (act === 'shoot' && at < .5) {
    const p = at / .5;
    if (L.lh === 'bow') { armL.th = 1.5; armL.el = .05; armL.ab = .1; armR.th = 1.3; armR.el = p < .55 ? lerp(1.2, 2.3, p / .55) : lerp(2.3, 1, (p - .55) / .45); bowDraw = p < .55 ? p / .55 : 0 }
    else { const e = Math.sin(p * PI); armL.th = lerp(armL.th, 1.55, e); armL.el = lerp(armL.el, .15, e) }
  }
  const hipU = 32 + bob * .6, shU = 52.5 + bob, fS = lean * .6 + lunge, fH = lunge * .5;
  const leg = s => {
    const p = ph + (s > 0 ? 0 : PI), sw = Math.sin(p) * .6 * mv, lift = Math.max(0, Math.cos(p)) * mv, th = sw + lift * .2 + cr * .32, kn = .1 + lift * .95 + cr * .75;
    const kf = fH + Math.sin(th) * 15, ku = hipU - Math.cos(th) * 15, sh = th - kn, af = kf + Math.sin(sh) * 14.5, au = Math.max(1.8, ku - Math.cos(sh) * 14.5);
    return { h: P(fH, s * 3.3, hipU), k: P(kf, s * 3.5, ku), a: P(af, s * 3.6, au), t: P(af + 4.4, s * 3.6, Math.max(.9, au - 1.2)) };
  };
  const arm = (s, A) => {
    const c1 = Math.cos(A.ab), ef = fS + Math.sin(A.th) * 10.5 * c1, er = s * (L.sh + Math.sin(A.ab) * 10.5), eu = shU - 1 - Math.cos(A.th) * 10.5 * c1, th2 = A.th + A.el;
    const hf = ef + Math.sin(th2) * 9.5, hr = er - s * Math.min(1.6, A.el) * 2.2, hu = eu - Math.cos(th2) * 9.5;
    return { s: P(fS, s * L.sh, shU - 1), e: P(ef, er, eu), h: P(hf, hr, hu), hf, hr, hu, th2 };
  };
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .9 * S;
  const LR = leg(1), LL = leg(-1), AR = arm(1, armR), AL = arm(-1, armL);
  const widen = (p, q, m) => { if (Math.abs(p[0] - q[0]) < m * 2) { const mid = (p[0] + q[0]) / 2, sg = p[0] <= q[0] ? 1 : -1; p[0] = mid - m * sg; q[0] = mid + m * sg } };
  const drawCape = () => {
    const bf = -L.ch * .7, sw = Math.sin(t * 1.6 + L.seed) * .9 + Math.sin(ph * 2) * 1.2 * mv, ub = L.capeLen;
    let tl = P(fS + bf, -L.sh * .92, shU), tr = P(fS + bf, L.sh * .92, shU), bl = P(bf - 2.5 - mv * 5 + sw, -L.sh * 1.2, ub), br = P(bf - 2.5 - mv * 5 + sw, L.sh * 1.2, ub);
    if (tl[0] > tr[0]) { let q = tl; tl = tr; tr = q; q = bl; bl = br; br = q }
    widen(tl, tr, 2.4 * S); widen(bl, br, 3.6 * S);
    c.beginPath(); c.moveTo(tl[0], tl[1]); c.lineTo(tr[0], tr[1]); c.lineTo(br[0], br[1]); c.quadraticCurveTo((bl[0] + br[0]) / 2, (bl[1] + br[1]) / 2 + 2.6 * S, bl[0], bl[1]); c.closePath(); c.fillStyle = L.cape.b; c.fill(); c.stroke();
    c.strokeStyle = L.cape.d; c.lineWidth = .9 * S; for (const k of [.3, .62]) { c.beginPath(); c.moveTo(lerp(tl[0], tr[0], k), lerp(tl[1], tr[1], k) + 2 * S); c.lineTo(lerp(bl[0], br[0], k + .04), lerp(bl[1], br[1], k)); c.stroke() }
    c.strokeStyle = L.cape.l; c.lineWidth = .7 * S; c.beginPath(); c.moveTo(tl[0] + .6 * S, tl[1] + 1.5 * S); c.lineTo(bl[0] + .8 * S, bl[1] - 1.5 * S); c.stroke();
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawQuiver = () => {
    const q = P(fS - L.ch - .6, 2.4, 44 + bob), q2 = P(fS - L.ch - 1.6, 3.4, 55 + bob);
    seg(c, q, q2, 3.4 * S, INK); seg(c, q, q2, 2.4 * S, '#4b3a26'); c.lineWidth = .7 * S;
    for (let i = -1; i <= 1; i++) { seg(c, [q2[0] + i * .9 * S, q2[1]], [q2[0] + i * 1.3 * S - .5 * S, q2[1] - 3.6 * S], .8 * S, '#b9b2a0') }
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawLeg = g => { limb(c, g.h[0], g.h[1], g.k[0], g.k[1], 4.1 * S * Wm, 3.4 * S * Wm, L.leg.b, L.leg.l); limb(c, g.k[0], g.k[1], g.a[0], g.a[1], 3.2 * S * Wm, 2.5 * S * Wm, L.leg.b, L.leg.l); limb(c, g.a[0], g.a[1], g.t[0], g.t[1], 2.4 * S * Wm, 1.9 * S * Wm, L.boot.b) };
  const drawSkirt = () => {
    const top = P(fH, 0, 39 + bob * .6), bot = P(fH - mv * 2.2, 0, 2.6), wT = (absS * L.wa + absC * L.ch * .9 + .7) * S, wB = (absS * 7.4 + absC * 5.6 + mv * .8) * S, sw = Math.sin(ph * 2) * .8 * mv * S;
    c.beginPath(); c.moveTo(top[0] - wT, top[1]); c.lineTo(top[0] + wT, top[1]); c.lineTo(bot[0] + wB + sw, bot[1]); c.quadraticCurveTo(bot[0], bot[1] + 2.4 * S, bot[0] - wB + sw, bot[1]); c.closePath(); c.fillStyle = L.cloth.b; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(top[0] + wT * .2, top[1]); c.lineTo(top[0] + wT, top[1]); c.lineTo(bot[0] + wB + sw, bot[1]); c.lineTo(bot[0] + wB * .3 + sw, bot[1] + 1.2 * S); c.closePath(); c.fillStyle = 'rgba(0,0,0,.26)'; c.fill();
    c.strokeStyle = L.cloth.d; c.lineWidth = .8 * S; for (const k of [-.45, .1, .55]) { c.beginPath(); c.moveTo(top[0] + wT * k * .7, top[1] + 3 * S); c.lineTo(bot[0] + wB * k + sw, bot[1] - .5 * S); c.stroke() }
    c.strokeStyle = L.cloth.l; c.lineWidth = .7 * S; c.beginPath(); c.moveTo(top[0] - wT + .7 * S, top[1] + 1.5 * S); c.lineTo(bot[0] - wB + sw + 1 * S, bot[1] - 1.5 * S); c.stroke();
    if (L.stole && sa > -.35) { const fx2 = ca * L.ch * .6 * S; c.strokeStyle = L.stole; c.lineWidth = 2.3 * S; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(top[0] + fx2 + k * wT * .42, top[1] + 1 * S); c.lineTo(lerp(top[0], bot[0], .62) + fx2 + k * lerp(wT, wB, .62) * .4 + sw * .6, lerp(top[1], bot[1], .62)); c.stroke() } }
    if (L.trim) { c.strokeStyle = L.trim; c.lineWidth = 1 * S; c.beginPath(); c.moveTo(bot[0] + wB + sw - .6 * S, bot[1] - 1.2 * S); c.quadraticCurveTo(bot[0], bot[1] + 1.2 * S, bot[0] - wB + sw + .6 * S, bot[1] - 1.2 * S); c.stroke() }
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawTorso = () => {
    const sh = P(fS, 0, shU), ws = P((fS + fH) / 2, 0, 39 + bob * .6), hp = P(fH, 0, hipU - 1.5), wS = (absS * L.sh + absC * L.ch + 1.4) * S, wW = (absS * L.wa + absC * L.ch * .9) * S, wH = (absS * L.hip + absC * L.ch * .9) * S;
    c.beginPath(); c.moveTo(sh[0] - wS, sh[1] + 2 * S); c.quadraticCurveTo(sh[0] - wS, sh[1] - 1.6 * S, sh[0] - wS * .5, sh[1] - 2.4 * S); c.lineTo(sh[0] + wS * .5, sh[1] - 2.4 * S); c.quadraticCurveTo(sh[0] + wS, sh[1] - 1.6 * S, sh[0] + wS, sh[1] + 2 * S);
    c.lineTo(ws[0] + wW, ws[1]); c.lineTo(hp[0] + wH, hp[1]); c.lineTo(hp[0] - wH, hp[1]); c.lineTo(ws[0] - wW, ws[1]); c.closePath(); c.fillStyle = L.body.b; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(sh[0] + wS * .2, sh[1] - 2.2 * S); c.lineTo(sh[0] + wS * .55, sh[1] - 2.2 * S); c.quadraticCurveTo(sh[0] + wS - .4 * S, sh[1] - 1.4 * S, sh[0] + wS - .4 * S, sh[1] + 2 * S); c.lineTo(ws[0] + wW - .4 * S, ws[1]); c.lineTo(hp[0] + wH - .4 * S, hp[1] - .4 * S); c.lineTo(hp[0] + wH * .1, hp[1] - .4 * S); c.closePath(); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
    c.strokeStyle = L.body.l; c.lineWidth = .9 * S; c.beginPath(); c.moveTo(sh[0] - wS + .9 * S, sh[1] + 1 * S); c.lineTo(ws[0] - wW + .9 * S, ws[1]); c.stroke();
    const fv = sa > -.35, fx = ca * L.ch * .85 * S;
    if (L.mantle) { c.beginPath(); c.moveTo(sh[0] - wS, sh[1] + 1.5 * S); c.quadraticCurveTo(sh[0] - wS, sh[1] - 1.6 * S, sh[0] - wS * .5, sh[1] - 2.4 * S); c.lineTo(sh[0] + wS * .5, sh[1] - 2.4 * S); c.quadraticCurveTo(sh[0] + wS, sh[1] - 1.6 * S, sh[0] + wS, sh[1] + 1.5 * S); c.quadraticCurveTo(sh[0] + fx * .5, sh[1] + 7.5 * S, sh[0] - wS, sh[1] + 1.5 * S); c.closePath(); c.fillStyle = L.mantle.b; c.fill(); c.strokeStyle = INK; c.lineWidth = .7 * S; c.stroke() }
    if (L.pauldron) { c.strokeStyle = L.body.d; c.lineWidth = .8 * S; for (const k of [.38, .68]) { const yy = lerp(sh[1], ws[1], k); c.beginPath(); c.moveTo(lerp(sh[0] - wS, ws[0] - wW, k) + .8 * S, yy); c.quadraticCurveTo(sh[0] + fx * .3, yy + 1.6 * S, lerp(sh[0] + wS, ws[0] + wW, k) - .8 * S, yy); c.stroke() } }
    if (L.strap && fv) { c.strokeStyle = L.strap; c.lineWidth = 1.5 * S; c.beginPath(); c.moveTo(sh[0] - wS * .7 + fx * .3, sh[1] - 1 * S); c.lineTo(ws[0] + wW * .7 + fx * .3, ws[1] - .5 * S); c.stroke() }
    if (L.trim && fv && !L.stole) { c.strokeStyle = L.trim; c.lineWidth = .9 * S; c.beginPath(); c.moveTo(sh[0] + fx, sh[1] - 1 * S); c.lineTo(ws[0] + fx, ws[1]); c.stroke() }
    if (L.stole && fv) { c.strokeStyle = L.stole; c.lineWidth = 2.3 * S; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(sh[0] + fx * .7 + k * wS * .36, sh[1] - 1.6 * S); c.lineTo(ws[0] + fx * .7 + k * wW * .42, ws[1] + 1 * S); c.stroke() } }
    const b0 = P((fS + fH) / 2, 0, 37.6 + bob * .6); c.fillStyle = L.belt; c.fillRect(b0[0] - wW - .2 * S, b0[1] - 1.3 * S, wW * 2 + .4 * S, 2.6 * S);
    if (L.tab && fv) { const tw = (clamp(sa, .2, 1) * 3.2 + .7) * S, tx = b0[0] + fx, ty = b0[1] + 1.2 * S, tb = P(fH, 0, 22 + bob * .3)[1]; c.beginPath(); c.moveTo(tx - tw, ty); c.lineTo(tx + tw, ty); c.lineTo(tx + tw * .9, tb); c.lineTo(tx, tb + 1.6 * S); c.lineTo(tx - tw * .9, tb); c.closePath(); c.fillStyle = L.tab.b; c.fill(); c.strokeStyle = INK; c.lineWidth = .7 * S; c.stroke(); c.strokeStyle = BRASS.b; c.lineWidth = .7 * S; c.beginPath(); c.moveTo(tx - tw * .9, tb - .8 * S); c.lineTo(tx, tb + .8 * S); c.lineTo(tx + tw * .9, tb - .8 * S); c.stroke() }
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const hand = A => { c.beginPath(); c.arc(A.h[0], A.h[1], 2.1 * S, 0, TAU); c.fillStyle = L.glove; c.fill(); c.stroke() };
  const armBase = A => {
    limb(c, A.s[0], A.s[1], A.e[0], A.e[1], 3.4 * S * Wm, 2.8 * S * Wm, L.arm.b, L.arm.l); limb(c, A.e[0], A.e[1], A.h[0], A.h[1], 2.7 * S * Wm, 2.2 * S * Wm, L.fore.b, L.fore.l);
    if (L.pauldron) { const pk = L.pauK || 1, PC = L.pauCol || STEEL, px = A.s[0], py = A.s[1] - .6 * S;
      if (L.spike) { const sg = px >= P(fS, 0, shU)[0] ? 1 : -1; c.beginPath(); c.moveTo(px - 2.2 * S, py - 2 * S); c.lineTo(px + sg * 3.2 * S, py - 11 * S); c.lineTo(px + 2.2 * S, py - 2 * S); c.closePath(); c.fillStyle = STEEL.l; c.fill(); c.stroke() }
      c.beginPath(); c.ellipse(px, py, 4.8 * S * pk, 3.7 * S * pk, 0, 0, TAU); c.fillStyle = PC.b; c.fill(); c.stroke(); c.strokeStyle = PC.l; c.lineWidth = .9 * S; c.beginPath(); c.ellipse(px, py, 3.5 * S * pk, 2.5 * S * pk, 0, PI * 1.05, PI * 1.6); c.stroke(); c.strokeStyle = INK }
  };
  const drawSword = () => {
    const D = [Math.sin(swordA), .12, Math.cos(swordA)], H = AR, tip = P(H.hf + D[0] * 23, H.hr + D[1] * 23, H.hu + D[2] * 23), pm = P(H.hf - D[0] * 3.6, H.hr, H.hu - D[2] * 3.6), hd = H.h;
    if (trail > 0) { c.beginPath(); c.moveTo(hd[0], hd[1]); for (let i = 0; i <= 6; i++) { const sA = lerp(-.9, swordA, i / 6), q = P(H.hf + Math.sin(sA) * 24, H.hr + 2.8, H.hu + Math.cos(sA) * 24); c.lineTo(q[0], q[1]) } c.closePath(); c.fillStyle = 'rgba(225,232,255,' + (.22 * (1 - trail * .6)) + ')'; c.fill() }
    const dx = tip[0] - hd[0], dy = tip[1] - hd[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy * 3 * S, ny = ux * 3 * S;
    if (L.rh === 'sword') { seg(c, pm, hd, 1.9 * S, '#2a211a'); seg(c, hd, tip, 2.9 * S, INK); seg(c, hd, tip, 2 * S, STEEL.b); seg(c, [hd[0] - .45 * S, hd[1] - .45 * S], [tip[0] - .45 * S, tip[1] - .45 * S], .75 * S, STEEL.l); seg(c, [hd[0] - nx, hd[1] - ny], [hd[0] + nx, hd[1] + ny], 1.7 * S, BRASS.b) }
    else {
      seg(c, pm, tip, 2.7 * S, INK); seg(c, pm, tip, 1.7 * S, WOOD.b); seg(c, [pm[0] - .4 * S, pm[1] - .4 * S], [tip[0] - .4 * S, tip[1] - .4 * S], .6 * S, WOOD.l); c.strokeStyle = INK; c.lineWidth = .9 * S;
      if (L.rh === 'mace') { c.beginPath(); c.arc(tip[0], tip[1], 3.6 * S, 0, TAU); c.fillStyle = STEEL.b; c.fill(); c.stroke(); c.beginPath(); c.arc(tip[0] - 1 * S, tip[1] - 1 * S, 1.5 * S, 0, TAU); c.fillStyle = STEEL.l; c.fill(); for (let i = 0; i < 4; i++) { const a2 = i * PI / 2 + .5; seg(c, [tip[0] + Math.cos(a2) * 3 * S, tip[1] + Math.sin(a2) * 3 * S], [tip[0] + Math.cos(a2) * 5.2 * S, tip[1] + Math.sin(a2) * 5.2 * S], 1.5 * S, STEEL.d) } }
      else if (L.rh === 'hammer') { const h0 = [tip[0] - nx * 2.1, tip[1] - ny * 2.1], h1 = [tip[0] + nx * 2.1, tip[1] + ny * 2.1]; seg(c, h0, h1, 7.4 * S, INK); seg(c, h0, h1, 6 * S, STEEL.b); seg(c, [h0[0] - ux * 1.6 * S, h0[1] - uy * 1.6 * S], [h1[0] - ux * 1.6 * S, h1[1] - uy * 1.6 * S], 1.4 * S, STEEL.l); seg(c, [tip[0] - ux * 3 * S, tip[1] - uy * 3 * S], [tip[0] + ux * 3 * S, tip[1] + uy * 3 * S], 2 * S, BRASS.b); c.strokeStyle = INK; c.lineWidth = .9 * S }
      else if (L.rh === 'club') { seg(c, [tip[0] - ux * 7 * S, tip[1] - uy * 7 * S], tip, 4.6 * S, INK); seg(c, [tip[0] - ux * 7 * S, tip[1] - uy * 7 * S], tip, 3.4 * S, '#5a4630') }
      else if (L.rh === 'shovel') { const b0 = [tip[0] - ux * 2 * S, tip[1] - uy * 2 * S], b1 = [tip[0] + ux * 8 * S, tip[1] + uy * 8 * S]; c.beginPath(); c.moveTo(b0[0] - nx * 1.3, b0[1] - ny * 1.3); c.lineTo(b0[0] + nx * 1.3, b0[1] + ny * 1.3); c.lineTo(b1[0] + nx * .9, b1[1] + ny * .9); c.lineTo(b1[0] + ux * 3 * S, b1[1] + uy * 3 * S); c.lineTo(b1[0] - nx * .9, b1[1] - ny * .9); c.closePath(); c.fillStyle = STEEL.b; c.fill(); c.stroke(); seg(c, [b0[0] - nx * .6, b0[1] - ny * .6], [b1[0] - nx * .4, b1[1] - ny * .4], .8 * S, STEEL.l) }
      else if (L.rh === 'hook') { c.strokeStyle = INK; c.lineWidth = 3 * S; c.beginPath(); c.arc(tip[0] + nx * 1.3, tip[1] + ny * 1.3, 4 * S, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + PI * 1.25); c.stroke(); c.strokeStyle = STEEL.b; c.lineWidth = 1.8 * S; c.stroke() }
    }
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawStaff = () => {
    const H = AR, up = act === 'cast' ? 3 : 0, bt = P(H.hf + .4, H.hr, H.hu - 20), tp = P(H.hf + 1.6, H.hr, H.hu + 23 + up);
    seg(c, bt, tp, 2.5 * S, INK); seg(c, bt, tp, 1.6 * S, WOOD.b); seg(c, [bt[0] - .4 * S, bt[1]], [tp[0] - .4 * S, tp[1]], .6 * S, WOOD.l);
    const gl = act === 'cast' ? .95 : .5 + Math.sin(t * 2.3 + L.seed) * .08;
    if (L.staffHead === 'gem') { const gx = tp[0], gy = tp[1] - 3.4 * S; c.beginPath(); c.moveTo(gx, gy - 4.4 * S); c.lineTo(gx + 2.5 * S, gy); c.lineTo(gx, gy + 3.4 * S); c.lineTo(gx - 2.5 * S, gy); c.closePath(); c.fillStyle = '#58b8d8'; c.fill(); c.strokeStyle = INK; c.lineWidth = .7 * S; c.stroke(); c.beginPath(); c.moveTo(gx, gy - 4.4 * S); c.lineTo(gx - 2.5 * S, gy); c.lineTo(gx, gy - .4 * S); c.closePath(); c.fillStyle = '#b8f0ff'; c.fill(); seg(c, [tp[0] - 2 * S, tp[1] + 1.5 * S], [tp[0] + 2 * S, tp[1] + 1.5 * S], 1.3 * S, BRASS.b); LIGHTS.push({ x: gx, y: gy, r: 20 * S, c: 'cyan', a: gl * .75 }) }
    else { const gx = tp[0], gy = tp[1] - 3.2 * S; c.strokeStyle = INK; c.lineWidth = 2.4 * S; c.beginPath(); c.arc(gx, gy, 3.3 * S, 0, TAU); c.stroke(); c.strokeStyle = BRASS.l; c.lineWidth = 1.4 * S; c.beginPath(); c.arc(gx, gy, 3.3 * S, 0, TAU); c.stroke(); c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(gx, gy, 1.3 * S, 0, TAU); c.fill(); LIGHTS.push({ x: gx, y: gy, r: 20 * S, c: 'gold', a: gl * .7 }) }
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawDagger = A => { const dk = L.daggerK || 1, tip = P(A.hf + Math.sin(A.th2) * 8.5 * dk, A.hr, A.hu - Math.cos(A.th2) * 8.5 * dk + 1); seg(c, A.h, tip, 2.5 * S, INK); seg(c, A.h, tip, 1.6 * S, STEEL.b); seg(c, [A.h[0] - .4 * S, A.h[1] - .4 * S], [tip[0] - .4 * S, tip[1] - .4 * S], .6 * S, STEEL.l); c.strokeStyle = INK; c.lineWidth = .9 * S };
  const drawBow = () => {
    const A = AL, tT = P(A.hf - 2.4, A.hr, A.hu + 14), tB = P(A.hf - 2.4, A.hr, A.hu - 14), bl = P(A.hf + 3.6, A.hr, A.hu), cx2 = 2 * bl[0] - (tT[0] + tB[0]) / 2, cy2 = 2 * bl[1] - (tT[1] + tB[1]) / 2;
    c.strokeStyle = INK; c.lineWidth = 2.5 * S; c.beginPath(); c.moveTo(tT[0], tT[1]); c.quadraticCurveTo(cx2, cy2, tB[0], tB[1]); c.stroke(); c.strokeStyle = '#5a442c'; c.lineWidth = 1.5 * S; c.beginPath(); c.moveTo(tT[0], tT[1]); c.quadraticCurveTo(cx2, cy2, tB[0], tB[1]); c.stroke();
    c.strokeStyle = 'rgba(210,205,190,.8)'; c.lineWidth = .5 * S; c.beginPath(); c.moveTo(tT[0], tT[1]); if (bowDraw > 0) c.lineTo(AR.h[0], AR.h[1]); c.lineTo(tB[0], tB[1]); c.stroke();
    if (bowDraw > 0) { const hd = P(A.hf + 9, A.hr, A.hu); seg(c, AR.h, hd, .9 * S, '#c8c0aa') }
    c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawShield = () => {
    const A = AL, K = L.shieldK || 1, ct = P(A.hf + 1.6, A.hr - .5, A.hu + .5), ny = .5 * sa - .85 * ca, w = (2.3 + 5.4 * Math.abs(ny)) * S * K, X = ct[0], Y = ct[1], front = ny >= 0;
    if (L.shieldRound) {
      c.beginPath(); c.ellipse(X, Y, w * 1.15, 8 * S, 0, 0, TAU); c.fillStyle = front ? L.shield.b : WOOD.b; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4 * S; c.stroke(); c.strokeStyle = front ? BRASS.l : WOOD.d; c.lineWidth = 1.3 * S; c.stroke();
      if (front) { const e = Math.min(1, w / (5 * S)); c.fillStyle = '#fff4d0'; c.beginPath(); c.ellipse(X, Y, 2.2 * e * S, 2.4 * S, 0, 0, TAU); c.fill(); c.strokeStyle = '#fff4d0'; c.lineWidth = .9 * S; for (let i = 0; i < 8; i++) { const a2 = i * PI / 4; c.beginPath(); c.moveTo(X + Math.cos(a2) * 3.2 * e * S, Y + Math.sin(a2) * 3.4 * S); c.lineTo(X + Math.cos(a2) * 5 * e * S, Y + Math.sin(a2) * 5.6 * S); c.stroke() } }
      c.strokeStyle = INK; c.lineWidth = .9 * S; return front;
    }
    c.beginPath(); c.moveTo(X - w, Y - 7.6 * S * K); c.lineTo(X + w, Y - 7.6 * S * K); c.lineTo(X + w, Y + 1.5 * S * K); c.quadraticCurveTo(X + w * .8, Y + 7 * S * K, X, Y + 10 * S * K); c.quadraticCurveTo(X - w * .8, Y + 7 * S * K, X - w, Y + 1.5 * S * K); c.closePath();
    c.fillStyle = front ? L.shield.b : WOOD.b; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4 * S; c.stroke(); c.strokeStyle = front ? STEEL.b : WOOD.d; c.lineWidth = 1.3 * S; c.stroke();
    if (front) { c.beginPath(); c.moveTo(X - w + 1.2 * S, Y - 6.4 * S * K); c.lineTo(X - w * .2, Y - 6.4 * S * K); c.lineTo(X - w + 1.2 * S, Y + 2 * S); c.closePath(); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); const e = Math.min(1, w / (5 * S)); c.fillStyle = '#c9c2ae'; c.beginPath(); c.moveTo(X, Y - 4.6 * S); c.lineTo(X + 1 * e * S, Y - .6 * S); c.lineTo(X + 3 * e * S, Y); c.lineTo(X + 1 * e * S, Y + .6 * S); c.lineTo(X, Y + 5 * S); c.lineTo(X - 1 * e * S, Y + .6 * S); c.lineTo(X - 3 * e * S, Y); c.lineTo(X - 1 * e * S, Y - .6 * S); c.closePath(); c.fill() }
    c.strokeStyle = INK; c.lineWidth = .9 * S; return front;
  };
  const drawArmR = () => { if (L.rh === 'staff') { armBase(AR); drawStaff(); hand(AR) } else { armBase(AR); if (LONG[L.rh]) drawSword(); if (L.rh === 'dagger') drawDagger(AR); hand(AR) } };
  const drawArmL = () => {
    if (L.lh === 'shield') { const ny = .5 * sa - .85 * ca; if (ny >= 0) { armBase(AL); hand(AL); drawShield() } else { drawShield(); armBase(AL); hand(AL) } }
    else { armBase(AL); if (L.lh === 'bow') drawBow(); if (L.lh === 'dagger') drawDagger(AL); hand(AL) }
    if (act === 'cast') LIGHTS.push({ x: AL.h[0], y: AL.h[1], r: 15 * S, c: o.glow || 'gold', a: .75 + Math.sin(t * 14) * .15 });
  };
  const drawScarf = () => {
    const SC = L.scarf, sw = Math.sin(t * 2.4 + L.seed) * 1.6 + Math.sin(ph * 2) * 1.4 * mv, n0 = P(fS - 3, 0, 55 + bob);
    for (const [dr, du, len] of [[2.2, -3, 19], [-1.6, 1, 15]]) { const m = P(fS - 3 - len * .5 - mv * 3, dr + sw * .5, 54 + bob + du * .4 + Math.sin(t * 3 + len) * .8), e = P(fS - 3 - len - mv * 7, dr * 1.6 + sw, 50 + bob + du + Math.sin(t * 2.6 + len) * 1.4);
      c.beginPath(); c.moveTo(n0[0], n0[1] - 1.7 * S); c.quadraticCurveTo(m[0], m[1] - 1.8 * S, e[0], e[1] - 1.2 * S); c.lineTo(e[0], e[1] + 1.2 * S); c.quadraticCurveTo(m[0], m[1] + 1.8 * S, n0[0], n0[1] + 1.7 * S); c.closePath(); c.fillStyle = du < 0 ? SC.b : SC.d; c.fill(); c.stroke() }
  };
  const drawHairBack = () => {
    const H = L.hairLong, sw = Math.sin(t * 1.5 + L.seed) * .7 + Math.sin(ph * 2) * .9 * mv, HS2 = L.hs || 1; let tl = P(fS - 1.6, -4.4 * HS2, 63 + bob), tr = P(fS - 1.6, 4.4 * HS2, 63 + bob), bl = P(fS - 4.6 - mv * 2.5 + sw, -4.2 * HS2, 46.5 + bob), br = P(fS - 4.6 - mv * 2.5 + sw, 4.2 * HS2, 46.5 + bob);
    if (tl[0] > tr[0]) { let q = tl; tl = tr; tr = q; q = bl; bl = br; br = q } widen(tl, tr, 3 * S); widen(bl, br, 2.6 * S);
    c.beginPath(); c.moveTo(tl[0], tl[1]); c.lineTo(tr[0], tr[1]); c.lineTo(br[0], br[1]); c.quadraticCurveTo((bl[0] + br[0]) / 2, (bl[1] + br[1]) / 2 + 2.2 * S, bl[0], bl[1]); c.closePath(); c.fillStyle = H.b; c.fill(); c.stroke();
    c.strokeStyle = H.d; c.lineWidth = .7 * S; for (const k of [.33, .66]) { c.beginPath(); c.moveTo(lerp(tl[0], tr[0], k), lerp(tl[1], tr[1], k) + 2 * S); c.lineTo(lerp(bl[0], br[0], k), lerp(bl[1], br[1], k)); c.stroke() } c.strokeStyle = INK; c.lineWidth = .9 * S;
  };
  const drawHead = () => {
    const hc = P(fS + .4, 0, 60.6 + bob), HS = S * (L.hs || 1), R = 5.05 * HS, hk = L.hs || 1;
    if (L.cowl) { const m = P(fS - .3, 0, 54.8 + bob), w = (absS * L.sh + absC * L.ch + .5) * S; c.beginPath(); c.ellipse(m[0], m[1], w, 3 * S, 0, 0, TAU); c.fillStyle = L.hood.b; c.fill(); c.stroke(); c.beginPath(); c.ellipse(m[0] + w * .3, m[1] + .5 * S, w * .65, 2.2 * S, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill() }
    else { const n0 = P(fS + .2, 0, 54 + bob); c.fillStyle = L.helm ? STEEL.d : SKc.d; c.fillRect(n0[0] - 1.7 * S * Wm, n0[1] - 2.6 * S, 3.4 * S * Wm, 3.6 * S) }
    if (L.ears) for (const sd of [1, -1]) { const e0 = P(fS + .8, sd * 4.2 * hk, 62.6 + bob), e1 = P(fS - 5.4, sd * 11 * hk, 69 + bob), e2 = P(fS - 1.4, sd * 4.4 * hk, 59.2 + bob); c.beginPath(); c.moveTo(e0[0], e0[1]); c.lineTo(e1[0], e1[1]); c.lineTo(e2[0], e2[1]); c.closePath(); c.fillStyle = SKc.b; c.fill(); c.stroke() }
    if (L.horns) for (const sd of [1, -1]) { const h0 = P(fS - .6, sd * 4.4, 63 + bob), h1 = P(fS - 1.2, sd * 9.6, 64.5 + bob), h2 = P(fS + 1.4, sd * 10.4, 72 + bob); for (const [w, col] of [[3.6, INK], [2.4, BONE.b]]) { c.strokeStyle = col; c.lineWidth = w * S; c.beginPath(); c.moveTo(h0[0], h0[1]); c.quadraticCurveTo(h1[0], h1[1], h2[0], h2[1]); c.stroke() } c.strokeStyle = INK; c.lineWidth = .9 * S }
    c.beginPath(); c.ellipse(hc[0], hc[1], R, 5.4 * HS, 0, 0, TAU); c.fillStyle = L.shell.b; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(hc[0] + R * .25, hc[1] + .6 * S, R * .72, 4.2 * HS, 0, -PI * .35, PI * .62); c.lineTo(hc[0] + R * .1, hc[1]); c.closePath(); c.fillStyle = 'rgba(0,0,0,.22)'; c.fill();
    c.strokeStyle = L.shell.l; c.lineWidth = .9 * S; c.beginPath(); c.ellipse(hc[0], hc[1], R * .72, 3.9 * HS, 0, PI * 1.08, PI * 1.5); c.stroke(); c.strokeStyle = INK; c.lineWidth = .9 * S;
    const fv = sa + .35;
    if (fv > 0) {
      const fx = hc[0] + 2.5 * ca * HS, fy = hc[1] + (2.5 * sa * KY + .9) * HS, rx = (1.5 + 2.7 * Math.min(1, fv)) * HS, ry = 4 * HS;
      c.beginPath(); c.ellipse(fx, fy, rx, ry, 0, 0, TAU); c.fillStyle = L.faceCol; c.fill();
      if (L.helm) { c.strokeStyle = STEEL.d; c.lineWidth = 1 * S; c.stroke(); c.strokeStyle = INK; c.lineWidth = .9 * S }
      c.beginPath(); c.ellipse(fx + rx * .3, fy, rx * .7, ry, 0, -PI / 2, PI / 2); c.closePath(); c.fillStyle = 'rgba(40,20,10,.25)'; c.fill();
      if (L.hoodShade || L.helm) { c.beginPath(); c.ellipse(fx, fy, rx, ry, 0, PI, TAU); c.closePath(); c.fillStyle = L.helm ? 'rgba(0,0,0,.34)' : 'rgba(0,0,0,.5)'; c.fill() }
      if (L.paint) { c.beginPath(); c.ellipse(fx, fy + .9 * HS, rx, .85 * HS, 0, 0, TAU); c.fillStyle = L.paint; c.fill() }
      for (const sd of [1, -1]) { const e = P(fS + 4.3 * hk, sd * 1.5 * hk, 61.3 + bob); if (e[2] > -.9) {
        if (L.skull) { c.fillStyle = '#14100c'; c.beginPath(); c.ellipse(e[0], e[1] + 1 * HS, 1.5 * HS, 1.25 * HS, 0, 0, TAU); c.fill(); c.fillStyle = L.eyes || '#9fecff'; c.beginPath(); c.arc(e[0], e[1] + 1.1 * HS, .6 * HS, 0, TAU); c.fill(); if (sd > 0) LIGHTS.push({ x: e[0], y: e[1] + 1.1 * HS, r: 3 * HS, c: 'cyan', a: .4 }) }
        else if (L.eyes) { c.fillStyle = L.eyes; c.beginPath(); c.ellipse(e[0], e[1] + 1.1 * HS, 1.1 * HS, .7 * HS, 0, 0, TAU); c.fill(); if (sd > 0) LIGHTS.push({ x: e[0], y: e[1] + 1.1 * HS, r: 3.2 * HS, c: 'cyan', a: .45 }) }
        else { c.fillStyle = 'rgba(12,8,6,.85)'; c.beginPath(); c.ellipse(e[0], e[1] + 1.1 * HS, 1 * HS, .55 * HS, 0, 0, TAU); c.fill() } } }
      if (L.skull && !L.mask) { c.fillStyle = '#14100c'; c.beginPath(); c.moveTo(fx - .7 * HS, fy + 2.1 * HS); c.lineTo(fx, fy + 1 * HS); c.lineTo(fx + .7 * HS, fy + 2.1 * HS); c.closePath(); c.fill(); c.strokeStyle = '#14100c'; c.lineWidth = .5 * S; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(fx + i * rx * .26, fy + 2.7 * HS); c.lineTo(fx + i * rx * .26, fy + 3.7 * HS); c.stroke() } c.beginPath(); c.moveTo(fx - rx * .7, fy + 2.7 * HS); c.lineTo(fx + rx * .7, fy + 2.7 * HS); c.stroke(); c.strokeStyle = INK; c.lineWidth = .9 * S }
      if (L.beard) { const bl = L.beardLen || 1; c.beginPath(); c.ellipse(fx, fy + 1.2 * HS, rx * (bl > 1 ? 1.12 : .92), ry * .82, 0, 0, PI); c.closePath(); c.fillStyle = L.beard; c.fill(); c.beginPath(); c.ellipse(fx, fy + 3.4 * HS, rx * (bl > 1 ? .9 : .62), 2.8 * HS * bl, 0, 0, PI); c.closePath(); c.fill(); if (bl > 1) { c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = .6 * S; for (const k of [-.4, 0, .4]) { c.beginPath(); c.moveTo(fx + k * rx, fy + 3 * HS); c.lineTo(fx + k * rx * .7, fy + (3 + 2.4 * bl) * HS); c.stroke() } c.strokeStyle = INK; c.lineWidth = .9 * S } }
      if (L.mask) { c.beginPath(); c.ellipse(fx, fy + .6 * HS, rx, ry * .88, 0, 0, PI); c.closePath(); c.fillStyle = L.mask; c.fill() }
      if (L.tusk && !L.mask) for (const sd of [1, -1]) { const tk = L.tusk, tx = fx + sd * rx * .52, ty = fy + 2.6 * HS; c.beginPath(); c.moveTo(tx - .9 * HS, ty); c.lineTo(tx + sd * .5 * HS, ty - 2.4 * HS * tk); c.lineTo(tx + .9 * HS, ty); c.closePath(); c.fillStyle = '#efe8d4'; c.fill(); c.lineWidth = .5 * S; c.stroke(); c.lineWidth = .9 * S }
      if (absC > .45 && !L.mask && !L.skull) { const sg = ca > 0 ? 1 : -1; c.fillStyle = (L.hoodShade || L.helm) ? SKc.d : SKc.b; c.beginPath(); c.moveTo(fx + sg * rx * .8, fy - .8 * HS); c.lineTo(fx + sg * (rx + 1.3 * HS), fy + .9 * HS); c.lineTo(fx + sg * rx * .8, fy + 1.5 * HS); c.closePath(); c.fill() }
      if (L.helm) seg(c, [fx, fy - ry], [fx, fy + ry * .2], 1.1 * S, STEEL.b), c.strokeStyle = INK, c.lineWidth = .9 * S;
    }
    if (L.circlet) { c.strokeStyle = BRASS.l; c.lineWidth = 1.3 * S; c.beginPath(); if (sa >= 0) c.ellipse(hc[0], hc[1] - 2.3 * HS, R * .98, 1.8 * HS, 0, 0, PI); else c.ellipse(hc[0], hc[1] - 2.3 * HS, R * .98, 1.8 * HS, 0, PI, TAU); c.stroke(); c.strokeStyle = INK; c.lineWidth = .9 * S }
    if (L.cowl) { const tp = P(fS - 4.6, 0, 62.5 + bob), t2 = P(fS - 6.4, 0, 58 + bob); c.beginPath(); c.moveTo(hc[0] - (ca >= 0 ? 1 : -1) * R * .2, hc[1] - 4.6 * S); c.quadraticCurveTo(tp[0], tp[1] - 2 * S, t2[0], t2[1]); c.quadraticCurveTo(tp[0], tp[1] + 2 * S, hc[0] - (ca >= 0 ? 1 : -1) * R * .5, hc[1] + 1 * S); c.closePath(); if (absC > .3) { c.fillStyle = L.hood.d; c.fill() } }
    if (L.crest) { const p0 = P(fS + 3.4, 0, 65.4 + bob), p1 = P(fS - .6, 0, 68.2 + bob), p2 = P(fS - 5.4, 0, 65 + bob), p3 = P(fS - 6.8, 0, 58.5 + bob + Math.sin(t * 2 + ph) * .5); for (const [w, col] of [[3.3, INK], [2.3, L.crest.b]]) { c.strokeStyle = col; c.lineWidth = w * S; c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); c.quadraticCurveTo(p2[0] + (p3[0] - p2[0]) * .2, (p2[1] + p3[1]) / 2, p3[0], p3[1]); c.stroke() } c.strokeStyle = L.crest.l; c.lineWidth = .7 * S; c.beginPath(); c.moveTo(p0[0], p0[1] - .5 * S); c.quadraticCurveTo(p1[0], p1[1] - .5 * S, p2[0], p2[1] - .5 * S); c.stroke(); c.strokeStyle = INK; c.lineWidth = .9 * S }
    if (L.hat === 'wizard') {      // 宽檐尖帽：帽尖往后倒
      const HC = L.hatCol, hb = P(fS + .2, 0, 64 + bob), tip = P(fS - 7, 0, (64 + 19 * hk) + bob + Math.sin(t * 1.3 + L.seed) * .5), bw = 10 * HS, bh = 3.2 * HS;
      c.beginPath(); c.ellipse(hb[0], hb[1], bw, bh, 0, 0, TAU); c.fillStyle = HC.d; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(hb[0] - 5.4 * HS, hb[1] - .4 * HS); c.quadraticCurveTo(hb[0] - 2.6 * HS + (tip[0] - hb[0]) * .25, (hb[1] + tip[1]) / 2 + 1 * HS, tip[0], tip[1]); c.quadraticCurveTo(hb[0] + 3.4 * HS + (tip[0] - hb[0]) * .45, (hb[1] + tip[1]) / 2 + 2 * HS, hb[0] + 5.4 * HS, hb[1] - .4 * HS); c.quadraticCurveTo(hb[0], hb[1] + 2 * HS, hb[0] - 5.4 * HS, hb[1] - .4 * HS); c.closePath(); c.fillStyle = HC.b; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(hb[0] + 1 * HS, hb[1] + .6 * HS); c.quadraticCurveTo(hb[0] + 3 * HS + (tip[0] - hb[0]) * .45, (hb[1] + tip[1]) / 2 + 2 * HS, tip[0], tip[1]); c.quadraticCurveTo(hb[0] + 3.4 * HS + (tip[0] - hb[0]) * .45, (hb[1] + tip[1]) / 2 + 2 * HS, hb[0] + 5.4 * HS, hb[1] - .4 * HS); c.closePath(); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill();
      c.strokeStyle = BRASS.l; c.lineWidth = 1.5 * S; c.beginPath(); c.moveTo(hb[0] - 5.2 * HS, hb[1] - .8 * HS); c.quadraticCurveTo(hb[0], hb[1] + 1.5 * HS, hb[0] + 5.2 * HS, hb[1] - .8 * HS); c.stroke(); c.strokeStyle = INK; c.lineWidth = .9 * S;
    } else if (L.hat === 'cap') {      // 猎人的帽子：前头一个小檐，侧面插一根长翎
      const HC = L.hatCol, hb = P(fS + .3, 0, 63.4 + bob), br = P(fS + 5.2, 0, 62.6 + bob);
      c.beginPath(); c.ellipse(br[0], br[1] + .6 * HS, (3.4 + 2.6 * absC) * HS, 2.1 * HS, 0, 0, TAU); c.fillStyle = HC.d; c.fill(); c.stroke();
      c.beginPath(); c.ellipse(hb[0], hb[1] + .8 * HS, 5.7 * HS, 4.4 * HS, 0, PI, TAU); c.quadraticCurveTo(hb[0], hb[1] + 3 * HS, hb[0] - 5.7 * HS, hb[1] + .8 * HS); c.closePath(); c.fillStyle = HC.b; c.fill(); c.stroke();
      c.strokeStyle = HC.l; c.lineWidth = .8 * S; c.beginPath(); c.ellipse(hb[0], hb[1] + .8 * HS, 4 * HS, 3 * HS, 0, PI * 1.1, PI * 1.5); c.stroke();
      const f0 = P(fS - 1, 3.6 * hk, 65 + bob), f1 = P(fS - 4.5, 4.6 * hk, 70 + bob), f2 = P(fS - 9, 5 * hk, 71 + bob + Math.sin(t * 2 + L.seed) * .5); for (const [w, col] of [[3.4, INK], [2.3, L.feather], [.7, '#f4e6d0']]) { c.strokeStyle = col; c.lineWidth = w * S; c.beginPath(); c.moveTo(f0[0], f0[1]); c.quadraticCurveTo(f1[0], f1[1], f2[0], f2[1]); c.stroke() } c.strokeStyle = INK; c.lineWidth = .9 * S;
    }
  };
  if (L.cape && sa > .12) drawCape();
  if (L.scarf && sa > .12) drawScarf();
  if (L.quiver && sa > 0) drawQuiver();
  if (LR.k[2] < LL.k[2]) { drawLeg(LR); drawLeg(LL) } else { drawLeg(LL); drawLeg(LR) }
  if (L.robe) drawSkirt();
  const dR = (AR.e[2] + AR.h[2]) / 2 + .01, dL = (AL.e[2] + AL.h[2]) / 2;
  const sq = [[dR, drawArmR], [dL, drawArmL], [0, drawTorso]]; sq.sort((p, q) => p[0] - q[0]); for (const s of sq) s[1]();
  if (L.cape && sa <= .12) drawCape();
  if (L.scarf && sa <= .12) drawScarf();
  if (L.quiver && sa <= 0) drawQuiver();
  if (L.hairLong && sa > -.1) drawHairBack();
  drawHead();
  if (L.hairLong && sa <= -.1) drawHairBack();
  if (L.lantern) { const q = P(fH + 1, -L.hip - 2, 27 + bob * .6); c.fillStyle = '#2a211a'; c.fillRect(q[0] - 2 * S, q[1] - 3 * S, 4 * S, 6 * S); c.fillStyle = '#ffd890'; c.fillRect(q[0] - 1.2 * S, q[1] - 2 * S, 2.4 * S, 4 * S); LIGHTS.push({ x: q[0], y: q[1], r: 34 * S, c: 'fire', a: .7 + Math.sin(t * 9) * .08 }) }
}
/* —— 首领：碎星巨像。一身碎岩，胸口嵌着一块星骸，裂缝里透着光 —— */
const ROCK = pal('#3d3c40', .58, 1.42), ROCK2 = pal('#4a4744', .6, 1.35);
function rockPoly(c, pts, col) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fillStyle = col; c.fill(); c.stroke() }
function drawGolem(c, x, y, o) {
  const S = o.s || 1, a = o.a, ca = Math.cos(a), sa = Math.sin(a), absS = Math.abs(sa), absC = Math.abs(ca), t = o.t, act = o.act, at = o.at, mv = o.mv || 0, ph = (o.walk || 0) * .55;
  let sink = 0, leanF = 0, glow = .55 + Math.sin(t * 2.1) * .1; const dead = o.dead || 0;
  const aR = { th: .12, el: .25, ab: .34 }, aL = { th: .12, el: .25, ab: .34 }; const sw = Math.sin(ph) * mv;
  aR.th -= sw * .3; aL.th += sw * .3;
  if (act === 'atk' && at < .8) { const p = at / .8; if (p < .45) { const e = p / .45; aR.th = lerp(.12, 2.9, e); aR.el = lerp(.25, .9, e); leanF = -e * 5 } else if (p < .6) { const e = (p - .45) / .15; aR.th = lerp(2.9, .9, e); aR.el = lerp(.9, .1, e); leanF = lerp(-5, 9, e) } else { const e = (p - .6) / .4; aR.th = lerp(.9, .12, e); aR.el = lerp(.1, .25, e); leanF = lerp(9, 0, e) } }
  else if (act === 'cleave') { const W = o.wind || 1.4, p = at / W; if (p < 1) { const e = Math.min(1, p * 1.6); aR.th = lerp(.12, 1.9, e); aR.ab = lerp(.34, 1.25, e); aL.th = lerp(.12, 1.5, e); aL.ab = -e * .6; leanF = -e * 5; glow = .6 + p * .3 } else if (at < W + .5) { const e = Math.min(1, (at - W) / .16); aR.th = 1.55; aR.ab = lerp(1.25, -.9, e); aL.th = 1.4; aL.ab = lerp(-.6, .9, e); leanF = 8 * (1 - (at - W) / .5) } }
  else if (act === 'cast' && o.bc) { const p = o.bc.t / o.bc.dur; if (o.bc.id === 'summon') { sink = Math.min(1, p * 3) * 16; aR.th = aL.th = .5; aR.ab = aL.ab = .7; glow = .5 + Math.abs(Math.sin(t * 16)) * .5 } else { const e = Math.min(1, p * 4); aR.th = aL.th = lerp(.12, 2.25, e) + Math.sin(t * 12) * .03; aR.ab = aL.ab = lerp(.34, 1.1, e); aR.el = aL.el = .5; glow = .7 + p * .5 } }
  else if (act === 'raise' && at < .9) { const e = Math.sin(Math.min(1, at / .9) * PI); aL.th = lerp(.12, 3, e); aL.el = .2; glow = .6 + e * .4 }
  else if (act === 'stag' && at < 1.3) { const e = Math.sin(Math.min(1, at / 1.3) * PI); leanF = -e * 12; aR.th = aL.th = .12 + e * 1.2; aR.ab = aL.ab = .34 + e * .7; glow = .25 }
  if (dead > 0) { sink = dead * 46; glow = Math.max(0, .5 - dead * .8); aR.th = aL.th = .3; leanF = dead * 14 }
  if (o.enr) glow += .25;
  const bob = (Math.cos(ph * 2) - 1) * 1.6 * mv + Math.sin(t * 1.3) * .8 - sink;
  const P = (f, r, u) => [x + (f * ca - r * sa) * S, y + ((f * sa + r * ca) * KY - Math.max(0, u)) * S, f * sa + r * ca];
  const hipU = 56 + bob, shU = 116 + bob, SH = 37, CH = 23;
  const leg = s => { const p = ph + (s > 0 ? 0 : PI), sv = Math.sin(p) * .34 * mv, lift = Math.max(0, Math.cos(p)) * mv, th = sv, kf = Math.sin(th) * 27 + leanF * .2, ku = Math.max(18, hipU - Math.cos(th) * 27), sh2 = th - .1 - lift * .5, af = kf + Math.sin(sh2) * 27, au = Math.max(6, ku - Math.cos(sh2) * 27); return { h: P(leanF * .3, s * 15, hipU), k: P(kf, s * 17, ku), a: P(af, s * 18, au), z: (kf + af) / 2 * sa + s * 17 * ca } };
  const arm = (s, A) => { const c1 = Math.cos(A.ab), ef = leanF + Math.sin(A.th) * 44 * c1, er = s * (SH + 4 + Math.sin(A.ab) * 44), eu = shU - 6 - Math.cos(A.th) * 44 * c1, t2 = A.th + A.el, hf = ef + Math.sin(t2) * 46 * c1, hr = er + s * Math.sin(A.ab) * 20, hu = eu - Math.cos(t2) * 46 * c1; return { s: P(leanF, s * (SH + 2), shU - 4), e: P(ef, er, eu), h: P(hf, hr, hu), hf, hr, hu } };
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 1.5 * S;
  const LR = leg(1), LL = leg(-1), AR = arm(1, aR), AL = arm(-1, aL), GC = '#8fe2ff';
  const vein = (p, q, w) => { c.strokeStyle = 'rgba(120,200,255,' + Math.min(1, glow) * .85 + ')'; c.lineWidth = w * S; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo((p[0] + q[0]) / 2 + 3 * S, (p[1] + q[1]) / 2 - 2 * S); c.lineTo(q[0], q[1]); c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.5 * S };
  const drawLeg = g => { limb(c, g.h[0], g.h[1], g.k[0], g.k[1], 14 * S, 12.5 * S, ROCK.b, ROCK.l); limb(c, g.k[0], g.k[1], g.a[0], g.a[1], 12.5 * S, 14 * S, ROCK2.b, ROCK2.l); c.beginPath(); c.ellipse(g.a[0] + ca * 5 * S, g.a[1] + 5 * S, 17 * S, 9 * S, 0, 0, TAU); c.fillStyle = ROCK.d; c.fill(); c.stroke(); vein(g.k, g.a, 1.6) };
  const spike = (bx, by, dx, dy, w, col, col2) => { c.beginPath(); c.moveTo(bx - w, by); c.lineTo(bx + dx, by - dy); c.lineTo(bx + w, by); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); c.beginPath(); c.moveTo(bx - w, by); c.lineTo(bx + dx, by - dy); c.lineTo(bx - w * .1, by); c.closePath(); c.fillStyle = col2; c.fill() };
  const drawArm = (A, s) => {
    limb(c, A.s[0], A.s[1], A.e[0], A.e[1], 14.5 * S, 12 * S, ROCK2.b, ROCK2.l); limb(c, A.e[0], A.e[1], A.h[0], A.h[1], 12 * S, 13.5 * S, ROCK.b, ROCK.l); vein(A.e, A.h, 2);
    const f = A.h, R = 15 * S; rockPoly(c, [[f[0] - R, f[1] - R * .5], [f[0] - R * .3, f[1] - R], [f[0] + R * .8, f[1] - R * .7], [f[0] + R, f[1] + R * .3], [f[0] + R * .3, f[1] + R], [f[0] - R * .8, f[1] + R * .7]], ROCK.b);
    c.beginPath(); c.moveTo(f[0] - R, f[1] - R * .5); c.lineTo(f[0] - R * .3, f[1] - R); c.lineTo(f[0] + R * .2, f[1] - R * .2); c.lineTo(f[0] - R * .5, f[1] + R * .1); c.closePath(); c.fillStyle = ROCK.l; c.fill();
    const sx = A.s[0], sy = A.s[1] - 4 * S; rockPoly(c, [[sx - 19 * S, sy + 2 * S], [sx - 13 * S, sy - 12 * S], [sx + 3 * S, sy - 16 * S], [sx + 17 * S, sy - 7 * S], [sx + 19 * S, sy + 8 * S], [sx + 4 * S, sy + 13 * S], [sx - 12 * S, sy + 11 * S]], ROCK2.b);
    c.beginPath(); c.moveTo(sx - 19 * S, sy + 2 * S); c.lineTo(sx - 13 * S, sy - 12 * S); c.lineTo(sx + 3 * S, sy - 16 * S); c.lineTo(sx - 2 * S, sy - 2 * S); c.closePath(); c.fillStyle = ROCK2.l; c.fill();
    spike(sx - 5 * S * s, sy - 12 * S, -3 * S * s, 24 * S, 5 * S, '#4a3f8c', '#8fd8ff'); spike(sx + 6 * S * s, sy - 9 * S, 5 * S * s, 15 * S, 4 * S, '#4a3f8c', '#7fc4f0');
    LIGHTS.push({ x: sx, y: sy - 22 * S, r: 34 * S, c: 'cyan', a: glow * .4 });
  };
  const drawTorso = () => {
    const sh = P(leanF, 0, shU), ws = P(leanF * .5, 0, 74 + bob), hp = P(leanF * .2, 0, hipU - 6), wS = (absS * SH + absC * CH + 3) * S, wW = (absS * 24 + absC * 19) * S, wH = (absS * 21 + absC * 17) * S;
    rockPoly(c, [[sh[0] - wS, sh[1] + 6 * S], [sh[0] - wS * .8, sh[1] - 10 * S], [sh[0] - wS * .3, sh[1] - 15 * S], [sh[0] + wS * .35, sh[1] - 14 * S], [sh[0] + wS * .82, sh[1] - 9 * S], [sh[0] + wS, sh[1] + 7 * S], [ws[0] + wW, ws[1]], [hp[0] + wH, hp[1]], [hp[0] - wH, hp[1] + 2 * S], [ws[0] - wW, ws[1] - 2 * S]], ROCK.b);
    c.beginPath(); c.moveTo(sh[0] - wS, sh[1] + 6 * S); c.lineTo(sh[0] - wS * .8, sh[1] - 10 * S); c.lineTo(sh[0] - wS * .3, sh[1] - 15 * S); c.lineTo(sh[0] - wS * .05, sh[1] - 2 * S); c.lineTo(ws[0] - wW * .5, ws[1] - 6 * S); c.lineTo(ws[0] - wW, ws[1] - 2 * S); c.closePath(); c.fillStyle = ROCK.l; c.fill();
    c.beginPath(); c.moveTo(sh[0] + wS * .5, sh[1] - 6 * S); c.lineTo(sh[0] + wS, sh[1] + 7 * S); c.lineTo(ws[0] + wW, ws[1]); c.lineTo(hp[0] + wH, hp[1]); c.lineTo(hp[0] + wH * .2, hp[1]); c.lineTo(ws[0] + wW * .35, ws[1] - 8 * S); c.closePath(); c.fillStyle = ROCK.d; c.fill();
    c.strokeStyle = 'rgba(8,7,6,.7)'; c.lineWidth = 1.1 * S; c.beginPath(); c.moveTo(sh[0] - wS * .5, sh[1] - 2 * S); c.lineTo(sh[0] - wS * .2, sh[1] + 12 * S); c.lineTo(ws[0] - wW * .6, ws[1] + 4 * S); c.moveTo(sh[0] + wS * .3, sh[1] + 2 * S); c.lineTo(ws[0] + wW * .1, ws[1] - 2 * S); c.lineTo(hp[0] + wH * .5, hp[1] - 8 * S); c.stroke(); c.strokeStyle = INK; c.lineWidth = 1.5 * S;
    if (sa > -.3) {      // 胸口的星骸
      const k = .35 + .65 * Math.min(1, sa + .3), cc = P(leanF + CH * .9, 0, 94 + bob), w = 11 * k * S, h = 15 * S, X = cc[0], Y = cc[1];
      const cr = (dx, dy, dx2, dy2) => vein([X + dx * S * k, Y + dy * S], [X + dx2 * S * k, Y + dy2 * S], 1.8);
      cr(-8, -6, -24, -16); cr(8, -4, 26, -12); cr(-6, 10, -18, 26); cr(7, 11, 16, 28); cr(0, 14, 2, 34);
      c.beginPath(); c.moveTo(X, Y - h); c.lineTo(X + w, Y - h * .2); c.lineTo(X + w * .6, Y + h * .8); c.lineTo(X - w * .5, Y + h); c.lineTo(X - w, Y); c.closePath(); c.fillStyle = '#5a4fb0'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(X, Y - h); c.lineTo(X + w * .25, Y); c.lineTo(X - w * .5, Y + h); c.lineTo(X - w, Y); c.closePath(); c.fillStyle = GC; c.globalAlpha = Math.min(1, .45 + glow * .5); c.fill(); c.globalAlpha = 1;
      c.beginPath(); c.moveTo(X - w * .2, Y - h * .6); c.lineTo(X + w * .1, Y - h * .1); c.lineTo(X - w * .5, Y + h * .2); c.closePath(); c.fillStyle = '#f0fbff'; c.globalAlpha = Math.min(1, glow); c.fill(); c.globalAlpha = 1;
      LIGHTS.push({ x: X, y: Y, r: (46 + glow * 46) * S, c: 'cyan', a: Math.min(1, glow * .95) }); LIGHTS.push({ x: X, y: Y, r: (24 + glow * 20) * S, c: 'white', a: Math.min(1, glow * .5) });
    } else {      // 背上的晶刺
      for (const [r, u, dy, w] of [[-13, 108, 30, 7], [3, 114, 40, 8], [16, 104, 26, 6]]) { const b0 = P(leanF - CH * .7, r, u + bob); spike(b0[0], b0[1], 2 * S, dy * S, w * S, '#4a3f8c', '#8fd8ff') }
      const bk = P(leanF - CH * .7, 0, 112 + bob); LIGHTS.push({ x: bk[0], y: bk[1] - 16 * S, r: 60 * S, c: 'cyan', a: glow * .55 });
    }
  };
  const drawHead = () => {
    const hc = P(leanF + 5, 0, 127 + bob), X = hc[0], Y = hc[1], R = 12 * S;
    rockPoly(c, [[X - R, Y + 3 * S], [X - R * .8, Y - R * .7], [X - R * .1, Y - R * 1.05], [X + R * .8, Y - R * .6], [X + R, Y + 4 * S], [X + R * .4, Y + R * .9], [X - R * .5, Y + R * .85]], ROCK2.b);
    c.beginPath(); c.moveTo(X - R, Y + 3 * S); c.lineTo(X - R * .8, Y - R * .7); c.lineTo(X - R * .1, Y - R * 1.05); c.lineTo(X - R * .1, Y); c.closePath(); c.fillStyle = ROCK2.l; c.fill();
    if (sa > -.35) { const ex = X + ca * 6 * S, ew = (2.5 + 5.5 * Math.min(1, sa + .35)) * S; c.fillStyle = '#0a0a0c'; c.fillRect(ex - ew - 1.5 * S, Y - 2.6 * S, ew * 2 + 3 * S, 5.2 * S); c.fillStyle = o.enr ? '#ff9a7a' : GC; c.globalAlpha = Math.min(1, .5 + glow * .5); c.fillRect(ex - ew, Y - 1.3 * S, ew * 2, 2.6 * S); c.globalAlpha = 1; LIGHTS.push({ x: ex, y: Y, r: 20 * S, c: o.enr ? 'fire' : 'cyan', a: Math.min(1, glow * .8) }) }
  };
  if (LR.z < LL.z) { drawLeg(LR); drawLeg(LL) } else { drawLeg(LL); drawLeg(LR) }
  const dR = (AR.e[2] + AR.h[2]) / 2 + .01, dL = (AL.e[2] + AL.h[2]) / 2;
  const sq = [[dR, () => drawArm(AR, 1)], [dL, () => drawArm(AL, -1)], [0, () => { drawTorso(); drawHead() }]]; sq.sort((p, q) => p[0] - q[0]); for (const s of sq) s[1]();
  return { fistR: AR.h, fistL: AL.h, top: P(leanF, 0, 150 + bob) };
}
/* —— 小怪：星骸裂片，一撮会爬的晶簇 —— */
function drawShard(c, x, y, o) {
  const S = o.s || 1, t = o.t, mv = o.mv || 0, ph = o.walk || 0, id = o.idx || 0, hop = Math.abs(Math.sin(ph * 1.4)) * 3 * mv + Math.sin(t * 3 + id) * 1.2, by = y - (13 + hop) * S, st = o.stun ? .4 : 1;
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 1 * S;
  for (let i = 0; i < 4; i++) { const sx = (i < 2 ? -1 : 1), k = i % 2, lx = x + sx * (9 + k * 7) * S + Math.sin(ph * 1.4 + i * 1.6) * 3 * mv * S, ly = y + (k ? 2 : -3) * S; limb(c, x + sx * 5 * S, by + 2 * S, x + sx * (10 + k * 4) * S, by - 4 * S + k * 5 * S, 1.6 * S, 1.3 * S, '#2a292d'); limb(c, x + sx * (10 + k * 4) * S, by - 4 * S + k * 5 * S, lx, ly, 1.3 * S, .8 * S, '#3a383e') }
  rockPoly(c, [[x - 10 * S, by + 3 * S], [x - 7 * S, by - 6 * S], [x + 2 * S, by - 8 * S], [x + 10 * S, by - 2 * S], [x + 8 * S, by + 6 * S], [x - 3 * S, by + 8 * S]], ROCK.b);
  const sp = (bx, dx, dy, w) => { c.beginPath(); c.moveTo(x + (bx - w) * S, by - 3 * S); c.lineTo(x + (bx + dx) * S, by - dy * S); c.lineTo(x + (bx + w) * S, by - 3 * S); c.closePath(); c.fillStyle = '#4a3f8c'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(x + (bx - w) * S, by - 3 * S); c.lineTo(x + (bx + dx) * S, by - dy * S); c.lineTo(x + bx * S, by - 3 * S); c.closePath(); c.fillStyle = '#8fd8ff'; c.globalAlpha = st; c.fill(); c.globalAlpha = 1 };
  sp(-5, -3, 22, 3.6); sp(1, 1, 30, 4.4); sp(6, 4, 19, 3.2);
  LIGHTS.push({ x, y: by - 10 * S, r: 26 * S, c: 'cyan', a: .5 * st });
}

/* —— 四条腿的：荒原狼、刺鬃野猪、晶化野猪。和人一样是一副骨架按朝向转过去再投影 —— */
const BEAST = {
  wolf: { len: 14.5, sh: 21.5, hip: 19.5, w: 4.5, chest: 6.2, head: 4.5, snout: 8.5, leg: 2, tail: 14, ear: 5, neck: 5.5, fur: pal('#615d58', .56, 1.32), under: '#8d877c', eye: '#ffd060' },
  boar: { len: 16, sh: 19.5, hip: 17, w: 7.2, chest: 8.8, head: 6.4, snout: 7, leg: 2.5, tail: 5, ear: 3, fur: pal('#54402f', .56, 1.3), under: '#6e5946', eye: '#e06a48', tusk: 1, mane: '#2a2018' },
  cboar: { len: 16, sh: 19.5, hip: 17, w: 7.2, chest: 8.8, head: 6.4, snout: 7, leg: 2.5, tail: 5, ear: 3, fur: pal('#443f50', .56, 1.35), under: '#5a556a', eye: CYE, tusk: 1, mane: '#24222c', cry: 3 },
  bigboar: { len: 16.5, sh: 20.5, hip: 18, w: 7.8, chest: 9.6, head: 6.8, snout: 7, leg: 2.8, tail: 5, ear: 3, fur: pal('#3d3948', .56, 1.38), under: '#565166', eye: CYE, tusk: 2, mane: '#201e28', cry: 5 },
};
function drawBeast(c, x, y, kind, o) {
  const B = BEAST[kind], S = o.s || 1, a = o.a, ca = Math.cos(a), sa = Math.sin(a), t = o.t || 0, ph = (o.walk || 0) * 1.25, mv = o.mv || 0, act = o.act, at = o.at === undefined ? 9 : o.at, W = o.wind || 1.2;
  let lunge = 0, dip = 0, crouch = 0, rear = 0, shake = 0;
  if (act === 'atk' && at < .36) { lunge = Math.sin(at / .36 * PI) * 6; dip = -lunge * .2 }
  else if (act === 'charge') { if (at < W) { const e = Math.min(1, at / .35); crouch = e * 3.5; dip = e * 4; shake = Math.sin(t * 40) * .6 * e } else if (at < W + .3) lunge = 5 }
  else if (act === 'spin' || act === 'cast') { if (at < W) rear = Math.min(1, at / (W * .7)); else if (at < W + .25) { rear = 0; crouch = 3 * (1 - (at - W) / .25) } }
  else if (act === 'raise' && at < .6) { crouch = Math.sin(at / .6 * PI) * 4; dip = crouch }
  else if (act === 'stag' && at < 1.2) { shake = Math.sin(t * 30) * 1.2; dip = 3 }
  const bob = Math.sin(ph * 2) * .9 * mv + Math.sin(t * 2 + (o.idx || 0)) * .3 * (1 - mv) - crouch;
  const P = (f, r, u) => [x + shake + (f * ca - r * sa) * S, y + ((f * sa + r * ca) * KY - Math.max(0, u)) * S, f * sa + r * ca];
  const hipF = -B.len + lunge * .4, shF = B.len * .78 + lunge, hipU = B.hip + bob, shU = B.sh + bob + rear * 9, hdF = shF + B.head + 3 + lunge * .3, hdU = shU + (B.neck === undefined ? -1 : B.neck) - dip + rear * 5;
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .9 * S;
  const legs = [[shF - 1.5, 1, 0, shU], [shF - 1.5, -1, PI, shU], [hipF + 1.5, 1, PI, hipU], [hipF + 1.5, -1, 0, hipU]].map(([f, sd, p0, top], i) => {
    const p = ph + p0, front = i < 2, sw = Math.sin(p) * 6 * mv, lift = Math.max(0, Math.cos(p)) * 4.5 * mv + (front ? rear * 10 : 0), r = sd * B.w * .78;
    return { top: P(f, r, top - B.chest * .5), mid: P(f + sw * .4 + (front ? 1.2 : -3.6), r, (top - B.chest * .5) * .5 + lift * .6), foot: P(f + sw + (front ? rear * 3 : 0), r, lift), z: f * sa + r * ca };
  });
  const drawLeg = g => { limb(c, g.top[0], g.top[1], g.mid[0], g.mid[1], B.leg * 1.5 * S, B.leg * S, B.fur.d); limb(c, g.mid[0], g.mid[1], g.foot[0], g.foot[1], B.leg * S, B.leg * .8 * S, B.fur.d) };
  const hip = P(hipF, 0, hipU), mid = P((hipF + shF) / 2, 0, (hipU + shU) / 2 - .6), sh = P(shF, 0, shU), hd = P(hdF, 0, hdU), sn = P(hdF + B.snout, 0, hdU - 2.6 - dip * .3);
  const drawTail = () => { const sway = Math.sin(t * 3 + ph) * 2.5; if (B.tail > 8) { const t1 = P(hipF - B.tail * .55, sway * .5, hipU - 3 - mv * 2), t2 = P(hipF - B.tail, sway, hipU - 9 + mv * 4); limb(c, hip[0], hip[1], t1[0], t1[1], 2.2 * S, 2.6 * S, B.fur.b); limb(c, t1[0], t1[1], t2[0], t2[1], 2.6 * S, 1 * S, B.fur.b, B.fur.l) } else { const t1 = P(hipF - B.tail, sway, hipU + 3); seg(c, hip, t1, 1.6 * S, INK); seg(c, hip, t1, .9 * S, B.fur.b); c.strokeStyle = INK; c.lineWidth = .9 * S } };
  const drawBody = () => {
    limb(c, hip[0], hip[1], mid[0], mid[1], B.w * S, B.w * 1.05 * S, B.fur.b, B.fur.l); limb(c, mid[0], mid[1], sh[0], sh[1], B.w * 1.05 * S, B.chest * S, B.fur.b, B.fur.l);
    c.fillStyle = 'rgba(0,0,0,.24)'; c.beginPath(); c.ellipse(mid[0] + 1 * S, mid[1] + B.w * .55 * S, (Math.abs(ca) * B.len * .8 + 3) * S, B.w * .5 * S, 0, 0, TAU); c.fill();
    if (B.mane) { c.fillStyle = B.mane; for (let i = 0; i < 7; i++) { const k = i / 6, q = P(lerp(hipF + 3, shF + 2, k), 0, lerp(hipU, shU, k) + lerp(B.w, B.chest, k) - 1), h = (3 + k * 3.5 + Math.sin(i * 2.1) * .8) * S; c.beginPath(); c.moveTo(q[0] - 1.8 * S, q[1] + 1 * S); c.lineTo(q[0] - ca * 1.5 * S, q[1] - h); c.lineTo(q[0] + 1.8 * S, q[1] + 1 * S); c.closePath(); c.fill() } }
    if (B.cry) for (let i = 0; i < B.cry; i++) { const k = (i + .5) / B.cry, q = P(lerp(hipF + 2, shF, k), (i % 2 ? 1 : -1) * B.w * .3, lerp(hipU, shU, k) + lerp(B.w, B.chest, k) - 1.5), h = (8 + (i * 37 % 7)) * S, w = (2.4 + (i % 3) * .5) * S, dx = ((i * 13) % 5 - 2) * .7 * S; c.beginPath(); c.moveTo(q[0] - w, q[1]); c.lineTo(q[0] + dx, q[1] - h); c.lineTo(q[0] + w, q[1]); c.closePath(); c.fillStyle = '#4a3f8c'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(q[0] - w, q[1]); c.lineTo(q[0] + dx, q[1] - h); c.lineTo(q[0] - w * .1, q[1]); c.closePath(); c.fillStyle = '#8fd8ff'; c.fill(); if (i % 2 === 0) LIGHTS.push({ x: q[0], y: q[1] - h * .6, r: 15 * S, c: 'cyan', a: .5 }) }
  };
  const drawHead = () => {
    limb(c, sh[0], sh[1] - B.chest * .25 * S, hd[0], hd[1], B.chest * .78 * S, B.head * S, B.fur.b, B.fur.l); limb(c, hd[0], hd[1], sn[0], sn[1], B.head * .86 * S, B.head * (B.tusk ? .56 : .36) * S, B.fur.b, B.fur.l);
    c.beginPath(); c.arc(sn[0], sn[1], B.head * (B.tusk ? .34 : .22) * S, 0, TAU); c.fillStyle = '#16120f'; c.fill();
    for (const sd of [1, -1]) {
      const e0 = P(hdF - 1.5, sd * B.head * .62, hdU + B.head * .7), e1 = P(hdF - 3, sd * B.head * .9, hdU + B.head * .7 + B.ear); c.beginPath(); c.moveTo(e0[0] - 1.6 * S, e0[1] + 1 * S); c.lineTo(e1[0], e1[1]); c.lineTo(e0[0] + 1.6 * S, e0[1] + 1 * S); c.closePath(); c.fillStyle = B.fur.d; c.fill(); c.stroke();
      const ey = P(hdF + 2.4, sd * B.head * .6, hdU + 1.2); if (ey[2] - hd[2] > -B.head * .5 || Math.abs(ca) > .5) { c.fillStyle = B.eye; c.beginPath(); c.arc(ey[0], ey[1], 1.05 * S, 0, TAU); c.fill(); if (B.cry) LIGHTS.push({ x: ey[0], y: ey[1], r: 6 * S, c: 'cyan', a: .8 }) }
      if (B.tusk) { const k0 = P(hdF + B.snout * .6, sd * B.head * .5, hdU - 3.4), k1 = P(hdF + B.snout * .9, sd * B.head * .8, hdU + (B.tusk > 1 ? 3 : 1)); seg(c, k0, k1, 2 * S, INK); seg(c, k0, k1, 1.1 * S, B.cry ? '#bfeaff' : '#e8e0cc'); c.strokeStyle = INK; c.lineWidth = .9 * S }
    }
  };
  for (const g of legs) if (g.z < 0) drawLeg(g);
  if (sa >= -.15) { drawTail(); drawBody(); for (const g of legs) if (g.z >= 0) drawLeg(g); drawHead() } else { drawHead(); drawBody(); for (const g of legs) if (g.z >= 0) drawLeg(g); drawTail() }
}

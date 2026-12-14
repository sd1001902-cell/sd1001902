const W = 1300, H = 760, c = ART_CV(W, H, '#3a362f');
const lab = (s, x, y) => { c.font = '12px sans-serif'; c.fillStyle = '#d8cfbd'; c.textAlign = 'center'; c.fillText(s, x, y) };
const sh = (x, y, r) => { c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, y, r, r * .5, 0, 0, 7); c.fill() };
const row = (y, list) => list.forEach(([n, o], i) => { const x = 110 + i * 180; sh(x, y, 60); drawGolem(c, x, y, Object.assign({ s: 1, a: 0, t: 1.3, act: '', at: 9, mv: 0, walk: 0 }, o)); lab(n, x, y + 22) });
row(200, [['站', {}], ['走', { mv: 1, walk: 2.2 }], ['走2', { mv: 1, walk: 5 }], ['出拳·抬', { act: 'atk', at: .3 }], ['出拳·砸', { act: 'atk', at: .47 }], ['横扫·蓄', { act: 'cleave', at: 1.1, wind: 1.4 }], ['横扫·出', { act: 'cleave', at: 1.52, wind: 1.4 }]]);
row(430, [['震荡读条', { act: 'cast', bc: { id: 'cast', t: 2.2, dur: 3 } }], ['光束', { act: 'cast', bc: { id: 'beam', t: 3, dur: 8.6 } }], ['崩解', { act: 'cast', bc: { id: 'summon', t: 1.5, dur: 2.2 } }], ['充能', { act: 'raise', at: .45 }], ['被打断', { act: 'stag', at: .6 }], ['狂暴', { enr: 1 }], ['朝左', { a: Math.PI }]]);
row(660, [['倒 .3', { dead: .3 }], ['倒 .6', { dead: .6 }], ['倒 1', { dead: 1 }]]);
// 对比：人物、凶兽、裂片
{ const y = 660; let x = 620; sh(x, y, 16); drawHuman(c, x, y, mkLook('warrior', 'human', 'seal', 1), { a: 0, t: 1, s: 1 }); x += 60; sh(x, y, 16); drawHuman(c, x, y, mkLook('mage', 'qingqiu', 'star', 1), { a: Math.PI, t: 1, s: 1 });
  x += 110; sh(x, y, 40); drawDyBoss(c, x, y, 'zhuyan', { s: 1.15, dir: 1, t: 1 }); x += 110; sh(x, y, 16); drawShard(c, x, y, { s: 1, t: 1, idx: 1 }); x += 50; drawShard(c, x, y, { s: 1, t: 1, idx: 2, mv: 1, walk: 1.5 }); x += 50; drawShard(c, x, y, { s: 1, t: 1, idx: 2, stun: 1 }); x += 90; sh(x, y, 30); drawShard(c, x, y, { s: 2.3, t: 1, idx: 3 }); x += 110; drawDy(c, x, y, 'heju', { s: 1.02, dir: 1, t: 1 }); }
ART_LIGHTS(c);

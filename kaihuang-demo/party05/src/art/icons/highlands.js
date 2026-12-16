  /* ================= 第三轮（卯）：涿鹿之野精英、北极天柜的图标 =================
     跟身上（29b_wear.js「涿鹿之野精英、北极天柜」一段）一套颜色、一套标志物：洪彘 黄鬃、赤尾、彘牙、平鼻；巴蛇 白皮朱斑、象牙；龙螭 墨紫、暗铜、骨白角；九凤 深蓝、金、人面鸟、火。 */
  const ZHI = { tusk: '#f2e6c8', tuskD: '#cdb88a', gold: '#d9a514', goldD: '#7a5a18', muz: '#e9c3a4' };
  const itusk2 = (x, y, a, k) => T(x, y, a, k, () => { S('M-2.4 0Q-3.4 -8 3 -13Q1.2 -7 2.4 0Z', ZHI.tusk, 1 / k); F('M.6 0Q.2 -7 3 -13Q1.2 -7 2.4 0Z', ZHI.tuskD) });      // 一枚粗弯的彘牙（尖朝上）
  const ispot = (x, y, r) => { E(x, y, r, r, '#c8322a', .5); E(x - r * .3, y - r * .3, r * .32, r * .32, '#f08a7a', 0) };      // 巴蛇的朱红圆斑
  const ichi = d => { L(d, K, 3.2); L(d, '#f2c452', 2); L(d, '#6a4a86', 1) };      // 金线勾边的螭身
  const iboar = () => T(-4.4, 4.4, 0, .82, () => { E(0, 0, 8.6, 9.6, ZHI.goldD, 1.3); for (let i = 0; i < 18; i++) { const a = i * TAU / 18; L('M' + Math.cos(a) * 7 + ' ' + Math.sin(a) * 7.9 + 'L' + Math.cos(a) * 8.6 + ' ' + Math.sin(a) * 9.6, ZHI.gold, 1) } for (const sg of [-1, 1]) S('M' + sg * 1.4 + ' 1.6Q' + sg * 5 + ' 2 ' + sg * 4.6 + ' -3.2Q' + sg * 3.6 + ' .4 ' + sg * 1.2 + ' -.2Z', ZHI.tusk, .9); E(0, 1, 2, 2.2, ZHI.muz, .9); E(-.6, 1, .35, .45, K, 0); E(.6, 1, .35, .45, K, 0) });      // 野猪皮圆盾
  Object.assign(ITEM_ART, {
    /* —— 涿鹿之野 · 三只精英 —— */
    b_shukui: it => { bglow(); arc(0, 3, 6, 0, TAU, K, 5.6); arc(0, 3, 6, 0, TAU, '#b8864a', 3.2); arc(0, 3, 6.8, PI * .9, PI * 1.6, '#e8c080', 1.1); for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + .4; E(Math.cos(a) * 6, 3 + Math.sin(a) * 6, .5, .5, '#7a5226', 0) } E(0, -4.2, 3.6, 2.6, '#c8964a', 1.1); E(-1, -5, 1.4, .8, '#f0d090', 0); L('M-2.4 -4.2H2.4', '#7a5226', .7); gem(5.4, -5, 1.3) },      // 戍魁的盾钉：一颗大铜钉锤弯成一圈，钉帽还在
    b_heyu: it => { bglow(); cord('#8a6a2a'); itusk2(.4, 10.4, -.3, 1); fur(-3.6, 3.6, -2.4, ZHI.gold, 4); for (const [x, y] of [[-1.6, 5.4], [1.8, 7.6], [-.6, 9.6]]) T(x, y, .3, .28, () => shard(0, 0, 0, 1, '#ffffff', '#c8e4ec')); S('M4.6 -1.6Q5.6 0 4.6 .8Q3.6 0 4.6 -1.6Z', '#9fe4f4', .5); gem(-5, 6, 1.3) },      // 洪彘的獠牙：一枚弯彘牙，牙根一撮黄鬃，牙上结着白白的盐粒
    b_mafu: it => { bglow(); cord('#5a3a14'); bell(0, 3.4, 1.05, '#c8964a', '#8a5a26'); for (const x of [-3, 0, 3]) L('M' + (x - .8) + ' 1L' + (x + .8) + ' 2.6', '#1a1410', 1); for (const r of [3, 5]) { arc(-6.4, 5, r, PI * .75, PI * 1.25, '#f4ecd8', .9); arc(6.4, 5, r, -PI * .25, PI * .25, '#f4ecd8', .9) } gem(0, -4.6, 1.2) },      // 啼虎的铜铃：铜铃上几道虎纹，摇起来两边一圈圈声纹（像小孩哭）
    /* —— 涿鹿之野 · 洪彘五把兵器（任务奖励） —— */
    b_z9_staff: it => { bglow(); T(-6.4, 8, .6, 1.08, () => { LL('M0 6V-8', ZHI.tusk, 1.8); fur(-3.2, 3.2, -7.4, ZHI.gold, 5); T(0, -9.2, -.15, 1, () => { S('M-4.6 1.6Q-5.6 -4.4 0 -4.8Q5 -4.8 7 -1.4L7.8 .4L6.4 2.2L-1.8 3.2Z', ZHI.tusk, 1); E(7.2, .6, 1.1, 1.3, '#d8c8a8', .7); E(7, .2, .28, .28, K, 0); E(7.5, .8, .28, .28, K, 0); E(1.4, -1.6, 1.3, 1.1, K, 0); E(1.4, -1.6, .4, .4, '#ffe9a0', 0); S('M4.6 2Q5.2 5.4 2.4 6.2Q3.8 4.6 3.2 2.2Z', '#fff8e8', .7) }); itassel(1.6, -6.4, -.3, 5); E(0, 6.6, 1.4, 1.4, ZHI.goldD, .9) }); gem(5.6, -5.4, 1.4) },      // 洪彘骨杖：杖头一只彘头骨（平鼻、一枚獠牙），颈下黄鬃，垂一束赤尾毛
    b_z9_bow: it => { bglow(); T(-1.6, 0, -.2, 1.16, () => { c.beginPath(); c.moveTo(-3, -9.4); c.quadraticCurveTo(7, -5, 2.4, 0); c.quadraticCurveTo(7, 5, -3, 9.4); c.strokeStyle = K; c.lineWidth = 3.6; c.stroke(); c.strokeStyle = tone(ZHI.gold); c.lineWidth = 2; c.stroke(); for (const sg of [-1, 1]) S('M-3 ' + sg * 9 + 'Q-5.4 ' + sg * 10.6 + ' -4.2 ' + sg * 13 + 'Q-3.6 ' + sg * 11 + ' -1.4 ' + sg * 9.6 + 'Z', ZHI.tusk, .7); L('M-3 -9.4V9.4', '#efe6d0', .8); fur(1.2, 4, 2.4, ZHI.gold, 3); itassel(4, 2.4, -.2, 4.6) }); gem(1.2, -1, 1.3) },      // 洪彘筋弓：黄褐弓臂，两头弓梢是獠牙，握把裹黄鬃、垂赤尾毛
    b_z9_dagger: it => { bglow(); for (const [x, a] of [[5.4, -.72], [-5.4, .72]]) T(x, 7.6, a, 1.05, () => { itusk2(0, -1, 0, 1); fur(-2.8, 2.8, -.4, ZHI.gold, 4); S('M-1 .4H1V4.2H-1Z', ZHI.goldD, .9) }); gem(0, 5.6, 1.4) },      // 洪彘双牙：两枚粗弯的彘牙做刃，牙根一圈黄鬃
    b_z9_sword: it => { bglow(); iboar(); T(-5.4, 8.6, .78, 1.1, () => { const d = 'M-2 0V-12.4Q-.8 -16.4 3 -16.8L2.6 0Z'; S(d, '#d8d4c8', 0); F('M.8 0V-16.6Q2 -16.8 3 -16.8L2.6 0Z', '#a8a49a'); S(d, null, 1); for (let y = -2.4; y > -12; y -= 1.6) L('M-2 ' + y + 'L-3.6 ' + (y - .8), ZHI.gold, .9); for (const sg of [-1, 1]) S('M' + sg * .8 + ' -.4Q' + sg * 4.4 + ' 0 ' + sg * 4.6 + ' -4.2Q' + sg * 3.2 + ' -2 ' + sg * .8 + ' -2Z', ZHI.tusk, .8); S('M-1 .4H1V4.4H-1Z', ZHI.goldD, .9) }); gem(-5.4, 8.6, 1.2) },      // 洪彘獠刃：宽厚的砍刀，刀背一溜黄鬃，护手两枚獠牙；配野猪皮圆盾
    b_z9_mace: it => { bglow(); iboar(); T(-4.4, 9.4, .72, 1, () => { LL('M0 6V-8', '#5a3a1a', 1.7); T(0, -12.6, .1, 1, () => { for (const x of [-3.6, 1]) S('M' + (x - 1.4) + ' -3.4L' + x + ' -7.4L' + (x + 1.6) + ' -3.6Z', ZHI.gold, .8); S('M-5.4 2.6C-6.4 -3 -2 -4.6 0 -4.6C4 -4.6 6 -2 7.6 -.6V2.2L3.6 3.8C0 5 -4 4.6 -5.4 2.6Z', ZHI.gold, 1.1); E(7.4, .8, 1.4, 1.7, ZHI.muz, .8); E(7.2, .3, .3, .35, K, 0); E(7.7, 1.2, .3, .35, K, 0); E(3, -1.6, .8, .6, '#fff8e8', .5); E(3.2, -1.6, .35, .45, K, 0); S('M5.4 3.2Q6.4 6 4.2 7Q4.8 5.2 4.4 3.6Z', ZHI.tusk, .7) }) }); gem(5.6, -5, 1.3) },      // 洪彘首槌：槌头一只洪彘的头，黄鬃、平鼻、獠牙；配野猪皮圆盾
    /* —— 北极天柜 · 巴蛇 —— */
    tg1_chest: it => { bglow(); gen(it, { m: bm('#ece6da', '#bdb4a2', '#c8322a'), L: 4, alt: 0, gem: 0 }); for (let i = 0; i < 5; i++) ispot(i % 2 ? 1.2 : -.6, -6 + i * 3.6, 1.4 - i * .1); for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) arc(sx * 9.4, -2 + i * 1.4, 1, 0, PI, '#8ab0b0', .8); S('M-4 -10L-3 -12.4H3L4 -10Z', '#ece6da', .9); L('M-3 -12.2H3', '#c8322a', .6); gem(4.4, 7, 1.3) },      // 巴蛇蜕袍：白皮长袍，一溜朱红圆斑，袖口一圈半透明的鳞，立领像蛇颈
    tg1_chest2: it => { bglow(); for (const sx of [-1, 1]) T(sx * 8.4, -8.6, sx < 0 ? -2.4 : -.7, 1, () => S('M0 -1.3Q4.6 -1.6 7 1.2Q4 .2 0 1.3Z', '#f2ead6', .9)); gen(it, { m: bm('#b8b2a8', '#8a847a', '#c8322a'), L: 3, alt: 1, gem: 0 }); for (const d of ['M-6 -6L6 6', 'M6 -6L-6 6']) { L(d, K, 2.6); L(d, '#c8322a', 1.3) } E(0, 0, 1.3, 1.1, '#c8322a', .7); for (const dx of [-1, 1]) S('M' + (dx - .5) + ' 1L' + dx + ' 4.4L' + (dx + .5) + ' 1Z', '#fff8e8', .5); gem(0, -8, 1.3) },      // 食象皮甲：灰白象皮，肩头一截象牙，胸口朱红蛇皮绳交叉、坠两枚蛇牙
    tg1_chest3: it => { bglow(); gen(it, { m: bm('#e4e8ec', '#a8b0b8', '#c8322a'), L: 4, alt: 1, gem: 0 }); for (let i = 0; i < 4; i++) { const y = -6 + i * 4, d = 'M-8 ' + (y + 1.4) + 'Q0 ' + (y - 1.6) + ' 8 ' + y; L(d, K, 2.6); L(d, '#eef2f6', 1.4); L('M-8 ' + (y + 2.1) + 'Q0 ' + (y - .9) + ' 8 ' + (y + .7), '#c8322a', .5) } E(0, -.4, 2.2, 1.8, '#c8322a', .9); E(0, -.4, .5, 1.3, K, 0); E(-.7, -1, .45, .35, '#ffb0a0', 0); gem(6.6, -8.6, 1.2) },      // 盘鳞胸甲：一圈圈白钢甲片盘上去，片缘描朱红，正心一枚蛇眼红玛瑙
    tg1_feet: it => { bglow(); gen(it, { m: bm('#ece6da', '#bdb4a2', '#c8322a'), L: 3, alt: 0, gem: 0 }); L('M-6.6 8.4H11', '#dfe8e4', 2); for (let i = 0; i < 5; i++) arc(-5 + i * 3.4, 8.6, 1.2, 0, PI, '#8aa0a0', .6); iswirl(4, 3, 2.6, '#c8322a', 1); E(6.2, 1.4, .7, .6, '#c8322a', 0); gem(-1.6, -6, 1.3) },      // 伏听软履：白布软鞋，鞋面一条盘起来的小红蛇，鞋底一层细鳞
    tg1_feet2: it => { bglow(); gen(it, { m: bm('#9a5a2a', '#6a3a1a', '#f2ead6'), L: 3, alt: 1, gem: 0 }); for (let i = 0; i < 3; i++) { E(-5.4, -5 + i * 3.2, 1.1, 1.3, null, 1.8); arc(-5.4, -5 + i * 3.2, 1.2, 0, TAU, '#f2ead6', .9) } S('M7 1.6Q11.6 2 11 6.4H7.4Z', '#f2ead6', .8); gem(0, -6, 1.3) },      // 象骨皮靴：赭色长靴，靴筒一排象骨小环，靴尖包一块白骨
    tg1_feet3: it => { bglow(); gen(it, { m: bm('#e4e8ec', '#a8b0b8', '#c8322a'), L: 4, alt: 0, gem: 0 }); for (let i = 0; i < 3; i++) { const y = -5 + i * 3, d = 'M-3.4 ' + (y + 1.4) + 'L2.6 ' + (y - .6); L(d, K, 2.2); L(d, '#eef2f6', 1.1); L('M-3.4 ' + (y + 2) + 'L2.6 ' + y, '#c8322a', .5) } S('M-4 3Q-8 3.4 -9.4 -.6Q-6.6 2 -4 1.2Z', '#c8322a', .8); gem(5, 4.6, 1.2) },      // 绞鳞战靴：白钢战靴，螺旋鳞甲往上绕，鞋跟一只朱红的蛇尾尖
    tg1_ring: it => { bglow(); arc(0, 3, 6, 0, TAU, K, 5.8); arc(0, 3, 6, 0, TAU, '#f2ead6', 3.4); arc(0, 3, 6.8, PI * .9, PI * 1.6, '#fffaf0', 1); for (let i = 0; i < 14; i++) { const a = i * TAU / 14; L('M' + Math.cos(a) * 5.2 + ' ' + (3 + Math.sin(a) * 5.2) + 'L' + Math.cos(a + .12) * 6.6 + ' ' + (3 + Math.sin(a + .12) * 6.6), 'rgba(140,120,90,.5)', .5) } E(0, -4.2, 3, 2.4, '#e8dcc4', 1); iswirl(0, -4.2, 2.2, '#c8322a', .9); E(1.4, -4.8, .5, .4, '#c8322a', 0); gem(5.4, -5.4, 1.2) },      // 三岁骨环：象骨指环，一道道蚀痕，顶上刻一条小盘蛇
    /* —— 北极天柜 · 龙螭 —— */
    tg2_legs: it => { bglow(); gen(it, { m: bm('#3e2a4e', '#24182e', '#f2c452'), L: 3, alt: 0, gem: 0 }); ichi('M-7.4 -7Q-4.6 -4 -7 -1Q-9 2 -6.6 5'); ichi('M7.4 -7Q4.6 -4 7 -1Q9 2 6.6 5'); for (const sx of [-1, 1]) { E(sx * 7.4, -7.4, 1.3, 1, '#f2c452', .6); arc(sx * 6.6, 6.2, 1.2, PI, TAU * 1.2, '#f2c452', .9) } gem(0, -8.6, 1.4) },      // 螭纹长裤：墨紫长裤，两腿外侧一条金线勾边的螭往下爬，尾巴在脚踝卷个圈
    tg2_legs2: it => { bglow(); for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { const y = -7 + i * 3; S('M' + sx * 8 + ' ' + (y - 1) + 'L' + sx * 11 + ' ' + (y - 2.6) + 'L' + sx * 8.4 + ' ' + (y + 1.2) + 'Z', '#5a4a40', .6) } gen(it, { m: bm('#3a2a22', '#221812', '#8a2420'), L: 3, alt: 1, gem: 0 }); L('M-5 0V3M5 0V3', '#c8322a', 1.1); gem(0, -8.6, 1.4) },      // 翻鳞皮裤：黑褐硬皮裤，两边缝满倒竖的尖鳞，膝后一道暗红的缝
    tg2_legs3: it => { bglow(); gen(it, { m: bm('#7a5a3a', '#4e3624', '#ece4d0'), L: 4, alt: 0, gem: 0 }); for (const sx of [-1, 1]) { const x = sx * 5; for (const h of [-1, 1]) S('M' + (x + h * .9) + ' -1.4Q' + (x + h * 2.6) + ' -3.8 ' + (x + h * 1.4) + ' -5Q' + (x + h * 1.6) + ' -3.4 ' + (x + h * .2) + ' -1.8Z', '#ece4d0', .6); E(x, 0, 2.6, 2.3, '#8a6a46', .9); E(x + .6, 1.1, 1.1, .6, K, 0); E(x - .8, -.6, .45, .4, '#f2c452', 0); E(x + 1.2, -.6, .45, .4, '#f2c452', 0) } L('M-5 3V6M5 3V6', '#8a2420', 1); gem(0, -8.6, 1.4) },      // 蟠螭腿铠：暗铜腿甲，护膝一只蜷着的螭首、两只骨白弯角，接缝一线暗红
    tg2_hands: it => { bglow(); gen(it, { m: bm('#eef0f4', '#c4c8d0', '#c8322a'), L: 3, alt: 0, gem: 0 }); for (const [x, y] of [[-3.1, -9.2], [-.4, -10.4], [2.2, -9.8], [4.8, -7.8]]) E(x, y + .6, 1.2, 1, '#3e2a4e', 0); L('M-2.4 -4.6V1.6M-2.4 -3.2L0 -4.4M-2.4 -1L.4 -2.2M-2.4 1.2L1.2 -.4', '#c8322a', .9); S('M1.6 -.4H4.2V2.2H1.6Z', '#f2c452', .7); L('M2.4 .4H3.4M2.9 .4V1.6', '#8a5a1a', .5); gem(0, 7, 1.3) },      // 镇符手套：月白绸手套，朱砂镇龙符，手背一枚金色小印，指尖墨紫
    tg2_hands2: it => { bglow(); gen(it, { m: bm('#2a2626', '#161414', '#ece4d0'), L: 3, alt: 1, gem: 0 }); for (const [x, y] of [[-3.1, -9.2], [-.4, -10.4], [2.2, -9.8], [4.8, -7.8]]) T(x, y, .1, 1, () => iclaw(3.4, '#ece4d0')); for (let i = 0; i < 4; i++) S('M' + (-6.4 + i * 1.6) + ' ' + (2.6 - i * 1.8) + 'L' + (-9.4 + i * 1.6) + ' ' + (.6 - i * 1.8) + 'L' + (-6 + i * 1.6) + ' ' + (1 - i * 1.8) + 'Z', '#3a3434', .6); gem(1, 6.6, 1.3) },      // 螭爪护手：黑皮护手，四指套骨白的弯爪尖，手背一溜黑刺
    tg2_hands3: it => { bglow(); gen(it, { m: bm('#7a5a3a', '#4e3624', '#ece4d0'), L: 4, alt: 0, gem: 0 }); E(.4, -1, 3, 2.6, '#8a6a46', 1); E(.6, .3, 1.6, .9, K, 0); for (const sx of [-1, 1]) { E(.4 + sx * 1.3, -2, .5, .45, '#f2c452', 0); S('M' + (.4 + sx * .6) + ' -.4L' + (.4 + sx * .5) + ' .9L' + (.4 + sx * .2) + ' -.3Z', '#ece4d0', 0) } for (let i = 0; i < 5; i++) arc(-4.4 + i * 2.2, 6.4, 1.1, 0, PI, '#ece4d0', .6); gem(5, 4, 1.2) },      // 龙吟铁手：暗铜铁手甲，手背一张张嘴的螭脸，护腕一圈细鳞
    tg2_trk: it => { bglow(); cord('#5a4a6a'); glow(0, 4, 10, '200,230,255', .5); E(0, 4, 6, 6, '#e8b070', 0); c.beginPath(); c.arc(0, 4, 6, -PI / 2, PI / 2); c.closePath(); c.fillStyle = tone('#9ad0f0'); c.fill(); E(0, 4, 6, 6, null, 1.2); c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i * .38, r = 4.6 * (1 - i / 30); i ? c.lineTo(Math.cos(a) * r, 4 + Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, 4 + Math.sin(a) * r) } c.strokeStyle = tone('#eafcf6'); c.lineWidth = 1.1; c.stroke(); E(-2.4, 1.2, 1.4, 1, '#ffffff', 0); gem(0, -4.6, 1.2) },      // 温凉龙珠：一半温一半凉的珠子，里面一缕青白的光在转
    /* —— 北极天柜 · 九凤 —— */
    tg3_staff: it => { bglow(); T(-6.4, 8, .6, 1.08, () => { LL('M0 6V-8', '#1e3a7a', 1.8); L('M-1 4Q1 2 -1 0Q1 -2 -1 -4Q1 -6 -.6 -7.4', '#4a7ad8', .7); L('M1 4Q-1 2 1 0Q-1 -2 1 -4', '#f2c452', .7); glow(0, -12.6, 7, '255,200,90', .8); for (let i = 0; i < 9; i++) { const a = -PI / 2 + i * TAU / 9; T(Math.cos(a) * 4.4, -12.6 + Math.sin(a) * 4.4, a - PI / 2, 1, () => { E(0, .3, 1.05, 1.15, '#1e3a7a', .6); E(0, .4, .6, .65, '#f2d4b0', 0); S('M-.35 -.6L0 -1.7L.35 -.6Z', '#f2c452', 0) }) } E(0, -12.6, 2.4, 2.4, '#f2c452', .9); E(0, -12.6, 1.4, 1.4, '#fff0b0', 0); E(0, 6.6, 1.4, 1.4, '#f2c452', .9) }) },      // 九凤衔日杖：九只小人面鸟首围成一圈衔着一轮金日
    tg3_bow: it => { bglow(); T(-1.6, 0, -.2, 1.16, () => { for (const sg of [-1, 1]) for (let i = 3; i >= 0; i--) { const u = .2 + i * .2, a = 1 - u, x = a * a * 2.4 + 2 * a * u * 7 + u * u * -3, y = sg * (2 * a * u * 5 + u * u * 9.4); T(x + .4, y, PI / 2 + sg * (.4 + i * .25), 1, () => ifeather(4.8 - i * .5, 1.6, i % 2 ? '#122656' : '#1e3a7a', '#f2c452')) } c.beginPath(); c.moveTo(-3, -9.4); c.quadraticCurveTo(7, -5, 2.4, 0); c.quadraticCurveTo(7, 5, -3, 9.4); c.strokeStyle = K; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = tone('#1e3a7a'); c.lineWidth = 1.9; c.stroke(); L('M-3 -9.4V9.4', '#f2c452', 1); S('M1.2 -1.8H3.8V1.8H1.2Z', '#f4f4f0', .8); iswirl(2.5, 0, .9, '#6a8ac8', .5) }); gem(-4.4, -4, 1.2) },      // 天柜长弓：弓臂是一对张开的深蓝翅膀、羽尖描金，金弦，白云纹布缠把
    tg3_dagger: it => { bglow(); for (const [x, a, col, hi] of [[5.4, -.72, '#3a7ad8', '#bfe0ff'], [-5.4, .72, '#e8a030', '#ffe08a']]) T(x, 7.6, a, 1.05, () => { S('M-1.8 0Q-2.8 -7 0 -14Q2.8 -7 1.8 0Z', col, 1); L('M0 -1V-13', hi, .7); for (let i = 0; i < 4; i++) L('M0 ' + (-3 - i * 2.6) + 'L-1.8 ' + (-4.4 - i * 2.6), 'rgba(0,0,0,.25)', .5); S('M-2.8 0H2.8L2.2 1.4H-2.2Z', '#f2c452', .8); S('M-.9 1.4H.9V4.4H-.9Z', '#1a2440', .8); E(0, 5.6, 1.1, 1.2, '#f2d4b0', .6) }); gem(0, -8, 1.3) },      // 凤凰双翎：一把赤金（凤）一把青蓝（凰），刀身是长翎，柄尾坠小人面
    tg3_sword: it => { bglow(); T(-4.4, 4.4, 0, .82, () => { E(0, 0, 8.8, 9.8, '#1e3a7a', 1.3); for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) T(sg * 1.2, 1.4, sg * (.5 + i * .36), 1, () => ifeather(6.2 - i * .5, 1.8, i % 2 ? '#2a54a8' : '#3a6ac8', '#f2c452')); E(0, 0, 2.6, 3, '#f2c452', 1); E(-.9, -.5, .35, .3, K, 0); E(.9, -.5, .35, .3, K, 0); arc(0, 0, 7.8, 0, TAU, '#f2c452', 1) }); T(-5.4, 8.6, .78, 1.12, () => { const d = 'M-2 0V-13.4L0 -16.8L2 -13.4V0Z'; S(d, '#18264e', 0); F('M0 0V-16.8L2 -13.4V0Z', '#101a36'); S(d, null, 1); for (let i = 0; i < 7; i++) star4(Math.sin(i * 1.7) * .5, -1.6 - i * 2, i === 3 ? 1 : .7, '#f2c452'); S('M-3.6 -.6H3.6L3 1H-3Z', '#f2c452', .9); S('M-.9 1H.9V4.4H-.9Z', '#1a2440', .9); E(0, 5.2, 1.2, 1.2, '#f2c452', .8) }); gem(-5.4, 8.6, 1.2) },      // 北极天剑：夜空一样的剑身嵌七颗金星；配九凤展翼、正中金色人面的盾
    tg3_mace: it => { bglow(); T(-4.4, 4.4, 0, .82, () => { for (let i = 0; i < 14; i++) { const a = i * TAU / 14; T(Math.cos(a) * 7, Math.sin(a) * 7.8, a + PI / 2, 1, () => ifeather(3.4, 1.5, i % 2 ? '#2a54a8' : '#f2c452', i % 2 ? '#f2c452' : null)) } E(0, 0, 7.4, 8.4, '#1e3a7a', 1.3); E(0, 0, 4.6, 5.2, '#2a4a8a', .8); iflame(0, 1.6, .7, '#ff8a3a', '#ffe08a') }); T(-4.4, 9.4, .72, 1, () => { LL('M0 6V-8', '#3a2a40', 1.7); glow(0, -13, 7, '255,150,60', .7); E(0, -13, 4, 5.4, '#5a2a20', 1.1); for (let i = 0; i < 4; i++) arc(0, -16.4 + i * 2.2, 4.4, .3, PI - .3, 'rgba(0,0,0,.3)', .6); const d = 'M-.4 -18L.6 -15.4L-.4 -13.4L.8 -11L-.2 -8.2'; L(d, K, 2.2); L(d, '#ffb43a', 1.2); iflame(.2, -18.4, .38, '#ffb43a', '#fff0b0') }); gem(5.6, -5, 1.3) },      // 涅槃火槌：裂开一道缝的火茧，缝里透金红的火；配蓝金羽边圆盾
    tg3_head: it => { bglow(); for (const sx of [-1, 1]) T(sx * 6.4, -3, sx * (PI - .25), 1, () => ifeather(12, 2, sx < 0 ? '#1e3a7a' : '#4a7ad8', '#f2c452')); const d = 'M-6.4 4V-5.4Q0 -7.4 6.4 -5.4V4Q0 2.4 -6.4 4Z'; S(d, '#1e3a7a', 0); F('M1.4 -6.6Q4 -6.2 6.4 -5.4V4Q4 3 1.4 2.8Z', '#122656'); S(d, null, 1.2); L('M-6.4 2.4Q0 .8 6.4 2.4', '#f2c452', 1.2); L('M-6.2 -4.8Q0 -6.8 6.2 -4.8', '#f2c452', .9); for (let i = 0; i < 9; i++) { const x = -5.2 + i * 1.3, h = i === 4 ? 7.4 : 3.6 + (1 - Math.abs(i - 4) / 4) * 2; T(x, -6.2 + Math.abs(x) * .08, x * .05, 1, () => ifeather(h, 1.2, '#1e3a7a', '#f2c452')) } gem(0, -1.6, 1.4) },      // 九首羽冠：深蓝布冠，冠顶九支金喙羽、正中最高，两边垂蓝金长尾羽
    tg3_head2: it => { bglow(); for (let i = 0; i < 7; i++) T(3 - i * 1.7, -8.6 + Math.abs(i - 2) * .3, -.25 - i * .2, 1, () => ifeather(6.6 - i * .4, 1.8, i % 2 ? '#3a5a9a' : '#1e2a44', '#f2c452')); gen(it, { m: bm('#1e2a44', '#121a2c', '#3a5a9a'), L: 2, alt: 0, gem: 0 }); E(0, -5, 2.6, 3, '#f2c452', .9); E(0, -4.8, 1.8, 2.1, '#ffe08a', 0); E(-.9, -5.4, .35, .25, K, 0); E(.9, -5.4, .35, .25, K, 0); L('M-.6 -3.6H.6', '#8a5a1a', .6); gem(0, 2, 1.3) },      // 人面鸟盔：蓝黑硬皮盔，额前一张金色人面，盔顶往后梳一排短羽
    tg3_head3: it => { bglow(); for (const [a, l, col] of [[-.5, 8, '#b8281e'], [-.15, 9.4, '#e8502a'], [.2, 7.4, '#ffb43a']]) T(0, -9.4, a, 1, () => ifeather(l, 2.2, col, '#ffd870')); for (const sx of [-1, 1]) { const w = 'M' + sx * 6.6 + ' -1Q' + sx * 10 + ' -4 ' + sx * 12.4 + ' -6.4Q' + sx * 11.4 + ' -3.4 ' + sx * 12.4 + ' -2Q' + sx * 10.6 + ' -.6 ' + sx * 11.6 + ' 1Q' + sx * 9.4 + ' 1.4 ' + sx * 10 + ' 3Q' + sx * 8 + ' 2.4 ' + sx * 6.8 + ' 3.4Z'; S(w, '#24407a', 1); L('M' + sx * 12.4 + ' -6.4Q' + sx * 11.4 + ' -3.4 ' + sx * 12.4 + ' -2Q' + sx * 10.6 + ' -.6 ' + sx * 11.6 + ' 1Q' + sx * 9.4 + ' 1.4 ' + sx * 10 + ' 3', '#f2c452', .9) } const d = 'M-8.4 9.6V-1C-8.4 -7 -5 -10 0 -10C5 -10 8.4 -7 8.4 -1V9.6H3.6V2.6H-3.6V9.6Z'; S(d, '#24407a', 0); F('M0 -10C5 -10 8.4 -7 8.4 -1V9.6H3.6V2.6H0Z', '#162a56'); S(d, null, 1.2); F('M-3.6 2.6H3.6V9.6H-3.6Z', '#1e1814'); L('M-9 -1.4Q0 -3.4 9 -1.4', '#f2c452', 1.4); L('M-8.4 -3Q-6.6 -4 -5 -3.4Q-3.4 -4.8 -1.6 -4Q0 -4.8 1.8 -4Q3.4 -4.8 5 -3.4Q6.6 -4 8.4 -3', '#8a2418', 1.1); for (const x of [-4, 0, 4]) E(x, -5.2, .5, .4, '#3c1410', 0); gem(0, -5.4, 1.3) },      // 火迹凤翼盔：深蓝钢盔，两侧金边凤翼护颊，盔顶火红羽缨，盔沿一圈暗红火迹
  });
  // 专属造型在成品的边沿补色，避开纹章、眼和星记，普通底型已经由 gen 分层绘制。
  function inlay(it) {
    const id=it.id, sun=it.at==='plate'?cool:sunlit;
    switch (id) {
      case 'x3_head':
        F('M-7 -.4Q-6 -7 -1.5 -8.5L-3.8 -5.6L-2 -6.2L-4.6 -2ZM1.3 -8.4L3 -7.5L1.4 -7Z',sunlit);
        F('M-6.5 .3L-1 -.1Q3.4 -.5 4 -5L6 -.6L4.5 1Z',shade);break;
      case 'd3_head3':
        F('M-8.6 -3L-5 -8.6L.9 -9.1L-3.3 -6.4L-5.6 -6L-5.2 -4ZM-7.6 .6L-5.5 1L-7.1 6.5Z',cool);
        F('M-7 .6H7L7.7 8.6H6L5 3L-5.3 2.7ZM1.4 -8.9L3.9 -8.9L7.3 -4.6H3.8Z',shade);break;
      case 'q7_head':
        F('M-8 -5.6Q-4 -7 -1.7 -6.7L-5.6 -5.5ZM-7.2 4.5Q-5 7.7 -3.6 7.5L-4.5 5Z',sunlit);
        F('M6.7 4Q6 8 1.4 9L3.8 5.2L.6 4Z',shade);break;
      case 'r3_head2': case 'r3_head3': case 'q3_head3':
        F('M-8.1 -1Q-8.1 -7.1 -2.2 -8.6Q-5.6 -7 -5.6 -3.1L-6.2 -3.9ZM-7.5 4Q-5.5 3.1 -2 3.1L-6 4.6Z',sun);
        F('M3 -7.4Q7 -5.6 7.5 .4L3.6 -2L5.8 1.4L1.8 1.1Q4 -1 3 -7.4Z',shade);break;
      case 'q3_head': case 'r0_head': case 'r3_head':
        F('M-8 .3Q-6.6 -6.9 -2 -8.3Q-5.7 -4.9 -6.2 -2L-5.2 -2.7L-7 1.8L-6.9 6.7Z',sunlit);
        F('M4 -7.5Q8.4 -3.6 8.6 1L7 .3L8.5 3L6.9 8.9H5.4Q8.4 1.8 4 -7.5Z',shade);break;
      case 'r0_head2': case 'r0_head3': case 'q7_head3': case 'tg3_head3': case 'l3_head3':
        F('M-7.1 -1Q-6.3 -6 -2.2 -7.6L-4.9 -2.6L-3.4 -3.4L-5.2 -1ZM-7 2.4L-5 2.1L-6.7 7Z',sun);
        F('M3.7 -7Q7 -4.2 7 -1L3 -.8L5.3 -2.2ZM4.8 2L7.4 2.4V7.8L6.3 7L6 4L4.8 3ZM-7.4 1.5L-3.9 1.2V2.5H-7.4Z',shade);break;
      case 'tg3_head': case 'l3_head': case 'l1_head':
        F('M-5.6 -3.6L-3 -4.2L-4.5 .9L-3.3 -.6L-4 2L-5.7 2.6ZM-1.7 -4L-2.2 -2.6L-2.8 -2Z',cool);
        F('M3.8 -4L5.7 -4.4V2.3L1 1.7L3.1 .8Z',shade);break;
      case 'r4_chest': case 'r4_chest2': case 'r4_chest3':
        F('M-9.4 -6.1L-5.9 -7.8L-7.6 -4.1L-6.1 -4.6L-8.6 -2.7ZM-6 -1L-4.2 .2L-5.3 3.8L-4.4 3.2L-5.5 7Z',sun);
        F('M6.5 -7.5L9.2 -5.8L8.2 -2L6.4 -4.2ZM5.2 -2.4L6 .2V7.7H1.4L4.3 6.6Z',shade);break;
      case 'l2_hands':
        T(-6.4,6,-1.15,1.9,()=>{
          F('M1.5 -.5Q3.8 -1.9 5.6 -1.6L3.2 -.8L4.1 -.9L2.5 -.1Z',sunlit);
          F('M.4 .1Q2.3 1.6 4.4 1.4L4.1 .7L5.9 2.1L3 2L.4 1.3Z',shade)
        });break;
      case 'q4_hands3': case 'q5_hands3': case 'r1_hands3':
        F('M-5 -4L-3.4 -6L-3.9 -1.2L-2.6 -2.2L-3 .4H-5ZM-4.6 3L-2.5 3L-5.3 8L-5.4 6Z',cool);
        F('M-4.6 1H4.7V-3L6 .8H-4.6ZM-5 2.3H5L6.2 8.6H2L4.5 7L3 3.7H-3.8Z',shade);break;
      case 'q4_hands': case 'q4_hands2': case 'q5_hands': case 'q5_hands2': case 'r7_hands2': case 'r6_hands3': case 'r1_hands': case 'r1_hands2':
        F('M-3.8 -7.1L-2.4 -7.7L-3.1 -3.5ZM-1.5 -8L-.3 -8.8L-1.1 -5ZM-7.6 -2.5L-5.1 -.7L-3.1 -1.4L-4.4 .8ZM-4.3 2L-2.5 3.2L-4 6.9Z',sun);
        F('M2 -4.5L4.7 -6L4.4 -.9L2.4 -2.2L1 -1L2.8 -3.2ZM4.3 1L4.3 7.6L-3.6 7.6L2.4 6Z',shade);break;
      case 'r5_legs': case 'r2_legs': case 'r2_legs2': case 'r2_legs3': case 'r6_legs2': case 'q2_legs': case 'q2_legs2': case 'q2_legs3':
        F('M-7.5 -6.8H7.6L7.9 -3.4L5.5 -5.2H2.1L3.3 -2.5L0 -4.2L-2.8 -.7L-1.7 -5ZM-3 -1L-2.6 2L-3.8 4.5H-6.3L-4 3.1ZM3.7 .7L5 3.8L8 3.3L7.9 5.2H3.8Z',shade);
        F('M-7.3 -9.5H-3L-5.3 -8.4H-7.5ZM-7.3 -5.6L-5.1 -5.2L-6.3 -.7L-5.7 -1L-7.8 3ZM1.3 -5.1L3 -5.5L4.2 -1.6Z',sun);break;
      case 'r1_feet': case 'r1_feet2': case 'r1_feet3': case 'r5_feet2': case 'r7_feet': case 'q1_feet': case 'q1_feet2': case 'q1_feet3': case 'q6_feet': case 'q6_feet2': case 'q6_feet3':
        F('M-4.3 -8.8L-2 -9L-3.2 -6.5L-4.5 -5.8ZM-4.6 -4L-2.4 -4.5L-3.8 -.7L-2.8 -.9L-4.7 3.6ZM2.8 1L7.1 2.7L4.8 3.1L1 1.7Z',sun);
        F('M-4 -6L1 -6.8L1 -5L-.6 -5.5ZM-3.2 .6L1 -.9L.2 .3L1.2 1.2L-1.8 2.8L7.8 4L7.7 4.9H-4.9L-3.3 2L-1.5 .9Z',shade);break;
      default:inlaySmall(it)
    }
  }
  function inlaySmall(it) {
    const id=it.id, wt=it.wt;
    switch(id) {
      case 'b_baisuo': case 'x3_ring': case 'b_wulie': case 'r0_ring': case 'r4_ring': case 'q1_ring': case 'q3_ring': case 'q6_ring': case 'q8_ring': case 'b_shukui': case 'tg1_ring':
        bandLight();return;
      case 'l2_ring':T(0,1,0,.96,bandLight);return;
      case 'r1_ring':
        for (let i=0;i<8;i++) {
          const a=i*PI/4;
          T(6*Math.cos(a),3+6*Math.sin(a),a+PI/2,1,()=>{
            if(i%2) L('M-1 0H.2',cool,.85);
            else {L('M-1.9 -.3Q-1.6 -1.4 .3 -1.4',cool,.77);L('M.3 1.4Q1.8 1.2 2 .3',shade,.87)}
          })
        }
        return;
      case 'e3_bow':case 'r2_bow':case 'r7_bow':case 'q2_bow':case 'q7_bow':case 'l3_bow':case 'b_z9_bow':case 'tg3_bow':
        T(-1.6,0,-.2,id==='r2_bow'?1:1.16,()=>itemSheen('bow',id==='b_z9_bow'||id==='tg3_bow'?2:0,false));return;
      case 'b_q5_sword': case 'd3_sword': case 'e3_sword': case 'b_m9_sword': case 'b_y8_sword': case 'r4_sword': case 'q6_sword': case 'l3_sword': case 'b_z9_sword': case 'tg3_sword':
      case 'b_q5_mace': case 'd3_mace': case 'e3_mace': case 'b_m9_mace': case 'b_y8_mace': case 'r4_mace': case 'q1_mace': case 'q7_mace': case 'l3_mace': case 'b_z9_mace': case 'tg3_mace': {
        const pair=!(id.startsWith('b_q5_')||id.startsWith('d3_')||id.startsWith('e3_')||id.startsWith('b_m9_')||id==='l3_mace');
        if(pair) {
          F('M-10.7 3Q-9.4 -2.9 -3.9 -2.6Q-7.2 -1.9 -8.4 .8L-7.7 .5L-9.8 3.3Z',sunlit);
          F('M-4.9 10.7Q.2 9.7 1.8 5.6Q.9 11.4 -4.9 11.6Z',shade)
        }
        if(wt==='sword') T(pair?(id==='q6_sword'?-5.2:-5.4):-6.2,pair?8.6:7.4,.78,1.1,()=>{
          if(id==='b_m9_sword') {
            F('M-1.6 -2.2L.8 -10L-.1 -4L.6 -4.8L.2 -2Z',cool);
            F('M-.3 -1.6L1.7 -5L1.6 -3L1.5 -3.6L1.8 -1.6Z',half)
          }else {
            F('M-1.4 -6L-1.4 -11.8L-.4 -13.5L-.2 -10.7ZM.3 -6L1.6 -9V-6L.3 -4ZM.4 -3.3L1.6 -5.3V-4.4Z',cool);
            F('M.2 -13L1.6 -12V-9.5L.2 -8ZM-1.4 -2L1.6 -3.6V-1.2H-1.4Z',shade)
          }
          F('M-2.7 .1L-.5 -.1L-1.2 .8H-2.3ZM-.6 1.7L.5 2.4L-.6 3.6Z',sunlit)
        }); else T(pair?(id==='q1_mace'?-4:-4.4):-6,pair?9.4:7.6,pair ? .72 : .78,pair?1:1.1,()=>{
          if(id==='b_m9_mace') {
            F('M-1.7 -8Q-1.5 -9.6 .8 -9L-.6 -8ZM-3 -8L-3.4 -10L-5 -11Z',cool);
            F('M2 -8L2.9 -10L4.4 -10.3L7.3 -11.7L4.2 -9.4Z',shade)
          } else if(!pair && id!=='l3_mace') {
            F('M-4.8 -13.7L-1 -14L-3.3 -12.4L-4.4 -10.2ZM.8 -14H3.8L2.2 -12.5L.4 -12Z',cool);
            F('M-4.1 -10L.8 -9.2L4.5 -11V-8.4H-4.1Z',shade)
          } else {
            F('M-3.5 -12.6Q-2.9 -16 1.2 -15.4L-1.1 -14.4L-.4 -13.9Z',sunlit);
            F('M-3.3 -11.7L-1.6 -10.4L1.9 -10L3.5 -11.4L2.6 -9L.4 -8.9Z',shade)
          }
          L('M-.38 -4V-2M-.38 -.9V1M-.4 3V4.6',sunlit,.66);
          F('M-.7 -6.7H.7V-4.5L-.7 -5.5Z',shade)
        });
        return
      }
      case 'b_q5_dagger':case 'd3_dagger':case 'e3_dagger':case 'b_m9_dagger':case 'b_y8_dagger':case 'r2_dagger':case 'q4_dagger':case 'q7_dagger':case 'l3_dagger':case 'b_z9_dagger':case 'tg3_dagger':{
        const fang=id==='b_q5_dagger'||id==='b_m9_dagger'||id==='b_y8_dagger'||id==='b_z9_dagger';
        const [x,y,a,k]=id==='d3_dagger'?[6,7,.78,1.02]:id==='b_q5_dagger'?[5,6.4,.78,1.3]:id==='b_m9_dagger'?[5,7.6,.7,1]:id==='q4_dagger'?[5.6,7.6,.72,1.04]:id==='e3_dagger'?[5.6,7.6,.75,1.05]:id==='r2_dagger'?[5.6,7.4,.7,1.02]:[5.4,7.6,.72,1.05];
        for(const s of id==='b_q5_dagger'?[-1]:[-1,1])T(x*s,y,-a*s,k,()=>{
          if(fang){
            F('M-1.3 -2Q-1 -6 1 -8.5L-.1 -4.9L.3 -5.4L-.6 -2.6Z',cool);
            F('M.3 -2L1.5 -5.3L1.2 -1.6L-1 -1.6Z',shade)
          }else{
            F('M-1.1 -3L-.7 -8.4L.3 -9L-.1 -6ZM.2 -3L1 -5V-3.5L.3 -2.4Z',cool);
            F('M-1.2 -1L1 -3L1 -1.3Z',shade)
          }
          L(id==='q4_dagger'?'M-1.8 -.6H-.5M-.35 1V2.7':'M-1.8 .3H-.5M-.4 2V3.6',sunlit,.7)
        });
        return
      }
      case 'b_q5_staff': case 'd3_staff': case 'e3_staff': case 'b_m9_staff': case 'b_y8_staff': case 'r6_staff': case 'r3_staff': case 'q3_staff': case 'q5_staff': case 'l3_staff': case 'b_z9_staff': case 'tg3_staff':{
        const low=id==='r6_staff'||id==='q3_staff'||id==='q5_staff';
        T(-6.4,low?8.4:8,.6,low?1.04:1.08,()=>{
          F('M-.7 -7H.7V-4.6L-.7 -5.8ZM-.6 1L.6 .3V2.8L-.6 4Z',shade);
          L('M-.45 -5L-.45 -3M-.45 -2.2L-.45 -.5M-.4 .4V2M-.4 4V5.1',cool,.62);
          if(id==='b_q5_staff'||id==='b_y8_staff'||id==='b_z9_staff'){
            F('M-2.9 -10.3Q-3 -12.2 -.5 -13L-1 -12L-.3 -12ZM-.6 -8.9L1.6 -9.3L.4 -8.8Z',cool);
            F('M-2.7 -10.1L-.6 -9.8L2.6 -10.1L2.1 -9.2L-2.2 -9.3Z',half)
          }else if(id==='tg3_staff'){
            arc(0,-12.6,1.74,.1,2.3,shade,.64);
            arc(0,-12.6,1.74,3,4.8,cool,.68)
          }else if(id==='q5_staff'){
            L('M-.3 -8L.3 -10.4L-.1 -11.6',cool,.66)
          }else if(id==='r3_staff'){
            L('M-1.3 -9.6L.2 -9.8',cool,.6)
          }else if(id==='d3_staff') {
            L('M-3.5 -12Q-3.3 -14.2 -1.7 -15.1',cool,.87);
            F('M-.7 -10Q1.5 -10.6 2.7 -12L2 -10L.6 -9.5Z',shade)
          }else if(id==='l3_staff'||id==='e3_staff'||low) {
            F('M-.7 -8.5L-2.4 -12L-1 -11.4L-.1 -9.5Z',cool);
            L('M.8 -10.1L1.8 -11.8',sunlit,.82)
          }else{
            F('M-1.4 -9Q-1.3 -12 .8 -14L-.1 -10L.4 -10.3L0 -9Z',cool);
            F('M.4 -9L1.6 -12.8L1.3 -9Z',shade)
          }
        });
        return
      }
      default: inlayPendant(id)
    }
  }
  function inlayPendant(id) {
    switch(id){
      case 'g_trk_1':
        for(const [x,a,k] of [[-4.6,.35,.62],[0,0,.8],[4.6,-.35,.62]])
          T(x,-2.4,a,k,()=>{
            F('M-1.6 .5L.2 1L.2 3.2L-.6 4ZM-.5 4.6L.3 3.9L-.7 6.6Z',cool);
            F('M-1.7 0L1.9 -.2L2.1 3.5L1 2L-.7 1.4Z',half)
          });
        break;
      case 'g_trk_2':
        F('M-5.8 -.6L-1.8 -2.8L-3.1 -.6L-4.5 -.1L-4 3ZM-4.8 4L-3.8 5.2L-4.2 6.1Z',cool);
        F('M5.6 -.4L4.7 6.8L.2 9.8L2.4 6.4L4 5.6ZM-4 5.8L-1.1 8L-.5 9.4Z',shade);break;
      case 'b_greymane': case 'b_baishou': case 'd2_trk':
        T(id==='b_greymane'?0:.6,-1,id==='d2_trk'?-.3:id==='b_baishou'?-.2:.12,1.22,()=>{
          F('M-.7 2.2L.8 2.2L.5 5.2L-.5 6.3Z',cool);
          F('M-1.4 .4L2.3 .5L2 1.7L.7 1.4L-.9 1.3ZM1.2 3L2.3 2Q2 6 -.6 8.2L.9 5.5Z',half)
        });break;
      case 'b_shardmom':
        F('M-2.7 -.8L-.7 -6V-1.3L-1.6 .1ZM-6.7 .4L-4.6 1.6L-4.1 4.1ZM4.5 2L6.4 1L4.8 4.8L4.1 5.2Z',cool);
        F('M.4 .7L2.9 -.7L2.8 -3L1.1 -5ZM1.1 8.8L2.5 4.6L1.8 10H.3Z',shade);return;
      case 'b_panmu':
        F('M-5.4 -5.3L-1.4 -8L-2 -6L-4.2 -4.8L-5 -.8ZM-2.4 -3.4L-.4 -4.6L-1 -2L-2.6 -.6Z',sunlit);
        F('M2.7 -4L5 -5L4.2 -.2L6 1.5L1 4.3L2.2 2.7L4.3 1.2Z',shade);return;
      case 'b_zhenyuan':
        F('M-4.3 -.2Q-3.2 2.8 .4 2.1L2 1L1.7 1.9Q3.9 1.3 4.2 -2Q4.6 3.4 .3 3.6Q-3.6 3.4 -4.3 -.2Z',shade);
        arc(0,-1,4.3,3.2,4.6,cool,.92);return;
      case 'e2_trk':
        F('M-1.5 1L-1.2 2L-2.8 6.4L-2.8 5ZM1.6 1L2.2 1.3L2.9 6.4Z',cool);
        F('M-2.1 -1H2.1L2.3 2L1.7 1.2L1 -.6H-1L-1.1 1.5L-2.3 2Z',shade);break;
      case 'b_fengjun': case 'r3_trk':case 'q5_trk':case 'tg2_trk':
        F('M-5.1 2Q-4 -1.5 -.4 -.8L-1.7 .4L-3.1 .1ZM-4.8 2.9Q-4.2 5 -3.1 5.7L-3.8 6.6Z',sunlit);
        F('M-3.6 7Q2.4 9 4.6 3.7L5 1.8Q6.1 6.1 2 8.2Q-1.8 9.8 -3.6 7Z',half);break;
      case 'r0_trk': case 'b_mafu':
        F('M-3.1 1L-1 -.2L-1.8 3.9L-3.8 5.6ZM-4.6 6L-2 4.8L-2.9 7H-4.6Z',sunlit);
        F('M1 -.1L3 1L5 7H-4.8L-4.2 6H2.6L1.1 4.9L2 4.4Z',shade);break;
      case 'r2_trk':
        T(-1.4,-3.6,.62,1.25,()=>{
          F('M-.5 2.4L-.3 4L-1.4 5.5ZM-.4 4.8L-.2 6.6L-1.9 8Z',cool);
          F('M1.2 4.6L1.3 6.6L.3 8.1ZM-.9 9L1.4 9L.8 10L-.7 9.4Z',shade)
        });break;
      case 'r4_trk':
        F('M-6.1 -2L-3.7 -2L-5.6 1.4L-5.3 1L-5.7 4.5ZM-4.9 6.2L-3.7 7L-4 9Z',sunlit);
        F('M3.6 -2L6 -2L5.5 4.8L2 6L4.6 3.8Z',shade);break;
      case 'q2_trk':
        F('M-4.6 2Q-4.3 -.9 -1.3 -2.4L-2 .4L-3.8 1.6L-3.4 3.7ZM-4.4 4.1L-2.3 5.4L-3.4 6.6Z',cool);
        F('M3.7 .6Q5.6 6 1 8.2L2.3 5.7L.8 6.1Z',shade);break;
      case 'q4_trk':
        for(const [x,y,a] of [[-4.4,4.6,.25],[0,2.6,0],[4.4,4.6,-.25]]) T(x,y,a,1,()=>{
          F('M-1.5 1L-1 -.7L.2 -1L-.7 .4L-1 1Z',cool);
          F('M.4 -.6L1.2 -.2L1.7 1.3H.4Z',shade)
        });break;
      case 'q8_trk':
        T(0,3,-.5,1,()=>{
          F('M-5.2 -3.3L-1.4 -4L-3.2 -2.7L-4.2 .3ZM.4 -4.1L3.4 -4.6L1.4 -3.6Z',sunlit);
          F('M4.4 -3.2L5.7 3.8L-4.5 5.3L-3.2 4.4L3.3 3Z',shade)
        });break;
      case 'l1_trk':
        F('M-5.3 .2L-3.4 .8L-4.9 4.3ZM-2.8 1L-2.1 .9L-2.7 3.5Z',cool);
        F('M-4.3 .1Q.1 1.3 5.7 -.2V4.6L2.4 5.3L3.9 1.1Q0 2.4 -4.3 .1Z',shade);break;
      case 'b_heyu':
        T(.4,10.4,-.3,1,()=>{
          F('M-1.4 -3Q-.8 -7 1.2 -9L-.1 -6L.4 -6.5L-.6 -3Z',cool);
          F('M.9 -2.4L1.3 -5L1.9 -1.6Z',half)
        });break;
      default:return
    }
    L('M-6.4 -10.8Q-7 -7.5 -5 -5.8M-4.4 -5.3L-3.8 -5',sunlit,.69);
    L('M3.4 -4.4Q5.9 -5.6 6.3 -7.3',shade,.72)
  }

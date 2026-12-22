/* ================= 数据：怪物、野外地图、任务、副本 =================
   怪的血和伤害是 10 级时的数，按等级系数缩放。招式（abil）是通用的几种：
   cone 面前扇形 / pbaoe 身边一圈 / circleT 点人脚下的圈 / line 直线冲撞 / cast 读条（bolt 打一个人、shock 全队掉血、heal 给同伴加血）
   dot 持续伤害 / summon 血量到线召小怪 / frenzy 血量到线发狂；burst 是死后留一个会炸的圈 */
const MOB = {
  wolf:    { n: '猲狙', art: ['dy', 'heju', 1.02], hp: 1300, dmg: 95, iv: 1.7, spd: 150, r: 14, aggro: 150 },
  boar:    { n: '山膏', art: ['dy', 'shangao', 1.12], hp: 1900, dmg: 120, iv: 2, spd: 128, r: 16, aggro: 140, abil: [{ k: 'line', n: '冲撞', wind: 1.2, len: 250, w: 46, dmg: 280, cd: 10, first: 3.5 }] },
  robber:  { n: '盗墓贼', art: ['human', 'robber'], hp: 2200, dmg: 150, iv: 1.6, spd: 140, r: 13, aggro: 150 },
  xbow:    { n: '盗墓弩手', art: ['human', 'xbow'], hp: 1700, dmg: 125, iv: 2.1, spd: 130, r: 12, aggro: 190, ranged: 320, proj: 'arrow' },
  shard:   { n: '星骸裂片', art: ['shard'], hp: 2000, dmg: 145, iv: 1.4, spd: 120, r: 15, aggro: 140, burst: { r: 62, delay: 1.1, dmg: 260 } },
  cboar:   { n: '并封', art: ['dy', 'bingfeng', 1.25], hp: 2900, dmg: 165, iv: 2, spd: 128, r: 17, aggro: 140, abil: [{ k: 'line', n: '冲撞', wind: 1.2, len: 250, w: 46, dmg: 350, cd: 10, first: 3 }, { k: 'pbaoe', n: '践踏', r: 110, wind: 1.3, dmg: 300, cd: 13, first: 8 }] },
  zealot:  { n: '星骸信徒', art: ['human', 'zealot'], hp: 2300, dmg: 150, iv: 1.4, spd: 145, r: 13, aggro: 150, abil: [{ k: 'frenzy', at: .4 }] },
  acolyte: { n: '星骸祭徒', art: ['human', 'acolyte'], hp: 1800, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 2, abil: [{ k: 'cast', n: '星火', eff: 'bolt', cast: 2.2, dmg: 400, cd: 4.6, first: 1.2, intr: 1 }] },
  hpriest: { n: '星骸祭司', art: ['human', 'hpriest'], hp: 2000, dmg: 70, iv: 2, spd: 125, r: 12, aggro: 190, ranged: 330, noauto: 1, prio: 3, abil: [{ k: 'cast', n: '愈合祷言', eff: 'heal', cast: 2.4, pct: .3, cd: 8, first: 3.5, intr: 1 }, { k: 'cast', n: '星火', eff: 'bolt', cast: 2.2, dmg: 360, cd: 6, first: 1, intr: 1 }] },
  // —— 野外精英 ——
  greymane: { n: '灰鬃', elite: 1, art: ['dy', 'heju', 1.7], hp: 4400, dmg: 150, iv: 1.6, spd: 150, r: 20, aggro: 180, abil: [{ k: 'circleT', n: '扑杀', cnt: 1, self: 1, r: 62, delay: 1.2, dmg: 380, cd: 8, first: 4 }, { k: 'summon', at: [.5], mob: 'wolf', cnt: 1, n: '嗥叫', hpK: .8 }] },
  hook:     { n: '铁钩', elite: 1, art: ['human', 'hook', 1.3], hp: 5200, dmg: 165, iv: 1.7, spd: 135, r: 17, aggro: 180, abil: [{ k: 'cone', n: '横钩', range: 150, half: 1, wind: 1.3, dmg: 420, cd: 9, first: 4 }, { k: 'circleT', n: '土雷', cnt: 1, self: 1, r: 66, delay: 1.5, dmg: 400, cd: 11, first: 7 }] },
  shardmom: { n: '晶母', elite: 1, art: ['shard', 2.3], hp: 5600, dmg: 165, iv: 1.6, spd: 105, r: 24, aggro: 180, abil: [{ k: 'circleT', n: '晶刺', cnt: 2, self: 1, r: 60, delay: 1.3, dmg: 380, cd: 7, first: 3 }, { k: 'summon', at: [.5], mob: 'shard', cnt: 2, n: '分裂', hpK: .6 }] },
  // —— 副本首领（星陨遗迹，10 级，五人） ——
  /* 首领各有各的机制（0.5）。键名没换（掉落表、存档里的首杀都认这个名字），只是换了妖和打法 */
  badger: { n: '凶猿 · 朱厌', boss: 1, art: ['dyb', 'zhuyan', 1.15], hp: 66000, dmg: 620, iv: 1.8, spd: 100, r: 26, enrage: 240,
    abil: [{ k: 'cone', n: '横臂', range: 175, half: 1, wind: 1.5, dmg: 850, cd: 13, first: 7 },
      { k: 'fixate', n: '追猎', t: 7, cd: 21, first: 11, spdK: 1.25, hitK: 2.2, vuln: 1.3 },      /* 犯错代价：被追上挨的那一下 hitK 1.5→2.2 */                      // 盯上一个人追着打：被盯的绕着跑，其他人趁机打（它这时多挨三成）
      { k: 'summon', at: [.66, .33], mob: 'xingxing', cnt: 3, n: '啸聚', hpK: 1.3, guard: .4 }] },                // 叫来三只狌狌：狌狌活着它只挨四成伤害，得先杀小的
  tusk: { n: '四角凶牛 · 诸怀', boss: 1, art: ['dyb', 'zhuhuai', 1.2], hp: 78000, dmg: 640, iv: 1.9, spd: 105, r: 38, enrage: 240,
    abil: [{ k: 'pcharge', n: '冲撞', aim: 2.6, len: 640, w: 84, dmg: 1100, cd: 15, first: 6, stun: 5, vuln: 2 },      // 瞄着一个人冲：躲到柱子后面让它撞柱子，它晕 5 秒、挨双倍
      { k: 'soak', n: '震地', r: 95, delay: 4.2, dmg: 3400, cd: 17, first: 12 },                                    // 金圈：站进去的人平分这一下；没人站，全队各吃一半
      { k: 'dot', n: '瘴气', pct: .025, t: 12, cd: 18, first: 9 }, { k: 'frenzy', at: .3 }] },
  golem: { n: '碎星巨像', boss: 1, art: ['golem'], hp: 104000, dmg: 680, iv: 1.8, spd: 92, r: 46, enrage: 280,
    abil: [{ k: 'cast', n: '星骸震荡', eff: 'shock', cast: 3, pct: .4, cd: 24, first: 15, intr: 1 }      /* 犯错代价：没断掉全队掉 .3→.4 */, { k: 'cone', n: '横扫', range: 220, half: .95, wind: 1.4, dmg: 900, cd: 12, first: 7 },
      { k: 'pads', n: '充能', cnt: 2, t: 9, need: 2, pct: .42, cd: 27, first: 12 },      /* 犯错代价：没踩灭全队掉 .28→.42 */                                    // 亮起两三块水晶：每块要有人站上去踩 2 秒，没踩灭的到点全场炸
      { k: 'beam', n: '扫场光束', warm: 1.6, t: 7, om: .6, half: .13, len: 560, pct: .09, cd: 31, first: 24 },      /* 犯错代价：.08→.09，越待越疼（24_cost.js 的 DG_STAY） */           // 一道光绕着它转：赶在光前面跑
      { k: 'summon', at: [.5], mob: 'shard', cnt: 3, n: '崩解', cast: 2.2, hpK: 2.1, expose: 10, vuln: 1.6 }] },      // 裂片都打掉以后核心露出来 10 秒，多挨六成
};
/* —— 野外：陨星荒原（1–10 级），两个阵营共用一张，营地分在西南、东南 —— */
/* 0.4.1 加的几种山海经妖物：数值照着身边的怪抄，各改一点。画法都在 28_dy.js */
MOB.juru = Object.assign({}, MOB.wolf, { n: '狙如', art: ['dy', 'juru', .95], hp: Math.round(MOB.wolf.hp * .75), dmg: Math.round(MOB.wolf.dmg * .85), spd: Math.round(MOB.wolf.spd * 1.15) });      // 小、快、脆
MOB.zhuru = Object.assign({}, MOB.boar, { n: '朱獳', art: ['dy', 'zhuru', 1.05], hp: Math.round(MOB.boar.hp * .9), dmg: Math.round(MOB.boar.dmg * 1.08) });
MOB.huashe = Object.assign({}, MOB.xbow, { n: '化蛇', art: ['dy', 'huashe', 1.05], hp: Math.round(MOB.xbow.hp * .95) });      // 远远地吐水
MOB.zaochi = Object.assign({}, MOB.robber, { n: '凿齿', art: ['dy', 'zaochi', 1.15], hp: Math.round(MOB.robber.hp * 1.2), dmg: Math.round(MOB.robber.dmg * .95) });      // 拿盾的，皮厚
MOB.mingshe = Object.assign({}, MOB.xbow, { n: '鸣蛇', art: ['dy', 'mingshe', 1.1], hp: Math.round(MOB.xbow.hp * 1.1), dmg: Math.round(MOB.xbow.dmg * 1.1) });
MOB.xingxing = Object.assign({}, MOB.robber, { n: '狌狌', art: ['dy', 'xingxing', 1.05] });
MOB.suanyu = Object.assign({}, MOB.xbow, { n: '酸与', art: ['dy', 'suanyu', 1.1], hp: Math.round(MOB.xbow.hp * 1.15), dmg: Math.round(MOB.xbow.dmg * 1.15) });
let ZONE = {      // 0.7：现在是「当前这一张图」，所有的图在 14_zone2.js 的 ZONES 里，用 setZone(id) 切
  id: 'wastes', n: '陨星荒原', w: 3400, h: 2600, camp: { seal: [-1300, 950], star: [1300, 950] }, gate: [0, -1130],
  areas: [
    { id: 'wolfW', n: '狼窝坡', mobs: ['wolf', 'wolf', 'juru'], lv: [1, 2], x: -760, y: 700, r: 340, packs: 8, size: [1, 1] },
    { id: 'wolfE', n: '狼窝坡', mobs: ['wolf', 'wolf', 'juru'], lv: [1, 2], x: 760, y: 700, r: 340, packs: 8, size: [1, 1] },
    { id: 'wolfM', n: '枯河床', mobs: ['wolf', 'boar', 'huashe'], lv: [2, 3], x: 0, y: 980, r: 290, packs: 5, size: [1, 2] },
    { id: 'boar', n: '刺鬃草甸', mobs: ['boar', 'boar', 'zhuru'], lv: [2, 4], x: 0, y: 330, r: 420, packs: 9, size: [1, 1] },
    { id: 'dig', n: '盗墓坑', mobs: ['robber', 'xbow', 'zaochi'], lv: [4, 6], x: -1000, y: -160, r: 380, packs: 9, size: [1, 2] },
    { id: 'cry', n: '晶簇地', mobs: ['shard', 'shard', 'cboar', 'mingshe'], lv: [5, 8], x: 1000, y: -180, r: 380, packs: 10, size: [1, 2] },
    { id: 'cult', n: '信徒营地', mobs: ['zealot', 'acolyte', 'suanyu'], lv: [7, 9], x: 0, y: -640, r: 430, packs: 10, size: [1, 2] },
  ],
  elites: [{ mob: 'greymane', lv: 3, x: 0, y: 610 }, { mob: 'hook', lv: 6, x: -1250, y: -420 }, { mob: 'shardmom', lv: 8, x: 1280, y: -470 }],
  relics: [[-1080, -30], [-900, -290], [-1150, -230], [-820, -80], [-980, -380], [-1240, -120], [-760, -250], [-1060, -480]],
};
const NPC = {
  seal: [{ id: 'cap', n: '队长 海因', look: 'warrior', race: 'human', dx: 0, dy: -40 }, { id: 'shop', n: '军需官 朵拉', look: 'priest', race: 'dwarf', dx: -90, dy: 20 }, { id: 'scout', n: '斥候 老乔', look: 'hunter', race: 'human', dx: 90, dy: 25 }],
  star: [{ id: 'cap', n: '校尉 姜离', look: 'warrior', race: 'zhong', dx: 0, dy: -40 }, { id: 'shop', n: '货郎 细枝', look: 'mage', race: 'qingqiu', dx: -90, dy: 20 }, { id: 'scout', n: '猎手 石肩', look: 'hunter', race: 'kuafu', dx: 90, dy: 25 }],
};
/* 任务。obj：kill 杀够数（mobs 里任一种都算）/ collect 怪身上掉 / relic 地上捡 / elite 杀精英 / talk 对话 / reach 走到地方 / boss 打掉副本首领
   rew：经验、金币、装备（部位 + 绿装的档；q5 是按职业发的蓝武器）。两个阵营任务一样，说法不同：s 是封星的话，t 是逐星的话 */
const QUEST = [
  { id: 'q1', n: '报到', npc: 'cap', lv: 1, obj: { k: 'talk' }, rew: { xp: 150, gold: 5, pot: 3 }, s: '新来的？荒原上落了星骸，野兽都疯了。先领几瓶药水，然后去东边坡上练练手。', t: '新来的？星骸落在这片荒原上，谁先拿到算谁的。领几瓶药水，去坡上试试刀。' },
  { id: 'q2', n: '猲狙', npc: 'cap', lv: 1, pre: 'q1', obj: { k: 'kill', mobs: ['wolf', 'juru'], n: 8, at: 'wolf' }, rew: { xp: 500, gold: 12, slot: 'hands', t: 0 }, s: '狼窝坡上的猲狙和狙如沾了星骸的气，见人就咬。清掉八只。', t: '狼窝坡上的猲狙和狙如挡着咱们的路。清掉八只。' },
  { id: 'q3', n: '兽皮', npc: 'shop', lv: 2, pre: 'q1', obj: { k: 'collect', mobs: ['wolf', 'juru', 'greymane'], n: 5, p: .65, item: '兽皮' }, rew: { xp: 550, gold: 18, slot: 'feet', t: 0 }, s: '营地缺皮子。带五张猲狙的皮回来，给你换双鞋。', t: '营地缺皮子。带五张猲狙的皮回来，给你换双鞋。' },
  { id: 'q4', n: '刺鬃', npc: 'cap', lv: 2, pre: 'q2', obj: { k: 'kill', mobs: ['boar', 'zhuru'], n: 8, at: 'boar' }, rew: { xp: 850, gold: 22, slot: 'legs', t: 1 }, s: '草甸上的山膏（红得像火的野猪）会冲撞，地上起红线就往旁边闪。杀八头。', t: '草甸上的山膏（红得像火的野猪）会冲撞，地上起红线就往旁边闪。杀八头，肉归营地。' },
  { id: 'q5', n: '灰鬃', npc: 'scout', lv: 3, pre: 'q2', obj: { k: 'elite', mob: 'greymane', at: 'greymane' }, rew: { xp: 1200, gold: 40, q5: 1 }, s: '草甸南边有头叫灰鬃的猲狙王，比别的大一圈，血到一半会嗥叫喊帮手。它会扑人，脚下起圈就走开。', t: '草甸南边有头叫灰鬃的猲狙王，比别的大一圈，血到一半会嗥叫喊帮手。脚下起圈就走开。' },
  { id: 'q6', n: '盗墓的', npc: 'cap', lv: 4, pre: 'q4', obj: { k: 'kill', mobs: ['robber', 'xbow', 'zaochi'], n: 10, at: 'dig' }, rew: { xp: 1700, gold: 45, slot: 'chest', t: 2 }, s: '西边有伙盗墓的在挖遗迹，星骸让他们挖出去就完了。赶走十个。', t: '西边有伙盗墓的在挖遗迹，那是咱们看上的东西。赶走十个。' },
  { id: 'q7', n: '被挖走的遗物', npc: 'shop', lv: 5, pre: 'q4', obj: { k: 'relic', n: 6, at: 'dig', item: '遗物' }, rew: { xp: 2000, gold: 60, slot: 'head', t: 2 }, s: '盗墓坑里散着他们挖出来的遗物，地上发光的就是。捡六件回来。', t: '盗墓坑里散着他们挖出来的遗物，地上发光的就是。捡六件回来。' },
  { id: 'q8', n: '铁钩', npc: 'scout', lv: 6, pre: 'q6', obj: { k: 'elite', mob: 'hook', at: 'hook' }, rew: { xp: 2600, gold: 80, slot: 'weapon', t: 3 }, s: '盗墓贼的头子叫铁钩，躲在坑的西北角。他的钩子横着扫一片，还会扔土雷。', t: '盗墓贼的头子叫铁钩，躲在坑的西北角。他的钩子横着扫一片，还会扔土雷。' },
  { id: 'q9', n: '晶簇地', npc: 'cap', lv: 6, pre: 'q6', obj: { k: 'kill', mobs: ['shard', 'cboar', 'mingshe'], n: 10, at: 'cry' }, rew: { xp: 3000, gold: 70, slot: 'hands', t: 3 }, s: '东边的地里长出了晶簇，裂片满地爬，死了还会炸。清掉十只，别站在它尸体上。', t: '东边的地里长出了晶簇，裂片满地爬，死了还会炸。清掉十只，别站在它尸体上。' },
  { id: 'q10', n: '信徒', npc: 'cap', lv: 8, pre: 'q9', obj: { k: 'kill', mobs: ['zealot', 'acolyte', 'suanyu'], n: 12, at: 'cult' }, rew: { xp: 4700, gold: 110, trk: 'g_trk_2' }, s: '北边扎了一营拜星骸的信徒。祭徒读条的时候打断他，不然疼得很。清掉十二个。', t: '北边扎了一营拜星骸的疯子，挡在遗迹门口。祭徒读条的时候打断他。清掉十二个。' },
  { id: 'q11', n: '遗迹的门', npc: 'cap', lv: 8, pre: 'q10', obj: { k: 'reach', at: 'gate' }, rew: { xp: 3200, gold: 60 }, s: '信徒守着的是一座遗迹，星骸就封在里面。去北边找到入口。', t: '信徒守着的是一座遗迹，最大的一块星骸就在里面。去北边找到入口。' },
  { id: 'q12', n: '看守者', npc: 'cap', lv: 10, pre: 'q11', obj: { k: 'boss', mob: 'golem', at: 'gate' }, rew: { xp: 0, gold: 300, slot: 'chest', t: 4 }, s: '遗迹最深处有个石头巨像守着星骸。一个人打不过，五个人一起下去。把它打倒，封印才能重新合上。', t: '遗迹最深处有个石头巨像守着星骸。一个人打不过，五个人一起下去。把它打倒，星骸就是咱们的。' },
];
/* —— 副本：星陨遗迹（五关：小怪、首领、小怪、首领、首领） —— */
const DUNGEON = {
  ruins: { n: '星陨遗迹', lv: 10, stages: [
    { n: '前厅', room: 'hall', mobs: [['zealot', -90, -120], ['zealot', 90, -120], ['acolyte', -150, -230], ['hpriest', 120, -250]], hpK: 3, dmgK: 1.5 },
    { n: '凶猿的巢', room: 'hall', boss: 'badger', mobs: [['badger', 0, -150]] },
    { n: '晶廊', room: 'hall', mobs: [['shard', -110, -110], ['shard', 110, -110], ['shard', 0, -200], ['cboar', -40, -280], ['acolyte', 160, -270]], hpK: 3, dmgK: 1.5 },
    { n: '兽栏', room: 'hall', boss: 'tusk', mobs: [['tusk', 0, -170]], pillars: [[-210, -40], [210, -40], [-210, -290], [210, -290]] },
    { n: '封印大厅', room: 'seal', boss: 'golem', mobs: [['golem', 0, -70]], pads: [[-240, -240], [240, -240], [-260, 100], [260, 100]] },
  ] },
};

const SK_SLOTS = 7;      // 可调整的主动技能格数，职业增益另占一格

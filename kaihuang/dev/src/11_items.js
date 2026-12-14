/* ================= 数据：装备 =================
   属性写死，没有随机词条。每件一个装等（il），新的旧的一眼能比。品质：0 普通 1 优秀 2 精良 3 史诗 */
const SLOTS = ['weapon', 'head', 'chest', 'hands', 'legs', 'feet', 'ring', 'trinket'];
const SLOT_N = { weapon: '武器', head: '头部', chest: '胸甲', hands: '手套', legs: '腿甲', feet: '鞋子', ring: '戒指', trinket: '饰品' };
const QCOL = ['#b8b2a6', '#58c060', '#4a8ae8', '#b060e0', '#f09030'], QN = ['普通', '优秀', '精良', '史诗', '传说'];
const AT_N = { cloth: '布甲', leather: '皮甲', plate: '板甲' }, WT_N = { staff: '法杖', bow: '弓', dagger: '匕首', sword: '剑和盾', mace: '槌和盾' };
const ITEM = {};
const SLOT_K = { weapon: 1.8, head: 1, chest: 1.2, hands: .85, legs: 1.1, feet: .85, ring: .6, trinket: .6 }, Q_K = [.75, 1, 1.22, 1.5, 1.8], ARM_K = { plate: .25, leather: .12, cloth: .05 };
function addItem(o) {
  const sk = SLOT_K[o.slot], qk = Q_K[o.q];
  if (o.pow === undefined) o.pow = Math.round(o.il * .42 * sk * qk);
  if (o.sta === undefined) o.sta = o.slot === 'weapon' ? 0 : Math.round(o.il * .26 * sk * qk);
  if (o.arm === undefined) o.arm = o.at ? Math.round(o.il * ARM_K[o.at] * (o.slot === 'chest' ? 1.3 : o.slot === 'legs' ? 1.15 : 1) * 10) / 10 : 0;
  if (o.crit === undefined) o.crit = o.slot === 'ring' ? Math.round((1 + o.il * .12) * 10) / 10 : 0;
  o.price = Math.max(1, Math.round(o.il * [1, 3, 8, 20][o.q] * sk)); ITEM[o.id] = o; return o;
}
const TIER_N = { cloth: ['粗麻', '亚麻', '细布', '织锦', '星纹'], leather: ['生皮', '硬皮', '鞣皮', '狼皮', '影皮'], plate: ['铁片', '铸铁', '精铁', '钢制', '星钢'] };
const PIECE_N = { cloth: { head: '兜帽', chest: '长袍', hands: '手套', legs: '长裤', feet: '布鞋' }, leather: { head: '皮盔', chest: '皮甲', hands: '护手', legs: '皮裤', feet: '皮靴' }, plate: { head: '头盔', chest: '胸甲', hands: '手甲', legs: '腿甲', feet: '战靴' } };
const WPN_N = { staff: ['木杖', '橡木杖', '骨杖', '符文杖', '星纹杖'], bow: ['短弓', '猎弓', '反曲弓', '角弓', '星纹弓'], dagger: ['铁匕', '弯匕', '刺匕', '钢匕', '星纹匕'], sword: ['铁剑', '阔剑', '骑士剑', '钢剑', '星纹剑'], mace: ['木槌', '铁槌', '战槌', '钉槌', '星纹槌'] };
// 起手的白装（1 级）
for (const at in TIER_N) for (const s of ['chest', 'legs', 'feet']) addItem({ id: 'w_' + at + '_' + s, n: '旧' + PIECE_N[at][s], slot: s, at, q: 0, il: 1 });
for (const wt in WPN_N) addItem({ id: 'w_' + wt, n: '旧' + WPN_N[wt][0], slot: 'weapon', wt, q: 0, il: 1 });
// 野外的绿装：五档（装等 2、4、6、8、10），每档每种甲每个部位一件
for (let t = 0; t < 5; t++) {
  const il = (t + 1) * 2;
  for (const at in TIER_N) for (const s in PIECE_N[at]) addItem({ id: 'g_' + at + '_' + s + '_' + t, n: TIER_N[at][t] + PIECE_N[at][s], slot: s, at, q: 1, il, tier: t });
  for (const wt in WPN_N) addItem({ id: 'g_' + wt + '_' + t, n: WPN_N[wt][t], slot: 'weapon', wt, q: 1, il, tier: t });
  addItem({ id: 'g_ring_' + t, n: ['铜戒', '银戒', '刻纹戒', '金戒', '星纹戒'][t], slot: 'ring', q: 1, il });
}
addItem({ id: 'g_trk_1', n: '兽牙挂坠', slot: 'trinket', q: 1, il: 4, crit: 1 }); addItem({ id: 'g_trk_2', n: '信徒的徽记', slot: 'trinket', q: 1, il: 9, crit: 1.5 });
// 野外精英的蓝装（谁都能用）
addItem({ id: 'b_greymane', n: '灰鬃的狼牙', slot: 'trinket', q: 2, il: 5, crit: 2, d: '灰鬃嘴里最长的那一颗。' });
addItem({ id: 'b_hook', n: '铁钩的指环', slot: 'ring', q: 2, il: 7, d: '内圈刻着一个名字，已经磨花了。' });
addItem({ id: 'b_shardmom', n: '晶母的碎片', slot: 'trinket', q: 2, il: 9, crit: 2.5, d: '握在手里微微发烫。' });
// 精英任务给的蓝武器（按职业发）
for (const [wt, n] of [['staff', '狼骨杖'], ['bow', '狼筋弓'], ['dagger', '灰鬃之牙'], ['sword', '灰鬃裂剑'], ['mace', '狼首槌']]) addItem({ id: 'b_q5_' + wt, n, slot: 'weapon', wt, q: 2, il: 5 });
// 第一个副本「星陨遗迹」的蓝装
const DROP = {
  badger: [{ id: 'd1_hands', n: '拾荒者手套', slot: 'hands', at: 'cloth' }, { id: 'd1_feet', n: '踏土皮靴', slot: 'feet', at: 'leather' }, { id: 'd1_legs', n: '老獾的护腿', slot: 'legs', at: 'plate' }, { id: 'd1_ring', n: '盗墓人的戒指', slot: 'ring' }, { id: 'd1_feet2', n: '掘墓人的布鞋', slot: 'feet', at: 'cloth' }, { id: 'd1_hands2', n: '撬棺护手', slot: 'hands', at: 'leather' }, { id: 'd1_feet3', n: '铁头战靴', slot: 'feet', at: 'plate' }],
  tusk: [{ id: 'd2_legs', n: '晶尘长裤', slot: 'legs', at: 'cloth' }, { id: 'd2_chest', n: '碎牙皮甲', slot: 'chest', at: 'leather' }, { id: 'd2_hands', n: '晶化手甲', slot: 'hands', at: 'plate' }, { id: 'd2_trk', n: '巨兽的獠牙', slot: 'trinket', crit: 3 }, { id: 'd2_chest2', n: '晶尘长袍', slot: 'chest', at: 'cloth' }, { id: 'd2_legs2', n: '鬃毛皮裤', slot: 'legs', at: 'leather' }, { id: 'd2_chest3', n: '晶壳胸甲', slot: 'chest', at: 'plate' }],
  golem: [{ id: 'd3_staff', n: '星骸法杖', slot: 'weapon', wt: 'staff', il: 14 }, { id: 'd3_bow', n: '碎星长弓', slot: 'weapon', wt: 'bow', il: 14 }, { id: 'd3_dagger', n: '星屑双匕', slot: 'weapon', wt: 'dagger', il: 14 }, { id: 'd3_sword', n: '巨像之刃', slot: 'weapon', wt: 'sword', il: 14 }, { id: 'd3_mace', n: '封星战槌', slot: 'weapon', wt: 'mace', il: 14 },
    { id: 'd3_head', n: '星视兜帽', slot: 'head', at: 'cloth', il: 13 }, { id: 'd3_head2', n: '观星皮盔', slot: 'head', at: 'leather', il: 13 }, { id: 'd3_head3', n: '巨像头盔', slot: 'head', at: 'plate', il: 13 }],
};
for (const b in DROP) for (const o of DROP[b]) addItem(Object.assign({ q: 2, il: 12, from: b }, o));
const canUse = (cls, it) => !(it.at && it.at !== CLS[cls].at) && !(it.wt && it.wt !== CLS[cls].wt);
// 按职业和档次取一件绿装：部位 + 档（0–4）
const greenFor = (cls, slot, t) => slot === 'weapon' ? 'g_' + CLS[cls].wt + '_' + t : slot === 'ring' ? 'g_ring_' + t : 'g_' + CLS[cls].at + '_' + slot + '_' + t;

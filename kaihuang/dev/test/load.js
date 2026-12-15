// 把内核和角色那一层装进 node 里（不带画面）
const fs = require('fs'), path = require('path'), vm = require('vm');
const names = 'roleOfChar,knownSkills,talFix,talReset,tkFix,tankTaunt,TICK,SK,CLS,CLS_LIST,MOB,ZONE,QUEST,QBY,DUNGEON,DROP,ITEM,SLOTS,TREE,TAL,LV_CAP,lvK,DG_LIST,mkRng,newField,newDungeon,nextStage,retryStage,tickG,fightHash,refreshHero,botSheet,mkMob,mobReset,newChar,testChar,charStats,gainXp,xpNeed,mobXp,onKill,qState,qAccept,qTurnIn,qBump,qAt,qTrack,qWhere,qNeed,rollLoot,idleCalc,equipBest,sellJunk,talAdd,talCan,talLeft,greenFor,tierOf,isUp,buyPot,dist,len2,ZONES,ZONE_LIST,setZone,zoneFor,zonesOpen,qZone,dayXp,DAY_XP,barSwap,NPC,IDLE_PER_H,IDLE_MAX_H,RAID_BOSS,DROP_N,DROP3,RAID_THEME,weekKey,raidWeek,raidMark,raidFrom,raidBosses,skillOf,skTier,SK_TIER,SK_MIX,SK_ASPECT,crewSet,crewEnter,crewDoor,mkHero,BOT_NAME,RAID_NAME,roleOf,raidLazy,RAID_MAP';
const src = ['00_util', '10_data', '11_items', '12_mobs', '13_talents', '14_dg2', '14_zone2', '14_dg3', '14_zone3', '15_raid', '16_anim', '14_dg4', '14_dg5', '14_zone4', '15_tianqing', '20_sim', '21_tal2', '21_raidmap', '21_skill', '23_mech4', '23_mech5', '23_mech6', '23_raid2', '23_mech7', '24_cost', '24_bottal', '24_led', '25_char'].map(f => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n')
  + '\nmodule.exports = {' + names + ', setRnd: f => { MRND = f }, setBotTal: v => { BOT_TAL_ON = v ? 1 : 0 }, botTalOn: () => BOT_TAL_ON, DG_TALK, DG_TALD, botSpecN, botTree, getCH: () => CH, zone: () => ZONE };';
const ctx = { module: { exports: {} }, console, process, localStorage: { getItem: () => null, setItem: () => { } } }; vm.createContext(ctx); vm.runInContext(src, ctx);
module.exports = ctx.module.exports;

/* 进某个副本用的角色面板：副本的等级比角色高（现在等级还没开到 20）就把等级临时调上去，强度和血量按等级系数放大——相当于那个等级的一身绿装 */
module.exports.dgStats = (ch, dg) => { const K = module.exports, L = K.DUNGEON[dg].lv, st0 = K.charStats(ch); if (L <= ch.lv) return st0; const k = K.lvK(L) / K.lvK(ch.lv), st = K.charStats(Object.assign({}, ch, { lv: L })); st.pow = st0.pow * k; st.power = Math.round(st.pow * 100); st.hpMax = Math.round(st0.hpMax * k); st.armor = st0.armor; st.crit = st0.crit; return st };
/* 天倾墟（第二个团本）用的角色：40 级。kind = 'purple'：一身幽都狱的紫装（紫装没有的部位补北极天柜的蓝装）；'blue'：一身北极天柜的蓝装（满级最好的蓝装）。
   团本里电脑队友的强度跟着玩家的装等走（23_mech7.js 的 m7Gear），所以这就是「全队带幽都狱装备」和「全队只有蓝装」 */
module.exports.gearChar = (fac, cls, kind) => {
  const K = module.exports, C = K.CLS[cls], ch = K.newChar(fac, fac === 'star' ? 'zhong' : 'human', cls, '测' + C.n); ch.lv = 40; ch.pot = 0; const best = {}, yd = K.DUNGEON.youdu.stages.map(s => s.boss);
  for (const id in K.ITEM) { const it = K.ITEM[id]; if ((it.at && it.at !== C.at) || (it.wt && it.wt !== C.wt)) continue; const ok = it.q === 3 ? kind === 'purple' && yd.indexOf(it.from) >= 0 : it.q === 2 && it.from && it.from.indexOf('tg_') === 0; if (!ok) continue;
    const sc = it.q * 100 + it.il; if (!best[it.slot] || sc > best[it.slot].sc) best[it.slot] = { id, sc } }
  for (const s in best) ch.eq[s] = best[s].id; return ch;
};

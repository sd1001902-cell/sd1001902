// 把内核和角色那一层装进 node 里（不带画面）
const fs = require('fs'), path = require('path'), vm = require('vm');
const names = 'roleOfChar,knownSkills,talFix,TICK,SK,CLS,CLS_LIST,MOB,ZONE,QUEST,QBY,DUNGEON,DROP,ITEM,SLOTS,TREE,TAL,LV_CAP,lvK,mkRng,newField,newDungeon,nextStage,retryStage,tickG,fightHash,refreshHero,botSheet,mkMob,mobReset,newChar,testChar,charStats,gainXp,xpNeed,mobXp,onKill,qState,qAccept,qTurnIn,qBump,qAt,qTrack,qWhere,qNeed,rollLoot,idleCalc,equipBest,sellJunk,talAdd,talCan,talLeft,greenFor,tierOf,isUp,buyPot,dist,len2,ZONES,ZONE_LIST,setZone,zoneFor,zonesOpen,qZone,dayXp,DAY_XP,barSwap,NPC,IDLE_PER_H,IDLE_MAX_H';
const src = ['00_util', '10_data', '11_items', '12_mobs', '13_talents', '14_zone2', '20_sim', '25_char'].map(f => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n')
  + '\nmodule.exports = {' + names + ', setRnd: f => { MRND = f }, getCH: () => CH, zone: () => ZONE };';
const ctx = { module: { exports: {} }, console, process, localStorage: { getItem: () => null, setItem: () => { } } }; vm.createContext(ctx); vm.runInContext(src, ctx);
module.exports = ctx.module.exports;

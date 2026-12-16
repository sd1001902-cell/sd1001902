/* —— 团本的每周进度：每周一（本地时间）重置；打倒的首领记在角色身上 ch.raid = { wk: 这周一的日期数, done: [首领键…] }（老存档没有这个字段，读的时候补） —— */
function weekKey(t) { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayKey(d.getTime()) }
function raidWeek(ch) { const wk = weekKey(Date.now()); if (!ch.raid || ch.raid.wk !== wk || !Array.isArray(ch.raid.done)) ch.raid = { wk, done: [] }; return ch.raid }
function raidMark(ch, boss) { const r = raidWeek(ch); if (r.done.indexOf(boss) < 0) r.done.push(boss) }
function raidBosses(id) { const out = []; for (const S of DUNGEON[id].stages) if (S.boss) out.push(S.boss); return out }
/* 进团本从第几关开始：这周一个没打从头来；打过的直接到下一个没打的首领那一关；全打完了返回 -1 */
function raidFrom(ch, id) {
  const D = DUNGEON[id]; if (!D || !D.raid) return 0; const done = raidWeek(ch).done; if (!done.length) return 0;
  for (let i = 0; i < D.stages.length; i++) { const b = D.stages[i].boss; if (b && done.indexOf(b) < 0) return i } return -1;
}


/* —— 团本的每周进度：每周一（本地时间）重置；打倒的首领记在角色身上 ch.raid = { wk: 这周一的日期数, done: [首领键…] }（老存档没有这个字段，读的时候补） —— */
function weekKey(t) { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayKey(d.getTime()) }
// 两个难度按相同的本地周一边界各自续打。普通沿用原字段，旧档没有英雄记录。
function raidWeek(ch,heroic=false) {
  const k=heroic?'khHeroWeek':'raid', wk=weekKey(Date.now()), r=ch[k];
  if (!r || r.wk!==wk || !Array.isArray(r.done)) ch[k]={wk,done:[]};
  return ch[k];
}
function raidMark(ch, boss, heroic=false) { const r = raidWeek(ch,heroic); if (r.done.indexOf(boss) < 0) r.done.push(boss) }
function raidBosses(id) { const out = []; for (const S of DUNGEON[id].stages) if (S.boss) out.push(S.boss); return out }
/* 进团本从第几关开始：这周一个没打从头来；打过的直接到下一个没打的首领那一关；全打完了返回 -1 */
function raidFrom(ch, id, heroic=false) {
  const D = DUNGEON[id]; if (!D || !D.raid) return 0; const done = raidWeek(ch,heroic).done; if (!done.length) return 0;
  for (let i = 0; i < D.stages.length; i++) { const b = D.stages[i].boss; if (b && done.indexOf(b) < 0) return i } return -1;
}

